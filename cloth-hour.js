// The scissors at the oilcloth (stand-in.js): she goes across for a glass of tea, and the player cuts. Everybody has a slip on which stands how much, and what for. F, held, pulls the cloth off the roll and along the metre on the counter; A and D then move it a little; F, held again, cuts, and A and D keep the scissors straight, because cloth pulls to one side.
// What is right (world/cloth-plan.js) is a leu, once. A window takes a palm more, as she says herself, and nothing on the page says so. What is crooked or too short goes into the carton, and there is another day for it.
import * as THREE from 'three';
import { Stock } from './world/stock.js';
import { TALKS } from './world/bazaar-talk.js';
import { ORDERS, cut as cutOf, palm } from './world/stall-goods.js';
import * as plan from './world/cloth-plan.js';
import { CLOTH_SHAPES, clothRoll, rowAt, rowOf, slip } from './world/oilcloth.js';
import { fromKiosk } from './world/kiosk-goods.js';
import { createStandIn } from './stand-in.js';
import { lei } from './pockets.js';
import { el } from './tools/dom.js';

const { LEAST, NUDGES, PULLS, TABLE, judge, measure, steer } = plan, LINES = TALKS.oilcloth, SLIP = { x:0.02,z:0.392 }, GRIP = [0,0.04,0.05], SHOWS = 1.5, WAITS = 0.5, ROLLS = 0.9, SNIPS = 2.1;
const SAYS = { right:'Drept!',palm:'Drept!',short:'Prea scurt!',long:'Prea lung!',crooked:'Strîmb!' }, FINE = ['right','palm'], USE = ['KeyF','Enter','Space'], LEFT = ['KeyA','ArrowLeft'], RIGHT = ['KeyD','ArrowRight'];

