// Chapter 3 as it is played from the depot on: the search for the player while the telenovela is loud (world/search-plan.js), what one takes besides and what it costs, the torch, the power that goes, and the evening in flat 79, when the two come to listen.
// Everybody's words are in world/places.js, who stands where is in world/depot-plan.js, and the way in and out is in break-in.js.
import { CHAPTERS } from './chapter.js';
import { DEPOT, GATE, LISTENER, PASS, PLAYER, atGate, inDepot, round } from './world/depot-plan.js';
import { LEFT, LOOT, ROOM, boxAt, createSearch, filled, taken } from './world/search-plan.js';
import { HOME } from './world/stair-plan.js';

const SHAKE = { does:'scutură cutia' }, ENOUGH = { does:'ajunge, hai acasă' }, RAN = ['galoshes','galoshes_two','galoshes_many'], DUDS = ['dud1','dud2','dud3','dud4'];
// What Vadic whispers when it becomes loud or quiet, each once, and the light of the torch and then of his match. In flat 79 there is a candle.
const WHISPERS = { quiet:['D1','D2','D3'],loud:['D4','D5','D6'] }, TORCH = { at:[GATE.x,1.5,DEPOT.far+0.3],much:3.2,tone:'#fff1d6' }, MATCH = { at:[DEPOT.right-1.6,1.25,DEPOT.far+1.3],much:3.5,tone:'#ffae5a' };
// How long the three listen before anybody speaks, in seconds, from where one sees them meanwhile, and which line of the talks is on the cassette.
const LISTEN = 11, VIEW = { eye:[10.9,HOME.height+1.3,-43],aim:[11.15,HOME.height+0.55,-40.1],fov:44 }, SONGS = { rap:'D23',rock:'D25' };

