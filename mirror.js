// Trying on at the bazaar: before the mirror beside the leather, and for shoes on the cardboard beside the sneakers (`mirror` and `carton` in world/bazaar-things.js). He puts something on at the counter, walks there, and one sees him as the mirror does, or his feet from close by, and can turn him around.
// What he cannot pay for he has only on loan: it is never saved, and goes back to the counter when he has seen enough or anything else begins. kiosk.js sends him here, and main.js moves him by `step`, as behind the sheet (fitting.js).
import { headFor, turnTo } from './walk.js';
import { plainly, attend } from './mood.js';
import { el } from './tools/dom.js';
import { piecesOf } from './world/stall-goods.js';

// How far before it he stands, and from where one looks at what: beside it, how high, and before it. On the cardboard he stands with his side to the street (`spin`), because that is where the stripes are.
const PLACES = { mirror:{ stands:1.95,spin:0,eye:[0.3,1.52,0.14],aim:[-0.2,1.32,1.95],fov:50 },carton:{ stands:0,spin:1,eye:[0.3,0.44,-1.05],aim:[0.17,0.14,0],fov:40 } }, SUIT = { ...PLACES.mirror,eye:[0.34,1.5,-0.15],aim:[-0.24,1.02,1.95],fov:58 }, placeOf = ware => ware.wears[0]==='footwear' ? 'carton' : 'mirror';
// How fast he goes there and turns, and the seconds until the counter hides him when he gives it back.
const PACE = 1.25, TURNS = 2.4, HIDDEN = 0.5, TURN = { KeyA:1,ArrowLeft:1,KeyD:-1,ArrowRight:-1 }, ENDS = ['KeyF','Enter','Space','Escape','KeyW','KeyS','ArrowUp','ArrowDown'];
const glide = t => t*t*(3-2*t);

export function createMirror(game,root) {
  const { walker,sound,calm } = game, mine = plainly(), down = new Set(), key = textContent => el('kbd',{ textContent }); let now = null, share = 0, shown = null;
  const from = (m,a,b) => { const c = Math.cos(m.turn), s = Math.sin(m.turn); return { x:m.x+c*a+s*b,z:m.z-s*a+c*b }; };
  const next = part => { Object.assign(now,{ part,t:0 }); delete walker.leg; root.hidden = part!=='look'; };
  // `ware` is what he puts on. With `again` it is on loan, and that opens the counter to give it back.
  function start(ware,again) {
    const kind = placeOf(ware), at = game.place[kind], look = ware.with ? SUIT : PLACES[kind]; if (!at || now) return false; down.clear(); game.held.clear(); sound.rustle(); shown = { at,look }; now = { kind,at,ware,again,stand:from(at,0,look.stands),spin:look.spin,back:again ? game.lend(ware.wears) : null }; if (!again) piecesOf(ware).forEach(game.wear);
    root.replaceChildren(el('h3',{ textContent:ware.name }),el('footer',{},key('A'),key('D'),'întoarce-te',key('F'),again ? kind==='carton' ? 'dă-i înapoi' : 'dă-o înapoi' : 'gata')); next('come'); return true;
  }
  // Whatever else begins finds him in his own clothes.
  function stop() { if (!now) return; now.back?.(); delete walker.leg; root.hidden = true; now = null; share = 0; down.clear(); }
  function end() { if (!now.again) { root.hidden = true; now = null; delete walker.leg; sound.click(false); return; } now.again(); next('give'); game.praise(now.ware.goods,'returned'); }

  function step(delta) {
    if (!now) return null; if (game.mode!=='walk' || game.place[now.kind]!==now.at || game.talking) { stop(); return null; }
    now.t += delta; const { at,part,t,stand } = now;
    // Whoever walks on wet asphalt in new shoes hears about it on the way.
    if (part==='come' && now.kind==='carton' && !now.told && t>0.9) { now.told = true; game.praise(now.ware.goods); }
    if (part==='come') { const there = headFor(walker,delta,[{ ...stand,turn:at.turn }],{ pace:PACE,solids:game.solids,yard:game.edges }); if (there || t>6) { if (!there) Object.assign(walker,stand,{ speed:0,slide:undefined }); next('look'); if (now.again && !now.told) game.praise(now.ware.goods); } }
    else if (part==='look') { for (const code of down) now.spin += TURN[code]*TURNS*delta; walker.heading = turnTo(walker.heading,at.turn+now.spin,6*delta); walker.speed = 0; }
    // Behind the counter's back, so to speak: there the view is on the goods and nobody sees him change.
    else if (t>HIDDEN) { now.back(); sound.rustle(); now = null; delete walker.leg; return null; }
    return { act:'free',heed:attend(mine,null,delta),mirror:true };
  }
  return {
    // Whether there is a place here to try it on.
    takes:ware=>!!game.place[placeOf(ware)],get on() { return !!now; },get lent() { return !!now?.back; },start,stop,step,
    // Says whether the key was meant for it. The menu keys and the sound go on as always.
    key(e) {
      if (!now) return false; if (TURN[e.code]) { down.add(e.code); return true; } if (e.code==='KeyM') return false;
      if ((ENDS.includes(e.code) || e.key==='Escape') && !e.repeat && now.part!=='give') { if (now.part==='come' && now.again) next('look'); end(); } return true;
    },
    up(e) { down.delete(e.code); },rest() { down.clear(); },
    // As the mirror sees him, from a little beside it.
    view(delta) {
      const goal = +(now?.part==='look' || now?.part==='come' && now.t>0.7); share = calm.matches ? goal : Math.max(0,Math.min(1,share+(goal ? 1 : -1.4)*delta)); if (!share || !shown) return null;
      const spot = ([a,y,b]) => { const { x,z } = from(shown.at,a,b); return [x,y,z]; }, { eye,aim,fov } = shown.look; return { eye:spot(eye),aim:spot(aim),fov,share:glide(share) };
    }
  };
}
