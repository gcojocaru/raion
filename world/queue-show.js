// „Pin spate”: what the player sees of it over the picture (his place, the clock, the keys, what to do, the result), and where the camera stands.
import { el } from '../tools/dom.js';
import { LINE, KEEPER, PLACES, HABITS, FRIENDS, APART, LENGTH, TIME, along, outward, placeOf } from './queue-plan.js';
import { GOODS, leftAt, low } from './goods.js';
import { many } from '../report.js';

const short = name => HABITS[name]?.short ?? '', clamp = v => Math.max(0,Math.min(1,v)), glide = t => t*t*(3-2*t), mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t);
const part = u => u-Math.floor(u), set = (node,text) => { if (node.textContent!==text) node.textContent = text; }, hide = (node,hidden) => { if (node.hidden!==hidden) node.hidden = hidden; };
const key = textContent => el('kbd',{ textContent }), KEY = /\b(SHIFT|SPACE|[WASDR])\b/;
// The names of the keys in a sentence look like keys.
const spell = (node,text) => { if (node.dataset.text===text) return; node.dataset.text = text; node.replaceChildren(...text.split(KEY).map(t=>KEY.test(t) ? key(t) : t)); };
// The queue moves as soon as he stands in it, and the clock runs from half past five to eight in that minute.
const OPENING = 9, FASTER = 2.5, clockAt = left => { const m = 8*60-Math.ceil(left*FASTER); return `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`; };

// What to do now, for whoever has not learned it yet.
export function lesson(q) {
  if (q.phase==='ready') return 'Ține W și strecoară-te în față.';
  if (q.phase==='tell') return `${short(q.who)} ${q.who===KEEPER ? 'ridică ochii' : 'se întoarce'}. ${q.hidden ? 'Lasă W, aici nu te vede.' : part(q.u)>0.5 ? 'Intră în rînd! Ține W!' : 'Înapoi în rînd! Ține S!'}`;
  if (q.phase==='look') return 'Stai în rînd, aici nu te vede!';
  if (q.phase==='curtain') return 'Tăți se uită la geam. Fugi!';
  if (q.phase!=='calm') return '';
  if (q.fresh) return 'Amu nu se uită nimeni. Ține și SHIFT, mai iute!';
  if (q.looks>2 && q.trick) return 'Cu SPACE strigi de perdea, și nu te vede nimeni. O singură dată.';
  return q.looks+q.seen ? 'Poți merge. Ține W!' : 'Cu cît ești mai în față, cu atîta ai mai mult din ce alege. Ține W!';
}
export const verdict = place => place<2 ? 'Primu’ la ușă!' : place<6 ? 'Aproape primu’.' : place<11 ? 'Încă ajunge și pentru tine.' : 'S-a terminat marfa.';
export const share = place => { const n = leftAt(place).length; return n>1 ? `Mai îs ${many(n,'','lucruri')}` : n ? 'Mai este un lucru' : 'Nu-ți ajunge nimic'; };

