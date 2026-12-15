"""Exercise the study workflow and WebDAV conflict handling with isolated profiles."""
import json
import os
import sqlite3
import tempfile
import zipfile
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


remote = {}
endpoint = "https://storage.test/desk.json"


def dav(route):
    req = route.request
    headers = {"access-control-allow-origin": "*", "access-control-expose-headers": "ETag",
               "access-control-allow-methods": "PUT, GET", "access-control-allow-headers": "*"}
    if req.method == "OPTIONS":
        return route.fulfill(status=204, headers=headers)
    if req.method == "PUT":
        if remote:
            assert req.headers.get("if-match") == remote["etag"]
        else:
            assert req.headers.get("if-none-match") == "*"
        remote.update(body=req.post_data, etag=f'"{len(req.post_data)}"')
        return route.fulfill(status=201, headers=headers)
    if not remote:
        return route.fulfill(status=404, headers=headers)
    route.fulfill(body=remote["body"], headers={**headers, "ETag": remote["etag"]})


server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=Path(__file__).resolve().parents[1]))
Thread(target=server.serve_forever, daemon=True).start()
url = os.getenv("RECALL_TEST_URL", f"http://127.0.0.1:{server.server_port}/")
errors = []


def open_app(width):
    page = browser.new_page(viewport={"width": width, "height": 850})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    page.set_default_timeout(5000)
    page.goto(url)
    expect(page.locator("#flip")).to_be_visible()
    return page


def click(name):
    p.get_by_role("button", name=name, exact=True).click()


def sync(page):
    if page.locator("#library-toggle").is_visible():
        page.locator("#library-toggle").click()
    page.locator("#sync").click()
    page.get_by_label("URL tệp").fill(endpoint)
    page.get_by_text("Đồng bộ ngay", exact=True).click()
    return page.locator("main [role=status]")


with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
    browser = pw.chromium.launch()
    p = open_app(375)
    p.on("console", lambda m: print(m.text) if m.type == "error" else None)
    p.evaluate("navigator.serviceWorker.ready")
    p.wait_for_function("!!navigator.serviceWorker.controller")
    p.context.set_offline(True)
    click("Đến hạn")
    p.locator("summary").click()
    p.get_by_label("Thẻ mới", exact=True).fill("1")
    click("Lưu giới hạn")
    expect(p.locator(".card-counter")).to_have_text("1 / 1")
    p.keyboard.press("Space")
    p.keyboard.press("3")
    p.keyboard.press("Control+z")
    expect(p.locator("#flip")).to_contain_text("nocturnal")
    p.keyboard.press("2")
    assert p.evaluate("db.reviews.length===1 && db.reviews[0][1]===1 && !!featured().cards[0].memory")
    click("Đến hạn")
    expect(p.locator("#flip")).to_have_count(0)
    click("Lật thẻ")
    for key in ("s", "b"):
        p.keyboard.press(key)
        expect(p.locator("#flip")).to_contain_text("flightless")
        p.keyboard.press("u")
        expect(p.locator("#flip")).to_contain_text("nocturnal")
    click("Danh sách")
    query = p.get_by_label("Tìm nội dung")
    query.fill("rated:1:2")
    expect(p.locator(".entries li")).to_have_count(1)
    assert p.evaluate("document.documentElement.scrollWidth===innerWidth")
    click("Thêm thẻ")
    p.get_by_label("Mẫu ghi chú").select_option("cloze")
    p.get_by_label("Nhãn (").fill("water")
    p.get_by_label("Mặt trước").fill("{{c1::Water}} boils at {{c2::100}} °C.")
    click("Lưu")
    query.fill("tag:water")
    expect(p.locator(".entries li")).to_have_count(2)
    expect(p.locator(".entries li").first).to_contain_text("[…] boils at 100")
    click("Chọn mọi kết quả")
    click("Treo")
    query.fill("tag:water is:suspended")
    expect(p.locator(".entries li")).to_have_count(2)
    click("Chọn mọi kết quả")
    click("Xóa")
    p.locator("#undo").click()
    assert p.evaluate("featured().cards.length===771")
    with p.expect_download(timeout=15000) as dl:
        click("Xuất .apkg")
    path = Path(tmp) / "cards.apkg"
    dl.value.save_as(path)
    with zipfile.ZipFile(path) as z:
        con = sqlite3.connect(":memory:")
        con.deserialize(z.read("collection.anki2"))
        assert con.execute("select count(*) from cards").fetchone()[0] == 771
        assert con.execute("select flds from notes order by id limit 1").fetchone()[0].startswith("nocturnal\x1f")
        con.close()
    if os.getenv("ANKI_CHECK"):
        from anki.collection import Collection
        from anki.import_export_pb2 import ImportAnkiPackageRequest
        col = Collection(str(Path(tmp) / "test.anki2"))
        try:
            request = ImportAnkiPackageRequest(package_path=str(path))
            request.options.SetInParent()
            col.import_anki_package(request)
            assert col.card_count() == 771
            print("PASS Anki import")
        finally:
            col.close()
    p.evaluate("persistQueue")
    p.evaluate("localStorage.removeItem(Recall.key)")
    p.reload()
    expect(p.locator("#flip")).to_be_visible()
    assert p.evaluate("featured().cards.at(-1).suspended && db.limits.fresh===1")
    click("Danh sách")
    click("Thêm thẻ")
    p.get_by_label("Mẫu ghi chú").select_option("pair")
    p.get_by_label("Mặt trước").fill("Forward example")
    p.get_by_label("Mặt sau").fill("Reverse example")
    click("Lưu")
    query.fill("forward example")
    expect(p.locator(".entries li")).to_have_count(2)
    expect(p.locator(".entries li strong").last).to_have_text("Reverse example")
    p.evaluate("Object.assign(featured().cards[0],{miss:7,due:0})")
    click("Đến hạn")
    p.keyboard.press("Space")
    p.keyboard.press("1")
    assert p.evaluate("featured().cards[0].suspended && featured().cards[0].tags.includes('leech')")
    p.keyboard.press("u")
    assert p.evaluate("!featured().cards[0].suspended && featured().cards[0].miss===7")
    p.keyboard.press("e")
    expect(p.locator("main h1")).to_have_text("Sửa thẻ")
    print("PASS offline APKG, limits, regrade after undo, suspension, bury, cloze, bulk, IndexedDB")
    a, b = open_app(1366), open_app(1366)
    for page in (a, b):
        page.route(endpoint, dav)
    status = sync(a)
    a.get_by_text("Tạo tệp đồng bộ", exact=True).click()
    expect(status).to_contain_text("Đã gửi")
    status_b = sync(b)
    b.get_by_text("Nhận bản máy chủ", exact=True).click()
    expect(status_b).to_contain_text("Đã nhận")
    expect(sync(b)).to_contain_text("đã khớp")
    for page in (a, b):
        page.locator("#decks button").first.click()
        page.keyboard.press("f" if page == a else "s")
    expect(sync(a)).to_contain_text("Đã gửi")
    expect(sync(b)).to_contain_text("Hai bản khác nhau")
    assert next(d for d in json.loads(remote["body"])["decks"] if d["title"] == "Cambridge IELTS 20")["cards"][0]["star"]
    assert not errors, errors
    print("PASS WebDAV create, receive, conditional update, conflict")
    browser.close()
server.shutdown()
