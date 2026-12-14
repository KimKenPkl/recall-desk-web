"""Playwright smoke test using user-selected local Anki packages (not checked in)."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import sys
import threading
import re

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


root = Path(__file__).resolve().parents[1]
url = os.environ.get("RECALL_TEST_URL")
server = None
if not url:
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=root))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"
if len(sys.argv) < 2:
    raise SystemExit("Usage: python tests/anki-browser.py file.apkg [file.apkg ...]")

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
    for index, path in enumerate(map(Path, sys.argv[1:])):
        ctx = browser.new_context(viewport={"width": 390 if index % 2 == 0 else 1366, "height": 900})
        page = ctx.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        expect(page.locator("main h1")).to_have_text("Cambridge IELTS 20")
        page.locator("#flip").focus()
        page.keyboard.press("ArrowRight")
        expect(page.locator(".card-counter")).to_have_text("2 / 769")
        page.evaluate("navigator.serviceWorker.ready")
        page.wait_for_function("Boolean(navigator.serviceWorker.controller)")
        ctx.set_offline(True)
        if index % 2 == 0:
            page.locator("#library-toggle").click()
        page.locator("#collection").click()
        page.get_by_role("button", name="Nhập Anki (.apkg)", exact=True).click()
        picker = page.get_by_label("Tệp Anki (.apkg)")
        picker.set_input_files({"name": "invalid.apkg", "mimeType": "application/zip", "buffer": b"not an archive"})
        expect(page.locator("main [role=status]")).to_contain_text(re.compile("ZIP|hợp lệ|định dạng|gói Anki",re.I), timeout=15_000)
        expect(page.locator("main [role=status]")).not_to_have_text("Đang đọc gói Anki…", timeout=15_000)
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
        expected_counts={"Cambridge-IELTS-16-Anh-Viet.apkg":758,"Cambridge-IELTS-17-Anh-Viet.apkg":229}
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
                page.wait_for_function("Array.from(document.querySelectorAll('.anki-assets img')).some(i=>i.complete&&i.naturalWidth>0)")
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
