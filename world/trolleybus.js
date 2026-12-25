// Trolleybus 7, outside and inside: a rounded shell with holes for its windows, doors and wheels, and a cabin one sees through the glass. `street.js` moves it.
// Metres from its middle: it drives towards its own +x, y is up, and its doors are at +z.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { surface } from './stock.js';
import { board, font } from './board.js';
import { flow } from './light.js';
import { makeTex } from './world-kit.js';

// What the car in street.js is put together from as well.
export const at = (g,x,y,z,ry = 0,rx = 0,rz = 0) => g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z);
export const box = (w,h,d,x,y,z,...turn) => at(new THREE.BoxGeometry(w,h,d),x,y,z,...turn);
export const drum = (r,w,x,y,z,n = 28) => at(new THREE.CylinderGeometry(r,r,w,n),x,y,z,0,Math.PI/2);
export function part(group,list,material,shadow = true) {
  const mesh = new THREE.Mesh(joined(list),material);
  mesh.castShadow = shadow; mesh.receiveShadow = true; group.add(mesh); return mesh;
}
const joined = list => mergeGeometries(list.map(g=>g.index ? g.toNonIndexed() : g));
// Several shapes in one colour, so that parts of many colours are drawn together.
const tint = (colour,...list) => list.map(shape=>{
  const g = shape.index ? shape.toNonIndexed() : shape, { r,g:green,b } = new THREE.Color(colour), n = g.attributes.position.count;
  const tones = new Float32Array(3*n); for (let i=0;i<3*n;i+=3) { tones[i] = r; tones[i+1] = green; tones[i+2] = b; } return g.setAttribute('color',new THREE.BufferAttribute(tones,3));
});
const rod = (a,b,r = 0.016,thin = r,n = 8) => {
  const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from);
  return new THREE.CylinderGeometry(thin,r,way.length(),n).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),way.clone().normalize())).translate(...from.addScaledVector(way,0.5).toArray());
};
const pipe = (points,r,long = 24,around = 6,closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed),long,r,around,closed);
// A rectangle with round corners, a frame of that shape, and a cushion of it, `d` thick. All stand upright and look along z.
function oval(w,h,r,Kind = THREE.Shape) {
  const path = new Kind(), a = w/2-r, b = h/2-r; [[a,-b],[a,b],[-a,b],[-a,-b]].forEach(([x,y],i)=>path.absarc(x,y,r,(i-1)*Math.PI/2,i*Math.PI/2)); path.closePath(); return path;
}
function hoop(w,h,r,wide,d) { const shape = oval(w+2*wide,h+2*wide,r+wide); shape.holes.push(oval(w,h,r,THREE.Path)); return new THREE.ExtrudeGeometry(shape,{ depth:d,bevelEnabled:false,curveSegments:4 }).translate(0,0,-d/2); }
const cushion = (w,h,d,r = 0.03,e = 0.012) => toCreasedNormals(new THREE.ExtrudeGeometry(oval(w-2*e,h-2*e,Math.max(0.002,r-e)),{ depth:d-2*e,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:3 }).translate(0,0,e-d/2),0.7);
// Seventeen benches have the same few cushions, so each is shaped once.
const slabs = {}, slab = (...size) => new THREE.BufferGeometry().copy(slabs[size] ??= cushion(...size));

// Where the doors are along it, 1.2 metres wide, and the windows of both sides, [middle, width].
export const DOORS = [4.75,0.35,-4.85];
const PANES = [[-3.3,1.2],[-1.9,1.2],[-0.98,0.5],[1.9,1.2],[3.25,1.2]], ACROSS = Array.from({ length:7 },(_,k)=>[-4.62+1.5*k,1.34]), WINDOW = { y:2.02,h:1.02,r:0.08 };
const WHEELS = [3.3,-2.7], TYRE = 0.5, SCREEN = { y:1.97,w:2.2,h:1.06 }, REAR = { y:2.06,w:1.64,h:0.7 };
// Where a passenger sits, and the lamps in the ceiling.
export const SEAT = { x:-1.02,y:0.9,z:-0.92 }, LAMPS = [-4.2,-1.8,0.6,3];

// Both ends are bent and have round corners. `x` is how far an end reaches at a height.
const HALF = 1.25, EAVES = 2.82;
const FRONT = { way:1,r:0.38,bow:0.1,x:y=>5.88-(y<1.35 ? 0.05*(1.35-y)**2 : 0.13*(Math.min(y,EAVES)-1.35)**1.3) }, BACK = { way:-1,r:0.26,bow:0.04,x:y=>5.86-0.06*Math.max(0,Math.min(y,EAVES)-1.3)**1.5 };
// A point of an end, `t` from -1 at one side to 1 at the other, `d` metres under its skin.
function edge({ way,r:round,bow,x },t,y,d = 0) {
  const w = HALF-d, r = Math.min(w,Math.max(0.02,round-d)), a = Math.abs(t), turn = Math.max(0,a-0.6)*Math.PI/0.8, z = a<0.6 ? (w-r)*a/0.6 : w-r+r*Math.sin(turn);
  return [way*(x(y)-d-bow*(z/HALF)**2-r*(1-Math.cos(turn))),y,Math.sign(t)*z];
}
const across = ({ r },z) => { const flat = HALF-r, a = Math.abs(z); return Math.sign(z)*(a<flat ? 0.6*a/flat : 0.6+0.8*Math.asin((a-flat)/r)/Math.PI); };
const on = (end,z,y,out = 0) => edge(end,across(end,z),y,-out);
function grid(points,wide,high,uv) {
  const index = [], g = new THREE.BufferGeometry(); for (let j=0;j<high-1;j++) for (let i=0;i<wide-1;i++) { const a = j*wide+i, c = a+wide; index.push(a,a+1,c,a+1,c+1,c); }
  g.setIndex(index).setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3)).setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2)); g.computeVertexNormals(); return g;
}
// A piece of an end's skin, `w` wide and `h` high around z = 0 and `y`, for what lies on it.
function patch(end,y,w,h,out,wide = 13,high = 5) {
  const points = [], uv = []; for (let j=0;j<high;j++) for (let i=0;i<wide;i++) { const u = i/(wide-1), v = j/(high-1); points.push(on(end,end.way*w*(0.5-u),y+h*(v-0.5),out)); uv.push([u,v]); }
  return grid(points,wide,high,uv);
}
// What runs across an end: a bumper, a strip. `profile` is [out, y] all round it, and at both corners it goes back into the skin.
function band(end,profile,reach = 0.97) {
  const points = [], uv = [], n = 25, loop = [...profile,profile[0]]; for (const [out,y] of loop) for (let i=0;i<n;i++) { const t = reach*(1-2*i/(n-1)); points.push(edge(end,end.way*t,y,-out*Math.min(1,(reach-Math.abs(t))*14)+0.004)); uv.push([i/n,y]); }
  return grid(points,n,loop.length,uv);
}
const around = (end,{ y,w,h },r = 0.08) => oval(w,h,r).getSpacedPoints(72).slice(0,-1).map(p=>on(end,p.x,y+p.y,-0.03));
// The skin from the sills to the middle of the roof, `d` metres inside the paint. The one that is `inner` looks into the cabin.
function shell(d = 0,inner = false) {
  const T = [0,0.2,0.4,0.6,0.667,0.733,0.8,0.867,0.933,1], ends = [...T.map(t=>[BACK,-t]),...[...T].reverse().map(t=>[FRONT,-t]),...T.slice(1).map(t=>[FRONT,t]),...[...T].reverse().map(t=>[BACK,t])];
  const rows = [[0.04,0.33],...[0.37,0.7,1.05,1.35,1.8,2.3,EAVES].map(y=>[0,y]),...[1,2,3,4,5].map(k=>[0.24*(1-Math.cos(k*Math.PI/10)),EAVES+0.24*Math.sin(k*Math.PI/10)]),[0.5,3.082],[0.85,3.098],[HALF-d-1e-4,3.104]];
  const n = ends.length, points = [], uv = []; for (const [under,y] of rows) for (const [end,t] of inner ? ends : [...ends].reverse()) { points.push(edge(end,t,y-(under ? d*Math.min(1,under/0.2) : 0),under+d)); uv.push([0,y]); }
  const g = grid(points,n,rows.length,uv), { normal } = g.attributes, a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let j=0;j<rows.length;j++) { a.fromBufferAttribute(normal,j*n).add(b.fromBufferAttribute(normal,j*n+n-1)).normalize(); for (const i of [j*n,j*n+n-1]) normal.setXYZ(i,...a); }
  return g;
}

