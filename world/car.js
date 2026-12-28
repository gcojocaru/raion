// The Zhiguli that every second yard has, a VAZ-2101 without its badge (car-plan.js has the measures), outside and, for whoever sits in it, inside. The nose points along -x, and the driver sits on the left, at +z.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { surface } from './stock.js';
import { at, box, drum, part } from './trolleybus.js';
import { makeTex } from './world-kit.js';
import { AXLES, WHEEL, TRACK, DRIVER, RIM, DOME, belt, bodyAt, topAt, roofAt, pillarZ, rimAt } from './car-plan.js';

const PAINTWORK = `float dirt = smoothstep(0.75,0.25,vSpot.y+0.3*cloud(vFace*2.0)); paint *= 0.9+0.16*cloud(vFace*3.0);
  float rot = smoothstep(0.6,0.66,cloud(vFace*vec2(5.0,7.0)+3.0))*smoothstep(0.62,0.4,vSpot.y); paint = mix(paint,vec3(0.13,0.05,0.022),rot);
  paint = mix(paint,vec3(0.13,0.1,0.075),0.6*dirt); rough = mix(rough,0.9,max(dirt,rot));`;
// The lamps of whatever drives after dark.
const HEADLIGHT = 'glow = vec3(1.0,0.86,0.62)*5.0*dusk;', TAIL = 'glow = vec3(1.0,0.06,0.03)*1.6*dusk;';

export const steps = (n,a = 0,b = 1) => Array.from({ length:n+1 },(_,i)=>a+(b-a)*i/n), mix = (a,b,t) => a+(b-a)*t;
const V = p => new THREE.Vector3(...p), OUT = [0,0.62,0];
// A sheet over a grid of numbers, `f` says where each lies. It faces away from `from`, or towards it with `inward`, and leaves out what has no surface.
function sheet(us,vs,f,{ from = OUT,inward = false,uv = (u,v,p)=>[p[0]+p[2],p[1]] } = {}) {
  const spots = us.map(u=>vs.map(v=>f(u,v))), pos = [], uvs = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), o = new THREE.Vector3(...from);
  const face = (...ids) => {
    const [p,q,r] = ids.map(([i,j])=>spots[i][j]); a.set(...p); b.set(...q).sub(a); c.set(...r).sub(a); const n = b.cross(c); if (n.length()<1e-7) return;
    const mid = a.set(...p).add(V(q)).add(V(r)).divideScalar(3).sub(o); if ((n.dot(mid)<0)!==inward) ids.reverse();
    for (const [i,j] of ids) { pos.push(...spots[i][j]); uvs.push(...uv(us[i],vs[j],spots[i][j])); }
  };
  for (let i=1;i<us.length;i++) for (let j=1;j<vs.length;j++) { face([i-1,j-1],[i,j-1],[i,j]); face([i-1,j-1],[i,j],[i-1,j]); }
  const g = new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3)).setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2)); g.computeVertexNormals(); return g;
}
const smooth = (g,crease = 0.55) => toCreasedNormals(g,crease);
// A bar of a given profile, pairs of [out, up], along a way in the plane of the ground.
function rail(way,profile) {
  const normal = i => { const [x0,,z0] = way[Math.max(0,i-1)], [x1,,z1] = way[Math.min(way.length-1,i+1)], d = Math.hypot(x1-x0,z1-z0) || 1; return [(z1-z0)/d,(x0-x1)/d]; }, turn = normal(way.length>>1), mid = way[way.length>>1], side = turn[0]*mid[0]+turn[1]*mid[2]<0 ? -1 : 1;
  return smooth(sheet(way.map((_,i)=>i),profile.map((_,i)=>i),(i,j)=>{ const [nx,nz] = normal(i), [out,up] = profile[j], [x,y,z] = way[i]; return [x+side*nx*out,y+up,z+side*nz*out]; },{ from:[0,mid[1],0] }),0.7);
}
export const tube = (points,r,closed = false,n = 4,each = 2) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(V),closed,'catmullrom',0.05),points.length*each,r,n,closed);
export const strut = (a,b,r,n = 8) => { const from = V(a), way = V(b).sub(from); return new THREE.CylinderGeometry(r,r,way.length(),n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),way.clone().normalize())).translate(...from.addScaledVector(way,0.5).toArray()); };
// A box whose edges are rounded, for whatever is upholstered or cast. Narrow edges are cut off once, which nobody can tell from round.
export function pad(w,h,d,r,x,y,z,...turn) {
  const s = new THREE.Shape(), a = w/2-r, b = h/2-r; s.absarc(a,b,r,0,Math.PI/2); s.absarc(-a,b,r,Math.PI/2,Math.PI); s.absarc(-a,-b,r,Math.PI,1.5*Math.PI); s.absarc(a,-b,r,1.5*Math.PI,2*Math.PI);
  const e = Math.min(r,d/2-0.001); return at(smooth(new THREE.ExtrudeGeometry(s,{ depth:d-2*e,bevelSize:0,bevelThickness:e,bevelOffset:0,bevelSegments:1,curveSegments:r<0.02 ? 1 : 3 }).translate(0,0,e-d/2),0.9),x,y,z,...turn);
}
// Several colours in one mesh.
export const tint = (colour,...list) => { const { r,g,b } = new THREE.Color(colour); return list.map(shape=>{ const one = shape.index ? shape.toNonIndexed() : shape, n = one.attributes.position.count, c = new Float32Array(3*n); for (let i=0;i<n;i++) c.set([r,g,b],3*i); return one.setAttribute('color',new THREE.BufferAttribute(c,3)); }); };
// What is still there in a car far away, and how round things are there.
const big = list => { for (const g of list) g.userData.big = true; return list; }; let round = 1; const fine = n => Math.max(6,Math.round(n*round));
const both = make => [-1,1].flatMap(s=>make(s));

