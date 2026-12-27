// The stairwell in the north block. Everything here is measured from the doorstep.
import * as THREE from 'three';
import { Stock, surface } from './stock.js';
import { makeTex } from './world-kit.js';
import { board, font } from './board.js';
import { seeded } from './geom.js';
import { DOORWAY, streetFrame, streetLeaf } from './doors.js';
import { ENTRY, BASE, HALF, BACK, JAMB, WINDOW, FLIGHT, LEVELS, END, RISE, FLOOR, TOP, HOME, CHUTE } from './stair-plan.js';
import { PARTS, WIDE, PAPERS, SHEET, drawPapers } from './stair-parts.js';

const lamp = [0.28,2.29,-3.06], green = '#327954', iron = '#3b4940', brown = '#683723';
// Which of the flats is the hero's: 79.
const MINE = 6;
// Where its door hangs, from the middle of the doorway: at the edge away from the handle.
const HINGE = { x:0.5,z:-0.02 };
// The doorways of the flats, and the wall [from, to] cut open for them on every floor, as pieces [middle, middle height, width, height].
const HOLE = { half:0.53,h:2.1 };
function pierced(from,to,doors) {
  const list = [], put = (a,b,low,high) => list.push([(a+b)/2,(low+high)/2,b-a,high-low]); let at = from;
  for (const d of doors) { put(at,d-HOLE.half,0,ceiling); at = d+HOLE.half; let y = 0; for (let f=0;f<LEVELS;f++) { const floor = RISE+f*FLOOR; put(d-HOLE.half,at,y,floor); y = floor+HOLE.h; } put(d-HOLE.half,at,y,ceiling); }
  put(at,to,0,ceiling); return list;
}
const plaster = '#e5d9be', ceiling = TOP+FLOOR;
const rearLamp = [0,2.36,-8.14], windowLamp = [0,2.36,-2.98];

// The lamps before the doors of the flats, a floor each, in the world. `LIT` is what is in each: 1 a good bulb, 0 a burnt one, -1 none, and -2 light although the bulb there is drawn by whoever turns it (../tools.js).
export const LAMPS = Array.from({ length:LEVELS },(_,i)=>[ENTRY.x+rearLamp[0],BASE+RISE+i*FLOOR+rearLamp[1],ENTRY.z+rearLamp[2]]), LIT = { value:new THREE.Vector3(1,1,1) };
// How yellow the day is that comes in by the window with the oilcloth (../oilcloth.js), 0 to 1.
export const TINTED = { value:0 };
const BURNS = 'uniform vec3 lamps; uniform float tinted; float lampOf(float n) { float v = n<0.5 ? lamps.x : n<1.5 ? lamps.y : lamps.z; return v>0.5 || v<-1.5 ? 1.0 : 0.0; }';

