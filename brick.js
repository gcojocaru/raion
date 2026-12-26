// Playing with the Brick Game from the bazaar: it is taken out of the inventory, lies over the right of the picture and has the keys until it goes back. The rules are in brick-rules.js, how it looks in brick-case.js.
// The yard goes on meanwhile, and whoever speaks to the hero makes him put it away.
import { GAMES, MANY, HIGH, chosen } from './brick-rules.js';
import { BUTTONS, CASE, drawCase, drawScreen } from './brick-case.js';
import { BRICK, bought } from './world/stall-goods.js';

const KEYS = { KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',Space:'fire',Enter:'pause',KeyF:'pause' }, SAVED = 'raion-brick', AGAIN = [0.22,0.075], CURTAIN = 0.9;
export function bestOf(text) { try { const all = JSON.parse(text) ?? {}; return Object.fromEntries(GAMES.map(({ id })=>[id,Number.isInteger(all[id]) && all[id]>0 ? all[id] : 0])); } catch { return bestOf('{}'); } }

export function createBrick(game,canvas,random = Math.random) {
  const { story,sound,store } = game, down = {}, sunk = {}, best = bestOf(store.get(SAVED));
  // `phase`: choosing, playing, paused, falling (the screen fills up), or over.
  let on = false, n = 1, phase = 'choosing', s = null, clock = 0, due = 0, fall = 0;
  const ctx = canvas.getContext('2d'), now = () => chosen(n).game, has = () => story.has(bought(BRICK));
  const fast = () => !now().held && !!(down.fire || phase==='playing' && now().id==='race' && down.up);
  function start() { const { game:one,level } = chosen(n); s = one.start(level,random); phase = 'playing'; due = 0; sound.beep('start'); }
  function hear() { if (s.heard) sound.beep(s.heard); s.heard = null; }
  function lost() { phase = 'falling'; fall = 0; const { id } = now(); if (s.score>best[id]) { best[id] = s.score; store.set(SAVED,JSON.stringify(best)); s.record = true; } }
  function press(key) {
    sunk[key] = 1; if (key==='away') return close();
    if (phase==='choosing') { const by = { left:-1,right:1,up:3,down:-3 }[key]; if (by) { n = (n-1+by+MANY)%MANY+1; sound.beep('move'); } else start(); }
    else if (phase==='over') { if (key==='fire' || key==='pause') { phase = 'choosing'; sound.beep('move'); } }
    else if (phase==='paused') { if (key==='fire' || key==='pause') { phase = 'playing'; sound.beep('move'); } }
    else if (phase==='playing') { if (key==='pause') { phase = 'paused'; sound.beep('move'); } else { now().press(s,key); hear(); } }
  }
  const hold = key => { if (key in down) return; down[key] = 0; press(key); }, letGo = key => { delete down[key]; }, free = () => { for (const key in down) delete down[key]; };
  function open() { if (on || !has() || game.mode!=='walk' || game.talking) return; on = true; canvas.hidden = false; phase = s && phase==='playing' ? 'paused' : phase==='falling' ? 'over' : phase; free(); game.held.clear(); sound.click(false); game.focus(); }
  function close() { if (!on) return; on = false; canvas.hidden = true; if (phase==='playing') phase = 'paused'; free(); sound.click(true); }
  // With the mouse one presses what one sees.
  let held = null; const under = e => { const x = e.offsetX/canvas.clientWidth*CASE[0], y = e.offsetY/canvas.clientHeight*CASE[1]; return BUTTONS.find(([,a,b,size])=>Math.hypot(x-a,y-b)<size+5)?.[0]; };
  canvas.onpointerdown = e => { e.preventDefault(); held = under(e) ?? null; if (held) { canvas.setPointerCapture(e.pointerId); hold(held); } }; canvas.onpointerup = canvas.onpointercancel = () => { if (held) letGo(held); held = null; };
  function draw(calm) {
    const k = canvas.clientWidth*Math.min(2,devicePixelRatio)/CASE[0]; if (!k) return; const w = Math.round(CASE[0]*k), h = Math.round(CASE[1]*k); if (canvas.width!==w || canvas.height!==h) { canvas.width = w; canvas.height = h; }
    ctx.setTransform(k,0,0,k,0,0); drawCase(ctx,sunk); const { game:one,level } = chosen(n), blink = !calm && clock%0.4>0.27, slow = calm || clock%1<0.65, name = one.name;
    if (phase==='choosing') return drawScreen(ctx,{ cells:one.cells(one.still()),name,number:n,best:best[one.id],level,says:slow ? ['A D – alegi','SPACE'] : ['A D – alegi',''] });
    drawScreen(ctx,{ cells:phase==='over' ? [] : one.cells(s,phase==='playing' && blink),rows:phase==='falling' ? Math.ceil(HIGH*Math.min(1,fall/CURTAIN)) : 0,name,score:s.score,best:best[one.id],level:s.level,lives:s.lives ?? null,
      says:phase==='paused' ? slow ? ['PAUZĂ'] : [''] : phase==='over' ? [s.record ? 'RECORD!' : 'GATA','SPACE'] : null });
  }
  return {
    get on() { return on; },get state() { return { phase,n,best:{ ...best },...s }; },open,close,has,
    // Whether the key was meant for it. The sound goes on and off as always, and I puts it back and opens the inventory.
    key(e) { if (!on) return false; if (e.key==='Escape') { close(); return true; } if (e.code==='KeyI') { close(); return false; } if (e.code==='KeyM') return false; const key = KEYS[e.code]; if (key && !e.repeat) hold(key); return true; },
    up(e) { const key = KEYS[e.code]; if (key) letGo(key); },
    // Whoever looks at another window finds it waiting.
    rest() { free(); if (phase==='playing') phase = 'paused'; },
    step(delta) {
      if (!on) return; if (game.mode!=='walk' || game.talking || !has()) return close(); clock += delta; const one = now();
      for (const { 0:key } of BUTTONS) sunk[key] = key in down ? 1 : Math.max(0,(sunk[key] ?? 0)-8*delta);
      if (phase==='falling' && (fall += delta)>CURTAIN+0.25) phase = 'over';
      if (phase==='playing') {
        // A tank goes on while the key is down. In the other games one press is one turn.
        if (one.held) for (const key in down) if (key!=='pause' && (down[key] += delta)>AGAIN[0]) { down[key] -= AGAIN[1]; one.press(s,key); hear(); }
        for (due += Math.min(delta,0.25);phase==='playing' && due>=one.every(s,fast());) { due -= one.every(s,fast()); one.tick(s,random,fast()); hear(); if (s.over) lost(); }
      }
      draw(game.calm.matches);
    }
  };
}
