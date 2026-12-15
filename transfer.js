'use strict';

const utf8=new TextEncoder();
async function digest(value,algorithm='SHA-256'){
  const bytes=await crypto.subtle.digest(algorithm,utf8.encode(value));
  return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}
function loadVendor(name){
  return new Promise((resolve,reject)=>{
    const script=node('script');script.src=`./vendor/${name}.js`;
    script.onload=resolve;script.onerror=()=>reject(Error('Không tải được thư viện xuất Anki.'));
    document.head.append(script);
  });
}
const escapeAnki=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replaceAll('[sound:','&#91;sound:').replace(/[\x00-\x08\x0b-\x1f]/g,' ').replaceAll('\n','<br>');
async function exportPackage(deck,trigger){
  if(!deck.cards.length)return notify('Bộ chưa có thẻ.');
  trigger.disabled=true;trigger.textContent='Đang tạo gói…';
  let sql;
  try{
    await Promise.all([window.initSqlJs||loadVendor('sql-wasm'),window.fflate||loadVendor('fflate')]);
    const SQL=await initSqlJs({locateFile:n=>`./vendor/${n}`});
    const res=await fetch('./vendor/recall.anki2');
    if(!res.ok)throw Error('Thiếu mẫu Anki.');
    sql=new SQL.Database(new Uint8Array(await res.arrayBuffer()));
    const now=Date.now(),mod=Math.floor(now/1000);
    const did=parseInt((await digest(deck.id)).slice(0,12),16);
    const decks=JSON.parse(sql.exec('SELECT decks FROM col')[0].values[0][0]);
    decks[did]={...decks[1876432109],id:did,name:deck.title.replaceAll('::',' - '),mod,desc:escapeAnki(deck.contributor||deck.topic||'')};
    delete decks[1876432109];
    sql.run('UPDATE col SET decks=?,mod=?',[JSON.stringify(decks),now]);
    const files={},media={},names=new Map();
    sql.run('BEGIN');
    for(const [i,c] of deck.cards.entries()){
      const flip=!c.template&&cambridgeOrder.has(deck.id);
      const faces=[escapeAnki(c.front),escapeAnki(c.back)];
      for(const a of c.media??[]){
        if(!names.has(a.key)){
          const blob=await RecallAnkiMedia.get(a.key);
          if(!blob)throw Error('Thiếu tệp media trên máy. Hãy nhập lại gói gốc.');
          const ext=/\.(png|jpg|jpeg|gif|webp|mp3|ogg|wav|m4a|opus|flac)$/i.exec(a.name||a.key)?.[1];
          if(!ext)throw Error('Định dạng media chưa hỗ trợ.');
          const idx=String(names.size),name=`recall_${(await digest(a.key)).slice(0,24)}.${ext}`;
          names.set(a.key,name);media[idx]=name;files[idx]=new Uint8Array(await blob.arrayBuffer());
        }
        const name=names.get(a.key);
        faces[Number(a.side==='back')]+=a.kind==='audio'?`[sound:${name}]`:`<br><img src="${name}">`;
      }
      if(flip)faces.reverse();
      for(const detail of [c.ipa,c.context,c.alts,c.passage,c.source,c.image])if(detail)faces[1]+=`<br>${escapeAnki(detail)}`;
      const guid=(await digest(JSON.stringify([deck.id,c.id]))).slice(0,20);
      const checksum=parseInt((await digest(flip?c.back:c.front,'SHA-1')).slice(0,8),16);
      const nid=now+i*2;
      sql.run('INSERT INTO notes VALUES(?,?,1876432110,?,-1,?,?,?,?,0,?)',
        [nid,guid,mod,` ${(c.tags??[]).map(escapeAnki).join(' ')} `,faces.join('\x1f'),flip?c.back:c.front,checksum,'']);
      sql.run('INSERT INTO cards VALUES(?,?,?,0,?,-1,0,0,?,0,0,0,0,0,0,0,0,?)',[nid+1,nid,did,mod,i+1,'']);
    }
    sql.run('COMMIT');
    files['collection.anki2']=sql.export();files.media=utf8.encode(JSON.stringify(media));
    download(filename(deck.title)+'.apkg',fflate.zipSync(files,{level:1}),'application/octet-stream');
    notify(`Đã xuất ${deck.cards.length} thẻ dạng cơ bản, không kèm lịch ôn.`);
  }catch(err){notify(`Không xuất được: ${err.message}`);}
  finally{sql?.close();trigger.disabled=false;trigger.textContent='Xuất .apkg';}
}

