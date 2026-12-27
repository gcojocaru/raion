import * as THREE from 'three';
import { seeded } from './seeded.js';
import { CUTS, fibreAxes, hairline, hairShadow, looseHairs } from './runner-grooming.js';

// Project the same grain over the crown and the falling hair where
// the two surfaces overlap. Coordinates are head-local millimetres.
export function longGrain(x,y,z,parted) {
  let a = Math.atan2(x,-0.78*z);
  if (parted) {
    // Strands leave the parting sideways and drift back until they hang, behind the crown they fall from it.
    // Both sides share one pattern, so nothing jumps along the parting or down the back.
    const left = 95*Math.asin(Math.max(0,Math.min(1,(y-15)/107)));
    a = THREE.MathUtils.lerp(Math.PI/2+Math.atan((z+0.72*left)/80),Math.abs(Math.atan2(x-PARTING,-0.78*z)),THREE.MathUtils.smoothstep(z,5,75));
  }
  return [a/Math.PI+1,0.45+y/240,0.95+0.05*Math.sin(17*a)+0.05*Math.sin(42*a)];
}
const PARTING = 13;
export const isParted = (style,cap) => !cap && !!CUTS[style].falls && !CUTS[style].bangs;

// Match the lighting across the two meshes only at the back of the
// skull, releasing the lower strands as they fall past the ears.
export function blendLongHair(g,count=g.attributes.position.count) {
  const { position, normal, hairAxis } = g.attributes;
  const dome = new THREE.Vector3(), surface = new THREE.Vector3(), flow = new THREE.Vector3();
  for (let i=0;i<count;i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
    const weight = THREE.MathUtils.smoothstep(y,-0.028,0.014)
      * (1-THREE.MathUtils.smoothstep(y,0.06,0.09))*THREE.MathUtils.smoothstep(z,-0.025,0.017);
    if (!weight) continue;
    dome.set(1.6*x,0.77*y,z-0.005).normalize();
    surface.fromBufferAttribute(normal,i).lerp(dome,weight).normalize();
    normal.setXYZ(i,surface.x,surface.y,surface.z);
    if (hairAxis) {
      // Follow a common meridian through the overlap. A strand can
      // point either way, so align the axes before interpolating.
      flow.set(0,1,0).addScaledVector(dome,-dome.y).normalize();
      surface.fromBufferAttribute(hairAxis,i);
      if (surface.dot(flow)<0) flow.negate();
      surface.lerp(flow,weight).normalize();
      hairAxis.setXYZ(i,surface.x,surface.y,surface.z);
    }
  }
}

export function combHair(g) {
  const axes = fibreAxes(g.attributes.position.array,g.attributes.uv.array,g.index.array);
  g.setAttribute('hairAxis',new THREE.BufferAttribute(axes,3,true));
}

// The crown is a continuous grid underneath the loose strands. Sample that
// surface directly, keeping both edges of the seam and the first row of roots.
function crownGrid(columns,rows,across,up) {
  const out = [], stride = rows+1;
  for (let i=0;i<columns;i+=across) {
    const left = i*stride, right = Math.min(columns,i+across)*stride;
    for (let j=0;j<rows;) {
      const next = j===0 ? 1 : Math.min(rows,j+up);
      out.push(left+j,left+next,right+j,left+next,right+next,right+j);
      j = next;
    }
  }
  return out;
}

