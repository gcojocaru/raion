// The depot of chapter 3 in numbers, and who stands where while the chapter goes on. It is in the other quarter, La Macara (quarter.js), where one goes by trolleybus. No page or renderer here.
import { holds } from '../talk.js';

// The row of garages of the first yard (district.js), with the doors towards it. In the other quarter one from the same works stands at the same spot, without the last garage, because a drive goes by there: `THERE` is its middle.
// The depot is behind the third one from the left and goes on behind the next two, because somebody has cut out the walls between them.
export const ROW = { x:-31,z:40.6,count:8,wide:3.12,deep:5.6 }, doorAt = n => ROW.x+((ROW.count+1)/2-n)*ROW.wide, THERE = { ...ROW,x:ROW.x+ROW.wide/2,count:ROW.count-1 };
export const GATE = { x:doorAt(3),z:37.75,half:1.3,tall:2.05 }, BAYS = [3,4,5].map(doorAt);
// Its floor is a slab, because the ground goes on under it and would show through. The room and the quarter are never drawn together. One goes from one to the other in the dark (break-in.js).
export const DEPOT = { left:doorAt(5)-1.5,right:doorAt(3)+1.5,far:37.95,near:43.2,height:0.04,tall:2.2 };
export const inDepot = ({ x,z }) => x>DEPOT.left-0.2 && x<DEPOT.right+0.2 && z>DEPOT.far-0.2 && z<DEPOT.near+0.2;

// What stands in it, as whoever has just come in sees it: so far to the right from the wall on the left, so far in from the door, how wide, how deep and how high. The boxes stand on pallets in two rows that reach from one wall
// almost to the other, so the way to the last garage goes to and fro between them, and over the low ones one can look.
const put = (u,v,w,d,h) => ({ x:DEPOT.right-u-w/2,z:DEPOT.far+v+d/2,w,d,h });
export const STACKS = [put(2.95,0.03,0.95,3.5,1.85),put(5.35,1.57,0.95,3.65,1.7),put(7.8,0.03,0.9,2.3,1.05),put(8.5,3.95,0.7,1.25,0.8),put(0.04,1.9,0.55,0.95,0.6)];
export const SHELVES = put(0.05,4.83,2.4,0.4,1.7), TYRES = put(2.5,4.6,0.62,0.62,0.75), BUCKET = put(5.02,3.35,0.3,0.3,0.28);
const { left:L,right:R,far:F,near:N } = DEPOT, wall = (x0,x1,z0,z1) => ({ x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,turn:0,tall:true }), box = ({ x,z,w,d,h }) => ({ x,z,w,d,turn:0,tall:h>1.4 });
export const depotSolids = [wall(L-1,L,F-1,N+1),wall(R,R+1,F-1,N+1),wall(L-1,R+1,F-1,F),wall(L-1,R+1,N,N+1),...[...STACKS,SHELVES,TYRES,BUCKET].map(box)];

// Where the player is once the picture has been dark, on either side of the door. Heading 0 looks along -z, into the quarter.
export const PASS = { in:{ x:GATE.x,z:DEPOT.far+0.7,heading:Math.PI },out:{ x:GATE.x,z:GATE.z-1,heading:0 } };
export const atGate = ({ x,z }) => Math.abs(x-GATE.x)<1.1 && z>GATE.z-1.6 && z<DEPOT.far+1.1;

// What lights it: there has never been a lamp in here. The street comes in through the cracks of the door, and a little of the sky under the roof at the back. [where, by day, after dark, its colours], and `street` for what goes out with the lamps outside.
export const CRACKS = [{ at:[GATE.x,0.8,F+0.45],day:4,dark:4,tones:['#c9d3d8','#ffb468'],street:true },...BAYS.map(x=>({ at:[x,DEPOT.tall-0.25,N-0.35],day:2.2,dark:0.9,tones:['#c9d3d8','#8fa9c4'] }))];

