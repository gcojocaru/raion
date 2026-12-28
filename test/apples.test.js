// The apples of the bazaar: five peels in one piece, a letter under the paper, and what one eats, cracks and hangs up afterwards.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const picture = new Proxy({ canvas:{} },{ get:(o,k)=>k in o ? o[k] : /^create(Linear|Radial)Gradient$/.test(k) ? () => ({ addColorStop() {} }) : k==='measureText' ? () => ({ width:10 }) : () => {},set:(o,k,v)=>{ o[k] = v; return true; } });
globalThis.document = { createElement:() => ({ append() {},replaceChildren() {},style:{},dataset:{},getContext:() => picture }),createElementNS:() => ({ addEventListener() {},removeEventListener() {} }),querySelector:() => null }; globalThis.addEventListener = () => {};
const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const THREE = await import('three'), { Stock } = await import('../world/stock.js'), { APPLES, BITES, CRATE_HOME, GRAPES, KILO, LETTER, NUTS, NUTS_IN, ORCHARD, PEELED, appleGone, atHome, bought, nutGone, peeled } = await import('../world/stall-goods.js'), { withKiosks } = await import('../world/kiosk-goods.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js'), { perform, CRUNCH, STREW } = await import('../character/acts.js'), { TALKS } = await import('../world/bazaar-talk.js');
const { AWAY, BOWL, COLS, CRATE, DOOR, KNIFE, MANY, STALL, TURNS, WANTED, bare, between, carve, inWorld, long, next, spotOf, stings, wage, wide } = await import('../world/apple-plan.js'), { BOUNDS, SELLERS, solids } = await import('../world/bazaar-plan.js'), { pushOut } = await import('../world/solid.js');
const { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { READS, THINGS, inBowl, ribbon } = await import('../world/apples.js'), { SAYS, createPeeling } = await import('../peeling.js'), { DRIES, LATE, PRESSES, createFruit, needs, tasteOf } = await import('../fruit.js'), { fruitAtHome } = await import('../world/fruit-home.js'), { CRATE_AT, GRAPES_AT, KITCHEN_DOOR, NUT_AT, ROOMS, RUG_AT, THINGS:FURNITURE, flatSolids, place } = await import('../world/flat-plan.js');
const flags = withKiosks(places.flags), clear = ({ x,z },r = 0.26) => { const [px,pz] = pushOut(solids,x,z,r); return Math.hypot(px-x,pz-z)<1e-6; }, lei = set => [1,2,3,4,5].filter(n=>set.has(peeled(n))).length;

test('a kilo of apples, walnuts in a cap of newspaper and grapes for the New Year',()=>{
  assert.deepEqual(ORCHARD.map(c=>c.lei),[2,2,3]); for (const c of ORCHARD) { assert.doesNotMatch(c.name+c.says,/[şţŞŢ]/); assert.ok(THINGS[c.id]); } for (const id of [...ORCHARD.map(c=>c.id),'apples_crate']) assert.ok(existsSync(`textures/pockets/${id}.webp`),id);
  const set = new Set(['paid']), rich = purse(flags,set); set.add(PEELED); for (let n=1;n<=5;n++) set.add(peeled(n)); assert.equal(purse(flags,set),rich+5); assert.deepEqual([5,4,3,1,0].map(wage),[5,3,3,1,0]); const has = id => pockets(flags,set).some(f=>f.id===id); set.add(LETTER); assert.ok(has(LETTER)); set.add(CRATE_HOME); assert.ok(!has(LETTER));
  set.add(bought(APPLES)); set.add(bought(NUTS)); for (let n=1;n<KILO;n++) set.add(appleGone(n)); assert.ok(has(bought(APPLES)) && has(bought(NUTS))); set.add(appleGone(KILO)); for (let n=1;n<=NUTS_IN;n++) set.add(nutGone(n)); assert.ok(!has(bought(APPLES)) && !has(bought(NUTS)));
});

test('the knife goes off by itself, jumps where a wasp has been, and a hand can hold it',()=>{
  const go = (i,n,hand) => { let s = { cut:0,at:0,end:null }, t = 0; while (!s.end && t<60) { s = carve(s,i,n,1/60,hand(s.at)); t += 1/60; } return [s.end,s.cut,t]; };
  for (let i=0;i<MANY;i++) for (const n of [0,4]) { const [end,,t] = go(i,n,at=>-4*at); assert.equal(end,'whole',String(i)); assert.ok(t>8 && t<14,String(t)); const [bad,cut] = go(i,n,()=>0); assert.notEqual(bad,'whole',String(i)); assert.ok(cut<TURNS); const marks = stings(i); assert.ok(marks.every(s=>s>0.9 && s<TURNS-0.3),marks.join()); }
  assert.ok(wide(-1)<0.2 && wide(0)>0.5 && wide(1)>0.9); assert.ok(long(TURNS)>0.6 && long(TURNS)<1.2); const r = ribbon(1); for (const cut of [0,0.01,2.5,TURNS]) { r.userData.lay(cut,{ sway:0.05 }); if (r.visible) for (const o of r.children) assert.ok([...o.geometry.attributes.position.array].every(Number.isFinite)); }
});

test('whoever clears a corner sees the paper, and whoever picks here and there does not',()=>{
  const at = (x,z) => z*COLS+x; for (const list of [[at(0,0),at(1,0),at(0,1),at(1,1)],[at(3,2),at(2,2),at(3,1),at(2,1),at(0,0)]]) assert.ok(bare(new Set(list)),list.join()); for (const list of [[],[0,1,2,3,4],[0,3,8,11,5],[0,1,4]]) assert.ok(!bare(new Set(list)),list.join());
  // With the keys one gets to every apple from every other one, also when some are gone.
  const gone = new Set([5,6,1]), seen = new Set([0]), open = [0]; while (open.length) { const i = open.pop(); for (const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]) { const k = next(i,x,z,gone); assert.ok(!gone.has(k)); if (!seen.has(k)) { seen.add(k); open.push(k); } } } assert.equal(seen.size,MANY-3); for (let i=0;i<MANY;i++) { assert.ok(between(i).every(v=>v>=0 && v<=1)); const [x,,z] = spotOf(i); assert.ok(Math.abs(x-CRATE.at[0])<CRATE.w/2-0.04 && Math.abs(z-CRATE.at[2])<CRATE.d/2-0.04); }
});

