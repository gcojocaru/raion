// What the man with the cabbages has on his counter (stall-goods.js): a head of cabbage, a bag of sour cabbage and a small pot of sarmale, and what one catches for him (../catching.js, cabbage-plan.js). Drawn once for the stall, for the hands, for flat 79 and for the inventory. The electricity bill is here too.
import * as THREE from 'three';
import { tint } from './car.js';
import { TAU, ball, made, pot, tube, upClose } from './kitchenware.js';
import { plain } from './pickles.js';
import { HEAD, LEAVES, ROLLS, SARMALE, SOUR } from './stall-goods.js';
import { BIN, LISTENS, MANY, PILE, PUMPKIN, TOP, spotOf } from './cabbage-plan.js';

const chance = (a,b = 0) => { const s = Math.sin(a*127.1+b*311.7)*43758.5453; return s-Math.floor(s); }, few = (n,f) => Array.from({ length:n },(_,i)=>f(i)).flat();
const canvas = (w,h) => { const c = Object.assign(document.createElement('canvas'),{ width:w,height:h }); return [c,c.getContext('2d')]; }, pictured = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// --- A head of cabbage ---
// One leaf, from the stalk below to the rim above: a white rib that gets thinner, ribs that leave it on both sides, and a net between them.
let leaf = null;
function veins() {
  if (leaf) return leaf; const [c,x] = canvas(256,256); x.fillStyle = '#c4d29c'; x.fillRect(0,0,256,256); for (let i=0;i<500;i++) { x.fillStyle = `rgba(${i%2 ? '232,238,204' : '126,150,84'},${0.05+0.1*chance(i)})`; x.beginPath(); x.ellipse(256*chance(i,1),256*chance(i,2),4+12*chance(i,3),3+7*chance(i,4),3*chance(i,5),0,TAU); x.fill(); }
  const line = (points,w,a) => { x.strokeStyle = `rgba(240,243,222,${a})`; x.lineWidth = w; x.beginPath(); points.forEach(([p,q],i)=>i ? x.lineTo(p,q) : x.moveTo(p,q)); x.stroke(); }; x.lineCap = 'round';
  for (let k=0;k<7;k++) for (const e of [-1,1]) { const y = 236-30*k, way = Array.from({ length:9 },(_,i)=>{ const t = i/8; return [128+e*t*(118-4*k),y-t*(34+13*k)-16*t*t]; }); line(way,4.4-0.45*k,0.8); for (let j=2;j<8;j++) { const [p,q] = way[j], up = j%2 ? 1 : -1; line([[p,q],[p+e*7,q-9*up],[p+e*(9+8*chance(j,k)),q-19*up]],1.4,0.5); } }
  for (let y=0;y<256;y+=8) line([[128+1.5*Math.sin(y/30),256-y],[128+1.5*Math.sin((y+8)/30),248-y]],13*(1-y/256)**1.2+1.6,0.92); return leaf = pictured(c);
}
// `n` leaves lie around a ball, each over the one before, and the outermost stand off at the rim. `fresh` is how green they are, from the heart of the head (0) to what the sun has seen (1). `open` lets the outer ones stand off further.
const HEART = new THREE.Color('#f3f0cf'), SUN = new THREE.Color('#93ab69');
export function headShape(r,{ seed = 0,n = 5,fine = 1,fresh = 1,open = 1 } = {}) {
  const u = Math.max(4,Math.round(8*fine)), v = Math.max(5,Math.round(9*fine)), list = [], tone = (g,k) => tint('#'+HEART.clone().lerp(SUN,k).getHexString(),g)[0];
  list.push(tone(new THREE.SphereGeometry(r*0.965,Math.round(14*fine)+3,Math.round(9*fine)+2).scale(1,0.88,1),0.55*fresh));
  for (let i=0;i<n;i++) {
    const g = new THREE.PlaneGeometry(1,1,u,v), p = g.attributes.position, turn = i*TAU*0.382+seed*1.7, last = i/Math.max(1,n-1), off = open*(0.01+0.13*last**2.2*(0.6+0.4*chance(i,seed)));
    for (let k=0;k<p.count;k++) { const a = 2*p.getX(k), b = p.getY(k)+0.5, wide = 1.12*Math.sin(Math.PI*(0.1+0.78*b))**0.6, polar = Math.PI*(0.97-(0.965-0.2*last**1.6-0.05*chance(i,seed+3))*b), az = turn+a*wide, edge = Math.max(Math.abs(a)**3,b**4), ruffle = 0.035*edge*Math.sin(9*a+7*b+seed+i)*Math.min(1.4,open+0.3), rr = r*(1+0.012*i+off*edge*b+ruffle+0.012*Math.cos(3*a)*(1-b)); p.setXYZ(k,rr*Math.sin(polar)*Math.cos(az),0.9*rr*Math.cos(polar),rr*Math.sin(polar)*Math.sin(az)); }
    g.computeVertexNormals(); list.push(tone(g,fresh*(0.6+0.4*last)));
  }
  list.push(...tint('#dfe2c0',new THREE.CylinderGeometry(r*0.2,r*0.17,r*0.16,9).translate(0,-r*0.9,0))); return list;
}
const green = make => { const m = make({ rough:0.62,picture:veins(),side:THREE.DoubleSide }); return m; };
export function head(r = 0.112,more = {},make = plain) { const g = new THREE.Group(); g.name = 'cabbage'; made(g,headShape(r,more),green(make)); return g; }
// What is left of one after `eaten` leaves, and at the end there is only the stump.
export function eatenHead(eaten,make = plain) {
  if (eaten<LEAVES-1) return head(0.115*(1-0.095*eaten),{ seed:eaten,n:Math.max(3,6-eaten),fine:1.6,fresh:Math.max(0.05,0.9-0.2*eaten),open:1.4-0.15*eaten },make);
  const g = new THREE.Group(); g.name = 'cabbage'; made(g,[...tint('#e9e8c8',new THREE.CylinderGeometry(0.012,0.024,0.085,12,5).translate(0,-0.045,0)),...tint('#d3d9a4',...few(7,i=>[ball(0.008,0.017*Math.cos(2.4*i),-0.07+0.011*i,0.017*Math.sin(2.4*i),[1,0.5,1],8)]))],make({ rough:0.55 })); return g;
}
// One leaf that comes off, in the hand.
export function oneLeaf(make = plain) { const g = new THREE.Group(), s = new THREE.PlaneGeometry(0.15,0.17,10,10), p = s.attributes.position; for (let i=0;i<p.count;i++) { const a = p.getX(i)/0.075, b = p.getY(i)/0.17+0.5, wide = Math.sin(Math.PI*(0.12+0.72*b))**0.6; p.setXYZ(i,0.075*a*wide,p.getY(i),-0.035*a*a*wide-0.03*(2*b-1)**2+0.006*Math.sin(9*a+8*b)*Math.abs(a)); } s.computeVertexNormals(); made(g,tint('#e6eccb',s),green(make)); g.name = 'leaf'; return g; }
export function pumpkin(r = 0.13,make = plain) {
  const s = new THREE.SphereGeometry(1,40,14), p = s.attributes.position, c = new Float32Array(3*p.count), t = new THREE.Color(), pale = new THREE.Color('#d08a3c'), deep = new THREE.Color('#a5561f'), g = new THREE.Group(); for (let i=0;i<p.count;i++) { const a = Math.atan2(p.getZ(i),p.getX(i)), y = p.getY(i), out = Math.sqrt(Math.max(0,1-y*y)), rib = Math.abs(Math.cos(5*a)), k = 0.86+0.14*rib**0.5; p.setXYZ(i,r*out*k*Math.cos(a),r*0.76*y*(1-0.22*Math.exp(-((out/0.3)**2))),r*out*k*Math.sin(a)); t.lerpColors(deep,pale,0.25+0.75*rib).toArray(c,3*i); }
  s.setAttribute('color',new THREE.BufferAttribute(c,3)); s.computeVertexNormals(); g.name = 'pumpkin'; made(g,[s,...tint('#6b6238',tube([[0,r*0.5,0],[0.004,r*0.78,0.002],[0.02,r*0.98,0.004]],0.011,false,6,4))],make({ rough:0.5 })); return g;
}

