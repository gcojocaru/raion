// What the clothes are made of. Every seam, button, stripe and crease is painted per pixel in metres from where the
// point lies on the reference body, so it stays sharp up close and never stretches with a print.
import * as THREE from 'three';

const COMMON = `
varying vec3 vRest; varying vec3 vLimb; varying vec2 vSpin; varying float vCut, vDeep;
uniform vec3 dye, second; uniform vec4 limbs; uniform float chest;
float hash2(vec2 p) { p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float grain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y); }
float cloud(vec2 p) { return 0.55*grain(p)+0.3*grain(2.1*p+7.3)+0.15*grain(4.3*p+1.7); }
float fold(vec2 p) { return 1.0-abs(2.0*cloud(p)-1.0); }
// How much of a line of half width w at distance d covers this pixel.
float stroke(float d,float w) { float f = max(fwidth(d),1e-6); return clamp((w-abs(d))/f+0.5,0.0,1.0)*min(1.0,2.0*w/f+0.15); }
float fine(float phase) { return 1.0-smoothstep(0.9,2.6,fwidth(phase)); }
vec3 paint; float gloss, relief, metal, pixel;
// A sewn seam with a pucker on both sides and a double row of contrasting stitches.
void seam(float d,float run,float on,vec3 thread) {
  float near = on*exp(-abs(d)*230.0);
  relief += near*0.0005*(grain(vec2(run*210.0,3.0))-0.3)-on*0.0007*stroke(d,0.0009);
  paint *= 1.0+0.28*near*(grain(vec2(run*170.0,9.0))-0.4);
  paint *= 1.0-0.5*on*stroke(d,0.0007);
  float dash = smoothstep(0.25,0.4,abs(fract(run/0.0034)-0.5)*2.0);
  paint = mix(paint,thread,on*0.85*dash*max(stroke(d-0.0026,0.00045),stroke(d-0.0078,0.00045)));
}
void button(vec2 d,float r,vec3 tone,float shine) {
  float l = length(d), f = pixel, m = clamp((r-l)/f+0.5,0.0,1.0);
  paint = mix(paint*(1.0-0.45*smoothstep(r*1.5,r,l)),tone*(0.75+0.35*smoothstep(r*0.72,r*0.8,l)),m);
  metal = mix(metal,shine,m); gloss = mix(gloss,0.34,m); relief += m*0.0012*(1.0-0.5*l*l/(r*r));
}
void rib(float across,float on) {
  float p = across*1500.0;
  relief += on*0.0006*sin(p)*fine(p); paint *= mix(1.0,0.72+0.2*sin(p)*fine(p),on); gloss = mix(gloss,0.92,on);
}
// A soft step at 0, as wide as a pixel.
float above(float d) { return clamp(d/max(fwidth(d),1e-6)+0.5,0.0,1.0); }
// A coat closed down the front: one side lies over the other, with buttons from low to high, and the edge shades what is under it.
void closed(vec2 p,float low,float high,float gap,vec3 tone) {
  float x = p.x+0.024, on = step(p.y,high)*smoothstep(high,high-0.03,p.y);
  paint *= 1.0-on*(0.5*stroke(x,0.001)+0.22*exp(-max(-x,0.0)*160.0)*step(x,0.0)); relief += on*0.0011*above(x);
  if (p.y<high && p.y>low) button(vec2(p.x,mod(high-0.02-p.y,gap)-0.5*gap),0.011,tone,0.0);
}
// Lapels lie on the chest on both sides of the opening, which starts at zip, up to a notch.
void lapels(float x,float y,float zip,float broad) {
  float edge = x-min(0.078,max(0.0,y-zip)*0.42), d = edge-broad*smoothstep(zip-0.01,0.35,y), on = step(zip,y)*step(y,0.385);
  paint *= 1.0-on*(0.45*stroke(d,0.0011)+0.3*exp(-max(d,0.0)*110.0)*step(0.0,d)); relief += on*0.0012*above(-d);
  float notch = y-0.365+0.35*(edge-0.03); paint *= 1.0-on*0.5*stroke(notch,0.001)*step(d,0.0);
}
// The flap of a pocket: p from its middle, size half as wide and high.
void flap(vec2 p,vec2 size) {
  vec2 b = abs(p)-size; float d = max(b.x,b.y);
  paint *= 1.0-0.5*stroke(d,0.0009)-0.25*exp(-max(d,0.0)*200.0)*step(0.0,d)*step(p.y,0.0); relief += 0.0009*above(-d);
}
void fleece(vec2 p,float on) {
  float curl = fold(p*230.0)*0.6+0.4*cloud(p*90.0);
  paint = mix(paint,vec3(0.6,0.52,0.38)*(0.45+0.75*curl),on); relief += on*0.0022*curl; gloss = mix(gloss,1.0,on);
}
// Printed flowers with a pair of leaves, each cell turned and coloured its own way.
void flowers(vec2 p,float size) {
  float soft = max(dot(fwidth(vRest),vec3(0.7))/size,0.01);
  for (int i=0;i<2;i++) {
    vec2 g = p/size*(i==0 ? 1.0 : 1.7)+float(i)*vec2(0.37,0.61), cell = floor(g); float h = hash2(cell+float(i)*31.0), k = hash2(cell+5.7);
    vec2 f = fract(g)-0.5-0.3*(vec2(h,k)-0.5); float l = length(f), a = atan(f.y,f.x)+6.28*h, wide = soft*(i==0 ? 1.0 : 1.7);
    float leaf = 0.32*pow(abs(cos(a)),6.0), petal = 0.17+0.075*abs(cos(2.5*a+k));
    vec3 tone = h<0.4 ? vec3(0.4,0.05,0.055) : h<0.7 ? vec3(0.62,0.5,0.36) : vec3(0.5,0.17,0.24);
    float on = step(i==0 ? 0.12 : 0.55,k);
    paint = mix(paint,vec3(0.05,0.13,0.06),0.8*on*smoothstep(leaf+wide,leaf-wide,l)); paint = mix(paint,tone*(0.7+1.6*l),on*smoothstep(petal+wide,petal-wide,l));
    paint = mix(paint,vec3(0.6,0.36,0.05),on*smoothstep(0.055+wide,0.055-wide,l));
  }
}
`;
// Where the point lies: q runs around and along the limb or the trunk.
const PLACE = `
bool onArm = vLimb.x>0.5, onLeg = vLimb.y>0.5;
float turn = atan(vSpin.x,vSpin.y), run = vLimb.z, around = atan(vRest.x,-vRest.z);
vec2 q = onArm || onLeg ? vec2(turn*0.055,run) : vec2(around*0.14,vRest.y);
float ax = abs(vRest.x), py = vRest.y/chest, front = vRest.z<0.0 ? 1.0 : 0.0, trunk = onArm || onLeg ? 0.0 : 1.0;
float bend = onArm ? exp(-pow((run-limbs.y)/0.07,2.0)) : onLeg ? exp(-pow((run-limbs.w)/0.08,2.0)) : 0.0;
paint = dye; gloss = 0.88; relief = 0.0; metal = 0.0; pixel = max(0.7*length(fwidth(vRest)),1e-6);
// Creases run across the limbs and gather at the joints.
float creases = fold(vec2(q.x,q.y+0.12*q.x)*(onArm || onLeg ? vec2(13.0,27.0) : vec2(11.0,9.0)));
relief += 0.0009*(0.04+0.6*bend)*pow(creases,3.0);
`;
const vec = hex => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const THREAD = vec('#a97b45'), BRASS = vec('#a08a63');
const DENIM = `
  float twill = (vRest.x+vRest.y+(onArm || onLeg ? q.x+q.y : 0.0))*4100.0;
  float slub = grain(vec2(q.x*1300.0,q.y*46.0))*fine(q.x*1300.0)+0.5*(1.0-fine(q.x*1300.0));
  float worn = 0.55*cloud(q*17.0)+0.3*cloud(q*70.0)+0.4*bend*pow(creases,4.0);
  paint *= 0.62+0.42*slub+0.12*sin(twill)*fine(twill);
  relief += 0.00012*sin(twill)*fine(twill);
  gloss = 0.93;
`;
const WOOL = `
  float nap = grain(q*vec2(1500.0,900.0))*fine(q.x*1500.0)+0.5*(1.0-fine(q.x*1500.0));
  paint *= 0.8+0.07*cloud(q*46.0)+0.2*nap; relief += 0.00016*nap; gloss = 0.97;`;
