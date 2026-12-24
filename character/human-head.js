// The full-mesh face: wraps the painted skin from runner-head.js around the MakeHuman
// head, with its own eyeballs, lashes, teeth and expressions. Millimetres from eye level.
import * as THREE from 'three';
import { faceSkin, irisPalette } from './runner-head.js';
import { corneaNormal, restingGaze } from './runner-skin.js';
import { eyeSurface } from './runner-eyes.js';
import { beardU, hairline, hairShadow } from './runner-grooming.js';
import { browWeight, focusMotion, lipLine, sculptFace, smileMotion } from './runner-face.js';
import { makeWhiskers } from './runner-beard.js';
import { subdivide, normals, triangles, coarseTriangles } from './human-body.js';
import { seeded } from './seeded.js';

const smooth = THREE.MathUtils.smoothstep;
// Heights on each head, bottom to top, with the matching height on the painted atlas and
// the horizontal scale there: chin, lower lip, lips, upper lip, nostrils, eyes, brow, hairline, crown.
const LANDMARKS = {
  male:[[-106,-108,1.05],[-78,-68.2,1.04],[-69.4,-60.3,1.04],[-59.3,-54.3,1.04],[-41,-39,1.15],[-2,0,1.08],[13,15.5,1.08],[62,62,1.08],[106,118,1.1]],
  female:[[-110,-108,1.1],[-77,-68.2,1.02],[-67.6,-60.3,1.02],[-55,-54.3,1.02],[-37,-39,1.12],[-1,0,1],[17,16.5,1],[72,62,1],[119,118,1]]
};
export function atlas(sex,x,y) {
  const [u,v] = place(sex,x,y);
  return [u,v];
}
// Millimetres to slide the paint up the atlas so the mouth lands on the modelled lips. They
// meet lower at the corners than the painted line, and the lower lip stays fuller there.
export function lipShift(sex,x,y) {
  const [u,v] = place(sex,x,y), a = Math.abs(u);
  if (a>34) return 0;
  const bow = 0.7*Math.exp(-(((a-11)/6)**2))-1.7*smooth(a,15,25);
  const seam = place(sex,x,LANDMARKS[sex][2][0]+bow)[1], below = Math.max(0,seam-v);
  const taper = Math.max(0.3,1-(u/25.5)**2)**0.72;
  return (1-smooth(a,22,31))*(1-smooth(Math.abs(v-seam),6,17))*(lipLine(u)-seam+below*(1-taper)*(1-smooth(a,20,25)));
}
function place(sex,x,y) {
  const rows = LANDMARKS[sex];
  const k = Math.min(rows.length-1,Math.max(1,rows.findIndex(([h])=>h>=y))), a = rows[k-1], b = rows[y>rows.at(-1)[0] ? rows.length-1 : k];
  const t = (y-a[0])/(b[0]-a[0]), s = Math.min(1,Math.max(0,t));
  return [x*(a[2]+s*(b[2]-a[2])),a[1]+t*(b[1]-a[1])];
}

// The inverse, for hair modelled on the drawn skull.
export function drawnToMesh(sex,u,v) {
  const rows = LANDMARKS[sex];
  const k = Math.min(rows.length-1,Math.max(1,rows.findIndex(row=>row[1]>=v))), a = rows[k-1], b = rows[v>rows.at(-1)[1] ? rows.length-1 : k];
  const t = (v-a[1])/(b[1]-a[1]), s = Math.min(1,Math.max(0,t));
  return [u/(a[2]+s*(b[2]-a[2])),a[0]+t*(b[0]-a[0])];
}

