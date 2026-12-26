// The sneakers of the bazaar, with as many stripes as anybody could want, and the canvas ones with a cap of rubber. The same drawing is on the feet (runner-shoe.js) and on the counter (../world/sneakers.js), so nobody buys another shoe than the one they saw. No renderer here, only a canvas.
// Of each kind the left shoe and the right one: how many stripes, and in what colour if it is not the one that stands out most. Whoever has none has a `sign` of their own on the side, and the ones with `air` a window in the heel. Those of `canvas` have neither, and their `tone` is that of the line around the sole. A `high` one goes up over the ankle.
const both = shoe => [shoe,shoe];
// What it is built on, its `last`, is in kick-shape.js, and no two kinds share one. The odd pair is the shoe of one kind and the shoe of another.
export const PAIRS = { 'two stripes':both({ n:2,last:'flat' }),'three stripes':both({ n:3,last:'jogger' }),'four stripes':both({ n:4,last:'court' }),'five stripes':both({ n:5,last:'chunky' }),'odd stripes':[{ n:3,last:'jogger' },{ n:4,last:'court',tone:'#d9a02a' }],
  'high canvas':both({ canvas:true,high:true,tone:'#a3271c',last:'high' }),canvas:both({ canvas:true,tone:'#23407e',last:'plimsoll' }),
  'air window':both({ n:0,sign:'NICE',tone:'#b8242c',air:true,last:'air' }),'side flag':both({ n:0,sign:'REEBOOK',last:'mid' }) };
// The pieces sewn on around the toe, behind the heel and where the laces go, on one half. Rubber wears another colour under each: `base` of the sole, and `low` of its lower half.
const AROUND = { flat:'M50 330 Q120 350 168 392 Q214 404 236 388 L236 362 L256 362 L256 512 L50 512 Z',chunky:'M50 0 L104 0 Q112 150 98 300 Q116 366 150 412 Q190 440 256 442 L256 512 L50 512 Z',court:'M50 470 Q150 486 256 488 L256 512 L50 512 Z',air:'M50 0 L88 0 Q96 150 86 290 Q104 372 150 416 Q190 446 256 450 L256 512 L50 512 Z',mid:'M50 340 Q130 352 176 384 Q210 400 256 402 L256 512 L50 512 Z' };
const pieces = ({ last }) => [AROUND[last] ?? 'M50 352 Q112 372 140 424 Q176 466 256 468 L256 512 L50 512 Z',last==='court' ? 'M50 0 L206 0 Q190 40 150 52 Q100 60 50 60 Z' : 'M50 0 L186 0 Q150 62 116 96 Q92 118 50 128 Z','M178 176 L207 200 L223 352 Q206 366 192 350 Z'], airy = ({ last }) => last!=='flat' && last!=='chunky';
// Of what colour those pieces are, if not of the shoe's own, only darker: a colour, or `tone` for that of the stripes. Under them can be `mesh`.
const TRIMS = { flat:{ parts:['#8d9198','#8d9198'] },chunky:{ parts:['#46464a'] },court:{ parts:[null,'tone'] },air:{ mesh:'#c3c4c2',parts:['#7d828a','#ece9e0','#ece9e0'] } };
// The hook, upside down: a belly before the laces and a tail that runs out behind. The other one is two blades.
const HOOK = 'M88 338 C146 356 198 314 172 244 Q150 172 98 66 Q124 176 136 244 C146 302 126 324 88 338 Z', PANEL = 'M50 250 Q120 262 206 214 L223 352 Q200 392 168 398 Q110 372 50 330 Z';
const SOLES = { flat:{ base:'#a06d3e',under:'#7c5128',plain:true },chunky:{ low:'#22211f',under:'#22211f' },court:{ plain:true,under:'#cfc7b4' },jogger:{ wedge:true },mid:{ low:'#c9c2b0' },air:{ low:'#8b8f95',under:'#22211f',plain:true } };
const PALE = '#ece8dc', NAVY = '#23407e', MUD = '74,61,46', bright = c => (0.3*parseInt(c.slice(1,3),16)+0.59*parseInt(c.slice(3,5),16)+0.11*parseInt(c.slice(5,7),16))/255;
export const toneOn = (colour,{ tone }) => tone ?? (bright(colour)>0.6 ? NAVY : PALE);

