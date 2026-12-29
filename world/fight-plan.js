// The rules of a fight in the basement (../subsol-page.js), without a picture: who may do what when, what lands, and what it does. Positions in metres on the floor, `yaw` as in three.js, so that somebody looks along (-sin yaw, -cos yaw).
export const RING = 2.35, NEAR = 0.86, COUNT = 0.85;
// `wind` until the fist sets off, `hit` on its way, `back` until the guard is up again, in seconds.
export const MOVES = {
  jab:{ hand:'left',wind:0.1,hit:0.09,back:0.16,reach:1.22,hurts:5,costs:0.08,push:0.1 },
  cross:{ hand:'right',wind:0.14,hit:0.1,back:0.24,reach:1.26,hurts:8,costs:0.13,push:0.18 },
  hook:{ hand:'right',wind:0.4,hit:0.13,back:0.42,reach:1.2,hurts:18,costs:0.28,push:0.42,heavy:true },
  fake:{ hand:'right',wind:0.34,hit:0.01,back:0.12,reach:0,hurts:0,costs:0.02,push:0 }
};
const soft = t => t*t*(3-2*t);
// Which step of a recorded punch (../character/recorded-box.js) belongs to a moment of a punch here. Whoever winds up longer than the boxer in the recording does it more slowly.
export function stepOf({ go,hit,steps },{ t,wind,move }) {
  if (t<wind) return 1+(go-1)*soft(t/wind); if (t<wind+move.hit) return go+(hit-go)*(t-wind)/move.hit;
  return Math.min(steps-2,hit+(steps-2-hit)*(t-wind-move.hit)/(1.25*move.back));
}
export const DODGE = { long:0.42,from:0.03,to:0.32,cool:0.16 }, PARRY = 0.18;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v)), wrap = a => Math.atan2(Math.sin(a),Math.cos(a));

// `reads`: after how many heavy ones out of nowhere he waits for the next. Vadic never learns.
export const FOES = [
  { id:'vadic',name:'Vadic „Taison”',swings:true,odds:2,hp:95,power:1.05,pace:1.55,tell:0.5,rest:[0.9,1.9],guard:0.25,punish:0.6,answers:['hook'],ups:1,breath:0.7,likes:[['hook'],['jab','jab'],['jab','hook'],['hook','hook']],
    hint:'Dă larg și obosește repede. Ferește-te, și dă cînd gîfîie.',lines:{ start:'Eu îs Taison! Tăt raionu’ știe!',miss:['Asta o fost de probă!','Stai pe loc, măi!'],hit:['Vot! Vot așa!'],hurt:['Nu m-o durut!','Aista nu se pune!'],down:'Stai! Mi s-o dezlegat șiretu’!',lost:'Și Taison o pierdut o dată…',won:'Ce v-am zis? Taison!' } },
  { id:'vitalik',name:'Vitalik',odds:2,hp:120,power:1.2,pace:1.7,tell:0.4,rest:[0.4,1.1],guard:0.4,punish:0.8,answers:['cross','jab'],ups:1,breath:1,reads:3,likes:[['fake','jab','cross'],['jab','cross'],['fake','hook'],['jab','fake','cross'],['cross']],
    hint:'Te sperie cu mîna goală. Nu te grăbi să te ferești.',lines:{ start:'Hai repede, că luni plec la Moscova.',miss:['Fugi bine, măi!'],hit:['La stroikă tot așa se bate!'],hurt:['Oi!','Bine ai dat!'],fake:['Îhî! Te-ai speriat!','Hop!'],down:'Un minut. Mă odihnesc oleacă.',lost:'Amu chiar că plec.',won:'Luni! Luni plec, gata!' } },
  { id:'sandu',name:'Sandu',odds:3,hp:130,power:1.35,pace:1.35,tell:0.42,rest:[0.6,1.3],guard:0.92,punish:0.7,answers:['jab','cross'],shell:true,ups:1,breath:1.25,reads:2,likes:[['cross'],['jab','cross'],['jab','jab','cross'],['hook']],
    hint:'Stă închis ca un garaj. Dă greu, ori prinde-l cînd dă el.',lines:{ start:'Eu nu mă grăbesc. Eu aștept.',miss:['Îi strîmb.'],hit:['Strîns bine.'],hurt:['Iaca o scăpat.'],block:['Închis!','Îi lacăt.'],down:'Îmi trebuie cheia de treisprezece…',lost:'Gata. S-o deschis.',won:'Vezi? Trebuie răbdare.' } },
  { id:'jora',name:'Jora „Dulapu’”',swings:true,odds:4,hp:170,power:1.6,pace:1,tell:0.62,rest:[0.9,1.8],guard:0.25,punish:0.65,answers:['hook'],armour:true,ups:1,breath:1.2,reads:2,likes:[['hook'],['cross','hook'],['cross'],['hook','cross']],
    hint:'Cînd dă el, nu-l oprești. Te ferești, și dai după aceea.',lines:{ start:'Mă scuzi din timp.',miss:['Bine că n-am nimerit.'],hit:['Scuză!','Nu te-o durut?','Vai. Scuză.'],hurt:['Îi normal.','Nu-i nimic.'],down:'Cald îi aicea jos.',lost:'Mulțumesc. Amu poate dorm.',won:'Să-ți aduc niște apă?' } }
];
export const TRAIN = [
  { id:'breath',name:'Fugi dimineața pe stadion',does:'Obosești mai greu.' },{ id:'fists',name:'Bați covoarele Valentinei',does:'Dai mai tare.' },
  { id:'chin',name:'Mănînci la tanti Liuba',does:'Ții mai mult.' },{ id:'feet',name:'Sari coarda cu copiii',does:'Te miști mai repede.' }
];

