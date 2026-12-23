// Flat 79 from the inside: two rooms, a kitchen and a bath, with only the basics in them. Loaded when its door first opens.
// The plan and what one bumps into are in flat-plan.js. Things are drawn around their own middle and look along +z.
import * as THREE from 'three';
import { Stock, surface } from './stock.js';
import { FITTINGS } from './fittings.js';
import { createCandles } from './candles.js';
import { ENTRY, HOME } from './stair-plan.js';
import { ROOMS, WALLS, WINDOWS, GLASS, DOORS, THINGS, SWITCHES, TALL, HEAD, DEEP, place } from './flat-plan.js';

const names = Object.keys(ROOMS), f = v => v.toFixed(3), vec = list => `vec${list.length}(${list.map(f)})`;
const table = (type,name,rows) => `const ${type} ${name}[${rows.length}] = ${type}[](${rows.map(vec)});`;
// Where the lamp of each room hangs [a, height, b, strength], the middle of its window, and a candle for when the power goes.
const LAMPS = { hall:[2.25,2.3,1.5,1.5],store:[1.9,2.2,2.4,0.7],bath:[0.8,2.32,0.95,1.5],kitchen:[1.4,2.02,4.1,2.3],living:[4.5,1.98,2.9,3.4],bedroom:[7.4,2.06,3.5,2.1] };
const LOOKS = { kitchen:WINDOWS[0],living:WINDOWS[1],bedroom:WINDOWS[2] };
// Where something on a thing is in the plan, from its place on that thing.
const upon = (name,x,z) => { const [a,b,,,turn] = THINGS[name], c = Math.round(Math.cos(turn)), s = Math.round(Math.sin(turn)); return [a+x*c+z*s,b+x*s-z*c,c]; };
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
// Shared by everything in the flat: how bright each lamp burns, how each candle does, and where the hero stands.
const LIVE = { lights:{ value:new Float32Array(names.length) },fire:{ value:null },who:{ value:new THREE.Vector3() } };

const DECLARE = `
  uniform float lights[${names.length}]; uniform vec4 fire[${BURNING.length}]; uniform vec3 who;
  ${table('vec3','MID',names.map(n=>{ const [a0,a1,b0,b1] = ROOMS[n]; return [(a0+a1)/2,TALL/2,(b0+b1)/2]; }))}
  ${table('vec3','HALF',names.map(n=>{ const [a0,a1,b0,b1] = ROOMS[n]; return [(a1-a0)/2,TALL/2,(b1-b0)/2]; }))}
  ${table('vec4','LAMP',names.map(n=>LAMPS[n]))}
  ${table('vec2','SKY',names.map(n=>[LOOKS[n] ?? 0,LOOKS[n] ? 1 : 0]))}
  ${table('vec4','CANDLE',names.map(n=>CANDLES[n] ? [...CANDLES[n],BURNING.indexOf(n)+1] : [0,0,0,0]))}
  ${table('vec4','FOOT',Object.values(THINGS).map(([a,b,w,d,turn])=>Math.abs(Math.sin(turn))>0.5 ? [a,b,d/2,w/2] : [a,b,w/2,d/2]))}
  ${table('vec4','PASSAGE',PASSAGES.map(([a,b,from,to])=>[a,b,names.indexOf(from),names.indexOf(to)]))}
  ${table('vec3','BLOCK',BLOCKS.map(b=>b[0]))}
  ${table('vec3','SIZE',BLOCKS.map(b=>b[1]))}
  // How much of a candle is seen from here, past the furniture and the hero. The further a shadow falls, the softer it is.
  float seen(vec3 here,vec3 flame) {
    vec3 way = flame-here, turn = 1.0/(way+vec3(1e-5)); float open = 1.0;
    for (int i=0;i<${BLOCKS.length};i++) { vec3 m = turn*(here-BLOCK[i]), k = abs(turn)*SIZE[i], a = -m-k, b = k-m; float in1 = max(max(a.x,a.y),max(a.z,0.0)), out1 = min(min(b.x,b.y),min(b.z,1.0)); open *= 1.0-smoothstep(0.0,0.012+0.05*in1,out1-in1); }
    float t = clamp(dot(who.xy-here.xz,way.xz)/max(dot(way.xz,way.xz),1e-4),0.0,1.0), y = here.y+way.y*t, side = length(here.xz+way.xz*t-who.xy), soft = 0.03+0.07*t;
    float body = length(vec2(side,max(0.0,max(0.2-y,y-1.3)))), head = length(vec2(side,(y-1.62)*0.8));
    return open*mix(1.0,smoothstep(0.19-soft,0.19+soft,body)*smoothstep(0.1-soft*0.7,0.1+soft*0.7,head),who.z);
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
      vec3 light = on*vec3(1.0,0.66,0.35)*lamp.w*mix(1.0,0.62,dusk)*(lit(lamp.xyz-here,n4,eye,paint,rough)+0.055*paint);
      vec3 pane = vec3(sky.x,1.65,${f(DEEP)})-here; float through = smoothstep(-0.15,0.9,pane.z)*pane.z/length(pane);
      light += mix(vec3(0.98,1.1,1.2),vec3(0.05,0.085,0.14),dusk)*mix(0.05*paint,(0.25+0.75*through)*2.3*lit(pane,n4,eye,paint,max(rough,0.3))+0.09*paint,sky.y);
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
      float top = mix(1.2,0.5,dusk), most = max(light.r,max(light.g,light.b)), over = max(0.0,most/top-0.5); glow += light*(over>0.0 ? top*(0.5+0.5*(1.0-exp(-2.0*over)))/most : 1.0); }` });
}

