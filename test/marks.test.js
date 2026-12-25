import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import places from '../world/places.js';
import { FINDS } from '../eggs.js';
import { pushOut } from '../world/solid.js';
import { BENCH } from '../world/seats.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { CELLS,RUTS,gutters,lay } = await import('../world/marks.js'), { dropped,GONE,SHRINKS,SIDE } = await import('../world/litter.js'), { aired,front,leftBehind } = await import('../world/lived-in.js');
const { footprint,garages } = await import('../world/props.js'), { squares } = await import('../world/squares.js'), { seeded } = await import('../world/geom.js'), { BASE,FLOOR } = await import('../world/stair-plan.js');

// A Stock that only writes down what it is given.
const notes = () => { const all = [], put = kind => (...what) => all.push([kind,...what]); return { all,at() {},box:put('box'),bar:put('bar'),add:put('add') }; };
// The garages stand as in district.js.
const roofs = garages(notes(),8,8).map(([x,h,f])=>[-31-x,h,40.6-f]), left = []; leftBehind({ stock:notes(),solids:left,roofs });
const solids = [...places.props.flatMap(footprint),...left], benches = solids.filter(s=>s.seat===BENCH), crowns = [{ x:-23,z:-9.4,r:0.38 },{ x:13.5,z:8,r:0.23 }], where = { solids,benches,crowns,bins:[{ x:38,z:36.6 }],doors:[[-19.5,-23],[4.5,-23]] };

test('every mark on the ground keeps to its own drawing, and all of them are cheap',()=>{
  const { pos,uv,tone,slick } = lay(where), boxes = Object.values(CELLS), n = pos.length/3;
  assert.ok([...pos,...uv,...tone,...slick].every(Number.isFinite)); assert.deepEqual([uv.length,tone.length,slick.length],[2*n,4*n,2*n]);
  for (const [i,a] of boxes.entries()) { assert.ok(a[0]>=0 && a[1]>=0 && a[0]+a[2]<=2048 && a[1]+a[3]<=1024); for (const b of boxes.slice(i+1)) assert.ok(a[0]+a[2]<=b[0] || b[0]+b[2]<=a[0] || a[1]+a[3]<=b[1] || b[1]+b[3]<=a[1]); }
  for (let t=0;t<n;t+=3) { const at = [0,1,2].map(k=>[uv[2*(t+k)]*2048,uv[2*(t+k)+1]*1024]); assert.ok(boxes.some(([l,o,w,h])=>at.every(([u,v])=>u>l && u<l+w && v>o && v<o+h)),`triangle ${t/3} is on two drawings`); }
  assert.ok(n/3<4000,`${n/3} triangles`);
});
test('leaves lie in the gutter and not on the kerb, and wheels keep out of what stands there',()=>{
  for (const { line:[a,,b],long } of gutters()) assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-long)<1e-6);
  for (const [points] of RUTS) for (const [i,[x,z]] of points.slice(1).entries()) for (let t=0;t<=1;t+=0.05) { const [u,v] = points[i], a = u+(x-u)*t, b = v+(z-v)*t; assert.ok(!left.some(s=>Math.hypot(s.x-a,s.z-b)<(s.r ?? s.w/2)+0.2),`${a.toFixed(1)}, ${b.toFixed(1)}`); }
});
test('what has been dropped lies beside things and not in them, and only what is near is drawn',()=>{
  const all = dropped(where); assert.ok(all.length>1500 && all.every(p=>[p.x,p.z,p.turn,p.size].every(Number.isFinite)));
  for (const p of all) for (const s of solids) if (!s.seat && s.r) assert.ok(Math.hypot(p.x-s.x,p.z-s.z)>=s.r-1e-6,`${p.kind} in ${s.x}, ${s.z}`);
  assert.deepEqual(dropped(where),all); assert.ok(SHRINKS<GONE);
  for (const some of squares(all,p=>[p.x,p.z],SIDE)) assert.ok(some.length<1600,`${some.length} pieces in one square`);
});
test('nothing left behind stands in the way',()=>{
  for (const p of places.people) for (const at of [p,...(p.walk ?? [])]) assert.ok(!left.some(s=>Math.hypot(s.x-at.x,s.z-at.z)<(s.r ?? Math.max(s.w,s.d)/2)+0.35),p.name);
  for (const p of places.props) for (const a of footprint(p)) assert.ok(!left.some(s=>Math.hypot(s.x-a.x,s.z-a.z)<0.5),p.id);
  for (const { at,reach,id } of FINDS.filter(f=>f.at)) { let near = false; for (let a=0;a<6.3;a+=0.2) { const x = at[0]+0.7*reach*Math.cos(a), z = at[1]+0.7*reach*Math.sin(a), [u,v] = pushOut(solids,x,z,0.28,0); near ||= Math.hypot(u-x,v-z)<0.01; } assert.ok(near,id); }
});
test('no balcony has the same as the one beside it or above it, and a third has nothing',()=>{
  // The name of the thing is not told, so what is drawn is compared: always with the same luck.
  const drawn = (b,f) => { let n = 0; const stock = notes(), pick = () => n++<2 ? 0.34 : 0.5; aired(stock,0,0,0,b,f,pick); return JSON.stringify(stock.all); };
  for (let b=0;b<24;b++) for (let f=1;f<9;f++) { assert.notEqual(drawn(b,f),drawn(b+1,f)); assert.notEqual(drawn(b,f),drawn(b,f+1)); }
  const pick = seeded(3); let none = 0; for (let i=0;i<900;i++) { const stock = notes(); aired(stock,0,0,0,i%24,1+i%8,pick); if (!stock.all.length) none++; else assert.ok(JSON.stringify(stock.all).indexOf('null')<0); } assert.ok(none>240 && none<370,`${none} of 900`);
});
test('the gas pipe runs over the porches and past no window',()=>{
  const stock = notes(), plan = ['W','L','L','W','S'], long = 60; front(stock,{ long,face:6,floors:9,plan,bay:3,pick:seeded(1) });
  const pipes = stock.all.filter(([kind,material])=>kind==='bar' && material==='oldpaint'); assert.ok(pipes.length>10);
  const tower = notes(); front(tower,{ long:24,face:6,floors:16,plan,bay:3,pick:seeded(1) }); assert.ok(tower.all.length && !tower.all.some(([,material])=>material==='oldpaint'),'a tower has no gas');
  for (const [,,a,b] of pipes) {
    assert.ok(Math.max(Math.abs(a[0]),Math.abs(b[0]))<long/2 && Math.max(a[1],b[1])<BASE+9*FLOOR);
    // Whatever goes up keeps to the edge of its bay, where there is wall.
    if (a[0]===b[0] && b[1]-a[1]>1 && a[1]>1) { const bay = ((a[0]+long/2)%3+3)%3; assert.ok(Math.min(bay,3-bay)<0.3,`at ${a[0]}`); }
  }
});
