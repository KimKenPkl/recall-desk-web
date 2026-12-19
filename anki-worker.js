'use strict';
importScripts('./vendor/fflate.js','./vendor/fzstd-0.1.1.js','./vendor/sql-wasm.js');

const MB=1024*1024, decoder=new TextDecoder();
const invalid=()=>new Error('Gói Anki hoặc tệp ZIP không hợp lệ.');
const oversized=()=>new Error('Gói Anki vượt giới hạn dung lượng hoặc số lượng thẻ.');
const decode=bytes=>decoder.decode(bytes);
const view=bytes=>new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
let state, nextAsset=0, phase='';

// Index the ZIP without loading its media into memory. Extract one file at a time.
async function archive(file){
  if(file.size>220*MB)throw oversized();
  const read=async(start,length)=>{
    if(start<0||length<0||start+length>file.size)throw invalid();
    return new Uint8Array(await file.slice(start,start+length).arrayBuffer());
  };
  const start=Math.max(0,file.size-65557), tail=await read(start,file.size-start), end=view(tail);
  let e=tail.length-22;
  while(e>=0&&(end.getUint32(e,true)!==0x06054b50||e+22+end.getUint16(e+20,true)!==tail.length))e--;
  if(e<0||end.getUint16(e+4,true)||end.getUint16(e+6,true))throw invalid();
  const count=end.getUint16(e+10,true), size=end.getUint32(e+12,true), offset=end.getUint32(e+16,true);
  if(count>30000||size>8*MB)throw oversized();
  if(offset+size!==start+e)throw invalid();
  const bytes=await read(offset,size), directory=view(bytes), entries=new Map();
  for(let i=0,p=0;i<count;i++){
    if(p+46>size||directory.getUint32(p,true)!==0x02014b50)throw invalid();
    const n=directory.getUint16(p+28,true), extra=directory.getUint16(p+30,true), comment=directory.getUint16(p+32,true);
    if(p+46+n+extra+comment>size)throw invalid();
    const name=decode(bytes.subarray(p+46,p+46+n));
    if(entries.has(name))throw invalid();
    entries.set(name,{flags:directory.getUint16(p+8,true),method:directory.getUint16(p+10,true),
      packed:directory.getUint32(p+20,true),size:directory.getUint32(p+24,true),at:directory.getUint32(p+42,true)});
    p+=46+n+extra+comment;
  }
  return {has:name=>entries.has(name),async get(name,limit){
    const entry=entries.get(name);
    if(!entry)return null;
    if(entry.size>limit||entry.packed>limit+MB)throw oversized();
    const h=view(await read(entry.at,30));
    const data=entry.at+30+h.getUint16(26,true)+h.getUint16(28,true);
    if(h.getUint32(0,true)!==0x04034b50||entry.flags&1||data+entry.packed>offset)throw invalid();
    const input=await read(data,entry.packed);
    if(entry.method===0&&input.length===entry.size)return input;
    if(entry.method!==8)throw invalid();
    const output=fflate.inflateSync(input,{out:new Uint8Array(entry.size+1)});
    if(output.length!==entry.size)throw invalid();
    return output;
  }};
}

function unzstd(input,limit){
  const chunks=[];
  let size=0;
  const stream=new fzstd.Decompress(chunk=>{
    size+=chunk.length;
    if(size>limit)throw oversized();
    chunks.push(chunk);
  });
  // Bound the declared frame window before the decoder allocates it.
  const h=view(input);
  if(input.length<6||h.getUint32(0,true)!==0xfd2fb528)throw invalid();
  const flags=input[4], single=!!(flags&32), field=flags>>6;
  const w=input[5], base=2**(10+(w>>3));
  if(!single&&base*(1+(w&7)/8)>64*MB)throw oversized();
  if(single){
    const at=5+[0,1,2,4][flags&3];
    const length=field===0?h.getUint8(at):field===1?h.getUint16(at,true)+256:
      field===2?h.getUint32(at,true):Number(h.getBigUint64(at,true));
    if(length>limit)throw oversized();
  }
  stream.push(input,true);
  const result=new Uint8Array(size);
  let at=0;
  for(const chunk of chunks){result.set(chunk,at);at+=chunk.length;}
  return result;
}

function* protobuf(bytes){
  let i=0;
  function integer(){
    let n=0;
    for(let shift=0;shift<=49;shift+=7){
      if(i>=bytes.length)throw invalid();
      const b=bytes[i++];n+=(b&127)*2**shift;
      if(!Number.isSafeInteger(n))throw invalid();
      if(!(b&128))return n;
    }
    throw invalid();
  }
  while(i<bytes.length){
    const tag=integer(), kind=tag%8, field=Math.floor(tag/8);
    if(!field)throw invalid();
    if(kind===0){yield [field,integer()];continue;}
    const length=kind===2?integer():kind===1?8:kind===5?4:-1;
    if(length<0||length>bytes.length-i)throw invalid();
    const value=bytes.subarray(i,i+=length);
    yield [field,value];
  }
}

