"""Exercise v23 with a fresh local or deployed PWA, fully offline after install."""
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
    for width in (375, 1366):
        p = browser.new_page(viewport={"width": width, "height": 850})
        errors = []
        p.on("pageerror", lambda err: errors.append(str(err)))
        p.set_default_timeout(8000)
        p.goto(url)
        p.wait_for_function("!!navigator.serviceWorker.controller")
        p.context.set_offline(True)
        p.reload()

        def click(label):
            p.get_by_role("button", name=label, exact=True).click()

        click("Đề cương")
        p.get_by_label("Ghi chú", exact=True).fill("# Animals\nnight-time — ban đêm\nbird: chim")
        click("Tạo đề cương")
        click("Lưu thành bộ mới")
        click("Lộ trình")
        assert p.evaluate("document.documentElement.scrollWidth===innerWidth")
        p.get_by_label("Lọc thêm").fill("night-time")
        p.get_by_label("Cách luyện").select_option("write")
        p.get_by_label("Chấm câu viết").select_option("flex")
        click("Bắt đầu lộ trình")
        p.get_by_label("Câu trả lời").fill("The night time!")
        click("Kiểm tra")
        click("Xem kết quả")
        expect(p.locator("main h2")).to_have_text("Kết quả: 1/1")
        click("Về bộ thẻ")
        click("Thi thử")
        p.get_by_label("Cách luyện").select_option("write")
        p.get_by_label("Thời gian (phút").fill("1")
        click("Bắt đầu thi")
        p.get_by_label("Câu trả lời").fill("wrong")
        click("Câu tiếp theo")
        click("Câu trước")
        expect(p.get_by_label("Câu trả lời")).to_have_value("wrong")
        p.evaluate("() => {const t=Date.now();Date.now=()=>t+61000}")
        expect(p.locator("main h2")).to_have_text("Kết quả: 0/2")
        click("Tự xác nhận đúng")
        expect(p.locator("main h2")).to_have_text("Kết quả: 1/2")
        click("Luyện lại câu sai")
        expect(p.locator("legend")).to_contain_text("1/1")
        p.evaluate("persistQueue")
        p.reload()
        expect(p.locator("#flip")).to_be_visible()
        assert p.evaluate("""() => {
          const cards=db.decks.find(d=>d.title==='Ghi chú của tôi').cards;
          return cards.every(c=>!c.seen&&!c.memory)&&cards.flatMap(c=>c.practice).length===3;
        }""")
        if width == 375:
            p.locator("#library-toggle").click()
        p.locator("#decks").get_by_role("button", name="Ghi chú của tôi (2)").click()
        for answer, result in (("night-time", "Đúng"), ("bird", "Chưa đúng")):
            click("Lộ trình")
            p.get_by_label("Lọc thêm").fill("night-time")
            p.get_by_label("Cách luyện").select_option("choice")
            click("Bắt đầu lộ trình")
            expect(p.get_by_role("button", name="Kiểm tra", exact=True)).to_have_count(0)
            click(answer)
            expect(p.locator("fieldset strong")).to_have_text(result)
            click("Xem kết quả")
            click("Về bộ thẻ")
        click("Thi thử")
        p.get_by_label("Lọc thêm").fill("night-time")
        p.get_by_label("Cách luyện").select_option("choice")
        click("Bắt đầu thi")
        p.get_by_role("radio", name="night-time", exact=True).check()
        expect(p.locator("fieldset strong")).to_have_count(0)
        click("Nộp bài")
        expect(p.locator("main h2")).to_have_text("Kết quả: 1/1")
        assert not errors, errors
        print("PASS", width, "offline guide, path, grading, timed exam, correction and persistence")
        p.context.close()
    browser.close()
server.shutdown()
