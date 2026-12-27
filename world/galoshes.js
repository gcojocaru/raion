// The galoshes of the bazaar: rubber that is pulled over a shoe, shiny outside and red inside. Each is a left one or a right one, which one sees from above: the toe leans to the other foot. The same are on the folding bed, on whoever has bought them (../galoshes.js), under the coats of flat 79 and in the inventory.
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { both, HEEL, Skin, TOE, onShoe } from '../character/kick-shape.js';
import { LEFTS, PAIR, SWAP } from './stall-goods.js';

const mix = (a,b,t) => a+(b-a)*t, soft = (a,b,v) => { const t = Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); };
// How much larger than the shoe inside it: across, along, and on top, in millimetres. `EDGE` is how thick the rubber is where it ends.
const WIDER = 1.13, LONGER = 1.055, OVER = 5, EDGE = 3.4, MIDDLE = -54;
// How high it goes at the sides and behind, over the sole.
const SIDE = 34, BACK = 25;
// Where the rubber ends at `z`, in the twelfths of kick-shape.js: 6 is the middle on top, so it is closed there.
function ends(last,z,sole) {
  if (z<-96) return 6; const full = onShoe(last,6,z)[1]-sole, want = mix(full,SIDE+BACK*soft(14,74,z),soft(-104,-28,z)); let a = 2, b = 6; for (let k=0;k<14;k++) { const i = (a+b)/2; if (onShoe(last,i,z)[1]-sole<want) a = i; else b = i; } return a;
}
// `hand` is 1 for a left one and -1 for a right one, and `lean` how far its toe goes to the side, in millimetres. `last` is the shoe it is pulled over.
export function galoshShape({ last = 'flat',hand = 1,lean = 24,plain = false,counter = false } = {}) {
  const n = plain ? 3 : counter ? 4 : 8, rows = plain ? [-197,-178,-125,-92,-45,35,89] : counter ? [-197,-190,-172,-140,-104,-86,-66,-40,0,44,76,89] : [-197,-195,-190,-182,-170,-155,-138,-120,-106,-97,-93,-89,-84,-78,-71,-63,-54,-44,-32,-18,-3,14,32,48,62,73,81,86,89], skin = new Skin();
  const floor = plain ? [[0,0,0],[0.96,0,0.12],[1.05,0.5,0.2]] : counter ? [[0,0,0],[0.97,0.02,0.14],[1.05,0.5,0.24]] : [[0,0,0],[0.9,0,0.1],[0.99,0.05,0.14],[1.045,0.3,0.18],[1.05,0.8,0.24]], inner = plain ? 2 : 4, cols = floor.length+n+inner;
  const at = (i,j) => {
    const z = rows[j], { wide,base,thick } = onShoe(last), W = wide(z)*WIDER, B = base(z)-1, T = thick(z), sole = B+T, far = ends(last,z,sole), k = i-floor.length; let x, y, u;
    if (k<0) { const [a,b,c] = floor[i]; x = a*W; y = B+b*T; u = c; }
    else if (k<=n) { const t = k/n, q = mix(2.12,far,t), [a,b] = onShoe(last,q,z); x = a*WIDER; y = Math.max(b,sole)+OVER*soft(2,4,q); u = 0.3+0.5*t; }
    // Over the edge and down on the inside, to where the shoe would stand.
    else { const [a,b] = onShoe(last,far,z), t = (k-n)/inner, top = b+OVER*soft(2,4,far), x0 = a*WIDER; if (plain) { x = t<1 ? Math.max(0,x0-EDGE) : 0; y = t<1 ? Math.min(top-1,mix(top,sole,0.6)) : sole+3; u = 0.9; } else { x = [Math.max(0,x0-EDGE*0.5),Math.max(0,x0-EDGE),Math.min(Math.max(0,x0-EDGE),0.84*W),0][k-n-1]; y = [top+1.2,top-1,sole+4,sole+3][k-n-1]; if (far>5.85) y = Math.min(y,top-1); u = [0.84,0.88,0.94,1][k-n-1]; } }
    // The inner side is hollow in the middle, and the toe goes over to the other foot.
    return [x,y,(z-MIDDLE)*LONGER+MIDDLE,u,(z-TOE)/(HEEL-TOE)];
  };
  for (const s of [1,-1]) skin.add(rows.length-1,cols,(i,j)=>{ const [x,y,z,u,v] = at(i,j), hollow = s===hand ? 1-0.16*Math.min(1,lean/20)*soft(-95,-40,z)*soft(40,-10,z) : 1; return [s*x*hollow+hand*lean*soft(10,-215,z),y,z,u,v]; },s>0);
  return skin.build();
}

