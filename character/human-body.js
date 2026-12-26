// Geometry of the full-mesh bodies (human-model.js). Pure: unpacks human-data.js from
// tools/human-mesh.mjs into arrays. Metres in hip space, +y up, forward along -z.

export function unpack(base64) {
  const { buffer } = Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
  const size = new DataView(buffer).getUint32(0,true);
  const info = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size)));
  const { n,quads } = info;
  let at = 4+size;
  function take(Type,length) {
    const out = new Type(buffer,at,length);
    at += Math.ceil(out.byteLength/4)*4;
    return out;
  }
  const points = Object.fromEntries(Object.keys(info.joints).map(sex=>[sex,take(Int16Array,3*n)]));
  return { ...info,points,quads:take(Uint16Array,4*quads),uv:take(Uint16Array,2*n),
    skinIndex:take(Uint8Array,4*n),skinWeight:take(Uint8Array,4*n),face:take(Uint8Array,3*n) };
}

// The stride needs longer legs than the reference body. Take most of the difference
// in the legs and share the rest with the trunk. `size` brings the total back to 1.76 m.
export const TRUNK = { male:0.98, female:1.11 };
// The packed bodies have the wrists and the waist of a doll. These bring them to the girths of a slim adult: the means of
// ANSUR II (6068 people, NATICK/TR-15/007) less about 0.8 of a deviation, and make the chest as deep
// as it should be instead of wide. Fractions to widen by, at heights over the hip
// joint for the trunk (`front` and `back` in metres) and at shares of the length for the limbs. The arms move `inward` by metres.
const FLESH = {
  male:{ side:[[-0.1,0],[0,0.03],[0.08,0.06],[0.15,0.1],[0.22,0.01],[0.29,-0.075],[0.41,-0.06],[0.5,0]],front:[[-0.06,0],[0.04,0.006],[0.12,0.013],[0.2,0.011],[0.31,0.013],[0.4,0.006],[0.48,0]],back:[[-0.12,0],[-0.02,0.018],[0.06,0.013],[0.15,0.008],[0.3,0.013],[0.4,0.007],[0.5,0]],
    neck:0.07,inward:0.009,upper:[[0,-0.05],[0.25,-0.03],[0.5,0.07],[1,0.13]],fore:[[0,0.13],[0.3,0.16],[1,0.18],[1.18,0.08],[1.4,0]],thigh:[[0,0.03],[0.3,0.08],[1,0.1]],shin:[[0,0.1],[0.25,0.05],[1,0.06]],hand:0.95 },
  female:{ side:[[-0.1,0],[0,0.05],[0.1,0.1],[0.2,0.16],[0.3,0.01],[0.4,-0.02],[0.48,0]],front:[[-0.06,0],[0.04,0.007],[0.14,0.012],[0.24,0.009],[0.33,0.008],[0.42,0]],back:[[-0.12,0],[-0.02,0.012],[0.08,0.012],[0.2,0.012],[0.32,0.014],[0.45,0]],
    neck:0.08,inward:0.003,upper:[[0,-0.02],[0.4,0.1],[1,0.15]],fore:[[0,0.15],[0.3,0.13],[1,0.19],[1.18,0.08],[1.4,0]],thigh:[[0,0.04],[0.3,0.11],[1,0.15]],shin:[[0,0.15],[0.25,0.11],[1,0.08]],hand:1.03 }
};
function at(knots,t) {
  if (t<=knots[0][0]) return knots[0][1];
  let k = 1; while (k<knots.length && knots[k][0]<=t) k++; if (k===knots.length) return knots[k-1][1];
  const [a,u] = knots[k-1], [b,v] = knots[k]; return u+(v-u)*smooth(t,a,b);
}
function flesh(position,J,parts,{ side,front,back,neck,inward,upper,fore,thigh,shin,hand }) {
  const limbs = ['l-','r-'].map(s=>[['shoulder','elbow',upper,1],['elbow','hand',fore,2],['upper-leg','knee',thigh,4],['knee','ankle',shin,5]].map(([from,to,knots,part])=>{
    const a = J[s+from], d = J[s+to].map((v,k)=>v-a[k]), l = Math.hypot(...d); return { a,d:d.map(v=>v/l),l,knots,part };
  }));
  for (let i=0;i<position.length;i+=3) {
    const p = position.subarray(i,i+3), w = parts.subarray(PARTS.length*i/3,PARTS.length*(i/3+1)), [x,y,z] = p, half = x<0 ? 0 : 1;
    const trunk = Math.max(0,1-w[1]-w[2]-w[3]-w[4]-w[5]-w[6]-w[7])+0.6*w[4]*smooth(y,-0.16,0);
    p[0] += trunk*x*at(side,y);
    // Most in the middle of the back and the belly, none at the sides.
    const out = z+0.03, round = trunk*smooth(Math.abs(out),0,0.08); p[2] += round*(out<0 ? -at(front,y) : at(back,y));
    const throat = w[7]*(1-smooth(y,J.head[1]-0.05,J.head[1]+0.01)); p[0] += throat*neck*x; p[2] += throat*neck*(z-J.neck[2]-0.4*(J.head[2]-J.neck[2]));
    for (const { a,d,l,knots,part } of limbs[half]) {
      const k = w[part]+(part===2 ? w[3] : 0); if (!k) continue;
      const q = [x-a[0],y-a[1],z-a[2]], along = q[0]*d[0]+q[1]*d[1]+q[2]*d[2], grow = k*at(knots,along/l);
      for (let c=0;c<3;c++) p[c] += grow*(q[c]-along*d[c]);
    }
    // The arm as a whole, and the collarbone along its length.
    p[0] -= (half ? 1 : -1)*inward*(w[1]+w[2]+w[3]+w[0]*Math.min(1,Math.abs(x)/J['r-shoulder'][0]));
    const wrist = J[(half ? 'r-' : 'l-')+'hand']; for (let c=0;c<3;c++) p[c] += w[3]*(hand-1)*(p[c]-wrist[c]);
  }
}
export function fitBody(pack,sex) {
  const k = TRUNK[sex]/10, raw = pack.joints[sex];
  const hip = raw['l-upper-leg'];
  const place = (x,y,z) => [-k*x,k*(y-hip[1]),-k*(z-hip[2])];
  const joints = Object.fromEntries(Object.entries(raw).map(([name,p])=>[name,place(...p)]));
  const source = pack.points[sex], position = new Float32Array(source.length);
  let top = 0;
  for (let i=0;i<source.length;i+=3) {
    const p = place(source[i]/pack.unit,source[i+1]/pack.unit,source[i+2]/pack.unit);
    position.set(p,i);
    top = Math.max(top,p[1]);
  }
  const { hand,inward } = FLESH[sex]; flesh(position,joints,partWeights(pack,pack.bones),FLESH[sex]);
  for (const [name,p] of Object.entries(joints)) if (name.includes('finger')) { const wrist = joints[name.slice(0,2)+'hand']; joints[name] = p.map((v,c)=>wrist[c]+hand*(v-wrist[c])); }
  for (const [name,p] of Object.entries(joints)) if (/^[lr]-(shoulder|elbow|hand|finger)/.test(name)) p[0] -= Math.sign(p[0])*inward;
  return { position,joints,size:1.76/(0.979+top) };
}

