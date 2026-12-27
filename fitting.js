// The changing corner beside the jeans of the bazaar: four pipes, a sheet and cardboard (`fitting` in world/bazaar-things.js). The hero goes in, the sheet is drawn, his clothes change, and he comes out in them.
// It is where a pair or a suit just bought is tried on (kiosk.js), and with F it is there for all the trousers he has, one after the other. main.js moves him by `step`, as on a bench.
import { headFor, turnTo } from './walk.js';
import { plainly, attend } from './mood.js';

// How far before the middle of it one stands, how much of the opening the open sheet still hides, and the seconds that the sheet and the changing take.
const BEFORE = 1.05, DRAWN = 0.7, CHANGES = 2.6, PACE = 1.25, CHANGE = { does:'schimbă-te' };
const glide = t => { t = Math.min(1,Math.max(0,t)); return t*t*(3-2*t); };

// `trousers` gives what he may choose from, as [slot, piece, colour].
export function createFitting(game,trousers) {
  const { walker,sound,calm } = game, mine = plainly(); let now = null, share = 0, shown = null;
  const place = () => game.place.fitting, from = (f,a,b) => { const c = Math.cos(f.turn), s = Math.sin(f.turn); return { x:f.x+c*a+s*b,z:f.z-s*a+c*b }; };
  const next = part => { Object.assign(now,{ part,t:0 }); delete walker.leg; }, others = () => game.solids.filter(s=>!(Math.abs(s.x-now.at.x)<0.01 && Math.abs(s.z-now.at.z)<0.01));
  const other = () => { const all = trousers(), i = all.findIndex(game.wearing); return all.length>1 || i<0 ? all[(i+1)%all.length] : null; };
  // `pieces` is what he will have on when he comes out, and with a `ware` he goes on to the mirror to see all of it.
  function start(pieces,ware) { const at = place(); if (!at || !pieces || now) return false; game.held.clear(); now = shown = { at,pieces,ware,done:false,way:[from(at,0,1.7),{ ...from(at,0,BEFORE),turn:at.turn }] }; next('come'); return true; }
  function wear() { if (now.done) return; now.done = true; now.pieces.forEach(game.wear); }
  // Whatever else begins finds him before it, dressed.
  function stop() { if (!now) return; const { at } = now; if (now.part!=='come') { wear(); Object.assign(walker,from(at,0,BEFORE),{ speed:0,slide:undefined }); } at.draw(0); delete walker.leg; now = null; share = 0; }

  function step(delta) {
    if (!now) return null; if (game.mode!=='walk' || place()!==now.at) { stop(); return null; }
    now.t += delta; const { at,part,t } = now, inside = { ...from(at,0,-0.03),turn:at.turn+Math.PI }, go = (way,solids) => headFor(walker,delta,way,{ pace:PACE,solids,yard:game.edges });
    // Whoever is held up on the way, by a customer for instance, is there after a while all the same.
    if (part==='come') { const there = go(now.way,game.solids); if (there || t>9) { if (!there) Object.assign(walker,from(at,0,BEFORE),{ speed:0 }); next('in'); } }
    else if (part==='in') { const there = go([inside],others()); if (there && Math.abs(turnTo(walker.heading,inside.turn,9)-walker.heading)<0.06 || t>4) { Object.assign(walker,{ x:inside.x,z:inside.z,heading:inside.turn,speed:0,slide:undefined }); sound.rustle(); next('draw'); if (!now.ware) game.praise('jeans'); } }
    else if (part==='draw') { at.draw(glide(t/DRAWN)); if (t>DRAWN) next('change'); }
    else if (part==='change') { for (const [i,when] of [0.3,1.1,1.8].entries()) if (t>when && (now.heard ?? 0)<=i) { now.heard = i+1; sound.rustle(); if (i===1) wear(); } at.draw(1,Math.sin(9*t)*Math.sin(Math.PI*Math.min(1,t/CHANGES))); if (t>CHANGES) { wear(); sound.rustle(); next('open'); } }
    else if (part==='open') { at.draw(1-glide(t/DRAWN)); if (t>DRAWN+0.25) { game.cheer('Aaah!'); next('out'); } }
    else if (part==='out') { const there = go([{ ...from(at,0,BEFORE),turn:at.turn+Math.PI }],others()); if (there || t>3) next('show'); }
    // He stands there for a moment, so that one sees them.
    else if (t>(now.ware ? 0.5 : 1.5)) { const { ware } = now; now = null; delete walker.leg; if (!ware || !game.reflect(ware)) game.face(at.turn,0.08); return null; }
    return { act:'free',heed:attend(mine,null,delta),fitting:true };
  }
  return {
    get on() { return !!now; },start,stop,step,
    offer:{ where:['quarter'],find:()=>{ const at = place(); if (!at || now) return null; const { x,z } = from(at,0,BEFORE); return Math.hypot(walker.x-x,walker.z-z)<0.75 && other() && CHANGE; },act:()=>start([other()]) },
    // From before the sheet, a little to the side of the stall, for as long as he is in there.
    view(delta) {
      const goal = +(!!now && now.part!=='come'); share = calm.matches ? goal : Math.max(0,Math.min(1,share+(goal ? 1.1 : -1.1)*delta)); if (!share || !shown) return null;
      const { at } = shown, eye = from(at,-0.75,3.5), aim = from(at,-0.1,0.2); return { eye:[eye.x,1.45,eye.z],aim:[aim.x,0.93,aim.z],fov:40,share:glide(share) };
    }
  };
}
