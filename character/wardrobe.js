// The clothes of the nineties for the full-mesh body: trousers, tops and jackets are shells lifted off the
// body one over the other, cut to a smooth edge in the shader. Collars and skirts are sheets of their own that
// follow the garment under them. Metres in hip space, forward along -z, arms in the reference pose.
import * as THREE from 'three';
import { normals, relax, room, shapeBlend } from './human-body.js';
import { sockShape, SOCK } from './runner-sock.js';
import { clothMaterial } from './cloth.js';
import { BOTTOMS } from './character.js';
import folds from './folds.js';

const { smoothstep:smooth, lerp } = THREE.MathUtils;
const TAU = 2*Math.PI, WAIST = 0.088;

// Where each jacket ends, how wide it stands open and how its collar is made. The shell of the body ends where the legs part: what is
// longer goes on in a sheet down to `low`. `zip` closes it up to a height, `wide` is the sleeve above and below, `puff` the size of the quilting.
export const CUTS = {
  anorak:{ hem:-0.055, zip:0.29, collar:'stand', stand:0.045, thick:0.022, rib:true, wide:[0.085,0.07], puff:0.028 },
  cardigan:{ hem:-0.05, open:[0,0.08], collar:null, thick:0.018, rib:true, wide:[0.064,0.052] },
  denim:{ hem:-0.045, open:[0.034,0.03], collar:'fold', lapel:0.062, thick:0.013, wide:[0.064,0.052] },
  leather:{ hem:-0.03, open:[0.03,0.055], collar:'fold', lapel:0.075, thick:0.017, rib:true, pads:0.008 },
  tracksuit:{ hem:-0.055, zip:0.3, collar:'stand', thick:0.018, rib:true },
  // The three suits of the bazaar (../world/tracksuits.js). The one of parachute silk is cut for somebody bigger.
  parachute:{ hem:-0.055, zip:0.3, collar:'stand', stand:0.042, thick:0.02, rib:true, wide:[0.079,0.064] },
  abibas:{ hem:-0.055, zip:0.3, collar:'stand', thick:0.018, rib:true },
  cccp:{ hem:-0.055, zip:0.3, collar:'stand', thick:0.018, rib:true },
  padded:{ hem:-0.05, zip:0.33, collar:'stand', stand:0.056, thick:0.026, rib:true, wide:[0.088,0.072], puff:0.062 },
  quilted:{ hem:-0.045, low:-0.125, zip:0.34, collar:'stand', stand:0.04, thick:0.021, wide:[0.081,0.066] },
  sheepskin:{ hem:-0.045, low:-0.2, zip:0.27, collar:'fold', fall:0.08, lapel:0.05, lift:0.02, thick:0.024, wide:[0.085,0.07], trim:'fleece' },
  'sheepskin vest':{ hem:-0.045, open:[0.028,0.03], collar:'fold', fall:0.026, lapel:0.05, lift:0.014, thick:0.017, sleeve:0.012, trim:'fleece' },
  coat:{ hem:-0.045, low:-0.39, zip:0.2, collar:'fold', fall:0.066, lapel:0.075, lift:0.013, thick:0.018, pads:0.008, flare:0.03 },
  blazer:{ hem:-0.045, low:-0.12, zip:0.13, collar:'fold', fall:0.046, lapel:0.08, lift:0.012, thick:0.012, pads:0.01, wide:[0.066,0.053] },
  housecoat:{ hem:-0.045, low:-0.42, zip:0.31, collar:'fold', fall:0.044, lapel:0.05, thick:0.01, wide:[0.068,0.056], flare:0.045 }
};
// Half the width of the opening at a height, or nothing where the jacket is zipped.
export const gapAt = ({ open,zip },y) => zip ? Math.min(0.078,Math.max(0,y-zip)*0.42) : open[0]+open[1]*smooth(y,0.02,0.4);

// Knit a sock around one leg of the reference body. `ankle` is a frame with +y up the shin.
export function sewSock({ position,quads },ankle,side) {
  const rows = 24, columns = 48, low = -0.05, table = new Float32Array(rows*columns), toLeg = ankle.clone().invert();
  const [a,,c] = [0,1,2].map(()=>new THREE.Vector3()), height = j => low+(SOCK+0.005-low)*j/(rows-1);
  // Slice every nearby triangle with the rows and keep the outermost radius in each direction.
  for (let f=0;f<quads.length;f+=4) {
    if (position[3*quads[f]]*side<0) continue;
    a.fromArray(position,3*quads[f]).applyMatrix4(toLeg);
    if (a.y<low-0.03 || a.y>SOCK+0.03) continue;
    const quad = [0,1,2,3].map(k=>new THREE.Vector3().fromArray(position,3*quads[f+k]).applyMatrix4(toLeg));
    const from = Math.min(...quad.map(p=>p.y)), to = Math.max(...quad.map(p=>p.y));
    for (let j=0;j<rows;j++) {
      const y = height(j), hits = [];
      if (y<from || y>to) continue;
      quad.forEach((p,k)=>{ const q = quad[(k+1)%4]; if ((p.y<=y)!==(q.y<=y)) hits.push(p.clone().lerp(q,(y-p.y)/(q.y-p.y))); });
      if (hits.length<2) continue;
      for (let s=0;s<=6;s++) {
        c.lerpVectors(hits[0],hits[1],s/6);
        const i = j*columns+Math.round((Math.atan2(c.x,-c.z)/TAU+1)*columns)%columns;
        table[i] = Math.max(table[i],Math.hypot(c.x,c.z));
      }
    }
  }
  const slot = (i,j) => j*columns+(i+columns)%columns;
  for (let pass=0;pass<3;pass++) {
    const old = table.slice();
    for (let j=0;j<rows;j++) for (let i=0;i<columns;i++) {
      const near = [old[slot(i-1,j)],old[slot(i,j)],old[slot(i,j)],old[slot(i+1,j)]].filter(v=>v>0);
      if (near.length) table[slot(i,j)] = near.reduce((x,y)=>x+y,0)/near.length;
    }
  }
  return sockShape((angle,h)=>{
    const u = (angle/TAU+1)*columns, v = (h-low)/(height(rows-1)-low)*(rows-1), i = Math.floor(u), j = Math.min(rows-2,Math.floor(v));
    const leg = lerp(lerp(table[slot(i,j)],table[slot(i+1,j)],u-i),lerp(table[slot(i,j+1)],table[slot(i+1,j+1)],u-i),v-j);
    // Inside the shoe the foot gives way to a tube that clears its collar.
    const inner = 1/Math.hypot(Math.sin(angle)/0.031,Math.cos(angle)/0.041);
    return lerp(Math.min(leg,inner),leg,smooth(h,0.004,0.04));
  });
}

// Copy the chosen points of the whole body into a mesh that uses only some of them.
export function spread(from,ids,attribute) {
  const to = attribute.array;
  for (let j=0;j<ids.length;j++) for (let d=0;d<3;d++) to[3*j+d] = from[3*ids[j]+d];
  attribute.needsUpdate = true;
}

// Lift a surface off the body.
function lifter({ position:P,normal:N,rings }) {
  return (offset,passes,least) => {
    let out = new Float32Array(P.length);
    for (let i=0;i<rings.length;i++) for (let d=0;d<3;d++) out[3*i+d] = P[3*i+d]+N[3*i+d]*offset(i);
    // Pull the cloth taut across hollows, then push it back out of the body.
    for (let round=0;round<3;round++) {
      out = relax(out,3,rings,passes);
      for (let i=0;i<rings.length;i++) {
        let gap = 0;
        for (let d=0;d<3;d++) gap += (out[3*i+d]-P[3*i+d])*N[3*i+d];
        if (gap<least) for (let d=0;d<3;d++) out[3*i+d] += (least-gap)*N[3*i+d];
      }
    }
    return out;
  };
}

