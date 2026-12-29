// Raion: make someone, then walk around the yard as them.
import * as THREE from 'three';
import { createCharacter } from './character/character-three.js';
import { mountEditor } from './character/character-editor.js';
import { serializeCharacter, parseCharacter } from './character/character.js';
import { buildDistrict, YARD, YARD_SIDE, START } from './world/district.js';
import { HOME_SIDE } from './world/behind.js';
import { stairGround } from './world/footing.js';
import { ENTRY, BASE, FLOOR, BACK, HOME, stairAt, roomAt, porchCeiling, behindWall } from './world/stair-plan.js';
import { atDoor, roomOf, closetAt, INSIDE, LANDING, BEDSIDE, PILLOW, CLOCK, WARDROBE, VIEW, GLASS, switchAt, pencilAt, radioAt, RADIO as TABLE, place } from './world/flat-plan.js';
import { createLight, flow } from './world/light.js';
import { HOURS, hourOf } from './world/hours.js';
import { WEATHERS } from './world/weather.js';
import { photosReady } from './world/stock.js';
import { powerAt, STAIRS, STREET, SHOP, FAILING } from './world/power.js';
import { createBreath } from './world/breath.js';
import { bare, createCold } from './cold.js';
import { createChatter } from './chatter.js';
import { about, createBirds } from './world/birds.js';
import { flocks } from './world/flock.js';
import { createFootprints } from './world/footprints.js';
import { createSound, footing, STATIONS } from './world/sound.js';
import { flowUniforms } from './world/world-kit.js';
import { rankFade } from './world/geom.js';
import { createLook } from './look.js';
import { steer, isWalkKey, stepWalker, chase, trail, turnTo, WALK } from './walk.js';
import { FIRST, stranger } from './people.js';
import { BASIC, comeBack, clothesOf, basics, owned, choosy, wears, isOn, putOn, undone } from './closet.js';
import { createFolk } from './folk.js';
import { plainly, lookAt, attend, speaking } from './mood.js';
import { reply } from './character/acting.js';
import { createConversation } from './conversation.js';
import { mountTalk, holds, soon, opening as begins } from './talk.js';
import places from './world/places.js';
import { mountJournal, quests, countQuests, finished, settled } from './journal.js';
import { drawPockets, drawGift, pockets, purse, affords, lei } from './pockets.js';
import { drawCard } from './buletin.js';
import { mountPage } from './paper.js';
import { lesson, unseen } from './lessons.js';
import { createFlowers } from './flowers.js';
import { createSeeds } from './seeds.js';
import { createTools } from './tools.js';
import { createSausages } from './sausages.js';
import { createGaloshes } from './galoshes.js';
import { createLap } from './lap.js';
import { createCarry } from './carry.js';
import { createCarpets } from './carpets.js';
import { createHoldLamp } from './hold-lamp.js';
import { createSpares } from './spares.js';
import { createPots } from './pots.js';
import { createPickling } from './pickling.js';
import { createKettle } from './kettle.js';
import { createPantry } from './pantry.js';
import { createPeeling } from './peeling.js';
import { createFruit } from './fruit.js';
import { createCatching } from './catching.js';
import { createListening } from './listening.js';
import { createCabbage } from './cabbage.js';
import { createSocks } from './socks.js';
import { createSockHour } from './sock-hour.js';
import { createClothHour } from './cloth-hour.js';
import { createOilcloth } from './oilcloth.js';
import { together } from './stand-in.js';
import { rustles } from './world/stall-goods.js';
import { createScrap, pieces } from './scrap.js';
import { eggAt, pinupAt, washAt, heard, drowsy, DROWSY, SHOUTS, HEIGHTS, BATHROOM, BLACKOUT, IDLE, SNOW, RADIO } from './eggs.js';
import VOICED from './world/find-voices.js';
import { createPillowcase } from './world/pillowcase.js';
import { createPlay } from './world/play.js';
import { bag as shoppingBag } from './world/bag.js';
import { createShelf } from './shelf.js';
import { STRANGERS, COMERS, HEAD, behindShop } from './world/queue-plan.js';
import { placed, shopSolids, BULB, DAYLIGHT } from './world/shop-plan.js';
import { posted, depotSolids, CRACKS, PASS } from './world/depot-plan.js';
import { createRaceGame } from './race-game.js';
import { createRide } from './ride.js';
import { createKiosks } from './kiosk.js';
import { withKiosks } from './world/kiosk-goods.js';
import { createRoom } from './rooms.js';
import { createQueueGame, TAIL, ASIDE } from './queue-game.js';
import { createShopping } from './shopping.js';
import { createBreakIn } from './break-in.js';
import { createAmbush } from './ambush.js';
import { createCassette } from './cassette.js';
import { createUnpacking } from './unpacking.js';
import { createBench } from './bench.js';
import { createFitting } from './fitting.js';
import { createMirror } from './mirror.js';
import { createSoil } from './soil.js';
import { createToys } from './toys-home.js';
import { createTapeDeck } from './tape-deck.js';
import { createBrick } from './brick.js';
import { createTorch } from './torch.js';
import { createWatch } from './watch.js';
import { createCalculator } from './calculator.js';
import { createBook } from './book.js';
import { createPhotos } from './photos.js';
import { createSmena } from './smena.js';
import { createAlbum } from './album.js';
import { createDarkroom } from './darkroom.js';
import { createTelephone } from './telephone.js';
import { createCoffee } from './coffee.js';
import { createAlarm } from './alarm.js';
import { BOOK, BRICK, CALC, CAMERA, OILED, bought, eaten } from './world/stall-goods.js';
import { SCRAPS } from './world/scraps.js';
import { LEGS } from './tap.js';
import { waking, YAWN, LONG, UP } from './wake.js';
import { firm, sill } from './world/race-plan.js';
import { hold } from './character/held.js';
import { detail } from './character/detail.js';
import { mountReport, named, fresh, turnPage, yardReport, sugarReport, cassetteReport } from './report.js';
import { CHAPTERS, PLAYABLE, byNow, chapterAt, faded, flagsOf, peopleOf, letterOf, rewind } from './chapter.js';
import { createMeter } from './meter.js';
import { el } from './tools/dom.js';

const SAVED = 'raion-character-v1', OWN = 'raion-clothes-v1', HOUR = 'raion-evening-v1', WEATHER = 'raion-weather-v1', SOUND = 'raion-sound-v1', STORY = 'raion-story-v1', CHAPTER = 'raion-chapter-v1', HEARD = 'raion-heard-v1', STATS = 'raion-stats-v1', PAST = 'raion-past-v1', LEARNED = 'raion-learned-v1', FPS = 'raion-fps-v1', $ = id => document.getElementById(id);
const TITLE = document.title, calm = matchMedia('(prefers-reduced-motion:reduce)'), store = { get(key) { try { return localStorage.getItem(key); } catch { return null; } },set(key,value) { try { localStorage.setItem(key,value); } catch { /* private window */ } } };
const canvas = $('view');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas,antialias:false,reversedDepthBuffer:true,powerPreference:'high-performance' }); }
catch (error) { $('loading').textContent = 'Jocul are nevoie de WebGL, da’ browserul ista îl are oprit.'; throw error; }
// What is `flat` in a shader (world/stock.js) comes from the last corner of a triangle, but Metal knows only the first, so on a Mac the list of triangles would be written anew for every such draw. All corners have the same value here, so the first will do.
const corner = renderer.getContext().getExtension('WEBGL_provoking_vertex'); corner?.provokingVertexWEBGL(corner.FIRST_VERTEX_CONVENTION_WEBGL);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30,1,0.1,700);
const light = createLight(renderer,scene), look = createLook(renderer,scene,camera), stays = new Set(scene.children), district = buildDistrict(scene), sound = createSound(district.doors,district.lamps.find(p=>p[3]===FAILING));

let kept = null, own = null;
try { const json = store.get(SAVED); if (json) kept = parseCharacter(json); own = JSON.parse(store.get(OWN)); } catch { /* an unreadable save starts over */ }
// What has happened so far: the flags that replies have set, without those the yard no longer knows.
const flags = new Set();
try { for (const id of JSON.parse(store.get(STORY)) ?? []) if (withKiosks(places.flags).some(f=>f.id===id)) flags.add(id); } catch { /* an unreadable story starts over */ }
// Chapter 3 used to end that same evening.
if (flags.has('chapter_three')) for (const id of ['listened','slept']) flags.add(id);
// Before one had to put things in their place at home, chapter 2 ended on the bench, with the sugar.
if (flags.has('chapter_two')) flags.add('sugar_got');
// The lines that were heard, as 'person:line', so that nobody begins with the same one again.
let said = new Set(); try { said = new Set(JSON.parse(store.get(HEARD))); } catch { /* unreadable: they say it once more */ }
// What the player did in the chapter, what was found on the way, and which hints are no longer needed.
let stats = fresh(), known = new Set(), did = unseen(), ended = false, starts = false, news = [], saved = 0, past = [];
try { stats = { ...stats,...JSON.parse(store.get(STATS)) }; known = new Set(JSON.parse(store.get(LEARNED))); } catch { /* unreadable: count and explain anew */ }
// The same figures for the chapters before this one.
try { past = [...JSON.parse(store.get(PAST)) ?? []]; } catch { /* unreadable: their reports begin at nought */ }
const begun = () => flags.size>0 || stats.seconds>0;
// The chapter being played, and whether the card with its day is still to be shown.
let chapter = chapterAt(store.get(CHAPTER)), opening = !begun();
const back = comeBack(kept,own,begun(),FIRST); own = back.own; // The clothes the story began in.
const hero = createCharacter(back.look,{ shadows:true }), walker = { x:START[0],z:START[1],heading:Math.PI,speed:0 };
scene.add(hero.root); stays.add(hero.root);
function wear(look) { hero.setAppearance(look); editor.setValue(hero.value); save(); }
// Until the story begins, what one wears is what one will own.
function save() { if (!begun()) own = clothesOf(hero.value); store.set(SAVED,serializeCharacter(hero.value)); store.set(OWN,JSON.stringify(own)); }
save();
const counting = () => mode==='walk' && (ended || !flags.has(chapter.done)), keep = () => { store.set(STATS,JSON.stringify(stats)); store.set(LEARNED,JSON.stringify([...known])); };
// What was set since the last talk began: it may move everybody to other places (world/shop-plan.js).
const turns = new Set();
const story = { get people() { return places.people; },has:id=>flags.has(id),heard:(person,line)=>mode!=='build' && said.has(person+':'+line),over:id=>settled(places.flags,flags,id),affords:id=>affords(withKiosks(places.flags),flags,id),set(id,on = true) { const gift = on && mode==='walk' && !flags.has(id) && withKiosks(places.flags).find(f=>f.id===id && f.gives); if (gift) receive(gift); if (on) flags.add(id); else flags.delete(id); if (on && mode==='walk') { if (id===chapter.done) ended = true; if (id==='key_back') starts = true; turns.add(id); } tell(); } };
const report = mountReport($('report'),lines=>sound.say(lines.map(text=>[VOICED['me: '+text],null,false,true]).filter(([name])=>name),0.6)), showReport = (first = false,of = chapter) => { held.clear(); const at = CHAPTERS.indexOf(of), next = of===chapter && CHAPTERS[at+1];
  // Tanti Liuba’s knees have never lied.
  if (first && chapter===CHAPTERS[0]) $('report').addEventListener('close',()=>{ if (!ruled()) { setHour(chapter.fades.to,40); setWeather('snow'); say(SNOW); } },{ once:true });
  sound[first ? 'chapter' : 'stamp'](0.5); const mine = of===chapter ? stats : { ...fresh(),...past[at],found:stats.found };
  const by = byNow(of,story); report.show(at===1 ? sugarReport(mine,story.has) : at===2 ? cassetteReport(mine,story.has) : yardReport(mine,new Set(peopleOf(of,places.people).filter(p=>p.talk?.length).map(p=>p.name)).size,flags.has('pillowcase_quiet')),by,letterOf(of,id=>flags.has(id)),next && { chapter:next,begin:next.soon ? null : ()=>startChapter(next) }); };
const journal = mountJournal({ page:$('journal'),track:$('track'),title:()=>chapter.name,idle:()=>chapter.idle,past:()=>CHAPTERS.slice(0,CHAPTERS.indexOf(chapter)),flags:()=>flagsOf(chapter,places.flags),set:flags,over:()=>flags.has(chapter.done),found:()=>stats.found,onReport:of=>showReport(false,of),onFold:open=>sound.paper(open),onNews({ name,done },count) { news = news.filter(n=>n.name!==name); news.push({ name,done,count,left:done ? 6 : 7 }); quiet = -5; } });
const photos = createPhotos(); let picture = '', money = purse(withKiosks(places.flags),flags);
const bag = mountPage($('pockets'),()=>drawPockets(withKiosks(places.flags),flags,{ [bought(BRICK)]:['Joacă-te',()=>{ show(); brick.open(); }],[bought(CALC)]:['Socotește',()=>{ show(); calc.open(); }],...Object.fromEntries(SCRAPS.map((_,i)=>[eaten(i+1),['Citește',()=>{ show(); scrap.open(); }]])),...socks.uses,...oilcloth.uses,...carpets.uses,[bought(BOOK)]:['Citește',()=>{ show(); book.open(); }],[bought(CAMERA)]:photos.prints.length ? ['Uită-te la poze',()=>{ show(); album.open(); }] : ['Ridică-l la ochi',()=>{ show(); smena.raise(); }] }),open=>sound.click(open)), card = mountPage($('buletin'),()=>drawCard(hero.value,picture),open=>sound.click(open));
// What somebody has just handed over shows at once, while they still speak.
let gone = 0;
function receive(flag) { $('got').replaceChildren(...drawGift(flag)); sound.click(true); clearTimeout(gone); gone = setTimeout(()=>$('got').replaceChildren(),6000); }
function tell() {
  if (finished(flagsOf(CHAPTERS[0],places.flags),flags) && places.flags.some(f=>f.id==='yard_known')) flags.add('yard_known');
  did.notes = quests(places.flags,flags).length; did.items = pockets(withKiosks(places.flags),flags).length; journal.draw(); bag.draw(); keep(); store.set(STORY,JSON.stringify([...flags])); builder?.tell();
  const more = purse(withKiosks(places.flags),flags)-money; money += more; if (more && counting()) stats.lei += more; if (more && mode==='walk') say(`${more>0 ? '+' : '−'} ${lei(Math.abs(more)).toLowerCase()}`);
}
const finish = () => { ended = false; if (chapter.fades) store.set(HOUR,chapter.fades.to); keep(); showReport(true); }, mine = plainly(), conversation = createConversation(camera,hero); let answered = '';
const breath = createBreath(scene), cold = createCold(), birds = createBirds(scene,flocks(district.roofs)), soaked = (x,z) => z>YARD.far && firm(district.ground(x,z))<0.5, prints = createFootprints(scene,soaked), yard = { ...YARD,muddy:(x,z)=>!!chapter.mud && soaked(x,z) }, folk = createFolk(scene,district.solids,story,yard), talk = mountTalk($('talk'),story,()=>{ canvas.focus({ preventScroll:true }); if (starts) { starts = false; sound.engine(nearestCar()); } shopping.way.close(); if (ended) finish(); shopping.moveOn(); },
  // The player is heard first, close by, and then the person from where they are. In the editor the camera may be anywhere, so all is close by.
  (line,reply)=>{
    if (line && mode==='walk') { said.add(talk.person.id+':'+line.id); store.set(HEARD,JSON.stringify([...said])); }
    if (reply && counting()) { stats.replies++; did.replies++; } answered = reply?.tone; conversation.turn.begin(line,reply); if (reply && !line) kiosks.served();
    if (line && mode==='walk') sound.prepare(soon(talk.person,line)); const at = line && (offstage(line) ?? ride.folk.where(speaker(line))); return sound.say([[reply?.sound,null,false,false,true],[line?.sound,line && mode==='walk' && [at.x,at.height+1.6,at.z]]].filter(([name])=>name));
  });
