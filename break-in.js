// The depot of chapter 3: the way in through the third garage, and out again. One goes through while the picture is dark. The first time the room is built meanwhile, behind a card with the garages. Where everything is is in world/depot-plan.js.
import { CHAPTERS } from './chapter.js';
import { PASS, atGate, inDepot } from './world/depot-plan.js';
import { stairAt } from './world/stair-plan.js';
import { el } from './tools/dom.js';

const ENTER = { does:'intră în garaj' }, LEAVE = { does:'ieși din garaj' };
// The garages, as they are behind a card.
export const OUTSIDE = { eye:[-23.6,1.5,30.4],aim:[-23.8,1.9,37.8],fov:50 };
const OPENING = { name:'Al treilea garaj',says:'Se deschide ușa…',view:OUTSIDE };

// `game` is what main.js shares with the parts of a chapter.
export function createBreakIn(game) {
  const { story,sound,walker } = game; let seen = false; // Whether the hero has been inside: the card is for the first time.
  const open = () => game.stop==='quarter' && game.chapter===CHAPTERS[2] && story.has('depot_go') && !story.has('keep'), done = () => !story.has('box_shaken') || story.has('keep');
  // Once the player is found, the way out leads through what the three have to say (cassette.js).
  const door = () => atGate(walker) && (inDepot(walker) ? done() && LEAVE : open() && !game.gathering && ENTER);
  function visit(inside) {
    const builds = inside && !seen, { name,says,view } = OPENING; sound.hinge(); seen ||= inside;
    game.through(builds ? [el('b',{ textContent:name }),el('span',{ textContent:says })] : '',async()=>{
      if (inside) await game.stockDepot(); if (game.mode!=='walk') return;
      const to = PASS[inside ? 'in' : 'out']; game.restage(); Object.assign(walker,to,{ height:stairAt(to.x,to.z).height,speed:0,slide:undefined }); game.face(to.heading,0.08);
    },...(builds ? [2500,view,game.stockDepot] : []));
  }
  return { visit,door:{ where:['depot','quarter'],find:door,act:what=>game.ready && visit(what===ENTER) } };
}