// Down in rows of `size` metres: full in the middle of each and drawn in at the stitches.
const quilt = (at,size) => 0.011*(Math.sqrt(Math.abs(Math.sin(Math.PI*at/size)))-0.6);

// Cloth runs straight from one place that stands out to the next and does not follow what lies between: the line over the top of a row of values.
function taut(row) {
  const top = []; for (let i=0;i<row.length;i++) { while (top.length>1) { const a = top.at(-2), b = top.at(-1); if ((row[b]-row[a])*(i-a)>(row[i]-row[a])*(b-a)) break; top.pop(); } top.push(i); }
  return row.map((_,i)=>{ const k = Math.max(1,top.findIndex(t=>t>=i)), a = top[k-1], b = top[k] ?? a; return b>a ? lerp(row[a],row[b],(i-a)/(b-a)) : row[a]; });
}
// The same along a sleeve or a trouser leg, in 15 degree steps around it: how far from the bone the cloth is at least.
function tube(points,from,to) {
  const bins = 24, step = 0.01, rows = Math.max(2,Math.round((to-from)/step)+1), table = new Float32Array(bins*rows);
  for (const [t,a,r] of points) { const j = Math.round((t-from)/step), b = Math.round(a/TAU*bins); if (j>=-1 && j<=rows) for (const y of [j-1,j,j+1]) if (y>=0 && y<rows) { const k = y*bins+(b%bins+bins)%bins; table[k] = Math.max(table[k],r); } }
  for (let b=0;b<bins;b++) taut(Array.from({ length:rows },(_,j)=>table[j*bins+b])).forEach((v,j)=>{ table[j*bins+b] = v; });
  let now = table; const at = (list,j,b) => list[Math.max(0,Math.min(rows-1,j))*bins+(b+bins)%bins];
  for (let pass=0;pass<8;pass++) now = now.map((_,k)=>{ const j = Math.floor(k/bins), b = k%bins; return 0.4*at(now,j,b)+0.15*(at(now,j-1,b)+at(now,j+1,b)+at(now,j,b-1)+at(now,j,b+1)); });
  return (t,a) => { const y = Math.max(0,Math.min(rows-1.001,(t-from)/step)), j = Math.floor(y), u = a/TAU*bins, b = Math.floor(u), i = (b%bins+bins)%bins; return lerp(lerp(at(now,j,i),at(now,j,i+1),u-b),lerp(at(now,j+1,i),at(now,j+1,i+1),u-b),y-j); };
}

// The outline of the trunk in 5 degree steps, hung from the widest point above each level.
function drape(position,use,slope,span = false,passes = 5,straight = 0) {
  const bins = 72, step = 0.01, rows = 66, low = -0.08, table = new Float32Array(bins*rows);
  for (let i=0;i<use.length;i++) if (use[i]) {
    const x = position[3*i], z = position[3*i+2]-0.005, row = Math.round((position[3*i+1]-low)/step);
    if (row<0 || row>=rows) continue;
    const r = Math.hypot(x,z), a = (Math.atan2(x,-z)/TAU+1)*bins;
    for (const b of [Math.floor(a),Math.ceil(a)]) for (const j of [row-1,row,row+1]) {
      if (j>=0 && j<rows) table[j*bins+b%bins] = Math.max(table[j*bins+b%bins],r);
    }
  }
  for (let j=rows-2;j>=0;j--) for (let b=0;b<bins;b++) table[j*bins+b] = Math.max(table[j*bins+b],table[(j+1)*bins+b]-slope*step);
  // And down from the shoulder blades to the seat.
  if (straight) for (let b=0;b<bins;b++) { const first = 4, last = Math.round((0.36-low)/step), row = Array.from({ length:last-first+1 },(_,j)=>table[(first+j)*bins+b]); taut(row).forEach((v,j)=>{ table[(first+j)*bins+b] = lerp(row[j],v,straight); }); }
  // Cloth spans the hollows of the spine, the chest and the belly: each point lies on or outside the line between its neighbours.
  const worn = span && table.slice();
  if (span) for (let j=0;j<rows;j++) for (let b=0;b<bins;b++) for (let k=1;k<=8;k++) {
    const p = worn[j*bins+(b-k+bins)%bins], q = worn[j*bins+(b+k)%bins];
    if (p && q) table[j*bins+b] = Math.max(table[j*bins+b],2*p*q*Math.cos(TAU*k/bins)/(p+q));
  }
  let from = table;
  for (let pass=0;pass<passes;pass++) {
    const to = new Float32Array(from.length);
    for (let j=0;j<rows;j++) for (let b=0;b<bins;b++) {
      const at = (y,a) => from[Math.min(rows-1,Math.max(0,y))*bins+(a+bins)%bins];
      to[j*bins+b] = 0.4*at(j,b)+0.2*(at(j,b-1)+at(j,b+1))+0.1*(at(j-1,b)+at(j+1,b));
    }
    from = to;
  }
  return (x,y,z) => {
    const a = (Math.atan2(x,-(z-0.005))/TAU+1)*bins, u = Math.max(0,Math.min(rows-1.001,(y-low)/step));
    const j = Math.floor(u), b = Math.floor(a), f = a-b, g = u-j;
    const at = (r,c) => from[r*bins+c%bins];
    return lerp(lerp(at(j,b),at(j,b+1),f),lerp(at(j+1,b),at(j+1,b+1),f),g);
  };
}

// How far each point belongs to an arm or a leg, and where it lies along and around it.
function limbs(skin,J,bones) {
  const count = skin.position.length/3, arms = new Float32Array(count), legs = new Float32Array(count);
  const isArm = bones.map(b=>/^(upper_arm|forearm|hand|finger)/.test(b)), isLeg = bones.map(b=>/^(thigh|shin|foot|toes)/.test(b));
  for (let k=0;k<4*count;k++) {
    if (isArm[skin.skinIndex[k]]) arms[k>>2] += skin.skinWeight[k];
    if (isLeg[skin.skinIndex[k]]) legs[k>>2] += skin.skinWeight[k];
  }
  const bone = (a,b) => {
    const from = new THREE.Vector3(...J[a]), dir = new THREE.Vector3(...J[b]).sub(from), length = dir.length();
    dir.divideScalar(length);
    const front = new THREE.Vector3(0,0,-1).addScaledVector(dir,dir.z).normalize();
    return { from,dir,length,front,out:new THREE.Vector3().crossVectors(dir,front) };
  };
  const chains = ['l-','r-'].map(s=>({ arm:[bone(s+'shoulder',s+'elbow'),bone(s+'elbow',s+'hand')],
    leg:[bone(s+'upper-leg',s+'knee'),bone(s+'knee',s+'ankle')] }));
  const v = new THREE.Vector3(), w = new THREE.Vector3();
  // `out` is the way out from the bone, `spin` the same around it with the outside of the body at +x.
  function locate(position,i,kind,out = new THREE.Vector3()) {
    const side = skin.position[3*i]<0 ? 0 : 1, [upper,lower] = chains[side][kind];
    v.fromArray(position,3*i);
    const below = out.copy(v).sub(lower.from).dot(lower.dir), t = out.copy(v).sub(upper.from).dot(upper.dir);
    // The two bones share the bend, so a sleeve turns the elbow without a step.
    const k = smooth(below,-0.055,0.055), b = k>0.5 ? lower : upper;
    out.copy(v).sub(upper.from).addScaledVector(upper.dir,-t).multiplyScalar(1-k)
      .add(w.copy(v).sub(lower.from).addScaledVector(lower.dir,-below).multiplyScalar(k));
    const r = out.length() || 1e-6, spin = [(side ? 1 : -1)*out.dot(b.out),out.dot(b.front)];
    out.divideScalar(r);
    return { along:lerp(t,upper.length+below,k),r,out,spin,dir:b.dir };
  }
  const { arm:[upper,lower],leg:[thigh,shin] } = chains[1];
  const along = new Float32Array(count);
  for (let i=0;i<count;i++) if (arms[i]>0.02 || legs[i]>0.02) along[i] = locate(skin.position,i,arms[i]>legs[i] ? 'arm' : 'leg').along;
  return { count,arms,legs,along,locate,elbow:upper.length,knee:thigh.length,arm:upper.length+lower.length,leg:thigh.length+shin.length };
}

