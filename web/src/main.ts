import { card, detail } from "./artwork";
import {
  type Entry, agentName, entries, isZoo, medium, offline, prompts, published, route
} from "./catalog";
import { showDiscussion } from "./discussions";
import { copier, el, get } from "./dom";
import { t, toggleLanguage, tracks, translatePage } from "./i18n";
import * as playback from "./playback";
import { startRide } from "./ride";

const dialog = get("dialog", HTMLDialogElement);
const details = get("#details");
const cards = get("#cards");
const query = get("#query", HTMLInputElement);
const format = get("#medium", HTMLSelectElement);
const subject = get("#subject", HTMLSelectElement);
const track = get("#track", HTMLSelectElement);
const routing = get("#route", HTMLSelectElement);
const filters = [query, format, subject, track, routing];
const compare = get("#compare", HTMLButtonElement);
const shuffle = get("#shuffle", HTMLButtonElement);
const chosen = new Set<Entry>();
let visible = entries;

function openDetails(records: Entry[]) {
  playback.reset(details);
  get("#sheet").textContent = records.map(r => "PZ / " + r.id).join("   +   ");
  details.replaceChildren(...records.map(detail));
  if (!dialog.open) dialog.showModal();
  playback.update();
  dialog.scrollTop = 0;
  showDiscussion(records.length === 1 ? records[0] : undefined);
}

function openFromLink() {
  const id = location.hash.match(/^#\/?art\/(.+)$/)?.[1];
  const record = entries.find(r => r.id === id);
  if (record) openDetails([record]);
  else if (dialog.open) dialog.close();
}

function visit(row: Entry) {
  if (offline) openDetails([row]);
  else location.hash = "art/" + row.id;
}

// The browser queues the close event. Clear the old route on dismissal so a
// link opened immediately afterwards cannot be erased by a late close event.
function clearArtworkRoute() {
  if (!offline && /^#\/?art\//.test(location.hash)) {
    history.replaceState(null, "", location.pathname + location.search);
  }
}

window.addEventListener("hashchange", openFromLink);
get("dialog form", HTMLFormElement).addEventListener("submit", clearArtworkRoute);
dialog.addEventListener("cancel", event => {
  if (playback.shrinkExpanded()) event.preventDefault();
  else clearArtworkRoute();
});
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  playback.reset(details);
  playback.update();
});

function selection() {
  get("#clear").hidden = !chosen.size;
  compare.disabled = chosen.size !== 2;
  compare.textContent = t("Compare", "并排看") + " · " + chosen.size + " / 2";
  for (const box of cards.querySelectorAll<HTMLInputElement>(".bottom input")) {
    box.disabled = !box.checked && chosen.size === 2;
  }
}

function matches(select: HTMLSelectElement, value?: string) {
  return !select.value || select.value === value;
}

function render() {
  const search = query.value.trim().toLowerCase();
  visible = entries.filter(row => {
    if (!matches(track, row.track) || !matches(subject, row.prompt_id) ||
        !matches(format, medium(row)) || !matches(routing, route(row))) return false;
    const model = row.run?.model;
    return [row.title, row.title_en, row.credit, row.task, row.task_zh, row.id,
      model?.developer, model?.provider, model?.id, model?.resolved_id, row.run?.routing?.effective_id,
      model?.reasoning_effort, agentName(row.run?.agent)].join(" ").toLowerCase().includes(search);
  });
  playback.reset(cards);
  cards.replaceChildren(...visible.map(row => card(row, chosen.has(row), () => visit(row), checked => {
    if (checked) chosen.add(row);
    else chosen.delete(row);
    selection();
  })));
  get("#empty").hidden = visible.length !== 0;
  shuffle.disabled = !visible.length;
  get("#found").textContent = String(visible.length);
  selection();
}

function showTopics(show: boolean) {
  get("#gallery").hidden = show;
  get("#questions").hidden = !show;
  get("#home").setAttribute("aria-pressed", String(!show));
  get("#topics").setAttribute("aria-pressed", String(show));
  playback.update();
}

