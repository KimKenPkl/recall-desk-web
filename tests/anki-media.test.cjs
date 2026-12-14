const test=require('node:test');
const assert=require('node:assert/strict');
const Recall=require('../engine');

test('Anki media references survive local persistence but are not shared as portable media',()=>{
  const valid={key:'import-1/42',kind:'audio',side:'back',name:'hello.mp3'};
  const deck=Recall.deck({title:'Anki',cards:[{front:'xin chào',back:'hello',media:[
    valid,
    {key:'https://example.com/1',kind:'audio',side:'back'},
    {key:'import-1/43',kind:'script',side:'back'},
    {key:'import-1/44',kind:'image',side:'other'}
  ]}]},true);
  assert.deepEqual(deck.cards[0].media,[valid]);
  assert.deepEqual(Recall.library(JSON.parse(JSON.stringify({version:1,decks:[deck]}))).decks[0],deck);
  assert.equal(Recall.publicDeck(deck).cards[0].media,undefined);
});
