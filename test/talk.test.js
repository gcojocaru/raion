// Plays the chapter through without the picture, many times and in any order, and listens to how the neighbours begin.
import test from 'node:test';
import assert from 'node:assert/strict';
import places from '../world/places.js';
import { goesOn, holds, known, leads, lineAt, mountTalk, offered, opening, soon } from '../talk.js';
import { affords, purse } from '../pockets.js';
import { finished, settled } from '../journal.js';
import { CHAPTERS, flagsOf, peopleOf } from '../chapter.js';
import { GOODS, bought, onSale, stockFor } from '../world/goods.js';

const [first,second] = CHAPTERS, people = peopleOf(first,places.people), people2 = peopleOf(second,places.people);
function player(seed,chapter = first) {
  const flags = flagsOf(chapter,places.flags), people = peopleOf(chapter,places.people).filter(p=>p.talk);
  const random = () => (seed = seed*16807%2147483647)/2147483647, set = new Set(), told = new Set(), began = [], twice = [];
  const story = { has:id=>set.has(id),heard:(person,line)=>told.has(person+':'+line),over:id=>settled(flags,set,id),affords:id=>chapter===first || affords(flags,set,id) };
  const here = () => people.filter(p=>holds(p.if,story));
  // One talk, with any replies. Now and then the player walks away in the middle.
  function meet(person) {
    let line = opening(person,story); if (!line) return false;
    began.push({ person,line,again:story.heard(person.id,line.id),after:set.has('chapter_one'),set:new Set(set),waits:leads(person.talk,line,story) });
    // A line with a `to` goes on by itself, and back at one that was said in this talk only its replies come again, as in talk.js.
    const been = new Set();
    while (line) {
      const key = person.id+':'+line.id; if (told.has(key)) twice.push(key); told.add(key); been.add(line); const next = goesOn(person.talk,line,story); if (next && !known(person,next,story,been)) { line = next; continue; }
      const open = offered(next || line,story,person); if (!open.length || random()<0.05) break;
      const reply = open[Math.floor(random()*open.length)]; if (reply.set) set.add(reply.set); line = lineAt(person.talk,reply.to);
    }
    // Vasile pays before one gets to the counter (shopping.js).
    if (set.has('written')) set.add('paid');
    return true;
  }
  // What the player does at home, and main.js by itself.
  function home() {
    if (set.has('clothes')) set.add('clothes_home'); if (set.has('clothes') && random()<0.3) set.add('clothes_on'); if (set.has('radio') && random()<0.5) set.add('radio_home');
    if (finished(flags,set)) set.add('yard_known');
  }
  return { set,story,began,twice,here,meet,home,random };
}
// Whoever began with what they had already said. Only a question the story still waits for may come again, when the player walked away from it.
const again = p => p.began.filter(b=>b.again && !b.waits).map(b=>`${b.person.name} ${b.line.id}`);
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

test('in chapter 2 every order leads from tanti Liuba to the end of the queue, and nobody opens with a line one has heard',()=>{
  const ends = new Set();
  for (let seed=1;seed<=400;seed++) {
    const p = player(seed*7919,second), over = () => p.set.has('ira_ahead') || p.set.has('ira_behind'); wander(p,over,2000); assert.ok(over(),`${seed}: ${[...p.set]}`);
    for (const id of ['sugar_wanted','in_line']) assert.ok(p.set.has(id),id); assert.ok(!(p.set.has('ira_ahead') && p.set.has('ira_behind'))); ends.add([...p.set].at(-1));
    wander(p,()=>false,200); assert.deepEqual(p.here().filter(one=>opening(one,p.story)).map(one=>one.name),[]);
    assert.deepEqual(again(p),[],String(seed));
  }
  assert.equal(ends.size,2);
});

