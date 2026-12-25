// The hall of the House of Culture: parquet, velvet, a stage with the deck on it, a bar on two school desks, and seats pushed to the wall. Its lights are in disco-lights.js, and what stands where in disco-plan.js.
import * as THREE from 'three';
import { surface } from './stock.js';
import { board, font } from './board.js';
import { seeded } from './geom.js';
import { SHOP } from './power.js';
import { TOP } from './seats.js';
import { party, showy } from './disco-lights.js';
import { FLOOR, HOUSE, HALL, STAGE, PASSAGES, SPEAKERS, DESK, BAR, SEATS, TRUSS, BALL, RINGS } from './disco-plan.js';

const both = name => ({ map:name+'.jpg',normal:name+'_nor.jpg' }), H = FLOOR.toFixed(2);
// Oil paint to the shoulder, whitewash above, and a line between them. `oil` is what the paint does to the colour.
const wall = oil => `float up6 = vSpot.y-${H}, line6 = 1.5+0.004*grain(at*7.0); vec3 bare6 = paint; if (up6<line6) { paint *= ${oil}; rough = 0.42; } if (abs(up6-line6)<0.016) paint *= 0.4; paint *= 0.78+0.3*cloud(at*1.6); paint *= 1.0-0.35*smoothstep(0.35,0.0,up6); float chip6 = cloud(at*4.0+3.1)+0.12*smoothstep(1.1,0.1,up6); if (up6<line6) paint = mix(paint,bare6*vec3(0.62,0.58,0.5),smoothstep(0.72,0.74,chip6));`;
export const hallMaterials = () => {
  const inside = options => surface({ indoor:true,...options });
  return {
    // The foyer has bulbs of its own and sees little of the show.
    tiles:inside({ ...both('patterned_terracotta_tiling'),size:1.3,rough:0.4,age:`paint *= photoMean*(0.8+0.4*cloud(at*1.1)); float mud6 = smoothstep(0.42,0.8,cloud(at*2.6)+0.4*smoothstep(4.0,0.3,distance(vSpot.xz,vec2(86.4,71.0)))); paint = mix(paint,vec3(0.075,0.055,0.038),0.7*mud6); rough = mix(rough,0.3,mud6);` }),
    ceiling:inside({ ...both('beige_wall_001'),size:1.8,rough:0.95,age:'float wet6 = cloud(at*0.55+4.0); paint *= 0.75+0.3*cloud(at*1.3); paint *= mix(vec3(1.0),vec3(0.8,0.7,0.52),smoothstep(0.58,0.64,wet6)); paint *= 1.0-0.3*smoothstep(0.025,0.0,abs(wet6-0.6));' }),
    inwall:inside({ ...both('beige_wall_001'),size:1.8,rough:0.8,age:wall('vec3(0.3,0.5,0.52)') }),
    inwood:inside({ ...both('walnut_veneer'),size:1.1,rough:0.4,age:'paint *= 0.75+0.35*cloud(at*2.2);' }),inpaint:inside({ rough:0.4,age:'paint *= 0.85+0.2*cloud(at*7.0);' }),
    wool:inside({ rough:1,age:'paint *= 0.5+0.5*cloud(at*vec2(9.0,2.0))+0.2*grain(at*170.0);' }),velvet:showy({ indoor:true,rough:0.8,side:THREE.DoubleSide,age:'float nap6 = pow(1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.5); paint *= 0.45+0.35*cloud(at*vec2(5.0,1.0))+0.9*nap6; glow += paint*wash*0.8;' }),
    bowl:inside({ rough:0.25,extra:true,age:'glow = vec3(1.0,0.7,0.4)*1.9*max(0.0,power[int(vExtra.x+0.5)])*(0.7+0.3*vFace.y); paint *= 0.6;' }),
    parquet:party({ ...both('herringbone_parquet'),size:1.6,rough:0.3,age:`paint *= photoMean*1.5*(0.75+0.4*cloud(at*0.9)); float worn6 = smoothstep(0.35,0.7,cloud(at*0.6+3.0)); rough = mix(0.24,0.55,worn6)+0.15*grain(at*31.0); paint *= 1.0-0.25*worn6; float drop6 = smoothstep(0.76,0.79,cloud(at*2.2+11.0)); paint *= 1.0-0.35*drop6; rough = mix(rough,0.12,drop6);` }),
    hallwall:party({ ...both('beige_wall_001'),size:1.8,rough:0.85,age:'paint *= 0.72+0.35*cloud(at*1.3);' }),hallwood:party({ ...both('walnut_veneer'),size:1.4,rough:0.38,age:'paint *= 0.7+0.4*cloud(at*1.4); float joint6 = abs(fract((abs(vOut.x)>0.6 ? vSpot.z : vSpot.x)/1.1)-0.5); paint *= 1.0-0.6*smoothstep(0.488,0.494,joint6);' }),
    boards:party({ ...both('walnut_veneer'),size:0.9,rough:0.6,age:'paint *= 0.6+0.45*cloud(at*2.0); paint *= 1.0-0.7*smoothstep(0.47,0.49,abs(fract(vSpot.x/0.14)-0.5))*step(0.6,vOut.y);' }),
    drape:party({ rough:0.95,side:THREE.DoubleSide,age:'paint *= 0.5+0.4*cloud(at*vec2(4.0,0.8));' }),foam:party({ rough:0.9,age:'paint *= 0.86+0.16*grain(at*160.0); glow = paint*vec3(0.25,0.32,0.7)*(0.35+0.5*bands.y);' }),
    tinsel:showy({ rough:0.2,metal:0.6,age:'float t6 = hash2(floor(at*vec2(70.0,40.0))+floor(now*3.0)*0.13); paint *= 0.5+0.6*t6; glow = (dots*1.6+wash*3.0)*step(0.86,t6);' }),
    plywood:party({ rough:0.55,age:'paint *= 0.7+0.4*cloud(at*vec2(2.0,11.0));' }),gear:party({ rough:0.35,metal:0.3,age:'paint *= 0.8+0.25*cloud(at*9.0);' }),
    // The cone of a loudspeaker comes forward with the drum.
    cone:showy({ indoor:true,rough:0.7,age:'vec2 c6 = (vFace-0.5)*2.0; float r6 = length(vOut.y>0.5 || vOut.y<-0.5 ? c6 : vec2(1.0)); paint = mix(vec3(0.03),vec3(0.012),smoothstep(0.35,0.4,r6)); paint = mix(paint,vec3(0.25,0.25,0.24),smoothstep(0.88,0.92,r6)); paint *= 0.75+0.6*bands.x*smoothstep(0.9,0.3,r6); rough = mix(0.8,0.3,smoothstep(0.88,0.92,r6)); glow = paint*wash*2.0;' }),
    // Bulbs behind ribbed glass: which band a pane listens to is in extra.x.
    organ:showy({ indoor:true,rough:0.2,extra:true,age:'float b6 = vExtra.x<0.5 ? bands.x : vExtra.x<1.5 ? bands.y : vExtra.x<2.5 ? bands.z*1.4 : 0.75-0.7*bands.x; vec3 c6 = vExtra.x<0.5 ? vec3(1.0,0.03,0.03) : vExtra.x<1.5 ? vec3(1.0,0.5,0.02) : vExtra.x<2.5 ? vec3(0.04,0.95,0.16) : vec3(0.06,0.2,1.0); vec2 q6 = vFace-0.5; float lamp6 = exp(-9.0*dot(q6,q6)*vec2(1.0).x)+0.25; float rib6 = 0.6+0.4*sin((vFace.x+vFace.y)*90.0)*sin((vFace.x-vFace.y)*90.0); paint = c6*0.05; glow = c6*rib6*lamp6*(0.05+3.4*b6*b6);' }),
    par:showy({ indoor:true,rough:0.3,extra:true,age:'glow = vExtra.xyz*(0.4+4.5*step(vExtra.w,0.5)*bands.x+4.5*step(0.5,vExtra.w)*bands.y); paint = vExtra.xyz*0.2;' }),
    led:showy({ rough:0.4,extra:true,age:'float n6 = floor(vFace.x*12.0), on6 = step(n6/12.0,0.15+0.85*(vExtra.x<0.5 ? bands.x : bands.y))*step(0.18,fract(vFace.x*12.0)); vec3 c6 = n6>8.5 ? vec3(1.0,0.08,0.04) : vec3(0.1,1.0,0.25); paint = vec3(0.02); glow = c6*(0.06+2.6*on6)*step(0.18,fract(vFace.x*12.0));' }),
    garland:showy({ rough:0.4,extra:true,age:'float n5 = mod(vExtra.y+floor(beat*0.5),3.0); vec3 c5 = vExtra.x<0.5 ? vec3(1.0,0.12,0.08) : vExtra.x<1.5 ? vec3(1.0,0.62,0.08) : vExtra.x<2.5 ? vec3(0.1,0.9,0.25) : vec3(0.12,0.3,1.0); glow = c5*(0.4+2.6*step(n5,0.5)); paint = c5*0.2;' }),
    drink:party({ rough:0.1,metal:0.1,age:'glow = paint*0.35; paint = mix(paint,vec3(0.62),step(abs(vFace.y-0.42),0.14)*step(0.3,length(vOut.xz)));' }),leatherette:party({ rough:0.42,age:'paint *= 0.7+0.4*cloud(at*7.0);' })
  };
};
export const HALL_SHAPES = {
  // A curtain in deep folds, one metre wide, high and deep.
  folds:() => { const g = new THREE.PlaneGeometry(1,1,64,1), p = g.attributes.position; for (let i=0;i<p.count;i++) { const x = p.getX(i); p.setZ(i,0.36*Math.sin(x*44)+0.14*Math.sin(x*17+1)); } g.computeVertexNormals(); return g; },
  // An overcoat on a hanger, seen from the side: the shoulders are wide and the rest hangs.
  coat:() => { const g = new THREE.BoxGeometry(1,1,1,4,5,1), p = g.attributes.position; for (let i=0;i<p.count;i++) { const y = p.getY(i)+0.5, k = y>0.85 ? 0.35+0.65*(1-y)/0.15 : 0.82+0.18*(1-y); p.setX(i,p.getX(i)*k); p.setZ(i,p.getZ(i)*(y>0.85 ? 0.7 : 0.8+0.3*Math.sin(p.getX(i)*13+y*5))); } g.computeVertexNormals(); return g; },
  star:() => { const s = new THREE.Shape(); for (let i=0;i<10;i++) { const r = i%2 ? 0.21 : 0.5, a = Math.PI*(0.5+i/5); s[i ? 'lineTo' : 'moveTo'](r*Math.cos(a),r*Math.sin(a)); } s.closePath(); return new THREE.ExtrudeGeometry(s,{ depth:1,bevelEnabled:false }).translate(0,0,-0.5); }
};

