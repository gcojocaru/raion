// What the lady with the books sells: how it lies on her blanket, the camera and its films, the darkroom over the tub, the telephone, the coffee set, and the book, which is there in full.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { ATTIC, BOOK, CAMERA, COFFEE, FILM, PHONE, atHome, bought } = await import('../world/stall-goods.js'), { boughtAs, withKiosks } = await import('../world/kiosk-goods.js'), { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { STALLS } = await import('../world/bazaar-plan.js'), { TALKS } = await import('../world/bazaar-talk.js'), { default:places } = await import('../world/places.js'), { pockets } = await import('../pockets.js');
const { captionOf, createSmena, exposure, films, loaded, onFilm } = await import('../smena.js'), { MOST, createPhotos, room } = await import('../photos.js'), { HANGS, OVER, TRAYS, createDarkroom, grownBy, shade, verdict } = await import('../darkroom.js'), { createTelephone, rings } = await import('../telephone.js'), { createCoffee } = await import('../coffee.js'), { isDate, partsOf } = await import('../book.js');
const { ALARM_AT, COFFEE_AT, DARK, PHONE_AT, ROOMS, SAUCERS, THINGS, bathAt, place, roomOf } = await import('../world/flat-plan.js'), { ENTRY } = await import('../world/stair-plan.js');

test('everything lies on the blanket once, side by side, and what is said about it is there',()=>{
  const used = new Set(), { w } = STALLS.find(s=>s.goods==='attic'), wares = GOODS.attic({ add:shape=>used.add(shape),box() {},bar() {} },{ w,d:0.9,y:0.018 },()=>0.5); assert.deepEqual(wares.map(s=>s.id),ATTIC.map(t=>t.id)); assert.ok(wares.close);
  wares.reduce((a,b)=>{ assert.ok(b.x-b.w/2>=a.x+a.w/2,b.id); return b; }); for (const s of wares) assert.ok(Math.abs(s.x)+s.w/2<=w/2+0.001,s.id); for (const shape of used) if (!['box','ball','tube','cone','ring'].includes(shape)) assert.ok(GOODS_SHAPES[shape],shape);
  for (const t of ATTIC) { assert.doesNotMatch(t.name+t.says+(t.series ?? []).flat().join(''),/[şţŞŢ]/); assert.ok(!t.brings || TALKS.attic[t.brings].says); } for (const what of ['tries','saucer','flower']) assert.ok(TALKS.attic[what].says && TALKS.attic[what].tone);
});

test('the camera comes with the end of a film, and four more go through it one after the other',()=>{
  const has = set => id => set.includes(id), all = [bought(CAMERA),...boughtAs(FILM)]; assert.deepEqual(films(has([bought(FILM)])),[]); assert.deepEqual(films(has(all)),[4,12,12,12,12]);
  assert.deepEqual(loaded([4,12],0),{ nth:0,left:4 }); assert.deepEqual(loaded([4,12],3),{ nth:0,left:1 }); assert.deepEqual(loaded([4,12],4),{ nth:1,left:12 }); assert.equal(loaded([4,12],16),null); assert.equal(loaded([],0),null);
});

test('a picture is grey, and as dark as it was',()=>{
  const light = { dusk:0,lamp:false,beam:false,inside:false }, night = { ...light,dusk:1 }; assert.equal(exposure(light),1); assert.equal(exposure({ ...night,lamp:true }),0.5); assert.ok(exposure(night)<0.1); assert.ok(exposure({ ...night,beam:true })>0.5); assert.ok(exposure({ ...night,inside:true,lamp:true })>0.8); assert.ok(exposure({ ...light,inside:true })<0.1);
  const grey = much => { let n = 0; const chance = () => ((n += 0.6180339)%1), data = onFilm(Uint8ClampedArray.from({ length:60*40*4 },(_,i)=>[120,90,60,255][i%4]),60,40,much,chance); let sum = 0; for (let i=0;i<data.length;i+=4) { assert.ok(data[i]===data[i+1] && data[i]===data[i+2] && data[i+3]===255); sum += data[i]; } return sum/2400; };
  const [a,b,c] = [1,0.5,0.07].map(grey); assert.ok(a>b && b>c && a>90 && c<50,[a,b,c].join());
  const day = 'Marți, 21 noiembrie'; assert.equal(captionOf({ names:[],where:'acasă',day }),'Nimeni, acasă. Marți, 21 noiembrie.'); assert.equal(captionOf({ names:['Marcel','Sandu','Lilia'],where:'în ogradă',day }),'Marcel, Sandu și Lilia, în ogradă. Marți, 21 noiembrie.');
});

