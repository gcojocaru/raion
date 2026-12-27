// Standing in for somebody at the bazaar. Once a seller has told everything, F at the end of the counter puts the player behind it, the seller goes away, and one shopper after the other comes, is served and leaves. Then the seller is back, counts, and says what there is to say.
// Everybody who comes is on the street anyway, leaves what they were doing, and goes back to it. What is done at the counter is the `job` of each stall: the heap of socks (sock-hour.js), and the scissors at the oilcloth (cloth-hour.js).
import { fromKiosk } from './world/kiosk-goods.js';
import { BODY, WALK, aside, headFor, turnTo } from './walk.js';

const HURRY = 1.75, NEAR = 0.85, glide = t => t*t*(3-2*t), PAGES = '#pockets:not([hidden]),#journal:not([hidden]),#buletin:not([hidden])';

// `job`: `goods` whose stall it is, `last` the line after which one is asked, `does` what F says, `lines` with the one said when leaving (`leaves`), `plan` where everybody goes, `eye`, `aim` and `fov` from behind the counter,
// `missing()` what there is still to do, one thing for each shopper, `fits(wares)` whether the counter has what it takes, `begins(kiosk)` more for the state of the run, `meets(s)` when a shopper stands there, `serve(s,delta)` while one does, `frame(delta)` always, `frees(s)` takes away what a shopper holds, `tidy(wares)` puts the counter in order,
// `counts()` when the seller is back, `closing()` the line for the end, `press(e)` a key, and `draw(root)` with `now()`, on which it depends, for the card.
export function createStandIn(game,root,job) {
  const { walker,story,calm,hero } = game, { plan,lines } = job, id = 'bazaar-'+job.goods, done = new WeakSet(); let run = null, share = 0, held = false, shown = false;
  const owner = () => { const one = game.people?.all.get(id); return one?.here ? one : null; }, kiosk = () => game.place.kiosks?.find(k=>k.goods===job.goods);
  // Whoever has time. While somebody talks or runs they have none.
  const free = () => plan.SHOPPERS.map(id=>game.people.all.get(id)).filter(o=>o?.here && o.at && !o.runs && !o.act && !run?.all.some(s=>s.one===o)).sort((o,p)=>Math.hypot(o.at.x-plan.FRONT.x,o.at.z-plan.FRONT.z)-Math.hypot(p.at.x-plan.FRONT.x,p.at.z-plan.FRONT.z));
  const ready = () => !run && owner() && !owner().runs && story.heard(id,job.last) && !done.has(game.place) && job.fits(kiosk()?.wares ?? {}) && job.missing().length>0 && free().length>=Math.min(3,job.missing().length), part = to => { run.part = to; run.t = 0; };
  const says = line => { if (story.heard(id,line.id)) return !game.remark; if (!game.remark) game.once(run.one,line); return false; };

  // Along the way, and around whoever stands in it.
  function go(one,delta,way,pace) {
    const { at } = one, goal = way[at.leg ??= 0], solids = [...game.solids.filter(s=>s!==one.solid),{ x:walker.x,z:walker.z,r:BODY }], far = Math.hypot(goal.x-at.x,goal.z-at.z), off = far>1.4 ? aside(solids,at,goal,0.32) : 0; if (!off) return headFor(at,delta,way,{ pace,solids,yard:game.edges });
    const to = Math.atan2(at.x-goal.x,at.z-goal.z)+off, round = [...way]; round[at.leg] = { x:at.x-2*Math.sin(to),z:at.z-2*Math.cos(to) }; if (at.leg===way.length-1) round.push(goal); headFor(at,delta,round,{ pace,solids,yard:game.edges }); at.leg = Math.min(at.leg,way.length-1); return false;
  }

  // --- Those who buy ---
  function call() {
    const wants = run.wanted[run.all.length], one = free()[0] ?? run.all.filter(s=>s.part==='home')[0]?.one; if (!wants || !one) return; const { person,at } = one, s = { one,person,wants,part:'comes',t:0,home:{ x:at.x,z:at.z,turn:person.turn },way:plan.roundCounter(person.id) };
    one.person = { ...person,act:'stand' }; delete at.leg; one.runs = delta => moves(s,delta); run.all.push(s);
  }
  function moves(s,delta) {
    const { one } = s, { at } = one, { FRONT,NEXT } = plan; s.t += delta; if (!run) return;
    if (s.part==='comes') {
      const mine = run.all.indexOf(s)===run.n, to = mine ? FRONT : NEXT; if (s.to!==to) { s.to = to; s.at = false; s.t = 0; const from = s.way; if (!s.out) { s.out = true; at.leg = 0; s.goes = [...from,to]; } else { at.leg = 0; s.goes = [to]; } }
      if (!s.at) s.at = go(one,delta,s.goes,HURRY) || s.t>26 && !!Object.assign(at,{ x:to.x,z:to.z,heading:to.turn,speed:0 }); else { at.speed = 0; at.heading = turnTo(at.heading,to.turn,4*delta); if (mine) { s.part = 'front'; s.t = 0; job.meets(s); } }
    } else if (s.part==='front') { at.speed = 0; at.heading = turnTo(at.heading,FRONT.turn,4*delta); }
    else if (s.part==='goes') { const walks = !!s.person.walk; s.goes ??= [plan.ASIDE,...s.way.slice().reverse(),s.home]; if (go(one,delta,s.goes,WALK) || walks && at.leg>0 || s.t>60) release(s); }
  }
  function release(s) { const { one,person } = s; job.frees(s); one.act = undefined; one.runs = undefined; if (one.at) delete one.at.leg; if (one.person?.id===person.id) one.person = person; s.part = 'home'; }
  const sends = s => { s.part = 'goes'; s.t = 0; s.goes = null; s.one.act = undefined; delete s.one.at.leg; };
  // This one is served, and the next steps up.
  function leaves(s) { sends(s); run.n++; if (run.n>=run.wanted.length) part('ends'); else while (run.all.length<Math.min(run.n+2,run.wanted.length)) { const had = run.all.length; call(); if (run.all.length===had) break; } }
  // Enough for today.
  const ends = () => { part('ends'); run.t = 2; for (const s of run.all) if (['comes','front'].includes(s.part)) { job.frees(s); sends(s); } };

  function start() {
    const one = owner(), k = kiosk(); if (!ready()) return; const { person,at } = one; run = { one,person,place:game.place,kiosk:k,home:{ x:at.x,z:at.z,turn:person.turn },part:'',t:0,wanted:job.missing(),all:[],n:0,...job.begins(k) };
    done.add(game.place); held = true; one.person = { ...person,act:'stand' }; one.runs = delta => goes(delta); part('come'); game.held.clear(); delete walker.leg; delete at.leg;
  }
  // Everything as it was before, at once.
  function stop() {
    if (!run) return; const { one,person,all,kiosk:k } = run; for (const s of all) if (s.part!=='home') { release(s); if (s.one.at && !s.person.walk) Object.assign(s.one.at,{ x:s.home.x,z:s.home.z,heading:s.home.turn,speed:0 }); }
    one.runs = undefined; if (one.person?.id===id) one.person = person; one.at = { x:person.x,z:person.z,heading:person.turn,speed:0,height:0,stop:0,wait:0 }; if (run.behind && game.place===run.place) Object.assign(walker,{ x:plan.AWAY.x,z:plan.AWAY.z,speed:0,slide:undefined }); job.tidy(k.wares); run = null; job.frame(0); delete walker.leg; share = 0; card();
  }

  // Whose stall it is: away, and later the same way back.
  function goes(delta) {
    const { one,home } = run, { at } = one, last = plan.LEAVES.at(-1), looks = () => { at.speed = 0; at.heading = turnTo(at.heading,Math.atan2(at.x-walker.x,at.z-walker.z),4*delta); };
    if (run.part==='come' && !run.said) looks(); else if (!run.back) { if (!run.gone) run.gone = go(one,delta,plan.LEAVES,HURRY); else { at.speed = 0; at.heading = turnTo(at.heading,last.turn,4*delta); } } else if (!run.there) run.there = go(one,delta,[...plan.COMES,home],HURRY); else looks();
  }

  function card() {
    const now = !!run && run.part==='serve' && share>=0.6; if (!now) { if (shown) root.hidden = true; shown = false; return; } const key = [job.goods,job.now()].join(); if (shown && root.dataset.now===key) return;
    shown = true; root.hidden = false; root.dataset.now = key; root.classList.remove('dear','had','low','aside'); job.draw(root);
  }

  return {
    // `on` is until he is out from behind the counter again, `serving` while somebody may want something, and `held` whether he ever did it.
    get on() { return !!run && !run.out; },get serving() { return run?.part==='serve'; },get held() { return held; },get state() { return run; },get near() { return share; },start,stop,leaves,
    // Whether there is something to explain.
    get called() { return !held && !game.talking && Math.hypot(walker.x-plan.DOOR.x,walker.z-plan.DOOR.z)<4.5 && ready(); },
    offer:{ where:['quarter'],find:()=>Math.hypot(walker.x-plan.DOOR.x,walker.z-plan.DOOR.z)<NEAR && ready() && job.does,act:start },
    key(e) {
      if (!run || run.out || run.part!=='serve') return false; if (e.key==='Escape' && !document.querySelector(PAGES)) { ends(); return true; }
      return job.press(e) || e.key==='Shift' || e.code==='KeyB';
    },
    up(e) { job.lets?.(e); },rest() { job.lets?.(); },
    // He goes behind the counter by himself, and out again.
    way(delta) {
      if (!run || run.out) return false; const { DOOR,IN,AWAY } = plan, go = (goals,pace) => headFor(walker,delta,goals,{ pace,solids:run.part==='come' ? game.solids : game.solids.filter(s=>s!==run.one.solid),yard:game.edges });
      if (run.part==='come') { if (!run.behind) { run.behind = go([DOOR,...IN],WALK) || run.t>9 && !!Object.assign(walker,{ x:IN[1].x,z:IN[1].z,heading:IN[1].turn,slide:undefined }); } else { walker.speed = 0; walker.heading = turnTo(walker.heading,IN[1].turn,4*delta); } }
      else if (run.part==='out') { if (go([IN[0],DOOR,AWAY],WALK) || run.t>9 && Object.assign(walker,{ x:AWAY.x,z:AWAY.z,slide:undefined })) { run.out = true; delete walker.leg; game.held.clear(); game.turn(Math.atan2(walker.x-run.home.x,walker.z-run.home.z),0.12); } } else walker.speed = 0; return true;
    },
    step(delta) {
      if (!run) return; run.t += delta; if (game.mode!=='walk' || game.place!==run.place || !run.one.here || !run.one.at) return stop(); for (const s of run.all) if (s.part!=='home' && (!s.one.here || !s.one.at)) release(s); job.frame(delta);
      if (run.part==='come') { run.said ||= says(lines.leaves) || run.t>14; if (run.behind && run.said) { part('serve'); game.held.clear(); call(); call(); } }
      else if (run.part==='serve') {
        const s = run.all[run.n]; if (!s) { call(); if (!run.all[run.n] && run.t>20) ends(); return; } if (s.part==='home') { run.n++; if (run.n>=run.wanted.length) ends(); return; } if (s.part==='front') job.serve(s,delta);
      } else if (run.part==='ends') { if (run.t>1.6) { run.back = true; delete run.one.at.leg; part('out'); } }
      else if (run.part==='out') { if (run.out && run.there) { job.counts(); part('mark'); } else if (run.t>40) { Object.assign(run.one.at,{ x:run.home.x,z:run.home.z }); run.there = true; } }
      else if (run.part==='mark') {
        if (run.t<1.8) return; const line = job.closing(); if (line && !says(line) && run.t<16) return;
        if (run.all.some(s=>s.part!=='home')) return; const { one,person,kiosk:k } = run; one.person = person; one.runs = undefined; delete one.at.leg; job.tidy(k.wares); run = null; job.frame(0);
      }
    },
    // From behind the counter, over what lies there, at whoever stands there.
    view(delta) {
      const open = !!run && ['serve','ends'].includes(run.part); share = calm.matches ? +open : Math.max(0,Math.min(1,share+(open ? 1.3 : -1.6)*delta)); card(); if (!share) return null; if (share>0.5) hero.root.visible = false; const k = run?.kiosk ?? kiosk(); if (!k) return null;
      return { eye:fromKiosk(k,job.eye),aim:fromKiosk(k,job.aim),fov:job.fov,share:glide(share) };
    }
  };
}
// All of them as one, for the page: there is only ever one going on.
export const together = all => {
  const now = () => all.find(o=>o.on); let shot = null;
  return { get on() { return !!now(); },get near() { return Math.max(...all.map(o=>o.near)); },stop() { for (const o of all) o.stop(); },key:e=>!!now()?.key(e),up(e) { for (const o of all) o.up(e); },rest() { for (const o of all) o.rest(); },way:delta=>all.some(o=>o.way(delta)),step(delta) { for (const o of all) o.step(delta); },view(delta) { shot = null; for (const o of all) shot = o.view(delta) ?? shot; return shot; } };
};
