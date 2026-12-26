// The inside of the shop in numbers, and who stands where while chapter 2 goes on. No page or renderer here.
import { SILL } from './race-plan.js';
import { holds } from '../talk.js';

// The building from outside (district.js), and the room in it, right behind the front wall: the street door is in the wall at `left`, the counter runs along the one at `right`. What is left of the building are rooms for Iurii alone: one sees into the store behind the counter (shop-back.js), and the other door is shut.
// The two are never drawn together. One goes from one to the other through the shut door, in the dark (shopping.js).
export const HOUSE = { left:39,right:49,far:5.5,near:28.5 }, ROOM = { left:39.45,right:46.1,far:11.6,near:21.9,height:SILL,tall:3.1 };
// The windows, [z, width], from `LOW` to `TOP` above the ground: the same from both sides. The second one is of a back room.
export const WINDOWS = [[14.4,4.6],[24.8,4.6]], LOW = 1.05, TOP = 3.05;
// The counter goes on as a flap that one can lift and the booth of the till, up to the wall, so nobody but Iurii gets behind it.
export const COUNTER = { x:44.3,z:15.45,w:0.62,d:7.7 }, FLAP = { x:44.3,z:19.8,w:0.62,d:1 }, TILL = { x:44.3,z:21.1,w:0.62,d:1.6 }, SHELF = { x:45.9,z:15.7,w:0.4,d:7 };
// The scales on it (scales.js): their middle, and along the counter from there the tray, the neck of the head and the plate for the weights, whose top is so high above the board. The block is what the other weights stand in.
export const SCALES = { x:44.3,z:18.57,tray:-0.1625,neck:0.1,plate:0.25,top:0.134,block:[0.555,0.08] };
// Beside the paws of the cat that sleeps on the scales, in the world: where one leaves a slice of sausage (../sausages.js).
export const SLICE_AT = [44.15,ROOM.height+0.98+SCALES.top+0.002,SCALES.z+SCALES.tray+0.12];
// The two doors to the back, by their middle: the open one in the wall at `right`, and the shut one in the wall at `near`. Then the store, and the bulb in it.
export const BACKDOOR = 19.82, WC = 40.6, STORE = { left:46.2,right:48.7,far:17.2,near:22.4,bulb:[47.5,SILL+2.2,20.6] };
// Where the goods stand on it: the height of the board and z. Their names are on its edge (shop-clutter.js).
export const SPOTS = { carpet:[1.865,14.3],runner:[1.865,15.35],cloth:[1.865,16.03],blanket:[1.365,14],thermos:[1.365,14.6],tin_taken:[1.365,15.3],kilo:[1.365,15.7],glasses:[1.365,16.15] };
export const RACK = { x:39.7,z:17.85,w:0.45,d:1.9 }, COOLER = { x:42.5,z:21.4,w:1.6,d:0.95 }, CRATES = { x:39.85,z:12.75,w:0.7,d:0.6 }, EMPTIES = { x:40.15,z:11.9,w:1.25,d:0.5 }, CASE = { x:42.5,z:11.88,w:2.4,d:0.5 };
export const inShop = ({ x,z }) => x>ROOM.left-0.2 && x<ROOM.right+0.2 && z>ROOM.far-0.2 && z<ROOM.near+0.2;
const box = ({ x,z,w,d },tall = false) => ({ x,z,w,d,turn:0,tall }), wall = (x0,x1,z0,z1) => ({ x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,turn:0,tall:true }), { left:L,right:R,far:F,near:N } = ROOM;
export const shopSolids = [wall(L-1,L,F-1,N+1),wall(R,R+1,F-1,N+1),wall(L-1,R+1,F-1,F),wall(L-1,R+1,N,N+1),box(COUNTER),box(FLAP),box(TILL),box(SHELF,true),box(RACK,true),box(COOLER),box(CRATES),box(EMPTIES),box(CASE,true)];

// What lights the room: the bulb, and the day in the window and over the door.
export const BULB = [42.6,SILL+2.35,16.9], DAYLIGHT = [[40.2,SILL+1.75,WINDOWS[0][0]],[40.1,SILL+2.2,20.1]];

