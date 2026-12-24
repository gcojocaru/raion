import test from 'node:test';
import assert from 'node:assert/strict';
import { createQueue, LINE, KEEPER, PLACES, FRIENDS, HABITS, STRANGERS, TIME, standing, wayAt, spotOf, behindShop } from '../world/queue-plan.js';
import { lesson, verdict, share } from '../world/queue-show.js';
import { GOODS, allowed, leftAt } from '../world/goods.js';
import places from '../world/places.js';

const seeded = n => () => (n = (n*16807)%2147483647)/2147483647;
// Keeps his balance: leans against the way he is going to tip.
const upright = q => Math.abs(q.tip+0.3*q.sway)>0.08 ? -Math.sign(q.tip+0.3*q.sway) : 0;
// Plays a whole round: `sees` says whether to go on now.
function play(seed,sees,fast = false,lean = upright) { const q = createQueue(seeded(seed)), log = []; for (let i=0;i<12000 && !q.over;i++) { const said = q.step(1/60,sees(q),fast===true || fast && q.fresh,lean(q)); if (said) log.push(said); } return { q,log }; }

test('whoever hurries right after a look and stops at the first sign gets to the door, and whoever never stops is seen',()=>{
  for (let seed=1;seed<40;seed++) {
    const careful = play(seed,q=>+(q.phase==='ready' || q.phase==='calm' || q.phase==='curtain'),'fresh'); assert.equal(careful.log.at(-1),'first',`seed ${seed}`); assert.ok(!careful.log.includes('caught')); assert.equal(careful.q.place,1);
    const rash = play(seed,()=>1); assert.ok(rash.log.includes('caught') || rash.log.at(-1)==='first'); }
  assert.ok(Array.from({ length:39 },(_,i)=>play(i+1,()=>1)).filter(r=>r.log.at(-1)==='first').length<5);
});
test('the clock waits for the first step',()=>{ const q = createQueue(seeded(2)); for (let i=0;i<600;i++) q.step(1/60,0); assert.equal(q.left,TIME); assert.equal(q.phase,'ready'); });
test('whoever is seen stands there while they are told off, and then goes back to the last place that is kept for them',()=>{
  const q = createQueue(seeded(4)); let said; while ((said = q.step(1/60,1))!=='caught') assert.ok(!q.over); const { u,left } = q; assert.ok(u>0); q.step(1/60,1); assert.equal(q.u,u);
  while (q.step(1/60,1)!=='home'); assert.equal(q.u,0); assert.equal(q.left,left); assert.equal(q.seen,1);
  const friend = LINE.findIndex(name=>FRIENDS[name]); Object.assign(q,{ u:friend+0.95 }); while (q.step(1/60,1)!=='kept'); assert.equal(q.friend,LINE[friend]);
  while (q.step(1/60,1)!=='caught'); while (q.step(1/60,1)!=='home'); assert.equal(q.u,friend+1);
});
test('a friend never looks back, and whoever does stands near enough to be in the picture',()=>{
  for (let seed=1;seed<30;seed++) play(seed,q=>{ if (['tell','look'].includes(q.phase)) { const i = q.who===KEEPER ? PLACES : LINE.indexOf(q.who); assert.ok(!FRIENDS[q.who]); assert.ok(i-q.u<6,`${q.who} at ${q.u}`); } return +(q.phase==='ready' || q.phase==='calm'); }); });
