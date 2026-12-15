# Recall Desk

[Mở Recall Desk](https://kimkenpkl.github.io/recall-desk-web/)

Trang web học thẻ tiếng Anh chạy trên GitHub Pages, không cần tài khoản.

## Cambridge IELTS 20

Bộ mặc định có **769 thẻ từ vựng tuyển chọn trong 12 bài Reading của 4 test Academic**. Mỗi thẻ có nghĩa tiếng Việt, từ hoặc cụm tiếng Anh và phiên âm IPA. Người đóng góp: **Nguyễn Bảo Ngọc**.

Đây không phải danh sách toàn bộ từ trong bài đọc và chưa bao gồm Listening, Writing hay Speaking. Dùng **Chuyển đến bài Reading** để học bài đang làm. Tải lại trang sẽ mở Cambridge IELTS 20 tại thẻ đã xem gần nhất của bộ này, nếu trình duyệt còn lưu dữ liệu.

Đối chiếu phạm vi theo [IELTS 20 Academic của Cambridge](https://www.cambridge.org/us/cambridgeenglish/catalog/cambridge-english-exams-ielts/ielts-20-practice-test) và [danh mục các bài Reading](https://bandladder.com/cambridge-ielts/20).

## Cambridge IELTS 18–19

Mỗi cuốn có 624 thẻ theo 12 bài Reading trong 4 đề Academic (52 thẻ/bài). Bộ thẻ ưu tiên từ khóa, cụm từ và cách diễn đạt có ích khi làm bài. Không chép nguyên văn đoạn đọc và không đưa mọi từ thường gặp vào kho chỉ để tăng số lượng. Bản mở rộng giữ nguyên ID, nội dung người học đã chỉnh sửa và lịch ôn của các thẻ đang có. Khi lật thẻ Cambridge, mặt đầu là tiếng Anh, mặt còn lại là nghĩa tiếng Việt.

Đối chiếu bài đọc theo [Cambridge 18](https://ieltstrainingonline.com/practice-cam-18-reading-test-01-with-answer/) và [Cambridge 19](https://ieltstrainingonline.com/practice-cam-19-reading-test-01-with-answer/), từ Test 1 đến Test 4. Các cuốn 1–17 chưa được đưa vào kho mặc định; có thể nhập bộ cá nhân khi cần.

## Nhập bộ Anki

Nhập trực tiếp `.apkg` chưa bật trên bản công khai. Hiện có thể nhập văn bản hoặc bảng tính, không kèm ảnh và âm thanh Anki.

Recall Desk nhập nội dung thẻ, không mang theo lịch ôn, mẫu HTML, CSS hay mã JavaScript của Anki. Tệp sao lưu JSON lưu thẻ và tiến độ nhưng không đóng gói ảnh hoặc âm thanh. Giữ `.apkg` gốc nếu cần nhập lại trên thiết bị khác.

## Lưu từ khi lướt web

Recall Desk có màn hình nhận từ đã bôi đen: gợi ý nghĩa nếu tìm thấy trong kho và chỉ tạo thẻ sau khi chọn **Lưu vào kho**. Thẻ nằm trong bộ **Từ lưu khi lướt web**; Cambridge IELTS 20 vẫn là bộ mở mặc định.

## Kiểm thử

```text
node --test
python tests/make-anki-fixtures.py path/to/fixture-directory
python tests/anki-browser.py path/to/deck.apkg
python tests/capture-browser.py
```

Bài kiểm thử trình duyệt cần Python Playwright và Chromium. Tạo dữ liệu kiểm thử với Python 3.14 trở lên; dùng cả `legacy-fixture.apkg` và `modern-fixture.apkg` để kiểm tra hai định dạng. Không đưa các gói Anki cá nhân vào repository.