const HORN = 'dye*0.35+vec3(0.012)', SHOULDER = `seam((vLimb.x-0.5)*0.07,vRest.y,step(0.1,vRest.y)*step(0.02,vLimb.x),dye*0.5);`;
// Suede, with the fleece turned out along every edge.
const SUEDE = `
  float nap = cloud(q*52.0); paint = dye*(0.7+0.5*nap)+0.03*smoothstep(0.6,0.9,cloud(q*13.0)); gloss = 0.95; relief += 0.0009*pow(creases,3.0)+0.00006*grain(q*2400.0)*fine(q.x*2400.0);`;
const FADE = `paint = mix(paint,sqrt(dye)*vec3(0.74,0.8,0.84),clamp(worn-0.18,0.0,1.0)*0.36);`;

// Boiled with chlorine in a pot, tied in knots: pale blots with a ragged edge, and what was inside a knot is still blue.
const BOILED = `${FADE}
    // Across both legs at once, because q begins anew on each and would show the same blots twice.
    vec2 pot = vec2(vRest.x+0.8*vRest.z+0.7,vRest.y-0.5*vRest.z+3.0); float blot = cloud(pot*21.0+4.0*cloud(pot*8.0)), knots = smoothstep(0.42,0.62,blot)*(0.7+0.3*cloud(q*120.0));
    paint = mix(paint*0.82,vec3(0.5,0.56,0.6)*(0.62+0.42*slub),0.85*knots);`;
const jeans = fade => `${DENIM}
    if (onLeg) worn += 0.62*smoothstep(-0.2,1.0,cos(turn))*(1.0-smoothstep(0.2,0.62,run))+0.5*bend*max(0.0,cos(turn))+0.35*smoothstep(limbs.z-0.05,limbs.z,run);
    ${fade}
    float side = onLeg ? (turn-1.5708)*0.075 : (abs(around)-1.62)*0.15;
    seam(side,onLeg ? run : vRest.y,1.0,${THREAD});
    if (onLeg) { seam((turn+1.5708)*0.075,run,smoothstep(0.06,0.1,run),${THREAD}); seam(vCut-0.016,q.x,step(0.6,run),${THREAD}); }
    if (front>0.5) {
      seam(length(vec2(ax-0.158,(vRest.y-0.045)*0.95))-0.078,vRest.y,step(vRest.y,0.045)*step(ax,0.158),${THREAD});
      seam(abs(vRest.x)<0.03 && vRest.x>0.0 ? 0.021-vRest.x : 1.0,vRest.y,step(-0.045,vRest.y)*step(vRest.y,0.045),${THREAD});
      paint *= 1.0-0.5*stroke(vRest.x,0.0012)*step(-0.06,vRest.y);
    } else {
      vec2 b = abs(vec2(ax-0.077,vRest.y+0.052))-vec2(0.047,0.05-0.012*(1.0-abs(ax-0.077)/0.047)*step(vRest.y,-0.05));
      seam(max(b.x,b.y),ax+vRest.y,1.0,${THREAD}); paint *= 1.0-0.25*smoothstep(0.004,0.0,abs(max(b.x,b.y)));
      paint *= 1.0-0.5*stroke(vRest.x,0.0012); seam(vRest.y-0.022-0.12*ax,ax,1.0,${THREAD});
    }
    seam(0.044-vRest.y,q.x,trunk,${THREAD});
    // A leather belt with a steel buckle, held by loops.
    float belt = trunk*smoothstep(0.0475,0.0485,vRest.y)*(1.0-smoothstep(0.081,0.082,vRest.y));
    float loop = step(abs(mod(around+0.35,1.05)-0.525)*0.14,0.005);
    paint = mix(paint,mix(vec3(0.028,0.018,0.013)*(0.7+0.6*cloud(q*90.0)),paint,loop),belt); gloss = mix(gloss,0.45,belt*(1.0-loop)); relief += 0.0016*belt;
    vec2 k = abs(vec2(vRest.x,vRest.y-0.065)); float frame = front*(step(k.x,0.024)*step(k.y,0.02)-step(k.x,0.018)*step(k.y,0.0135));
    paint = mix(paint,vec3(0.55,0.54,0.5),max(0.0,frame)); metal = max(metal,0.85*frame); gloss = mix(gloss,0.3,max(0.0,frame));`;

