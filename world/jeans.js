// The jeans of the bazaar: pairs on hangers, pairs in piles, and what is sewn, stuck and pinned on them. The cloth is a photo of denim, dyed as each kind is (stall-goods.js),
// and everything a tailor does to it is drawn once, here, for all of them: how dark it is in red, how rubbed in green, and in blue where there is thread. In the same picture are the labels, in their own colours.
import * as THREE from 'three';
import { surface } from './stock.js';
import { HUNG } from './materials.js';
import { font } from './board.js';
import { STALL_WARES } from './stall-goods.js';

// A pair on its hanger and one half of a folded one, in metres: [across, high or deep, thick].
const PAIR = [0.52,1.06,0.1], FOLD = [0.27,0.35,0.021];
// Half the outline of a pair, y metres below the waist: the side, and the inside of the leg from the crotch down.
const CROTCH = 0.27, mix = (a,b,t) => a+(b-a)*t, soft = (a,b,v) => { const t = Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); };
const side = y => y<0.2 ? mix(0.19,0.236,soft(0,0.2,y)) : mix(0.236,0.226,(y-0.2)/0.86), inside = y => mix(0.004,0.036,soft(CROTCH,PAIR[1],y));

// The picture. Every part has its place in it, in pixels, and is drawn in metres from the middle of its upper edge.
const SCALE = 1024, WIDE = 2048, HIGH = 1152, px = v => Math.round(v*SCALE), TILES = [[8,8,PAIR[0],PAIR[1]],[px(PAIR[0])+24,8,PAIR[0],PAIR[1]],[2*px(PAIR[0])+40,8,FOLD[0],FOLD[1]]];
const PATCHES = [['LEVIS','MADE IN USA','W 32  L 34'],['LEWIS','MADE IN U.S.A','W 32  L 32']], cells = new Map(), column = 2*px(PAIR[0])+40+px(FOLD[0])+24;
PATCHES.forEach((_,i)=>cells.set('patch'+i,[column,8+190*i,256,176])); STALL_WARES.forEach(({ id },i)=>cells.set(id,[column+272+(i%2)*184,8+Math.floor(i/2)*132,176,120])); cells.set('size',[column,400,64,384]);
const part = id => { const [x,y,w,h] = cells.get(id); return [x/WIDE,1-(y+h)/HIGH,w/WIDE,h/HIGH]; };

