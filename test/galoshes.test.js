// The galoshes of the bazaar: what he has at first and what once the two men have met, the way that bends, the puddles, and what is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { LEFTS, MET, PAIR, STALL_GOODS, STALL_LOOKS, SWAP, SWAPPED, bought, galoshesOf } = await import('../world/stall-goods.js'), { wareOf, withKiosks } = await import('../world/kiosk-goods.js'), { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { STALLS, SELLERS, solids } = await import('../world/bazaar-plan.js'), { TALKS } = await import('../world/bazaar-talk.js'), { guests, partner } = await import('../bazaar-place.js');
const { FINE_GALOSHES, galoshShape } = await import('../world/galoshes.js'), { PULL, pulled } = await import('../galoshes.js'), { DEEP, cloud, poolAt } = await import('../world/pools.js'), { GALOSHES_AT, ROOMS, galoshesNear, place, switchAt } = await import('../world/flat-plan.js'), { JOG, WALK } = await import('../walk.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js');
const flags = withKiosks(places.flags), has = set => id => set.has(id), storyOf = set => ({ has:id=>set.has(id),over:()=>false,affords:()=>true }), stall = STALLS.find(s=>s.goods==='galoshes');
const lay = news => { const used = new Set(), many = {}, wares = GOODS.galoshes({ add(shape) { used.add(shape); many[shape] = (many[shape] ?? 0)+1; },box() {},bar() {} },{ w:stall.w,d:0.7,y:0.426,...news },()=>0.5); return { used,many,wares }; };

test('there are only left ones until the two have found each other',()=>{
  assert.ok(STALL_GOODS.includes(LEFTS) && STALL_GOODS.includes(PAIR) && STALL_LOOKS.includes(SWAP)); assert.equal(wareOf(SWAP.id),SWAP);
  const before = lay({}), after = lay({ met:true }), swap = lay({ met:true,lefts:true }); assert.deepEqual([before,after,swap].map(l=>l.wares.map(w=>w.id)),[[LEFTS.id],[PAIR.id],[SWAP.id]]); assert.ok(!before.used.has('galosh-right')); assert.ok(after.many['galosh-right']>=3);
  for (const { used,wares } of [before,after,swap]) { assert.ok(wares.seen); for (const s of wares) assert.ok(Math.abs(s.x)+s.w/2<=stall.w/2); for (const shape of used) assert.ok(GOODS_SHAPES[shape],shape); }
});

test('two left ones cost three lei, and one of them becomes a right one for nothing',()=>{
  const set = new Set(['paid']), rich = purse(flags,set), mine = () => pockets(flags,set).map(f=>f.id); assert.equal(galoshesOf(has(set)),null); assert.equal(SWAP.swaps(has(set)),undefined);
  set.add(bought(LEFTS)); assert.equal(galoshesOf(has(set)),'lefts'); assert.equal(purse(flags,set),rich-3); assert.deepEqual(mine(),[bought(LEFTS)]); assert.equal(SWAP.swaps(has(set)),SWAPPED);
  set.add(SWAPPED); assert.equal(galoshesOf(has(set)),'pair'); assert.equal(purse(flags,set),rich-3); assert.deepEqual(mine(),[SWAPPED]); assert.equal(SWAP.swaps(has(set)),undefined);
  assert.equal(galoshesOf(has(new Set([bought(PAIR)]))),'pair'); for (const id of ['galosh_lefts','galosh_pair']) assert.ok(existsSync(`textures/pockets/${id}.webp`),id);
});

test('whoever had the right ones is at one place at a time, and then beside the other',()=>{
  const set = new Set(['chapter_three']), at = () => [guests(storyOf(set)),partner(storyOf(set))].map(list=>list.filter(p=>p.name===TALKS.rights.name).length); assert.deepEqual(at(),[0,0]); set.add('loot_galoshes'); assert.deepEqual(at(),[1,0]); set.add(MET); assert.deepEqual(at(),[0,1]);
  const [one] = partner(storyOf(set)), other = SELLERS.find(p=>p.id==='bazaar-galoshes'); assert.equal(one.id,'bazaar-rights'); assert.ok(Math.hypot(one.x-other.x,one.z-other.z)>0.7 && Math.hypot(one.x-other.x,one.z-other.z)<1.2); assert.ok(Math.abs(one.z-other.z)<0.01);
  assert.ok(solids.every(o=>o.r ? Math.hypot(o.x-one.x,o.z-one.z)>o.r : Math.abs(o.x-one.x)>o.w/2 || Math.abs(o.z-one.z)>o.d/2)); for (const line of [other.lefts,other.swap,...one.talk]) assert.doesNotMatch(line.says,/[şţŞŢ]|[a-zăîșț]â[a-zăîșț]/);
  // Before that he shouts for himself, and afterwards he does not say that nobody has the right ones.
  assert.equal(other.talk[0].if,'!'+MET);
});

