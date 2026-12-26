// Makes character/face-data.js, the shapes that faces are mixed from, and lists where the skins and the brows of textures/skin lie.
// The body of the game is the one of MakeHuman (hm08), point for point, so its sculpted shapes fit as they are. All of it is CC0.
//   git clone --depth 1 https://github.com/makehumancommunity/makehuman
//   node tools/faces.mjs makehuman/makehuman/data
import { existsSync,readFileSync,writeFileSync } from 'node:fs';
import { unpack } from '../character/human-body.js';
import human from '../character/human-data.js';

const [data] = process.argv.slice(2); if (!data || !existsSync(data)) throw new Error('node tools/faces.mjs <makehuman/data>');
const pack = unpack(human), text = file => readFileSync(data+'/'+file,'utf8').split('\n');

// What the game mixes: [file, how much], where `l-` stands for both sides.
const face = {
  longer:[['head/head-scale-vert-incr',0.55],['chin/chin-height-incr',0.35]],shorter:[['head/head-scale-vert-decr',0.55],['chin/chin-height-decr',0.3]],
  bones:[['cheek/l-cheek-bones-incr',1]],flat:[['cheek/l-cheek-bones-decr',1]],
  square:[['head/head-square',0.4],['chin/chin-width-incr',0.6]],narrow:[['head/head-invertedtriangular',0.55],['chin/chin-width-decr',0.6]],
  chin:[['chin/chin-prominent-incr',0.9],['chin/chin-height-incr',0.45]],weak:[['chin/chin-prominent-decr',0.9],['chin/chin-height-decr',0.4]],
  full:[['head/head-fat-incr',0.38],['head/head-round',0.3],['cheek/l-cheek-volume-incr',0.2],['neck/neck-double-incr',0.6]],gaunt:[['head/head-fat-decr',0.8],['cheek/l-cheek-volume-decr',0.9]],
  apart:[['eyes/l-eye-trans-out',0.8]],close:[['eyes/l-eye-trans-in',0.8]],
  big:[['eyes/l-eye-scale-incr',0.75]],small:[['eyes/l-eye-scale-decr',0.75]],
  up:[['eyes/l-eye-corner2-up',0.9]],down:[['eyes/l-eye-corner2-down',0.9],['eyes/l-eye-eyefold-angle-down',0.6]],
  high:[['eyebrows/eyebrows-trans-up',0.8]],low:[['eyebrows/eyebrows-trans-down',0.8]],
  wide:[['nose/nose-scale-horiz-incr',0.8],['nose/nose-flaring-incr',0.4]],thin:[['nose/nose-scale-horiz-decr',0.8],['nose/nose-flaring-decr',0.4]],
  long:[['nose/nose-scale-depth-incr',0.6],['nose/nose-scale-vert-incr',0.5]],snub:[['nose/nose-scale-depth-decr',0.6],['nose/nose-scale-vert-decr',0.5]],
  hump:[['nose/nose-hump-incr',1]],scoop:[['nose/nose-hump-decr',0.7],['nose/nose-curve-concave',0.8]],
  broad:[['mouth/mouth-scale-horiz-incr',0.9]],tight:[['mouth/mouth-scale-horiz-decr',0.9]],
  lips:[['mouth/mouth-lowerlip-volume-incr',0.8],['mouth/mouth-upperlip-volume-incr',0.8],['mouth/mouth-lowerlip-height-incr',0.6],['mouth/mouth-upperlip-height-incr',0.6]],
  thinner:[['mouth/mouth-lowerlip-volume-decr',0.8],['mouth/mouth-upperlip-volume-decr',0.8],['mouth/mouth-lowerlip-height-decr',0.6],['mouth/mouth-upperlip-height-decr',0.6]],
  // What every woman and every man has.
  hers:[['head/head-oval',0.45],['chin/chin-width-decr',0.45],['chin/chin-height-decr',0.3],['nose/nose-scale-horiz-decr',0.3],['nose/nose-scale-vert-decr',0.2],['eyes/l-eye-scale-incr',0.4],['ears/l-ear-scale-decr',0.8],['mouth/mouth-lowerlip-volume-incr',0.3],['mouth/mouth-upperlip-volume-incr',0.35],['forehead/forehead-scale-vert-decr',0.25]],
  his:[['head/head-oval',0.15],['eyes/l-eye-scale-incr',0.2],['ears/l-ear-scale-decr',0.4],['nose/nose-scale-vert-decr',0.1]],
  // What nobody chooses, but everybody has in their own way (`own` in face-shapes.js).
  bulb:[['nose/nose-point-width-incr',1]],point:[['nose/nose-point-width-decr',1]],tipUp:[['nose/nose-point-up',1]],tipDown:[['nose/nose-point-down',1]],
  fold:[['eyes/l-eye-eyefold-down',1]],lid:[['eyes/l-eye-eyefold-up',1]],hooded:[['eyes/l-eye-eyefold-convex',1]],bags:[['eyes/l-eye-bag-incr',1]],
  arch:[['eyebrows/eyebrows-angle-up',1]],level:[['eyebrows/eyebrows-angle-down',1]],brows:[['eyebrows/eyebrows-trans-forward',1]],
  bow:[['mouth/mouth-cupidsbow-incr',1]],laugh:[['mouth/mouth-laugh-lines-in',1]],dimples:[['mouth/mouth-dimples-in',1]],
  over:[['chin/chin-prognathism-incr',1]],under:[['chin/chin-prognathism-decr',1]],cleft:[['chin/chin-cleft-incr',1]],drop:[['chin/chin-jaw-drop-incr',1]],
  temples:[['forehead/forehead-temple-decr',1]],sloping:[['forehead/forehead-trans-backward',1]],round:[['forehead/forehead-nubian-incr',1]],
  ears:[['ears/l-ear-wing-incr',1]],bigEars:[['ears/l-ear-scale-incr',1]],
  asymEye:[['asym/asym-eye-1-l',1]],asymBrow:[['asym/asym-brown-1-l',1]],asymMouth:[['asym/asym-mouth-1-l',1]],asymNose:[['asym/asym-nose-1-l',1]],asymJaw:[['asym/asym-jaw-1-l',1]],asymCheek:[['asym/asym-cheek-1-l',1]]
};
const act = (...list) => list.map(([name,k])=>['expression/units/caucasian/'+name,k]);
const acting = {
  smile:[...act(['mouth-corner-puller',0.85],['mouth-elevation',0.12],['eye-left-slit',0.35],['eye-right-slit',0.35])],
  frown:act(['eyebrows-left-down',0.8],['eyebrows-right-down',0.8],['eye-left-slit',0.3],['eye-right-slit',0.3],['mouth-compression',0.25]),
  raise:act(['eyebrows-left-up',0.8],['eyebrows-right-up',0.8]),
  corners:[['mouth/mouth-angles-up',1]],shut:act(['eye-left-closure',1],['eye-right-closure',1])
};
const macro = sex => ({
  old:[[`macrodetails/caucasian-${sex}-old`,1],[`macrodetails/caucasian-${sex}-young`,-1],[`macrodetails/universal-${sex}-old-averagemuscle-averageweight`,1],[`macrodetails/universal-${sex}-young-averagemuscle-averageweight`,-1]],
  fat:[[`macrodetails/universal-${sex}-young-averagemuscle-maxweight`,1],[`macrodetails/universal-${sex}-young-averagemuscle-averageweight`,-1]]
});

