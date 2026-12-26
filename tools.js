// What one does with the tools from the bazaar (world/tools.js), wherever they are needed: a burnt bulb for a good one under a lamp on the stairs, and back; oil for the swings and for the door of flat 79; and the hammer, which hangs up pictures from the Smena in the living room.
// Which bulb is where are flags, a bulb at a time (`taken` and the others in world/stall-goods.js), so a chapter that begins anew has all its light. On which floor each is, is saved here, and which picture hangs where is saved with the picture (photos.js).
import * as THREE from 'three';
import { Stock } from './world/stock.js';
import { BULB, BULBS, HAMMER, OIL, OILED, bought, goodBulbs, putBack, soldOn, taken } from './world/stall-goods.js';
import { LONG, bulbOf, hammerOf, oilerOf, toolMaterials } from './world/tools.js';
import { noteOnStairs } from './world/tools-home.js';
import { LAMPS, LIT, indoors } from './world/stairwell.js';
import { BASE, ENTRY, HALF, HOME } from './world/stair-plan.js';
import { NAILS, nailAt, place } from './world/flat-plan.js';
import { SWING } from './world/props.js';
import { createCloseup } from './closeup.js';

// On the hammer: the middle of its face, and where the hand is.
const FACE = new THREE.Vector3(0.146,0.014,0.052), GRIP = new THREE.Vector3(-0.13,0.013,0), UP = new THREE.Vector3(0,1,0), AHEAD = new THREE.Vector3(0,0,1), SPOUT = 0.186;
const SAVED = 'raion-tools-v1', FLOORS = LAMPS.length;
// Seconds: one bulb out and the other in, a door or a swing that gets its oil, and a nail with its picture. `OUT` and `IN` are when the light goes and comes, `BLOWS` when the hammer hits.
export const SWAP = 4.6, OUT = 1.15, IN = 4, OILS = 2.8, NAILED = 3.8, BLOWS = [0.95,1.45,1.95], HANGS = 2.5;
const ease = (t,from,to) => { const k = Math.min(1,Math.max(0,(t-from)/(to-from))); return k*k*(3-2*k); };
// Which floors are dark, by the bulbs that are out and the floor each came from.
export const darkFloors = (has,where) => BULBS.filter(n=>has(taken(n)) && !has(putBack(n))).map(n=>({ n,floor:where[n] ?? n-1 }));
// What the note in the hall says: 0 nothing, 1 the curse, 2 also the thanks.
export const noted = has => { const out = BULBS.filter(n=>has(taken(n))); return out.length<2 ? 0 : out.every(n=>has(putBack(n))) ? 2 : 1; };

