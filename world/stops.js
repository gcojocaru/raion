// The stops of trolleybus 7 in numbers: how they are called on the board at the stop (ride.js), and what lies between the road and the two places on its other side. No page or renderer here.
import { STOP } from './timetable.js';
import { BOUNDS as BAZAAR } from './bazaar-plan.js';
import { BOUNDS as DISCO } from './disco-plan.js';
import { BENCH } from './seats.js';

// In the order in which it comes to them. `hour` is the hour that belongs to a place, whatever it is elsewhere.
export const STOPS = [
  { id:'yard',name:'Acasă',says:'Înapoi, în ograda ta' },
  { id:'bazaar',name:'La bazar',says:'Blugi, casete și tăt ce-a încăput într-o geantă' },
  { id:'disco',name:'Casa de Cultură',says:'Vineri seara îi discotecă',hour:'night' },
  { id:'quarter',name:'La Macara',says:'Cîteva stații mai încolo' }
];
// Where one stands after getting off in the yard, beside the shelter and not before its wall.
export const OFF = { x:9.2,z:43.4,heading:-0.1 };

// The bazaar and the House of Culture lie south of the road, so there the whole line is turned round by half a turn and stops on their side. `turn` is the sum of two points that change places.
const MIDDLE = 48.4, turned = at => [at+STOP,2*MIDDLE];
export const across = ([a,b],{ x,z }) => ({ x:a-x,z:b-z });
// The shelter of a stop as walk.js wants it: the wall behind and the one at the side, the bench, the post of the roof and that of the sign. `overThere` turns it round.
export const shelterSolids = (x,z) => [{ x,z:z-0.9,w:6.4,d:0.4,turn:0,tall:true },{ x:x-3.05,z,w:0.3,d:1.6,turn:0,tall:true },{ x:x-0.1,z:z-0.45,w:4,d:0.5,turn:0,seat:{ ...BENCH,long:1.67 } },{ x:x+3,z:z+1.2,r:0.08 },{ x:x+4.5,z:z+1.6,r:0.06 }];
export const overThere = (at,s) => ({ ...s,...across(at,s),...(s.r===undefined && { turn:s.turn+Math.PI }) });
// `edges` is how far one can go. `trees` are [x, z, size, model, width] as in district.js, `blocks` as in blocks.js, none of them on the road, and `ways` what is paved, [colour, x, z, width, depth]: red is asphalt, green worn earth and blue slabs.
const EDGE = 51.9;
export const SIDES = {
  bazaar:{ turn:turned(-39),looks:-0.95,sign:'BAZAR',edges:{ ...BAZAAR,left:-52,far:EDGE },seed:77,
    blocks:[[0,-30,72,9,0],[-58,4,72,5,Math.PI/2],[70,4,72,9,-Math.PI/2]],
    ways:[['#f00',-340,44.5,680,7],['#f00',-50,64.4,12,4.2],['#f00',-50,50,5,18.6],['#0f0',-60,54,110,4],['#0f0',-60,75,110,3],['#00f',-46,52,12,3.4]],
    trees:[[-30,56,1.6,2,1],[-12,56.5,1.4,2,1],[8,56,1.7,2,1],[27,56.4,1.5,2,1],[-38,76.4,1.8,2,1],[-21,76.6,1.5,2,1],[-3,76.2,1.7,2,1],[17,76.8,1.6,2,1],[35,76.4,1.5,2,1],[-50.6,60,1.6,2,1],[-47,73,1.4,2,1]] },
  // Beyond the fence beside the house nothing is, and a car stands where it ends at the road.
  disco:{ turn:turned(71),looks:0.5,sign:'CASA DE CULTURĂ',edges:{ ...DISCO,left:50,far:EDGE },seed:91,parked:{ x:86.6,z:52.6,turn:Math.PI/2+0.05,colour:'#5c6b45' },
    blocks:[[70,22,72,9,0],[34,83,54,5,Math.PI/2],[134,83,54,5,-Math.PI/2]],
    ways:[['#f00',-340,44.5,680,7],['#f00',48,50,5,42],['#0f0',40,54,80,3],['#0f0',40,88,80,3],['#00f',63.5,52,14,3.6]],
    trees:[[56,55.6,1.6,2,1],[65.2,55.9,1.4,2,1],[77.2,55.5,1.7,2,1],[84,55.4,1.5,2,1],[54,64,1.6,2,1],[53,76,1.8,2,1],[57,87.4,1.5,2,1],[67,88,1.7,2,1],[77,87.6,1.6,2,1],[92,55,1.5,2,1],[104,54.8,1.7,2,1]] }
};
// One looks where the way goes on, `looks` to the left of straight ahead: the gate of the bazaar is round the corner to the right, and the lights of the disco are on the left.
export const landing = ({ turn,looks }) => ({ ...across(turn,OFF),heading:Math.PI+looks,height:0,speed:0 });
