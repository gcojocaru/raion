import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import places from '../world/places.js';
import { checkPlaces, printPlaces, soundName } from '../tools/places-file.mjs';
import { holds, opening } from '../talk.js';
import { heard, stories } from '../tools/story-map.js';
import { spare, spoken, textsOf } from '../tools/sound-sheet.js';
import { speak } from '../tools/voice.mjs';
import { stroll, headFor, JOG, STROLL } from '../walk.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { PROPS, footprint } = await import('../world/props.js'), { seatNear } = await import('../world/seats.js');
const { carriage, homes } = await import('../character/posture.js'), { createTread } = await import('../character/tread.js'), { ACTS, low } = await import('../character/acts.js');

test('the saved yard is what the editor would write, and only holds props that exist',()=>{
  assert.equal(readFileSync('world/places.js','utf8'),printPlaces(checkPlaces(places)));
  for (const p of places.props) assert.ok(PROPS[p.kind],p.kind);
});

test('every line and every reply has its recording: nobody speaks in silence',()=>{
  assert.deepEqual(textsOf(places.people).filter(({ of })=>!of.sound || !existsSync('sounds/talk/'+of.sound)).map(({ person,of })=>`${person.name}: ${of.says}`),[]);
});

test('a broken yard is not saved',()=>{
  const person = { id:'1',name:'Ana',x:0,z:0,turn:0,look:{} }, line = { id:'1',says:'Bună!',replies:[{ says:'Pa.' }] };
  const yard = (people,props = [],flags = [{ id:'f',name:'Gave him a cigarette' }]) => () => checkPlaces({ people,props,flags });
  const says = (line,reply = {}) => yard([{ ...person,talk:[{ ...line,id:'1',says:'',replies:[{ says:'',...reply }] }] }]);
  assert.doesNotThrow(says({ if:'!f' },{ set:'f',if:'f' }));
  assert.doesNotThrow(yard([{ ...person,walk:[{ x:1,z:0,turn:0 },{ x:1,z:1,turn:0,wait:3 }] }]));
  for (const broken of [{ walk:[] },{ walk:[{ x:1,z:0 }] },{ walk:[{ x:1,z:0,turn:0,wait:'3' }] },{ act:'sit',walk:[{ x:1,z:0,turn:0 }] }]) assert.throws(yard([{ ...person,...broken }]),/stop of their walk/);
  assert.doesNotThrow(yard([{ ...person,talk:[line] }],[{ id:'1',kind:'bin',x:1,z:2,turn:0 }]));
  assert.doesNotThrow(yard([{ ...person,if:'!f' }]));
  assert.doesNotThrow(yard([{ ...person,act:'smoke',notes:'Lives at 3' }]));
  assert.throws(()=>checkPlaces({ people:[],props:[],lore:1 }),TypeError); assert.throws(yard([{ ...person,notes:1 }]),TypeError);
  for (const bad of [yard([{ ...person,act:'juggle' }]),yard([{ ...person,if:'g' }]),says({ if:'g' }),says({},{ set:'g' }),says({},{ if:'!g' }),yard([],[],[{ id:'f' }]),yard(),yard([person,person]),yard([{ ...person,x:NaN }]),yard([{ ...person,look:null }]),yard([{ ...person,talk:[{ ...line,replies:[{ says:'Da',to:'7' }] }] }]),
    yard([],[{ id:'1',kind:'bin',x:1,z:2 }]),yard([],[{ id:'1',kind:'car',x:1,z:2,turn:0,colour:'red' }])]) assert.throws(bad,TypeError);
});