const KINDS = {
  denim:`${DENIM}
    float gap = 0.034+0.03*smoothstep(0.02,0.4,py), hem = vRest.y+0.045;
    if (trunk>0.5 && front>0.5) {
      worn += 0.3*smoothstep(0.16,0.36,py)*cloud(q*9.0);
    } ${FADE}
    if (trunk>0.5 && front>0.5) {
      float edge = ax-gap, flap = 0.291-0.017*(1.0-abs(ax-0.106)/0.04), inside = step(0.066,ax)*step(ax,0.146);
      seam(py-0.334,ax,step(edge,0.2),${THREAD});
      seam(flap-py,ax,inside,${THREAD});
      seam(0.066-ax,py,step(flap,py)*step(py,0.334),${THREAD}); seam(ax-0.146,py,step(flap,py)*step(py,0.334),${THREAD});
      paint *= 1.0-0.35*inside*smoothstep(0.012,0.0,flap-py)*step(py,flap);
      float below = step(py,flap)*step(0.0,hem-0.045);
      seam(ax-mix(0.072,0.079,smoothstep(0.0,0.28,py)),py,below,${THREAD});
      seam(mix(0.112,0.138,smoothstep(0.0,0.28,py))-ax,py,below,${THREAD});
      seam(edge-0.03,py,step(-0.01,py),${THREAD});
      button(vec2(ax-0.106,py-0.291),0.0074,${BRASS},0.75);
      if (vRest.x<0.0) button(vec2(edge-0.014,mod(py+0.022,0.079)-0.0395),0.0076,${BRASS},0.75);
    }
    if (trunk>0.5 && front<0.5) { seam(py-0.338,ax,1.0,${THREAD}); seam(ax-mix(0.055,0.105,smoothstep(0.0,0.33,py)),py,step(py,0.338)*step(0.045,hem),${THREAD});
      // Rubbed pale along the seams and across the shoulder blades, darker right beside them, so the cut shows from a distance.
      float panel = ax-mix(0.055,0.105,smoothstep(0.0,0.33,py)), below = step(py,0.338)*step(0.045,hem);
      paint *= 1.0+0.3*exp(-pow((py-0.345)/0.006,2.0))-0.3*exp(-pow((py-0.329)/0.007,2.0))+below*(0.24*exp(-pow((panel-0.006)/0.005,2.0))-0.26*exp(-pow((panel+0.007)/0.006,2.0)));
      paint *= 1.0+0.2*exp(-pow((py-0.27)/0.07,2.0)-pow((ax-0.07)/0.045,2.0)); }
    if (trunk>0.5) seam(hem-0.042,q.x,1.0,${THREAD});
    if (onArm) { seam(limbs.x-0.054-run,q.x,1.0,${THREAD}); seam((turn-2.3)*0.055,run,1.0,${THREAD}); }
    seam((vLimb.x-0.5)*0.07,vRest.y,step(0.1,vRest.y)*step(0.02,vLimb.x),${THREAD});`,
  jeans:jeans(FADE),'boiled jeans':jeans(BOILED),
  leather:`
    float skinGrain = cloud(q*760.0)*fine(q.x*760.0), hem = vRest.y+0.03, gap = 0.03+0.055*smoothstep(0.02,0.4,py), edge = ax-gap;
    relief += 0.0011*pow(creases,3.0)*(0.08+0.7*bend)+0.00012*pow(fold(q*vec2(22.0,30.0)),5.0)+0.00007*skinGrain;
    float rub = smoothstep(0.55,0.95,cloud(q*24.0)+0.25*bend*pow(creases,3.0));
    paint = mix(dye*(0.84+0.2*cloud(q*50.0)),sqrt(dye)*0.45,0.28*rub); gloss = 0.36+0.14*cloud(q*110.0)+0.12*rub;
    vec3 thread = dye*0.5;
    if (trunk>0.5 && front>0.5) {
      seam(edge-0.034,py,step(0.045,hem),thread); seam(py-0.33,ax,1.0,thread);
      float slant = (ax-0.115)*0.9+(py-0.12)*0.42;
      float zip = stroke(slant,0.0036)*step(0.05,py)*step(py,0.19);
      float teeth = stroke(edge-0.003,0.0028)*step(0.0,hem-0.01);
      float bite = 0.5+0.5*sin(py*2600.0)*fine(py*2600.0);
      paint = mix(paint,vec3(0.5,0.46,0.38)*(0.5+0.6*bite),max(zip,teeth)); metal = max(metal,0.8*max(zip,teeth)); relief += 0.0005*bite*max(zip,teeth);
    }
    if (trunk>0.5 && front<0.5) seam(py-0.335,ax,1.0,thread);
    if (onArm) seam((turn-2.2)*0.06,run,1.0,thread);
    seam((vLimb.x-0.5)*0.07,vRest.y,step(0.1,vRest.y)*step(0.02,vLimb.x),thread);
    rib(q.x,trunk>0.5 ? 1.0-smoothstep(0.038,0.041,hem) : onArm ? smoothstep(limbs.x-0.052,limbs.x-0.049,run) : 0.0);`,
  anorak:`
    gloss = 0.68; paint *= 0.96+0.04*cloud(q*28.0); relief += 0.00012*fold(q*vec2(18.0,24.0));
    if (front>0.5 && trunk>0.5) { flap(vec2(vRest.x,vRest.y-0.075),vec2(0.12,0.065)); float zip = stroke(vRest.x,0.003)*step(0.19,vRest.y)*step(vRest.y,0.31); paint = mix(paint,vec3(0.28,0.30,0.30),zip); metal = max(metal,0.65*zip); }
    rib(q.x,trunk>0.5 ? 1.0-smoothstep(0.038,0.044,vRest.y+0.055) : onArm ? smoothstep(limbs.x-0.052,limbs.x-0.049,run) : 0.0);
    `,
  cardigan:`
    vec2 knit = q*vec2(260.0,330.0); float v = knit.y+abs(fract(knit.x)-0.5)*1.3; relief += 0.0009*(0.5+0.5*sin(6.283*v))*(0.6+0.4*sin(6.283*knit.x)); gloss = 0.96; paint *= 0.96+0.04*cloud(q*45.0);
    if (front>0.5 && trunk>0.5) { float gap = 0.08*smoothstep(0.02,0.4,vRest.y); seam(ax-gap-0.012,vRest.y,1.0,dye*0.65); flap(vec2(ax-0.095,vRest.y-0.075),vec2(0.045,0.06)); if (vRest.y>0.0 && vRest.y<0.27) button(vec2(vRest.x-gap-0.009,mod(vRest.y-0.015,0.065)-0.0325),0.0045,vec3(0.20,0.17,0.12),0.15); }
    rib(q.x,trunk>0.5 ? 1.0-smoothstep(0.038,0.044,vRest.y+0.05) : onArm ? smoothstep(limbs.x-0.052,limbs.x-0.049,run) : 0.0);
    `,
  tracksuit:`
    gloss = 0.62; relief += 0.001*(0.12+0.5*bend)*pow(fold(q*vec2(15.0,20.0)),3.0);
    float hem = vRest.y+0.055, zig = 0.27+0.05*abs(fract(q.x/0.13)-0.5);
    vec3 pale = vec3(0.78,0.77,0.72);
    if (trunk>0.5) paint = mix(mix(dye,pale,above(py-zig)),second,above(py-zig-0.022));
    if (onArm) { paint = mix(mix(second,pale,above(run-0.17)),dye,above(run-0.19)); float s = abs((turn-1.5708)*0.055); paint = mix(paint,pale,max(stroke(s-0.011,0.0045),0.0)*step(0.19,run)); }
    if (front>0.5 && trunk>0.5) { float bite = 0.5+0.5*sin(py*2400.0)*fine(py*2400.0), z = stroke(vRest.x,0.003)*step(py,0.31); paint = mix(paint,vec3(0.8)*(0.5+0.5*bite),z); seam(ax-0.012,py,step(py,0.3),dye*0.4); }
    seam((vLimb.x-0.5)*0.07,vRest.y,step(0.1,vRest.y)*step(0.02,vLimb.x),dye*0.5);
    paint *= 0.95+0.04*cloud(q*21.0);
    rib(q.x,trunk>0.5 ? 1.0-smoothstep(0.038,0.041,hem) : onArm ? smoothstep(limbs.x-0.052,limbs.x-0.049,run) : 0.0);`,
  'track pants':`
    gloss = 0.64; relief += 0.001*(0.12+0.5*bend)*pow(fold(q*vec2(13.0,18.0)),3.0);
    float s = onLeg ? abs((turn-1.5708)*0.075) : abs(abs(around)-1.62)*0.15;
    paint = mix(paint,vec3(0.78,0.77,0.72),stroke(s-0.011,0.0045));
    paint *= 0.95+0.04*cloud(q*21.0);
    rib(q.x,trunk*smoothstep(0.044,0.047,vRest.y));`,
  shirt:`
    float weave = (q.x+q.y)*5200.0; paint *= 0.94+0.03*cloud(q*40.0)+0.05*sin(weave)*fine(weave); gloss = 0.84;
    if (front>0.5 && trunk>0.5) { seam(ax-0.015,py,step(py,0.44),dye*0.55); button(vec2(vRest.x,mod(py+0.018,0.084)-0.042),0.0052,vec3(0.62,0.55,0.44),0.0); }`,
  sweater:`
    // Rows of small knitted V shapes with a patterned band across the chest.
    vec2 k = q*vec2(260.0,330.0); float v = k.y+abs(fract(k.x)-0.5)*1.3, on = fine(k.y*6.28);
    relief += on*0.0009*(0.5+0.5*sin(6.283*v))*(0.6+0.4*sin(6.283*fract(k.x))); gloss = 0.96;
    float band = onArm ? run-0.08 : 0.33-py;
    vec2 cell = vec2(fract(q.x/0.032)-0.5,band/0.032); vec3 pale = vec3(0.66,0.6,0.47);
    // Stars between two rows of teeth, and flecks of the same wool all over.
    float star = min(abs(cell.x)+abs(cell.y-1.5),max(abs(cell.x),abs(cell.y-1.5))*1.5), soft = max(fwidth(cell.y),0.02);
    float teeth = abs(abs(cell.y-1.5)-1.5)-0.5+abs(fract(2.0*cell.x)-0.5);
    float inside = above(band)*above(0.096-band);
    paint = mix(paint,mix(second,pale,max(smoothstep(0.36+soft,0.36-soft,star),smoothstep(soft,-soft,teeth))),inside);
    vec2 fleck = vec2(q.x/0.032+0.5*mod(floor(band/0.024),2.0),band/0.024); float dot0 = length((fract(fleck)-0.5)*vec2(1.3,1.0));
    paint = mix(paint,pale,0.7*(1.0-inside)*smoothstep(0.12+soft,0.12-soft,dot0));
    paint *= 0.72+0.3*cloud(q*60.0)+0.16*on*sin(6.283*v);
    rib(q.x*0.5,max(trunk*(1.0-smoothstep(-0.004,0.0,vRest.y)),onArm ? smoothstep(limbs.x-0.055,limbs.x-0.05,run) : 0.0));
    rib(q.x*0.5,trunk*step(0.36,py)*(1.0-smoothstep(0.017,0.02,vCut)));`,
  tee:`float weave = q.x*3600.0; paint *= 0.94+0.03*cloud(q*36.0)+0.04*sin(weave)*fine(weave); gloss = 0.92; paint *= 1.0-0.25*stroke(vCut-0.017,0.0008);`,
  tights:`gloss = 0.62; paint = mix(dye,vec3(0.2,0.12,0.09),0.16);`,
  skirt:`${WOOL} for (int i=0;i<4;i++) seam(around-0.785-1.571*float(i-2),vRest.y,1.0,dye*0.7); seam(vCut-0.022,q.x,1.0,dye*0.7);`,
  // Thick bands of nylon full of down, with a yoke of the second colour.
  padded:`
    float at = (onArm ? run : vRest.y)/0.062, full = sqrt(abs(sin(3.1416*at))), hem = vRest.y+0.05, wide = fwidth(at);
    paint = mix(dye,second,onArm ? above(0.124-run) : above(vRest.y-0.31));
    relief += 0.0042*full+0.0011*(1.0-full)*sin(q.x*420.0+6.0*cloud(q*40.0))+0.0007*pow(fold(q*vec2(46.0,30.0)),3.0);
    paint *= (0.8+0.24*cloud(q*26.0))*mix(1.0,0.45+0.6*full,min(1.0,0.35/max(wide,0.01))); gloss = 0.5;
    if (front>0.5 && trunk>0.5) { float bite = 0.5+0.5*sin(py*2100.0)*fine(py*2100.0), z = stroke(vRest.x,0.0036)*step(py,0.34); paint = mix(paint,vec3(0.32)*(0.5+0.6*bite),z); metal = max(metal,0.7*z); seam(ax-0.017,py,step(py,0.34),dye*0.4);
      flap(vec2((ax-0.105)*0.93+(vRest.y-0.04)*0.35,vRest.y-0.04),vec2(0.006,0.062)); }
    ${SHOULDER}
    rib(q.x,trunk>0.5 ? 1.0-smoothstep(0.036,0.039,hem) : smoothstep(limbs.x-0.052,limbs.x-0.049,run));`,
  // The wadded jacket of every building site: stitched down in rows, closed with a few big buttons.
  quilted:`
    float row = (onArm ? turn*0.06 : q.x)/0.042+0.5, line = abs(fract(row)-0.5)*0.042, near = 1.0-smoothstep(0.0,0.014,line);
    float run2 = onArm ? run : vRest.y;
    paint *= 0.68+0.4*cloud(q*34.0)+0.1*grain(q*1900.0)*fine(q.x*1900.0); gloss = 0.95;
    relief += 0.0026*sqrt(clamp(line/0.021,0.0,1.0))+near*0.0008*(cloud(vec2(row*3.0,run2*130.0))-0.4);
    paint *= 1.0-0.3*near*(0.5+0.8*cloud(vec2(floor(row)*7.0,run2*120.0))); seam(line,run2,1.0,dye*1.5+0.02);
    paint = mix(paint,sqrt(dye)*0.4,0.25*smoothstep(0.6,0.95,cloud(q*11.0)));
    if (front>0.5 && trunk>0.5) { closed(vec2(vRest.x,vRest.y),-0.1,0.345,0.1,${HORN}); flap(vec2(ax-0.105,vRest.y+0.02),vec2(0.052,0.009)); }
    ${SHOULDER}
    if (onArm) seam(limbs.x-0.045-run,q.x,1.0,dye*1.4+0.02);`,
  fleece:`fleece(vec2(around*0.12,vRest.y),1.0);`,
  sheepskin:`${SUEDE}
    vec3 thread = dye*1.7+0.05;
    if (trunk>0.5) {
      seam(ax-mix(0.09,0.115,smoothstep(-0.2,0.3,vRest.y)),vRest.y,step(vRest.y,0.33),thread); seam(py-0.335,ax,1.0,thread);
      if (front>0.5) { closed(vec2(vRest.x,vRest.y),-0.12,0.262,0.088,${HORN}); flap(vec2((ax-0.128)*0.95+(vRest.y+0.02)*0.3,vRest.y+0.02),vec2(0.007,0.066)); }
      fleece(vec2(around*0.12,vRest.y),max(front*above(0.009-abs(vRest.x+0.033))*step(py,0.27),above(-0.172-vRest.y)));
    }
    ${SHOULDER}
    if (onArm) { seam((turn+2.2)*0.06,run,1.0,thread); fleece(vec2(turn*0.05,run),above(run-limbs.x+0.034)); }`,
  'sheepskin vest':`${SUEDE}
    vec3 thread = vec3(0.32,0.05,0.04);
    if (trunk>0.5) {
      float edge = front>0.5 ? ax-0.028-0.03*smoothstep(0.02,0.4,py) : 1.0, hem = vRest.y+0.045;
      // Sewn with red wool, as in the villages.
      float cross = abs(abs(fract(vRest.y/0.016)-0.5)*0.016-abs(edge-0.036)*1.0);
      paint = mix(paint,thread,front*max(step(abs(edge-0.036),0.008)*stroke(cross,0.0013),0.0));
      float low = abs(abs(fract(q.x/0.016)-0.5)*0.016-abs(hem-0.045)); paint = mix(paint,thread,step(abs(hem-0.045),0.008)*stroke(low,0.0013));
      seam(py-0.335,ax,1.0,dye*0.5); flap(vec2(ax-0.115,vRest.y-0.05),vec2(0.04,0.005));
      fleece(vec2(around*0.12,vRest.y),max(max(above(0.02-edge),above(0.022-hem)),above(0.006-vCut)));
    }
    if (vLimb.x>0.2) fleece(vec2(turn*0.05,run),smoothstep(0.38,0.44,vLimb.x));`,
  coat:`${WOOL}
    if (trunk>0.5) {
      if (front>0.5) { lapels(ax,py,0.2,0.078); closed(vec2(vRest.x,vRest.y),-0.2,0.195,0.115,${HORN}); flap(vec2(ax-0.118,vRest.y+0.035),vec2(0.05,0.0125)); }
      else { float x = vRest.x-0.006; paint *= 1.0-0.4*stroke(x,0.0009); float vent = step(vRest.y,-0.12); paint *= 1.0-vent*(0.35*stroke(x,0.0014)+0.2*exp(-max(x,0.0)*150.0)*step(0.0,x)); }
      seam(vRest.y+0.365,q.x,1.0,dye*0.7);
    }
    ${SHOULDER}
    if (onArm) seam(limbs.x-0.07-run,q.x,1.0,dye*0.6);`,
  blazer:`
    float weave = (q.x+q.y)*3600.0; paint *= 0.8+0.14*cloud(q*44.0)+0.1*sin(weave)*fine(weave); gloss = 0.9; relief *= 0.6;
    if (trunk>0.5) {
      if (front>0.5) { lapels(ax,py,0.13,0.074); closed(vec2(vRest.x,vRest.y),-0.0,0.145,0.075,${HORN}); flap(vec2(ax-0.11,vRest.y+0.012),vec2(0.048,0.012));
        if (vRest.x<0.0) flap(vec2(ax-0.108,vRest.y-0.262-0.1*(ax-0.108)),vec2(0.032,0.0055)); }
      else paint *= 1.0-0.4*stroke(vRest.x,0.0009);
    }
    ${SHOULDER}
    if (onArm && run>limbs.x-0.062 && run<limbs.x-0.02) button(vec2((turn-2.4)*0.05,mod(run-limbs.x+0.062,0.014)-0.007),0.0045,${HORN},0.0);`,
  housecoat:`
    // Over the shoulder the print goes on along the cloth, not along the height.
    float ridge = smoothstep(0.32,0.42,py);
    flowers(onArm ? vec2(turn*0.055,run) : vec2(mix(q.x,front>0.5 ? vRest.x : sign(vRest.x)*0.44-vRest.x,ridge),q.y+0.9*max(0.0,0.12-abs(vRest.z))*ridge),0.074);
    float weave = (q.x+q.y)*4400.0; paint *= 0.84+0.14*cloud(q*38.0)+0.05*sin(weave)*fine(weave); gloss = 0.93;
    if (trunk>0.5 && front>0.5) {
      closed(vec2(vRest.x,vRest.y),-0.36,0.315,0.084,vec3(0.6,0.55,0.45)); vec2 b = abs(vec2(ax-0.108,vRest.y+0.06))-vec2(0.055,0.06); float d = max(b.x,b.y);
      seam(d,ax+vRest.y,1.0,dye*0.45); seam(vRest.y+0.012,ax,step(b.x,0.0),dye*0.45);
    }
    ${SHOULDER}`,
  trousers:`${WOOL}
    if (onLeg) { float crease = min(abs(turn),3.1416-abs(turn))*0.075; relief += 0.0022*exp(-crease*160.0)*smoothstep(0.05,0.2,run); paint *= 1.0+0.16*exp(-crease*240.0); seam((turn-1.5708)*0.075,run,1.0,dye*0.6); }
    else if (front>0.5) paint *= 1.0-0.5*stroke(vRest.x,0.0011)*step(-0.06,vRest.y);
    // The mouth of a pocket slants down from the waistband, and a belt goes round.
    flap(vec2((ax-0.125)*0.93+(vRest.y-0.0)*0.36,vRest.y-0.0)*front+(1.0-front)*vec2(1.0),vec2(0.002,0.045));
    seam(0.044-vRest.y,q.x,trunk,dye*0.6);
    float belt = trunk*smoothstep(0.0475,0.0485,vRest.y)*(1.0-smoothstep(0.081,0.082,vRest.y)); vec2 k = abs(vec2(vRest.x,vRest.y-0.065)); float frame = belt*front*(step(k.x,0.021)*step(k.y,0.016)-step(k.x,0.016)*step(k.y,0.011));
    paint = mix(paint,vec3(0.018,0.013,0.011),belt); gloss = mix(gloss,0.42,belt); relief += 0.0014*belt; paint = mix(paint,vec3(0.5,0.44,0.3),max(0.0,frame)); metal = max(metal,0.85*frame);`,
  camouflage:`
    vec2 p = q*vec2(9.0,12.0)+(onLeg ? vec2(vRest.x>0.0 ? 7.0 : 0.0,0.0) : vec2(3.0)); float a = cloud(p), b = cloud(p*1.2+11.0), c = cloud(p*1.5+27.0);
    paint = mix(paint,dye*vec3(1.9,1.55,1.5)+0.012,above(a-0.56)); paint = mix(paint,dye*vec3(0.62,0.4,0.36),above(b-0.57)); paint = mix(paint,dye*0.14,above(c-0.63));
    float weave = q.x*3300.0; paint *= 0.8+0.2*cloud(q*50.0)+0.05*sin(weave)*fine(weave); gloss = 0.94;
    // Pockets with a flap on the thighs.
    if (onLeg) { vec2 k = vec2((turn-1.5708)*0.08,run-limbs.w+0.13); flap(vec2(k.x,k.y),vec2(0.056,0.066)); flap(vec2(k.x,k.y+0.056),vec2(0.059,0.018)); button(vec2(k.x,k.y+0.048),0.005,dye*0.5,0.0); seam((turn-1.5708)*0.075,run,1.0,dye*0.5); }
    else if (front>0.5) paint *= 1.0-0.5*stroke(vRest.x,0.0011)*step(-0.06,vRest.y);
    seam(0.044-vRest.y,q.x,trunk,dye*0.5);`,
  turtleneck:`float p = q.x*900.0; relief += 0.0004*sin(p)*fine(p); paint *= 0.88+0.05*cloud(q*50.0)+0.12*sin(p)*fine(p); gloss = 0.95;
    rib(q.x*0.5,max(trunk*(1.0-smoothstep(-0.004,0.0,vRest.y)),onArm ? smoothstep(limbs.x-0.055,limbs.x-0.05,run) : 0.0));`,
  // Two strands twist round each other in every column, between ridges of purl.
  'cable sweater':`
    float across = q.x/0.05, along2 = onArm ? run : vRest.y, x = fract(across)-0.5, s = 0.17*sin(along2*82.0), t = -s, over = cos(along2*82.0);
    float one = 1.0-smoothstep(0.07,0.16,abs(x-s)), two = 1.0-smoothstep(0.07,0.16,abs(x-t)), w = smoothstep(-0.35,0.35,over), cord = max(one*mix(0.7*(1.0-two),1.0,w),two*mix(1.0,0.7*(1.0-one),w));
    float purl = smoothstep(0.32,0.36,abs(x)), k = along2*1500.0, on = fine(k);
    relief += 0.003*cord+0.00018*sin(k)*on;
    paint *= 0.5+0.46*max(cord,0.6*purl)+0.12*cloud(q*70.0); gloss = 0.98;
    rib(q.x*0.5,max(trunk*(1.0-smoothstep(-0.004,0.0,vRest.y)),onArm ? smoothstep(limbs.x-0.055,limbs.x-0.05,run) : 0.0));
    rib(q.x*0.5,trunk*step(0.36,py)*(1.0-smoothstep(0.017,0.02,vCut)));`,
  sailor:`
    float at = (onArm ? run+0.004 : vRest.y)/0.023, wide = max(fwidth(at),1e-4), s = abs(fract(at)-0.5), line = clamp((0.2-s)/wide+0.5,0.0,1.0);
    paint = mix(vec3(0.62,0.61,0.56),dye,mix(line,0.4,smoothstep(0.4,1.2,wide))); float weave = q.x*3600.0; paint *= 0.94+0.03*cloud(q*36.0)+0.04*sin(weave)*fine(weave); gloss = 0.92; paint *= 1.0-0.25*stroke(vCut-0.017,0.0008);`,
  'plaid skirt':`
    vec2 t = vec2(around*0.155,vRest.y)/0.062, c = abs(fract(t)-0.5);
    float wide = 0.5*step(c.x,0.14)+0.5*step(c.y,0.14), weave = (q.x+q.y)*3800.0;
    paint = mix(paint,vec3(0.012,0.03,0.026),0.72*wide);
    vec2 thin = vec2(stroke((c.x-0.34)*0.062,0.0011),stroke((c.y-0.34)*0.062,0.0011));
    paint = mix(paint,vec3(0.6,0.42,0.09),0.55*max(thin.x,thin.y)); paint *= 0.86+0.2*sin(weave)*fine(weave)+0.1*cloud(q*50.0); gloss = 0.95;`
};
// Lumberjack flannel: dark bands cross where they are darkest, with a pale thread between them.
KINDS['checked shirt'] = `
  vec2 t = vec2(onArm ? turn*0.055 : q.x,onArm ? run : vRest.y)/0.044, c = abs(fract(t)-0.5), w = max(fwidth(t),vec2(1e-4)), far = 1.0-smoothstep(0.35,0.9,w);
  vec2 bands = mix(vec2(0.5),clamp((0.25-c)/w+0.5,0.0,1.0),far);
  paint = mix(paint,vec3(0.012,0.014,0.02),0.42*(bands.x+bands.y));
  paint = mix(paint,vec3(0.6,0.55,0.42),0.4*max(stroke((c.x-0.42)*0.044,0.0008),stroke((c.y-0.42)*0.044,0.0008)));${KINDS.shirt}`;
