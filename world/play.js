// The swings and the carpet, moving. Whoever takes a swing or beats the carpet first walks to their place, and stays there until they
// leave. The seats go on as pendulums, the carpet as waves that run out from every blow.
import * as THREE from 'three';
import { SWING, CARPET } from './props.js';
import { createPuffs } from './breath.js';
import { flow } from './light.js';
import { stepWalker } from '../walk.js';

const LONG = SWING.bar-SWING.seat, W = Math.sqrt(9.81/LONG), MOST = 0.6, NEAR = 25;
// One blow: the arm goes back, comes down at HIT seconds, and rests a little. The carpet is DEEP metres away.
export const HIT = 0.62;
const BLOW = 0.95, BLOWS = 3, DEEP = 0.6;
const ease = t => { t = Math.min(1,Math.max(0,t)); return t*t*(3-2*t); }, some = r => (Math.random()-0.5)*2*r;
export const wide = ({ angle,speed }) => Math.hypot(angle,speed/W);

// A seat for a moment. `mood` is 'ride' while somebody pumps with their legs, 'brake' while their feet drag, and nothing when it is empty.
export function pendulum(seat,delta,mood,wind = 0) {
  const push = mood==='ride' ? 0.75*seat.speed*(1-wide(seat)/MOST) : mood==='brake' ? -2.8*seat.speed : wind-0.3*seat.speed;
  seat.speed += (push-W*W*Math.sin(seat.angle))*delta; seat.angle += seat.speed*delta; return seat;
}
// How far the carpet is off its place, x along the bar and h metres below it. A blow { at,x,h,way } sends out a wave and sets the whole sheet swaying.
export function billow(x,h,blows,now) {
  let z = 0;
  for (const { at,x:x0,h:h0,way } of blows) {
    const t = now-at; if (t<0 || t>6) continue; const d = Math.hypot(x-x0,h-h0);
    z += way*Math.min(1,t/0.06)*(0.12*Math.min(1,2*h)*Math.exp(-3*t-d*d/(0.1+1.6*t))*Math.cos(10*t-5*d*Math.min(1,4*t))+0.075*h*Math.exp(-0.9*t)*Math.sin(3*t));
  }
  return z;
}
// Which way the arm is during a blow: 0 is back, 1 is on the carpet.
export const stroke = t => t<HIT ? 1-ease(t/0.4)+Math.max(0,(t-0.45)/(HIT-0.45))**2 : 1;

