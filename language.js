'use strict';
const languageKey='recall-ui-language';
let language='vi';
try{if(localStorage.getItem(languageKey)==='en')language='en';}catch{}
const uiTextTags=new Set(['button','label','legend','option','h1','h2','h3','small','p','dt','summary','span','a']);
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
Tạo thẻ từ cụm đã chọn|Create card from selection`.split('\n').map(line=>line.split('|')));

function ui(value){
  if(language!=='en'||typeof value!=='string')return value;
  return englishUI.get(value)??value
    .replace(/^Người đóng góp: /,'Contributor: ')
    .replace(/^Luyện cùng Mực · (\d+) thẻ$/,'Practice with Mực · $1 cards')
    .replace(/^Luyện tiếp · (\d+) thẻ$/,'Keep practicing · $1 cards')
    .replace(/^Lần trước đến thẻ (\d+)\. Làm thêm một lượt ngắn nhé\?$/,'Last time you reached card $1. Ready for another short round?');
}

const shellStrings=new WeakMap();
function translateShell(){
  document.documentElement.lang=language;
  const selector='.skip, header .visually-hidden, header option, header .actions button:not(#ui-language), .side-nav button, aside h2, #new, .android-download, .android-download small, #delete-dialog h1, #delete-dialog p, #delete-dialog button';
  for(const element of document.querySelectorAll(selector)){
    for(const text of element.childNodes){
      if(text.nodeType!==Node.TEXT_NODE||!text.data.trim())continue;
      if(!shellStrings.has(text))shellStrings.set(text,text.data.trim());
      text.data=ui(shellStrings.get(text))+(element.classList.contains('android-download')?' ':'');
    }
  }
  document.querySelector('#search').placeholder=ui('Tìm bộ thẻ hoặc chủ đề');
  document.querySelector('#ui-language').setAttribute('aria-label',language==='vi'?'Đổi giao diện sang tiếng Anh':'Switch interface to Vietnamese');
}