KINDS['striped shirt'] = `
  float s = fract(q.x/0.0125), wide = fwidth(q.x/0.0125), pale = clamp((0.13-abs(s-0.5))/max(wide,1e-4)+0.5,0.0,1.0)*min(1.0,0.26/max(wide,1e-4));
  float hair = clamp((0.035-abs(abs(s-0.5)-0.32))/max(wide,1e-4)+0.5,0.0,1.0);
  paint = mix(dye,vec3(0.62,0.52,0.36),0.85*pale+0.3*hair*(1.0-smoothstep(0.1,0.4,wide)));${KINDS.shirt}`;
// The suits of the bazaar (../world/tracksuits.js), all three with a zip down the middle and knitted bands. `along` is how far a point is from the outside of an arm or a leg.
const KNIT = { zip:`if (front>0.5 && trunk>0.5) { float bite = 0.5+0.5*sin(py*2400.0)*fine(py*2400.0), z = stroke(vRest.x,0.003)*step(py,0.31); paint = mix(paint,vec3(0.8)*(0.5+0.5*bite),z); seam(ax-0.012,py,step(py,0.3),dye*0.4); }
    seam((vLimb.x-0.5)*0.07,vRest.y,step(0.1,vRest.y)*step(0.02,vLimb.x),dye*0.5);
    rib(q.x,trunk>0.5 ? 1.0-smoothstep(0.038,0.041,vRest.y+0.055) : onArm ? smoothstep(limbs.x-0.052,limbs.x-0.049,run) : 0.0);`,
  along:`float along = onArm ? abs((turn-1.5708)*0.055) : onLeg ? abs((turn-1.5708)*0.075) : abs(abs(around)-1.62)*0.15;`,
  cloth:`gloss = 0.7; relief += 0.001*(0.12+0.5*bend)*pow(fold(q*vec2(15.0,20.0)),3.0)+0.00012*sin(q.x*3000.0)*fine(q.x*3000.0); paint *= 0.94+0.05*cloud(q*21.0);` };