stays.add(scene.getObjectByName('breath'));
// Whoever says this line: the one whom the talk is with, or somebody else who is there.
function speaker(line = talk.line) { return line?.by && [...ride.folk.all.values()].find(o=>o.here && o.person.name===line.by)?.person || talk.person; }
// Whoever says it without being there to be seen, like a mother from the floor above. The picture stays with the one she means.
const offstage = line => line.by && places.people.find(p=>p.unseen && p.name===line.by) || undefined;
// The editor saves through `npm run dev`, so the published page does not offer it.
const local = ['localhost','127.0.0.1'].includes(location.hostname); $('edit').parentElement.hidden = !local;
let builder = null, near = null, cues = []; tell();
// Everybody of the chapter comes to the yard. Whoever has a body from the chapter before is there at once, and the others follow one at a time, each made a little at a time with
// two frames in between, so that the page never stalls for long. Until it has loaded nobody is made.
// Where they stand is settled in `restage`, when the picture is dark or they `walk` there. The editor has them all where it put them.
let gathering = true, stage = new Map(), cabin = null;
// Only whoever is at the stop where the hero is (ride.js).
const cast = () => !ride.peopled ? [] : [...peopleOf(chapter,places.people).map(p=>mode!=='build' && stage.get(p.id) || p),...(mode==='build' || !chapter.queue || story.has('inside') ? [] : [...STRANGERS,...COMERS])].filter(p=>(p.place ?? 'yard')===ride.here);
function restage(walk = false) {
  stage = new Map(peopleOf(chapter,places.people).map(p=>[p.id,posted(placed(p,story),story)]));
  // Whoever sits in a car has wound the window down and has the light on, or nobody would find them behind the dark glass.
  cabin = null; for (const { id,kind,x,z } of places.props) if (kind==='car') { const car = district.props.objects.get(id)?.getObjectByName('car'), driver = [...stage.values()].some(p=>p.act==='sit car' && Math.hypot(p.x-x,p.z-z)<1); car?.userData.live(driver); if (driver) cabin = car?.getObjectByName('dome'); }
  const names = new Set(Array.from(folk.all.values(),o=>o.person.name)); folk.show(cast().filter(p=>folk.all.has(p.id) || names.has(p.name)),mode==='build',walk);
}
async function breather() { worked = 2; do await new Promise(done=>setTimeout(done,40)); while (worked && !document.hidden); }
async function gather() {
  // Whoever comes home by trolleybus sees those by the stop first.
  const far = p => ride.on ? Math.hypot(p.x-district.off.x,p.z-district.off.z) : 0;
  restage(); if (gathering) return; gathering = true;
  for (let next;next = cast().filter(p=>!folk.all.has(p.id)).sort((a,b)=>far(a)-far(b))[0];) {
    const body = await folk.grow(next,breather);
    // What they wear is compiled before they come into view.
    if (body) { ride.fewer(); await look.prepare(body); }
    // By `id`, because `restage` may have made new entries meanwhile.
    folk.show(cast().filter(p=>folk.all.has(p.id) || p.id===next.id),mode==='build'); folk.drop(next.id);
  }
  gathering = false;
}
function begin(next) { game.clear(); chatter.stop(); prints.clear(); shopping.way.forget(); ({ past,stats } = turnPage(past,stats,CHAPTERS.indexOf(chapter),CHAPTERS.indexOf(next))); store.set(PAST,JSON.stringify(past)); keep(); chapter = next; for (const id of ['race','line']) $('debug').querySelector(`[data-do=${id}]`).disabled = !next.queue; store.set(CHAPTER,CHAPTERS.indexOf(next)); opening = true; cues = []; paused = { ...next.start }; for (const room in chosen) delete chosen[room]; waited = 0; for (const id in DROWSY) delete stats.found[id]; obey(); gather(); }
function startChapter(next) { show(); begin(next); tell(); go(); }
// A chapter once more from its beginning. What was found and learned stays, and in the first one the hero wears again what the story began in.
function replay(from) { mirror.stop(); rewind(from,withKiosks(places.flags),flags); said.clear(); store.set(HEARD,'[]'); begin(from); remark = null; news = []; tuned = false; show(); wear(from===CHAPTERS[0] ? { ...hero.value,...own } : undone(hero.value,own,flags)); tell(); }
function restart() { flags.clear(); begin(CHAPTERS[0]); remark = null; said.clear(); store.set(HEARD,'[]'); stats = fresh(); known.clear(); did = unseen(); news = []; tuned = false; tunings = station = 0; show(); wear({ ...hero.value,...BASIC }); tell(); }

// The car the walker stands beside.
const nearestCar = () => places.props.filter(p=>p.kind==='car').sort((a,b)=>Math.hypot(a.x-walker.x,a.z-walker.z)-Math.hypot(b.x-walker.x,b.z-walker.z))[0];
const pillowcase = createPillowcase(scene,places.props), play = createPlay(scene,{ ...district,yard:YARD },places.props,sound,()=>flags.has(OILED.swings)), OFF = { does:'dă-te jos' }; let tool = null;
// What the parts of a chapter, each in a file of its own, read of the page and do to it. `quit` ends what the player was doing, and `clear` the game that is on.
const game = { renderer,scene,camera,look,ruled,folk,sound,hero,walker,story,district,yard,store,calm,turns,counting,through,restage,gather,setHour,obey,speak,call,think,cheer,finish,
  // The light of the hour as it is where the hero is, and what whoever makes people waits for in between.
  wearing:piece=>isOn(hero.value,piece),wear:piece=>wear({ ...hero.value,...putOn(piece) }),change:(pieces,ware)=>fitting.start(pieces,ware),reflect:(ware,again)=>mirror.start(ware,again),tryable:ware=>mirror.takes(ware),praise,
  // Puts something on that is not his, and answers with how to take it off again. Nothing of it is saved.
  lend(piece) { const own = hero.value; hero.setAppearance({ ...own,...putOn(piece) }); return ()=>hero.setAppearance(own); },shine:()=>light.set(ride.place.hour ?? hour,0),pause:breather,focus:()=>canvas.focus({ preventScroll:true }),
  get place() { return ride.place; },get birds() { return ride.there ? ride.place.birds : birds; },get stop() { return ride.here; },get playing() { return play.busy; },swings:()=>district.props.objects.get(places.props.find(p=>p.kind==='swings')?.id),get edges() { return atHome() ? HOME : ride.yard; },get solids() { return around(); },get people() { return ride.folk; },get home() { return atHome(); },
  get mode() { return mode; },get ready() { return ready; },get gathering() { return gathering || !ride.peopled; },get chapter() { return chapter; },get time() { return timeNow(); },get stairs() { return ride.stairs(walker.x,walker.z,walker.height); },once,get stats() { return stats; },get held() { return held; },get ratio() { return ratio; },get remark() { return remark; },flow,get talking() { return !!talk.person; },get homeward() { return shopping.way.on; },get talk() { return talk; },get shop() { return shop; },get depot() { return depot; },get flat() { return flat; },get yaw() { return yaw; },get pitch() { return pitch; },get dragging() { return !!drag; },get partner() { return speaker(); },
  get cues() { return cues; },set cues(list) { cues = list; },
  say:(...what)=>say(...what),face(way,down) { yaw = way; pitch = down; k = 1; conversation.reset(); },turn(yaw,pitch) { glance = { yaw,pitch }; },quit() { show(); talk.end(); play.stop(); bench.stop(); fitting.stop(); mirror.stop(); lap.stop(); hours.stop(); carry.stop(); },clear() { race.stop(); queue.stop(); bench.stop(); fitting.stop(); mirror.stop(); lap.stop(); hours.stop(); carry.stop(); kiosks.leave(); ride.home(); },opens:place=>shopping.opens(place),lineUp:()=>queue.start(),flee:(...how)=>sprint.flee(...how),get guard() { return sprint.guard; },get racing() { return race.on; },doze,get dozing() { return dozing!==null; },visit:inside=>shopping.visit(inside),stockShop:()=>stockShop(),stockDepot:()=>stockDepot() };
