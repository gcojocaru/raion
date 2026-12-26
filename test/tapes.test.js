// The cassettes of the bazaar: what is on them, how they lie there, and what one hears at the stall and at home.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { TAPES, bought } = await import('../world/stall-goods.js'), { DARK, AFTER, RINGING, RINGS, STOPS, TUNES, aged, dying, lasts, spooled, telephone } = await import('../world/tapes.js'), { line, score, seconds, beats } = await import('../world/disco-music.js');
const { GOODS, GOODS_SHAPES } = await import('../world/bazaar-goods.js'), { STALLS } = await import('../world/bazaar-plan.js'), { LOOKS } = await import('../world/cassettes.js'), { TALKS } = await import('../world/bazaar-talk.js'), { MOTHER, REMARK, createTapeDeck } = await import('../tape-deck.js'), { PLAYER } = await import('../world/depot-plan.js'), { earshot, place } = await import('../world/flat-plan.js');
const loud = list => Math.sqrt(list.reduce((sum,v)=>sum+v*v,0)/list.length);

test('each cassette lies on the rack once, beside the others and before the boxes, and every shape is there',()=>{
  const used = new Set(), { w } = STALLS.find(s=>s.goods==='cassettes'), wares = GOODS.cassettes({ add:shape=>used.add(shape),box() {},bar() {} },{ w,d:0.9,y:0.846,back:-1.58 },()=>0.5); assert.deepEqual(wares.map(s=>s.id),TAPES.map(t=>t.id)); assert.ok(wares.close);
  wares.reduce((a,b)=>{ assert.ok(b.x-b.w/2>=a.x+a.w/2,b.id); return b; }); for (const s of wares) assert.ok(Math.abs(s.x)+s.w/2<=w/2,s.id); for (const shape of used) if (!['ball','tube','cone','ring'].includes(shape)) assert.ok(GOODS_SHAPES[shape],shape);
  for (const t of TAPES) { assert.ok(LOOKS[t.id],t.id); assert.doesNotMatch(t.name+t.says,/[şţŞŢ]/); assert.ok(!t.brings || TALKS.cassettes[t.brings].says); assert.ok(TUNES[t.plays] || ['waltz','blank'].includes(t.plays),t.id); } assert.equal(new Set(TAPES.map(t=>t.plays)).size,TAPES.length);
});

test('every song is whole and shorter than a minute, and what happens on a tape happens after most of it',()=>{
  for (const [id,song] of Object.entries(TUNES)) { const long = line(song.hook).reduce((n,o)=>n+o.long,0); assert.equal(long%16,0,id); assert.ok(lasts(id)<60,id); for (const n of score(song)) { assert.ok(n.at>=0 && n.at<beats(song),id); if (n.midi!==null) assert.ok(n.midi>=24 && n.midi<=100,`${id} plays ${n.midi}`); } }
  assert.ok(RINGS>0.5*lasts('popsa') && RINGS+RINGING<lasts('popsa') && DARK>0.7*lasts('rap')); assert.ok(MOTHER>DARK+STOPS && MOTHER<lasts('rap')-1); assert.ok(REMARK<MOTHER);
});

test('when the light goes the song sinks and stops, the hiss stays, and a tape swims without losing its place',()=>{
  const rate = 4000, song = Float32Array.from({ length:rate*Math.ceil(seconds(TUNES.rap)+1) },(_,i)=>0.5*Math.sin(6.283*200*i/rate)), rap = spooled('rap',song,rate), part = (a,b) => [...rap.slice(a*rate,b*rate)];
  assert.ok(Math.abs(rap.length/rate-lasts('rap'))<0.01); assert.ok(loud(part(5,DARK))>0.25); const after = loud(part(DARK+STOPS+0.1,DARK+STOPS+AFTER.rap)); assert.ok(after<0.03 && after>0.002,String(after));
  const turns = list => list.reduce((n,v,i)=>n+(i && v*list[i-1]<0),0), slow = dying(song,rate,1,1); assert.ok(turns([...slow.slice(1.5*rate,1.8*rate)])<0.6*turns([...slow.slice(0.5*rate,0.8*rate)])); assert.equal(slow.length,2*rate);
  const worn = aged(song,rate,{ hiss:0 }); assert.equal(worn.length,song.length); assert.ok(worn.every(Number.isFinite)); assert.ok(Math.abs(loud([...worn])-loud([...song]))<0.03);
  const bell = telephone(8000,RINGING), of = (a,b) => loud([...bell.slice(a*8000,b*8000)]); assert.ok(bell.every(v=>Math.abs(v)<0.6)); assert.ok(of(0.2,1.3)>10*of(2.1,2.6)); assert.ok(of(2.8,3.9)>0.02);
});

