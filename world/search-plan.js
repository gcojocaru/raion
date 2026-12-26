// The search in the depot of chapter 3 (cassette.js): which boxes one can open, what is in them, what fits into the bag, and when the raion is loud enough for it. No page or renderer here.
import { DEPOT } from './depot-plan.js';

// The boxes to search, as in depot-plan.js: so far to the right from the wall on the left, so far in from the door. First where one stands, then where the box is, on a heap that is low there (depot.js). The player is never in one of the first `NEAR`, right behind the door.
export const BOXES = [[1,2.4,0.315,2.61],[2.55,2.1,3.19,2.07],[2.55,3.3,3.19,3.24],[4.3,1.2,3.66,1.49],[4.3,3.15,3.66,3.24],[4.95,2.35,5.59,2.48],[4.95,4.3,5.59,4.31],[6.7,2.3,6.06,1.87],[6.7,3.15,6.06,3.09],[6.7,4,6.06,4.3],[7.4,0.45,8.025,0.32],[7.4,1.3,8.025,1.47],[8.475,2.8,8.475,2.04],[8.1,4.3,8.85,4.26]].map(([u,v,a,b],id)=>({ id,x:DEPOT.right-u,z:DEPOT.far+v,at:{ x:DEPOT.right-a,z:DEPOT.far+b } }));
export const NEAR = 3; const REACH = 0.75;
export const boxAt = ({ x,z },done) => BOXES.filter(b=>!done.has(b.id) && Math.hypot(b.x-x,b.z-z)<REACH).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];

// What there is besides the player: the flag of each thing in world/places.js, how many squares of the bag it takes, across and down, and how the hint calls it. In `GOODS` of the boxes is something to sell, in `LEFTS` are left galoshes, one each has what nobody would carry (`JUNK`), and in the rest is nothing.
export const LOOT = { loot_dura:[1,1,'bateriile'],loot_blank:[2,1,'casetele goale'],loot_calc:[1,1,'calculatoru’'],loot_game:[1,2,'jocu’'],loot_karate:[2,1,'caseta cu karate'],loot_walkman:[1,1,'pleieru’'],loot_dryer:[2,2,'uscătoru’'],loot_telly:[3,3,'televizoru’'],loot_galoshes:[2,2,'galoșii'] };
export const LEFT = 'loot_galoshes',GLASS = 'glass',STONES = 'stones',JUNK = [GLASS,STONES],NOTHING = 'nothing',GOODS = 6,LEFTS = 3,BAG = { wide:4,tall:3 };
export const taken = has => Object.keys(LOOT).filter(has), size = id => LOOT[id][0]*LOOT[id][1];
// Where each thing lies in the bag, as { id,x,y }, or null if they do not all fit. The large ones go in first, and what is in there already makes room.
export function pack(things) {
  const full = new Set(), list = [...things].sort((a,b)=>size(b)-size(a)), laid = [];
  const lay = n => {
    if (n===list.length) return true; const id = list[n], [w,h] = LOOT[id];
    for (let y=0;y+h<=BAG.tall;y++) for (let x=0;x+w<=BAG.wide;x++) {
      const cells = Array.from({ length:w*h },(_,i)=>(y+Math.floor(i/w))*BAG.wide+x+i%w); if (cells.some(c=>full.has(c))) continue;
      for (const c of cells) full.add(c); laid.push({ id,x,y }); if (lay(n+1)) return true; laid.pop(); for (const c of cells) full.delete(c);
    }
    return false;
  };
  return lay(0) ? laid : null;
}

// The film lasts `TIME` seconds, and whoever looks for more once the player is found has at least `MORE` of them. In the last `END` one is told.
export const TIME = 110, MORE = 30, END = 15;
// Whatever one does makes noise, and it fills up from 0 to 1: so much a second at a walk, or at once for each box one opens or reaches into, while the television is [loud, quiet]. Whoever runs makes more of it, and so does what is in the bag: a full one rattles by `RATTLE`. Whoever stands still makes none, and it goes down again.
// The first times it is full somebody has heard something, and it begins anew after `SPARED` seconds. After `FILLS` they have to run.
export const FILLS = 3, WALKED = [0.15,0.9], SHAKEN = [0.45,1], REACHED = [0.15,0.5], RATTLE = 0.6, CALMS = 0.2;
const LOUD = [4,7], QUIET = [3,4.5], PACE = 1.35, STILL = 0.25, SPARED = 0.8;
export function createSearch(chance = Math.random) {
  const within = ([a,b]) => a+(b-a)*chance(), right = NEAR+Math.floor((BOXES.length-NEAR)*chance()); let loud = true, turns = within(LOUD), left = TIME, noise = 0, fills = 0, bag = 0, told = false, spared = 0;
  // Every box is closed at first, and anything may be in any of them. `emptied` are those out of which something was taken.
  const draw = list => list.splice(Math.floor(list.length*chance()),1)[0], things = Object.keys(LOOT).filter(id=>id!==LEFT), others = BOXES.map(b=>b.id).filter(id=>id!==right), holds = BOXES.map(()=>NOTHING), shaken = new Set(), emptied = new Set();
  holds[right] = null; for (const id of [...Array.from({ length:GOODS },()=>draw(things)),...Array(LEFTS).fill(LEFT),...JUNK]) holds[draw(others)] = id;
  const calm = () => { loud = true; turns = within(LOUD); noise = 0; }, loudly = ([over,alone]) => (loud ? over : alone)*(1+RATTLE*bag);
  return { shaken,emptied,right,holds,calm,get loud() { return loud; },get noise() { return Math.min(1,noise); },get fills() { return fills; },get left() { return Math.max(0,left); },
    // How full the bag is, 0 to 1.
    carry(share) { bag = share; },more() { calm(); left = Math.max(left,MORE); },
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
