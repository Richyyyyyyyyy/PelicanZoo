import { type Entry, type Player, players } from "./catalog";
import { el, get } from "./dom";
import { t, title } from "./i18n";

interface View {
  box: HTMLElement;
  id: string;
  name: string;
  source: string;
  player: Player;
  // Cards follow global autoplay. Each detail pane has its own controls.
  detail?: { enabled: boolean; refresh: () => void };
}

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const autoplayButton = get("#autoplay", HTMLButtonElement);
const dialog = get("dialog", HTMLDialogElement);
const gallery = get("#gallery");
const registered = new Map<Element, View>();
const visible = new Set<View>();
let autoplay = !motion.matches;
try {
  if (localStorage.getItem("pz-autoplay") === "off") autoplay = false;
} catch {}

function fit(element: Element) {
  const player = registered.get(element)?.player;
  if (player?.kind !== "frame") return;
  const frame = element.querySelector("iframe");
  if (!frame) return;
  const scale = Math.min(element.clientWidth / player.width, element.clientHeight / player.height);
  frame.style.transform = "translate(-50%,-50%) scale(" + scale + ")";
}

const resize = new ResizeObserver(changes => changes.forEach(change => fit(change.target)));

function mount({ box, id, name, source, player, detail }: View) {
  if (box.querySelector(".art-frame,.art-media")) return;
  if (player.kind === "frame") {
    const frame = el("iframe", null, "art-frame");
    frame.title = name;
    frame.setAttribute("sandbox", "allow-scripts");
    frame.referrerPolicy = "no-referrer";
    frame.width = String(player.width);
    frame.height = String(player.height);
    if (!detail) {
      frame.tabIndex = -1;
      frame.setAttribute("aria-hidden", "true");
    }
    frame.onload = () => {
      if (frame.isConnected) box.classList.add("live");
    };
    frame.src = "dataset/players/" + id + ".html";
    box.append(frame);
    resize.observe(box);
    fit(box);
    return;
  }

  const media = player.kind === "video" ? el("video") : el("img");
  media.className = "art-media";
  const ready = () => {
    if (media.isConnected) box.classList.add("live");
  };
  if (media instanceof HTMLVideoElement) {
    media.muted = true;
    media.playsInline = media.loop = media.autoplay = true;
    media.controls = Boolean(detail);
    media.onloadeddata = ready;
    media.setAttribute("aria-label", name);
  } else {
    media.alt = name;
    media.onload = ready;
  }
  media.onerror = () => {
    if (!media.isConnected) return;
    box.classList.remove("live");
    box.classList.add("media-error");
  };
  media.src = source;
  box.append(media);
}

function unmount({ box }: View) {
  resize.unobserve(box);
  const node = box.querySelector(".art-frame,.art-media");
  node?.remove();
  if (node instanceof HTMLVideoElement) {
    node.pause();
    node.removeAttribute("src");
    node.load();
  }
  box.classList.remove("live", "media-error");
}

export function update() {
  for (const view of visible) {
    const active = view.detail
      ? dialog.open && view.detail.enabled
      : !dialog.open && autoplay && !gallery.hidden;
    if (active && !document.hidden) mount(view);
    else unmount(view);
  }
}

const visibility = new IntersectionObserver(changes => {
  for (const { target, isIntersecting } of changes) {
    const view = registered.get(target);
    if (!view) continue;
    if (isIntersecting && target.isConnected) visible.add(view);
    else {
      visible.delete(view);
      unmount(view);
    }
  }
  update();
});

export function reset(container: HTMLElement) {
  for (const box of container.querySelectorAll("[data-player]")) {
    const view = registered.get(box);
    if (!view) continue;
    visibility.unobserve(box);
    unmount(view);
    visible.delete(view);
    registered.delete(box);
  }
}

export function watch(box: HTMLElement, row: Entry, card: boolean) {
  const player = players.get(row.id);
  if (!player || !row.artifact) return box;
  const view: View = {
    box, id: row.id, name: title(row), source: row.path + "/" + row.artifact.file, player
  };
  box.dataset.player = row.id;
  box.dataset.error = t("Preview unavailable", "暂时无法预览");
  registered.set(box, view);
  visibility.observe(box);
  if (card) {
    box.append(el("span", t("Live", "动态"), "live-label"));
    return box;
  }

  const wrapper = el("div", null, "art-player");
  const toolbar = el("div", null, "player-tools");
  const toggle = el("button");
  const restart = el("button", t("↻ Restart", "↻ 重播"));
  const enlarge = el("button");
  const controls = { enabled: autoplay, refresh };
  view.detail = controls;

  function refresh() {
    const stop = row.preview ? t("Show still", "看静帧") : t("Stop", "停止");
    toggle.textContent = controls.enabled ? stop : t("▶ Play", "▶ 播放");
    toggle.dataset.icon = controls.enabled ? "Ⅱ" : "▶";
    restart.disabled = !controls.enabled;
    restart.dataset.icon = "↻";
    enlarge.textContent = wrapper.classList.contains("expanded") ? t("Shrink", "缩小") : t("Expand", "放大");
    enlarge.dataset.icon = "⛶";
    for (const control of [toggle, restart, enlarge]) {
      control.title = control.textContent;
      control.setAttribute("aria-label", control.textContent);
    }
  }

  toggle.onclick = () => {
    controls.enabled = !controls.enabled;
    refresh();
    update();
  };
  restart.onclick = () => { unmount(view); update(); };
  enlarge.onclick = () => {
    const expanded = wrapper.classList.toggle("expanded");
    refresh();
    if (expanded) wrapper.scrollIntoView({ block: "nearest" });
  };
  refresh();
  toolbar.append(toggle, restart, enlarge);
  wrapper.append(box, toolbar);
  return wrapper;
}

export function labelAutoplay() {
  autoplayButton.setAttribute("aria-pressed", String(autoplay));
  autoplayButton.textContent = autoplay ? t("Autoplay on", "自动播放 · 开") : t("Autoplay off", "自动播放 · 关");
}

autoplayButton.onclick = () => {
  autoplay = !autoplay;
  try { localStorage.setItem("pz-autoplay", autoplay ? "on" : "off"); } catch {}
  labelAutoplay();
  update();
};

motion.addEventListener("change", () => {
  if (!motion.matches) return;
  autoplay = false;
  for (const { detail } of registered.values()) {
    if (!detail) continue;
    detail.enabled = false;
    detail.refresh();
  }
  labelAutoplay();
  update();
});

document.addEventListener("visibilitychange", update);
dialog.addEventListener("cancel", event => {
  const shrink = dialog.querySelector<HTMLButtonElement>(".art-player.expanded .player-tools button:last-child");
  if (shrink) {
    event.preventDefault();
    shrink.click();
  }
});