export function hall(kit) {
  const { stock } = kit, { half:R,near:N,far:F,tall:T } = HALL, mid = (N+F)/2, deep = N-F, back = HOUSE.back; stock.at(0,0,0,FLOOR);
  stock.box('parquet',[0,-0.05,mid],[2*R,0.1,deep+0.8],'#a8784a'); stock.box('hallwall',[0,T+0.05,(N+back)/2],[2*R,0.1,N-back],'#8f8a92');
  for (const s of [-1,1]) {
    stock.box('hallwood',[s*(R-0.03),0.65,mid],[0.06,1.3,deep],'#6a4428'); stock.box('hallwood',[s*(R-0.05),1.33,mid],[0.12,0.07,deep],'#4a2c1a'); stock.box('hallwall',[s*(R-0.01),(T+1.3)/2,mid],[0.04,T-1.3,deep],'#8d93b0');
    // Tall windows behind dark cloth, and pilasters between them.
    for (const z of [-9.2,-14.8,-20.2]) { stock.add('folds','drape',[s*(R-0.16),3.85,z],[2.6,3.9,0.2],'#4a1626',[0,Math.PI/2,0]); stock.box('hallwood',[s*(R-0.16),5.85,z],[0.2,0.14,2.9],'#4a2c1a'); } for (const z of [-7,-12,-17.5,-22.6]) stock.box('hallwall',[s*(R-0.1),(T+1.36)/2,z],[0.2,T-1.36,0.6],'#a7a9ba');
    // Beside the stage.
    stock.box('hallwall',[s*(R+STAGE.half)/2,T/2,F-0.1],[R-STAGE.half,T,0.2],'#8d93b0');
  }
  // The wall with the two doors, and the window of the projectionist between them.
  let from = -R; for (const p of [...PASSAGES,{ x:R,half:0 }]) { const to = p.x-p.half, w = to-from, x = (from+to)/2; stock.box('hallwood',[x,0.65,N-0.02],[w,1.3,0.06],'#6a4428'); stock.box('hallwall',[x,(T+1.3)/2,N-0.02],[w,T-1.3,0.06],'#8d93b0'); from = p.x+p.half; if (p.half) { stock.box('hallwall',[p.x,(T+p.tall)/2,N-0.02],[2*p.half,T-p.tall,0.06],'#8d93b0'); stock.box('hallwood',[p.x,p.tall+0.07,N-0.06],[2*p.half+0.3,0.14,0.1],'#4a2c1a'); for (const s of [-1,1]) stock.add('folds','velvet',[p.x+s*(p.half+0.07),p.tall/2,N-0.14],[0.36,p.tall-0.04,0.12],'#6e1420'); } }
  for (const x of [-0.7,0.7]) stock.box('gear',[x,4.6,N-0.05],[0.42,0.34,0.05],'#0c0c0e');
  stage(kit); lights(stock); bar(kit); seats(stock); floor(stock); stock.at();
}

