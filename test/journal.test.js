import test from 'node:test';
import assert from 'node:assert/strict';
import places from '../world/places.js';
import { checkPlaces } from '../tools/places-file.mjs';
import { quests, countQuests, current, finished, changes } from '../journal.js';
import { LESSONS, lesson, unseen } from '../lessons.js';
import { fresh, rowsOf, sugarReport, titleOf } from '../report.js';
import { CHAPTERS, flagsOf } from '../chapter.js';

const flags = flagsOf(CHAPTERS[0],places.flags), ends = flags.filter(f=>f.ends).map(f=>f.id);

test('an errand opens, moves on and finishes, in whatever order one hears of it',()=>{
  const at = (...set) => quests(flags,new Set(set))[0];
  assert.equal(quests(flags,new Set()).length,0);
  assert.deepEqual([at('key_heard').notes.length,at('key_heard','key_wanted').notes.length,at('key_wanted').done,at('key_wanted','key_back').done],[1,2,false,true]);
  // Marcel tells of the car after Vasile has already asked: what to do now stays the same.
  assert.equal(at('key_wanted','key_heard').notes.at(-1),flags.find(f=>f.id==='key_wanted').note);
  assert.equal(current(flags,new Set(['key_wanted','andrei'])).name,'O oră la ostanofcă');
  assert.equal(current(flags,new Set(['key_wanted','andrei','key_found'])).name,'Cliuciu’ de 13');
  assert.equal(current(flags,new Set(['key_back'])).name,undefined);
});

test('a finished errand is told apart from a new note, and only once',()=>{
  const at = (...set) => quests(flags,new Set(set)), name = 'Cliuciu’ de 13';
  assert.deepEqual(changes([],at('key_heard')),[{ name,done:false }]);
  assert.deepEqual(changes(at('key_heard'),at('key_heard','key_wanted')),[{ name,done:false }]);
  assert.deepEqual(changes(at('key_wanted'),at('key_wanted','key_back')),[{ name,done:true }]);
  assert.deepEqual(changes(at('key_back'),at('key_back')),[]);
  assert.deepEqual(changes(at('key_back'),at('key_back','andrei')).map(c=>c.done),[false]);
});

test('every errand can be finished, and the chapter is over with the last, told or kept quiet',()=>{
  assert.equal(countQuests(flags),5); assert.equal(new Set(flags.filter(f=>f.ends).map(f=>f.quest)).size,5);
  for (const secret of ['pillowcase_told','pillowcase_quiet']) {
    const set = new Set(ends.filter(id=>!id.startsWith('pillowcase'))); assert.equal(finished(flags,set),false);
    assert.equal(finished(flags,set.add(secret)),true);
  }
  assert.equal(finished([],new Set()),false);
  // The letter is not the end of its errand: tanti Liuba still has something to give.
  assert.equal(finished(flags,new Set([...ends.filter(id=>id!=='clothes'),'letter_told'])),false);
  // Whatever finishes an errand is really said by someone, and so is the end. Only the radio is put on its table without a word (main.js).
  const said = places.people.flatMap(p=>p.talk ?? []).flatMap(l=>l.replies.map(r=>r.set));
  for (const id of [...flags.filter(f=>f.quest && f.id!=='radio_home').map(f=>f.id),'chapter_one']) assert.ok(said.includes(id),id);
});