// --- The bag of sour cabbage ---
let shreds = null;
function sour() { if (shreds) return shreds; const [c,x] = canvas(256,256); x.fillStyle = '#c9c085'; x.fillRect(0,0,256,256); x.lineCap = 'round'; for (let i=0;i<620;i++) { const a = 6.3*chance(i), p = 256*chance(i,1), q = 256*chance(i,2), l = 22+30*chance(i,3), bend = 14*(chance(i,4)-0.5); x.strokeStyle = i%17===0 ? '#c8662a' : i%3 ? `rgba(232,226,176,${0.55+0.4*chance(i,5)})` : 'rgba(150,140,82,0.6)'; x.lineWidth = i%17===0 ? 4 : 2+3*chance(i,6); x.beginPath(); x.moveTo(p,q); x.quadraticCurveTo(p+l*0.5*Math.cos(a)-bend*Math.sin(a),q+l*0.5*Math.sin(a)+bend*Math.cos(a),p+l*Math.cos(a),q+l*Math.sin(a)); x.stroke(); } return shreds = pictured(c); }
const sagging = (r,k,n) => { const s = new THREE.SphereGeometry(1,n,Math.round(n*0.7)), p = s.attributes.position; for (let i=0;i<p.count;i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i),p.getX(i)), out = Math.sqrt(Math.max(0,1-y*y))*(1+0.06*Math.sin(3*a+2*y)+0.03*Math.sin(7*a)), up = y>0 ? y**1.4*0.82 : -0.66*Math.abs(y)**0.8; p.setXYZ(i,r*k*out*(1-0.18*Math.max(0,y))*Math.cos(a),r*(0.66+up*k),r*k*out*(1-0.18*Math.max(0,y))*Math.sin(a)); } s.computeVertexNormals(); return s; };
// How much of it is left, 1 to 0, is `userData.left`.
export function bagOf(make = plain) {
  const g = new THREE.Group(), r = 0.082, full = new THREE.Group(); g.name = 'bag'; made(full,tint('#f2eed6',sagging(r,0.93,22)),make({ rough:0.35,picture:sour() })); g.add(full);
  const film = make({ rough:0.12,color:'#eef0e6',transparent:true,opacity:0.24,depthWrite:false,side:THREE.DoubleSide }); film.userData.noShadow = true; const skin = new THREE.Mesh(sagging(r,1,26),film); skin.renderOrder = 2; g.add(skin);
  // Tied with its own ears.
  made(g,tint('#e3e4da',new THREE.CylinderGeometry(0.009,0.03,0.03,10,1,true).translate(0,r*1.55,0),ball(0.0105,0,r*1.76,0,[1.2,0.7,1],9),...[-1,1].map(e=>tube([[0,r*1.75,0],[e*0.024,r*2.05,0.006],[e*0.044,r*2.12,0.012],[e*0.052,r*1.9,0.014],[e*0.03,r*1.78,0.008]],0.0045,false,5,4))),make({ rough:0.3 })); g.userData.left = k => { full.visible = k>0.02; full.scale.set(0.75+0.25*k,Math.max(0.05,k),0.75+0.25*k); }; return g;
}