test('one can stand there, and his arms know every part of the work',()=>{
  for (const p of [DOOR,AWAY]) assert.ok(clear(p),JSON.stringify(p)); assert.ok(BOWL[0]+0.13<CRATE.at[0]-CRATE.w/2 && KNIFE[2]>CRATE.at[2]+CRATE.d/2); for (let i=0;i<5;i++) assert.ok(inBowl(i).every(Number.isFinite));
  for (const [does,at] of [['peel',{ from:'waits',to:'crate',k:0.4,pick:[0.3,1] }],['peel',{ from:'knife',to:'knife',low:0.5 }],['peel',{ eats:0.6 }],['crunch',0.9]]) for (const arm of ['left','right']) for (const v of perform({ does,at },0,'male')[arm] ?? []) assert.ok(Number.isFinite(v));
});

// The whole job. `picks` are the apples he takes, `hand` what he does with the knife at the n-th, and `letter` whether he looks under the paper.
const basic = extra => { const m = new THREE.MeshBasicMaterial(); m.userData.extra = extra; return m; };
function stall({ set = new Set(),heard = new Set(['bazaar-apples:4']) } = {}) {
  const person = SELLERS.find(p=>p.id==='bazaar-apples'), right = new THREE.Object3D(), one = { person,here:true,at:{ x:person.x,z:person.z,heading:person.turn,speed:0 },character:{ anchors:{} } }; right.position.set(...inWorld([0,1.2,0.38]));
  const stock = new Stock(new Proxy({},{ get:(o,k)=>o[k] ??= basic() }),GOODS_SHAPES); stock.at(STALL.x,STALL.z,STALL.turn); const root = new THREE.Group(), wares = GOODS.apples(stock,{ w:STALL.w,d:0.9,y:0.88,back:-1.6 },()=>0.5); wares.live(root,Stock); root.updateMatrixWorld(true);
  const walker = { x:DOOR.x,z:DOOR.z+0.3,heading:0,speed:0,height:0 }, said = [], log = [], torch = { lend:null }, page = { hidden:true,dataset:{},classList:{ add() {},remove() {} },replaceChildren() {} };
  const game = { walker,yaw:0,solids,edges:BOUNDS,mode:'walk',talking:false,remark:null,held:new Set(),camera:new THREE.PerspectiveCamera(),hero:{ root:new THREE.Group(),anchors:{ rightHand:right },value:{ height:176 } },calm:{ matches:false },place:{ root,kiosks:[{ goods:'apples',wares }] },people:{ all:new Map([[person.id,one]]) },story:{ has:id=>set.has(id),set:id=>set.add(id),heard:(who,id)=>heard.has(who+':'+id) },cheer:text=>log.push(text),turn() {},sound:new Proxy({},{ get:()=>()=>{} }),once(o,line) { heard.add(o.person.id+':'+line.id); said.push(line.id); game.remark = { left:2.5 }; } };
  const job = createPeeling(game,page,torch); return { job,torch,game,walker,wares,set,said,log,frame(dt = 1/30) { if (game.remark && (game.remark.left -= dt)<0) game.remark = null; if (!job.way(dt)) walker.speed = 0; job.step(dt); const v = job.view(dt); if (v) for (const n of [...v.eye,...v.aim,v.fov]) assert.ok(Number.isFinite(n)); const { act } = job; if (act) for (const n of [act.at.k,act.at.low,act.at.eats,act.at.holds]) assert.ok(Number.isFinite(n)); } };
}
const steady = at => -0.25*at;
function play({ picks = [0,3,8,11,5],hand = () => steady,letter = true,until = () => false,limit = 260,...more } = {}) {
  const all = stall(more), { job } = all, found = job.offer.find(); if (found) job.offer.act(found); let t = 0, read = 0; for (;t<limit && job.state && !until(job,t);t+=1/30) { const s = job.state;
    if (s.part==='work') { if (s.phase==='picks') { s.pick = picks[s.n]; job.take(); } else if (s.phase==='peels') { job.press(true); job.push(hand(s.n)(s.cut.at)); } }
    else if (s.part==='ends' && s.paid && bare(s.gone) && s.pulled===undefined) job.key(letter ? { code:'KeyF',key:'f' } : { code:'Escape',key:'Escape' }); else if (s.asked && s.reads<SAYS.length && t-read>1.5) { read = t; job.key({ code:'KeyF',key:'f' }); }
    all.frame(); }
  return { ...all,found,t };
}