test('a sound is kept under a plain name, and a line can only ask for such a name',()=>{
  assert.deepEqual(['Bădia Vasile – 1.MP3','../../main.wav','….ogg','voce.2.m4a'].map(soundName),['badia-vasile-1.mp3','main.wav','sound.ogg','voce-2.m4a']);
  for (const bad of ['','a.js','mp3']) assert.throws(()=>soundName(bad),TypeError);
  const yard = (sound,answer) => () => checkPlaces({ people:[{ id:'1',name:'Ana',x:0,z:0,turn:0,look:{},talk:[{ id:'1',says:'',sound,replies:[{ says:'',sound:answer }] }] }],props:[] });
  assert.doesNotThrow(yard('a-1.mp3','b.wav')); for (const bad of ['../a.mp3','a.js','',3]) { assert.throws(yard(bad),TypeError); assert.throws(yard(undefined,bad),TypeError); }
});

test('how a text is said goes to the voice in brackets, and cannot bring its own',()=>{
  assert.deepEqual([spoken({ says:'Da.',tone:'tired, sighs' }),spoken({ says:'Da.' })],['[tired, sighs] Da.','Da.']);
  const yard = (tone,answer) => () => checkPlaces({ people:[{ id:'1',name:'Ana',x:0,z:0,turn:0,look:{},talk:[{ id:'1',says:'',tone,replies:[{ says:'',tone:answer }] }] }],props:[] });
  assert.doesNotThrow(yard('tired','laughs')); for (const bad of ['','a] b','a'.repeat(101),3]) { assert.throws(yard(bad),TypeError); assert.throws(yard(undefined,bad),TypeError); }
});

test('people and the player can have a voice, which is saved with the yard',()=>{
  const yard = (voice,player) => ({ voice:player,people:[{ id:'1',name:'Ana',x:0,z:0,turn:0,look:{},voice }],props:[] });
  assert.match(printPlaces(checkPlaces(yard('a1B2','c3D4'))),/"voice": "c3D4"[^]*"voice": "a1B2"/); assert.doesNotMatch(printPlaces(checkPlaces(yard())),/voice/);
  for (const bad of ['','../a',3]) { assert.throws(()=>checkPlaces(yard(bad)),TypeError); assert.throws(()=>checkPlaces(yard(undefined,bad)),TypeError); }
});

test('a text is said by the voice asked for, and what goes wrong is told',async t=>{
  let answer = new Response('mp3'); const asked = t.mock.method(globalThis,'fetch',async()=>answer), hello = { voice:'a1',text:'Bună!' };
  assert.equal(String(await speak(hello,'key')),'mp3');
  const [,{ headers,body }] = asked.mock.calls[0].arguments; assert.equal(headers['xi-api-key'],'key'); assert.deepEqual(JSON.parse(body).inputs,[{ text:'Bună!',voice_id:'a1' }]);
  for (const [bad,key] of [[hello],[{ ...hello,voice:'../a' },'key'],[{ ...hello,text:' ' },'key'],[{ ...hello,text:'a'.repeat(2001) },'key']]) await assert.rejects(speak(bad,key),TypeError);
  assert.equal(asked.mock.callCount(),1);
  answer = Response.json({ detail:{ message:'no credits left' } },{ status:401 }); await assert.rejects(speak(hello,'key'),/401: no credits left/);
  answer = new Response('<html>',{ status:502,statusText:'Bad Gateway' }); await assert.rejects(speak(hello,'key'),/502: Bad Gateway/);
});

test('the sheet has every line with its replies below it, and knows which files nobody uses',()=>{
  const people = [{ name:'Mute' },{ name:'Ana',talk:[{ says:'a',sound:'1.mp3',replies:[{ says:'b' },{ says:'c',sound:'2.mp3' }] },{ says:'d',replies:[] }] }];
  assert.deepEqual(textsOf(people).map(t=>[t.person.name,t.of.says,t.n,t.m]),[['Ana','a',0,undefined],['Ana','b',0,0],['Ana','c',0,1],['Ana','d',1,undefined]]);
  assert.deepEqual(spare(['1.mp3','2.mp3','3.mp3'],people),['3.mp3']);
});

