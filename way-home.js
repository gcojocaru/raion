// The way home of chapter 2: tanti Liuba and the hero walk side by side from the shop to the bench at entrance 3, and talk on the way. While they still have something to say they take a turn round the trees instead of sitting down. The camera goes with them, and changes its side with who says what.
import { headFor, turnTo } from './walk.js';
import { freeWay } from './world/solid.js';

// Her knees set the pace.
const FROM = { x:33.5,z:19 }, BENCH = { x:5.4,z:-18.6,turn:0.4 }, WAY = [{ x:7.5,z:-13.5 },BENCH], ROUND = [{ x:-9,z:-15 },{ x:-9,z:-4 },{ x:3,z:-4 },{ x:3,z:-13 },BENCH], PACE = 0.85, APART = 0.62;
// Where the camera is, in metres ahead of the two and to their right. All look back at their faces.
const SHOTS = [[2.7,1.2],[2.1,-1.7],[1.1,2.5],[3.4,-0.5]];

export function createWayHome(game,arrive) {
  const { folk,walker,story,calm } = game, ready = () => {}; let one = null, way = WAY, begun = false, dir = 0, there = false, shot = 0, line = null, near = 1, spoke = false;
  const dirOf = d => [-Math.sin(d),-Math.cos(d)];
  function start() {
    begun = true; way = WAY;
    one = [...folk.all.values()].find(o=>o.here && o.person.name==='Tanti Liuba'); if (!one) return arrive('home');
    dir = Math.atan2(FROM.x-WAY[0].x,FROM.z-WAY[0].z); one.at = { ...one.at,...FROM,height:0,heading:dir,speed:0,slide:undefined,leg:0 }; one.runs = ready; there = spoke = false; line = null; near = 1; beside(); game.face(dir,0.08);
  }
  function beside() { const { at } = one; Object.assign(walker,{ x:at.x+APART*Math.cos(dir),z:at.z-APART*Math.sin(dir),height:0,heading:at.heading,speed:at.speed,slide:undefined }); }
  function stop() { if (one) { delete one.at.leg; one.runs = undefined; } one = null; }
  // Says whether they are on their way, and so where the hero goes.
  function step(delta) {
    if (!one) return false; if (one.runs!==ready || game.mode!=='walk') { stop(); return false; }
    if (!spoke) { if (!game.ready) return true; spoke = true; game.speak(one.person); }
    // After the last word they are simply there, behind the report. Whoever broke the talk off is brought to the bench.
    if (!game.talking && (there || story.has('chapter_two'))) { const done = story.has('chapter_two'); stop(); if (done) arrive('home'); else game.restage(true); return false; }
    if (game.talking ? one.at.leg===way.length-1 : way===ROUND) { way = game.talking ? ROUND : [BENCH]; one.at.leg = 0; }
    there = headFor(one.at,delta,way,{ pace:PACE,solids:game.district.solids.filter(s=>s!==one.solid),yard:game.yard }); one.at.height = 0; dir = turnTo(dir,one.at.heading,0.9*delta); beside(); return true;
  }
  // How much of the way from the two to the camera is free of walls, trees and people.
  function room(x,z,[ahead,side]) {
    const [fx,fz] = dirOf(dir), dx = fx*ahead-fz*side, dz = fz*ahead+fx*side, long = Math.hypot(dx,dz); let free = freeWay(game.district.solids,x,z,x+dx,z+dz,0.2);
    for (const s of game.district.solids) if (s.r!==undefined && s!==one.solid) { const t = ((s.x-x)*dx+(s.z-z)*dz)/long, off = Math.abs((s.x-x)*dz-(s.z-z)*dx)/long; if (t>0.5 && t<long+0.3 && off<s.r+0.2) free = Math.min(free,Math.max(0,(t-s.r-0.2)/long)); }
    return free;
  }
  function view(delta) {
    if (!one) return null; const x = (one.at.x+walker.x)/2, z = (one.at.z+walker.z)/2, now = game.talk.line, free = SHOTS.map(s=>room(x,z,s));
    // With each new line, or when something comes in the way, the next side that is free.
    if (now && now!==line || free[shot]<0.6) { const next = SHOTS.map((_,i)=>(shot+1+i)%SHOTS.length).find(i=>free[i]>0.95) ?? free.indexOf(Math.max(...free)); if (next!==shot && !(calm.matches && free[shot]>0.6)) { shot = next; near = 1; } line = now; }
    near += (Math.max(0.45,free[shot])-near)*(1-Math.exp(-6*delta)); const [ahead,side] = SHOTS[shot].map(v=>v*near), [fx,fz] = dirOf(dir);
    return { eye:[x+fx*ahead-fz*side,1.55,z+fz*ahead+fx*side],aim:[x,1.2,z],fov:40 };
  }
  return { start,step,view,get on() { return !!one; },get begun() { return begun; } };
}
