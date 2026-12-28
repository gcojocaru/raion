import test from 'node:test';
import assert from 'node:assert/strict';
import { notice } from '../character/reactions.js';
import { attend,express,plainly,speaking } from '../mood.js';
import { activity,reply } from '../character/acting.js';
import { idlePose } from '../character/runner-stride.js';
import { changing,perform } from '../character/acts.js';

const resident = () => ({ time:0,age:0,at:{ x:0,z:0,heading:0,height:0 },person:{ name:'Lena',id:'7',talk:[{ id:'hello' }] },...plainly() });
const known = { heard:(who,line)=>who==='7' && line==='hello' };
const walker = (speed=1.35,z=-2) => ({ root:{ position:{ x:0,y:0,z } },motion:{ speed,heading:Math.PI } });

test('a returning visitor gets a smile and one nod, even if they linger',()=>{
  const one = resident(), me = walker(), greet = notice(one,me,[],known);
  assert.ok(greet.nod);
  let dip = 0;
  for (let i=0;i<90;i++) {
    one.time += 1/60;
    const reaction = notice(one,me,[],known);
    assert.equal(reaction,greet);
    dip = Math.min(dip,attend(one,[0,0],1/60,reaction.nod)[2]);
    assert.equal(express(one,1/60,reaction).jaw,0);
  }
  assert.ok(one.smile>0.3 && dip < -0.07);
  one.time = 4;
  assert.equal(notice(one,me,[],known),null);
  notice(one,walker(1,-5),[],known);
  assert.equal(notice(one,me,[],known),null);
  one.time = 30;
  assert.equal(notice(one,me,[],known),null);
  notice(one,walker(1,-5),[],known);
  assert.ok(notice(one,me,[],known)?.nod);
});

test('a stranger gets a short glance, a close runner gets a start, and a retreating runner gets neither',()=>{
  const one = resident(), stranger = { heard:()=>false };
  assert.equal(notice(one,walker(),[],stranger).nod,false);
  const runner = walker(3.6,-1.4);
  const start = notice(one,runner,[],stranger);
  assert.equal(start.tone,'startled');
  assert.ok(express(one,0.5,start).focus < -0.7);
  one.time = 2;
  assert.equal(notice(one,runner,[],stranger),null);
  assert.equal(notice(resident(),walker(3.6,-2.7),[],known),null);
  runner.motion.heading = 0;
  assert.equal(notice(resident(),runner,[],known),null);
});

test('walls, other floors and people behind the neighbour cannot trigger greetings',()=>{
  const me = walker();
  assert.equal(notice(resident(),walker(1,2),[],known),null);
  me.root.position.y = 2;
  assert.equal(notice(resident(),me,[],known),null);
  me.root.position.y = 0;
  assert.equal(notice(resident(),me,[{ x:0,z:-1,w:3,d:0.2,tall:true }],known),null);
  assert.ok(notice(resident(),me,[{ x:0,z:-1,w:3,d:0.2 }],known));
});

test('a scene or a conversation cancels a greeting without restarting it when it ends',()=>{
  for (const key of ['runs','act','heeds','mood','lens','blind','stares','meets','gaze','talk']) {
    const one = resident(), me = walker();
    assert.ok(notice(one,me,[],known));
    one[key] = key==='gaze' ? null : true;
    assert.equal(notice(one,me,[],known,one.talk),null,key);
    delete one[key];
    assert.equal(notice(one,me,[],known),null,key);
  }
});

test('a close call interrupts free hands but leaves a prop and a seated pose alone',()=>{
  const one = resident(), start = notice(one,walker(3.6,-1.4),[],known);
  assert.equal(activity(one,null,null,false,start),'cross');
  for (const act of ['drink','smoke','sit seeds','sit car','read','note']) {
    one.person.act = act;
    assert.equal(activity(one,null,null,false,start),act);
  }
});

test('an interrupted gesture continues from the current blend for both builds',()=>{
  for (const sex of ['male','female']) {
    const one = { age:2.2,person:{ look:{ sex } } }, pose = (name,dt)=>perform(changing(one,name,dt,true),2.2,sex);
    pose('hips',1);
    let previous = pose('talk',0.29);
    for (const act of ['cross','wave','stand','pockets']) {
      const now = pose(act,0);
      for (const side of ['right','left']) assert.deepEqual(now[side],previous[side]);
      previous = pose(act,0.21);
    }
  }
});

test('blinks vary between cycles and close fully at walking speed',()=>{
  for (const speed of [0,1.35,3.6]) {
    const peaks = [];
    let closed = false;
    for (let i=0;i<6000;i++) {
      const { blink } = idlePose(i/100,speed);
      if (blink>0.98 && !closed) peaks.push(i);
      closed = blink>0.98;
    }
    assert.ok(peaks.length>=9 && peaks.length<24);
    assert.ok(new Set(peaks.slice(1).map((p,i)=>p-peaks[i])).size>4);
  }
});

test('listeners take a beat to react to warmth or anger and settle while the choices stay open',()=>{
  const mine = plainly(), line = { tone:'cheerful' }, sound = { mouth:()=>[0.8,0.4] };
  const hear = delta=>reply(mine,delta,sound,null,0,false,line).face;
  assert.ok(hear(0.2).smile<0.1);
  assert.ok(hear(1).smile>0.3);
  assert.ok(hear(2).smile<0.1);
  const stern = express(plainly(),1,speaking(line,sound,true,'stern'));
  assert.ok(stern.focus < -0.4 && stern.smile < 0);
  assert.equal(stern.jaw,0);
});