export function createPlay(scene,{ props,solids,yard },list,sound,oiled = () => false) {
  const dust = createPuffs(scene,'dust',{ count:240,life:2.6,size:[0.06,0.5],rise:-0.02 }), at = new THREE.Vector3(), way = new THREE.Vector3();
  const swing = SWING.at.map(()=>({ angle:0,speed:0 })), blows = []; let now = null, time = 0, last = 0;
  const kept = kind => props.objects.get(list.find(p=>p.kind===kind)?.id);
  // Between the yard and a prop's own ground.
  const inside = (o,x,z) => { const c = Math.cos(o.rotation.y), n = Math.sin(o.rotation.y), dx = x-o.position.x, dz = z-o.position.z; return [c*dx-n*dz,n*dx+c*dz]; };
  const outside = (o,x,z) => { const c = Math.cos(o.rotation.y), n = Math.sin(o.rotation.y); return [o.position.x+c*x+n*z,o.position.z-n*x+c*z]; };

  // They back onto the seat from where they come, and face the carpet.
  function start(kind,{ x,z }) {
    const o = kept(kind); if (!o || now) return;
    const [lx,lz] = inside(o,x,z), side = lz<0 ? -1 : 1, one = Math.abs(lx-SWING.at[0])<Math.abs(lx-SWING.at[1]) ? 0 : 1;
    const across = kind==='swings' ? SWING.at[one] : CARPET.x+Math.max(-0.6,Math.min(0.6,lx-CARPET.x));
    now = { kind,o,side,one,across,walk:0,on:0,t:0,leaving:false,to:outside(o,across,side*(kind==='swings' ? 0.95 : DEEP)),
      heading:o.rotation.y+((side>0)===(kind==='swings') ? Math.PI : 0) };
  }
  const leave = () => { if (now?.walk!==null) now = null; else now.leaving = true; }, stop = () => { now = null; };

  function ride(delta) {
    const seat = swing[now.one], ahead = -now.side; now.on = Math.min(1,Math.max(0,now.on+(now.leaving && wide(seat)<0.09 ? -1 : 1)*delta/0.7));
    if (now.on===1 && !now.leaving && wide(seat)<0.05) seat.speed = -0.35*ahead;
    const before = seat.speed*ahead; pendulum(seat,delta,now.leaving ? 'brake' : now.on<1 ? 'brake' : 'ride');
    // The hooks complain at the front of every swing, until they get some oil (../tools.js).
    if (before>0 && seat.speed*ahead<=0 && wide(seat)>0.12 && !oiled()) sound.creak(Math.min(1,wide(seat)/0.4));
    const a = wide(seat), angle = seat.angle*ahead, [x,z] = outside(now.o,now.across,0), k = ease(now.on), lie = 0.165, h = now.heading;
    const y = SWING.bar-SWING.bar*Math.cos(angle)-lie*Math.sin(angle), off = SWING.bar*Math.sin(angle)-lie*Math.cos(angle);
    return { k,at:[x-off*Math.sin(h),y,z-off*Math.cos(h)],rest:[x,z],tilt:angle*k,act:{ swing:0.5+0.5*seat.speed*ahead/(W*Math.max(a,0.05)),high:Math.min(1,a/0.45),on:k } };
  }
  function beat(delta) {
    const done = now.t>=BLOW*BLOWS; now.on = Math.min(1,Math.max(0,now.on+(done || now.leaving ? -1 : 1)*delta/0.45));
    const before = now.t%BLOW; if (now.on===1 && !now.leaving) now.t += delta;
    if (before<HIT && now.t%BLOW>=HIT) hit();
    return { k:0,at:[0,0,0],rest:now.to,tilt:0,act:{ beat:done ? 1 : stroke(now.t%BLOW),on:ease(now.on) } };
  }
  function hit() {
    const x = now.across-CARPET.x+0.05*now.side, h = 0.8; sound.beat(); blows.push({ at:time,x,h,way:-now.side }); if (blows.length>6) blows.shift();
    for (let i=0;i<46;i++) {
      const side = i%3 ? -now.side : now.side, [px,pz] = outside(now.o,x+CARPET.x+some(0.32),0.1*side), [wx,wz] = [some(0.5),side*(0.3+0.9*Math.random())], c = Math.cos(now.o.rotation.y), n = Math.sin(now.o.rotation.y);
      dust.puff(at.set(px,CARPET.bar-h+some(0.32),pz),way.set(c*wx+n*wz,some(0.35),-n*wx+c*wz));
    }
  }

  // Moves everything by `delta` seconds. While somebody plays, returns how the hero is: { heading, on the way there or pose }.
  function step(delta,walker,{ height,wind }) {
    time += delta; let pose = null;
    dust.uniforms.pixels.value = height/2; dust.uniforms.thick.value = 0.16; dust.uniforms.tone.value.copy(scene.fog.color).multiplyScalar(1.1).multiply(DUST);
    if (now && now.walk!==null) {
      const dx = now.to[0]-walker.x, dz = now.to[1]-walker.z, far = Math.hypot(dx,dz);
      if (far>0.12 && (now.walk += delta)<2.5) stepWalker(walker,delta,{ aim:[0,1],yaw:Math.atan2(-dx,-dz),jog:false,solids,yard }); else { now.walk = null; walker.speed = 0; }
      pose = { rest:now.to,k:0,on:0 };
    } else if (now) {
      pose = now.kind==='swings' ? ride(delta) : beat(delta); pose.heading = now.heading; pose.riding = now.kind==='swings' && !now.leaving; pose.on = now.on;
      if (!now.on && (now.leaving || now.t)) now = null;
    }
    const gust = 0.12*wind; swing.forEach((seat,i)=>{ if (!pose || now?.kind!=='swings' || now.walk!==null || now.one!==i) pendulum(seat,delta,'',gust*Math.sin(1.7*time+2*i)); });
    const seats = kept('swings'), carpet = kept('carpet'); seats?.userData.seats.forEach((o,i)=>{ o.rotation.x = swing[i].angle; });
    if (carpet && Math.hypot(carpet.position.x-walker.x,carpet.position.z-walker.z)<NEAR) carpet.userData.hang((x,h)=>billow(x,h,blows,time)+0.05*h*wind*Math.sin(1.3*time+1.1*x+h));
    return pose;
  }
  return { start,leave,stop,step,get busy() { return !!now; } };
}
const DUST = new THREE.Color('#e2d2b8');
