// The run from the garage, moving (chase-plan.js): the guard comes after the hero, and Vadic and Jora are ahead of him. Of the guard one only sees the torch.
import * as THREE from 'three';
import { BODY, headFor } from '../walk.js';
import { CATCH, END, FROM, GUARD, HEAVY, MATES, PACE, WAIT, WAY, onward } from './chase-plan.js';

// Where they stand at the stop is in their person already (depot-plan.js). Whoever is still on the way `LATE` seconds after the hero is put there.
const LATE = 5;
const glow = () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 64; const g = x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'#fff'); g.addColorStop(0.15,'#fff6dccc'); g.addColorStop(1,'#fff0'); x.fillStyle = g; x.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); };

// `done` hears whether the hero got away.
export function createChase(game,done) {
  const { folk } = game; let t = null, over = 0, load = 0, guard = { ...GUARD }, gap = Infinity, torch = null;
  function start(walker,heavy = 0) {
    stop(); t = -WAIT; over = 0; load = heavy; guard = { ...GUARD }; Object.assign(walker,FROM,{ height:0,speed:0,slide:undefined }); gap = Math.hypot(walker.x-guard.x,walker.z-guard.z);
    torch ??= new THREE.Sprite(new THREE.SpriteMaterial({ map:glow(),blending:THREE.AdditiveBlending,depthWrite:false,fog:false })); torch.scale.setScalar(0.9); game.scene.add(torch);
    for (const [name,at] of MATES) { const one = [...folk.all.values()].find(o=>o.here && o.person.name===name); if (!one) continue; one.at = { ...at,speed:0,height:0,stop:0,wait:10,pace:0,leg:0 }; one.runs = (delta,hero)=>run(one,delta,hero); folk.stand(one); }
  }
  function stop() { t = null; torch?.removeFromParent(); for (const one of folk.all.values()) if (MATES.some(([name])=>name===one.person.name) && one.runs) { one.runs = undefined; delete one.at.leg; } }
  function run(one,delta,hero) {
    const { at,person } = one; if (!hero || t<0) return; const lead = onward(hero).left-onward(at).left;
    const there = headFor(at,delta,[...WAY.slice(2,-1).map(([x,z])=>({ x,z })),person],{ pace:over || lead<3 ? 5.2 : lead<7 ? 4.2 : 3,solids:[...game.solids.filter(s=>s!==one.solid),{ x:hero.x,z:hero.z,r:BODY }],yard:game.edges });
    if (there || over>LATE) { Object.assign(at,{ x:person.x,z:person.z,heading:person.turn,speed:0 }); delete at.leg; one.runs = undefined; }
  }
  function step(delta,walker) {
    if (t===null) return; t += delta; if (over) { over += delta; return; } if (t<0) return;
    const dx = walker.x-guard.x, dz = walker.z-guard.z, far = Math.hypot(dx,dz) || 1, go = Math.min(far,(PACE+HEAVY*load)*delta); guard.x += go*dx/far; guard.z += go*dz/far; gap = far-go; torch.position.set(guard.x,1.35,guard.z);
    const away = onward(walker).left<END; if (away || gap<CATCH) { over = delta || 1e-3; torch.removeFromParent(); done(away); }
  }
  return { start,stop,step,get waiting() { return t!==null && t<0; },get on() { return t!==null && !over; },get gap() { return gap; },get guard() { return guard; } };
}
