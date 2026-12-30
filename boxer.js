// Somebody of Raion who boxes (subsol-page.js): from what the rules say (world/fight-plan.js) to a pose of the whole body, feet that stay where they are, gloves, and the way down to the floor and up again.
// The stance, the guard, the punches, the slips, the way down and up, whoever is out of breath and whoever is glad are recordings (character/recorded-box.js).
// shortcut: how a head flies back when it is hit, and gloves held before the belly, are set by hand, because the recordings have neither.
import * as THREE from 'three';
import { BOX, FALL, FISTS, HELD, RISE, STANCE } from './character/recorded-box.js';
import { RISING, contactAt, stepOf } from './world/fight-plan.js';

const KEYS = ['turn','pelvis','lean','drop','ahead','sway','roll','tilt','left arm','left armYaw','left armSpread','left elbow','right arm','right armYaw','right armSpread','right elbow'];
const held = row => row.map((v,i)=>i>2 && i<6 ? v/100 : v*Math.PI/180);
const HAND = {
  block:held(HELD.guard),tired:held(HELD.winded),
  low:[...held(HELD.guard).slice(0,8),0.42,0.35,-0.1,1.25,0.36,0.3,-0.12,1.35],
  hurt:[-0.1,-0.2,0.3,0.08,-0.1,0,0,0,0.268,0.38,0.534,1.003,0.164,0.313,0.4,1.224],
  open:[0.1,-0.1,0.14,0.06,-0.06,0,0,0,0.494,-0.216,0.618,1.506,0.4,-0.542,1,1.701]
};
HAND.belly = HAND.tired.map((v,i)=>i===2 ? v-0.25 : i===3 ? v+0.08 : v);
// How long it takes from whatever he did before into each of these.
const INTO = { stance:0.24,block:0.11,low:0.13,tired:0.35,hurt:0.09,open:0.08,belly:0.1,floor:0.12,won:0.3,fake:0.09,punch:0.09,slip:0.08 };
// Where the feet stand while he waits, as in the recording: to the right, behind, and which way they point.
const HOME = { left:[-0.13,-0.25,0.12],right:[0.15,0.25,-0.62] };
// From the middle of the body to a face, and from the wrist to the front of the glove.
const FACE = 0.1, GLOVE = 0.16, KNUCKLES = 0.10;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v)), wrap = a => Math.atan2(Math.sin(a),Math.cos(a)), ease = t => { t = clamp(t,0,1); return t*t*(3-2*t); };
const rowOf = ({ at,steps },step) => KEYS.map(key=>at(key,step/steps) ?? 0), turned = ([x,z,yaw],by) => { const c = Math.cos(by), s = Math.sin(by); return [x*c+z*s,z*c-x*s,yaw+by]; };

// For acts.js: the hips and the trunk, both arms, and the feet if they are to stand somewhere.
export const playOf = (now,steps,yaw = 0,pitch = 0) => ({ busy:0.75,lean:now[2],yaw,pitch,turn:now[0],roll:now[6],...(steps && { steps:{ on:1,sway:now[5],ahead:now[4],drop:Math.max(0,now[3]),pelvis:now[1],tilt:now[7],...steps } }),left:[...now.slice(8,12),0,0,0,1],right:[...now.slice(12,16),0,0,0,1] });
// Somebody at the edge of the ring who is glad: one fist in the air, or both.
export function cheerOf(nth,t) {
  const now = rowOf(FISTS,(FISTS.steps-1)*(0.5+0.5*Math.sin(t*7+nth*2))); now[0] += 0.12*Math.sin(t*5+nth); now[6] += 0.05*Math.sin(t*4+nth); if (nth%2) now.splice(12,4,...HAND.block.slice(12));
  return playOf(now,null,0,0.05);
}

