// The leather stall of the bazaar: jackets on hangers and folded in piles, caps, and wallets. The hide is a photo, dyed as each kind is (stall-goods.js), and what is sewn into it is drawn once, here, for all of them:
// how dark it is in red, how rubbed in green, and in blue where there is metal. In the same picture are the labels and the prices, in their own colours, as with the jeans (jeans.js).
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { LEATHER } from './stall-goods.js';

// In metres: a panel of the front or the back, the sleeve laid flat, the collar, the jacket folded, the crown of a cap from its rim to the middle, and a wallet.
const PANEL = [0.5,0.66], SLEEVE = [0.26,0.56], COLLAR = [0.26,0.08], FOLDED = [0.42,0.46], CROWN = [0.4,0.2], WALLET = [0.24,0.2], DEEP = 0.055;
const SCALE = 1000, WIDE = 2048, HIGH = 1024, px = v => Math.round(v*SCALE), ALL = [2*PANEL[0]+SLEEVE[0]+0.04,PANEL[1]], TILES = [[8,8,...ALL],[1324,8,...FOLDED],[1324,484,...CROWN],[1760,8,...WALLET]];
const cells = new Map([['label',[1760,224,240,120]],['tag',[1760,360,120,180]],['photo',[1896,360,132,180]],...LEATHER.map(({ id },i)=>[id,[8+192*i,700,176,120]])]);
const part = id => { const [x,y,w,h] = cells.get(id); return [x/WIDE,1-(y+h)/HIGH,w/WIDE,h/HIGH]; }, mix = (a,b,t) => a+(b-a)*t, soft = (a,b,v) => { const t = Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); };

