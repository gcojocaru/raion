// The shop of chapter 2 and the way home from it. Its door is open for whoever comes to be served, and again once the chapter is over, until the next one begins. One goes in and out while the picture is dark, and it is dark between its queues as well. The first time the room is built meanwhile, behind a card with the front of the shop. Who stands where is in world/shop-plan.js.
import * as THREE from 'three';
import { stairAt } from './world/stair-plan.js';
import { ARRIVE } from './world/shop-plan.js';
import { DOOR as SHOP, atDoorstep } from './world/race-plan.js';
import { KEEPER } from './world/queue-plan.js';
import { STOCK, stockFor, inPlace } from './world/goods.js';
import { CHAPTERS } from './chapter.js';
import { bag } from './world/bag.js';
import { el } from './tools/dom.js';
import { createWayHome, PUT } from './way-home.js';

const ENTER = { does:'intră în magazin' }, LEAVE = { does:'ieși din magazin' }, HOMEWARD = { does:'mergi acasă cu tanti Liuba' };
const CARDS = { served:['8:25','S-a oprit ploaia.',{ eye:[33,1.5,28],aim:[36,4,-10],fov:45 }],home:['8:45','Acasă, la braț cu tanti Liuba',{ eye:[30,2,16],aim:[5,5,-20],fov:42 }] };

// While the room is built. It is true at any hour, because after the chapter one comes whenever one likes.
const OPENING = { name:'Magazin nr. 14',says:'Se deschide ușa…',view:{ eye:[33,1.6,24.5],aim:[39.5,2.2,16.8],fov:50 } };