// Everything that stays is on a page of the notebook of the one at the door: his number in the queue, with the ones before it struck out, the time, who keeps a place for him, and what is left of the goods at this place: whatever is gone already is struck out, with the name of whoever takes it.
// What matters only now hangs where one looks: an eye that opens over whoever turns round, and over his own head the key, or how far he has tipped over.
export function createQueueShow(root,{ store,calm }) {
  const was = el('span',{ className:'was' }),number = el('strong'),clock = el('time'),kept = el('p',{ className:'kept' }),trick = el('p',{},'Perdeaua: ',key('SPACE')), takes = el('p',{ className:'takes' }), goods = GOODS.map(g=>el('li',{},el('span',{ textContent:g.name }),el('i',{ textContent:short(g.taker) }))), sheet = el('aside',{ className:'paper' },el('h2',{ textContent:'Locu’ tău' }),el('p',{ className:'number' },was,number),clock,kept,takes,el('ul',{},...goods),trick);
  const tip = el('p',{ className:'tip',role:'status' }),result = el('div',{ className:'paper result',hidden:true }),cue = el('div',{ className:'cue' },key('S'),key('W'),key('SHIFT')),eye = el('i',{ className:'eye' }),words = el('q'),bubble = el('div',{ className:'says' },eye,words);
  root.replaceChildren(sheet,tip,cue,bubble,result); let places = [],learned = false,greets = 0,shot = null,t = 0,cam = null;
  function start() { places = []; cam = null; greets = 0; result.hidden = true; root.hidden = false; }
  function draw(q) {
    const state = q.over ? 'over' : q.phase; root.dataset.state = state; root.classList.toggle('safe',q.hidden); if (places.at(-1)!==q.place && state!=='back') { places.push(q.place); set(number,`${q.place}`); was.replaceChildren(...places.slice(-4,-1).map(n=>el('s',{ textContent:n }))); }
    set(takes,share(q.place)); GOODS.forEach((g,i)=>goods[i].classList.toggle('gone',q.place>g.until)); set(clock,clockAt(q.left)); clock.classList.toggle('late',q.left<=10); set(kept,q.friend ? `${short(q.friend)} îți ține locu’ ${PLACES+1-q.kept}` : ''); trick.classList.toggle('used',!q.trick);
    // The first looks have been outlived: from here on there is only the game.
    if (q.looks>5 || q.over) learned = true; const quiet = shot==='open' || q.over; spell(tip,quiet || learned && q.phase!=='ready' ? '' : lesson(q));
    cue.dataset.shows = quiet ? '' : ['tell','look'].includes(q.phase) && !q.hidden ? part(q.u)>0.5 ? 'go' : 'back' : learned ? '' : q.fresh ? 'hurry' : ['ready','calm','curtain'].includes(q.phase) ? 'go' : '';
    const seen = q.phase==='look' || q.phase==='caught'; if (seen || q.phase==='tell') greets = 0; hide(bubble,quiet || !(seen || greets>0 || q.phase==='tell')); hide(eye,greets>0); if (bubble.hidden) return;
    eye.style.setProperty('--open',seen ? 1 : (0.15+0.6*q.warn).toFixed(2)); set(words,greets>0 ? FRIENDS[q.friend] : q.phase==='caught' ? HABITS[q.who].cries : q.word);
  }
  function finish(q) {
    const time = TIME-q.left, before = Number(store.get('raion-long-line')) || null, first = q.place<2, best = first ? Math.min(time,before ?? time) : before; if (first) store.set('raion-long-line',best.toFixed(1));
    // The page as it stands at eight: those around him, and he among them. Whoever he has passed moved down by one.
    const all = [...LINE.map((name,i)=>[name,i]),...q.late.slice(0,q.behind).map((name,n)=>[name,-1-n])].map(([name,i])=>[PLACES-i+(i<Math.floor(q.u) ? 1 : 0),name==='bag' ? 'Sumca' : short(name)]).concat([[q.place,'Tu']]).sort((a,b)=>a[0]-b[0]), from = Math.max(0,Math.min(all.length-5,q.place-3));
    const row = (name,value) => el('div',{},el('dt',{ textContent:name }),el('dd',{ textContent:value }));
    result.replaceChildren(el('h2',{ textContent:verdict(q.place) }),el('ol',{},...all.slice(from,from+5).map(([n,name])=>el('li',{ value:n,className:name==='Tu' ? 'me' : '',textContent:name }))),
      el('dl',{},row('Timp',`${time.toFixed(1)} s`),row('Te-au văzut',q.seen===1 ? 'o dată' : q.seen ? `de ${q.seen} ori` : 'niciodată'),row('Record',best ? `${best.toFixed(1)} s` : '–')),el('p',{ className:'left' },el('b',{ textContent:share(q.place)+(leftAt(q.place).length ? ': ' : '. ') }),leftAt(q.place).length ? leftAt(q.place).map(low).join(', ')+'.' : 'Mai este varză de mare.'),el('p',{ className:'next' },key('R'),'încă o dată',key('W'),'intră')); result.hidden = false;
  }
  // The shots: 'open' goes along their faces to the end of the queue, and 'end' looks back at him from the door. Everything between them is seen from the free side.
  const shoot = kind => { if (kind==='open' && calm.matches) kind = null; if (kind!==shot) { shot = kind; t = 0; } root.classList.toggle('told',!!kind); };
  // Beside the queue at `s`: `out` metres off, `on` towards the door, `y` above the ground.
  const beside = (s,out,on,y) => { const { x,z,turn } = along(s), c = Math.cos(turn), n = Math.sin(turn); return [x-out*c-on*n,y,z-out*n+on*c]; };
  function view(delta,q,aspect) {
    t += delta; greets -= delta; if (shot==='open' && t>=OPENING) shoot(null); const at = (PLACES-q.u)*APART;
    // Whoever is not first has somebody before him, so he is seen from the side.
    if (shot==='end') return { eye:beside(at,...(q.place>1 ? [3,0.4] : [2,2-0.07*Math.min(4,t)]),1.6),aim:beside(at,0.1,0.6,1.35),fov:42 };
    // It is as wide as whoever may look, and closes in on the two of them when he is told off. It never leaves its side, so nobody stands before it.
    const wide = (need,least,fov) => Math.min(14,Math.max(least,need/(Math.tan(fov*Math.PI/360)*aspect))), who = q.who===KEEPER ? -1.8 : placeOf(LINE.indexOf(q.who),q.u)*APART;
    const to = q.phase==='caught' ? { s:(at+who)/2,out:wide(Math.abs(at-who)/2+1.4,4.6,36),y:1.3,fov:36 } : { s:at-1.5,out:wide(4.7,6.6,40),y:1.15,fov:q.phase==='look' && !calm.matches ? 37 : 40 };
    const k = cam ? 1-Math.exp(-(q.phase==='back' ? 9 : 5)*delta) : 1; cam ??= { ...to }; for (const key in to) cam[key] += (to[key]-cam[key])*k;
    const { x,z } = along(cam.s), turn = outward(cam.s), side = { eye:[x-cam.out*Math.cos(turn),cam.y+0.55,z-cam.out*Math.sin(turn)],aim:[x,cam.y,z],fov:cam.fov }; if (shot!=='open') return side;
    const s = glide(clamp(t/(0.76*OPENING)))*(LENGTH+0.6)-0.8, last = glide(clamp((t-0.7*OPENING)/(0.3*OPENING)));
    return { eye:mix(beside(s,2.3,1.7,1.65),side.eye,last),aim:mix(beside(s,0.1,0,1.4),side.aim,last),fov:44+(side.fov-44)*last };
  }
  // Along the whole queue from above, from the door to its end, before one stands in it: `share` is how much of the picture is this view and how much still the player's.
  const TOUR = 9; function tour(t) {
    const s = glide(clamp((t-0.8)/(TOUR-2.4)))*LENGTH-1, { x,z } = along(s), turn = outward(s), ahead = along(s+2.2);
    return { eye:[x-6.4*Math.cos(turn),4.3,z-6.4*Math.sin(turn)],aim:[ahead.x,0.9,ahead.z],fov:46,share:Math.min(glide(clamp(t/1.6)),glide(clamp((TOUR-t)/1.4))) };
  }
  return { TOUR,tour,start,draw,finish,shoot,view,stop() { root.hidden = true; shot = null; },hide() { result.hidden = true; shot = null; },
    // Where things hang on the page, in pixels: over his head, and over the head of the one who looks. That one's words stay on the page.
    hang([x,y],who) { cue.style.translate = `${x}px ${y}px`; if (!who || bubble.hidden) return; const half = bubble.offsetWidth/2+12; bubble.style.translate = `${Math.max(half,Math.min(innerWidth-half,who[0]))}px ${Math.max(bubble.offsetHeight+12,who[1])}px`; },get shot() { return shot; },
    // A friend says for a moment that the place is kept.
    greet() { greets = 2.4; },get greets() { return greets>0; } };
}
