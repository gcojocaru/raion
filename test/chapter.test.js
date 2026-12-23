import test from 'node:test';
import assert from 'node:assert/strict';
import places from '../world/places.js';
import { CHAPTERS, chapterAt, flagsOf, letterOf } from '../chapter.js';
import { WEATHERS } from '../world/weather.js';
import { fresh, turnPage } from '../report.js';

test('every chapter ends on a flag of its own, and has a day, a weather that exists and a place to begin',()=>{
  assert.equal(new Set(CHAPTERS.map(c=>c.done)).size,CHAPTERS.length);
  for (const { done,name,day,remark,end,sums,weather,start,letter } of CHAPTERS) {
    assert.ok(places.flags.some(f=>f.id===done),done); assert.ok(WEATHERS.some(w=>w.kind===weather),name); assert.ok(name && day && remark && end && sums);
    for (const n of ['x','z','height','heading']) assert.ok(Number.isFinite(start[n]),`${name} ${n}`);
    for (const l of letter) assert.ok(!l.if || places.flags.some(f=>f.id===l.if),l.says);
  }
});

test('a save knows its chapter, and one without a chapter, or with one that is not there, is in the first',()=>{
  CHAPTERS.forEach((c,i)=>assert.equal(chapterAt(String(i)),c)); for (const saved of [null,'','9','-1','x']) assert.equal(chapterAt(saved),CHAPTERS[0],saved);
});

test('every flag belongs to a chapter that is there, and the one that ends a chapter to that chapter',()=>{
  assert.equal(CHAPTERS.flatMap(c=>flagsOf(c,places.flags)).length,places.flags.length);
  for (const c of CHAPTERS) assert.ok(flagsOf(c,places.flags).some(f=>f.id===c.done),c.done);
});

test('the next chapter counts from nought and keeps what was found, and a new story forgets them all',()=>{
  const first = { ...fresh(),metres:900,lei:5,found:{ birch:1 } }, two = turnPage([],first,0,1), three = turnPage(two.past,{ ...two.stats,metres:40 },1,2);
  assert.deepEqual(two,{ past:[first],stats:{ ...fresh(),found:{ birch:1 } } });
  assert.deepEqual(three.past.map(s=>s.metres),[900,40]); assert.deepEqual(turnPage(three.past,three.stats,2,0).past,[]);
});

test('the letter home says only what happened, and one thing about the pillowcase',()=>{
  const one = CHAPTERS[0], all = (...set) => letterOf(one,id=>set.includes(id)), told = all('clothes','radio','pillowcase_told'), quiet = all('clothes','radio','pillowcase_quiet');
  assert.equal(told.length,one.letter.length-1); assert.deepEqual(told.filter(l=>!quiet.includes(l)),['Am zis adevăru’, și un om a mîncat zeamă.']);
  assert.ok(!all().some(l=>/geacă|radio/.test(l))); assert.match(all().at(-1),/Al matale, știi tu cine\.$/);
});
