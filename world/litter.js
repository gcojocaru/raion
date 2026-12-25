// The small things people and trees drop: cigarette ends, sunflower shells, matches, bottle caps, scraps of paper, twigs, and leaves in the gutter. None of it is seen from more than a few steps away,
// so it is cut into small squares, and a square is drawn only while the camera is near it.
import * as THREE from 'three';
import { seeded } from './geom.js';
import { snowy } from './stock.js';
import { squares } from './squares.js';
import { gutters } from './marks.js';

// How far away a piece is gone, in metres, from where it shrinks, and how long the side of a square is.
export const GONE = 13, SHRINKS = 9, SIDE = 9;
const PAPER = ['#a39e8e','#8d9686','#9a8a82','#aba595'], LEAF = ['#6e5227','#5b3a1e','#4a2c18','#7d6633','#3f2c1b','#5f4a26'], BARK = ['#3c3127','#4a3d30','#2f2720'];
// Every kind is a few triangles around its own middle, on the ground at 0: [colour, a, b, c].
const rod = (a,b,r,colour,sides = 3) => {
  const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from), u = new THREE.Vector3(-way.z,0,way.x).normalize(), w = u.clone().cross(way).normalize(), out = [], at = (p,k) => { const t = 2*Math.PI*k/sides+0.5; return [0,1,2].map(d=>p[d]+r*(u.getComponent(d)*Math.cos(t)+w.getComponent(d)*Math.sin(t))); };
  for (let k=0;k<sides;k++) out.push([colour,at(a,k),at(a,k+1),at(b,k)],[colour,at(b,k),at(a,k+1),at(b,k+1)]); return out;
};
const sheet = (w,d,fold,colour) => [[colour,[-w,0.003,-d],[-w,0.003,d],[0,fold,-d]],[colour,[0,fold,-d],[-w,0.003,d],[0,fold,d]],[colour,[0,fold,-d],[0,fold,d],[w,0.005,-d]],[colour,[w,0.005,-d],[0,fold,d],[w,0.005,d]]];
const KINDS = {
  end:() => [...rod([-0.019,0.005,0],[-0.003,0.005,0],0.0052,'#a96b33'),...rod([-0.003,0.005,0],[0.013,0.005,0],0.005,'#c4beb0')],
  match:() => rod([-0.021,0.002,0],[0.021,0.003,0],0.0015,'#a58a5e'),
  shell:any => { const c = any(['#1d1a17','#2a2622','#8f8a7c','#a39d8c']); return [[c,[-0.0075,0.001,0],[0,0.001,0.0036],[0,0.0036,0]],[c,[0.0075,0.001,0],[0,0.0036,0],[0,0.001,0.0036]]]; },
  cap:any => { const c = any(['#a98f3c','#8a2f22','#8f9597','#a98f3c']), at = (k,r,y) => [r*Math.cos(k*Math.PI/4),y,r*Math.sin(k*Math.PI/4)]; return Array.from({ length:8 },(_,k)=>[[c,[0,0.007,0],at(k+1,0.012,0.006),at(k,0.012,0.006)],[c,at(k,0.012,0.006),at(k+1,0.012,0.006),at(k+0.5,0.0155,0)]]).flat(); },
  ticket:any => sheet(0.021,0.015,0.007,any(PAPER)),
  scrap:any => sheet(0.05+0.05*any([0,1]),0.055,0.016,any(PAPER)),
  glass:any => { const c = any(['#2f4a24','#5a3310','#2f4a24']); return [[c,[-0.018,0.002,-0.01],[0.004,0.004,0.017],[0.02,0.008,-0.006]],[c,[-0.03,0.002,0.02],[-0.02,0.006,0.034],[-0.008,0.003,0.022]]]; },
  leaf:any => { const c = any(LEAF); return [[c,[0,0.004,0.048],[0.03,0.013,0.004],[0,0.005,-0.03]],[c,[0,0.004,0.048],[0,0.005,-0.03],[-0.031,0.011,0.004]],[c,[0,0.005,-0.03],[0.03,0.013,0.004],[0.014,0.008,-0.034]],[c,[0,0.005,-0.03],[-0.013,0.007,-0.035],[-0.031,0.011,0.004]]]; },
  twig:any => { const c = any(BARK); return [...rod([-0.16,0.006,0],[-0.02,0.013,0.02],0.0046,c),...rod([-0.02,0.013,0.02],[0.15,0.006,-0.015],0.0034,c),...rod([-0.02,0.013,0.02],[0.07,0.01,0.085],0.0026,c)]; }
};
const has = (s,x,z) => { if (s.r) return Math.hypot(x-s.x,z-s.z)<s.r; const c = Math.cos(s.turn || 0), n = Math.sin(s.turn || 0), dx = x-s.x, dz = z-s.z; return Math.abs(c*dx-n*dz)<s.w/2 && Math.abs(n*dx+c*dz)<s.d/2; };

