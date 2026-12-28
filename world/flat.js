// Flat 79 from the inside: two rooms, a kitchen and a bath, with only the basics in them. Loaded when its door first opens.
// The plan and what one bumps into are in flat-plan.js. Things are drawn around their own middle and look along +z.
import * as THREE from 'three';
import { Stock, surface } from './stock.js';
import { FITTINGS } from './fittings.js';
import { createCandles } from './candles.js';
import { createBath } from './bathroom.js';
import { createClock } from './clock.js';
import { BEDDING } from './bed.js';
import { DOORWAY, LEAF, GLASS_AT, TACKS } from './doors.js';
import { tin as condensed } from './shop.js';
import { thermos, glasses, portable, roll } from './wares.js';
import { tableCloth } from './oilcloth.js';
import { CLOTHS } from './stall-goods.js';
import { weave } from './weaves.js';
import { TOY_SHAPES, toyMaterials, toysAtHome } from './toys.js';
import { alarmClock, electricMaterials } from './electrics.js';
import { atticMaterials } from './attic.js';
import { atticAtHome } from './attic-home.js';
import { picturesAtHome } from './tools-home.js';
import { toolMaterials } from './tools.js';
import { LOOKS as SHELLS, works } from './cassettes.js';
import { SILL } from '../toys-home.js';
import { GADGETS } from './spares.js';
import { HOLES } from './kitchenware.js';
import { kitchenAtHome } from './kitchen-home.js';
import { pantryAtHome } from './pantry-home.js';
import { fruitAtHome } from './fruit-home.js';
import { cabbageAtHome } from './cabbage-home.js';
import { DOG, HORN, KNOB } from './stall-goods.js';
import { flowerJar } from './flowers.js';
import { ringAtHome } from './sausages.js';
import { galoshesAtHome } from './galoshes.js';
import { createLaying } from './laying.js';
import { carpetsAtHome } from './carpets-home.js';
import { ENTRY, HOME } from './stair-plan.js';
import { PLAYER } from './depot-plan.js';
import { makeTex } from './world-kit.js';
import { ALARM_AT, DOG_AT, HORN_AT, KNOB_AT, KETTLE_AT, JAR_AT, RING_AT, GALOSHES_AT, ROOMS, WALLS, WINDOWS, GLASS, DOORS, THINGS, SWITCHES, POSTERS, CLOCK, CALENDAR, RADIO, PENCIL, TALL, HEAD, DEEP, place, KITCHEN_DOOR } from './flat-plan.js';

const names = Object.keys(ROOMS), f = v => v.toFixed(3), vec = list => `vec${list.length}(${list.map(f)})`;
const table = (type,name,rows) => `const ${type} ${name}[${rows.length}] = ${type}[](${rows.map(vec)});`;
// Where the lamp of each room hangs [a, height, b, strength], the middle of its window, and a candle for when the power goes.
const LAMPS = { hall:[2.25,2.3,1.5,1.5],store:[1.9,2.2,2.4,0.7],bath:[0.8,2.32,0.95,1.5],kitchen:[1.4,2.02,4.1,2.3],living:[4.5,1.98,2.9,3.4],bedroom:[7.4,2.06,3.5,2.1] };
const LOOKS = { kitchen:WINDOWS[0],living:WINDOWS[1],bedroom:WINDOWS[2] };
// Where something on a thing is in the plan, from its place on that thing.
const upon = (name,x,z) => { const [a,b,,,turn] = THINGS[name], c = Math.round(Math.cos(turn)), s = Math.round(Math.sin(turn)); return [a+x*c+z*s,b+x*s-z*c,c]; };
// What whoever lived here before took along, from what it left on the walls: the wall it hung or stood at, from b to b, and from height to height.
const GONE = { carpet:['n3.x>0.5 && here.x<3.0',2.66,4.86,0.7,2.1],piano:['n3.x<-0.5 && here.x>6.0 && here.x<6.2',3.2,4.65,0,1.27],picture:['n3.x<-0.5 && here.x>8.7',2.42,3.22,1.13,2.11],fridge:['n3.x>0.5 && here.x<0.05',2.94,3.48,0,1.4] };
// The tables with a candle: where it stands on them, and how high they are. The wick ends 155 mm above.
const STANDS = { kitchen:['dining',0.15,-0.01,0.745],living:['table',-0.27,0,0.757] };
const CANDLES = Object.fromEntries(Object.entries(STANDS).map(([room,[name,x,z,y]])=>{ const [a,b] = upon(name,x,z); return [room,[a,y+0.155,b]]; })), BURNING = Object.keys(CANDLES);
// Open doors: where, and the rooms on both sides. A dark room gets some light through them.
const PASSAGES = [[2.85,1.72,'hall','living'],[2.25,2.85,'hall','kitchen'],[1.65,1.32,'hall','bath'],[6.15,2.15,'living','bedroom']];
// What stands in the light of a candle and throws a shadow, as boxes: around the middle of a thing, how far aside, how high, how deep.
const BLOCKS = [['dining',0,0,0.475,0.3,0.717,0.745],['stool',0,0,0.17,0.17,0.4,0.455],['stove',0,0,0.25,0.28,0,0.86],['stove',-0.115,-0.115,0.1,0.1,0.88,1.03],['sink',0,0,0.3,0.27,0,0.86],['sink',0,-0.12,0.3,0.14,1.55,2.17],
  ['table',0,0,0.475,0.23,0.726,0.754],['sofa',0,0.05,0.9,0.4,0.1,0.45],['sofa',0,-0.3,0.85,0.09,0.45,0.87]].map(([name,x,z,w,d,y0,y1])=>{
  const [a,b,c] = upon(name,x,z); return [[a,(y0+y1)/2,b],[c ? w : d,(y1-y0)/2-0.004,c ? d : w]];
});
// Shared by everything in the flat: how bright each lamp burns, how each candle does, where the hero stands.
const LIVE = { lights:{ value:new Float32Array(names.length) },fire:{ value:null },who:{ value:new THREE.Vector3() },
  // The bathroom: the colour of what runs, how yellow the toilet is and how much its water moves.
  liquid:{ value:new THREE.Vector3() },bowl:{ value:new THREE.Vector2() },
  // How bright the scale of the radio is, and where its needle stands. It has batteries, so the power does not matter.
  tuned:{ value:0 },dial:{ value:0.62 },
  // How much of the light in the bath comes from the red lantern (../darkroom.js) and not from the bulb.
  safe:{ value:0,wanted:0 },
  // The colander over the lamp of the kitchen: whether it hangs there, how far it has turned and how it leans, and how high the gas burns on the stove (../kettle.js).
  sieve:{ value:new THREE.Vector4() } };
const BATH = names.indexOf('bath'), KITCHEN = names.indexOf('kitchen');

const DECLARE = `
  uniform float lights[${names.length}]; uniform vec4 fire[${BURNING.length}]; uniform vec3 who, liquid; uniform vec2 bowl; uniform float tuned, dial, safe; uniform vec4 sieve;
  const vec3 LUME = vec3(0.11,0.34,0.15);
  ${table('vec3','MID',names.map(n=>{ const [a0,a1,b0,b1] = ROOMS[n]; return [(a0+a1)/2,TALL/2,(b0+b1)/2]; }))}
  ${table('vec3','HALF',names.map(n=>{ const [a0,a1,b0,b1] = ROOMS[n]; return [(a1-a0)/2,TALL/2,(b1-b0)/2]; }))}
  ${table('vec4','LAMP',names.map(n=>LAMPS[n]))}
  ${table('vec2','SKY',names.map(n=>[LOOKS[n] ?? 0,LOOKS[n] ? 1 : 0]))}
  ${table('vec4','CANDLE',names.map(n=>CANDLES[n] ? [...CANDLES[n],BURNING.indexOf(n)+1] : [0,0,0,0]))}
  ${table('vec4','FOOT',Object.values(THINGS).map(([a,b,w,d,turn])=>Math.abs(Math.sin(turn))>0.5 ? [a,b,d/2,w/2] : [a,b,w/2,d/2]))}
  ${table('vec4','PASSAGE',PASSAGES.map(([a,b,from,to])=>[a,b,names.indexOf(from),names.indexOf(to)]))}
  ${table('vec3','BLOCK',BLOCKS.map(b=>b[0]))}
  ${table('vec3','SIZE',BLOCKS.map(b=>b[1]))}
  // How far inside a rectangle, below 0 outside of it.
  float within(vec2 p,vec2 low,vec2 high) { vec2 d = min(p-low,high-p); return min(d.x,d.y); }
  // How much of a candle is seen from here, past the furniture and the hero. The further a shadow falls, the softer it is.
  float seen(vec3 here,vec3 flame) {
    vec3 way = flame-here, turn = 1.0/(way+vec3(1e-5)); float open = 1.0;
    for (int i=0;i<${BLOCKS.length};i++) { vec3 m = turn*(here-BLOCK[i]), k = abs(turn)*SIZE[i], a = -m-k, b = k-m; float in1 = max(max(a.x,a.y),max(a.z,0.0)), out1 = min(min(b.x,b.y),min(b.z,1.0)); open *= 1.0-smoothstep(0.0,0.012+0.05*in1,out1-in1); }
    float t = clamp(dot(who.xy-here.xz,way.xz)/max(dot(way.xz,way.xz),1e-4),0.0,1.0), y = here.y+way.y*t, side = length(here.xz+way.xz*t-who.xy), soft = 0.03+0.07*t;
    float body = length(vec2(side,max(0.0,max(0.2-y,y-1.3)))), head = length(vec2(side,(y-1.62)*0.8));
    return open*mix(1.0,smoothstep(0.19-soft,0.19+soft,body)*smoothstep(0.1-soft*0.7,0.1+soft*0.7,head),who.z);
  }
  // The light of the kitchen through the colander: whole below its rim, and above it a point for each of its holes (HOLES in kitchenware.js).
  vec3 sieved(vec3 light,vec3 way) {
    if (sieve.x<=0.0) return light; vec3 d = normalize(way); float c = cos(sieve.z), s = sin(sieve.z); d.xy = vec2(d.x*c-d.y*s,d.x*s+d.y*c); float up = asin(clamp(d.y,-1.0,1.0)), around = atan(d.z,d.x)+sieve.y;
    float k = clamp(floor((up-${f(HOLES.from)})/${f(HOLES.every)}+0.5),0.0,${f(Math.floor((HOLES.to-HOLES.from)/HOLES.every+1e-6))}), e = ${f(HOLES.from)}+k*${f(HOLES.every)}, n = max(1.0,floor(6.28319*cos(e)/${f(HOLES.apart)})), to = (fract(around/6.28319*n)-0.5)*6.28319/n*cos(e), off = length(vec2(up-e,to));
    return light*mix(1.0,mix(1.0,0.1+2.1*smoothstep(0.058,0.03,off),smoothstep(-0.3,-0.24,up)),sieve.x);
  }
  // Light from one point: what the paint scatters, and the gleam of what is polished.
  vec3 lit(vec3 way,vec3 n,vec3 eye,vec3 paint,float rough) {
    float d = dot(way,way); vec3 l = way/sqrt(d);
    float gleam = pow(max(0.0,dot(normalize(l+eye),n)),mix(220.0,5.0,sqrt(rough)))*(1.0-rough)*(1.0-rough)*step(0.0,dot(l,n));
    return (paint*(0.2+0.8*max(0.0,dot(l,n)))+gleam*0.35)/(0.7+d);
  }`;