const sprint = createRaceGame(game), queue = createQueueGame(game), ride = createRide(game,stays), shopping = createShopping(game), breakIn = createBreakIn(game), ambush = createAmbush(game), cassette = createCassette(game,breakIn.visit), shelf = createShelf(game,$('shelf')), kiosks = createKiosks(game,$('ware')), unpacking = createUnpacking(game), toys = createToys(game), tapes = createTapeDeck(game,kiosks,()=>{ tuned = false; }), brick = createBrick(game,$('brick')), torch = createTorch(game,kiosks), wrist = createWatch(game,$('montana')), calc = createCalculator(game,$('calc')), alarm = createAlarm(game), book = createBook(game,$('book')), smena = createSmena(game,kiosks,photos,$('finder')), album = createAlbum(game,photos,$('album')), darkroom = createDarkroom(game,photos,album,$('does')), phone = createTelephone(game), coffee = createCoffee(game), flowers = createFlowers(game,kiosks), scrap = createScrap(game,$('scrap')), seeds = createSeeds(game,kiosks,scrap), tools = createTools(game,photos), sausages = createSausages(game,kiosks), galoshes = createGaloshes(game),lap = createLap(game,galoshes), socks = createSocks(game), sockHour = createSockHour(game,$('hour')), clothHour = createClothHour(game,$('hour')), carry = createCarry(game,$('hour')), holdLamp = createHoldLamp(game,$('hour'),torch), pots = createPots(game,$('hour'),torch), pickling = createPickling(game,$('hour'),torch), peeling = createPeeling(game,$('hour'),torch), fruit = createFruit(game,torch), catching = createCatching(game,$('hour'),torch), listening = createListening(game,$('hour')), cabbage = createCabbage(game,torch), kettle = createKettle(game), pantry = createPantry(game,kettle,torch), hours = together([sockHour,clothHour,holdLamp,pots,pickling,peeling,catching,listening]), spares = createSpares(game), oilcloth = createOilcloth(game), carpets = createCarpets(game), bench = createBench(game,()=>shopping.loaded), fitting = createFitting(game,()=>(Object.fromEntries(owned(own,flags)).bottom ?? []).map(piece=>['bottom',...piece])), mirror = createMirror(game,$('worn')), soil = createSoil(hero,store), { race,taps } = sprint, { line } = queue; stays.add(scene.getObjectByName('wading'));
// A word or two flies up in the middle, and is gone.
function cheer(text,bad = false) {
  const word = $('cheer'); word.textContent = text; word.classList.toggle('bad',bad); word.getAnimations().forEach(a=>a.cancel());
  word.animate(calm.matches ? [{ opacity:1 },{ opacity:1,offset:0.7 },{ opacity:0 }] : [{ opacity:0,scale:0.6 },{ opacity:1,scale:1.12,offset:0.12 },{ scale:1,opacity:1,offset:0.65 },{ opacity:0,scale:1,translate:'0 -24px' }],{ duration:bad ? 700 : 1200,easing:'ease-out' });
}
// The debug menu, only with `npm run dev`. A chapter from its start forgets what was done in it.
const jump = ({ x,z,heading = walker.heading }) => { if (!ready) return; talk.end(); play.stop(); through('',()=>{ game.clear(); Object.assign(walker,{ x,z,heading,height:0,speed:0,slide:undefined }); }); };
// The walk home from its first word, whatever has happened so far: chapter 2 over again with the tin bought, which gives the longest talk. It sets out once tanti Liuba is there (shopping.js).
const BEFORE_HOME = ['sugar_wanted','in_line','ira_behind','eight','tin','inside','tin_taken','written','paid','served','sugar','home'];
function walkHome() { if (!ready) return; turns.clear(); talk.end(); play.stop(); replay(CHAPTERS[1]); for (const id of BEFORE_HOME) flags.add(id); opening = false; paused = null; obey(); restage(); tell(); }
// The garages on the evening of chapter 3, as soon as its door is open.
function toDepot() { if (!ready) return; replay(CHAPTERS[2]); for (const id of ['rap','depot_plan','key_again','depot_go']) flags.add(id); opening = false; paused = null; obey(); restage(); tell(); if (mode!=='walk') setMode('walk'); const { heading } = PASS.in; ride.visit('quarter',{ ...PASS.out,heading }).then(()=>game.face(heading,0.08)); }
// The same evening when the power is out and the guard has counted to two, with a bag.
function toFlee() { if (!ready) return; replay(CHAPTERS[2]); for (const id of ['rap','depot_plan','key_again','depot_go','box_shaken','loot_dura','loot_game','wares','tape_on']) flags.add(id); opening = false; paused = null; obey(); restage(); tell(); if (mode!=='walk') setMode('walk'); ride.visit('quarter',PASS.out).then(()=>breakIn.visit(true)).then(()=>story.set('guard_saw')); }
// The next morning in bed, with a bag to sell.
function toMarket() { if (!ready) return; replay(CHAPTERS[2]); for (const id of ['rap','depot_plan','depot_go','box_shaken','tape_on','guard_saw','loot_dura','loot_game','loot_galoshes','wares','bag_full','keep','key_again','key_home','knock','let_in','listened','slept']) flags.add(id); flags.delete('key_again'); opening = false; obey(); restage(); tell(); go(); }
// The end of the same evening, at home with the player and a bag, just before somebody knocks.
function toKnock() { if (!ready) return; replay(CHAPTERS[2]); for (const id of ['rap','depot_plan','key_again','depot_go','box_shaken','tape_on','guard_saw','loot_dura','loot_game','loot_galoshes','wares','bag_full','keep']) flags.add(id); opening = false; obey(); restage(); tell(); go(); }
const debug = { home:walkHome,race:()=>sprint.start() || ready && say('Cursa încă nu poate începe: vecinii se încarcă.'),line:()=>queue.start() || ready && say('Rîndu’ încă nu poate începe: vecinii se încarcă.'),tail:()=>jump({ x:TAIL.x+1.2,z:TAIL.z-1.2 }),shop:()=>jump({ x:35.5,z:20.1 }),trolley:()=>{ if (mode==='walk') { talk.end(); play.stop(); bench.stop(); fitting.stop(); mirror.stop(); ride.choose(); } },one:()=>location.assign('?capitol=1'),two:()=>location.assign('?capitol=2'),three:()=>location.assign('?capitol=3'),depot:toDepot,flee:toFlee,knock:toKnock,market:toMarket };
$('debug').hidden = !local; for (const id of ['race','line']) $('debug').querySelector(`[data-do=${id}]`).disabled = !chapter.queue;
$('debug').addEventListener('click',e=>{ const act = debug[e.target.closest('button')?.dataset.do]; if (act) { act(); canvas.focus({ preventScroll:true }); } });
// Small things to find (eggs.js). What there is to say about one stands where the hints do, for as long as it takes to read.
let glance = null; // Where the view turns by itself, until it is there or somebody turns it.
let rung = 0, waited = 0, calling = false, ticked = 0; // Seconds until the bell of the flat rings again, how long whoever rings has waited, whether they still do, and the last tick of the clock.
const timeNow = () => { const { clock } = byNow(chapter,story); return clock*3600+(clock===chapter.clock ? stats.seconds : stats.seconds%60); };
let remark = null; // A neighbour is heard through their door, once the bell is done.
const say = (says,{ door,at,y,wait = door ? 1.1 : 0.4 } = {}) => {
  const list = heard(says,door).map(([who,text])=>[VOICED[who+': '+text],...(who==='me' ? [null,false,!says.includes('„'+text)] : [[at[0],y+1.5,at[1]],true])]).filter(([name])=>name);
  remark = { says,left:list.length ? 3.5+0.09*says.length : 2.5+0.06*says.length,list,wait };
};
// What the hero thinks in this chapter (chapter.js), each once, and what a neighbour says without being asked: a line of theirs in world/places.js, by its id. `cues` holds such things to come one after the other.
function think(id,wait = 0.4) { const key = 'me:'+id; if (!chapter.thinks?.[id] || said.has(key) || talk.person || remark) return; said.add(key); store.set(HEARD,JSON.stringify([...said])); say(chapter.thinks[id],{ wait }); return true; }
function call(name,id) {
  const all = [...folk.all.values()].filter(o=>o.here), line = all.find(o=>o.person.name===name && o.person.talk?.some(l=>l.id===id)).person.talk.find(l=>l.id===id); remarks(all.find(o=>o.person.name===(line.by ?? name)) ?? { person:offstage(line),at:{ height:0,...sprint.guard ?? offstage(line) } },line);
}
function remarks({ person,at },{ says,sound:file }) { remark = { says:`${person.name}: „${says}”`,left:1.8+0.06*says.length,list:file ? [[file,[at.x,at.height+1.6,at.z]]] : [],wait:0 }; }
// What whoever sells the clothes says about them while one tries them on, or when one gives them back or has bought them (`tries`, `returned` and `sister` in world/bazaar-talk.js), each once. At the cassettes it is what he says once one has heard what is on them, and his mother is on one of them (`by`). `goods` is what they sell.
function praise(goods,what = 'tries') {
  const one = [...ride.folk.all.values()].find(o=>o.here && o.person.id==='bazaar-'+goods && o.person[what]), key = one && one.person.id+':'+one.person[what].id; if (!one || said.has(key)) return false;
  said.add(key); store.set(HEARD,JSON.stringify([...said])); const line = one.person[what]; remarks({ person:{ name:line.by ?? one.person.name },at:one.at },line); return true;
}
// Something a neighbour says once in the whole game, wherever that is.
function once(one,line) { const key = `${one.person.id}:${line.id}`; if (said.has(key) || remark || talk.person) return; said.add(key); store.set(HEARD,JSON.stringify([...said])); remarks(one,line); }
// What two neighbours say to each other while one passes.
const chatter = createChatter({ find:id=>folk.all.get(id),story,heard:id=>said.has('chat:'+id),keep(id) { said.add('chat:'+id); store.set(HEARD,JSON.stringify([...said])); },files:VOICED,say:(file,at)=>sound.say([[file,[at.x,at.height+1.6,at.z]]]),prepare:files=>sound.prepare(files) });
// Whoever has rung waits on the landing.
const caller = () => folk.near(LANDING.x,LANDING.z,LANDING.height);
// The radio in the flat: first it is put on the table, and then it plays until it is turned off. `tuned` is whether it does, `tunings` how often it was turned on, `station` which one of STATIONS it is on, `waltz` whether that is lost and the old waltz plays instead (world/sound.js).
let tuned = false, tunings = 0, station = 0, waltz = false;
const radioNow = yaw => story.has('radio') && radioAt(walker,yaw) ? !story.has('radio_home') ? RADIO.put : tuned ? RADIO.off : RADIO.on : null;
function touchRadio(how) {
  // One looks down at it: from where one stands the table is below the picture.
  const [x,z] = place(TABLE.a,TABLE.b); held.clear(); glance = { yaw:Math.atan2(walker.x-x,walker.z-z),pitch:0.6 };
  if (how===RADIO.put) { sound.stamp(); return story.set('radio_home'); }
  if (how===RADIO.next) return station = (station+1)%STATIONS.length;
  tuned = how===RADIO.on; if (tuned) tapes.stop(); sound.click(tuned); if (tuned) say(how.says[tunings++%how.says.length],{ wait:1.5 });
}
function find(egg) {
  const times = stats.found[egg.id] ?? 0, n = times%egg.says.length, noise = Array.isArray(egg.sound) ? egg.sound[n] : egg.sound;
  stats.found[egg.id] = times+1; say(egg.says[n],noise==='strum' ? { ...egg,wait:2 } : egg); // the guitar first, then the words
  if (egg.bath) { held.clear(); glance = flat.bath.start(egg.bath,walker); } if (egg.play) { held.clear(); play.start(egg.play,walker); } if (noise) sound[noise](); if (!times && !DROWSY[egg.id]) sound.pencil(); journal.draw(); keep();
}

// three.js asks for this between listing what to draw and drawing the shadows: from the flat the yard is not drawn, but it still keeps the sun out. The shop has walls and a roof of its own for that. The photo has its own layer and stays as it is.
const { shadow } = light.sun, fit = shadow.updateMatrices; shadow.updateMatrices = sun => { if (camera.layers.isEnabled(0) && !shop?.root.visible && !depot?.root.visible) camera.layers.enable(YARD_SIDE); fit.call(shadow,sun); };

// Four lamps really light the yard: the nearest ones. Another warms the portrait in the evening.
const bulbs = Array.from({ length:4 },()=>{ const l = new THREE.PointLight('#ffb468',0,26,1.55); scene.add(l); return l; });
const portrait = new THREE.PointLight('#ffb878',0,9,1.6); scene.add(portrait);
const rim = new THREE.PointLight('#ffbf86',0,5,1.4); scene.add(rim);
for (const [i,[x,z]] of district.doors.entries()) district.lamps.push([x+(Math.abs(z+23)<2 ? 0 : x<0 ? 0.6 : -0.6),2.9,z,STAIRS+i]);

// Two camera set-ups, and `k` to glide between them.
let mode = 'create', dressing = false, music = false, k = 0, close = false, zoom = 0, turn = 0.32, yaw = 0, pitch = 0.1, ready = false;
const held = new Set(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
const sight = new THREE.Frustum(), seen = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(),2.5);
const glide = t => t*t*(3-2*t);
// What stands in the way where the hero is. The shop and the garages from outside are one large block each.
const ROOMS = { shop:shopSolids,depot:depotSolids };
const inFlat = ({ x,z,height }) => !!stairAt(x,z,height).home, atHome = () => !!ride.stairs(walker.x,walker.z,walker.height).home, around = () => { const { home,room } = ride.stairs(walker.x,walker.z,walker.height); return home ? fruit.solids : room ? [...ROOMS[room],...district.solids.filter(s=>s.r!==undefined && roomAt(s)===room)] : ride.there && ride.lived ? [...ride.place.solids,...Array.from(folk.all.values()).filter(o=>o.here).map(o=>o.solid)] : ride.place.solids; };
// Returns the field of view. At home the camera has a corner to stand in and no more, so it sees wider there.
function portraitView(home) {
  const s = hero.value.height/176, wide = innerWidth>820, panel = wide ? $('panel').offsetWidth/innerWidth : 0, low = wide ? 0 : 0.27;
  const tall = THREE.MathUtils.lerp(2.5*s,0.68,glide(zoom))/(wide ? 1 : 0.55), y = THREE.MathUtils.lerp(1.0*s,1.585*s,glide(zoom)), far = tall/2/Math.tan(THREE.MathUtils.degToRad(15));
  const [x,z] = VIEW[2], room = Math.hypot(x-WARDROBE.x,z-WARDROBE.z), d = home ? Math.min(room,far) : far;
  // Stand to the side of the panel, looking slightly up at the blocks.
  const side = panel*tall/2*camera.aspect, down = low*tall;
  if (home) {
    const dx = (x-WARDROBE.x)/room, dz = (z-WARDROBE.z)/room, up = WARDROBE.height+y-down;
    eye.set(walker.x+dx*d,up-0.06*d,walker.z+dz*d); aim.set(walker.x+dz*side,up,walker.z-dx*side); return 2*THREE.MathUtils.radToDeg(Math.atan(tall/2/d));
  }
  eye.set(walker.x+side,y-0.1*d*0.6-down,walker.z+d); aim.set(walker.x+side,y-down,walker.z); eye.y = Math.max(0.35,eye.y); return 30;
}

