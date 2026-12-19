(function(root){
  'use strict';
  const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=uiTextTags.has(tag)?ui(text):text;return e;};
  function render(host,{save,leave}){
    const section=el('section');section.className='sheet flow';
    const label=el('label','Tệp Anki (.apkg)');const picker=el('input');
    picker.id='anki-file';picker.type='file';picker.accept='.apkg';label.htmlFor=picker.id;
    const hint=el('p','Tệp được đọc ngay trên thiết bị. Bộ thẻ mới giữ ảnh và âm thanh tương thích, nhưng không chuyển lịch ôn hay giao diện thẻ Anki. Hãy giữ tệp gốc để nhập lại trên thiết bị khác.');
    hint.id='anki-file-help';picker.setAttribute('aria-describedby',hint.id);
    const status=el('p');status.setAttribute('role','status');
    const progress=el('progress');progress.setAttribute('aria-label',ui('Tiến độ lưu tệp media'));progress.hidden=true;
    const preview=el('ol');preview.className='entries';preview.hidden=true;
    const confirm=el('button','Nhập và học ngay');confirm.type='button';confirm.className='primary';confirm.disabled=true;
    const cancel=el('button','Quay lại thư viện');cancel.type='button';cancel.addEventListener('click',leave);
    const actions=el('div');actions.className='actions';actions.append(confirm,cancel);
    section.append(hint,label,picker,status,progress,preview,actions);host.append(el('h1','Nhập bộ thẻ Anki'),section);
    let worker, pending, title, namespace, phase='', committed=false;
    const written=new Set(), allowed=new Set();
    function stop(){
      worker?.terminate();worker=null;
      if(!committed&&written.size)void RecallAnkiMedia.remove([...written]).catch(()=>{});
      written.clear();allowed.clear();
    }
    function fail(message){
      phase='';stop();pending=null;preview.hidden=true;progress.hidden=true;preview.replaceChildren();picker.disabled=false;confirm.disabled=true;
      status.textContent=ui(message);
    }
    picker.addEventListener('change',()=>{
      const file=picker.files[0];picker.value='';if(!file)return;
      stop();confirm.disabled=true;preview.hidden=true;preview.replaceChildren();pending=null;
      if(!/\.apkg$/i.test(file.name)){fail('Hãy chọn tệp có đuôi .apkg.');return;}
      title=file.name.replace(/\.apkg$/i,'').replace(/[_-]+/g,' ').trim()||'Bộ Anki';
      namespace=crypto.randomUUID?.()??`${Date.now()}-${Math.random().toString(36).slice(2)}`;
      phase='read';status.textContent=ui('Đang đọc gói Anki…');
      try{worker=new Worker('./anki-worker.js?v=1');}catch{fail('Không mở được trình đọc Anki. Hãy dùng Recall Desk qua HTTPS.');return;}
      const active=worker;
      worker.onerror=()=>{if(worker===active)fail('Không đọc được gói Anki. Hãy tải lại trang và thử lại.');};
      worker.onmessage=async({data:m})=>{
        if(worker!==active)return;
        if(m.type==='progress'){status.textContent=ui(m.message);return;}
        if(m.type==='error'){fail(m.message);return;}
        if(m.type==='preview'&&phase==='read'){
          pending=m.cards;const tally={image:new Set(),audio:new Set()};
          for(const c of pending)for(const a of c.media??[]){allowed.add(a.key);tally[a.kind]?.add(a.key);}
          status.textContent=ui(`${pending.length} thẻ · ${tally.image.size} ảnh · ${tally.audio.size} tệp âm thanh${m.skipped?` · ${m.skipped} ghi chú bị bỏ qua`:''}${m.missing?` · ${m.missing} tệp media thiếu hoặc không hỗ trợ`:''}.`);
          preview.replaceChildren(...pending.slice(0,5).map(c=>el('li',`${c.back} — ${c.front}`)));
          preview.hidden=!pending.length;confirm.disabled=!pending.length;return;
        }
        if(m.type==='asset'&&phase==='save'){
          if(!allowed.has(m.key)||!(m.blob instanceof Blob)||!m.blob.size){fail('Gói Anki chứa dữ liệu media không hợp lệ.');return;}
          const key=`${namespace}/${m.key}`;
          written.add(key);
          try{await RecallAnkiMedia.put(key,m.blob);}
          catch{if(worker===active)fail('Không lưu được ảnh hoặc âm thanh. Hãy kiểm tra dung lượng trống của trình duyệt.');return;}
          if(worker===active){progress.value=written.size;worker.postMessage({type:'ack'});}
          else void RecallAnkiMedia.remove([key]).catch(()=>{});
          return;
        }
        if(m.type==='done'&&phase==='save'){
          if(allowed.size!==written.size){fail('Chưa lưu đủ tệp media. Hãy thử nhập lại gói Anki.');return;}
          const cards=pending.map(c=>({...c,media:(c.media??[]).map(a=>({...a,key:`${namespace}/${a.key}`}))}));
          try{
            const enter=save({title,topic:'Nhập từ Anki',cards});
            committed=true;stop();enter();
          }catch(error){fail(error.message);}
        }
      };
      worker.postMessage(file);
    });
    confirm.addEventListener('click',()=>{
      if(!worker||!pending?.length||phase!=='read')return;
      phase='save';picker.disabled=true;confirm.disabled=true;
      status.textContent=ui('Đang lưu ảnh và âm thanh trên thiết bị…');
      progress.hidden=!allowed.size;progress.max=Math.max(allowed.size,1);progress.value=0;
      worker.postMessage({type:'extract'});
    });
    return stop;
  }
  root.RecallAnkiImport={render};
})(globalThis);
