// Hair for the full-mesh head. The styles are modelled on the drawn skull in runner-head.js.
// Move them to this scalp, keeping each strand's height above the skin. Millimetres from eye level.
import * as THREE from 'three';
import { hairline, CUTS } from './runner-grooming.js';
import { hairGeometry, bangs } from './runner-hair.js';
import { hairMaterial, hairPiece, hairTie, joinNormals, rootTint, section } from './runner-head.js';
import { atlas, drawnToMesh } from './human-head.js';
import { wearHat } from './hats.js';

const { smoothstep:smooth, lerp } = THREE.MathUtils;
const CENTRE = [0,18,8], COLS = 120, ROWS = 80;

// Distance from the middle of the head to the scalp in every direction.
function scalpRadius(points) {
  let grid = new Float32Array(COLS*ROWS);
  const weight = new Float32Array(COLS*ROWS);
  const at = (dx,dy,dz,r) => [(Math.atan2(dx,-dz)/(2*Math.PI)+1)*COLS,Math.min(ROWS-1.001,Math.acos(dy/r)/Math.PI*(ROWS-1))];
  for (const p of points) {
    const [dx,dy,dz] = p.map((v,d)=>v-CENTRE[d]), r = Math.hypot(dx,dy,dz), [u,v] = at(dx,dy,dz,r);
    for (const a of [Math.floor(u),Math.floor(u)+1]) for (const b of [Math.floor(v),Math.floor(v)+1]) {
      const k = b*COLS+a%COLS, w = (1-Math.abs(u-a))*(1-Math.abs(v-b));
      grid[k] += w*r; weight[k] += w;
    }
  }
  grid = grid.map((r,k)=>weight[k]>0.05 ? r/weight[k] : 0);
  // Fill the gaps, such as behind the ears, from the cells around them.
  for (let pass=0;pass<60;pass++) {
    const next = grid.slice();
    for (let j=0;j<ROWS;j++) for (let i=0;i<COLS;i++) {
      const k = j*COLS+i;
      if (grid[k] && weight[k]>0.05) continue;
      let sum = 0, n = 0;
      for (const q of [j*COLS+(i+1)%COLS,j*COLS+(i+COLS-1)%COLS,Math.max(0,j-1)*COLS+i,Math.min(ROWS-1,j+1)*COLS+i]) {
        if (grid[q]) { sum += grid[q]; n++; }
      }
      if (n) next[k] = sum/n;
    }
    grid = next;
  }
  return (dx,dy,dz,r) => {
    const [u,v] = at(dx,dy,dz,r), i = Math.floor(u), j = Math.floor(v), q = (b,a)=>grid[b*COLS+a%COLS];
    return lerp(lerp(q(j,i),q(j,i+1),u-i),lerp(q(j+1,i),q(j+1,i+1),u-i),v-j);
  };
}

const scalps = {};
function drawnScalp() {
  if (scalps.drawn) return scalps.drawn;
  const points = [];
  for (let y=-108;y<=122;y+=2) {
    const [w,front,back] = section(y);
    for (let i=0;i<144;i++) {
      const a = Math.PI*i/72;
      points.push([w*Math.sin(a),y,(back-front-(front+back)*Math.cos(a))/2]);
    }
  }
  return scalps.drawn = scalpRadius(points);
}

// Loose hair hangs from the scalp and moves more towards its ends: sideways, and up and back.
// Two shapes carry both, so its shadow moves with it. Metres from eye level.
export function swayShapes(position) {
  const side = new Float32Array(position.length), back = new Float32Array(position.length);
  for (let i=0;i<position.length;i+=3) {
    const drop = Math.max(0,-0.035-position[i+1]), k = drop*drop/(drop+0.07);
    side[i] = 0.3*k; side[i+1] = 0.02*k;
    back[i+1] = 0.1*k; back[i+2] = 0.34*k;
  }
  return [side,back];
}

