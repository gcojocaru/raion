// The birds of the yard: who sits where, what startles them, and when they are gone.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFlock, flocks, KINDS } from '../world/flock.js';
import { seeded } from '../world/geom.js';
import places from '../world/places.js';

const ROOFS = [[-42,2.4,38],[-30,2.4,38],[-24,2.4,38]], STEP = 1/60, always = () => true, make = seed => createFlock(flocks(ROOFS),seeded(seed));
const run = (yard,seconds,now) => { const up = []; for (let s=0;s<seconds;s+=STEP) up.push(...yard.step(STEP,{ people:[],here:always,...now })); return up; }, of = (yard,kind) => yard.birds.filter(b=>b.kind===kind);

test('at first everybody is somewhere: on the ground they look for food, or on a seat of their own',()=>{
  const yard = make(3); run(yard,STEP); assert.ok(yard.birds.every(b=>b.state==='ground' || b.state==='perch')); assert.deepEqual(Object.keys(KINDS).map(k=>of(yard,k).length),[9,12,5]);
  const seats = yard.birds.map(b=>b.seat).filter(Boolean); assert.equal(new Set(seats).size,seats.length);
  run(yard,40); for (const b of yard.birds) if (b.state==='ground') { const [x,z,r] = b.flock.ground; assert.ok(Math.hypot(b.at[0]-x,b.at[2]-z)<r+1.6,b.kind); assert.ok(b.at[1]>=0 && b.at[1]<0.03); }
});

test('nobody who stands in the yard in chapter 1 keeps the pigeons from the shop',()=>{
  const people = places.people.filter(p=>(p.chapter ?? 1)===1).map(p=>({ x:p.x,z:p.z,speed:0 })), yard = make(5); run(yard,60,{ people });
  assert.ok(yard.birds.filter(b=>b.state==='ground').length>18);
});

test('the pigeons fly up before one who walks to the shop, up to the sign, and come back once they have gone',()=>{
  const yard = make(7), me = { x:27,z:12.4,speed:1.4 }, people = [me], up = []; run(yard,2,{ people }); let nearest = Infinity;
  while (me.x<35) { me.x += 1.4*STEP; up.push(...yard.step(STEP,{ people,here:always })); for (const b of of(yard,'pigeon')) if (b.state==='ground') nearest = Math.min(nearest,Math.hypot(b.at[0]-me.x,b.at[2]-me.z)); }
  assert.equal(new Set(up).size,9); assert.ok(nearest>1.4,nearest); me.speed = 0; run(yard,5,{ people });
  assert.ok(of(yard,'pigeon').every(b=>b.state==='perch' && b.at[1]>4)); run(yard,40,{ people }); assert.ok(of(yard,'pigeon').every(b=>b.state==='perch'));
  me.x = 10; run(yard,45,{ people }); assert.ok(of(yard,'pigeon').every(b=>b.state==='ground'));
});

test('they fly without jumps, never into the ground, and land with their wings shut',()=>{
  const yard = make(11), me = { x:35.4,z:12.4,speed:3 }; run(yard,1); const before = new Map(yard.birds.map(b=>[b,[...b.at]]));
  for (let s=0;s<12;s+=STEP) { yard.step(STEP,{ people:s<0.5 ? [me] : [],here:always }); for (const b of yard.birds) { const was = before.get(b); assert.ok(Math.hypot(...b.at.map((v,i)=>v-was[i]))<0.45,b.kind); assert.ok(b.at[1]>=0 && Number.isFinite(b.heading+b.pitch+b.roll+b.flap+b.down+b.look+b.ahead+b.open)); before.set(b,[...b.at]); if (b.state!=='fly') assert.equal(b.open,0); } }
});

test('when it gets dark they leave one after another, and they are there again in the morning',()=>{
  const yard = make(13); run(yard,3); const gone = () => yard.birds.filter(b=>b.state==='gone').length; run(yard,4,{ here:()=>false }); assert.ok(gone()<yard.birds.length); run(yard,30,{ here:()=>false }); assert.equal(gone(),yard.birds.length); assert.equal(yard.caller('crow',0,0),null);
  run(yard,40); assert.equal(gone(),0);
  // Behind a card nobody sees them go.
  run(yard,STEP,{ here:()=>false,watched:false }); assert.equal(gone(),yard.birds.length);
});

test('whoever is heard is near enough to be seen',()=>{
  const yard = make(17); run(yard,1); const at = yard.caller('pigeon',35,12); assert.ok(Math.hypot(at[0]-35,at[2]-12)<5); assert.equal(yard.caller('pigeon',-40,-40),null);
});
