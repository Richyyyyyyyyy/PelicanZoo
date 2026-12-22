"use strict";
const { entries, prompts } = window.ZOO;
const $ = id => document.getElementById(id);
const dialog = document.querySelector("dialog");
const chosen = new Set();
const locale = new URLSearchParams(location.search).get("lang");
let language = locale || (navigator.language.startsWith("zh") ? "zh" : "en");
try { language = locale || localStorage.getItem("pz-language") || language; } catch {}
const t = (en, zh) => language === "zh" ? zh : en;
const tracks = {
  "claude-code": ["Claude Code", "Claude Code"], native: ["Native agent", "原生 Agent"],
  "text-to-image": ["Text to image", "文生图"], archive: ["Archive", "历史馆藏"], community: ["Community", "社区投稿"]
};
const states = {
  completed: ["Delivered", "已交付"], invalid: ["Invalid", "未达规格"], failed: ["Failed", "失败"],
  timeout: ["Timeout", "超时"], refused: ["Refused", "拒答"], linked: ["External", "外部链接"]
};
const title = r => t(r.title_en || r.title, r.title);
const agentName = a => a && [a.name, a.version].filter(Boolean).join(" ");
const medium = r => r.artifact?.file.split(".").pop().toUpperCase();
const isZoo = r => r.id === "pelicanzoo" && r.source_url === "https://richyyyyyyyyy.github.io/PelicanZoo/";
const num = r => isZoo(r) ? "∞" : r.accession == null ? r.id.slice(-8) : String(r.accession).padStart(3, "0");
const fileMode = location.protocol === "file:";
const live = location.origin === "https://richyyyyyyyyy.github.io" && location.pathname.startsWith("/PelicanZoo/");
const artLink = r => new URL(location.pathname + "#art/" + r.id, location.origin);
const route = r => r.run?.routing?.effective_id === "gpt-5.6-luna" ? "luna" :
  r.run?.routing_review_pending ? "pending" : r.run?.routing ? "known" : "unknown";
let visible = entries;

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function preview(r, badge = false) {
  const box = el("div", null, "preview");
  if (r.preview || isZoo(r)) {
    const img = el("img");
    img.src = isZoo(r) ? "web/park.svg" : r.path + "/" + r.preview.file;
    img.alt = title(r);
    if (badge) img.loading = "lazy";
    box.append(img);
  } else box.textContent = r.artifact ? t("No preview", "暂无预览") : t(...states[r.status]);
  if (badge) box.append(el("span", "#" + num(r), "serial"));
  return playback.watch(box, r, badge, t);
}
function mark(r, parent) {
  if (route(r) === "luna") {
    const reviewed = r.run.routing.evidence === "owner-review";
    parent.append(el("span", reviewed ? t("↪ 5.6 Luna · visual review", "↪ 5.6 Luna · 看图判定") :
      "↪ 5.6 Luna · " + r.run.routing.evidence, "mark"));
  }
  if (route(r) === "pending") parent.append(el("span", t("Route under review", "路由待定"), "mark pending"));
}

