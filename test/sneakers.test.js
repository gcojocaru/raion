// The shoe stall of the bazaar: what stands there, how one tries it on, and what the street does to white shoes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
const { imports } = JSON.parse(readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
globalThis.document = { createElement:() => ({ append() {},replaceChildren() {},style:{},dataset:{} }) };
const { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { CARTON, STALLS, THINGS, BOUNDS, at, raised, solids } = await import('../world/bazaar-plan.js'), { SNEAKERS } = await import('../world/stall-goods.js'), { TALKS } = await import('../world/bazaar-talk.js');
const { createMirror } = await import('../mirror.js'), { createSoil } = await import('../soil.js'), { FOOTWEAR } = await import('../character/character.js'), { PAIRS } = await import('../character/kicks.js'), { LASTS, soleShape, upperShape } = await import('../character/kick-shape.js'), { putOn, BASIC } = await import('../closet.js'), { pushOut } = await import('../world/solid.js'), { step } = await import('../world/kiosk-goods.js');
const stall = STALLS.find(s=>s.goods==='sneakers'), of = id => SNEAKERS.find(s=>s.id==='sneakers_'+id);

test('every pair stands on the counter once, beside the others of its row, and one gets to all of them',()=>{
  const used = new Set(), wares = GOODS.sneakers({ add:shape=>used.add(shape),box() {},bar() {} },{ w:stall.w,d:0.9,y:0.846,back:-1.58 },()=>0.5); assert.deepEqual(wares.map(s=>s.id),SNEAKERS.map(s=>s.id));
  for (const row of [0,1]) { const all = wares.filter(s=>s.row===row); assert.ok(all.length); all.reduce((a,b)=>{ assert.ok(b.x-b.w/2>=a.x+a.w/2,b.id); return b; }); } for (const s of wares) assert.ok(Math.abs(s.x)+s.w/2<=stall.w/2,s.id);
  const seen = new Set([0]); for (let k=0;k<9;k++) for (const n of [...seen]) for (const way of [[1,0],[-1,0],[0,1],[0,-1]]) seen.add(step(wares,n,...way)); assert.equal(seen.size,wares.length);
  for (const shape of used) { const g = GOODS_SHAPES[shape](), p = g.attributes.position, n = g.attributes.normal; const [near,far] = g.userData.plain ?? [0,g.index?.count ?? p.count]; assert.ok(near/3<1400 && far/3<300,shape); for (let i=0;i<p.count;i++) assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)+n.getX(i)),shape); }
});

test('what one buys is what one wears: as many stripes as the name says, and the odd pair is odd',()=>{
  assert.equal(new Set(SNEAKERS.map(s=>s.wears.join())).size,SNEAKERS.length); for (const s of SNEAKERS) { assert.equal(s.wears[0],'footwear'); assert.ok(FOOTWEAR.includes(s.wears[1])); assert.equal(PAIRS[s.wears[1]].length,2); assert.doesNotMatch(s.name+s.says,/[şţŞŢ]/); assert.ok(!s.brings || TALKS.sneakers[s.brings].says); }
  for (const [id,...stripes] of [['two',2,2],['three',3,3],['five',5,5],['white',4,4],['odd',3,4]]) assert.deepEqual(PAIRS[of(id).wears[1]].map(s=>s.n),stripes);
});

test('a shoe is closed and shows its outer side, and stands on the ground',()=>{
  for (const last of Object.keys(LASTS)) for (const plain of [false,true]) for (const [shape,middle] of [[upperShape({ last,plain }),0.05],[soleShape({ last,plain }),0.02]]) {
    const p = shape.attributes.position, n = shape.attributes.normal; let out = 0; for (let i=0;i<p.count;i++) out += p.getX(i)*n.getX(i)+(p.getY(i)-middle)*n.getY(i)>0; assert.ok(out/p.count>0.55,last); shape.computeBoundingBox(); assert.ok(shape.boundingBox.min.y>-1e-6);
  }
  for (const last of Object.keys(LASTS)) { const sole = soleShape({ last }); sole.computeBoundingBox(); assert.ok(Math.abs(sole.boundingBox.min.y)<0.001,last); }
});