// Whether there is a hole at a spot of the shell. The same holes let the daylight in: see `shade`.
const list = all => `vec4[${all.length}](${all.map(v=>`vec4(${v.map(n=>n.toFixed(3)).join()})`).join()})`, holes = windows => windows.map(([x,w])=>[x,WINDOW.y,w/2,WINDOW.h/2]);
const RIGHT = [...holes(PANES),...DOORS.map(x=>[x,1.5,0.6,1.05])], LEFT = holes(ACROSS);
const CUT = `float hole(vec2 p,vec4 r) { return length(max(abs(p-r.xy)-r.zw+0.08,0.0))-0.08; }
  bool cut(vec3 p) {
    if (p.y>2.6) return false;
    if (abs(p.z)<1.12) return p.x>5.2 ? hole(p.zy,vec4(0.0,${SCREEN.y},${SCREEN.w/2},${SCREEN.h/2}))<0.0 : p.x<-5.4 && hole(p.zy,vec4(0.0,${REAR.y},${REAR.w/2},${REAR.h/2}))<0.0;
    if (${WHEELS.map(x=>`length(p.xy-vec2(${x},${TYRE}))<0.6`).join(' || ')}) return true;
    if (p.z>0.0) { vec4 all[${RIGHT.length}] = ${list(RIGHT)}; for (int i=0;i<${RIGHT.length};i++) if (hole(p.xy,all[i])<0.0) return true; }
    else { vec4 all[${LEFT.length}] = ${list(LEFT)}; for (int i=0;i<${LEFT.length};i++) if (hole(p.xy,all[i])<0.0) return true; }
    return false;
  }`;
function shade() {
  const material = new THREE.MeshDepthMaterial(); material.customProgramCacheKey = () => 'trolleybus';
  material.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec3 vAt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vAt = transformed;');
    shader.fragmentShader = `varying vec3 vAt; ${CUT}\n`+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n if (cut(vAt)) discard;');
  };
  return material;
}
// Cream above, blue below, with a point under the windscreen. Then what thirty years of sun, salt and one brush at the depot have done to it.
const COAT = `
  vec2 face = vec2(vRest.x+1.2*vRest.z,vRest.y); float y = vRest.y, roof = smoothstep(2.86,2.98,y), nose = smoothstep(5.2,5.5,vRest.x), fine = 1.0-smoothstep(0.006,0.02,fwidth(face.x)+fwidth(y));
  float belt = 1.3-0.36*nose*smoothstep(0.62,0.06,abs(vRest.z)), blue = max(smoothstep(0.004,-0.004,y-belt),smoothstep(0.018,0.013,abs(y-belt-0.075))); blue = max(blue,smoothstep(0.028,0.022,abs(y-2.66)));
  paint = mix(paint,vec3(0.022,0.082,0.2),blue); paint *= 0.88+0.2*cloud(face*1.1); paint = mix(paint,vec3(dot(paint,vec3(0.35)))+0.02,0.2*smoothstep(0.45,0.75,cloud(face*0.8+4.0)));
  // The sheets overlap and are riveted.
  float sheet = abs(fract(vRest.x/1.45+0.5)-0.5)*1.45, flank = step(0.8,abs(vRestOut.z))*fine; paint *= 1.0-0.5*flank*smoothstep(0.008,0.003,sheet);
  float rivet = smoothstep(0.009,0.006,length(vec2(sheet-0.028,(fract(y/0.09)-0.5)*0.09))); paint *= 1.0+flank*rivet*(0.35*step(0.5,fract(y/0.09))-0.2);
  // Rain runs down from the windows and the gutter, and the wheels throw up mud behind them. A cloud is sixteen random numbers for every pixel, so each is only looked up where it shows.
  if (y>0.75 && roof<1.0) paint = mix(paint,vec3(0.13,0.115,0.09),0.32*smoothstep(0.5,0.78,cloud(vec2(face.x*15.0,y*0.7)))*smoothstep(0.75,1.5,y)*(1.0-roof));
  float mud = 0.0, rot = 0.0; if (y<1.55) {
    float splash = 0.4*cloud(face*4.0)-0.12; mud = smoothstep(1.2,0.4,y+0.5*cloud(face*1.7)); ${WHEELS.map(x=>`mud = max(mud,0.9*smoothstep(1.15,0.1,length((vRest.xy-vec2(${(x-0.75).toFixed(2)},0.42))*vec2(0.8,1.15))+splash));`).join(' ')}
    float arch = min(${WHEELS.map(x=>`abs(length(vRest.xy-vec2(${x},${TYRE}))-0.62)`).join()}), damp = max(smoothstep(0.62,0.36,y),max(0.8*smoothstep(0.14,0.0,arch),0.45*smoothstep(0.05,0.0,sheet)*step(0.8,abs(vRestOut.z))));
    if (y<1.35) rot = smoothstep(0.7,0.75,cloud(face*vec2(15.0,19.0)+3.0)+0.17*damp-0.05)*(1.0-smoothstep(1.2,1.35,y)); if (rot>0.0) paint = mix(paint,mix(vec3(0.15,0.058,0.022),vec3(0.06,0.028,0.016),cloud(face*42.0)),0.9*rot);
    if (mud>0.0) paint = mix(paint,vec3(0.1,0.082,0.06)*(0.8+0.5*cloud(face*8.0)),0.72*mud);
  }
  if (roof>0.0) paint = mix(paint,vec3(0.17,0.16,0.135),roof*(0.25+0.5*cloud(vRest.xz*1.9)));
  rough = mix(rough+0.25*cloud(face*2.3),0.92,max(max(mud,rot),0.6*roof));`;
