import test from 'node:test';
import assert from 'node:assert/strict';
import places from '../world/places.js';
import { CHAPTERS, PLAYABLE, byNow, chapterAt, faded, flagsOf, letterOf, rewind } from '../chapter.js';
import { WEATHERS } from '../world/weather.js';
import { fresh, turnPage } from '../report.js';
import { waking, YAWN, UP } from '../wake.js';

test('every chapter ends on a flag of its own, and has a day, a weather that exists and a place to begin',()=>{
  assert.equal(new Set(PLAYABLE.map(c=>c.done)).size,PLAYABLE.length);
  for (const { done,name,day,remark,end,sums,weather,start,letter,view,soon } of PLAYABLE) {
    assert.ok([...view.eye,...view.aim,view.fov].length===7 && [...view.eye,...view.aim,view.fov].every(Number.isFinite),`${name} has a view behind its card`);
    assert.ok(places.flags.some(f=>f.id===done),done); assert.ok(WEATHERS.some(w=>w.kind===weather),name); assert.ok(name && day,name);
    // One that is still being built has no last words yet, and players are only told that it is coming.
    assert.ok(soon || remark && end && sums && letter.length,name);
    for (const n of ['x','z','height','heading']) assert.ok(Number.isFinite(start[n]),`${name} ${n}`);
    for (const l of letter) for (const id of l.if?.split(/[|&]/) ?? []) assert.ok(places.flags.some(f=>f.id===id.replace('!','')),l.says);
  }
});

test('a chapter with nothing to play yet comes last, and has a name, a day and something to say about it',()=>{
  assert.deepEqual(CHAPTERS.slice(0,PLAYABLE.length),PLAYABLE); for (const { name,day,soon } of CHAPTERS.slice(PLAYABLE.length)) assert.ok(name && day && soon,name);
});

test('a chapter that is being built comes after those that players have, and never between them',()=>{
  const first = CHAPTERS.findIndex(c=>c.soon); assert.notEqual(first,0); if (first>0) assert.ok(CHAPTERS.slice(first).every(c=>c.soon));
});

test('what a flag changes about the hour, the clock and the weather holds only in its own chapter',()=>{
  const [,two,three] = CHAPTERS, all = new Set(places.flags.map(f=>f.id)), at = (c,set) => { const { hour,clock,weather } = byNow(c,set); return [hour,clock,weather]; };
  assert.deepEqual(at(two,new Set()),['night',5,'rain']); assert.deepEqual(at(two,new Set(['eight'])),['day',8,'rain']); assert.deepEqual(at(two,all),['day',8,'clear']); assert.deepEqual(at(three,all),['day',8,'overcast']); assert.deepEqual(at(three,new Set(['key_again','keep','listened'])),['evening',19.97,'rain']); assert.equal(byNow(three,all).day,'Joi, 30 noiembrie');
});

test('a save knows its chapter, and one without a chapter, or with one that is not there, is in the first',()=>{
  CHAPTERS.forEach((c,i)=>assert.equal(chapterAt(String(i)),c)); for (const saved of [null,'','9','-1','x']) assert.equal(chapterAt(saved),CHAPTERS[0],saved);
});

test('every flag belongs to a chapter that is there, and the one that ends a chapter to that chapter',()=>{
  assert.equal(CHAPTERS.flatMap(c=>flagsOf(c,places.flags)).length,places.flags.length);
  for (const c of PLAYABLE) assert.ok(flagsOf(c,places.flags).some(f=>f.id===c.done),c.done);
});

test('the next chapter counts from nought and keeps what was found, and a new story forgets them all',()=>{
  const first = { ...fresh(),metres:900,lei:5,found:{ birch:1 } }, two = turnPage([],first,0,1), three = turnPage(two.past,{ ...two.stats,metres:40 },1,2);
  assert.deepEqual(two,{ past:[first],stats:{ ...fresh(),found:{ birch:1 } } });
  assert.deepEqual(three.past.map(s=>s.metres),[900,40]); assert.deepEqual(turnPage(three.past,three.stats,2,0).past,[]);
});

test('a chapter played again forgets itself and what came after, and keeps what came before',()=>{
  const [one,two] = CHAPTERS, all = () => new Set(places.flags.map(f=>f.id)), again = (chapter,set) => { rewind(chapter,places.flags,set); return [...set]; };
  assert.deepEqual(again(one,all()),[]); assert.deepEqual(again(two,all()),flagsOf(one,places.flags).map(f=>f.id)); assert.deepEqual(again(two,new Set()),[one.done]);
});

test('the letter home says only what happened, and one thing about the pillowcase',()=>{
  const one = CHAPTERS[0], all = (...set) => letterOf(one,id=>set.includes(id)), told = all('clothes','radio','pillowcase_told'), quiet = all('clothes','radio','pillowcase_quiet');
  assert.equal(told.length,one.letter.length-1); assert.deepEqual(told.filter(l=>!quiet.includes(l)),['Am zis adevăru’, și un om a mîncat zeamă.']);
  assert.ok(!all().some(l=>/geacă|radio/.test(l))); assert.match(all().at(-1),/Al matale, știi tu cine\.$/);
});

test('whoever wakes up opens their eyes, shuts them for the yawn, and only then gets out of bed',()=>{
  const at = t => waking(t), start = at(0), end = at(UP);
  assert.deepEqual([start,end],[{ open:0,sit:0,turn:0,stand:0 },{ open:1,sit:1,turn:1,stand:1 }]);
  assert.ok(at(1.1).open>0.3 && at(YAWN+1).open===0 && at(YAWN+1).sit===0); let before = start;
  for (let t=0;t<=UP;t+=0.05) { const now = at(t); assert.ok(now.sit>=before.sit && now.stand>=before.stand && now.open>=0 && now.open<=1 && now.stand<=now.turn && now.turn<=now.sit); before = now; }
});

test('the calendar in the hall can read the day of every chapter, and the clock its hour',()=>{
  for (const c of CHAPTERS) assert.match(c.day,/^[^ ,]+, \d+ [^ ]+$/); for (const c of PLAYABLE) assert.ok(c.clock>=0 && c.clock<24);
});

test('it gets dark while the first chapter is played, after three and before four as its people say, and the power holds until it is over',()=>{
  const [one,two] = CHAPTERS; assert.ok(one.clock>15 && one.clock<16); assert.equal(one.fades.to,'evening');
  assert.equal(faded(one,0),0); assert.equal(faded(one,30*one.fades.minutes),0.5); assert.equal(faded(one,1e5),1); assert.equal(faded(two,1e5),0);
  // Only its `hour` being the evening lets the power go (lightLamps in main.js).
  assert.notEqual(one.hour,'evening');
});
