// The camera from the bazaar. V raises it to his eye: one looks through the window with the bright frame in it, a click, F or Space takes the picture, and the film has to be wound on. What is on the picture nobody knows before it is developed (darkroom.js).
// It sees what the game has just drawn. Neighbours notice it and look into the lens, and in the dark it sees as little as any camera of its price.
import { CAMERA, FILM, bought } from './world/stall-goods.js';
import { boughtAs } from './world/kiosk-goods.js';
import { reach } from './torch.js';

const SAVED = 'raion-smena-v1', RISE = 0.38, WIND = 1, FOV = 46, HIGH = 0.7, WIDE = 600, TALL = 400, NOTICES = 7, NAMED = 15;
// How many pictures there are on every film he has, in the order in which they go into it.
export const films = has => has(bought(CAMERA)) ? [CAMERA.shots,...boughtAs(FILM).filter(has).map(()=>FILM.shots)] : [];
// Which film is in it after so many pictures, and how many are left on that one. Nothing once all are full.
export function loaded(list,taken) { for (const [nth,many] of list.entries()) { if (taken<many) return { nth,left:many-taken }; taken -= many; } return null; }
// How much light reaches the film, from 0 to 1. `dusk` is how dark it is outside, `lamp` whether something shines where one stands, and `beam` whether a torch does.
export const exposure = ({ dusk,lamp,beam,inside }) => Math.min(1,Math.max(inside ? 0.08 : 0.07,inside ? 0.85*lamp : 1-dusk*(lamp ? 0.5 : 0.93))+(beam ? 0.5 : 0));
const listed = names => names.length<2 ? names[0] ?? 'Nimeni' : `${names.slice(0,-1).join(', ')} și ${names.at(-1)}`;
export const captionOf = ({ names,where,day }) => `${listed(names)}, ${where}. ${day}.`;

// What the film makes of a picture: no colours, hard greys, grain, dark corners, and now and then a little light that got in from the side.
export function onFilm(data,w,h,much,chance = Math.random) {
  // He sets it by the light there is, as well as the little sun and cloud on its ring allow.
  let sum = 0, n = 0; for (let i=0;i<data.length;i+=164,n++) sum += 0.34*data[i]+0.52*data[i+1]+0.14*data[i+2]; const set = Math.max(0.75,Math.min(2.6,76/(sum/n+4)));
  const leak = chance()<0.22 ? 0.35+0.4*chance() : 0, side = chance()<0.5, gain = (0.12+1.05*much)*(1+(set-1)*Math.min(1,much*1.3)), noise = 0.05+0.13*(1-much);
  for (let y=0,i=0;y<h;y++) for (let x=0;x<w;x++,i+=4) {
    let v = (0.34*data[i]+0.52*data[i+1]+0.14*data[i+2])/255*gain; v = v/(v+0.75)*1.75; v = Math.max(0,Math.min(1,v)); v = v*v*(3-2*v)*0.8+v*0.2;
    const u = 2*x/w-1, s = 2*y/h-1, off = u*u+s*s; v *= 1-0.3*off*off*0.5; if (leak) { const e = side ? x/w : 1-x/w; if (e<0.16) v += leak*(1-e/0.16)**2; }
    v = 0.035+0.93*v+noise*(chance()+chance()-1); data[i] = data[i+1] = data[i+2] = Math.max(0,Math.min(255,255*v)); data[i+3] = 255;
  } return data;
}

