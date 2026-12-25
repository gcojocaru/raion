import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { mixOf, shelter } from '../world/sound.js';
import { airOf } from '../world/weather.js';
import { stepWalker, chase } from '../walk.js';
import { pushOut } from '../world/solid.js';
import { ENTRY, BASE, BACK, FLIGHT, FLOOR, LEVELS, RISE, HOME, stairAt, porchCeiling, behindWall } from '../world/stair-plan.js';
import { ROOMS, DEEP, WALLS, SWITCHES, switchAt, INSIDE, LANDING, BEDSIDE, PILLOW, CLOCK, THINGS, WARDROBE, VIEW, atDoor, flatSolids, place, earshot, DOORS } from '../world/flat-plan.js';

import { STAIRS } from '../world/power.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const { createCandles } = await import('../world/candles.js');
const { block } = await import('../world/blocks.js');
const { APRONS, HOUSES, TREES, CARS, LAMPS } = await import('../world/behind.js');
const { YARD:yard } = await import('../world/district.js');
const solids = [], doors = [], stock = { at() {},box() {},bar() {},add() {} };
block({ solids,doors,stock },{ x:0,z:-30,sections:4,floors:9,tone:'#aaa294',seed:77,line:STAIRS });

function walk(who,heading,seconds) {
  who.heading = heading;
  for (let i=0;i<seconds*20;i++) {
    const before = stairAt(who.x,who.z,who.height);
    stepWalker(who,0.05,{ aim:[0,1],yaw:heading,jog:true,solids,yard });
    assert.ok(Math.abs(stairAt(who.x,who.z,who.height).height-before.height)<0.12,'continuous climb');
  }
}

test('walk from the yard up both flights and back through the same door',()=>{
  assert.deepEqual(doors[2],[ENTRY.x,ENTRY.z+1]);
  const who = { x:ENTRY.x,z:ENTRY.z+5,speed:0 };
  walk(who,0,6);
  assert.ok(Math.abs(who.z-(ENTRY.z-BACK+0.18+0.28))<0.01);
  assert.deepEqual(stairAt(who.x,who.z,who.height),{ height:BASE+FLIGHT.rise*FLIGHT.count,inside:true,cover:1,close:1 });
  walk(who,Math.PI,6);
  assert.ok(who.z>ENTRY.z+4);
  assert.deepEqual(stairAt(who.x,who.z,who.height),{ height:0,inside:false,cover:0,close:0 });
});

test('only the open door leads inside, and the porch rails and mailboxes stop the walker',()=>{
  for (const side of [-18,-2,2,18]) {
    const who = { x:ENTRY.x+side,z:ENTRY.z+4,speed:0 };
    walk(who,0,4);
    assert.ok(who.z>ENTRY.z);
  }
  const who = { x:ENTRY.x,z:ENTRY.z+1,speed:0 };
  walk(who,Math.PI/2,1); assert.ok(who.x<ENTRY.x+1);
  Object.assign(who,{ x:ENTRY.x+1.3,z:ENTRY.z-2 });
  walk(who,0,2); assert.ok(who.z>ENTRY.z+FLIGHT.start);
  assert.equal(stairAt(who.x,who.z,who.height).height,BASE);
});

test('the eye clears the canopy, follows the floor and can look back into the yard',()=>{
  for (const scale of [145/176,1,210/176]) for (const yaw of [0,Math.PI,Math.PI/2]) {
    for (let out=3;out>=-8;out-=0.05) {
      const x = ENTRY.x, z = ENTRY.z+out, stairs = stairAt(x,z);
      const { eye,target } = chase({ x,z },yaw,0.08,3.3,solids,scale,stairs);
      const y = Math.min(eye[1],porchCeiling(eye[0],eye[2]));
      if (stairs.inside) {
        assert.ok(Math.abs(y-stairs.height-1.62*scale)<1e-6);
        assert.ok(Math.abs(eye[0]-x)+Math.abs(eye[2]-z)<1e-6);
        assert.ok(Math.abs(target[2]-z+2*Math.cos(yaw)*Math.cos(0.08))<1e-6);
      }
      if (eye[2]>=ENTRY.z-1.3 && eye[2]<=ENTRY.z+1.75) assert.ok(y<BASE+2.25);
    }
  }
});