test('five peels in one piece bring five lei, and nobody says anything about the paper',()=>{
  const all = play(); assert.ok(all.found); assert.equal(all.job.state,null,String(all.t)); assert.equal(lei(all.set),5); assert.ok(all.set.has(PEELED) && !all.set.has(LETTER)); assert.deepEqual(all.said,['peels','right']); assert.ok(clear(all.walker)); assert.ok(all.t>55 && all.t<110,String(all.t)); assert.equal(all.job.act,null); assert.equal(all.torch.lend,null); assert.equal(all.job.offer.find(),null);
  assert.equal(all.wares.peels.length,5); assert.equal(all.wares.done.length,5); assert.equal(all.wares.whole.filter(o=>o.visible).length,MANY-5); assert.ok(all.wares.box.visible);
});

test('a peel that tears is eaten, and so is half an apple',()=>{
  const all = play({ hand:n=>n===1 ? () => -0.03 : n===3 ? () => 0.03 : steady }); assert.deepEqual(all.said,['peels']); assert.equal(lei(all.set),3); assert.equal(all.wares.peels.length,3); assert.equal(all.wares.done.length,5); assert.ok(all.log.some(x=>/o mănîncă/.test(x)) && all.log.some(x=>/Jumate/.test(x))); assert.equal(lei(play({ hand:()=>()=>-0.03 }).set),0);
});