// A surface in the flat. Its light is worked out here, room by room, so that a lamp stays behind its walls and costs the yard nothing.
function inside({ age = '',...options }) {
  const { normal,size = 2,depth = 1 } = options;
  return surface({ indoor:true,once:true,strength:1,declare:DECLARE,uniforms:LIVE,...options,age:`
    vec3 here = vec3(vSpot.x-${f(HOME.left)},vSpot.y-${f(HOME.height)},${f(HOME.near)}-vSpot.z), n3 = vOut*vec3(1.0,1.0,-1.0);
    float live = power[${ENTRY.line}];
    ${age}
    // The relief of the photo, which the light below has to know about.
    vec3 n4 = n3; ${normal ? `{ vec2 t = (texture2D(photoBump,at/${size.toFixed(2)}).xy*2.0-1.0)*${f(depth)}; vec3 b = abs(vOut);
      n4 = normalize(vOut+(b.y>0.6 ? vec3(t.x,0.0,t.y) : b.x>b.z ? vec3(0.0,t.y,t.x) : vec3(t,0.0)))*vec3(1.0,1.0,-1.0); }` : ''}
    {
      int room = 0; float near = 1e3;
      for (int i=0;i<${names.length};i++) { float d = length(max(abs(here+n3*0.03-MID[i])-HALF[i],0.0)); if (d<near) { near = d; room = i; } }
      vec3 eye = normalize(cameraPosition-vSpot)*vec3(1.0,1.0,-1.0), corner = 1.0-0.4*(1.0-abs(n3))*exp(-max(HALF[room]-abs(here-MID[room]),0.0)/0.14);
      vec4 lamp = LAMP[room]; vec2 sky = SKY[room]; float shade = corner.x*corner.y*corner.z, on = max(0.0,live)*lights[room];
      // Furniture darkens the floor around its feet.
      if (n3.y>0.9 && here.y<0.03) for (int i=0;i<${Object.keys(THINGS).length};i++) shade *= 0.4+0.6*smoothstep(-0.1,0.3,length(max(abs(here.xz-FOOT[i].xy)-FOOT[i].zw,0.0)));
      float red = room==${BATH} ? safe : 0.0;
      vec3 light = on*mix(vec3(1.0,0.66,0.35)*mix(1.0,0.62,dusk),vec3(0.62,0.026,0.008),red)*lamp.w*(lit(mix(lamp.xyz,vec3(0.45,1.25,0.3),red)-here,n4,eye,paint,rough)+0.055*paint);
      if (room==${KITCHEN} && sieve.x+sieve.w>0.0) light = sieved(light,here-lamp.xyz)+sieve.w*vec3(0.05,0.12,0.42)*lit(vec3(${f(KETTLE_AT.a)},0.95,${f(KETTLE_AT.b)})-here,n4,eye,paint,rough);
      vec3 pane = vec3(sky.x,1.65,${f(DEEP)})-here; float through = smoothstep(-0.15,0.9,pane.z)*pane.z/length(pane);
      light += (1.0-0.95*red)*mix(vec3(0.98,1.1,1.2),vec3(0.05,0.085,0.14),dusk)*mix(0.05*paint,(0.25+0.75*through)*2.3*lit(pane,n4,eye,paint,max(rough,0.3))+0.09*paint,sky.y);
      vec4 candle = CANDLE[room]; if (candle.w>0.0) { vec4 burn = fire[int(candle.w)-1]; if (burn.w>0.0) { vec3 flame = candle.xyz+vec3(0.0,0.035,0.0)+burn.xyz; light += burn.w*vec3(2.5,1.02,0.27)*(seen(here+n3*0.012,flame)*lit(flame-here,n4,eye,paint,rough)+0.035*paint); } }
      // What comes through the open doors, as long as the room has no light of its own.
      if (on<0.99) for (int i=0;i<${PASSAGES.length};i++) {
        vec4 gap = PASSAGE[i]; int other = int(gap.z)==room ? int(gap.w) : int(gap.w)==room ? int(gap.z) : -1; if (other<0) continue;
        vec4 glim = CANDLE[other]; vec3 bright = max(0.0,live)*lights[other]*LAMP[other].w*vec3(1.0,0.66,0.35)*mix(1.0,0.62,dusk)*0.3+SKY[other].y*mix(vec3(0.3,0.33,0.36),vec3(0.012,0.02,0.034),dusk);
        if (glim.w>0.0) bright += 0.3*fire[int(glim.w)-1].w*vec3(2.5,1.02,0.27);
        light += (1.0-on)*bright*(lit(vec3(gap.x,1.25,gap.y)-here,n4,eye,paint,max(rough,0.4))+0.03*paint);
      }
      light *= shade;
      // Close to a lamp the light levels off softly, so that the wallpaper keeps its pattern.
      float top = mix(mix(1.2,0.5,dusk),0.5,red), most = max(light.r,max(light.g,light.b)), over = max(0.0,most/top-0.5); glow += light*(over>0.0 ? top*(0.5+0.5*(1.0-exp(-2.0*over)))/most : 1.0); }` });
}

