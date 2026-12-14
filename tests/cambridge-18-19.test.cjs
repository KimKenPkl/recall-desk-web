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
    assert.ok(groups.every(group=>group.length===12));
    assert.ok(deck.cards.every(c=>c.passage&&c.front&&c.back));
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
