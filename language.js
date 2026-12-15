'use strict';
const languageKey='recall-ui-language';
let language='vi';
try{if(localStorage.getItem(languageKey)==='en')language='en';}catch{}
const uiTextTags=new Set(['button','label','legend','option','h1','h2','h3','small','p','dt','summary','span','a','strong','th']);
const englishUI=new Map(`Đến nội dung|Skip to content
Tìm bộ thẻ|Find decks
Tìm bộ thẻ hoặc chủ đề|Find a deck or topic
Giao diện|Theme
Tự động|System
Sáng|Light
Tối|Dark
Hoàn tác|Undo
Sao lưu|Back up
Khôi phục|Restore
Thư viện|Library
Điều hướng chính|Main navigation
Trang chủ|Home
Thư viện của bạn|Your library
Ôn hôm nay|Study today
Thống kê|Statistics
Nhập Anki|Import Anki
Nguồn tham khảo|References
Duyệt thẻ|Browse cards
Đồng bộ|Sync
↓ Tải app Android|↓ Download Android app
Tệp APK · Học ngoại tuyến|APK · Study offline
Bộ thẻ|Decks
+ Tạo bộ|+ New deck
Danh sách bộ thẻ|Deck list
Xóa bộ thẻ?|Delete this deck?
Bộ thẻ và tiến độ trên trình duyệt này sẽ bị xóa.|This deck and its local progress will be deleted.
Giữ lại|Keep deck
Xóa bộ thẻ|Delete deck
Lật thẻ|Flashcards
Ghép cặp|Match
Điền cụm từ|Fill in the phrase
Nghe chép|Dictation
Đến hạn|Due
Lỗi hay sai|Trouble cards
Danh sách|Card list
Lộ trình|Study path
Thi thử|Practice exam
Đề cương|Study guide
Chế độ học|Study modes
PHÒNG LUYỆN TỪ|VOCABULARY STUDIO
Chỉnh sửa|Edit deck
Nhập thẻ|Import cards
Tổng số thẻ|Total cards
Có thể ôn|Available to review
Đã luyện|Studied
Từ vựng tuyển chọn · 12 bài Reading Academic|Selected vocabulary · 12 Academic Reading passages
Vào học cùng Mực|Study with Mực
Học tiếp nhé?|Ready to keep going?
Bắt đầu với tối đa 10 thẻ từ bài Reading đầu tiên.|Start with up to 10 cards from the first Reading passage.
Chuyển đến bài Reading|Jump to a Reading passage
Chọn một bài Reading|Choose a Reading passage
Chiều học thẻ|Flashcard direction
EN → VI · Tiếng Anh trước|EN → VI · English first
VI → EN · Tiếng Việt trước|VI → EN · Vietnamese first
TIẾNG ANH|ENGLISH
NGHĨA TIẾNG VIỆT|VIETNAMESE MEANING
ĐÁP ÁN|ANSWER
GỢI NHỚ|PROMPT
Lật về mặt đầu|Flip back
Lật để xem mặt còn lại|Flip to see the other side
Thẻ đang học|Current card
Chưa thuộc|Still learning
Đã thuộc|Know it
← Chưa thuộc|← Still learning
Đã thuộc →|Know it →
Vuốt trái nếu chưa thuộc, vuốt phải nếu đã thuộc.|Swipe left if you're still learning, right if you know it.
Đọc cụm tiếng Anh|Play English pronunciation
Đọc bằng giọng máy|Read aloud
Bỏ đánh dấu|Unstar
Đánh dấu|Star
Treo thẻ|Suspend card
Ẩn đến mai|Bury until tomorrow
Sửa thẻ|Edit card
← Trước|← Previous
Sau →|Next →
Trộn thẻ|Shuffle
Đảo mặt|Swap sides
Vị trí trong bộ thẻ|Position in the deck
Quên|Again
Khó|Hard
Nhớ|Good
Dễ|Easy
Tạo bộ thẻ|Create a deck
Khám phá thư viện|Browse the library
Học tiếp|Resume
Mở bộ đầu tiên|Open the first deck
Lượt ôn nhanh|Quick review
Ôn nhanh 10 thẻ|Review 10 cards
Đồng bộ thiết bị|Sync across devices
Lưu|Save
Hủy|Cancel
Quay lại|Back
Về bộ thẻ|Back to deck
Thêm thẻ|Add cards
Mặt trước|Front
Mặt sau|Back
Tên bộ thẻ|Deck name
Nhãn|Tags
Đã vững|Mastered
Cần ôn lại|Needs review
Đang học|Learning
Chưa học|Not studied
Đúng|Correct
Sai|Incorrect
Đúng / Sai|True / False
Tiếp tục|Continue
Kiểm tra|Check
Gõ cụm tiếng Anh|Type the English phrase
Phát cụm từ|Play the phrase
Nghe và gõ lại|Listen and type
Luyện lại câu sai|Review incorrect answers
Thiết lập bài Test|Test settings
Số câu|Number of questions
Dạng câu hỏi|Question type
Trắc nghiệm|Multiple choice
Gõ đáp án|Type the answer
Bắt đầu Test|Start test
Bắt đầu thi|Start exam
Nộp bài|Submit exam
Câu trả lời|Answer
Câu tiếp theo|Next question
Câu trước|Previous question
Dừng luyện|Stop practice
Lưu thành bộ mới|Save as a new deck
Tạo đề cương|Create study guide
Ghi chú|Notes
Nhóm thẻ|Card group
Tất cả|All
Bài đọc|Reading passage
Tất cả bài đọc|All passages
Cách luyện|Practice mode
Chiều hỏi|Question direction
Số câu tối đa|Maximum questions
Chấm câu viết|Written answer grading
Xem kết quả|See results
Bắt đầu lộ trình|Start study path
Bắt đầu lại|Start again
Chơi lại|Play again
Hoàn thành lượt học|Study session complete
Xem trước|Preview
Xuất CSV|Export CSV
In bộ thẻ|Print deck
Giới hạn mỗi ngày|Daily limits
Thẻ mới|New cards
Lưu giới hạn|Save limits
Ôn thêm 10 thẻ|Study 10 more cards
Tìm nội dung|Search card content
Đánh dấu mức độ nhớ|Mark recall
Công cụ thẻ|Card tools
Toàn màn hình|Full screen
Thoát toàn màn hình|Exit full screen
Học (phút)|Study (minutes)
Nghỉ (phút)|Break (minutes)
Giờ học|Focus time
Giờ nghỉ|Break time
Thời gian Pomodoro còn lại|Pomodoro time remaining
Bắt đầu|Start
Tạm dừng|Pause
Đặt lại|Reset
Hết giờ học. Bắt đầu nghỉ khi sẵn sàng.|Focus time is up. Start your break when ready.
Hết giờ nghỉ. Sẵn sàng học tiếp!|Break is over. Ready to study again!
Ảnh đoạn đọc tiếng Anh|Image of an English passage
Quét ảnh lấy chữ|Scan image
Chọn ảnh JPG, PNG hoặc WebP tối đa 12 MB.|Choose a JPG, PNG or WebP image up to 12 MB.
Đang tải bộ nhận dạng tiếng Anh…|Loading English text recognition…
Đang nhận dạng chữ…|Recognizing text…
Không tìm thấy chữ. Thử ảnh sáng và rõ hơn.|No text found. Try a brighter, clearer image.
Đã đọc ảnh. Kiểm tra văn bản rồi bôi đen cụm muốn lưu.|Image scanned. Review the text and highlight a phrase to save.
Không đọc được ảnh. Trên web, lần quét đầu cần mạng để tải bộ nhận dạng.|Unable to read the image. The first scan on the web needs an internet connection.
Luyện đặt câu|Practice writing a sentence
Câu tiếng Anh của bạn|Your English sentence
Gợi ý và câu mẫu|Hints and example
Nghe câu mẫu|Listen to the example
Quay lại thẻ|Back to flashcard
Kiểm tra câu|Check sentence
Gợi ý từ kho Recall Desk. Chọn nghĩa phù hợp với câu gốc.|Suggestions from the Recall Desk library. Choose the meaning that fits the original sentence.
Kiểm tra cụm từ có xuất hiện trong câu. Đây không phải công cụ chấm ngữ pháp.|Checks whether the phrase appears in your sentence. It does not grade grammar.
Đã có cụm từ trong một câu dài hơn. Hãy đối chiếu cách dùng với câu mẫu.|You included the phrase in a longer sentence. Compare your usage with the example.
Hãy viết một câu đầy đủ và dùng đúng cụm từ trên thẻ.|Write a full sentence that includes the phrase on the card.
Thẻ này chưa có câu mẫu. Hãy thử một tình huống thực tế.|There is no example for this card yet. Try a real-life situation.
Lấy cụm từ trong đoạn đọc|Save phrases from a passage
Tạo từ đoạn đọc|Create from a passage
Đoạn đọc|Reading passage
Tạo thẻ từ cụm đã chọn|Create card from selection
MỰC · BẠN HỌC|MỰC · STUDY BUDDY
Chọn mặt trước ở cột trái, rồi chọn nghĩa hoặc cụm tương ứng ở cột phải.|Choose a front on the left, then choose the matching meaning or phrase on the right.
Ghép đúng.|Matched.
Chưa khớp. Thử lại.|Not a match. Try again.
Chọn một mặt trước ở cột trái.|Choose a front on the left first.
Cần ít nhất hai cặp khác nhau để chơi.|You need at least two different pairs to play.
Học tiếng Anh|Learn English
Mở một bộ thẻ hoặc ôn nhanh những cụm sắp quên.|Open a deck or quickly review phrases you are about to forget.
Học Cambridge IELTS 20|Study Cambridge IELTS 20
Bộ thẻ có sẵn|Ready-made decks
Xem tất cả|See all
Mỗi lượt, nhớ thêm vài cụm.|Remember a few more phrases each round.
Hôm nay chưa có thẻ cần ôn. Thầy vẫn có thể mở bộ thẻ để luyện.|No cards are due today. You can still open a deck to practise.
Nhớ lâu hơn|Remember for longer
Sổ tay IELTS|IELTS Notebook
Tạo bộ mới hoặc khôi phục tệp JSON để bắt đầu.|Create a new deck or restore a JSON file to get started.
Bộ này chưa có thẻ.|This deck has no cards yet.
Hoàn thành lượt ôn|Review session complete
Kiểm tra lịch ôn|Check review schedule
Tiến độ lượt ôn hôm nay|Today's review progress
Tiến độ lượt luyện|Practice progress
Chính xác!|Exactly right!
Chưa đúng, thử lại cuối lượt nhé.|Not quite — try again at the end of the round.
Làm lại thẻ vừa sai|Redo the cards you just missed
Đã đủ lượt ôn hoặc thẻ đang treo.|Daily review limit reached, or the cards are suspended.
Không còn thẻ phù hợp trong giới hạn hôm nay.|No more matching cards within today's limits.
Không còn thẻ đến hạn trong giới hạn hôm nay.|No more due cards within today's limits.
Các thẻ đang treo hoặc ẩn. Mở Danh sách để chọn Mở lại.|Cards are suspended or buried. Open the card list and choose Unsuspend.
Xong lượt luyện!|Practice round complete!
Kết quả không đổi lịch ôn FSRS.|Results do not change the FSRS schedule.
Ôn lại từ vừa sai|Review the words you just missed
Chưa có lượt ôn nào. Chấm điểm vài thẻ ở chế độ Đến hạn hoặc Learn để bắt đầu thống kê.|No reviews yet. Grade a few cards in Due or Learn mode to start your statistics.
Đã đến hạn|Due now
trước giới hạn ngày|before daily limits
Thời gian mỗi thẻ|Time per card
30 ngày · tối đa 60 s/lượt|30 days · max 60 s per review
Tỉ lệ nhớ 30 ngày|30-day retention
chưa có dữ liệu|no data yet
Nhớ + Dễ trên tổng lượt|Good + Easy out of all reviews
Chuỗi ngày học|Study streak
ngày liên tiếp|day streak
chưa bắt đầu|not started
Lượt ôn 12 tuần|Reviews over 12 weeks
Mỗi ô là một ngày; ô càng đậm càng nhiều lượt.|Each cell is a day; darker cells mean more reviews.
7 ngày tới|Next 7 days
Số thẻ đến hạn theo từng ngày, gồm cả thẻ quá hạn.|Cards due each day, including overdue cards.
Hôm nay|Today
Theo bộ thẻ|By deck
Số thẻ đã luyện trên toàn thư viện|Cards studied across the whole library
Bộ IELTS trên AnkiWeb|IELTS decks on AnkiWeb
Tải bộ để học cá nhân, rồi nhập tệp .apkg vào Recall Desk để giữ ảnh và âm thanh tương thích.|Download a deck for personal study, then import the .apkg file into Recall Desk to keep compatible images and audio.
Tải bộ về Anki để học cá nhân. Có thể nhập bản xuất văn bản vào Recall Desk.|Download a deck into Anki for personal study. You can import a text export into Recall Desk.
Cambridge 17 Anh–Việt|Cambridge 17 English–Vietnamese
500 từ IELTS có giải thích tiếng Việt|500 IELTS words with Vietnamese explanations
Khám phá bộ thẻ cộng đồng và cách tổ chức các chế độ ôn.|Explore community decks and how study modes are organised.
Tham khảo cách tra từ trong lúc soạn thẻ.|See how to look up words while writing cards.
Tham khảo luồng từ ghi chú đến thẻ và câu hỏi.|See the flow from notes to cards and questions.
Tham khảo cách mở thẳng phiên học và chuyển ảnh, âm thanh từ Anki.|See how to jump straight into a study session and move images and audio from Anki.
Tham khảo cách xem trước thẻ rồi mới xác nhận nhập.|See how to preview cards before confirming an import.
Nguồn và giấy phép|Sources and licences
Các bộ NAWL 1.2 do Browne, Culligan và Phillips biên soạn, theo giấy phép CC BY-SA 4.0. |The NAWL 1.2 decks were compiled by Browne, Culligan and Phillips under the CC BY-SA 4.0 licence. 
Từ vựng IELTS chia theo cấp độ, có phát âm, hình và câu ví dụ.|IELTS vocabulary by level, with pronunciation, images and example sentences.
Tải bộ để học cá nhân. Có thể nhập bản xuất văn bản vào Recall Desk.|Download a deck for personal study. You can import a text export into Recall Desk.
Chỉnh sửa bộ thẻ|Edit deck
Câu ví dụ / ghi chú|Example sentence / notes
Câu ví dụ hoặc ghi chú|Example sentence or notes
URL nguồn (không bắt buộc)|Source URL (optional)
URL nguồn (https://...)|Source URL (https://...)
URL ảnh (https://...)|Image URL (https://...)
Hình minh họa cho thẻ|Card illustration
Hình minh họa của thẻ Anki|Anki card illustration
Xóa thẻ|Delete card
Xóa thẻ này và tiến độ của thẻ?|Delete this card and its progress?
Thay thế thư viện và tiến độ trên trình duyệt này bằng bản sao lưu?|Replace the library and progress in this browser with the backup?
Không lưu được thẻ. Kiểm tra từ, nghĩa và dung lượng trình duyệt.|Could not save the card. Check the word, meaning and browser storage.
Không lưu được bộ thẻ. Hãy kiểm tra dung lượng trống của trình duyệt.|Could not save the deck. Check your browser's free storage.
Không lưu được vào trình duyệt. Hãy tải bản sao lưu.|Could not save in the browser. Please download a backup.
Không đọc hoặc lưu được dữ liệu trên trình duyệt. Bản dữ liệu cũ chưa bị ghi đè.|Could not read or save browser data. Your existing data has not been overwritten.
Không đọc được thư viện. Hãy khôi phục bản sao lưu trước khi học.|Could not read the library. Restore a backup before studying.
Thư viện đã đủ 500 bộ.|The library already has 500 decks.
Bộ thẻ hoặc thư viện đã đầy.|The deck or library is full.
Thẻ này đã có trong bộ Từ lưu khi lướt web.|This card is already in the Saved from the web deck.
Từ lưu khi lướt web|Saved from the web
Từ vựng cá nhân|Personal vocabulary
Lưu từ khi lướt web|Save words while browsing
Kiểm tra từ và thêm nghĩa trước khi lưu vào bộ Từ lưu khi lướt web.|Check the word and add a meaning before saving it to the Saved from the web deck.
Nghĩa gợi ý lấy từ kho Recall Desk. Có thể sửa lại trước khi lưu.|Suggested meaning from the Recall Desk library. You can edit it before saving.
Nhập từ hoặc cụm tiếng Anh ở mặt sau trước.|Enter the English word or phrase on the back first.
Không tìm thấy từ này trong kho có sẵn.|This word is not in the built-in library.
Không nhận được từ hợp lệ từ tiện ích.|No valid word received from the extension.
Đã lưu từ vào kho.|Word saved to the library.
Tra từ trong kho|Look up in library
Lưu vào kho|Save to library
Từ hoặc cụm tiếng Anh|English word or phrase
Nghĩa tiếng Việt|Vietnamese meaning
Nhập thẻ hàng loạt|Bulk import cards
Dán danh sách từ hoặc chọn tệp|Paste a word list or choose a file
Chọn tệp Excel hoặc văn bản|Choose an Excel or text file
Hỗ trợ Excel, Google Sheets và văn bản xuất từ Quizlet hoặc Anki. Tệp được đọc ngay trên thiết bị.|Supports Excel, Google Sheets and text exports from Quizlet or Anki. Files are read on your device.
Dấu phân cách|Separator
Tự nhận dạng Tab / CSV|Auto-detect Tab / CSV
Chấm phẩy|Semicolon
Dấu phẩy|Comma
 Bỏ qua cặp mặt trước/mặt sau trùng| Skip duplicate front/back pairs
Thử với bảng mẫu|Try the sample table
Điền thử 2 thẻ mẫu|Fill in 2 sample cards
Tải mẫu CSV|Download CSV template
Tải mẫu Excel|Download Excel template
Không tải được tệp mẫu.|Could not download the template file.
Không tải được trình đọc Excel.|Could not load the Excel reader.
Đang đọc tệp trên thiết bị…|Reading the file on your device…
Không tìm thấy thẻ trong tệp.|No cards found in the file.
Nội dung tệp quá dài. Hãy chia thành nhiều tệp.|The file content is too long. Please split it into smaller files.
Tệp tối đa 2 MB.|Files up to 2 MB.
Tệp tối đa 50 MB.|Files up to 50 MB.
Tệp vượt quá giới hạn 50 MB.|The file exceeds the 50 MB limit.
Tệp không phải JSON hợp lệ.|The file is not valid JSON.
Cột 1: gợi ý hoặc từ cần học. Cột 2: đáp án. Hai cột này bắt buộc.|Column 1: prompt or word to learn. Column 2: answer. Both columns are required.
Có thể thêm ví dụ, đáp án tương đương, URL nguồn và URL ảnh theo đúng thứ tự.|You can add an example, accepted answers, source URL and image URL in that order.
Ghi chú: từ — nghĩa|Notes: word — meaning
Dán đoạn đọc, bôi đen cụm cần nhớ rồi tạo thẻ. Câu chứa cụm đó được giữ làm ví dụ.|Paste a passage, highlight a phrase to remember, then create a card. The sentence containing it is kept as the example.
Bôi đen một cụm ngắn trong đoạn đọc trước.|Highlight a short phrase in the passage first.
Xem cách bôi đen một từ và lưu kèm câu nguồn khi đọc.|See how to highlight a word and save it with its source sentence while reading.
Thử luồng nhập bảng, tạo flashcard từ tài liệu và ôn lặp lại.|Try importing a table, creating flashcards from documents and spaced review.
Nhập bộ thẻ|Import deck
Nhập Anki (.apkg)|Import Anki (.apkg)
Có tệp Anki (.apkg)?|Have an Anki file (.apkg)?
Sao lưu JSON giữ thẻ và tiến độ, không kèm ảnh/âm thanh Anki. Hãy giữ tệp .apkg gốc.|JSON backups keep cards and progress, without Anki images/audio. Keep the original .apkg file.
Không tìm thấy bộ thẻ. Thử tên hoặc chủ đề khác.|No deck found. Try another name or topic.
Chủ đề|Topic
Khôi phục bản sao lưu|Restore backup
Chưa có thao tác để hoàn tác|Nothing to undo
Không có thao tác để hoàn tác.|Nothing to undo.
Không hoàn tác được thao tác này.|This action cannot be undone.
Hoàn tác thao tác gần nhất (Ctrl+Z)|Undo the last action (Ctrl+Z)
Giao diện chỉ áp dụng cho lần mở này.|The theme applies to this visit only.
Không có giọng đọc khả dụng trên thiết bị này.|No speech voice is available on this device.
Trình duyệt chưa hỗ trợ đọc thành tiếng.|This browser does not support text-to-speech.
Không tìm thấy tệp media trên thiết bị này.|Media file not found on this device.
Không đọc được media trên thiết bị này.|Could not read media on this device.
Dùng giọng đọc máy|Use device voice
Space lật · 1–4 chấm · E sửa · F sao · S treo · B ẩn · U hoàn tác|Space flip · 1–4 grade · E edit · F star · S suspend · B bury · U undo
← → chuyển · Space lật · E sửa · F sao · S treo · B ẩn · U hoàn tác|← → move · Space flip · E edit · F star · S suspend · B bury · U undo
← Về bộ thẻ|← Back to deck
Chấm điểm|Grade
Khôi phục bản sao lưu|Restore backup
Nhập bộ Anki|Import Anki deck
Tạo bộ từ đề cương|Create deck from study guide
Xóa bộ thẻ|Delete deck
Đánh dấu mức độ nhớ|Mark recall
Đổi giới hạn|Change limits
Đã treo thẻ sau 8 lần quên. Tìm tag:leech trong Duyệt thẻ để mở lại.|Card suspended after 8 lapses. Search tag:leech in Browse cards to unsuspend it.
Lượt ôn|Reviews
Áp dụng cho cả thư viện. Đặt 0 để nghỉ. Thẻ quên 8 lần sẽ được treo và gắn nhãn leech.|Applies to the whole library. Set 0 to take a break. Cards forgotten 8 times are suspended and tagged leech.
Lượt bổ sung có tính vào lịch FSRS, kể cả thẻ chưa đến hạn.|Extra reviews count toward the FSRS schedule, even for cards not yet due.
Không có thẻ khả dụng.|No cards available.
Mẫu ghi chú|Note type
Một chiều|Basic
Hai chiều|Basic (and reversed)
Cloze · điền khuyết|Cloze
Cloze: nhập ở mặt trước, ví dụ “{{c1::Water::Chất}} boils at {{c2::100}} °C”. Mỗi số tạo một thẻ. Các chỗ cùng số trả lời cách nhau bằng “ / ”.|Cloze: type on the front, e.g. “{{c1::Water::Substance}} boils at {{c2::100}} °C”. Each number creates one card. Answers for the same number are separated by “ / ”.
Mỗi mặt cần từ 1 đến 4.000 ký tự.|Each side needs 1 to 4,000 characters.
Nhãn (cách nhau bằng dấu cách)|Tags (separated by spaces)
Hãy sửa ghi chú liên kết bằng nút Sửa thẻ.|Edit linked notes with the Edit card button.
Thêm ghi chú|Add note
Sửa ghi chú|Edit note
Chỉ hỗ trợ đường dẫn http hoặc https.|Only http or https links are supported.
Chia sẻ tệp bộ thẻ|Share deck file
Xuất .apkg|Export .apkg
Xuất TSV|Export TSV
Bộ tối đa 5.000 thẻ.|Decks are limited to 5,000 cards.
Mặt trước|Front
Mặt sau|Back
Đã treo. Mở lại trong Duyệt thẻ → is:suspended.|Suspended. Unsuspend it in Browse cards → is:suspended.
Thẻ sẽ trở lại vào ngày mai.|The card will return tomorrow.
Tìm nội dung, bộ thẻ hoặc nhãn|Search content, decks or tags
Kết hợp: tag:ielts -is:suspended rated:7:1 (đã chấm Quên trong 7 ngày).|Combine: tag:ielts -is:suspended rated:7:1 (graded Again in the last 7 days).
Chọn mọi kết quả|Select all results
Bỏ chọn|Clear selection
Chọn thẻ trước.|Select a card first.
Xóa|Delete
Tìm và thay|Find and replace
Tìm trong cả hai mặt (phân biệt hoa thường):|Find in both sides (case-sensitive):
Thay bằng:|Replace with:
Nhãn cho các thẻ đã chọn|Tag for selected cards
Nhập nhãn trước.|Enter a tag first.
Thêm nhãn|Add tag
Gỡ nhãn|Remove tag
Mở lại|Unsuspend
Trang trước|Previous page
Đã vững khi đúng 3 lần liên tiếp. Tính cả ôn, Learn, Test, nghe chép, điền cụm và ghép cặp từ v23. Luyện ở đây không đổi hạn FSRS.|Mastered after 3 correct answers in a row. Counts review, Learn, Test, dictation, phrase fill and Match since v23. Practising here does not change FSRS due dates.
Chưa vững|Not yet mastered
Luyện theo lộ trình|Follow the study path
Luân phiên hai chiều|Alternate directions
Mặt sau → mặt trước|Back → front
Mặt trước → mặt sau (Việt → Anh với Cambridge)|Front → back (Vietnamese → English for Cambridge)
Lọc thêm (ví dụ: tag:ielts hoặc is:due)|Extra filter (e.g. tag:ielts or is:due)
Không tìm thấy thẻ. Hãy đổi nhóm hoặc bộ lọc.|No cards found. Change the group or filter.
Cần ít nhất một cặp thuật ngữ và nghĩa.|You need at least one term–meaning pair.
Mỗi dòng: thuật ngữ — nghĩa, hoặc thuật ngữ: nghĩa. Dùng # để đặt tên mục. Có thể dán văn bản từ PDF.|One per line: term — meaning, or term: meaning. Use # to name a section. You can paste text from a PDF.
Nhập tên bộ thẻ.|Enter a deck name.
Tên bộ mới|New deck name
Dùng bộ hiện tại|Use current deck
Tạo bộ từ đề cương|Create deck from study guide
Tạo đề cương từ ghi chú|Create study guide from notes
Ghi chú của tôi|My notes
Thi riêng mục này|Test this section only
Thi thử theo bộ thẻ|Practice exam by deck
Thi thử tối đa 20 câu|Practice exam, up to 20 questions
Lưu trước khi thi nếu muốn giữ ghi chú và theo dõi tiến độ.|Save before the exam if you want to keep notes and track progress.
Thời gian (phút, 0 = không giới hạn)|Time (minutes, 0 = no limit)
Xen kẽ trắc nghiệm, đúng/sai và viết|Mix of multiple choice, true/false and writing
Xen kẽ trắc nghiệm và gõ|Mix of multiple choice and typing
Thích ứng: nhận biết rồi tự viết|Adaptive: recognise, then write
Tự viết|Write it yourself
Tự xác nhận đúng|Mark yourself correct
Chính xác từng ký tự|Exact character by character
Linh hoạt: bỏ mạo từ tiếng Anh đầu cụm, dấu câu cuối và khác biệt gạch nối|Flexible: ignore leading English articles, final punctuation and hyphen differences
Theo đáp án và từ thay thế|By answer and alternatives
Bỏ trống|Left blank
Chưa đúng|Not correct
Đã đánh dấu|Marked
Rời lượt luyện này?|Leave this practice round?
Hết giờ|Time up
Tệp Anki (.apkg)|Anki file (.apkg)
Nhập bộ thẻ Anki|Import Anki deck
Nhập từ Anki|Import from Anki
Bộ Anki|Anki deck
Nhập và học ngay|Import and study now
Quay lại thư viện|Back to library
Tệp được đọc ngay trên thiết bị. Bộ thẻ mới giữ ảnh và âm thanh tương thích, nhưng không chuyển lịch ôn hay giao diện thẻ Anki. Hãy giữ tệp gốc để nhập lại trên thiết bị khác.|The file is read on your device. The new deck keeps compatible images and audio, but not Anki review schedules or card templates. Keep the original file to re-import on another device.
Hãy chọn tệp có đuôi .apkg.|Please choose a .apkg file.
Không mở được trình đọc Anki. Hãy dùng Recall Desk qua HTTPS.|Could not open the Anki reader. Please use Recall Desk over HTTPS.
Không đọc được gói Anki. Hãy tải lại trang và thử lại.|Could not read the Anki package. Reload the page and try again.
Gói Anki chứa dữ liệu media không hợp lệ.|The Anki package contains invalid media data.
Không lưu được ảnh hoặc âm thanh. Hãy kiểm tra dung lượng trống của trình duyệt.|Could not save images or audio. Check your browser's free storage.
Chưa lưu đủ tệp media. Hãy thử nhập lại gói Anki.|Not all media files were saved. Please import the Anki package again.
Đang đọc gói Anki…|Reading the Anki package…
Đang lưu ảnh và âm thanh trên thiết bị…|Saving images and audio on your device…
Tiến độ lưu tệp media|Media saving progress
Bộ chưa có thẻ.|This deck has no cards yet.
Chưa có tệp. Tạo từ thư viện trên máy này?|No file yet. Create one from the library on this device?
Dùng cùng một địa chỉ tệp riêng trên các máy. Đồng bộ trước và sau mỗi buổi học. Gồm thẻ, nhãn, tiến độ và cài đặt; ảnh và âm thanh Anki chỉ lưu trên máy.|Use the same private file address on every device. Sync before and after each study session. Includes cards, tags, progress and settings; Anki images and audio stay on the device.
Dùng URL HTTPS đến tệp .json, không kèm tài khoản trong URL.|Use an HTTPS URL to a .json file, without account details in the URL.
URL tệp .json|.json file URL
Tài khoản WebDAV|WebDAV account
Mật khẩu ứng dụng|App password
Đồng bộ ngay|Sync now
Đang so sánh hai bản…|Comparing the two copies…
Kiểm tra mạng, địa chỉ và quyền CORS.|Check the network, address and CORS permissions.
Hai thiết bị đã khớp dữ liệu.|Both devices are in sync.
Đã gửi thư viện lên máy chủ.|Library sent to the server.
Đã nhận thư viện. Có thể hoàn tác trong phiên này.|Library received. You can undo this during this session.
Nhận bản máy chủ|Use server copy
Nhận bản đồng bộ|Receive synced copy
Ghi đè bản máy chủ|Overwrite server copy
Tạo tệp đồng bộ|Create sync file
Thay thư viện trên máy này?|Replace the library on this device?
Thay toàn bộ bản trên máy chủ?|Replace the entire server copy?
Máy chủ cần HTTPS, CORS cho GET/PUT, ETag và ghi có điều kiện. Lần đầu trên máy mới, chọn nhận bản trên máy chủ.|The server needs HTTPS, CORS for GET/PUT, ETags and conditional writes. On a new device, first choose to receive the server copy.
Dữ liệu đã đổi, hãy đồng bộ lại.|The data has changed; please sync again.
Không thể ghi an toàn: máy chủ chưa cung cấp ETag mạnh.|Cannot write safely: the server did not provide a strong ETag.
Không lưu được dữ liệu trên máy.|Could not save data on this device.
Không lưu được dữ liệu.|Could not save the data.
Thư viện vượt 50 MB.|The library exceeds 50 MB.
Tệp vượt 50 MB.|The file exceeds 50 MB.
Thiếu mẫu Anki.|Anki template is missing.
Thiếu tệp media trên máy. Hãy nhập lại gói gốc.|Media files are missing on this device. Please re-import the original package.
Không tải được thư viện xuất Anki.|Could not load the Anki export library.
Đang tạo gói…|Creating package…
Bộ thẻ không hợp lệ hoặc vượt 5.000 thẻ.|Invalid deck, or more than 5,000 cards.
Không đúng định dạng sao lưu.|Invalid backup format.
Nhập 1–50 nhóm theo mẫu {{c1::đáp án::gợi ý}}.|Enter 1–50 groups like {{c1::answer::hint}}.
Thẻ thiếu mặt trước hoặc mặt sau.|Card is missing a front or back.
Đáp án không được trống.|The answer must not be empty.
Tối đa 5.000 thẻ.|Maximum 5,000 cards.
Mỗi bộ tối đa 5.000 thẻ.|Each deck is limited to 5,000 cards.
Thiếu dấu ngoặc kép đóng.|Missing closing quote.
Không tải được công cụ quét ảnh.|Could not load the image scanning tool.
Từ hoặc cụm từ dài quá 240 ký tự.|The word or phrase is longer than 240 characters.
Đã xóa thẻ nhưng chưa dọn được media trên thiết bị.|Card deleted, but its media on this device could not be cleaned up.
Đang treo|Suspended
Xóa bộ|Delete deck
Mở nguồn|Open source
Dán hai cột đã sao chép từ Excel hoặc Google Sheets|Paste two columns copied from Excel or Google Sheets
Chưa có thẻ đang hoạt động.|No active cards.
Dữ liệu thẻ|Card data
Không đọc được tệp để lưu.|Could not read the file to save.
Tiến độ theo thẻ|Progress by card
Trình duyệt không đọc được tệp media này.|This browser cannot read this media file.
Định dạng media chưa hỗ trợ.|Unsupported media format.
Đổi tên bộ|Rename deck
IELTS Reading: Cụm từ trong bài đọc|IELTS Reading: Phrases from the passages
IELTS Writing: Lập luận và giải pháp|IELTS Writing: Arguments and solutions
IELTS Environment: Thành phố và khí hậu|IELTS Environment: Cities and climate
IELTS Speaking: Kể chuyện và nêu ý kiến|IELTS Speaking: Storytelling and opinions`.split('\n').map(line=>line.split('|')));