const topFour = totals => {
  const list = [...totals].sort((a,b)=>b[1]-a[1]).slice(0,4);
  const sum = list.reduce((a,b)=>a+b[1],0);
  return list.map(([bone,w])=>[bone,w/sum]);
};

// One Catmull-Clark step. Open edges stay on their own curve. `extra` holds arrays of
// per-vertex values that are averaged without smoothing.
// `refine` does the same to other places of the same points.
export function subdivide({ position,quads,skinIndex,skinWeight,extra = [] }) {
  const n = position.length/3, faces = quads.length/4, edges = new Map();
  const ends = [], around = [];
  const corner = new Uint32Array(quads.length);
  for (let f=0;f<faces;f++) for (let k=0;k<4;k++) {
    const a = quads[4*f+k], b = quads[4*f+(k+1)%4];
    const key = Math.min(a,b)*65536*4+Math.max(a,b);
    let e = edges.get(key);
    if (e===undefined) { e = ends.length; edges.set(key,e); ends.push([a,b]); around.push([]); }
    around[e].push(f);
    corner[4*f+k] = e;
  }
  const count = n+faces+ends.length;
  const face = f=>n+f, edge = e=>n+faces+e;
  const parents = Array(count);
  for (let i=0;i<n;i++) parents[i] = [i];
  for (let f=0;f<faces;f++) {
    parents[face(f)] = [...quads.subarray(4*f,4*f+4)];
  }
  for (let e=0;e<ends.length;e++) parents[edge(e)] = ends[e];
  function refine(position) {
    const out = new Float32Array(3*count);
    for (let f=0;f<faces;f++) for (let k=4*f;k<4*f+4;k++) for (let d=0;d<3;d++) out[3*face(f)+d] += position[3*quads[k]+d]/4;
    const valence = new Uint16Array(n), sum = new Float32Array(3*n), rim = new Uint8Array(n), rimSum = new Float32Array(3*n);
    for (let e=0;e<ends.length;e++) {
      const [a,b] = ends[e], open = around[e].length<2;
      for (let d=0;d<3;d++) {
        const mid = (position[3*a+d]+position[3*b+d])/2;
        out[3*edge(e)+d] = open ? mid : (mid+(out[3*face(around[e][0])+d]+out[3*face(around[e][1])+d])/2)/2;
        sum[3*a+d] += 2*mid; sum[3*b+d] += 2*mid;
        if (open) { rimSum[3*a+d] += mid; rimSum[3*b+d] += mid; }
      }
      valence[a]++; valence[b]++;
      if (open) { rim[a]++; rim[b]++; }
    }
    for (let f=0;f<faces;f++) for (let k=0;k<4;k++) {
      for (let d=0;d<3;d++) sum[3*quads[4*f+k]+d] += out[3*face(f)+d];
    }
    for (let i=0;i<n;i++) for (let d=0;d<3;d++) {
      const v = valence[i], p = position[3*i+d];
      out[3*i+d] = !v ? p : rim[i]===2 ? p/2+rimSum[3*i+d]/4 : rim[i] ? p
        : p*(v-3)/v+sum[3*i+d]/(v*v);
    }
    return out;
  }
  const cells = new Uint32Array(16*faces);
  for (let f=0;f<faces;f++) for (let k=0;k<4;k++) {
    cells.set([quads[4*f+k],edge(corner[4*f+k]),face(f),edge(corner[4*f+(k+3)%4])],16*f+4*k);
  }
  const index = new Uint8Array(4*count), weight = new Float32Array(4*count);
  for (let i=0;i<count;i++) {
    const totals = new Map();
    for (const p of parents[i]) for (let k=4*p;k<4*p+4;k++) {
      if (skinWeight[k]) totals.set(skinIndex[k],(totals.get(skinIndex[k]) ?? 0)+skinWeight[k]);
    }
    for (const [k,[bone,w]] of topFour(totals).entries()) { index[4*i+k] = bone; weight[4*i+k] = w; }
  }
  return { refine,position:refine(position),quads:cells,skinIndex:index,skinWeight:weight,extra:extra.map(values=>{
    const size = values.length/n, next = new Float32Array(size*count);
    for (let i=0;i<count;i++) for (const p of parents[i]) {
      for (let d=0;d<size;d++) next[size*i+d] += values[size*p+d]/parents[i].length;
    }
    return next;
  }) };
}

