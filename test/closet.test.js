import test from 'node:test';
import assert from 'node:assert/strict';
import places from '../world/places.js';
import { readCharacter, BOTTOMS, FOOTWEAR, HATS, JACKETS, TOPS } from '../character/character.js';
import { FIRST } from '../people.js';
import { BASIC, GIFTS, asMan, comeBack, clothesOf, basics, owned, choosy, wears, isOn, putOn, undone } from '../closet.js';
import { withKiosks } from '../world/kiosk-goods.js';
import { STALL_WARES } from '../world/stall-goods.js';
import { opening, offered, lineAt } from '../talk.js';
import { closetAt, WARDROBE, place, THINGS, flatSolids } from '../world/flat-plan.js';
import { pushOut } from '../world/solid.js';
import { HOME } from '../world/stair-plan.js';

const pieces = (own,...set) => Object.fromEntries(owned(own,new Set(set)).map(([key,all])=>[key,all.map(([piece])=>piece)]));

test('the hero is a man in basic clothes, and a saved woman keeps all but the skirt',()=>{
  assert.deepEqual(clothesOf(FIRST),BASIC); assert.deepEqual(clothesOf(readCharacter(FIRST)),BASIC);
  for (const [key,list] of basics()) assert.ok(list.some(([piece,colour])=>piece===BASIC[key] && Object.values(BASIC).includes(colour)),key);
  const her = readCharacter({ ...FIRST,body:'female',hairStyle:'braid',height:164,jacket:'coat',bottom:'plaid skirt',trousers:'#7a2a22' });
  assert.deepEqual(asMan(her),{ ...her,body:'male',bottom:'track pants' }); assert.deepEqual(asMan(readCharacter(FIRST)),readCharacter(FIRST));
});

test('who comes back finds what they wore, and only a story not yet begun starts in basic clothes',()=>{
  const first = readCharacter(FIRST), old = readCharacter({ ...FIRST,jacket:'leather',hat:'beanie' }), begin = { look:first,own:BASIC };
  assert.deepEqual(comeBack(null,null,false,FIRST),begin); assert.deepEqual(comeBack(old,null,false,FIRST),begin);
  assert.deepEqual(comeBack(old,null,true,FIRST),{ look:old,own:clothesOf(old) });
  // The hero everyone had before, whom nobody ever changed.
  const { look,own } = comeBack(null,null,true,FIRST); assert.deepEqual([look.jacket,look.top,look.bottom,own.jacket],['denim','striped shirt','jeans','denim']);
  // Now in other clothes than the story began in, which are still there.
  assert.deepEqual(comeBack(old,BASIC,true,FIRST),{ look:old,own:BASIC });
});

test('the wardrobe adds two pieces without replacing owned clothes or gifts',()=>{
  assert.deepEqual(pieces(BASIC).jacket,['none','anorak','cardigan']);
  assert.deepEqual(pieces(BASIC).top,['tee']); assert.ok(choosy(owned(BASIC,new Set())));
  assert.deepEqual(pieces(BASIC,'clothes').jacket,['none','denim','anorak','cardigan']);
  assert.deepEqual(pieces(BASIC,'clothes').top,['tee','cable sweater']);
  const old = { ...BASIC,jacket:'leather',hat:'beanie' }; assert.ok(choosy(owned(old,new Set())));
  assert.deepEqual(pieces(old,'clothes').jacket,['none','leather','denim','anorak','cardigan']);
  assert.deepEqual(pieces(old,'clothes').hat,['none','beanie']);
  for (const [piece,colour] of [['anorak','#657987'],['cardigan','#69634b']]) {
    assert.deepEqual(readCharacter({ ...FIRST,jacket:piece,jacketColour:colour }).jacket,piece);
    assert.equal(Object.fromEntries(owned({ ...BASIC,jacket:piece,jacketColour:colour },new Set())).jacket.filter(([p,c])=>p===piece && c===colour).length,1);
  }

   for (const [id,list] of Object.entries(GIFTS)) { assert.ok(withKiosks(places.flags).some(f=>f.id===id),id); for (const [key,piece] of list) assert.ok({ jacket:JACKETS,top:TOPS,bottom:BOTTOMS,hat:HATS,footwear:FOOTWEAR }[key].includes(piece)); }
  const [[,jacket,colour]] = GIFTS.clothes; assert.deepEqual([wears(BASIC,'clothes'),wears({ ...BASIC,jacket,jacketColour:colour },'clothes'),wears({ ...BASIC,jacket },'clothes')],[false,true,false]);
});

test('jeans from the bazaar hang in the wardrobe, and are gone when the chapter starts again',()=>{
  const [ware] = STALL_WARES, id = 'stall_'+ware.id, look = readCharacter({ ...FIRST,...putOn(ware.wears) }), bottoms = (...set) => Object.fromEntries(owned(BASIC,new Set(set))).bottom ?? [];
  assert.ok(isOn(look,ware.wears)); assert.ok(!isOn(FIRST,ware.wears)); assert.ok(bottoms(id).some(([piece,colour])=>piece===ware.wears[1] && colour===ware.wears[2])); assert.ok(!bottoms().some(([,colour])=>colour===ware.wears[2]));
  assert.equal(undone(look,BASIC,new Set([id])),look); assert.deepEqual(clothesOf(undone(look,BASIC,new Set())),BASIC); const other = { ...look,trousers:'#123456' }; assert.equal(undone(other,BASIC,new Set()),other);
  // Whoever began the story in the very same pair keeps it.
  const same = clothesOf(look); assert.equal(undone(look,same,new Set()),look);
});

test('tanti Liuba gives the clothes after the good news, whatever one answers, and looks at them later',()=>{
  const liuba = places.people.find(p=>p.name==='Tanti Liuba'), { talk } = liuba, first = (...set) => opening(liuba,{ has:id=>set.includes(id),heard:()=>false }).id;
  assert.deepEqual([first('letter_told'),first('letter_told','clothes'),first('letter_told','clothes','clothes_on')],['6','11','12']);
  const with_ = { has:id=>id==='letter_told',over:()=>false,affords:()=>true };
  // Every way through ends with the gift.
  (function follow(id,path = []) { assert.ok(!path.includes(id)); for (const r of offered(lineAt(talk,id),with_)) if (r.to) follow(r.to,[...path,id]); else assert.equal(r.set,'clothes'); })('6');
});

test('the wardrobe opens for who stands before it and looks at it, and not through the wall',()=>{
  const [a,b] = THINGS.wardrobe, [wx,wz] = place(a,b), at = (x,z,back = 0) => closetAt({ x,z },Math.atan2(x-wx,z-wz)+back);
  const [x,z] = pushOut(flatSolids,WARDROBE.x,WARDROBE.z,0.28,HOME.height); assert.ok(at(x,z)); assert.ok(!at(x,z,Math.PI));
  assert.ok(!at(...place(5.8,4.6)));
});
