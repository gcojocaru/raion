// Somebody of Raion who boxes (subsol-page.js): from what the rules say (world/fight-plan.js) to a pose of the whole body, feet that stay where they are, gloves, and the way down to the floor and up again.
// The stance, the guard, the punches, the slips, the way down and up, whoever is out of breath and whoever is glad are recordings (character/recorded-box.js), and so is how the forearm turns in the guard, the swing and the uppercut.
// shortcut: how somebody jerks when he is hit, gloves held before the belly, and the fingers are set by hand, because the recordings have none of them. The last quarter turn of a straight punch is worked out in `roll`, because what is left of that recording ends before it.
import * as THREE from 'three';
import { BOX, FALL, FISTS, GUARD, HELD, RISE, STANCE, STANDS } from './character/recorded-box.js';
import { RISING, contactAt, stepOf } from './world/fight-plan.js';

const KEYS = ['turn','pelvis','lean','drop','ahead','sway','roll','tilt','left arm','left armYaw','left armSpread','left elbow','right arm','right armYaw','right armSpread','right elbow'], ARM = { left:8,right:12 }, TURN = { left:16,right:17 }, GRIP = { left:18,right:19 };
// Behind those numbers follow how far each forearm turns the palm down, and how tight each fist is.
const ROLLED = 0.44, hands = (left,right = left,turn = ROLLED) => [turn,turn,left,right];
const held = row => row.map((v,i)=>i>2 && i<6 ? v/100 : v*Math.PI/180);
const HAND = {
  cheer:held(HELD.guard),tired:[...held(HELD.winded),...hands(0.3,0.35,0.2)],
  low:[...held(HELD.guard).slice(0,8),0.42,0.35,-0.1,1.25,0.36,0.3,-0.12,1.35,...hands(0.95)],
  broken:[-0.1,-0.2,0.3,0.08,-0.1,0,0,0,0.5,-0.1,0.6,1.5,0.4,-0.2,0.7,1.6,...hands(0.5,0.6)],
  open:[0.1,-0.1,0.14,0.06,-0.06,0,0,0,0.494,-0.216,0.618,1.506,0.4,-0.542,1,1.701,...hands(0.2,0.3,0.1)]
};
// How far whoever is all in (`worn`, world/fight-plan.js) has sunk from his stance to the recording of somebody out of breath: the trunk and the hips, and the hands, which he can no longer hold up. Behind his gloves he pulls himself together.
const SINKS = { body:0.7,arms:0.62,guard:0.3 };
HAND.belly = HAND.tired.map((v,i)=>i===2 ? v-0.25 : i===3 ? v+0.08 : v);
// How long it takes from whatever he did before into each of these.
const INTO = { stance:0.24,block:0.11,low:0.13,tired:0.35,hurt:0.09,broken:0.08,open:0.08,belly:0.1,floor:0.12,won:0.3,fake:0.09,punch:0.09,slip:0.08 };
// Where the feet stand while he waits, as in the recording: to the right, behind, and which way they point.
const HOME = { left:[-0.13,-0.25,0.12],right:[0.15,0.25,-0.62] };
// From the middle of the body to a face, and from the wrist to the front of the glove.
// How he jerks when something hits him: a spring for each of these, and how far a blow of 1 takes it.
const JERK = { look:0.55,nod:0.42,turn:0.3,roll:0.24,lean:0.16,arms:0.3 }, STIFF = 13;
const FACE = 0.1, GLOVE = 0.16, KNUCKLES = 0.11;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v)), wrap = a => Math.atan2(Math.sin(a),Math.cos(a)), ease = t => { t = clamp(t,0,1); return t*t*(3-2*t); };
const rowOf = ({ at,steps,rolls },step,grip = 0.9) => [...KEYS.map(key=>at(key,step/steps) ?? 0),...['left hand','right hand'].map(key=>rolls ? at(key,step/steps) : ROLLED),grip,grip], turned = ([x,z,yaw],by) => { const c = Math.cos(by), s = Math.sin(by); return [x*c+z*s,z*c-x*s,yaw+by]; };

