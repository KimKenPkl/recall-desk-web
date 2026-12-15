const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../engine');
const packs=[require('../cambridge-ielts-20'),require('../cambridge-ielts-19'),require('../cambridge-ielts-18')];

test('Cambridge 18 and 19 each cover 12 Reading passages and have distinct card IDs',()=>{
  const ids=packs.flatMap(p=>p.cards.map(c=>c.id));
  assert.equal(new Set(ids).size,ids.length);
  for(const pack of packs.slice(1)){
    const deck=E.deck(pack,true);
    const groups=Object.values(Object.groupBy(deck.cards,c=>c.passage));
    assert.equal(groups.length,12);
    assert.equal(pack.baseIds.length,144);
    assert.ok(groups.every(group=>group.length>=50));
    assert.ok(deck.cards.every(c=>c.passage&&c.front&&c.back));
    for(const group of groups)assert.equal(new Set(group.map(c=>c.back.toLowerCase().trim())).size,group.length);
    assert.deepEqual(groups.map(group=>group[0].passage.match(/^Test \d · Passage \d:/)?.[0]),
      Array.from({length:12},(_,i)=>`Test ${Math.floor(i/3)+1} · Passage ${i%3+1}:`));
  }
});

test('an existing deck expands once while preserving edits, FSRS and deleted base cards',()=>{
  for(const expanded of packs.slice(1)){
    const base={...expanded,revision:undefined,cards:expanded.cards.filter(c=>expanded.baseIds.includes(c.id))};
    const db={version:1,decks:[]};
    E.installCatalog(db,[base]);
    const deck=db.decks[0], removed=deck.cards.pop().id;
    deck.cards[0]=E.rate({...deck.cards[0],front:'Nghĩa do người học sửa'},2,1_800_000_000_000);
    const oldCard=deck.cards[0];
    const userCard=E.card({front:'thẻ riêng',back:'personal card'});deck.cards.push(userCard);
    const restored=E.library(JSON.parse(JSON.stringify(db)));
    assert.equal(E.installCatalog(restored,[expanded]),true);
    const updated=restored.decks[0];
    assert.equal(updated.cards.length,expanded.cards.length);
    assert.deepEqual(updated.cards[0],oldCard);
    assert.ok(updated.cards.some(c=>c.id===userCard.id));
    assert.ok(!updated.cards.some(c=>c.id===removed));
    assert.equal(E.installCatalog(restored,[expanded]),false);
    restored.decks=[];
    assert.equal(E.installCatalog(restored,[expanded]),false);
  }
});

test('adding Cambridge 18 and 19 does not overwrite Cambridge 20 progress',()=>{
  const db={version:1,decks:[]};
  E.installCatalog(db,packs.slice(0,1));
  const d=db.decks[0];
  d.cards[1]=E.rate(d.cards[1],2,1_800_000_000_000);
  assert.equal(E.installCatalog(db,packs),true);
  assert.equal(E.installCatalog(db,packs),false);
  assert.equal(db.decks.length,3);
  assert.equal(db.decks[0],d);
  assert.equal(d.cards[1].seen,1);
  assert.equal(d.contributor,'Nguyễn Bảo Ngọc');
});
