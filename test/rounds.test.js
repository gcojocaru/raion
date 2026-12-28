import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import places from '../world/places.js';
import { pushOut } from '../world/solid.js';
import { BODY } from '../walk.js';
import { greeting } from '../world/rounds.js';
import { activity } from '../character/acting.js';
import { notice } from '../character/reactions.js';
import { plainly } from '../mood.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { createFolk } = await import('../folk.js'), { footprint } = await import('../world/props.js'), { YARD } = await import('../world/district.js');
const { Object3D } = await import('three');
const person = id => places.people.find(p=>p.id===id);
const far = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);

// The real walking, turning and collision code, with just a stand-in for the mesh.
function yard(...ids) {
  const flags = new Set(), weather = { wet:false,late:false };
  const solids = places.props.flatMap(footprint);
  const folk = createFolk(null,solids,{ has:id=>flags.has(id),heard:()=>false },YARD), get = id=>folk.all.get(id);
  for (const id of ids) {
    const p = person(id), { x,z,turn } = p, solid = { x,z,r:0.26 };
    solids.push(solid);
    const root = new Object3D(), head = new Object3D();
    root.add(head);
    folk.all.set(id,{ person:p,here:true,solid,time:0,age:0,...plainly(),character:{ root,anchors:{ head },advance() {} },
      at:{ x,z,heading:turn,speed:0,height:0,stop:0,wait:10,pace:0 } });
  }
  function go(seconds,walker,talking) {
    for (let i=0;i<seconds*20;i++) for (const one of folk.all.values()) folk.go(one,0.05,walker,one===talking,weather);
  }
  // A free spot for the player where F picks the right neighbour.
  function reachable({ at,person }) {
    for (let angle=0;angle<2*Math.PI;angle+=Math.PI/8) {
      const x = at.x+Math.sin(angle), z = at.z+Math.cos(angle);
      const [px,pz] = pushOut(solids,x,z,BODY);
      if (Math.hypot(px-x,pz-z)<0.01 && folk.near(x,z)===person) return true;
    }
    return false;
  }
  return { flags,weather,go,get,folk,reachable };
}

test('the five new rounds reach each stop and come back past the parked cars and washing',()=>{
  const ids = ['1','2','6','8','14'], { go,get,reachable } = yard(...ids,'5','7','12');
  go(0.05);
  const pending = ids.map(id=>new Set(get(id).at.round));
  for (let i=0;i<1200;i++) {
    go(0.1);
    ids.forEach((id,j)=>{
      const { at } = get(id);
      if (!at.speed && at.stop && pending[j].delete(at.round[at.stop])) assert.ok(reachable(get(id)),person(id).name);
      if (!at.stop && pending[j].size===1 && far(at,person(id))<0.2) pending[j].delete(person(id));
    });
  }
  ids.forEach((id,i)=>assert.equal(pending[i].size,0,person(id).name));
});

test('both shop neighbours get under the roof, stay dry and resume when it clears',()=>{
  const { go,get,weather } = yard('6','8','7','5');
  go(24); weather.wet = true; go(45);
  for (const id of ['6','8']) {
    const { at } = get(id);
    assert.ok(at.x>37.4 && at.x<39 && at.z>5.5 && at.z<28.5);
    assert.equal(at.speed,0);
  }
  assert.equal(activity(get('8')),'warm');
  weather.wet = false; go(13);
  for (const id of ['6','8']) assert.ok(far(get(id).at,person(id))<0.2);
});

test('a visitor and the neighbour acknowledge each other just once and give way to a conversation',()=>{
  const { go,get,folk } = yard('7','8'), host = get('7'), guest = get('8');
  for (let n=0;n<60 && !greeting(guest,folk.all);n++) go(1);
  go(0.7);
  assert.equal(greeting(guest,folk.all).other,host);
  assert.equal(activity(guest,null,greeting(guest,folk.all)),'wave');
  assert.ok(greeting(host,folk.all).listening);
  for (let i=0;i<12;i++) {
    go(0.05);
    folk.live(guest,0.05);
    folk.live(host,0.05);
  }
  assert.ok(guest.smile>0.3 && host.smile>0.3 && host.nod<1);
  assert.equal(host.open,0);
  assert.equal(greeting(host,folk.all,guest),undefined);
  host.heeds = guest;
  assert.equal(greeting(guest,folk.all),undefined);
  host.heeds = null;
  go(5);
  assert.equal(greeting(host,folk.all),undefined);
});

test('a walker stops for the player, stays reachable during a talk and continues afterwards',()=>{
  const { go,get } = yard('1'), one = get('1');
  go(19); assert.ok(one.at.speed>0.4);
  const me = { x:one.at.x-1.3,z:one.at.z };
  go(4,me); assert.equal(one.at.speed,0);
  const at = { ...one.at };
  go(20,me,one);
  assert.ok(far(one.at,me)<2 && far(one.at,at)<0.01);
  go(6); assert.ok(far(one.at,at)>1);
});

test('dusk slows departures, Vasile rests after the repair and Valentina visits after either decision',()=>{
  const { go,get,flags,weather } = yard('1','2');
  flags.add('key_back'); weather.late = true; go(24);
  assert.equal(get('1').at.stop,0);
  go(14);
  assert.equal(get('1').at.stop,1);
  assert.equal(get('2').at.stop,0);
  for (const result of ['pillowcase_quiet','pillowcase_told']) {
    const day = yard('14','12'), one = day.get('14');
    day.go(9); const route = one.at.round;
    day.flags.add(result); day.go(1);
    assert.equal(one.at.round,route);
    let greeted = false;
    for (let n=0;n<100;n++) { day.go(1); if (greeting(one,day.folk.all)) greeted = true; }
    assert.ok(greeted);
  }
});

test('Ira and Andrei remember the player at their second location from the original saved lines',()=>{
  for (const [from,to] of [['5','11'],['9','10']]) {
    const story = { people:places.people,heard:(who,line)=>who===from && line===person(from).talk[0].id };
    const me = { root:{ position:{ x:0,y:0,z:-2 } },motion:{ speed:0 } };
    const meet = id=>notice({ person:person(id),time:0,at:{ x:0,z:0,height:0,heading:0 } },me,[],story);
    assert.ok(meet(to).nod);
    assert.equal(meet('6').nod,false);
    assert.ok(person(to).talk.every(line=>!story.heard(to,line.id)));
  }
});

test('Natașa waits for a chat to end even if it starts just before she sets off',()=>{
  const { go,get } = yard('6','7');
  const smoker = get('6');
  go(26);
  smoker.heeds = get('7');
  go(9);
  assert.equal(smoker.at.stop,0);
  assert.ok(far(smoker.at,smoker.person)<0.01);
  smoker.heeds = null;
  go(5);
  assert.ok(far(smoker.at,smoker.person)>1);
});