// Hands and feet leave the cloth alone, or a cuff would bend with the wrist and a hem with the shoe.
function sleeveWeights(skin,bones) {
  const to = bones.map(b=>bones.indexOf(b.replace(/^(hand|finger[\d-]+)/,'forearm').replace(/^(foot|toes)/,'shin')));
  return Uint8Array.from(skin.skinIndex,i=>to[i]);
}

// The line where a garment is cut around the neck, in front of `front` and behind the nape.
function neckline(P,i,J,{ ring,dip,vee = 0 }) {
  const x = P[3*i], y = P[3*i+1], z = P[3*i+2], neck = J.neck, collar = J['r-clavicle'];
  const nape = [neck[1]-0.012-collar[1],neck[2]+0.075-(collar[2]-0.045)], l = Math.hypot(...nape);
  const above = ((y-(collar[1]-0.002-dip))*nape[1]-(z-(collar[2]-0.045))*nape[0])/l;
  const round = Math.hypot(x,z-neck[2]+0.018+0.55*(y-collar[1]))-ring;
  const hole = Math.min(round,neck[1]+lerp(-0.005,0.016,smooth(z,neck[2]-0.055,neck[2]+0.045))-y);
  const a = -above, k = Math.max(0,0.025-Math.abs(a-hole));
  let cut = Math.max(a,hole)+k*k/0.1;
  if (vee && z<neck[2]) cut = Math.min(cut,Math.max(collar[1]-vee-y,(Math.abs(x)-0.46*(y-collar[1]+vee))*0.9));
  return cut;
}

// Finds the four points in `use` nearest to a place, as [distance squared, index].
export function nearest({ position:U,use }) {
  const list = Array.from(use.keys()).filter(i=>use[i]).sort((a,b)=>U[3*a+1]-U[3*b+1]), high = Float32Array.from(list,i=>U[3*i+1]);
  return (x,y,z) => {
    const best = [[1,0],[1,0],[1,0],[1,0]];
    let up = 0; for (let end=high.length;up<end;) { const mid = (up+end)>>1; if (high[mid]<y) up = mid+1; else end = mid; }
    // From the height of the place up and down, until all that is left is further away than the four.
    for (const way of [-1,1]) for (let m=way<0 ? up-1 : up;m>=0 && m<high.length && (high[m]-y)**2<=best[3][0];m+=way) {
      const i = list[m], d = (U[3*i]-x)**2+(U[3*i+1]-y)**2+(U[3*i+2]-z)**2;
      if (d<best[3][0] || d===best[3][0] && i<best[3][1]) { best[3] = [d,i]; best.sort((a,b)=>a[0]-b[0] || a[1]-b[1]); }
    }
    return best;
  };
}

// A sheet of its own that follows the garment under it. `near` ties each point to the body. `flip` turns its right side the other way.
function sheet(rows,columns,point,under,{ closed,flip } = {}) {
  const n = rows*columns, position = new Float32Array(3*n), edge = new Float32Array(n), index = [];
  for (let j=0;j<rows;j++) for (let i=0;i<columns;i++) {
    const [x,y,z,cut] = point(i/(columns-(closed ? 0 : 1)),j/(rows-1)), k = j*columns+i;
    position.set([x,y,z],3*k); edge[k] = cut;
    const next = closed ? (i+1)%columns : i+1;
    if (j && next<columns) { const a = k-columns, b = (j-1)*columns+next, c = j*columns+next; index.push(...flip ? [a,b,k,b,c,k] : [a,k,b,b,k,c]); }
  }
  // The four nearest points of the garment, weighed by distance.
  const near = new Uint32Array(4*n), share = new Float32Array(4*n), four = nearest(under);
  for (let k=0;k<n;k++) {
    const best = four(...position.subarray(3*k,3*k+3)), weight = best.map(([d])=>1/(d+4e-5)), sum = weight.reduce((a,b)=>a+b);
    best.forEach(([,i],m)=>{ near[4*k+m] = i; share[4*k+m] = weight[m]/sum; });
  }
  return { position,edge,index,near,share,U:under.position };
}