// Along the side, a line that lies on the paint, `wide` and `lift` in metres.
function seam(points,wide,lift,s,where = (x,y)=>bodyAt(x,y,s)) {
  const way = []; for (let i=1;i<points.length;i++) { const [a,b] = [points[i-1],points[i]], n = Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/(Math.abs(b[1]-a[1])>0.02 ? 0.05 : 0.2))); for (let k=i>1 ? 1 : 0;k<=n;k++) way.push([mix(a[0],b[0],k/n),mix(a[1],b[1],k/n)]); }
  return sheet(way.map((_,i)=>i),[-1,1],(i,v)=>{ const a = way[Math.max(0,i-1)], b = way[Math.min(way.length-1,i+1)], d = Math.hypot(b[0]-a[0],b[1]-a[1]), x = way[i][0]-(b[1]-a[1])/d*v*wide/2, y = way[i][1]+(b[0]-a[0])/d*v*wide/2, p = where(x,y); return [p[0],p[1],p[2]+s*lift]; },{ from:[0,0.62,0] });
}

// The openings of the doors, front and back, as [x, y] on the slope of the side windows. The front one has a small pane of its own ahead of the bar at VENT.
const VENT = -0.56, FRONT = [[-0.79,0.957],[-0.415,1.314],[0.165,1.33],[0.18,0.957]], BACK = [[0.245,0.957],[0.235,1.33],[0.655,1.318],[0.74,1.27],[0.965,0.957]];
const OUTLINE = [[-0.905,0.91],[-0.46,1.336],[-0.36,1.362],[0.2,1.374],[0.72,1.36],[0.82,1.328],[1.2,0.93],[1.2,0.91]];
function rounded(points,r) {
  const path = new THREE.Path(), n = points.length;
  points.forEach((p,i)=>{ const a = points[(i+n-1)%n], b = points[(i+1)%n], near = q => { const d = Math.hypot(q[0]-p[0],q[1]-p[1]); return [p[0]+(q[0]-p[0])*r/d,p[1]+(q[1]-p[1])*r/d]; }; const from = near(a), to = near(b); if (i) path.lineTo(...from); else path.moveTo(...from); path.quadraticCurveTo(...p,...to); }); path.closePath(); return path;
}
const ring = (points,r) => rounded(points,r).getPoints(3).slice(0,-1).map(p=>[p.x,p.y]);
// A flat shape laid on the slope of the side windows, so `deep` inside, and so `thick`.
function onSlope(shape,s,deep,thick) {
  const g = (thick ? new THREE.ExtrudeGeometry(shape,{ depth:thick,bevelEnabled:false,curveSegments:3 }) : new THREE.ShapeGeometry(shape,3).toNonIndexed()), p = g.attributes.position;
  for (let i=0;i<p.count;i++) p.setZ(i,s*(pillarZ(p.getY(i))-deep-thick+p.getZ(i)));
  if (s<0) for (const { array,itemSize:k } of [p,g.attributes.uv]) for (let i=0;i<p.count;i+=3) for (let c=0;c<k;c++) { const a = (i+1)*k+c, b = (i+2)*k+c; [array[a],array[b]] = [array[b],array[a]]; }
  g.computeVertexNormals(); return g;
}
const cut = (points,x,keep) => { const out = []; points.forEach((p,i)=>{ const q = points[(i+1)%points.length], [a,b] = [p,q].map(v=>(v[0]-x)*keep>=0); if (a) out.push(p); if (a!==b) { const t = (x-p[0])/(q[0]-p[0]); out.push([x,mix(p[1],q[1],t)]); } }); return out; };
const pane = (points,s) => onSlope(new THREE.Shape(points.map(p=>new THREE.Vector2(...p))),s,0.014,0);
// The windscreen and the window at the back: `s` from side to side, `t` upwards. Both bulge a little.
const screen = end => (s,t) => { const [low,high,bulge] = end<0 ? [-0.905,-0.46,-0.05] : [1.2,0.82,0.035], [x,,] = [mix(low,high,t)+bulge*(1-s*s)], top = roofAt(high,s); return [x,mix(topAt(low,s)[1]-0.012,top[1]-0.004,t),s*mix(pillarZ(0.93),pillarZ(1.33),t)]; };

const SOLID = {};
const once = (name,make) => SOLID[name] ??= make();
// The glass of the lamps: flutes, and a bulb behind them.
const lensMap = () => once('lens',()=>makeTex(128,128,(c,w)=>{ const g = c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2); for (const [k,v] of [[0,'#fff'],[0.22,'#f4f1e6'],[0.5,'#b9bab4'],[0.85,'#8f938f'],[1,'#5f625f']]) g.addColorStop(k,v); c.fillStyle = g; c.fillRect(0,0,w,w); for (let x=0;x<w;x+=8) { c.fillStyle = 'rgba(30,34,34,.28)'; c.fillRect(x,0,2,w); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x+3,0,2,w); } for (const y of [w*0.33,w*0.66]) { c.fillStyle = 'rgba(30,34,34,.2)'; c.fillRect(0,y,w,2); } }));
const ribsMap = () => once('ribs',()=>makeTex(64,64,(c,w)=>{ const g = c.createRadialGradient(w/2,w/2,0,w/2,w/2,w*0.6); g.addColorStop(0,'#fff'); g.addColorStop(0.4,'#b5b5b5'); g.addColorStop(1,'#4e4e4e'); c.fillStyle = g; c.fillRect(0,0,w,w); c.fillStyle = 'rgba(0,0,0,.3)'; for (let y=0;y<w;y+=8) c.fillRect(0,y,w,2); }));