test('thirty-six pictures are kept, and the oldest developed one makes room',async()=>{
  const list = Array.from({ length:MOST },(_,id)=>({ id,state:id<3 ? 'film' : 'print' })), { left,gone } = room([...list,{ id:99,state:'film' }]); assert.equal(left.length,MOST); assert.deepEqual(gone.map(p=>p.id),[3]); assert.equal(room(Array.from({ length:MOST+1 },(_,id)=>({ id,state:'film' }))).gone[0].id,0);
  // Without a place to keep them they are there until the page is closed.
  const photos = createPhotos(null); await photos.ready; const one = photos.add({ src:'a',cap:'b' }); assert.equal(photos.film.length,1); photos.change(one,{ state:'print' }); assert.deepEqual([photos.film.length,photos.prints.length],[0,1]); photos.drop(one); assert.equal(photos.all.length,0);
});

test('in the tray a picture comes up, is right for a while, and turns black',()=>{
  for (const v of [0.1,0.5,0.9]) { assert.equal(shade(v,0),1); assert.ok(Math.abs(shade(v,1.25)-v)<0.12,`${v} ${shade(v,1.25)}`); assert.ok(shade(v,OVER+0.1)<0.08); for (let g=0;g<OVER;g+=0.05) assert.ok(shade(v,g+0.05)<=shade(v,g)+1e-9,`${v} ${g}`); } assert.ok(shade(0.1,0.4)<shade(0.9,0.4));
  assert.equal(verdict(0.2),null); assert.equal(verdict(1),'Exact cît trebe'); assert.match(verdict(0.5),/palidă/); assert.match(verdict(1.6),/întunecată/); assert.ok(grownBy(5)>0.9 && grownBy(5)<1.05); assert.match(readFileSync('world/attic-home.js','utf8'),/grown\*\(0\.5\+0\.8\*ink\)-0\.12.*grown-1\.3/s); assert.equal(TRAYS.length,3); assert.ok(HANGS*0.18<1.6);
});

// As much of the page as these need: flags, a store, and a flat that remembers what it was told to show.
function pageAt(a,b,ta,tb,own) {
  const flags = new Set(own), heard = [], shown = {}, sound = new Proxy({},{ get:(_,name)=>(...what)=>heard.push([name,...what]) }), [x,z] = place(a,b), [tx,tz] = place(ta,tb), part = name => ({ root:{ visible:false },show:(...what)=>{ shown[name] = what; },lift(k) { shown.lift = k; },shake(k) { shown.shake = k; },red(on) { shown.red = on; },load() {},hang(list) { shown.hung = list.length; },step() {} });
  const kept = new Map(), game = { sound,heard,shown,walker:{ x,z,height:5.1 },yaw:Math.atan2(x-tx,z-tz),pitch:0.45,mode:'walk',home:true,talking:false,held:new Set(),store:{ get:k=>kept.get(k),set:(k,v)=>kept.set(k,v) },story:{ has:id=>flags.has(id),set:id=>flags.add(id) },flow:{ power:{ value:[1,1,1,1,1,1,1,1,1,1,1,1,1,1] },dusk:{ value:1 } },flat:{ phone:part('phone'),coffee:part('coffee'),dark:part('dark') },said:[],cheer(text) { game.said.push(text); } }; return game;
}
const run = (one,seconds,dt = 0.05) => { for (let t=0;t<seconds;t+=dt) one.step(dt); };

test('the telephone goes to the hall, says nothing, and rings once in a blackout',()=>{
  assert.ok(rings(0.1) && !rings(0.9) && rings(1.2) && !rings(3) && !rings(-1) && !rings(99)); const [a0,a1,b0,b1] = ROOMS.hall; assert.ok(PHONE_AT.a>a0 && PHONE_AT.a<a1-0.11 && PHONE_AT.b>b0+0.1 && PHONE_AT.b<b1);
  const game = pageAt(1.9,0.9,PHONE_AT.a,PHONE_AT.b,[bought(PHONE)]), phone = createTelephone(game), F = () => { const what = phone.offer.find(); assert.ok(what); phone.offer.act(what); return what.does; };
  assert.equal(F(),'pune telefonu’ jos'); assert.ok(game.story.has(atHome(PHONE))); assert.equal(F(),'ridică receptoru’'); run(phone,4); assert.ok(!phone.on); assert.deepEqual(game.said,['Liniște']); assert.equal(game.shown.lift,0);
  run(phone,20); assert.ok(!phone.rings); game.flow.power.value[ENTRY.line] = 0; run(phone,10); assert.ok(!phone.rings); run(phone,5); assert.ok(phone.rings && game.heard.some(([name])=>name==='ding')); F(); assert.ok(!phone.rings); run(phone,1); assert.ok(game.heard.some(([name])=>name==='line')); run(phone,14); assert.ok(!phone.on); run(phone,60); assert.ok(!phone.rings);
  const mine = pockets(withKiosks(places.flags),new Set([bought(PHONE),bought(COFFEE),atHome(PHONE)])).map(f=>f.id); assert.ok(!mine.includes(bought(PHONE)) && mine.includes(bought(COFFEE)));
});