test('what is said follows the story, and the last line that fits opens the talk',()=>{
  const talk = [{ id:'1' },{ id:'2',if:'gave' },{ id:'3' },{ id:'4',if:'fought' },{ id:'5',if:'!met' }], first = (...flags) => opening({ id:'1',talk },new Set(flags)).id;
  assert.deepEqual([first('met'),first('met','gave'),first('met','gave','fought'),first()],['1','2','4','5']);
  assert.deepEqual([holds(undefined,new Set()),holds('a',new Set()),holds('!a',new Set()),holds('!a',new Set(['a']))],[true,false,true,false]);
});

test('the map orders flags by what has to happen first, and finds lines nobody gets to',()=>{
  const line = (id,replies = [],when) => ({ id,says:'',replies,...(when && { if:when }) });
  // Both ways to line 2 of Ana need `a`, but only one of them `x`. Line 4 leads round in a circle, and 5 is lost.
  const ana = { talk:[line('1',[{ to:'2',if:'a' },{ to:'3',set:'a' },{ set:'x' }]),line('2',[{ set:'b' },{ to:'4' }]),line('3',[{ to:'2',if:'x' }]),line('4',[{ to:'2' }]),line('5',[{ set:'x' }])] };
  const bob = { talk:[line('1'),line('2',[{ set:'c',if:'b' }],'!x')] }, flags = ['c','b','a','x'].map(id=>({ id }));
  assert.deepEqual([...heard(ana)].sort(),[['1',[]],['2',['a']],['3',['a']],['4',['a']]]);
  assert.deepEqual(stories({ flags,people:[ana,bob] }),[[['a'],['b'],['c']],[['x']]]);
  assert.deepEqual(stories({ flags:[],people:[{ name:'Mute' }] }),[]);
});

test('what a prop blocks turns with it',()=>{
  const [slide] = footprint({ kind:'slide',x:-11,z:15.5,turn:-0.5 }); assert.ok(Math.hypot(slide.x+11.4,slide.z-16)<0.01);
  const posts = footprint({ kind:'washing',x:17,z:29,turn:-0.15 }); assert.ok(Math.hypot(posts[1].x-20.95,posts[1].z-29.6)<0.02);
});

test('whoever sits lands on the nearest bench with their back to its back',()=>{
  const benches = [{ kind:'bench',x:0,z:0,turn:0 },{ kind:'bench',x:10,z:0,turn:Math.PI/2 }].flatMap(footprint);
  const a = seatNear(benches,1.9,0.3), b = seatNear(benches,10.5,0.2);
  assert.ok(Math.abs(a.x-0.7)<1e-9 && Math.abs(a.z+0.07)<1e-9 && Math.abs(Math.abs(a.turn)-Math.PI)<1e-9);
  assert.ok(Math.abs(b.x-9.93)<1e-9 && Math.abs(b.z-0.2)<1e-9 && Math.abs(b.turn+Math.PI/2)<1e-9);
  assert.equal(seatNear(benches,5,0),null);
});

