// The socks of the bazaar: what they cost, the hour behind the counter, and what he has on his feet at home.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const picture = new Proxy({ canvas:{} },{ get:(o,k)=>k in o ? o[k] : k==='createLinearGradient' ? () => ({ addColorStop() {} }) : k==='measureText' ? () => ({ width:10 }) : () => {},set:(o,k,v)=>{ o[k] = v; return true; } });
globalThis.document = { createElement:() => ({ append() {},replaceChildren() {},style:{},dataset:{},getContext:() => picture }),createElementNS:() => ({ addEventListener() {},removeEventListener() {} }),querySelector:() => null };
const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const THREE = await import('three'), { Stock } = await import('../world/stock.js'), { SOCKS, LESSON, MARK, TEN, bought, paired } = await import('../world/stall-goods.js'), { withKiosks } = await import('../world/kiosk-goods.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js');
const plan = await import('../world/sock-plan.js'), { HEAP, WANTED, OTHERS, judge, mark, nextTo, patience, slots, shuffled, SHOPPERS } = plan, { BOUNDS, CUSTOMERS, SELLERS, STALLS, solids } = await import('../world/bazaar-plan.js'), { pushOut } = await import('../world/solid.js');
const { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { FOOT_SHAPES, SOCK_SHAPES, drawFoot, lookOf } = await import('../world/socks.js'), { TALKS } = await import('../world/bazaar-talk.js'), { createSockHour } = await import('../sock-hour.js'), { createSocks } = await import('../socks.js'), { WET, WOOL } = await import('../galoshes.js'), { stroll } = await import('../walk.js');
const flags = withKiosks(places.flags), stall = STALLS.find(s=>s.goods==='socks'), clear = ({ x,z },r = 0.26) => { const [px,pz] = pushOut(solids,x,z,r); return Math.hypot(px-x,pz-z)<1e-6; };

test('three pairs for one, two and three lei, a leu for every pair found, once, and a ten takes the place of the first mark',()=>{
  assert.deepEqual(SOCKS.map(s=>s.lei),[1,2,3]); for (const s of SOCKS) { assert.doesNotMatch(s.name+s.says,/[şţŞŢ]/); assert.ok(existsSync(`textures/pockets/${s.id}.webp`),s.id); } for (const id of ['socks_mark','socks_ten']) assert.ok(existsSync(`textures/pockets/${id}.webp`),id);
  const set = new Set(['paid']), rich = purse(flags,set); for (const look of WANTED) set.add(paired(look)); assert.equal(purse(flags,set),rich+8); set.add(LESSON).add(MARK); const has = () => pockets(flags,set).map(f=>f.id); assert.ok(has().includes(MARK) && !has().includes(LESSON)); set.add(TEN); assert.ok(has().includes(TEN) && !has().includes(MARK)); assert.ok(WOOL<WET/2);
});

test('every sock has its mate in the heap, the last ones are hard to tell apart, and one gets to each with the keys',()=>{
  assert.equal(new Set(HEAP).size,18); for (const w of WANTED) { assert.equal(judge(w,w),'right'); assert.ok(HEAP.includes(w)); } assert.equal(judge('black','navy'),'taken'); assert.equal(judge('navy','charcoal'),'taken'); assert.equal(judge('black','blackhole'),'no'); assert.equal(judge('rhombs','rhombsback'),'no'); assert.equal(judge('cherry','brick'),'no');
  let n = 7; const random = () => (n = (n*16807)%2147483647)/2147483647, all = slots(random); assert.deepEqual([...shuffled(HEAP,random)].sort(),[...HEAP].sort());
  for (const s of all) assert.ok(Math.abs(s.x)<stall.w/2-0.05 && Math.abs(s.z)<0.42,JSON.stringify(s)); const seen = new Set([8]), next = [8]; while (next.length) { const at = next.pop(); for (const way of [[-1,0],[1,0],[0,1],[0,-1]]) { const to = nextTo(all,at,...way); if (!seen.has(to)) { seen.add(to); next.push(to); } } } assert.equal(seen.size,18);
  // Right is to the right of whoever stands behind the counter.
  assert.ok(all[nextTo(all,8,1,0)].x<all[8].x); assert.ok(all[nextTo(all,8,0,1)].z>all[8].z); assert.ok(patience(7)<patience(0) && patience(7)>12); assert.equal(mark(8),10);
});

test('all ways are free',()=>{ for (const p of [plan.DOOR,...plan.IN,plan.AWAY,...plan.LEAVES,...plan.COMES,plan.FRONT,plan.NEXT,...SHOPPERS.flatMap(plan.roundCounter)]) assert.ok(clear(p),JSON.stringify(p)); for (const id of SHOPPERS) assert.ok([...CUSTOMERS,...SELLERS].some(p=>p.id===id),id); });

const joint = () => new THREE.Group();
// The whole hour on a street full of people. `finds` picks a sock of HEAP for what somebody holds up, or nothing.
function hour({ finds = look => look,set = new Set(),heard = new Set(['4']),limit = 400,esc } = {}) {
  const all = new Map([...SELLERS,...CUSTOMERS].map(person=>[person.id,{ person,here:true,at:{ x:person.x,z:person.z,heading:person.turn,speed:0,height:0,stop:0,wait:0 },solid:{ x:person.x,z:person.z,r:0.26 },character:{ root:joint(),anchors:{ rightHand:joint() } } }]));
  const used = [], stock = new Stock({ sock:new THREE.MeshBasicMaterial(),socklabel:new THREE.MeshBasicMaterial(),cardboard:new THREE.MeshBasicMaterial(),metal:new THREE.MeshBasicMaterial(),wood:new THREE.MeshBasicMaterial() },GOODS_SHAPES); stock.materials.sock.userData.extra = stock.materials.socklabel.userData.extra = true; stock.at(stall.x,stall.z,stall.turn); const root = new THREE.Group(), wares = GOODS.socks(stock,{ w:stall.w,d:0.9,y:0.846,back:-1.58 },()=>0.5); wares.live(root,Stock);
  const kiosk = { x:stall.x,z:stall.z,turn:stall.turn,w:stall.w,goods:'socks',wares,stock,open:true,top:0.846 }, said = [], log = [], jumps = []; let turned = null; const walker = { x:plan.DOOR.x,z:plan.DOOR.z,height:0,heading:0,speed:0 }, page = { dataset:{},classList:{ remove() {} },replaceChildren() {} }, people = [...all.values()];
  const game = { walker,get solids() { return [...solids,...people.map(o=>o.solid)]; },edges:BOUNDS,mode:'walk',talking:false,remark:null,held:new Set(),hero:{ root:joint() },calm:{ matches:false },place:{ kiosks:[kiosk],root },people:{ all },story:{ has:id=>set.has(id),set:id=>{ set.add(id); used.push(id); },heard:(who,id)=>heard.has(id) },turn:way=>{ turned = way; },cheer:text=>log.push(text),say:text=>log.push(text),sound:{ tap() {},click() {},rustle() {},jingle() {},pencil() {} },
    once(who,line) { if (game.remark || heard.has(line.id)) return; heard.add(line.id); said.push(line.id); game.remark = { left:2 }; } };
  const job = createSockHour(game,page), offered = job.offer.find(); if (offered) job.offer.act(); let t = 0, thinks = 0, worst = 0, served = 0, behind = 0; const wanted = job.state?.wanted.slice();
  for (;job.state && t<limit;t+=1/30) {
    const delta = 1/30; if (game.remark && (game.remark.left -= delta)<0) game.remark = null; if (!job.way(delta)) walker.speed = 0; job.step(delta); job.view(delta); const { state } = job;
    for (const o of people) { const was = o.at && { ...o.at }; if (o.runs) { o.runs(delta); if (was && o.at && Math.hypot(o.at.x-was.x,o.at.z-was.z)>0.2) jumps.push(o.person.id); } else if (o.person.walk) stroll(o.at,delta,[o.person,...o.person.walk],{ pace:0.9,solids:game.solids.filter(s=>s!==o.solid),yard:BOUNDS }); if (o.at) { Object.assign(o.solid,{ x:o.at.x,z:o.at.z }); if (o.runs) { const [px,pz] = pushOut(solids,o.at.x,o.at.z,0.2); worst = Math.max(worst,Math.hypot(px-o.at.x,pz-o.at.z)); } } }
    if (state?.part==='serve') { behind ||= +!!state.behind; const s = state.all[state.n]; if (s?.part==='front' && (thinks += delta)>3) { const look = finds(s.wants,s); if (look) { thinks = 0; const i = state.lies.findIndex(n=>n>=0 && HEAP[n]===look); if (i>=0) { state.chosen = i; job.key({ code:'KeyF',key:'f' }); served++; } } } if (esc && t>esc) job.key({ code:'Escape',key:'Escape' }); }
  }
  return { jumps,turned,job,set,said,log,t,worst,served,walker,people,offered,wanted,used,wares,game };
}
const settled = ({ people,walker,jumps }) => { assert.deepEqual(jumps,[]); for (const o of people) { assert.equal(o.runs,undefined,o.person.id); assert.equal(o.act,undefined); assert.equal(o.character.anchors.rightHand.children.length,0,o.person.id); if (!o.person.walk) assert.ok(Math.hypot(o.at.x-o.person.x,o.at.z-o.person.z)<0.35,o.person.id); assert.ok([...SELLERS,...CUSTOMERS].includes(o.person)); } assert.ok(walker.z>stall.z+0.6); };
test('whoever finds all pairs gets eight lei, a ten and his word, and everybody goes back to where they were',()=>{
  const all = hour(); assert.ok(all.offered); assert.deepEqual(all.wanted,WANTED); assert.equal(all.job.state,null,String(all.t)); assert.deepEqual(all.said,['leaves','all']); assert.ok(all.set.has(TEN) && all.set.has(LESSON) && !all.set.has(MARK)); assert.ok(WANTED.every(w=>all.set.has(paired(w)))); assert.ok(all.log.includes('8 din 8. Nota 10.'),all.log.join('|')); assert.ok(all.worst<0.05,String(all.worst)); assert.ok(all.t<240,String(all.t)); assert.ok(Math.cos(all.turned-Math.atan2(all.walker.x-all.people.find(o=>o.person.id==='bazaar-socks').at.x,all.walker.z-all.people.find(o=>o.person.id==='bazaar-socks').at.z))>0.95); settled(all); assert.ok(!all.job.offer.find());
});
test('black for navy nobody notices before he is back, and next time only those are missing',()=>{
  const some = hour({ finds:look=>look==='black' ? 'navy' : look==='navy' ? 'black' : look }); assert.deepEqual(some.said,['leaves','some']); assert.ok(!some.set.has(paired('navy')) && some.set.has(paired('two')) && some.set.has(MARK) && !some.set.has(TEN)); assert.ok(some.log.includes('6 din 8. Nota 8.'),some.log.join('|')); assert.ok(!some.log.includes('Nu-i asta!')); settled(some);
  const again = hour({ set:some.set,heard:new Set(['4','leaves','some']) }); assert.deepEqual(again.wanted,['black','navy']); assert.deepEqual(again.said,['all']); assert.ok(again.set.has(TEN)); settled(again); const more = hour({ set:again.set }); assert.ok(!more.offered);
});
test('what is plainly another sock comes back, whoever waits too long goes, and Esc ends it',()=>{
  let tries = 0; const wrong = hour({ finds:look=>look==='cherry' && !tries++ ? 'brick' : look }); assert.ok(wrong.log.includes('Nu-i asta!')); assert.ok(wrong.set.has(paired('cherry')));
  const lazy = hour({ finds:look=>look==='rhombs' ? null : look }); assert.ok(lazy.log.includes('N-a mai așteptat!')); assert.deepEqual(lazy.said,['leaves']); assert.ok(lazy.log.includes('7 din 8. Nota 9.')); settled(lazy);
  const short = hour({ esc:30 }); assert.equal(short.job.state,null); assert.ok(short.set.has(LESSON)); settled(short); assert.ok(!hour({ heard:new Set(['3']) }).offered);
  const { job,people,walker,game } = hour({ limit:40 }); assert.ok(job.on); job.stop(); assert.equal(job.state,null); assert.equal(people.filter(o=>o.runs || o.act).length,0); assert.ok(clear(walker)); assert.ok(game.place.kiosks[0].wares.heap.order.length===18);
});

test('at home he is in his socks, the old pair has a hole, new ones are put on, and his shoes stand at the door',()=>{
  const saved = {}, set = new Set(), log = [], shoe = side => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial())); const a = new THREE.Group(); g.add(a); return a; }, root = new THREE.Group(), leg = new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial()); leg.name = 'sock'; root.add(leg);
  const hero = { root,value:{ bottom:'jeans',footwear:'shoes' },anchors:{ leftFoot:shoe(),rightFoot:shoe() } }, scene = new THREE.Group(), game = { scene,hero,story:{ has:id=>set.has(id) },store:{ get:k=>saved[k] ?? null,set:(k,v)=>{ saved[k] = v; } },sound:{ rustle() {} },cheer:t=>log.push(t) }, own = leg.material, socks = createSocks(game), door = scene.children[0], mesh = hero.anchors.leftFoot.parent.children[0];
  socks.step({ home:false }); assert.ok(mesh.visible && !door.visible && leg.material===own); socks.step({ home:true }); assert.ok(socks.bare && !mesh.visible && door.visible); assert.equal(door.children.length,2); const named = () => { const all = []; hero.anchors.leftFoot.traverse(o=>all.push(o.name)); return all.join(); }; assert.match(named(),/toe-left/); socks.step({ home:true,creates:true }); assert.ok(mesh.visible);
  set.add(bought(SOCKS[1])); socks.step({ home:false }); assert.equal(socks.look(),'rhombs'); assert.notEqual(leg.material,own); assert.equal(log.length,1); socks.step({ home:true }); assert.doesNotMatch(named(),/toe-left/); assert.ok(!socks.warm); set.add(bought(SOCKS[2])); socks.step({ home:true }); assert.ok(socks.warm); assert.deepEqual(Object.keys(socks.uses),[bought(SOCKS[1])]); socks.uses[bought(SOCKS[1])][1](); assert.equal(socks.look(),'rhombs'); assert.equal(createSocks({ ...game,scene:new THREE.Group() }).look(),'rhombs');
});