// One that is `driven` has its lamps on, and one that is only seen from `far` away is made of less. An `open` one has no bonnet, and a hole where the engine is (engine.js). `live(true)` in its `userData` is for one with somebody at the wheel: its window is wound down, one can look in, and its lamps are on.
export function saloon(colour,{ driven = false,far = false,open = false } = {}) {
  const car = new THREE.Group(); car.name = 'car'; round = far ? 0.5 : 1;
  const paint = [], glass = [], chrome = [], dark = [], tyre = [], lamp = [], red = [];
  body(paint,dark,chrome,open); cabin(paint,glass,chrome,dark); ends(chrome,dark,lamp,red); wheels(tyre,chrome,dark,driven ? 0 : 0.2);
  if (far) dark.splice(0,dark.length,...dark.filter(g=>g.userData.big));
  const clear = new THREE.MeshStandardMaterial({ color:'#11171a',roughness:0.05,metalness:0.35 });
  part(car,paint,surface({ rough:0.34,metal:0.1,color:colour,age:PAINTWORK })); part(car,glass,clear);
  const window = part(car,[pane(cut(FRONT,VENT,1),1)],clear); window.name = 'window';
  part(car,chrome,once('chrome',()=>new THREE.MeshStandardMaterial({ vertexColors:true,roughness:0.3,metalness:0.8 })),false);
  part(car,dark,once('dark',()=>new THREE.MeshStandardMaterial({ vertexColors:true,roughness:0.8 })),false); part(car,tyre,once('tyre',()=>new THREE.MeshStandardMaterial({ color:'#1b1a19',roughness:0.95 })));
  const lens = driven ? surface({ rough:0.12,color:'#cfd4cf',age:HEADLIGHT }) : new THREE.MeshStandardMaterial({ map:lensMap(),emissiveMap:lensMap(),roughness:0.12,metalness:0.2,emissive:'#ffdb9e',emissiveIntensity:0 });
  const back = driven ? surface({ rough:0.25,color:'#6e130d',age:TAIL }) : new THREE.MeshStandardMaterial({ color:'#7c150e',roughness:0.22,emissiveMap:ribsMap(),emissive:'#ff1a0c',emissiveIntensity:0 });
  part(car,lamp,lens,false); part(car,red,back,false);
  let inside = null;
  car.userData.live = on => {
    if (!on && !inside) return; window.visible = !on; Object.assign(clear,{ transparent:on,opacity:on ? 0.16 : 1,depthWrite:!on,needsUpdate:true }); lens.emissiveIntensity = on ? 1.5 : 0; back.emissiveIntensity = on ? 0.9 : 0;
    if (on && !inside) car.add(inside = furnish(colour)); inside.visible = on;
  };
  return car;
}

