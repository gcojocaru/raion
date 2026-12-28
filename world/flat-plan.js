// Flat 79, the hero's own. Its place in the world is HOME (stair-plan.js), right behind the block, because the block has no room for it inside.
// Seen from the front door: `a` runs to the right, `b` towards the windows. Metres.
import { HOME, ENTRY, BACK, BASE, FLOOR, WINDOW } from './stair-plan.js';
import { EDGE } from './seats.js';

export const TALL = 2.6, HEAD = 2.05, DEEP = 5.4;
export const ROOMS = { hall:[1.7,2.8,0,2.8],store:[0,1.6,2,2.8],bath:[0,1.6,0,1.9],kitchen:[0,2.8,2.9,DEEP],living:[2.9,6.1,0,DEEP],bedroom:[6.2,8.8,1.5,DEEP] };
export const WINDOWS = [1.4,4.5,7.5], GLASS = { half:0.775,sill:0.85,top:2.3 };
// Holes in the walls: a0, a1, b0, b1, bottom, top.
export const DOORS = [[1.6,1.7,2,2.8,0,2.1],[1.6,1.7,0.95,1.7,0,HEAD],[2.8,2.9,1.3,2.15,0,HEAD],[1.85,2.65,2.8,2.9,0,HEAD],[6.1,6.2,1.75,2.55,0,HEAD]];
const GAPS = [...DOORS,...WINDOWS.map(a=>[a-GLASS.half,a+GLASS.half,DEEP,DEEP+0.3,GLASS.sill,GLASS.top])];

// Which way a thing looks: into the flat, back at the front door, right or left.
const IN = Math.PI, OUT = 0, RIGHT = Math.PI/2, LEFT = -Math.PI/2;
// What stands on the floor: a, b, width, depth, way.
export const THINGS = {
  coats:[1.02,2.13,1.1,0.26,IN],
  tub:[0.8,0.35,1.6,0.7,IN],toilet:[0.31,1.35,0.38,0.62,RIGHT],basin:[1.08,1.71,0.5,0.38,OUT],
  stove:[0.3,3.8,0.5,0.58,RIGHT],sink:[0.28,4.37,0.6,0.55,RIGHT],dining:[2.49,4.6,0.95,0.6,LEFT],stool:[2.5,3.84,0.34,0.34,OUT],
  sofa:[3.36,3.75,1.95,0.9,RIGHT],table:[3.85,0.26,0.95,0.46,IN],
  bed:[8.06,2.49,1.44,1.96,IN],wardrobe:[8.51,4.68,1.3,0.56,LEFT]
};

// The light switches: a, b and the way each looks. The one for the bath is outside its door, as in every flat. The alcove with the coats is lit from the hall.
export const SWITCHES = [['hall',2.8,0.35,LEFT],['bath',1.7,1.88,RIGHT],['kitchen',2.8,3.15,LEFT],['living',2.9,2.38,RIGHT],['bedroom',6.2,1.595,RIGHT]].map(([room,a,b,turn])=>({ room,a,b,turn }));

// The clock, across from the bed: whoever sits up in it sees the time.
export const CLOCK = { a:6.2,b:3.74,turn:RIGHT,y:1.72 };
// The posters over the bed, none quite straight: which picture of posters.jpg, a, b, way, height of the middle, width, height, tilt, and whether pins hold it or tape.
export const POSTERS = [['bruce',0,8.8,2.8,LEFT,1.6,0.62,0.8,0.02,true],['nirvana',1,7.72,1.5,IN,1.6,0.53,0.8,-0.026,false],['boys',2,8.38,1.5,IN,1.64,0.6,0.92,0.014,false]]
  .map(([id,n,a,b,turn,y,w,h,tilt,pins])=>({ id,n,a,b,turn,y,w,h,tilt,pins }));
// A carpet from the bazaar on the wall beside the bed (../carpets.js). It covers the mark of the picture that hung there, and the poster, which then hangs beside the clock (`BESIDE`). The small carpet lies where one gets out of bed.
export const CARPET_AT = { a:8.799,b:2.78,turn:LEFT,y:1.49,w:1.96,h:1.3 }, BESIDE = { a:6.2,b:3.15,turn:RIGHT }, RUG_AT = { a:6.76,b:2.9,turn:RIGHT,w:0.75,d:1.4 };
export const postersWith = carpet => carpet ? POSTERS.map(p=>p.id==='bruce' ? { ...p,...BESIDE } : p) : POSTERS;

