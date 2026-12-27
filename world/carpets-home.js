// The carpets from the bazaar in the bedroom of flat 79 (../carpets.js): the one with the deer or the one with the roses on the wall beside the bed, the small one on the floor before it, the line a finger leaves in the pile, and the finger.
import * as THREE from 'three';
import { DEER, restless } from './carpet-weaves.js';
import { napped } from './carpets.js';
import { CARPET_AT, POSTERS, BESIDE, RUG_AT } from './flat-plan.js';
import { roll } from './wares.js';

// --- The pile ---
// How it lies, in a picture as wide as the carpet: grey where nobody was, brighter where a finger went up or to the right, darker the other way. A finger is two centimetres wide.
const NAP = [1024,Math.round(1024*DEER[1]/DEER[0])], WIDE = 0.024/CARPET_AT.w*NAP[0];
export const liesAt = (dx,dy) => { const far = Math.hypot(dx,dy); return far ? (0.75*dx+0.66*dy)/far : 0; };
export function createNap() {
  const canvas = document.createElement('canvas'); [canvas.width,canvas.height] = NAP; const c = canvas.getContext('2d'), map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; clear(1);
  function clear(share = 1) { c.globalAlpha = share; c.fillStyle = 'rgb(128,128,128)'; c.fillRect(0,0,...NAP); c.globalAlpha = 1; map.needsUpdate = true; }
  // From one point to the next, each from 0 to 1, with 0 at the lower left.
  function stroke([x,y],[u,v]) { const lies = Math.round(128+124*liesAt((u-x)*NAP[0],(v-y)*NAP[1])); c.lineCap = 'round'; for (const [wide,share] of [[1.6,0.2],[1.25,0.45],[0.9,1]]) { c.globalAlpha = share; c.strokeStyle = `rgb(${lies},${lies},${lies})`; c.lineWidth = WIDE*wide; c.beginPath(); c.moveTo(x*NAP[0],(1-y)*NAP[1]); c.lineTo(u*NAP[0],(1-v)*NAP[1]); c.stroke(); } c.globalAlpha = 1; map.needsUpdate = true; }
  return { map,clear,stroke,draw(lines) { clear(); for (const line of lines) for (let i=1;i<line.length;i++) stroke(line[i-1],line[i]); } };
}

// --- The finger ---
// A right hand that points at the wall, -z, with the tip at the origin, and the other fingers bent.
const FINGERS = { 'hand-bone':() => new THREE.CapsuleGeometry(0.5,1,5,12),'hand-palm':() => new THREE.SphereGeometry(0.5,18,12) };
function pointing(make,Stock,skin,sleeve) {
  const s = new Stock({ skin:make({ rough:0.62,age:'paint *= 0.95+0.1*cloud(at*60.0);' }),sleeve:make({ rough:0.95,age:'paint *= 0.88+0.2*cloud(at*30.0);' }) },FINGERS), g = new THREE.Group(), up = new THREE.Vector3(0,1,0);
  const bone = (a,b,thick,tone = skin,stuff = 'skin') => { const [p,q] = [new THREE.Vector3(...a),new THREE.Vector3(...b)], long = p.distanceTo(q), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(up,q.clone().sub(p).normalize())); s.add('hand-bone',stuff,p.add(q).multiplyScalar(0.5).toArray(),[thick,(long+thick)/2,thick],tone,[e.x,e.y,e.z]); };
  bone([0,0.001,0.009],[0.004,-0.012,0.03],0.0155); bone([0.004,-0.012,0.03],[0.012,-0.026,0.056],0.017); bone([0.012,-0.026,0.056],[0.026,-0.05,0.088],0.019);
  s.add('hand-palm','skin',[0.046,-0.072,0.112],[0.078,0.04,0.098],skin,[0.65,0.3,-0.35]);
  for (const [k,x,y] of [[0,0.043,-0.058],[1,0.059,-0.069],[2,0.073,-0.082]]) { const t = 0.0175-0.001*k; bone([x,y,0.092],[x+0.003,y-0.018,0.066],t); bone([x+0.003,y-0.018,0.066],[x-0.004,y-0.044,0.076],t*0.95); }
  bone([0.022,-0.086,0.112],[0.02,-0.074,0.08],0.0195); bone([0.02,-0.074,0.08],[0.036,-0.078,0.063],0.017); bone([0.05,-0.095,0.138],[0.074,-0.18,0.215],0.047); const bare = sleeve===skin; bone([0.068,-0.155,0.192],[0.115,-0.36,0.38],bare ? 0.06 : 0.086,sleeve,bare ? 'skin' : 'sleeve');
  // The nail of the one that points.
  s.add('hand-palm','skin',[0.0005,0.0068,0.0165],[0.0095,0.005,0.0125],'#e8c0a8',[-0.35,0,0]);
  s.build(g); g.visible = false; return g;
}