function body(paint,dark,chrome,open) {
  const R = 0.345, arch = c => [c-R-0.001,...steps(14,Math.PI,0).map(a=>c+R*Math.cos(a)),c+R+0.001], columns = [-1.97,-1.93,-1.86,-1.78,...arch(AXLES[0]),-0.95,-0.7,-0.3,0,0.3,0.6,...arch(AXLES[1]),1.46,1.6,1.72,1.85,1.93,1.97];
  const low = x => { for (const c of AXLES) if (Math.abs(x-c)<=R) return WHEEL.r+Math.sqrt(Math.max(0,R*R-(x-c)**2)); return 0.2; };
  const rows = [()=>0.2,()=>0.29,()=>0.4,()=>0.6,()=>0.772,()=>0.786,x=>belt(x)-0.028,x=>belt(x)-0.01,belt];
  for (const s of [-1,1]) {
    paint.push(smooth(sheet(columns,rows,(x,row)=>bodyAt(x,Math.max(low(x),row(x)),s),{ uv:(u,v,p)=>[p[0]+s*3,p[1]] })));
    // The edge of each arch stands out a little, and goes in under the wing.
    for (const c of AXLES) { const round = (r,out) => a => { const p = bodyAt(c+r*Math.cos(a),WHEEL.r+r*Math.sin(a),s); return [p[0],p[1],p[2]+s*out]; }, way = [round(R+0.028,0.0005),round(R+0.018,0.007),round(R,0.008),round(R-0.004,-0.002)]; paint.push(smooth(sheet(steps(14,0,Math.PI),way,(a,f)=>f(a),{ from:[c,WHEEL.r+0.02,0] }),0.8));
      dark.push(...big(tint('#0c0b0a',sheet(steps(14,0,Math.PI),[0.002,0.32],(a,d)=>{ const p = bodyAt(c+(R-0.004)*Math.cos(a),WHEEL.r+(R-0.004)*Math.sin(a),s); return [p[0],p[1],p[2]-s*d]; },{ from:[c,WHEEL.r,0.6*s],inward:true })))); }
    // Under the windows the skin goes in to the frames of the doors.
    paint.push(sheet(steps(6,-0.92,1.21),[0,1],(x,t)=>{ const p = bodyAt(x,belt(x),s); return [p[0],p[1]+0.004*t,mix(p[2],s*0.7,t)]; },{ from:[0,-9,0] }));
    // The doors, their handles and locks, and on the right the flap of the tank.
    const D = [0.27,belt(0)-0.002]; dark.push(...tint('#0b0a09',seam([[-0.81,D[1]],[-0.81,0.5],[-0.78,D[0]],[0.16,D[0]],[0.6,D[0]],[0.655,0.46],[0.78,0.62],[0.95,0.72],[0.99,D[1]]],0.007,0.002,s),seam([[0.21,D[0]],[0.21,D[1]]],0.007,0.002,s)));
    if (s<0) dark.push(...tint('#0b0a09',seam([[1.42,0.72],[1.6,0.72],[1.6,0.84],[1.42,0.84],[1.42,0.72]],0.006,0.002,s)));
    for (const x of [0.1,0.87]) { const p = bodyAt(x,0.838,s); dark.push(...tint('#100f0e',box(0.15,0.034,0.004,x,0.838,p[2]+s*0.001))); chrome.push(...tint('#c4c2ba',at(new THREE.CapsuleGeometry(0.0085,0.105,2,6),x-0.008,0.845,p[2]+s*0.02,0,0,Math.PI/2),box(0.014,0.018,0.022,x-0.06,0.843,p[2]+s*0.008),box(0.02,0.022,0.024,x+0.056,0.843,p[2]+s*0.008),drum(0.008,0.006,x+0.045,0.806,p[2]+s*0.001,10))); }
  }
  // Bonnet and boot, with the gaps round their lids, and the two ends of the car, which follow the same curves.
  const across = [-1,-0.985,-0.94,-0.86,-0.74,-0.7,-0.4,0,0.4,0.7,0.74,0.86,0.94,0.985,1];
  const on = (xs,ss) => paint.push(smooth(sheet(xs,ss,topAt,{ uv:(u,v,p)=>[p[0]+7,p[2]+9] }),0.4)), rim = [0.865,0.9,0.94,0.985,1]; on([1.14,1.3,1.55,1.8,1.91,1.95,1.97],across);
  if (open) { on([-1.97,-1.94,-1.925],across); on([-0.985,-0.93,-0.86],across); const along = [-1.925,-1.88,-1.75,-1.5,-1.25,-0.985]; on(along,rim); on(along,rim.toReversed().map(s=>-s)); } else on([-1.97,-1.94,-1.88,-1.75,-1.5,-1.25,-1,-0.86],across);
  for (const x of [-1.97,1.97]) paint.push(smooth(sheet([0,0.12,0.3,0.55,0.8,0.95,1],across,(t,s)=>{ const top = topAt(x,s); return t===1 ? top : bodyAt(x,mix(0.2,top[1],t),s); },{ uv:(u,v,p)=>[p[2]+(x>0 ? 12 : 15),p[1]] })));
  const lid = (xs,s) => sheet(xs,[-1,1],(x,v)=>{ const p = topAt(x,s+0.0045*v); return [p[0],p[1]+0.006,p[2]]; },{ from:[0,-9,0] }), cross = (x,a) => sheet(steps(10,-a,a),[-1,1],(s,v)=>{ const p = topAt(x+0.0035*v,s); return [p[0],p[1]+0.006,p[2]]; },{ from:[0,-9,0] });
  dark.push(...tint('#0b0a09',...both(s=>[...(open ? [] : [lid(steps(8,-1.93,-0.98),0.87*s)]),lid(steps(5,1.27,1.95),0.87*s)]),...(open ? [] : [cross(-1.93,0.87),cross(-0.98,0.87)]),cross(1.27,0.87)));
  // The slats under the windscreen, the wipers on it, and the aerial on the wing.
  const glassAt = screen(-1), lying = (s,t,up = 0.012) => { const p = glassAt(s,t); return [p[0]-up*0.6,p[1]+up,p[2]]; };
  for (let k=-4;k<=4;k++) dark.push(...tint('#141312',(p=>box(0.035,0.004,0.075,p[0],p[1]+0.001,p[2]))(topAt(-1.005,k*0.15))));
  for (const s of [0.62,-0.12]) dark.push(...tint('#121211',strut(lying(s,0.0,0.02),lying(s-0.32,0.13,0.018),0.004,5),strut(lying(s+0.02,0.1),lying(s-0.62,0.09),0.0045,5)));
  const foot = topAt(-1.02,-0.93); chrome.push(...tint('#b9b7af',strut(foot,[foot[0]+0.2,foot[1]+0.62,foot[2]+0.02],0.0025,5),drum(0.012,0.02,foot[0],foot[1]+0.004,foot[2],8)));
  // Underneath: the floor, what stands before the feet and behind the back seat, and the exhaust.
  dark.push(...big(tint('#0c0b0a',box(3.4,0.06,1.4,0,0.235,0),...(open ? [] : [box(0.84,0.5,1.06,-1.38,0.5,0)]),box(0.68,0.5,1.04,1.45,0.5,0),box(0.5,0.28,1.04,0.9,0.35,0),box(0.12,0.5,1.42,-0.9,0.5,0),box(0.1,0.62,1.38,1.16,0.56,0),box(0.24,0.5,1.36,1.6,0.5,0))),...tint('#2a241f',at(new THREE.CylinderGeometry(0.022,0.022,0.34,10,1,true),1.88,0.21,-0.42,0,0,Math.PI/2)));
  for (const s of [-1,1]) dark.push(...tint('#141210',box(0.012,0.2,0.18,1.42,0.21,0.67*s)));
}