// A page without sound: the reels turn all the same, and the clock runs.
function shop() {
  const set = new Set(), said = [], log = [], deck = {}, reels = [], kiosks = { chosen:null }, game = { story:{ has:id=>set.has(id),heard:()=>false },sound:{ clack:()=>log.push('clack'),click() {},say() {},context:undefined,tape:{} },walker:{ x:PLAYER.x,z:PLAYER.z+0.9 },yaw:0,held:new Set(),home:false,talking:false,turn() {},say:text=>said.push(text),praise(goods,what = 'tries') { const key = goods+' '+what; if (said.includes(key)) return false; said.push(key); return true; },place:{ kiosks:[{ goods:'cassettes',wares:{ deck } }] },flat:{ reels:{ step:(delta,how)=>reels.push(how) } } };
  const tapes = createTapeDeck(game,kiosks,()=>log.push('hush')); return { set,said,log,deck,reels,kiosks,game,tapes,run(s) { for (let t=0;t<s;t+=0.05) tapes.step(0.05); },look:id=>{ kiosks.chosen = id && { goods:'cassettes',id }; } };
}
test('at the stall one hears what one looks at, and what he has to say comes once',()=>{
  const { deck,said,tapes,run,look,game } = shop(); run(1); assert.equal(deck.plays,'tape_metal'); assert.ok(!tapes.on); look('tape_blank'); run(6); assert.deepEqual(said,[]); assert.equal(deck.plays,'tape_blank');
  look('tape_rap'); run(6); assert.deepEqual(said,['cassettes tries']); assert.equal(tapes.plays.id,'tape_rap'); run(MOTHER-4); assert.deepEqual(said,['cassettes tries','cassettes mama']); assert.equal(deck.speed,0); run(8); assert.equal(deck.speed,1);
  // It plays to its end when he turns away, and then the waltz of the yard is back.
  look(null); run(5); assert.ok(tapes.on); run(60); assert.ok(!tapes.on); assert.equal(deck.plays,'tape_metal'); assert.equal(said.length,2); look('tape_techno'); run(1); assert.ok(tapes.on); game.place = {}; run(0.1); assert.ok(!tapes.on);
});
test('at home the player takes what he has bought, one after the other, once chapter 3 is over',()=>{
  const { set,said,log,reels,game,tapes,run } = shop(), F = () => { const what = tapes.offer.find(); if (what) tapes.offer.act(what); return what && what.does; }; game.place = {}; game.home = true;
  set.add(bought(TAPES[4])); set.add(bought(TAPES[0])); set.add('keep'); assert.equal(tapes.offer.find(),null); set.add('chapter_three'); game.yaw = Math.PI; assert.equal(tapes.offer.find(),null); game.yaw = 0;
  assert.equal(F(),'pune „Metal 95”'); assert.deepEqual(log,['hush']); run(2); assert.equal(reels.at(-1).plays,'tape_metal'); const stop = tapes.offer.find(); assert.equal(tapes.offer.says(stop),'oprește caseta, R – pune „Rap”'); assert.ok(tapes.skip(stop)); assert.ok(!tapes.skip({})); run(MOTHER+1.2); assert.deepEqual(said,['Mama lui: „Iar!”']);
  run(20); assert.ok(!tapes.on); assert.equal(reels.at(-1).plays,undefined); assert.equal(F(),'pune „Metal 95”'); assert.equal(F(),'oprește caseta'); assert.ok(!tapes.on); assert.equal(F(),'pune „Rap”'); run(MOTHER+1.2); assert.equal(said.length,1); set.delete(bought(TAPES[4])); run(0.1); assert.ok(!tapes.on);
});
test('from another room the player is heard through the doors',()=>{ const [x,z] = place(1.4,4.2), far = earshot({ x,z },[PLAYER.x,0,PLAYER.z]), near = earshot({ x:PLAYER.x,z:PLAYER.z+1 },[PLAYER.x,0,PLAYER.z]); assert.ok(far.doors>0 && far.far>near.far); assert.equal(near.doors,0); assert.ok(Math.hypot(near.at[0]-PLAYER.x,near.at[1]-PLAYER.z)<1e-6); });
