'use strict';

let practiceTimer;
const levels=['Chưa học','Cần ôn lại','Đang học','Đã vững'];
function recordPractice(card,hit){
  card.practice=[...(card.practice??[]),Number(hit)].slice(-10);
}
function levelOf(c){
  const a=c.practice;
  if(!a?.length)return c.seen?2:0;
  if(!a.at(-1))return 1;
  return a.length>=3&&a.slice(-3).every(Boolean)?3:2;
}
function selectPractice(host,label,items){
  const wrap=node('label',label),select=node('select');
  for(const [key,name] of items)select.add(new Option(name,key));
  wrap.append(select);host.append(wrap);return select;
}
function practicePage(d){
  const exam=mode==='exam',form=node('form',undefined,'sheet flow practice');
  main.append(form);
  const counts=levels.map((_,i)=>d.cards.filter(c=>levelOf(c)===i).length);
  form.append(node('h2',exam?'Thi thử theo bộ thẻ':'Tiến độ theo thẻ'),
    node('p',levels.map((label,i)=>`${label}: ${counts[i]}`).join(' · ')));
  if(!d.cards.length){form.append(node('p','Chưa có thẻ đang hoạt động.'));return;}
  progress(form,counts[3],d.cards.length,'Đã vững');
  form.append(node('small','Đã vững khi đúng 3 lần liên tiếp. Tính cả ôn, Learn, Test, nghe chép, điền cụm và ghép cặp từ v23. Luyện ở đây không đổi hạn FSRS.'));
  const group=selectPractice(form,'Nhóm thẻ',[['all','Tất cả'],['weak','Chưa vững'],['star','Đã đánh dấu'],...levels.map((x,i)=>[i,x])]);
  const passages=[...new Set(d.cards.map(c=>c.passage).filter(Boolean))];
  const passage=passages.length?selectPractice(form,'Bài đọc',[['','Tất cả bài đọc'],...passages.map(p=>[p,p])]):null;
  const query=field(form,'Lọc thêm (ví dụ: tag:ielts hoặc is:due)','');
  const count=field(form,'Số câu tối đa',Math.min(20,d.cards.length),false,true);
  Object.assign(count,{type:'number',min:1,max:100});
  const type=selectPractice(form,'Cách luyện',[
    ...(exam?[]:[['adaptive','Thích ứng: nhận biết rồi tự viết']]),
    ['mix','Xen kẽ trắc nghiệm, đúng/sai và viết'],['choice','Trắc nghiệm'],['write','Tự viết'],['tf','Đúng / Sai']]);
  const direction=selectPractice(form,'Chiều hỏi',[['normal','Mặt trước → mặt sau (Việt → Anh với Cambridge)'],['reverse','Mặt sau → mặt trước'],['both','Luân phiên hai chiều']]);
  const grading=selectPractice(form,'Chấm câu viết',[['standard','Theo đáp án và từ thay thế'],['flex','Linh hoạt: bỏ mạo từ tiếng Anh đầu cụm, dấu câu cuối và khác biệt gạch nối'],['strict','Chính xác từng ký tự']]);
  let minutes;
  if(exam){
    minutes=field(form,'Thời gian (phút, 0 = không giới hạn)',15,false,true);
    Object.assign(minutes,{type:'number',min:0,max:180});
  }
  const status=node('p');status.setAttribute('role','status');
  form.append(status,node('button',exam?'Bắt đầu thi':'Bắt đầu lộ trình','primary'));
  function filtered(){
    const cards=d.cards.filter(c=>(!passage?.value||passage.value===c.passage)&&
      (group.value==='all'||(group.value==='star'?c.star:group.value==='weak'?levelOf(c)<3:levelOf(c)===+group.value)));
    return searchCards(cards.map(c=>({c,d})),query.value).map(x=>x.c);
  }
  function update(){status.textContent=ui(`${filtered().length} thẻ phù hợp. Nếu thiếu lựa chọn, câu hỏi chuyển sang tự viết.`);}
  form.onchange=update;update();
  form.onsubmit=e=>{
    e.preventDefault();
    const cards=E.shuffle(filtered());
    if(!cards.length){status.textContent=ui('Không tìm thấy thẻ. Hãy đổi nhóm hoặc bộ lọc.');group.focus();return;}
    if(type.value==='adaptive'){
      const priority=[1,0,2,3];
      cards.sort((a,b)=>priority[levelOf(a)]-priority[levelOf(b)]);
    }
    runPractice(cards.slice(0,+count.value),d.cards,{exam,type:type.value,direction:direction.value,grading:grading.value,minutes:Number(minutes?.value||0)});
  };
}

