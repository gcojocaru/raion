// The sunflower seeds of the bazaar: what a cornet is, how it becomes a piece of newspaper, what those say, who comes when one throws a handful, and what the hands do.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { CORNET, SEED_FLAGS, STALL_GOODS, eaten } = await import('../world/stall-goods.js'), { boughtAs, fromKiosk, withKiosks } = await import('../world/kiosk-goods.js'), { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { SELLERS, STALLS } = await import('../world/bazaar-plan.js'), { TALKS } = await import('../world/bazaar-talk.js');
const { FINE_SEEDS, GLASS, SACKS, SEED_SHAPES } = await import('../world/seeds.js'), { FULL, HANDFUL, filled } = await import('../seeds.js'), { pieces } = await import('../scrap.js'), { SCRAPS } = await import('../world/scraps.js'), { createFlock, flocks } = await import('../world/flock.js'), { seeded } = await import('../world/geom.js'), { CHEW, SCOOP, STREW, carried, perform } = await import('../character/acts.js'), { default:places } = await import('../world/places.js'), { pockets } = await import('../pockets.js');
const flags = withKiosks(places.flags), has = set => id => set.has(id), nth = (...n) => n.map(n=>'stall_seeds_cornet_'+n);

test('a cornet costs one leu, there is one for each piece of the newspaper, and it lies on the sheet',()=>{
  assert.ok(STALL_GOODS.includes(CORNET)); assert.equal(CORNET.lei,1); assert.deepEqual(boughtAs(CORNET),nth(1,2,3,4,5,6,7,8)); assert.equal(SCRAPS.length,8); assert.equal(SEED_FLAGS.length,8); assert.doesNotMatch(CORNET.name+CORNET.says,/[şţŞŢ]/);
  const used = new Set(), { w } = STALLS.find(s=>s.goods==='seeds'), wares = GOODS.seeds({ add:shape=>used.add(shape),box() {},bar() {} },{ w,d:1,y:0.018 },()=>0.5); assert.deepEqual(wares.map(s=>s.id),[CORNET.id]); assert.ok(wares.seen); for (const shape of used) if (!['cone','ring','tube','box'].includes(shape)) assert.ok(GOODS_SHAPES[shape],shape);
  // Her glass stands in the left sack.
  assert.ok(Math.hypot(GLASS[0]-SACKS[0][0],GLASS[2]-SACKS[0][1])<0.16); assert.equal(fromKiosk({ x:0,z:0,turn:0 },GLASS).length,3);
});

test('what is drawn of them is whole, and light on the stall',()=>{
  const size = g => (g.index ?? g.attributes.position).count/3; assert.ok(size(SEED_SHAPES.kernel())<=16); assert.ok(size(SEED_SHAPES.twist())<90); assert.ok(size(FINE_SEEDS.twist())<1200);
  for (const make of [...Object.values(SEED_SHAPES),...Object.values(FINE_SEEDS)]) { const g = make(); for (const list of Object.values(g.attributes)) assert.ok(list.array.every(Number.isFinite)); const { position:p } = g.attributes; for (let i=0;i<(g.index?.count ?? 0);i++) assert.ok(g.index.array[i]<p.count); }
});

test('an empty cornet is a piece of newspaper, and the next one is opened after it',()=>{
  const set = new Set(nth(1,2)), mine = () => pockets(flags,set).map(f=>f.id); assert.deepEqual(filled(has(set)),[1,2]); assert.deepEqual(mine(),nth(1,2)); assert.deepEqual(pieces(has(set)),[]);
  set.add(eaten(1)); assert.deepEqual(filled(has(set)),[2]); assert.deepEqual(pieces(has(set)),[0]); assert.deepEqual(mine().sort(),[eaten(1),nth(2)[0]].sort()); set.add(eaten(2)); assert.deepEqual(filled(has(set)),[]); assert.deepEqual(mine(),[eaten(1),eaten(2)]);
  assert.ok(FULL%HANDFUL===0 && FULL/HANDFUL>=3);
});

