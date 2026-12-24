import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import places from '../world/places.js';
import { PINUPS, pinupAt, BATHROOM, washAt, FINDS, EGGS, IDLE, BLACKOUT, ALOUD, BEHIND, heard, eggAt, tally, count, drowsy, DROWSY } from '../eggs.js';
import voices from '../world/find-voices.js';
import { fresh, rowsOf, titleOf } from '../report.js';
import { offered } from '../talk.js';
import { settled } from '../journal.js';
import { pushOut } from '../world/solid.js';
import { atDoor, POSTERS, BATHING, THINGS, RADIO, radioAt, PENCIL, pencilAt, switchAt, flatSolids, place, CLOCK, CALENDAR } from '../world/flat-plan.js';
import { ENTRY, stairAt } from '../world/stair-plan.js';
import { STAIRS } from '../world/power.js';
import { HOUSE } from '../world/shop-plan.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { pendulum,wide,billow,stroke,HIT } = await import('../world/play.js');
const { lands,pressure } = await import('../world/bathroom.js');
const { footprint } = await import('../world/props.js'), { block } = await import('../world/blocks.js'), { YARD } = await import('../world/district.js');
const solids = [...places.props.flatMap(footprint),{ x:(HOUSE.left+HOUSE.right)/2,z:(HOUSE.far+HOUSE.near)/2,w:HOUSE.right-HOUSE.left,d:HOUSE.near-HOUSE.far }], stock = { at() {},box() {},bar() {},add() {} };
block({ solids,doors:[],stock },{ x:0,z:-30,sections:4,floors:9,tone:'#aaa294',seed:77,line:STAIRS });

test('whatever is hidden can be reached on foot, and nobody stands in front of it',()=>{
  const stops = { trolley:[14,0] };
  for (const egg of FINDS.filter(e=>e.at)) {
    const height = egg.y ?? 0; let found = false;
    for (let a=0;a<6.28 && !found;a+=0.2) for (let r=0.1;r<egg.reach && !found;r+=0.1) {
      const x = egg.at[0]+r*Math.cos(a), z = egg.at[1]+r*Math.sin(a), [px,pz] = pushOut(solids,x,z,0.28,height);
      if (Math.hypot(px-x,pz-z)>1e-6 || x<YARD.left || x>YARD.right || z>YARD.near || Math.abs(stairAt(x,z,height).height-height)>0.1) continue;
      // What was found counts for the whole game, so it is enough if one chapter leaves the place free.
      if (!height && [1,2].every(n=>places.people.some(p=>p.chapter===n && Math.hypot(p.x-x,p.z-z)<2))) continue;
      found = eggAt({ x,z,height },stops)===egg;
    }
    assert.ok(found,egg.id+' '+egg.does);
  }
  assert.equal(eggAt({ x:14,z:44.6 },{ trolley:[60,9] }),null); assert.equal(eggAt({ x:14,z:44.6 },{ trolley:null }),null);
  // The door of the hero's own flat is not one of them.
  const home = { x:ENTRY.x+1.02,z:ENTRY.z-9.1,height:stairAt(ENTRY.x+1.02,ENTRY.z-9.1,5).height }; assert.ok(atDoor(home)); assert.equal(eggAt(home,stops),null);
});

test('every poster is seen from beside the bed, and never through a wall',()=>{
  const from = (a,b,p) => { const [x,z] = place(a,b), [px,pz] = place(p.a,p.b); return [{ x,z },Math.atan2(x-px,z-pz)]; }, id = (a,b,p) => pinupAt(...from(a,b,p))?.id;
  for (const p of POSTERS) {
    const [who,yaw] = from(7,3.2,p); assert.deepEqual(pushOut(flatSolids,who.x,who.z,0.28),[who.x,who.z]);
    assert.equal(id(7,3.2,p),p.id); assert.equal(pinupAt(who,yaw+Math.PI),null); assert.equal(id(5.9,2,p),undefined);
    // One line for every sound, or the last ones are silent.
    const { sound,says } = PINUPS[p.id]; if (sound) assert.equal(sound.length,says.length,p.id);
  }
});

test('the radio is put on its table from the middle of the living room, and not through the wall of the hall',()=>{
  const at = (a,b,back = 0) => { const [x,z] = place(a,b), [px,pz] = place(RADIO.a,RADIO.b); return radioAt({ x,z },Math.atan2(x-px,z-pz)+back); };
  const [x,z] = place(3.7,1); assert.deepEqual(pushOut(flatSolids,x,z,0.28),[x,z]);
  assert.deepEqual([at(3.7,1),at(3.7,1,Math.PI),at(2.6,0.9),at(3.7,2.2)],[true,false,false,false]);
  const [a,b,w,d] = THINGS.table; assert.ok(Math.abs(RADIO.a-a)+0.15<w/2 && Math.abs(RADIO.b-b)+0.045<d/2);
});

