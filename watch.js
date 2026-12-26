// The Montana from the bazaar (world/electrics.js): on his left wrist once it is bought. H lifts it, and it lies large in the corner of the picture with the time of the story. It knows sixteen melodies, and plays one on the hour, and whenever else it likes.
import * as THREE from 'three';
import { Stock } from './world/stock.js';
import { FINE, alone, drawWatch, electricMaterials } from './world/electrics.js';
import { WATCH, bought } from './world/stall-goods.js';
import { LOOK } from './character/acts.js';

// The melodies that it plays, all older than anybody's rights to them: how long a step lasts, and in each step the half tones above the middle A, or a rest. `-` holds the note before.
export const MELODIES = [
  { name:'Für Elise',step:0.15,notes:'19 18 19 18 19 14 17 15 12 - . 3 7 12 14 - . 7 11 14 15' },
  { name:'Oda bucuriei',step:0.21,notes:'7 7 8 10 10 8 7 5 3 3 5 7 7 - 5 5 -' },
  { name:'Jingle Bells',step:0.17,notes:'7 7 7 - 7 7 7 - 7 10 3 5 7 - - -' },
  { name:'La Cucaracha',step:0.14,notes:'-2 -2 -2 3 - - 7 - . -2 -2 -2 3 - - 7 - - - 3 - 3 2 2 0 0 -2 -' },
  { name:'Kalinka',step:0.19,notes:'12 - 10 7 8 10 - 8 7 5 - 5 12 - 10 7 8 10 - 8 7 5 - -' },
  { name:'Marșu’ nunții',step:0.16,notes:'3 3 3 3 - - - 2 - 7 6 - 1 - 3 - - 0 - 1 2 3 4 5' }
];
export const notesOf = ({ step,notes }) => { const list = []; notes.split(' ').forEach((n,i)=>{ if (n==='-') { if (list.length) list.at(-1)[2] += step; } else if (n!=='.') list.push([i*step,440*2**((Number(n)+12)/12),0.82*step]); }); return list; };
// The two letters and the number of a day like „Marți, 21 noiembrie”.
const DAYS = { Luni:'LU',Marți:'MA',Miercuri:'MI',Joi:'JO',Vineri:'VI',Sîmbătă:'SI',Duminică:'DU' };
export const dayOf = text => { const [,day,date] = /^(\S+), (\d+)/.exec(text) ?? []; return { day:DAYS[day] ?? 'LU',date:Number(date) || 1 }; };
export const timeOf = seconds => { const s = Math.floor(seconds)%86400; return { hours:Math.floor(s/3600),minutes:Math.floor(s/60)%60,seconds:s%60 }; };
// How long it keeps quiet between two hours, in seconds, and how soon after it is bought it shows what it can do.
export const PAUSE = [260,420], FIRST = 25;

const WIDE = 250, HIGH = 430, FACE = 105;
export function createWatch(game,canvas,random = Math.random) {
  const { story,sound,hero } = game, ctx = canvas.getContext('2d'), has = () => story.has(bought(WATCH)); let t = null, model = null, hour = null, wait = FIRST, rings = 0, nth = 0, lamp = false;
  function worn(on) {
    if (on && !model) { 
    // It sits just above the hand, its face on the back of the wrist and the three towards the fingers.
    const made = electricMaterials(), face = alone(WATCH.id,Stock,made,{},undefined,false), band = new Stock(made,FINE); model = new THREE.Group(); model.name = 'montana'; face.position.x = -0.0295; face.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(-1,0,0))); band.add('wristband','plastic',[0,0,0],[0.053,0.02,0.064],'#1a1b1f'); band.build(model); model.add(face); model.position.set(0,0.022,0);
    }
    if (on && !model.parent) hero.anchors.leftHand.add(model); if (!on && model?.parent) model.removeFromParent();
  }
  function play() { const one = MELODIES[nth++%MELODIES.length], notes = notesOf(one); sound.chirp(notes); rings = notes.at(-1)[0]+notes.at(-1)[2]; wait = PAUSE[0]+(PAUSE[1]-PAUSE[0])*random(); }
  function draw(calm) {
    const k = canvas.clientWidth*Math.min(2,devicePixelRatio)/WIDE; if (!k) return; const w = Math.round(WIDE*k), h = Math.round(HIGH*k); if (canvas.width!==w || canvas.height!==h) { canvas.width = w; canvas.height = h; } ctx.setTransform(k,0,0,k,0,0); ctx.clearRect(0,0,WIDE,HIGH);
    // The strap, with its ridges, goes around the wrist on both sides of the face.
    for (const [y,h2] of [[0,FACE+20],[FACE+200,HIGH-FACE-200]]) { const g = ctx.createLinearGradient(42,0,208,0); g.addColorStop(0,'#0c0d0f'); g.addColorStop(0.25,'#26282d'); g.addColorStop(0.75,'#1d1e22'); g.addColorStop(1,'#08090a'); ctx.fillStyle = g; ctx.fillRect(42,y,166,h2); ctx.fillStyle = '#00000066'; for (let i=y+8;i<y+h2;i+=17) ctx.fillRect(50,i,150,5); }
    ctx.save(); ctx.translate(0,FACE); drawWatch(ctx,{ ...timeOf(game.time),...dayOf(game.chapter.day),plays:rings>0 && (calm || rings%0.5>0.2) }); const g = ctx.createLinearGradient(0,0,250,220); g.addColorStop(0,'#ffffff30'); g.addColorStop(0.4,'#ffffff08'); g.addColorStop(0.42,'#ffffff00'); ctx.fillStyle = g; ctx.fillRect(22,50,206,130); ctx.restore();
  }
  return {
    get has() { return has(); },get on() { return t!==null; },get rings() { return rings>0; },
    look() { if (!has() || t!==null) return; t = 0; sound.rustle(); },close() { t = null; },play,
    // What his arm does for it. `lit` is whether he holds a torch in the other hand.
    act(lit) { lamp = lit; return t===null ? undefined : { does:'glance',at:t,lamp }; },
    step(delta,{ quiet }) {
      worn(has()); rings = Math.max(0,rings-delta); if (!has()) { t = null; canvas.hidden = true; return; } const now = Math.floor(game.time/3600);
      // Nobody talks over it, and it keeps still where it would give him away.
      if (!quiet) { wait -= delta; if (hour!==null && now!==hour || wait<=0) play(); hour = now; }
      if (t!==null && ((t += delta)>LOOK || game.mode!=='walk' || game.talking)) t = null; const shown = t!==null && t>0.35 && t<LOOK-0.3; canvas.hidden = t===null; canvas.classList.toggle('up',shown); if (t!==null) draw(game.calm.matches);
    }
  };
}
