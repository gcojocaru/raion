// Whoever is far away is drawn with fewer triangles. Every mesh keeps its points and gets a second, coarser list of triangles between some of them, behind the fine one in the same index, so that only the range to draw changes.
// Shadows are always drawn from the coarse one: they are too soft to tell.

// How many times as wide as its triangles the cells are in which all points become one, the narrowest cell in metres, and how many corners are too few to bother.
const WIDE = 2.2, LEAST = 0.01, FEW = 7000;
// Parts up to this radius in metres, such as eyes and shoes, cast no shadow of their own from far away.
const SMALL = 0.17;
// From how far, in metres before a lens of 90 degrees. The way back is a little shorter, so that nobody changes to and fro.
const FAR = 2, BACK = 0.88;

// For what does not come with a coarse list of its own (`compact` in human-model.js), such as hair and hats. Points in one cell that also face the same way and lie on the same part of the picture become the first of them.
export function coarse({ index,attributes:{ position:p,normal:n,uv } }) {
  const from = index.array, first = new Map(), to = new Int32Array(p.count).fill(-1), out = []; let long = 0;
  for (let k=0;k<from.length;k+=3) long += Math.hypot(p.getX(from[k])-p.getX(from[k+1]),p.getY(from[k])-p.getY(from[k+1]),p.getZ(from[k])-p.getZ(from[k+1]));
  const cell = Math.max(LEAST,WIDE*long/(from.length/3)), at = v => Math.round(v/cell)+512, part = v => Math.round(v*4) & 63;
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
// Prepares a body before it is drawn for the first time, a mesh at a time.
export function* thin(root) {
  const meshes = []; root.traverse(o=>{ if (o.isMesh) meshes.push(o); });
  for (const o of meshes) {
    const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
    if (o.castShadow && g.boundingSphere.radius<SMALL) o.userData.small = true;
    if (!o.castShadow || !g.index || g.index.count<FEW || g.userData.far) continue;
    const fine = g.index.array, far = g.userData.coarse ?? coarse(g), all = new fine.constructor(fine.length+far.length); all.set(fine); all.set(far,fine.length);
    g.index = new g.index.constructor(all,1); g.userData.far = [fine.length,far.length]; g.setDrawRange(0,fine.length); delete g.userData.coarse;
    let was; o.onBeforeShadow = () => { was = { ...g.drawRange }; g.setDrawRange(fine.length,far.length); }; o.onAfterShadow = () => g.setDrawRange(was.start,was.count); yield;
  }
}
// `away` is how far somebody is, in metres before a lens of 90 degrees.
export function detail(root,away) {
  const far = away>FAR*(root.userData.far ? BACK : 1); if (far===!!root.userData.far) return;
  root.userData.far = far;
  root.traverse(o=>{
    if (o.userData.small) o.castShadow = !far;
    const range = o.geometry?.userData.far; if (range) o.geometry.setDrawRange(...far ? range : [0,range[0]]);
  });
}