// The light of the lamps in the ceiling as one sees it from the street. Whoever is inside has real ones (`shine` in ride.js).
const LIT = `float lit = 0.0; ${LAMPS.map(x=>`lit += 1.0/(1.0+1.5*dot(vRest-vec3(${x.toFixed(1)},2.7,0.0),vRest-vec3(${x.toFixed(1)},2.7,0.0)));`).join(' ')} glow = paint*vec3(1.0,0.74,0.44)*dusk*lit*mix(1.4,0.12,within);`;

// What is written on it and in it, all in one picture, [left, top, width, height] of its 1024. What stands in the first 256 rows is lit.
const SHEET = 1024, PRINT = { route:[0,0,608,128],dials:[0,128,640,128],number:[0,256,448,160],plate:[448,256,160,192],exit:[0,448,768,96],punch:[0,544,512,160],driver:[512,544,512,160],places:[0,704,640,128],year:[640,704,192,256],flag:[832,704,192,256] };
function prints() {
  return makeTex(SHEET,SHEET,c=>{
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const sign = (key,ground,ink,...lines) => { const [x,y,w,h] = PRINT[key]; if (ground) { c.fillStyle = ground; c.fillRect(x,y,w,h); c.strokeStyle = ink; c.lineWidth = 4; c.strokeRect(x+8,y+8,w-16,h-16); } c.fillStyle = ink; lines.forEach(([text,size,row,column = 0.5,most = 0.88])=>{ c.font = font(size); c.fillText(text,x+w*column,y+h*row,w*most); }); };
    sign('route','#e6dfc6','#1c1a17',['7',112,0.55,0.1,0.2],['CENTRU · ЦЕНТР',60,0.55,0.58,0.74]); sign('number',null,'#e9e3cf',['1287',150,0.55]); sign('plate','#e6dfc6','#1c1a17',['7',170,0.55]);
    sign('exit','#e9e4d4','#9c1f16',['IEȘIRE DE REZERVĂ · ЗАПАСНЫЙ ВЫХОД',36,0.53]); sign('punch','#e9e4d4','#23476b',['COMPOSTAȚI BILETUL',44,0.36],['КОМПОСТИРУЙТЕ БИЛЕТ',36,0.7]);
    sign('driver','#23476b','#e9e4d4',['NU VORBIȚI CU ȘOFERUL',40,0.36],['ÎN TIMPUL MERSULUI',34,0.7]); sign('places','#e9e4d4','#23476b',['LOCURI PENTRU COPII',42,0.34],['ȘI INVALIZI',42,0.7]);
    // The dials of the driver, a calendar, and the pennant that hangs over the windscreen.
    { const [x,y,w,h] = PRINT.dials; c.fillStyle = '#0d0e0d'; c.fillRect(x,y,w,h); for (let i=0;i<5;i++) { const mx = x+w*(i+0.5)/5, my = y+h/2, r = i===2 ? 58 : 46; c.strokeStyle = '#d9d2b0'; c.lineWidth = 4; c.beginPath(); c.arc(mx,my,r,0,7); c.stroke(); for (let k=0;k<11;k++) { const a = 2.3+k*0.47; c.beginPath(); c.moveTo(mx+r*0.72*Math.cos(a),my+r*0.72*Math.sin(a)); c.lineTo(mx+r*0.9*Math.cos(a),my+r*0.9*Math.sin(a)); c.stroke(); } const a = 2.6+i*0.8; c.strokeStyle = '#e2572c'; c.lineWidth = 6; c.beginPath(); c.moveTo(mx,my); c.lineTo(mx+r*0.75*Math.cos(a),my+r*0.75*Math.sin(a)); c.stroke(); } }
    { const [x,y,w,h] = PRINT.year; c.fillStyle = '#e9e4d4'; c.fillRect(x,y,w,h); c.fillStyle = '#3f7a78'; c.fillRect(x+10,y+10,w-20,h*0.5); c.fillStyle = '#d9b26a'; c.beginPath(); c.arc(x+w*0.6,y+h*0.32,34,0,7); c.fill(); c.fillStyle = '#2f5a3a'; c.fillRect(x+10,y+h*0.4,w-20,h*0.14); c.fillStyle = '#9c1f16'; c.font = font(44); c.fillText('1995',x+w/2,y+h*0.66); c.fillStyle = '#4a4640'; for (let j=0;j<4;j++) for (let i=0;i<7;i++) c.fillRect(x+22+i*22,y+h*0.76+j*14,12,6); }
    { const [x,y,w,h] = PRINT.flag; c.beginPath(); c.moveTo(x,y); c.lineTo(x+w,y); c.lineTo(x+w,y+h*0.6); c.lineTo(x+w/2,y+h); c.lineTo(x,y+h*0.6); c.closePath(); c.save(); c.clip(); ['#23407e','#e0b43a','#a82a22'].forEach((tone,i)=>{ c.fillStyle = tone; c.fillRect(x+i*w/3,y,w/3+1,h); }); c.restore(); }
  });
}
// One of them, `w` metres wide, turned as `box` is. A plane looks along +z.
function print(key,w,x,y,z,...turn) {
  const [left,top,wide,high] = PRINT[key], g = new THREE.PlaneGeometry(w,w*high/wide), { uv } = g.attributes;
  for (let i=0;i<4;i++) uv.setXY(i,(left+uv.getX(i)*wide)/SHEET,1-(top+(1-uv.getY(i))*high)/SHEET); return at(g,x,y,z,...turn);
}

