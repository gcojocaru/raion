// Local forward is -Z. Sculpt and paint in millimetres relative to eye level.
import * as THREE from 'three';
import { CUTS, beardField, beardU, brow, hairline, hairShadow, hairlineMask, shadeHair, shapeBeard } from './runner-grooming.js';
import { bodySurfaceMap, shadeSkin, skinDetailMap, skinSurface, faceU, shade } from './runner-skin.js';
import { earPoint, IRIS, breathMotion, smileMotion, focusMotion, browWeight, lipLine, faceRelief, nostrilOffset, readComplexion, readFace, sculptFace } from './runner-face.js';
import { makeWhiskers } from './runner-beard.js';
import { addWisps, combHair, hairGeometry, isParted, longGrain, blendLongHair, plait, strandKind, strands } from './runner-hair.js';
import { mouthInterior, paintLips } from './runner-mouth.js';
import { sunglasses } from './runner-shades.js';
import { makeEyes } from './runner-eyes.js';
import { seeded } from './seeded.js';
import { makeTex, sharedTex } from './canvas-texture.js';
import { BEARDS } from './character.js';

// Height, half width, depth in front of and behind the ears.
const skull = [
  [-110,0,67,-67],[-107,17,83,-41],[-101,29,91,-15],[-90,44,94,4],
  [-76,56,94,22],[-62,62,97,41],[-40,67,100,66],[-19,73,100,86],[0,74,98,97],
  [21,76,101,103],[47,76,98,103],[69,73,88,95],[91,62,69,82],
  [109,43,42,62],[118,25,19,42],[121,14,4,27],[122,0,-12,12]
];
export function section(y) {
  y = Math.min(122,y);
  const i = Math.max(1,skull.findIndex(row => row[0]>=y));
  const a = skull[i-1], b = skull[i], t = (y-a[0])/(b[0]-a[0]);
  // Cubic Hermite interpolation avoids a visible crease between slices.
  const prev = skull[Math.max(0,i-2)], next = skull[Math.min(skull.length-1,i+1)];
  return [1,2,3].map(k => {
    const dy = b[0]-a[0];
    const slopeA = dy*(b[k]-prev[k])/(b[0]-prev[0]);
    const slopeB = dy*(next[k]-a[k])/(next[0]-a[0]);
    return THREE.MathUtils.lerp(a[k],b[k],t*t*(3-2*t)) + t*(1-t)*((1-t)*slopeA-t*slopeB);
  });
}

function faceDepth(x,y) {
  const [width,front,back] = section(y);
  const f = Math.sqrt(1-(x/width)**2);
  return (back-front-(front+back)*f)/2-f*faceRelief(x,y);
}

