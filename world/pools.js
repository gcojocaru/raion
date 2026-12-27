// Where rain stands on the ground, for the feet: the same sum as in the shader that draws the puddles (groundMaterial in materials.js, and the noise of stock.js), so whoever sees one can step into it. No renderer here.
// A graphics card counts with 32 bits, and in this noise that shows, so every step is rounded the same way.
const f = Math.fround, fract = v => f(v-Math.floor(v)), clamp = v => Math.min(1,Math.max(0,v)), soft = (a,b,v) => { const t = clamp((v-a)/(b-a)); return t*t*(3-2*t); }, mix = (a,b,t) => a+(b-a)*t;
function hash2(x,y) { let a = fract(f(f(x)*f(123.34))), b = fract(f(f(y)*f(456.21))); const d = f(f(a*f(a+f(45.32)))+f(b*f(b+f(45.32)))); a = f(a+d); b = f(b+d); return fract(f(a*b)); }
export function grain(x,y) { const i = Math.floor(x), j = Math.floor(y), u = x-i, v = y-j, a = u*u*(3-2*u), b = v*v*(3-2*v); return mix(mix(hash2(i,j),hash2(i+1,j),a),mix(hash2(i,j+1),hash2(i+1,j+1),a),b); }
export const cloud = (x,y) => 0.5*grain(x,y)+0.28*grain(2.1*x+7.3,2.1*y+7.3)+0.14*grain(4.3*x+1.7,4.3*y+1.7)+0.08*grain(9.1*x,9.1*y);

// How much water there is at a point, 0 to 1. `ground` tells how a point is paved, [asphalt, earth, slabs], and `wet` is the weather (flow in light.js).
export function poolAt(ground,x,z,wet) {
  if (wet<=0) return 0; const small = cloud(4*x,4*z), dip = cloud(0.42*x+33,0.42*z+33)+0.09*(small-0.5), full = 0.03+0.07*clamp(2*wet-1); if (dip<=0.585-full) return 0;
  // The edges of what is paved are as ragged as they are drawn.
  const bx = x+0.5*(grain(1.7*x,1.7*z)-0.5)+0.12*(grain(9*x,9*z)-0.5), bz = z+0.5*(grain(1.7*x+9,1.7*z+9)-0.5)+0.12*(grain(9*x+4,9*z+4)-0.5), [r = 0,g = 0,b = 0] = ground(bx,bz) ?? [];
  const mid = cloud(0.7*x+5,0.7*z+5), earth = Math.max(soft(0.28,0.72,g+0.5*(small-0.5)),0.85*soft(0.5,0.64,mid*0.6+0.4*cloud(0.13*x,0.13*z))), hard = soft(0.42,0.58,r+0.28*(small-0.5)), flag = soft(0.45,0.55,b+0.16*(small-0.5));
  return soft(0.585-full,0.6-full,dip)*wet*Math.max(hard,0.8*earth*(1-flag));
}
// From how much on a foot splashes.
export const DEEP = 0.24;