test('the walls soften the rain without silencing the rain or gutter',()=>{
  const air = mixOf(airOf('rain'),0.9,0.4);
  const [yard,door,hall] = [1,-0.8,-2].map(d=>shelter(stairAt(ENTRY.x,ENTRY.z+d).cover));
  assert.ok(yard.cutoff>door.cutoff && door.cutoff>hall.cutoff);
  assert.ok(yard.level>door.level && door.level>hall.level);
  assert.ok(hall.level*air.rain>0 && hall.level*hall.gutter*air.gutter>0);
  assert.ok(hall.gutter>yard.gutter);
  for (const talking of [false,true]) { const home = shelter(1,talking,true), stairs = shelter(1,talking); assert.ok(home.level>0 && home.level<stairs.level/2 && home.cutoff<stairs.cutoff/2 && home.gutter<stairs.gutter); }
});

test('switch back twice, stop at the grille, and descend the same stairs to the yard',()=>{
  const who = { x:ENTRY.x,z:ENTRY.z+3,speed:0 };
  function go(dx,dz,seconds,expected) {
    walk(who,Math.atan2(-dx,-dz),seconds);
    assert.ok(Math.abs(who.height-expected)<0.01,JSON.stringify(who));
  }
  for (let i=0;i<LEVELS;i++) {
    const y = BASE+i*FLOOR;
    go(0,-1,5,y+RISE);
    assert.ok(who.z<ENTRY.z-BACK+0.5);
    go(1,0,2,y+RISE);
    assert.ok(who.x>ENTRY.x+1.4);
    if (i===LEVELS-1) {
      go(0,1,2,y+RISE);
      assert.ok(who.z<ENTRY.z-7,'locked gate');
      go(-1,0,2,y+RISE);
    } else {
      go(0,1,4,y+FLOOR);
      assert.ok(who.z<ENTRY.z-1.5 && who.z>ENTRY.z-2,'window');
      go(-1,0,2,y+FLOOR);
    }
  }
  for (let i=LEVELS-1;i>0;i--) {
    const y = BASE+i*FLOOR;
    go(0,1,4,y);
    go(1,0,2,y);
    go(0,-1,4,y-RISE);
    go(-1,0,2,y-RISE);
  }
  go(0,1,4,BASE);
  go(1,0,0.75,BASE);
  go(0,1,3,0);
  assert.ok(who.z>ENTRY.z+3);
});

test('both upper landings reach the shallow window sill and keep the walker above the entrance',()=>{
  for (let floor=1;floor<LEVELS;floor++) {
    const height = BASE+floor*FLOOR, who = { x:ENTRY.x,z:ENTRY.z-3,height,speed:0 };
    walk(who,Math.PI,2);
    assert.equal(who.height,height);
    assert.ok(who.z>ENTRY.z-1 && who.z<ENTRY.z-0.7,'approach the window without crossing the radiator');
    walk(who,0,1);
    assert.equal(who.height,height);
    assert.ok(who.z<ENTRY.z-2);
  }
});

const roomAt = ({ x,z }) => Object.keys(ROOMS).find(name=>{ const [a0,a1,b0,b1] = ROOMS[name], a = x-HOME.left, b = HOME.near-z; return a>a0 && a<a1 && b>b0 && b<b1; });
function stride(who,a,b,seconds) {
  const [x,z] = place(a,b);
  for (let i=0;i<seconds*20 && Math.hypot(x-who.x,z-who.z)>0.08;i++) {
    const yaw = who.heading = Math.atan2(who.x-x,who.z-z);
    stepWalker(who,0.05,{ aim:[0,1],yaw,jog:false,solids:flatSolids,yard:HOME });
    assert.equal(who.height,HOME.height);
  }
  assert.ok(Math.hypot(x-who.x,z-who.z)<=0.08,`reaches ${a}, ${b}, not ${who.x-HOME.left}, ${HOME.near-who.z}`);
}

