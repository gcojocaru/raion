// The long carpet at the bazaar: two have bought it, and F at the end of the counter puts it on the player's shoulder, to the gate. It is longer than he is, so its back end comes round late and into whatever is there (world/carry-plan.js), and every thing it hits is a leu less.
// The two walk behind and quarrel about the colour. If he runs off, they have nobody to quarrel in front of and fall silent, and then they do not want it any more: it goes all the way back.
import { TALKS } from './world/bazaar-talk.js';
import { CUSTOMERS } from './world/bazaar-plan.js';
import { CARRIED, carried } from './world/stall-goods.js';
import { BACK, BEHIND, COLD, CROSS, CROSSES, DOOR, GOAL, HURRY, LEANS, OUT, PACE, ROLL, SEES, STEPS, STOP, THEIRS, TURN, bounce, follow, meets, pointsOf, quarrel, swing, trace, wage } from './world/carry-plan.js';
import { lean, leaning } from './world/carpets.js';
import { BODY, WALK, aside, headFor, steer, stepWalker, turnTo } from './walk.js';
import { el } from './tools/dom.js';

const ID = 'bazaar-carpets', HER = 'bazaar-wife', HIM = 'bazaar-husband', LAST = '4', LINES = TALKS.carpets, LIFT = 1.3, NEAR = 1, DOES = { does:'ia covoru’ pe umăr, pînă la poartă' }, glide = t => t*t*(3-2*t), key = textContent => el('kbd',{ textContent });
// What is on the counters, when it is shouted.
const THINGS = { socks:'Ciorapii',jeans:'Blugii',toys:'Jucăriile',leather:'Scurtele',packets:'Țigările',apples:'Merele',potatoes:'Cartofii',cabbage:'Varza',jars:'Borcanele',sausages:'Crenvurștii',kitchen:'Ceainicele',boxes:'Cutiile',cassettes:'Casetele',sneakers:'Adidașii',galoshes:'Galoșii',tracksuits:'Costumele',batteries:'Bateriile',money:'Valuta',carpets:'Covoarele',oilcloth:'Cleionca' };

