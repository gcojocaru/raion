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
import { DEPOT, PASS, STACKS, depotSolids, inDepot } from '../world/depot-plan.js';
import { BAG, BOXES, CALMS, END, FILLS, GOODS, JUNK, LEFT, LEFTS, LOOT, MORE, NEAR, NOTHING, SHAKEN, TIME, boxAt, createSearch, pack, taken } from '../world/search-plan.js';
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

test('whatever one answers, takes and dares, the evening ends with the three listening and the morning with an empty bag, and nobody says a line twice',()=>{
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
    const take = () => { for (const id of Object.keys(LOOT)) if (random()<0.3 && !story.has(id) && pack([...taken(story.has),id])) story.set.add(id); }, weigh = () => { const things = taken(story.has); for (const [id,is] of [['wares',things.some(t=>t!==LEFT)],['bag_full',things.length>2 || things.includes('loot_telly')]]) is ? story.set.add(id) : story.set.delete(id); };
    take(); weigh(); story.set.add('box_shaken'); const door = hear('Vadic'); assert.equal(door[0],'D19'); let lines = door;
    if (story.has('greedy')) { assert.deepEqual(door,['D19']); if (random()<0.5) { take(); weigh(); story.set.add('enough'); } else { for (const id of taken(story.has)) story.set.delete(id); weigh(); story.set.add('grabbed'); } lines = hear('Vadic'); }
    const bag = taken(story.has).length, tells = story.has('grabbed') ? 'R1' : !bag ? 'E1' : story.has('bag_full') ? 'E3' : 'E2'; assert.ok(lines.includes(tells),`${seed}: ${tells} is not in ${lines}`);
    must('tape_on'); must('guard_saw'); assert.ok(!story.has('keep')); assert.ok(!lines.includes('C2')); const full = bag>0 && random()<0.8; if (!full) { for (const id of taken(story.has)) story.set.delete(id); weigh(); if (bag) story.set.add('grabbed'); }
    // At the stop, with the bag or without it.
    lines = hear('Vadic'); must('keep'); assert.equal(lines.includes('C5'),full); assert.equal(lines.includes('C1'),!story.has('light_men') && !story.has('grabbed'),'he is only surprised to be seen if nobody has talked to the guard'); assert.ok(lines.includes('C2')); assert.ok(said.includes(cassette==='rap' ? 'VadicD23' : 'VadicD25')); assert.ok(!said.includes(cassette==='rap' ? 'VadicD25' : 'VadicD23'));
    hear('Marcel'); hear('Bădia Vasile'); must('key_home'); assert.ok(!story.has('key_again')); story.set.add('knock'); hear('Vadic'); must('let_in'); assert.equal(said.at(-1),cassette==='rap' ? 'VadicH6' : 'VadicH8'); assert.equal(hear('Vadic')[0],'H9'); must('listened'); assert.deepEqual(guests(story),[]); story.set.add('slept');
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
  for (const b of BOXES) { assert.ok(inDepot(b)); assert.ok(at.some(([x,z])=>boxAt({ x,z },new Set())===b),`box ${b.id}`); assert.ok(!boxAt(b,new Set([b.id])),`beside box ${b.id} is another`); assert.ok(Math.hypot(b.x-b.at.x,b.z-b.at.z)<0.9 && STACKS.some(s=>Math.abs(s.x-b.at.x)<s.w/2 && Math.abs(s.z-b.at.z)<s.d/2),`box ${b.id} is on no heap`); }
  assert.ok(!boxAt(PASS.in,new Set())); const rights = new Set(); for (let i=0;i<200;i++) rights.add(createSearch().right); assert.deepEqual([...rights].sort((a,b)=>a-b),BOXES.map(b=>b.id).slice(NEAR)); assert.ok(BOXES[0].x<DEPOT.right);
});
const WALKS = 1.35, run = (search,seconds,speed) => { const all = []; for (let t=0;t<seconds;t+=1/60) { const now = search.step(1/60,speed); if (now) all.push(now); } return all; };
test('every step makes noise, most of it once the raion falls silent, and whoever stands still makes none',()=>{
  const loud = createSearch(dice(7)), quiet = () => { const search = createSearch(dice(7)); while (search.loud) search.step(1/60,0); return search; };
  run(loud,2,WALKS); assert.ok(loud.noise>0.2 && loud.noise<0.5); const was = loud.noise; run(loud,0.2,0); assert.ok(Math.abs(was-loud.noise-0.2*CALMS)<0.02); run(loud,3,0); assert.equal(loud.noise,0);
  const runs = createSearch(dice(7)); run(runs,0.5,3.6); assert.ok(runs.noise>was,'whoever runs makes more');
  const still = quiet(), steps = quiet(), full = quiet(); full.carry(1); assert.deepEqual(run(still,2,0),[]); run(steps,0.5,WALKS); run(full,0.5,WALKS); assert.ok(steps.noise>0.4 && full.noise>1.4*steps.noise,'a full bag rattles');
  // It begins anew, and one has a moment to stop.
  assert.deepEqual(run(steps,0.7,WALKS),['heard']); assert.ok(!steps.loud && steps.noise<0.1); assert.deepEqual(run(steps,0.6,WALKS),[]); assert.equal(run(steps,1.5,WALKS)[0],'heard');
});
test('whoever is heard for the third time has to run, and so does whoever is still there when the film ends',()=>{
  const search = createSearch(dice(7)), said = []; for (let n=0;n<FILLS;n++) { assert.equal(search.fills,n); for (let i=0;i<=1/SHAKEN[0];i++) search.shake(BOXES[0]); said.push(search.step(1/60,0)); } assert.deepEqual(said,['heard','heard','caught']);
  const slow = createSearch(dice(7)); let t = 0, now, last; while ((now = slow.step(1/60,0))!=='over') { if (now==='last') last = t; t += 1/60; assert.ok(t<2*TIME); } assert.ok(Math.abs(t-TIME)<0.1 && Math.abs(TIME-END-last)<0.1); assert.equal(slow.left,0);
  slow.more(); assert.equal(slow.left,MORE); const early = createSearch(dice(7)); early.more(); assert.equal(early.left,TIME);
});
test('every box is closed at first and may hold anything: the player, things to sell, left galoshes, what nobody would carry, or nothing',()=>{
  const where = BOXES.map(()=>new Set()), random = dice(31);
  for (let n=0;n<400;n++) {
    const search = createSearch(random); assert.equal(search.shaken.size,0); const found = BOXES.map(b=>search.shake(b)), much = what => found.filter(f=>f===what).length; found.forEach((f,i)=>where[i].add(f));
    const goods = found.filter(f=>LOOT[f] && f!==LEFT); assert.ok(goods.length===GOODS && new Set(goods).size===GOODS); assert.ok(much('right')===1 && much(LEFT)===LEFTS && JUNK.every(j=>much(j)===1) && much(NOTHING)===BOXES.length-1-GOODS-LEFTS-JUNK.length && much(NOTHING)>0);
    const id = found.indexOf(goods[0]); search.reach({ id },true); assert.ok(search.emptied.has(id)); search.reach({ id },false); assert.ok(!search.emptied.has(id));
  }
  where.forEach((seen,i)=>assert.equal(seen.size,Object.keys(LOOT).length+JUNK.length+1+(i>=NEAR),`box ${i}`));
});
test('things lie in the bag side by side, and one that has room for them all is found whenever there is one',()=>{
  const all = Object.keys(LOOT), room = BAG.wide*BAG.tall; let fit = 0;
  for (let n=0;n<2**all.length;n++) {
    const things = all.filter((_,i)=>n>>i&1), laid = pack(things), cells = things.reduce((sum,id)=>sum+LOOT[id][0]*LOOT[id][1],0); if (!laid) continue; fit++; assert.ok(cells<=room); assert.deepEqual(laid.map(l=>l.id).sort(),[...things].sort());
    const used = laid.flatMap(({ id,x,y })=>Array.from({ length:LOOT[id][0]*LOOT[id][1] },(_,i)=>{ const at = [x+i%LOOT[id][0],y+Math.floor(i/LOOT[id][0])]; assert.ok(at[0]<BAG.wide && at[1]<BAG.tall); return at.join(); })); assert.equal(new Set(used).size,cells);
  }
  assert.ok(fit>50 && pack([])); assert.ok(pack(['loot_telly','loot_walkman','loot_game']) && !pack(['loot_telly',LEFT]) && !pack(['loot_telly','loot_blank']));
});