// Every room has walls of its own, half as thick as the partition, so that each side has its own wallpaper.
export const WALLS = Object.entries(ROOMS).flatMap(([room,[a0,a1,b0,b1]])=>{
  const list = [];
  for (const [across,at,way,from,to] of [[true,a0,-1,b0,b1],[true,a1,1,b0,b1],[false,b0,-1,a0,a1],[false,b1,1,a0,a1]]) {
    const deep = [at,at+way*(at===DEEP ? 0.3 : 0.05)].sort((x,y)=>x-y);
    const put = (s,e,...y) => { if (e>s && y[1]>y[0]) list.push({ room,a:across ? deep : [s,e],b:across ? [s,e] : deep,y }); };
    const gaps = GAPS.map(g=>across ? g : [g[2],g[3],g[0],g[1],g[4],g[5]]).filter(([c0,c1,g0,g1])=>at>=c0 && at<=c1 && g0<to && g1>from);
    let s = from;
    for (const [,,g0,g1,low,high] of gaps.sort((x,y)=>x[2]-y[2])) { put(s,g0,0,TALL); put(g0,g1,0,low); put(g0,g1,high,TALL); s = g1; }
    put(s,to,0,TALL);
  }
  return list;
});

export const place = (a,b) => [HOME.left+a,HOME.near-b];
// What one can do in the bathroom: a, b and the way each looks, for eggs.js.
export const BATHING = [['toilet',0.34,1.35,RIGHT],['basin',1.08,1.71,OUT],['tub',0.6,0.3,IN],['news',0.5,1.9,OUT]].map(([id,a,b,turn])=>({ id,a,b,turn }));

// What one can sit on at home (seats.js): on the sofa on either cushion, on the stool with the back to the wall and the table at one's elbow, and on the bed on the side one gets out on, below the pillows.
const SOFT = {
  sofa:{ high:0.45,back:-0.16,spots:[-0.425,0.425],apart:0.6,does:'așază-te pe divan' },stool:{ high:0.455,back:0,spots:[0],turn:LEFT-OUT,does:'așază-te pe taburetcă' },
  bed:{ high:0.5,back:EDGE-THINGS.bed[2]/2,spots:[-0.5,0],turn:LEFT-IN,does:'așază-te pe pat' }
};
const solid = (a,b,w,d,turn = 0) => { const [x,z] = place(a,b); return { x,z,w,d,turn,tall:true }; };
export const flatSolids = [...WALLS.filter(w=>!w.y[0]).map(({ a,b })=>solid((a[0]+a[1])/2,(b[0]+b[1])/2,a[1]-a[0],b[1]-b[0])),...Object.entries(THINGS).map(([name,t])=>({ ...solid(...t),...(name in SOFT && { seat:SOFT[name] }) }))];

// What hangs on a wall within `reach` and is looked at. It has to face the walker, so none is reached through its own wall.
function seenAt(list,{ x,z },yaw,reach,most) {
  let best = null;
  for (const one of list) {
    const [sx,sz] = place(one.a,one.b), dx = sx-x, dz = sz-z, far = Math.hypot(dx,dz), facing = -(dx*Math.sin(one.turn)+dz*Math.cos(one.turn)), look = far && -(dx*Math.sin(yaw)+dz*Math.cos(yaw))/far;
    if (far<reach && facing>0.1 && look>most) { best = one; most = look; }
  }
  return best;
}
export const switchAt = (who,yaw) => seenAt(SWITCHES,who,yaw,1.3,0.75);
// The bed keeps one away from the posters, so they are seen from further off, but only from the bedroom.
export const posterAt = (who,yaw,carpet) => who.x>place(ROOMS.bedroom[0],0)[0] ? seenAt(postersWith(carpet),who,yaw,2.7,0.9) : null;
export const carpetAt = (who,yaw) => who.x>place(ROOMS.bedroom[0],0)[0] ? seenAt([CARPET_AT],who,yaw,2.5,0.85) : null;

// Where a nail goes into the wall of the living room, for the pictures from the Smena: beside the door of the bedroom, and beside the table.
export const NAILS = [[6.1,3.1,LEFT,1.62],[6.1,3.58,LEFT,1.55],[6.1,4.06,LEFT,1.64],[4.72,0,IN,1.6],[5.15,0,IN,1.66],[5.58,0,IN,1.58]].map(([a,b,turn,y])=>({ a,b,turn,y }));
export const nailAt = (who,yaw) => { const a = who.x-HOME.left; return a>ROOMS.living[0] && a<ROOMS.living[1] ? seenAt(NAILS,who,yaw,1.5,0.82) : null; };

