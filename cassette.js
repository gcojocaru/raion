// Chapter 3 as it is played from the depot on: the search for the player while the telenovela is loud (world/search-plan.js), what one takes besides and what it costs, the bag (loot-bag.js), the guard at the door, the torch, the power that goes, and the evening in flat 79, when the two come to listen.
// Everybody's words are in world/places.js, who stands where is in world/depot-plan.js, and the way in and out is in break-in.js.
import { OUTSIDE } from './break-in.js';
import { CHAPTERS } from './chapter.js';
import { createLootBag } from './loot-bag.js';
import { DEPOT, GATE, LISTENER, PASS, PLAYER, atGate, inDepot, round } from './world/depot-plan.js';
import places from './world/places.js';
import { BAG, END, FILLS, GLASS, LEFT, LOOT, NOTHING, STONES, boxAt, createSearch, pack, size, taken } from './world/search-plan.js';
import { HOME } from './world/stair-plan.js';
import { el } from './tools/dom.js';

const OPEN = { does:'deschide cutia' }, ENOUGH = { does:'ajunge, hai acasă' }, HEARD = ['Șșș! V-au auzit.','Încă o dată, și fugiți!'], RAN = ['galoshes','galoshes_two','galoshes_many'];
// What one finds and leaves there: the word for it, and what the hero thinks, each once.
const DUDS = { [LEFT]:['Galoși!','dud1','dud2'],[GLASS]:['Cioburi!','dud3'],[STONES]:['Caldarîm!','dud4'],[NOTHING]:['Goală!'] };
// They only hear him and those outside, so while one of them speaks one sees the door with his torch in it, and Vadic and Jora before it.
const OUTDOORS = ['Paznicu’','Cineva din drum','Raionu’'], DOOR = { eye:[GATE.x+0.15,1.5,DEPOT.far+3.7],aim:[GATE.x,1.1,DEPOT.far],fov:44 };
// What Vadic whispers when it becomes loud or quiet, each once, and the light of the torch and then of his match. In flat 79 there is a candle.
const WHISPERS = { quiet:['D1','D2','D3'],loud:['D4','D5','D6'] }, TORCH = { at:[GATE.x,1.5,DEPOT.far+0.3],much:3.2,tone:'#fff1d6' }, MATCH = { at:[DEPOT.right-1.6,1.25,DEPOT.far+1.3],much:3.5,tone:'#ffae5a' };
// Why they had to run without the player: on a card with the garages behind it, from which one goes in once more, or stays outside.
const FAILED = { caught:'V-au auzit de trei ori. Ați fugit cu prima cutie care v-a picat în mînă.',over:'S-a terminat filmu’, și tăt raionu’ iese să fumeze. Ați fugit cu prima cutie care v-a picat în mînă.',ran:'Paznicu’ v-a văzut. Ați fugit cu prima cutie care v-a picat în mînă.' };
const FOREVER = 2**31-1;
// How long the three listen before anybody speaks, in seconds, from where one sees them meanwhile, and which line of the talks is on the cassette.
const LISTEN = 11, VIEW = { eye:[10.9,HOME.height+1.3,-43],aim:[11.15,HOME.height+0.55,-40.1],fov:44 }, SONGS = { rap:'D23',rock:'D25' };

