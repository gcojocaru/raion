// What the old electrician sells: how it lies there, how long a torch burns, the watch, the calculator and the alarm clock.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { ALARM, CALC, CELLS, DYNAMO, ELECTRICS, TORCH, atHome, bought } = await import('../world/stall-goods.js'), { WARES, boughtAs, nextOf, withKiosks } = await import('../world/kiosk-goods.js'), { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { STALLS } = await import('../world/bazaar-plan.js'), { TALKS } = await import('../world/bazaar-talk.js');
const { glow, inside, packets, reach, whirring } = await import('../torch.js'), { GONE, LAIRS, open, ran } = await import('../world/eyes.js'), { MELODIES, dayOf, notesOf, timeOf } = await import('../watch.js'), { blank, digits, keyOf, pressed } = await import('../calculator.js'), { AHEAD, RINGS, WINDS, ringing } = await import('../alarm.js');
const { perform, carried, LOOK } = await import('../character/acts.js'), { CHAPTERS } = await import('../chapter.js'), { ALARM_AT, THINGS, ROOMS, place } = await import('../world/flat-plan.js'), { default:places } = await import('../world/places.js'), { pockets } = await import('../pockets.js');

test('everything lies on the folding bed once, side by side, and the two torches point at whoever sells them',()=>{
  const used = new Set(), { w } = STALLS.find(s=>s.goods==='batteries'), wares = GOODS.batteries({ add:shape=>used.add(shape),box() {},bar() {} },{ w,d:0.7,y:0.426 },()=>0.5); assert.deepEqual(wares.map(s=>s.id),ELECTRICS.map(t=>t.id)); assert.ok(wares.close);
  wares.reduce((a,b)=>{ assert.ok(b.x-b.w/2>=a.x+a.w/2,b.id); return b; }); for (const s of wares) assert.ok(Math.abs(s.x)+s.w/2<=w/2+0.001,s.id); for (const shape of used) if (!['box','ball','tube','cone','ring'].includes(shape)) assert.ok(GOODS_SHAPES[shape],shape);
  for (const id of [TORCH.id,DYNAMO.id]) { const { from,to } = wares.lamps[id]; assert.ok(to[2]<from[2] && to[1]>from[1],id); } for (const t of ELECTRICS) { assert.doesNotMatch(t.name+t.says,/[şţŞŢ]/); assert.ok(!t.brings || TALKS.batteries[t.brings].says); }
  for (const what of ['tries','palm','lit']) assert.ok(TALKS.batteries[what].says && TALKS.batteries[what].tone); assert.equal(TALKS.batteries.lit.by,'Sandu');
});

test('batteries burn one packet after the other, yellow at the end, and the good ones last three times as long',()=>{
  const has = set => id => set.includes(id), all = [bought(TORCH),...boughtAs(CELLS),'kiosk_duracell']; assert.deepEqual(packets(has([bought(CELLS)])),[]); const list = packets(has(all)); assert.equal(list.length,2+CELLS.series.length); assert.equal(list.at(-1),3*CELLS.burns); assert.equal(WARES.find(w=>w.id==='duracell').burns,list.at(-1));
  assert.deepEqual(inside(list,0),{ nth:0,left:1 }); assert.equal(inside(list,TORCH.burns+1).nth,1); assert.equal(inside(list,list.reduce((a,b)=>a+b)),null); assert.equal(inside([],0),null);
  assert.deepEqual(glow(1),{ much:1,yellow:0 }); assert.equal(glow(0.5).much,1); assert.ok(glow(0).much>0.1 && glow(0).much<0.3 && glow(0).yellow===1); for (let l=0;l<1;l+=0.1) assert.ok(glow(l).much<=glow(l+0.1).much);
  let next, set = []; while ((next = nextOf(CELLS,has(set)))) set.push(next); assert.deepEqual(set,boughtAs(CELLS)); assert.equal(whirring(0),1); assert.ok(whirring(2)<0.01);
});

