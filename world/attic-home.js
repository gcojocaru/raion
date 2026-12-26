// What of the goods of the lady with the books stands in flat 79: the telephone on the floor of the hall (../telephone.js), the coffee set on the kitchen table (../coffee.js), and over the tub everything for developing pictures (../darkroom.js).
import * as THREE from 'three';
import { DRAW, FINE_ATTIC, PLAIN, alone } from './attic.js';
import { TRAYS, HANGS } from '../darkroom.js';
import { COFFEE_AT, DARK, PHONE_AT, SAUCERS, place } from './flat-plan.js';
import { HOME } from './stair-plan.js';

const PI = Math.PI, COFFEE = '#2a1408', PRINT = [0.18,0.12], CELL = [256,171], ON = 0.632, smooth = t => t*t*(3-2*t);
// How a picture comes up in the tray. The same is worked out in ../darkroom.js for the one that is kept.
const GROWS = `vec2 u = vFace+(0.004*bathed)*vec2(sin(sway*2.1+vFace.y*13.0),cos(sway*1.7+vFace.x*11.0)); float ink = 1.0-texture2D(shot,u).r, t = clamp(grown*(0.5+0.8*ink)-0.12,0.0,1.0), over = max(0.0,grown-1.3), v = pow(max(1e-4,1.0-ink*t*t*(3.0-2.0*t)),1.0+3.5*over)*(1.0-0.92*min(1.0,over/0.8));
  vec2 rim = min(vFace,1.0-vFace)*vec2(1.5,1.0); v = mix(1.0-0.92*min(1.0,over/0.8),v,smoothstep(0.03,0.034,min(rim.x,rim.y))); paint = vec3(1.0,0.985,0.95)*(0.03+0.9*v*v); rough = mix(0.5,0.12,bathed);`;