// Mud that has come up from the ground: `up` goes from the sole to the laces, on both sides, and there is most of it at the toe. `soil` is how much, 0 to 1.
function mud(c,w,h,soil,sole,laces) {
  if (!soil) return; let n = 97; const random = () => (n = (n*16807)%2147483647)/2147483647;
  c.fillStyle = `rgba(${MUD},${0.22*soil})`; c.fillRect(0,0,w,h);
  for (const s of [0,1]) { const a = s ? w-sole : sole, b = s ? w-laces : laces, g = c.createLinearGradient(a,0,b,0); g.addColorStop(0,`rgba(${MUD},${0.92*soil})`); g.addColorStop(0.45,`rgba(${MUD},${0.5*soil})`); g.addColorStop(1,`rgba(${MUD},0)`); c.fillStyle = g; c.fillRect(s ? w/2 : 0,0,w/2,h); }
  const g = c.createLinearGradient(0,h,0,h*0.68); g.addColorStop(0,`rgba(${MUD},${0.85*soil})`); g.addColorStop(1,`rgba(${MUD},0)`); c.fillStyle = g; c.fillRect(0,0,w,h);
  c.fillStyle = `rgba(${MUD},0.75)`; for (let i=0;i<150*soil;i++) { const near = random()**2, x = sole+(laces-sole)*near; c.beginPath(); c.ellipse(random()<0.5 ? x : w-x,random()*h,1+3*random(),1+4*random(),0,0,7); c.fill(); }
}

