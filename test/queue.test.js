import test from 'node:test';
import assert from 'node:assert/strict';
import { createQueue, LINE, KEEPER, PLACES, FRIENDS, HABITS, STRANGERS, TIME, COMERS, LATE, standing, wayAt, spotOf, behindShop } from '../world/queue-plan.js';
import { lesson, verdict, share } from '../world/queue-show.js';
import { GOODS, leftAt } from '../world/goods.js';
import places from '../world/places.js';

const seeded = n => () => (n = (n*16807)%2147483647)/2147483647;
// Goes on while nobody looks, and at a warning into the nearer place of the queue.
const between = q => q.u-Math.floor(q.u), hides = q => q.hidden ? 0 : between(q)>0.45 ? 1 : -1, minds = q => ['ready','calm','curtain'].includes(q.phase) ? 1 : hides(q);
// Plays a whole round: `goes` says which way now.
function play(seed,goes,fast = false) { const q = createQueue(seeded(seed)), log = []; for (let i=0;i<12000 && !q.over;i++) { const said = q.step(1/60,goes(q),fast===true || fast && q.fresh); if (said) log.push(said); } return { q,log }; }

test('whoever hides at the first sign gets to the door, and whoever never stops is seen',()=>{
  for (let seed=1;seed<40;seed++) {
    const careful = play(seed,minds,'fresh'); assert.ok(careful.q.place<=2,`seed ${seed}: ${careful.q.place}`); assert.ok(!careful.log.includes('caught'));
    const rash = play(seed,()=>1); assert.ok(rash.log.includes('caught') || rash.log.at(-1)==='first'); }
  assert.ok(Array.from({ length:39 },(_,i)=>play(i+1,()=>1)).filter(r=>r.log.at(-1)==='first').length<5);
});
test('the clock waits for the first step',()=>{ const q = createQueue(seeded(2)); for (let i=0;i<600;i++) q.step(1/60,0); assert.equal(q.left,TIME); assert.equal(q.phase,'ready'); });
test('whoever is seen stands there while they are told off, and then goes behind everybody who has come since, or to the last place that is kept for them',()=>{
  const q = createQueue(seeded(4)); let said; while ((said = q.step(1/60,1))!=='caught') assert.ok(!q.over); const { u,left } = q; assert.ok(u>0); q.step(1/60,1); assert.equal(q.u,u);
  q.behind = 2; while (q.step(1/60,1)!=='home'); assert.equal(q.u,-2); assert.equal(q.place,PLACES+3); assert.equal(q.left,left); assert.equal(q.seen,1);
  const friend = LINE.findIndex(name=>FRIENDS[name]); Object.assign(q,{ u:friend+0.95 }); while (q.step(1/60,1)!=='kept'); assert.equal(q.friend,LINE[friend]);
  while (q.step(1/60,1)!=='caught'); while (q.step(1/60,1)!=='home'); assert.equal(q.u,friend+1);
});
test('people keep coming, all of them before eight, and Ira counts as the first if she stands there already',()=>{
  const last = here => { const q = createQueue(seeded(8),here ? ['Ira',...LATE] : LATE,here); assert.equal(q.behind,here); while (!q.over) q.step(1/60,+(q.phase==='ready')); return q.behind; };
  assert.deepEqual([last(0),last(1)],[LATE.length,LATE.length+1]); assert.deepEqual(COMERS.map(p=>p.name),LATE); for (const name of LATE) assert.ok(HABITS[name]?.short && !LINE.includes(name),name);
});
test('a place of the queue hides him even when somebody looks, and beside one he is seen although he stands still',()=>{
  const at = u => { const q = createQueue(seeded(9)); q.step(1/60,1); Object.assign(q,{ u,speed:0,phase:'look',who:'Sveta',t:0 }); for (let i=0;i<60;i++) if (q.step(1/60,0)==='caught') return true; return false; };
  assert.deepEqual([0,0.1,0.5,0.75,0.95,3].map(at),[false,false,true,true,false,false]);
  const q = createQueue(seeded(9)); q.step(1/60,1); Object.assign(q,{ u:2.9,phase:'calm',t:-60 }); for (let i=0;i<60;i++) q.step(1/60,0); assert.equal(q.u,3);
});
test('a friend never looks back, and whoever does stands near enough to be in the picture',()=>{
  for (let seed=1;seed<30;seed++) play(seed,q=>{ if (['tell','look'].includes(q.phase)) { const i = q.who===KEEPER ? PLACES : LINE.indexOf(q.who); assert.ok(!FRIENDS[q.who]); assert.ok(i-q.u<6,`${q.who} at ${q.u}`); } return +(q.phase==='ready' || q.phase==='calm'); }); });