// The reference mesh: which of its points each of ours is, and where on the skin it lies.
const points = [], places = [], faces = []; let group = '';
for (const row of text('3dobjs/base.obj')) {
  const [kind,...rest] = row.trim().split(/\s+/);
  if (kind==='v') points.push(rest.map(Number)); else if (kind==='vt') places.push(rest.map(Number)); else if (kind==='g') [group] = rest;
  else if (kind==='f') faces.push({ group,corners:rest.map(c=>c.split('/').map(n=>+n-1)) });
}
const theirs = new Int32Array(pack.n).fill(-1);
for (const [range,wanted] of Object.entries({ body:/^body$/,eyes:/^helper-.-eye$/,teeth:/^helper-.*teeth$/ })) {
  const [from] = pack.ranges[range];
  faces.filter(f=>wanted.test(f.group)).forEach(({ corners },f)=>corners.forEach(([p],c)=>{ const i = pack.quads[4*(from+f)+c]; if (theirs[i]>=0 && theirs[i]!==p) throw new Error(range+' does not match'); theirs[i] = p; }));
}
// The lashes are in another order: each point is the nearest one of the same body.
const read = name => { const out = new Map(); for (const row of text(`targets/${name}.target`)) { const [i,...d] = row.trim().split(/\s+/); if (i && !i.startsWith('#')) out.set(+i,d.map(Number)); } return out; };
const adult = read('macrodetails/caucasian-male-young'), lashes = new Set(faces.filter(f=>/lashes/.test(f.group)).flatMap(f=>f.corners.map(c=>c[0])));
for (let i=0;i<pack.n;i++) if (theirs[i]<0 || lashes.has(theirs[i])) {
  let best = Infinity;
  for (const p of lashes) { const d = Math.hypot(...[0,1,2].map(c=>pack.points.male[3*i+c]/pack.unit-points[p][c]-(adult.get(p)?.[c] ?? 0))); if (d<best) { best = d; theirs[i] = p; } }
}

