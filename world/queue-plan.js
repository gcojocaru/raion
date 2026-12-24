// „Pin spate”: the queue before the shop in chapter 2 in numbers, and its rules. One moves up while nobody looks back, and stands like a statue while somebody does. No page or renderer here.
import { stranger } from '../people.js';

// From the end of the queue, round the corner of the shop, to the door, each at a place of their own. The one with the notebook stands at the door and faces them all.
export const LINE = ['Andrei','Baba Dunea','Petea','Sveta','Ghena','Zina','Nea Fedea','Lena','Colea','Bădia Vasile','Tamara','Marcel','Pavel Ivanovici','Galina, poștărița','Natașa','Vitalik','Tanti Valentina','bag'], KEEPER = 'Moș Grigore', PLACES = LINE.length;
// These two never give him away. Once he is past one of them his place there is kept, and he is sent back no further.
export const FRIENDS = { 'Lena':'Hai, stai aici. Ți-am ținut locu’.','Galina, poștărița':'Stai lîngă mine. Zic că ești cu mine.' };
export const HEAD = { x:38.3,z:16.9 }, APART = 1, LANE = 1.25, GATE = { x:37.3,z:18.7 };
// What each does before they look back: the words, how long each of them lasts, and for how long they look then. `act` is how they stand meanwhile. Marcel and Petea sometimes only say it.
// `cries` is for whoever they have seen, and `short` what they are called in the picture of the queue.
export const HABITS = {
  'Colea':{ short:'Colea',cries:'Ista-i locu’ meu, bratan!',says:['Frig, blin…'],each:0.95,look:1.2,act:'warm' },
  'Baba Dunea':{ short:'Dunea',cries:'Da’ rușine n-ai? De la patru stau!',says:['Oi, picioarele…'],each:1.1,look:1.8,act:'behind' },
  'Petea':{ short:'Petea',cries:'Vot nahal!',says:['Stai, că…'],each:0.7,look:1,act:'pockets',feint:0.35 },
  'Sveta':{ short:'Sveta',cries:'Tinere, rîndu-i în urmă!',says:['Cît îi ceasu’?'],each:0.95,look:1.3,act:'watch' },
  'Ghena':{ short:'Ghena',cries:'Nu te grăbi, că tăt eu îs înaintea ta.',says:['Așa…'],each:0.8,look:1.4,act:'hips' },
  'Zina':{ short:'Zina',cries:'După mine îi Fedea, nu tu!',says:['Parcă…'],each:0.75,look:1.3,act:'cross' },
  'Nea Fedea':{ short:'Fedea',cries:'La armată te-aș învăța eu cum se stă!',says:['unu','doi','trei!'],each:0.45,look:1.6,act:'behind' },
  'Lena':{ short:'Lena',act:'seeds' },
  'Andrei':{ short:'Andrei',cries:'Măi, da’ eu stau aici de la patru!',says:['Ira, ți-i frig?'],each:0.95,look:1.5,act:'watch' },
  'Bădia Vasile':{ short:'Vasile',cries:'Mai încet, că nu ești pe trasă.',says:['Mașina mea…'],each:1.1,look:2,act:'hips' },
  'Tamara':{ short:'Tamara',cries:'Da’ tu al cui ești, de te bagi?',says:['Ce să vezi…'],each:0.85,look:1.7,act:'seeds' },
  'Marcel':{ short:'Marcel',cries:'Ăi! Da’ eu ce, nu-s om?',says:['Da’ ce duci?'],each:0.65,look:0.9,act:'pockets',feint:0.4 },
  'Pavel Ivanovici':{ short:'Pavel',cries:'Tinere, rîndu-i rînd!',says:['Pe timpu’ meu…'],each:1,look:1.6,act:'behind' },
  'Galina, poștărița':{ short:'Galina',act:'stand' },
  'Natașa':{ short:'Natașa',cries:'Da’ tu unde te bagi?',says:['Khă…'],each:0.75,look:1.3,act:'smoke' },
  'Vitalik':{ short:'Vitalik',cries:'Davai înapoi!',says:['Luni…'],each:0.7,look:1.5,act:'pockets' },
  'Tanti Valentina':{ short:'Valentina',cries:'Te-am numărat. Ești al nouășpelea.',says:['șapte','opt','nouă','zece!'],each:0.42,look:1.7,act:'cross' },
  [KEEPER]:{ short:'Grigore',cries:'În caiet ești ultimu’!',says:['Perecliceka!'],each:0.6,look:1.6,act:'note' }
};
// Places a second, sneaking and in a hurry, until the door opens, how long after a head has turned one is not seen yet, and how long everybody looks at the curtain.
// The nearer to the door, the shorter the warning: HURRY is what is left of it for the first place. Only the next few see him, or they would be out of the picture.
export const TIME = 60;
const HURRY = 0.6, PACE = 0.6, FAST = 1.15, GRACE = 0.25, CURTAIN = 3.5, MOVES = 0.06, CAUGHT = 1.9, SENT = 5, NEAR = 5;
// Beside somebody he stands on one leg. How fast he tips over by himself, and how hard he can lean against it.
const TOPPLE = 1.6, LEAN = 4.4, ONE_LEG = 0.14;

