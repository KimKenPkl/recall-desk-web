"""Smoke-test Cambridge decks and offline behavior locally or on RECALL_TEST_URL."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


url = os.getenv("RECALL_TEST_URL")
server = None
if not url:
    root = Path(__file__).resolve().parents[1]
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=root))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    for width in (375, 1366):
        context = browser.new_context(viewport={"width": width, "height": 900})
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        expect(page.locator("main h1")).to_have_text("Cambridge IELTS 20")
        expect(page.locator("main")).to_contain_text("Nguyễn Bảo Ngọc")
        page.evaluate("navigator.serviceWorker.ready")
        page.wait_for_function("Boolean(navigator.serviceWorker.controller)")
        context.set_offline(True)
        for year in (19, 18):
            if width == 375:
                page.locator("#library-toggle").click()
            page.locator("#decks").get_by_role("button", name=f"Cambridge IELTS {year} (144)", exact=True).click()
            expect(page.locator("main h1")).to_have_text(f"Cambridge IELTS {year}")
            expect(page.locator("#passage-jump option")).to_have_count(13)
            page.locator("#passage-jump").select_option(index=12)
            expect(page.locator(".card-counter")).to_have_text("133 / 144")
            page.locator("#flip").click()
            expect(page.locator('#flip[data-face=answer]')).to_be_visible()
            page.get_by_role("button", name="Luyện tiếp · 10 thẻ").click()
            expect(page.locator("main progress")).to_have_attribute("max", "10")
            page.locator(".options button").first.click()
            expect(page.locator("#continue")).to_be_visible()
        page.reload()
        expect(page.locator("main h1")).to_have_text("Cambridge IELTS 20")
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        assert not errors, errors
        print(f"PASS {width}px: Cambridge 18/19, 12 passages, short practice, offline, Cambridge 20 default")
        context.close()
if server:
    server.shutdown()