// The nail for the smoked sausage, in the corner of the kitchen beside the stove (../sausages.js).
export const RING_AT = { a:0.95,b:ROOMS.kitchen[2],turn:IN,y:1.78 };
export const ringNear = (who,yaw) => who.z<place(0,ROOMS.kitchen[2])[1] && !!seenAt([RING_AT],who,yaw,1.5,0.84);

// The galoshes stand on a newspaper under the coats, the toes inwards (../galoshes.js). The switch of the bath is beside them: what one looks at more directly counts.
// The window on the stairs that has no glass, on the first floor: the middle of the hole, the floor before it, and how one looks at it from close by.
const HOLE = { x:ENTRY.x-0.28,y:BASE+FLOOR+1.33,z:ENTRY.z-WINDOW.depth+0.05-0.069 };
export const PANE_AT = { ...HOLE,floor:BASE+FLOOR,sees:{ eye:[HOLE.x+0.34,HOLE.y+0.22,HOLE.z-1.5],aim:[HOLE.x+0.03,HOLE.y-0.03,HOLE.z],fov:46 } };
export const SHOES_AT = { a:1.93,b:0.6,turn:Math.PI/2 };
export const GALOSHES_AT = { a:1.33,b:2.42,turn:RIGHT };
export const galoshesNear = (who,yaw) => who.x<place(ROOMS.hall[1],0)[0] && seenAt([GALOSHES_AT,...SWITCHES],who,yaw,1.4,0.84)===GALOSHES_AT;

// The heights in pencil on the frame of the kitchen door, seen only from the hall. The switch of the kitchen is close behind them: what one looks at more directly counts.
export const PENCIL = { a:2.68,b:2.8,turn:OUT };
export const pencilAt = (who,yaw) => who.x<place(ROOMS.hall[1],0)[0] && seenAt([PENCIL,...SWITCHES],who,yaw,1.3,0.9)===PENCIL;

// What the hero looks at half asleep, for eggs.js: the side of the bed one gets out on, the clock and the calendar in the hall. Each only from its own room, the bed only by looking down, because a poster hangs over it, and the calendar only by not looking down, because the switch is under it.
export const CALENDAR = { a:1.7,b:1.8825,turn:RIGHT,y:1.73 };
export function drowsyAt(who,yaw,pitch) {
  const a = who.x-HOME.left; return a<ROOMS.hall[1]+0.1 ? pitch<0.2 && seenAt([CALENDAR],who,yaw,1.35,0.8) ? 'calendar' : null : a>ROOMS.bedroom[0] ? seenAt([{ ...CLOCK,id:'clock' },...(pitch>0.25 ? [{ id:'bed',a:7.35,b:2.7,turn:LEFT }] : [])],who,yaw,1.6,0.8)?.id ?? null : null;
}

// Beside the bed, wherever one could also sit down on it.
export const bedAt = ({ x,z }) => { const [bx,bz] = place(7.35,2.7); return x>place(ROOMS.bedroom[0],0)[0] && Math.hypot(x-bx,z-bz)<1.5; };
// The doors of the wardrobe, for who stands before it in the bedroom.
const [closetA,closetB,,closetD,closetTurn] = THINGS.wardrobe, CLOSET = { a:closetA-closetD/2,b:closetB,turn:closetTurn };
export const closetAt = (who,yaw) => who.x>place(ROOMS.bedroom[0],0)[0] && !!seenAt([CLOSET],who,yaw,1.3,0.75);

