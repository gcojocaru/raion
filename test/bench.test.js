import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { carriage, homes } from '../character/posture.js';
import { down, up } from '../character/recorded-sit.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { createBench,RISE } = await import('../bench.js'), { footprint } = await import('../world/props.js'), { BENCH,before,placeOn } = await import('../world/seats.js');

const bench = turn => footprint({ kind:'bench',x:0,z:0,turn })[0], yard = { left:-9,right:9,far:-9,near:9 };
// The page around a bench, for whoever stands at { x,z }. `home` is whether it stands in the flat, where one sees out of his own eyes.
function page(at,people = [],solids = [bench(0)],home = false) {
  const walker = { heading:0,speed:0,height:0,...at }, held = new Set(), folk = { all:new Map(people.map((p,i)=>[i,{ here:true,person:{ act:p.act },at:p }])),where:p=>p.at }; let yaw = 0, seconds = 0;
  const game = { walker,held,people:folk,edges:yard,solids,home,sound:{ sit() { game.thuds++; },rustle() {} },calm:{ matches:false },thuds:0,mode:'walk',talking:false,hero:{ motion:{ get seconds() { return seconds; } },value:{ height:176 } },down:0,get yaw() { return yaw; },get pitch() { return this.down; },face(y,p) { yaw = y; this.down = p; } };
  const it = createBench(game,()=>false); return { game,walker,held,bench:it,go(s,each) { for (let i=0;i<s*60;i++) { seconds += 1/60; const now = it.step(1/60); it.view(1/60); each?.(now); } } };
}

test('one sits down in front of a bench, where nobody sits yet',()=>{
  for (const turn of [0,0.5,Math.PI/2,Math.PI]) {
    const c = Math.cos(turn), n = Math.sin(turn), spot = (a,b) => ({ x:c*a+n*b,z:c*b-n*a }), solids = [bench(turn)], at = (a,b,taken = []) => { const s = placeOn(solids,spot(a,b),taken); return s && c*s.x-n*s.z; };
    assert.ok(Math.abs(at(0.2,0.8)-0.2)<1e-9); assert.ok(Math.abs(at(1.2,0.7)-0.62)<1e-9); assert.equal(at(0,-0.8),null); assert.equal(at(0,2.5),null);
    assert.ok(Math.abs(at(0.2,0.8,[spot(0.3,-0.07)])+0.4)<1e-9,'beside whoever sits there'); assert.equal(at(0,0.8,[spot(0,-0.07)]),null); assert.equal(at(0,0.8,[spot(-0.6,-0.07),spot(0.6,-0.07)]),null);
    const seat = placeOn(solids,spot(0,0.8),[]), stand = before(seat,0.5), away = n*stand.x+c*stand.z; assert.ok(Math.abs(away-0.43)<1e-9,'one stands before the bench, not behind it');
  }
  const here = page({ x:0,z:0.9 }); assert.equal(here.bench.offer.find().does,BENCH.does); assert.equal(page({ x:0,z:0.9 },[],[bench(0),{ x:0,z:0.45,r:0.26 }]).bench.offer.find(),null,'not through somebody');
});

test('he comes, sits, stays, and is let go in front of the bench',()=>{
  for (const from of [{ x:0,z:1.05 },{ x:1.3,z:0.6 },{ x:-0.5,z:0.7,heading:2 }]) {
    const { game,walker,held,bench:it,go } = page(from); let last = { ...walker }, seen = new Set(); assert.ok(it.offer.find()); it.offer.act();
    const smooth = now => { assert.ok(Math.hypot(walker.x-last.x,walker.z-last.z)<0.035,`a jump to ${walker.x},${walker.z}`); last = { ...walker }; if (now) { seen.add(typeof now.act==='string' ? now.act : now.act.rises ? 'up' : now.act.rest===undefined ? 'down' : 'rest'); assert.equal(walker.z<0.1 && !now.sits,false); } };
    go(9,smooth); assert.deepEqual([...seen],['free','down','rest']); assert.ok(Math.abs(walker.z+0.07)<1e-9 && Math.abs(Math.cos(walker.heading)+1)<1e-3,'with his back to its back'); assert.equal(game.thuds,1); assert.equal(it.rise.find(),RISE);
    held.add('KeyW'); go(4,smooth); assert.ok(!it.on && walker.z>0.57,`${walker.z}`); assert.ok(seen.has('up'));
  }
  // Whoever changes his mind on the way goes on, and whatever else begins finds him on his feet.
  const { walker,held,bench:it,go } = page({ x:0,z:1.05 }); it.offer.act(); go(0.2); held.add('KeyA'); go(0.1); assert.ok(!it.on); held.clear();
  it.offer.act(); go(8); it.stop(); assert.ok(!it.on && walker.z>0.57); it.offer.act(); go(8); walker.x += 5; go(0.1); assert.ok(!it.on && walker.x>4,'the story may take him elsewhere');
});

