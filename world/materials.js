// What the neighbourhood is made of. `age` is how each surface has weathered: rain streaks, rust, chipped paint, moss.
import { BackSide, DoubleSide } from 'three';
import { photo, surface } from './stock.js';
import { flow } from './light.js';
import { SHOP, CITY } from './power.js';

export const STREAKS = `
  float run = grain(vec2(at.x*5.0,at.y*0.35))*grain(vec2(at.x*1.3,at.y*0.12)), blot = cloud(at*0.45);
  float foot = smoothstep(1.6,0.0,vSpot.y+0.7*blot);`;
// Paint chips to `under` where the noise says so, with rust running down from the chips.
export const CHIPPED = (amount,under) => `
  float flake = 0.62*cloud(at*vec2(5.0,3.4)+dot(floor(vSpot*0.31),vec3(1.7,3.1,2.3)))+0.38*cloud(at*vec2(23.0,16.0)), chip = smoothstep(${(0.63-amount).toFixed(2)},${(0.655-amount).toFixed(2)},flake);
  float stain = smoothstep(${(0.55-amount).toFixed(2)},${(0.64-amount).toFixed(2)},cloud(vec2(at.x*7.0,at.y*0.9)+3.0))*0.4; paint = mix(paint,paint*vec3(0.62,0.42,0.28),stain);
  paint *= 0.78+0.4*cloud(at*2.3); paint = mix(paint,${under},chip); rough = mix(rough,0.95,chip);`;
// The pegs hold its upper edge, and the gusts that bend the trees go through the rest. extra.y is how freely it hangs, 0 for a sheet of paper on a wall.
export const HUNG = `
  if (extra.y>0.0) {
    vec3 size = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); float own = instanceMatrix[3].x*1.7+instanceMatrix[3].z*2.3, x = position.x*size.x, h = (0.5-position.y)*size.y, blow = extra.y*gust;
    float lean = blow*(0.24+0.2*sin(now*1.7+own)+0.08*sin(now*2.9+2.0*own)), wave = now*4.1+own+5.0*x-4.0*h, push = h*lean+0.07*h*blow*sin(wave);
    slope = vec2(0.35*h*blow*cos(wave),-lean-0.07*blow*(sin(wave)-4.0*h*cos(wave)));
    transformed.z += push/size.z; transformed.y += 0.5*push*push/max(h,0.05)/size.y;
  }`;
const RUST = 'vec3(0.17,0.066,0.028)*(0.6+0.9*cloud(at*17.0))';