// The way of the queue: `s` metres from its head, along the front (turned 0), round the corner and along the side of the shop (turned a quarter). `out` is the free side, `on` the way to the door.
const BEND = 0.8, FRONT = HEAD.z-5.5, ARC = BEND*Math.PI/2; export const LENGTH = PLACES*APART;
export function along(s,out = 0) {
  const turn = Math.max(0,Math.min(1,(s-FRONT)/ARC))*Math.PI/2, rest = Math.max(0,s-FRONT-ARC), c = Math.cos(turn), n = Math.sin(turn);
  return { x:HEAD.x+BEND-(BEND+out)*c+rest,z:HEAD.z-Math.min(s,FRONT)-(BEND+out)*n,turn };
}
// The camera turns the corner sooner and later than the queue does.
export const outward = s => { const t = Math.max(0,Math.min(1,(s-FRONT+2.6)/(ARC+5.2))); return t*t*(3-2*t)*Math.PI/2; };
// Whether the shop stands between the camera and somebody. Its walls count from 0.4 m inside, so whoever shows half a shoulder is still there.
export function behindShop(eye,at) {
  let from = 0, to = 1; for (const [a,b,low,high] of [[eye.x,at.x,39.4,48.6],[eye.z,at.z,5.9,28.1]]) { const d = b-a; if (Math.abs(d)<1e-6) { if (a<low || a>high) return false; continue; } const [p,q] = [(low-a)/d,(high-a)/d].sort((x,y)=>x-y); from = Math.max(from,p); to = Math.min(to,q); }
  return from<to;
}
// The player's way: past somebody in a bow over the free side, and in again before them. `u` counts the places won. Whoever is passed steps back into the place that is free now.
const bow = u => Math.sin(Math.PI*(u-Math.floor(u)))**0.7;
export const spotOf = place => along(place*APART), wayAt = (u,aside = 0) => along((PLACES-u)*APART,LANE*Math.max(aside,bow(u)));
export const placeOf = (i,u) => PLACES-1-i+Math.max(0,Math.min(1,(u-i-0.3)/0.5)), standing = (i,u) => spotOf(placeOf(i,u));

