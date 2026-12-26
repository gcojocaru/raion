// The tools the old man has laid out on the ground: burnt bulbs, an oil can, a hammer with its nails, the plane that is not for sale, and what lies around them. Also as he holds them (../tools.js), and before the camera of the inventory. All in metres.
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { BULB, HAMMER, OIL, PLANE, WANTED } from './stall-goods.js';

const PI = Math.PI, lathe = (points,round) => new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),round);
// A bulb hangs with its thread up: the tip of the glass is at 0, and the contact at LONG.
export const LONG = 0.104;
const PEAR = [[0,0],[0.013,0.003],[0.024,0.012],[0.0295,0.027],[0.0285,0.041],[0.022,0.056],[0.0155,0.068],[0.0132,0.078]], THREAD = [[0.0136,0.074],[0.0142,0.078],[0.0131,0.081],[0.0142,0.084],[0.0131,0.087],[0.0142,0.09],[0.0128,0.094],[0.006,0.101],[0.004,LONG],[0,LONG]];
const OILER = [[0,0],[0.047,0],[0.05,0.004],[0.049,0.03],[0.043,0.04],[0.018,0.055],[0.0085,0.064],[0.0042,0.16],[0.0026,0.186],[0,0.186]];
// The flat outlines, lying down with their length along x.
const flat = (points,deep,hole) => { const s = new THREE.Shape(points.map(p=>new THREE.Vector2(...p))); if (hole) s.holes.push(new THREE.Path(hole.map(p=>new THREE.Vector2(...p)))); return new THREE.ExtrudeGeometry(s,{ depth:deep,bevelEnabled:false }).rotateX(-PI/2); };
const arc = (x,y,r,from,to,n) => Array.from({ length:n+1 },(_,i)=>{ const a = from+(to-from)*i/n; return [x+r*Math.cos(a),y+r*Math.sin(a)]; });
const spanner = () => flat([...arc(-0.082,0,0.017,0.45,2.6,4),[-0.091,0.006],[-0.078,0.006],[-0.078,-0.006],[-0.091,-0.006],...arc(-0.082,0,0.017,-2.6,-0.45,4),...arc(0.082,0,0.021,-2.7,-0.55,4),[0.092,-0.0075],[0.076,-0.0075],[0.076,0.0075],[0.092,0.0075],...arc(0.082,0,0.021,0.55,2.7,4)],0.006);
const blade = teeth => { const p = [[0.24,0.035],[-0.24,0.075],[-0.24,-0.035]]; for (let i=0;i<teeth;i++) { const x = -0.24+0.48*i/teeth; p.push([x+0.24/teeth,-0.043],[x+0.48/teeth,-0.035]); } return flat(p,0.0016); };
const grip = () => flat([[0,0.052],[0.05,0.062],[0.105,0.045],[0.118,0.012],[0.098,-0.012],[0.11,-0.045],[0.08,-0.05],[0.052,-0.038],[0,-0.032]],0.022,[[0.04,0.034],[0.078,0.026],[0.076,-0.008],[0.045,-0.012]]);
const shackle = round => new THREE.TorusGeometry(0.02,0.0042,4,round,PI).rotateX(-PI/2);
const curved = points => new THREE.SplineCurve(points.map(p=>new THREE.Vector2(...p))).getPoints(40).map(p=>[Math.max(0,p.x),p.y]);
const SHAPE = (round,teeth) => ({ pear:() => lathe(teeth>20 ? curved(PEAR) : PEAR,round),thread:() => lathe(teeth>20 ? THREAD : [THREAD[0],THREAD[5],THREAD[7],THREAD[8]],round),oiler:() => lathe(OILER,round+2),spanner,blade:() => blade(teeth),grip,shackle:() => shackle(round),toolcard:() => new THREE.PlaneGeometry(1,1) });
export const TOOL_SHAPES = SHAPE(8,14), FINE_TOOLS = SHAPE(28,46);