test('on the way down and up again nothing jumps, the feet stay on the ground and the legs keep their length',()=>{
  const world = (gait,moved) => ['left','right'].map(side=>[gait[side].foot.x,gait[side].z-moved]);
  for (const [clip,rises] of [[down,false],[up,true]]) for (const scale of [0.9,1,1.08]) {
    let last; for (let i=0;i<=240;i++) {
      const t = i/240, sit = rises ? 1-t : t, { gait,lean } = carriage({ phase:0,speed:0,seconds:7,act:{ sit,rises },sex:'male',feet:homes(7) },scale,1), moved = -(down.at('hips',0)-clip.at('hips',t))/scale;
      for (const [side,s] of [['left',-1],['right',1]]) { const leg = gait[side], x = gait.sway+s*0.09*Math.cos(gait.pelvis); assert.ok(Math.hypot(leg.y-leg.hipY,leg.z-leg.hipZ,leg.foot.x-x)<0.8901,`${side} at ${t}`); assert.ok(Math.abs(Math.hypot(leg.kneeY-leg.hipY,leg.kneeZ-leg.hipZ,leg.foot.knee-x)-0.445)<0.02,`${side} thigh at ${t}`); }
      const now = [gait.hip,lean,...world(gait,moved).flat()]; if (last) now.forEach((v,k)=>assert.ok(Math.abs(v-last[k])<0.03,`${k} at ${t}: ${v} after ${last[k]}`)); last = now;
      if (sit===1) assert.ok(Math.abs(gait.hip*scale-0.565)<0.01,`${gait.hip}`);
    }
  }
});

test('from standing over sitting to standing again the whole body goes on without a jump, whenever he is told to get up',()=>{
  const flat = now => { const c = carriage({ phase:0,speed:0,seconds:now.s,act:now.act,sex:'male',feet:homes(now.act.since ?? now.s) },1,1), arm = s => ['arm','armYaw','armSpread','elbow','kneeY','kneeZ'].map(k=>c.gait[s][k]), leg = c.gait.right.over; return { lean:c.lean,turn:c.turn,roll:c.roll,yaw:c.look[0],pitch:c.look[1],hip:c.gait.hip,...Object.assign({},arm('left')),...Object.fromEntries(arm('right').map((v,i)=>['r'+i,v])),part:leg?.part ?? 0,...Object.fromEntries((leg?.part>0.02 ? [...leg.knee,...leg.ankle,...leg.turn] : []).map((v,i)=>['leg'+i,v])) }; };
  for (const stays of [2,3.6,4.6,4.8,5,5.3,5.8,9]) {
    const { game,bench:it,go } = page({ x:0,z:0.6,heading:Math.PI }); it.offer.act(); let last, crossed = 0;
    const smooth = now => { if (!now) return; const f = flat({ s:game.hero.motion.seconds,act:now.act }); crossed = Math.max(crossed,f.part); for (const key in f) if (last && key in last) assert.ok(Math.abs(f[key]-last[key])<0.17,`${key} from ${last[key]} to ${f[key]} during ${JSON.stringify(now.act)}`); last = f; };
    go(stays,smooth); it.rise.act(); go(3.5,smooth); assert.ok(!it.on,'he is up again'); if (stays===2) assert.equal(crossed,0); if (stays===9) assert.ok(crossed>0.99,'one leg over the other');
  }
});
