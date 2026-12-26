// „Pin spate”: the queue before the shop in chapter 2 in numbers, and its rules. One moves up while nobody looks back, and hides in a place of the queue while somebody does. Meanwhile more people come, and stand behind him. No page or renderer here.
import { credible,stranger } from '../people.js';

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
// Those who come while it goes on, in this order, and stand behind whoever is last. They never look back, and whoever is seen has to go behind them too. Ira is the first of them if she had to stay behind him.
export const LATE = ['Tolea','Raia','Mitea','Vera'], AFTER = 'Ira', COMES = [7,19,31,43];
Object.assign(HABITS,{ [AFTER]:{ short:'Ira',act:'talk' },'Tolea':{ short:'Tolea',act:'warm' },'Raia':{ short:'Raia',act:'cross' },'Mitea':{ short:'Mitea',act:'pockets' },'Vera':{ short:'Vera',act:'watch' } });
// Places a second, sneaking and in a hurry, until the door opens, how long after a head has turned one is not seen yet, and how long everybody looks at the curtain.
// The nearer to the door, the shorter the warning: HURRY is what is left of it for the first place. Only the next few see him, or they would be out of the picture.
export const TIME = 60;
// No warning is shorter than WARNS, so whoever minds it always gets to a place. HIDES is how near to one he is hidden.
const HURRY = 0.6, WARNS = 1.1, PACE = 0.6, FAST = 1.15, GRACE = 0.25, CURTAIN = 3.5, CAUGHT = 1.9, SENT = 5, NEAR = 5, HIDES = 0.2;
const part = u => u-Math.floor(u);

// The way of the queue: `s` metres from its head, along the front (turned 0), round the corner and along the side of the shop (turned a quarter). `out` is the free side, `on` the way to the door.
const BEND = 0.8, FRONT = HEAD.z-5.5, ARC = BEND*Math.PI/2; export const LENGTH = PLACES*APART;
export function along(s,out = 0) {
  const turn = Math.max(0,Math.min(1,(s-FRONT)/ARC))*Math.PI/2, rest = Math.max(0,s-FRONT-ARC), c = Math.cos(turn), n = Math.sin(turn);
  return { x:HEAD.x+BEND-(BEND+out)*c+rest,z:HEAD.z-Math.min(s,FRONT)-(BEND+out)*n,turn };
}
// The camera turns the corner sooner and later than the queue does.
export const outward = s => { const t = Math.max(0,Math.min(1,(s-FRONT+2.6)/(ARC+5.2))); return t*t*(3-2*t)*Math.PI/2; };
// Whether the shop stands between the camera and somebody. Its walls count from 0.4 m inside, so whoever shows half a shoulder is still there. From above the roof one sees over it.
export function behindShop(eye,at) {
  if (eye.y>4) return false;
  let from = 0, to = 1; for (const [a,b,low,high] of [[eye.x,at.x,39.4,48.6],[eye.z,at.z,5.9,28.1]]) { const d = b-a; if (Math.abs(d)<1e-6) { if (a<low || a>high) return false; continue; } const [p,q] = [(low-a)/d,(high-a)/d].sort((x,y)=>x-y); from = Math.max(from,p); to = Math.min(to,q); }
  return from<to;
}
// The player's way: past somebody in a bow over the free side, and in again before them. `u` counts the places won. Whoever is passed steps back into the place that is free now.
// Those behind him count from -1 down, and `u` is below 0 for whoever has been sent back behind them.
const bow = u => Math.sin(Math.PI*part(u))**0.7;
export const spotOf = place => along(place*APART), wayAt = (u,aside = 0) => along((PLACES-u)*APART,LANE*Math.max(aside,bow(u)));
export const placeOf = (i,u) => PLACES-1-i+Math.max(0,Math.min(1,(u-i-0.3)/0.5)), standing = (i,u) => spotOf(placeOf(i,u));

