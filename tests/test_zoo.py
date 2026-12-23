"""Synthetic fixtures live only in temporary directories."""
import contextlib
import copy
import io
import json
import shutil
import sqlite3
import tempfile
import unittest
from html.parser import HTMLParser
from pathlib import Path
from unittest.mock import patch
from urllib.parse import unquote, urlsplit

from markdown_it import MarkdownIt
from PIL import Image

import zoo
from catalog import exports, players, write_sqlite
from pricing import check_usage, estimate


class Documentation(unittest.TestCase):
    repository_url = "https://github.com/Richyyyyyyyyy/PelicanZoo"

    class Markup(HTMLParser):
        def __init__(self, html):
            super().__init__()
            self.targets = set()
            self.images = []
            self.feed(html)
            self.close()

        def handle_starttag(self, tag, attrs):
            if tag == "a" and (href := dict(attrs).get("href")):
                self.targets.add(href)
            if tag == "img" and (src := dict(attrs).get("src")):
                self.images.append(src)

    def test_documentation_language_switches_follow_main(self):
        base = self.repository_url + "/blob/main/"
        switches = {
            "README.md": f"English · [简体中文]({base}README.zh-CN.md)",
            "README.zh-CN.md": f"[English]({base}README.md) · 简体中文",
            "CONTRIBUTING.md": f"English · [简体中文]({base}CONTRIBUTING.zh-CN.md)",
            "CONTRIBUTING.zh-CN.md": f"[English]({base}CONTRIBUTING.md) · 简体中文",
        }
        for filename, expected in switches.items():
            with self.subTest(readme=filename):
                lines = (zoo.ROOT / filename).read_text(encoding="utf-8").splitlines()
                self.assertTrue(expected in lines, f"{filename} must use this language switch: {expected}")

    def test_documentation_navigation_follows_main(self):
        markdown = MarkdownIt("commonmark", {"html": True}).enable("table")
        prefix = urlsplit(self.repository_url).path.lower() + "/"
        for filename in ("README.md", "README.zh-CN.md", "CONTRIBUTING.md", "CONTRIBUTING.zh-CN.md"):
            links = self.Markup(markdown.render((zoo.ROOT / filename).read_text(encoding="utf-8")))
            for target in sorted(links.targets):
                with self.subTest(document=filename, href=target):
                    if target.startswith("#"):
                        continue
                    url = urlsplit(target)
                    self.assertTrue(url.scheme, "Use an absolute URL to avoid inheriting the current commit")
                    if url.hostname != "github.com" or not url.path.lower().startswith(prefix):
                        continue
                    kind, _, destination = url.path[len(prefix):].partition("/")
                    if kind not in ("blob", "tree"):
                        continue
                    ref, _, path = destination.partition("/")
                    self.assertEqual(ref, "main")
                    checkout_path = zoo.ROOT / unquote(path)
                    self.assertTrue(checkout_path.is_file() if kind == "blob" else checkout_path.is_dir(),
                                    f"Missing {kind} target in the checkout: {path}")

    def test_readme_translations_use_the_same_images(self):
        markdown = MarkdownIt("commonmark", {"html": True}).enable("table")
        en = self.Markup(markdown.render((zoo.ROOT / "README.md").read_text(encoding="utf-8")))
        zh = self.Markup(markdown.render((zoo.ROOT / "README.zh-CN.md").read_text(encoding="utf-8")))
        self.assertEqual(en.images, zh.images)