function sew(c,random) {
  const channel = (how,tone) => { c.globalCompositeOperation = how; c.strokeStyle = c.fillStyle = tone; }, both = draw => { for (const s of [-1,1]) draw(s); };
  const line = (points,wide) => { c.lineWidth = wide; c.beginPath(); points.forEach((p,i)=>p.length===4 ? c.quadraticCurveTo(...p) : c[i ? 'lineTo' : 'moveTo'](...p)); c.stroke(); };
  const dark = (points,wide,much) => { channel('multiply',`rgb(${Math.round(255*(1-much))},255,255)`); line(points,wide); }, pale = (points,wide,much) => { channel('lighter',`rgb(${Math.round(90*much)},${Math.round(150*much)},0)`); line(points,wide); };
  const moved = (points,dx,dy) => points.map(p=>p.map((v,i)=>v+(i%2 ? dy : dx))), blurred = (much,draw) => { c.filter = `blur(${much}px)`; draw(); c.filter = 'none'; };
  // A seam: a groove, the light on its edge, and a row of stitches in the colour of the hide.
  const seam = (points,[ax,ay] = [0,1],rows = [0.006]) => { blurred(2,()=>dark(points,0.011,0.3)); dark(points,0.0024,0.75); pale(moved(points,ax*0.0045,ay*0.0045),0.004,0.6); c.setLineDash([0.0045,0.003]); for (const r of rows) dark(moved(points,ax*r,ay*r),0.0015,0.6); c.setLineDash([]); };
  // Teeth of metal between two edges, and the tab that opens it.
  const zip = (from,to,tab = true) => { dark([from,to],0.017,0.55); channel('lighter','#00f'); c.setLineDash([0.0028,0.0018]); line([from,to],0.007); c.setLineDash([]); if (tab) { channel('source-over','rgb(150,0,255)'); line([from,[from[0]+0.002,from[1]+0.022]],0.0075); } };
  const stud = (x,y) => { dark([[x-0.004,y+0.002],[x+0.004,y+0.002]],0.014,0.6); channel('source-over','rgb(140,0,255)'); c.beginPath(); c.arc(x,y,0.0055,0,7); c.fill(); };
  const creases = (n,x0,x1,y0,y1,long,lean = 0.5) => { for (let i=0;i<n;i++) { const x = mix(x0,x1,random()), y = mix(y0,y1,random()), l = long*(0.5+random()), d = lean*(random()-0.5)*l, way = [[x,y],[x+l*0.5,y+d+0.012*(random()-0.5),x+l,y+d]]; blurred(3,()=>{ dark(way,0.009,0.3); pale(moved(way,0,0.008),0.008,0.55); }); } };
  const rib = (w,y0,y1) => { dark([[-w,(y0+y1)/2],[w,(y0+y1)/2]],y1-y0,0.25); for (let x=-w;x<w;x+=0.0065) { dark([[x,y0],[x,y1]],0.0026,0.5); pale([[x+0.003,y0],[x+0.003,y1]],0.002,0.25); } seam([[-w,y0],[w,y0]],[0,-1]); };
  const area = (x,y,[w,h],draw) => { c.save(); c.beginPath(); c.rect(x-5,y-5,px(w)+10,px(h)+10); c.clip(); channel('source-over','rgb(128,0,0)'); c.fillRect(x-5,y-5,px(w)+10,px(h)+10); c.translate(x+px(w)/2,y); c.scale(SCALE,SCALE); c.lineJoin = 'round'; draw(); c.restore(); };
  const [X,Y] = TILES[0], lapels = (v,out,low) => both(s=>{
    const edge = [[0,v],[s*0.07,0]], flap = [[s*0.004,v],[s*out,low],[s*(out-0.022),low-0.03],[s*(out+0.012),low-0.05],[s*0.1,0]]; c.save(); c.beginPath(); c.moveTo(0,v); for (const p of flap) c.lineTo(...p); c.lineTo(s*0.07,0); c.closePath(); blurred(5,()=>dark([...flap],0.02,0.5)); channel('lighter','rgb(16,26,0)'); c.fill(); c.restore();
    seam(flap,[-s*0.7,-0.5]); dark(edge,0.004,0.7); stud(s*(out-0.013),low-0.012);
  });
  const chest = () => { channel('source-over','rgb(38,0,0)'); c.beginPath(); c.moveTo(-0.07,0); c.lineTo(0,0.2); c.lineTo(0.07,0); c.fill(); };
  // The front.
  area(X,Y,PANEL,()=>{
    creases(16,-0.2,0.12,0.2,0.55,0.1); both(s=>{ blurred(8,()=>{ pale([[s*0.13,0.1],[s*0.15,0.3,s*0.12,0.5]],0.05,0.35); dark([[s*0.225,0.1],[s*0.225,0.6]],0.03,0.4); }); seam([[s*0.165,0.03],[s*0.15,0.16,s*0.225,0.25]],[-s,0],[0.006,0.012]); seam([[s*0.09,0.1],[s*0.165,0.115]],[0,1]); });
    chest(); lapels(0.2,0.118,0.115); zip([0,0.2],[0,0.565]); both(s=>{ dark([[s*0.014,0.2],[s*0.014,0.565]],0.002,0.6); zip([s*0.115,0.4],[s*0.17,0.5]); seam([[s*0.1,0.395],[s*0.158,0.51]],[-s,0.3]); seam([[s*0.185,0.515],[s*0.13,0.39]],[s,0]); stud(s*0.17,0.052); seam([[s*0.12,0.045],[s*0.2,0.062]],[0,1],[]); }); zip([-0.155,0.215],[-0.075,0.235]); rib(0.25,0.575,0.66);
  });
  // The back.
  area(X+px(PANEL[0])+20,Y,PANEL,()=>{
    creases(20,-0.2,0.1,0.2,0.56,0.14,0.3); blurred(9,()=>{ pale([[-0.12,0.1],[0,0.13,0.12,0.1]],0.05,0.4); both(s=>dark([[s*0.225,0.1],[s*0.225,0.6]],0.03,0.4)); });
    seam([[-0.25,0.14],[0,0.185,0.25,0.14]],[0,1],[0.006,0.012]); seam([[0,0.165],[0,0.575]],[1,0]); both(s=>{ seam([[s*0.165,0.03],[s*0.15,0.16,s*0.225,0.25]],[-s,0]); seam([[s*0.12,0.18],[s*0.15,0.4,s*0.13,0.575]],[-s,0]); }); rib(0.25,0.575,0.66);
  });
  // A sleeve, cut open along its inside.
  area(X+2*px(PANEL[0])+40,Y,SLEEVE,()=>{ creases(9,-0.13,0.03,0.17,0.32,0.1,0.8); creases(5,-0.13,0.03,0.4,0.5,0.08,0.3); blurred(8,()=>pale([[0,0],[0,0.5]],0.05,0.35)); seam([[-0.045,0],[-0.045,0.5]],[1,0]); zip([-0.03,0.5],[-0.03,0.41]); rib(0.13,0.505,0.56); });
  area(X+2*px(PANEL[0])+40,Y+px(SLEEVE[1])+16,COLLAR,()=>{ blurred(4,()=>pale([[-0.13,0.012],[0.13,0.012]],0.016,0.6)); for (const y of [0.064,0.071]) { c.setLineDash([0.0045,0.003]); dark([[-0.13,y],[0.13,y]],0.0015,0.6); c.setLineDash([]); } dark([[-0.13,0.079],[0.13,0.079]],0.004,0.6); });
  // Folded, and the collar lies toward the customer, which is the lower edge: so everything is drawn upside down.
  area(TILES[1][0],TILES[1][1],FOLDED,()=>{
    const [w,h] = FOLDED; c.translate(0,h); c.scale(1,-1); creases(14,-0.18,0.06,0.2,0.42,0.12,0.6); both(s=>blurred(7,()=>dark([[s*0.2,0],[s*0.2,h]],0.03,0.35)));
    chest(); lapels(0.2,0.13,0.125); zip([0,0.2],[0,h]); zip([-0.17,0.235],[-0.07,0.26]); both(s=>{ seam([[s*0.18,0.03],[s*0.16,0.14,s*0.21,0.22]],[-s,0]); seam([[s*0.1,0.29],[s*0.12,h]],[s,0]); }); blurred(6,()=>dark([[-w/2,h-0.01],[w/2,h-0.01]],0.04,0.4));
  });
  // Eight wedges meet in the middle of a cap. Its lowest part is the peak and the band.
  area(TILES[2][0],TILES[2][1],CROWN,()=>{ const [w,h] = CROWN; for (let i=0;i<=8;i++) seam([[-w/2+w*i/8,0],[-w/2+w*i/8,h*0.76]],[1,0]); creases(18,-w/2,w/2,0.02,0.14,0.05,1); blurred(5,()=>pale([[-w/2,0.06],[w/2,0.06]],0.03,0.4)); seam([[-w/2,h*0.77],[w/2,h*0.77]],[0,1]); });
  area(TILES[3][0],TILES[3][1],WALLET,()=>{ const [w,h] = WALLET; blurred(5,()=>dark([[-w/2,0],[w/2,0],[w/2,h],[-w/2,h],[-w/2,0]],0.02,0.5)); c.setLineDash([0.008,0.005]); dark([[-w/2+0.012,0.012],[w/2-0.012,0.012],[w/2-0.012,h-0.012],[-w/2+0.012,h-0.012],[-w/2+0.012,0.012]],0.0028,0.6); c.setLineDash([]); creases(7,-w/2,w/4,0.03,h-0.03,0.07);
    // A ship is pressed into it: nobody in the trade has seen the sea.
    dark([[-0.05,0.125],[-0.036,0.145],[0.036,0.145],[0.05,0.125],[-0.05,0.125]],0.004,0.7); dark([[0,0.12],[0,0.045]],0.003,0.7); dark([[0.006,0.05],[0.04,0.112],[0.006,0.112],[0.006,0.05]],0.003,0.7); dark([[-0.006,0.06],[-0.034,0.112],[-0.006,0.112],[-0.006,0.06]],0.003,0.7); stud(0,0.182); });
}