// Follow the temples and the nape. Ridge height fades towards the crown.
export function hairGeometry(style,cap,n,rows,roots,section,joinNormals) {
  const vertices = [], colours = [], indices = [], uv = [], edgeUV = [];
  const detailed = roots && rows>=32, cut = CUTS[style];
  const buzz = cut.shorn, close = cut.close;
  const swept = cut.sweep && !cap, curly = cut.curly && !cap, round = curly && cut.round;
  const tied = cut.tied !== undefined, parted = isParted(style,cap);
  const slope = cap && !(cut.tied<0.3) ? 0.3 : cut.tied, raised = (cut.lift ?? 0)-15;
  // Each cornrow is about a centimetre wide and needs a finer grid. The light model has fewer, wider ones.
  if (cut.rows) { n = detailed ? 432 : 216; rows = detailed ? 120 : 40; }
  const random = seeded(721);
  for (let i=0;i<=n;i++) {
    const a = 2*Math.PI*i/n-Math.PI, fringe = Math.max(0,Math.cos(a));
    const nape = THREE.MathUtils.smoothstep(Math.abs(a),1.9,2.58);
    const line = hairline(a,style,cap);
    const start = line-(detailed ? 5 : 0);
    const side = THREE.MathUtils.smoothstep(Math.abs(a),0.53,1.41);
    const border = (buzz ? 14 : close ? 10+6*side : 9)+11*nape;
    // Keep sparse roots on the skull. Lifting the surface before it
    // becomes opaque leaves a gap at the far temple in profile.
    const inset = detailed ? 0.57*border : 0;
    for (let j=0;j<=rows;j++) {
      const t = Math.sin(Math.PI*j/(rows*2)), y = start+(122-start)*t;
      const [w,front,back] = section(y);
      // Sweep the front locks to one side, tapering to a common crown.
      // For tied styles, measure longitude around the hair tie so
      // strands converge there instead of at the top of the head.
      const z = (back-front-(front+back)*Math.cos(a))/2;
      // A common height for the sweep keeps the grain continuous where
      // neighbouring columns start at different heights above the ears.
      const progress = swept ? THREE.MathUtils.smoothstep(y,32,132) : t;
      const comb = tied ? Math.atan2(w*Math.sin(a),y-z*slope) : cut.rows ? Math.atan2(w*Math.sin(a),y+38) : parted ? Math.PI*(longGrain(w*Math.sin(a),y,z,true)[0]-1) :
        a+(swept ? cut.sweep*fringe : 0.55*Math.sin(a))*progress
        +0.09*Math.sin(5*a)*progress*(1-progress);
      const wave = Math.sin(16*comb+0.55*Math.sin(7*comb))+0.34*Math.sin(41*comb+2*t);
      const part = swept ? (cut.part ?? 1)*Math.exp(-(((comb+0.45)/0.105)**2)) : 0;
      const lock = (1-t**4)*THREE.MathUtils.smoothstep(y-start,inset,inset+(round ? 24 : curly ? 18 : cut.rows ? 4 : 13));
      // A fade grows out towards the crown. Keep the hair under the
      // visor close enough to avoid poking through it on a turn.
      const growth = THREE.MathUtils.smoothstep(y,2+11*side,59+19*side);
      const crown = close ? (1-side)*0.96+side*growth : 1;
      const curl = 1.3*Math.sin(26*a+9*t)+1.2*Math.sin(42*a-23*t)+1.5*Math.cos(43*t+4*a);
      const lift = swept ? 12+fringe*(15+raised+9*Math.sin(a)+3*Math.cos(8*a)) : 6;
      // Round braids lie side by side from the forehead to the nape, with bare skin between.
      // Their crossing strands show as slanted bumps along each one.
      const lane = comb/(detailed ? 0.118 : 0.2), across = lane-Math.round(lane), cord = cut.rows ? Math.sqrt(Math.max(0,1-(2.35*across)**2)) : 0;
      const twist = !detailed ? 0 : cord*Math.sin(0.78*z+(across>0 ? 9 : -9)*across+2*Math.round(lane));
      // A shallow valley where long hair is parted.
      const valley = parted ? Math.exp(-(((w*Math.sin(a)-PARTING)/3.4)**2))*(1-THREE.MathUtils.smoothstep(z,0,45))*Math.min(1,Math.cos(a)*4+1) : 0;
      const locks = 4+(lift-3)*fringe*t+(0.6*wave-4*part)*fringe
        + (swept ? (0.5*wave+0.3*Math.sin(36*comb+6*t))*(0.3+t) : 0)-2.6*valley;
      const pad = 0.34*(1-t)+lock*(buzz ? 2+0.55*crown : round ? 24+1.7*curl : curly ? 2.7+crown*(14+curl+1.5*fringe) :
        cut.rows ? 0.3+4.6*cord+0.8*twist : close && !cut.curly ? 2.8+crown*(locks-2.8) : locks);
      const top = close ? THREE.MathUtils.smoothstep(y,65,122) : t*t;
      const height = buzz ? 3 : round ? 30 : curly ? 22 : cut.rows ? 0.3+4.6*cord+0.8*twist : swept ? 12 : 6;
      const rise = buzz || cut.rows ? 0 : curly ? (8+curl)*crown : (lift-4+1.16*wave-3*part)*crown;
      const x = (w+pad)*Math.sin(a)+(swept ? 9*top : 0);
      const level = y+height*top+rise*t*lock, depth = z-pad*Math.cos(a);
      vertices.push(x/1000,level/1000,depth/1000);
      const long = cut.falls && longGrain(x,level,depth,parted);
      const tone = long ? long[2]*(1-0.3*valley) : buzz ? 0.86+0.18*random() : cut.rows ? 0.5+0.5*cord+0.27*twist : curly ? 0.63+0.055*curl :
        0.93+lock*(0.05*wave-0.25*part+0.04*Math.sin(57*comb)+0.03*Math.sin(81*comb+5*t));
      // Let skin show through the clipped sides. A separate set of UVs
      // follows the hairline in millimetres, independent of the comb.
      const edge = THREE.MathUtils.smoothstep(y-start,0.28*border,1.22*border);
      if (detailed) edgeUV.push(i/n,Math.min(1,(y-start)/border));
      if (roots) {
        const taper = nape*(1-THREE.MathUtils.smoothstep(y,-52,6));
        const skin = cut.rows ? 0.9*(1-THREE.MathUtils.smoothstep(cord,0,0.5)) :
          cut.tufts==='crest' ? 0.12+0.6*THREE.MathUtils.smoothstep(Math.abs(x),17,30) : buzz ? 0.09+0.11*side+0.49*taper :
          close ? (0.58+0.42*taper)*(1-crown)**2 : 0.22*taper+0.5*valley**3;
        const mix = Math.min(1,((1-edge)+edge*skin)*(0.89+0.22*random()));
        const base = detailed ? 1.06*hairShadow(line-y,a,style,cap) : 1;
        for (const c of ['r','g','b']) colours.push(tone*(1-mix)+mix*roots[c]*base);
      } else colours.push(tone,tone,tone);
      const grain = cut.tufts==='crest' ? 0.2*t : close && !buzz ? 0.025+0.42*crown+0.53*t+0.01*Math.sin(27*a+11*t) : t;
      // Break up the straight grain beneath ringlets with shorter waves.
      const ripple = curly ? crown*(Math.sin(53*t+11*a)+Math.cos(49*a-31*t)) : 0;
      if (long) uv.push(long[0],long[1]);
      else uv.push((buzz ? a : comb)/Math.PI+1+0.017*ripple,grain+0.023*ripple);
      const p = i*(rows+1)+j, q = p+rows+1;
      if (j && i<n) indices.push(p-1,p,q-1,p,q,q-1);
    }
  }
  // Individual tapered strands follow the forehead down to the temples.
  // Build them into the scalp draw call and bury their ends in the locks.
  if (detailed && !buzz && !cut.rows) for (let i=0;i<680;i++) {
    const a = (random()-0.5)*(i<585 ? 2.85 : 6.28), start = hairline(a,style,cap);
    if (close && Math.abs(a)>0.96 || parted && Math.abs(a)<1.1) continue;
    const reach = random()**2*(swept ? 6.4 : parted ? 1.6 : 4.2)-1.5, thick = 0.08+0.22*random();
    const bend = (swept ? 0.047*Math.cos(a) : 0.038*Math.sin(a))+0.084*(random()-0.5);
    const tone = 0.6+1.1*random(), base = vertices.length/3;
    for (let j=0;j<=4;j++) {
      const t = j/4, y = start-reach+(reach+8)*t;
      const [w,front,back] = section(y);
      const pad = 0.36+1.5*Math.sin(Math.PI*t);
      for (const side of [-1,1]) {
        const angle = a+bend*(1-t)**2+side*thick*(0.2+t)/w;
        vertices.push((w+pad)*Math.sin(angle)/1000,y/1000,
          ((back-front)/2-((front+back)/2+pad)*Math.cos(angle))/1000);
        const fade = 0.48*(1-t)**2, baseTone = tone*(1-fade);
        colours.push(baseTone+fade*roots.r,baseTone+fade*roots.g,baseTone+fade*roots.b);
        uv.push(a/Math.PI+1,0.1*t);
      }
      const k = base+2*j;
      if (j) indices.push(k-2,k,k-1,k,k+1,k-1);
    }
  }
  if (detailed && curly) coils(vertices,colours,uv,indices,n,rows,round);
  else if (detailed && !cap && !buzz && !cut.rows && !parted) looseHairs(vertices,colours,uv,indices,n,rows,swept,close,tied);
  const facing = cut.tufts && !cap && (detailed || cut.tufts==='crest') && tufts(vertices,colours,uv,indices,n,rows,cut.tufts,random,detailed);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  if (detailed) {
    // The loose strands and coils already taper to a point.
    const mask = new Float32Array(uv.length).fill(1);
    mask.set(edgeUV);
    g.setAttribute('uv1',new THREE.BufferAttribute(mask,2));
  }
  g.setIndex(indices); g.computeVertexNormals();
  // Light the tufts as one soft mass rather than as separate blades.
  if (facing) g.attributes.normal.array.set(facing,vertices.length-facing.length);
  if (detailed && style!=='buzz') combHair(g);
  if (cut.falls) blendLongHair(g,(n+1)*(rows+1));
  joinNormals(g,n*(rows+1),1,rows+1);
  if (detailed && !cap && !buzz && !curly && !cut.rows)
    addWisps(g,{ columns:n,rows,at:(c,r)=>c*(rows+1)+r,count:tied ? 260 : 420,length:tied ? [22,34] : [24,40],lift:tied ? 1.2 : parted ? 1.6 : 2.6,first:parted ? 6 : 0.6,floor:close ? 0.066 : cut.falls ? 0.02 : -0.01,random });
  // The crest of a mohawk and the tufts of a crew cut make their own
  // silhouette. Keep the usual reduction for them and for the braided rows.
  if (detailed && !facing && !cut.rows) {
    g.userData.coarse = crownGrid(n,rows,3,2);
    g.userData.farther = crownGrid(n,rows,6,4);
  }
  return g;
}

