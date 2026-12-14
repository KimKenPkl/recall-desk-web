const test=require('node:test');
const assert=require('node:assert/strict');
const capture=require('../capture');
const engine=require('../engine');

test('capture parses bounded text and strips sensitive URL parts',()=>{
  const params=new URLSearchParams({word:'  break\n the bank ',source:'https://user:pass@example.org/read?key=secret#id'});
  assert.deepEqual(capture.parse(`#capture?${params}`),{word:'break the bank',source:'https://example.org/read'});
  assert.deepEqual(capture.parse('#capture?word=hello&source=javascript%3Aalert(1)'),{word:'hello',source:''});
  assert.equal(capture.parse('#capture?word='+'a'.repeat(241)),null);
});

test('capture stores a card on confirmation and rejects duplicates',()=>{
  const db={version:1,decks:[]}, entry={front:'mưa lớn',back:'heavy rain'};
  const result=capture.save(db,engine,entry);
  assert.equal(result.status,'ok');
  assert.equal(db.decks.length,0);
  assert.equal(result.deck.cards[0].back,entry.back);
  assert.equal(capture.save(result.next,engine,{...entry,back:'Heavy rain!'}).status,'duplicate');
});
