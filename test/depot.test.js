import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OFF, shelterSolids } from '../world/stops.js';
import { STOP } from '../world/timetable.js';
import { DEPOT, GATE, ROW, THERE, BAYS, PASS, CRACKS, LISTENER, PLAYER, STACKS, SHELVES, TYRES, BUCKET, atGate, depotSolids, doorAt, inDepot, posted } from '../world/depot-plan.js';
import { stairAt, stairWalls, roomAt, ENTRY, FLIGHT } from '../world/stair-plan.js';
import { flatSolids, LANDING } from '../world/flat-plan.js';
import { inShop } from '../world/shop-plan.js';
import { pushOut } from '../world/solid.js';
import { shelter } from '../world/sound.js';
import { BOXES } from '../world/search-plan.js';
import { createBreakIn } from '../break-in.js';
import { CHAPTERS, peopleOf, flagsOf } from '../chapter.js';
import places from '../world/places.js';

const R = 0.3, free = (solids,{ x,z }) => { const [a,b] = pushOut(solids,x,z,R); return Math.hypot(a-x,b-z)<1e-6; };
// The front and the inside of the row of garages, as district.js puts it in the way.
// In the other quarter, one garage shorter.
const row = { x:THERE.x,z:THERE.z,w:THERE.count*THERE.wide,d:THERE.deep,turn:0,tall:true };

