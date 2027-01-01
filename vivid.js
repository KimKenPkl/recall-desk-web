(function(root){
'use strict';
function scene(bg,emoji,label){
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='640' height='400'><rect width='640' height='400' fill='${bg}'/><circle cx='520' cy='70' r='90' fill='#ffffff55'/><circle cx='90' cy='340' r='110' fill='#ffffff44'/><text x='320' y='215' font-size='150' text-anchor='middle'>${emoji}</text><text x='320' y='340' font-family='Arial' font-size='30' font-weight='700' fill='#17324f' text-anchor='middle'>${label}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
const rows=[
['confirm','xác nhận, chứng thực','/kənˈfɜːm/','verb','State or prove the truth of; substantiate','My physician thought I had broken my wrist, and an X-ray later confirmed his opinion.','Vị bác sĩ nghĩ tôi bị gãy cổ tay, và phim X-quang sau đó đã xác nhận ý kiến của ông.','verify, validate, affirm','deny','#dff3ff','🩻','X-ray confirms it'],
['fluctuate','dao động, biến động','/ˈflʌktʃueɪt/','verb','Rise and fall irregularly in number or amount','Ticket prices can fluctuate considerably during the holiday season.','Giá vé có thể dao động đáng kể vào mùa lễ.','vary, swing, oscillate','stabilise','#fff0d6','📈','Prices go up and down'],
['inevitable','không thể tránh khỏi','/ɪnˈevɪtəbl/','adjective','Certain to happen; unavoidable','Change is inevitable in a fast-growing city.','Thay đổi là điều không thể tránh khỏi ở một thành phố phát triển nhanh.','unavoidable, certain','avoidable','#e8e2ff','🌧️','Rain is coming'],
['consequence','hệ quả, hậu quả','/ˈkɒnsɪkwəns/','noun','A result or effect of an action','Pollution has serious consequences for public health.','Ô nhiễm gây hệ quả nghiêm trọng cho sức khoẻ cộng đồng.','result, outcome, effect','cause','#ffe3e3','🏭','Action → result'],
['significant','đáng kể, quan trọng','/sɪɡˈnɪfɪkənt/','adjective','Important or large enough to be noticed','There was a significant increase in online learning.','Học trực tuyến đã tăng đáng kể.','considerable, notable','minor','#dcf7e8','🚀','A big jump'],
['rely on','phụ thuộc vào, dựa vào','/rɪˈlaɪ ɒn/','phrasal verb','Depend on someone or something','Many villages rely on rainwater for farming.','Nhiều ngôi làng dựa vào nước mưa để làm nông.','depend on, count on','do without','#e0f2f1','💧','Depend on water'],
['gradually','dần dần','/ˈɡrædʒuəli/','adverb','Slowly, over a period of time','The town gradually became a busy port.','Thị trấn dần trở thành một cảng bận rộn.','slowly, steadily','suddenly','#f3e8ff','🐢','Slow and steady'],
['essential','thiết yếu, cần thiết','/ɪˈsenʃl/','adjective','Absolutely necessary','Clean water is essential for every community.','Nước sạch là thiết yếu cho mọi cộng đồng.','vital, crucial, necessary','optional','#e3f2fd','🚰','Must have'],
['decline','suy giảm','/dɪˈklaɪn/','noun/verb','A gradual decrease in amount or quality','Bee populations are in decline worldwide.','Quần thể ong đang suy giảm trên toàn thế giới.','decrease, drop, fall','increase','#fff3e0','🐝','Going down'],
['benefit','lợi ích','/ˈbenɪfɪt/','noun','An advantage or profit gained from something','Regular exercise has many health benefits.','Tập thể dục đều đặn có nhiều lợi ích cho sức khoẻ.','advantage, gain','drawback','#e8f5e9','🏃','Good for you'],
['environment','môi trường','/ɪnˈvaɪrənmənt/','noun','The natural world around us','Planting trees helps protect the environment.','Trồng cây giúp bảo vệ môi trường.','nature, surroundings','—','#e0f7fa','🌳','Protect nature'],
['opportunity','cơ hội','/ˌɒpəˈtjuːnəti/','noun','A chance to do something','Studying abroad is a great opportunity to grow.','Du học là cơ hội tốt để trưởng thành.','chance, occasion','—','#fce4ec','🚪','Open door']
];
const pack={id:'recall-vivid-ielts-v1',title:'IELTS Vivid: Thẻ từ sinh động',topic:'IELTS Vocabulary',cards:rows.map((r,i)=>({
  id:`recall-vivid-${i+1}`,front:r[1],back:r[0],context:r[5],ipa:r[2],
  vivid:{pos:r[3],definition:r[4],example:r[5],exampleVi:r[6],synonyms:r[7],antonyms:r[8],image:scene(r[9],r[10],r[11])}
}))};
if(typeof module!=='undefined')module.exports=pack;else root.RecallVivid=pack;
})(globalThis);
