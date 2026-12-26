// The sausages of the bazaar: what is for tasting and what costs money, what is in the hand, the old man in the smoke and the money that comes back, the ring at home and its slices, and what the hands do.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { ATE_BREAD, FED, HOT, REPAID, RING, SAUSAGE, SLICED, STALL_GOODS, STALL_LOOKS, TASTE, atHome, ateHot, ateSlice, bought, catSlice, hotOnes, sliced, slices } = await import('../world/stall-goods.js'), { nextOf, wareOf, withKiosks } = await import('../world/kiosk-goods.js'), { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { CUSTOMERS, SELLERS, STALLS, THINGS, at, solids } = await import('../world/bazaar-plan.js'), { TALKS } = await import('../world/bazaar-talk.js');
const { BITES, BOARD, FINE_SAUSAGES, GRILL, KNIFE, SAUSAGE_SHAPES, SLICES, ringEnd } = await import('../world/sausages.js'), { BITE, SHARE, SPEAR, carried, perform } = await import('../character/acts.js'), { RING_AT, ROOMS, SWITCHES, place, ringNear } = await import('../world/flat-plan.js'), { ROOM, SCALES, SLICE_AT } = await import('../world/shop-plan.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js'), { opening } = await import('../talk.js');
const flags = withKiosks(places.flags), has = set => id => set.has(id), hot = n => 'stall_sausage_hot_'+n;

test('two pieces are free, and there is one hot sausage at a time',()=>{
  assert.ok(STALL_GOODS.includes(SAUSAGE) && STALL_GOODS.includes(RING) && STALL_LOOKS.includes(TASTE)); assert.equal(wareOf(TASTE.id),TASTE); assert.equal(TASTE.lei,undefined);
  const set = new Set(), next = () => TASTE.tastes(has(set)); for (let i=1;i<=3;i++) { assert.equal(next(),'tasted_sausage_'+i); set.add(next()); } assert.equal(next(),undefined); assert.equal(purse(flags,set),0); assert.deepEqual(pockets(flags,set),[]);
  assert.equal(SAUSAGE.waits(has(set)),false); set.add(hot(1)); assert.equal(SAUSAGE.waits(has(set)),true); set.add(ateHot(1)); assert.equal(SAUSAGE.waits(has(set)),false); assert.equal(nextOf(SAUSAGE,has(set)),hot(2)); assert.deepEqual(pockets(flags,set),[]); assert.equal(HOT.length,SAUSAGE.series.length);
});

test('whoever feeds the old man has half his bread and all his money',()=>{
  const set = new Set(['paid']), before = purse(flags,set); assert.ok(before>=3); set.add(hot(1)); assert.equal(purse(flags,set),before-3); set.add(ateHot(1)); set.add(FED); assert.deepEqual(hotOnes(has(set)),[]); assert.deepEqual(pockets(flags,set).map(f=>f.id),[FED]); set.add(REPAID); assert.equal(purse(flags,set),before); set.add(ATE_BREAD); assert.deepEqual(pockets(flags,set),[]);
  const old = CUSTOMERS.find(p=>p.id==='bazaar-smoke'), seller = SELLERS.find(p=>p.id==='bazaar-sausages'); assert.ok(old.bread && old.talk.length && seller.taste && seller.fed);
  // Once he has eaten he no longer says that he came for the smell alone.
  const story = set => ({ has:id=>set.has(id),over:()=>false,affords:()=>true }); assert.ok(opening(old,story(new Set()))); assert.ok(!opening(old,story(new Set([FED]))));
  // He stands beside the grill and in nobody's way, neither in the table's nor in that of whoever looks at the goods.
  const stall = STALLS.find(s=>s.goods==='sausages'), grill = at(stall,GRILL[0],0), table = THINGS.find(t=>t.kind==='high'); assert.ok(Math.hypot(old.x-grill.x,old.z-grill.z)<1.4); assert.ok(Math.hypot(old.x-table.x,old.z-table.z)>0.5); assert.ok(old.x>stall.x+stall.w/2);
  assert.ok(solids.every(o=>o.r ? Math.hypot(o.x-old.x,o.z-old.z)>o.r+0.1 : Math.abs(o.x-old.x)>o.w/2 || Math.abs(o.z-old.z)>o.d/2));
  for (const line of [seller.taste,seller.fed,old.bread,...old.talk]) assert.doesNotMatch(line.says,/[şţŞŢ]|[a-zăîșț]â[a-zăîșț]/);
});