function stage(kit) {
  const { stock } = kit, { half:S,far,high,tall } = STAGE, F = HALL.far, T = HALL.tall, back = HOUSE.back, mid = (F+far)/2;
  stock.box('boards',[0,high/2,(F+back)/2],[2*S+2,high,F-back],'#7a5a3a'); stock.box('hallwood',[0,high/2,F+0.02],[2*S,high,0.05],'#5a3420'); stock.box('hallwood',[0,high+0.02,F+0.03],[2*S+0.06,0.06,0.12],'#3a2214');
  // Red velvet at the sides and along the top, and a dark cloth at the back.
  for (const s of [-1,1]) { stock.add('folds','velvet',[s*(S-0.75),(high+tall+0.9)/2,F-0.35],[1.7,tall+0.9-high,0.3],'#7a1420'); stock.box('hallwood',[s*(S+0.08),(tall+0.9)/2,F+0.02],[0.2,tall+0.9,0.14],'#4a2c1a'); }
  stock.add('folds','velvet',[0,tall+0.42,F-0.28],[2*S,1.05,0.26],'#7a1420'); stock.box('tinsel',[0,tall-0.1,F-0.22],[2*S,0.05,0.05],'#c9a23a'); stock.box('hallwall',[0,(T+tall+0.95)/2,F-0.08],[2*S+0.4,T-tall-0.95,0.2],'#8d93b0'); stock.add('folds','drape',[0,(high+T)/2,far],[2*S+1.6,T-high,0.22],'#141a3a'); for (const s of [-1,1]) stock.add('folds','drape',[s*(S+0.6),(high+T)/2,mid-0.3],[4.6,T-high,0.2],'#141a3a',[0,Math.PI/2,0]);
  // Letters that somebody has cut out of the foam of a refrigerator, stars, and tinsel from the New Year.
  const text = 'DISCO', px = 1.3; [...text].forEach((c,i)=>letter(stock,c,(i-2)*1.72,high+2.55+0.12*Math.sin(i*2.1),far+0.3,px,0.05*Math.sin(i*3.3)));
  const pick = seeded(312); for (let i=0;i<16;i++) { const x = -6+12*pick(), y = high+0.9+3.6*pick(), r = 0.16+0.2*pick(); if (Math.abs(x)<4.4 && y>high+1.7 && y<high+3.8) continue; stock.add('star',i%3 ? 'tinsel' : 'foam',[x,y,far+0.26],[2*r,2*r,0.03],i%3 ? '#c9a23a' : '#e8e6de',[0,0,pick()]); }
  for (let i=0;i<34;i++) stock.box('tinsel',[-6.6+0.4*i,tall-0.45-0.3*pick(),far+0.36],[0.022,0.9+0.7*pick(),0.012],i%2 ? '#c9c9d2' : '#c9a23a',[0,pick(),0]);
  deck(kit);
  // Two stacks of the boxes that every flat dreamt of, standing on the floor, and the light organ on top of them.
  for (const { x,z,w,d } of SPEAKERS) {
    for (const [k,y] of [0,1].entries()) for (const s of [-1,1]) {
      const cx = x+s*w/4, h = 0.74, cy = 0.02+h/2+y*(h+0.01); stock.box('plywood',[cx,cy,z],[w/2-0.02,h,d*0.62],'#4a3423'); stock.box('gear',[cx,cy,z+d*0.31],[w/2-0.07,h-0.05,0.02],'#15151a');
      for (const [r,up] of [[0.17,-0.17],[0.075,0.09],[0.04,0.25]]) stock.add('tube','cone',[cx,cy+up,z+d*0.31+0.018],[2*r,0.03,2*r],'#ffffff',[Math.PI/2,0,0]);
    }
    organ(stock,x,1.56,z+0.02,w-0.06,1.12);
  }
}
function organ(stock,x,y,z,w,h) { stock.box('plywood',[x,y+h/2,z],[w,h,0.3],'#3a2a1e'); for (let i=0;i<4;i++) stock.box('organ',[x,y+h*(0.125+0.25*i),z+0.155],[w-0.09,h/4-0.045,0.02],'#ffffff',undefined,[i,0,0,0]); }

