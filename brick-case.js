// The Brick Game as one sees it: a case of teal plastic, orange buttons and a grey screen. One drawing for the one in the hand (brick.js) and for those on the stall, on whose front it is printed (world/toys.js).
import { LIT, BARS } from './handheld.js';
import { WIDE, HIGH } from './brick-rules.js';

export const CASE = [300,540], INK = '#20261c';
// What each button is for, where it is, how big, and what is written on it.
export const BUTTONS = [['up',86,372,25,'W'],['left',38,420,25,'A'],['right',134,420,25,'D'],['down',86,468,25,'S'],['fire',226,424,39,'SPACE'],['pause',198,352,10,'F'],['away',254,352,10,'Esc']];
const LCD = [36,60,228,240], CELL = 11.4, X0 = 42, Y0 = 66, SIDE = 211, sans = (size,weight = 700) => `${weight} ${size}px system-ui,"Liberation Sans",sans-serif`;

// `down` has how far each button is pressed, 0 to 1.
export function drawCase(x,down = {}) {
  const [W,H] = CASE, box = (a,b,w,h,r) => { x.beginPath(); x.roundRect(a,b,w,h,r); }; x.textAlign = 'center'; x.textBaseline = 'middle';
  const plastic = x.createLinearGradient(0,0,W,H); plastic.addColorStop(0,'#2f8f89'); plastic.addColorStop(0.45,'#1f706c'); plastic.addColorStop(1,'#144d4b'); x.fillStyle = plastic; x.fillRect(0,0,W,H);
  x.strokeStyle = '#ffffff40'; x.lineWidth = 3; box(4,4,W-8,H-8,20); x.stroke(); x.strokeStyle = '#00000040'; x.lineWidth = 2; for (const y of [326,330]) { x.beginPath(); x.moveTo(8,y); x.lineTo(W-8,y); x.stroke(); x.strokeStyle = '#ffffff30'; }
  x.fillStyle = '#1b1e20'; box(20,18,W-40,296,14); x.fill(); x.fillStyle = '#f0e3c0'; x.font = sans(17,900); x.fillText('BRICK GAME',W/2-34,39); x.fillStyle = '#f0a03a'; x.font = sans(12,800); x.fillText('9999 IN 1',W/2+78,40);
  for (const [key,a,b,r,says] of BUTTONS) {
    const sunk = 0.09*r*(down[key] ?? 0), small = r<20; x.fillStyle = '#0d3533'; x.beginPath(); x.arc(a,b+0.08*r,r+(small ? 2 : 5),0,7); x.fill(); x.fillStyle = small ? '#7b2318' : '#9a5210'; x.beginPath(); x.arc(a,b+0.1*r,r,0,7); x.fill();
    const dome = x.createRadialGradient(a-0.35*r,b-0.45*r+sunk,0.1*r,a,b+sunk,1.1*r); for (const [t,tone] of [[0,small ? '#f08a70' : '#ffd08a'],[0.5,small ? '#cf3f2c' : '#f0962e'],[1,small ? '#a82e1e' : '#d47a18']]) dome.addColorStop(t,tone);
    x.fillStyle = dome; x.beginPath(); x.arc(a,b-0.06*r+sunk,r,0,7); x.fill(); if (small) { x.fillStyle = '#e9f0ea'; x.font = sans(10); x.fillText(says==='F' ? 'F  PAUZĂ' : 'ESC  GATA',a,b+21); } else { x.fillStyle = '#4a2505'; x.font = sans(r>30 ? 17 : 21,800); x.fillText(says,a,b-0.04*r+sunk); }
  }
  x.fillStyle = '#0b2f2d'; for (let i=0;i<5;i++) for (let j=0;j<3;j++) { x.beginPath(); x.arc(204+11*i,492+11*j,2.6,0,7); x.fill(); }
}

function number(x,right,y,n,size,places) {
  x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = 2*size; const digits = String(n).padStart(places).slice(-places);
  [...digits].forEach((d,i)=>BARS.forEach(([a,b,c,e],k)=>{ const px = right-15*size*(places-i); x.globalAlpha = d!==' ' && LIT[d]>>k&1 ? 1 : 0.07; x.beginPath(); x.moveTo(px+size*a,y+size*b); x.lineTo(px+size*c,y+size*e); x.stroke(); })); x.globalAlpha = 1;
}
// The screen: the squares that are dark, and beside them the numbers. `rows` is up to which row from below everything is dark, when a game is lost.
export function drawScreen(x,{ cells = [],rows = 0,name = '',score = 0,best = 0,level = 1,lives = null,number:n = null,says = null }) {
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#a9b295'; x.fillRect(...LCD); x.strokeStyle = '#0006'; x.lineWidth = 2; x.strokeRect(...LCD);
  const on = new Set(cells.filter(([a,b])=>a>=0 && a<WIDE && b>=0 && b<HIGH).map(([a,b])=>b*WIDE+a)); x.strokeStyle = x.fillStyle = INK; x.lineWidth = 1.3;
  for (const dark of [false,true]) { x.globalAlpha = dark ? 1 : 0.08; for (let i=0;i<WIDE*HIGH;i++) if (dark===(on.has(i) || i>=(HIGH-rows)*WIDE)) { const a = X0+CELL*(i%WIDE), b = Y0+CELL*Math.floor(i/WIDE); x.strokeRect(a+1,b+1,CELL-2,CELL-2); x.fillRect(a+3,b+3,CELL-6,CELL-6); } }
  x.globalAlpha = 0.7; x.strokeRect(X0-2.5,Y0-2.5,CELL*WIDE+5,CELL*HIGH+5); x.globalAlpha = 1;
  const word = (text,y,size = 10,weight) => { x.fillStyle = INK; x.font = sans(size,weight); x.fillText(text,SIDE,y); };
  word(name,75,14,900); if (n!==null) { word('JOCU’',98); number(x,SIDE+34,107,n,1.05,4); } else { word('SCOR',98); number(x,SIDE+41,107,score,1.05,5); } word('RECORD',146); number(x,SIDE+41,155,best,1.05,5); word('NIVEL',194); number(x,SIDE+18,203,level,1.05,2);
  if (lives!==null) for (let i=0;i<3;i++) { x.globalAlpha = i<lives ? 1 : 0.08; x.fillRect(SIDE-20+15*i,238,10,10); } x.globalAlpha = 1; if (says) says.forEach((line,i)=>word(line,268+14*i,11,800));
}
