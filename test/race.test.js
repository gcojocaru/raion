import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { stepWalker, headFor, WALK, JOG } from '../walk.js';
import { DIRECT, ROUND, DOOR, FROM, RUNNERS, THROW, PUDDLES, inPuddle, puddleAhead, firm, onward, sill, far, atDoorstep, tinOf } from '../world/race-plan.js';
import places from '../world/places.js';
import { createTaps, offBeat, TOP, HIT } from '../tap.js';
import { seeded } from '../world/geom.js';
import { strideRate } from '../character/cadence.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const THREE = await import('three'), { createRace } = await import('../world/race.js'), { footprint } = await import('../world/props.js'), { ACTS } = await import('../character/acts.js');


const open = { left:-99,right:99,far:-99,near:99 }, mud = { ...open,muddy:()=>true };
// The ground as district.js paints it, without its paths: the drive, the road down and the slabs before the shop.
const plan = (x,z) => [+(Math.abs(z+14.5)<2.7 || Math.abs(x-29.5)<2.7 && z>-14),0,+(x>33.4 && x<38.8 && z>4.5 && z<29.5)], soft = (x,z) => firm(plan(x,z))<0.5;
const go = (who,seconds,yaw,yard,jog = true,aim = [0,1]) => { for (let t=0;t<seconds;t+=1/60) stepWalker(who,1/60,{ aim,yaw,jog,solids:[],yard }); return who; };
const fresh = () => ({ x:0,z:0,heading:0,speed:0 });

test('whoever runs in mud is slower, and later to start, to turn and to stop, and whoever walks is not',()=>{
  const dry = go(fresh(),2,0,open), wet = go(fresh(),2,0,mud); assert.ok(wet.z>0.7*dry.z && wet.z<-0.5,`${wet.z} against ${dry.z}`); assert.ok(go(fresh(),9,0,mud).speed<0.9*JOG);
  // A quarter turn to the right at full speed: on dry ground at once, in mud first some way ahead.
  const [a,b] = [open,mud].map(yard=>{ const who = go(fresh(),12,0,yard), z = who.z; go(who,2,-Math.PI/2,yard); return z-who.z; }); assert.ok(a<1 && b>2,`${a}, ${b}`);
  const who = go(fresh(),12,0,mud), z = who.z; go(who,8,0,mud,false,[0,0]); assert.ok(z-who.z>1 && who.speed===0 && Math.hypot(...who.slide)<0.01,'slides on, and stops in the end');
  assert.ok(Math.abs(go(fresh(),3,0,mud,false).z-go(fresh(),3,0,open,false).z)<0.3);
});

test('on firm ground the body follows the legs again, and a wall stops who slides into it',()=>{
  const half = { ...open,muddy:(x,z)=>z>-20 }, who = go(fresh(),14,0,half); assert.equal(who.slide,undefined); assert.ok(Math.abs(who.speed-JOG)<0.05);
  const wall = { x:0,z:-15,w:40,d:2,turn:0 }, hit = fresh(); for (let i=0;i<900;i++) stepWalker(hit,1/60,{ aim:[0,1],yaw:0,jog:true,solids:[wall],yard:mud });
  assert.ok(Math.abs(hit.z+13.72)<0.02 && hit.speed<WALK && Math.hypot(...hit.slide)<0.1);
});

test('the way round is firm nearly all the way, and longer than the one through the mud',()=>{
  let long = 0, wet = 0; for (let i=2;i<ROUND.length;i++) for (let k=0,n=40;k<n;k++) { const [a,b] = [ROUND[i-1],ROUND[i]], step = Math.hypot(b[0]-a[0],b[1]-a[1])/n; long += step; if (soft(...a.map((v,d)=>v+(b[d]-v)*k/n))) wet += step; }
  assert.ok(long>1.2*far(FROM) && wet<3,`${long} m, ${wet} of them in mud`); assert.ok(soft(FROM.x,FROM.z) && soft(0,4) && atDoorstep(DOOR)); assert.ok(sill(DOOR.x,DOOR.z)>0.1 && !sill(30,20));
});