// `open` moves the doors, 0 to 1. `drive` turns the wheels and lights what a driver would light: where it is along the road, how fast, and whether it slows down or moves off.
// `inside` is for a camera that rides along: then the driver, who is only good for a look through a dark windscreen, and that windscreen are out of its way.
export function trolleybus() {
  const bus = new THREE.Group(), live = { within:{ value:0 },brake:{ value:0 },blink:{ value:new THREE.Vector2() },rain:flow.rain }; bus.name = 'trolleybus';
  const paint = { rough:0.3,color:'#ddd3b2',hung:true }, trim = surface({ rough:0.72,hung:true,vertexColors:true,age:'paint *= 0.75+0.4*cloud(at*5.0); float dust = smoothstep(0.95,0.25,vRest.y); paint = mix(paint,vec3(0.1,0.085,0.065),0.6*dust); rough = mix(rough,0.95,dust);' });
  const chrome = surface({ rough:0.36,metal:0.85,color:'#b4b2aa',hung:true,age:'float dull = cloud(at*7.0); rough += 0.35*dull; paint *= 0.7+0.4*dull;' });
  // From inside one sees through it as through any window. In the rain drops stand on it.
  const PANE = clear => `float side = 1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))), grime = cloud(at*vec2(9.0,2.4)), low = smoothstep(${(WINDOW.y-0.15).toFixed(2)},${(WINDOW.y-0.52).toFixed(2)},vRest.y);
    vec2 cell = at*34.0, spot = fract(cell)-0.5; float seed = hash2(floor(cell)), drop; spot += 0.3*(vec2(hash2(floor(cell)+3.0),hash2(floor(cell)+9.0))-0.5); drop = step(seed,0.55*rain)*smoothstep(0.12+0.4*seed,0.06+0.35*seed,length(spot));
    paint = mix(paint,vec3(0.2,0.19,0.16),0.5*grime*low); // Each shows the street upside down: the sky below, the ground above.
    paint = mix(paint,mix(vec3(0.02),vec3(0.8,0.84,0.88),smoothstep(0.1,-0.22,spot.y)),drop); rough += 0.3*grime*low;
    diffuseColor.a = clamp(mix(mix(${clear},0.9,side*side*side),0.05+0.2*side*side,within)+0.3*grime*low+0.5*drop,0.0,1.0);`;
  const pane = (clear,more) => { const m = surface({ rough:0.05,metal:0.1,color:'#0f1618',hung:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,declare:'uniform float within, rain;',uniforms:live,age:PANE(clear.toFixed(2)),...more }); return m; };
  const glass = pane(0.42), dark = pane(0.86);

  // The skin, with ribs along its flanks between the wheels and the doors.
  const ribs = [[-1,-5.5,-3.36],[-1,-2.04,2.64],[-1,3.96,5.35],[1,-4.2,-3.36],[1,-2.04,-0.3],[1,1,2.64],[1,3.96,4.1]].flatMap(([s,a,b])=>[0.66,0.76,0.86,0.96,1.06,1.16].map(y=>at(new THREE.CylinderGeometry(0.02,0.02,b-a,6,1),(a+b)/2,y,s*HALF,0,0,Math.PI/2)));
  const skin = part(bus,[shell(),...ribs],surface({ ...paint,declare:CUT,age:'if (cut(vRest)) discard;'+COAT })); skin.customDepthMaterial = shade();
  const panes = [], black = [], grey = [], bright = [], shine = [];
  for (const [windows,s] of [[ACROSS,-1],[PANES,1]]) for (const [x,w] of windows) {
    const { y,h,r } = WINDOW, put = g => g.translate(x,y,s*(HALF-0.03)); panes.push(at(new THREE.ShapeGeometry(oval(w,h,r),4),x,y,s*(HALF-0.012),s<0 ? Math.PI : 0));
    // Rubber all round, and an upper part one can slide open.
    black.push(put(hoop(w-0.03,h-0.03,r,0.045,0.085))); bright.push(put(hoop(w-0.075,h-0.075,r-0.02,0.024,0.05)),put(box(w-0.06,0.03,0.035,0,0.17,0))); if (w>1) bright.push(put(box(0.03,0.32,0.035,0.04,0.33,0)),put(box(0.05,0.016,0.05,0.12,0.24,0)));
  }
  for (const x of DOORS) { black.push(...[-1,1].map(s=>box(0.04,2.1,0.09,x+0.605*s,1.5,HALF-0.03)),box(1.24,0.05,0.09,x,2.56,HALF-0.03),box(1.24,0.05,0.12,x,0.45,HALF-0.03)); grey.push(box(1.4,0.02,0.07,x,2.76,HALF+0.02)); }
  const screen = [patch(FRONT,SCREEN.y,SCREEN.w,SCREEN.h,-0.02)]; panes.push(patch(BACK,REAR.y,REAR.w,REAR.h,-0.02)); black.push(pipe(around(FRONT,SCREEN),0.045,120,8,true),pipe(around(BACK,REAR),0.045,96,8,true),pipe([-0.5,0,0.5].map(v=>on(FRONT,0,SCREEN.y+v*SCREEN.h,-0.01)),0.028,8,6));
  // Bumpers, strips along the belt and a gutter under the roof.
  for (const end of [FRONT,BACK]) { grey.push(band(end,[[0.09,0.62],[0.09,0.42],[0,0.4],[0,0.64]])); bright.push(band(end,[[0.1,0.545],[0.1,0.505],[0.085,0.505],[0.085,0.545]],0.9)); }
  // The strips along the sides are flat: the upper edge of a box is thinner than a pixel and glitters as a dashed line.
  bright.push(band(FRONT,[[0.016,1.415],[0.016,1.385],[0,1.38],[0,1.42]])); for (const [s,a,b] of [[-1,-5.5,5.35],[1,-4.2,-0.3],[1,1,4.1]]) bright.push(at(new THREE.PlaneGeometry(b-a,0.026),(a+b)/2,1.322,s*(HALF+0.008),s<0 ? Math.PI : 0)); for (const s of [-1,1]) grey.push(box(10.7,0.03,0.035,-0.05,EAVES,s*(HALF+0.008)));
  // The arches, dark all the way in, with a lip outside and a flap of rubber behind each wheel.
  const bow = new THREE.Shape(); bow.absarc(0,0,0.635,-0.2,Math.PI+0.2); bow.absarc(0,0,0.592,Math.PI+0.2,-0.2,true); bow.closePath();
  for (const x of WHEELS) for (const s of [-1,1]) black.push(at(new THREE.ExtrudeGeometry(bow,{ depth:0.6,bevelEnabled:false,curveSegments:20 }),x,TYRE,s*(HALF-0.29)-0.3),new THREE.CircleGeometry(0.62,24).rotateY(s<0 ? Math.PI : 0).translate(x,TYRE,0.69*s),box(0.02,0.3,0.36,x-0.66,0.33,s));
  black.push(box(11.3,0.5,1.36,0,0.57,0)); for (const x of WHEELS) black.push(drum(0.09,2,x,TYRE,0,12),drum(0.2,0.34,x,TYRE,0.1,16));

  // Lamps. Which kind each is stands in `uv`: 0 lights the road, 1 is red behind, 2 and 3 blink on its left and right, 4 only shows where it is.
  const lamps = [], lamp = (kind,colour,g) => { const [one] = tint(colour,g), { uv } = one.attributes; for (let i=0;i<uv.count;i++) uv.setXY(i,kind,0); lamps.push(one); }, face = (r,[x,y,z],way) => at(new THREE.SphereGeometry(r,20,6,0,2*Math.PI,0,Math.PI/2).scale(1,0.4,1),x,y,z,0,0,-way*Math.PI/2);
  for (const s of [-1,1]) {
    const [px,py,pz] = on(FRONT,0.71*s,0.9,0.012); grey.push(at(slab(0.56,0.3,0.05,0.1),px,py,pz,Math.PI/2-0.14*s));
    for (const z of [0.58,0.84]) { const p = on(FRONT,z*s,0.9,0.035); lamp(0,'#d8dcd4',face(0.098,p,1)); shine.push(at(new THREE.TorusGeometry(0.103,0.015,8,28),...p,Math.PI/2)); }
    lamp(s<0 ? 2 : 3,'#b8611a',at(slab(0.1,0.16,0.05,0.03),...on(FRONT,1.12*s,0.9,0.01),Math.PI/2-0.75*s)); lamp(4,'#c9b46a',face(0.035,on(FRONT,0.95*s,2.9,-0.02),1)); lamp(4,'#b8611a',box(0.09,0.04,0.02,1.4,1.25,s*(HALF+0.012)));
    // Behind: brake, blinker and a reflector on a plate of their own.
    grey.push(at(slab(0.2,0.56,0.03,0.04),...on(BACK,1.0*s,0.95,0.005),-Math.PI/2+0.15*s)); lamp(1,'#7a140d',face(0.075,on(BACK,1.0*s,0.8,0.02),-1)); lamp(s<0 ? 2 : 3,'#b8611a',face(0.075,on(BACK,1.0*s,0.98,0.02),-1)); lamp(1,'#8a1a12',box(0.02,0.07,0.12,...on(BACK,1.0*s,1.13,0.022))); lamp(4,'#7a140d',face(0.03,on(BACK,0.9*s,2.92,-0.03),-1));
    // A long arm with a mirror on each corner.
    black.push(pipe([[5.42,2.42,1.24*s],[5.66,2.46,1.36*s],[5.78,2.36,1.45*s],[5.78,2.02,1.45*s]],0.012,16),at(slab(0.15,0.31,0.045,0.04),5.79,2.18,1.45*s,Math.PI/2-0.12*s)); shine.push(at(slab(0.125,0.28,0.01,0.03,0.003),5.763,2.18,1.45*s,-Math.PI/2-0.12*s));
  }
  // On its nose a pair of wings that belong to no factory in particular, and two hooks to tow it by.
  const [nx,ny] = on(FRONT,0,1.17,0.012); shine.push(at(new THREE.TorusGeometry(0.075,0.014,8,28),nx,ny,0,Math.PI/2)); for (const s of [-1,1]) for (const k of [0,1,2]) shine.push(box(0.012,0.014,0.26-0.06*k,nx-0.004,ny+0.03-0.03*k,s*(0.21-0.03*k))); for (const s of [-0.5,0.5]) black.push(at(new THREE.TorusGeometry(0.04,0.014,6,14),...on(FRONT,s,0.36,0.02)));
  // A ladder to the roof behind, and the ropes of the poles, each on its drum.
  for (const z of [-1.04,-0.74]) grey.push(pipe([[-5.95,0.75,z],[-5.95,2.6,z],[-5.86,3.05,z],[-5.4,3.2,z]],0.014,24)); for (let k=0;k<8;k++) grey.push(rod([-5.95,0.85+0.25*k,-1.04],[-5.95,0.85+0.25*k,-0.74],0.012));
  for (const s of [-0.32,0.32]) { grey.push(at(new THREE.CylinderGeometry(0.075,0.075,0.09,20),-5.92,1.42,s,0,0,Math.PI/2)); black.push(rod([-5.99,1.5,s],[-6.3,5.33,s*0.94],0.007,0.007,5)); }

  // The roof: planks to walk on, boxes with resistors behind slits, coils against the crackle on everybody's radio, two hatches, and the poles on their springs.
  for (const s of [-0.98,0.98]) grey.push(box(7.4,0.025,0.2,-1.3,3.1,s*0.74)); for (const x of [-3.5,3.7]) grey.push(at(slab(0.8,0.7,0.08,0.06),x,3.13,0,0,-Math.PI/2));
  grey.push(at(slab(2.5,1.2,0.28,0.08,0.03),1,3.24,0,0,-Math.PI/2),at(slab(0.8,1,0.24,0.06,0.03),-0.85,3.22,0,0,-Math.PI/2)); for (let k=0;k<14;k++) for (const s of [-1,1]) black.push(box(0.1,0.13,0.012,-0.05+0.16*k,3.24,0.6*s));
  for (const s of [-0.32,0.32]) { grey.push(at(new THREE.CylinderGeometry(0.1,0.1,0.42,16),2.75,3.25,s,0,0,Math.PI/2)); for (const k of [-0.15,-0.05,0.05,0.15]) black.push(at(new THREE.TorusGeometry(0.1,0.012,5,16),2.75+k,3.25,s,Math.PI/2)); }
  for (const s of [-0.3,0.3]) {
    // Each pole bends a little under its own weight. The last piece insulates the shoe on the wire.
    const p = t => [-1.35-5.35*t,3.46+2.04*t-0.1*Math.sin(Math.PI*t),s]; grey.push(rod(p(0),p(0.33),0.034,0.029),rod(p(0.33),p(0.66),0.029,0.024),rod(p(0.66),p(0.95),0.024,0.02)); black.push(rod(p(0.95),p(1),0.026,0.022),box(0.17,0.05,0.045,-6.7,5.515,s));
    grey.push(drum(0.09,0.16,-1.35,3.46,s,16),at(new THREE.CylinderGeometry(0.11,0.15,0.16,16),-1.35,3.38,s),rod([-1.35,3.52,s],[-0.62,3.52,s],0.018)); black.push(pipe(Array.from({ length:49 },(_,i)=>[-1.28+0.6*i/48,3.52+0.035*Math.cos(i*0.9),s+0.035*Math.sin(i*0.9)]),0.007,96,4));
  }

  part(bus,panes,glass,false).renderOrder = 1; const front = part(bus,screen,dark,false);
  part(bus,[...tint('#121110',...black),...tint('#7d7c74',...grey)],trim); part(bus,bright,chrome,false); part(bus,shine,new THREE.MeshStandardMaterial({ color:'#d6d5d0',roughness:0.24,metalness:1 }),false);
  part(bus,lamps,surface({ rough:0.14,hung:true,vertexColors:true,declare:'uniform float brake; uniform vec2 blink;',uniforms:live,
    age:'float kind = floor(vFace.x+0.5); paint *= kind<0.5 ? 0.3+0.7*abs(fract(vRest.z*42.0)-0.5)*2.0 : 0.75+0.25*step(0.5,fract(vRest.y*60.0)); glow = kind<0.5 ? vec3(1.0,0.86,0.62)*3.4*dusk : kind<1.5 ? vec3(1.0,0.02,0.008)*(0.5*dusk+0.6*brake) : kind<3.5 ? vec3(1.0,0.27,0.01)*1.1*(kind<2.5 ? blink.x : blink.y) : paint*1.4*dusk;' }),false);

  // What is written on it: where it goes, lit from behind, and the number it has at the depot.
  board({ scene:bus,stock:{ base:new THREE.Matrix4() } },[0,0,0],[1.7,0.24],(c,w,h)=>{ c.fillStyle = '#e6dfc6'; c.fillRect(0,0,w,h); c.fillStyle = '#1c1a17'; c.font = font(h*0.86); c.textBaseline = 'middle'; c.fillText('7',w*0.05,h*0.55); c.font = font(h*0.58); c.fillText('CENTRU · ЦЕНТР',w*0.22,h*0.55,w*0.75); },{ lit:0.8,shape:() => patch(FRONT,2.695,1.7,0.24,0.012) });
  const ink = surface({ rough:0.5,hung:true,declare:'uniform sampler2D drawn;',uniforms:{ drawn:{ value:prints() } },age:'vec4 mark = texture2D(drawn,vFace); if (mark.a<0.5) discard; paint = mark.rgb*(0.75+0.35*cloud(at*6.0)); glow = paint*dusk*(vFace.y>0.75 ? 0.8 : 0.0);' });
  const [bx,by] = on(BACK,0,0.98,0.006), [fx,fy] = on(FRONT,0,0.8,0.006);
  part(bus,[print('number',0.3,fx,fy,0,Math.PI/2),print('number',0.3,bx,by,0.1,-Math.PI/2),print('number',0.3,-1.2,0.5,HALF+0.004),print('number',0.3,0.3,0.5,-HALF-0.004,Math.PI),print('route',0.8,3.25,2.4,HALF-0.03),print('plate',0.2,-5.79,2.24,-0.55,-Math.PI/2)],ink,false);

  // Every door has two leaves, and each turns inwards on its own side. A leaf lies along +x from its hinge.
  const pose = new THREE.Matrix4(), many = (g,material,n,shadow = true) => { const mesh = new THREE.InstancedMesh(g,material,n); mesh.frustumCulled = false; mesh.castShadow = shadow; mesh.receiveShadow = true; bus.add(mesh); return mesh; };
  const leaves = [[joined([slab(0.55,0.78,0.032,0.03,0.006).translate(0.305,0.88,0),hoop(0.45,1.14,0.05,0.05,0.032).translate(0.305,1.9,0)]),surface({ ...paint,age:COAT })],[new THREE.ShapeGeometry(oval(0.45,1.14,0.05),4).translate(0.305,1.9,0),glass],
    [joined([...tint('#121110',box(0.035,2.08,0.04,0.585,1.5,0),hoop(0.43,1.12,0.05,0.02,0.038).translate(0.305,1.9,0)),...tint('#6c6b65',box(0.45,0.03,0.036,0.305,1.74,0),box(0.42,0.24,0.036,0.305,0.66,0),rod([0.03,0.47,0],[0.03,2.53,0],0.02))]),trim]].map(([g,material],i)=>Object.assign(many(g,material,2*DOORS.length,i!==1),{ name:'leaves',renderOrder:+(i===1) }));
  let wide = -1;
  function open(k) {
    if (k===wide) return; wide = k;
    DOORS.forEach((x,i)=>[-1,1].forEach((s,j)=>{ const a = 1.45*k; pose.makeRotationY(s<0 ? a : Math.PI-a).setPosition(x+0.6*s,0,HALF-0.03); for (const mesh of leaves) mesh.setMatrixAt(2*i+j,pose); })); for (const mesh of leaves) mesh.instanceMatrix.needsUpdate = true;
  }

  // A wheel looks along +z: a tyre with a tread, and a rim of pressed steel with its nuts, its holes and its hub.
  const turned = (points,n) => new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),n).rotateX(Math.PI/2), circle = (n,r,put) => Array.from({ length:n },(_,k)=>put(r*Math.cos(k*2*Math.PI/n),r*Math.sin(k*2*Math.PI/n)));
  const tyres = many(turned([[0.29,-0.13],[0.4,-0.15],[0.47,-0.14],[0.495,-0.11],[0.5,-0.05],[0.49,-0.045],[0.49,-0.03],[0.5,-0.025],[0.5,0.025],[0.49,0.03],[0.49,0.045],[0.5,0.05],[0.495,0.11],[0.47,0.14],[0.4,0.15],[0.31,0.135],[0.29,0.12]],40),surface({ rough:0.94,color:'#1d1c1b',age:'paint *= 0.7+0.5*cloud(vFace*vec2(40.0,9.0)); paint = mix(paint,vec3(0.12,0.1,0.075),0.45*cloud(vFace*vec2(12.0,3.0)+5.0));' }),4);
  const rims = many(joined([...tint('#a9a594',turned([[0.3,0.13],[0.285,0.135],[0.275,0.1],[0.25,0.04],[0.2,0.02],[0.15,0.07],[0.12,0.09],[0,0.09]],36)),...tint('#8f8c80',turned([[0.095,0.08],[0.09,0.17],[0.06,0.19],[0,0.195]],20),...circle(10,0.142,(x,y)=>at(new THREE.CylinderGeometry(0.014,0.016,0.04,6),x,y,0.1,0,Math.PI/2))),...tint('#0b0a0a',...circle(5,0.215,(x,y)=>new THREE.CircleGeometry(0.03,12).translate(x,y,0.036)))]),surface({ rough:0.55,metal:0.25,vertexColors:true,age:'paint *= 0.75+0.35*cloud(vFace*vec2(20.0,5.0)); paint = mix(paint,vec3(0.13,0.07,0.035),0.55*smoothstep(0.5,0.75,cloud(vFace*vec2(14.0,6.0)+2.0)));' }),4,false);
  // Two wipers, which only go in the rain.
  const [wx,wy] = on(FRONT,0,1.48,0.035), wipers = many(joined(tint('#0d0c0c',rod([0,0,0],[0.01,0,0.42],0.009),box(0.014,0.02,0.72,0.0,0,0.5),drum(0.022,0.04,0,0,0,10))),trim,2,false), swing = new THREE.Matrix4(), side = new THREE.Matrix4().makeRotationY(Math.PI);

  const { room,straps } = cabin(live,ink); bus.add(room); const driver = drives(); bus.add(driver);
  function drive(seconds,x,speed,{ slows,leaves:off }) {
    for (let i=0;i<4;i++) { pose.makeRotationZ(x/TYRE%(2*Math.PI)); if (i%2) pose.multiply(side); pose.setPosition(WHEELS[i>>1],TYRE,(i%2 ? -1 : 1)*(HALF-0.19)); tyres.setMatrixAt(i,pose); rims.setMatrixAt(i,pose); } tyres.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = true;
    const on = +(seconds*1.4%1<0.5); live.brake.value = +slows; live.blink.value.set(off ? on : 0,slows && speed ? on : 0);
    const rains = flow.rain.value>0.05, beat = rains ? 0.5-0.5*Math.cos(seconds*2.6) : 0; for (let i=0;i<2;i++) { swing.makeRotationX(-0.06-1.5*beat); pose.makeRotationZ(0.1).multiply(swing).setPosition(wx-0.045+0.04*i,wy,i ? 0.12 : -0.98); wipers.setMatrixAt(i,pose); } wipers.instanceMatrix.needsUpdate = true;
    if (live.within.value) straps(seconds,speed);
  }
  open(0); drive(0,0,0,{}); straps(0,0);
  return { bus,open,drive,inside(on) { live.within.value = +on; front.visible = driver.visible = !on; } };
}