// How somebody stands there in the morning, as an entry of world/places.js has it.
export const stood = name => { const { x,z,turn } = along(placeOf(LINE.indexOf(name),0)*APART); return { x,z,turn:Math.PI-turn,act:HABITS[name].act }; };
// Those whom nobody in the yard knows. They are there only until the door opens.
const seeded = n => () => (n = (n*16807)%2147483647)/2147483647;
const [M,F] = [false,true], face = (age,more) => ({ age,...more });
export const STRANGERS = [
  ['Colea',1011,M,face(24),{ hairStyle:'mullet',hair:'#dcb46e',hat:'none',jacket:'tracksuit',jacketColour:'#0f5f66',top:'tee',shirt:'#b9b19c',bottom:'track pants',trousers:'#22252a',footwear:'sneakers',shoes:'#d8d3c6' }],
  ['Baba Dunea',2029,F,face(88,{ length:-20 }),{ hair:'#b9b3ab',hat:'headscarf',hatColour:'#8a3a2e',jacket:'sheepskin vest',jacketColour:'#5a4632',top:'cable sweater',shirt:'#33343c',bottom:'skirt',trousers:'#3b4350',footwear:'boots',shoes:'#141111',height:156,build:'broad' }],
  ['Petea',3047,M,face(38),{ hair:'#281f20',beard:'stubble',hat:'beanie',hatColour:'#8a6a2e',jacket:'padded',jacketColour:'#6e1f2c',top:'sweater',shirt:'#46503a',bottom:'jeans',trousers:'#37424f',footwear:'boots',shoes:'#2a1c14' }],
  ['Sveta',4083,F,face(27),{ hair:'#8b2c1c',hairStyle:'wavy',hat:'none',jacket:'leather',jacketColour:'#1c1816',top:'turtleneck',shirt:'#b9b19c',bottom:'plaid skirt',trousers:'#7a2a22',footwear:'boots',shoes:'#141111' }],
  ['Ghena',5101,M,face(58),{ hair:'#b9b3ab',hairStyle:'short',beard:'moustache',hat:'flat cap',hatColour:'#4e4a3f',jacket:'sheepskin',jacketColour:'#7a5a3a',top:'checked shirt',shirt:'#7a3b30',bottom:'trousers',trousers:'#23262d',footwear:'shoes',shoes:'#2a1c14',height:174,build:'broad' }],
  ['Zina',6131,F,face(52),{ hair:'#a5652e',hairStyle:'bun',hat:'none',jacket:'coat',jacketColour:'#7a6a3a',top:'turtleneck',shirt:'#5a2230',bottom:'trousers',trousers:'#23262d',footwear:'shoes',shoes:'#141111' }],
  ['Nea Fedea',7173,M,face(82),{ hair:'#b9b3ab',beard:'moustache',hat:'ushanka',hatColour:'#4e4a3f',jacket:'quilted',jacketColour:'#4c5238',top:'striped shirt',shirt:'#4e5a66',bottom:'trousers',trousers:'#4a4036',footwear:'boots',shoes:'#141111',height:170 }]
].map(([name,seed,her,face,more],i)=>{ const chance = seeded(seed); chance(); chance(); const look = stranger(chance,her); return { id:`queue-${i}`,name,chapter:2,...stood(name),if:'!inside',look:{ ...look,...more,face:{ ...look.face,...face } } }; });