// The picture: the prices, what is stamped into the sole, and the end of the box.
const WIDE = 512, HIGH = 256, cells = { [LEFTS.id]:[0,0,176,120],[PAIR.id]:[176,0,176,120],[SWAP.id]:[0,136,220,120],end:[352,0,160,120],stamp:[232,136,120,120] }, part = id => { const [x,y,w,h] = cells[id]; return [x/WIDE,1-(y+h)/HIGH,w/WIDE,h/HIGH]; };
function painted() {
  const canvas = document.createElement('canvas'); canvas.width = WIDE; canvas.height = HIGH; const c = canvas.getContext('2d'); c.fillStyle = '#b99a68'; c.fillRect(0,0,WIDE,HIGH); c.textAlign = 'center'; c.textBaseline = 'middle';
  const text = (says,x,y,size,tone,wide) => { c.fillStyle = tone; c.font = font(size,900); c.fillText(says,x,y,wide); }; for (const { id,lei } of [LEFTS,PAIR]) { const [x,y,w,h] = cells[id]; text(lei,x+w/2-26,y+h/2+4,92,'#1b1a22'); text('lei',x+w/2+44,y+h/2+18,40,'#1b1a22'); }
  { const [x,y,w,h] = cells[SWAP.id]; text('SCHIMB',x+w/2,y+38,44,'#1b1a22',w-16); text('st. → dr.',x+w/2,y+86,38,'#8a2a22',w-16); }
  { const [x,y,w,h] = cells.end; c.fillStyle = '#d9d2bf'; c.fillRect(x,y,w,h); text('GALOȘI',x+w/2,y+32,34,'#1b1a22',w-14); text('mărimea 43',x+w/2,y+66,20,'#1b1a22',w-14); text('stîng',x+w/2,y+94,26,'#8a2a22',w-14); }
  { const [x,y,w,h] = cells.stamp; c.fillStyle = '#1a191b'; c.fillRect(x,y,w,h); c.strokeStyle = '#4a474b'; c.lineWidth = 5; c.beginPath(); c.moveTo(x+60,y+8); c.lineTo(x+114,y+60); c.lineTo(x+60,y+112); c.lineTo(x+6,y+60); c.closePath(); c.stroke(); text('43',x+60,y+62,42,'#4a474b'); }
  const map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; return map;
}
// `make` is the light it stands in. Across the shape `vFace.x` says what is where: the sole, the ribbed band around it, the outside, and from the edge on the red lining.
export const galoshMaterials = (make = surface) => ({
  galosh:make({ rough:0.2,age:`float u = vFace.x, along = vFace.y, ribs = smoothstep(0.25,0.75,abs(fract(along*46.0)-0.5)*2.0), band = step(0.15,u)*step(u,0.27), red = smoothstep(0.835,0.85,u);
    paint = vec3(0.012,0.0115,0.0125)*(0.8+0.5*cloud(at*9.0)); float sky = max(0.0,normalize(vOut).y); float gleam = smoothstep(0.86,0.99,sky+0.05*(cloud(at*13.0)-0.5)); paint += vec3(0.012,0.0125,0.0135)*sky*sky+vec3(0.1,0.106,0.115)*gleam*gleam; paint *= 1.0-0.55*band*ribs; rough = mix(mix(0.17,0.34,cloud(at*21.0)),0.62,band*0.7); float grooves = step(u,0.13)*step(0.5,fract(along*17.0)); paint *= 1.0-0.6*grooves; rough = mix(rough,0.7,step(u,0.13));
    vec3 lining = vec3(0.23,0.022,0.02)*(0.65+0.5*grain(vec2(u*160.0,along*150.0))); paint = mix(paint,lining,red); rough = mix(rough,0.95,red);` }),
  galoshcard:make({ rough:0.9,extra:true,uniforms:{ galoshes:{ value:painted() } },declare:'uniform sampler2D galoshes;',age:'paint = pow(texture2D(galoshes,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2))*(0.88+0.16*cloud(at*17.0));' })
});
const SIDES = { left:1,right:-1 };
export const GALOSH_SHAPES = { galoshcard:() => new THREE.PlaneGeometry(1,1) }; for (const [side,hand] of Object.entries(SIDES)) GALOSH_SHAPES['galosh-'+side] = () => both(galoshShape,{ hand });
export const FINE_GALOSHES = { galoshcard:GALOSH_SHAPES.galoshcard,'galosh-left':() => galoshShape({ hand:1 }),'galosh-right':() => galoshShape({ hand:-1 }) };
// One of them, its sole at `at` and the toe to -z before it is turned.
export const drawGalosh = (stock,side,at,turn = [0,0,0]) => stock.add('galosh-'+side,'galosh',at,[1,1,1],'#ffffff',turn);
const card = (stock,id,at,[w,h],turn) => stock.add('galoshcard','galoshcard',at,[w,h,1],'#ffffff',turn,part(id));
// The two somebody has: `kind` is lefts or pair. They stand beside each other, as far apart as feet do.
export const drawBoth = (stock,kind,[x,y,z],turn = 0) => { for (const [s,side] of [[-1,'left'],[1,kind==='pair' ? 'right' : 'left']]) drawGalosh(stock,side,[x+s*0.062*Math.cos(turn),y,z-s*0.062*Math.sin(turn)],[0,turn+0.05*s,0]); };
const only = (Stock,materials,draw) => { const stock = new Stock(materials,FINE_GALOSHES), g = new THREE.Group(); draw(stock); stock.build(g); return g; };
export const bothOf = (Stock,materials,kind) => only(Stock,materials,s=>drawBoth(s,kind,[0,0,0]));