// Where the walker goes on from after the character is made: on the stairs or at home, where the game begins.
let paused = BEDSIDE;
function setMode(next) {
  const from = mode; talk.end(); conversation.reset(); play.stop(); bench.stop(); fitting.stop(); mirror.stop(); kiosks.leave(); flat?.bath.stop(); glance = null; meet(null); closeDoor();
  if (from==='build' && next!=='build') { builder.close(); said.clear(); } // to try the talks out anew
  if (next!=='walk') ride.home(); const indoors = ride.stairs(walker.x,walker.z,walker.height).height>0;
  if (next==='create' && (indoors || from==='start') || next==='start' && from==='walk') {
    if (from==='walk' || !paused) paused = { ...walker,yaw,pitch }; k = 0;
    // Without the flat there is room for the portrait in the yard.
    if (next==='create' && flat) Object.assign(walker,WARDROBE); else if (indoors) Object.assign(walker,{ x:START[0],z:START[1],height:0 });
  }
  // The music of the start screen goes on while the character is made, if one comes from there.
  if (next!=='create') music = next==='start';
  mode = next; if (from==='build') { obey(); restage(); } held.clear(); document.body.dataset.mode = next; if (next!=='create') dressing = false; else arrange();
  $('panel').inert = $('bar').inert = next!=='create'; $('hud').inert = next!=='walk'; $('start').inert = next!=='start';
  // The start screen is always seen at dusk, whatever the time of day in the game, and so is the room one flies into from there. It is cut to and from, not glided.
  if (next==='start' || next!=='create' && from!=='walk') light.set(next==='start' ? 'evening' : hour,0);
  if (ready && !flight && (next==='start' || next==='create' && from==='start')) canvas.animate([{ opacity:0 },{ opacity:1 }],700);
  if (next==='walk') {
    picture = photo(); bag.draw(); card.draw();
    walker.heading = Math.PI-turn; yaw = 0; pitch = 0.08;
    if (from==='build') {
      const { x,z,yaw:facing } = builder.spot; paused = null; k = 1; yaw = facing;
      Object.assign(walker,{ x,z,height:0,heading:facing,speed:0 });
    } else if (paused) {
      ({ yaw,pitch } = paused);
      Object.assign(walker,{ x:paused.x,z:paused.z,height:paused.height,heading:paused.heading,speed:0 });
      paused = null; k = 1;
    }
    quiet = -5; canvas.focus({ preventScroll:true });
  } else if (next==='build') builder.open();
  else { turn = 0.32; close = false; showClose(); if (next==='start') showStart(); }
}
// What there is to change: everything before the story begins, then only who one is, and before the wardrobe only what one wears.
function arrange() {
  document.body.classList.toggle('dressing',dressing); $('go').textContent = dressing ? 'Gata' : 'Joacă';
  editor.arrange(dressing ? ['outfit'] : ['body','face','skin','hair',...(begun() ? [] : ['outfit'])],begun() ? owned(own,flags) : basics());
}
const CLOSET = { does:'deschide dulapu’' };
// The portrait is made before the wardrobe at home, and for whoever is in the shop or the depot the flat is not there.
function portray() { if (flat || !ride.stairs(walker.x,walker.z,walker.height).room) setMode('create'); else if (ready) through('',async()=>{ await flatReady().catch(()=>{}); setMode('create'); }); }
function dress() { sound.hinge(); if (story.has('clothes')) story.set('clothes_home'); dressing = true; setMode('create'); }
function showStart() {
  const on = begun(), mine = flagsOf(chapter,places.flags), all = countQuests(mine), done = quests(mine,flags).filter(q=>q.done).length;
  $('continue').hidden = $('character').hidden = !on; $('new').textContent = on ? 'Poveste nouă' : 'Începe';
  $('progress').textContent = `${chapter.name.split(':')[0]}: ${flags.has(chapter.done) ? 'gata' : `${done} din ${all}`}`;
  // Whoever finished a chapter before the next one was there finds it here, not only after the letter.
  const next = flags.has(chapter.done) && CHAPTERS[CHAPTERS.indexOf(chapter)+1], ahead = $('next'); ahead.hidden = !next || !!next.soon;
  if (next) { ahead.replaceChildren(named(next)+' ',el('em',{ textContent:'nou' })); ahead.onclick = () => startChapter(next); }
  // Once the first chapter is finished, any that was begun can be played again.
  $('replay').hidden = !flags.has(CHAPTERS[0].done);
  $('chapters').replaceChildren(...CHAPTERS.slice(0,CHAPTERS.indexOf(chapter)+1).map(c=>el('button',{ textContent:named(c),onclick() { replay(c); go(); } })));
  $(on ? 'continue' : 'new').focus({ preventScroll:true });
}
// From the start screen to the character: a light comes on in a window of the block, the camera flies up to it, and behind the glass is the bedroom. The windows of the flat itself
// look the other way, so this is one beside the entrance, of the same size. `flight.t` counts the seconds: OUT of them outside, then IN.
const OUT = 4.2, IN = 3, PANE = new THREE.Vector3(ENTRY.x+3,BASE+2*FLOOR+(GLASS.sill+GLASS.top)/2,ENTRY.z-0.165); let flight = null;
const glazing = new THREE.Group(), high = GLASS.top-GLASS.sill; glazing.position.copy(PANE); glazing.visible = false; scene.add(glazing);
glazing.add(new THREE.Mesh(new THREE.PlaneGeometry(2*GLASS.half,high),look.pane));
for (const [x,y,w,h] of [[-GLASS.half+0.03,0,0.06,high],[GLASS.half-0.03,0,0.06,high],[0.24,0,0.085,high],[0,high/2-0.03,2*GLASS.half,0.06],[0,0.03-high/2,2*GLASS.half,0.06]]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(w,h,0.05),new THREE.MeshStandardMaterial({ color:'#8f8a7c',roughness:0.8 })); bar.position.set(x,y,0.03); glazing.add(bar); }
// Draws one frame of the flight as it is after `t` seconds, inside. The next one is drawn before anyone sees it.
function peek(t) {
  const { x,z,height,heading } = walker; flight = { t }; mode = 'create'; Object.assign(walker,WARDROBE,{ heading:WARDROBE.heading+turn });
  liveIn(0.3); frame(0); mode = 'start'; Object.assign(walker,{ x,z,height,heading }); flight = null; odd = false;
}
// The photo in the buletin: the hero before the wardrobe, drawn like the frame above, then once more alone on white and cut out of the page.
function photo() {
  const { x,z,height,heading } = walker, was = [mode,zoom,k,turn,flight]; [mode,zoom,k,turn,flight] = ['create',1,0,0,null];
  Object.assign(walker,flat ? WARDROBE : { x:START[0],z:START[1],height:0,heading:Math.PI }); if (flat) liveIn(0.3);
  frame(0); scene.traverse(o=>{ if (o.isLight) o.layers.enable(1); }); hero.root.traverse(o=>o.layers.enable(1));
  camera.layers.set(1); scene.background = new THREE.Color(1.4,1.4,1.4); look.render(light.sun,{ dusk:0,focus:9,lens:0,rain:0,flash:0,now:0 }); camera.layers.set(0); scene.background = null;
  [mode,zoom,k,turn,flight] = was; Object.assign(walker,{ x,z,height,heading }); odd = false;
  const cut = el('canvas',{ width:240,height:320 }), h = 0.86*canvas.height, w = 0.75*h, middle = canvas.width/2*(1-(innerWidth>820 ? $('panel').offsetWidth/innerWidth : 0));
  cut.getContext('2d').drawImage(canvas,middle-w/2,0.07*canvas.height,w,h,0,0,240,320); return cut.toDataURL();
}
async function fly() {
  $('start').inert = true; document.body.classList.add('flying');
  try { await flatReady(); } catch { /* Then the portrait is made in the yard. */ }
  if (mode!=='start') return land();
  if (!flat || calm.matches) { setMode('create'); return land(); }
  peek(OUT); look.keep(); flight = { t:0 }; glazing.visible = true; sound.click(true);
}
function land() { flight = null; glazing.visible = false; look.pane.uniforms.show.value = 1; document.body.classList.remove('flying'); }
// Moves `eye` and `aim`, which are where the camera would be without the flight, and returns the field of view.
function travel(view) {
  const u = flight.t/OUT, v = Math.min(1,(flight.t-OUT)/IN), bend = (p,q,r,s) => (1-s)*(1-s)*p+2*s*(1-s)*q+s*s*r;
  if (mode==='start') {
    const s = 0.9*glide(u)+0.1*u*u, x = PANE.x-0.27; look.pane.uniforms.show.value = Math.min(1,flight.t/0.5);
    // Low between the trees, under their branches, and only then up.
    eye.set(bend(eye.x,20,x,s),bend(eye.y,1,PANE.y,s),bend(eye.z,-4,PANE.z+0.45,s)); aim.lerp(a.set(x,PANE.y,PANE.z-6),glide(Math.min(1,u*1.5))); return view;
  }
  const s = 1-(1-v)**2.2, [p,q] = VIEW; a.set(walker.x,HOME.height+1.35,walker.z);
  eye.set(bend(p[0],q[0],eye.x,s),THREE.MathUtils.lerp(HOME.height+1.5,eye.y,s),bend(p[1],q[1],eye.z,s)); aim.lerpVectors(a,aim,glide(v)); return 42+(view-42)*glide(v);
}
async function build() {
  if (!local || !ready) return;
  builder ??= (await import('./tools/editor.js')).createEditor({ canvas,camera,places,folk,cast:()=>peopleOf(chapter,places.people),part:()=>CHAPTERS.indexOf(chapter)+1,props:district.props,solids:district.solids,talk,story,play:()=>setMode('walk') });
  setMode('build');
}
// The hero's own flat. On every way into it or out of it the picture is dark.
const DOOR = {}, page = { renderer,scene,look }; let flat = null, shop = null, depot = null, chosen = {}; // `chosen` are the switches of the flat, which nobody touches while it is not there.
const flatRoom = createRoom(page,async()=>(await import('./world/flat.js')).buildFlat({ sound,chosen,missed:()=>say(BATHROOM.toilet.back) }),next=>{ flat = next; });
// Only what leads into the flat or out of it waits for this: without the flat the rest of the story still goes on.
const flatReady = flatRoom.ready;
// The shop, once one is let in, and the depot.
const shopRoom = createRoom(page,async()=>(await import('./world/shop.js')).buildShop(shoppingBag()),next=>{ shop = next; }), stockShop = shopRoom.ready;
const depotRoom = createRoom(page,async()=>(await import('./world/depot.js')).buildDepot(),next=>{ depot = next; }), stockDepot = depotRoom.ready;
// The depot is at La Macara, where the yard is not in the scene.
stays.add(depotRoom.house);
// A card with text has a `view` of the neighbourhood behind it, as it is at that hour. It is drawn like the start screen, without the hero, and any key ends it that the view does not `keep` for itself, but not before the `work` is done, which begins once the picture was dark. Work that fails is left to `move`, which tries it again.
const rest = ms => new Promise(done=>setTimeout(done,ms)); let posed = null;
async function through(says,move,dark = 350,view = null,work = null) {
  held.clear(); meet(null); document.body.classList.toggle('titled',!!view);
  ready = false; $('loading').replaceChildren(...[says].flat()); document.body.classList.remove('ready');
  // The key that led to the card does not end it while it is held down.
  const ears = new AbortController(), read = new Promise(done=>{ setTimeout(done,dark); if (view) for (const type of ['keydown','pointerdown']) addEventListener(type,e=>{ if (!e.repeat && !view.keeps?.(e)) done(); },{ signal:ears.signal }); }).then(()=>ears.abort());
  if (view) {
    const was = mode; await rest(350); land(); obey(); restage(); game.shine(); mode = 'start'; posed = view; document.body.classList.add('posed');
    await Promise.all([read,Promise.allSettled([work?.()])]); document.body.classList.remove('posed'); await rest(350); posed = null; mode = was;
  } else await read;
  try { await move(); } finally { ready = true; document.body.classList.add('ready'); }
}
// Through the front door: the key, the door swings open, and behind it is a blurred picture of the other side, which one walks into. `crossing` is where that began and how long ago.
let crossing = null; const share = (at,long) => glide(Math.max(0,Math.min(1,(crossing.t-at)/long)));
function pass() {
  const inside = ride.stairs(walker.x,walker.z,walker.height).home;
  held.clear(); sound.key();
  if (calm.matches || !flat) return through(flat ? '' : 'Se deschide ușa…',async()=>{
    await flatReady();
    // The way back to the character may have been taken meanwhile.
    if (mode==='walk') { arrive(inside); sound.shut(!inside); slams(); greet(inside); }
  },900);
  const { x,z } = walker, from = { inside,x,z,yaw,pitch }; glimpse(inside); Object.assign(walker,{ x,z,heading:from.yaw }); meet(null); crossing = { ...from,t:0 };
}
// Whoever has rung speaks first.
function greet(inside) { const who = inside && caller(); if (who) speak(who); }
function arrive(inside) { Object.assign(walker,inside ? LANDING : INSIDE,{ speed:0 }); yaw = walker.heading; pitch = 0.08; }
// Draws one frame from the other side and keeps it. The next frame is drawn before anyone sees this one.
function glimpse(inside) {
  arrive(inside); if (!inside) liveIn(0.3); odd = false; frame(0); look.keep(); odd = false;
  (inside ? flat : district).door.behind.material = look.pane;
}
function cross(delta) {
  const c = crossing, { inside } = c, before = c.t, [wall,out,turn,leaf,wide] = inside ? [HOME.near,-1,Math.PI,flat.door,-1.3] : [ENTRY.z-BACK,1,0,district.door,1.6];
  c.t += delta; if (before<0.75 && c.t>=0.75 && !flags.has(OILED.door)) sound.hinge();
  if (c.t>2.45) { closeDoor(); arrive(inside); sound.shut(!inside); slams(); canvas.animate([{ filter:'blur(1.5vh)',transform:'scale(1.03)' },{ filter:'blur(0)',transform:'none' }],{ duration:750,easing:'ease-out' }); greet(inside); return; }
  // First back, out of the way of the door, then past it.
  const back = share(0,0.7), on = share(1.5,1), mix = THREE.MathUtils.lerp, { x,z } = walker;
  walker.x = mix(mix(c.x,HOME.door-0.12,back),HOME.door,on); walker.z = wall+out*mix(mix(Math.abs(c.z-wall),1.4,back),0.25,on);
  yaw = walker.heading = mix(c.yaw,turnTo(c.yaw,turn,Infinity),back); pitch = mix(c.pitch,0.16,back);
  walker.speed = delta && Math.hypot(walker.x-x,walker.z-z)/delta;
  leaf.rotation.y = wide*share(0.75,1.25);
}
// Also for whoever leaves for the character or the editor halfway.
function closeDoor() { crossing = null; district.door.rotation.y = 0; if (flat) flat.door.rotation.y = 0; }
function go() {
  if (!opening && (!paused || !ride.stairs(paused.x,paused.z,paused.height).home)) return setMode('walk');
  // Without the flat there is still the yard.
  const first = opening, says = first ? [el('b',{ textContent:chapter.day+(chapter.at ? `, ${chapter.at}` : '') }),el('span',{ textContent:chapter.name }),el('i',{ textContent:chapter.remark ?? '' })] : dressing ? '' : 'Te trezești…';
  if (ready) opening = false, through(says,async()=>{ await flatReady(); setMode('walk'); if (first && chapter.asleep) doze(); },first ? 6000 : 350,first && chapter.view).catch(error=>{ paused = null; setMode('walk'); throw error; });
}
// How far the eyes are open, 0 to 1. `blink` lets them be once nobody says anything about them.
function lid(open) { canvas.style.maskImage = open<0.02 ? 'linear-gradient(#0000,#0000)' : `radial-gradient(ellipse ${70+130*open}% ${0.1+190*open*open}% at 50% 52%,#000 45%,transparent)`; canvas.style.filter = open<1 ? `blur(${(1.1*(1-open)).toFixed(2)}vh)` : ''; }
let blinks = false; function blink(open) { if (open!==null) { blinks = true; lid(open); } else if (blinks) { blinks = false; canvas.style.maskImage = canvas.style.filter = ''; } }
// From the pillow to one's feet (wake.js). `dozing` counts the seconds, and any key or a click ends it.
let dozing = null;
function doze() { if (calm.matches) { sound.yawn(); think('wake',LONG); } else { dozing = 0; document.body.classList.add('waking'); } }
function rouse(delta) {
  const before = dozing; dozing += delta; if (before<YAWN && dozing>=YAWN) sound.yawn(); if (dozing>=UP) return arise();
  const { open,sit,turn:turned,stand } = waking(dozing), mix = THREE.MathUtils.lerp, [,[x,y,z]] = PILLOW, [cx,cz] = place(CLOCK.a,CLOCK.b), cy = HOME.height+CLOCK.y;
  const way = mix(turned*Math.atan2(x-cx,z-cz),yaw,stand), down = mix(mix(mix(-1.2,0.1,sit),Math.atan2(y-cy,Math.hypot(x-cx,z-cz)),turned),pitch,stand); camera.fov = mix(camera.fov,30,turned*(1-stand));
  eye.lerp(a.set(...PILLOW[0]).lerp(b.set(...PILLOW[1]),sit),1-stand); aim.set(eye.x-2*Math.sin(way)*Math.cos(down),eye.y-2*Math.sin(down),eye.z-2*Math.cos(way)*Math.cos(down));
  lid(open);
}
function arise() { const left = YAWN+LONG-dozing; dozing = null; canvas.style.maskImage = canvas.style.filter = ''; document.body.classList.remove('waking'); think('wake',Math.max(0.4,left)); }
// Everything F can do. The first one wins that is there `where` one is, and `find` says what it is. `says` is for those that do not say by themselves what they do (`does`).
const offers = [
  { where:['ride'],find:()=>OFF,act:()=>play.leave() },
  unpacking.offer,
  { where:['flat'],find:()=>chapter.asleep && drowsy(walker,yaw,pitch,stats.found,calling),act:find },
  // Once he may go to sleep nobody wants to sit on that bed.
  cassette.bed,
  // What stands on the floor under a switch, or on the table beside the stool, is meant by whoever looks right at it.
  phone.offer,coffee.offer,
  // Over the bed hangs a poster, and by the stool is the switch: whoever looks down means what one sits on.
  { ...bench.offer,where:['flat'],find:()=>pitch>0.25 && bench.offer.find() },
  { where:['flat'],find:()=>pencilAt(walker,yaw) && HEIGHTS,act:find },
  galoshes.home,
  { where:['flat'],find:()=>switchAt(walker,yaw),says:({ room })=>flat.isOn(room) ? 'stinge lumina' : 'aprinde lumina',act({ room }) { flat.flip(room); sound.click(flat.isOn(room)); meet(null); } },
  darkroom.offer,tools.home,flowers.offer,toys.offer,tapes.offer,alarm.offer,
  spares.offer,cabbage.offer,fruit.offer,pantry.offer,kettle.offer,
  { where:['flat'],find:()=>radioNow(yaw),says:how=>how.does+(how===RADIO.off ? `, R – ${RADIO.next.does} (${STATIONS[station].name})` : ''),act(how) { touchRadio(how); meet(null); } },
  { where:['flat'],find:()=>pinupAt(walker,yaw,carpets.up),act:find },
  { where:['flat'],find:()=>!flat.bath.busy && washAt(walker,yaw,flat.bath.dirty),act:find },
  { where:['flat'],find:()=>closetAt(walker,yaw) && choosy(owned(own,flags)) && CLOSET,act:()=>ready && dress() },
  sausages.home,sausages.cat,
  shopping.door,
  breakIn.door,cassette.offer,
  // Before the sheet one is near enough to talk with the woman beside it, too, who is there from all around.
  fitting.offer,sausages.gift,
  lap.offer,sockHour.offer,clothHour.offer,holdLamp.offer,pots.offer,pickling.offer,peeling.offer,catching.offer,listening.offer,pantry.stall,carry.offer,oilcloth.home,oilcloth.stairs,carpets.home,
  { where:['shop','stairs','yard','seat','quarter'],find:where=>!sausages.on && ride.folk.near(walker.x,walker.z,['yard','quarter'].includes(where) ? 0 : walker.height,ride.place.reach),says(who) { sound.prepare(soon(who,begins(who,story))); return `vorbește cu ${who.name.replace(/^(Un|O) /,a=>a.toLowerCase())}`; },act:speak },
  { where:['flat','stairs'],find:()=>atDoor(walker) && DOOR,says:()=>ride.stairs(walker.x,walker.z,walker.height).home ? caller() ? 'deschide' : 'ieși pe scară' : 'intră acasă, ap. 79',act:()=>ready && pass() },
  // Whoever has a bulb with him goes through his door all the same.
  tools.lamp,tools.yard,cabbage.letter,
  shopping.homeward,
  queue.offer,ride.offer,kiosks.offer,
  { where:['flat','stairs','yard'],find:()=>eggAt(walker,district),act:find },
  bench.offer,bench.rise,
  // One can dance anywhere in the hall, so what is only in one place of it comes first.
  { where:['quarter'],find:()=>ride.place.offer?.(walker),act:what=>what.act() }
];
let offer = null;
let label = '';
function meet(what,from = null) { const text = [what && `F – ${from.says?.(what) ?? what.does}`,flowers.near && (flowers.near.person===what ? 'G – dă-i o floare' : `G – o floare pentru ${flowers.near.person.name}`)].filter(Boolean).join(', '); if (what===near && text===label) return; near = what; offer = from; $('near').textContent = label = text; }
function lookAround(where) { for (const one of offers) { const what = one.where.includes(where) && one.find(where); if (what) return meet(what,one); } meet(null); }
const editor = mountEditor($('editor'),{ value:hero.value,bodies:['male'],onChange(next) { hero.setAppearance(next,{ glide:true }); save(); if (dressing) story.set('clothes_on',wears(hero.value,'clothes')); },
  onSectionChange(section) { close = section!=='body' && section!=='outfit'; showClose(); } });
