// The end of chapter 2: the hero comes home with what he bought and puts each thing in its place. A line says what goes where, a pale shape shows the spot, and F puts it there (world/laying.js).
// The chapter is over once nothing is left to put away, or at once for whoever bought nothing for the flat.
import { toPlace, inPlace } from './world/goods.js';
import { atDoor, reaches, place } from './world/flat-plan.js';
import { landing, ROLLS } from './world/laying.js';
import { HOME } from './world/stair-plan.js';

// What F offers, where the thing goes, what it sounds like there, what the hero thinks then (chapter.js), and from where one watches: [a, height, b].
const HOW = {
  carpet:{ does:'pune covoru’ pe perete',says:'Covoru’: în zal, pe perete, drept pe urma celui vechi.',lands:'cloth',thinks:'carpet',eye:[5.6,1.5,3.1],aim:[2.95,1.25,3.76] },
  tin_taken:{ does:'pune zgușonca pe poliță',says:'Zgușonca: în bucătărie, pe poliță.',lands:'tin',thinks:'shelf',eye:[1.1,1.65,3.4],aim:[0.1,1.53,3.17] },
  thermos:{ does:'pune termosu’ la geam',says:'Termosu’: în bucătărie, la geam.',lands:'tin',thinks:'thermos',eye:[1.35,1.4,4.3],aim:[0.98,1.02,5.4] },
  blanket:{ does:'pune pledu’ pe divan',says:'Pledu’ cu tigru: în zal, pe divan.',lands:'cloth',thinks:'blanket',eye:[5.4,1.6,3],aim:[3.3,0.55,3.75] },
  cloth:{ does:'pune cleionca pe masă',says:'Cleionca: în bucătărie, pe masă.',lands:'cloth',thinks:'cloth',eye:[1.1,1.65,4.1],aim:[2.45,0.72,4.6] },
  runner:{ does:'întinde dorojca pe jos',says:'Dorojca: în coridor, pe jos.',lands:'cloth',thinks:'runner',eye:[2.25,1.7,0.25],aim:[2.25,0,1.75] },
  glasses:{ does:'pune paharele pe masă',says:'Paharele: în bucătărie, pe masă.',lands:'glass',thinks:'glasses',eye:[1.5,1.25,4.5],aim:[2.45,0.8,4.75] }
};
const at = ([a,y,b]) => { const [x,z] = place(a,b); return [x,HOME.height+y,z]; }, LOOK = 0.9, glide = t => t*t*(3-2*t);

export function createUnpacking(game) {
  const { story,sound,calm } = game, left = () => toPlace(story.has);
  // In the hall the runner may always be laid, but not before the door, or one could not go out.
  const here = () => atDoor(game.walker) ? undefined : left().find(g=>reaches(game.walker,game.yaw,g.id)); let now = null, shot = null, share = 0, rest = 0;
  function act({ id }) {
    game.held.clear(); now = { id,t:0,put:false }; shot = { eye:at(HOW[id].eye),aim:at(HOW[id].aim),fov:46 };
    if (calm.matches) now.t = landing(id); else { game.flat.laying.start(id); if (ROLLS[id]) sound.unroll(landing(id),id==='cloth'); }
  }
  function put({ id }) {
    // Whoever began the chapter again meanwhile has nothing to put away.
    const one = left().find(g=>g.id===id); if (!one) return; story.set(one.put);
    sound.settle(HOW[id].lands,inPlace(story.has).length-1); game.cheer('Aaah!'); game.cues.push(()=>game.think(HOW[id].thinks,1.6)); if (!left().length) game.cues.push(()=>game.think('home')); rest = 1.8;
  }
  function step(delta) {
    const { flat } = game; // It is not there for whoever is out in the yard (rooms.js).
    if (now) { now.t += delta; if (!now.put && now.t>=landing(now.id)) { now.put = true; put(now); } if (now.t>=landing(now.id)+LOOK) now = null; }
    if (flat) { flat.laying.step(delta,calm.matches); flat.laying.show(inPlace(story.has).map(g=>g.id),left().map(g=>g.id)); } rest -= delta;
    if (game.mode!=='walk' || !game.ready || game.talking || game.homeward || !story.has('sugar_got') || story.has('chapter_two')) return;
    if (left().length) { if (!story.has('unpack')) story.set('unpack'); } else if (!now && rest<=0 && !game.remark && !game.cues.length) { story.set('chapter_two'); game.restage(); game.finish(); }
  }
  return { step,get on() { return !!now; },
    // The next thing to put away, or the one whose place is right here.
    get says() { const list = left(), one = here() ?? list[0]; return !now && one ? HOW[one.id].says : ''; },
    view(delta) { share = now && !calm.matches ? Math.min(1,share+2.2*delta) : Math.max(0,share-1.5*delta); return share ? { ...shot,share:glide(share) } : null; },
    offer:{ where:['flat'],find:here,says:({ id })=>HOW[id].does,act } };
}