test('on one leg beside somebody one tips over, unless one leans against it, and sooner after a hurry',()=>{
  const fall = (fast,lean) => { const q = createQueue(seeded(9)); let t = 0; while (q.u%1<0.5) q.step(1/60,1,fast); q.phase = 'look'; q.who = 'Sveta'; q.t = -9; while (t<8 && q.phase==='look') { q.step(1/60,0,false,lean(q)); t += 1/60; } return q.how==='fell' ? t : null; };
  assert.equal(fall(false,upright),null); assert.equal(fall(true,upright),null); assert.ok(fall(false,()=>0)>1); assert.ok(fall(true,()=>0)<fall(false,()=>0));
  const q = createQueue(seeded(9)); while (q.u<1) q.step(1/60,1); Object.assign(q,{ u:1,phase:'look',who:'Sveta',t:-60 }); for (let i=0;i<600;i++) q.step(1/60,0); assert.equal(q.how,'');
});
test('everybody in the queue has words of their own',()=>{ const all = [...LINE.filter(n=>n!=='bag'),KEEPER]; for (const name of all) assert.ok(HABITS[name],name); const cries = all.map(n=>HABITS[n].cries).filter(Boolean); assert.equal(new Set(cries).size,cries.length); assert.equal(cries.length,all.length-Object.keys(FRIENDS).length); assert.ok(STRANGERS.every(p=>LINE.includes(p.name))); });
test('standing still is never seen, and the door opens in the end',()=>{ const { q,log } = play(7,q=>+(q.phase==='ready')); assert.equal(log.at(-1),'open'); assert.ok(!log.includes('caught')); assert.equal(q.place,PLACES+1); });
test('the curtain moves once, and nobody sees anything meanwhile',()=>{ const q = createQueue(seeded(3)); assert.ok(!q.distract()); q.step(1/60,1); assert.ok(q.distract()); for (let i=0;i<180;i++) assert.notEqual(q.step(1/60,1),'caught'); assert.ok(!q.distract()); });
test('two never stand in one place',()=>{
  for (let u=0;u<PLACES;u+=0.02) { const at = [...LINE.map((_,i)=>standing(i,u)),wayAt(u)]; for (let i=0;i<at.length;i++) for (let j=0;j<i;j++) assert.ok(Math.hypot(at[i].x-at[j].x,at[i].z-at[j].z)>0.5,`${i} and ${j} at ${u.toFixed(2)}`); }
  assert.deepEqual(wayAt(0),spotOf(PLACES));
});
test('there are words before every look',()=>{ const q = createQueue(seeded(5)); let heard = 0; for (let i=0;i<3000 && !q.over;i++) { q.step(1/60,+(q.phase==='ready')); if (q.phase==='tell') { assert.ok(q.word); heard++; } else assert.equal(q.word,''); } assert.ok(heard>100); });
test('the first round says what to do at every moment, and the end has a word for every place',()=>{
  const q = createQueue(seeded(6)), said = new Set(); for (let i=0;i<12000 && !q.over;i++) { if (['ready','calm','tell','look'].includes(q.phase)) { assert.ok(lesson(q)); said.add(q.phase); } q.step(1/60,+['ready','calm'].includes(q.phase),false,upright(q)); }
  assert.equal(said.size,4); for (let place=1;place<=PLACES+1;place++) assert.ok(verdict(place));
});
test('from the end of the queue the corner of the shop hides those at the door, and nobody who stands beside him',()=>{ const eye = { x:42.4,z:-2 }; assert.ok(behindShop(eye,spotOf(0))); assert.ok(!behindShop(eye,spotOf(PLACES-1))); assert.ok(!behindShop({ x:31,z:12 },spotOf(0))); });
test('a close call is one, and to stand still long before the look is none',()=>{ const calls = stop => { const q = createQueue(seeded(3)); q.step(1/60,1); while (q.phase!=='tell') q.step(1/60,1); while (q.phase==='tell') q.step(1/60,+(q.warn<stop)); const said = []; while (q.phase==='look') said.push(q.step(1/60,0,false,upright(q))); return said.filter(s=>s==='close').length; }; assert.equal(calls(2),1); assert.equal(calls(0.1),0); });
test('whoever stands nearer to the door finds more and may take more, and each thing is taken by somebody in the queue',()=>{
  for (let place=2;place<=PLACES+1;place++) { assert.ok(allowed(place)<=allowed(place-1)); assert.ok(leftAt(place).length<=leftAt(place-1).length); assert.ok(allowed(place)<=leftAt(place).length); assert.ok(share(place)); }
  assert.deepEqual([allowed(1),allowed(10),allowed(11),leftAt(11).length],[5,1,0,0]);
  // Whoever takes a thing has said so, and stands just where it runs out.
  for (const g of GOODS) { assert.equal(LINE.indexOf(g.taker),PLACES-g.until,g.name); assert.ok(places.flags.some(f=>f.id===g.left) && places.flags.some(f=>f.id===g.id && f.gives),g.id); }
});
