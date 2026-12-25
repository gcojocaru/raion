// The traces of mud: who leaves them where, how they fade, and that on the stairs they lie on the treads.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BASE, ENTRY, FLIGHT, FLOOR, PORCH, RISE, stairAt } from '../world/stair-plan.js';
import { createTracks, earlier, KEEPS, LEAST, reach, treadAt, WIDE } from '../world/tracks.js';

const close = (a,b,e = 1e-9) => assert.ok(Math.abs(a-b)<e,`${a} is not ${b}`), soft = (x,z) => z>0;

test('on soaked ground every step leaves its full print, to the left and to the right of the way',()=>{
  const prints = [], tracks = createTracks(soft,p=>prints.push(p)); for (let i=0;i<6;i++) tracks.step('me',{ x:0,z:10-0.7*i,heading:0,speed:1.4 },i%2 ? 1 : -1);
  assert.equal(prints.length,6); for (const [i,p] of prints.entries()) { assert.ok(p.soft && p.strength===1 && !p.stairs); close(p.x,i%2 ? WIDE : -WIDE); close(p.z,10-0.7*i-reach(1.4)); }
  assert.ok(reach(1.4)>0.25 && reach(1.4)<0.45 && reach(0)>=0,reach(1.4));
});

test('shoes carry it onto asphalt, less with every step, until none is left, and clean ones leave nothing',()=>{
  const prints = [], tracks = createTracks(soft,p=>prints.push(p)); tracks.step('me',{ x:0,z:5,heading:0 },1); for (let i=0;i<130;i++) tracks.step('me',{ x:0,z:-1-0.7*i,heading:0 },1);
  const hard = prints.slice(1); assert.ok(hard.length>30 && hard.length<95,hard.length); hard.slice(1).forEach((p,i)=>close(p.strength,hard[i].strength*KEEPS)); assert.ok(hard.at(-1).strength<2*LEAST); assert.ok(hard.every(p=>!p.soft));
  const before = prints.length; tracks.step('she',{ x:0,z:-5,heading:0 },1); assert.equal(prints.length,before); tracks.soil('she'); tracks.wipe('she'); tracks.step('she',{ x:0,z:-5,heading:0 },1); assert.equal(prints.length,before);
});

test('the treads are flat, as high as the stairs climb, and a foot stands in the middle of one',()=>{
  // The porch, up to the door.
  for (let i=0;i<PORCH.count-1;i++) { const at = treadAt(ENTRY.x,ENTRY.z+PORCH.start-(i+0.3)*PORCH.run,0); close(at.y,(i+1)*PORCH.rise); close(at.z,ENTRY.z+PORCH.start-(i+0.5)*PORCH.run); } close(treadAt(ENTRY.x,ENTRY.z+0.4,BASE).y,BASE);
  // Up the left flight inwards and the right one outwards, on two floors.
  for (const floor of [0,FLOOR]) for (let i=0;i<FLIGHT.count;i++) {
    const inward = ENTRY.z+FLIGHT.start-(i+0.4)*FLIGHT.run, up = stairAt(ENTRY.x-0.95,inward,BASE+floor+i*FLIGHT.rise), left = treadAt(ENTRY.x-0.95,inward,up.height); close(left.y,BASE+floor+(i+1)*FLIGHT.rise); assert.ok(Math.abs(left.z-inward)<=FLIGHT.run/2+1e-9);
    const outward = ENTRY.z+FLIGHT.start-(FLIGHT.count-i-0.4)*FLIGHT.run, on = stairAt(ENTRY.x+1.3,outward,BASE+floor+RISE+i*FLIGHT.rise), right = treadAt(ENTRY.x+1.3,outward,on.height); close(right.y,BASE+floor+RISE+(i+1)*FLIGHT.rise);
  }
  // On a landing it stands where it is.
  assert.deepEqual(treadAt(ENTRY.x,ENTRY.z-8,BASE+RISE),{ y:BASE+RISE,z:ENTRY.z-8 });
});

test('others have come before: across the yard, and up to the landing of flat 79, where the last of it comes off',()=>{
  const prints = []; earlier((x,z)=>z>-10,p=>prints.push(p)); assert.ok(prints.length>400 && prints.length<1400,prints.length); assert.ok(prints.every(p=>[p.x,p.y,p.z,p.heading,p.strength].every(Number.isFinite) && p.strength>0 && p.strength<=1));
  const stairs = prints.filter(p=>p.stairs), high = Math.max(...stairs.map(p=>p.y)); assert.ok(stairs.length>50,stairs.length); close(high,BASE+FLOOR+RISE,1e-6); const strongest = y => Math.max(...stairs.filter(p=>Math.abs(p.y-y)<0.01).map(p=>p.strength)); assert.ok(strongest(BASE)>2*strongest(high)); assert.ok(prints.filter(p=>!p.stairs && p.y===0).length>300);
  const again = []; earlier((x,z)=>z>-10,p=>again.push(p)); assert.deepEqual(again,prints);
});