export function makeMaterials() {
  return {
    // Exposed-aggregate wall panels.
    panel:surface({ map:'concrete_wall_008.jpg',size:2.7,strength:0.9,rough:0.95,age:`${STREAKS}
      paint *= 0.84+0.3*blot; paint *= 1.0-0.6*smoothstep(0.24,0.52,run); paint = mix(paint,vec3(0.07,0.075,0.055),0.6*foot);
      paint *= 0.9+0.22*grain(at*70.0);` }),
    // The bitumen that seals the joints between panels, smeared on by hand.
    tar:surface({ rough:0.7,age:`paint *= 0.6+0.9*cloud(at*vec2(9.0,7.0));` }),
    brick:surface({ map:'yellow_brick.jpg',normal:'yellow_brick_nor.jpg',size:2,strength:0.95,rough:0.93,age:`${STREAKS}
      paint *= 0.8+0.34*blot; paint *= 1.0-0.4*smoothstep(0.32,0.6,run); paint = mix(paint,vec3(0.09,0.085,0.065),0.5*foot);` }),
    // Sawn blocks of the pale local limestone, laid in courses and darker where rain runs.
    stone:surface({ map:'concrete_wall_008.jpg',size:1.9,strength:0.6,rough:0.95,age:`${STREAKS}
      vec2 course = vec2(at.x/0.49,at.y/0.2); course.x += 0.5*mod(floor(course.y),2.0); vec2 e = min(fract(course),1.0-fract(course))*vec2(0.49,0.2);
      float near = smoothstep(45.0,14.0,vViewPosition.z), joint = smoothstep(0.013,0.004,min(e.x,e.y));
      paint *= mix(1.0,0.82+0.32*hash2(floor(course)),0.35+0.65*near); paint *= 1.0-0.42*joint*near;
      paint *= 0.84+0.28*blot; paint *= 1.0-0.42*smoothstep(0.3,0.58,run); paint = mix(paint,vec3(0.085,0.08,0.055),0.5*foot);` }),
    plaster:surface({ map:'plastered_wall_02.jpg',normal:'plastered_wall_02_nor.jpg',size:2.23,strength:0.8,age:`${STREAKS}
      float gone = smoothstep(0.6,0.63,cloud(at*0.9+4.0)); paint *= 0.8+0.35*blot; paint = mix(paint,vec3(0.28,0.25,0.21)*(0.7+0.5*grain(at*30.0)),0.7*gone);
      paint *= 1.0-0.45*smoothstep(0.32,0.6,run); paint = mix(paint,vec3(0.06,0.055,0.045),0.6*foot);` }),
    paint:surface({ rough:0.55,age:CHIPPED(0.02,RUST) }),
    oldpaint:surface({ rough:0.62,age:CHIPPED(0.1,RUST) }),
    // Doors painted over every few years: under the paint is grey wood.
    doorpaint:surface({ rough:0.5,age:CHIPPED(0.03,'vec3(0.2,0.155,0.11)*(0.6+0.7*grain(vec2(at.x*70.0,at.y*3.0)))') }),
    sheet:surface({ map:'corrugated_iron_02.jpg',size:2.7,strength:0.75,rough:0.7,metal:0.1,age:`${CHIPPED(0.09,RUST)} paint *= 1.0-0.4*smoothstep(0.3,0.6,grain(vec2(at.x*6.0,at.y*0.3)));` }),
    // Balcony fronts: every family has patched its own.
    front:surface({ rough:0.85,extra:true,age:`
      float seed = vExtra.x, w = at.x*(abs(vOut.y)>0.5 ? 0.0 : 1.0), kind = floor(seed*4.0);
      float plank = fract(w/0.14), wave = 0.5+0.5*sin(w*48.0);
      paint *= kind<1.0 ? 0.72+0.4*wave : kind<2.0 ? (1.0-0.55*smoothstep(0.07,0.0,min(plank,1.0-plank)))*(0.8+0.4*hash2(vec2(floor(w/0.14),seed))) : 1.0;
      float worn = cloud(at*vec2(4.0,3.0)+seed*40.0); paint *= 0.74+0.46*worn;
      float drip = grain(vec2(w*8.0+seed*9.0,vSpot.y*0.7)); paint = mix(paint,${RUST},0.75*smoothstep(0.6,0.8,drip*0.6+0.5*worn));
      paint *= 0.8+0.25*smoothstep(0.0,0.12,vFace.y);` }),
    metal:surface({ rough:0.5,metal:0.55,age:CHIPPED(0.05,RUST) }),
    wood:surface({ rough:0.88,age:`
      float ring = grain(vec2(at.x*2.0,at.y*60.0))*0.5+0.5*grain(vec2(at.x*60.0,at.y*2.0)); paint *= 0.6+0.75*ring;
      paint = mix(paint,vec3(0.19,0.175,0.15)*(0.6+0.7*ring),smoothstep(0.42,0.62,cloud(at*vec2(6.0,6.0)+3.0)));` }),
    concrete:surface({ map:'concrete_pavement_02.jpg',normal:'concrete_pavement_02_nor.jpg',size:1.8,strength:0.8,age:'paint *= 0.72+0.45*cloud(at*1.3); rough = mix(rough,0.5,wet*smoothstep(0.45,0.7,cloud(at*0.8+9.0)));' }),
    roof:surface({ rough:0.95,age:'paint *= 0.6+0.8*cloud(at*0.8);' }),
    rubber:surface({ rough:0.9,age:'paint *= 0.75+0.4*cloud(at*8.0);' }),
    linen:surface({ rough:0.95,age:`float weave = vExtra.x; paint *= 0.86+0.18*cloud(at*3.0);
      paint = mix(paint,paint*vec3(0.55,0.42,0.5),step(0.5,weave)*step(0.5,fract(at.x*7.0))*0.6);`,extra:true,bend:HUNG }),
    // A carpet out for a beating, one sheet over the bar.
    carpet:surface({ rough:1,color:'#6e1713',side:DoubleSide,age:`
      vec2 q = abs(vFace-0.5)*2.0, c = vec2((vFace.x-0.5)*3.0,(vFace.y-0.5)*3.2);
      float edge = max(q.x,q.y*1.02), star = abs(c.x)+abs(c.y), petal = sin(atan(c.y,c.x)*8.0)*0.08+length(c);
      paint = edge>0.9 ? vec3(0.06,0.012,0.012) : edge>0.72 ? mix(vec3(0.33,0.21,0.09),vec3(0.05,0.03,0.06),step(0.5,fract((vFace.x+vFace.y)*17.0))) : paint;
      if (edge<=0.72) { paint = mix(paint,vec3(0.34,0.24,0.12),step(petal,0.42)); paint = mix(paint,vec3(0.03,0.035,0.08),step(petal,0.3)); paint = mix(paint,vec3(0.34,0.24,0.12),step(star,0.13)+step(0.94,fract(star*3.1))); }
      paint *= 0.75+0.35*grain(at*160.0);` }),
    glassware:surface({ rough:0.12,metal:0.1,extra:true,age:'glow = paint*0.35*dusk*max(0.0,power['+SHOP+']); rough = 0.1; paint = mix(paint,vec3(0.6),step(abs(vFace.y-0.42),0.16));' }),
    // extra: the line it hangs on (power.js).
    bulb:surface({ rough:0.4,extra:true,age:'glow = vec3(1.0,0.62,0.27)*7.0*dusk*max(0.0,power[int(vExtra.x+0.5)]);' }),
    // Windows. extra: seed, kind (0 flat, 1 stairwell, 2 door, 3 balcony glazing, 4 shop) and ten times the line it hangs on, width, height.
    pane:surface({ rough:0.1,extra:true,age:PANE }),
    // Blocks too far away to walk to: the windows are only painted on.
    // extra: seed, height, width and turn.
    far:surface({ rough:0.95,extra:true,declare:SASH,age:FAR }),
    // The hills around the city with their woods and blocks, on the inside of one wide ring.
    skyline:surface({ rough:1,side:BackSide,age:SKYLINE }),
    chimney:surface({ rough:0.95,age:`float band = step(0.5,fract(vSpot.y/11.0)); paint = mix(vec3(0.5,0.48,0.45),vec3(0.36,0.07,0.045),band*step(30.0,vSpot.y)); paint *= 0.75+0.35*grain(vec2(vSpot.x*0.8,vSpot.y*0.06));
      if (vSpot.y>77.5) glow = vec3(4.0,0.15,0.05)*dusk*step(0.35,fract(now*0.45));` })
  };
}

