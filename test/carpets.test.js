// The carpets of the bazaar: what they cost, the long one that goes to the gate, the two who quarrel behind it, and the wall beside the bed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const picture = new Proxy({ canvas:{} },{ get:(o,k)=>k in o ? o[k] : k==='createLinearGradient' ? () => ({ addColorStop() {} }) : k==='measureText' ? () => ({ width:10 }) : k==='getImageData' ? (x,y,w,h) => ({ data:new Uint8ClampedArray(4*w*h) }) : () => {},set:(o,k,v)=>{ o[k] = v; return true; } });
globalThis.document = { createElement:() => ({ append() {},replaceChildren() {},style:{},dataset:{},getContext:() => picture }),createElementNS:() => ({ addEventListener() {},removeEventListener() {} }),querySelector:() => null }; globalThis.addEventListener = () => {};
const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const THREE = await import('three'), { Stock } = await import('../world/stock.js'), { CARPETS, CARPET_RUG, CARRIED, bought, carried } = await import('../world/stall-goods.js'), { withKiosks } = await import('../world/kiosk-goods.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js');
const plan = await import('../world/carry-plan.js'), { BACK, COLD, CROSS, DOOR, GOAL, OUT, PACE, ROLL, STEPS, STOP, bounce, follow, meets, pointsOf, quarrel, swing, wage } = plan, { BOUNDS, CUSTOMERS, SELLERS, STALLS, STREET, solids } = await import('../world/bazaar-plan.js'), { pushOut } = await import('../world/solid.js'), { stroll } = await import('../walk.js');
const { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { CARPET_SHAPES, leaning } = await import('../world/carpets.js'), { NIGHTS } = await import('../world/carpet-weaves.js'), { createCarry } = await import('../carry.js'), { createCarpets, lids, nightOf, pack, unpack } = await import('../carpets.js'), { BESIDE, CARPET_AT, CLOCK, POSTERS, place, posterAt } = await import('../world/flat-plan.js'), { TALKS } = await import('../world/bazaar-talk.js'), { textsOf } = await import('../tools/sound-sheet.js');
const flags = withKiosks(places.flags), stall = STALLS.find(s=>s.goods==='carpets'), clear = ({ x,z },r = 0.26) => { const [px,pz] = pushOut(solids,x,z,r); return Math.hypot(px-x,pz-z)<1e-6; }, turned = (a,b) => Math.atan2(Math.sin(a-b),Math.cos(a-b));

test('two for the wall, one for the floor, and five lei for the long one at most, once',()=>{
  const all = [...CARPETS,CARPET_RUG]; assert.deepEqual(all.map(c=>c.lei),[9,11,3]); for (const c of all) { assert.doesNotMatch(c.name+c.says,/[şţŞŢ]/); assert.ok(existsSync(`textures/pockets/${c.id}.webp`),c.id); }
  const set = new Set(['paid']), rich = purse(flags,set); set.add(CARRIED); for (let n=1;n<=5;n++) set.add(carried(n)); assert.equal(purse(flags,set),rich+5); assert.ok(!pockets(flags,set).some(f=>f.id.startsWith('carpet_leu') || f.id===CARRIED)); assert.deepEqual([0,1,4,5,12].map(wage),[5,4,1,1,1]);
});

test('its back end comes late, goes too far, and is quiet again after a while',()=>{
  const roll = { yaw:0,spin:0 }, rear = yaw => pointsOf({ x:0,z:0,heading:Math.PI/2 },yaw).at(-1); let most = 0, late = 0, t = 0; for (;t<6;t+=1/60) { swing(roll,Math.PI/2,1/60); if (t<0.25) late = roll.yaw; most = Math.max(most,roll.yaw); } assert.ok(turned(Math.PI/2,late)>0.3); assert.ok(most>Math.PI/2+0.25,String(most)); assert.ok(Math.abs(turned(roll.yaw,Math.PI/2))<0.05,String(roll.yaw)); assert.ok(Math.hypot(rear(Math.PI/2+0.5).x-rear(Math.PI/2).x,rear(Math.PI/2+0.5).z-rear(Math.PI/2).z)>0.7);
  // As long as somebody asks, however many frames there are.
  const [slow,fast] = [15,120].map(rate=>{ const r = { yaw:0,spin:0 }; for (let i=0;i<rate;i++) swing(r,1,1/rate); return r.yaw; }); assert.ok(Math.abs(slow-fast)<0.03,`${slow} ${fast}`);
  const him = { x:0,z:STREET.z,heading:Math.PI/2 }, one = [{ id:'he',x:-1.05,z:STREET.z-ROLL.side }]; assert.equal(meets(pointsOf(him,Math.PI/2),one).id,'he'); assert.equal(meets(pointsOf(him,Math.PI/2),one,id=>id==='he'),null); assert.equal(meets(pointsOf(him,Math.PI/2),[]),null); const across = meets(pointsOf({ x:-22.8,z:STREET.z-1.5,heading:Math.PI/2 },0.2),[]); assert.equal(across.goods,'jeans'); assert.ok(bounce({ yaw:1,spin:2 },0.4).spin<0);
});

test('whoever is left behind has nobody to quarrel in front of, until he waits for them',()=>{
  let row = 1; for (let t=0;t<3;t+=0.1) row = quarrel(row,9,0.1); assert.ok(row>COLD); for (let t=0;t<2;t+=0.1) row = quarrel(row,9,0.1); assert.ok(row<COLD); for (let t=0;t<4;t+=0.1) row = quarrel(row,3,0.1); assert.ok(row>COLD); assert.equal(quarrel(0.5,5,1),0.5);
  const trail = Array.from({ length:30 },(_,i)=>({ x:-0.2*i,z:0 })), at = follow(trail,[2,0.9],{ x:-5.8,z:0,heading:Math.PI/2 }); assert.ok(Math.abs(at.x+3.8)<1e-6 && Math.abs(Math.abs(at.z)-0.9)<1e-6); assert.ok(follow([],[2,0],{ x:0,z:0,heading:0 }).z>1.9);
});

test('all ways are free',()=>{ for (const p of [DOOR,OUT,GOAL,BACK,STOP.him,STOP.her,...Object.values(STEPS),...Object.values(CROSS),...Object.values(CROSS).map(c=>c.from)]) assert.ok(clear(p),JSON.stringify(p)); for (const id of [...Object.keys(STEPS),...Object.keys(CROSS)]) assert.ok(CUSTOMERS.some(p=>p.id===id),id); for (const id of ['wife','husband']) assert.ok(clear(CUSTOMERS.find(p=>p.id==='bazaar-'+id)),id); });

// The whole way on a street full of people. `careful` waits for whoever crosses, and `hurries` says when he runs.
const basic = extra => { const m = new THREE.MeshBasicMaterial(); m.userData.extra = extra; return m; }, stuff = () => ({ carpetdeer:basic(true),carpetroses:basic(true),carpetrug:basic(true),carpetback:basic(),carpetlabel:basic(true),cardboard:basic(),cloth:basic(),metal:basic() });
function job({ careful = true,hurries = () => false,set = new Set(),heard = new Set(['bazaar-carpets:4']),limit = 260,until = () => false } = {}) {
  const all = new Map([...SELLERS,...CUSTOMERS].map(person=>[person.id,{ person,here:true,at:{ x:person.x,z:person.z,heading:person.turn,speed:0,height:0,stop:0,wait:0,pace:0 },solid:{ x:person.x,z:person.z,r:0.26 },character:{ root:new THREE.Group(),value:{ height:172 } } }])), people = [...all.values()];
  const stock = new Stock(stuff(),GOODS_SHAPES); stock.at(stall.x,stall.z,stall.turn); const root = new THREE.Group(), wares = GOODS.carpets(stock,{ w:stall.w,d:0.9,y:0.846,back:-1.58 },()=>0.5); wares.live(root,Stock); const walker = { x:DOOR.x,z:DOOR.z-0.3,heading:Math.PI,speed:0,height:0 }, said = [], log = [], jumps = [], wide = [];
  const page = { hidden:true,dataset:{},classList:{ add() {},remove() {} },replaceChildren() {} }, game = { walker,get solids() { return [...solids,...people.map(o=>o.solid)]; },edges:BOUNDS,mode:'walk',talking:false,remark:null,held:new Set(),hero:{ root:new THREE.Group(),value:{ height:176 },motion:{ phase:0 } },calm:{ matches:false },place:{ root,kiosks:[{ goods:'carpets',wares }] },people:{ all },story:{ has:id=>set.has(id),set:id=>set.add(id),heard:(who,id)=>heard.has(who+':'+id) },cheer:text=>log.push(text),say:text=>log.push(text),face() {},sound:new Proxy({},{ get:() => () => {} }),
    once(one,line) { heard.add(one.person.id+':'+line.id); said.push(line.id); game.remark = { left:2.5 }; } };
  const carry = createCarry(game,page), offered = !!carry.offer.find(); if (offered) carry.offer.act(); let t = 0, h, apart = 0; const load = wares.load;
  for (;t<limit && !(carry.state?.part==='ends' && carry.state.t>14) && !until(carry,walker,t);t+=1/30) {
    const delta = 1/30, { state } = carry, held = new Set(); if (game.remark && (game.remark.left -= delta)<0) game.remark = null;
    if (carry.carries) {
      h = walker.heading; const west = state.back ? -1 : 1; let mid = { x:walker.x-2.2*west,z:STREET.z }; if (!state.back && walker.x<-31) mid = { x:GOAL.x,z:GOAL.z-1 }; else if (state.back && walker.x<-31 && walker.z<62) mid = { x:-32.3,z:STREET.z }; else if (state.back && walker.x>BACK.x-2) mid = { x:BACK.x,z:BACK.z };
      else if (careful) { let least = Infinity; for (let z=-1.3;z<=1.3;z+=0.1) { let c = 0.5*z*z+0.4*Math.abs(STREET.z+z-walker.z); for (const o of people) if (o!==state.her && o!==state.him) { const dx = (walker.x-o.at.x)*west; if (dx>-1.2 && dx<4.2) c += 9*Math.max(0,0.95-Math.abs(o.at.z-(CROSS[o.person.id] ? Math.cos(o.at.heading)*o.at.speed*Math.max(0,dx)/PACE : 0)-STREET.z-z)); } if (c<least) { least = c; mid.z = STREET.z+z; } } }
      const off = turned(Math.atan2(walker.x-mid.x,walker.z-mid.z),h), stands = careful && state.others.some(o=>o.from && o.went && o.one.at.speed>0.3 && (walker.x-o.one.at.x)*west>0.3 && (walker.x-o.one.at.x)*west<2.6 && Math.abs(o.one.at.z-walker.z)<1.7); if (Math.abs(off)>0.04) held.add(off>0 ? 'KeyA' : 'KeyD'); if (Math.abs(off)<1.2 && !stands) held.add('KeyW'); if (hurries(walker)) held.add('Shift');
      if (!state.back) apart = Math.max(apart,Math.min(...[state.her,state.him].map(o=>Math.hypot(o.at.x-walker.x,o.at.z-walker.z))));
    }
    if (!carry.way(delta,held)) walker.speed = 0; game.hero.root.position.set(walker.x,0,walker.z); carry.step(delta); const v = carry.view(delta); if (v) wide.push(v.share); carry.act;
    for (const o of people) { const was = { ...o.at }; if (o.runs) { o.runs(delta); if (Math.hypot(o.at.x-was.x,o.at.z-was.z)>0.2) jumps.push(o.person.id); } else if (o.person.walk) stroll(o.at,delta,[o.person,...o.person.walk],{ pace:0.9,solids:game.solids.filter(s=>s!==o.solid),yard:BOUNDS }); Object.assign(o.solid,{ x:o.at.x,z:o.at.z }); }
  }
  return { carry,state:carry.state,set,heard,said,log,t,people,walker,offered,load,jumps,wide,apart,game,all };
}
const lei = set => [1,2,3,4,5].filter(n=>set.has(carried(n))).length;
test('whoever waits for the others gets it to the gate whole, and the two go to the stop with it',()=>{
  const all = job(); assert.ok(all.offered); assert.equal(all.state?.part,'ends',`${all.t} ${all.walker.x} ${all.walker.z}`); assert.deepEqual(all.state.hits,[],all.log.join('|')); assert.ok(all.set.has(CARRIED)); assert.equal(lei(all.set),5); assert.deepEqual(all.said,['leaves','red','wall']); assert.deepEqual(all.jumps,[]); assert.ok(all.log.includes('+5 lei')); assert.ok(all.t<120,String(all.t)); assert.ok(all.apart<6,String(all.apart));
  assert.ok(!all.carry.on); assert.ok(Math.hypot(all.state.him.at.x-STOP.him.x,all.state.him.at.z-STOP.him.z)<0.6,JSON.stringify(all.state.him.at)); assert.ok(Math.hypot(all.state.her.at.x-STOP.her.x,all.state.her.at.z-STOP.her.z)<0.6,JSON.stringify(all.state.her.at)); assert.ok(Math.hypot(all.load.position.x-all.state.him.at.x,all.load.position.z-all.state.him.at.z)<0.3); assert.deepEqual(all.state.him.act,{ does:'load',at:0 }); assert.ok(!all.carry.offer.find()); assert.ok(all.wide.every(k=>k>=0 && k<=1) && Math.max(...all.wide)===1); assert.ok(!job({ set:all.set,heard:all.heard }).offered);
});
test('whoever looks at nobody hits somebody, and every one of them costs a leu',()=>{
  const some = job({ careful:false }); assert.ok(some.state.hits.length>=2 && some.state.hits.length<=5,some.state.hits.join()); assert.equal(new Set(some.state.hits).size,some.state.hits.length); assert.equal(lei(some.set),wage(some.state.hits.length)); assert.ok(some.log.some(l=>/ −1 leu$/.test(l)),some.log.join('|')); assert.ok(some.set.has(CARRIED));
});
test('whoever runs off with it carries it all the way back, and may try again another day',()=>{
  const back = job({ hurries:w=>w.x>-29,careful:false }); assert.ok(back.log.includes('Tac amîndoi. Covoru’ merge înapoi.'),back.log.join('|')); assert.equal(back.state?.part,'ends',`${back.t} ${back.walker.x} ${back.walker.z}`); assert.ok(!back.set.has(CARRIED)); assert.equal(lei(back.set),0); assert.ok(back.said.includes('kept') && !back.said.includes('wall')); assert.ok(back.load.position.distanceTo(new THREE.Vector3(...leaning.at))<1e-6); assert.ok(Math.hypot(back.walker.x-BACK.x,back.walker.z-BACK.z)<BACK.near+0.1); assert.ok(!back.carry.offer.find(),'not on the same day');
  const again = job({ set:back.set,heard:back.heard }); assert.ok(again.offered); assert.equal(lei(again.set),5); assert.ok(again.said.includes('wall') && !again.said.includes('leaves'));
});
test('it can be put down at any time, and is not offered before he has told everything',()=>{
  const { carry,people,load,state } = job({ until:(c,w)=>w.x<2 }); assert.ok(carry.carries && state); assert.ok(carry.key({ key:'Escape' })); assert.equal(carry.state,null); assert.ok(people.every(o=>!o.runs && !o.act)); assert.ok(load.position.distanceTo(new THREE.Vector3(...leaning.at))<1e-6); assert.equal(carry.act,null); assert.ok(!job({ heard:new Set(['bazaar-carpets:3']) }).offered);
});

// --- At home ---
function room(set,kept = new Map()) {
  const log = [], [x0,z0] = place(0,0), roll = () => ({ start(id) { log.push(id); },stop() {},step() {},show(there) { this.there = there; } }), hung = Object.fromEntries(['deer','roses'].map(look=>[look,{ root:new THREE.Group(),laying:roll() }])), nights = [], strokes = []; let cleared = 0;
  const flat = { carpets:{ hung,rug:{ root:new THREE.Group(),laying:roll() },nap:{ clear() { cleared++; },draw:lines=>strokes.push(['all',lines.length]),stroke:(a,b)=>strokes.push([a,b]) },show(up,under,lies) { this.now = [up,under,lies]; },herd:n=>nights.push(n),hand(at) { this.at = at; return at ? new THREE.Group() : null; } } };
  const [x,z] = place(7.0,3.3), [wx,wz] = place(CARPET_AT.a,CARPET_AT.b), game = { walker:{ x,z,heading:0,speed:0 },yaw:Math.atan2(x-wx,z-wz),camera:new THREE.PerspectiveCamera(),mode:'walk',home:true,flat,chapter:null,calm:{ matches:false },held:new Set(),hero:{ value:{ skin:'#c98d64',jacket:'none' } },story:{ has:id=>set.has(id) },store:{ get:k=>kept.get(k) ?? null,set:(k,v)=>kept.set(k,v) },cheer:text=>log.push(text),sound:new Proxy({},{ get:() => () => {} }) };
  const carpets = createCarpets(game), run = (seconds,rate = 30) => { for (let i=0;i<seconds*rate;i++) carpets.step(1/rate); }; return { carpets,game,run,log,flat,nights,strokes,kept,x0,z0,get cleared() { return cleared; } };
}
test('one hangs beside the bed over the pale mark, the other can take its place, and the poster moves',()=>{
  const { y,h,b,w } = CARPET_AT; assert.ok(y+h/2>2.11 && y-h/2>0.55 && y-h/2<1.13); assert.ok(b-w/2<2.42 && b+w/2>3.22); const set = new Set(); let one = room(set); one.run(0.1); assert.equal(one.carpets.home.find(),null); assert.deepEqual(one.flat.carpets.now,[null,undefined,false]);
  set.add(bought(CARPETS[0])); const offer = one.carpets.home.find(); assert.equal(offer.does,'pune covoru’ pe perete'); one.carpets.home.act(offer); assert.ok(one.carpets.on); one.run(3); assert.ok(!one.carpets.on); assert.equal(one.carpets.up,'deer'); assert.equal(one.flat.carpets.now[0],'deer'); assert.equal(one.carpets.home.find().does,'culcă-te lîngă covor');
  set.add(bought(CARPETS[1])); set.add(bought(CARPET_RUG)); one.carpets.home.act(one.carpets.home.find()); one.run(0.5); assert.equal(one.flat.carpets.now[1],'deer','the old one waits underneath'); one.run(3); assert.equal(one.carpets.up,'roses'); assert.equal(one.carpets.home.find().does,'pune carpeta lîngă pat'); one.carpets.home.act(one.carpets.home.find()); one.run(3); assert.equal(one.flat.carpets.now[2],true); assert.deepEqual(one.log,['hanging','hanging','bedside']);
  assert.deepEqual(Object.values(one.carpets.uses).map(u=>u[0]),['Pune-l pe perete','Strînge-l','Strînge-o']); one = room(set,one.kept); one.run(0.1); assert.deepEqual(one.flat.carpets.now,['roses',undefined,true]); one.game.yaw += Math.PI; assert.equal(one.carpets.home.find(),null);
  const from = (a,b,p) => { const [x,z] = place(a,b), [px,pz] = place(p.a,p.b); return [{ x,z },Math.atan2(x-px,z-pz)]; }, bruce = POSTERS[0], beside = { ...bruce,...BESIDE }; assert.equal(posterAt(...from(7.2,3.2,bruce))?.id,'bruce'); assert.equal(posterAt(...from(7.2,3.2,bruce),'deer'),null); assert.equal(posterAt(...from(7.4,3.8,beside),'deer')?.id,'bruce'); assert.ok(CLOCK.b-(BESIDE.b+bruce.w/2)>0.15 && BESIDE.b-bruce.w/2>2.6);
});
test('a finger leaves a line until somebody smooths it, and whoever lies still falls asleep',()=>{
  const set = new Set([bought(CARPETS[0])]), one = room(set); one.carpets.hang(CARPETS[0]); one.run(3); const [first] = one.nights; one.carpets.home.act(one.carpets.home.find()); assert.ok(one.carpets.lies); one.run(1.2); assert.ok(one.carpets.near); one.carpets.key({ code:'KeyD' }); one.run(0.9); one.carpets.key({ code:'KeyW' }); one.run(0.9); const { lines,at } = one.carpets.state; assert.equal(lines.length,1); assert.ok(lines[0].length>30,String(lines[0].length)); assert.ok(at[0]>0.65 && at[1]>0.5,at.join()); assert.ok(lines[0].every(([x,y])=>x>0 && x<1 && y>0 && y<1));
  assert.equal(one.carpets.lids,null); one.carpets.key({ code:'KeyF' }); one.run(1.5); assert.ok(!one.carpets.on); const later = room(set,one.kept); later.run(0.1); assert.deepEqual(later.strokes[0],['all',1]); later.carpets.lie(); later.run(9); assert.equal(later.carpets.lids,null); let shut = 1; for (let i=0;i<200;i++) { later.run(1/30); shut = Math.min(shut,later.carpets.lids ?? 1); } assert.equal(shut,0); assert.equal(later.carpets.lids,null); assert.equal(later.carpets.state.slept,1); assert.notEqual(later.nights.at(-1),first); assert.ok(NIGHTS>=4 && nightOf(3,1)<NIGHTS);
  later.carpets.key({ code:'KeyR' }); later.run(1); assert.deepEqual(later.carpets.state.lines,[]); assert.ok(later.cleared>1); later.game.mode = 'menu'; later.run(0.1); assert.ok(!later.carpets.on);
  const drawn = [[[0.1,0.2],[0.5,1]],[[0,0]]], had = unpack(pack(drawn)); assert.equal(had.length,2); drawn.forEach((l,i)=>l.forEach((p,j)=>p.forEach((v,k)=>assert.ok(Math.abs(v-had[i][j][k])<1e-3)))); assert.deepEqual(unpack(''),[]); assert.equal(lids(0),1); assert.equal(lids(2),0); assert.equal(lids(20),1);
});

test('the carpets are light, lie where one can point at them, and five lines are new',()=>{
  const stock = new Stock(stuff(),GOODS_SHAPES), root = new THREE.Group(); stock.at(stall.x,stall.z,stall.turn); const wares = GOODS.carpets(stock,{ w:stall.w,d:0.9,y:0.846,back:-1.58 },()=>0.5); assert.deepEqual(wares.map(w=>w.id),[...CARPETS,CARPET_RUG].map(c=>c.id)); for (const w of wares) assert.ok(Math.abs(w.x)+w.w/2<stall.w/2); stock.build(root); wares.live(root,Stock); let many = 0; root.traverse(o=>{ if (o.geometry) many += (o.geometry.index?.count ?? o.geometry.attributes.position.count)/3*(o.count ?? 1); }); assert.ok(many<12000,String(many));
  for (const make of Object.values(CARPET_SHAPES)) { const p = make().attributes.position.array; assert.ok(p.every(Number.isFinite)); }
  const lines = textsOf(['carpets','wife','husband'].map(k=>TALKS[k])).map(({ of })=>of).filter(l=>!l.sound || ['leaves','kept','red','wall','5'].includes(l.id)); assert.equal(new Set(lines).size,5); assert.equal(lines.reduce((n,l)=>n+l.says.length,0),312);
});
