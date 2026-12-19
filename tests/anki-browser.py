"""Exercise local Anki packages; RECALL_TEST_APK tests embedded web assets instead."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from mimetypes import guess_type
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZipFile
import os
import sys
import threading
import re

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass

    def handle(self):
        try:
            super().handle()
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass


root = Path(__file__).resolve().parents[1]
url = os.environ.get("RECALL_TEST_URL")
apk_path = os.environ.get("RECALL_TEST_APK")
apk = ZipFile(apk_path) if apk_path else None
server = None
if apk:
    url = "https://appassets.androidplatform.net/index.html"
    native = (root / "android/MainActivity.java").read_text(encoding="utf-8")
    csp = re.search(r'headers.put\("Content-Security-Policy", "([^"]+)"\)', native)[1]
elif not url:
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=root))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
if len(sys.argv) < 2:
    raise SystemExit("Usage: python tests/anki-browser.py file.apkg [file.apkg ...]")


def serve_apk(route):
    path = urlsplit(route.request.url)
    if path.netloc != "appassets.androidplatform.net":
        route.abort()
        return
    name = path.path.lstrip("/") or "index.html"
    try:
        body = apk.read(f"assets/web/{name}")
    except KeyError:
        route.fulfill(status=404)
        return
    mime = {".js": "application/javascript", ".wasm": "application/wasm"}.get(
        Path(name).suffix, guess_type(name)[0] or "application/octet-stream")
    route.fulfill(body=body, content_type=mime, headers={
        "Content-Security-Policy": csp, "X-Content-Type-Options": "nosniff",
    })


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    for index, path in enumerate(map(Path, sys.argv[1:])):
        ctx = browser.new_context(viewport={"width": 390 if index % 2 == 0 else 1366, "height": 900})
        if apk:
            ctx.route("**/*", serve_apk)
            ctx.add_init_script("window.RecallAndroid = {}")
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("request", lambda request: errors.append(f"unexpected external request: {request.url}")
                if urlsplit(request.url).scheme in ("http", "https")
                and urlsplit(request.url).netloc != urlsplit(url).netloc else None)
        page.goto(url)
        expect(page.locator("main h1")).to_have_text("Cambridge IELTS 20")
        page.locator("#flip").focus()
        page.keyboard.press("ArrowRight")
        expect(page.locator(".card-counter")).to_have_text("2 / 769")
        if not apk:
            page.wait_for_function("Boolean(navigator.serviceWorker.controller)", timeout=20_000)
            ctx.set_offline(True)
        if index % 2 == 0:
            page.locator("#library-toggle").click()
        page.locator("#collection").click()
        entry = page.get_by_role("button", name="Nhập Anki (.apkg)", exact=True)
        expect(entry).to_be_visible(timeout=5_000)
        entry.click()
        picker = page.get_by_label("Tệp Anki (.apkg)")
        picker.set_input_files({"name": "invalid.apkg", "mimeType": "application/zip", "buffer": b"not an archive"})
        status = page.locator("main [role=status]")
        expect(status).to_contain_text(re.compile("ZIP|không hợp lệ|định dạng|không đọc được",re.I), timeout=15_000)
        expect(status).not_to_have_text("Đang đọc gói Anki…")
        expect(page.get_by_role("button", name="Nhập và học ngay")).to_be_disabled()
        picker.set_input_files(path)
        save = page.get_by_role("button", name="Nhập và học ngay")
        expect(save).to_be_enabled(timeout=90_000)
        summary = page.locator("main [role=status]").inner_text()
        print(f"PREVIEW {path.name}: {summary}",flush=True)
        expect(page.locator("main ol li").first).to_be_visible()
        assert page.evaluate("!JSON.parse(localStorage.getItem('recall-desk-v1')).decks.some(d=>d.topic==='Nhập từ Anki')")
        save.click()
        expect(page.locator("main h1")).not_to_have_text("Nhập bộ thẻ Anki", timeout=120_000)
        deck = page.evaluate("JSON.parse(localStorage.getItem('recall-desk-v1')).decks.find(d=>d.topic==='Nhập từ Anki')")
        assert deck and deck["cards"]
        assert page.evaluate("JSON.parse(localStorage.getItem('recall-desk-v1')).decks.some(d=>d.title==='Cambridge IELTS 20')")
        if path.name.endswith("-fixture.apkg"):
            first = deck["cards"][0]
            assert first["front"] == "xin chào" and first["back"] == "hello", first
        expected_counts = {
            "Cambridge-IELTS-16-Anh-Viet.apkg": 758,
            "Cambridge-IELTS-17-Anh-Viet.apkg": 229,
            "IELTS-500-tu-Anh-Viet.apkg": 539,
        }
        if path.name in expected_counts:
            assert len(deck["cards"])==expected_counts[path.name]
        assets = {a["key"]: a for c in deck["cards"] for a in c.get("media", [])}
        if "IELTS" in path.name or path.name.endswith("-fixture.apkg"):
            assert {a["kind"] for a in assets.values()}=={"image","audio"}, (path.name,summary)
        for kind in ("audio", "image"):
            sample = next(((i, a) for i,c in enumerate(deck["cards"]) for a in c.get("media", []) if a["kind"]==kind),None)
            if sample is None:
                continue
            pos,asset=sample
            assert page.evaluate("async (key) => (await RecallAnkiMedia.get(key)).size > 0",asset["key"])
            page.locator("#flip").focus()
            for _ in range(pos):
                page.keyboard.press("ArrowRight")
            if asset["side"]=="back":
                page.locator("#flip").click()
            if kind=="image":
                page.wait_for_function("() => Array.from(document.querySelectorAll('.anki-assets img')).some(i=>i.complete&&i.naturalWidth>0)")
            else:
                assert page.locator(".anki-assets audio").first.evaluate(
                    """audio=>new Promise((resolve,reject)=>{
                      audio.muted=true;
                      audio.play().then(()=>{audio.pause();resolve(audio.duration>0);},reject);
                    })"""
                )
            # Restore index and face before sampling the other kind.
            page.locator("#decks button").filter(has_text=deck["title"]).first.evaluate("(button) => button.click()")
        page.reload()
        expect(page.locator("main h1")).to_have_text("Cambridge IELTS 20")
        expect(page.locator(".card-counter")).to_have_text("2 / 769")
        if assets:
            assert page.evaluate("async (key) => (await RecallAnkiMedia.get(key)).size > 0", next(iter(assets)))
            page.locator("#decks button").filter(has_text=deck["title"]).first.evaluate("(button) => button.click()")
            first=deck["cards"][0]
            sample=next(iter(first.get("media", [])),None)
            if sample:
                if sample["side"]=="back":
                    page.locator("#flip").click()
                expect(page.locator(".anki-assets img, .anki-assets audio").first).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        assert not errors, errors
        print(f"PASS {path.name}: {summary} ({len(assets)} assets retained), offline reload")
        ctx.close()
if server:
    server.shutdown()
