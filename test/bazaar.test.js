import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { ARRIVE, BOUNDS, CUSTOMERS, SELLERS, STALLS, STREET, at, solids } from '../world/bazaar-plan.js';
import { pushOut } from '../world/solid.js';
import { STROLL, stroll } from '../walk.js';

const mapOf = page => JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]), { imports } = mapOf('index.html');
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { GOODS } = await import('../world/bazaar-goods.js');

const people = [...SELLERS,...CUSTOMERS], far = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const free = ({ x,z }) => { const [px,pz] = pushOut(solids,x,z,0.26); return Math.hypot(px-x,pz-z)<1e-6 && x>BOUNDS.left && x<BOUNDS.right && z>BOUNDS.far && z<BOUNDS.near; };

test('the page of the bazaar loads the same three.js as the game',()=>assert.deepEqual(mapOf('bazaar.html'),mapOf('index.html')));

test('everything a stall sells can be drawn',()=>{ for (const { goods } of STALLS) assert.equal(typeof GOODS[goods],'function',goods); });

test('no stall stands in another',()=>{
  for (const side of [-1,1]) STALLS.filter(s=>s.side===side).reduce((a,b)=>{ assert.ok(b.x-b.w/2>a.x+a.w/2,`${a.goods} and ${b.goods}`); return b; });
});

test('everybody stands on free ground, and nobody in anybody else',()=>{
  assert.equal(new Set(people.map(p=>p.id)).size,people.length);
  for (const p of people) for (const stop of [p,...p.walk ?? []]) assert.ok(free(stop),`${p.id} at ${stop.x}, ${stop.z}`);
  people.forEach((a,i)=>people.slice(i+1).forEach(b=>assert.ok(far(a,b)>0.5,`${a.id} and ${b.id}`)));
});

test('one can walk from the gate to every stall and to the hall',()=>{
  const step = 0.25, key = (i,j) => i+' '+j, seen = new Set([key(0,0)]), queue = [[0,0]], reached = [];
  while (queue.length) { const [i,j] = queue.pop(); reached.push({ x:ARRIVE.x+i*step,z:ARRIVE.z+j*step }); for (const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) { const n = [i+a,j+b], k = key(...n); if (!seen.has(k) && free({ x:ARRIVE.x+n[0]*step,z:ARRIVE.z+n[1]*step })) { seen.add(k); queue.push(n); } } }
  for (const s of STALLS) assert.ok(reached.some(p=>far(p,at(s,0,1.3))<0.4),s.goods); assert.ok(reached.some(p=>p.x>STREET.right-0.6 && Math.abs(p.z-STREET.z)<0.5));
});

test('those who go round get to each of their stops, also when they meet',()=>{
  const posts = people.map(p=>({ p,x:p.x,z:p.z,r:0.26 })), all = posts.filter(o=>o.p.walk).map(post=>({ post,stops:[post.p,...post.p.walk],left:new Set(post.p.walk.filter(s=>s.wait)),who:{ x:post.x,z:post.z,heading:post.p.turn,speed:0,height:0,stop:0,wait:1,pace:0 } }));
  for (let t=0;t<400;t+=0.05) for (const { post,stops,left,who } of all) { stroll(who,0.05,stops,{ pace:STROLL,solids:[...solids,...posts.filter(o=>o!==post)],yard:BOUNDS }); post.x = who.x; post.z = who.z; for (const s of left) if (far(who,s)<0.3) left.delete(s); }
  for (const { post,left } of all) assert.equal(left.size,0,`${post.p.id} is still at ${post.x.toFixed(1)}, ${post.z.toFixed(1)}`);
});