test('the light stops at the first thing in its way',()=>{
  const at = { x:0,z:0 }; assert.equal(reach(at,[0,1],[],9),9); assert.ok(Math.abs(reach(at,[0,1],[{ x:0,z:5,r:1 },{ x:0,z:8,w:2,d:2 }])-4)<1e-9); assert.ok(Math.abs(reach(at,[1,0],[{ x:6,z:0,w:2,d:4,turn:0 }])-5)<1e-9); assert.ok(Math.abs(reach(at,[1,0],[{ x:6,z:0,w:2,d:4,turn:Math.PI/2 }])-4)<1e-9);
  assert.equal(reach(at,[0,1],[{ x:0,z:-5,r:1 },{ x:4,z:4,r:1 },{ x:0,z:-3,w:1,d:1 }]),12);
});

test('eyes open at once, blink, and are gone, and they never sit in a wall',async()=>{
  assert.equal(open(-1),0); assert.equal(open(0.5),1); assert.ok(open(1.38)<0.1); assert.equal(open(GONE+0.01),0); assert.equal(ran(1),0); assert.ok(ran(GONE)>1.5); assert.ok(LAIRS.length>5);
  for (const [i,[x,z,way]] of LAIRS.entries()) { assert.ok(Math.abs(way)===1); for (const [a,b] of LAIRS.slice(i+1)) assert.ok(Math.hypot(a-x,b-z)>5); }
});

test('the watch tells the time and the day of every chapter, and its melodies are short and shrill',()=>{
  assert.deepEqual(timeOf(18.5*3600+61),{ hours:18,minutes:31,seconds:1 }); assert.equal(timeOf(86400).hours,0); for (const c of CHAPTERS) { const { day,date } = dayOf(c.day); assert.ok(['LU','MA','MI','JO'].includes(day),c.day); assert.ok(date>0 && date<32); }
  for (const m of MELODIES) { const notes = notesOf(m); assert.ok(notes.length>9,m.name); const [at,,long] = notes.at(-1); assert.ok(at+long>1.5 && at+long<6.5,`${m.name} ${at+long}`); for (const [,hz,last] of notes) assert.ok(hz>300 && hz<2700 && last>0.05,m.name); }
  const [quiet,up] = [0,LOOK/2].map(at=>perform({ does:'glance',at },3,'male')); assert.ok(up.busy===1 && quiet.busy===0); assert.ok(up.left[3]>1.2); assert.ok(!up.right); assert.ok(perform({ does:'glance',at:1,lamp:true },3,'male').right[7]>0.9); assert.ok(carried('torch') && carried('glance') && !carried('watch'));
});

test('the calculator counts as a cheap one does',()=>{
  const type = text => [...text].reduce((s,k)=>pressed(s,k),blank()).shown;
  assert.equal(type('12+7='),'19'); assert.equal(type('2+3×4='),'20'); assert.equal(type('9−12='),'-3'); assert.equal(type('1÷3='),'0.3333333'); assert.equal(type('1÷0='),'E'); assert.equal(type('1÷0=5'),'E'); assert.equal(type('1÷0=C5'),'5'); assert.equal(type('99999999+1='),'E'); assert.equal(type('123456789'),'12345678'); assert.equal(type('0.1+0.2='),'0.3'); assert.equal(type('9√'),'3'); assert.equal(type('5±+8='),'3'); assert.equal(type('50+10%='),'55'); assert.equal(type('5+×3='),'15'); assert.equal(type('1..5'),'1.5'); assert.equal(type('2+3+'),'5');
  assert.equal(digits(1e8),'E'); assert.equal(digits(-0.00000001),'0'); assert.equal(keyOf({ key:'*' }),'×'); assert.equal(keyOf({ key:'7' }),'7'); assert.equal(keyOf({ key:'q' }),undefined);
});

test('the alarm clock goes from the pockets to the kitchen table, seven minutes ahead',()=>{
  const flags = withKiosks(places.flags), has = pockets(flags,new Set([bought(ALARM),bought(CALC)])).map(f=>f.id); assert.ok(has.includes(bought(ALARM))); const after = pockets(flags,new Set([bought(ALARM),bought(CALC),atHome(ALARM)])).map(f=>f.id); assert.ok(!after.includes(bought(ALARM)) && after.includes(bought(CALC)));
  assert.equal(AHEAD,420); assert.equal(ringing(0),0); assert.ok(ringing(WINDS+0.1)===1 && ringing(WINDS+RINGS)===0); const [a,b,w,d] = THINGS.dining, [x,z] = place(a,b); assert.ok(Math.hypot(ALARM_AT.x-x,ALARM_AT.z-z)<Math.hypot(w,d)/2-0.05); assert.ok(ROOMS.kitchen);
});