function showClose() { $('close').setAttribute('aria-pressed',close); $('full').setAttribute('aria-pressed',!close); }
const TIMES = Object.keys(HOURS); let hour = 'day';
// What is chosen in the menu shows at once, because no time passes behind it.
function setHour(kind,seconds = stopped() ? 0 : undefined) { hour = kind; light.set(mode==='start' ? 'evening' : ride.place.hour ?? kind,seconds); store.set(HOUR,kind); for (const el of document.querySelectorAll('[data-time]')) el.setAttribute('aria-pressed',el.dataset.time===kind); }
$('full').onclick = () => { close = false; showClose(); }; $('close').onclick = () => { close = true; showClose(); };
$('random').onclick = () => wear({ ...stranger(Math.random,false),...clothesOf(hero.value) });
$('go').onclick = $('continue').onclick = go; $('character').onclick = fly;
$('new').onclick = () => begun() ? $('again').showModal() : fly(); $('sure').onclick = () => { restart(); fly(); }; $('replay').onclick = () => $('which').showModal();
// A game of its own, on a page of its own (subsol-page.js).
$('subsol').onclick = () => { location.href = 'subsol.html'; };
for (const el of document.querySelectorAll('[data-start]')) el.onclick = () => { menu.close(); setMode('start'); };
$('back').onclick = () => setMode('create'); $('edit').onclick = build;
let sky = 'overcast';
function setWeather(kind,smooth = !stopped()) { sky = WEATHERS.some(w=>w.kind===kind) ? kind : 'overcast'; light.weather(sky,smooth); store.set(WEATHER,sky); $('weather').value = sky; }
$('weather').append(...WEATHERS.map(w=>new Option(w.label,w.kind))); $('weather').onchange = e => setWeather(e.target.value);
for (const el of document.querySelectorAll('[data-time]')) el.onclick = () => setHour(el.dataset.time);
function setSound(on) { sound.set(on); store.set(SOUND,on ? '1' : '0'); $('sound').checked = on; }
$('sound').onchange = e => setSound(e.target.checked);
if (store.get(SOUND)==='0') setSound(false);
function setFps(on) { $('fps').hidden = !on; $('show-fps').checked = on; store.set(FPS,on ? '1' : '0'); }
$('show-fps').onchange = e => setFps(e.target.checked); setFps(store.get(FPS)==='1');
const menu = $('menu'), openMenu = () => { held.clear(); const fixed = ruled(); $('fixed').hidden = !fixed; for (const el of document.querySelectorAll('[data-time],#weather')) el.disabled = fixed; const starting = mode==='start'; $('quit').hidden = starting; $('menu-title').textContent = starting ? 'Setări' : 'Meniu'; $('resume').textContent = starting ? 'Înapoi' : 'Înapoi în joc'; sound.pause(!starting); menu.showModal(); };
// While the menu is open everything stands still. Only the start screen behind it goes on.
const stopped = () => menu.open && mode!=='start';
for (const el of document.querySelectorAll('[data-menu]')) el.onclick = openMenu;
menu.onclose = () => { sound.pause(false); if (mode==='walk' && !talk.person) canvas.focus({ preventScroll:true }); };
fetch('./package.json').then(r=>r.json()).then(({ version })=>{ $('version').textContent = version; }).catch(()=>{ $('version').textContent = 'necunoscută'; });
for (const type of ['pointerup','keydown']) addEventListener(type,sound.wake);
// The start screen has music, and a page may only be heard after a click or a key: so it asks for one before it shows the menu.
const hushed = () => document.body.classList.contains('hush'), unhush = () => { if (hushed()) { document.body.classList.remove('hush'); showStart(); } };
addEventListener('pointerup',()=>{ unhush(); skip(); });
// Any key or a click ends the flight at once.
// The click that sent the card with the day away ends a moment later: it does not count.
function skip() { if (flight) flight.t = OUT+IN; if (dozing>0.4) arise(); }
setHour(hourOf(store.get(HOUR)),0); setWeather(store.get(WEATHER),false); obey(); showClose();
// To try a chapter that nothing leads to yet: ?capitol=2, with those before it finished. Not on the published page.
const wanted = local && PLAYABLE[new URLSearchParams(location.search).get('capitol')-1];
if (wanted) replay(wanted);
setMode('start');

// The character controls live in a shadow root, so ask for the element inside it.
const typing = e => e.composedPath()[0].matches?.('select,textarea,input:not([type=range],[type=checkbox],[type=color])');
// Until its chapter is finished the story decides the time of day and the weather. The editor may try all of them.
function ruled() { return mode!=='build' && !flags.has(chapter.done); }
function obey() { if (ruled()) { const now = byNow(chapter,story); setHour(now.hour,0); setWeather(now.weather,false); } }
const switches = { KeyT:()=>ruled() || setHour(TIMES[(TIMES.indexOf(hour)+1)%TIMES.length]),KeyM:()=>setSound(!sound.on),KeyP:()=>setFps($('fps').hidden),
  KeyE:()=>ruled() || setWeather(WEATHERS[(WEATHERS.findIndex(w=>w.kind===sky)+1)%WEATHERS.length].kind) };
addEventListener('keydown',e=>{
  if (e.metaKey || e.ctrlKey || e.altKey || typing(e) || report.open || $('again').open || $('which').open || $('route').open) return;
  if (hushed()) { e.preventDefault(); return ready && unhush(); }
  if (!ready && document.body.classList.contains('titled')) return e.preventDefault();
  if (mode==='walk' && !menu.open && (brick.key(e) || calc.key(e) || book.key(e) || scrap.key(e) || album.key(e) || darkroom.key(e) || phone.key(e) || coffee.key(e) || kettle.key(e) || pantry.key(e) || fruit.key(e) || cabbage.key(e) || tools.key(e) || smena.key(e) || ride.key(e) || mirror.key(e) || hours.key(e) || carry.key(e) || oilcloth.key(e) || carpets.key(e) || kiosks.key(e))) return e.preventDefault();
  if (dozing!==null || document.body.classList.contains('flying')) { e.preventDefault(); return e.repeat || skip(); }
  if (queue.touring && e.key!=='Escape') return e.preventDefault();
  // A key that is held down acts once, except for walking.
  if (e.repeat && !isWalkKey(e.code) && e.key!=='Shift') { if (['Enter','Space','Escape'].includes(e.code)) e.preventDefault(); return; }
  if (menu.open || e.code==='KeyP') return switches[e.code]?.();
  if (talk.person && !(e.key==='Escape' && (shopping.stays || cassette.stays))) return shelf.key(e) || talk.key(e);
  if (e.code==='KeyB') return mode==='build' ? setMode('walk') : build();
  if (mode==='walk' && (e.code==='KeyJ' || e.key==='Escape' && journal.open)) return openJournal();
  if (mode==='walk' && (e.code==='KeyI' || e.key==='Escape' && bag.open)) return openPockets();
  if (mode==='walk' && (e.code==='KeyU' || e.key==='Escape' && card.open)) return show(card);
  // The same key press would close the menu again. While building, Escape belongs to the editor.
  if (e.key==='Escape' && dressing) return go();
  if (e.key==='Escape' && mode!=='build') { e.preventDefault(); return openMenu(); }
  if (mode==='start' && isWalkKey(e.code)) {
    const all = [...document.querySelectorAll('#start button:not([hidden])')]; e.preventDefault();
    return all.at((all.indexOf(document.activeElement)-steer([e.code])[1])%all.length).focus();
  }
  if (mode==='create' || mode==='start') return;
  if (e.code==='KeyL' && mode==='walk') return torch.press();
  if (e.code==='KeyH' && mode==='walk') return wrist.look();
  if (e.code==='KeyQ' && mode==='walk') return sausages.eat() || fruit.eat() || seeds.eat();
  if (e.code==='KeyX' && mode==='walk') return fruit.toss() || seeds.toss();
  if (e.code==='KeyG' && flowers.near) { flowers.give(); return meet(null); }
  if (e.code==='KeyF' && near) return offer.act(near);
  if (e.code==='KeyR' && tapes.skip(near)) return meet(null);
  if (e.code==='KeyR' && near===RADIO.off) { touchRadio(RADIO.next); return meet(null); }
  if (e.code==='KeyR' && line.staged) return queue.start(true);
  if (e.code==='KeyR' && local && chapter.queue && mode==='walk') return debug.race();
  if (line.on && e.code==='Space') { e.preventDefault(); return queue.distract(); }
  // The key he came to the door with does not take him away again.
  if (line.staged && !line.on && e.repeat) return e.preventDefault();
  if (race.on && e.code==='Space') { e.preventDefault(); return sprint.jump(); }
  if (race.on && e.code in LEGS) { e.preventDefault(); return e.repeat || sprint.tap(LEGS[e.code]); }
  if (isWalkKey(e.code) || e.key==='Shift') { held.add(e.key==='Shift' ? 'Shift' : e.code); if (e.key!=='Shift') e.preventDefault(); }
  else if (e.code==='KeyC') portray(); else switches[e.code]?.();
});
function speak(who) { if (counting()) stats.talks[who.name] = (stats.talks[who.name] ?? 0)+1; held.clear(); talk.start(who); meet(null); }
// The three lie in the same place, so the others go away for the one that comes. Without one they all go.
function show(one) { for (const page of [journal,bag,card]) if (page!==one) page.toggle(false); one?.toggle(); }
function openPockets() { show(bag); did.pocketed++; }
function openJournal() { show(journal); did.opened++; news = []; }
$('notes').onclick = () => { openJournal(); canvas.focus({ preventScroll:true }); }; $('hands').onclick = () => { openPockets(); canvas.focus({ preventScroll:true }); }; $('papers').onclick = () => { show(card); canvas.focus({ preventScroll:true }); };
addEventListener('keyup',e=>{ held.delete(e.key==='Shift' ? 'Shift' : e.code); brick.up(e); mirror.up(e); hours.up(e); fruit.up(e); if (e.code==='KeyL') torch.release(); }); addEventListener('blur',()=>{ held.clear(); brick.rest(); mirror.rest(); hours.rest(); fruit.rest(); torch.rest(); });
let drag = null, pressed = [0,0];
// A right click opens the menu of the browser, and the page never hears that the button is up again.
canvas.onpointerdown = e => { if (mode==='build' || mode==='start' || e.button || e.ctrlKey) return; drag = [e.clientX,e.clientY]; pressed = [...drag]; canvas.setPointerCapture(e.pointerId); };
canvas.onpointercancel = () => { drag = null; };
// A click takes a picture, and a drag only looks around.
canvas.onpointerup = e => { if (drag && smena.held && Math.hypot(e.clientX-pressed[0],e.clientY-pressed[1])<6) smena.snap(); drag = null; };
canvas.onpointermove = e => { if (!drag) return; const dx = e.clientX-drag[0], dy = e.clientY-drag[1]; drag = [e.clientX,e.clientY]; if (mode==='create') turn += dx*0.009; else { did.turned += Math.abs(dx)*0.0052; yaw -= dx*0.0052; pitch = Math.max(smena.held ? -1 : -0.32,Math.min(1.1,pitch+dy*0.004)); } };

