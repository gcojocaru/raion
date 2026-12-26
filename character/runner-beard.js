// One batch of tapered whiskers for the close-up face. Each root is
// anchored by barycentric coordinates on a triangle of the face mesh.
import * as THREE from 'three';
import { seeded } from './seeded.js';
import { GROWTH, beardDensity, beardFlow, beardLength, beardX, fibreAxes, shadeHair } from './runner-grooming.js';

export function makeWhiskers(head,mesh,face,style,colour) {
  const random = seeded(257), uv = face.attributes.beardUV;
  const roots = [], tint = [], offsets = [], indices = [], grain = [];
  const stubble = style==='stubble', { length:grown,from:first = -24,to:last = 107,waxed,hang = 0 } = GROWTH[style];
  // One triangle for short stubble. Longer whiskers curve in three
  // sections, sharing a pair of vertices at each bend.
  const sections = stubble ? [0] : waxed ? [0,0.17,0.34,0.5,0.67,0.84] : hang ? [0,0.25,0.5,0.75] : [0,1/3,2/3];
  const stride = (sections.length*2+1)*3;
  // The whiskers follow the jaw, smile and (on the full head) rounded lips.
  const actions = [0,1,4].map(i=>face.morphAttributes.position[i]).filter(Boolean);
  const [ab,ac] = [0,1].map(()=>new THREE.Vector3()), at = face.attributes.position.array;
  const sample = (array,i,j,k,u,v)=>array[i]+u*(array[j]-array[i])+v*(array[k]-array[i]);
  const smooth = THREE.MathUtils.smoothstep;
  for (let f=0;f<face.index.count;f+=3) {
    const a = face.index.getX(f), b = face.index.getX(f+1), c = face.index.getX(f+2);
    // Sample by area on the unwrapped face. The tightly spaced rings
    // along the lip opening would otherwise grow a dense horizontal row.
    if (Math.min(uv.getY(a),uv.getY(b),uv.getY(c))>0.8-first/160 ||
        Math.max(uv.getY(a),uv.getY(b),uv.getY(c))<0.8-last/160) continue;
    const du = uv.getX(b)-uv.getX(a), dv = uv.getY(b)-uv.getY(a);
    const area = Math.abs(du*(uv.getY(c)-uv.getY(a))-dv*(uv.getX(c)-uv.getX(a)))*320*160/2;
    // Where the map squeezes into a narrow fold, follow the real skin instead.
    ab.set(at[3*b]-at[3*a],at[3*b+1]-at[3*a+1],at[3*b+2]-at[3*a+2]);
    ac.set(at[3*c]-at[3*a],at[3*c+1]-at[3*a+1],at[3*c+2]-at[3*a+2]);
    const real = 5e5*ab.cross(ac).length();
    // Long hair needs more strands to hide the skin and the gaps behind it.
    const dense = waxed ? 2.6 : hang && uv.getY(a)<0.8-66/160 && Math.abs(beardX(uv.getX(a)))<75 ? 2.4 : 1;
    const count = Math.floor(Math.min(area,1.4*real)*0.69*dense+random());
    for (let i=0;i<count;i++) {
      const r = Math.sqrt(random()), u = 1-r, v = random()*r;
      const x = beardX(sample(uv.array,a*2,b*2,c*2,u,v));
      const y = 160*(0.8-sample(uv.array,a*2+1,b*2+1,c*2+1,u,v));
      const coverage = beardDensity(x,y,style);
      if (y>last || random()>=coverage) continue;
      const lip = y<58 && Math.abs(x)<36;
      const taper = smooth(y,-5,52)*smooth(coverage,0,0.72);
      const clump = Math.sin(x*0.36+y*0.12)+0.68*Math.sin(x*0.86-y*0.095);
      // The outer hairs of a waxed moustache are twisted into a point that curls up.
      const wax = waxed ? smooth(Math.abs(x),7,24)*smooth(random(),0,0.35) : 0;
      const reach = lip ? Math.min(grown,6.2) : grown+(hang && hang*smooth(y,62,90)*(1-smooth(Math.abs(x),18,75))*(0.75+0.25*random()));
      const length = beardLength(x,y,reach*(0.38+0.62*taper)
        *(0.73+0.56*random()+0.12*clump));
      if (length<0.4) continue;
      roots.push({a,b,c,u,v});
      // Vary the bend and lift of neighbouring hairs around a common
      // wave. The tip of a curved strand turns back towards the face.
      const angle = x*Math.PI/240, sn = Math.sin(angle), cs = Math.cos(angle);
      const wave = Math.sin(x*0.42+y*0.17);
      const width = (stubble ? 0.72 : dense>1 && hang ? 2.4 : hang || waxed ? 1.4 : 1)*(0.081+0.105*random());
      const drift = beardFlow(x,y)+0.44*(random()-0.5);
      const lift = stubble ? 0.5+0.47*random() : 0.19+0.17*random();
      const curl = (lip ? 0.35*Math.sign(x) : 0.68*wave)+0.52*(random()-0.5);
      const tone = 0.51+0.16*clump+1.05*random()**2;
      const start = offsets.length/3;
      function vertex(t,side) {
        const arch = 4*t*(1-t);
        const along = length*(drift*t+curl*t*(1-t))+side*width*(1-t*t);
        const out = length*lift*(0.65*arch+0.68*t)-0.12*(1-t);
        // Every waxed hair heads for the same tip, which curls up beside the mouth. Long hair
        // gathers towards the middle and hangs straight down once it clears the chin.
        const pull = wax*t*(2-t), gather = hang && smooth(length,14,36)*t;
        const over = along*(1-pull)*(1-0.6*gather)-0.34*x*gather+Math.sign(x)*pull*(59-13*t**4-Math.abs(x));
        const lie = out*(1-0.72*gather)+pull*(3+13*t);
        const rise = -length*t*(1-pull)+pull*(y-59+24*t**4);
        // Turn the strand's width with it, so it still faces outwards when it lies flat.
        offsets.push((cs*over+sn*lie)/1000,(rise+Math.sign(x)*side*width*pull*(1-t*t))/1000,(sn*over-cs*lie)/1000);
        const light = tone*(0.42+0.73*t+0.22*arch);
        tint.push(light,light,light);
        if (!stubble) grain.push(side,t);
      }
      for (const t of sections) for (const side of [-1,1]) vertex(t,side);
      vertex(1,0);
      const tip = offsets.length/3-1;
      for (let k=start;k<tip-2;k+=2) indices.push(k,k+1,k+2,k+2,k+1,k+3);
      indices.push(tip-2,tip-1,tip);
    }
  }
  const g = new THREE.BufferGeometry();
  const position = new THREE.Float32BufferAttribute(offsets,3);
  g.setIndex(indices);
  // From across the yard one hair in six is enough over the pigment (detail.js).
  const corners = 6*sections.length-3; g.userData.farther = indices.filter((_,i)=>Math.floor(i/corners)%6===0);
  g.setAttribute('position',position);
  // Each strand translates as a unit during slider edits and breathing,
  // so its normals and fibre directions only depend on the local offsets.
  g.computeVertexNormals();
  g.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
  if (!stubble) g.setAttribute('hairAxis',new THREE.BufferAttribute(fibreAxes(offsets,grain,indices),3,true));
  g.morphTargetsRelative = true;
  g.morphAttributes.position = actions.map(({ array })=>{
    const delta = new Float32Array(offsets.length);
    let base = 0;
    for (const { a,b,c,u,v } of roots) {
      for (let d=0;d<3;d++) {
        const amount = sample(array,3*a+d,3*b+d,3*c+d,u,v);
        for (let k=base+d;k<base+stride;k+=3) delta[k] = amount;
      }
      base += stride;
    }
    return new THREE.BufferAttribute(delta,3);
  });
  const material = new THREE.MeshStandardMaterial({ color:colour,roughness:0.79,vertexColors:true });
  if (!stubble) shadeHair(material);
  const hairs = mesh(head,g,material);
  hairs.name = 'whiskers';
  hairs.castShadow = false;
  function fit() {
    const surface = face.attributes.position.array;
    let base = 0;
    for (const {a,b,c,u,v} of roots) {
      for (let d=0;d<3;d++) {
        const root = sample(surface,3*a+d,3*b+d,3*c+d,u,v);
        for (let k=base+d;k<base+stride;k+=3) position.array[k] = root+offsets[k];
      }
      base += stride;
    }
    position.needsUpdate = true;
    g.boundingSphere = null;
  }
  function pose(effort,smile,round = 0) {
    hairs.morphTargetInfluences[0] = effort;
    hairs.morphTargetInfluences[1] = smile;
    if (actions.length>2) hairs.morphTargetInfluences[2] = round;
  }
  return { fit,pose };
}