// --- The sarmale ---
// Small ones, in a pot of enamel, with the sauce up to the middle. Those one can eat have a name each, and under the fourth lies the bay leaf (`userData.bay`).
const roll = i => { const s = new THREE.CapsuleGeometry(0.0155,0.032,6,18,8).rotateZ(Math.PI/2), p = s.attributes.position; for (let k=0;k<p.count;k++) { const x = p.getX(k), a = Math.atan2(p.getZ(k),p.getY(k)), seam = Math.max(0,Math.cos(a-0.9-22*x)), w = (1+0.05*Math.sin(2*a+90*x+i)+0.05*Math.sin(5*a-60*x)-0.14*seam**14)*(1-0.12*(x/0.032)**2); p.setXYZ(k,x,p.getY(k)*w,p.getZ(k)*w); } s.computeVertexNormals(); return s; };
export function rollsOf(make = plain) {
  const g = new THREE.Group(), r = 0.088, olive = ['#d9b872','#cfa863','#e0c284'], rolls = [], sauce = new THREE.Group(); g.name = 'sarmale'; g.add(pot({ r,h:0.098,tone:'#a33a2c' },3)); for (const o of g.children[0].children) { const m = make({ rough:0.24 }); m.vertexColors = true; o.material = m; }
  made(sauce,[...tint('#9c4a24',new THREE.CylinderGeometry(r-0.004,r-0.004,0.002,34).translate(0,0.05,0)),...tint('#c8742c',...few(12,i=>[ball(0.004+0.004*chance(i),(r-0.02)*chance(i,1)*Math.cos(2.4*i),0.051,(r-0.02)*chance(i,1)*Math.sin(2.4*i),[1,0.1,1],8)]))],make({ rough:0.12 }),false); g.add(sauce);
  const cooked = () => make({ rough:0.36,picture:veins() }), under = cooked(); made(g,few(6,i=>tint(olive[(i+1)%3],roll(i+9).rotateY(1.2+i*1.1).translate(0.045*Math.cos(i*1.05),0.046,0.045*Math.sin(i*1.05)))),under);
  for (let i=0;i<ROLLS;i++) { const one = new THREE.Group(), a = i*TAU/5+0.4, d = i<5 ? 0.047 : 0; one.name = 'roll'; made(one,tint(olive[i%3],roll(i)),cooked()); one.position.set(d*Math.cos(a),0.0655+(i<5 ? 0 : 0.012),d*Math.sin(a)); one.rotation.set(0.1*Math.sin(i),-a+Math.PI/2+0.2*Math.sin(3*i),0); g.add(one); rolls.push(one); }
  const bay = new THREE.Group(), s = new THREE.PlaneGeometry(0.056,0.02,10,4).rotateX(-Math.PI/2), p = s.attributes.position; for (let k=0;k<p.count;k++) { const t = p.getX(k)/0.028; p.setXYZ(k,p.getX(k),0.004*(1-t*t)+0.0012*Math.abs(p.getZ(k)/0.01),p.getZ(k)*Math.max(0,1-t*t)**0.7); } s.computeVertexNormals(); const both = make({ rough:0.5,side:THREE.DoubleSide }); made(bay,[...tint('#5d6234',s),...tint('#8d8a55',tube([[-0.036,0.001,0],[0,0.0052,0],[0.027,0.001,0]],0.0008,false,4,4))],both); bay.name = 'bay'; const at = rolls[3].position; bay.position.set(at.x,at.y-0.012,at.z); bay.rotation.y = rolls[3].rotation.y+0.3; g.add(bay); Object.assign(g.userData,{ rolls,bay,sauce }); return g;
}
export const THINGS = {
  [HEAD.id]:(make = plain) => { const g = head(0.112,{ seed:2,n:7,fine:1.7,open:1.3 },make); g.children[0].position.y = 0.105; return g; },
  [SOUR.id]:bagOf,[SARMALE.id]:rollsOf
};

