"""Run against the packaged gallery or the project's published Pages URL."""
import argparse
import contextlib
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from threading import Thread
from urllib.parse import parse_qs, urljoin, urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]


@contextlib.contextmanager
def local_server(site):
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=str(site), **kwargs)

    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/"
        finally:
            server.shutdown()
            thread.join()


def click_control(page, frame, button):
    # Playwright reports nested iframe coordinates before the outer CSS scale.
    rect = frame.bounding_box()
    scale = rect["width"] / float(frame.get_attribute("width"))
    x, y = button.evaluate("""e => {
      const r = e.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    }""")
    page.mouse.click(rect["x"] + x * scale, rect["y"] + y * scale)


def check_discussions(browser, site):
    """Exercise real artwork routes under the Pages origin, with a local fake widget."""
    page = browser.new_page(locale="en-US")
    base = "https://richyyyyyyyyy.github.io/PelicanZoo/"

    def serve_package(route):
        relative = urlsplit(route.request.url).path.removeprefix("/PelicanZoo/")
        path = (site / (relative or "index.html")).resolve()
        if path.is_relative_to(site.resolve()) and path.is_file():
            route.fulfill(path=path)
        else:
            route.abort()

    def mock_giscus(route):
        if urlsplit(route.request.url).path == "/client.js":
            route.fulfill(content_type="application/javascript", headers={"Access-Control-Allow-Origin": "*"},
                          body="""
                const query = new URLSearchParams({
                    term: document.currentScript.dataset.term,
                    backLink: document.querySelector('meta[name="giscus:backlink"]').content,
                    description: document.querySelector('meta[name="description"]').content
                });
                const widget = document.createElement("iframe");
                widget.src = "https://giscus.app/en/widget?" + query;
                document.querySelector(".giscus").append(widget);
            """)
        else:
            route.fulfill(content_type="text/html", body="<p>Mock widget</p>")

    page.route(base + "**", serve_package)
    page.route("https://giscus.app/**", mock_giscus)
    page.goto(base)
    for ident in ("20261212-5da429f3", "20261119-coast", "pelicanzoo"):
        link = base + "#/art/" + ident
        page.goto(link)
        expect(page.locator("#sheet")).to_have_text("PZ / " + ident)
        expect(page.locator("#discussion")).to_be_visible()
        frame = page.locator(".giscus iframe")
        expect(frame).to_have_count(1)
        params = parse_qs(urlsplit(frame.get_attribute("src")).query)
        assert params["term"] == ["PelicanZoo / " + ident]
        assert params["backLink"] == [link]
        body = params["description"][0]
        assert body.count(link) == 2 and "[![" in body
        assert ("web/park.svg" if ident == "pelicanzoo" else ident + "/preview.png") in body
    page.close()
    print("OK: discussion links and previews under the Pages origin")


