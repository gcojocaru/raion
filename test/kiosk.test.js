// What the kiosks sell: every thing is on a shelf, has a label, can be paid and carried, and lies where the window shows it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import places from '../world/places.js';
import { STALL_WARES } from '../world/stall-goods.js';
import { BOTTOMS } from '../character/character.js';
import { FRONT, KIOSK_FLAGS, SHELVES, WARES, before, boughtAs, fromKiosk, nextOf, step, toKiosk, wareOf, withKiosks } from '../world/kiosk-goods.js';
import { affords, pockets, purse } from '../pockets.js';
import { rewind } from '../chapter.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
// Whatever is drawn goes to a canvas that takes everything and remembers nothing.
const pen = new Proxy(function() {},{ get:(_,key)=>key===Symbol.toPrimitive ? () => 0 : pen,set:() => true,apply:() => pen }); globalThis.document = { createElement:() => pen,createElementNS:() => pen };
const { ADS, NOTES, layout, paint } = await import('../world/kiosk-labels.js'), { kiosk } = await import('../world/kiosk.js'), { Stock } = await import('../world/stock.js'), { KIOSKS } = await import('../world/quarter-parts.js'), { quarterMaterials } = await import('../world/quarter-materials.js'), { PRESS, STALLS } = await import('../world/bazaar-plan.js');

test('everything that is sold stands on a shelf, and every shelf holds only what is sold',()=>{
  const shown = new Set(Object.values(SHELVES).flat(2).filter(Boolean)); for (const id of shown) assert.ok(wareOf(id),id); for (const { id } of WARES) assert.ok(shown.has(id),id);
  assert.equal(new Set(WARES.map(w=>w.id)).size,WARES.length); for (const w of WARES) { assert.ok(w.name && w.says && Number.isInteger(w.lei) && w.lei>0,w.id); assert.equal(w.size.length,3,w.id); }
});

test('the letters are those of the game, with a comma under ș and ț',()=>{ for (const w of WARES) assert.doesNotMatch(w.name+w.says+(w.series ?? []).join(),/[şţŞŢ]/,w.id); });

test('what one buys is a flag of its own, which costs what the tag says',()=>{
  const ids = KIOSK_FLAGS.map(f=>f.id); assert.equal(new Set(ids).size,ids.length); for (const f of places.flags) assert.ok(!ids.includes(f.id),f.id);
  for (const w of WARES) for (const id of boughtAs(w)) { const flag = KIOSK_FLAGS.find(f=>f.id===id); assert.equal(flag.lei,-w.lei,id); assert.equal(flag.ware,w.id); }
});

test('a thing is bought once, and a gum with pictures until one has them all',()=>{
  const has = new Set(), get = id => { const next = nextOf(wareOf(id),x=>has.has(x)); if (next) has.add(next); return next; };
  assert.ok(get('mars')); assert.equal(get('mars'),undefined); const { series } = wareOf('turbo'); for (let i=0;i<series.length;i++) assert.ok(get('turbo'),i); assert.equal(get('turbo'),undefined);
});

test('it is paid from the purse, carried in the inventory, and given back when the chapter starts again',()=>{
  const flags = withKiosks(places.flags), paid = places.flags.find(f=>f.lei>0), story = new Set([paid.id]), before = purse(flags,story), [mars] = boughtAs(wareOf('mars'));
  assert.ok(affords(flags,story,mars)); story.add(mars); assert.equal(purse(flags,story),before-wareOf('mars').lei); assert.ok(pockets(flags,story).some(f=>f.id===mars)); assert.ok(!affords(flags,new Set(),mars));
  const kept = rewind(2,flags,story) ?? story; assert.ok(![...kept].includes(mars));
});

test('what a stall sells is paid like the rest, has a colour of its own, and its words are in our letters',()=>{
  const flags = withKiosks(places.flags); assert.equal(new Set(STALL_WARES.map(w=>w.dye)).size,STALL_WARES.length);
  for (const w of STALL_WARES) { const [id] = boughtAs(w), flag = flags.find(f=>f.id===id); assert.equal(flag.lei,-w.lei); assert.equal(flag.chapter,2); assert.equal(wareOf(w.id),w); assert.doesNotMatch(w.name+w.says,/[şţŞŢ]/); assert.ok(BOTTOMS.includes(w.wears[1])); }
});

test('all labels have a place in the picture, and none lies on another',()=>{
  const plan = layout(), all = [...plan.spots.values()]; for (const { id,lei } of WARES) { assert.equal(typeof plan.spots.get(id)?.draw,'function',id); assert.ok(plan.spots.has('price_'+lei)); }
  for (const s of all) assert.ok(s.x>=0 && s.y>=0 && s.x+s.w<=plan.wide && s.y+s.h<=plan.high); all.forEach((a,i)=>all.slice(i+1).forEach(b=>assert.ok(a.x+a.w<=b.x || b.x+b.w<=a.x || a.y+a.h<=b.y || b.y+b.h<=a.y)));
  paint(pen,plan);
});

test('every kiosk can be built, and what it shows is behind its own glass',()=>{
  const all = [...KIOSKS.map((k,i)=>({ x:4*i,z:0,w:2.9,seed:i+1,...k })),...STALLS.filter(s=>s.kind==='kiosk').map(s=>({ z:0,...s })),PRESS]; assert.equal(all.length,6);
  for (const k of all) {
    for (const ad of k.ads ?? []) assert.ok(ADS[ad],ad); for (const note of k.notes ?? []) assert.ok(NOTES[note],note);
    const kit = { scene:{ add() {} },stock:new Stock(quarterMaterials(),{}) }; kiosk(kit,k); const [{ wares }] = kit.kiosks; assert.ok(wares.length); assert.equal(wares.filter(w=>w.id).length,SHELVES[k.goods].flat().filter(Boolean).length);
    for (const w of wares) { assert.ok(Math.abs(w.x)+w.w/2<k.w/2,`${k.goods} ${w.id}`); assert.ok(w.z<FRONT+0.01); assert.ok(w.y>0.95 && w.y+w.h/2<2.26,`${w.id} ${w.y+w.h/2}`); }
    for (const a of wares) for (const b of wares) if (a!==b && a.row===b.row) assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2-0.001,`${a.id} and ${b.id}`);
    // From any thing one reaches every other with the keys.
    const seen = new Set([0]), next = [0]; while (next.length) { const at = next.pop(); for (const way of [[-1,0],[1,0],[0,1],[0,-1]]) { const to = step(wares,at,...way); assert.ok(wares[to]); if (!seen.has(to)) { seen.add(to); next.push(to); } } } assert.equal(seen.size,wares.length,k.goods);
  }
});

test('one looks in from the front only, however the kiosk is turned',()=>{
  for (const turn of [0,Math.PI,Math.PI/2]) { const k = { x:5,z:-3,turn,w:2.9 }, at = (x,z) => { const [X,,Z] = fromKiosk(k,[x,0,z]); return { x:X,z:Z }; }; const { x,z } = at(0.4,1); const back = toKiosk(k,{ x,z }); assert.ok(Math.abs((back.x ?? back[0])-0.4)<1e-9); assert.ok(before(k,at(0,FRONT+0.6))); assert.ok(!before(k,at(0,-2))); assert.ok(!before(k,at(3,FRONT+0.6))); }
});
