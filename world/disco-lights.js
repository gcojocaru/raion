// The lights of the disco: a mirror ball, four coloured lamps under the ceiling with their beams in the smoke, a light organ that somebody built at the technical college, and garlands. All of them go by the beat of the song (disco-music.js).
import * as THREE from 'three';
import { surface } from './stock.js';
import { flow } from './light.js';
import { sectionAt } from './disco-music.js';
import { BALL, TRUSS, FLOOR, PLACE, toWorld } from './disco-plan.js';

const v = value => ({ value }), at = (x,y,z) => { const p = toWorld(x,z); return new THREE.Vector3(p.x,y,p.z); };
// `bands` is what the organ hears: the drum, the melody, the cymbals and everything together. `wash` is the light that comes back from the walls, `dots` that of the ball.
export const show = { bands:v(new THREE.Vector4(0.5,0.4,0.3,0.5)),wash:v(new THREE.Color()),dots:v(new THREE.Color()),ballAt:v(at(BALL.x,BALL.y,BALL.z)),beat:v(0) };

const PARTY = `
  { vec3 to3 = vSpot-ballAt; float far3 = length(to3); to3 /= far3; float spin3 = now*0.21, c3 = cos(spin3), s3 = sin(spin3); to3 = vec3(c3*to3.x-s3*to3.z,to3.y,s3*to3.x+c3*to3.z);
    // Each little mirror throws one spot, and they sit in rows around the ball.
    float up3 = asin(clamp(to3.y,-1.0,1.0)), row3 = floor(up3*11.0), mid3 = (row3+0.5)/11.0, many3 = max(3.0,floor(46.0*cos(mid3))), lon3 = (atan(to3.z,to3.x)/6.28319+0.5)*many3+0.5*mod(row3,2.0), col3 = mod(floor(lon3),many3);
    vec2 off3 = vec2((fract(lon3)-0.5)*6.28319/many3*cos(mid3),up3-mid3)+0.035*(vec2(hash2(vec2(col3,row3+3.0)),hash2(vec2(col3+9.0,row3)))-0.5);
    glow += (paint+0.04)*dots*smoothstep(0.0165,0.0105,mix(length(off3),max(abs(off3.x),abs(off3.y)),0.6))*smoothstep(0.25,0.9,hash2(vec2(col3+5.0,row3+1.0)))*1.7/(0.35+0.012*far3*far3);
    glow += paint*wash*(0.75+0.5*smoothstep(${(FLOOR+4).toFixed(1)},${FLOOR.toFixed(1)},vSpot.y)); }`;
const DECLARE = 'uniform vec4 bands; uniform vec3 wash, dots, ballAt; uniform float beat; ';
// A surface that knows of the show, and one that is in the hall and is also lit by it.
export const showy = options => surface({ ...options,uniforms:{ ...show,...options.uniforms },declare:DECLARE+(options.declare ?? '') });
export const party = options => showy({ indoor:true,...options,age:(options.age ?? '')+PARTY });

// Colours of film for lamps, as one could buy them, in fours that go together. While the drum rests there is only blue.
const paint = list => list.map(c=>new THREE.Color(c)), FILM = [['#ff2436','#2f56ff','#ffb21c','#19e06a'],['#ff2fb0','#18c8e8','#7a3cff','#ffb21c'],['#19e06a','#ff2fb0','#2f56ff','#ff2436'],['#ffb21c','#ff2436','#ff2fb0','#18c8e8']].map(paint), CALM = paint(['#2f56ff','#18c8e8','#5a3cff','#2f56ff']), white = new THREE.Color('#fff4e2');
const chance = (a,b) => { const n = Math.sin(a*127.1+b*311.7)*43758.5453; return n-Math.floor(n); }, between = (a,b,t) => a+(b-a)*t;

// What the organ hears at a beat. No sound is listened to: whoever wrote the song knows when the drum comes. It never flashes faster than the drum, which is about twice a second.
export function bandsAt(song,beat) {
  const { parts,lift,name,at } = sectionAt(song,beat), part = beat-Math.floor(beat), drum = parts.includes('kick') || parts.includes('drum') || parts.includes('roll'), half = (beat+0.5)%1;
  return { lift,name,at,bass:drum ? Math.exp(-3.4*part)*(name==='build' ? 0.35+0.65*at : 1) : 0.22+0.12*Math.sin(beat*0.785),mid:lift*(0.45+0.45*Math.sin(beat*Math.PI/2+1.1*Math.sin(beat*0.7))),high:(parts.includes('open') ? Math.exp(-4*half) : parts.includes('hat') ? 0.5*Math.exp(-5*half) : 0.1)*(0.5+0.5*lift) };
}

