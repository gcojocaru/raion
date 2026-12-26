// The leather stall of the bazaar: what lies there, and how one tries on what one cannot pay for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
const { imports } = JSON.parse(readFileSync(new URL('../index.html',import.meta.url),'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
globalThis.document = { createElement:() => ({ append() {},replaceChildren() {},style:{},dataset:{} }) };
const { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { STALLS, THINGS, BOUNDS, at, solids } = await import('../world/bazaar-plan.js'), { LEATHER } = await import('../world/stall-goods.js'), { createMirror } = await import('../mirror.js');
const { withKiosks } = await import('../world/kiosk-goods.js'), { affords } = await import('../pockets.js'), { default:places } = await import('../world/places.js'), { HATS, JACKETS } = await import('../character/character.js'), { hatShapes } = await import('../character/hats.js'), { pushOut } = await import('../world/solid.js'), { TALKS } = await import('../world/bazaar-talk.js');

test('each thing of leather lies on the counter once, beside the others, and every shape is there',()=>{
  const { w } = STALLS.find(s=>s.goods==='leather'), used = new Set(), kit = { add:shape=>used.add(shape),box() {},bar() {} }, wares = GOODS.leather(kit,{ w,d:0.9,y:0.846,back:-1.58 },()=>0.5);
  assert.deepEqual(wares.map(s=>s.id),LEATHER.map(s=>s.id)); wares.reduce((a,b)=>{ assert.ok(b.x-b.w/2>=a.x+a.w/2,b.id); return b; }); for (const s of wares) assert.ok(Math.abs(s.x)+s.w/2<=w/2,s.id);
  for (const shape of used) { const g = GOODS_SHAPES[shape](), p = g.attributes.position, n = g.attributes.normal; assert.ok((g.index?.count ?? p.count)/3<900,shape); for (let i=0;i<p.count;i++) assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)+n.getX(i)),shape); }
  // Turned outwards: what faces the customer is in front.
  { const g = GOODS_SHAPES.coat(), p = g.attributes.position, n = g.attributes.normal; let right = 0, all = 0; for (let i=0;i<11*11;i++) if (p.getZ(i)>0.045) { all++; right += n.getZ(i)>0; } assert.ok(all>10 && right===all); }
});

test('nobody in this story can pay for a jacket yet, but for the cap and the wallet one can',()=>{
  const flags = withKiosks(places.flags), rich = new Set(flags.filter(f=>f.lei>0).map(f=>f.id));
  for (const ware of LEATHER) { const flag = flags.find(f=>f.id==='stall_'+ware.id); assert.equal(flag.lei,-ware.lei); assert.equal(affords(flags,rich,flag.id),!ware.tries,ware.id); assert.doesNotMatch(ware.name+ware.says,/[şţŞŢ]/); if (ware.wears) assert.ok({ jacket:JACKETS,hat:HATS }[ware.wears[0]].includes(ware.wears[1])); }
  assert.ok(hatShapes('leather cap').length>1); for (const what of ['tries','returned']) assert.ok(TALKS.leather[what].says);
});

const { x,z,turn } = THINGS.find(t=>t.kind==='mirror'), stall = STALLS.find(s=>s.goods==='leather'), [jacket] = LEATHER, capped = LEATHER.find(l=>l.wears?.[0]==='hat');
function shop() {
  const log = [], own = 'own', root = { hidden:true,replaceChildren() {} }, state = { on:own,saved:own }, walker = { ...at(stall,-1,1.2),height:0,heading:0,speed:0 };
  const game = { walker,solids,edges:BOUNDS,mode:'walk',talking:false,calm:{ matches:false },sound:{ rustle() {},click() {} },held:new Set(),place:{ mirror:{ x,z,turn } },praise:(...what)=>log.push(what.join(' ')),tryable:()=>true,lend:([,piece])=>{ state.on = piece; return ()=>{ state.on = own; }; },wear:([,piece])=>{ state.on = state.saved = piece; } };
  const mirror = createMirror(game,root), key = code => mirror.key({ code,key:code==='Escape' ? code : '' }), run = (seconds,till = () => false) => { let t = 0; for (;t<seconds && !till();t+=0.02) { mirror.step(0.02); mirror.view(0.02); } return t; }; return { game,log,root,state,walker,mirror,key,run };
}

test('a jacket on loan is looked at in the mirror and goes back, and is never saved',()=>{
  const { game,log,root,state,walker,mirror,key,run } = shop(); let opened = 0; assert.equal(key('KeyF'),false); assert.ok(mirror.start(jacket,()=>opened++)); assert.ok(!mirror.start(jacket)); assert.equal(state.on,'leather'); assert.equal(state.saved,'own');
  assert.ok(run(8,()=>!root.hidden)<6); assert.deepEqual(log,['leather']); const [px,pz] = pushOut(solids,walker.x,walker.z,0.2); assert.ok(Math.hypot(px-walker.x,pz-walker.z)<0.01); assert.ok(Math.hypot(walker.x-x,walker.z-z)<2.2); run(1); const faces = walker.heading;
  key('KeyD'); run(1); mirror.up({ code:'KeyD' }); run(1); const turned = walker.heading; assert.ok(Math.abs(turned-faces)>1); run(1); assert.ok(Math.abs(walker.heading-turned)<0.05); assert.equal(key('KeyM'),false);
  assert.ok(key('KeyF')); assert.equal(opened,1); assert.ok(root.hidden); assert.equal(state.on,'leather'); run(1); assert.equal(state.on,'own'); assert.ok(!mirror.on); assert.deepEqual(log,['leather','leather returned']);
  // Whatever else begins, he does not walk away in it.
  for (const ends of [()=>mirror.stop(),()=>{ game.talking = true; mirror.step(0.02); game.talking = false; },()=>{ game.mode = 'start'; mirror.step(0.02); game.mode = 'walk'; }]) { mirror.start(jacket,()=>opened++); run(0.5); assert.equal(state.on,'leather'); ends(); assert.equal(state.on,'own'); assert.ok(!mirror.on); assert.equal(opened,1); }
  mirror.start(jacket,()=>opened++); key('Escape'); run(1); assert.equal(state.on,'own'); assert.equal(opened,2); assert.equal(state.saved,'own');
});

test('what is his he keeps on',()=>{ const { root,state,mirror,key,run,log } = shop(); assert.ok(mirror.start(capped)); assert.equal(state.saved,'leather cap'); run(8,()=>!root.hidden); key('KeyF'); assert.ok(!mirror.on); assert.equal(state.on,'leather cap'); assert.deepEqual(log,[]); });
