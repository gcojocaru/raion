// What the lady with the thermos flasks sells, at home in the kitchen of flat 79. The kettle goes on the stove, F lights the gas under it, and after a while it whistles through the whole flat until somebody takes it off. Hot water is for tea, out of the mugs of the kindergarten on the sill, or for the tub, where nothing hot has come out of the tap since May. The colander hangs over the lamp, throws a point of light on the walls for each of its holes, and turns when one gives it a push.
import { KETTLE, MUGS, SIEVE, SNAIL, SNAIL_HOME, atHome, bought } from './world/stall-goods.js';
import { KETTLE_AT, MUGS_AT, SIEVE_AT, THINGS, bathAt, earshot, place, sillAt, stoveAt } from './world/flat-plan.js';
import { HOME } from './world/stair-plan.js';
import { createCloseup, inWorld } from './closeup.js';

// Seconds: until the water boils, until the whistle is at its loudest, until there is no water left, and how long it stays hot after the fire.
export const BOILS = 24, LOUDEST = 30, DRY = 150, STAYS = 240;
const part = (v,a,b) => Math.max(0,Math.min(1,(v-a)/(b-a))), glide = t => t*t*(3-2*t);
// What one hears and sees of it `t` seconds after the match: the water, the whistle, the steam.
export const boiling = t => ({ simmer:0.75*part(t,3,BOILS-4)*(1-0.55*part(t,BOILS,LOUDEST)),whistles:t>DRY-6 ? 1-part(t,DRY-6,DRY) : part(t,BOILS,LOUDEST)**0.7,steam:part(t,BOILS*0.6,LOUDEST)*(1-part(t,DRY-6,DRY)) });
const TAKES = { tea:3.4,drink:2.8,bath:4,feed:3.8 }, CUPS = ['Ceai de tei','Frige. Bun','Amu poți dormi la amiază'], HIGH = 0.056;
const IDS = [...MUGS.map(w=>[bought(w),atHome(w)]),[SNAIL,SNAIL_HOME]];

