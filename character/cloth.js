// What the clothes are made of. Every seam, button, stripe and crease is painted per pixel in metres from where the
// point lies on the reference body, so it stays sharp up close and never stretches with a print.
import * as THREE from 'three';

const COMMON = `
varying vec3 vRest; varying vec3 vLimb; varying vec2 vSpin; varying float vCut;
uniform vec3 dye, second; uniform vec4 limbs; uniform float chest;
float hash2(vec2 p) { p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float grain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y); }
float cloud(vec2 p) { return 0.55*grain(p)+0.3*grain(2.1*p+7.3)+0.15*grain(4.3*p+1.7); }
float fold(vec2 p) { return 1.0-abs(2.0*cloud(p)-1.0); }
// How much of a line of half width w at distance d covers this pixel.
float stroke(float d,float w) { float f = max(fwidth(d),1e-6); return clamp((w-abs(d))/f+0.5,0.0,1.0)*min(1.0,2.0*w/f+0.15); }
float fine(float phase) { return 1.0-smoothstep(0.9,2.6,fwidth(phase)); }
vec3 paint; float gloss, relief, metal;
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
  float l = length(d), f = fwidth(l), m = clamp((r-l)/f+0.5,0.0,1.0);
  paint = mix(paint*(1.0-0.45*smoothstep(r*1.5,r,l)),tone*(0.75+0.35*smoothstep(r*0.72,r*0.8,l)),m);
  metal = mix(metal,shine,m); gloss = mix(gloss,0.34,m); relief += m*0.0012*(1.0-0.5*l*l/(r*r));
}
void rib(float across,float on) {
  float p = across*1500.0;
  relief += on*0.0006*sin(p)*fine(p); paint *= mix(1.0,0.72+0.2*sin(p)*fine(p),on); gloss = mix(gloss,0.92,on);
}
`;
// Where the point lies: q runs around and along the limb or the trunk.
const PLACE = `
bool onArm = vLimb.x>0.5, onLeg = vLimb.y>0.5;
float turn = atan(vSpin.x,vSpin.y), run = vLimb.z, around = atan(vRest.x,-vRest.z);
vec2 q = onArm || onLeg ? vec2(turn*0.055,run) : vec2(around*0.14,vRest.y);
float ax = abs(vRest.x), py = vRest.y/chest, front = vRest.z<0.0 ? 1.0 : 0.0, trunk = onArm || onLeg ? 0.0 : 1.0;
float bend = onArm ? exp(-pow((run-limbs.y)/0.07,2.0)) : onLeg ? exp(-pow((run-limbs.w)/0.08,2.0)) : 0.0;
paint = dye; gloss = 0.88; relief = 0.0; metal = 0.0;
// Creases run across the limbs and gather at the joints.
float creases = fold(q*(onArm || onLeg ? vec2(13.0,27.0) : vec2(11.0,9.0)));
relief += 0.0013*(0.25+bend)*pow(creases,3.0);
`;
const vec = hex => { const c = new THREE.Color(hex); return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; };
const THREAD = vec('#a97b45'), BRASS = vec('#a08a63');
const DENIM = `
  float twill = (vRest.x+vRest.y+(onArm || onLeg ? q.x+q.y : 0.0))*4100.0;
  float slub = grain(vec2(q.x*1300.0,q.y*46.0))*fine(q.x*1300.0)+0.5*(1.0-fine(q.x*1300.0));
  float worn = 0.55*cloud(q*17.0)+0.3*cloud(q*70.0)+0.4*pow(creases,4.0);
  paint *= 0.62+0.42*slub+0.12*sin(twill)*fine(twill);
  relief += 0.00012*sin(twill)*fine(twill);
  gloss = 0.93;
`;
const FADE = `paint = mix(paint,sqrt(dye)*vec3(0.74,0.8,0.84),clamp(worn-0.18,0.0,1.0)*0.36);`;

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
  jeans:`${DENIM}
    if (onLeg) worn += 0.62*smoothstep(-0.2,1.0,cos(turn))*(1.0-smoothstep(0.2,0.62,run))+0.5*bend*max(0.0,cos(turn))+0.35*smoothstep(limbs.z-0.05,limbs.z,run);
    ${FADE}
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
    paint = mix(paint,vec3(0.55,0.54,0.5),max(0.0,frame)); metal = max(metal,0.85*frame); gloss = mix(gloss,0.3,max(0.0,frame));`,
  leather:`
    float skinGrain = cloud(q*760.0)*fine(q.x*760.0), hem = vRest.y+0.03, gap = 0.03+0.055*smoothstep(0.02,0.4,py), edge = ax-gap;
    relief += 0.0011*pow(creases,3.0)*(0.4+bend)+0.0005*pow(fold(q*vec2(22.0,40.0)),5.0)+0.00007*skinGrain;
    float rub = smoothstep(0.55,0.95,cloud(q*24.0)+0.25*pow(creases,3.0));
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
  tracksuit:`
    gloss = 0.62; relief += 0.001*pow(fold(q*vec2(15.0,30.0)),3.0)+0.0004*fold(q*vec2(38.0,60.0));
    float hem = vRest.y+0.055, zig = 0.27+0.05*abs(fract(q.x/0.13)-0.5);
    vec3 pale = vec3(0.78,0.77,0.72);
    if (trunk>0.5) { paint = py>zig+0.022 ? second : py>zig ? pale : dye; }
    if (onArm) { paint = run<0.17 ? second : run<0.19 ? pale : dye; float s = abs((turn-1.5708)*0.055); paint = mix(paint,pale,max(stroke(s-0.011,0.0045),0.0)*step(0.19,run)); }
    if (front>0.5 && trunk>0.5) { float bite = 0.5+0.5*sin(py*2400.0)*fine(py*2400.0), z = stroke(vRest.x,0.003)*step(py,0.31); paint = mix(paint,vec3(0.8)*(0.5+0.5*bite),z); seam(ax-0.012,py,step(py,0.3),dye*0.4); }
    seam((vLimb.x-0.5)*0.07,vRest.y,step(0.1,vRest.y)*step(0.02,vLimb.x),dye*0.5);
    paint *= 0.86+0.2*cloud(q*21.0);
    rib(q.x,trunk>0.5 ? 1.0-smoothstep(0.038,0.041,hem) : onArm ? smoothstep(limbs.x-0.052,limbs.x-0.049,run) : 0.0);`,
  'track pants':`
    gloss = 0.64; relief += 0.001*pow(fold(q*vec2(13.0,28.0)),3.0)+0.0004*fold(q*vec2(34.0,56.0));
    float s = onLeg ? abs((turn-1.5708)*0.075) : abs(abs(around)-1.62)*0.15;
    paint = mix(paint,vec3(0.78,0.77,0.72),stroke(s-0.011,0.0045));
    paint *= 0.86+0.2*cloud(q*21.0);
    rib(q.x,trunk*smoothstep(0.044,0.047,vRest.y));`,
  shirt:`
    float weave = (q.x+q.y)*5200.0; paint *= 0.9+0.12*cloud(q*40.0)+0.05*sin(weave)*fine(weave); gloss = 0.84;
    if (front>0.5 && trunk>0.5) { seam(ax-0.015,py,step(py,0.44),dye*0.55); button(vec2(vRest.x,mod(py+0.018,0.084)-0.042),0.0052,vec3(0.62,0.55,0.44),0.0); }`,
  sweater:`
    // Rows of small knitted V shapes with a patterned band across the chest.
    vec2 k = q*vec2(260.0,330.0); float v = k.y+abs(fract(k.x)-0.5)*1.3, on = fine(k.y*6.28);
    relief += on*0.0009*(0.5+0.5*sin(6.283*v))*(0.6+0.4*sin(6.283*fract(k.x))); gloss = 0.96;
    float band = onArm ? run-0.08 : 0.33-py;
    vec2 cell = vec2(fract(q.x/0.032)-0.5,band/0.032); vec3 pale = vec3(0.66,0.6,0.47);
    float diamond = 1.0-smoothstep(0.3,0.36,abs(cell.x)+abs(cell.y-1.5));
    if (band>0.0 && band<0.096) { paint = mix(second,pale,diamond); }
    paint = mix(paint,pale,max(stroke(band,0.0028),stroke(band-0.096,0.0028)));
    paint *= 0.72+0.3*cloud(q*60.0)+0.16*on*sin(6.283*v);
    rib(q.x*0.5,max(trunk*(1.0-smoothstep(-0.004,0.0,vRest.y)),onArm ? smoothstep(limbs.x-0.055,limbs.x-0.05,run) : 0.0));
    rib(q.x*0.5,trunk*step(0.36,py)*(1.0-smoothstep(0.017,0.02,vCut)));`,
  tee:`float weave = q.x*3600.0; paint *= 0.88+0.14*cloud(q*36.0)+0.04*sin(weave)*fine(weave); gloss = 0.92; paint *= 1.0-0.25*stroke(vCut-0.017,0.0008);`,
  tights:`gloss = 0.62; paint = mix(dye,vec3(0.2,0.12,0.09),0.16);`,
  skirt:`gloss = 0.36; relief += 0.0016*pow(fold(q*vec2(16.0,8.0)),3.0)+0.00008*cloud(q*700.0)*fine(q.x*700.0); paint *= 0.75+0.4*cloud(q*40.0);`,
  'plaid skirt':`
    vec2 t = vec2(around*0.155,vRest.y)/0.062, c = abs(fract(t)-0.5);
    float wide = 0.5*step(c.x,0.14)+0.5*step(c.y,0.14), weave = (q.x+q.y)*3800.0;
    paint = mix(paint,vec3(0.012,0.03,0.026),0.72*wide);
    vec2 thin = vec2(stroke((c.x-0.34)*0.062,0.0011),stroke((c.y-0.34)*0.062,0.0011));
    paint = mix(paint,vec3(0.6,0.42,0.09),0.55*max(thin.x,thin.y)); paint *= 0.86+0.2*sin(weave)*fine(weave)+0.1*cloud(q*50.0); gloss = 0.95;`
};
KINDS['striped shirt'] = `
  float s = fract(q.x/0.0125), wide = fwidth(q.x/0.0125), pale = clamp((0.13-abs(s-0.5))/max(wide,1e-4)+0.5,0.0,1.0)*min(1.0,0.26/max(wide,1e-4));
  float hair = clamp((0.035-abs(abs(s-0.5)-0.32))/max(wide,1e-4)+0.5,0.0,1.0);
  paint = mix(dye,vec3(0.62,0.52,0.36),0.85*pale+0.3*hair*(1.0-smoothstep(0.1,0.4,wide)));${KINDS.shirt}`;
const EDGE = { denim:0.007,jeans:0.009,leather:0.004,tracksuit:0.004,sweater:0.004 };

export function clothMaterial(kind,colour,measures) {
  const dye = new THREE.Color(colour), hsl = dye.getHSL({}), edge = EDGE[kind] ?? 0.006;
  const material = new THREE.MeshStandardMaterial({ side:THREE.DoubleSide,roughness:0.9 });
  material.alphaToCoverage = true;
  // Keep the canvas opaque where a softened edge covers skin.
  Object.assign(material,{ blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.ZeroFactor,blendEquationAlpha:THREE.MaxEquation });
  const uniforms = { dye:{ value:dye },second:{ value:new THREE.Color().setHSL((hsl.h+0.38)%1,Math.max(0.35,hsl.s),Math.min(0.3,0.8*hsl.l+0.05)) },
    limbs:{ value:new THREE.Vector4(measures.arm,measures.elbow,measures.leg,measures.knee) },chest:{ value:measures.chest } };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader = `attribute vec3 rest, limb; attribute vec2 spin; attribute float cut;
      varying vec3 vRest, vLimb; varying vec2 vSpin; varying float vCut;\n`+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vRest = rest; vLimb = limb; vSpin = spin; vCut = cut;');
    shader.fragmentShader = COMMON+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        diffuseColor.a = clamp(vCut/max(fwidth(vCut),1e-6)+0.5,0.0,1.0);
        if (diffuseColor.a<=0.0) discard;
        ${PLACE} ${KINDS[kind]}
        // A folded edge, and a dark inside.
        relief += 0.0008*smoothstep(0.0,0.0015,vCut)-0.0005*stroke(vCut-${edge.toFixed(4)},0.0007);
        paint *= mix(0.6,1.0,smoothstep(0.0,0.0014,vCut));
        if (!gl_FrontFacing) { paint *= 0.4; metal = 0.0; }
        diffuseColor.rgb = paint;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor = clamp(gloss,0.05,1.0);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor = metal;')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy,normal), r2 = cross(normal,sx);
          float det = dot(sx,r1)*faceDirection; vec2 dh = vec2(dFdx(relief),dFdy(relief));
          vec3 bumped = abs(det)*normal-sign(det)*(dh.x*r1+dh.y*r2); if (dot(bumped,bumped)>0.0) normal = normalize(bumped); }`);
  };
  material.customProgramCacheKey = () => 'cloth-'+kind;
  return material;
}
