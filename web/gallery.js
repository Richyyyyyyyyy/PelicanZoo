"use strict";

const { entries, prompts } = window.ZOO;
const tracks = { "claude-code": "Claude Code", native: "原生 Agent", archive: "历史馆藏", community: "社区投稿" };
const states = { completed: "已交付", invalid: "未达规格", failed: "失败", timeout: "超时", refused: "拒答", linked: "外部链接" };
const chosen = new Set();
const $ = id => document.getElementById(id);

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function preview(r) {
  const box = element("div", null, "preview");
  if (r.preview) {
    const image = element("img");
    image.src = r.path + "/" + r.preview.file;
    image.alt = r.title;
    image.loading = "lazy";
    box.append(image);
  } else box.textContent = r.artifact ? "暂无预览" : states[r.status];
  return box;
}

function agentName(agent) {
  return agent ? [agent.name, agent.version].filter(Boolean).join(" ") : null;
}

function detail(r) {
  const { model = {}, agent, batch, duration_ms, started_at, usage } = r.run || {};
  const item = element("article");
  const fields = element("dl");
  function field(key, value) {
    fields.append(element("dt", key), element("dd", value ?? "未记录"));
  }
  field("题目", r.task);
  field("轨道", tracks[r.track] + " · " + states[r.status]);
  field("创作者", r.credit);
  if (r.run) {
    field("请求模型", model.id);
    field("返回模型", model.resolved_id);
    field("开发方", model.developer);
    field("供应商", model.provider);
    field("路由", model.route);
    field("思考强度", model.reasoning_effort);
    field("Agent", agentName(agent));
    field("开始时间", started_at);
    field("整轮用时", duration_ms ? duration_ms / 1000 + " 秒" : null);
    if (batch) field("采样", batch.id + " · " + batch.attempt + "/" + batch.planned);
    if (usage) field("用量", JSON.stringify(usage));
  }
  if (r.prompt) field("原提示词", r.prompt);
  if (r.reason) field("原因", r.reason);
  if (r.artifact) field("原件", r.artifact.file + " · " + r.artifact.bytes.toLocaleString() + " B");
  field("许可", r.license);
  if (r.notes) field("备注", r.notes);
  const links = element("div", null, "actions");
  function link(label, href, filename) {
    const a = element("a", label);
    a.href = href;
    if (filename) a.download = filename;
    else { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    links.append(a);
  }
  if (r.artifact) {
    const path = r.path + "/" + r.artifact.file;
    // A file: URL may navigate instead of honoring "download". Keep raw code inert.
    if (location.protocol === "file:") {
      field("原件路径", path);
      const copy = element("button", "复制原件路径");
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(path);
          copy.textContent = "已复制";
        } catch {
          copy.textContent = "请手动复制上方路径";
        }
      };
      links.append(copy);
    } else {
      link("下载原件 ↓", path + (window.ZOO.downloadSuffix || ""), r.id + r.artifact.file.slice(8));
    }
  }
  link("记录 JSON", r.path + "/record.json");
  if (location.protocol !== "file:") {
    const share = element("button", "复制作品链接");
    share.onclick = async () => {
      const url = new URL("#art/" + r.id, location.href);
      try {
        await navigator.clipboard.writeText(url.href);
        share.textContent = "已复制";
      } catch {
        share.replaceWith(element("span", url.href));
      }
    };
    links.append(share);
  }
  if (r.source_url?.startsWith("https://")) link("查看出处 ↗", r.source_url);
  item.append(preview(r), element("h2", r.title), fields, links);
  return item;
}