// A moment on the way down or up: how the hips lie and where they are, the trunk and the arms, and the feet as seen from the hips.
const HIPS = 0.984, foot = (at,side,p) => ['x','z','yaw','lift','toes'].map(key=>at(`${side} ${key}`,p));
function floorOf({ at,steps },step) {
  const p = clamp(step,0,steps-1)/steps, of = key => at(key,p); return { row:KEYS.map(key=>/^(turn|lean|roll|left|right)/.test(key) ? of(key) : 0),turn:new THREE.Quaternion(of('qx'),of('qy'),of('qz'),of('qw')).normalize(),hips:new THREE.Vector3(of('x'),of('y'),of('z')),left:foot(at,'left',p),right:foot(at,'right',p) };
}
const LAIN = floorOf(FALL,FALL.steps-1), BEGIN = floorOf(RISE,0), SHIFT = LAIN.hips.clone().sub(BEGIN.hips).setY(0), BACK = 0.4;
// `down` seconds since he was hit, and how far up he is again, 0 to 1. First he rolls over from his back to his side.
function floorAt(down,up) {
  if (up<=0) { const now = floorOf(FALL,40*down); now.hips.z += BACK*ease(down/0.6); return now; }
  const now = floorOf(RISE,(RISE.steps-1)*up), k = 1-ease(up/0.16), stays = 1-ease((up-0.25)/0.6); now.hips.addScaledVector(SHIFT,stays); now.hips.z += BACK*stays;
  if (k>0) { const was = floorOf(FALL,40*down); was.hips.z += BACK; now.turn.slerp(was.turn,k); now.hips.lerp(was.hips,k); now.row = now.row.map((v,i)=>v+(was.row[i]-v)*k); for (const side of ['left','right']) now[side] = now[side].map((v,i)=>v+(was[side][i]-v)*k); }
  return now;
}

const leather = new Map();
function glove(anchor,side,colour) {
  if (!leather.has(colour)) leather.set(colour,new THREE.MeshPhysicalMaterial({ color:colour,roughness:0.42,clearcoat:0.35,clearcoatRoughness:0.5 }));
  const skin = leather.get(colour), add = (geo,m,x,y,z,sx,sy,sz) => { const o = new THREE.Mesh(geo,m); o.position.set(x,y,z); o.scale.set(sx,sy,sz); o.castShadow = true; anchor.add(o); }, ball = new THREE.SphereGeometry(1,24,18);
  add(ball,skin,-0.012*side,-0.085,0,0.066,0.088,0.074); add(ball,skin,-0.02*side,-0.05,-0.052,0.034,0.052,0.03); add(new THREE.CylinderGeometry(1,0.9,1,20),skin,0,0.022,0,0.05,0.075,0.053);
  add(new THREE.CylinderGeometry(1,1,1,20),new THREE.MeshStandardMaterial({ color:'#d9cdb0',roughness:0.9 }),0,0.012,0,0.0515,0.018,0.0545);
}

