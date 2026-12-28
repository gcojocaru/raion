// The two on the stairs of chapter 3: their talk begins by itself, comes to its end whatever one says, and then they are off to the garages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTING, PAIR, SLOWER, createAmbush } from '../ambush.js';
import { ACTS } from '../character/acts.js';
import { CHAPTERS, flagsOf, peopleOf } from '../chapter.js';
import { goesOn, known, lineAt, offered, opening } from '../talk.js';
import { current,settled } from '../journal.js';
import { ENTRY, BACK, HALF, HOME, stairAt } from '../world/stair-plan.js';
import { posted } from '../world/depot-plan.js';
import { headFor, JOG } from '../walk.js';
import { checkPlaces } from '../tools/places-file.mjs';
import places from '../world/places.js';

const third = CHAPTERS[2], cast = peopleOf(third,places.people), flags = flagsOf(third,places.flags), [vadic,jora] = PAIR.map(name=>peopleOf(third,places.people).find(p=>p.name===name)), { talk } = vadic;
const fresh = (...ids) => { const set = new Set(ids), told = new Set(); return { set,told,has:id=>set.has(id),heard:(person,line)=>told.has(person+':'+line),over:id=>settled(flags,set,id),affords:()=>true }; };
// One talk. `answer` picks a reply, or nothing to walk away. Gives back what was said.
function meet(story,answer) {
  const said = [], been = new Set(); let line = opening(vadic,story);
  while (line) {
    said.push(line.id); story.told.add(vadic.id+':'+line.id); been.add(line); const next = goesOn(talk,line,story); if (next && !known(vadic,next,story,been)) { line = next; continue; }
    const open = offered(line,story,vadic), reply = open.length ? answer(open,line) : null; if (!reply) break; if (reply.set) story.set.add(reply.set); line = lineAt(talk,reply.to);
  }
  return said;
}
const dice = seed => () => (seed = seed*16807%2147483647)/2147483647;

test('whatever one answers, the talk leads to a cassette and to the plan, and nobody says a line twice',()=>{
  const heard = new Set(), ways = new Set();
  for (let seed=1;seed<=600;seed++) {
    const story = fresh(), random = dice(seed*7919), said = []; let talks = 0;
    while (!story.has('depot_plan')) { assert.ok(++talks<=2,`${seed}: ${said}`); said.push(...meet(story,open=>open[Math.floor(random()*open.length)])); }
    assert.equal(new Set(said).size,said.length,said.join()); assert.equal(story.has('rap')+story.has('rock'),1); for (const id of said) heard.add(id); ways.add(said.join());
  }
  assert.deepEqual(talk.map(l=>l.id).filter(id=>id[0]==='S' && !heard.has(id)),['S47'],'what nobody hears on the stairs'); assert.ok(ways.size>50);
});
test('whoever walks away in the middle can come back and still gets to the plan',()=>{
  for (let seed=1;seed<=400;seed++) {
    const story = fresh(), random = dice(seed*7919); let talks = 0;
    while (!story.has('depot_plan')) { assert.ok(++talks<200,`${seed}: ${[...story.told].at(-1)}`); assert.ok(opening(vadic,story),`${seed}: silent after ${[...story.told].at(-1)}`); meet(story,open=>random()<0.25 ? null : open[Math.floor(random()*open.length)]); }
  }
});
test('without the key they say so once, and once the garage is open not at all',()=>{
  const story = fresh('rap','depot_plan'), first = open => open[0]; assert.deepEqual(meet(story,first),['S47']); assert.equal(opening(vadic,story),null);
  assert.equal(opening(vadic,fresh('rock','depot_plan','key_again')).id,'G1'); assert.equal(opening(vadic,fresh('rock','depot_plan','key_again','depot_go')),null);
});
test('whoever is only heard is nowhere in the yard, and speaks only in the talks of others',()=>{
  const mother = places.people.filter(p=>p.unseen); assert.deepEqual(mother.map(p=>p.name),['Mama lu’ Vadic','Paznicu’','Cineva din drum','Caseta','Raionu’']); assert.ok(!peopleOf(third,places.people).some(p=>p.unseen)); assert.ok(mother[0].height>vadic.height+3);
  assert.equal(talk.filter(l=>l.by===mother[0].name).length,1);
  const broken = change => { const copy = structuredClone(places); Object.assign(copy.people.find(p=>p.unseen),change); return ()=>checkPlaces(copy); };
  assert.throws(broken({ unseen:'yes' }),TypeError); assert.throws(broken({ talk:[{ id:'a',says:'A',replies:[] }] }),TypeError);
});
test('before the talk on the stairs the note in the corner sends nobody to Marcel, who has nothing to say yet',()=>{
  assert.equal(opening(cast.find(p=>p.name==='Marcel'),fresh()),null); assert.doesNotMatch(current(flags,new Set(),third.idle).note,/Marcel/);
});