// How long the ring of the skyline is, in metres, and how far away.
export const SKYLINE_AT = 270;
const RING = 2*Math.PI*SKYLINE_AT;
const PANE = `
  float seed = vExtra.x, kind = mod(vExtra.y,10.0), live = power[int(vExtra.y*0.1+0.01)]; vec2 metres = vFace*vExtra.zw, far2 = vExtra.zw-metres;
  float side = min(metres.x,far2.x), top = far2.y, low = metres.y, px = max(fwidth(metres.x),fwidth(metres.y));
  #define NEAR(d,w) smoothstep(w+px,w-px,abs(d))
  // Old wooden frames, painted many times.
  float bars = max(NEAR(side,0.055),max(NEAR(top,0.055),NEAR(low,0.06)));
  if (kind<0.5) { float at0 = vExtra.z*(hash2(vec2(seed,2.0))>0.5 ? 0.34 : 0.66); bars = max(bars,NEAR(metres.x-at0,0.045)); if ((metres.x-at0)*(at0-vExtra.z*0.5)>0.0) bars = max(bars,NEAR(top-0.36,0.03)); }
  else if (kind<1.5) bars = max(bars,max(NEAR(metres.x-vExtra.z*0.5,0.03),NEAR(metres.y-vExtra.w*0.5,0.03)));
  else if (kind<2.5) { bars = max(bars,max(NEAR(low-0.85,0.05),step(low,0.8))); }
  else if (kind<3.5) { float n = 3.0+floor(hash2(vec2(seed,5.0))*3.0); bars = max(bars,NEAR(fract(metres.x/vExtra.z*n+0.5)-0.5,0.03*n/vExtra.z)); bars = max(bars,NEAR(top-0.5,0.025)*step(0.5,hash2(vec2(seed,6.0)))); }
  else bars = max(bars,NEAR(fract(metres.x/1.45)*1.45-0.72,0.035));
  vec3 wood = mix(vec3(0.6,0.57,0.5),hash2(vec2(seed,7.0))>0.72 ? vec3(0.17,0.09,0.045) : hash2(vec2(seed,7.0))>0.6 ? vec3(0.08,0.2,0.26) : vec3(0.5,0.47,0.4),0.8);
  wood *= 0.7+0.5*grain(metres*vec2(30.0,9.0)+seed*31.0);
  // Behind the glass: net curtains, heavier ones at the sides, a plant or a jar on the sill.
  float fold2 = 0.84+0.16*sin(metres.x*46.0+3.0*sin(metres.x*7.0+seed*20.0)), open = 0.12+0.5*hash2(vec2(seed,3.0));
  float net = kind<0.5 || kind>2.5 && kind<3.5 && seed>0.55 ? step(0.25,hash2(vec2(seed,4.0))) : 0.0, heavy = kind<0.5 ? step(side,open*0.42)*step(0.3,hash2(vec2(seed,8.0))) : 0.0;
  vec3 dyed = 0.5+0.5*cos(6.283*(hash2(vec2(seed,9.0))+vec3(0.0,0.18,0.42))); dyed = mix(vec3(0.4,0.3,0.18),dyed*vec3(0.5,0.3,0.24),0.55);
  vec3 cloth = mix(vec3(0.42,0.4,0.35)*fold2,dyed*fold2,heavy); float cover = max(heavy,net*0.72);
  float plant = kind<0.5 ? smoothstep(0.5,0.56,grain(vec2(metres.x*14.0+seed*50.0,low*11.0)))*step(low,0.12+0.42*grain(vec2(metres.x*3.0+seed*9.0,1.0)))*step(0.55,hash2(vec2(seed,11.0))) : 0.0;
  vec3 room = vec3(0.012,0.013,0.015)+vec3(0.02)*grain(metres*2.0+seed*9.0);
  vec3 inside = mix(mix(room,cloth*0.5,cover),vec3(0.02,0.05,0.015),plant);
  paint = mix(inside,wood,bars); rough = mix(0.05+0.05*grain(metres*3.0),0.75,bars); shine = 0.0;
  // Evening. Bulbs of different strengths, a blue television here and there. Every few minutes somebody goes to another room, in each flat by a clock of its own.
  float room2 = 12.0+0.37*floor(now/400.0+hash2(vec2(seed,19.0)));
  float home = kind>3.5 ? 1.0 : kind>0.5 && kind<1.5 ? 0.85 : step(kind>2.5 ? 0.86 : 0.6,hash2(vec2(seed,room2)));
  float hue = hash2(vec2(seed,13.0)); vec3 lamp = hue>0.93 ? vec3(0.16,0.32,0.62)*(0.8+0.3*grain(vec2(now*5.0,seed*90.0))) : mix(vec3(1.0,0.5,0.17),vec3(1.0,0.72,0.36),hue);
  if (kind>0.5 && kind<1.5) lamp = vec3(0.75,0.72,0.42)*0.55;
  if (kind>3.5) lamp = vec3(0.86,0.95,0.86)*0.8;
  // Late in the night only a few flats are still awake. The stairs stay lit.
  if (kind<0.5 || kind>1.5 && kind<3.5) home *= smoothstep(asleep-0.03,asleep,hash2(vec2(seed,18.0)));
  // Now and then somebody passes behind the curtain, a head and shoulders between it and the lamp.
  float someone = 0.0;
  if (kind<0.5 && home*dusk>0.1 && hue<0.93) {
    float walk = now/7.0+60.0*hash2(vec2(seed,20.0)), nth = floor(walk), own = hash2(vec2(seed,nth*0.13+21.0)), t = fract(walk);
    if (own>0.93) { vec2 p = vec2((own>0.965 ? 1.0-t : t)*(vExtra.z+1.0)-0.5-metres.x,metres.y-0.78-0.12*hash2(vec2(seed,22.0))-0.012*sin(t*44.0)), arm = max(abs(p+vec2(0.0,0.55))-vec2(0.07,0.27),0.0);
      float head = length(p*vec2(1.12,0.92))-0.115, body = length(arm)-0.17, neck = max(0.1-abs(head-body),0.0); someone = 1.0-smoothstep(-0.03,0.05,min(head,body)-2.5*neck*neck); }
  }
  vec2 mid = vFace-vec2(0.5,0.78); float fall = 0.42+0.75*exp(-dot(mid,mid)*4.5);
  vec3 lit = lamp*fall*mix(vec3(0.62,0.52,0.42)*(0.75+0.4*grain(metres*1.6+seed*17.0)),(0.4+cloth*1.3),cover)*(1.0-0.85*plant)*(1.0-0.72*someone);
  glow = home*smoothstep(0.25,0.9,dusk*1.25-0.35*hash2(vec2(seed,14.0)))*lit*(1.0-bars)*(kind>3.5 ? 0.5 : 1.25)*max(live,0.0);
  // The power is gone. Here and there somebody finds a candle and stands it on the sill.
  if (kind<0.5 && live<0.0) { float late = hash2(vec2(seed,15.0)), d = length((metres-vec2(vExtra.z*(0.25+0.5*hash2(vec2(seed,16.0))),0.24))*vec2(1.0,0.75));
    glow += smoothstep(late*2.6,late*2.6+0.12,-live)*dusk*(1.0-bars)*vec3(1.0,0.42,0.1)*(1.5*exp(-60.0*d*d)+0.3*exp(-2.6*d)*(0.5+cloth))*(0.78+0.3*grain(vec2(now*3.5,seed*70.0))); }
`;
// A window from afar: its colour, and in `.a` how much of it is glass. `e` is the size of a pixel in metres, so that thin bars fade instead of flickering.
const SASH = `
  float hash2(vec2 p);
  float inBox(vec2 p,vec2 low,vec2 high,float e) { vec2 v = clamp((p-low)/e+0.5,0.0,1.0)*clamp((high-p)/e+0.5,0.0,1.0); return v.x*v.y; }
  float line2(float d,float w,float e) { return clamp((w-abs(d))/e+0.5,0.0,1.0)*min(1.0,2.0*w/e); }
  vec4 sash(vec2 p,vec2 size,vec2 key,float e) {
    float h = hash2(key), bar = size.x*(h<0.5 ? 0.35 : 0.65), rim = min(min(p.x,size.x-p.x),min(p.y,size.y-p.y));
    float frame = max(line2(rim,0.075,e),line2(p.x-bar,0.045,e)); if ((p.x-bar)*(bar-size.x*0.5)>0.0) frame = max(frame,line2(size.y-p.y-0.36,0.03,e));
    vec3 wood = h>0.86 ? vec3(0.17,0.09,0.045) : vec3(0.47,0.45,0.39)*(0.75+0.4*hash2(key+4.0));
    // Net curtains, heavier ones at the sides, and the dark of the room.
    float net = step(0.3,hash2(key+8.0)), drape = step(min(p.x,size.x-p.x),size.x*0.3*hash2(key+6.0))*step(0.35,hash2(key+7.0));
    vec3 room = mix(vec3(0.014,0.016,0.018),vec3(0.2,0.19,0.165)*(0.85+0.15*sin(p.x*34.0)),net*0.6); room = mix(room,mix(vec3(0.24,0.17,0.1),vec3(0.13,0.16,0.14),step(0.5,hash2(key+9.0))),drape);
    return vec4(mix(room,wood,frame),1.0-frame);
  }`;