function print(c,random) {
  const at = (id,draw) => { const [x,y,w,h] = cells.get(id); c.save(); c.translate(x,y); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.rect(-3,-3,w+6,h+6); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle'; draw(w,h); c.restore(); }, fill = (tone,x,y,w,h) => { c.fillStyle = tone; c.fillRect(x,y,w,h); }, text = (says,x,y,size,tone,wide) => { c.fillStyle = tone; c.font = font(size,900); c.fillText(says,x,y,wide); };
  at('label',(w,h)=>{ fill('#e8e2d0',-3,-3,w+6,h+6); for (let y=0;y<h;y+=4) fill('#0000000c',0,y,w,1.5); for (const [i,tone] of ['#2f7a4a','#f0ece0','#b3261e'].entries()) fill(tone,14,16+29*i,22,29); text('ITALLA',138,48,58,'#1b1a22',180); text('GENUINE LEDER',138,92,24,'#1b1a22',180); });
  at('tag',(w,h)=>{ fill('#d9c08a',-3,-3,w+6,h+6); c.fillStyle = '#3a2a1c'; c.beginPath(); c.arc(w/2,18,7,0,7); c.fill(); text('100%',w/2,66,40,'#7a2016',w-16); text('PIELE',w/2,106,34,'#7a2016',w-16); text('ISTANBUL',w/2,150,20,'#3a2a1c',w-16); });
  // The lady who comes with every wallet.
  at('photo',(w,h)=>{ const g = c.createLinearGradient(0,0,w,h); g.addColorStop(0,'#8fb0bd'); g.addColorStop(1,'#d8c7a2'); fill('#f3efe4',-3,-3,w+6,h+6); fill(g,8,8,w-16,h-16); const oval = (tone,x,y,rx,ry) => { c.fillStyle = tone; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,7); c.fill(); };
    c.save(); c.beginPath(); c.rect(8,8,w-16,h-16); c.clip(); oval('#5a3320',66,78,42,46); oval('#5a3320',66,108,46,34); oval('#b23a52',66,178,48,42); fill('#e2b08e',57,104,18,34); oval('#ecbd9b',66,82,25,32); oval('#5a3320',66,53,29,15); for (const s of [-1,1]) { oval('#2b2320',66+s*10,80,3.4,3); c.strokeStyle = '#4a2c1c'; c.lineWidth = 2.4; c.beginPath(); c.arc(66+s*10,77,7,3.7,5.7); c.stroke(); } c.strokeStyle = '#a8283a'; c.lineWidth = 4; c.beginPath(); c.arc(66,90,9,0.5,2.64); c.stroke(); c.restore(); });
  // The price, with a felt pen on the lid of a box.
  LEATHER.forEach(({ id,lei })=>at(id,(w,h)=>{ const big = lei>99; fill('#b99a68',-3,-3,w+6,h+6); for (let x=0;x<w;x+=7) fill('#0000000e',x,0,2,h); c.translate(w/2,h/2); c.rotate(0.07*(random()-0.5)); text(lei,big ? -26 : -24,4,big ? 60 : 88,'#1b1a22'); text('lei',big ? 62 : 50,big ? 13 : 18,big ? 28 : 38,'#1b1a22'); }));
}

