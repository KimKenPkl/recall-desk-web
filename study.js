'use strict';

function studySettings(deck){
  const panel=node('details',undefined,'sheet study-settings');
  const limits=db.limits??{fresh:20,review:200};
  panel.append(node('summary',`Giới hạn mỗi ngày · ${limits.fresh} mới / ${limits.review} lượt ôn`));
  const form=node('form',undefined,'flow');
  const inputs=['Thẻ mới','Lượt ôn'].map((label,i)=>{
    const input=field(form,label,String(i?limits.review:limits.fresh),false,true);
    Object.assign(input,{type:'number',min:0,max:5000,step:1});
    return input;
  });
  form.append(node('small','Áp dụng cho cả thư viện. Đặt 0 để nghỉ. Thẻ quên 8 lần sẽ được treo và gắn nhãn leech.'),
    row(node('button','Lưu giới hạn','primary'),button('Ôn thêm 10 thẻ',()=>{
      const cards=deck?available(deck):db.decks.flatMap(available);
      const queue=E.learningPriority(cards).slice(0,10);
      if(!queue.length)return notify('Không có thẻ khả dụng.');
      mode=deck?'review':'today';session={queue,i:0,flip:false,reverse:false};
      clockCard=null;render();main.focus();notify('Lượt bổ sung có tính vào lịch FSRS, kể cả thẻ chưa đến hạn.');
    })));
  form.onsubmit=e=>{
    e.preventDefault();snapshot('Đổi giới hạn');
    db.limits={fresh:inputs[0].valueAsNumber,review:inputs[1].valueAsNumber};persist();go(mode);
  };
  panel.append(form);main.append(panel);
}

function printDeck(d){
  document.querySelector('#print-sheet')?.remove();
  const sheet=node('section',undefined,'print-sheet');sheet.id='print-sheet';
  sheet.append(node('h1',d.title),node('p',`${d.cards.length} thẻ · Recall Desk`));
  const table=node('table');const head=node('tr');head.append(node('th','#'),node('th','Mặt trước'),node('th','Mặt sau'));table.append(head);
  d.cards.forEach((c,i)=>{const tr=node('tr');tr.append(node('td',String(i+1)),node('td',c.front),node('td',c.back));table.append(tr);});
  sheet.append(table);document.body.append(sheet);document.body.classList.add('printing-deck');
  const cleanup=()=>{sheet.remove();document.body.classList.remove('printing-deck');};
  window.addEventListener('afterprint',cleanup,{once:true});
  if(androidFiles)androidFiles.printPage();
  else{window.print();setTimeout(cleanup,1000);}
}

function cardAction(key){
  const s=session,c=s.queue[s.i];
  if(key==='e')return openEditor(owner(c),c);
  snapshot({f:'Đánh dấu',s:'Treo thẻ',b:'Ẩn đến mai'}[key],c);
  if(key==='f')c.star=!c.star;
  else{
    if(key==='s')c.suspended=true;else c.buried=E.midnight(1);
    s.queue.splice(s.i,1);s.flip=false;
    if(mode==='cards')s.i=Math.max(0,Math.min(s.i,s.queue.length-1));
    notify(key==='s'?'Đã treo. Mở lại trong Duyệt thẻ → is:suspended.':'Thẻ sẽ trở lại vào ngày mai.');
  }
  persist();render();($('flip')??main).focus();
}

