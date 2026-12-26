// Before the mirror beside the leather of the bazaar (`mirror` in world/bazaar-things.js). He puts something on at the counter, walks there, and one sees him as the mirror does, and can turn him around.
// What he cannot pay for he has only on loan: it is never saved, and goes back to the counter when he has seen enough or anything else begins. kiosk.js sends him here, and main.js moves him by `step`, as behind the sheet (fitting.js).
import { headFor, turnTo } from './walk.js';
import { plainly, attend } from './mood.js';
import { el } from './tools/dom.js';

// How far before it he stands, how fast he goes there and turns, and the seconds until the counter hides him when he gives it back.
const BEFORE = 1.95, PACE = 1.25, TURNS = 2.4, HIDDEN = 0.5, TURN = { KeyA:1,ArrowLeft:1,KeyD:-1,ArrowRight:-1 }, ENDS = ['KeyF','Enter','Space','Escape','KeyW','KeyS','ArrowUp','ArrowDown'];
const glide = t => t*t*(3-2*t);

export function createMirror(game,root) {
  const { walker,sound,calm } = game, mine = plainly(), down = new Set(), key = textContent => el('kbd',{ textContent }); let now = null, share = 0, shown = null;
  const place = () => game.place.mirror, from = (m,a,b) => { const c = Math.cos(m.turn), s = Math.sin(m.turn); return { x:m.x+c*a+s*b,z:m.z-s*a+c*b }; };
  const next = part => { Object.assign(now,{ part,t:0 }); delete walker.leg; root.hidden = part!=='look'; };
  // `ware` is what he puts on. With `again` it is on loan, and that opens the counter to give it back.
  function start(ware,again) {
    const at = place(); if (!at || now) return false; down.clear(); game.held.clear(); sound.rustle(); shown = at; now = { at,ware,again,spin:0,back:again ? game.lend(ware.wears) : null }; if (!again) game.wear(ware.wears);
    root.replaceChildren(el('h3',{ textContent:ware.name }),el('footer',{},key('A'),key('D'),'întoarce-te',key('F'),again ? 'dă-o înapoi' : 'gata')); next('come'); return true;
  }
  // Whatever else begins finds him in his own clothes.
  function stop() { if (!now) return; now.back?.(); delete walker.leg; root.hidden = true; now = null; share = 0; down.clear(); }
  function end() { if (!now.again) { root.hidden = true; now = null; delete walker.leg; sound.click(false); return; } now.again(); next('give'); game.praise(now.ware.goods,'returned'); }

  function step(delta) {
    if (!now) return null; if (game.mode!=='walk' || place()!==now.at || game.talking) { stop(); return null; }
    now.t += delta; const { at,part,t } = now;
    if (part==='come') { const there = headFor(walker,delta,[{ ...from(at,0,BEFORE),turn:at.turn }],{ pace:PACE,solids:game.solids,yard:game.edges }); if (there || t>6) { if (!there) Object.assign(walker,from(at,0,BEFORE),{ speed:0,slide:undefined }); next('look'); if (now.again) game.praise(now.ware.goods); } }
    else if (part==='look') { for (const code of down) now.spin += TURN[code]*TURNS*delta; walker.heading = turnTo(walker.heading,at.turn+now.spin,6*delta); walker.speed = 0; }
    // Behind the counter's back, so to speak: there the view is on the goods and nobody sees him change.
    else if (t>HIDDEN) { now.back(); sound.rustle(); now = null; delete walker.leg; return null; }
    return { act:'free',heed:attend(mine,null,delta),mirror:true };
  }
  return {
    get on() { return !!now; },get lent() { return !!now?.back; },start,stop,step,
    // Says whether the key was meant for it. The menu keys and the sound go on as always.
    key(e) {
      if (!now) return false; if (TURN[e.code]) { down.add(e.code); return true; } if (e.code==='KeyM') return false;
      if ((ENDS.includes(e.code) || e.key==='Escape') && !e.repeat && now.part!=='give') { if (now.part==='come' && now.again) next('look'); end(); } return true;
    },
    up(e) { down.delete(e.code); },rest() { down.clear(); },
    // As the mirror sees him, from a little beside it.
    view(delta) {
      const goal = +(now?.part==='look' || now?.part==='come' && now.t>0.7); share = calm.matches ? goal : Math.max(0,Math.min(1,share+(goal ? 1 : -1.4)*delta)); if (!share || !shown) return null;
      const eye = from(shown,0.3,0.14), aim = from(shown,-0.2,BEFORE); return { eye:[eye.x,1.52,eye.z],aim:[aim.x,1.32,aim.z],fov:50,share:glide(share) };
    }
  };
}
