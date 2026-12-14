(function(root){
  'use strict';
  const sets=[
    ['reading','IELTS Reading: Cụm từ trong bài đọc','Academic Reading',[
      ['fluctuate considerably','dao động đáng kể','Ticket prices can fluctuate considerably during the holiday season.'],
      ['remain stable','duy trì ổn định','Water levels usually remain stable throughout the dry season.'],
      ['account for','chiếm một phần hoặc tỷ lệ','Electric buses now account for a quarter of the city’s fleet.'],
      ['a marginal increase','mức tăng nhẹ','The survey found a marginal increase in train use.'],
      ['a marked decline','mức giảm rõ rệt','Researchers observed a marked decline in bee activity.'],
      ['reach a peak','đạt mức cao nhất','Electricity demand tends to reach a peak in the early evening.'],
      ['level off','chững lại và ổn định','Passenger numbers began to level off after June.'],
      ['in contrast to','trái với; khác với','In contrast to the inland villages, coastal settlements continued to grow.'],
      ['a likely explanation','một cách giải thích có khả năng đúng','Changes in rainfall offer a likely explanation for the decline.'],
      ['cannot be attributed to','không thể quy cho','The entire decline cannot be attributed to a single policy.'],
      ['coincide with','xảy ra cùng lúc với','The rise in hotel prices may coincide with the festival.'],
      ['draw a distinction between','phân biệt giữa','The author asks readers to draw a distinction between access and ownership.']
    ]],
    ['writing','IELTS Writing: Lập luận và giải pháp','Writing Task 2',[
      ['allocate public funds','phân bổ ngân sách công','Local authorities must decide how to allocate public funds.'],
      ['reduce income inequality','giảm bất bình đẳng thu nhập','Affordable childcare can help reduce income inequality.'],
      ['meet rising demand','đáp ứng nhu cầu đang tăng','New bus routes are needed to meet rising demand.'],
      ['a viable alternative','một phương án thay thế khả thi','In dense cities, cycling can be a viable alternative to driving.'],
      ['an unintended consequence','một hệ quả ngoài dự kiến','An unintended consequence of the ban was an increase in illegal dumping.'],
      ['strike a balance between','dung hòa giữa hai mục tiêu','Schools need to strike a balance between assessment and exploration.'],
      ['tackle a persistent problem','xử lý một vấn đề kéo dài','The new scheme aims to tackle a persistent problem in rural healthcare.'],
      ['improve access to healthcare','cải thiện khả năng tiếp cận dịch vụ y tế','Mobile clinics can improve access to healthcare in remote areas.'],
      ['reduce reliance on','giảm sự phụ thuộc vào','Better rail links could reduce reliance on private cars.'],
      ['outweigh the drawbacks','lớn hơn những mặt bất lợi','The gains from better air quality may outweigh the drawbacks.'],
      ['benefit disproportionately','hưởng lợi nhiều hơn một cách không cân xứng','Larger firms may benefit disproportionately from the subsidy.'],
      ['enforce stricter standards','thực thi các tiêu chuẩn nghiêm ngặt hơn','Regulators could enforce stricter standards for waste disposal.']
    ]],
    ['environment','IELTS Environment: Thành phố và khí hậu','Environment',[
      ['mitigate flood risk','giảm thiểu rủi ro lũ lụt','Restoring wetlands can help mitigate flood risk.'],
      ['preserve natural habitats','bảo tồn môi trường sống tự nhiên','Planning rules can help preserve natural habitats near expanding cities.'],
      ['reduce food waste','giảm lãng phí thực phẩm','Clearer date labels may help households reduce food waste.'],
      ['deplete natural resources','làm cạn kiệt tài nguyên thiên nhiên','Poorly managed extraction can deplete natural resources.'],
      ['adapt to extreme weather','thích ứng với thời tiết cực đoan','Small farms need support to adapt to extreme weather.'],
      ['cut carbon emissions','cắt giảm phát thải carbon','Replacing old heating systems could cut carbon emissions.'],
      ['improve energy efficiency','nâng cao hiệu quả sử dụng năng lượng','Better insulation can improve energy efficiency in older homes.'],
      ['restore degraded land','phục hồi đất bị suy thoái','Native plants can help restore degraded land.'],
      ['ease pressure on public transport','giảm áp lực lên giao thông công cộng','Flexible working hours may ease pressure on public transport.'],
      ['make urban areas more liveable','làm đô thị đáng sống hơn','Shade trees and wider pavements can make urban areas more liveable.'],
      ['rely on fossil fuels','phụ thuộc vào nhiên liệu hóa thạch','Many industrial processes still rely on fossil fuels.'],
      ['expand green spaces','mở rộng không gian xanh','The council plans to expand green spaces in densely populated districts.']
    ]],
    ['speaking','IELTS Speaking: Kể chuyện và nêu ý kiến','Speaking',[
      ['a turning point','một bước ngoặt','Moving to a new city was a turning point for me.'],
      ['get used to','dần quen với','It took me a while to get used to working from home.'],
      ['make time for','dành thời gian cho','I try to make time for a short walk after work.'],
      ['step outside my comfort zone','bước ra khỏi vùng an toàn của mình','Joining a drama club helped me step outside my comfort zone.'],
      ['look back on','hồi tưởng về','When I look back on my first year at university, I mostly remember my friends.'],
      ['take something for granted','coi điều gì là hiển nhiên','It is easy to take something for granted when it has always been available.'],
      ['make a lasting impression','để lại ấn tượng lâu dài','A short conversation with my teacher was enough to make a lasting impression.'],
      ['find it hard to','thấy khó khi làm gì','I find it hard to concentrate in a noisy café.'],
      ['change my mind about','thay đổi suy nghĩ về','That trip made me change my mind about travelling alone.'],
      ['keep in touch with','giữ liên lạc với','I still keep in touch with two friends from primary school.'],
      ['pick up a new skill','học thêm một kỹ năng mới','Volunteering gave me a chance to pick up a new skill.'],
      ['make the most of','tận dụng tốt nhất','I wanted to make the most of my short visit.']
    ]]
  ];
  const packs=sets.map(([id,title,topic,rows])=>({
    id:`recall-ielts-${id}-v1`,title,topic,
    cards:rows.map(([back,front,context],i)=>({id:`recall-${id}-${i+1}`,front,back,context}))
  }));
  if(typeof module!=='undefined')module.exports=packs;else root.RecallVocabulary=packs;
})(globalThis);