const FAR = `
  // Which face this is, how wide, and where on it: bays of three metres and the floors. Slabs have a front, a back and bare ends, towers four sides alike.
  float fore = dot(vOut.xz,vec2(sin(vExtra.w),cos(vExtra.w))), slab = step(20.0,vExtra.z), front = step(0.7,abs(fore)), wall = step(abs(vOut.y),0.5);
  float wide = slab*(1.0-front)>0.5 ? 12.0 : vExtra.z, bays = floor(wide/3.0+0.5), floors = floor((vExtra.y-0.9)/2.8);
  float seed = floor(vExtra.x*31.0+0.5)+(fore>0.7 ? 0.0 : fore<-0.7 ? 7.0 : dot(vOut.xz,vec2(cos(vExtra.w),-sin(vExtra.w)))>0.0 ? 13.0 : 19.0);
  vec2 metres = vec2(vFace.x*wide,vSpot.y-0.9), size = vec2(wide/bays,2.8), id = floor(metres/size), f = metres-id*size, key = id+vec2(seed,seed*3.0); float e = max(0.01,max(fwidth(metres.x),fwidth(metres.y)));
  float lived = wall*step(0.0,id.y)*step(id.y,floors-0.5)*(1.0-slab*(1.0-front)), nth = slab>0.5 ? mod(id.x,6.0) : id.x;
  bool loggia = slab>0.5 ? nth<0.5 || nth>3.5 : nth<0.5 || nth>bays-1.5, stairs = nth>1.5 && nth<2.5 && front>0.5;
  // Panels: each cast on another day, tarred at the joints and streaked by the rain.
  paint *= 0.8+0.32*cloud(at*0.3); paint *= mix(1.0,0.92+0.16*hash2(key+31.0),wall); paint *= 1.0-0.3*wall*smoothstep(0.38,0.66,grain(vec2(metres.x*2.2+seed,metres.y*0.16))*0.6+0.4*grain(vec2(metres.x*7.0,metres.y*0.4)));
  float seam = max(line2(min(f.x,size.x-f.x),0.05,e),line2(min(f.y,size.y-f.y),0.045,e)); paint *= 1.0-0.55*seam*wall*step(0.0,id.y);
  paint = mix(paint,vec3(0.16,0.15,0.13)*(0.7+0.5*cloud(at*0.8)),wall*step(metres.y,0.0));
  if (lived>0.5) {
    // Where the look goes on behind the face, for every metre into it.
    vec3 look = normalize(vSpot-cameraPosition), out2 = normalize(vec3(vOut.x,0.0,vOut.z)); vec2 slope = vec2(dot(look,cross(vec3(0.0,1.0,0.0),out2)),look.y)/max(0.08,-dot(look,out2));
    vec3 skin = paint; float glass = 0.0, h1 = hash2(key+2.0);
    if (loggia) {
      float gap = inBox(f,vec2(0.08,1.12),vec2(size.x-0.08,2.66),e), t = min(1.25,min(((slope.x>0.0 ? size.x-0.08 : 0.08)-f.x)/(abs(slope.x)<0.001 ? 0.001 : slope.x),slope.y>0.001 ? (2.66-f.y)/slope.y : 9.0)); vec2 p = f+slope*max(t,0.0);
      vec3 deep = skin*(t>1.249 ? 0.5 : 0.36)*(0.5+0.5*smoothstep(0.0,1.1,2.75-p.y));
      if (t>1.249) { vec2 q = p-vec2(size.x*0.5-1.1,0.85); if (min(q.x,q.y)>0.0 && q.x<1.3 && q.y<1.45) { vec4 s = sash(q,vec2(1.3,1.45),key,e); deep = s.rgb*0.62; glass = s.a; } q -= vec2(1.42,-0.8); if (min(q.x,q.y)>0.0 && q.x<0.72 && q.y<2.2) { vec4 s = sash(q,vec2(0.72,2.2),key+3.0,e); deep = s.rgb*0.62; glass = s.a*step(0.8,q.y); } }
      // Many have been glazed in with whatever could be found.
      if (hash2(key+21.0)>0.56) { float n = 3.0+floor(3.0*h1), bar = max(line2((fract(f.x/size.x*n)-0.5)*size.x/n,0.035,e),max(line2(f.y-2.62,0.05,e),line2(f.y-2.1,0.025,e)*step(0.5,h1))); deep = mix(deep*0.55+vec3(0.012,0.015,0.017),mix(vec3(0.4,0.38,0.33),vec3(0.2,0.13,0.08),step(0.7,hash2(key+22.0))),bar); glass = (1.0-bar)*max(0.5,glass); }
      vec3 sheet = hash2(key+12.0)<0.5 ? skin*1.02 : mix(mix(vec3(0.24,0.15,0.07),vec3(0.13,0.19,0.21),step(0.4,h1)),mix(vec3(0.34,0.31,0.24),vec3(0.2,0.24,0.17),step(0.85,h1)),step(0.62,h1)); sheet *= (0.72+0.4*cloud(metres*1.7))*(1.0-0.25*line2(fract(f.x/0.3)*0.3-0.15,0.03,e));
      paint = mix(paint,sheet,inBox(f,vec2(0.06,0.08),vec2(size.x-0.06,1.12),e)); paint = mix(paint,deep,gap); glass *= gap;
    } else {
      bool door = stairs && id.y<0.5; vec2 half2 = door ? vec2(0.78,1.12) : stairs ? vec2(0.75,0.475) : vec2(0.775,0.725), low = vec2(size.x*0.5-half2.x,door ? 0.0 : stairs ? 0.1 : 0.85), p = f+slope*(door ? 0.5 : 0.16)-low;
      float hole = inBox(f,low,low+2.0*half2,e); vec3 deep = skin*(p.y>2.0*half2.y ? 0.3 : 0.5);
      if (min(p.x,p.y)>0.0 && p.x<2.0*half2.x && p.y<2.0*half2.y) { if (door) deep = vec3(0.09,0.055,0.035)*(0.6+0.8*h1); else { vec4 s = sash(p,2.0*half2,key,e); deep = s.rgb; glass = s.a*hole; } }
      // Rain runs down from the ends of the sill, which itself is of tin. Over a door there is a slab.
      paint *= 1.0-0.3*step(f.y,low.y)*line2(abs(f.x-size.x*0.5)-half2.x,0.12,max(e,0.12)); paint = mix(paint,deep,hole);
      paint = mix(paint,door ? skin*0.45 : vec3(0.3,0.29,0.27),door ? line2(f.y-2.42,0.09,e)*step(abs(f.x-size.x*0.5),1.45) : line2(f.y-low.y+0.03,0.03,e)*step(abs(f.x-size.x*0.5),half2.x+0.05));
    }
    rough = mix(rough,0.12,glass);
    float home = stairs ? 0.7 : step(0.62,hash2(key+11.0))*smoothstep(asleep-0.03,asleep,hash2(key+5.0));
    glow = home*glass*smoothstep(0.3,0.95,dusk)*mix(vec3(1.0,0.5,0.18),vec3(1.0,0.75,0.42),h1)*(0.35+0.75*hash2(key+3.0))*(0.45+2.2*min(paint.r,0.25))*max(0.0,power[${CITY}]);
  }
`;
const SKYLINE = `
  float u = vFace.x*${RING.toFixed(1)}, y = vSpot.y, ends = smoothstep(0.0,0.03,vFace.x)*smoothstep(1.0,0.97,vFace.x);
  float hill = 4.0+ends*(17.0*grain(vec2(u/170.0,3.0))+6.0*grain(vec2(u/52.0,8.0))), wood = hill+3.6*grain(vec2(u/4.3,1.0))+1.6*grain(vec2(u/1.3,5.0));
  // Now and then a block stands on them, long or tall.
  float cell = floor(u/41.0), h1 = hash2(vec2(cell,2.0)), tower = step(0.7,h1), wide = mix(17.0,7.5,tower), x = u-(cell+0.5)*41.0-(h1-0.5)*8.0, top = hill+mix(15.0,31.0,tower)-5.0*hash2(vec2(cell,5.0));
  bool block = abs(x)<wide && y<top && hash2(vec2(cell,9.0))>0.42; if (y>wood && !block) discard;
  if (block && y>wood-1.5) { vec2 f = fract(vec2(x/3.0,(top-y)/2.8)), id = floor(vec2(x/3.0,(top-y)/2.8))+cell*3.0; float pane2 = step(abs(f.x-0.5),0.28)*step(abs(f.y-0.5),0.27); paint = vec3(0.33,0.32,0.29)*(0.8+0.35*hash2(vec2(cell,7.0)))*(1.0-0.62*pane2);
    glow = pane2*step(0.66,hash2(id))*smoothstep(asleep-0.03,asleep,hash2(id+5.0))*smoothstep(0.3,0.95,dusk)*vec3(1.0,0.62,0.3)*0.8*max(0.0,power[${CITY}]); }
  else { float far2 = grain(vec2(u/3.0,y/2.2)); paint = mix(vec3(0.085,0.075,0.062),vec3(0.15,0.135,0.1),far2)*(0.75+0.4*grain(vec2(u/37.0,y/9.0))); if (y<hill-2.0) paint = mix(paint,vec3(0.14,0.13,0.085),step(0.55,grain(vec2(u/29.0,y/4.0)))); }
`;

