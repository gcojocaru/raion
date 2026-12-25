// The hero in the cold: when they rub their hands, and what ends it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ACTS, perform } from '../character/acts.js';
import { TOPS } from '../character/character.js';
import { BASIC, GIFTS } from '../closet.js';
import { bare, createCold, REST, RISE, ROUNDS, RUB, STAND, WAIT, WARM } from '../cold.js';

const STEP = 1/60, wear = list => Object.fromEntries(list.flatMap(([key,piece])=>[[key,piece]]));
// Plays so many seconds and says what they did at each step.
function play(cold,clock,length,now) { const did = []; for (let s=0;s<length;s+=STEP) did.push(cold.step(STEP,{ cold:true,speed:0,...now,seconds:clock.s += STEP })); return did; }

test('one freezes in what the story begins in, and not in what tanti Liuba gives',()=>{
  assert.ok(ACTS[STAND] && ACTS[WARM]); assert.ok(bare(BASIC)); assert.ok(!bare({ ...BASIC,...wear(GIFTS.clothes) }));
  for (const piece of GIFTS.clothes) assert.ok(!bare({ ...BASIC,...wear([piece]) }),piece[1]); assert.equal(TOPS.filter(top=>!bare({ jacket:'none',top })).length,3);
});

test('whoever stands about rubs their hands after a moment, lets them hang now and then, and never while walking',()=>{
  const cold = createCold(), clock = { s:3 }, still = play(cold,clock,60), first = still.findIndex(a=>a!==STAND);
  assert.ok(first*STEP>=WAIT && first*STEP<=WAIT+RUB+STEP); const rubbed = still.filter(a=>a===WARM).length*STEP; assert.ok(rubbed>20 && rubbed<45,rubbed);
  assert.ok(still.slice(first+(ROUNDS*RUB+RISE)/STEP+30,first+(ROUNDS*RUB+REST-1)/STEP).every(a=>a===STAND));
  assert.ok(play(cold,clock,8,{ speed:1.4 }).every(a=>a===STAND));
});

test('the hands come up and down without a jump, and are there when the rubbing begins',()=>{
  const cold = createCold(), clock = { s:0 }, high = a => a===WARM ? 1 : a===STAND ? 0 : a.t; let before = 0;
  for (let s=0;s<40;s+=STEP) { const now = high(cold.step(STEP,{ cold:true,speed:0,seconds:clock.s += STEP })); assert.ok(Math.abs(now-before)<=STEP/RISE+1e-9); if (clock.s%RUB<0.05 && before) assert.ok(now>0.9 || now<0.1); before = now; }
});

test('a jacket put on in a talk takes the hands down first, and the stance changes only in walking',()=>{
  const cold = createCold(), clock = { s:0 }; play(cold,clock,12); const after = play(cold,clock,3,{ cold:false });
  assert.equal(after.at(-1),STAND); assert.ok(!after.includes(undefined)); assert.equal(play(cold,clock,0.1,{ cold:false,speed:1.4 }).at(-1),undefined); assert.equal(play(cold,clock,20,{ cold:false }).at(-1),undefined);
  // Nobody sees them in between, so it may change at once.
  play(cold,clock,0.1,{ speed:0,playing:false }); assert.equal(play(cold,clock,0.1).at(-1),STAND);
});

test('the palms lie flat against each other, one ahead while the other is back, and come there from hands that hang',()=>{
  // One pose is where the hand is furthest forward, and the other where it is furthest back.
  const at = s => perform(WARM,s,'male'), rubs = Array.from({ length:200 },(_,i)=>at(0.7+i/70)); for (const { left,right } of rubs) { assert.deepEqual(left.slice(8),[1,1]); assert.deepEqual(right.slice(8),[1,1]); }
  const ahead = rubs.map(({ right })=>right[0]), back = rubs.map(({ left })=>left[0]), sum = ahead.map((v,i)=>v+back[i]); assert.ok(Math.max(...ahead)-Math.min(...ahead)>0.15); assert.ok(Math.max(...sum)-Math.min(...sum)<1e-9);
  const half = perform({ from:STAND,to:WARM,t:0.5 },1,'male'); assert.ok(half.left[8]*half.left[9]>0.4 && half.left[8]*half.left[9]<0.6 && half.left.every(Number.isFinite)); assert.ok(perform({ from:STAND,to:WARM,t:0 },1,'male').left.every(Number.isFinite));
});

test('whoever sits down while they rub their hands lets them come down on the way to the bench',()=>{
  const cold = createCold(), feel = more => cold.step(0.05,{ cold:true,speed:0,seconds:clock += 0.05,...more }); let clock = 0, n = 0; while (feel()!==WARM) assert.ok(n++<600);
  const first = feel({ act:'free' }); assert.equal(first.to,WARM); assert.ok(first.t>0.9); for (let i=0;i<15;i++) feel({ act:'free',speed:1 }); assert.equal(feel({ act:'free' }),'free');
  const sits = { sit:1 }; assert.equal(feel({ act:sits }),sits); assert.equal(feel(),STAND);
});