// Photographs from textures/. Where the paint is white the photo keeps its own colour, elsewhere the paint gives the hue.
function materials(hung = false) {
  const own = 'paint *= photoMean;', both = name => ({ map:name+'.jpg',normal:name+'_nor.jpg' });
  const seams = 'if (abs(n3.y)<0.5) paint *= 1.0-0.14*smoothstep(0.494,0.498,abs(fract((abs(n3.x)>0.5 ? here.z : here.x)/0.53)-0.5)); paint *= 0.88+0.17*cloud(at*1.1);';
  // Where something covered the wall it kept its colour, and dust settled along the edge.
  const kept = (...what) => `{ float gone = ${what.map(n=>{ const [wall,b0,b1,y0,y1] = GONE[n]; return `${wall} ? within(here.zy,${vec([b0,y0])},${vec([b1,y1])}) : `; }).join('')}-1.0; gone += 0.006*(grain(at*23.0)-0.5);
      paint = mix(paint,1.17*mix(vec3(dot(paint,vec3(0.33))),paint,1.14),smoothstep(-0.003,0.006,gone))*(1.0-0.24*exp(-abs(gone+0.004)/0.008)); }`;
  const glass = options => { const m = inside({ transparent:true,depthWrite:false,rough:0.08,...options }); m.userData.noShadow = true; return m; };
  return {
    // Wallpaper in lengths of half a metre: a damask in the rooms, an embossed one in the hall.
    damask:inside({ ...both('floral_jacquard'),size:1.3,depth:1.3,rough:0.75,age:seams+kept('carpet','piano','picture') }),
    embossed:inside({ ...both('wallpaper001a'),size:1.1,depth:1.6,rough:0.8,age:seams }),
    // Oil paint to the shoulder and whitewash above, with a hand-drawn line between them.
    kitchen:inside({ ...both('beige_wall_001'),size:1.8,depth:1.2,age:`
      float line = 1.5+0.004*grain(at*7.0); if (here.y<line) { paint *= vec3(0.43,0.66,0.6); rough = 0.38; } if (abs(here.y-line)<0.012) paint *= 0.5;
      paint *= 0.9+0.14*cloud(at*2.0); ${kept('fridge')}` }),
    tiled:inside({ ...both('tiles036'),size:1.5,depth:0.8,rough:0.16,age:`paint *= 0.9+0.14*cloud(at*2.0);
      // Between the tiles of the bath the damp has settled, most of all above the tub.
      if (here.z<2.0 && here.x<1.7) { float damp = 0.75*smoothstep(0.35,0.65,cloud(at*1.7+3.0))+exp(-abs(here.y-0.62)/0.09)*smoothstep(0.9,0.6,here.z); paint *= mix(vec3(1.0),vec3(0.5,0.43,0.33),smoothstep(0.97,0.78,shot.g)*min(1.0,damp)); rough += 0.25*smoothstep(0.5,0.75,cloud(at*2.6)); }` }),
    white:inside({ ...both('beige_wall_001'),size:1.8,depth:1.2,rough:0.95,age:`paint *= 0.92+0.1*cloud(at*2.0);
      // The slabs of the ceiling meet in a crack, and somebody upstairs once forgot a tap.
      if (n3.y<-0.5) { paint *= 1.0-0.35*smoothstep(0.012,0.002,abs(here.x-4.62+0.006*grain(at*9.0))); float ring = length(here.xz-vec2(3.5,4.7))+0.14*cloud(at*5.0); paint = mix(paint,paint*vec3(0.8,0.66,0.44),0.6*smoothstep(0.42,0.36,ring)*(0.35+0.65*smoothstep(0.24,0.36,ring))); }
      // Where the pipes come down into the bath it has been wet too, and the paint blisters.
      if (n3.x>0.5 && here.x<0.05 && here.z<1.9) { float ring = length(here.zy-vec2(0.8,2.62))+0.2*cloud(at*5.0), flake = smoothstep(0.52,0.55,cloud(at*11.0))*smoothstep(0.55,0.35,ring); paint = mix(paint,paint*vec3(0.82,0.7,0.48),0.6*smoothstep(0.56,0.48,ring)*(0.4+0.6*smoothstep(0.3,0.48,ring))); paint *= 1.0-0.3*flake; }` }),
    parquet:inside({ ...both('herringbone_parquet'),size:2.2,depth:1.5,rough:0.34,age:own+`paint *= vec3(1.75,1.3,0.85); rough += 0.3*smoothstep(0.4,0.65,cloud(here.xz*1.3));
      // Under the piano nobody ever walked, and its castors have sunk in.
      float under = smoothstep(-0.01,0.02,within(here.xz,vec2(5.5,3.2),vec2(6.2,4.65))+0.012*(grain(at*19.0)-0.5)), castor = length(vec2(abs(here.x-5.77)-0.2,abs(here.z-3.925)-0.63));
      if (n3.y>0.9) { paint *= 1.0+0.22*under; rough = mix(rough,0.26,under); paint *= 1.0-0.72*smoothstep(0.03,0.017,castor)+0.25*smoothstep(0.012,0.0,abs(castor-0.035)); }` }),
    lino:inside({ ...both('old_linoleum_flooring_01'),size:1.7,rough:0.36,age:own+`float worn = smoothstep(0.5,0.68,cloud(here.xz*1.7+4.0)); paint *= 1.0-0.25*worn; rough += 0.3*worn;
      // Where the fridge stood, and the rust of its two front feet.
      float under = smoothstep(-0.01,0.015,within(here.xz,vec2(-0.1,2.94),vec2(0.58,3.48))+0.012*(grain(at*19.0)-0.5)), foot = length(vec2(here.x-0.52,abs(here.z-3.21)-0.21))+0.02*(cloud(at*30.0)-0.5);
      paint *= 1.0+0.2*under; paint = mix(paint,vec3(0.2,0.075,0.025),0.85*smoothstep(0.036,0.02,foot)+0.3*smoothstep(0.075,0.03,foot));` }),
    clay:inside({ ...both('patterned_terracotta_tiling'),size:1.3,rough:0.4,age:own }),
    // Veneer under a thick polish, from Romania or from the Codru factory.
    polish:inside({ ...both('walnut_veneer'),size:1.1,rough:0.24 }),
    // Old brush strokes over wood: only its relief is left.
    paint:inside({ hung,normal:'walnut_veneer_nor.jpg',size:0.9,depth:0.7,rough:0.42,age:'paint *= 0.9+0.14*cloud(at*5.0);' }),
    enamel:inside({ rough:0.14,age:'paint *= 0.95+0.07*cloud(at*3.0);' }),
    // Cast iron under old enamel: a run of rust from the overflow to the drain, and it is dull where people sit.
    iron:inside({ rough:0.13,age:`paint *= 0.94+0.08*cloud(at*3.0); if (here.y<0.55 && n3.y>-0.2) {
      float run = smoothstep(0.03,0.004,abs(here.z-0.35+0.012*(grain(at*14.0)-0.5)))*smoothstep(0.36,0.2,here.x)+0.8*smoothstep(0.075,0.03,length(here.xz-vec2(0.26,0.35)));
      paint = mix(paint,paint*vec3(0.72,0.47,0.25),0.75*min(1.0,run)*(0.5+0.5*cloud(at*9.0))); rough += 0.3*smoothstep(0.3,0.2,here.y); }` }),
    // A quarter of a newspaper: a headline, two columns, and lines of letters too small to read.
    news:inside({ rough:0.95,age:`vec2 p2 = vFace*vec2(0.11,0.15); float line = fract(p2.y/0.0042), column = step(0.006,abs(p2.x-0.055))*step(0.006,min(p2.x,0.11-p2.x)), body = step(p2.y,0.116)*step(0.006,p2.y);
      paint = vec3(0.62,0.58,0.47)*(0.9+0.15*cloud(p2*30.0)); paint *= 1.0-0.6*body*column*step(0.4,line)*smoothstep(0.3,0.6,grain(vec2(p2.x*900.0,floor(p2.y/0.0042)*7.3)));
      paint *= 1.0-0.8*step(0.122,p2.y)*step(p2.y,0.138)*step(0.01,min(p2.x,0.11-p2.x))*smoothstep(0.35,0.5,grain(vec2(p2.x*230.0,3.0)));` }),
    metal:inside({ hung,rough:0.3,age:'paint *= 0.8+0.3*grain(at*30.0);' }),
    cloth:inside({ ...both('rough_linen'),size:0.3,depth:1.4,rough:0.97,age:'paint *= 0.86+0.22*cloud(at*6.0);' }),
    // Bedding. Its folds are in the shape itself (bed.js), and the light they keep out in vFace.x.
    linen:inside({ ...both('rough_linen'),size:0.22,strength:0.45,depth:0.5,rough:0.95,age:'paint *= vFace.x*vFace.x*(0.95+0.08*cloud(at*5.0));' }),
    wool:inside({ ...both('wool_boucle'),size:0.5,depth:1.4,rough:1,age:own+' paint *= vFace.x*vFace.x;' }),
    leather:inside({ hung,...both('brown_leather'),size:0.45,depth:1.4,rough:0.45 }),
    // Glass shades and bulbs. extra: how bright, and in which room.
    bulb:inside({ rough:0.3,extra:true,age:'glow = paint*vec3(1.0,0.72,0.42)*vExtra.x*max(0.0,live)*lights[int(vExtra.y+0.5)]*(int(vExtra.y+0.5)=='+BATH+' ? 1.0-safe : 1.0);' }),
    // The scale of the radio: the marks of three wavebands and a needle, lit from behind.
    scale:inside({ rough:0.12,age:`{ vec2 u = vFace; float band = fract(u.y*3.0), mark = step(0.8,fract(u.x*34.0+floor(u.y*3.0)*0.4))*step(0.25,band)*step(band,mod(floor(u.x*34.0),5.0)<0.5 ? 0.85 : 0.55)*step(0.03,min(u.x,1.0-u.x)), needle = step(abs(u.x-dial),0.006);
      paint = mix(vec3(0.03,0.035,0.03),vec3(0.55,0.5,0.36),mark); paint = mix(paint,vec3(0.6,0.07,0.03),needle); glow = tuned*(0.12+paint)*vec3(1.5,0.72,0.22); }` }),
    // The flame shines through the top of the candle.
    wax:inside({ rough:0.35,age:`vec4 mine = here.z>2.9 ? CANDLE[${names.indexOf('kitchen')}] : CANDLE[${names.indexOf('living')}]; glow = fire[int(mine.w)-1].w*vec3(1.5,0.62,0.17)*exp(-34.0*max(0.0,mine.y-0.02-here.y));` }),
    // The mirror over the basin shows the walls of the bath, worked out like its light, and somebody in front of it, vaguely: the silver has gone blind at the edges.
    mirror:inside({ rough:0.05,age:`{
      vec3 r = reflect(normalize(vSpot-cameraPosition)*vec3(1.0,1.0,-1.0),n3), k = (sign(r)*HALF[${BATH}]-(here-MID[${BATH}]))/(r+vec3(1e-5)); float far = min(k.x,min(k.y,k.z)); vec3 hit = here+r*far, l = LAMP[${BATH}].xyz-hit;
      bool side = k.x<=far; vec2 q = (side ? hit.zy : hit.xy)/0.15; float gap = max(abs(fract(q.x)-0.5),abs(fract(q.y)-0.5));
      vec3 back = hit.y>1.5 ? vec3(0.62,0.68,0.68) : (hit.y>1.35 ? vec3(0.2,0.36,0.45) : vec3(0.5,0.53,0.52))*(1.0-0.45*smoothstep(0.45,0.49,gap));
      if (side && r.x>0.0 && hit.z>0.95 && hit.y<2.05) back = hit.z<1.02 || hit.y>1.98 ? vec3(0.66,0.62,0.54) : vec3(0.1,0.075,0.05);
      vec2 way = r.xz*far; float t = clamp(dot(who.xy-here.xz,way)/max(dot(way,way),1e-4),0.0,1.0), tall = here.y+r.y*far*t;
      back = mix(mix(vec3(0.05,0.052,0.06),vec3(0.34,0.22,0.15),smoothstep(1.4,1.48,tall)),back,seen(here,hit));
      float worn = smoothstep(0.36,0.5,max(abs(vFace.x-0.5),abs(vFace.y-0.5))+0.12*cloud(at*14.0)-0.04), on = max(0.0,live)*lights[${BATH}];
      glow = back*(on*mix(vec3(1.0,0.66,0.35),vec3(0.5,0.02,0.008),safe)*mix(1.15,0.7,dusk)/(0.7+0.5*dot(l,l))+0.02*mix(vec3(1.0),vec3(0.05,0.07,0.1),dusk)+0.05*max(0.0,live)*lights[0])*(1.0-0.75*worn)*(0.85+0.2*cloud(at*3.0)); paint = mix(vec3(0.02),vec3(0.1,0.085,0.06),worn); }` }),
    // Posters out of magazines, side by side in one photo. extra: which one, its width and height. They were folded in four, and the sun has been at them.
    poster:inside({ map:'posters.jpg',strength:0,rough:0.42,extra:true,age:`
      vec2 size = vExtra.yz, spot2 = vFace*size, rim = min(spot2,size-spot2), pic = clamp((spot2-0.009)/(size-0.018),0.002,0.998), fold = spot2-size*0.5; vec3 paper = vec3(0.74,0.7,0.6);
      paint = texture2D(photoMap,vec2((vExtra.x+pic.x)/3.0,pic.y)).rgb; paint = mix(paint,vec3(dot(paint,vec3(0.3,0.6,0.1)))*vec3(1.1,1.0,0.82),0.16)*0.93+0.012;
      float px = fwidth(spot2.x)+fwidth(spot2.y), worn = smoothstep(0.0012+px,0.0,min(abs(fold.x),abs(fold.y)))*(0.25+0.75*cloud(spot2*24.0))*min(1.0,0.0024/px);
      paint = mix(paint,paper,max(0.55*worn,smoothstep(0.009+0.5*px,0.009-0.5*px,min(rim.x,rim.y)))); paint *= 0.93+0.1*cloud(spot2*6.0+vExtra.x*9.0);
      vec2 bend = 0.22*sign(fold)*exp(-abs(fold)/0.018)+0.3*(vec2(cloud(spot2*5.0+vExtra.x*7.0),cloud(spot2*5.0+vExtra.x*7.0+30.0))-0.5);
      n3 = normalize(n3+vec3(-n3.z*bend.x,bend.y,n3.x*bend.x));` }),
    tape:glass({ opacity:0.72,rough:0.3,age:'paint *= 0.85+0.3*grain(at*90.0);' }),
    glass:glass({ opacity:0.1,age:'float streak = cloud(at*vec2(9.0,1.6)); diffuseColor.a *= 0.4+1.3*streak*streak; paint *= 0.6;' }),
    ribbed:glass({ opacity:0.62,age:'paint *= 0.72+0.4*sin(vFace.x*150.0)*sin(vFace.y*90.0); rough = 0.12;' })
  };
}

// Somebody's height in pencil on the door frame, year after year, and every year less.
const HEIGHTS = [1.63,1.612,1.588,1.565,1.535,1.51,1.478,1.44], FRAME = { w:0.066,low:1.42,high:1.66 };
const DIGITS = { 0:[[0.5,0,0.15,0.4,0.25,0.9,0.6,1,0.85,0.55,0.75,0.1,0.45,0]],1:[[0.25,0.3,0.6,0,0.5,1]],4:[[0.55,0,0.1,0.62,0.95,0.56],[0.7,0.3,0.6,1]],5:[[0.9,0,0.35,0.04,0.25,0.45,0.65,0.4,0.85,0.68,0.6,0.97,0.12,0.9]],6:[[0.75,0,0.3,0.4,0.18,0.8,0.5,1,0.82,0.78,0.6,0.55,0.22,0.7]],
  7:[[0.1,0.06,0.9,0,0.4,1],[0.3,0.5,0.8,0.46]],8:[[0.75,0.12,0.4,0,0.25,0.25,0.75,0.65,0.6,1,0.2,0.85,0.35,0.55,0.8,0.25,0.75,0.12]],9:[[0.8,0.2,0.4,0.02,0.2,0.32,0.55,0.5,0.8,0.2,0.75,0.6,0.45,1]] };
const pencil = () => {
  const dots = 7000, map = makeTex(Math.round(FRAME.w*dots),Math.round((FRAME.high-FRAME.low)*dots),c=>{
    c.strokeStyle = '#000'; c.lineCap = c.lineJoin = 'round';
    const line = (thick,points) => { c.lineWidth = thick; c.beginPath(); for (let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]); c.stroke(); };
    HEIGHTS.forEach((y,i)=>{
      const top = (FRAME.high-y)*dots, lean = 5*Math.sin(i*2.3); line(5,[14,top+lean,215+18*Math.sin(i*1.7),top-lean]);
      [...String(1974+i)].forEach((d,k)=>{ for (const s of DIGITS[d]) line(5.5,s.map((v,j)=>j%2 ? top-46+3*Math.sin(i+k)+62*v : 246+44*k+34*v-10*s[j+1])); });
    });
  });
  return inside({ transparent:true,depthWrite:false,rough:0.5,declare:DECLARE+'uniform sampler2D marks;',uniforms:{ ...LIVE,marks:{ value:map } },age:'paint = vec3(0.05,0.052,0.06); diffuseColor.a = texture2D(marks,vFace).a*(0.5+0.45*grain(at*900.0));' });
};

// A picture drawn here, laid over the thing it belongs to: the face of the clock and the page of the calendar. What is painted pale green in it glows in the dark.
const sheet = map => inside({ transparent:true,depthWrite:false,rough:0.5,declare:DECLARE+'uniform sampler2D marks;',uniforms:{ ...LIVE,marks:{ value:map } },age:'vec4 drawn = texture2D(marks,vFace); paint = drawn.rgb*(0.92+0.1*cloud(at*9.0)); glow = LUME*smoothstep(0.04,0.12,drawn.g-drawn.r); diffuseColor.a = drawn.a;' });
// What is woven: the relief of the photograph, and only a little of its own pattern, in the colours of a drawing.
// Only what lies before the plane `cut` is there yet (laying.js).
const CUT = 'if (dot(here,cut.xyz)>cut.w) discard; ', whole = () => ({ value:new THREE.Vector4(0,0,0,1) });
const woven = (map,cut) => inside({ map:'wool_boucle.jpg',normal:'wool_boucle_nor.jpg',size:0.4,depth:1.5,rough:1,declare:DECLARE+'uniform sampler2D marks; uniform vec4 cut;',uniforms:{ ...LIVE,cut,marks:{ value:map } },age:CUT+'paint = texture2D(marks,vFace).rgb*mix(1.0,dot(paint,vec3(0.33)),0.22)*(1.02+0.16*cloud(at*3.0));' });
// One page for every day: „Marți, 21 noiembrie”. Sundays are red.
const PAGE = [360,480], page = (c,day) => {
  const [w,h] = PAGE, [week,date] = day.split(', '), [number,month] = date.split(' '), line = (text,size,y) => { c.font = `700 ${size}px "Helvetica Neue",Arial,sans-serif`; c.fillText(text,w/2,y,w-40); };
  c.fillStyle = '#ebe4d0'; c.fillRect(0,0,w,h); c.fillStyle = week==='Duminică' ? '#a3271c' : '#221d19'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  line(month.toUpperCase(),46,74); c.fillRect(30,94,w-60,4); line(number,256,330); c.fillRect(30,374,w-60,4); line(week.toUpperCase(),50,438);
};

