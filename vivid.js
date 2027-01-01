(function(root){
'use strict';
function scene(bg,emoji,label){
  const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500' viewBox='0 0 800 500'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${bg}'/><stop offset='1' stop-color='#ffffff'/></linearGradient></defs><rect width='800' height='500' fill='url(#g)'/><circle cx='680' cy='80' r='130' fill='#ffffff66'/><circle cx='90' cy='430' r='150' fill='#ffffff55'/><rect x='150' y='55' width='500' height='330' rx='36' fill='#ffffffcc' stroke='#17324f22' stroke-width='3'/><text x='400' y='285' font-size='190' text-anchor='middle'>${emoji}</text><rect x='190' y='405' width='420' height='58' rx='29' fill='#17324f'/><text x='400' y='443' font-family='Arial' font-size='30' font-weight='700' fill='#ffffff' text-anchor='middle'>${label}</text></svg>`;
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

const more=[
['academic','học thuật','/ˌækəˈdemɪk/','adjective','Relating to education and scholarship','Academic writing requires clear evidence.','Viết học thuật cần bằng chứng rõ ràng.','scholarly, educational','practical','#e3f2fd','🎓','Study life'],
['analyse','phân tích','/ˈænəlaɪz/','verb','Examine something in detail to understand it','Scientists analyse data to find patterns.','Các nhà khoa học phân tích dữ liệu để tìm quy luật.','examine, evaluate','ignore','#fff8e1','🔍','Look closely'],
['approach','cách tiếp cận','/əˈprəʊtʃ/','noun','A way of dealing with a problem','A new approach can solve old problems.','Một cách tiếp cận mới có thể giải quyết vấn đề cũ.','method, strategy','—','#e8f5e9','🧭','Find a way'],
['available','có sẵn','/əˈveɪləbl/','adjective','Able to be used or obtained','Clean water is not available in every village.','Nước sạch không có sẵn ở mọi ngôi làng.','accessible, obtainable','unavailable','#e0f2f1','✅','Ready to use'],
['community','cộng đồng','/kəˈmjuːnəti/','noun','People living in the same area or sharing interests','The community built a new library together.','Cộng đồng cùng nhau xây một thư viện mới.','society, neighbourhood','—','#fce4ec','🏘️','Together'],
['contribute','đóng góp','/kənˈtrɪbjuːt/','verb','Give something to help achieve a result','Trees contribute to cleaner air.','Cây xanh đóng góp vào không khí sạch hơn.','add, donate','take away','#e8f5e9','🌱','Give and grow'],
['culture','văn hoá','/ˈkʌltʃə/','noun','Customs, arts and beliefs of a society','Festivals help preserve local culture.','Lễ hội giúp bảo tồn văn hoá địa phương.','tradition, heritage','—','#fff3e0','🏮','Heritage'],
['data','dữ liệu','/ˈdeɪtə/','noun','Facts and statistics collected for analysis','The data show a clear upward trend.','Dữ liệu cho thấy xu hướng tăng rõ rệt.','information, statistics','—','#e3f2fd','📊','Numbers tell'],
['economy','nền kinh tế','/ɪˈkɒnəmi/','noun','The system of money, trade and industry','Tourism supports the local economy.','Du lịch hỗ trợ nền kinh tế địa phương.','market, finance','—','#fff8e1','💹','Trade and money'],
['evidence','bằng chứng','/ˈevɪdəns/','noun','Facts that show something is true','There is strong evidence for climate change.','Có bằng chứng mạnh về biến đổi khí hậu.','proof, indication','—','#ede7f6','🧾','Proof matters'],
['factor','yếu tố','/ˈfæktə/','noun','One of the things that influence a result','Price is an important factor for students.','Giá cả là yếu tố quan trọng với học sinh.','element, aspect','—','#e0f7fa','🧩','One piece'],
['global','toàn cầu','/ˈɡləʊbl/','adjective','Relating to the whole world','English is a global language.','Tiếng Anh là ngôn ngữ toàn cầu.','worldwide, international','local','#e3f2fd','🌍','Whole world'],
['health','sức khoẻ','/helθ/','noun','The condition of the body and mind','Good sleep improves health and memory.','Ngủ tốt cải thiện sức khoẻ và trí nhớ.','wellbeing, fitness','illness','#e8f5e9','❤️','Stay well'],
['increase','tăng lên','/ɪnˈkriːs/','verb','Become greater in amount or number','Online classes increase access to education.','Lớp học trực tuyến tăng khả năng tiếp cận giáo dục.','rise, grow','decrease','#dcf7e8','⬆️','Going up'],
['individual','cá nhân','/ˌɪndɪˈvɪdʒuəl/','noun','A single person','Each individual can reduce plastic waste.','Mỗi cá nhân đều có thể giảm rác nhựa.','person','group','#fce4ec','🧑','One person'],
['major','chủ yếu, lớn','/ˈmeɪdʒə/','adjective','Important or large','Traffic is a major problem in big cities.','Giao thông là vấn đề lớn ở các thành phố lớn.','main, significant','minor','#fff0d6','⭐','Big and important'],
['policy','chính sách','/ˈpɒləsi/','noun','A plan of action by a government or organisation','The policy encourages renewable energy.','Chính sách khuyến khích năng lượng tái tạo.','strategy, rule','—','#e8eaf6','📜','Official plan'],
['research','nghiên cứu','/rɪˈsɜːtʃ/','noun','Careful study to discover new facts','Research shows reading improves vocabulary.','Nghiên cứu cho thấy đọc sách cải thiện từ vựng.','study, investigation','—','#e0f2f1','🔬','Discover'],
['resource','tài nguyên','/rɪˈsɔːs/','noun','Something useful that can be used','Water is a precious natural resource.','Nước là tài nguyên thiên nhiên quý giá.','supply, asset','—','#e3f2fd','💎','Valuable supply'],
['society','xã hội','/səˈsaɪəti/','noun','People living together in an organised community','Education benefits the whole society.','Giáo dục mang lại lợi ích cho toàn xã hội.','community, public','—','#f3e8ff','👥','People together'],
['technology','công nghệ','/tekˈnɒlədʒi/','noun','Machines and systems developed from science','Technology changes how students learn.','Công nghệ thay đổi cách học sinh học tập.','innovation, devices','—','#e8eaf6','🤖','Smart tools'],
['transport','giao thông, vận tải','/ˈtrænspɔːt/','noun','Ways of moving people or goods','Public transport reduces traffic jams.','Giao thông công cộng giảm ùn tắc.','travel, transit','—','#fff3e0','🚌','Move around'],
['urban','đô thị','/ˈɜːbən/','adjective','Relating to a city or town','Urban areas need more green spaces.','Khu vực đô thị cần thêm không gian xanh.','city','rural','#eceff1','🏙️','City life'],
['waste','chất thải, lãng phí','/weɪst/','noun','Unwanted material that is thrown away','Recycling reduces household waste.','Tái chế giảm chất thải sinh hoạt.','rubbish, trash','—','#efebe9','♻️','Recycle it']
];
const pack2={id:'recall-vivid-academic-v1',title:'IELTS Vivid: Academic Words',topic:'IELTS Vocabulary',cards:more.map((r,i)=>({
  id:`recall-vivid-academic-${i+1}`,front:r[1],back:r[0],context:r[5],ipa:r[2],
  vivid:{pos:r[3],definition:r[4],example:r[5],exampleVi:r[6],synonyms:r[7],antonyms:r[8],image:scene(r[9],r[10],r[11])}
}))};


// NAWL 1.2 (CC BY-SA 4.0, see NAWL-NOTICE.txt) converted to vivid cards at load time.
const nawlPacks=(root.RecallVocabulary||[]).filter(d=>d.id.startsWith('recall-nawl12'));
const palette=['#dff3ff','#fff0d6','#e8e2ff','#ffe3e3','#dcf7e8','#e0f2f1','#f3e8ff','#e3f2fd'];
const icons=['📚','🔍','💡','🌍','📈','🧩','🎯','🌱','🏙️','🔬','💬','⭐'];
function hash(t){let h=0;for(const ch of t)h=(h*31+ch.charCodeAt(0))>>>0;return h;}
const nawlVivid=nawlPacks.map(d=>({id:d.id+'-vivid',title:d.title.replace('NAWL 1.2','NAWL Vivid'),topic:'Academic vocabulary · CC BY-SA 4.0',cards:d.cards.map(c=>{
  const h=hash(c.back);
  return {id:c.id+'-vivid',front:c.front,back:c.back,context:'',ipa:'',
    vivid:{pos:'',definition:c.front,example:'',exampleVi:'',synonyms:'NAWL 1.2 · CC BY-SA 4.0',antonyms:'—',image:scene(palette[h%palette.length],icons[h%icons.length],c.back)}};
})}));

if(typeof module!=='undefined')module.exports=[pack,pack2,...nawlVivid];else root.RecallVivid=[pack,pack2,...nawlVivid];
})(globalThis);