// The flat is small and quick to draw, so the picture is sharper there. `less` is what a machine that cannot keep up takes away.
const sharp = () => Math.min(devicePixelRatio,Math.max(0.75,Math.min(devicePixelRatio,mode!=='start' && mode!=='build' && ride.stairs(walker.x,walker.z,walker.height).home ? 1.75 : 1.5)-less)); let odd = false, less = 0, ratio = Math.min(devicePixelRatio,1.5), slow = 0, good = 0, patience = 400;
function resize() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth,innerHeight,false); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); look.resize(innerWidth,innerHeight,ratio); }
addEventListener('resize',resize); resize();

birds.group.traverse(mesh=>mesh.layers.set(YARD_SIDE)); prints.sheets.yard.mesh.layers.set(YARD_SIDE);
// The birds keep away from whoever comes near. Behind a roof and four walls nobody frightens them.
function flutter(delta,watched) {
  const people = (ride.there ? [] : Array.from(folk.all.values())).filter(o=>o.here && !roomAt(o.at)).map(o=>({ x:o.at.x,z:o.at.z,height:o.at.height ?? 0,speed:o.at.speed ?? 0 })); if (mode==='walk' && (ride.there || walker.z>YARD.far && !roomAt(walker))) people.push(walker);
  const startled = (ride.there ? ride.place.birds : birds).step(delta,{ people,here:about(light.air,flow.dusk.value,flow.asleep.value),watched }); if (!startled.length || !watched || ride.stairs(walker.x,walker.z,walker.height).home) return;
  for (const kind of new Set(startled.map(b=>b.kind))) { const some = startled.filter(b=>b.kind===kind); sound.flutter(some[0].at,kind,some.length); }
}
const lit = line => Math.max(0,flow.power.value[line]);
// Seconds spent outside after dark. The power holds while the character is being made, and while a chapter fades into the evening: its `hour` stays the one it began with until it is over.
let snack = null, snacks = 0; // What his hands eat or throw on a bench, and how far they are at it.
let evening = 0, dark = false; const OUTAGE = 100; // So many seconds into the evening it is dark everywhere (world/power.js).
function lightLamps(delta,stairs,spot) {
  evening = hour==='evening' && !ride.place.hour && flow.dusk.value>0.95 && mode==='walk' && !(chapter.steady && ruled()) ? evening+delta : 0; flow.power.value = powerAt(chapter.out && ruled() && holds(chapter.out,story) ? OUTAGE : evening,calm.matches);
  const out = flow.power.value[STREET]<=0; if (out!==dark) { dark = out; if (evening) { sound.crowd(!out); if (out) find(BLACKOUT); else say(BLACKOUT.back); } }
  portrait.position.set(walker.x-1.5,stairs.height+2.1,walker.z+1.9); portrait.intensity = mode==='build' || mode==='start' ? 0 : (stairs.home ? 10 : 4.2)*flow.dusk.value*(1-k);
  // While one walks about nobody needs that lamp, and it is the small one under the roof of the car, which reaches no further than its seats.
  portrait.distance = 9; if (cabin && !ride.there && !stairs.floor && k>0.9) { cabin.getWorldPosition(portrait.position); portrait.intensity = 0.85*flow.dusk.value; portrait.distance = 1.35; } district.lamp.intensity = ride.there ? 0 : 4.2*lit(ENTRY.line);
  if (ride.place.illuminate) { rim.intensity = 0; return ride.place.illuminate(light,scene,bulbs,walker); }
  const near = ride.place.lamps.map(p=>({ p,d:Math.hypot(p[0]-spot.x,p[2]-spot.z) })).sort((x,y)=>x.d-y.d), weigh = rankFade(near.map(n=>n.d),bulbs.length);
  bulbs.forEach((bulb,i)=>{ bulb.position.set(...near[i].p); bulb.distance = 26; bulb.intensity = (stairs.home ? 0 : 34)*flow.dusk.value*weigh[i]*lit(near[i].p[3])*(near[i].p[1]<4 ? 0.35 : 1); });
  const put = (i,at,much,tone) => { bulbs[i].position.set(...at); bulbs[i].intensity = much; bulbs[i].color.set(tone); }, dusk = flow.dusk.value;
  if (stairs.room==='shop') { put(0,[BULB[0],BULB[1]-0.45,BULB[2]],14*lit(SHOP),'#ffc486'); DAYLIGHT.forEach((at,i)=>put(i+1,at,5*(1-dusk),'#b4cadb')); }
  else if (stairs.room==='depot') CRACKS.forEach(({ at,day,dark,tones,street },i)=>put(i,at,THREE.MathUtils.lerp(day,dark*(street ? lit(STREET) : 1),dusk),tones[dusk>0.5 ? 1 : 0]));
  else for (const bulb of bulbs) bulb.color.set('#ffb468');
  if (cassette.light) { const { at,much,tone } = cassette.light; put(0,at,much,tone); }
  // While walking, the light of a lamp somewhere to the left draws an edge around the hero. Not on the trolleybus: it would stand in its side and dazzle.
  rim.position.set(walker.x-0.35*Math.sin(yaw)-1.6*Math.cos(yaw),2.5,walker.z-0.35*Math.cos(yaw)+1.6*Math.sin(yaw)); rim.intensity = ride.on ? 0 : 11*flow.dusk.value*k*lit(STREET)*(1-stairs.close);
  // The lights that follow the hero would blind whoever leans to the window of a kiosk.
  const counter = Math.max(kiosks.near,hours.near); if (counter) { for (const l of [portrait,rim]) l.intensity *= 1-counter; for (const l of bulbs) if (l.position.y<4) l.intensity *= 1-0.6*counter; }
  // The bulbs on the stairs shine only on the walls (world/stairwell.js), so whoever stands under one there gets its light from here: at a door from the bulb itself, and by the window from a little nearer to the flights, where their faces look.
  const guest = stairs.height>1 && !stairs.home && [...folk.all.values()].find(o=>o.here && o.at.height>1); if (guest) { const door = guest.at.z<ENTRY.z-5; rim.position.set(ENTRY.x,guest.at.height+2.1,ENTRY.z-(door ? 8.14 : 4.2)); rim.intensity = (door ? tools.lit(guest.at.height) ? 7 : 1.1 : 4.5)*lit(ENTRY.line); }
  // Whoever changes a bulb has a little light on his hands, from where he stands and not from the bulb.
  if ((tools.on || oilcloth.on) && stairs.height>1 && !stairs.home) { rim.position.set(walker.x-0.5*Math.cos(yaw),stairs.height+1.75,walker.z+0.5*Math.sin(yaw)); rim.intensity = 1.5; }
}

// Whether his hands and eyes are at something on the table, over the tub or at his ear, so that he stands still.
// A door that falls shut shakes what stands in the flat.
function slams() { spares.shake(0.32); pantry.shake(0.32); }
const occupied = () => darkroom.on || phone.on || coffee.on || kettle.on || pantry.on || fruit.on || cabbage.on || tools.on || oilcloth.on || carpets.on;
// What he has from the old electrician: whether his hands are free for it, and how much light there is.
function lightUp(delta,stairs,busy) {
  const { dusk } = flow, dim = dusk.value, power = lit(STREET), free = mode==='walk' && !busy && !crossing && dozing===null && !ride.on && !race.on && !lap.on && !hours.on && !carry.on && !line.staged && !queue.touring && !shopping.way.on && !unpacking.on && !cassette.seated && stairs.room!=='depot' && !occupied(), can = free && !talk.person && !kiosks.on;
  torch.step(delta,{ can,dark:dim>0.9 && power<=0,outside:!stairs.home && !stairs.room && !(stairs.height>0),night:dim,rain:Math.max(light.air.rain,light.air.flakes) });
  book.step(delta,{ lit:dim<0.7 || power>0 || torch.much>1 }); calc.step(delta,{ lit:dim<0.7 || power>0 || torch.much>1 }); wrist.step(delta,{ quiet:mode!=='walk' || !!talk.person || !!remark || stairs.room==='depot' || !!crossing });
  flowers.step(delta,{ can:can && !smena.held && !torch.held,holds:free && !smena.held && !torch.held }); did.flowers = flowers.many>0 && can; if (flowers.given) did.gave = true;
  // On a bench he eats and throws as well.
  const seated = !!busy?.seated && !talk.person && mode==='walk', roofed = !!stairs.home || !!stairs.room || stairs.height>0 || !ride.there && (!!roomAt(walker) || walker.z<=YARD.far); seeds.step(delta,{ can:(can || seated) && !smena.held && !torch.held && !flowers.on && !sausages.has && !sausages.busy && !fruit.has && !fruit.busy,holds:free && !smena.held && !torch.held && !stairs.home && !sausages.has && !sausages.busy && !fruit.bites && !fruit.busy,throws:!roofed,night:dim>0.85 }); scrap.step({ lit:dim<0.7 || power>0 || torch.much>1 });
  sausages.step(delta,{ can:(can || seated) && !smena.held && !torch.held && !flowers.on && !seeds.busy && !fruit.busy,holds:free && !smena.held && !torch.held && !flowers.on,height:innerHeight*ratio }); did.sausage = sausages.has && can; if (sausages.used) did.bitten = true;
  fruit.step(delta,{ can:(can || seated) && !smena.held && !torch.held && !flowers.on && !sausages.has && !sausages.busy && !seeds.busy,holds:free && !smena.held && !torch.held && !flowers.on && !sausages.has && !sausages.busy,throws:!roofed,night:dim>0.85 }); cabbage.step(delta,{ open:!stairs.home && !stairs.room && mode==='walk' && !ride.on }); did.fruit = fruit.has && !sausages.has && (can || seated); if (fruit.used) did.crunched = true;
  did.seeds = seeds.many>0 && !sausages.has && !fruit.has && (can || seated); did.munched = seeds.used; did.scrap = !seeds.many && pieces(story.has).length>0; did.read = scrap.read; snacks = Math.max(0,Math.min(1,snacks+(busy?.seated && (sausages.act ?? fruit.act ?? seeds.act) ? 2.2 : -2.2)*delta)); if (sausages.act ?? fruit.act ?? seeds.act) snack = sausages.act ?? fruit.act ?? seeds.act;
  smena.step(delta,{ can,light:{ dusk:dim,lamp:stairs.home ? flat?.isOn(roomOf(walker)) && lit(ENTRY.line)>0.3 : power>0.3 || stairs.room==='shop' && lit(SHOP)>0.3,beam:torch.much>1,inside:!!stairs.home || !!stairs.room || stairs.height>0 } }); did.camera = smena.has && can; if (smena.taken) did.taken = true;
  did.torch = torch.has && can && (dim>0.6 || stairs.height>0 && !stairs.home); did.squeezed = torch.squeezed; if (torch.much>1 && can) did[torch.squeezed ? 'pumped' : 'shone'] = true; did.watch = wrist.has && !did.torch; if (wrist.on) did.looked = true;
}

// A new note is a line and a pencil. A finished errand is a slip of paper that gets its stamp.
let told = null;
function tellNews(one) {
  $('done').replaceChildren(...(one?.done ? [el('b',{ textContent:one.name }),el('span',{ textContent:one.count }),el('em',{ className:'stamp',textContent:'gata' })] : []));
  if (one?.done) sound.done(0.5); else if (one) sound.pencil();
}

