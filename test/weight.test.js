import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { bodyFit } from '../character/human-body.js';
import { readCharacter } from '../character/character.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { reference } = await import('../character/human-model.js'), { sewOutfit } = await import('../character/wardrobe.js');
const heavy = weight => bodyFit('classic',{ weight });
// How far the trunk reaches to the front, to the back and to the side at a height over the hip.
const reach = (points,P,parts,y) => { let front = 0, back = 0, side = 0; for (let i=0;i<P.length;i+=3) if (Math.abs(P[i+1]-y)<0.015 && !parts.subarray(8*i/3,8*i/3+4).some(w=>w>0.05)) { front = Math.max(front,-points[i+2]); back = Math.max(back,points[i+2]); side = Math.max(side,Math.abs(points[i])); } return { front,back,side }; };

test('nobody weighs less than nothing, and the slider ends at 100',()=>{
  const weight = value => readCharacter({ shape:{ weight:value } }).shape.weight;
  assert.deepEqual([-40,0,55,300,undefined].map(weight),[0,0,55,100,0]);
});

test('weight is a belly in front and not a wider skeleton',()=>{
  for (const sex of ['male','female']) {
    const { skin,parts,blend } = reference(sex), P = skin.position, at = (weight,y) => reach(blend(heavy(weight)),P,parts,y);
    const thin = at(0,0.12), fat = at(100,0.12), more = way => fat[way]-thin[way];
    assert.ok(more('front')>0.08,sex); assert.ok(more('front')>1.8*more('back') && more('front')>1.4*more('side'),sex);
    assert.ok(at(100,0.4).side-at(0,0.4).side<0.03,sex); assert.deepEqual(blend(heavy(0)),P);
  }
});

test('the clothes of whoever is heavy hang outside of each other, and a coat goes around the thighs',()=>{
  const base = reference('male'), steps = sewOutfit('male',base,base.bones,{ top:'shirt',jacket:'coat',bottom:'jeans' }); let step; do step = steps.next(); while (!step.done);
  const { layers,extras } = step.value, coat = extras.find(e=>e.name==='skirt'), legs = layers.find(l=>l.name==='trousers'), jacket = layers.find(l=>l.name==='jacket');
  for (const weight of [50,100]) {
    const fit = heavy(weight), worn = layers.map(l=>l.blend(fit)), out = coat.blend(fit), trousers = worn[layers.indexOf(legs)];
    // The coat in directions of 5 degrees, at each height.
    const rows = new Map(), key = (x,y,z) => Math.round(y/0.02)+' '+Math.round(Math.atan2(x,-z)/(Math.PI/36));
    for (let i=0;i<out.length;i+=3) { const k = key(out[i],out[i+1],out[i+2]), r = Math.hypot(out[i],out[i+2]); rows.set(k,Math.min(rows.get(k) ?? 9,r)); }
    let most = 0; for (let i=0;i<trousers.length;i+=3) if (legs.cut[i/3]>0 && trousers[i+1]<-0.06 && trousers[i+1]>-0.36) { const r = rows.get(key(trousers[i],trousers[i+1],trousers[i+2])); if (r) most = Math.max(most,Math.hypot(trousers[i],trousers[i+2])-r); }
    assert.ok(most<0.004,`${weight}: ${most}`);
    // Over the belly the jacket stays outside of the trousers.
    const top = worn[layers.indexOf(jacket)]; for (let i=0;i<top.length;i+=3) if (jacket.cut[i/3]>0 && legs.cut[i/3]>0 && Math.abs(base.skin.position[i])<0.1 && base.skin.position[i+2]<-0.05) assert.ok(-top[i+2]>-trousers[i+2]-0.001);
  }
});

test('the hem of a coat stays level whether one stands or walks',async ()=>{
  // Nothing here is drawn, so any canvas will do.
  const ink = new Uint8ClampedArray(4*1024*1024), blank = new Proxy(function() {},{ get:(_,key)=>key===Symbol.toPrimitive ? ()=>0 : key==='data' ? ink : blank,apply:()=>blank,set:()=>true });
  globalThis.document = { createElement:()=>({ getContext:()=>blank,style:{} }) }; globalThis.Path2D = class {}; globalThis.matchMedia ??= ()=>({ matches:false });
  const { createCharacter } = await import('../character/character-three.js'), { Vector3 } = await import('three');
  const who = createCharacter({ body:'male',build:'classic',shape:{ weight:75 },jacket:'coat',top:'shirt',bottom:'jeans' }), at = new Vector3();
  let coat; who.root.traverse(o=>{ if (o.isSkinnedMesh && o.name==='skirt') coat = o; });
  const { rest } = coat.geometry.attributes, low = Math.min(...rest.array.filter((_,i)=>i%3===1));
  for (const pose of [{ speed:0,seconds:2 },{ speed:1.2,phase:0.1 },{ speed:1.2,phase:0.6 }]) {
    who.pose(pose); who.root.updateMatrixWorld(true);
    const hem = []; for (let i=0;i<rest.count;i++) if (rest.getY(i)<low+0.001) hem.push(coat.getVertexPosition(i,at).y);
    assert.ok(hem.length>50 && Math.max(...hem)-Math.min(...hem)<0.02,`${JSON.stringify(pose)}: ${Math.max(...hem)-Math.min(...hem)}`);
  }
});