// `game` is what main.js shares with the parts of a chapter.
export function createShopping(game) {
  let seen = false; // Whether the hero has been inside: the card is for the first time.
  const { folk,sound,walker,story,turns } = game, someone = name => [...folk.all.values()].find(o=>o.here && o.person.name===name);
  // It is eight: what is left on the shelves for whoever has this place, or nothing yet.
  function opens(place) { for (const id of STOCK) story.set(id,false); if (place) for (const id of stockFor(place)) story.set(id); }
  const open = () => game.chapter===CHAPTERS[1] && (story.has('chapter_two') || (story.has('tin') || story.has('tin_lost')) && !story.has('served'));
  const door = () => stairAt(walker.x,walker.z,walker.height).room==='shop' ? walker.x<40.9 && Math.abs(walker.z-SHOP.z)<1 && LEAVE : open() && !game.gathering && atDoorstep(walker) && ENTER;
  const homeward = () => { const liuba = story.has('sugar') && !story.has('home') && someone('Tanti Liuba')?.at; return liuba && Math.hypot(liuba.x-walker.x,liuba.z-walker.z)<2 && HOMEWARD; };
  function arrive(name) { game.restage(); Object.assign(walker,ARRIVE[name],{ height:stairAt(ARRIVE[name].x,ARRIVE[name].z).height,speed:0,slide:undefined }); game.face(walker.heading,0.08); }
  const way = createWayHome(game,arrive);
  // In the chapter it is always day in there, and moș Grigore speaks first. Afterwards the hour is the player’s, and one only looks in.
  function visit(inside) {
    const builds = inside && !seen, { name,says,view } = OPENING; sound.hinge(); seen ||= inside;
    game.through(builds ? [el('b',{ textContent:name }),el('span',{ textContent:says })] : '',async()=>{ if (inside) await game.stockShop(); if (game.mode!=='walk') return; game.clear(); const visits = story.has('chapter_two'), first = inside && !visits && !story.has('inside'); if (inside && !visits) { story.set('inside'); game.setHour('day',0); } arrive(inside ? 'door' : 'out'); if (first) game.speak(someone(KEEPER).person); },...(builds ? [2500,view,game.stockShop] : []));
  }
  // After a talk: a card and the next part of the morning, or the queue begins to move, or tanti Liuba goes home, or everybody runs.
  // What one buys once the chapter is over is in its place at home as soon as the talk is.
  function moveOn() {
    if (story.has('chapter_two')) for (const g of inPlace(story.has)) if (!story.has(g.put)) story.set(g.put);
    const next = Object.keys(CARDS).find(id=>turns.has(id)), sent = turns.has('sugar_wanted'), walks = sent || turns.has('potatoes'), lines = turns.has('ira_ahead') || turns.has('ira_behind'); turns.clear(); if (game.mode!=='walk' || game.chapter!==CHAPTERS[1]) return;
    if (next) { const [time,says,view] = CARDS[next]; game.through([el('b',{ textContent:time }),el('span',{ textContent:says })],()=>{ if (game.mode!=='walk') return; game.obey(); if (next==='home') way.start(); else arrive(next); },4000,view); }
    else if (lines) game.lineUp(); else if (walks) { game.restage(true); if (sent) game.call('Tanti Liuba','L11'); }
  }
  // Once tanti Liuba has told him whose it is, he carries her bag until they are home, and there it stands by the bench. It hangs straight down from his fingers, however the hand turns, and swings a little behind each step.
  const sumca = bag(), GRIP = new THREE.Vector3(-0.022,-0.088,0), hand = new THREE.Vector3(); game.scene.add(sumca);
  const carries = () => game.mode==='walk' && story.has('sugar') && !story.has('sugar_got');
  function carry() {
    const { way:{ put,on } } = shopping, home = story.has('sugar_got') && !on; if (!(sumca.visible = game.mode==='walk' && game.chapter===CHAPTERS[1] && story.has('sugar'))) return;
    if (home) { sumca.position.copy(PUT); sumca.rotation.set(0,0.12,0); return; }
    const { rightHand } = game.hero.anchors, { phase,speed } = game.hero.motion, much = Math.min(1,speed)*(1-put); rightHand.updateWorldMatrix(true,false); hand.copy(GRIP).applyMatrix4(rightHand.matrixWorld);
    sumca.position.copy(hand).lerp(PUT,put); sumca.rotation.set(0.05*much*Math.sin(2*Math.PI*phase+0.6),walker.heading+Math.PI/2+0.12*put,0.09*much*Math.sin(2*Math.PI*phase-0.7),'YXZ');
  }
  // Bădia Vasile pays as soon as one is in the notebook, also when one walks away from him, and Marcel sees the bag and comes out with it by himself.
  function step() {
    carry(); if (game.mode!=='walk' || !game.ready || game.talking) return;
    // Whoever left the game on the way home, or before there was one, walks it from the shop.
    if (story.has('home') && !story.has('sugar_got') && !way.begun && someone('Tanti Liuba')) return void game.through('',way.start);
    if (story.has('written') && !story.has('paid') && !story.has('served')) { const { person } = someone('Bădia Vasile'); if (story.heard(person.id,'Va3')) story.set('paid'); else game.speak(person); return; }
    if (game.remark || !story.has('sugar') || story.has('potatoes') || story.has('home') || story.heard('19','Z8')) return;
    const marcel = folk.all.get('19'); if (marcel?.here && Math.hypot(marcel.at.x-walker.x,marcel.at.z-walker.z)<3) game.speak(marcel.person);
  }
  const shopping = { opens,visit,moveOn,step,way,
    // What the hero does with his hands, and where he looks.
    does:delta=>way.on ? way.does(delta) : carries() ? 'bag' : undefined,get loaded() { return carries(); },
    // What tanti Liuba says outside the shop and on the way home is heard to its end: Esc only pauses it.
    get stays() { return story.has('served') && !story.has('sugar_got') && game.talk.person?.name==='Tanti Liuba'; },
    door:{ where:['shop','yard'],find:door,act:what=>game.ready && visit(what===ENTER) },
    homeward:{ where:['yard'],find:homeward,act() { story.set('home'); moveOn(); } } };
  return shopping;
}