test('climb to flat 79, go through its door, reach every room and leave again',()=>{
  const who = { x:ENTRY.x,z:ENTRY.z+3,speed:0 };
  walk(who,0,6); walk(who,-Math.PI/2,2); walk(who,Math.PI,4); walk(who,Math.PI/2,2);
  assert.ok(!atDoor(who)); walk(who,0,5); assert.ok(!atDoor(who),'nor from the door beside it');
  walk(who,-Math.PI/2,1); assert.ok(atDoor(who),JSON.stringify(who));
  Object.assign(who,INSIDE); assert.ok(atDoor(who)); assert.equal(roomAt(who),'hall');
  const trip = [[2.2,1.32],[1.65,1.3],[1.2,1.1,'bath'],[1.65,1.3],[2.2,1.35],[2.2,2.5,'hall'],[2.2,3.2],[1.3,4.2,'kitchen'],[2.2,3.2],[2.2,1.75],[3.3,1.75,'living'],[4.6,3.5,'living'],[4.6,2.15],[6.5,2.15,'bedroom'],[7.2,4.6,'bedroom'],[6.5,2.15],[4.6,1.75],[2.2,1.72],[2.2,0.6,'hall']];
  for (const [a,b,room] of trip) { stride(who,a,b,6); if (room) assert.equal(roomAt(who),room); assert.equal(stairAt(who.x,who.z,who.height).home,true); }
  assert.ok(atDoor(who)); Object.assign(who,LANDING);
  assert.deepEqual(stairAt(who.x,who.z,who.height),{ height:HOME.height,inside:true,cover:1,close:1 });
  walk(who,Math.PI/2,1); walk(who,-Math.PI/2,1); assert.equal(who.height,HOME.height);
});

test('the game begins beside the bed, and from there one gets to the front door',()=>{
  const who = { ...BEDSIDE,speed:0 }; assert.equal(roomAt(who),'bedroom');
  for (const [a,b] of [[6.5,2.15],[4.6,1.75],[2.2,1.72],[2.2,0.6]]) stride(who,a,b,6);
  assert.ok(atDoor(who));
});

test('the walls and the furniture of the flat hold from every side',()=>{
  for (const [name,[a0,a1,b0,b1]] of Object.entries(ROOMS)) if (name!=='store') for (let i=0;i<16;i++) {
    const [x,z] = place(name==='bath' ? 1.2 : name==='kitchen' ? 1.3 : name==='bedroom' ? 6.9 : (a0+a1)/2,name==='bath' ? 1.1 : Math.min(b1-1.2,(b0+b1)/2)), who = { x,z,height:HOME.height,speed:0,heading:i*Math.PI/8 };
    for (let n=0;n<120;n++) stepWalker(who,0.05,{ aim:[0,1],yaw:who.heading,jog:true,solids:flatSolids,yard:HOME });
    const a = who.x-HOME.left, b = HOME.near-who.z;
    assert.ok(a>0.27 && a<8.53 && b>0.27 && b<DEEP-0.27,name+' '+a+' '+b);
    for (const s of flatSolids) { const c = Math.cos(s.turn), n = Math.sin(s.turn), dx = who.x-s.x, dz = who.z-s.z; assert.ok(Math.hypot(Math.max(0,Math.abs(c*dx-n*dz)-s.w/2),Math.max(0,Math.abs(n*dx+c*dz)-s.d/2))>0.2,name+' into something'); }
  }
});

test('before the wardrobe there is room for the hero, and for the camera all the way around them',()=>{
  const free = (x,z,r) => { const [px,pz] = pushOut(flatSolids,x,z,r,HOME.height); return Math.hypot(px-x,pz-z)<1e-6; }, { x,z } = WARDROBE;
  assert.equal(roomAt(WARDROBE),'bedroom'); assert.ok(free(x,z,0.28));
  for (let s=0;s<=1;s+=0.05) { const [cx,cz] = [0,1].map(i=>(1-s)**2*VIEW[0][i]+2*s*(1-s)*VIEW[1][i]+s*s*VIEW[2][i]); assert.ok(free(cx,cz,0.12),`the camera is in a wall at ${s}`); assert.ok(Math.hypot(cx-x,cz-z)>0.8); }
});

