// The woodwork and the ironmongery of every door, at true size. Each piece stands on its lower edge, in the middle of its width, and looks along +z.
import * as THREE from 'three';
import { loft } from './fittings.js';

// Several pieces as one. A piece without stitches (`uv`) says so.
function join(...parts) {
  const all = parts.map(g=>g.index ? g.toNonIndexed() : g), g = new THREE.BufferGeometry(), put = (name,size,of) => g.setAttribute(name,new THREE.Float32BufferAttribute(all.flatMap(of),size));
  put('position',3,p=>[...p.attributes.position.array]); put('normal',3,p=>[...p.attributes.normal.array]); put('uv',2,p=>p.userData.stitched ? [...p.attributes.uv.array] : Array(2*p.attributes.position.count).fill(0.5));
  return g;
}
// Oblong rings around x, y: how far out from w by h each one goes, and how far forward. With mitred corners, and edges as sharp as planed wood.
function rings(w,h,rows,hoop,x = 0,y = h/2) {
  const g = loft(rows.map(([out,z])=>[z,[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>[x+a*(w/2+out),b*(h/2+out)-y])]),hoop).rotateX(Math.PI/2).toNonIndexed(); g.computeVertexNormals(); return g;
}
const board = (w,h,d,x,y,z = 0) => new THREE.BoxGeometry(w,h,d).translate(x,y,z), round = (r,long,x,y,z,flat) => { const g = new THREE.CylinderGeometry(r,r,long,14); if (flat) g.rotateX(Math.PI/2); return g.translate(x,y,z); };
const ball = (r,x,y,z) => new THREE.SphereGeometry(r,12,8).translate(x,y,z), bent = (thick,...points) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),14,thick/2,8);

// Behind what is too small to be seen well from afar comes a plain board of the same size, which is drawn there instead (squares.js).
const small = ([w,h,d],[x,y,z],whole) => { const g = join(whole,board(w,h,d,x,y,z)), n = whole.attributes.position.count; g.userData.plain = [n,g.attributes.position.count-n]; g.setDrawRange(0,n); return g; };

// A leaf: stiles `side` wide, rails between the `rows` [from, to, glass], a sunken panel or a hole for the glass in each, with beading around it. The same on both sides.
const panelled = (w,h,t,side,rows) => () => {
  const open = w-2*side, half = t/2, parts = [rings(w,h,[[-side,-half],[-0.003,-half],[0,0.003-half],[0,half-0.003],[-0.003,half],[-side,half]],true)]; let from = side;
  for (const [low,high,glass] of [...rows,[h-side,h-side]]) {
    if (low>from) parts.push(board(open,low-from,t,0,(from+low)/2)); from = high; if (high<=low) continue;
    const tall = high-low, mid = (low+high)/2, z = glass ? 0.003 : 0.15*t; if (!glass) parts.push(board(open,tall,2*z,0,mid));
    for (const turn of [0,Math.PI]) {
      parts.push(rings(open,tall,[[0,z],[0,half+0.002],[-0.005,half+0.002],[-0.009,half-0.003],[-0.018,z+0.003],[-0.018,z]],true,0,mid).rotateY(turn));
      if (!glass) parts.push(rings(open,tall,[[-0.042,z-0.001],[-0.042,z+0.001],[-0.062,z+0.007]],false,0,mid).rotateY(turn));
    }
  }
  return join(...parts);
};
// The casing around a doorway w by h. It goes a little way into the floor.
const casing = (w,h) => () => rings(w,h+0.06,[[0.07,0],[0.07,0.01],[0.064,0.016],[0.012,0.018],[0.006,0.013],[0,0.011],[0,0]],true,0,(h-0.06)/2);

// Oilcloth over cotton wool, drawn in along two rows of slanting creases that cross at the tacks. `uv` counts the creases.
export const QUILT = { w:0.94,h:1.98,across:4,up:7,rise:0.024 };
export const TACKS = Array.from({ length:(2*QUILT.across+1)*(2*QUILT.up+1) },(_,k)=>[k%(2*QUILT.across+1),Math.floor(k/(2*QUILT.across+1))]).filter(([i,j])=>(i+j)%2===0 && i && j && i<2*QUILT.across && j<2*QUILT.up).map(([i,j])=>[(i/2/QUILT.across-0.5)*QUILT.w,j/2/QUILT.up*QUILT.h]);
function quilt() {
  const { w,h,across,up,rise } = QUILT, fine = 8, n = fine*across, m = fine*up, at = [], uv = [], index = [], off = v => Math.min(1,2*Math.abs(v-Math.round(v)));
  for (let j=0;j<=m;j++) for (let i=0;i<=n;i++) { const u = i/fine, v = j/fine, rim = Math.min(1,Math.min(i,n-i,j,m-j)/2); at.push((i/n-0.5)*w,j/m*h,rise*rim*(off(u+v)*off(u-v))**0.6); uv.push(u+v,u-v); }
  // Each square is cut along the crease that runs through it.
  for (let j=0;j<m;j++) for (let i=0;i<n;i++) { const a = j*(n+1)+i, b = a+1, c = a+n+1, d = c+1; index.push(...((i+j+1)%fine===0 ? [a,b,c,b,d,c] : [a,b,d,a,d,c])); }
  const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position',new THREE.Float32BufferAttribute(at,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.computeVertexNormals(); g.userData.stitched = true;
  const cut = g.toNonIndexed(); cut.userData.stitched = true;
  const whole = join(cut,rings(w+0.03,h+0.03,[[0,0],[0,0.012],[-0.005,0.018],[-0.014,0.018],[-0.02,0.012],[-0.02,0]],true,0,h/2)); whole.userData.stitched = true;
  return small([w+0.03,h+0.03,rise/2],[0,h/2,rise/4],whole);
}

