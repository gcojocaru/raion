// The way home of chapter 2: tanti Liuba and the hero walk arm in arm from the shop to the bench at entrance 3, and talk on the way. While they still have something to say they take a turn round the trees instead of sitting down.
// The camera changes with who says what, and shows the walk from all sides in between. After the last word one sees them come to the bench and sit down, and only then the chapter is over.
import * as THREE from 'three';
import { headFor, turnTo, aside, BODY } from './walk.js';
import { attend, plainly } from './mood.js';
import { changing } from './character/acts.js';
import { freeWay, pushOut } from './world/solid.js';

// Her knees set the pace. `WIDE` is how much room the two of them take to each side, with the bag.
const FROM = { x:33.5,z:19 }, WAY = [{ x:7.5,z:-13.5 },{ x:5.6,z:-18.6,turn:0 }], ROUND = [{ x:-9,z:-15 },{ x:-9,z:-4 },{ x:3,z:-4 },{ x:3,z:-13 },WAY[1]], PACE = 0.85, APART = 0.46, WIDE = APART/2+BODY+0.4;
// Where each of them sits on the bench in the end, where they stand before that, and where the bag is put down. They come along the drive.
const EAST = -Math.PI/2, SEATS = { her:{ x:4.83,z:-21.45 },his:{ x:4.83,z:-20.65 } }, before = ({ x,z }) => ({ x:x+0.47,z,turn:EAST }), COMING = { x:5.75,z:-16.4 };
export const PUT = { x:5.32,y:0.42,z:-20.12 };
// Metres ahead of the two, to the right of them (his side) and up. The camera moves `from` one place `to` another, for as long as a shot lasts, and looks `at` a third, or at the face of one of them. One that `stands` does not go along: they walk past it.
const LASTS = 7;
const SHOTS = {
  both:{ from:[2.9,1,1.5],to:[2.4,0.5,1.5],at:[0,0,1.38],fov:34 },
  her:{ from:[1.7,0.8,1.56],to:[1.5,0.45,1.5],face:'her',fov:30,lens:0.6 },
  him:{ from:[1.5,-0.95,1.46],to:[1.35,-0.6,1.5],face:'his',fov:28,lens:0.6 },
  past:{ stands:true,from:[7.5,1.7,1.1],to:[7.5,1.7,1.25],at:[0,0,1.2],fov:30 },
  side:{ from:[-0.3,3.3,1.15],to:[0.7,3,1.25],at:[0.1,0,1.05],fov:38 },
  behind:{ from:[-2.7,0.9,1.75],to:[-2.4,-0.3,1.7],at:[2.5,0,1.3],fov:42 },
  low:{ from:[3,2,0.24],to:[2.5,1.5,0.3],at:[0,0.1,0.98],fov:42 },
  high:{ from:[4.5,-3.4,2.6],to:[5.2,-4,4.4],at:[0,0,0.9],fov:36 },
  hers:{ from:[0.8,-2.7,1.3],to:[0.1,-2.9,1.25],at:[0,0,1.2],fov:36 }
};
// While she speaks, while he does, and while nobody says anything or somebody goes on for long.
const ABOUT = { them:['her','both','her','hers','her','side'],me:['him','him','both'],none:['past','side','behind','low','high','both','hers'] };
// The end, from the stairs of the entrance: the camera sees them come and sit down, and then it draws back over the yard.
const END = { from:[9.7,1.5,-21],to:[9.2,1.35,-20.5],last:[14.5,3.4,-16.6],fov:38 };
const glide = t => { t = Math.min(1,Math.max(0,t)); return t*t*(3-2*t); }, lerp = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);