// Strokes of foam, thick and a little uneven.
function letter(stock,c,x,y,z,h,tilt) {
  const w = 0.24, tone = ['#e8e6de','#e0dcd0'][x>0 ? 1 : 0], bar = (x0,y0,x1,y1) => { const dx = x1-x0, dy = y1-y0, long = Math.hypot(dx,dy)+w*(Math.hypot(dx,dy)>0.5 ? 0.75 : 0.3), ct = Math.cos(tilt), st = Math.sin(tilt), mx = (x0+x1)/2, my = (y0+y1)/2; stock.box('foam',[x+ct*mx-st*my,y+st*mx+ct*my,z],[long,w,0.09],tone,[0,0,Math.atan2(dy,dx)+tilt]); };
  const a = 0.4, b = h/2, round = (cx,cy,rx,ry,from,to,n) => { for (let i=0;i<n;i++) { const p = (from+(to-from)*i/n)*Math.PI, q = (from+(to-from)*(i+1)/n)*Math.PI; bar(cx+rx*Math.cos(p),cy+ry*Math.sin(p),cx+rx*Math.cos(q),cy+ry*Math.sin(q)); } };
  if (c==='D') { bar(-a,-b,-a,b); round(-a+0.1,0,2*a-0.1,b,0.5,-0.5,14); } else if (c==='I') bar(0,-b,0,b); else if (c==='C') round(0.05,0,a+0.05,b,0.3,1.7,16); else if (c==='O') round(0,0,a+0.05,b,0,2,24); else if (c==='S') { round(0,b/2,a,b/2,0.15,1.5,11); round(0,-b/2,a,b/2,0.5,-0.85,11); }
}