// The sliders and expressions are defined on the drawn face. Carry a list of points in
// metres from eye level there, apply them, and return each point's displacement.
// `hold` (0–1 a point) keeps the join at the neck still.
export function faceMover(sex,points,hold) {
  const count = points.length/3, flat = new Float32Array(points.length), out = new Float32Array(points.length);
  const from = Float32Array.from(points);
  for (let i=0;i<count;i++) {
    const [u,v] = place(sex,1000*points[3*i],1000*points[3*i+1]);
    flat.set([u/1000,v/1000,points[3*i+2]],3*i);
  }
  // Return to the mesh through the same map, which has no steps between its landmarks.
  const back = (i,dx,dy,dz) => {
    const k = hold ? hold[i] : 1, [x,y] = drawnToMesh(sex,1000*(flat[3*i]+dx),1000*(flat[3*i+1]+dy));
    return [k*(x/1000-from[3*i]),k*(y/1000-from[3*i+1]),k*dz];
  };
  return {
    sculpt(face) {
      sculptFace(flat,out,face);
      for (let i=0;i<count;i++) out.set(back(i,out[3*i]-flat[3*i],out[3*i+1]-flat[3*i+1],out[3*i+2]-flat[3*i+2]),3*i);
      return out;
    },
    motion(move) {
      const moved = new Float32Array(points.length);
      for (let i=0;i<count;i++) {
        const [u,v,z] = [0,1,2].map(d=>1000*flat[3*i+d]), depth = smooth(-z,0,65);
        if (depth) moved.set(back(i,...move(u,v).map(d=>depth*d/1000)),3*i);
      }
      return moved;
    }
  };
}