function sew(c,random) {
  const channel = (how,tone) => { c.globalCompositeOperation = how; c.strokeStyle = c.fillStyle = tone; }, both = draw => { for (const s of [-1,1]) draw(s); };
  const line = (points,wide) => { c.lineWidth = wide; c.beginPath(); points.forEach((p,i)=>p.length===4 ? c.quadraticCurveTo(...p) : c[i ? 'lineTo' : 'moveTo'](...p)); c.stroke(); };
  const dark = (points,wide,much) => { channel('multiply',`rgb(${Math.round(255*(1-much))},255,255)`); line(points,wide); }, pale = (points,wide,much) => { channel('lighter',`rgb(${Math.round(50*much)},${Math.round(150*much)},0)`); line(points,wide); };
  const thread = points => { channel('lighter','#00f'); c.setLineDash([0.0042,0.0016]); line(points,0.0017); c.setLineDash([]); };
  // A seam: the edge, its shadow, the ridge that rubs pale beside it, and one or two rows of stitches at the distances `rows`.
  const moved = (points,dx,dy) => points.map(p=>p.map((v,i)=>v+(i%2 ? dy : dx)));
  const seam = (points,rows = [0.004,0.0105],[ax,ay] = [0,1]) => { dark(points,0.007,0.22); dark(points,0.002,0.6); pale(moved(points,ax*0.0072,ay*0.0072),0.007,0.3); for (const r of rows) thread(moved(points,ax*r,ay*r)); };
  const rub = (x,y,rx,ry,much) => { c.save(); c.translate(x,y); c.scale(rx,ry); const g = c.createRadialGradient(0,0,0,0,0,1); g.addColorStop(0,`rgba(40,255,0,${much})`); g.addColorStop(1,'rgba(40,255,0,0)'); channel('lighter',g); c.fillRect(-1,-1,2,2); c.restore(); };
  const rivet = (x,y) => { channel('multiply','rgb(90,255,255)'); c.beginPath(); c.arc(x,y,0.006,0,7); c.fill(); channel('lighter','#00f'); c.beginPath(); c.arc(x,y,0.0036,0,7); c.fill(); };
  const loop = (x,y = 0) => { dark([[x-0.0068,y],[x-0.0068,y+0.05]],0.004,0.5); dark([[x+0.0068,y],[x+0.0068,y+0.05]],0.004,0.5); pale([[x,y+0.004],[x,y+0.046]],0.007,0.4); for (const e of [0.004,0.046]) thread([[x-0.006,y+e],[x+0.006,y+e]]); };
  const down = (from,to,x,n = 24) => Array.from({ length:n+1 },(_,i)=>{ const y = mix(from,to,i/n); return [x(y),y]; });
  const waist = w => { seam([[-w,0.042],[w,0.042]],[-0.005,0.005]); thread([[-w,0.005],[w,0.005]]); dark([[-w,0.0005],[w,0.0005]],0.002,0.5); };
  function on([x,y,w,h],draw) { c.save(); c.beginPath(); c.rect(x-6,y-6,px(w)+12,px(h)+12); c.clip(); channel('source-over','rgb(128,0,0)'); c.fillRect(x-6,y-6,px(w)+12,px(h)+12); c.translate(x+px(w)/2,y); c.scale(SCALE,SCALE); c.lineCap = 'butt'; c.lineJoin = 'round'; draw(); c.restore(); }
  // What front and back have in common: how it hangs, the seams of the legs, and the hem, which the washing has twisted.
  function legs() {
    both(s=>{
      for (let i=0;i<7;i++) { const x = s*mix(0.03,0.2,random()), y = mix(0.22,0.6,random()), long = mix(0.2,0.45,random()), lean = 0.03*(random()-0.5); c.filter = 'blur(5px)'; (i%2 ? dark : pale)([[x,y],[x+lean,y+long/2,x+0.4*lean,Math.min(1.04,y+long)]],0.014,i%2 ? 0.17 : 0.24); c.filter = 'none'; }
      for (let i=0;i<5;i++) { const y = 0.58+0.028*i+0.01*random(), x = s*(0.07+0.03*random()); c.filter = 'blur(2px)'; dark([[x,y],[x+s*0.05,y+0.012,x+s*(0.08+0.04*random()),y-0.004]],0.005,0.24); pale([[x,y+0.007],[x+s*0.05,y+0.019,x+s*0.1,y+0.003]],0.005,0.4); c.filter = 'none'; }
      seam(down(0.042,1.06,y=>s*(side(y)-0.007)),[],[-s,0]); seam(down(CROTCH,1.06,y=>s*(inside(y)+0.007)),[0.004],[s,0]);
      seam([[s*0.02,1.043],[s*0.24,1.043]],[0.002],[0,-1]); for (let x=0.03;x<0.235;x+=0.011) pale([[s*x,1.058],[s*(x+0.007),1.046]],0.004,0.55); dark([[s*0.02,1.059],[s*0.24,1.059]],0.003,0.6);
    });
  }
  on(TILES[0],()=>{
    legs(); both(s=>{
      rub(s*0.125,0.42,0.085,0.24,0.5); rub(s*0.13,0.63,0.07,0.11,0.42);
      // Where it creases when one sits.
      c.filter = 'blur(2px)'; for (let i=0;i<4;i++) { pale([[s*0.035,0.235+0.022*i],[s*0.11,0.215+0.032*i,s*0.2,0.185+0.04*i]],0.007,0.5); dark([[s*0.035,0.243+0.022*i],[s*0.11,0.223+0.032*i,s*0.2,0.193+0.04*i]],0.005,0.25); } c.filter = 'none';
      const mouth = [[s*0.088,0.042],[s*0.1,0.13,s*0.226,0.145]]; c.filter = 'blur(3px)'; dark(moved(mouth,s*0.012,-0.012),0.022,0.4); c.filter = 'none'; seam(mouth,[0.004,0.0105],[-s*0.6,0.8]); rivet(s*0.093,0.053); rivet(s*0.219,0.151); loop(s*0.105);
    });
    // The small pocket nobody knows a use for, on one side only.
    seam([[0.135,0.078],[0.215,0.078]],[0.004]); waist(0.2);
    seam([[0,0.042],[0,CROTCH]],[],[1,0]); for (const x of [0.034,0.041]) thread([[x,0.045],[x,0.16],[x,0.205,0.004,0.222]]); dark([[-0.003,0.045],[-0.003,0.215]],0.006,0.3); rivet(0.003,0.225); dark([[0.022,0.02],[0.036,0.02]],0.003,0.6);
  });
  on(TILES[1],()=>{
    legs(); waist(0.2); both(s=>{
      rub(s*0.12,0.23,0.09,0.09,0.45); rub(s*0.13,0.45,0.07,0.2,0.25); seam([[0,0.118],[s*0.23,0.078]],[0.004,0.0105]); loop(s*0.13);
      const [a,b,t,u,v] = [0.042,0.186,0.137,0.27,0.297], pocket = [[s*a,t],[s*(a+0.004),u],[s*(a+b)/2,v],[s*(b-0.004),u],[s*b,t]]; c.filter = 'blur(3px)'; dark(moved(pocket,0,0.004),0.012,0.35); c.filter = 'none';
      dark(pocket,0.002,0.6); for (const k of [0.95,0.86]) thread(pocket.map(([x,y])=>[s*(a+b)/2+(x-s*(a+b)/2)*k,0.21+(y-0.21)*(k+0.02)])); seam([[s*a,t],[s*b,t]],[0.004,0.013]); rivet(s*(a+0.006),t+0.007); rivet(s*(b-0.006),t+0.007);
      // Everybody sews something of their own on it. Here it is a wave.
      for (const e of [0,0.006]) thread([[s*(a+0.01),0.205+e],[s*(a+0.036),0.175+e,s*(a+b)/2,0.21+e],[s*(b-0.036),0.245+e,s*(b-0.01),0.205+e]]);
    });
    seam([[0,0.042],[0,CROTCH]],[0.004,0.0105],[1,0]); loop(0);
  });
  // Folded, and the waist lies toward the customer, which is the lower edge.
  on(TILES[2],()=>{
    const L = FOLD[1], W = FOLD[0]/2; rub(0,L-0.17,0.12,0.11,0.42); c.filter = 'blur(6px)'; for (let i=0;i<6;i++) { const y = L*random(); (i%2 ? dark : pale)([[-W,y],[0,y+0.02*(random()-0.5),W,y+0.05*(random()-0.5)]],0.012,0.2); } c.filter = 'none';
    seam([[-W,L-0.05],[W,L-0.05]],[-0.005,0.005]); thread([[-W,L-0.012],[W,L-0.012]]); loop(-0.1,L-0.056); seam([[-W,L-0.115],[W,L-0.085]],[0.004,0.0105],[0,-1]);
    const [a,t,u,v] = [0.074,L-0.128,L-0.258,L-0.284], pocket = [[-a,t],[-a+0.004,u],[0,v],[a-0.004,u],[a,t]]; c.filter = 'blur(3px)'; dark(pocket,0.013,0.4); c.filter = 'none'; dark(pocket,0.002,0.6); for (const k of [0.94,0.85]) thread(pocket.map(([x,y])=>[x*k,L-0.205+(y-L+0.205)*k])); seam([[-a,t],[a,t]],[0.004,0.013],[0,-1]); rivet(-a+0.006,t-0.007); rivet(a-0.006,t-0.007);
    for (const e of [0,0.006]) thread([[-a+0.011,L-0.2-e],[-0.036,L-0.17-e,0,L-0.2-e],[0.036,L-0.23-e,a-0.011,L-0.2-e]]); seam([[W-0.012,0],[W-0.012,L]],[0.004],[-1,0]);
  });
}

