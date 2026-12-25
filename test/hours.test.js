import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { PLAYABLE } from '../chapter.js';
import { mixOf } from '../world/sound.js';
import { airOf } from '../world/weather.js';

registerHooks({ resolve:(name,context,next)=>next(name==='three' ? new URL('../vendor/three-0.184.0/build/three.module.js',import.meta.url).href : name,context) });
const { HOURS, hourOf, createClock } = await import('../world/hours.js'), bright = ({ low }) => low.r+low.g+low.b;

test('there are four hours, from the darkest to the lightest, and every chapter and button names one of them',()=>{
  assert.deepEqual(Object.keys(HOURS).sort((a,b)=>bright(HOURS[a])-bright(HOURS[b])),['night','evening','dawn','day']);
  for (const h of Object.values(HOURS)) { assert.deepEqual(Object.keys(h),Object.keys(HOURS.day)); assert.ok(h.dusk>=0 && h.dusk<=1 && h.asleep>=0 && h.asleep<1 && h.at.y>0); }
  for (const c of PLAYABLE) assert.ok(HOURS[c.hour],c.name);
  const buttons = [...readFileSync(new URL('../index.html',import.meta.url),'utf8').matchAll(/data-time="(\w+)"/g)].map(m=>m[1]); assert.deepEqual(buttons,Object.keys(HOURS));
});

test('a save from before there were four hours keeps its evening',()=>{
  assert.deepEqual(['1','0',null,'night','dawn','toString'].map(hourOf),['evening','day','day','night','dawn','day']);
});

test('dawn turns into day as slowly as it is told, always lighter, and the sun comes up',()=>{
  const clock = createClock('dawn'); clock.set('day',240); let last = bright(clock.now); assert.ok(clock.now.sunAt.y<0);
  for (let s=0;s<239;s++) { assert.ok(clock.step(1)); assert.ok(bright(clock.now)>=last); last = bright(clock.now); assert.ok(Math.abs(clock.now.sunAt.length()-1)<1e-9); }
  assert.equal(clock.still,false); clock.step(2); assert.ok(clock.still && !clock.step(1)); assert.equal(clock.now.power,HOURS.day.power); assert.ok(clock.now.low.equals(HOURS.day.low) && clock.now.sunAt.distanceTo(HOURS.day.sunAt)<1e-9);
});

test('an hour changed halfway goes on from there without a jump, and the hours themselves stay as they are',()=>{
  const before = JSON.stringify(HOURS), clock = createClock('day'); clock.set('evening',3); clock.step(1.2);
  const { power,dusk } = clock.now, passed = clock.passed; clock.set('night',3); assert.equal(clock.now.power,power); assert.equal(clock.now.dusk,dusk); assert.ok(clock.passed>passed);
  clock.set('dawn',0); assert.ok(clock.still); assert.equal(clock.now.dusk,HOURS.dawn.dusk); assert.equal(JSON.stringify(HOURS),before);
});

test('the light can be held between two hours, and the next hour sets out from there',()=>{
  const clock = createClock('day'); assert.ok(clock.between('day','evening',0.25)); assert.equal(clock.now.dusk,0.25); assert.equal(clock.step(1),false); assert.equal(clock.now.dusk,0.25);
  assert.equal(clock.between('day','evening',0.2501),false); let last = bright(clock.now);
  for (let share=0.3;share<=1.01;share+=0.05) { clock.between('day','evening',share); assert.ok(bright(clock.now)<last); last = bright(clock.now); }
  clock.between('day','evening',1); assert.equal(clock.now.dusk,1); assert.equal(clock.between('day','evening',1),false);
  clock.between('day','evening',0.5); clock.set('evening',10); assert.equal(clock.now.dusk,0.5); assert.ok(clock.step(5)); assert.equal(clock.now.dusk,0.75);
  // What sets the hour at once, such as waking up, does not hold it.
  clock.set('day',0); assert.ok(clock.between('day','evening',0.5)); assert.equal(clock.now.dusk,0.5);
});

test('nobody plays outside at night, and there is less traffic',()=>{
  const at = h => mixOf(airOf('clear'),h.dusk,0.2,h.asleep); assert.equal(at(HOURS.night).children,0); assert.ok(at(HOURS.night).street<at(HOURS.evening).street); assert.ok(at(HOURS.dawn).children<0.1);
});
