"""Verify the Recall Desk receiver in this checkout or on RECALL_TEST_URL."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlencode
import os

from playwright.sync_api import expect, sync_playwright


url = os.getenv("RECALL_TEST_URL")
server = None
if not url:
    root = Path(__file__).resolve().parents[1]
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_port}/"

with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={"width": 390, "height": 900}, service_workers="block")
    target = url + "#capture?" + urlencode({
        "word": "nocturnal", "source": "https://example.com/a?private=1#target",
    })
    page.goto(target)
    expect(page.locator("main h1")).to_have_text("Lưu từ khi lướt web")
    expect(page.get_by_label("Nghĩa tiếng Việt")).to_have_value("hoạt động về đêm")
    expect(page.get_by_label("URL nguồn (không bắt buộc)")).to_have_value("https://example.com/a")
    assert "#capture" not in page.url
    assert page.evaluate("!JSON.parse(localStorage['recall-desk-v1']).decks.some(d=>d.id==='recall-web-capture-v1')")
    page.get_by_role("button", name="Lưu vào kho").click()
    expect(page.locator("main h1")).to_have_text("Từ lưu khi lướt web")
    page.goto(target)
    page.get_by_role("button", name="Lưu vào kho").click()
    expect(page.locator("main [role=status]")).to_contain_text("đã có")
    page.reload()
    expect(page.locator("main h1")).to_have_text("Cambridge IELTS 20")
    print("PASS capture: review, save, duplicate protection, and Cambridge default")
if server:
    server.shutdown()
