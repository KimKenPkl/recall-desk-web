(function(root){
  'use strict';
  const title='Từ lưu khi lướt web';
  function parse(hash){
    if(typeof hash!=='string'||!hash.startsWith('#capture?')||hash.length>9000)return null;
    const params=new URLSearchParams(hash.slice(9));
    const word=(params.get('word')??'').trim().replace(/\s+/g,' ');
    if(!word||word.length>240)return null;
    let source='';
    try{
      const url=new URL(params.get('source'));
      if(/^https?:$/.test(url.protocol)){
        url.username='';url.password='';url.search='';url.hash='';
        if(url.href.length<=1200)source=url.href;
      }
    }catch{}
    return {word,source};
  }
  function save(db,engine,entry){
    if(typeof entry?.back!=='string'||entry.back.trim().length>240)throw Error('Từ hoặc cụm từ dài quá 240 ký tự.');
    const existing=db.decks.find(d=>d.id==='recall-web-capture-v1');
    const cards=existing?.cards??[];
    const [card]=engine.deck({title,cards:[entry]}).cards;
    if(!engine.skipDuplicates(cards,[card]).length)return {status:'duplicate'};
    if(cards.length>=5000||(!existing&&db.decks.length>=500))return {status:'full'};
    const deck=existing?{...existing,cards:[card,...cards]}:{id:'recall-web-capture-v1',title,topic:'Từ vựng cá nhân',cards:[card]};
    return {status:'ok',deck,next:{...db,decks:existing?db.decks.map(d=>d===existing?deck:d):[deck,...db.decks]}};
  }
  const api={parse,save};
  if(typeof module!=='undefined')module.exports=api;else root.RecallCapture=api;
})(globalThis);
