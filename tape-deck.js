// What plays the cassettes of the bazaar (world/tapes.js). At the stall the seller puts in whatever one looks at (kiosk.js), so that everybody hears what is really on it before paying.
// In flat 79 F at the player from the depot puts in one he has bought, R the next, and it stops by itself at the end of the tape, as they did.
import { TALKS } from './world/bazaar-talk.js';
import { STALLS, at } from './world/bazaar-plan.js';
import { PLAYER as STAND } from './world/cassettes.js';
import { PLAYER } from './world/depot-plan.js';
import { earshot } from './world/flat-plan.js';
import { HOME } from './world/stair-plan.js';
import { TAPES, bought } from './world/stall-goods.js';
import { DARK, STOPS, lasts, recorded } from './world/tapes.js';

// Seconds: until the door is shut and the button pressed, how long he waits with what he has to say, and how long after the light has gone one hears his mother. How near and how much ahead the player is that one means.
export const LOADS = 0.7, REMARK = 3.5, MOTHER = DARK+STOPS+1.1; const NEAR = 1.35, AHEAD = 0.7;
const of = id => TAPES.find(t=>t.id===id), STOP = { does:'oprește caseta' }, PUT = new Map(TAPES.map(t=>[t.id,{ put:t,does:`pune „${t.name}”` }]));