// `game` is what main.js shares with the parts of a chapter, and `visit` takes the hero into the depot, or out of it (break-in.js).
export function createCassette(game,visit) {
  const { story,sound,walker } = game, gauge = createGauge(document.getElementById('search')), bag = createLootBag(document.getElementById('loot'),places.flags); let search = null, again = false, late = false, full = false, whispered = { quiet:0,loud:0,last:0 }, dark = false, asked = '', waited = 0, seated = false, atDoor = false; // `atDoor` is whether the guard looks in.
  const vadic = () => [...game.folk.all.values()].find(o=>o.here && o.person.name==='Vadic')?.person, on = () => game.chapter===CHAPTERS[2] && game.mode==='walk';
  // Whether one may open boxes: until the player is found, and after that for as long as one dares.
  const looks = () => !story.has('box_shaken') || story.has('greedy') && !story.has('enough') && !story.has('grabbed');
  const speak = () => { const who = vadic(); if (who) game.speak(who); }, searching = () => !!search && looks() && !game.talking, whisper = id => game.cues.push(()=>vadic() && game.call('Vadic',id));
  // Everything in the bag, or nothing any more.
  const weigh = () => { const things = taken(story.has); for (const [id,is] of [['wares',things.some(t=>t!==LEFT)],['bag_full',things.length>2 || things.includes('loot_telly')]]) if (story.has(id)!==is) story.set(id,is); search?.carry(things.reduce((sum,id)=>sum+size(id),0)/(BAG.wide*BAG.tall)); };
  function empty() { for (const id of taken(story.has)) story.set(id,false); weigh(); }
  // Whoever has to run without the player has failed, and has a box of left galoshes. The first three times Jora looks into it.
  function fail(why) {
    const next = RAN.find(id=>!story.has(id)); if (next) story.set(next); story.set('depot_go',false); empty(); search = null; let way = null;
    const button = (id,text) => el('button',{ type:'button',textContent:text,value:id }), keys = { KeyF:'again',Enter:'again',Escape:'out' };
    // A key that was meant for a box does not answer before the card is there.
    const keeps = e => !document.body.classList.contains('posed') || !(way ??= e.type==='keydown' ? keys[e.code] : e.target.closest?.('#loading button')?.value);
    game.through([el('b',{ textContent:'Fără magnitofon' }),el('span',{ textContent:FAILED[why] }),el('div',{ className:'ways' },button('again','F – mai încearcă'),button('out','Esc – rămîi afară'))],()=>{
      if (game.mode!=='walk') return; Object.assign(walker,PASS.out,{ height:0,speed:0,slide:undefined }); game.face(PASS.out.heading,0.08); again = way==='again'; if (!next) story.set('depot_go'); game.restage();
    },FOREVER,{ ...OUTSIDE,keeps });
  }
  // The first time somebody hears something the guard looks in, if Vadic is there to answer him. With the player in hand nobody runs any more: the bag is what it costs.
  function heard() { sound.kick(); if (vadic() && !story.has('box_shaken') && !story.has('light_men') && !story.has('galoshes')) { game.held.clear(); search.calm(); story.set('spotted'); atDoor = true; return speak(); } game.cheer(HEARD[search.fills-1],true); }
  function caught(why) { sound.kick(); game.held.clear(); if (story.has('box_shaken')) { empty(); story.set('grabbed'); } else fail(why); }
  // F at a box: one that is closed one opens, and from an open one one takes what is in it, or puts it back.
  function open(box) {
    if (search.shaken.has(box.id)) return swap(box); const found = search.shake(box);
    if (game.counting()) game.stats.boxes = (game.stats.boxes ?? 0)+1;
    if (found==='right') { sound.rustle(); sound.click(true); story.set('box_shaken'); game.cues = [()=>game.think('right')]; }
    else if (DUDS[found]) { const [word,...thoughts] = DUDS[found]; sound.sit(); game.cheer(word,true); game.cues.push(()=>thoughts.some(id=>game.think(id))); }
    else sound.rustle();
  }
  function swap(box) {
    const id = search.holds[box.id], has = story.has(id); if (!has && !pack([...taken(story.has),id])) { sound.sit(); game.cheer('Nu încape!',true); if (!full) { full = true; whisper('F3'); } return; }
    sound.rustle(); search.reach(box,!has); story.set(id,!has); weigh(); if (!has) game.think(id);
  }
  function does(box) {
    if (!box || !search.shaken.has(box.id)) return box && OPEN; const id = search.holds[box.id], name = LOOT[id][2]; if (story.has(id) && !search.emptied.has(box.id)) return; // One box of galoshes is enough.
    return { does:`${story.has(id) ? 'pune la loc' : 'ia'} ${name}` };
  }
  // From an open box in which there is nothing to take one goes on to the next.
  const reached = () => boxAt(walker,new Set([...search.shaken].filter(id=>!LOOT[search.holds[id]])));
  // What lies open before the hero and could go into the bag.
  const offered = () => { const box = reached(), id = box && search.shaken.has(box.id) && search.holds[box.id]; return id && !story.has(id) ? id : undefined; };
  // What goes on in the depot, once nobody is talking.
  function inside(delta) {
    if (story.has('keep')) return visit(false); const found = story.has('box_shaken');
    // After a reload nobody searches on: the boxes are not the same any more.
    if (found && !search && looks()) story.set('enough');
    if (!looks()) {
      if (game.remark || game.cues.length) return; if (Math.hypot(walker.x-PASS.in.x,walker.z-PASS.in.z)<1.5) return speak();
      // He brings it to the two at the door.
      return void game.through('',()=>{ if (game.mode!=='walk') return; Object.assign(walker,PASS.in,{ speed:0 }); game.face(PASS.in.heading,0.08); });
    }
    if (atDoor) { atDoor = false; if (story.has('light_men')) game.cheer('Paznicu’ a plecat. Căutați mai departe!'); }
    if (story.has('spotted') && !story.has('light_men') && !story.has('galoshes')) return fail('ran');
    if (!search) { search = createSearch(); late = full = false; empty(); for (const id of ['bolts','search']) game.cues.push(()=>game.think(id)); }
    if (found && !late) { late = true; search.more(); whisper('F1'); }
    const now = search.step(delta,walker.speed); if (now==='caught' || now==='over') return caught(now); if (now==='heard') return heard(); if (now==='last') { if (!whispered.last++) whisper('F2'); return; }
    const says = WHISPERS[now]?.[whispered[now]]; if (says && !game.remark && !game.cues.length && vadic()) { whispered[now]++; game.call('Vadic',says); }
  }
  // What is on the cassette, wherever the player stands: a tune of our own, and the voice once it is recorded.
  function plays() { const kind = story.has('rap') ? 'rap' : 'rock', at = [PLAYER.x,HOME.height+0.2,PLAYER.z], voice = [...game.folk.all.values()].find(o=>o.person.name==='Vadic')?.person.talk.find(l=>l.id===SONGS[kind])?.sound; sound.cassette(kind,at); if (voice) sound.say([[voice,at]]); }
  // The two come a while after the hero, and knock until the door is opened. Then the three squat on the bare floor and listen.
  function home(delta) {
    if (!story.has('keep')) return;
    if (story.has('chapter_three')) {
      if (seated) return void game.through('',()=>{ seated = false; game.restage(); });
      if (story.has('wares') && !story.has('sold_dear') && !story.has('sold_cheap')) game.think('bag',1.5); return;
    }
    if (story.has('let_in')) {
      if (seated) return void ((waited -= delta)<0 && speak());
      return void game.through('',()=>{ if (game.mode!=='walk') return; seated = true; waited = LISTEN; Object.assign(walker,LISTENER,{ heading:round(LISTENER.x,LISTENER.z),speed:0,slide:undefined }); game.face(walker.heading,0.3); game.restage(); plays(); });
    }
    if (game.remark) return;
    if (!story.has('knock')) { if (game.think('tape',1.5)) { plays(); return void (waited = 4); } if ((waited -= delta)<0) { story.set('knock'); game.restage(); waited = 0; } return; }
    if ((waited -= delta)<0) { waited = 7; sound.knock(); game.think('knock',1.2); }
  }
  function step(delta) {
    const here = on() && inDepot(walker); if (!here && search) { search = null; if (!story.has('keep')) empty(); }
    if (searching()) document.body.dataset.telly = search.loud ? 'loud' : 'quiet'; else delete document.body.dataset.telly; gauge(searching() ? search : null); if (searching()) bag(taken(story.has),offered()); else bag(); if (search || !here) game.depot?.show(search);
    if (story.has('tape_on')!==dark) { dark = !dark; if (dark && game.talking) sound.crowd(false); }
    // Whoever begins anew, or goes elsewhere, gets up.
    if (seated && !(on() && game.home && story.has('let_in'))) seated = false;
    if (!on() || !game.ready || game.talking) return; if (!story.has('depot_plan')) { asked = ''; whispered = { quiet:0,loud:0,last:0 }; again = false; }
    if (here) return inside(delta);
    // One opens to them from the landing, and all three go in together.
    if (game.home || story.has('let_in') && !story.has('chapter_three')) return home(delta);
    if (story.has('keep')) return void game.think('bolts_keep',1);
    // Outside with his galoshes he hears what they think of them.
    const ran = RAN.findLast(id=>story.has(id)); if (ran && ran!==asked && !story.has('depot_go') && game.stop==='quarter' && atGate(walker)) { asked = ran; return speak(); }
    // From the card one goes in again, as soon as they have said what is in the box.
    if (again && game.stop==='quarter') { again = false; story.set('depot_go'); visit(true); }
  }
  const visited = () => on() && !inDepot(walker) && story.has('keep') && game.talk.person?.name==='Vadic' && !story.has('chapter_three');
  return { step,get search() { return search; },
    // How loud the television is in here, or nothing where one does not hear it like that.
    get telly() { return searching() ? +search.loud : undefined; },
    get light() {
      if (seated) return { at:[PLAYER.x+0.5,HOME.height+0.8,PLAYER.z-0.55],much:2,tone:MATCH.tone }; if (visited()) return { at:[walker.x+0.25,walker.height+1.3,walker.z],much:2.2,tone:MATCH.tone };
      if (this.door()) return TORCH; return !inDepot(walker) || story.has('keep') && !game.talking ? null : story.has('guard_saw') ? MATCH : story.has('tape_on') || story.has('grabbed') || story.has('spotted') && !story.has('galoshes') && game.talking ? TORCH : null;
    },
    // Whether the hero squats before the player, and how one sees the three until somebody speaks.
    get seated() { return seated; },view:() => seated && !game.talking && !story.has('chapter_three') ? VIEW : null,
    // The door, while somebody behind it speaks.
    door:() => game.talking && inDepot(walker) && OUTDOORS.includes(game.talk.line?.by) ? DOOR : null,
    // From the box on, and with the two at home, one hears it to its end: Esc only pauses it.
    get stays() { return on() && inDepot(walker) && story.has('box_shaken') || visited(); },
    offer:{ where:['depot'],find:()=>searching() && (story.has('box_shaken') && atGate(walker) ? ENOUGH : does(reached())),act:what=>{ if (what===ENOUGH) story.set('enough'); else open(reached()); } } };
}
// What is left of the film, how much noise one makes, and how often it was too much.
function createGauge(root) {
  const time = el('b'), bar = el('i'), marks = Array.from({ length:FILLS },()=>el('s')); root.replaceChildren(el('p',{},'Pînă la sfîrșitu’ filmului',time),el('p',{},'Zgomot',el('span',{ className:'bar' },bar),el('span',{ className:'marks' },...marks)));
  return search => {
    root.hidden = !search; if (!search) return; const left = Math.ceil(search.left), text = `${Math.floor(left/60)}:${String(left%60).padStart(2,'0')}`; if (time.textContent!==text) time.textContent = text;
    time.classList.toggle('late',left<=END); bar.style.width = `${(100*search.noise).toFixed(1)}%`; bar.classList.toggle('late',search.noise>0.7); marks.forEach((mark,i)=>mark.classList.toggle('on',i<search.fills));
  };
}
