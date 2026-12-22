"""Import and verify PelicanZoo submissions without running submitted code."""
import argparse
import hashlib
import json
import re
import shutil
import sqlite3
import sys
import tempfile
from datetime import datetime
from pathlib import Path
from urllib.parse import urlsplit

from jsonschema import Draft202012Validator
from PIL import Image

from catalog import exports, write_site, write_sqlite
from pricing import check_usage

ROOT = Path(__file__).resolve().parent
SAMPLES = ROOT / "samples"
CODE_TRACKS = ("claude-code", "native")
BENCHMARKS = (*CODE_TRACKS, "text-to-image")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique_keys(pairs):
    obj = {}
    for key, value in pairs:
        require(key not in obj, f"Duplicate JSON key: {key}")
        obj[key] = value
    return obj


def load(path):
    try:
        return json.loads(path.read_text(encoding="utf-8-sig"), object_pairs_hook=unique_keys)
    except ValueError as exc:
        raise ValueError(f"{path}: {exc}") from exc


PROMPTS = load(ROOT / "prompts/registry.json")
SCHEMA = load(ROOT / "schemas/record.schema.json")
VALIDATOR = Draft202012Validator(SCHEMA)


def check_prompts():
    Draft202012Validator.check_schema(SCHEMA)
    for key, prompt in PROMPTS.items():
        require(re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*-v[1-9]\d*", key), f"Bad prompt id: {key}")
        require(prompt["collection"] in ("pelican", "playground"), f"Bad collection: {key}")
        require(prompt["text"].strip() and prompt["title"].strip(), f"Empty prompt: {key}")
        require(prompt["extension"] in ("svg", "html", None), f"Unknown format: {key}")
        lang = prompt["language"]
        require(lang in ("en", "zh") and f"-{lang}-" in key, f"Invalid language: {key}")
        other = key.replace(f"-{lang}-", "-zh-" if lang == "en" else "-en-")
        require(other in PROMPTS and prompt["title_zh"].strip(), f"Missing translation: {key}")


def describe(path):
    with path.open("rb") as handle:
        digest = hashlib.sha256()
        for chunk in iter(lambda: handle.read(65536), b""):
            digest.update(chunk)
    return {"file": path.name, "bytes": path.stat().st_size, "sha256": digest.hexdigest()}


def check_record(record):
    error = next(VALIDATOR.iter_errors(record), None)
    if error:
        raise ValueError(f"{error.json_path}: {error.message}")
    # Disallow Python's non-standard NaN/Infinity JSON extensions.
    json.dumps(record, allow_nan=False)
    for key in ("id", "prompt_id"):
        slug = record[key]
        require(re.fullmatch(r"[a-z0-9-]+", slug) and not re.fullmatch(
            r"con|prn|aux|nul|com[1-9]|lpt[1-9]", slug), f"Bad path component: {slug!r}")
    if "source_url" in record:
        url = urlsplit(record["source_url"])
        require(url.hostname and not url.username and not url.password and "\\" not in url.netloc,
                "Use a public HTTPS URL without credentials")
    run = record.get("run", {})
    check_usage(run.get("usage", {}))
    require(not (run.get("routing_review_pending") and "routing" in run),
            "Routing cannot be both pending and attributed")
    if "started_at" in run:
        stamp = datetime.fromisoformat(run["started_at"].replace("Z", "+00:00"))
        require(stamp.tzinfo is not None, "Include timezone")
    task = PROMPTS.get(record["prompt_id"])
    require(task or record["prompt_id"] == "custom", "Unregistered prompt_id, use custom for free submissions")
    if "artifact" in record:
        require(record["artifact"]["file"].startswith("original."), "Expected original.*")
    if "preview" in record:
        require(record["preview"]["file"] == "preview.png", "Expected preview.png")
    if record["track"] not in BENCHMARKS:
        return
    require(task and task["collection"] == "pelican", "Only registered pelican tasks are benchmarked")
    require(record["prompt"] == task["text"], "Use the exact registered prompt, including punctuation")
    model = run["model"]
    labels = [record["title"], record["credit"], model["id"], model["provider"]]
    image_track = record["track"] == "text-to-image"
    require((task.get("medium") == "image") == image_track, "Use the matching code or image prompt")
    require(("image" in run) == image_track, "Image settings belong to text-to-image")
    if image_track:
        image = run["image"]
        if image["profile"] == "controlled":
            require(run["settings"]["seed"] is not None and all(image.get(key) is not None
                    for key in ("checkpoint", "sampler", "steps", "guidance")),
                    "Controlled profile requires a seed, checkpoint, sampler, steps and guidance")
            labels.extend((image["checkpoint"], image["sampler"]))
        if record["status"] == "completed":
            require(record["artifact"]["file"].endswith((".png", ".jpg", ".webp")),
                    "Image benchmark requires PNG, JPEG or WebP")
    else:
        agent = run["agent"]
        labels.extend([model["developer"], model["reasoning_effort"],
                       agent["name"], agent["publisher"], agent["version"]])
    if record["track"] == "claude-code":
        require((agent["name"], agent["publisher"]) == ("Claude Code", "Anthropic"),
                "Unified track requires Claude Code by Anthropic")
    elif record["track"] == "native":
        require(agent["publisher"] == model["developer"], "Native agent must be from the model developer")
    for label in labels:
        require(label.strip().lower() not in ("unknown", "custom", "n/a", "latest", "todo", "?"),
                "Unknown benchmark configuration belongs in archive")
    batch = run["batch"]
    require(batch["attempt"] <= batch["planned"], "Attempt exceeds planned batch size")
    if record["status"] == "completed":
        file = record["artifact"]
        if task["extension"]:
            require(file["file"] == "original." + task["extension"], "Wrong format, record as invalid")
        if "max_bytes" in task:
            require(file["bytes"] <= task["max_bytes"], "Too large, record as invalid")


def check_files(folder, record):
    expected = {"record.json"}
    for key in ("artifact", "preview"):
        if key not in record:
            continue
        info = record[key]
        path = folder / info["file"]
        require(path.is_file() and not path.is_symlink(), f"Missing or unsafe {path}")
        require(info == describe(path), f"Digest or size mismatch: {path}")
        if key == "preview":
            with path.open("rb") as handle:
                require(handle.read(8) == b"\x89PNG\r\n\x1a\n", "Preview must be a PNG")
        elif record["track"] == "text-to-image" and record["status"] == "completed":
            config = record["run"]["image"]
            with Image.open(path, formats=["PNG", "JPEG", "WEBP"]) as picture:
                require(picture.size == (config["width"], config["height"]), "Incorrect image dimensions")
                require(picture.format == {".png": "PNG", ".jpg": "JPEG", ".webp": "WEBP"}[path.suffix],
                        "Image extension mismatch")
                require(not getattr(picture, "is_animated", False), "Expected a still image")
                picture.verify()
        expected.add(path.name)
    require(expected == {p.name for p in folder.iterdir()}, f"Unexpected files in {folder}")


def check_batches(records, complete=True):
    seen, groups = set(), {}
    accessions = set()
    for record in records:
        if "accession" in record:
            require(record["accession"] not in accessions, f"Duplicate accession: {record['accession']}")
            accessions.add(record["accession"])
        ident = record["id"]
        require(ident not in seen, f"Duplicate id: {ident}")
        seen.add(ident)
        if record["track"] not in BENCHMARKS:
            continue
        run = record["run"]
        batch = run["batch"]
        key = batch["id"]
        config = {k: run.get(k) for k in ("protocol", "agent", "context", "settings")}
        if "image" in run:
            config["image"] = {k: v for k, v in run["image"].items() if k != "revised_prompt"}
            config["settings"] = {k: v for k, v in run["settings"].items() if k != "seed"}
        # A failed attempt may have no returned model id. Group on requested settings.
        config["model"] = {k: v for k, v in run["model"].items() if k != "resolved_id"}
        signature = (record["prompt_id"], record["track"], batch["planned"], config)
        first, attempts = groups.setdefault(key, (signature, set()))
        require(first == signature, f"{key}: inconsistent batch configuration")
        require(batch["attempt"] not in attempts, f"{key}: duplicate attempt")
        attempts.add(batch["attempt"])
    if complete:
        for key, (signature, attempts) in groups.items():
            require(len(attempts) == signature[2], f"{key}: only {len(attempts)} of {signature[2]} attempts")


def read_records(complete=True):
    check_prompts()
    records = []
    if SAMPLES.exists():
        require(not SAMPLES.is_symlink(), "Symlinked samples directory")
        for group in sorted(SAMPLES.iterdir()):
            require(group.is_dir() and not group.is_symlink(), f"Unexpected path: {group}")
            for folder in sorted(group.iterdir()):
                path = folder / "record.json"
                require(not folder.is_symlink() and not path.is_symlink() and path.is_file(),
                        f"Expected a regular record: {path}")
                record = load(path)
                try:
                    check_record(record)
                    require((group.name, folder.name) == (record["prompt_id"], record["id"]),
                            "Path must match prompt_id and id")
                    check_files(folder, record)
                except ValueError as exc:
                    raise ValueError(f"{path}: {exc}") from exc
                records.append(record)
    check_batches(records, complete)
    return records


def add(path, original, preview):
    record = load(path)
    require(isinstance(record, dict), "Expected a JSON object")
    require("artifact" not in record and "preview" not in record, "Provide files via --file and --preview")
    previous = read_records(complete=False)
    with tempfile.TemporaryDirectory(dir=ROOT) as tmp:
        folder = Path(tmp) / "entry"
        folder.mkdir()
        for key, source in (("artifact", original), ("preview", preview)):
            if source:
                name = "preview.png" if key == "preview" else "original" + source.suffix.lower()
                target = folder / name
                shutil.copyfile(source, target)
                record[key] = describe(target)
        check_record(record)
        check_batches([*previous, record], complete=False)
        (folder / "record.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n",
                                             encoding="utf-8", newline="\n")
        check_files(folder, record)
        destination = SAMPLES / record["prompt_id"] / record["id"]
        destination.parent.mkdir(parents=True, exist_ok=True)
        require(not destination.exists(), f"Already exists: {destination}")
        folder.rename(destination)
        print(destination.relative_to(ROOT))


def plan(prompt_id, series, count):
    require(re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", series) and len(series) <= 48,
            "Choose a short lowercase series id with optional hyphens")
    require(1 <= count <= 100, "Choose 1 to 100 attempts per track")
    task = PROMPTS[prompt_id]
    require(task["collection"] == "pelican", "Only pelican tasks have a benchmark plan")
    folder = ROOT / ".local" / "plans" / series
    folder.mkdir(parents=True, exist_ok=False)
    image_task = task.get("medium") == "image"
    for track in (("text-to-image",) if image_task else CODE_TRACKS):
        draft = load(ROOT / "templates" / ("image.json" if image_task else "benchmark.json"))
        draft.update(track=track, prompt_id=prompt_id, prompt=task["text"])
        if track == "native":
            draft["run"]["agent"].update(name="TODO", publisher="TODO")
        batch = f"{series}-{track}"
        for attempt in range(1, count + 1):
            draft["run"]["batch"] = {"id": batch, "planned": count, "attempt": attempt}
            draft["id"] = f"{batch}-{attempt:02}"
            (folder / (draft["id"] + ".json")).write_text(
                json.dumps(draft, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    print(f"{count} drafts per track: {folder}")


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    commands = cli.add_subparsers(dest="command", required=True)
    add_cmd = commands.add_parser("add", help="Import one JSON submission and preserve original bytes")
    add_cmd.add_argument("metadata", type=Path)
    add_cmd.add_argument("--file", type=Path)
    add_cmd.add_argument("--preview", type=Path)
    plan_cmd = commands.add_parser("plan", help="Prepare code or image drafts without calling models")
    plan_cmd.add_argument("prompt_id", choices=PROMPTS)
    plan_cmd.add_argument("series")
    plan_cmd.add_argument("--count", type=int, default=5)
    commands.add_parser("prompt", help="Print the exact prompt, without a final newline").add_argument(
        "prompt_id", choices=PROMPTS)
    commands.add_parser("build", help="Validate samples and rebuild the public catalog")
    commands.add_parser("check", help="Check records, batches, hashes and derived files")
    commands.add_parser("site", help="Check and package the gallery for Pages").add_argument(
        "output", type=Path, nargs="?", default=ROOT / "_site")
    commands.add_parser("db", help="Build a local, queryable dataset/zoo.sqlite")
    args = cli.parse_args()
    if args.command == "plan":
        plan(args.prompt_id, args.series, args.count)
        return
    if args.command == "prompt":
        sys.stdout.buffer.write(PROMPTS[args.prompt_id]["text"].encode())
        return
    if args.command == "add":
        add(args.metadata, args.file, args.preview)
        return
    records = read_records()
    if args.command == "db":
        write_sqlite(ROOT, records, PROMPTS)
    else:
        generated = exports(ROOT, records, PROMPTS)
        for dest, content in generated.items():
            if args.command in ("check", "site"):
                require(dest.is_file() and dest.read_bytes() == content.encode(),
                        f"{dest.name} out of date. Run python zoo.py build")
            else:
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(content.encode())
        if args.command == "site":
            write_site(ROOT, records, args.output, generated)
    n = sum(r["track"] in BENCHMARKS for r in records)
    print(f"OK: {len(records)} records, {n} benchmark attempts, {len(PROMPTS)} prompts")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, sqlite3.Error) as error:
        sys.exit(str(error))
