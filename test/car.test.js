import test from 'node:test';
import assert from 'node:assert/strict';
import { AXLES, WHEEL, DRIVER, RIM, DOME, belt, bodyAt, topAt, roofAt, pillarZ, rimAt } from '../world/car-plan.js';
import { carriage } from '../character/posture.js';
import { perform } from '../character/acts.js';
import places from '../world/places.js';

const close = (a,b,far,what) => assert.ok(Math.abs(a-b)<=far,`${what}: ${a}, not ${b}`), many = (a,b,n = 40) => Array.from({ length:n+1 },(_,i)=>a+(b-a)*i/n);

test('the Zhiguli has the measures of a real one, without its bumpers',()=>{
  close(AXLES[1]-AXLES[0],2.424,0.002,'between the axles'); close(2*Math.max(...many(0.2,0.9).map(y=>bodyAt(0,y,1)[2])),1.611,0.01,'wide'); close(roofAt(0.18,0)[1],1.44,0.015,'high');
  const long = many(0.3,0.8).map(y=>bodyAt(1.97,y,0)[0]-bodyAt(-1.97,y,0)[0]); assert.ok(Math.max(...long)<4.04 && Math.max(...long)>3.9);
  assert.ok(AXLES[0]+1.97<1.97-AXLES[1],'the tail is longer than the nose'); assert.ok(WHEEL.r>0.28 && WHEEL.r<0.31);
});
test('its sheets meet at their edges, and nothing in its shape jumps',()=>{
  for (const s of [-1,1]) for (const x of many(-1.97,1.97)) { const side = bodyAt(x,belt(x),s), top = topAt(x,s); for (let i=0;i<3;i++) close(side[i],top[i],0.002,`at ${x}`); }
  for (const s of [-1,1]) for (const x of many(-0.46,0.82)) { const [,y,z] = roofAt(x,s); close(Math.abs(z),pillarZ(y),0.002,'the roof on its frames'); }
  for (const f of [x=>bodyAt(x,0.6,1)[2],belt,x=>topAt(x,0)[1]]) { const all = many(-1.97,1.97,400).map(f); assert.ok(all.slice(1).every((v,i)=>Math.abs(v-all[i])<0.02)); }
});
test('whoever drives sits on the seat with their feet on the floor, leans back, and does not sit still like a doll',()=>{
  const { low } = perform('sit car',3,'male'); assert.deepEqual([low.seat,low.foot,low.lift],[DRIVER.hips,DRIVER.feet,DRIVER.floor]);
  const { gait } = carriage({ phase:0,speed:0,seconds:3,act:'sit car',sex:'male' },1,1); close(gait.hip,DRIVER.hips,1e-6,'the hips');
  const leans = many(0,25,50).map(t=>perform('sit car',t,'male').lean); assert.ok(leans.every(v=>v>0.1 && v<0.3) && Math.max(...leans)-Math.min(...leans)>0.005);
  // The rim is before the chest and over the thighs, under the windscreen, and the lamp hangs under the roof.
  assert.ok(rimAt(-Math.PI/2)[0]<DRIVER.x-0.15 && rimAt(-Math.PI/2)[1]>DRIVER.hips+0.15); assert.ok(rimAt(Math.PI/2)[0]<rimAt(-Math.PI/2)[0],'its top leans away'); assert.equal(rimAt(0,0)[1],RIM.y); assert.ok(DOME[1]<roofAt(DOME[0],0)[1]);
});
test('bădia Vasile sits in chapter 3 on the seat of the driver, on the side of the yard',()=>{
  const him = places.people.find(p=>p.act==='sit car'), car = places.props.find(p=>p.kind==='car' && Math.hypot(p.x-him.x,p.z-him.z)<1); assert.equal(him.name,'Bădia Vasile'); assert.equal(him.chapter,3);
  const c = Math.cos(car.turn), s = Math.sin(car.turn); close(him.x,car.x+DRIVER.x*c+DRIVER.z*s,0.02,'x'); close(him.z,car.z-DRIVER.x*s+DRIVER.z*c,0.02,'z'); close(him.turn,car.turn+Math.PI/2,0.01,'he looks along the bonnet');
});