// `make` makes a material of the flat, `materials` are those of the flat and of the goods.
export function atticAtHome(make,materials,shapes,Stock) {
  const root = new THREE.Group(), more = { ...shapes,...FINE_ATTIC }, stand = ([x,y,z],turn) => { const g = new THREE.Group(); g.position.set(x,HOME.height+y,z); g.rotation.y = turn; g.visible = false; root.add(g); return g; }, part = (to,draw) => { const s = new Stock(materials,more), g = new THREE.Group(); draw(s); s.build(g); to.add(g); return g; };

  // The telephone and its receiver, which goes to the ear of whoever kneels before it.
  const [px,pz] = place(PHONE_AT.a,PHONE_AT.b), tel = stand([px,0.002,pz],-PI/2+0.16), body = alone('phone',Stock,materials,more), receiver = alone('handset',Stock,materials,more); tel.add(body,receiver);
  const phone = { root:tel,lift(k) { const e = smooth(k); receiver.position.set(0.3*e,0.128+0.72*e,-0.043+0.5*e); receiver.rotation.set(0.5*e,-0.7*e,1.35*e); },shake(on) { const t = performance.now()/1000; body.rotation.z = on*0.012*Math.sin(t*88); if (on) receiver.position.y = 0.128+0.0014*Math.abs(Math.sin(t*88)); } }; phone.lift(0);

  // The set: the pot stands with its spout to the cups, and every cup by itself, because one is taken up at a time.
  const set = stand([COFFEE_AT.x,COFFEE_AT.y,COFFEE_AT.z],COFFEE_AT.turn), pot = alone('pot',Stock,materials,more), REST = [0.03,0,-0.17]; set.add(pot); pot.rotation.order = 'YXZ'; part(set,s=>SAUCERS.forEach(([x,z],i)=>DRAW.saucer(s,[x,0,z],[0,i*0.7,0])));
  const cups = SAUCERS.slice(0,5).map(([x,z],i)=>{ const g = new THREE.Group(), cup = alone('cup',Stock,materials,more); cup.rotation.y = 0.5-0.4*i; g.add(cup); g.position.set(x,0.0052,z); set.add(g); return g; }), dark = make({ rough:0.12,color:COFFEE }), pool = new THREE.Mesh(new THREE.CircleGeometry(1,24).rotateX(-PI/2),dark), stream = new THREE.Mesh(new THREE.CylinderGeometry(0.0022,0.0016,1,8).translate(0,-0.5,0),dark); pool.visible = stream.visible = false; set.add(stream);
  const coffee = { root:set,show(nth,{ filled = 0,pours = 0,lifts = 0 }) {
    const [x,z] = SAUCERS[nth], cup = cups[nth], e = smooth(Math.min(1,pours*1.4)), up = smooth(Math.min(1,lifts*1.15)); if (pool.parent!==cup) cup.add(pool); pool.visible = filled>0.02; const y = 0.012+0.036*filled, r = 0.0185+0.0165*Math.min(1,filled*1.15); pool.position.y = y; pool.scale.set(r,1,r);
    pot.position.set(REST[0]+(x+0.182-REST[0])*e,0.105*e+0.12*Math.sin(PI*e),REST[2]+(z-REST[2])*e); pot.rotation.set(0,PI,-0.6*smooth(Math.max(0,(e-0.6)/0.4))); stream.visible = e>0.97; if (stream.visible) { stream.position.set(x,0.172,z); stream.scale.y = 0.172-0.0052-y; }
    cups.forEach((c,i)=>{ const [a,b] = SAUCERS[i], k = i===nth ? up : 0; c.position.set(a-0.05*k,0.0052+0.36*k,b+0.37*k); c.rotation.x = -0.75*k; });
  } }; coffee.show(0,{});

  // The board over the tub. Towards +z is whoever stands before it.
  const [dx,dz] = place(DARK.a,DARK.b), bath = stand([dx,0,dz],PI), box = part(bath,s=>{
    s.box('polish',[-0.12,0.606,-0.01],[1.2,0.022,0.5],'#8a6a48'); for (const [x,tone] of TRAYS.map((x,i)=>[x,['#d8cfb4','#c9d2d0','#d7b9a4'][i]])) { s.box('paint',[x,0.6195,0],[0.3,0.005,0.24],tone); for (const e of [-1,1]) { s.box('paint',[x+e*0.1475,0.634,0],[0.005,0.034,0.24],tone); s.box('paint',[x,0.634,e*0.1175],[0.3,0.034,0.005],tone); } }
    // The lantern: a tin box with a red pane. Beside it two bottles, and wooden tongs on the edge of the last tray.
    s.box('paint',[0.42,0.7,-0.17],[0.11,0.165,0.1],'#26282a'); s.box('paint',[0.42,0.79,-0.17],[0.07,0.02,0.06],'#1b1c1e'); s.bar('paint',[0.42,0.62,-0.22],[0.5,0.02,-0.3],0.007,'#1b1c1e'); for (const [x,z,h] of [[-0.68,-0.18,0.17],[-0.6,-0.2,0.15]]) { s.add('tube','porcelain',[x,0.617+h/2,z],[0.062,h,0.062],'#3a1a0a',[0,0,0],PLAIN); s.add('tube','porcelain',[x,0.617+h+0.02,z],[0.024,0.045,0.024],'#3a1a0a',[0,0,0],PLAIN); s.add('tube','paint',[x,0.617+h+0.047,z],[0.029,0.016,0.029],'#d9d2bd'); s.box('linen',[x,0.617+h*0.45,z+0.0315],[0.034,0.05,0.001],'#d9cfae'); }
    for (const e of [-1,1]) s.bar('polish',[0.33,0.655+0.004*e,0.12],[0.2,0.652+0.008*e,-0.02],0.008,'#b08a5a');
    // The string from wall to wall, and its pegs.
    const at = x => 1.6-0.05*(1-(x/0.79)**2); for (let i=0;i<8;i++) { const x = -0.79+0.1975*i; s.bar('linen',[x,at(x),-0.2],[x+0.1975,at(x+0.1975),-0.2],0.0035,'#cfc6ac'); } for (const x of [-0.79,0.79]) s.add('ball','paint',[x,1.6,-0.2],[0.014,0.014,0.014],'#6b625a'); for (let i=0;i<HANGS;i++) s.box('polish',[pegAt(i),at(pegAt(i))-0.008,-0.196],[0.011,0.05,0.012],'#b9905c',[0,0,0.12*Math.sin(i*2.7)]);
  }); box.name = 'darkroom';
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.074,0.1),make({ rough:0.15,color:'#3a0806',age:'glow = vec3(0.75,0.02,0.006)*safe*(0.45+0.5*(1.0-1.5*length(vFace-0.5)));' })); pane.position.set(0.42,0.695,-0.119); bath.add(pane);
  const wet = make({ rough:0.06,color:'#1c1f1e',transparent:true,depthWrite:false,age:'diffuseColor.a = 0.34;' }); for (const x of TRAYS) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.29,0.23).rotateX(-PI/2),wet); w.position.set(x,ON-0.004,0); bath.add(w); }

  // The one that is being developed, on a sheet of its own.
  const canvas = document.createElement('canvas'); canvas.width = 600; canvas.height = 400; const shot = new THREE.CanvasTexture(canvas), grows = { shot:{ value:shot },grown:{ value:0 },sway:{ value:0 },bathed:{ value:0 } }; shot.colorSpace = THREE.NoColorSpace;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(...PRINT),make({ rough:0.3,declare:'uniform sampler2D shot; uniform float grown, sway, bathed;',uniforms:grows,age:GROWS,side:THREE.DoubleSide })); sheet.visible = false; bath.add(sheet);
  // Those on the string share one picture with a cell for each.
  const strip = document.createElement('canvas'); strip.width = CELL[0]*4; strip.height = CELL[1]*2; const dried = new THREE.CanvasTexture(strip); dried.anisotropy = 8; const paper = make({ rough:0.4,declare:'uniform sampler2D dried;',uniforms:{ dried:{ value:dried } },age:'paint = pow(texture2D(dried,vFace).rgb,vec3(2.2))*0.95;',side:THREE.DoubleSide });
  const prints = Array.from({ length:HANGS },(_,i)=>{ const g = new THREE.PlaneGeometry(...PRINT).translate(0,-PRINT[1]/2,0), uv = g.attributes.uv, c = i%4, r = Math.floor(i/4); for (let k=0;k<uv.count;k++) uv.setXY(k,(c+uv.getX(k))/4,1-(r+1-uv.getY(k))/2); const m = new THREE.Mesh(g,paper); m.position.set(pegAt(i),1.6-0.05*(1-(pegAt(i)/0.79)**2)-0.018,-0.192); m.visible = false; bath.add(m); return m; });
  const SLOTS = [[-0.4,0.86,0.5],...TRAYS.map(x=>[x,ON,0]),null]; let hung = 0, time = 0;
  return { root,phone,coffee,dark:{
    root:bath,get lit() { return make.safe.value; },red(on) { make.safe.wanted = on ? 1 : 0; },
    load(image) { const draw = () => { canvas.getContext('2d').drawImage(image,0,0,600,400); shot.needsUpdate = true; }; if (image.complete && image.naturalWidth) draw(); else image.onload = draw; },
    // The sheet on its way from one place to the next: his hand, the three trays, the string.
    show(from,k = 0,grown = 0) {
      if (!(sheet.visible = from!==null)) return; const a = SLOTS[from], last = from===3, b = SLOTS[from+1] ?? [pegAt(Math.min(hung,HANGS-1)),1.5,-0.19], e = smooth(k); sheet.position.set(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e+(from ? (last ? 0.05 : 0.13)*Math.sin(PI*e) : 0),a[2]+(b[2]-a[2])*e); sheet.rotation.set(-PI/2*(last ? 1-e : 1)+(from===0 ? 0.35*(1-e) : 0.25*Math.sin(PI*e)*(last ? 0 : 1)),0,last ? 0 : 0.05*Math.sin(time*0.9)); grows.grown.value = grown; grows.bathed.value = from===0 ? 0 : 1;
    },
    hang(list) { hung = list.length; const c = strip.getContext('2d'); list.forEach(({ src },i)=>{ const image = new Image(), x = i%4*CELL[0], y = Math.floor(i/4)*CELL[1]; image.onload = () => { c.fillStyle = '#f2eee2'; c.fillRect(x,y,...CELL); c.drawImage(image,x+8,y+8,CELL[0]-16,CELL[1]-16); dried.needsUpdate = true; }; image.src = src; }); prints.forEach((p,i)=>{ p.visible = i<list.length; }); },
    step(delta) { time += delta; grows.sway.value = time; prints.forEach((p,i)=>{ p.rotation.set(0.05*Math.sin(time*0.8+i),0.1*Math.sin(time*0.5+1.7*i),0.03*Math.sin(i*2.7)); }); }
  } };
}
const pegAt = i => -0.645+0.215*i;