// `hush` turns the radio off, because two at once is too much for one room.
export function createTapeDeck(game,kiosks,hush = () => {}) {
  const { story,sound,walker } = game, stand = at(STALLS.find(s=>s.goods==='cassettes'),STAND.x,STAND.z), FLAT = [PLAYER.x,HOME.height+0.2,PLAYER.z], records = new Map(), samples = new Float32Array(512);
  // `now` is what is in it: the cassette, whether at the stall or at home, and the seconds since the lid was shut. `out` is the way its sound takes.
  let now = null, out = null, last = null, told = false, idle = 0;
  const mine = () => TAPES.filter(t=>story.has(bought(t))), nextOf = tape => { const all = mine(); return all[(all.indexOf(tape)+1)%all.length]; };

  function record(tape) {
    const { context } = sound; if (!records.has(tape.id)) { const one = { ready:null }; records.set(tape.id,one); recorded(tape.plays,context,sound.tape.waltz).then(b=>{ one.ready = b; }).catch(error=>{ console.warn('No tape',tape.id,error); }); } return records.get(tape.id);
  }
  // A small loudspeaker in a plastic box: no depth, and a little too much in the middle.
  function wire(context) {
    const filter = (type,frequency,gain = 0) => new BiquadFilterNode(context,{ type,frequency,gain,Q:0.8 }), inlet = filter('highpass',95), far = filter('lowpass',6500), volume = new GainNode(context,{ gain:0 }), ear = new AnalyserNode(context,{ fftSize:512 }), place = new PannerNode(context,{ panningModel:'HRTF',distanceModel:'inverse',refDistance:1.8 });
    [inlet,filter('peaking',1250,3.5),ear,far,volume,place,sound.out].reduce((a,b)=>(a.connect(b),b)); return { context,inlet,far,volume,ear,place };
  }
  function silence() { if (!now?.tape) return; const { tape } = now, end = sound.context.currentTime+0.04; now.tape = null; try { tape.stop(end); } catch { /* it had not begun */ } }
  function stop(quiet = false) { if (!now) return; silence(); now = null; if (!quiet) sound.clack(0.35); }
  function put(tape,where) { const change = !!now; silence(); if (change) sound.clack(0.3); now = { is:tape,where,t:0,tape:null,said:false }; last = tape; }
  // It begins once the lid is shut and the song is there. Without any sound the reels turn all the same.
  function play() {
    const { context } = sound; if (now.tape || now.t<LOADS || context?.state!=='running' || now.is.plays==='waltz' && !sound.tape.waltz) return; const { ready } = record(now.is); if (!ready) return void (now.t = LOADS);
    if (out?.context!==context) out = wire(context); const from = now.t-LOADS; if (from>=ready.duration) return; now.tape = new AudioBufferSourceNode(context,{ buffer:ready }); now.tape.connect(out.inlet); now.tape.start(0,from); if (from<0.2) sound.click(true);
  }

  const looks = () => { const dx = PLAYER.x-walker.x, dz = PLAYER.z-walker.z, far = Math.hypot(dx,dz); return far<NEAR && (far<0.35 || -(dx*Math.sin(game.yaw)+dz*Math.cos(game.yaw))/far>AHEAD); };
  function begin(tape) { hush(); put(tape,'flat'); game.held.clear(); game.turn(Math.atan2(walker.x-PLAYER.x,walker.z-PLAYER.z),0.95); }
  return {
    stop,get on() { return !!now; },get plays() { return now && { id:now.is.id,where:now.where,t:Math.max(0,now.t-LOADS),sounds:!!now.tape }; },
    offer:{ where:['flat'],find:()=>story.has('chapter_three') && story.has('keep') && looks() ? now?.where==='flat' ? STOP : mine().length ? PUT.get(nextOf(last).id) : null : null,
      says:what=>what.does+(what===STOP && mine().length>1 ? `, R – pune „${nextOf(now.is).name}”` : ''),act(what) { what===STOP ? stop() : begin(what.put); } },
    // R at the player, while something is in it.
    skip(what) { if (what!==STOP || mine().length<2) return false; begin(nextOf(now.is)); return true; },
    step(delta) {
      const stall = game.place.kiosks?.find(k=>k.goods==='cassettes'), chosen = stall && kiosks.chosen?.goods==='cassettes' ? of(kiosks.chosen.id) : null;
      if (chosen && (now?.where!=='stall' || now.is!==chosen)) put(chosen,'stall');
      if (now?.where==='stall' && !stall || now?.where==='flat' && !story.has(bought(now.is))) stop(true);
      // What was played is forgotten once he is neither there nor at home, because each takes a few megabytes.
      idle = now || stall || game.home ? 0 : idle+delta; if (idle>5 && records.size) records.clear();
      let loud = 0, far = 0; if (now) {
        const { context } = sound, running = context?.state==='running', still = running && !now.tape && now.t>=LOADS; if (!still) now.t += delta; play(); const t = now.t-LOADS, all = lasts(now.is.plays); far = Math.min(1,t/all);
        if (now.where==='stall' && t>REMARK && now.is.plays!=='blank') game.praise('cassettes');
        if (now.is.plays==='rap' && !now.said && t>MOTHER) { now.said = true; mother(); }
        // At the stall it begins again for as long as one looks at it, and at home the button jumps out.
        if (t>all) { if (chosen) { silence(); Object.assign(now,{ t:0,said:false }); } else stop(); }
        // The others are played for him meanwhile, one after the other, so that the next one is there at once.
        if (chosen && now.tape && ![...records.values()].some(r=>!r.ready)) { const next = TAPES.find(t=>!records.has(t.id)); if (next) record(next); }
        if (now && out && running) level(context); if (now?.tape) { out.ear.getFloatTimeDomainData(samples); for (const v of samples) loud = Math.max(loud,Math.abs(v)); }
      }
      const turns = { far,loud:Math.min(1,1.4*loud),speed:now && now.t<LOADS ? 0 : now?.is.plays==='rap' && now.t-LOADS>DARK ? Math.max(0,1-(now.t-LOADS-DARK)/STOPS) : 1 };
      // Until somebody wants to hear something the one with the skull is in it, and plays a waltz.
      if (stall) Object.assign(stall.wares.deck,now?.where==='stall' ? { ...turns,plays:now.is.id } : { plays:'tape_metal',far:0.3,loud:0.25,speed:1 }); game.flat?.reels?.step(delta,now?.where==='flat' ? { ...turns,plays:now.is.id } : {});
    }
  };
  function level(context) {
    const t = context.currentTime, ease = (param,value,slow = 0.12) => param.setTargetAtTime(value,t,slow), { place,volume,far } = out, quiet = game.talking ? 0.35 : 1; let spot, much, bright;
    if (now.where==='stall') { spot = [stand.x,1.1,stand.z]; much = 0.8; bright = 6500; }
    else if (game.home) { const heard = earshot(game.camera.position,FLAT); spot = [heard.at[0],FLAT[1],heard.at[1]]; much = 0.8*0.6**heard.doors*(heard.doors ? Math.min(1,2.5/heard.far) : 1); bright = 6500*0.42**heard.doors; } else { spot = FLAT; much = 0; bright = 300; }
    [place.positionX,place.positionY,place.positionZ].forEach((param,i)=>ease(param,spot[i],0.05)); ease(volume.gain,quiet*much); ease(far.frequency,bright);
  }
  // Her voice is on the tape, so one hears it each time, and reads it once.
  function mother() {
    const { says,by,sound:file } = TALKS.cassettes.mama; if (now.where==='stall' && game.praise('cassettes','mama')) return;
    if (file) sound.say([[file,now.where==='stall' ? [stand.x,1.1,stand.z] : FLAT]]); if (now.where==='flat' && !told && !story.heard('bazaar-cassettes','mama')) { told = true; game.say(`${by}: „${says}”`); }
  }
}