// A handle on its long plate, which points to the side of `way`, around the spindle. A pull for a street door, and the barrel of a hinge.
const lever = way => () => join(rings(0.04,0.2,[[0,0],[0,0.003],[-0.003,0.006]],false,0,-0.045),round(0.012,0.012,0,0,0.01,true),bent(0.016,[0,0,0.006],[0,0,0.034],[way*0.014,0,0.045],[way*0.05,0.001,0.047],[way*0.11,-0.003,0.045]),ball(0.0085,way*0.11,-0.003,0.045));
const pull = () => small([0.024,0.4,0.02],[0,0,0.05],join(...[-0.14,0.14].flatMap(y=>[round(0.02,0.006,0,y,0.003,true),round(0.008,0.05,0,y,0.028,true)]),round(0.013,0.38,0,0,0.052),ball(0.014,0,0.19,0.052),ball(0.014,0,-0.19,0.052)));
const barrel = () => small([0.015,0.12,0.015],[0,0,0],join(round(0.008,0.052,0,0.027,0),round(0.008,0.052,0,-0.027,0),ball(0.0085,0,0.056,0),ball(0.0085,0,-0.056,0)));

// The leaves by where they hang: width, height, thickness.
export const LEAF = { street:[0.73,2.16,0.045],shop:[0.96,2.28,0.05],landing:[1,2.046,0.045],bath:[0.7,2,0.036],living:[0.8,2,0.036],plain:[0.75,2,0.036],glazed:[0.75,2,0.036] };
export const GLASS_AT = { street:[0.51,1.02,1.98],shop:[0.7,1.02,2.12],living:[0.59,0.98,1.87],glazed:[0.54,0.98,1.87] };
const glass = kind => [...GLASS_AT[kind].slice(1),true];
export const DOORWAY = {
  streetLeaf:panelled(...LEAF.street,0.11,[[0.27,0.86],glass('street')]),shopLeaf:panelled(...LEAF.shop,0.13,[[0.3,0.84],glass('shop')]),
  landingLeaf:panelled(...LEAF.landing,0.125,[[0.17,0.86],[1.02,1.66]]),bathLeaf:panelled(...LEAF.bath,0.105,[[0.2,0.82],[0.96,1.87]]),plainLeaf:panelled(...LEAF.plain,0.105,[[0.2,0.82],[0.96,1.87]]),
  livingLeaf:panelled(...LEAF.living,0.105,[[0.2,0.82],glass('living')]),glazedLeaf:panelled(...LEAF.glazed,0.105,[[0.2,0.82],glass('glazed')]),
  casing75:casing(0.74,2.045),casing80:casing(0.79,2.045),casing85:casing(0.84,2.045),casing100:casing(1.02,2.08),
  quilt,leverLeft:lever(-1),leverRight:lever(1),pull,barrel
};

// A leaf of a street door that hangs at x, y, z on the side `s` of its doorway, with glass from `pane`. Closed it looks along +z.
export function streetLeaf(stock,s,[x,y,z],tone,pane,kind = 'street') {
  const [w,h,t] = LEAF[kind], [wide,low,high] = GLASS_AT[kind], mid = x-s*w/2, back = z-t/2, free = x-s*(w-0.055);
  stock.add(kind+'Leaf','doorpaint',[mid,y,back],[1,1,1],tone); pane([mid,y+(low+high)/2,back],[wide,high-low,0.005]);
  // Rods before the glass, tin where people kick it, a pull on both sides.
  for (let k=1;k<4;k++) stock.bar('metal',[mid-wide/2-0.02,y+low+(high-low)*k/4,z+0.006],[mid+wide/2+0.02,y+low+(high-low)*k/4,z+0.006],0.012,'#8b867a');
  stock.box('metal',[mid,y+0.14,z+0.002],[w-0.05,0.2,0.004],'#8f8c84'); for (const e of [-1,1]) stock.box('metal',[mid+e*(w/2-0.04),y+0.14,z+0.005],[0.008,0.16,0.003],'#5d5a52');
  stock.add('pull','metal',[free,y+1.08,z],[1,1,1],'#a9a293'); stock.add('pull','metal',[free,y+1.08,z-t],[1,1,1],'#a9a293',[0,Math.PI,0]);
  stock.box('metal',[free,y+0.8,z+0.002],[0.035,0.07,0.004],'#a9a293'); for (const up of [0.25,1.1,1.95]) stock.add('barrel','metal',[x,y+up,z+0.004],[1.5,1.3,1.5],'#5d5a52');
}
// Its frame, `wide` from the middle to either side.
export function streetFrame(stock,[x,y,z],wide,tall,tone) {
  for (const e of [-1,1]) stock.box('doorpaint',[x+e*(wide+0.03),y+tall/2,z-0.04],[0.06,tall,0.12],tone); stock.box('doorpaint',[x,y+tall+0.03,z-0.04],[2*wide+0.12,0.06,0.12],tone); stock.box('metal',[x,y+0.008,z-0.04],[2*wide,0.016,0.1],'#6f6b62');
}