// How somebody stands there in the morning, as an entry of world/places.js has it.
export const stood = name => { const { x,z,turn } = along(placeOf(LINE.indexOf(name),0)*APART); return { x,z,turn:Math.PI-turn,act:HABITS[name].act }; };
// Those whom nobody in the yard knows. They are there only until the door opens.
const seeded = n => () => (n = (n*16807)%2147483647)/2147483647;
const [M,F] = [false,true], face = (age,more) => ({ age,...more });
export const STRANGERS = [
  ['Colea',1011,M,face(24),{ hairStyle:'mullet',hair:'#dcb46e',hat:'none',jacket:'tracksuit',jacketColour:'#0f5f66',top:'tee',shirt:'#b9b19c',bottom:'track pants',trousers:'#22252a',footwear:'sneakers',shoes:'#d8d3c6' }],
  ['Baba Dunea',2029,F,face(88,{ length:-20 }),{ hair:'#b9b3ab',hat:'headscarf',hatColour:'#8a3a2e',jacket:'sheepskin vest',jacketColour:'#5a4632',top:'cable sweater',shirt:'#33343c',bottom:'skirt',trousers:'#3b4350',footwear:'boots',shoes:'#141111',height:156,build:'classic',shape:{ weight:55 } }],
  ['Petea',3047,M,face(38),{ hair:'#281f20',beard:'stubble',hat:'beanie',hatColour:'#8a6a2e',jacket:'padded',jacketColour:'#6e1f2c',top:'sweater',shirt:'#46503a',bottom:'jeans',trousers:'#37424f',footwear:'boots',shoes:'#2a1c14' }],
  ['Sveta',4083,F,face(27),{ hair:'#8b2c1c',hairStyle:'wavy',hat:'none',jacket:'leather',jacketColour:'#1c1816',top:'turtleneck',shirt:'#b9b19c',bottom:'plaid skirt',trousers:'#7a2a22',footwear:'boots',shoes:'#141111' }],
  ['Ghena',5101,M,face(58),{ hair:'#b9b3ab',hairStyle:'short',beard:'moustache',hat:'flat cap',hatColour:'#4e4a3f',jacket:'sheepskin',jacketColour:'#7a5a3a',top:'checked shirt',shirt:'#7a3b30',bottom:'trousers',trousers:'#23262d',footwear:'shoes',shoes:'#2a1c14',height:174,build:'broad',shape:{ weight:45 } }],
  ['Zina',6131,F,face(52),{ hair:'#a5652e',hairStyle:'bun',hat:'none',jacket:'coat',jacketColour:'#7a6a3a',top:'turtleneck',shirt:'#5a2230',bottom:'trousers',trousers:'#23262d',footwear:'shoes',shoes:'#141111' }],
  ['Nea Fedea',7173,M,face(82),{ hair:'#b9b3ab',beard:'moustache',hat:'ushanka',hatColour:'#4e4a3f',jacket:'quilted',jacketColour:'#4c5238',top:'striped shirt',shirt:'#4e5a66',bottom:'trousers',trousers:'#4a4036',footwear:'boots',shoes:'#141111',height:170 }]
].map(([name,seed,her,face,more],i)=>{ const chance = seeded(seed); chance(); chance(); const look = stranger(chance,her); return { id:`queue-${i}`,name,chapter:2,...stood(name),if:'!inside',look:credible({ ...look,...more,face:{ ...look.face,...face } }) }; });
const come = ([name,seed,her,face,more],i) => { const chance = seeded(seed); chance(); chance(); const look = stranger(chance,her); return { id:`queue-late-${i}`,name,chapter:2,...along(PLACES+14+i),turn:Math.PI/2,act:HABITS[name].act,if:'eight&!inside',look:credible({ ...look,...more,face:{ ...look.face,...face } }) }; };
export const COMERS = [
  ['Tolea',8117,M,face(45),{ hair:'#4a3a2c',beard:'moustache',hat:'beanie',hatColour:'#2c3a4a',jacket:'padded',jacketColour:'#2f4a3a',top:'sweater',shirt:'#5a5248',bottom:'trousers',trousers:'#2a2c30',footwear:'boots',shoes:'#141111' }],
  ['Raia',9103,F,face(61),{ hair:'#8d8478',hat:'headscarf',hatColour:'#3c5a7a',jacket:'coat',jacketColour:'#4a2f3c',top:'turtleneck',shirt:'#33343c',bottom:'skirt',trousers:'#2b2a33',footwear:'boots',shoes:'#141111',height:160,build:'classic',shape:{ weight:65 } }],
  ['Mitea',10007,M,face(19),{ hair:'#6b4a2c',hairStyle:'short',hat:'none',jacket:'tracksuit',jacketColour:'#7a1f2a',top:'tee',shirt:'#b9b19c',bottom:'track pants',trousers:'#22252a',footwear:'sneakers',shoes:'#d8d3c6' }],
  ['Vera',11003,F,face(35),{ hair:'#c9a45e',hairStyle:'wavy',hat:'none',jacket:'coat',jacketColour:'#6a4a2a',top:'sweater',shirt:'#2f4a5a',bottom:'trousers',trousers:'#23262d',footwear:'boots',shoes:'#141111' }]
].map(come);

