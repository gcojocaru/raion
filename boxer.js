// Somebody of Raion who boxes (subsol-page.js): from what the rules say (world/fight-plan.js) to a pose of the whole body, feet that stay where they are, gloves, and the way down to the floor and up again.
// The stance, the punches and the slips are recordings (character/recorded-box.js).
// shortcut: how one holds up both gloves, is hit, is out of breath, falls and cheers is set by hand. Take recordings for these too as soon as fights get into a chapter.
import * as THREE from 'three';
import { BOX, STANCE } from './character/recorded-box.js';
import { stepOf } from './world/fight-plan.js';

const KEYS = ['turn','pelvis','lean','drop','ahead','sway','roll','tilt','left arm','left armYaw','left armSpread','left elbow','right arm','right armYaw','right armSpread','right elbow'];
const HAND = {
  block:[-0.12,-0.2,-0.24,0.12,-0.02,0,0,0,1.598,0.326,0.05,1.754,1.582,0.1,-0.444,1.618],
  tired:[-0.15,-0.2,-0.45,0.1,0,0,0,0,0.124,-0.132,0.018,1.771,0.143,0.356,0.138,1.654],
  hurt:[-0.1,-0.2,0.3,0.08,-0.1,0,0,0,0.268,0.38,0.534,1.003,0.164,0.313,0.4,1.224],
  open:[0.1,-0.1,0.14,0.06,-0.06,0,0,0,0.494,-0.216,0.618,1.506,0.4,-0.542,1,1.701],
  lying:[0,0,0.05,0.02,0,0,0,0,-0.296,-0.609,1.128,1.297,-0.076,-0.106,0.712,0.17],
  won:[0,-0.1,0.08,0.01,0,0,0,0,2.716,0.451,0.29,0.155,2.716,0.399,0.29,0.181]
};
// How long it takes from whatever he did before into each of these.
const INTO = { stance:0.24,block:0.11,tired:0.35,hurt:0.09,open:0.08,lying:0.3,won:0.3,punch:0.09,slip:0.08 };
// Where the feet stand while he waits, as in the recording: to the right, behind, and which way they point.
const HOME = { left:[-0.13,-0.25,0.12],right:[0.15,0.25,-0.62] };
// From the middle of the body to a face, and from the wrist to the front of the glove.
const FACE = 0.1, GLOVE = 0.13;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v)), wrap = a => Math.atan2(Math.sin(a),Math.cos(a)), ease = t => { t = clamp(t,0,1); return t*t*(3-2*t); };
const rowOf = ({ at,steps },step) => KEYS.map(key=>at(key,step/steps)), turned = ([x,z,yaw],by) => { const c = Math.cos(by), s = Math.sin(by); return [x*c+z*s,z*c-x*s,yaw+by]; };

// For acts.js: the hips and the trunk, both arms, and the feet if they are to stand somewhere.
export const playOf = (now,steps,yaw = 0,pitch = 0) => ({ busy:0.75,lean:now[2],yaw,pitch,turn:now[0],roll:now[6],...(steps && { steps:{ on:1,sway:now[5],ahead:now[4],drop:Math.max(0,now[3]),pelvis:now[1],tilt:now[7],...steps } }),left:[...now.slice(8,12),0,0,0,1],right:[...now.slice(12,16),0,0,0,1] });
// Somebody at the edge of the carpets who is glad: one fist in the air, or both.
export function cheerOf(nth,t) {
  const up = 0.5+0.5*Math.sin(t*8+nth*2), { won,block } = HAND, now = [0.12*Math.sin(t*5+nth),0,-0.05,0,0,0,0.05*Math.sin(t*4+nth),0,...won.slice(8,11),won[11]+0.5*up,...(nth%2 ? [...won.slice(12,15),won[15]+0.5*(1-up)] : block.slice(12))];
  return playOf(now,null,0,0.05);
}