// [name, when, x, z, heading, what they do, more]. The last one that holds counts, and whoever has none stands where the editor put them, like in the shop (shop-plan.js). First they wait under the roof of the stop, and once the hero has the key they are ahead of him, before the garage.
export const PLAYER = { x:11.12,z:-40.35 }, LISTENER = { x:11.9,z:-40.55,height:5.1 }, GOODS = { x:-35.2,z:60.8,w:1.7,d:0.95,turn:-Math.PI/2 };
export const round = (x,z) => Math.atan2(x-PLAYER.x,z-PLAYER.z);
// At home Vadic is in tapoci: he was locked in for the night.
const MACARA = { place:'quarter' }, HOME = { height:5.1,wears:{ footwear:'shoes',shoes:'#8a3b2e',hat:'none' } };
const SEATS = [['Vadic','depot_plan',12.5,43.1,3,'cross'],['Jora','depot_plan',14.9,43.1,-2.9,'behind'],['Vadic','key_again',-24.1,36.9,0.5,'squat',MACARA],['Jora','key_again',-28.35,36.7,-0.35,'behind',MACARA],
  // Inside, Vadic listens to the telenovela, and Jora watches the quarter through the crack of the door.
  ['Vadic','depot_go',DEPOT.right-2.5,DEPOT.far+0.6,-1.9,'cross',MACARA],['Jora','depot_go',DEPOT.right-0.45,DEPOT.far+0.5,0.3,'behind',MACARA],
  // From the garage they run to the stop (chase.js), and catch their breath there.
  ['Vadic','guard_saw',20.3,43.9,1.3,'hips',MACARA],['Jora','guard_saw',21.5,43,1.4,'behind',MACARA],
  // In the evening they knock at flat 79 and then squat round the player, and in the morning they sell what was in the bag.
  ['Vadic','knock&!let_in',8.75,-31.6,0.1,'warm',HOME],['Jora','knock&!let_in',7.95,-31.35,-0.35,'behind',HOME],['Vadic','let_in&!listened',10.42,-40.15,round(10.42,-40.15),'squat',HOME],['Jora','let_in&!listened',11.2,-39.5,round(11.2,-39.5),'squat',HOME],
  ['Vadic','slept&wares',GOODS.x-1.15,GOODS.z-0.35,-1.6,'hips',{ place:'bazaar' }],['Jora','slept&wares',GOODS.x-1.2,GOODS.z+0.6,-1.5,'behind',{ place:'bazaar' }]];
// Where the hero is at the stop when nobody has run there with him.
export const ARRIVED = { x:18.1,z:43,heading:1.3 };
// `PLAYER` is where the player stands on the floor of flat 79, `LISTENER` where the hero squats before it, and `GOODS` the sheet on the ground of the bazaar with what was in the bag.
// Down from the landing below flat 79 and out by the door, then across the yard to the stop, clear of what stands there and round the shelter.
const DOWN = [[8.8,-28.2],[8.8,-31.9],[6.45,-32.1],[6.45,-27.6],[7.5,-25.4],[7.5,-20.6],[8,42.2],[9.8,44]].map(([x,z])=>({ x,z }));
// The person as they are at this point of chapter 3: a copy with another place, or the same. `place` is the stop of the trolleybus where they are, if it is not the yard. From the stairs they run there (ambush.js).
export function posted(person,story) {
  const seat = person.chapter===3 && SEATS.findLast(([name,when])=>name===person.name && holds(when,story)); if (!seat) return person;
  const [,,x,z,turn,act,{ place,height,wears } = {}] = seat;
  // It is almost eight, and they have gone home.
  if (story.has('keep') && (!place || place===MACARA.place) && !height) return { ...person,height:undefined,if:'!depot_plan' };
  return { ...person,x,z,turn,act,height,...(place && { place }),...(wears && person.name==='Vadic' && { look:{ ...person.look,...wears } }),...(person.height ? { way:DOWN } : {}) };
}
