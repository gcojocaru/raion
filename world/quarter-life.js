// What people have brought to the other quarter (quarter.js) and left there: the telephone, the barrel of kvass, tables for ping-pong, swans made of tyres, a vegetable patch, cellars, what waits beside the bins, and what is written on the walls.
// `kit` is as in district.js, and everything stands at `x`, `z` with its front where `turn` points. Whatever blocks the way goes into `solids`.
import * as THREE from 'three';
import { board, font } from './board.js';
import { makeTex } from './world-kit.js';
import { seeded } from './geom.js';

const around = (solids,x,z,turn,list) => { const c = Math.cos(turn), n = Math.sin(turn); for (const s of list) solids.push({ turn,...s,x:x+c*s.x+n*s.z,z:z-n*s.x+c*s.z }); };

// Letters by hand on whatever is there, without a board under them: [x, y, z] of their middle, how large, and `lines` of [text, colour, height as a share of the whole, how slanted, from the left as a share]. Paint runs where there was too much of it.
export function scrawl({ scene,stock },[x,y,z],[w,h],lines,{ turn = 0,seed = 1,chalk = false } = {}) {
  const map = makeTex(Math.round(w*150),Math.round(h*150),(c,W,H)=>{
    const pick = seeded(seed); c.clearRect(0,0,W,H); c.textBaseline = 'middle'; c.lineJoin = c.lineCap = 'round';
    lines.forEach(([text,ink,tall,slant = 0,from = 0.04],i)=>{
      const size = H*tall, top = H*(i+0.5)/lines.length; c.fillStyle = c.strokeStyle = ink; c.save(); c.translate(W*from,top); c.rotate(slant); c.font = font(size,400); c.lineWidth = size*(chalk ? 0.07 : 0.1);
      const fit = Math.min(1,W*(0.96-from)/(c.measureText(text).width*1.08)); c.scale(fit,1); let at = 0;
      for (const letter of text) { const wide = c.measureText(letter).width; c.save(); c.translate(at+wide/2,size*0.1*(pick()-0.5)); c.rotate(0.16*(pick()-0.5)); c.textAlign = 'center'; c.strokeText(letter,0,0); if (!chalk) { c.fillText(letter,0,0); if (pick()<0.35 && letter!==' ') { c.lineWidth = size*0.035; c.beginPath(); c.moveTo(0,size*0.25); c.lineTo(0,size*(0.45+0.35*pick())); c.stroke(); } } c.restore(); at += wide*1.08; }
      c.restore();
    });
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({ map,transparent:true,opacity:chalk ? 0.75 : 0.85,roughness:0.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4 }));
  mesh.name = 'scrawl'; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.matrix.makeRotationY(turn).setPosition(x,y,z).premultiply(stock.base); scene.add(mesh);
}

// What street a house belongs to, and its number, on enamel.
export function plate(kit,[x,y,z],turn,street,number) {
  for (const [dx,w,text] of [[0,1.15,street],[0.82,0.4,String(number)]]) board(kit,[x+Math.cos(turn)*dx,y,z-Math.sin(turn)*dx],[w,0.32],(c,W,H)=>{ c.fillStyle = '#e4dfd0'; c.fillRect(0,0,W,H); c.fillStyle = '#23466b'; c.fillRect(H*0.05,H*0.05,W-H*0.1,H*0.9); c.fillStyle = '#e4dfd0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(H*(text.length>3 ? 0.4 : 0.66)); c.fillText(text,W/2,H*0.54,W*0.86); },{ turn,rough:0.35 });
}

// A telephone for two kopecks, which nobody has any more. Half of its glass is gone, and so is the receiver.
export function phone(kit,x,z,turn) {
  const { stock,solids } = kit, R = '#8f3a2c'; stock.at(x,z,turn); stock.box('concrete',[0,0.06,0],[1.05,0.12,1.05],'#8f897d');
  for (const a of [-0.45,0.45]) for (const b of [-0.45,0.45]) stock.box('oldpaint',[a,1.18,b],[0.07,2.2,0.07],R); stock.box('oldpaint',[0,2.36,0],[1.06,0.2,1.06],R); stock.box('metal',[0,2.48,0],[1.1,0.04,1.1],'#5a564d');
  for (const y of [0.2,0.95,1.7]) { for (const s of [-0.45,0.45]) stock.box('oldpaint',[s,y,0],[0.05,0.05,0.86],R); stock.box('oldpaint',[0,y,-0.45],[0.86,0.05,0.05],R); }
  stock.box('sheet',[0,0.57,-0.45],[0.84,0.7,0.02],'#7b3a2e'); stock.box('sheet',[-0.45,0.57,0],[0.02,0.7,0.84],'#7b3a2e'); stock.box('pane',[0,1.33,-0.45],[0.84,0.7,0.012],'#ffffff',undefined,[0.4,0,0.84,0.7]);
  // The set, and the wire that hangs down from it.
  stock.box('metal',[0,1.4,-0.33],[0.3,0.44,0.16],'#5f666a'); stock.add('tube','metal',[0,1.45,-0.24],[0.15,0.02,0.15],'#a9a79f',[Math.PI/2,0,0]); stock.box('metal',[0,1.57,-0.24],[0.07,0.02,0.02],'#1c1b1a');
  let from = [-0.15,1.3,-0.3]; for (const to of [[-0.2,1.1,-0.27],[-0.18,0.92,-0.24],[-0.21,0.8,-0.25]]) { stock.bar('tar',from,to,0.014,'#151413'); from = to; }
  board(kit,[0,2.36,0.535],[0.94,0.16],(c,w,h)=>{ c.fillStyle = '#e0dac8'; c.fillRect(0,0,w,h); c.fillStyle = '#7b2a1e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(h*0.66); c.fillText('TELEFON · ТЕЛЕФОН',w/2,h*0.54,w*0.92); });
  solids.push({ x,z,w:1.05,d:1.05,turn,tall:true });
}

// The yellow barrel on wheels from which kvass is sold in summer. In November it only stands there, with its tap locked.
export function kvass(kit,x,z,turn) {
  const { stock,solids } = kit, Y = '#c39a35'; stock.at(x,z,turn); stock.bar('oldpaint',[-1.35,1.25,0],[1.35,1.25,0],1.36,Y,'tube');
  for (const s of [-1,1]) { stock.add('ball','oldpaint',[1.35*s,1.25,0],[0.4,1.35,1.35],Y); for (const a of [0.65]) stock.bar('metal',[a*s-0.02,1.25,0],[a*s+0.02,1.25,0],1.39,'#8c7a48','tube'); }
  stock.add('tube','metal',[0,1.97,0],[0.55,0.14,0.55],'#8c8a84'); stock.box('metal',[0,0.52,0],[2.9,0.1,0.5],'#4b4841'); for (const s of [-0.72,0.72]) stock.add('tube','rubber',[0.35,0.36,s],[0.72,0.2,0.72],'#1b1a19',[Math.PI/2,0,0]); for (const s of [-0.83,0.83]) stock.add('tube','metal',[0.35,0.36,s],[0.36,0.02,0.36],'#7d7a70',[Math.PI/2,0,0]);
  stock.bar('metal',[-1.4,0.52,0.2],[-2.35,0.42,0],0.07,'#4b4841'); stock.bar('metal',[-1.4,0.52,-0.2],[-2.35,0.42,0],0.07,'#4b4841'); stock.bar('metal',[-2.2,0,0],[-2.2,0.44,0],0.06,'#4b4841'); for (const s of [-0.2,0.2]) stock.bar('metal',[1.25,0,s],[1.25,0.55,s],0.05,'#4b4841');
  // The counter behind which the woman with the mugs sat.
  stock.box('metal',[1.72,0.95,0],[0.4,0.04,0.7],'#8c8a84'); stock.box('metal',[1.62,1.06,0],[0.12,0.16,0.12],'#6a5d3c');
  for (const s of [0,Math.PI]) board({ ...kit,stock:{ base:new THREE.Matrix4().multiplyMatrices(stock.base,new THREE.Matrix4().makeRotationY(s)) } },[0,1.3,0],[1.15,0.42],(c,w,h)=>{ c.fillStyle = '#c39a35'; c.fillRect(0,0,w,h); c.fillStyle = '#7b2119'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(h*0.86); c.fillText(s ? 'КВАС' : 'CVAS',w/2,h*0.54,w*0.96); },
    { shape:()=>{ const g = new THREE.PlaneGeometry(1.15,0.44,1,10), p = g.attributes.position; for (let i=0;i<p.count;i++) { const a = p.getY(i)/0.69; p.setY(i,0.69*Math.sin(a)); p.setZ(i,0.69*Math.cos(a)); } g.computeVertexNormals(); return g; } });
  around(solids,x,z,turn,[{ x:0,z:0,w:3.6,d:1.5 },{ x:-2,z:0,w:0.8,d:0.4 }]);
}

// A table for ping-pong cast in concrete, with a net that nobody can take home.
export function pingpong({ stock,solids },x,z,turn) {
  stock.at(x,z,turn); stock.box('concrete',[0,0.74,0],[2.74,0.09,1.52],'#8f9a8c'); for (const s of [-0.85,0.85]) stock.box('concrete',[s,0.35,0],[0.22,0.7,1.1],'#8a857a');
  for (const s of [-0.74,0.74]) stock.box('paint',[0,0.787,s],[2.7,0.003,0.03],'#cfcabb'); stock.box('paint',[0,0.787,0],[2.7,0.003,0.02],'#cfcabb'); stock.box('sheet',[0,0.86,0],[0.03,0.15,1.6],'#5f6e74');
  solids.push({ x,z,w:2.8,d:1.6,turn });
}

// A swan cut from a tyre, white once, and around it what is left of the marigolds.
export function swan({ stock,solids },x,z,turn,seed) {
  const pick = seeded(seed), W = '#d8d4c8'; stock.at(x,z,turn); stock.add('ball','roof',[0,0.1,0],[0.95,0.3,0.95],'#33271c'); stock.add('ring','rubber',[0,0.2,0],[0.98,0.98,1.1],W,[Math.PI/2,0,0]);
  for (const s of [-1,1]) for (let k=0;k<4;k++) stock.box('rubber',[s*(0.36+0.02*k),0.36+0.035*k,0.02+0.13*k],[0.05,0.2,0.3-0.03*k],W,[-0.5-0.12*k,0,-s*0.35]);
  const neck = [[0,0.26,-0.42],[0,0.5,-0.58],[0,0.74,-0.56],[0,0.93,-0.44],[0,1.02,-0.46]]; for (let k=1;k<neck.length;k++) stock.bar('rubber',neck[k-1],neck[k],0.12-0.012*k,W,'tube');
  stock.add('ball','rubber',[0,1.04,-0.5],[0.12,0.12,0.19],W); stock.add('cone','paint',[0,1.02,-0.63],[0.07,0.14,0.05],'#a8452c',[-Math.PI/2-0.2,0,0]); for (const s of [-1,1]) stock.add('ball','tar',[s*0.052,1.065,-0.53],[0.018,0.018,0.018],'#0b0a09');
  for (let k=0;k<16;k++) { const a = 6.283*pick(), r = 0.3*Math.sqrt(pick()), h = 0.12+0.2*pick(), p = [r*Math.cos(a),0.2,r*Math.sin(a)], top = [p[0]+0.1*(pick()-0.5),0.2+h,p[2]+0.1*(pick()-0.5)]; stock.bar('wood',p,top,0.012,'#5a4a2c'); if (pick()<0.7) stock.add('ball','roof',top,[0.05,0.035,0.05],['#8a5a22','#6b4a26','#a06a28'][k%3]); }
  solids.push({ x,z,r:0.52 });
}

// Cabbages and what is left of the tomatoes under somebody's window, `w` along the wall and `d` deep, behind whatever could be found for a fence.
export function patch({ stock,solids },x,z,w,d) {
  const pick = seeded(1994), tones = ['#4d6a6b','#6b5a42','#7a6a50','#5d6b52','#8a7a5c']; stock.at(x,z); stock.box('roof',[0,0.03,0],[w,0.1,d],'#33271c');
  const edge = (ax,az,bx,bz) => { const long = Math.hypot(bx-ax,bz-az), n = Math.round(long/0.17), turn = Math.abs(bz-az)>Math.abs(bx-ax) ? Math.PI/2 : 0; for (let i=0;i<=n;i++) if (pick()<0.93) { const h = 0.62+0.2*pick(); stock.box('wood',[ax+(bx-ax)*i/n,h/2,az+(bz-az)*i/n],[0.09,h,0.02],tones[Math.floor(5*pick()**1.5)],[0.08*(pick()-0.5),turn,0.1*(pick()-0.5)]); } for (const y of [0.2,0.5]) stock.bar('wood',[ax,y,az],[bx,y,bz],0.035,'#5b4a34'); };
  edge(-w/2,d/2,w/2,d/2); edge(-w/2,-d/2,-w/2,d/2); edge(w/2,-d/2,w/2,d/2);
  for (let r=0;r<3;r++) { const at = -d/2+0.7+r*(d-1.4)/2; stock.add('ball','roof',[0,0.06,at],[w-0.5,0.2,0.5],'#3b2d20');
    for (let k=0.5;k<w-0.4;k+=0.62) { const px = k-w/2; if (r===0) { stock.bar('wood',[px,0,at],[px+0.06*(pick()-0.5),1.25+0.2*pick(),at],0.025,'#8a7a5c'); for (let i=0;i<5;i++) stock.bar('wood',[px,0.2+0.18*i,at],[px+0.24*(pick()-0.5),0.12+0.2*i,at+0.2*(pick()-0.5)],0.012,'#4a3a22'); continue; }
      // Some have been cut already, and a stump is left.
      if (pick()<0.3) { stock.bar('wood',[px,0.1,at],[px,0.22,at],0.05,'#7f8a5a'); continue; } const s = 0.2+0.08*pick(); stock.add('ball','roof',[px,0.2,at],[s,s*0.9,s],'#7f9468');
      for (let i=0;i<6;i++) { const a = i*1.047+pick(); stock.add('ball','roof',[px+0.13*Math.cos(a),0.17,at+0.13*Math.sin(a)],[0.24,0.03,0.17],['#5f7a56','#6d8560','#587050'][i%3],[0,-a,0.55]); } } }
  solids.push({ x,z:z+d/2,w,d:0.12,turn:0 },{ x:x-w/2,z,w:0.12,d,turn:0 },{ x:x+w/2,z,w:0.12,d,turn:0 });
}

// The way down to somebody's cellar: a hump of earth, and in its front an iron door with a lock. Under it are the jars.
export function cellar({ stock,solids },x,z,turn,tone) {
  const pick = seeded(Math.round(97*x+z+9000)); stock.at(x,z,turn);
  // Earth in lumps, with the dry grass that has grown over it.
  const lumps = [[0,0,-0.9,2.7,2.5,2.9]]; for (let k=0;k<11;k++) { const a = -0.35+3.84*k/10, r = 0.95+0.25*pick(); lumps.push([r*1.05*Math.cos(a),0,-0.9-r*1.15*Math.sin(a),1.1+0.6*pick(),0.7+0.8*pick(),1.1+0.6*pick()]); }
  for (const [a,b,c,w,h,d] of lumps) stock.add('ball','roof',[a,b,c],[w,h,d],['#585038','#4f4733','#5f5639'][Math.floor(3*pick())],[0,3*pick(),0]);
  for (let k=0;k<170;k++) { const [a,,c,w,h,d] = lumps[k%3 ? 0 : 1+Math.floor(11*pick())], v = 6.283*pick(), r = 0.96*Math.sqrt(pick()), p = [a+w/2*r*Math.cos(v),h/2*Math.sqrt(1-r*r),c+d/2*r*Math.sin(v)]; if (p[2]>-0.1) continue; stock.bar('wood',p,[p[0]+0.16*(pick()-0.5),p[1]+0.1+0.16*pick(),p[2]+0.16*(pick()-0.5)],0.012,['#7d7348','#6a653c','#8a7a4c'][k%3]); }
  for (const s of [-0.72,0.72]) stock.box('plaster',[s,0.65,0.45],[0.2,1.3,1.1],'#9d978a'); stock.box('concrete',[0,1.38,0.4],[1.8,0.14,1.3],'#8d887c');
  stock.box('plaster',[0,0.65,0.1],[1.3,1.3,0.1],'#77716a'); stock.box('sheet',[0,0.62,0.78],[1.2,1.2,0.05],tone,[-0.12,0,0]); stock.box('metal',[0.35,0.7,0.82],[0.3,0.05,0.02],'#3a3733'); stock.box('metal',[0.42,0.62,0.84],[0.08,0.09,0.04],'#6a5d3c');
  stock.bar('sheet',[0,0.8,-1.2],[0,1.65,-1.2],0.14,'#77746c','tube'); stock.add('cone','sheet',[0,1.7,-1.2],[0.3,0.12,0.3],'#77746c');
  around(solids,x,z,turn,[{ x:0,z:-0.5,w:2,d:2.9 }]);
}

// The bins behind their wall, and what did not fit in or was too good for them.
export function dump({ stock,solids },x,z,turn) {
  const pick = seeded(7); stock.at(x,z,turn); stock.box('concrete',[0,0.03,0.2],[6.4,0.06,3],'#85807a'); stock.box('plaster',[0,0.7,-1.2],[6.4,1.4,0.18],'#9d978a'); for (const s of [-3.15,3.15]) stock.box('plaster',[s,0.7,-0.2],[0.18,1.4,2],'#9d978a');
  for (const [a,t,tone] of [[-2,0.05,'#3f5a4c'],[-0.1,-0.09,'#4a5b68']]) { stock.box('oldpaint',[a,0.66,-0.3],[1.5,1,1.05],tone,[0,t,0]); for (const s of [-0.55,0.55]) stock.add('tube','rubber',[a+s,0.12,0.1],[0.2,0.07,0.2],'#1b1a19',[Math.PI/2,0,0]);
    for (let k=0;k<16;k++) stock.box(k%3 ? 'linen' : 'wood',[a+1.2*(pick()-0.5),1.16+0.16*pick(),-0.3+0.8*(pick()-0.5)],[0.18+0.2*pick(),0.12+0.1*pick(),0.15+0.2*pick()],['#8c8a84','#a78358','#d0cbbb','#2b2a28','#5f6e84'][Math.floor(5*pick())],[pick(),3*pick(),pick()],[0,0,0,0]); }
  // A sofa whose springs have come through, and a television set without its tube.
  const S = '#6d4a35'; stock.box('linen',[1.85,0.27,0.3],[1.75,0.3,0.75],S,[0,-0.12,0],[0,0,0,0]); stock.box('linen',[1.8,0.62,-0.03],[1.75,0.6,0.2],S,[-0.2,-0.12,0],[0,0,0,0]); for (const s of [-0.9,0.9]) stock.box('wood',[1.85+s,0.38,0.3+0.12*s],[0.1,0.5,0.78],'#5b3f28',[0,-0.12,0]); for (let k=0;k<3;k++) stock.add('ring','metal',[1.5+0.3*k,0.46,0.35],[0.1,0.1,0.3],'#77746c',[Math.PI/2-0.3,0,0]);
  stock.box('wood',[-3.65,0.3,1],[0.62,0.46,0.4],'#5b3a24',[0,0.5,0.1]); stock.box('tar',[-3.6,0.31,1.17],[0.4,0.34,0.1],'#0b0a09',[0,0.5,0.1]); stock.add('ring','rubber',[2.6,0.1,1.35],[0.8,0.8,0.8],'#1b1a19',[Math.PI/2,0,0]);
  around(solids,x,z,turn,[{ x:0,z:-0.45,w:6.5,d:1.75,tall:false },{ x:1.85,z:0.35,w:1.9,d:0.8 },{ x:-3.65,z:1,r:0.32 },{ x:2.6,z:1.35,r:0.36 }]);
}
