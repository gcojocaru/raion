// The character on a full MakeHuman body, male or female, driven by the same rig and
// stride as character-model.js and with the same interface.
import * as THREE from 'three';
import data from './human-data.js';
import { unpack, fitBody, bodyFit, partWeights, shapeJoints, shapeBlend, subdivide, normals, neighbours,
  relax, room, triangles, coarseTriangles } from './human-body.js';
import { carriage, disposeModel, elderly, homes } from './posture.js';
import { createTread } from './tread.js';
import { CUTS, sewOutfit, dress, sewSock, spread } from './wardrobe.js';
import { humanHead } from './human-head.js';
import { skinPlaces } from './face-shapes.js';
import { humanHair } from './human-hair.js';
import { growth, hairField } from './runner-grooming.js';
import { makeRig } from './runner-rig.js';
import { sunglasses } from './runner-shades.js';
import { kickParts, shoeParts } from './runner-shoe.js';
import { PAIRS } from './kicks.js';
import { clothMaterial } from './cloth.js';
import { smoothSock, sockKnit, SOCK } from './runner-sock.js';
import { shadeSkin, bodySurfaceMap } from './runner-skin.js';
import { ANKLE, pivotHeight, fitSteps } from './runner-stride.js';
import { blobTex, sharedTex } from './canvas-texture.js';
import { isLong } from './character.js';

// The joints of a flat hand, thumb first: how far each bends, and the thumb also to the side.
export const FLAT = [[[-1,-0.32],[0.3,0.17],[0.18,0.1]],[[-0.31],[-0.19],[-0.13]],[[-0.37],[-0.1],[-0.07]],[[-0.36],[-0.08],[-0.05]],[[-0.43],[-0.14],[-0.1]]];
// And those of a fist, which `flat` asks for with -1. At rest the fingers of the model are spread, and each of them is turned beside the next before it closes. The thumb is solved to lie across the first two.
export const FIST = [[[0.12,-0.18],[-0.21,-0.69],[-0.31,-1.2]],[[1.22],[1.62],[1]],[[1.25],[1.64],[1]],[[1.25],[1.62],[1]],[[1.22],[1.55],[0.95]]];
// Palms that meet on slim shoulders would hang apart on broad ones. For each metre that a shoulder is further out than `SLIM`: the arm, its yaw and spread, the elbow, and three turns of the hand.
const SLIM = 0.167, REACH = [-3.3,3,-4,-1.9,-1.2,1,2.9];
const SHANK = 0.445, ACROSS = new THREE.Vector3(1,0,0), OUT = new THREE.Vector3(0,0,1), shut = new THREE.Quaternion(), bend = new THREE.Quaternion();
let pack;

const vec = p => new THREE.Vector3(...p);
// Right-handed frame with -y along the limb and x across the joint.
function frame(origin,down,across,stretch = 1) {
  const y = down.clone().normalize().negate();
  const z = new THREE.Vector3().crossVectors(across,y).normalize(), x = new THREE.Vector3().crossVectors(y,z);
  return new THREE.Matrix4().makeBasis(x,y.clone().multiplyScalar(1/stretch),z).setPosition(origin);
}

// The reference bodies, smoothed once and shared by every rebuild.
const bodies = {};
export function reference(sex) {
  if (bodies[sex]) return bodies[sex];
  pack ??= unpack(data);
  const { position,joints,size } = fitBody(pack,sex);
  const part = name => pack.quads.slice(4*pack.ranges[name][0],4*(pack.ranges[name][0]+pack.ranges[name][1]));
  const skin = subdivide({ ...pack,position,quads:part('body'),extra:[Float32Array.from(pack.face,v=>v/255),skinPlaces(pack)] });
  skin.normal = normals(skin.position,skin.quads);
  skin.rings = neighbours(skin.position.length/3,skin.quads);
  // How far each point stands out from a wide average around it, in metres.
  const count = skin.position.length/3, bottom = skin.position.reduce((low,v,i)=>i%3===1 ? Math.min(low,v) : low,0);
  const sole = joints['r-ankle'][1]-bottom, wide = relax(skin.position,3,skin.rings,14);
  let relief = new Float32Array(count);
  for (let i=0;i<count;i++) for (let d=0;d<3;d++) {
    relief[i] += skin.normal[3*i+d]*(skin.position[3*i+d]-wide[3*i+d]);
  }
  relief = relax(relief,1,skin.rings,2);
  skin.cavity = relief.map(v=>90*v);
  // The face material reaches down the neck and stops under the collar.
  const parts = partWeights(skin,pack.bones), upper = Uint8Array.from({ length:count },(_,i)=>parts[8*i+7]>0.45 ? 1 : 0);
  skin.headWeight = Float32Array.from({ length:count },(_,i)=>parts[8*i+7]);
  skin.headFaces = (a,b,c,d) => upper[a]+upper[b]+upper[c]+upper[d]>=3;
  const base = { sex,bones:pack.bones,position,size,sole,bareSize:1.76/(1.76/size-ANKLE+sole),skin,part,joints,parts,relief,normal:skin.normal,socks:{} };
  base.blend = shapeBlend(skin.position,base);
  return bodies[sex] = base;
}