export function createWayHome(game,arrive) {
  const { folk,walker,story,calm } = game, ready = () => {}, mine = plainly(), hands = {}, a = new THREE.Vector3(), b = new THREE.Vector3();
  let one = null, way = WAY, begun = false, dir = 0, spoke = false, act, heed, who = null, since = 0, end = null, owed = null;
  let shot = null, shown = 0, spot = null, turns = {}, near = 1, last = null;
  const dirOf = d => [-Math.sin(d),-Math.cos(d)];
  function start() {
    begun = true; way = WAY; game.restage();
    one = [...folk.all.values()].find(o=>o.here && o.person.name==='Tanti Liuba'); if (!one) return arrive('home');
    dir = Math.atan2(FROM.x-WAY[0].x,FROM.z-WAY[0].z); one.at = { ...one.at,...FROM,height:0,heading:dir,speed:0,slide:undefined,leg:0 }; one.runs = ready;
    spoke = false; end = shot = last = null; turns = {}; act = 'escort'; one.act = 'hooked'; beside(); game.face(dir,0.08);
  }
  // He keeps at her side, but not through anybody.
  const others = () => game.district.solids.filter(s=>s!==one.solid);
  function beside() { const { at } = one, [x,z] = pushOut(others(),at.x+APART*Math.cos(dir),at.z-APART*Math.sin(dir),BODY); Object.assign(walker,{ x,z,height:0,heading:at.heading,speed:at.speed,slide:undefined }); }
  // Leaves her where she belongs by now.
  function stop() { if (!one) return; delete walker.leg; one.runs = one.act = one.gaze = one.mood = undefined; one.at = one = end = null; act = heed = undefined; game.restage(); }
  // As if they had never set out.
  function forget() { stop(); begun = false; owed = null; }
  // Says whether they are on their way, and so where the hero goes.
  function step(delta) {
    // Whoever left while they were sitting down finds her on the bench, and the chapter over.
    if (owed && !one && game.mode==='walk' && game.ready) { const done = owed; owed = null; arrive('home'); done(); }
    if (!one) return false; // Whoever comes back from the start screen walks it from the shop again (shopping.js).
    if (one.runs!==ready || game.mode!=='walk') { const done = end?.done; forget(); owed = done; return false; }
    if (!spoke) { if (!game.ready) return true; spoke = true; game.speak(one.person); }
    if (end) finish(delta); else if (!game.talking) { stop(); return false; } else { if (one.at.leg===way.length-1) { way = ROUND; one.at.leg = 0; } go(delta); }
    if (one) look(delta); return true;
  }
  function go(delta) {
    const { at } = one, solids = others(), leg = at.leg, goal = way[leg], far = Math.hypot(goal.x-at.x,goal.z-at.z), off = aside(solids,{ x:(at.x+walker.x)/2,z:(at.z+walker.z)/2 },goal,WIDE), to = Math.atan2(at.x-goal.x,at.z-goal.z)+off;
    headFor(at,delta,off ? way.with(leg,{ ...goal,x:at.x-Math.sin(to)*far,z:at.z-Math.cos(to)*far }) : way,{ pace:PACE,solids,yard:game.yard }); at.height = 0; dir = turnTo(dir,at.heading,0.9*delta); beside();
    one.act = game.sound.speaking==='them' ? 'telling' : 'hooked';
  }

  // After the last word: `done` is called when they sit and one has seen it. Says whether there is anything to see.
  function close(done) { if (!one || !story.has('chapter_two')) return false; end = { done,part:'word',t:0 }; return true; }
  const next = part => Object.assign(end,{ part,t:0 });
  function finish(delta) {
    const { at } = one, { part } = end; end.t += delta;
    if (part==='word' || part==='dark') {
      if (at.leg===way.length-1) { way = ROUND; at.leg = 0; } go(delta);
      // He is heard out, and the rest of the way is left out.
      if (part==='word' && game.ready && (end.t>1.2 && !game.sound.speaking || end.t>6)) { next('dark'); const mine = end; game.through('',()=>{ if (end===mine) come(); },450); }
    } else if (part==='come') {
      if (end.apart) {
        // The bench is behind them, so it does not stand in the way.
        const how = { pace:0.6,solids:[],yard:game.yard }, there = [headFor(at,delta,[before(SEATS.her)],how),headFor(walker,delta,[before(SEATS.his)],how)];
        if (there.every(Boolean) && [at,walker].every(w=>Math.abs(turnTo(w.heading,EAST,9)-w.heading)<0.05)) { end.stood = [at,walker].map(({ x,z })=>[x,z]); one.act = { sit:0 }; act = { sit:0,bag:true }; next('sit'); }
      } else { headFor(at,delta,[{ x:before(SEATS.her).x,z:-23 }],{ pace:0.8,solids:[],yard:game.yard }); dir = turnTo(dir,at.heading,0.9*delta); beside(); if (at.z<SEATS.his.z-0.35) { end.apart = true; delete walker.leg; at.leg = 0; one.act = 'free'; act = 'bag'; } }
    } else if (part==='sit') {
      // First they let go of each other, then she lets herself down, with her hands on her knees, and he after her.
      one.act.sit = Math.min(1,Math.max(0,(end.t-0.9)/1.9)); act.sit = Math.min(1,Math.max(0,(end.t-1.7)/1.6));
      for (const [i,[w,seat,{ sit }]] of [[at,SEATS.her,one.act],[walker,SEATS.his,act]].entries()) { const k = glide(sit), [x,z] = end.stood[i]; Object.assign(w,{ x:x+(seat.x-x)*k,z:z+(seat.z-z)*k,heading:EAST,speed:0 }); }
      one.mood = 'warm'; if (end.t>8.5 && game.ready) { next('over'); const mine = end; game.through('',()=>{ if (end!==mine) return; const { done } = end; stop(); arrive('home'); done(); },700); }
    }
  }
  function come() { next('come'); dir = 0; Object.assign(one.at,COMING,{ height:0,heading:0,speed:PACE,slide:undefined,leg:0 }); beside(); }

  // Whom each of them looks at: whoever listens looks at the other most of the time, and whoever speaks at the beginning and now and then. Otherwise they watch where they go.
  function look(delta) {
    const now = game.sound.speaking ?? (end ? 'none' : null); if (now!==who) { who = now; since = 0; } since += delta;
    const sits = end?.part==='sit', at = (t,every,most) => t%every<most, hears = at(since,6.4,4.6), says = since<1.6 || !at(since,5.7,4), waits = at(since,6,2.4);
    const she = sits ? end.t>4 && end.t<6.6 : who==='me' ? hears : who==='them' ? says : who ? false : at(since,6,3.6), he = sits ? end.t>3.7 && end.t<6.2 : who==='me' ? says : who==='them' ? hears : who ? false : waits;
    one.gaze = she ? toward(one.character,one.at,game.hero) : null; heed = attend(mine,he ? toward(game.hero,walker,one.character) : null,delta);
  }
  // As far as a neck goes: the eyes do the rest.
  function toward(from,at,to) {
    from.anchors.head.getWorldPosition(a); to.anchors.head.getWorldPosition(b); const dx = a.x-b.x, dz = a.z-b.z, yaw = Math.atan2(dx,dz)-at.heading, turn = Math.atan2(Math.sin(yaw),Math.cos(yaw));
    return [Math.max(-1.15,Math.min(1.15,turn)),Math.max(-0.35,Math.min(0.35,Math.atan2(b.y-a.y,Math.hypot(dx,dz))))];
  }

  // From metres ahead, to the right and up to where that is in the yard.
  const place = ([ahead,side,up],x,z,[fx,fz]) => [x+fx*ahead-fz*side,up,z+fz*ahead+fx*side];
  // How much of the way from the two to the camera is free of walls, trees and people.
  function room(x,z,[ex,,ez]) {
    const dx = ex-x, dz = ez-z, long = Math.hypot(dx,dz); let free = freeWay(game.district.solids,x,z,ex,ez,0.2);
    for (const s of game.district.solids) if (s.r!==undefined && s!==one.solid) { const t = ((s.x-x)*dx+(s.z-z)*dz)/long, off = Math.abs((s.x-x)*dz-(s.z-z)*dx)/long; if (t>0.5 && t<long+0.4 && off<s.r+0.25) free = Math.min(free,Math.max(0,(t-s.r-0.2)/long)); }
    return free;
  }
  function view(delta) {
    if (!one) return null; if (end && end.part!=='word' && end.part!=='dark') return ending();
    const x = (one.at.x+walker.x)/2, z = (one.at.z+walker.z)/2, f = dirOf(dir), clear = name => room(x,z,place(SHOTS[name].from,x,z,f)), speaks = game.sound.speaking ?? 'none'; shown += delta;
    const passed = spot && (spot[0]-x)*f[0]+(spot[2]-z)*f[1]<2.6, eye = () => spot ?? place(lerp(SHOTS[shot].from,SHOTS[shot].to,calm.matches ? 0 : glide(shown/LASTS)),x,z,f); let free = shot ? room(x,z,eye()) : 0;
    // A cut when somebody else begins to speak, when a shot has lasted, and when something comes in the way.
    const told = speaks!=='none' && speaks!==last && shown>1.4; if (!shot || passed || free<0.7 && shown>0.5 || !calm.matches && (told || shown>LASTS)) {
      const about = told && shot ? speaks : 'none', list = ABOUT[about], from = turns[about] ?? 0, step = list.findIndex((_,i)=>{ const name = list[(from+i)%list.length]; return name!==shot && clear(name)>0.95; });
      const to = step<0 ? Object.keys(SHOTS).find(name=>name!==shot && clear(name)>0.95) : list[(from+step)%list.length]; if (step>=0) turns[about] = from+step+1;
      if (to) { shot = to; shown = 0; spot = SHOTS[to].stands ? place(SHOTS[to].from,x,z,f) : null; near = free = 1; } else { shot ??= 'both'; if (passed) { spot = null; shot = 'both'; } }
    }
    if (speaks!=='none') last = speaks;
    near += (Math.max(0.45,free)-near)*(1-Math.exp(-6*delta)); const { at,face,fov,lens } = SHOTS[shot], e = eye(); let aim;
    if (face) { const w = face==='her' ? one.at : walker, up = face==='her' ? 1.36 : 1.6; aim = [w.x+0.06*f[0],up,w.z+0.06*f[1]]; } else aim = place(at,x,z,f);
    return { eye:spot ? e : [x+(e[0]-x)*near,e[1],z+(e[2]-z)*near],aim,fov,lens };
  }
  function ending() {
    const { part,t } = end, sits = part==='sit' || part==='over', k = calm.matches ? 0 : sits ? glide((t-3.6)/6.5) : 0, w = [one.at,walker]; if (part==='come') end.came = Math.min(1,t/9); if (part==='sit') end.up = k;
    return { eye:lerp(lerp(END.from,END.to,calm.matches ? 0 : glide(end.came)),END.last,end.up ?? 0),aim:[(w[0].x+w[1].x)/2,1.25-0.35*(sits ? glide((t-1)/3) : 0),(w[0].z+w[1].z)/2],fov:END.fov };
  }
  return { start,forget,step,view,close,get on() { return !!one; },get begun() { return begun; },get ending() { return !!end; },get heed() { return heed; },get act() { return act; },
    // How far the bag is on its way from his hand to the ground, 0 to 1.
    get put() { return end?.part==='over' ? 1 : end?.part==='sit' ? glide((act.sit-0.05)/0.45) : 0; },
    does:delta=>act && changing(hands,act,delta) };
}
