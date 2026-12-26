// The evening of chapter 3 from the plan to the bag at the bazaar: whatever one does it comes to its end, and the search is fair.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { CHAPTERS, flagsOf, letterOf, peopleOf } from '../chapter.js';
import { goesOn, known, lineAt, offered, opening } from '../talk.js';
import { settled } from '../journal.js';
import { purse } from '../pockets.js';
import { cassetteReport } from '../report.js';
import { DEPOT, PASS, depotSolids, inDepot } from '../world/depot-plan.js';
import { BOXES, GOODS, GRACE, HEARD, LEFT, LOOT, PARTS, RATTLE, ROOM, boxAt, createSearch, filled, taken } from '../world/search-plan.js';
import { pushOut } from '../world/solid.js';
import places from '../world/places.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]); registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { guests } = await import('../bazaar-place.js');
const third = CHAPTERS[2], flags = flagsOf(third,places.flags), cast = Object.fromEntries(peopleOf(third,places.people).map(p=>[p.name,p]));
const dice = seed => () => (seed = seed*16807%2147483647)/2147483647;
const fresh = (...ids) => { const set = new Set(ids), told = new Set(); return { set,told,has:id=>set.has(id),heard:(person,line)=>told.has(person+':'+line),over:id=>settled(flags,set,id),affords:()=>true }; };
// One talk. Gives back the lines that were said.
function meet(name,story,random) {
  const who = cast[name], { talk } = who, said = [], been = new Set(); let line = opening(who,story);
  while (line) {
    assert.ok(said.length<99,`${name} goes round in circles: ${said.join()}`); if (!been.has(line)) said.push(line.id); story.told.add(who.id+':'+line.id); been.add(line);
    const next = goesOn(talk,line,story); if (next && !known(who,next,story,been)) { line = next; continue; }
    const open = offered(next || line,story,who), reply = open[Math.floor(random()*open.length)]; if (!reply) break; if (reply.set) { story.set.add(reply.set); const of = flags.find(f=>f.id===reply.set); if (of?.takes) story.set.delete(of.takes); } line = lineAt(talk,reply.to);
  }
  return said;
}

