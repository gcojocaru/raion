import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import places from '../world/places.js';
import { BODY } from '../walk.js';
import { down } from '../character/recorded-sit.js';
import { carriage, homes } from '../character/posture.js';
import { pushOut } from '../world/solid.js';
import { BENCH, TOP, before, placeOn, seatNear } from '../world/seats.js';
import { FLOOR, OTHERS, PLINTH, SEATS, solids as disco, toLocal, toWorld } from '../world/disco-plan.js';
import { THINGS, flatSolids, place } from '../world/flat-plan.js';
import { HOME } from '../world/stair-plan.js';
import { SIDES, overThere, shelterSolids } from '../world/stops.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { footprint } = await import('../world/props.js'), { createBench } = await import('../bench.js');
const STAND = down.at('hips',0), how = { stand:STAND,wide:BODY }, close = (a,b,most,says) => assert.ok(Math.abs(a-b)<=most,`${says ?? ''} ${a} instead of ${b}`);
// The places on a seat, as far from its middle as `side`, and { x,z } of whoever stands before each.
const sides = ({ seat }) => seat.spots ?? [-seat.long,0,seat.long];
const front = (s,side,far) => { const w = (s.turn ?? 0)+(s.seat.turn ?? 0), c = Math.cos(w), n = Math.sin(w); return { x:s.x+c*side+n*far,z:s.z-n*side+c*far }; };
// Every seat of a place takes somebody at each of its places, on top of it and not beside it, looking away from its back, and he gets up onto free ground.
function takes(solids,seats,name,bounds) {
  for (const s of seats) for (const side of sides(s)) {
    const { back } = s.seat, who = front(s,side,STAND-back+0.1), at = placeOn(solids,who,[],how); assert.ok(at,`${name}: nobody can sit at ${side}`);
    assert.equal(at.bench,s,`${name}: another seat`); const there = front(s,side,-back); close(Math.hypot(at.x-there.x,at.z-there.z),0,1e-9,name);
    const [x,z] = pushOut([s],at.x,at.z,0.001); assert.ok(Math.hypot(x-at.x,z-at.z)>0.1,`${name}: the hips are on its edge`);
    const toward = front(s,side,1); close(-Math.sin(at.turn)*(toward.x-at.x)-Math.cos(at.turn)*(toward.z-at.z),1+back,1e-9,`${name}: he looks at its back`);
    const up = before(at,at.clear), [ux,uz] = pushOut(solids,up.x,up.z,BODY-0.001); close(Math.hypot(ux-up.x,uz-up.z),0,1e-6,`${name}: no room to get up`);
    if (bounds) assert.ok(up.x>bounds.left && up.x<bounds.right && up.z>bounds.far && up.z<bounds.near,`${name}: outside`);
  }
}

test('one can sit on every bench of the yard, at the domino table too',()=>{
  const solids = places.props.flatMap(footprint), seats = solids.filter(s=>s.seat); takes(solids,seats,'the yard');
  assert.equal(seats.length,places.props.filter(p=>p.kind==='bench').length+2*places.props.filter(p=>p.kind==='table').length);
  // At the table one has it behind him.
  const { x,z } = places.props.find(p=>p.kind==='table'); for (const s of seats.filter(s=>s.seat!==BENCH)) { const at = placeOn(solids,front(s,0,0.5),[],how); assert.ok(-Math.sin(at.turn)*(at.x-x)-Math.cos(at.turn)*(at.z-z)>0.5); }
});

test('one can sit at every stop, on either side of the road',()=>{
  const here = shelterSolids(12.5,42); takes(here,here.filter(s=>s.seat),'the stop'); const at = SIDES.disco.turn, there = here.map(s=>overThere(at,s)); takes(there,there.filter(s=>s.seat),'the stop across the road');
  // Everywhere one looks at the road, which is where the wall is not.
  for (const all of [here,there]) { const [wall] = all, seat = all.find(s=>s.seat), { x,z,turn } = placeOn(all,front(seat,0,0.6),[],how); assert.ok(-Math.sin(turn)*(x-wall.x)-Math.cos(turn)*(z-wall.z)>0.2); }
});

test('one can sit in the arbour with the back to its table',async()=>{
  const { arbour } = await import('../world/quarter-parts.js'), solids = [], stock = new Proxy({},{ get:()=>()=>stock }); arbour({ stock,solids },-33.5,11,1.35);
  const seats = solids.filter(s=>s.seat); assert.equal(seats.length,2); takes(solids,seats,'the arbour');
});

