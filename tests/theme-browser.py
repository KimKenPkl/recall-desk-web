"""Verify scheme overrides, session continuity and offline Vietnamese fonts."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=Path(__file__).resolve().parents[1]))
Thread(target=server.serve_forever, daemon=True).start()
url = os.getenv("RECALL_TEST_URL", f"http://127.0.0.1:{server.server_port}/")
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    p = browser.new_page(color_scheme="dark")
    p.goto(url)
    p.wait_for_function("!!navigator.serviceWorker.controller")
    root, picker = p.locator("html"), p.locator("#theme")
    expect(root).to_have_attribute("data-theme", "dark")
    expect(picker).to_have_value("system")
    p.locator("#flip").click()
    face = p.locator("#flip").get_attribute("data-face")
    p.emulate_media(color_scheme="light")
    expect(root).to_have_attribute("data-theme", "light")
    picker.select_option("dark")
    expect(p.locator("#flip")).to_have_attribute("data-face", face)
    p.context.set_offline(True)
    p.reload()
    expect(picker).to_have_value("dark")
    expect(root).to_have_css("background-color", "rgb(21, 26, 35)")
    for font in ("Nunito", "Baloo 2"):
        assert p.evaluate("""async name => {
          const fonts=await document.fonts.load(`700 16px "${name}"`, 'Đề cương');
          return fonts.length>=2 && fonts.every(f=>f.status==='loaded');
        }""", font)
    for theme in ("dark", "light"):
        picker.select_option(theme)
        for w in (320, 375, 690, 768, 921, 1366):
            p.set_viewport_size({"width": w, "height": 900})
            assert p.evaluate("document.documentElement.scrollWidth===innerWidth"), (theme, w)
            if os.getenv("THEME_PREVIEW") and w in (375, 1366):
                p.evaluate("window.scrollTo(0,0)")
                p.screenshot(path=f"../{theme}-{w}.png")
    p.emulate_media(color_scheme="dark")
    expect(root).to_have_attribute("data-theme", "light")
    picker.select_option("system")
    expect(root).to_have_attribute("data-theme", "dark")
    assert p.evaluate("localStorage.getItem('recall-theme')===null")
    print("PASS light/dark/system, offline reload, fonts, active card and six viewport widths")
    browser.close()
server.shutdown()
