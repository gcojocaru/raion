import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { boards, doorsAt, trolleyAt, lateness, CLOSING, LANE, OPENED, REACH, ROUND, SETS, SLOWS, STOP } from '../world/timetable.js';
import { STOPS, SIDES, across } from '../world/stops.js';
import { SHOTS, TOUR, LASTS, filmed } from '../ride-shots.js';
import { pushOut } from '../world/solid.js';
import { BODY } from '../walk.js';
import * as BAZAAR from '../world/bazaar-plan.js';
import * as DISCO from '../world/disco-plan.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
// A page on which everything can be drawn and nothing shows, as in quarter.test.js.
const nothing = new Proxy(function() {},{ get:(_,key)=>key===Symbol.toPrimitive ? () => 0 : nothing,set:()=>true,apply:()=>nothing }); globalThis.document = { createElement:()=>nothing,createElementNS:()=>nothing };
const THREE = await import('three'), { makeMaterials } = await import('../world/materials.js'), { buildRoadside } = await import('../world/roadside.js'), { trolleybus } = await import('../world/trolleybus.js'), { trolleyLine } = await import('../world/street.js'), { cab } = await import('../world/fall.js'), { Stock } = await import('../world/stock.js');

test('the trolleybus one came with still stands at the stop, whenever that is',()=>{
  for (let t=0;t<3*ROUND;t+=0.7) {
    const late = lateness(t); assert.ok(late>=0 && late<ROUND);
    for (const later of [0,3,6]) assert.deepEqual(trolleyAt(t+late+later),[STOP,0],`${t} s`);
    assert.ok(!(trolleyAt(t+late+8)?.[1]===0),'and then it leaves');
  }
});

test('one gets on only beside a trolleybus that stands',()=>{
  const beside = { x:STOP,z:44.8 }; assert.ok(boards(beside,[STOP,0]));
  for (const trolley of [null,[STOP,2],[60,9]]) assert.ok(!boards(beside,trolley)); assert.ok(!boards({ x:STOP,z:36 },[STOP,0]));
});

test('its doors are open only while it stands, and shut before it leaves',()=>{
  for (let t=0;t<ROUND;t+=0.05) if (doorsAt(t)>0) assert.deepEqual(trolleyAt(t),[STOP,0],`${t} s`);
  const at = stood => doorsAt(17+lateness(17,stood)); assert.equal(at(OPENED+0.01),1); assert.equal(at(CLOSING-0.01),1); assert.equal(at(0),0); assert.equal(at(8.9),0);
  // It can also be told to come just now.
  const [x,speed] = trolleyAt(17+lateness(17,-SLOWS-0.7)); assert.ok(x>STOP+24 && speed>0);
  // Or to set out, where nobody sees it appear.
  for (let t=0;t<2*ROUND;t+=5.3) assert.ok(trolleyAt(t+lateness(t,SETS))[0]>REACH-2);
});

test('at the bazaar and the disco one gets off in the open, can walk in and back to the stop, and no house stands on the road',()=>{
  const inside = { bazaar:[{ x:0,z:BAZAAR.STREET.z },BAZAAR.solids],disco:[DISCO.toWorld(0,-14),DISCO.solids] };
  assert.deepEqual(Object.keys(SIDES),STOPS.map(s=>s.id).filter(id=>SIDES[id]));
  for (const [id,[goal,walls]] of Object.entries(inside)) {
    const place = buildRoadside(new THREE.Group(),makeMaterials(),id), { off,yard } = place, solids = [...place.solids,...walls], step = 0.3;
    const free = (x,z) => { const [a,b] = pushOut(solids,x,z,BODY); return x>yard.left && x<yard.right && z>yard.far && z<yard.near && Math.hypot(a-x,b-z)<1e-6; }; assert.ok(free(off.x,off.z),`${id}: off`);
    const seen = new Set(['0,0']), todo = [[0,0]], been = []; while (todo.length) { const [i,j] = todo.pop(); been.push({ x:off.x+i*step,z:off.z+j*step }); for (const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]) if (!seen.has(a+','+b) && free(off.x+a*step,off.z+b*step)) { seen.add(a+','+b); todo.push([a,b]); } }
    assert.ok(been.some(p=>Math.hypot(p.x-goal.x,p.z-goal.z)<1),`${id}: the way in`);
    const { turn,blocks } = SIDES[id], bus = across(turn,{ x:STOP,z:LANE }); assert.ok(been.some(p=>place.boards(p,[bus.x,0])),`${id}: the way back`); assert.ok(!place.boards(off,[bus.x,9]));
    // A block is 12 metres deep.
    for (const [x,z,w,,way] of blocks) { const half = way ? w/2 : 6; assert.ok(z+half<44 || z-half>53,`${id}: the block at ${x}, ${z}`); }
  }
});

test('every shot of the ride has its place, and the camera goes from one end to the other',()=>{
  for (const name of TOUR) assert.ok(SHOTS[name] && !SHOTS[name].stands,name);
  for (const [name,{ from,to,at,fov,inside,stands }] of Object.entries(SHOTS)) {
    assert.deepEqual(filmed(name,0).eye,from); filmed(name,LASTS).eye.forEach((v,i)=>assert.ok(Math.abs(v-to[i])<1e-9,name)); assert.ok(at.length===3 && fov>20 && fov<70,name); assert.ok(TOUR.includes(name) || stands,name);
    // Whatever is not from the cabin is outside of it: 11.6 metres long, 2.5 wide and 3 high.
    for (const [x,y,z] of [from,to]) assert.equal(Math.abs(x)<5.8 && Math.abs(z)<1.25 && y<2.88,!!inside,name);
  }
});

test('the trolleybus rolls on its wheels, opens its doors, and shows no driver to who sits inside',()=>{
  const { bus,open,drive,inside } = trolleybus(), driver = bus.getObjectByName('driver'), leaves = bus.getObjectByName('leaves'), of = mesh => [...mesh.instanceMatrix.array];
  bus.traverse(o=>{ if (o.geometry) assert.ok([...o.geometry.attributes.position.array].every(Number.isFinite),o.name || o.type); });
  const shut = of(leaves); open(1); assert.notDeepEqual(of(leaves),shut); open(0); assert.deepEqual(of(leaves),shut);
  const wheels = bus.children.filter(o=>o.isInstancedMesh && o.count===4); assert.equal(wheels.length,2);
  drive(0,0,9,{}); const before = wheels.map(of); drive(0,1,9,{}); wheels.forEach((mesh,i)=>assert.notDeepEqual(of(mesh),before[i]));
  assert.ok(driver.visible); inside(true); assert.ok(!driver.visible); inside(false); assert.ok(driver.visible);
});

test('no rain falls in the cabin, wherever the trolleybus is, and it falls everywhere once it is gone',()=>{
  const line = trolleyLine({ stock:new Stock(makeMaterials()),solids:[],scene:new THREE.Group(),stop:'PROBĂ' }); let gone = 0;
  for (let t=0;t<ROUND;t+=1) { const now = line(t); if (now) assert.ok(Math.abs(cab.value.x-now[0])<1e-6 && Math.abs(cab.value.z-LANE)<1e-6,`${t} s`); else { gone++; assert.ok(cab.value.y<-100,`${t} s`); } }
  assert.ok(gone);
});