test('everybody in the queue has words of their own',()=>{ const all = [...LINE.filter(n=>n!=='bag'),KEEPER]; for (const name of all) assert.ok(HABITS[name],name); const cries = all.map(n=>HABITS[n].cries).filter(Boolean); assert.equal(new Set(cries).size,cries.length); assert.equal(cries.length,all.length-Object.keys(FRIENDS).length); assert.ok(STRANGERS.every(p=>LINE.includes(p.name))); });
test('whoever stays in his place is never seen, and the door opens in the end',()=>{ const { q,log } = play(7,q=>+(q.phase==='ready')); assert.equal(log.at(-1),'open'); assert.ok(!log.includes('caught')); assert.equal(q.place,PLACES+1); });
test('the curtain moves once, and nobody sees anything meanwhile',()=>{ const q = createQueue(seeded(3)); assert.ok(!q.distract()); q.step(1/60,1); assert.ok(q.distract()); for (let i=0;i<180;i++) assert.notEqual(q.step(1/60,1),'caught'); assert.ok(!q.distract()); });
test('two never stand in one place',()=>{
  for (let u=-4;u<PLACES;u+=0.02) { const at = [...LINE.map((_,i)=>standing(i,u)),...LATE.map((_,n)=>standing(-1-n,u)),wayAt(u)]; for (let i=0;i<at.length;i++) for (let j=0;j<i;j++) assert.ok(Math.hypot(at[i].x-at[j].x,at[i].z-at[j].z)>0.5,`${i} and ${j} at ${u.toFixed(2)}`); }
  assert.deepEqual(wayAt(0),spotOf(PLACES));
});
test('there are words before every look',()=>{ const q = createQueue(seeded(5)); let heard = 0; for (let i=0;i<3000 && !q.over;i++) { q.step(1/60,+(q.phase==='ready')); if (q.phase==='tell') { assert.ok(q.word); heard++; } else assert.equal(q.word,''); } assert.ok(heard>100); });
test('the first round says what to do at every moment, and the end has a word for every place',()=>{
  const q = createQueue(seeded(6)), said = new Set(); for (let i=0;i<12000 && !q.over;i++) { if (['ready','calm','tell','look'].includes(q.phase)) { assert.ok(lesson(q)); said.add(q.phase); } q.step(1/60,minds(q)); }
  assert.equal(said.size,4); for (let place=1;place<=PLACES+1;place++) assert.ok(verdict(place));
});
test('from the end of the queue the corner of the shop hides those at the door, and nobody who stands beside him',()=>{ const eye = { x:42.4,z:-2 }; assert.ok(behindShop(eye,spotOf(0))); assert.ok(!behindShop({ ...eye,y:9 },spotOf(0))); assert.ok(!behindShop(eye,spotOf(PLACES-1))); assert.ok(!behindShop({ x:31,z:12 },spotOf(0))); });
test('a close call is one, and to have hidden long before the look is none',()=>{
  const calls = u => { const q = createQueue(seeded(3)), said = []; q.step(1/60,1); Object.assign(q,{ u,speed:0.6,hid:u%1 ? 0 : 1,phase:'look',who:'Sveta',t:0 }); while (q.phase==='look') said.push(q.step(1/60,q.hidden ? 0 : 1)); return said.filter(s=>s==='close').length; };
  assert.deepEqual([calls(0.75),calls(1)],[1,0]);
});
test('whoever stands nearer to the door finds more, and each thing is taken by somebody in the queue',()=>{
  for (let place=2;place<=PLACES+1;place++) { assert.ok(leftAt(place).length<=leftAt(place-1).length); assert.ok(share(place)); }
  assert.deepEqual([1,2,10,11].map(place=>leftAt(place).length),[GOODS.length,GOODS.length-1,1,0]);
  // Whoever takes a thing stands just where it runs out, but tanti Valentina right after the first.
  for (const g of GOODS) { assert.equal(LINE.indexOf(g.taker),PLACES-Math.max(2,g.until),g.name); assert.ok(places.flags.some(f=>f.id===g.left) && places.flags.some(f=>f.id===g.id && f.gives),g.id); }
});