test('a hint waits for its moment and goes once it is learned',()=>{
  const known = new Set(), seen = unseen(), now = () => lesson(known,seen)?.id;
  assert.equal(now(),'walk'); seen.walked = 3; assert.equal(now(),'look'); seen.turned = 1; assert.equal(now(),'door'); seen.home = false; seen.talking = true; assert.equal(now(),'reply');
  seen.replies = 1; assert.equal(now(),undefined); seen.talking = false; assert.equal(now(),undefined);
  seen.notes = 1; assert.equal(now(),'journal'); seen.opened = 1; assert.equal(now(),'jog'); seen.items = 1; assert.equal(now(),'pockets'); seen.pocketed = 1; assert.equal(now(),'jog'); seen.jogged = 5; assert.equal(now(),undefined);
  // Whoever has a torch hears of it in the dark, of each kind once, and of the watch when they need no torch.
  seen.torch = true; assert.equal(now(),'torch'); seen.shone = true; assert.equal(now(),undefined); seen.squeezed = true; assert.equal(now(),'squeeze'); seen.pumped = true; assert.equal(now(),undefined); seen.torch = false; seen.watch = true; assert.equal(now(),'watch'); seen.looked = true; assert.equal(now(),undefined);
  seen.camera = true; assert.equal(now(),'camera'); seen.taken = true; assert.equal(now(),undefined);
  seen.hour = true; assert.equal(now(),'socks'); seen.held = true; assert.equal(now(),undefined); seen.scissors = true; assert.equal(now(),'oilcloth'); seen.cut = true; assert.equal(now(),undefined); seen.roll = true; assert.equal(now(),'roll'); seen.carried = true; assert.equal(now(),undefined); seen.lamp = true; assert.equal(now(),'lamp'); seen.lit = true; assert.equal(now(),undefined); seen.pots = true; assert.equal(now(),'pots'); seen.knocked = true; assert.equal(now(),undefined); seen.jars = true; assert.equal(now(),'jars'); seen.closed = true; assert.equal(now(),undefined); seen.apples = true; assert.equal(now(),'apples'); seen.peeled = true; assert.equal(now(),undefined); seen.cabbage = true; assert.equal(now(),'cabbage'); seen.catches = true; assert.equal(now(),undefined); seen.lies = true; assert.equal(now(),'finger'); seen.rose = true; assert.equal(now(),undefined);
  seen.flowers = true; assert.equal(now(),'flower'); seen.gave = true; assert.equal(now(),undefined);
  // A hot sausage comes before the seeds, and is for outside too.
  seen.home = false; seen.sausage = seen.fruit = seen.seeds = true; assert.equal(now(),'sausage'); seen.bitten = true; assert.equal(now(),'fruit'); seen.crunched = true; assert.equal(now(),'seeds'); seen.sausage = seen.fruit = seen.seeds = false; assert.equal(now(),undefined);
  // So are the galoshes, until he has stepped into a puddle in them.
  seen.home = true; seen.galoshes = true; assert.equal(now(),undefined); seen.home = false; assert.equal(now(),'galoshes'); seen.waded = true; assert.equal(now(),undefined);
  // At the bazaar the line of chalk is explained to whoever stands near it, and the sprint while they run.
  seen.chalk = true; assert.equal(now(),'chalk'); seen.raced = true; assert.equal(now(),undefined); seen.lap = true; assert.equal(now(),'sprint'); seen.sprinted = true; assert.equal(now(),undefined);
  // The seeds are for outside, and the paper they were in is there to be read.
  seen.home = true; seen.seeds = true; assert.equal(now(),undefined); seen.home = false; assert.equal(now(),'seeds'); seen.munched = true; assert.equal(now(),undefined); seen.scrap = true; assert.equal(now(),'scrap'); seen.read = true; assert.equal(now(),undefined);
  assert.equal(known.size,LESSONS.length);
});

test('the report counts in words and finds a fitting title',()=>{
  const stats = { ...fresh(),seconds:840,metres:1234,jogged:400,replies:48,talks:{ Marcel:3,Lena:1 } }, much = rowsOf(stats,15,false).map(r=>r[1]);
  assert.deepEqual(much,['14 minute','1,2 km','2 din 15','48 de vorbe','Marcel','Ai zis','0 lei']);
  assert.deepEqual(rowsOf({ ...stats,seconds:20,replies:101,metres:996 },15,true).map(r=>r[1]).filter((_,i)=>[0,1,3,5].includes(i)),['Un minut','1,0 km','101 vorbe','Ai tăcut']);
  assert.deepEqual([titleOf(stats,2,true),titleOf({ ...stats,jogged:900 },15,true),titleOf(stats,15,true),titleOf(stats,15,false)],['Gura ogrăzii','Sportivu’','Mormînt','Om de-al nostru']);
  assert.equal(rowsOf(fresh(),15,false).length,6);
});

test('the report of the second morning says what one has bought, where the tin is, and how one stood in the queue',()=>{
  const told = (place,seen,...set) => { const { rows,title } = sugarReport({ place,seen },id=>set.includes(id)), row = name => rows.find(r=>r[0]===name)?.[1]; return [row('La opt erai'),row('Te-au văzut'),row('Ai cumpărat'),row('Pentru casă'),row('Zgușonca'),row('Zahăr'),title]; };
  assert.deepEqual(told(1,0,'tin','left_tin','tin_taken','carpet','kilo'),['Primu’','Niciodată','Covor, zgușoncă, zahăr','Un lucru','Pe poliță','Două chile','Statuie']);
  assert.deepEqual(told(1,1,'tin','left_tin','tin_taken','tin_sold'),['Primu’','O dată','Zgușoncă',undefined,'5 lei','Un chil','Primu’ cu picioare']);
  assert.deepEqual(told(8,3,'cloth','runner'),['Al 8-lea','3 ori','Cleioncă, dorojcă','2 lucruri','La Vitalik','Un chil','Gospodar']);
  assert.deepEqual(told(15,2,'cabbage').slice(2),['Varză de mare',undefined,'La Vitalik','Un chil','Om de varză']);
});

test('a flag with a broken note is not saved',()=>{
  const save = more => () => checkPlaces({ people:[],props:[],flags:[{ id:'f',name:'F',...more }] });
  for (const good of [{},{ note:'a' },{ quest:'Q',note:'a',ends:true }]) assert.doesNotThrow(save(good));
  for (const bad of [{ quest:'Q' },{ note:1 },{ quest:1,note:'a' },{ note:'a',ends:'yes' }]) assert.throws(save(bad),TypeError);
});
