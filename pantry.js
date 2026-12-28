// What the lady with the pickles sells, at home in flat 79. The cucumbers stand on the sill of the kitchen and one fishes them out by hand, each a little deeper than the one before. The tea mushroom on the sill of the bedroom wants sweet tea from the kettle (kettle.js): it lies at the bottom until it gets some, and grows a layer with each. When a door slams it sulks and sinks, and one can drink a glass of what it makes. The bottle on the sill says lemonade. The recipe hangs beside the stove.
import * as THREE from 'three';
import { CHERRY, CUCUMBER, CUCUMBERS, EMPTY, LAYERS, LEMONADE, MUSHROOM, RETURNED, SHEET_HOME, SIPPED, atHome, bought, crunched, grown } from './world/stall-goods.js';
import { MUSHROOM_AT, OIL_AT, PICKLES_AT, RECIPE_AT, place, sillAt } from './world/flat-plan.js';
import { BIG } from './world/pickles.js';
import { DOOR } from './world/pickle-plan.js';
import { HOME } from './world/stair-plan.js';
import { createCloseup, inWorld } from './closeup.js';
import { turnTo } from './walk.js';
import { FEELS } from './spares.js';

const glide = t => t*t*(3-2*t), part = (v,a,b) => Math.max(0,Math.min(1,(v-a)/(b-a))), mix = (a,b,k) => a+(b-a)*k;
// Seconds, from the hand that goes out to the last bite; the last cucumber holds the hand back for a while longer.
export const FISH = 4.6, STUCK = 1.6, DRINK = 3, SIP = 2.6, SULKS = 9;
// How deep his hand goes for the `n`th, 0 to 5: 1 is in the neck of the jar, 2 is the bottom.
export const deepFor = n => 1.1+0.18*n;
// Where the hand is, `t` seconds after F.
export function hand(n,t) { const stuck = n===CUCUMBERS-1 ? STUCK : 0, down = deepFor(n), wriggle = stuck ? 0.1*Math.sin(9*t)*part(t,1.2,1.5)*(1-part(t,1.2+stuck-0.2,1.2+stuck)) : 0; return t<1.2 ? down*glide(part(t,0.35,1.2)) : down*(1-glide(part(t,1.2+stuck,2+stuck)))+wriggle; }
const CRUNCH = ['Crocănește. Se aude pînă la vecini.','Încă unu’.','Pînă la încheietură.','Pînă la cot, aproape.','Ăsta-i cu usturoi.','O ieșit și mîna, și castravetele.'], GLASSES = ['Acru. Și parcă te pișcă de limbă.','Încă un păhar. Îi vie, da’ nu se supără.','Amu și eu nu știu ce-i.'];
// How the jar leans towards him, and how far to its left he stands, for the right hand.
const LEANS = 0.55, ASIDE = 0.06;