// The collar rises from the cut around the neck and, unless it stands, folds down over the jacket.
function collar(layer,skin,J,{ kind,stand,fall,gap,opening,seen,lift = 0.008,point = 0.034 }) {
  const { position:P,cut } = layer, zc = J.neck[2], bins = 72, base = Array(bins).fill(null), top = J['r-clavicle'][1];
  const angle = (x,z) => (Math.atan2(x,z-zc)/TAU+1.5)%1*bins; // the nape in the middle
  // Where the cut crosses the edges of the mesh.
  skin.rings.forEach((ring,i)=>{
    if (P[3*i+1]<top-0.09 || Math.abs(P[3*i])>0.13) return;
    for (const j of ring) if (cut[i]>=0 && cut[j]<0) {
      const t = cut[i]/(cut[i]-cut[j]), p = [0,1,2].map(d=>lerp(P[3*i+d],P[3*j+d],t));
      const b = Math.floor(angle(p[0],p[2]))%bins, r = Math.hypot(p[0],p[2]-zc);
      // The opening down the front belongs to the lapels, not to the neck.
      if (!base[b] || p[1]>base[b][1]) base[b] = [r,p[1]];
    }
  });
  // It ends where the neck meets the opening, whose half width at a height is `opening`, or at a set width `gap` where a lapel goes on from it.
  let reach = Math.round(bins/2-(gap/0.09)*bins/TAU);
  const inOpening = d => { const q = base[(bins/2+d+bins)%bins]; return !q || q[0]*Math.sin(Math.abs(d)/bins*TAU)<opening(q[1])+0.001; };
  if (opening) while (reach>bins/4 && inOpening(reach) && inOpening(-reach)) reach--;
  const line = [];
  for (let b=0;b<bins;b++) {
    let sum = [0,0], n = 0;
    for (let d=-3;d<=3;d++) { const q = base[(b+d+bins)%bins]; if (q && Math.abs(b+d-bins/2)<=reach) { const w = 4-Math.abs(d); sum[0] += w*q[0]; sum[1] += w*q[1]; n += w; } }
    line.push(n ? sum.map(v=>v/n) : null);
  }
  for (let b=bins/2;b<bins;b++) { line[b] ??= line[b-1]; line[bins-1-b] ??= line[bins-b]; }
  // The garment's height at each distance from the neck, for the fold to lie on.
  const steps = 26, first = 0.045, step = 0.006, land = new Float32Array(bins*steps), many = new Float32Array(bins*steps);
  for (let i=0;i<cut.length;i++) if (cut[i]>-0.004 && P[3*i+1]>top-0.2) {
    const s = Math.round((Math.hypot(P[3*i],P[3*i+2]-zc)-first)/step), b = Math.floor(angle(P[3*i],P[3*i+2]))%bins;
    for (let e=-2;e<=2;e++) if (s>=0 && s<steps) { const k = ((b+e+bins)%bins)*steps+s, w = 3-Math.abs(e); land[k] += w*P[3*i+1]; many[k] += w; }
  }
  // Fill the gaps from the nearest distance, then smooth it into one soft slope.
  let slope = new Float32Array(bins*steps);
  for (let b=0;b<bins;b++) for (let s=0;s<steps;s++) {
    slope[b*steps+s] = top;
    for (let d=0;d<steps;d++) { const q = [s-d,s+d].find(q=>q>=0 && q<steps && many[b*steps+q]); if (q!==undefined) { slope[b*steps+s] = land[b*steps+q]/many[b*steps+q]; break; } }
  }
  for (let pass=0;pass<6;pass++) slope = slope.map((_,k)=>{
    const b = Math.floor(k/steps), s = k%steps, at = (b,s) => slope[(b+bins)%bins*steps+Math.max(0,Math.min(steps-1,s))];
    return 0.4*at(b,s)+0.15*(at(b-1,s)+at(b+1,s)+at(b,s-1)+at(b,s+1));
  });
  const ground = (b,r) => {
    const u = Math.max(0,Math.min(steps-1.001,(r-first)/step)), s = Math.floor(u), i = Math.floor(b), f = b-i;
    const at = (b,s) => slope[(b+bins)%bins*steps+s];
    return lerp(lerp(at(i,s),at(i,s+1),u-s),lerp(at(i+1,s),at(i+1,s+1),u-s),f);
  };
  // Walks down the shoulder by a length of cloth: the distance from the neck, the height, and how steep it is there. Neighbours
  // are averaged, because the back is so steep that a small dip would let the fold slip down.
  const walk = (b,r0,length) => {
    let walked = 0, at = r0, low = ground(b,r0), steep = 0;
    while (walked<length && at<0.17) {
      const next = Math.min(low,ground(b,at+0.002)), dy = low-next, whole = Math.hypot(0.002,dy), part = Math.min(1,(length-walked)/whole);
      walked += whole; at += 0.002*part; low -= dy*part; steep = lerp(steep,dy/whole,0.3);
    }
    return [at,low,steep];
  };
  const laid = (b,r0,length) => { const sum = [0,0,0]; for (let d=-4;d<=4;d++) walk(b+d,r0,length).forEach((v,k)=>{ sum[k] += v*(5-Math.abs(d))/25; }); sum[1] = Math.max(sum[1],ground(b,sum[0])); return sum; };
  // A turtleneck hugs the neck, and its top is level, not higher where the shoulders begin.
  const N = skin.position, throat = []; if (!gap) for (let i=0;i<N.length/3;i++) if (N[3*i+1]>top-0.02 && N[3*i+1]<top+0.13 && Math.hypot(N[3*i],N[3*i+2]-zc)<(N[3*i+1]>top+0.03 && N[3*i+2]<zc ? 0.105 : 0.085)) throat.push([Math.atan2(N[3*i],N[3*i+2]-zc),N[3*i+1],Math.hypot(N[3*i],N[3*i+2]-zc)]);
  const neckAt = (a,y) => { let sum = 0, n = 1e-9; for (const [b,h,r] of throat) { const d = Math.abs(((a-b)/TAU+1.5)%1-0.5)*TAU, w = Math.exp(-((d/0.2)**2)-((h-y)/0.009)**2); sum += w*r; n += w; } return sum/n; };
  const level = a => lerp(line[0][1],line[bins/2][1],(1+Math.cos(a))/2);
  const columns = 73, rows = kind==='stand' ? 9 : 15;
  return sheet(rows,columns,(u,v)=>{
    // Without a gap it goes all the way round, as on a turtleneck.
    const b = bins/2+(2*u-1)*reach, i = Math.max(0,Math.min(bins-2,Math.floor(b))), f = Math.min(1,b-i), end = gap ? Math.abs(2*u-1) : 0;
    const r0 = lerp(line[i][0],line[i+1][0],f)+0.001, y0 = lerp(line[i][1],line[i+1][1],f)-(gap ? 0.006 : 0.02);
    const a = (b/bins-0.5)*TAU, tall = stand*(kind==='stand' ? 1-0.45*smooth(end,0.8,1) : 1-smooth(end,0.72,0.99)), flat = gap ? 1-0.75*smooth(end,0.8,1) : 1;
    const edge = Math.min((1-end)*reach/bins*TAU*0.08,kind==='stand' ? (1-v)*tall : (1-v)*fall)+0.0004;
    let r = r0, y = y0;
    if (!gap) { const h = lerp(y0,level(a)+tall*(0.84+0.16*Math.cos(a)),v), loose = lerp(r0,neckAt(a,h)+0.0075+0.003*Math.sin(Math.PI*v),smooth(v,0,0.45)); r = Math.min(r0+0.002,loose); y = h; }
    else if (kind==='stand') { r = r0+0.004*Math.sin(Math.PI*v)-0.006*v; y = y0+tall*v; }
    else if (v<0.35) { const t = v/0.35; r = r0-0.002+0.004*t*t; y = y0+tall*Math.sin(t*Math.PI/2); }
    else {
      // The points at the front hang longer.
      const t = (v-0.35)/0.65, [at,low,steep] = laid(b,r0,t*(fall+point*smooth(end,0.62,0.97))), over = 1-smooth(t,0,0.42);
      r = Math.max(r0+0.006+Math.min(0.008,0.27*fall)*Math.sin(Math.min(1,2.2*t)*Math.PI/2),at+0.004+0.7*lift*steep); y = lerp(low+lift*flat,y0+tall,over);
    }
    // What a jacket covers is cut away, or a point of the collar would come through it.
    const x = r*Math.sin(a), z = zc+r*Math.cos(a), hidden = seen && z<zc-0.02 && y<top+0.012 ? seen(y)+0.003-Math.abs(x) : 1;
    return [x,y,z,Math.min(edge,hidden)];
  },{ position:P,use:Uint8Array.from(cut,c=>c>-0.006 ? 1 : 0) },{ flip:kind==='stand' });
}

// Falls from the hips and swings out a little, with soft folds towards the hem: a skirt, or the lower half of a coat.
const HIP = 0.005, FALL = 0.2; // `FALL`: how much what hangs from a belly falls back in, see `around` in human-body.js
function skirt(under,use,outline,{ top = 0.082,low = -0.335,waist = top,flare = 0.075,soft = 0.007,ease = () => 0.011,over }) {
  const radius = (a,y) => {
    const body = outline(0.1*Math.sin(a),Math.max(-0.075,y),HIP-0.1*Math.cos(a));
    const r = body+ease(y)+flare*smooth(-y,0,0.33)+soft*smooth(-y,0,0.3)*Math.sin(9*a+0.8*Math.sin(2*a));
    return over ? Math.max(r,over(a,y)+0.007) : r;
  };
  return { radius,low,...sheet(26,96,(u,v)=>{
    const a = u*TAU, y = lerp(top,low,v), r = radius(a,y);
    return [r*Math.sin(a),y,HIP-r*Math.cos(a),Math.min(waist-y,y-low)+0.0004];
  },{ position:under,use },{ closed:true,flip:true }) };
}

