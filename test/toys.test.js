// The toys of the bazaar: what is bought goes home or to the children of Tamara, and at home it moves as such things do.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import places from '../world/places.js';
import { holds, offered, opening } from '../talk.js';
import { pockets } from '../pockets.js';
import { CHAPTERS, peopleOf } from '../chapter.js';
import { withKiosks } from '../world/kiosk-goods.js';
import { BRICK, TOYS, atHome, bought, given } from '../world/stall-goods.js';
import { DEEP, ROOMS, WINDOWS, GLASS, flatSolids, place } from '../world/flat-plan.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const pen = new Proxy(function() {},{ get:(_,key)=>key===Symbol.toPrimitive ? () => 0 : pen,set:() => true,apply:() => pen }); globalThis.document = { createElement:() => pen,createElementNS:() => pen };
const { LANE, REST, SILL, createToys, drive, drives, rock, roll } = await import('../toys-home.js'), { BALL, layToys } = await import('../world/toys.js'), { GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { STALLS } = await import('../world/bazaar-plan.js'), { Stock } = await import('../world/stock.js');
const flags = withKiosks(places.flags), [A0,A1,B0,B1] = ROOMS.living;

test('each toy lies on the stall once, beside the others, at a height from which one sees it, and every shape is there',()=>{
  const { w } = STALLS.find(s=>s.goods==='toys'), stock = new Stock({},GOODS_SHAPES), wares = layToys(stock,{ w,y:0.426 },()=>0.5); assert.deepEqual(wares.map(s=>s.id),[...TOYS,BRICK].map(t=>t.id));
  wares.reduce((a,b)=>{ assert.ok(b.x-b.w/2>=a.x+a.w/2,b.id); return b; }); for (const s of wares) assert.ok(Math.abs(s.x)+s.w/2<=w/2 && s.y-s.h/2>=0.42,s.id);
  for (const key of stock.batches.keys()) assert.equal(typeof stock.shapes[key.split(' ')[0]],'function',key);
});

test('a toy is in the pockets until it is at home or given away, and all of it begins again with chapter 2',()=>{
  for (const t of TOYS) { assert.equal(flags.find(f=>f.id===bought(t)).lei,-t.lei); assert.equal(pockets(flags,new Set([bought(t)])).length,1); for (const id of [atHome(t),given(t)]) { const flag = flags.find(f=>f.id===id); assert.equal(flag.takes,bought(t),id); assert.equal(flag.chapter,2); assert.equal(pockets(flags,new Set([bought(t),id])).length,0); } assert.doesNotMatch(t.name+t.says,/[şţŞŢ]/); }
});

test('Tamara asks about a toy once one can have bought it, takes one and only one, and otherwise talks as before',()=>{
  // The money comes in chapter 2 and the trolleybus runs when it is over, so it is the Tamara of that chapter.
  const tamara = peopleOf(CHAPTERS[1],places.people).find(p=>p.name==='Tamara'), said = new Set(), set = new Set(['chapter_one','served','chapter_two']), story = { has:id=>set.has(id),heard:(_,line)=>said.has(line),over:()=>false,affords:()=>true };
  const before = opening(tamara,story)?.id; assert.notEqual(before,'T1'); set.add(bought(TOYS[2])).add(bought(TOYS[4])).add(atHome(TOYS[4])); const line = opening(tamara,story); assert.equal(line.id,'T1');
  // He may keep it, and she asks again the next time.
  said.add('T1'); assert.equal(opening(tamara,story).id,'T1'); const open = offered(line,story,tamara); assert.deepEqual(open.map(r=>r.set),[given(TOYS[2]),undefined]);
  set.add(open[0].set); said.add('T2').add('T3'); assert.equal(opening(tamara,story)?.id,before); set.add(bought(TOYS[0])); assert.equal(opening(tamara,story)?.id,before); assert.equal(pockets(flags,set).length,1);
  for (const t of TOYS) { assert.ok(holds(line.if,{ has:id=>['chapter_two',bought(t)].includes(id) }),t.id); assert.ok(!holds(line.if,{ has:id=>['chapter_two',bought(t),atHome(t)].includes(id) }),t.id); }
});

test('what stands on the sill fits there, and the lane of the car is free from end to end',()=>{
  const at = Object.values(SILL).sort((a,b)=>a-b); at.reduce((a,b)=>{ assert.ok(b-a>0.2); return b; }); for (const a of at) assert.ok(Math.abs(a-WINDOWS[1])<GLASS.half-0.08);
  for (let b=LANE.to;b<=LANE.from;b+=0.05) { const [x,z] = place(LANE.a,b); assert.ok(b>B0+0.09 && b<B1-0.09); for (const s of flatSolids) { const c = Math.abs(Math.cos(s.turn))>0.5; assert.ok(Math.abs(x-s.x)>(c ? s.w : s.d)/2+0.05 || Math.abs(z-s.z)>(c ? s.d : s.w)/2+0.09,`${b}`); } }
  assert.ok(Math.abs(LANE.a-REST.a)>0.15); assert.equal(drive(0),-0); assert.equal(drive(drives),1); assert.ok(drive(0.4)<0); let last = drive(0.55); for (let t=0.6;t<=drives;t+=0.05) { assert.ok(drive(t)>=last); last = drive(t); }
  assert.ok(rock(0.18)>1.2); assert.equal(rock(6),0); assert.ok([1,2,3].every(t=>Math.abs(rock(t))<1.25));
});

test('the ball rolls away from whoever walks into it, stays in the room and out of the furniture, and comes to rest',()=>{
  let n = 7; const random = () => (n = (n*16807)%2147483647)/2147483647, R = BALL/2;
  for (let round=0;round<60;round++) {
    const ball = { ...REST,va:0,vb:0 };
    for (let kick=0;kick<6;kick++) { const a = 6.28*random(), from = { a:ball.a+0.2*Math.cos(a),b:ball.b+0.2*Math.sin(a),reach:0.34,speed:1.4+2*random() }, was = { ...ball }; roll(ball,0.02,[from]); assert.ok(Math.hypot(ball.va,ball.vb)>1); for (let t=0;t<9;t+=0.05) { roll(ball,0.05); assert.ok(ball.a>=A0+R-1e-9 && ball.a<=A1-R+1e-9 && ball.b>=B0+R-1e-9 && ball.b<=B1-R+1e-9,JSON.stringify([was,ball])); } assert.equal(Math.hypot(ball.va,ball.vb),0); }
  }
  const still = roll({ ...REST,va:0,vb:0 },0.1,[{ a:REST.a+0.1,b:REST.b,reach:0.34,speed:0 }]); assert.equal(still.a,REST.a);
});

test('F at the window puts one down after the other, and then plays with what one looks at',()=>{
  const set = new Set(TOYS.map(bought)), [x,z] = place(4.5,DEEP-0.8), heard = [], shown = [], sound = new Proxy({},{ get:(_,key)=>()=>heard.push(key) });
  const game = { story:{ has:id=>set.has(id),set:id=>set.add(id) },sound,walker:{ x,z,speed:0 },yaw:0,held:new Set(),turn() {},flat:{ toys:{ turn() {},show:(ids,how)=>shown.push([ids,how]) } } }, toys = createToys(game), F = () => { const what = toys.offer.find(); if (what) toys.offer.act(what); return what?.does; };
  assert.deepEqual(TOYS.map(F),['pune găinușa la geam','pune mingea pe jos','pune mașinuța pe jos','pune nevaleașca la geam','pune păpușa la geam']); assert.equal(pockets(flags,set).length,0); toys.step(0.02); assert.deepEqual(shown.at(-1)[0],TOYS.map(t=>t.id));
  assert.equal(F(),'culcă nevaleașca'); toys.step(0.18); assert.ok(shown.at(-1)[1].lean>1); assert.equal(F(),'întoarce găinușa'); for (let t=0;t<10;t+=0.02) toys.step(0.02); assert.equal(shown.at(-1)[1].wound,0); assert.equal(shown.at(-1)[1].lean,0);
  // The car is at the other end afterwards, and comes back from there.
  for (const end of [LANE.to,LANE.from]) { const at = toys.at.car; [game.walker.x,game.walker.z] = place(at.a-0.6,at.b); game.yaw = -Math.PI/2; assert.equal(F(),'trage mașinuța înapoi'); for (let t=0;t<4;t+=0.02) toys.step(0.02); assert.ok(Math.abs(toys.at.car.b-end)<1e-6); }
  game.flat = null; toys.step(0.02);
});
