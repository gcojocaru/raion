// The chrysanthemums of the bazaar: how they stand in their buckets, that she sells no even number, who takes one and what they say, and what is left for the jar at home.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { FLOWERS, FREE_STEMS, STEMS, gone, jarred } = await import('../world/stall-goods.js'), { boughtAs, withKiosks } = await import('../world/kiosk-goods.js'), { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { SELLERS, STALLS } = await import('../world/bazaar-plan.js'), { TALKS } = await import('../world/bazaar-talk.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js');
const { THANKS, carried, evened, wearers } = await import('../flowers.js'), { FINE_FLOWERS, FLOWER_SHAPES, sprig, spread } = await import('../world/flowers.js'), { OFFER, TAKE, carried:walks, perform } = await import('../character/acts.js'), { JAR_AT, WINDOWS, GLASS } = await import('../world/flat-plan.js'), { SILL } = await import('../toys-home.js');
const flags = withKiosks(places.flags), has = set => id => set.has(id), nth = (id,...n) => n.map(n=>`stall_flower_${id}_${n}`);

test('every colour has a bucket of its own on the sheet, and costs one leu a stem',()=>{
  const used = new Set(), { w } = STALLS.find(s=>s.goods==='flowers'), wares = GOODS.flowers({ add:shape=>used.add(shape),box() {},bar() {} },{ w,d:1,y:0.018 },()=>0.5); assert.deepEqual(wares.map(s=>s.id),FLOWERS.map(f=>f.id));
  wares.reduce((a,b)=>{ assert.ok(b.x-b.w/2>=a.x+a.w/2,b.id); return b; }); for (const s of wares) assert.ok(Math.abs(s.x)+s.w/2<=w/2+0.001,s.id); for (const shape of used) if (!['cone','ring','tube','box'].includes(shape)) assert.ok(GOODS_SHAPES[shape],shape);
  for (const f of FLOWERS) { assert.equal(f.lei,1); assert.equal(boughtAs(f).length,5); assert.doesNotMatch(f.name+f.says,/[şţŞŢ]/); }
  assert.equal(new Set(STEMS.map(s=>s.id)).size,STEMS.length); for (const { id } of STEMS) assert.ok(flags.some(f=>f.id===id),id);
});

test('the flowers in the buckets are light, and all of a petal and a leaf looks where it is lit from',()=>{
  const size = g => g.index.count/3; assert.ok(size(FLOWER_SHAPES.mum())+size(FLOWER_SHAPES.sprig())<170); assert.ok(size(FINE_FLOWERS.mum())<800);
  for (const g of [FLOWER_SHAPES.mum(),FINE_FLOWERS.mum(),sprig(0.4,3,3),sprig(0.4,6,4)]) { for (const list of Object.values(g.attributes)) assert.ok(list.array.every(Number.isFinite)); const { position:p } = g.attributes; for (let i=0;i<g.index.count;i++) assert.ok(g.index.array[i]<p.count); }
  assert.equal(spread(7).length,7); const [first,...rest] = spread(9); for (const [x,y,z] of rest) assert.ok(Math.hypot(x,z)<0.13 && y<=first[1]+0.01);
});

test('she lets nobody go with an even number, and only those who have bought something get one more',()=>{
  const set = new Set(nth('white',1)); assert.equal(evened(has(set),0),undefined); set.add('stall_flower_red_1'); assert.equal(evened(has(set),0),FREE_STEMS[0]); assert.equal(evened(has(set),2),undefined);
  set.add(FREE_STEMS[0].id); assert.equal(evened(has(set),0),undefined); assert.equal(carried(has(set)).length,3); set.add('stall_flower_red_2'); assert.equal(evened(has(set),3),FREE_STEMS[1]);
  assert.equal(purse(flags,new Set(FREE_STEMS.map(s=>s.id))),0); for (const s of FREE_STEMS) assert.ok(FLOWERS.includes(s.of)); for (const s of FREE_STEMS) set.add(s.id); assert.equal(evened(has(set),0),undefined);
});

test('a stem is in the pockets until it is given away or stands in the jar',()=>{
  const set = new Set(nth('white',1,2,3)), mine = () => pockets(flags,set).map(f=>f.id); assert.equal(mine().length,3); assert.ok(pockets(flags,set).every(f=>f.stacks));
  const [a,b] = STEMS; set.add(gone(a)); set.add(jarred(b)); assert.deepEqual(mine(),nth('white',3)); assert.deepEqual(carried(has(set)).map(s=>s.id),nth('white',3));
  // Who wears one follows the flags: in a chapter that begins anew nobody does.
  const to = { [a.id]:'Marcel' }; assert.deepEqual([...wearers(has(set),to)],[['Marcel',FLOWERS[0].tone]]); assert.equal(wearers(has(new Set()),to).size,0);
});

test('whoever takes one is somebody in the game, and says one thing to it that nobody else says',()=>{
  const names = new Set([...places.people,...SELLERS].map(p=>p.name)), all = new Set(); assert.equal(THANKS.size,TALKS.flowers.thanks.length); assert.equal(THANKS.size,16);
  for (const [name,{ says,tone }] of THANKS) { assert.ok(names.has(name),name); assert.ok(says && tone,name); assert.doesNotMatch(says,/[şţŞŢ"]/); assert.ok(!all.has(says)); all.add(says); } assert.ok(TALKS.flowers.pair.says);
});

test('the hands meet: one holds it out while the other comes for it, and both hang again at the end',()=>{
  assert.ok(walks('bouquet') && walks('offer')); const arm = (does,at,side = 'right',sex = 'male') => perform({ does,at },0,sex)[side]; for (const sex of ['male','female']) {
    const reach = arm('offer',1.2,'right',sex), rest = arm('offer',0,'right',sex); assert.ok(reach[0]>rest[0]+0.5); arm('offer',OFFER,'right',sex).forEach((v,i)=>assert.ok(Math.abs(v-rest[i])<1e-6)); assert.ok(arm('take',1.1,'right',sex)[0]>0.6); arm('take',TAKE,'right',sex).forEach((v,i)=>assert.ok(Math.abs(v-arm('take',0,'right',sex)[i])<1e-6)); }
  assert.deepEqual(arm('offer',1,'left'),arm('bouquet',1,'left')); assert.ok(perform({ does:'sit take',at:1.1 },0,'female').low); assert.ok(perform({ does:'sit take',at:1.1 },0,'female').left);
});

test('the jar stands on the sill of the kitchen, beside the thermos and away from the toys',()=>{
  assert.ok(Math.abs(JAR_AT.a-WINDOWS[0])+0.05<GLASS.half); assert.ok(Math.abs(JAR_AT.a-(WINDOWS[0]-0.42))>0.3); for (const a of Object.values(SILL)) assert.ok(Math.abs(a-JAR_AT.a)>0.3);
});