export function createPantry(game,kettle,torch) {
  const { story,sound,walker,hero } = game, close = createCloseup(0.6), has = id => story.has(id), here = w => has(atHome(w)), mine = w => has(bought(w)) && !here(w), a = new THREE.Vector3(), q = new THREE.Quaternion(), b = new THREE.Vector3();
  const eaten = () => { let n = 0; while (n<CUCUMBERS && has(crunched(n+1))) n++; return n; }, fed = () => { let n = 0; while (n<LAYERS && has(grown(n+1))) n++; return n; };
  let doing = null, glasses = 0, high = null, sulks = 0, jolt = { t:99,much:0 }, far = null;
  const sees = ({ a,b },reach,much = 0.93) => { const [x,z] = place(a,b), dx = x-walker.x, dz = z-walker.z, far = Math.hypot(dx,dz); return far<reach && (far<0.3 || -(dx*Math.sin(game.yaw)+dz*Math.cos(game.yaw))/far>much); };
  const begin = (what,long,more) => { doing = { what,long,t:0,...more }; }, put = (w,nth) => () => { story.set(atHome(w)); sound.settle('glass',nth); };
  // The way one faces at a window, and what is to one's right there.
  const [x0,z0] = place(0,0), [x1,z1] = place(0,1), facing = Math.atan2(x0-x1,z0-z1);
  const JAR = { does:'pune borcanu’ pe pervaz',act:put(CUCUMBER,1) }, FISHES = { does:'pescuiești un castravete',act() { const [x,z] = place(PICKLES_AT.a-ASIDE,PICKLES_AT.b-0.4); begin('fish',FISH+(eaten()===CUCUMBERS-1 ? STUCK : 0),{ n:eaten(),from:{ x:walker.x,z:walker.z },to:{ x,z },heard:0 }); if (!eaten()) sound.pops(); } }, TAKE = { does:'ia borcanu’ gol',act() { story.set(EMPTY); sound.settle('glass',2); } };
  const SILL = { does:'pune ciuperca pe pervaz',act:put(MUSHROOM,3) }, FEED = { does:'dă-i ceai dulce',act() { kettle.feed(MUSHROOM_AT,BIG.h+0.045,()=>{ story.set(grown(fed()+1)); high = null; sulks = 0; game.cheer(['S-a ridicat!','Încă un strat.','Crește.','Îi mai mare ca farfuria.','Mai mult nu încape. Amu trebuie dată la vecini.'][fed()-1] ?? 'Crește.'); }); } }, GLASS = { does:'bei un păhar de la ciupercă',act() { begin('glass',DRINK); sound.trickle(0.7); } };
  const BOTTLE = { does:'pune butîlca pe pervaz',act:put(LEMONADE,4) }, LEMON = { does:'bea limonada',act() { begin('oil',SIP); sound.pops(); } }, HANG = { does:'atîrnă foaia lîngă aragaz',act() { story.set(SHEET_HOME); sound.paper(false); } }, READ = { does:'citești foaia',act() { begin('sheet',Infinity); sound.paper(true); } }, BACK = { does:'dai borcanu’ înapoi',act() { story.set(RETURNED); sound.settle('glass',2); sound.rustle(); game.cheer('Un leu pentru borcan.'); } };
  function find() {
    if (doing || !game.flat || kettle.on) return null; const kitchen = sillAt(walker,game.yaw);
    if (kitchen && mine(CUCUMBER)) return JAR; if (kitchen && mine(LEMONADE)) return BOTTLE;
    if (here(CUCUMBER) && !has(EMPTY) && sees(PICKLES_AT,1.1)) return eaten()<CUCUMBERS ? FISHES : TAKE; if (here(LEMONADE) && !has(SIPPED) && sees(OIL_AT,1.1)) return LEMON;
    if (has(CHERRY) && !has(SHEET_HOME) && sees(RECIPE_AT,1.5,0.8)) return HANG; if (has(SHEET_HOME) && sees(RECIPE_AT,1.2,0.95)) return READ;
    if (mine(MUSHROOM)) return sees(MUSHROOM_AT,1.4,0.8) ? SILL : null; if (here(MUSHROOM) && sees(MUSHROOM_AT,1.25,0.85)) return kettle.hot && fed()<LAYERS ? FEED : fed() ? GLASS : null; return null;
  }
  // A door that slams. It feels the trolleybus as well, but does not mind it.
  const shake = k => { jolt = { t:0,much:k }; if (k>0.3 && fed()) sulks = SULKS; };
  const from = ({ a,b,y },[x,up,z],[ax,ay,az],fov) => ({ eye:inWorld([a+x,y+up,b+z]),aim:inWorld([a+ax,y+ay,b+az]),fov }), SHOTS = { glass:from(MUSHROOM_AT,[0.22,0.2,-0.52],[0.07,0.09,0],36),oil:from(OIL_AT,[-0.12,0.24,-0.6],[0,0.12,0],34),sheet:from(RECIPE_AT,[0.46,0.15,0],[0,0.145,0],42) }, FISHING = from(PICKLES_AT,[0.95,0.5,-0.42],[0,0.24,-0.27],46);
  return {
    offer:{ where:['flat'],find,act(what) { game.held.clear(); what.act(); } },stall:{ where:['quarter'],find:()=>has(EMPTY) && !has(RETURNED) && Math.hypot(walker.x-DOOR.x,walker.z-DOOR.z)<1.1 && !!game.place.kiosks?.some(k=>k.goods==='jars') ? BACK : null,act:what=>what.act() },
    get on() { return !!doing; },get near() { return close.near && !this.fishes; },
    // For the cucumbers one sees him, however near the camera is.
    get fishes() { return doing?.what==='fish' && close.k>0.3; },get state() { return doing; },shake,get sulks() { return sulks; },
    key(e) { if (!doing || e.code==='KeyM') return false; if (doing.what==='sheet' && !e.repeat && (e.key==='Escape' || /^(KeyF|Enter|Space|Key[WASD])$/.test(e.code))) { doing = null; sound.paper(false); } return true; },
    get act() { if (doing?.what!=='fish') return null; const { n,t,long } = doing, up = 2.2+(n===CUCUMBERS-1 ? STUCK : 0); return { does:'fish',steady:glide(part(t,0,0.4)*(1-part(t,long-0.35,long))),at:{ deep:hand(n,t),holds:glide(part(t,0,0.4)*(1-part(t,up-0.25,up+0.2))),eats:glide(part(t,up-0.1,up+0.4)*(1-part(t,long-0.35,long))) } }; },
    // He stands before the jar while he fishes.
    way(delta) { if (doing?.what!=='fish') return false; const { from,to,t } = doing, k = glide(part(t,0,0.35)); Object.assign(walker,{ x:mix(from.x,to.x,k),z:mix(from.z,to.z,k),speed:0,slide:undefined }); walker.heading = turnTo(walker.heading,facing,9*delta); return true; },
    view:close.view,
    step(delta,trolley) {
      const { flat } = game, away = trolley ? Math.abs(trolley[0]-HOME.door) : null; if (away!==null && far!==null && far>=FEELS && away<FEELS && Math.abs(trolley[1])>1) shake(0.16); far = away; close.step(delta,doing ? doing.what==='fish' ? FISHING : SHOTS[doing.what] : null); sulks = Math.max(0,sulks-delta); jolt.t += delta; if (!flat?.pantry) { if (torch.lend?.mine===FISHING) torch.lend = null; doing = null; return; }
      const p = flat.pantry, n = eaten(), layers = fed(); p.cucumbers.visible = here(CUCUMBER) && !has(EMPTY); p.mushroom.visible = here(MUSHROOM); p.oil.visible = here(LEMONADE); p.sheet.visible = has(SHEET_HOME); p.grown(layers); p.glass.visible = false;
      const fishes = doing?.what==='fish' ? doing : null; p.fruits.forEach((o,i)=>{ o.visible = i>=n || !!fishes && i===fishes.n; o.position.copy(p.rests[i].at); o.quaternion.copy(p.rests[i].turn); }); p.lid.visible = !n && !(fishes?.t>0.15); p.cucumbers.position.copy(p.at.cucumbers); p.cucumbers.rotation.set(0,0,0);
      // The mushroom swims at the top, or lies there and sulks. It shivers with whatever shook it.
      const low = 0.007+0.0075*layers, wants = !layers || sulks>0 ? low : p.top; high = high===null ? low : high+(wants-high)*(1-Math.exp(-(sulks>0 ? 1.4 : 0.55)*delta)); const w = jolt.much*Math.exp(-0.9*jolt.t); p.swims.position.set(0,high,0); p.swims.rotation.set(0.3*w*Math.sin(8.2*jolt.t),0,0.36*w*Math.sin(7.1*jolt.t+0.6)); p.swims.position.y += 0.01*w*Math.sin(9*jolt.t); p.cloth.visible = !kettle.feeds && doing?.what!=='glass';
      p.cork.visible = doing?.what!=='oil' || doing.t<0.15; p.oil.position.copy(p.at.oil); p.oil.rotation.set(0,Math.PI+0.15,0); if (torch.lend?.mine===FISHING) torch.lend = null; if (!doing) return; const was = doing.t; doing.t += delta; const { what,t,long } = doing;
      if (fishes) {
        if (t<long) torch.lend = { mine:FISHING,from:inWorld([PICKLES_AT.a+1,2.1,PICKLES_AT.b-0.9]),to:inWorld([PICKLES_AT.a,1.15,PICKLES_AT.b-0.2]),much:0.5*close.k,far:4,angle:0.6 };
        // The jar leans towards him, and comes back when he has it.
        const up = 2.2+(fishes.n===CUCUMBERS-1 ? STUCK : 0), k = glide(part(t,0.05,0.4))-glide(part(t,up-0.35,up)), o = p.cucumbers, joint = hero.anchors?.rightHand; const toHim = a.set(Math.sin(facing),0,Math.cos(facing)); q.setFromAxisAngle(b.set(toHim.z,0,-toHim.x),LEANS*k); o.quaternion.copy(q); o.position.copy(p.at.cucumbers); o.position.y += 0.035*k; const one = p.fruits[fishes.n], got = 1.2+(fishes.n===CUCUMBERS-1 ? STUCK : 0);
        if (was<got && t>=got) sound.drops(p.at.cucumbers.toArray(),1); if (t>got-0.15 && joint) { joint.updateWorldMatrix(true,false); a.set(0,-0.115,0).applyQuaternion(joint.getWorldQuaternion(q)).add(b.setFromMatrixPosition(joint.matrixWorld)); o.updateWorldMatrix(true,false); const inJar = o.worldToLocal(a.clone()), e = glide(part(t,got-0.15,got+0.05)); one.position.lerp(inJar,e); if (t>got+0.25) { one.quaternion.setFromUnitVectors(b.set(0,1,0),a.set(0,-1,0).applyQuaternion(joint.getWorldQuaternion(q)).applyQuaternion(o.getWorldQuaternion(new THREE.Quaternion()).invert())); } }
        // Three bites, and each leaves less of it.
        const bites = Math.floor(part(t,up+0.35,long-0.3)*2.99); if (t>up+0.35 && bites+1>fishes.heard) { fishes.heard = bites+1; sound.crack(); sound.chew?.(); one.scale.y = 1-0.3*(bites+1); } if (t>=long) { one.scale.y = 1; one.visible = false; story.set(crunched(fishes.n+1)); game.cheer(CRUNCH[fishes.n]); }
      } else if (what==='glass') { const g = p.glass, up = glide(part(t,0.9,1.5))-glide(part(t,2.4,2.9)), eye = SHOTS.glass.eye; g.visible = true; a.copy(p.at.mushroom); const [gx,gz] = place(MUSHROOM_AT.a+0.17,MUSHROOM_AT.b-0.02); g.position.set(mix(gx,eye[0],0.6*up),mix(a.y,eye[1],0.55*up),mix(gz,eye[2],0.6*up)); g.quaternion.setFromAxisAngle(b.set(Math.cos(facing),0,-Math.sin(facing)),0.9*up*part(t,1.4,1.9)); const full = part(t,0.05,0.7)*(1-part(t,1.5,2.4)); p.tea.visible = full>0.02; p.tea.scale.y = Math.max(0.02,full); if (t>=long) { game.cheer(GLASSES[Math.min(glasses++,GLASSES.length-1)]); sound.clack(0.25); } }
      else if (what==='oil') { const up = glide(part(t,0.3,0.95))-glide(part(t,1.75,2.05)), eye = SHOTS.oil.eye, at = p.at.oil; p.oil.position.set(mix(at.x,eye[0],0.2*up),mix(at.y,eye[1]-0.03,up),mix(at.z,eye[2],0.2*up)); q.setFromAxisAngle(b.set(Math.cos(facing),0,-Math.sin(facing)),1.5*up); p.oil.quaternion.premultiply(q); if (was<1.1 && t>=1.1) sound.trickle(0.5); if (t>=long) { story.set(SIPPED); game.cheer('Oloi. De casă, de răsărită. Și nepotu’ s-a luat.',true); } }
      if (t>=long) doing = null;
    }
  };
}