// `game` is what main.js shares with the parts of a chapter, and `leave` takes the hero out of the depot.
export function createCassette(game,leave) {
  const { story,sound,walker } = game; let search = null, late = false, full = false, whispered = { quiet:0,loud:0 }, dark = false, asked = '', waited = 0, seated = false;
  const vadic = () => [...game.folk.all.values()].find(o=>o.here && o.person.name==='Vadic')?.person, on = () => game.chapter===CHAPTERS[2] && game.mode==='walk';
  // Whether one may shake boxes: until the player is found, and after that for as long as one dares.
  const looks = () => !story.has('box_shaken') || story.has('greedy') && !story.has('enough') && !story.has('grabbed');
  const speak = () => { const who = vadic(); if (who) game.speak(who); }, searching = () => !!search && looks() && !game.talking, whisper = id => game.cues.push(()=>vadic() && game.call('Vadic',id));
  // Everything in the bag, or nothing any more.
  const weigh = () => { const things = taken(story.has); for (const [id,is] of [['wares',things.some(t=>t!==LEFT)],['bag_full',things.length>2 || things.includes('loot_telly')]]) if (story.has(id)!==is) story.set(id,is); search?.carry(things.length); };
  function empty() { for (const id of taken(story.has)) story.set(id,false); weigh(); }
  // Whoever is seen runs, with a box and without the bag. The first three times the garage shuts behind him, and Jora looks into it.
  function flee() { const next = RAN.find(id=>!story.has(id)); if (next) { story.set(next); story.set('depot_go',false); } empty(); search = null; leave(); }
  // With the player in hand nobody runs any more: the bag is what it costs.
  function caught() { sound.kick(); game.held.clear(); if (story.has('box_shaken')) { empty(); story.set('grabbed'); } else if (!story.has('light_men') && !story.has('galoshes')) { story.set('spotted'); speak(); } else flee(); }
  // F at a box: first one shakes it, and then one takes what is in it, or puts it back.
  function shake(box) {
    const open = search.shaken.has(box.id), found = search.shake(box); if (found==='caught') return caught(); if (open) return swap(found);
    if (game.counting()) game.stats.boxes = (game.stats.boxes ?? 0)+1;
    if (found==='right') { sound.rustle(); sound.click(true); story.set('box_shaken'); game.cues = [()=>game.think('right')]; }
    else if (found===LEFT) { sound.sit(); game.cheer('Galoși!',true); game.cues.push(()=>DUDS.some(id=>game.think(id))); }
    else { sound.rustle(); game.cues.push(()=>game.think(found)); }
  }
  function swap(id) {
    const has = story.has(id); if (!has && filled(taken(story.has))+LOOT[id][0]>ROOM) { sound.sit(); game.cheer('Nu încape!',true); if (!full) { full = true; whisper('F3'); } return; }
    sound.rustle(); story.set(id,!has); weigh();
  }
  function does(box) {
    if (!box || !search.shaken.has(box.id)) return box && SHAKE; const id = search.holds[box.id], [places,name] = LOOT[id];
    return { does:story.has(id) ? `pune la loc ${name}` : `ia ${name}: ${places===1 ? 'un loc' : places+' locuri'}, libere ${ROOM-filled(taken(story.has))}` };
  }
  // In the box with the player nothing is left.
  const reached = () => boxAt(walker,new Set(search.shaken.has(search.right) ? [search.right] : []));
  // What goes on in the depot, once nobody is talking.
  function inside(delta) {
    if (story.has('keep')) return leave(); const found = story.has('box_shaken');
    // After a reload nobody searches on: the boxes are not the same any more.
    if (found && !search && looks()) story.set('enough');
    if (!looks()) {
      if (game.remark || game.cues.length) return; if (Math.hypot(walker.x-PASS.in.x,walker.z-PASS.in.z)<1.5) return speak();
      // He brings it to the two at the door.
      return void game.through('',()=>{ if (game.mode!=='walk') return; Object.assign(walker,PASS.in,{ speed:0 }); game.face(PASS.in.heading,0.08); });
    }
    if (story.has('spotted') && !story.has('light_men') && !story.has('galoshes')) return flee();
    if (!search) { search = createSearch(); late = full = false; empty(); for (const id of ['bolts','search']) game.cues.push(()=>game.think(id)); }
    if (found && !late) { late = true; search.more(); whisper('F1'); }
    const now = search.step(delta,walker.speed>0.25); if (now==='caught' || now==='over') return caught(); if (now==='last') return whisper('F2');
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
    if (searching()) document.body.dataset.telly = search.loud ? 'loud' : 'quiet'; else delete document.body.dataset.telly;
    if (story.has('tape_on')!==dark) { dark = !dark; if (dark && game.talking) sound.crowd(false); }
    // Whoever begins anew, or goes elsewhere, gets up.
    if (seated && !(on() && game.home && story.has('let_in'))) seated = false;
    if (!on() || !game.ready || game.talking) return; if (!story.has('depot_plan')) { asked = ''; whispered = { quiet:0,loud:0 }; }
    if (here) return inside(delta);
    // One opens to them from the landing, and all three go in together.
    if (game.home || story.has('let_in') && !story.has('chapter_three')) return home(delta);
    if (story.has('keep')) return void game.think('bolts_keep',1);
    // Outside with his galoshes he hears what they think of them.
    const ran = RAN.findLast(id=>story.has(id)); if (ran && ran!==asked && !story.has('depot_go') && game.stop==='quarter' && atGate(walker)) { asked = ran; speak(); }
  }
  const visited = () => on() && !inDepot(walker) && story.has('keep') && game.talk.person?.name==='Vadic' && !story.has('chapter_three');
  return { step,get search() { return search; },
    // How loud the television is in here, or nothing where one does not hear it like that.
    get telly() { return searching() ? +search.loud : undefined; },
    get light() {
      if (seated) return { at:[PLAYER.x+0.5,HOME.height+0.8,PLAYER.z-0.55],much:2,tone:MATCH.tone }; if (visited()) return { at:[walker.x+0.25,walker.height+1.3,walker.z],much:2.2,tone:MATCH.tone };
      return !inDepot(walker) || story.has('keep') && !game.talking ? null : story.has('guard_saw') ? MATCH : story.has('tape_on') || story.has('grabbed') || story.has('spotted') && !story.has('galoshes') && game.talking ? TORCH : null;
    },
    // Whether the hero squats before the player, and how one sees the three until somebody speaks.
    get seated() { return seated; },view:() => seated && !game.talking && !story.has('chapter_three') ? VIEW : null,
    // From the box on, and with the two at home, one hears it to its end: Esc only pauses it.
    get stays() { return on() && inDepot(walker) && story.has('box_shaken') || visited(); },
    offer:{ where:['depot'],find:()=>searching() && (story.has('box_shaken') && atGate(walker) ? ENOUGH : does(reached())),act:what=>{ if (what===ENOUGH) story.set('enough'); else shake(reached()); } } };
}