// Room to work out something that is copied at once, so that not every person keeps their own.
const rooms = {};
export const room = (length,use = '') => rooms[length+use] ??= new Float32Array(length);

export function normals(position,quads,out = new Float32Array(position.length)) {
  const p = position;
  out.fill(0);
  for (let f=0;f<quads.length;f+=4) {
    const a = 3*quads[f], b = 3*quads[f+1], c = 3*quads[f+2], d = 3*quads[f+3];
    const ux = p[c]-p[a], uy = p[c+1]-p[a+1], uz = p[c+2]-p[a+2];
    const vx = p[d]-p[b], vy = p[d+1]-p[b+1], vz = p[d+2]-p[b+2];
    const x = uy*vz-uz*vy, y = uz*vx-ux*vz, z = ux*vy-uy*vx;
    for (let k=f;k<f+4;k++) { const i = 3*quads[k]; out[i] += x; out[i+1] += y; out[i+2] += z; }
  }
  for (let i=0;i<out.length;i+=3) {
    const l = Math.hypot(out[i],out[i+1],out[i+2]) || 1;
    out[i] /= l; out[i+1] /= l; out[i+2] /= l;
  }
  return out;
}

export function neighbours(count,quads) {
  const sets = Array.from({length:count},()=>new Set());
  for (let f=0;f<quads.length;f+=4) for (let k=0;k<4;k++) {
    const a = quads[f+k], b = quads[f+(k+1)%4];
    sets[a].add(b); sets[b].add(a);
  }
  return sets.map(s=>[...s]);
}

