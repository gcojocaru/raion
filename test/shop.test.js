import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { placed, inShop, shopSolids, ARRIVE, ROOM, COUNTER, SOAKED, SCALES } from '../world/shop-plan.js';
import { pushOut } from '../world/solid.js';
import { stairAt } from '../world/stair-plan.js';
import { CHAPTERS } from '../chapter.js';
import places from '../world/places.js';
import { holds } from '../talk.js';
import { LINE, KEEPER, PLACES, STRANGERS, standing, spotOf } from '../world/queue-plan.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { Scene } = await import('three'), { createShopping } = await import('../shopping.js'), { SCALE_SHAPES,WEIGHTS,CAT,REST,swing } = await import('../world/scales.js');

const cast = places.people.filter(p=>p.chapter===2);
// Everybody who is there, once these flags are set, one after another.
const stage = flags => { const has = new Set(['sugar_wanted','in_line','ira_behind','eight','tin','inside',...flags]); return cast.map(p=>[p,placed(p,has)]).filter(([p,one])=>one!==p).map(([,one])=>one); };
const STEPS = [[],['written'],['served'],['sugar'],['potatoes'],['home'],['sugar_got','chapter_two']];

test('in every part of the chapter each one has a place of their own, on free ground',()=>{
  const flags = [];
  for (const more of STEPS) {
    flags.push(...more); const all = stage(flags);
    for (const one of all) {
      const where = `${one.name} after ${flags.at(-1)}`;
      if (inShop(one)) { const [x,z] = pushOut(shopSolids,one.x,one.z,0.2); assert.ok(Math.hypot(x-one.x,z-one.z)<1e-6,`${where} stands in the furniture`); }
      for (const o of all) if (o!==one) assert.ok(Math.hypot(o.x-one.x,o.z-one.z)>0.55,`${where} stands in ${o.name}`);
    }
  }
  assert.equal(new Set(stage([]).map(p=>p.name)).size,13,'twelve customers and Iurii');
});
test('one arrives where nobody stands, and the floor of the shop is as high as its step',()=>{
  for (const [flag,at] of Object.entries(ARRIVE)) {
    const flags = flag==='door' ? [] : STEPS.slice(0,1+STEPS.findIndex(s=>s.includes(flag==='out' ? 'written' : flag))).flat();
    for (const one of stage(flags)) assert.ok(Math.hypot(one.x-at.x,one.z-at.z)>0.6,`${flag}: ${one.name}`);
  }
  assert.deepEqual([stairAt(ARRIVE.door.x,ARRIVE.door.z,0).height,stairAt(ARRIVE.door.x,ARRIVE.door.z,0).room,stairAt(ARRIVE.out.x,ARRIVE.out.z,0).room],[ROOM.height,'shop',undefined]);
});
test('the queue stands where the game begins, and nobody waits in a place of somebody else',()=>{
  const has = new Set(['sugar_wanted','in_line','ira_ahead']), out = [...cast.filter(p=>holds(p.if,has)).map(p=>placed(p,has)),...STRANGERS];
  for (const name of [...LINE.filter(n=>n!=='bag'),KEEPER]) assert.equal(out.filter(p=>p.name===name).length,1,name);
  LINE.forEach((name,i)=>{ const p = out.find(p=>p.name===name), at = standing(i,0); if (p) assert.ok(Math.hypot(p.x-at.x,p.z-at.z)<0.01,name); });
  const [,ira] = cast.filter(p=>p.name==='Ira'), all = [...out,{ name:'the hero',...spotOf(PLACES) }]; for (const a of all) for (const b of all) if (a!==b) assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>0.55,`${a.name} and ${b.name}`);
  assert.ok(Math.hypot(ira.x-spotOf(PLACES).x,ira.z-spotOf(PLACES).z)>0.7); for (const name of SOAKED) assert.ok(cast.some(p=>p.name===name),name);
});
test('from the door one gets to everybody in the hall, and never behind the counter',()=>{
  const step = 0.1, free = (i,j) => { const x = i*step, z = j*step, [a,b] = pushOut(shopSolids,x,z,0.2); return inShop({ x,z }) && Math.hypot(a-x,b-z)<1e-6; };
  const todo = [[Math.round(ARRIVE.door.x/step),Math.round(ARRIVE.door.z/step)]], been = new Set([todo[0].join()]);
  while (todo.length) { const [i,j] = todo.pop(); for (const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]) if (!been.has([a,b].join()) && free(a,b)) { been.add([a,b].join()); todo.push([a,b]); } }
  const reached = [...been].map(at=>at.split(',').map(v=>v*step)); assert.ok(reached.length>1000); assert.ok(reached.every(([x])=>x<COUNTER.x),'behind the counter');
  for (const one of stage([]).filter(p=>inShop(p) && p.name!=='Iurii')) assert.ok(reached.some(([x,z])=>Math.hypot(x-one.x,z-one.z)<0.6),one.name);
});
test('the door opens for whoever comes to be served, and for good once the chapter is over',()=>{
  const at = (x,z,...flags) => createShopping({ chapter:CHAPTERS[1],scene:new Scene(),folk:{ all:new Map() },walker:{ x,z,height:0 },story:{ has:id=>flags.includes(id) },turns:new Set(),gathering:false }).door.find(), served = ['tin','inside','served','sugar_got'];
  assert.equal(at(38.3,20.1),false); assert.equal(at(38.3,20.1,'tin_lost').does,'intră în magazin'); assert.equal(at(38.3,20.1,...served),false);
  assert.equal(at(38.3,20.1,...served,'chapter_two').does,'intră în magazin'); assert.equal(at(35,20.1,...served,'chapter_two'),false); assert.equal(at(ARRIVE.door.x,ARRIVE.door.z,...served,'chapter_two').does,'ieși din magazin');
});
test('the first time there is a card with the front of the shop behind it while it is built, and later one goes straight in, although it is built anew',async t=>{
  t.after(()=>delete globalThis.document); globalThis.document = { createElement:()=>({ append() {} }) };
  const cards = [], game = { chapter:CHAPTERS[1],scene:new Scene(),folk:{ all:new Map() },walker:{ x:38.3,z:20.1,height:0 },story:{ has:id=>['tin','inside','served','sugar_got','chapter_two'].includes(id) },turns:new Set(),sound:{ hinge() {} },mode:'walk',ready:true,shop:null,stockShop:()=>'building',clear() {},restage() {},face() {},through:(...what)=>cards.push(what) };
  const { door } = createShopping(game), pass = async() => { door.act(door.find()); const [says,move,,view,work] = cards.pop(); await move(); return { says:[says].flat().map(e=>e.textContent ?? e),view,work }; };
  const first = await pass(); assert.deepEqual(first.says,['Magazin nr. 14','Se deschide ușa…']); assert.equal(first.work(),'building'); assert.ok([...first.view.eye,...first.view.aim,first.view.fov].every(Number.isFinite));
  assert.ok(inShop(game.walker));
  for (const inside of [false,true]) { if (inside) game.walker.x = 38.3; const { says,view,work } = await pass(); assert.deepEqual([says,view,work],[[''],undefined,undefined]); assert.equal(inShop(game.walker),inside); }
});
test('Iurii is behind the counter when one comes back after the chapter, where one can talk to him',()=>{
  const all = stage(['written','served','sugar','potatoes','home','sugar_got','chapter_two']), iurii = all.find(p=>p.name==='Iurii'); assert.ok(inShop(iurii) && iurii.x>COUNTER.x);
  const [x,z] = pushOut(shopSolids,COUNTER.x-COUNTER.w/2-0.05,iurii.z,0.2); assert.ok(Math.hypot(x-iurii.x,z-iurii.z)<2);
});
test('the scales stand on the counter with their block of weights, and the needle shows what the cat weighs more than the weights',()=>{
  const across = name => { const g = SCALE_SHAPES[name](); g.computeBoundingBox(); return g.boundingBox; }, body = across('scaleBody'), end = COUNTER.z+COUNTER.d/2;
  assert.ok(body.max.x<SCALES.block[0]-0.116,'the block is beside them'); assert.ok(SCALES.z+SCALES.block[0]+0.116<end,'the block is on the counter'); assert.ok(Math.max(-body.min.z,body.max.z)<COUNTER.w/2);
  // The tray, the neck of the head and the plate do not touch, or it would never weigh right.
  const steel = SCALE_SHAPES.scaleSteel().attributes.position, low = []; for (let i=0;i<steel.count;i++) if (steel.getY(i)<SCALES.top+0.01) low.push(Math.abs(steel.getX(i)-SCALES.neck)); assert.ok(low.length && Math.min(...low)>0.057);
  assert.equal(WEIGHTS.reduce((a,b)=>a+b,REST),CAT); assert.ok(REST>0 && REST<1000,'on the dial'); assert.ok(Math.abs(swing(500))<1e-9 && swing(0)<swing(REST) && swing(REST)<swing(1000) && swing(5000)===swing(1000));
});