// Under the coats in the hall of flat 79, on a page of „Vocea curții”. `make` is the light of the flat. `show` gets lefts or pair, or null for nothing, and whether they stand there or only the page does.
export function galoshesAtHome(make,Stock) {
  const root = new THREE.Group(), materials = { ...galoshMaterials(make),newsprint:make({ rough:0.95,age:'float rows = step(0.45,fract(at.y*95.0))*step(0.12,fract(at.x*7.5)); paint *= (0.82+0.2*cloud(at*7.0))*(1.0-0.42*rows*step(0.35,grain(at*vec2(160.0,95.0)))); float damp = smoothstep(0.5,0.62,cloud(at*5.0+3.0)); paint *= 1.0-0.3*damp;' }) }; root.name = 'galoshes'; root.visible = false;
  const page = only(Stock,materials,s=>s.box('newsprint',[0,0.002,0],[0.36,0.003,0.44],'#cfc8b4',[0,0.06,0])); root.add(page); let was = null, two = null;
  return { root,show(kind,here) { root.visible = !!kind; if (kind && kind!==was) { was = kind; two?.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); two?.removeFromParent(); two = bothOf(Stock,materials,kind); two.position.set(0,0.005,-0.05); root.add(two); } if (two) two.visible = here; } };
}

// The folding bed. As long as the one with the right ones is somewhere else (`met`) there are only left ones, and all toes lean the same way. Whoever has two lefts already (`lefts`) is offered a swap.
export function layGaloshes(stock,{ y,met = false,lefts = false },pick) {
  const turn = Math.PI, one = (side,x,z,by = 0) => drawGalosh(stock,side,[x,y+0.001,z],[0,turn+by,0]), ware = met ? lefts ? SWAP : PAIR : LEFTS;
  const box = (x,z,wide,by) => { stock.box('cardboard',[x,y+0.06,z],[wide,0.12,0.2],'#a98a5c',[0,by,0]); card(stock,'end',[x+0.1015*Math.sin(by),y+0.062,z+0.1015*Math.cos(by)],[0.1,0.075],[0,by,0]); };
  for (let i=0;i<6;i++) { const x = -0.76+0.135*i+(met ? 0.022*(i%2 ? -1 : 1) : 0), side = met && i%2===0 ? 'right' : 'left'; if (i<4 || !met) one(side,x,0.14,0.05*(pick()-0.5)); else one(side,x,0.14,0.05*(pick()-0.5)); }
  // Two that are for sale stand by themselves, and one lies on its side, so that one sees the lining and the stamp.
  const at = [0.36,0.07]; for (const [s,side] of [[-1,met ? 'right' : 'left'],[1,'left']]) one(side,at[0]+0.066*s,at[1],0.04*s); drawGalosh(stock,'left',[0.75,y+0.05,0.12],[0,turn-0.5,-1.42]); { const by = turn-0.5; stock.add('galoshcard','galoshcard',[0.75+0.052*Math.cos(by)-0.03*Math.sin(by),y+0.062,0.12-0.052*Math.sin(by)-0.03*Math.cos(by)],[0.045,0.045,1],'#ffffff',[0,by+Math.PI/2,0],part('stamp')); }
  for (const [x,by] of [[-0.68,0.05],[-0.28,-0.04]]) box(x,-0.2,0.35,by); stock.box('cardboard',[-0.5,y+0.18,-0.2],[0.35,0.12,0.2],'#9c7e52',[0,0.12,0]); card(stock,'end',[-0.5+0.1015*Math.sin(0.12),y+0.182,-0.2+0.1015*Math.cos(0.12)],[0.1,0.075],[0,0.12,0]);
  stock.box('cardboard',[at[0],y+0.035,0.33],[0.13,0.085,0.004],'#a98a5c',[-0.3,0,0]); card(stock,ware.id,[at[0],y+0.0365,0.3335],[0.125,0.081],[-0.3,0,0]);
  return Object.assign([{ id:ware.id,row:0,x:at[0],y:y+0.05,z:at[1],w:0.3,h:0.1,deep:0.36,up:0 }],{ seen:{ eye:[y+0.72,0.78],aim:[y+0.05,0.06],fov:44 } });
}