class Metering(unittest.TestCase):
    def setUp(self):
        self.run_data = {"model": {"id": "gpt-6.2-sol"}, "usage": {
            "input_tokens": 1_000_000, "cached_input_tokens": 800_000,
            "output_tokens": 10_000, "reasoning_tokens": 2_000, "total_tokens": 1_010_000,
            "peak_request_input_tokens": 200_000, "cost_usd": 0.04}}

    def test_cache_reasoning_and_route_hypothesis(self):
        self.run_data["routing"] = {"effective_id": "gpt-5.6-luna", "evidence": "owner-review"}
        result = estimate(self.run_data)
        self.assertEqual(result["usd"], 0.58)
        self.assertEqual(result["route_usd"], 0.068)
        self.assertEqual(self.run_data["usage"]["cost_usd"], 0.04)

    def test_no_guessing_incomplete_or_long_context(self):
        for change in ({"peak_request_input_tokens": 272001}, {"cached_input_tokens": None},
                       {"scope": "image"}, {"unreconciled": True}):
            row = copy.deepcopy(self.run_data)
            row["usage"].update(change)
            self.assertIsNone(estimate(row))
        self.run_data["model"]["id"] = "unknown"
        self.assertIsNone(estimate(self.run_data))

    def test_mismatch_and_impossible_breakdowns(self):
        for change in ({"output_tokens": 500}, {"total_tokens": 1000}, {"cached_input_tokens": 1000001}):
            with self.assertRaises(ValueError):
                check_usage({**self.run_data["usage"], **change})
        check_usage({**self.run_data["usage"], "total_tokens": 1000, "unreconciled": True})

    def test_off_peak_split(self):
        self.run_data["model"]["id"] = "deepseek-flash"
        self.assertIsNone(estimate(self.run_data))
        self.run_data["usage"]["off_peak"] = {"input_tokens": 500000,
                                             "cached_input_tokens": 400000, "output_tokens": 5000}
        check_usage(self.run_data["usage"])
        self.assertAlmostEqual(estimate(self.run_data)["usd"], 0.0576)


def attempt(track="claude-code"):
    row = zoo.load(zoo.ROOT / "templates/benchmark.json")
    row.update(id="demo-1", title="Test", credit="Tester", status="completed", track=track)
    run = row["run"]
    run.update(started_at="2026-01-02T09:00:00+08:00", duration_ms=240)
    run["model"].update(id="dummy", developer="Lab", provider="Hosting", reasoning_effort="low")
    if track == "native":
        run["agent"].update(name="Lab Client", publisher="Lab")
    run["agent"]["version"] = "1.2.3"
    run["batch"]["id"] = "demo-" + track
    row["artifact"] = {"file": "original.svg", "bytes": 10, "sha256": "e" * 64}
    return row