export function createClothHour(game,root) {
  const { story,sound } = game, key = textContent => el('kbd',{ textContent }), down = new Set(), q = new THREE.Quaternion(), missing = () => ORDERS.filter(o=>!story.has(cutOf(o.n))); let hour = null; const state = () => hour.state, strip = () => state().kiosk.wares.strip;
  const drop = g => { if (!g) return; g.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); g.removeFromParent(); }, any = codes => codes.some(c=>down.has(c)), way = () => any(RIGHT)-any(LEFT);

  // --- What they hold: the slip, which then lies on the counter, and at last their piece ---
  const made = draw => { const stock = new Stock(state().kiosk.stock.materials,CLOTH_SHAPES), g = new THREE.Group(); draw(stock); stock.build(g); return g; }, holds = (s,g) => { drop(s.has); s.has = g; s.lies = false; s.one.character.anchors.rightHand.add(g); };
  function level(s) { const g = s.has; if (!g || s.lies) return; g.quaternion.copy(s.one.character.anchors.rightHand.getWorldQuaternion(q)).invert().multiply(s.one.character.root.getWorldQuaternion(q)); }
  function lay(s) { if (s.lies) return; const k = state().kiosk, g = s.has; s.lies = true; g.position.set(...fromKiosk(k,[SLIP.x,k.top+0.004-GRIP[2],SLIP.z-GRIP[1]])); g.quaternion.setFromEuler(new THREE.Euler(Math.PI/2,k.turn,0,'YXZ')); game.place.root.add(g); s.one.act = 'stand'; }

  function next(run,s) { run.phase = 'pull'; run.long = 0.04; run.speed = 0; run.cut = null; run.path = []; run.off = 0; run.at = 0; run.fresh = !down.size; strip().set(s.wants.look); }
  function comes(run,s) {
    const mean = run.path.reduce((a,b)=>a+b,0)/run.path.length, long = run.long+mean, how = judge(s.wants,long,run.off); run.how = how; run.phase = 'done'; run.at = 0; const fine = FINE.includes(how); game.cheer(SAYS[how],!fine); if (fine) { run.fine.push(s.wants.n); if (how==='palm') run.palms.push(s.wants.n); } else sound.tap();
  }
  function serve(s,delta) {
    const run = state(), use = any(USE); run.at += delta; if (s.t>SHOWS) lay(s); if (!use) run.fresh = true;
    if (run.phase==='pull') {
      const pulls = use && run.fresh; run.speed += ((pulls ? PULLS : 0)-run.speed)*(1-Math.exp(-9*delta)); const was = run.long; run.long = Math.min(TABLE.most,run.long+run.speed*delta); if (pulls && Math.floor(run.long/0.17)!==Math.floor(was/0.17)) sound.unroll(0.35,true);
      if (!use && run.long>LEAST && run.speed<0.03) { run.phase = 'set'; run.at = 0; run.fresh = true; sound.click(false); }
    } else if (run.phase==='set') { run.speed = 0; run.long = Math.max(LEAST,Math.min(TABLE.most,run.long+NUDGES*way()*delta)); if (use) { run.phase = 'cut'; run.at = 0; run.cut = { x:0,z:TABLE.near,lean:0,t:0 }; } }
    else if (run.phase==='cut') {
      const { cut } = run; if (use) { const was = Math.floor(cut.t*SNIPS), from = Math.max(0,rowOf(cut.z)+1); steer(cut,run.n,way(),delta); if (!run.path.length) run.path[0] = 0; for (let j=from;j<=rowOf(cut.z) && rowAt(j)<=TABLE.far+1e-6;j++) run.path[j] = cut.x; run.off = Math.max(run.off,Math.abs(cut.x)); if (Math.floor(cut.t*SNIPS)!==was) sound.snip(); }
      if (cut.z>=TABLE.far) comes(run,s);
    } else if (run.phase==='done' && run.at>WAITS+ROLLS) {
      drop(s.has); s.has = null; const { look } = s.wants; if (FINE.includes(run.how)) { const g = made(stock=>clothRoll(stock,look,[0,0,0],0.67,0.055,0.12)); g.position.set(0,-0.03,0); holds(s,g); } sound.rustle(); run.phase = 'gone'; hour.leaves(s);
    }
  }
  // What lies on the counter now.
  function draw(run) {
    if (!run.phase || run.part!=='serve' && run.phase!=='gone') return; const { cut } = run, wide = run.phase==='cut' ? 0.05+0.17*Math.abs(Math.sin(Math.PI*cut.t*SNIPS)) : 0.05, t = run.phase==='done' ? run.at-WAITS : -1, rolled = run.phase==='gone' ? 1 : Math.max(0,Math.min(1,t/ROLLS));
    strip().pose({ long:run.long,cut,path:run.path,rolled:rolled*rolled*(3-2*rolled),waves:0.02*Math.min(1,run.speed/PULLS),open:wide }); if (rolled>0 && !run.crackled) { run.crackled = true; sound.unroll(ROLLS,true); } if (run.phase==='pull') run.crackled = false;
  }

  return hour = createStandIn(game,root,{
    goods:'oilcloth',last:'3',does:{ does:'taie tu cleionca cît bea ea un ceai' },lines:LINES,plan,eye:[-0.36,1.86,-0.86],aim:[-0.37,1.03,0.1],fov:58,missing,fits:wares=>!!wares.strip,
    begins:()=>({ fine:[],palms:[],phase:null,long:0.04,speed:0,cut:null,path:[],off:0,at:0 }),
    meets(s) { const g = made(stock=>slip(stock,s.wants.n,[0,GRIP[1],-GRIP[2]],[0,Math.PI,0])); holds(s,g); s.one.act = 'point'; next(state(),s); },
    serve,frame() { const run = state(); if (!run) return; for (const s of run.all) level(s); draw(run); },
    frees(s) { drop(s.has); s.has = null; },
    tidy({ strip }) { down.clear(); strip?.rests(); },
    counts() {
      const run = state(), fresh = run.fine.filter(n=>!story.has(cutOf(n))); for (const n of fresh) { story.set(cutOf(n)); if (run.palms.includes(n)) story.set(palm(n)); } if (fresh.length) { sound.jingle(); game.say(`+ ${lei(fresh.length).toLowerCase()}`); }
      const all = ORDERS.length-missing().length; game.cheer(`${all} din ${ORDERS.length}`,all<4);
    },
    closing:() => missing().length ? null : ORDERS.every(o=>!o.window || story.has(palm(o.n))) ? LINES.palm : LINES.exact,
    press(e) { if (![...USE,...LEFT,...RIGHT].includes(e.code)) return ['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code); down.add(e.code); return true; },lets(e) { if (e) down.delete(e.code); else down.clear(); },
    now:() => [state().phase,state().n,state().fine.length].join(),
    draw(root) {
      const run = state(), s = run.all[run.n], cutting = run.phase==='cut', { cm,window } = s?.wants ?? {}; root.replaceChildren(el('h3',{ textContent:s?.part==='front' ? `${measure(cm)}, ${window ? 'geam' : 'masă'}` : 'La metru' }),el('strong',{ textContent:`Tăiate: ${run.fine.length} din ${run.wanted.length}` }),
        el('footer',{},...(run.phase==='pull' ? [key('F'),'ține apăsat – tragi'] : run.phase==='set' ? [key('A'),key('D'),'potrivești',key('F'),'ține apăsat – tai'] : cutting ? [key('F'),'tai',key('A'),key('D'),'ții drept'] : []),key('Esc'),'ajunge'));
    }
  });
}