// Pelvis, drop, ahead, sway and tilt of the stance: what they are on average, but for the drop, of which all counts.
const HIPS_OF = Object.fromEntries([1,3,4,5,7].map(i=>[i,i===3 ? 0 : Array.from({ length:STANCE.steps },(_,n)=>rowOf(STANCE,n)[i]).reduce((a,b)=>a+b)/STANCE.steps]));
// The upper half of how tight a hand is makes a fist of it (FIST in character/human-model.js), and below that the fingers only curl.
const closed = (grip = 1) => [grip,1,-ease(2*grip-1)];
// For acts.js: the hips and the trunk, both arms, and the feet if they are to stand somewhere.
export const playOf = (now,steps,yaw = 0,pitch = 0) => ({ busy:0.75,lean:now[2],yaw,pitch,turn:now[0],roll:now[6],...(steps && { steps:{ on:1,sway:now[5],ahead:now[4],drop:Math.max(0,now[3]),pelvis:now[1],tilt:now[7],...steps } }),left:[...now.slice(8,12),0,now[16] ?? 0,0,...closed(now[18])],right:[...now.slice(12,16),0,now[17] ?? 0,0,...closed(now[19])] });
// Somebody at the edge of the ring who is glad: one fist in the air, or both.
export function cheerOf(nth,t) {
  const now = rowOf(FISTS,(FISTS.steps-1)*(0.5+0.5*Math.sin(t*7+nth*2))); now[0] += 0.12*Math.sin(t*5+nth); now[6] += 0.05*Math.sin(t*4+nth); if (nth%2) now.splice(12,4,...HAND.cheer.slice(12));
  return playOf(now,null,0,0.05);
}