// The denser front half carries the features. Paint is projected from the
// front so the landmarks on the texture coincide with the sculpted surface.
function faceGeometry(n,rows,look = null,beard = false) {
  const expressive = !!look;
  const shadow = expressive && look.hairStyle!=='shaved';
  const frontCount = n*3/4, stride = n+1;
  const arcAt = i=>i<=frontCount ? i/frontCount : 1+(i-frontCount)/(n-frontCount);
  const roots = [], colours = [];
  if (shadow) for (let i=0;i<=n;i++) {
    const a = Math.PI*(arcAt(i)-0.5);
    const angle = a>Math.PI ? a-2*Math.PI : a;
    roots.push([angle,hairline(angle,look.hairStyle,look.cap)]);
  }
  const whiskers = [];
  const vertices = [], uv = [], indices = [];
  // Keep a few closely spaced rings along the lip line on the detailed
  // face. They separate as the jaw opens without stretching the cheeks.
  let levels = Array.from({length:rows+1},(_,i)=>THREE.MathUtils.lerp(skull[0][0],skull.at(-1)[0],i/rows));
  const upperLip = -59.84;
  if (expressive) {
    // Concentrate samples under the nose without changing the grid
    // stride or the UV seams used by the jaw and whiskers.
    levels = levels.filter(y=>Math.abs(y+60)>3 && Math.abs(y+37)>8 && Math.abs(y+1)>14)
      .concat([-63,-61.5,-60.78,-60.16,upperLip,-59.22,-58.5,-57],
        Array.from({length:25},(_,i)=>-45+i*2/3),
        Array.from({length:29},(_,i)=>-15+i)).sort((a,b)=>a-b);
  }
  // The two innermost rings coincide only between the mouth corners.
  // They separate there under effort, leaving the cheeks continuous.
  const half = Math.round(frontCount*Math.asin(24/section(-60)[0])/Math.PI);
  const upperRow = levels.indexOf(upperLip);
  const upper = upperRow*stride+frontCount/2-half;
  const mouth = { lower:upper-stride,upper,columns:2*half+1 };
  for (const [row,level] of levels.entries()) {
    const seam = row===upperRow || row===upperRow-1;
    const slice = section(level);
    const focus = expressive ? 1-THREE.MathUtils.smoothstep(Math.abs(level+37),7,21) : 0;
    const centre = seam ? section(-60) : slice;
    for (let i=0;i<=n;i++) {
      let arc = arcAt(i);
      if (focus && i<frontCount) {
        const u = arc-0.5;
        arc -= focus*0.69*u*(1-4*u*u)*Math.exp(-((u/0.175)**2));
      }
      const a = arc*Math.PI;
      // Coincide only at the lips. Using the same cross section out
      // to the ears leaves a horizontal crease across both cheeks.
      const blend = seam ? THREE.MathUtils.smoothstep(Math.abs(i-frontCount/2)-half,0,6) : 1;
      const [w,front,back] = blend===1 ? slice : centre.map((v,k)=>THREE.MathUtils.lerp(v,slice[k],blend));
      const x = -w*Math.cos(a), f = Math.sin(a);
      const lip = expressive && i<frontCount ? 1-THREE.MathUtils.smoothstep(Math.abs(x),23,43) : 0;
      const y = seam && Math.abs(i-frontCount/2)<=half ? lipLine(x) : level+lip*(60+lipLine(x))*Math.exp(-(((level+60)/7)**2));
      const z = (back-front-(front+back)*f)/2 - (i<=frontCount ? f*faceRelief(x,y) : 0);
      const [lift,recess] = i<=frontCount ? nostrilOffset(x,y) : [0,0];
      vertices.push(x/1000,(y+lift)/1000,(z+recess)/1000);
      if (shadow) {
        const [angle,line] = roots[i];
        const light = hairShadow(line-y,angle,look.hairStyle,look.cap);
        colours.push(light,light,light);
      }
      uv.push(faceU(x,w,arc),0.5+y/256);
      if (beard) whiskers.push(beardU(arc),0.8+y/160);
      const j = row*stride+i;
      if (row===upperRow && j>=upper && j<upper+2*half) continue;
      if (row && i<n) indices.push(j-stride,j,j+1-stride,j,j+1,j+1-stride);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(indices); g.computeVertexNormals();
  joinNormals(g,n,stride);
  if (shadow) g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  if (beard) g.setAttribute('beardUV',new THREE.Float32BufferAttribute(whiskers,2));
  if (expressive) {
    g.userData.mouth = mouth;
    expressionShapes(g,n,stride);
  }
  return g;
}

// Build the three targets once in reference space. Reuse topology and
// compute normals before converting positions to relative displacements.
function expressionShapes(face,n,stride) {
  const rest = face.attributes.position;
  face.morphTargetsRelative = true;
  face.morphAttributes.position = [];
  face.morphAttributes.normal = [];
  for (const motion of [breathMotion,smileMotion,focusMotion]) {
    const target = new THREE.BufferGeometry(), pos = rest.clone();
    target.setIndex(face.index);
    target.setAttribute('position',pos);
    for (let i=0;i<pos.count;i++) {
      const x = 1000*rest.getX(i), y = 1000*rest.getY(i), z = 1000*rest.getZ(i);
      if (z>=0) continue;
      const depth = THREE.MathUtils.smoothstep(-z,0,65);
      const [dx,dy,dz] = motion(x,y,z,i<face.userData.mouth.upper);
      pos.setXYZ(i,(x+depth*dx)/1000,(y+depth*dy)/1000,(z+depth*dz)/1000);
    }
    target.computeVertexNormals();
    joinNormals(target,n,stride);
    for (const name of ['position','normal']) {
      const delta = target.attributes[name], base = face.attributes[name];
      for (let i=0;i<delta.array.length;i++) delta.array[i] -= base.array[i];
      face.morphAttributes[name].push(delta);
    }
  }
}

function makeMouth(head,mesh,face) {
  const [breath,smile] = face.morphAttributes.position;
  const { colours,indices,motion,fit,track } = mouthInterior(face.userData.mouth,breath.array);
  const g = new THREE.BufferGeometry();
  const position = new THREE.BufferAttribute(new Float32Array(motion.length),3);
  g.setAttribute('position',position);
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.setIndex(indices);
  g.morphTargetsRelative = true;
  g.morphAttributes.position = [motion,track(smile.array)].map(data=>new THREE.Float32BufferAttribute(data,3));
  const inside = mesh(head,g,new THREE.MeshLambertMaterial({ vertexColors:true }));
  inside.name = 'mouth';
  inside.castShadow = false;
  return {
    fit() {
      // Derive normals with the jaw open. The lining folds back on
      // itself at rest and would give degenerate normals there.
      fit(face.attributes.position.array,position.array);
      for (let i=0;i<motion.length;i++) position.array[i] += motion[i];
      g.computeVertexNormals();
      fit(face.attributes.position.array,position.array);
      position.needsUpdate = true;
      g.boundingSphere = null;
    },
    pose(effort,smile) {
      inside.visible = effort>0;
      inside.morphTargetInfluences[0] = effort;
      inside.morphTargetInfluences[1] = smile;
      inside.material.color.setScalar(0.1+0.9*effort);
    }
  };
}

// Both copies of a UV seam need the same lighting normal.
export function joinNormals(g,end,step,limit = Infinity) {
  const normal = g.attributes.normal, v = new THREE.Vector3(), other = new THREE.Vector3();
  for (let i=0,j=end;j<normal.count && i<limit;i+=step,j+=step) {
    v.fromBufferAttribute(normal,i).add(other.fromBufferAttribute(normal,j)).normalize();
    normal.setXYZ(i,v.x,v.y,v.z);
    normal.copyAt(j,normal,i);
  }
}

export function irisPalette(key) {
  return Object.hasOwn(IRIS,key) ? IRIS[key] : IRIS.brown;
}

// The lines of age, for `k` from 0 to 1. Where the folds are, ageMotion in runner-face.js folds the skin too.
function wrinkles(ctx,k) {
  const random = seeded(77), line = (path,wide,much)=>{
    // A soft valley with a fine crease in it.
    for (const [w,a] of [[5*wide,0.09],[2.4*wide,0.12],[0.6*wide,0.24]]) { ctx.lineWidth = w; ctx.strokeStyle = `rgba(74,30,20,${a*much*k})`; ctx.stroke(new Path2D(path)); }
  };
  ctx.lineCap = 'round';
  for (const [i,y] of [-27,-34,-41.5,-49].entries()) line(`M${-38+3*i} ${y+3} Q-22 ${y-2.5} -7 ${y+1} T${14+i} ${y-0.5} T${39-2*i} ${y+2.5}`,1,0.85-0.12*i);
  for (const side of [-1,1]) {
    ctx.save(); ctx.scale(side,1);
    line('M4.6 -9 Q6.4 -15 4.4 -22',0.9,0.9);
    for (const end of ['58 -9','61 -4','61 2','57 8']) line(`M49 0 Q54 ${end.split(' ')[1]*0.5} ${end}`,0.55,0.8);
    shade(ctx,31,12,15,5,`rgba(92,42,52,${0.3*k})`); shade(ctx,30,8.5,12,3,`rgba(255,226,196,${0.2*k})`);
    line('M17 9 Q29 20.5 46 12',1,0.85); line('M21 6 Q31 13 43 8',0.6,0.6);
    line('M17.5 33 Q26.5 41 29.5 65',1.5,1.15); line('M27 66 Q30.5 75 30 84',1.2,0.6);
    line('M51 28 Q50 46 44 60',0.8,0.45); line('M43 24 Q42 38 37 49',0.7,0.35);
    for (let x=2.5;x<17;x+=3.2) line(`M${x} ${48+0.05*x*x} L${x*0.96} 54`,0.45,0.55);
    ctx.restore();
  }
  shade(ctx,0,30,13,9,`rgba(170,50,44,${0.22*k})`);
  for (let i=0;i<46;i++) { const x = (random()<0.5 ? -1 : 1)*(36+28*random()), y = -50+92*random(), r = 0.6+2.6*random()**3; shade(ctx,x,y,1.9*r,1.4*r,`rgba(104,58,30,${(0.12+0.24*random())*k})`); }
}
function complexion(ctx,L,closed,separateEyes=false) {
  ctx.save();
  const {width,height} = ctx.canvas;
  ctx.fillStyle = L.skin; ctx.fillRect(0,0,width,height);
  ctx.translate(width/2,height/2); ctx.scale(width/192,height/256);
  const browColour = new THREE.Color(L.hair).lerp(new THREE.Color('#382522'),0.48).multiplyScalar(0.72);
  // The skin under the brows takes their colour.
  const under = '#'+browColour.getHexString()+'58';
  function fill(path,colour) {
    ctx.fillStyle = colour; ctx.fill(new Path2D(path));
  }
  // Keep the chosen complexion under the flush on the nose and cheeks.
  ctx.globalCompositeOperation = 'soft-light';
  shade(ctx,0,28,22,25,'#d6474380');
  shade(ctx,0,3,9,24,'#f3c39641');
  shade(ctx,0,67,29,19,'#a1483924');
  shade(ctx,0,-31,54,30,'#ffc58048');
  for (const side of [-1,1]) {
    shade(ctx,side*43,24,35,29,'#ce504766');
    shade(ctx,side*57,-3,17,25,'#62495128');
    shade(ctx,side*30,10,22,8,'#603d521e');
    shade(ctx,side*28,29,14,19,'#f1977748');
    shade(ctx,side*48,48,16,16,'#4935321a');
    shade(ctx,side*18,86,22,23,'#d5ae8854');
    shade(ctx,side*11,22,6,17,'#702e2929');
    shade(ctx,side*27,8,22,9,'#4024371b');
    shade(ctx,side*37,15,17,8,'#ffdab838');
    shade(ctx,side*51,55,28,26,'#60475530');
  }
  // A shaved chin still looks cooler than the cheeks.
  if (L.body!=='female') for (const [x,y,w,h] of [[0,80,40,26],[-38,62,22,30],[38,62,22,30],[0,50,24,7]]) shade(ctx,x,y,w,h,'#48525c3a');
  if (width>384) {
    // Diffuse colour patches under the independently adjustable surface detail.
    const random = seeded(319);
    for (let i=0;i<1200;i++) {
      const x = 140*random()-70, y = 157*random()-61;
      const r = 0.55+4.7*random()**3;
      shade(ctx,x,y,r,r*0.8,random()<0.55 ? '#862a1e10' : '#ffd3900e');
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  if (L.cap) shade(ctx,0,-49,90,47,'#30192844');
  shade(ctx,0,38,18,6,'#42170e38');
  shade(ctx,0,75,21,6,'#5a201042');
  shade(ctx,0,88,20,10,'#ffcead15');
  shade(ctx,0,59,31,14,'#8e383639');
  ctx.globalAlpha = L.body==='female' ? 0.95 : 0.55; paintLips(ctx,width>384); ctx.globalAlpha = 1;
  shade(ctx,0,66,13,2.2,'#fff1de24');
  shade(ctx,0,48,4.7,8,'#4317132e');
  for (const side of [-1,1]) {
    ctx.save(); ctx.scale(side,1);
    shade(ctx,44,27,29,22,'#b957480c');
    shade(ctx,32,-5,27,14,'#411b1155');
    shade(ctx,46,17,18,7,'#f8c8a525');
    shade(ctx,15,17,6,16,'#632e2222');
    shade(ctx,26,40,11,15,'#ffb9931c');
    shade(ctx,26,59,6,6,'#61272023');
    shade(ctx,33,70,13,15,'#572a2421');
    shade(ctx,32,7,22,7,'#79321b34');
    shade(ctx,27,10,15,4,'#51232124');
    shade(ctx,20,47,8,15,'#63251a26');
    shade(ctx,16,3,6,4,'#762b204f');
    shade(ctx,49,1,6,4,'#491c1954');
    shade(ctx,34,5,19,2.4,'#6c352a3a');
    shade(ctx,31,-7,22,4,'#39171c40');
    shade(ctx,33,-5,14,1.6,'#ffe3be3b');
    shade(ctx,41,28,23,18,'#e7816524');
    shade(ctx,50,51,19,22,'#4b291c12');
    ctx.lineWidth = 0.62;
    ctx.strokeStyle = '#52211310';
    ctx.stroke(new Path2D('M19 6 Q26 14 36 11'));
    shade(ctx,31,10,15,3.2,'#ffe1c21c');
    // Warm reflected light along the wing and a soft occlusion
    // gradient under the rim, painted in the original skin coordinates.
    shade(ctx,13,33,6,5,'#ffbd9646');
    shade(ctx,10,39,9,4,'#47150e65');
    shade(ctx,9,38.8,6.4,3.1,'#34130883');
    fill('M4.6 39 C5.3 36.4 9.4 35.8 13.8 38.6 C12.8 40.4 6 40.85 4.6 39','#340e0ba6');
    shade(ctx,9,38.8,5.3,2.5,'#1e0b08c2');
    shade(ctx,10,40.8,6.5,1.55,'#ffc09e6c');
    shade(ctx,18.5,34,4,7,'#43191744');
    shade(ctx,15,29,4.5,3,'#51191828');
    shade(ctx,24,60,5,4,'#34171230');
    shade(ctx,4,48,3,7,'#ffd1ab23');
    if (!separateEyes) {
      // At full closure the lid traces the lower rim exactly.
      const lid = 'M17 1 Q'+(29+6*closed)+' '+(-12+20*closed)+' 47 -1';
      const opening = new Path2D(lid+' Q35 8 17 1');
      const white = ctx.createRadialGradient(32,2,4,32,2,16);
      white.addColorStop(0,'#e1d5c9'); white.addColorStop(1,'#956d5d');
      ctx.fillStyle = white; ctx.fill(opening);
      ctx.save(); ctx.clip(opening);
      const iris = ctx.createRadialGradient(32,-1,0,32,-1,6);
      const [inner,colour,edge] = irisPalette(L.iris);
      iris.addColorStop(0.45,'#130f12'); iris.addColorStop(0.54,inner);
      iris.addColorStop(0.79,colour); iris.addColorStop(1,edge);
      ctx.fillStyle = iris; ctx.beginPath(); ctx.arc(32,-1,6,0,Math.PI*2); ctx.fill();
      shade(ctx,32,-5,22,5,'#210f0acd');
      shade(ctx,32-side*2,-2,1.7,1.7,'#ffffff');
      shade(ctx,32+side*2,1,0.9,0.9,'#ffffffaa');
      ctx.restore();
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#2c1917'; ctx.stroke(new Path2D(lid));
    }
    shade(ctx,31,-7,18,2.7,'#511e1756');
    ctx.strokeStyle = '#54271936'; ctx.lineWidth = 0.42;
    ctx.stroke(new Path2D('M18 -4 Q31 -13 48 -4'));
    shade(ctx,34,6,15,1.5,'#ffe1c42e');
    shade(ctx,32,-16,26,7,'#2a131940');
    shade(ctx,31,-18,22,4.9,under);
    shade(ctx,22,-15,11,4.8,under);
    brow(ctx,'#'+browColour.getHexString(),side,L.body==='female' ? 0.48 : 0.8);
    ctx.restore();
  }
  if (L.face?.age>0) wrinkles(ctx,L.face.age/100);
  ctx.restore();
}

// Height, half width, half depth and centre behind the ears or hair tie
// in millimetres. Bury the top of the loose hair inside the crown.
const profiles = {
  long:[[89,41,47,17],[70,63,70,22],[42,75,76,30],[15,81,75,39],
    [-17,84,70,48],[-53,85,61,65],[-94,89,53,88],[-128,94,46,105],
    [-164,96,37,117],[-188,90,22,126],[-198,87,0,128]],
  // Short over the ears and long down the nape.
  mullet:[[89,41,47,17],[70,63,70,22],[42,74,68,34],[15,77,56,50],[-17,75,45,62],
    [-53,72,39,72],[-88,69,33,83],[-114,65,25,93],[-130,60,13,100],[-137,56,0,103]],
  bob:[[89,41,47,17],[70,63,70,22],[42,80,80,27],[15,99,84,32],
    [-17,103,83,36],[-45,96,78,40],[-68,86,70,40],[-84,79,62,36],[-90,74,56,34]],
  wavy:[[89,41,47,17],[70,63,70,22],[42,75,76,30],[15,81,75,39],
    [-17,85,70,49],[-53,93,65,65],[-94,100,60,86],[-128,104,53,102],
    [-160,102,43,113],[-180,95,28,120],[-190,91,0,122]],
  bun:[[52,0,0,0],[48,24,22,0],[37,39,37,1],[18,49,47,2],[0,51,50,3],
    [-18,49,47,2],[-37,39,37,1],[-48,24,22,0],[-52,0,0,0]],
  ponytail:[[28,0,0,-23],[19,33,28,-15],[4,33,30,3],[-10,25,24,14],
    [-16,24,24,17],[-24,28,28,20],[-44,36,35,22],[-73,38,36,20],
    [-105,35,32,13],[-149,28,26,14],[-184,21,18,24],[-207,13,10,39],[-223,0,0,53]]
};

export function locks(style,detail) {
  const profile = profiles[CUTS[style].falls ?? style], long = !!CUTS[style].falls, parted = isParted(style,false), wavy = style==='wavy' || style==='mullet' || style==='fringe';
  const n = detail ? (long ? 192 : 96) : 32;
  // Round the silhouette between the control rings, especially at
  // the bun and around the elastic where the ponytail narrows.
  let rings = profile;
  if (detail || wavy) {
    const curve = new THREE.CubicInterpolant(profile.map((_,i)=>i),profile.flat(),4);
    rings = Array.from({ length:(profile.length-1)*3+1 },(_,i)=>curve.evaluate(i/3).slice());
  }
  const points = [], uv = [], fade = [], colours = [], indices = [];
  for (const [j,[y,w,d,z]] of rings.entries()) {
    const t = j/(rings.length-1);
    const fall = long ? THREE.MathUtils.smoothstep(-y,-19,43) : 1, ripple = wavy ? THREE.MathUtils.smoothstep(-y,-5,60) : 0;
    for (let i=0;i<=n;i++) {
      const a = 2*Math.PI*i/n;
      // Neighbouring locks of wavy hair bend a little out of step.
      const bend = ripple*Math.sin(y/12+1.5*Math.sin(3*a)+0.7*Math.sin(8*a));
      const comb = a+(style==='bun' ? 1.8*t : 0.12*Math.sin(5*t+2*a))+0.075*bend;
      const wave = Math.sin(13*comb)+0.6*Math.cos(21*comb+1);
      // Close the tip on a point or on a shared wavy edge for loose hair.
      const spread = 1+(d ? (0.007+0.011*fall)*wave : 0)+(d ? 0.034*bend : 0);
      const tips = long ? (style==='bob' ? 0.3 : 1)*(7*Math.sin(13*a)+6*Math.sin(5*a))*t**4 : 0;
      const x = w*spread*Math.sin(a), depth = z-d*spread*Math.cos(a);
      points.push(x/1000,(y+tips)/1000,depth/1000);
      let tone = 0.95+0.07*wave;
      if (long) {
        const [u,v,root] = longGrain(x,y,depth,parted), turn = parted ? Math.PI-Math.abs(Math.PI-comb) : comb;
        tone = THREE.MathUtils.lerp(root,tone,fall);
        const wrap = a>Math.PI && !parted ? 2 : 0;
        uv.push(THREE.MathUtils.lerp(u+wrap,1+turn/Math.PI,fall),v);
      } else uv.push(comb/Math.PI,1-t);
      colours.push(tone,tone,tone);
      // The ends thin out into single strands.
      if (detail) fade.push(3*i/n,style==='bun' ? 1 : 1-0.9*THREE.MathUtils.smoothstep(t,style==='bob' ? 0.86 : 0.72,1));
      const k = j*(n+1)+i;
      if (i && j) indices.push(k-n-2,k-n-1,k-1,k-1,k-n-1,k);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  if (detail) g.setAttribute('uv1',new THREE.Float32BufferAttribute(fade,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.setIndex(indices); g.computeVertexNormals();
  if (detail) combHair(g);
  if (long) blendLongHair(g);
  joinNormals(g,n,n+1);
  if (detail && style!=='bun') addWisps(g,{ columns:n,rows:rings.length-1,at:(c,r)=>r*(n+1)+c,count:long ? 460 : 160,length:long ? [45,95] : [40,80],lift:long ? 3.6 : 2.4,random:seeded(311) });
  return g;
}

// The hair beyond the scalp: loose locks, or a piece fixed where the hair gathers, in
// millimetres from eye level. `swings` marks a tail that moves with the run.
export function hairPiece(style,cap,detail) {
  if (CUTS[style].falls) return { geometry:locks(style,detail) };
  if (style==='bun') return { geometry:locks('bun',detail),at:[0,cap ? 34 : 88,cap ? 113 : 95],scale:1 };
  if (style==='top knot') return cap ? null : { geometry:locks('bun',detail),at:[0,141,17],scale:0.56 };
  if (style==='ponytail' || style==='braid') return {
    geometry:style==='braid' ? plait(detail) : locks('ponytail',detail),at:[0,22,105],scale:1,swings:true };
  return null;
}
export function hairTie(mesh,parent,trim,style) {
  const thin = style==='braid';
  mesh(parent,new THREE.TorusGeometry(thin ? 0.019 : 0.025,0.005,8,36),trim,0,-0.015,thin ? 0.011 : 0.017).rotation.x = Math.PI/2-0.3;
}

// A single neutral face texture for the pack. Each instance supplies
// its skin colour. Use fewer cross sections than the close-up model.
export function packHead() {
  const map = makeTex(384,512,ctx => complexion(ctx,{ skin:'#ffffff',hair:'#382624' },0));
  return { geometry:faceGeometry(16,16),hair:hairGeometry('short',false,20,6,null,section,joinNormals),map };
}

// The cap follows the temples and sits lower at the nape. The crown has
// one seam at the back so the front panel can carry the collection print.
export function runningCap(head,L,ghost,mesh,shorts) {
  const n = 56, points = [], uv = [], indices = [];
  const rings = [[49,85,107],[54,87,109],[68,88,110],[86,87,109],
    [101,83,104],[116,75,95],[128,62,80],[138,45,60],[144,25,34],[146,0,0]];
  for (const [y,w,d] of rings) {
    for (let i=0;i<=n;i++) {
      const a = 2*Math.PI*i/n, back = Math.cos(a), j = points.length/3;
      const dip = (5+12*back)*(146-y)/97;
      points.push(w*Math.sin(a)/1000,(y-dip)/1000,(d*back+4)/1000);
      uv.push(i/n,(y-49)/97);
      if (i && j>n) indices.push(j-n-2,j-n-1,j-1,j-1,j-n-1,j);
    }
  }
  const crown = new THREE.BufferGeometry();
  crown.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  crown.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  crown.setIndex(indices); crown.computeVertexNormals();
  const cloth = ghost ? shorts : new THREE.MeshStandardMaterial({ roughness:0.92,
    map:makeTex(512,128,ctx => {
      const print = L.kitPrint?.(L.brand,L.shorts);
      ctx.fillStyle = L.shorts; ctx.fillRect(0,0,512,128);
      ctx.fillStyle = '#0003'; ctx.fillRect(0,115,512,13);
      for (const x of [0,102,190,322,410,511]) {
        ctx.fillStyle = '#0004'; ctx.fillRect(x,0,2,116);
        ctx.fillStyle = '#ffffff26'; ctx.fillRect(x+2,0,1,116);
      }
      ctx.fillStyle = '#0005';
      for (let y=16;y<96;y+=6) for (let x=12+y%12/3;x<186;x+=6) {
        ctx.fillRect(x,y,2,3); ctx.fillRect(512-x,y,2,3);
      }
      ctx.fillStyle = print?.ink ?? '#dbff5d';
      ctx.fillRect(0,103,62,4); ctx.fillRect(450,103,62,4);
      if (print) L.paintMark(ctx,L.brand,print.ink,256,78,59,45);
      else ctx.fill(new Path2D('M235 94 L251 71 H263 L247 94 Z M252 94 L268 71 H277 L261 94 Z'));
    }) });
  mesh(head,crown,cloth);

  // Sweep the visor between a curved headband and a rounded leading edge.
  const brim = new THREE.BoxGeometry(2,0.004,1,32,1,5);
  const pos = brim.attributes.position;
  for (let i=0;i<pos.count;i++) {
    const x = Math.sin(pos.getX(i)*Math.PI/2), t = 0.5-pos.getZ(i);
    const z = THREE.MathUtils.lerp(-0.092+0.069*x*x,-0.111-0.074*Math.sqrt(1-x*x),t);
    pos.setXYZ(i,0.083*x*(1-0.056*t),0.062+pos.getY(i)-0.014*x*x-0.019*t,z);
  }
  brim.computeVertexNormals();
  mesh(head,brim,shorts);
}

function earShape(side,detailed) {
  const n = detailed ? 80 : 28;
  const g = new THREE.SphereGeometry(1,n,detailed ? 64 : 24), pos = g.attributes.position, colours = [];
  for (let i=0;i<pos.count;i++) {
    const [x,y,z,red,green,blue] = earPoint(side*pos.getX(i),pos.getY(i),pos.getZ(i));
    colours.push(red,green,blue);
    pos.setXYZ(i,side*x/1000,y/1000,z/1000);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.computeVertexNormals();
  joinNormals(g,n,n+1);
  return g;
}

// The painted skin with its surface detail and facial hair. human-head.js wraps the
// same material around the full mesh.
// `photos`: the layers of the photo of the skin and the brows, see setFace in human-head.js. Without them the face is painted.
export function faceSkin(L,{ detailed = true,separateEyes = true,sweat,hair,photos }) {
  const face = new THREE.MeshStandardMaterial(photos ? { color:L.skin } : {
    map:makeTex(detailed ? 768 : 384,detailed ? 1024 : 512,ctx => complexion(ctx,L,0,separateEyes)),roughness:0.55
  });
  const controls = detailed && new THREE.Vector4();
  function setComplexion(settings) {
    if (!controls) return;
    const { pores,freckles,lines,shine } = readComplexion(settings);
    controls.set(pores/100,freckles/100,lines/100,shine/100);
  }
  if (detailed) {
    setComplexion(L.complexion);
    face.vertexColors = L.hairStyle!=='shaved';
    face.roughnessMap = sharedTex('skin surface',384,512,skinSurface,false);
    face.bumpMap = sharedTex('skin detail',768,1024,skinDetailMap,false);
    face.roughness = 1;
  }
  const grain = detailed && sharedTex('body surface',256,256,bodySurfaceMap,false);
  if (grain) face.addEventListener('dispose',()=>grain.dispose());
  const beard = BEARDS.includes(L.beard) && L.beard!=='clean';
  const beardColour = L.beardColour && L.beardColour!=='match' ? new THREE.Color(L.beardColour) : hair.color;
  if (beard) {
    const size = detailed ? 1024 : 512;
    const mask = sharedTex('beard '+L.beard,size,size/2,(ctx,w,h)=>beardField(ctx,w,h,L.beard),false);
    mask.wrapT = THREE.ClampToEdgeWrapping;
    face.addEventListener('dispose',()=>mask.dispose());
    shadeSkin(face,sweat,false,{ colour:beardColour,beard:mask },controls,grain,photos);
  } else shadeSkin(face,sweat,false,null,controls,grain,photos);
  return { face,beard,beardColour,setComplexion };
}

export function hairMaterial(hair,style,detailed) {
  hair.vertexColors = true;
  hair.roughness = style==='buzz' ? 0.86 : 0.7;
  if (!detailed) return;
  if (style!=='buzz') shadeHair(hair);
  hair.map = hair.bumpMap = sharedTex('strands '+strandKind(style),2048,512,(ctx,w,h)=>strands(ctx,w,h,style),false);
  hair.bumpScale = 0.1;
  hair.alphaMap = sharedTex('hairline',1536,64,hairlineMask,false);
  hair.alphaMap.channel = 1;
  hair.alphaMap.wrapT = THREE.ClampToEdgeWrapping;
  hair.alphaTest = 0.45;
  hair.alphaToCoverage = true; // strands thinner than a pixel fade instead of flickering
}

// Vertex colours multiply the hair colour. Divide it out to show skin at the roots.
export function rootTint(tint,hair) {
  for (const c of ['r','g','b']) tint[c] /= Math.max(0.001,hair[c]);
  return tint;
}

export function makeHead(neck,L,ghost,{ mesh, skin, skinDetail, sweat, hair, shorts, trim }) {
  const head = new THREE.Group();
  head.name = 'head';
  neck.add(head); head.position.set(0,0.121,-0.03);
  const detailed = skinDetail && !ghost;
  const separateEyes = detailed && !L.shades;
  const { face,beard,beardColour,setComplexion } = ghost ? { face:skin,setComplexion() {} }
    : faceSkin(L,{ detailed,separateEyes,sweat,hair });
  // The fallback face uses a painted blink. The detailed face never repaints.
  let lastLid = 0;
  function blink(amount) {
    const lid = Math.round(amount*6);
    if (ghost || L.shades || lid===lastLid) return;
    lastLid = lid;
    complexion(face.map.image.getContext('2d'),L,lid/6);
    face.map.needsUpdate = true;
  }
  const poseEyes = separateEyes && makeEyes(head,mesh,faceDepth,face.map,irisPalette(L.iris));
  const segments = detailed ? 168 : 80;
  const geometry = faceGeometry(segments,detailed ? 132 : 72,detailed ? L : null,beard);
  const features = mesh(head,geometry,face);
  features.name = 'face';
  const pos = geometry.attributes.position, rest = pos.array.slice();
  if (beard) shapeBeard(rest,geometry.attributes.beardUV.array,L.beard);
  const mouth = detailed ? makeMouth(head,mesh,geometry) : null;
  const whiskers = detailed && beard && L.beard!=='shadow'
    ? makeWhiskers(head,mesh,geometry,L.beard,beardColour) : null;
  let shape;
  function setFace(settings) {
    shape = readFace(settings);
    sculptFace(rest,pos.array,shape);
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
    joinNormals(geometry,segments,segments+1);
    geometry.boundingSphere = null;
    mouth?.fit();
    whiskers?.fit();
  }
  setFace(L.face);
  function expression(closed,effort,idleTime,smile,focus) {
    if (poseEyes) poseEyes(closed,focus,shape,idleTime,smile);
    else blink(closed);
    if (detailed) {
      features.morphTargetInfluences[0] = effort;
      features.morphTargetInfluences[1] = smile;
      features.morphTargetInfluences[2] = browWeight(shape.brow,focus);
      mouth.pose(effort,smile);
      whiskers?.pose(effort,smile);
    }
  }
  const ear = detailed ? shadeSkin(skin.clone(),sweat,true) : skin;
  // A bob covers the ears.
  if (L.hairStyle!=='bob') for (const side of [-1,1]) mesh(head,earShape(side,detailed),ear);
  if (!ghost && L.shades) sunglasses(head,mesh,detailed);
  let tail;
  if (L.hairStyle !== 'shaved') {
    if (!ghost) {
      hairMaterial(hair,L.hairStyle,skinDetail);
    }
    const tint = !ghost && new THREE.Color(L.skin);
    if (tint) rootTint(tint,hair.color);
    mesh(head,hairGeometry(L.hairStyle,L.cap,detailed ? 216 : 72,detailed ? 40 : 22,tint,section,joinNormals),hair);
    const piece = hairPiece(L.hairStyle,L.cap,detailed), at = piece?.at?.map(v=>v/1000) ?? [];
    if (piece?.swings) {
      tail = new THREE.Group(); head.add(tail); tail.position.set(...at);
      mesh(tail,piece.geometry,hair);
      hairTie(mesh,tail,trim,L.hairStyle);
    } else if (piece) mesh(head,piece.geometry,hair,...at).scale.setScalar(piece.scale ?? 1);
  }
  if (L.cap) runningCap(head,L,ghost,mesh,shorts);
  return { head, tail, expression, setFace, setComplexion };
}