const WHITE = 'vec3(0.8,0.79,0.75)', PINK = 'vec3(0.72,0.1,0.32)', SILK = `
    // Parachute silk: thin, shiny, and creased all over.
    float crush = pow(fold(q*vec2(19.0,27.0)),5.0), fineCrush = pow(fold(q*vec2(47.0,61.0)+3.0),4.0); gloss = 0.3+0.12*cloud(q*30.0);
    relief += 0.0022*crush*(0.5+0.7*bend)+0.0007*fineCrush; paint *= 0.9+0.12*cloud(q*17.0); paint += 0.07*sqrt(paint)*crush;`;
Object.assign(KINDS,{
  // A yoke in the other colour comes to a point on the chest and on the back, with a pink line under it, and the arms begin in it.
  parachute:`${KNIT.along}
    float cut = py-0.19-0.5*ax, low = vRest.y-0.045; if (trunk>0.5) paint = mix(mix(dye,${PINK},above(cut)),second,above(cut-0.011));
    if (onArm) { float down = run-0.21-0.6*along; paint = mix(mix(second,${PINK},above(down)),dye,above(down-0.011)); } ${SILK} ${KNIT.zip}`,
  'parachute pants':`${KNIT.along}
    if (onLeg || trunk>0.5) { float side = 0.031+0.02*smoothstep(0.1,0.7,run)*float(onLeg); paint = mix(paint,${PINK},above(side+0.008-along)); paint = mix(paint,second,above(side-along)); } ${SILK}
    if (onLeg) seam(along-0.004,run,step(limbs.z-0.2,run),dye*0.4); rib(q.x,trunk*smoothstep(0.044,0.047,vRest.y));`,
  // One stripe more than the others have, and four leaves on the chest.
  abibas:`${KNIT.along} ${KNIT.cloth}
    if (onArm) paint = mix(paint,${WHITE},max(stroke(along-0.0055,0.0033),stroke(along-0.0175,0.0033))*step(run,limbs.x-0.054));
    if (front>0.5 && trunk>0.5) { vec2 p = vec2(-vRest.x-0.088,py-0.305); float leaf = 0.0; for (int i=0;i<4;i++) { float a = -0.84+0.56*float(i); vec2 r = vec2(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a))-vec2(0.0,0.011); leaf = max(leaf,above(0.0092-length(r*vec2(2.3,1.0)))); }
      leaf *= step(0.0014,abs(p.y-0.0042)); vec2 k = abs(p+vec2(0.0,0.0115))-vec2(0.0165,0.003); leaf = max(leaf,above(-max(k.x,k.y))); paint = mix(paint,${WHITE},leaf); } ${KNIT.zip}`,
  'abibas pants':`${KNIT.along} ${KNIT.cloth}
    if (onLeg) paint = mix(paint,${WHITE},max(stroke(along-0.0065,0.0038),stroke(along-0.0205,0.0038))); rib(q.x,trunk*smoothstep(0.044,0.047,vRest.y));`,
  // The four letters of a country, between the shoulder blades: three rings that are open on the right, and one closed around half of itself on a post.
  cccp:`${KNIT.along} ${KNIT.cloth}
    if (onArm) paint = mix(paint,${WHITE},stroke(along-0.009,0.0042)*step(run,limbs.x-0.054));
    if (trunk>0.5 && front<0.5) { vec2 p = vec2(vRest.x+0.148,py-0.262); float n = floor(p.x/0.074), ink = 0.0; vec2 k = vec2(p.x-(n+0.5)*0.074,p.y); if (n>-0.5 && n<2.5) { vec2 r = vec2(k.x/0.0255,k.y/0.043); float ring = abs(length(r)-0.75)-0.25; ink = above(-max(ring*0.026,(k.x-0.009)-0.6*max(0.0,abs(k.y)-0.02))); }
      else if (n>2.5 && n<3.5) { float post = max(abs(k.x+0.016)-0.0075,abs(k.y)-0.042); vec2 b = vec2(max(0.0,k.x+0.002),k.y-0.019); float bow = max(abs(length(b)-0.0168)-0.007,-(k.x+0.023)); ink = above(-min(post,bow)); } paint = mix(paint,${WHITE},ink); } ${KNIT.zip}`,
  'cccp pants':`${KNIT.along} ${KNIT.cloth}
    if (onLeg) paint = mix(paint,${WHITE},stroke(along-0.011,0.005)); rib(q.x,trunk*smoothstep(0.044,0.047,vRest.y));`
});
const EDGE = { denim:0.007,jeans:0.009,'boiled jeans':0.009,leather:0.004,tracksuit:0.004,sweater:0.004 };
// The colour that goes with another on a tracksuit or a patterned sweater: by hue from red to violet, and one for greys.
const PAIRS = [[0.06,'#22335a'],[0.17,'#5e2226'],[0.46,'#a98232'],[0.56,'#5a2c50'],[0.72,'#8a2a2b'],[0.9,'#2b5a5c'],[1,'#22335a']];
const SECOND = { parachute:'#118f8a','parachute pants':'#118f8a' }, second = ({ h,s }) => s<0.12 ? '#6a2529' : PAIRS.find(([to])=>h<=to)[1];

