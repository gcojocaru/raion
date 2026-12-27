// A ribbed crew sock: a dense tube around the shin that disappears into the shoe.
// Metres from the ankle, +y towards the knee, forward along -z.
import * as THREE from 'three';
import { sharedTex } from './canvas-texture.js';

const { smoothstep:smooth } = THREE.MathUtils;
const TAU = 2*Math.PI, LOW = -0.045, COLUMNS = 72, RIBS = 8;
export const SOCK = 0.128, CUFF = 0.017;

// `radius(angle,height)` measures the leg, from 0 at the front towards +x.
export function sockShape(radius) {
  const rows = [], vertices = [], uv = [], colours = [], indices = [], stride = COLUMNS+1;
  const count = Math.round((SOCK-LOW)/0.003);
  for (let j=0;j<=count;j++) {
    const h = LOW+(SOCK-LOW)*j/count;
    // The double-knit cuff stands proud of the leg and grips it below.
    const cuff = smooth(h,SOCK-CUFF-0.002,SOCK-CUFF+0.002);
    rows.push([h,0.0022+0.0011*cuff-0.0006*Math.exp(-(((h-SOCK+CUFF+0.003)/0.003)**2))]);
  }
  // Roll the edge over and tuck it against the skin.
  rows.push([SOCK+0.0012,0.0026],[SOCK+0.0015,0.0014],[SOCK+0.0008,0.0002],[SOCK-0.004,-0.0012]);
  for (const [j,[h,thickness]] of rows.entries()) {
    const slack = smooth(h,0.012,0.03)*(1-smooth(h,0.06,0.088));
    const shade = (0.62+0.38*smooth(h,0.008,0.042))*(j>count+1 ? 0.7 : 1);
    for (let i=0;i<=COLUMNS;i++) {
      const a = TAU*(i/COLUMNS-0.5), front = 0.5+0.5*Math.cos(a);
      // Loose knit gathers where the ankle bends, most at the front.
      const wave = 190*h+1.5*Math.sin(2*a+0.6)+0.7*Math.sin(3*a);
      const fold = slack*(0.35+0.65*front)*(0.0013*Math.sin(wave)+0.0006*Math.sin(1.7*wave+2*a));
      const r = radius(a,Math.min(h,SOCK))+thickness+Math.max(-0.0012,fold);
      vertices.push(r*Math.sin(a),h,-r*Math.cos(a));
      uv.push(i*8/COLUMNS,Math.min(0.998,(h-LOW)/(SOCK-LOW)));
      const tone = shade*(1+90*Math.min(0,fold));
      colours.push(tone,tone,tone);
      const k = j*stride+i;
      if (j && i) indices.push(k-stride-1,k-1,k-stride, k-stride,k-1,k);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.setIndex(indices);
  // The ankle has to bend and the rolled cuff has to close, even when the
  // folds of the knit are too small to see. Keep whole rings at each level.
  function rings(around,up) {
    const out = [];
    for (let j=0;j<count;j+=up) join(j,Math.min(count,j+up));
    join(count,count+2); join(count+2,rows.length-1);
    function join(low,high) {
      for (let i=0;i<COLUMNS;i+=around) {
        const a = low*stride+i, b = high*stride+i;
        out.push(a,b,a+around,a+around,b,b+around);
      }
    }
    return out;
  }
  g.userData.coarse = rings(4,4);
  g.userData.farther = rings(6,7);
  return smoothSock(g);
}

// Both edges of the seam at the back share one normal.
export function smoothSock(g) {
  g.computeVertexNormals();
  const { normal } = g.attributes, a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i=0;i<normal.count;i+=COLUMNS+1) {
    a.fromBufferAttribute(normal,i).add(b.fromBufferAttribute(normal,i+COLUMNS)).normalize();
    for (const k of [i,i+COLUMNS]) normal.setXYZ(k,a.x,a.y,a.z);
  }
  return g;
}

// Ribs with rows of stitches, and two bands under the cuff. Repeats eight times round the leg.
export function sockKnit(colour,band) {
  const w = 256, h = 1024, rib = w/RIBS, mm = h/(1000*(SOCK-LOW));
  function ribs(ctx,light,groove,stitch) {
    for (let x=0;x<w;x+=rib) {
      const g = ctx.createLinearGradient(x,0,x+rib,0);
      g.addColorStop(0,groove); g.addColorStop(0.24,light); g.addColorStop(0.76,light); g.addColorStop(1,groove);
      ctx.fillStyle = g; ctx.fillRect(x,0,rib,h);
      ctx.strokeStyle = stitch; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let y=0;y<h;y+=7) { ctx.moveTo(x+5,y); ctx.lineTo(x+rib/2,y+5); ctx.lineTo(x+rib-5,y); }
      ctx.stroke();
    }
    // The seam where the cuff folds back into the leg.
    ctx.fillStyle = groove; ctx.fillRect(0,1000*CUFF*mm,w,1.1*mm);
  }
  const map = sharedTex('sock '+colour+band,w,h,ctx=>{
    ctx.fillStyle = colour; ctx.fillRect(0,0,w,h);
    ctx.fillStyle = band; ctx.fillRect(0,23*mm,w,5*mm); ctx.fillRect(0,31*mm,w,2*mm);
    ribs(ctx,'#fff0','#1a1c2638','#1a1c261c');
  });
  const bumpMap = sharedTex('sock ribs',w,h,ctx=>{ ctx.fillStyle = '#ddd'; ctx.fillRect(0,0,w,h); ribs(ctx,'#fff0','#000a','#0005'); },false);
  return new THREE.MeshStandardMaterial({ map,bumpMap,bumpScale:0.9,roughness:0.93,vertexColors:true });
}