// Thin layers of hair over a sculpted surface, each following the grain and ending in single strands.
// They break up its outline and the smooth shell underneath. `at` gives the vertex at a column and row.
export function addWisps(g,{ columns,rows,at,count,length,lift,floor = -1,first = 0.6,random }) {
  const names = ['position','normal','color','uv','uv1','hairAxis'].filter(k=>g.attributes[k]);
  const old = Object.fromEntries(names.map(k=>[k,g.attributes[k]])), added = Object.fromEntries(names.map(k=>[k,[]])), indices = [], total = old.position.count;
  const STEPS = 7, wrap = c => ((c%columns)+columns)%columns;
  // A value between the grid's vertices.
  const read = (key,c,r) => {
    const { array,itemSize } = old[key], i = Math.floor(wrap(c)), j = Math.min(rows-1,Math.floor(r)), u = wrap(c)-i, v = r-j;
    const [p,q,s,t] = [at(i,j),at(i+1,j),at(i,j+1),at(i+1,j+1)];
    return Array.from({ length:itemSize },(_,d)=>(array[p*itemSize+d]*(1-u)+array[q*itemSize+d]*u)*(1-v)+(array[s*itemSize+d]*(1-u)+array[t*itemSize+d]*u)*v);
  };
  const P = new THREE.Vector3(), N = new THREE.Vector3(), T = new THREE.Vector3(), S = new THREE.Vector3(), Pc = new THREE.Vector3(), Pr = new THREE.Vector3(), out = new THREE.Vector3();
  for (let i=0,made=0;i<count*6 && made<count;i++) {
    let c = columns*random(), r = Math.max(1,first)+(rows-2-Math.max(1,first))*random();
    if (read('position',c,r)[1]<floor) continue;
    const long = (length[0]+(length[1]-length[0])*random())/1000, half = (1.1+2.6*random()**2)/1000, rise = lift*(0.15+0.85*random()**2)/1000, tone = 0.86+0.3*random(), shift = 0.1*(random()-0.5), id = 7*random();
    const path = []; let down = 0;
    for (let k=0;k<=STEPS;k++) {
      P.fromArray(read('position',c,r)); N.fromArray(read('normal',c,r)).normalize();
      // One step along the line where the grain's U stays the same, always towards the ends of the hair.
      const r1 = Math.min(rows,r+0.5), r0 = Math.max(0,r-0.5), du = read('uv',c+0.25,r)[0]-read('uv',c-0.25,r)[0], dv = (read('uv',c,r1)[0]-read('uv',c,r0)[0])/(r1-r0);
      Pc.fromArray(read('position',c+0.25,r)).sub(T.fromArray(read('position',c-0.25,r))).multiplyScalar(2);
      Pr.fromArray(read('position',c,r1)).sub(T.fromArray(read('position',c,r0))).divideScalar(r1-r0);
      let dc = dv, dr = -2*du;
      T.set(0,0,0).addScaledVector(Pc,dc).addScaledVector(Pr,dr);
      const size = T.length();
      if (!(size>1e-9) || Math.abs(du)>0.2) break; // a seam of the pattern, or a pole
      const way = down || (T.y>0 ? -1 : 1); down = way;
      const step = way*long/STEPS/size; dc *= step; dr *= step; T.multiplyScalar(way/size);
      path.push({ P:P.clone(),N:N.clone(),T:T.clone(),c,r });
      c += dc; r += dr;
      if (r<first || r>rows-0.6 || Math.abs(dc)>columns/8) break;
    }
    if (path.length<4) continue;
    made++;
    const base = total+added.position.length/3, last = path.length-1;
    for (const [k,p] of path.entries()) {
      const t = k/last, bow = Math.sin(Math.PI*Math.min(1,0.08+0.8*t));
      S.crossVectors(p.N,p.T).normalize();
      const values = Object.fromEntries(['color','uv'].map(key=>[key,read(key,p.c,p.r)]));
      for (const s of [-1,0,1]) {
        const w = s*half*(0.55+0.45*bow);
        out.copy(p.P).addScaledVector(S,w).addScaledVector(p.N,rise*bow+(s ? -0.0002 : 0.0006));
        added.position.push(...out.toArray());
        out.copy(p.N).addScaledVector(S,0.35*s).normalize(); added.normal.push(...out.toArray());
        added.color.push(...values.color.map(v=>v*tone*(0.9+0.16*t)));
        added.uv.push(values.uv[0]+shift+w*1000/340,values.uv[1]);
        added.uv1?.push(id+0.004*s,THREE.MathUtils.smoothstep(t,0,0.3)*(1-THREE.MathUtils.smoothstep(t,0.45,1)));
        added.hairAxis?.push(...p.T.toArray().map(v=>Math.round(127*v)));
        const m = base+3*k+s+1;
        if (k && s>-1) indices.push(m-4,m-1,m-3,m-3,m-1,m);
      }
    }
  }
  for (const k of names) {
    const { array,itemSize,normalized } = old[k], joined = new array.constructor(array.length+added[k].length);
    joined.set(array); joined.set(added[k],array.length);
    g.setAttribute(k,new THREE.BufferAttribute(joined,itemSize,normalized));
  }
  g.setIndex([...g.index.array,...indices]);
  return g;
}