test('the coffee set stands between the clock, the candle and the glasses, and a cup is poured and drunk',()=>{
  const [,,w,d] = THINGS.dining; SAUCERS.forEach(([x,z],i)=>{ assert.ok(Math.abs(x)<w/2-0.05 && Math.abs(z)<d/2-0.05); for (const [a,b] of SAUCERS.slice(i+1)) assert.ok(Math.hypot(a-x,b-z)>0.137,`${i}`); for (const [a,b,r] of [[-0.26,-0.08,0.045],[0.15,-0.01,0.04],[0.2,0.035,0.035],[0.2,0.165,0.035]]) assert.ok(Math.hypot(a-x,b-z)>r+0.066,`${i}: ${a},${b}`); }); assert.ok(Math.hypot(COFFEE_AT.x-ALARM_AT.x,COFFEE_AT.z-ALARM_AT.z)<0.3);
  const [a,b] = THINGS.dining, game = pageAt(a-0.85,b-0.1,a,b-0.12,[bought(COFFEE)]), coffee = createCoffee(game), F = () => { const what = coffee.offer.find(); assert.ok(what); coffee.offer.act(what); return what.does; };
  assert.equal(F(),'pune ceștile pe masă'); assert.equal(F(),'toarnă o cofe'); run(coffee,3); assert.ok(coffee.full); assert.equal(F(),'bea cofeaua'); run(coffee,3); assert.ok(!coffee.full && !coffee.on); assert.equal(game.said.length,1); assert.equal(game.shown.coffee[0],1);
});

test('the bath develops one picture after the other, only with power, and only in the red light',()=>{
  const [a,b] = [DARK.a,DARK.b], game = pageAt(a,b+0.75,a,b,[bought(CAMERA)]), photos = createPhotos(null), kept = [], album = { open() { kept.push('album'); } }, does = { hidden:true }; assert.equal(bathAt(game.walker,game.yaw).id,'tub'); assert.equal(roomOf(game.walker),'bath');
  globalThis.Image = class {}; globalThis.document = { createElement:()=>({ getContext:()=>({ drawImage() {},getImageData:(x,y,w,h)=>({ data:new Uint8ClampedArray(w*h*4) }),putImageData() {} }),toDataURL:()=>'developed' }) };
  const dark = createDarkroom(game,photos,album,does); assert.equal(dark.offer.find(),null); photos.add({ src:'1',cap:'x' }); photos.add({ src:'2',cap:'y' }); assert.equal(dark.offer.find().does,'developează pozele (2)');
  game.flow.power.value[ENTRY.line] = 0; dark.offer.act(dark.offer.find()); assert.deepEqual([game.said.pop(),dark.on],['Nu-i curent!',false]); game.flow.power.value[ENTRY.line] = 1; dark.offer.act(dark.offer.find()); run(dark,2.2); assert.equal(dark.stage,'grow'); assert.ok(game.shown.red);
  dark.take(); assert.equal(game.said.pop(),'Încă nu-i gata'); run(dark,5); dark.take(); assert.equal(game.said.pop(),'Exact cît trebe'); run(dark,3.2); assert.equal(photos.prints.length,1); assert.equal(photos.prints[0].src,'developed');
  // The second one is forgotten in the tray, and begins again on another sheet.
  run(dark,12.5); assert.ok(game.said.includes('S-a înnegrit! Încă o dată')); assert.equal(photos.film.length,1); assert.ok(dark.key({ code:'Escape' })); run(dark,2); assert.ok(!dark.on && !game.shown.red); game.pitch = 0; const look = dark.offer.find(); assert.equal(look.does,'uită-te la poze'); dark.offer.act(look); assert.deepEqual(kept,['album']);
});

test('the whole book is there, in four parts, spelled as one book',()=>{
  const text = readFileSync('texts/amintiri.txt','utf8'), parts = partsOf(text); assert.equal(parts.length,4); assert.ok(text.length>139000); for (const p of parts) { assert.ok(p.length>40); assert.ok(p.every(line=>line===line.trim() && line.length)); } assert.ok(parts.slice(0,3).every(p=>isDate(p.at(-1)))); assert.match(parts[0][0],/^Stau cîteodată și-mi aduc aminte/); assert.match(parts[1][0],/^Nu știu alții cum sînt, dar eu, cînd mă gîndesc/); assert.match(parts[3].at(-1),/păcatele!$/);
  // What a scanner takes for something else.
  assert.doesNotMatch(text,/[şţŞŢ¬|<>\\_]|\d[a-zăîșț]|  |[a-zăîșț][A-ZĂÎȘȚ][a-zăîșț]|\blar\b|\bsunt\b/); assert.equal((text.match(/„/g) ?? []).length,(text.match(/”/g) ?? []).length); assert.ok(BOOK.lei===2);
});