let stepped = 0, quiet = 0, trod = [0,0], still = 0;
// Counts what the player does outside, and shows the hint that is due, or that the journal has something new.
function follow(delta) {
  const step = Math.hypot(walker.x-trod[0],walker.z-trod[1]), run = held.has('Shift') || race.on && taps.pace>2; trod = [walker.x,walker.z];
  if (mode!=='walk') return;
  did.home = !!ride.stairs(walker.x,walker.z,walker.height).home;
  // Anything longer is a way through a door, not a step.
  if (step<1) { did.walked += step; if (run) did.jogged += step; }
  if (counting()) { stats.seconds += delta; if (step<1) { stats.metres += step; if (run) stats.jogged += step; } if ((saved += delta)>5) { saved = 0; keep(); } }
  if (step) { if (still>60 && !did.home) find(IDLE); still = 0; } else still = talk.person || play.busy || did.home ? 0 : still+delta;
  did.talking = !!talk.person; if (remark && !did.talking && !report.open) { if (remark.list) { sound.say(remark.list,remark.wait); remark.list = null; } if ((remark.left -= delta)<0) remark = null; }
  // Whoever stands at the door in the morning rings until it is opened, faster and faster, and more softly under a thought. In between they shout, each thing once.
  const calls = calling = !!chapter.asleep && mode==='walk' && did.home && !crossing && !talk.person && !flagsOf(chapter,places.flags).some(f=>flags.has(f.id));
  rung = calls ? rung-delta : 0; if (calls && dozing===null) waited += delta;
  if (calls && rung<=0) { rung = Math.max(1.2,2.1-0.03*waited); spares.ring(remark || dozing!==null ? 0.5 : 1,rung<2 ? rung-0.15 : undefined); }
  const shout = calls && !remark && SHOUTS.find(([after,says])=>waited>after && !said.has(says)); if (shout) { said.add(shout[1]); store.set(HEARD,JSON.stringify([...said])); say(shout[1],{ door:79,at:[HOME.door,HOME.near],y:HOME.height,wait:0.3 }); }
  const tick = Math.floor(timeNow()*2); if (tick!==ticked && did.home && flat) { const [x,z] = place(CLOCK.a,CLOCK.b); sound.tick([x,HOME.height+CLOCK.y,z],tick%2); } ticked = tick;
  if (!remark && !did.talking && cues.length) cues.shift()();
  chatter.step(delta,mode==='walk' && !ride.there && ready && !gathering && !did.talking && !remark && !cues.length && !crossing && !report.open && !race.on && !line.staged && !queue.touring && !shopping.way.on && !ride.stairs(walker.x,walker.z,walker.height).room && !(walker.height>0),walker);
  if (ride.stairs(walker.x,walker.z).room==='shop') think('inside');
  else if (story.has('in_line') && !line.staged) think('in_line'); else if (!story.has('eight') && Math.hypot(walker.x-HEAD.x,walker.z-HEAD.z)<17 && think('queue')) queue.tour();
  const hint = lesson(known,did), one = did.talking || report.open || remark || chatter.says ? null : news[0]; if (one && (one.left -= delta)<0) news.shift();
  if (one!==told) { told = one; tellNews(one); }
  const text = remark && !did.talking ? remark.says : chatter.says ? chatter.says : one ? one.done ? '' : `Jurnal: ${one.name}${known.has('journal') ? '' : ' · J – deschide'}` : did.home && unpacking.says || ((chapter.asleep && hint?.rung || hint?.says) ?? '');
  if ($('hint').textContent!==text) $('hint').textContent = text;
}
for (const type of ['pointermove','pointerdown','focusin']) addEventListener(type,()=>{ quiet = Math.min(quiet,0); });
const liveIn = delta => flat.step(delta,{ dusk:flow.dusk.value,power:flow.power.value,walker,camera,calm:calm.matches,yaw,pitch,tuned:+tuned,dial:STATIONS[station].at,
  day:chapter.asleep && !stats.found.calendar ? CHAPTERS[CHAPTERS.indexOf(chapter)-1].day : byNow(chapter,story).day,time:timeNow() });