// Everything is made on the reference body. setShape then moves it to the chosen proportions,
// which `fit` gives as fractions (bodyFit in human-body.js). It comes in steps, so that pictures can be drawn in between.
export function* buildHuman(L,{ groundShadow = true,footShadows = true } = {}) {
  // Under a hat the hair lies flat, and a headscarf leaves only the front of it to see.
  L = { ...L,cap:L.hat!=='none',hairStyle:L.hat==='headscarf' && L.hairStyle!=='shaved' ? 'slick back' : L.hairStyle };
  const first = L.fit ?? bodyFit(L.build,L.shape);
  const sex = L.body, base = reference(sex), { position,part,skin,joints:J,sole:instep,bareSize } = base;
  // Without shoes the figure stands lower, then grows back to its full height.
  const bare = false, tights = /skirt/.test(L.bottom), long = isLong(L), drop = bare ? ANKLE-instep : 0, size = bare ? bareSize : base.size;
  const root = new THREE.Group(), figure = new THREE.Group();
  root.name = 'runner'; root.scale.setScalar(L.scale);
  root.add(figure); figure.scale.setScalar(size); figure.position.y = -drop*size;
  let hipX = J['r-upper-leg'][0];

  // The packed left side is on -x, as in the rig.
  const arm = side => {
    const s = side<0 ? 'l-' : 'r-', at = vec(J[s+'shoulder']), elbow = vec(J[s+'elbow']), wrist = vec(J[s+'hand']);
    const upper = elbow.clone().sub(at), fore = wrist.clone().sub(elbow);
    return { s,at,elbow,wrist,upper,fore,across:new THREE.Vector3().crossVectors(upper,fore).normalize() };
  };
  const right = arm(1), head = new THREE.Bone();
  const eye = J['r-eye'][1], crown = [0,eye,J.head[2]-0.012];
  const rig = makeRig(figure,{ width:1,shoulderX:J['r-shoulder'][0],spread:0.02,thighs:0 },false,true,{
    lumbar:J['spine-4'],ribs:J['spine-3'],neck:J.neck,collar:J['r-clavicle'],shoulder:J['r-shoulder'],
    upperArm:right.upper.length(),forearm:right.fore.length() });
  head.name = 'head'; rig.neck.add(head);
  head.position.fromArray(crown.map((v,k)=>v-J.neck[k]));

  const bones = [], inverses = [], bound = [];
  function bind(name,bone,matrix) {
    const i = pack.bones.indexOf(name);
    bones[i] = bone; inverses[i] = matrix.clone().invert(); bound[i] = inverses[i].clone();
  }
  const still = p => new THREE.Matrix4().makeTranslation(...p);
  bind('pelvis',rig.pelvis,still([0,0,0])); bind('lumbar',rig.lumbar,still(J['spine-4']));
  bind('ribs',rig.ribs,still(J['spine-3'])); bind('neck',rig.neck,still(J.neck)); bind('head',head,still(crown));
  const lateral = new THREE.Vector3(1,0,0);
  const limbs = [[-1,rig.left],[1,rig.right]].map(([side,chain])=>{
    const a = arm(side), tag = side<0 ? '.L' : '.R', { s } = a;
    bind('clavicle'+tag,chain.clavicle,still(J[s+'clavicle']));
    bind('upper_arm'+tag,chain.arm,frame(a.at,a.upper,a.across));
    bind('forearm'+tag,chain.forearm,frame(a.elbow,a.fore,a.across));
    // Point the fingers down with the thumb leading at -z, then hang each joint from the hand.
    const thumbward = vec(J[s+'finger-2-1']).sub(vec(J[s+'finger-5-1']));
    const reach = vec(J[s+'finger-3-1']).sub(a.wrist);
    const palm = frame(a.wrist,reach,new THREE.Vector3().crossVectors(reach,thumbward).normalize());
    bind('hand'+tag,chain.hand,palm);
    const local = palm.clone().invert(), digits = [];
    for (let f=1;f<=5;f++) {
      let parent = chain.hand, from = new THREE.Vector3();
      for (let k=1;k<=3;k++) {
        const bone = new THREE.Bone(), at = vec(J[s+'finger-'+f+'-'+k]).applyMatrix4(local);
        parent.add(bone); bone.position.copy(at).sub(from);
        bind('finger'+f+'-'+k+tag,bone,palm.clone().multiply(still(at.toArray())));
        digits.push(bone); parent = bone; from = at;
      }
    }
    // How far each part of a finger points away from the middle of the hand. The last one goes on like the one before it.
    const spread = digits.map((_,i)=>{ const { y,z } = digits[i%3===2 ? i : i+1].position; return Math.atan2(z,-y); });
    const joints = ['upper-leg','knee','ankle'].map(j=>vec(J[s+j]));
    const leg = ['thigh','shin','foot'].map((name,k)=>{
      const bone = new THREE.Bone(), from = joints[Math.min(k,1)], to = joints[Math.min(k,1)+1];
      const down = to.clone().sub(from);
      bind(name+tag,bone,frame(joints[k],down,lateral,k<2 ? SHANK/down.length() : 1));
      figure.add(bone);
      return bone;
    });
    // The foot turns with the shoe and starts out flat.
    const down = joints[2].clone().sub(joints[1]), flat = new THREE.Quaternion().setFromRotationMatrix(frame(joints[2],down,lateral));
    const toeJoint = vec(J[s+'toe-2-1']), toes = new THREE.Bone();
    bind('toes'+tag,toes,frame(toeJoint,down,lateral)); figure.add(toes);
    // Hair grows in coordinates that start at the elbow and the knee.
    const [hip,knee,ankle] = joints;
    const fur = [frame(a.elbow,a.upper,a.across),frame(a.elbow,a.fore,a.across),
      frame(knee,knee.clone().sub(hip),lateral),frame(knee,ankle.clone().sub(knee),lateral)].map(m=>m.invert());
    return { side,tag,chain,digits,spread,leg,flat,toes,ball:toeJoint.sub(joints[2]),fur };
  });
  // What hangs around a leg goes along with it, but its hem stays level: it leans instead of turning. Only a thigh that is lifted high, as on
  // a chair, takes the cloth with it. One such bone for each leg, after those of the body.
  for (const limb of limbs) {
    const { tag,leg } = limb, i = pack.bones.length+(tag==='.L' ? 0 : 1), thigh = pack.bones.indexOf('thigh'+tag), s = tag==='.L' ? 'l-' : 'r-';
    const bone = new THREE.Bone(), lean = new THREE.Matrix4(), down = vec(J[s+'knee']).sub(vec(J[s+'upper-leg'])), rest = [down.x/-down.y,down.z/-down.y], top = J[s+'upper-leg'][1];
    bone.matrixAutoUpdate = false; figure.add(bone); bones[i] = bone; inverses[i] = new THREE.Matrix4();
    limb.drape = (hip,knee) => {
      const long = hip.distanceTo(knee), below = (hip.y-knee.y)/long, steep = Math.max(0.4,below), turned = 1-THREE.MathUtils.smoothstep(below,0.45,0.85);
      const x = (knee.x-hip.x)/long/steep-rest[0], z = (knee.z-hip.z)/long/steep-rest[1], deep = 1/steep, from = J[s+'upper-leg'][2]; // a leg at a slant is deeper from front to back
      leg[0].updateMatrix(); bone.matrix.multiplyMatrices(leg[0].matrix,inverses[thigh]);
      lean.set(1,-x,0,hip.x-(tag==='.L' ? -hipX : hipX)+x*top, 0,1,0,hip.y-top, 0,-z,deep,hip.z-deep*from+z*top, 0,0,0,1);
      bone.matrix.elements.forEach((v,k,all)=>{ all[k] = lean.elements[k]+(v-lean.elements[k])*turned; }); bone.matrixWorldNeedsUpdate = true;
    };
  }
  const skeleton = new THREE.Skeleton(bones,inverses);

  function mesh(parent,geometry,material,x = 0,y = 0,z = 0) {
    const obj = new THREE.Mesh(geometry,material);
    obj.position.set(x,y,z); obj.castShadow = obj.receiveShadow = true;
    parent.add(obj); return obj;
  }
  function skinned(name,geometry,material) {
    const obj = new THREE.SkinnedMesh(geometry,material);
    obj.name = name; obj.castShadow = obj.receiveShadow = true;
    obj.boundingSphere = new THREE.Sphere(new THREE.Vector3(0,0.9,0),1.3);
    obj.bind(skeleton,new THREE.Matrix4());
    figure.add(obj); return obj;
  }

  // Keep only the points a set of faces uses. `ids` maps back to the whole body.
  function compact(source,keep) {
    const index = triangles(source.quads,keep), back = new Int32Array(source.position.length/3).fill(-1), ids = [];
    for (let k=0;k<index.length;k++) {
      if (back[index[k]]<0) { back[index[k]] = ids.length; ids.push(index[k]); }
      index[k] = back[index[k]];
    }
    const g = new THREE.BufferGeometry().setIndex(index); g.userData.coarse = coarseTriangles(source.quads,keep).map(i=>back[i]);
    for (const [name,n] of [['position',3],['normal',3],['skinIndex',4],['skinWeight',4]]) {
      const list = source[name], out = new list.constructor(n*ids.length);
      for (let j=0;j<ids.length;j++) for (let d=0;d<n;d++) out[n*j+d] = list[n*ids[j]+d];
      g.setAttribute(name,new THREE.BufferAttribute(out,n));
    }
    return { ids,geometry:g };
  }
  const mat = color => new THREE.MeshStandardMaterial({ color,roughness:0.81 });
  const hair = mat(L.hair), sweat = { value:0 }, furry = L.bodyHair!=='smooth';
  const flesh = shadeSkin(new THREE.MeshStandardMaterial({ color:L.skin,roughness:0.64,vertexColors:true,
    map:furry ? sharedTex('body hair '+L.bodyHair,512,768,(ctx,w,h)=>hairField(ctx,w,h,L.bodyHair),false) : null,
    roughnessMap:sharedTex('body surface',256,256,bodySurfaceMap,false) }),sweat,false,furry ? { colour:hair.color } : null);
  yield; const outfit = yield* sewOutfit(sex,base,pack.bones,L); yield;
  const { pieces,covered } = dress({ outfit,base,L,compact });
  const skirts = [];
  for (const { name,geometry:g,material } of pieces) {
    const worn = skinned(name,g,material); if (name==='skirt') skirts.push(worn);
  }
  // Nothing below the cuff shows: the socks and the shoes take over.
  const shins = ['l-','r-'].map(s=>{ const from = vec(J[s+'ankle']); return { from,up:vec(J[s+'knee']).sub(from).normalize() }; });
  const spot = new THREE.Vector3();
  const socked = i => {
    if (skin.position[3*i+1]>J['r-knee'][1]) return false;
    const { from,up } = shins[skin.position[3*i]<0 ? 0 : 1];
    return spot.fromArray(skin.position,3*i).sub(from).dot(up)<SOCK-0.012;
  };
  const { ids,geometry:g } = compact(skin,(...q)=>!skin.headFaces(...q) && !covered(...q) && !q.every(socked));
  const tones = new THREE.BufferAttribute(new Float32Array(3*ids.length),3);
  g.setAttribute('color',tones);
  // Blood shows where skin lies close over bone, and at the ends of the fingers: [place, reach, how much].
  const flushed = ['l-','r-'].map(s=>[[J[s+'elbow'],0.045,0.55],...[1,2,3,4,5].flatMap(f=>[[1,0.015,0.6],[2,0.011,0.6],[3,0.009,0.5],[4,0.016,0.9]].map(([k,reach,much])=>[J[`${s}finger-${f}-${k}`],reach,much]))]);
  const blood = Float32Array.from(ids,i=>{ const p = skin.position.subarray(3*i,3*i+3); return Math.max(...flushed[p[0]<0 ? 0 : 1].map(([q,reach,much])=>much*Math.exp(-(((p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2)/reach**2)))); });
  function shadeHollows(definition) {
    for (const [j,i] of ids.entries()) {
      // Broad hollows such as the spine need less shading than the creases of hands and feet.
      const fine = base.parts[8*i+3]+base.parts[8*i+6], amount = 0.65+0.95*Math.min(1,fine);
      const tone = 1+Math.max(-0.4,Math.min(0.2,amount*(1+0.8*definition)*skin.cavity[i]));
      tones.setXYZ(j,tone,(1.15*tone-0.15)*(1-0.24*blood[j]),(1.25*tone-0.25)*(1-0.26*blood[j]));
    }
    tones.needsUpdate = true;
  }
  if (furry) {
    const uv = new Float32Array(2*ids.length), p = new THREE.Vector3();
    for (const [j,i] of ids.entries()) {
      const w = base.parts.subarray(8*i,8*i+8), { side,fur } = limbs[skin.position[3*i]<0 ? 0 : 1];
      const arms = w[1]+w[2], legs = w[4]+w[5];
      if (Math.max(arms,legs)<0.1) continue;
      const isArm = arms>legs, k = isArm ? (w[2]>w[1] ? 1 : 0) : w[5]>w[4] ? 3 : 2;
      p.fromArray(skin.position,3*i).applyMatrix4(fur[k]);
      uv.set([(side<0 ? 0.41 : 0)+(isArm ? 0.23 : 0),
        Math.max(arms,legs)*growth(p.x,p.y,p.z,side,isArm)*(sex==='male' ? 1 : 0.45)],2*j);
    }
    g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  }
  skinned('skin',g,flesh); yield;
  const { portrait,expression,setFace,setBody,setComplexion,face,rest } = humanHead({ sex,L,skin,position,part,joints:J,origin:crown,pack,fat:first.weight,
    skinned,compact,mesh,head,sweat,hair });
  const trim = mat('#dbff5d'), white = mat('#f4f2e9'), sole = mat('#293641');
  yield; const { tail,loose,follow } = yield* humanHair({ sex,L,face,rest,head,mesh,hair,trim:mat('#4a2027') }); setFace(L.face,follow);
  yield; if (L.shades) {
    const glasses = new THREE.Group(); head.add(glasses);
    glasses.position.z = sex==='male' ? 0.011 : 0.006;
    sunglasses(glasses,mesh,true);
  }
  // The shaft of a boot is a sock of stiff leather, which stands off the leg.
  function thicken(g) {
    const { position:p,normal:n } = g.attributes;
    for (let i=0;i<p.count;i++) p.setXYZ(i,p.getX(i)+0.007*n.getX(i),p.getY(i),p.getZ(i)+0.007*n.getZ(i));
  }
  function sock({ side,tag }) {
    const s = side<0 ? 'l-' : 'r-', at = vec(base.joints[s+'ankle']);
    const worn = base.socks[side] ??= (()=>{
      const ankle = frame(at,at.clone().sub(vec(base.joints[s+'knee'])),lateral);
      const shape = sewSock(base.skin,ankle,side), { position } = shape.attributes, n = position.count;
      const parts = new Float32Array(8*n), index = new Uint8Array(4*n), weight = new Float32Array(4*n);
      const [shin,foot] = ['shin','foot'].map(b=>pack.bones.indexOf(b+tag));
      for (let i=0;i<n;i++) {
        const bend = 1-THREE.MathUtils.smoothstep(position.getY(i),0.008,0.058);
        parts[8*i+5] = 1-bend; parts[8*i+6] = bend;
        index.set([shin,foot],4*i); weight.set([1-bend,bend],4*i);
      }
      shape.setAttribute('skinIndex',new THREE.BufferAttribute(index,4));
      shape.setAttribute('skinWeight',new THREE.BufferAttribute(weight,4));
      shape.applyMatrix4(ankle);
      return { shape,blend:shapeBlend(position.array,{ sex,joints:base.joints,parts,normal:new Float32Array(3*n),relief:new Float32Array(n) }) };
    })();
    const g = worn.shape.clone();
    // Tights go on into the shoe: the same yarn, drawn whole.
    if (tights && !boots) for (const [name,size,fill] of [['cut',1,1],['rest',3,0],['limb',3,0],['spin',2,0]]) g.setAttribute(name,new THREE.BufferAttribute(new Float32Array(size*g.attributes.position.count).fill(fill),size));
    skinned('sock',g,wool);
    return fit=>{ worn.blend(fit,g.attributes.position.array); g.attributes.position.needsUpdate = true; smoothSock(g); if (boots) thicken(g); };
  }
  function shadow(map,w,h) {
    const blob = mesh(root,new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({ map,transparent:true,depthWrite:false }),0,0.013);
    blob.rotation.x = -Math.PI/2; blob.castShadow = blob.receiveShadow = false; blob.renderOrder = 2;
    return blob;
  }
  if (groundShadow) shadow(blobTex(0.08,0.32),0.82,1.05);
  const contact = footShadows && blobTex(0.24,0.68);
  // From the bazaar the left shoe need not be the same as the right one.
  const pair = PAIRS[L.footwear], sporty = L.footwear==='sneakers', shod = shoe => bare ? [] : shoe ? kickParts(L.shoes,shoe,{ upper:mat('#fff'),sole:mat('#fff'),laces:mat('#e6e2d6') }) : shoeParts(L,false,{ shoes:mat(L.shoes),sole,midsole:sporty ? white : sole,white:sporty ? white : mat('#16120f'),trim });
  const footwear = shod(pair?.[0]), other = pair && pair[1]!==pair[0] ? shod(pair[1]) : footwear;
  const boots = L.footwear==='boots';
  const wool = boots ? Object.assign(mat(L.shoes),{ roughness:0.42 }) : tights ? clothMaterial('tights','#17151b',{ arm:0,elbow:0,leg:0,knee:0,chest:1 }) : sockKnit('#8d8a84','#3d3b40');
  for (const limb of limbs) {
    if (wool) limb.sock = sock(limb);
    limb.shoe = new THREE.Group(); figure.add(limb.shoe);
    for (const [shape,m] of limb===limbs[1] ? other : footwear) mesh(limb.shoe,shape,m);
    if (contact) limb.shade = shadow(contact,0.24,0.47);
  }

  const turn = new THREE.Euler(), heel = 0.05;
  const knee = new THREE.Vector3(), hip = new THREE.Vector3(), ankle = new THREE.Vector3(), basis = new THREE.Matrix4();
  function aim(bone,from,to,across) {
    basis.copy(frame(from,to.clone().sub(from),across));
    bone.position.copy(from); bone.quaternion.setFromRotationMatrix(basis);
  }
  // The stride plants a shoe. Give a bare foot the same clearance over its own heel and ball,
  // then bend the leg again to reach it.
  function barefoot(step,ball) {
    const { pitch,hipY,hipZ,z } = step, c = Math.cos(pitch), s = Math.sin(pitch);
    const ground = step.ground ?? 0, clear = Math.max(0,step.y-ground-pivotHeight(Math.max(0,-pitch)));
    const planted = instep*c+Math.max(heel*s,ball.z*s);
    let y = ground+clear+planted+drop;
    const dz = z-hipZ, long = 2*SHANK-0.001;
    y = Math.max(y,hipY-Math.sqrt(long**2-dz*dz));
    const dy = y-hipY, length = Math.hypot(dy,dz), bend = Math.sqrt(Math.max(0,4*SHANK**2-length**2))/(2*length);
    return { ...step,y,kneeZ:(hipZ+z)/2+dy*bend,kneeY:(hipY+y)/2-dz*bend,
      // The toes stay on the ground while the heel rises.
      curl:Math.min(0.95,Math.max(0,-pitch))*(1-THREE.MathUtils.smoothstep(clear,0,0.09)) };
  }
  // A leg that is laid over the other goes where the recording has its ankle, and its knee is as near to the recorded one as its bones allow.
  const pelvic = new THREE.Vector3(), way = new THREE.Vector3(), plane = new THREE.Vector3(), lying = new THREE.Quaternion();
  const from = (sway,hipY,hipZ,[across,up,ahead]) => pelvic.set(sway+across,hipY+up,hipZ-ahead);
  function layOver({ part,knee:k,ankle:a },sway,hipY,hipZ,across) {
    ankle.lerp(from(sway,hipY,hipZ,a),part); knee.lerp(from(sway,hipY,hipZ,k),part);
    way.subVectors(ankle,hip); const long = Math.min(way.length(),2*SHANK-0.001); way.normalize(); knee.sub(hip); knee.addScaledVector(way,-knee.dot(way)).setLength(Math.sqrt(SHANK**2-long**2/4)).add(hip).addScaledVector(way,long/2); ankle.copy(hip).addScaledVector(way,long);
    across.lerp(plane.subVectors(ankle,knee).cross(way.subVectors(knee,hip)).normalize(),part).normalize();
  }
  function poseLimb({ side,chain,digits,spread,leg,drape,flat,toes,ball,shoe,shade },step,{ blend,sprint,sway,run,slack,pelvis,wide }) {
    const { y,z,hipY,hipZ,kneeY,kneeZ,pitch,swing,lift,curl = 0,open = 0 } = bare ? barefoot(step,ball) : step, x = side*hipX;
    // Walkers put their feet nearly in line.
    const inline = x*(1-blend*(0.55-0.36*lift)-0.25*slack), footX = inline+(side*wide[0]-inline)*wide[1];
    // An open leg turns outwards at the hip, as a whole.
    const c = Math.cos(open), s = side*Math.sin(open), across = new THREE.Vector3(c,0,s);
    hip.set(x+sway,hipY,hipZ); ankle.set(footX+s*(hipZ-z),y,hipZ-c*(hipZ-z));
    knee.set((hip.x+footX)/2+s*(hipZ-kneeZ),kneeY,hipZ-c*(hipZ-kneeZ));
    let yaw = -side*(0.065+open);
    // Whoever waits has each foot somewhere else.
    if (step.foot) { const { foot } = step, { part } = foot; ankle.x += (foot.x-ankle.x)*part; knee.x += (foot.knee-knee.x)*part; hip.x += (sway+side*hipX*Math.cos(pelvis)-hip.x)*part; yaw += (foot.yaw-yaw)*part; }
    const { over } = step; if (over) layOver(over,sway,hipY,hipZ,across);
    aim(leg[0],hip,knee,across); aim(leg[1],knee,ankle,across); drape(hip,knee);
    if (shade) {
      shade.position.set(ankle.x*size,0.012+(step.ground ?? 0)*size,(ankle.z-0.055)*size);
      shade.material.opacity = (bare ? 0.8 : 1)*(1-THREE.MathUtils.smoothstep(ankle.y-ANKLE-(step.ground ?? 0),0,0.16));
      shade.visible = shade.material.opacity>0;
    }
    shoe.position.copy(ankle); shoe.rotation.set(pitch,yaw,0,'YXZ'); if (over) shoe.quaternion.slerp(lying.setFromEuler(turn.set(...over.turn,'YXZ')),over.part);
    leg[2].position.copy(ankle); leg[2].quaternion.copy(shoe.quaternion).multiply(flat);
    toes.position.copy(ball).applyQuaternion(shoe.quaternion).add(ankle);
    if (over) toes.quaternion.copy(shoe.quaternion).multiply(flat); else toes.quaternion.setFromEuler(turn.set(pitch+curl,yaw,0,'YXZ')).multiply(flat);
    // A walker's fingers hang half curled.
    const own = blend*(0.73+0.18*sprint-0.045*swing+0.7*(1-run)), part = step.part ?? 0, mix = (a,b) => part ? a+(b-a)*part : a, grip = mix(own,step.grip), shape = part*(step.flat ?? 0), level = Math.max(0,shape), fist = Math.max(0,-shape);
    if (level && broad) { const by = REACH.map(v=>v*broad*level); step.arm += by[0]; step.armYaw += side*by[1]; step.armSpread += side*by[2]; step.elbow += by[3]; step.hand = [step.hand[0]+by[4],step.hand[1]+side*by[5],step.hand[2]+side*by[6]]; }
    chain.hand.rotation.set(...[0.065*blend*swing,side*(0.19+0.21*blend),-side*(0.055+0.074*own)].map((v,i)=>mix(v,step.hand?.[i])));
    for (const [i,bone] of digits.entries()) {
      const f = Math.floor(i/3), k = i%3;
      bone.rotation.z = -side*(f ? [0.2+0.05*f+0.95*grip,0.46+1.04*grip,0.3+0.5*grip][k] : [0.02-0.22*grip,0.16+0.04*grip,0.24+0.21*grip][k]);
      // Lay the thumb along the closed fingers.
      if (!f) bone.rotation.x = -[0.52+0.48*grip,0.26+0.29*grip,0.12+0.33*grip][k];
      // A flat hand: the fingers straight and the thumb beside them.
      if (level) { const [z,x = 0] = FLAT[f][k]; bone.rotation.z += (-side*z-bone.rotation.z)*level; if (!f) bone.rotation.x += (x-bone.rotation.x)*level; }
      if (fist) {
        const [z,x = 0] = FIST[f][k]; if (f) shut.setFromAxisAngle(ACROSS,k ? -spread[i-1] : 0).multiply(bend.setFromAxisAngle(OUT,-side*z)).multiply(bend.setFromAxisAngle(ACROSS,spread[i])); else shut.setFromEuler(turn.set(x,0,-side*z,'XYZ'));
        bone.quaternion.slerp(shut,fist);
      }
    }
    rig.swingArm(chain,{ morphTargetInfluences:[] },step,grip,blend);
  }

  let definition, broad = 0;
  function setShape(fit) {
    const to = shapeJoints(J,fit);
    hipX = to['r-upper-leg'][0]; broad = Math.max(0,to['r-shoulder'][0]-SLIM);
    rig.refit({ shoulderX:to['r-shoulder'][0],spread:(sex==='female' || CUTS[L.jacket]?.low ? 0.06 : 0.005)+0.12*Math.max(0,fit.hips+0.3*fit.arms)+0.1*fit.weight,thighs:fit.thighs });
    // Limbs move sideways as a whole, so their bind poses only need the same shift.
    for (const [i,name] of pack.bones.entries()) {
      const joint = /^(upper_arm|forearm|hand|finger)/.test(name) ? 'r-shoulder' : /^(thigh|shin|foot|toes)/.test(name) ? 'r-upper-leg' : null;
      if (joint) inverses[i].copy(bound[i]).multiply(still([(name.endsWith('.L') ? 1 : -1)*(to[joint][0]-J[joint][0]),0,0]));
    }
    const moved = base.blend(fit,room(skin.position.length,'body')), facing = normals(moved,skin.quads,room(skin.position.length));
    spread(moved,ids,g.attributes.position); spread(facing,ids,g.attributes.normal);
    setBody(moved,facing,fit.weight);
    for (const { reshape } of pieces) reshape(fit);
    for (const { sock } of limbs) sock?.(fit);
    if (definition!==fit.definition) shadeHollows(definition = fit.definition);
  }

  const gazing = new THREE.Euler(), glance = new THREE.Quaternion(), level = new THREE.Quaternion(), share = new THREE.Quaternion();
  const tread = createTread();
  function pose(phase,speed,worn,seconds = 0,moisture,smile = 0,focus,act,heed,jaw,heading = 0,quick,sneak,ground,round) {
    const feet = act ? tread(seconds,heading,homes(act.since ?? seconds)) : undefined;
    const { gait,lift,turn,look,...move } = carriage({ phase,speed,worn,seconds,moisture,smile,focus,act,heed,sex,skirt:long,age:elderly(L.face.age),quick,sneak,feet },root.scale.y*size,hipX/0.09);
    if (ground) fitSteps(gait,root.scale.y*size,ground);
    sweat.value = move.sweat;
    rig.posture(gait,head,move.lean,turn,move.roll,lift);
    // The neck turns less than the head.
    glance.setFromEuler(gazing.set(look[1],look[0],0,'YXZ'));
    rig.neck.quaternion.multiply(share.copy(level).slerp(glance,0.4)); head.quaternion.multiply(share.copy(level).slerp(glance,0.6));
    expression(move.blink,move.effort,move.gaze,smile,move.tension,jaw,round,heed);
    for (const { morphTargetInfluences:sat } of skirts) sat[0] = gait.sat ?? (gait.left.open===undefined ? 0 : 1);
    if (tail) tail.rotation.x = -0.1-move.tail;
    for (const { morphTargetInfluences:to } of loose) { [to[0],to[1]] = move.loose; if (to.length>2) to[2] = Math.abs(to[0]); }
    poseLimb(limbs[0],gait.left,gait); poseLimb(limbs[1],gait.right,gait);
  }
  yield; setShape(first);
  pose(0,0);
  const joints = { head,chest:rig.ribs,hips:rig.pelvis,leftHand:rig.left.hand,rightHand:rig.right.hand,leftFoot:limbs[0].shoe,rightFoot:limbs[1].shoe };
  return { root,joints,portrait,pose,setFace,setShape,setComplexion,outfit,dispose:()=>disposeModel(root) };
}