type OptionPair = [value: string, label: string];

function options(select: HTMLSelectElement, label: string, pairs: OptionPair[]) {
  const previous = select.value;
  select.replaceChildren(new Option(label, ""), ...pairs.map(([key, value]) => new Option(value, key)));
  select.value = previous;
}

function renderPrompts() {
  const sections = { pelican: get("#pelican"), playground: get("#playground") };
  for (const section of Object.values(sections)) section.replaceChildren();
  for (const [id, prompt] of Object.entries(prompts)) {
    if (prompt.language !== "en") continue;
    const row = el("div", null, "question");
    row.append(el("h3", t(prompt.title, prompt.title_zh)));
    const zh = id.replace("-en-", "-zh-");
    for (const key of t([id, zh], [zh, id])) {
      const item = prompts[key];
      if (!item) continue;
      const block = el("div", null, "prompt-row");
      block.append(el("code", key), el("pre", item.text), copier(t("Copy", "复制"), item.text, "copy"));
      row.append(block);
    }
    sections[prompt.collection].append(row);
  }
}

function translate() {
  translatePage();
  playback.labelAutoplay();
  query.placeholder = t("Search model, artist, ID…", "搜模型、作者、编号…");
  query.setAttribute("aria-label", query.placeholder);
  get(".join", HTMLAnchorElement).href = "https://github.com/Richyyyyyyyyy/PelicanZoo/issues/new?template=" +
    t("submission-en.yml", "submission.yml");
  const subjects: OptionPair[] = Object.entries(prompts).map(([id, p]) =>
    [id, t(p.title, p.title_zh) + " · " + p.language.toUpperCase()]);
  if (entries.some(r => r.prompt_id === "custom")) subjects.push(["custom", t("Open submission", "自由投稿")]);
  options(subject, t("All prompts", "全部题目"), subjects);
  options(track, t("All tracks", "全部轨道"), Object.entries(tracks).map(([id, name]) => [id, t(...name)]));
  const formats = new Set(entries.map(medium).filter(value => value !== undefined));
  options(format, t("All formats", "全部格式"), [...formats].map(m => [m, m]));
  options(routing, t("All routes", "全部路由"), [
    ["luna", t("5.6 Luna · flagged", "5.6 Luna · 已标记")], ["pending", t("Under review", "待定")],
    ["unknown", t("Unverified", "未核实")], ["known", t("Other attribution", "其他归因")]
  ]);
  renderPrompts();
  render();
}

startRide();
get("#total").textContent = String(entries.length);
get("#models").textContent = String(new Set(entries.map(r => r.run?.model?.id).filter(Boolean)).size);
get("#count").textContent = String(Object.keys(prompts).length);
get("#lang").onclick = () => { toggleLanguage(); translate(); };
get("#home").onclick = () => showTopics(false);
get("#topics").onclick = () => showTopics(true);
compare.onclick = () => openDetails([...chosen]);
shuffle.onclick = () => {
  const row = visible[Math.floor(Math.random() * visible.length)];
  if (row) visit(row);
};

const zoo = entries.find(isZoo);
const rings: number[] = [];
get("#bell").addEventListener("click", () => {
  const now = performance.now();
  rings.push(now);
  while (rings[0] !== undefined && now - rings[0] > 2000) rings.shift();
  if (rings.length === 3 && zoo) {
    rings.length = 0;
    visit(zoo);
  }
});

get("#clear").onclick = () => { chosen.clear(); render(); };
get("#reset").onclick = () => {
  for (const filter of filters) filter.value = "";
  chosen.clear();
  render();
};
for (const filter of filters) filter.oninput = render;
if (offline) get(".logo", HTMLAnchorElement).href = "index.html";
translate();
if (published && new URLSearchParams(location.search).has("giscus")) {
  try {
    const id = sessionStorage.getItem("pz-work");
    if (entries.some(r => r.id === id)) history.replaceState(null, "", "#art/" + id);
  } catch {}
}
openFromLink();
