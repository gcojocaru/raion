// The hour behind the socks (stand-in.js): the history teacher has a lesson at eight. One shopper after the other holds up a sock, and its mate is somewhere in the heap: A D W S go from one to the next, F hands it over. Whoever waits too long looks at their watch, crosses their arms and is gone.
// What is plainly another sock comes back over the counter. Black for navy does not, and nobody hears of that before he is back (world/sock-plan.js). For every right pair there is a leu, once, and whoever missed some can find those on another day.
import * as THREE from 'three';
import { Stock } from './world/stock.js';
import { TALKS } from './world/bazaar-talk.js';
import { LESSON, MARK, TEN, paired } from './world/stall-goods.js';
import * as plan from './world/sock-plan.js';
import { SOCK_SHAPES, hangSock } from './world/socks.js';
import { fromKiosk } from './world/kiosk-goods.js';
import { createStandIn } from './stand-in.js';
import { lei } from './pockets.js';
import { el } from './tools/dom.js';

const { HEAP, LAID, LOOKS, WANTED, WRONG, judge, mark, nextTo, patience } = plan, LINES = TALKS.socks, HELD = 0.14, LIFT = 0.07, SHOWS = 2.4, EDGE = 0.006;
const STEPS = { KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0],KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1] };

export function createSockHour(game,root) {
  const { story,sound } = game, key = textContent => el('kbd',{ textContent }), q = new THREE.Quaternion(), a = new THREE.Vector3(), missing = () => WANTED.filter(look=>!story.has(paired(look))); let hour = null; const state = () => hour.state;
  function drop(g) { if (!g) return; g.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); g.removeFromParent(); }

  // --- What they hold ---
  const sockOf = (look,both) => { const stock = new Stock(state().kiosk.stock.materials,SOCK_SHAPES), g = new THREE.Group(); hangSock(stock,look,[0,0,0],[0,0,0],HELD); if (both) hangSock(stock,both,[0.012,0.004,0.022],[0,0.2,0.06],HELD); stock.build(g); g.name = 'sock in hand'; return g; };
  // They hold it up by the cuff, and then it lies on the counter, beside the heap and in the same light.
  function hand(s,both) { drop(s.sock); s.sock = sockOf(s.wants,both); s.one.character.anchors.rightHand.add(s.sock); s.one.act = 'point'; s.lies = false; }
  function lay(s) { if (s.lies) return; s.lies = true; const k = state().kiosk, [x,y,z] = fromKiosk(k,[LAID.x,k.top+0.01,LAID.z]); s.sock.quaternion.setFromEuler(new THREE.Euler(-Math.PI/2,0,k.turn+Math.PI-0.1,'XYZ')); s.sock.position.set(x,y,z); game.place.root.add(s.sock); }
  function level(s) { const g = s.sock, joint = s.one.character.anchors.rightHand, body = s.one.character.root; if (!g || s.lies) return; g.quaternion.copy(joint.getWorldQuaternion(q)).invert().multiply(body.getWorldQuaternion(q)); g.position.set(-0.01,-0.095,-0.012).add(a.set(0,0.012,-0.02).applyQuaternion(g.quaternion)); }

  // --- The heap ---
  // Around the chosen one is the same frame as around goods (kiosk.js), because one black sock on another does not show.
  const frame = new THREE.Group(), paint = new THREE.MeshBasicMaterial({ color:'#7dea8d',toneMapped:false }); frame.name = 'chosen sock'; for (const [x,z,w,d] of [[0,-0.128,0.186,EDGE],[0,0.128,0.186,EDGE],[-0.09,0,EDGE,0.25],[0.09,0,EDGE,0.25]]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(w,EDGE,d),paint); bar.position.set(x,0,z); frame.add(bar); }
  const heap = () => state().kiosk.wares.heap, list = () => state().lies.map((n,i)=>n<0 ? null : heap().places[i]);
  function frames() { const run = state(), p = run?.part==='serve' && hour.near>0.6 && run.lies[run.chosen]>=0 ? heap().places[run.chosen] : null; if (!p) return frame.removeFromParent(); if (!frame.parent) game.place.root.add(frame); const k = run.kiosk, [x,y,z] = fromKiosk(k,[p.x,k.top+0.018+run.high[run.chosen],p.z]); frame.position.lerp(a.set(x,y,z),frame.position.distanceTo(a)>0.5 ? 1 : 0.35); frame.rotation.y = k.turn; }
  function show(delta) { const run = state(), h = heap(); run.lies.forEach((n,i)=>{ if (n<0) return; const goal = run.part==='serve' && i===run.chosen ? LIFT : 0, now = run.high[i], next = Math.abs(goal-now)<0.0005 ? goal : now+(goal-now)*(1-Math.exp(-14*delta)); if (next===now && run.drawn) return; run.high[i] = next; h.put(n,i,next); }); run.drawn = true; }
  function pick(i) { const run = state(); if (i===run.chosen) return; run.chosen = i; sound.click(false); }
  function give() {
    const run = state(), s = run.all[run.n]; if (s?.part!=='front') return; const n = run.lies[run.chosen]; if (n===undefined || n<0) return; const how = judge(s.wants,HEAP[n]);
    if (how==='no') { s.left -= WRONG; sound.tap(); game.cheer('Nu-i asta!',true); return; }
    run.given++; if (how==='right') run.right.push(s.wants); else run.wrong++; heap().hide(n); run.lies[run.chosen] = -1; if (s.lies) s.sock.removeFromParent(); hand(s,HEAP[n]); s.one.act = undefined; sound.rustle(); hour.leaves(s);
    // The one next to it is at hand.
    const all = list(), from = heap().places[run.chosen]; let best = 0, least = Infinity; all.forEach((p,i)=>{ if (p && Math.hypot(p.x-from.x,p.z-from.z)<least) { least = Math.hypot(p.x-from.x,p.z-from.z); best = i; } }); run.chosen = best;
  }

  return hour = createStandIn(game,root,{
    goods:'socks',last:'4',does:{ does:'stai tu la ciorapi cît îi el la lecție' },lines:LINES,plan,eye:[-0.58,1.72,-0.98],aim:[-0.66,0.98,0.42],fov:56,missing,fits:wares=>!!wares.heap,
    begins:({ wares:{ heap } })=>({ given:0,right:[],wrong:0,lies:heap.order.slice(),high:heap.order.map(()=>0),chosen:8,drawn:false }),
    meets(s) { s.left = patience(state().n); hand(s); },
    serve(s,delta) {
      s.left -= delta; const spent = 1-s.left/patience(state().n); if (s.t>SHOWS) { lay(s); s.one.act = spent>LOOKS[1] ? 'cross' : spent>LOOKS[0] ? 'watch' : 'stand'; }
      if (s.left<=0) { hand(s); game.cheer('N-a mai așteptat!',true); hour.leaves(s); }
    },
    frame(delta) { const run = state(); if (run) { for (const s of run.all) level(s); show(delta); } frames(); },
    frees(s) { drop(s.sock); s.sock = null; },
    tidy({ heap }) { heap?.order.forEach((n,i)=>heap.put(n,i,0)); },
    // What he finds: the money for the right pairs, and a mark for all there are by now.
    counts() {
      const fresh = state().right.filter(look=>!story.has(paired(look))); for (const look of fresh) story.set(paired(look)); if (fresh.length) { sound.jingle(); game.say(`+ ${lei(fresh.length).toLowerCase()}`); } if (!story.has(LESSON)) story.set(LESSON);
      const all = WANTED.length-missing().length; sound.pencil(); game.cheer(`${all} din ${WANTED.length}. Nota ${mark(all)}.`,all<5); const slip = all===WANTED.length ? TEN : MARK; if (!story.has(slip)) story.set(slip);
    },
    closing:() => state().wrong ? LINES.some : missing().length ? null : LINES.all,
    press(e) { const way = STEPS[e.code]; if (way) { if (!e.repeat) pick(nextTo(list(),state().chosen,...way)); return true; } if (['KeyF','Enter','Space'].includes(e.code)) { if (!e.repeat) give(); return true; } return false; },
    now:() => state().given,
    draw(root) { const { given,wanted } = state(); root.replaceChildren(el('h3',{ textContent:'Caută perechea' }),el('strong',{ textContent:`Perechi: ${given} din ${wanted.length}` }),el('footer',{},key('A'),key('D'),key('W'),key('S'),'alege',key('F'),'dă-i-l',key('Esc'),'ajunge')); }
  });
}
