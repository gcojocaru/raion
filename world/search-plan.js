// The search in the depot of chapter 3 (cassette.js): which boxes one can shake, and when the raion is loud enough for it. No page or renderer here.
import { DEPOT } from './depot-plan.js';

// The boxes to search, as in depot-plan.js: so far to the right from the wall on the left, so far in from the door. First where one stands, then where the box is, on a heap that is low there (depot.js). The player is in one of the last `FAR`, so nobody finds it right behind the door.
export const BOXES = [[1,2.4,0.315,2.61],[2.55,2.1,3.19,2.07],[4.3,1.2,3.66,1.49],[4.95,2.4,5.59,2.48],[6.7,2.3,6.06,1.87],[6.7,4,6.06,4.3],[7.4,1.3,8.025,1.47],[8.1,4.3,8.85,4.26]].map(([u,v,a,b],id)=>({ id,x:DEPOT.right-u,z:DEPOT.far+v,at:{ x:DEPOT.right-a,z:DEPOT.far+b } }));
const FAR = 3, REACH = 0.75;
export const boxAt = ({ x,z },shaken) => BOXES.filter(b=>!shaken.has(b.id) && Math.hypot(b.x-x,b.z-z)<REACH).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];

// What there is besides the player: the flag of each thing in world/places.js, how many of the `ROOM` places in the bag it takes, and how the hint calls it. `GOODS` of the boxes hold something to sell, and the rest left galoshes.
export const LOOT = { loot_dura:[1,'bateriile'],loot_blank:[1,'casetele goale'],loot_calc:[1,'calculatoru’'],loot_game:[1,'jocu’'],loot_karate:[1,'caseta cu karate'],loot_walkman:[1,'pleieru’'],loot_dryer:[2,'uscătoru’'],loot_telly:[3,'televizoru’'],loot_galoshes:[2,'galoșii'] };
export const ROOM = 4, GOODS = 4, LEFT = 'loot_galoshes';
export const taken = has => Object.keys(LOOT).filter(has), filled = things => things.reduce((sum,id)=>sum+LOOT[id][0],0);

// The film lasts `TIME` seconds, and whoever looks for more once the player is found has at least `MORE` of them. In the last `END` one is told.
export const TIME = 75, MORE = 30, END = 15;
// Whatever one does makes noise, and it fills up from 0 to 1: so much a second at a walk, or at once for each box one shakes or reaches into, while the television is [loud, quiet]. Whoever runs makes more of it, and so does each thing in the bag. Whoever stands still makes none, and it goes down again.
// The first times it is full somebody has heard something, and it begins anew after `SPARED` seconds. After `FILLS` they have to run.
export const FILLS = 3, WALKED = [0.15,0.9], SHAKEN = [0.45,1], REACHED = [0.15,0.5], RATTLE = 0.15, CALMS = 0.2;
const LOUD = [4,7], QUIET = [3,4.5], PACE = 1.35, STILL = 0.25, SPARED = 0.8;
export function createSearch(chance = Math.random) {
  const within = ([a,b]) => a+(b-a)*chance(), right = BOXES.length-1-Math.floor(FAR*chance()); let loud = true, turns = within(LOUD), left = TIME, noise = 0, fills = 0, bag = 0, told = false, spared = 0;
  const draw = list => list.splice(Math.floor(list.length*chance()),1)[0], things = Object.keys(LOOT).filter(id=>id!==LEFT), others = BOXES.map(b=>b.id).filter(id=>id<BOXES.length-FAR), holds = BOXES.map(()=>LEFT); holds[right] = null; for (let i=0;i<GOODS;i++) holds[draw(others)] = draw(things);
  // What can be sold lies in open boxes, for everybody to see, and never in the last `FAR`, or it would tell where the player is not. `emptied` are those out of which something was taken.
  const shaken = new Set(BOXES.map(b=>b.id).filter(id=>holds[id] && holds[id]!==LEFT)), emptied = new Set();
  const calm = () => { loud = true; turns = within(LOUD); noise = 0; }, loudly = ([over,alone]) => (loud ? over : alone)*(1+RATTLE*bag);
  return { shaken,emptied,right,holds,calm,get loud() { return loud; },get noise() { return Math.min(1,noise); },get fills() { return fills; },get left() { return Math.max(0,left); },
    carry(n) { bag = n; },more() { calm(); left = Math.max(left,MORE); },
    // What has just happened: the film was 'over', one was 'heard', or 'caught' the last time, it is the 'last' part, or it became 'loud' or 'quiet'.
    step(delta,speed) {
      if ((left -= delta)<=0) return 'over'; spared -= delta; noise = speed>STILL ? noise+(spared>0 ? 0 : 1)*loudly(WALKED)*(speed/PACE)**2*delta : Math.max(0,noise-CALMS*delta);
      if (noise>=1) { noise = 0; spared = SPARED; return ++fills<FILLS ? 'heard' : 'caught'; }
      if (left<END && !told) { told = true; return 'last'; }
      if ((turns -= delta)>0) return; loud = !loud; turns = within(loud ? LOUD : QUIET); return loud ? 'loud' : 'quiet';
    },
    shake({ id }) { noise += loudly(SHAKEN); shaken.add(id); return id===right ? 'right' : holds[id]; },
    reach({ id },takes) { noise += loudly(REACHED); if (takes) emptied.add(id); else emptied.delete(id); } };
}
