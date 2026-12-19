# Recall Desk

[Mở Recall Desk](https://kimkenpkl.github.io/recall-desk-web/)

[Tải Recall Desk cho Android (APK)](https://github.com/KimKenPkl/recall-desk-web/releases/latest/download/Recall-Desk.apk)

Android 8 trở lên. Cài APK rồi mở **Recall Desk** từ màn hình ứng dụng. Bộ thẻ và giao diện có sẵn để học ngoại tuyến. Để chuyển tiến độ từ web, dùng **Sao lưu** trên web rồi **Khôi phục** tệp JSON trong app; hai nơi lưu dữ liệu riêng.

Trang web học thẻ tiếng Anh chạy trên GitHub Pages, không cần tài khoản.

## Lộ trình, Thi thử và Đề cương

- **Lộ trình** ưu tiên thẻ vừa sai, chuyển từ nhận biết sang viết theo kết quả gần đây. Đúng 3 lần liên tiếp được tính là đã vững. Mỗi thẻ giữ tối đa 10 kết quả từ v23, kể cả Test và ghép cặp. Có thể chọn bài đọc, nhãn, nhóm tiến độ và chiều hỏi.
- **Thi thử** chấm cuối bài, hỗ trợ quay lại, hẹn giờ, tự xác nhận đáp án viết và luyện riêng câu sai. Chấm linh hoạt dùng quy tắc chữ viết, không suy diễn đồng nghĩa. Thi thử và Lộ trình không thay đổi lịch FSRS.
- **Đề cương** dùng thẻ hiện có hoặc ghi chú theo mẫu `thuật ngữ — nghĩa` và `# Tên mục`. Lưu thành bộ mới trước khi thi để giữ tiến độ. Các chế độ này hoạt động ngoại tuyến.

## Ôn và quản lý thẻ

- **Danh sách → Tạo từ đoạn đọc:** dán văn bản hoặc quét ảnh tiếng Anh (JPG, PNG, WebP), rồi chọn cụm muốn lưu. App giữ câu gốc và gợi ý những nghĩa có trong kho Recall Desk; người học chọn hoặc sửa nghĩa. Ảnh được xử lý trên thiết bị. Web tải bộ nhận dạng ở lần quét đầu; APK đã đóng gói sẵn.
- **Lật thẻ → Luyện đặt câu:** tự viết một câu tiếng Anh, kiểm tra cụm từ có xuất hiện và xem hoặc nghe câu mẫu khi thẻ có ví dụ. Bài luyện chưa chấm ngữ pháp hay phát âm.

- Trong **Ôn hôm nay → Giới hạn mỗi ngày**, chọn số thẻ mới và lượt ôn chung cho thư viện (mặc định 20 và 200). Giới hạn đặt lại lúc nửa đêm theo giờ máy. **Ôn thêm 10 thẻ** cho phép học vượt giới hạn và vẫn cập nhật FSRS. Lật thẻ tự do và Test không chấm FSRS.
- Khi ôn: Space lật, 1–4 chấm, E sửa, F đánh dấu sao, S treo, B ẩn đến mai, U hoặc Ctrl+Z hoàn tác trong phiên. Mỗi 8 lần quên, thẻ được treo và gắn `leech`. Vào **Duyệt thẻ**, tìm `tag:leech`, chọn thẻ rồi **Mở lại**.
- **Danh sách → Thêm thẻ**: chọn một chiều, hai chiều hoặc Cloze. Ví dụ `{{c1::Water::Chất}} boils at {{c2::100}} °C.` sinh hai thẻ có lịch riêng. Chỉnh sửa ghi chú liên kết sẽ cập nhật các thẻ cùng nhóm.
- **Duyệt thẻ** tìm toàn thư viện. **Danh sách** chỉ tìm trong bộ đang mở. Dùng `tag:ielts`, `is:due`, `is:new`, `is:buried`, `is:suspended`, `is:starred`, `rated:7:1` (Quên trong 7 ngày qua), `-tag:leech`. Các điều kiện cách nhau bằng khoảng trắng phải cùng thỏa. Tìm và thay áp dụng cho hai mặt thẻ đơn, giữ lịch. Lịch sử lưu tối đa 20.000 lượt; thời gian và `rated:` theo thẻ tính từ bản v20.
- **Danh sách → Xuất .apkg** giữ nhãn, media Anki trên máy, mẫu hai chiều và Cloze. Nhóm thiếu thẻ được xuất thành thẻ đơn để tránh tạo lại thẻ đã xóa. Khi nhập vào Anki, chọn giữ lịch ôn để nhận hạn ôn, số lượt học, độ ổn định và độ khó FSRS. Bật FSRS trong Anki nếu muốn tiếp tục dùng thuật toán này. Lịch sử từng lượt và cài đặt riêng cần sao lưu JSON. Dùng sql.js 1.13.0, fflate 0.8.4 và cơ sở dữ liệu mẫu rỗng tạo bằng genanki 0.13.1.

Trong **Danh sách** của một bộ: **Xuất TSV** tạo tệp 2 cột Mặt trước–Mặt sau để nhập vào Quizlet; **In bộ thẻ** in toàn bộ bộ thẻ dạng bảng. Mode **Ghép cặp** có đồng hồ đếm giây và lưu kỷ lục thời gian của bộ trên trình duyệt này. Ứng dụng cài được như PWA (manifest + icon) từ URL hiện tại, không đổi dữ liệu đã học.

## Đồng bộ WebDAV

Trên máy đầu tiên, mở **Đồng bộ**, nhập URL HTTPS riêng đến một tệp `.json` mới cùng tài khoản và mật khẩu ứng dụng rồi tạo tệp. Trên máy thứ hai, dùng cùng URL và chọn **Nhận bản máy chủ**. Bấm **Đồng bộ ngay** trước và sau khi học. Mật khẩu không được ghi vào thư viện.

Đồng bộ toàn thư viện (tối đa 50 MB), không chuyển tệp media. Nếu hai bên cùng thay đổi, sao lưu trước khi chọn bản giữ lại; không tự gộp. Máy chủ cần cho phép CORS từ trang Recall Desk, GET/PUT/OPTIONS, Authorization, Content-Type, If-Match và If-None-Match, đồng thời trả về ETag mạnh và `Access-Control-Expose-Headers: ETag`. Chỉ dùng tệp riêng có kiểm soát truy cập.

## Cambridge IELTS 20

Bộ mặc định có **769 thẻ từ vựng tuyển chọn trong 12 bài Reading của 4 test Academic**. Mỗi thẻ có nghĩa tiếng Việt, từ hoặc cụm tiếng Anh và phiên âm IPA. Người đóng góp: **Nguyễn Bảo Ngọc**.

Đây không phải danh sách toàn bộ từ trong bài đọc và chưa bao gồm Listening, Writing hay Speaking. Dùng **Chuyển đến bài Reading** để học bài đang làm. Tải lại trang sẽ mở Cambridge IELTS 20 tại thẻ đã xem gần nhất của bộ này, nếu trình duyệt còn lưu dữ liệu.

Đối chiếu phạm vi theo [IELTS 20 Academic của Cambridge](https://www.cambridge.org/us/cambridgeenglish/catalog/cambridge-english-exams-ielts/ielts-20-practice-test) và [danh mục các bài Reading](https://bandladder.com/cambridge-ielts/20).

## Cambridge IELTS 21

Bộ riêng gồm 624 từ và cụm từ tuyển chọn, 52 mục cho mỗi bài Reading, gồm cả cách diễn đạt tương đương để luyện đọc. Mặt đầu là tiếng Anh, lật để xem nghĩa tiếng Việt. Bản nâng cấp bổ sung 192 thẻ một lần, giữ tiến độ và các chỉnh sửa của người học.

## Cambridge IELTS 18–19

Mỗi cuốn có 624 thẻ theo 12 bài Reading trong 4 đề Academic (52 thẻ/bài). Bộ thẻ ưu tiên từ khóa, cụm từ và cách diễn đạt có ích khi làm bài. Không chép nguyên văn đoạn đọc và không đưa mọi từ thường gặp vào kho chỉ để tăng số lượng. Bản mở rộng giữ nguyên ID, nội dung người học đã chỉnh sửa và lịch ôn của các thẻ đang có. Khi lật thẻ Cambridge, mặt đầu là tiếng Anh, mặt còn lại là nghĩa tiếng Việt.

Đối chiếu bài đọc theo [Cambridge 18](https://ieltstrainingonline.com/practice-cam-18-reading-test-01-with-answer/) và [Cambridge 19](https://ieltstrainingonline.com/practice-cam-19-reading-test-01-with-answer/), từ Test 1 đến Test 4. Các cuốn 1–17 chưa được đưa vào kho mặc định; có thể nhập bộ cá nhân khi cần.

## Nhập bộ Anki

Vào **Thư viện của bạn → Nhập Anki (.apkg)**, chọn tệp, xem trước rồi bấm **Nhập và học ngay**. Tệp được đọc trên thiết bị; ảnh và âm thanh tương thích được giữ lại.

Recall Desk nhập nội dung thẻ, không mang theo lịch ôn, mẫu HTML, CSS hay mã JavaScript của Anki. Tệp sao lưu JSON lưu thẻ và tiến độ nhưng không đóng gói ảnh hoặc âm thanh. Giữ `.apkg` gốc nếu cần nhập lại trên thiết bị khác.

## Lưu từ khi lướt web

Recall Desk có màn hình nhận từ đã bôi đen: gợi ý nghĩa nếu tìm thấy trong kho và chỉ tạo thẻ sau khi chọn **Lưu vào kho**. Thẻ nằm trong bộ **Từ lưu khi lướt web**; Cambridge IELTS 20 vẫn là bộ mở mặc định.

## Kiểm thử

```text
node --test
python tests/make-anki-fixtures.py path/to/fixture-directory
python tests/anki-browser.py path/to/deck.apkg
python tests/capture-browser.py
python tests/study-browser.py
python tests/practice-browser.py
```

Bài kiểm thử trình duyệt cần Python Playwright và Chromium. Tạo dữ liệu kiểm thử với Python 3.14 trở lên; dùng cả `legacy-fixture.apkg` và `modern-fixture.apkg` để kiểm tra hai định dạng. Đặt `RECALL_TEST_APK` thành đường dẫn APK để chạy cùng bài kiểm thử với tài nguyên đóng gói trong APK. Chế độ này không thay thế kiểm thử trình chọn tệp trên Android thật. Không đưa các gói Anki cá nhân vào repository.