// Only what belongs to the head is kept, and points that hardly move are not.
const bones = ['head','neck'].map(b=>pack.bones.indexOf(b)), near = i => { let sum = 0; for (let k=4*i;k<4*i+4;k++) if (bones.includes(pack.skinIndex[k])) sum += pack.skinWeight[k]/255; return i>=13380 || sum>0.02; };
const ours = Array.from({ length:pack.n },(_,i)=>i).filter(near), shapes = {}, blocks = []; let size = 0;
const block = list => { const bytes = Buffer.from(list.buffer), full = Buffer.alloc(Math.ceil(bytes.length/2)*2); bytes.copy(full); blocks.push(full); const at = size; size += full.length; return at; };
function write(name,recipe) {
  const moved = new Map();
  for (const [file,k] of recipe) for (const one of file.includes('/l-') ? [file,file.replace('/l-','/r-')] : [file]) {
    const target = read(one); for (const i of ours) { const d = target.get(theirs[i]); if (d) { const sum = moved.get(i) ?? [0,0,0]; d.forEach((v,c)=>{ sum[c] += k*v; }); moved.set(i,sum); } }
  }
  const kept = [...moved].filter(([,d])=>Math.hypot(...d)>0.0015), most = Math.max(...kept.flatMap(([,d])=>d.map(Math.abs)));
  shapes[name] = { n:kept.length,scale:+(most/127).toPrecision(5),ids:block(Uint16Array.from(kept,([i])=>i)),d:block(Int8Array.from(kept.flatMap(([,d])=>d.map(v=>Math.round(127*v/most))))) };
}
for (const [name,recipe] of Object.entries({ ...face,...acting })) write(name,recipe);
for (const sex of ['male','female']) for (const [name,recipe] of Object.entries(macro(sex))) write(sex+' '+name,recipe);

// Where each point of the head lies on the skin. The map is cut open along the middle of the back, where a point has one place for each side.
const crop = [0.62,0.13,0.995,0.84], on = ([u,v]) => u>0.64 && v>0.145 && v<0.825 && u<0.996, spots = new Map();
faces.filter(f=>f.group==='body').forEach(({ corners },f)=>{
  const at = corners.map(([,t])=>places[t]); if (!at.every(on) || corners.some((_,c)=>!near(pack.quads[4*f+c]))) return;
  const v = at.reduce((a,b)=>a+b[1],0)/4;
  corners.forEach((_,c)=>{ const i = pack.quads[4*f+c]; if (!spots.has(i)) spots.set(i,[]); spots.get(i).push([...at[c],v]); });
});
const skin = new Uint16Array(4*ours.length); let bare = 0;
ours.forEach((i,k)=>{
  const all = spots.get(i); if (!all) { bare++; return; }
  const low = all.reduce((a,b)=>b[2]<a[2] ? b : a), high = all.reduce((a,b)=>b[2]>a[2] ? b : a);
  for (const [side,[u,v]] of [low,high].entries()) skin.set([v,1-u].map((t,d)=>1+Math.round(65534*(d ? (t-(1-crop[2]))/(crop[2]-crop[0]) : (t-crop[1])/(crop[3]-crop[1])))),4*k+2*side);
});
const header = { shapes,crop,points:{ n:ours.length,at:block(Uint16Array.from(ours)) },skin:block(skin) };
let head = JSON.stringify(header); while (Buffer.byteLength(head)%4) head += ' ';
const length = Buffer.alloc(4); length.writeUInt32LE(Buffer.byteLength(head));
writeFileSync(new URL('../character/face-data.js',import.meta.url),`// CC0 MakeHuman hm08. Generated by tools/faces.mjs, unpacked by face-shapes.js.\nexport default '${Buffer.concat([length,Buffer.from(head),...blocks]).toString('base64')}';\n`);
console.log(Object.keys(shapes).length,'shapes,',ours.length,'points,',bare,'of them not on the map,',Math.round(size/1024),'KB');