function noteEditor(form,d,c){
  const label=node('label','Mẫu ghi chú'),type=node('select');
  for(const [value,name] of [['basic','Một chiều'],['pair','Hai chiều'],['cloze','Cloze · điền khuyết']])type.add(new Option(name,value));
  type.value=c.template||'basic';type.disabled=!!c.id;
  label.append(type);form.append(label);
  const tags=field(form,'Nhãn (cách nhau bằng dấu cách)',c.tags?.join(' '));
  const help=node('small','Cloze: nhập ở mặt trước, ví dụ “{{c1::Water::Chất}} boils at {{c2::100}} °C”. Mỗi số tạo một thẻ. Các chỗ cùng số trả lời cách nhau bằng “ / ”.');
  form.append(help);
  return {
    setup(fields){
      if(c.template==='cloze')fields.front.value=c.raw;
      type.onchange=()=>{
        const cloze=type.value==='cloze';
        fields.back.required=!cloze;fields.back.parentElement.hidden=cloze;help.hidden=!cloze;
      };
      type.onchange();
    },
    save(data){
      const raw=data.front.trim(),template=type.value;
      const parts=E.noteCards(template,raw,data.back.trim());
      const linked=c.noteId?d.cards.filter(x=>x.noteId===c.noteId):c.id?[c]:[];
      if(d.cards.length-linked.length+parts.length>5000)throw Error('Bộ tối đa 5.000 thẻ.');
      const noteId=c.noteId||E.card().id;
      const cards=parts.map((part,i)=>{
        const group=part.group||String(c.template==='pair'&&c.group==='1'?1-i:i);
        const old=linked.find(x=>(x.group||'0')===group);
        const card=E.deck({title:'x',cards:[{...old,...data,...part,tags:E.tags(tags.value),
          ...(c.id&&!c.template?{}:{template,noteId,group,raw:template==='cloze'?raw:''})}]},true).cards[0];
        if((data.source&&!card.source)||(data.image&&!card.image))throw Error('Chỉ hỗ trợ đường dẫn http hoặc https.');
        if(old&&(old.front!==card.front||old.back!==card.back)){
          Object.assign(card,{due:0,interval:0,seen:0,miss:0,memory:null});
          delete card.practice;
        }
        return card;
      });
      if(linked.length>1&&!confirm(ui(`Cập nhật cả ghi chú (${linked.length} thẻ → ${cards.length} thẻ)?`)))return false;
      snapshot(c.id?'Sửa ghi chú':'Thêm ghi chú');
      const at=linked.length?d.cards.indexOf(linked[0]):d.cards.length;
      d.cards=d.cards.filter(x=>!linked.includes(x));
      d.cards.splice(at,0,...cards);
      return true;
    }
  };
}

function searchCards(rows,query){
  const now=Date.now();
  const filters=query.toLowerCase().trim().split(/\s+/).filter(Boolean).map(term=>{
    const negative=term.startsWith('-');
    if(negative)term=term.slice(1);
    const rated=/^rated:(\d+)(?::([1-4]))?$/.exec(term);
    let match;
    if(rated){
      const start=E.midnight(1-Number(rated[1]),now);
      const ids=new Set((db.reviews??[]).filter(([t,r])=>t>=start&&t<=now&&(!rated[2]||r+1===+rated[2])).map(r=>JSON.stringify([r[2],r[3]])));
      match=({c,d})=>ids.has(JSON.stringify([d.id,c.id]));
    }else if(term.startsWith('tag:'))match=({c})=>c.tags?.includes(term.slice(4));
    else if(term.startsWith('is:'))match=({c})=>({
      due:c.seen&&c.due<=now&&E.active(c),new:!c.seen,suspended:c.suspended,buried:c.buried>now,starred:c.star
    })[term.slice(3)];
    else match=({c,d})=>[c.front,c.back,c.context,c.passage,c.ipa,d.title,...(c.tags??[])].join(' ').toLowerCase().includes(term);
    return item=>Boolean(match(item))!==negative;
  });
  return rows.filter(item=>filters.every(test=>test(item)));
}