// A moment on the way down or up: how the hips lie and where they are, the trunk and the arms, and the feet as seen from the hips.
const HIPS = 0.984, foot = (at,side,p) => ['x','z','yaw','lift','toes'].map(key=>at(`${side} ${key}`,p));
function floorOf({ at,steps },step) {
  const p = clamp(step,0,steps-1)/steps, of = key => at(key,p); return { row:KEYS.map(key=>/^(turn|lean|roll|left|right)/.test(key) ? of(key) : 0).concat(hands(0.12,0.12,0.25)),turn:new THREE.Quaternion(of('qx'),of('qy'),of('qz'),of('qw')).normalize(),hips:new THREE.Vector3(of('x'),of('y'),of('z')),left:foot(at,'left',p),right:foot(at,'right',p) };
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

export function createBoxer(person,colour,gloves = true,own = null) {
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
  let seconds = 9*Math.random(), breaths = seconds, now = stand(), does = 'stance', was = now.map(()=>0), age = 9, into = 0.2, fallen = 0, laid = 0, up = 0, from = 0, floor = null, cheer = false, stood = false, near = null, lower = null, tall = null;
  const jerk = Object.fromEntries(Object.keys(JERK).map(key=>[key,{ at:0,goes:0 }]));
  // A shove counts straight away, but the body travels after the punch has met it.
  let pushX = 0, pushZ = 0, recoil = 0, pace = [0,0];
  // `blow`: how hard, 0 to 1, from which side, and whether it went to the belly, came from below, or ended in the gloves.
  function pushed(who,{ much = 0,side = 0,low = false,rises = false,gloves = false } = {}) {
    const kick = (key,by) => { jerk[key].goes += by*much*JERK[key]*STIFF*Math.E; };
    if (gloves) { kick('arms',1); kick('lean',0.5); }
    else if (low) { kick('lean',-1.6); kick('roll',-0.5*side); kick('nod',-0.4); kick('arms',-0.5); }
    else { kick('nod',rises ? 1.7 : 0.75); kick('look',rises ? 0.2*side : side); kick('turn',rises ? 0.2*side : side); kick('roll',rises ? 0 : -side); kick('lean',rises ? 1.5 : 0.8); kick('arms',-0.6); }
    pushX = root.position.x-who.x; pushZ = root.position.z-who.z; recoil = 1;
  }
  // Whoever is shoved away in the moment his own punch lands: the fist arrives first, and then he goes.
  function shoved(who) { pushX = root.position.x-who.x; pushZ = root.position.z-who.z; recoil = 0.999; }
  // At full extension fit the recorded arm to the other boxer's actual pose.
  // The elbow bends in one plane. Keep both bone lengths and a little bend.
  const target = new THREE.Vector3(), direction = new THREE.Vector3(), rotation = new THREE.Quaternion(), identity = new THREE.Quaternion();
  let extension = 0, reached = 0, elapsed = 0;
  // The palm of a straight punch looks at the floor when it lands. A hook to the ribs keeps the thumb up, and where the turn is recorded it stays.
  const back = new THREE.Vector3(), whole = new THREE.Quaternion(), level = new THREE.Quaternion(), axis = new THREE.Vector3(), basis = new THREE.Matrix4(), ahead = new THREE.Vector3(), across = new THREE.Vector3();
  function roll(hand,part) {
    const wrist = anchors[hand+'Hand'].parent, side = hand==='left' ? -1 : 1; wrist.updateWorldMatrix(true,false); wrist.getWorldQuaternion(whole).invert(); back.set(0,1,0).applyQuaternion(whole);
    const more = clamp(Math.atan2(-back.z,side*back.x),-0.4,1.25); wrist.rotation.y += side*more*part;
  }
  // Whoever is on the floor puts his palms down on it.
  function lean(hand) {
    const wrist = anchors[hand+'Hand'].parent, elbow = wrist.parent, side = hand==='left' ? -1 : 1; elbow.updateWorldMatrix(true,true); wrist.getWorldPosition(target); root.parent.worldToLocal(target); const part = fallen>0.05 ? 1-ease((target.y-0.1)/0.16) : 0; if (part<=0) return;
    elbow.getWorldPosition(ahead); root.parent.worldToLocal(ahead); ahead.subVectors(target,ahead).setY(0); if (ahead.lengthSq()<0.004) return; ahead.normalize(); axis.set(0,side,0); across.crossVectors(axis,ahead.negate());
    level.setFromRotationMatrix(basis.makeBasis(axis,ahead,across)); root.parent.getWorldQuaternion(whole); level.premultiply(whole); elbow.getWorldQuaternion(whole).invert(); wrist.quaternion.slerp(level.premultiply(whole),0.85*part);
  }
  function aimAt(who,other,opponent) {
    for (const hand of ['left','right']) lean(hand);
    // How far away his face and his belly really are: he leans forward, and so they are nearer than his feet.
    other.person.anchors.head.getWorldPosition(target); root.parent.worldToLocal(target); near = Math.hypot(target.x-who.x,target.z-who.z)-FACE; tall = target.y-0.055;
    other.person.anchors.chest.localToWorld(target.set(0,-0.12,-0.14)); root.parent.worldToLocal(target); lower = Math.hypot(target.x-who.x,target.z-who.z);
    if (who.does!=='punch' || !who.move.hurts || !extension || other.fallen>0.1 || opponent.does==='dodge') return;
    const { hand,low } = who.move, wrist = anchors[hand+'Hand'].parent, elbow = wrist.parent, arm = elbow.parent;
    const body = other.person.anchors;
    if (opponent.guard && !!opponent.low===!!low) body[hand==='left' ? 'rightHand' : 'leftHand'].localToWorld(target.set(0,-0.08,0));
    else if (low) body.chest.localToWorld(target.set(0,-0.12,-0.14));
    else body.head.localToWorld(target.set(0,-0.055,-FACE));
    arm.parent.worldToLocal(target).sub(arm.position);
    // A miss from too far away (`short`) has to stop before him, and not touch him for nothing.
    const away = who.landed ? who.short : Math.hypot(opponent.x-who.x,opponent.z-who.z)-who.move.reach-(who.long ?? 0), over = Math.max(0,away);
    if (over>0) target.setLength(Math.max(0.2,target.length()-over-(who.landed ? 0.07 : 0)));
    const a = -elbow.position.y, b = -wrist.position.y+(gloves ? GLOVE : KNUCKLES);
    const bend = clamp(Math.acos(clamp((target.lengthSq()-a*a-b*b)/(2*a*b),-1,1)),0.12,1.7);
    direction.set(0,-a-b*Math.cos(bend),-b*Math.sin(bend)).applyQuaternion(arm.quaternion);
    rotation.setFromUnitVectors(direction.normalize(),target.normalize());
    // A sidestep can take the target well outside this swing, and then the arm does not follow it. Within reach it goes all the way.
    const most = 0.7+0.55*clamp((0.3-away)/0.2,0,1);
    const part = extension*Math.min(1,most/Math.max(0.001,2*Math.acos(clamp(rotation.w,0,1))));
    elbow.rotation.x += (bend-elbow.rotation.x)*part;
    rotation.slerp(identity,1-part); arm.quaternion.premultiply(rotation);
    if (!BOX[clipOf(who)].rolls && who.name!=='rib') roll(hand,extension);
  }
  // The foot that is further from where it belongs makes a step, never both at once.
  function tread(who,delta,ahead = 0) {
    // A foot in the air aims ahead of him by his pace. The rules change that from one frame to the next, and the foot must not leap after it.
    const soon = 1-Math.exp(-14*delta); pace = [pace[0]+((who.vx ?? 0)-pace[0])*soon,pace[1]+((who.vz ?? 0)-pace[1])*soon];
    const at = side => { const [x,z,yaw] = turned(HOME[side],who.yaw), c = Math.cos(who.yaw), s = Math.sin(who.yaw), [vx,vz] = pace; return [who.x+x+0.1*(c*vx-s*vz),who.z+z-0.1*(s*vx+c*vz),yaw]; };
    if (!stood) { for (const side in HOME) feet[side] = { at:at(side),t:1 }; stood = true; }
    const far = side => { const [x,z,yaw] = at(side), f = feet[side].at; return Math.hypot(x-f[0],z-f[1])+0.25*Math.abs(wrap(yaw-f[2])); }, out = {};
    if (feet.left.t===1 && feet.right.t===1) { const side = far('left')>far('right') ? 'left' : 'right'; if (far(side)>0.075) Object.assign(feet[side],{ from:[...feet[side].at],t:0 }); }
    // Tired feet are lifted late and hardly at all. Whoever punches pushes his hips `ahead` and drags the rear foot after them: left behind, it would split his legs and pull him down.
    const punches = who.does==='punch', most = punches ? 0.5 : 0.55, hipX = who.x-(punches ? ahead*Math.sin(who.yaw) : 0), hipZ = who.z-(punches ? ahead*Math.cos(who.yaw) : 0);
    for (const side in HOME) {
      const f = feet[side]; let lift = 0;
      if (f.t<1) { f.t = Math.min(1,f.t+delta/(who.does==='dodge' || who.does==='punch' ? 0.12 : 0.17+0.09*(who.worn ?? 0))); const to = at(side), k = ease(f.t); f.at = [f.from[0]+(to[0]-f.from[0])*k,f.from[1]+(to[1]-f.from[1])*k,f.from[2]+wrap(to[2]-f.from[2])*k]; lift = (0.045-0.028*(who.worn ?? 0))*Math.sin(Math.PI*f.t); }
      const dx = f.at[0]-hipX, dz = f.at[1]-hipZ, cut = Math.min(1,most/Math.max(0.01,Math.hypot(dx,dz))); if (cut<1) f.at = [hipX+dx*cut,hipZ+dz*cut,f.at[2]];
      const [x,z] = turned([f.at[0]-who.x,f.at[1]-who.z,0],-who.yaw); out[side] = [x,z,clamp(wrap(f.at[2]-who.yaw),-1,1),lift];
    }
    return out;
  }
  const clipOf = who => who.name==='hook' || who.name==='fake' ? who.swings ? 'swing' : 'heavy' : who.name;
  // How he waits: the way that is his own (STANDS), or that of the boxer in the recording, who kept his gloves lower than one sees well from behind.
  function stand(far = 9) {
    const grip = 0.85+0.07*Math.sin(2.3*seconds), his = STANDS[own], row = rowOf(STANCE,30*seconds,grip), bounce = [...row]; row[8] += 0.3; row[12] += 0.34; row[11] += 0.1; row[15] += 0.12; if (!his) return row;
    // Most of these people did not box when they were recorded. Trunk and arms are theirs, and the hips of the boxer carry them (`bounce`: how much of him there is).
    // From `near` on, arms that reach out would go through the other one, and so he takes them in. Within reach nobody goes on leaning back either: a face so far behind the feet is one that no fist gets to.
    const close = his.near ? ease((his.near-far)/0.3) : 0, up = his.at('lean',0)>0 ? ease((1.5-far)/0.25) : 0;
    return rowOf(his,(his.pace ?? 15)*seconds,grip).map((v,i)=>i in HIPS_OF ? v+(his.bounce ?? 0)*(bounce[i]-HIPS_OF[i]) : i>7 ? v+(row[i]-v)*close : i===2 ? v+(row[i]-0.12-v)*up : v);
  }
  const sink = (row,worn,much = 1) => row.map((v,i)=>i<16 ? v+(HAND.tired[i]-v)*ease(worn)*much*(i<8 ? SINKS.body : SINKS.arms) : v);
  // What he does now, under a name that changes when something else begins, and the row of numbers for it.
  function aim(who) {
    extension = 0;
    const { does,t } = who, worn = who.worn ?? 0, stance = sink(stand(who.does==='punch' ? 9 : who.far),worn);
    if (cheer) return ['won',rowOf(FISTS,(FISTS.steps-1)*(0.5-0.5*Math.cos(8*Math.max(0,age-0.2))))];
    if (does==='down' || does==='rising') return ['stance',stance]; if (does==='hurt') return who.belly ? ['belly',HAND.belly] : who.much>0.6 ? ['open',HAND.open] : who.much>0.5 ? ['broken',HAND.broken] : ['hurt',stance];
    if (does==='punch') {
      const clip = BOX[clipOf(who)]; if (who.name==='fake') return t>=who.wind ? ['stance',stance] : ['fake',rowOf(clip,1+(clip.go-1)*ease(t/who.wind))];
      const now = rowOf(clip,stepOf(clip,who),0.88), left = who.move.hand==='left', { wind,move } = who, contact = contactAt(who);
      const there = t<contact ? ease(1+(t-contact)/move.hit) : 1-ease((t-wind-move.hit)/(0.7*move.back));
      extension = t<contact ? there : 1-ease((t-contact)/0.12);
      now[GRIP[who.move.hand]] = t<contact ? 0.85+0.15*ease(t/wind) : 1-0.2*ease((t-contact)/0.25);
      // The boxer in the recording hit the air. Here the fist has to arrive where the other one's face is.
      if (there>0) {
        const high = clamp((move.low ? 0.72*(who.high ?? 1.5) : tall ?? who.high ?? 1.5)/size-clip.fist[1],-0.3,0.5);
        // An arm that points up or down is shorter ahead, and the hips make up for it. The right shoulder also stands further back than the left.
        const lost = move.low || move.rises ? 0 : 0.6-Math.sqrt(0.36-Math.min(0.3,high*high))+(left ? 0 : 0.08);
        // From below the hips have to go further in. For the face that would only make a deep lunge, and the fist would end lower.
        const reach = clamp((who.far ?? 1)/size-(gloves ? GLOVE : KNUCKLES)-clip.fist[2]+lost,-0.26,move.low || move.rises ? 0.38 : 0.3);
        now[4] += there*reach; now[5] -= there*0.8*clip.fist[0]; now[left ? 8 : 12] += there*high/0.55;
        // Whoever hits up at a taller one comes out of his crouch for it.
        if (high>0 && !move.low) { now[3] = Math.max(0,now[3]-there*high); now[2] -= there*0.5*high; }
      }
      return [`punch ${who.name} ${who.chain}`,now];
    }
    if (does==='dodge') { const clip = who.dx>0 ? BOX.slipRight : BOX.slipLeft, { hit,steps } = clip, now = who.dz<0 && !who.dx ? stance : rowOf(clip,t<0.17 ? 1+(hit-1)*ease(t/0.17) : Math.min(steps-2,hit+(steps-2-hit)*(t-0.17)/0.25)); if (who.dz<0 && !who.dx) now[2] += 0.42*Math.sin(Math.PI*Math.min(1,t/0.4)); return ['slip',now]; }
    if (who.spent>0) return ['tired',HAND.tired.map((v,i)=>i===2 ? v+0.05*Math.sin(9*seconds) : v)]; if (who.guard) { const row = who.low ? HAND.low : rowOf(GUARD,20*seconds,0.96); 
      // He crouched behind his gloves. Whoever stands upright has to hold them higher, and closer together.
      if (!who.low) { row[8] += 0.46; row[12] += 0.46; row[10] -= 0.38; row[14] -= 0.5; row[9] += 0.12; row[13] += 0.3; row[TURN.left] -= 0.45; row[TURN.right] -= 0.5; }
      return [who.low ? 'low' : 'block',sink(row,worn,SINKS.guard).map((v,i)=>i<8 ? 0.5*(v+stance[i]) : v)]; } return ['stance',stance];
  }
  // `far` in `who` is how far away the other one stands, and `high` where his face is.
  function update(who,delta) {
    // Missing adds recovery time in the rules. Never play the swing backwards
    // or let the hand follow the opponent across the ring after a shove.
    if (who.does==='punch') {
      const far = (who.move.low ? lower : near) ?? (who.far ?? 1)-FACE; who = { ...who,far };
      if (!who.landed) { elapsed = who.t; reached = far; }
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
    // Whoever moves about bounces more, and whoever is tired less.
    const worn = cheer ? 0 : who.worn ?? 0; breaths += delta; seconds += delta*(cheer ? 1 : 1-0.35*worn+0.25*Math.min(1,Math.hypot(who.vx ?? 0,who.vz ?? 0))); const [name,to] = aim(who);
    // The next thing begins where the last one left him, and what is left of that fades out.
    if (name!==does) { was = now.map((v,i)=>v-to[i]); age = 0; does = name; into = INTO[name.split(' ')[0]]; } age += delta; const rest = 1-ease(age/into); now = to.map((v,i)=>v+was[i]*rest);
    let row = [...now];
    for (const [key,one] of Object.entries(jerk)) { const n = Math.ceil(delta*240); for (let i=0;i<n;i++) { one.goes += (-STIFF*STIFF*one.at-1.7*STIFF*one.goes)*delta/n; one.at += one.goes*delta/n; } one.at = clamp(one.at,-1.6*JERK[key],1.6*JERK[key]); }
    row[0] += jerk.turn.at; row[2] += jerk.lean.at; row[6] += jerk.roll.at; for (const at of Object.values(ARM)) { row[at] += 0.5*jerk.arms.at; row[at+3] += jerk.arms.at; } if (gloves) row[GRIP.left] = row[GRIP.right] = 1;
    if (cheer) row[3] += 0.03+0.03*Math.sin(9*seconds);
    // On the floor the recording has the whole body, and the rules only say how far up he is. The first half of the way up is his to earn, the rest goes by itself.
    if (who.does==='down') { if (who.t<=delta+0.02) up = 0; up += (0.55*clamp(who.rise,0,1)-up)*Math.min(1,6*delta); from = up; floor = floorAt(who.t,up); } else if (who.does==='rising') { up = from+(1-from)*clamp(who.t/RISING,0,1); floor = floorAt(9,up); }
    const lain = who.does==='down' || who.does==='rising'; laid = clamp(laid+delta*(lain ? 8 : -4),0,1); const k = ease(laid), steps = tread(who,delta,row[4]*size);
    root.position.set(who.x,0,who.z); root.rotation.set(0,who.yaw,0); fallen = 0;
    if (k>0 && floor) {
      row = row.map((v,i)=>v+(floor.row[i]-v)*k); for (const side in steps) steps[side] = [0,1,2,3,4].map(i=>{ const v = steps[side][i] ?? -3*steps[side][3]; return v+(floor[side][i]-v)*k; });
      const high = HIPS-Math.max(0,row[3]), turn = new THREE.Quaternion().slerp(floor.turn,k), hips = new THREE.Vector3(0,HIPS,0).lerp(floor.hips,k), base = new THREE.Vector3(0,HIPS,0).applyQuaternion(turn); fallen = clamp(1.25*(1-hips.y/high),0,1);
      root.quaternion.multiply(turn); hips.sub(base).multiplyScalar(size).applyAxisAngle(root.up,who.yaw); root.position.add(hips);
    }
    person.pose({ seconds,speed:0,act:{ fight:playOf(row,steps,jerk.look.at,jerk.nod.at) },focus:fallen>0.5 ? 0 : 0.8,smile:cheer ? 0.9 : who.does==='hurt' ? -0.6 : 0,jaw:who.does==='hurt' || who.spent>0 ? 0.35 : 0.32*ease(1.4*worn-0.4)*(0.6+0.4*Math.sin(5.5*breaths)),moisture:Math.min(1,0.2+0.6*worn+0.1*(who.downs ?? 0)+(1-who.breath)*0.3),heading:who.yaw });
  }
  return { person,size,update,wear,pushed,shoved,aimAt,cheer:on=>{ cheer = on; },again() { elapsed = reached = recoil = 0; pace = [0,0]; near = lower = tall = null; for (const one of Object.values(jerk)) one.at = one.goes = 0; stood = cheer = false; laid = up = from = 0; floor = null; now = stand(); does = 'stance'; age = 9; },get fallen() { return fallen; } };
}