// Two decks, a mixer that somebody has soldered, an amplifier with a row of lights, and a reel-to-reel that still plays better than all of them.
function deck(kit) {
  const { stock } = kit, { x,z,w,d } = DESK, y = STAGE.high, top = y+0.92, front = z+d/2; stock.box('plywood',[x,top-0.02,z],[w,0.04,d],'#6a4428'); for (const s of [-1,1]) stock.box('plywood',[x+s*(w/2-0.03),y+0.45,z],[0.05,0.9,d-0.05],'#5a3a24');
  board(kit,[x,y+0.46,front],[w-0.02,0.88],(c,W,Q)=>{ c.fillStyle = '#141225'; c.fillRect(0,0,W,Q); const pick = seeded(90); for (let i=0;i<60;i++) { c.fillStyle = ['#e0559a','#3fc7c9','#e8c33a','#7be05a'][i%4]; c.globalAlpha = 0.5+0.5*pick(); c.save(); c.translate(pick()*W,pick()*Q); c.rotate(pick()*6); c.fillRect(0,0,Q*(0.03+0.14*pick()),Q*0.02); c.restore(); } c.globalAlpha = 1; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `italic ${font(Q*0.5)}`; c.lineWidth = Q*0.05; c.strokeStyle = '#e0559a'; c.strokeText('RITM ’95',W/2,Q*0.52,W*0.9); c.fillStyle = '#f0e6c8'; c.fillText('RITM ’95',W/2,Q*0.52,W*0.9); },{ lit:0.55,dots:300 });
  for (const s of [-1,1]) { stock.box('gear',[x+s*0.42,top+0.075,z+0.05],[0.44,0.15,0.3],'#8d8d86'); stock.box('gear',[x+s*0.42-0.08,top+0.085,z+0.205],[0.2,0.08,0.012],'#0c0c0e'); stock.box('led',[x+s*0.42+0.12,top+0.1,z+0.205],[0.14,0.022,0.012],'#ffffff',undefined,[s<0 ? 0 : 1,0,0,0]); }
  stock.box('gear',[x,top+0.04,z+0.1],[0.36,0.08,0.34],'#2c2d31',[0.16,0,0]); for (let i=0;i<5;i++) stock.box('gear',[x-0.13+0.065*i,top+0.095,z+0.12-0.03*(i%3)],[0.02,0.02,0.035],'#c9c2ac',[0.16,0,0]);
  stock.box('gear',[x+0.95,top+0.1,z],[0.46,0.2,0.34],'#1c1d20'); stock.box('led',[x+0.95,top+0.13,z+0.175],[0.34,0.03,0.012],'#ffffff',undefined,[0,0,0,0]); stock.box('led',[x+0.95,top+0.08,z+0.175],[0.34,0.03,0.012],'#ffffff',undefined,[1,0,0,0]);
  stock.box('gear',[x-0.95,top+0.22,z-0.05],[0.46,0.44,0.2],'#77756e',[-0.12,0,0]); for (const s of [-1,1]) stock.add('tube','gear',[x-0.95+s*0.115,top+0.3,z+0.075],[0.2,0.02,0.2],'#c9c2ac',[Math.PI/2-0.12,0,0]);
  // The cassettes, and his jacket on the back of a chair.
  for (let i=0;i<14;i++) stock.box('plywood',[x-0.12+0.018*i,top+0.055,z-0.24],[0.015,0.07,0.11],['#e0dcd0','#b5304a','#2f6fb0','#1c1b1e','#d9a52c'][i%5]); stock.box('plywood',[x+1.7,y+0.45,z-0.6],[0.42,0.04,0.42],'#7a5a3a'); for (const a of [-1,1]) for (const b of [-1,1]) stock.bar('gear',[x+1.7+a*0.18,y,z-0.6+b*0.18],[x+1.7+a*0.18,y+(b<0 ? 0.9 : 0.44),z-0.6+b*0.18],0.025,'#3a3936','tube'); stock.add('coat','drape',[x+1.7,y+0.64,z-0.8],[0.5,0.6,0.12],'#4a1c1c');
}

