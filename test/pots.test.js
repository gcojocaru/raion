// The pots of the bazaar: the kettle, the mugs and the colander for flat 79, the crate one knocks through, and the tune in the good ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const picture = new Proxy({ canvas:{} },{ get:(o,k)=>k in o ? o[k] : /^create(Linear|Radial)Gradient$/.test(k) ? () => ({ addColorStop() {} }) : k==='measureText' ? () => ({ width:10 }) : k==='getImageData' ? (x,y,w,h) => ({ data:new Uint8ClampedArray(4*w*h) }) : () => {},set:(o,k,v)=>{ o[k] = v; return true; } });
globalThis.document = { createElement:() => ({ append() {},replaceChildren() {},style:{},dataset:{},getContext:() => picture }),createElementNS:() => ({ addEventListener() {},removeEventListener() {} }),querySelector:() => null }; globalThis.addEventListener = () => {};
const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const THREE = await import('three'), { Stock } = await import('../world/stock.js'), { KETTLE, KITCHENWARE, KNOCKED, MUGS, SIEVE, SNAIL, SNAIL_HOME, atHome, bought, knocked } = await import('../world/stall-goods.js'), { withKiosks } = await import('../world/kiosk-goods.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js');
const { AWAY, DOOR, HAND, PLAYS, POTS, ROW, SHELF, STALL, START, TUNE, TURNS, eyeOf, good, handOf, held, hums, inWorld, kept, shines, wage } = await import('../world/pot-plan.js'), { BOUNDS, SELLERS, solids } = await import('../world/bazaar-plan.js'), { pushOut } = await import('../world/solid.js');
const { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { HOLES, THINGS, holes, restOf } = await import('../world/kitchenware.js'), { createPots, knuckles, trembles } = await import('../pots.js'), { BOILS, DRY, STAYS, boiling, createKettle } = await import('../kettle.js'), { KETTLE_AT, MUGS_AT, SIEVE_AT, ROOMS, place } = await import('../world/flat-plan.js'), { TALKS } = await import('../world/bazaar-talk.js');
const flags = withKiosks(places.flags), clear = ({ x,z },r = 0.26) => { const [px,pz] = pushOut(solids,x,z,r); return Math.hypot(px-x,pz-z)<1e-6; }, lei = set => [1,2,3,4,5].filter(n=>set.has(knocked(n))).length, truth = p => good(p) ? 'pot' : 'flowers';

test('a kettle, three mugs and a colander, each with its place at home, and a fourth mug that is not for sale',()=>{
  assert.deepEqual(KITCHENWARE.map(c=>c.lei),[5,2,2,2,3]); for (const c of KITCHENWARE) { assert.doesNotMatch(c.name+c.says,/[şţŞŢ]/); assert.ok(THINGS[c.id]); } for (const id of [...KITCHENWARE.map(c=>c.id),'kitchen_mug_snail']) assert.ok(existsSync(`textures/pockets/${id}.webp`),id);
  const set = new Set(['paid']), rich = purse(flags,set); set.add(KNOCKED); for (let n=1;n<=5;n++) set.add(knocked(n)); assert.equal(purse(flags,set),rich+5); assert.deepEqual([8,7,6,1,0].map(wage),[5,3,3,0,0]);
  for (const [mine,home] of [[bought(KETTLE),atHome(KETTLE)],[SNAIL,SNAIL_HOME]]) { set.add(mine); assert.ok(pockets(flags,set).some(f=>f.id===mine)); set.add(home); assert.ok(!pockets(flags,set).some(f=>f.id===mine)); }
});

test('five of the eight are good, and they make a scale: the smaller, the higher',()=>{
  assert.deepEqual(POTS.filter(good).map(p=>p.id).sort(),ROW.map(p=>p.id).sort()); for (let i=1;i<ROW.length;i++) { assert.ok(ROW[i].h<ROW[i-1].h && ROW[i].r<ROW[i-1].r && ROW[i].hz>ROW[i-1].hz); assert.ok(SHELF[ROW[i].id]-SHELF[ROW[i-1].id]>ROW[i].r+ROW[i-1].r,ROW[i].id); }
  assert.ok(good(POTS[0]) && POTS[1].cracked); assert.ok(trembles(ROW[0],0.5)>0.15 && trembles(POTS[1],0.2)===0); assert.ok(knuckles(0.13)===1 && !knuckles(0.5));
});

test('a hole shows only against the lamp, wherever his hand has swayed to, and for the tall and the small',()=>{
  for (const hand of [handOf(160),handOf(176),handOf(192),HAND.map((v,i)=>v+[0.09,0.03,0.12][i]),HAND.map((v,i)=>v-[0.05,0.04,0.02][i])]) for (const p of POTS) {
    let lit = 0, all = 0; for (let y=-TURNS.yaw;y<=TURNS.yaw;y+=0.05) for (let q=-TURNS.pitch;q<=TURNS.pitch;q+=0.05) { all++; if (shines(p,[y,q],hand)>0) lit++; } if (!p.hole) assert.equal(lit,0,p.id); else { assert.ok(lit/all>0.01 && lit/all<0.15,`${p.id} ${hand} ${lit/all}`); assert.equal(shines(p,START,hand),0,p.id); }
    assert.ok(eyeOf(hand)[1]>1.1); assert.ok(Math.hypot(...held(p,[0,p.h*0.75,0],[0.4,0.2],hand).map((v,i)=>v-hand[i]))-p.r-0.032<1e-6);
  }
  assert.deepEqual(kept([3,-3]),[TURNS.yaw,-TURNS.pitch]); for (const p of [DOOR,AWAY,PLAYS]) assert.ok(clear(p),JSON.stringify(p));
});

// The whole job. `says` is what he takes a pot for.
const basic = extra => { const m = new THREE.MeshBasicMaterial(); m.userData.extra = extra; return m; };
function stall({ set = new Set(),heard = new Set(['bazaar-kitchen:3']) } = {}) {
  const person = SELLERS.find(p=>p.id==='bazaar-kitchen'), left = new THREE.Object3D(), one = { person,here:true,at:{ x:person.x,z:person.z,heading:person.turn,speed:0 },solid:{ x:person.x,z:person.z,r:0.26 },character:{ anchors:{ rightHand:new THREE.Object3D() } } }; left.position.set(...inWorld(HAND)); one.character.anchors.rightHand.position.set(...inWorld([0.9,1.16,-0.38]));
  const stock = new Stock(new Proxy({},{ get:(o,k)=>o[k] ??= basic() }),GOODS_SHAPES); stock.at(STALL.x,STALL.z,STALL.turn); const root = new THREE.Group(), wares = GOODS.kitchen(stock,{ w:STALL.w,d:0.9,y:0.846,back:-1.58 },()=>0.5); wares.live(root,Stock); root.updateMatrixWorld(true);
  const walker = { x:DOOR.x,z:DOOR.z+0.3,heading:0,speed:0,height:0 }, said = [], log = [], notes = [], torch = { lend:null }, page = { hidden:true,dataset:{},classList:{ add() {},remove() {} },replaceChildren() {} };
  const game = { walker,yaw:0,solids,edges:BOUNDS,mode:'walk',talking:false,remark:null,held:new Set(),camera:new THREE.PerspectiveCamera(),hero:{ root:new THREE.Group(),anchors:{ leftHand:left },value:{ height:176 } },calm:{ matches:false },place:{ root,kiosks:[{ goods:'kitchen',wares }] },people:{ all:new Map([[person.id,one]]) },story:{ has:id=>set.has(id),set:id=>set.add(id),heard:(who,id)=>heard.has(who+':'+id) },cheer:text=>log.push(text),turn() {},sound:new Proxy({},{ get:(_,k)=>(...a)=>{ if (k==='pot') { notes.push([a[1],!!a[2]?.cracked]); for (const v of a[0]) assert.ok(Number.isFinite(v)); } } }),once(o,line) { heard.add(o.person.id+':'+line.id); said.push(line.id); game.remark = { left:2.5 }; } };
  const pots = createPots(game,page,torch); return { pots,game,walker,one,wares,set,heard,said,log,notes,torch,root,frame(dt = 1/30) { if (game.remark && (game.remark.left -= dt)<0) game.remark = null; if (!pots.way(dt)) walker.speed = 0; pots.step(dt); const v = pots.view(dt); if (v) for (const n of [...v.eye,...v.aim,v.fov]) assert.ok(Number.isFinite(n)); } };
}
function job({ says = truth,until = () => false,limit = 90,...more } = {}) {
  const all = stall(more), { pots } = all, found = pots.offer.find(); if (found) pots.offer.act(found); let t = 0; const begun = pots.state; for (;t<limit && pots.state && !until(pots,t);t+=1/30) { const s = pots.state; if (s.part==='work' && s.phase==='holds') { if (s.p>0.4 && !s.did) { s.did = true; pots.knock(); } if (s.p>1.1) { s.did = false; pots.judge(says(POTS[s.n])); } } all.frame(); } return { ...all,t,begun,found };
}

test('whoever hears and sees all eight gets five lei, and they stand by height afterwards',()=>{
  const all = job(); assert.ok(all.found); assert.equal(all.pots.state,null,JSON.stringify([all.t,all.begun.part,all.begun.n])); assert.equal(lei(all.set),5); assert.ok(all.set.has(KNOCKED)); assert.deepEqual(all.said,['leaves','right']); assert.equal(all.torch.lend,null); assert.ok(clear(all.walker)); assert.ok(all.t>15 && all.t<70,String(all.t));
  for (const p of POTS) { const { at } = restOf(p.id,true); assert.ok(all.wares.pots[p.id].position.distanceTo(new THREE.Vector3(...at))<1e-6,p.id); assert.equal(at[1]>0.8,good(p)); } assert.ok(all.notes.some(([hz,cracked])=>cracked && hz===712) && all.notes.some(([hz,cracked])=>!cracked && hz===784)); assert.equal(all.pots.act,null);
});

test('she puts right what he got wrong, and says why',()=>{ const all = job({ says:() => 'pot' }); assert.equal(all.pots.state,null); assert.equal(lei(all.set),2); assert.deepEqual(all.said,['leaves']); assert.ok(all.log.includes('Asta tușește.') && all.log.some(x=>x.startsWith('Asta-i cu bortă'))); const back = job({ says:p=>truth(p)==='pot' ? 'flowers' : 'pot' }); assert.equal(lei(back.set),0); assert.ok(back.log.includes('Da’ asta cîntă!')); });

test('whoever leaves at once can come back, and whoever leaves later is paid for what he has done',()=>{
  const esc = { key:'Escape',code:'Escape' }, none = job({ until:p=>{ if (p.state.part==='work') p.key(esc); return false; } }); assert.ok(!none.set.has(KNOCKED)); Object.assign(none.walker,{ x:DOOR.x,z:DOOR.z }); assert.ok(none.pots.offer.find()); assert.ok(none.wares.pots.sol.position.y<0.4); const some = job({ until:p=>{ if (p.state.n===4 && p.state.part==='work') p.key(esc); return false; } }); assert.equal(lei(some.set),2);
  const cut = job({ until:p=>p.state.n===2 }); cut.pots.stop(); assert.equal(cut.pots.state,null); assert.equal(cut.torch.lend,null); assert.ok(!job({ heard:new Set() }).found); assert.ok(!job({ set:new Set([KNOCKED]) }).found);
});

test('she taps five notes without thinking, and whoever knocks them back gets the mug with the snail',()=>{
  const all = stall({ set:new Set([KNOCKED]) }), { pots,walker,notes } = all; Object.assign(walker,{ x:PLAYS.x,z:PLAYS.z }); for (let t=0;t<14;t+=1/30) all.frame(); const hz = id => ROW.find(p=>p.id===id).hz; assert.deepEqual(notes.map(n=>n[0]),TUNE.map(hz)); assert.equal(all.one.act,undefined);
  const found = pots.offer.find(); assert.ok(found); pots.offer.act(found); for (let t=0;t<3;t+=1/30) all.frame(); notes.length = 0; const press = id => { pots.key({ code:'Digit'+(ROW.findIndex(p=>p.id===id)+1) }); for (let t=0;t<0.3;t+=1/30) all.frame(); };
  for (const id of ['do','re','mi','sol','la']) press(id); assert.ok(!all.set.has(SNAIL)); assert.equal(pots.row.part,'plays'); for (const id of TUNE) press(id); assert.equal(pots.row.part,'answers'); for (let t=0;t<9;t+=1/30) all.frame(); assert.ok(all.set.has(SNAIL)); assert.deepEqual(all.said,['snail']); assert.equal(notes.length,17); assert.equal(pots.row,null); assert.ok(hums(['la',...TUNE]) && !hums([...TUNE,'la']) && !hums(['sol']));
});

test('the kettle whistles until somebody takes it off, and there is tea, or hot water for the tub',()=>{
  assert.equal(boiling(5).whistles,0); assert.ok(boiling(BOILS-2).simmer>0.6); assert.equal(boiling(40).whistles,1); assert.ok(boiling(DRY).whistles===0);
  const set = new Set(), log = [], calls = [], kitchen = { rests:new THREE.Vector3(),stands:MUGS_AT.map(()=>new THREE.Vector3()),kettle:new THREE.Group(),mugs:MUGS_AT.map(()=>new THREE.Group()),show(o) { this.shown = o; },tea() {},step(_,o) { this.last = o; for (const v of [o.gas,o.much,o.turned,o.leans]) assert.ok(Number.isFinite(v)); } }, on = new Set(['kitchen']), walker = { x:0,z:0,speed:0 }, stand = (a,b,ta,tb,pitch = 0.2) => { [walker.x,walker.z] = place(a,b); const [x,z] = place(ta,tb); game.yaw = Math.atan2(walker.x-x,walker.z-z); game.pitch = pitch; };
  const game = { story:{ has:id=>set.has(id),set:id=>set.add(id) },walker,yaw:0,pitch:0,held:new Set(),flat:{ kitchen,isOn:r=>on.has(r),flip:r=>on.add(r),dark:{ root:{ visible:false } } },cheer:t=>log.push(t),sound:new Proxy({},{ get:(_,k)=>(...a)=>calls.push([k,...a]) }) }, kettle = createKettle(game), run = s => { for (let t=0;t<s;t+=1/20) kettle.step(1/20); }, does = () => kettle.offer.find()?.does, act = () => kettle.offer.act(kettle.offer.find());
  const stove = () => stand(1.2,KETTLE_AT.b,0.3,KETTLE_AT.b), sill = () => stand(1.4,4.7,1.4,5.4); stove(); assert.equal(does(),undefined); set.add(bought(KETTLE)); assert.match(does(),/aragaz/); act(); assert.ok(set.has(atHome(KETTLE))); act(); assert.equal(kettle.fire,0); run(BOILS-1); assert.match(does(),/stinge/); run(8); calls.length = 0; run(1); const near = calls.find(c=>c[0]==='kettle')[1]; assert.equal(near.whistles,1);
  stand(7,2.5,6,2.5); calls.length = 0; run(1); const far = calls.find(c=>c[0]==='kettle')[1]; assert.ok(far.loud<0.6*near.loud && far.loud>0.1 && far.dull<near.dull,JSON.stringify([near,far])); stove(); assert.match(does(),/ia ceainicu’/); act(); assert.ok(kettle.hot>STAYS-1);
  sill(); assert.equal(does(),undefined); for (const m of MUGS) set.add(bought(m)); set.add(SNAIL); assert.match(does(),/pervaz/); act(); assert.ok(MUGS.every(m=>set.has(atHome(m))) && set.has(SNAIL_HOME)); run(0.1); assert.deepEqual(kitchen.shown.mugs,[true,true,true,true]); assert.match(does(),/toarnă un ceai/); act(); run(4); assert.equal(kettle.full,0); assert.match(does(),/bea/); act(); run(4); assert.equal(kettle.full,-1); assert.deepEqual(log,['Ceai de tei']);
  stand(0.8,1.3,0.8,0.35); assert.match(does(),/vană/); act(); run(5); assert.equal(kettle.hot,0); assert.ok(log.at(-1).startsWith('Apă caldă')); assert.equal(does(),undefined); stove(); act(); run(DRY+1); assert.equal(kettle.fire,null); assert.match(log.at(-1),/N-a mai rămas apă/);
  // The colander, and the push that sends the points round the walls.
  stand(1.6,3.4,1.4,4.1,0); set.add(bought(SIEVE)); assert.match(does(),/atîrnă/); act(); assert.ok(set.has(atHome(SIEVE))); run(12); game.pitch = -0.4; assert.match(does(),/învîrte/); const was = kitchen.last.turned; act(); run(2); assert.ok(kitchen.last.turned-was>2); game.flat = null; kettle.step(0.1);
  for (const at of [KETTLE_AT,SIEVE_AT,...MUGS_AT]) { const [a0,a1,b0,b1] = ROOMS.kitchen; assert.ok(at.a>a0 && at.a<a1 && at.b>b0 && at.b<b1); } assert.ok(holes().length>60 && holes().every(([e])=>e>=HOLES.from && e<=HOLES.to+1e-9));
});

test('five new lines, one of them for a later visit',()=>{ const { talk,leaves,right,umbrella,snail } = TALKS.kitchen, last = talk.find(l=>l.id==='4'); assert.equal(last.if,KNOCKED); assert.equal(talk.find(l=>l.id==='3').next,'4'); const all = [leaves,right,umbrella,snail,last]; assert.equal(all.reduce((n,l)=>n+l.says.length,0),341); for (const l of all) assert.doesNotMatch(l.says,/[şţŞŢ]/); assert.equal(MUGS[2].brings,'umbrella'); assert.ok(umbrella); });
