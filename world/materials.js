// What the neighbourhood is made of. `age` is how each surface has weathered: rain streaks, rust, chipped paint, moss.
import { DoubleSide } from 'three';
import { photo, surface } from './stock.js';
import { SHOP, CITY } from './power.js';

const STREAKS = `
  float run = grain(vec2(at.x*5.0,at.y*0.35))*grain(vec2(at.x*1.3,at.y*0.12)), blot = cloud(at*0.45);
  float foot = smoothstep(1.6,0.0,vSpot.y+0.7*blot);`;
// Paint chips to `under` where the noise says so, with rust running down from the chips.
const CHIPPED = (amount,under) => `
  float flake = 0.62*cloud(at*vec2(5.0,3.4)+dot(floor(vSpot*0.31),vec3(1.7,3.1,2.3)))+0.38*cloud(at*vec2(23.0,16.0)), chip = smoothstep(${(0.63-amount).toFixed(2)},${(0.655-amount).toFixed(2)},flake);
  float stain = smoothstep(${(0.55-amount).toFixed(2)},${(0.64-amount).toFixed(2)},cloud(vec2(at.x*7.0,at.y*0.9)+3.0))*0.4; paint = mix(paint,paint*vec3(0.62,0.42,0.28),stain);
  paint *= 0.78+0.4*cloud(at*2.3); paint = mix(paint,${under},chip); rough = mix(rough,0.95,chip);`;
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
      paint = mix(paint,paint*vec3(0.55,0.42,0.5),step(0.5,weave)*step(0.5,fract(at.x*7.0))*0.6);`,extra:true }),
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
    far:surface({ rough:0.95,extra:true,age:FAR }),
    chimney:surface({ rough:0.95,age:`float band = step(0.5,fract(vSpot.y/11.0)); paint = mix(vec3(0.5,0.48,0.45),vec3(0.36,0.07,0.045),band*step(30.0,vSpot.y)); paint *= 0.75+0.35*grain(vec2(vSpot.x*0.8,vSpot.y*0.06));
      if (vSpot.y>77.5) glow = vec3(4.0,0.15,0.05)*dusk*step(0.35,fract(now*0.45));` })
  };
}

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
  // Evening. Bulbs of different strengths, a blue television here and there.
  float home = kind>3.5 ? 1.0 : kind>0.5 && kind<1.5 ? 0.85 : step(kind>2.5 ? 0.86 : 0.6,hash2(vec2(seed,12.0)));
  float hue = hash2(vec2(seed,13.0)); vec3 lamp = hue>0.93 ? vec3(0.16,0.32,0.62)*(0.8+0.3*grain(vec2(now*5.0,seed*90.0))) : mix(vec3(1.0,0.5,0.17),vec3(1.0,0.72,0.36),hue);
  if (kind>0.5 && kind<1.5) lamp = vec3(0.75,0.72,0.42)*0.55;
  if (kind>3.5) lamp = vec3(0.86,0.95,0.86)*0.8;
  // Late in the night only a few flats are still awake. The stairs stay lit.
  if (kind<0.5 || kind>1.5 && kind<3.5) home *= smoothstep(asleep-0.03,asleep,hash2(vec2(seed,18.0)));
  vec2 mid = vFace-vec2(0.5,0.78); float fall = 0.42+0.75*exp(-dot(mid,mid)*4.5);
  vec3 lit = lamp*fall*mix(vec3(0.62,0.52,0.42)*(0.75+0.4*grain(metres*1.6+seed*17.0)),(0.4+cloth*1.3),cover)*(1.0-0.85*plant);
  glow = home*smoothstep(0.25,0.9,dusk*1.25-0.35*hash2(vec2(seed,14.0)))*lit*(1.0-bars)*(kind>3.5 ? 0.5 : 1.25)*max(live,0.0);
  // The power is gone. Here and there somebody finds a candle and stands it on the sill.
  if (kind<0.5 && live<0.0) { float late = hash2(vec2(seed,15.0)), d = length((metres-vec2(vExtra.z*(0.25+0.5*hash2(vec2(seed,16.0))),0.24))*vec2(1.0,0.75));
    glow += smoothstep(late*2.6,late*2.6+0.12,-live)*dusk*(1.0-bars)*vec3(1.0,0.42,0.1)*(1.5*exp(-60.0*d*d)+0.3*exp(-2.6*d)*(0.5+cloth))*(0.78+0.3*grain(vec2(now*3.5,seed*70.0))); }
`;
const FAR = `
  float side = abs(vOut.y)>0.5 ? 0.0 : 1.0; vec2 cell = vec2(at.x/3.1,(vSpot.y-1.0)/2.8), id = floor(cell), f = fract(cell);
  float h1 = hash2(id+vExtra.x*37.0), hole = side*step(0.0,cell.y)*step(vSpot.y,vExtra.y-0.7);
  float loggia = step(0.62,hash2(vec2(id.x,vExtra.x*91.0))), pane2 = step(0.26,f.x)*step(f.x,0.76)*step(0.33,f.y)*step(f.y,0.84), rail = loggia*step(0.06,f.x)*step(f.x,0.94);
  paint *= 0.75+0.4*cloud(at*0.3); paint *= 1.0-0.35*side*max(step(f.x,0.025),step(f.y,0.03)); paint *= 1.0-0.3*smoothstep(0.4,0.6,grain(vec2(at.x*2.0,at.y*0.15)));
  vec3 patch2 = mix(vec3(0.27,0.17,0.075),mix(vec3(0.15,0.2,0.23),vec3(0.36,0.33,0.27),step(0.5,h1)),step(0.3,h1));
  paint = mix(paint,vec3(0.045),hole*rail*step(0.4,f.y)*step(f.y,0.95)); paint = mix(paint,patch2*(0.6+0.5*h1),hole*rail*step(0.05,f.y)*step(f.y,0.4));
  // White frames with a casement bar, and curtains drawn to different widths.
  vec2 q = vec2((f.x-0.26)/0.5,(f.y-0.33)/0.51); float inset = min(min(q.x,1.0-q.x)*1.55,min(q.y,1.0-q.y)*1.43), bar = h1<0.5 ? 0.36 : 0.64;
  float frame = max(step(inset,0.075),max(step(abs(q.x-bar),0.035),step(abs(q.y-0.74),0.03)*step(q.x,bar)));
  float net = step(0.35,hash2(id+8.0)), drape = step(min(q.x,1.0-q.x),0.12+0.2*h1); vec3 room = mix(vec3(0.035,0.04,0.045),vec3(0.25,0.24,0.21)*(0.85+0.15*sin(q.x*40.0)),net*(0.35+0.5*drape));
  paint = mix(paint,mix(room,mix(vec3(0.42,0.4,0.35),vec3(0.2,0.12,0.07),step(0.75,h1)),frame),hole*pane2*(1.0-rail));
  // Every third loggia is glazed in.
  float glazed = hole*rail*step(0.4,f.y)*step(f.y,0.95)*step(0.6,hash2(id+21.0)), bars3 = max(step(abs(fract(f.x*4.0)-0.5),0.06),step(abs(f.y-0.93),0.025)); paint = mix(paint,mix(vec3(0.06,0.07,0.075),vec3(0.36,0.34,0.3),bars3),glazed);
  // A shaded edge under each loggia roof.
  paint *= 1.0-0.5*hole*rail*smoothstep(0.86,0.95,f.y);
  float lit = step(0.68,hash2(id+vExtra.x*11.0))*smoothstep(asleep-0.03,asleep,hash2(id+5.0))*hole*pane2; glow = lit*(1.0-0.9*frame)*smoothstep(0.3,0.95,dusk)*mix(vec3(1.0,0.5,0.18),vec3(1.0,0.75,0.42),h1)*(0.35+0.6*hash2(id+3.0))*max(0.0,power[${CITY}]);
`;