// Two pipes under the ceiling with tins for lamps, and the ball between them.
function lights(stock) {
  const tones = [[1,0.05,0.05],[0.1,1,0.2],[0.1,0.25,1],[1,0.65,0.05],[1,0.1,0.65],[0.1,0.8,1]];
  for (const { z,y,half } of TRUSS) {
    const up = y-FLOOR; for (const s of [0,0.24]) stock.bar('gear',[-half,up+s,z],[half,up+s,z],0.045,'#4a4a4c','tube'); for (let i=0;i<=16;i++) stock.bar('gear',[-half+half*i/8,up,z],[-half+half*(i+(i%2 ? -1 : 1))/8,up+0.24,z],0.02,'#4a4a4c'); for (const s of [-1,0,1]) stock.bar('gear',[s*(half-0.4),up+0.24,z],[s*(half-0.4),HALL.tall,z],0.02,'#2c2b29');
    for (let i=0;i<8;i++) { const x = -half+0.5+i*(2*half-1)/7, lean = (z<-15 ? 0.7 : -0.7); stock.add('tube','gear',[x,up-0.2,z],[0.2,0.28,0.2],'#1c1c1e',[lean,0,0]); stock.add('tube','par',[x,up-0.2-0.142*Math.cos(lean),z-0.142*Math.sin(lean)],[0.175,0.01,0.175],'#ffffff',[lean,0,0],[...tones[(i+(z<-15 ? 3 : 0))%6],i%2]); }
  }
  stock.bar('gear',[BALL.x,BALL.y-FLOOR+BALL.r,BALL.z],[BALL.x,HALL.tall,BALL.z],0.015,'#8d8d86'); stock.add('tube','gear',[BALL.x,HALL.tall-0.08,BALL.z],[0.16,0.16,0.16],'#2c2b29');
  let n = 0; for (const s of [-1,1]) for (const [a,b] of [[-7.2,-12],[-12,-17.5],[-17.5,-22.5]]) { let last; for (let i=0;i<=13;i++) { const t = i/13, p = [s*(HALL.half-0.24),5.95-2.0*t*(1-t),a+(b-a)*t]; if (last) stock.bar('gear',last,p,0.01,'#0c1a10'); stock.add('ball','garland',[p[0],p[1]-0.04,p[2]],[0.05,0.07,0.05],'#ffffff',undefined,[n%4,n++,0,0]); last = p; } }
}

