// The surfaces of the other quarter: those of the yard (materials.js), with photos where the yard has only paint. What is bare there shows a photo of what lies under it.
import { CHIPPED, STREAKS, makeMaterials } from './materials.js';
import { photo, surface } from './stock.js';

export function quarterMaterials() {
  const rust = photo('rust_coarse_01.jpg'), rusty = { uniforms:{ rustMap:{ value:rust.map } },declare:'uniform sampler2D rustMap;' };
  // Two sizes of the same photo, so that a long pipe does not repeat itself.
  const RUST = 'mix(texture2D(rustMap,at/0.83).rgb,texture2D(rustMap,at/2.9+0.31).rgb,0.45)*(0.75+0.9*grain(at*31.0))';
  // Rust runs down from where the paint is gone.
  const RUN = `float ran = smoothstep(0.5,0.78,grain(vec2((at.x+at.y*0.02)*9.0,at.y*0.45))*0.6+0.42*cloud(at*2.1)); paint = mix(paint,paint*vec3(0.62,0.42,0.3),0.75*ran);`;
  const cast = { map:'concrete_layers_02.jpg',normal:'concrete_layers_02_nor.jpg',size:2.4,strength:0.95,rough:0.94,depth:1.1 };
  const mud = { map:'brown_mud_03.jpg',normal:'brown_mud_03_nor.jpg',size:1.5,strength:0.95,rough:0.95,depth:1.4 };
  return { ...makeMaterials(),
    panel:surface({ map:'concrete_wall_008.jpg',normal:'concrete_wall_008_nor.jpg',size:2.7,strength:0.95,rough:0.95,age:`${STREAKS}
      paint *= 0.84+0.3*blot; paint *= 1.0-0.6*smoothstep(0.24,0.52,run); paint = mix(paint,vec3(0.07,0.075,0.055),0.6*foot); paint *= 0.9+0.22*grain(at*70.0);` }),
    // Concrete with the marks of the boards it was cast between.
    cast:surface({ ...cast,age:`${STREAKS} paint *= 0.8+0.36*blot; paint *= 1.0-0.5*smoothstep(0.3,0.6,run); paint = mix(paint,vec3(0.075,0.08,0.05),0.5*foot);` }),
    // Boards under paint that comes off along the grain. The photo has blue paint and brown wood, and that says which is where.
    wood:surface({ rough:0.88,uniforms:{ peelMap:{ value:photo('wood_peeling_paint_weathered.jpg').map } },declare:'uniform sampler2D peelMap;',age:`
      vec3 peel = texture2D(peelMap,at*vec2(0.55,1.15)+0.23*floor(at/vec2(1.5,0.28))).rgb; float bare = smoothstep(0.0,0.07,peel.r-peel.b), lum = dot(peel,vec3(0.33));
      paint *= 0.72+0.4*cloud(at*2.3); paint *= mix(0.7+4.5*lum,1.0,bare); paint = mix(paint,vec3(0.15,0.128,0.1)*(0.45+4.0*lum),bare); rough = mix(0.75,0.95,bare);` }),
    earth:surface({ ...mud,age:'paint *= 0.7+0.6*cloud(at*1.6); rough = mix(rough,0.6,wet*smoothstep(0.45,0.7,cloud(at*1.1+9.0)));' }),
    paint:surface({ rough:0.55,...rusty,age:CHIPPED(0.02,RUST) }),
    oldpaint:surface({ rough:0.62,...rusty,age:CHIPPED(0.1,RUST)+RUN }),
    metal:surface({ rough:0.5,metal:0.55,...rusty,age:CHIPPED(0.05,RUST) }),
    sheet:surface({ map:'corrugated_iron_02.jpg',size:2.7,strength:0.75,rough:0.7,metal:0.1,...rusty,age:`${CHIPPED(0.09,RUST)} ${RUN} paint *= 1.0-0.4*smoothstep(0.3,0.6,grain(vec2(at.x*6.0,at.y*0.3)));` })
  };
}
