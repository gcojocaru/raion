import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { pushOut } from '../world/solid.js';
import { ENTRY, HOME } from '../world/stair-plan.js';
import { HOUSE } from '../world/shop-plan.js';
import { STOPS } from '../world/stops.js';

const mapOf = page => JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]), { imports } = mapOf('index.html');
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
// A page on which everything can be drawn and nothing shows.
const nothing = new Proxy(function() {},{ get:(_,key)=>key===Symbol.toPrimitive ? () => 0 : nothing,set:()=>true,apply:()=>nothing }); globalThis.document = { createElement:()=>nothing,createElementNS:()=>nothing };
const THREE = await import('three'), { Stock } = await import('../world/stock.js'), { quarterMaterials } = await import('../world/quarter-materials.js'), { DOORWAY } = await import('../world/doors.js'), { PROPS, footprint } = await import('../world/props.js');
const { BLOCKS, FLOCKS, NAME, OFF, PROPS_HERE, START, YARD, raise } = await import('../world/quarter.js'), { SHELL } = await import('../world/quarter-parts.js');
const kit = { stock:new Stock(quarterMaterials(),DOORWAY),solids:[],doors:[],lamps:[],scene:new THREE.Group() }; raise(kit); const { doors } = kit, solids = [...kit.solids,...PROPS_HERE.flatMap(footprint)];

test('the page of the other quarter loads three.js as the game does',()=>assert.deepEqual(mapOf('quarter.html'),mapOf('index.html')));

test('from the stop one can walk to every door, into the building site and all around, but not out of the quarter',()=>{
  const step = 0.4, key = (i,j) => i+','+j, seen = new Set([key(0,0)]), todo = [[0,0]], at = (i,j) => [START.x+i*step,START.z+j*step];
  const free = (x,z) => { const [a,b] = pushOut(solids,x,z,0.28); return Math.hypot(a-x,b-z)<1e-6; }; for (const p of [START,OFF]) assert.ok(free(p.x,p.z));
  while (todo.length) { const [i,j] = todo.pop(); for (const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) { const next = key(i+a,j+b), [x,z] = at(i+a,j+b); if (seen.has(next) || x<YARD.left || x>YARD.right || z<YARD.far || z>YARD.near || !free(x,z)) continue; seen.add(next); todo.push([i+a,j+b]); } }
  const been = [...seen].map(k=>at(...k.split(',').map(Number))), near = (x,z,r) => been.some(p=>Math.hypot(p[0]-x,p[1]-z)<r);
  assert.equal(doors.length,8); for (const [x,z] of doors) assert.ok(near(x,z,1),`the door at ${x.toFixed(1)}, ${z.toFixed(1)}`);
  for (const [what,x,z] of [['the ground floor of the shell',SHELL.x+3,SHELL.z+3],['the pitch',-13,6],['the back of the towers',-34,-43],['the kiosks',25,42.4],['the loft',-36.5,-8],['the drive on the left',-45,30]]) assert.ok(near(x,z,1.2),what);
  // The fence and the walls stop whoever walks, and only beside the road does the edge of the place do so.
  for (const [x,z] of been) assert.ok(z>-46.7 && (x<42.7 || z>32) && (x>-49.8 || z>34.5),`a way out at ${x}, ${z}`);
});

test('no block has the hole for the stairs of the first yard, and where no rain falls something stands',()=>{
  for (const { z,turn = 0 } of BLOCKS) assert.ok(turn || z+6!==ENTRY.z);
  const [,,,right] = BLOCKS, long = right.sections*15; assert.ok(right.x-6<=HOUSE.left && right.x+6>=HOUSE.right && right.z-long/2<=HOUSE.far && right.z+long/2>=HOUSE.near);
  assert.ok(SHELL.x-SHELL.bays*SHELL.bay/2<=HOME.left && SHELL.z+SHELL.rows[0]<=HOME.far+0.8 && SHELL.z+SHELL.rows.at(-1)>=HOME.near);
  for (const p of PROPS_HERE) assert.ok(PROPS[p.kind],p.kind);
});

test('the board at the stop has the name of the quarter, and its birds look for food where nothing stands',()=>{
  assert.equal(STOPS.find(s=>s.id==='quarter').name,NAME); let grounds = 0;
  for (const { kind,ground,perches,count } of FLOCKS) {
    assert.ok(perches.length>=count,kind); if (!ground) continue; grounds++; const [x,z,r] = ground;
    for (let k=0;k<24;k++) for (const d of [r/2,r]) { const p = [x+d*Math.cos(k*Math.PI/12),z+d*Math.sin(k*Math.PI/12)], [a,b] = pushOut(solids,...p,0.1); assert.ok(Math.hypot(a-p[0],b-p[1])<1e-6,`${kind} at ${p}`); }
  }
  assert.equal(grounds,3);
});