// --- In the room ---
// `bring` puts something of the flat on its wall, `whole` is a plane that cuts nothing, `CUT` what a cut cloth needs, and `laying` lets it run off its roll.
export function carpetsAtHome({ make,bring,cloths,whole,CUT,laying,group,poster,Stock }) {
  const nap = createNap(), herd = restless(), night = new THREE.CanvasTexture(herd.canvas); night.colorSpace = THREE.SRGBColorSpace; night.anisotropy = 8; const { a,b,turn,y,w,h } = CARPET_AT, declare = 'uniform vec4 cut; ';
  const hung = Object.fromEntries([['deer',night,['#7a2a1c','#1c2a1e','#c79b4b','#7a2a1c']],['roses',undefined,['#17100f','#7c1420','#d8982c','#17100f']]].map(([look,map,tones])=>{
    const cut = whole(), name = 'wall_'+look; cloths[name] = napped(make,look,{ cut,nap:{ value:nap.map } },'uniform sampler2D nap; '+declare,CUT,map); const root = bring([a,b,turn,y],s=>{ s.box(name,[0,0,0.009],[w,h,0.013]); for (let i=0;i<9;i++) s.add('ball','metal',[(i/8-0.5)*(w-0.05),h/2-0.018,0.017],[0.009,0.009,0.006],'#b98a3a'); });
    return [look,{ root,laying:laying({ hanging:root },{ hanging:cut },{ hanging:(s,at)=>roll(s,at,1.2,0.17,tones) }) }];
  })), cut = whole(); cloths.floor_rug = napped(make,'rug',{ cut },declare,CUT); const floor = bring([RUG_AT.a,RUG_AT.b,RUG_AT.turn,0],s=>s.box('floor_rug',[0,0.006,0],[RUG_AT.d,0.01,RUG_AT.w])), rug = { root:floor,laying:laying({ bedside:floor },{ bedside:cut },{ bedside:(s,at)=>roll(s,at,RUG_AT.w,0.1,['#7f2320','#d9b45a','#16202c']) }) };
  // The poster that hung there finds a place beside the clock.
  const bruce = POSTERS.find(p=>p.id==='bruce'), [there,beside] = [bruce,{ ...bruce,...BESIDE }].map(p=>bring([p.a,p.b,p.turn,p.y],s=>poster(s,p)));
  let hand = null;
  return { hung,rug,nap,
    // `up` is which one hangs there, `lies` whether the small one is out.
    show(up,under,lies) { for (const [look,{ root,laying }] of Object.entries(hung)) { laying.show(look===up || look===under ? ['hanging'] : [],[]); root.position.x = look===up && under && under!==up ? -0.004 : 0; } rug.laying.show(lies ? ['bedside'] : [],[]); there.visible = !up; beside.visible = !!up; },
    herd(n) { if (herd.draw(n)) night.needsUpdate = true; },
    // The hand at a point of the carpet, 0 to 1, for as long as somebody traces.
    hand(at,skin,sleeve) { if (!hand && at) { hand = pointing(make,Stock,skin,sleeve); group.add(hand); } if (hand) hand.visible = !!at; return hand; }
  };
}
