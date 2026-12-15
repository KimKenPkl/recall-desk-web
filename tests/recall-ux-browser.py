"""Smoke-test undo, keyboard shortcuts and the stats page locally or on RECALL_TEST_URL."""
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
        expect(page.locator("#undo")).to_be_disabled()

        if width == 375:
            page.locator("#library-toggle").click()

        # Space flips the card when the workspace has focus.
        page.locator("main").focus()
        before = page.locator("#flip").get_attribute("data-face")
        page.keyboard.press("Space")
        expect(page.locator("#flip")).not_to_have_attribute("data-face", before)

        # Grade a due card with the 1-4 keys, then undo it.
        page.get_by_role("button", name="Đến hạn").click()
        expect(page.locator("#flip")).to_be_visible()
        page.locator("#flip").click()
        expect(page.locator("main button", has_text="Quên").first).to_be_enabled()
        page.keyboard.press("1")
        expect(page.locator("#undo")).to_be_enabled()
        seen_after = page.evaluate(
            "JSON.parse(localStorage['recall-desk-v1']).decks.find(d=>d.title==='Cambridge IELTS 20').cards[0].seen"
        )
        assert seen_after >= 1, seen_after
        page.locator("#undo").click()
        expect(page.locator("#notice")).to_contain_text("Đã hoàn tác")
        seen_undo = page.evaluate(
            "JSON.parse(localStorage['recall-desk-v1']).decks.find(d=>d.title==='Cambridge IELTS 20').cards[0].seen"
        )
        assert seen_undo == 0, seen_undo

        # Ctrl+Z also restores the previous rating.
        page.get_by_role("button", name="Đến hạn").click()
        page.locator("#flip").click()
        page.keyboard.press("2")
        assert page.evaluate(
            "JSON.parse(localStorage['recall-desk-v1']).decks.find(d=>d.title==='Cambridge IELTS 20').cards[0].seen"
        ) >= 1
        page.keyboard.press("Control+z")
        expect(page.locator("#notice")).to_contain_text("Đã hoàn tác")
        assert page.evaluate(
            "JSON.parse(localStorage['recall-desk-v1']).decks.find(d=>d.title==='Cambridge IELTS 20').cards[0].seen"
        ) == 0

        # Stats page renders the heatmap and the 7-day forecast.
        if width == 375:
            page.locator("#library-toggle").click()
        page.locator("#stats").click()
        expect(page.locator("main h1")).to_have_text("Thống kê")
        expect(page.locator(".heat-cell")).to_have_count(84)
        expect(page.locator(".forecast-col")).to_have_count(7)
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        assert not errors, errors
        print(f"PASS {width}px: undo, Ctrl+Z, Space/1-4 shortcuts, stats heatmap and forecast")
        context.close()
if server:
    server.shutdown()
