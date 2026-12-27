// The two torches from the bazaar (world/electrics.js). L switches the chrome one on and off, and whoever has the other one, or no batteries left, holds L down and squeezes. It is in his right hand, and its light goes where one looks.
// The light is a real one with a shadow, and stands in the scene from the start: another light means that everything has to be compiled anew. While nothing shines it costs nothing.
import * as THREE from 'three';
import { Stock } from './world/stock.js';
import { LONG, alone, electricMaterials, glare } from './world/electrics.js';
import { TALKS } from './world/bazaar-talk.js';
import { CELLS, DYNAMO, TORCH, bought } from './world/stall-goods.js';
import { WARES, boughtAs, fromKiosk } from './world/kiosk-goods.js';
import { torchLight } from './world/fall.js';
import { createEyes } from './world/eyes.js';

const SAVED = 'raion-torch-v1', DURACELL = WARES.find(w=>w.id==='duracell');
// How far they reach and how wide, the colour of full batteries and of empty ones, and how strong they are out in the yard, at home, where a wall is near, and in the face of who sells them.
const KINDS = { elec_torch:{ much:95,far:44,angle:0.27 },elec_dynamo:{ much:30,far:22,angle:0.42 } }, FULL = new THREE.Color('#ffe9c4'), EMPTY = new THREE.Color('#ff8a2c'), INDOORS = 0.4, COUNTER = 0.23, BRIGHT = 14;
const RISE = 0.35, SQUEEZE = 0.36, MIDDLE = 0.062, NEAR = 0.17;

// The seconds of light in every packet he has, in the order in which they go into the torch: those that came with it, the cheap ones, and the good ones last.
export const packets = has => has(bought(TORCH)) ? [TORCH.burns,...boughtAs(CELLS).filter(has).map(()=>CELLS.burns),...(has('kiosk_duracell') ? [DURACELL.burns] : [])] : [];
// What is in the torch after `spent` seconds of light: which packet, and how much of it is left, from 1 to 0. Nothing once all are empty.
export function inside(list,spent) { for (const [nth,long] of list.entries()) { if (spent<long) return { nth,left:1-spent/long }; spent -= long; } return null; }
// How strong and how yellow that is: for half of its life as new, and then less and less.
export const glow = left => { const worn = Math.max(0,1-left/0.5); return { much:1-0.8*worn**1.6,yellow:worn**1.3 }; };
// The light of the one that is squeezed `t` seconds after the last time: it whirrs on for a moment.
export const whirring = t => Math.exp(-Math.max(0,t-0.12)/0.3);

// How many metres the light goes from a point until it meets something that stands there, up to `far`: everything is a circle or a box, seen from above.
export function reach({ x,z },[dx,dz],solids,far = 12) {
  let near = far; for (const s of solids) {
    const a = s.x-x, b = s.z-z, along = a*dx+b*dz; if (s.r!==undefined) { const aside = Math.abs(a*dz-b*dx); if (along>0 && aside<s.r) near = Math.min(near,along-Math.sqrt(s.r**2-aside**2)); continue; }
    const c = Math.cos(s.turn ?? 0), n = Math.sin(s.turn ?? 0), from = [-(a*c-b*n),-(a*n+b*c)], to = [dx*c-dz*n,dx*n+dz*c]; let t0 = 0, t1 = near; [s.w/2,s.d/2].forEach((half,i)=>{ if (Math.abs(to[i])<1e-6) { if (Math.abs(from[i])>half) t1 = -1; return; } const p = (-half-from[i])/to[i], q = (half-from[i])/to[i]; t0 = Math.max(t0,Math.min(p,q)); t1 = Math.min(t1,Math.max(p,q)); }); if (t0>0 && t0<t1) near = t0;
  } return Math.max(0,near);
}

