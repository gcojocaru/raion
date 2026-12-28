import test from 'node:test';
import assert from 'node:assert/strict';
import { CHATTER, createChatter, linger } from '../chatter.js';
import places from '../world/places.js';
import voices from '../world/find-voices.js';
import { moodOf } from '../mood.js';

const nameOf = id => places.people.find(p=>p.id===id).name;
// A yard with everybody in it, and somebody who walks about.
function yard({ files = {},flags = [],gone = [],chapter = 1 } = {}) {
  const folk = new Map(places.people.filter(p=>(p.chapter ?? 1)===chapter).map(person=>[person.id,{ person,here:!gone.includes(person.id),at:{ x:person.x,z:person.z,height:0 } }])), set = new Set(flags), over = new Set(), played = []; let end;
  const chatter = createChatter({ find:id=>folk.get(id),story:{ has:id=>set.has(id) },heard:id=>over.has(id),keep:id=>over.add(id),files,prepare() {},say:(file,at)=>{ played.push([file,at]); return new Promise(done=>{ end = done; }); } });
  // Lets some time pass, and says what was read meanwhile.
  const wait = (seconds,at,free = true) => { const read = []; for (let t=0;t<seconds;t+=0.1) { chatter.step(0.1,free,at); if (chatter.says && read.at(-1)!==chatter.says) read.push(chatter.says); } return read; };
  return { chatter,folk,set,over,played,wait,finish:()=>end() };
}
const garages = { x:-32,z:30 }, away = { x:20,z:0 };

test('two neighbours say each exchange once, in turn, and only to somebody near',()=>{
  const { wait,over,chatter,folk } = yard(); assert.deepEqual(wait(20,away),[]); assert.equal(over.size,0);
  chatter.step(0.1,true,garages); assert.equal(folk.get('17').heeds,folk.get('16')); assert.equal(chatter.tone('17'),'proud, cheerful'); assert.equal(chatter.tone('16'),null);
  assert.deepEqual(wait(30,garages),['Vitalik: „Într-un an, la Moscova, îmi iau Volgă.”','Sandu: „Da’ benzină?”','Vitalik: „Acolo este.”','Sandu: „Atunci adă și mie. O butîlcă.”']);
  assert.equal(folk.get('17').heeds,null); assert.deepEqual([...over],['volga']); assert.deepEqual(wait(60,garages),[]);
});

test('a talk cuts them short: they go on after it with the line that was lost, but not much later',()=>{
  const one = yard(); one.wait(1,garages); assert.deepEqual(one.wait(5,garages,false),[]); assert.equal(one.wait(30,garages).length,4);
  const two = yard(); two.wait(1,garages); two.wait(40,garages,false); assert.deepEqual(two.wait(60,garages),[]);
  const three = yard(); three.wait(1,garages); assert.deepEqual(three.wait(3,away),[]); three.chatter.stop(); assert.equal(three.chatter.says,'');
});

test('a recording is heard to its end from where they stand, and the next line waits for it',async()=>{
  const files = { 'Vitalik: Într-un an, la Moscova, îmi iau Volgă.':'a.mp3' }, { wait,played,finish,folk } = yard({ files });
  assert.equal(wait(12,garages).length,1); assert.deepEqual(played,[['a.mp3',folk.get('17').at]]); finish(); await null; await null; assert.equal(wait(12,garages).at(-1),'Sandu: „Atunci adă și mie. O butîlcă.”');
});

test('they know how the story stands',()=>{
  const shop = { x:34,z:17 }, talks = (at,how) => { const y = yard(how); y.wait(60,at); return [...y.over]; };
  assert.deepEqual(talks(shop,{}),['flowers']);
  // Nobody speaks of Ira while she can still hear it.
  assert.deepEqual(talks(shop,{ flags:['ira_told'] }).includes('gum'),false); assert.ok(talks(shop,{ flags:['ira_told'],gone:['5'] }).includes('gum'));
  const car = { x:-15,z:-15 }; assert.ok(talks(car,{}).includes('car')); assert.ok(!talks(car,{ flags:['key_back'] }).includes('car'));
  assert.deepEqual(talks({ x:20,z:40 },{ gone:['11'] }),[]); assert.deepEqual(talks({ x:20,z:40 },{ gone:['9'] }),['soap']);
  const line = { x:36,z:11 }; assert.deepEqual(talks(line,{ chapter:2 }).sort(),['moscow','oil']); assert.deepEqual(talks(line,{ chapter:2,flags:['eight'] }),[]);
});

test('everybody who talks is in the same chapter, near the other, and has a voice and a face for it',()=>{
  assert.equal(new Set(CHATTER.map(c=>c.id)).size,CHATTER.length);
  for (const { id,who,gone,lines,if:when = '' } of CHATTER) {
    const [a,b] = who.map(w=>places.people.find(p=>p.id===w)); assert.ok(a.voice && b.voice,id); assert.equal(a.chapter,b.chapter,id); assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<9.5,id); if (gone) assert.ok(nameOf(gone),id);
    for (const flag of when.match(/\w+/g) ?? []) assert.ok(places.flags.some(f=>f.id===flag),flag);
    for (const [n,text,tone] of lines) { assert.ok(n===0 || n===1); assert.ok(moodOf(tone),tone); assert.ok(linger(text)>1.4 && linger(text)<5,text); }
  }
});

test('whatever they say is heard: `npm run voices` makes the recordings that are missing',()=>{
  assert.deepEqual(CHATTER.flatMap(({ who,lines })=>lines.map(([n,text])=>nameOf(who[n])+': '+text)).filter(said=>!voices[said]),[]);
});

test('the listener reacts to each turn and never borrows the speaker’s lips',()=>{
  const { chatter } = yard(), sound = { mouth:()=>[0.42,0.3] };
  chatter.step(0.1,true,garages);
  const speaker = chatter.part('17',sound), listener = chatter.part('16',sound);
  assert.equal(listener.listening,speaker.line);
  assert.equal(listener.heard,speaker.tone);
  assert.equal(listener.lips,undefined);
  assert.equal(chatter.part('1',sound),null);
  chatter.step(0.1,false,garages);
  assert.equal(chatter.part('16',sound),null);
  chatter.step(0.1,true,garages);
  chatter.step(6,true,garages);
  assert.deepEqual(chatter.part('16',sound).lips,sound.mouth());
  assert.equal(chatter.part('17',sound).listening,chatter.part('16',sound).line);
});

test('the gossip waits until Natașa returns from the canopy',()=>{
  for (const [id,how] of [['flowers',{}],['gum',{ flags:['ira_told'],gone:['5'] }]]) {
    const { folk,wait,over } = yard(how), smoker = folk.get('6'), shop = { x:34,z:17 };
    smoker.at = { x:38.1,z:24.4 };
    wait(10,shop);
    assert.ok(!over.has(id));
    smoker.at = smoker.person;
    wait(1,shop);
    assert.ok(over.has(id));
  }
});
