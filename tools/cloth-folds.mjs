// Makes the folds of the clothes, character/folds.js: puts each garment, as character/wardrobe.js cuts it, on a person who stands,
// lets it fall, and writes down how far every point came to rest from the smooth cut. Run it again when a cut or a body changes:
// node tools/cloth-folds.mjs [tee,jeans] (all of them take about two minutes)
import { registerHooks } from 'node:module';
import { existsSync,writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
registerHooks({ resolve:(name,context,next)=>next(name==='three' ? new URL('../vendor/three-0.184.0/build/three.module.js',import.meta.url).href : name,context) });
// Nothing here is drawn, so any canvas will do.
const ink = new Uint8ClampedArray(4*1024*1024), blank = new Proxy(function() {},{ get:(_,key)=>key===Symbol.toPrimitive ? ()=>0 : key==='data' ? ink : blank,apply:()=>blank,set:()=>true });
globalThis.document = { createElement:()=>({ getContext:()=>blank,style:{} }) };
globalThis.Path2D = class {}; globalThis.matchMedia ??= ()=>({ matches:false });
const THREE = await import('three'), { reference } = await import('../character/human-model.js'), { sewOutfit,FOLD_STEP,foldRegion,plain,outward } = await import('../character/wardrobe.js');
const { createCharacter } = await import('../character/character-three.js'), { normals,relax } = await import('../character/human-body.js');

const lerp = (a,b,t) => a+(b-a)*t, clamp = (x,a,b) => Math.min(b,Math.max(a,x)), smooth = (x,a,b) => { const t = clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const done = steps => { let step; do step = steps.next(); while (!step.done); return step.value; };

// `stiff`: how hard the cloth is to bend. `ease`: how much longer than the cut it is, along and around. `held`: 1 where it is sewn to a
// band or a collar and stays. A point is [on an arm,on a leg,how far along,,,distance from the edge], at [x,y,z].
const neck = (p,at,by = 0.03) => at[1]>0.36 && p[0]<0.3 ? 1-smooth(p[5],0.4*by,by) : 0, cuff = p => p[0]>0.5 ? 1-smooth(p[5],0.03,0.055) : 0, hem = (at,low) => 1-smooth(at[1],low,low+0.035);
const top = { layer:/top/,look:{ jacket:'none',bottom:'jeans' } }, jacket = { layer:/jacket/,look:{ top:'shirt',bottom:'jeans' } }, legs = { layer:/trousers/,look:{ top:'shirt',jacket:'none' },held:(p,at)=>Math.max(smooth(at[1],0.02,0.05),p[1]>0.5 ? 1-smooth(p[5],0.004,0.02) : 0) };
// Stacks up over the shoe, and a little behind the knee.
const stack = more => (p,at,field) => p[1]>0.5 ? [1+more*(0.35+0.65*smooth(p[2],0.5*field.leg,0.85*field.leg)),1] : [1.01,1];
const sleeves = (along,around,arm) => p => p[0]>0.4 ? [arm,1] : [along,around];
export const GARMENTS = {
  tee:{ ...top,stiff:0.6,ease:sleeves(1.01,1.03,1.01),held:(p,at)=>neck(p,at) },
  sailor:{ ...top,stiff:0.6,ease:sleeves(1.01,1.03,1.05),held:(p,at)=>Math.max(neck(p,at),cuff(p)) },
  shirt:{ ...top,stiff:1,ease:sleeves(1.05,1.02,1.05),held:(p,at)=>Math.max(neck(p,at,0.045),cuff(p),hem(at,0.085)) },
  sweater:{ ...top,stiff:4,ease:sleeves(1.05,1.01,1.05),held:(p,at)=>Math.max(neck(p,at),cuff(p),hem(at,-0.01)) },
  denim:{ ...jacket,stiff:4,ease:sleeves(1.03,1,1.05),held:(p,at)=>Math.max(neck(p,at,0.07),cuff(p),hem(at,-0.03)) },
  leather:{ ...jacket,stiff:5,ease:sleeves(1.04,1,1.05),held:(p,at)=>Math.max(neck(p,at,0.07),cuff(p),hem(at,0.005)) },
  tracksuit:{ ...jacket,stiff:1.2,ease:sleeves(1.05,1.02,1.06),held:(p,at)=>Math.max(neck(p,at,0.05),cuff(p),hem(at,-0.015)) },
  anorak:{ ...jacket,stiff:1.2,ease:sleeves(1.05,1.02,1.06),held:(p,at)=>Math.max(neck(p,at,0.05),cuff(p),hem(at,-0.015)) },
  cardigan:{ ...jacket,stiff:4,ease:sleeves(1.05,1.01,1.05),held:(p,at)=>Math.max(neck(p,at,0.045),cuff(p),hem(at,-0.01)) },
  padded:{ ...jacket,stiff:9,ease:sleeves(1.03,1,1.03),held:(p,at)=>Math.max(neck(p,at,0.05),cuff(p),hem(at,-0.01)) },
  quilted:{ ...jacket,stiff:9,ease:sleeves(1.02,1,1.03),held:(p,at)=>Math.max(neck(p,at,0.05),hem(at,0.03)) },
  sheepskin:{ ...jacket,stiff:12,ease:sleeves(1.02,1,1.03),held:(p,at)=>Math.max(neck(p,at,0.09),hem(at,0.03)) },
  'sheepskin vest':{ ...jacket,stiff:12,ease:sleeves(1.02,1,1),held:(p,at)=>Math.max(neck(p,at,0.05),hem(at,-0.03)) },
  coat:{ ...jacket,stiff:7,ease:sleeves(1.02,1.01,1.04),held:(p,at)=>Math.max(neck(p,at,0.09),hem(at,0.03)) },
  blazer:{ ...jacket,stiff:5,ease:sleeves(1.02,1,1.04),held:(p,at)=>Math.max(neck(p,at,0.09),hem(at,0.03)) },
  housecoat:{ ...jacket,stiff:1,ease:sleeves(1.03,1.03,1.04),held:(p,at)=>Math.max(neck(p,at,0.07),hem(at,0.03)) },
  jeans:{ ...legs,stiff:4,ease:stack(0.05) },
  trousers:{ ...legs,stiff:2,ease:stack(0.05) },
  'track pants':{ ...legs,stiff:1,ease:stack(0.06) }
};

// How each bone gets from the pose of the reference body to a person standing.
export function bones(sex,look) {
  const who = createCharacter({ body:sex,build:'classic',height:176,...look }); who.pose({ speed:0,seconds:2 }); who.root.updateMatrixWorld(true);
  let mesh; who.root.traverse(o=>{ if (o.isSkinnedMesh && o.name==='skin') mesh = o; });
  const home = mesh.parent.matrixWorld.clone().invert();
  return mesh.skeleton.bones.map((bone,i)=>{
    const m = home.clone().multiply(bone.matrixWorld).multiply(mesh.skeleton.boneInverses[i]), from = new THREE.Vector3().setFromMatrixPosition(mesh.skeleton.boneInverses[i].clone().invert());
    const q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(new THREE.Vector3(),q,s); return { m,q,s,from,to:from.clone().applyMatrix4(m) };
  });
}
// Everything between the two poses, 0 to 1, as one list of matrices.
export function between(list,t) {
  const out = new Float64Array(12*list.length), q = new THREE.Quaternion(), s = new THREE.Vector3(), m = new THREE.Matrix4(), at = new THREE.Vector3();
  list.forEach((b,i)=>{
    m.compose(at.set(0,0,0),q.identity().slerp(b.q,t),s.set(1,1,1).lerp(b.s,t)); at.copy(b.from).applyMatrix4(m); const e = m.elements;
    out.set([e[0],e[4],e[8],lerp(b.from.x,b.to.x,t)-at.x,e[1],e[5],e[9],lerp(b.from.y,b.to.y,t)-at.y,e[2],e[6],e[10],lerp(b.from.z,b.to.z,t)-at.z],12*i);
  });
  return out;
}
export function posed({ position:p,skinIndex,skinWeight },m,out = new Float32Array(p.length)) {
  for (let i=0;i<p.length/3;i++) {
    let x = 0, y = 0, z = 0; const a = p[3*i], b = p[3*i+1], c = p[3*i+2];
    for (let k=4*i;k<4*i+4;k++) { const w = skinWeight[k]; if (!w) continue; const o = 12*skinIndex[k]; x += w*(m[o]*a+m[o+1]*b+m[o+2]*c+m[o+3]); y += w*(m[o+4]*a+m[o+5]*b+m[o+6]*c+m[o+7]); z += w*(m[o+8]*a+m[o+9]*b+m[o+10]*c+m[o+11]); }
    out[3*i] = x; out[3*i+1] = y; out[3*i+2] = z;
  }
  return out;
}

// Even triangles for the cloth: short edges close up, then every triangle becomes four. The body has small dense faces on the chest, and
// cloth would crease around them.
function weave(position,quads,shortest) {
  const n = position.length/3, on = Array.from({ length:n },()=>new Set()), tris = [], length = (a,b) => Math.hypot(position[3*a]-position[3*b],position[3*a+1]-position[3*b+1],position[3*a+2]-position[3*b+2]);
  for (let f=0;f<quads.length;f+=4) { const [a,b,c,d] = quads.slice(f,f+4); for (const t of length(a,c)<length(b,d) ? [[a,b,c],[a,c,d]] : [[a,b,d],[b,c,d]]) { for (const i of t) on[i].add(tris.length); tris.push(t); } }
  const around = i => new Set([...on[i]].flatMap(t=>tris[t]).filter(j=>j!==i)), rim = i => around(i).size!==on[i].size;
  for (let again=true;again;) {
    again = false;
    for (let i=0;i<n;i++) if (on[i].size && !rim(i)) {
      const near = around(i); let to = -1, best = shortest; for (const j of near) if (length(i,j)<best) { best = length(i,j); to = j; }
      if (to<0) continue; const both = [...around(to)].filter(j=>near.has(j)); if (both.length!==2) continue;
      for (const t of [...on[i]]) { if (tris[t].includes(to)) { for (const j of tris[t]) on[j].delete(t); tris[t] = null; } else { tris[t] = tris[t].map(j=>j===i ? to : j); on[to].add(t); } }
      on[i].clear(); again = true;
    }
  }
  const back = new Map(), from = [], point = i => back.get(i) ?? (back.set(i,from.length),from.push([i,i]),from.length-1), middle = new Map();
  const old = tris.filter(Boolean).map(t=>t.map(point)), mid = (a,b) => { const key = Math.min(a,b)*1e6+Math.max(a,b); if (!middle.has(key)) { middle.set(key,from.length); from.push([from[a][0],from[b][0]]); } return middle.get(key); };
  return { from,tris:old.flatMap(([a,b,c])=>{ const d = mid(a,b), e = mid(b,c), f = mid(c,a); return [[a,d,f],[d,b,e],[f,e,c],[d,e,f]]; }) };
}
const facing = (x,tris) => { const out = new Float32Array(x.length); for (const [a,b,c] of tris) { const u = [0,1,2].map(k=>x[3*b+k]-x[3*a+k]), v = [0,1,2].map(k=>x[3*c+k]-x[3*a+k]), w = [u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]; for (const i of [a,b,c]) for (let k=0;k<3;k++) out[3*i+k] += w[k]; } return out; };

export function settle(name,sex = 'male',log = console.log) {
  const { look:others,layer:which,ease,stiff,held } = GARMENTS[name], low = which.test('trousers'), look = { ...others,[which.test('top') ? 'top' : low ? 'bottom' : 'jacket']:name }, gap = 0.003, seconds = 1.5, base = reference(sex), skin = base.plain ??= plain(base), P = skin.position, count = P.length/3;
  const outfit = done(sewOutfit(sex,base,base.bones,{ hat:'none',footwear:'shoes',...look })), { field } = outfit, layer = outfit.layers.find(l=>which.test(l.name)), flat = layer.flat;
  const quads = []; for (let f=0;f<skin.quads.length;f+=4) { const q = [...skin.quads.subarray(f,f+4)]; if (layer.keep(...q) && q.every(i=>layer.cut[i]>-0.006)) quads.push(...q); }
  const { from,tris } = weave(flat,quads,0.006), n = from.length, mix = list => { const out = new Float32Array(3*n); from.forEach(([a,b],j)=>{ for (let k=0;k<3;k++) out[3*j+k] = (list[3*a+k]+list[3*b+k])/2; }); return out; }, rest = mix(flat);
  const place = Array.from(from,([a,b])=>{ const v = i => [field.arms[i],low ? field.legs[i] : 0,field.along[i],0,0,layer.cut[i]], u = v(a), w = v(b); return u.map((q,k)=>(q+w[k])/2); }), at = i => [rest[3*i],rest[3*i+1],rest[3*i+2]];
  // Threads that hardly stretch, and a will to lie flat, which grows with the cloth.
  const pairs = new Map(), key = (a,b) => Math.min(a,b)*1e6+Math.max(a,b), across = new Map();
  for (const [a,b,c] of tris) for (const [i,j,k] of [[a,b,c],[b,c,a],[c,a,b]]) { pairs.set(key(i,j),[i,j,0]); const e = key(i,j); if (across.has(e)) { const o = across.get(e); if (o!==k && !pairs.has(key(o,k))) pairs.set(key(o,k),[o,k,1]); } else across.set(e,k); }
  // Two edges on, in a line: these keep the folds as wide as the cloth is stiff.
  const next = Array.from({ length:n },()=>[]); for (const [i,j,kind] of pairs.values()) if (!kind) { next[i].push(j); next[j].push(i); }
  for (let i=0;i<n;i++) for (const a of next[i]) { let best = -0.8, to = -1; const u = [0,1,2].map(k=>rest[3*a+k]-rest[3*i+k]), l = Math.hypot(...u); for (const b of next[i]) { const v = [0,1,2].map(k=>rest[3*b+k]-rest[3*i+k]), c = (u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/l/Math.hypot(...v); if (c<best) { best = c; to = b; } } if (to>=0) pairs.set(key(a,to),[a,to,2]); }
  const list = [...pairs.values()]; let seed = 7; const chance = () => (seed = (seed*16807)%2147483647)/2147483647; for (let i=list.length-1;i>0;i--) { const j = Math.floor(chance()*(i+1)); [list[i],list[j]] = [list[j],list[i]]; }
  const A = Uint32Array.from(list,l=>3*l[0]), B = Uint32Array.from(list,l=>3*l[1]), give = [0.5,stiff*0.012,stiff*0.03], K = Float32Array.from(list,l=>give[l[2]]), length = new Float32Array(list.length);
  const J = base.joints, axis = i => { const limb = place[i][0]>0.5 ? ['shoulder','elbow'] : place[i][1]>0.5 ? ['upper-leg','ankle'] : null; if (!limb) return [0,1,0]; const [p,q] = limb.map(k=>J[(rest[3*i]<0 ? 'l-' : 'r-')+k]), d = q.map((v,k)=>v-p[k]), l = Math.hypot(...d); return d.map(v=>v/l); };
  list.forEach(([a,b],i)=>{ const d = [0,1,2].map(k=>rest[3*a+k]-rest[3*b+k]), u = axis(a), l = Math.hypot(...d), up = d[0]*u[0]+d[1]*u[1]+d[2]*u[2], [e1,e2] = ease(place[a],at(a),field); length[i] = Math.hypot(up*e1,Math.sqrt(Math.max(0,l*l-up*up))*e2); });
  const pinned = Float32Array.from(place,(p,i)=>held(p,at(i)));
  // It falls on the body and on whatever is worn under it, without their small bumps.
  const worn = Float32Array.from(P); for (const l of outfit.layers) { if (l===layer) break; for (let i=0;i<count;i++) if (l.cut[i]>0) worn.set(l.flat.subarray(3*i,3*i+3),3*i); }
  const { skinWeight } = skin, { skinIndex } = outfit, body = { position:relax(worn,3,skin.rings,14),skinIndex,skinWeight }, cloth = { position:flat,skinIndex,skinWeight }, pose = bones(sex,look), near = Uint32Array.from(from,([a])=>a);
  const x = Float64Array.from(rest), old = Float64Array.from(rest), v = new Float64Array(3*n), frames = Math.round(seconds*60), subs = 40, h = 1/60/subs, slow = 1-1.6*h;
  let under = body.position, before = under, face = normals(under,skin.quads), sits = rest, sat = rest, whole = flat; const start = performance.now();
  for (let frame=0;frame<frames;frame++) {
    const m = between(pose,smooth(frame/frames,0,0.55)); before = under; sat = sits; under = posed(body,m); face = normals(under,skin.quads); whole = posed(cloth,m); sits = mix(whole);
    // The point of the body right under each point of the cloth, found again as the cloth slips.
    for (let i=0;i<n;i++) for (let moved=true;moved;) { moved = false; let j = near[i], best = (x[3*i]-under[3*j])**2+(x[3*i+1]-under[3*j+1])**2+(x[3*i+2]-under[3*j+2])**2; for (const k of skin.rings[j]) { const d = (x[3*i]-under[3*k])**2+(x[3*i+1]-under[3*k+1])**2+(x[3*i+2]-under[3*k+2])**2; if (d<best) { best = d; near[i] = k; moved = true; } } }
    for (let sub=1;sub<=subs;sub++) {
      const t = sub/subs;
      for (let i=0;i<3*n;i+=3) { old[i] = x[i]; old[i+1] = x[i+1]; old[i+2] = x[i+2]; v[i+1] -= 9.8*h; x[i] += h*v[i]; x[i+1] += h*v[i+1]; x[i+2] += h*v[i+2]; }
      for (let c=0;c<A.length;c++) {
        const a = A[c], b = B[c], dx = x[a]-x[b], dy = x[a+1]-x[b+1], dz = x[a+2]-x[b+2], k = K[c]*(1-length[c]/(Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-12));
        x[a] -= k*dx; x[a+1] -= k*dy; x[a+2] -= k*dz; x[b] += k*dx; x[b+1] += k*dy; x[b+2] += k*dz;
      }
      for (let i=0;i<n;i++) {
        const a = 3*i, j = 3*near[i], bx = lerp(before[j],under[j],t), by = lerp(before[j+1],under[j+1],t), bz = lerp(before[j+2],under[j+2],t), nx = face[j], ny = face[j+1], nz = face[j+2];
        const deep = gap-((x[a]-bx)*nx+(x[a+1]-by)*ny+(x[a+2]-bz)*nz);
        if (deep>0) {
          x[a] += deep*nx; x[a+1] += deep*ny; x[a+2] += deep*nz;
          // It drags on the skin.
          let mx = x[a]-old[a]-(under[j]-before[j])/subs, my = x[a+1]-old[a+1]-(under[j+1]-before[j+1])/subs, mz = x[a+2]-old[a+2]-(under[j+2]-before[j+2])/subs; const out = mx*nx+my*ny+mz*nz; mx -= out*nx; my -= out*ny; mz -= out*nz;
          const slip = Math.hypot(mx,my,mz), grip = slip>0 ? Math.min(1,0.5*deep/slip) : 0; x[a] -= grip*mx; x[a+1] -= grip*my; x[a+2] -= grip*mz;
        }
        if (pinned[i]) for (let d=0;d<3;d++) x[a+d] += pinned[i]*(lerp(sat[a+d],sits[a+d],t)-x[a+d]);
        for (let d=0;d<3;d++) v[a+d] = slow*(x[a+d]-old[a+d])/h;
      }
    }
  }
  let still = 0; for (const s of v) still += s*s;
  // From every point of the cut, square to it: how far off is the cloth now?
  const out = outward(flat,skin,whole);
  const wide = 0.012, grid = new Map(), cell = (a,b,c) => a*4e6+b*2000+c, reach = 0.045, far = new Float32Array(count), found = new Uint8Array(count), turned = facing(x,tris), used = [...new Set(quads)];
  tris.forEach((t,i)=>{ const lo = [0,1,2].map(k=>Math.floor(Math.min(...t.map(j=>x[3*j+k]))/wide)+900), hi = [0,1,2].map(k=>Math.floor(Math.max(...t.map(j=>x[3*j+k]))/wide)+900); for (let a=lo[0];a<=hi[0];a++) for (let b=lo[1];b<=hi[1];b++) for (let c=lo[2];c<=hi[2];c++) { const q = cell(a,b,c); (grid.get(q) ?? grid.set(q,[]).get(q)).push(i); } });
  for (const i of used) {
    const o = [0,1,2].map(k=>whole[3*i+k]), d = [0,1,2].map(k=>out[3*i+k]), tried = new Set(); let best = reach;
    for (let s=-reach;s<=reach;s+=wide/2) for (const t of grid.get(cell(...[0,1,2].map(k=>Math.floor((o[k]+s*d[k])/wide)+900))) ?? []) if (!tried.has(t)) {
      tried.add(t); const [a,b,c] = tris[t].map(j=>[x[3*j],x[3*j+1],x[3*j+2]]), e = b.map((q,k)=>q-a[k]), f = c.map((q,k)=>q-a[k]), p = [d[1]*f[2]-d[2]*f[1],d[2]*f[0]-d[0]*f[2],d[0]*f[1]-d[1]*f[0]], det = e[0]*p[0]+e[1]*p[1]+e[2]*p[2]; if (det>-1e-9) continue; // the right side only
      const r = o.map((q,k)=>q-a[k]), u = (r[0]*p[0]+r[1]*p[1]+r[2]*p[2])/det, q = [r[1]*e[2]-r[2]*e[1],r[2]*e[0]-r[0]*e[2],r[0]*e[1]-r[1]*e[0]], w = (d[0]*q[0]+d[1]*q[1]+d[2]*q[2])/det; if (u<-1e-4 || w<-1e-4 || u+w>1.0001) continue;
      const l = (f[0]*q[0]+f[1]*q[1]+f[2]*q[2])/det; if (Math.abs(l)<Math.abs(best)) { best = l; found[i] = 1; }
    }
    if (found[i]) far[i] = best;
  }
  // Where the hem has risen or a fold hides it, it goes on like its neighbours.
  const lost = used.filter(i=>!found[i]), mine = Uint8Array.from({ length:count }); for (const i of used) mine[i] = 1;
  for (let k=0;k<200;k++) for (const i of lost) { const ring = skin.rings[i].filter(j=>mine[j]); far[i] = ring.reduce((sum,j)=>sum+far[j],0)/(ring.length || 1); }
  // No fold is deeper than this, or the garment would cross itself in the armpit.
  const eased = skin.even(relax(far.map(v=>0.024*Math.tanh(v/0.024)),1,skin.rings,1,Float32Array.from(mine)),1,15);
  log(name,sex+':',n,'points,',list.length,'threads,',((performance.now()-start)/1000).toFixed(1),'s, still moves',(Math.sqrt(still/n)*1000).toFixed(0),'mm/s, folds up to',(1000*used.reduce((m,i)=>Math.max(m,Math.abs(far[i])),0)).toFixed(0),'mm,',lost.length,'of',used.length,'points not found');
  return Int8Array.from(foldRegion(field,P,low),i=>clamp(Math.round(eased[i]/FOLD_STEP),-127,127));
}
const [,file,name,sex] = process.argv, self = fileURLToPath(import.meta.url), to = fileURLToPath(new URL('../character/folds.js',import.meta.url));
if (file===self && sex) {
  // One garment on one body, for the run below.
  const folds = settle(name,sex,(...text)=>process.stderr.write(text.join(' ')+'\n')); process.stdout.write(Buffer.from(folds.buffer).toString('base64'));
} else if (file===self) {
  const all = existsSync(to) ? { ...(await import('../character/folds.js')).default } : {}, jobs = Object.keys(GARMENTS).filter(one=>!name || name.split(',').includes(one)).flatMap(one=>['male','female'].map(sex=>[one,sex]));
  await Promise.all(Array.from({ length:5 },async ()=>{ for (let job;job = jobs.shift();) await new Promise((fine,fail)=>{ const run = spawn(process.execPath,[self,...job],{ stdio:['ignore','pipe','pipe'] }); let text = '', told = ''; run.stdout.on('data',d=>{ text += d; }); run.stderr.on('data',d=>{ told += d; }); run.on('close',code=>{ if (code) return fail(new Error(job.join(' ')+': '+told)); all[job.join(' ')] = text; console.log(told.trim()); fine(); }); }); }));
  writeFileSync(to,`// How the clothes fold on someone who stands, made by tools/cloth-folds.mjs. One signed byte for each point, see foldRegion in wardrobe.js.\nexport default {\n${Object.entries(all).sort(([a],[b])=>a<b ? -1 : 1).map(([key,text])=>`  '${key}':'${text}'`).join(',\n')}\n};\n`);
}