class Records(unittest.TestCase):
    def test_attribution_is_separate_from_returned_id(self):
        row = attempt()
        row["run"]["routing"] = {"effective_id": "gpt-5.6-luna", "evidence": "owner-review"}
        zoo.check_record(row)
        self.assertIsNone(row["run"]["model"]["resolved_id"])
        row["run"]["routing_review_pending"] = True
        with self.assertRaisesRegex(ValueError, "pending"):
            zoo.check_record(row)

    def test_tracks(self):
        for track in zoo.CODE_TRACKS:
            row = attempt(track)
            zoo.check_record(row)
            row["run"]["agent"]["publisher"] = "Other"
            with self.assertRaises(ValueError):
                zoo.check_record(row)

    def test_image_benchmark(self):
        row = zoo.load(zoo.ROOT / "templates/image.json")
        row.update(title="Sample", credit="Tester", status="completed", artifact=attempt()["artifact"])
        run = row["run"]
        run.update(started_at="2026-01-02T09:00:00Z", duration_ms=24)
        run["model"].update(id="example", provider="Lab")
        with self.assertRaisesRegex(ValueError, "PNG"):
            zoo.check_record(row)
        row["artifact"]["file"] = "original.png"
        zoo.check_record(row)
        run["image"].update(profile="controlled", architecture="diffusion")
        with self.assertRaisesRegex(ValueError, "seed"):
            zoo.check_record(row)
        run["settings"]["seed"] = 123
        run["image"].update(checkpoint="demo-v1", sampler="example", steps=25, guidance=6)
        zoo.check_record(row)
        row["prompt_id"] = "pelican-svg-en-v1"
        row["prompt"] = zoo.PROMPTS[row["prompt_id"]]["text"]
        with self.assertRaisesRegex(ValueError, "matching"):
            zoo.check_record(row)

    def test_no_guessing_or_history(self):
        for keys, value in [
            ("run.model.provider", None), ("run.model.provider", "custom"),
            ("run.model.reasoning_effort", "unknown"), ("run.agent.version", "latest"),
            ("run.started_at", "2026-02-29T09:00:00Z"), ("run.started_at", "2026-01-01T00:00:00"),
            ("run.duration_ms", 0), ("run.context.human_edits", True),
            ("run.context.session", "continued"), ("run.context.transcript", "private"),
            ("prompt", "wrong"), ("id", "../unsafe"), ("id", "nul"), ("status", "pending"),
            ("source_url", "https://user:secret@example.org"), ("source_url", "file:///demo")
        ]:
            with self.subTest(keys=keys, value=value), self.assertRaises(ValueError):
                row = attempt()
                obj = row
                *parents, last = keys.split(".")
                for key in parents:
                    obj = obj[key]
                obj[last] = value
                zoo.check_record(row)

    def test_playground_not_ranked(self):
        row = attempt()
        row["prompt_id"] = "wukong-plane-zh-v1"
        row["prompt"] = zoo.PROMPTS[row["prompt_id"]]["text"]
        with self.assertRaisesRegex(ValueError, "pelican"):
            zoo.check_record(row)

    def test_invalid_files_still_count(self):
        row = attempt()
        row["prompt_id"] = "pelican-4k-en-v1"
        row["prompt"] = zoo.PROMPTS[row["prompt_id"]]["text"]
        row["artifact"]["bytes"] = 4096
        zoo.check_record(row)
        row["artifact"]["bytes"] += 1
        with self.assertRaisesRegex(ValueError, "Too large"):
            zoo.check_record(row)
        row.update(status="invalid", reason="Oversized")
        zoo.check_record(row)

    def test_mismatched_formats(self):
        row = attempt()
        row["artifact"]["file"] = "original.html"
        with self.assertRaisesRegex(ValueError, "Wrong format"):
            zoo.check_record(row)

    def test_complete_batches_only(self):
        first = attempt()
        first["run"]["batch"]["planned"] = 2
        second = copy.deepcopy(first)
        second.update(id="demo-2", status="timeout", reason="Time limit")
        second.pop("artifact")
        with self.assertRaisesRegex(ValueError, "only 1"):
            zoo.check_batches([first])
        with self.assertRaisesRegex(ValueError, "Duplicate id"):
            zoo.check_batches([first, first])
        with self.assertRaisesRegex(ValueError, "duplicate attempt"):
            zoo.check_batches([first, second])
        second["run"]["batch"]["attempt"] = 2
        first["run"]["model"]["resolved_id"] = "dummy-snapshot"
        zoo.check_record(second)
        zoo.check_batches([first, second])
        second["run"]["agent"]["version"] = "2"
        with self.assertRaisesRegex(ValueError, "inconsistent"):
            zoo.check_batches([first, second])

    def test_failures_and_links(self):
        row = attempt()
        row["status"] = "refused"
        row.pop("artifact")
        with self.assertRaises(ValueError):
            zoo.check_record(row)
        row["reason"] = "No output"
        zoo.check_record(row)
        link = zoo.load(zoo.ROOT / "templates/link.json")
        zoo.check_record(link)
        link["artifact"] = attempt()["artifact"]
        with self.assertRaises(ValueError):
            zoo.check_record(link)