test('the radio is loudest beside it, comes through the doorways, and never jumps when one walks through them',()=>{
  const at = (a,b) => { const [x,z] = place(a,b); return earshot({ x,z }); }, way = [[3.67,1.2],[5.5,4.5],[7.5,4],[1.4,4.2]].map(p=>at(...p));
  assert.deepEqual(way.map(w=>w.doors),[0,0,1,2]); assert.ok(way[0].far<1 && way[1].far>way[0].far && way[2].far>way[1].far-1 && way[3].far>4);
  for (const [a0,a1,b0,b1] of DOORS) { const a = (a0+a1)/2, b = (b0+b1)/2, wide = b1-b0>a1-a0, [one,other] = [-0.03,0.03].map(d=>wide ? at(a+d,b) : at(a,b+d)); assert.equal(Math.abs(one.doors-other.doors),1); assert.ok(Math.abs(one.far-other.far)<0.1); }
});

test('only flat 79 opens',()=>{
  for (let floor=0;floor<LEVELS;floor++) for (const [x,z] of [[-1.7,-8.15],[-1.02,-9.2],[1.02,-9.2],[1.7,-8.15]]) assert.equal(atDoor({ x:ENTRY.x+x,z:ENTRY.z+z,height:BASE+RISE+floor*FLOOR }),floor===1 && x===1.02);
});

test('every light switch hangs on a wall, is found by looking at it, and never through the wall',()=>{
  assert.deepEqual(SWITCHES.map(s=>s.room).sort(),Object.keys(ROOMS).filter(r=>r!=='store').sort());
  for (const one of SWITCHES) {
    const [x,z] = place(one.a,one.b), [sx,cz] = [Math.sin(one.turn),Math.cos(one.turn)], from = (far,yaw = one.turn) => switchAt({ x:x+sx*far,z:z+cz*far },yaw)?.room;
    assert.ok(WALLS.some(w=>!w.y[0] && w.y[1]>1.4 && one.a>=w.a[0]-0.001 && one.a<=w.a[1]+0.001 && one.b-0.04>=w.b[0] && one.b+0.04<=w.b[1]),one.room);
    const at = { x:x+sx*0.5,z:z+cz*0.5,height:HOME.height }, [px,pz] = pushOut(flatSolids,at.x,at.z,0.28,HOME.height); assert.equal(switchAt({ x:px,z:pz },Math.atan2(px-x,pz-z))?.room,one.room,one.room+' is reached');
    assert.equal(from(0.6),one.room); assert.notEqual(from(2),one.room); assert.notEqual(from(0.6,one.turn+Math.PI),one.room); assert.notEqual(from(-0.4,one.turn+Math.PI),one.room);
  }
});

test('a candle is lit after the power goes, ducks and trembles but never dies, and smokes once the light is back',()=>{
  const c = createCandles([[0,1,0],[3,1,0]]), step = (live,more = {}) => c.step(0.05,{ dusk:1,live,walker:{ x:9,z:9 },camera:{ matrixWorld:{ elements:[1,0,0,0,0,1,0,0,0,0,1] } },calm:false,...more });
  for (let i=0;i<40;i++) assert.equal(step(1),false); assert.equal(c.fire.value[0].w,0);
  let struck = 0; for (let i=0;i<400;i++) struck += step(-Math.min(1,i/100)); assert.equal(struck,2);
  for (let i=0;i<4000;i++) { step(-1); for (const f of c.fire.value) assert.ok(f.w>0.35 && f.w<1.3 && Math.hypot(f.x,f.y,f.z)<0.06,String(f.w)); }
  for (let i=0;i<20;i++) step(1); assert.ok(c.fire.value[0].w<0.01 && c.root.children[0].visible); for (let i=0;i<100;i++) step(1); assert.ok(!c.root.children[0].visible);
  for (let i=0;i<100;i++) step(-1,{ dusk:0 }); assert.ok(c.fire.value[0].w<0.01);
});

test('the blanket is thrown back over itself, and nothing of the bed reaches past its place on the plan',async ()=>{
  const { BEDDING, folded } = await import('../world/bed.js'), [,,w,d] = THINGS.bed; assert.deepEqual(folded(-0.6,0.5),[-0.6,0.5,0]);
  const [s,z,up] = folded(0.9,-0.35); assert.ok(s<0.6 && z>0.4 && up>0.03,'the corner lies on top, further down the bed');
  for (const [name,make] of Object.entries(BEDDING)) {
    const g = make(); assert.ok(g.attributes.position.array.every(Number.isFinite) && g.attributes.uv,name); g.computeBoundingBox(); const { min,max } = g.boundingBox;
    assert.ok(max.x-min.x<w+0.13 && max.z-min.z<d+0.01 && min.y>(name.includes('pillow') || name==='slept' ? -0.2 : -0.001),`${name} ${min.toArray()} ${max.toArray()}`);
  }
});

