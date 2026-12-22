import {
  type Entry, agentName, downloadSuffix, isZoo, medium, offline, players, previewPath, route, site
} from "./catalog";
import { copier, el } from "./dom";
import { states, t, title, tracks } from "./i18n";
import { watch } from "./playback";
import { countTokens, usagePanel, usd } from "./usage";

function serial(row: Entry) {
  if (isZoo(row)) return "∞";
  return row.accession == null ? row.id.slice(-8) : String(row.accession).padStart(3, "0");
}

function preview(row: Entry, badge = false) {
  const box = el("div", null, "preview");
  const src = previewPath(row);
  if (src) {
    const img = el("img");
    img.src = src;
    img.alt = title(row);
    if (badge) img.loading = "lazy";
    box.append(img);
  } else {
    const text = players.has(row.id) ? t("▶ Open to play", "▶ 打开播放")
      : row.artifact ? t("No preview", "暂无预览") : t(...states[row.status]);
    box.append(el("span", text, "placeholder"));
  }
  if (badge) box.append(el("span", "#" + serial(row), "serial"));
  return watch(box, row, badge);
}

function mark(row: Entry, parent: HTMLElement) {
  const routing = row.run?.routing;
  if (route(row) === "luna" && routing) {
    const evidence = routing.evidence === "owner-review" ? t("visual review", "看图判定") : routing.evidence;
    parent.append(el("span", "↪ 5.6 Luna · " + evidence, "mark"));
  }
  if (route(row) === "pending") {
    parent.append(el("span", t("Route under review", "路由待定"), "mark pending"));
  }
}

export function detail(r: Entry) {
  const item = el("article"), left = el("div"), right = el("div"), fields = el("dl");
  function field(en: string, zh: string, value?: string | number | null) {
    fields.append(el("dt", t(en, zh)), el("dd", value ?? t("Unknown", "未记录")));
  }
  field("Prompt ID", "题号", r.prompt_id);
  field("Track", "轨道", t(...tracks[r.track]) + " · " + t(...states[r.status]));
  field("Credit", "署名", r.credit);
  if (r.run) {
    const { model, agent, batch, duration_ms, started_at, routing, image } = r.run;
    field("Requested", "请求模型", model?.id);
    field("Returned ID", "返回模型", model?.resolved_id);
    field("Routing", "路由判定", routing ? routing.effective_id + " · " + routing.evidence :
      route(r) === "pending" ? t("Under review", "待定") : t("Unverified", "未核实"));
    if (routing?.note) field("Evidence", "依据", routing.evidence === "owner-review" ?
      t(routing.note, "由馆藏所有者看图判断，缺少上游回执。") : routing.note);
    field("Developer", "模型开发方", model?.developer);
    field("Provider", "供应商", model?.provider);
    if (model?.route) field("Gateway", "接入方式", model?.route);
    field("Effort", "思考强度", model?.reasoning_effort);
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
  function link(label: string, href: string, filename?: string) {
    const a = el("a", label);
    a.href = href;
    if (filename) a.download = filename;
    else { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    links.append(a);
  }
  if (r.artifact) {
    const path = r.path + "/" + r.artifact.file;
    if (offline) {
      field("File path", "原件路径", path);
      links.append(copier(t("Copy path", "复制路径"), path));
    } else {
      const ext = r.artifact.file.slice("original".length);
      const kind = players.get(r.id)?.kind;
      const native = kind === "video" || kind === "image";
      link(t("Download ↓", "下载原件 ↓"), native ? path : path + downloadSuffix, r.id + ext);
    }
  }
  link(t("Record", "记录") + " JSON", r.path + "/record.json");
  if (!offline) {
    const share = new URL(location.pathname + "#art/" + r.id, location.origin);
    links.append(copier(t("Share link", "复制作品链接"), share.href));
  }
  if (isZoo(r)) link(t("Visit this very zoo ↻", "回到这座动物园 ↻"), site);
  else if (r.source_url?.startsWith("https://")) link(t("Source ↗", "查看出处 ↗"), r.source_url);
  left.append(preview(r), links);
  if (r.run?.usage) left.append(usagePanel(r.run.usage, r.api_estimate));
  mark(r, right);
  right.append(el("h2", title(r)), fields);
  item.append(left, right);
  return item;
}

export function card(r: Entry, checked: boolean, visit: () => void, select: (value: boolean) => void) {
  const run = r.run ?? {};
  const article = el("article", null, "card");
  const open = el("button", null, "open");
  const format = r.status === "completed" ? medium(r) : undefined;
  const kind = format ?? t(...states[r.status]);
  const body = el("div", null, "caption"), line = el("div", null, "subject-line");
  line.append(el("h3", title(r)), el("span", kind, "medium " + kind.toLowerCase()));
  const meta = el("div", null, "caption-line");
  meta.append(el("span", run.model?.id || agentName(run.agent) || r.credit, "model"),
    el("span", [run.model?.reasoning_effort, run.duration_ms && (run.duration_ms / 1000).toFixed(1) + "s"].filter(Boolean).join(" · ")));
  body.append(line, meta);
  if (run.usage) {
    const metrics = el("div", null, "caption-line costs");
    const scope = run.usage.scope === "image-agent-only" ? "Agent " : "";
    const total = countTokens(run.usage.total_tokens);
    const partial = run.usage.scope === "partial-agent" ? t("partial · ", "部分 · ") : "";
    const price = r.api_estimate ? "API ≈ " + usd(r.api_estimate.usd) : t("No estimate", "暂无估价");
    metrics.append(el("span", partial + scope + total + " tokens"), el("span", price));
    body.append(metrics);
  }
  mark(r, body);
  open.append(body);
  open.onclick = visit;
  const bottom = el("div", null, "bottom"), label = el("label"), box = el("input");
  box.type = "checkbox";
  box.setAttribute("aria-label", t("Compare ", "对比 ") + title(r));
  box.checked = checked;
  box.onchange = () => select(box.checked);
  label.append(box, t("Compare", "对比"));
  bottom.append(el("span", [run.started_at?.slice(0, 10), run.agent?.name || t(...tracks[r.track])].filter(Boolean).join(" · ")), label);
  article.append(preview(r, true), open, bottom);
  return article;
}