function cabin(paint,glass,chrome,dark) {
  const shape = new THREE.Shape(OUTLINE.map(p=>new THREE.Vector2(...p))); shape.holes.push(rounded(FRONT,0.028),rounded(BACK,0.03));
  for (const s of [-1,1]) {
    const lay = ([x,y],out = 0) => [x,y,s*(pillarZ(y)+out)];
    paint.push(onSlope(shape,s,0,0.03)); glass.push(pane(BACK,s),pane(cut(FRONT,VENT,-1),s)); if (s<0) glass.push(pane(cut(FRONT,VENT,1),s));
    // Rubber round the glass and a bright edge on it, the bar behind the small pane, and the gutter over the doors.
    for (const hole of [FRONT,BACK]) { const loop = ring(hole,0.028); dark.push(...tint('#121211',tube(loop.map(p=>lay(p,-0.008)),0.009,true,3,1))); chrome.push(...tint('#aeaca4',tube(loop.map(p=>lay(p,0.001)),0.0045,true,3,1))); }
    const up = 0.957+(VENT+0.79)*(1.314-0.957)/(0.79-0.415); dark.push(...tint('#141312',strut(lay([VENT,0.955],-0.012),lay([VENT,up],-0.012),0.009,6)));
    chrome.push(...tint('#aeaca4',tube([[-0.89,0.94],[-0.68,1.14],[-0.46,1.35],[-0.36,1.376],[0.2,1.388],[0.72,1.374],[0.82,1.342]].map(p=>[p[0],p[1]-0.006,s*(pillarZ(p[1])+0.008)]),0.006,false,5,2)));
    dark.push(...tint('#0b0a09',seam([[0.21,0.94],[0.21,1.35]],0.006,0.0015,s,(x,y)=>lay([x,y]))));
  }
  const across = steps(12,-1,1), bows = [-1,-0.985,-0.95,-0.88,-0.75,-0.5,-0.2,0.2,0.5,0.75,0.88,0.95,0.985,1];
  paint.push(smooth(sheet([-0.46,-0.42,-0.36,-0.2,0.05,0.3,0.55,0.72,0.78,0.82],bows,roofAt,{ uv:(u,v,p)=>[p[0]+20,p[2]+20] }),0.7));
  for (const end of [-1,1]) {
    const on = screen(end); glass.push(smooth(sheet(across,[0,0.5,1],on,{ uv:(u,v)=>[u,v] })));
    const loop = [...across.map(s=>on(s,0.015)),...across.toReversed().map(s=>on(s,0.99))]; dark.push(...tint('#121211',tube(loop,0.013,true,4,1)));
  }
  // One small mirror, for the driver.
  const p = [-0.66,0.99,pillarZ(0.96)+0.02]; chrome.push(...tint('#c2c0b8',strut([p[0],0.94,p[2]],[p[0]-0.01,0.995,p[2]+0.05],0.007,6),pad(0.035,0.08,0.125,0.017,p[0]-0.012,1.02,p[2]+0.085,-0.12)),...tint('#e6eaeb',box(0.003,0.06,0.105,p[0]+0.0075,1.02,p[2]+0.085,-0.12)));
}