// Hair that stands up from the scalp: the crest of a mohawk, or the brushed top of a crew cut.
// Returns the direction each vertex should catch the light from.
function tufts(vertices,colours,uv,indices,n,rows,kind,random,detailed) {
  const crest = kind==='crest', stride = rows+1, facing = [];
  const p = new THREE.Vector3(), out = p.clone(), wide = p.clone(), q = p.clone(), lit = p.clone();
  for (let i=0,made=0;i<90000 && made<(!detailed ? 700 : crest ? 5200 : 4200);i++) {
    const row = 1+Math.floor(random()*(rows-1)), column = Math.floor(random()*n), k = 3*(column*stride+row);
    // The grid narrows towards the crown, so thin the picks there to match.
    if (random()>Math.cos(Math.PI*row/(2*rows))*vertices[3*(Math.floor(n/4)*stride+row)]/-0.08) continue;
    // Spread the roots between the grid rows, or they show as the teeth of a comb.
    p.fromArray(vertices,k).lerp(q.fromArray(vertices,k+3),random());
    const side = Math.abs(p.x)*1000, front = THREE.MathUtils.smoothstep(-p.z,-0.06,0.07);
    if (crest ? side>21 : p.y<0.074) continue;
    made++;
    out.set(crest ? -0.5*p.x : 0.6*p.x,p.y-0.012,p.z-0.008).normalize();
    const nape = THREE.MathUtils.smoothstep(p.y,-0.04,0.07);
    const length = crest ? (6+31*nape+15*front*nape)*(0.72+0.36*random())*(1-0.35*(side/21)**2)
      : (4+4.5*THREE.MathUtils.smoothstep(p.y,0.078,0.115)+3*front)*(0.7+0.5*random());
    out.x += (crest ? 0.12 : 0.35)*(random()-0.5); out.y += 0.1; out.z += (crest ? 0.16 : -0.5)+0.3*(random()-0.5);
    out.normalize();
    const spin = 2*Math.PI*random();
    wide.set(Math.cos(spin),0,Math.sin(spin)).cross(out).normalize();
    lit.set((crest ? 26 : 6)*p.x+0.5*(random()-0.5),p.y*7,p.z*7).normalize();
    const half = (!detailed ? 1.7 : crest ? 0.5 : 0.24)*(0.6+0.8*random()), tone = 0.55+0.8*random(), bend = 0.16*(random()-0.5), u = 2*random();
    const base = vertices.length/3;
    for (let j=0;j<=4;j++) {
      const t = j/4;
      q.copy(p).addScaledVector(out,(length*t-0.8)/1000).addScaledVector(wide,length*bend*t*t/1000);
      for (const s of [-1,1]) {
        const w = s*half*(1-t**3)/1000;
        vertices.push(q.x+wide.x*w,q.y+wide.y*w,q.z+wide.z*w);
        facing.push(lit.x,lit.y,lit.z);
        const light = tone*(0.4+0.75*t);
        colours.push(light,light,light);
        uv.push(u+0.004*s,0.55+0.4*t);
      }
      if (j) indices.push(base+2*j-2,base+2*j,base+2*j-1,base+2*j,base+2*j+1,base+2*j-1);
    }
  }
  return facing;
}

