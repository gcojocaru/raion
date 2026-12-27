// The race on the screen of a small electronic game, as every yard had one: the notes of tap.js fall down three lanes, each over its own button. Tins for A and D, and puddles for the space bar.
import { LEAD, SLOT, FIRST, HIT } from './tap.js';

const W = 540, H = 300, INK = '#20261c', RED = '#d4512c', LANES = [156,384,270], NAMES = ['A','D','SPACE'], LINE = 178, SKY = 20, FLOOR = 212, SPLASH = 0.4;
// The seven strokes of a digit, and which of them each digit lights.
export const LIT = [0x77,0x24,0x5d,0x6d,0x2e,0x6b,0x7b,0x25,0x7f,0x6f], BARS = [[1,0,9,0],[0,1,0,9],[10,1,10,9],[1,10,9,10],[0,11,0,19],[10,11,10,19],[1,20,9,20]];

export function createHandheld(canvas) {
  const x = canvas.getContext('2d'), down = [0,0,0], caught = []; let slip = 0, clock = 0;
  const line = (...points) => { x.beginPath(); points.forEach(([a,b],i)=>x[i ? 'lineTo' : 'moveTo'](a,b)); x.stroke(); };
  const box = (px,py,w,h,r) => { x.beginPath(); x.roundRect(px-w/2,py-h/2,w,h,r); };
  function tin(px,py) { x.fillStyle = x.strokeStyle = INK; x.lineWidth = 3.5; box(px,py,40,32,7); x.stroke(); x.fillRect(px-20,py-4,40,11); x.lineWidth = 2; line([px-15,py-10],[px+15,py-10]); }
  function pool(px,py) { x.fillStyle = INK; x.beginPath(); x.ellipse(px,py+7,42,9,0,0,7); x.fill(); for (const [a,b] of [[-14,-8],[13,-12]]) { x.beginPath(); x.moveTo(px+a,py+b-9); x.quadraticCurveTo(px+a+9,py+b+4,px+a,py+b+5); x.quadraticCurveTo(px+a-9,py+b+4,px+a,py+b-9); x.fill(); } }
  // The runner in the corner: a leg for every beat, and both apart in the air.
  function man(px,beat,high) {
    const y = FLOOR-12-26*high, s = beat%2 ? 1 : -1, legs = high ? [[-17,-8],[17,-8]] : [[13*s,-1],[-14*s,-11]]; x.strokeStyle = x.fillStyle = INK; x.lineCap = x.lineJoin = 'round';
    x.lineWidth = 7; for (const [a,b] of legs) line([px,y-32],[px+0.75*a,y-17],[px+a-(a>0 ? 4 : 0),y+b]); x.lineWidth = 14; line([px,y-38],[px+3,y-55]); x.lineWidth = 5.5; line([px+3,y-56],[px+13*s,y-46],[px+20*s,y-(high ? 66 : 54)]); line([px+3,y-56],[px-12*s,y-46],[px-17*s,y-(high ? 66 : 38)]);
    x.beginPath(); x.arc(px+5,y-73,8,0,7); x.fill(); x.fillRect(px-4,y-82,21,5);
  }
  function digits(px,py,n) {
    x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = 3.6; [Math.floor(n/10)%10,n%10].forEach((d,i)=>BARS.forEach(([a,b,c,e],k)=>{ x.globalAlpha = LIT[d]>>k&1 && (i || n>9) ? 1 : 0.07; line([px-20+23*i+1.5*a,py+1.5*b],[px-20+23*i+1.5*c,py+1.5*e]); })); x.globalAlpha = 1;
  }
  function lanes(delta,taps,falling,now,waiting,blink,calm) {
    x.strokeStyle = INK; x.lineWidth = 2; for (const px of [99,213,327,441]) { x.globalAlpha = px===99 || px===441 ? 0.8 : 0.25; line([px,0],[px,H]); } x.globalAlpha = 1;
    // Where to catch them: a line across, with a place for each that fills when it is time.
    x.lineWidth = 3; for (const l of [0,1,2]) { x.globalAlpha = now(l) ? 0.3 : 0.1; x.fillStyle = INK; box(LANES[l],LINE,l===2 ? 104 : 62,46,12); x.fill(); x.globalAlpha = 0.75; x.stroke(); } x.globalAlpha = 1;
    if (waiting) { x.fillStyle = INK; x.font = '800 40px system-ui,sans-serif'; if (blink) x.fillText('STAI…',W/2,72); x.font = '700 15px system-ui,sans-serif'; x.fillText(waiting,W/2,116); }
    for (const [l,t,missed] of falling) { if (t>LEAD) continue; const py = LINE-(LINE-SKY)*t/LEAD; x.globalAlpha = missed ? 0.25 : 1; (l===2 ? pool : tin)(LANES[l],py); } x.globalAlpha = 1;
    for (const c of caught) { c.age += delta; const u = Math.min(1,c.age/SPLASH), px = LANES[c.key], w = (c.key===2 ? 104 : 62)+(calm ? 0 : 26*u); x.globalAlpha = 1-u; x.lineWidth = c.just ? 7 : 3.5; box(px,LINE,w,46+(calm ? 0 : 22*u),14); x.stroke(); }
    x.globalAlpha = 1; while (caught[0]?.age>=SPLASH) caught.shift();
    x.lineWidth = 3; line([26,FLOOR-9],[92,FLOOR-9]); man(58,waiting ? 0 : Math.max(0,Math.floor((taps.clock-FIRST)/SLOT)),taps.high===null ? 0 : taps.high/0.45); digits(484,34,taps.streak); x.fillStyle = INK; x.font = '700 12px system-ui,sans-serif'; x.fillText('LA RÎND',484,84);
  }
  // Who won, how long it took and how many were caught.
  function over({ win,time,best },share,blink) {
    x.fillStyle = INK; x.font = '800 32px system-ui,sans-serif'; if (blink || !win) x.fillText(win ? 'ZGUȘONCA-I A TA!' : 'VITALIK A FOST PRIMU’!',W/2,54); x.lineWidth = 2; x.strokeStyle = INK; line([50,82],[W-50,82]);
    [['TIMP',time.toFixed(1)],['PRINSE',Math.round(100*share)+'%'],['RECORD',best===null ? '–' : best.toFixed(1)]].forEach(([name,value],i)=>{ const px = 120+150*i; x.font = '700 13px system-ui,sans-serif'; x.fillText(name,px,104); x.font = '800 30px system-ui,sans-serif'; x.fillText(value,px,132); });
    x.font = '700 16px system-ui,sans-serif'; x.fillText('R – ÎNCĂ O DATĂ',W/2,180);
  }
  return {
    // A key went down, 0 for A, 1 for D and 2 for the space bar, and this came of it.
    press(key,how) { down[key] = 1; if (how==='slip') slip = 1; else if (how) caught.push({ key,age:0,just:how!=='good' }); },
    // Before a run it says to wait, and for what (`waiting`), and after it `result` is { win, time, best } until somebody leaves or runs again.
    draw(delta,taps,{ waiting,result,calm }) {
      clock += delta; const idle = waiting || !!result, blink = calm || clock%0.8<0.5;
      const { width } = canvas.getBoundingClientRect(), k = width*Math.min(2,devicePixelRatio)/W; if (!k) return; if (canvas.width!==Math.round(W*k)) { canvas.width = Math.round(W*k); canvas.height = Math.round(H*k); }
      slip = Math.max(0,slip-5*delta); for (const l of [0,1,2]) down[l] = Math.max(0,down[l]-7*delta);
      // Everything on its way, as [lane, seconds until it has to be caught, whether it was missed].
      const falling = idle ? [] : taps.notes.filter(n=>n.done!=='hit' && !n.off).map(n=>[n.leg,n.at-taps.clock,!!n.done]); if (!idle && taps.water!==null) falling.push([2,taps.water,false]);
      const now = lane => falling.some(([l,t,missed])=>l===lane && !missed && Math.abs(t)<HIT);
      x.setTransform(k,0,0,k,0,0); x.clearRect(0,0,W,H); x.textAlign = 'center'; x.textBaseline = 'middle';
      // The case: brushed metal, a dark frame, and a button under each lane.
      const metal = x.createLinearGradient(0,0,0,H); metal.addColorStop(0,'#d8d4c8'); metal.addColorStop(0.5,'#b5b1a5'); metal.addColorStop(1,'#8d897e'); x.fillStyle = metal; box(W/2,H/2,W-2,H-2,26); x.fill(); x.strokeStyle = '#4a473f'; x.lineWidth = 2; x.stroke();
      x.fillStyle = '#23262a'; box(W/2,113,W-24,206,14); x.fill();
      for (const l of [0,1,2]) {
        const w = l===2 ? 124 : 58, h = l===2 ? 42 : 58, py = 256, sunk = 4*down[l], due = now(l); x.fillStyle = '#5c584e'; box(LANES[l],py+2,w+12,h+10,34); x.fill(); x.fillStyle = '#7a2a14'; box(LANES[l],py+3,w,h,29); x.fill();
        x.fillStyle = due ? '#ff8a4d' : RED; box(LANES[l],py-3+sunk,w,h,29); x.fill(); if (due) { x.strokeStyle = '#ffe2b8'; x.lineWidth = 4; x.stroke(); } x.fillStyle = '#fff'; x.font = `800 ${l===2 ? 19 : 30}px system-ui,sans-serif`; x.fillText(NAMES[l],LANES[l],py-2+sunk);
      }
      // The screen. With the second wind its light comes on, and a slip makes it blink.
      x.save(); box(W/2,113,W-40,190,6); x.clip(); x.fillStyle = result ? result.win ? '#e6b95c' : '#98a08a' : taps.wind && !waiting ? '#e6b95c' : slip>0.5 ? '#98a08a' : '#b4bca2'; x.fillRect(0,0,W,H); if (slip && !calm) x.translate(2*Math.sin(30*slip),0);
      if (result) over(result,taps.share,blink); else lanes(delta,taps,falling,now,waiting,blink,calm); x.restore();
      const glass = x.createLinearGradient(20,18,220,208); glass.addColorStop(0,'#ffffff2e'); glass.addColorStop(0.5,'#ffffff00'); x.fillStyle = glass; x.fillRect(20,18,W-40,190); x.strokeStyle = '#0006'; x.lineWidth = 3; box(W/2,113,W-42,188,6); x.stroke();
    }
  };
}