// Photographs from textures/. Where the paint is white the photo keeps its own colour, elsewhere the paint gives the hue.
function materials(hung = false) {
  const own = 'paint *= photoMean;', both = name => ({ map:name+'.jpg',normal:name+'_nor.jpg' });
  const seams = 'if (abs(n3.y)<0.5) paint *= 1.0-0.14*smoothstep(0.494,0.498,abs(fract((abs(n3.x)>0.5 ? here.z : here.x)/0.53)-0.5)); paint *= 0.88+0.17*cloud(at*1.1);';
  const glass = options => { const m = inside({ transparent:true,depthWrite:false,rough:0.08,...options }); m.userData.noShadow = true; return m; };
  return {
    // Wallpaper in lengths of half a metre: a damask in the rooms, an embossed one in the hall.
    damask:inside({ ...both('floral_jacquard'),size:1.3,depth:1.3,rough:0.75,age:seams }),
    embossed:inside({ ...both('wallpaper001a'),size:1.1,depth:1.6,rough:0.8,age:seams }),
    // Oil paint to the shoulder and whitewash above, with a hand-drawn line between them.
    kitchen:inside({ ...both('beige_wall_001'),size:1.8,depth:1.2,age:`
      float line = 1.5+0.004*grain(at*7.0); if (here.y<line) { paint *= vec3(0.43,0.66,0.6); rough = 0.38; } if (abs(here.y-line)<0.012) paint *= 0.5;
      paint *= 0.9+0.14*cloud(at*2.0);` }),
    tiled:inside({ ...both('tiles036'),size:1.5,depth:0.8,rough:0.16,age:'paint *= 0.9+0.14*cloud(at*2.0);' }),
    white:inside({ ...both('beige_wall_001'),size:1.8,depth:1.2,rough:0.95,age:`paint *= 0.92+0.1*cloud(at*2.0);
      // The slabs of the ceiling meet in a crack, and somebody upstairs once forgot a tap.
      if (n3.y<-0.5) { paint *= 1.0-0.35*smoothstep(0.012,0.002,abs(here.x-4.62+0.006*grain(at*9.0))); float ring = length(here.xz-vec2(3.5,4.7))+0.14*cloud(at*5.0); paint = mix(paint,paint*vec3(0.8,0.66,0.44),0.6*smoothstep(0.42,0.36,ring)*(0.35+0.65*smoothstep(0.24,0.36,ring))); }` }),
    parquet:inside({ ...both('herringbone_parquet'),size:2.2,depth:1.5,rough:0.34,age:own+'paint *= vec3(1.75,1.3,0.85); rough += 0.3*smoothstep(0.4,0.65,cloud(here.xz*1.3));' }),
    lino:inside({ ...both('old_linoleum_flooring_01'),size:1.7,rough:0.36,age:own+'float worn = smoothstep(0.5,0.68,cloud(here.xz*1.7+4.0)); paint *= 1.0-0.25*worn; rough += 0.3*worn;' }),
    clay:inside({ ...both('patterned_terracotta_tiling'),size:1.3,rough:0.4,age:own }),
    // Veneer under a thick polish, from Romania or from the Codru factory.
    polish:inside({ ...both('walnut_veneer'),size:1.1,rough:0.24 }),
    // Old brush strokes over wood: only its relief is left.
    paint:inside({ hung,normal:'walnut_veneer_nor.jpg',size:0.9,depth:0.7,rough:0.42,age:'paint *= 0.9+0.14*cloud(at*5.0);' }),
    enamel:inside({ rough:0.14,age:'paint *= 0.95+0.07*cloud(at*3.0);' }),
    metal:inside({ hung,rough:0.3,age:'paint *= 0.8+0.3*grain(at*30.0);' }),
    cloth:inside({ ...both('rough_linen'),size:0.3,depth:1.4,rough:0.97,age:'paint *= 0.86+0.22*cloud(at*6.0);' }),
    plaid:inside({ ...both('wool_boucle'),size:0.5,depth:1.4,rough:1,age:own }),
    leather:inside({ hung,...both('brown_leather'),size:0.45,depth:1.4,rough:0.45 }),
    // Glass shades and bulbs. extra: how bright, and in which room.
    bulb:inside({ rough:0.3,extra:true,age:'glow = paint*vec3(1.0,0.72,0.42)*vExtra.x*max(0.0,live)*lights[int(vExtra.y+0.5)];' }),
    // The flame shines through the top of the candle.
    wax:inside({ rough:0.35,age:`vec4 mine = here.z>2.9 ? CANDLE[${names.indexOf('kitchen')}] : CANDLE[${names.indexOf('living')}]; glow = fire[int(mine.w)-1].w*vec3(1.5,0.62,0.17)*exp(-34.0*max(0.0,mine.y-0.02-here.y));` }),
    mirror:inside({ rough:0.05,age:'paint = mix(vec3(0.2,0.22,0.23),vec3(0.5,0.52,0.5),smoothstep(0.25,0.75,vFace.y*0.6+0.4*vFace.x+0.1*cloud(at*2.0))); paint *= 1.0-0.4*smoothstep(0.46,0.5,max(abs(vFace.x-0.5),abs(vFace.y-0.5)));' }),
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

export function buildFlat() {
  const group = new THREE.Group(), s = new Stock(materials(),FITTINGS), own = new Stock(materials(true)).at(-0.51,0.045), white = '#ddd8ca', wood = '#7a4426', grey = '#c2c8c6';
  const at = (a,b,turn = 0,y = 0) => { const [x,z] = place(a,b); return s.at(x,z,turn,HOME.height+y); };
  // A saucer, the candle and its wick. The flame is in candles.js.
  const candle = room => { const [,x,z,y] = STANDS[room]; s.add('tube','enamel',[x,y+0.004,z],[0.09,0.008,0.09],white); s.add('cone','enamel',[x,y+0.01,z],[0.14,0.012,0.14],white,[Math.PI,0,0]); s.add('candle','wax',[x,y+0.014,z],[1,1,1],'#e6dcc0'); s.bar('paint',[x,y+0.142,z],[x+0.001,y+0.157,z],0.003,'#1c1815'); };

  // The shell: papered walls, floors, the ceiling, skirting.
  const walls = { hall:['embossed','#c9ae84'],store:['white','#ffffff'],bath:['white','#dfe9ea'],kitchen:['kitchen','#ffffff'],living:['damask','#dcbd88'],bedroom:['damask','#b4c0c0'] };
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
  // White tiles, a finger thick: around the bath up to the shoulder, and over the stove and the sink.
  for (const { room,a,b,y } of WALLS) if (room==='bath' && !y[0]) at((a[0]+a[1])/2,(b[0]+b[1])/2).box('tiled',[0,0.75,0],[a[1]-a[0]+0.016,1.5,b[1]-b[0]+0.016],grey);
  at(0,4.1).box('tiled',[0,1.2,0],[0.016,0.6,1.2],grey);
  // Door frames, and the doors themselves standing open against the wall.
  for (const [a0,a1,b0,b1,,top] of DOORS) if (top===HEAD) {
    const across = a1-a0<b1-b0, wide = across ? b1-b0 : a1-a0; at((a0+a1)/2,(b0+b1)/2,across ? Math.PI/2 : 0);
    for (const e of [-1,1]) s.box('paint',[e*(wide/2-0.012),top/2,0],[0.024,top,0.13],white); s.box('paint',[0,top-0.012,0],[wide,0.024,0.13],white); s.box('paint',[0,0.008,0],[wide,0.016,0.12],'#6e4527');
    for (const z of [-0.058,0.058]) { for (const e of [-1,1]) s.box('paint',[e*(wide/2+0.03),(top+0.06)/2,z],[0.07,top+0.06,0.018],white); s.box('paint',[0,top+0.03,z],[wide,0.07,0.018],white); }
  }
  for (const [a,b,turn,w,glazed] of [[1.735,0.53,Math.PI/2,0.72,0],[2.945,0.86,Math.PI/2,0.82,1],[1.43,2.945,Math.PI,0.78,1],[6.245,3.0,Math.PI/2,0.78,0]]) {
    at(a,b,turn).box('paint',[0,1.02,0],[w,2.02,0.036],white); s.box('paint',[0,0.42,0.02],[w-0.24,0.54,0.012],'#d3cdbd');
    if (glazed) { s.box('ribbed',[0,1.38,0.02],[w-0.24,1.08,0.012],'#b9c2ba'); for (const e of [-1,1]) s.box('paint',[e*(w/2-0.11),1.38,0.025],[0.025,1.12,0.02],white); } else s.box('paint',[0,1.38,0.02],[w-0.24,1.08,0.012],'#d3cdbd');
    s.add('ball','metal',[w/2-0.06,1,0.05],[0.05,0.05,0.05],'#b59a5a');
  }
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
  own.box('paint',[0,1.06,-0.02],[1.02,2.12,0.05],'#5a3320'); own.box('leather',[0,1.03,-0.055],[0.9,2.02,0.05],'#4b2f26'); for (let r=0;r<5;r++) for (let k=0;k<3;k++) own.add('ball','metal',[-0.3+0.3*k,0.25+0.4*r,-0.082],[0.022,0.022,0.012],'#b59a5a');
  own.box('metal',[-0.38,1.02,-0.095],[0.07,0.2,0.04],'#8b8578'); own.bar('metal',[-0.38,1.05,-0.13],[-0.26,1.05,-0.13],0.02,'#b2a082'); own.box('metal',[-0.36,1.36,-0.095],[0.13,0.09,0.045],'#4c4a45'); own.add('ball','metal',[0,1.52,-0.084],[0.03,0.03,0.015],'#c5ae78');
  at(2.25,0).box('cloth',[0,0.012,-0.42],[0.7,0.02,0.4],'#4d463c');
  at(2.25,0,Math.PI).box('enamel',[0,2.33,0.07],[0.2,0.28,0.13],'#25231f'); s.box('enamel',[0,2.38,0.136],[0.15,0.05,0.006],'#d8d2c0'); for (const e of [-1,1]) s.add('tube','enamel',[e*0.17,2.31,0.05],[0.05,0.09,0.05],white,[Math.PI/2,0,0]);
  s.bar('paint',[0.1,2.33,0.03],[0.5,2.52,0.03],0.016,'#3a342c');
  const shade = (a,b,y,size,light,room,tone = '#e8ddc4') => { at(a,b).bar('paint',[0,TALL,0],[0,y+size[1]/2,0],0.012,'#2a2723'); s.add('cone','paint',[0,TALL-0.03,0],[0.1,0.06,0.1],white); s.add('ball','bulb',[0,y,0],size,tone,undefined,[light,names.indexOf(room),0,0]); };
  shade(2.25,1.5,2.3,[0.2,0.2,0.2],1.7,'hall'); shade(0.8,0.95,2.36,[0.17,0.17,0.17],1.7,'bath');
  // The kitchen has an orange plastic shade.
  shade(1.4,4.1,2.0,[0.1,0.13,0.1],5,'kitchen'); s.add('cone','bulb',[0,2.07,0],[0.42,0.2,0.42],'#b8481c',undefined,[0.75,names.indexOf('kitchen'),0,0]);
  // Three horns in the living room, frosted tulips.
  at(4.5,2.9).bar('metal',[0,TALL,0],[0,2.1,0],0.022,'#a58a4a'); s.add('ball','metal',[0,2.1,0],[0.09,0.12,0.09],'#a58a4a'); s.add('cone','metal',[0,TALL-0.03,0],[0.13,0.07,0.13],'#a58a4a');
  for (let k=0;k<5;k++) { const t = k*1.2566+0.3, x = 0.25*Math.cos(t), z = 0.25*Math.sin(t); s.bar('metal',[0,2.09,0],[x,2.04,z],0.015,'#a58a4a'); s.add('cone','bulb',[x,2.13,z],[0.13,0.15,0.13],'#f0e2c6',[Math.PI,0,0],[2.2,names.indexOf('living'),0,0]); }
  shade(7.4,3.5,2.1,[0.34,0.15,0.34],1.8,'bedroom','#e6cfc0');
  at(1.62,2.4,Math.PI/2); for (const e of [-1,1]) { s.box('paint',[e*0.2,2.35,0.085],[0.38,0.44,0.03],white); s.add('ball','metal',[e*0.05,2.3,0.11],[0.025,0.025,0.025],'#8b8578'); }

  const polish = (p,size,tone = wood,turn) => s.box('polish',p,size,tone,turn), knob = (x,y,z) => s.add('ball','metal',[x,y,z],[0.026,0.026,0.026],'#c0a35c');
  const DRAW = {
    coats() { polish([0,1.72,-0.11],[1.1,0.12,0.025]); polish([0,1.96,0],[1.1,0.02,0.26]); for (const x of [-0.36,-0.02,0.33]) s.add('ball','metal',[x,1.71,-0.07],[0.03,0.03,0.05],'#8b8578');
      s.add('cone','cloth',[-0.36,1.12,-0.01],[0.34,1.0,0.2],'#3a3430'); for (const e of [-1,1]) s.add('tube','cloth',[-0.36+e*0.13,1.27,0],[0.09,0.58,0.1],'#3a3430',[0,0,e*0.09]); },
    tub() {
      s.box('enamel',[0,0.3,0.335],[1.58,0.52,0.02],'#d6d8d2'); for (const [x,z,w,d] of [[0,0.31,1.6,0.08],[0,-0.31,1.6,0.08],[-0.75,0,0.1,0.7],[0.75,0,0.1,0.7]]) s.box('enamel',[x,0.57,z],[w,0.06,d],'#e4e4dc'); s.box('enamel',[0,0.2,0],[1.44,0.04,0.58],'#c9c8bb'); for (const e of [-1,1]) { s.box('enamel',[0,0.38,e*0.275],[1.44,0.36,0.02],'#dcdcd3'); s.box('enamel',[e*0.71,0.38,0],[0.02,0.36,0.58],'#dcdcd3'); }
      s.bar('metal',[-0.72,0.86,-0.3],[-0.72,0.86,0.02],0.03,'#a9a9a2','tube'); s.bar('metal',[-0.72,0.86,-0.3],[-0.72,1.9,-0.31],0.018,'#a9a9a2'); s.add('cone','metal',[-0.66,1.92,-0.25],[0.1,0.05,0.1],'#a9a9a2',[0.5,0,0]);
    },
    toilet() { s.add('cone','enamel',[0,0.2,0.06],[0.3,0.4,0.4],'#e2e2da',[Math.PI,0,0]); s.add('tube','enamel',[0,0.39,0.08],[0.36,0.04,0.44],'#e2e2da'); s.add('ring','polish',[0,0.42,0.08],[0.38,0.46,0.1],'#5a3320',[Math.PI/2,0,0]); s.add('tube','mirror',[0,0.409,0.08],[0.2,0.01,0.26]);
      s.box('enamel',[0,1.95,-0.22],[0.42,0.3,0.17],'#d9d9d0'); s.bar('paint',[0,1.8,-0.24],[0,0.4,-0.2],0.045,'#c9c4b4','tube'); s.bar('metal',[0.17,1.86,-0.14],[0.17,1.2,-0.14],0.006,'#8b8578'); s.add('ball','polish',[0.17,1.17,-0.14],[0.03,0.06,0.03],'#5a3320'); },
    basin() { s.box('enamel',[0,0.8,0],[0.5,0.13,0.38],'#e4e4dc'); s.box('enamel',[0,0.862,0.02],[0.38,0.01,0.25],'#b9bbb2'); s.bar('metal',[0,0.74,0],[0,0.2,-0.1],0.045,'#8b8578','tube'); s.bar('metal',[0,0.88,-0.15],[0,1.0,-0.15],0.025,'#a9a9a2','tube'); s.bar('metal',[0,0.99,-0.15],[0,0.97,0],0.022,'#a9a9a2','tube');
      s.box('mirror',[0,1.5,-0.175],[0.4,0.5,0.01]); s.box('paint',[0,1.2,-0.12],[0.46,0.015,0.12],white); },
    stove() {
      const one = [1,1,1], iron = '#23211f', chrome = '#b4b4ad', cream = '#e4e3da', front = Math.PI/2;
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
      const one = [1,1,1], chrome = '#b4b4ad', steel = '#80837f', body = '#d8d2bd', z = -0.205;
      // The cupboard stops short of the bowl, and only its sides reach up to the enamel.
      s.box('paint',[0,0.035,-0.02],[0.56,0.07,0.44],'#4a443a'); s.box('paint',[0,0.36,-0.01],[0.594,0.58,0.49],body); s.box('paint',[0,0.725,0.225],[0.594,0.17,0.02],body); for (const e of [-1,1]) s.box('paint',[e*0.288,0.4,-0.01],[0.018,0.82,0.49],body);
      for (const e of [-1,1]) { s.add('door','paint',[e*0.147,0.435,0.247],one,'#e0dac6'); s.bar('metal',[e*0.03,0.58,0.275],[e*0.03,0.7,0.275],0.011,chrome,'tube'); for (const y of [0.59,0.69]) s.bar('metal',[e*0.03,y,0.25],[e*0.03,y,0.276],0.009,chrome); }
      s.add('bowl','enamel',[0,0.86,0],one,'#dfded4'); s.add('tube','metal',[0,0.687,0.03],[0.075,0.006,0.075],chrome); s.add('tube','metal',[0,0.689,0.03],[0.05,0.006,0.05],'#1f1e1c'); for (const t of [0,Math.PI/2]) s.box('metal',[0,0.692,0.03],[0.05,0.004,0.006],chrome,[0,t,0]);
      // The mixer on the wall: two pipes out of the tiles, a cross on each, and a long spout that swings.
      for (const e of [-1,1]) {
        s.bar('metal',[e*0.075,1.05,-0.272],[e*0.075,1.05,-0.262],0.06,steel,'tube'); s.bar('metal',[e*0.075,1.05,-0.27],[e*0.075,1.05,z],0.026,steel,'tube'); s.bar('metal',[e*0.075,1.05,-0.235],[e*0.075,1.05,-0.218],0.04,steel,'thin');
        s.bar('metal',[e*0.075,1.05,z],[e*0.135,1.05,z],0.026,steel,'tube'); for (const t of [0.5,0.5+Math.PI/2]) s.bar('enamel',[e*0.14,1.05-0.036*Math.sin(t),z-0.036*Math.cos(t)],[e*0.14,1.05+0.036*Math.sin(t),z+0.036*Math.cos(t)],0.016,white,'tube');
        s.bar('enamel',[e*0.132,1.05,z],[e*0.152,1.05,z],0.024,e<0 ? '#a8392b' : '#2f5f86','tube');
      }
      s.bar('metal',[-0.08,1.05,z],[0.08,1.05,z],0.034,steel,'tube'); s.bar('metal',[0,1.05,z],[0,1.05,z+0.035],0.03,steel,'thin'); s.add('spout','metal',[0,1.05,z+0.02],one,steel); s.bar('metal',[0,1.062,z+0.24],[0,1.04,z+0.241],0.025,steel,'tube');
      s.box('paint',[0,1.86,-0.12],[0.6,0.62,0.28],body); for (const e of [-1,1]) { s.add('leaf','paint',[e*0.147,1.86,0.029],one,'#e0dac6'); s.bar('metal',[e*0.03,1.6,0.057],[e*0.03,1.72,0.057],0.011,chrome,'tube'); for (const y of [1.61,1.71]) s.bar('metal',[e*0.03,y,0.03],[e*0.03,y,0.058],0.009,chrome); }
    },
    dining() { s.add('slab','paint',[0,0.731,0],[1,1,1],'#9fb3ac'); for (const e of [-1,1]) { s.box('metal',[0,0.695,e*0.25],[0.84,0.04,0.018],'#a9a9a2'); s.box('metal',[e*0.4,0.695,0],[0.018,0.04,0.5],'#a9a9a2'); } for (const x of [-0.4,0.4]) for (const z of [-0.25,0.25]) { s.bar('metal',[x*1.05,0,z*1.06],[x,0.718,z],0.028,'#a9a9a2','tube'); s.add('tube','paint',[x*1.05,0.015,z*1.06],[0.036,0.03,0.036],'#24221f'); } candle('kitchen'); },
    stool() { s.add('seat','paint',[0,0.4375,0],[1,1,1],'#9fb3ac'); for (const e of [-1,1]) { s.box('paint',[0,0.395,e*0.13],[0.26,0.05,0.018],white); s.box('paint',[e*0.13,0.395,0],[0.018,0.05,0.26],white); s.bar('paint',[e*0.147,0.16,-0.147],[e*0.147,0.16,0.147],0.02,white,'tube'); } for (const x of [-0.14,0.14]) for (const z of [-0.14,0.14]) s.bar('paint',[x*1.1,0,z*1.1],[x,0.42,z],0.034,white,'tube'); },
    sofa() { const tone = '#7d5a38'; s.box('cloth',[0,0.2,0.04],[1.7,0.2,0.8],'#5a4028'); for (const e of [-1,1]) { s.box('cloth',[e*0.425,0.36,0.09],[0.84,0.17,0.7],tone); s.box('cloth',[e*0.425,0.62,-0.3],[0.84,0.5,0.17],tone,[-0.16,0,0]); s.box('polish',[e*0.92,0.54,0.02],[0.055,0.06,0.78],wood); s.box('cloth',[e*0.92,0.32,0.02],[0.05,0.4,0.74],tone); for (const z of [-0.3,0.36]) polish([e*0.86,0.05,z],[0.05,0.1,0.05]); } },
    table() { polish([0,0.74,0],[0.95,0.028,0.46]); for (const x of [-0.42,0.42]) for (const z of [-0.18,0.18]) polish([x,0.365,z],[0.045,0.73,0.045]); candle('living'); },
    bed() {
      polish([0,0.6,-0.955],[1.44,0.8,0.04]); polish([0,0.42,0.955],[1.44,0.44,0.04]); for (const e of [-1,1]) polish([e*0.7,0.3,0],[0.03,0.2,1.9]); s.box('cloth',[0,0.4,0],[1.36,0.24,1.86],'#cfc6b2');
      s.box('plaid',[0,0.5,0.24],[1.4,0.07,1.4]); for (const e of [-1,1]) { s.box('plaid',[e*0.708,0.4,0.24],[0.015,0.24,1.4]); s.add('ball','cloth',[e*0.34,0.58,-0.66],[0.62,0.2,0.48],'#e6e0d2'); }
    },
    wardrobe() { polish([0,1.05,-0.01],[1.3,2.0,0.52]); for (let k=0;k<3;k++) { polish([-0.43+0.43*k,1.07,0.26],[0.42,1.9,0.022],'#8a4f2c'); knob(-0.43+0.43*k+(k ? -0.16 : 0.16),1.05,0.28); } for (const e of [-1,1]) polish([e*0.6,0.03,0],[0.06,0.06,0.4]); }
  };
  for (const [name,[a,b,,,turn]] of Object.entries(THINGS)) { at(a,b,turn); DRAW[name](); }
  // Posters over the bed, none quite straight: which one, where, width, height, tilt, and whether pins hold it or tape.
  for (const [n,a,b,turn,y,w,h,tilt,pins] of [[0,8.8,2.8,-Math.PI/2,1.6,0.62,0.8,0.02,true],[1,7.72,1.5,Math.PI,1.6,0.53,0.8,-0.026,false],[2,8.38,1.5,Math.PI,1.64,0.6,0.92,0.014,false]]) {
    at(a,b,turn,y).box('poster',[0,0,0.002],[w,h,0.003],undefined,[0,0,tilt],[n,w,h,0]);
    for (const [e,i] of [[-1,1],[1,1],[-1,-1],[1,-1]]) {
      const [x,up] = pins ? [e*(w/2-0.022),i*(h/2-0.022)] : [e*(w/2-0.006),i*(h/2-0.006)], c = x*Math.cos(tilt)-up*Math.sin(tilt), d = x*Math.sin(tilt)+up*Math.cos(tilt);
      if (pins) s.add('ball','metal',[c,d,0.005],[0.017,0.017,0.009],'#d8b45c'); else s.box('tape',[c,d,0.0042],[0.085,0.026,0.0008],'#c9a65a',[0,0,-e*i*(0.72+0.12*Math.sin(n*5+e+2*i))]);
    }
  }
  // The switches, each with a rocker that tips over.
  const rocker = FITTINGS.rocker(), ivory = inside({ rough:0.2,color:'#e2dccb' }), rockers = SWITCHES.map(({ room,a,b,turn })=>{
    at(a,b,turn,1.35).add('plate','enamel',[0,0,0.007],[1,1,1],'#cfc8b4'); const holder = new THREE.Group(), key = new THREE.Mesh(rocker,ivory), [x,z] = place(a,b);
    holder.position.set(x,HOME.height+1.35,z); holder.rotation.y = turn; key.position.z = 0.014; holder.add(key); group.add(holder); return { room,key };
  });
  s.build(group); group.name = 'flat 79'; const door = own.hang(group,[HOME.door+0.51,HOME.height,HOME.near-0.045],[HOME.door,HOME.height+1.05,HOME.near-0.004],[1,2.1]);
  const candles = createCandles(BURNING.map(n=>{ const [a,y,b] = CANDLES[n], [x,z] = place(a,b); return [x,HOME.height+y,z]; })); LIVE.fire.value = candles.fire.value; group.add(candles.root);
  // Until a switch is touched, a room with a window is lit only after dark, the others always.
  const chosen = {}, dark = dusk => Math.max(0,Math.min(1,(dusk-0.25)/0.65)), wants = (room,dusk) => room in chosen ? +chosen[room] : LOOKS[room] ? dark(dusk) : 1; let evening = 0;
  const isOn = room => wants(room,evening)>0.5;
  return { root:group,door,isOn,flip(room) { chosen[room] = !isOn(room); },
    // Tells whether a match was struck just now.
    step(delta,{ dusk,power,walker,camera,calm }) {
      evening = dusk; const lights = LIVE.lights.value, [left,near] = place(0,0); LIVE.who.value.set(walker.x-left,near-walker.z,1);
      // A bulb warms up and cools down, faster than one can follow but not at once.
      names.forEach((name,i)=>{ lights[i] += (wants(name==='store' ? 'hall' : name,dusk)-lights[i])*(1-Math.exp(-delta*22)); });
      for (const { room,key } of rockers) key.rotation.x += ((isOn(room) ? 0.2 : -0.2)-key.rotation.x)*(1-Math.exp(-delta*40));
      return candles.step(delta,{ dusk,live:power[ENTRY.line],walker,camera,calm });
    } };
}