async function mediaNames(zip,modern){
  const data=await zip.get('media',8*MB);
  if(!data)return new Map();
  const map=new Map();
  if(!modern){
    const fields=JSON.parse(decode(data));
    for(const [id,name] of Object.entries(fields)){
      if(/^\d{1,8}$/.test(id)&&typeof name==='string'&&name.length<=255)map.set(name,id);
    }
  }else{
    let index=0;
    for(const [field,value] of protobuf(unzstd(data,8*MB))){
      if(field!==1||!(value instanceof Uint8Array))continue;
      const name=[...protobuf(value)].find(([n,b])=>n===1&&b instanceof Uint8Array)?.[1];
      if(name&&name.length<=1024)map.set(decode(name),String(index));
      index++;
    }
  }
  return map;
}

const entities={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:' '};
function decodeEntities(text){
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi,(original,value)=>{
    if(value[0]!=='#')return Object.hasOwn(entities,value)?entities[value]:original;
    const n=value[1].toLowerCase()==='x'?parseInt(value.slice(2),16):Number(value.slice(1));
    return n>0&&n<=0x10ffff&&!(n>=0xd800&&n<=0xdfff)?String.fromCodePoint(n):' ';
  });
}
const stripBlocks=html=>html.replace(/<!--[\s\S]*?(?:-->|$)|<(script|style)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,'');
const text=html=>decodeEntities(stripBlocks(html)
  .replace(/\[sound:[^\]]*\]|<(?:[^"'<>]|"[^"]*"|'[^']*')*>/gi,' '))
  .replace(/\s+/g,' ').trim().slice(0,4000);
const types={
  png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',
  mp3:'audio/mpeg',ogg:'audio/ogg',opus:'audio/ogg',wav:'audio/wav',m4a:'audio/mp4',flac:'audio/flac',
};
function references(html){
  const source=stripBlocks(html);
  return Array.from(source.matchAll(/\[sound:([^\]]+)\]|<img\b[^>]*?\ssrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi),
    m=>({name:decodeEntities(m.slice(1).find(Boolean)??''),kind:m[1]?'audio':'image'}));
}
function signature(bytes,mime){
  const match=(offset,s)=>Array.from(s,(c,i)=>bytes[offset+i]===c.charCodeAt(0)).every(Boolean);
  switch(mime){
    case 'image/png':return bytes[0]===137&&match(1,'PNG\r\n\u001a\n');
    case 'image/jpeg':return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
    case 'image/gif':return match(0,'GIF87a')||match(0,'GIF89a');
    case 'image/webp':return match(0,'RIFF')&&match(8,'WEBP');
    case 'audio/wav':return match(0,'RIFF')&&match(8,'WAVE');
    case 'audio/mpeg':return match(0,'ID3')||bytes[0]===255&&(bytes[1]&224)===224;
    case 'audio/ogg':return match(0,'OggS');
    case 'audio/mp4':return match(4,'ftyp');
    case 'audio/flac':return match(0,'fLaC');
    default:return false;
  }
}

async function preview(file){
  const zip=await archive(file), modern=zip.has('collection.anki21b');
  const name=modern?'collection.anki21b':zip.has('collection.anki21')?'collection.anki21':'collection.anki2';
  const packed=await zip.get(name,32*MB);
  if(!packed)throw invalid();
  const sqlBytes=modern?unzstd(packed,32*MB):packed;
  if(decode(sqlBytes.subarray(0,16))!=='SQLite format 3\0')throw invalid();
  const names=await mediaNames(zip,modern);
  const SQL=await initSqlJs({locateFile:n=>`./vendor/${n}`});
  const db=new SQL.Database(sqlBytes);
  const cards=[], assets=new Map(), missing=new Set();
  let skipped=0;
  try{
    db.run('PRAGMA trusted_schema=OFF; PRAGMA query_only=ON');
    const models=new Map();
    const legacy=db.exec('SELECT models FROM col LIMIT 1')[0]?.values[0]?.[0];
    if(legacy){
      for(const [id,model] of Object.entries(JSON.parse(legacy)))models.set(Number(id),model.flds?.map(f=>f.name)??[]);
    }
    if(!models.size&&db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name='fields'").length){
      for(const [id,field] of db.exec('SELECT ntid,name FROM fields ORDER BY ntid,ord LIMIT 50000')[0]?.values??[]){
        if(!models.has(id))models.set(id,[]);
        models.get(id).push(field);
      }
    }
    const rows=db.prepare('SELECT mid,flds FROM notes ORDER BY id LIMIT 5001');
    let count=0;
    try{
      while(rows.step()){
        if(++count>5000)throw oversized();
        const [id,joined]=rows.get();
        if(typeof joined!=='string'||joined.length>128000){skipped++;continue;}
        const fields=joined.split('\x1f');
        if(fields.length<2){skipped++;continue;}
        const labels=(models.get(id)??[]).map(n=>String(n).toLowerCase().trim());
        const find=(rule,fallback)=>{const i=labels.findIndex(n=>rule.test(n));return i<0?fallback:i;};
        const english=find(/^(word|english|tiếng anh|term|front|text)$/,0);
        const viet=find(/^(vietnamese(?: meaning)?|tiếng việt|nghĩa(?: tiếng việt)?|meaning|definition|back)$/,english===0?1:0);
        const fallback=find(/^english (meaning|definition)$/,-1);
        const back=text(fields[english]??'');
        const ipa=text(fields[find(/^(ipa|pronunciation|pronuciation|transliteration|phiên âm)$/,-1)]??'');
        const context=text(fields[find(/^(example|sentence|context|ví dụ)$/,-1)]??'');
        const cloze=text(fields[find(/^cloze$/,-1)]??'');
        const front=text(fields[viet]??'')||text(fields[fallback]??'')||(cloze&&context?cloze:'');
        if(!front||!back){skipped++;continue;}
        const card={front,back}, media=[], seen=new Set();
        if(ipa)card.ipa=ipa;
        if(context)card.context=context;
        for(const [i,html] of fields.entries()){
          for(const ref of references(html)){
            const side=i===viet||/meaning/.test(labels[i]??'')?'front':'back';
            const extension=/\.([a-z\d]+)$/i.exec(ref.name)?.[1].toLowerCase(), mime=types[extension];
            const key=names.get(ref.name);
            if(!mime?.startsWith(ref.kind+'/')||key===undefined||!zip.has(key)){missing.add(ref.name);continue;}
            const marker=`${side}/${key}`;
            if(media.length>=32||seen.has(marker))continue;
            seen.add(marker);
            media.push({key,name:ref.name,kind:ref.kind,side});
            assets.set(key,mime);
          }
        }
        if(media.length)card.media=media;
        cards.push(card);
      }
    }finally{rows.free();}
  }finally{db.close();}
  if(!cards.length)throw new Error('Gói Anki không có thẻ hai mặt có thể nhập.');
  // Check media before confirmation, so unsupported files don't leave dangling references.
  let total=0;
  let checked=0;
  for(const [key,mime] of assets){
    if(++checked%200===0)postMessage({type:'progress',message:'Đang đọc gói Anki…'});
    let bytes;
    try{
      const data=await zip.get(key,16*MB);
      bytes=modern?unzstd(data,16*MB):data;
    }catch{}
    if(bytes&&mime==='audio/mpeg'&&signature(bytes,'audio/wav'))assets.set(key,'audio/wav');
    else if(!bytes||!signature(bytes,mime)){assets.delete(key);missing.add(`#${key}`);continue;}
    total+=bytes.length;
    if(total>240*MB)throw oversized();
  }
  for(const card of cards)if(card.media){
    card.media=card.media.filter(a=>assets.has(a.key)).map(a=>
      assets.get(a.key)==='audio/wav'&&/\.mp3$/i.test(a.name)?{...a,name:a.name.replace(/\.mp3$/i,'.wav')}:a);
    if(!card.media.length)delete card.media;
  }
  state={zip,modern,assets:[...assets]};
  phase='ready';
  postMessage({type:'preview',cards,missing:missing.size,skipped});
}

async function deliver(){
  if(nextAsset===state.assets.length){phase='done';state=null;postMessage({type:'done'});return;}
  phase='sending';
  const [key,mime]=state.assets[nextAsset++];
  const data=await state.zip.get(key,16*MB);
  const bytes=state.modern?unzstd(data,16*MB):data;
  phase='ack';
  postMessage({type:'asset',key,blob:new Blob([bytes],{type:mime})});
}

self.onmessage=async({data})=>{
  try{
    if(data instanceof Blob&&!phase){phase='reading';await preview(data);}
    else if(data?.type==='extract'&&phase==='ready'||data?.type==='ack'&&phase==='ack')await deliver();
  }catch(error){
    state=null;phase='done';
    const message=/^(Gói Anki|Không đọc)/.test(error?.message)?error.message:'Không đọc được gói Anki. Tệp có thể bị hỏng hoặc không đúng định dạng.';
    postMessage({type:'error',message});
  }
};