test('the clock tells the time, and is seen from the bed',async ()=>{
  const { handsAt } = await import('../world/clock.js'), [h,m,s] = handsAt(5*3600+30*60+15).map(a=>a/2/Math.PI*12); assert.ok(Math.abs(h-5.504)<0.001 && Math.abs(m-6.05)<0.001 && Math.abs(s-3)<0.001);
  const [x,z] = place(CLOCK.a,CLOCK.b), [,[px,,pz]] = PILLOW; assert.equal(roomAt({ x:x+0.1,z,height:HOME.height }),'bedroom'); assert.ok(Math.hypot(px-x,pz-z)<2.5);
});

test('the fittings of the flat are closed skins that face outwards',async ()=>{
  const { FITTINGS } = await import('../world/fittings.js');
  for (const [name,make] of Object.entries(FITTINGS)) {
    const g = make(), at = g.attributes.position; assert.ok(at.array.every(Number.isFinite),name);
    if (g.type==='TubeGeometry') continue;
    const edges = new Set(), i = g.index.array; let volume = 0;
    for (let k=0;k<i.length;k+=3) {
      const [a,b,c] = [i[k],i[k+1],i[k+2]], [p,q,r] = [a,b,c].map(v=>[at.getX(v),at.getY(v),at.getZ(v)]);
      for (const e of [[a,b],[b,c],[c,a]]) { assert.ok(!edges.has(e.join()),name); edges.add(e.join()); }
      volume += p[0]*(q[1]*r[2]-q[2]*r[1])+p[1]*(q[2]*r[0]-q[0]*r[2])+p[2]*(q[0]*r[1]-q[1]*r[0]);
    }
    for (const e of edges) assert.ok(edges.has(e.split(',').reverse().join()),name);
    assert.ok(volume>0,name);
  }
});

test('every door is a solid piece of its own size, and the leaves fit their doorways',async () => {
  const { DOORWAY, LEAF } = await import('../world/doors.js'), { DOORS, HEAD } = await import('../world/flat-plan.js');
  for (const [name,make] of Object.entries(DOORWAY)) {
    const g = make(), p = g.attributes.position; let volume = 0; assert.ok(p.array.every(Number.isFinite) && g.attributes.normal.array.every(Number.isFinite),name);
    for (let i=0;i<p.count;i+=3) { const [a,b,c] = [i,i+1,i+2].map(k=>[p.getX(k),p.getY(k),p.getZ(k)]); volume += a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]); }
    assert.ok(volume>0,name); g.computeBoundingBox(); const { min,max } = g.boundingBox, size = LEAF[name.replace('Leaf','')];
    if (name.endsWith('Leaf')) { assert.ok(Math.abs(max.x-min.x-size[0])<1e-6 && Math.abs(max.y-size[1])<1e-6 && Math.abs(min.y)<1e-6,name); assert.ok(max.z-min.z<size[2]+0.01,name); }
  }
  const gaps = DOORS.filter(d=>d[5]===HEAD).map(([a0,a1,b0,b1])=>Math.max(a1-a0,b1-b0));
  ['bath','living','glazed','plain'].forEach((kind,i)=>{ const spare = gaps[i]-0.048-LEAF[kind][0]; assert.ok(spare>0 && spare<0.03,kind); assert.ok(DOORWAY['casing'+Math.round(100*gaps[i])],kind); });
});

test('from the stairs one sees the yard only by the door and the windows',()=>{
  const at = (x,z) => ({ x:ENTRY.x+x,y:0.9,z:ENTRY.z+z }), hall = { x:ENTRY.x,y:BASE+1.6,z:ENTRY.z-3 }, landing = { x:ENTRY.x,y:HOME.height+1.7,z:ENTRY.z-9 }, window = { x:ENTRY.x,y:BASE+FLOOR+1.6,z:ENTRY.z-1 };
  assert.ok(!behindWall(hall,at(0,10))); assert.ok(behindWall(hall,at(25,8)));
  assert.ok(behindWall(landing,at(-12,14))); assert.ok(!behindWall(window,at(2,20)));
  // Nobody is hidden on the stairs themselves, nor from a camera outside.
  assert.ok(!behindWall(landing,at(1,-8))); assert.ok(!behindWall(at(0,5),at(25,8)));
});

