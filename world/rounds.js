// The first afternoon in the yard. Each outing starts and ends at the
// neighbour's usual spot. Coordinates are metres in the plan of district.js.
const stop = (x,z,turn,wait,act,visits) => ({ x,z,turn,wait,act,visits });
const car = stop(-20,-17.65,-1.5,1);
const rounds = {
  // Marcel stays in sight of the entrance. He waits longer between turns at dusk.
  1:{ wait:17, walk:[stop(6.4,-3.5,0.05,7,'watch'),stop(3.4,-2.2,1.2,4,'pockets')] },
  // Vasile checks the car. Once it starts, he can leave it alone.
  2:{ wait:9, walk:[car,stop(-20,-15.7,-1.55,8,'scratch'),car,stop(-15.7,-17.6,2.7,6,'hips')], done:'key_back' },
  // Natașa smokes by the shop. Iurii warms his hands at the window, then
  // comes down the pavement to greet Lena. Both have a dry spot under the roof.
  6:{ wait:27, cover:stop(38.1,24.4,1.35,10), walk:[stop(36.2,22.9,-1.3,4)] },
  8:{ wait:13, cover:stop(38.1,8.8,1.7,6,'warm'), walk:[stop(35.1,17.1,2.25,6,'pockets','7')] },
  // Valentina counts the washing. When the pillowcase is settled she
  // sometimes goes to see what Grigore has found in the newspaper.
  14:{ wait:5, walk:[stop(19.5,27.6,3.0,9,'hips'),stop(17.6,27.3,-3.0,5,'cross')],
    visit:[stop(4.1,25.5,0.95,10,'behind','12')] }
};

// Keep the route until the return leg is over. A change of light or story
// never cuts a corner through a car. The two shop paths have a clear sight
// line to their canopy, so they can turn for shelter at once.
export function yardStops(one,{ wet,late },story) {
  const { person,at } = one, plan = rounds[person.id];
  if (!plan || person.walk || (person.chapter ?? 1)!==1) return;
  if (wet && plan.cover) {
    if (at.round?.[1]!==plan.cover || at.round.length!==2) {
      at.round = [person,plan.cover]; at.stop = 1;
    }
    at.wait = 2;
  } else if (!at.round || at.stop>=at.round.length) {
    const visit = plan.visit && (story.has('pillowcase_told') || story.has('pillowcase_quiet')) && !at.visited;
    at.visited = !!visit;
    at.round = [person,...(plan.cover ? [plan.cover] : []),...(visit ? plan.visit : plan.walk)];
    at.stop = 0;
    at.wait = plan.wait*(late ? 2 : 1);
  }
  if (plan.done && !at.stop && story.has(plan.done)) at.wait = plan.wait;
  return at.round;
}

// Only a stationary visitor can start a greeting. Use the same arrival time
// for both sides, even when only one of the two is being drawn.
export function pauseAtStop(one) {
  const { at } = one, stop = at.round?.[at.stop];
  const here = stop && at.stop && !at.speed && Math.hypot(at.x-stop.x,at.z-stop.z)<0.2;
  at.occupation = here ? stop.act : undefined;
  if (!here || !stop.visits) at.arrival = undefined;
  else at.arrival ??= one.time;
}

const visitors = new Map();
for (const [id,plan] of Object.entries(rounds)) {
  for (const { visits } of [...plan.walk,...plan.visit ?? []]) if (visits) visitors.set(visits,id);
}
export function greeting(one,all,speaker) {
  const guest = visitors.has(one.person.id) ? all.get(visitors.get(one.person.id)) : one;
  if (guest?.at?.arrival===undefined) return;
  const { at } = guest;
  const host = all.get(at.round[at.stop].visits);
  const t = guest.time-at.arrival;
  if (t>4 || !host?.here || !guest.here || speaker || guest.heeds || host.heeds ||
      Math.hypot(host.at.x-at.x,host.at.z-at.z)>3) return;
  return one===guest ? { other:host,act:'wave',tone:'friendly' }
    : { other:guest,listening:t>0.6,tone:'friendly' };
}