function checkWritten(value,c,grading){
  if(!value.trim())return false;
  if(grading==='standard')return E.correct(value,c);
  const answers=[c.back,...(c.alts||'').split('|')];
  if(grading==='strict')return answers.includes(value);
  const clean=s=>s.normalize('NFKC').toLowerCase().trim().replace(/[‘’]/g,"'")
    .replace(/(\p{L})[-‐‑](?=\p{L})/gu,'$1 ').replace(/\s+/g,' ').replace(/[.?!,;]+$/,'').replace(/^(a|an|the) /,'');
  return !!clean(value)&&answers.some(x=>clean(value)===clean(x));
}
function runPractice(cards,pool,config){
  clearInterval(practiceTimer);
  main.replaceChildren();
  const {exam,type,direction,grading,minutes}=config;
  const form=node('form',undefined,'sheet flow practice'),title=node('h2',exam?'Thi thử':'Luyện theo lộ trình');
  main.append(form);form.append(title);
  const timer=node('strong',undefined,'timer'),body=node('div',undefined,'flow'),actions=row();
  form.append(timer,body,actions);
  const reverse=c=>({...c,front:c.back,back:c.front,alts:''});
  const reversed=direction==='normal'?[]:pool.map(reverse);
  const questions=cards.map((card,i)=>{
    const flip=card.template!=='cloze'&&(direction==='reverse'||direction==='both'&&i%2===1);
    const c=flip?reverse(card):card;
    let kind=type==='mix'?['choice','tf','write'][i%3]:type==='adaptive'?(levelOf(card)<2?'choice':'write'):type;
    const choices=kind==='write'?[]:E.options(c,(flip?reversed:pool).filter(x=>x.front!==c.front));
    if(!choices.length)kind='write';
    const proposal=kind==='tf'?(Math.random()<.5?c.back:choices.find(x=>x!==c.back)):null;
    return {card,c,kind,choices,proposal,value:''};
  });
  let index=0,finished=false;
  const deadline=Date.now()+minutes*60000;
  function judge(q){
    if(q.kind==='tf')return q.value===(q.proposal===q.c.back?'Đúng':'Sai');
    return q.kind==='choice'?q.value===q.c.back:checkWritten(q.value,q.c,grading);
  }
  function save(q){
    if(q.marked)return;
    q.hit=judge(q);q.marked=true;
    if(pool.includes(q.card)&&current()?.cards.includes(q.card))recordPractice(q.card,q.hit);
  }
  function feedback(q){
    const block=node('div',undefined,'flow');
    block.append(node('strong',q.hit?'Đúng':q.value?'Chưa đúng':'Bỏ trống',q.hit?'good':'bad'),
      node('p',`Bạn chọn: ${q.value||'—'} · Đáp án: ${q.c.back}`));
    if(q.c.context)block.append(node('p',q.c.context));
    if(q.c.alts)block.append(node('small',`Cũng chấp nhận: ${q.c.alts.split('|').join(' / ')}`));
    if(q.kind==='write'&&!q.hit&&q.value.trim()){
      block.append(button('Tự xác nhận đúng',()=>{
        q.hit=true;
        if(current()?.cards.includes(q.card)){q.card.practice[q.card.practice.length-1]=1;persist();}
        if(finished)results();else draw();
      }));
    }
    return block;
  }
  function results(){
    const wrong=questions.filter(q=>!q.hit);
    title.textContent=ui(`Kết quả: ${questions.length-wrong.length}/${questions.length}`);
    body.replaceChildren();actions.replaceChildren();
    for(const [i,q] of questions.entries()){
      const item=node('details');
      item.open=!q.hit;
      item.append(node('summary',`${i+1}. ${q.c.front} · ${q.hit?'Đúng':'Cần ôn'}`));
      if(q.proposal)item.append(node('p',`Cặp đề xuất: ${q.proposal}`));
      item.append(feedback(q));body.append(item);
    }
    if(wrong.length)actions.append(button('Luyện lại câu sai',()=>runPractice(wrong.map(q=>q.card),pool,{...config,exam:false,type:'write',minutes:0}),'primary'));
    actions.append(button('Về bộ thẻ',()=>go('cards')));
    title.tabIndex=-1;title.focus();
  }
  function finish(){
    if(finished||!form.isConnected)return;
    finished=true;clearInterval(practiceTimer);
    questions.forEach(save);persist();results();
  }
  function draw(){
    const q=questions[index],box=node('fieldset');
    body.replaceChildren(box);actions.replaceChildren();
    box.append(node('legend',`${index+1}/${questions.length} · ${q.c.front}`));
    if(q.marked){
      const result=feedback(q);
      result.tabIndex=-1;
      box.append(result);
      actions.append(node('button',index+1===questions.length?'Xem kết quả':'Câu tiếp theo','primary'));
      result.focus();return;
    }
    if(q.kind==='write'){
      const input=field(box,'Câu trả lời',q.value);
      input.autocomplete='off';input.spellcheck=false;input.oninput=()=>q.value=input.value;
    }else{
      if(q.proposal)box.append(node('p',`Cặp đề xuất: ${q.proposal}`));
      for(const value of q.proposal?['Đúng','Sai']:q.choices){
        if(!exam){
          box.append(button(value,()=>{
            if(q.marked||finished||questions[index]!==q)return;
            q.value=value;
            form.requestSubmit();
          },'pick'));
          continue;
        }
        const label=node('label',undefined,'pick'),input=node('input');
        input.type='radio';input.name='answer';input.checked=q.value===value;
        input.onchange=()=>q.value=value;label.append(input,node('span',value));box.append(label);
      }
    }
    if(exam||q.kind==='write'){
      actions.append(node('button',exam?(index+1===questions.length?'Nộp bài':'Câu tiếp theo'):'Kiểm tra','primary'));
    }
    if(exam&&index)actions.append(button('Câu trước',()=>{index--;draw();}));
    actions.append(button('Dừng luyện',()=>{if(confirm(ui('Rời lượt luyện này?')))go('cards');}));
    const target=box.querySelector('input')??box;
    if(target===box)box.tabIndex=-1;
    target.focus();
  }
  form.onsubmit=e=>{
    e.preventDefault();
    if(finished)return;
    if(minutes&&Date.now()>=deadline)return finish();
    const q=questions[index];
    if(!exam&&!q.marked){
      if(q.kind!=='write'&&!q.value)return;
      save(q);persist();draw();return;
    }
    if(index+1===questions.length){
      const blank=questions.filter(x=>!x.value.trim()).length;
      if(exam&&blank&&!confirm(ui(`Còn ${blank} câu trống. Nộp bài?`)))return;
      finish();
    }else{index++;draw();}
  };
  if(minutes){
    const tick=()=>{
      const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));
      timer.textContent=ui(left?`Còn ${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`:'Hết giờ');
      if(!left)finish();
    };
    practiceTimer=setInterval(tick,500);tick();
  }
  draw();
}