class Pipeline(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        shutil.copytree(zoo.ROOT / "templates", self.root / "templates")
        for target in (patch.object(zoo, "ROOT", self.root), patch.object(zoo, "SAMPLES", self.root / "samples"),
                       patch("sys.stdout", new_callable=io.StringIO)):
            target.start()
            self.addCleanup(target.stop)

    def test_play_without_preview_or_allowlist(self):
        entry = self.root / "templates/community.json"
        record = zoo.load(entry)
        record.update(prompt_id="custom", title="A tram in the rain")
        entry.write_text(json.dumps(record), encoding="utf-8")
        page = self.root / "tram.html"
        page.write_text('<script>document.title = "Tram"</script>', encoding="utf-8")
        zoo.add(entry, page, None)
        data = exports(self.root, zoo.read_records(), zoo.PROMPTS)
        player = data[self.root / "dataset/players" / (record["id"] + ".html")]
        self.assertIn('sandbox="allow-scripts"', player)
        self.assertNotIn("allow-same-origin", player)
        self.assertIn("&lt;script&gt;", player)
        self.assertNotIn("<script>", player)

    def test_media_and_static_fallback(self):
        rows = []
        for ident, ext in (("slide", "svg"), ("still", "svg"), ("image", "png"),
                           ("movie", "mp4"), ("clip", "webm"), ("text", "txt"),
                           ("apng", "png"), ("loop", "gif"), ("flip", "webp")):
            folder = self.root / ident
            folder.mkdir()
            path = folder / ("original." + ext)
            if ext == "svg":
                motion = '<animateTransform attributeName="transform"/>' if ident == "slide" else ""
                path.write_text("<svg>" + motion + "</svg>", encoding="utf-8")
            elif ext in ("gif", "png", "webp"):
                frames = [Image.new("RGB", (4, 4), color) for color in ("black", "white")]
                frames[0].save(path, save_all=True,
                               append_images=[] if ident == "image" else frames[1:], duration=100)
            rows.append(dict(id=ident, path=ident, artifact={"file": path.name}))
        media, files = players(self.root, rows)
        self.assertEqual({k:v["kind"] for k,v in media.items()},
                         {"slide":"frame", "movie":"video", "clip":"video",
                          "loop":"image", "flip":"image", "apng":"image"})
        self.assertEqual(list(files), [self.root / "dataset/players/slide.html"])

    def test_plan_both_tracks(self):
        zoo.plan("pelican-2d-zh-v1", "pilot", 5)
        cards = [zoo.load(p) for p in (self.root / ".local/plans/pilot").glob("*.json")]
        self.assertEqual(len(cards), 10)
        for track in zoo.CODE_TRACKS:
            self.assertEqual({r["run"]["batch"]["attempt"] for r in cards if r["track"] == track},
                             set(range(1, 6)))
        with self.assertRaises(FileExistsError):
            zoo.plan("pelican-2d-zh-v1", "pilot", 1)
        with self.assertRaises(ValueError):
            zoo.plan("pelican-2d-zh-v1", "../pilot", 1)
        zoo.plan("pelican-image-en-v1", "stills", 3)
        images = list((self.root / ".local/plans/stills").glob("*.json"))
        self.assertEqual(len(images), 3)
        self.assertEqual(zoo.load(images[0])["track"], "text-to-image")

    def test_import_preserves_bytes_and_detects_tampering(self):
        source = self.root / "art.svg"
        source.write_bytes(b"<svg>\r\n</svg>\r\n")
        entry = self.root / "templates/community.json"
        zoo.add(entry, source, None)
        records = zoo.read_records()
        self.assertEqual(len(records), 1)
        stored = next(self.root.rglob("original.svg"))
        self.assertEqual(stored.read_bytes(), source.read_bytes())
        with self.assertRaisesRegex(ValueError, "Duplicate id"):
            zoo.add(entry, source, None)
        stored.write_bytes(b"<svg/>")
        with self.assertRaisesRegex(ValueError, "Digest"):
            zoo.read_records()

    def test_reject_log_in_samples(self):
        zoo.add(self.root / "templates/link.json", None, None)
        next(self.root.rglob("record.json")).with_name("session.log").write_bytes(b"")
        with self.assertRaisesRegex(ValueError, "Unexpected files"):
            zoo.read_records()

    def test_failure_accounting_and_round_trip(self):
        rows = [attempt(), attempt("native"), zoo.load(self.root / "templates/link.json")]
        rows[1].update(id="other", status="failed", reason="Tool error")
        rows[1].pop("artifact")
        rows[0]["title"] = "</script> 中文"
        folder = self.root / "samples" / rows[0]["prompt_id"] / rows[0]["id"]
        folder.mkdir(parents=True)
        (folder / "original.svg").write_text("<svg/>", encoding="utf-8")
        for row in rows:
            zoo.check_record(row)
        zoo.check_batches(rows)
        outputs = exports(self.root, rows, zoo.PROMPTS)
        self.assertEqual(outputs, exports(self.root, rows[::-1], zoo.PROMPTS))
        data = self.root / "dataset"
        self.assertIn("1 / 1 | 0 / 1", outputs[data / "coverage.md"])
        self.assertNotIn("</script>", outputs[data / "gallery.js"])
        self.assertEqual(len(outputs[data / "results.jsonl"].splitlines()), 3)
        write_sqlite(self.root, rows, zoo.PROMPTS)
        with contextlib.closing(sqlite3.connect(data / "zoo.sqlite")) as db:
            self.assertEqual(db.execute("SELECT count(*) FROM results").fetchone()[0], 3)
            self.assertEqual(db.execute("SELECT count(*) FROM benchmark").fetchone()[0], 2)
            stamp, raw = db.execute("SELECT started_utc, record_json FROM results WHERE id='demo-1'").fetchone()
            self.assertEqual(stamp, "2026-01-02T01:00:00.000000+00:00")
            self.assertEqual(json.loads(raw)["title"], rows[0]["title"])


if __name__ == "__main__":
    unittest.main()