// The upper, 512 by 512: across it from the sole over the laces to the sole again, and down it from the heel to the toe.
// It draws in 512ths whatever the canvas is.
export function paintUpper(c,colour,shoe,{ soil = 0 } = {}) {
  if (shoe.canvas) return paintCanvas(c,colour,shoe,{ soil });
  const tone = toneOn(colour,shoe), light = bright(colour)>0.6, dark = light ? '#0000001c' : '#0004', seam = light ? '#8d877a' : '#ffffff45'; let n = 41; const random = () => (n = (n*16807)%2147483647)/2147483647, P = d => new Path2D(d);
  const { mesh,parts = [] } = TRIMS[shoe.last] ?? {}; c.save(); c.fillStyle = mesh ?? colour; c.fillRect(0,0,512,512); c.lineCap = 'round';
  // Grain, and what walking folds behind the toes.
  // Behind, the picture is pulled long, and every grain would be a streak.
  for (let i=0;i<2600;i++) { const y = 512*random(); c.fillStyle = i%2 ? '#0000000b' : '#ffffff0e'; if (y>150) c.fillRect(512*random(),y,2+2*random(),1+random()); }
  if (mesh) { c.fillStyle = '#00000026'; for (let y=150;y<512;y+=5) for (let x=(y%2)*2.5;x<512;x+=5) c.fillRect(x,y,2.2,2.2); }
  for (let i=0;i<9;i++) { c.strokeStyle = '#0000001f'; c.lineWidth = 2; const y = 368+9*i+5*random(); c.beginPath(); c.moveTo(170+14*random(),y); c.quadraticCurveTo(256,y+7*random(),342-14*random(),y); c.stroke(); }
  c.fillStyle = dark; c.fill(P('M200 199 L312 199 L293 346 Q256 362 219 346 Z'));
  // Holes to let the air in, and through them the water.
  c.fillStyle = '#0007'; if (airy(shoe)) for (let r=0;r<5;r++) for (let i=0;i<7-(r%2);i++) { c.beginPath(); c.arc(256+(i-(6-(r%2))/2)*13,384+13*r,2.3,0,7); c.fill(); }
  c.fillStyle = light ? '#6b675e' : '#15171c'; c.beginPath(); c.ellipse(256,139,79,85,0,0,7); c.fill();
  for (const side of [1,-1]) {
    c.save(); if (side<0) { c.translate(512,0); c.scale(-1,1); } c.setLineDash([]);
    // The stripes run from the laces down and back to the sole, each with its two rows of stitches.
    const step = 27, first = 292-step*(shoe.n-1)/2+(shoe.n-3)*2, line = (y,wide,style,dash) => { c.strokeStyle = style; c.lineWidth = wide; c.setLineDash(dash); c.lineCap = 'butt'; c.beginPath(); c.moveTo(206,y); c.lineTo(62,y-62); c.stroke(); };
    for (let i=0;i<shoe.n;i++) { const y = first+step*i; line(y+2,18,'#0005',[]); line(y,15,tone,[]); for (const d of [-5,5]) line(y+d,1.2,'#0006',[4,3]); } c.setLineDash([]);
    // The other two that everybody knew, nearly: a hook that is upside down, and two blades with a flag of no country.
    if (shoe.sign==='REEBOOK') { for (const [d,style] of [['M72 226 L204 262 L204 282 L72 246 Z',tone],['M72 262 L204 300 L204 312 L72 340 L72 326 L176 304 L72 278 Z',tone]]) { c.fillStyle = '#0004'; c.save(); c.translate(-3,3); c.fill(P(d)); c.restore(); c.fillStyle = style; c.fill(P(d)); } for (const [i,style] of ['#a3271c','#ece8dc','#23407e','#ece8dc'].entries()) { c.fillStyle = style; c.fillRect(156-9*i,64,9,40); } }
    // Around the toe, behind the heel, and where the laces go: each is another piece, sewn on.
    c.fillStyle = dark; c.strokeStyle = seam; c.lineWidth = 1.6; if (shoe.sign==='NICE') { c.fillStyle = '#ece9e0'; c.fill(P(PANEL)); c.setLineDash([5,3]); c.stroke(P(PANEL)); }
    for (const [k,p] of pieces(shoe).map(P).entries()) { const own = parts[k]; c.setLineDash([]); if (own) { c.save(); c.strokeStyle = '#0003'; c.lineWidth = 5; c.stroke(p); c.restore(); } c.fillStyle = own==='tone' ? tone : own ?? dark; c.fill(p); c.strokeStyle = own ? '#0000004d' : seam; c.save(); c.clip(p); c.lineWidth = 8; c.setLineDash([]); c.strokeStyle = '#0000000f'; c.stroke(p); c.lineWidth = 7.5; c.setLineDash([4,3]); c.strokeStyle = own ? '#ffffff30' : seam; c.stroke(p); c.lineWidth = 5; c.setLineDash([]); c.strokeStyle = own==='tone' ? tone : own ?? colour; c.stroke(p); c.restore(); } c.setLineDash([]);
    if (shoe.sign==='NICE') { const hook = P(HOOK); c.save(); c.translate(-3,3); c.fillStyle = '#0004'; c.fill(hook); c.restore(); c.fillStyle = tone; c.fill(hook); c.strokeStyle = '#1d1c1e'; c.lineWidth = 2.2; c.stroke(hook); }
    c.fillStyle = tone; c.fillRect(196,4,60,34); c.strokeStyle = tone; c.lineWidth = 4; c.beginPath(); c.ellipse(256,139,83,89,0,Math.PI*0.55,Math.PI*1.45); c.stroke();
    c.fillStyle = '#171717'; for (let k=0;k<6;k++) { c.beginPath(); c.arc(202+2.6*k,216+25*k,4.5,0,7); c.fill(); } c.restore();
    // It is written along the side, so that it can be read by whoever stands there.
    const [low,from] = shoe.sign==='NICE' ? [122,17] : [106,70]; c.save(); c.translate(side>0 ? low : 512-low,from); c.rotate(side*Math.PI/2); c.fillStyle = tone; c.textAlign = side>0 ? 'left' : 'right'; c.font = '900 19px Inter,Arial,sans-serif'; c.textBaseline = 'middle'; c.fillText(shoe.sign ?? 'ADIBAS',0,0,104); c.restore();
  }
  c.fillStyle = tone; c.fillRect(230,228,52,24); c.fillStyle = colour; c.font = '900 13px Inter,Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(shoe.sign ?? 'ADIBAS',256,241,46);
  mud(c,512,512,soil,64,205); c.restore();
}

