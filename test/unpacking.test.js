import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import places from '../world/places.js';
import { GOODS, toPlace, inPlace } from '../world/goods.js';
import { pockets } from '../pockets.js';
import { PLACES, reaches, place, flatSolids, atDoor } from '../world/flat-plan.js';
import { HOME } from '../world/stair-plan.js';
import { pushOut } from '../world/solid.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { ROLLS,unrolled,lowered,landing } = await import('../world/laying.js');

const ids = list => list.map(g=>g.id), after = (...set) => id => set.includes(id);

test('what was bought waits to be put in its place, from the sugar to the end of the chapter',()=>{
  const all = ['carpet','tin_taken','kilo','glasses'], at = (...more) => [toPlace(after(...all,...more)),inPlace(after(...all,...more))].map(ids);
  assert.deepEqual(at(),[[],[]]); assert.deepEqual(at('sugar_got'),[['carpet','tin_taken','glasses'],[]]);
  assert.deepEqual(at('sugar_got','carpet_home'),[['tin_taken','glasses'],['carpet']]); assert.deepEqual(at('sugar_got','tin_sold'),[['carpet','glasses'],[]]);
  // A save from before one had to do it.
  assert.deepEqual(at('sugar_got','chapter_two'),[[],['carpet','tin_taken','glasses']]); assert.deepEqual(ids(toPlace(after('cabbage','sugar_got'))),[]);
});

test('each thing has a flag that takes it out of the pockets, and a place in the flat',()=>{
  for (const { id,put } of GOODS.filter(g=>g.id!=='kilo')) {
    assert.equal(places.flags.find(f=>f.id===put)?.takes,id); assert.deepEqual(pockets(places.flags,new Set([id,put])),[]); assert.ok(PLACES[id],id);
  }
  assert.deepEqual(Object.keys(PLACES).sort(),ids(GOODS.filter(g=>g.id!=='kilo')).sort());
});

test('every place can be reached on foot, away from the door, and not through a wall or behind one’s back',()=>{
  for (const [id,[,a,b,reach]] of Object.entries(PLACES)) {
    const [px,pz] = place(a,b), spots = [];
    for (let x=px-reach;x<=px+reach;x+=0.1) for (let z=pz-reach;z<=pz+reach;z+=0.1) {
      const [sx,sz] = pushOut(flatSolids,x,z,0.28), yaw = Math.atan2(x-px,z-pz); if (Math.hypot(sx-x,sz-z)>1e-6 || atDoor({ x,z,height:HOME.height }) || !reaches({ x,z },yaw,id)) continue;
      spots.push([x,z]); if (Math.hypot(x-px,z-pz)>0.8) assert.ok(!reaches({ x,z },yaw+Math.PI,id),id);
    }
    assert.ok(spots.length>8,`${id}: ${spots.length}`);
  }
  const [x,z] = place(2.6,3.7-1.6); assert.ok(!reaches({ x,z },Math.PI/2,'carpet'),'from the hall');
});

test('a roll runs one way from its first point to its last and leaves all the cloth, and what is set down comes to rest',()=>{
  for (const [id,one] of Object.entries(ROLLS)) {
    let last = unrolled(one,0); assert.deepEqual([last.share,last.at],[0,one.path[0]],id);
    for (let t=0;t<=landing(id)+0.1;t+=1/60) { const now = unrolled(one,t); assert.ok(now.share>=last.share && now.w>=last.w && Math.hypot(...now.at.map((v,i)=>v-last.at[i]))<0.12,`${id} ${t}`); last = now; }
    assert.equal(last.share,1); one.path.at(-1).forEach((v,i)=>assert.ok(Math.abs(v-last.at[i])<1e-9,id));
  }
  for (let t=0;t<2;t+=1/60) { const { up,off } = lowered(t); assert.ok(up>=0 && off>=0,String(t)); } assert.ok(lowered(landing('thermos')).up<1e-9); assert.deepEqual(Object.values(lowered(2)).map(Math.abs),[0,0,0]);
});
