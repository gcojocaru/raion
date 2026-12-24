// „Pin spate”, on the stage: takes the neighbours over from folk.js, puts them in a queue before the shop, and has them do what queue-plan.js says.
import { hold } from '../character/held.js';
import { turnTo } from '../walk.js';
import { bag } from './race.js';
import { sill } from './race-plan.js';
import { LINE, KEEPER, GATE, HABITS, APART, LATE, AFTER, along, standing, placeOf, wayAt, createQueue } from './queue-plan.js';

// To the door, back past the free side, and to the window. Round the corner all of them are turned a quarter.
const DOORWARD = Math.PI, BACK = 0.75, WINDOW = -Math.PI/2;
// How many places away whoever comes later begins to walk: out of the picture.
const FAR = 9;
export function createQueueStage({ scene,folk }) {
  const sumca = bag(); sumca.visible = false; scene.add(sumca); let q = null, team = [], aside = 0;
  const find = name => { const all = [...folk.all.values()].filter(o=>o.person.name===name); return all.find(o=>o.here) ?? all[0]; };
  const does = (one,act) => { if (one.person.act===act) return; one.person = { ...one.person,act }; one.held = hold(one.character,one.held,act); };
  const names = [...LINE.filter(n=>n!=='bag'),KEEPER];
  function stop() { for (const { one,was } of team) { one.runs = one.blind = one.stares = undefined; does(one,was.act); one.person = was; one.at = null; } if (team.length) folk.show([...folk.all.values()].map(o=>o.person)); team = []; q = null; sumca.visible = false; }
  // `after` says whether Ira stands behind him.
  function start(walker,after) {
    stop(); const late = [...(after ? [AFTER] : []),...LATE].filter(find); q = createQueue(Math.random,late,+after); aside = 0;
    team = [...names.map(name=>({ name,i:LINE.indexOf(name),keeps:name===KEEPER,one:find(name) })),...late.map((name,n)=>({ name,i:-1-n,one:find(name) }))].filter(m=>m.one);
    for (const m of team) {
      m.s = (placeOf(m.i,0)+(-m.i>q.behind && !m.keeps ? FAR : 0))*APART; const { x,z,turn } = m.keeps ? { ...GATE,turn:0 } : along(m.s); m.was = m.one.person; m.one.person = { ...m.was,if:undefined }; m.one.runs = ()=>{};
      m.one.at = { x,z,heading:m.keeps ? 0 : DOORWARD-turn,speed:0,height:sill(x,z),stop:0,wait:10,pace:0 }; does(m.one,HABITS[m.name].act); folk.settle(m.one,true); folk.stand(m.one);
    }
    sumca.visible = true; place(walker,0);
  }
  // The player and the bag, for a moment. Whoever was sent back goes past all of them.
  function place(walker,delta) {
    const back = q.phase==='back'; aside += ((back ? 1 : 0)-aside)*(1-Math.exp(-7*delta));
    const to = wayAt(q.u,aside), dx = to.x-walker.x, dz = to.z-walker.z, step = Math.hypot(dx,dz); Object.assign(walker,{ x:to.x,z:to.z,height:0,slide:undefined,speed:delta ? Math.min(back ? 5 : 2.4,step/delta) : 0 });
    walker.heading = delta && step && (back || q.speed>0) ? turnTo(walker.heading,Math.atan2(-dx,-dz),delta*(back ? 12 : 7)) : turnTo(walker.heading,DOORWARD-to.turn,delta ? delta*6 : 9);
    const { x,z } = standing(LINE.length-1,q.u); sumca.position.set(x,sill(x,z)+0.42,z);
  }
  function step(delta,walker,...keys) {
    const said = q.step(delta,...keys); place(walker,delta);
    for (const m of team) {
      const { name,i,keeps,one } = m, { at } = one, passed = !keeps && i<Math.floor(q.u), looks = (q.phase==='look' || q.phase==='caught') && q.who===name, told = looks && (q.phase==='caught' || passed);
      let turn = 0; if (!keeps && -i<=q.behind) { const way = placeOf(i,q.u)*APART-m.s, step = Math.sign(way)*Math.min(Math.abs(way),2.4*delta), to = along(m.s += step); at.speed = delta ? Math.min(way<-2 ? 2.4 : 0.9,Math.abs(step)/delta) : 0; at.x = to.x; at.z = to.z; turn = to.turn; }
      at.heading = turnTo(at.heading,told ? Math.atan2(at.x-walker.x,at.z-walker.z) : q.phase==='curtain' && !turn ? WINDOW : looks && !keeps ? BACK-turn : keeps ? 0 : DOORWARD-turn,delta*(looks ? 7 : 3));
      // Whoever does not look now does not see him with their eyes either, and those he has passed may stare.
      one.blind = !looks && !passed; one.stares = looks;
      // Whoever has seen him has no eyes for a watch or a cigarette.
      const own = HABITS[name].act; does(one,looks && q.phase==='caught' ? 'scold' : looks && !['cross','pockets'].includes(own) ? 'hips' : keeps && q.phase==='curtain' ? 'stand' : own);
    }
    return said;
  }
  // Before it begins the bag stands in the queue like everybody else, and later at the place `at`, with the one it belongs to.
  const rest = (on,at = standing(LINE.length-1,0)) => { if (q) return; sumca.visible = on; if (on) sumca.position.set(at.x,sill(at.x,at.z)+0.42,at.z); };
  return { start,stop,step,rest,distract:()=>q?.distract(),get ready() { return names.every(name=>[...folk.all.values()].some(o=>o.person.name===name)); },
    get now() { return q; },get on() { return !!q && !q.over; },get staged() { return !!q; },
    // Whoever has just kept the place, and whoever is about to look, or does, for the words over their heads.
    get friend() { return team.find(m=>m.name===q?.friend)?.one; },get watcher() { return q && !q.over && ['tell','look','caught'].includes(q.phase) ? team.find(m=>m.name===q.who)?.one : null; } };
}