function openDetails(records) {
  $("details").replaceChildren(...records.map(detail));
  const dialog = document.querySelector("dialog");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

const dialog = document.querySelector("dialog");
function openFromLink() {
  const record = entries.find(r => location.hash === "#art/" + r.id);
  if (record) openDetails([record]);
  else if (dialog.open) dialog.close();
}
window.addEventListener("hashchange", openFromLink);
dialog.addEventListener("close", () => {
  if (location.hash.startsWith("#art/")) history.replaceState(null, "", location.pathname + location.search);
});

function selection() {
  $("clear").hidden = chosen.size === 0;
  $("compare").disabled = chosen.size !== 2;
  $("compare").textContent = "并排看 · " + chosen.size + " / 2";
  for (const box of document.querySelectorAll(".bottom input")) {
    box.disabled = !box.checked && chosen.size === 2;
  }
}

function card(r) {
  const run = r.run || {};
  const article = element("article", null, "card");
  const open = element("button", null, "open");
  const top = element("div", null, "meta");
  const kind = r.status === "completed" ? r.artifact.file.split(".").pop().toUpperCase() : states[r.status];
  top.append(element("span", tracks[r.track] + " / " + kind), element("span", run.started_at?.slice(0, 10)));
  const body = element("div", null, "caption");
  const subtitle = [run.model?.id, run.model?.reasoning_effort, run.duration_ms && (run.duration_ms/1000).toFixed(1) + "s"];
  body.append(top, element("h2", r.title), element("div", subtitle.filter(Boolean).join(" · ") || r.credit, "model"));
  open.append(preview(r), body);
  open.onclick = () => {
    if (location.protocol === "file:") openDetails([r]);
    else location.hash = "art/" + r.id;
  };
  const bottom = element("div", null, "bottom");
  const label = element("label");
  const box = element("input");
  box.type = "checkbox";
  box.setAttribute("aria-label", "对比 " + r.title);
  box.checked = chosen.has(r);
  box.onchange = () => {
    if (box.checked) chosen.add(r);
    else chosen.delete(r);
    selection();
  };
  label.append(box, "对比");
  bottom.append(element("span", agentName(run.agent) || r.task), label);
  article.append(open, bottom);
  return article;
}

function render() {
  const q = $("query").value.trim().toLowerCase();
  const rows = entries.filter(r => {
    const m = r.run?.model;
    return (!$("track").value || r.track === $("track").value) &&
      (!$("subject").value || r.prompt_id === $("subject").value) &&
      [r.title, r.credit, r.task, r.id, m?.developer, m?.provider, m?.id, m?.resolved_id,
        m?.reasoning_effort, agentName(r.run?.agent)].join(" ").toLowerCase().includes(q);
  });
  $("cards").replaceChildren(...rows.map(card));
  $("empty").hidden = rows.length !== 0;
  selection();
}

function showTopics(state) {
  $("gallery").hidden = state;
  $("questions").hidden = !state;
  $("home").setAttribute("aria-pressed", String(!state));
  $("topics").setAttribute("aria-pressed", String(state));
}

for (const [id, p] of Object.entries(prompts)) {
  const row = element("div", null, "question");
  const caption = element("div");
  const promptText = element("pre", p.text);
  caption.append(element("code", id), promptText);
  const copy = element("button", "复制题面", "copy");
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(p.text);
      copy.textContent = "已复制";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(promptText);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copy.textContent = "请手动复制";
    }
    setTimeout(() => { copy.textContent = "复制题面"; }, 1800);
  };
  row.append(caption, copy);
  $(p.collection).append(row);
  $("subject").add(new Option(p.title, id));
}
if (entries.some(r => r.prompt_id === "custom")) $("subject").add(new Option("自由投稿", "custom"));
for (const [id, title] of Object.entries(tracks)) $("track").add(new Option(title, id));
$("total").textContent = entries.length;
$("runs").textContent = entries.filter(r => ["native", "claude-code"].includes(r.track)).length;
$("count").textContent = Object.keys(prompts).length;
$("home").onclick = () => showTopics(false);
$("topics").onclick = () => showTopics(true);
$("compare").onclick = () => openDetails([...chosen]);
$("clear").onclick = () => { chosen.clear(); render(); };
$("reset").onclick = () => {
  $("track").value = $("query").value = $("subject").value = "";
  chosen.clear();
  render();
};
for (const id of ["subject", "track", "query"]) $(id).oninput = render;
render();
openFromLink();