// Somebody in a cap and a dark jacket. One only ever sees them through a windscreen that is nearly black.
function drives() {
  const who = new THREE.Group(), lap = 1.41, z = -0.58; who.name = 'driver'; const ball = (r,x,y,at,...size) => new THREE.SphereGeometry(r,14,10).scale(...size).translate(x,y,at);
  part(who,[...tint('#23272d',ball(0.2,4.46,lap+0.3,z,0.75,1.6,1.15),...[-1,1].flatMap(s=>[rod([4.47,lap+0.45,z+0.2*s],[4.68,lap+0.18,z+0.27*s],0.06,0.05),rod([4.68,lap+0.18,z+0.27*s],[4.95,lap+0.27,z+0.2*s],0.05,0.04)])),...tint('#8a6552',ball(0.1,4.52,lap+0.78,z,1,1.25,0.85),rod([4.48,lap+0.55,z],[4.5,lap+0.72,z],0.055),...[-1,1].map(s=>ball(0.05,4.98,lap+0.28,z+0.2*s,1,0.8,0.8))),...tint('#1a1c1f',ball(0.112,4.51,lap+0.86,z,1.05,0.7,0.95),at(slab(0.14,0.14,0.02,0.05,0.004),4.62,lap+0.855,z,0,-Math.PI/2))],new THREE.MeshStandardMaterial({ vertexColors:true,roughness:0.9 }),false);
  return who;
}

