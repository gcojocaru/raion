// The tracksuits of the bazaar: what they cost, two pieces that go on together, the run against whoever sells them, and what is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

globalThis.document = { createElement:() => ({ append() {},replaceChildren() {},style:{},dataset:{} }) };
const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { CHEAPER, FIRST, STOPWATCH, SUITS, bought, piecesOf, rustles } = await import('../world/stall-goods.js'), { withKiosks } = await import('../world/kiosk-goods.js'), { default:places } = await import('../world/places.js'), { pockets, purse } = await import('../pockets.js'), { GIFTS, BASIC, owned, undone, putOn, isOn } = await import('../closet.js');
const { BOTTOMS, JACKETS, readCharacter } = await import('../character/character.js'), { BOUNDS, CUSTOMERS, SELLERS, STALLS, STREET, THINGS, at, solids } = await import('../world/bazaar-plan.js'), { pushOut } = await import('../world/solid.js'), { createFitting } = await import('../fitting.js'), { createMirror } = await import('../mirror.js'), { createLap } = await import('../lap.js'), { JOG, WALK, stepWalker, turnTo } = await import('../walk.js');
const plan = await import('../world/lap-plan.js'), { LINE, MINE, HERS, TURNS, LAP, SPRINT, STEADY, breathe, fresh, herPace, paceOf, doneAt, bestOf, seconds } = plan, { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { SUIT_SHAPES } = await import('../world/tracksuits.js'), { TALKS } = await import('../world/bazaar-talk.js');
const flags = withKiosks(places.flags), stall = STALLS.find(s=>s.goods==='tracksuits'), clear = ({ x,z },r = 0.26) => { const [px,pz] = pushOut(solids,x,z,r); return Math.hypot(px-x,pz-z)<1e-6; };

test('a suit is a jacket and trousers, and once she was first one of them costs three lei less',()=>{
  assert.deepEqual(SUITS.map(s=>s.lei),[18,16,14]); assert.equal(new Set(SUITS.flatMap(s=>piecesOf(s).map(p=>p.join()))).size,6);
  for (const s of SUITS) { const [[a,jacket],[b,bottom]] = piecesOf(s); assert.deepEqual([a,b],['jacket','bottom']); assert.ok(JACKETS.includes(jacket) && BOTTOMS.includes(bottom)); assert.deepEqual(GIFTS[bought(s)],piecesOf(s)); assert.doesNotMatch(s.name+s.says,/[şţŞŢ]/); assert.ok(existsSync(`textures/pockets/${s.id}.webp`),s.id); }
  const [silk,stripes] = SUITS, set = new Set(['paid']), has = id => set.has(id), rich = purse(flags,set); assert.equal(silk.off(has),null); set.add(FIRST); assert.equal(purse(flags,set),rich); assert.deepEqual(silk.off(has),{ lei:3,flag:CHEAPER });
  set.add(CHEAPER).add(bought(silk)); assert.equal(purse(flags,set),rich-15); assert.equal(stripes.off(has),null);
  assert.ok(!pockets(flags,set).some(f=>[FIRST,CHEAPER].includes(f.id))); set.add(STOPWATCH); assert.ok(pockets(flags,set).some(f=>f.id===STOPWATCH)); assert.ok(existsSync('textures/pockets/stopwatch.webp'));
});

test('both pieces go on behind the sheet, he sees himself in the mirror, and they hang in the wardrobe one by one',()=>{
  const [silk] = SUITS, own = BASIC, log = []; let look = readCharacter({ ...own }); const walker = { ...at(stall,0,1.3),height:0,heading:0,speed:0 }, thing = kind => THINGS.find(t=>t.kind===kind), root = { hidden:true,replaceChildren() {} };
  const game = { walker,solids,edges:BOUNDS,mode:'walk',talking:false,calm:{ matches:false },sound:{ rustle() {},click() {} },held:new Set(),place:{ fitting:{ ...thing('fitting'),draw() {} },mirror:thing('mirror') },face() {},cheer() {},praise:goods=>log.push(goods),lend:()=>assert.fail('it is his'),wear:piece=>{ look = readCharacter({ ...look,...putOn(piece) }); },wearing:piece=>isOn(look,piece),reflect:ware=>mirror.start(ware) };
  const mirror = createMirror(game,root), fitting = createFitting(game,()=>[]), silent = rustles(look); assert.ok(!silent); assert.ok(fitting.start(piecesOf(silk),silk)); let t = 0, both = false; for (;fitting.on && t<30;t+=0.02) { fitting.step(0.02); const on = piecesOf(silk).filter(game.wearing).length; assert.notEqual(on,1); both ||= on===2; }
  assert.ok(both); assert.ok(t<22,String(t)); assert.ok(mirror.on); for (t=0;root.hidden && t<9;t+=0.02) mirror.step(0.02); assert.ok(t<7); assert.ok(rustles(look)); assert.deepEqual(log,[]); mirror.stop(); assert.ok(piecesOf(silk).every(game.wearing));
  const mine = Object.fromEntries(owned(own,new Set([bought(silk)]))); assert.ok(mine.jacket.some(([p])=>p==='parachute')); assert.ok(mine.bottom.some(([p])=>p==='parachute pants')); assert.ok(!piecesOf(silk).some(p=>isOn(undone(look,own,new Set()),p)));
});

// Runs the whole way on an empty street. `sprints` says when.
function alone(sprints) { let x = LINE.x, turned = false, t = 0, wind = fresh(), spent = 0; for (;t<90;t+=0.02) { const done = doneAt(x,turned), on = sprints(done,wind); wind = breathe(wind,0.02,{ sprints:on,moves:true }); spent += +wind.spent; x += (turned ? -1 : 1)*paceOf(wind,on)*0.02; if (x>=TURNS) turned = true; if (turned && x<=LINE.x) break; } return { t,spent }; }
const hers = () => { let x = LINE.x, turned = false, t = 0; for (;t<90;t+=0.02) { x += (turned ? -1 : 1)*herPace(doneAt(x,turned))*0.02; if (x>=TURNS) turned = true; if (turned && x<=LINE.x) return t; } };
test('whoever sprints off at once runs out of breath and loses, and whoever keeps it for the end can win',()=>{
  assert.ok(LAP>70 && LAP<90,String(LAP)); const she = hers(), hasty = alone(()=>true), lazy = alone(()=>false), wise = alone((done,{ left })=>left>0.15 && (left>0.5 || done>0.65)); assert.ok(hasty.spent>0); assert.ok(hasty.t>she+0.8,`${hasty.t} ${she}`); assert.ok(lazy.t>she+0.8,`${lazy.t} ${she}`); assert.equal(wise.spent,0); assert.ok(wise.t<she-0.5,`${wise.t} ${she}`); assert.ok(she>18 && she<26,String(she));
  assert.ok(SPRINT>JOG && STEADY>WALK); assert.deepEqual([0.1,0.6,0.9].map(herPace),[...[0.1,0.6,0.9].map(herPace)].sort()); let w = { left:0,spent:true }; for (let i=0;i<500;i++) w = breathe(w,0.02,{ sprints:true,moves:true }); assert.ok(!w.spent || w.left<plan.AGAIN); assert.equal(seconds(21.349),'21,3');
});

test('the line of chalk is on free ground, and so is all of her way out',()=>{ for (const p of [MINE,HERS,...plan.OUT]) assert.ok(clear(p),JSON.stringify(p)); assert.ok(MINE.x<LINE.x && HERS.x<LINE.x); assert.ok(TURNS<BOUNDS.right && Math.abs(LINE.z-STREET.z)<0.01); });

// The whole run with the shoppers in the street. `runs` says whether he sprints, and `lefts` whether he has two left galoshes on.
function street({ sprint = () => false,set = new Set(),heard = new Set(['2']),lefts = false,saved = {},stray = false,wet = 0 } = {}) {
  const seller = SELLERS.find(p=>p.id==='bazaar-tracksuits'), one = { here:true,person:seller,at:{ x:seller.x,z:seller.z,heading:seller.turn,speed:0,height:0 },solid:{ x:seller.x,z:seller.z,r:0.26 } }, said = [], log = [], walker = { x:LINE.x,z:LINE.z,height:0,heading:0,speed:0 }; let yaw = MINE.turn, splashes = 0;
  const store = { get:key=>saved[key] ?? null,set:(key,value)=>{ saved[key] = value; } }, others = CUSTOMERS.map(p=>({ x:p.x,z:p.z,r:0.26 })), game = { walker,solids:[...solids,...others,one.solid],edges:BOUNDS,mode:'walk',talking:false,remark:null,held:new Set(),hero:{},place:{ ground:() => [1,0,0] },flow:{ wet:{ value:wet } },people:{ all:new Map([[seller.id,one]]) },story:{ has:id=>set.has(id),set:id=>set.add(id),heard:(who,id)=>heard.has(id) },store,turn() {},cheer:text=>log.push(text),say:text=>log.push(text),sound:{ tap() {},clap() {},pant() {} },
    once(who,line) { if (game.remark || heard.has(line.id)) return; heard.add(line.id); said.push(line.id); game.remark = { left:2 }; } };
  const lap = createLap(game,{ on:false,pull:()=>lefts ? 0.1 : 0,splash() { splashes++; } }), offered = lap.offer.find(); if (offered) lap.offer.act(); let t = 0, worst = 0, race = 0, off = 0; const calls = lap.on;
  for (;lap.state && t<150;t+=1/30) {
    const delta = 1/30, sprints = lap.running && sprint(lap); if (game.remark && (game.remark.left -= delta)<0) game.remark = null;
    if (!lap.way(delta) && lap.running) { race += delta; yaw = lap.lead(yaw,delta); off = Math.max(off,Math.abs(turnTo(yaw,MINE.turn,9)-yaw)); stepWalker(walker,delta,{ aim:stray ? [0,-1] : [0,1],yaw,pace:lap.pace(sprints),solids,yard:BOUNDS }); } else if (!lap.on) walker.speed = 0;
    lap.step(delta,{ sprints }); one.runs?.(delta); if (one.at) { Object.assign(one.solid,{ x:one.at.x,z:one.at.z }); const [px,pz] = pushOut(others,one.at.x,one.at.z,0.2); worst = Math.max(worst,Math.hypot(px-one.at.x,pz-one.at.z)); }
  }
  return { set,heard,said,log,saved,one,walker,lap,t,worst,race,splashes,seller,offered,calls };
}
test('she comes out, runs, says what she has to say once, and goes back behind her goods',()=>{
  const lost = street(); assert.ok(lost.calls); assert.deepEqual(lost.said,['runs','first']); assert.ok(lost.set.has(FIRST) && !lost.set.has(STOPWATCH)); assert.ok(lost.log.includes('Locu’ doi!')); assert.ok(lost.worst<0.02,String(lost.worst));
  assert.ok(Math.hypot(lost.one.at.x-lost.seller.x,lost.one.at.z-lost.seller.z)<0.3); assert.equal(lost.one.runs,undefined); assert.equal(lost.one.person,lost.seller); assert.ok(lost.t<70,String(lost.t));
  const wise = ({ state,wind }) => wind.left>0.15 && (wind.left>0.5 || state.time>14);
  const won = street({ sprint:wise,set:new Set([FIRST]),heard:new Set(['2','runs','first']) }); assert.deepEqual(won.said,['second'],won.log.join()); assert.ok(won.set.has(STOPWATCH)); assert.ok(won.log.includes('Locu’ întîi!')); assert.deepEqual(won.saved,{});
  // From now on there is a time, and the best one is kept.
  const timed = street({ sprint:wise,set:won.set,heard:won.heard,saved:{ [plan.KEPT]:'40.00' } }); assert.deepEqual(timed.said,[]); assert.ok(timed.log.some(l=>/secunde\. Record!$/.test(l)),timed.log.join()); const best = bestOf({ get:key=>timed.saved[key] }); assert.ok(best>18 && best<24,String(best));
  const worse = street({ set:won.set,heard:won.heard,saved:{ [plan.KEPT]:'12.50' } }); assert.ok(worse.log.some(l=>l.endsWith('Recordu’ îi 12,5.'))); assert.equal(worse.saved[plan.KEPT],'12.50');
});
test('two left galoshes she notices, nobody is called before she has told everything, and whoever strays has lost',()=>{
  assert.deepEqual(street({ lefts:true }).said.slice(0,2),['runs','stumbles']); assert.ok(!street({ heard:new Set(['1']) }).offered); const gone = street({ stray:true }); assert.ok(gone.log.includes('N-ai ajuns!'),gone.log.join()); assert.ok(gone.set.has(FIRST));
  // In the rain she is no faster through the puddles than anybody else.
  const rain = street({ wet:1 }); assert.ok(rain.splashes>3,String(rain.splashes)); assert.equal(street().splashes,0);
  const lines = ['runs','stumbles','first','second'].map(id=>TALKS.tracksuits[id]); assert.ok(lines.every(l=>l.says && l.tone)); assert.ok(lines.reduce((n,l)=>n+l.says.length,0)<=270);
});

test('the suits are whole and light, each lies on the counter once, and the cardboard is always there',()=>{
  const used = {}, stock = { add(shape,material,at,size,tone,turn,extra) { used[shape] = (used[shape] ?? 0)+1; for (const n of [...at,...size,...extra ?? []]) assert.ok(Number.isFinite(n),shape); },box() {},bar() {} }, wares = GOODS.tracksuits(stock,{ w:stall.w,y:0.84,back:-1.6 },()=>0.5); assert.deepEqual(wares.map(w=>w.id),SUITS.map(s=>s.id)); wares.reduce((a,b)=>{ assert.ok(a.x+a.w/2<b.x-b.w/2); return b; });
  let all = 0; for (const [name,make] of Object.entries(SUIT_SHAPES)) { assert.equal(GOODS_SHAPES[name],make); const g = make(); for (const list of Object.values(g.attributes)) assert.ok(list.array.every(Number.isFinite),name); all += used[name]*(g.index ? g.index.count/3 : 2); } assert.ok(all<6000,String(all));
  // The front of the jacket faces whoever stands before it, and every normal points out.
  const g = SUIT_SHAPES['suit-top'](), p = g.attributes.position, n = g.attributes.normal; let good = 0, bad = 0; for (let i=0;i<8*7*2;i++) if (Math.abs(p.getZ(i))>0.02) p.getZ(i)*n.getZ(i)>0 ? good++ : bad++; assert.ok(good>20*(bad || 1),`${good} ${bad}`);
});