test('from every place in the queue the shop comes to its end, and nobody gets what is sold already or what they cannot pay',()=>{
  const ends = new Set();
  for (let seed=1;seed<=400;seed++) {
    const p = player(seed*7919,second), set = p.set, place = 1+seed%19, step = (id,...more) => { wander(p,()=>set.has(id),4000); assert.ok(set.has(id),`${seed} ${id}: ${[...set]}`); more.forEach(m=>set.add(m)); };
    // What queue-game.js and shopping.js set: it is eight, the door is open and one goes in, and later one walks home.
    wander(p,()=>set.has('ira_ahead') || set.has('ira_behind'),2000); for (const id of ['eight',...stockFor(place),'inside']) set.add(id); step('sugar','home'); step('sugar_got');
    for (const id of ['written','served']) assert.ok(set.has(id),id); const things = bought(id=>set.has(id));
    assert.ok(things.every(g=>place<=g.until) && things.reduce((sum,g)=>sum-(places.flags.find(f=>f.id===g.id).lei ?? 0),0)<=30,`${place}: ${things.map(g=>g.name)}`); assert.ok(purse(places.flags,set)>=0); assert.equal(set.has('cabbage'),place>10); assert.ok(place>10 || things.length); for (const g of things) ends.add(g.id);
    const where = ['tin_tamara','tin_sold','tin_liuba'].filter(id=>set.has(id)); assert.ok(where.length<=1 && (!where.length || set.has('tin_taken')),String(where)); if (where[0]) ends.add(where[0]);
    assert.deepEqual(again(p),[],String(seed));
  }
  assert.equal(ends.size,GOODS.length+3,[...ends].join());
  // Only the sugar is paid from the handkerchief.
  for (const g of GOODS) assert.equal(places.flags.find(f=>f.id===g.id).lei<0,g.id!=='kilo',g.id);
});

test('after chapter 2 Iurii sells what is left for the flat, for the money one still has, and in the end he has said it all',()=>{
  const sold = new Set(), said = new Set();
  for (let seed=1;seed<=800;seed++) {
    const p = player(seed*7919,second), { set } = p, place = 1+seed%19, iurii = people2.find(o=>o.id==='30');
    for (const id of ['sugar_wanted','in_line','ira_behind','eight',...stockFor(place),'inside','written','paid']) set.add(id); wander(p,()=>set.has('served'),4000); for (const id of ['sugar','home','sugar_got','chapter_two']) set.add(id);
    const before = new Set(set), from = p.began.length; p.twice.length = 0; for (let n=0;n<30;n++) { p.meet(iurii); assert.ok(purse(places.flags,set)>=0); }
    for (const g of GOODS) if (set.has(g.id) && !before.has(g.id)) { assert.ok(g.home && before.has(g.left),g.id); sold.add(g.id); }
    const began = p.began.slice(from); assert.ok(began.length,`place ${place}`); began.forEach(b=>said.add(b.line.id)); assert.deepEqual(began.filter(b=>b.again && !b.waits),[]);
    // Whoever can still pay for something may always come back, and nobody else hears a word again.
    const last = opening(iurii,p.story); assert.equal(!!last,GOODS.some(g=>onSale(g,id=>set.has(id)) && affords(places.flags,set,g.id)),`place ${place}: ${last?.id}`); assert.ok(p.twice.every(k=>!/:(W[1245678]|T_)/.test(k)),String(p.twice));
  }
  assert.ok(['W1','W2','W3','W7','W8','U4'].every(id=>said.has(id)),[...said].join()); assert.ok(sold.has('glasses') && sold.has('thermos'),[...sold].join());
});