test('they begin by themselves, only together and only once, and run as soon as there is a plan',()=>{
  const story = fresh(), folk = { all:new Map([vadic,jora].map(person=>[person.id,{ person,here:true,at:{ x:person.x,z:person.z,height:person.height } }])),near:()=>close ? vadic : null }, calls = []; let close = false;
  const game = { chapter:third,mode:'walk',ready:true,stop:'yard',talking:false,story,walker:{},folk,speak:who=>calls.push(who.name),restage(walk) { calls.push(walk); for (const one of folk.all.values()) one.person = posted(one.person,story); } }, { step } = createAmbush(game);
  step(); assert.deepEqual(calls,[]); close = true; folk.all.get(jora.id).here = false; step(); assert.deepEqual(calls,[]); folk.all.get(jora.id).here = true;
  for (const wrong of [{ mode:'build' },{ ready:false },{ stop:'quarter' },{ chapter:CHAPTERS[1] }]) { const right = { ...game }; Object.assign(game,wrong); step(); Object.assign(game,right); } assert.deepEqual(calls,[]);
  step(); assert.deepEqual(calls,['Vadic']); story.told.add(vadic.id+':'+talk[0].id); step(); assert.equal(calls.length,1);
  story.set.add('depot_plan'); step(); step(); assert.deepEqual(calls,['Vadic',true]);
  // With the key in his pocket the hero finds nobody at the stop any more.
  story.set.add('key_again'); step(); assert.deepEqual(calls,['Vadic',true,undefined]); assert.ok([...folk.all.values()].every(o=>o.person.place==='quarter'));
});
test('Marcel begins by himself when one comes out of the door, once, and not when one goes in',()=>{
  const story = fresh('rap','depot_plan'), marcel = cast.find(p=>p.name==='Marcel'), calls = [], walker = { x:ENTRY.x,z:ENTRY.z+0.6,height:0.9 }, game = { chapter:third,mode:'walk',ready:true,stop:'yard',talking:false,story,walker,folk:{ all:new Map([[marcel.id,{ person:marcel,here:true }]]),near:()=>vadic },speak:who=>calls.push(who.name) }, { step } = createAmbush(game);
  const walk = (...out) => { for (const o of out) { walker.z = ENTRY.z+o; step(); } }; walk(0.6,0.1,-0.3); assert.deepEqual(calls,[]); walk(-0.1,0.1); assert.deepEqual(calls,['Marcel']);
  story.told.add(marcel.id+':'+marcel.talk[0].id); walk(-0.3,0.2); assert.equal(calls.length,1);
});
test('by the window they do with their hands what they say, look at whom they mean, and wait in between',()=>{
  const two = [vadic,jora].map(person=>({ person,here:true,at:{ x:person.x,z:person.z,height:person.height } })), game = { chapter:third,mode:'walk',ready:true,stop:'yard',talking:true,story:fresh(),walker:{},folk:{ all:new Map(two.map(o=>[o.person.id,o])) },sound:{ on:true,speaking:'me' },talk:{ person:vadic,line:null } }, { step } = createAmbush(game), says = id => { game.talk.line = talk.find(l=>l.id===id); game.sound.speaking = 'me'; step(0.1); };
  for (const [id,[act]] of Object.entries(ACTING)) { assert.ok(talk.some(l=>l.id===id),id); assert.ok(Object.hasOwn(ACTS,act),act); }
  says('S3'); assert.deepEqual(two.map(o=>o.act),['cross','behind'],'the player answers first'); game.sound.speaking = 'them'; step(0.1); assert.equal(two[0].act,'scold'); assert.equal(two[0].meets,two[1]); assert.equal(two[1].meets,two[0],'the other looks back'); assert.equal(two[1].act,'behind');
  // „Ține-mă, Jora!” is only the end of what he says.
  says('S21'); game.sound.speaking = 'them'; step(0.1); assert.ok(!two[0].meets); for (let i=0;i<60;i++) step(0.1); assert.equal(two[0].meets,two[1]);
  game.sound.speaking = null; step(0.1); assert.equal(two[0].act,'cross'); says('S2'); game.sound.speaking = 'them'; step(0.1); assert.deepEqual(two.map(o=>o.act),['cross','wave']);
  game.talking = false; game.speak = () => {}; game.folk.near = () => null; step(); assert.ok(two.every(o=>o.act===undefined && !o.meets));
});
test('until somebody comes down they lean on the wall and look at nobody, then one looks up after the other, and in the talk they stand off the wall',()=>{
  const two = [vadic,jora].map(person=>({ person,here:true,at:{ x:person.x,z:person.z,height:person.height },held:{ thing:{ visible:true } } })), walker = { x:HOME.door,z:HOME.near+4,height:HOME.height }, game = { chapter:third,mode:'walk',ready:true,stop:'yard',talking:false,story:fresh(),walker,speak() {},folk:{ all:new Map(two.map(o=>[o.person.id,o])),near:()=>null },sound:{},talk:{ person:vadic,line:null } }, { step } = createAmbush(game), looks = () => two.map(o=>!!o.stares && !o.blind);
  assert.ok(two.every(o=>o.person.act.startsWith('lean'))); step(0.1); assert.deepEqual(looks(),[false,false]); assert.ok(two.every(o=>o.blind));
  Object.assign(walker,{ x:6.4,z:-29.5,height:4.3 }); step(0.1); assert.deepEqual(looks(),[true,false]); step(SLOWER); assert.deepEqual(looks(),[true,true]); assert.ok(two.every(o=>o.at.x===o.person.x && o.held.thing.visible));
  game.talking = true; game.talk.line = talk.find(l=>l.id==='S1'); for (let i=0;i<20;i++) step(0.1); step(0.1); assert.ok(two.every(o=>o.at.x<o.person.x-0.2 && !o.held.thing.visible && !o.act.startsWith('lean')));
  game.talking = false; for (let i=0;i<20;i++) step(0.1); assert.ok(two.every(o=>o.at.x===o.person.x && o.act===undefined && o.held.thing.visible));
});
test('they get down the stairs and out by the door on their own feet, one behind the other',()=>{
  const story = fresh('depot_plan'), side = Math.abs, yard = { left:-49,right:55,far:-23.6,near:45,farAt:x=>side(x-ENTRY.x)<HALF ? ENTRY.z-BACK : -23.6 };
  const two = [vadic,jora].map(from=>({ to:posted(from,story),at:{ x:from.x,z:from.z,heading:from.turn,speed:0,height:from.height,leg:0 },been:[from.height] }));
  for (let s=0;s<60 && two.some(o=>!o.there);s+=1/60) for (const one of two) if (!one.there) {
    const { at,to,been } = one; one.there = headFor(at,1/60,[...to.way,to],{ pace:JOG,solids:[],yard }); at.height = stairAt(at.x,at.z,at.height).height;
    assert.ok(Math.abs(at.height-been.at(-1))<0.2,`a step of ${(at.height-been.at(-1)).toFixed(2)} m at ${at.x.toFixed(1)}, ${at.z.toFixed(1)}`); assert.ok(at.height<=been.at(-1)+0.02,'they go up again'); been.push(at.height); one.took = s;
  }
  for (const { at,to,there,took } of two) { assert.ok(there && took<40,`${to.name} after ${took} s`); assert.ok(at.height===0 && Math.hypot(at.x-to.x,at.z-to.z)<0.25); }
});
