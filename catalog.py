"""Deterministic derived files. Only samples and prompt definitions are inputs."""
from datetime import datetime, timezone
from html import escape
import json
from pathlib import Path
import re
import shutil
import sqlite3
import tempfile

from PIL import Image
from pricing import estimate


def as_json(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)


def entries(records, prompts):
    for r in records:
        prompt_id = r["prompt_id"]
        task = prompts.get(prompt_id, {"collection": "custom", "title": "Open submission", "title_zh": "自由投稿"})
        stamp = r.get("run", {}).get("started_at")
        utc = datetime.fromisoformat(stamp.replace("Z", "+00:00")).astimezone(timezone.utc) if stamp else None
        yield {
            **r, "path": f"samples/{prompt_id}/{r['id']}",
            "collection": task["collection"], "task": task["title"], "task_zh": task["title_zh"],
            "api_estimate": estimate(r.get("run", {})),
            "utc": utc.isoformat(timespec="microseconds") if utc else None,
        }


def coverage(rows, prompts, zh=False):
    lines = ["# 馆藏与基准覆盖" if zh else "# Collection and benchmark coverage", "",
             "交付数 / 总尝试数，含失败及超时。— 表示暂无数据，× 表示不适用。" if zh else
             "Delivered / attempted, including failures and timeouts. — means no data, × means inapplicable.",
             "[JSONL](results.jsonl) · [English](coverage.md) · [中文](coverage.zh-CN.md)", "",
             "| 题目 | Claude Code | 原生 Agent | 文生图 | 历史 | 社区 |" if zh else
             "| Prompt | Claude Code | Native agent | Text to image | Archive | Community |",
             "| --- | ---: | ---: | ---: | ---: | ---: |"]
    for pid in [*prompts, "custom"]:
        subset = [r for r in rows if r["prompt_id"] == pid]
        if pid == "custom" and not subset:
            continue
        cells = [f"\x60{pid}\x60"]
        for track in ("claude-code", "native", "text-to-image", "archive", "community"):
            results = [r["status"] for r in subset if r["track"] == track]
            if track in ("archive", "community"):
                cells.append(str(len(results)))
            elif (prompts.get(pid, {}).get("collection") != "pelican" or
                  (prompts[pid].get("medium") == "image") != (track == "text-to-image")):
                cells.append("×")
            else:
                cells.append(f"{results.count('completed')} / {len(results)}" if results else "—")
        lines.append("| " + " | ".join(cells) + " |")
    return "\n".join(lines) + "\n"


VIDEO = {".mp4", ".webm", ".m4v", ".ogv", ".mov"}
RASTER = {".gif", ".webp", ".png", ".apng", ".avif"}
SVG_MOTION = re.compile(
    r"<(?:[\w.-]+:)?(?:animate(?:motion|transform|color)?|set|discard|script)\b"
    r"|@(?:-\w+-)?keyframes|\banimation(?:-name)?\s*:|\bon\w+\s*=", re.I)


def native_kind(art):
    if art.suffix in VIDEO:
        return "video"
    if art.suffix in RASTER:
        try:
            with Image.open(art) as image:
                if getattr(image, "is_animated", False):
                    return "image"
        except (OSError, ValueError, Image.DecompressionBombError):
            pass  # Broken or unsupported files remain in the archive.
    return None


def players(root, rows):
    """Derive playback from each archived file, independently of subject or contributor."""
    media, files = {}, {}
    for row in rows:
        ident = row["id"]
        if not row.get("artifact"):
            continue
        folder = root / row["path"]
        art = folder / row["artifact"]["file"]
        if kind := native_kind(art):
            media[ident] = {"kind": kind}
            continue
        if art.suffix not in (".html", ".htm", ".svg"):
            continue
        source = art.read_bytes().decode("utf-8-sig", errors="replace")
        if art.suffix == ".svg":
            if not SVG_MOTION.search(source):
                continue
            source = ('<!doctype html><style>html,body,body>svg{margin:0;width:100%;height:100%;'
                      'display:block}</style><body>' + source + '</body>')
        width, height = 1120, 810
        if row.get("preview"):
            with Image.open(folder / "preview.png") as image:
                width, height = image.size
        media[ident] = {"kind": "frame", "width": width, "height": height}
        # Keep the nested sandbox even when the player URL is visited directly.
        files[root / "dataset/players" / (ident + ".html")] = (
            '<!doctype html><html><head><meta charset="utf-8">\n'
            '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; '
            'script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; '
            'frame-src \'self\'; base-uri \'none\'; form-action \'none\'">\n'
            '<meta name="referrer" content="no-referrer">'
            '<style>html,body,iframe{display:block;border:0;width:100%;height:100%;margin:0}</style>'
            '</head><body><iframe title="Artwork" sandbox="allow-scripts" srcdoc="'
            + escape(source, quote=True).replace("\r", "&#13;") +
            '"></iframe></body></html>\n')
    return media, files