// `late` are those who will come, and `here` how many of them stand behind him from the start.
export function createQueue(chance = Math.random,late = LATE,here = 0) {
  const turn = (phase,wait = 0) => { Object.assign(q,{ phase,t:0,wait }); return phase; }, calm = () => turn('calm',1.5+1.7*chance());
  const each = () => { const { each,says } = HABITS[q.who]; return Math.max(WARNS/says.length,each*(q.looks+q.seen ? 1 : 1.5)*(1-(1-HURRY)*Math.max(0,q.u)/PLACES)); };
  // The first warning is a slow one, to learn from. Only those who are still ahead can see it, and nobody looks twice in a row.
  const next = () => {
    const on = Math.floor(q.u), ahead = LINE.slice(Math.max(0,on),Math.max(1,on+NEAR)).filter(name=>name!=='bag' && !FRIENDS[name]); if (on>=PLACES-NEAR+1) ahead.push(KEEPER);
    const others = ahead.filter(name=>name!==q.who), from = others.length ? others : ahead; return from[Math.min(from.length-1,Math.floor(chance()*from.length))];
  };
  const caught = () => { q.speed = 0; q.seen++; return turn('caught'); };
  const q = {
    u:0,speed:0,left:TIME,phase:'ready',who:null,t:0,wait:0,trick:true,over:false,looks:0,seen:0,kept:0,friend:null,late,behind:here,
    // For how long he has been hidden: he stands in a place of the queue, between two of them, and not beside somebody.
    hid:0,get hidden() { const f = part(q.u); return f<HIDES || f>1-HIDES; },
    // How near the look is while somebody warns of it, 0 to 1, and whether one has only just been: then nobody looks for a while, and that is the time to hurry.
    get warn() { return q.phase==='tell' ? Math.min(1,q.t/(HABITS[q.who].says.length*each())) : 0; },get fresh() { return q.phase==='calm' && q.looks>0 && q.t<1.1; },
    get place() { return PLACES+1-Math.floor(q.u); },
    get word() { if (q.phase!=='tell') return ''; const { says } = HABITS[q.who]; return says[Math.min(says.length-1,Math.floor(q.t/each()))]; },
    // The curtain moves, once.
    distract() { if (!q.trick || q.over || ['ready','caught','back'].includes(q.phase)) return false; q.trick = false; turn('curtain'); return true; },
    // `go` is 1 forward, -1 back to the last place, 0 to stand, and `fast` whether he hurries. Says what has just happened, if anything has.
    step(delta,go,fast = false) {
      if (q.over) return null;
      // The clock waits for the first step, and while somebody is being told off.
      if (q.phase==='ready') { if (go<=0) return null; turn('calm',2.6); }
      if (q.phase==='caught') { if ((q.t += delta)<CAUGHT) return null; return turn('back'); }
      if (q.phase==='back') { const to = q.kept || 0-q.behind; q.u = Math.max(to,q.u-SENT*delta); if (q.u>to) return null; q.hid = 1; calm(); return 'home'; }
      // Whoever hurries is heard, and somebody looks sooner.
      q.t += delta*(q.phase==='calm' && q.speed>PACE*1.2 ? 1.6 : 1); q.left -= delta; let said = null; const habit = HABITS[q.who], was = q.hidden;
      if (q.behind<late.length && TIME-q.left>=COMES[q.behind-here]) { q.behind++; said = 'came'; }
      if (q.phase==='calm' && q.t>q.wait) { q.who = next(); said = turn('tell'); }
      else if (q.phase==='tell' && q.t>habit.says.length*each()) said = chance()<(habit.feint ?? 0) ? calm() : turn('look');
      else if (q.phase==='look' && q.t>habit.look) { q.looks++; said = calm(); } else if (q.phase==='curtain' && q.t>CURTAIN) said = calm();
      // Whoever lets go in a place slips all the way into it.
      const from = q.u, near = Math.round(from); q.speed += ((go || (q.hidden ? Math.sign(near-from) : 0))*(fast && go>0 ? FAST : PACE)-q.speed)*(1-Math.exp(-14*delta)); if (Math.abs(q.speed)<0.01) q.speed = 0;
      q.u = Math.min(PLACES,Math.max(Math.floor(from),from+q.speed*delta)); if (!go && was && (from-near)*(q.u-near)<=0) q.u = near; if (q.u===from) q.speed = 0;
      q.hid = q.hidden ? q.hid+delta : 0; if (q.hidden && !was) said ??= 'hid';
      if (q.phase==='look' && q.t>GRACE) { if (!q.hidden) return caught(); if (q.t-delta<=GRACE && q.hid<GRACE+0.3) said = 'close'; }
      const friend = LINE[Math.floor(q.u)-1]; if (FRIENDS[friend] && q.kept<Math.floor(q.u)) { q.kept = Math.floor(q.u); q.friend = friend; said = 'kept'; }
      if (q.u>=PLACES) { q.over = true; return 'first'; }
      if (q.left<=0) { q.left = 0; q.over = true; return 'open'; }
      return said;
    }
  };
  return q;
}