function studyGuide(d){
  const form=node('form',undefined,'sheet flow practice'),output=node('section',undefined,'sheet flow practice');
  form.append(node('h2','Tạo đề cương từ ghi chú'),node('p','Mỗi dòng: thuật ngữ — nghĩa, hoặc thuật ngữ: nghĩa. Dùng # để đặt tên mục. Có thể dán văn bản từ PDF.'));
  const notes=field(form,'Ghi chú','',true);notes.maxLength=50000;notes.rows=7;
  const error=node('p',undefined,'bad');error.setAttribute('role','status');
  form.append(error,row(node('button','Tạo đề cương','primary'),button('Dùng bộ hiện tại',()=>show(d.cards,false))));
  main.append(form,output);output.hidden=true;
  notes.oninput=()=>{error.textContent='';output.hidden=true;output.replaceChildren();};
  form.onsubmit=e=>{
    e.preventDefault();
    const cards=[];let passage='';
    for(const [i,line] of notes.value.split(/\r?\n/).entries()){
      if(!line.trim())continue;
      if(line.trim().startsWith('#')){passage=line.trim().replace(/^#+\s*/,'').slice(0,160);continue;}
      const pair=line.trim().replace(/^[-*]\s+/,'').match(/^(.+?)(?:\s+[—–-]\s+|:\s+|\t+)(.+)$/);
      if(!pair||pair[1].length>4000||pair[2].length>4000||cards.length>=5000){
        error.textContent=ui(`Dòng ${i+1}: cần thuật ngữ — nghĩa, tối đa 4.000 ký tự mỗi mặt và 5.000 thẻ.`);notes.focus();return;
      }
      cards.push(E.card({back:pair[1],front:pair[2],passage}));
    }
    show(cards,true);
  };
  function show(cards,draft){
    output.replaceChildren();error.textContent='';
    if(!cards.length){error.textContent=ui('Cần ít nhất một cặp thuật ngữ và nghĩa.');return;}
    output.hidden=false;
    const groups=new Map();
    for(const c of cards){
      const name=c.passage||d.title;
      if(!groups.has(name))groups.set(name,[]);
      groups.get(name).push(c);
    }
    output.append(node('h2',`${groups.size} mục · ${cards.length} thẻ`));
    const start=items=>runPractice(E.shuffle(items).slice(0,20),cards,{exam:true,type:'mix',direction:'normal',grading:'standard',minutes:0});
    output.append(button('Thi thử tối đa 20 câu',()=>start(cards),'primary'));
    if(draft){
      const title=field(output,'Tên bộ mới','Ghi chú của tôi');title.maxLength=120;
      output.append(button('Lưu thành bộ mới',()=>{
        if(!title.value.trim()){title.focus();notify('Nhập tên bộ thẻ.');return;}
        if(db.decks.length>=500)return notify('Thư viện đã đủ 500 bộ.');
        const deck=E.deck({title:title.value,cards});
        snapshot('Tạo bộ từ đề cương');db.decks.unshift(deck);persist();go('cards',deck.id);
      }),node('small','Lưu trước khi thi nếu muốn giữ ghi chú và theo dõi tiến độ.'));
    }
    for(const [name,items] of groups){
      const part=node('details');part.open=groups.size===1;
      part.append(node('summary',`${name} (${items.length})`),button('Thi riêng mục này',()=>start(items)));
      for(const c of items){
        const entry=node('details');entry.append(node('summary',c.back),node('p',c.front));part.append(entry);
      }
      output.append(part);
    }
  }
}