const leather = new Map();
function glove(anchor,side,colour) {
  if (!leather.has(colour)) leather.set(colour,new THREE.MeshPhysicalMaterial({ color:colour,roughness:0.42,clearcoat:0.35,clearcoatRoughness:0.5 }));
  const skin = leather.get(colour), add = (geo,m,x,y,z,sx,sy,sz) => { const o = new THREE.Mesh(geo,m); o.position.set(x,y,z); o.scale.set(sx,sy,sz); o.castShadow = true; anchor.add(o); }, ball = new THREE.SphereGeometry(1,24,18);
  add(ball,skin,-0.012*side,-0.085,0,0.066,0.088,0.074); add(ball,skin,-0.02*side,-0.05,-0.052,0.034,0.052,0.03); add(new THREE.CylinderGeometry(1,0.9,1,20),skin,0,0.022,0,0.05,0.075,0.053);
  add(new THREE.CylinderGeometry(1,1,1,20),new THREE.MeshStandardMaterial({ color:'#d9cdb0',roughness:0.9 }),0,0.012,0,0.0515,0.018,0.0545);
}

export function createBoxer(person,colour) {
  const { root,anchors } = person, size = person.value.height/176, feet = {}; root.rotation.order = 'YXZ'; glove(anchors.leftHand,-1,colour); glove(anchors.rightHand,1,colour);
  let seconds = 9*Math.random(), now = rowOf(STANCE,0), does = 'stance', was = now.map(()=>0), age = 9, into = 0.2, fallen = 0, cheer = false, stood = false, nod = 0, look = 0;
  // The foot that is further from where it belongs makes a step, never both at once.
  function tread(who,delta) {
    const at = side => { const [x,z,yaw] = turned(HOME[side],who.yaw), c = Math.cos(who.yaw), s = Math.sin(who.yaw), vx = who.vx ?? 0, vz = who.vz ?? 0; return [who.x+x+0.1*(c*vx-s*vz),who.z+z-0.1*(s*vx+c*vz),yaw]; };
    if (!stood) { for (const side in HOME) feet[side] = { at:at(side),t:1 }; stood = true; }
    const far = side => { const [x,z,yaw] = at(side), f = feet[side].at; return Math.hypot(x-f[0],z-f[1])+0.25*Math.abs(wrap(yaw-f[2])); }, out = {};
    if (feet.left.t===1 && feet.right.t===1) { const side = far('left')>far('right') ? 'left' : 'right'; if (far(side)>0.075) Object.assign(feet[side],{ from:[...feet[side].at],t:0 }); }
    for (const side in HOME) {
      const f = feet[side]; let lift = 0;
      if (f.t<1) { f.t = Math.min(1,f.t+delta/(who.does==='dodge' || who.does==='punch' ? 0.12 : 0.17)); const to = at(side), k = ease(f.t); f.at = [f.from[0]+(to[0]-f.from[0])*k,f.from[1]+(to[1]-f.from[1])*k,f.from[2]+wrap(to[2]-f.from[2])*k]; lift = 0.045*Math.sin(Math.PI*f.t); }
      const dx = f.at[0]-who.x, dz = f.at[1]-who.z, len = Math.hypot(dx,dz), cut = len>0.55 ? 0.55/len : 1; if (cut<1) f.at = [who.x+dx*cut,who.z+dz*cut,f.at[2]];
      const [x,z] = turned([dx*cut,dz*cut,0],-who.yaw); out[side] = [x,z,clamp(wrap(f.at[2]-who.yaw),-1,1),lift];
    }
    return out;
  }
  // What he does now, under a name that changes when something else begins, and the row of numbers for it.
  function aim(who) {
    const { does,t } = who, stance = rowOf(STANCE,30*seconds); stance[8] += 0.2; stance[12] += 0.2; // He kept his gloves lower than one sees well from behind.
    if (cheer) return ['won',HAND.won];
    if (does==='down') return ['lying',HAND.lying]; if (does==='rising') return t<0.6 ? ['tired',HAND.tired] : ['stance',stance]; if (does==='hurt') return who.much>0.6 ? ['open',HAND.open] : ['hurt',HAND.hurt];
    if (does==='punch') {
      const clip = BOX[who.name==='hook' || who.name==='fake' ? who.swings ? 'swing' : 'heavy' : who.name]; if (who.name==='fake' && t>who.wind) return ['stance',stance];
      const now = rowOf(clip,stepOf(clip,who)), left = who.move.hand==='left', { wind,move } = who, there = t<wind ? 0 : t<wind+move.hit ? ease((t-wind)/move.hit) : 1-ease((t-wind-move.hit)/(0.7*move.back));
      // The boxer in the recording hit the air. Here the fist has to arrive where the other one's face is.
      if (there>0) { const reach = clamp((who.far ?? 1)-FACE-GLOVE-clip.fist[2],-0.12,0.3), high = clamp((who.high ?? 1.5)-clip.fist[1],-0.1,0.42); now[4] += there*reach; now[5] -= there*0.8*clip.fist[0]; now[left ? 8 : 12] += there*high/0.55; }
      return [`punch ${who.name} ${who.chain}`,now];
    }
    if (does==='dodge') { const clip = who.dx>0 ? BOX.slipRight : BOX.slipLeft, { hit,steps } = clip, now = who.dz<0 && !who.dx ? stance : rowOf(clip,t<0.17 ? 1+(hit-1)*ease(t/0.17) : Math.min(steps-2,hit+(steps-2-hit)*(t-0.17)/0.25)); if (who.dz<0 && !who.dx) now[2] += 0.42*Math.sin(Math.PI*Math.min(1,t/0.4)); return ['slip',now]; }
    if (who.spent>0) return ['tired',HAND.tired.map((v,i)=>i===2 ? v+0.05*Math.sin(9*seconds) : v)]; if (who.guard) return ['block',HAND.block.map((v,i)=>i<8 ? 0.5*(v+stance[i]) : v)]; return ['stance',stance];
  }
  // `far` in `who` is how far away the other one stands, and `high` where his face is.
  function update(who,delta) {
    // Whoever moves about bounces more.
    seconds += delta*(cheer ? 1 : 1+0.25*Math.min(1,Math.hypot(who.vx ?? 0,who.vz ?? 0))); const [name,to] = aim(who);
    // The next thing begins where the last one left him, and what is left of that fades out.
    if (name!==does) { was = now.map((v,i)=>v-to[i]); age = 0; does = name; into = INTO[name.split(' ')[0]]; } age += delta; const rest = 1-ease(age/into); now = to.map((v,i)=>v+was[i]*rest);
    const row = [...now], tilt = who.does==='hurt' ? who.side*who.much*Math.sin(Math.PI*Math.min(1,(who.t+0.05)/who.long)) : 0; row[6] -= 0.22*tilt; row[0] += 0.25*tilt; look += (0.5*tilt-look)*Math.min(1,20*delta); nod += (0.3*Math.abs(tilt)-nod)*Math.min(1,20*delta);
    if (cheer) row[3] += 0.03+0.03*Math.sin(9*seconds);
    const lies = who.does==='down' ? ease(Math.min(1,who.t/0.62)**1.5) : who.does==='rising' ? 1-ease(who.t/0.85) : 0, bounce = who.does==='down' && who.t>0.6 ? 0.05*Math.exp(-7*(who.t-0.6))*Math.abs(Math.sin(11*(who.t-0.6))) : 0; fallen = lies;
    // Whoever falls goes backwards over his heels, and lies with his feet towards the other one.
    const steps = tread(who,delta); if (lies>0.02) for (const side in steps) steps[side] = steps[side].map((v,i)=>v+((HOME[side][i] ?? 0)*(side==='left' ? 1.4 : 0.8)-v)*lies);
    row[3] += (0.05-row[3])*lies+(who.does==='down' && who.t<0.5 ? 0.06*Math.sin(Math.PI*who.t/0.5) : 0); root.position.set(who.x-Math.sin(who.yaw)*0.75*lies,0.13*lies+bounce,who.z-Math.cos(who.yaw)*0.75*lies); root.rotation.set(1.5*lies,who.yaw,0);
    person.pose({ seconds,speed:0,act:{ fight:playOf(row,steps,look,nod) },focus:lies>0.5 ? 0 : 0.8,smile:cheer ? 0.9 : who.does==='hurt' ? -0.6 : 0,jaw:who.does==='hurt' || who.spent>0 ? 0.35 : 0,moisture:Math.min(1,0.25+0.2*(who.downs ?? 0)+(1-who.breath)*0.5),heading:who.yaw });
  }
  return { person,size,update,cheer:on=>{ cheer = on; },again() { stood = cheer = false; now = rowOf(STANCE,30*seconds); does = 'stance'; age = 9; },get fallen() { return fallen; } };
}