export function createBoxer(person,colour,gloves = true) {
  const { root,anchors } = person, size = person.value.height/176, feet = {}; root.rotation.order = 'YXZ';
  // The fingers of the rig already close into a fist. Only the leather changes.
  const covers = [];
  function wear(on) {
    gloves = on;
    if (on && !covers.length) for (const [anchor,side] of [[anchors.leftHand,-1],[anchors.rightHand,1]]) {
      const cover = new THREE.Group(); anchor.add(cover); glove(cover,side,colour); covers.push(cover);
    }
    for (const cover of covers) cover.visible = on;
  }
  wear(gloves);
  let seconds = 9*Math.random(), now = rowOf(STANCE,0), does = 'stance', was = now.map(()=>0), age = 9, into = 0.2, fallen = 0, laid = 0, up = 0, from = 0, floor = null, cheer = false, stood = false, nod = 0, look = 0;
  // A shove counts straight away, but the body travels after the punch has met it.
  let pushX = 0, pushZ = 0, recoil = 0;
  function pushed(who) {
    pushX = root.position.x-who.x; pushZ = root.position.z-who.z; recoil = 1;
  }
  // At full extension fit the recorded arm to the other boxer's actual pose.
  // The elbow bends in one plane. Keep both bone lengths and a little bend.
  const target = new THREE.Vector3(), direction = new THREE.Vector3(), rotation = new THREE.Quaternion(), identity = new THREE.Quaternion();
  let extension = 0, reached = 0, elapsed = 0;
  function aimAt(who,other,opponent) {
    if (who.does!=='punch' || !who.move.hurts || !extension || other.fallen>0.1 || opponent.does==='dodge') return;
    const { hand,low } = who.move, wrist = anchors[hand+'Hand'].parent, elbow = wrist.parent, arm = elbow.parent;
    const body = other.person.anchors;
    if (opponent.guard && !!opponent.low===!!low) body[hand==='left' ? 'rightHand' : 'leftHand'].localToWorld(target.set(0,-0.08,0));
    else if (low) body.chest.localToWorld(target.set(0,-0.12,-0.14));
    else body.head.localToWorld(target.set(0,-0.055,-FACE));
    arm.parent.worldToLocal(target).sub(arm.position);
    const a = -elbow.position.y, b = -wrist.position.y+(gloves ? GLOVE : KNUCKLES);
    const bend = clamp(Math.acos(clamp((target.lengthSq()-a*a-b*b)/(2*a*b),-1,1)),0.12,1.7);
    direction.set(0,-a-b*Math.cos(bend),-b*Math.sin(bend)).applyQuaternion(arm.quaternion);
    rotation.setFromUnitVectors(direction.normalize(),target.normalize());
    // A sidestep can take the target well outside this swing.
    const part = extension*Math.min(1,0.7/Math.max(0.001,2*Math.acos(clamp(rotation.w,0,1))));
    elbow.rotation.x += (bend-elbow.rotation.x)*part;
    rotation.slerp(identity,1-part); arm.quaternion.premultiply(rotation);
  }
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
    extension = 0;
    const { does,t } = who, stance = rowOf(STANCE,30*seconds); stance[8] += 0.2; stance[12] += 0.2; // He kept his gloves lower than one sees well from behind.
    if (cheer) return ['won',rowOf(FISTS,(FISTS.steps-1)*(0.5-0.5*Math.cos(8*Math.max(0,age-0.2))))];
    if (does==='down' || does==='rising') return ['stance',stance]; if (does==='hurt') return who.belly ? ['belly',HAND.belly] : who.much>0.6 ? ['open',HAND.open] : ['hurt',HAND.hurt];
    if (does==='punch') {
      const clip = BOX[who.name==='hook' || who.name==='fake' ? who.swings ? 'swing' : 'heavy' : who.name]; if (who.name==='fake') return t>=who.wind ? ['stance',stance] : ['fake',rowOf(clip,1+(clip.go-1)*ease(t/who.wind))];
      const now = rowOf(clip,stepOf(clip,who)), left = who.move.hand==='left', { wind,move } = who, contact = contactAt(who);
      const there = t<contact ? ease(1+(t-contact)/move.hit) : 1-ease((t-wind-move.hit)/(0.7*move.back));
      extension = t<contact ? there : 1-ease((t-contact)/0.12);
      // The boxer in the recording hit the air. Here the fist has to arrive where the other one's face is.
      if (there>0) {
        const reach = clamp(((who.far ?? 1)-FACE)/size-(gloves ? GLOVE : KNUCKLES)-clip.fist[2],-0.12,0.3);
        const high = clamp((who.high ?? 1.5)*(move.low ? 0.72 : 1)/size-clip.fist[1],-0.3,0.42);
        now[4] += there*reach; now[5] -= there*0.8*clip.fist[0]; now[left ? 8 : 12] += there*high/0.55;
      }
      return [`punch ${who.name} ${who.chain}`,now];
    }
    if (does==='dodge') { const clip = who.dx>0 ? BOX.slipRight : BOX.slipLeft, { hit,steps } = clip, now = who.dz<0 && !who.dx ? stance : rowOf(clip,t<0.17 ? 1+(hit-1)*ease(t/0.17) : Math.min(steps-2,hit+(steps-2-hit)*(t-0.17)/0.25)); if (who.dz<0 && !who.dx) now[2] += 0.42*Math.sin(Math.PI*Math.min(1,t/0.4)); return ['slip',now]; }
    if (who.spent>0) return ['tired',HAND.tired.map((v,i)=>i===2 ? v+0.05*Math.sin(9*seconds) : v)]; if (who.guard) { const name = who.low ? 'low' : 'block'; return [name,HAND[name].map((v,i)=>i<8 ? 0.5*(v+stance[i]) : v)]; } return ['stance',stance];
  }
  // `far` in `who` is how far away the other one stands, and `high` where his face is.
  function update(who,delta) {
    // Missing adds recovery time in the rules. Never play the swing backwards
    // or let the hand follow the opponent across the ring after a shove.
    if (who.does==='punch') {
      if (!who.landed) { elapsed = who.t; reached = who.far; }
      else {
        elapsed = Math.max(who.t,elapsed+delta);
        who = { ...who,t:elapsed,far:reached || who.far };
      }
    } else elapsed = reached = 0;
    if (recoil>0) {
      // Keep the receiving pose for the contact frame, even at a low frame rate.
      if (recoil===1 && delta>0) { recoil -= delta/0.16; extension = 0; return; }
      const part = ease(recoil);
      who = { ...who,x:who.x+pushX*part,z:who.z+pushZ*part };
      recoil = Math.max(0,recoil-delta/0.16);
    }
    // Whoever moves about bounces more.
    seconds += delta*(cheer ? 1 : 1+0.25*Math.min(1,Math.hypot(who.vx ?? 0,who.vz ?? 0))); const [name,to] = aim(who);
    // The next thing begins where the last one left him, and what is left of that fades out.
    if (name!==does) { was = now.map((v,i)=>v-to[i]); age = 0; does = name; into = INTO[name.split(' ')[0]]; } age += delta; const rest = 1-ease(age/into); now = to.map((v,i)=>v+was[i]*rest);
    let row = [...now]; const tilt = who.does==='hurt' && !who.belly ? who.side*who.much*Math.sin(Math.PI*Math.min(1,(who.t+0.05)/who.long)) : 0; row[6] -= 0.22*tilt; row[0] += 0.25*tilt; look += (0.5*tilt-look)*Math.min(1,20*delta); nod += (0.3*Math.abs(tilt)-nod)*Math.min(1,20*delta);
    if (cheer) row[3] += 0.03+0.03*Math.sin(9*seconds);
    // On the floor the recording has the whole body, and the rules only say how far up he is. The first half of the way up is his to earn, the rest goes by itself.
    if (who.does==='down') { if (who.t<=delta+0.02) up = 0; up += (0.55*clamp(who.rise,0,1)-up)*Math.min(1,6*delta); from = up; floor = floorAt(who.t,up); } else if (who.does==='rising') { up = from+(1-from)*clamp(who.t/RISING,0,1); floor = floorAt(9,up); }
    const lain = who.does==='down' || who.does==='rising'; laid = clamp(laid+delta*(lain ? 8 : -4),0,1); const k = ease(laid), steps = tread(who,delta);
    root.position.set(who.x,0,who.z); root.rotation.set(0,who.yaw,0); fallen = 0;
    if (k>0 && floor) {
      row = row.map((v,i)=>v+(floor.row[i]-v)*k); for (const side in steps) steps[side] = [0,1,2,3,4].map(i=>{ const v = steps[side][i] ?? -3*steps[side][3]; return v+(floor[side][i]-v)*k; });
      const high = HIPS-Math.max(0,row[3]), turn = new THREE.Quaternion().slerp(floor.turn,k), hips = new THREE.Vector3(0,HIPS,0).lerp(floor.hips,k), base = new THREE.Vector3(0,HIPS,0).applyQuaternion(turn); fallen = clamp(1.25*(1-hips.y/high),0,1);
      root.quaternion.multiply(turn); hips.sub(base).multiplyScalar(size).applyAxisAngle(root.up,who.yaw); root.position.add(hips);
    }
    person.pose({ seconds,speed:0,act:{ fight:playOf(row,steps,look,nod) },focus:fallen>0.5 ? 0 : 0.8,smile:cheer ? 0.9 : who.does==='hurt' ? -0.6 : 0,jaw:who.does==='hurt' || who.spent>0 ? 0.35 : 0,moisture:Math.min(1,0.25+0.2*(who.downs ?? 0)+(1-who.breath)*0.5),heading:who.yaw });
  }
  return { person,size,update,wear,pushed,aimAt,cheer:on=>{ cheer = on; },again() { elapsed = reached = recoil = 0; stood = cheer = false; laid = up = from = 0; floor = null; now = rowOf(STANCE,30*seconds); does = 'stance'; age = 9; },get fallen() { return fallen; } };
}