function browse(deck){
  if(deck)main.append(row(button('Thêm thẻ',()=>openEditor(deck,{}),'primary'),button('Tạo từ đoạn đọc',()=>go('extract')),
    button('Xuất CSV',()=>download(filename(deck.title)+'.csv','\uFEFF'+E.toCSV(deck.cards),'text/csv;charset=utf-8')),
    button('Xuất TSV',()=>download(filename(deck.title)+'.tsv',E.toTSV(deck.cards),'text/tab-separated-values;charset=utf-8')),button('Xuất .apkg',e=>exportPackage(deck,e.currentTarget)),button('In bộ thẻ',()=>printDeck(deck)),
    button('Chia sẻ tệp bộ thẻ',()=>download(filename(deck.title)+'.json',JSON.stringify({kind:'recall-deck',deck:E.publicDeck(deck)},null,2)))));
  else main.append(node('h1','Duyệt thẻ'));
  const rows=(deck?[deck]:db.decks).flatMap(d=>d.cards.map(c=>({d,c})));
  const box=node('search',undefined,'sheet flow');
  const query=field(box,'Tìm nội dung, bộ thẻ hoặc nhãn','');query.type='search';
  const examples=['is:due','is:new','is:suspended','is:buried','tag:leech','rated:7'];
  box.append(row(...examples.map(t=>button(t,()=>{query.value=t;filter();}))),
    node('small','Kết hợp: tag:ielts -is:suspended rated:7:1 (đã chấm Quên trong 7 ngày).'));
  const batch=node('div',undefined,'flow'),status=node('p'),list=node('ul',undefined,'entries'),pager=row();
  status.setAttribute('role','status');
  const selectedCards=new Set();
  let results,page=0;
  const labels=field(batch,'Nhãn cho các thẻ đã chọn','');
  function apply(action){
    const items=results.filter(({c})=>selectedCards.has(c));
    if(!items.length)return notify('Chọn thẻ trước.');
    const tags=E.tags(labels.value);
    if(['Thêm nhãn','Gỡ nhãn'].includes(action)&&!tags.length)return notify('Nhập nhãn trước.');
    let find,replace;
    if(action==='Tìm và thay'){
      find=prompt(ui('Tìm trong cả hai mặt (phân biệt hoa thường):'));if(!find)return;
      replace=prompt(ui('Thay bằng:'));if(replace===null)return;
      if(items.some(({c})=>c.template==='pair'||c.template==='cloze'))return notify('Hãy sửa ghi chú liên kết bằng nút Sửa thẻ.');
      if(items.some(({c})=>[c.front,c.back].some(v=>{const s=v.replaceAll(find,()=>replace).trim();return !s||s.length>4000;})))return notify('Mỗi mặt cần từ 1 đến 4.000 ký tự.');
    }
    if(['Xóa','Tìm và thay'].includes(action)&&!confirm(ui(`${action} trên ${items.length} thẻ đã chọn?`)))return;
    snapshot(`${action} · ${items.length} thẻ`);
    if(action==='Xóa'){
      undoStack.at(-1).removed=items.map(({c})=>c);
      for(const d of new Set(items.map(x=>x.d)))d.cards=d.cards.filter(c=>!selectedCards.has(c));
    }else for(const {c} of items){
      if(action==='Treo')c.suspended=true;
      if(action==='Ẩn đến mai')c.buried=E.midnight(1);
      if(action==='Mở lại'){delete c.suspended;delete c.buried;}
      if(action==='Thêm nhãn')c.tags=E.tags([...(c.tags??[]),...tags]);
      if(action==='Gỡ nhãn')c.tags=(c.tags??[]).filter(t=>!tags.includes(t));
      if(action==='Tìm và thay')for(const k of ['front','back'])c[k]=c[k].replaceAll(find,()=>replace).trim();
    }
    persist();render();notify(`${action}: ${items.length} thẻ.`);
  }
  batch.append(row(...['Thêm nhãn','Gỡ nhãn','Treo','Ẩn đến mai','Mở lại','Tìm và thay','Xóa'].map(t=>button(t,()=>apply(t),t==='Xóa'?'danger':''))));
  function count(){
    batch.hidden=!selectedCards.size;
    status.textContent=ui(`${results.length} kết quả · Đã chọn ${selectedCards.size}`);
  }
  function draw(){
    count();list.replaceChildren();pager.replaceChildren();
    for(const {c,d} of results.slice(page*40,page*40+40)){
      const li=node('li'),label=node('label'),check=node('input');check.type='checkbox';check.checked=selectedCards.has(c);
      check.onchange=()=>{if(check.checked)selectedCards.add(c);else selectedCards.delete(c);count();};
      label.append(check,node('strong',c.front));
      li.append(label,node('p',c.back),node('small',[d.title,c.suspended?'Đang treo':'',c.buried>Date.now()?'Ẩn đến mai':'',...(c.tags??[]).map(t=>'#'+t)].filter(Boolean).join(' · ')));
      showMedia(c,li);li.append(button('Sửa thẻ',()=>openEditor(d,c)));list.append(li);
    }
    if(page)pager.append(button('Trang trước',()=>{page--;draw();query.focus();}));
    if(results.length>40)pager.append(node('span',`${page+1} / ${Math.ceil(results.length/40)}`));
    if((page+1)*40<results.length)pager.append(button('Trang sau',()=>{page++;draw();query.focus();}));
  }
  function filter(){results=searchCards(rows,query.value);page=0;selectedCards.clear();draw();}
  query.oninput=filter;
  box.append(row(button('Chọn mọi kết quả',()=>{results.forEach(({c})=>selectedCards.add(c));draw();}),button('Bỏ chọn',()=>{selectedCards.clear();draw();}),status),batch);
  main.append(box,list,pager);filter();
}
