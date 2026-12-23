// The clothes of the nineties for the full-mesh body: trousers, tops and jackets are shells lifted off the
// body one over the other, cut to a smooth edge in the shader. Collars and skirts are sheets of their own that
// follow the garment under them. Metres in hip space, forward along -z, arms in the reference pose.
import * as THREE from 'three';
import { normals, relax, shapeBlend } from './human-body.js';
import { sockShape, SOCK } from './runner-sock.js';
import { clothMaterial } from './cloth.js';

const { smoothstep:smooth, lerp } = THREE.MathUtils;
const TAU = 2*Math.PI, WAIST = 0.088;

// Where each jacket ends, how wide it stands open and how its collar is made.
export const CUTS = {
  denim:{ hem:-0.045, open:[0.034,0.03], collar:'fold', lapel:0.062, thick:0.013 },
  leather:{ hem:-0.03, open:[0.03,0.055], collar:'fold', lapel:0.075, thick:0.017, rib:true, pads:0.008 },
  tracksuit:{ hem:-0.055, zip:0.3, collar:'stand', thick:0.018, rib:true }
};
// Half the width of the opening at a height, or nothing where the jacket is zipped.
export const gapAt = ({ open,zip },y) => zip ? Math.max(0,y-zip)*0.42 : open[0]+open[1]*smooth(y,0.02,0.4);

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