// Light only the surfaces on the same storey. Each bay repeats vertically,
// so the upstairs fixtures cost no extra point lights across the whole yard.
export function indoors(options) {
  const material = surface({ indoor:true,...options,uniforms:{ ...options.uniforms,lamps:LIT,tinted:TINTED },declare:BURNS+(options.declare ?? ''),age:'float gloss = 0.0;'+options.age+`
    {
      vec3 local = vSpot-vec3(${ENTRY.x},${BASE},${ENTRY.z.toFixed(1)});
      float storey = ${FLOOR}, line = max(0.0,power[${ENTRY.line}]);
      vec3 light = vec3(0.0), sheen = vec3(0.0), eye = normalize(cameraPosition-vSpot);
      // Oil paint is brushed on by hand, so what it mirrors is drawn out and uneven.
      vec3 skin = normalize(vOut+0.07*(vec3(grain(at*vec2(46.0,5.0)),grain(at*vec2(7.0,3.0)),grain(at*vec2(46.0,5.0)+9.0))-0.5));
      for (int i=0; i<2; i++) {
        bool rear = i==0;
        float floorY = rear ? ${RISE} : 0.0;
        floorY += storey*clamp(floor((local.y-floorY+0.025)/storey),rear ? 0.0 : 1.0,${LEVELS-1}.0);
        vec3 ray = (rear ? vec3(${rearLamp.map(v=>v.toFixed(2))}) : vec3(${windowLamp.map(v=>v.toFixed(2))}))+vec3(0.0,floorY,0.0)-local;
        float dist = dot(ray,ray), burns = rear ? lampOf(floor((floorY-${RISE})/storey+0.5)) : 1.0;
        float diffuse = 0.17+0.83*max(0.0,dot(normalize(ray),vOut));
        light += burns*line*vec3(1.0,0.69,0.38)*diffuse*(rear ? 1.2 : 0.75)/(0.6+dist);
        if (gloss>0.0) sheen += burns*line*vec3(1.0,0.72,0.42)*pow(max(0.0,dot(skin,normalize(normalize(ray)+eye))),90.0)*(rear ? 0.5 : 0.3)/(0.6+dist);
      }
      if (local.y>storey-0.01) {
        light += mix(vec3(0.16,0.22,0.29),vec3(0.27,0.2,0.1),tinted*step(local.y,2.0*storey-0.01))*(1.0-0.94*dusk)*smoothstep(-6.0,-1.3,local.z);
        vec3 pane = vec3(0.0,storey*clamp(floor((local.y+0.025)/storey),1.0,${LEVELS-1}.0)+1.5,-0.25)-local;
        if (gloss>0.0) sheen += vec3(0.13,0.16,0.19)*(1.0-0.94*dusk)*pow(max(0.0,dot(skin,normalize(normalize(pane)+eye))),26.0)*3.0/(1.5+dot(pane,pane));
      }
      glow += paint*light+gloss*sheen;
    }` });
  // Lamps throw no shadows, so the bulb in the hall would shine through the floor above it. It gets under the edge of the landing and a little way up the first flight, but not behind the letter boxes.
  // The door of flat 79 is left out, because it also stands in the light of the flat.
  const before = material.onBeforeCompile, edge = FLOOR-0.16, climb = (edge-lamp[1])/(lamp[2]-FLIGHT.start);
  if (!options.hung) material.onBeforeCompile = shader => {
    before(shader); shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_begin>',`
      vec3 stand = vSpot-vec3(${ENTRY.x},${BASE},${ENTRY.z.toFixed(1)}); float deep = max(0.0,${FLIGHT.start}-stand.z), under = ${edge.toFixed(2)}+${climb.toFixed(3)}*deep;
      float reach = smoothstep(under+0.12+0.16*deep,under+0.04-0.1*deep,stand.y)*(1.0-step(${FLIGHT.right},stand.x)*step(0.07,deep));
      ${THREE.ShaderChunk.lights_fragment_begin.replaceAll(/getPointLightInfo\([^;]*;/g,'$& directLight.color *= reach;')}`);
  };
  return material;
}

// Whitewash that has been brushed over the old one again and again. Boys stick burning matches to it, and each leaves a black sun.
const WHITEWASH = `
    paint *= (0.8+0.24*cloud(at*vec2(2.2,1.7)))*(0.93+0.12*grain(at*vec2(60.0,5.0)));
    { vec2 cell = at/0.47+0.3*vec2(grain(at*0.6),grain(at*0.6+5.0)), id = floor(cell), mid = 0.27+0.46*vec2(hash2(id*1.37+3.1),hash2(id*1.71+8.3)); float d = length(fract(cell)-mid)*0.47, lit = step(0.86,hash2(id*1.13+vec2(21.7,4.9)))*smoothstep(0.42,0.5,cloud(at*0.7+2.0));
      float soot = lit*(0.8*smoothstep(0.03,0.004,d)+0.6*smoothstep(0.13+0.06*grain(at*21.0),0.0,d)); paint *= 1.0-min(0.93,soot); }
    { float ring = cloud(at*0.8+31.0), edge = smoothstep(0.605,0.63,ring); paint *= mix(vec3(1.0),vec3(0.9,0.8,0.62),0.6*edge+0.9*smoothstep(0.02,0.0,abs(ring-0.615))); }
    { float crack = abs(grain(at*0.9+0.4*vec2(grain(at*3.0),grain(at*3.0+7.0)))-0.5)+0.01*grain(at*30.0); paint *= 1.0-0.5*smoothstep(0.012,0.004,crack)*smoothstep(0.5,0.6,cloud(at*0.6+12.0)); }`;
// Terrazzo: crushed stone in grey cement, ground flat. From far away only its average is left, so it does not sparkle.
const TERRAZZO = `
    { float fine = smoothstep(0.013,0.004,max(fwidth(at.x),fwidth(at.y))); vec3 stone = vec3(0.26,0.238,0.197);
      if (fine>0.0) { vec2 q = at/0.016, id = floor(q); float best = 9.0, pick = 0.0;
        for (int i=-1;i<2;i++) for (int j=-1;j<2;j++) { vec2 c = id+vec2(i,j); float h = hash2(c+0.5); vec2 off = c+0.15+0.7*vec2(h,hash2(c+5.5))-q; float d = length(off*vec2(1.0,0.75+0.6*h))/(0.24+0.34*hash2(c+11.5)); if (d<best) { best = d; pick = hash2(c+17.5); } }
        vec3 chip = pick<0.45 ? vec3(0.355,0.33,0.275) : pick<0.68 ? vec3(0.16,0.15,0.132) : pick<0.8 ? vec3(0.24,0.15,0.105) : vec3(0.29,0.275,0.245);
        stone = mix(stone,mix(vec3(0.24,0.22,0.183),chip,smoothstep(1.0,0.86,best)),fine); }
      paint = stone*(0.74+0.42*cloud(at*1.9)); rough = 0.62; still = 1.0; }`;

// Enamel up to the waist, whitewash above. A fine dark line follows the stairs.
function materials(hung = false) {
  const wall = indoors({ map:'plastered_wall_02.jpg',normal:'plastered_wall_02_nor.jpg',size:2.6,depth:0.65,age:`
    vec3 p = vSpot-vec3(${ENTRY.x},${BASE},${ENTRY.z.toFixed(1)});
    float rise = clamp((-p.z${FLIGHT.start})*${FLIGHT.rise/FLIGHT.run},0.0,${RISE});
    if (p.x>${FLIGHT.right}) rise = -rise;
    rise += ${FLOOR}*floor((p.y-rise+0.06)/${FLOOR});
    float h = p.y-rise, edge = h+0.015*grain(vec2(p.x+p.z,p.y)*5.0)+0.006*grain(vec2(p.x+p.z,p.y)*36.0);
    float flakes = cloud(at*vec2(4.0,6.0))*0.64+0.36*cloud(at*32.0)+0.09*(1.0-smoothstep(0.0,0.55,h)), bare = smoothstep(0.677,0.692,flakes);
    if (edge<1.51) {
      bool line = edge>1.48 || h<0.12;
      vec3 coat = line ? vec3(0.04,0.105,0.075) : vec3(0.098,0.385,0.245); gloss = line ? 0.7 : 1.0; rough = 0.5;
      // Brush marks, a shade that never quite matched, and the dark of hands and shoulders.
      coat *= (0.9+0.2*grain(at*vec2(120.0,2.5)))*(0.88+0.24*cloud(at*0.7+4.0));
      coat *= 1.0-0.3*smoothstep(0.42,0.0,abs(h-1.08))*smoothstep(0.4,0.65,cloud(at*vec2(1.6,3.0)+9.0));
      paint *= coat;
      // Under the green is the blue of the years before, and the plaster only under that.
      float older = smoothstep(0.641,0.65,flakes); paint = mix(paint,vec3(0.085,0.15,0.18)*(0.8+0.4*grain(at*40.0)),older); gloss *= 1.0-older;
      // Prams and boots.
      float scuff = smoothstep(0.66,0.74,grain(at*vec2(2.2,34.0)))*smoothstep(0.52,0.4,h)*smoothstep(0.1,0.2,h); paint = mix(paint,vec3(0.03),0.34*scuff); gloss *= 1.0-scuff;
    } else {
      paint *= 0.94+0.1*grain(at*vec2(70.0,5.0));
      float ran = smoothstep(0.55,0.75,grain(vec2(at.x*7.0,at.y*0.4)))*smoothstep(1.5,2.6,h); paint *= mix(vec3(1.0),vec3(0.82,0.72,0.55),0.55*ran);
    }
    paint = mix(paint,vec3(0.25,0.225,0.18)*(0.6+0.8*grain(at*50.0)),bare); gloss *= 1.0-bare; rough = mix(rough,0.95,bare);
    // The house has settled: a few long cracks.
    float crack = abs(grain(at*vec2(0.9,0.55)+0.35*vec2(grain(at*2.3),grain(at*2.3+7.0)))-0.5)+0.006*grain(at*26.0); paint *= 1.0-0.6*smoothstep(0.0065,0.0025,crack)*smoothstep(0.5,0.58,cloud(at*0.5+27.0));
    paint *= 0.45+0.55*smoothstep(0.0,0.45,h);
    paint *= 0.74+0.36*cloud(at*vec2(3.4,0.55));
    // Smoke curled up from two adjacent letter slots.
    if (p.y<2.77 && p.x>0.5 && p.z<-4.15 && p.z>-4.4) {
      float smoke = abs(p.x-1.35+0.12*sin(p.y*4.0)) + 0.52*abs(p.y-1.62);
      float soot = 1.0-smoothstep(0.58,1.3,smoke+0.65*(cloud(at*5.0)-0.5));
      paint *= mix(vec3(1.0),vec3(0.032,0.022,0.018),soot); gloss *= 1.0-soot;
    }` });
  // Landings: terrazzo above, whitewash below. The hall downstairs has the small fired tiles of every entrance, some of them gone and filled with cement.
  const floor = indoors({ map:'plastered_wall_02.jpg',normal:'plastered_wall_02_nor.jpg',size:2.6,depth:0.5,rough:0.9,age:`
    if (vOut.y>0.5) {
      if (abs(vSpot.y-${BASE})<0.01) {
        vec2 tile = at/0.1, id = floor(tile), f = min(fract(tile),1.0-fract(tile))*0.1; float px = max(fwidth(at.x),fwidth(at.y)), joint = smoothstep(0.0025+px,0.0012-px*0.3,min(f.x,f.y))*smoothstep(0.05,0.01,px), h = hash2(id+0.5);
        float lost = step(0.97,hash2(floor(at/0.2)+40.0)); bool red = mod(id.x+id.y,2.0)<0.5;
        paint = (red ? vec3(0.2,0.075,0.045) : vec3(0.33,0.235,0.125))*(0.8+0.32*h); paint = mix(paint,vec3(0.055,0.05,0.042),0.85*joint);
        paint = mix(paint,vec3(0.17,0.16,0.14)*(0.7+0.5*grain(at*60.0)),lost); rough = mix(0.5,0.95,max(lost,joint)); gloss = 0.45*(1.0-max(lost,joint)); still = 1.0;
        // Everybody walks from the door to the stairs, and brings the yard along.
        float way = abs(vSpot.x-${ENTRY.x}+0.35+0.16*(vSpot.z+${(-ENTRY.z).toFixed(1)})); float mud = smoothstep(0.35,0.7,cloud(at*2.4)+0.24*smoothstep(1.1,0.2,way)); paint = mix(paint,vec3(0.1,0.082,0.06),0.62*mud); gloss *= 1.0-0.8*mud;
      } else {${TERRAZZO}
        // Cast in fields, with a groove between them, cracked here and there, and grey along the walls where no broom gets.
        vec3 p = vSpot-vec3(${ENTRY.x},0.0,${ENTRY.z.toFixed(1)}); vec2 field = vec2(abs(abs(p.x)-0.75),abs(p.z+(p.z<-5.0 ? 8.3 : 2.45))); float groove = smoothstep(0.007,0.003,min(field.x,field.y)); paint = mix(paint,vec3(0.07,0.062,0.05),0.8*groove);
        float crack = abs(grain(at*0.8+0.35*vec2(grain(at*2.1),grain(at*2.1+7.0)))-0.5)+0.008*grain(at*28.0); paint *= 1.0-0.55*smoothstep(0.009,0.003,crack)*smoothstep(0.46,0.54,cloud(at*0.5+5.0));
        float dust = smoothstep(0.55,0.0,min(${HALF}-abs(p.x),${BACK}+p.z)+0.35*(cloud(at*3.0)-0.5)), trodden = smoothstep(0.42,0.66,cloud(at*1.4+3.0)); paint *= (1.0-0.42*dust)*(1.0-0.26*trodden); gloss = 0.2*(1.0-dust)*(1.0-trodden); }
      paint *= 0.72+0.36*cloud(at*2.7);
    } else if (vOut.y<-0.3) {${WHITEWASH}
      // The dust that the warm air of the bulb has carried up.
      if (vSpot.y<${(BASE+FLOOR).toFixed(2)}) paint *= mix(0.3,1.0,smoothstep(0.05,1.0,distance(vSpot.xz,vec2(${ENTRY.x+lamp[0]},${(ENTRY.z+lamp[2]).toFixed(2)}))+0.2*(cloud(at*4.0)-0.5)));
    } else { paint *= vec3(0.16,0.2,0.17); gloss = 0.4; }` });
  // A flight. Down both sides goes a painted border, and between the two the stone is bare.
  const march = indoors({ map:'plastered_wall_02.jpg',normal:'plastered_wall_02_nor.jpg',size:2.6,depth:0.4,rough:0.9,age:`
    float back = fract((vFace.y+0.03)/${FLIGHT.run}), worn = smoothstep(0.35,0.8,vFace.x);
    if (vOut.y<-0.3) {${WHITEWASH}}
    else if (abs(vOut.x)>0.6) { paint = vec3(0.13,0.045,0.028)*(0.8+0.4*cloud(at*6.0)); gloss = 0.6; }
    else {
      ${TERRAZZO}
      bool tread = vOut.y>0.3; gloss = tread ? 0.1+0.16*worn : 0.0;
      // Dirt stays in the corner at the back of a step, and the edge is polished in the middle.
      if (tread) paint *= mix(1.0,0.45+0.55*smoothstep(1.0,0.72,back),0.9)*(1.0+0.22*worn*smoothstep(0.35,0.1,back)); else paint *= 0.62+0.2*cloud(at*vec2(3.0,9.0));
      float rim = vFace.x+0.012*grain(at*8.0), coat = smoothstep(0.176,0.172,rim), gone = smoothstep(0.55,0.6,cloud(at*7.0)*0.66+cloud(at*39.0)*0.34+(tread ? 0.05 : -0.06));
      coat *= 1.0-gone; paint = mix(paint,vec3(0.15,0.05,0.03)*(0.75+0.4*cloud(at*5.0)),coat); gloss = mix(gloss,0.6,coat);
    }` });
  const slab = indoors({ map:'concrete_pavement_02.jpg',size:1.8,rough:0.8,age:'paint *= 0.68+0.45*cloud(at*2.7);' });
  const paint = indoors({ hung,rough:0.6,age:`
    float rust = smoothstep(0.628,0.69,cloud(at*9.0)*0.65+cloud(at*47.0)*0.35);
    paint = mix(paint,vec3(0.16,0.063,0.027),rust);
    paint *= 0.72+0.46*grain(at*38.0); gloss = 0.35*(1.0-rust);` });
  // Joinery, painted over every few years without scraping: grey wood where it has come off.
  const timber = indoors({ hung,rough:0.55,age:`
    float flake = cloud(at*vec2(6.0,3.4)+3.0)*0.6+cloud(at*vec2(38.0,21.0))*0.4, bare = smoothstep(0.635,0.65,flake);
    paint *= (0.86+0.22*grain(at*vec2(75.0,2.6)))*(0.74+0.42*cloud(at*2.1));
    paint = mix(paint,vec3(0.175,0.135,0.095)*(0.55+0.75*grain(at*vec2(80.0,3.0))),bare); rough = mix(rough,0.9,bare); gloss = 0.75*(1.0-bare);` });
  const vinyl = indoors({ rough:0.56,age:`
    vec2 stitch = 0.5-abs(fract(vFace)-0.5);
    paint *= (0.58+0.48*smoothstep(0.0,0.09,min(stitch.x,stitch.y)))*(0.8+0.36*grain(at*145.0));
    paint = mix(vec3(0.4,0.26,0.115),paint,smoothstep(0.035,0.055,length(stitch)));` });
  const bulb = surface({ indoor:true,rough:0.32,extra:true,uniforms:{ lamps:LIT },declare:BURNS,age:`float own = vExtra.y>0.5 ? lampOf(vExtra.y-1.0) : 1.0, there = vExtra.y<0.5 ? 1.0 : vExtra.y<1.5 ? lamps.x : vExtra.y<2.5 ? lamps.y : lamps.z; if (there<-0.5) discard; paint *= mix(0.12,1.0,own); glow = vec3(5.5,3.3,1.25)*vExtra.x*own*max(0.0,power[${ENTRY.line}]);` });
  const glass = indoors({ transparent:true,opacity:0.14,depthWrite:false,rough:0.32,age:`
    float streak = grain(at*vec2(90.0,2.0))*cloud(at*vec2(14.0,1.0));
    diffuseColor.a *= 0.32+streak*2.0;
    glow += vec3(0.15,0.17,0.19)*(1.0-dusk);` });
  glass.userData.noShadow = true;
  // Bottles and jars, dusty at the shoulders.
  const ware = indoors({ transparent:true,opacity:0.62,rough:0.2,age:'float dust = cloud(at*30.0)*smoothstep(-0.2,0.9,vOut.y); paint = mix(paint*0.6,vec3(0.4,0.38,0.33),0.6*dust); gloss = 1.6; diffuseColor.a = mix(0.42,0.8,dust);' }); ware.userData.noShadow = true;
  const mat = indoors({ rough:1,age:`
    vec2 border = abs(vFace-0.5);
    float binding = max(border.x,border.y);
    paint *= 0.6+0.5*grain(at*135.0);
    if (binding>0.415 && binding<0.46) paint *= 2.1;
    else paint *= 0.72+0.36*step(0.45,fract(vFace.y*22.0));` });
  return { wall,floor,march,slab,paint,timber,vinyl,glass,ware,mat,bulb,papers:hung ? undefined : papers(),mail:mailFaces(),numbers:numberPlates(hung) };
}

// Paper, chalk and felt pen, all from one picture. `extra` says which part of it.
function papers() {
  const map = makeTex(SHEET,SHEET,drawPapers); map.generateMipmaps = true;
  const material = indoors({ extra:true,rough:0.85,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{ drawn:{ value:map } },declare:'uniform sampler2D drawn;',
    age:`vec4 ink = texture2D(drawn,vExtra.xy+vFace*vExtra.zw); paint = ink.rgb*(0.82+0.25*cloud(at*7.0)); diffuseColor.a *= ink.a*(0.72+0.28*smoothstep(0.3,0.5,cloud(at*19.0)+0.2*step(0.99,ink.a)));` });
  material.userData.noShadow = true; return material;
}
// Hangs one of them on a wall at `at`, looking to where `turn` points, a little askew.
function pin(room,name,at,turn = 0,askew = 0) {
  const { at:[x,y,w,h],wide } = PAPERS[name];
  room.add('sheet','papers',at,[wide,wide*h/w,1],'#ffffff',[0,turn,askew],[x/SHEET,1-(y+h)/SHEET,w/SHEET,h/SHEET]);
}

export function stairwell(kit) {
  const { scene,stock } = kit;
  stock.at(ENTRY.x,ENTRY.z,0,BASE);
  board(kit,[1.08,1.72,0.025],[0.48,0.55],(c,w,h)=>{
    c.fillStyle = '#1f435a'; c.fillRect(0,0,w,h); c.strokeStyle = c.fillStyle = '#eee6cd'; c.lineWidth = 3; c.strokeRect(5,5,w-10,h-10);
    c.textAlign = 'center'; c.font = font(h*0.56); c.fillText('3',w/2,h*0.61); c.font = font(h*0.14); c.fillText('73 – 108',w/2,h*0.84);
  });

  const room = new Stock(materials(),{ ...DOORWAY,...PARTS }).at(ENTRY.x,ENTRY.z,0,BASE), home = new Stock(materials(true),DOORWAY).at(-HINGE.x,-HINGE.z);
  room.box('floor',[0,-0.095,-BACK/2],[2*HALF,0.2,BACK],'#9c9180');
  room.box('floor',[0,ceiling,-BACK/2],[2*HALF,0.18,BACK],'#b9ad96');
  for (const [x,y,w,h] of pierced(-HALF,HALF,[-1.02,1.02])) room.box('wall',[x,y,-BACK-0.05],[w,h,0.1],plaster);
  for (const s of [-1,1]) {
    // End at the return wall so the painted edge stays behind the neighbouring flat's window.
    for (const [z,y,d,h] of pierced(-BACK,-1.25,[-8.15])) room.box('wall',[s*(HALF+0.05),y,z],[0.1,h,d],plaster);
    room.box('wall',[s*(HALF+JAMB)/2,1.39,-1.27],[HALF-JAMB,2.78,0.07],'#e5d9be');
    room.box('wall',[s*(JAMB-0.01),1.12,-0.65],[0.032,2.24,1.3],'#d3c9ae');
  }
  room.box('wall',[0,2.51,-1.27],[JAMB*2,0.54,0.07],'#e5d9be');
  room.box('wall',[(HALF+FLIGHT.right)/2,1.32,FLIGHT.start-0.06],[HALF-FLIGHT.right,2.64,0.12],'#e5d9be');
  // Both leaves of the street door stand open, a little further than square.
  streetFrame(stock,[0,0,0.03],0.73,2.19,brown);
  for (const s of [-1,1]) {
    for (const one of [stock,room]) one.at(ENTRY.x+s*0.73,ENTRY.z+0.03,s*1.66,BASE);
    streetLeaf(stock,s,[0,0.018,0],brown,(at,size)=>room.box('glass',at,size,'#a9b5b5'));
  }
  for (const one of [stock,room]) one.at(ENTRY.x,ENTRY.z,0,BASE); mailboxes(room);
  stairStack(room,home);
  room.at(ENTRY.x,ENTRY.z,0,BASE);
  // A fuse box with surface-mounted conduit on the way out.
  for (const x of [1.47,1.54,1.61]) room.bar('paint',[x,2.78,-1.36],[x,1.94,-1.36],0.032,'#958c74','tube');
  room.box('paint',[1.54,1.64,-1.4],[0.59,0.66,0.19],iron);
  room.box('paint',[1.54,1.64,-1.51],[0.56,0.63,0.04],'#858878');
  for (let i=0;i<4;i++) room.box('paint',[1.54,1.88-i*0.028,-1.536],[0.28,0.014,0.014],'#231c16');
  room.add('ball','paint',[1.75,1.57,-1.55],[0.04,0.04,0.04],iron);
  pin(room,'volt',[1.54,1.66,-1.533],Math.PI,0.03);
  hall(room);
  // A porcelain socket on a length of flex. The same line feeds the flats above it.
  const [x,y,z] = lamp;
  room.bar('paint',[x,2.64,z],[x,y+0.12,z],0.016,'#23211f');
  room.bar('paint',[x,y+0.17,z],[x,y+0.06,z],0.078,'#d2c7af','tube');
  room.add('ball','bulb',lamp,[0.107,0.15,0.107],'#c1a991',undefined,[1,0,0,0]);
  const light = new THREE.PointLight('#ffcb86',0,5.6,1.85);
  light.position.set(ENTRY.x+x,BASE+y,ENTRY.z+z);
  scene.add(light); room.build(scene);
  // The hero's own door opens onto the landing.
  const doorX = HOME.door, wallZ = ENTRY.z-BACK;
  return { lamp:light,door:home.hang(scene,[doorX+HINGE.x,HOME.height,wallZ+HINGE.z],[doorX,HOME.height+1.045,wallZ-0.069],[1,2.05]) };
}

// One atlas of stencilled numbers for the surviving doors.
function mailFaces() {
  const map = makeTex(1024,768,c=>{
    c.fillStyle = '#fff'; c.fillRect(0,0,1024,768); c.fillStyle = '#262623'; c.font = font(45);
    for (let i=0;i<16;i++) c.fillText(73+i,256*(i%4)+19,192*Math.floor(i/4)+151);
  });
  return surface({ indoor:true,extra:true,rough:0.62,metal:0.18,uniforms:{ labels:{ value:map } },declare:'uniform sampler2D labels;',age:`
    if (vOut.z>0.7) paint *= texture2D(labels,(vFace+vExtra.xy)/4.0).rgb;
    float peel = cloud(at*14.0)*0.67+grain(at*100.0)*0.33;
    paint = mix(paint,vec3(0.19,0.075,0.024),smoothstep(0.56,0.65,peel));
    vec2 d = at-vec2(${ENTRY.x+1.32},${BASE+1.4});
    paint *= 0.04+0.96*smoothstep(0.22,0.69,length(d)+0.5*(peel-0.5));` });
}

function mailboxes(room) {
  const pick = seeded(733), z = FLIGHT.start+0.19, ash = '#201d19';
  room.box('paint',[1.38,1.3,z-0.1],[1.52,1.16,0.2],ash);
  for (let i=0;i<16;i++) {
    const col = i%4, row = Math.floor(i/4), x = 0.825+col*0.37, y = 1.72-row*0.28;
    if (i===5 || i===6) {
      room.box('paint',[x,y,z+0.007],[0.35,0.26,0.014],'#080706');
      room.box('paint',[x,y-0.12,z+0.088],[0.35,0.024,0.18],ash,[0.18,0.02,0]);
      if (i===5) room.box('mail',[x-0.08,y-0.05,z+0.16],[0.35,0.26,0.018],ash,[0.12,-1.1,-0.25],[col,3-row,0,0]);
      continue;
    }
    room.box('mail',[x,y,z+0.016],[0.36,0.27,0.023],['#7d938a','#97a9a2','#77898c'][i%3],[0,0,0.04*(pick()-0.5)],[col,3-row,0,0]);
    room.box('paint',[x,y+0.05,z+0.03],[0.29,0.034,0.01],'#100e0c');
    room.box('paint',[x,y+0.074,z+0.04],[0.31,0.013,0.03],iron,[0.28,0,0]);
    room.add('thin','paint',[x+0.11,y-0.06,z+0.032],[0.036,0.015,0.036],'#c7ae7c',[Math.PI/2,0,0]);
    if (i===3 || i===12) room.box('slab',[x,y+0.075,z+0.066],[0.22,0.084,0.005],'#e5d7b6',[0.87,0,-0.12]);
  }
  for (let i=0;i<28;i++) room.box('paint',[0.9+0.98*pick(),0.006,z+0.8*pick()],[0.02+pick()*0.065,0.008,0.04],i%5 ? ash : '#c7b899',[0,pick()*6,0]);
}

function stairStack(room,home) {
  const { start,right } = FLIGHT;
  // Both risers pass through the flat landings, against the wall before the first tread.
  const pipeX = -HALF+0.12;
  for (const z of [start+0.32,start+0.55]) {
    room.bar('paint',[pipeX,0,z],[pipeX,ceiling,z],0.11,green,'tube');
    for (let y=0.42;y<ceiling;y+=RISE) {
      room.bar('paint',[pipeX,y,z],[pipeX,y+0.085,z],0.15,iron,'tube');
      room.box('paint',[-HALF+0.06,y+0.04,z],[0.12,0.055,0.065],iron);
    }
  }
  room.box('wall',[(HALF+right)/2,0.64,(start+END)/2],[HALF-right,1.28,start-END],iron);
  for (let floor=0;floor<LEVELS;floor++) {
    const base = BASE+floor*FLOOR;
    room.at(ENTRY.x,ENTRY.z,0,base);
    if (floor) {
      room.box('floor',[0,-0.08,(start-WINDOW.depth)/2],[2*HALF,0.16,-start-WINDOW.depth],'#cfc6b0');
      windowBay(room,floor);
      fixture(room,windowLamp,0.48);
    }
    flight(room,false);
    room.at(ENTRY.x,ENTRY.z,0,base+RISE);
    room.box('floor',[0,-0.08,(END-BACK)/2],[2*HALF,0.16,BACK+END],'#cfc6b0');
    fixture(room,rearLamp,0.84,floor+1);
    flight(room,true);
    if (floor===LEVELS-1) {
      // The upper stair is behind a locked steel grille.
      for (let x=right;x<=HALF;x+=0.117) room.bar('paint',[x,0,END],[x,2.69,END],0.025,iron);
      for (const y of [0.07,0.9,2.12,2.64]) room.box('paint',[(HALF+right)/2,y,END],[HALF-right,0.05,0.05],iron);
      room.box('paint',[right+0.17,1,END-0.036],[0.17,0.23,0.04],brown);
      // The next flight's underside must rise with the stairs below it.
      room.box('floor',[(right-HALF)/2,RISE*1.5-0.08,(END+start)/2],
        [HALF+right,0.16,Math.hypot(start-END,RISE)],'#b9ad96',[Math.atan(RISE/(start-END)),0,0]);
      room.box('wall',[0,2.1,start],[HALF*2,RISE,0.08],plaster);
    }
    apartments(room,home,floor,base+RISE);
    meters(room,floor,base+RISE);
  }
  chute(room); belongings(room);
  // Ceiling over the highest window.
  room.at(ENTRY.x,ENTRY.z,0,BASE+LEVELS*FLOOR);
  room.box('floor',[0,-0.08,(start-WINDOW.depth)/2],[2*HALF,0.16,-start-WINDOW.depth],'#cfc6b0');
}

// Both flights are open underneath, each cast in one piece (stair-parts.js). Steel balusters, two to a step, and a rail of brown plastic that goes on around the turn.
function flight(room,back) {
  const { start,run,count,rise,right } = FLIGHT, dir = back ? 1 : -1, z0 = back ? END : start, z1 = back ? start : END;
  const width = back ? WIDE.back : WIDE.up, x = back ? HALF-width/2 : width/2-HALF, rail = right+dir*0.11, slope = -dir*Math.atan(rise/run), long = Math.hypot(start-END,RISE);
  room.add(back ? 'marchBack' : 'marchUp','march',[x,0,z0],[1,1,1],'#cfc6b0',[0,back ? Math.PI : 0,0]);
  for (let i=0;i<=2*count;i++) {
    const z = z0+dir*run*i/2, post = i%6===0, foot = Math.min(count,Math.floor(i/2)+1)*rise-(i===2*count ? 0 : 0.01), top = i*rise/2+(post ? 0.99 : 0.95);
    room.box('paint',[rail,(foot+top)/2,z+dir*0.03],[post ? 0.03 : 0.014,top-foot,post ? 0.03 : 0.014],iron);
  }
  for (const [h,w,t,tone,kind] of [[0.955,0.035,0.008,iron,'paint'],[0.985,0.05,0.04,brown,'rail']]) room.box(kind==='rail' ? 'timber' : 'paint',[rail,h+RISE/2,(z0+z1)/2],[w,t,long],tone,[slope,0,0]);
  room.bar('timber',[rail,1.004,z0],[rail,1.004+RISE,z1],0.05,brown,'tube');
  // Around the turn at its upper end, to the rail of the next flight.
  const other = right-dir*0.11, y = 1.004+RISE, out = z1+dir*0.09;
  for (const [a,b] of [[[rail,y,z1],[rail,y,out]],[[rail,y,out],[other,y,out]],[[other,y,out],[other,y,z1]]]) room.bar('timber',a,b,0.05,brown,'tube');
  for (const e of [rail,other]) room.add('ball','timber',[e,y,out],[0.05,0.05,0.05],brown);
}

function fixture(room,position,strength,own = 0) {
  const [x,y,z] = position;
  room.bar('paint',[x,2.66,z],[x,y+0.12,z],0.022,iron);
  room.add('cone','paint',[x,y+0.1,z],[0.26,0.11,0.26],'#aa9981');
  room.add('ball','bulb',position,[0.135,0.16,0.135],'#c1a991',undefined,[strength,own,0,0]);
}

function windowBay(room,floor) {
  const frame = '#cdc4ab', { half,depth } = WINDOW, pane = -depth+0.05;
  // Continue the landing into the stair bay. Only the thin facade panel surrounds the glass.
  for (const s of [-1,1]) {
    room.box('wall',[s*(HALF+half)/2,1.4,-1.28],[HALF-half,FLOOR,0.06],plaster);
    room.box('wall',[s*(half+0.03),1.4,-(1.31+depth)/2],[0.06,FLOOR,1.31-depth],plaster);
    room.box('wall',[s*(half+0.75)/2,1.4,-depth-0.03],[half-0.75,FLOOR,0.06],plaster);
  }
  room.box('wall',[0,0.39,-depth-0.03],[1.5,0.78,0.06],plaster);
  room.box('wall',[0,2.49,-depth-0.03],[1.5,0.62,0.06],plaster);
  for (const x of [-0.73,0.17,0.73]) room.box('timber',[x,1.48,pane],[0.075,1.4,0.13],frame);
  for (const y of [0.8,1.86,2.15]) room.box('timber',[0,y,pane],[1.5,0.067,0.135],frame);
  // On the first floor the large pane is gone (../oilcloth.js).
  if (floor===1) { room.box('glass',[0.45,1.48,pane],[0.57,1.36,0.008],'#94a09d'); room.box('glass',[-0.28,2.0,pane],[0.89,0.32,0.008],'#94a09d'); } else room.box('glass',[0,1.48,pane],[1.47,1.36,0.008],'#94a09d');
  room.box('timber',[0,0.77,pane-0.17],[1.75,0.045,0.38],frame);
  // Strips of newspaper are glued over the gaps for the winter. The handle has been painted along with the rest.
  for (const x of [-0.685,0.125,0.215,0.685]) room.box('slab',[x,1.32,pane-0.067],[0.035,1.04,0.002],'#d8cfb4',[0,0,0.006]);
  for (const y of [0.842,1.818]) for (const [x,w] of [[-0.28,0.85],[0.45,0.5]]) room.box('slab',[x,y,pane-0.0665],[w,0.032,0.002],'#d8cfb4',[0,0,0.005]);
  room.box('timber',[0.17,1.25,pane-0.075],[0.024,0.12,0.02],frame); room.box('timber',[0.17,1.3,pane-0.1],[0.018,0.018,0.05],frame); room.box('timber',[0.17,1.25,pane-0.12],[0.018,0.11,0.016],frame);
  // Someone has left a geranium on the sill.
  if (floor===1) {
    const x = 0.52, z = pane-0.24, pick = seeded(73);
    room.add('cone','paint',[x,0.9,z],[0.22,0.19,0.22],'#a35732',[Math.PI,0,0]);
    room.add('tube','paint',[x,0.98,z],[0.24,0.045,0.24],'#b66540');
    room.add('tube','paint',[x,1.005,z],[0.2,0.01,0.2],'#30251d');
    for (let i=0;i<12;i++) {
      const tip = [x+0.35*(pick()-0.5),1.06+0.22*pick(),z+0.18*(pick()-0.5)];
      room.bar('paint',[x,1,z],tip,0.008,'#476138');
      room.add('ball','paint',tip,[0.11,0.015,0.09],i%2 ? '#526330' : '#3c5b32',[pick(),i,pick()]);
    }
  }
  // Cast iron radiator underneath the window, on the pipe that comes up beside it.
  const deep = pane-0.17, tone = floor===1 ? '#849380' : '#a8987b'; for (let i=0;i<9;i++) room.add('rib','paint',[-0.36+i*0.083,0.12,deep],[1.02,1,0.9],tone);
  for (const y of [0.165,0.655]) room.bar('paint',[0.3,y,deep],[1.33,y,deep],0.028,tone,'tube'); room.bar('paint',[1.33,0,deep],[1.33,FLOOR-0.16,deep],0.034,tone,'tube'); room.bar('paint',[0.33,0.155,deep],[0.33,0.205,deep],0.045,iron,'tube');
}

// Downstairs: a board of notices, a grating to scrape one's boots on, and what the boys wrote.
function hall(room) {
  const x = -HALF+0.012, side = Math.PI/2, z = -2.75;
  room.box('timber',[x+0.004,1.62,z],[0.022,0.66,0.98],'#6d5638'); for (const e of [-1,1]) { room.box('timber',[x+0.01,1.62+e*0.33,z],[0.036,0.04,1.02],brown); room.box('timber',[x+0.01,1.62,z+e*0.49],[0.036,0.7,0.04],brown); }
  [['chute',-0.31,0.03,0.02],['gas',-0.06,-0.02,-0.03],['bulb',0.19,0.04,0.05],['pram',0.385,-0.13,-0.06]].forEach(([name,along,up,askew],k)=>pin(room,name,[x+0.0165+0.001*k,1.62+up,z-along],side,askew));
  for (let i=0;i<15;i++) room.box('paint',[-0.49+i*0.07,0.008,-0.72],[0.012,0.018,0.42],iron); for (const e of [-1,1]) room.box('paint',[0,0.008,-0.72+e*0.21],[1.02,0.02,0.014],iron);
  pin(room,'zimbru',[HALF-0.002,1.2,-2.5],-side,0.02); pin(room,'tally',[HALF-0.002,1.28,-3.45],-side); pin(room,'disco',[-HALF+0.002,1.52,-5.15],side,0.4);
}

// Between the two doors in the middle, a steel cupboard with the meters of the four flats and their fuses. From it the wires go to every door, nailed to the wall one after another as they were needed.
function meters(room,floor,y) {
  const z = -BACK, tone = ['#7f8674','#8b8a7c','#78807e'][floor], ajar = floor===2, wall = [0.012,'#d9d1bb'];
  room.at(ENTRY.x,ENTRY.z,0,y);
  room.box('paint',[0,0.78,z+0.035],[0.76,0.86,0.07],iron); room.box('paint',[-0.187,0.78,z+0.079],[0.366,0.82,0.018],tone); pin(room,'meters',[-0.187,0.93,z+0.0895]);
  for (const x of [-0.345,-0.187,-0.029]) room.box('paint',[x,0.93,z+0.092],[0.016,0.316,0.008],tone); for (const up of [0.78,0.93,1.08]) room.box('paint',[-0.187,up,z+0.092],[0.316,0.016,0.008],tone);
  // The other leaf no longer shuts upstairs. Behind it are porcelain fuses, two of them mended with wire.
  if (ajar) { room.box('paint',[0.187,0.78,z+0.071],[0.34,0.78,0.004],'#191713'); for (let k=0;k<8;k++) room.bar('paint',[0.075+0.075*(k%4),0.98-0.2*(k>>2),z+0.072],[0.075+0.075*(k%4),0.98-0.2*(k>>2),z+0.1],0.046,k===2 || k===5 ? '#7d4a2c' : '#ddd6c6','tube');
    for (let k=0;k<4;k++) room.bar('paint',[0.075+0.075*k,0.75,z+0.08],[0.1+0.06*k,0.42,z+0.08],0.009,['#8c2a26','#23211f','#d8cba9','#2f5a7a'][k]); const wide = 0.75; room.box('paint',[0.37-0.183*Math.cos(wide),0.78,z+0.079+0.183*Math.sin(wide)],[0.366,0.82,0.018],tone,[0,wide,0]); }
  else { room.box('paint',[0.187,0.78,z+0.079],[0.366,0.82,0.018],tone); pin(room,'volt',[0.19,0.98,z+0.09],0,-0.03); room.bar('paint',[0.035,0.78,z+0.085],[0.035,0.78,z+0.098],0.026,'#b8ad92','tube'); room.box('paint',[0.035,0.78,z+0.099],[0.004,0.016,0.004],'#15120f'); }
  for (const x of [-0.25,-0.222]) room.bar('paint',[x,1.21,z+0.018],[x,FLOOR-0.16,z+0.018],0.024,'#8a8674','tube');
  const run = (...points) => points.slice(1).forEach((b,k)=>room.bar('paint',points[k],b,wall[0],wall[1]));
  for (const s of [-1,1]) {
    const up = 2.3+0.035*s, side = s*(HALF-0.008), a = z+0.008;
    run([s*0.236,up,a],[s*1.02,up-0.012,a],[s*1.02,2.16,a]); run([s*0.236,up+0.03,a],[side,up+0.018,a],[side,up+0.004,-8.15],[side,2.16,-8.15]);
    // The wires of the bells.
    run([s*0.33,1.41,a],[s*0.33,up-0.004,a]); run([side,1.41,-7.46],[side,up+0.012,-7.46],[side,up+0.012,-8.15]);
  }
  // Where the telephones of the landing come together.
  room.box('timber',[-1.93,2.37,z+0.025],[0.13,0.17,0.05],'#cbbf9f'); room.box('paint',[-1.93,2.37,z+0.052],[0.012,0.012,0.004],'#23211f');
}

// The rubbish chute: a wide pipe of asbestos cement through all the floors, painted along with the walls, with a hatch on the landings by the window. Downstairs its room is locked.
function chute(room) {
  const { x,z,r,room:[wide,deep] } = CHUTE, front = -1.31-deep, top = LEVELS*FLOOR-0.16;
  room.at(ENTRY.x,ENTRY.z,0,BASE);
  room.box('wall',[-HALF+wide/2,1.32,-1.31-deep/2],[wide,2.64,deep],plaster);
  room.box('timber',[-HALF+wide/2,0.86,front-0.012],[0.5,1.62,0.024],'#4d5a4c'); room.box('paint',[-HALF+wide/2,0.2,front-0.026],[0.46,0.24,0.004],'#77766c'); for (const up of [0.35,1.4]) room.box('paint',[-HALF+wide/2+0.08,up,front-0.028],[0.32,0.04,0.006],iron);
  room.box('paint',[-HALF+0.13,0.92,front-0.034],[0.12,0.03,0.012],'#8d8778'); room.box('paint',[-HALF+0.11,0.87,front-0.05],[0.05,0.06,0.022],'#6a6455'); room.bar('paint',[-HALF+0.11,0.9,front-0.05],[-HALF+0.11,0.93,front-0.05],0.03,'#a9a293');
  room.bar('wall',[x,FLOOR,z],[x,top,z],2*r,plaster,'tube');
  for (let floor=1;floor<LEVELS;floor++) {
    room.at(ENTRY.x+x,ENTRY.z+z,-Math.PI*0.75-Math.PI/2,BASE+floor*FLOOR); const tone = floor===1 ? '#4f5b50' : '#6b6a5c';
    for (const up of [0.02,0.52,1.18,2.3]) room.bar('paint',[0,up,0],[0,up+0.05,0],2*r+0.03,iron,'tube');
    // The hatch leans out, and its lip shines where the buckets are knocked out.
    room.box('paint',[0,0.88,r+0.02],[0.36,0.44,0.16],iron); room.box('paint',[0,0.89,r+0.115],[0.33,0.4,0.03],tone,[-0.14,0,0]); room.box('paint',[0,1.095,r+0.1],[0.34,0.02,0.1],'#8f8c84',[-0.14,0,0]);
    for (const e of [-1,1]) room.box('paint',[e*0.12,0.7,r+0.13],[0.05,0.03,0.03],iron); room.bar('paint',[-0.06,1,r+0.135],[-0.06,1,r+0.17],0.014,'#a9a293'); room.bar('paint',[0.06,1,r+0.135],[0.06,1,r+0.17],0.014,'#a9a293'); room.bar('paint',[-0.08,1,r+0.17],[0.08,1,r+0.17],0.02,'#a9a293','tube');
  }
}

// What the neighbours keep outside their doors, because the flats are small.
function belongings(room) {
  const pick = seeded(419), left = -HALF, side = Math.PI/2;
  // By the first window one smokes. The tin came from peas.
  room.at(ENTRY.x,ENTRY.z,0,BASE+FLOOR); const sill = 0.793, z = -WINDOW.depth-0.24;
  room.bar('paint',[-0.42,sill,z],[-0.42,sill+0.085,z],0.075,'#9a958a','tube'); room.bar('paint',[-0.42,sill+0.02,z],[-0.42,sill+0.066,z],0.0762,'#4f7440','tube'); room.bar('paint',[-0.42,sill+0.083,z],[-0.42,sill+0.0862,z],0.068,'#2b2722','tube');
  const butt = (x,y,z,lean) => { const a = pick()*6.28, b = [x+0.03*Math.cos(a)*Math.cos(lean),y+0.03*Math.sin(lean),z+0.03*Math.sin(a)*Math.cos(lean)]; room.bar('slab',[x,y,z],b,0.008,'#c98f4e'); room.bar('slab',b,b.map((v,i)=>v+(v-[x,y,z][i])*0.45),0.0078,'#d9d4c8'); };
  for (let k=0;k<7;k++) butt(-0.42+0.04*(pick()-0.5),sill+0.084,z+0.04*(pick()-0.5),0.9); for (let k=0;k<9;k++) butt(-0.95+1.1*pick(),0.005,-0.85-0.75*pick(),0);
  pin(room,'smoke',[-1.1,1.86,-WINDOW.depth-0.062],Math.PI,0.05); pin(room,'heart',[HALF-0.002,1.16,-2.35],-side,-0.05); pin(room,'noughts',[-HALF+0.002,1.2,-2.9],side); pin(room,'cat',[-HALF+0.002,1.95,-3.05],side,0.08);
  pin(room,'tsoi',[HALF-0.002,2.02,-3.35],-side,0.02);
  // On the next one stands a chest of potatoes with a padlock, and jars that wait for the summer.
  room.at(ENTRY.x,ENTRY.z,0,BASE+2*FLOOR); const [w,h,d] = [0.42,0.52,1.02], mid = left+0.03+w/2, at = -2.95, wood = ['#6a4b30','#75543a','#604329','#6e5137'];
  for (let k=0;k<4;k++) { room.box('timber',[mid+w/2,0.09+k*0.125,at],[0.022,0.118,d],wood[k]); for (const e of [-1,1]) room.box('timber',[mid,0.09+k*0.125,at+e*d/2],[w,0.118,0.022],wood[(k+1)%4]); }
  room.box('slab',[mid,h/2,at],[w-0.02,h-0.06,d-0.02],'#1c1712'); for (const e of [-1,1]) room.box('timber',[mid+w/2+0.018,0.28,at+e*0.4],[0.02,0.5,0.06],wood[0]);
  for (let k=0;k<3;k++) room.box('timber',[left+0.03+w*(k+0.5)/3+0.012,h+0.022,at],[w/3-0.004,0.022,d+0.06],wood[k]);
  room.box('paint',[mid+w/2+0.03,h-0.03,at],[0.006,0.13,0.035],'#5d5a52'); room.box('paint',[mid+w/2+0.045,h-0.105,at],[0.022,0.05,0.045],'#7a7567'); room.add('ring','paint',[mid+w/2+0.045,h-0.075,at],[0.036,0.044,0.03],'#a9a293',[0,side,0]);
  [[-2.62,0],[-2.8,0.05],[-2.71,0.17]].forEach(([along,off],k)=>{ room.add('jar','ware',[mid-0.08+off,h+0.034,along],[1,1,1],'#9fb0a6'); room.add('lid','paint',[mid-0.08+off,h+0.034+0.24,along],[1,1,1],k===1 ? '#c9b98a' : '#8d8778'); });
  for (let k=0;k<5;k++) room.box('slab',[mid+0.01*pick(),h+0.037+k*0.006,-3.22],[0.29,0.005,0.21],'#c9c2ae',[0,0.12*(pick()-0.5),0]);
  // Upstairs a sledge waits for the snow, and downstairs somebody's bottles go back to the shop.
  room.at(ENTRY.x,ENTRY.z,0,BASE+2*FLOOR+RISE); const lean = 0.16, sled = (x,up,off) => [-1.93+x,up*Math.cos(lean)+0.01,-BACK+0.19-up*Math.sin(lean)+off];
  for (const e of [-1,1]) { const x = e*0.14; room.bar('paint',sled(x,0.02,0.12),sled(x,0.86,0.12),0.018,'#77766c'); room.bar('paint',sled(x,0.86,0.12),sled(x,0.95,0.06),0.018,'#77766c'); room.bar('paint',sled(x,0.95,0.06),sled(x,0.9,0),0.018,'#77766c'); for (const up of [0.18,0.68]) room.bar('paint',sled(x,up,0.12),sled(x,up,0),0.014,'#77766c'); }
  for (let k=0;k<5;k++) room.box('timber',sled(-0.116+k*0.058,0.45,-0.005),[0.042,0.86,0.014],['#9a3a2c','#b08a3c','#3f6b52','#b08a3c','#9a3a2c'][k],[-lean,0,0]);
  room.at(ENTRY.x,ENTRY.z,0,BASE+RISE); for (let k=0;k<6;k++) room.add('bottle','ware',[1.83+0.085*(k%3)+0.02*pick(),0,-BACK+0.09+0.09*(k>>1>1 ? 1 : k%2)+0.02*pick()],[1,1,1],k%3 ? '#3e6b45' : '#7a5a2c');
}

// Brass numbers and the blue enamel storey markers share one texture.
function numberPlates(hung) {
  const map = makeTex(1024,768,(c)=>{
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i=0;i<16;i++) {
      const flat = i<12, x = (i%4)*256, y = Math.floor(i/4)*192;
      c.fillStyle = flat ? '#c5a970' : '#24455b'; c.fillRect(x,y,256,192);
      c.strokeStyle = c.fillStyle = flat ? '#241e14' : '#f0eadb';
      c.lineWidth = 6; c.strokeRect(x+9,y+9,238,174);
      c.font = font(flat ? 135 : 120);
      c.fillText(flat ? 73+i : i-11,x+128,y+(flat ? 105 : 82));
      if (!flat) {
        c.font = font(33);
        const first = 73+(i-12)*4;
        c.fillText(first+' – '+(first+3),x+128,y+153);
      }
    }
  });
  return indoors({ hung,extra:true,rough:0.45,uniforms:{ labels:{ value:map } },declare:'uniform sampler2D labels;',
    age:`paint = texture2D(labels,(vExtra.xy+0.012+vFace*0.976)/4.0).rgb*(0.7+0.5*grain(at*39.0));` });
}

function apartments(room,home,floor,y) {
  const plate = (i,at,w,h,on = room) => on.box('numbers',at,[w,h,0.008],'#ffffff',undefined,[i%4,3-Math.floor(i/4),0,0]);
  plate(12+floor,[0,1.73,-BACK+0.023],0.38,0.37);
  const finishes = ['#633928','#404b45','#775038','#65312a','#334249','#704133','#2f79a0','#483125','#63544a','#514636','#632f27','#425646'];
  const doors = [[-HALF,-8.15,Math.PI/2],[-1.02,-BACK,0],[1.02,-BACK,0],[HALF,-8.15,-Math.PI/2]];
  doors.forEach(([dx,dz,turn],index)=>{
    const i = floor*4+index, mine = i===MINE, panelled = i%3===1 || mine, tone = finishes[i], hinge = i%2 ? 1 : -1, leaf = mine ? home : room;
    room.at(ENTRY.x+dx,ENTRY.z+dz,turn,y);
    // Set into the wall behind a casing, on a sill, with the hinges showing, because it opens outwards.
    room.add('casing100','timber',[0,0,0],[1,1,1],iron); for (const e of [-1,1]) room.box('timber',[e*0.515,1.035,-0.035],[0.03,2.07,0.07],iron); room.box('timber',[0,2.085,-0.035],[1.06,0.03,0.07],iron); room.box('paint',[0,0.008,-0.035],[1,0.016,0.07],'#4a3426');
    for (const up of [0.24,1.05,1.86]) room.add('barrel','paint',[-hinge*0.503,up,-0.014],[1.3,1.3,1.3],'#8d8778');
    const front = panelled ? -0.02 : -0.012; if (panelled) leaf.add('landingLeaf','timber',[0,0.022,-0.0425],[1,1,1],tone); else { leaf.box('timber',[0,1.045,-0.051],[1,2.046,0.03],tone); leaf.add('quilt','vinyl',[0,0.055,-0.036],[1,1,1],tone); }
    plate(i,[0,1.81,front],0.158,0.094,leaf);
    leaf.bar('paint',[0,1.52,front-0.012],[0,1.52,front+0.004],0.034,'#c5ae78','tube'); leaf.bar('paint',[0,1.52,front],[0,1.52,front+0.006],0.016,'#15120f','tube');
    // The handle by the edge away from the hinges, and over it the lock that was put in later.
    leaf.add(hinge>0 ? 'leverLeft' : 'leverRight','paint',[hinge*0.44,1,front],[1,1,1],'#c4a16a'); leaf.box('paint',[hinge*0.44,0.93,front+0.0065],[0.007,0.02,0.002],'#15120f');
    leaf.bar('paint',[hinge*0.44,1.24,front-0.012],[hinge*0.44,1.24,front+0.007],0.046,'#b2a082','tube'); leaf.box('paint',[hinge*0.44,1.24,front+0.0075],[0.005,0.018,0.002],'#15120f');
    room.box('paint',[hinge*0.69,1.36,0.015],[0.07,0.1,0.03],'#ccc5b0');
    room.add('ball','paint',[hinge*0.69,1.36,0.03],[0.036,0.036,0.024],'#30261b');
    // Home: painted blue, with a horseshoe over the number and a runner from the village at the threshold.
    if (mine) {
      leaf.add('leverLeft','paint',[hinge*0.44,1,-0.065],[1,1,1],'#c4a16a',[0,Math.PI,0]);
      for (let k=0;k<7;k++) { const a = -0.75+k*0.775; leaf.box('paint',[0.075*Math.cos(a),1.965-0.085*Math.sin(a),front+0.007],[0.032,0.066,0.016],'#a9a49a',[0,0,-a]); }
      ['#231c1a','#8c2a26','#b98a34','#2f5a3a','#8c2a26','#d8cba9','#231c1a'].forEach((stripe,k)=>room.box('slab',[-0.39+0.13*k,0.009,0.36],[0.13,0.018,0.5],stripe));
    }
    if (i%4!==2) room.box('mat',[0,0.009,0.35],[0.88,0.018,0.48],['#58402b','#514637','#62332a'][i%3],[0,0.04*hinge,0]);
    // Light under the door, where somebody is up.
    room.box('bulb',[0,0.019,-0.03],[1,0.006,0.006],'#201811',undefined,[i%3!==2 ? 0.12 : 0,0,0,0]);
  });
}
