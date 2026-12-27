// The run at the bazaar: once the woman with the tracksuits has told everything, F at her line of chalk calls her out from behind the counter, and the two run to the hall and back between the shoppers. Breath decides it (world/lap-plan.js): Shift is a sprint for as long as there is any, and one hears and sees how much is left.
// Whoever is first the first time gets something: she her place, and he a tracksuit for less, or he her stopwatch, and from then on every run has a time, the best of which is on the cardboard at her stall (world/tracksuits.js).
import { TALKS } from './world/bazaar-talk.js';
import { STREET } from './world/bazaar-plan.js';
import { FIRST, STOPWATCH } from './world/stall-goods.js';
import { BENDS, HERS, KEPT, LINE, MINE, OUT, TURNS, WADES, bestOf, breathe, doneAt, fresh, herPace, paceOf, seconds } from './world/lap-plan.js';
import { writeRecord } from './world/tracksuits.js';
import { DEEP, poolAt } from './world/pools.js';
import { BODY, WALK, aside, headFor, turnTo } from './walk.js';

const ID = 'bazaar-tracksuits', LAST = '2', LINES = TALKS.tracksuits, SET = 1.3, HELD = 0.35, STEP = 0.31, WAITS = 14, DOES = { does:'întrece-te cu femeia de la costume, pînă la hală și înapoi' };

