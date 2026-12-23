import test from 'node:test';
import assert from 'node:assert/strict';
import places from '../world/places.js';
import { CHAPTER, LETTER, letterOf } from '../chapter.js';
import { WEATHERS } from '../world/weather.js';

test('the chapter ends on a flag of the yard, and has a weather that exists',()=>{
  assert.ok(places.flags.some(f=>f.id===CHAPTER.done)); assert.ok(WEATHERS.some(w=>w.kind===CHAPTER.weather));
  for (const l of LETTER) assert.ok(!l.if || places.flags.some(f=>f.id===l.if),l.says);
});

test('the letter home says only what happened, and one thing about the pillowcase',()=>{
  const all = (...set) => letterOf(id=>set.includes(id)), told = all('clothes','radio','pillowcase_told'), quiet = all('clothes','radio','pillowcase_quiet');
  assert.equal(told.length,LETTER.length-1); assert.deepEqual(told.filter(l=>!quiet.includes(l)),['Am zis adevăru’, și un om a mîncat zeamă.']);
  assert.ok(!all().some(l=>/geacă|radio/.test(l))); assert.match(all().at(-1),/Al matale, știi tu cine\.$/);
});