// Lemonade, juice in three-litre jars, and what the barman keeps under the counter for people he knows.
function bar(kit) {
  const { stock } = kit, { x,z,w,d } = BAR, pick = seeded(77), y = 1.05; stock.box('plywood',[x,y/2,z],[w-0.12,y,d],'#6a2f2a'); stock.box('leatherette',[x,y+0.02,z],[w,0.05,d+0.06],'#1c1b1e'); for (let k=-5;k<=5;k++) stock.box('tinsel',[x+w/2-0.055,y/2,z+k*0.4],[0.012,y-0.1,0.02],'#c9a23a');
  stock.box('plywood',[-9.35,1.1,z],[0.34,2.2,d-0.4],'#4a2c1a'); for (const up of [0.75,1.2,1.65,2.1]) { stock.box('plywood',[-9.2,up,z],[0.36,0.03,d-0.5],'#8a5a34'); for (let i=0;i<20;i++) { if (pick()<0.18) continue; const tall = 0.2+0.1*pick(), bz = z-d/2+0.42+i*0.188; stock.add('tube','drink',[-9.12,up+0.015+tall/2,bz],[0.07,tall,0.07],['#5a7a2a','#8a4a1c','#c9862c','#7a1f1c','#3a6a5a'][Math.floor(pick()*5)]); stock.add('tube','drink',[-9.12,up+0.015+tall+0.03,bz],[0.028,0.07,0.028],'#c9a23a'); } }
  for (const [dz,tone] of [[1.5,'#c9762c'],[1.2,'#a3271c'],[-1.7,'#c9a23a']]) { stock.add('tube','drink',[x-0.05,y+0.17,z+dz],[0.15,0.25,0.15],tone); stock.add('tube','drink',[x-0.05,y+0.32,z+dz],[0.09,0.05,0.09],'#d0cdc3'); } for (let i=0;i<11;i++) stock.add('cone','drink',[x+0.06+0.18*pick(),y+0.1,z-1.9+0.36*i],[0.07,0.11,0.07],pick()<0.4 ? '#c9862c' : '#d8d8d2',[Math.PI,0,0]);
  board(kit,[-9.14,2.62,z],[1.7,0.5],(c,W,Q)=>{ c.fillStyle = '#1a1030'; c.fillRect(0,0,W,Q); c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '22px'; c.font = font(Q*0.78); c.fillStyle = '#ff9a4a'; c.fillText('BAR',W/2+10,Q*0.55); },{ turn:Math.PI/2,lit:1.5,line:SHOP });
  for (let i=0;i<22;i++) stock.add('ball','garland',[x+w/2+0.01,y-0.05-0.05*Math.abs(Math.sin(i*Math.PI/5.5)),z-d/2+0.1+i*(d-0.2)/21],[0.045,0.06,0.045],'#ffffff',undefined,[i%4,i,0,0]);
  for (const [cx,cz] of [[-8.9,-8.85],[-8.3,-8.8]]) for (let k=0;k<3;k++) { stock.box('plywood',[cx,0.15+0.31*k,cz],[0.46,0.28,0.34],'#8c6d45'); for (let i=0;i<8;i++) stock.add('tube','drink',[cx-0.17+0.11*(i%4),0.31+0.31*k,cz-0.08+0.16*(i>>2)],[0.03,0.06,0.03],'#c9a23a'); }
}