test('two left ones turn him slowly, and one key is stronger',()=>{
  assert.equal(pulled(0),0); assert.ok(Math.abs(pulled(WALK)-PULL)<1e-9); assert.ok(pulled(JOG)>PULL && pulled(JOG)<1.71*PULL); const round = 2*Math.PI*WALK/PULL; assert.ok(round>40 && round<120,`${round} m around`);
});

test('a foot is wet where the ground shows a puddle, and nowhere else',()=>{
  const asphalt = () => [1,0,0], slabs = () => [0,0,1]; let wet = 0, soaked = 0, all = 0, flags = 0; for (let x=-30;x<30;x+=0.5) for (let z=-30;z<30;z+=0.5) { all++; const p = poolAt(asphalt,x,z,1), some = poolAt(asphalt,x,z,0.6); assert.ok(p>=0 && p<=1); if (p>DEEP) wet++; if (some>DEEP) { soaked++; assert.ok(p>DEEP); } if (poolAt(slabs,x,z,1)>DEEP) flags++; assert.equal(poolAt(asphalt,x,z,0),0); }
  assert.ok(wet/all>0.05 && wet/all<0.6,`${wet/all}`); assert.ok(soaked<wet); assert.ok(flags<wet/4); let low = 1, high = 0; for (let i=0;i<4000;i++) { const v = cloud(0.37*i-600,0.61*i-900); low = Math.min(low,v); high = Math.max(high,v); } assert.ok(low>=0 && high<=1 && high-low>0.4);
});

test('they stand under the coats, and the switch beside them still works',()=>{
  const { a,b } = GALOSHES_AT, [a0,a1,b0,b1] = ROOMS.store; assert.ok(a-0.22>a0 && a+0.22<a1 && b-0.18>b0 && b+0.18<b1); const [gx,gz] = place(a,b), [x,z] = place(2.3,2.45), yaw = Math.atan2(x-gx,z-gz); assert.ok(galoshesNear({ x,z },yaw)); assert.ok(!galoshesNear({ x,z },yaw+Math.PI));
  let light = false; for (let turn=-3.14;turn<3.14;turn+=0.05) { const at = place(2.4,2.05), who = { x:at[0],z:at[1] }; if (switchAt(who,turn)?.room==='bath' && !galoshesNear(who,turn)) light = true; } assert.ok(light);
});

test('left and right are mirrored, whole, and light on the bed',()=>{
  const size = g => g.index.count/3, box = g => { g.computeBoundingBox(); return g.boundingBox; }, toe = g => { const p = g.attributes.position; let x = 0, z = 9; for (let i=0;i<p.count;i++) if (p.getZ(i)<z) { z = p.getZ(i); x = p.getX(i); } return x; };
  for (const set of [GOODS_SHAPES,FINE_GALOSHES]) for (const side of ['left','right']) { const made = set['galosh-'+side](); for (const list of Object.values(made.attributes)) assert.ok(list.array.every(Number.isFinite)); }
  const [left,right] = [1,-1].map(hand=>galoshShape({ hand })); assert.ok(toe(left)>0.008 && toe(right)<-0.008); assert.ok(Math.abs(box(left).max.x+box(right).min.x)<1e-6); const { min,max } = box(left); assert.ok(max.z-min.z>0.28 && max.z-min.z<0.36); assert.ok(max.y<0.11);
  assert.ok(size(galoshShape({ counter:true }))<=500,`${size(galoshShape({ counter:true }))}`); assert.ok(size(galoshShape({ plain:true }))<=200,`${size(galoshShape({ plain:true }))}`);
});