// The neighbours of every point in one list. A list of lists lies all over the memory and is slow to go through.
const lines = new WeakMap();
function inLine(rings) {
  if (!lines.has(rings)) { const start = new Uint32Array(rings.length+1); rings.forEach((ring,i)=>{ start[i+1] = start[i]+ring.length; }); lines.set(rings,{ start,near:Uint32Array.from(rings.flat()) }); }
  return lines.get(rings);
}

// Average each value with its neighbours. `hold` scales how far each vertex may move.
export function relax(values,size,rings,passes,hold) {
  let from = Float32Array.from(values), to = new Float32Array(from.length); const { start,near } = inLine(rings);
  for (let pass=0;pass<passes;pass++) {
    for (let i=0;i<rings.length;i++) {
      const first = start[i], end = start[i+1], k = (hold ? hold[i] : 1)*(end>first ? 0.5 : 0);
      // Points, which is nearly all there is to do, in one go.
      if (size===3) {
        let x = 0, y = 0, z = 0; const at = 3*i, many = end-first || 1;
        for (let j=first;j<end;j++) { const p = 3*near[j]; x += from[p]; y += from[p+1]; z += from[p+2]; }
        to[at] = from[at]+k*(x/many-from[at]); to[at+1] = from[at+1]+k*(y/many-from[at+1]); to[at+2] = from[at+2]+k*(z/many-from[at+2]);
      } else for (let d=0;d<size;d++) {
        let mean = 0;
        for (let j=first;j<end;j++) mean += from[size*near[j]+d];
        to[size*i+d] = from[size*i+d]+k*(mean/(end-first || 1)-from[size*i+d]);
      }
    }
    [from,to] = [to,from];
  }
  return from;
}

export function triangles(quads,keep) {
  const out = [];
  for (let f=0;f<quads.length;f+=4) {
    const a = quads[f], b = quads[f+1], c = quads[f+2], d = quads[f+3];
    if (!keep || keep(a,b,c,d)) out.push(a,b,c,a,c,d);
  }
  return out;
}

// The same with the four cells that `subdivide` made of each quad as one again. Where only some of the four are kept, those stay as they are.
export function coarseTriangles(quads,keep) {
  const out = [];
  for (let f=0;f<quads.length;f+=16) {
    const four = quads.subarray(f,f+16), whole = triangles(four,keep);
    if (whole.length<24) out.push(...whole); else { const [a,b,c,d] = [0,4,8,12].map(k=>four[k]); out.push(a,b,c,a,c,d); }
  }
  return out;
}

function smooth(x,start,end) {
  const t = Math.min(1,Math.max(0,(x-start)/(end-start)));
  return t*t*(3-2*t);
}