// Cloth with white seams, a cap of white rubber before the toes, and on the side what everybody buys them for: a star, on which nobody has counted the points, or two balls.
function paintCanvas(c,colour,{ high = false },{ soil }) {
  const P = d => new Path2D(d), RUBBER = '#ece8dc'; c.save(); c.fillStyle = colour; c.fillRect(0,0,512,512); for (let i=0;i<512;i+=4) { c.fillStyle = '#ffffff12'; c.fillRect(i,0,2,512); c.fillStyle = '#00000018'; c.fillRect(0,i,512,2); }
  c.fillStyle = '#0003'; c.fill(P('M204 199 L308 199 L290 362 Q256 372 222 362 Z')); c.fillStyle = '#15130f'; c.beginPath(); c.ellipse(256,139,79,85,0,0,7); c.fill();
  for (const side of [1,-1]) {
    c.save(); if (side<0) { c.translate(512,0); c.scale(-1,1); } c.lineWidth = 2; c.strokeStyle = '#e4dfd0';
    // Where the pieces meet: the strip up the heel, the laces, and the side that lies over the tongue.
    c.setLineDash([5,3]); for (const d of ['M236 0 L236 40 M222 0 L222 44','M176 190 L196 356 Q206 372 224 372','M168 190 L188 360 Q200 382 224 384','M178 60 Q150 100 150 140 Q152 176 176 200']) c.stroke(P(d)); c.setLineDash([]);
    for (let k=0;k<6;k++) { const x = 202+2.6*k, y = 216+25*k; c.fillStyle = '#c9c7be'; c.beginPath(); c.arc(x,y,6,0,7); c.fill(); c.fillStyle = '#1b1a19'; c.beginPath(); c.arc(x,y,2.8,0,7); c.fill(); }
    c.fillStyle = '#b9b6ab'; for (const y of [232,256]) { c.beginPath(); c.arc(118,y,4,0,7); c.fill(); }
    c.fillStyle = RUBBER; c.fill(P('M50 392 Q120 398 158 424 Q206 440 256 440 L256 512 L50 512 Z')); c.strokeStyle = '#0003'; c.stroke(P('M50 392 Q120 398 158 424 Q206 440 256 440')); c.fillStyle = '#0000001a'; for (let y=470;y<512;y+=6) c.fillRect(0,y,256,2); c.restore();
    // The mark stands upright for whoever stands beside him.
    c.save(); c.translate(side>0 ? 126+10*high : 386-10*high,high ? 126 : 150); c.rotate(side*Math.PI/2); if (high) c.scale(1,0.56); c.fillStyle = RUBBER; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (high) { c.beginPath(); c.arc(0,0,34,0,7); c.fill(); c.strokeStyle = '#a3271c'; c.lineWidth = 2; c.beginPath(); c.arc(0,0,30,0,7); c.stroke(); c.fillStyle = '#23407e'; c.beginPath(); for (let i=0;i<14;i++) { const a = Math.PI*i/7-Math.PI/2, r = i%2 ? 8 : 18; c.lineTo(r*Math.cos(a),r*Math.sin(a)); } c.fill(); c.fillStyle = '#a3271c'; c.font = '900 10px Inter,Arial,sans-serif'; c.fillText('CONVERS',0,-22,44); }
    else { c.fillRect(-34,-17,68,34); for (const s of [-1,1]) { c.fillStyle = '#c4622c'; c.beginPath(); c.arc(s*15,0,12,0,7); c.fill(); c.strokeStyle = '#3a1c10'; c.lineWidth = 1.4; c.beginPath(); c.arc(s*15,0,12,0,7); c.moveTo(s*15-12,0); c.lineTo(s*15+12,0); c.moveTo(s*15,-12); c.lineTo(s*15,12); c.stroke(); } }
    c.restore();
  }
  mud(c,512,512,soil,64,205); c.restore();
}
// How high everything is, in grey, for the light to fall on: the stripes and the pieces are sewn on, the seams are pulled in, and there is air in the holes.
export function paintRelief(c,shoe) {
  let n = 53; const random = () => (n = (n*16807)%2147483647)/2147483647, P = d => new Path2D(d), grey = v => `rgb(${v},${v},${v})`; c.save(); c.fillStyle = grey(110); c.fillRect(0,0,512,512);
  const grain = (x,y,w,h,much,size) => { for (let i=0;i<much;i++) { c.fillStyle = random()<0.5 ? '#0000001c' : '#ffffff1c'; c.beginPath(); c.arc(x+w*random(),y+h*random(),size*(0.5+random()),0,7); c.fill(); } }, sewn = (d,v) => { const p = P(d); c.strokeStyle = grey(50); c.lineWidth = 5; c.stroke(p); c.fillStyle = grey(v); c.fill(p); c.save(); c.clip(p); c.strokeStyle = grey(v-34); c.lineWidth = 11; c.stroke(p); c.strokeStyle = grey(v+26); c.lineWidth = 8.5; c.setLineDash([4,2.6]); c.stroke(p); c.restore(); };
  if (shoe.canvas) { for (let i=0;i<512;i+=3) { c.fillStyle = i%2 ? '#ffffff24' : '#00000024'; c.fillRect(i,0,1.5,512); c.fillRect(0,i,512,1.5); } } else grain(0,150,512,362,3400,1.8);
  // The collar is padded, and the tongue too, with a line sewn across.
  c.filter = 'blur(5px)'; c.strokeStyle = grey(190); c.lineWidth = 20; c.beginPath(); c.ellipse(256,139,88,94,0,0,7); c.stroke(); c.filter = 'none'; c.strokeStyle = grey(40); c.lineWidth = 2.5; c.beginPath(); c.ellipse(256,139,103,110,0,0,7); c.stroke();
  for (const y of [268,300,332]) { c.strokeStyle = grey(50); c.lineWidth = 3; c.beginPath(); c.moveTo(214,y); c.lineTo(298,y); c.stroke(); }
  c.filter = 'blur(1.5px)'; for (let i=0;i<9;i++) { c.strokeStyle = '#0000004a'; c.lineWidth = 3; const y = 368+9*i+5*random(); c.beginPath(); c.moveTo(165+18*random(),y); c.quadraticCurveTo(256,y+7*random(),347-18*random(),y); c.stroke(); } c.filter = 'none';
  if (!shoe.canvas && airy(shoe)) { c.fillStyle = '#000'; for (let r=0;r<5;r++) for (let i=0;i<7-(r%2);i++) { c.beginPath(); c.arc(256+(i-(6-(r%2))/2)*13,384+13*r,2.8,0,7); c.fill(); } }
  for (const side of [1,-1]) {
    c.save(); if (side<0) { c.translate(512,0); c.scale(-1,1); }
    if (shoe.canvas) { sewn('M178 176 L207 200 L223 352 Q206 366 192 350 Z',136); c.fillStyle = grey(205); c.strokeStyle = grey(40); c.lineWidth = 4; const cap = P('M50 392 Q120 398 158 424 Q206 440 256 440 L256 512 L50 512 Z'); c.stroke(cap); c.fill(cap); c.fillStyle = grey(120); for (let y=470;y<512;y+=6) c.fillRect(0,y,256,2.5); c.strokeStyle = grey(40); c.lineWidth = 2; for (const d of ['M229 0 L229 40','M178 60 Q150 100 150 140 Q152 176 176 200']) c.stroke(P(d)); c.fillStyle = grey(170); c.beginPath(); shoe.high ? c.ellipse(136,126,19,34,0,0,7) : c.arc(126,150,20,0,7); c.fill(); }
    else {
      const step = 27, first = 292-step*(shoe.n-1)/2+(shoe.n-3)*2; for (let k=0;k<shoe.n;k++) { const y = first+step*k; for (const [wide,v,dash] of [[20,45,[]],[15,176,[]]]) { c.strokeStyle = grey(v); c.lineWidth = wide; c.setLineDash(dash); c.beginPath(); c.moveTo(206,y); c.lineTo(62,y-62); c.stroke(); } for (const d of [-5,5]) { c.strokeStyle = grey(110); c.lineWidth = 1.8; c.setLineDash([4,3]); c.beginPath(); c.moveTo(206,y+d); c.lineTo(62,y-62+d); c.stroke(); } c.setLineDash([]); }
      if (shoe.sign==='NICE') sewn(PANEL,140); if (shoe.sign==='REEBOOK') { sewn('M72 226 L204 262 L204 282 L72 246 Z',170); sewn('M72 262 L204 300 L204 312 L72 340 L72 326 L176 304 L72 278 Z',170); }
      for (const d of pieces(shoe)) sewn(d,150); if (shoe.sign==='NICE') sewn(HOOK,190);
    }
    for (let k=0;k<6;k++) { const x = 202+2.6*k, y = 216+25*k; c.fillStyle = grey(210); c.beginPath(); c.arc(x,y,6.5,0,7); c.fill(); c.fillStyle = '#000'; c.beginPath(); c.arc(x,y,3.6,0,7); c.fill(); } c.restore();
  }
  // The back of the heel is the first few rows, pulled long.
  c.fillStyle = grey(140); c.fillRect(0,0,512,22);
  c.restore();
}
// The side of the sole, laid out as the upper is: rubber with a groove, and a thin line of the colour of the stripes.
export function paintSole(c,w,h,colour,shoe,soil = 0) {
  const tone = toneOn(colour,shoe), { base = '#e6e1d2',low,plain,wedge,under = shoe.canvas ? '#a5825a' : '#4a3a2a' } = SOLES[shoe.last] ?? {}, band = (at,wide,style,y = 0,high = h) => { c.fillStyle = style; for (const s of [0,1]) c.fillRect(w*(s ? 1-at-wide : at),y,w*wide,high); };
  c.save(); c.fillStyle = base; c.fillRect(0,0,w,h); if (low) band(0.16,0.12,low); band(0.24,0.012,'#0003'); if (!plain) band(0.3,0.022,tone); band(0.36,0.01,'#0003');
  // The wedge under the heel of a jogger is of another colour, and ends in a point where the toes begin.
  if (wedge) { c.fillStyle = tone==='#ece8dc' ? colour : tone; for (const s of [0,1]) { c.beginPath(); c.moveTo(w*(s ? 0.73 : 0.27),0); c.lineTo(w*(s ? 0.63 : 0.37),0); c.lineTo(w*(s ? 0.66 : 0.34),h*0.3); c.lineTo(w*(s ? 0.71 : 0.29),h*0.64); c.lineTo(w*(s ? 0.73 : 0.27),h*0.3); c.fill(); } }
  c.fillStyle = '#00000007'; for (let y=0;y<h;y+=h/64) c.fillRect(0,y,w,h/160);
  // What touches the ground is another rubber, with a pattern that lasts until spring.
  c.fillStyle = under; c.fillRect(0,0,w*0.205,h); c.fillRect(w*0.795,0,w*0.205,h); c.fillStyle = '#0005'; for (let y=0;y<h;y+=h/36) { c.fillRect(0,y,w*0.19,h/90); c.fillRect(w*0.81,y,w*0.19,h/90); }
  // Behind the window is air. It comes from Istanbul.
  if (shoe.air) for (const s of [0,1]) { const x = w*(s ? 0.645 : 0.235), y = h*0.1, wide = w*0.12, long = h*0.24, pane = (d,style) => { c.fillStyle = style; c.beginPath(); c.roundRect(x+d,y+1.6*d,wide-2*d,long-3.2*d,wide*0.45-d); c.fill(); }, glass = c.createLinearGradient(x,0,x+wide,0); for (const [k,style] of ['#6f97a8','#cfe6ec','#f2fbfc','#9cc0cc'].entries()) glass.addColorStop(s ? 1-k/3 : k/3,style);
    pane(-w*0.014,tone); pane(0,'#2a2d33'); pane(w*0.016,glass); c.fillStyle = '#4d7686aa'; for (const k of [0.34,0.64]) c.fillRect(x+w*0.016,y+long*k,wide-w*0.032,h*0.007); }
  mud(c,w,h,soil,0,w*0.62); c.restore();
}
