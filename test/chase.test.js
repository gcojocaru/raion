// The run from the garage of chapter 3 to the stop: the way is free, the guard can be outrun, and the other two stay in sight.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { stepWalker } from '../walk.js';
import { createTaps } from '../tap.js';
import { seeded } from '../world/geom.js';
import { pushOut } from '../world/solid.js';
import { strideRate } from '../character/cadence.js';
import { inPuddle, puddleAhead } from '../world/race-plan.js';
import { FROM, GUARD, MATES, PUDDLES, WAY, WHOLE, onward } from '../world/chase-plan.js';
import { posted } from '../world/depot-plan.js';
import places from '../world/places.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]); registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const nothing = new Proxy(function() {},{ get:(_,key)=>key===Symbol.toPrimitive ? () => 0 : nothing,set:()=>true,apply:()=>nothing }); globalThis.document = { createElement:()=>nothing,createElementNS:()=>nothing };
const THREE = await import('three'), { Stock } = await import('../world/stock.js'), { quarterMaterials } = await import('../world/quarter-materials.js'), { DOORWAY } = await import('../world/doors.js'), { footprint } = await import('../world/props.js');
const { OFF, PROPS_HERE, YARD, raise } = await import('../world/quarter.js'), { createChase } = await import('../world/chase.js');
const kit = { stock:new Stock(quarterMaterials(),DOORWAY),solids:[],doors:[],lamps:[],scene:new THREE.Group() }; raise(kit); const solids = [...kit.solids,...PROPS_HERE.flatMap(footprint)];
const seats = new Map(MATES.map(([name])=>[name,posted(places.people.find(p=>p.chapter===3 && p.name===name),new Set(['depot_plan','key_again','depot_go','box_shaken','tape_on','guard_saw']))]));
const free = ({ x,z },r = 0.28) => { const [a,b] = pushOut(solids,x,z,r); return Math.hypot(a-x,b-z)<1e-6; };

// Whoever catches `share` of the notes, with a bag so `heavy`.
function flee(share,heavy = 0,jumps = true) {
  const all = new Map(MATES.map(([name],i)=>[String(i),{ here:true,person:seats.get(name),solid:{ x:0,z:0,r:0.26 } }])), folk = { all,stand({ at,solid }) { Object.assign(solid,{ x:at.x,z:at.z }); } }; let away = null;
  const chase = createChase({ folk,scene:new THREE.Group(),solids:[...solids,...[...all.values()].map(o=>o.solid)],edges:YARD },ok=>{ away = ok; }), taps = createTaps(), pick = seeded(7), plans = new Map(), me = {}; chase.start(me,heavy);
  let seconds = 0, phase = 0.6, done = null, near = Infinity, far = 0;
  for (let t=0;t<60;t+=1/30) {
    if (chase.on && !chase.waiting) {
      seconds += 1/30; for (const n of taps.notes) if (!plans.has(n)) plans.set(n,pick()<share ? n.at+0.1*(2*pick()-1) : Infinity); for (const [n,at] of plans) if (!n.done && !n.off && taps.clock>=at) { plans.set(n,Infinity); taps.tap(n.leg,phase); }
      if (jumps && taps.water!==null && taps.water<0.1 && taps.high===null && taps.jump(phase)==='jump') done = puddleAhead(me,null,PUDDLES)?.puddle;
      const water = PUDDLES.find(p=>inPuddle(me,p)); if (water && water!==done && taps.high===null) { done = water; taps.stumble(); me.speed *= 0.5; }
      const { aim } = onward(me); stepWalker(me,1/30,{ aim:[0,1],yaw:Math.atan2(me.x-aim[0],me.z-aim[1]),pace:taps.pace,solids:[...solids,...[...all.values()].map(o=>o.solid)],yard:YARD }); phase = (phase+strideRate(me.speed)/30+taps.step(1/30,me.speed,puddleAhead(me,done,PUDDLES)?.left)+2)%2;
    }
    chase.step(1/30,me); for (const one of all.values()) { one.runs?.(1/30,me); folk.stand(one); if (chase.on && t>4) far = Math.max(far,Math.hypot(one.at.x-me.x,one.at.z-me.z)); } if (chase.on) near = Math.min(near,chase.gap);
  }
  return { away,seconds,near,far,all };
}
if (process.env.TABLE) for (const heavy of [0,0.5,1]) for (const share of [1,0.8,0.65,0.5,0.4,0.3,0.15,0]) { const r = flee(share,heavy,share>0.3); console.log(heavy,share,r.away,r.seconds.toFixed(1)+' s','nearest',r.near.toFixed(1),'mates',r.far.toFixed(1)); }

test('the way from the garage to the stop is free, and the guard stands on the short one',()=>{
  assert.ok(WHOLE>65 && WHOLE<100,`${WHOLE} m`); for (let i=1;i<WAY.length;i++) for (let k=0;k<=20;k++) { const [x,z] = [0,1].map(d=>WAY[i-1][d]+(WAY[i][d]-WAY[i-1][d])*k/20); assert.ok(free({ x,z },0.45),`something stands at ${x.toFixed(1)}, ${z.toFixed(1)}`); }
  const straight = ((OFF.z-FROM.z)/(OFF.x-FROM.x))*(GUARD.x-FROM.x)+FROM.z; assert.ok(Math.abs(straight-GUARD.z)<2.5 && Math.hypot(GUARD.x-FROM.x,GUARD.z-FROM.z)>7); for (const p of PUDDLES) assert.ok(Math.hypot(p.x-FROM.x,p.z-FROM.z)>8 && onward(p).left>6);
  for (const [name,at] of MATES) { const seat = seats.get(name); assert.ok(free(at) && free(seat) && Math.hypot(seat.x-WAY.at(-1)[0],seat.z-WAY.at(-1)[1])<4 && Math.hypot(seat.x-WAY.at(-1)[0],seat.z-WAY.at(-1)[1])>0.8,name); }
});
test('whoever catches half of the tins gets away, whoever only walks does not, and a full bag makes it harder',()=>{
  const all = flee(1), half = flee(0.5), none = flee(0,0,false), light = flee(0.65), full = flee(0.65,1); for (const r of [all,half,full]) assert.ok(r.away,`${r.seconds} s, ${r.near} m`);
  assert.equal(none.away,false); assert.ok(all.seconds>14 && all.seconds<30,`${all.seconds} s`); assert.ok(full.near<light.near);
  assert.ok(all.far<16,`the two are ${all.far} m away`); for (const { at,person,runs } of all.all.values()) assert.ok(!runs && Math.hypot(at.x-person.x,at.z-person.z)<0.4,`${person.name} is not at the stop`);
});