// The body as cloth feels it: the trunk without its small dense bumps, which only the skin shows.
export function plain({ skin,parts }) {
  const { position:P,rings,quads } = skin, position = P.slice(), small = [];
  const near = (i,j) => Math.hypot(P[3*i]-P[3*j],P[3*i+1]-P[3*j+1],P[3*i+2]-P[3*j+2]);
  let on = Uint8Array.from(rings,(ring,i)=>{ let limb = 0; for (let k=1;k<8;k++) limb += parts[8*i+k]; return limb<0.3 && (Math.abs(P[3*i])>0.04 ? P[3*i+1]>0.1 : P[3*i+2]<-0.06 && P[3*i+1]>0.08 && P[3*i+1]<0.22) && ring.reduce((sum,j)=>sum+near(i,j),0)/ring.length<0.0062 ? 1 : 0; });
  for (let k=0;k<3;k++) on = on.map((v,i)=>v || rings[i].some(j=>on[j]) ? 1 : 0);
  on.forEach((v,i)=>{ if (v) small.push(i); });
  const even = (values,size,passes) => { for (let pass=0;pass<passes;pass++) for (const i of small) for (let d=0;d<size;d++) { let sum = 0; for (const j of rings[i]) sum += values[size*j+d]; values[size*i+d] = sum/rings[i].length; } return values; };
  even(position,3,150); return { ...skin,position,even,normal:normals(position,quads) };
}

// The folds were made once by tools/cloth-folds.mjs, which lets every garment fall on a person who stands. Kept for the points of the
// body that a top, or trousers, may cover, as steps square to the cloth.
export const FOLD_STEP = 0.0003;
// Only a part of each fold is shown, or whoever stands still would look as if the wind was in their clothes.
const SOFT = { trunk:0.22,arm:0.5,leg:0.55 };
export const foldRegion = ({ arms,legs },P,low) => { const out = []; for (let i=0;i<arms.length;i++) if (low ? arms[i]<0.02 && P[3*i+1]<0.1 && (legs[i]>0 || P[3*i+1]>-0.2) : P[3*i+1]>-0.12 && P[3*i+1]<0.56 && legs[i]<0.9) out.push(i); return out; };
export const SAME = { 'cable sweater':'sweater',turtleneck:'sweater','checked shirt':'shirt','striped shirt':'shirt',camouflage:'trousers','boiled jeans':'jeans',parachute:'tracksuit',abibas:'tracksuit',cccp:'tracksuit','parachute pants':'track pants','abibas pants':'track pants','cccp pants':'track pants' }, bytes = {};
// Which way is out, at every point of a garment, as it was cut or as it `hangs`. In the armpit the cut can cross itself and face
// inwards, and in the middle of the back a point can face anywhere, so each one asks its neighbours.
export function outward(flat,skin,hangs = flat) {
  const n = normals(hangs,skin.quads), cut = normals(flat,skin.quads), facing = skin.facing ??= relax(skin.normal,3,skin.rings,14);
  for (let i=0;i<n.length;i+=3) if (cut[i]*facing[i]+cut[i+1]*facing[i+1]+cut[i+2]*facing[i+2]<0) for (let d=0;d<3;d++) n[i+d] *= -1;
  const out = relax(n,3,skin.rings,3); for (let i=0;i<out.length;i+=3) { const l = Math.hypot(out[i],out[i+1],out[i+2]) || 1; for (let d=0;d<3;d++) out[i+d] /= l; }
  return out;
}

function fold(layer,sex,field,skin,under,outer,skirted) {
  const key = (SAME[layer.kind] ?? layer.kind)+' '+sex, text = folds[key]; if (!text) return layer.flat;
  const steps = bytes[key] ??= Int8Array.from(atob(text),c=>c.charCodeAt(0)<<24>>24), low = layer.name==='trousers', region = field[low ? 'low' : 'high'] ??= foldRegion(field,skin.position,low), n = outward(layer.flat,skin), out = Float32Array.from(layer.flat);
  // Smooth where a jacket lies on it, and never into what is worn under it, folds and all. There is a sock under the trousers.
  const deep = new Float32Array(field.count); region.forEach((i,j)=>{ deep[i] = steps[j]*FOLD_STEP*SOFT[low ? 'leg' : field.arms[i]>0.5 ? 'arm' : 'trunk']; });
  skin.even(deep,1,40); // where the body's points are closer together than a step is deep
  region.forEach(i=>{
    let room = 0; for (let d=0;d<3;d++) room += (layer.flat[3*i+d]-under[3*i+d])*n[3*i+d];
    // Nor into a skirt, which is no layer of the body.
    const fall = skirted && deep[i]<0 ? smooth(skin.position[3*i+1],0.08,0.13) : 1;
    const by = Math.max(deep[i]*fall*(outer ? 1-smooth(outer[i],-0.03,0) : 1),layer.cut[i]>0 ? (low ? 0.006 : 0.002)-room : -1); if (by) for (let d=0;d<3;d++) out[3*i+d] += by*n[3*i+d]; deep[i] = by;
  });
  // Light does not get into the bottom of a fold.
  const wide = relax(deep,1,skin.rings,8); layer.deep = skin.even(deep.map((v,i)=>v-wide[i]),1,60);
  return out;
}
// The fronts of an open jacket hang free: they stand off the belly, sway a little, each its own way, and fall in soft folds from the chest. Its edge keeps the light from what is worn under it.
function openFront(jacket,top,skin,chest,{ open }) {
  const P = skin.position, n = outward(jacket.flat,skin), out = jacket.position = Float32Array.from(jacket.position);
  for (let i=0;i<jacket.cut.length;i++) {
    const y = P[3*i+1]/chest, d = jacket.cut[i]; if (P[3*i+2]>0) continue;
    if (top.deep) top.deep[i] -= 0.0055*smooth(d,-0.032,0.002)*smooth(y,-0.05,0);
    if (!open || jacket.aside[i] || y>0.36) continue;
    const side = Math.sign(P[3*i]), x = Math.abs(jacket.flat[3*i])-gapAt({ open },y), free = (1-smooth(y,0.16,0.35))*(1-smooth(x,0.01,0.095)), wave = Math.sin(105*x+5*y+side);
    const by = free*(0.013+0.0045*wave); for (let k=0;k<3;k++) out[3*i+k] += by*n[3*i+k];
    out[3*i] += side*free*0.007*Math.sin(13*y+1.7*side); if (jacket.deep) jacket.deep[i] += 0.0025*free*wave;
  }
}