def check_offline(browser):
    """A fresh clone must run from file:// without a server or network connection."""
    page = browser.new_page(locale="en-US", reduced_motion="reduce", offline=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto((ROOT / "index.html").as_uri())
    expect(page.locator("#autoplay")).to_have_attribute("aria-pressed", "false")
    expect(page.locator("#motion")).to_have_attribute("aria-label", "Play animation")
    page.locator("#query").fill("20261119-coast")
    expect(page.locator(".card")).to_have_count(1)
    page.locator(".open").click()
    expect(page.locator("#details")).to_contain_text("original.html")
    expect(page.locator("#discussion")).to_be_hidden()
    expect(page.locator("iframe")).to_have_count(0)
    page.locator(".player-tools button").first.click()
    frame = page.locator("#details .art-frame")
    expect(frame).to_have_attribute("sandbox", "allow-scripts")
    expect(frame.content_frame.locator("iframe").content_frame.locator("#crank")).to_be_visible()
    page.locator("#close").click()
    expect(page.locator("iframe")).to_have_count(0)
    assert not errors, errors
    page.close()
    print("OK: offline gallery, reduced motion and manual playback")


def check_gallery(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 900}, accept_downloads=True, locale="en-US")
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(response.url)
            if response.url.startswith(url) and response.status >= 400 else None)
    response = page.goto(url)
    assert response.ok, response.status
    dataset = (ROOT / "dataset/results.jsonl").read_bytes()
    rows = [json.loads(line) for line in dataset.splitlines()]
    expect(page.locator(".card")).to_have_count(len(rows))
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    prompts = json.loads((ROOT / "prompts/registry.json").read_text(encoding="utf-8"))
    page.locator("#topics").click()
    expect(page.locator(".prompt-row")).to_have_count(len(prompts))
    expect(page.locator(".question")).to_have_count(len(prompts) // 2)
    page.locator("#lang").click()
    expect(page.locator("#home")).to_have_text("逛动物园")
    page.locator("#lang").click()
    page.locator("#home").click()
    expect(page.locator("#habitat svg")).to_be_visible()
    page.locator("#motion").click()
    page.locator("#motion").click()
    if any(r["id"] == "pelicanzoo" for r in rows):
        page.locator("#bell").click(click_count=3)
        expect(page.locator("dialog article h2")).to_have_text("A Zoo Inside the Zoo")
        expect(page.locator("dialog article a").last).to_have_attribute(
            "href", "https://richyyyyyyyyy.github.io/PelicanZoo/")
        page.keyboard.press("Escape")
        expect(page).to_have_url(url)
    page.locator("#route").select_option("luna")
    count = sum(r.get("run", {}).get("routing", {}).get("effective_id") == "gpt-5.6-luna" for r in rows)
    expect(page.locator(".card")).to_have_count(count)
    page.locator("#route").select_option("")
    with page.expect_download() as download:
        page.locator("nav a[download]").click()
    assert download.value.path().read_bytes() == dataset
    if len(rows) >= 2:
        for i in range(2):
            page.locator(".bottom input").nth(i).check()
        page.locator("#compare").click()
        expect(page.locator("dialog article")).to_have_count(2)
        page.keyboard.press("Escape")
        page.locator("#clear").click()
    # Exercise an original, including its own controls, in both sandbox layers.
    if any(r["id"] == "20261119-coast" for r in rows):
        page.locator("#query").fill("20261119-coast")
        expect(page.locator(".card .preview.live")).to_have_count(1)
        page.locator("#autoplay").click()
        expect(page.locator("iframe.art-frame")).to_have_count(0)
        page.locator("#autoplay").click()
        page.locator(".open").click()
        frame = page.locator("#details iframe.art-frame")
        expect(frame).to_have_attribute("sandbox", "allow-scripts")
        inner = frame.content_frame.locator("iframe")
        expect(inner).to_have_attribute("sandbox", "allow-scripts")
        art = inner.content_frame
        crank = art.locator("#crank")
        expect(crank).to_be_visible()
        expect(crank).not_to_have_attribute("transform", crank.get_attribute("transform"))
        click_control(page, frame, art.locator("#toggle"))
        expect(art.locator("#toggle")).to_have_attribute("aria-pressed", "false")
        click_control(page, frame, art.locator("#restart"))
        expect(art.locator("#toggle")).to_have_attribute("aria-pressed", "true")
        expect(page.locator("#details .usage")).to_contain_text("614,237")
        expect(page.locator("#details .usage")).to_contain_text("$0.4005")
        page.locator(".player-tools button").last.click()
        expect(page.locator(".art-player.expanded")).to_have_count(1)
        page.keyboard.press("Escape")
        expect(page.locator(".art-player.expanded")).to_have_count(0)
        expect(page.locator("dialog")).to_be_visible()
        expect(page).to_have_url(urljoin(url, "#art/20261119-coast"))
        page.locator(".player-tools button").first.click()
        expect(frame).to_have_count(0)
        page.locator(".player-tools button").first.click()
        expect(frame).to_be_visible()
        page.locator("#close").click()
        expect(page.locator("#details .art-frame")).to_have_count(0)
        page.locator("#query").fill("")
    # Verify original downloads are still byte-identical.
    for i, row in enumerate(rows):
        if not row.get("artifact") or not row.get("preview"):
            continue
        page.locator(".open").nth(i).click()
        expect(page).to_have_url(urljoin(url, "#art/" + row["id"]))
        page.reload()
        expect(page.locator("dialog article h2")).to_have_text(row.get("title_en", row["title"]))
        expect(page.locator("#details img").first).not_to_have_js_property("naturalWidth", 0)
        link = page.locator("dialog a[download]")
        medium = Path(row["artifact"]["file"]).suffix
        if medium in (".html", ".htm", ".svg"):
            assert link.get_attribute("href").endswith(".bin")
        with page.expect_download() as download:
            link.click()
        saved = download.value
        assert saved.suggested_filename == row["id"] + Path(row["artifact"]["file"]).suffix
        assert hashlib.sha256(saved.path().read_bytes()).hexdigest() == row["artifact"]["sha256"]
        page.keyboard.press("Escape")
        expect(page.locator("dialog")).not_to_be_visible()
        page.goto(urljoin(url, "#/art/" + row["id"]))
        expect(page.locator("dialog")).to_be_visible()
        expect(page.locator("dialog article h2")).to_have_text(row.get("title_en", row["title"]))
        # Reopen the very same URL before the queued close event is dispatched.
        page.evaluate("""() => {
            const link = location.hash;
            document.querySelector("#close").click();
            location.hash = link;
        }""")
        expect(page.locator("dialog")).to_be_visible()
        expect(page).to_have_url(urljoin(url, "#/art/" + row["id"]))
        page.locator("#close").click()
        expect(page).to_have_url(url)
        break
    assert not errors, errors
    page.close()
    print(f"OK: {url} at {width}px, {len(rows)} records and {len(prompts)} prompts")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--channel", default="chrome")
    parser.add_argument("--url")
    parser.add_argument("--site", type=Path, default=ROOT / "_site")
    args = parser.parse_args()
    target = contextlib.nullcontext(args.url) if args.url else local_server(args.site)
    with target as base, sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel=args.channel)
        if not args.url:
            check_offline(browser)
            check_discussions(browser, args.site)
        for width in (1440, 820, 390):
            check_gallery(browser, base, width)
        browser.close()
