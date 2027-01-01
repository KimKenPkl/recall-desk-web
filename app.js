'use strict';
const E=Recall, $=id=>document.getElementById(id), main=$('main');
const androidFiles=window.RecallAndroid;
if(androidFiles)document.documentElement.dataset.android='';
{
  const picker=$('theme'),root=document.documentElement;
  const night=matchMedia('(prefers-color-scheme: dark)');
  function applyTheme(value){
    const pinned=value==='light'||value==='dark';
    picker.value=pinned?value:'system';
    const dark=pinned?value==='dark':night.matches;
    root.dataset.theme=dark?'dark':'light';
    document.querySelector('meta[name=color-scheme]').content=pinned?value:'light dark';
    document.querySelector('meta[name=theme-color]').content=dark?'#151a23':'#fffbed';
  }
  applyTheme(root.dataset.theme);
  picker.onchange=()=>{
    applyTheme(picker.value);
    try{
      if(picker.value==='system')localStorage.removeItem('recall-theme');
      else localStorage.setItem('recall-theme',picker.value);
    }catch{notify('Giao diện chỉ áp dụng cho lần mở này.');}
  };
  night.addEventListener('change',()=>applyTheme(picker.value));
  window.addEventListener('storage',e=>{
    if(e.key==='recall-theme'||e.key===null)applyTheme(e.newValue);
  });
}
const cambridge=[RecallCambridge20,RecallCambridge21,RecallCambridge19,RecallCambridge18];
const featuredId=RecallCambridge20.id, catalog=[...cambridge,...RecallVocabulary,...RecallVivid];
const vocabularyDecks=new Set(catalog.map(d=>d.id));
const flashDirectionKey='recall-flash-direction';
let englishPrompt=true;
try{englishPrompt=localStorage.getItem(flashDirectionKey)!=='vi';}catch{}
const cambridgeOrder=new Map(cambridge.map((d,i)=>[d.id,i]));
const ankiEnabled=isSecureContext&&typeof Worker==='function'&&typeof indexedDB!=='undefined'&&!!window.RecallAnkiImport;
const cambridgePassages=new Map(cambridge.flatMap(d=>d.cards.map(c=>[c.id,c.passage])));
let stopAnki, mediaRender=0;
let captureDraft=null;
let cardMotion='';
const objectUrls=new Set();
const modes={cards:'Lật thẻ',learn:'Learn',context:'Điền cụm từ',listen:'Nghe chép',test:'Test',match:'Ghép cặp',review:'Đến hạn',mistakes:'Lỗi hay sai',list:'Danh sách',path:'Lộ trình',exam:'Thi thử',guide:'Đề cương'};
const quizModes=['learn','context','listen','test'];
// Positions in the two rows of mode-icons.svg.
const modeIcons=['cards','learn','test','match','context','listen','review','mistakes','list','path','exam','guide'];
const references=[
  ['ENG 3000','Từ vựng IELTS chia theo cấp độ, có phát âm, hình và câu ví dụ.','https://ielt-3000.aistudybuddy.net/','https://unikorn.vn/p/eng-3000'],
  ['FlipLab','Thử luồng nhập bảng, tạo flashcard từ tài liệu và ôn lặp lại.','https://fliplab.io.vn/features','https://unikorn.vn/p/fliplab'],
  ['FQuiz','Khám phá bộ thẻ cộng đồng và cách tổ chức các chế độ ôn.','https://fquiz.click/en/explore','https://unikorn.vn/p/fquiz'],
  ['Anki Faster','Xem cách bôi đen một từ và lưu kèm câu nguồn khi đọc.','https://anki-faster.congphan.dev/','https://unikorn.vn/p/anki-faster'],
  ['Simple Flashcards','Tham khảo cách tra từ trong lúc soạn thẻ.','https://unikorn.vn/p/flashcards','https://unikorn.vn/p/flashcards'],
  ['Lecture Cue AI','Tham khảo luồng từ ghi chú đến thẻ và câu hỏi.','https://unikorn.vn/p/lecture-cue-ai','https://unikorn.vn/p/lecture-cue-ai'],
  ['Etude','Tham khảo cách mở thẳng phiên học và chuyển ảnh, âm thanh từ Anki.','https://etude.study/app','https://github.com/Zibhelina/etude'],
  ['StudyDeck','Tham khảo cách xem trước thẻ rồi mới xác nhận nhập.','https://studydeck.pages.dev','https://github.com/bendawg2010/StudyDeck']
];
const seed=[
  {title:'IELTS Reading: Paraphrase',topic:'Academic Reading',cards:[
    ['rise sharply','increase significantly','The cost of housing rose sharply over the decade.','increase sharply'],
    ['a decline in demand','a drop in demand','There was a decline in demand for printed newspapers.','a fall in demand'],
    ['mainly due to','largely because of','The delay was mainly due to bad weather.','primarily because of'],
    ['be likely to','be expected to','The population is likely to grow over the next decade.',''],
    ['play a vital role in','be crucial to','Public transport plays a vital role in reducing congestion.','be essential to'],
    ['cannot be ruled out','remains possible','A further increase in costs cannot be ruled out.','is still possible']
  ].map(([front,back,context,alts])=>({front,back,context,alts}))},
  {title:'IELTS Writing: Collocations',topic:'Writing Task 2',cards:[
    ['giải quyết nguyên nhân gốc rễ','address the root causes','Policymakers should address the root causes of youth unemployment.','tackle the root causes'],
    ['giảm ùn tắc giao thông','ease traffic congestion','A reliable bus network can ease traffic congestion.','reduce traffic congestion'],
    ['đặt gánh nặng lên','place a burden on','Higher rents can place a burden on low-income households.','put a burden on'],
    ['nâng cao nhận thức cộng đồng','raise public awareness','School campaigns can raise public awareness of food waste.',''],
    ['mở rộng khả năng tiếp cận giáo dục','widen access to education','Online courses can widen access to education.','expand access to education'],
    ['có hệ quả lâu dài','have lasting consequences','A lack of investment can have lasting consequences.','have long-term consequences']
  ].map(([front,back,context,alts])=>({front,back,context,alts}))}
];
let db, warning='',selected, mode='home', session=null, editDeck, editCard, deleteId, noticeTimer, recent=null;
const undoStack=[], undoLimit=25;
let featuredCard=null;
const idbName='recall-desk', idbStore='kv';
let idbPromise=null,persistQueue=Promise.resolve();
const pendingKey=E.key+'-pending';
function idbOpen(){
  if(typeof indexedDB==='undefined')return Promise.resolve(null);
  if(idbPromise)return idbPromise;
  idbPromise=new Promise((resolve,reject)=>{
    const req=indexedDB.open(idbName,1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(idbStore))req.result.createObjectStore(idbStore);};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
  idbPromise.catch(()=>{idbPromise=null;});
  return idbPromise;
}
async function idbGet(){
  const d=await idbOpen();
  if(!d)return null;
  return new Promise((resolve,reject)=>{
    const tx=d.transaction(idbStore,'readonly');
    const req=tx.objectStore(idbStore).get(E.key);
    req.onsuccess=()=>resolve(typeof req.result==='string'?req.result:null);
    req.onerror=()=>reject(req.error);
  });
}
async function idbPut(text){
  const d=await idbOpen();
  if(!d)throw Error('no idb');
  return new Promise((resolve,reject)=>{
    const tx=d.transaction(idbStore,'readwrite');
    const req=tx.objectStore(idbStore).put(text,E.key);
    tx.oncomplete=()=>resolve();
    tx.onabort=()=>reject(tx.error);
    req.onerror=()=>reject(req.error);
    tx.onerror=()=>reject(tx.error);
  });
}
function storeText(text){
  let localOk=false;
  const token=crypto.randomUUID?.()??String(Math.random());
  let previous;
  try{
    previous=localStorage.getItem(pendingKey);
    localStorage.setItem(E.key,text);localOk=true;
    localStorage.setItem(pendingKey,token);
  }catch{}
  if(!localOk&&typeof indexedDB==='undefined'){
    notify('Không lưu được vào trình duyệt. Hãy tải bản sao lưu.');return false;
  }
  persistQueue=persistQueue.then(async()=>{
    try{await idbPut(text);}
    catch{
      if(!localOk)notify('Không lưu được vào trình duyệt. Hãy tải bản sao lưu.');
      return localOk;
    }
    try{
      if(localStorage.getItem(pendingKey)===(localOk?token:previous))localStorage.removeItem(pendingKey);
    }catch{}
    return true;
  });
  return true;
}
async function bootstrapDb(){
  let raw=null,fromIdb=false,hadLocal=false,corrupt=false;
  try{if(localStorage.getItem(pendingKey)){raw=localStorage.getItem(E.key);hadLocal=!!raw;}}catch{}
  if(!raw)try{const v=await idbGet(); if(typeof v==='string'&&v){raw=v;fromIdb=true;}}catch{}
  if(raw==null){try{const s=localStorage.getItem(E.key); if(s){raw=s;hadLocal=true;}}catch{}}
  if(raw!=null){
    try{db=E.library(JSON.parse(raw));}
    catch{
      corrupt=true;
      if(fromIdb){try{const s=localStorage.getItem(E.key); if(s&&s!==raw){db=E.library(JSON.parse(s));hadLocal=true;fromIdb=false;corrupt=false;}}catch{}}
    }
  }
  if(corrupt)warning='Không đọc được thư viện. Hãy khôi phục bản sao lưu trước khi học.';
  if(!db)db={version:1,decks:seed.map(d=>E.deck(d))};
  try{
    const changed=E.installCatalog(db,catalog);
    if(!corrupt&&(changed||!raw||(hadLocal&&!fromIdb)))persist();
  }catch{warning='Không đọc hoặc lưu được dữ liệu trên trình duyệt. Bản dữ liệu cũ chưa bị ghi đè.';}
  selected=db.decks[0]?.id;
  try{recent=JSON.parse(localStorage.getItem('recall-recent-v1'));}catch{}
  try{featuredCard=localStorage.getItem('recall-featured-card-v1')??(recent?.deck===featuredId?recent.card:null);}catch{}
  if(featured()){selected=featuredId;mode='cards';}
}
const featured=()=>db.decks.find(d=>d.id===featuredId&&d.cards.length);
const featuredFirst=decks=>[...decks].sort((a,b)=>(cambridgeOrder.get(a.id)??Infinity)-(cambridgeOrder.get(b.id)??Infinity));
const resumeIndex=d=>Math.max(0,d.cards.findIndex(c=>c.id===(d.id===featuredId?featuredCard:recent?.deck===d.id?recent.card:null)));
const current=()=>db.decks.find(d=>d.id===selected);
const countDue=d=>E.schedule(db,d.cards).length;
const available=d=>d.cards.filter(c=>E.active(c));
const owner=c=>db.decks.find(d=>d.cards.includes(c));
let clockCard,started;
function clock(c){
  if(clockCard!==c){clockCard=c;started=performance.now();}
}
function node(tag,value,className){const n=document.createElement(tag);if(value!==undefined)n.textContent=uiTextTags.has(tag)?ui(value):value;if(className)n.className=className;return n;}
function button(label,action,cls){const n=node('button',label,cls);n.type='button';n.addEventListener('click',action);return n;}
function row(...children){const n=node('div',undefined,'actions');n.append(...children);return n;}
function muc(mood,title,message,action){
  const panel=node('section',undefined,'muc-panel');panel.dataset.mood=mood;
  const art=node('img');art.src='./muc-pop.svg';art.alt='';art.width=128;art.height=120;
  const copy=node('div');
  copy.append(node('small','MỰC · BẠN HỌC'),node('h2',title),node('p',message));
  if(action)copy.append(action);
  panel.append(art,copy);return panel;
}
function notify(msg){clearTimeout(noticeTimer);$('notice').textContent=ui(msg);noticeTimer=setTimeout(()=>$('notice').textContent='',4500);}
function persist(){
  if(!db||warning)return false;
  try{return storeText(JSON.stringify(db));}
  catch{notify('Không lưu được vào trình duyệt. Hãy tải bản sao lưu.');return false;}
}
function saveDb(next){
  try{if(storeText(JSON.stringify(next))){db=next;return true;}}
  catch{}
  return false;
}
function syncUndo(){
  const b=$('undo');
  if(!b)return;
  b.disabled=!undoStack.length;
  const last=undoStack.at(-1);
  b.title=ui(last?`Hoàn tác: ${last.label} (Ctrl+Z)`:'Chưa có thao tác để hoàn tác');
}
function snapshot(label,c){
  const entry={label,selected,mode};
  if(c){
    const deck=owner(c);
    const indices=new Map();
    db.decks.forEach((d,i)=>d.cards.forEach((card,j)=>indices.set(card,[i,j])));
    entry.card={...c};entry.deck=deck.id;
    entry.session={...session,queue:session.queue.map(x=>indices.get(x)),
      wrong:[...(session.wrong??[])].map(x=>indices.get(x)),retries:new Map(session.retries)};
    if(label==='Chấm điểm')entry.log=db.reviews?.length===20000?db.reviews[0]:null;
  }else entry.data=JSON.stringify(db);
  undoStack.push(entry);
  while(undoStack.length>undoLimit||undoStack.length>1&&undoStack.reduce((n,e)=>n+(e.data?.length??0),0)>16000000){
    const expired=undoStack.shift();
    if(expired.removed)removeUnusedMedia(expired.removed);
  }
  syncUndo();
}
function undo(){
  const last=undoStack.pop();
  if(!last){notify('Không có thao tác để hoàn tác.');return;}
  try{
    selected=last.selected;clockCard=null;session=null;
    if(last.card){
      const deck=db.decks.find(d=>d.id===last.deck);
      const idx=deck.cards.findIndex(c=>c.id===last.card.id);
      if(idx<0)throw Error();
      deck.cards[idx]=last.card;
      const resolve=([i,j])=>db.decks[i].cards[j];
      const s=last.session;
      session={...s,queue:s.queue.map(resolve),wrong:new Set(s.wrong.map(resolve))};
      mode=last.mode;
      if('log' in last){db.reviews.pop();if(last.log)db.reviews.unshift(last.log);}
    }else{
      db=JSON.parse(last.data);
      mode=current()?'list':'collection';
    }
    syncUndo();render();($('flip')??main).focus();
    if(persist())notify(`Đã hoàn tác: ${last.label}`);
  }catch{notify('Không hoàn tác được thao tác này.');}
}
function remember(d,c){
  if(!d||!c)return;
  recent={deck:d.id,card:c.id};
  if(d.id===featuredId)featuredCard=c.id;
  try{
    localStorage.setItem('recall-recent-v1',JSON.stringify(recent));
    if(d.id===featuredId)localStorage.setItem('recall-featured-card-v1',c.id);
  }catch{}
}
function go(next,id=selected){clockCard=null;selected=id;mode=next;session=null;setLibrary(false);render();main.focus();}
function setLibrary(open){
  $('library').classList.toggle('is-open',open);
  $('library-toggle').setAttribute('aria-expanded',String(open));
}
function nav(){
  const q=$('search').value.trim().toLocaleLowerCase('vi');$('decks').replaceChildren();
  for(const d of featuredFirst(db.decks).filter(d=>`${d.title} ${d.topic}`.toLocaleLowerCase('vi').includes(q))){
    const b=button(`${d.title} (${d.cards.length})`,()=>go('cards',d.id));
    if(d.id===selected)b.setAttribute('aria-current','true');$('decks').append(b);
  }
  $('references').setAttribute('aria-pressed',String(mode==='references'));
  for(const id of ['home','collection','today','stats','anki','browser','sync'])$(id).setAttribute('aria-pressed',String(mode===id));
}
function shelf(decks){
  const grid=node('div',undefined,'deck-grid');
  for(const d of decks){
    const b=button('',()=>{ $('search').value='';go('cards',d.id);},'deck-tile');
    b.append(node('span','▤','tile-art'),node('strong',d.title),node('small',`${d.cards.length} thẻ${d.topic?' · '+d.topic:''}`));grid.append(b);
  }
  return grid;
}
function home(){
  const d=db.decks.find(d=>d.id===recent?.deck&&d.cards.length)??db.decks.find(d=>d.cards.length);
  main.append(node('h1','Học tiếng Anh'),node('p','Mở một bộ thẻ hoặc ôn nhanh những cụm sắp quên.','muted'));
  const first=featured();
  if(first){
    const section=node('section',undefined,'sheet flow');
    section.append(node('h2',first.title),node('p',`${first.cards.length} thẻ · Người đóng góp: ${first.contributor}`),
      button('Học Cambridge IELTS 20',()=>go('cards',first.id),'primary'));
    main.append(section);
  }
  const quick=row(button('Tạo bộ thẻ',()=>openEditor()),button('Ôn hôm nay',()=>go('today',null)),button('Khám phá thư viện',()=>go('collection',null)));
  quick.classList.add('quick-actions');main.append(quick);
  const hero=node('section',undefined,'study-hero'),copy=node('div',undefined,'hero-copy'), art=node('div',undefined,'hero-art');
  const due=E.schedule(db,db.decks.flatMap(d=>d.cards)).length;
  const batch=button('Ôn nhanh 10 thẻ',()=>{
    const cards=E.schedule(db,db.decks.flatMap(d=>d.cards)).slice(0,10);
    mode='today';selected=null;session={queue:cards,i:0,flip:false,reverse:false};render();main.focus();
  },'primary');batch.disabled=!due;
  copy.append(node('small','Lượt ôn nhanh'),node('h2','Mỗi lượt, nhớ thêm vài cụm.'),node('p',due?`${due} thẻ mới hoặc đến hạn. Bắt đầu với tối đa 10 thẻ.`:'Hôm nay chưa có thẻ cần ôn. Thầy vẫn có thể mở bộ thẻ để luyện.'),batch);
  art.setAttribute('aria-hidden','true');art.append(node('span','phrase','art-label'),node('strong','Make it stick.'),node('span','Nhớ lâu hơn','art-caption'));
  hero.append(copy,art);main.append(hero);
  if(d&&d.id!==first?.id){
    const resume=button(recent?.deck===d.id?'Học tiếp':'Mở bộ đầu tiên',()=>go('cards',d.id));
    main.append(row(resume,node('small',d.title)));
  }
  const section=node('section',undefined,'home-shelf');
  const title=node('div',undefined,'heading');title.append(node('h2','Bộ thẻ có sẵn'),button('Xem tất cả',()=>go('collection',null)));
  section.append(title,shelf(featuredFirst(db.decks).filter(d=>d.cards.length).slice(0,6)));main.append(section);
}
function collection(){
  const q=$('search').value.trim().toLocaleLowerCase('vi');
  const decks=featuredFirst(db.decks).filter(d=>`${d.title} ${d.topic}`.toLocaleLowerCase('vi').includes(q));
  main.append(node('h1','Thư viện của bạn'),node('p',`${decks.length} bộ thẻ${q?' khớp tìm kiếm':''}.`,'muted'));
  if(ankiEnabled)main.append(button('Nhập Anki (.apkg)',()=>go('anki',null),'primary'));
  if(decks.length)main.append(shelf(decks));else main.append(node('p','Không tìm thấy bộ thẻ. Thử tên hoặc chủ đề khác.'));
}
function referenceLink(label,url){
  const a=node('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function referencePage(){
  const list=node('ul',undefined,'entries');
  for(const [title,description,website,details] of references){
    const item=node('li');
    item.append(node('h2',title),node('p',description),row(referenceLink(`Mở ${title}`,website),referenceLink(`${title} trên ${details.startsWith('https://github.com/')?'GitHub':'Unikorn'}`,details)));
    list.append(item);
  }
  const credit=node('p','Các bộ NAWL 1.2 do Browne, Culligan và Phillips biên soạn, theo giấy phép CC BY-SA 4.0. ');
  credit.append(referenceLink('Nguồn và giấy phép','./NAWL-NOTICE.txt'));
  const anki=node('section',undefined,'sheet flow');
  anki.append(node('h2','Bộ IELTS trên AnkiWeb'),node('p',ankiEnabled?'Tải bộ để học cá nhân, rồi nhập tệp .apkg vào Recall Desk để giữ ảnh và âm thanh tương thích.':'Tải bộ về Anki để học cá nhân. Có thể nhập bản xuất văn bản vào Recall Desk.'),row(
    ...(ankiEnabled?[button('Nhập Anki (.apkg)',()=>go('anki',null))]:[]),
    referenceLink('Cambridge 17 Anh–Việt','https://ankiweb.net/shared/info/1287341757'),
    referenceLink('500 từ IELTS có giải thích tiếng Việt','https://ankiweb.net/shared/info/2072750274')));
  main.append(node('h1','Nguồn tham khảo'),credit,anki,list);
}
function download(name,body,type='application/json'){
  const blob=new Blob([body],{type});
  if(androidFiles){
    if(blob.size>50*1024*1024)return notify('Tệp vượt quá giới hạn 50 MB.');
    const reader=new FileReader();
    reader.onload=()=>androidFiles.save(name,type.split(';')[0],reader.result.split(',')[1]);
    reader.onerror=()=>notify('Không đọc được tệp để lưu.');
    reader.readAsDataURL(blob);return;
  }
  const u=URL.createObjectURL(blob);const a=node('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
}
function filename(s){return s.replace(/[^\p{L}\p{N}_ -]/gu,'').trim().slice(0,45)||'bo-the';}
function showMedia(c,host){
  if(c.context)host.append(node('p',c.context,'muted'));
  if(c.source){const a=node('a','Mở nguồn');a.href=c.source;a.target='_blank';a.rel='noopener noreferrer';host.append(a);}
}
function appendAnkiMedia(host,assets){
  if(!assets?.length)return;
  const group=node('div',undefined,'anki-assets');
  const generation=mediaRender;
  host.append(group);
  for(const [i,a] of assets.entries()){
    const slot=node('div');group.append(slot);
    RecallAnkiMedia.get(a.key).then(blob=>{
      if(generation!==mediaRender||!slot.isConnected)return;
      if(!blob){slot.append(node('small','Không tìm thấy tệp media trên thiết bị này.'));return;}
      const url=URL.createObjectURL(blob);objectUrls.add(url);
      const item=node(a.kind==='audio'?'audio':'img');
      item.src=url;
      if(a.kind==='audio'){item.controls=true;item.preload='none';item.setAttribute('aria-label',ui(`Phát bản ghi ${i+1}`));}
      else item.alt='Hình minh họa của thẻ Anki';
      item.addEventListener('error',()=>slot.replaceChildren(node('small','Trình duyệt không đọc được tệp media này.')),{once:true});
      slot.append(item);
    }).catch(()=>{if(slot.isConnected)slot.append(node('small','Không đọc được media trên thiết bị này.'));});
  }
}
function saveAnki(data){
  if(db.decks.length>=500)throw Error('Thư viện đã đủ 500 bộ.');
  const deck=E.deck(data,true);
  const next={...db,decks:[deck,...db.decks]};
  snapshot('Nhập bộ Anki');
  if(!saveDb(next))throw Error('Không lưu được bộ thẻ. Hãy kiểm tra dung lượng trống của trình duyệt.');
  return ()=>{go('cards',deck.id);notify(`Đã nhập ${deck.cards.length} thẻ.`);};
}
function removeUnusedMedia(cards){
  const keys=new Set(cards.flatMap(c=>(c.media??[]).map(a=>a.key)));
  if(!keys.size)return;
  for(const deck of db.decks)for(const c of deck.cards)for(const a of c.media??[])keys.delete(a.key);
  if(keys.size)void RecallAnkiMedia.remove([...keys]).catch(()=>notify('Đã xóa thẻ nhưng chưa dọn được media trên thiết bị.'));
}
function speech(str){
  if(typeof androidFiles?.speakEnglish==='function'){androidFiles.speakEnglish(str);return;}
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){notify('Trình duyệt chưa hỗ trợ đọc thành tiếng.');return;}
  const u=new SpeechSynthesisUtterance(str);u.lang='en-GB';u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))notify('Không có giọng đọc khả dụng trên thiết bị này.');};speechSynthesis.cancel();speechSynthesis.speak(u);
}
function render(){
  clearInterval(practiceTimer);
  stopAnki?.();stopAnki=null;
  mediaRender++;
  for(const url of objectUrls)URL.revokeObjectURL(url);
  objectUrls.clear();
  nav();main.replaceChildren();main.classList.toggle('workspace-import',mode==='import');
  if(warning)main.append(node('p',warning,'bad'));
  if(mode==='home'){home();return;}
  if(mode==='collection'){collection();return;}
  if(mode==='references'){referencePage();return;}
  if(mode==='today'){today();return;}
  if(mode==='stats'){statsPage();return;}
  if(mode==='browser'){browse();return;}
  if(mode==='sync'){syncPage();return;}
  if(mode==='test-setup'){testSetup();return;}
  if(mode==='edit'){editor();return;}
  if(mode==='import'){importer();return;}
  if(mode==='anki'){stopAnki=RecallAnkiImport.render(main,{save:saveAnki,leave:()=>go('collection',null)});return;}
  if(mode==='capture'&&captureDraft){captureEditor();return;}
  if(mode==='extract'){extractor();return;}
  const d=current();
  if(!d){main.append(node('h1','Sổ tay IELTS'),node('p','Tạo bộ mới hoặc khôi phục tệp JSON để bắt đầu.'),button('Tạo bộ thẻ',()=>openEditor(),'primary'));return;}
  const heading=node('div',undefined,'heading deck-heading');const deckTitle=node('div');
  deckTitle.append(node('span',mode==='cards'?'PHÒNG LUYỆN TỪ':'RECALL DESK','deck-kicker'),node('h1',d.title));
  heading.append(deckTitle,row(button('Chỉnh sửa',()=>openEditor(d)),button('Nhập thẻ',()=>go('import'))));
  const studied=d.cards.filter(c=>c.seen>0).length;
  main.append(heading);
  const dashboard=node('dl',undefined,'deck-bento');
  for(const [label,value] of [['Tổng số thẻ',d.cards.length],['Có thể ôn',countDue(d)],['Đã luyện',studied]]){
    const tile=node('div',undefined,'deck-metric');tile.append(node('dt',label),node('dd',value));dashboard.append(tile);
  }
  const isCambridge=cambridgeOrder.has(d.id);
  const metadata=[isCambridge?'Từ vựng tuyển chọn · 12 bài Reading Academic':d.topic,d.contributor&&`Người đóng góp: ${d.contributor}`].filter(Boolean);
  if(metadata.length)main.append(node('p',metadata.join(' · '),'muted deck-meta'));
  main.append(dashboard);
  const pool={...d,cards:available(d)};
  if(mode==='cards'&&isCambridge&&pool.cards.length){
    const at=resumeIndex(pool);
    const active=pool.cards[at],passage=cambridgePassages.get(active.id);
    const cards=pool.cards.slice(at).filter(c=>!passage||cambridgePassages.get(c.id)===passage).slice(0,10);
    const message=at>0?`Lần trước đến thẻ ${at+1}. Làm thêm một lượt ngắn nhé?`:'Bắt đầu với tối đa 10 thẻ từ bài Reading đầu tiên.';
    const start=button(`${at>0?'Luyện tiếp':'Luyện cùng Mực'} · ${cards.length} thẻ`,()=>{
      mode='test';session={queue:cards,i:0,score:0,wrong:new Set(),retries:new Map(),testType:'mixed',withMuc:true};
      render();main.focus();
    },'primary');
    main.append(muc('idle',at>0?'Học tiếp nhé?':'Vào học cùng Mực',message,start));
  }
  const tabs=node('nav',undefined,'modes');tabs.setAttribute('aria-label',ui('Chế độ học'));
  for(const [i,k] of modeIcons.entries()){
    const b=button(modes[k],()=>go(k==='test'?'test-setup':k));
    const icon=node('span',undefined,'mode-icon');
    icon.style.backgroundPosition=`${i%6*20}% ${i<6?0:100}%`;
    icon.setAttribute('aria-hidden','true');b.prepend(icon);
    b.setAttribute('aria-pressed',String(k===mode));tabs.append(b);
  }
  main.append(tabs);
  if(mode==='guide')return studyGuide(pool);
  if(mode==='path'||mode==='exam')return practicePage(pool);
  if(mode==='cards'){
    const settings=node('div',undefined,'flash-settings');
    main.append(settings);
  }
  if(mode==='cards'&&isCambridge&&pool.cards.some(c=>cambridgePassages.has(c.id))){
    const jump=node('select');jump.id='passage-jump';
    const label=node('label','Chuyển đến bài Reading');label.htmlFor=jump.id;
    const firstByPassage=new Map();
    for(const c of pool.cards){
      const p=cambridgePassages.get(c.id);
      if(p&&!firstByPassage.has(p))firstByPassage.set(p,c);
    }
    const prompt=node('option','Chọn một bài Reading');prompt.value='';jump.append(prompt);
    for(const [p,c] of firstByPassage){const option=node('option',p);option.value=c.id;jump.append(option);}
    const activeCard=session?.queue[session.i]??pool.cards[resumeIndex(pool)];
    jump.value=firstByPassage.get(cambridgePassages.get(activeCard?.id))?.id??'';
    jump.addEventListener('change',()=>{
      if(!jump.value)return;
      session.queue=pool.cards;session.i=session.queue.findIndex(c=>c.id===jump.value);session.flip=false;render();$('flip').focus();
    });
    const control=node('div',undefined,'passage-jump');control.append(label,jump);main.querySelector('.flash-settings').append(control);
  }
  if(mode==='list'){browse(d);return;}
  if(['review','learn','mistakes','context','listen'].includes(mode))studySettings(d);
  if(!session){
    let cards=pool.cards;
    if(mode==='review')cards=E.schedule(db,cards);
    if(mode==='mistakes')cards=cards.filter(c=>c.miss>0||c.star).sort((a,b)=>b.miss-a.miss);
    if(mode==='context')cards=cards.filter(E.cloze);
    if((quizModes.includes(mode)&&mode!=='test')||mode==='mistakes')cards=E.schedule(db,cards);
    session={queue:mode==='test'||mode==='match'?E.shuffle(cards):[...cards],i:mode==='cards'?resumeIndex(pool):0,flip:false,reverse:false,feedback:null,score:0,wrong:new Set(),retries:new Map()};
  }
  if(mode==='match'){match(d);return;}
  if(!session.queue.length){
    main.querySelector('.flash-settings')?.remove();
    main.append(node('p',!d.cards.length?'Bộ này chưa có thẻ.':!pool.cards.length?'Các thẻ đang treo hoặc ẩn. Mở Danh sách để chọn Mở lại.':'Không còn thẻ phù hợp trong giới hạn hôm nay.','sheet'));return;
  }
  if(session.i>=session.queue.length){summary();return;}
  if(quizModes.includes(mode)){quiz(pool);return;}
  flash(d);
}
function progress(host,value,max,label){
  const p=node('progress');p.max=Math.max(1,max);p.value=value;p.setAttribute('aria-label',ui(label));host.append(p);
}
function today(){
  const cards=db.decks.flatMap(d=>d.cards),now=Date.now(), due=E.schedule(db,cards,now),seen=cards.filter(c=>c.seen>0);
  main.append(node('h1','Ôn hôm nay'),node('p',`${due.length} thẻ có thể ôn · ${seen.length}/${cards.length} thẻ đã luyện`));
  progress(main,seen.length,cards.length,'Số thẻ đã luyện trên toàn thư viện');
  studySettings();
  if(!session)session={queue:due,i:0,flip:false,reverse:false};
  const s=session;
  if(!s.queue.length){main.append(node('p','Không còn thẻ đến hạn trong giới hạn hôm nay.'));return;}
  if(s.i>=s.queue.length){main.append(node('h2','Hoàn thành lượt ôn'),button('Kiểm tra lịch ôn',()=>go('today',null)));return;}
  progress(main,s.i,s.queue.length,'Tiến độ lượt ôn hôm nay');flash(null);
}
function reviewLog(){
  return Array.isArray(db.reviews)?db.reviews.filter(r=>Array.isArray(r)&&Number.isFinite(r[0])&&Number.isInteger(r[1])&&r[1]>=0&&r[1]<=3):[];
}
function dayKey(t){const d=new Date(t);return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;}
function statsPage(){
  const cards=db.decks.flatMap(d=>d.cards),now=Date.now(),day=86_400_000;
  const start=new Date(now);start.setHours(0,0,0,0);const startTime=start.getTime();
  const log=reviewLog();
  const since=now-30*day,recent=log.filter(([t])=>t>=since);
  const good=recent.filter(([,r])=>r>=2).length;
  const retention=recent.length?Math.round(good/recent.length*100):null;
  const counts=new Map();
  for(const [t] of log){const k=dayKey(t);counts.set(k,(counts.get(k)??0)+1);}
  const due=cards.filter(c=>E.active(c)&&c.seen&&c.due<=now).length,fresh=cards.filter(c=>E.active(c)&&!c.seen).length;
  const timed=recent.filter(r=>Number.isFinite(r[4]));
  const mature=cards.filter(c=>c.memory?.state===2&&c.interval>=21).length;
  let streak=0;
  for(let i=0;i<365;i++){
    const n=counts.get(dayKey(startTime-i*day))??0;
    if(n>0)streak++;
    else if(i===0)continue;
    else break;
  }
  main.append(node('h1','Thống kê'),node('p',`${cards.length} thẻ trong ${db.decks.length} bộ · ${log.length} lượt chấm điểm đã ghi.`,'muted'));
  if(!log.length)main.append(node('p','Chưa có lượt ôn nào. Chấm điểm vài thẻ ở chế độ Đến hạn hoặc Learn để bắt đầu thống kê.','sheet'));
  const grid=node('div',undefined,'stats-grid');
  const tile=(label,value,note)=>{const el=node('div',undefined,'stat-tile');el.append(node('small',label),node('strong',String(value)),note?node('small',note):'');return el;};
  grid.append(
    tile('Đã đến hạn',due,'trước giới hạn ngày'),
    tile('Thời gian mỗi thẻ',timed.length?`${(timed.reduce((n,r)=>n+r[4],0)/timed.length/1000).toFixed(1)} s`:'—','30 ngày · tối đa 60 s/lượt'),
    tile('Tỉ lệ nhớ 30 ngày',retention===null?'—':`${retention}%`,retention===null?'chưa có dữ liệu':'Nhớ + Dễ trên tổng lượt'),
    tile('Chuỗi ngày học',streak,streak?'ngày liên tiếp':'chưa bắt đầu'),
    tile('Thẻ mới',fresh,`${mature} thẻ đã thuộc`)
  );
  main.append(grid);
  const heat=node('section',undefined,'sheet flow');
  heat.append(node('h2','Lượt ôn 12 tuần'),node('p','Mỗi ô là một ngày; ô càng đậm càng nhiều lượt.','muted'));
  const hm=node('div',undefined,'heatmap');
  for(let i=83;i>=0;i--){
    const t=startTime-i*day,n=counts.get(dayKey(t))??0;
    const cell=node('span');cell.className='heat-cell';
    cell.dataset.level=String(n===0?0:n<=4?1:n<=9?2:n<=19?3:4);
    cell.title=ui(`${new Date(t).toLocaleDateString(language==='en'?'en-GB':'vi-VN')}: ${n} lượt`);
    hm.append(cell);
  }
  heat.append(hm);main.append(heat);
  const fc=node('section',undefined,'sheet flow');
  fc.append(node('h2','7 ngày tới'),node('p','Số thẻ đến hạn theo từng ngày, gồm cả thẻ quá hạn.','muted'));
  const buckets=Array(7).fill(0);
  const ends=buckets.map((_,i)=>E.midnight(i+1,now));
  for(const c of cards)if(c.seen&&!c.suspended){
    const idx=ends.findIndex(end=>Math.max(c.due,c.buried||0)<end);
    if(idx>=0)buckets[idx]++;
  }
  const max=Math.max(1,...buckets);
  const chart=node('div',undefined,'forecast');
  buckets.forEach((n,i)=>{
    const col=node('div',undefined,'forecast-col'),bar=node('div',undefined,'forecast-bar');
    bar.style.height=`${Math.max(4,Math.round(n/max*110))}px`;bar.title=ui(`${n} thẻ`);
    col.append(node('small',String(n)),bar,node('small',i===0?'Hôm nay':`+${i}`));chart.append(col);
  });
  fc.append(chart);main.append(fc);
  const decks=featuredFirst(db.decks).filter(d=>d.cards.length);
  if(decks.length){
    const sec=node('section',undefined,'sheet flow');sec.append(node('h2','Theo bộ thẻ'));
    const ul=node('ul',undefined,'entries');
    for(const d of decks){
      const li=node('li');
      li.append(node('strong',d.title),node('p',`${d.cards.length} thẻ · ${d.cards.filter(c=>E.active(c)&&c.seen&&c.due<=now).length} đến hạn · ${d.cards.filter(c=>c.seen>0).length} đã luyện`));
      ul.append(li);
    }
    sec.append(ul);main.append(sec);
  }
}
function testSetup(){
  const d={cards:available(current())};main.append(node('h1','Thiết lập bài Test'));
  if(!d?.cards.length){main.append(node('p','Bộ này chưa có thẻ.'),button('Quay lại',()=>go('cards')));return;}
  const form=node('form',undefined,'sheet flow');
  const count=field(form,'Số câu',String(Math.min(20,d.cards.length)),false,true);
  count.type='number';count.min=1;count.max=d.cards.length;
  const label=node('label','Dạng câu hỏi'),select=node('select');
  for(const [v,t] of [['mixed','Xen kẽ trắc nghiệm và gõ'],['choice','Trắc nghiệm'],['write','Gõ đáp án'],['truefalse','Đúng / Sai']]){const o=node('option',t);o.value=v;select.append(o);}
  label.append(select);
  form.append(label,node('p','Kết quả không đổi lịch ôn FSRS.'),row(node('button','Bắt đầu Test','primary'),button('Quay lại',()=>go('cards'))));
  form.addEventListener('submit',e=>{
    e.preventDefault();mode='test';session={queue:E.shuffle(d.cards).slice(0,Number(count.value)),i:0,feedback:null,score:0,wrong:new Set(),retries:new Map(),testType:select.value};render();main.focus();
  });
  main.append(form);
}
function flash(d){
  const s=session,c=s.queue[s.i];
  clock(c);
  const bilingual=!c.template&&(cambridgePassages.has(c.id)||vocabularyDecks.has((d??owner(c))?.id));
  const chooseLanguage=mode==='cards'&&bilingual;
  const back=s.flip!==(chooseLanguage?englishPrompt:bilingual!==s.reverse);
  if(mode==='cards')remember(d,c);
  if(chooseLanguage){
    const control=node('div',undefined,'passage-jump flash-direction');
    const label=node('label','Chiều học thẻ'),select=node('select');
    select.id='flash-direction';label.htmlFor=select.id;
    select.add(new Option(ui('EN → VI · Tiếng Anh trước'),'en'));
    select.add(new Option(ui('VI → EN · Tiếng Việt trước'),'vi'));
    select.value=englishPrompt?'en':'vi';
    select.onchange=()=>{
      englishPrompt=select.value==='en';s.flip=false;
      try{localStorage.setItem(flashDirectionKey,select.value);}catch{}
      render();$('flash-direction').focus({preventScroll:true});
    };
    control.append(label,select);main.querySelector('.flash-settings').append(control);
  }
  if(mode==='cards'){
    for(const child of main.children)child.classList.add('study-chrome');
  }
  const b=button('',()=>{cardMotion='turn';s.flip=!s.flip;refreshFlash();},'study-card');b.id='flip';
  b.dataset.face=back?'answer':'prompt';b.dataset.motion=cardMotion;cardMotion='';
  const faces=node('span',undefined,'card-faces');
  const faceButtonLabel=s.flip?'Lật về mặt đầu':'Lật để xem mặt còn lại';
  for(const answer of [false,true]){
    const body=node('span',undefined,'card-face-content');
    body.dataset.side=answer?'answer':'prompt';
    if(back!==answer)body.setAttribute('aria-hidden','true');
    const face=node('strong',answer?c.back:c.front);
    if(bilingual)face.lang=answer?'en':'vi';
    else if(answer&&(c.ipa||c.media?.length))face.lang='en';
    const label=bilingual?(answer?'TIẾNG ANH':'NGHĨA TIẾNG VIỆT'):(answer?'ĐÁP ÁN':'GỢI NHỚ');
    if(c.vivid){const img=node('img',undefined,'vivid-img');img.src=c.vivid.image;img.alt='Hình minh họa: '+c.back;body.append(img);}
    body.append(node('small',label,'face-tag'),face);
    if(c.vivid){
      body.append(node('small',(c.ipa?c.ipa+' · ':'')+c.vivid.pos,'face-ipa'));
      if(answer&&c.vivid.definition)body.append(node('span',c.vivid.definition,'vivid-def'));
      if(c.vivid.example){body.append(node('span','• '+c.vivid.example,'vivid-example'));if(c.vivid.exampleVi)body.append(node('small','('+c.vivid.exampleVi+')','vivid-example-vi'));}
      if(answer&&c.vivid.synonyms)body.append(node('small','Đồng nghĩa: '+c.vivid.synonyms+' · Trái nghĩa: '+c.vivid.antonyms,'vivid-syn'));
    }
    if(answer&&c.ipa&&!c.vivid)body.append(node('small',c.ipa,'face-ipa'));
    body.append(node('small',faceButtonLabel,'face-flip'));
    faces.append(body);
  }
  b.append(faces);
  if(c.image&&back){const img=node('img');img.src=c.image;img.alt='Hình minh họa cho thẻ';img.referrerPolicy='no-referrer';b.append(img);}
  const stage=node('section',undefined,'flash-stage');
  stage.setAttribute('aria-label',ui('Thẻ đang học'));stage.append(b);
  if(mode==='cards'){
    stage.classList.add('swipe-stage');
    bindFlashSwipe(b,known=>{
      if(b.isConnected)rememberFlash(c,known);
    });
    const last=c.practice?.at(-1);
    if(last!==undefined)stage.append(node('small',last?'Đã thuộc':'Chưa thuộc','muted'));
    const actions=row(button('← Chưa thuộc',()=>rememberFlash(c,false)),
      button('Đã thuộc →',()=>rememberFlash(c,true),'primary'));
    actions.classList.add('recall-swipe-actions');
    stage.append(actions,node('small','Vuốt trái nếu chưa thuộc, vuốt phải nếu đã thuộc.','swipe-hint muted'));
  }
  appendAnkiMedia(stage,c.media?.filter(a=>a.side===(back?'back':'front')));
  const passage=cambridgePassages.get(c.id)??c.passage;
  const read=c.media?.some(a=>a.kind==='audio')?'Đọc bằng giọng máy':'Đọc cụm tiếng Anh';
  const pronunciation=button(read,()=>speech(c.back));
  const tools=row(button(c.star?'Bỏ đánh dấu':'Đánh dấu',()=>cardAction('f')),
     button('Treo thẻ',()=>cardAction('s')),button('Ẩn đến mai',()=>cardAction('b')),button('Sửa thẻ',()=>cardAction('e')));
  tools.classList.add('card-tools');
  if(mode!=='cards'){if(passage)stage.append(node('small',passage,'muted'));tools.prepend(pronunciation);stage.append(tools);}
  main.append(stage);
  const counter=node('span',`${s.i+1} / ${s.queue.length}`,'card-counter');
  if(mode==='cards'){
    const prev=button('← Trước',()=>move(-1)),next=button('Sau →',()=>move(1),'primary');prev.disabled=s.i===0;next.disabled=s.i===s.queue.length-1;
    const controls=row(prev,counter,next);
    controls.classList.add('card-controls');main.append(controls);
    const quick=row(pronunciation);
    if(bilingual)quick.append(button('Luyện đặt câu',()=>{
      sentenceExercise(c);
    }));
    quick.classList.add('flash-quick');main.append(quick);
    const extra=node('details',undefined,'flash-extra');
    extra.append(node('summary','Công cụ thẻ'),tools);
    tools.append(button('Trộn thẻ',()=>{s.queue=E.shuffle(s.queue);s.i=0;s.flip=false;render();$('flip').focus();}));
    if(!chooseLanguage)tools.append(button('Đảo mặt',()=>{s.reverse=!s.reverse;s.flip=false;render();$('flip').focus();}));
    main.append(extra);
    const meter=node('div',undefined,'deck-position');progress(meter,s.i+1,s.queue.length,'Vị trí trong bộ thẻ');
    meter.append(node('small','← → chuyển · Space lật · E sửa · F sao · S treo · B ẩn · U hoàn tác','key-hint'));main.append(meter);
  }else{
    main.append(counter);
    const now=Date.now();
    const grades=row(...['Quên','Khó','Nhớ','Dễ'].map((x,i)=>{
      const b=button(x,()=>gradeCurrent(i));
      b.disabled=!s.flip;
      if(s.flip){
        const minutes=Math.max(1,Math.round((E.rate(c,i,now).due-now)/60_000));
        const delay=minutes<60?`${minutes} phút`:minutes<1440?`${Math.round(minutes/60)} giờ`:`${Math.round(minutes/1440)} ngày`;
        b.append(node('small',delay));
      }
      return b;
    }));
    main.append(grades,node('small','Space lật · 1–4 chấm · E sửa · F sao · S treo · B ẩn · U hoàn tác'));
  }
  if((bilingual?s.flip:back)&&(c.context||c.source)){const notes=node('div',undefined,'sheet card-notes');showMedia(c,notes);main.append(notes);}
}
function refreshFlash(){
  const top=window.scrollY;
  render();
  $('flip').focus({preventScroll:true});
  // Rebuilding main can briefly shrink the page and clamp its scroll position.
  if(window.scrollY!==top)window.scrollTo({top,behavior:'instant'});
}
function move(delta){const s=session,j=s.i+delta;if(j<0||j>=s.queue.length)return;cardMotion=delta>0?'next':'prev';s.i=j;s.flip=false;refreshFlash();}
function rememberFlash(card,known){
  snapshot('Đánh dấu mức độ nhớ',card);
  recordPractice(card,known);
  persist();
  if(session.i+1<session.queue.length)move(1);
  else{session.flip=false;refreshFlash();}
  notify(known?'Đã thuộc':'Chưa thuộc');
}
function bindFlashSwipe(card,markRecall){
  card.classList.add('swipe-card');
  const badge=node('span',undefined,'swipe-badge');
  badge.setAttribute('aria-hidden','true');card.append(badge);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let start;
  let leaving=false;
  let ignoreClick=false;
  card.addEventListener('click',event=>{
    if(!ignoreClick&&!leaving)return;
    ignoreClick=false;event.preventDefault();event.stopImmediatePropagation();
  },true);
  function reset(){
    start=null;
    delete card.dataset.swipe;
    delete card.dataset.dragging;
    card.style.removeProperty('--drag-x');
    card.style.removeProperty('--drag-y');
    card.style.removeProperty('--drag-angle');
  }
  card.addEventListener('pointerdown',event=>{
    if(leaving||!event.isPrimary||event.pointerType==='mouse')return;
    // Focusing the button during a touch can scroll it into view mid-gesture.
    event.preventDefault();
    ignoreClick=false;
    start={id:event.pointerId,x:event.pageX,y:event.pageY,dragged:false};
    card.setPointerCapture(event.pointerId);
  });
  card.addEventListener('pointermove',event=>{
    if(start?.id!==event.pointerId)return;
    const dx=event.pageX-start.x,dy=event.pageY-start.y;
    if(!start.dragged&&(Math.abs(dx)<10||Math.abs(dx)<1.2*Math.abs(dy)))return;
    start.dragged=true;
    card.dataset.dragging='';
    card.dataset.swipe=dx>=0?'known':'learning';
    badge.textContent=ui(dx>=0?'Đã thuộc':'Chưa thuộc');
    if(!reduced.matches){
      card.style.setProperty('--drag-x',`${dx}px`);
      card.style.setProperty('--drag-y',`${Math.max(-32,Math.min(32,dy/3))}px`);
      card.style.setProperty('--drag-angle',`${Math.max(-15,Math.min(15,dx/9))}deg`);
    }
  });
  card.addEventListener('pointercancel',reset);
  card.addEventListener('lostpointercapture',()=>{if(start)reset();});
  card.addEventListener('pointerup',event=>{
    if(start?.id!==event.pointerId)return;
    const dx=event.pageX-start.x,dy=event.pageY-start.y;
    const minimum=Math.max(56,Math.min(96,card.clientWidth*.22));
    ignoreClick=start.dragged;
    start=null;
    if(Math.abs(dx)<minimum||Math.abs(dx)<1.5*Math.abs(dy)){reset();return;}
    leaving=true;
    if(reduced.matches||typeof card.animate!=='function'){markRecall(dx>0);return;}
    card.dataset.swipe=dx>0?'known':'learning';
    badge.textContent=ui(dx>0?'Đã thuộc':'Chưa thuộc');
    delete card.dataset.dragging;
    const from=getComputedStyle(card).transform;
    const sign=Math.sign(dx);
    card.animate([{transform:from},{transform:`translateX(${sign*(innerWidth+card.clientWidth)}px) rotate(${sign*24}deg)`,opacity:0}],
      {duration:180,easing:'ease-in',fill:'forwards'}).finished.then(()=>markRecall(dx>0),()=>{});
  });
}
function mark(c,i){
  snapshot('Chấm điểm',c);
  recordPractice(c,i>0);
  const kind=c.seen?'review':'fresh';
  Object.assign(c,E.rate(c,i));
  const log=Array.isArray(db.reviews)?db.reviews:[];
  log.push([Date.now(),i,owner(c).id,c.id,Math.min(60000,Math.round(performance.now()-started)),kind]);
  clockCard=null;
  if(i===0&&c.miss%8===0){
    c.tags=E.tags(['leech',...c.tags??[]]);c.suspended=true;
    notify('Đã treo thẻ sau 8 lần quên. Tìm tag:leech trong Duyệt thẻ để mở lại.');
    session.queue=session.queue.filter((x,j)=>x!==c||j<=session.i);
  }
  db.reviews=log.slice(-20000);
  persist();
}
function gradeCurrent(i){
  const s=session;
  if(!s?.flip||!s.queue[s.i])return;
  const c=s.queue[s.i];
  mark(c,i);s.i++;s.flip=false;render();($('flip')??main).focus();
}
function quiz(d){
  const s=session,c=s.queue[s.i], isContext=mode==='context', listening=mode==='listen';
  clock(c);
  const type=s.testType??'mixed';
  const opts=!isContext&&!listening&&type!=='write'&&(type!=='mixed'||s.i%2===0)?(s.opts??=E.options(c,d.cards)):[];
  const box=node('section',undefined,'sheet flow');
  box.append(node('small',`${s.i+1} / ${s.queue.length}`),node('h2',listening?'Nghe và gõ lại':isContext?E.cloze(c):c.front));
  progress(box,s.i+Number(Boolean(s.feedback)),s.queue.length,'Tiến độ lượt luyện');
  if(listening){
    const audio=c.media?.filter(a=>a.kind==='audio'&&a.side==='back');
    if(audio?.length)appendAnkiMedia(box,audio.slice(0,1));
    box.append(button(audio?.length?'Dùng giọng đọc máy':'Phát cụm từ',()=>speech(c.back)));
  }
  if(isContext)box.append(node('p',`Gợi ý: ${c.front}`,'muted'));
  const answer=(value,judgment)=>{
    if(s.feedback)return;
    const hit=judgment??E.correct(value,listening?{...c,alts:''}:c);
    if(mode!=='test')mark(c,hit?2:0);
    else{recordPractice(c,hit);persist();}
    if(hit)s.score++;else{
      s.wrong.add(c);
      const n=s.retries.get(c.id)??0;
      if(mode==='learn'&&n<2&&E.active(c)&&s.queue.slice(s.i+1).filter(x=>x.seen).length<E.remaining(db).review){
        s.retries.set(c.id,n+1);s.queue.push(c);
      }
    }
    s.feedback={value,hit};render();$('continue').focus();
  };
  if(s.feedback){
    const {value,hit}=s.feedback;
    if(s.withMuc){
      box.append(muc(hit?'win':'retry',hit?'Chính xác!':'Chưa đúng, thử lại cuối lượt nhé.',
        hit?`Đáp án: ${c.back}`:`Câu trả lời của em: ${value}. Đáp án: ${c.back}`));
    }else box.append(node('p',hit?'Đúng':`Chưa đúng: ${value}` ,hit?'good':'bad'),node('p',`Đáp án: ${c.back}`));
    if(c.alts&&!listening)box.append(node('p',`Cũng chấp nhận: ${c.alts.replaceAll('|',' / ')}`));
    showMedia(c,box);
    if(!listening)appendAnkiMedia(box,c.media?.filter(a=>a.side==='back'));
    const b=button('Tiếp tục',()=>{s.i++;s.opts=null;s.statement=null;s.feedback=null;render();($('answer')??main).focus();},'primary');b.id='continue';box.append(b);
  }else if(type==='truefalse'&&opts.length){
    const proposed=s.statement??=E.shuffle(opts)[0], isTrue=E.correct(proposed,c);
    box.append(node('p',`Cặp đề xuất: ${proposed}`),row(button('Đúng',()=>answer('Đúng',isTrue)),button('Sai',()=>answer('Sai',!isTrue))));
  }else if(opts.length){
    const choices=node('div',undefined,'options');choices.append(...opts.map(x=>button(x,()=>answer(x))));box.append(choices);
  }else{
    const f=node('form',undefined,'flow'),l=node('label','Gõ cụm tiếng Anh'),inp=node('input');inp.id='answer';inp.required=true;inp.maxLength=4000;l.append(inp);
    const b=node('button','Kiểm tra','primary');f.append(l,b);f.addEventListener('submit',ev=>{ev.preventDefault();answer(inp.value);});box.append(f);
  }
  main.append(box);
}
function summary(){
  const s=session;
  if(s.withMuc){
    main.append(muc('win','Xong lượt luyện!',`Đúng ${s.score}/${s.i} câu.${s.wrong.size?' Có thể ôn lại riêng những từ vừa sai.':''}`));
    if(s.wrong.size)main.append(button('Ôn lại từ vừa sai',()=>{
      session={...s,queue:[...s.wrong],i:0,score:0,wrong:new Set(),retries:new Map(),opts:null,statement:null,feedback:null};
      render();main.focus();
    },'primary'));
    main.append(button('Về bộ thẻ',()=>go('cards',selected)));
    return;
  }
  main.append(node('h2','Hoàn thành lượt học'));
  if(quizModes.includes(mode)){
    main.append(node('p',`Đúng ${s.score} / ${s.i} lượt trả lời. ${s.wrong.size} thẻ từng trả lời sai.`));
    if(s.wrong.size)main.append(button('Làm lại thẻ vừa sai',()=>{
      const cards=[...s.wrong].filter(c=>E.active(c)),type=s.testType;
      if(mode!=='test')cards.splice(Math.max(0,E.remaining(db).review));
      if(!cards.length)return notify('Đã đủ lượt ôn hoặc thẻ đang treo.');
      go(mode);session.queue=cards;session.testType=type;render();main.focus();
    }));
  }
  main.append(button('Bắt đầu lại',()=>go(mode==='test'?'test-setup':mode),'primary'));
}
function match(){
  const s=session;
  if(!s.pairs){
    const fronts=new Set(),backs=new Set();s.pairs=s.queue.filter(c=>{const a=c.front.toLowerCase(),b=c.back.toLowerCase();if(fronts.has(a)||backs.has(b))return false;fronts.add(a);backs.add(b);return true;}).slice(0,6);
    s.right=E.shuffle(s.pairs);s.done=new Set();s.pick=null;s.moves=0;s.msg='';s.startedAt=Date.now();
  }
  if(s.pairs.length<2){main.append(node('p','Cần ít nhất hai cặp khác nhau để chơi.'));return;}
  if(s.done.size===s.pairs.length){const secs=Math.max(1,Math.round((Date.now()-(s.startedAt||Date.now()))/1000));let best='';try{const bk='recall-match-best-'+(current()?.id||'all');const prev=Number(localStorage.getItem(bk));if(!prev||secs<prev){localStorage.setItem(bk,String(secs));best=' Kỷ lục mới!';}else best=` Kỷ lục: ${prev}s`;}catch{}main.append(node('h2',`Ghép đủ ${s.done.size} cặp · ${secs}s · ${s.moves} lượt.${best}`),button('Chơi lại',()=>go('match'),'primary'));return;}
  const cols=node('div',undefined,'split');
  const choose=c=>{
    if(!s.pick){notify('Chọn một mặt trước ở cột trái.');return;}
    s.moves++;recordPractice(s.pick,s.pick===c);persist();
    if(s.pick===c){s.done.add(c);s.msg='Ghép đúng.';}else s.msg='Chưa khớp. Thử lại.';
    s.pick=null;render();($('pair-'+s.pairs.findIndex(x=>!s.done.has(x)))??main).focus();
  };
  for(const [left,cards] of [[true,s.pairs],[false,s.right]]){
    const col=node('div',undefined,'options');
    for(const c of cards){const b=button(left?c.front:c.back,()=>{if(left){s.pick=c;render();($('pair-'+s.pairs.indexOf(c))??main).focus();}else choose(c);});if(left){b.id='pair-'+s.pairs.indexOf(c);b.setAttribute('aria-pressed',String(c===s.pick));}b.disabled=s.done.has(c);col.append(b);}cols.append(col);
  }
  const elapsed=s.startedAt?` · ${Math.max(0,Math.round((Date.now()-s.startedAt)/1000))}s`:'';const message=node('p',`${s.done.size}/${s.pairs.length} cặp${elapsed}. ${s.msg}`);message.setAttribute('role','status');
  main.append(node('p','Chọn mặt trước ở cột trái, rồi chọn nghĩa hoặc cụm tương ứng ở cột phải.'),message,cols);
}
function extractor(){
  const d=current(), box=node('section',undefined,'sheet flow');
  main.append(node('h1','Lấy cụm từ trong đoạn đọc'));
  box.append(node('p','Dán đoạn đọc, bôi đen cụm cần nhớ rồi tạo thẻ. Câu chứa cụm đó được giữ làm ví dụ.'));
  const passage=field(box,'Đoạn đọc','',true);passage.rows=10;passage.maxLength=50000;
  imageReader(box,passage);
  const source=field(box,'URL nguồn (không bắt buộc)','');source.type='url';
  box.append(row(button('Tạo thẻ từ cụm đã chọn',()=>{
    const {value,selectionStart:start,selectionEnd:end}=passage;
    const draft=E.extract(value,start,end);
    if(!draft){notify('Bôi đen một cụm ngắn trong đoạn đọc trước.');passage.focus();return;}
    const suggestions=meaningSuggestions(draft);
    openEditor(d,{...draft,front:suggestions.length===1?suggestions[0].front:'',suggestions,source:source.value});
  },'primary'),button('Quay lại',()=>go('list'))));
  main.append(box);
}
function openEditor(d,c){editDeck=d;editCard=c;go('edit',d?.id);}
function captureEditor(){
  main.append(node('h1','Lưu từ khi lướt web'));
  const form=node('form',undefined,'sheet flow');
  form.append(node('p','Kiểm tra từ và thêm nghĩa trước khi lưu vào bộ Từ lưu khi lướt web.'));
  const word=field(form,'Từ hoặc cụm tiếng Anh',captureDraft.word,false,true);word.maxLength=240;
  const entries=catalog.flatMap(p=>p.cards).filter(c=>E.correct(captureDraft.word,{...c,alts:''}));
  const meaning=field(form,'Nghĩa tiếng Việt',entries[0]?.front??'',true,true);meaning.maxLength=4000;
  if(entries.length)form.append(node('small','Nghĩa gợi ý lấy từ kho Recall Desk. Có thể sửa lại trước khi lưu.'));
  const context=field(form,'Câu ví dụ hoặc ghi chú','',true);context.maxLength=4000;
  const source=field(form,'URL nguồn (không bắt buộc)',captureDraft.source);source.type='url';source.maxLength=1200;
  const message=node('p',undefined,'bad');message.setAttribute('role','status');
  form.append(message,row(node('button','Lưu vào kho','primary'),button('Hủy',()=>{captureDraft=null;go('cards',featured()?.id??selected);})));
  form.addEventListener('submit',event=>{
    event.preventDefault();
    try{
      const result=RecallCapture.save(db,E,{front:meaning.value,back:word.value,context:context.value,source:source.value});
      if(result.status==='duplicate'){message.textContent=ui('Thẻ này đã có trong bộ Từ lưu khi lướt web.');return;}
      if(result.status==='full'){message.textContent=ui('Bộ thẻ hoặc thư viện đã đầy.');return;}
      snapshot('Lưu từ khi lướt web');if(!saveDb(result.next))throw Error('save failed');captureDraft=null;
      go('cards',result.deck.id);notify('Đã lưu từ vào kho.');
    }catch{message.textContent=ui('Không lưu được thẻ. Kiểm tra từ, nghĩa và dung lượng trình duyệt.');}
  });
  main.append(form);
}
function field(f,name,value,area=false,required=false){
  const l=node('label',name),input=node(area?'textarea':'input');input.value=value??'';input.required=required;input.maxLength=4000;if(area)input.rows=3;l.append(input);f.append(l);return input;
}
function editor(){
  const d=editDeck,c=editCard,f=node('form',undefined,'sheet flow');
  main.append(node('h1',c?(c.id?'Sửa thẻ':'Thêm thẻ'):d?'Chỉnh sửa bộ thẻ':'Tạo bộ thẻ'));
  let fields,title,topic,note;
  if(c){
    note=noteEditor(f,d,c);
    fields={};for(const [k,label] of Object.entries({front:'Mặt trước',back:'Mặt sau',context:'Câu ví dụ / ghi chú',alts:'Đáp án tương đương (ngăn bằng |)',source:'URL nguồn (https://...)',image:'URL ảnh (https://...)'}))fields[k]=field(f,label,c[k],['front','back','context'].includes(k),['front','back'].includes(k));
    note.setup(fields);fields.source.type=fields.image.type='url';
    if(c.suggestions?.length){
      f.append(node('small','Gợi ý từ kho Recall Desk. Chọn nghĩa phù hợp với câu gốc.'));
      for(const item of c.suggestions)f.append(button(item.front,()=>{fields.front.value=item.front;fields.front.focus();}));
    }
    const meaning=node('p',undefined,'muted');meaning.setAttribute('role','status');
    f.append(row(button('Tra từ trong kho',()=>{
      const query=fields.back.value.trim().toLowerCase();
      if(!query){meaning.textContent=ui('Nhập từ hoặc cụm tiếng Anh ở mặt sau trước.');return;}
      const matches=catalog.flatMap(p=>p.cards).filter(x=>x.back.toLowerCase()===query);
      meaning.textContent=matches.length?matches.slice(0,4).map(x=>x.front).join(' · '):ui('Không tìm thấy từ này trong kho có sẵn.');
      if(matches.length&&!fields.front.value.trim())fields.front.value=matches[0].front;
    })),meaning);
  }else{
    title=field(f,'Tên bộ thẻ',d?.title,false,true);title.maxLength=120;
    topic=field(f,'Chủ đề',d?.topic);topic.maxLength=100;
  }
  const save=node('button','Lưu','primary'),controls=row(save,button('Hủy',()=>go(c?'list':'cards')));
  if(d&&!c)controls.append(button('Xóa bộ',()=>{deleteId=d.id;$('delete-dialog').showModal();},'danger'));
  if(c?.id){const remove=button('Xóa thẻ',()=>{if(!window.confirm(ui('Xóa thẻ này và tiến độ của thẻ?')))return;snapshot('Xóa thẻ');d.cards=d.cards.filter(x=>x.id!==c.id);if(persist())undoStack.at(-1).removed=[c];go('list');},'danger');controls.append(remove);}
  const error=node('p',undefined,'bad');error.setAttribute('role','alert');f.append(error,controls);main.append(f);
  f.addEventListener('submit',e=>{
    e.preventDefault();try{
      if(c){
        const data=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]));
        if(!note.save(data))return;
        persist();go('list');
      }else{
        if(!d&&db.decks.length>=500)throw Error('Thư viện đã đủ 500 bộ.');
        snapshot(d?'Đổi tên bộ':'Tạo bộ thẻ');
        const newDeck=E.deck({title:title.value,topic:topic.value,cards:[]});
        if(d){d.title=newDeck.title;d.topic=newDeck.topic;}else db.decks.unshift(newDeck);
        persist();go(d?'cards':'list',d?.id??newDeck.id);
      }
    }catch(err){error.textContent=ui(err.message);}
  });
}
let excelReader;
function loadExcelReader(){
  if(window.readXlsxFile)return Promise.resolve(window.readXlsxFile);
  return excelReader??=new Promise((resolve,reject)=>{
    const script=node('script');
    script.src='./vendor/read-excel-file-5.8.8.js';
    script.onload=()=>resolve(window.readXlsxFile);
    script.onerror=()=>{script.remove();reject(Error('Không tải được trình đọc Excel.'));};
    document.head.append(script);
  }).catch(error=>{excelReader=null;throw error;});
}
function importer(){
  const d=current(), f=node('form',undefined,'import-panel flow');
  const hero=node('div',undefined,'import-hero');
  hero.append(button('← Về bộ thẻ',()=>go('cards'),'back-link'),node('h1','Nhập thẻ hàng loạt'),node('p',`Thêm vào ${d.title}. Mỗi hàng trong bảng sẽ thành một thẻ.`));
  if(ankiEnabled)hero.append(button('Có tệp Anki (.apkg)?',()=>go('anki',null)));
  main.append(hero);
  const layout=node('div',undefined,'import-grid');
  const guide=node('section',undefined,'import-guide flow');
  guide.append(node('h2','Thử với bảng mẫu'),node('p','Cột 1: gợi ý hoặc từ cần học. Cột 2: đáp án. Hai cột này bắt buộc.'));
  const templates=row();
  for(const [name,ext] of [['Tải mẫu Excel','xlsx'],['Tải mẫu CSV','csv']]){
    const a=node('a',name);a.href=`./mau-nhap-the.${ext}`;a.download='';templates.append(a);
    if(androidFiles)a.onclick=async event=>{
      event.preventDefault();
      try{
        const response=await fetch(a.href);
        if(!response.ok)throw Error();
        download(`mau-nhap-the.${ext}`,await response.blob(),ext==='csv'?'text/csv':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      }catch{notify('Không tải được tệp mẫu.');}
    };
  }
  guide.append(templates);
  const demo=node('dl',undefined,'sample-card');
  demo.append(node('dt','Mặt trước'),node('dd','giảm ùn tắc giao thông'),node('dt','Mặt sau'),node('dd','ease traffic congestion'));guide.append(demo);
  guide.append(node('p','Có thể thêm ví dụ, đáp án tương đương, URL nguồn và URL ảnh theo đúng thứ tự.','muted'));
  f.append(node('h2','Dán danh sách từ hoặc chọn tệp'),node('p','Hỗ trợ Excel, Google Sheets và văn bản xuất từ Quizlet hoặc Anki. Tệp được đọc ngay trên thiết bị.','muted'));
  const pickerLabel=node('label','Chọn tệp Excel hoặc văn bản');
  const picker=node('input');picker.type='file';picker.accept='.xlsx,.csv,.tsv,.txt';pickerLabel.append(picker);f.append(pickerLabel);
  const input=field(f,'Dữ liệu thẻ','',true,true);input.rows=7;input.maxLength=1_000_000;
  input.placeholder=ui('Dán hai cột đã sao chép từ Excel hoặc Google Sheets');
  const example=button('Điền thử 2 thẻ mẫu',()=>{
    input.value='giảm ùn tắc giao thông\tease traffic congestion\nmột bước ngoặt\ta turning point';
    sel.value='auto';input.dispatchEvent(new Event('input'));f.requestSubmit();
  });
  f.append(example);
  const label=node('label','Dấu phân cách'), sel=node('select');
  for(const [v,t] of [['auto','Tự nhận dạng Tab / CSV'],['\t','Tab'],[',','Dấu phẩy'],[';','Chấm phẩy'],['notes','Ghi chú: từ — nghĩa']]){const o=node('option',t);o.value=v;sel.append(o);}label.append(sel);f.append(label);
  const dupLabel=node('label',' Bỏ qua cặp mặt trước/mặt sau trùng');
  const dedupe=node('input');dedupe.type='checkbox';dedupe.checked=true;dupLabel.prepend(dedupe);f.append(dupLabel);
  const msg=node('p');msg.setAttribute('role','status');const preview=node('ol',undefined,'entries');
  const save=button('Thêm thẻ',()=>{snapshot('Nhập thẻ');d.cards.push(...parsed);persist();go('list');notify(`Đã thêm ${parsed.length} thẻ.`);},'primary');save.disabled=true;
  let parsed=[];
  const reset=()=>{parsed=[];save.disabled=true;preview.replaceChildren();msg.textContent='';};input.addEventListener('input',reset);sel.addEventListener('change',reset);
  dedupe.addEventListener('change',reset);
  let loadId=0;
  input.addEventListener('input',()=>{loadId++;});
  picker.addEventListener('change',async()=>{
    const file=picker.files[0], request=++loadId;picker.value='';if(!file)return;
    reset();msg.textContent=ui('Đang đọc tệp trên thiết bị…');
    try{
      if(file.size>2_000_000)throw Error('Tệp tối đa 2 MB.');
      const xlsx=/\.xlsx$/i.test(file.name);
       const raw=xlsx?(await (await loadExcelReader())(file,{sheet:1})).map(items=>{
        const r=items.slice();while(r.length&&r.at(-1)==null)r.pop();
        return r.map(s=>`"${String(s??'').replaceAll('"','""')}"`).join(',');
      }).filter(Boolean).join('\n'):await file.text();
      if(request!==loadId)return;
      if(raw.length>input.maxLength)throw Error('Nội dung tệp quá dài. Hãy chia thành nhiều tệp.');
      input.value=raw;sel.value=xlsx?',':/\.tsv$/i.test(file.name)?'\t':'auto';
      if(raw.trim())f.requestSubmit();else msg.textContent=ui('Không tìm thấy thẻ trong tệp.');
    }catch(err){if(request===loadId)msg.textContent=ui(`Không đọc được tệp: ${err.message}`);}
  });
  f.append(row(node('button','Xem trước'),save,button('Hủy',()=>go('cards'))),msg,preview);
  f.addEventListener('submit',e=>{e.preventDefault();reset();try{
    const all=sel.value==='notes'?E.parseNotes(input.value):E.parse(input.value,sel.value);
    parsed=dedupe.checked?E.skipDuplicates(d.cards,all):all;
    if(parsed.length+d.cards.length>5000)throw Error('Mỗi bộ tối đa 5.000 thẻ.');
    msg.textContent=ui(`${parsed.length} thẻ hợp lệ để nhập. Bỏ qua ${all.length-parsed.length} thẻ trùng.`);
    preview.append(...parsed.slice(0,5).map(x=>node('li',`${x.front} → ${x.back}`)));save.disabled=!parsed.length;
  }catch(err){msg.textContent=ui(err.message);}});
  layout.append(f,guide);main.append(layout);
}
$('search').addEventListener('input',()=>{mode='collection';selected=null;session=null;render();});
$('home').addEventListener('click',()=>{$('search').value='';go('home',null);});
$('ui-language').addEventListener('click',()=>{
  language=language==='vi'?'en':'vi';
  try{localStorage.setItem(languageKey,language);}catch{}
  translateShell();
  refreshPomodoroLanguage();
  setStudyFocus(studyRoot.classList.contains('study-focused'));
  if(db)render();
});
$('collection').addEventListener('click',()=>{$('search').value='';go('collection',null);});
$('new').addEventListener('click',()=>openEditor());
$('library-toggle').addEventListener('click',()=>setLibrary($('library-toggle').getAttribute('aria-expanded')!=='true'));
$('references').addEventListener('click',()=>go('references',null));
$('today').addEventListener('click',()=>go('today',null));
$('stats').addEventListener('click',()=>go('stats',null));
for(const [id,label] of [['browser','Duyệt thẻ'],['sync','Đồng bộ']]){
  const b=button(label,()=>go(id,null));b.textContent=ui(label);b.id=id;$('references').before(b);
}
translateShell();
const refreshPomodoroLanguage=mountPomodoro();
refreshPomodoroLanguage();
const focusStudy=$('focus-study');
const studyRoot=document.documentElement;
let nativeStudyFocus=false;
function setStudyFocus(active){
  studyRoot.classList.toggle('study-focused',active);
  focusStudy.setAttribute('aria-pressed',String(active));
  focusStudy.textContent=ui(active?'Thoát toàn màn hình':'Toàn màn hình');
}
function leaveStudyFocus(){
  setStudyFocus(false);
  nativeStudyFocus=false;
  if(document.fullscreenElement===studyRoot)document.exitFullscreen().catch(()=>{});
}
focusStudy.onclick=async()=>{
  $('pomodoro').open=false;
  if(studyRoot.classList.contains('study-focused')){leaveStudyFocus();return;}
  setStudyFocus(true);
  window.scrollTo(0,0);
  if(!androidFiles&&studyRoot.requestFullscreen){
    try{
      await studyRoot.requestFullscreen();
      if(!studyRoot.classList.contains('study-focused'))leaveStudyFocus();
      else nativeStudyFocus=true;
    }catch{}
  }
  if(studyRoot.classList.contains('study-focused'))($('flip')??main).focus({preventScroll:true});
};
document.addEventListener('fullscreenchange',()=>{
  if(nativeStudyFocus&&!document.fullscreenElement){nativeStudyFocus=false;setStudyFocus(false);}
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&studyRoot.classList.contains('study-focused')){
    leaveStudyFocus();focusStudy.focus({preventScroll:true});
  }
});
$('undo').addEventListener('click',undo);
$('anki').hidden=!ankiEnabled;
$('anki').addEventListener('click',()=>{$('search').value='';go('anki',null);});
$('backup').addEventListener('click',()=>{
  if(db.decks.some(d=>d.cards.some(c=>c.media?.length)))notify('Sao lưu JSON giữ thẻ và tiến độ, không kèm ảnh/âm thanh Anki. Hãy giữ tệp .apkg gốc.');
  download('recall-desk-backup.json',JSON.stringify(db,null,2));
});
$('restore').addEventListener('click',()=>$('file').click());
$('file').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
    if(f.size>50_000_000)throw Error('Tệp tối đa 50 MB.');
    const x=JSON.parse(await f.text());
    if(x?.kind==='recall-deck'){if(db.decks.length>=500)throw Error('Thư viện đã đủ 500 bộ.');const d=E.deck(x.deck);snapshot('Nhập bộ thẻ');db.decks.unshift(d);persist();go('cards',d.id);return;}
    const incoming=E.library(x);if(!window.confirm(ui('Thay thế thư viện và tiến độ trên trình duyệt này bằng bản sao lưu?')))return;
    snapshot('Khôi phục bản sao lưu');
    E.installCatalog(incoming,catalog);
    if(!saveDb(incoming))throw Error('Không lưu được vào trình duyệt. Hãy tải bản sao lưu.');
    warning='';go('cards',featured()?.id??db.decks[0]?.id??null);
  }catch(err){notify(err instanceof SyntaxError?'Tệp không phải JSON hợp lệ.':err.message);}
});
$('delete-dialog').addEventListener('close',()=>{
  const dialog=$('delete-dialog'),value=dialog.returnValue;dialog.returnValue='';
  if(value==='delete'){snapshot('Xóa bộ thẻ');const removed=db.decks.find(d=>d.id===deleteId);db.decks=db.decks.filter(d=>d.id!==deleteId);if(persist()&&removed)undoStack.at(-1).removed=removed.cards;go('cards',featured()?.id??db.decks[0]?.id??null);}deleteId=null;
});
const isTyping=t=>t instanceof HTMLElement&&(t.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(t.tagName));
document.addEventListener('keydown',e=>{
  if($('delete-dialog').open||e.isComposing||e.repeat)return;
  const typing=isTyping(e.target);
  if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==='z'){
    if(typing)return;
    e.preventDefault();undo();return;
  }
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented||typing)return;
  if(e.key.toLowerCase()==='u'&&undoStack.length){e.preventDefault();undo();return;}
  if(!session?.queue.length)return;
  const s=session;
  if($('flip')&&['s','f','b','e'].includes(e.key.toLowerCase())){e.preventDefault();cardAction(e.key.toLowerCase());return;}
  if($('flip')&&e.target===document.body&&[' ','Enter'].includes(e.key)){e.preventDefault();$('flip').click();return;}
  if(mode==='cards'){
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);return;}
    if((e.key===' '||e.key==='Enter')&&e.target===main){e.preventDefault();s.flip=!s.flip;render();$('flip')?.focus();return;}
  }else if(mode==='review'||mode==='mistakes'||mode==='today'){
    if((e.key===' '||e.key==='Enter')&&e.target===main&&!s.flip){e.preventDefault();s.flip=true;render();$('flip')?.focus();return;}
    if(s.flip&&['1','2','3','4'].includes(e.key)){e.preventDefault();gradeCurrent(Number(e.key)-1);return;}
  }else if(quizModes.includes(mode)){
    if(s.feedback){if((e.key==='Enter'||e.key===' ')&&e.target===main)$('continue')?.click();return;}
    if(/^[1-9]$/.test(e.key)){const b=main.querySelectorAll('.options button')[Number(e.key)-1];if(b&&!b.disabled)b.click();}
  }
});
function openCapture(){
  if(!location.hash.startsWith('#capture?'))return false;
  const draft=RecallCapture.parse(location.hash);
  history.replaceState(history.state,'',location.pathname+location.search);
  if(!draft){notify('Không nhận được từ hợp lệ từ tiện ích.');return false;}
  captureDraft=draft;go('capture',null);return true;
}
window.addEventListener('hashchange',openCapture);
bootstrapDb().then(()=>{syncUndo(); if(!openCapture())render();}).catch(()=>{
  if(!db){try{db={version:1,decks:seed.map(d=>E.deck(d))};E.installCatalog(db,catalog);}catch{}}
  try{syncUndo(); if(!openCapture())render();}catch{}
});
if(!androidFiles&&location.protocol!=='file:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