// What he has written on the two boxes, one above the other.
function written() {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512; const c = canvas.getContext('2d'); c.fillStyle = '#c9b48c'; c.fillRect(0,0,512,512); c.textAlign = 'center';
  c.fillStyle = '#2a3f73'; c.font = font(76,800); c.fillText('Becuri arse',256,98,470); c.font = font(92,800); c.fillStyle = '#9c2a20'; c.fillText('1 leu',256,208); c.fillStyle = '#2a3f73'; c.font = font(68,800); c.fillText('Caut bune',256,354,470); c.font = font(92,800); c.fillStyle = '#9c2a20'; c.fillText('2 lei',256,464);
  const map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; return map;
}
export function toolMaterials(make = surface) {
  const sheet = { value:written() };
  return {
    // Steel that has lain in a shed: brown where nobody touches it, and bright where the hand and the work are.
    toolsteel:make({ rough:0.42,metal:0.35,age:'float rust = smoothstep(0.42,0.68,cloud(at*31.0)+0.25*cloud(at*140.0)-0.1); paint = mix(paint,vec3(0.17,0.075,0.032)*(0.7+0.6*cloud(at*90.0)),0.85*rust); rough = mix(0.36,0.95,rust);' }),
    beech:make({ rough:0.55,age:'paint *= 0.72+0.4*grain(at*vec2(14.0,190.0))+0.12*cloud(at*vec2(8.0,40.0)); paint = mix(paint,paint*vec3(0.42,0.33,0.26),smoothstep(0.5,0.85,cloud(at*17.0)));' }),
    messing:make({ rough:0.34,metal:0.55,age:'paint = mix(paint,vec3(0.13,0.14,0.085),0.7*smoothstep(0.45,0.75,cloud(at*44.0)));' }),
    // Of the glass one sees the edge. A burnt one (dark by its tone) has a black spot inside.
    bulbglass:Object.assign(make({ rough:0.05,transparent:true,depthWrite:false,side:THREE.DoubleSide,age:'float rim = 1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))), dead = 1.0-paint.r; diffuseColor.a = clamp(0.13+0.62*rim*rim+dead*(0.14+0.9*smoothstep(0.72,0.25,vFace.y+0.3*cloud(at*60.0))),0.0,0.96); paint = mix(vec3(0.8,0.86,0.84),vec3(0.035,0.03,0.028),dead);' }),{ userData:{ noShadow:true } }),
    toolcards:make({ rough:0.9,declare:'uniform sampler2D toolsheet;',uniforms:{ toolsheet:sheet },age:'paint = pow(texture2D(toolsheet,vec2(vFace.x,0.5*vFace.y+step(0.5,1.0-paint.b)*0.5)).rgb,vec3(2.2))*(0.85+0.2*cloud(at*30.0));' })
  };
}

const DEAD = '#141414', GOOD = '#ffffff', STEEL = '#8d8a82', WOOD = '#b58d5a', WIRE = '#b9b2a2';
// A bulb whose tip is at `at`. Turned as `rot` says, about its tip.
export function drawBulb(stock,at,good,rot = [0,0,0]) { stock.add('pear','bulbglass',at,[1,1,1],good ? GOOD : DEAD,rot); stock.add('thread','messing',at,[1,1,1],good ? '#b9a05a' : '#8b7c52',rot); }
// The hammer lies along x with its head at the far end, across.
export function drawHammer(stock,[x,y,z],turn = 0) {
  const c = Math.cos(turn), s = Math.sin(turn), p = (a,b,d) => [x+a*c+d*s,y+b,z-a*s+d*c]; stock.bar('beech',p(-0.15,0.013,0),p(0.02,0.0125,0),0.026,WOOD,'tube'); stock.bar('beech',p(0.02,0.0125,0),p(0.15,0.0135,0),0.019,WOOD,'tube');
  stock.box('toolsteel',p(0.146,0.014,0.004),[0.025,0.026,0.062],STEEL,[0,turn,0]); stock.bar('toolsteel',p(0.146,0.014,0.03),p(0.146,0.014,0.052),0.03,STEEL,'tube'); stock.box('toolsteel',p(0.146,0.014,-0.043),[0.022,0.013,0.036],STEEL,[0,turn,0]);
}
// A nail from its point to its head, along +z.
export function drawNail(stock,at,way,long = 0.045) { const to = at.map((v,i)=>v+way[i]*long), up = to.map((v,i)=>v+way[i]*0.0014); stock.bar('toolsteel',at,to,0.0032,'#a09c92'); stock.bar('toolsteel',to,up,0.0078,'#a09c92','tube'); }
export function drawPlane(stock,[x,y,z],turn = 0) {
  const c = Math.cos(turn), s = Math.sin(turn), p = (a,b,d = 0) => [x+a*c+d*s,y+b,z-a*s+d*c]; stock.box('beech',p(0,0.031),[0.25,0.062,0.064],'#a06b3a',[0,turn,0]); stock.box('metal',p(0.012,0.0628),[0.052,0.001,0.046],'#17120d',[0,turn,0]);
  stock.bar('toolsteel',p(0.006,0.045),p(-0.048,0.128),0.004,STEEL); for (const d of [-0.018,0,0.018]) stock.bar('toolsteel',p(0.006,0.045,d),p(-0.05,0.13,d),0.0175,STEEL); stock.bar('beech',p(0.022,0.05),p(-0.026,0.118),0.03,'#7c4f28'); stock.bar('beech',p(0.094,0.06),p(0.104,0.112),0.026,'#8a5a30','tube'); stock.add('ball','beech',p(0.106,0.12),[0.036,0.034,0.036],'#8a5a30'); stock.bar('beech',p(-0.1,0.06),p(-0.112,0.09),0.024,'#8a5a30','tube');
}
const only = (Stock,materials,draw) => { const stock = new Stock(materials,FINE_TOOLS), g = new THREE.Group(); draw(stock); stock.build(g); return g; };
export const bulbOf = (Stock,materials,good) => only(Stock,materials,s=>{ drawBulb(s,[0,0,0],good); s.bar('toolsteel',[-0.004,0.07,0],[-0.009,0.034,0],0.0009,WIRE); s.bar('toolsteel',[0.004,0.07,0],[0.009,0.034,0],0.0009,WIRE); if (good) s.bar('toolsteel',[-0.009,0.034,0],[0.009,0.034,0],0.0007,WIRE); });
export const hammerOf = (Stock,materials) => only(Stock,materials,s=>drawHammer(s,[0,0,0])), oilerOf = (Stock,materials) => only(Stock,materials,s=>s.add('oiler','toolsteel',[0,0,0],[1,1,1],'#466152')), nailOf = (Stock,materials) => only(Stock,materials,s=>drawNail(s,[0,0,0],[0,0,1]));