test('the marks on the door frame are seen from the hall, and leave the light of the kitchen to who walks in',()=>{
  const at = (a,b,to = PENCIL) => { const [x,z] = place(a,b), [px,pz] = place(to.a,to.b); assert.deepEqual(pushOut(flatSolids,x,z,0.28),[x,z]); return pencilAt({ x,z },Math.atan2(x-px,z-pz)); };
  assert.deepEqual([at(2.3,2),at(2.4,2.2),at(2.3,2,{ a:2.3,b:0 }),at(3.3,2.2),at(2.3,3.3),at(2.25,2.4,{ a:2.8,b:3.15 })],[true,true,false,false,false,false]);
});

test('everything in the bathroom is reached from its middle, one at a time, and never from the hall',()=>{
  const from = (a,b,p) => { const [x,z] = place(a,b), [px,pz] = place(p.a,p.b); return [{ x,z },Math.atan2(x-px,z-pz)]; };
  for (const p of BATHING) {
    const [who,yaw] = from(1.1,1.1,p); assert.deepEqual(pushOut(flatSolids,who.x,who.z,0.28),[who.x,who.z]);
    assert.equal(washAt(who,yaw,false),BATHROOM[p.id],p.id); assert.equal(washAt(who,yaw,true),BATHROOM[p.id==='toilet' ? 'flush' : p.id]); assert.equal(switchAt(who,yaw),null); assert.equal(washAt(...from(2.2,1.3,p),false),null);
  }
});

test('whoever aims hits the water, whoever does not hits the floor, and it stops by itself',()=>{
  assert.equal(lands(0,0.03)[0],'water'); assert.equal(lands(0.1,0.03)[0],'china'); assert.deepEqual(lands(0.17,0.03),['china',0.405]); assert.equal(lands(0.3,0.03)[0],'floor'); assert.equal(lands(0,0.45)[0],'floor');
  // The rim of the pan stays inside what stands on the plan.
  assert.ok(THINGS.toilet[3]/2>=0.03+0.267);
  let all = 0; for (let t=0;t<12;t+=1/60) { const p = pressure(t,8.5); assert.ok(p>=0 && p<=1,String(t)); all += p/60; }
  assert.ok(all>5 && all<8,String(all)); assert.deepEqual([pressure(0.5,8.5),pressure(4,8.5),pressure(8.6,8.5)],[0,1,0]);
});

test('what was found is counted once each, and stays a secret until the first',()=>{
  const all = Object.fromEntries(FINDS.map(e=>[e.id,1])), stats = { ...fresh(),talks:{ Marcel:1 } };
  assert.equal(EGGS,Object.keys(all).length); assert.ok([...FINDS,IDLE,BLACKOUT].every(e=>e.says.length && e.says.every(Boolean)));
  assert.deepEqual([tally({}),tally({ birch:3,pumpkin:4 }),tally(all)],['',`1 din ${EGGS}`,`${EGGS} din ${EGGS}`]);
  assert.ok(!rowsOf(stats,15,false).some(r=>r[0]==='Mărunțișuri')); assert.ok(rowsOf({ ...stats,found:{ birch:2 } },15,false).some(r=>r[1]===`1 din ${EGGS}`));
  assert.deepEqual([titleOf({ ...stats,found:all },15,false),titleOf({ ...stats,found:{ birch:1 } },15,false)],['Ochii ogrăzii','Om de-al nostru']);
});

test('nobody is asked about an errand that is finished',()=>{
  const with_ = (...set) => { const flags = new Set(set); return { has:id=>flags.has(id),over:id=>settled(places.flags,flags,id),affords:()=>true }; };
  const [marcel] = places.people, asks = (id,...set) => offered(marcel.talk.find(l=>l.id===id),with_(...set)).map(r=>r.set).filter(Boolean);
  assert.deepEqual(asks('6','key_back'),['letter_heard','pillowcase_lost','andrei_heard','physics_heard']);
  for (const secret of ['pillowcase_told','pillowcase_quiet']) assert.deepEqual(asks('6','key_back',secret),['letter_heard','andrei_heard','physics_heard']);
  // Sandu is told to stand up once Pavel Ivanovici wants it, whatever else has happened to him, and no more when the radio is at home.
  const sandu = places.people.find(p=>p.name==='Sandu');
  for (const id of ['1','2','5','7','11']) { const told = (...set) => offered(sandu.talk.find(l=>l.id===id),with_(...set)).some(r=>r.set==='physics'); assert.deepEqual([told(),told('stand_up'),told('stand_up','radio_home')],[false,true,false],id); }
  assert.deepEqual([asks('5'),asks('5','key_back'),asks('3','ira_told')],[['key_heard'],[],['key_heard']]);
  assert.deepEqual(asks('10','yard_known'),['chapter_one']);
});

