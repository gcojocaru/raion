// The calculator from the bazaar. It is taken out of the inventory like the Brick Game, lies over the right of the picture and has the keys until it goes back. It runs on light alone: whoever stands in a blackout has nothing to count with, unless a torch shines.
import { KEYS, crystal, drawFace, keyAt } from './world/electrics.js';
import { CALC, bought } from './world/stall-goods.js';

const MANY = 8, WIDE = 300, HIGH = 520;
// A number as it stands on eight digits, or `E` for one that does not fit.
export function digits(v) {
  if (!Number.isFinite(v) || Math.abs(v)>=10**MANY) return 'E'; const whole = String(Math.trunc(Math.abs(v))).length, text = Math.abs(v).toFixed(Math.max(0,MANY-whole)), cut = text.includes('.') ? text.replace(/0+$/,'').replace(/\.$/,'') : text; return (v<0 && Number(cut) ? '-' : '')+cut;
}
const DO = { '+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,'÷':(a,b)=>b ? a/b : NaN };
export const blank = () => ({ shown:'0',held:null,op:null,fresh:true });
// Counts as every cheap one does: from left to right, whatever comes first in school.
export function pressed(s,key) {
  if (key==='C') return blank(); if (s.shown==='E') return s; const now = Number(s.shown), show = (v,more) => ({ ...s,...more,shown:digits(v) });
  if (/^\d$/.test(key)) { if (s.fresh) return { ...s,shown:key,fresh:false }; return s.shown.replace(/\D/g,'').length>=MANY ? s : { ...s,shown:s.shown==='0' ? key : s.shown+key }; }
  if (key==='.') return s.fresh ? { ...s,shown:'0.',fresh:false } : s.shown.includes('.') ? s : { ...s,shown:s.shown+'.' };
  if (key==='±') return show(-now,{}); if (key==='√') return show(Math.sqrt(now),{ fresh:true }); if (key==='%') return show(s.op==='+' || s.op==='−' ? s.held*now/100 : now/100,{ fresh:true });
  const sum = s.op && !(s.fresh && key!=='=' && s.waits) ? DO[s.op](s.held,now) : now; return key==='=' ? show(sum,{ held:null,op:null,fresh:true,waits:false }) : show(sum,{ held:sum,op:key,fresh:true,waits:true });
}
const TYPED = { Enter:'=','=':'=','+':'+','-':'−','*':'×',x:'×','/':'÷',':':'÷',',':'.','.':'.','%':'%',Backspace:'C',Delete:'C',c:'C' };
export const keyOf = e => /^\d$/.test(e.key) ? e.key : TYPED[e.key];

export function createCalculator(game,canvas) {
  const { story,sound } = game, ctx = canvas.getContext('2d'), has = () => story.has(bought(CALC)); let on = false, s = blank(), power = 0, down = {}, held = null, drawn = '';
  function press(key) { if (!key || power<0.6) return; down[key] = 1; sound.click(true); s = pressed(s,key); if (s.waits && /^[\d.]$/.test(key)) s = { ...s,waits:false }; }
  function open() { if (on || !has() || game.mode!=='walk' || game.talking) return; on = true; canvas.hidden = false; drawn = ''; game.held.clear(); sound.click(false); game.focus(); }
  function close() { if (!on) return; on = false; canvas.hidden = true; held = null; sound.click(true); }
  const under = e => { const x = e.offsetX/canvas.clientWidth*WIDE, y = e.offsetY/canvas.clientHeight*HIGH; for (const [r,row] of KEYS.entries()) for (const [k,key] of row.entries()) { const [a,b,w,h] = keyAt(r,k); if (Math.abs(x-a)<w/2+4 && Math.abs(y-b)<h/2+6) return key; } };
  canvas.onpointerdown = e => { e.preventDefault(); held = under(e) ?? null; press(held); }; canvas.onpointerup = canvas.onpointercancel = () => { held = null; };
  return {
    get on() { return on; },get shown() { return power<0.6 ? '' : s.shown; },open,close,press,has,
    key(e) { if (!on) return false; if (e.key==='Escape') { close(); return true; } if (e.code==='KeyI') { close(); return false; } if (e.code==='KeyM' || e.code==='KeyL') return false; if (!e.repeat) press(keyOf(e)); return true; },
    // `lit` is whether there is any light to run on. What was counted is gone once it is dark.
    step(delta,{ lit }) {
      power = Math.max(0,Math.min(1,power+(lit ? 2.5 : -1.4)*delta)); if (!power) s = blank(); if (!on) return; if (game.mode!=='walk' || game.talking || !has()) return close(); for (const k in down) if (k!==held) { down[k] -= 7*delta; if (down[k]<=0) delete down[k]; }
      const k = canvas.clientWidth*Math.min(2,devicePixelRatio)/WIDE, now = [k,s.shown,s.op,power.toFixed(1),...Object.entries(down).map(([a,b])=>a+b.toFixed(1))].join(); if (!k || now===drawn) return; drawn = now; const w = Math.round(WIDE*k), h = Math.round(HIGH*k); if (canvas.width!==w || canvas.height!==h) { canvas.width = w; canvas.height = h; }
      ctx.setTransform(k,0,0,k,0,0); ctx.clearRect(0,0,WIDE,HIGH); drawFace(ctx,down); if (!power) return; ctx.globalAlpha = power; const minus = s.shown[0]==='-', text = s.shown.replace('-',''), wide = text.replace('.','').length*13*(46/18); crystal(ctx,text,262-wide,98,46,'#1a1f18','#9ca68f'); if (minus) crystal(ctx,'-',262-wide-34,98,46,'#1a1f18'); if (s.op) { ctx.fillStyle = '#1a1f18'; ctx.font = '700 18px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(s.op,32,92); } ctx.globalAlpha = 1;
    }
  };
}