// --- The bill ---
// In 1995 they came as a printed slip that somebody filled in by hand. The back of an envelope is all the greeting there is.
const HAND = '"Segoe Print","Bradley Hand","Comic Sans MS","Marker Felt",cursive';
export const BILL_SAYS = ['Contorul merge.','Voi pe unde îmblați?'], BILL_AT = { w:0.15,h:0.2 };
let slip = null;
function billPage() {
  if (slip) return slip; const [c,x] = canvas(768,1024); x.fillStyle = '#e2dcc6'; x.fillRect(0,0,768,1024); for (let i=0;i<260;i++) { x.fillStyle = `rgba(120,104,70,${0.03+0.05*chance(i)})`; x.fillRect(768*chance(i,1),1024*chance(i,2),2+12*chance(i,3),1.5); }
  // The box has burnt, and some of it is still on whatever lies there.
  for (let i=0;i<26;i++) { const p = 768*chance(i,7), q = 1024-90*chance(i,8), g = x.createRadialGradient(p,q,0,p,q,60); g.addColorStop(0,'rgba(20,16,12,0.34)'); g.addColorStop(1,'rgba(20,16,12,0)'); x.fillStyle = g; x.fillRect(p-60,q-60,120,120); }
  const ink = '#2b2a2e', print = (text,p,q,size,weight = 700,align = 'left') => { x.fillStyle = ink; x.textAlign = align; x.font = `${weight} ${size}px "Arial Narrow",Arial,sans-serif`; x.fillText(text,p,q); }, pen = (text,p,q,size = 46) => { x.save(); x.translate(p,q); x.rotate(-0.025); x.fillStyle = '#2c3f97'; x.textAlign = 'left'; x.font = `600 ${size}px ${HAND}`; x.fillText(text,0,0); x.restore(); };
  print('REȚELELE ELECTRICE',384,86,50,800,'center'); print('CHIȘINĂU',384,132,38,700,'center'); x.fillStyle = ink; x.fillRect(48,158,672,5); print('FACTURĂ PENTRU LUMINĂ',384,222,46,800,'center');
  [['Abonat','ap. 79'],['Luna','noiembrie 1995'],['Contoru’','04318'],['Consum','41 kWh'],['De plată','8 lei 20 bani']].forEach(([a,b],i)=>{ const y = 300+76*i; print(a,64,y,36,600); x.fillStyle = 'rgba(43,42,46,0.55)'; x.fillRect(262,y+10,444,2.5); pen(b,276,y+2,i===4 ? 52 : 46); });
  print('Se achită pînă la 10 decembrie.',64,706,32,600); print('Cine nu plătește, stă pe întuneric.',64,750,32,600); BILL_SAYS.forEach((text,i)=>pen(text,92+20*i,846+64*i,50));
  x.strokeStyle = 'rgba(80,60,140,0.65)'; x.lineWidth = 7; x.beginPath(); x.arc(610,632,82,0,TAU); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(610,632,66,0,TAU); x.stroke(); x.fillStyle = 'rgba(80,60,140,0.7)'; x.textAlign = 'center'; x.font = '800 34px Arial,sans-serif'; x.fillText('LUMINĂ',610,644); x.fillStyle = 'rgba(90,72,40,0.16)'; x.fillRect(0,510,768,5); return slip = pictured(c);
}
export function billOf(make = plain) { const { w,h } = BILL_AT, s = new THREE.PlaneGeometry(w,h,6,12).translate(0,h/2,0), p = s.attributes.position; for (let i=0;i<p.count;i++) p.setZ(i,0.004*Math.abs(Math.sin(TAU*p.getY(i)/h))); s.computeVertexNormals(); const o = new THREE.Mesh(s,make({ rough:0.92,picture:billPage(),side:THREE.DoubleSide })), g = new THREE.Group(); g.name = 'bill'; g.add(o); return g; }