function print(c,random) {
  const at = (id,draw) => { const [x,y,w,h] = cells.get(id); c.save(); c.translate(x,y); c.globalCompositeOperation = 'source-over'; c.beginPath(); c.rect(-3,-3,w+6,h+6); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle'; draw(w,h); c.restore(); }, fill = (tone,x,y,w,h) => { c.fillStyle = tone; c.fillRect(x,y,w,h); };
  // Leather, or paper that says it is.
  PATCHES.forEach(([name,from,size],i)=>at('patch'+i,(w,h)=>{
    fill(['#a4683a','#b98a52'][i],-3,-3,w+6,h+6); for (let k=0;k<260;k++) fill(k%2 ? '#0000001c' : '#ffffff16',w*random(),h*random(),2+9*random(),2); c.strokeStyle = '#5a2414'; c.lineWidth = 3; c.setLineDash([9,5]); c.strokeRect(9,9,w-18,h-18); c.setLineDash([]);
    c.fillStyle = i ? '#5a2414' : '#8a1f18'; c.font = font(64,900); c.fillText(name,w/2,62,w-44); fill(c.fillStyle,30,98,w-60,4); c.font = font(24,700); c.fillText(from,w/2,120,w-44); c.fillText(size,w/2,148,w-44);
  }));
  // The price, with a felt pen on the lid of a box.
  STALL_WARES.forEach(({ id,lei })=>at(id,(w,h)=>{ fill('#b99a68',-3,-3,w+6,h+6); for (let x=0;x<w;x+=7) fill('#0000000e',x,0,2,h); c.translate(w/2,h/2); c.rotate(0.07*(random()-0.5)); c.fillStyle = '#1b1a22'; c.font = font(88,900); c.fillText(lei,-28,4); c.font = font(38,800); c.fillText('lei',54,20); }));
  at('size',(w,h)=>{ fill('#e9e7dd',-3,-3,w+6,h+6); c.fillStyle = '#1b2a4a'; for (let k=0;k<4;k++) { c.font = font(38,900); c.fillText(k%2 ? '34' : '32',w/2,30+96*k); c.font = font(19,700); c.fillText(k%2 ? 'LUNG' : 'TALIE',w/2,62+96*k); } });
}

function painted() {
  const canvas = document.createElement('canvas'); canvas.width = WIDE; canvas.height = HIGH; const c = canvas.getContext('2d'); let n = 77; const random = () => (n = (n*16807)%2147483647)/2147483647;
  c.fillStyle = 'rgb(128,0,0)'; c.fillRect(0,0,WIDE,HIGH); sew(c,random); print(c,random); const map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; return map;
}
const vec = v => `vec4(${v.map(n=>n.toFixed(5)).join()})`, TILE = TILES.map(([x,y,w,h])=>vec([x/WIDE,1-(y+px(h))/HIGH,px(w)/WIDE,px(h)/HIGH]));
// `extra` of a pair is which part of the picture it shows, how freely it hangs, how much its thread shows with ten times how boiled it is, and how worn it is. Of a label it is its place in the picture.
export const jeansMaterials = () => {
  const prints = { value:painted() }, declare = 'uniform sampler2D prints;';
  return {
    jeans:surface({ map:'denmin_fabric_02.jpg',normal:'denmin_fabric_02_nor.jpg',size:0.26,strength:0.85,depth:1.5,rough:0.95,extra:true,bend:HUNG,uniforms:{ prints },declare,age:`
      vec4 tile = vExtra.x<0.5 ? ${TILE[0]} : vExtra.x<1.5 ? ${TILE[1]} : ${TILE[2]}; vec3 cut = vExtra.x<2.5 ? texture2D(prints,tile.xy+vFace*tile.zw).rgb : vec3(0.5,0.08,0.0);
      vec2 on = at+vec2(3.7,1.9)*floor(vSpot.x*2.0); float boiled = floor(vExtra.z), sewn = fract(vExtra.z), own = dot(shot,vec3(0.333)), much = clamp(vExtra.w*(1.15*cut.g+0.3*cloud(on*9.0)),0.0,1.0);
      paint = mix(paint,(sqrt(diffuseColor.rgb)*vec3(0.62,0.68,0.72)+0.03)*mix(1.0,own,0.8),0.8*much);
      float blot = cloud(on*15.0+3.0*cloud(on*6.0)); paint = mix(paint,vec3(0.5,0.57,0.62)*mix(1.0,own,0.8),boiled*0.85*smoothstep(0.43,0.6,blot));
      paint *= 2.0*cut.r; paint = mix(paint,mix(diffuseColor.rgb*1.6+0.01,vec3(0.5,0.25,0.07),sewn),0.9*cut.b); ripple = 0.35*(vec2(cloud(on*7.0+0.05),cloud(on.yx*7.0))-0.5);` }),
    print:surface({ rough:0.8,extra:true,uniforms:{ prints },declare,age:'paint *= pow(texture2D(prints,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2))*(0.86+0.18*cloud(at*9.0));' })
  };
};

// Two legs that are one down to the crotch, each a flattened tube with the folds in which cloth hangs. What faces inside above the crotch lies in the middle and is never seen.
function pair() {
  const ROWS = 20, ROUND = 16, P = [], index = [];
  for (const s of [-1,1]) { const first = P.length/3; for (let j=0;j<=ROWS;j++) for (let i=0;i<=ROUND;i++) {
    const y = PAIR[1]*(j/ROWS)**1.1, a = 2*Math.PI*i/ROUND, cos = Math.cos(a), sin = Math.sin(a), out = side(y), inner = inside(y), open = soft(CROTCH-0.02,CROTCH+0.03,y), leg = (out+inner)/2+cos*(out-inner)/2, x = mix(cos>0 ? out*cos : 0,leg,open);
    const deep = mix(mix(0.02,0.04,soft(0,0.14,y)),0.03,soft(0.3,0.9,y)), drape = 0.009*soft(0.12,0.5,y)*Math.sin(42*x+5*y+1.3*s)+0.005*Math.sin(21*y+9*x)*soft(0.45,0.6,y)*soft(0.85,0.7,y);
    P.push(s*x,PAIR[1]/2-y,Math.sign(sin)*Math.abs(sin)**0.75*deep+drape*(sin>0 ? 1 : 0.4)); if (j<ROWS && i<ROUND) { const at = first+j*(ROUND+1)+i, b = at+1, c = at+ROUND+1, d = c+1; index.push(...(s>0 ? [at,b,c,b,d,c] : [at,c,b,b,c,d])); }
  } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setIndex(index); g.computeVertexNormals();
  // The seam where each tube closes lies at the side, and is smooth.
  const n = g.attributes.normal; for (let k=0;k<n.count;k+=ROUND+1) { const v = new THREE.Vector3().fromBufferAttribute(n,k).add(new THREE.Vector3().fromBufferAttribute(n,k+ROUND)).normalize(); for (const at of [k,k+ROUND]) n.setXYZ(at,...v); }
  const uv = []; for (let i=0;i<P.length;i+=3) uv.push(P[i]/PAIR[0]+0.5,P[i+1]/PAIR[1]+0.5); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); return g.scale(1/PAIR[0],1/PAIR[1],1/PAIR[2]);
}
// Half of a folded pair: round where the cloth turns, in front and at the back, and soft at the sides. From further off than the counter it has corners, because there are hundreds (`plainer`, squares.js).
const CLOSE = 3.2;
function folded() {
  const [w,d,h] = FOLD, r = h/2-0.003, end = d/2-0.003-r;
  const half = plain => {
    const shape = new THREE.Shape(); shape.moveTo(-end,-r); shape.lineTo(end,-r); shape.absarc(end,0,r,-Math.PI/2,Math.PI/2); shape.lineTo(-end,r); shape.absarc(-end,0,r,Math.PI/2,1.5*Math.PI);
    const g = new THREE.ExtrudeGeometry(shape,{ depth:plain ? w : w-0.012,curveSegments:plain ? 1 : 4,bevelEnabled:!plain,bevelThickness:0.006,bevelSize:0.003,bevelSegments:2 }).translate(0,0,-(plain ? w : w-0.012)/2).rotateY(-Math.PI/2), p = g.attributes.position, uv = g.attributes.uv;
    for (let i=0;i<p.count;i++) uv.setXY(i,p.getX(i)/w+0.5,0.5-p.getZ(i)/d); return g.scale(1/w,1/h,1/d);
  };
  const near = half(false), far = half(true), g = new THREE.BufferGeometry(), n = near.attributes.position.count; for (const name of ['position','normal','uv']) g.setAttribute(name,new THREE.Float32BufferAttribute([...near.attributes[name].array,...far.attributes[name].array],near.attributes[name].itemSize));
  g.setDrawRange(0,n); g.userData.plain = [n,far.attributes.position.count,CLOSE]; return g;
}
export const JEANS_SHAPES = { pair,folded,front:() => new THREE.PlaneGeometry(1,1) };

const cloth = ({ thread,worn,boiled },tile,free = 0) => [tile,free,Math.min(0.99,thread)+boiled,worn], label = (stock,id,at,[w,h],turn) => stock.add('front','print',at,[w,h,1],'#ffffff',turn,part(id));
// One pair by its clips on a hanger at the height `y`, seen from the front or from the back.
export function hang(stock,ware,[x,y,z],back,turn,i) {
  const c = Math.cos(turn), s = Math.sin(turn), to = (a,up,b) => [x+c*a+s*b,y+up,z-s*a+c*b]; stock.bar('metal',to(0,0,0),to(0,-0.045,0),0.006,'#8d8d86'); stock.bar('metal',to(-0.19,-0.045,0),to(0.19,-0.045,0),0.008,'#8d8d86');
  for (const e of [-0.15,0.15]) stock.box('metal',to(e,-0.063,0),[0.03,0.042,0.034],'#b3b3ac',[0,turn,0]);
  stock.add('pair','jeans',to(0,-0.07-PAIR[1]/2,0),PAIR,ware.dye,[0,turn,0],cloth(ware,+back,0.14)); if (back) label(stock,'patch'+i%2,to(0.082,-0.098,0.0345),[0.076,0.05],[0,turn,0]); else stock.add('ball','metal',to(0.002,-0.09,0.029),[0.017,0.017,0.01],'#a08a63',[0,turn,0]);
}
// A pile of them, and how high it is.
function pile(stock,ware,x,y,z,n,pick,i) {
  let up = y; for (let k=0;k<n;k++) { const dx = 0.014*(pick()-0.5), dz = 0.024*(pick()-0.5), turn = 0.09*(pick()-0.5); for (const half of [0,1]) stock.add('folded','jeans',[x+dx,up+FOLD[2]*(half+0.5),z+dz+(half ? 0 : 0.004)],[FOLD[0],FOLD[2],FOLD[1]],ware.dye,[0,turn,0],cloth(ware,half ? 2 : 3)); up += 2*FOLD[2];
    if (k===n-1) { const c = Math.cos(turn), s = Math.sin(turn), on = (a,b) => [x+dx+c*a+s*b,up+0.001,z+dz-s*a+c*b]; label(stock,'patch'+i%2,on(0.072,0.151),[0.076,0.046],[-Math.PI/2,0,turn]); if (i%3===0) label(stock,'size',on(-0.045,-0.07),[0.028,0.168],[-Math.PI/2,0,turn]); } }
  return up-y;
}
// One pair, folded, as it is photographed for the inventory (../tools/pockets-studio.js).
export const foldedPair = (stock,ware,i) => pile(stock,ware,0,0,0,1,()=>0.5,3*i+1);
// The whole stall. It answers with where each kind lies, for whoever looks at the goods (../kiosk.js).
export function layJeans(stock,{ w,y,back },pick) {
  const wide = w/STALL_WARES.length, wares = STALL_WARES.map((ware,i)=>{
    const x = (i-2)*wide*0.985; let high = 0;
    for (const s of [-1,1]) { const at = x+s*0.144; pile(stock,ware,at,y,-0.22,4+Math.floor(3*pick()),pick,2*i+(s>0)); high = Math.max(high,pile(stock,ware,at,y,0.17,2+Math.floor(2.5*pick()),pick,2*i+(s>0)+1)); }
    stock.box('cardboard',[x,y+0.04,0.4],[0.118,0.08,0.004],'#a98a5c',[-0.3,0,0]); label(stock,ware.id,[x,y+0.041,0.4035],[0.114,0.077],[-0.3,0,0]);
    // The frame around it stands before the piles, and as one looks down it has to be this high to go around those at the back.
    return { id:ware.id,row:0,x,y:y+0.21,z:0.36,w:0.57,h:0.37,top:y+high };
  });
  // The seller stands before the middle of the rail, so nothing hangs there.
  stock.bar('metal',[-w/2,2.03,back+0.05],[w/2,2.03,back+0.05],0.022,'#6b675e','tube'); [[0,-1.32,0],[2,-0.87,1],[1,-0.42,0],[3,0.42,1],[4,0.87,0],[0,1.32,1]].forEach(([k,x,turned],i)=>hang(stock,STALL_WARES[k],[x,2.03,back+0.06],!!turned,0.16*(pick()-0.5),i));
  // One more on the pipe at each side of the roof, for whoever comes along the street.
  for (const [k,s] of [[2,-1],[0,1]]) hang(stock,STALL_WARES[k],[s*w/2,2.22,-0.64],s<0,s*Math.PI/2,k);
  // The tape everybody is measured with, over the pile in the middle.
  const top = wares[2].top+0.004; stock.box('enamel',[-0.2,top,0.17],[0.018,0.002,0.36],'#d9b82f'); stock.box('enamel',[-0.2,(top+y)/2,0.352],[0.018,top-y,0.002],'#d9b82f'); stock.box('enamel',[-0.19,y+0.002,0.41],[0.018,0.002,0.1],'#d9b82f',[0,0.3,0]);
  return wares;
}
