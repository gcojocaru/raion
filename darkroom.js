// The bath of flat 79 as a darkroom: a board over the tub with three trays on it, a red lantern, and a string to dry the pictures on (world/attic-home.js). F there develops what is on the film, one picture after another.
// It comes up slowly in the first tray and goes on getting darker, so one has to take it out in time. Without electricity the lantern does not burn, and nothing can be done.
import { CAMERA, bought } from './world/stall-goods.js';
import { ENTRY } from './world/stair-plan.js';
import { DARK, bathAt } from './world/flat-plan.js';
import { createCloseup, inWorld } from './closeup.js';

const IN = 1, SLIDE = 0.8, RINSE = 0.9, FIX = 1.1, HANG = 0.9, LOOKS = 2.4, FULL = 5.2, W = 600, H = 400;
export const TRAYS = [-0.52,-0.16,0.2], HANGS = 7;
// How far a picture has come: 1 is right, half of it is pale, and from 2.1 on there is nothing but black. `v` is how bright a point of it should be, and the shader in world/attic-home.js does the same.
export const grownBy = seconds => seconds/FULL, OVER = 2.1;
export function shade(v,grown) { const ink = 1-v, t = Math.max(0,Math.min(1,grown*(0.5+0.8*ink)-0.12)), seen = t*t*(3-2*t), over = Math.max(0,grown-1.3); return Math.pow(1-ink*seen,1+3.5*over)*(1-0.92*Math.min(1,over/0.8)); }
export const verdict = grown => grown<0.34 ? null : grown<0.78 ? 'Cam palidă' : grown<1.42 ? 'Exact cît trebe' : 'Cam întunecată';
const spots = { trays:{ eye:inWorld([DARK.a+0.16,1.5,DARK.b+0.5]),aim:inWorld([DARK.a+0.16,0.62,DARK.b+0.02]),fov:43 },tray:{ eye:inWorld([DARK.a+0.44,1.27,DARK.b+0.34]),aim:inWorld([DARK.a+0.44,0.62,DARK.b-0.005]),fov:33 },string:{ eye:inWorld([DARK.a,1.5,DARK.b+0.86]),aim:inWorld([DARK.a,1.47,DARK.b-0.2]),fov:47 } };

export function createDarkroom(game,photos,album,does) {
  const { story,sound,flow } = game, close = createCloseup(), has = () => story.has(bought(CAMERA)); let stage = null, t = 0, one = null, grown = 0, image = null, said = '', hung = '';
  const WORK = { does:'' }, LOOK = { look:true,does:'uită-te la poze' }, power = () => flow.power.value[ENTRY.line]>0.3;
  function find() { if (!has() || stage || bathAt(game.walker,game.yaw)?.id!=='tub') return null; if (game.pitch<0.12 && photos.prints.length) return LOOK; const { length } = photos.film; if (!length) return null; WORK.does = `developează pozele (${length})`; return WORK; }
  const enter = (next,left = 0) => { stage = next; t = left; };
  function act(what) { game.held.clear(); if (what.look) return album.open(); if (!power()) return game.cheer('Nu-i curent!',true); sound.click(false); enter('in'); }
  function stop() { if (!stage || stage==='out') return; enter('out'); one = null; sound.click(true); }
  // The next one that is still on the film goes into the developer.
  function next() { one = photos.film[0]; if (!one) return enter('look'); grown = 0; image = new Image(); image.src = one.src; game.flat?.dark.load(image); sound.rustle(); enter('slide'); }
  function take() {
    if (stage!=='grow') return; const says = verdict(grown); if (!says) return game.cheer('Încă nu-i gata',true); sound.dip(); enter('rinse'); if (!one.dark) game.cheer(says,says.startsWith('Cam')); else game.cheer('Prea întuneric a fost',true);
  }
  // On the paper it stays as it was when it was taken out.
  function fixed() { const c = document.createElement('canvas'), x = c.getContext('2d',{ willReadFrequently:true }); c.width = W; c.height = H; x.drawImage(image,0,0,W,H); const d = x.getImageData(0,0,W,H), { data } = d, table = Uint8ClampedArray.from({ length:256 },(_,v)=>255*shade(v/255,Math.max(0.5,Math.min(grown,1.75)))); for (let i=0;i<data.length;i+=4) { const v = table[data[i]]; data[i] = Math.min(255,v*1.0); data[i+1] = v*0.985; data[i+2] = v*0.95; } x.putImageData(d,0,0); return c.toDataURL('image/jpeg',0.86); }
  const KEYS = { grow:'<kbd>F</kbd> scoate poza <kbd>Esc</kbd> lasă',look:'<kbd>F</kbd> gata' };
  return {
    offer:{ where:['flat'],find,act },get on() { return !!stage && stage!=='out'; },get near() { return close.near; },get stage() { return stage; },get grown() { return grown; },view:close.view,take,stop,
    key(e) { if (!stage || stage==='out') return false; if (e.code==='Escape') { stop(); return true; } if (e.code==='KeyM') return false; if (!e.repeat && (e.code==='KeyF' || e.code==='Space')) { if (stage==='grow') take(); else if (stage==='look') stop(); } return true; },
    step(delta) {
      const { flat } = game, on = !!stage && stage!=='out'; close.step(delta,on ? stage==='look' || stage==='hang' && t>0.35 ? spots.string : stage==='slide' || stage==='grow' || stage==='rinse' && t<0.25 ? spots.tray : spots.trays : null); const now = on ? KEYS[stage] ?? ' ' : ''; if (now!==said) { said = now; does.innerHTML = now.trim(); does.hidden = !now; }
      if (!flat) { stage = null; return; } const kit = flat.dark; kit.root.visible = has(); if (!has()) { stage = null; kit.red(false); return; } kit.red(on); const dry = photos.prints.filter(p=>p.hung===undefined).slice(-HANGS), which = dry.map(p=>p.id).join(); if (hung!==which) { hung = which; kit.hang(dry); }
      if (!stage) { kit.show(null); kit.step(delta,game.home); return; } if (on && (game.mode!=='walk' || game.talking)) stop(); if (on && !power()) { stop(); game.cheer('Nu-i curent!',true); }
      t += delta; const k = long => Math.min(1,t/long);
      if (stage==='in' && t>IN) next(); else if (stage==='slide') { kit.show(0,k(SLIDE),grown = 0); if (t>SLIDE) { sound.dip(); enter('grow'); } }
      else if (stage==='grow') { grown = grownBy(t); kit.show(1,0,grown); if (grown>OVER) { game.cheer('S-a înnegrit! Încă o dată',true); sound.rustle(); next(); } }
      else if (stage==='rinse') { kit.show(1,k(RINSE),grown); if (t>RINSE) { sound.dip(); enter('fix'); } } else if (stage==='fix') { kit.show(2,k(FIX),grown); if (t>FIX) enter('hang'); }
      else if (stage==='hang') { kit.show(3,k(HANG),grown); if (t>HANG) { photos.change(one,{ state:'print',src:fixed() }); sound.click(true); kit.show(null); next(); } }
      else if (stage==='look') { kit.show(null); if (t>LOOKS && !photos.film.length && t>9) stop(); } else if (stage==='out') { kit.show(null); if (!close.k) stage = null; }
      kit.step(delta,true);
    }
  };
}