// The ground of the yard is one sheet. A painted plan says what lies where: asphalt, trodden earth or slabs. The rest is grass.
export function groundMaterial(plan,size) {
  const asphalt = photo('asphalt_02.jpg'), slabs = photo('concrete_pavement_02.jpg');
  return surface({ map:'grass_ground.jpg',normal:'grass_ground_nor.jpg',size:2.5,strength:0.95,rough:0.96,depth:0.9,
    uniforms:{ plan:{ value:plan },asphaltMap:{ value:asphalt.map },asphaltMean:asphalt.mean,slabMap:{ value:slabs.map },slabMean:slabs.mean },
    declare:'uniform sampler2D plan, asphaltMap, slabMap; uniform vec3 asphaltMean, slabMean;',
    age:`
    float broad = cloud(at*0.13), mid2 = cloud(at*0.7+5.0), small = cloud(at*4.0);
    vec2 bent = at+0.5*(vec2(grain(at*1.7),grain(at*1.7+9.0))-0.5)+0.12*(vec2(grain(at*9.0),grain(at*9.0+4.0))-0.5);
    vec4 what = texture2D(plan,bent/${size.toFixed(1)}+0.5);
    // Dead November grass, with bare patches where people cut across.
    paint *= mix(vec3(0.165,0.142,0.093),vec3(0.098,0.1,0.064),smoothstep(0.35,0.65,broad)); paint *= 0.7+0.5*mid2;
    float earth = max(smoothstep(0.28,0.72,what.g+0.5*(small-0.5)),0.85*smoothstep(0.5,0.64,mid2*0.6+0.4*broad));
    vec3 soil = vec3(0.118,0.09,0.066)*(0.62+0.75*small)*(0.8+0.35*grain(at*38.0));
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
    float dip = cloud(at*0.42+33.0)+0.09*(small-0.5), full = 0.03+0.07*clamp(wet*2.0-1.0,0.0,1.0), pool = smoothstep(0.585-full,0.6-full,dip)*wet*max(hard,0.8*earth*(1.0-flag)), rim = smoothstep(0.52-full,0.585-full,dip)*wet*max(hard,earth);
    paint *= 1.0-0.42*rim; rough = mix(rough,0.5,rim*0.7);
    paint = mix(paint,vec3(0.028,0.026,0.022),pool*0.9); rough = mix(rough,0.035,pool); still = max(pool,0.55*hard); tread = max(hard,max(0.55*flag,0.8*smoothstep(0.35,0.7,what.g)));` });
}