const countTokens = n => n == null ? "—" : n.toLocaleString("en-US");
const usd = n => n == null ? "—" : n > 0 && n < .0001 ? "< $0.0001" : "$" + n.toFixed(4);
function usagePanel(row) {
  const usage = row.run.usage;
  const price = row.api_estimate;
  const panel = el("section", null, "usage");
  const stats = el("dl");
  function line(name, value) {
    stats.append(el("dt", name), el("dd", value));
  }
  panel.append(el("h3", t("Token usage", "Token 消耗")));
  line(t("Total", "总计"), countTokens(usage.total_tokens));
  line(t("Input", "输入"), countTokens(usage.input_tokens));
  line(t("↳ Cached", "↳ 其中缓存命中"), countTokens(usage.cached_input_tokens));
  line(t("Output", "输出"), countTokens(usage.output_tokens));
  line(t("↳ Reasoning", "↳ 其中推理"), countTokens(usage.reasoning_tokens));
  if (usage.requests) line(t("Requests", "请求次数"), countTokens(usage.requests));
  const imageAgent = usage.scope === "image-agent-only";
  const caption = imageAgent ? t("Agent estimate", "Agent 估价") : t("API estimate", "请求模型估价");
  line(caption, usd(price?.usd));
  if (price?.route_usd != null) line(t("If routed to ", "若路由至 ") + price.route_model, usd(price.route_usd));
  if (usage.cost_usd != null) line(t("Actual cost", "实际费用"), usd(usage.cost_usd));
  panel.append(stats);
  if (usage.unreconciled) panel.append(el("p", t("Reported totals disagree with the breakdown. No estimate.",
    "日志总数与分项不符，保留原始计数，暂不估价。")));
  if (usage.scope === "partial-agent") panel.append(el("p", t("Recorded before interruption only.", "仅统计中断前有记录的部分。")));
  if (imageAgent) panel.append(el("p", t("Agent tokens only, excluding image generation.", "仅含 Agent 用量，不含图像生成费用。")));
  if (price) {
    const source = el("a", t("API rates ↗", "API 单价 ↗"));
    source.href = price.source;
    source.target = "_blank";
    source.rel = "noopener noreferrer";
    const note = el("p", price.model + " · " + price.as_of + " · ");
    note.append(source, t(" · Estimated USD, before discounts.", " · 美元估算，不代表实际扣费。"));
    panel.append(note);
  }
  return panel;
}