const body = (x,z,extra) => ({ x,z,yaw:0,hp:100,most:100,power:1,pace:1.75,stamina:1,breath:1,does:'free',t:0,guard:false,guarded:9,open:0,counter:0,combo:0,since:9,chain:0,spent:0,taken:0,downs:0,ups:2,rise:0,count:0,cool:0,...extra });
export function createFight(foe,{ trained = [],random = Math.random } = {}) {
  const has = id => trained.filter(t=>t===id).length;
  const you = body(0,0.95,{ hp:100+20*has('chin'),most:100+20*has('chin'),power:1+0.15*has('fists'),pace:1.75+0.16*has('feet'),stamina:1+0.3*has('breath'),ups:2 });
  const him = body(0,-0.95,{ hp:foe.hp,most:foe.hp,power:foe.power,pace:foe.pace,stamina:foe.breath,ups:foe.ups,armour:foe.armour,swings:foe.swings,yaw:Math.PI });
  const events = [], tell = (kind,who,more) => events.push({ kind,who:who===you ? 'you' : 'him',...more });
  const fight = { you,him,foe,events,t:0,over:null,step,punch,dodge,press };
  const mind = { rest:1.6,list:[],seen:null,swing:null,angry:false,shut:0,round:1,turn:0,known:0 };
  const other = who => who===you ? him : you, gap = () => Math.hypot(you.x-him.x,you.z-him.z);
  const busy = who => who.does!=='free', begin = (who,does,extra) => Object.assign(who,{ does,t:0,landed:false,...extra });

  // Another punch may follow before the last one is all the way back: that is what makes a combination.
  function punch(who,kind,wind) {
    const after = who.does==='punch' && who.t>who.wind+who.move.hit && who.landed; if (who.spent>0 || !(who.does==='free' || after)) return false;
    const name = kind==='quick' ? after && who.name==='jab' ? 'cross' : 'jab' : kind, move = MOVES[name]; if (who.breath<=0.02) return false;
    who.chain = after ? who.chain+1 : 0; who.breath = Math.max(0,who.breath-move.costs/who.stamina); who.guard = false;
    // A heavy one out of nowhere is remembered. One after a quick one, into an opening or as an answer is not, and any quick one makes him forget.
    if (who===you) mind.known = !move.heavy ? 0 : who.counter>0 || him.open>0 || him.spent>0 || him.does==='hurt' ? mind.known : mind.known+1;
    // After two that landed the heavy one comes sooner.
    begin(who,'punch',{ name,move,wind:wind ?? (name==='hook' && after && who.combo>=2 ? 0.24 : move.wind) }); tell('wind',who,{ name,heavy:!!move.heavy }); return true;
  }
  function dodge(who,x,z) {
    const cancels = who.does==='punch' && who.t<who.wind*0.6; if (who.spent>0 || who.cool>0 || busy(who) && !cancels || who.breath<0.06) return false; if (!x && !z) z = -1;
    who.breath = Math.max(0,who.breath-0.09/who.stamina); who.guard = false; begin(who,'dodge',{ dx:x,dz:z }); tell('dodge',who); return true;
  }
  function stagger(who,secs,much,side = 0) { if (who.does==='down') return; begin(who,'hurt',{ long:secs,much,side }); who.guard = false; }
  function land(who) {
    const to = other(who), { move } = who, d = gap(); who.landed = true; if (!move.hurts || to.does==='down') return;
    if (to.does==='dodge' && to.t>=DODGE.from && to.t<=DODGE.to && d<move.reach+0.5) { to.counter = 1.1; who.open = 0.75; who.t -= move.heavy ? 0.28 : 0.1; to.breath = Math.min(1,to.breath+0.08); return tell('slipped',to,{ heavy:!!move.heavy }); }
    if (d>move.reach) { who.open = move.heavy ? 0.7 : 0.25; if (move.heavy) who.t -= 0.2; return tell('miss',who,{ heavy:!!move.heavy }); }
    if (to.guard && to.does==='free') {
      if (to.guarded<PARRY) { stagger(who,0.8,0.7); who.open = 0.9; to.counter = 1.1; to.breath = Math.min(1,to.breath+0.12); return tell('parry',to); }
      to.breath = Math.max(0,to.breath-(move.heavy ? 0.36 : 0.07)/to.stamina); to.hp = Math.max(1,to.hp-move.hurts*who.power*(move.heavy ? 0.3 : 0.1)); shove(who,to,move.push*0.7);
      if (move.heavy || to.breath<=0) { stagger(to,to.breath<=0 ? 1 : 0.4,0.6); to.open = to.breath<=0 ? 1 : 0.4; return tell('broken',to,{ heavy:true }); } return tell('block',to,{ heavy:false });
    }
    const caught = to.open>0 || to.does==='hurt' || to.spent>0, back = who.counter>0, hurts = move.hurts*who.power*(caught ? 1.3 : 1)*(back ? 1.6 : 1)*(who.breath<0.12 ? 0.65 : 1);
    who.combo = who.since<1.2 ? who.combo+1 : 1; who.since = 0; who.counter = 0; to.combo = 0; to.hp -= hurts; shove(who,to,move.push);
    // Whoever is as big as a wardrobe finishes what he has begun, unless a heavy counter finds him.
    // Somebody who already swings is stopped only by a heavy one or by a counter, and three quick ones in a row, or two heavy ones he was not caught out for, wake anybody up.
    to.taken += move.heavy ? 2 : 1; const strong = move.heavy || back, set = to.does==='punch' && !strong && !caught, awake = to===him && to.taken>=3 && !back && !(to.spent>0) && !(to.open>0);
    if (awake) { to.taken = 0; to.open = 0; begin(to,'free'); mind.shut = 0; mind.rest = 0; mind.list = [...foe.answers]; mind.angry = true; shove(to,who,0.22); }
    else if (!set && !(to.armour && to.does==='punch' && !(back && move.heavy))) stagger(to,move.heavy || back ? 0.55 : 0.24,move.heavy || back ? 1 : 0.45,move.hand==='left' ? 1 : -1);
    tell('hit',who,{ hurts,heavy:!!move.heavy || back,back,combo:who.combo,hand:move.hand });
    if (to.hp<=0) { to.hp = 0; to.downs++; begin(to,'down',{ rise:0,count:0,side:move.hand==='left' ? 1 : -1 }); begin(who,'free'); tell('down',to); }
  }
  function shove(who,to,by) { const d = gap() || 1; to.x += (to.x-who.x)/d*by; to.z += (to.z-who.z)/d*by; }
  // Whoever lies there gets up by himself, or by a key that is pressed again and again.
  function press() { if (you.does==='down') { you.rise += 1/(8+5*(you.downs-1)); return true; } return false; }
  function lie(who,delta) {
    const was = Math.floor(who.count); who.count += delta/COUNT; if (Math.floor(who.count)>was && who.count<=10.99) tell('count',who,{ n:Math.floor(who.count) });
    if (who===you) who.rise = Math.max(0,who.rise-0.1*delta); else if (who.downs<=who.ups && who.count>4+2*who.downs) who.rise = 1;
    if (who.rise>=1 && who.downs<=who.ups && who.count<10) { who.hp = who.most*(who.downs===1 ? 0.5 : 0.32); who.breath = 0.8; begin(who,'rising'); tell('up',who); }
    else if (who.count>=10.2 || who.downs>who.ups && who.count>=10) { fight.over = who===you ? 'lost' : 'won'; tell('over',who); }
  }
  // `want` is where somebody would go: `x` to the right and `z` ahead, as seen from him, and whether his guard is up.
  function live(who,want,delta) {
    const to = other(who), face = Math.atan2(who.x-to.x,who.z-to.z); who.t += delta; who.since += delta; for (const key of ['open','counter','spent','cool']) who[key] = Math.max(0,who[key]-delta);
    if (who.does==='down') return lie(who,delta);
    const turn = wrap(face-who.yaw), fast = who.does==='free' ? 9 : who.does==='punch' && who.t<who.wind ? 5 : 1.5; who.yaw = wrap(who.yaw+turn*Math.min(1,fast*delta));
    const up = !!want.guard && who.does==='free' && who.spent<=0; who.guarded = up ? who.guard ? who.guarded+delta : 0 : 9; who.guard = up;
    who.breath = clamp(who.breath+delta*(who.spent>0 ? 0.3 : up ? 0.07 : who.does==='free' ? 0.24 : 0.05)*who.stamina,0,1);
    if (who.breath<=0.02 && !who.spent && who.does==='free') { who.spent = 1.5; tell('spent',who); }
    let x = 0, z = 0, pace = 0;
    if (who.does==='free') { const len = Math.hypot(want.x,want.z); if (len>0.01) { x = want.x/Math.max(1,len); z = want.z/Math.max(1,len); pace = who.pace*(up ? 0.55 : who.spent>0 ? 0.45 : 1)*(z<0 ? 0.85 : 1); } }
    else if (who.does==='punch') {
      if (who.t<who.wind+who.move.hit && gap()>NEAR+0.08) { z = 1; pace = who.t<who.wind ? 0.5 : 2.6; } if (!who.landed && who.t>=who.wind+who.move.hit*0.6) land(who);
      if (who.does==='punch' && who.t>=who.wind+who.move.hit+who.move.back) { if (who.name==='fake') tell('fake',who); begin(who,'free'); }
    }
    else if (who.does==='dodge') { x = who.dx; z = who.dz; pace = 3.1*Math.max(0,1-who.t/DODGE.long)*(who.pace/1.75); if (who.t>=DODGE.long) { begin(who,'free'); who.cool = DODGE.cool; } }
    else if (who.does==='hurt') { if (who.t>=who.long) begin(who,'free'); }
    else if (who.does==='rising' && who.t>=1.1) { begin(who,'free'); who.cool = 0; to.does==='free' && (mind.rest = 1.2); }
    const s = Math.sin(who.yaw), c = Math.cos(who.yaw); who.vx = x*pace; who.vz = z*pace; who.x += (x*c-z*s)*pace*delta; who.z += (-x*s-z*c)*pace*delta;
  }
  // What the other one has in mind. He sees a punch only after a moment, so the quick ones often get through.
  function think(delta) {
    const { rest,likes } = foe, d = gap(), want = { x:0,z:0,guard:false }; mind.rest -= delta; mind.shut -= delta; mind.turn -= delta; if (him.does!=='hurt' && you.since>1.1) him.taken = 0;
    if (mind.turn<=0) { mind.turn = 1+2*random(); mind.round = random()<0.5 ? -1 : 1; }
    if (you.does==='punch' && mind.seen!==you.move+you.chain && you.t>0.1) { mind.seen = you.move+you.chain; if (random()<foe.guard*(you.t<0.2 && !foe.shell ? 0.8 : 1)) mind.shut = 0.5; } if (you.does!=='punch') mind.seen = null;
    // Whoever is out of breath gets company.
    if (you.spent>0.6 && !mind.list.length) mind.rest = Math.min(mind.rest,0.15);
    if (you.does==='down' || you.does==='rising') { want.z = d<1.9 ? -0.8 : 0; mind.list = []; return want; }
    const ready = him.does==='free' && him.spent<=0;
    // Whoever only ever swings big is expected: he slips it at the last moment, and answers.
    if (you.does==='punch' && you.move.heavy && foe.reads && mind.known>foe.reads && you.t>you.wind-0.12 && !you.landed && d<1.8 && dodge(him,mind.round,0)) { mind.known = foe.reads; mind.list = [...foe.answers]; mind.angry = true; }
    // A big swing right in front of him: a quick one is there first, or he is no longer there.
    if (you.does==='punch' && you.move.heavy && you.wind>0.3 && mind.swing!==you.wind+fight.t-you.t && you.t>0.12) { mind.swing = you.wind+fight.t-you.t; if (ready && random()<foe.punish) { if (random()<0.6) { mind.list = []; punch(him,'jab',0.1); } else dodge(him,0,-1); } }
    if (mind.list.length) {
      const next = mind.list[0], reach = (MOVES[next].reach || 1.2)-0.02, after = him.does==='punch' && him.landed && him.t>him.wind+him.move.hit+0.03;
      if (ready && d>reach) { want.z = 1; if ((mind.late = (mind.late ?? 0)+delta)>2.2) { mind.list = []; mind.late = 0; mind.rest = 0.4; } }
      else if (ready || after) { const first = !after, quick = mind.angry, wind = Math.max(MOVES[next].wind,quick ? foe.tell*0.62 : first ? foe.tell*(MOVES[next].heavy ? 1.15 : 0.85) : foe.tell*0.6); if (punch(him,next,wind)) { mind.list.shift(); mind.late = 0; mind.angry = false; if (!mind.list.length) mind.rest = rest[0]+(rest[1]-rest[0])*random(); } }
    } else {
      if (mind.rest<=0 && ready) mind.list = [...likes[Math.floor(random()*likes.length)]];
      const keep = him.breath<0.3 ? 1.9 : 1.45; want.z = d>keep+0.1 ? 0.8 : d<keep-0.15 ? -0.7 : 0; want.x = 0.45*mind.round; want.guard = mind.shut>0 || !!foe.shell && d<1.75;
    }
    return want;
  }
  // Nobody stands in anybody, nor leaves the carpets. Whoever is at the edge cannot give way, so the other one has to, a little more each time.
  function apart() {
    for (let n=0;n<4;n++) {
      const d = gap() || 0.01; if (d<NEAR && you.does!=='down' && him.does!=='down') { const by = (NEAR-d)/2/d, dx = (you.x-him.x)*by, dz = (you.z-him.z)*by; you.x += dx; you.z += dz; him.x -= dx; him.z -= dz; }
      for (const who of [you,him]) { const r = Math.hypot(who.x,who.z); if (r>RING) { who.x *= RING/r; who.z *= RING/r; } }
    }
  }
  function step(delta,want) {
    if (fight.over) return; fight.t += delta; live(you,want,delta); if (!fight.over) live(him,think(delta),delta); apart();
  }
  return fight;
}
