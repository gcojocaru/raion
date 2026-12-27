// Whoever is far away is drawn with fewer triangles. Every mesh keeps its points and gets a second, coarser list of triangles between some of them, and a third for those across the yard, behind the fine one in the same index, so that only the range to draw changes.
// Shadows are never drawn from the fine one: they are too soft to tell.

import * as THREE from 'three';

// How many times as wide as its triangles the cells are in which all points become one, the narrowest cell in metres, and how many corners are too few to bother with a second list, and with a third.
const WIDE = 2.2, LEAST = 0.01, FEW = 7000, FEWEST = 1800;
// Parts up to this radius in metres, such as eyes and shoes, cast no shadow of their own from far away.
const SMALL = 0.17;
// From how far, in metres before a lens of 90 degrees. The way back is a little shorter, so that nobody changes to and fro.
const FAR = 2, FARTHER = 9, BACK = 0.88;
// How wide the cells of the third list are, in metres and at most as a share of a small part, such as an eye. From there on that is about two pixels.
const BROAD = 0.03, PART = 0.6;

// For what does not come with a coarse list of its own (`compact` in human-model.js), such as hair and hats, and for the third list, whose cells are `wide`. Points in one cell that also face the same way and lie on the same part of the picture become the first of them.
export function coarse({ index,attributes:{ position:p,normal:n,uv } },from = index.array,wide = 0) {
  const first = new Map(), to = new Int32Array(p.count).fill(-1), out = []; let long = 0;
  for (let k=0;k<from.length;k+=3) long += Math.hypot(p.getX(from[k])-p.getX(from[k+1]),p.getY(from[k])-p.getY(from[k+1]),p.getZ(from[k])-p.getZ(from[k+1]));
  const cell = wide || Math.max(LEAST,WIDE*long/(from.length/3)), at = v => Math.round(v/cell)+512, part = v => Math.round(v*4) & 63;
  const same = i => {
    if (to[i]>=0) return to[i];
    const place = (at(p.getX(i))*1024+at(p.getY(i)))*1024+at(p.getZ(i)), way = (Math.round(n.getX(i))+1)*9+(Math.round(n.getY(i))+1)*3+Math.round(n.getZ(i))+1;
    const key = (place*27+way)*4096+(uv ? part(uv.getX(i))*64+part(uv.getY(i)) : 0); if (!first.has(key)) first.set(key,i);
    return to[i] = first.get(key);
  };
  const edge = (a,b) => [p.getX(b)-p.getX(a),p.getY(b)-p.getY(a),p.getZ(b)-p.getZ(a)];
  for (let k=0;k<from.length;k+=3) {
    const a = same(from[k]), b = same(from[k+1]), c = same(from[k+2]); if (a===b || b===c || c===a) continue;
    // One that would turn its back on where its points face is turned round, or there would be a hole.
    const [ux,uy,uz] = edge(a,b), [vx,vy,vz] = edge(a,c), faces = (uy*vz-uz*vy)*n.getX(a)+(uz*vx-ux*vz)*n.getY(a)+(ux*vy-uy*vx)*n.getZ(a);
    out.push(a,...faces<0 ? [c,b] : [b,c]);
  }
  return out;
}
// Coarse layers cut corners, so a shirt would show through the jacket over it. From across the yard nothing is drawn of a triangle whose corners all lie under another layer: within DEEP metres of it, with points of that one layer on every side, up to ROUND away. Two that only meet at a neck hide nothing.
const DEEP = 0.03, ROUND = 0.045;
const v = new THREE.Vector3(), n = new THREE.Vector3();
// The points a list uses, each as [x, y, z, normal x, y, z], by the number of the point. Everything that hangs on the same bone is in the same space, and so is all that bends with the body.
function points({ o,g,farther }) {
  const { position,normal } = g.attributes, out = new Map(); if (!o.isSkinnedMesh) o.updateMatrix();
  for (const i of farther) if (!out.has(i)) { v.fromBufferAttribute(position,i); n.fromBufferAttribute(normal,i); if (!o.isSkinnedMesh) { v.applyMatrix4(o.matrix); n.transformDirection(o.matrix); } out.set(i,[v.x,v.y,v.z,n.x,n.y,n.z]); }
  return out;
}
export function uncovered(one,others) {
  const cells = new Map(), at = c => Math.floor(c/ROUND)+512, key = (x,y,z) => (x*1024+y)*1024+z;
  for (const [layer,other] of others.entries()) for (const p of points(other).values()) { p.push(layer); const k = key(at(p[0]),at(p[1]),at(p[2])); if (cells.has(k)) cells.get(k).push(p); else cells.set(k,[p]); }
  const under = new Set(); if (!cells.size) return one.farther;
  for (const [i,[x,y,z,a,b,c]] of points(one)) {
    // Two directions along the surface cut what is around the point into quarters.
    n.set(a,b,c); v.set(Math.abs(a)<0.7 ? 1 : 0,Math.abs(a)<0.7 ? 0 : 1,0).cross(n).normalize(); const [ux,uy,uz] = v, [wx,wy,wz] = n.cross(v), sides = new Uint8Array(others.length); let whole = false;
    for (let e=0;e<27 && !whole;e++) for (const q of cells.get(key(at(x)+e%3-1,at(y)+Math.floor(e/3)%3-1,at(z)+Math.floor(e/9)-1)) ?? []) {
      const dx = q[0]-x, dy = q[1]-y, dz = q[2]-z, up = dx*a+dy*b+dz*c; if (up<=0 || up>DEEP || dx*dx+dy*dy+dz*dz-up*up>ROUND*ROUND || q[3]*a+q[4]*b+q[5]*c<0.5) continue;
      whole ||= (sides[q[6]] |= 1<<(dx*ux+dy*uy+dz*uz>0 ? 2 : 0)+(dx*wx+dy*wy+dz*wz>0 ? 1 : 0))===15;
    }
    if (whole) under.add(i);
  }
  const { farther } = one, out = []; for (let k=0;k<farther.length;k+=3) { const three = farther.slice(k,k+3); if (!three.every(i=>under.has(i))) out.push(...three); }
  return out;
}
// Prepares a body before it is drawn for the first time, a mesh at a time.
export function* thin(root) {
  const meshes = [], layers = []; root.traverse(o=>{ if (o.isMesh) meshes.push(o); });
  for (const o of meshes) {
    const g = o.geometry;
    if (g.userData.closeOnly) continue;
    if (!g.boundingSphere) g.computeBoundingSphere();
    if (o.castShadow && g.boundingSphere.radius<SMALL) o.userData.small = true;
    if (!g.index || g.index.count<FEWEST || g.userData.far || layers.some(l=>l.g===g)) continue;
    const fine = g.index.array, two = o.castShadow && (fine.length>=FEW || !!g.userData.coarse), far = two ? g.userData.coarse ?? coarse(g) : []; yield;
    // What is no surface, such as a beard, brings a list of its own.
    const own = g.userData.farther, less = own ?? coarse(g,two ? far : fine,Math.min(BROAD,PART*g.boundingSphere.radius)); layers.push({ o,g,fine,far,two,own:!!own,farther:two && less.length>far.length ? far : less }); yield;
  }
  for (const one of layers) {
    const { o,g,fine,far,two,own } = one, space = l => l.o.isSkinnedMesh ? null : l.o.parent;
    const farther = own ? one.farther : uncovered(one,layers.filter(l=>l!==one && !l.own && space(l)===space(one))), all = new fine.constructor(fine.length+far.length+farther.length); all.set(fine); all.set(far,fine.length); all.set(farther,fine.length+far.length);
    // BufferGeometry.clone shares userData with the pattern but not its index.
    // Keep these ranges private to the geometry that owns the longer index.
    g.userData = { ...g.userData };
    g.index = new g.index.constructor(all,1); g.userData.far = [[0,fine.length],two ? [fine.length,far.length] : [0,fine.length],[fine.length+far.length,farther.length]]; g.setDrawRange(0,fine.length); delete g.userData.coarse; delete g.userData.farther;
    // Soft shadows can use the next coarser shape. The colour pass always
    // gets its original range back, even if a second mesh shares this index.
    let start,count;
    o.onBeforeShadow = () => {
      start = g.drawRange.start; count = g.drawRange.count;
      g.setDrawRange(...g.userData.far[root.userData.far ? 2 : 1]);
    };
    o.onAfterShadow = () => g.setDrawRange(start,count); yield;
  }
}
// `away` is how far somebody is, in metres before a lens of 90 degrees.
export function detail(root,away) {
  const was = root.userData.far ?? 0, from = (least,step) => away>least*(was>=step ? BACK : 1), far = from(FARTHER,2) ? 2 : from(FAR,1) ? 1 : 0; if (far===was) return;
  root.userData.far = far;
  root.traverse(o=>{
    if (o.geometry?.userData.closeOnly) o.visible = !far;
    if (o.userData.small) o.castShadow = !far;
    const ranges = o.geometry?.userData.far; if (ranges) o.geometry.setDrawRange(...ranges[far]);
  });
}