test('one can sit at the House of Culture: on the benches, on every side of the plinth, and on the seats that are down',()=>{
  const seats = disco.filter(s=>s.seat); takes(disco,seats,'the disco'); assert.equal(seats.length,2+4+SEATS.length); assert.ok(PLINTH.seat===TOP);
  const folded = SEATS.reduce((sum,s)=>sum+4-s.down.length,0); assert.ok(folded>3,'some of them stay folded'); assert.equal(seats.flatMap(s=>s.seat.spots ?? []).length+folded,4*SEATS.length);
  // Those who sit there already are on their seats and leave the ones beside them free.
  const sit = OTHERS.filter(p=>/^sit/.test(p.act)), taken = sit.map(p=>toWorld(p.x,p.z)); assert.equal(sit.length,4);
  for (const p of sit) { const at = toWorld(p.x,p.z), near = seatNear(disco,at.x,at.z), l = toLocal(near.x,near.z); close(l.x,p.x,0.03,p.id); close(l.z,p.z,0.03,p.id); }
  const row = seats.find(s=>s.seat.spots?.length===4), free = sides(row).filter(side=>placeOn(disco,front(row,side,0.4),taken,{ ...how,reach:0.3 })); assert.equal(free.length,2); assert.ok(FLOOR>0);
});

test('one can sit on the sofa, the stool and the bed at home, and not on the table',()=>{
  const seats = flatSolids.filter(s=>s.seat); assert.deepEqual(seats.map(s=>s.seat.does),['așază-te pe taburetcă','așază-te pe divan','așază-te pe pat']); takes(flatSolids,seats,'the flat',HOME);
  // Not through the wall from the next room, and the bed from the side one gets out on.
  const [bed,sofa,stool] = ['pat','divan','taburetcă'].map(name=>seats.find(s=>s.seat.does.endsWith(name))); const [x] = place(THINGS.bed[0]-THINGS.bed[2]/2-0.4,0);
  assert.ok(placeOn(flatSolids,{ x,z:bed.z },[],how)?.bench===bed); assert.ok(seats.every(s=>s.seat.high>0.4 && s.seat.high<0.55)); assert.ok(sofa && stool);
});

test('at home he looks out of his own eyes, which go down with him and up again, and look away from the back of the seat',()=>{
  const [a,b] = [THINGS.sofa[0]+1.1,THINGS.sofa[1]], [x,z] = place(a,b), walker = { x,z,heading:Math.PI/2,speed:0,height:HOME.height }; let yaw = Math.PI/2, pitch = 0.4;
  const game = { walker,held:new Set(),people:{ all:new Map(),where() {} },solids:flatSolids,edges:HOME,home:true,sound:{ sit() {},rustle() {} },calm:{ matches:false },talking:false,hero:{ motion:{ seconds:0 },value:{ height:176 } },get yaw() { return yaw; },get pitch() { return pitch; },face(w,p) { yaw = w; pitch = p; } };
  const it = createBench(game,()=>false), what = it.offer.find(); assert.equal(what.does,'așază-te pe divan'); yaw = -Math.PI/2; assert.equal(it.offer.find(),null,'nobody sits down on what is behind him'); yaw = Math.PI/2;
  it.offer.act(); let last = { low:0,yaw }, most = 0; const go = s => { for (let i=0;i<60*s;i++) { it.step(1/60); assert.equal(it.view(1/60),null); const { low } = it; assert.ok(Math.abs(low-last.low)<0.03 && Math.abs(yaw-last.yaw)<0.06,`a jump to ${low}, ${yaw}`); last = { low,yaw }; most = Math.max(most,low); } };
  go(8); close(1.62-it.low,TOP+0.79,0.05,'eyes'); close(Math.cos(yaw+Math.PI/2),1,1e-3,'into the room'); it.rise.act(); go(4); assert.ok(!it.on); assert.equal(it.low,0); assert.ok(most>0.3);
});

test('the hips come down onto the seat, however high that is',()=>{
  for (const high of [undefined,0.44,TOP,0.5]) { const { gait } = carriage({ phase:0,speed:0,seconds:7,act:{ sit:1,since:0,high },sex:'male',feet:homes(7) },1,1); close(gait.hip,(high ?? TOP)+0.0925,0.01,`on ${high}`); }
});