function copier(label, value, css) {
  const button = el("button", label, css);
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(value);
      button.textContent = t("Copied", "已复制");
      setTimeout(() => { button.textContent = label; }, 1700);
    } catch {
      const fallback = el("code", value);
      button.replaceWith(fallback);
      const range = document.createRange();
      range.selectNodeContents(fallback);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
    }
  };
  return button;
}
function detail(r) {
  const {model = {}, agent, batch, duration_ms, started_at, usage, routing, image} = r.run || {};
  const item = el("article"), left = el("div"), right = el("div"), fields = el("dl");
  function field(en, zh, value) {
    fields.append(el("dt", t(en, zh)), el("dd", value ?? t("Unknown", "未记录")));
  }
  field("Prompt ID", "题号", r.prompt_id);
  field("Track", "轨道", t(...tracks[r.track]) + " · " + t(...states[r.status]));
  field("Credit", "署名", r.credit);
  if (r.run) {
    field("Requested", "请求模型", model.id);
    field("Returned ID", "返回模型", model.resolved_id);
    field("Routing", "路由判定", routing ? routing.effective_id + " · " + routing.evidence :
      route(r) === "pending" ? t("Under review", "待定") : t("Unverified", "未核实"));
    if (routing?.note) field("Evidence", "依据", routing.evidence === "owner-review" ?
      t(routing.note, "由馆藏所有者看图判断，缺少上游回执。") : routing.note);
    field("Developer", "模型开发方", model.developer);
    field("Provider", "供应商", model.provider);
    if (model.route) field("Gateway", "接入方式", model.route);
    field("Effort", "思考强度", model.reasoning_effort);
    field("Agent", "Agent", agentName(agent));
    field("Started", "开始时间", started_at);
    field("Elapsed", "整轮用时", duration_ms ? duration_ms / 1000 + " s" : null);
    if (batch) field("Batch", "采样", batch.id + " · " + batch.attempt + "/" + batch.planned);
    if (image) {
      field("Image", "图像", image.profile + " · " + image.width + " × " + image.height);
      field("Architecture", "架构", image.architecture);
      field("Sampler", "采样器", image.sampler);
      field("Seed", "种子", r.run.settings?.seed);
    }
  }
  if (r.prompt) field("Original text", "原始题面", r.prompt);
  if (r.reason) field("Reason", "原因", r.reason);
  if (r.artifact) field("Original", "原件", r.artifact.file + " · " + r.artifact.bytes.toLocaleString() + " B");
  field("License", "许可", r.license);
  if (r.notes) field("Notes", "备注", isZoo(r) ? t(r.notes, "∞ 号馆藏。饲养员想登记园里所有鹈鹕，结果把整座动物园也装进了展柜。顺着原作链接，你会回到入口。") : r.notes);
  const links = el("div", null, "actions");
  function link(label, href, filename) {
    const a = el("a", label);
    a.href = href;
    if (filename) a.download = filename;
    else { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    links.append(a);
  }
  if (r.artifact) {
    const path = r.path + "/" + r.artifact.file;
    if (fileMode) {
      field("File path", "原件路径", path);
      links.append(copier(t("Copy path", "复制路径"), path));
    } else {
      link(t("Download ↓", "下载原件 ↓"), path + (window.ZOO.downloadSuffix || ""), r.id + r.artifact.file.slice(8));
    }
  }
  link(t("Record", "记录") + " JSON", r.path + "/record.json");
  if (!fileMode) links.append(copier(t("Share link", "复制作品链接"), artLink(r).href));
  if (isZoo(r)) link(t("Visit this very zoo ↻", "回到这座动物园 ↻"), r.source_url);
  else if (r.source_url?.startsWith("https://")) link(t("Source ↗", "查看出处 ↗"), r.source_url);
  left.append(preview(r), links);
  if (usage) left.append(usagePanel(r));
  mark(r, right);
  right.append(el("h2", title(r)), fields);
  item.append(left, right);
  return item;
}

// Keep a single giscus client. Opening another work updates the discussion key.
let discussionConfig;
function syncDiscussion() {
  const frame = document.querySelector(".giscus-frame");
  if (frame && discussionConfig) {
    frame.contentWindow.postMessage({giscus:{setConfig:discussionConfig}}, "https://giscus.app");
  }
}
function comments(r) {
  const panel = $("discussion");
  panel.hidden = !r || !live;
  if (panel.hidden) return;
  try { sessionStorage.setItem("pz-work",r.id); } catch {}
  const term = "PelicanZoo / " + r.id;
  const backlink = artLink(r).href;
  const mount = panel.querySelector(".giscus");
  document.querySelector('meta[name="giscus:backlink"]').content = backlink;
  discussionConfig = {term, backLink:backlink, lang:t("en","zh-CN")};
  if (mount.querySelector("iframe")) {
    syncDiscussion();
    return;
  }
  if (panel.querySelector("script")) return;
  mount.replaceChildren();
  const script = el("script");
  script.src = "https://giscus.app/client.js";
  script.async = false;
  script.crossOrigin = "anonymous";
  Object.assign(script.dataset, {
    repo:"Richyyyyyyyyy/PelicanZoo", repoId:"R_kgDOWcVjBw",
    category:"Announcements", categoryId:"DIC_kwDOWcVjB84DOCeR",
    mapping:"specific", term, strict:"1", reactionsEnabled:"1", emitMetadata:"0",
    inputPosition:"top", theme:"light", lang:t("en","zh-CN")
  });
  script.onload = () => {
    script.remove();
    const frame = mount.querySelector("iframe");
    frame?.addEventListener("load", syncDiscussion);
    if (dialog.open && !location.hash && !panel.hidden) history.replaceState(null, "", discussionConfig.backLink);
  };
  script.onerror = () => { script.remove(); mount.textContent = t("Comments unavailable.", "评论暂时无法加载。"); };
  panel.append(script);
}
function openDetails(records) {
  playback.reset($("details"));
  $("sheet").textContent = records.map(r => "PZ / " + r.id).join("   +   ");
  $("details").replaceChildren(...records.map(detail));
  if (!dialog.open) dialog.showModal();
  playback.update();
  dialog.scrollTop = 0;
  comments(records.length === 1 && records[0]);
}
function openFromLink() {
  const record = entries.find(r => location.hash === "#art/" + r.id);
  if (record) openDetails([record]);
  else if (dialog.open) dialog.close();
}
function visit(r) {
  if (fileMode) openDetails([r]);
  else location.hash = "art/" + r.id;
}
window.addEventListener("hashchange", openFromLink);
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  playback.reset($("details"));
  playback.update();
  if (!fileMode && location.hash.startsWith("#art/")) history.replaceState(null, "", location.pathname + location.search);
});
function selection() {
  $("clear").hidden = !chosen.size;
  $("compare").disabled = chosen.size !== 2;
  $("compare").textContent = t("Compare", "并排看") + " · " + chosen.size + " / 2";
  for (const box of document.querySelectorAll(".bottom input")) box.disabled = !box.checked && chosen.size === 2;
}
function card(r) {
  const run = r.run || {};
  const article = el("article", null, "card");
  const open = el("button", null, "open");
  const kind = r.status === "completed" ? medium(r) : t(...states[r.status]);
  const body = el("div", null, "caption"), line = el("div", null, "subject-line");
  line.append(el("h3", title(r)), el("span", kind, "medium " + kind.toLowerCase()));
  const meta = el("div", null, "caption-line");
  meta.append(el("span", run.model?.id || agentName(run.agent) || r.credit, "model"),
    el("span", [run.model?.reasoning_effort, run.duration_ms && (run.duration_ms/1000).toFixed(1)+"s"].filter(Boolean).join(" · ")));
  body.append(line, meta);
  if (run.usage) {
    const metrics = el("div",null,"caption-line costs");
    const scope = run.usage.scope === "image-agent-only" ? "Agent " : "";
    const total = countTokens(run.usage.total_tokens);
    const partial = run.usage.scope === "partial-agent" ? t("partial · ", "部分 · ") : "";
    const price = r.api_estimate ? "API ≈ " + usd(r.api_estimate.usd) : t("No estimate", "暂无估价");
    metrics.append(el("span",partial + scope + total + " tokens"),el("span",price));
    body.append(metrics);
  }
  mark(r, body);
  open.append(body);
  open.onclick = () => visit(r);
  const bottom = el("div", null, "bottom"), label = el("label"), box = el("input");
  box.type = "checkbox";
  box.setAttribute("aria-label", t("Compare ", "对比 ") + title(r));
  box.checked = chosen.has(r);
  box.onchange = () => {
    if (box.checked) chosen.add(r);
    else chosen.delete(r);
    selection();
  };
  label.append(box, t("Compare", "对比"));
  bottom.append(el("span", [run.started_at?.slice(0, 10), run.agent?.name || t(...tracks[r.track])].filter(Boolean).join(" · ")), label);
  article.append(preview(r,true), open, bottom);
  return article;
}
function render() {
  const q = $("query").value.trim().toLowerCase();
  const matches = (id, value) => !$(id).value || $(id).value === value;
  visible = entries.filter(r => {
    const m = r.run?.model;
    return matches("track",r.track) && matches("subject",r.prompt_id) && matches("medium",medium(r)) &&
      matches("route",route(r)) && [r.title, r.title_en, r.credit, r.task, r.task_zh, r.id,
        m?.developer, m?.provider, m?.id, m?.resolved_id, r.run?.routing?.effective_id,
        m?.reasoning_effort, agentName(r.run?.agent)].join(" ").toLowerCase().includes(q);
  });
  playback.reset($("cards"));
  $("cards").replaceChildren(...visible.map(card));
  $("empty").hidden = visible.length !== 0;
  $("shuffle").disabled = !visible.length;
  $("found").textContent = visible.length;
  selection();
}
function showTopics(state) {
  $("gallery").hidden = state;
  $("questions").hidden = !state;
  $("home").setAttribute("aria-pressed", String(!state));
  $("topics").setAttribute("aria-pressed", String(state));
  playback.update();
}
function options(id, label, pairs) {
  const select = $(id), previous = select.value;
  select.replaceChildren(new Option(label, ""), ...pairs.map(([key, value]) => new Option(value, key)));
  select.value = previous;
}
function translate() {
  document.documentElement.lang = t("en","zh-CN");
  playback.labelAutoplay();
  document.title = t("PelicanZoo · An open collection of AI art","PelicanZoo · 鹈鹕动物园");
  for (const node of document.querySelectorAll("[data-zh]")) {
    node.dataset.en ||= node.textContent;
    node.textContent = t(node.dataset.en,node.dataset.zh);
  }
  $("query").placeholder = t("Search model, artist, ID…", "搜模型、作者、编号…");
  document.querySelector(".join").href = "https://github.com/Richyyyyyyyyy/PelicanZoo/issues/new?template=" +
    t("submission-en.yml", "submission.yml");
  $("query").setAttribute("aria-label", $("query").placeholder);
  const tasks = Object.entries(prompts);
  const subjects = tasks.map(([id,p]) => [id,t(p.title,p.title_zh)+" · "+p.language.toUpperCase()]);
  if (entries.some(r => r.prompt_id === "custom")) subjects.push(["custom",t("Open submission","自由投稿")]);
  options("subject", t("All prompts","全部题目"), subjects);
  options("track", t("All tracks","全部轨道"), Object.entries(tracks).map(([id,name])=>[id,t(...name)]));
  options("medium", t("All formats","全部格式"), [...new Set(entries.map(medium).filter(Boolean))].map(m=>[m,m]));
  options("route", t("All routes","全部路由"), [
    ["luna",t("5.6 Luna · flagged","5.6 Luna · 已标记")], ["pending",t("Under review","待定")],
    ["unknown",t("Unverified","未核实")], ["known",t("Other attribution","其他归因")]]);
  $("pelican").replaceChildren();
  $("playground").replaceChildren();
  for (const [id,p] of tasks.filter(([,p]) => p.language === "en")) {
    const row = el("div",null,"question");
    row.append(el("h3",t(p.title,p.title_zh)));
    const keys = [id,id.replace("-en-","-zh-")];
    for (const key of language === "en" ? keys : keys.reverse()) {
      const block = el("div",null,"prompt-row");
      const text = prompts[key].text;
      block.append(el("code",key),el("pre",text),copier(t("Copy","复制"),text,"copy"));
      row.append(block);
    }
    $(p.collection).append(row);
  }
  render();
}
$("total").textContent = entries.length;
$("models").textContent = new Set(entries.map(r=>r.run?.model?.id).filter(Boolean)).size;
$("count").textContent = Object.keys(prompts).length;
$("lang").onclick = () => {
  language = t("zh","en");
  try { localStorage.setItem("pz-language",language); } catch {}
  translate();
};
$("home").onclick = () => showTopics(false);
$("topics").onclick = () => showTopics(true);
$("compare").onclick = () => openDetails([...chosen]);
$("shuffle").onclick = () => visit(visible[Math.floor(Math.random()*visible.length)]);
const zoo = entries.find(isZoo);
const rings = [];
$("bell").addEventListener("click", () => {
  const now = performance.now();
  rings.push(now);
  while (now - rings[0] > 2000) rings.shift();
  if (rings.length === 3 && zoo) {
    rings.length = 0;
    visit(zoo);
  }
});
$("clear").onclick = () => { chosen.clear(); render(); };
$("reset").onclick = () => {
  $("route").value = $("medium").value = $("track").value = $("query").value = $("subject").value = "";
  chosen.clear();
  render();
};
for (const id of ["medium","subject", "track", "query","route"]) $(id).oninput = render;
if (fileMode) document.querySelector(".logo").href = "index.html";
translate();
if (live && new URLSearchParams(location.search).has("giscus")) {
  try {
    const id = sessionStorage.getItem("pz-work");
    if (entries.some(r=>r.id===id)) history.replaceState(null,"","#art/"+id);
  } catch {}
}
openFromLink();