// Each combination on a reference body, layer by layer. Independent of colours and proportions. In steps, see human-model.js.
// Held weakly, because each takes five megabytes: whoever wears one keeps it (`outfit` in human-model.js), and one that was only tried on goes away.
const wardrobe = new Map();
export function* sewOutfit(sex,base,bones,{ top,jacket,bottom }) {
  const key = [sex,top,jacket,bottom].join();
  const sewn = wardrobe.get(key)?.deref(); if (sewn) return sewn;
  if (!base.plain) { base.plain = plain(base); yield; }
  const { joints:J } = base, skin = base.plain, { position:P,rings } = skin, field = base.limbs ??= limbs(skin,J,bones);
  const { count,arms,legs,along,locate } = field, lift = lifter(skin), way = new THREE.Vector3();
  const skinIndex = base.sleeveIndex ??= sleeveWeights(skin,bones), scale = sex==='male' ? 1 : 0.92, chest = J['r-shoulder'][1]/0.457;
  const trunk = Uint8Array.from({ length:count },(_,i)=>arms[i]<0.25 && P[3*i+1]>-0.09 && P[3*i+1]<0.55 ? 1 : 0);
  const layers = [], clear = Float32Array.from(P);
  const over = layer => { for (let i=0;i<count;i++) if (layer.cut[i]>0) for (let d=0;d<3;d++) clear[3*i+d] = layer.position[3*i+d]; layers.push(layer); };
  const hangs = /skirt/.test(bottom), jeans = /jeans/.test(bottom), cut = CUTS[jacket];

  // Both sides are the same, so one table is enough.
  const hose = (position,kind,part,from,to) => { const points = []; for (let i=0;i<count;i++) if (part[i]>0.6 && along[i]>from-0.02 && along[i]<to+0.02) { const { r,spin } = locate(position,i,kind,way); points.push([along[i],Math.atan2(spin[0],spin[1]),r]); } return tube(points,from,to); };
  // Trousers, or tights under a skirt.
  {
    const legs2 = field.leg, position = lift(i=>hangs ? 0.0016 : 0.007+0.006*smooth(legs[i],0.2,0.8),hangs ? 1 : 6,hangs ? 0.0014 : 0.006);
    const leg = hangs ? null : hose(position,'leg',legs,0.12,legs2);
    if (!hangs) for (let i=0;i<count;i++) if (legs[i]>0.25) {
      const { r,out,dir,spin } = locate(position,i,'leg',way), t = along[i], k = smooth(legs[i],0.35,0.9)*smooth(t,0.1,0.3);
      const wide = scale*(jeans ? lerp(0.08,0.064,smooth(t,0.08,0.44)) : lerp(0.088,bottom==='parachute pants' ? 0.074 : / pants/.test(bottom) ? 0.067 : 0.071,smooth(t,0.1,0.6)));
      const push = k*(Math.max(r,wide,leg(t,Math.atan2(spin[0],spin[1])))-r);
      // They are cut longer than the leg: the hem rests on the shoe, and just above it the front gives way.
      const front = smooth(spin[1]/Math.hypot(...spin),-0.2,0.9), up = legs2-t, dent = Math.exp(-(((up-0.055)/0.018)**2)), bulge = Math.exp(-(((up-0.095)/0.022)**2));
      const by = push+k*front*(0.006*bulge-0.011*dent), down = (0.06-0.016*front)*smooth(t,0.55*legs2,legs2);
      for (let d=0;d<3;d++) position[3*i+d] += out.getComponent(d)*by+dir.getComponent(d)*down;
    }
    const cut = new Float32Array(count);
    for (let i=0;i<count;i++) cut[i] = arms[i]>0.02 ? -1 : Math.min(WAIST-P[3*i+1],legs[i]>0.4 ? legs2-0.006-along[i] : 1);
    over({ name:hangs ? 'tights' : 'trousers',kind:hangs ? 'tights' : bottom,cut:relax(cut,1,rings,2),position:hangs ? position : relax(position,3,rings,1) });
  }
  const seat = Float32Array.from(clear), extras = [], shirt = /shirt/.test(top), knit = /sweater|turtleneck/.test(top); yield;
  const hips = Uint8Array.from({ length:count },(_,i)=>arms[i]<0.1 && P[3*i+1]<0.1 && P[3*i+1]>-0.42 ? 1 : 0);
  // Nothing of a skirt above a sweater's hem, where it could poke through, and none at all under a long coat.
  const worn = hangs && skirt(seat,hips,drape(seat,trunk,0.02),{ waist:knit ? -0.025 : 0.082 });
  if (worn && !(cut?.low<worn.low)) extras.push({ name:'skirt',kind:bottom,...worn });

  // A body of cloth that hangs from the chest, with sleeves.
  function bodice({ thick,above = 0.8*thick,hem,low,sleeve,wide,cuff,tuck,rib,pads = 0,neck,gap,puff,soft = 0 }) {
    const outline = drape(clear,trunk,0.08,true,soft ? 12 : 8,sex==='male' ? 0.75 : 0.35), hug = drape(clear,trunk,1,true), pit = J['r-shoulder'][1]-0.1;
    const position = lift(i=>above+pads*smooth(P[3*i+1],pit+0.05,pit+0.11)*(1-arms[i]),5,0.88*above);
    // On the shoulders and the upper back a jacket lies over what is worn under it.
    if (!soft) for (let i=0;i<count;i++) if (trunk[i] && P[3*i+1]>pit-0.1) {
      let gap = 0; for (let d=0;d<3;d++) gap += (position[3*i+d]-clear[3*i+d])*skin.normal[3*i+d];
      const push = Math.max(0,0.008-gap)*smooth(P[3*i+1],pit-0.1,pit); for (let d=0;d<3;d++) position[3*i+d] += push*skin.normal[3*i+d];
    }
    const arm = hose(position,'arm',arms,0.06,sleeve);
    for (let i=0;i<count;i++) {
      const [x,y,z] = position.subarray(3*i,3*i+3), hang = (1-(soft ? smooth(y,pit,pit+0.08) : smooth(y,pit-0.07,pit+0.05)))*(1-smooth(arms[i],0.1,0.45));
      if (hang>0) {
        const r = Math.hypot(x,z-0.005), a = Math.atan2(x,-(z-0.005));
        const under = Math.hypot(clear[3*i],clear[3*i+2]-0.005);
        let to = Math.max(soft ? 0 : r,outline(x,y,z)+thick);
        // Tucked into the waistband, or gathered by the knit at the hem.
        if (tuck) to = lerp(under+0.004,to,smooth(y,0.085,0.125));
        if (rib) to = lerp(hug(x,y,z)+(hangs ? 0.02 : 0.009),to+0.006*smooth(y,hem+0.04,hem+0.08)*(1-smooth(y,hem+0.1,hem+0.18)),smooth(y,hem+0.03,hem+0.075));
        if (puff) to += quilt(y,puff)*smooth(y,hem+0.035,hem+0.06);
        to = Math.max(to,under+(soft ? lerp(tuck ? 0.0035 : 0.011,-0.01,smooth(y,0.08,0.14)) : 0.007));
        // The sheet below takes over from exactly here.
        if (low) to = lerp(outline(x,y,z)+thick,to,smooth(y,hem+0.01,hem+0.07));
        // A skirt goes under whatever is not tucked into it.
        if (worn && !tuck) to = Math.max(to,worn.radius(a,y)+0.007);
        const k = lerp(r,to,hang)/r;
        position[3*i] = x*k; position[3*i+2] = 0.005+(z-0.005)*k;
      }
      if (arms[i]>0.3) {
        const { r,out,spin } = locate(position,i,'arm',way), t = along[i];
        const free = smooth(t,0.03,0.14)*smooth(arms[i],0.3,0.8), end = smooth(t,sleeve-0.17,sleeve-0.04);
        const loose = scale*lerp(wide[0],wide[1],smooth(t,0.05,sleeve));
        const to = lerp(Math.max(r,loose,arm(t,Math.atan2(spin[0],spin[1]))),Math.max(r-0.002,scale*(cuff ?? wide[1])),end)+(puff ? quilt(t,puff)*(1-end) : 0);
        for (let d=0;d<3;d++) position[3*i+d] += out.getComponent(d)*0.94*free*(to-r);
      }
    }
    const cut = new Float32Array(count);
    for (let i=0;i<count;i++) {
      const y = P[3*i+1], x = Math.abs(position[3*i]);
      // Where a sheet goes on below, the edge is too thin to see.
      cut[i] = Math.min((position[3*i+1]-hem)*(low ? 9 : 1),neckline(P,i,J,neck),arms[i]>0.5 ? sleeve-along[i] : 1);
      if (gap && P[3*i+2]<J.neck[2]-0.02) cut[i] = Math.min(cut[i],x-gap(y/chest));
    }
    // Cloth does not follow every bump of the chest and the belly. Around the neck, on the arms and at the hem it stays as it is.
    const hold = Float32Array.from(arms,(a,i)=>a>0.3 && sleeve<0.2 ? smooth(along[i],-0.02,0.04) : (1-smooth(a,0.02,0.3))*(1-smooth(P[3*i+1],pit+0.03,pit+0.1))*(tuck ? smooth(P[3*i+1],0.09,0.15) : smooth(P[3*i+1],hem+0.01,hem+0.09)));
    // A round neck is one soft line. An opening down the front stays crisp.
    return { cut:relax(cut,1,rings,neck.vee || gap ? 3 : 10),position:relax(relax(position,3,rings,2),3,rings,soft,hold),outline };
  }

  const covered = !!cut, short = covered && !cut.sleeve, high = top==='turtleneck';
  // A tee and a sailor's shirt hang over the trousers. Under a jacket they are short and narrow enough to stay inside.
  const loose = !knit && !shirt && !hangs, tucked = !knit && !loose, tee = top==='tee' && !covered;
  const upper = { name:'top',kind:top,...bodice(knit
    ? { thick:high ? 0.009 : 0.012,hem:covered ? Math.max(-0.045,cut.hem+0.012) : -0.045,sleeve:short ? 0.13 : field.arm-0.004,wide:[0.064,0.05],cuff:0.04,rib:true,soft:30,neck:{ ring:high ? 0.058 : 0.062,dip:-0.018 } }
    : { thick:loose && !covered ? 0.012 : 0.007,hem:loose ? (covered ? -0.015 : -0.04) : 0.048,tuck:!loose,soft:30,
      sleeve:tee ? 0.19 : short || top==='tee' ? 0.15 : field.arm-0.01,wide:tee ? [0.072,0.072] : [0.06,0.047],cuff:tee ? 0.072 : 0.04,
      neck:shirt ? { ring:0.064,dip:-0.012,vee:0.062 } : { ring:0.066,dip:-0.006 } }) };
  over(upper); yield;
  // Under a jacket the points of the collar are short enough to stay inside.
  if (shirt) extras.push({ name:'collar',kind:top,...collar(upper,skin,J,{ kind:'fold',stand:0.026,fall:covered ? 0.012 : 0.042,gap:0.025,opening:y=>0.46*(y-J['r-clavicle'][1]+0.062),...covered && { point:sex==='male' ? 0.05 : 0.028,lift:0.003,seen:y=>gapAt(cut,y/chest) } }) });
  if (high) extras.push({ name:'collar',kind:top,...collar(upper,skin,J,{ kind:'stand',stand:0.064,gap:0 }) });
  yield; if (covered) {
    // On the shoulders even a thin jacket lies over what is worn under it.
    const outer = { name:'jacket',kind:jacket,...bodice({ above:Math.max(0.8*cut.thick,knit ? 0.0155 : 0.011),wide:[0.068,0.055],sleeve:field.arm+0.004,cuff:cut.rib || jacket==='denim' ? 0.045 : 0.054,...cut,
      neck:{ ring:0.074,dip:0.012 },gap:y=>gapAt(cut,y) }) };
    over(outer); yield;
    if (cut.collar) extras.push({ name:'collar',kind:cut.trim ?? jacket,...collar(outer,skin,J,cut.collar==='fold' ? { kind:'fold',stand:0.026,fall:cut.fall ?? 0.054,gap:cut.lapel,lift:cut.lift,point:cut.low || cut.sleeve ? 0.006 : undefined } : { kind:'stand',stand:cut.stand ?? 0.046,gap:0.034,opening:y=>gapAt(cut,y/chest) }) });
    if (cut.low) extras.push({ name:'skirt',kind:jacket,from:cut.hem,...skirt(seat,hips,outer.outline,{ top:cut.hem+0.04,low:cut.low,flare:cut.flare ?? 0.02,soft:0.004,
      ease:y=>cut.thick-0.0015-0.009*smooth(y,cut.hem+0.01,cut.hem+0.035),over:worn && worn.low<=cut.low ? worn.radius : null }) });
  }
  // Cloth deep under a jacket is never seen and could poke through a fold.
  const outer = covered && layers.at(-1).cut;
  const hidden = (layer,i) => layer.name==='top' ? outer && outer[i]>0.12 : layer.name==='trousers' && upper.cut[i]>0.025;
  const under = Float32Array.from(P);
  for (const layer of layers) {
    layer.keep = (a,b,c,d) => Math.max(layer.cut[a],layer.cut[b],layer.cut[c],layer.cut[d])>-0.004 && !(hidden(layer,a) && hidden(layer,b) && hidden(layer,c) && hidden(layer,d));
    // Neither half of a garment reaches over the middle of the body, or it would cross itself behind.
    for (let i=0;i<3*count;i+=3) if (layer.position[i]*P[i]<0) layer.position[i] = 0;
    layer.flat = layer.position; layer.position = fold(layer,sex,field,skin,under,layer.name==='top' && outer,hangs && layer.name!=='tights' && !(layer.name==='top' && tucked));
    if (layer.name==='jacket') { layer.aside = arms.map(a=>a>0.1 ? 1 : 0); openFront(layer,upper,skin,chest,cut); }
    for (let i=0;i<count;i++) if (layer.cut[i]>0) for (let d=0;d<3;d++) under[3*i+d] = layer.position[3*i+d];
    // A belt, a knit hem and whatever is worn under a jacket keep the cloth close to the body. The rest falls straight from the belly.
    const slack = layer.name==='trousers' || layer.name==='tights' || layer.name==='top' && tucked ? undefined : !hangs && (layer.name==='top' ? covered || knit : cut.rib) ? 0.45 : FALL;
    layer.blend = shapeBlend(layer.position,{ ...base,slack,thigh:layer.name==='trousers',sleeved:layer.name!=='tights' }); yield;
  }
  for (const extra of extras) {
    extra.under = layers.find(l=>l.flat===extra.U) ?? layers[0];
    // A skirt is part of no limb and keeps to the jacket that it goes on from.
    if (extra.name==='skirt') { const n = extra.edge.length; extra.blend = shapeBlend(extra.position,{ ...base,slack:FALL,from:/skirt/.test(extra.kind) ? 0.082 : undefined,parts:new Float32Array(8*n),normal:new Float32Array(3*n),relief:new Float32Array(n) }); }
  }
  const outfit = { layers,extras,field,skinIndex,chest };
  wardrobe.set(key,new WeakRef(outfit));
  return outfit;
}

