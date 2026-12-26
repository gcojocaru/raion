import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceMotion, motionFrame } from '../character/cadence.js';
import { SONGS, beats } from '../world/disco-music.js';
import { pairAt, stepAt, turnPair } from '../world/disco-steps.js';
import { idlePose, fitSteps, gaitPose } from '../character/runner-stride.js';
import { stairGround } from '../world/footing.js';
import { ENTRY, FLIGHT, BASE, RISE, END, stairAt } from '../world/stair-plan.js';
import { PAIRS, steps, toWorld, floorAt, PLACE, FLOOR, STEPS } from '../world/disco-plan.js';
import { attend, express, lookAt, plainly } from '../mood.js';
import { activity, bargain, poseTime, reply } from '../character/acting.js';
import { changing, perform } from '../character/acts.js';
import { SELLERS, CUSTOMERS } from '../world/bazaar-plan.js';
import places from '../world/places.js';

test('standing exposed in the queue holds the stride but breathing and blinking continue',()=>{
  for (const fps of [30,60,120]) {
    let frame = motionFrame({ phase:0.23,speed:0.75,sneak:1 }), breath = 0, blink = 0;
    for (let i=0;i<fps*5;i++) {
      frame = advanceMotion(frame,1/fps,{ strideDelta:0 });
      const face = idlePose(frame.seconds,frame.speed);
      breath = Math.max(breath,face.breath); blink = Math.max(blink,face.blink);
    }
    assert.equal(frame.phase,0.23); assert.ok(breath>0.5 && blink>0.5);
  }
});

test('every couple can separate at the end of a full dance or on a change of song without spinning back',()=>{
  const song = SONGS.find(s=>s.pairs);
  for (const fps of [30,60,120]) {
    const dt = 1/fps, state = { hold:0,travel:0 }, last = new Map();
    for (let i=0;i*dt*song.bpm/60<beats(song);i++) {
      const beat = i*dt*song.bpm/60;
      turnPair(state,stepAt({ seed:1,pair:PAIRS[0].id },song,beat).close,dt,song.bpm);
      for (const pair of PAIRS) for (const led of [true,false]) {
        const id = pair.id+led, p = pairAt(pair,led,state.travel,state.hold), old = last.get(id);
        if (old) {
          assert.ok(Math.hypot(p.x-old.x,p.z-old.z)<1.2*dt,id);
          assert.ok(Math.abs(p.turn-old.turn)<0.5*dt,id);
        }
        last.set(id,p);
      }
    }
    assert.equal(state.hold,0); assert.ok(state.travel>100);
    const prior = state.travel;
    turnPair(state,false,dt,120); assert.equal(state.travel,prior);
  }
});

test('the shoes find each tread, including the return flight and the steps to the disco',()=>{
  assert.equal(stairGround({ x:0,z:0,heading:0 }),undefined);
  for (const back of [false,true]) for (let i=0;i<FLIGHT.count;i++) {
    const x = ENTRY.x+(back ? 1 : -1), z = ENTRY.z+(back ? END : FLIGHT.start)+(back ? 1 : -1)*(i+0.5)*FLIGHT.run;
    const height = stairAt(x,z,BASE+(back ? RISE : 0)).height;
    const ground = stairGround({ x,z,height,heading:back ? Math.PI : 0 });
    assert.ok(Math.abs(ground(0,0)+height-BASE-(back ? RISE : 0)-(i+1)*FLIGHT.rise)<1e-6);
    for (const scale of [0.85,1.1]) for (let k=0;k<50;k++) {
      const gait = gaitPose(k/50,1.35,scale,1,1);
      fitSteps(gait,scale,ground);
      for (const leg of [gait.left,gait.right]) {
        assert.ok(Math.abs(Math.hypot(leg.hipZ-leg.kneeZ,leg.hipY-leg.kneeY)-0.445)<1e-6);
        assert.ok(Math.abs(Math.hypot(leg.z-leg.kneeZ,leg.y-leg.kneeY)-0.445)<1e-6);
      }
    }
  }
  for (let i=0;i<STEPS.count;i++) {
    const p = toWorld(0,STEPS.from+STEPS.run*(i+0.5)), { height } = floorAt(p.x,p.z);
    const ground = steps({ ...p,height,heading:PLACE.turn });
    assert.ok(Math.abs(ground(0,0)+height-FLOOR*(1-(i+1)/STEPS.count))<1e-6);
  }
});

test('a change of song during a hold releases the couple without reversing their turn',()=>{
  const state = { hold:1,travel:140 };
  for (let i=0;i<100;i++) {
    const before = state.travel;
    turnPair(state,false,1/60,120);
    assert.ok(state.travel>=before && state.travel-before<=0.034);
  }
  assert.equal(state.hold,0);
});

test('a foot overhanging the lower landing cannot land on the flight one storey up',()=>{
  const ground = stairGround({ x:ENTRY.x+1,z:ENTRY.z+FLIGHT.start,height:BASE,heading:0 });
  assert.equal(ground(0,-0.2),0);
});