export function createTorch(game,kiosks) {
  const { scene,camera,sound,store,hero,story,walker } = game, has = id => story.has(id), any = () => has(bought(TORCH)) || has(bought(DYNAMO));
  const light = new THREE.SpotLight('#ffe9c4',0,44,0.27,1,0.9); light.name = 'torch'; light.castShadow = true; light.shadow.mapSize.set(1024,1024); light.shadow.camera.near = NEAR; light.shadow.bias = game.renderer.capabilities.reversedDepthBuffer ? 0.0003 : -0.0003; light.shadow.normalBias = 0.02; light.shadow.autoUpdate = false; scene.add(light,light.target);
  const eyes = createEyes(scene), haze = mist(); scene.add(haze);
  let spent = Math.max(0,Number(store.get(SAVED)) || 0), on = false, down = false, free = false, up = 0, lend = null, since = 9, beat = 0, lastPack = null, kept = 0, shown = null, model = null, demo = 0, dazzled = 0, used = 1, looked = 0;
  const hand = new THREE.Vector3(), way = new THREE.Vector3(0,0,-1), point = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), ray = new THREE.Vector3(), turned = new THREE.Matrix4(), LEVEL = new THREE.Vector3(0,1,0);
  const pack = () => inside(packets(has),spent), kind = () => pack() ? 'elec_torch' : has(bought(DYNAMO)) ? 'elec_dynamo' : null;
  const save = () => store.set(SAVED,String(Math.round(spent)));
  function put(id) {
    if (shown===id) return; model?.removeFromParent(); shown = id; if (!id) { model = null; return; } put.made ??= {}; model = put.made[id];
    if (!model) {
      // Along +z, with the middle of the fist at 0.
      const body = alone(id,Stock,put.materials ??= electricMaterials(),{},undefined,undefined,0.7), glass = glare(id==='elec_torch' ? 0.025 : 0.019); model = put.made[id] = new THREE.Group(); if (id==='elec_torch') { body.rotation.x = Math.PI/2; body.position.z = -MIDDLE; } else { body.rotation.y = -Math.PI/2; body.position.y = -0.02; }
      glass.position.z = id==='elec_torch' ? LONG-MIDDLE-0.002 : 0.061; model.add(body,glass); model.userData.glass = glass; model.name = id;
    } scene.add(model);
  }
  function press() {
    if (!any()) return; if (!free) return game.depot && game.stairs?.room==='depot' ? game.cheer('Aici nu: vede paznicu’!',true) : undefined;
    if (kind()==='elec_dynamo') { if (has(bought(TORCH)) && !press.told) { press.told = true; game.cheer('S-au dus bateriile!',true); } down = true; on = false; return; }
    if (!kind()) return game.cheer('S-au dus bateriile!',true);
    const { nth } = pack(); on = !on; sound.click(on); if (on && lastPack!==null && nth>lastPack) sound.clack(0.4); if (on) lastPack = nth; else save(); down = false;
  }
  // What it shines on, from the hand towards the middle of the picture, and never back through whoever holds it.
  function aim(delta) {
    camera.getWorldDirection(ray); const floor = hero.root.position.y, drop = ray.y<-0.02 ? (camera.position.y-floor)/-ray.y : 1e3; point.copy(camera.position).addScaledVector(ray,Math.max(2.2+a.subVectors(hero.root.position,camera.position).setY(0).length(),Math.min(game.home ? 6 : 16,drop)));
    // Far away it goes a little over the ground, or most of it would lie before his feet.
    point.y = Math.max(point.y,floor+0.7*Math.min(1,Math.max(0,(Math.hypot(point.x-hand.x,point.z-hand.z)-3)/6)));
    b.subVectors(point,hand); const yaw = Math.atan2(-b.x,-b.z), off = Math.atan2(Math.sin(yaw-walker.heading),Math.cos(yaw-walker.heading)), kept = walker.heading+Math.max(-1.15,Math.min(1.15,off)), flat = Math.hypot(b.x,b.z), steep = Math.atan2(b.y,flat); a.set(-Math.sin(kept)*Math.cos(steep),Math.sin(steep),-Math.cos(kept)*Math.cos(steep));
    way.lerp(a,1-Math.exp(-delta*14)).normalize();
  }
  function shine(much,tone,{ far,angle },from,to,shadow) { light.position.copy(from); light.target.position.copy(from).add(to); light.target.updateMatrixWorld(); light.updateMatrixWorld(); light.intensity = much; light.color.copy(tone); light.distance = far; light.angle = angle; light.shadow.intensity = shadow ? 1 : 0; light.shadow.autoUpdate = shadow; }
  // The one that he sells shines in his face as soon as one looks at it.
  function counter(delta) {
    const { chosen } = kiosks, lamp = chosen?.goods===TORCH.goods && kiosks.stall?.wares.lamps?.[chosen.id], all = kiosks.stall?.wares.lamps; demo = lamp ? demo+delta : 0; if (all) for (const [id,l] of Object.entries(all)) l.shine(lamp===l && demo>0.35 ? id==='elec_dynamo' ? pulse(demo) : 1 : 0);
    if (!lamp) return false; const { stall } = kiosks; if (demo>0.35 && demo-delta<=0.35) chosen.id==='elec_dynamo' ? sound.whirr(0.5,0) : sound.click(true); if (chosen.id==='elec_dynamo' && demo>0.35 && Math.floor(demo/SQUEEZE)!==Math.floor((demo-delta)/SQUEEZE)) sound.whirr(0.3,0);
    // Once he has said what he thinks of it one holds it lower.
    if (demo>0.9 && !dazzled && game.praise(TORCH.goods)) dazzled = 0.01; if (dazzled || story.heard('bazaar-batteries','tries')) dazzled = Math.min(1,dazzled+delta/1.2);
    a.set(...fromKiosk(stall,lamp.from)); const [x,y,z] = lamp.to; b.set(...fromKiosk(stall,[x,y-0.45*dazzled,z])).sub(a).normalize(); const k = KINDS[chosen.id]; shine(demo>0.35 ? k.much*COUNTER*(chosen.id==='elec_dynamo' ? 1.6*pulse(demo) : 1) : 0,FULL,k,a,b,false); return true;
  }
  const pulse = t => 0.55+0.45*Math.abs(Math.sin(Math.PI*t/SQUEEZE));
  // Sandu does not want it to be seen that they sit in the dark.
  function lights(one) { a.set(one.at.x,(one.at.height ?? 0)+1.3,one.at.z).sub(hand); const far = a.length(); return far<11 && a.divideScalar(far).dot(way)>0.95; }

  return {
    // Somebody else's lamp may shine in place of his (../hold-lamp.js): `from` and `to`, how strong, how far and how wide.
    get lend() { return lend; },set lend(v) { lend = v; },press,release() { down = false; },rest() { down = false; },
    // What his arm does for it, and what it is doing: for the poses of the hero, for the hints and for checks.
    get act() { return up<=0 ? undefined : up<1 ? { from:'stand',to:'torch',t:up } : 'torch'; },get held() { return up>0; },get has() { return any(); },get squeezed() { return kind()==='elec_dynamo'; },get much() { return light.intensity; },get left() { return pack(); },get spent() { return spent; },set spent(v) { spent = v; },light,eyes,
    // `can` says whether his hands and the place allow it, `dark` whether the quarter is without light, and `outside` whether one is under the sky.
    step(delta,{ can,dark,outside,night,rain }) {
      // Every material asks for the picture of its shadow, lit or not, and without one the graphics card draws nothing at all. So it is made once before it is needed.
      if (!light.shadow.map) light.shadow.needsUpdate = game.renderer.shadowMap.needsUpdate = true;
      free = can; if (!has(bought(TORCH)) && spent) { spent = 0; save(); } if (!can || !any()) { on = down = false; }
      const demoing = counter(delta), id = kind(), dynamo = id==='elec_dynamo', works = on || down; if (on && dynamo) on = false;
      since = down && dynamo ? 0 : since+delta; if (down && dynamo) { const was = beat; beat += delta; if (!was || Math.floor(was/SQUEEZE)!==Math.floor(beat/SQUEEZE)) sound.whirr(0.32,0); } else beat = 0;
      up = Math.max(0,Math.min(1,up+(can && (works || since<0.9 && up>0) ? delta : -delta)/RISE)); put(up>0.25 ? id ?? shown : null);
      if (model) {
        hero.anchors.rightHand.updateWorldMatrix(true,false); hand.set(-0.045,-0.085,0).applyMatrix4(hero.anchors.rightHand.matrixWorld); aim(delta); a.crossVectors(LEVEL,way).normalize(); b.crossVectors(way,a); model.matrixAutoUpdate = false; model.matrix.makeBasis(a,b,way).setPosition(hand); model.visible = hero.root.visible; if (dynamo) model.matrix.multiply(turned.makeRotationZ(-0.5));
      }
      let much = 0, yellow = 0; if (on && up>0.6) {
        const now = pack(); spent += delta; if ((kept += delta)>5) { kept = 0; save(); } const { left } = now, g = glow(left); much = g.much*(left<0.05 && Math.sin(flow(spent)*23)+Math.sin(flow(spent)*7.1)>0.9 ? 0.25 : 1); yellow = g.yellow;
        if (pack()?.nth!==now.nth) { on = false; save(); sound.click(false); game.cheer(pack() ? 'S-au dus bateriile!' : 'Nu mai ai baterii!',true); }
      } else if (dynamo && up>0.6) { much = down ? pulse(beat) : whirring(since); yellow = 0.35; if (much<0.02) much = 0; }
      if (lend) { a.set(...lend.from); b.set(...lend.to).sub(a).normalize(); shine(lend.much,FULL,lend,a,b,lend.much>0); } if (demoing || lend) { haze.visible = false; torchLight.value.set(0,-1e3,0,0); eyes.step(delta,null); return; }
      if (model) model.userData.glass.visible = much>0.02; const k = KINDS[id ?? 'elec_dynamo'];
      // Near a wall or a trunk the eyes get used to it, or there would only be a white spot.
      if (much && (looked -= delta)<0) { looked = 0.08; const flat = Math.hypot(way.x,way.z) || 1, d = Math.max(0.35,reach(hand,[way.x/flat,way.z/flat],game.solids)); reach.last = Math.min(1,BRIGHT*d**0.9*Math.min(1,0.25+d/4)/k.much); } used += ((reach.last ?? 1)-used)*(1-Math.exp(-delta*6));
      shine(k.much*much*used*(outside ? 1 : INDOORS),tone.lerpColors(FULL,EMPTY,yellow),k,hand,way,much>0 && !game.place.there); haze.visible = much>0.02 && outside && night>0.3;
      if (haze.visible) { haze.position.copy(hand).addScaledVector(way,0.13); haze.quaternion.setFromUnitVectors(FORTH,way); haze.scale.set(Math.tan(k.angle)*8,Math.tan(k.angle)*8,8); haze.material.uniforms.much.value = (0.03+0.07*rain)*used*much*night*(dynamo ? 0.6 : 1); haze.material.uniforms.tone.value.copy(tone); }
      torchLight.value.set(hand.x,hand.y,hand.z,outside ? much*night*(dynamo ? 0.6 : 1) : 0); torchLight.way.set(way.x,way.y,way.z,Math.cos(k.angle)); torchLight.tone.copy(tone);
      eyes.step(delta,much>0.15 && outside && night>0.6 && !game.place.there ? { from:hand,way,wide:Math.cos(k.angle*0.9),walker } : null);
      if (dark && much>0.3) { const one = [...game.people.all.values()].find(o=>o.here && o.person.name==='Sandu' && lights(o)); if (one) game.once(one,TALKS.batteries.lit); }
    }
  };
}
const flow = t => t%97, tone = new THREE.Color(), FORTH = new THREE.Vector3(0,0,1);

// The air in the beam: a cone that is brighter near the glass, and more so in the rain.
function mist() {
  const g = new THREE.CylinderGeometry(1,0.012,1,40,1,true).rotateX(Math.PI/2).translate(0,0,0.5);
  const m = new THREE.Mesh(g,new THREE.ShaderMaterial({ transparent:true,depthWrite:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,uniforms:{ much:{ value:0 },tone:{ value:new THREE.Color() } },
    vertexShader:'varying float vFar; varying vec3 vAt,vSide; void main() { vFar = position.z; vec4 p = modelViewMatrix*vec4(position,1.0); vAt = p.xyz; vSide = normalize(normalMatrix*vec3(position.xy,0.0)); gl_Position = projectionMatrix*p; }',
    fragmentShader:'uniform float much; uniform vec3 tone; varying float vFar; varying vec3 vAt,vSide; void main() { float edge = abs(dot(normalize(vAt),normalize(vSide))); gl_FragColor = vec4(tone*much*smoothstep(0.0,0.75,edge)*pow(1.0-vFar,2.2),1.0); }' }));
  m.visible = false; m.frustumCulled = false; m.name = 'haze'; return m;
}
