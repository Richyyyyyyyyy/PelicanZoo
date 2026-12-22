import { type Entry, players, previewPath, published, site } from "./catalog";
import { get } from "./dom";
import { t } from "./i18n";

const panel = get("#discussion");
const mount = get("#discussion .giscus");
const description = get('meta[name="description"]', HTMLMetaElement);
const backlink = get('meta[name="giscus:backlink"]', HTMLMetaElement);
const originalDescription = description.content;
let current: ReturnType<typeof config> | undefined;

// A work's discussion key never depends on language, title, or share URL.
function config(row: Entry) {
  // giscus preserves SPA fragments starting with #/ in backlinks.
  const backLink = site + "#/art/" + row.id;
  const name = [...new Set([row.title_en, row.title].filter(Boolean))].join(" · ")
    .replace(/\s+/g, " ").replace(/[&<>\[\]()!*_`~@#\\]/g, c => "&#" + c.charCodeAt(0) + ";");
  let preview = previewPath(row);
  if (!preview && row.artifact && players.get(row.id)?.kind === "image") {
    preview = row.path + "/" + row.artifact.file;
  }
  let body = "**[" + name + "](" + backLink + ")**";
  if (preview) body += "\n\n[![" + name + "](" + site + preview + ")](" + backLink + ")";
  return { term: "PelicanZoo / " + row.id, backLink, description: body, lang: t("en", "zh-CN") };
}

function switchWork(frame: HTMLIFrameElement) {
  // Reload the widget when switching so pending posts cannot carry over to another work.
  if (!current) return;
  const url = new URL(frame.src);
  if (url.origin !== "https://giscus.app") return;
  const { lang, ...params } = current;
  const path = "/" + lang + "/widget";
  if (url.pathname === path &&
      Object.entries(params).every(([key, value]) => url.searchParams.get(key) === value)) return;
  url.pathname = path;
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  frame.src = url.href;
}

export function showDiscussion(row?: Entry) {
  panel.hidden = !published || !row;
  if (!published || !row) return;
  try { sessionStorage.setItem("pz-work", row.id); } catch {}
  current = config(row);
  const frame = mount.querySelector("iframe");
  if (frame) return switchWork(frame);
  if (panel.querySelector("script")) return;

  // The official client reads these meta tags synchronously at startup.
  backlink.content = current.backLink;
  description.content = current.description;
  mount.replaceChildren();
  const script = document.createElement("script");
  script.src = "https://giscus.app/client.js";
  script.async = false;
  script.crossOrigin = "anonymous";
  Object.assign(script.dataset, {
    repo: "Richyyyyyyyyy/PelicanZoo", repoId: "R_kgDOWcVjBw",
    category: "Announcements", categoryId: "DIC_kwDOWcVjB84DOCeR",
    mapping: "specific", term: current.term, strict: "1", reactionsEnabled: "1", emitMetadata: "0",
    inputPosition: "top", theme: "light", lang: current.lang
  });
  script.onload = script.onerror = () => {
    script.remove();
    description.content = originalDescription;
    const widget = mount.querySelector("iframe");
    if (widget) switchWork(widget);
    else mount.textContent = t("Comments unavailable.", "评论暂时无法加载。");
    if (current && panel.closest("dialog")?.open && !location.hash && !panel.hidden) {
      history.replaceState(null, "", current.backLink);
    }
  };
  panel.append(script);
}