const { x,z,turn } = THINGS.find(t=>t.kind==='carton');
test('each kind has an outline of its own, and the odd pair is of two kinds',()=>{
  const lasts = SNEAKERS.filter(s=>!['odd','red'].includes(s.id.slice(9))).map(s=>PAIRS[s.wears[1]][0].last); assert.equal(new Set(lasts).size,lasts.length); assert.deepEqual(Object.keys(LASTS).sort(),[...lasts].sort()); const [a,b] = PAIRS[of('odd').wears[1]]; assert.notEqual(a.last,b.last);
  // How high it is at the toes, over the laces, before the leg and behind the heel: every two differ somewhere by what one sees from two steps away.
  const outline = last => { const p = upperShape({ last }).attributes.position, top = [[-0.18,-0.15],[-0.12,-0.09],[-0.05,-0.03],[0.05,0.1]].map(()=>0); [[-0.18,-0.15],[-0.12,-0.09],[-0.05,-0.03],[0.05,0.1]].forEach(([from,to],k)=>{ for (let i=0;i<p.count;i++) if (p.getZ(i)>from && p.getZ(i)<to) top[k] = Math.max(top[k],p.getY(i)); }); return top; }, all = lasts.map(outline);
  for (let i=0;i<all.length;i++) for (let j=0;j<i;j++) assert.ok(Math.max(...all[i].map((y,k)=>Math.abs(y-all[j][k])))>0.012,lasts[i]+' '+lasts[j]);
});

test('he stands on the cardboard and not in it, however he turns, and goes up to it little by little',()=>{
  for (let a=0;a<6.28;a+=0.2) assert.equal(raised(x+0.3*Math.cos(a),z+0.3*Math.sin(a)),CARTON[2]); assert.equal(raised(x+1,z),0); assert.equal(raised(x,z-1),0); let last = 0; for (let d=1;d>0;d-=0.01) { const y = raised(x+d,z); assert.ok(y>=last && y-last<0.003); last = y; }
});

test('shoes are tried on standing on the cardboard, and she says so on the way',()=>{
  const log = [], state = { on:'own',saved:'own' }, root = { hidden:true,replaceChildren() {} }, walker = { ...at(stall,-0.2,1.05),height:0,heading:0,speed:0 };
  const game = { walker,solids,edges:BOUNDS,mode:'walk',talking:false,calm:{ matches:false },sound:{ rustle() {},click() {} },held:new Set(),place:{ carton:{ x,z,turn } },praise:(...what)=>log.push(what.join(' ')),lend:([,piece])=>{ state.on = piece; return ()=>{ state.on = state.saved; }; },wear:([,piece])=>{ state.on = state.saved = piece; } };
  const mirror = createMirror(game,root), run = (seconds,till = () => false) => { let t = 0; for (;t<seconds && !till();t+=0.02) { mirror.step(0.02); mirror.view(0.02); } return t; }, key = code => mirror.key({ code,key:'' });
  assert.ok(mirror.takes(of('two'))); assert.ok(!mirror.takes({ wears:['jacket'] })); assert.ok(mirror.start(of('two'))); assert.equal(state.saved,'two stripes'); run(1); assert.deepEqual(log,['sneakers']); assert.ok(run(8,()=>!root.hidden)<5); assert.ok(Math.hypot(walker.x-x,walker.z-z)<0.2);
  const [px,pz] = pushOut(solids,walker.x,walker.z,0.2); assert.ok(Math.hypot(px-walker.x,pz-walker.z)<0.01); const { eye,aim } = mirror.view(0.02); assert.ok(eye[1]<0.7 && aim[1]<0.3); key('KeyF'); assert.ok(!mirror.on); assert.equal(state.on,'two stripes');
  let opened = 0; mirror.start(of('five'),()=>opened++); run(8,()=>!root.hidden); assert.equal(state.on,'five stripes'); key('KeyF'); run(1); assert.equal(opened,1); assert.equal(state.on,'two stripes'); assert.equal(state.saved,'two stripes');
});

test('white shoes take the colour of the street, only while they are worn there, and are clean again at home',()=>{
  const kept = new Map(), store = { get:key=>kept.get(key) ?? null,set:(key,value)=>kept.set(key,value) }, seen = [], material = { uuid:'a',userData:{ soil:level=>seen.push(level) } }, hero = { value:{ ...BASIC },root:{ traverse:each=>each({ material }) } }, soil = createSoil(hero,store), walk = (seconds,more)=>{ for (let t=0;t<seconds;t++) soil.step(1,{ speed:1.4,outside:true,home:false,lent:false,...more }); };
  walk(600); assert.equal(soil.level,0); assert.deepEqual(seen,[]); hero.value = { ...hero.value,...putOn(of('white').wears) }; walk(100,{ outside:false }); walk(100,{ lent:true }); assert.equal(soil.level,0);
  walk(100); assert.ok(soil.level>0 && soil.level<1); const now = soil.level; assert.equal(createSoil(hero,store).level,now); walk(600); assert.equal(soil.level,1); assert.equal(seen.at(-1),1); assert.ok(seen.length<10); assert.deepEqual(seen,[...seen].sort((a,b)=>a-b));
  // Built anew, for instance because he has put on another jacket, he is painted again.
  const n = seen.length; material.uuid = 'b'; walk(1); assert.equal(seen.length,n+1); walk(1,{ home:true,outside:false }); assert.equal(soil.level,0); assert.equal(seen.at(-1),0);
});
