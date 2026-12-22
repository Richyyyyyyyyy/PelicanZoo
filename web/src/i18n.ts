import type { Entry, Language, Track } from "./catalog";

function initialLanguage(): Language {
  const locale = new URLSearchParams(location.search).get("lang");
  if (locale === "zh" || locale === "en") return locale;
  try {
    const saved = localStorage.getItem("pz-language");
    if (saved === "zh" || saved === "en") return saved;
  } catch { /* Storage may be unavailable for file URLs. */ }
  return navigator.language.startsWith("zh") ? "zh" : "en";
}

let language = initialLanguage();

export function toggleLanguage() {
  language = language === "en" ? "zh" : "en";
  try { localStorage.setItem("pz-language", language); } catch {}
}

export function t<T>(en: T, zh: T): T {
  return language === "zh" ? zh : en;
}

type Translation = [en: string, zh: string];

export const tracks: Record<Track, Translation> = {
  "claude-code": ["Claude Code", "Claude Code"],
  native: ["Native agent", "原生 Agent"],
  "text-to-image": ["Text to image", "文生图"],
  archive: ["Archive", "历史馆藏"],
  community: ["Community", "社区投稿"]
};

export const states: Record<Entry["status"], Translation> = {
  completed: ["Delivered", "已交付"],
  invalid: ["Invalid", "未达规格"],
  failed: ["Failed", "失败"],
  timeout: ["Timeout", "超时"],
  refused: ["Refused", "拒答"],
  linked: ["External", "外部链接"]
};

export function title(row: Entry) {
  return t(row.title_en || row.title, row.title);
}

export function translatePage() {
  document.documentElement.lang = t("en", "zh-CN");
  document.title = t("PelicanZoo · An open collection of AI art", "PelicanZoo · 鹈鹕动物园");
  for (const node of document.querySelectorAll<HTMLElement>("[data-zh]")) {
    const { zh } = node.dataset;
    if (zh === undefined) continue;
    node.dataset.en ??= node.textContent;
    node.textContent = t(node.dataset.en, zh);
  }
}