// Where the alarm clock from the bazaar goes: on the kitchen table, beside the candle and turned towards the room (../alarm.js).
// The room of the flat somebody is in, by whose switch its lamp goes on.
export const roomOf = ({ x,z }) => { const a = x-HOME.left, b = HOME.near-z, [name] = Object.entries(ROOMS).find(([,[a0,a1,b0,b1]])=>a>=a0 && a<=a1 && b>=b0 && b<=b1) ?? []; return name==='store' ? 'hall' : name; };
// The coffee set on the same table: its own middle is that of the table, and `SAUCERS` are where the six stand there, past the clock, the candle and the glasses. The sixth has no cup.
export const COFFEE_AT = (([a,b,,,turn],[x,z])=>({ x,z,y:0.7485,turn }))(THINGS.dining,place(THINGS.dining[0],THINGS.dining[1])), SAUCERS = [[-0.08,0.14],[0.065,0.2],[0.38,0.02],[0.37,-0.19],[0.22,-0.2],[-0.24,0.18]];
// The red telephone on the floor of the hall, under the three sockets, and the middle of the board over the tub.
export const PHONE_AT = { a:2.63,b:0.8 }, DARK = { a:THINGS.tub[0],b:THINGS.tub[1] };
// The jar with the flowers, on the sill of the kitchen.
export const JAR_AT = { a:WINDOWS[0]+0.4,b:DEEP };
export const ALARM_AT = (([a,b,,,turn],x,z) => { const [X,Z] = place(a,b), c = Math.cos(turn), s = Math.sin(turn); return { x:X+x*c+z*s,z:Z-x*s+z*c,y:0.748,turn:turn+0.25 }; })(THINGS.dining,-0.26,-0.08);
// Where the radio goes: on the table in the living room, beside the candle.
export const RADIO = { a:3.67,b:0.27,y:0.754,turn:IN };
// What comes from the car parts at the bazaar (../spares.js): the dog beside the radio, the horn over the door beside the meter, in place of the bell, and the knob on the chain of the cistern, where its wooden handle was.
export const DOG_AT = { a:3.98,b:0.33,y:0.754,turn:IN-0.35 }, HORN_AT = { x:HOME.door+0.34,y:2.2,z:HOME.near-0.03 }, KNOB_AT = { a:THINGS.toilet[0]-0.2,b:THINGS.toilet[1]+0.255,y:1.224 };
// What comes from the thermos flasks at the bazaar (../kettle.js): the kettle on the burner where the old one stood, the mugs on the sill of the kitchen between the thermos flask and the flowers, and the colander, which is the shade of the lamp from then on.
export const KETTLE_AT = { a:THINGS.stove[0]-0.115,b:THINGS.stove[1]+0.115,y:0.881,turn:RIGHT }, MUGS_AT = [1.14,1.29,1.44,1.59].map(a=>({ a,b:DEEP-0.055,y:GLASS.sill+0.0125 })), SIEVE_AT = { a:1.4,b:4.1,y:1.985 };
// What the lady with the pickles sells (../pantry.js): the jar and the bottle at the two ends of the sill in the kitchen, the tea mushroom in the bedroom, and the recipe on the wall beside the stove.
export const PICKLES_AT = { ...MUGS_AT[0],a:0.785 }, OIL_AT = { ...MUGS_AT[0],a:2.03 }, MUSHROOM_AT = { ...MUGS_AT[0],a:WINDOWS[2]-0.12 }, RECIPE_AT = { a:0.014,b:3.3,y:1.16,turn:RIGHT };
// What the man with the apples sells (../fruit.js): the grapes on a stick across the alcove, the crate on its end at the head of the bed, and the nut on the threshold of the kitchen, in the corner where the door has its hinge. `KITCHEN_DOOR` is that hinge, how the door is folded back, and how far it is turned when it touches the nut.
export const GRAPES_AT = { a:0.36,b:2.4,y:1.78 }, CRATE_TALL = 0.48, CRATE_AT = { a:7.13,b:1.62,y:0,turn:-Math.PI/2 }, KITCHEN_DOOR = { a:1.872,b:2.922,open:Math.PI-0.07,meets:0.94,shuts:0.5 }, NUT_AT = { a:1.892,b:2.889,y:0.0335 };
// What the man with the cabbages sells (../cabbage.js): the head on the sill of the living room between the toys, the bag of sour cabbage in the sink, and the pot of sarmale on the burner beside the kettle.
export const HEAD_AT = { a:WINDOWS[1]+0.16,b:DEEP-0.02,y:GLASS.sill+0.0125 }, SOUR_AT = { a:THINGS.sink[0]+0.02,b:THINGS.sink[1]-0.06,y:0.69 }, SARMALE_AT = { a:THINGS.stove[0]+0.11,b:THINGS.stove[1]-0.115,y:0.881 };
const STOVE = { a:THINGS.stove[0]-0.05,b:THINGS.stove[1],turn:RIGHT }, SILL79 = { a:1.37,b:DEEP,turn:IN+Math.PI };
export const stoveAt = (who,yaw) => who.z<place(0,ROOMS.kitchen[2])[1] && who.x<place(ROOMS.kitchen[1],0)[0] && !!seenAt([STOVE],who,yaw,1.25,0.8);
export const sillAt = ({ x,z },yaw) => { const [sx,sz] = place(SILL79.a,SILL79.b), dx = sx-x, dz = sz-z, far = Math.hypot(dx,dz); return x<place(ROOMS.kitchen[1],0)[0] && far<1.35 && -(dx*Math.sin(yaw)+dz*Math.cos(yaw))/far>0.75; };
// How the radio is heard elsewhere: the sound goes through the doorways, the one nearest to the listener first. From where it seems to come, how far it has gone and through how many.
const [STORE,BATH,HALL,KITCHEN,BEDROOM] = DOORS.map(([a0,a1,b0,b1])=>[(a0+a1)/2,(b0+b1)/2]), WAYS = { living:[],hall:[HALL],bedroom:[BEDROOM],kitchen:[KITCHEN,HALL],bath:[BATH,HALL],store:[STORE,HALL] };
// Without a second place, [x, y, z] in the world, it is the radio that is heard.
export function earshot({ x,z },source) {
  let from = [x-HOME.left,HOME.near-z], far = 0;
  // Each room reaches to the middle of its walls, so in a doorway one is always in one of the two.
  const roomOf = ([a,b]) => Object.keys(ROOMS).find(name=>{ const [a0,a1,b0,b1] = ROOMS[name]; return a>=a0-0.051 && a<=a1+0.051 && b>=b0-0.051 && b<=b1+0.051; }), stands = source ? [source[0]-HOME.left,HOME.near-source[2]] : [RADIO.a,RADIO.b];
  // Every way goes by the living room. The doorways that both ways have at their end are not gone through at all.
  const mine = [...(WAYS[roomOf(from)] ?? [])], its = [...(WAYS[roomOf(stands)] ?? [])]; while (mine.length && its.length && mine.at(-1)===its.at(-1)) { mine.pop(); its.pop(); }
  const way = [...mine,...its.reverse(),stands]; for (const to of way) { far += Math.hypot(to[0]-from[0],to[1]-from[1]); from = to; }
  return { at:place(...way[0]),far,doors:way.length-1 };
}
export const radioAt = (who,yaw) => who.x>place(ROOMS.living[0],0)[0] && !!seenAt([RADIO],who,yaw,1.3,0.75);