function ui(value){
  if(language!=='en'||typeof value!=='string')return value;
  if(value==='Đáp án tương đương (ngăn bằng |)')return 'Accepted answers (separated by |)';
  const exact=englishUI.get(value);
  if(exact!==undefined)return exact;
  const tr=s=>englishUI.get(s)??s;
  return value
    .replace(/^Từ vựng tuyển chọn · 12 bài Reading Academic · Người đóng góp: (.+)$/,'Selected vocabulary · 12 Academic Reading passages · Contributor: $1')
    .replace(/^(\d+) thẻ · Người đóng góp: (.+)$/,'$1 cards · Contributor: $2')
    .replace(/^Người đóng góp: /,'Contributor: ')
    .replace(/^Giới hạn mỗi ngày · (\d+) mới \/ (\d+) lượt ôn$/,'Daily limits · $1 new / $2 reviews')
    .replace(/^(\d+)\/(\d+) cặp( · \d+s)?\. ?(.*)$/,(m,a,b,elapsed,msg)=>`${a}/${b} pairs${elapsed||''}. ${tr(msg)}`.trim())
    .replace(/^Ghép đủ (\d+) cặp · (\d+)s · (\d+) lượt\.(.*)$/,(m,a,secs,moves,best)=>`Matched all ${a} pairs · ${secs}s · ${moves} moves.${best.replace(' Kỷ lục mới!',' New record!').replace(/ Kỷ lục: (\d+)s/,' Best: $1s')}`)
    .replace(/^(\d+) thẻ trong (\d+) bộ · (\d+) lượt chấm điểm đã ghi\.$/,'$1 cards in $2 decks · $3 graded reviews recorded.')
    .replace(/^(\d+) thẻ · (\d+) đến hạn · (\d+) đã luyện$/,'$1 cards · $2 due · $3 studied')
    .replace(/^(\d+) thẻ có thể ôn · (\d+)\/(\d+) thẻ đã luyện$/,'$1 cards available · $2/$3 cards studied')
    .replace(/^(\d+) thẻ mới hoặc đến hạn\. Bắt đầu với tối đa 10 thẻ\.$/,'$1 new or due cards. Start with up to 10 cards.')
    .replace(/^(\d+) thẻ phù hợp\. Nếu thiếu lựa chọn, câu hỏi chuyển sang tự viết\.$/,'$1 matching cards. If there are not enough options, questions switch to typing.')
    .replace(/^(\d+) mục · (\d+) thẻ$/,'$1 sections · $2 cards')
    .replace(/^(\d+)\. (.+) · (Đúng|Cần ôn)$/,(m,n,front,mark)=>`${n}. ${front} · ${mark==='Đúng'?'Correct':'Needs review'}`)
    .replace(/^(\d+) thẻ đã thuộc$/,'$1 mastered cards')
    .replace(/^(\d+) thẻ hợp lệ để nhập\. Bỏ qua (\d+) thẻ trùng\.$/,'$1 valid cards to import. Skipped $2 duplicates.')
    .replace(/^(\d+) thẻ · (\d+) ảnh · (\d+) tệp âm thanh( · (\d+) ghi chú bị bỏ qua)?( · (\d+) tệp media thiếu hoặc không hỗ trợ)?\.$/,(m,cards,img,audio,_s,skipped,_m,missing)=>`${cards} cards · ${img} images · ${audio} audio files${skipped?` · ${skipped} notes skipped`:''}${missing?` · ${missing} media files missing or unsupported`:''}.`)
    .replace(/^(\d+) kết quả · Đã chọn (\d+)$/,'$1 results · $2 selected')
    .replace(/^(\d+) bộ thẻ( khớp tìm kiếm)?\.$/,(m,n,q)=>`${n} decks${q?' matching your search':''}.`)
    .replace(/^(\d+) thẻ · Recall Desk$/,'$1 cards · Recall Desk')
    .replace(/^(\d+) thẻ$/,'$1 cards')
    .replace(/^(\d+) thẻ · (.+)$/,'$1 cards · $2')
    .replace(/^(\d+) phút$/,'$1 min')
    .replace(/^(\d+) giờ$/,'$1 h')
    .replace(/^(\d+) ngày$/,'$1 days')
    .replace(/^(.+): (\d+) lượt$/,'$1: $2 reviews')
    .replace(/^Bạn chọn: (.+) · Đáp án: (.+)$/,'You chose: $1 · Answer: $2')
    .replace(/^Câu trả lời của em: (.+)\. Đáp án: (.+)$/,'Your answer: $1. Answer: $2')
    .replace(/^Chưa đúng: (.+)$/,'Not correct: $1')
    .replace(/^Đáp án: (.+)$/,'Answer: $1')
    .replace(/^Gợi ý: (.+)$/,'Hint: $1')
    .replace(/^Cũng chấp nhận: (.+)$/,'Also accepted: $1')
    .replace(/^Cặp đề xuất: (.+)$/,'Suggested pair: $1')
    .replace(/^Còn (\d+:\d\d)$/,'Time left $1')
    .replace(/^Còn (\d+) câu trống\. Nộp bài\?$/,'$1 questions are still blank. Submit anyway?')
    .replace(/^Chưa ghi \(HTTP (\d+)\)\. Kiểm tra quyền hoặc đồng bộ lại\.$/,'Not written (HTTP $1). Check permissions or sync again.')
    .replace(/^Không đọc được tệp \(HTTP (\d+)\)\.$/,'Could not read the file (HTTP $1).')
    .replace(/^Không xuất được: (.+)$/,(m,e)=>`Could not export: ${tr(e)}`)
    .replace(/^Không đọc được tệp: (.+)$/,(m,e)=>`Could not read the file: ${tr(e)}`)
    .replace(/^Dòng (\d+): cần thuật ngữ — nghĩa, tối đa 4\.000 ký tự mỗi mặt và 5\.000 thẻ\.$/,'Line $1: needs term — meaning, up to 4,000 characters per side and 5,000 cards.')
    .replace(/^Dòng (\d+): viết theo dạng từ tiếng Anh — nghĩa\.$/,'Line $1: write it as English word — meaning.')
    .replace(/^Dòng (\d+): cần 2–6 cột và hai mặt thẻ không được trống\.$/,'Line $1: needs 2–6 columns and neither card side may be empty.')
    .replace(/^Dòng (\d+): ký tự sau dấu ngoặc kép\.$/,'Line $1: unexpected character after the closing quote.')
    .replace(/^Hai bản khác nhau\. Máy này: (\d+) bộ\. Máy chủ: (\d+) bộ\. Hãy sao lưu trước khi chọn bản giữ lại\.$/,'The two copies differ. This device: $1 decks. Server: $2 decks. Back up before choosing which copy to keep.')
    .replace(/^Hoàn tác: (.+) \(Ctrl\+Z\)$/,(m,label)=>`Undo: ${tr(label)} (Ctrl+Z)`)
    .replace(/^Đã hoàn tác: (.+)$/,(m,label)=>`Undid: ${tr(label)}`)
    .replace(/^Kết quả: (\d+)\/(\d+)$/,'Result: $1/$2')
    .replace(/^Mở (.+)$/,'Open $1')
    .replace(/^Phát bản ghi (\d+)$/,'Play recording $1')
    .replace(/^Thêm vào (.+)\. Mỗi hàng trong bảng sẽ thành một thẻ\.$/,'Add to $1. Each table row becomes one card.')
    .replace(/^Cập nhật cả ghi chú \((\d+) thẻ → (\d+) thẻ\)\?$/,'Update linked notes too ($1 cards → $2 cards)?')
    .replace(/^(.+) trên (\d+) thẻ đã chọn\?$/,(m,action,n)=>`${tr(action)} ${n} selected cards?`)
    .replace(/^(.+): (\d+) thẻ\.$/,(m,action,n)=>`${tr(action)}: ${n} cards.`)
    .replace(/^(.+) · (\d+) thẻ$/,(m,action,n)=>`${tr(action)} · ${n} cards`)
    .replace(/^Đúng (\d+) \/ (\d+) lượt trả lời\. (\d+) thẻ từng trả lời sai\.$/,'Correct $1 / $2 answers. $3 cards were answered incorrectly at some point.')
    .replace(/^Đúng (\d+)\/(\d+) câu\.( Có thể ôn lại riêng những từ vừa sai\.)?$/,(m,a,b,extra)=>`Correct ${a}/${b} questions.${extra?' You can review the words you just missed separately.':''}`)
    .replace(/^Đã nhập (\d+) thẻ\.$/,'Imported $1 cards.')
    .replace(/^Đã thêm (\d+) thẻ\.$/,'Added $1 cards.')
    .replace(/^Đã xuất (\d+) thẻ\. Khi nhập vào Anki, chọn giữ lịch ôn\.$/,'Exported $1 cards. When importing into Anki, choose to keep the review schedule.')
    .replace(/^Luyện cùng Mực · (\d+) thẻ$/,'Practice with Mực · $1 cards')
    .replace(/^Luyện tiếp · (\d+) thẻ$/,'Keep practicing · $1 cards')
    .replace(/^Lần trước đến thẻ (\d+)\. Làm thêm một lượt ngắn nhé\?$/,'Last time you reached card $1. Ready for another short round?')
    .replace(/^(.+) trên (GitHub|Unikorn)$/,'$1 on $2');
}

