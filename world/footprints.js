// Draws the traces of mud (tracks.js): dark wet ones pressed into the yard, brown ones on asphalt and slabs, and a stain on the stairs, which have a light of their own.
import * as THREE from 'three';
import { roomAt } from './stair-plan.js';
import { createTracks, earlier } from './tracks.js';

const WIDTH = 0.12, LONG = 0.3, YARD = 700, STAIRS = 160;
// The sole of a rubber boot, seen from above: how deep it pressed, in white. The toes point up.
export function drawSole(c,w,h) {
  const oval = (x,y,rx,ry)=>{ c.beginPath(); c.ellipse(x*w,y*h,rx*w,ry*h,0,0,2*Math.PI); c.fill(); };
  c.fillStyle = '#000'; c.fillRect(0,0,w,h); c.filter = `blur(${w/26}px)`; c.fillStyle = '#b4b4b4'; oval(0.5,0.29,0.4,0.255); oval(0.53,0.52,0.24,0.18); oval(0.51,0.8,0.3,0.165);
  // The lugs press deeper than what is between them.
  c.filter = `blur(${w/64}px)`; c.fillStyle = '#fff'; for (const [from,to,half,mid] of [[0.09,0.5,0.33,0.29],[0.68,0.93,0.24,0.8]]) for (let y=from;y<to;y+=0.058) { const wide = half*Math.sqrt(Math.max(0,1-((y-mid)/0.24)**2)); c.fillRect((0.5-wide)*w,y*h,2*wide*w,0.027*h); }
  c.filter = 'none';
}

export function createFootprints(scene,muddy) {
  const paper = document.createElement('canvas'); paper.width = 128; paper.height = 256; drawSole(paper.getContext('2d'),128,256);
  const sole = new THREE.CanvasTexture(paper); sole.anisotropy = 8;
  const flat = { transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3 }, group = new THREE.Group(); group.name = 'footprints'; group.visible = false; scene.add(group);
  // `print`: how strong it is, which foot, whether it is in the mud, and a number of its own that wears it unevenly.
  const share = (material,paint) => { material.onBeforeCompile = shader => {
    shader.uniforms.sole = { value:sole };
    shader.vertexShader = shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 print; varying vec4 vPrint; varying vec3 vSole;').replace('#include <project_vertex>','#include <project_vertex>\nvPrint = print; vSole = vec3(print.y>0.0 ? uv.x : 1.0-uv.x,uv.y,-mvPosition.z);');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D sole; varying vec4 vPrint; varying vec3 vSole;').replace('#include <color_fragment>',`#include <color_fragment>
      float deep = texture2D(sole,vSole.xy).r, worn = 0.5+0.5*sin(vSole.x*9.0+vPrint.w*40.0)*sin(vSole.y*13.0+vPrint.w*70.0);
      // On hard ground only the lugs leave something, and less and less of it.
      float seen = mix((0.35*smoothstep(0.2,0.6,deep)+0.65*smoothstep(0.7,0.95,deep))*sqrt(vPrint.x)*(0.6+0.4*worn),smoothstep(0.12,0.6,deep)*(0.75+0.25*worn),vPrint.z)*(1.0-smoothstep(16.0,30.0,vSole.z));
      ${paint}`);
  }; return material; };
  const yard = share(new THREE.MeshStandardMaterial({ ...flat,color:'#ffffff',roughness:0.5,envMapIntensity:1.4 }),'diffuseColor = vec4(mix(vec3(0.045,0.032,0.021),vec3(0.014,0.011,0.008),vPrint.z),seen*mix(0.95,0.9,vPrint.z)); if (seen<0.01) discard;');
  // Water stands in a print in the mud and catches the light of the lamps.
  const own = yard.onBeforeCompile; yard.onBeforeCompile = shader => { own(shader); shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor = mix(0.7,mix(0.4,0.07,deep),vPrint.z);'); };
  const stain = share(new THREE.MeshBasicMaterial({ ...flat,fog:false,toneMapped:false,blending:THREE.MultiplyBlending,premultipliedAlpha:true }),'diffuseColor = vec4(mix(vec3(1.0),vec3(0.13,0.095,0.062),seen),1.0);');
  const plane = () => new THREE.PlaneGeometry(WIDTH,LONG).rotateX(-Math.PI/2);
  // First those of others, which stay, and then a ring in which the newest takes the place of the oldest.
  const sheet = (material,room) => {
    const geometry = plane(), print = new THREE.InstancedBufferAttribute(new Float32Array(4*room),4), mesh = new THREE.InstancedMesh(geometry,material,room); geometry.setAttribute('print',print); mesh.frustumCulled = false; mesh.count = 0; mesh.receiveShadow = material===yard; mesh.renderOrder = 1; group.add(mesh);
    let laid = 0, next = 0; const at = new THREE.Matrix4(), turn = new THREE.Matrix4();
    return { mesh,settle() { laid = next = mesh.count; },clear() { mesh.count = next = laid; },put(p) {
      if (next>=room) next = laid; const i = next++; mesh.setMatrixAt(i,at.makeTranslation(p.x,p.y+0.012,p.z).multiply(turn.makeRotationY(p.heading-0.12*p.side))); print.setXYZW(i,p.strength,p.side,p.soft ? 1 : 0,(i*0.618)%1);
      mesh.count = Math.max(mesh.count,next); mesh.instanceMatrix.needsUpdate = print.needsUpdate = true;
    } };
  };
  const before = []; earlier(muddy,p=>before.push(p)); const inside = before.filter(p=>p.stairs).length, sheets = { yard:sheet(yard,before.length-inside+YARD),stairs:sheet(stain,inside+STAIRS) }, put = p => (p.stairs ? sheets.stairs : sheets.yard).put(p);
  before.forEach(put); for (const s of Object.values(sheets)) s.settle();
  const tracks = createTracks(muddy,put), feet = new Map();
  return { group,sheets,
    // A new chapter: only what others left is there.
    clear() { tracks.wipe(); feet.clear(); for (const s of Object.values(sheets)) s.clear(); },
    // `walkers` are those whose legs move in this frame: { id, root, motion, home }. Whoever is at home has taken their shoes off.
    step(walkers) {
      for (const { id,root:{ position:p,rotation },motion:{ phase,speed },home } of walkers) {
        const foot = Math.floor(phase*2), last = feet.get(id); feet.set(id,foot); if (home) { tracks.wipe(id); continue; }
        if (last===undefined || foot===last || !(speed>0.3) || roomAt(p)) continue;
        tracks.step(id,{ x:p.x,z:p.z,heading:rotation.y,height:p.y,speed },foot%2 ? 1 : -1);
      }
    } };
}
