import test from 'node:test';
import assert from 'node:assert/strict';
import { placed, inShop, shopSolids, ARRIVE, ROOM, COUNTER, SOAKED } from '../world/shop-plan.js';
import { pushOut } from '../world/solid.js';
import { stairAt } from '../world/stair-plan.js';
import places from '../world/places.js';
import { holds } from '../talk.js';
import { LINE, KEEPER, PLACES, STRANGERS, standing, spotOf } from '../world/queue-plan.js';

const cast = places.people.filter(p=>p.chapter===2);
// Everybody who is there, once these flags are set, one after another.
const stage = flags => { const has = new Set(['sugar_wanted','in_line','ira_behind','eight','tin','inside',...flags]); return cast.map(p=>[p,placed(p,has)]).filter(([p,one])=>one!==p).map(([,one])=>one); };
const STEPS = [[],['written'],['served'],['sugar'],['potatoes'],['home']];

test('in every part of the chapter each one has a place of their own, on free ground',()=>{
  const flags = [];
  for (const more of STEPS) {
    flags.push(...more); const all = stage(flags);
    for (const one of all) {
      const where = `${one.name} after ${flags.at(-1)}`;
      if (inShop(one)) { const [x,z] = pushOut(shopSolids,one.x,one.z,0.2); assert.ok(Math.hypot(x-one.x,z-one.z)<1e-6,`${where} stands in the furniture`); }
      for (const o of all) if (o!==one) assert.ok(Math.hypot(o.x-one.x,o.z-one.z)>0.55,`${where} stands in ${o.name}`);
    }
  }
  assert.equal(new Set(stage([]).map(p=>p.name)).size,13,'twelve customers and Iurii');
});
test('one arrives where nobody stands, and the floor of the shop is as high as its step',()=>{
  for (const [flag,at] of Object.entries(ARRIVE)) {
    const flags = flag==='door' ? [] : STEPS.slice(0,1+STEPS.findIndex(s=>s.includes(flag==='out' ? 'written' : flag))).flat();
    for (const one of stage(flags)) assert.ok(Math.hypot(one.x-at.x,one.z-at.z)>0.6,`${flag}: ${one.name}`);
  }
  assert.deepEqual([stairAt(ARRIVE.door.x,ARRIVE.door.z,0).height,!!stairAt(ARRIVE.door.x,ARRIVE.door.z,0).shop,!!stairAt(ARRIVE.out.x,ARRIVE.out.z,0).shop],[ROOM.height,true,false]);
});
test('the queue stands where the game begins, and nobody waits in a place of somebody else',()=>{
  const has = new Set(['sugar_wanted','in_line','ira_ahead']), out = [...cast.filter(p=>holds(p.if,has)).map(p=>placed(p,has)),...STRANGERS];
  for (const name of [...LINE.filter(n=>n!=='bag'),KEEPER]) assert.equal(out.filter(p=>p.name===name).length,1,name);
  LINE.forEach((name,i)=>{ const p = out.find(p=>p.name===name), at = standing(i,0); if (p) assert.ok(Math.hypot(p.x-at.x,p.z-at.z)<0.01,name); });
  const [,ira] = cast.filter(p=>p.name==='Ira'), all = [...out,{ name:'the hero',...spotOf(PLACES) }]; for (const a of all) for (const b of all) if (a!==b) assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>0.55,`${a.name} and ${b.name}`);
  assert.ok(Math.hypot(ira.x-spotOf(PLACES).x,ira.z-spotOf(PLACES).z)>0.7); for (const name of SOAKED) assert.ok(cast.some(p=>p.name===name),name);
});
test('from the door one gets to everybody in the hall, and never behind the counter',()=>{
  const step = 0.1, free = (i,j) => { const x = i*step, z = j*step, [a,b] = pushOut(shopSolids,x,z,0.2); return inShop({ x,z }) && Math.hypot(a-x,b-z)<1e-6; };
  const todo = [[Math.round(ARRIVE.door.x/step),Math.round(ARRIVE.door.z/step)]], been = new Set([todo[0].join()]);
  while (todo.length) { const [i,j] = todo.pop(); for (const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]) if (!been.has([a,b].join()) && free(a,b)) { been.add([a,b].join()); todo.push([a,b]); } }
  const reached = [...been].map(at=>at.split(',').map(v=>v*step)); assert.ok(reached.length>1000); assert.ok(reached.every(([x])=>x<COUNTER.x),'behind the counter');
  for (const one of stage([]).filter(p=>inShop(p) && p.name!=='Iurii')) assert.ok(reached.some(([x,z])=>Math.hypot(x-one.x,z-one.z)<0.6),one.name);
});