test('puddles lie across both ways, not where somebody starts, stops to talk or arrives, and the straight way has more of them',()=>{
  const on = way => { const all = new Set(); for (let i=1;i<way.length;i++) for (let k=0;k<200;k++) { const [x,z] = [0,1].map(d=>way[i-1][d]+(way[i][d]-way[i-1][d])*k/200), p = PUDDLES.find(p=>inPuddle({ x,z },p)); if (p) all.add(p); } return all.size; };
  assert.ok(on(DIRECT)>on(ROUND) && on(ROUND)>1); for (const p of PUDDLES) assert.ok(far(p)>8 && Math.hypot(p.x-FROM.x,p.z-FROM.z)>15);
});

test('whoever only runs is led to the door, along the way they are on',()=>{
  for (const [x,z,firmly] of [[FROM.x,FROM.z,false],[-24,-13,true],[0,30,false]]) {
    const who = { x,z,heading:0,speed:0 }; let hard = 0, all = 0, before = Infinity;
    for (let t=0;t<60 && !atDoorstep(who);t+=1/30) { const { aim,left } = onward(who); assert.ok(left<before+0.5,`${left} m after ${before}`); before = left; stepWalker(who,1/30,{ aim:[0,1],yaw:Math.atan2(who.x-aim[0],who.z-aim[1]),jog:true,solids:[],yard:open }); all++; hard += !soft(who.x,who.z); }
    assert.ok(atDoorstep(who),`from ${x}, ${z} only to ${who.x}, ${who.z}`); if (z<0) assert.equal(hard/all>0.85,firmly,`${hard/all} on firm ground`);
  }
});

test('the first after the bag gets the tin, and otherwise Vitalik does',()=>{
  assert.deepEqual([['bag','me'],['bag','Vitalik','me'],['bag','Bădia Vasile','me']].map(tinOf),['tin','tin_lost','tin_lost']);
  for (const id of ['tin','tin_lost']) assert.equal(places.flags.find(f=>f.id===id)?.chapter,2);
});

// Somebody who hits `share` of the notes, up to `off` seconds beside them, and jumps every puddle or none.
function player(taps,{ share = 1,off = 0,jumps = true } = {},pick = seeded(7)) {
  const plans = new Map(); let both = null;
  return phase=>{
    const did = []; for (const n of taps.notes) if (!plans.has(n)) plans.set(n,pick()<share ? n.at+off*(2*pick()-1) : Infinity);
    for (const [n,at] of plans) if (!n.done && !n.off && taps.clock>=at) { plans.set(n,Infinity); did.push(taps.tap(n.leg,phase)); }
    if (jumps && taps.water!==null && taps.water<0.1 && taps.high===null) did.push(taps.jump(phase));
    return did;
  };
}
// The legs of whoever plays so for `seconds` on open ground, or who hammers both keys every `beat` seconds.
function tapping(seconds,how,beat) {
  const taps = createTaps(), play = player(taps,how), did = []; let phase = 0.6, speed = 0, way = 0, wait = 0, leg = 0;
  for (let t=0;t<seconds;t+=1/60) {
    if (!beat) did.push(...play(phase)); else if ((wait -= 1/60)<=0) { did.push(taps.tap(leg,phase)); leg = 1-leg; wait += beat; }
    speed += (taps.pace-speed)*(1-Math.exp(-0.1)); way += speed/60; const own = strideRate(speed)/60, shift = taps.step(1/60,speed); assert.ok(Math.abs(shift)<0.31*Math.max(own,strideRate(1)/60),'the legs meet the finger without a jump'); phase = (phase+own+shift+2)%2;
  }
  return { mean:way/seconds,did,taps };
}

test('the more notes one hits the faster one runs, and hammering the keys does not help',()=>{
  assert.deepEqual([offBeat(0,1),offBeat(1,0.5),offBeat(1,1.5)],[0,0,0]); assert.ok(offBeat(0,0.9)<0 && offBeat(0,1.1)>0);
  const [all,most,half,none] = [1,0.8,0.5,0].map(share=>tapping(30,{ share,off:0.12 })); assert.ok(!all.did.includes('slip') && all.taps.wind && all.taps.pace>TOP && all.taps.grip>0.8);
  assert.ok(all.mean>most.mean+0.4 && most.mean>half.mean+0.4 && half.mean>none.mean+0.4 && none.mean>=1.6,[all,most,half,none].map(r=>r.mean.toFixed(2)).join());
  for (const beat of [0.06,0.1,0.15]) { const mad = tapping(30,{},beat); assert.ok(mad.mean<half.mean,`every ${beat} s: ${mad.mean}`); }
});