export function createCarry(game,root) {
  const { walker,story,sound,hero,calm } = game; let run = null, share = 0, shown = '', did = false; const tried = new WeakSet(), sees = { yaw:0 };
  const who = id => { const one = game.people?.all.get(id); return one?.here && one.at ? one : null; }, part = to => { run.part = to; run.t = 0; }, wares = () => game.place.kiosks?.find(k=>k.goods==='carpets')?.wares;
  const ready = () => !run && !story.has(CARRIED) && !tried.has(game.place) && story.heard(ID,LAST) && !!wares()?.load && [ID,HER,HIM].every(id=>who(id) && !who(id).runs);
  const says = (one,line) => { if (story.heard(one.person.id,line.id)) return !game.remark; if (!game.remark) game.once(one,line); return false; };
  const release = one => { if (!one) return; one.runs = undefined; one.act = undefined; if (one.at) delete one.at.leg; };

  function start() {
    if (!ready()) return; const load = wares().load; run = { place:game.place,load,part:'',t:0,roll:{ yaw:Math.PI,spin:0 },hits:[],row:1,trail:[],back:false,her:who(HER),him:who(HIM),others:[],turn:0,next:0.4 }; did = true; part('come'); game.held.clear(); delete walker.leg; tried.add(game.place);
    for (const [one,k] of [[run.her,'her'],[run.him,'him']]) one.runs = delta => couple(one,k,delta);
    // Those on the street, and what they do when he comes.
    for (const { id,x,z,turn } of CUSTOMERS) { const one = who(id), to = STEPS[id] ?? CROSS[id]; if (!one || one.runs || !to) continue; const o = { one,to,from:to.from,home:{ x,z,turn },went:false,over:false }; run.others.push(o); one.runs = delta => shopper(o,delta); }
  }
  // Everything as it was before, at once.
  function stop() {
    if (!run) return; const { her,him,others,load } = run; for (const { one } of others) release(one); for (const [one,k] of [[her,'her'],[him,'him']]) { release(one); if (!story.has(CARRIED)) one.at = { x:one.person.x,z:one.person.z,heading:one.person.turn,speed:0,height:0,stop:0,wait:0 }; else Object.assign(one.at,STOP[k]); }
    if (!story.has(CARRIED)) lean(load); else load.visible = false; if (run.part!=='ends' && !story.has(CARRIED)) tried.delete(run.place); run = null; delete walker.leg; share = 0; card();
  }

  const around = one => [...game.solids.filter(s=>s!==one.solid),{ x:walker.x,z:walker.z,r:BODY }];
  // The two whose it is: they stand there and argue, follow him, wait at the gate, and go to the stop.
  function couple(one,k,delta) {
    const { at } = one, go = (goal,pace) => {
      const solids = around(one), far = Math.hypot(goal.x-at.x,goal.z-at.z), off = far>1 ? aside(solids,at,goal,0.3) : 0, to = Math.atan2(at.x-goal.x,at.z-goal.z)+off; at.leg = 0; return headFor(at,delta,[off ? { x:at.x-2*Math.sin(to),z:at.z-2*Math.cos(to),turn:to } : goal],{ pace,solids,yard:game.edges }) && !off;
    };
    if (run.gone) { if (go(STOP[k],WALK)) at.speed = 0; return; } if (run.back) { go({ ...STOP[k] },WALK); one.act = 'cross'; return; }
    if (['come','lift'].includes(run.part)) { at.speed = 0; at.heading = turnTo(at.heading,one.person.turn,3*delta); return; }
    if (run.part==='hands' && Math.hypot(at.x-walker.x,at.z-walker.z)<(k==='him' ? 1.5 : 2.4)) { at.speed = 0; at.heading = turnTo(at.heading,Math.atan2(at.x-walker.x,at.z-walker.z),4*delta); return; }
    const goal = run.part==='hands' ? { x:walker.x,z:walker.z } : follow(run.trail,BEHIND[k],walker), far = Math.hypot(goal.x-at.x,goal.z-at.z); if (far<0.35) { at.speed *= Math.max(0,1-6*delta); at.heading = turnTo(at.heading,Math.atan2(at.x-walker.x,at.z-walker.z),3*delta); } else go({ ...goal,turn:walker.heading },Math.min(THEIRS,PACE*0.8+far));
  }
  // Whoever buys something steps back from the counter when he is near, and those who walk about cross the street before him.
  function shopper(o,delta) {
    const { one,to,from,home } = o, { at } = one, far = Math.hypot(walker.x-(from ?? home).x,walker.z-(from ?? home).z), walks = ['carry','hands'].includes(run?.part); at.leg = 0; if (o.hurt>0) { o.hurt -= delta; at.speed = 0; one.act = 'scratch'; return; } one.act = undefined;
    if (walks && !o.went && far<(from ? CROSSES : SEES)) o.went = true; if (o.went && !from && walker.x<home.x-5 || !walks && o.went) o.over = true;
    headFor(at,delta,[o.over && !from ? home : o.went ? to : from ?? home],{ pace:o.went ? from ? 0.9 : 1.1 : 1.6,solids:around(one).filter(s=>s.x!==walker.x || s.z!==walker.z || !o.went),yard:game.edges });
  }
  // What one hears of them: he says something, she says something else, never both. The colder it gets, the longer nobody answers.
  function argue(delta) {
    const { her,him,row } = run, cold = row<COLD; if (cold || run.gone) { her.act = him.act = run.gone && !run.back ? undefined : 'cross'; if (run.gone && !run.back) him.act = { does:'load',at:0 }; return; }
    if ((run.next -= delta)>0) return; run.turn = 1-run.turn; const one = run.turn ? her : him, other = run.turn ? him : her; run.next = 1.1+0.9*Math.random()+3*(1-row); one.act = Math.random()<0.4 ? 'point' : run.turn ? 'scold' : 'talk'; other.act = Math.random()<0.5 ? 'hips' : 'stand';
    if (!game.remark) sound.mutter([one.at.x,1.55,one.at.z],!!run.turn,0.45+0.55*row);
  }

  // Something was hit: once each, and it costs a leu until they have it.
  function hit({ id,who:body,goods }) {
    run.hits.push(id); run.jolt = 1; const o = run.others.find(o=>o.one.person.id===id), one = o?.one ?? (body && who(id)); sound.tap(); if (goods) sound.click?.(true);
    if (o) o.hurt = 2.4; else if (one) { one.act = 'scratch'; run.rubs = { one,t:2.4 }; } game.cheer(`${goods ? THINGS[goods] ?? 'Marfa' : 'Căciula omului'}!${run.back || wage(run.hits.length)===wage(run.hits.length-1) ? '' : ' −1 leu'}`,true);
  }
  // On his shoulder, or on somebody else's: a little lower behind, and up and down with the steps.
  function place(load,{ x,z },heading,yaw,high,phase = 0,k = 1) {
    const sx = x+ROLL.side*Math.cos(heading), sz = z-ROLL.side*Math.sin(heading), y = high+0.012*Math.cos(4*Math.PI*phase); if (k>=1) { load.position.set(sx,y,sz); load.rotation.set(0.055,yaw,0,'YXZ'); return; }
    const t = glide(k), [a,b,c] = leaning.at; load.rotation.set(0.055,yaw,0,'YXZ'); const q = load.quaternion.clone(); load.quaternion.copy(leaning.turn).slerp(q,t); load.position.set(a+(sx-a)*t,b+(y-b)*t+0.25*Math.sin(Math.PI*t),c+(sz-c)*t);
  }
  const high = () => hero.root.position.y+ROLL.high*hero.value.height/176;

  function card() {
    const now = run?.part==='carry' ? [run.back,wage(run.hits.length)].join() : ''; if (now===shown) return; shown = now; root.hidden = !now; if (!now) return; root.classList.remove('dear','had','low'); root.classList.add('aside');
    root.replaceChildren(el('h3',{ textContent:run.back ? 'Înapoi la tarabă' : 'Pînă la poartă' }),...(run.back ? [] : [el('strong',{ textContent:`${wage(run.hits.length)} ${wage(run.hits.length)===1 ? 'leu' : 'lei'}` })]),el('footer',{},key('W'),'mergi',key('A'),key('D'),'cotești',key('Shift'),'grăbești',key('Esc'),'îl pui jos'));
  }

  return {
    // `on` is until he has his hands free again, `carries` while it is on his shoulder, and `did` whether he ever took it.
    get on() { return !!run && !run.free; },get carries() { return run?.part==='carry'; },get did() { return did; },get state() { return run; },start,stop,
    get called() { return !did && !game.talking && Math.hypot(walker.x-DOOR.x,walker.z-DOOR.z)<3.5 && ready(); },
    offer:{ where:['quarter'],find:()=>Math.hypot(walker.x-LEANS.x,walker.z-(LEANS.z+DOOR.z)/2)<NEAR && ready() && DOES,act:start },
    key(e) { if (!run || run.free || e.key!=='Escape') return false; stop(); return true; },
    // How he holds it, with the front swung out to one side or the other.
    get act() { if (!run) return null; const off = Math.atan2(Math.sin(run.roll.yaw-walker.heading),Math.cos(run.roll.yaw-walker.heading)); return ['out','carry','hands'].includes(run.part) && !run.given ? { does:'load',at:off } : run.part==='lift' && run.t>0.35 ? { does:'load',at:0 } : null; },
    // He turns with it on the spot and walks where he looks: no step to the side, and none back.
    way(delta,held) {
      if (!run || run.free) return false; walker.slide = undefined;
      if (run.part==='carry') { const [x,y] = steer(held), fast = held.has('Shift') && y>0; walker.heading -= Math.sign(x)*Math.min(1,Math.abs(x)*1.42)*TURN*delta; run.fast = fast; stepWalker(walker,delta,{ aim:[0,y>0 ? 1 : 0],yaw:walker.heading,pace:fast ? HURRY : PACE,solids:game.solids,yard:game.edges }); walker.slide = undefined; return true; }
      if (run.part==='come') run.set ||= headFor(walker,delta,[DOOR],{ pace:WALK,solids:game.solids,yard:game.edges }) || run.t>7 && !!Object.assign(walker,{ x:DOOR.x,z:DOOR.z }); else if (run.part==='out') run.there ||= headFor(walker,delta,[OUT],{ pace:0.95,solids:game.solids,yard:game.edges }) || run.t>7 && !!Object.assign(walker,{ x:OUT.x,z:OUT.z }); else { walker.speed = 0; if (run.part==='lift') walker.heading = turnTo(walker.heading,0,1.8*delta); } if (run.set && run.part==='come') { walker.speed = 0; walker.heading = turnTo(walker.heading,Math.atan2(walker.x-LEANS.x,walker.z-LEANS.z),4*delta); } return true;
    },
    step(delta) {
      const to = run && !run.free && !['come','lift','out'].includes(run.part) ? 1 : 0; share = calm.matches ? to : Math.max(0,Math.min(1,share+(to ? 0.9 : -1.2)*delta)); card(); if (!run) return; run.t += delta; const { load,roll,her,him } = run;
      if (game.mode!=='walk' || game.place!==run.place || !her.here || !him.here) return stop(); if (run.rubs && (run.rubs.t -= delta)<0) { run.rubs.one.act = undefined; run.rubs = null; } argue(delta); run.jolt = Math.max(0,(run.jolt ?? 0)-3*delta);
      if (run.part==='come') { const one = who(ID); run.said ||= !one || says(one,LINES.leaves) || !!game.remark && run.t>1.2 || run.t>5; if (run.set && run.said) { part('lift'); sound.rustle(); } }
      else if (run.part==='lift') { roll.yaw = walker.heading; place(load,walker,walker.heading,roll.yaw,high(),0,run.t/LIFT); if (run.t>LIFT) { roll.spin = 0; roll.yaw = walker.heading; delete walker.leg; part('out'); } }
      else if (run.part==='out') { trace(run.trail,walker); swing(roll,walker.heading,delta); place(load,walker,walker.heading,roll.yaw,high(),hero.motion.phase); if (run.there) { walker.heading = OUT.turn; walker.speed = 0; part('carry'); } }
      else if (run.part==='carry') {
        const before = roll.yaw; trace(run.trail,walker); swing(roll,walker.heading,delta,run.fast ? 1 : 0);
        const people = []; for (const one of game.people.all.values()) if (one.here && one.at && one!==her && one!==him && one.person.id!==ID) people.push({ id:one.person.id,x:one.at.x,z:one.at.z }); const m = meets(pointsOf(walker,roll.yaw),people,id=>run.hits.includes(id)); if (m) { hit(m); bounce(roll,before); }
        place(load,walker,walker.heading,roll.yaw,high(),hero.motion.phase); if (!run.back) run.row = quarrel(run.row,Math.min(...[her,him].map(o=>Math.hypot(o.at.x-walker.x,o.at.z-walker.z))),delta);
        // She has something to say on the way, while there is somebody to say it to.
        if (!run.back && run.t>4 && run.row>0.6 && !game.remark && !story.heard(HER,her.person.line.id)) game.once(her,her.person.line);
        const goal = run.back ? BACK : GOAL; if (Math.hypot(walker.x-goal.x,walker.z-goal.z)<goal.near || !run.back && walker.x<goal.x+0.6 && walker.z<goal.z+goal.near) { if (run.back) part('down'); else if (run.row<COLD) { run.back = true; game.say('Tac amîndoi. Covoru’ merge înapoi.'); } else part('hands'); }
      } else if (run.part==='hands') {
        // He pays, takes it on his own shoulder, and the two go to the stop with it.
        walker.heading = turnTo(walker.heading,Math.atan2(walker.x-him.at.x,walker.z-him.at.z),3*delta); swing(roll,walker.heading,delta); const near = Math.hypot(him.at.x-walker.x,him.at.z-walker.z)<1.9; if (!run.given) place(load,walker,walker.heading,roll.yaw,high(),0);
        if (!run.given && (run.told ||= near && says(him,him.person.line) || run.t>12) && (near || run.t>12)) { run.given = run.t; const pay = wage(run.hits.length); story.set(CARRIED); for (let n=1;n<=pay;n++) story.set(carried(n)); game.cheer(`+${pay} ${pay===1 ? 'leu' : 'lei'}`); sound.rustle(); run.gone = true; run.theirs = him.at.heading; }
        if (run.given && run.t>run.given+0.8) { run.free = true; part('ends'); game.face?.(walker.heading,0.12); }
      } else if (run.part==='down') { const k = 1-run.t/LIFT; if (k>0) place(load,walker,walker.heading,roll.yaw,high(),0,k); else { lean(load); run.free = true; run.gone = true; part('ends'); game.face?.(walker.heading,0.12); } }
      else if (run.part==='ends' && run.back) { const one = who(ID); if (one && !story.heard(ID,LINES.kept.id)) says(one,LINES.kept); }
      if (run.part==='ends') for (const o of run.others) if (o.from && o.one.runs) release(o.one);
      if (run?.gone && !run.back) { run.theirs = turnTo(run.theirs,him.at.heading,2*delta); const h = him.character.value?.height ?? 172; place(load,him.at,him.at.heading,run.theirs,(him.at.height ?? 0)+ROLL.high*h/176,him.character.motion?.phase ?? 0); }
    },
    // From behind and above, so that one sees the front end, the back end, and the two at the edges of the picture.
    view(delta) {
      if (!run && !share) return null; if (run) sees.yaw = share<0.02 ? walker.heading : sees.yaw+Math.atan2(Math.sin(walker.heading-sees.yaw),Math.cos(walker.heading-sees.yaw))*(1-Math.exp(-4.5*delta)); const s = Math.sin(sees.yaw), c = Math.cos(sees.yaw), { x,z } = walker, j = calm.matches ? 0 : 0.03*(run?.jolt ?? 0)*Math.sin(60*(run?.t ?? 0));
      return { eye:[x+4.8*s-0.25*c,2.6+j,z+4.8*c+0.25*s],aim:[x-2.3*s,1.0+j,z-2.3*c],fov:52,share:glide(share) };
    }
  };
}