test('nobody can buy the same thing twice, in the chapter or after it',()=>{
  const iurii = people2.find(o=>o.id==='30'), sells = iurii.talk.filter(l=>l.replies.some(r=>GOODS.some(g=>g.id===r.set))); assert.ok(sells.length>1);
  for (const over of [[],['served','sugar_got','chapter_two']]) for (const g of GOODS) for (const more of [[],[g.put],...(g.id==='tin_taken' ? [['tin_sold']] : [])]) {
    const set = new Set(['paid','inside','written',...GOODS.map(o=>o.left),...over,g.id,...more]), story = { has:id=>set.has(id),heard:()=>false,over:()=>false,affords:()=>true };
    assert.ok(!onSale(g,story.has),`${g.id} on the shelf`); for (const line of sells) assert.ok(offered(line,story,iurii).every(r=>r.set!==g.id),`${g.id} in ${line.id}`);
  }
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

test('a line that comes by itself passes on to the next one while it does not fit',()=>{
  const talk = [{ id:'1',to:'2' },{ id:'2',if:'f',next:'3' },{ id:'3' }], id = (...set) => goesOn(talk,talk[0],{ has:f=>set.includes(f) }).id;
  assert.deepEqual([id(),id('f'),goesOn(talk,talk[2],{ has:()=>true })],['3','2',undefined]);
});

test('a talk waits for F or a choice, however long that takes, and F never answers for the player',t=>{
  const waits = []; t.mock.method(globalThis,'setTimeout',(...what)=>waits.push(what)); t.after(()=>delete globalThis.document);
  const element = () => ({ children:[],dataset:{},append() {},appendChild(e) { this.children.push(e); return e; },replaceChildren(...all) { this.children = all; },get firstChild() { return this.children[0]; },focus() {},animate() {},click() { this.onclick(); } }); globalThis.document = { createElement:element };
  const story = { has:()=>false,heard:()=>false,over:()=>false,affords:()=>true,set() {} }, person = { id:'1',name:'Ira',talk:[{ id:'a',says:'A',replies:[],to:'b' },{ id:'b',says:'B',replies:[{ says:'Da.' }] }] }, talk = mountTalk(element(),story), press = (code,more) => talk.key({ code,key:code.at(-1).toLowerCase(),...more });
  talk.start(person); assert.equal(talk.line.id,'a'); assert.deepEqual(waits,[]); press('KeyF',{ repeat:true }); assert.equal(talk.line.id,'a','a key held down'); press('KeyF'); assert.equal(talk.line.id,'b'); press('KeyF'); assert.equal(talk.line.id,'b','F picks no answer'); press('Digit1'); assert.equal(talk.person,null);
});

test('from every line on no more recordings are fetched ahead than are kept, and the next ones are among them',()=>{
  // `recording` in world/sound.js keeps 64.
  for (const person of places.people) for (const line of person.talk ?? []) { const names = soon(person,line); assert.ok(new Set(names).size<=64,`${person.name} ${line.id}: ${names.length}`); if (line.sound) assert.equal(names[0],line.sound); }
});

test('the subtitle follows a reply without replacing the next choices or repeating a line',t=>{
  t.after(()=>delete globalThis.document);
  const element = () => ({ children:[],dataset:{},appendChild(e) { this.children.push(e); return e; },replaceChildren(...all) { this.children = all; },get firstChild() { return this.children[0]; },focus() {},animate() {},click() { this.onclick(); } });
  globalThis.document = { createElement:element };
  const el = element(), lines = [], story = { has:()=>false,heard:()=>false,over:()=>false,affords:()=>true };
  const talk = mountTalk(el,story,null,line=>lines.push(line?.id));
  talk.start({ id:'1',name:'Ira',talk:[{ id:'a',says:'A',replies:[{ says:'Da.',to:'b' }] },{ id:'b',by:'Andrei',says:'B',replies:[{ says:'Pa.' }] }] });
  talk.choose(0);
  const [name,words,buttons] = el.children, button = buttons.firstChild;
  assert.equal(name.textContent,'Eu'); assert.equal(words.textContent,'Da.');
  assert.equal(talk.line.id,'b');
  talk.caption(false);
  assert.equal(name.textContent,'Andrei'); assert.equal(words.textContent,'B');
  assert.equal(buttons.firstChild,button);
  talk.choose(0); talk.caption(false);
  assert.ok(el.hidden); assert.deepEqual(lines,['a','b',undefined]);
});