test('the depot lies inside the garages that one sees from the yard, and its door is the third from the left',()=>{
  // Whoever looks at the doors looks along +z, so the left is where x is larger.
  assert.ok(doorAt(1)>doorAt(2)); assert.deepEqual([BAYS[0],GATE.x],[doorAt(3),doorAt(3)]); assert.ok(Math.abs(doorAt(3)+26.32)<0.01);
  const { left,right,far,near } = DEPOT; assert.ok(left>row.x-row.w/2 && right<row.x+row.w/2 && far>row.z-row.d/2 && near<row.z+row.d/2+0.01);
  assert.ok(right<doorAt(2)-GATE.half && left>doorAt(6)+GATE.half,'the garages beside it are somebody else’s');
});
test('one goes in and out on free ground, where the door is offered again and one is in the right place',()=>{
  assert.ok(free(depotSolids,PASS.in) && free([row],PASS.out)); assert.ok(atGate(PASS.in) && atGate(PASS.out));
  assert.deepEqual([inDepot(PASS.in),inDepot(PASS.out)],[true,false]); assert.equal(roomAt(PASS.in),'depot'); assert.equal(roomAt(PASS.out),undefined);
  const { height,inside,room,cover,close } = stairAt(PASS.in.x,PASS.in.z); assert.deepEqual([height,inside,room,cover,close],[DEPOT.height,true,'depot',1,1]); assert.ok(!inShop(PASS.in));
});
test('from the door one comes on foot to every garage, and to the last one only between the boxes',()=>{
  const key = (x,z) => x.toFixed(2)+','+z.toFixed(2), start = [PASS.in.x,PASS.in.z], seen = new Map([[key(...start),0]]), todo = [start], step = 0.1;
  while (todo.length) { const [x,z] = todo.shift(), far = seen.get(key(x,z)); for (const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]) { const n = [x+dx,z+dz]; if (seen.has(key(...n)) || !free(depotSolids,{ x:n[0],z:n[1] })) continue; seen.set(key(...n),far+step); todo.push(n); } }
  const spots = [...seen].map(([at,far])=>[...at.split(',').map(Number),far]); assert.ok(spots.every(([x,z])=>inDepot({ x,z })));
  for (const bay of BAYS) assert.ok(spots.some(([x])=>Math.abs(x-bay)<0.3),`garage at ${bay}`);
  const last = Math.min(...spots.filter(([x])=>x<BAYS[2]).map(([,,far])=>far)); assert.ok(last>2*(GATE.x-BAYS[2])*0.7,`${last} m is a straight way`);
});
test('what stands in there stays within its walls and clear of the rest',()=>{
  const all = [...STACKS,SHELVES,TYRES,BUCKET], { left,right,far,near,tall } = DEPOT;
  for (const [i,a] of all.entries()) {
    assert.ok(a.x-a.w/2>=left && a.x+a.w/2<=right && a.z-a.d/2>=far && a.z+a.d/2<=near && a.h<tall-0.1,`thing ${i} is inside`);
    for (const b of all.slice(i+1)) assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2 || Math.abs(a.z-b.z)>=(a.d+b.d)/2,`thing ${i} stands in another`);
  }
  // As many lights as the scene has lamps for (main.js).
  assert.equal(CRACKS.length,4); for (const { at,tones } of CRACKS) assert.ok(inDepot({ x:at[0],z:at[2] }) && at[1]<tall && tones.length===2);
});
test('the garage opens only in its own chapter and once the story says so, and lets one out again at any time',()=>{
  const at = (where,chapter,...flags) => createBreakIn({ chapter:CHAPTERS[chapter-1],stop:'quarter',walker:{ ...where },story:{ has:id=>flags.includes(id) },sound:{},gathering:false }).door.find();
  assert.ok(!at(PASS.out,3)); assert.ok(!at(PASS.out,3,'depot_plan')); assert.ok(!at(PASS.out,2,'depot_go')); assert.equal(at(PASS.out,3,'depot_go').does,'intră în garaj');
  assert.ok(!at({ x:doorAt(4),z:PASS.out.z },3,'depot_go')); assert.equal(at(PASS.in,3).does,'ieși din garaj'); assert.ok(!at(PASS.in,3,'box_shaken'),'with the player one first hears what the two have to say'); assert.ok(at(PASS.in,3,'box_shaken','keep')); assert.ok(!at({ x:BAYS[2],z:PASS.in.z },3));
});
test('the first time there is a card with the garages behind it while the depot is built, and later one goes straight in, although it is built anew',async t=>{
  t.after(()=>delete globalThis.document); globalThis.document = { createElement:()=>({ append() {} }) };
  const cards = [], game = { chapter:CHAPTERS[2],stop:'quarter',walker:{ ...PASS.out,height:0 },story:{ has:id=>id==='depot_go' },sound:{ hinge() {} },mode:'walk',ready:true,depot:null,stockDepot:()=>'building',restage() {},face() {},through:(...what)=>cards.push(what) };
  const { door } = createBreakIn(game), pass = async() => { door.act(door.find()); const [says,move,,view,work] = cards.pop(); await move(); return { says,view,work }; };
  const first = await pass(); assert.equal(first.says.length,2); assert.equal(first.work(),'building'); assert.ok([...first.view.eye,...first.view.aim,first.view.fov].every(Number.isFinite)); assert.ok(inDepot(game.walker));
  for (const inside of [false,true]) { const { says,view,work } = await pass(); assert.deepEqual([says,view,work],['',undefined,undefined]); assert.equal(inDepot(game.walker),inside); }
});
test('everybody of chapter 3 stands on free ground: the two on the stairs can be got past, and later wait beside the door',()=>{
  const cast = peopleOf(CHAPTERS[2],places.people), none = new Set(), by = (name,set) => posted(cast.find(p=>p.name===name),set), plan = new Set(['depot_plan']), key = new Set([...plan,'key_again']);
  assert.deepEqual(cast.map(p=>p.name),['Vadic','Jora','Marcel','Bădia Vasile','O femeie','Un om cu galoși']);
  for (const p of cast) if (p.height) assert.ok(Math.abs(stairAt(p.x,p.z,p.height).height-p.height)<0.01,`${p.name} floats`);
  // Between the flight from flat 79 and the one down to the yard.
  for (const name of ['Vadic','Jora']) { const p = by(name,none); assert.ok(p.z>ENTRY.z+FLIGHT.start && p.height===3.7); }
  const walls = [...stairWalls(-20,40,-36),...cast.filter(p=>p.height).map(p=>({ x:p.x,z:p.z,r:0.26 }))], past = [[6.6,-28.6],[6.85,-28.1],[7.6,-27.85],[8,-27.85],[8.6,-28.2],[8.75,-28.8]];
  for (const [i,[x1,z1]] of past.slice(1).entries()) for (let t=0;t<=1;t+=0.1) { const [x0,z0] = past[i], x = x0+(x1-x0)*t, z = z0+(z1-z0)*t, [a,b] = pushOut(walls,x,z,0.28,stairAt(x,z,3.7).height); assert.ok(Math.hypot(a-x,b-z)<1e-6,`no way past at ${x.toFixed(2)}, ${z.toFixed(2)}`); }
  // They wait under the roof of the stop, and then in the other quarter before the garage.
  for (const name of ['Vadic','Jora']) { const p = by(name,plan); assert.ok(p.place===undefined && p.height===undefined && free(shelterSolids(STOP,42.6),p) && Math.abs(p.x-STOP)<3 && Math.hypot(p.x-OFF.x,p.z-OFF.z)>2,name); }
  for (const name of ['Vadic','Jora']) { const p = by(name,key); assert.ok(p.place==='quarter' && free([row],p) && Math.hypot(p.x-GATE.x,p.z-GATE.z)<3 && Math.hypot(p.x-PASS.out.x,p.z-PASS.out.z)>1 && p.height===undefined,name); }
  // Inside they stand clear of the way in and of the boxes, and at eight they have run home.
  const inside = new Set(['depot_plan','depot_go']); for (const name of ['Vadic','Jora']) { const p = by(name,inside); assert.ok(inDepot(p) && free(depotSolids,p) && Math.hypot(p.x-PASS.in.x,p.z-PASS.in.z)>0.6,name); for (const b of BOXES) assert.ok(Math.hypot(p.x-b.x,p.z-b.z)>0.6,`${name} at box ${b.id}`); assert.equal(by(name,new Set([...inside,'keep'])).if,'!depot_plan'); }
  // In the evening they stand on the landing of flat 79, clear of whoever comes out of its door, and then squat round the player on free ground. Whoever has nothing to sell is not at the bazaar.
  const home = new Set([...inside,'keep','knock']), circle = new Set([...home,'let_in']), over = new Set([...circle,'chapter_three']), sells = new Set([...over,'wares']); for (const name of ['Vadic','Jora']) {
    const door = by(name,home), sits = by(name,circle), stall = by(name,sells); assert.ok(door.place===undefined && !door.if && Math.abs(stairAt(door.x,door.z,door.height).height-door.height)<0.01 && free(stairWalls(-20,40,-36),door) && Math.hypot(door.x-LANDING.x,door.z-LANDING.z)>0.9,name);
    assert.ok(sits.act==='squat' && stairAt(sits.x,sits.z,sits.height).home && free(flatSolids,sits) && Math.hypot(sits.x-LISTENER.x,sits.z-LISTENER.z)>0.7 && Math.hypot(sits.x-PLAYER.x,sits.z-PLAYER.z)>0.5,name); assert.ok(stall.place==='bazaar' && stall.height===undefined,name); assert.equal(by(name,over).if,'!depot_plan'); }
  assert.ok(free(flatSolids,LISTENER));
  // The same names in the other chapters are left where they are.
  for (const p of places.people.filter(p=>p.chapter!==3)) assert.equal(posted(p,plan),p);
});
test('rain drums on the sheet iron louder than behind the walls of the stairs, and steps back while somebody talks',()=>{
  const iron = shelter(1,false,false,true), stairs = shelter(1,false,false); assert.ok(iron.level>stairs.level && iron.cutoff>stairs.cutoff && shelter(1,true,false,true).level<iron.level/2);
});
test('the page offers both ways into the chapter for trying it out',()=>{
  const page = readFileSync('index.html','utf8'); for (const id of ['three','depot','knock']) assert.ok(page.includes(`data-do="${id}"`),id);
});
