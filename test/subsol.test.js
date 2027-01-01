import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import places from '../world/places.js';
import { BOXERS, WATCH } from '../world/fight-folk.js';
import { DODGE, FOES, MOVES, NEAR, PARRY, MOST, RAIONS, RING, STATS, WORN, contactAt, createFight, foeLevels, levelsOf, priceOf, stepOf } from '../world/fight-plan.js';
import { adviceOf, bestOf, earned, keep, marksOf, newNotes, note, prizeOf, readBest, secondsOf, times } from '../world/fight-notes.js';
import { LESSONS, STILL, WAITS, createLessons, readLearned } from '../world/fight-lessons.js';
import { BOX, FALL, GUARD, HELD, RISE, STANCE, STANDS } from '../character/recorded-box.js';

const mapOf = page => JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]), IDLE = { x:0,z:0,guard:false };
// The same numbers every time, so that a fight can be played again.
const dice = seed => () => { seed = seed*1664525+1013904223>>>0; return seed/2**32; };
// The two face each other within reach, and the other one waits.
const near = (foe = FOES[0]) => { const f = createFight(foe,{ random:()=>0.99 }); f.you.z = 0.5; f.him.z = -0.5; return f; }, kinds = f => f.events.map(e=>e.kind);
const run = (f,seconds,want = IDLE) => { for (let i=0;i<60*seconds && !f.over;i++) f.step(1/60,typeof want==='function' ? want(f) : want); };