export function humanHead({ sex,L,skin,position,part,joints:J,origin,pack,skinned,compact,mesh,head,sweat,hair }) {
  const mm = p => [1000*(p[0]-origin[0]),1000*(p[1]-origin[1]),1000*(p[2]-origin[2])];
  const { face,beard,beardColour,setComplexion,repaint } = faceSkin(L,{ detailed:true,separateEyes:true,sweat,hair });
  // The ear and the corners of the mouth fold over, so their far side shows too. Shadows stay as they were.
  face.vertexColors = true; face.side = THREE.DoubleSide; face.shadowSide = THREE.BackSide;
  // Where the wet edge of the lids ends, in mm beyond the eyeball, how high the upper lid sits, and how the face rests.
  const calm = sex==='male' ? { edge:[16.1,17],lid:2.3,close:0.06,smile:0.1 } : { edge:[17.3,18],lid:4.8,close:0.17,smile:0.17 };
  const [sockets,hinge] = [['l-eye','r-eye'].map(j=>mm(J[j])),mm(J.mouth)];

  // Roll the lids over the eyeballs and swing the jaw about a hinge below the ears.
  function lids(p,upper,lower) {
    const [,cy,cz] = sockets[p[0]<0 ? 0 : 1], a = 0.6*upper-0.14*lower, y = p[1]-cy, z = p[2]-cz;
    const grow = 1+0.035*upper;
    return [0,grow*(y*Math.cos(a)+z*Math.sin(a))-y,grow*(z*Math.cos(a)-y*Math.sin(a))-z];
  }
  function jaw(p,w) {
    const a = 0.085*w, y = p[1]-hinge[1], z = p[2]-hinge[2];
    return [0,y*Math.cos(a)+z*Math.sin(a)-y,z*Math.cos(a)-y*Math.sin(a)-z];
  }

  const { geometry:g,ids } = compact(skin,skin.headFaces);
  const pos = g.attributes.position, count = pos.count;
  const uv = new Float32Array(2*count), stubble = new Float32Array(2*count), tones = new Float32Array(3*count), plain = new Float32Array(count);
  const blink = new Float32Array(3*count), open = new Float32Array(3*count);
  // Anything well behind the front of the lips or nostrils is a cavity.
  const front = new Map(), cell = (x,y) => Math.round(x/3)+100*Math.round(y/3);
  const points = Array.from({ length:count },(_,i)=>mm([pos.getX(i),pos.getY(i),pos.getZ(i)]));
  for (const [x,y,z] of points) front.set(cell(x,y),Math.min(front.get(cell(x,y)) ?? 0,z));
  const extra = skin.extra[0];
  for (const [i,p] of points.entries()) {
    const [x,y,z] = p, [u,v] = atlas(sex,x,y), w = [0,1,2].map(k=>extra[3*ids[i]+k]);
    // The paint is projected from the front, so slide the back of the head up to blank skin.
    // The throat reaches further back than the jaw but still belongs to the front.
    const throat = smooth(-y,105,140)*(1-smooth(Math.abs(x),12,34));
    const back = smooth(z-45*throat,-28,14);
    const clear = Math.min(1,12*back*(1-back)), low = v>-116 ? v : -116-Math.abs((-116-v+11)%22-11); // down the neck, back and forth over the last plain skin
    const wide = Math.sign(u)*Math.max(Math.abs(u),68);
    uv.set([0.5+(u+clear*(wide-u))/192,0.5+(low+(1-back)*lipShift(sex,x,y)+back*(104+0.08*low-low))/256],2*i);
    plain[i] = Math.max(back,smooth(-y,103,116),smooth(Math.abs(x),48,66),smooth(-y,84,96)*smooth(-g.attributes.normal.getY(i),0.45,0.8));
    // The neck continues below this jaw. Slide its sides past the edge of the beard.
    // Behind the ears it ends too, in the blank row where the map's two edges can meet.
    const beside = beardU(z>0 ? (x>0 ? 1 : 0) : Math.atan2(-z,-x)/Math.PI)-0.5;
    const neck = Math.max(smooth(z,-34,-8)*smooth(-y,38,66),smooth(z,-20,-4));
    stubble.set([0.5+Math.sign(beside)*(Math.abs(beside)+neck*(0.47-Math.abs(beside))),THREE.MathUtils.lerp(0.8+v/160,0.05,smooth(z,-6,2))],2*i);
    const depth = z-(front.get(cell(x,y)) ?? z);
    const cave = z<12 && (Math.abs(x)<41 && y<-44 && y>-86 ? (y<-54 ? smooth(depth,4,11) : smooth(depth,12,18))*(1-0.75*smooth(Math.abs(x),13,22)) : Math.abs(x)<14 && y<-24 && y>-41 ? smooth(depth,9,24)*smooth(g.attributes.normal.getZ(i),-0.75,-0.3) : 0);
    const angle = Math.atan2(x,-z), line = hairline(angle,L.hairStyle,L.cap);
    const root = L.hairStyle==='shaved' ? 1 : hairShadow(line-v,angle,L.hairStyle,L.cap);
    const cavity = 1+Math.max(-0.42,Math.min(0.1,skin.cavity[ids[i]]));
    // Where the lips touch, hardly any light gets in.
    const touch = 0.55*Math.exp(-(((v+lipShift(sex,x,y)-lipLine(u))/0.9)**2))*(1-smooth(Math.abs(u),12,24))*(1-smooth(z,-75,-60));
    // The edges of the lids are wet and pink, and the upper one lies in the shade of its lashes.
    const [ex,ey,ez] = sockets[x<0 ? 0 : 1], wet = z<ez && w[0]+w[1]>0.02 ? 1-smooth(Math.hypot(x-ex,y-ey,z-ez),...calm.edge) : 0;
    const light = root*cavity*(1-0.93*cave)*(1-touch)*(1-wet*(w[0]>w[1] ? 0.45 : 0.36));
    tones.set([light,light*(1-0.45*cave)*(1-0.3*wet),light*(1-0.4*cave)*(1-0.3*wet)],3*i);
    blink.set(lids(p,w[0],w[1]).map(d=>d/1000),3*i);
    open.set(jaw(p,w[2]).map(d=>d/1000),3*i);
  }
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setAttribute('plain',new THREE.BufferAttribute(plain,1));
  g.setAttribute('beardUV',new THREE.BufferAttribute(stubble,2));
  g.setAttribute('color',new THREE.BufferAttribute(tones,3));
  const rest = Float32Array.from(points.flat(),v=>v/1000), mover = faceMover(sex,rest,Float32Array.from(ids,i=>smooth(skin.headWeight[i],0.55,0.95)));
  // The whiskers read breath and smile from the first two targets.
  g.morphTargetsRelative = true;
  g.morphAttributes.position = [open,mover.motion(smileMotion),mover.motion(focusMotion),blink].map(m=>new THREE.BufferAttribute(m,3));
  const features = skinned('face',g,face);
  // The same surface in the head's own frame, for hairs that hang from the head bone.
  const local = new THREE.BufferGeometry().setIndex(g.index).setAttribute('position',new THREE.BufferAttribute(rest.slice(),3));
  local.setAttribute('beardUV',g.attributes.beardUV);
  local.morphAttributes.position = g.morphAttributes.position;
  const whiskers = beard && L.beard!=='shadow' ? makeWhiskers(head,mesh,local,L.beard,beardColour) : null;

  // Eyeballs: the iris is projected from the front, the cornea catches the lights.
  const balls = [-1,1].map((side,k)=>{
    const quads = part('eyes').slice(k*280,(k+1)*280), used = [...new Set(quads)];
    let data = { position:new Float32Array(used.flatMap(i=>mm(position.subarray(3*i,3*i+3)))),
      quads:Uint32Array.from(quads,i=>used.indexOf(i)),skinIndex:new Uint8Array(4*used.length),skinWeight:new Uint8Array(4*used.length) };
    data = subdivide(subdivide(data));
    const ball = new THREE.BufferGeometry(), n = data.position.length/3, [cx,cy,cz] = sockets[k];
    const normal = normals(data.position,data.quads), eyeUV = new Float32Array(2*n), shade = new Float32Array(3*n);
    for (let i=0;i<n;i++) {
      const [x,y,z] = data.position.subarray(3*i,3*i+3), dx = x-cx, dy = y-cy+0.8;
      eyeUV.set([0.5+0.96*dx/36,0.5+Math.max(-7.4,Math.min(8.6,0.96*dy+0.95))/18],2*i);
      if (z<cz) corneaNormal(dx,dy,normal,3*i);
      // The upper lid and lashes shade the top of the eye, and both corners darken.
      const light = (1-0.60*smooth(dy,calm.lid-3,calm.lid+1))*(1-0.4*smooth(-dy,2.5,6))*(1-0.42*smooth(Math.abs(dx),7,13));
      const duct = smooth(-side*dx,8,12);
      shade.set([light,light*(1-0.4*duct),light*(1-0.36*duct)],3*i);
    }
    ball.setAttribute('position',new THREE.BufferAttribute(data.position.map((v,i)=>(v-sockets[k][i%3])/1000),3));
    ball.setAttribute('normal',new THREE.BufferAttribute(normal,3));
    ball.setAttribute('uv',new THREE.BufferAttribute(eyeUV,2));
    ball.setAttribute('color',new THREE.BufferAttribute(shade,3));
    // The lids are part of the face here, so skip the drawn lid's fold and film.
    ball.setAttribute('lidCoord',new THREE.BufferAttribute(new Float32Array(2*n).fill(0.5),2));
    ball.setIndex(triangles(data.quads)); ball.userData.coarse = coarseTriangles(data.quads);
    return ball;
  });
  const eyes = eyeSurface(irisPalette(L.iris));
  const globes = balls.map((ball,k)=>{
    const globe = mesh(head,ball,eyes);
    globe.name = 'eyes'; globe.position.fromArray(sockets[k]).multiplyScalar(0.001);
    return globe;
  });

  // Replace each cell of the reference lash strip with a few tapered hairs, over a thin dark line where they grow.
  const lashQuads = part('lashes'), random = seeded(1007), hairs = [], shut = [], lashIndex = [];
  for (let f=0;f<lashQuads.length;f+=4) {
    const corners = [0,1,2,3].map(k=>{ const i = lashQuads[f+k]; return { p:mm(position.subarray(3*i,3*i+3)),w:[pack.face[3*i]/255,pack.face[3*i+1]/255] }; });
    const eye = sockets[corners[0].p[0]<0 ? 0 : 1];
    const far = ({ p })=>Math.hypot(...p.map((v,k)=>v-eye[k]));
    corners.sort((a,b)=>far(a)-far(b));
    const upper = corners[0].w[0]>corners[0].w[1], [a,b,c,d] = corners;
    // The strip starts under the lid. Only the row on its outer edge grows hairs.
    const row = far(a)-(sex==='male' ? 15.9 : 18);
    if (row<0 || (!upper && row>1.1) || Math.abs(a.p[0])-Math.abs(eye[0])<-8.4) continue; // none by the tear duct
    if (upper) {
      const base = hairs.length/3, thick = sex==='male' ? 0.28 : 0.45;
      for (const [p,q,h] of [[a,c,0],[b,d,0],[a,c,1],[b,d,1]]) {
        const l = Math.hypot(...p.p.map((v,k)=>q.p[k]-v)) || 1, at = p.p.map((v,k)=>v+(h ? thick : -0.25)*(q.p[k]-v)/l-(k===2 ? 0.12 : 0));
        hairs.push(...at.map(v=>v/1000)); shut.push(...lids(at,...p.w).map(v=>v/1000));
      }
      lashIndex.push(...[0,1,2,1,3,2].map(k=>base+k));
    }
    for (let j=0;j<(upper ? 9 : 3);j++) {
      const t = random(), at = (p,q)=>p.map((v,k)=>v+t*(q[k]-v));
      const root = at(a.p,b.p), tip = at(c.p,d.p), size = (upper ? (sex==='male' ? 1.25 : 1.8) : 0.9)*(0.65+0.6*random());
      const out = Math.sign(root[0])*(Math.abs(root[0]-eye[0])>0 ? (Math.abs(root[0])-Math.abs(eye[0]))*0.05 : 0);
      const reach = [0,1,2].map(k=>size*(tip[k]-root[k])+(k===0 ? out*(upper ? 1.2 : 0.6)+0.6*(random()-0.5) : k===1 ? (upper ? 0.5 : -0.3) : -0.6));
      const w = [(a.w[0]+b.w[0])/2,(a.w[1]+b.w[1])/2], wide = upper ? 0.085 : 0.04, base = hairs.length/3;
      const mid = root.map((v,k)=>v+0.55*reach[k]-(k===1 ? 0.35*Math.sign(reach[1])*(upper ? 1 : 0.4) : 0));
      const line = [[root[0]-wide,root[1],root[2]],[root[0]+wide,root[1],root[2]],[mid[0]-0.6*wide,mid[1],mid[2]],
        [mid[0]+0.6*wide,mid[1],mid[2]],root.map((v,k)=>v+reach[k])];
      for (const p of line) { hairs.push(...p.map(v=>v/1000)); shut.push(...lids(p,...w).map(v=>v/1000)); }
      lashIndex.push(...[0,1,2,1,3,2,2,3,4].map(k=>base+k));
    }
  }
  const lash = new THREE.BufferGeometry();
  lash.setAttribute('position',new THREE.Float32BufferAttribute(hairs,3));
  lash.setAttribute('normal',new THREE.Float32BufferAttribute(hairs.map((_,i)=>i%3===2 ? -1 : 0),3));
  lash.setIndex(lashIndex); lash.morphTargetsRelative = true;
  lash.morphAttributes.position = [new THREE.Float32BufferAttribute(shut,3)];
  const lashes = mesh(head,lash,new THREE.MeshStandardMaterial({ color:'#281a15',roughness:1,side:THREE.DoubleSide }));
  lashes.castShadow = false;

  const teethQuads = part('teeth'), bite = [...new Set(teethQuads)], teeth = new THREE.BufferGeometry();
  const bitePoints = new Float32Array(bite.flatMap(i=>mm(position.subarray(3*i,3*i+3)).map(v=>v/1000)));
  const biteQuads = Uint32Array.from(teethQuads,i=>bite.indexOf(i));
  teeth.setAttribute('position',new THREE.BufferAttribute(bitePoints,3));
  // Light only reaches teeth through the lips, so they all face forward.
  teeth.setAttribute('normal',new THREE.Float32BufferAttribute(bite.flatMap(i=>{
    const x = mm(position.subarray(3*i,3*i+3))[0]/40, l = Math.hypot(x,1);
    return [x/l,0,-1/l];
  }),3));
  // The cheeks shade the back teeth and the lower lip the bottom row.
  teeth.setAttribute('color',new THREE.Float32BufferAttribute(bite.flatMap(i=>{
    const [x] = mm(position.subarray(3*i,3*i+3)), light = Math.max(0.03,1-(x/21)**2)*(1-0.6*pack.face[3*i+2]/255);
    return [light,light*0.97,light*0.92];
  }),3));
  teeth.setIndex(triangles(biteQuads)); teeth.morphTargetsRelative = true;
  teeth.morphAttributes.position = [new THREE.Float32BufferAttribute(bite.flatMap(i=>
    jaw(mm(position.subarray(3*i,3*i+3)),pack.face[3*i+2]/255).map(v=>v/1000)),3)];
  const jaws = mesh(head,teeth,new THREE.MeshStandardMaterial({ color:'#8d8274',roughness:0.6,vertexColors:true }));
  jaws.castShadow = false;

  const bind = pos.array.slice(), restNormal = g.attributes.normal.array.slice(), lashRest = lash.attributes.position.array.slice();
  const lashMover = faceMover(sex,lashRest), eyeMover = faceMover(sex,Float32Array.from(sockets.flatMap(([x,y])=>[x/1000,y/1000,-0.09])));
  const faces = g.index.array;
  function facets(p) {
    const out = new Float32Array(p.length), u = new THREE.Vector3(), v = new THREE.Vector3(), o = new THREE.Vector3();
    for (let f=0;f<faces.length;f+=3) {
      o.fromArray(p,3*faces[f]); u.fromArray(p,3*faces[f+1]).sub(o); v.fromArray(p,3*faces[f+2]).sub(o);
      u.cross(v);
      for (let k=f;k<f+3;k++) { const i = 3*faces[k]; out[i] += u.x; out[i+1] += u.y; out[i+2] += u.z; }
    }
    for (let i=0;i<out.length;i+=3) {
      const l = Math.hypot(out[i],out[i+1],out[i+2]) || 1;
      for (let d=0;d<3;d++) out[i+d] /= l;
    }
    return out;
  }
  const years = ({ age = 0 }) => Math.round(age/10); let shape = L.face, flat, painted = years(shape);
  function setFace(settings) {
    shape = settings; if (years(shape)!==painted) { painted = years(shape); repaint({ ...L,face:shape }); }
    const move = mover.sculpt(shape), near = local.attributes.position, normal = g.attributes.normal;
    for (let i=0;i<bind.length;i++) { pos.array[i] = bind[i]+move[i]; near.array[i] = rest[i]+move[i]; }
    // Add only the change to the normals, which leaves the join at the neck alone.
    const next = facets(pos.array);
    for (let i=0;i<bind.length;i+=3) {
      const x = restNormal[i]+next[i]-flat[i], y = restNormal[i+1]+next[i+1]-flat[i+1], z = restNormal[i+2]+next[i+2]-flat[i+2];
      const l = Math.hypot(x,y,z) || 1;
      normal.array[i] = x/l; normal.array[i+1] = y/l; normal.array[i+2] = z/l;
    }
    pos.needsUpdate = normal.needsUpdate = true;
    const lashMove = lashMover.sculpt(shape), hairs = lash.attributes.position;
    for (let i=0;i<lashRest.length;i++) hairs.array[i] = lashRest[i]+lashMove[i];
    hairs.needsUpdate = true;
    const eyeMove = eyeMover.sculpt(shape);
    globes.forEach((globe,k)=>{
      globe.position.set(...sockets[k].map((v,d)=>v/1000+eyeMove[3*k+d]));
      globe.scale.setScalar(1+0.0013*shape.size);
    });
    whiskers?.fit();
  }
  // The neck widens with the body. Takes the points and normals of the whole skin.
  function setBody(points,directions) {
    for (let j=0;j<ids.length;j++) for (let d=0;d<3;d++) {
      bind[3*j+d] = points[3*ids[j]+d]; restNormal[3*j+d] = directions[3*ids[j]+d];
      rest[3*j+d] = bind[3*j+d]-origin[d];
    }
    flat = facets(bind);
    setFace(shape);
  }

  function expression(closed,effort,seconds,smile,focus,jaw = 0) {
    const rest = calm.smile*(1-effort); smile = smile<0 ? rest+smile : Math.max(smile,rest);
    const breath = Math.max(0.75*effort,jaw), lid = Math.max(closed,calm.close+Math.max(0.1*effort,0.16*smile,0.14*focus));
    const brow = browWeight(shape.brow,focus);
    [breath,smile,brow,lid].forEach((w,k)=>{ features.morphTargetInfluences[k] = w; });
    lashes.morphTargetInfluences[0] = lid; jaws.morphTargetInfluences[0] = breath;
    jaws.visible = breath>0.05;
    whiskers?.pose(breath,smile);
    eyes.map.offset.set(-restingGaze(seconds)/36,0);
  }
  return { expression,setFace,setBody,setComplexion,face:g,rest };
}