test('the pieces are of the nineties, each ends where it is torn, and the story of the pumpkin has its end on another',()=>{
  const all = JSON.stringify(SCRAPS); assert.doesNotMatch(all,/[şţŞŢ]/); assert.doesNotMatch(all,/[a-zăîșț]â[a-zăîșț]/); assert.doesNotMatch(all,/\b(gheață|îngheț|viscol)/i);
  for (const s of SCRAPS) { assert.ok(!!s.head!==!!s.rest); assert.ok(s.lines.length>=2 && s.torn); assert.ok(s.lines.join().length<420,s.head); }
  const from = SCRAPS.findIndex(s=>/continuare/.test(s.torn)), to = SCRAPS.findIndex(s=>s.rest); assert.ok(from>=0 && to>from);
});

test('those who are near come when one throws a handful, eat it up and go home, and whoever runs drives them off',()=>{
  const yard = createFlock(flocks([[-42,2.4,38],[-30,2.4,38],[-24,2.4,38]]),seeded(5)), here = () => true, go = (seconds,people = []) => { for (let s=0;s<seconds;s+=1/60) yard.step(1/60,{ people,here }); }, eating = () => yard.meal?.eating ?? 0; go(2);
  const [x,z] = yard.birds.find(b=>b.kind==='pigeon').flock.ground, him = { x:x-1.75,z,height:0,speed:0 }; assert.equal(yard.meal,null); const come = yard.feed(x,z); assert.ok(come>=5 && come<=21,String(come)); assert.ok(yard.birds.every(b=>!b.guest || b.kind!=='crow'));
  go(8,[him]); assert.ok(eating()>=3,String(eating())); assert.ok(yard.meal.left<1 && yard.meal.left>0); go(1,[{ ...him,x:x-0.5,speed:3.5 }]); assert.ok(eating()<=1,String(eating())); go(120); assert.equal(yard.meal,null); assert.ok(yard.birds.every(b=>!b.guest));
  // From very far nobody comes.
  assert.equal(yard.feed(900,900),0); assert.equal(yard.meal,null);
});

test('the hands go from the cornet to the mouth, throw, and hers fill one, without a jump',()=>{
  for (const act of ['cornet','munch','strew']) assert.ok(carried({ does:act,at:0 }) || carried(act),act);
  const far = (a,b) => Math.max(...['right','left'].flatMap(side=>a[side] && b[side] ? a[side].slice(0,8).map((v,i)=>Math.abs(v-b[side][i])) : [0]));
  for (const [does,long,sex] of [['munch',CHEW*4,'male'],['strew',STREW,'male'],['sit scoop',SCOOP.ends,'female']]) for (let t=0.02,last = perform({ does,at:0 },sex,0);t<long;t+=0.02) { const now = perform({ does,at:t },sex,t); assert.ok(far(now,last)<0.3,`${does} ${t.toFixed(2)} ${far(now,last)}`); last = now; }
  const { grips,dips,pours,back,gives,ends } = SCOOP; assert.ok(grips<dips && dips<pours && pours<back && back<gives && gives<ends);
  // On a bench too, whatever his legs do.
  const sat = { sit:1,rest:5,over:1,off:0,looks:1,high:0.47 }, with1 = perform({ ...sat,snack:{ does:'munch',at:1.1 },snacks:1 },'male',1), alone = perform(sat,'male',1); assert.ok(far(with1,alone)>0.5); assert.ok(far(perform({ ...sat,snack:{ does:'munch',at:1.1 },snacks:0 },'male',1),alone)<1e-9);
});

test('she and Lena each say one thing about them, and Lena is somebody one meets',()=>{
  const { flock,third,lena } = TALKS.seeds; for (const line of [flock,third,lena]) { assert.ok(line.id && line.says.length>10); assert.doesNotMatch(line.says,/[şţŞŢ]/); } assert.equal(lena.by,'Lena'); assert.ok(places.people.some(p=>p.name==='Lena')); assert.ok(SELLERS.some(p=>p.id==='bazaar-seeds' && p.flock && p.third));
});
