// Only reviewed HTML revisions have player documents. All other media stay still.
const playback = (() => {
  const sizes = window.ZOO.players || {};
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const button = document.getElementById("autoplay");
  const viewers = new Set();
  const showing = new Set();
  let autoplay = !motion.matches;
  try {
    if (localStorage.getItem("pz-autoplay") === "off") autoplay = false;
  } catch {}

  function fit(box) {
    const frame = box.querySelector("iframe");
    if (!frame) return;
    const [width,height] = sizes[box.dataset.player];
    const scale = Math.min(box.clientWidth / width, box.clientHeight / height);
    frame.style.transform = "translate(-50%,-50%) scale(" + scale + ")";
  }

  const resize = new ResizeObserver(changes => changes.forEach(change => fit(change.target)));
  function mount(box) {
    if (box.querySelector("iframe")) return;
    const id = box.dataset.player;
    const [width,height] = sizes[id];
    const frame = document.createElement("iframe");
    frame.title = box.querySelector("img").alt;
    frame.className = "art-frame";
    frame.setAttribute("sandbox","allow-scripts");
    frame.referrerPolicy = "no-referrer";
    frame.width = width;
    frame.height = height;
    if (box.closest(".card")) {
      frame.tabIndex = -1;
      frame.setAttribute("aria-hidden","true");
    }
    frame.onload = () => {
      if (frame.isConnected) box.classList.add("live");
    };
    frame.src = "dataset/players/" + id + ".html";
    box.append(frame);
    resize.observe(box);
    fit(box);
  }
  function unmount(box) {
    resize.unobserve(box);
    box.querySelector("iframe")?.remove();
    box.classList.remove("live");
  }
  function update() {
    const inDialog = document.querySelector("dialog").open;
    for (const box of showing) {
      const active = !document.hidden && (viewers.has(box)
        ? inDialog && box.dataset.enabled === "true"
        : !inDialog && autoplay && !document.getElementById("gallery").hidden);
      if (active) mount(box);
      else unmount(box);
    }
  }
  const visibility = new IntersectionObserver(changes => {
    for (const {target, isIntersecting} of changes) {
      if (isIntersecting && target.isConnected) showing.add(target);
      else {
        showing.delete(target);
        unmount(target);
      }
    }
    update();
  });
  function reset(container) {
    for (const box of container.querySelectorAll("[data-player]")) {
      visibility.unobserve(box);
      unmount(box);
      showing.delete(box);
      viewers.delete(box);
    }
  }
  function watch(box, row, card, t) {
    if (!Object.hasOwn(sizes,row.id)) return box;
    box.dataset.player = row.id;
    visibility.observe(box);
    if (card) {
      const badge = document.createElement("span");
      badge.className = "live-label";
      badge.textContent = t("Live", "动态");
      box.append(badge);
      return box;
    }

    viewers.add(box);
    box.dataset.enabled = String(autoplay);
    const wrapper = document.createElement("div");
    const toolbar = document.createElement("div");
    toolbar.className = "player-tools";
    const toggle = document.createElement("button");
    const restart = document.createElement("button");
    const enlarge = document.createElement("button");
    function label() {
      const active = box.dataset.enabled === "true";
      toggle.textContent = active ? t("Show still","看静帧") : t("▶ Play","▶ 播放");
      toggle.dataset.icon = active ? "Ⅱ" : "▶";
      restart.disabled = !active;
      restart.dataset.icon = "↻";
      enlarge.textContent = wrapper.classList.contains("expanded") ? t("Shrink","缩小") : t("Expand","放大");
      enlarge.dataset.icon = "⛶";
      for (const control of [toggle, restart, enlarge]) {
        control.title = control.textContent;
        control.setAttribute("aria-label", control.textContent);
      }
    }
    toggle.onclick = () => {
      box.dataset.enabled = String(box.dataset.enabled !== "true");
      label();
      update();
    };
    restart.textContent = t("↻ Restart","↻ 重播");
    restart.onclick = () => { unmount(box); update(); };
    enlarge.onclick = () => {
      wrapper.classList.toggle("expanded");
      label();
      if (wrapper.classList.contains("expanded")) wrapper.scrollIntoView({block:"nearest"});
    };
    wrapper.className = "art-player";
    label();
    toolbar.append(toggle,restart,enlarge);
    wrapper.append(box,toolbar);
    return wrapper;
  }
  function labelAutoplay() {
    button.setAttribute("aria-pressed",String(autoplay));
    button.textContent = document.documentElement.lang === "zh-CN"
      ? (autoplay ? "自动播放 · 开" : "自动播放 · 关")
      : (autoplay ? "Autoplay on" : "Autoplay off");
  }
  button.onclick = () => {
    autoplay = !autoplay;
    try { localStorage.setItem("pz-autoplay",autoplay ? "on" : "off"); } catch {}
    labelAutoplay();
    update();
  };
  motion.addEventListener("change", () => {
    if (!motion.matches) return;
    autoplay = false;
    for (const box of viewers) {
      if (box.dataset.enabled === "true") box.parentElement.querySelector("button").click();
    }
    labelAutoplay();
    update();
  });
  document.addEventListener("visibilitychange", update);
  document.querySelector("dialog").addEventListener("cancel", event => {
    const shrink = document.querySelector(".art-player.expanded .player-tools button:last-child");
    if (shrink) {
      event.preventDefault();
      shrink.click();
    }
  });
  return {watch, reset, update, labelAutoplay};
})();
