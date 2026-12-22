import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { mixOf, shelter } from '../world/sound.js';
import { airOf } from '../world/weather.js';
import { stepWalker, chase } from '../walk.js';
import { ENTRY, BASE, BACK, FLIGHT, FLOOR, LEVELS, RISE, stairAt, porchCeiling } from '../world/stair-plan.js';

import { block } from '../world/blocks.js';
import { STAIRS } from '../world/power.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { YARD:yard } = await import('../world/district.js');
const solids = [], doors = [], stock = { at() {},box() {},bar() {},add() {} };
block({ solids,doors,stock },{ x:0,z:-30,sections:4,floors:9,tone:'#aaa294',seed:77,line:STAIRS });

function walk(who,heading,seconds) {
  who.heading = heading;
  for (let i=0;i<seconds*20;i++) {
    const before = stairAt(who.x,who.z,who.height);
    stepWalker(who,0.05,{ aim:[0,1],yaw:heading,jog:true,solids,yard });
    assert.ok(Math.abs(stairAt(who.x,who.z,who.height).height-before.height)<0.1,'continuous climb');
  }
}

test('walk from the yard up both flights and back through the same door',()=>{
  assert.deepEqual(doors[2],[ENTRY.x,ENTRY.z+1]);
  const who = { x:ENTRY.x,z:ENTRY.z+5,speed:0 };
  walk(who,0,6);
  assert.ok(Math.abs(who.z-(ENTRY.z-BACK+0.18+0.28))<0.01);
  assert.deepEqual(stairAt(who.x,who.z,who.height),{ height:BASE+FLIGHT.rise*FLIGHT.count,inside:true,cover:1,close:1 });
  walk(who,Math.PI,6);
  assert.ok(who.z>ENTRY.z+4);
  assert.deepEqual(stairAt(who.x,who.z,who.height),{ height:0,inside:false,cover:0,close:0 });
});

test('only the open door leads inside, and the porch rails and mailboxes stop the walker',()=>{
  for (const side of [-18,-2,2,18]) {
    const who = { x:ENTRY.x+side,z:ENTRY.z+4,speed:0 };
    walk(who,0,4);
    assert.ok(who.z>ENTRY.z);
  }
  const who = { x:ENTRY.x,z:ENTRY.z+1,speed:0 };
  walk(who,Math.PI/2,1); assert.ok(who.x<ENTRY.x+1);
  Object.assign(who,{ x:ENTRY.x+1.3,z:ENTRY.z-2 });
  walk(who,0,2); assert.ok(who.z>ENTRY.z+FLIGHT.start);
  assert.equal(stairAt(who.x,who.z,who.height).height,BASE);
});

test('the eye clears the canopy, follows the floor and can look back into the yard',()=>{
  for (const scale of [145/176,1,210/176]) for (const yaw of [0,Math.PI,Math.PI/2]) {
    for (let out=3;out>=-8;out-=0.05) {
      const x = ENTRY.x, z = ENTRY.z+out, stairs = stairAt(x,z);
      const { eye,target } = chase({ x,z },yaw,0.08,3.3,solids,scale,stairs);
      const y = Math.min(eye[1],porchCeiling(eye[0],eye[2]));
      if (stairs.inside) {
        assert.ok(Math.abs(y-stairs.height-1.62*scale)<1e-6);
        assert.ok(Math.abs(eye[0]-x)+Math.abs(eye[2]-z)<1e-6);
        assert.ok(Math.abs(target[2]-z+2*Math.cos(yaw)*Math.cos(0.08))<1e-6);
      }
      if (eye[2]>=ENTRY.z-1.3 && eye[2]<=ENTRY.z+1.75) assert.ok(y<BASE+2.25);
    }
  }
});

test('the walls soften the rain without silencing the rain or gutter',()=>{
  const air = mixOf(airOf('rain'),0.9,0.4);
  const [yard,door,hall] = [1,-0.8,-2].map(d=>shelter(stairAt(ENTRY.x,ENTRY.z+d).cover));
  assert.ok(yard.cutoff>door.cutoff && door.cutoff>hall.cutoff);
  assert.ok(yard.level>door.level && door.level>hall.level);
  assert.ok(hall.level*air.rain>0 && hall.level*hall.gutter*air.gutter>0);
  assert.ok(hall.gutter>yard.gutter);
});

test('switch back twice, stop at the grille, and descend the same stairs to the yard',()=>{
  const who = { x:ENTRY.x,z:ENTRY.z+3,speed:0 };
  function go(dx,dz,seconds,expected) {
    walk(who,Math.atan2(-dx,-dz),seconds);
    assert.ok(Math.abs(who.height-expected)<0.01,JSON.stringify(who));
  }
  for (let i=0;i<LEVELS;i++) {
    const y = BASE+i*FLOOR;
    go(0,-1,5,y+RISE);
    assert.ok(who.z<ENTRY.z-BACK+0.5);
    go(1,0,2,y+RISE);
    assert.ok(who.x>ENTRY.x+1.4);
    if (i===LEVELS-1) {
      go(0,1,2,y+RISE);
      assert.ok(who.z<ENTRY.z-7,'locked gate');
      go(-1,0,2,y+RISE);
    } else {
      go(0,1,4,y+FLOOR);
      assert.ok(who.z<ENTRY.z-1.5 && who.z>ENTRY.z-2,'window');
      go(-1,0,2,y+FLOOR);
    }
  }
  for (let i=LEVELS-1;i>0;i--) {
    const y = BASE+i*FLOOR;
    go(0,1,4,y);
    go(1,0,2,y);
    go(0,-1,4,y-RISE);
    go(-1,0,2,y-RISE);
  }
  go(0,1,4,BASE);
  go(1,0,0.75,BASE);
  go(0,1,3,0);
  assert.ok(who.z>ENTRY.z+3);
});

test('both upper landings reach the shallow window sill and keep the walker above the entrance',()=>{
  for (let floor=1;floor<LEVELS;floor++) {
    const height = BASE+floor*FLOOR, who = { x:ENTRY.x,z:ENTRY.z-3,height,speed:0 };
    walk(who,Math.PI,2);
    assert.equal(who.height,height);
    assert.ok(who.z>ENTRY.z-1 && who.z<ENTRY.z-0.7,'approach the window without crossing the radiator');
    walk(who,0,1);
    assert.equal(who.height,height);
    assert.ok(who.z<ENTRY.z-2);
  }
});
