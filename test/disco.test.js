import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ARRIVE, BOUNDS, DANCERS, DESK, DJ, FLOOR, FOYER, HALL, LAMPS, PAIRS, PASSAGES, PEOPLE, STAGE, depth, floorAt, solids, stands, toLocal, toWorld } from '../world/disco-plan.js';
import { BOUNDS as BAZAAR } from '../world/bazaar-plan.js';
import { SONGS, bars, beats, score, seconds, sectionAt } from '../world/disco-music.js';
import { pairAt, stepAt } from '../world/disco-steps.js';
import { DANCES } from '../character/recorded-dance.js';
import { perform } from '../character/acts.js';
import { pushOut } from '../world/solid.js';
import { chase } from '../walk.js';

const mapOf = page => JSON.parse(readFileSync(page,'utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]), far = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const free = ({ x,z },r = 0.26) => { const [px,pz] = pushOut(solids,x,z,r); return Math.hypot(px-x,pz-z)<1e-6 && x>BOUNDS.left && x<BOUNDS.right && z>BOUNDS.far && z<BOUNDS.near; };
// Who stays where they stand: whoever sits, or stands behind the desk or the bar, may touch what they are at.
const standing = PEOPLE.filter(p=>!/^sit/.test(p.act ?? '') && !p.plays);

test('the page of the disco loads the same three.js as the game',()=>assert.deepEqual(mapOf('discoteca.html'),mapOf('index.html')));

test('the disco has ground of its own, so it can be in one world with the bazaar',()=>assert.ok(BOUNDS.left>BAZAAR.right || BOUNDS.far>BAZAAR.near));

test('the house can be measured from the square and from the world',()=>{
  for (const [x,z] of [[0,0],[-3.4,26],[7,-20]]) { const p = toWorld(x,z), back = toLocal(p.x,p.z); assert.ok(Math.hypot(back.x-x,back.z-z)<1e-9); }
  const at = (x,z) => { const p = toWorld(x,z); return [floorAt(p.x,p.z).height,depth(p.x,p.z)]; };
  assert.deepEqual(at(0,20),[0,0]); assert.deepEqual(at(0,2),[FLOOR,0]); assert.deepEqual(at(0,-3.4),[FLOOR,0.5]); assert.deepEqual(at(0,-14),[FLOOR,1]); assert.equal(floorAt(...Object.values(toWorld(13,-14))).height,0);
  let last = 0; for (let z=8;z>-14;z-=0.05) { const [height] = at(-1,z); assert.ok(Math.abs(height-last)<0.03,`a step at ${z.toFixed(2)}`); last = height; }
});

test('everybody at the disco stands on free ground, and nobody in anybody else',()=>{
  assert.equal(new Set(PEOPLE.map(p=>p.id)).size,PEOPLE.length); const at = new Map(PEOPLE.map(p=>[p,stands(p)]));
  for (const p of standing) assert.ok(free(at.get(p),0.2),p.id); PEOPLE.forEach((a,i)=>PEOPLE.slice(i+1).forEach(b=>assert.ok(far(at.get(a),at.get(b))>0.5,`${a.id} and ${b.id}`)));
  assert.equal(stands(DJ).height,FLOOR+STAGE.high);
});

test('one can walk from the square through the foyer to the dance floor, the bar and the desk, but not onto the stage',()=>{
  const step = 0.2, key = (i,j) => i+' '+j, seen = new Set([key(0,0)]), queue = [[0,0]], reached = []; assert.ok(free(ARRIVE));
  while (queue.length) { const [i,j] = queue.pop(); reached.push(toLocal(ARRIVE.x+i*step,ARRIVE.z+j*step)); for (const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) { const n = [i+a,j+b], k = key(...n); if (!seen.has(k) && free({ x:ARRIVE.x+n[0]*step,z:ARRIVE.z+n[1]*step })) { seen.add(k); queue.push(n); } } }
  for (const [what,x,z] of [['the foyer',0,(FOYER.near+FOYER.far)/2],...PASSAGES.map(p=>['a passage',p.x,FOYER.far-0.2]),['the floor',0,-14.6],['the bar',-6.9,-12.8],['the desk',DESK.x,HALL.far+0.6]]) assert.ok(reached.some(p=>far(p,{ x,z })<0.3),what);
  assert.ok(!reached.some(p=>p.z<HALL.far-0.1),'the stage'); assert.ok(!reached.some(p=>Math.abs(p.x)>HALL.half && p.z<0),'through a wall');
});

test('some lamp burns wherever one goes',()=>{ for (let z=20;z>-22;z-=0.25) { const p = toWorld(0,z), deep = depth(p.x,p.z); assert.ok(LAMPS.some(l=>deep>l.from && deep<l.to),z); } });

test('the songs are whole: every section and tune fills its bars, and none is longer than two and a half minutes',()=>{
  assert.equal(new Set(SONGS.map(s=>s.id)).size,SONGS.length);
  for (const song of SONGS) {
    const end = beats(song); assert.equal(end,4*bars(song)); assert.ok(seconds(song)>60 && seconds(song)<150,song.id); assert.equal(bars(song)%2,0,song.id); let last = -1;
    for (let b=0;b<end;b++) { const { from } = sectionAt(song,b); assert.ok(from<=b && from>=last); last = from; }
    const notes = score(song); assert.ok(notes.length>200,song.id); for (const n of notes) { assert.ok(n.at>=0 && n.at<end,`${song.id} at ${n.at}`); if (n.midi!==null) assert.ok(n.midi>=24 && n.midi<=100,`${song.id} plays ${n.midi}`); }
  }
});

// What moves in an act, as numbers.
const numbers = (value,path = '') => typeof value==='number' ? [[path,value]] : value && typeof value==='object' ? Object.entries(value).flatMap(([k,v])=>numbers(v,path+'/'+k)) : [];
test('nobody on the floor ever jumps from one dance to another',()=>{
  const names = new Set(), dt = 1/16;
  for (const song of SONGS) for (const who of DANCERS.filter((_,i)=>i%3===0)) {
    let last = null; for (let b=0;b<beats(song);b+=dt) {
      const act = stepAt(who,song,b), now = new Map(numbers(perform(act,0,who.her ? 'female' : 'male'))); names.add(act.dance); assert.ok(DANCES[act.dance],act.dance);
      for (const [path,value] of now) { assert.ok(Number.isFinite(value),`${who.id}: ${path}`); if (last?.has(path)) assert.ok(Math.abs(value-last.get(path))<0.55,`${who.id} in ${song.id} at ${b}: ${path} from ${last.get(path)} to ${value}`); } last = now;
    }
  }
  assert.deepEqual([...names].sort(),Object.keys(DANCES).sort());
});

test('a couple looks at each other all the time, apart as well as in each other’s arms, and never goes into anybody',()=>{
  const others = DANCERS.filter(p=>!p.pair).map(p=>({ x:p.x,z:p.z }));
  for (const middle of PAIRS) for (const hold of [0,0.5,1]) for (let b=0;b<64;b+=0.5) {
    const [he,she] = [false,true].map(led=>pairAt(middle,led,b,hold)); assert.ok(far(he,she)>0.5 && far(he,she)<1);
    for (const [a,o] of [[he,she],[she,he]]) { const d = far(a,o), ahead = -(Math.sin(a.turn)*(o.x-a.x)+Math.cos(a.turn)*(o.z-a.z))/d; assert.ok(ahead>0.99,`${middle.id} at ${b}: ${ahead.toFixed(2)}`); }
    for (const p of [he,she]) { assert.ok(free(toWorld(p.x,p.z),0.2),`${middle.id} at ${b}`); for (const o of others) assert.ok(far(p,o)>0.6,`${middle.id} at ${b}`); }
  }
});

test('the camera stays in the room with the hero, or looks at them through the door',()=>{
  // With their back against a wall it is as near as it gets, 0.55 m, as everywhere in the game. The walls that nobody sees through, a little thinner than they are, and whether the straight way from the camera to the hero goes through one.
  const walls = solids.filter(s=>s.tall && s.r===undefined), hidden = (eye,p) => { for (let t=0.02;t<1;t+=0.02) { const x = eye[0]+t*(p.x-eye[0]), z = eye[2]+t*(p.z-eye[2]); for (const s of walls) { const c = Math.cos(s.turn), n = Math.sin(s.turn), dx = x-s.x, dz = z-s.z; if (Math.abs(c*dx-n*dz)<s.w/2-0.02 && Math.abs(n*dx+c*dz)<s.d/2-0.02) return true; } } return false; };
  for (let x=-9;x<=9;x+=0.9) for (let z=-22;z<=8;z+=0.7) { const p = toWorld(x,z); if (free(p)) for (let a=0;a<6.28;a+=0.4) { const { eye } = chase(p,a,0.06,3.3,solids,1,{ height:floorAt(p.x,p.z).height }), e = toLocal(eye[0],eye[2]); if (Math.hypot(eye[0]-p.x,eye[2]-p.z)<0.7) continue; assert.ok(!hidden(eye,p),`from ${x.toFixed(1)}, ${z.toFixed(1)} at ${a.toFixed(1)}`); if (z<0) assert.ok(Math.abs(e.x)<HALL.half,`outside from ${x.toFixed(1)}, ${z.toFixed(1)}`); } }
});