export function createLap(game,galoshes) {
  const { walker,story,sound,store,hero } = game; let run = null, wind = fresh(), wet = 0, weather = { snow:0,height:900 }, next = 0, out = false, ran = false;
  const her = () => { const one = game.people?.all.get(ID); return one?.here ? one : null; }, told = () => story.heard(ID,LAST), part = to => { run.part = to; run.t = 0; delete run.one.at.leg; };
  const onChalk = () => Math.abs(walker.x-LINE.x)<0.9 && Math.abs(walker.z-LINE.z)<LINE.long/2;
  // A line of hers, once. Says whether she has it behind her.
  const says = line => { if (story.heard(ID,line.id)) return !game.remark; if (!game.remark) game.once(run.one,line); return false; };

  function start() {
    const one = her(); if (!one || run) return; const { person,at } = one; run = { one,person,home:{ x:at.x,z:at.z,turn:person.turn },place:game.place,part:'',t:0,time:0,his:{},hers:{},first:null,timed:story.has(STOPWATCH) };
    one.person = { ...person,act:'stand' }; one.runs = delta => moves(delta); part('come'); wind = fresh(); wet = 0; ran = true; game.held.clear(); game.turn(MINE.turn,0.1); delete walker.leg;
  }
  function stop() { if (!run) return; const { one,person } = run; one.runs = undefined; if (one.person?.id===ID) one.person = person; run = null; delete walker.leg; one.at = { x:person.x,z:person.z,heading:person.turn,speed:0,height:0,stop:0,wait:0 }; }

  // Her part: out past the counter, to the line, away, and at the end back to her goods.
  function moves(delta) {
    const { one,home } = run, { at } = one, go = (way,pace,solids = []) => headFor(at,delta,way,{ pace,solids,yard:game.edges }), others = () => [...game.solids.filter(s=>s!==one.solid),{ x:walker.x,z:walker.z,r:BODY }];
    if (run.part==='come') run.ready = go([...OUT,HERS],1.9); else if (run.part==='home') { if (go([...OUT].reverse().concat(home),WALK)) { one.person = run.person; one.runs = undefined; delete at.leg; run = null; } }
    else if (run.part==='run' && !run.hers.done) {
      // Around whoever stands in her way.
      const goal = { x:run.hers.turned ? LINE.x-3 : TURNS+1.2,z:HERS.z }, solids = others(), to = Math.atan2(at.x-goal.x,at.z-goal.z)+aside(solids,at,goal,0.42); delete at.leg;
      go([{ x:at.x-8*Math.sin(to),z:at.z-8*Math.cos(to),turn:to }],Math.min(herPace(doneAt(at.x,run.hers.turned)),run.wades>0 ? WADES : 9),solids);
      // Her shoes are no better than his.
      run.wades = (run.wades ?? 0)-delta; if ((run.foot = (run.foot ?? STEP)-delta)<=0) { run.foot = STEP; if (weather.snow<=0.3 && poolAt(game.place.ground,at.x,at.z,game.flow.wet.value)>=DEEP) { run.wades = HELD; galoshes.splash(at.speed,at.x,at.z,weather.height); } }
    } else { const facing = Math.atan2(at.x-walker.x,at.z-walker.z), near = { x:LINE.x-1.6,z:HERS.z,turn:facing }; if (run.part==='after' || run.part==='run') go([near],Math.max(WALK,at.speed-3*delta),others()); else go([{ x:at.x,z:at.z,turn:HERS.turn }],WALK); }
  }
  function passes(who,x) { if (!who.turned && x>=TURNS) return who.turned = true; if (who.turned && !who.done && x<=LINE.x) { who.done = run.time; run.first ??= who===run.his ? 'he' : 'she'; } return false; }

  function finish() {
    if (run.first==='he') game.cheer('Locu’ întîi!'); else game.cheer(run.his.done ? 'Locu’ doi!' : 'N-ai ajuns!',true);
    if (run.timed && run.his.done) { const best = bestOf(store), t = run.his.done, more = !best || t<best; if (more) { store.set(KEPT,t.toFixed(2)); writeRecord(t); } game.say(`${seconds(t)} secunde. ${more ? 'Record!' : `Recordu’ îi ${seconds(best)}.`}`); }
    part('after');
  }

  return {
    // `on` is from the call to the line at the end, `waiting` before they are off, and `ran` whether he has ever run.
    get on() { return !!run && ['come','set','run'].includes(run.part); },get waiting() { return run?.part==='set'; },get running() { return run?.part==='run'; },get ran() { return ran; },get wind() { return wind; },get state() { return run; },start,stop,
    // Whether there is something to explain: she is done talking, and he is near her.
    get called() { return !run && !ran && told() && !game.talking && !!her() && Math.hypot(walker.x-LINE.x,walker.z-LINE.z)<6; },
    offer:{ where:['quarter'],find:()=>!run && her() && told() && onChalk() && DOES,act:start },
    // He goes to his side of the line by himself.
    way(delta) { if (run?.part!=='come') return false; run.set ??= headFor(walker,delta,[MINE],{ pace:WALK,solids:game.solids,yard:game.edges }) || null; if (!run.set && run.t>7) { Object.assign(walker,MINE,{ heading:MINE.turn,speed:0,slide:undefined }); run.set = true; } if (run.set) { walker.speed = 0; walker.heading = turnTo(walker.heading,MINE.turn,4*delta); } return true; },
    // How fast he may, and where he looks unless he steers: on, or back once he was at the hall. Two left galoshes have their own idea of that.
    pace:sprints => Math.min(paceOf(wind,sprints),wet>0 ? WADES : 9,run?.bends ? BENDS : 9),
    lead(yaw,delta) { const x = run.his.turned ? LINE.x-4 : TURNS+4, to = Math.atan2(walker.x-x,walker.z-MINE.z), off = Math.abs(turnTo(yaw,to,9)-yaw); run.bends = off>0.9;
      // At the hall he comes round through the middle of the street.
      return turnTo(yaw,off>2 ? 0 : to,galoshes.pull(3) && off<0.9 ? 0 : 3.4*delta); },
    // He has stepped into a puddle.
    wades() { if (!galoshes.on) wet = HELD; },
    step(delta,{ sprints,snow = 0,height = 900 }) {
      weather = { snow,height };
      const racing = run?.part==='run' && !run.his.done, was = wind.spent; wind = breathe(wind,delta,{ sprints:racing && sprints,moves:racing && walker.speed>1 }); wet = Math.max(0,wet-delta);
      // In and out, faster and louder the less there is.
      const tired = 1-wind.left; hero.winded = tired; if (tired>0.18 && game.mode==='walk') { next -= delta*(0.9+2.4*tired); if (next<=0) { next = 0.5; out = !out; sound.pant(tired,out); } } if (racing && wind.spent && !was) game.cheer('Ți s-a gătat suflu’!',true);
      if (!run) return; run.t += delta; const { one,his,hers } = run; if (game.mode!=='walk' || game.place!==run.place || !one.here || !one.at) return stop();
      if (run.part==='come') { if (run.ready && run.set && run.t>1 && says(LINES.runs) && (story.heard(ID,LINES.stumbles.id) ? !game.remark : !galoshes.pull(3) || says(LINES.stumbles)) || run.t>WAITS+8) { game.cheer('Pe locuri…'); part('set'); } }
      else if (run.part==='set') { if (run.t>SET) { sound.clap(); game.cheer('Fuga!'); part('run'); } }
      else if (run.part==='run') {
        run.time += delta; if (passes(his,walker.x)) { sound.tap(); if (run.timed) game.cheer(seconds(run.time)); } if (passes(hers,one.at.x)) sound.tap();
        // Whoever goes elsewhere has given up, and whoever is far behind she does not wait for.
        const lost = Math.abs(walker.z-STREET.z)>4.6 || walker.x<LINE.x-7 || run.time>45; if (his.done || lost || hers.done && run.time>hers.done+12) { if (!his.done) run.first = 'she'; finish(); }
      } else if (run.part==='after') {
        // She says it when she is there, too.
        if (run.first==='he' && !hers.done && run.t<4) return; const first = run.first==='she', line = first ? LINES.first : LINES.second, flag = first ? FIRST : STOPWATCH;
        if (!hers.done) hers.done = run.time; if (run.t<1.2) return; if (!says(line) && run.t<16) return; if (!story.has(flag)) story.set(flag); part('home');
      }
    }
  };
}