// What lies where: { kind, x, z, turn, size }. `benches`, `bins` and `crowns` are what stands in the yard, `doors` the street doors of the blocks.
export function dropped({ solids,benches,bins,crowns,doors }) {
  const pick = seeded(1995), all = [], round = r => { const a = 6.283*pick(), d = r*pick()**0.7; return [d*Math.cos(a),d*Math.sin(a)]; };
  const spill = (kind,count,x,z,r,size = 1) => { for (let i=0;i<count;i++) { const [a,b] = round(r), at = { kind,x:x+a,z:z+b,turn:6.283*pick(),size:size*(0.85+0.4*pick()) }; if (!solids.some(s=>!s.seat && has(s,at.x,at.z))) all.push(at); } };
  // Before a bench lies what one evening leaves.
  for (const { x,z,turn = 0 } of benches) { const a = x+0.6*Math.sin(turn), b = z+0.6*Math.cos(turn); spill('shell',110,a,b,0.85); spill('end',9,a,b,1); spill('match',5,a,b,0.9); spill('cap',2,a,b,1.3); }
  for (const { x,z } of bins) { spill('end',7,x,z,0.8); spill('ticket',3,x,z,1.1); spill('scrap',2,x,z,1.3); }
  for (const [x,z] of doors) { spill('end',8,x,z,2.4); spill('match',4,x,z,2); spill('ticket',2,x,z,2.6); }
  // Those who wait: at the stop, at the shop and in front of the garages, where one also drinks.
  spill('end',46,13.8,43.2,3); spill('ticket',34,13.8,43,3.2); spill('shell',120,14.6,42.6,1.4); spill('match',12,13.6,43,2.4);
  spill('end',44,36.6,18.6,2.6); spill('shell',90,34.4,18.4,1.2); spill('cap',9,36.4,21.4,1.8); spill('scrap',7,36.6,15,4); spill('match',14,36.8,17,3);
  for (const x of [-38,-32.6,-27.4,-21.8]) { spill('end',13,x,36,2); spill('cap',7,x,35.8,2.2); spill('glass',4,x,36.8,1.4); spill('match',4,x,36,1.8); }
  spill('glass',12,38,35.6,2.6); spill('scrap',15,38,35.4,3); spill('ticket',6,38,35.4,3); spill('end',12,10,16.8,1.6);
  for (const { x,z,r } of crowns) spill('twig',10,x+0.6,z,2.4+5*r,1);
  // The water has carried the leaves to the kerb.
  for (const { line:[from,,to],long } of gutters()) for (let i=0;i<9*long;i++) { const t = pick(), full = 0.5+0.5*Math.sin(t*long*0.9)*Math.sin(t*long*0.37+2); if (pick()>0.25+full) continue; const flat = from[1]===to[1], off = (pick()-0.62)*0.3*(flat ? Math.sign(to[0]-from[0]) : -Math.sign(to[1]-from[1])); all.push({ kind:'leaf',x:from[0]+(to[0]-from[0])*t+(flat ? 0 : off),z:from[1]+(to[1]-from[1])*t+(flat ? off : 0),turn:6.283*pick(),size:0.8+0.6*pick() }); }
  return all;
}

export function litter(scene,places) {
  const pick = seeded(7), any = list => list[Math.floor(pick()*list.length)], c = new THREE.Color(), all = new THREE.Group(); all.name = 'litter';
  const material = new THREE.MeshStandardMaterial({ vertexColors:true,roughness:0.85,side:THREE.DoubleSide });
  material.onBeforeCompile = shader => { shader.vertexShader = 'attribute vec3 seat;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    transformed = mix(seat,transformed,smoothstep(${GONE.toFixed(1)},${SHRINKS.toFixed(1)},distance((modelMatrix*vec4(seat,1.0)).xyz,cameraPosition)));`); };
  snowy(material,0.35);
  for (const some of squares(dropped(places),p=>[p.x,p.z],SIDE)) {
    const mid = new THREE.Vector3((Math.floor(some[0].x/SIDE)+0.5)*SIDE,0,(Math.floor(some[0].z/SIDE)+0.5)*SIDE), pos = [], tone = [], seat = [];
    for (const { kind,x,z,turn,size } of some) {
      const k = size*Math.cos(turn), n = size*Math.sin(turn), a = x-mid.x, b = z-mid.z;
      for (const [colour,...corners] of KINDS[kind](any)) { c.set(colour); for (const [u,y,w] of corners) { pos.push(a+k*u+n*w,0.004+size*y,b-n*u+k*w); tone.push(c.r,c.g,c.b); seat.push(a,0,b); } }
    }
    const g = new THREE.BufferGeometry(); for (const [name,list] of [['position',pos],['color',tone],['seat',seat]]) g.setAttribute(name,new THREE.Float32BufferAttribute(list,3)); g.computeVertexNormals();
    // Beyond that every piece in the square has shrunk to nothing.
    const mesh = new THREE.Mesh(g,material), near = new THREE.LOD(); mesh.receiveShadow = true; mesh.name = 'litter'; near.position.copy(mid); near.addLevel(mesh,0); near.addLevel(new THREE.Object3D(),GONE+SIDE*Math.SQRT1_2); all.add(near);
  }
  scene.add(all); return all;
}
