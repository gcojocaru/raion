import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { mixOf, shelter } from '../world/sound.js';
import { airOf } from '../world/weather.js';
import { stepWalker, chase } from '../walk.js';
import { ENTRY, BASE, BACK, FLIGHT, FLOOR, LEVELS, RISE, HOME, stairAt, porchCeiling } from '../world/stair-plan.js';
import { ROOMS, DEEP, INSIDE, LANDING, BEDSIDE, atDoor, flatSolids, place } from '../world/flat-plan.js';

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
    assert.ok(Math.abs(stairAt(who.x,who.z,who.height).height-before.height)<0.12,'continuous climb');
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

const roomAt = ({ x,z }) => Object.keys(ROOMS).find(name=>{ const [a0,a1,b0,b1] = ROOMS[name], a = x-HOME.left, b = HOME.near-z; return a>a0 && a<a1 && b>b0 && b<b1; });
function stride(who,a,b,seconds) {
  const [x,z] = place(a,b);
  for (let i=0;i<seconds*20 && Math.hypot(x-who.x,z-who.z)>0.08;i++) {
    const yaw = who.heading = Math.atan2(who.x-x,who.z-z);
    stepWalker(who,0.05,{ aim:[0,1],yaw,jog:false,solids:flatSolids,yard:HOME });
    assert.equal(who.height,HOME.height);
  }
  assert.ok(Math.hypot(x-who.x,z-who.z)<=0.08,`reaches ${a}, ${b}, not ${who.x-HOME.left}, ${HOME.near-who.z}`);
}

test('climb to flat 79, go through its door, reach every room and leave again',()=>{
  const who = { x:ENTRY.x,z:ENTRY.z+3,speed:0 };
  walk(who,0,6); walk(who,-Math.PI/2,2); walk(who,Math.PI,4); walk(who,Math.PI/2,2);
  assert.ok(!atDoor(who)); walk(who,0,5); assert.ok(!atDoor(who),'nor from the door beside it');
  walk(who,-Math.PI/2,1); assert.ok(atDoor(who),JSON.stringify(who));
  Object.assign(who,INSIDE); assert.ok(atDoor(who)); assert.equal(roomAt(who),'hall');
  const trip = [[2.2,1.32],[1.65,1.3],[1.2,1.1,'bath'],[1.65,1.3],[2.2,1.35],[2.2,2.5,'hall'],[2.2,3.2],[1.3,4.2,'kitchen'],[2.2,3.2],[2.2,1.75],[3.3,1.75,'living'],[4.6,3.5,'living'],[4.6,2.15],[6.5,2.15,'bedroom'],[7.2,4.6,'bedroom'],[6.5,2.15],[4.6,1.75],[2.2,1.72],[2.2,0.6,'hall']];
  for (const [a,b,room] of trip) { stride(who,a,b,6); if (room) assert.equal(roomAt(who),room); assert.equal(stairAt(who.x,who.z,who.height).home,true); }
  assert.ok(atDoor(who)); Object.assign(who,LANDING);
  assert.deepEqual(stairAt(who.x,who.z,who.height),{ height:HOME.height,inside:true,cover:1,close:1 });
  walk(who,Math.PI/2,1); walk(who,-Math.PI/2,1); assert.equal(who.height,HOME.height);
});

test('the game begins beside the bed, and from there one gets to the front door',()=>{
  const who = { ...BEDSIDE,speed:0 }; assert.equal(roomAt(who),'bedroom');
  for (const [a,b] of [[6.5,2.15],[4.6,1.75],[2.2,1.72],[2.2,0.6]]) stride(who,a,b,6);
  assert.ok(atDoor(who));
});

test('the walls and the furniture of the flat hold from every side',()=>{
  for (const [name,[a0,a1,b0,b1]] of Object.entries(ROOMS)) if (name!=='store') for (let i=0;i<16;i++) {
    const [x,z] = place(name==='bath' ? 1.2 : name==='kitchen' ? 1.3 : name==='bedroom' ? 6.9 : (a0+a1)/2,name==='bath' ? 1.1 : Math.min(b1-1.2,(b0+b1)/2)), who = { x,z,height:HOME.height,speed:0,heading:i*Math.PI/8 };
    for (let n=0;n<120;n++) stepWalker(who,0.05,{ aim:[0,1],yaw:who.heading,jog:true,solids:flatSolids,yard:HOME });
    const a = who.x-HOME.left, b = HOME.near-who.z;
    assert.ok(a>0.27 && a<8.53 && b>0.27 && b<DEEP-0.27,name+' '+a+' '+b);
    for (const s of flatSolids) { const c = Math.cos(s.turn), n = Math.sin(s.turn), dx = who.x-s.x, dz = who.z-s.z; assert.ok(Math.hypot(Math.max(0,Math.abs(c*dx-n*dz)-s.w/2),Math.max(0,Math.abs(n*dx+c*dz)-s.d/2))>0.2,name+' into something'); }
  }
});

test('only flat 79 opens',()=>{
  for (let floor=0;floor<LEVELS;floor++) for (const [x,z] of [[-1.7,-8.15],[-1.02,-9.2],[1.02,-9.2],[1.7,-8.15]]) assert.equal(atDoor({ x:ENTRY.x+x,z:ENTRY.z+z,height:BASE+RISE+floor*FLOOR }),floor===1 && x===1.02);
});