// On the sheet, seen by a customer: the wares in front, and behind them what nobody has asked for in years.
export function layTools(stock,{ y },pick) {
  const crate = (x,z,w,d,h,n,good) => {
    stock.box('cardboard',[x,y+0.004,z],[w,0.008,d],'#8f7448'); for (const s of [-1,1]) { stock.box('cardboard',[x+s*w/2,y+h/2,z],[0.006,h,d],'#a98a5c'); stock.box('cardboard',[x,y+h/2,z+s*d/2],[w,h,0.006],'#a98a5c'); }
    for (let i=0;i<n;i++) { const a = 6.3*pick(); drawBulb(stock,[x+(i%4-1.5)*0.074+0.012*(pick()-0.5),y+0.042,z+(Math.floor(i/4)-0.5)*0.105-0.03],good,[-1.25+0.3*pick(),0.5*Math.sin(a),0]); }
    stock.add('toolcard','toolcards',[x,y+h/2,z+d/2+0.004],[w*0.94,h*0.96,1],good ? '#ffffff' : '#ffff00');
  };
  const Z = 0.2; crate(-0.86,Z,0.34,0.24,0.13,8,false); stock.add('oiler','toolsteel',[-0.43,y,Z],[1,1,1],'#466152'); drawHammer(stock,[-0.02,y,Z-0.02],0.12); drawPlane(stock,[0.42,y,Z],0.2); crate(0.88,Z,0.34,0.24,0.13,3,true);
  // The nails lie on a scrap of paper, and some beside it.
  stock.box('cardboard',[-0.03,y+0.002,Z+0.13],[0.15,0.002,0.09],'#cfc3a4',[0,0.2,0]); for (let i=0;i<14;i++) { const a = 6.3*pick(); drawNail(stock,[-0.03+0.09*(pick()-0.5),y+0.006,Z+0.13+0.05*(pick()-0.5)],[Math.cos(a),0,Math.sin(a)]); }
  stock.add('blade','toolsteel',[-0.72,y+0.003,-0.2],[1,1,1],STEEL,[0,0.12,0]); stock.add('grip','beech',[-0.5,y+0.003,-0.225],[1,1,1],'#8a5a30',[0,0.12,0]);
  for (let i=0;i<6;i++) { const k = 0.75+0.13*i; stock.add('spanner','toolsteel',[-0.13+0.062*i,y+0.002,-0.2],[k,1,k],STEEL,[0,PI/2+0.12*(pick()-0.5),0]); }
  for (let i=0;i<3;i++) { const x = 0.42+0.17*i, z = -0.2, t = 0.35*(pick()-0.5), c = Math.cos(t), s = Math.sin(t), p = (a,b,d) => [x+a*c+d*s,y+b,z-a*s+d*c], tone = '#b4934a'; stock.bar('messing',p(0,0.03,-0.06),p(0,0.03,0.045),0.026,tone,'tube'); stock.bar('messing',p(0,0.03,0.045),p(0,0.004,0.056),0.02,tone,'tube'); stock.bar('messing',p(0,0.03,-0.005),p(0,0.085,-0.005),0.018,tone,'tube'); for (const [a,b] of [[0.034,0],[0,0.034]]) stock.bar('messing',p(-a,0.088,-0.005-b),p(a,0.088,-0.005+b),0.011,tone,'tube'); }
  for (const [x,z,t] of [[0.94,-0.24,0.4],[1.05,-0.14,-0.7]]) { stock.box('toolsteel',[x,y+0.012,z],[0.055,0.022,0.045],'#6f6c63',[0,t,0]); stock.add('shackle','toolsteel',[x-0.022*Math.sin(t),y+0.012,z-0.022*Math.cos(t)],[1,1,1],STEEL,[0,t,0]); stock.bar('toolsteel',[x+0.045,y+0.004,z+0.03],[x+0.09,y+0.004,z+0.045],0.006,STEEL); }
  const ware = (one,x,w,deep,h = 0.05,z = Z) => ({ id:one.id,row:0,x,y:y+h/2,z,w,h,deep });
  return Object.assign([ware(BULB,-0.86,0.36,0.26,0.13),ware(OIL,-0.43,0.13,0.13,0.18),ware(HAMMER,-0.02,0.34,0.27,0.03,Z+0.055),ware(PLANE,0.42,0.28,0.15,0.1),ware(WANTED,0.88,0.36,0.26,0.13)],{ seen:{ eye:[1.12,1.22],aim:[0.16,0.06],fov:41 } });
}