// The layers of whoever was shaped last. The next one works in the same arrays.
const shaped = [];
// Dress the reference body. Each piece comes with a `reshape` that follows the proportions.
export function dress({ outfit,base,L,compact }) {
  const { skin } = base, { layers,extras,field,skinIndex,chest } = outfit, count = field.count, made = [], way = new THREE.Vector3();
  const sewnOn = field.shown ??= relax(field.arms,1,skin.rings,8); // the seam of a sleeve is one soft line
  const measures = { arm:field.arm,elbow:field.elbow,leg:field.leg,knee:field.knee,chest };
  const colour = kind => BOTTOMS.includes(kind) ? L.trousers : kind==='tights' ? '#17151b' : kind==='fleece' ? '#cbbd9d' : kind in CUTS ? L.jacketColour : L.shirt;
  const materials = {}, fabric = kind => materials[kind] ??= clothMaterial(kind,colour(kind),measures);
  const marks = (g,position,cut,limb,spin) => {
    g.setAttribute('rest',new THREE.BufferAttribute(position,3)); g.setAttribute('cut',new THREE.BufferAttribute(cut,1));
    g.setAttribute('limb',new THREE.BufferAttribute(limb,3)); g.setAttribute('spin',new THREE.BufferAttribute(spin,2));
  };
  // The hem of a jacket hangs like the rest of it, see `hang`.
  const hung = base.hungIndex ??= skinIndex.map(b=>{ const leg = /^(thigh|shin)\.(.)/.exec(base.bones[b]); return leg ? base.bones.length+(leg[2]==='L' ? 0 : 1) : b; });
  const shape = (layer,fit) => {
    const k = layers.indexOf(layer), last = shaped[k];
    if (last?.layer!==layer || last.fit!==fit) shaped[k] = { layer,fit,position:layer.blend(fit,last?.position.length===3*count ? last.position : undefined) };
    return shaped[k].position;
  };
  for (const layer of layers) {
    const { geometry:g,ids } = compact({ ...skin,skinIndex:/top|jacket/.test(layer.name) ? hung : skinIndex,position:layer.position,normal:normals(layer.position,skin.quads,room(3*count)) },layer.keep), n = ids.length;
    const cut = new Float32Array(n), limb = new Float32Array(3*n), spin = new Float32Array(2*n);
    for (const [j,i] of ids.entries()) {
      // Only trousers are painted along the leg. The hem of a jacket is all one piece.
      const arm = field.arms[i], leg = /top|jacket/.test(layer.name) ? 0 : field.legs[i];
      cut[j] = layer.cut[i]; limb.set([sewnOn[i],leg,field.along[i]],3*j);
      if (arm>0.02 || leg>0.02) spin.set(field.locate(layer.flat,i,arm>leg ? 'arm' : 'leg',way).spin,2*j);
    }
    const rest = new Float32Array(3*n); for (const [j,i] of ids.entries()) for (let d=0;d<3;d++) rest[3*j+d] = layer.flat[3*i+d];
    marks(g,rest,cut,limb,spin); if (layer.deep) g.setAttribute('deep',new THREE.BufferAttribute(Float32Array.from(ids,i=>layer.deep[i]),1));
    if (!layer.near) {
      const used = new Uint8Array(count), near = [];
      for (const i of ids) used[i] = 1;
      for (let f=0;f<skin.quads.length;f+=4) { const quad = skin.quads.subarray(f,f+4); if (quad.some(i=>used[i])) near.push(...quad); }
      layer.near = Uint32Array.from(near);
    }
    made.push({ name:layer.name,geometry:g,material:fabric(layer.kind),reshape(fit) {
      const position = shape(layer,fit), facing = normals(position,layer.near,room(3*count));
      spread(position,ids,g.attributes.position); spread(facing,ids,g.attributes.normal);
    } });
  }
  for (const { name,kind,position,edge,index,near,share,under,from,blend } of extras) {
    const n = edge.length, g = new THREE.BufferGeometry().setIndex(index);
    const bone = new Uint8Array(4*n), weight = new Float32Array(4*n);
    for (let k=0;k<n;k++) {
      const totals = new Map();
      for (let m=4*k;m<4*k+4;m++) for (let w=4*near[m];w<4*near[m]+4;w++) if (skin.skinWeight[w]) {
        totals.set(skinIndex[w],(totals.get(skinIndex[w]) ?? 0)+share[m]*skin.skinWeight[w]);
      }
      if (name==='skirt') hang(totals,position.subarray(3*k,3*k+3),from,base.bones);
      const list = [...totals].sort((a,b)=>b[1]-a[1]).slice(0,4), sum = list.reduce((a,b)=>a+b[1],0);
      list.forEach(([b,w],m)=>{ bone[4*k+m] = b; weight[4*k+m] = w/sum; });
    }
    g.setAttribute('position',new THREE.BufferAttribute(position.slice(),3)); g.setAttribute('skinIndex',new THREE.BufferAttribute(bone,4)); g.setAttribute('skinWeight',new THREE.BufferAttribute(weight,4));
    marks(g,position,edge,new Float32Array(3*n),new Float32Array(2*n));
    if (name==='skirt') {
      // Sitting down, it closes around the thighs and reaches for the knees. Over trousers it needs more room.
      const flat = new Float32Array(3*n), room = kind in CUTS && !/skirt/.test(L.bottom) ? 0.045 : 0;
      for (let k=0;k<n;k++) {
        const x = position[3*k], y = position[3*k+1], z = position[3*k+2], low = smooth(-y,0.02,0.24), out = room*smooth(-y,-0.02,0.09)/Math.hypot(x,z);
        flat.set([-0.12*x*low+x*out,-0.07*low,-0.66*Math.max(0,z)*low+Math.min(0,z)*out],3*k);
      }
      g.morphTargetsRelative = true; g.morphAttributes.position = [new THREE.BufferAttribute(flat,3)];
    }
    g.computeVertexNormals();
    made.push({ name,geometry:g,material:fabric(kind),reshape(fit) {
      const to = g.attributes.position; if (blend) { blend(fit,to.array); to.needsUpdate = true; g.computeVertexNormals(); return; }
      const moved = shape(under,fit);
      for (let k=0;k<n;k++) for (let d=0;d<3;d++) {
        let shift = 0;
        for (let m=4*k;m<4*k+4;m++) shift += share[m]*(moved[3*near[m]+d]-under.position[3*near[m]+d]);
        to.array[3*k+d] = position[3*k+d]+shift;
      }
      to.needsUpdate = true; g.computeVertexNormals();
    } });
  }
  // Skin well inside a garment is never seen and could poke through a fold.
  const covered = (...quad) => layers.some(({ cut })=>quad.every(i=>cut[i]>0.014));
  return { pieces:made,covered };
}

// The waist of a skirt sits on the hips. Lower down each half goes with its thigh, through two bones that follow the ones of the body and
// keep the hem level (human-model.js). A coat lets go of the body at `from`.
function hang(totals,[x,up,z],from,bones) {
  // The lap lifts with the leg from just under the hip, or the thigh would push through it.
  const y = -up, lap = smooth(-z,-0.02,0.07), r = smooth(x,-0.09,0.09);
  const free = lerp(0.82*smooth(y,-0.02,0.3),0.94*smooth(y,-0.05,0.09),lap), k = from===undefined ? 1 : smooth(from-up,0,0.07);
  for (const [b,w] of totals) totals.set(b,(1-k)*w);
  for (const [b,w] of [[bones.indexOf('pelvis'),1-free],[bones.length,free*(1-r)],[bones.length+1,free*r]]) totals.set(b,(totals.get(b) ?? 0)+k*w);
}