// --- The stall ---
const FOR_SALE = [[HEAD,0.16,0.2,0.5,0.25,0.22],[SOUR,0.52,0.2,0.3,0.2,0.17],[SARMALE,0.87,0.2,0.35,0.23,0.11]];
// The crate that goes to a canteen, of rough boards with a gap between them.
let marked = null;
function stencil() { if (marked) return marked; const [c,x] = canvas(1024,128); x.fillStyle = '#a08656'; x.fillRect(0,0,1024,128); for (let i=0;i<50;i++) { x.fillStyle = `rgba(${i%2 ? '66,46,24' : '212,186,138'},${0.05+0.1*chance(i)})`; x.fillRect(0,128*chance(i,1),1024,1+3*chance(i,2)); } x.fillStyle = 'rgba(26,24,28,0.85)'; x.textAlign = 'center'; x.font = '800 92px "Arial Narrow",Arial,sans-serif'; x.fillText('CANTINA  № 7',512,97); return marked = pictured(c); }
function binOf(make = plain) {
  const g = new THREE.Group(), { w,h,d } = BIN, wood = ['#a08656','#947a4c','#aa9062'], board = (a,b,c,x,y,z) => new THREE.BoxGeometry(a,b,c).translate(x,y,z), list = []; g.name = 'bin'; for (let i=0;i<4;i++) list.push(...tint(wood[i%3],board(w-0.02,0.012,d/4-0.012,0,0.02,d*(i-1.5)/4)));
  for (let k=0;k<3;k++) { const y = 0.075+0.145*k; for (const e of [-1,1]) list.push(...tint(wood[(k+1)%3],board(0.012,0.105,d-0.03,e*(w/2-0.006),y,0))); for (const e of [-1,1]) if (!(k===1 && e===1)) list.push(...tint(wood[k],board(w,0.105,0.012,0,y,e*(d/2-0.006)))); } for (const e of [-1,1]) for (const f of [-1,1]) list.push(...tint('#81683f',board(0.034,h,0.034,e*(w/2-0.03),h/2,f*(d/2-0.03))));
  made(g,list,make({ rough:0.92 })); const o = new THREE.Mesh(board(w,0.105,0.012,0,0.22,d/2-0.006),make({ rough:0.92,picture:stencil() })); o.castShadow = true; g.add(o); g.position.set(...BIN.at); return g;
}
export function layCabbages(stock,{ y },pick,{ pile,any }) {
  for (let i=0;i<9;i++) stock.add('cone','fruit',[-0.52+0.05*i,y+0.045,0.27+0.04*(i%2)],[0.05,0.24,0.05],'#c9682a',[Math.PI/2,0,0.2*(pick()-0.5)]); pile(stock,1.36,y,-0.12,4,0.11,['#5a1f2a','#6a2430'],pick); pile(stock,1.36,y,0.29,2,0.12,['#e0d8c0','#cfc4a8'],pick,0.8);
  // Pumpkins on the shelf below, and what has fallen off the cabbages.
  for (let i=0;i<14;i++) stock.add('ball','fruit',[2.6*(pick()-0.5),0.012,0.75+0.7*pick()],[0.13+0.08*pick(),0.018,0.11],any(['#8fa36a','#a3b27a','#7f9560'],pick),[0.1,6*pick(),0.1]);
  const wares = FOR_SALE.map(([w,x,z,,wide,h])=>({ id:w.id,row:0,x,y:y+h/2,z,w:wide,h })), base = stock.base.clone();
  return Object.assign(wares,{ seen:{ eye:[0.56,0.92],aim:[0.52,0.06],fov:42 },live(root) {
    const own = upClose(root,base,'cabbages'), all = own.parent, heads = []; for (const [w,x,z,turn] of FOR_SALE) { const one = THINGS[w.id](); one.position.set(x,y,z); one.rotation.y = turn; own.add(one); }
    // His pile, three by three, in as few pieces as it can be. One sees it from the end of the street.
    for (let k=0;k<3;k++) for (let i=0;i<3-k;i++) for (let j=0;j<3-k;j++) { const n = 9*k+3*i+j, s = PILE.size; for (const g of headShape(s*0.5,{ seed:n,n:4,fine:0.62 })) heads.push(g.rotateX(0.5*(chance(n)-0.5)).rotateY(6*chance(n,1)).translate(PILE.x+(i-(2-k)/2)*s*0.97,y+0.45*s+0.72*s*k,PILE.z+(j-(2-k)/2)*s*0.97)); }
    made(all,heads,green(plain)); for (const [x,z,r] of [[-0.95,-0.1,0.14],[-0.55,-0.06,0.12],[0.5,-0.12,0.15],[0.05,-0.1,0.13]]) { const one = pumpkin(r); one.position.set(x,0.325+r*0.7,z); one.rotation.y = 7*x; own.add(one); }
    all.add(binOf()); const listens = new THREE.Group(), one = head(0.118,{ seed:5,n:7,fine:1.5,open:1.6 }); one.position.y = 0.104; listens.add(one); const cloth = new THREE.PlaneGeometry(0.31,0.27,8,8).rotateX(-Math.PI/2), q = cloth.attributes.position; for (let i=0;i<q.count;i++) q.setY(i,0.003+0.003*Math.sin(40*q.getX(i)+25*q.getZ(i))); cloth.computeVertexNormals(); made(listens,tint('#e4ddd0',cloth),plain({ rough:0.95 })); listens.position.set(...LISTENS); own.add(listens);
    Object.assign(wares,{ own,listens,one,lies:[] }); settle(wares); return () => {};
  } });
}
// The `i`th thing he throws, `fine` enough for a hand.
export const thrown = i => i===PUMPKIN ? pumpkin(0.125) : head(0.108,{ seed:i,n:5 });
export function drop(g) { g?.traverse(o=>{ o.geometry?.dispose(); if (o.material && !o.material.map) o.material.dispose(); }); g?.removeFromParent(); }
// How the stall is when one comes: with `right` heads in the crate for the canteen, once somebody has caught them, and with the one that listens, once it has answered.
export function settle(all,right = 0,listens = false) {
  for (const o of all.lies) drop(o); all.lies = []; for (let i=0;i<Math.min(MANY,right);i++) { const one = thrown(i<PUMPKIN || right<=PUMPKIN ? i : i===right-1 ? PUMPKIN : i+1); one.position.set(...spotOf(i)); one.rotation.set(0.5*Math.sin(i),i*1.7,0.4*Math.cos(2*i)); all.own.add(one); all.lies.push(one); } all.listens.visible = listens; all.listens.position.set(...LISTENS);
}
