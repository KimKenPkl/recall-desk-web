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
        if width == 1366:
            page.add_init_script("""if (!localStorage.getItem('recall-desk-v1')) {
              const id = 'recall-cambridge-ielts-19-v1';
              localStorage.setItem('recall-desk-v1', JSON.stringify({version:1,catalog:[id],decks:[{
                id,title:'Cambridge IELTS 19',topic:'Reading · Test 1–4',cards:[
                  ...Array.from({length:12},(_,g)=>Array.from({length:12},(_,i)=>({
                    id:`recall-cam19-${g+1}-${i+1}`,front:`Nghĩa đã sửa ${g+1}.${i+1}`,back:`saved card ${g+1}.${i+1}`,
                    seen:4,due:0,passage:`Test ${Math.floor(g/3)+1} · Passage ${g%3+1}: Saved`
                  }))).flat()
                ]
              }]}));
            }""")
        page.goto(url)
        expect(page.locator("main h1")).to_have_text("Cambridge IELTS 20")
        expect(page.locator("main")).to_contain_text("Nguyễn Bảo Ngọc")
        expect(page.locator("#flip [data-side=answer] strong")).to_have_text("nocturnal")
        expect(page.locator("#flip")).to_have_attribute("data-face", "answer")
        page.locator("#flip").click()
        expect(page.locator("#flip")).to_have_attribute("data-face", "prompt")
        expect(page.locator("#flip [data-side=prompt] strong")).to_have_text("hoạt động về đêm")
        page.evaluate("navigator.serviceWorker.ready")
        page.wait_for_function("Boolean(navigator.serviceWorker.controller)")
        context.set_offline(True)
        for year in (21, 19, 18):
            deck = page.evaluate("(title)=>JSON.parse(localStorage['recall-desk-v1']).decks.find(d=>d.title===title)",f"Cambridge IELTS {year}")
            assert len(deck["cards"]) == 624
            if width == 1366 and year == 19:
                assert deck["cards"][0]["seen"] == 4
                assert deck["cards"][0]["front"] == "Nghĩa đã sửa 1.1"
            if width == 375:
                page.locator("#library-toggle").click()
            page.locator("#decks").get_by_role("button", name=f"Cambridge IELTS {year} ({len(deck['cards'])})", exact=True).click()
            expect(page.locator("main h1")).to_have_text(f"Cambridge IELTS {year}")
            expect(page.locator("#passage-jump option")).to_have_count(13)
            page.locator("#passage-jump").select_option(index=12)
            start = next(i+1 for i,c in enumerate(deck["cards"]) if c["passage"].startswith("Test 4 · Passage 3:"))
            expect(page.locator(".card-counter")).to_have_text(f"{start} / {len(deck['cards'])}")
            expect(page.locator('#flip[data-face=answer]')).to_be_visible()
            expect(page.locator("#flip [data-side=answer] strong")).to_have_text(deck["cards"][start-1]["back"])
            page.locator("#flip").click()
            expect(page.locator('#flip[data-face=prompt]')).to_be_visible()
            expect(page.locator("#flip [data-side=prompt] strong")).to_have_text(deck["cards"][start-1]["front"])
            page.get_by_role("button", name="Luyện tiếp · 10 thẻ").click()
            expect(page.locator("main progress")).to_have_attribute("max", "10")
            page.locator(".options button").first.click()
            expect(page.locator("#continue")).to_be_visible()
        page.reload()
        expect(page.locator("main h1")).to_have_text("Cambridge IELTS 20")
        direction = page.get_by_label("Chiều học thẻ")
        expect(direction).to_have_value("en")
        position = page.locator(".card-counter").inner_text()
        direction.select_option("vi")
        expect(page.locator(".card-counter")).to_have_text(position)
        expect(page.locator("#flip")).to_have_attribute("data-face", "prompt")
        page.locator("#flip").click()
        expect(page.locator("#flip")).to_have_attribute("data-face", "answer")
        page.reload()
        expect(direction).to_have_value("vi")
        expect(page.locator("#flip")).to_have_attribute("data-face", "prompt")
        direction.select_option("en")
        expect(page.locator("#flip")).to_have_attribute("data-face", "answer")
        assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
        assert not errors, errors
        print(f"PASS {width}px: Cambridge 18/19/21, 12 passages, short practice, offline, Cambridge 20 default")
        context.close()
if server:
    server.shutdown()