// The cabin: grey-green panels under the windows, rubber on the floor, seats of brown leatherette, rails with straps, and the driver's place behind its curtain.
function cabin(live,ink) {
  const room = new THREE.Group(), more = { hung:true,uniforms:{ within:live.within },declare:'uniform float within;' }, floor = [box(11.3,0.06,1.36,0,0.87,0)], seat = [], tube = [], lamp = [], pale = [], green = [], black = [], steel = [], signs = []; room.name = 'cabin';
  for (const [s,a,b] of [[-1,-5.65,-3.24],[-1,-2.16,2.76],[-1,3.84,5.65],[1,-4.25,-3.24],[1,-2.16,-0.25],[1,0.95,2.76],[1,3.84,4.15],[1,5.35,5.65]]) floor.push(box(b-a,0.06,0.54,(a+b)/2,0.87,0.94*s));
  // The steps in the doors, edged with metal, and a pole on either side of them.
  for (const x of DOORS) { floor.push(box(1.2,0.06,0.5,x,0.5,0.95),box(1.2,0.4,0.04,x,0.68,0.7)); steel.push(box(1.2,0.02,0.035,x,0.905,0.705),box(1.2,0.02,0.035,x,0.535,1.18)); for (const s of [-1,1]) { pale.push(box(0.03,0.45,0.5,x+0.6*s,0.68,0.95)); tube.push(rod([x+0.62*s,0.9,0.66],[x+0.62*s,2.98,0.66],0.018)); } pale.push(box(1.1,0.2,0.16,x,2.74,1.1)); }
  const over = new THREE.Shape(); over.absarc(0,0,0.67,0.55,Math.PI-0.55); over.absarc(0,0,0.64,Math.PI-0.55,0.55,true); over.closePath();
  for (const x of WHEELS) for (const s of [-1,1]) green.push(new THREE.ExtrudeGeometry(over,{ depth:0.53,bevelEnabled:false,curveSegments:16 }).translate(x,TYRE,s>0 ? 0.665 : -1.195),new THREE.CircleGeometry(0.67,24,0.55,Math.PI-1.1).rotateY(s>0 ? Math.PI : 0).translate(x,TYRE,0.665*s)); for (const [a,b,s] of [[-5.5,5.1,-1],[-4.2,-0.3,1],[1,4.1,1]]) steel.push(box(b-a,0.03,0.03,(a+b)/2,1.465,s*1.17));
  // A seat has a cushion, a back of plywood and a rail to hold on to for whoever sits or stands behind.
  const bench = (x,z,w) => {
    seat.push(at(slab(0.44,w,0.1,0.06,0.03),x,1.305,z,0,-Math.PI/2),at(slab(w,0.52,0.08,0.09,0.03),x-0.225,1.62,z,Math.PI/2)); pale.push(at(slab(w+0.02,0.6,0.02,0.09,0.006),x-0.28,1.61,z,Math.PI/2)); const a = w/2-0.05;
    tube.push(pipe([[x-0.3,1.45,z-a],[x-0.31,1.85,z-a],[x-0.31,1.965,z-a+0.08],[x-0.31,1.97,z],[x-0.31,1.965,z+a-0.08],[x-0.31,1.85,z+a],[x-0.3,1.45,z+a]],0.014,28)); const high = Math.max(0.9,...WHEELS.map(w=>TYRE+Math.sqrt(Math.max(0,0.67**2-(x-0.1-w)**2)))); for (const s of [-1,1]) tube.push(rod([x-0.12,high,z+0.7*a*s],[x-0.05,1.27,z+0.7*a*s],0.015));
  };
  for (let k=0;k<10;k++) bench(-5.27+0.86*k,-0.7,0.9); for (const x of [-3.9,-3.05,-2.2,-1.35,1.5,2.35,3.2]) bench(x,0.93,0.44);
  for (const s of [-0.42,0.42]) { tube.push(rod([-5.4,2.44,s],[3.7,2.44,s])); for (let x=-5;x<3.8;x+=1.7) tube.push(rod([x,2.44,s],[x,3.03,s])); } for (const x of [-3.42,0.8,2.9]) tube.push(rod([x,0.9,-0.24],[x,3.03,-0.24],0.018));
  // Domes in the ceiling, and a hatch at each end.
  for (const x of LAMPS) { lamp.push(at(slab(0.9,0.2,0.07,0.09,0.03),x,2.995,0,0,Math.PI/2)); steel.push(at(hoop(0.9,0.2,0.09,0.025,0.03),x,3.015,0,0,Math.PI/2)); } for (const x of [-3.05,1.8]) { steel.push(at(hoop(0.62,0.52,0.05,0.03,0.03),x,3.015,0,0,Math.PI/2)); pale.push(at(slab(0.6,0.5,0.03,0.05,0.008),x,3.01,0,0,Math.PI/2)); }
  // The driver: a wall with a curtain over it, a low one beside them, the desk with its dials and switches, a wheel as wide as their shoulders, and a seat of their own.
  green.push(box(0.04,0.96,1.1,3.93,1.38,-0.65),box(0.9,0.62,0.04,4.38,1.21,-0.1)); pale.push(box(0.05,0.03,1.1,3.93,1.87,-0.65),box(0.9,0.03,0.05,4.38,1.53,-0.1)); tube.push(rod([3.93,2.82,-1.18],[3.93,2.82,-0.1],0.01),rod([3.93,0.9,-0.1],[3.93,3,-0.1],0.018));
  const folds = 45, cloth = []; for (const y of [1.88,2.82]) for (let i=0;i<folds;i++) cloth.push([3.93+0.022*Math.sin(i*0.95)*(y<2 ? 1.3 : 0.8),y,-1.17+1.05*i/(folds-1)]); const curtain = grid(cloth,folds,2,cloth.map(()=>[0,0])), other = curtain.clone(); other.setIndex([...curtain.index.array].reverse()); other.computeVertexNormals();
  black.push(at(slab(0.5,2.2,0.4,0.08,0.04),5.42,1.23,0,0,-Math.PI/2),at(slab(0.3,0.8,0.12,0.05,0.03),5.3,1.47,-0.58,0,-Math.PI/2,0),at(slab(0.5,0.5,0.12,0.08,0.03),4.4,1.36,-0.58,0,-Math.PI/2),at(slab(0.5,0.72,0.1,0.1,0.03),4.16,1.75,-0.58,Math.PI/2),drum(0.05,0.4,4.4,1.1,-0.58,10));
  black.push(new THREE.TorusGeometry(0.27,0.016,8,36).rotateX(Math.PI/2).rotateZ(0.62).translate(5,1.66,-0.58),rod([5.2,1.36,-0.58],[4.995,1.65,-0.58],0.022)); for (const a of [0.5,2.6,4.7]) black.push(rod([4.995,1.645,-0.58],[5+0.26*Math.cos(a)*0.81,1.66+0.26*Math.cos(a)*0.58,-0.58+0.26*Math.sin(a)],0.009));
  const switches = Array.from({ length:12 },(_,k)=>tint(['#a8261c','#c9b46a','#3f7a4a','#d9d3c3'][k*7%4],box(0.02,0.022,0.022,5.2+0.05*(k%2),1.45,-0.06+0.055*k)));
  signs.push(print('dials',0.62,5.147,1.485,-0.58,-Math.PI/2,-0.25),print('flag',0.1,5.62,2.4,0.32,-Math.PI/2),print('year',0.2,3.905,1.62,-0.3,-Math.PI/2),print('driver',0.5,3.905,1.7,-0.75,-Math.PI/2),print('punch',0.34,-0.55,2.66,1.17,Math.PI),print('places',0.4,3.2,2.66,1.17,Math.PI),print('punch',0.34,-2.37,2.66,-1.17),print('exit',0.62,-1.62,2.66,-1.17),print('exit',0.62,1.38,2.66,-1.17));
  // What punches the tickets, each on its pole.
  const punch = [[-1.27,1.72,1.13],[-2.37,1.72,-1.14],[0.8,1.72,-0.24]].flatMap(([x,y,z])=>[...tint('#a4401f',at(slab(0.1,0.17,0.08,0.02),x,y,z)),...tint('#1a1918',box(0.06,0.008,0.084,x,y+0.03,z)),...tint('#b4b2aa',rod([x+0.05,y+0.02,z],[x+0.11,y+0.05,z],0.008))]);

  const lined = part(room,[shell(0.06,true)],surface({ ...more,rough:0.55,color:'#c2b995',declare:more.declare+CUT,age:`if (cut(vRest)) discard; float y = vRest.y, top = smoothstep(2.9,2.97,y);
    paint = mix(paint,vec3(0.17,0.235,0.215),smoothstep(1.462,1.458,y)); paint = mix(paint,vec3(0.6,0.57,0.48),top); paint *= 0.78+0.3*cloud(at*2.6);
    // Sheets of plastic with a strip over every joint, and holes in the ceiling.
    float joint = abs(fract(vRest.x/1.5+0.41)-0.5)*1.5; paint *= 1.0-0.35*smoothstep(0.02,0.016,joint)*smoothstep(0.012,0.016,joint); float dots = 1.0-smoothstep(0.004,0.012,fwidth(vRest.x)+fwidth(vRest.z)); paint *= 1.0-0.5*dots*top*step(0.55,abs(vRest.z))*smoothstep(0.007,0.005,length(fract(vRest.xz/0.03)-0.5)*0.03);
    paint = mix(paint,vec3(0.1,0.085,0.06),0.45*smoothstep(1.2,0.9,y+0.2*cloud(at*5.0))); ${LIT}` }),false); lined.name = 'lining';
  part(room,[...tint('#b3ab8e',...pale),...tint('#6f8680',...green),...tint('#191817',...black),...tint('#6d2f2a',curtain,other),...switches.flat(),...punch],surface({ ...more,rough:0.6,vertexColors:true,age:'paint *= 0.75+0.35*cloud(at*4.0);'+LIT }),false);
  part(room,floor,surface({ ...more,rough:0.8,color:'#3b3833',age:'float groove = abs(fract(vRest.z/0.035)-0.5), plain = smoothstep(0.01,0.03,fwidth(vRest.z)); paint *= mix(0.62+0.6*smoothstep(0.1,0.3,groove),1.0,plain); paint *= 0.7+0.5*cloud(at*1.7); float foot = cloud(at*vec2(2.6,3.1)+5.0); paint = mix(paint,vec3(0.12,0.1,0.075),0.5*smoothstep(0.45,0.7,foot)); rough -= 0.35*wet*smoothstep(0.5,0.65,foot);'+LIT }),false);
  part(room,seat,surface({ ...more,map:'brown_leather.jpg',normal:'brown_leather_nor.jpg',size:0.7,strength:0.7,rough:0.42,color:'#5b3322',age:'float place = hash2(floor(vec2(vRest.x/0.86+0.63,vRest.z*0.5+8.0))), stitch = abs(fract(vRest.z/0.115)-0.5)*0.115; paint *= 0.75+0.5*place; paint *= 1.0-0.45*smoothstep(0.007,0.002,stitch); rough += 0.2*cloud(at*6.0);'+LIT }),false);
  const pipes = surface({ ...more,rough:0.4,metal:0.8,color:'#bab8b0',age:'paint *= 0.75+0.3*cloud(at*5.0); '+LIT }); part(room,[...tube,...steel],pipes,false);
  part(room,lamp,surface({ ...more,rough:0.4,color:'#ddd8c6',age:'glow = vec3(1.0,0.8,0.52)*(0.08+1.7*dusk);' }),false); part(room,signs,ink,false);
  // Straps hang from the rails and swing on the way. Only whoever is inside sees that.
  const loops = Array.from({ length:22 },(_,i)=>[-4.9+0.8*(i%11),i<11 ? -0.42 : 0.42]), strap = new THREE.InstancedMesh(joined([...tint('#2a211b',box(0.026,0.2,0.005,0,-0.1,0)),...tint('#cfc7ae',new THREE.TorusGeometry(0.045,0.007,6,20).translate(0,-0.245,0))]),surface({ ...more,rough:0.6,vertexColors:true,age:LIT }),loops.length), pose = new THREE.Matrix4(), turn = new THREE.Euler();
  strap.frustumCulled = false; room.add(strap);
  return { room,straps(seconds,speed) { loops.forEach(([x,z],i)=>{ const k = 0.02+0.05*speed/9; pose.makeRotationFromEuler(turn.set(k*Math.sin(seconds*4.1+i*0.7)+0.4*k*Math.sin(seconds*9.7+i),0.5*Math.sin(i*2.4),k*Math.sin(seconds*3.3+i*1.1))).setPosition(x,2.44,z); strap.setMatrixAt(i,pose); }); strap.instanceMatrix.needsUpdate = true; } };
}