// Bumpers of thin chrome with their horns, the grille of fine bars with a round lamp at either end, and upright lamps at the back.
function ends(chrome,dark,lamp,red) {
  const profile = [[-0.008,-0.05],[0.02,-0.046],[0.034,-0.026],[0.036,0],[0.034,0.026],[0.02,0.046],[-0.008,0.05]];
  for (const e of [-1,1]) {
    const way = [[1.66,0.8],[1.82,0.805],[1.94,0.785],[2.0,0.73],[2.018,0.62],[2.026,0.32],[2.028,0]].map(([x,z])=>[e*x,0.47,z]); chrome.push(...tint('#b3b1a8',rail([...way,...way.slice(0,-1).toReversed().map(([x,y,z])=>[x,y,-z])],profile),...both(s=>[pad(0.05,0.17,0.05,0.018,2.05*e,0.475,0.4*s)]))); dark.push(...tint('#151413',...both(s=>[pad(0.02,0.13,0.034,0.008,2.076*e,0.475,0.4*s)])));
    const y = e<0 ? 0.35 : 0.665, x = e<0 ? -1.965 : 1.985; dark.push(...big(tint('#cfccc0',box(0.008,0.105,0.5,x,y,0))),...tint('#1a1918',box(0.006,0.12,0.515,x-0.003*e,y,0)));
  }
  const F = -1.976; dark.push(...big(tint('#0c0c0b',box(0.02,0.172,1.4,F+0.004,0.684,0)))); for (let k=0;k<11;k++) chrome.push(...tint('#a3a198',box(0.012,0.0055,0.94,F-0.01,0.612+0.0145*k,0)));
  chrome.push(...tint('#bdbbb3',...[0.598,0.77].map(y=>box(0.022,0.011,1.42,F-0.008,y,0)),...both(s=>[box(0.022,0.18,0.011,F-0.008,0.684,0.705*s),box(0.018,0.17,0.009,F-0.008,0.684,0.472*s)]),pad(0.012,0.055,0.055,0.012,F-0.02,0.684,0)));
  for (const s of [-1,1]) {
    chrome.push(...tint('#c6c4bc',at(new THREE.TorusGeometry(0.086,0.0105,5,fine(20)),F-0.016,0.684,0.588*s,Math.PI/2),box(0.004,0.16,0.225,F-0.007,0.684,0.588*s))); lamp.push(at(new THREE.SphereGeometry(0.122,fine(20),5,0,2*Math.PI,0,0.76).translate(0,-0.088,0),F-0.014,0.684,0.588*s,0,0,Math.PI/2)); flat(lamp.at(-1),[0.684,0.588*s],0.085);
    // Under the lamps those for parking and turning, half white and half amber, and a small one on the wing.
    dark.push(...tint('#b4561c',pad(0.03,0.045,0.075,0.012,-1.972,0.557,0.635*s)),...tint('#c9c7bd',pad(0.03,0.045,0.075,0.012,-1.977,0.557,0.56*s)),...tint('#a8501a',pad(0.04,0.024,0.014,0.006,-1.8,0.71,(bodyAt(-1.8,0.71,1)[2]+0.003)*s)));
    // At the back amber on top, red under it, and a reflector.
    const g = pad(0.035,0.115,0.1,0.011,1.976,0.7,0.665*s); flat(g,[0.7,0.665*s],0.058); red.push(g); dark.push(...tint('#b5611d',pad(0.035,0.068,0.1,0.011,1.972,0.793,0.665*s)),...tint('#6a120c',drum(0.021,0.006,0,0,0,10).rotateY(Math.PI/2).translate(1.984,0.612,0.665*s))); chrome.push(...tint('#b9b7af',box(0.018,0.236,0.116,1.968,0.712,0.665*s),box(0.03,0.022,0.06,1.985,0.742,0.13*s)));
  }
  chrome.push(...tint('#b9b7af',drum(0.013,0.02,0,0,0,10).rotateY(Math.PI/2).translate(1.985,0.8,0)));
}
// The picture of a lamp lies on it as one sees it from ahead, `r` metres to its edge.
function flat(g,[y,z],r) { const p = g.attributes.position, uv = g.attributes.uv; for (let i=0;i<p.count;i++) uv.setXY(i,0.5+(p.getZ(i)-z)/(2*r),0.5+(p.getY(i)-y)/(2*r)); }

function wheels(tyre,chrome,dark,steer) {
  const { r } = WHEEL, lathe = (points,n) => new THREE.LatheGeometry(points.map(([a,b])=>new THREE.Vector2(a,b)),fine(n));
  for (const [i,x] of AXLES.entries()) for (const s of [-1,1]) {
    const put = g => g.rotateX(s*Math.PI/2).rotateY(i ? 0 : steer).translate(x,r,TRACK[i]*s);
    tyre.push(put(lathe([[0.18,-0.074],[0.235,-0.08],[0.276,-0.072],[r-0.002,-0.05],[r,0],[r-0.002,0.05],[0.276,0.072],[0.235,0.08],[0.186,0.07]],22)));
    chrome.push(...tint('#94928a',put(lathe([[0.19,0.066],[0.188,0.077],[0.178,0.075],[0.17,0.046],[0.155,0.036],[0.125,0.036],[0.105,0.05],[0.078,0.054]],20))),...tint('#c2c0b8',put(lathe([[0.08,0.046],[0.076,0.068],[0.05,0.08],[0,0.084]],12))));
    dark.push(...tint('#090908',...steps(12).slice(1).map(t=>put(new THREE.CircleGeometry(0.0125,5).rotateX(-Math.PI/2).translate(0.142*Math.cos(2*Math.PI*t),0.0375,0.142*Math.sin(2*Math.PI*t))))),...big(tint('#0a0909',put(new THREE.CylinderGeometry(0.17,0.17,0.08,fine(14)).translate(0,-0.012,0)))));
  }
}