// Share of each vertex that follows these parts. The trunk takes the rest.
const PARTS = ['clavicle','upper_arm','forearm','hand','thigh','shin','foot','head'];
export function partWeights({ skinIndex,skinWeight },bones) {
  const part = bones.map(name=>{
    const bone = name.split('.')[0];
    return PARTS.indexOf(bone.startsWith('finger') ? 'hand' : bone==='neck' ? 'head' : bone==='toes' ? 'foot' : bone);
  });
  const out = new Float32Array(PARTS.length*skinIndex.length/4);
  for (let i=0;i<skinIndex.length;i++) {
    const k = part[skinIndex[i]];
    if (k>=0) out[PARTS.length*(i>>2)+k] += skinWeight[i]/(skinWeight instanceof Uint8Array ? 255 : 1);
  }
  return out;
}

const NEUTRAL = { shoulders:0,chest:0,waist:0,hips:0,arms:0,thighs:0,calves:0,definition:0,weight:0 };
const BUILD = {
  lean:{ shoulders:-3,chest:-7,waist:-7,hips:-5,arms:-12,thighs:-9,calves:-7 },
  broad:{ shoulders:6,chest:9,waist:10,hips:6,arms:15,thighs:10,calves:9 }
};
// The build and the sliders as fractions around the reference body.
export function bodyFit(build,shape = {}) {
  const fit = {};
  for (const key of Object.keys(NEUTRAL)) fit[key] = ((BUILD[build]?.[key] ?? 0)+(shape[key] ?? 0))/100;
  return fit;
}

// What a `weight` of 1 lays over the body, in metres: at heights over the hip joint for the trunk and at shares of the length for the
// limbs. It is added and not multiplied, so a belly grows to the front only and every layer of cloth keeps its distance from the next.
const FAT = {
  male:{ front:[[-0.1,0],[-0.02,0.045],[0.05,0.1],[0.12,0.125],[0.19,0.105],[0.27,0.06],[0.36,0.03],[0.46,0]],
    side:[[-0.14,0],[-0.02,0.03],[0.07,0.05],[0.14,0.054],[0.21,0.045],[0.3,0.03],[0.4,0.014],[0.48,0]],
    back:[[-0.16,0],[-0.05,0.01],[0.04,0.022],[0.12,0.046],[0.2,0.046],[0.3,0.032],[0.4,0.018],[0.47,0]],
    neck:0.014,upper:[[0,0.012],[0.4,0.017],[1,0.01]],fore:[[0,0.01],[0.3,0.011],[1,0.002]],thigh:[[0,0.026],[0.3,0.028],[0.7,0.016],[1,0.008]],shin:[[0,0.008],[0.3,0.012],[0.7,0.006],[1,0.002]] },
  female:{ front:[[-0.12,0],[-0.03,0.045],[0.04,0.08],[0.11,0.095],[0.19,0.085],[0.28,0.065],[0.36,0.03],[0.46,0]],
    side:[[-0.16,0],[-0.04,0.045],[0.05,0.056],[0.14,0.056],[0.21,0.047],[0.3,0.03],[0.4,0.014],[0.48,0]],
    back:[[-0.18,0],[-0.06,0.026],[0.04,0.03],[0.12,0.044],[0.2,0.044],[0.3,0.034],[0.4,0.018],[0.47,0]],
    neck:0.012,upper:[[0,0.014],[0.4,0.022],[1,0.013]],fore:[[0,0.013],[0.3,0.012],[1,0.002]],thigh:[[0,0.036],[0.3,0.036],[0.7,0.02],[1,0.01]],shin:[[0,0.01],[0.3,0.015],[0.7,0.008],[1,0.003]] }
};
// The same around the trunk for cloth that is not held: from where the body stands out furthest it hangs down, and falls back in by `slack` metres for each metre. `APART`: how much further out the legs stand.
// Straight from knot to knot, because `at` stands still at every one of them, and that would be a ripple.
const line = (knots,t) => { let k = 1; while (k<knots.length-1 && knots[k][0]<=t) k++; const [a,u] = knots[k-1], [b,v] = knots[k]; return u+(v-u)*Math.min(1,Math.max(0,(t-a)/(b-a))); };
const APART = 0.012, LOW = -0.45, HIGH = 0.5, STEP = 0.01, hung = {};
// What a waistband holds hangs only from there, at the height `from`.
function around(sex,slack,from = HIGH) {
  return hung[sex+slack+from] ??= ['front','side','back'].map(way=>{
    // Lower down it still has to go around the thighs.
    const legs = FAT[sex].thigh[1][1]+(way==='side' ? APART : 0), rows = Math.round((HIGH-LOW)/STEP)+1; let out = new Float32Array(rows), far = 0;
    for (let j=rows-1;j>=0;j--) { const y = LOW+j*STEP; out[j] = far = Math.max(y+STEP>from ? 0 : far-slack*STEP,line(FAT[sex][way],y),slack<1 && y<0.08 ? legs*smooth(-y,-0.08,0) : 0); }
    for (let pass=0;pass<14;pass++) out = out.map((v,j)=>0.5*v+0.25*(out[Math.max(0,j-1)]+out[Math.min(rows-1,j+1)]));
    return y=>{ const t = Math.min(rows-1.001,Math.max(0,(y-LOW)/STEP)), j = Math.floor(t); return out[j]+(out[j+1]-out[j])*(t-j); };
  });
}