function frame(delta) {
  if (flight && delta) {
    flight.t += delta;
    if (mode==='start' && flight.t>=OUT) { setMode('create'); walker.heading += turn; canvas.animate([{ filter:'blur(1.5vh)',transform:'scale(1.03)' },{ filter:'blur(0)',transform:'none' }],{ duration:750,easing:'ease-out' }); }
    if (flight.t>=OUT+IN) land();
  }
  const { home:indoors } = ride.stairs(walker.x,walker.z,walker.height), solids = around();
  zoom += ((close ? 1 : 0)-zoom)*(1-Math.exp(-delta*5)); k = Math.max(0,Math.min(1,k+(mode==='walk' ? 1 : -1)*delta/1.7));
  if (play.busy && steer(held).some(Boolean)) play.leave();
  // Whoever is on a swing or at the carpet is moved by play.js until they are done.
  const played = play.step(delta,walker,{ height:innerHeight*ratio,wind:flowUniforms.flowWind.value }), busy = bench.step(delta) ?? fitting.step(delta) ?? mirror.step(delta) ?? played ?? tools.busy, way = talk.person || busy || dozing!==null || crossing || unpacking.on || race.waiting || lap.waiting || hours.on || carry.on || queue.touring || occupied() ? [0,0] : race.on && taps.pace>0.3 ? [0.7*steer(held)[0],1] : steer(held);
  if (busy?.heading!==undefined) walker.heading = turnTo(walker.heading,busy.heading,delta*6);
  tool = hold(hero,tool,busy?.act?.beat===undefined ? null : 'beat');
  if (talk.person && mode==='walk' && !busy?.sits) { const at = ride.folk.where(speaker()); walker.heading = turnTo(walker.heading,Math.atan2(walker.x-at.x,walker.z-at.z),delta*5); }
  if (crossing) cross(delta); else if (mode==='walk' && carry.way(delta,held)) {} else if (line.on && mode==='walk') queue.step(delta); else if (queue.join(delta) || flowers.way(delta) || sausages.way(delta) || lap.way(delta) || pantry.way(delta) || hours.way(delta) || shopping.way.step(delta) || ride.step(delta) || cassette.seated) held.clear(); else if (mode==='walk') { if (k>0.35 && !busy) { if (!drag && !race.on && !smena.held && way[1]>0 && !way[0]) yaw += galoshes.pull(walker.speed)*delta; walker.grip = race.on ? taps.grip : undefined; stepWalker(walker,delta,{ aim:way,yaw,jog:held.has('Shift') && !race.on && !smena.held,pace:race.on && taps.pace>0.3 ? taps.pace : lap.running ? lap.pace(held.has('Shift')) : smena.held ? 0.85 : undefined,solids,yard:indoors ? HOME : ride.yard }); } if (ready && !cues.length) race.step(delta,walker); }
  else { const front = (indoors ? WARDROBE.heading : Math.PI)+turn; walker.speed = 0; walker.heading = drag ? front : turnTo(walker.heading,front,delta*9); }
  // While building, everything happens around the spot the editor looks at.
  const building = mode==='build', starting = mode==='start', away = building || starting, spot = building ? builder.spot : posed ? { x:(posed.eye[0]+posed.aim[0])/2,z:(posed.eye[2]+posed.aim[2])/2 } : starting ? { x:0,z:-2 } : walker, stairs = away ? stairAt(...START) : ride.stairs(walker.x,walker.z,walker.height);
  if (drag || way.some(Boolean) || mode!=='walk') glance = null;
  if (glance) { yaw = turnTo(yaw,glance.yaw,delta*4); pitch += (glance.pitch-pitch)*(1-Math.exp(-delta*7)); if (Math.abs(turnTo(yaw,glance.yaw,Infinity)-yaw)+Math.abs(glance.pitch-pitch)<0.01) glance = null; }
  // In the race the way is known: whoever steers nowhere is led along the nearer one, also with the mouse held down.
  if (race.on && mode==='walk' && !steer(held)[0]) { const [x,z] = sprint.onward(walker).aim; yaw = turnTo(yaw,Math.atan2(walker.x-x,walker.z-z),delta*2.5); }
  else if (carry.on && mode==='walk') yaw = walker.heading;
  else if (lap.running && mode==='walk' && !steer(held)[0]) yaw = lap.lead(yaw,delta);
  else if (line.on && mode==='walk') { if (!drag) yaw = turnTo(yaw,ASIDE,delta*2.5); }
  else if (mode==='walk' && !drag && !smena.held) yaw = trail(yaw,walker,delta,way.some(Boolean) ? stairs.close : 0);
  if (ready && !crossing) {
    // Whoever is made or photographed is at home, and whoever comes to the stairs is about to be. Out in the yard it takes some steps more until the flat goes, or it would come and go on the porch.
    flatRoom.step(mode!=='walk' || stairs.height>0 && !stairs.room && !ride.there,mode==='walk' && (ride.there || Math.hypot(walker.x-ENTRY.x,walker.z-ENTRY.z)>14));
    for (const [name,room] of [['shop',shopRoom],['depot',depotRoom]]) room.step(stairs.room===name && !away,mode==='walk' && stairs.room!==name);
  }
  if (!smena.held && pitch<-0.32) pitch = Math.min(-0.32,pitch+2.2*delta);
  hero.root.visible = ride.on ? ride.seen : !away && !smena.near && !darkroom.near && !phone.near && !coffee.near && !kettle.near && !pantry.near && !fruit.near && !cabbage.near && !tools.near && !oilcloth.near && !carpets.near && (mode==='create' || cassette.seated || pantry.fishes || stairs.close<0.81); if (flat) { flat.root.visible = !!stairs.home; flat.radio.visible = story.has('radio_home'); flat.player.visible = story.has('keep'); } if (shop && (shop.root.visible = stairs.room==='shop' && !away)) shop.show(story,folk.all.values()); if (depot) depot.root.visible = stairs.room==='depot' && !away; if (ride.there) ride.place.root.visible = !stairs.room || !!posed;
  if (mode==='walk' && !talk.person && !shopping.way.on && !crossing && dozing===null) lookAround(ride.on || kiosks.on || lap.on || hours.on || carry.on || smena.held || occupied() ? null : ride.there ? race.on ? null : stairs.room ? stairs.room : busy?.seated ? 'seat' : busy ? null : 'quarter' : unpacking.on || cassette.seated ? null : busy ? busy.riding ? 'ride' : busy.seated && 'seat' : stairs.room ? stairs.room : stairs.height>0 ? stairs.home && flat ? 'flat' : 'stairs' : !race.on && !line.staged && 'yard');
  hero.root.position.set(walker.x,ride.on ? walker.height : Math.max(stairs.height,ride.there ? ride.place.raised?.(walker.x,walker.z) ?? 0 : sill(walker.x,walker.z)),walker.z); hero.root.rotation.set(busy?.tilt ?? 0,walker.heading,0,'YXZ'); if (busy?.k) hero.root.position.lerp(a.set(...busy.at),busy.k);
  // Without a jacket it is cold everywhere but at home.
  const chilled = cold.step(delta,{ cold:bare(hero.value) && !sausages.hot && !stairs.home && !stairs.floor,speed:walker.speed,seconds:hero.motion.seconds,playing:mode==='walk',act:busy?.act });
  const outdoors = !stairs.home && !stairs.room && !(stairs.height>0); galoshes.step(delta,{ outside:outdoors,home:!!stairs.home && !ride.there,lent:mirror.lent,creates:mode==='create' }); did.galoshes = galoshes.on && outdoors; if (galoshes.waded) did.waded = true; lap.step(delta,{ sprints:held.has('Shift'),snow:light.air.snow,height:innerHeight*ratio }); did.chalk = lap.called; did.raced = lap.ran; did.lap = lap.running; socks.step({ home:!!stairs.home && !ride.there,creates:mode==='create' }); hours.step(delta); carry.step(delta); spares.step(delta,ride.there ? null : ride.place.trolley); oilcloth.step(delta); carpets.step(delta); did.hour = sockHour.called; did.held = sockHour.held; did.scissors = clothHour.called; did.cut = clothHour.held; did.lamp = holdLamp.called; did.lit = holdLamp.held; did.pots = pots.called; did.knocked = pots.held; did.jars = pickling.called; did.closed = pickling.held; did.apples = peeling.called; did.peeled = peeling.held; did.cabbage = catching.called; did.catches = catching.held; did.roll = carry.called; did.carried = carry.did; did.lies = carpets.lies; if (carpets.rose) did.rose = true; if (lap.running && lap.wind.left<0.8) did.sprinted = true;
  soil.step(delta,{ speed:mode==='walk' ? walker.speed : 0,outside:outdoors && !galoshes.on,home:!!stairs.home && !ride.there,lent:mirror.lent });
  // His face goes with what he says, and beside tanti Liuba he looks at her.
  const answer = conversation.turn.step(delta,sound); talk.caption(conversation.turn.pending);
  const partner = talk.person && !offstage(talk.line) && ride.folk.all.get(speaker().id);
  const danced = ride.place.does?.(delta,!!busy || way.some(Boolean)), { face:mien,hands,says } = reply(mine,delta,sound,answered,shopping.way.ending ? 0.4 : ride.place.happy,conversation.turn.answering,partner && talk.line);
  const facing = partner && lookAt(hero.anchors.head.getWorldPosition(a),partner.character.anchors.head.getWorldPosition(b),walker.heading);
  const attention = attend(mine,facing,delta,partner && !says && talk.line);
  // With a torch he stands so that he does not shine over his own shoulder.
  if ((torch.held || smena.held) && !way.some(Boolean) && !busy && mode==='walk' && !talk.person && Math.abs(turnTo(walker.heading,yaw,Infinity)-walker.heading)>0.5) walker.heading = turnTo(walker.heading,yaw,delta*4);
  if (busy?.act?.sit && snacks) Object.assign(busy.act,{ snack,snacks:snacks*snacks*(3-2*snacks) });
  if (!queue.sneak(delta,mien)) hero.advance(delta,{ ground:ride.there ? ride.place.steps?.(walker) : stairGround(walker),speed:walker.speed,heading:walker.heading,act:busy?.act ? busy.act==='free' && danced || chilled : shopping.does(delta) ?? ride.sits ?? (cassette.seated ? 'squat' : null) ?? danced ?? (mode==='create' ? null : carry.act ?? pots.act ?? pickling.act ?? peeling.act ?? catching.act ?? listening.act ?? pantry.act ?? wrist.act(torch.held) ?? torch.act ?? sausages.act ?? fruit.act ?? seeds.act ?? (flowers.on ? null : sausages.held) ?? flowers.act ?? seeds.held ?? hands ?? chilled ?? (mode==='walk' && !busy && !ride.on && walker.speed<1 ? 'stand' : null)),heed:shopping.way.heed ?? busy?.heed ?? attention,sneak:0,...mien });
  sprint.step(delta); line.rest(!!chapter.queue && !race.on && (!story.has('inside') || story.has('served') && !stairs.room && !story.has('sugar')),story.has('served') ? { x:34.55,z:18.95 } : undefined); queue.after();
  follow(delta); if (!ride.there) pillowcase(story.has('pillowcase_told'),walker);
  // Two steps in every stride.
  const foot = Math.floor(hero.motion.phase*2);
  if (foot!==stepped && taps.high===null) {
    stepped = foot;
    if (walker.speed>0.3) sound.foot(socks.bare ? 'socks' : stairs.home || stairs.floor ? 'floor' : stairs.height>0 ? 'stone' : footing(ride.place.ground(walker.x,walker.z),ride.place.leafy(walker.x,walker.z),light.air.snow),walker.speed); if (walker.speed>0.3 && rustles(hero.value)) sound.silk(Math.min(1,Math.max(0,(walker.speed-1)/2.6)));
    if (walker.speed>0.3 && !race.on && !stairs.home && !stairs.floor && !stairs.room && !(stairs.height>0)) { const s = foot%2 ? 0.09 : -0.09; if (galoshes.tread(walker.speed,walker.x+s*Math.cos(walker.heading)-0.12*Math.sin(walker.heading),walker.z-s*Math.sin(walker.heading)-0.12*Math.cos(walker.heading),{ wet:flow.wet.value,snow:light.air.snow,height:innerHeight*ratio,wool:socks.warm })) lap.wades(); }
  }
  // The buttons leave the picture when nobody has touched the mouse for a while.
  quiet += delta; document.body.classList.toggle('quiet',quiet>4); document.body.classList.toggle('scene',shopping.way.ending || ride.on);
  const view = portraitView(mode==='create' && indoors); let focus = eye.distanceTo(aim), soft = 0;
  if (building) { builder.fly(delta,steer(held),held.has('Shift'),eye,aim); focus = eye.distanceTo(aim); camera.fov = 40; }
  else if (posed) { eye.set(...posed.eye); aim.set(...posed.aim); a.subVectors(aim,eye).cross(camera.up).setLength(calm.matches || posed.still ? 0 : 0.5*Math.sin(flow.now.value*0.15)); eye.add(a); camera.fov = posed.fov; focus = eye.distanceTo(aim); }
  // From beside the carpet, swaying a little.
  else if (starting) { eye.set(17+(calm.matches ? 0 : 1.2*Math.sin(flow.now.value*0.09)),2.2,21); aim.set(-24,8,-20); camera.fov = flight ? travel(42) : 42; focus = eye.distanceTo(aim); }
  else if (k>0) {
    const view = chase(busy?.k ? { x:walker.x+(busy.rest[0]-walker.x)*busy.k,z:walker.z+(busy.rest[1]-walker.z)*busy.k } : walker,yaw,pitch+0.04*sprint.aloft,3.3+1.4*sprint.aloft,line.staged ? solids.filter(s=>!(s.r<0.3)) : solids,hero.value.height/176,stairs), t = glide(k); a.set(...view.eye); b.set(...view.target); b.y -= 0.7*sprint.aloft; a.y -= bench.low; b.y -= bench.low;
    eye.lerp(a,t); aim.lerp(b,t); camera.fov = 30+(18+22*stairs.close+12*sprint.rush)*t; focus = focus+(a.distanceTo(b)-focus)*t;
    // A shot of its own, for as much of the picture as its `share`.
    const shoot = v => { if (!v) return; const { share = 1 } = v; eye.lerp(a.set(...v.eye),share); aim.lerp(b.set(...v.aim),share); camera.fov += (v.fov-camera.fov)*share; focus = eye.distanceTo(aim); soft = v.lens ?? 0; };
    shoot(queue.view(delta)); shoot(shopping.way.view(delta)); shoot(unpacking.view(delta)); shoot(bench.view(delta)); shoot(fitting.view(delta)); shoot(mirror.view(delta)); shoot(ride.view()); shoot(cassette.view());
    if (dozing!==null) rouse(delta);
    const actor = mode==='walk' && talk.person && !shopping.way.on && ride.folk.all.get(speaker().id);
    const ordinary = actor && actor===partner && actor.person===talk.person && !ambush.staged && !busy && !cassette.seated && !line.staged && !kiosks.on && !hours.on && !carry.on;
    focus = conversation.frame(delta,{ one:actor,both:ambush.both,walker,line:talk.line,solids:around,calm:calm.matches,ordinary,answer,eye,aim,focus });
    shoot(shelf.view(delta)); shoot(kiosks.view(delta)); shoot(hours.view(delta)); shoot(carry.view(delta)); shoot(oilcloth.view()); shoot(carpets.view()); blink(carpets.lids); shoot(cassette.door()); shoot(darkroom.view()); shoot(phone.view()); shoot(coffee.view()); shoot(kettle.view()); shoot(pantry.view()); shoot(fruit.view()); shoot(cabbage.view()); shoot(tools.view()); shoot(smena.view());
  } else { camera.fov = flight ? travel(view) : view; focus = eye.distanceTo(aim); }
  if (!stairs.inside && !away && !ride.there) eye.y = Math.min(eye.y,porchCeiling(eye.x,eye.z));
  camera.updateProjectionMatrix(); camera.position.copy(eye); camera.lookAt(aim); camera.updateMatrixWorld(); sprint.showWay(); queue.hang();
  // A neighbour is two hundred thousand triangles, so only those in view (or just outside, for their shadow) are drawn, nobody behind the shop or the walls of the stairs, and none from the flat, which looks the other way. From far away they have fewer (character/detail.js).
  sight.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
  const afternoon = mode==='walk' && chapter===CHAPTERS[0] && {
    wet:sky==='rain' || sky==='storm' || sky==='snow',
    late:hour==='evening' || hour==='night' || hour===chapter.hour && ruled() && faded(chapter,stats.seconds)>0.7
  };
  for (const crowd of new Set([folk,ride.folk])) for (const one of crowd.all.values()) {
    const { person } = one, present = crowd===ride.folk, speaks = !!talk.person && (talk.person===person || speaker()===person); if (!building) crowd.go(one,delta,mode==='walk' && present && walker,speaks,crowd===folk && afternoon);
    const { character:c } = one;
    ball.center.copy(c.root.position); ball.center.y += 0.9; const inView = sight.intersectsSphere(ball) && (ride.there || !(!stairs.room && behindShop(eye,ball.center)) && !behindWall(eye,ball.center));
    // People come and go behind the walker's back, never before their eyes. Whoever goes to another place walks there.
    if (mode==='create' || starting || mode==='walk' && !inView && !speaks && !crowd.next(one)) crowd.settle(one);
    if (c.root.visible = one.here && inView && present && (!stairs.home || cassette.seated && inFlat(one.at)) && (!ride.lived || roomAt(one.at)===stairs.room) && !ride.place.hides?.(one,eye)) crowd.live(one,delta,mode==='walk' && hero,talk.person ? partner?.person===person && speaking(talk.line,sound,conversation.turn.answering,answered) : chatter.part(person.id,sound),talk.person && crowd.all.get(speaker().id));
    if (c.root.visible) detail(c.root,eye.distanceTo(ball.center)*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
  }
  if (chapter.fades && !ride.place.hour && hour===chapter.hour && (ended || ruled()) && (posed || !starting)) light.between(hour,chapter.fades.to,faded(chapter,stats.seconds));
  light.step(delta,spot.x,spot.z,away || k>0.02 ? 30 : 22); lightLamps(delta,stairs,spot); ride.shine(bulbs); if (flat && stairs.home && liveIn(delta)) sound.match(); ride.place.listen?.(sound.on,!stopped()); ride.place.step(delta,camera,innerHeight*ratio,walker); light.fall(delta,camera,innerHeight*ratio,stairs.floor);
  flutter(delta,!building && !posed && !starting);
  if (prints.group.visible = !!chapter.mud && !ride.there) prints.step([{ id:'hero',root:hero.root,motion:hero.motion,home:stairs.home },...Array.from(folk.all.values(),one=>({ id:one.person.id,root:one.character.root,motion:one.character.motion }))]);
  breath(delta,[...(stairs.home || stairs.floor ? [] : [hero]),...Array.from(ride.folk.all.values()).filter(one=>!ride.place.warm?.(one.at)).map(one=>one.character)],{ camera,air:light.air,cover:stairs.cover,height:innerHeight*ratio,share:(0.5+0.5*k)*(1-0.8*conversation.cut),lamps:lit(STREET) });
  sound.step(delta,{ camera,title:music,talking:!!talk.person,cover:stairs.cover,home:stairs.home,iron:stairs.room==='depot',telly:cassette.telly,radio:tuned ? station : null,tape:tapes.on,air:light.air,dusk:flow.dusk.value,asleep:flow.asleep.value,gust:flowUniforms.flowWind.value,strikes:light.strikes,trolley:ride.place.trolley,power:flow.power.value,caller:(ride.there ? ride.place.birds : birds).caller,draught:oilcloth.draught });
  sound.traffic(delta,{ cars:ride.place.cars,ear:eye,rain:light.air.rain });
  if (sound.lost && !waltz) say(RADIO.on.lost,{ wait:1.5 }); waltz = sound.lost;
  camera.layers[stairs.home || stairs.room ? 'disable' : 'enable'](YARD_SIDE); camera.layers[stairs.home ? 'enable' : 'disable'](HOME_SIDE);
  shopping.step(); ambush.step(delta); cassette.step(delta); unpacking.step(delta); toys.step(delta); tapes.step(delta); brick.step(delta); alarm.step(delta); album.step(delta); darkroom.step(delta); phone.step(delta); coffee.step(delta); kettle.step(delta); pantry.step(delta,ride.there ? null : ride.place.trolley); tools.step(delta); lightUp(delta,stairs,busy);
  // While walking and on the start screen, the shadows are drawn on every second frame.
  // Under the red lamp of the bath the look is that of the night at any hour, or the day would bleach it.
  const red = stairs.home && flat?.dark.lit || 0;
  renderer.shadowMap.autoUpdate = !stairs.floor && (!starting && k<1 || (odd = !odd)); renderer.info.reset(); look.render(light.sun,{ dusk:Math.max(flow.dusk.value,red),focus,lens:away || stairs.home ? 0 : Math.max(1-glide(k),glide(conversation.cut),soft),rain:stairs.floor || ride.covered ? 0 : 0.16*light.air.rain*glide(k)*(1-stairs.close),vivid:Math.max(ride.place.vivid ?? 0,red),flash:light.flash,now:flow.now.value,
    // The static swells where the flight goes through the window, and is gone inside.
    fuzz:flight ? (starting ? 1 : Math.max(0,1-(flight.t-OUT)/0.9))+1.6*Math.exp(-(((flight.t-OUT)/0.22)**2)) : starting ? calm.matches ? -1 : 1 : 0 }); smena.after(canvas);
}

addEventListener('visibilitychange',()=>{ document.title = document.hidden ? 'Ăi! Unde te-ai dus?' : TITLE; });

// For looking around from the console and for checks.
window.raion = { lap,carry,holdLamp,pots,pickling,peeling,catching,listening,cabbage,fruit,kettle,pantry,spares,carpets,socks,oilcloth,sockHour,clothHour,hours,galoshes,sausages,seeds,tools,scrap,restage,ride,kiosks,fitting,mirror,soil,toys,tapes,brick,torch,wrist,calc,alarm,book,photos,smena,album,darkroom,phone,coffee,flowers,lightUp,bench,through,get shop() { return shop; },stockShop,get depot() { return depot; },stockDepot,visitDepot:breakIn.visit,cassette,renderer,scene,camera,look,light,sound,flow,walker,hero,prints,district,folk,places,talk,story,frame,setMode,fly,race:sprint.start,line,startLine:queue.start,taps,get order() { return race.order; },get flight() { return flight; },get flat() { return flat; },get stats() { return stats; },after(seconds) { evening = seconds; },setHour,setWeather,view(v) { if (v.yaw!==undefined) yaw = v.yaw; if (v.pitch!==undefined) pitch = v.pitch; if (v.k!==undefined) k = v.k; } };
const meter = createMeter(renderer.info);
let last = 0, worked = 0, asking = false, capped = false;
// To save the battery some browsers draw only 30 times a second, and fewer pixels do not help against that. If frames come no faster while nothing is drawn, it is not the drawing.
async function drawLess() {
  const at = []; asking = true; worked = 2; while (at.length<4) at.push(await new Promise(requestAnimationFrame));
  asking = false; capped = Math.min(at[2]-at[1],at[3]-at[2])>30; if (!capped) less += 0.25;
}
renderer.setAnimationLoop(now=>{
  const delta = Math.min(0.05,Math.max(0,(now-last)/1000)), real = now-last; last = now;
  if (!ready && !posed || document.hidden || asking) return;
  // Draw fewer pixels while the machine cannot keep up, and try more again after a good while, each time a longer one. Before the frame, because a new size empties the canvas.
  // A frame that waited for something to be built says nothing about that, but the one after it does.
  if (worked<2) { if (real<30) capped = false; const late = real>(capped ? 45 : 27) && real<400; slow = late ? slow+1 : Math.max(0,slow-0.5); good = late ? 0 : good+1; }
  if (worked) worked--;
  if (slow>50 && ratio>0.75) { slow = good = 0; if (capped) less += 0.25; else drawLess(); }
  else if (good>patience && less) { do less -= 0.25; while (less && sharp()===ratio); slow = good = 0; patience *= 2; }
  if (ratio!==sharp()) { ratio = sharp(); resize(); }
  const began = performance.now(); frame(stopped() ? 0 : delta);
  const numbers = meter(now,{ real,spent:performance.now()-began,ratio }); if (numbers) $('fps').textContent = numbers;
});

await photosReady(); light.set(mode==='start' ? 'evening' : hour,0);
await look.prepare(scene); ready = true;
// Some browsers let a page be heard at once, and then there is nothing to ask for.
if (sound.on) { document.body.classList.add('hush'); sound.wake(); sound.context?.addEventListener('statechange',unhush); }
document.body.classList.add('ready'); showStart();
// The game begins in the flat, so it is built while the player is on the start screen. If that fails, `go` tries again.
flatReady().then(()=>{
  // What the flight will see goes to the graphics card now, or the flight would stall on it.
  if (mode==='start' && !document.body.classList.contains('flying')) for (const t of [0,0.3,0.6,1]) peek(OUT+IN*t);
},()=>{});
gathering = false; await gather(); document.body.dataset.residents = folk.all.size;
// What they wear is compiled now, not when the first of them comes into view.
look.prepare(scene);