test('eyes lead a turn, settle and make a single nod while listening',()=>{
  const state = plainly(), look = lookAt({ x:0,y:1,z:0 },{ x:-1,y:1,z:-1 },0);
  assert.equal(lookAt({ x:0,y:1,z:0 },{ x:0,y:1,z:2 },0),null);
  let dip = 0;
  for (let i=0;i<240;i++) {
    const [,care,pitch,eye] = attend(state,look,1/60,true);
    if (!i) assert.ok(eye>1 && care<0.1);
    if (i>100) assert.ok(Math.abs(eye)<0.05 && Math.abs(pitch)<0.001);
    dip = Math.min(pitch,dip);
  }
  assert.ok(dip < -0.07);
  const narrow = express(state,1,{ lips:[0.6,0.05] }), wide = express(state,1,{ lips:[0.6,1] });
  assert.ok(narrow.round>0.8 && wide.round===0 && wide.smile>narrow.smile);
  const quiet = express(state,1);
  assert.ok(quiet.round<0.01 && quiet.jaw<0.01);
});

const resident = person => ({ person,here:true,age:0,time:0,at:{ speed:0 } });
test('speech gestures give way to listening, props, seated poses and scripted actions',()=>{
  const one = resident({ name:'Marcel',act:'wave' }), line = { tone:'stern',lips:[0.5,0.2],voiced:true };
  assert.equal(activity(one,line),'scold');
  assert.equal(activity(one,{ ...line,listening:true }),'stand');
  assert.equal(activity(one,{ ...line,lips:null }),'stand');
  const quiet = { tone:'warm' };
  assert.equal(activity(one,quiet),'talk');
  one.age = 5; assert.equal(activity(one,quiet),'stand');
  for (const act of ['note','smoke','read','drink','sit seeds','squat','lean pockets','sit car']) {
    one.person.act = act; assert.equal(activity(one,line),act);
  }
  one.person.act = 'hips'; one.runs = ()=>{}; assert.equal(activity(one,line),'hips');
  one.act = 'hooked'; assert.equal(activity(one,line),'hooked');
});

test('habit changes and conversations resolve to playable poses across the cast',()=>{
  for (const person of [...places.people,...SELLERS,...CUSTOMERS]) {
    if (person.unseen) continue;
    const one = resident(person);
    for (let i=0;i<60;i++) {
      one.age += 0.45;
      const act = activity(one,i>20 && i<31 ? { tone:'happy',lips:[0.5,0.7] } : null);
      const pose = perform(changing(one,act,0.45,true),one.age,person.look?.sex ?? 'male');
      assert.ok(Number.isFinite(pose.pitch) && Number.isFinite(pose.yaw),person.name);
    }
  }
});

test('a buyer points, the seller answers, and a conversation with the player takes priority',()=>{
  const all = new Map([...SELLERS,...CUSTOMERS].map(p=>[p.id,resident(p)]));
  for (const goods of ['apples','jeans','cassettes']) {
    const buyer = all.get('bazaar-buys-'+goods), seller = all.get('bazaar-'+goods);
    buyer.time = [1,16,10][['apples','jeans','cassettes'].indexOf(goods)];
    assert.equal(bargain(buyer,all).act,'point'); assert.ok(bargain(seller,all).listening);
    buyer.time += 3;
    assert.ok(bargain(buyer,all).listening);
    assert.equal(activity(seller,null,bargain(seller,all)),goods==='jeans' ? 'smoke' : 'talk');
    assert.equal(bargain(buyer,all,seller),undefined);
  }
});

test('distant figures do less work and recover all elapsed time when they return to focus',()=>{
  for (const fps of [30,60,120]) {
    const one = { age:0 }; let calls = 0, elapsed = 0;
    for (let i=0;i<fps*2;i++) {
      one.age += 1/fps;
      const dt = poseTime(one,1/fps,true);
      if (dt) { assert.ok(dt<=1/15+1e-6); calls++; elapsed += dt; }
    }
    assert.equal(calls,30);
    one.age += 1/fps;
    assert.equal(poseTime(one,1/fps,true),0);
    assert.ok(Math.abs(elapsed+poseTime(one,1/fps,false)-(2+2/fps))<1e-6);
    assert.equal(one.pending,0);
  }
});

test('Marcel greets an arrival once and the hero eases out of a spoken reply',()=>{
  const one = resident({ name:'Marcel',act:'wave' });
  assert.equal(activity(one,null,null,true),'wave');
  one.age = 6;
  assert.notEqual(activity(one,null,null,true),'wave');
  activity(one,null,null,false);
  assert.notEqual(activity(one,null,null,true),'wave');
  one.age = 25; activity(one,null,null,false);
  assert.equal(activity(one,null,null,true),'wave');
  const mine = plainly(), sound = { speaking:'me',mouth:()=>[0.75,0.05] };
  const spoken = reply(mine,0.6,sound,'warm');
  assert.equal(spoken.hands.t,1);
  assert.ok(spoken.face.round>0.8);
  sound.speaking = 'them';
  const ending = reply(mine,0.1,sound);
  assert.ok(ending.hands.t<1 && ending.hands.t>0);
  assert.ok(ending.face.jaw>0 && ending.face.jaw<spoken.face.jaw);
  assert.equal(reply(mine,0.5,sound).hands,null);
});
