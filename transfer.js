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
function ankiModels(base,did,mod){
  const basic={...base,did,mod},t=base.tmpls[0];
  const pair={...basic,id:'1876432111',name:'Recall Desk Pair',req:[[0,'all',[0]],[1,'all',[1]]],
    tmpls:[t,{...t,name:'Reverse',ord:1,qfmt:'{{Back}}',afmt:'{{FrontSide}}<hr id=answer>{{Front}}'}]};
  const cloze={...basic,id:'1876432112',name:'Recall Desk Cloze',type:1,
    css:'.cloze {font-weight:bold;color:#4178df}',
    tmpls:[{...t,name:'Cloze',qfmt:'{{cloze:Front}}',afmt:'{{cloze:Front}}<br>{{Back}}'}]};
  return Object.fromEntries([basic,pair,cloze].map(m=>[m.id,m]));
}
function ankiNotes(cards){
  const linked=new Map(),notes=[];
  for(const c of cards){
    if(!c.noteId||!['pair','cloze'].includes(c.template)){
      notes.push([c]);continue;
    }
    if(!linked.has(c.noteId)){
      const group=[];linked.set(c.noteId,group);notes.push(group);
    }
    linked.get(c.noteId).push(c);
  }
  // Incomplete groups must not regenerate deleted siblings in Anki.
  return notes.flatMap(group=>{
    if(group.length===1&&group[0].template!=='cloze')return [group];
    group.sort((a,b)=>Number(a.group)-Number(b.group));
    const c=group[0];
    try{
      const expected=E.noteCards(c.template,c.template==='cloze'?c.raw:c.front,c.back);
      if(group.length===expected.length&&group.every((x,i)=>x.template===c.template&&x.raw===c.raw&&
        expected.some((y,j)=>x.group===(y.group??String(j))&&x.front===y.front&&x.back===y.back)&&
        (!i||x.group!==group[i-1].group)))return [{cards:group,template:c.template}];
    }catch{}
    return group.map(x=>[x]);
  });
}
function ankiSchedule(c,position,now){
  const m=c.memory,type=m?.state??(c.seen?2:0),learning=type===1||type===3;
  const queue=c.suspended?-1:c.buried>now?-3:learning?1:type;
  const due=!type?position:learning?Math.floor(c.due/1000):
    Math.round((E.midnight(0,c.due)-E.midnight(0,now))/86400000);
  const interval=type===2||type===3?Math.max(1,Math.round(m?.scheduled_days||c.interval||1)):0;
  const left=learning?1001*Math.max(1,(type===1?2:1)-(m?.learning_steps||0)):0;
  const data=m?JSON.stringify({s:m.stability,d:m.difficulty,lrt:Math.floor(m.last_review/1000)}):'{}';
  return [type,queue,due,interval,type?2500:0,m?.reps??c.seen,m?.lapses??c.miss,left,data];
}
async function exportPackage(deck,trigger){
  if(!deck.cards.length)return notify('Bộ chưa có thẻ.');
  trigger.disabled=true;trigger.textContent=ui('Đang tạo gói…');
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
    const models=ankiModels(JSON.parse(sql.exec('SELECT models FROM col')[0].values[0][0])[1876432110],did,mod);
    sql.run('UPDATE col SET decks=?,models=?,mod=?,crt=?',[JSON.stringify(decks),JSON.stringify(models),now,E.midnight(0,now)/1000]);
    const files={},media={},names=new Map();
    sql.run('BEGIN');
    let position=0;
    for(const [i,note] of ankiNotes(deck.cards).entries()){
      const group=note.cards??note,c=group[0],pair=note.template==='pair',cloze=note.template==='cloze';
      const mid=cloze?1876432112:pair?1876432111:1876432110;
      const flip=!c.template&&cambridgeOrder.has(deck.id);
      const faces=cloze?[escapeAnki(c.raw),'']:[escapeAnki(c.front),escapeAnki(c.back)];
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
      const guid=(await digest(JSON.stringify([deck.id,cloze||pair?`note:${c.noteId}`:c.id]))).slice(0,20);
      const sort=cloze?c.raw:flip?c.back:c.front;
      const checksum=parseInt((await digest(sort,'SHA-1')).slice(0,8),16);
      const nid=now+i*2;
      const tags=[...new Set(group.flatMap(x=>x.tags??[]))];
      sql.run('INSERT INTO notes VALUES(?,?,?,?,-1,?,?,?,?,0,?)',
        [nid,guid,mid,mod,` ${tags.map(escapeAnki).join(' ')} `,faces.join('\x1f'),sort,checksum,'']);
      for(const card of group){
        const ord=cloze?Number(card.group)-1:pair?Number(card.group):0;
        const [type,queue,due,ivl,factor,reps,lapses,left,data]=ankiSchedule(card,++position,now);
        sql.run('INSERT INTO cards VALUES(?,?,?,?,?,-1,?,?,?,?,?,?,?,?,0,0,0,?)',
          [now+position,nid,did,ord,mod,type,queue,due,ivl,factor,reps,lapses,left,data]);
      }
    }
    sql.run('COMMIT');
    files['collection.anki2']=sql.export();files.media=utf8.encode(JSON.stringify(media));
    download(filename(deck.title)+'.apkg',fflate.zipSync(files,{level:1}),'application/octet-stream');
    notify(`Đã xuất ${deck.cards.length} thẻ. Khi nhập vào Anki, chọn giữ lịch ôn.`);
  }catch(err){notify(`Không xuất được: ${err.message}`);}
  finally{sql?.close();trigger.disabled=false;trigger.textContent=ui('Xuất .apkg');}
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
    choices.replaceChildren();submit.disabled=true;status.textContent=ui('Đang so sánh hai bản…');
    const fail=e=>{status.textContent=ui(e instanceof TypeError?'Kiểm tra mạng, địa chỉ và quyền CORS.':e.message);};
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
      if(remote===local){localStorage.setItem(key,local);status.textContent=ui('Hai thiết bị đã khớp dữ liệu.');return;}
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
            status.textContent=ui('Đã gửi thư viện lên máy chủ.');
          }else{
            snapshot('Nhận bản đồng bộ');
            if(!saveDb(incoming))throw Error('Không lưu được dữ liệu.');
            if(!await persistQueue)throw Error('Không lưu được dữ liệu trên máy.');
            localStorage.setItem(key,remote);
            status.textContent=ui('Đã nhận thư viện. Có thể hoàn tác trong phiên này.');nav();
          }
        }catch(e){fail(e);}finally{submit.disabled=false;}
      }
      if(incoming&&base===local)return await transfer(false);
      if(incoming&&base===remote)return await transfer(true);
      status.textContent=ui(incoming?`Hai bản khác nhau. Máy này: ${db.decks.length} bộ. Máy chủ: ${incoming.decks.length} bộ. Hãy sao lưu trước khi chọn bản giữ lại.`:'Chưa có tệp. Tạo từ thư viện trên máy này?');
      if(incoming)choices.append(button('Nhận bản máy chủ',()=>{if(confirm(ui('Thay thư viện trên máy này?')))transfer(false);}));
      choices.append(button(incoming?'Ghi đè bản máy chủ':'Tạo tệp đồng bộ',()=>{if(!incoming||confirm(ui('Thay toàn bộ bản trên máy chủ?')))transfer(true);}));
    }catch(e){fail(e);}finally{submit.disabled=false;}
  };
}