// Seats of the cinema in fours, some of them with a coat or a bag that nobody wanted to leave at the counter.
function seats(stock) {
  for (const { x,z,w,down:all } of SEATS) for (let i=0;i<4;i++) {
    const cz = z-w/2+w*(i+0.5)/4, down = all.includes(i); stock.box('leatherette',[x+0.26,0.78,cz],[0.07,0.62,w/4-0.06],'#7a1f1c',[0,0,-0.12]); stock.box('leatherette',down ? [x,TOP-0.04,cz] : [x+0.17,0.62,cz],[0.44,0.08,w/4-0.08],'#7a1f1c',[0,0,down ? 0 : -1.35]);
    stock.box('plywood',[x+0.05,0.64,cz-w/8],[0.46,0.04,0.05],'#8a5a34'); stock.box('gear',[x+0.12,0.31,cz-w/8],[0.06,0.62,0.04],'#1c1c1e'); if (i===3) { stock.box('plywood',[x+0.05,0.64,cz+w/8],[0.46,0.04,0.05],'#8a5a34'); stock.box('gear',[x+0.12,0.31,cz+w/8],[0.06,0.62,0.04],'#1c1c1e'); }
  }
  stock.add('coat','drape',[9.1,0.72,-17.5],[0.5,0.42,0.16],'#26407c',[0.2,1.4,1.2]);
}

// Handbags in the middle of the ring, and what has fallen down since eight o’clock.
function floor(stock) {
  const { x,z } = RINGS.find(r=>r.id==='bags'), tones = ['#6e1f2c','#1c1816','#c9b48a','#2f4a63']; tones.forEach((tone,i)=>{ const a = 1.6*i+0.4, bx = x+0.24*Math.cos(a), bz = z+0.22*Math.sin(a), turn = 0.9*i; stock.box('leatherette',[bx,0.1,bz],[0.27,0.19,0.1],tone,[0,turn,0.03]); stock.box('leatherette',[bx,0.17,bz],[0.275,0.07,0.112],tone,[0,turn,0.03]); stock.box('tinsel',[bx+0.057*Math.sin(turn),0.145,bz+0.057*Math.cos(turn)],[0.03,0.025,0.008],'#c9a23a',[0,turn,0]); stock.bar('leatherette',[bx-0.12*Math.cos(turn),0.19,bz+0.12*Math.sin(turn)],[bx+0.05,0.012,bz+0.26],0.014,tone); });
  const pick = seeded(19); for (let i=0;i<60;i++) stock.box(i%3 ? 'tinsel' : 'plywood',[-7+15*pick(),0.006,-8-14*pick()],[0.02+0.05*pick(),0.003,0.012+0.02*pick()],['#c9a23a','#c9c9d2','#d8d3c6'][i%3],[0,6*pick(),0]);
}
