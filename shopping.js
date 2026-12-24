// The shop of chapter 2 and the way home from it. Its door is open for whoever comes to be served, and again once the chapter is over. One goes in and out while the picture is dark (the first time the room is built meanwhile), and it is dark between its queues as well. Who stands where is in world/shop-plan.js.
import { stairAt } from './world/stair-plan.js';
import { ARRIVE } from './world/shop-plan.js';
import { DOOR as SHOP, atDoorstep } from './world/race-plan.js';
import { KEEPER } from './world/queue-plan.js';
import { STOCK, stockFor } from './world/goods.js';
import { CHAPTERS } from './chapter.js';
import { el } from './tools/dom.js';
import { createWayHome } from './way-home.js';

const ENTER = { does:'intră în magazin' }, LEAVE = { does:'ieși din magazin' }, HOMEWARD = { does:'mergi acasă cu tanti Liuba' };
const CARDS = { served:['8:25','S-a oprit ploaia.',{ eye:[33,1.5,28],aim:[36,4,-10],fov:45 }],home:['8:45','Acasă, la braț cu tanti Liuba',{ eye:[30,2,16],aim:[5,5,-20],fov:42 }] };

// `game` is what main.js shares with the parts of a chapter.
export function createShopping(game) {
  const { folk,sound,walker,story,turns } = game, someone = name => [...folk.all.values()].find(o=>o.here && o.person.name===name);
  // It is eight: what is left on the shelves for whoever has this place, or nothing yet.
  function opens(place) { for (const id of STOCK) story.set(id,false); if (place) for (const id of stockFor(place)) story.set(id); }
  const open = () => story.has('chapter_two') || (story.has('tin') || story.has('tin_lost')) && !story.has('served');
  const door = () => stairAt(walker.x,walker.z,walker.height).shop ? walker.x<40.9 && Math.abs(walker.z-SHOP.z)<1 && LEAVE : open() && !game.gathering && atDoorstep(walker) && ENTER;
  const homeward = () => { const liuba = story.has('sugar') && !story.has('home') && someone('Tanti Liuba')?.at; return liuba && Math.hypot(liuba.x-walker.x,liuba.z-walker.z)<2 && HOMEWARD; };
  function arrive(name) { game.restage(); Object.assign(walker,ARRIVE[name],{ height:stairAt(ARRIVE[name].x,ARRIVE[name].z).height,speed:0,slide:undefined }); game.face(walker.heading,0.08); }
  const way = createWayHome(game,arrive);
  // In the chapter it is always day in there, and moș Grigore speaks first. Afterwards the hour is the player’s, and one only looks in.
  function visit(inside) { sound.hinge(); game.through('',async()=>{ if (inside) await game.stockShop(); if (game.mode!=='walk') return; game.clear(); const visits = story.has('chapter_two'), first = inside && !visits && !story.has('inside'); if (inside && !visits) { story.set('inside'); game.setHour('day',0); } arrive(inside ? 'door' : 'out'); if (first) game.speak(someone(KEEPER).person); }); }
  // After a talk: a card and the next part of the morning, or the queue begins to move, or tanti Liuba goes home, or everybody runs.
  function moveOn() {
    const next = Object.keys(CARDS).find(id=>turns.has(id)), sent = turns.has('sugar_wanted'), walks = sent || turns.has('potatoes'), lines = turns.has('ira_ahead') || turns.has('ira_behind'); turns.clear(); if (game.mode!=='walk' || game.chapter!==CHAPTERS[1]) return;
    if (next) { const [time,says,view] = CARDS[next]; game.through([el('b',{ textContent:time }),el('span',{ textContent:says })],()=>{ if (game.mode!=='walk') return; game.obey(); if (next==='home') way.start(); else arrive(next); },4000,view); }
    else if (lines) game.lineUp(); else if (walks) { game.restage(true); if (sent) game.call('Tanti Liuba','L11'); }
  }
  // Bădia Vasile pays as soon as one is in the notebook, also when one walks away from him, and Marcel sees the bag and comes out with it by himself.
  function step() {
    if (game.mode!=='walk' || !game.ready || game.talking) return;
    // Whoever left the game on the way home, or before there was one, walks it from the shop.
    if (story.has('home') && !story.has('sugar_got') && !way.begun && someone('Tanti Liuba')) return void game.through('',way.start);
    if (story.has('written') && !story.has('paid') && !story.has('served')) { const { person } = someone('Bădia Vasile'); if (story.heard(person.id,'Va3')) story.set('paid'); else game.speak(person); return; }
    if (game.remark || !story.has('sugar') || story.has('potatoes') || story.has('home') || story.heard('19','Z8')) return;
    const marcel = folk.all.get('19'); if (marcel?.here && Math.hypot(marcel.at.x-walker.x,marcel.at.z-walker.z)<3) game.speak(marcel.person);
  }
  return { opens,visit,moveOn,step,way,
    door:{ where:['shop','yard'],find:door,act:what=>game.ready && visit(what===ENTER) },
    homeward:{ where:['yard'],find:homeward,act() { story.set('home'); moveOn(); } } };
}