// What somebody has who takes the free level after every fight, one stat after the other.
const weeks = n => Array.from({ length:n },(_,i)=>['chin','fists','breath','hands','feet'][i%5]);
test('the page of Subsol loads three.js as the game does, and the start screen leads to it',()=>{
  assert.deepEqual(mapOf('subsol.html'),mapOf('index.html')); assert.match(readFileSync('index.html','utf8'),/<button id="subsol">/); assert.match(readFileSync('main.js','utf8'),/location\.href = 'subsol\.html'/);
});
test('whoever fights has a face, and whoever comes from the yard lives there',()=>{
  for (const { id } of FOES) assert.ok(BOXERS[id]?.look && /^#[0-9a-f]{6}$/.test(BOXERS[id].gloves),id); assert.deepEqual(Object.keys(BOXERS),FOES.map(f=>f.id));
  for (const { id } of RAIONS) { assert.equal(WATCH[id].length,10); for (const one of WATCH[id]) assert.ok(one.look && one.act,`${id} ${one.name}`); assert.equal(WATCH[id][0].name,'Marcel'); }
  for (const { name } of [...Object.values(BOXERS),...Object.values(WATCH).flat()]) if (name) assert.ok(places.people.some(p=>p.name===name && p.look),name);
  // Nobody who is new has the name of somebody one knows from elsewhere.
  for (const foe of FOES.filter(f=>f.raion!=='subsol')) assert.ok(!places.people.some(p=>p.name===foe.name.split(' ')[0]),foe.name);
});
test('one raion comes after the other, and an old save goes on where it was',()=>{
  const order = FOES.map(f=>RAIONS.findIndex(r=>r.id===f.raion)); assert.ok(order.every((n,i)=>n>=0 && (!i || n===order[i-1] || n===order[i-1]+1))); assert.equal(new Set(order).size,RAIONS.length);
  assert.deepEqual(FOES.slice(0,4).map(f=>f.id),['vadic','vitalik','sandu','jora']); assert.equal(FOES[4].raion,'macara');
});
test('nobody has a line twice',()=>{ const all = [...FOES.flatMap(f=>[f.hint,...Object.values(f.lines).flat()]),...RAIONS.flatMap(r=>r.intro)]; assert.equal(new Set(all).size,all.length); });
test('a punch hits, costs breath, and is stopped by the guard',()=>{
  const f = near(); assert.ok(f.punch(f.you,'quick')); run(f,0.3); assert.ok(kinds(f).includes('hit')); assert.equal(f.him.hp,FOES[0].hp-MOVES.jab.hurts); assert.ok(f.you.breath<1);
  const g = near(); g.punch(g.him,'cross',0.4); run(g,0.7,{ ...IDLE,guard:true }); assert.ok(kinds(g).includes('block')); assert.ok(g.you.hp>g.you.most-3);
});
test('the guard at the last moment opens the other one',()=>{ const f = near(); f.punch(f.him,'cross',0.4); run(f,0.8,g=>({ ...IDLE,guard:g.him.t>0.4+MOVES.cross.hit*0.6-PARRY/2 })); assert.ok(kinds(f).includes('parry')); assert.equal(f.you.hp,f.you.most); assert.ok(f.you.counter>0); });
test('whoever slips a punch is not hit and strikes back harder',()=>{
  const f = near(); f.punch(f.him,'hook',0.4); run(f,0.4); assert.ok(f.dodge(f.you,1,0)); run(f,DODGE.to); assert.ok(kinds(f).includes('slipped')); assert.equal(f.you.hp,f.you.most);
  while (f.you.does!=='free') run(f,1/60); Object.assign(f.him,{ x:0,z:-0.5 }); Object.assign(f.you,{ x:0,z:0.5,yaw:0 }); f.punch(f.you,'quick'); run(f,0.25); const hit = f.events.find(e=>e.kind==='hit' && e.who==='you'); assert.ok(hit.back && hit.hurts>MOVES.jab.hurts*1.5);
});
test('the heavy one after a slip or a parry comes from below, sooner than a hook, and only that one',()=>{
  const now = more => { const f = near(); Object.assign(f.you,more); f.punch(f.you,'hook'); return f; }, back = now({ counter:0.8 }), plain = now({}); assert.equal(plain.you.name,'hook'); assert.equal(back.you.name,'upper'); assert.ok(back.you.wind<plain.you.wind);
  run(back,0.5); const hit = back.events.find(e=>e.kind==='hit'); assert.ok(hit.back && hit.rises && hit.hurts>MOVES.hook.hurts); back.events.length = 0; while (back.you.does!=='free') run(back,1/60); back.punch(back.you,'hook'); assert.equal(back.you.name,'hook');
  // Quick ones and those to the body stay what they are.
  for (const [kind,name] of [['quick','jab'],['dig','dig'],['rib','rib']]) { const f = near(); f.you.counter = 0.8; f.punch(f.you,kind); assert.equal(f.you.name,name); }
  for (const foe of FOES) for (const list of foe.likes) for (const name of list) assert.ok(MOVES[name],`${foe.id} ${name}`);
});
test('whoever punches from too far away is short by as much, and whoever hits is not',()=>{
  const f = near(); Object.assign(f.you,{ z:1.2 }); Object.assign(f.him,{ z:-1.2 }); f.punch(f.you,'quick'); run(f,0.3); assert.ok(kinds(f).includes('miss') && f.you.short>0.1);
  const g = near(); g.punch(g.you,'quick'); while (!g.you.landed) run(g,1/60); assert.ok(kinds(g).includes('hit')); assert.equal(g.you.short,0);
});
test('whoever lies on the floor gets up by pressing a key, and is counted out without it',()=>{
  const fallen = () => { const f = near(); f.you.hp = 1; f.punch(f.him,'cross',0.2); run(f,0.4); assert.equal(f.you.does,'down'); return f; };
  const f = fallen(); for (let i=0;i<12;i++) { f.press(); run(f,0.12); } assert.notEqual(f.you.does,'down'); assert.ok(f.you.hp>20);
  const g = fallen(); run(g,12); assert.equal(g.over,'lost');
});
test('every fight ends, nobody leaves the carpets or stands in the other one, and every number stays one',()=>{
  for (const foe of FOES) for (let seed=1;seed<=4;seed++) {
    const random = dice(seed*977), f = createFight(foe,{ random,trained:STATS.map(t=>t.id) });
    for (let i=0;i<60*240 && !f.over;i++) {
      if (f.you.does==='down') { if (i%9===0) f.press(); } else if (random()<0.08) f.punch(f.you,random()<0.75 ? 'quick' : random()<0.5 ? 'hook' : random()<0.5 ? 'dig' : 'rib'); else if (random()<0.02) f.dodge(f.you,random()<0.5 ? 1 : -1,0);
      f.step(1/60,{ x:0.3*Math.sin(i/90),z:1,guard:f.him.does==='punch' && seed%2===0 });
      for (const who of [f.you,f.him]) { assert.ok(Object.values(who).every(v=>typeof v!=='number' || Number.isFinite(v))); assert.ok(Math.hypot(who.x,who.z)<=RING+1e-9); assert.ok(who.breath>=0 && who.breath<=1); }
      if (f.you.does==='free' && f.him.does==='free') assert.ok(Math.hypot(f.you.x-f.him.x,f.you.z-f.him.z)>NEAR-0.12);
    }
    assert.ok(f.over,`${foe.id} ${seed}`);
  }
});
test('a punch to the body gets under the gloves and takes the breath, and whoever throws it is open',()=>{
  const f = near(); Object.assign(f.you,{ guard:true }); f.punch(f.him,'dig',0.3); run(f,0.5,{ ...IDLE,guard:true }); assert.ok(kinds(f).includes('under') && kinds(f).includes('hit')); assert.ok(f.you.breath<0.9 && f.you.does!=='punch');
  const g = near(); g.punch(g.you,'rib'); run(g,0.6); assert.ok(g.him.breath<0.75); assert.equal(g.him.hp,FOES[0].hp-MOVES.rib.hurts); assert.ok(MOVES.rib.hurts<MOVES.hook.hurts && MOVES.dig.hurts<MOVES.jab.hurts);
  // Gloves before the belly stop it, and leave the head open.
  const h = near(); h.punch(h.him,'dig',0.3); run(h,0.5,{ ...IDLE,guard:true,low:true }); assert.ok(kinds(h).includes('block')); const k = near(); k.punch(k.him,'jab',0.3); run(k,0.5,{ ...IDLE,guard:true,low:true }); assert.ok(kinds(k).includes('under'));
  const o = near(); o.punch(o.him,'rib',0.5); run(o,0.1); o.punch(o.you,'quick'); run(o,0.25); assert.ok(o.events.find(e=>e.kind==='hit').hurts>MOVES.jab.hurts);
});
test('whoever punches until nothing is left stands there and gasps',()=>{
  const f = near(); for (let i=0;i<60*6 && !f.you.spent;i++) { Object.assign(f.him,{ does:'free',hp:130 }); f.punch(f.you,'quick'); run(f,1/60); } assert.ok(f.you.spent>1); assert.ok(!f.punch(f.you,'quick'));
});
test('whoever boxes gets tired, a heavy one costs more, a blow takes it out of whoever gets it, and Suflu helps',()=>{
  const after = (name,trained = []) => { const f = createFight(FOES[0],{ random:()=>0.99,trained }); f.you.z = 0.5; f.him.z = -0.5; f.punch(f.you,name); run(f,0.9); return f; };
  assert.ok(after('jab').you.worn>0); assert.ok(after('hook').you.worn>after('jab').you.worn); assert.ok(after('jab').him.worn>0); assert.ok(after('dig').him.worn>after('jab').him.worn);
  assert.ok(after('jab',['breath','breath']).you.worn<after('jab').you.worn);
  const f = after('hook'), was = f.you.worn; f.him.z = -2; f.him.does = 'free'; run(f,1.5); assert.ok(f.you.worn>=was,'nobody is fresh again before the fight is over');
});
test('whoever is all in has less breath, is slower on his feet and with his hands, and sees less',()=>{
  const pair = [0,1].map(worn=>{ const f = near(); Object.assign(f.you,{ worn,z:2,breath:0.5 }); f.him.z = -2; f.him.pace = 0; run(f,2.5); const breath = f.you.breath, z = f.you.z; run(f,0.5,{ x:0,z:1,guard:false }); const went = Math.abs(f.you.z-z); f.you.does = 'free'; f.punch(f.you,'jab'); return { breath,went,wind:f.you.wind }; }), [fresh,done] = pair;
  assert.equal(fresh.breath,1); assert.ok(Math.abs(done.breath-(1-WORN.breath))<1e-9); assert.ok(done.went<0.8*fresh.went); assert.ok(done.wind>1.1*fresh.wind);
  const blocks = worn => { let n = 0; for (let s=1;s<=300;s++) { const f = createFight(FOES[5],{ random:dice(s*7919) }); f.you.z = 0.5; f.him.z = -0.5; f.him.worn = worn; f.punch(f.you,'cross'); run(f,0.5); n += kinds(f).includes('parry'); } return n; }; assert.ok(blocks(0)>30 && blocks(1)<0.85*blocks(0));
});
test('one combination does not beat everybody, and neither does the body alone',()=>{
  const wins = (foe,does,n = 16) => { let won = 0; for (let s=1;s<=n;s++) { const random = dice(s*7919), f = createFight(foe,{ random,trained:weeks(FOES.indexOf(foe)) }); for (let i=0;i<60*240 && !f.over;i++) { if (f.you.does==='down') { if (i%10===0) f.press(); } else if (i%8===0) f.punch(f.you,does(f)); f.step(1/60,{ x:0,z:1,guard:false }); } if (f.over==='won') won++; } return won/n; };
  const last = FOES.at(-1); assert.ok(wins(last,f=>f.you.combo>=2 && f.you.since<0.6 ? 'hook' : 'quick')<0.6); assert.ok(wins(last,()=>'dig')<0.25); assert.ok(wins(last,()=>'rib')<0.25); assert.ok(wins(last,()=>'quick')<0.35);
});
test('blind clicking is enough for the first one and not for the last one',()=>{
  const wins = (foe,n = 24) => { let won = 0; for (let s=1;s<=n;s++) { const random = dice(s*7919), f = createFight(foe,{ random,trained:weeks(FOES.indexOf(foe)) }); for (let i=0;i<60*240 && !f.over;i++) { if (f.you.does==='down') { if (i%10===0) f.press(); } else if (i%9===0) f.punch(f.you,'quick'); f.step(1/60,{ x:0,z:1,guard:false }); } if (f.over==='won') won++; } return won/n; };
  assert.ok(wins(FOES[0])>0.8); assert.ok(wins(FOES[3])<0.4);
});
test('heavy punches alone beat the first one and nobody else, and mixed with quick ones they go on working',()=>{
  const wins = (foe,what,n = 24) => { let won = 0; for (let s=1;s<=n;s++) { const random = dice(s*7919), f = createFight(foe,{ random,trained:weeks(FOES.indexOf(foe)) }); let last = 'hook'; for (let i=0;i<60*240 && !f.over;i++) { if (f.you.does==='down') { if (i%10===0) f.press(); } else if (i%9===0) { const next = what==='mixed' && last==='hook' ? 'quick' : 'hook'; if (f.punch(f.you,next)) last = next; } f.step(1/60,{ x:0,z:1,guard:false }); } if (f.over==='won') won++; } return won/n; };
  assert.ok(wins(FOES[0],'hook')>0.8); for (const foe of FOES.slice(1)) assert.ok(wins(foe,'hook')<0.25,foe.id); assert.ok(wins(FOES[2],'mixed')>0.5);
});
test('whoever expects a heavy one slips it, and a quick one makes him forget',()=>{
  const swing = quick => { const f = near(FOES[2]); for (let n=0;n<=FOES[2].reads;n++) { f.events.length = 0; Object.assign(f.you,{ x:0,z:0.5,does:'free',breath:1,counter:0 }); Object.assign(f.him,{ x:0,z:-0.5,does:'free',hp:130,open:0,cool:0,taken:0 }); if (quick && n===1) { f.punch(f.you,'quick'); run(f,0.6); Object.assign(f.you,{ x:0,z:0.5,does:'free',breath:1 }); Object.assign(f.him,{ x:0,z:-0.5,does:'free',open:0,cool:0,taken:0 }); f.events.length = 0; } f.punch(f.you,'hook'); run(f,0.55); } return f.events.some(e=>e.kind==='slipped' && e.who==='him'); };
  assert.ok(swing(false)); assert.ok(!swing(true));
});
test('the recordings run without a jump, and the fist arrives when the rules say so',()=>{
  const keys = ['turn','pelvis','lean','roll','tilt',...['left','right'].flatMap(s=>['arm','armYaw','armSpread'].map(k=>`${s} ${k}`)),'left elbow','right elbow','drop','ahead','sway'], per = (clip,step) => keys.map(k=>clip.at(k,step/clip.steps));
  const jump = (clip,from,to) => { let most = 0; for (let s=from;s<to;s++) { const a = per(clip,s), b = per(clip,s+1); most = Math.max(most,...a.map((v,i)=>Math.abs(v-b[i]))); } return most; };
  assert.ok(jump(STANCE,0,STANCE.steps)<0.35,'the stance'); assert.ok(jump(GUARD,0,GUARD.steps)<0.35,'the guard'); for (const name in BOX) assert.ok(jump(BOX[name],1,BOX[name].steps-2)<0.65,name);
  for (const [name,move] of [['jab',MOVES.jab],['cross',MOVES.cross],['heavy',MOVES.hook],['swing',MOVES.hook],['dig',MOVES.dig],['rib',MOVES.rib],['upper',MOVES.upper]]) for (const wind of [move.wind,0.6]) { const clip = BOX[name], at = t => stepOf(clip,{ t,wind,move }); const impact = contactAt({ wind,move }); assert.ok(Math.abs(at(impact-move.hit)-clip.go)<1e-9 && Math.abs(at(impact)-clip.hit)<1e-9); assert.ok(clip.fist[2]>0.4); let last = 0; for (let t=0;t<2;t+=0.02) { assert.ok(at(t)>=last && at(t)<=clip.steps-2); last = at(t); } }
});
test('everybody but the old trainer waits in his own way, over and over without a jump, and no two alike',()=>{
  assert.deepEqual(Object.keys(STANDS).sort(),FOES.map(f=>f.id).filter(id=>id!=='maestru').sort());
  const arms = ['left','right'].flatMap(s=>['arm','armYaw','armSpread','elbow'].map(k=>`${s} ${k}`)), all = ['turn','pelvis','lean','roll','tilt','left hand','right hand',...arms,'drop','ahead','sway'], mean = {};
  for (const [id,clip] of Object.entries(STANDS)) {
    for (const key of all) for (let n=0;n<clip.steps;n++) { const v = clip.at(key,n/clip.steps); assert.ok(Number.isFinite(v),`${id} ${key}`); assert.ok(Math.abs(v-clip.at(key,(n+1)%clip.steps/clip.steps))<0.8,`${id} ${key} ${n}`); }
    mean[id] = arms.map(key=>Array.from({ length:clip.steps },(_,n)=>clip.at(key,n/clip.steps)).reduce((a,b)=>a+b)/clip.steps);
  }
  for (const a in mean) for (const b in mean) if (a<b) assert.ok(Math.hypot(...mean[a].map((v,i)=>v-mean[b][i]))>0.4,`${a} ${b}`);
});
test('a fist is a fist: every finger but the thumb bends in at every joint, and the recordings turn the wrist without a jump',()=>{
  // The module of the model needs a browser, so the numbers are read from its text.
  const FIST = JSON.parse(readFileSync('character/human-model.js','utf8').match(/export const FIST = (.*);/)[1]); assert.equal(FIST.length,5); for (const digit of FIST) assert.equal(digit.length,3); for (const digit of FIST.slice(1)) for (const [bend] of digit) assert.ok(bend>0.8 && bend<1.8);
  for (const [name,clip] of [['the guard',GUARD],['swing',BOX.swing],['upper',BOX.upper]]) for (const side of ['left','right']) for (let n=0;n<clip.steps-1;n++) { const a = clip.at(`${side} hand`,n/clip.steps), b = clip.at(`${side} hand`,(n+1)/clip.steps); assert.ok(Number.isFinite(a) && Math.abs(a-b)<0.65,`${name} ${side} ${n}`); }
});
test('the damage frame shows the contact pose even on a slower screen',()=>{
  for (const hz of [30,60,120]) for (const name of ['jab','cross','hook','dig','rib','upper']) {
    const f = near(), clip = BOX[name==='hook' ? 'heavy' : name];
    f.punch(f.you,name);
    const impact = f.you.wind+MOVES[name].hit*0.6;
    while (f.you.t+1/hz<impact) f.step(1/hz,IDLE);
    assert.equal(f.him.hp,f.him.most);
    f.step(1/hz,IDLE);
    assert.ok(f.him.hp<f.him.most);
    assert.equal(stepOf(clip,f.you),clip.hit);
  }
});
test('he falls and gets up without a jump, and stands at the end where he stood',()=>{
  for (const [name,clip] of [['the fall',FALL],['the way up',RISE]]) for (let s=0;s<clip.steps-1;s++) {
    const q = n => ['qx','qy','qz','qw'].map(k=>clip.at(k,n/clip.steps)), a = q(s), b = q(s+1), dot = a.reduce((sum,v,i)=>sum+v*b[i],0)/Math.hypot(...a)/Math.hypot(...b); assert.ok(dot>0.97,`${name} ${s}`);
    for (const k of ['x','y','z']) assert.ok(Math.abs(clip.at(k,s/clip.steps)-clip.at(k,(s+1)/clip.steps))<0.12,`${name} ${k} ${s}`);
  }
  const end = k => RISE.at(k,(RISE.steps-1)/RISE.steps); assert.ok(Math.abs(end('x'))<0.03 && Math.abs(end('z'))<0.03 && end('y')>0.75); assert.ok(FALL.at('y',(FALL.steps-1)/FALL.steps)<0.2);
  for (const row of Object.values(HELD)) assert.equal(row.length,16);
});
test('everybody has the same five stats, and they get better from raion to raion',()=>{
  const sum = o => Object.values(o).reduce((a,b)=>a+b,0), all = FOES.map(foe=>foeLevels(foe));
  for (const [i,his] of all.entries()) { assert.deepEqual(Object.keys(his),STATS.map(s=>s.id)); for (const n of Object.values(his)) assert.ok(Number.isInteger(n) && n>=1 && n<=MOST,FOES[i].id); }
  const mean = id => { const his = all.filter((_,i)=>FOES[i].raion===id).map(sum); return sum(his)/his.length; }, by = RAIONS.map(r=>mean(r.id)); assert.deepEqual([...by].sort((a,b)=>a-b),by);
  assert.ok(sum(levelsOf([]))<=sum(all[0])+1); assert.equal(sum(all.at(-1)),Math.max(...all.map(sum)));
});
test('every level counts in the fight, and none goes past the last',()=>{
  const start = createFight(FOES[0]).you, all = STATS.flatMap(({ id })=>Array(20).fill(id)); assert.ok(Object.values(levelsOf(all)).every(n=>n===MOST)); assert.ok(priceOf(5)>priceOf(4));
  assert.deepEqual([start.hp,start.power,start.pace,start.stamina,start.tempo].map(v=>+v.toFixed(2)),[100,1,1.75,1,1]);
  const after = id => createFight(FOES[0],{ trained:[id] }).you; assert.ok(after('chin').hp>start.hp); assert.ok(after('fists').power>start.power); assert.ok(after('feet').pace>start.pace); assert.ok(after('breath').stamina>start.stamina);
  // Quick hands are there sooner.
  const lands = trained => { const f = createFight(FOES[0],{ trained,random:dice(5) }); Object.assign(f.you,{ x:0,z:0.45 }); Object.assign(f.him,{ x:0,z:-0.45 }); f.punch(f.you,'hook'); let n = 0; while (!f.you.landed && n<200) { f.step(1/120,{ x:0,z:0,guard:false }); n++; } return n; }; assert.ok(lands(Array(7).fill('hands'))<lands([]));
});
test('everybody has three marks to win, and the third is for what his hint teaches',()=>{
  for (const foe of FOES) { const marks = marksOf(foe); assert.equal(marks.length,3); assert.ok(marks.every(text=>text && !/undefined|NaN/.test(text)),foe.id); assert.deepEqual(earned(foe,newNotes(),false),[false,false,false]); }
  assert.equal(times(1),'o dată'); assert.equal(times(3),'de 3 ori'); assert.equal(times(20),'de 20 de ori'); assert.equal(secondsOf(41),'41 de secunde'); assert.equal(secondsOf(105),'105 secunde');
});
test('the notes count what really happened in a fight',()=>{
  const f = near(), notes = newNotes(); f.punch(f.you,'dig'); run(f,0.9); f.him.does = 'free'; f.you.z = 0.5; f.him.z = -0.5; f.punch(f.him,'hook',0.4); run(f,1); for (const e of f.events) note(notes,e);
  assert.equal(notes.thrown,1); assert.equal(notes.hits,1); assert.equal(notes.belly,1); assert.equal(notes.got.heavy.n,1); assert.ok(notes.got.heavy.hurts>0); assert.match(adviceOf(notes),/roșu/); assert.equal(adviceOf(newNotes()),'');
  notes.gasps = 3; assert.match(adviceOf(notes),/fără aer/);
});
test('a mark that is won stays, pays once, and only the best time counts',()=>{
  const best = {}, [vadic] = FOES, good = { ...newNotes(),slips:3 }, prize = prizeOf(vadic);
  const first = keep(best,0,vadic,{ ...good,falls:1 },50); assert.deepEqual(first.fresh,[true,false,true]); assert.equal(first.lei,prize); assert.ok(!first.quicker);
  const second = keep(best,1,vadic,newNotes(),40); assert.deepEqual(second.fresh,[false,true,false]); assert.equal(second.lei,prize); assert.ok(second.quicker); assert.deepEqual(best.vadic,{ marks:[1,1,1],time:40 });
  assert.equal(keep(best,1,vadic,good,60).lei,0); assert.equal(best.vadic.time,40);
  // A save from before the marks, and one with nonsense in it.
  assert.deepEqual(bestOf({},3,FOES[2]).marks,[1,0,0]); assert.deepEqual(bestOf({},3,FOES[3]).marks,[0,0,0]); assert.deepEqual(readBest({ vadic:{ marks:[1,0,5],time:'x' },jora:{ marks:3 },nobody:{} }),{ vadic:{ marks:[1,0,1],time:null } }); assert.deepEqual(readBest(undefined),{});
});
// Somebody who has never boxed and does only what he is told, `react` seconds after he sees it for the first time.
function novice(learned,k,seed,react) {
  const random = dice(seed), f = createFight(FOES[k],{ random,trained:weeks(k) }), lessons = createLessons(learned,k), seen = []; let id = null, since = 0, cool = 0, real = 0;
  while (!f.over && real<200) {
    const now = lessons.look(f); f.waits = now.waits; real += 1/60; cool -= 1/60; since = now.id===id ? since+1/60 : 0; id = now.id; if (id && !seen.includes(id)) seen.push(id);
    const want = { x:0,z:0,guard:false }, go = since>(learned[id] ? 0.35 : react); if (f.you.does==='down') { if (Math.round(real*60)%9===0) f.press(); }
    else if (go || !id) {
      if (id==='move' || !id || ['quick','heavy','belly','answer'].includes(id)) want.z = 1; if (id==='guard' || id==='parry') want.guard = true;
      if (cool<=0 && id!=='move' && id!=='breath' && (id || f.you.breath>0.3)) { cool = 0.35; if (id==='slip') f.dodge(f.you,1,0); else if (!want.guard) f.punch(f.you,id==='heavy' || id==='answer' ? 'hook' : id==='belly' ? 'dig' : 'quick'); }
    }
    f.step(now.slow ? now.slow/60 : 1/60,want); for (const e of f.events.splice(0)) lessons.hear(e);
  }
  return { f,real,seen };
}
test('whoever knows nothing learns it in the first fights, one thing at a time, and beats Vadic',()=>{
  for (const react of [0.5,0.9]) for (let seed=1;seed<=12;seed++) {
    const learned = readLearned(null,0), first = novice(learned,0,seed*7919,react); assert.equal(first.f.over,'won'); assert.deepEqual(first.seen.slice(0,3),['move','quick','heavy']); assert.ok(learned.slip>0 && learned.move && learned.quick===3 && learned.heavy);
    for (let n=0;n<3;n++) novice(learned,1,seed*31+n,react); assert.ok(['slip','guard','answer','belly'].every(id=>learned[id]===LESSONS.find(l=>l.id===id).need),JSON.stringify(learned));
  }
});
test('the first one waits until one can punch, but not for ever, and nobody is told what he knows',()=>{
  const learned = readLearned(null,0), lessons = createLessons(learned,0), f = near(); let now; const steps = secs => { for (let i=0;i<60*secs;i++) { now = lessons.look(f); f.waits = now.waits; f.step(1/60,IDLE); } };
  f.you.z = 2; f.him.z = -2; steps(WAITS-1); assert.ok(!f.events.some(e=>e.who==='him' && e.kind==='wind')); f.him.hp = 0.76*f.him.most; f.you.z = f.him.z+1; f.punch(f.you,'quick'); steps(0.3); assert.ok(kinds(f).includes('hit')); assert.equal(f.him.hp,0.75*f.him.most); steps(15); assert.ok(f.events.some(e=>e.who==='him' && e.kind==='wind'));
  const known = readLearned(undefined,3); assert.ok(LESSONS.every(l=>known[l.id]===l.need)); assert.ok(!createLessons(known,5).open); assert.equal(createLessons(known,5).look(near()).id,null);
  assert.deepEqual(readLearned({ slip:99,guard:-1,quick:'x' },4),{ ...readLearned(null,0),slip:2 });
});
test('time all but stops for the first slip, goes on with the key, and only so often for the same thing',()=>{
  const learned = readLearned(null,0), lessons = createLessons(learned,0), f = near(); f.punch(f.him,'hook',0.5); let held = 0, now;
  for (let i=0;i<60 && held<30;i++) { now = lessons.look(f); if (now.slow) held++; f.step(now.slow ? now.slow/60 : 1/60,IDLE); } assert.equal(held,30); assert.equal(now.id,'slip'); assert.equal(now.slow,STILL[0]);
  f.dodge(f.you,1,0); assert.equal(lessons.look(f).slow,0); for (let i=0;i<30;i++) f.step(1/60,IDLE); for (const e of f.events) lessons.hear(e); assert.equal(learned.slip,1); assert.equal(lessons.look(f).id,'answer');
});
