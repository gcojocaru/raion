// The search in the depot of chapter 3 (cassette.js): which boxes one can shake, and when the raion is loud enough for it. No page or renderer here.
import { DEPOT } from './depot-plan.js';

// Where one stands to shake a box, as in depot-plan.js: so far to the right from the wall on the left, so far in from the door. The player is in one of the last `FAR`, so nobody finds it right behind the door.
export const BOXES = [[1,2.4],[2.55,2.1],[4.3,1.2],[4.95,2.4],[6.7,2.3],[6.7,4],[7.4,1.3],[8.1,4.3]].map(([u,v],id)=>({ id,x:DEPOT.right-u,z:DEPOT.far+v }));
const FAR = 3, REACH = 0.75;
export const boxAt = ({ x,z },shaken) => BOXES.filter(b=>!shaken.has(b.id) && Math.hypot(b.x-x,b.z-z)<REACH).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];

// What there is besides the player: the flag of each thing in world/places.js, how many of the `ROOM` places in the bag it takes, and how the hint calls it. `GOODS` of the boxes hold something to sell, and the rest left galoshes.
export const LOOT = { loot_dura:[1,'bateriile'],loot_blank:[1,'casetele goale'],loot_calc:[1,'calculatoru’'],loot_game:[1,'jocu’'],loot_karate:[1,'caseta cu karate'],loot_walkman:[1,'pleieru’'],loot_dryer:[2,'uscătoru’'],loot_telly:[3,'televizoru’'],loot_galoshes:[2,'galoșii'] };
export const ROOM = 4, GOODS = 4, LEFT = 'loot_galoshes';
export const taken = has => Object.keys(LOOT).filter(has), filled = things => things.reduce((sum,id)=>sum+LOOT[id][0],0);

// Seconds one has to stand still once the television falls silent, and how long one may be heard after that. Each thing in the bag rattles, and takes `RATTLE` of the first. Whoever goes on after the player is found has `PARTS` more loud parts until the film ends.
export const GRACE = 1, HEARD = 0.35, RATTLE = 0.1, PARTS = 5;
const LOUD = [7,11], QUIET = [3.2,5];
export function createSearch(chance = Math.random) {
  const within = ([a,b]) => a+(b-a)*chance(), right = BOXES.length-1-Math.floor(FAR*chance()), shaken = new Set(); let loud = true, left = within(LOUD), since = 0, heard = 0, grace = GRACE, parts = 0;
  const draw = list => list.splice(Math.floor(list.length*chance()),1)[0], things = Object.keys(LOOT).filter(id=>id!==LEFT), others = BOXES.map(b=>b.id).filter(id=>id!==right), holds = BOXES.map(()=>LEFT); holds[right] = null; for (let i=0;i<GOODS;i++) holds[draw(others)] = draw(things);
  const calm = () => { loud = true; left = within(LOUD); since = heard = 0; };
  return { shaken,right,holds,calm,get loud() { return loud; },
    carry(n) { grace = GRACE-RATTLE*n; },more() { calm(); parts = PARTS; },
    // What has just happened: it became 'loud' or 'quiet', or 'loud' for the 'last' time, the film was 'over', or one was 'caught' moving.
    step(delta,moving) {
      since += delta; if (!loud && since>grace && moving && (heard += delta)>HEARD) { calm(); return 'caught'; }
      if ((left -= delta)>0) return; if (!loud) { calm(); return parts && --parts===1 ? 'last' : 'loud'; } if (parts===1) return 'over';
      loud = false; left = within(QUIET); since = heard = 0; return 'quiet';
    },
    shake({ id }) { if (!loud && since>grace) { calm(); return 'caught'; } shaken.add(id); return id===right ? 'right' : holds[id]; } };
}
