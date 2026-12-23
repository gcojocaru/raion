// Plays the chapter through without the picture, many times and in any order, and listens to how the neighbours begin.
import test from 'node:test';
import assert from 'node:assert/strict';
import places from '../world/places.js';
import { holds, lineAt, offered, opening } from '../talk.js';
import { finished, settled } from '../journal.js';
import { CHAPTERS, flagsOf, peopleOf } from '../chapter.js';

const [first,second] = CHAPTERS, people = peopleOf(first,places.people);
function player(seed,chapter = first) {
  const flags = flagsOf(chapter,places.flags), people = peopleOf(chapter,places.people).filter(p=>p.talk);
  const random = () => (seed = seed*16807%2147483647)/2147483647, set = new Set(), told = new Set(), began = [], twice = [];
  const story = { has:id=>set.has(id),heard:(person,line)=>told.has(person+':'+line),over:id=>settled(flags,set,id),affords:()=>true };
  const here = () => people.filter(p=>holds(p.if,story));
  // One talk, with any replies. Now and then the player walks away in the middle.
  function meet(person) {
    let line = opening(person,story); if (!line) return false;
    began.push({ person,line,again:story.heard(person.id,line.id),after:set.has('chapter_one'),set:new Set(set) });
    while (line) {
      const key = person.id+':'+line.id; if (told.has(key)) twice.push(key); told.add(key); const open = offered(line,story,person); if (!open.length || random()<0.05) break;
      const reply = open[Math.floor(random()*open.length)]; if (reply.set) set.add(reply.set); line = lineAt(person.talk,reply.to);
    }
    return true;
  }
  // What the player does at home, and main.js by itself.
  function home() {
    if (set.has('clothes')) set.add('clothes_home'); if (set.has('clothes') && random()<0.3) set.add('clothes_on'); if (set.has('radio') && random()<0.5) set.add('radio_home');
    if (finished(flags,set)) set.add('yard_known');
  }
  return { set,story,began,twice,here,meet,home,random };
}
const wander = (p,until,most) => { for (let n=0;n<most && !until();n++) { const all = p.here(); p.meet(all[Math.floor(p.random()*all.length)]); p.home(); } };

test('the chapter always comes to its end, in whatever order one talks to people',()=>{
  for (let seed=1;seed<=400;seed++) { const p = player(seed*7919); wander(p,()=>p.set.has('chapter_one'),6000); assert.ok(p.set.has('chapter_one'),`${seed}: ${[...p.set]}`); }
});

test('once every errand is done nobody says the same line twice, and in the end they have all said everything',()=>{
  for (let seed=1;seed<=400;seed++) {
    const p = player(seed*7919); wander(p,()=>p.set.has('chapter_one'),6000);
    p.set.add('clothes_on'); p.twice.length = 0;
    for (let n=0;n<12;n++) for (const one of p.here()) p.meet(one);
    const late = p.began.filter(b=>b.after);
    assert.deepEqual(late.filter(b=>b.again).map(b=>`${b.person.name} ${b.line.id}`),[],String(seed));
    assert.deepEqual(p.twice,[],String(seed)); assert.ok(late.length>=15); assert.deepEqual(p.here().filter(one=>opening(one,p.story)).map(one=>one.name),[]);
    // Each of them has seen the snow.
    for (const one of p.here()) assert.ok(late.some(b=>b.person===one && b.line.if==='chapter_one'),one.name);
  }
});

test('in chapter 2 every order leads from tanti Liuba to the race, and nobody opens with a line one has heard',()=>{
  const ends = new Set();
  for (let seed=1;seed<=400;seed++) {
    const p = player(seed*7919,second), over = () => p.set.has('ira_ahead') || p.set.has('ira_behind'); wander(p,over,2000); assert.ok(over(),`${seed}: ${[...p.set]}`);
    for (const id of ['sugar_wanted','in_line']) assert.ok(p.set.has(id),id); assert.ok(!(p.set.has('ira_ahead') && p.set.has('ira_behind'))); ends.add([...p.set].at(-1));
    wander(p,()=>false,200); assert.deepEqual(p.here().filter(one=>opening(one,p.story)).map(one=>one.name),[]);
    // Only the question the story waits for may come again, when the player walked away from it.
    assert.deepEqual(p.began.filter(b=>b.again && !['L7','A19','R2'].includes(b.line.id)).map(b=>`${b.person.name} ${b.line.id}`),[],String(seed));
  }
  assert.equal(ends.size,2);
});

test('while there is still something to do, whoever it depends on can be talked to',()=>{
  const p = player(5), sandu = people.find(o=>o.name==='Sandu'), set = (...ids) => ids.forEach(id=>p.set.add(id));
  for (let n=0;n<9;n++) p.meet(sandu);
  assert.equal(opening(sandu,p.story),null); set('stand_up'); assert.ok(opening(sandu,p.story)); set('physics'); assert.equal(opening(sandu,p.story),null);
  // His other errands are over, he has said it all, and then the pillowcase comes up. He is the one who has it.
  const hush = () => { for (let n=0;n<20;n++) p.meet(sandu); assert.equal(opening(sandu,p.story),null); };
  set('key_wanted','key_found','key_back','physics_heard'); hush(); set('pillowcase_lost'); assert.equal(opening(sandu,p.story).if,'pillowcase_lost');
  set('pillowcase'); assert.equal(opening(sandu,p.story).if,'pillowcase'); hush(); set('pillowcase_told'); assert.equal(opening(sandu,p.story).if,'pillowcase_told');
  // A question that was answered is not asked again.
  set('key_wanted','key_found'); assert.ok(sandu.talk.every(l=>offered(l,p.story).every(r=>r.to!=='4')));
});

test('a line passes on to its next only once it was heard, past those that do not fit, and a circle does no harm',()=>{
  const line = (id,more) => ({ id,says:'',replies:[],...more }), heard = new Set(), set = new Set(), story = { has:id=>set.has(id),heard:(_,id)=>heard.has(id),over:()=>false,affords:()=>true };
  const at = talk => opening({ id:'a',talk },story)?.id ?? null, row = [line('1',{ next:'2' }),line('2',{ if:'f',next:'3' }),line('3')];
  assert.equal(at(row),'1'); heard.add('1'); assert.equal(at(row),'3'); set.add('f'); assert.equal(at(row),'2'); heard.add('2').add('3'); assert.equal(at(row),null);
  // Without a next line somebody repeats themselves, and a reply that still leads somewhere keeps the last one open.
  assert.equal(at([line('1')]),'1'); assert.equal(at([line('1',{ next:'3' }),line('3',{ replies:[{ says:'',to:'4' }] }),line('4',{ replies:[{ says:'',set:'g' }] })]),'3');
  assert.ok(at([line('1',{ next:'2' }),line('2',{ next:'1' })]));
});