test('a tap counts for a note of its own key, once, and the wrong key or thin air is a slip',()=>{
  const taps = createTaps(), until = at => { while (taps.clock<at-1e-6) taps.step(1/240,4); }; taps.step(1/240,4); const [a,d] = taps.notes;
  assert.deepEqual([a.leg,d.leg],[0,1]); assert.ok(taps.notes.every((n,i,all)=>!i || n.at-all[i-1].at>2*HIT)); until(a.at-0.1); assert.equal(taps.tap(0,0),'good'); assert.equal(taps.tap(0,0),'slip');
  until(d.at); const was = taps.pace; assert.equal(taps.tap(0,0),'slip'); assert.ok(taps.pace<was && !d.done); assert.equal(taps.tap(1,0),'just','the right key still catches it'); const e = taps.notes.find(n=>n.at>d.at); until(e.at); assert.equal(taps.tap(e.leg,0),'just'); assert.equal(taps.jump(0),'slip','no puddle there'); assert.equal(taps.high,null);
});

test('the space bar jumps over a puddle, a little early or late, and nothing else has to be hit meanwhile',()=>{
  for (const from of [0,0.13,0.37,0.5,0.88]) for (const early of [0.05,0,-0.05]) {
    const taps = createTaps(), p = PUDDLES[0], v = 4.2, at = { x:p.x+Math.sin(p.heading)*12,z:p.z+Math.cos(p.heading)*12,heading:p.heading,speed:v }; let phase = from, high = 0, wet = false, over = false, jumped = null;
    for (let t=0;t<3.4;t+=1/60) {
      const next = puddleAhead(at,jumped); if (taps.water!==null && taps.water<=early && !jumped) { assert.equal(taps.jump(phase),'jump'); jumped = p; assert.equal(taps.jump(phase),null); assert.equal(taps.tap(0,phase),null); }
      const before = phase; phase += strideRate(v)/60+taps.step(1/60,v,next?.left); assert.ok(phase>=before-1e-6 && phase-before<0.12,`the legs jump ${phase-before}`); if (taps.high!==null) { high = Math.max(high,taps.high); assert.ok(!taps.notes.some(n=>!n.done && !n.off && Math.abs(n.at-taps.clock)<0.02)); }
      at.x -= Math.sin(p.heading)*v/60; at.z -= Math.cos(p.heading)*v/60; if (inPuddle(at,p)) { over = true; wet ||= taps.high===null; }
    }
    assert.ok(jumped && high>0.4 && over && !wet && !inPuddle(at,p),`from ${from}, ${early} s before`);
  }
});

// Everybody runs, among the trees of the way and the props. The player goes by `points`, or stands for `late` seconds first.
function race(points,how = {},late = 0) {
  const trees = [[-23,-9.4,0.38],[-12.5,-9,0.44],[20,3,0.24],[13.5,8,0.23],[15.2,10.4,0.2],[12.4,11.2,0.21],[-3.5,-8.6,0.24],[8.5,-8.4,0.22],[35.5,1.5,0.26]].map(([x,z,r])=>({ x,z,r }));
  const solids = [...trees,...places.props.flatMap(footprint),{ x:44,z:17,w:23,d:10,turn:-Math.PI/2,tall:true }], yard = { left:-49,right:55,far:-23.6,near:45,muddy:soft };
  const all = new Map(RUNNERS.map(({ name },i)=>{ const root = new THREE.Group(), rightHand = new THREE.Group(); rightHand.position.y = 1; root.add(rightHand); return [String(i),{ here:true,person:{ id:String(i),name,act:'stand' },character:{ root,anchors:{ rightHand } },solid:{ x:0,z:0,r:0.26 } }]; }));
  const folk = { all,stand({ character:{ root },at,solid }) { root.position.set(at.x,at.height,at.z); root.updateMatrixWorld(true); Object.assign(solid,{ x:at.x,z:at.z }); } }, scene = new THREE.Scene(); for (const one of all.values()) { scene.add(one.character.root); solids.push(one.solid); }
  let result = null, seconds = 0, i = 0, high = 0; const acts = new Map(), me = { x:0,z:0,heading:0,speed:0 }, taps = createTaps(), play = player(taps,how); let phase = 0.6, done = null;
  const it = createRace({ scene,folk,solids,yard,sound:{ hinge() {},beat() {} },done:order=>{ result = { order,seconds }; } }); assert.ok(it.ready); it.start(me); assert.ok(it.waiting && it.on);
  for (let t=0;t<90;t+=1/30) {
    if (!it.waiting) { seconds += 1/30; if (seconds>late && !result) { const [x,z] = points[i]; if (Math.hypot(x-me.x,z-me.z)<1.3 && i<points.length-1) i++; if (play(phase).includes('jump')) done = puddleAhead(me)?.puddle; const water = PUDDLES.find(p=>inPuddle(me,p)); if (water && water!==done && taps.high===null) { done = water; taps.stumble(); me.speed *= 0.5; } me.grip = taps.grip;
      stepWalker(me,1/30,{ aim:[0,1],yaw:Math.atan2(me.x-x,me.z-z),pace:taps.pace,solids,yard }); phase = (phase+strideRate(me.speed)/30+taps.step(1/30,me.speed,puddleAhead(me,done)?.left)+2)%2; } }
    it.step(1/30,me); for (const one of all.values()) { one.runs(1/30,me); if (one.at?.speed>3.5 && it.on) assert.ok(one.person.act==='stand' || typeof one.person.act==='object',`${one.person.name} runs with ${one.person.act}`); folk.stand(one); if (typeof one.person.act==='string') acts.set(one.person.name,[...new Set([...acts.get(one.person.name) ?? [],one.person.act])]); }
    high = Math.max(high,scene.children.find(o=>o.name==='bag')?.position.y ?? 0);
  }
  const people = Object.fromEntries([...all.values()].map(o=>[o.person.name,o])), order = [...it.order]; it.stop(); return { ...result,all:order,people,acts,high,it };
}
const AROUND = ROUND.slice(1);