// Three strands crossing over one another, narrowing to the tie. Millimetres below the elastic.
export function plait(detail) {
  const CROSSINGS = 3.7, n = detail ? 14 : 6, rows = detail ? 150 : 48, points = [], uv = [], colours = [], indices = [];
  for (let k=0;k<3;k++) for (let j=0;j<=rows;j++) {
    const t = j/rows, phase = 2*Math.PI*(t*CROSSINGS+k/3), taper = 1-0.42*t;
    // Loose hair spreads a little below the second tie, then ends in a point.
    const end = THREE.MathUtils.smoothstep(t,0.86,0.9), tip = 1-THREE.MathUtils.smoothstep(t,0.9,1);
    const spread = taper*(1-0.86*end), r = 11.5*taper*(1-0.42*end)*Math.max(0.02,tip**0.6);
    const x = 11.5*spread*Math.sin(phase), z = 6.2*spread*Math.sin(2*phase);
    // Rise from inside the crown, then hang clear of the neck. Tilt each ring square to its strand.
    const y = 16-232*t, slope = 2*Math.PI*CROSSINGS*11.5*spread*Math.cos(phase)/232, size = Math.hypot(1,slope);
    const out = -20+34*THREE.MathUtils.smoothstep(t,-0.03,0.14)+12*Math.sin(2.1*t);
    for (let i=0;i<=n;i++) {
      const a = 2*Math.PI*i/n, wave = Math.sin(5*a+k)+0.6*Math.sin(9*a+3*k);
      const s = r*(1+(detail ? 0.035*wave : 0));
      points.push((x+s*Math.sin(a)/size)/1000,(y+slope*s*Math.sin(a)/size)/1000,(z+out-0.82*s*Math.cos(a))/1000);
      uv.push((a+0.5*Math.sin(phase))/Math.PI*0.34+k*0.31,1-t);
      const tone = (0.93+0.1*wave)*(0.72-0.28*Math.cos(a));
      colours.push(tone,tone,tone);
      const m = points.length/3-1;
      if (i && j) indices.push(m-n-2,m-n-1,m-1,m-1,m-n-1,m);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  if (detail) g.setAttribute('uv1',new THREE.BufferAttribute(new Float32Array(uv.length).fill(1),2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.setIndex(indices); g.computeVertexNormals();
  if (detail) combHair(g);
  return g;
}

// Locks that fall from the crown over the forehead to the brows. `length` is how far they come down.
export function bangs(length,section) {
  const random = seeded(97), points = [], uv = [], fade = [], colours = [], indices = [], rows = 9;
  for (let i=0;i<460;i++) {
    const a = 1.9*(random()+random()+random()-1.5)*0.72, start = 86+34*random(), lift = (9+9*random())*(1-0.7*THREE.MathUtils.smoothstep(Math.abs(a),0.6,1.15));
    const end = 60-length*(27+15*random())*(1-0.3*(a/1.1)**2)+1.6*Math.sin(9*a), thick = 1.3+2.2*random(), tone = 0.86+0.26*random();
    const sweep = 0.16+0.16*random(), curl = 0.05*(random()-0.5), u = 2*random();
    for (let j=0;j<=rows;j++) {
      const t = j/rows, y = start+(end-start)*t**0.9, [w,front,back] = section(y);
      // The root lies under the hair of the crown, so the fringe grows out of it without an edge.
      const pad = 2+lift*Math.sin(Math.PI*Math.min(1,0.05+0.86*t))*(1-0.35*t), angle = a+sweep*t*t+curl*Math.sin(5*t);
      for (const s of [-1,1]) {
        const at = angle+s*thick*(1-0.72*t)/w, out = pad;
        points.push((w+out)*Math.sin(at)/1000,y/1000,((back-front)/2-((front+back)/2+out)*Math.cos(at))/1000);
        const light = tone*(0.62+0.45*Math.sin(Math.PI*Math.min(1,t*1.15)));
        colours.push(light,light,light); uv.push(u+0.009*s*thick/2,0.2+0.35*t); fade.push(0.16*i+0.002*s,1-THREE.MathUtils.smoothstep(t,0.5,1));
        const k = points.length/3-1;
        if (j && s>0) indices.push(k-3,k-2,k-1,k-2,k,k-1);
      }
    }
  }
  // Light the locks as one soft fringe that faces out from the forehead.
  return blades({ points,uv,fade,colours,indices },(x,y,z)=>[x,y*0.35+0.012+0.01*(random()-0.5),z-0.02]);
}

// Long hair that falls beside the face, from under the crown over the ears to the jaw.
export function curtains(section) {
  const random = seeded(163), points = [], uv = [], fade = [], colours = [], indices = [], rows = 7;
  for (let i=0;i<220;i++) {
    const side = i%2 ? 1 : -1, k = random(), root = 0.62+0.95*k+0.1*random(), hangs = 1.2+0.72*k+0.1*(random()-0.5), start = 84+20*random()-8*k, end = -58-34*random()-78*k*k;
    const lift = 5+6*random(), thick = 2.8+3.8*random(), tone = 0.84+0.26*random(), phase = 6*random(), u = 2*random();
    for (let j=0;j<=rows;j++) {
      const t = j/rows, y = start+(end-start)*t**0.92, [w,front,back] = section(Math.max(-12,y));
      // Off the temple, over the ear, and in again under the jaw.
      const over = THREE.MathUtils.smoothstep(-y,-52,2), pad = 2+lift*Math.sin(Math.PI*Math.min(0.5,0.05+1.6*t))+(8+5*k)*over-(9-6*k)*THREE.MathUtils.smoothstep(-y,35,110);
      const angle = root+(hangs-root)*THREE.MathUtils.smoothstep(-y,-75,8)+0.02*Math.sin(y/17+phase)*over;
      for (const s of [-1,1]) {
        const at = side*angle+s*thick*(1-0.6*t)/w, out = pad;
        points.push((w+out)*Math.sin(at)/1000,y/1000,((back-front)/2-((front+back)/2+out)*Math.cos(at))/1000);
        const light = tone*(0.66+0.4*Math.sin(Math.PI*Math.min(1,0.1+t)));
        colours.push(light,light,light); uv.push(u+0.009*s*thick/2,0.1+0.6*t); fade.push(0.16*i+0.002*s,1-THREE.MathUtils.smoothstep(t,0.55,1));
        const k = points.length/3-1;
        if (j && s>0) indices.push(k-3,k-2,k-1,k-2,k,k-1);
      }
    }
  }
  return blades({ points,uv,fade,colours,indices },(x,y,z)=>[1.4*x,Math.max(0,y)*0.6+0.01*(random()-0.5),z-0.012]);
}

// Flat locks as one geometry, lit by where they are on the head and not each for itself.
function blades({ points,uv,fade,colours,indices },facing) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('uv1',new THREE.Float32BufferAttribute(fade,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.setIndex(indices);
  const normal = new Float32Array(points.length), v = new THREE.Vector3();
  for (let i=0;i<points.length;i+=3) v.set(...facing(points[i],points[i+1],points[i+2])).normalize().toArray(normal,i);
  g.setAttribute('normal',new THREE.BufferAttribute(normal,3));
  combHair(g);
  return g;
}

// Fine strands follow the same sweep as the sculpted locks. Red is how light a strand is, green tells
// strands apart (their shine and where they end) and blue a slow drift between neighbouring locks.
export const strandKind = style => style==='buzz' ? 'buzz' : !!CUTS[style].close;
export function strands(ctx,w,h,style) {
  const random = seeded(735), cropped = CUTS[style].close;
  ctx.fillStyle = 'rgb(150,128,128)'; ctx.fillRect(0,0,w,h);
  const at = (x,k) => Math.sin(2*Math.PI*(x*k/w+0.13*k)), drift = x => (at(x,5)+at(x,11)+at(x,23)+0.7*at(x,41))/3.7;
  if (style!=='buzz') for (let i=0;i<w*7;i++) {
    const x = random()*w, y = random()*h, reach = h*(0.35+0.5*random()), sway = 5*(random()-0.5), fine = random();
    ctx.strokeStyle = 'rgb('+[(0.22+0.72*random())*255,random()*255,(0.5+0.34*drift(x)+0.2*(random()-0.5))*255].map(Math.round)+')';
    ctx.lineWidth = 1.3+1.7*fine*fine; ctx.globalAlpha = 0.45+0.5*random();
    // Each strand comes and goes. The texture repeats in both directions, so draw what crosses its edges twice.
    for (const dx of x<6 ? [0,w] : x>w-6 ? [0,-w] : [0]) for (const dy of [-h,0,h]) {
      if (y+dy+reach<0 || y+dy-reach>h) continue;
      ctx.beginPath(); ctx.moveTo(x+dx,y+dy-reach);
      ctx.bezierCurveTo(x+dx+sway,y+dy-0.4*reach,x+dx-sway,y+dy+0.4*reach,x+dx,y+dy+reach);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  if (!cropped) return;
  const image = ctx.getImageData(0,0,w,h);
  for (let j=0;j<h;j++) {
    const amount = style==='buzz' ? 1 : THREE.MathUtils.smoothstep(j/h,0.39,0.76);
    for (let i=0;i<w;i++) {
      const k = (j*w+i)*4;
      const value = 75+random()*188;
      for (let c=0;c<3;c++) image.data[k+c] = THREE.MathUtils.lerp(image.data[k+c],value,amount);
    }
  }
  ctx.putImageData(image,0,0);
}

// A raised spine rounds each curl. Drift the centre as it winds so
// neighbouring locks overlap and the tips tuck back into the hair.
function coils(vertices,colours,uv,indices,n,rows,round) {
  const random = seeded(81), stride = rows+1;
  const p = new THREE.Vector3(), normal = p.clone(), u = p.clone(), v = p.clone(), point = p.clone();
  for (let i=0;i<(round ? 13 : 5)*n;i++) {
    const column = i%n, a = 2*Math.PI*column/n-Math.PI;
    // The grid starts much lower at the nape. Distribute coils across
    // the part above the fade to avoid a sparse patch on the back.
    let first = 4;
    while (!round && first<rows-2 && vertices[3*(column*stride+first)+1]<0.025) first++;
    // Stagger rows on adjacent meridians to avoid bare vertical strips.
    const band = (0.618*column+0.2*Math.floor(i/n)+0.14*random())%1;
    const row = first+Math.floor((rows-first)*(1-Math.sqrt(band)));
    const k = column*stride+row;
    p.fromArray(vertices,3*k);
    const thick = round ? THREE.MathUtils.smoothstep(row,2,12) : THREE.MathUtils.smoothstep(p.y,0.024,0.076);
    if (thick<0.02) continue;
    normal.copy(p); normal.y *= 0.76; normal.normalize();
    u.set(Math.cos(a),0,Math.sin(a));
    v.crossVectors(normal,u).normalize();
    u.crossVectors(v,normal).normalize();
    const radius = (0.0036+0.0058*random())*(0.56+0.44*thick);
    const phase = Math.PI*2*random(), turns = 2.7+3.2*random(), tone = 0.65+random()*0.83;
    const tilt = 0.42+random()*0.55, axis = Math.PI*2*random();
    const sn = Math.sin(axis), cs = Math.cos(axis);
    const wide = radius*(0.12+random()*0.29);
    const fringe = 1-THREE.MathUtils.smoothstep(row,first,first+4);
    // Split the outside of each lock into fine, wandering strands.
    // Keep a shaded core between them and taper both ends into the scalp.
    const layers = 2+(fringe>0.5 ? 1 : 0);
    const root = uv[k*2];
    for (let layer=0;layer<layers;layer++) {
      const base = vertices.length/3, count = layer ? 2 : 3;
      const offset = layer===0 ? 0 : layer===1 ? 1 : -1;
      const drift = offset*(0.68+random()*0.83), split = offset*random()*0.4;
      const shade = tone*(layer ? 0.81+random()*0.88 : 1);
      for (let j=0;j<=10;j++) {
        const t = j/10, bow = Math.sin(t*Math.PI);
        const theta = phase+turns*t+split*bow;
        const width = wide*(0.04+0.96*bow)*(1.22-0.65*t)*(1-0.24*fringe);
        const arch = radius*(bow*(0.92+0.19*Math.cos(theta))-0.36);
        for (let m=0;m<count;m++) {
          const s = 2*m/(count-1)-1;
          const strand = layer ? drift+0.22*Math.sin(theta*2)+s*0.07 : s;
          const r = radius*(1.18-0.48*t)*(1-0.16*fringe)+strand*width;
          const x = Math.cos(theta)*r+radius*(t-0.5), y = Math.sin(theta)*r*tilt;
          const ridge = layer ? 0.64+0.4*Math.sin(3*theta) : s===0 ? 0.65 : 0;
          point.copy(p).addScaledVector(u,cs*x-sn*y).addScaledVector(v,sn*x+cs*y)
            .addScaledVector(normal,arch+ridge*width);
          vertices.push(point.x,point.y,point.z);
          const tint = shade*(0.31+0.69*bow)*(layer || s===0 ? 1.19 : 0.68);
          colours.push(tint,tint,tint);
          uv.push(root+0.011*strand,0.53+0.26*t);
          const b = base+count*j+m;
          if (j && m) indices.push(b-count-1,b-count,b-1,b-1,b-count,b);
        }
      }
    }
  }
}
