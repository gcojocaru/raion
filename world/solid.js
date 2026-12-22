// What stands in the way, seen from above: boxes { x,z,w,d,turn } and posts { x,z,r }. Metres.
// `tall` ones also stop the camera. Optional above/below limits refer to foot height.
const local = (s,x,z) => {
  const c = Math.cos(s.turn ?? 0), n = Math.sin(s.turn ?? 0), dx = x-s.x, dz = z-s.z;
  return [c*dx-n*dz,n*dx+c*dz,c,n];
};

// Move a person of radius r out of everything they touch.
export function pushOut(solids,x,z,r,height = 0) {
  for (let round=0;round<3;round++) for (const s of solids) {
    if (height<s.above || height>s.below) continue;
    if (s.r!==undefined) {
      const dx = x-s.x, dz = z-s.z, d = Math.hypot(dx,dz), gap = s.r+r-d;
      if (gap>0) { const k = d>1e-6 ? gap/d : 0; x += d>1e-6 ? dx*k : gap; z += dz*k; }
      continue;
    }
    const [a,b,c,n] = local(s,x,z), w = s.w/2, d = s.d/2, px = Math.max(-w,Math.min(w,a)), pz = Math.max(-d,Math.min(d,b));
    let ox = a-px, oz = b-pz; const l = Math.hypot(ox,oz);
    if (l>=r) continue;
    if (l>1e-6) { ox *= (r-l)/l; oz *= (r-l)/l; }
    // Inside the box: leave by the nearest side.
    else if (w-Math.abs(a)<d-Math.abs(b)) { ox = (a<0 ? -1 : 1)*(w-Math.abs(a)+r); oz = 0; }
    else { oz = (b<0 ? -1 : 1)*(d-Math.abs(b)+r); ox = 0; }
    x += c*ox+n*oz; z += -n*ox+c*oz;
  }
  return [x,z];
}

// How much of the way from one point to another is free of tall things, from 0 to 1.
export function freeWay(solids,x0,z0,x1,z1,margin = 0.25) {
  let free = 1;
  for (const s of solids) if (s.tall && s.r===undefined) {
    const [ax,az] = local(s,x0,z0), [bx,bz] = local(s,x1,z1), w = s.w/2+margin, d = s.d/2+margin;
    let from = 0, to = 1;
    for (const [a,b,h] of [[ax,bx,w],[az,bz,d]]) {
      if (Math.abs(b-a)<1e-9) { if (Math.abs(a)>h) to = -1; continue; }
      const t1 = (-h-a)/(b-a), t2 = (h-a)/(b-a); from = Math.max(from,Math.min(t1,t2)); to = Math.min(to,Math.max(t1,t2));
    }
    if (from<=to) free = Math.min(free,from);
  }
  return free;
}
