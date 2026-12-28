import test from 'node:test';
import assert from 'node:assert/strict';
import places from '../world/places.js';
import { CHAPTERS } from '../chapter.js';
import { LINE,fill,pageOf,pagesFor,written } from '../tools/wiki.mjs';

test('what somebody wrote on a page of the wiki stays, and what the game wrote is replaced',()=>{
  const once = fill('# Sandu\n\nDoes not stand up.\n','old'), twice = fill(once,'new');
  assert.equal(written(twice),'# Sandu\n\nDoes not stand up.');
  assert.ok(twice.includes('new') && !twice.includes('old')); assert.equal(twice.split(LINE).length,2); assert.equal(fill(twice,'new'),twice);
});
test('everything that is said, and every errand, gets to a page of the wiki',()=>{
  const pages = new Map(pagesFor(places,'1.0.0',CHAPTERS.map((c,i)=>`${i+1}-x.md`)).map(p=>[p.page,p]));
  assert.equal(pageOf('Galina, poștărița'),'people/galina-postarita.md');
  assert.ok(pages.get('chapters/2-x.md').facts.includes(', 5:00,') && pages.get('chapters/3-x.md').facts.includes(', 18:30,'));
  for (const p of places.people) for (const l of p.talk ?? []) for (const { says } of [l,...l.replies]) assert.ok(pages.get(pageOf(p.name)).facts.includes(says),`${p.name}: ${says}`);
  for (const f of places.flags) { const { facts,errands } = pages.get(`chapters/${f.chapter ?? 1}-x.md`); assert.ok(facts.includes(`\`${f.id}\``),f.id); if (f.quest) assert.ok(errands.includes(f.quest)); }
});
