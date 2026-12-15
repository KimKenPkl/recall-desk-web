(function(root){
  'use strict';
  const day=86_400_000, key='recall-desk-v1';
  const F=typeof module!=='undefined'?require('./vendor/ts-fsrs-5.4.2.js'):root.FSRS;
  const scheduler=F.fsrs({enable_fuzz:false});
  const memoryKeys=['stability','difficulty','elapsed_days','scheduled_days','reps','lapses','learning_steps','state'];
  function readMemory(m){
    if(!m||!memoryKeys.every(k=>Number.isFinite(m[k])&&m[k]>=0)||!Number.isInteger(m.state)||m.state>3)return null;
    if(!Number.isFinite(m.due)||!Number.isFinite(m.last_review)||Math.abs(m.last_review)>8.64e15||Math.abs(m.due)>8.64e15)return null;
    return {...Object.fromEntries(memoryKeys.map(k=>[k,m[k]])),due:m.due,last_review:m.last_review};
  }
  const id=()=>globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const text=(x,n=4000)=>typeof x==='string'?x.trim().slice(0,n):'';
  const safeUrl=x=>{try{const u=new URL(text(x));return /^(https?):$/.test(u.protocol)?u.href:'';}catch{return ''}};
  const normalize=x=>text(x).normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/[.?!]+$/,'').replace(/\s+/g,' ').trim();
  const answers=c=>[c.back,...c.alts.split('|')].filter(Boolean);
  const correct=(str,c)=>Boolean(normalize(str))&&answers(c).some(a=>normalize(str)===normalize(a));
  function cloze(c){
    if(!c.context||!c.back)return '';
    const literal=c.back.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    const pattern=new RegExp(`(?<![\\p{L}\\p{N}_])(?:${literal})(?![\\p{L}\\p{N}_])`,'giu');
    const masked=c.context.replace(pattern,'______');
    return masked!==c.context?masked:'';
  }
  function extract(passage,start,end){
    const back=passage.slice(start,end).trim();
    if(!back||back.length>240||back.includes('\n'))return null;
    const segmenter=globalThis.Intl?.Segmenter;
    const spans=segmenter?[...new segmenter('en',{granularity:'sentence'}).segment(passage)]:[];
    const sentence=spans.find(x=>x.index<=start&&end<=x.index+x.segment.length)?.segment;
    const context=(sentence??passage.slice(Math.max(0,start-120),end+120)).trim();
    return {back,context,front:''};
  }
  function card(x={},keep=false){
    const stat=Number.isFinite(x.due)&&x.due>=0;
    const media=keep&&Array.isArray(x.media)?x.media.slice(0,32).filter(a=>typeof a?.key==='string'&&/^[\w-]{1,90}\/[\w.-]{1,128}$/.test(a.key)&&['front','back'].includes(a.side)&&['audio','image'].includes(a.kind)).map(({key,side,kind,name})=>({key,side,kind,name:text(name,150)})):[];
    return {id:keep&&text(x.id,90)||id(),front:text(x.front),back:text(x.back),context:text(x.context),alts:text(x.alts),source:safeUrl(x.source),image:safeUrl(x.image),...(text(x.ipa,240)&&{ipa:text(x.ipa,240)}),...(text(x.passage,160)&&{passage:text(x.passage,160)}),...(media.length&&{media}),star:keep&&x.star===true,due:keep&&stat?x.due:0,interval:keep&&Number.isFinite(x.interval)?Math.max(0,x.interval):0,seen:keep&&Number.isSafeInteger(x.seen)&&x.seen>=0?x.seen:0,miss:keep&&Number.isSafeInteger(x.miss)&&x.miss>=0?x.miss:0,memory:keep?readMemory(x.memory):null};
  }
  function deck(x,keep=false){
    if(!x||!text(x.title)||!Array.isArray(x.cards)||x.cards.length>5000)throw Error('Bộ thẻ không hợp lệ hoặc vượt 5.000 thẻ.');
    const ids=new Set(), cards=x.cards.map(c=>{
      if(!c||!text(c.front)||!text(c.back))throw Error('Thẻ thiếu mặt trước hoặc mặt sau.');
      const result=card(c,keep); if(ids.has(result.id))result.id=id(); ids.add(result.id);return result;
    });
    return {id:keep&&text(x.id,90)||id(),title:text(x.title,120),topic:text(x.topic,100),...(text(x.contributor,120)&&{contributor:text(x.contributor,120)}),cards};
  }
  function library(x){
    if(x?.version!==1||!Array.isArray(x.decks)||x.decks.length>500)throw Error('Không đúng định dạng sao lưu.');
    const seen=new Set();
    const catalog=Array.isArray(x.catalog)?[...new Set(x.catalog.filter(k=>typeof k==='string'&&k.length<=90))].slice(0,100):[];
    const reviews=Array.isArray(x.reviews)?x.reviews.filter(r=>Array.isArray(r)&&Number.isFinite(r[0])&&Number.isInteger(r[1])&&r[1]>=0&&r[1]<=3).slice(-20000):[];
    return {version:1,catalog,decks:x.decks.map(d=>{const v=deck(d,true);if(seen.has(v.id))v.id=id();seen.add(v.id);return v;}),...(reviews.length?{reviews}:{})};
  }
  function installCatalog(db,packs){
    const installed=new Set(db.catalog??[]);
    let changed=false;
    for(const pack of packs){
      const existing=db.decks.find(d=>d.id===pack.id), revision=text(pack.revision,90);
      if(existing&&revision&&!installed.has(revision)){
        const current=new Map(existing.cards.map(c=>[c.id,c]));
        const baseIds=new Set(pack.baseIds??[]);
        const additions=deck(pack,true).cards.filter(c=>!baseIds.has(c.id)&&!current.has(c.id));
        const accepted=additions.slice(0,Math.max(0,5000-existing.cards.length));
        const combined=new Map([...existing.cards,...accepted].map(c=>[c.id,c]));
        const ordered=pack.cards.map(c=>combined.get(c.id)).filter(Boolean);
        const known=new Set(ordered.map(c=>c.id));
        existing.cards=[...ordered,...existing.cards.filter(c=>!known.has(c.id))];
        installed.add(revision);changed=true;
      }
      if(installed.has(pack.id))continue;
      if(!db.decks.some(d=>d.id===pack.id)){
        if(db.decks.length>=500)break;
        db.decks.push(deck(pack,true));
        if(revision)installed.add(revision);
      }
      installed.add(pack.id);changed=true;
    }
    if(changed)db.catalog=[...installed];
    return changed;
  }
  function parse(raw,separator){
    const input=raw.replace(/^\uFEFF/,'');const sep=separator==='auto'?(input.includes('\t')?'\t':','):separator;
    const rows=[];let row=[],field='',quoted=false,afterQuote=false,line=1;
    function endField(){row.push(field);field='';afterQuote=false;}
    function endRow(){endField();if(row.some(c=>c.trim()))rows.push({fields:row,line});row=[];}
    for(let i=0;i<input.length;i++){
      const ch=input[i];
      if(quoted){if(ch!=='"')field+=ch;else if(input[i+1]==='"'){field+='"';i++;}else{quoted=false;afterQuote=true;}continue;}
      if(ch===sep){endField();continue;}
      if(ch==='\n'||ch==='\r'){if(ch==='\r'&&input[i+1]==='\n')i++;endRow();line++;continue;}
      if(afterQuote){if(!/\s/.test(ch))throw Error(`Dòng ${line}: ký tự sau dấu ngoặc kép.`);continue;}
      if(ch==='"'&&!field){quoted=true;continue;}
      field+=ch;
    }
    if(quoted)throw Error('Thiếu dấu ngoặc kép đóng.');
    endRow();
    if(rows.length>5001)throw Error('Tối đa 5.000 thẻ.');
    if(rows[0]?.fields[0]?.trim().toLowerCase()==='front'&&rows[0]?.fields[1]?.trim().toLowerCase()==='back')rows.shift();
    return rows.map(({fields:[front,back,context,alts,source,image],line,fields})=>{
      if(fields.length<2||fields.length>6||!text(front)||!text(back))throw Error(`Dòng ${line}: cần 2–6 cột và hai mặt thẻ không được trống.`);
      return card({front,back,context,alts,source,image});
    });
  }
  const toCSV=cards=>[['front','back','context','alts','source','image'],...cards.map(c=>[c.front,c.back,c.context,c.alts,c.source,c.image])]
    .map(row=>row.map(s=>`"${String(s).replaceAll('"','""')}"`).join(',')).join('\r\n');
  function rate(c,grade,now=Date.now()){
    const memory=c.memory;
    const at=new Date(Math.max(now,memory?.last_review??0));
    const previous=memory?{...memory,due:new Date(memory.due),last_review:new Date(memory.last_review)}:F.createEmptyCard(at);
    const next=scheduler.next(previous,at,[F.Rating.Again,F.Rating.Hard,F.Rating.Good,F.Rating.Easy][grade]).card;
    return {...c,seen:c.seen+1,miss:c.miss+Number(grade===0),interval:next.scheduled_days,due:+next.due,memory:{...next,due:+next.due,last_review:+next.last_review}};
  }
  function learningPriority(cards,now=Date.now()){
    const group=c=>c.due>now?3:c.seen===0?2:c.miss>0?0:1;
    return [...cards].sort((a,b)=>group(a)-group(b)||a.due-b.due||b.miss-a.miss);
  }
  function skipDuplicates(existing,incoming){
    const key=c=>JSON.stringify([normalize(c.front),normalize(c.back)]);
    const seen=new Set(existing.map(key));
    return incoming.filter(c=>{const k=key(c);if(seen.has(k))return false;seen.add(k);return true;});
  }
  function shuffle(xs,random=Math.random){
    const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
  }
  function options(c,cards,random=Math.random){
    const used=new Set(answers(c).map(normalize));const distractors=[];
    for(const other of shuffle(cards,random)){const n=normalize(other.back);if(!used.has(n)&&n){used.add(n);distractors.push(other.back);}if(distractors.length===3)break;}
    return distractors.length?shuffle([c.back,...distractors],random):[];
  }
  const publicDeck=({title,topic,contributor,cards})=>({title,topic,contributor,cards:cards.map(({front,back,context,alts,source,image,ipa,passage})=>({front,back,context,alts,source,image,ipa,passage}))});
  function parseNotes(raw){
    const lines=raw.replace(/^\uFEFF/,'').split(/\r?\n/);
    const cards=[];
    for(const [i,line] of lines.entries()){
      if(!line.trim())continue;
      const parts=line.replace(/^\s*(?:[-*]|\d+[.)])\s+/,'').split(/\s+[—–-]\s+/);
      const back=parts.shift()?.trim(),front=parts.join(' — ').trim();
      if(!front||!back)throw Error(`Dòng ${i+1}: viết theo dạng từ tiếng Anh — nghĩa.`);
      cards.push(card({front,back}));
      if(cards.length>5000)throw Error('Tối đa 5.000 thẻ.');
    }
    return cards;
  }
  const api={key,card,deck,library,parse,parseNotes,toCSV,rate,shuffle,options,correct,publicDeck,cloze,extract,installCatalog,learningPriority,skipDuplicates};
  if(typeof module!=='undefined')module.exports=api;else root.Recall=api;
})(globalThis);