const shellStrings=new WeakMap();
function translateShell(){
  document.documentElement.lang=language;
  const selector='.skip, header .visually-hidden, header option, header .actions button:not(#ui-language), .side-nav button, aside h2, #new, .android-download, .android-download small, #delete-dialog h1, #delete-dialog p, #delete-dialog button, #focus-study';
  for(const element of document.querySelectorAll(selector)){
    for(const text of element.childNodes){
      if(text.nodeType!==Node.TEXT_NODE||!text.data.trim())continue;
      if(!shellStrings.has(text))shellStrings.set(text,text.data.trim());
      text.data=ui(shellStrings.get(text))+(element.classList.contains('android-download')?' ':'');
    }
  }
  document.querySelector('#search').placeholder=ui('Tìm bộ thẻ hoặc chủ đề');
  document.title=language==='en'?'Recall Desk — IELTS Notebook':'Recall Desk — Sổ tay IELTS';
  document.querySelector('#library').setAttribute('aria-label',ui('Thư viện'));
  document.querySelector('.side-nav').setAttribute('aria-label',ui('Điều hướng chính'));
  document.querySelector('#decks').setAttribute('aria-label',ui('Danh sách bộ thẻ'));
  document.querySelector('#pomodoro-timeline').setAttribute('aria-label',ui('Thời gian Pomodoro còn lại'));
  const undoButton=document.querySelector('#undo');
  if(undoButton.disabled)undoButton.title=ui('Hoàn tác thao tác gần nhất (Ctrl+Z)');
  document.querySelector('#ui-language').setAttribute('aria-label',language==='vi'?'Đổi giao diện sang tiếng Anh':'Switch interface to Vietnamese');
}