export function createQueue(chance = Math.random) {
  const turn = (phase,wait = 0) => { Object.assign(q,{ phase,t:0,wait }); return phase; }, calm = () => turn('calm',1.5+1.7*chance());
  const each = () => HABITS[q.who].each*(q.looks+q.seen ? 1 : 1.5)*(1-(1-HURRY)*q.u/PLACES);
  // The first warning is a slow one, to learn from. Only those who are still ahead can see it, and nobody looks twice in a row.
  const next = () => {
    const on = Math.floor(q.u), ahead = LINE.slice(on,on+NEAR).filter(name=>name!=='bag' && !FRIENDS[name]); if (on>=PLACES-NEAR+1) ahead.push(KEEPER);
    const others = ahead.filter(name=>name!==q.who), from = others.length ? others : ahead; return from[Math.min(from.length-1,Math.floor(chance()*from.length))];
  };
  const caught = how => { q.speed = q.tip = 0; q.loose = false; q.seen++; q.how = how; return turn('caught'); };
  const q = {
    u:0,speed:0,left:TIME,phase:'ready',who:null,t:0,wait:0,trick:true,over:false,looks:0,seen:0,kept:0,friend:null,how:'',
    // How far he has tipped over, -1 back to 1 forward, how fast, and whether he stands on one leg at all.
    tip:0,sway:0,loose:false,push:0,still:0,
    // How near the look is while somebody warns of it, 0 to 1, and whether one has only just been: then nobody looks for a while, and that is the time to hurry.
    get warn() { return q.phase==='tell' ? Math.min(1,q.t/(HABITS[q.who].says.length*each())) : 0; },get fresh() { return q.phase==='calm' && q.looks>0 && q.t<1.1; },
    get place() { return PLACES+1-Math.floor(q.u); },
    get word() { if (q.phase!=='tell') return ''; const { says } = HABITS[q.who]; return says[Math.min(says.length-1,Math.floor(q.t/each()))]; },
    // The curtain moves, once.
    distract() { if (!q.trick || q.over || ['ready','caught','back'].includes(q.phase)) return false; q.trick = false; turn('curtain'); return true; },
    // `go` is 1 forward, -1 back to the last place, 0 to stand; `fast` whether he hurries and `lean` where he throws his weight. Says what has just happened, if anything has.
    step(delta,go,fast = false,lean = 0) {
      if (q.over) return null;
      // The clock waits for the first step, and while somebody is being told off.
      if (q.phase==='ready') { if (go<=0) return null; turn('calm',2.6); }
      if (q.phase==='caught') { if ((q.t += delta)<CAUGHT) return null; return turn('back'); }
      if (q.phase==='back') { q.u = Math.max(q.kept,q.u-SENT*delta); if (q.u>q.kept) return null; calm(); return 'home'; }
      // Whoever hurries is heard, and somebody looks sooner.
      q.t += delta*(q.phase==='calm' && q.speed>PACE*1.2 ? 1.6 : 1); q.left -= delta; let said = null; const habit = HABITS[q.who];
      if (q.phase==='calm' && q.t>q.wait) { q.who = next(); said = turn('tell'); }
      else if (q.phase==='tell' && q.t>habit.says.length*each()) said = chance()<(habit.feint ?? 0) ? calm() : turn('look');
      else if (q.phase==='look' && q.t>habit.look) { q.looks++; said = calm(); } else if (q.phase==='curtain' && q.t>CURTAIN) said = calm();
      // Out of a hurry he stops later, and less firmly.
      if (go) q.push = q.speed; q.speed += (go*(fast && go>0 ? FAST : PACE)-q.speed)*(1-Math.exp(-(!go && q.push>PACE*1.2 ? 6 : 14)*delta)); if (Math.abs(q.speed)<0.01) q.speed = 0;
      const from = q.u; q.u = Math.min(PLACES,Math.max(Math.floor(from),from+q.speed*delta)); if (q.u===from) q.speed = 0;
      q.still = Math.abs(q.speed)>MOVES ? 0 : q.still+delta;
      if (q.phase==='look' && q.t>GRACE) { if (!q.still) return caught('moved'); if (q.t-delta<=GRACE && q.still<GRACE+0.15) said = 'close'; }
      const f = q.u%1, loose = !go && Math.abs(q.speed)<MOVES && f>ONE_LEG && f<1-ONE_LEG && q.phase!=='curtain';
      if (loose && !q.loose) { q.tip = q.push>PACE*1.2 ? 0.36 : chance()<0.5 ? -0.14 : 0.14; q.sway = 0; }
      if (loose) { q.sway += (TOPPLE*TOPPLE*q.tip+LEAN*lean-0.8*q.sway)*delta; q.tip += q.sway*delta; } else { q.tip *= Math.exp(-9*delta); q.sway = 0; } q.loose = loose;
      if (Math.abs(q.tip)>=1) { if (q.phase==='calm') q.who = next(); return caught('fell'); }
      const friend = LINE[Math.floor(q.u)-1]; if (FRIENDS[friend] && q.kept<Math.floor(q.u)) { q.kept = Math.floor(q.u); q.friend = friend; said = 'kept'; }
      if (q.u>=PLACES) { q.over = true; return 'first'; }
      if (q.left<=0) { q.left = 0; q.over = true; return 'open'; }
      return said;
    }
  };
  return q;
}
