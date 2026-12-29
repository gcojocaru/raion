import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import places from '../world/places.js';
import { DODGE, FOES, MOVES, NEAR, PARRY, RING, TRAIN, createFight, stepOf } from '../world/fight-plan.js';
import { BOX, STANCE } from '../character/recorded-box.js';

const mapOf = page => JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]), STILL = { x:0,z:0,guard:false };
// The same numbers every time, so that a fight can be played again.
const dice = seed => () => { seed = seed*1664525+1013904223>>>0; return seed/2**32; };
// The two face each other within reach, and the other one waits.
const near = (foe = FOES[0]) => { const f = createFight(foe,{ random:()=>0.99 }); f.you.z = 0.5; f.him.z = -0.5; return f; }, kinds = f => f.events.map(e=>e.kind);
const run = (f,seconds,want = STILL) => { for (let i=0;i<60*seconds && !f.over;i++) f.step(1/60,typeof want==='function' ? want(f) : want); };

test('the page of Subsol loads three.js as the game does, and the start screen leads to it',()=>{
  assert.deepEqual(mapOf('subsol.html'),mapOf('index.html')); assert.match(readFileSync('index.html','utf8'),/<button id="subsol">/); assert.match(readFileSync('main.js','utf8'),/location\.href = 'subsol\.html'/);
});
test('whoever fights or watches lives in the yard',()=>{
  const page = readFileSync('subsol-page.js','utf8'), names = [...page.match(/const NAMES = (.*)/)[1].matchAll(/\['([^'#]+)'/g),...page.match(/const WATCH = (.*)/)[1].matchAll(/\['([^']+)'/g)].map(m=>m[1]);
  assert.ok(names.length>=14); for (const name of names) assert.ok(places.people.some(p=>p.name===name && p.look),name);
});
test('nobody has a line twice',()=>{ const all = FOES.flatMap(f=>Object.values(f.lines).flat()); assert.equal(new Set(all).size,all.length); });
test('a punch hits, costs breath, and is stopped by the guard',()=>{
  const f = near(); assert.ok(f.punch(f.you,'quick')); run(f,0.3); assert.ok(kinds(f).includes('hit')); assert.equal(f.him.hp,FOES[0].hp-MOVES.jab.hurts); assert.ok(f.you.breath<1);
  const g = near(); g.punch(g.him,'cross',0.4); run(g,0.7,{ ...STILL,guard:true }); assert.ok(kinds(g).includes('block')); assert.ok(g.you.hp>g.you.most-3);
});
test('the guard at the last moment opens the other one',()=>{ const f = near(); f.punch(f.him,'cross',0.4); run(f,0.8,g=>({ ...STILL,guard:g.him.t>0.4+MOVES.cross.hit*0.6-PARRY/2 })); assert.ok(kinds(f).includes('parry')); assert.equal(f.you.hp,f.you.most); assert.ok(f.you.counter>0); });
test('whoever slips a punch is not hit and strikes back harder',()=>{
  const f = near(); f.punch(f.him,'hook',0.4); run(f,0.4); assert.ok(f.dodge(f.you,1,0)); run(f,DODGE.to); assert.ok(kinds(f).includes('slipped')); assert.equal(f.you.hp,f.you.most);
  while (f.you.does!=='free') run(f,1/60); Object.assign(f.him,{ x:0,z:-0.5 }); Object.assign(f.you,{ x:0,z:0.5,yaw:0 }); f.punch(f.you,'quick'); run(f,0.25); const hit = f.events.find(e=>e.kind==='hit' && e.who==='you'); assert.ok(hit.back && hit.hurts>MOVES.jab.hurts*1.5);
});
test('whoever lies on the floor gets up by pressing a key, and is counted out without it',()=>{
  const fallen = () => { const f = near(); f.you.hp = 1; f.punch(f.him,'cross',0.2); run(f,0.4); assert.equal(f.you.does,'down'); return f; };
  const f = fallen(); for (let i=0;i<12;i++) { f.press(); run(f,0.12); } assert.notEqual(f.you.does,'down'); assert.ok(f.you.hp>20);
  const g = fallen(); run(g,12); assert.equal(g.over,'lost');
});
test('every fight ends, nobody leaves the carpets or stands in the other one, and every number stays one',()=>{
  for (const foe of FOES) for (let seed=1;seed<=6;seed++) {
    const random = dice(seed*977), f = createFight(foe,{ random,trained:TRAIN.map(t=>t.id) });
    for (let i=0;i<60*240 && !f.over;i++) {
      if (f.you.does==='down') { if (i%9===0) f.press(); } else if (random()<0.08) f.punch(f.you,random()<0.75 ? 'quick' : 'hook'); else if (random()<0.02) f.dodge(f.you,random()<0.5 ? 1 : -1,0);
      f.step(1/60,{ x:0.3*Math.sin(i/90),z:1,guard:f.him.does==='punch' && seed%2===0 });
      for (const who of [f.you,f.him]) { assert.ok(Object.values(who).every(v=>typeof v!=='number' || Number.isFinite(v))); assert.ok(Math.hypot(who.x,who.z)<=RING+1e-9); assert.ok(who.breath>=0 && who.breath<=1); }
      if (f.you.does==='free' && f.him.does==='free') assert.ok(Math.hypot(f.you.x-f.him.x,f.you.z-f.him.z)>NEAR-0.12);
    }
    assert.ok(f.over,`${foe.id} ${seed}`);
  }
});
test('blind clicking is enough for the first one and not for the last one',()=>{
  const wins = (foe,n = 24) => { let won = 0; for (let s=1;s<=n;s++) { const random = dice(s*7919), f = createFight(foe,{ random,trained:FOES.slice(0,FOES.indexOf(foe)).map((_,i)=>TRAIN[i].id) }); for (let i=0;i<60*240 && !f.over;i++) { if (f.you.does==='down') { if (i%10===0) f.press(); } else if (i%9===0) f.punch(f.you,'quick'); f.step(1/60,{ x:0,z:1,guard:false }); } if (f.over==='won') won++; } return won/n; };
  assert.ok(wins(FOES[0])>0.8); assert.ok(wins(FOES[3])<0.4);
});
test('heavy punches alone beat the first one and nobody else, and mixed with quick ones they go on working',()=>{
  const wins = (foe,what,n = 24) => { let won = 0; for (let s=1;s<=n;s++) { const random = dice(s*7919), f = createFight(foe,{ random,trained:FOES.slice(0,FOES.indexOf(foe)).map((_,i)=>TRAIN[i].id) }); let last = 'hook'; for (let i=0;i<60*240 && !f.over;i++) { if (f.you.does==='down') { if (i%10===0) f.press(); } else if (i%9===0) { const next = what==='mixed' && last==='hook' ? 'quick' : 'hook'; if (f.punch(f.you,next)) last = next; } f.step(1/60,{ x:0,z:1,guard:false }); } if (f.over==='won') won++; } return won/n; };
  assert.ok(wins(FOES[0],'hook')>0.8); for (const foe of FOES.slice(1)) assert.ok(wins(foe,'hook')<0.25,foe.id); assert.ok(wins(FOES[2],'mixed')>0.5);
});
test('whoever expects a heavy one slips it, and a quick one makes him forget',()=>{
  const swing = quick => { const f = near(FOES[2]); for (let n=0;n<=FOES[2].reads;n++) { f.events.length = 0; Object.assign(f.you,{ x:0,z:0.5,does:'free',breath:1,counter:0 }); Object.assign(f.him,{ x:0,z:-0.5,does:'free',hp:130,open:0,cool:0,taken:0 }); if (quick && n===1) { f.punch(f.you,'quick'); run(f,0.6); Object.assign(f.you,{ x:0,z:0.5,does:'free',breath:1 }); Object.assign(f.him,{ x:0,z:-0.5,does:'free',open:0,cool:0,taken:0 }); f.events.length = 0; } f.punch(f.you,'hook'); run(f,0.55); } return f.events.some(e=>e.kind==='slipped' && e.who==='him'); };
  assert.ok(swing(false)); assert.ok(!swing(true));
});
test('the recordings run without a jump, and the fist arrives when the rules say so',()=>{
  const keys = ['turn','pelvis','lean','roll','tilt',...['left','right'].flatMap(s=>['arm','armYaw','armSpread'].map(k=>`${s} ${k}`)),'left elbow','right elbow','drop','ahead','sway'], per = (clip,step) => keys.map(k=>clip.at(k,step/clip.steps));
  const jump = (clip,from,to) => { let most = 0; for (let s=from;s<to;s++) { const a = per(clip,s), b = per(clip,s+1); most = Math.max(most,...a.map((v,i)=>Math.abs(v-b[i]))); } return most; };
  assert.ok(jump(STANCE,0,STANCE.steps)<0.35,'the stance'); for (const name in BOX) assert.ok(jump(BOX[name],1,BOX[name].steps-2)<0.65,name);
  for (const [name,move] of [['jab',MOVES.jab],['cross',MOVES.cross],['heavy',MOVES.hook],['swing',MOVES.hook]]) for (const wind of [move.wind,0.6]) { const clip = BOX[name], at = t => stepOf(clip,{ t,wind,move }); assert.ok(Math.abs(at(wind)-clip.go)<1e-9 && Math.abs(at(wind+move.hit)-clip.hit)<1e-9); assert.ok(clip.fist[2]>0.5); let last = 0; for (let t=0;t<2;t+=0.02) { assert.ok(at(t)>=last && at(t)<=clip.steps-2); last = at(t); } }
});
