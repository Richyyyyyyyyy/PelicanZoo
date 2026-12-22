// A work's discussion key never depends on language, title, or share URL.
const discussions = (() => {
  const base = "https://richyyyyyyyyy.github.io/PelicanZoo/";
  const panel = document.getElementById("discussion");
  const mount = panel.querySelector(".giscus");
  const description = document.querySelector('meta[name="description"]');
  const originalDescription = description.content;
  let current;

  function config(row, lang) {
    // giscus removes ordinary fragments from backlinks but preserves SPA routes starting with #/.
    const backLink = base + "#/art/" + row.id;
    const name = [...new Set([row.title_en, row.title].filter(Boolean))].join(" · ")
      .replace(/\s+/g, " ").replace(/[&<>\[\]()!*_`~@#\\]/g, c => "&#" + c.charCodeAt(0) + ";");
    let preview;
    if (row.preview) preview = row.path + "/" + row.preview.file;
    else if (row.id === "pelicanzoo") preview = "web/park.svg";
    else if (window.ZOO.players[row.id]?.kind === "image") preview = row.path + "/" + row.artifact.file;
    let body = "**[" + name + "](" + backLink + ")**";
    if (preview) body += "\n\n[![" + name + "](" + base + preview + ")](" + backLink + ")";
    return {term:"PelicanZoo / " + row.id, backLink, description:body, lang};
  }

  function switchWork(frame) {
    // Start with a fresh widget state so a pending creation cannot carry over to another work.
    const url = new URL(frame.src);
    if (url.origin !== "https://giscus.app") return;
    if (url.searchParams.get("term") === current.term && url.searchParams.get("backLink") === current.backLink &&
        url.searchParams.get("description") === current.description && url.pathname === "/" + current.lang + "/widget") return;
    url.pathname = "/" + current.lang + "/widget";
    for (const key of ["term", "backLink", "description"]) url.searchParams.set(key, current[key]);
    frame.src = url.href;
  }

  function show(row, lang) {
    panel.hidden = !row;
    if (!row) return;
    try { sessionStorage.setItem("pz-work", row.id); } catch {}
    current = config(row, lang);
    const frame = mount.querySelector("iframe");
    if (frame) return switchWork(frame);
    if (panel.querySelector("script")) return;

    // The official client reads these meta tags synchronously at startup.
    document.querySelector('meta[name="giscus:backlink"]').content = current.backLink;
    description.content = current.description;
    mount.replaceChildren();
    const script = document.createElement("script");
    script.src = "https://giscus.app/client.js";
    script.async = false;
    script.crossOrigin = "anonymous";
    Object.assign(script.dataset, {
      repo:"Richyyyyyyyyy/PelicanZoo", repoId:"R_kgDOWcVjBw",
      category:"Announcements", categoryId:"DIC_kwDOWcVjB84DOCeR",
      mapping:"specific", term:current.term, strict:"1", reactionsEnabled:"1", emitMetadata:"0",
      inputPosition:"top", theme:"light", lang
    });
    script.onload = script.onerror = () => {
      script.remove();
      description.content = originalDescription;
      const widget = mount.querySelector("iframe");
      if (widget) switchWork(widget);
      else mount.textContent = lang === "zh-CN" ? "评论暂时无法加载。" : "Comments unavailable.";
      if (panel.closest("dialog").open && !location.hash && !panel.hidden)
        history.replaceState(null, "", current.backLink);
    };
    panel.append(script);
  }
  return {show};
})();