// Where the goods of chapter 2 go (goods.js): the room, a, b and how near one has to be. One looks at the place, or stands right by it.
const [tableA,tableB] = THINGS.dining;
export const PLACES = { carpet:['living',ROOMS.living[0],3.76,2.4],tin_taken:['kitchen',0.1,3.17,1.6],thermos:['kitchen',WINDOWS[0]-0.42,DEEP,1.6],blanket:['living',THINGS.sofa[0],THINGS.sofa[1],2],cloth:['kitchen',tableA,tableB,1.6],runner:['hall',2.25,1.68,2],glasses:['kitchen',tableA,tableB,1.6] };
export function reaches({ x,z },yaw,id) {
  const [room,a,b,reach] = PLACES[id], [a0,a1,b0,b1] = ROOMS[room], [px,pz] = place(a,b), dx = px-x, dz = pz-z, far = Math.hypot(dx,dz), at = [x-HOME.left,HOME.near-z];
  return at[0]>a0 && at[0]<a1 && at[1]>b0 && at[1]<b1 && far<reach && (far<0.8 || -(dx*Math.sin(yaw)+dz*Math.cos(yaw))/far>0.5);
}

export const bathAt = (who,yaw) => { const a = who.x-HOME.left, b = HOME.near-who.z; return a<ROOMS.bath[1] && b<ROOMS.bath[3] && a>0 && b>0 ? seenAt(BATHING,who,yaw,1.4,0.75) : null; };

// Where the game begins: beside the bed, with the way to the front door ahead.
const [bedX,bedZ] = place(6.85,3.7);
// Where the head lies on the pillow, and where it is once the hero sits up: x, height over the floor, z.
export const PILLOW = [[7.72,0.84,1.85],[7.62,1.2,2.35]].map(([a,y,b])=>{ const [x,z] = place(a,b); return [x,HOME.height+y,z]; });
export const BEDSIDE = { x:bedX,z:bedZ,height:HOME.height,heading:2.7,yaw:2.7,pitch:0.08 };

// Where the character is made: before the wardrobe, facing the corner by the door. The camera comes in at the window and goes around them into that corner.
const [closetX,closetZ] = place(7.6,4.4);
export const VIEW = [[7,5.2],[6.3,3.8],[6.4,1.75]].map(p=>place(...p));
export const WARDROBE = { x:closetX,z:closetZ,height:HOME.height,heading:Math.atan2(closetX-VIEW[2][0],closetZ-VIEW[2][1]) };

// Both sides of the front door: where one stands after coming through and which way one looks.
const sill = { x:HOME.door,z:ENTRY.z-BACK };
export const INSIDE = { x:HOME.door,z:HOME.near-0.6,height:HOME.height,heading:0 }, LANDING = { x:sill.x,z:sill.z+0.6,height:HOME.height,heading:Math.PI };
export const atDoor = ({ x,z,height }) => Math.abs((height ?? 0)-HOME.height)<0.1 && Math.min(Math.hypot(x-sill.x,z-sill.z),Math.hypot(x-HOME.door,z-HOME.near))<0.85;
