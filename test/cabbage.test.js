// The cabbages of the bazaar: twenty heads one catches, one that answers, and what one eats afterwards, down to the bay leaf and the letter that comes of it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const picture = new Proxy({ canvas:{} },{ get:(o,k)=>k in o ? o[k] : /^create(Linear|Radial)Gradient$/.test(k) ? () => ({ addColorStop() {} }) : k==='measureText' ? () => ({ width:10 }) : () => {},set:(o,k,v)=>{ o[k] = v; return true; } });
globalThis.document = { createElement:() => ({ append() {},replaceChildren() {},style:{},dataset:{},getContext:() => picture }),createElementNS:() => ({ addEventListener() {},removeEventListener() {} }),querySelector:() => null }; globalThis.addEventListener = () => {};
const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const THREE = await import('three'), { Stock } = await import('../world/stock.js'), { ANSWERED, BAY, BILL, CABBAGES, CAUGHT, FORKFULS, HEAD, LEAVES, ROLLS, SARMALE, SOUR, atHome, bought, caught, forkGone, leafGone, rollGone } = await import('../world/stall-goods.js'), { withKiosks } = await import('../world/kiosk-goods.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js'), { perform } = await import('../character/acts.js'), { TALKS } = await import('../world/bazaar-talk.js');
const { AWAY, BEHIND, BIN, DOOR, HANDS, HEAVY, LATE, MANY, PACE, PUMPKIN, REACH, SHUTS, SIDE, SOON, STALL, START, THROWS, flight, inWorld, meets, rests, spotOf, wage } = await import('../world/cabbage-plan.js'), { BOUNDS, SELLERS, solids } = await import('../world/bazaar-plan.js'), { pushOut } = await import('../world/solid.js');
const { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { THINGS, eatenHead } = await import('../world/cabbages.js'), { createCatching } = await import('../catching.js'), { createListening } = await import('../listening.js'), { POST, READ, createCabbage } = await import('../cabbage.js'), { BOX, cabbageAtHome } = await import('../world/cabbage-home.js'), { HEAD_AT, ROOMS, SARMALE_AT, SOUR_AT, WINDOWS, KETTLE_AT, place } = await import('../world/flat-plan.js'), { SILL } = await import('../toys-home.js');
const flags = withKiosks(places.flags), clear = ({ x,z },r = 0.26) => { const [px,pz] = pushOut(solids,x,z,r); return Math.hypot(px-x,pz-z)<1e-6; }, lei = set => [1,2,3,4,5].filter(n=>set.has(caught(n))).length;

test('a head, a bag and a pot of sarmale, each with its picture and until it is eaten',()=>{
  assert.deepEqual(CABBAGES.map(c=>c.lei),[1,2,4]); for (const c of CABBAGES) { assert.doesNotMatch(c.name+c.says,/[şţŞŢ]/); assert.ok(THINGS[c.id]); } for (const id of [...CABBAGES.map(c=>c.id),'cabbage_bill']) assert.ok(existsSync(`textures/pockets/${id}.webp`),id);
  const set = new Set(['paid']), rich = purse(flags,set); set.add(CAUGHT); for (let n=1;n<=5;n++) set.add(caught(n)); assert.equal(purse(flags,set),rich+5); assert.deepEqual([20,19,17,16,13,12,8,7,0].map(wage),[5,3,3,2,2,1,1,0,0]); const has = id => pockets(flags,set).some(f=>f.id===id);
  for (const c of CABBAGES) { set.add(bought(c)); assert.ok(has(bought(c))); set.add(atHome(c)); assert.ok(!has(bought(c))); } set.add(BILL); assert.ok(has(BILL)); for (let i=0;i<LEAVES;i++) assert.ok(eatenHead(i).children.length);
});

test('every head can be reached in time, and closing the arms has its moment',()=>{
  assert.equal(THROWS.length,MANY); assert.ok(THROWS[PUMPKIN].heavy); THROWS.forEach((o,i)=>{ assert.ok(Math.abs(o.x)<=SIDE); assert.deepEqual(flight(o,1).map(v=>Math.round(1e6*v)),[o.x,HANDS.y,HANDS.z].map(v=>Math.round(1e6*v))); if (!i) return; const was = THROWS[i-1], gap = o.at+o.fly-was.at-was.fly; assert.ok(gap>(was.heavy ? HEAVY+0.34 : 0.34)+Math.max(0,Math.abs(o.x-was.x)-REACH*0.8)/PACE,String(i)); });
  assert.ok(THROWS.at(-1).at-THROWS.at(-6).at<THROWS[5].at-THROWS[0].at); const o = THROWS[0]; assert.equal(meets(o,o.fly-0.01,0,0),null); assert.equal(meets(o,o.fly,0,SOON-0.01),'caught'); assert.equal(meets(o,o.fly,0,SHUTS),'early'); assert.equal(meets(o,o.fly,REACH+0.01,0.1),'past'); assert.equal(meets(o,o.fly,0,99),null); assert.equal(meets(o,o.fly+LATE,0,99),'late');
  // Two that lie in the crate do not lie in each other, and what falls stays on the street.
  for (let i=0;i<MANY;i++) { const p = spotOf(i); assert.ok(Math.abs(p[0]-BIN.at[0])<BIN.w/2 && Math.abs(p[2]-BIN.at[2])<BIN.d/2); for (let k=0;k<i;k++) assert.ok(Math.hypot(...p.map((v,j)=>v-spotOf(k)[j]))>0.16,`${i} ${k}`); } for (const side of [-1,1]) for (let n=0;n<4;n++) { const [x,,z] = inWorld(rests(n,side)); assert.ok(clear({ x,z },0.09),`${side} ${n}`); }
});

test('one can stand there, and his arms know every part of the work',()=>{
  for (const p of [DOOR,AWAY,START,BEHIND]) assert.ok(clear(p),JSON.stringify(p)); for (const e of [-1,1]) assert.ok(clear({ x:STALL.x+e*SIDE,z:START.z }));
  for (const at of [{ },{ shut:1 },{ shut:0.5,side:0.4 },{ shut:1,out:1,heavy:1 },{ holds:0 }]) for (const arm of ['left','right']) for (const v of perform({ does:'catch',at },0,'male')[arm]) assert.ok(Number.isFinite(v));
});

const basic = extra => { const m = new THREE.MeshBasicMaterial(); m.userData.extra = extra; return m; };
function stall({ set = new Set(),heard = new Set(['bazaar-cabbage:3']) } = {}) {
  const person = SELLERS.find(p=>p.id==='bazaar-cabbage'), one = { person,here:true,at:{ x:person.x,z:person.z,heading:person.turn,speed:0 },character:{ anchors:{} } }, stock = new Stock(new Proxy({},{ get:(o,k)=>o[k] ??= basic() }),GOODS_SHAPES); stock.at(STALL.x,STALL.z,STALL.turn);
  const root = new THREE.Group(), wares = GOODS.cabbage(stock,{ w:STALL.w,d:0.9,y:0.88,back:-1.6 },()=>0.5); wares.live(root,Stock); root.updateMatrixWorld(true); const walker = { x:DOOR.x,z:DOOR.z+0.3,heading:0,speed:0,height:0 }, said = [], log = [], torch = { lend:null }, page = () => ({ hidden:true,dataset:{},classList:{ add() {},remove() {} },replaceChildren() {} });
  const game = { walker,yaw:0,solids,edges:BOUNDS,mode:'walk',talking:false,remark:null,held:new Set(),hero:{ root:new THREE.Group(),anchors:{} },calm:{ matches:false },place:{ root,kiosks:[{ goods:'cabbage',wares }] },people:{ all:new Map([[person.id,one]]) },story:{ has:id=>set.has(id),set:id=>set.add(id),heard:(who,id)=>heard.has(who+':'+id) },cheer:text=>log.push(text),turn() {},sound:new Proxy({},{ get:()=>()=>{} }),once(o,line) { heard.add(o.person.id+':'+line.id); said.push([line.id,o.person.name,line.says]); game.remark = { left:2.5 }; } };
  const job = createCatching(game,page(),torch), talks = createListening(game,page()); return { job,talks,torch,game,one,walker,wares,set,said,log,frame(dt = 1/30) { if (game.remark && (game.remark.left -= dt)<0) game.remark = null; if (!job.way(dt) && !talks.way(dt)) walker.speed = 0; job.step(dt); talks.step(dt); for (const v of [job.view(dt),talks.view(dt)]) if (v) for (const n of [...v.eye,...v.aim,v.fov]) assert.ok(Number.isFinite(n)); if (job.act) for (const n of Object.values(job.act.at)) assert.ok(Number.isFinite(n)); } };
}
// Somebody who goes where each comes down and closes his arms `early` seconds before it is there. `misses` he lets go by, and `drops` he does not hold on to.
function play({ misses = [],early = 0.15,holds = true,keys = false,until = () => false,limit = 90,...more } = {}) {
  const all = stall(more), { job } = all, found = job.offer.find(); if (found) job.offer.act(found); let t = 0; for (;t<limit && job.state && !until(job);t+=1/30) { const s = job.state;
    if (s.part==='work') { const o = s.heads.find(o=>['lifts','flies'].includes(o.state)); if (o) { const to = misses.includes(o.i) ? (o.x>0 ? o.x-0.6 : o.x+0.6) : o.x; if (keys) { s.keys.clear(); if (Math.abs(to-s.x)>0.06) s.keys.add(to>s.x ? 'KeyA' : 'KeyD'); } else if (!s.has?.heavy) job.move(to); const u = s.t-o.at; if (!s.has && !s.stows) job.closes(u>o.fly-early && u<o.fly+0.2 && !misses.includes(o.i)); } if (s.has?.heavy) job.closes(holds); }
    all.frame(); }
  return { ...all,found,t };
}

test('twenty heads bring five lei, with the mouse and with the keys, and then they lie in the crate',()=>{
  for (const keys of [false,true]) { const all = play({ keys }); assert.ok(all.found); assert.equal(all.job.state,null,String(all.t)); assert.equal(lei(all.set),5,all.log.join()); assert.deepEqual(all.said.map(([id])=>id),['catches','right']); assert.ok(all.t>38 && all.t<60,String(all.t)); assert.ok(clear(all.walker)); assert.equal(all.job.act,null); assert.equal(all.torch.lend,null); assert.equal(all.one.act,undefined); assert.equal(all.job.offer.find(),null); assert.equal(all.wares.lies.length,MANY); }
});

test('what falls costs, arms that close too early are in the way, and a pumpkin has to be held',()=>{
  const three = play({ misses:[2,5,9] }); assert.equal(lei(three.set),3); assert.deepEqual(three.said.map(([id])=>id),['catches']); assert.ok(three.wares.lies.filter(o=>o.position.y<0.11).length===3); const loose = play({ holds:false }); assert.equal(lei(loose.set),3); assert.ok(loose.log.some(x=>/Bostanu’/.test(x))); const wild = play({ early:0.42 }); assert.equal(lei(wild.set),0,wild.log.join()); assert.ok(wild.log.includes('Prea devreme.') && wild.set.has(CAUGHT));
});

test('whoever leaves at once can come back, and whoever leaves later is paid for what he has caught',()=>{
  const esc = { key:'Escape',code:'Escape' }, none = play({ until:p=>{ if (p.state.part==='work' && !p.state.next) p.key(esc); return false; } }); assert.equal(none.job.state,null); assert.ok(!none.set.has(CAUGHT)); Object.assign(none.walker,{ x:DOOR.x,z:DOOR.z }); assert.ok(none.job.offer.find()); const some = play({ until:p=>{ if (p.state.right===9 && p.state.part==='work') p.key(esc); return false; } }); assert.equal(some.job.state,null); assert.equal(lei(some.set),1); assert.equal(some.one.act,undefined);
  const cut = play({ until:p=>p.state.right===2 }); cut.job.stop(); assert.equal(cut.job.state,null); assert.equal(cut.wares.lies.length,0); assert.equal(cut.torch.lend,null); assert.ok(!play({ heard:new Set() }).found); assert.ok(!play({ set:new Set([CAUGHT]) }).found);
});

test('behind the pile a cabbage may answer, and he asks to hear it again',()=>{
  const all = stall({ set:new Set([CAUGHT]) }), { talks,walker,said,frame,set,wares } = all, run = s => { for (let t=0;t<s;t+=1/30) frame(); }; run(5); assert.equal(said.length,0,'only from behind the pile'); Object.assign(walker,{ x:BEHIND.x,z:BEHIND.z }); run(1); assert.equal(said.length,0); run(2); assert.equal(said.at(-1)[0],'nobody'); assert.equal(talks.offer.find(),null,'not into his words'); run(3); const f = talks.offer.find(); assert.match(f.does,/din varză/); talks.offer.act(f); run(0.2); assert.equal(talks.act,'squat');
  for (let t=0;t<20 && talks.state?.part!=='asks';t+=1/30) frame(); assert.deepEqual(said.at(-2),['answers','Varza','Vine mîine.']); assert.equal(said.at(-1)[0],'again'); assert.ok(!set.has(ANSWERED)); run(5); assert.equal(talks.state.part,'asks'); talks.key({ code:'KeyF',key:'f' }); for (let t=0;t<30 && talks.state;t+=1/30) frame(); assert.equal(said.at(-2)[2],'Vine mîine.'); assert.equal(said.at(-1)[0],'keeps'); assert.ok(set.has(ANSWERED)); assert.ok(wares.listens.visible); assert.equal(talks.act,null); assert.equal(all.one.act,undefined); run(6); assert.equal(talks.offer.find(),null);
  const shy = stall({ set:new Set([CAUGHT]) }); Object.assign(shy.walker,{ x:BEHIND.x,z:BEHIND.z }); for (let t=0;t<6;t+=1/30) shy.frame(); shy.talks.offer.act(); while (shy.talks.state?.part!=='asks') shy.frame(); shy.talks.key({ key:'Escape',code:'Escape' }); assert.equal(shy.talks.state,null); assert.ok(!shy.set.has(ANSWERED)); assert.ok(shy.talks.offer.find() || shy.game.remark);
});

function home(kept = {}) {
  const set = new Set(CABBAGES.map(bought)), log = [], root = cabbageAtHome(()=>basic()), walker = { x:0,z:0,heading:0,height:0 }, all = { ...kept }, sounds = [], scene = new THREE.Group();
  const game = { scene,story:{ has:id=>set.has(id),set:id=>set.add(id) },store:{ get:k=>all[k] ?? null,set(k,v) { all[k] = v; } },walker,yaw:0,place:{},held:new Set(),flat:{ cabbage:root },cheer:t=>log.push(t),sound:new Proxy({},{ get:(o,k)=>()=>{ sounds.push(k); } }) }, torch = { lend:null }, cabbage = createCabbage(game,torch);
  const run = (s,more = {}) => { for (let t=0;t<s;t+=1/30) cabbage.step(1/30,{ open:false,...more }); }, at = (spot,da,db) => { const [x,z] = place(spot.a,spot.b), [hx,hz] = place(spot.a+da,spot.b+db); Object.assign(walker,{ x:hx,z:hz }); game.yaw = Math.atan2(hx-x,hz-z); }, does = () => cabbage.offer.find()?.does, go = () => { const f = cabbage.offer.find(); cabbage.offer.act(f); return f.does; }; return { set,log,root,walker,game,scene,cabbage,torch,run,at,does,go,sounds,store:all };
}
test('the bag drips on the way, and in the sink no more',()=>{
  const { set,log,scene,walker,cabbage,run,sounds } = home(), walk = m => { for (let k=0;k<m/0.05;k++) { walker.z -= 0.05; cabbage.step(1/30,{ open:true }); } }; walk(20); const mesh = scene.children.find(o=>o.name==='brine'); assert.ok(mesh.count>15 && mesh.count<=40,String(mesh.count)); assert.ok(sounds.includes('drops')); assert.deepEqual(log,['Punga picură.']); walk(60); assert.equal(mesh.count,40); const heard = sounds.length; walker.z = 50; cabbage.step(1/30,{ open:true }); assert.equal(sounds.length,heard,'the trolleybus does not count'); set.add(atHome(SOUR)); walk(10); assert.equal(sounds.length,heard); run(1);
});

test('leaf by leaf down to the stump, and out of the bag until the brine',()=>{
  const { set,log,root,cabbage,run,at,does,go,sounds } = home(); at(HEAD_AT,0,-0.9); assert.match(go(),/pervaz/); assert.ok(set.has(atHome(HEAD))); run(0.1); assert.ok(root.heads[0].visible); for (let n=1;n<=LEAVES;n++) { assert.equal(does(),n===LEAVES ? 'mănînci cocenu’' : 'rupi o foaie'); go(); run(1); assert.ok(n===LEAVES || root.leaf.visible); run(2); assert.ok(set.has(leafGone(n))); assert.equal(root.heads.filter(o=>o.visible).length,n<LEAVES ? 1 : 0); } assert.equal(does(),undefined); assert.match(log.at(-1),/cocean/); assert.equal(new Set(log).size,LEAVES);
  at(SOUR_AT,0.8,0); assert.match(go(),/chiuvetă/); run(0.1); assert.ok(root.bag.visible); for (let n=1;n<=FORKFULS;n++) { assert.match(does(),n===FORKFULS ? /moarea/ : /murată/); go(); run(3); assert.ok(set.has(forkGone(n))); } assert.ok(!root.bag.visible && sounds.includes('trickle')); assert.equal(does(),undefined); assert.ok(!cabbage.on);
});

test('whoever finds the bay leaf gets a letter, and it is the electricity bill',()=>{
  const { set,log,root,walker,scene,game,cabbage,torch,run,at,does,go,store } = home(); set.delete(bought(SOUR)); at(SARMALE_AT,0.8,0); assert.match(go(),/aragaz/); run(0.1); assert.ok(root.pot.visible); for (let n=1;n<=ROLLS;n++) { assert.equal(set.has(BAY),n>4); go(); run(1.6); if (n===4) assert.ok(root.bay.visible); run(3); assert.ok(set.has(rollGone(n))); } assert.ok(!root.bay.visible); assert.equal(root.rolls.filter(o=>o.visible).length,0); assert.equal(does(),undefined);
  const stand = () => Object.assign(walker,{ x:BOX[0],z:BOX[2]+0.7,height:BOX[1]-1.44 }); assert.equal(cabbage.letter.find(),null); Object.assign(walker,{ x:0,z:0 }); for (let k=0;k<POST/2-40;k++) cabbage.step(1,{ open:false }); assert.ok(JSON.parse(store['raion-letter-v1']).waits<POST); const later = home(store).cabbage; assert.ok(later.waits<POST); stand(); for (let k=0;k<POST;k++) cabbage.step(1,{ open:false }); assert.equal(cabbage.letter.find(),null,'it does not come while one looks'); Object.assign(walker,{ x:0,z:0 }); run(3); stand(); const f = cabbage.letter.find(); assert.equal(f.does,'scoți scrisoarea'); game.place = { root:new THREE.Group() }; assert.equal(cabbage.letter.find(),null); game.place = {};
  cabbage.letter.act(f); run(2); assert.ok(torch.lend); assert.ok(scene.children.some(o=>o.name==='bill' && o.visible)); assert.ok(cabbage.key({ code:'KeyF',key:'f' })); assert.ok(set.has(BILL)); assert.equal(log.at(-1),READ); run(2); assert.equal(torch.lend,null); assert.ok(!scene.children.some(o=>o.name==='bill' && o.visible)); assert.equal(cabbage.letter.find(),null);
  const inside = (o,[a0,a1,b0,b1])=>o.a>a0 && o.a<a1 && o.b>b0 && o.b<b1+0.5; assert.ok(inside(HEAD_AT,ROOMS.living) && inside(SOUR_AT,ROOMS.kitchen) && inside(SARMALE_AT,ROOMS.kitchen)); assert.ok(Math.abs(HEAD_AT.a-WINDOWS[1])<0.66); for (const a of Object.values(SILL)) assert.ok(Math.abs(a-HEAD_AT.a)>0.15); assert.ok(Math.hypot(KETTLE_AT.a-SARMALE_AT.a,KETTLE_AT.b-SARMALE_AT.b)>0.2);
});

test('eight new lines, and the last only for whoever has answered him',()=>{ const { talk,catches,right,rolls,nobody,answers,again,keeps } = TALKS.cabbage, last = talk.find(l=>l.id==='4'); assert.equal(last.if,ANSWERED); assert.equal(talk.find(l=>l.id==='2').next,'4'); const all = [catches,right,rolls,nobody,answers,again,keeps,last]; assert.equal(all.reduce((n,l)=>n+l.says.length,0),387); for (const l of all) assert.doesNotMatch(l.says,/[şţŞŢ]/); assert.equal(answers.by,'player'); assert.equal(TALKS.cabbage[SARMALE.brings],rolls); });
