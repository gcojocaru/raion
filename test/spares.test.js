// The car parts of the bazaar: the three things for flat 79, the lamp one holds for whoever sells them, and the spanner of 13 that is not there.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const picture = new Proxy({ canvas:{} },{ get:(o,k)=>k in o ? o[k] : k==='createLinearGradient' ? () => ({ addColorStop() {} }) : k==='measureText' ? () => ({ width:10 }) : k==='getImageData' ? (x,y,w,h) => ({ data:new Uint8ClampedArray(4*w*h) }) : () => {},set:(o,k,v)=>{ o[k] = v; return true; } });
globalThis.document = { createElement:() => ({ append() {},replaceChildren() {},style:{},dataset:{},getContext:() => picture }),createElementNS:() => ({ addEventListener() {},removeEventListener() {} }),querySelector:() => null }; globalThis.addEventListener = () => {};
const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const THREE = await import('three'), { Stock } = await import('../world/stock.js'), { COIN, DOG, HORN, KNOB, LAMP, SHOUTED, SPARES, atHome, bought, lamp } = await import('../world/stall-goods.js'), { withKiosks } = await import('../world/kiosk-goods.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js');
const { AWAY, DARK, DOOR, HIS, NUTS, PARTS, REACH, ROW, STALL, WIDE, inWorld, kept, lit, sway, tries, wage } = await import('../world/lamp-plan.js'), { BOUNDS, SELLERS, solids } = await import('../world/bazaar-plan.js'), { pushOut } = await import('../world/solid.js');
const { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { GADGETS, spanner } = await import('../world/spares.js'), { createHoldLamp } = await import('../hold-lamp.js'), { FEELS, createSpares, nod } = await import('../spares.js'), { DOG_AT, HORN_AT, place, ROOMS } = await import('../world/flat-plan.js'), { HOME } = await import('../world/stair-plan.js'), { TALKS } = await import('../world/bazaar-talk.js'), { textsOf } = await import('../tools/sound-sheet.js');
const flags = withKiosks(places.flags), clear = ({ x,z },r = 0.26) => { const [px,pz] = pushOut(solids,x,z,r); return Math.hypot(px-x,pz-z)<1e-6; }, lei = set => [1,2,3,4,5].filter(n=>set.has(lamp(n))).length;

test('a dog, a horn and a knob, each for its place at home, and five lei for the lamp at most, once',()=>{
  assert.deepEqual(SPARES.map(c=>c.lei),[3,5,2]); for (const c of SPARES) { assert.doesNotMatch(c.name+c.says,/[şţŞŢ]/); assert.ok(existsSync(`textures/pockets/${c.id}.webp`),c.id); assert.ok(GADGETS[c.id]); }
  const set = new Set(['paid']), rich = purse(flags,set); set.add(LAMP); for (let n=1;n<=5;n++) set.add(lamp(n)); assert.equal(purse(flags,set),rich+5); assert.ok(!pockets(flags,set).some(f=>/^lamp_/.test(f.id))); assert.deepEqual([wage(4,0),wage(4,1),wage(3,0),wage(0,2)],[5,4,3,0]);
  set.add(bought(DOG)); assert.ok(pockets(flags,set).some(f=>f.id===bought(DOG))); set.add(atHome(DOG)); assert.ok(!pockets(flags,set).some(f=>f.id===bought(DOG)));
});

test('for 13 there is no spanner: the next ones do not fit either, and a coin beside the 14 does',()=>{
  assert.deepEqual(PARTS.map(p=>p.size),[10,8,17,13]); for (const { size } of PARTS.slice(0,3)) { assert.ok(ROW.includes(size)); assert.equal(tries(size,size,null),'fits'); }
  assert.equal(tries(13,13,null),'gone'); assert.equal(tries(13,12,null),'small'); assert.equal(tries(13,14,null),'large'); assert.equal(tries(13,'coin',null),'money'); assert.equal(tries(13,'coin',12),'money'); assert.equal(tries(13,'coin',14),'wedged'); assert.equal(tries(10,'coin',14),'money'); assert.equal(tries(13,'pliers',null),'spoils');
  const wide = size => { const g = spanner(size); g.computeBoundingBox(); return g.boundingBox.max.x-g.boundingBox.min.x; }; assert.ok(wide(17)>wide(14) && wide(14)>wide(8) && wide(8)>0.1 && wide(17)<0.24);
});

test('everything he works on can be lit, and what he drops lies where the light is not',()=>{
  for (const p of PARTS) for (const s of p.spots) { assert.deepEqual(kept([s[0],s[2]]),[s[0],s[2]]); assert.ok(Math.abs(s[1]-REACH.y)<0.1); } for (const n of NUTS) { assert.deepEqual(kept([n[0],n[2]]),[n[0],n[2]]); for (const p of PARTS) for (const s of p.spots) assert.ok(!lit([n[0],n[2]],s,WIDE*0.9),`${p.id} ${n}`); }
  // The arm that holds it gets tired, but never so much that it could not be held against.
  let most = 0; for (let t=0;t<240;t+=0.05) most = Math.max(most,Math.hypot(...sway(t))); assert.ok(most>0.05 && most<0.8*WIDE,String(most)); for (const p of [DOOR,AWAY,...HIS]) assert.ok(clear(p),JSON.stringify(p));
});

// The whole job. `lights` says where the lamp is held, and `picks` what he is given.
const basic = extra => { const m = new THREE.MeshBasicMaterial(); m.userData.extra = extra; return m; };
function job({ lights = s=>s.phase==='nut' ? NUTS[(s.stops-1)%NUTS.length] : PARTS[s.n].spots[s.j],picks = s=>[PARTS[s.n].size],set = new Set(),heard = new Set(['bazaar-spares:4']),limit = 240,until = () => false } = {}) {
  const person = SELLERS.find(p=>p.id==='bazaar-spares'), hand = new THREE.Object3D(), one = { person,here:true,at:{ x:person.x,z:person.z,heading:person.turn,speed:0,height:0,stop:0,wait:0 },solid:{ x:person.x,z:person.z,r:0.26 },character:{ root:new THREE.Group(),anchors:{ rightHand:hand },value:{ height:172 } } }, stuff = Object.fromEntries(['metal','rubber','newsprint'].map(k=>[k,basic()]));
  const stock = new Stock(stuff,GOODS_SHAPES); stock.at(STALL.x,STALL.z,STALL.turn); const root = new THREE.Group(), wares = GOODS.spares(stock,{ w:STALL.w,d:1,y:0.9 },()=>0.5); wares.live(root,Stock); root.updateMatrixWorld(true); const walker = { x:DOOR.x,z:DOOR.z-0.3,heading:Math.PI,speed:0,height:0 }, said = [], log = [], given = [], jumps = [], torch = { lend:null }; hand.position.set(...inWorld([-1.4,0.9,-0.4]));
  const page = { hidden:true,dataset:{},classList:{ add() {},remove() {} },replaceChildren() {} }, game = { walker,get solids() { return [...solids,one.solid]; },edges:BOUNDS,mode:'walk',talking:false,remark:null,held:new Set(),camera:new THREE.PerspectiveCamera(),hero:{ root:new THREE.Group() },calm:{ matches:false },place:{ root,kiosks:[{ goods:'spares',wares }] },people:{ all:new Map([[person.id,one]]) },story:{ has:id=>set.has(id),set:id=>set.add(id),heard:(who,id)=>heard.has(who+':'+id) },cheer:text=>log.push(text),turn() {},sound:new Proxy({},{ get:() => () => {} }),
    once(o,line) { heard.add(o.person.id+':'+line.id); said.push(line.id); game.remark = { left:2.5 }; } };
  const lampJob = createHoldLamp(game,page,torch), offered = !!lampJob.offer.find(); if (offered) lampJob.offer.act(); let t = 0, asked = '', bent = 0; const begun = lampJob.state;
  for (;t<limit && lampJob.state && !until(lampJob,t);t+=1/30) {
    const s = lampJob.state; if (game.remark && (game.remark.left -= 1/30)<0) game.remark = null;
    if (s.part==='work') { const [x,,z] = lights(s,t); s.aim = [x,z]; if (s.phase==='ask' && s.p>0.4) { const list = picks(s), key = s.n+':'+asked.split('|').filter(k=>k===String(s.n)).length, nth = +key.split(':')[1]; const what = list[Math.min(nth,list.length-1)]; asked += '|'+s.n; given.push(what); lampJob.give(ROW.indexOf(what)); } }
    if (!lampJob.way(1/30)) walker.speed = 0; const was = { ...one.at }; one.runs?.(1/30); if (Math.hypot(one.at.x-was.x,one.at.z-was.z)>0.2) jumps.push(t); if (one.act?.does==='mend') { bent = Math.max(bent,one.act.at.down); for (const v of [...one.act.at.at,one.act.at.out,one.act.at.looks]) assert.ok(Number.isFinite(v)); } Object.assign(one.solid,{ x:one.at.x,z:one.at.z }); lampJob.step(1/30); const v = lampJob.view(1/30); if (v) for (const n of [...v.eye,...v.aim,v.fov]) assert.ok(Number.isFinite(n));
  }
  return { job:lampJob,begun,set,heard,said,log,t,one,walker,offered,wares,given,jumps,bent,torch,game };
}

test('with the light on his hands and the coin he pays five lei, and he goes back to where he stood',()=>{
  const all = job({ picks:s=>s.n===3 ? [12,14,'coin'] : [PARTS[s.n].size] }); assert.ok(all.offered); assert.equal(all.job.state,null,JSON.stringify([all.t,all.begun.part,all.begun.phase,all.begun.n])); assert.equal(lei(all.set),5); assert.ok(all.set.has(LAMP) && all.set.has(COIN) && !all.set.has(SHOUTED)); assert.deepEqual(all.said,['leaves','coin']); assert.ok(all.log.includes('Mică. Nu intră.') && all.log.includes('Mare. Se învîrte în gol.'),all.log.join('|'));
  const { at,person } = all.one; assert.ok(Math.hypot(at.x-person.x,at.z-person.z)<0.3,JSON.stringify(at)); assert.ok(!all.one.runs && !all.one.act); assert.equal(all.bent,1); assert.deepEqual(all.jumps,[]); assert.equal(all.torch.lend,null); assert.ok(clear(all.walker)); assert.ok(all.t>35 && all.t<110,String(all.t));
  // What he took off lies beside the car, and he does not ask again.
  assert.ok(Object.values(all.wares.parts).every(o=>o.position.z>1 && o.position.y<0.2)); assert.equal(all.job.offer.find(),false);
});

test('whoever lights something else is shouted at once, has to find the nut, and gets one leu less',()=>{
  let away = 0; const all = job({ lights:(s,t)=>s.phase==='nut' ? NUTS[(s.stops-1)%NUTS.length] : s.phase==='turn' && s.stops<2 && s.n===away ? [-1.8,0,0.4] : ((away = s.stops ? 2 : 0),PARTS[s.n].spots[s.j]),picks:s=>s.n===3 ? [14,'coin'] : [PARTS[s.n].size] });
  assert.equal(all.begun.stops,2); assert.equal(lei(all.set),4); assert.deepEqual(all.said,['leaves','shouts','coin','sorry']); assert.equal(all.log.filter(x=>x==='Piulița!').length,2); assert.ok(DARK<1.5);
});

test('the pliers get it off as well, but what they have chewed on is worth nothing',()=>{ const all = job({ picks:s=>s.n===3 ? [13,'coin','pliers'] : [PARTS[s.n].size] }); assert.equal(lei(all.set),3); assert.ok(!all.set.has(COIN)); assert.ok(all.log.includes('Locu’ îi gol.') && all.log.some(x=>x.startsWith('Banu’'))); });

test('whoever leaves early is paid for what is off, and whoever leaves at once can come back',()=>{
  const some = job({ until:j=>{ if (j.state.n===2 && j.state.part==='work') j.key({ key:'Escape',code:'Escape' }); return false; } }); assert.equal(lei(some.set),2); assert.ok(some.set.has(LAMP)); const none = job({ until:j=>{ if (j.state.part==='work' && j.state.t>1) j.key({ key:'Escape',code:'Escape' }); return false; } }); assert.equal(lei(none.set),0); assert.ok(!none.set.has(LAMP)); Object.assign(none.walker,{ x:DOOR.x,z:DOOR.z }); assert.ok(none.job.offer.find());
  const cut = job({ until:j=>j.state.part==='work' && j.state.n===1 }); cut.job.stop(); assert.equal(cut.job.state,null); assert.ok(!cut.one.runs && !cut.one.act); assert.equal(cut.torch.lend,null); assert.ok(cut.wares.parts.battery.position.z<0); assert.ok(!job({ heard:new Set() }).offered); assert.ok(!job({ set:new Set([LAMP]) }).offered);
});

test('the dog nods before the trolleybus is there, and the horn rings in place of the bell',()=>{
  const set = new Set(), log = [], [dx,dz] = place(DOG_AT.a,DOG_AT.b), walker = { x:dx,z:dz-0.8,speed:0 }, head = new THREE.Object3D(); head.name = 'head'; const gadgets = Object.fromEntries(SPARES.map(w=>[w.id,new THREE.Group()])); gadgets[DOG.id].add(head);
  const game = { story:{ has:id=>set.has(id),set:id=>set.add(id) },walker,yaw:Math.PI,home:true,held:new Set(),flat:{ gadgets },sound:new Proxy({},{ get:(_,k)=>(...a)=>log.push([k,...a]) }) }, spares = createSpares(game); assert.equal(spares.offer.find(),null); set.add(bought(DOG)); const found = spares.offer.find(); assert.equal(found?.ware,DOG); spares.offer.act(found); assert.ok(set.has(atHome(DOG))); assert.equal(spares.offer.find(),null);
  for (let i=0;i<600;i++) spares.step(1/30,[HOME.door+90,9]); assert.ok(gadgets[DOG.id].visible && !gadgets[HORN.id].visible); assert.equal(spares.nods,0); let most = 0; for (let x=90;x>40;x-=0.3) { spares.step(1/30,[HOME.door+x,9]); if (x>FEELS+1) assert.equal(spares.nods,0); most = Math.max(most,Math.abs(spares.nods)); } assert.ok(most>0.08,String(most)); assert.ok(Math.abs(nod(12,0.3))<0.01);
  log.length = 0; spares.ring(1,1.2); assert.equal(log[0][0],'bell'); set.add(atHome(HORN)); log.length = 0; spares.ring(1,1.2); spares.ring(1); assert.deepEqual(log.map(l=>l[0]),['horn','horn']); assert.ok(log[0][3]>log[1][3]);
  const [a0,a1,b0,b1] = ROOMS.living; assert.ok(DOG_AT.a>a0 && DOG_AT.a<a1 && DOG_AT.b>b0 && DOG_AT.b<b1); assert.ok(HORN_AT.z<HOME.near);
  // The knob takes the place of the wooden handle on the chain, and leaves the chain as it is.
  const part = name => Object.assign(new THREE.Object3D(),{ name }), chain = new THREE.Group(), handle = part('stock_handle_wood'), links = part('stock_link_iron'); chain.add(handle,links); game.flat.bath = { chain }; spares.step(1/30,null); assert.ok(handle.visible && links.visible); set.add(atHome(KNOB)); spares.step(1/30,null); assert.ok(!handle.visible && links.visible && gadgets[KNOB.id].visible);
});

test('five new lines, one of them for a later visit',()=>{ const { talk,leaves,shouts,coin,sorry } = TALKS.spares, last = talk.find(l=>l.id==='5'); assert.equal(last.if,LAMP); assert.equal(talk.find(l=>l.id==='4').next,'5'); const all = [leaves,shouts,coin,sorry,last]; assert.equal(all.reduce((n,l)=>n+l.says.length,0),282); for (const l of all) assert.doesNotMatch(l.says,/[şţŞŢ]|\btot\b.*\btoți\b/); });