if (process.env.TABLE) for (const jumps of [true,false]) for (const share of [1,0.9,0.8,0.7,0.6,0.5,0.4,0.2]) { const r = race(DIRECT.slice(1),{ share,off:0.12,jumps }); console.log(jumps,share,r.seconds.toFixed(1),r.order.join()); }
test('the race takes about twenty seconds, through the mud is quicker than round it, and both can win',()=>{
  const direct = race(DIRECT.slice(1)), round = race(AROUND);
  for (const run of [direct,round]) { assert.deepEqual(run.order,['bag','me']); assert.ok(run.seconds>16 && run.seconds<27,`${run.seconds} s`); }
  assert.ok(direct.seconds<round.seconds-1,`${direct.seconds} against ${round.seconds}`);
  // Two notes in three are enough, one in three is not.
  const [some,few] = [0.67,0.33].map(share=>race(DIRECT.slice(1),{ share,off:0.12,jumps:share>0.5 })); assert.equal(tinOf(some.order),'tin',`${some.seconds} s`); assert.equal(tinOf(few.order),'tin_lost',`${few.seconds} s`);
});

test('every neighbour runs in their own way, and whoever comes late finds the bag first and the tin gone',()=>{
  const { order,all,people,acts,high,it } = race(DIRECT.slice(1),{},30);
  assert.equal(order[0],'bag'); assert.ok(order.indexOf('Vitalik')>0 && order.indexOf('Vitalik')<order.indexOf('me')); assert.equal(tinOf(order),'tin_lost');
  assert.ok(all.indexOf('Vitalik')<all.indexOf('Bădia Vasile') && all.includes('Tanti Valentina') && !all.includes('Marcel') && !all.includes('Sandu'),all.join());
  assert.ok(acts.get('Vitalik').includes('talk') && acts.get('Marcel').includes('point') && far(people.Marcel.at)>10); assert.ok(high>5,'over everybody’s heads');
  // Given back to folk.js as they were.
  for (const one of Object.values(people)) assert.ok(!one.runs && one.person.act==='stand' && one.at.leg!==undefined); assert.ok(!it.on && !it.waiting && !it.order.length);
});

test('the bag is quicker than anybody can run, and what they do exists',()=>{
  assert.ok(THROW.arm+THROW.fly<(THROW.near-1.5)/Math.max(TOP,...RUNNERS.map(r=>r.pace ?? 0)));
  for (const { name,act,legs = [] } of RUNNERS) { assert.ok(places.people.some(p=>p.name===name),name); for (const a of [act,...legs.map(l=>l.act)]) assert.ok(ACTS[a],a); }
});