export function createSmena(game,kiosks,photos,finder) {
  const { story,sound,store,walker,hero,camera } = game, has = id => story.has(id), mine = () => has(bought(CAMERA)); let taken = Math.max(0,Number(store.get(SAVED)) || 0), want = false, up = 0, wound = 1, shot = null, blink = 0, free = false, info = null, looked = 0, shown = ''; const staring = new Set();
  const film = () => loaded(films(has),taken), save = () => store.set(SAVED,String(taken)), count = finder.querySelector('b'), eye = [0,0,0], aim = [0,0,0];
  function raise() { if (!mine() || want) return; if (!free) return game.depot && game.stairs?.room==='depot' ? game.cheer('Aici nu: vede paznicu’!',true) : undefined; want = true; sound.click(true); }
  function lower() { if (!want) return; want = false; sound.click(false); }
  function snap() {
    if (up<1 || wound<1 || shot) return; const f = film(); if (!f) { sound.click(false); return game.cheer('S-a gătat filmu’!',true); }
    shot = { left:f.left }; taken++; save(); sound.shutter(); blink = 0.09; wound = 0;
  }
  // The size of the frame in the picture on the screen.
  const frameOf = (w,h) => { const tall = Math.min(HIGH*h,0.86*w*TALL/WIDE); return [tall*WIDE/TALL,tall]; };
  // Everybody in the frame whom nothing hides, the nearest first.
  function seen(most) {
    const [fw,fh] = frameOf(innerWidth,innerHeight), list = []; for (const one of game.people.all.values()) {
      if (!one.here || !one.character.root.visible) continue; const { x,z } = one.at, dx = x-eye[0], dz = z-eye[2], far = Math.hypot(dx,dz); if (far>most || far<0.3) continue; const p = one.character.anchors.head.getWorldPosition(camera.position.clone()).project(camera); if (p.z>1 || p.z<-1 && !camera.reversedDepth || Math.abs(p.x)>fw/innerWidth || Math.abs(p.y)>fh/innerHeight) continue;
      if (reach({ x:eye[0],z:eye[2] },[dx/far,dz/far],game.solids.filter(s=>s.tall && !(s.r<0.3)),far)>far-0.9) list.push([far,one]);
    } return list.sort((a,b)=>a[0]-b[0]).map(p=>p[1]);
  }
  const PLACES = { yard:'în ogradă',bazaar:'la bazar',disco:'la Casa de Cultură',quarter:'la Macara' };
  function where() { const { stairs } = game; return stairs.home ? 'acasă' : stairs.room==='shop' ? 'la magazin' : stairs.room==='depot' ? 'la depozit' : stairs.inside ? 'pe scară' : PLACES[game.stop] ?? 'pe drum'; }
  return {
    raise,lower,snap,get has() { return mine(); },get held() { return want; },get up() { return up; },get near() { return up>0.4; },get left() { return film()?.left ?? 0; },get taken() { return taken; },get wound() { return wound; },
    key(e) {
      if (e.code==='KeyV' && !e.repeat && !want && mine() && game.mode==='walk' && !game.talking) { raise(); return true; } if (!want) return false;
      if (e.code==='KeyV' || e.code==='Escape') { if (!e.repeat) lower(); return true; } if (e.code==='KeyF' || e.code==='Space' || e.code==='Enter') { if (!e.repeat) snap(); return true; } if (['KeyI','KeyJ','KeyU'].includes(e.code)) { lower(); return false; } return false;
    },
    // `can` is whether his hands are free, `light` how much of it there is (`exposure`).
    step(delta,{ can,light }) {
      free = can; info = light; if (!mine() && taken) { taken = 0; save(); } if (want && (!can || !mine())) want = false;
      const was = up; up = Math.max(0,Math.min(1,up+(want ? delta : -delta)/RISE)); blink = Math.max(0,blink-delta); if (wound<1) { const before = wound; wound = Math.min(1,wound+delta/WIND); if (before<0.32 && wound>=0.32) sound.ratchet(0.5); if (wound===1) { const f = film(); if (f && f.nth && f.left===films(has)[f.nth]) { game.cheer('Film nou'); sound.clack(0.4); } } }
      // The one that she sells: after a moment she says who once stood before it.
      const { chosen } = kiosks; looked = chosen?.id===CAMERA.id ? looked+delta : 0; if (looked>0.9 && looked-delta<=0.9) game.praise(CAMERA.goods);
      if (was || up) { finder.hidden = !up; finder.style.setProperty('--up',Math.max(0,Math.min(1,(up-0.55)/0.45)).toFixed(3)); finder.classList.toggle('shut',blink>0); finder.classList.toggle('winds',wound<1); const now = String(film()?.left ?? 0); if (now!==shown) { shown = now; count.textContent = now; finder.querySelector('span').textContent = now==='1' ? 'poză rămasă' : 'poze rămase'; } }
      // Whoever is in the picture and near enough looks into the lens, until it goes down.
      const near = up===1 ? new Set(seen(NOTICES)) : new Set(); for (const one of near) if (!one.stares) { one.stares = true; staring.add(one); } for (const one of staring) if (!near.has(one)) { one.stares = undefined; staring.delete(one); }
    },
    view() {
      if (!up) return null; const { yaw,pitch } = game, tall = hero.value.height/176, breath = 0.0016*Math.sin(game.time*1.9), y = hero.root.position.y+1.6*tall; eye[0] = walker.x-0.12*Math.sin(yaw); eye[1] = y+breath; eye[2] = walker.z-0.12*Math.cos(yaw); aim[0] = eye[0]-3*Math.sin(yaw)*Math.cos(pitch); aim[1] = eye[1]-3*Math.sin(pitch)+breath; aim[2] = eye[2]-3*Math.cos(yaw)*Math.cos(pitch); const k = Math.min(1,up/0.75); return { eye,aim,fov:FOV,share:k*k*(3-2*k),lens:0 };
    },
    // Right after the picture of the game has been drawn, because it is gone a moment later.
    after(canvas) {
      if (!shot) return; const { width:W,height:H } = canvas, [fw,fh] = frameOf(W,H), paper = document.createElement('canvas'), c = paper.getContext('2d',{ willReadFrequently:true }); paper.width = WIDE; paper.height = TALL; const tilt = 0.045*(Math.random()-0.5), much = exposure(info), names = seen(NAMED).slice(0,3).map(o=>o.person.name), moved = Math.min(1,walker.speed/1.2);
      c.fillStyle = '#000'; c.fillRect(0,0,WIDE,TALL); c.translate(WIDE/2,TALL/2); c.rotate(tilt); c.scale(1.04,1.04); const smears = moved>0.15 ? 5 : 1; for (let i=0;i<smears;i++) { c.globalAlpha = 1/(i+1); c.drawImage(canvas,(W-fw)/2,(H-fh)/2,fw,fh,-WIDE/2+(i-2)*(smears>1 ? 7*moved : 0),-TALL/2+(smears>1 ? (i-2)*2*moved : 0),WIDE,TALL); }
      const image = c.getImageData(0,0,WIDE,TALL); onFilm(image.data,WIDE,TALL,much); c.putImageData(image,0,0); shot = null;
      photos.add({ src:paper.toDataURL('image/jpeg',0.84),cap:captionOf({ names,where:where(),day:game.chapter.day }),dark:much<0.2 });
      if (!photos.told && !store.get('raion-darkroom-v1')) { photos.told = true; store.set('raion-darkroom-v1','1'); game.cheer('Se developează acasă, în baie'); }
    }
  };
}