// The ground of the yard is one sheet. A painted plan says what lies where: asphalt, trodden earth or slabs. The rest is grass. With `mud` the trodden earth has a photo and a relief of its own, and dead leaves and twigs lie in the grass.
export function groundMaterial(plan,size,mud = false) {
  const asphalt = photo('asphalt_02.jpg'), slabs = photo('concrete_pavement_02.jpg'), soil = mud && photo('brown_mud_03.jpg'), clods = mud && photo('brown_mud_03_nor.jpg',false), leaves = mud && photo('forest_leaves_02.jpg');
  return surface({ map:'grass_ground.jpg',normal:'grass_ground_nor.jpg',size:2.5,strength:0.95,rough:0.96,depth:0.9,
    uniforms:{ plan:{ value:plan },rain:flow.rain,asphaltMap:{ value:asphalt.map },asphaltMean:asphalt.mean,slabMap:{ value:slabs.map },slabMean:slabs.mean,...(mud && { soilMap:{ value:soil.map },soilMean:soil.mean,soilBump:{ value:clods.map },leafMap:{ value:leaves.map } }) },
    declare:'uniform float rain; uniform sampler2D plan, asphaltMap, slabMap; uniform vec3 asphaltMean, slabMean;'+(mud ? ' uniform sampler2D soilMap, soilBump, leafMap; uniform vec3 soilMean;' : ''),
    age:`
    float broad = cloud(at*0.13), mid2 = cloud(at*0.7+5.0), far2 = smoothstep(45.0,110.0,vViewPosition.z), small = mix(cloud(at*4.0),0.5,far2);
    vec2 bent = at+0.5*(vec2(grain(at*1.7),grain(at*1.7+9.0))-0.5)+0.12*(vec2(grain(at*9.0),grain(at*9.0+4.0))-0.5);
    vec4 what = texture2D(plan,bent/${size.toFixed(1)}+0.5);
    // Dead November grass, with bare patches where people cut across.
    paint *= mix(vec3(0.165,0.142,0.093),vec3(0.098,0.1,0.064),smoothstep(0.35,0.65,broad)); paint *= 0.7+0.5*mid2;${mud ? `
    vec3 dead = texture2D(leafMap,at/2.6).rgb; dead = mix(vec3(dot(dead,vec3(0.33))),dead,0.6)*0.62; paint = mix(paint,dead,0.8*smoothstep(0.4,0.6,0.7*cloud(at*0.17+60.0)+0.3*small)+0.12);` : ''}
    float earth = max(smoothstep(0.28,0.72,what.g+0.5*(small-0.5)),0.85*smoothstep(0.5,0.64,mid2*0.6+0.4*broad));
    vec3 soil = vec3(0.118,0.09,0.066)*(0.62+0.75*small)*(0.8+0.35*mix(grain(at*38.0),0.5,far2));${mud ? `
    soil *= mix(texture2D(soilMap,at/1.7).rgb,texture2D(soilMap,at/5.3+0.4).rgb,0.4)/max(soilMean,vec3(0.02));` : ''}
    float damp = smoothstep(0.36,0.6,cloud(at*0.32+21.0));
    paint = mix(paint,soil*(1.0-0.45*damp),earth); rough = mix(rough,mix(0.92,0.55,damp*wet),earth);
    float hard = smoothstep(0.42,0.58,what.r+0.28*(small-0.5)), flag = smoothstep(0.45,0.55,what.b+0.16*(small-0.5));
    vec3 road = vec3(0.115,0.113,0.11)*mix(vec3(1.0),texture2D(asphaltMap,at/3.0).rgb/max(asphaltMean,vec3(0.02)),0.9)*(0.72+0.5*mid2);
    // Cracks, and squares of newer asphalt over old trenches.
    vec2 crackAt = at*0.55+0.35*vec2(grain(at*2.0),grain(at*2.0+7.0)); float crack = abs(grain(crackAt)-0.5)+0.012*grain(at*20.0);
    road *= 1.0-0.7*smoothstep(0.022,0.006,crack)*smoothstep(26.0,9.0,vViewPosition.z);
    float patch3 = step(0.77,hash2(floor(at/vec2(5.3,3.7)))); vec2 e2 = abs(fract(at/vec2(5.3,3.7))-0.5); patch3 *= step(max(e2.x,e2.y),0.36); road *= 1.0-0.32*patch3;
    paint = mix(paint,road,hard); rough = mix(rough,0.9-0.25*wet*mid2,hard);
    vec3 slab = vec3(0.3,0.285,0.255)*mix(vec3(1.0),texture2D(slabMap,at/1.8).rgb/max(slabMean,vec3(0.02)),0.85)*(0.68+0.5*mid2);
    paint = mix(paint,slab,flag); rough = mix(rough,0.86,flag);
    // Rain stands in the dips. Mud washes to the edges of the asphalt.
    float edgeMud = hard*smoothstep(0.98,0.55,what.r); paint = mix(paint,soil,0.55*edgeMud);
    // Where water stands. The feet know it from the same sum in pools.js: change both.
    float dip = cloud(at*0.42+33.0)+0.09*(small-0.5), full = 0.03+0.07*clamp(wet*2.0-1.0,0.0,1.0), pool = smoothstep(0.585-full,0.6-full,dip)*wet*max(hard,0.8*earth*(1.0-flag)), rim = smoothstep(0.52-full,0.585-full,dip)*wet*max(hard,earth);
    paint *= 1.0-0.42*rim; rough = mix(rough,0.5,rim*0.7);
    paint = mix(paint,vec3(0.028,0.026,0.022),pool*0.9); rough = mix(rough,0.035,pool); still = max(pool,0.55*hard); tread = max(hard,max(0.55*flag,0.8*smoothstep(0.35,0.7,what.g)));
    ${mud ? 'ripple += (texture2D(soilBump,at/1.7).xy*2.0-1.0)*1.3*earth*(1.0-max(hard,flag))*(1.0-pool)*smoothstep(40.0,8.0,vViewPosition.z);' : ''}
    // Every drop that falls into a puddle draws a ring. Close by only, because from afar they are finer than a pixel.
    vec2 relief = ripple;
    if (rain>0.0 && pool>0.1 && vViewPosition.z<18.0) {
      for (float i=0.0;i<3.0;i++) {
        vec2 p = (at+7.3*i)*(2.3+0.5*i), id = floor(p); float beat = now*(1.25+0.2*i)+hash2(id+i), nth = floor(beat), t = beat-nth;
        vec2 key = id+0.37*mod(nth,97.0), way = p-id-0.32-0.36*vec2(hash2(key+3.0),hash2(key+8.0)); float r = length(way), w = (r-0.3*sqrt(t))/0.05;
        ripple += step(hash2(key),1.2*rain)*way/max(r,0.01)*w*exp(-w*w)*(1.0-t)*(1.0-t);
      }
      ripple = relief+(ripple-relief)*0.5*pool*smoothstep(18.0,9.0,vViewPosition.z);
    }` });
}