export function clothMaterial(kind,colour,measures) {
  const dye = new THREE.Color(colour), hsl = dye.getHSL({}), edge = EDGE[kind] ?? 0.006;
  const material = new THREE.MeshStandardMaterial({ side:THREE.DoubleSide,roughness:0.9 });
  material.alphaToCoverage = true;
  // Keep the canvas opaque where a softened edge covers skin.
  Object.assign(material,{ blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.ZeroFactor,blendEquationAlpha:THREE.MaxEquation });
  const uniforms = { dye:{ value:dye },second:{ value:new THREE.Color(SECOND[kind] ?? second(hsl)) },
    limbs:{ value:new THREE.Vector4(measures.arm,measures.elbow,measures.leg,measures.knee) },chest:{ value:measures.chest } };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader = `attribute vec3 rest, limb; attribute vec2 spin; attribute float cut, deep;
      varying vec3 vRest, vLimb; varying vec2 vSpin; varying float vCut, vDeep;\n`+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vRest = rest; vLimb = limb; vSpin = spin; vCut = cut; vDeep = deep;');
    shader.fragmentShader = COMMON+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        diffuseColor.a = clamp(vCut/max(fwidth(vCut),1e-6)+0.5,0.0,1.0);
        if (diffuseColor.a<=0.0) discard;
        ${PLACE} ${KINDS[kind]}
        // A folded edge, and a dark inside.
        relief += 0.0008*smoothstep(0.0,0.0015,vCut)-0.0005*stroke(vCut-${edge.toFixed(4)},0.0007);
        paint *= mix(0.6,1.0,smoothstep(0.0,0.0014,vCut));
        // Folds: dark at the bottom, a little pale along the top.
        paint *= 1.0+clamp(vDeep*70.0,-0.42,0.12);
        if (!gl_FrontFacing) { paint *= 0.4; metal = 0.0; }
        diffuseColor.rgb = paint;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor = clamp(gloss,0.05,1.0);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor = metal;')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy,normal), r2 = cross(normal,sx);
          float det = dot(sx,r1)*faceDirection; vec2 dh = clamp(vec2(dFdx(relief),dFdy(relief)),-0.9*pixel,0.9*pixel); // where two parts of a pattern meet it jumps
          vec3 bumped = abs(det)*normal-sign(det)*(dh.x*r1+dh.y*r2); if (dot(bumped,bumped)>0.0) normal = normalize(bumped); }`);
  };
  material.customProgramCacheKey = () => 'cloth-'+kind;
  return material;
}