test('under the corner lies a letter from Leningrad, and then he gives the crate away',()=>{
  const corner = [0,1,4,5,11], all = play({ picks:corner }); assert.equal(all.job.state,null,String(all.t)); assert.ok(all.set.has(LETTER)); assert.deepEqual(all.said,['peels','right','reads','under']); assert.ok(!all.wares.box.visible && !all.wares.letter.visible && all.wares.whole.every(o=>!o.visible)); assert.ok(pockets(flags,all.set).some(f=>f.id===LETTER));
  const left = play({ picks:corner,letter:false }); assert.equal(left.job.state,null); assert.ok(left.set.has(PEELED) && !left.set.has(LETTER)); assert.ok(play({ picks:corner,hand:()=>()=>-0.03 }).set.has(LETTER),'also for whoever has torn all of them'); assert.match(READS.join(' '),/осы/); assert.match(SAYS.join(' '),/viespile/);
});

test('whoever leaves at once can come back, and whoever leaves later is paid for what he has done',()=>{
  const esc = { key:'Escape',code:'Escape' }, none = play({ until:p=>{ if (p.state.part==='work') p.key(esc); return false; } }); assert.equal(none.job.state,null); assert.ok(!none.set.has(PEELED)); Object.assign(none.walker,{ x:DOOR.x,z:DOOR.z }); assert.ok(none.job.offer.find()); const some = play({ until:p=>{ if (p.state.n===2 && p.state.phase==='peels' && p.state.part==='work') p.key(esc); return false; } }); assert.equal(some.job.state,null); assert.equal(lei(some.set),2);
  const cut = play({ until:p=>p.state.n===2 && p.state.phase==='peels' }); cut.job.stop(); assert.equal(cut.job.state,null); assert.equal(cut.wares.peels.length,0); assert.ok(!play({ heard:new Set() }).found); assert.ok(!play({ set:new Set([PEELED]) }).found);
});

function home(kept = {}) {
  const set = new Set(ORCHARD.map(bought)), log = [], fed = [], door = new THREE.Group(); door.rotation.y = KITCHEN_DOOR.open; const root = fruitAtHome(()=>basic(),door), walker = { x:0,z:0,heading:0,height:0 }, right = new THREE.Object3D(), all = { ...kept }, sounds = [];
  const game = { scene:new THREE.Group(),story:{ has:id=>set.has(id),set:id=>set.add(id) },store:{ get:k=>all[k] ?? null,set(k,v) { all[k] = v; } },walker,yaw:0,solids:[],place:{ root:new THREE.Group() },hero:{ anchors:{ rightHand:right } },held:new Set(),flat:{ fruit:root },birds:{ flock:{ feed(x,z) { fed.push([x,z]); return 3; } } },cheer:t=>log.push(t),sound:new Proxy({},{ get:(o,k)=>()=>{ sounds.push(k); } }) }, torch = { lend:null }, fruit = createFruit(game,torch);
  const run = (s,more = {}) => { for (let t=0;t<s;t+=1/30) fruit.step(1/30,{ can:true,holds:true,throws:true,night:false,...more }); }, at = (spot,da,db) => { const [x,z] = place(spot.a,spot.b), [hx,hz] = place(spot.a+da,spot.b+db); Object.assign(walker,{ x:hx,z:hz }); game.yaw = Math.atan2(hx-x,hz-z); }, does = () => fruit.offer.find()?.does; return { set,log,fed,root,walker,right,game,fruit,torch,run,at,does,sounds,store:all };
}
test('five bites to an apple, and the core is for the pigeons',()=>{
  const { set,log,fed,right,fruit,run,store } = home(); run(0.1); const hand = right.children[0]; assert.ok(!hand.visible && !fruit.toss()); for (let n=1;n<=BITES;n++) { assert.ok(fruit.eat()); assert.equal(fruit.act.does,'crunch'); run(CRUNCH+0.1); assert.equal(fruit.bites,n); assert.ok(hand.visible); } fruit.eat(); assert.match(log.at(-1),/hulubi/); assert.equal(fruit.act,undefined);
  run(0.1,{ throws:false }); assert.ok(fruit.toss()); assert.equal(log.at(-1),'Nu aici.'); run(0.1); assert.ok(fruit.toss()); run(STREW+0.1); assert.equal(fed.length,1); assert.ok(set.has(appleGone(1))); assert.equal(fruit.bites,0); assert.ok(!hand.visible); fruit.eat(); run(CRUNCH+0.1); assert.equal(home(store).fruit.bites,1); for (let n=2;n<=KILO;n++) { while (fruit.bites<BITES) { fruit.eat(); run(CRUNCH+0.1); } fruit.toss(); run(STREW+0.1); } assert.ok(set.has(appleGone(KILO)) && !fruit.has && !fruit.eat());
});