export function createKettle(game) {
  const { story,sound,walker } = game, close = createCloseup(0.6), has = id => story.has(id), hung = () => has(atHome(SIEVE)), stands = () => has(atHome(KETTLE));
  let fire = null, hot = 0, full = -1, nth = 0, drunk = 0, doing = null, turned = 0.4, spin = 0, lean = 0, tilt = 0, washed = 0;
  const mugs = () => IDS.map(([,home])=>has(home)), carried = () => IDS.filter(([mine,home])=>has(mine) && !has(home)), first = () => { const all = mugs(); for (let i=0;i<4;i++) if (all[(nth+i)%4]) return (nth+i)%4; return -1; };
  const PUT = { does:'pune ceainicu’ pe aragaz',act() { story.set(atHome(KETTLE)); sound.settle('tin',2); } }, LIGHT = { does:'pune de ceai',act() { fire = { t:0 }; hot = 0; sound.trickle(1.2); sound.match(); } }, STOP = { does:'stinge gazu’',act() { fire = null; sound.click(false); } };
  const OFF = { does:'ia ceainicu’ de pe foc',act() { fire = null; hot = STAYS; sound.click(false); sound.pot(inWorld([KETTLE_AT.a,KETTLE_AT.y,KETTLE_AT.b]),410,{ cracked:true,loud:0.4 }); } };
  const SHELVE = { does:'pune căni pe pervaz',act() { for (const [,home] of carried()) story.set(home); sound.settle('glass',1); } }, TEA = { does:'toarnă un ceai',act() { doing = { what:'tea',t:0,mug:first() }; sound.trickle(1.6); } }, DRINK = { does:'bea ceaiu’',act() { doing = { what:'drink',t:0,mug:full }; } };
  const BATH = { does:'toarnă ceainicu’ în vană',act() { doing = { what:'bath',t:0 }; sound.trickle(2.6); } }, HANG = { does:'atîrnă strecurătoarea la lampă',act() { story.set(atHome(SIEVE)); sound.settle('tin',4); lean = 0.22; spin = 1.1; if (!game.flat.isOn('kitchen')) game.flat.flip('kitchen'); } }, PUSH = { does:'învîrte strecurătoarea',act() { spin = 2.6; lean = Math.max(lean,0.12); sound.pot(inWorld([SIEVE_AT.a,SIEVE_AT.y,SIEVE_AT.b]),940,{ loud:0.25 }); } };
  const under = () => { const [x,z] = place(SIEVE_AT.a,SIEVE_AT.b); return Math.hypot(walker.x-x,walker.z-z)<1.25; };
  function find() {
    if (doing || !game.flat) return null; const { yaw,pitch } = game;
    if (pitch<-0.22 && hung() && under() && game.flat.isOn('kitchen')) return PUSH;
    if (stoveAt(walker,yaw)) { if (!stands()) { if (has(bought(KETTLE))) return PUT; } else return fire ? fire.t<BOILS ? STOP : OFF : LIGHT; }
    if (sillAt(walker,yaw)) { if (carried().length) return SHELVE; if (full>=0) return DRINK; if (hot && first()>=0) return TEA; }
    if (hot && bathAt(walker,yaw)?.id==='tub' && !game.flat.dark?.root.visible) return BATH;
    return !hung() && has(bought(SIEVE)) && under() && pitch<0.35 ? HANG : null;
  }
  // Tea for somebody else (pantry.js): `at` is where on the plan of the flat, and `top` how high over that the spout has to be.
  const feed = (at,top,then) => { doing = { what:'feed',t:0,to:inWorld([at.a,at.y,at.b]),top,then,shot:{ eye:inWorld([at.a+0.2,at.y+0.42,at.b-0.78]),aim:inWorld([at.a-0.04,at.y+0.18,at.b]),fov:44 } }; sound.trickle(1.8); };
  // From where one sees what is poured: over the sill, and over the edge of the tub.
  const SHOTS = { bath:{ eye:inWorld([THINGS.tub[0]+0.15,1.45,1.35]),aim:inWorld([THINGS.tub[0]-0.05,0.55,0.35]),fov:52 } }, shots = MUGS_AT.map(({ a,b,y })=>({ eye:inWorld([a+0.13,y+0.27,b-0.52]),aim:inWorld([a+0.03,y+0.075,b]),fov:34 }));
  return {
    offer:{ where:['flat'],find,act(what) { game.held.clear(); what.act(); } },feed,get feeds() { return doing?.what==='feed'; },get on() { return !!doing; },get near() { return close.near; },get fire() { return fire?.t ?? null; },get hot() { return hot; },get full() { return full; },view:close.view,key(e) { return !!doing && e.code!=='KeyM'; },
    // For tests, and to look at it: how far the water is.
    boil(t) { fire = { t }; },
    step(delta) {
      const { flat } = game; close.step(delta,doing ? doing.shot ?? SHOTS[doing.what] ?? shots[doing.mug] : null); if (!flat?.kitchen) { if (fire) sound.kettle({ at:inWorld([KETTLE_AT.a,1,KETTLE_AT.b]) }); fire = doing = null; hot = 0; full = -1; return; }
      const { kitchen } = flat, all = mugs(); kitchen.show({ kettle:stands(),mugs:all,sieve:hung() }); hot = Math.max(0,hot-delta); let pours = null, gas = 0, much = hot>STAYS-25 ? 0.35*part(hot,STAYS-25,STAYS) : 0;
      if (fire) {
        const was = fire.t; fire.t += delta; gas = part(fire.t,0.5,0.8); const { simmer,whistles,steam } = boiling(fire.t), { at,far,doors } = earshot(walker,inWorld([KETTLE_AT.a,1,KETTLE_AT.b])); much = steam; sound.kettle({ at:[at[0],HOME.height+1.1,at[1]],simmer,whistles,loud:0.72**doors/(1+0.22*far),dull:11000*0.5**doors });
        if (was<DRY && fire.t>=DRY) { fire = null; hot = 0; game.cheer('Ceainicu’ o tăcut. N-a mai rămas apă.',true); }
      } else sound.kettle({ at:inWorld([KETTLE_AT.a,1,KETTLE_AT.b]) });
      // The kettle comes to the mug or to the tub, tips and goes back.
      const { kettle } = kitchen; kettle.position.copy(kitchen.rests); kettle.rotation.set(0,-0.6,0); kitchen.mugs.forEach((m,i)=>{ m.position.copy(kitchen.stands[i]); m.rotation.set(0,0.35-0.2*i,0); kitchen.tea(i,i===full ? 1 : 0); });
      if (doing) {
        doing.t += delta; const { what,t,mug } = doing, long = TAKES[what];
        if (what==='drink') { const m = kitchen.mugs[mug], up = glide(part(t,0.2,0.9))-glide(part(t,2,2.7)), eye = shots[mug].eye, at = kitchen.stands[mug], sip = part(t,0.9,2); m.position.set(at.x+(eye[0]-at.x)*0.62*up,at.y+(eye[1]-at.y)*0.5*up,at.z+(eye[2]-at.z)*0.62*up); m.rotation.x = 0.95*up*Math.min(1,2*sip)*(eye[2]>at.z ? 1 : -1); kitchen.tea(mug,1-sip); much = 0; }
        else {
          const tips = glide(part(t,0.55,1))-glide(part(t,long-0.75,long-0.35)), [x,y,z] = doing.to ?? (what==='tea' ? kitchen.stands[mug].toArray() : inWorld([THINGS.tub[0]-0.05,0.42,THINGS.tub[1]])), top = doing.top ?? (what==='tea' ? 0.105 : 0.42); kettle.rotation.set(0,what==='bath' ? 0.5 : 0,-0.72*tips); const s = -0.72*tips, sx = 0.163*Math.cos(s)-0.142*Math.sin(s), sy = 0.163*Math.sin(s)+0.142*Math.cos(s), c = Math.cos(kettle.rotation.y); kettle.position.set(x-sx*c,y+top-sy+0.05*(1-tips),z+sx*Math.sin(kettle.rotation.y));
          const runs = part(t,0.95,1.1)*(1-part(t,long-0.85,long-0.7)); if (what==='tea') { const k = part(t,1,long-0.75); kitchen.tea(mug,k); if (runs>0.5) pours = y+0.012+HIGH*k; much = 0.5; } else if (what==='feed') { if (runs>0.5) pours = y+0.17; much = 0.5; } else { if (runs>0.5) pours = y-0.2; much = 0.3+0.7*tips; }
        }
        if (t>long) { if (what==='tea') full = mug; else if (what==='drink') { full = -1; nth = (mug+1)%4; if (drunk<CUPS.length) game.cheer(CUPS[drunk++]); sound.clack(0.25); } else if (what==='feed') { hot = 0; doing.then?.(); } else { hot = 0; game.cheer(washed++ ? 'Încă un ceainic. Amu ajunge și pentru urechi.' : 'Apă caldă! Prima din mai.'); } doing = null; }
      }
      // It turns on its wire until it has had enough, and swings a little meanwhile.
      spin *= Math.exp(-0.32*delta); turned += spin*delta; tilt += 2.9*delta; lean *= Math.exp(-0.42*delta);
      kitchen.step(delta,{ gas,much,turned,leans:lean*Math.sin(tilt*1.6),pours,clear:doing?.what==='bath' });
    }
  };
}