def exports(root, records, prompts):
    rows = sorted(entries(records, prompts), key=lambda r: (r["utc"] or "", r["id"]), reverse=True)
    dataset = root / "dataset"
    media, files = players(root, rows)
    gallery = {"prompts": prompts, "entries": rows, "players": media}
    return {
        **files,
        dataset / "results.jsonl": "".join(as_json(r) + "\n" for r in rows),
        dataset / "coverage.md": coverage(rows, prompts),
        dataset / "coverage.zh-CN.md": coverage(rows, prompts, True),
        dataset / "gallery.js": "// Generated by zoo.py build\nwindow.ZOO = " +
            as_json(gallery).replace("<", "\\u003c") + ";\n",
    }


def write_site(root, records, output, generated):
    """Publish only the static gallery, data and inert downloads to a fresh directory."""
    output.mkdir(parents=True, exist_ok=False)

    def include(relative, suffix=""):
        source = root / relative
        target = output / (str(relative) + suffix)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)

    for path in ("index.html", "web/gallery.css", "web/gallery.js", "web/ride.js", "web/park.svg",
                 "web/playback.js", "web/discussions.js",
                 "dataset/gallery.js", "dataset/results.jsonl"):
        include(path)
    for path in generated:
        if path.parent == root / "dataset/players":
            include(path.relative_to(root))
    # Direct URLs to untrusted HTML and SVG must not execute in the gallery origin.
    with (output / "dataset/gallery.js").open("ab") as data:
        data.write(b'window.ZOO.downloadSuffix = ".bin";\n')
    for record in records:
        folder = Path("samples") / record["prompt_id"] / record["id"]
        include(folder / "record.json")
        if "preview" in record:
            include(folder / "preview.png")
        if "artifact" in record:
            art = folder / record["artifact"]["file"]
            include(art, "" if native_kind(root / art) else ".bin")


def write_sqlite(root, records, prompts):
    dataset = root / "dataset"
    dataset.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dataset) as tmp:
        path = Path(tmp) / "zoo.sqlite"
        db = sqlite3.connect(path)
        try:
            db.execute("""CREATE TABLE results (
                id TEXT PRIMARY KEY, prompt_id TEXT, collection TEXT, track TEXT, status TEXT,
                started_utc TEXT, duration_ms INTEGER, model_id TEXT, developer TEXT, provider TEXT,
                resolved_id TEXT, reasoning_effort TEXT, agent TEXT, agent_version TEXT,
                batch_id TEXT, attempt INTEGER, bytes INTEGER, sha256 TEXT, path TEXT, record_json TEXT)""")
            for r in entries(records, prompts):
                run = r.get("run", {})
                model, agent = run.get("model", {}), run.get("agent", {})
                batch, art = run.get("batch", {}), r.get("artifact", {})
                db.execute("INSERT INTO results VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)", (
                    r["id"], r["prompt_id"], r["collection"], r["track"], r["status"],
                    r["utc"], run.get("duration_ms"), model.get("id"), model.get("developer"),
                    model.get("provider"), model.get("resolved_id"), model.get("reasoning_effort"),
                    agent.get("name"), agent.get("version"), batch.get("id"), batch.get("attempt"),
                    art.get("bytes"), art.get("sha256"), r["path"], as_json(r)))
            db.execute("CREATE INDEX timeline ON results(prompt_id, track, model_id, started_utc)")
            db.execute("CREATE VIEW benchmark AS SELECT * FROM results WHERE track IN ('claude-code','native','text-to-image')")
            db.execute("""CREATE VIEW usage_costs AS SELECT id, model_id, track,
                json_extract(record_json, '$.run.usage.scope') AS scope,
                json_extract(record_json, '$.run.usage.input_tokens') AS input_tokens,
                json_extract(record_json, '$.run.usage.cached_input_tokens') AS cached_input_tokens,
                json_extract(record_json, '$.run.usage.output_tokens') AS output_tokens,
                json_extract(record_json, '$.run.usage.reasoning_tokens') AS reasoning_tokens,
                json_extract(record_json, '$.run.usage.total_tokens') AS total_tokens,
                json_extract(record_json, '$.run.usage.unreconciled') AS unreconciled,
                json_extract(record_json, '$.api_estimate.model') AS priced_model,
                json_extract(record_json, '$.api_estimate.usd') AS estimated_usd,
                json_extract(record_json, '$.api_estimate.route_model') AS route_model,
                json_extract(record_json, '$.api_estimate.route_usd') AS route_usd,
                json_extract(record_json, '$.run.usage.cost_usd') AS paid_usd
                FROM results""")
            db.execute("""CREATE VIEW routing AS SELECT id, model_id, resolved_id,
                json_extract(record_json, '$.run.routing.effective_id') AS effective_id,
                json_extract(record_json, '$.run.routing.evidence') AS evidence,
                coalesce(json_extract(record_json, '$.run.routing_review_pending'), 0) AS pending
                FROM results""")
            db.execute("""CREATE VIEW image_benchmark AS SELECT *,
                json_extract(record_json, '$.run.image.profile') AS profile,
                json_extract(record_json, '$.run.image.architecture') AS architecture
                FROM benchmark WHERE track='text-to-image'""")
            db.commit()
        finally:
            db.close()
        path.replace(dataset / "zoo.sqlite")