test('a walnut in the door: too gently is nothing, and too long is flour',()=>{
  const { set,log,root,fruit,torch,run,at,does,sounds } = home(), press = on => on ? fruit.key({ code:'KeyF',key:'f' }) : fruit.up({ code:'KeyF' }); at(NUT_AT,0.3,-0.6); assert.match(does(),/nucă/); fruit.offer.act(fruit.offer.find()); run(0.7); press(true); run(PRESSES*needs(0)*0.6); assert.ok(!set.has(nutGone(1))); press(false); run(1); assert.equal(log.at(-1),'Nică. Mai tare.');
  const crack = late => { const n = fruit.state.n; run(0.7); press(true); for (let t=0;t<4 && fruit.state.part==='waits';t+=1/30) run(1/30); assert.ok(sounds.includes('nut')); if (late) run(LATE+0.1); press(false); run(0.1); const whole = fruit.state.whole; run(2.2); assert.ok(set.has(nutGone(n+1))); return whole; };
  assert.equal(crack(false),true); assert.match(log.at(-1),/Întreagă/); assert.equal(crack(true),false); assert.equal(log.at(-1),'Făină de nucă.'); assert.ok(!sounds.includes('knock')); crack(false); assert.ok(sounds.includes('knock')); assert.match(log.at(-1),/bate în perete/); for (let n=4;n<=NUTS_IN;n++) crack(false); assert.equal(fruit.state,null); assert.ok(torch.lend); run(3); assert.equal(torch.lend,null); assert.ok(Math.abs(root.door.rotation.y-KITCHEN_DOOR.open)<0.01); assert.equal(does(),undefined);
});

test('the grapes become raisins while one plays, and the crate stands beside the bed',()=>{
  const { set,log,root,fruit,run,at,does,game,store } = home(); at(GRAPES_AT,1.1,0.1); assert.match(does(),/atîrnă poama/); fruit.offer.act(fruit.offer.find()); assert.ok(set.has(atHome(GRAPES))); run(0.2); assert.ok(root.grapes.visible && root.stick.visible); assert.match(does(),/guști/); fruit.offer.act(fruit.offer.find()); assert.match(log.at(-1),/Proaspătă/); for (let k=0;k<DRIES/2;k++) fruit.step(2,{}); assert.equal(fruit.dry,1); assert.ok(JSON.parse(store['raion-fruit-v1']).dry>DRIES-20); assert.match(tasteOf(1),/Stafidă/);
  assert.equal(fruit.solids,flatSolids); set.add(LETTER); at(CRATE_AT,-0.8,0.5); assert.match(does(),/lada/); fruit.offer.act(fruit.offer.find()); assert.ok(set.has(CRATE_HOME)); run(0.1); assert.ok(root.crate.visible); assert.equal(fruit.solids.length,flatSolids.length+1); assert.equal(does(),undefined); game.flat = null; fruit.step(0.1,{});
  const inside = (o,[a0,a1,b0,b1])=>o.a>a0 && o.a<a1 && o.b>b0 && o.b<b1; assert.ok(inside(GRAPES_AT,ROOMS.store) && inside(CRATE_AT,ROOMS.bedroom)); const [a,,w] = FURNITURE.bed; assert.ok(CRATE_AT.a+0.17<=a-w/2+0.001,'beside the bed'); assert.ok(CRATE_AT.b+0.1<RUG_AT.b-RUG_AT.d/2,'before the rug');
});

test('six new lines, two of them only for whoever has found the letter',()=>{ const { talk,peels,right,nuts,reads,under } = TALKS.apples, last = talk.find(l=>l.id==='5'); assert.equal(last.if,LETTER); assert.equal(talk.find(l=>l.id==='4').next,'5'); const all = [peels,right,nuts,reads,under,last]; assert.ok(all.reduce((n,l)=>n+l.says.length,0)<=380); for (const l of all) assert.doesNotMatch(l.says,/[şţŞŢ]/); assert.equal(NUTS.brings,'nuts'); assert.equal(WANTED,5); void inWorld; });