test('behind a door two people talk in turn, and everything else is a thought of the hero',()=>{
  assert.deepEqual(heard('„Cine-i?” – „Eu.” – „Nu, eu îs aici.”','75'),[['75','Cine-i?'],['me','Eu.'],['75','Nu, eu îs aici.']]);
  assert.deepEqual(heard('„Nu cumpăr nică!” Nici n-ai apucat să vinzi.','77'),[['77','Nu cumpăr nică!'],['me','Nici n-ai apucat să vinzi.']]);
  assert.deepEqual(heard('„Luni?” întreabă șoferu’.'),[['me','„Luni?” întreabă șoferu’.']]);
  for (const [who,text] of ALOUD) { assert.ok(text); if (who!=='me') assert.ok(places.people.find(p=>p.name===BEHIND[who]?.[0])?.voice,who); }
  for (const file of Object.values(voices)) assert.ok(existsSync('sounds/talk/'+file),file);
  // Whatever is said aloud has its recording: `npm run voices` makes those that are missing.
  assert.deepEqual(ALOUD.map(([who,text])=>who+': '+text).filter(said=>!voices[said]),[]);
});

test('a swing gets going under somebody, never goes over the bar, and comes to rest',()=>{
  const seat = { angle:0,speed:0.35 }; let most = 0;
  for (let i=0;i<60*40;i++) { pendulum(seat,1/60,'ride'); most = Math.max(most,Math.abs(seat.angle)); }
  assert.ok(most>0.5 && most<0.75,String(most));
  for (let i=0;i<60*4;i++) pendulum(seat,1/60,'brake'); assert.ok(wide(seat)<0.09,String(wide(seat)));
});

test('the carpet gives way to a blow, holds on to its bar, and hangs still again',()=>{
  const blows = [{ at:0,x:0,h:0.8,way:-1 }]; let last = billow(0,0.8,blows,0), deep = 0; assert.equal(last,0);
  for (let t=1/60;t<6;t+=1/60) { const z = billow(0,0.8,blows,t); assert.ok(Math.abs(z-last)<0.05,String(t)); last = z; deep = Math.min(deep,z); assert.equal(Math.abs(billow(0.3,0,blows,t)),0); }
  assert.ok(deep<-0.08 && Math.abs(last)<0.01); assert.ok(Math.abs(stroke(0)-1)<1e-9 && stroke(0.42)<0.05 && stroke(HIT)===1);
});

test('half asleep one can look at the bed, the clock and the calendar, each line once, and after the door only at the calendar',()=>{
  const at = (a,b) => { const [x,z] = place(a,b); return { x,z }; }, spots = { bed:[at(7,2.7),-Math.PI/2,0.5],clock:[at(CLOCK.a+0.8,CLOCK.b),Math.PI/2,0],calendar:[at(CALENDAR.a+0.8,CALENDAR.b),Math.PI/2,0.1] };
  for (const [id,[who,yaw,pitch]] of Object.entries(spots)) {
    assert.equal(drowsy(who,yaw,pitch,{},true)?.id,id); assert.equal(drowsy(who,yaw+Math.PI,pitch,{},true),null,id); assert.equal(drowsy(who,yaw,pitch,{ [id]:DROWSY[id].says.length },true),null,id);
    assert.equal(drowsy(who,yaw,pitch,{},false)?.id,id==='calendar' ? id : undefined);
  }
  assert.notEqual(drowsy(...spots.calendar,{ calendar:1 },true).does,DROWSY.calendar.does);
  assert.deepEqual([drowsy(...spots.bed.slice(0,2),0.1,{},true),drowsy(...spots.calendar.slice(0,2),0.5,{},true)],[null,null],'the poster over the bed and the switch under the calendar');
  assert.equal(count({ bed:1,clock:1,calendar:1 }),0,'they are not small finds');
});
