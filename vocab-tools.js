'use strict';

let ocrLoader;
function loadOcr(){
  if(window.Tesseract)return Promise.resolve();
  return ocrLoader??=new Promise((resolve,reject)=>{
    const script=node('script');
    script.src='./vendor/tesseract.min.js';
    script.onload=resolve;
    script.onerror=()=>{script.remove();reject(Error('Không tải được công cụ quét ảnh.'));};
    document.head.append(script);
  }).catch(error=>{ocrLoader=null;throw error;});
}

function imageReader(host,passage){
  const input=field(host,'Ảnh đoạn đọc tiếng Anh','');
  input.type='file';input.accept='image/jpeg,image/png,image/webp';
  const status=node('p');status.setAttribute('role','status');
  const scan=button('Quét ảnh lấy chữ',async()=>{
    const file=input.files[0];
    if(!file){input.focus();return;}
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024){
      status.textContent=ui('Chọn ảnh JPG, PNG hoặc WebP tối đa 12 MB.');return;
    }
    scan.disabled=true;
    status.textContent=ui('Đang tải bộ nhận dạng tiếng Anh…');
    let worker;
    try{
      await loadOcr();
      if(!host.isConnected)return;
      worker=await Tesseract.createWorker('eng',1,{
        workerPath:'./vendor/worker.min.js',workerBlobURL:false,
        corePath:'./vendor/tesseract-core-lstm.wasm.js',
        langPath:new URL('./vendor/',location.href).href,
        logger:({status:phase,progress})=>{
          if(phase==='recognizing text'&&host.isConnected)status.textContent=`${ui('Đang nhận dạng chữ…')} ${Math.round(progress*100)}%`;
        }
      });
      if(!host.isConnected)return;
      const {data:{text}}=await worker.recognize(file);
      if(!host.isConnected)return;
      const result=text.trim().replace(/([^\n])\n(?=[^\n])/g,'$1 ').slice(0,passage.maxLength);
      if(!result){status.textContent=ui('Không tìm thấy chữ. Thử ảnh sáng và rõ hơn.');return;}
      passage.value=[passage.value.trim(),result].filter(Boolean).join('\n\n').slice(0,passage.maxLength);
      status.textContent=ui('Đã đọc ảnh. Kiểm tra văn bản rồi bôi đen cụm muốn lưu.');
      passage.focus();
    }catch{
      if(host.isConnected)status.textContent=ui('Không đọc được ảnh. Trên web, lần quét đầu cần mạng để tải bộ nhận dạng.');
    }finally{
      if(worker)await worker.terminate().catch(()=>{});
      scan.disabled=false;
    }
  });
  host.append(scan,status);
}

function meaningSuggestions(draft){
  const words=s=>new Set(s.toLowerCase().match(/[a-z]{3,}/g)??[]);
  const context=words(draft.context);
  const matches=catalog.flatMap(d=>d.cards)
    .filter(c=>c.back.trim().toLowerCase()===draft.back.toLowerCase())
    .map(c=>({c,score:[...words(c.context||'')].filter(w=>context.has(w)).length}))
    .sort((a,b)=>b.score-a.score);
  const seen=new Set();
  return matches.map(({c})=>c).filter(c=>{
    if(seen.has(c.front))return false;
    seen.add(c.front);return true;
  }).slice(0,5);
}

function sentenceExercise(card){
  const form=node('form',undefined,'sheet flow practice');
  const heading=node('h2','Luyện đặt câu');form.append(heading);
  form.append(node('p',card.back));
  if(card.front)form.append(node('p',card.front,'muted'));
  const input=field(form,'Câu tiếng Anh của bạn','',true,true);
  input.maxLength=600;
  const status=node('p');status.setAttribute('role','status');
  const example=node('details');
  example.append(node('summary','Gợi ý và câu mẫu'));
  if(card.context)example.append(node('p',card.context),button('Nghe câu mẫu',()=>speech(card.context)));
  else example.append(node('p','Thẻ này chưa có câu mẫu. Hãy thử một tình huống thực tế.'));
  form.append(node('small','Kiểm tra cụm từ có xuất hiện trong câu. Đây không phải công cụ chấm ngữ pháp.'),
    row(node('button','Kiểm tra câu','primary'),button('Quay lại thẻ',()=>{render();$('flip')?.focus();})),status,example);
  form.onsubmit=event=>{
    event.preventDefault();
    const tokens=s=>s.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu)??[];
    const answer=tokens(input.value);
    const phrase=tokens(card.back);
    const present=phrase.length&&answer.some((_,i)=>phrase.every((word,j)=>answer[i+j]===word));
    const good=present&&answer.length>phrase.length+1;
    status.textContent=ui(good?'Đã có cụm từ trong một câu dài hơn. Hãy đối chiếu cách dùng với câu mẫu.':
      'Hãy viết một câu đầy đủ và dùng đúng cụm từ trên thẻ.');
    status.className=good?'good':'bad';
  };
  main.replaceChildren(form);input.focus();
}