test('what people do moves without jumps, and only while they stand',()=>{
  const numbers = v => typeof v==='number' ? [v] : Object.values(v ?? {}).flatMap(numbers);
  let tread; const at = (act,seconds,speed = 0,heed) => { const { gait,look,roll } = carriage({ phase:0,speed,seconds,act,heed,sex:'female',feet:tread?.(seconds,0,homes(seconds)) },1,1); return numbers([gait.sway,gait.left,gait.right,look,roll]); };
  for (const act of Object.keys(ACTS)) { tread = createTread(); let now = at(act,0); for (let s=0;s<60;s+=1/60) {
    const next = at(act,s+1/60);
    assert.ok(now.every((v,i)=>Number.isFinite(v) && Math.abs(next[i]-v)<(/talk|scold/.test(act) ? 0.2 : 0.12)),`${act} at ${s}`); now = next;
  } }
  tread = undefined;
  // Nor do they on the way from one to another.
  const standing = Object.keys(ACTS).filter(act=>!low(act)); for (const from of standing) for (const to of standing) for (let i=0;i<42;i++) {
    const now = at({ from,to,t:i/42 },20+i/60), next = at({ from,to,t:(i+1)/42 },20+(i+1)/60);
    assert.ok(now.every((v,k)=>Number.isFinite(v) && Math.abs(next[k]-v)<0.25),`${from} to ${to} at ${i}`);
  }
  // Setting off or stopping, the arms let go of it little by little, and hands behind the back stay there.
  for (const act of Object.keys(ACTS).filter(act=>!low(act))) for (let speed=0;speed<1.2;speed+=0.01) {
    const arms = speed => { const { gait,look,roll } = carriage({ phase:0,speed,seconds:4,act,sex:'female' },1,1); return [gait.sway,roll,...look,...[gait.left,gait.right].flatMap(s=>[s.arm,s.armYaw,s.armSpread,s.elbow,s.shoulderY])]; };
    const now = arms(speed), next = arms(speed+0.01); assert.ok(now.every((v,i)=>Math.abs(next[i]-v)<0.12),`${act} at ${speed} m/s`);
  }
  const arm = (act,speed) => carriage({ phase:0,speed,seconds:5,act,sex:'male' },1,1).gait.right.armYaw; assert.equal(arm('behind',0.95),arm('behind',0));
  assert.deepEqual(at('smoke',5,1.3),at(undefined,5,1.3)); for (let s=0;s<200;s+=1/60) assert.ok(at('idle',s).every((v,i,all)=>Number.isFinite(v)));
  assert.deepEqual(at('smoke',5,0,[1,1]),at('smoke',5));
});

test('whoever turns on the spot steps round, one foot at a time, and the other stays where it is',()=>{
  const tread = createTread(), world = ([x,z],h) => [x*Math.cos(h)+z*Math.sin(h),z*Math.cos(h)-x*Math.sin(h)]; let last, heading = 0, steps = 0;
  for (let i=0;i<600;i++) {
    if (i>60 && heading<Math.PI/2) heading = Math.min(Math.PI/2,heading+2/60); const feet = tread(i/60,heading,homes(1)), up = ['left','right'].filter(side=>feet[side][3]>0); assert.ok(up.length<2);
    for (const side of ['left','right']) { const at = world(feet[side],heading); if (last && !up.includes(side) && !last.up.includes(side)) assert.ok(Math.hypot(at[0]-last[side][0],at[1]-last[side][1])<0.02,`${side} slides at ${i}`); if (last && up.includes(side) && !last.up.includes(side)) steps++; (feet.now ??= {})[side] = at; }
    last = { ...feet.now,up };
    // Wherever the feet are, both legs reach the ground.
    const { gait } = carriage({ phase:0,speed:0,seconds:i/60,act:'stand',sex:'male',feet:{ left:feet.left,right:feet.right } },1,1);
    for (const [side,s] of [['left',-1],['right',1]]) { const leg = gait[side]; assert.ok(Math.hypot(leg.y-leg.hipY,leg.z-leg.hipZ,leg.foot.x-gait.sway-s*0.09*Math.cos(gait.pelvis))<0.8901,`${side} leg at ${i}`); }
  }
  assert.ok(steps>=2 && steps<=4,`${steps} steps`); const end = tread(10,heading,homes(1)); for (const side in end) assert.ok(Math.abs(end[side][2]-homes(1)[side][2])<0.2);
});

