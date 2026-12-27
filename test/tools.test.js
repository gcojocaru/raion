// The tools of the bazaar: what the old man sells, buys and keeps, which bulb is where, what is written in the hall, and where a nail goes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { BULB, BULBS, HAMMER, OIL, OILED, PLANE, STALL_GOODS, WANTED, goodBulbs, putBack, soldOn, taken } = await import('../world/stall-goods.js'), { nextOf, wareOf, withKiosks } = await import('../world/kiosk-goods.js'), { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { SELLERS, STALLS } = await import('../world/bazaar-plan.js'), { TALKS } = await import('../world/bazaar-talk.js');
const { FINE_TOOLS, TOOL_SHAPES } = await import('../world/tools.js'), { BLOWS, HANGS, IN, NAILED, OUT, SWAP, darkFloors, noted } = await import('../tools.js'), { LAMPS } = await import('../world/stairwell.js'), { NAILS, ROOMS, nailAt, place } = await import('../world/flat-plan.js'), { PICTURE } = await import('../world/tools-home.js'), { room } = await import('../photos.js');
const { carried, perform } = await import('../character/acts.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js');
const flags = withKiosks(places.flags), has = set => id => set.has(id);

test('he sells three things, keeps one and buys one, and all five lie on his sheet',()=>{
  assert.deepEqual([BULB,OIL,HAMMER].map(w=>[STALL_GOODS.includes(w),w.lei]),[[true,1],[true,2],[true,4]]); for (const w of [PLANE,WANTED]) { assert.ok(!STALL_GOODS.includes(w)); assert.equal(wareOf(w.id),w); }
  const used = new Set(), { w } = STALLS.find(s=>s.goods==='tools'), wares = GOODS.tools({ add:shape=>used.add(shape),box() {},bar() {} },{ w,d:1,y:0.018 },()=>0.5); assert.deepEqual(wares.map(s=>s.id),[BULB,OIL,HAMMER,PLANE,WANTED].map(w=>w.id)); assert.ok(wares.seen);
  for (const shape of used) if (!['cone','ring','tube','box','ball'].includes(shape)) assert.ok(GOODS_SHAPES[shape],shape); for (const s of wares) assert.ok(Math.abs(s.x)+s.w/2<w/2+0.01,s.id);
  for (const one of [BULB,OIL,HAMMER,PLANE,WANTED]) assert.doesNotMatch(one.name+one.says,/[şţŞŢ]/); const lines = TALKS.tools; for (const key of [BULB.brings,WANTED.brings,PLANE.keeps]) { assert.ok(lines[key].says,key); assert.doesNotMatch(lines[key].says,/[şţŞŢ]/); assert.ok(SELLERS.find(p=>p.id==='bazaar-tools')[key]); }
  for (const id of ['tools_bulb','tools_good','tools_oil','tools_hammer']) assert.ok(existsSync(`textures/pockets/${id}.webp`),id);
});

test('what is drawn of them is whole, and light on the stall',()=>{
  const size = g => (g.index ?? g.attributes.position).count/3; assert.ok(size(TOOL_SHAPES.pear())<=120); assert.ok(size(TOOL_SHAPES.blade())<200);
  for (const make of [...Object.values(TOOL_SHAPES),...Object.values(FINE_TOOLS)]) { const g = make(); for (const list of Object.values(g.attributes)) assert.ok(list.array.every(Number.isFinite)); const { position:p } = g.attributes; for (let i=0;i<(g.index?.count ?? 0);i++) assert.ok(g.index.array[i]<p.count); }
});

test('a burnt bulb becomes a good one on the stairs, and that one is sold or put back',()=>{
  const set = new Set(['paid','stall_tools_bulb_1']), mine = () => pockets(flags,set).filter(f=>/bulb/.test(f.id)).map(f=>f.id), before = purse(flags,set); assert.deepEqual(mine(),['stall_tools_bulb_1']); assert.equal(WANTED.wants(has(set)),undefined);
  set.add(taken(1)); assert.deepEqual(mine(),[taken(1)]); assert.deepEqual(goodBulbs(has(set)),[1]); assert.equal(WANTED.wants(has(set)),soldOn(1)); assert.deepEqual(darkFloors(has(set),{ 1:2 }),[{ n:1,floor:2 }]);
  const sold = new Set([...set,soldOn(1)]); assert.equal(purse(flags,sold),before+WANTED.lei); assert.deepEqual(goodBulbs(has(sold)),[]); assert.equal(darkFloors(has(sold),{}).length,1); assert.ok(!pockets(flags,sold).some(f=>f.id===taken(1)));
  set.add(putBack(1)); assert.deepEqual(mine(),[]); assert.deepEqual(darkFloors(has(set),{}),[]); assert.equal(WANTED.wants(has(set)),undefined);
  // One for each landing, and no more.
  assert.equal(LAMPS.length,BULBS.length); for (const n of BULBS) set.add('stall_tools_bulb_'+n); assert.equal(nextOf(BULB,has(set)),undefined); for (const id of [...BULBS.flatMap(n=>[taken(n),soldOn(n),putBack(n)]),...Object.values(OILED)]) assert.equal(flags.find(f=>f.id===id)?.chapter,2,id);
});

test('after the second bulb somebody writes on a sheet of paper, and thanks once all are back',()=>{
  const set = new Set([taken(1)]); assert.equal(noted(has(set)),0); set.add(taken(3)); assert.equal(noted(has(set)),1); set.add(putBack(1)); assert.equal(noted(has(set)),1); set.add(putBack(3)); assert.equal(noted(has(set)),2);
  const one = new Set([taken(1),putBack(1)]); assert.equal(noted(has(one)),0);
});

test('six nails go into free walls of the living room, and one means the one before one’s eyes',()=>{
  assert.equal(NAILS.length,6); const [a0,a1] = ROOMS.living; for (const n of NAILS) { assert.ok(n.a>a0 && n.a<=a1 && n.y>1.4 && n.y<1.8); const [x,z] = place(n.a,n.b), at = { x:x+Math.sin(n.turn),z:z+Math.cos(n.turn) }; assert.equal(nailAt(at,n.turn),n); assert.ok(!nailAt(at,n.turn+Math.PI)); }
  for (const [i,p] of NAILS.entries()) for (const q of NAILS.slice(i+1)) assert.ok(Math.hypot(p.a-q.a,p.b-q.b)>PICTURE[0]+0.05); assert.ok(OUT<IN && IN<SWAP && BLOWS.at(-1)<HANGS && HANGS<NAILED);
  // What hangs on the wall is the last to go when there are too many pictures.
  const list = [{ id:1,state:'print',hung:0 },{ id:2,state:'print' },{ id:3,state:'print' }]; assert.deepEqual(room(list,2).gone.map(p=>p.id),[2]);
});

test('he reaches up to the bar of the swings without a jump, and both hands are free again',()=>{
  assert.ok(carried('reach')); const far = (a,b) => Math.max(...['right','left'].flatMap(side=>a[side] && b[side] ? a[side].slice(0,8).map((v,i)=>Math.abs(v-b[side][i])) : [0]));
  for (let t=0.02,last = perform({ does:'reach',at:0 },'male',0);t<2.8;t+=0.02) { const now = perform({ does:'reach',at:t },'male',t); assert.ok(far(now,last)<0.3,t.toFixed(2)); last = now; } assert.ok(far(perform({ does:'reach',at:0 },'male',0),perform({ does:'reach',at:2.8 },'male',2.8))<0.02);
});