const outward = g => { const p = g.attributes.position, V = () => new THREE.Vector3(), n = g.index?.count ?? p.count, at = k => V().fromBufferAttribute(p,g.index ? g.index.getX(k) : k); let good = 0, all = 0; g.computeBoundingBox(); const mid = g.boundingBox.getCenter(V()), size = g.boundingBox.getSize(V()), axis = ['x','y','z'].reduce((a,b)=>size[a]<size[b] ? a : b);
  for (let k=0;k<n;k+=3) { const [a,b,c] = [at(k),at(k+1),at(k+2)], face = b.clone().sub(a).cross(c.clone().sub(a)), centre = a.clone().add(b).add(c).divideScalar(3).sub(mid); if (Math.abs(face[axis])<0.3*face.length() || Math.abs(centre[axis])<0.15*size[axis]) continue; all += face.length(); if (face[axis]*centre[axis]>0) good += face.length(); } return all ? good/all : 1; };
test('the socks are whole and light, and the counter has them all',()=>{
  const size = {}; for (const [name,make] of Object.entries({ ...SOCK_SHAPES,...FOOT_SHAPES })) { const g = make(); size[name] = (g.index?.count ?? g.attributes.position.count)/3; for (const v of g.attributes.position.array) assert.ok(Number.isFinite(v),name);
    // Each is right side out: most of it looks away from its middle.
    if (name!=='sock-face') assert.ok(outward(g)>0.8,`${name} ${outward(g)}`); }
  const used = {}, stock = { base:new THREE.Matrix4(),materials:{},add(shape,material,at,scale,tone,turn,extra) { used[shape] = (used[shape] ?? 0)+1; for (const n of [...at,...scale,...extra ?? []]) assert.ok(Number.isFinite(n),shape); },box() {},bar() {} }, wares = GOODS.socks(stock,{ w:stall.w,d:0.9,y:0.846,back:-1.58 },()=>0.5); assert.deepEqual(wares.map(w=>w.id),SOCKS.map(s=>s.id)); for (const w of wares) assert.ok(w.x-w.w/2>-0.02 && w.x+w.w/2<stall.w/2,w.id);
  const all = Object.entries(used).reduce((n,[name,k])=>n+k*(size[name] ?? 0),HEAP.length*size['sock-lies']); assert.ok(all<11000,String(all)); assert.equal(new Set([...HEAP,'wool','old','oldwhole'].map(l=>lookOf(l).join())).size,21); assert.throws(()=>lookOf('nothing')); assert.equal(OTHERS.length,10); assert.ok(drawFoot);
  const lines = ['leaves','all','some'].map(k=>TALKS.socks[k]).concat(TALKS.socks.talk.at(-1)); assert.ok(lines.every(l=>l.says && l.tone && !l.sound)); assert.equal(lines.reduce((n,l)=>n+l.says.length,0),324);
});