test('behind the block nothing stands in the wall of a house',()=>{
  // How far inside a building, below 0 outside of it.
  const within = ([x,z],b) => { const c = Math.cos(b.turn), n = Math.sin(b.turn), dx = x-b.x, dz = z-b.z; return Math.min(b.w/2-Math.abs(c*dx-n*dz),b.d/2-Math.abs(n*dx+c*dz)); };
  const walls = [...APRONS,...HOUSES.map(([x,z,w,turn])=>({ x,z,w,d:7,turn }))];
  for (const [kind,list,room] of [['tree',TREES,0.4],['car',CARS,1],['lamp',LAMPS,0.2]]) for (const at of list) for (const b of walls) assert.ok(within(at,b)<-room,`${kind} at ${at[0].toFixed(1)}, ${at[1].toFixed(1)} is in the building at ${b.x}, ${b.z}`);
  for (const [i,a] of walls.entries()) for (const b of walls.slice(i+1)) assert.ok(within([a.x,a.z],b)<-3,`the buildings at ${a.x}, ${a.z} and ${b.x}, ${b.z}`);
});

test('a flight is one closed piece, rises as the walker does and is worn only where people step',async ()=>{
  const { PARTS, WIDE } = await import('../world/stair-parts.js');
  for (const [name,wide] of [['marchUp',WIDE.up],['marchBack',WIDE.back]]) {
    const g = PARTS[name](), p = g.attributes.position, edges = new Map(); let volume = 0; assert.ok(!g.index && p.array.every(Number.isFinite) && g.attributes.normal.array.every(Number.isFinite),name);
    const key = i => [p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e4)).join();
    for (let i=0;i<p.count;i+=3) {
      const [a,b,c] = [i,i+1,i+2].map(k=>[p.getX(k),p.getY(k),p.getZ(k)]); volume += a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]);
      for (const [k,l] of [[i,i+1],[i+1,i+2],[i+2,i]]) { const there = key(k)+' '+key(l), back = key(l)+' '+key(k); if (edges.get(back)) edges.set(back,edges.get(back)-1); else edges.set(there,(edges.get(there) ?? 0)+1); }
    }
    assert.ok(volume>0,name+' faces outwards'); assert.ok([...edges.values()].every(n=>n===0),name+' has no gaps');
    g.computeBoundingBox(); const { min,max } = g.boundingBox; assert.ok(Math.abs(max.x-min.x-wide)<1e-6 && Math.abs(max.y-RISE)<1e-6 && Math.abs(min.z+FLIGHT.count*FLIGHT.run)<1e-6,name);
    // Worn by nine millimetres, and rounded by one or two more.
    for (let i=0;i<p.count;i++) { const step = Math.round(p.getY(i)/FLIGHT.rise), off = step*FLIGHT.rise-p.getY(i); if (g.attributes.normal.getY(i)>0.95) assert.ok(off>-1e-6 && off<0.012,name); }
  }
});

test('what hangs on the walls of the stairs has a place of its own in the picture, and a stroke for every letter',async ()=>{
  const { PAPERS, SHEET, WRITTEN, writable } = await import('../world/stair-parts.js'), all = Object.entries(PAPERS);
  for (const [name,{ at:[x,y,w,h],wide }] of all) {
    assert.ok(x>=0 && y>=0 && x+w<=SHEET && y+h<=SHEET && wide>0,name);
    for (const [other,{ at:[a,b,c,d] }] of all) if (other!==name) assert.ok(x+w<=a || a+c<=x || y+h<=b || b+d<=y,name+' lies over '+other);
  }
  for (const text of WRITTEN) assert.ok(writable(text),text);
});

test('the rubbish chute stops the walker on every floor',()=>{
  for (let floor=0;floor<LEVELS;floor++) {
    const who = { x:ENTRY.x-1.7,z:ENTRY.z-3,height:BASE+floor*FLOOR,speed:0 }; walk(who,Math.PI,2);
    assert.ok(who.z<ENTRY.z-1.86-0.2,`floor ${floor}: ${who.z-ENTRY.z}`); assert.equal(who.height,BASE+floor*FLOOR);
  }
});