test('the ring goes from the pocket to its nail, and each slice is eaten or left for the cat',()=>{
  const set = new Set([bought(RING)]), mine = () => pockets(flags,set).map(f=>f.id); assert.deepEqual(mine(),[bought(RING)]); set.add(atHome(RING)); assert.deepEqual(mine(),[]); assert.equal(SLICED.length,SLICES);
  set.add(sliced(1)); set.add(sliced(2)); assert.deepEqual(slices(has(set)),[1,2]); set.add(ateSlice(1)); assert.deepEqual(slices(has(set)),[2]); set.add(catSlice(2)); assert.deepEqual(mine(),[]);
  const { a,b } = RING_AT, [a0,a1] = ROOMS.kitchen, [x,z] = place(a,b+0.9); assert.ok(a>a0+0.2 && a<a1-0.2); assert.ok(ringNear({ x,z },Math.PI)); assert.ok(!ringNear({ x,z },0)); const [hx,hz] = place(2.2,2.2); for (let yaw=-3;yaw<3;yaw+=0.3) assert.ok(!ringNear({ x:hx,z:hz },yaw)); assert.ok(SWITCHES.every(s=>s.room!=='kitchen' || Math.hypot(s.a-a,s.b-b)>1));
  assert.ok(Math.abs(SLICE_AT[1]-(ROOM.height+0.98+SCALES.top))<0.01); assert.ok(Math.abs(SLICE_AT[0]-SCALES.x)<0.2 && Math.abs(SLICE_AT[2]-(SCALES.z+SCALES.tray))<0.16);
});

test('what is drawn of them is whole, light on the stall, and shorter with each bite',()=>{
  const size = g => (g.index ?? g.attributes.position).count/3, sums = {}; for (const [kind,all] of [['far',SAUSAGE_SHAPES],['near',FINE_SAUSAGES]]) for (const [name,make] of Object.entries(all)) { const g = make(); (sums[kind] ??= {})[name] = g; for (const list of Object.values(g.attributes)) assert.ok(list.array.every(Number.isFinite),name); const { position:p } = g.attributes; for (let i=0;i<(g.index?.count ?? 0);i++) assert.ok(g.index.array[i]<p.count); }
  assert.ok(size(sums.far.wurst)<=100); assert.ok(size(sums.far.wurstring)<=240); const long = n => { sums.near[n].computeBoundingBox(); const { min,max } = sums.near[n].boundingBox; return max.x-min.x; }; for (let i=1;i<BITES-1;i++) assert.ok(long('wurst'+i)<long('wurst'+(i+1))); assert.ok(long('wurst'+(BITES-1))<long('wurst')); assert.ok(ringEnd(1)[0][1]<0);
  const used = new Set(), { w } = STALLS.find(s=>s.goods==='sausages'), wares = GOODS.sausages({ add:shape=>used.add(shape),box() {},bar() {} },{ w,d:0.9,y:0.84 },()=>0.5); assert.deepEqual(wares.map(s=>s.id),[RING.id,TASTE.id,SAUSAGE.id]); assert.ok(wares.seen); for (const s of wares) assert.ok(Math.abs(s.x)+s.w/2<=w/2,s.id); for (const shape of used) if (!['cone','ring','tube','box','ball'].includes(shape)) assert.ok(GOODS_SHAPES[shape],shape);
  assert.ok(Math.abs(KNIFE[0]-BOARD[0])<0.1); for (const id of ['hot','ring','bread','slice']) assert.ok(existsSync(`textures/pockets/sausage_${id}.webp`),id);
});

test('the hands bite, hold a piece out and break the bread without a jump',()=>{
  for (const act of ['plate','bite','share']) assert.ok(carried(act),act); const far = (a,b) => Math.max(...['right','left'].flatMap(side=>a[side] && b[side] ? a[side].slice(0,8).map((v,i)=>Math.abs(v-b[side][i])) : [0]));
  for (const [does,long] of [['bite',BITE.ends],['spear',SPEAR.ends],['serve',SPEAR.ends],['share',SHARE.ends]]) for (let t=0.02,last = perform({ does,at:0 },'male',0);t<long;t+=0.02) { const now = perform({ does,at:t },'male',t); assert.ok(far(now,last)<0.3,`${does} ${t.toFixed(2)} ${far(now,last)}`); last = now; }
  assert.ok(BITE.takes<BITE.at && BITE.at<BITE.puts && SPEAR.grips<SPEAR.taken && SPEAR.taken<SPEAR.back && SHARE.has<SHARE.lays && SHARE.lays<SHARE.breaks && SHARE.breaks<SHARE.gone);
});
