// The pickles of the bazaar: five jars after a sheet in two hands, and what stands in flat 79 afterwards.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const picture = new Proxy({ canvas:{} },{ get:(o,k)=>k in o ? o[k] : /^create(Linear|Radial)Gradient$/.test(k) ? () => ({ addColorStop() {} }) : k==='measureText' ? () => ({ width:10 }) : () => {},set:(o,k,v)=>{ o[k] = v; return true; } });
globalThis.document = { createElement:() => ({ append() {},replaceChildren() {},style:{},dataset:{},getContext:() => picture }),createElementNS:() => ({ addEventListener() {},removeEventListener() {} }),querySelector:() => null }; globalThis.addEventListener = () => {};
const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const THREE = await import('three'), { Stock } = await import('../world/stock.js'), { CHERRY, CLOSED, CUCUMBER, CUCUMBERS, EMPTY, KETTLE, LAYERS, LEMONADE, MUSHROOM, PICKLES, RETURNED, SHEET_HOME, SIPPED, atHome, bought, closed, crunched, grown } = await import('../world/stall-goods.js'), { withKiosks } = await import('../world/kiosk-goods.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js');
const { AWAY, BOWLS, BREAKS, DOOR, HERS, JARS, STALL, TIGHT, bowlAt, filled, further, inWorld, rowAt, split, state, wage, wrong } = await import('../world/pickle-plan.js'), { BOUNDS, SELLERS, solids } = await import('../world/bazaar-plan.js'), { pushOut } = await import('../world/solid.js');
const { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { THINGS, asWritten, restOf } = await import('../world/pickles.js'), { createPickling } = await import('../pickling.js'), { FISH, STUCK, createPantry, deepFor, hand } = await import('../pantry.js'), { createKettle } = await import('../kettle.js'), { pantryAtHome } = await import('../world/pantry-home.js'), { MUGS_AT, MUSHROOM_AT, OIL_AT, PICKLES_AT, RECIPE_AT, ROOMS, place } = await import('../world/flat-plan.js'), { TALKS } = await import('../world/bazaar-talk.js'), { perform } = await import('../character/acts.js');
const flags = withKiosks(places.flags), clear = ({ x,z },r = 0.26) => { const [px,pz] = pushOut(solids,x,z,r); return Math.hypot(px-x,pz-z)<1e-6; }, lei = set => [1,2,3,4,5].filter(n=>set.has(closed(n))).length;

test('cucumbers, a mushroom and a bottle that says lemonade, and a leu for the empty jar',()=>{
  assert.deepEqual(PICKLES.map(c=>c.lei),[3,2,2]); for (const c of PICKLES) { assert.doesNotMatch(c.name+c.says,/[şţŞŢ]/); assert.ok(THINGS[c.id]); } for (const id of [...PICKLES.map(c=>c.id),'jars_empty','jars_sheet']) assert.ok(existsSync(`textures/pockets/${id}.webp`),id);
  const set = new Set(['paid']), rich = purse(flags,set); set.add(CLOSED); for (let n=1;n<=5;n++) set.add(closed(n)); assert.equal(purse(flags,set),rich+5); assert.deepEqual([5,4,3,1,0].map(wage),[5,3,3,1,0]); set.add(EMPTY); assert.ok(pockets(flags,set).some(f=>f.id===EMPTY)); set.add(RETURNED); assert.equal(purse(flags,set),rich+6); assert.ok(!pockets(flags,set).some(f=>f.id===EMPTY));
});

test('each jar is right only as the sheet wants it, and the cherry leaf is never wrong',()=>{
  for (const j of JARS) { assert.ok(filled(j,asWritten(j)),j.id); assert.ok(filled(j,['cherry',...asWritten(j)])); for (const k of JARS) assert.equal(filled(j,asWritten(k)),j===k || !j.label && !k.label,j.id+k.id); }
  const [one,nephew,,cumatra,godson] = JARS, plain = asWritten(one); assert.ok(filled(one,['garlic','horseradish','tomatoes','pepper','dill'])); for (const list of [[],['tomatoes'],['dill',...plain.slice(0,3),'pepper'],[...plain,'dill'],['tomatoes',...plain.filter(x=>x!=='tomatoes')]]) { assert.ok(!filled(one,list),list.join()); assert.ok(wrong(one,list).length<48); }
  assert.match(wrong(nephew,plain),/Nepotu’/); assert.match(wrong(cumatra,plain),/usturoi/); assert.match(wrong(godson,plain),/chiparcă/); assert.equal(split(['garlic']),null); assert.deepEqual([TIGHT-0.01,TIGHT,BREAKS-0.01,BREAKS].map(state),['wet','dry','dry','broken']); assert.ok(Math.abs(further(3,-3)-0.0451)<0.001 && further(1,0.5)===0);
});

test('one can stand there, and nothing on the counter stands in something else',()=>{
  for (const p of [DOOR,AWAY]) assert.ok(clear(p),JSON.stringify(p)); const all = [...JARS.map((_,i)=>[...rowAt(i),0.062]),[...HERS,0.062],...BOWLS.map((_,i)=>[...bowlAt(i),0.063])]; all.forEach((a,i)=>all.slice(i+1).forEach(b=>assert.ok(Math.hypot(a[0]-b[0],a[2]-b[2])>a[3]+b[3]-0.001,JSON.stringify([a,b]))));
  for (const [does,at] of [['close',{ from:'over',to:'tomatoes',k:0.4 }],['close',{ keys:1,turns:2.3 }],['fish',{ deep:1.7,eats:0.3 }]]) for (const arm of ['left','right']) for (const v of perform({ does,at },0,'male')[arm]) assert.ok(Number.isFinite(v));
});

// The whole job. `fills` is what goes into a jar, and `turns` how far its lid is turned, the first time and once more.
const basic = extra => { const m = new THREE.MeshBasicMaterial(); m.userData.extra = extra; return m; };
function stall({ set = new Set(),heard = new Set(['bazaar-jars:4']) } = {}) {
  const person = SELLERS.find(p=>p.id==='bazaar-jars'), right = new THREE.Object3D(), one = { person,here:true,at:{ x:person.x,z:person.z,heading:person.turn,speed:0 },character:{ anchors:{} } }; right.position.set(...inWorld([0,1.2,0.38]));
  const stock = new Stock(new Proxy({},{ get:(o,k)=>o[k] ??= basic() }),GOODS_SHAPES); stock.at(STALL.x,STALL.z,STALL.turn); const root = new THREE.Group(), wares = GOODS.jars(stock,{ w:STALL.w,d:0.9,y:0.88,back:-1.6 },()=>0.5); wares.live(root,Stock); root.updateMatrixWorld(true);
  const walker = { x:DOOR.x,z:DOOR.z+0.3,heading:0,speed:0,height:0 }, said = [], log = [], torch = { lend:null }, page = { hidden:true,dataset:{},classList:{ add() {},remove() {} },replaceChildren() {} };
  const game = { walker,yaw:0,solids,edges:BOUNDS,mode:'walk',talking:false,remark:null,held:new Set(),camera:new THREE.PerspectiveCamera(),hero:{ root:new THREE.Group(),anchors:{ rightHand:right },value:{ height:176 } },calm:{ matches:false },place:{ root,kiosks:[{ goods:'jars',wares }] },people:{ all:new Map([[person.id,one]]) },story:{ has:id=>set.has(id),set:id=>set.add(id),heard:(who,id)=>heard.has(who+':'+id) },cheer:text=>log.push(text),turn() {},sound:new Proxy({},{ get:()=>()=>{} }),once(o,line) { heard.add(o.person.id+':'+line.id); said.push(line.id); game.remark = { left:2.5 }; } };
  const job = createPickling(game,page,torch); return { job,torch,game,walker,wares,set,said,log,frame(dt = 1/30) { if (game.remark && (game.remark.left -= dt)<0) game.remark = null; if (!job.way(dt)) walker.speed = 0; job.step(dt); const v = job.view(dt); if (v) for (const n of [...v.eye,...v.aim,v.fov]) assert.ok(Number.isFinite(n)); const { act } = job; if (act) for (const n of [act.at.k,act.at.turns,act.at.keys,act.at.holds]) assert.ok(Number.isFinite(n)); } };
}
function play({ fills = asWritten,turns = () => [3],until = () => false,limit = 220,...more } = {}) {
  const all = stall(more), { job } = all, found = job.offer.find(); if (found) job.offer.act(found); const plan = {}; let t = 0; for (;t<limit && job.state && !until(job,t);t+=1/30) { const s = job.state, jar = JARS[s.n]; if (s.part==='work') { const p = plan[jar.id] ??= { list:[...fills(jar)],turns:[...turns(jar)] }; if (s.phase==='fills' && !s.way && s.rests===undefined) { if (p.list.length) job.take(BOWLS.indexOf(p.list.shift())); else job.lid(); } if (s.phase==='closes' && s.p>0.4) { const to = p.turns[0]; if (s.turns[jar.id]<to-1e-6) job.turn(Math.min(0.06,to-s.turns[jar.id])); else { p.turns.shift(); job.done(); } } } all.frame(); } return { ...all,t,found };
}

test('five dry jars bring five lei, and they stand on their heads afterwards',()=>{
  const all = play(); assert.ok(all.found); assert.equal(all.job.state,null,String(all.t)); assert.equal(lei(all.set),5); assert.ok(all.set.has(CLOSED) && !all.set.has(CHERRY)); assert.deepEqual(all.said,['leaves','right']); assert.ok(clear(all.walker)); assert.ok(all.t>30 && all.t<110,String(all.t)); assert.equal(all.job.act,null); assert.equal(all.torch.lend,null); assert.equal(all.job.offer.find(),null);
  for (const j of JARS) { const o = all.wares.jars[j.id]; assert.ok(o.visible && Math.abs(o.rotation.x)>3.1,j.id); assert.ok(o.position.distanceTo(new THREE.Vector3(...restOf(j.id,true).at))<1e-6); assert.equal(o.userData.inside.children.filter(c=>c.name==='tomatoes').length,8); }
});

test('a loose lid weeps and may be turned once more, and a tight one cracks the glass',()=>{
  const again = play({ turns:() => [2,3] }); assert.equal(lei(again.set),5); assert.equal(again.log.filter(x=>x.startsWith('Plînge')).length,5); const loose = play({ turns:() => [2,2.2] }); assert.equal(lei(loose.set),0); assert.ok(loose.set.has(CLOSED)); assert.equal(loose.log.filter(x=>x==='Tot plînge.').length,5);
  const strong = play({ turns:j=>[j.id==='two' ? 4.2 : 3] }); assert.equal(lei(strong.set),3); assert.ok(strong.log.some(x=>x.startsWith('A crăpat'))); assert.ok(strong.wares.jars.two.visible); assert.deepEqual(strong.said,['leaves']); const same = play({ fills:()=>asWritten(JARS[0]) }); assert.equal(lei(same.set),2); assert.ok(['Nepotu’','Cumătra','finu’'].every(w=>same.log.some(x=>x.includes(w))),same.log.join());
});

test('whoever puts the cherry leaf in gets the sheet, and she keeps that jar',()=>{
  const all = play({ fills:j=>[...(j.id==='nephew' ? ['cherry'] : []),...asWritten(j)] }); assert.deepEqual(all.said,['leaves','right','cherry']); assert.ok(all.set.has(CHERRY)); assert.equal(lei(all.set),5); assert.ok(all.wares.jars.nephew.position.distanceTo(new THREE.Vector3(...HERS))<1e-6); assert.ok(pockets(flags,all.set).some(f=>f.id===CHERRY));
  assert.ok(!play({ fills:j=>['cherry',...asWritten(j)],turns:() => [4.5] }).set.has(CHERRY));
});

test('whoever leaves at once can come back, and whoever leaves later is paid for what he has done',()=>{
  const esc = { key:'Escape',code:'Escape' }, none = play({ until:p=>{ if (p.state.part==='work' && p.state.phase==='fills') p.key(esc); return false; } }); assert.equal(none.job.state,null); assert.ok(!none.set.has(CLOSED)); Object.assign(none.walker,{ x:DOOR.x,z:DOOR.z }); assert.ok(none.job.offer.find()); const some = play({ until:p=>{ if (p.state.n===2 && p.state.phase==='fills' && p.state.part==='work') p.key(esc); return false; } }); assert.equal(lei(some.set),2);
  const cut = play({ until:p=>p.state.n===2 }); cut.job.stop(); assert.equal(cut.job.state,null); assert.ok(!play({ heard:new Set() }).found); assert.ok(!play({ set:new Set([CLOSED]) }).found);
});

test('at home: six cucumbers by hand, tea for the mushroom, and a bottle that is no lemonade',()=>{
  const set = new Set([bought(KETTLE),atHome(KETTLE)]), log = [], root = pantryAtHome(({ uniforms,declare,age,...o } = {})=>{ const m = basic(); void o; return m; }), kitchen = { rests:new THREE.Vector3(),stands:MUGS_AT.map(()=>new THREE.Vector3()),kettle:new THREE.Group(),mugs:MUGS_AT.map(()=>new THREE.Group()),show() {},tea() {},step(_,o) { this.last = o; } }, walker = { x:0,z:0,speed:0,heading:0 }, right = new THREE.Object3D();
  const game = { story:{ has:id=>set.has(id),set:id=>set.add(id) },walker,yaw:0,pitch:0,home:true,place:{ kiosks:[{ goods:'jars' }] },hero:{ anchors:{ rightHand:right } },held:new Set(),flat:{ kitchen,pantry:root,isOn:()=>true,flip() {} },cheer:t=>log.push(t),sound:new Proxy({},{ get:()=>()=>{} }) }, torch = { lend:null }, kettle = createKettle(game), pantry = createPantry(game,kettle,torch);
  const run = s => { for (let t=0;t<s;t+=1/20) { pantry.way(1/20); kettle.step(1/20); pantry.step(1/20); const { act } = pantry; if (act) assert.ok(Object.values(act.at).every(Number.isFinite)); } }, does = () => pantry.offer.find()?.does, act = () => pantry.offer.act(pantry.offer.find()), at = (spot,back = 0.55) => { const [x,z] = place(spot.a,spot.b), [hx,hz] = place(spot.a,spot.b-back); Object.assign(walker,{ x:hx,z:hz }); game.yaw = Math.atan2(hx-x,hz-z); };
  for (const w of PICKLES) set.add(bought(w)); at(MUGS_AT[1]); assert.match(does(),/borcanu’ pe pervaz/); act(); assert.match(does(),/butîlca pe pervaz/); act(); assert.ok(set.has(atHome(CUCUMBER)) && set.has(atHome(LEMONADE))); at(PICKLES_AT); run(0.2); assert.equal(root.fruits.filter(o=>o.visible).length,6); assert.ok(root.lid.visible);
  for (let n=1;n<=CUCUMBERS;n++) { at(PICKLES_AT); assert.match(does(),/pescuiești/); act(); assert.equal(does(),undefined); run(FISH+STUCK+0.3); assert.ok(set.has(crunched(n)),String(n)); assert.equal(root.fruits.filter(o=>o.visible).length,6-n); } assert.equal(log.length,6); assert.equal(torch.lend,null); assert.match(does(),/gol/); act(); run(0.1); assert.ok(!root.cucumbers.visible); assert.ok(deepFor(5)<=2 && Math.abs(hand(5,1.2)-2)<0.01 && hand(5,2)>1.8 && hand(0,2.1)<0.05); Object.assign(walker,{ x:DOOR.x,z:DOOR.z }); assert.ok(pantry.stall.find()); pantry.stall.act(pantry.stall.find()); assert.ok(set.has(RETURNED) && !pantry.stall.find());
  at(OIL_AT); assert.equal(does(),'bea limonada'); act(); run(3); assert.ok(set.has(SIPPED)); assert.match(log.at(-1),/^Oloi/); assert.equal(does(),undefined);
  // It lies at the bottom until there is tea from the kettle for it.
  at(MUSHROOM_AT); assert.match(does(),/ciuperca/); act(); run(1); assert.equal(does(),undefined); assert.ok(root.swims.position.y<0.03); for (let n=1;n<=LAYERS;n++) { kettle.boil(40); kettle.step(0.05); const stove = { a:0.8,b:3.9 }; [walker.x,walker.z] = place(stove.a,stove.b); game.yaw = Math.atan2(walker.x-place(0.2,3.9)[0],walker.z-place(0.2,3.9)[1]); kettle.boil(40); const off = kettle.offer.find(); assert.match(off?.does ?? '',/ia ceainicu’/); kettle.offer.act(off); at(MUSHROOM_AT); assert.match(does(),/ceai dulce/); act(); run(5); assert.ok(set.has(grown(n))); assert.equal(kettle.hot,0); }
  run(12); assert.ok(root.swims.position.y>0.15); pantry.shake(0.32); run(5); assert.ok(root.swims.position.y<0.08,'it sulks'); run(16); assert.ok(root.swims.position.y>0.15); pantry.shake(0.16); assert.equal(pantry.sulks,0); assert.match(does(),/păhar/); act(); run(4); assert.match(log.at(-1),/^Acru/);
  set.add(CHERRY); at(RECIPE_AT); const [rx,rz] = place(RECIPE_AT.a,RECIPE_AT.b); [walker.x,walker.z] = place(RECIPE_AT.a+0.8,RECIPE_AT.b); game.yaw = Math.atan2(walker.x-rx,walker.z-rz); assert.match(does(),/atîrnă foaia/); act(); assert.ok(set.has(SHEET_HOME)); assert.match(does(),/citești/); act(); run(2); assert.ok(pantry.on); assert.ok(pantry.key({ key:'f',code:'KeyF' })); assert.ok(!pantry.on); game.flat = null; pantry.step(0.1);
  for (const [at,room] of [[PICKLES_AT,'kitchen'],[OIL_AT,'kitchen'],[RECIPE_AT,'kitchen'],[MUSHROOM_AT,'bedroom']]) { const [a0,a1,b0,b1] = ROOMS[room]; assert.ok(at.a>a0 && at.a<a1 && at.b>b0 && at.b<b1); }
});

test('five new lines, one of them only after the cherry leaf',()=>{ const { talk,leaves,right,mushroom,cherry } = TALKS.jars, last = talk.find(l=>l.id==='5'); assert.equal(last.if,CHERRY); assert.equal(talk.find(l=>l.id==='4').next,'5'); const all = [leaves,right,mushroom,cherry,last]; assert.equal(all.reduce((n,l)=>n+l.says.length,0),367); for (const l of all) assert.doesNotMatch(l.says,/[şţŞŢ]/); assert.equal(MUSHROOM.brings,'mushroom'); });