export function createTools(game,photos) {
  const { scene,camera,hero,walker,story,sound,store } = game, has = id => story.has(id), close = createCloseup(0.6), a = new THREE.Vector3(), q = new THREE.Quaternion(); let where = {}, doing = null, t = 0, paints = null, props = null, shot = null, answers = 0, hangs = '', drawn = null, can = null;
  try { where = JSON.parse(store.get(SAVED)) ?? {}; } catch { /* unreadable: each is on its own floor */ }
  const save = () => store.set(SAVED,JSON.stringify(where)), dark = () => darkFloors(has,where), burnt = () => BULBS.find(n=>has(`${bought(BULB)}_${n}`) && !has(taken(n)));
  const note = noteOnStairs(o=>indoors({ ...o,age:o.age ?? '' })); note.mesh.position.set(ENTRY.x+HALF-0.016,BASE+1.66,ENTRY.z-2.95); note.mesh.rotation.set(0,-Math.PI/2,0.03); scene.add(note.mesh); document.fonts?.ready.then(()=>note.again());

  // The lamp over one's head, where the doors of the flats are.
  function under() {
    const n = LAMPS.findIndex(([x,y,z])=>Math.abs(walker.height-(y-2.36))<0.25 && Math.hypot(walker.x-x,walker.z-z)<0.8); if (n<0) return null; const out = dark().find(d=>d.floor===n);
    if (out) return goodBulbs(has).length ? { does:'pune becu’ bun la loc',bulb:true,floor:n,back:true } : null; return burnt() ? { does:'schimbă becu’ pe cel ars',bulb:true,floor:n } : null;
  }
  const prints = () => photos.prints.filter(p=>p.hung===undefined), on = i => photos.prints.find(p=>p.hung===i);
  function wall() {
    if (!has(bought(HAMMER)) || game.pitch>0.32) return null; const i = NAILS.indexOf(nailAt(walker,game.yaw)); if (i<0) return null; const free = prints(), up = on(i); if (!free.length) return null;
    return up ? { does:'pune altă poză',nail:i,ready:true } : { does:'bate un cui și atîrnă poza',nail:i };
  }
  const hinge = () => { if (!has(bought(OIL)) || has(OILED.door)) return null; const x = HOME.door+0.45-walker.x, z = HOME.near-walker.z; return Math.hypot(x,z)<1.15 && -(x*Math.sin(game.yaw)+z*Math.cos(game.yaw))>0.5*Math.hypot(x,z) ? { does:'unge balamalele',door:true } : null; };
  const swing = () => { if (!has(bought(OIL)) || has(OILED.swings)) return null; const o = game.swings(); if (!o || game.playing) return null; const c = Math.cos(o.rotation.y), s = Math.sin(o.rotation.y), dx = walker.x-o.position.x, dz = walker.z-o.position.z, x = c*dx-s*dz, z = s*dx+c*dz; return Math.abs(z)<1.3 && Math.abs(x)<1.7 ? { does:'unge scrînciobu’',swing:o,side:z<0 ? -1 : 1,seat:SWING.at.reduce((m,v)=>Math.abs(v-x)<Math.abs(m-x) ? v : m) } : null; };

  function begin(what) {
    if (doing) return; game.held.clear(); doing = what; t = 0; walker.speed = 0; answers = 0; if (what.bulb && !paints) paints = toolMaterials(o=>indoors({ hung:true,...o,age:o.age ?? '' }));
    if (what.bulb) {
      const [x,y,z] = LAMPS[what.floor], up = [x,y+0.02,z], s = Math.sin(game.yaw), c = Math.cos(game.yaw); shot = { eye:[x+0.62*s+0.12*c,y-0.33,z+0.62*c-0.12*s],aim:up,fov:30 }; sound.click(false);
      if (what.back) { const n = goodBulbs(has)[0], d = dark().find(d=>d.floor===what.floor).n; what.n = n; if (n!==d) { const was = where[n] ?? n-1; where[n] = what.floor; where[d] = was; } } else { what.n = burnt(); where[what.n] = what.floor; } save();
    } else if (what.nail!==undefined) { const n = NAILS[what.nail], [x,z] = place(n.a,n.b), s = Math.sin(n.turn), c = Math.cos(n.turn), y = HOME.height+n.y; shot = { eye:[x+0.8*s+0.16*c,y+0.06,z+0.8*c-0.16*s],aim:[x+0.03*c,y-0.05,z-0.03*s],fov:40 }; if (what.ready) t = HANGS-0.35; what.old = on(what.nail); what.photo = prints().at(-1); if (what.old) { const list = photos.prints, k = list.indexOf(what.old); what.photo = [...list.slice(0,k).reverse(),...list.slice(k+1).reverse()].find(p=>p.hung===undefined) ?? what.photo; } }
    else if (what.door) { const x = HOME.door+0.5, z = HOME.near-0.04; shot = { eye:[x-0.4,HOME.height+1.42,z-0.66],aim:[x-0.05,HOME.height+1.06,z],fov:36 }; }
    else { const c = Math.cos(what.swing.rotation.y), s = Math.sin(what.swing.rotation.y), x = what.seat+0.12; what.stand = far=>[what.swing.position.x+c*x+s*far*what.side,what.swing.position.z-s*x+c*far*what.side]; what.from = [walker.x,walker.z]; what.heading = what.swing.rotation.y+(what.side>0 ? 0 : Math.PI); shot = null; }
    props = new THREE.Group(); const add = g => { props.add(g); return g; }; if (what.bulb) { what.goes = add(bulbOf(Stock,paints,!what.back)); what.comes = add(bulbOf(Stock,paints,!!what.back)); } else if (what.door) what.tool = add(oilerOf(Stock,game.flat.pictures.materials)); else if (what.nail!==undefined) { what.tool = add(hammerOf(Stock,game.flat.pictures.materials)); }
    (what.nail!==undefined || what.door ? game.flat.root : scene).add(props);
  }
  function end() { if (!doing) return; props?.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); props?.removeFromParent(); props = null; doing = null; shot = null; }
  const passes = (at,before) => before<at && t>=at;

  function bulb(before) {
    const { floor,goes,comes,back,n } = doing, [x,y,z] = LAMPS[floor], tip = y-0.055, first = ease(t,0.5,1.9), away = ease(t,1.85,2.5), near = ease(t,2.4,3), turns = ease(t,3,IN+0.1);
    goes.position.set(x,tip-0.022*first-0.5*away,z+0.05*away); goes.rotation.set(0.5*away,-9*first,0); goes.visible = t>0.35 && away<1; comes.position.set(x,tip-0.022*(1-turns)-0.5*(1-near),z+0.05*(1-near)); comes.rotation.set(0.5*(1-near),9*turns,0); comes.visible = near>0; LIT.value.setComponent(floor,t<0.35 ? back ? 0 : 1 : t<OUT ? back ? -1 : -2 : t<IN ? -1 : back ? -2 : -1);
    for (const at of [0.6,0.95,1.3,1.65,3.1,3.4,3.7]) if (passes(at,before)) sound.thread(); if (!back && passes(OUT,before) || back && passes(IN,before)) sound.click(back); if (t<SWAP) return; story.set(back ? putBack(n) : taken(n)); game.cheer(back ? 'S-a făcut lumină' : 'Întuneric. Da’ cinstit nu-i',!back); end();
  }
  function nail(before) {
    const { nail:i,photo,tool,old } = doing, n = NAILS[i], [x,z] = place(n.a,n.b), s = Math.sin(n.turn), c = Math.cos(n.turn), spot = game.flat.pictures.spots[i]; const next = BLOWS.find(at=>at>t), last = BLOWS.filter(at=>at<=t).at(-1) ?? 0.4, back = next ? Math.sin(Math.PI*Math.min(1,(t-last)/(next-last)))**1.2 : ease(t,BLOWS.at(-1),HANGS), deep = BLOWS.filter(at=>at<=t).length/BLOWS.length, out = 0.053-0.036*deep;
    // The head comes to the nail along the normal of the wall, around the hand at the end of the handle, which is lower down on the right.
    tool.visible = t<HANGS+0.1 && !doing.ready; const away = 0.5*ease(t,BLOWS.at(-1)+0.1,HANGS)+0.4*(1-ease(t,0.1,0.6)), turned = tilt => tool.quaternion.setFromAxisAngle(UP,n.turn+tilt).multiply(q.setFromAxisAngle(AHEAD,-0.55)).multiply(q.setFromAxisAngle(UP,Math.PI));
    tool.position.set(x+s*out,HOME.height+n.y-away,z+c*out).sub(a.copy(FACE).sub(GRIP).applyQuaternion(turned(0))).sub(a.copy(GRIP).applyQuaternion(turned(0.75*back))); if (photo) spot.set(t<0.45 && !doing.ready ? null : doing.ready ? 1 : deep,t>HANGS-0.1 ? photo : old && t<HANGS-0.1 ? old : null,t>HANGS-0.1 ? 0.55*(1-ease(t,HANGS-0.1,HANGS+0.7)) : 0);
    if (!doing.ready) for (const at of BLOWS) if (passes(at,before)) sound.nail([x,HOME.height+n.y,z],BLOWS.indexOf(at)); if (passes(HANGS+0.5,before)) sound.paper(true); if (t<NAILED) return;
    if (old) photos.change(old,{ hung:undefined }); if (photo) photos.change(photo,{ hung:i }); if (!doing.ready && game.flow.dusk.value>0.5) answers = 0.01; hangs = ''; end();
  }
  function oil(before) {
    const drops = [0.95,1.4,1.85]; for (const at of drops) if (passes(at,before)) sound.oil(); const push = drops.some(at=>t>at-0.08 && t<at+0.12) ? 1 : 0;
    if (doing.door) { const { tool } = doing, k = ease(t,0.35,0.85)-ease(t,2.2,2.7); tool.rotation.set(0.5*k,0,-0.95*k); tool.position.set(HOME.door+0.5-0.12*(1-k),HOME.height+1.105-0.4*(1-k)-0.004*push,HOME.near-0.045-0.1*(1-k)).sub(a.set(0,SPOUT,0).applyEuler(tool.rotation)); }
    // Up to the swing, on his feet, and a step back once it is done.
    if (doing.swing) { const near = doing.stand(0.34), back = t>2.2, k = back ? ease(t,2.2,OILS) : ease(t,0,0.6), [from,to] = back ? [near,doing.stand(0.86)] : [doing.from,near]; walker.x = from[0]+(to[0]-from[0])*k; walker.z = from[1]+(to[1]-from[1])*k; walker.speed = k>0 && k<1 ? 0.8 : 0; }
    if (t<OILS) return; walker.speed = 0; story.set(doing.door ? OILED.door : OILED.swings); game.cheer(doing.door ? 'Nu mai scîrțîie. Amu nu știe nimeni cînd vii' : 'Nu mai scîrțîie'); end();
  }
  // Upright in his hand under the bar of the swings.
  function hold() {
    const now = !!doing?.swing; if (now && !can) { can = oilerOf(Stock,toolMaterials()); hero.anchors.rightHand.add(can); } if (!can) return; can.visible = now; if (now) { can.quaternion.copy(hero.anchors.rightHand.getWorldQuaternion(q)).invert().multiply(hero.root.getWorldQuaternion(q)); can.position.set(-0.02,-0.08,0).add(a.set(0,-0.03,0).applyQuaternion(can.quaternion)); }
  }

  return {
    lamp:{ where:['stairs'],find:under,act:begin },home:{ where:['flat'],find:()=>hinge() ?? wall(),act:begin },yard:{ where:['yard'],find:swing,act:begin },
    get on() { return !!doing; },get near() { return close.near; },view:close.view,key:e=>!!doing && e.code!=='KeyM',
    // What the hero does with his body meanwhile: only at the swings, where he is in the picture.
    get busy() { return doing?.swing ? { heading:doing.heading,act:{ does:'reach',at:t } } : undefined; },
    get dark() { return dark().map(d=>d.floor); },get where() { return where; },
    // Whether the lamp is lit by whose door somebody at this height stands.
    lit(height) { const n = LAMPS.findIndex(([,y])=>Math.abs(height-(y-2.36))<0.3); return n<0 || LIT.value.getComponent(n)===1 || LIT.value.getComponent(n)===-2; },
    step(delta) {
      if (doing && (game.mode!=='walk' || game.talking || (doing.door || doing.nail!==undefined) && !game.flat)) end(); close.step(delta,doing && shot); const before = t; if (doing) { t += delta; if (doing.bulb) bulb(before); else if (doing.nail!==undefined) nail(before); else oil(before); }
      if (!doing?.bulb) { const out = dark().map(d=>d.floor); for (let i=0;i<FLOORS;i++) LIT.value.setComponent(i,out.includes(i) ? 0 : 1); } note.show(noted(has)); note.mesh.visible = noted(has)>0 && !game.place.root; hold();
      // Whoever hammers in the evening is answered on the pipe.
      if (answers && (answers += delta)>1.6) { answers = 0; sound.answer(); game.cheer('Vecinu’ bate înapoi',true); }
      const { flat } = game; if (!flat) { drawn = null; return; } const mine = has(bought(HAMMER)), key = mine ? photos.prints.map(p=>p.hung===undefined ? '' : `${p.id}:${p.hung}`).join() : 'none'; if (doing?.nail===undefined && (drawn!==flat || hangs!==key)) { drawn = flat; hangs = key; flat.pictures.spots.forEach((s,i)=>{ const p = mine ? on(i) : null; s.set(p ? 1 : null,p ?? null); }); }
    }
  };
}