export function createShow(root,scene) {
  const lamps = TRUSS.flatMap(({ z,y,half },row)=>[-1,1].map((side,i)=>{
    const light = new THREE.SpotLight('#ffffff',0,18,0.31,0.6,1.1); light.position.copy(at(side*half*0.62,y-0.25,z)); scene.add(light,light.target);
    const beam = new THREE.Mesh(cone(),new THREE.ShaderMaterial({ transparent:true,depthWrite:false,fog:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,uniforms:{ tone:v(new THREE.Color()),now:flow.now },
      // A camera that is in the beam itself, or right beside it, sees next to nothing of it. Otherwise the whole picture turns to milk.
      vertexShader:'varying vec3 vAt, vOut3, vEye; varying float vClear; void main() { vec4 p = modelMatrix*vec4(position,1.0); vec3 c = (inverse(modelMatrix)*vec4(cameraPosition,1.0)).xyz; vClear = c.y>0.0 ? 1.0 : mix(0.08,1.0,smoothstep(0.7,2.0,length(c.xz)/(0.012-0.223*c.y))); vAt = position; vOut3 = normalize(mat3(modelMatrix)*normal); vEye = p.xyz-cameraPosition; gl_Position = projectionMatrix*viewMatrix*p; }',
      // Thickest where one looks across the whole beam, thinner the further it has come, and the smoke in it drifts.
      fragmentShader:'uniform vec3 tone; uniform float now; varying vec3 vAt, vOut3, vEye; varying float vClear; void main() { float across = abs(dot(normalize(vOut3),normalize(vEye))), down = -vAt.y; float smoke = 0.75+0.25*sin(vAt.y*9.0+now*0.6+4.0*vAt.x)*sin(vAt.z*7.0-now*0.4); gl_FragColor = vec4(tone*vClear*pow(across,2.2)*smoke*(1.0-smoothstep(0.15,1.0,down))*(0.25+0.75*smoothstep(0.0,0.05,down)),1.0); }' }));
    beam.frustumCulled = false; beam.name = 'beam'; beam.position.copy(light.position); scene.add(beam); return { light,beam,side,row,n:2*row+i };
  }));
  const ball = mirrors(); root.add(ball); const calm = matchMedia('(prefers-reduced-motion:reduce)'), tone = new THREE.Color(), other = new THREE.Color(), down = new THREE.Vector3(0,-1,0), way = new THREE.Vector3(), glow = { wash:new THREE.Color(),bass:0,mid:0,flash:0 };
  // `near` says how much of the hall is in view at all: nothing burns for nobody.
  function step(delta,song,beat,near) {
    const heard = bandsAt(song,beat), { lift,bass,mid,high,name } = heard, quiet = calm.matches ? 0.35 : 1, slow = 1-Math.exp(-9*delta), { bands } = show, all = bands.value; show.beat.value = beat;
    const goal = [between(0.5,bass,quiet),between(0.4,mid,quiet),between(0.3,high,quiet),lift]; all.fromArray(all.toArray().map((now,i)=>goal[i]>now ? now+(goal[i]-now)*Math.min(1,30*delta) : now+(goal[i]-now)*slow));
    // Every eight beats the lamps get other colours, and what comes back from the walls is a mixture of two of them.
    const turn = Math.floor(beat/8), film = name==='rest' ? CALM : FILM[Math.floor(chance(turn,song.bpm)*FILM.length)]; tone.copy(film[turn%4]); other.copy(film[(turn+1)%4]);
    const swing = calm.matches ? 0.25 : 1, k = 1-Math.exp(-6*delta), angle = beat*Math.PI/8;
    for (const { light,beam,side,row,n } of lamps) {
      // They sweep the floor in time, each on a path of its own, two and two against each other.
      const a = angle*(row ? 1 : -1)+n*1.7, to = at(side*1.5+swing*3.6*Math.sin(a),FLOOR,-14.8+(row ? -1.5 : 1.5)+swing*3.4*Math.cos(a*0.75+n)); light.target.position.copy(to); light.target.updateMatrixWorld();
      const hot = near*(name==='rest' ? 0.3 : (0.3+0.7*lift)*between(0.6,(n+Math.floor(beat))%2 ? 0.25+0.9*bass : 0.35+0.5*high,quiet)); light.color.lerp(film[(n+turn)%4],k); light.intensity += (140*hot-light.intensity)*Math.min(1,22*delta);
      way.copy(to).sub(light.position).normalize(); beam.quaternion.setFromUnitVectors(down,way); beam.scale.set(1,1,1).multiplyScalar(8.6); beam.material.uniforms.tone.value.copy(light.color).multiplyScalar(0.0041*light.intensity); beam.visible = near>0.01;
    }
    // Before the hook comes back one white flash on each beat of the last bar.
    glow.flash = !calm.matches && name==='build' && heard.at>0.75 ? Math.exp(-6*(beat%1)) : 0;
    glow.wash.copy(tone).lerp(other,0.42).multiplyScalar(0.075+0.1*lift*(0.4+0.6*all.x)).lerp(white,0.25*glow.flash); show.wash.value.lerp(glow.wash,Math.min(1,12*delta)); show.dots.value.copy(white).lerp(tone,0.25).multiplyScalar(near*(name==='rest' ? 1.5 : 0.75+0.25*lift));
    glow.bass = all.x; glow.mid = all.y; glow.tone = other; ball.rotation.y = -PLACE.turn+flow.now.value*0.21; return glow;
  }
  return { step,lamps,ball };
}
// One unit long, from a lamp at the top down.
const cone = () => { const g = new THREE.CylinderGeometry(0.012,0.235,1,28,6,true); g.translate(0,-0.5,0); return g; };

// The ball of the House of Culture: broken mirror glued to a globe from the geography room.
function mirrors() {
  const g = new THREE.SphereGeometry(BALL.r,22,14).toNonIndexed(); g.computeVertexNormals();
  const mat = showy({ indoor:true,rough:0.05,age:'vec3 n4 = normalize(cross(dFdx(vSpot),dFdy(vSpot))); float own4 = hash2(floor(n4.xy*9.0)+floor(n4.zz*9.0)*3.1), lit4 = step(0.72,fract(own4+0.35*sin(now*1.7+own4*40.0))); paint = vec3(0.5); glow = mix(wash*2.0+vec3(0.03),dots*2.6,lit4);' });
  const ball = new THREE.Mesh(g,mat); ball.position.set(BALL.x,BALL.y,BALL.z); ball.name = 'ball'; return ball;
}