function painted() {
  const canvas = document.createElement('canvas'); canvas.width = WIDE; canvas.height = HIGH; const c = canvas.getContext('2d'); let n = 41; const random = () => (n = (n*16807)%2147483647)/2147483647;
  c.fillStyle = 'rgb(128,0,0)'; c.fillRect(0,0,WIDE,HIGH); sew(c,random); print(c,random); const map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; return map;
}
const TILE = TILES.map(([x,y,w,h])=>`vec4(${[x/WIDE,1-(y+px(h))/HIGH,px(w)/WIDE,px(h)/HIGH].map(n=>n.toFixed(5)).join()})`);
// `extra` of something of leather is which part of the picture it shows, how rubbed it is, and how much the gloss of a new one is still on it. Of a label it is its place in the picture.
export const leatherMaterials = () => {
  const prints = { value:painted() }, declare = 'uniform sampler2D prints;';
  return {
    hide:surface({ map:'brown_leather.jpg',normal:'brown_leather_nor.jpg',size:0.34,strength:0.55,depth:0.9,rough:0.42,extra:true,uniforms:{ prints },declare,age:`
      vec4 tile = vExtra.x<0.5 ? ${TILE[0]} : vExtra.x<1.5 ? ${TILE[1]} : vExtra.x<2.5 ? ${TILE[2]} : ${TILE[3]}; vec3 cut = texture2D(prints,tile.xy+vFace*tile.zw).rgb;
      vec2 on = at+vec2(3.1,1.7)*floor(vSpot.x*2.0); float blot = cloud(on*13.0); paint *= (0.72+0.5*blot)*2.0*cut.r;
      paint += (sqrt(diffuseColor.rgb)*0.2+0.012)*cut.g*(0.35+0.65*vExtra.y); paint = mix(paint,sqrt(diffuseColor.rgb)*0.42,0.35*vExtra.y*smoothstep(0.5,0.85,cloud(on*31.0)));
      paint = mix(paint,vec3(0.52,0.49,0.42),cut.b); shine = max(shine,0.85*cut.b); rough = mix(0.5-0.17*vExtra.z+0.16*(1.0-blot),0.3,cut.b); ripple = 0.16*(vec2(cloud(on*9.0+0.07),cloud(on.yx*9.0))-0.5);` }),
    tag:surface({ rough:0.8,extra:true,uniforms:{ prints },declare,age:'paint *= pow(texture2D(prints,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2))*(0.86+0.18*cloud(at*9.0));' })
  };
};