// In steps, see human-model.js.
export function* humanHair({ sex,L,face,rest,head,mesh,hair,trim }) {
  const style = L.hairStyle, holder = { tail:null,loose:null };
  const points = [];
  for (let i=0;i<rest.length;i+=3) points.push([1000*rest[i],1000*rest[i+1],1000*rest[i+2]]);
  const isEar = ([x,y,z]) => Math.abs(x)>70 && y<16 && y>-52 && z>-30;
  if (style!=='shaved') {
    // Tint the scalp under the roots so partings and edges never show bare skin.
    const colour = face.attributes.color, skin = new THREE.Color(L.skin);
    for (const [i,p] of points.entries()) {
      if (isEar(p)) continue;
      const [x,y,z] = p, k = 0.92*smooth(atlas(sex,x,y)[1]-hairline(Math.atan2(x,-z),style,L.cap),4,20)*smooth(y,-45,0);
      if (k>0) colour.setXYZ(i,...['r','g','b'].map((c,d)=>
        colour.getComponent(i,d)*lerp(1,0.8*hair.color[c]/Math.max(0.02,skin[c]),k)));
    }
  }
  if (style==='shaved' && !L.cap) return holder;

  const from = drawnScalp(), to = scalps[sex] ??= scalpRadius(points.filter(p=>!isEar(p)));
  function onScalp(x,y,z) {
    const d = [x,y,z].map((v,k)=>v-CENTRE[k]), r = Math.hypot(...d) || 1, rise = r-from(...d,r)+0.7;
    const [mx,my] = drawnToMesh(sex,x,y), e = [mx-CENTRE[0],my-CENTRE[1],d[2]], l = Math.hypot(...e) || 1;
    const k = (to(...e,l)+rise)/l;
    return e.map((v,i)=>CENTRE[i]+v*k);
  }
  // Below the ears hair hangs, so it keeps the shift of the strand above it.
  const above = (x,y,z) => { const top = Math.max(y,-38), [a,b,c] = onScalp(x,top,z); return [a,b+y-top,c]; };
  function fit(x,y,z) {
    const [a,level,c] = above(x,y,z), top = Math.max(y,-38), b = level-y+top;
    // Loose hair passes behind the ear, never through its hollow. A bob covers the whole ear.
    const ear = smooth(-b,-7,3)*(1-smooth(-b,40,56))*(1-smooth(c,12,26))*smooth(c,-26,-12)*(1-smooth(Math.abs(a),90,97));
    return [a*(1-0.13*ear+0.035*smooth(Math.abs(a),88,95)),level,c];
  }
  // The change is smooth, so the sculpted normals and fibre directions still hold.
  function refit(g,to = fit) {
    const p = g.attributes.position;
    for (let i=0;i<p.count;i++) p.setXYZ(i,...to(1000*p.getX(i),1000*p.getY(i),1000*p.getZ(i)).map(v=>v/1000));
    p.needsUpdate = true;
    return g;
  }
  if (L.cap) wearHat(L,g=>refit(g,above),mesh,head);
  if (style==='shaved') return holder;
  hairMaterial(hair,style,true);
  hair.side = THREE.DoubleSide; // the far temple shows the inside of the lifted edge
  const tint = rootTint(new THREE.Color(L.skin),hair.color);
  yield; const crown = hairGeometry(style,L.cap,216,40,tint,section,joinNormals); yield;
  mesh(head,refit(crown),hair).name = 'hair'; yield;
  if (CUTS[style].bangs && !L.cap) mesh(head,refit(bangs(CUTS[style].bangs,section)),hair).name = 'hair';
  const piece = hairPiece(style,L.cap,true);
  if (!piece) return holder;
  if (!piece.at) {
    const g = refit(piece.geometry);
    g.morphTargetsRelative = true;
    g.morphAttributes.position = swayShapes(g.attributes.position.array).map(m=>new THREE.BufferAttribute(m,3));
    holder.loose = mesh(head,g,hair); holder.loose.name = 'hair';
    return holder;
  }
  const at = fit(...piece.at).map(v=>v/1000);
  if (piece.swings) {
    const tail = holder.tail = new THREE.Group(); head.add(tail); tail.position.set(...at);
    mesh(tail,piece.geometry,hair).name = 'hair';
    hairTie(mesh,tail,trim,style);
  } else {
    const knot = mesh(head,piece.geometry,hair,...at);
    knot.name = 'hair'; knot.scale.setScalar(piece.scale);
  }
  return holder;
}