test('whatever one answers, takes and dares, the evening ends with the three listening, and nobody says a line twice',()=>{
  const heard = new Set(), titles = new Set();
  for (let seed=1;seed<=1500;seed++) {
    const random = dice(seed*7919), cassette = random()<0.5 ? 'rap' : 'rock', story = fresh(cassette,'depot_plan'), said = [], hear = name => { const lines = meet(name,story,random); said.push(...lines.map(id=>name+id)); return lines; }, must = (...ids) => assert.ok(ids.some(id=>story.has(id)),`${seed}: no ${ids} after ${said}`);
    hear('Marcel'); hear('Bădia Vasile'); must('key_again'); hear('Vadic'); must('depot_go');
    for (let n=Math.floor(5*random());n>0;n--) {
      // As cassette.js does it: the first time the torch finds him, and then he runs.
      if (!story.has('light_men') && !story.has('galoshes')) { story.set.add('spotted'); assert.equal(hear('Vadic')[0],'D7'); if (story.has('light_men')) continue; }
      const ran = ['galoshes','galoshes_two','galoshes_many'].find(id=>!story.has(id)); if (!ran) continue; story.set.add(ran); story.set.delete('depot_go'); assert.ok(hear('Vadic').length,ran); must('depot_go');
    }
    // What fits into the bag, before the player is found and after it.
    const take = () => { for (const id of Object.keys(LOOT)) if (random()<0.3 && filled([...taken(story.has),id])<=ROOM) story.set.add(id); }, weigh = () => { const things = taken(story.has); for (const [id,is] of [['wares',things.some(t=>t!==LEFT)],['bag_full',things.length>2 || things.includes('loot_telly')]]) is ? story.set.add(id) : story.set.delete(id); };
    take(); weigh(); story.set.add('box_shaken'); const door = hear('Vadic'); assert.equal(door[0],'D19'); let lines = door;
    if (story.has('greedy')) { assert.deepEqual(door,['D19']); if (random()<0.5) { take(); weigh(); story.set.add('enough'); } else { for (const id of taken(story.has)) story.set.delete(id); weigh(); story.set.add('grabbed'); } lines = hear('Vadic'); }
    const bag = taken(story.has).length, tells = story.has('grabbed') ? 'R1' : !bag ? 'E1' : story.has('bag_full') ? 'E3' : 'E2'; assert.ok(lines.includes(tells),`${seed}: ${tells} is not in ${lines}`);
    must('tape_on'); must('guard_saw'); must('keep'); assert.equal(lines.includes('C5'),bag>0); assert.ok(said.includes(cassette==='rap' ? 'VadicD23' : 'VadicD25')); assert.ok(!said.includes(cassette==='rap' ? 'VadicD25' : 'VadicD23'));
    hear('Marcel'); hear('Bădia Vasile'); must('key_home'); assert.ok(!story.has('key_again')); story.set.add('knock'); hear('Vadic'); must('let_in'); assert.equal(said.at(-1),cassette==='rap' ? 'VadicH6' : 'VadicH8'); assert.equal(hear('Vadic')[0],'H9'); must('chapter_three');
    const { rows,title } = cassetteReport({ boxes:3 },story.has); titles.add(title); assert.ok(rows.flat().every(Boolean)); assert.ok(letterOf(third,story.has).length>=6);
    // At the bazaar are only those who have something to sell there, or are waiting for it.
    const there = guests(story).map(p=>p.name); assert.deepEqual(there,[...(story.has('wares') ? ['Vadic','Jora','O femeie'] : []),...(story.has(LEFT) ? ['Un om cu galoși'] : [])]);
    if (story.has('wares')) { assert.equal(hear('Vadic')[0],'Z1'); must('sold_dear','sold_cheap'); assert.ok(purse(flags,story.set)>0); } if (story.has(LEFT)) { hear('Un om cu galoși'); must('galoshes_sold'); } assert.deepEqual(guests(story),[]);
    assert.equal(new Set(said).size,said.length,said.join()); for (const id of said) heard.add(id);
  }
  // Vadic and Jora whisper D1 to D6 and F1 to F3 during the search, and S and B11 are for whoever comes too early.
  for (const [name,first] of [['Vadic',/^[GDCERHZF]/],['Marcel',/^M/],['Bădia Vasile',/^[BK]\d/],['Un om cu galoși',/^Z/]]) assert.deepEqual(cast[name].talk.map(l=>l.id).filter(id=>first.test(id) && !/^D[1-6]$|^F|^B11$/.test(id) && !heard.has(name+id)),[],name);
  assert.equal(titles.size,2);
});
test('one can walk to every box, no two are offered at once, and the player is never right behind the door',()=>{
  const step = 0.1, key = (x,z) => x.toFixed(1)+','+z.toFixed(1), todo = [[PASS.in.x,PASS.in.z]], seen = new Set([key(...todo[0])]), at = [];
  while (todo.length) { const [x,z] = todo.shift(); at.push([x,z]); for (const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]) { const n = [x+dx,z+dz], [a,b] = pushOut(depotSolids,...n,0.3); if (seen.has(key(...n)) || Math.hypot(a-n[0],b-n[1])>1e-6) continue; seen.add(key(...n)); todo.push(n); } }
  for (const b of BOXES) { assert.ok(inDepot(b)); assert.ok(at.some(([x,z])=>boxAt({ x,z },new Set())===b),`box ${b.id}`); assert.ok(!boxAt(b,new Set([b.id])),`beside box ${b.id} is another`); }
  assert.ok(!boxAt(PASS.in,new Set())); const rights = new Set(); for (let i=0;i<200;i++) rights.add(createSearch().right); assert.deepEqual([...rights].sort(),[5,6,7]); assert.ok(BOXES[0].x<DEPOT.right);
});
test('one moves while the raion shouts, and has a moment to stop once it falls silent',()=>{
  const run = (search,seconds,moving) => { for (let t=0;t<seconds;t+=1/60) { const now = search.step(1/60,moving); if (now) return now; } }, quiet = () => { const search = createSearch(dice(7)); assert.equal(run(search,12,true),'quiet'); return search; };
  assert.equal(run(quiet(),GRACE,true),undefined,'he is given a moment'); assert.equal(run(quiet(),GRACE+HEARD+0.1,true),'caught'); assert.equal(run(quiet(),9,false),'loud');
  const early = quiet(); assert.ok(LOOT[early.shake(BOXES[0])]); const late = quiet(); run(late,GRACE+0.2,false); assert.equal(late.shake(BOXES[0]),'caught'); assert.ok(late.loud,'it goes on loud after that');
  const loaded = quiet(); loaded.carry(4); assert.equal(run(loaded,GRACE-4*RATTLE+HEARD+0.1,true),'caught','a full bag gives one away sooner');
});
test('in the boxes are the player, four things to sell and left galoshes, and whoever stays for more has so many loud parts',()=>{
  for (let seed=1;seed<50;seed++) {
    const search = createSearch(dice(seed*31)), found = BOXES.map(b=>search.shake(b)); assert.equal(found.filter(f=>f==='right').length,1); const goods = found.filter(f=>LOOT[f] && f!==LEFT); assert.ok(goods.length===GOODS && new Set(goods).size===GOODS); assert.equal(found.filter(f=>f===LEFT).length,3);
    search.more(); const heard = []; let t = 0; for (;t<200 && heard.at(-1)!=='over';t+=1/60) { const now = search.step(1/60,false); if (now) heard.push(now); }
    assert.deepEqual(heard,[...Array.from({ length:PARTS-1 },(_,i)=>['quiet',i===PARTS-2 ? 'last' : 'loud']).flat(),'over']); assert.ok(t>45 && t<80,`${t} s`);
  }
  assert.ok(filled(['loot_telly','loot_game'])===ROOM && filled(['loot_telly',LEFT])>ROOM);
});