const shifts = (joints,fit) => ({
  arm:joints['r-shoulder'][0]*(fit.shoulders+0.3*fit.chest)+0.018*fit.weight,leg:joints['r-upper-leg'][0]*fit.hips+APART*fit.weight
});
export function shapeJoints(joints,fit) {
  const shift = shifts(joints,fit);
  return Object.fromEntries(Object.entries(joints).map(([name,[x,y,z]])=>{
    const by = /^[lr]-(shoulder|elbow|hand|finger)/.test(name) ? shift.arm : /^[lr]-(upper-leg|knee|ankle|toe)/.test(name) ? shift.leg : 0;
    return [name,[x+Math.sign(x)*by,y,z]];
  }));
}

// Move the surface of the reference body, or a garment on the same vertices, to the
// chosen proportions. Each limb widens about its own bone and the skin weights blend
// the parts, so joints stay where shapeJoints puts them. Skin and whatever is tight has no `slack`. Loose cloth does (`around`), and is one
// tube over the hips. Trousers hang down from the `thigh` and do not show where the calf begins, nor does whatever is `sleeved` show the elbow.
export function shapeSurface(source,{ sex,joints:J,parts,normal,relief,slack,from,thigh:straight,sleeved },fit,out = new Float32Array(source.length)) {
  out.set(source); const shift = shifts(J,fit), n = PARTS.length;
  if (Object.values(fit).every(v=>v===0)) return out;
  const limb = (from,to) => {
    const a = J[from], d = J[to].map((v,k)=>v-a[k]), length = Math.hypot(...d);
    return { a,d:d.map(v=>v/length),length };
  };
  const sides = ['l-','r-'].map(s=>({ upper:limb(s+'shoulder',s+'elbow'),fore:limb(s+'elbow',s+'hand'),
    thigh:limb(s+'upper-leg',s+'knee'),shin:limb(s+'knee',s+'ankle') }));
  const reach = Math.abs(J['r-shoulder'][0]), loose = slack!==undefined, fat = fit.weight, on = FAT[sex], [front,flank,back] = around(sex,slack ?? 99,from);
  const seats = loose ? Math.max(fit.hips,fit.hips+0.5*fit.thighs) : fit.hips, throat = 0.5*(0.5*fit.chest+0.3*fit.shoulders), calves = straight ? Math.max(fit.calves,0.7*fit.thighs) : fit.calves;
  for (let i=0;i<out.length;i+=3) {
    const x = source[i], y = source[i+1], z = source[i+2], side = x<0 ? -1 : 1, own = n*i/3;
    const chain = sides[x<0 ? 0 : 1];
    const clavicle = parts[own], upper = parts[own+1], fore = parts[own+2], hand = parts[own+3], thigh = loose ? 0 : parts[own+4], shin = loose ? 0 : parts[own+5], foot = parts[own+6], head = parts[own+7];
    let dx = 0, dy = 0, dz = 0;
    const trunk = Math.max(0,1-clavicle-upper-fore-hand-thigh-shin-foot-head);
    if (trunk+clavicle>0) {
      const ribs = smooth(y,0.13,0.26)*(1-smooth(y,0.36,0.47)), belly = smooth(y,-0.02,0.08)*(1-smooth(y,0.14,0.25));
      const seat = 1-smooth(y,0,0.12), top = smooth(y,0.25,0.4);
      dx += trunk*x*(0.6*fit.chest*ribs+0.8*fit.waist*belly+seats*seat+0.8*fit.shoulders*top);
      dz += (trunk+0.5*clavicle)*(z-0.01)*(fit.chest*ribs+(z>0.01 ? 0.4 : 1.1)*fit.waist*belly+0.8*seats*seat);
      dx += clavicle*side*shift.arm*Math.min(1,Math.abs(x)/reach);
      const r = fat && Math.sqrt(x*x+(z-0.01)**2);
      if (r>0.001) { const k = fat*(trunk+0.6*clavicle)*smooth(r,0,0.06)/r; dx += k*x*flank(y); dz += k*(z-0.01)*(z<0.01 ? front(y) : back(y)); }
    }
    // The neck, up to where the face begins.
    if (head && (fat || throat) && y<J.head[1]+0.01) {
      const zc = J.neck[2]+0.4*(J.head[2]-J.neck[2]), r = Math.sqrt(x*x+(z-zc)**2) || 1, k = head*(1-smooth(y,J.head[1]-0.05,J.head[1]+0.01))*(throat+fat*on.neck/r);
      dx += k*x; dz += k*(z-zc);
    }
    dx += side*(shift.arm*(upper+fore+hand)+shift.leg*(thigh+shin+foot));
    const widen = (weight,{ a,d,length },grow,lay) => {
      if (!weight) return;
      const px = x-a[0], py = y-a[1], pz = z-a[2], along = px*d[0]+py*d[1]+pz*d[2], t = along/length;
      const u = px-along*d[0], v = py-along*d[1], w = pz-along*d[2], k = weight*(grow(t)+(fat ? fat*lay(t)/Math.max(0.02,Math.sqrt(u*u+v*v+w*w)) : 0));
      dx += k*u; dy += k*v; dz += k*w;
    };
    widen(upper,chain.upper,t=>sleeved ? 0.75*fit.arms : fit.arms*(0.35+0.65*smooth(t,-0.1,0.35))*(1-0.5*smooth(t,0.75,1)),t=>line(on.upper,t));
    widen(fore,chain.fore,t=>sleeved ? 0.75*fit.arms*(1-smooth(t,0.1,1)) : fit.arms*(0.5+0.4*smooth(t,0,0.2))*(1-smooth(t,0.45,0.95)),t=>line(on.fore,t));
    widen(thigh,chain.thigh,t=>fit.thighs*(1-(straight ? 0.3 : 0.8)*smooth(t,0.6,1)),t=>straight ? Math.max(0.6*on.thigh[1][1],line(on.thigh,t)) : line(on.thigh,t));
    widen(shin,chain.shin,t=>straight ? 0.7*fit.thighs+(calves-0.7*fit.thighs)*smooth(t,0,0.2)-0.4*calves*smooth(t,0.5,1) : fit.calves*smooth(t,-0.05,0.2)*(1-smooth(t,0.5,0.95))+0.2*fit.thighs*(1-smooth(t,0,0.2)),t=>straight ? 0.6*on.thigh[1][1]*(1-0.4*smooth(t,0.2,1)) : line(on.shin,t));
    // Deepen or soften the hollows between the muscles.
    const muscle = fit.definition*relief[i/3]*(1-head-hand-foot);
    out[i] += dx+muscle*normal[i]; out[i+1] += dy+muscle*normal[i+1]; out[i+2] += dz+muscle*normal[i+2];
  }
  return out;
}

// Fast enough to follow a slider on each frame, so nothing is kept in between.
export const shapeBlend = (source,base) => (fit,out) => shapeSurface(source,base,{ ...NEUTRAL,...fit },out);