// What is behind the glass, built when somebody first sits there: seats under a checked blanket, the dashboard, the wheel, the lining, and the lamp under the roof.
function furnish() {
  const room = new THREE.Group(); room.name = 'inside'; const soft = [], cloth = [], shiny = [], lit = [], vinyl = '#3a2a20', pale = '#a59b84', black = '#171412', wood = '#4a2f1c';
  // The lining of the roof, and the frames of the doors from within.
  soft.push(...tint(pale,smooth(sheet([-0.46,-0.36,-0.1,0.2,0.5,0.72,0.82],steps(8,-1,1),(x,s)=>{ const p = roofAt(x,s); return [p[0],p[1]-0.024,p[2]*0.985]; },{ inward:true }),0.8)));
  const shape = new THREE.Shape(OUTLINE.map(p=>new THREE.Vector2(...p))); shape.holes.push(rounded(FRONT,0.028),rounded(BACK,0.03)); for (const s of [-1,1]) { const g = onSlope(shape,-s,-0,0).applyMatrix4(new THREE.Matrix4().makeScale(1,1,-1)); const p = g.attributes.position; for (let i=0;i<p.count;i++) p.setZ(i,p.getZ(i)-s*0.032); g.computeVertexNormals(); soft.push(...tint(pale,g)); }
  soft.push(...tint('#221d19',box(2.1,0.02,1.42,0.17,0.275,0),pad(1.5,0.13,0.2,0.05,0.1,0.32,0)));
  for (const s of [-1,1]) {
    // The doors: a panel, a rail along the top, an arm rest, a winder and a handle.
    soft.push(...tint(vinyl,box(2.06,0.62,0.02,0.17,0.6,0.725*s),pad(2.06,0.05,0.045,0.02,0.17,0.925,0.717*s)),...tint('#5b4433',box(0.78,0.3,0.008,-0.25,0.63,0.711*s),box(0.66,0.3,0.008,0.62,0.63,0.711*s)),...tint(black,pad(0.3,0.045,0.055,0.02,-0.13,0.7,0.69*s),pad(0.24,0.045,0.055,0.02,0.62,0.7,0.69*s)));
    for (const x of [-0.42,0.42]) shiny.push(...tint('#aaa89f',drum(0.022,0.02,x,0.6,0.7*s,12),strut([x,0.6,0.688*s],[x-0.07,0.655,0.68*s],0.006,6),drum(0.011,0.035,x-0.07,0.655,0.665*s,10),pad(0.09,0.02,0.014,0.006,x+0.03,0.78,0.702*s)));
    // The front seats.
    const z = 0.36*s, seat = [pad(0.5,0.15,0.5,0.05,-0.13,0.365,z,0,0,-0.1),pad(0.13,0.56,0.48,0.05,0.1,0.68,z,0,0,-0.2)]; cloth.push(...seat); soft.push(...tint(black,box(0.44,0.09,0.4,-0.1,0.28,z),pad(0.05,0.5,0.45,0.02,0.173,0.67,z,0,0,-0.2)));
    // A visor over the windscreen.
    soft.push(...tint(pale,pad(0.15,0.014,0.4,0.006,-0.335,1.334,0.31*s,0,0,0.12)));
  }
  soft.push(...tint(vinyl,pad(0.5,0.2,1.3,0.06,0.76,0.41,0),pad(0.15,0.54,1.3,0.06,0.97,0.7,0,0,0,-0.3),box(0.26,0.02,1.42,1.12,0.925,0)));
  // The dashboard: a padded top that hangs over, wood along the front, a hood over the dials, a lid, a slot for a radio, and a small icon.
  const X = -0.79; soft.push(...tint(black,pad(0.3,0.06,1.42,0.028,X-0.02,0.925,0),pad(0.24,0.2,1.4,0.03,X-0.01,0.82,0),pad(0.16,0.1,0.4,0.03,X+0.05,0.95,DRIVER.z)),...tint(wood,box(0.006,0.075,0.86,X+0.113,0.845,-0.26)),...tint('#0d0c0b',box(0.012,0.055,0.19,X+0.114,0.775,0),pad(0.03,0.13,0.42,0.012,X+0.105,0.79,-0.44)));
  shiny.push(...tint('#aaa89f',box(0.006,0.006,1.36,X+0.115,0.887,0),box(0.008,0.02,0.05,X+0.124,0.835,-0.44),...[-0.075,0.075].map(z=>drum(0.012,0.02,0,0,0,12).rotateY(Math.PI/2).translate(X+0.126,0.775,z)),...[0,1,2].map(k=>box(0.01,0.02,0.032,X+0.12,0.725,-0.05+0.05*k))));
  soft.push(...tint('#b98a35',box(0.008,0.072,0.056,X+0.05,0.99,0.05,0,0,0.2)),...tint('#5d2a1c',box(0.004,0.054,0.04,X+0.0555,0.99,0.05,0,0,0.2)));
  const dials = new THREE.Mesh(new THREE.PlaneGeometry(0.34,0.08).rotateY(Math.PI/2).translate(X+0.132,0.952,DRIVER.z),new THREE.MeshStandardMaterial({ map:dialMap(),emissiveMap:dialMap(),emissive:'#ffd9a0',emissiveIntensity:0.55,roughness:0.4 })); room.add(dials);
  // The wheel: a thin rim, two spokes and a wide button, on a column with two levers.
  const spin = new THREE.Matrix4().makeBasis(V(rimAt(0,1,0)).sub(V(rimAt(0,0,0))).normalize(),V(rimAt(Math.PI/2,1,0)).sub(V(rimAt(0,0,0))).normalize(),V([Math.cos(RIM.tilt),Math.sin(RIM.tilt),0])).setPosition(...rimAt(0,0,0)), turned = g => g.applyMatrix4(spin);
  soft.push(...tint('#100e0d',turned(new THREE.TorusGeometry(RIM.r,0.0115,10,48)),turned(pad(0.085,0.085,0.04,0.035,0,0,-0.012)))); for (const a of [-0.16,Math.PI+0.16]) shiny.push(...tint('#8f8d85',strut(rimAt(a,0.3,-0.014),rimAt(a,0.97,0),0.0075,6)));
  shiny.push(...tint('#b9b7af',turned(new THREE.TorusGeometry(RIM.r*0.66,0.004,5,24,Math.PI-0.3).rotateZ(Math.PI+0.15)))); soft.push(...tint(black,strut(rimAt(0,0,-0.02),rimAt(0,0,-0.36),0.034,12)),...tint('#1f1b18',strut(rimAt(0,0,-0.07),rimAt(0.25,0.92,-0.075),0.0055,6),strut(rimAt(0,0,-0.07),rimAt(Math.PI-0.35,0.88,-0.075),0.0055,6)));
  // Between the seats, and what hangs from the mirror.
  soft.push(...tint(black,new THREE.CylinderGeometry(0.03,0.075,0.1,14).translate(-0.42,0.41,0),new THREE.SphereGeometry(0.024,14,10).translate(-0.36,0.665,0),pad(0.03,0.028,0.19,0.012,-0.02,0.43,0,Math.PI/2,0,0))); shiny.push(...tint('#aaa89f',strut([-0.42,0.42,0],[-0.362,0.65,0],0.007,8)));
  soft.push(...tint(black,pad(0.02,0.06,0.22,0.009,-0.45,1.295,0,0.12,0,0.12),strut([-0.44,1.3,0],[-0.405,1.352,0],0.006,6))); shiny.push(...tint('#d3d8da',box(0.003,0.05,0.205,-0.4385,1.294,0.0012,0.12,0,0.12)));
  soft.push(...tint('#1c1a18',strut([-0.44,1.275,0.02],[-0.44,1.2,0.02],0.0012,4))); for (let k=0;k<9;k++) { const a = 2*Math.PI*k/9; soft.push(...tint('#6d2f16',new THREE.SphereGeometry(0.0062,8,6).translate(-0.44+0.004*Math.sin(3*a),1.175+0.026*Math.cos(a),0.02+0.02*Math.sin(a)))); }
  const [dx,dy,dz] = DOME; soft.push(...tint('#d5d0c0',pad(0.09,0.018,0.13,0.008,dx,dy+0.012,dz))); lit.push(pad(0.066,0.014,0.1,0.006,dx,dy,dz));
  const mesh = (list,material) => { const m = part(room,list,material); m.castShadow = false; return m; };
  mesh(soft,new THREE.MeshStandardMaterial({ vertexColors:true,roughness:0.82 })); mesh(shiny,new THREE.MeshStandardMaterial({ vertexColors:true,roughness:0.32,metalness:0.75 })); mesh(cloth.map(g=>wrap(g)),new THREE.MeshStandardMaterial({ map:checkMap(),roughness:1 })); mesh(lit,new THREE.MeshStandardMaterial({ color:'#fff3da',emissive:'#ffd08a',emissiveIntensity:0.9 }));
  const lamp = new THREE.Object3D(); lamp.name = 'dome'; lamp.position.set(dx,dy-0.17,dz); room.add(lamp); return room;
}
// The pattern runs over a seat in metres: along it, up its back and across.
function wrap(g) { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; for (let i=0;i<p.count;i++) uv.setXY(i,Math.abs(n.getZ(i))>0.75 ? p.getX(i)*3 : p.getZ(i)*3,(Math.abs(n.getX(i))>0.7 ? p.getY(i) : p.getX(i))*3); return g; }
const checkMap = () => once('check',()=>{ const map = makeTex(256,256,(c,w)=>{ c.fillStyle = '#6b4128'; c.fillRect(0,0,w,w); const bands = [[0.05,0.2,'rgba(44,24,18,.6)'],[0.32,0.05,'rgba(214,176,112,.55)'],[0.45,0.2,'rgba(120,36,26,.55)'],[0.72,0.03,'rgba(224,196,140,.6)'],[0.8,0.12,'rgba(40,46,34,.55)']]; for (const [a,b,v] of bands) { c.fillStyle = v; c.fillRect(a*w,0,b*w,w); c.fillRect(0,a*w,w,b*w); } for (let i=0;i<w;i+=2) { c.fillStyle = i%4 ? 'rgba(0,0,0,.13)' : 'rgba(255,235,200,.07)'; c.fillRect(0,i,w,1); c.fillRect(i,0,1,w); } }); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 4; return map; });
// One wide dial for the speed, with a scale that is almost flat, and two small ones beside it.
const dialMap = () => once('dials',()=>makeTex(512,120,(c,w,h)=>{
  c.fillStyle = '#0a0a09'; c.fillRect(0,0,w,h); c.strokeStyle = '#8d8676'; c.lineWidth = 3; c.strokeRect(8,8,w-16,h-16); c.fillStyle = '#e6dcc0'; c.textAlign = 'center'; c.font = '700 17px Arial,sans-serif'; c.lineCap = 'round';
  const X = k => 60+k*250, Y = k => 58-22*Math.sin(Math.PI*k); for (let k=0;k<=16;k++) { const t = k/16; c.strokeStyle = '#e6dcc0'; c.lineWidth = k%2 ? 1.5 : 3; c.beginPath(); c.moveTo(X(t),Y(t)); c.lineTo(X(t),Y(t)+(k%2 ? 7 : 12)); c.stroke(); if (k%4===0) c.fillText(String(k*10),X(t),Y(t)+31); }
  c.strokeStyle = '#d8502c'; c.lineWidth = 3; c.beginPath(); c.moveTo(185,h+10); c.lineTo(X(0)+6,Y(0)+4); c.stroke(); c.fillStyle = '#17150f'; c.fillRect(150,88,70,17); c.fillStyle = '#e6dcc0'; c.font = '700 14px Arial,sans-serif'; c.fillText('78 416',185,102);
  for (const x of [375,452]) { c.strokeStyle = '#e6dcc0'; c.lineWidth = 2; for (let k=0;k<=4;k++) { const a = Math.PI*(1.15+0.7*k/4); c.beginPath(); c.moveTo(x+30*Math.cos(a),72+30*Math.sin(a)); c.lineTo(x+22*Math.cos(a),72+22*Math.sin(a)); c.stroke(); } c.strokeStyle = '#d8502c'; const a = Math.PI*(x<400 ? 1.27 : 1.2); c.beginPath(); c.moveTo(x,74); c.lineTo(x+26*Math.cos(a),74+26*Math.sin(a)); c.stroke(); }
}));