export function buildFlat(heard) {
  const paper = makeTex(...PAGE,()=>{}), group = new THREE.Group(), s = new Stock({ ...materials(),pencil:pencil(),page:sheet(paper) },{ ...FITTINGS,...BEDDING,...DOORWAY,hood:() => new THREE.CylinderGeometry(0.36,0.5,1,20) }), own = new Stock(materials(true),DOORWAY).at(-0.5,0.036), white = '#ddd8ca', wood = '#7a4426', grey = '#c2c8c6';
  const at = (a,b,turn = 0,y = 0) => { const [x,z] = place(a,b); return s.at(x,z,turn,HOME.height+y); };
  // A saucer, the candle and its wick. The flame is in candles.js.
  const candle = room => { const [,x,z,y] = STANDS[room]; s.add('tube','enamel',[x,y+0.004,z],[0.09,0.008,0.09],white); s.add('cone','enamel',[x,y+0.01,z],[0.14,0.012,0.14],white,[Math.PI,0,0]); s.add('candle','wax',[x,y+0.014,z],[1,1,1],'#e6dcc0'); s.bar('paint',[x,y+0.142,z],[x+0.001,y+0.157,z],0.003,'#1c1815'); };

  // The shell: papered walls, floors, the ceiling, skirting.
  const walls = { hall:['embossed','#c9ae84'],store:['white','#ffffff'],bath:['white','#c3d6d8'],kitchen:['kitchen','#ffffff'],living:['damask','#dcbd88'],bedroom:['damask','#b4c0c0'] };
  for (const { room,a,b,y } of WALLS) at((a[0]+a[1])/2,(b[0]+b[1])/2).box(walls[room][0],[0,(y[0]+y[1])/2,0],[a[1]-a[0],y[1]-y[0],b[1]-b[0]],walls[room][1]);
  const floors = { hall:'lino',store:'lino',bath:'clay',kitchen:'lino',living:'parquet',bedroom:'parquet' };
  for (const [room,[a0,a1,b0,b1]] of Object.entries(ROOMS)) {
    at((a0+a1)/2,(b0+b1)/2).box(floors[room],[0,-0.05,0],[a1-a0+0.1,0.1,b1-b0+0.1]);
    s.box('white',[0,TALL+0.05,0],[a1-a0+0.12,0.1,b1-b0+0.12],'#dedbd0');
  }
  for (const { room,a,b,y } of WALLS) if (!y[0] && room!=='bath' && room!=='store') {
    const across = a[1]-a[0]<b[1]-b[0], [a0,a1,b0,b1] = ROOMS[room]; if (Math.max(a[1]-a[0],b[1]-b[0])<0.06) continue;
    const pa = across ? (a[0]<a0 ? a0+0.008 : a1-0.008) : (a[0]+a[1])/2, pb = across ? (b[0]+b[1])/2 : b[0]<b0 ? b0+0.008 : b1-0.008;
    at(pa,pb).box('paint',[0,0.035,0],across ? [0.018,0.07,b[1]-b[0]] : [a[1]-a[0],0.07,0.018],'#6e4527');
  }
  // White tiles, a finger thick: around the bath up to the shoulder, with a blue row on top, and over the stove and the sink.
  for (const { room,a,b,y } of WALLS) if (room==='bath' && !y[0]) for (const [y,h,tone] of [[0.675,1.35,grey],[1.425,0.15,'#6f9db3']]) at((a[0]+a[1])/2,(b[0]+b[1])/2).box('tiled',[0,y,0],[a[1]-a[0]+0.016,h,b[1]-b[0]+0.016],tone);
  at(0,4.1).box('tiled',[0,1.2,0],[0.016,0.6,1.2],grey);
  // Door frames, and the doors themselves standing open against the wall.
  for (const [a0,a1,b0,b1,,top] of DOORS) if (top===HEAD) {
    const across = a1-a0<b1-b0, wide = across ? b1-b0 : a1-a0; at((a0+a1)/2,(b0+b1)/2,across ? Math.PI/2 : 0);
    for (const e of [-1,1]) s.box('paint',[e*(wide/2-0.012),top/2,0],[0.024,top,0.11],white); s.box('paint',[0,top-0.012,0],[wide,0.024,0.11],white); s.box('paint',[0,0.008,0],[wide,0.016,0.12],'#6e4527');
    for (const e of [-1,1]) s.add('casing'+Math.round(100*wide),'paint',[0,0,e*0.049],[1,1,1],white,[0,e<0 ? Math.PI : 0,0]);
  }
  // Each leaf by its hinge at the edge of the doorway, folded back over the casing: `way` it lies along the wall, and how far it stands off.
  const hinged = (s,kind,way) => {
    const [w,,t] = LEAF[kind], pane = GLASS_AT[kind], brass = '#b59a5a', grip = way*(w-0.052), [near,far] = way>0 ? ['leverLeft','leverRight'] : ['leverRight','leverLeft'];
    s.add(kind+'Leaf','paint',[way*w/2,0.02,t/2],[1,1,1],white); if (pane) s.box('ribbed',[way*w/2,0.02+(pane[1]+pane[2])/2,t/2],[pane[0],pane[2]-pane[1],0.005],'#b9c2ba');
    s.add(near,'metal',[grip,1,t],[1,1,1],brass); s.add(far,'metal',[grip,1,0],[1,1,1],brass,[0,Math.PI,0]); for (const y of [0.24,1.8]) s.add('barrel','metal',[0,y,-0.002],[1,1,1],brass);
  };
  for (const [kind,a,b,turn,way,off] of [['bath',1.722,0.972,Math.PI/2,-1,0],['living',2.922,1.322,Math.PI/2,-1,0.07],['plain',6.222,2.528,Math.PI/2,1,0.07]]) {
    at(a,b,turn-way*off); hinged(s,kind,way);
  }
  // The one of the kitchen can be moved, because one cracks nuts with it (../fruit.js).
  const kitchenDoor = new THREE.Group(), leaf = new Stock(own.materials,DOORWAY); hinged(leaf,'glazed',1); leaf.build(kitchenDoor); { const { a,b,open } = KITCHEN_DOOR, [x,z] = place(a,b); kitchenDoor.position.set(x,HOME.height,z); kitchenDoor.rotation.y = open; } kitchenDoor.name = 'kitchen door'; group.add(kitchenDoor);
  WINDOWS.forEach((a,i)=>casement(a,['kitchen','living','bedroom'][i]));

  // An old double casement with a small pane for airing, a radiator under the sill and curtains.
  function casement(a,room) {
    const { half,sill,top } = GLASS, h = top-sill, mid = sill+h/2; at(a,DEEP);
    for (const [z,k] of [[-0.09,1],[-0.21,0.96]]) {
      for (const e of [-1,1]) s.box('paint',[e*(half-0.035),mid,z],[0.07,h,0.05],white); for (const y of [sill+0.035,top-0.035]) s.box('paint',[0,y,z],[2*half,0.07,0.05],white);
      s.box('paint',[0.24,mid,z],[0.085*k,h,0.055],white); s.box('paint',[0.5,top-0.42,z],[0.5,0.06,0.05],white); s.box('glass',[0,mid,z],[2*half-0.1,h-0.1,0.004],'#a9b5b5');
    }
    for (const e of [-1,1]) s.box('white',[e*(half-0.004),mid,-0.15],[0.012,h,0.3],white); s.box('white',[0,top-0.004,-0.15],[2*half,0.012,0.3],white);
    s.box('metal',[0.18,mid-0.12,-0.055],[0.02,0.12,0.025],'#b59a5a'); s.box('metal',[0.3,top-0.2,-0.055],[0.018,0.06,0.025],'#b59a5a');
    s.box('paint',[0,sill-0.005,0.02],[2*half+0.14,0.035,0.3],white);
    radiator();
    if (room==='kitchen') return;
    s.box('polish',[0,2.44,0.17],[2.35,0.07,0.05],wood);
    for (const e of [-1,1]) for (let k=0;k<6;k++) s.add('tube','cloth',[e*(0.86+0.058*k),1.25,0.19+0.018*(k%2)],[0.075,2.28,0.07],room==='living' ? '#8a5a34' : '#66788f');
  }

  // Cast iron under the sill, painted over many times, on the pipe that runs from the neighbours below to those above.
  function radiator() {
    const tone = '#cbc4b0', z = 0.1, one = [1,1,1];
    for (let k=0;k<9;k++) s.add('rib','paint',[-0.44+k*0.094,0.1,z],one,tone);
    for (const y of [0.145,0.635]) {
      s.bar('paint',[-0.5,y,z],[0.38,y,z],0.05,tone,'tube'); s.bar('paint',[-0.512,y,z],[-0.49,y,z],0.034,tone,'thin'); s.bar('paint',[0.38,y,z],[0.402,y,z],0.044,tone,'thin');
      s.add('branch','paint',[0.485,y,z],one,tone); s.bar('paint',[0.4,y,z],[0.49,y,z],0.027,tone,'tube'); s.add('ball','paint',[0.875,y,0.045],[0.046,0.06,0.046],tone);
    }
    s.bar('paint',[0.875,0,0.045],[0.875,TALL,0.045],0.03,tone,'tube');
    // The tap on the way in.
    s.add('ball','metal',[0.56,0.635,z],[0.055,0.048,0.048],'#a08a55'); s.bar('metal',[0.56,0.635,z],[0.56,0.685,z],0.014,'#a08a55'); s.box('metal',[0.575,0.688,z],[0.07,0.007,0.014],'#8c2a1c');
  }

  // The hall: the front door from this side, its lamp, the meter. A flat has two doors, one behind the other: this one opens into the hall.
  own.box('paint',[0,1.045,-0.021],[1,2.046,0.03],'#5a3320'); own.add('quilt','leather',[0,0.055,-0.036],[1,1,1],'#4b2f26',[0,Math.PI,0]); for (const [x,y] of TACKS) own.add('ball','metal',[x,y+0.055,-0.038],[0.017,0.017,0.01],'#b59a5a');
  own.box('metal',[-0.44,0.975,-0.045],[0.046,0.21,0.03],'#8b8578'); own.add('leverLeft','metal',[-0.44,1.02,-0.06],[1,1,1],'#b2a082',[0,Math.PI,0]); own.box('metal',[-0.41,1.36,-0.07],[0.13,0.09,0.07],'#4c4a45'); own.add('ball','metal',[0,1.52,-0.055],[0.03,0.03,0.02],'#c5ae78');
  at(2.25,0,Math.PI).add('casing100','paint',[0,0,0],[1,1,1],'#5a3320'); for (const y of [0.24,1.05,1.86]) s.add('barrel','metal',[-0.503,y,0.036],[1.2,1.2,1.2],'#8b8578');
  at(2.25,0).box('cloth',[0,0.012,-0.42],[0.7,0.02,0.4],'#4d463c');
  at(2.25,0,Math.PI).box('enamel',[0,2.33,0.07],[0.2,0.28,0.13],'#25231f'); s.box('enamel',[0,2.38,0.136],[0.15,0.05,0.006],'#d8d2c0'); for (const e of [-1,1]) s.add('tube','enamel',[e*0.17,2.31,0.05],[0.05,0.09,0.05],white,[Math.PI/2,0,0]);
  s.bar('paint',[0.1,2.33,0.03],[0.5,2.52,0.03],0.016,'#3a342c');
  const shade = (a,b,y,size,light,room,tone = '#e8ddc4') => { at(a,b).bar('paint',[0,TALL,0],[0,y+size[1]/2,0],0.012,'#2a2723'); s.add('cone','paint',[0,TALL-0.03,0],[0.1,0.06,0.1],white); s.add('ball','bulb',[0,y,0],size,tone,undefined,[light,names.indexOf(room),0,0]); };
  shade(2.25,1.5,2.3,[0.2,0.2,0.2],1.7,'hall'); shade(0.8,0.95,2.36,[0.17,0.17,0.17],1.7,'bath');
  // The kitchen has an orange plastic shade.
  shade(1.4,4.1,2.0,[0.1,0.13,0.1],5,'kitchen'); s.add('hood','bulb',[0,2.07,0],[0.42,0.2,0.42],'#b8481c',undefined,[0.75,names.indexOf('kitchen'),0,0]);
  // Three horns in the living room, frosted tulips.
  at(4.5,2.9).bar('metal',[0,TALL,0],[0,2.1,0],0.022,'#a58a4a'); s.add('ball','metal',[0,2.1,0],[0.09,0.12,0.09],'#a58a4a'); s.add('cone','metal',[0,TALL-0.03,0],[0.13,0.07,0.13],'#a58a4a');
  for (let k=0;k<5;k++) { const t = k*1.2566+0.3, x = 0.25*Math.cos(t), z = 0.25*Math.sin(t); s.bar('metal',[0,2.09,0],[x,2.04,z],0.015,'#a58a4a'); s.add('cone','bulb',[x,2.13,z],[0.13,0.15,0.13],'#f0e2c6',[Math.PI,0,0],[2.2,names.indexOf('living'),0,0]); }
  shade(7.4,3.5,2.1,[0.34,0.15,0.34],1.8,'bedroom','#e6cfc0');
  at(1.62,2.4,Math.PI/2); for (const e of [-1,1]) { s.box('paint',[e*0.2,2.35,0.085],[0.38,0.44,0.03],white); s.add('ball','metal',[e*0.05,2.3,0.11],[0.025,0.025,0.025],'#8b8578'); }

  const polish = (p,size,tone = wood,turn) => s.box('polish',p,size,tone,turn), knob = (x,y,z) => s.add('ball','metal',[x,y,z],[0.026,0.026,0.026],'#c0a35c');
  const steel = '#80837f', chrome = '#b4b4ad';
  // A pair of taps `wide` apart: a cross on each, hot on the left.
  const taps = (y,z,wide) => { for (const e of [-1,1]) {
    s.bar('metal',[e*wide,y,z],[e*(wide+0.06),y,z],0.026,steel,'tube'); for (const t of [0.5,0.5+Math.PI/2]) s.bar('enamel',[e*(wide+0.065),y-0.036*Math.sin(t),z-0.036*Math.cos(t)],[e*(wide+0.065),y+0.036*Math.sin(t),z+0.036*Math.cos(t)],0.016,white,'tube');
    s.bar('enamel',[e*(wide+0.057),y,z],[e*(wide+0.077),y,z],0.024,e<0 ? '#a8392b' : '#2f5f86','tube');
  } s.bar('metal',[-wide-0.005,y,z],[wide+0.005,y,z],0.034,steel,'tube'); };
  // The mixer on a wall: two pipes out of the tiles and a long spout that swings.
  const mixer = (y,wall) => { const z = wall+0.067; taps(y,z,0.075);
    for (const e of [-1,1]) { s.bar('metal',[e*0.075,y,wall],[e*0.075,y,wall+0.01],0.06,steel,'tube'); s.bar('metal',[e*0.075,y,wall+0.002],[e*0.075,y,z],0.026,steel,'tube'); s.bar('metal',[e*0.075,y,wall+0.037],[e*0.075,y,wall+0.054],0.04,steel,'thin'); }
    s.bar('metal',[0,y,z],[0,y,z+0.035],0.03,steel,'thin'); s.add('spout','metal',[0,y,z+0.02],[1,1,1],steel); s.bar('metal',[0,y+0.012,z+0.24],[0,y-0.01,z+0.241],0.025,steel,'tube');
  };
  // A pipe through points of the plan [a, height, b], with a joint at every bend.
  const pipe = (thick,tone,...points) => { at(0,0); points.forEach(([a,y,b],i)=>{ if (i) s.bar('paint',[points[i-1][0],points[i-1][1],-points[i-1][2]],[a,y,-b],thick,tone,'tube'); if (i && i<points.length-1) s.add('ball','paint',[a,y,-b],[thick*1.35,thick*1.35,thick*1.35],tone); }); };
  const drain = (y,z,r = 0.05) => { s.add('tube','metal',[0,y,z],[r*1.4,0.004,r*1.4],chrome); s.add('tube','metal',[0,y+0.002,z],[r,0.004,r],'#1f1e1c'); for (const t of [0,Math.PI/2]) s.box('metal',[0,y+0.004,z],[r,0.004,0.006],chrome,[0,t,0]); };
  const DRAW = {
    coats() { polish([0,1.72,-0.11],[1.1,0.12,0.025]); polish([0,1.96,0],[1.1,0.02,0.26]); for (const x of [-0.36,-0.02,0.33]) s.add('ball','metal',[x,1.71,-0.07],[0.03,0.03,0.05],'#8b8578');
      s.add('cone','cloth',[-0.36,1.12,-0.01],[0.34,1.0,0.2],'#3a3430'); for (const e of [-1,1]) s.add('tube','cloth',[-0.36+e*0.13,1.27,0],[0.09,0.58,0.1],'#3a3430',[0,0,e*0.09]); },
    tub() {
      const one = [1,1,1], tone = '#e6e5dc'; s.add('tub','iron',[0,0,0],one,tone); for (const x of [-0.5,0.5]) for (const z of [-0.17,0.17]) s.add('foot','paint',[x,0,z],one,'#b9b4a4');
      // The end with the drain is the one by the pipes: the overflow, the drain, its plug on a chain, and the trap below.
      const [a,b] = THINGS.tub, end = 0.26; at(end,b); drain(0.186,0,0.05); at(0.09,b,Math.PI/2).bar('metal',[0,0.46,0],[0,0.462,0.02],0.07,chrome,'tube'); s.add('ball','metal',[0,0.463,0.021],[0.02,0.02,0.01],steel);
      for (let k=0;k<13;k++) s.add('ball','metal',[0.004*Math.sin(k*2.1),0.44-0.0195*k,0.028+0.0062*k],[0.006,0.012,0.006],steel); s.add('tube','paint',[0.035,0.2,0.13],[0.045,0.018,0.045],'#25231f');
      pipe(0.05,'#4a4843',[end,0.16,b],[end,0.07,b],[0.1,0.06,b+0.2],[0.09,0.06,0.8]);
      // The mixer over it, with the hose of the shower going up to its hook.
      at(0,b,Math.PI/2); mixer(0.84,0.008); s.bar('metal',[0,0.84,0.075],[0,0.8,0.075],0.022,steel,'tube'); s.add('shower','metal',[0,0.8,0.075],one,'#9a9b96');
      s.box('metal',[0.17,1.8,0.02],[0.03,0.06,0.03],steel); s.bar('metal',[0.17,1.78,0.12],[0.17,1.87,0.1],0.022,steel,'tube'); s.bar('metal',[0.17,1.8,0.02],[0.17,1.805,0.115],0.014,steel); s.bar('metal',[0.17,1.86,0.1],[0.17,1.92,0.135],0.018,steel,'tube'); s.add('cone','metal',[0.17,1.915,0.155],[0.085,0.035,0.085],chrome,[0.75,0,0]);
      // The rail for towels, a bend of the hot pipe itself.
      at(1.592,0.42,-Math.PI/2).add('rail','paint',[0,1.15,0],one,'#cfc9b8'); for (const [x,y] of [[-0.2,1.15],[0.2,1.51]]) s.bar('metal',[x,y,0],[x,y,0.012],0.055,steel,'tube');
    },
    toilet() {
      const one = [1,1,1], china = '#e9e8df'; s.add('pan','enamel',[0,0,0],one,china); s.add('horn','enamel',[0,0.35,-0.15],[1,1,1],china); s.add('elbow','paint',[0,0,0],one,'#cdc7b6');
      for (const e of [-1,1]) { s.add('ball','metal',[e*0.095,0.018,0.03],[0.02,0.016,0.02],'#8b6a45'); s.add('tube','metal',[e*0.06,0.408,-0.165],[0.026,0.012,0.026],steel); }
      // The cistern: painted cast iron on two brackets, its lever, and the pipe down.
      s.add('tank','paint',[0,1.95,-0.215],one,'#d6d3c6'); for (const e of [-1,1]) { s.bar('paint',[e*0.13,1.79,-0.3],[e*0.13,1.79,-0.14],0.016,'#8f897a'); s.bar('paint',[e*0.13,1.66,-0.3],[e*0.13,1.785,-0.16],0.012,'#8f897a'); }
      s.bar('paint',[0,1.8,-0.245],[0,0.61,-0.245],0.04,'#cdc7b6','tube'); s.bar('metal',[0,1.8,-0.245],[0,1.765,-0.245],0.055,'#8d7a4c','thin'); s.bar('metal',[0,0.64,-0.245],[0,0.61,-0.245],0.052,'#8d7a4c','thin'); s.bar('metal',[0,1.2,-0.3],[0,1.2,-0.24],0.012,steel); s.bar('metal',[0,1.19,-0.245],[0,1.21,-0.245],0.046,steel,'tube');
      s.bar('metal',[0.17,2.03,-0.2],[0.255,2.0,-0.2],0.012,steel); s.add('ball','metal',[0.17,2.03,-0.2],[0.03,0.03,0.03],steel);
      // The squares of newspaper on their nail.
      at(0.5,1.9,0,1.02); for (let k=0;k<4;k++) s.box('news',[0.004*Math.sin(k*2.3),-0.002*k,0.012+0.0022*k],[0.11,0.15,0.0012],undefined,[-0.03*k*0.4,0,0.05*Math.sin(k*1.9)]); s.bar('metal',[0,0.062,0.006],[0,0.068,0.032],0.004,steel); s.add('ball','metal',[0,0.068,0.032],[0.009,0.009,0.004],steel);
      // What runs down the corner between the bath and the toilet: the cast iron stack with its sockets, the cold and the hot pipe, and where all of them go.
      const old = '#c4bda9', way = [0.075,0.83]; at(...way).bar('paint',[0,0,0],[0,TALL,0],0.11,old,'tube'); for (const y of [0.42,1.72]) { s.bar('paint',[0,y,0],[0,y+0.1,0],0.142,old,'tube'); s.bar('paint',[0,y+0.1,0],[0,y+0.108,0],0.13,'#8f8878','tube'); }
      pipe(0.1,old,[0.09,0.2,1.3],[0.075,0.16,0.86]); at(0.1,1.3,Math.PI/2).bar('enamel',[0,0.2,0],[0,0.205,0.1],0.115,china,'tube');
      for (const [i,b] of [0.95,1.02].entries()) { pipe(0.027,old,[0.035,0,b],[0.035,TALL,b]); at(0.035,b,Math.PI/2).bar('metal',[0,0.66,0],[0,0.72,0],0.042,'#a08a55','thin'); s.bar('metal',[0,0.69,0],[0,0.69,0.045],0.016,'#a08a55'); s.box('metal',[0,0.69,0.05],[0.06,0.014,0.008],i ? '#8c2a1c' : '#2f5f86'); }
      pipe(0.02,old,[0.035,0.82,0.95],[0.024,0.835,0.42]); pipe(0.02,old,[0.035,0.86,1.02],[0.024,0.875,0.28]);
      pipe(0.02,old,[0.035,0.3,0.95],[0.026,0.3,1.875],[1.02,0.3,1.875],[1.02,0.42,1.875]); pipe(0.02,old,[0.035,0.35,1.02],[0.026,0.35,1.875],[1.14,0.35,1.875],[1.14,0.42,1.875]); pipe(0.016,old,[0.035,1.62,0.95],[0.03,1.62,1.12],[0.06,1.8,1.16]);
      // The air goes out through a grate under the ceiling.
      at(0,1.05,Math.PI/2).box('paint',[0,2.42,0.006],[0.2,0.17,0.012],white); for (let k=0;k<7;k++) s.box('enamel',[0,2.36+0.02*k,0.0125],[0.15,0.009,0.002],'#1b1a18');
    },
    basin() {
      const one = [1,1,1], china = '#e9e8df', y = 0.85; s.add('basin','enamel',[0,y,0],one,china); drain(y-0.129,0.025,0.032);
      for (const e of [-1,1]) { s.bar('paint',[e*0.15,y-0.085,-0.188],[e*0.15,y-0.085,-0.1],0.018,'#b9b4a4'); s.bar('paint',[e*0.15,y-0.2,-0.188],[e*0.15,y-0.09,-0.1],0.014,'#b9b4a4'); }
      // The mixer stands on its back, two hoses reach it from below, and the trap is plastic.
      s.bar('metal',[0,y-0.004,-0.14],[0,y+0.012,-0.14],0.05,steel,'tube'); s.bar('metal',[0,y,-0.14],[0,y+0.055,-0.14],0.034,steel,'tube'); taps(y+0.055,-0.14,0.045);
      s.bar('metal',[0,y+0.055,-0.14],[0,y+0.1,-0.115],0.024,steel,'tube'); s.bar('metal',[0,y+0.1,-0.115],[0,y+0.095,0.026],0.02,steel,'tube'); s.add('ball','metal',[0,y+0.1,-0.115],[0.026,0.026,0.026],steel); s.bar('metal',[0,y+0.1,0.03],[0,y+0.066,0.03],0.024,steel,'tube');
      for (const e of [-1,1]) s.bar('metal',[e*0.06,0.42,-0.165],[e*0.02,y-0.1,-0.14],0.013,'#8b8f8b','tube');
      s.bar('enamel',[0,y-0.19,-0.0],[0,y-0.3,0],0.036,white,'tube'); s.bar('enamel',[0,y-0.29,0],[0,y-0.41,0],0.07,white,'tube'); s.bar('enamel',[0,y-0.31,0],[0,y-0.31,-0.19],0.034,white,'tube'); s.bar('enamel',[0,y-0.31,-0.176],[0,y-0.31,-0.19],0.06,white,'tube');
      // A piece of soap. Over it a glass shelf with a mug and a toothbrush, and the mirror in its clips.
      s.add('soap','enamel',[0.17,y+0.012,-0.125],one,'#a9825a');
      s.box('ribbed',[0,1.2,-0.115],[0.46,0.006,0.12],'#b4cbc4'); s.box('ribbed',[0,1.2,-0.055],[0.46,0.006,0.003],'#7fa596'); for (const e of [-1,1]) { s.box('metal',[e*0.19,1.194,-0.15],[0.014,0.012,0.07],chrome); s.box('metal',[e*0.19,1.2,-0.18],[0.02,0.05,0.008],chrome); }
      s.add('mug','enamel',[0.14,1.203,-0.115],one,'#e4e3da'); s.add('ring','enamel',[0.14,1.25,-0.075],[0.05,0.05,0.03],'#e4e3da',[0,Math.PI/2,0]); s.bar('enamel',[0.15,1.215,-0.105],[0.108,1.375,-0.13],0.007,'#b8362a'); s.box('enamel',[0.111,1.366,-0.12],[0.009,0.026,0.014],'#e8e6dc',[0,0,0.24]);
      s.box('mirror',[0,1.53,-0.178],[0.4,0.52,0.006]); for (const e of [-1,1]) for (const y of [1.272,1.788]) s.box('metal',[e*0.12,y,-0.177],[0.025,0.018,0.013],chrome);
    },
    stove() {
      const one = [1,1,1], iron = '#23211f', cream = '#e4e3da', front = Math.PI/2;
      for (const x of [-0.21,0.21]) for (const z of [-0.23,0.22]) s.add('tube','metal',[x,0.03,z],[0.035,0.06,0.035],iron);
      s.add('body','enamel',[0,0.425,-0.005],one,'#e0dfd6'); s.add('hob','enamel',[0,0.85,-0.005],one,cream);
      s.add('panel','enamel',[0,0.755,0.27],one,'#d2d1c6'); s.add('oven','enamel',[0,0.475,0.28],one,cream); s.add('drawer','enamel',[0,0.17,0.28],one,cream);
      // The glass of the oven in its frame, the handle, slots for the air.
      s.box('metal',[0,0.47,0.296],[0.3,0.2,0.006],chrome); s.add('pane','enamel',[0,0.47,0.298],one,'#1b1d1c');
      s.bar('metal',[-0.19,0.64,0.33],[0.19,0.64,0.33],0.018,chrome,'tube'); for (const x of [-0.17,0.17]) s.bar('metal',[x,0.64,0.29],[x,0.64,0.332],0.014,chrome,'tube');
      for (let k=0;k<9;k++) s.box('enamel',[-0.12+0.03*k,0.17,0.2955],[0.012,0.05,0.002],iron);
      for (let k=0;k<5;k++) { const x = -0.19+0.095*k; s.add('dial','enamel',[x,0.755,0.286],one,k===2 ? '#a8392b' : iron,[front,0,0]); s.box('enamel',[x,0.755,0.315],[0.009,0.04,0.012],k===2 ? '#a8392b' : iron); s.box('enamel',[x,0.77,0.3215],[0.003,0.011,0.001],white); }
      // Four burners, and a grate over each pair.
      for (const x of [-0.115,0.115]) {
        for (const z of [-0.13,0.11]) { s.add('burner','metal',[x,0.837,z],one,'#8b8a84'); s.add('cap','metal',[x,0.855,z],one,iron); for (let k=0;k<4;k++) { const t = k*front, c = Math.cos(t), i = Math.sin(t); s.bar('metal',[x+0.03*c,0.876,z+0.03*i],[x+(k%2 ? 0.115 : 0.1)*c,0.876,z+(k%2 ? 0.115 : 0.1)*i],0.009,iron); } }
        for (const e of [-1,1]) { s.bar('metal',[x+e*0.1,0.874,-0.245],[x+e*0.1,0.874,0.225],0.011,iron); s.bar('metal',[x-0.1,0.874,-0.01+e*0.235],[x+0.1,0.874,-0.01+e*0.235],0.011,iron); for (const z of [-0.245,0.225]) s.bar('metal',[x+e*0.1,0.836,z],[x+e*0.1,0.876,z],0.011,iron); }
      }
      s.add('lid','enamel',[0,1.075,-0.258],one,cream); for (const x of [-0.17,0.17]) s.bar('metal',[x-0.025,0.853,-0.25],[x+0.025,0.853,-0.25],0.016,chrome,'tube');
      // The kettle, and the gas pipe behind it all with its tap.
      s.add('kettle','enamel',[-0.115,0.881,-0.115],one,'#b8362a'); s.add('top','enamel',[-0.115,1.014,-0.115],one,'#b8362a'); s.add('beak','enamel',[-0.03,0.93,-0.07],one,'#b8362a',[0.42,0,-0.72]); s.add('grip','enamel',[-0.115,0.972,-0.115],one,iron,[0,-0.49,0]);
      s.bar('paint',[0.225,0.8,-0.279],[0.225,TALL,-0.279],0.024,'#b99a3c','tube'); s.bar('metal',[0.225,1.39,-0.279],[0.225,1.46,-0.279],0.036,'#a08a55','thin'); s.bar('metal',[0.225,1.425,-0.279],[0.225,1.425,-0.235],0.02,'#a08a55','tube'); s.box('paint',[0.225,1.4,-0.235],[0.014,0.075,0.008],'#8c2a1c');
    },
    sink() {
      const one = [1,1,1], body = '#d8d2bd';
      // The cupboard stops short of the bowl, and only its sides reach up to the enamel.
      s.box('paint',[0,0.035,-0.02],[0.56,0.07,0.44],'#4a443a'); s.box('paint',[0,0.36,-0.01],[0.594,0.58,0.49],body); s.box('paint',[0,0.725,0.225],[0.594,0.17,0.02],body); for (const e of [-1,1]) s.box('paint',[e*0.288,0.4,-0.01],[0.018,0.82,0.49],body);
      for (const e of [-1,1]) { s.add('door','paint',[e*0.147,0.435,0.247],one,'#e0dac6'); s.bar('metal',[e*0.03,0.58,0.275],[e*0.03,0.7,0.275],0.011,chrome,'tube'); for (const y of [0.59,0.69]) s.bar('metal',[e*0.03,y,0.25],[e*0.03,y,0.276],0.009,chrome); }
      s.add('bowl','enamel',[0,0.86,0],one,'#dfded4'); drain(0.687,0.03);
      mixer(1.05,-0.272);
      s.box('paint',[0,1.86,-0.12],[0.6,0.62,0.28],body); for (const e of [-1,1]) { s.add('leaf','paint',[e*0.147,1.86,0.029],one,'#e0dac6'); s.bar('metal',[e*0.03,1.6,0.057],[e*0.03,1.72,0.057],0.011,chrome,'tube'); for (const y of [1.61,1.71]) s.bar('metal',[e*0.03,y,0.03],[e*0.03,y,0.058],0.009,chrome); }
    },
    dining() { s.add('slab','paint',[0,0.731,0],[1,1,1],'#9fb3ac'); for (const e of [-1,1]) { s.box('metal',[0,0.695,e*0.25],[0.84,0.04,0.018],'#a9a9a2'); s.box('metal',[e*0.4,0.695,0],[0.018,0.04,0.5],'#a9a9a2'); } for (const x of [-0.4,0.4]) for (const z of [-0.25,0.25]) { s.bar('metal',[x*1.05,0,z*1.06],[x,0.718,z],0.028,'#a9a9a2','tube'); s.add('tube','paint',[x*1.05,0.015,z*1.06],[0.036,0.03,0.036],'#24221f'); } candle('kitchen'); },
    stool() { s.add('seat','paint',[0,0.4375,0],[1,1,1],'#9fb3ac'); for (const e of [-1,1]) { s.box('paint',[0,0.395,e*0.13],[0.26,0.05,0.018],white); s.box('paint',[e*0.13,0.395,0],[0.018,0.05,0.26],white); s.bar('paint',[e*0.147,0.16,-0.147],[e*0.147,0.16,0.147],0.02,white,'tube'); } for (const x of [-0.14,0.14]) for (const z of [-0.14,0.14]) s.bar('paint',[x*1.1,0,z*1.1],[x,0.42,z],0.034,white,'tube'); },
    sofa() { const tone = '#7d5a38'; s.box('cloth',[0,0.2,0.04],[1.7,0.2,0.8],'#5a4028'); for (const e of [-1,1]) { s.box('cloth',[e*0.425,0.36,0.09],[0.84,0.17,0.7],tone); s.box('cloth',[e*0.425,0.62,-0.3],[0.84,0.5,0.17],tone,[-0.16,0,0]); s.box('polish',[e*0.92,0.54,0.02],[0.055,0.06,0.78],wood); s.box('cloth',[e*0.92,0.32,0.02],[0.05,0.4,0.74],tone); for (const z of [-0.3,0.36]) polish([e*0.86,0.05,z],[0.05,0.1,0.05]); } },
    table() { polish([0,0.74,0],[0.95,0.028,0.46]); for (const x of [-0.42,0.42]) for (const z of [-0.18,0.18]) polish([x,0.365,z],[0.045,0.73,0.045]); candle('living'); },
    bed() {
      const one = [1,1,1], light = '#8a4f2c'; s.add('head','polish',[0,0,-0.955],one,wood); s.add('headpanel','polish',[0,0,-0.945],one,light); s.add('footboard','polish',[0,0,0.955],one,wood); for (const z of [0.945,0.965]) s.add('footpanel','polish',[0,0,z],one,light);
      for (const e of [-1,1]) { s.box('polish',[e*0.675,0.3,0],[0.026,0.17,1.88],wood); for (const z of [-0.945,0.945]) s.add('leg','polish',[e*0.67,0,z],one,'#3a2015'); } s.box('polish',[0,0.24,0],[1.32,0.02,1.88],'#5a3a24');
      s.add('sheet','linen',[0,0,0],one,'#dcd8cc'); s.add('blanket','wool',[0,0,0],one); s.add('lining','linen',[0,0,0],one,'#e4e1d8');
      s.add('pillow','linen',[-0.34,0.6,-0.67],one,'#e2ded2',[0.2,0.06,0]); s.add('slept','linen',[0.33,0.595,-0.655],one,'#dfe0dc',[0.16,-0.1,0]);
    },
    wardrobe() { polish([0,1.05,-0.01],[1.3,2.0,0.52]); for (let k=0;k<3;k++) { polish([-0.43+0.43*k,1.07,0.26],[0.42,1.9,0.022],'#8a4f2c'); knob(-0.43+0.43*k+(k ? -0.16 : 0.16),1.05,0.28); } for (const e of [-1,1]) polish([e*0.6,0.03,0],[0.06,0.06,0.4]); }
  };
  for (const [name,[a,b,,,turn]] of Object.entries(THINGS)) { at(a,b,turn); DRAW[name](); }
  // The one of the wall beside the bed changes its place (carpets-home.js).
  const poster = (s,{ n,w,h,tilt,pins }) => {
    s.box('poster',[0,0,0.002],[w,h,0.003],undefined,[0,0,tilt],[n,w,h,0]);
    for (const [e,i] of [[-1,1],[1,1],[-1,-1],[1,-1]]) {
      const [x,up] = pins ? [e*(w/2-0.022),i*(h/2-0.022)] : [e*(w/2-0.006),i*(h/2-0.006)], c = x*Math.cos(tilt)-up*Math.sin(tilt), d = x*Math.sin(tilt)+up*Math.cos(tilt);
      if (pins) s.add('ball','metal',[c,d,0.005],[0.017,0.017,0.009],'#d8b45c'); else s.box('tape',[c,d,0.0042],[0.085,0.026,0.0008],'#c9a65a',[0,0,-e*i*(0.72+0.12*Math.sin(n*5+e+2*i))]);
    }
  };
  for (const p of POSTERS) if (p.id!=='bruce') poster(at(p.a,p.b,p.turn,p.y),p);
  // What the one before left: the nails of the carpet, a nail over the poster, the heights on the frame of the kitchen door, and three telephones cut off.
  at(2.9,(GONE.carpet[1]+GONE.carpet[2])/2,Math.PI/2); for (let k=0;k<10;k++) if (k!==3 && k!==8) { const x = -1.06+0.2355*k, y = 2.085+0.004*Math.sin(k*2.7); s.bar('metal',[x,y,0],[x+0.002*Math.sin(k),y+0.006,0.018],0.004,'#6b625a'); s.add('ball','metal',[x+0.002*Math.sin(k),y+0.006,0.018],[0.012,0.012,0.005],'#6b625a'); }
  at(8.8,2.82,-Math.PI/2); s.bar('metal',[0,2.09,0],[0,2.097,0.018],0.004,'#6b625a'); s.add('ball','metal',[0,2.097,0.018],[0.012,0.012,0.005],'#6b625a');
  at(PENCIL.a,PENCIL.b-0.017).box('pencil',[0,(FRAME.low+FRAME.high)/2,0.0008],[FRAME.w,FRAME.high-FRAME.low,0.0006]);
  [[0.62,0.98,'#cfc3a4',0.13],[0.77,1.0,'#4a2a1c',0.07],[0.93,0.97,'#d9d2bd',0.19]].forEach(([b,y,tone,long],i)=>{
    at(2.8,b,-Math.PI/2).box('enamel',[0,y,0.011],[0.062,0.062,0.022],tone,[0,0,0.05*Math.sin(i*4)]); s.bar('enamel',[0,y,0.02],[0,y,0.028],0.044,tone,'tube');
    for (const [x,up] of [[-0.011,0.009],[0.011,0.009],[-0.011,-0.009],[0.011,-0.009]]) s.box('enamel',[x,y+up,0.0282],[0.003,0.01,0.001],'#15120f');
    // The wire hangs out of it, cut through, with the copper showing.
    const end = [0.012*Math.sin(i*3+1),y-0.03-long,0.022]; s.bar('enamel',[0,y-0.03,0.012],end,0.005,'#2a2622'); s.bar('metal',end,[end[0]+0.003,end[1]-0.012,0.025],0.002,'#c07a45');
  });
  // The clock in the bedroom, and in the hall a calendar to tear off, straight ahead as one comes out of the living room.
  const clock = createClock(inside,sheet), [clockX,clockZ] = place(CLOCK.a,CLOCK.b); clock.root.position.set(clockX,HOME.height+CLOCK.y,clockZ); clock.root.rotation.y = CLOCK.turn; group.add(clock.root);
  let torn = null; at(CALENDAR.a,CALENDAR.b,CALENDAR.turn,CALENDAR.y).box('paint',[0,0,0.002],[0.165,0.27,0.004],'#7c2f22'); s.box('enamel',[0,-0.02,0.011],[0.12,0.16,0.018],'#e6dfca'); s.box('metal',[0,0.066,0.0125],[0.124,0.012,0.022],'#8b8578'); s.box('page',[0,-0.02,0.0204],[0.12,0.16,0.0004]);
  s.bar('metal',[0,0.118,0],[0,0.118,0.012],0.006,'#6b625a','tube');
  // The switches, each with a rocker that tips over.
  const rocker = FITTINGS.rocker(), ivory = inside({ rough:0.2,color:'#e2dccb' }), rockers = SWITCHES.map(({ room,a,b,turn })=>{
    at(a,b,turn,1.35).add('plate','enamel',[0,0,0.007],[1,1,1],'#cfc8b4'); const holder = new THREE.Group(), key = new THREE.Mesh(rocker,ivory), [x,z] = place(a,b);
    holder.position.set(x,HOME.height+1.35,z); holder.rotation.y = turn; key.position.z = 0.014; holder.add(key); group.add(holder); return { room,key };
  });
  // The bath: what runs there, the seat of the toilet, and the chain with its handle.
  const bath = createBath(inside,LIVE,heard), links = new Stock(materials(),FITTINGS), [seatX,seatZ] = place(THINGS.toilet[0]-0.187,THINGS.toilet[1]), [chainX,chainZ] = place(THINGS.toilet[0]-0.2,THINGS.toilet[1]+0.255);
  bath.hinge.position.set(seatX,HOME.height+0.408,seatZ); bath.hinge.rotation.set(0,Math.PI/2,0,'YXZ'); const seat = new THREE.Mesh(FITTINGS.brim(),inside({ rough:0.24,color:'#4f2c1b',age:'paint *= 0.9+0.16*cloud(at*8.0);' })); bath.hinge.add(seat);
  links.at(chainX,chainZ,Math.PI/2); for (let k=0;k<43;k++) links.add('ring','metal',[0,1.99-0.0182*k,0],[0.012,0.025,0.012],'#8b8578',[0,k%2*Math.PI/2,0]); links.add('handle','polish',[0,1.17,0],[1,1,1],'#c98d5c'); links.build(bath.chain); group.add(bath.root);
  // The radio that Pavel Ivanovici gives away.
  const set = new Stock(s.materials,FITTINGS), radio = new THREE.Group(), [radioX,radioZ] = place(RADIO.a,RADIO.b); portable(set.at(radioX,radioZ,RADIO.turn,HOME.height+RADIO.y));
  set.build(radio); radio.visible = false; group.add(radio);
  // The player from the depot, on the bare floor, because there is nothing to put it on. Silver, as wide as a suitcase: two loudspeakers in chrome rings and two small ones above them, the scale between those, the door of the cassette with a vent below, knobs and keys on top, and a black handle.
  const boom = new Stock(s.materials,FITTINGS), player = new THREE.Group(), silver = '#b9bbbc', black = '#0d0e10', round = (x,y,s,ring) => { boom.add('dial','metal',[x,y,0.061],[s*1.14,0.35,s*1.14],chrome,[Math.PI/2,0,0]); boom.add('dial','enamel',[x,y,0.064],[s,0.35,s],ring ?? black,[Math.PI/2,0,0]); };
  boom.at(PLAYER.x,PLAYER.z,-2.5,HOME.height).box('enamel',[0,0.155,0],[0.5,0.28,0.12],silver); boom.box('enamel',[0,0.0,0],[0.44,0.03,0.09],black); boom.box('enamel',[0,0.296,0],[0.492,0.006,0.112],'#d2d3d2');
  for (const e of [-1,1]) { round(e*0.157,0.108,3.45); round(e*0.157,0.108,1.1,'#26282c'); round(e*0.207,0.243,1.15); boom.box('metal',[e*0.238,0.35,-0.01],[0.012,0.12,0.02],chrome); }
  boom.box('metal',[0,0.243,0.06],[0.336,0.064,0.006],chrome); boom.box('enamel',[0,0.243,0.062],[0.322,0.052,0.006],black); boom.box('scale',[0,0.243,0.0655],[0.31,0.04,0.002]);
  boom.box('metal',[0,0.157,0.06],[0.13,0.094,0.006],'#a4a6a7'); boom.box('enamel',[0,0.166,0.0635],[0.094,0.052,0.003],'#3a3532'); for (const e of [-1,1]) boom.add('dial','enamel',[e*0.024,0.166,0.0645],[0.42,0.06,0.42],'#e2ded2',[Math.PI/2,0,0]);
  boom.box('metal',[0,0.065,0.06],[0.13,0.06,0.006],chrome); boom.box('enamel',[0,0.065,0.062],[0.12,0.05,0.006],black); for (let k=0;k<7;k++) boom.box('enamel',[-0.045+0.015*k,0.065,0.0655],[0.004,0.04,0.002],'#33353a');
  for (const x of [-0.2,-0.16,-0.12,0.2]) boom.add('dial','metal',[x,0.297,0.01],[0.55,0.8,0.55],chrome); for (let k=0;k<6;k++) boom.box('metal',[-0.06+0.021*k,0.306,0.02],[0.017,0.014,0.024],chrome); boom.box('enamel',[0,0.41,-0.01],[0.488,0.022,0.024],black);
  boom.build(player); player.visible = false; group.add(player);
  // What turns in it once there is a cassette from the bazaar (../tape-deck.js).
  const reels = works(s.materials,{ tube:() => new THREE.CylinderGeometry(0.5,0.5,1,20) },Stock,{ hub:0.0055,hubs:[-1,1].map(e=>[e*0.021,0.168,0.0676]),cones:[-1,1].map(e=>[e*0.157,0.108,0.07]),cone:c=>c.add('ball','metal',[0,0,0],[0.05,0.05,0.02],'#8d8f92'),
    face(c,ware) { const [tone,stripe] = SHELLS[ware.id]; c.box('enamel',[0,0.166,0.0655],[0.09,0.05,0.002],tone); c.box('enamel',[0,0.17,0.0664],[0.08,0.034,0.001],stripe); c.box('enamel',[0,0.181,0.067],[0.07,0.01,0.0006],'#cfc4a4'); c.box('enamel',[0,0.168,0.067],[0.055,0.013,0.0006],'#17171a'); } });
  reels.root.position.set(PLAYER.x,HOME.height,PLAYER.z); reels.root.rotation.y = -2.5; reels.step(0); player.add(reels.root);
  // The one shelf in the flat, over the place of the fridge, and the tin that may come to stand on it.
  at(0,3.21,Math.PI/2).box('polish',[0,1.5,0.095],[0.62,0.022,0.19],'#9a7350'); for (const e of [-1,1]) { s.box('metal',[e*0.22,1.44,0.006],[0.02,0.13,0.008],'#5d5a52'); s.box('metal',[e*0.22,1.485,0.08],[0.02,0.008,0.15],'#5d5a52'); }
  const milk = new Stock(s.materials), can = new THREE.Group(), [canX,canZ] = place(0.1,3.17); milk.at(canX,canZ,0,HOME.height); condensed(milk,[0,1.511,0]); milk.build(can); can.visible = false; group.add(can);
  const own79 = o=>inside({ ...o,declare:DECLARE+(o.declare ?? ''),uniforms:{ ...LIVE,...o.uniforms } }); own79.safe = LIVE.safe;
  // What one may bring home from the queue (goods.js). The carpet hangs where the one before it did, and hides its mark on the wall.
  const cuts = { carpet:whole(),runner:whole(),blanket:whole(),cloth:whole() }, cloths = { ...s.materials,carpet:woven(weave('carpet'),cuts.carpet),runner:woven(weave('runner'),cuts.runner),tiger:woven(weave('tiger'),cuts.blanket),fur:woven(weave('fur'),cuts.blanket),checks:inside({ rough:0.28,declare:DECLARE+'uniform sampler2D marks; uniform vec4 cut;',uniforms:{ ...LIVE,cut:cuts.cloth,marks:{ value:weave('checks') } },age:CUT+`vec2 u = abs(n3.y)>0.5 ? vFace : vec2(fract((abs(n3.x)>0.5 ? here.z : here.x)/${f(THINGS.dining[2])}),vFace.y*${f(0.14/THINGS.dining[3])}); paint = texture2D(marks,u).rgb*(0.92+0.1*cloud(at*4.0));` }) };
  const bring = ([a,b,turn,y],draw) => { const [x,z] = place(a,b), one = new Stock(cloths,FITTINGS), g = new THREE.Group(); one.at(x,z,turn,HOME.height+y); draw(one); one.build(g); g.visible = false; group.add(g); return g; }, [,b0,b1,y0,y1] = GONE.carpet;
  const [da,db,dw,dd,dturn] = THINGS.dining, [sa,sb,,,sturn] = THINGS.sofa, wares = {
    tin_taken:can,
    carpet:bring([2.9,(b0+b1)/2,Math.PI/2,(y0+y1)/2],w=>w.box('carpet',[0,0,0.009],[b1-b0+0.04,y1-y0+0.04,0.014])),
    runner:bring([2.25,1.68,0,0],w=>w.box('runner',[0,0.007,0],[0.62,0.012,2])),
    cloth:bring([da,db,dturn,0.7455],w=>{ w.box('checks',[0,0,0],[dw+0.012,0.002,dd+0.012]); for (const e of [-1,1]) { w.box('checks',[0,-0.07,e*(dd/2+0.007)],[dw+0.012,0.14,0.002]); w.box('checks',[e*(dw/2+0.007),-0.07,0],[0.002,0.14,dd+0.012]); } }),
    thermos:bring([WINDOWS[0]-0.42,DEEP,0.5,GLASS.sill+0.0125],w=>thermos(w,[0,0,0.07])),
    glasses:bring([da,db,dturn,0.747],w=>glasses(w,[0.2,0,0.1])),
    // Over the back of the sofa and down to the floor, as steep as its cushions.
    blanket:bring([sa,sb,sturn,0],w=>{ w.box('tiger',[0,0.636,-0.207],[1.5,0.5,0.014],undefined,[-0.16,0,0]); w.box('fur',[0,0.879,-0.34],[1.5,0.014,0.2],undefined,[-0.16,0,0]); w.box('fur',[0,0.453,0.11],[1.5,0.014,0.68]); w.box('fur',[0,0.33,0.449],[1.5,0.25,0.014]); })
  }, laying = createLaying(group,wares,cuts,{ ...s.materials,enamel:s.materials.cloth });
  // The two from the bazaar, over that one or over the bare table (../oilcloth.js). Each comes off a roll of its own.
  const oils = Object.fromEntries(CLOTHS.map(({ look })=>{
    const cut = whole(), name = 'oil_'+look; cloths[name] = tableCloth(own79,look,{ cut },'uniform vec4 cut; ',CUT); const root = bring([da,db,dturn,0.7468],w=>{ w.box(name,[0,0,0],[dw+0.018,0.002,dd+0.018]); for (const e of [-1,1]) { w.box(name,[0,-0.077,e*(dd/2+0.01)],[dw+0.018,0.154,0.002]); w.box(name,[e*(dw/2+0.01),-0.077,0],[0.002,0.154,dd+0.018]); } });
    return [look,{ root,laying:createLaying(group,{ cloth:root },{ cloth:cut },{ ...s.materials,enamel:s.materials.cloth },{ cloth:(w,at)=>roll(w,at,0.7,0.09,look==='blue' ? ['#8fa6c4','#d8d6cc','#28508e'] : ['#d8ceb0','#6a3d86','#d8ceb0']) }) }];
  }));
  // The carpets from there, beside the bed and before it (../carpets.js).
  const carpets = carpetsAtHome({ make:own79,bring,cloths,whole,CUT,group,poster,Stock,laying:(ware,cut,draw)=>createLaying(group,ware,cut,{ ...s.materials,enamel:s.materials.cloth },draw) });
  // The toys from the bazaar, on the sill of the living room and on its floor. Along the plan b is towards the windows.
  const toys = toysAtHome({ ...s.materials,...toyMaterials(o=>inside({ ...o,declare:DECLARE+o.declare,uniforms:{ ...LIVE,...o.uniforms } })) },{ ...FITTINGS,...TOY_SHAPES },Stock,({ a,b },y)=>{ const [x,z] = place(a,b); return [x,HOME.height+y,z]; },
    { sill:Object.fromEntries(Object.entries(SILL).map(([id,a])=>[id,{ a,b:DEEP-0.07 }])),high:GLASS.sill+0.0125 }); group.add(toys.root);
  // The alarm clock from there, on the kitchen table (../alarm.js).
  const alarm = alarmClock(Stock,electricMaterials(o=>inside({ ...o,declare:DECLARE+(o.declare ?? ''),uniforms:{ ...LIVE,...o.uniforms } })),FITTINGS), stands = new THREE.Group(); stands.position.set(ALARM_AT.x,HOME.height+ALARM_AT.y,ALARM_AT.z); stands.rotation.y = ALARM_AT.turn; stands.visible = false; stands.add(alarm.root); group.add(stands);
  // From the lady with the books: the telephone, the coffee set, and the darkroom over the tub.
  const attic = atticAtHome(own79,{ ...s.materials,...atticMaterials(own79) },FITTINGS,Stock); group.add(attic.root);
  // What is left of the flowers, in a jar on the sill of the kitchen (../flowers.js).
  const jar = flowerJar(own79,Stock), [jarX,jarZ] = place(JAR_AT.a,JAR_AT.b-0.07); jar.root.position.set(jarX,HOME.height+GLASS.sill+0.0125,jarZ); group.add(jar.root);
  // The pictures he has hung up himself (../tools.js).
  const pictures = picturesAtHome(own79,toolMaterials(own79),Stock); group.add(pictures.root);
  s.build(group); group.name = 'flat 79'; const door = own.hang(group,[HOME.door+0.5,HOME.height,HOME.near-0.036],[HOME.door,HOME.height+1.045,HOME.near-0.004],[1,2.05]);
  const candles = createCandles(BURNING.map(n=>{ const [a,y,b] = CANDLES[n], [x,z] = place(a,b); return [x,HOME.height+y,z]; })); LIVE.fire.value = candles.fire.value; group.add(candles.root);
  // The switches are remembered by whoever built the flat, because it is built anew whenever one comes home. Until the player touches a switch its lamp is off, at any hour.
  const chosen = heard.chosen ?? {}, isOn = room => !!chosen[room];
  // The smoked sausage, on its nail beside the stove (../sausages.js).
  const ring = ringAtHome(own79,Stock), [ringX,ringZ] = place(RING_AT.a,RING_AT.b); ring.root.position.set(ringX,HOME.height+RING_AT.y,ringZ); ring.root.rotation.y = RING_AT.turn; group.add(ring.root);
  // The galoshes under the coats (../galoshes.js).
  const galoshes = galoshesAtHome(own79,Stock), [galoshX,galoshZ] = place(GALOSHES_AT.a,GALOSHES_AT.b); galoshes.root.position.set(galoshX,HOME.height,galoshZ); galoshes.root.rotation.y = GALOSHES_AT.turn; group.add(galoshes.root);
  // What the man with the car parts sells: it is there once it has been put there.
  const gadgets = Object.fromEntries([[DOG,DOG_AT],[HORN,HORN_AT],[KNOB,KNOB_AT]].map(([{ id },at])=>{ const one = GADGETS[id](own79), [x,z] = at.a===undefined ? [at.x,at.z] : place(at.a,at.b); one.position.set(x,(id===KNOB.id ? 0 : HOME.height)+at.y,z); one.rotation.y = at.turn ?? (id===HORN.id ? Math.PI : 0); if (id===KNOB.id) { one.rotation.x = Math.PI; const rose = one.getObjectByName('rose'); rose.rotation.x = Math.PI; rose.position.y = 0.074; } one.visible = false; (id===KNOB.id ? bath.chain : group).add(one); return [id,one]; }));
  // What the lady with the thermos flasks sells. The kettle that stood here and the orange shade go when hers come.
  const old = names => group.children.filter(o=>names.some(n=>o.name.startsWith('stock_'+n+'_'))), kitchen = kitchenAtHome(own79,{ kettle:old(['kettle','top','beak','grip']),shade:old(['hood']),light:LIVE.sieve.value,lamp:() => LIVE.lights.value[KITCHEN]*Math.max(0,LIVE.live ?? 0) }); group.add(kitchen.root); const pantry = pantryAtHome(own79); group.add(pantry.root); const fruit = fruitAtHome(own79,kitchenDoor); group.add(fruit.root); const cabbage = cabbageAtHome(own79); group.add(cabbage.root);
  return { root:group,gadgets,pantry,fruit,cabbage,kitchen,door,bath,jar,ring,galoshes,pictures,radio,player,reels,laying,toys,alarm,oils,carpets,phone:attic.phone,coffee:attic.coffee,dark:attic.dark,isOn,flip(room) { chosen[room] = !isOn(room); },
    // Tells whether a match was struck just now.
    step(delta,{ dusk,power,walker,camera,calm,yaw,pitch,tuned,dial,day,time }) {
      LIVE.live = power[ENTRY.line]; const lights = LIVE.lights.value, [left,near] = place(0,0); LIVE.who.value.set(walker.x-left,near-walker.z,1);
      // A bulb warms up and cools down, faster than one can follow but not at once.
      // The red lantern is lit for work, and the bulb goes out for as long.
      const { safe } = LIVE; safe.value += (safe.wanted-safe.value)*(1-Math.exp(-delta*9)); if (safe.value<0.002) safe.value = 0;
      names.forEach((name,i)=>{ lights[i] += (+(i===BATH && safe.wanted || isOn(name==='store' ? 'hall' : name))-lights[i])*(1-Math.exp(-delta*22)); });
      for (const { room,key } of rockers) key.rotation.x += ((isOn(room) ? 0.2 : -0.2)-key.rotation.x)*(1-Math.exp(-delta*40));
      LIVE.tuned.value += (tuned-LIVE.tuned.value)*(1-Math.exp(-delta*16)); LIVE.dial.value += (dial-LIVE.dial.value)*(1-Math.exp(-delta*3.5));
      if (day!==torn) { torn = day; page(paper.image.getContext('2d'),day); paper.needsUpdate = true; }
      clock.show(time);
      bath.step(delta,{ walker,yaw,pitch });
      return candles.step(delta,{ dusk,live:power[ENTRY.line],walker,camera,calm });
    } };
}
