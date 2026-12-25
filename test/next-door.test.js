// The life behind the doors on the stairs: when it is heard, that the lines of the telenovela follow each other, and that nothing clicks or shouts.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NEXT, nextDoor, plates, scene, telly, washing } from '../world/next-door.js';
import { BASE, ENTRY, stairAt } from '../world/stair-plan.js';

const loudness = (d,from = 0,to = d.length) => { let sum = 0; for (let i=from;i<to;i++) sum += d[i]**2; return Math.sqrt(sum/(to-from)); };

test('it is heard on the stairs only, the television with power while people are up, and both step back under a talk',()=>{
  const stairs = { cover:1,home:false,asleep:0,power:1,talking:false }; assert.deepEqual(nextDoor(stairs),{ telly:1,plates:1 });
  assert.deepEqual(nextDoor({ ...stairs,cover:0 }),{ telly:0,plates:0 }); assert.deepEqual(nextDoor({ ...stairs,home:true }),{ telly:0,plates:0 }); assert.deepEqual(nextDoor({ ...stairs,power:0 }),{ telly:0,plates:1 }); assert.deepEqual(nextDoor({ ...stairs,asleep:0.78 }),{ telly:0,plates:1 });
  const under = nextDoor({ ...stairs,talking:true }); assert.ok(under.telly>0 && under.telly<0.5 && under.plates<0.5);
});

test('the doors are on the landings of the first and the second floor',()=>{
  for (const { at:[x,y,z] } of Object.values(NEXT)) { const floor = stairAt(ENTRY.x,z,y-1).height; assert.ok(Math.abs(floor-(y-1))<1e-6,`${floor} is not ${y-1}`); assert.ok(Math.abs(x-ENTRY.x)>2); } assert.ok(NEXT.telly.at[1]>NEXT.plates.at[1] && NEXT.plates.at[1]>BASE);
});

test('she and he both speak, never at once, and the strings come after what was said',()=>{
  for (const seed of [7,8,9]) {
    const { lines,strings,long } = scene(seed); assert.ok(lines.length>10); assert.equal(new Set(lines.map(l=>l.who)).size,2); assert.ok(strings.length>=2,strings.length);
    const ends = lines.map(l=>l.syllables.at(-1).at+l.syllables.at(-1).long); lines.slice(1).forEach((l,i)=>assert.ok(l.at>ends[i])); assert.ok(ends.at(-1)<long); for (const s of strings) assert.ok(s.at+s.long<=long && !lines.some((l,i)=>l.at<s.at && ends[i]>s.at));
  }
  assert.ok(washing(3).length>60);
});

test('both can start again without a click, are never too loud and never silent for long',()=>{
  for (const [make,{ rate }] of [[telly,NEXT.telly],[plates,NEXT.plates]]) {
    const d = make(); assert.ok(d.every(Number.isFinite)); let top = 0; for (const v of d) top = Math.max(top,Math.abs(v)); assert.ok(Math.abs(top-0.9)<1e-6); assert.ok(Math.abs(d[0])<1e-3 && Math.abs(d.at(-1))<1e-3);
    for (let from=0;from+12*rate<=d.length;from+=4*rate) assert.ok(loudness(d,from,from+12*rate)>0.004,`silent at ${from/rate}`); assert.ok(loudness(d)<0.3); assert.deepEqual(make().slice(0,rate),d.slice(0,rate));
  }
});