// --- Shapes, in metres ---
// Points on a grid that are smooth where two edges meet.
export function solid(sheets) {
  const P = [], U = [], index = []; for (const { rows,cols,at,flip } of sheets) { const first = P.length/3; for (let j=0;j<=rows;j++) for (let i=0;i<=cols;i++) { const [x,y,z,u,v] = at(i/cols,j/rows); P.push(x,y,z); U.push(u,v); if (j<rows && i<cols) { const a = first+j*(cols+1)+i, b = a+1, c = a+cols+1, d = c+1; index.push(...(flip ? [a,b,c,b,d,c] : [a,c,b,b,c,d])); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(index); g.computeVertexNormals();
  const n = g.attributes.normal, met = new Map(); for (let i=0;i<n.count;i++) { const key = [0,1,2].map(k=>Math.round(P[3*i+k]*5000)).join(); met.set(key,[...(met.get(key) ?? []),i]); } for (const all of met.values()) if (all.length>1) { const v = new THREE.Vector3(); for (const i of all) v.add(new THREE.Vector3().fromBufferAttribute(n,i)); v.normalize(); for (const i of all) n.setXYZ(i,...v); } return g;
}
// Half as wide as a jacket is y metres below the neck: the slope of the shoulder, the side, and the knitted band that draws it in.
const side = y => y<0.06 ? mix(0.07,0.205,(y/0.06)**0.8) : y<0.25 ? mix(0.205,0.236,soft(0.06,0.25,y)) : y<0.56 ? mix(0.236,0.226,(y-0.25)/0.31) : mix(0.226,0.196,soft(0.56,0.6,y));
const deepAt = y => mix(0.034,DEEP,soft(0,0.18,y))-0.012*soft(0.55,0.62,y), along = (panel,u,y) => [(panel*(PANEL[0]+0.02)+u)/ALL[0],1-y/ALL[1]];
function coat() {
  const shell = s => ({ rows:11,cols:10,flip:s<0,at(i,j) { const y = PANEL[1]*[0,0.03,0.09,0.2,0.34,0.48,0.62,0.76,0.86,0.9,0.95,1][Math.round(11*j)], a = Math.PI*(1-i), x = side(y)*Math.cos(a), deep = Math.sin(a)**0.7*deepAt(y), fall = 0.005*Math.sin(38*x+9*y)*soft(0.2,0.5,y)*Math.sin(a); return [x,-y,s*(deep+fall),...along(+(s<0),PANEL[0]/2+(s<0 ? -x : x),y)]; } });
  // The arm hangs down and a little forward, and is widest at the shoulder.
  const arm = s => ({ rows:7,cols:9,flip:s<0,at(i,j) { const t = j, a = 2*Math.PI*i+Math.PI, r = mix(0.078,0.05,t**0.7)*(t>0.88 ? 0.86 : 1), x = 0.188+0.1*Math.sin(Math.min(1,1.5*t)*Math.PI/2), y = 0.052+0.55*t, top = 1-0.72*soft(0.12,0,t), z = 0.004+0.03*t*t; return [s*(x+r*0.82*top*Math.cos(a)),-y+0.03*Math.cos(a)*soft(0.2,0,t)*-1,z+r*0.86*Math.sin(a)*mix(0.8,1,t),(2*(PANEL[0]+0.02)+SLEEVE[0]*i)/ALL[0],1-(SLEEVE[1]*t)/ALL[1]]; } });
  // The collar stands around the neck, turns, and lies down on the shoulders.
  const neck = { rows:3,cols:12,flip:true,at(i,j) { const turn = mix(-0.62*Math.PI,0.62*Math.PI,i), [r,y] = [[0.066,-0.012],[0.07,0.03],[0.084,0.03],[0.118,-0.03]][Math.round(3*j)]; return [r*1.05*Math.sin(turn),y,-r*0.62*Math.cos(turn)+0.004,(2*(PANEL[0]+0.02)+COLLAR[0]*i)/ALL[0],1-(SLEEVE[1]+0.016+COLLAR[1]*(0.15+0.8*j))/ALL[1]]; } };
  return solid([shell(1),shell(-1),arm(1),arm(-1),neck]);
}
// Something soft that lies flat, one by one by one: a folded jacket, or a wallet.
// From the middle it goes out to where the edge begins, and then around that, half a circle down to the ground.
export const lying = (face = (u,v)=>[u,v],n = 10) => { const at = [0,0.36,0.68,0.78,0.89,1], put = t => { const k = Math.round(10*t)-5; return Math.sign(k)*at[Math.abs(k)]; };
  return solid([{ rows:n,cols:n,at(i,j) { const a = put(i), b = put(j), edge = Math.max(Math.abs(a),Math.abs(b)), turn = Math.PI*Math.max(0,edge-0.68)/0.32, out = edge<0.68 ? edge/0.68*0.92 : 0.92+0.08*Math.sin(turn), k = edge ? out/edge/(((a/edge)**10+(b/edge)**10)**0.1) : 0; return [a*k/2,(0.5+0.5*Math.cos(turn))*(0.94+0.06*Math.cos(4*a+1)*Math.cos(3*b)),b*k/2,...face(a*k/2+0.5,0.5-b*k/2)]; } }]); };
// A cap for a head that is not in it: round, wide and low, sunk in a little on top, with the peak in front.
const cap = () => solid([
  { rows:5,cols:16,flip:true,at(i,j) { const a = 2*Math.PI*i, up = Math.PI/2*j, out = Math.cos(up)**0.8+0.14*Math.sin(Math.PI*Math.min(1,1.5*j)); return [0.1*out*Math.sin(a),0.012+0.075*Math.sin(up)**0.8-0.01*soft(0.75,1,j)-0.012*Math.cos(a)*Math.sin(Math.PI*j),0.12*out*Math.cos(a)+0.012*j,i,0.24+0.76*j]; } },
  { rows:2,cols:10,flip:true,at(i,j) { const a = 1.15*(2*i-1), reach = 0.048*Math.cos(a/1.15*Math.PI/2)*(1-j); return [(0.098+0.2*reach)*Math.sin(a),0.02-0.014*(1-j)-0.3*reach,0.112*Math.cos(a)+reach,0.2+0.6*i,0.02+0.18*j]; } }
]);
export const LEATHER_SHAPES = { coat,lying:()=>lying(),cap,face:() => new THREE.PlaneGeometry(1,1) };

const label = (stock,id,at,[w,h],turn) => stock.add('face','tag',at,[w,h,1],'#ffffff',turn,part(id));
// A jacket on its hanger at the height `y`, looking along +z before it is turned.
export function hangJacket(stock,ware,[x,y,z],turn,priced) {
  const c = Math.cos(turn), s = Math.sin(turn), to = (a,up,b) => [x+c*a+s*b,y+up,z-s*a+c*b]; stock.bar('metal',to(0,0.004,0),to(0,-0.075,0),0.005,'#8d8d86'); for (const e of [-1,1]) stock.bar('wood',to(0,-0.075,0),to(e*0.075,-0.092,0),0.022,'#a5825a');
  stock.add('coat','hide',to(0,-0.085,0),[1,1,1],ware.dye,[0,turn,0],[0,ware.worn,ware.gloss,0]); if (priced) { stock.bar('linen',to(0.004,-0.3,0.058),to(0.03,-0.34,0.062),0.0025,'#d8d2c2'); label(stock,'tag',to(0.036,-0.375,0.066),[0.05,0.075],[0,turn,0.15]); }
}
// One folded on the last, and how high the pile is.
export function foldJackets(stock,ware,x,y,z,n,pick) {
  let up = y; for (let k=0;k<n;k++) { const high = 0.05+0.008*pick(), turn = 0.12*(pick()-0.5), dx = 0.016*(pick()-0.5); stock.add('lying','hide',[x+dx,up-0.004,z],[FOLDED[0],high,FOLDED[1]*0.86],ware.dye,[0,turn,0],[1,ware.worn,ware.gloss,0]); up += high-0.006; if (k===n-1) label(stock,'label',[x+dx+0.13*Math.sin(turn),up+0.0045,z+0.135],[0.058,0.029],[-Math.PI/2,0,turn]); } return up-y;
}
export const drawCap = (stock,ware,[x,y,z],turn = 0) => stock.add('cap','hide',[x,y,z],[1.12,1.12,1.12],ware.dye,[0,turn,0],[2,ware.worn,ware.gloss,0]);
export const drawWallet = (stock,ware,[x,y,z],turn = [0,0,0]) => stock.add('lying','hide',[x,y,z],[0.115,0.02,0.093],ware.dye,turn,[3,ware.worn,ware.gloss,0]);
// Open, with the photo in its window.
export function openWallet(stock,ware,[x,y,z],turn = 0) { const c = Math.cos(turn), s = Math.sin(turn), to = (a,up,b) => [x+c*a+s*b,y+up,z-s*a+c*b]; for (const e of [-1,1]) stock.add('lying','hide',to(e*0.0575,0,0),[0.113,0.012,0.093],ware.dye,[0,turn,0],[3,ware.worn,ware.gloss,0]); label(stock,'photo',to(-0.058,0.0125,0),[0.052,0.071],[-Math.PI/2,0,turn]); }

// The whole stall. It answers with where each kind lies, for whoever looks at the goods (../kiosk.js).
export function layLeather(stock,{ w,y,back },pick) {
  const wide = w/LEATHER.length, jackets = LEATHER.filter(l=>l.wears?.[0]==='jacket'), wares = LEATHER.map((ware,i)=>{
    const x = (i-2)*wide*0.985; let high = 0.14;
    if (jackets.includes(ware)) { high = foldJackets(stock,ware,x,y,-0.2,3+Math.floor(2*pick()),pick); foldJackets(stock,ware,x,y,0.15,1+(i%2),pick); }
    else if (ware.wears) { stock.box('cardboard',[x,y+0.06,-0.2],[0.5,0.12,0.3],'#a98a5c'); for (const [a,up,b,turn] of [[-0.135,0.12,-0.19,0.25],[0.13,0.12,-0.2,-0.2],[-0.15,0,0.13,0.35],[0.13,0,0.15,-0.3]]) drawCap(stock,ware,[x+a,y+up,b],turn); high = 0.22; }
    // The wallets stand in the lid of a box, one behind the other, and one lies open before them.
    else { stock.box('cardboard',[x,y+0.012,-0.12],[0.44,0.024,0.36],'#a98a5c'); for (const e of [-1,1]) stock.box('cardboard',[x+e*0.22,y+0.03,-0.12],[0.006,0.06,0.36],'#8f7348'); for (let r=0;r<3;r++) for (let k=0;k<3;k++) drawWallet(stock,{ ...ware,dye:['#2a1a12',ware.dye,'#181413'][(r+k)%3] },[x+(k-1)*0.137,y+0.026+0.02*(2-r),-0.23+0.11*r],[0.5,0.1*(pick()-0.5),0]); openWallet(stock,ware,[x+0.02,y+0.002,0.19],-0.12); }
    stock.box('cardboard',[x,y+0.04,0.4],[0.118,0.08,0.004],'#a98a5c',[-0.3,0,0]); label(stock,ware.id,[x,y+0.041,0.4035],[0.114,0.077],[-0.3,0,0]);
    return { id:ware.id,row:0,x,y:y+high/2,z:0.02,w:0.57,h:high,deep:0.8 };
  });
  // The seller stands before the middle of the rail, so nothing hangs there. One more hangs at each side of the roof, for whoever comes along the street.
  stock.bar('metal',[-w/2,2.03,back+0.05],[w/2,2.03,back+0.05],0.022,'#6b675e','tube'); [[0,-1.3],[1,-0.76],[2,0.7],[0,1.26]].forEach(([k,x],i)=>hangJacket(stock,jackets[k],[x,2.03,back+0.08],0.24*(pick()-0.5),i%2===0));
  for (const [k,s] of [[2,-1],[1,1]]) hangJacket(stock,jackets[k],[s*w/2,2.2,-0.62],s*Math.PI/2,true); return wares;
}