// The outline of the trunk in 5 degree steps, hung from the widest point above each level.
function drape(position,use,slope,span = false) {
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
  // Cloth spans the hollow of the spine: each point of the back lies on or outside the line between its neighbours.
  const worn = span && table.slice();
  if (span) for (let j=0;j<rows;j++) for (let b=bins/4;b<=3*bins/4;b++) for (let k=1;k<=8;k++) {
    const p = worn[j*bins+b-k], q = worn[j*bins+b+k];
    if (p && q) table[j*bins+b] = Math.max(table[j*bins+b],2*p*q*Math.cos(TAU*k/bins)/(p+q));
  }
  let from = table;
  for (let pass=0;pass<5;pass++) {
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

// A sheet of its own that follows the garment under it. `near` ties each point to the body.
function sheet(rows,columns,point,under,closed = false) {
  const n = rows*columns, position = new Float32Array(3*n), edge = new Float32Array(n), index = [];
  for (let j=0;j<rows;j++) for (let i=0;i<columns;i++) {
    const [x,y,z,cut] = point(i/(columns-(closed ? 0 : 1)),j/(rows-1)), k = j*columns+i;
    position.set([x,y,z],3*k); edge[k] = cut;
    const next = closed ? (i+1)%columns : i+1;
    if (j && next<columns) { const a = k-columns, b = (j-1)*columns+next, c = j*columns+next; index.push(a,k,b,b,k,c); }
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
function collar(layer,skin,J,{ kind,stand,fall,gap }) {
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
  const reach = Math.round(bins/2-(gap/0.09)*bins/TAU);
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
  const columns = 73, rows = kind==='stand' ? 9 : 15;
  return sheet(rows,columns,(u,v)=>{
    const b = bins/2+(2*u-1)*reach, i = Math.max(0,Math.min(bins-2,Math.floor(b))), f = b-i, end = Math.abs(2*u-1);
    const r0 = lerp(line[i][0],line[i+1][0],f)+0.001, y0 = lerp(line[i][1],line[i+1][1],f)-0.006;
    const a = (b/bins-0.5)*TAU, tall = stand*(1-0.88*smooth(end,0.74,1));
    const edge = Math.min((1-end)*reach/bins*TAU*0.08,kind==='stand' ? (1-v)*tall : (1-v)*fall)+0.0004;
    let r = r0, y = y0;
    if (kind==='stand') { r = r0+0.004*Math.sin(Math.PI*v)-0.006*v; y = y0+tall*v; }
    else if (v<0.35) { const t = v/0.35; r = r0-0.002+0.004*t*t; y = y0+tall*Math.sin(t*Math.PI/2); }
    else {
      // Walk down the shoulder by the length of the fold. The points at the front hang longer.
      const t = (v-0.35)/0.65, length = t*(fall+0.034*smooth(end,0.62,0.97));
      let walked = 0, at = r0, low = ground(b,r0);
      while (walked<length && at<0.17) { const next = Math.min(low,ground(b,at+0.002)); walked += Math.hypot(0.002,next-low); at += 0.002; low = next; }
      const over = 1-smooth(t,0,0.42);
      r = Math.max(r0+0.006+0.008*Math.sin(Math.min(1,2.2*t)*Math.PI/2),at+0.004); y = lerp(low+0.008,y0+tall,over);
      y = Math.max(y,low+0.007);
    }
    return [r*Math.sin(a),y,zc+r*Math.cos(a),edge];
  },{ position:P,use:Uint8Array.from(cut,c=>c>-0.006 ? 1 : 0) });
}

function skirt(under,use,outline,waist) {
  const top = 0.082, low = -0.335;
  return sheet(26,96,(u,v)=>{
    const a = u*TAU, y = lerp(top,low,v), s = Math.sin(a), c = -Math.cos(a), hip = 0.005;
    const at = Math.max(-0.075,y), body = outline(s*0.1,at,hip+c*0.1);
    // Falls from the hips and swings out a little, with soft folds towards the hem.
    const flare = 0.075*smooth(-y,0,0.33), fold = 0.007*smooth(-y,0,0.3)*Math.sin(9*a+0.8*Math.sin(2*a));
    const r = body+0.011+flare+fold;
    return [r*s,y,hip+r*c,Math.min(waist-y,y-low)+0.0004];
  },{ position:under,use },true);
}

// Each combination on a reference body, layer by layer. Independent of colours and proportions. In steps, see human-model.js.
const wardrobe = new Map();
export function* sewOutfit(sex,base,bones,{ top,jacket,bottom }) {
  const key = [sex,top,jacket,bottom].join();
  if (wardrobe.has(key)) return wardrobe.get(key);
  const { skin,joints:J } = base, { position:P,rings } = skin, field = base.limbs ??= limbs(skin,J,bones);
  const { count,arms,legs,along,locate } = field, lift = lifter(skin), way = new THREE.Vector3();
  const skinIndex = base.sleeveIndex ??= sleeveWeights(skin,bones), scale = sex==='male' ? 1 : 0.92, chest = J['r-shoulder'][1]/0.457;
  const trunk = Uint8Array.from({ length:count },(_,i)=>arms[i]<0.25 && P[3*i+1]>-0.09 && P[3*i+1]<0.55 ? 1 : 0);
  const layers = [], clear = Float32Array.from(P);
  const over = (layer,passes) => { for (let i=0;i<count;i++) if (layer.cut[i]>0) for (let d=0;d<3;d++) clear[3*i+d] = layer.position[3*i+d]; layers.push(layer); return passes; };
  const hangs = /skirt/.test(bottom), jeans = bottom==='jeans';

  // Trousers, or tights under a skirt.
  {
    const legs2 = field.leg, position = lift(i=>hangs ? 0.0016 : 0.007+0.006*smooth(legs[i],0.2,0.8),hangs ? 1 : 6,hangs ? 0.0014 : 0.006);
    if (!hangs) for (let i=0;i<count;i++) if (legs[i]>0.25) {
      const { r,out,spin,dir } = locate(position,i,'leg',way), t = along[i], k = smooth(legs[i],0.35,0.9)*smooth(t,0.1,0.3);
      const a = Math.atan2(...spin), knee = Math.exp(-(((t-field.knee)/0.07)**2)), low = smooth(t,0.62*legs2,legs2);
      const wide = scale*(jeans ? lerp(0.082,0.067,smooth(t,0.08,0.44)) : lerp(0.092,0.071,smooth(t,0.1,0.6)));
      // Cloth gathers behind the knee and stacks up over the shoe.
      const fold = 0.0035*knee*Math.sin(70*t+3*Math.cos(a))+0.0042*low*Math.sin(95*t+2.2*Math.sin(a+1)+(P[3*i]<0 ? 1.3 : 0))+0.002*Math.sin(3*a+13*t);
      const push = k*(Math.max(r,wide)-r)+k*fold;
      for (let d=0;d<3;d++) position[3*i+d] += out.getComponent(d)*push+dir.getComponent(d)*0.034*smooth(t,0.55*legs2,legs2);
    }
    const cut = new Float32Array(count);
    for (let i=0;i<count;i++) cut[i] = arms[i]>0.02 ? -1 : Math.min(WAIST-P[3*i+1],legs[i]>0.4 ? legs2-0.006-along[i] : 1);
    over({ name:hangs ? 'tights' : 'trousers',kind:hangs ? 'tights' : bottom,cut:relax(cut,1,rings,2),position:hangs ? position : relax(position,3,rings,1) });
  }
  const seat = Float32Array.from(clear); yield;

  // A body of cloth that hangs from the chest, with sleeves.
  function bodice({ thick,hem,sleeve,wide,cuff,tuck,rib,pads = 0,neck,gap,crease = 1 }) {
    const outline = drape(clear,trunk,0.08,true), pit = J['r-shoulder'][1]-0.1;
    const position = lift(i=>thick*0.8+pads*smooth(P[3*i+1],pit+0.05,pit+0.11)*(1-arms[i]),5,0.7*thick);
    for (let i=0;i<count;i++) {
      const [x,y,z] = position.subarray(3*i,3*i+3), hang = (1-smooth(y,pit-0.07,pit+0.05))*(1-smooth(arms[i],0.1,0.45));
      if (hang>0) {
        const r = Math.hypot(x,z-0.005), a = Math.atan2(x,-(z-0.005)), flank = smooth(Math.abs(x)/r,0.55,0.95);
        const folds = crease*(0.0042*(1-smooth(y,0.02,0.22))*Math.sin(5*a+0.8*Math.sin(3*a)+14*y)+0.0034*flank*Math.sin(46*y+5*a)+0.002*Math.sin(11*a-22*y));
        const under = Math.hypot(clear[3*i],clear[3*i+2]-0.005);
        let to = Math.max(r,outline(x,y,z)+thick)+folds;
        // Tucked into the waistband, or gathered by the knit at the hem.
        if (tuck) to = lerp(under+0.004,to,smooth(y,0.085,0.17));
        if (rib) to = lerp(under+(hangs ? 0.02 : 0.009),to+0.006*smooth(y,hem+0.04,hem+0.08)*(1-smooth(y,hem+0.1,hem+0.18)),smooth(y,hem+0.03,hem+0.075));
        to = Math.max(to,under+(tuck ? 0.0035 : 0.007));
        const k = lerp(r,to,hang)/r;
        position[3*i] = x*k; position[3*i+2] = 0.005+(z-0.005)*k;
      }
      if (arms[i]>0.3) {
        const { r,out,spin } = locate(position,i,'arm',way), t = along[i], a = Math.atan2(...spin);
        const free = smooth(t,0.03,0.14)*smooth(arms[i],0.3,0.8), end = smooth(t,sleeve-0.075,sleeve-0.045);
        const bend = Math.exp(-(((t-field.elbow)/0.06)**2)), loose = scale*lerp(wide[0],wide[1],smooth(t,0.05,sleeve));
        const fold = crease*(0.0036*bend*Math.sin(88*t+2*Math.sin(a))+0.0026*Math.sin(4*a+46*t)*(1-end)+0.0022*Math.sin(60*t+a)*(1-end));
        const to = lerp(Math.max(r,loose),Math.max(r-0.002,scale*(cuff ?? wide[1])),end)+fold;
        for (let d=0;d<3;d++) position[3*i+d] += out.getComponent(d)*0.94*free*(to-r);
      }
    }
    const cut = new Float32Array(count);
    for (let i=0;i<count;i++) {
      const y = P[3*i+1], x = Math.abs(position[3*i]);
      cut[i] = Math.min(position[3*i+1]-hem,neckline(P,i,J,neck),arms[i]>0.5 ? sleeve-along[i] : 1);
      if (gap && P[3*i+2]<J.neck[2]-0.02) cut[i] = Math.min(cut[i],x-gap(y/chest));
    }
    // A round neck is one soft line. An opening down the front stays crisp.
    return { cut:relax(cut,1,rings,neck.vee || gap ? 3 : 10),position:relax(position,3,rings,2) };
  }

  const shirt = /shirt/.test(top), knit = top==='sweater', covered = jacket!=='none', extras = [];
  const upper = { name:'top',kind:top,...bodice(knit
    ? { thick:0.012,hem:-0.045,sleeve:covered ? 0.13 : field.arm-0.004,wide:[0.064,0.05],cuff:0.04,rib:true,neck:{ ring:0.062,dip:-0.018 } }
    : { thick:0.007,hem:0.048,tuck:true,sleeve:covered || top==='tee' ? 0.15 : field.arm-0.01,wide:[0.06,0.047],cuff:0.04,
      neck:shirt ? { ring:0.064,dip:-0.012,vee:0.062 } : { ring:0.066,dip:-0.006 } }) };
  over(upper); yield;
  if (shirt) extras.push({ name:'collar',kind:top,...collar(upper,skin,J,{ kind:'fold',stand:0.026,fall:0.042,gap:0.025 }) });
  if (hangs) extras.push({ name:'skirt',kind:bottom,...skirt(seat,Uint8Array.from({ length:count },(_,i)=>arms[i]<0.1 && P[3*i+1]<0.1 && P[3*i+1]>-0.42 ? 1 : 0),drape(seat,trunk,0.02),knit ? -0.025 : 0.082) }); // nothing of it above a sweater's hem, where it could poke through
  yield; if (covered) {
    const cut = CUTS[jacket], outer = { name:'jacket',kind:jacket,...bodice({ thick:cut.thick,hem:cut.hem,sleeve:field.arm+0.004,
      wide:jacket==='denim' ? [0.069,0.054] : [0.077,0.06],cuff:0.045,rib:cut.rib,pads:cut.pads,crease:1.25,
      neck:{ ring:0.074,dip:0.012 },gap:y=>gapAt(cut,y) }) };
    over(outer); yield;
    extras.push({ name:'collar',kind:jacket,...collar(outer,skin,J,cut.collar==='fold' ? { kind:'fold',stand:0.026,fall:0.054,gap:cut.lapel } : { kind:'stand',stand:0.046,gap:0.034 }) });
  }
  // Cloth deep under a jacket is never seen and could poke through a fold.
  const outer = covered && layers.at(-1).cut;
  const hidden = (layer,i) => outer && layer.name==='top' && outer[i]>0.12;
  for (const layer of layers) {
    layer.keep = (a,b,c,d) => Math.max(layer.cut[a],layer.cut[b],layer.cut[c],layer.cut[d])>-0.004 && !(hidden(layer,a) && hidden(layer,b) && hidden(layer,c) && hidden(layer,d));
    layer.normal = normals(layer.position,skin.quads); layer.blend = shapeBlend(layer.position,base);
  }
  for (const extra of extras) extra.under = layers.find(l=>l.position===extra.U) ?? layers[0];
  const outfit = { layers,extras,field,skinIndex,chest };
  wardrobe.set(key,outfit);
  return outfit;
}

// Dress the reference body. Each piece comes with a `reshape` that follows the proportions.
export function dress({ outfit,base,L,compact }) {
  const { skin } = base, { layers,extras,field,skinIndex,chest } = outfit, count = field.count, made = [], way = new THREE.Vector3();
  const measures = { arm:field.arm,elbow:field.elbow,leg:field.leg,knee:field.knee,chest };
  const colour = kind => /skirt|jeans|track pants/.test(kind) ? L.trousers : kind==='tights' ? '#17151b' : kind in CUTS ? L.jacketColour : L.shirt;
  const materials = {}, fabric = kind => materials[kind] ??= clothMaterial(kind,colour(kind),measures);
  const marks = (g,position,cut,limb,spin) => {
    g.setAttribute('rest',new THREE.BufferAttribute(position,3)); g.setAttribute('cut',new THREE.BufferAttribute(cut,1));
    g.setAttribute('limb',new THREE.BufferAttribute(limb,3)); g.setAttribute('spin',new THREE.BufferAttribute(spin,2));
  };
  const shaped = new Map();
  const shape = (layer,fit) => {
    if (shaped.get(layer)?.fit!==fit) shaped.set(layer,{ fit,position:layer.blend(fit,shaped.get(layer)?.position ?? new Float32Array(3*count)) });
    return shaped.get(layer).position;
  };
  for (const layer of layers) {
    const { geometry:g,ids } = compact({ ...skin,skinIndex,position:layer.position,normal:layer.normal },layer.keep), n = ids.length;
    const cut = new Float32Array(n), limb = new Float32Array(3*n), spin = new Float32Array(2*n);
    for (const [j,i] of ids.entries()) {
      const arm = field.arms[i], leg = field.legs[i];
      cut[j] = layer.cut[i]; limb.set([arm,leg,field.along[i]],3*j);
      if (arm>0.02 || leg>0.02) spin.set(field.locate(layer.position,i,arm>leg ? 'arm' : 'leg',way).spin,2*j);
    }
    marks(g,g.attributes.position.array.slice(),cut,limb,spin);
    const used = new Uint8Array(count), near = [], facing = new Float32Array(3*count);
    for (const i of ids) used[i] = 1;
    for (let f=0;f<skin.quads.length;f+=4) { const quad = skin.quads.subarray(f,f+4); if (quad.some(i=>used[i])) near.push(...quad); }
    made.push({ name:layer.name,geometry:g,material:fabric(layer.kind),reshape(fit) {
      const position = shape(layer,fit);
      normals(position,near,facing);
      spread(position,ids,g.attributes.position); spread(facing,ids,g.attributes.normal);
    } });
  }
  for (const { name,kind,position,edge,index,near,share,under } of extras) {
    const n = edge.length, g = new THREE.BufferGeometry().setIndex(index);
    const bone = new Uint8Array(4*n), weight = new Float32Array(4*n);
    for (let k=0;k<n;k++) {
      const totals = new Map();
      for (let m=4*k;m<4*k+4;m++) for (let w=4*near[m];w<4*near[m]+4;w++) if (skin.skinWeight[w]) {
        totals.set(skinIndex[w],(totals.get(skinIndex[w]) ?? 0)+share[m]*skin.skinWeight[w]);
      }
      const list = [...totals].sort((a,b)=>b[1]-a[1]).slice(0,4), sum = list.reduce((a,b)=>a+b[1],0);
      list.forEach(([b,w],m)=>{ bone[4*k+m] = b; weight[4*k+m] = w/sum; });
    }
    if (name==='skirt') hangSkirt(position,bone,weight,base.bones);
    g.setAttribute('position',new THREE.BufferAttribute(position.slice(),3)); g.setAttribute('skinIndex',new THREE.BufferAttribute(bone,4)); g.setAttribute('skinWeight',new THREE.BufferAttribute(weight,4));
    marks(g,position,edge,new Float32Array(3*n),new Float32Array(2*n));
    if (name==='skirt') {
      // Sitting down, it closes around the thighs and reaches for the knees.
      const flat = new Float32Array(3*n);
      for (let k=0;k<n;k++) { const low = smooth(-position[3*k+1],0.02,0.24); flat.set([-0.12*position[3*k]*low,-0.07*low,-0.66*Math.max(0,position[3*k+2])*low],3*k); }
      g.morphTargetsRelative = true; g.morphAttributes.position = [new THREE.BufferAttribute(flat,3)];
    }
    g.computeVertexNormals();
    made.push({ name,geometry:g,material:fabric(kind),reshape(fit) {
      const moved = shape(under,fit), to = g.attributes.position;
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

// The waist of a skirt sits on the hips. Lower down each half goes with its thigh.
function hangSkirt(position,bone,weight,bones) {
  const [pelvis,left,right] = ['pelvis','thigh.L','thigh.R'].map(b=>bones.indexOf(b));
  for (let k=0;k<bone.length/4;k++) {
    // The lap lifts with the leg from just under the hip, or the thigh would push through it.
    const x = position[3*k], y = -position[3*k+1], lap = smooth(-position[3*k+2],-0.02,0.07), r = smooth(x,-0.09,0.09);
    const free = lerp(0.82*smooth(y,-0.02,0.3),0.94*smooth(y,-0.05,0.09),lap);
    bone.set([pelvis,left,right,0],4*k); weight.set([1-free,free*(1-r),free*r,0],4*k);
  }
}
