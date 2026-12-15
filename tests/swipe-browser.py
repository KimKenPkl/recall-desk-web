"""Exercise horizontal swipes and verify flashcard text stays upright."""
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
        page = browser.new_page(viewport={"width": 390, "height": 950}, has_touch=True,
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
        for dx, result, label in ((110, 1, "Đã thuộc"), (-110, 0, "Chưa thuộc"), (36, None, "Đã thuộc")):
            card.scroll_into_view_if_needed()
            box = card.bounding_box()
            x, y = box["x"] + box["width"] / 2, box["y"] + 50
            position = page.evaluate("session.i")
            touch("touchStart", x, y)
            touch("touchMove", x + dx, y)
            expect(card.locator(".swipe-badge")).to_have_text(label)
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
        page.context.close()
        print(f"PASS {motion}: upright faces, swipe both ways, short drag cancels")
    browser.close()
server.shutdown()