test('whoever walks gets round, waits for the hero and turns to them in a talk',()=>{
  const yard = { left:-49,right:55,far:-23.6,near:45 }, walkers = places.people.filter(p=>p.walk); assert.ok(walkers.length);
  for (const person of walkers) {
    const { x,z,turn,walk,name } = person, stops = [person,...walk], solids = [...places.props.flatMap(footprint),...places.people.filter(p=>p.name!==name).map(p=>({ x:p.x,z:p.z,r:0.26 }))];
    const who = { x,z,heading:turn,speed:0,height:0,stop:0,wait:10,pace:0 }, go = (seconds,walker,talking) => { for (let t=0;t<seconds;t+=1/60) stroll(who,1/60,stops,{ walker,talking,solids,yard }); };
    const reached = new Set();
    for (let s=0;s<120;s++) { go(1); const i = who.stop%stops.length; if (Math.hypot(who.x-stops[i].x,who.z-stops[i].z)<0.2 && !who.speed) reached.add(i); }
    assert.equal(reached.size,stops.length,`${name} reaches every stop`);
    // On the way to the next stop the hero steps up from behind.
    while (who.speed<0.8) go(0.1);
    const hero = { x:who.x+1.5*Math.sin(who.heading),z:who.z+1.5*Math.cos(who.heading) }, { stop } = who;
    go(30,hero,true); assert.equal(who.speed,0); assert.equal(who.stop,stop);
    assert.ok(Math.cos(who.heading-Math.atan2(who.x-hero.x,who.z-hero.z))>0.99,`${name} turns to the hero`);
    go(25); assert.ok(who.stop>stop,`${name} goes on`);
  }
});

test('whoever moves to a second place gets there on foot, and stops for a talk',()=>{
  const yard = { left:-49,right:55,far:-23.6,near:45 }, pairs = places.people.flatMap(from=>places.people.filter(to=>to.name===from.name && to!==from && from.if===`!${to.if}`).map(to=>[from,to])); assert.equal(pairs.length,3);
  for (const [from,to] of pairs) {
    assert.deepEqual(from.look,to.look); const solids = [...places.props.flatMap(footprint),...places.people.filter(p=>p.name!==from.name && !p.if && p.chapter===from.chapter && !p.height).map(p=>({ x:p.x,z:p.z,r:0.26 }))], way = [...to.way ?? [],to];
    const who = { x:from.x,z:from.z,heading:from.turn,speed:0,height:0 }, go = talking => headFor(who,1/60,way,{ talking,walker:talking && { x:0,z:0 },pace:to.way ? JOG : STROLL,solids,yard });
    let seconds = 0, slow = 0; while (!go(false) && seconds<40) { seconds += 1/60; if (to.way && seconds>1 && who.leg<way.length-1 && who.speed<2) slow += 1/60; }
    assert.ok(seconds<(from.chapter ? 28 : 20) && slow<1,`${to.name}: ${seconds} s, ${slow} s of them slow`); assert.ok(Math.hypot(who.x-to.x,who.z-to.z)<0.25);
  }
  const who = { x:0,z:0,heading:0,speed:3,height:0 }; for (let i=0;i<120;i++) assert.equal(headFor(who,1/60,[{ x:0,z:-9,turn:0 }],{ talking:true,walker:{ x:1,z:-1 },pace:JOG,solids:[],yard }),false);
  assert.equal(who.speed,0);
});

test('the years change a face where they should, and nobody else’s',async()=>{
  const { sculptFace, readFace, ageMotion } = await import('../character/runner-face.js');
  const at = (point,face) => { const out = new Float32Array(3); sculptFace(Float32Array.from(point,v=>v/1000),out,readFace(face)); return [...out].map((v,i)=>1000*v-point[i]); };
  const jowl = [41,-86,-60], ear = [75,-10,20]; assert.ok(at(jowl,{ age:100 })[1]<-2); assert.ok(at(jowl,{}).every(v=>Math.abs(v)<1e-4)); assert.ok(at(ear,{ age:100,weight:100,bridge:100 }).every(v=>Math.abs(v)<0.01));
  // The eyeballs stay where they are, or the lids would leave them.
  assert.ok(ageMotion(32,0,1).every(v=>Math.abs(v)<0.6),String(ageMotion(32,0,1)));
  const elders = places.people.filter(p=>/^(Moș|Bădia|Pavel)/.test(p.name)); assert.ok(elders.length && elders.every(p=>p.look.face.age>=70));
  for (const { name,look } of places.people) for (const key of Object.keys(look.complexion ?? {})) assert.ok(['pores','freckles','lines','shine'].includes(key),`${name}: ${key}`);
});
