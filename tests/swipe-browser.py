"""Exercise horizontal swipes and verify stable scroll and upright card text."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=Path(__file__).resolve().parents[1]))
Thread(target=server.serve_forever, daemon=True).start()
url = os.getenv("RECALL_TEST_URL", f"http://127.0.0.1:{server.server_port}/")

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    for motion in ("no-preference", "reduce"):
        page = browser.new_page(viewport={"width": 390, "height": 650}, has_touch=True,
                                is_mobile=True, reduced_motion=motion)
        page.goto(url)
        card = page.locator("#flip")
        cdp = page.context.new_cdp_session(page)

        def touch(kind, x=None, y=None):
            points = [] if x is None else [{"x": x, "y": y}]
            cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})

        def upright(side):
            expect(card).to_have_attribute("data-face", side)
            expect(card.locator(f'[data-side="{side}"]')).to_have_css("transform", "none")
            expect(card.locator(".card-faces")).to_have_css("transform", "none")
            expect(card.locator('[aria-hidden="true"].card-face-content')).to_have_css("visibility", "hidden")

        upright("answer")
        card.tap()
        upright("prompt")
        page.evaluate("document.fonts.ready.then(() => true)")

        def assert_scroll(expected):
            actual = page.evaluate("scrollY")
            assert abs(actual - expected) <= 1, f"Swipe moved the page: {expected} -> {actual}"

        for dx, result, label in ((110, 1, "Đã thuộc"), (-110, 0, "Chưa thuộc"), (36, None, "Đã thuộc")):
            # Keep only the bottom of the card in view, as when studying after
            # scrolling down to the controls on a short phone screen.
            card.evaluate("(el) => window.scrollBy(0, el.getBoundingClientRect().top + 105)")
            box = card.bounding_box()
            x, y = box["x"] + box["width"] / 2, box["y"] + 150
            scroll_y = page.evaluate("scrollY")
            assert scroll_y > 0 and 0 < y < 650
            position = page.evaluate("session.i")
            touch("touchStart", x, y)
            touch("touchMove", x + dx, y)
            expect(card.locator(".swipe-badge")).to_have_text(label)
            assert_scroll(scroll_y)
            if motion == "no-preference":
                expect(card).not_to_have_css("transform", "matrix(1, 0, 0, 1, 0, 0)")
            touch("touchEnd")
            if result is None:
                expect(card.locator(".swipe-badge")).to_be_hidden()
                assert page.evaluate("session.i") == position
                upright("answer")
            else:
                page.wait_for_function("i=>session.i===i+1", arg=position)
                assert page.evaluate("i=>session.queue[i].practice.at(-1)", position) == result
                upright("answer")
            assert_scroll(scroll_y)
        page.context.close()
        print(f"PASS {motion}: upright faces and stable scroll on both swipes and short drag")
    browser.close()
server.shutdown()