function syncPage(){
  main.append(node('h1','Đồng bộ thiết bị'));
  const form=node('form',undefined,'sheet flow');
  form.append(node('h2','WebDAV'),node('p','Dùng cùng một địa chỉ tệp riêng trên các máy. Đồng bộ trước và sau mỗi buổi học. Gồm thẻ, nhãn, tiến độ và cài đặt; ảnh và âm thanh Anki chỉ lưu trên máy.'),
    node('small','Máy chủ cần HTTPS, CORS cho GET/PUT, ETag và ghi có điều kiện. Lần đầu trên máy mới, chọn nhận bản trên máy chủ.'));
  const url=field(form,'URL tệp .json','',false,true);url.type='url';url.placeholder='https://…/recall.json';
  const user=field(form,'Tài khoản WebDAV','');user.autocomplete='username';
  const password=field(form,'Mật khẩu ứng dụng','');password.type='password';password.autocomplete='current-password';
  const submit=node('button','Đồng bộ ngay','primary'),status=node('p'),choices=row();
  status.setAttribute('role','status');form.append(submit,status,choices);main.append(form);
  let run=0;
  form.oninput=()=>{run++;choices.replaceChildren();status.textContent='';};
  form.onsubmit=async event=>{
    event.preventDefault();
    const token=++run;
    choices.replaceChildren();submit.disabled=true;status.textContent='Đang so sánh hai bản…';
    const fail=e=>{status.textContent=e instanceof TypeError?'Kiểm tra mạng, địa chỉ và quyền CORS.':e.message;};
    try{
      const endpoint=new URL(url.value);
      if(endpoint.protocol!=='https:'||endpoint.username||endpoint.password||endpoint.hash||!endpoint.pathname.endsWith('.json'))throw Error('Dùng URL HTTPS đến tệp .json, không kèm tài khoản trong URL.');
      const headers={};
      if(user.value||password.value)headers.Authorization='Basic '+btoa(String.fromCharCode(...utf8.encode(`${user.value}:${password.value}`)));
      const request=(method,extra={},body)=>fetch(endpoint,{method,headers:{...headers,...extra},body,
        credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(30000)});
      const key='recall-sync-'+await digest(JSON.stringify([endpoint.href,user.value]));
      const base=localStorage.getItem(key),text=JSON.stringify(db),local=await digest(JSON.stringify(E.library(db)));
      const response=await request('GET');
      if(!response.ok&&response.status!==404)throw Error(`Không đọc được tệp (HTTP ${response.status}).`);
      const etag=response.headers.get('ETag');
      if(response.ok&&Number(response.headers.get('content-length'))>50_000_000)throw Error('Tệp vượt 50 MB.');
      const raw=response.ok?await response.text():null;
      if(raw?.length>50_000_000)throw Error('Tệp vượt 50 MB.');
      const incoming=response.ok?E.library(JSON.parse(raw)):null;
      const remote=incoming?await digest(JSON.stringify(incoming)):null;
      const valid=()=>token===run&&form.isConnected&&JSON.stringify(db)===text;
      if(!valid())return;
      if(remote===local){localStorage.setItem(key,local);status.textContent='Hai thiết bị đã khớp dữ liệu.';return;}
      async function transfer(upload){
        choices.replaceChildren();submit.disabled=true;
        try{
          if(!valid())throw Error('Dữ liệu đã đổi, hãy đồng bộ lại.');
          if(upload){
            if(incoming&&!/^"[^"]*"$/.test(etag))throw Error('Không thể ghi an toàn: máy chủ chưa cung cấp ETag mạnh.');
            if(utf8.encode(text).length>50_000_000)throw Error('Thư viện vượt 50 MB.');
            const condition=incoming?{'If-Match':etag}:{'If-None-Match':'*'};
            const saved=await request('PUT',{'Content-Type':'application/json',...condition},text);
            if(!saved.ok)throw Error(`Chưa ghi (HTTP ${saved.status}). Kiểm tra quyền hoặc đồng bộ lại.`);
            localStorage.setItem(key,local);
            status.textContent='Đã gửi thư viện lên máy chủ.';
          }else{
            snapshot('Nhận bản đồng bộ');
            if(!saveDb(incoming))throw Error('Không lưu được dữ liệu.');
            if(!await persistQueue)throw Error('Không lưu được dữ liệu trên máy.');
            localStorage.setItem(key,remote);
            status.textContent='Đã nhận thư viện. Có thể hoàn tác trong phiên này.';nav();
          }
        }catch(e){fail(e);}finally{submit.disabled=false;}
      }
      if(incoming&&base===local)return await transfer(false);
      if(incoming&&base===remote)return await transfer(true);
      status.textContent=incoming?`Hai bản khác nhau. Máy này: ${db.decks.length} bộ. Máy chủ: ${incoming.decks.length} bộ. Hãy sao lưu trước khi chọn bản giữ lại.`:'Chưa có tệp. Tạo từ thư viện trên máy này?';
      if(incoming)choices.append(button('Nhận bản máy chủ',()=>{if(confirm('Thay thư viện trên máy này?'))transfer(false);}));
      choices.append(button(incoming?'Ghi đè bản máy chủ':'Tạo tệp đồng bộ',()=>{if(!incoming||confirm('Thay toàn bộ bản trên máy chủ?'))transfer(true);}));
    }catch(e){fail(e);}finally{submit.disabled=false;}
  };
}
