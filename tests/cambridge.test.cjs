const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../engine');
const pack=require('../cambridge-ielts-20');
const pack21=require('../cambridge-ielts-21');

test('Cambridge IELTS 20 includes all 12 passages and 769 usable cards',()=>{
  assert.equal(pack.contributor,'Nguyễn Bảo Ngọc');
  assert.equal(pack.cards.length,769);
  assert.equal(new Set(pack.cards.map(c=>c.passage)).size,12);
  assert.equal(new Set(pack.cards.map(c=>c.id)).size,769);
  assert.ok(pack.cards.every(c=>c.front&&c.back&&c.ipa&&c.passage));
  assert.deepEqual(pack.cards[0],{
    id:'recall-cam20-1-1',front:'hoạt động về đêm',back:'nocturnal',
    ipa:'/nɒkˈtɜːnəl/',passage:'Test 1 · Passage 1: The kākāpō'
  });
});

test('Cambridge IELTS 21 includes 52 distinct entries per passage',()=>{
  assert.equal(pack21.id,'recall-cambridge-ielts-21-v1');
  assert.equal(pack21.cards.length,624);
  assert.equal(new Set(pack21.cards.map(c=>c.back.toLowerCase())).size,624);
  for(const passage of new Set(pack21.cards.map(c=>c.passage)))
    assert.equal(pack21.cards.filter(c=>c.passage===passage).length,52);
  assert.equal(new Set(pack21.cards.map(c=>c.passage)).size,12);
  assert.equal(new Set(pack21.cards.map(c=>c.id)).size,624);
  assert.ok(pack21.cards.every(c=>c.front&&c.back&&c.passage&&c.source));
  assert.deepEqual(pack21.cards[0],{
    id:'recall-cam21-1-1',back:'amass a fortune',front:'tích lũy một gia tài',
    passage:'Test 1 · Passage 1: The Davies Sisters',
    source:'https://ieltstrainingonline.com/practice-cam-21-reading-test-01/'
  });
});

test('Cambridge 21 upgrade preserves edits, reviews and deletions',()=>{
  const d=E.deck(pack21,true);
  d.cards=d.cards.filter(c=>pack21.baseIds.includes(c.id));
  assert.equal(d.cards.length,432);
  const deleted=d.cards.pop();
  const edited=d.cards[0]=E.rate({...d.cards[0],front:'Đã sửa'},3);
  const db={decks:[d],catalog:[d.id]};
  assert.ok(E.installCatalog(db,[pack21]));
  assert.equal(d.cards.length,623);
  assert.equal(d.cards[0],edited);
  assert.ok(!d.cards.some(c=>c.id===deleted.id));
  d.cards.pop();
  assert.equal(E.installCatalog(db,[pack21]),false);
  assert.equal(d.cards.length,622);
});

test('adding Cambridge 21 keeps Cambridge 20 cards and progress',()=>{
  const twenty=E.deck(pack,true);
  twenty.cards[0]=E.rate(twenty.cards[0],2,1_800_000_000_000);
  const db={version:1,decks:[twenty]};
  assert.equal(E.installCatalog(db,[pack,pack21]),true);
  assert.equal(db.decks.length,2);
  assert.equal(db.decks[0],twenty);
  assert.equal(twenty.cards[0].seen,1);
  assert.equal(db.decks[1].id,pack21.id);
});

test('catalog installation keeps existing decks and progress without reimporting',()=>{
  const old=E.deck({title:'Bộ cũ',cards:[{front:'xin chào',back:'hello'}]});
  const db={version:1,decks:[old]};
  assert.equal(E.installCatalog(db,[pack]),true);
  const installed=db.decks[1];
  installed.cards[0]=E.rate(installed.cards[0],2,1_800_000_000_000);
  const restored=E.library(JSON.parse(JSON.stringify(db)));
  assert.equal(E.installCatalog(restored,[pack]),false);
  assert.equal(restored.decks.length,2);
  assert.deepEqual(restored.decks[0],old);
  assert.deepEqual(restored.decks[1],installed);
});

test('sharing a deck preserves attribution and IPA but drops progress',()=>{
  const d=E.deck(pack,true);
  d.cards[0]=E.rate(d.cards[0],2,1_800_000_000_000);
  const shared=E.deck(JSON.parse(JSON.stringify(E.publicDeck(d))));
  assert.equal(shared.title,pack.title);
  assert.equal(shared.contributor,pack.contributor);
  assert.equal(shared.cards[0].ipa,pack.cards[0].ipa);
  assert.equal(shared.cards[0].passage,pack.cards[0].passage);
  assert.equal(shared.cards[0].seen,0);
});
