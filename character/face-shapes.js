// What a face is mixed from: sculpted shapes of the same body (tools/faces.mjs), each moving some of its points. Pure, in metres in hip space.
import data from './face-data.js';

let faces;
function shapesOf() {
  if (faces) return faces;
  const { buffer } = Uint8Array.from(atob(data),c=>c.charCodeAt(0)), size = new DataView(buffer).getUint32(0,true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,size))), from = 4+size;
  const shapes = Object.fromEntries(Object.entries(info.shapes).map(([name,{ n,scale,ids,d }])=>[name,{ scale,ids:new Uint16Array(buffer,from+ids,n),d:new Int8Array(buffer,from+d,3*n) }]));
  return faces = { shapes,points:new Uint16Array(buffer,from+info.points.at,info.points.n),skin:new Uint16Array(buffer,from+info.skin,4*info.points.n) };
}
// The sliders: what each does to the one side and to the other.
const SLIDERS = { length:['longer','shorter'],cheeks:['bones','flat'],jaw:['square','narrow'],chin:['chin','weak'],weight:['full','gaunt'],spacing:['apart','close'],size:['big','small'],tilt:['up','down'],
  brow:['high','low'],noseWidth:['wide','thin'],noseDepth:['long','snub'],bridge:['hump','scoop'],mouth:['broad','tight'],lips:['lips','thinner'] };
// On a woman the slider of a strong jaw goes less far.
const HER = { length:0.5,jaw:0.35,chin:0.6,noseWidth:0.7,noseDepth:0.7,lips:0.35,weight:0.5 };
// What makes a face somebody's own: [to one side, to the other, how much, how often it turns round along the slider].
const OWN = [['bulb','point',0.55,1.3],['tipUp','tipDown',0.5,2.3],['fold','lid',0.55,1.7],['arch','level',0.6,2.9],['over','under',0.4,1.9],['hooded',null,0.6,3.1],['brows',null,0.6,2.1],['bow',null,0.7,1.1],['laugh',null,0.3,2.7],
  ['dimples',null,0.4,3.7],['cleft',null,0.6,1.4],['temples',null,0.5,2.2],['sloping','round',0.5,1.6],['ears',null,0.7,2.5],['bigEars',null,0.4,3.3],['asymEye',null,0.2,1.2],['asymBrow',null,0.25,2.6],['asymMouth',null,0.23,1.8],
  ['asymNose',null,0.23,3.4],['asymJaw',null,0.17,2.4],['asymCheek',null,0.17,1.5]];
// How much of every shape is in this face. `fat` is what the body weighs too much.
export function recipe(sex,face,fat = 0) {
  const her = sex==='female', mix = {}, add = (name,k) => { if (name && k) mix[name] = (mix[name] ?? 0)+k; };
  for (const [key,[more,less]] of Object.entries(SLIDERS)) { const v = (face[key] ?? 0)/100; add(v>0 ? more : less,Math.abs(v)*(her && v>0 ? HER[key] ?? 1 : 1)); }
  for (const [a,b,much,turns] of OWN) { const v = much*Math.sin(turns*Math.PI*(face.own ?? 0)/100); add(b && v<0 ? b : a,b ? Math.abs(v) : a.startsWith('asym') ? v : Math.abs(v)); }
  const age = (face.age ?? 0)/100; add(sex+' old',age>0 ? age*(her ? 0.6 : 0.85) : 0.25*age); add('bags',0.5*Math.max(0,age-0.3)); add(sex+' fat',(her ? 0.4 : 0.5)*fat);
  // The face, the body and the years fill the same cheeks: together they go only so far, and a full face hides the corners of its jaw.
  const heavy = (mix.full ?? 0)+(mix[sex+' fat'] ?? 0), slim = 1/(1+1.1*heavy);
  for (const name of ['full',sex+' fat',sex+' old','shorter']) if (mix[name]) mix[name] *= slim;
  if (mix.square) mix.square *= slim*slim;
  // The corners of a resting mouth are not down, as they are on the reference head, nor do the years pull them down for good.
  add('corners',her ? 0.28 : 0.2); add(her ? 'hers' : 'his',1);
  return mix;
}
// Metres that every point of the packed body moves. `size` is how far the game shrinks the body.
export function moveFace(mix,count,size,out = new Float32Array(3*count)) {
  const { shapes } = shapesOf(); out.fill(0);
  for (const [name,k] of Object.entries(mix)) {
    const { ids,d,scale } = shapes[name], by = k*scale*size;
    for (let j=0;j<ids.length;j++) { const i = 3*ids[j]; out[i] -= by*d[3*j]; out[i+1] += by*d[3*j+1]; out[i+2] -= by*d[3*j+2]; }
  }
  return out;
}
// Where every point lies on the photo of the skin, for the left half and for the right one, and how far it is off it, 0 to 1. The photo is cut open
// along the middle of the back. Inside the mouth and the eyes the edge of the photo goes on, and down the neck the skin becomes plain.
export function skinPlaces({ n,unit,quads,points }) {
  const { points:ours,skin } = shapesOf(), out = new Float32Array(5*n), known = new Uint8Array(n), near = Array.from({ length:n },()=>[]);
  // Under the chin, and behind it already from the jaw on.
  const low = i => { const y = points.male[3*i+1]/unit; return y<7.46 || y<7.6 && points.male[3*i+2]/unit<1; }, edge = [];
  ours.forEach((i,k)=>{ if (!skin[4*k]) return; known[i] = 1; for (let d=0;d<4;d++) out[5*i+d] = skin[4*k+d]/65535; });
  for (let f=0;f<quads.length;f+=4) for (let c=0;c<4;c++) { near[quads[f+c]].push(quads[f+(c+1)%4]); near[quads[f+(c+1)%4]].push(quads[f+c]); }
  let front = [...ours].filter(i=>known[i]); for (const i of front) if (low(i) && near[i].some(j=>!known[j] && low(j))) edge.push(i);
  while (front.length) {
    const next = []; for (const i of front) for (const j of near[i]) if (!known[j]) { known[j] = 1; next.push(j); for (let d=0;d<4;d++) out[5*j+d] = out[5*i+d]; out[5*j+4] = low(j) ? 1 : 0; }
    front = next;
  }
  // The last rings before the edge.
  let ring = edge; for (const k of [0.95,0.7,0.4,0.15]) { const next = []; for (const i of ring) { out[5*i+4] = Math.max(out[5*i+4],k); for (const j of near[i]) if (!out[5*j+4]) next.push(j); } ring = next; }
  return out;
}