// Heading 0 looks along -z, and these are the other three.
const E = -Math.PI/2, W = Math.PI/2, S = Math.PI;
// Where the player comes in, and where they are once the picture has been dark: by the flag that was set.
export const ARRIVE = { door:{ x:40.4,z:20.1,heading:E },out:{ x:37.6,z:20.1,heading:W },served:{ x:36.2,z:20.6,heading:1.9 },home:{ x:4.1,z:-19.7,heading:-0.4 } };
// The way round the shop to its back, for a whole raion.
const ROUND = [[35.6,29.8],[50.8,30.2]].map(([x,z])=>({ x,z }));
// Up the stairs from the door of 79, for somebody whose knees hurt.
const UPSTAIRS = [[8.75,-31.2],[8.75,-27.4],[6.4,-27.4],[6.4,-31.2]].map(([x,z])=>({ x,z }));
// [name, when, x, z, heading, what they do, the way there, whether they take their time]. The last one that holds counts, and whoever has none stands where the editor put them.
const SEATS = [
  // Once she has said why she came she goes home.
  ['Tanti Liuba','sugar_wanted',6.6,-31.9,Math.PI,'stand',UPSTAIRS,true],
  // In the queue outside: whoever was let through stands by her Andrei, at the wall.
  ['Ira','ira_ahead',42.98,5.14,-0.6,'talk'],
  // The queue along the counter: the bag, its neighbour, the one with the notebook, and then all those who are not in a queue.
  ['Iurii','inside',45.15,17.2,W,'hips'],['Tanti Valentina','inside',43.4,16.1,E,'cross'],['Moș Grigore','inside',42.5,18.9,1.9,'stand'],['Lena','inside',42.3,15.1,-1.2,'seeds'],
  ['Bădia Vasile','inside',42.1,16.9,2.2,'hips'],['Vitalik','inside',40.6,16.6,-1.8,'pockets'],['Marcel','inside',41.2,15.9,-1.9,'pockets'],['Natașa','inside',41.3,14.3,-2.2,'stand'],['Pavel Ivanovici','inside',40.4,14.9,-2,'behind'],
  ['Galina, poștărița','inside',43.1,13.9,-2.4,'stand'],['Andrei','inside',40.8,13.2,E,'watch'],['Ira','inside',41.6,13.2,W,'talk'],['Sandu','inside',40.4,18.2,E,'squat'],
  // In front of it the rain is over.
  ['Sandu','served',37.7,21.9,W,'squat'],['Iurii','served',37.9,18.6,W,'smoke'],['Tamara','served',34.9,16.4,1.2,'stand'],['Marcel','served',32.4,16.9,-2.3,'pockets'],['Tanti Liuba','served',34.2,19.4,-1.8,'cross'],
  // All of them have heard that there are potatoes.
  ...[['Bădia Vasile',51.2,24.6],['Vitalik',51.6,23.4],['Natașa',50.6,25.4],['Galina, poștărița',51.8,25.8],['Pavel Ivanovici',50.8,27],['Marcel',50.4,22.4]].map(([name,x,z])=>[name,'sugar&potatoes',x,z,0,'stand',ROUND]),
  ['Tanti Liuba','home',4.83,-21.45,-1.57,'sit'],
  // The chapter is over, the shop is open, and Iurii is back behind the counter.
  ['Iurii','chapter_two',45.15,17.2,W,'hips']
];
// Those whom the rain has had since four. Sandu sat under the canopy.
export const SOAKED = ['Bădia Vasile','Galina, poștărița','Pavel Ivanovici','Marcel','Tanti Valentina','Moș Grigore','Andrei','Vitalik','Natașa','Lena'];
const soak = c => '#'+[1,3,5].map(i=>Math.round(0.5*parseInt(c.slice(i,i+2),16)).toString(16).padStart(2,'0')).join('');
const wet = look => ({ ...look,...Object.fromEntries(['hatColour','jacketColour','trousers'].filter(k=>look[k]).map(k=>[k,soak(look[k])])) });

// The person as they are at this point of the story: a copy with another place, or the same.
export function placed(person,story) {
  if (person.chapter!==2 || !holds(person.if,story)) return person;
  const seat = SEATS.findLast(([name,when])=>name===person.name && holds(when,story)); if (!seat) return person;
  const [,,x,z,turn,act,way,slowly] = seat, look = SOAKED.includes(person.name) ? wet(person.look): person.look;
  return { ...person,x,z,turn,act,look,way,slowly };
}
