// Generated from web/src by npm run build.
"use strict";
(() => {
  // web/src/catalog.ts
  var { entries, prompts, downloadSuffix = "" } = window.ZOO;
  var players = new Map(Object.entries(window.ZOO.players));
  var site = "https://richyyyyyyyyy.github.io/PelicanZoo/";
  var offline = location.protocol === "file:";
  var published = location.href.startsWith(site);
  function isZoo(row) {
    return row.id === "pelicanzoo" && row.source_url === site;
  }
  function agentName(agent) {
    return agent && [agent.name, agent.version].filter(Boolean).join(" ");
  }
  function medium(row) {
    return row.artifact?.file.slice("original.".length).toUpperCase();
  }
  function route(row) {
    if (row.run?.routing?.effective_id === "gpt-5.6-luna") return "luna";
    if (row.run?.routing_review_pending) return "pending";
    return row.run?.routing ? "known" : "unknown";
  }
  function previewPath(row) {
    if (isZoo(row)) return "web/park.svg";
    if (row.preview) return row.path + "/" + row.preview.file;
  }

  // web/src/i18n.ts
  function initialLanguage() {
    const locale = new URLSearchParams(location.search).get("lang");
    if (locale === "zh" || locale === "en") return locale;
    try {
      const saved = localStorage.getItem("pz-language");
      if (saved === "zh" || saved === "en") return saved;
    } catch {
    }
    return navigator.language.startsWith("zh") ? "zh" : "en";
  }
  var language = initialLanguage();
  function toggleLanguage() {
    language = language === "en" ? "zh" : "en";
    try {
      localStorage.setItem("pz-language", language);
    } catch {
    }
  }
  function t(en, zh) {
    return language === "zh" ? zh : en;
  }
  var tracks = {
    "claude-code": ["Claude Code", "Claude Code"],
    native: ["Native agent", "原生 Agent"],
    "text-to-image": ["Text to image", "文生图"],
    archive: ["Archive", "历史馆藏"],
    community: ["Community", "社区投稿"]
  };
  var states = {
    completed: ["Delivered", "已交付"],
    invalid: ["Invalid", "未达规格"],
    failed: ["Failed", "失败"],
    timeout: ["Timeout", "超时"],
    refused: ["Refused", "拒答"],
    linked: ["External", "外部链接"]
  };
  function title(row) {
    return t(row.title_en || row.title, row.title);
  }
  function translatePage() {
    document.documentElement.lang = t("en", "zh-CN");
    document.title = t("PelicanZoo · An open collection of AI art", "PelicanZoo · 鹈鹕动物园");
    for (const node of document.querySelectorAll("[data-zh]")) {
      const { zh } = node.dataset;
      if (zh === void 0) continue;
      node.dataset.en ??= node.textContent;
      node.textContent = t(node.dataset.en, zh);
    }
  }

  // web/src/dom.ts
  function get(selector, type = HTMLElement) {
    const node = document.querySelector(selector);
    if (!(node instanceof type)) throw new Error("Missing or invalid element: " + selector);
    return node;
  }
  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = String(text);
    if (className) node.className = className;
    return node;
  }
  function copier(label, value, css) {
    const button = el("button", label, css);
    button.onclick = async () => {
      try {
        await navigator.clipboard.writeText(value);
        button.textContent = t("Copied", "已复制");
        setTimeout(() => {
          button.textContent = label;
        }, 1700);
      } catch {
        const fallback = el("code", value);
        button.replaceWith(fallback);
        const range = document.createRange();
        range.selectNodeContents(fallback);
        const selection2 = window.getSelection();
        selection2?.removeAllRanges();
        selection2?.addRange(range);
      }
    };
    return button;
  }

  // web/src/playback.ts
  var motion = matchMedia("(prefers-reduced-motion: reduce)");
  var autoplayButton = get("#autoplay", HTMLButtonElement);
  var dialog = get("dialog", HTMLDialogElement);
  var gallery = get("#gallery");
  var registered = /* @__PURE__ */ new Map();
  var visible = /* @__PURE__ */ new Set();
  var autoplay = !motion.matches;
  try {
    if (localStorage.getItem("pz-autoplay") === "off") autoplay = false;
  } catch {
  }
  function fit(element) {
    const player = registered.get(element)?.player;
    if (player?.kind !== "frame") return;
    const frame = element.querySelector("iframe");
    if (!frame) return;
    const scale = Math.min(element.clientWidth / player.width, element.clientHeight / player.height);
    frame.style.transform = "translate(-50%,-50%) scale(" + scale + ")";
  }
  var resize = new ResizeObserver((changes) => changes.forEach((change) => fit(change.target)));
  function mount({ box, id, name, source, player, detail: detail2 }) {
    if (box.querySelector(".art-frame,.art-media")) return;
    if (player.kind === "frame") {
      const frame = el("iframe", null, "art-frame");
      frame.title = name;
      frame.setAttribute("sandbox", "allow-scripts");
      frame.referrerPolicy = "no-referrer";
      frame.width = String(player.width);
      frame.height = String(player.height);
      if (!detail2) {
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
      media.controls = Boolean(detail2);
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
  function unmount({ box }) {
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
  function update() {
    for (const view of visible) {
      const active = view.detail ? dialog.open && view.detail.enabled : !dialog.open && autoplay && !gallery.hidden;
      if (active && !document.hidden) mount(view);
      else unmount(view);
    }
  }
  var visibility = new IntersectionObserver((changes) => {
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
  function reset(container) {
    for (const box of container.querySelectorAll("[data-player]")) {
      const view = registered.get(box);
      if (!view) continue;
      visibility.unobserve(box);
      unmount(view);
      visible.delete(view);
      registered.delete(box);
    }
  }
  function watch(box, row, card2) {
    const player = players.get(row.id);
    if (!player || !row.artifact) return box;
    const view = {
      box,
      id: row.id,
      name: title(row),
      source: row.path + "/" + row.artifact.file,
      player
    };
    box.dataset.player = row.id;
    box.dataset.error = t("Preview unavailable", "暂时无法预览");
    registered.set(box, view);
    visibility.observe(box);
    if (card2) {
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
    restart.onclick = () => {
      unmount(view);
      update();
    };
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
  function labelAutoplay() {
    autoplayButton.setAttribute("aria-pressed", String(autoplay));
    autoplayButton.textContent = autoplay ? t("Autoplay on", "自动播放 · 开") : t("Autoplay off", "自动播放 · 关");
  }
  autoplayButton.onclick = () => {
    autoplay = !autoplay;
    try {
      localStorage.setItem("pz-autoplay", autoplay ? "on" : "off");
    } catch {
    }
    labelAutoplay();
    update();
  };
  motion.addEventListener("change", () => {
    if (!motion.matches) return;
    autoplay = false;
    for (const { detail: detail2 } of registered.values()) {
      if (!detail2) continue;
      detail2.enabled = false;
      detail2.refresh();
    }
    labelAutoplay();
    update();
  });
  document.addEventListener("visibilitychange", update);
  function shrinkExpanded() {
    const shrink = dialog.querySelector(".art-player.expanded .player-tools button:last-child");
    if (!shrink) return false;
    shrink.click();
    return true;
  }

  // web/src/usage.ts
  var countTokens = (n) => n == null ? "—" : n.toLocaleString("en-US");
  var usd = (n) => n == null ? "—" : n > 0 && n < 1e-4 ? "< $0.0001" : "$" + n.toFixed(4);
  function usagePanel(usage, price) {
    const panel2 = el("section", null, "usage");
    const stats = el("dl");
    function line(name, value) {
      stats.append(el("dt", name), el("dd", value));
    }
    panel2.append(el("h3", t("Token usage", "Token 消耗")));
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
    panel2.append(stats);
    if (usage.unreconciled) panel2.append(el("p", t(
      "Reported totals disagree with the breakdown. No estimate.",
      "日志总数与分项不符，保留原始计数，暂不估价。"
    )));
    if (usage.scope === "partial-agent") panel2.append(el("p", t("Recorded before interruption only.", "仅统计中断前有记录的部分。")));
    if (imageAgent) panel2.append(el("p", t("Agent tokens only, excluding image generation.", "仅含 Agent 用量，不含图像生成费用。")));
    if (price) {
      const source = el("a", t("API rates ↗", "API 单价 ↗"));
      source.href = price.source;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      const note = el("p", price.model + " · " + price.as_of + " · ");
      note.append(source, t(" · Estimated USD, before discounts.", " · 美元估算，不代表实际扣费。"));
      panel2.append(note);
    }
    return panel2;
  }

  // web/src/artwork.ts
  function serial(row) {
    if (isZoo(row)) return "∞";
    return row.accession == null ? row.id.slice(-8) : String(row.accession).padStart(3, "0");
  }
  function preview(row, badge = false) {
    const box = el("div", null, "preview");
    const src = previewPath(row);
    if (src) {
      const img = el("img");
      img.src = src;
      img.alt = title(row);
      if (badge) img.loading = "lazy";
      box.append(img);
    } else {
      const text = players.has(row.id) ? t("▶ Open to play", "▶ 打开播放") : row.artifact ? t("No preview", "暂无预览") : t(...states[row.status]);
      box.append(el("span", text, "placeholder"));
    }
    if (badge) box.append(el("span", "#" + serial(row), "serial"));
    return watch(box, row, badge);
  }
  function mark(row, parent) {
    const routing2 = row.run?.routing;
    if (route(row) === "luna" && routing2) {
      const evidence = routing2.evidence === "owner-review" ? t("visual review", "看图判定") : routing2.evidence;
      parent.append(el("span", "↪ 5.6 Luna · " + evidence, "mark"));
    }
    if (route(row) === "pending") {
      parent.append(el("span", t("Route under review", "路由待定"), "mark pending"));
    }
  }
  function detail(r) {
    const item = el("article"), left = el("div"), right = el("div"), fields = el("dl");
    function field(en, zh, value) {
      fields.append(el("dt", t(en, zh)), el("dd", value ?? t("Unknown", "未记录")));
    }
    field("Prompt ID", "题号", r.prompt_id);
    field("Track", "轨道", t(...tracks[r.track]) + " · " + t(...states[r.status]));
    field("Credit", "署名", r.credit);
    if (r.run) {
      const { model, agent, batch, duration_ms, started_at, routing: routing2, image } = r.run;
      field("Requested", "请求模型", model?.id);
      field("Returned ID", "返回模型", model?.resolved_id);
      field("Routing", "路由判定", routing2 ? routing2.effective_id + " · " + routing2.evidence : route(r) === "pending" ? t("Under review", "待定") : t("Unverified", "未核实"));
      if (routing2?.note) field("Evidence", "依据", routing2.evidence === "owner-review" ? t(routing2.note, "由馆藏所有者看图判断，缺少上游回执。") : routing2.note);
      field("Developer", "模型开发方", model?.developer);
      field("Provider", "供应商", model?.provider);
      if (model?.route) field("Gateway", "接入方式", model?.route);
      field("Effort", "思考强度", model?.reasoning_effort);
      field("Agent", "Agent", agentName(agent));
      field("Started", "开始时间", started_at);
      field("Elapsed", "整轮用时", duration_ms ? duration_ms / 1e3 + " s" : null);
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
      else {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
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
  function card(r, checked, visit2, select) {
    const run = r.run ?? {};
    const article = el("article", null, "card");
    const open = el("button", null, "open");
    const format2 = r.status === "completed" ? medium(r) : void 0;
    const kind = format2 ?? t(...states[r.status]);
    const body = el("div", null, "caption"), line = el("div", null, "subject-line");
    line.append(el("h3", title(r)), el("span", kind, "medium " + kind.toLowerCase()));
    const meta = el("div", null, "caption-line");
    meta.append(
      el("span", run.model?.id || agentName(run.agent) || r.credit, "model"),
      el("span", [run.model?.reasoning_effort, run.duration_ms && (run.duration_ms / 1e3).toFixed(1) + "s"].filter(Boolean).join(" · "))
    );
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
    open.onclick = visit2;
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

  // web/src/discussions.ts
  var panel = get("#discussion");
  var mount2 = get("#discussion .giscus");
  var description = get('meta[name="description"]', HTMLMetaElement);
  var backlink = get('meta[name="giscus:backlink"]', HTMLMetaElement);
  var originalDescription = description.content;
  var current;
  function config(row) {
    const backLink = site + "#/art/" + row.id;
    const name = [...new Set([row.title_en, row.title].filter(Boolean))].join(" · ").replace(/\s+/g, " ").replace(/[&<>\[\]()!*_`~@#\\]/g, (c) => "&#" + c.charCodeAt(0) + ";");
    let preview2 = previewPath(row);
    if (!preview2 && row.artifact && players.get(row.id)?.kind === "image") {
      preview2 = row.path + "/" + row.artifact.file;
    }
    let body = "**[" + name + "](" + backLink + ")**";
    if (preview2) body += "\n\n[![" + name + "](" + site + preview2 + ")](" + backLink + ")";
    return { term: "PelicanZoo / " + row.id, backLink, description: body, lang: t("en", "zh-CN") };
  }
  function switchWork(frame) {
    if (!current) return;
    const url = new URL(frame.src);
    if (url.origin !== "https://giscus.app") return;
    const { lang, ...params } = current;
    const path = "/" + lang + "/widget";
    if (url.pathname === path && Object.entries(params).every(([key, value]) => url.searchParams.get(key) === value)) return;
    url.pathname = path;
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    frame.src = url.href;
  }
  function showDiscussion(row) {
    panel.hidden = !published || !row;
    if (!published || !row) return;
    try {
      sessionStorage.setItem("pz-work", row.id);
    } catch {
    }
    current = config(row);
    const frame = mount2.querySelector("iframe");
    if (frame) return switchWork(frame);
    if (panel.querySelector("script")) return;
    backlink.content = current.backLink;
    description.content = current.description;
    mount2.replaceChildren();
    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.async = false;
    script.crossOrigin = "anonymous";
    Object.assign(script.dataset, {
      repo: "Richyyyyyyyyy/PelicanZoo",
      repoId: "R_kgDOWcVjBw",
      category: "Announcements",
      categoryId: "DIC_kwDOWcVjB84DOCeR",
      mapping: "specific",
      term: current.term,
      strict: "1",
      reactionsEnabled: "1",
      emitMetadata: "0",
      inputPosition: "top",
      theme: "light",
      lang: current.lang
    });
    script.onload = script.onerror = () => {
      script.remove();
      description.content = originalDescription;
      const widget = mount2.querySelector("iframe");
      if (widget) switchWork(widget);
      else mount2.textContent = t("Comments unavailable.", "评论暂时无法加载。");
      if (current && panel.closest("dialog")?.open && !location.hash && !panel.hidden) {
        history.replaceState(null, "", current.backLink);
      }
    };
    panel.append(script);
  }

  // web/src/ride.ts
  function startRide() {
    const box = get("#habitat");
    const spokes = Array.from({ length: 12 }, (_, i) => `<path d="M0 0V-68" transform="rotate(${i * 30})" stroke="#32655c" stroke-width="2"/>`).join("");
    box.innerHTML = `<svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="reserve"><path d="M0 445Q45 215 157 92Q210 37 316 -12H830V445Z"/></clipPath>
    <linearGradient id="air" x2="0" y2="1"><stop stop-color="#79ddd3"/><stop offset="1" stop-color="#e1f5b8"/></linearGradient>
    <pattern id="screen" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0V26" stroke="#165c56" opacity=".14" stroke-width="1.3" fill="none"/></pattern>
    <pattern id="road" width="90" height="12" patternUnits="userSpaceOnUse"><path d="M0 6H48" stroke="#fff7c7" stroke-width="5"/></pattern>
    <g id="plant"><path d="M0 0Q-56-20-54-95Q-6-84 0 0Z"/><path d="M0 0Q-19-85 22-128Q56-77 0 0Z"/><path d="M0 0Q14-67 72-72Q68-22 0 0Z"/><path d="M0 0Q-70 4-85-37Q-36-46 0 0Z"/><path d="M0 0l-38-68M0 0l18-93M0 0l46-50" stroke="#0c453e" fill="none" stroke-width="3"/></g>
    <g id="wheel"><circle r="77" stroke-width="11" fill="#c9fbce" fill-opacity=".32"/><circle r="69" stroke="#fff4c4" stroke-width="6" fill="none"/>${spokes}<circle r="9" fill="#fff6cf" stroke-width="4"/><path d="M-69 19a71 71 0 0 0 38 45" stroke="#ff8953" stroke-width="4" fill="none"/></g>
    <path id="cloud" d="M0 0Q4-16 29-15C33-47 84-53 95-20Q125-27 136 0Z"/>
    <path id="bird" d="M0 0q12-2 19 8Q26-3 42-4" stroke="#135147" fill="none" stroke-width="4" stroke-linecap="round"/>
  </defs>
  <g clip-path="url(#reserve)">
    <path fill="url(#air)" d="M0 0h800v420H0z"/><path fill="url(#screen)" d="M0 0h800v420H0z"/>
    <g fill="#ffdf66"><circle cx="534" cy="133" r="108"/><circle cx="534" cy="133" r="120" fill="none" stroke="#fff9c4" stroke-dasharray="2 9" stroke-width="5"/></g>
    <g fill="#fffde5"><use href="#cloud" transform="translate(115 153) scale(1.26)"/><use href="#cloud" transform="translate(512 180) scale(1.2)"/><use href="#cloud" transform="translate(638 75) scale(.8)"/></g>
    <use href="#bird" transform="translate(264 68) scale(.68)"/><use href="#bird" transform="translate(220 92) scale(.46)"/><use href="#bird" transform="translate(594 63) scale(.68)"/>
    <path d="M0 244L119 186Q169 136 216 180L338 258L520 219Q599 199 650 146Q681 116 739 150L824 194V370H0" fill="#67bfa1"/>
    <path d="M0 236Q95 150 239 234T541 229T850 220V384H0Z" fill="#369581"/>
    <path d="M0 275Q123 209 224 281T475 278Q598 201 816 222V392H0Z" fill="#127263"/>
    <g stroke="#0a3c35" fill="none" stroke-width="3"><path d="M87 24Q251 171 414-17M577-8Q710 92 821 74"/></g>
    <g stroke="#0b473b" stroke-width="3" stroke-linejoin="round" transform="translate(196 80)">
      <path d="M0 0v15" stroke-width="5"/><rect x="-24" y="13" width="48" height="37" rx="9" fill="#ff7956"/><path d="M-24 20h48v17h-48z" fill="#fff8c8"/><path d="M-8 20v16m16-16v16"/></g>
    <g transform="translate(678 238) rotate(-8)" stroke="#103b35" stroke-width="4" stroke-linejoin="round">
      <path fill="#ffc454" d="M12 35L19-130H51L66 40Z"/>
      <path fill="#b85927" stroke="none" d="M20-95l22 7 1 19-25 6zm33 39-23 13 5 19 22 2zm-35 43L42 3 28 25 15 14Z"/>
      <path d="M24-147l-4-21m20 22 4-24" stroke-width="7"/><circle cx="19" cy="-169" r="6" fill="#87472b"/><circle cx="44" cy="-171" r="6" fill="#87472b"/>
      <path fill="#ffbd44" d="M43-140q14-19 34-10-7 21-28 22M16-141q-19-18-32-11 5 20 29 23"/>
      <path fill="#ffd062" d="M-22-113l29-28c26-24 59 4 44 29L33-88q-13 9-47 4Z"/>
      <rect x="-38" y="-116" width="56" height="34" rx="17" fill="#ffe4b1"/><circle cx="20" cy="-127" r="5" fill="#103b35"/>
      <path d="M-26-106l1 3m-3 13q9 2 12-4" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M0 295q63-37 135-17V364H0M558 330q62-63 116-37 31-72 95-51l43-22v175H591" fill="#71b858"/>
    <g fill="#21825b"><use href="#plant" transform="translate(685 321) scale(.94)"/><use href="#plant" transform="translate(150 328) scale(.9)"/></g>
    <g fill="#9bd862"><use href="#plant" transform="translate(782 332) scale(1.45)"/><use href="#plant" transform="translate(611 345) scale(.68)"/></g>
    <path d="M0 335h820v75H0" fill="#c6ec70"/><path d="M0 362h820v60H0" fill="#f3be70"/><path d="M0 358h800" stroke="#504d2e" stroke-width="4"/>
    <path d="M0 363h800" stroke="#ffe6a6" stroke-width="5"/><rect id="stripes" x="-10" y="397" width="935" height="12" fill="url(#road)"/>
    <ellipse cx="394" cy="388" rx="225" ry="9" fill="#a96841" opacity=".55"/>
  </g>
  <g stroke="#092f30" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="5">
    <g transform="translate(260 309)"><use class="spin" href="#wheel"/></g>
    <g transform="translate(527 309)"><use class="spin" href="#wheel"/></g>
    <path d="M260 309l140-25a26 26 0 1 1 0 50Z" stroke-width="4" fill="#113f3a"/>
    <path d="M397 309L350 199M260 309L358 220L496 204L397 309H260M527 309L483 163L464 159" stroke-width="16"/>
    <path d="M397 309L350 199M260 309L358 220L496 204L397 309H260M527 309L483 163L464 159" stroke="#ff6f3c" stroke-width="8"/>
    <path d="M371 197q-36 16-64 2v-13h64Z" fill="#96503c"/>
    <path d="M186 266a86 86 0 0 1 143-10m145-16a86 86 0 0 1 135 41" stroke-width="11"/>
    <path d="M186 266a86 86 0 0 1 143-10m145-16a86 86 0 0 1 135 41" stroke-width="5" stroke="#ffd459"/>
    <circle cx="397" cy="309" r="19" fill="#fffad9"/>
    <g transform="translate(397 309)"><path id="cranks" d="M-33 0H33" stroke-width="8"/></g><circle cx="397" cy="309" r="5" fill="#ffb133"/>
    <g id="backleg"><path stroke-width="22"/><path stroke-width="13" stroke="#ea8624"/><g><path d="M-14 6h33" stroke-width="9"/><path d="M-10-14q12-3 30 8l-3 6h-34l2-14Z" fill="#ffa534"/></g></g>
    <g id="cyclist">
      <path d="M314 150q-52 0-85-25l22 34-26 7q24 25 82 17" fill="#244d4c"/>
      <path d="M360 151q-11-48 3-68l45 10q-9 25 7 56c12 49-52 84-102 50q-32-21-48-50 41 6 95 2Z" fill="#fffdee"/>
      <path d="M302 176q44 42 106-4c-14 40-71 54-106 4Z" fill="#b5dcd0" stroke="none"/>
      <path d="M367 114l-12-39q15-44 59-23 24 11 20 48c-12 21-49 29-67 14Z" fill="#fffef0"/>
      <path d="M410 91q112-18 174 12c6 3 5 13-3 17-40 21-77 45-131 14q-30-14-40-43Z" fill="#ff9438"/>
      <path d="M410 91c41-20 148-8 175 13l-4 9-159-9Z" fill="#ffdc60"/>
      <path d="M449 93l69 3" stroke="#fff8be" stroke-width="4"/>
      <path d="M453 120q45 28 100-2" stroke="#fff0a6" stroke-width="4"/>
      <circle cx="400" cy="80" r="10" fill="#0c3832" stroke="none"/><circle cx="403" cy="76" r="3" fill="white" stroke="none"/>
      <ellipse cx="385" cy="101" rx="10" ry="5" stroke="none" fill="#ffad7d"/>
      <path d="M346 82c-8-45 22-69 61-55q22 5 29 26l21 3q7 2 5 8l-46 2q-38 0-70 16Z" fill="#ff6f3c"/>
      <path d="M359 66q2-23 22-29m9-12q20 13 21 39" stroke="#ffdb65" stroke-width="7"/>
      <path d="M356 116q-44 5-68-15l-51-4 18 16-14 11q41-3 56 5 31 14 66 6" fill="#ff6d3e"/>
      <path d="M354 112q25 12 55 4l7 18q-38 11-65-5Z" fill="#ff693a"/>
      <path d="M312 140c19-13 36-8 59 4q47 28 93 10l14 13q-85 38-133 15l-17-14" fill="#fffdf1"/>
      <path d="M383 162q33 17 71 3" stroke="#9bc9bb" stroke-width="4"/>
    </g>
    <g id="frontleg"><path stroke-width="22"/><path stroke-width="13" stroke="#ffb431"/><g><path d="M-16 6h37" stroke-width="9"/><path d="M-12-14q19-5 36 8l-3 6h-39l3-14Z" fill="#ffb431"/></g></g>
    <path d="M479 164l23-5" stroke-width="10"/><path fill="#ffd84c" d="M485 157q6-21 20-4Z"/>
    <g id="sound" stroke-width="4"><path d="M499 139l-1-10m13 15 8-8m-35 6-7-7"/></g>
    <g id="passenger" transform="translate(558 187)">
      <path d="M-20 17Q-29-28 5-28Q28-30 26-8q26 7 9 25Z" fill="#c88448"/>
      <circle cx="-11" cy="-23" r="7" fill="#d89456"/><circle cx="12" cy="-12" r="3" fill="#14352f"/>
      <path d="M20-5q6 11 15 4" stroke-width="4"/>
    </g>
    <path fill="#ffc950" d="M510 192H610l-14 40h-74Z"/>
    <path d="M526 209h71m-61-14 6 35m16-35 1 35m21-35-4 35" stroke-width="3"/>
    <path d="M507 188h107v10H507Z" fill="#fff0af"/>
    <g stroke="#fffde3" stroke-width="4"><path d="M140 194h60m-35 15h45m-56 86h16m435 33h40"/></g>
  </g>
  <use href="#plant" transform="translate(90 412) scale(1.4)" fill="#1c785a"/>
  <use href="#plant" transform="translate(11 436) scale(1.22)" fill="#63b556"/>
  <use href="#plant" transform="translate(165 453) scale(.95)" fill="#0e483d"/>
  <use href="#plant" transform="translate(787 436) scale(1.45)" fill="#0b5546"/>
  <use href="#plant" transform="translate(707 454) scale(.9)" fill="#62ad50"/>
  </svg>`;
    const motion2 = get("#motion", HTMLButtonElement);
    const wheels = box.querySelectorAll(".spin");
    const stripes = get("#stripes", SVGElement);
    const cranks = get("#cranks", SVGElement);
    const cyclist = get("#cyclist", SVGElement);
    const passenger = get("#passenger", SVGElement);
    const sound = get("#sound", SVGElement);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let paused = media.matches, time = 0.45, last = 0, boost = 0;
    let audio;
    function toggle(value) {
      paused = value;
      motion2.textContent = paused ? "▶" : "Ⅱ";
      motion2.setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
    }
    toggle(paused);
    motion2.onclick = () => toggle(!paused);
    media.onchange = (e) => toggle(e.matches);
    get("#bell", HTMLButtonElement).onclick = () => {
      boost = 1;
      if (!window.AudioContext) return;
      audio ||= new AudioContext();
      void audio.resume();
      for (const delay of [0, 0.14]) {
        const start = audio.currentTime + delay;
        const note = audio.createOscillator(), gain = audio.createGain();
        note.frequency.value = delay ? 1568 : 1318;
        gain.gain.setValueAtTime(0.065, start);
        gain.gain.exponentialRampToValueAtTime(1e-4, start + 0.7);
        note.connect(gain).connect(audio.destination);
        note.start(start);
        note.stop(start + 0.72);
      }
    };
    function leg(id) {
      const outline = get("#" + id + " > path:first-child", SVGPathElement);
      const fill = get("#" + id + " > path:nth-child(2)", SVGPathElement);
      const shoe = get("#" + id + " > g", SVGGElement);
      return (angle, x, y) => {
        const footX = 397 + 33 * Math.cos(angle), footY = 309 + 33 * Math.sin(angle);
        const distance = Math.hypot(footX - x, footY - y);
        const offset = Math.sqrt(Math.max(0, 86 ** 2 - distance ** 2 / 4));
        const kneeX = (x + footX) / 2 + offset * (footY - y) / distance;
        const kneeY = (y + footY) / 2 - offset * (footX - x) / distance;
        for (const node of [outline, fill]) node.setAttribute("d", `M${x} ${y}L${kneeX} ${kneeY}L${footX} ${footY - 8}`);
        shoe.setAttribute("transform", `translate(${footX} ${footY - 5})`);
      };
    }
    const backLeg = leg("backleg");
    const frontLeg = leg("frontleg");
    function draw() {
      const bob = 2 * Math.sin(2 * time);
      const distance = time * 135;
      stripes.setAttribute("transform", `translate(${-distance % 90} 0)`);
      for (const wheel of wheels) wheel.setAttribute("transform", `rotate(${distance / 82 * 180 / Math.PI})`);
      cranks.setAttribute("transform", `rotate(${time * 180 / Math.PI})`);
      cyclist.setAttribute("transform", `translate(0 ${bob})`);
      passenger.setAttribute("transform", `translate(558 ${187 + bob - boost * 7})`);
      backLeg(time + Math.PI, 361, 195 + bob);
      frontLeg(time, 353, 197 + bob);
    }
    function tick(now) {
      const dt = Math.min((now - last) / 1e3, 0.06);
      last = now;
      if (!paused && !document.hidden && box.getBoundingClientRect().bottom > 0) {
        time += dt * (1.9 + boost * 5);
        draw();
      }
      sound.setAttribute("opacity", String(Math.min(1, boost * 4)));
      boost = Math.max(0, boost - dt * 0.8);
      requestAnimationFrame(tick);
    }
    draw();
    requestAnimationFrame(tick);
  }

  // web/src/main.ts
  var dialog2 = get("dialog", HTMLDialogElement);
  var details = get("#details");
  var cards = get("#cards");
  var query = get("#query", HTMLInputElement);
  var format = get("#medium", HTMLSelectElement);
  var subject = get("#subject", HTMLSelectElement);
  var track = get("#track", HTMLSelectElement);
  var routing = get("#route", HTMLSelectElement);
  var filters = [query, format, subject, track, routing];
  var compare = get("#compare", HTMLButtonElement);
  var shuffle = get("#shuffle", HTMLButtonElement);
  var chosen = /* @__PURE__ */ new Set();
  var visible2 = entries;
  function openDetails(records) {
    reset(details);
    get("#sheet").textContent = records.map((r) => "PZ / " + r.id).join("   +   ");
    details.replaceChildren(...records.map(detail));
    if (!dialog2.open) dialog2.showModal();
    update();
    dialog2.scrollTop = 0;
    showDiscussion(records.length === 1 ? records[0] : void 0);
  }
  function openFromLink() {
    const id = location.hash.match(/^#\/?art\/(.+)$/)?.[1];
    const record = entries.find((r) => r.id === id);
    if (record) openDetails([record]);
    else if (dialog2.open) dialog2.close();
  }
  function visit(row) {
    if (offline) openDetails([row]);
    else location.hash = "art/" + row.id;
  }
  function clearArtworkRoute() {
    if (!offline && /^#\/?art\//.test(location.hash)) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }
  window.addEventListener("hashchange", openFromLink);
  get("dialog form", HTMLFormElement).addEventListener("submit", clearArtworkRoute);
  dialog2.addEventListener("cancel", (event) => {
    if (shrinkExpanded()) event.preventDefault();
    else clearArtworkRoute();
  });
  dialog2.addEventListener("close", () => {
    if (dialog2.open) return;
    reset(details);
    update();
  });
  function selection() {
    get("#clear").hidden = !chosen.size;
    compare.disabled = chosen.size !== 2;
    compare.textContent = t("Compare", "并排看") + " · " + chosen.size + " / 2";
    for (const box of cards.querySelectorAll(".bottom input")) {
      box.disabled = !box.checked && chosen.size === 2;
    }
  }
  function matches(select, value) {
    return !select.value || select.value === value;
  }
  function render() {
    const search = query.value.trim().toLowerCase();
    visible2 = entries.filter((row) => {
      if (!matches(track, row.track) || !matches(subject, row.prompt_id) || !matches(format, medium(row)) || !matches(routing, route(row))) return false;
      const model = row.run?.model;
      return [
        row.title,
        row.title_en,
        row.credit,
        row.task,
        row.task_zh,
        row.id,
        model?.developer,
        model?.provider,
        model?.id,
        model?.resolved_id,
        row.run?.routing?.effective_id,
        model?.reasoning_effort,
        agentName(row.run?.agent)
      ].join(" ").toLowerCase().includes(search);
    });
    reset(cards);
    cards.replaceChildren(...visible2.map((row) => card(row, chosen.has(row), () => visit(row), (checked) => {
      if (checked) chosen.add(row);
      else chosen.delete(row);
      selection();
    })));
    get("#empty").hidden = visible2.length !== 0;
    shuffle.disabled = !visible2.length;
    get("#found").textContent = String(visible2.length);
    selection();
  }
  function showTopics(show) {
    get("#gallery").hidden = show;
    get("#questions").hidden = !show;
    get("#home").setAttribute("aria-pressed", String(!show));
    get("#topics").setAttribute("aria-pressed", String(show));
    update();
  }
  function options(select, label, pairs) {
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
    labelAutoplay();
    query.placeholder = t("Search model, artist, ID…", "搜模型、作者、编号…");
    query.setAttribute("aria-label", query.placeholder);
    get(".join", HTMLAnchorElement).href = "https://github.com/Richyyyyyyyyy/PelicanZoo/issues/new?template=" + t("submission-en.yml", "submission.yml");
    const subjects = Object.entries(prompts).map(([id, p]) => [id, t(p.title, p.title_zh) + " · " + p.language.toUpperCase()]);
    if (entries.some((r) => r.prompt_id === "custom")) subjects.push(["custom", t("Open submission", "自由投稿")]);
    options(subject, t("All prompts", "全部题目"), subjects);
    options(track, t("All tracks", "全部轨道"), Object.entries(tracks).map(([id, name]) => [id, t(...name)]));
    const formats = new Set(entries.map(medium).filter((value) => value !== void 0));
    options(format, t("All formats", "全部格式"), [...formats].map((m) => [m, m]));
    options(routing, t("All routes", "全部路由"), [
      ["luna", t("5.6 Luna · flagged", "5.6 Luna · 已标记")],
      ["pending", t("Under review", "待定")],
      ["unknown", t("Unverified", "未核实")],
      ["known", t("Other attribution", "其他归因")]
    ]);
    renderPrompts();
    render();
  }
  startRide();
  get("#total").textContent = String(entries.length);
  get("#models").textContent = String(new Set(entries.map((r) => r.run?.model?.id).filter(Boolean)).size);
  get("#count").textContent = String(Object.keys(prompts).length);
  get("#lang").onclick = () => {
    toggleLanguage();
    translate();
  };
  get("#home").onclick = () => showTopics(false);
  get("#topics").onclick = () => showTopics(true);
  compare.onclick = () => openDetails([...chosen]);
  shuffle.onclick = () => {
    const row = visible2[Math.floor(Math.random() * visible2.length)];
    if (row) visit(row);
  };
  var zoo = entries.find(isZoo);
  var rings = [];
  get("#bell").addEventListener("click", () => {
    const now = performance.now();
    rings.push(now);
    while (rings[0] !== void 0 && now - rings[0] > 2e3) rings.shift();
    if (rings.length === 3 && zoo) {
      rings.length = 0;
      visit(zoo);
    }
  });
  get("#clear").onclick = () => {
    chosen.clear();
    render();
  };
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
      if (entries.some((r) => r.id === id)) history.replaceState(null, "", "#art/" + id);
    } catch {
    }
  }
  openFromLink();
})();
