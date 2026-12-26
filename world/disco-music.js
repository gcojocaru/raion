// The music of the disco: four songs of our own in the manner of 1995, because those one heard then belong to somebody. They are written down here as notes, played once into memory by the browser itself, and then only run.
// The lights and the dancers go by the same beat (`createDeck`), so nobody has to listen to the sound to keep time. Everything up to `perform` works without a page.

// A line of notes: name and length in sixteenths, `-` is a rest. One bar has 16.
const TONES = { c:0,'c#':1,d:2,eb:3,e:4,f:5,'f#':6,g:7,ab:8,a:9,bb:10,b:11 };
export const pitch = name => { const [,tone,octave] = /^([a-g](?:#|b)?)(\d)$/.exec(name); return 12*(+octave+1)+TONES[tone]; };
export const hertz = midi => 440*2**((midi-69)/12);
export function line(text) { let at = 0; return text.trim().split(/\s+/).map(word=>{ const [name,long] = word.split(':'), note = { at,long:+long,midi:name==='-' ? null : pitch(name) }; at += +long; return note; }); }
const chord = text => text.split(' ').map(pitch);
// Which sixteenths of a bar are struck.
const hits = text => [...text].flatMap((c,i)=>c==='x' ? [[i,1]] : c==='o' ? [[i,0.55]] : []);

// `chords` last a bar each and go round. A part is a pattern for one bar or a melody of several, and a section says for how many bars which parts play.
// `lift` is how much is going on, from 0 to 1. The lights and the dancers take it from here.
export const SONGS = [
  { id:'neon',bpm:134,chords:['a3 c4 e4','f3 a3 c4','c4 e4 g4','g3 b3 d4'],roots:['a1','f1','c2','g1'],lead:'saw',
    hook:'e5:3 e5:3 d5:2 c5:2 d5:2 e5:4  c5:3 c5:3 a4:2 c5:2 d5:2 c5:4  e5:3 e5:3 g5:2 e5:2 d5:2 c5:4  d5:3 d5:3 b4:2 g4:2 b4:2 d5:4  e5:3 e5:3 d5:2 c5:2 d5:2 e5:4  a5:3 a5:3 g5:2 f5:2 e5:2 c5:4  g5:3 g5:3 e5:2 d5:2 c5:2 e5:4  d5:3 b4:3 d5:2 a4:6 -:2',
    arp:'x.xx.xx.x.xx.xx.',bass:'..x...x...x...xo',
    sections:[['in',8,0.45,'kick hat arp'],['bass',8,0.6,'kick clap hat bass arp'],['hook',16,1,'kick clap hat open bass hook pad'],['rest',8,0.2,'pad arp'],['build',4,0.5,'pad arp roll'],['hook',16,1,'kick clap hat open bass hook pad arp'],['out',4,0.5,'kick hat bass']] },
  { id:'keys',bpm:125,chords:['c4 eb4 g4 bb4','ab3 c4 eb4 g4','eb4 g4 bb4 d5','bb3 d4 f4 ab4'],roots:['c2','ab1','eb2','bb1'],lead:'organ',
    hook:'g5:2 -:1 g5:2 -:1 f5:2 eb5:4 c5:4  eb5:2 -:1 eb5:2 -:1 f5:2 g5:6 -:2  bb5:2 -:1 g5:2 -:1 f5:2 g5:4 eb5:4  f5:3 eb5:3 d5:2 bb4:6 -:2  g5:2 -:1 g5:2 -:1 f5:2 eb5:4 g5:4  c5:2 -:1 eb5:2 -:1 f5:2 ab5:6 -:2  g5:2 -:1 bb5:2 -:1 g5:2 f5:4 eb5:4  d5:3 f5:3 d5:2 c5:6 -:2',
    piano:'x..x..x..x..x.x.',bass:'x..x..x...x.x.x.',
    sections:[['in',8,0.4,'kick hat piano'],['bass',8,0.6,'kick clap hat open bass piano'],['hook',16,0.95,'kick clap hat open bass piano hook'],['rest',8,0.25,'piano pad'],['build',4,0.5,'pad piano roll'],['hook',16,1,'kick clap hat open bass piano hook pad'],['out',4,0.5,'kick hat piano']] },
  // For whoever has somebody to hold on to.
  { id:'couples',bpm:116,pairs:true,chords:['d4 f4 a4','g3 bb3 d4','a3 c#4 e4','d4 f4 a4'],roots:['d2','g1','a1','d2'],lead:'accordion',
    hook:'a4:3 d5:3 e5:2 f5:6 -:2  g5:3 f5:3 d5:2 bb4:6 -:2  c#5:3 e5:3 g5:2 a5:4 e5:4  f5:3 e5:3 c#5:2 d5:6 -:2  a4:3 d5:3 f5:2 a5:6 -:2  bb5:3 a5:3 g5:2 d5:6 -:2  e5:3 g5:3 e5:2 c#5:4 a4:4  d5:3 e5:3 c#5:2 d5:6 -:2',
    piano:'..x..x.x..x..x.x',bass:'x.....x.x...x...',shake:'x.oxx.oxx.oxx.ox',drum:'x.....x.x.......',
    sections:[['in',4,0.35,'shake piano'],['bass',8,0.55,'drum shake rim bass piano'],['hook',16,0.8,'drum shake rim bass piano hook'],['rest',8,0.4,'shake bass pad piano'],['hook',16,0.85,'drum shake rim clap bass piano hook pad'],['out',4,0.4,'drum shake piano']] },
  // Everybody knows the steps, and nobody admits it.
  { id:'ducks',bpm:128,together:'ducks',chords:['c4 e4 g4','c4 e4 g4','g3 b3 d4','g3 b3 d4','g3 b3 d4','f3 a3 c4','g3 b3 d4','c4 e4 g4'],roots:['c2','g1','g1','d2','g1','f1','g1','c2'],lead:'accordion',
    hook:'c5:2 e5:2 g5:2 e5:2 c5:2 e5:2 g5:4  a5:2 g5:2 e5:2 g5:2 c5:8  b4:2 d5:2 g5:2 d5:2 b4:2 d5:2 g5:4  f5:2 e5:2 d5:2 f5:2 b4:8  d5:2 f5:2 b5:2 f5:2 d5:2 f5:2 b5:4  a5:2 f5:2 c5:2 f5:2 a5:8  g5:2 f5:2 e5:2 d5:2 c5:2 b4:2 a4:2 b4:2  c5:4 g5:4 c5:4 -:4',
    piano:'....x.......x...',bass:'x.......x.......',
    sections:[['in',4,0.5,'kick hat bass piano'],['hook',16,0.9,'kick clap hat bass piano hook'],['hook',16,1,'kick clap hat open bass piano hook'],['hook',8,1,'kick clap hat open bass piano hook pad'],['out',2,0.5,'kick piano bass']] }
];
export const bars = song => song.sections.reduce((n,[,long])=>n+long,0), beats = song => 4*bars(song), seconds = song => beats(song)*60/song.bpm;
// Which section a beat falls into, how far that has got, and what plays in it.
export function sectionAt(song,beat) {
  let from = 0; const at = ((beat%beats(song))+beats(song))%beats(song);
  for (const [name,long,lift,parts] of song.sections) { if (at<from+4*long) return { name,lift,parts:parts.split(' '),from,long:4*long,at:(at-from)/(4*long) }; from += 4*long; }
}

// Every note of a song: { part, at in beats, long in beats, midi, loud }.
export function score(song) {
  const all = [], hook = line(song.hook), long = hook.reduce((n,o)=>n+o.long,0), note = (part,at,length,midi,loud = 1) => all.push({ part,at,long:length,midi,loud }); let bar = 0;
  for (const [,count,,list] of song.sections) {
    const parts = new Set(list.split(' '));
    for (let k=0;k<count;k++,bar++) {
      const b = 4*bar, tones = chord(song.chords[bar%song.chords.length]), root = pitch(song.roots[bar%song.roots.length]), last = k===count-1;
      if (parts.has('kick')) for (let i=0;i<4;i++) note('kick',b+i,0.3,null);
      if (parts.has('drum')) for (const [i,v] of hits(song.drum)) note('kick',b+i/4,0.3,null,0.85*v);
      if (parts.has('clap')) for (const i of [1,3]) note('clap',b+i,0.2,null);
      if (parts.has('rim')) for (const i of [3,6,10,12]) note('rim',b+i/4,0.1,null,i===12 ? 1 : 0.7);
      if (parts.has('hat')) for (let i=0;i<16;i++) if (i%4!==2 || !parts.has('open')) note('hat',b+i/4,0.06,null,[1,0.45,0.8,0.45][i%4]);
      if (parts.has('open')) for (let i=0;i<4;i++) note('open',b+i+0.5,0.2,null);
      if (parts.has('shake')) for (const [i,v] of hits(song.shake)) note('hat',b+i/4,0.08,null,0.9*v);
      // Faster and faster, and then the hook.
      if (parts.has('roll')) { const each = k<count/2 ? 4 : last ? 1 : 2; for (let i=0;i<16;i+=each) note('snare',b+i/4,0.1,null,0.35+0.6*(k+i/16)/count); }
      if (last && parts.has('kick') && parts.has('clap')) for (const i of [13,14,15]) note('snare',b+i/4,0.1,null,0.5+0.1*(i-13));
      if (parts.has('bass')) for (const [i,v] of hits(song.bass)) note('bass',b+i/4,0.24*(song.pairs ? 2 : 1),song.together ? root+(i ? 7 : 12) : root+(i%8===6 ? 12 : 0)+(song.pairs ? 12 : 0),v);
      if (parts.has('piano')) for (const [i,v] of hits(song.piano)) tones.forEach(m=>note('piano',b+i/4,song.together ? 0.22 : 0.42,m+(song.id==='keys' ? 0 : 12),v));
      if (parts.has('pad')) tones.forEach(m=>note('pad',b,4,m,1));
      if (parts.has('arp')) hits(song.arp).forEach(([i],n)=>note('arp',b+i/4,0.16,tones[n%tones.length]+12*(1+(n>>2)%2),0.7+0.3*(i%4===0)));
      if (parts.has('hook')) { const from = 16*(k%(long/16)); for (const o of hook) if (o.midi!==null && o.at>=from && o.at<from+16) note('hook',b+(o.at-from)/4,o.long/4*0.92,o.midi); }
    }
  }
  return all;
}

// How loud each part is in the mix, unless a song has a `mix` of its own on top of it.
const MIX = { kick:1,clap:0.42,snare:0.34,rim:0.3,hat:0.17,open:0.2,bass:0.5,piano:0.13,pad:0.05,arp:0.085,hook:0.2 };
const RATE = 32000, DRUMS = new Set(['kick','clap','snare','rim','hat','open']), chain = (...nodes) => { nodes.reduce((a,b)=>(a.connect(b),b)); return nodes[0]; };

// Plays every different sound of a song once, one after another on a single tape, and says where each begins and how long it is.
async function kit(song,notes,beat) {
  const sounds = new Map(); let end = 0; for (const { key,part,midi,long } of notes) if (!sounds.has(key)) { const lasts = Math.ceil((long*beat+(DRUMS.has(part) ? 0.4 : part==='piano' ? 0.25 : 0.15))*RATE); sounds.set(key,{ from:end,lasts,part,midi,long:long*beat }); end += lasts; }
  const ctx = new OfflineAudioContext(1,end,RATE), out = ctx.destination, noise = hiss(ctx), gain = v => new GainNode(ctx,{ gain:v }), filter = (type,frequency,Q = 0.7) => new BiquadFilterNode(ctx,{ type,frequency,Q });
  const hold = (param,t,loud,long,attack = 0.004,fall = 0.05) => { param.setValueAtTime(0,t); param.linearRampToValueAtTime(loud,t+attack); param.setValueAtTime(loud,Math.max(t+attack,t+long-fall)); param.linearRampToValueAtTime(0,t+long); };
  const fade = (param,t,loud,long,attack = 0.002) => { param.setValueAtTime(0,t); param.linearRampToValueAtTime(loud,t+attack); param.exponentialRampToValueAtTime(loud*0.001,t+long); param.setValueAtTime(0,t+long); };
  const wave = (type,f,t,long,to,detune = 0) => { const o = new OscillatorNode(ctx,{ type,frequency:f,detune }); o.connect(to); o.start(t); o.stop(t+long+0.02); return o; };
  const blow = (t,long,loud,...through) => { const s = new AudioBufferSourceNode(ctx,{ buffer:noise }), g = gain(0); fade(g.gain,t,loud,long); chain(s,...through,g,out); s.start(t,(t*7.13)%1.5,long+0.02); };
  const VOICES = {
    kick(t) { const g = gain(0), o = wave('sine',165,t,0.36,g); o.frequency.setValueAtTime(165,t); o.frequency.exponentialRampToValueAtTime(48,t+0.075); fade(g.gain,t,1,0.36); g.connect(out); blow(t,0.012,0.35,filter('highpass',2500)); },
    clap(t) { for (const d of [0,0.011,0.024]) blow(t+d,0.05,0.8,filter('bandpass',1500,1.1)); blow(t+0.03,0.17,0.7,filter('bandpass',1700,0.8)); },
    snare(t) { const g = gain(0); wave('triangle',196,t,0.12,g); fade(g.gain,t,0.6,0.12); g.connect(out); blow(t,0.14,1,filter('highpass',1400)); },
    rim(t) { const g = gain(0); wave('triangle',840,t,0.05,g); wave('sine',1660,t,0.05,g); fade(g.gain,t,0.6,0.05); g.connect(out); },
    hat(t) { blow(t,0.045,1,filter('highpass',8200)); },open(t) { blow(t,0.17,1,filter('highpass',7000)); },
    bass(t,long,f) { const g = gain(0), low = filter('lowpass',900,4); low.frequency.setValueAtTime(1500,t); low.frequency.exponentialRampToValueAtTime(260,t+0.18); wave('sawtooth',f,t,long,low); wave('square',f/2,t,long,low); chain(low,g,filter('lowpass',song.pairs || song.together ? 620 : 1100,2),out); hold(g.gain,t,0.75,long); },
    piano(t,long,f) { const g = gain(0), low = filter('lowpass',Math.min(9000,f*9)); low.frequency.setValueAtTime(Math.min(9000,f*11),t); low.frequency.exponentialRampToValueAtTime(f*2.5,t+0.5); wave('sawtooth',f,t,long+0.2,low,-4); wave('triangle',f,t,long+0.2,low,5); wave('sine',2*f,t,long+0.2,low); chain(low,g,out); fade(g.gain,t,1,long+0.2,0.003); },
    pad(t,long,f) { const g = gain(0); for (const d of [-11,0,12]) wave('sawtooth',f,t,long*1.05,g,d); hold(g.gain,t,1,long*1.05,0.18,0.3); chain(g,filter('lowpass',1500),out); },
    arp(t,long,f) { const g = gain(0); wave('square',f,t,long+0.1,g); fade(g.gain,t,1,long+0.1); g.connect(out); },
    hook(t,long,f) {
      const g = gain(0), kind = song.lead; if (kind==='saw') { const low = filter('lowpass',6500); for (const d of [-14,-6,0,7,15]) wave('sawtooth',f,t,long,low,d); wave('square',f/2,t,long,low); low.connect(g); hold(g.gain,t,0.34,long,0.006,0.04); }
      else if (kind==='organ') { for (const [k,much] of [[1,0.8],[2,0.45],[3,0.3],[0.5,0.5]]) { const part = gain(much); wave('sine',f*k,t,long,part); part.connect(g); } hold(g.gain,t,0.75,long,0.004,0.05); }
      // Two strings struck over and over, faster than one can count.
      else if (kind==='mandolin') { const body = filter('peaking',1900,0.9); body.gain.value = 6; wave('triangle',f,t,long,body,-5); wave('sawtooth',f,t,long,body,6); chain(body,filter('lowpass',4200),g); g.gain.setValueAtTime(0,t); for (let at=0,i=0;at<long-0.03;at+=0.072,i++) { g.gain.linearRampToValueAtTime(i ? 0.44+0.08*Math.sin(37*at) : 0.7,t+at+0.003); g.gain.exponentialRampToValueAtTime(0.07,t+Math.min(long,at+0.066)); } g.gain.linearRampToValueAtTime(0,t+long+0.02); }
      // Two reeds a little apart, as in every accordion.
      else { const low = filter('lowpass',3400), reed = filter('peaking',1300,1); reed.gain.value = 7; for (const d of [-9,9]) wave('sawtooth',f,t,long,low,d); wave('square',2*f,t,long,low,3); chain(low,reed,g); hold(g.gain,t,0.3,long,0.02,0.05); }
      g.connect(out);
    }
  };
  for (const { from,part,midi,long } of sounds.values()) VOICES[part](from/RATE,long,midi===null ? 0 : hertz(midi));
  return { sounds,tape:(await ctx.startRendering()).getChannelData(0) };
}
// Plays a song into memory: lays its sounds on three tapes, the drums, what lies under the melody and the melody, and sends those through a hall. `rest` lets the page draw in between.
export async function perform(song,rest = () => new Promise(done=>setTimeout(done))) {
  const beat = 60/song.bpm, notes = score(song).map(o=>({ ...o,key:[o.part,o.midi,o.long].join() })), { sounds,tape } = await kit(song,notes,beat), size = Math.ceil((seconds(song)+1.2)*RATE), start = 0.05*RATE;
  const ctx = new OfflineAudioContext(2,size,RATE), rolls = Array.from({ length:3 },()=>ctx.createBuffer(1,size,RATE)), [drums,bed,tune] = rolls.map(r=>r.getChannelData(0)); let since = performance.now(); const pause = async () => { if (performance.now()-since>7) { await rest(); since = performance.now(); } };
  for (const { key,part,at,loud } of notes) {
    const { from,lasts } = sounds.get(key), to = DRUMS.has(part) ? drums : part==='hook' || part==='arp' ? tune : bed, first = Math.round(start+at*beat*RATE), v = MIX[part]*loud*(song.mix?.[part] ?? 1);
    for (let i=0,n=Math.min(lasts,size-first);i<n;i++) to[first+i] += v*tape[from+i]; await pause();
  }
  // Everything else makes room for the drum, which is what makes it breathe.
  const low = song.together || song.pairs ? 0.75 : 0.42, long = Math.round(Math.min(0.24,0.62*beat)*RATE);
  for (const { part,at,loud } of notes) if (part==='kick' && loud>0.6) { const first = Math.round(start+at*beat*RATE); for (let i=0;i<long && first+i<size;i++) { const k = low+(1-low)*i/long; bed[first+i] *= k; tune[first+i] *= k; } await pause(); }
  const gain = v => new GainNode(ctx,{ gain:v }), side = pan => new StereoPannerNode(ctx,{ pan }), room = new ConvolverNode(ctx,{ buffer:hall(ctx) }), press = new DynamicsCompressorNode(ctx,{ threshold:-14,ratio:3.5,knee:10,attack:0.006,release:0.16 });
  press.connect(ctx.destination); chain(room,gain(0.2),press); const [d,b,t] = rolls.map(buffer=>{ const s = new AudioBufferSourceNode(ctx,{ buffer }); s.start(); return s; });
  chain(d,gain(0.95),press); chain(d,gain(0.12),room); chain(b,press); chain(b,gain(0.55),room); chain(t,side(-0.08),press); chain(t,gain(0.55),room);
  const echo = new DelayNode(ctx,{ delayTime:beat*0.75,maxDelayTime:2 }); chain(t,gain(0.45),echo); chain(echo,new BiquadFilterNode(ctx,{ type:'lowpass',frequency:3200 }),gain(0.34),echo); chain(echo,gain(0.34),side(0.4),press);
  return level(await ctx.startRendering());
}
// How far to turn each song up, so that all are as loud and none clips.
function level(record) { let sum = 0, top = 0, n = 0; for (const i of [0,1]) { const side = record.getChannelData(i); for (let k=0;k<side.length;k+=5) { const v = side[k]; sum += v*v; n++; if (v>top || -v>top) top = Math.abs(v); } } return { record,gain:Math.min(0.2/Math.sqrt(sum/n || 1),0.92/(top || 1)) }; }
const random = seed => () => (seed = (seed*16807)%2147483647)/2147483647-0.5;
function hiss(ctx) { const b = ctx.createBuffer(1,2*RATE,RATE), d = b.getChannelData(0), r = random(77); for (let i=0;i<d.length;i++) d[i] = 2*r(); return b; }
// A high hall with a bare floor and much velvet.
function hall(ctx) { const long = 1.3, b = ctx.createBuffer(2,long*RATE,RATE); for (const i of [0,1]) { const d = b.getChannelData(i), r = random(501+i); let soft = 0; for (let k=0;k<d.length;k++) { const t = k/RATE; soft += (2*r()-soft)*(0.75-0.45*t/long); d[k] = soft*Math.exp(-4.6*t)*(t<0.012 ? 0 : 1); } } return b; }

// The deck: one song after another, and the beat it has come to. It runs on by the clock of the page while nobody has allowed any sound yet, so the hall never stands still.
export function createDeck({ on = true,first = 0,songs = SONGS } = {}) {
  let ctx = null, song = first, beat = 0, tape = null, far, volume, wanted = on, from = 0, count = 0, closed = false; const records = new Map();
  // Only the song that runs and the next are kept, because each takes thirty megabytes.
  function record(i) { if (!records.has(i)) { const one = { ready:null }; records.set(i,one); one.coming = perform(songs[i]).then(r=>{ one.ready = r; return r; }); } return records.get(i); }
  const next = () => (song+1)%songs.length;
  function play() {
    const one = record(song); if (!ctx || !one.ready || tape) return; const offset = beat*60/songs[song].bpm; from = ctx.currentTime-offset;
    tape = new AudioBufferSourceNode(ctx,{ buffer:one.ready.record }); chain(tape,new GainNode(ctx,{ gain:one.ready.gain }),far); tape.start(0,0.05+offset);
  }
  function stop() { if (!tape) return; const old = tape; tape = null; old.stop(ctx.currentTime+0.02); }
  function change(i) { stop(); song = i; beat = 0; count++; for (const k of [...records.keys()]) if (k!==song) records.delete(k); record(song).coming.then(()=>closed || record(next())); play(); }
  return {
    get song() { return songs[song]; },get beat() { return beat; },get on() { return wanted; },
    // Counts the songs, so that others can tell when a new one has begun.
    get count() { return count; },
    get heard() { return !!tape && ctx.state==='running'; },
    ready:() => record(song).coming,
    // Browsers let a page make a sound only once somebody has pressed something.
    wake() {
      if (!ctx) { ctx = new AudioContext({ latencyHint:'playback' }); far = new BiquadFilterNode(ctx,{ type:'lowpass',frequency:200,Q:0.4 }); volume = new GainNode(ctx,{ gain:0 }); far.connect(volume); volume.connect(ctx.destination); }
      if (ctx.state==='suspended') ctx.resume(); play();
    },
    set(to) { wanted = to; if (to) this.wake(); },
    pause(away) { if (ctx) away ? ctx.suspend() : ctx.resume(); },
    another() { change(next()); },
    // For whoever does not come back to this deck. A browser allows only a few of these contexts.
    close() { closed = true; stop(); records.clear(); ctx?.close(); ctx = null; },
    // `depth` is 0 on the square and 1 in the hall (disco-plan.js), and `far` in metres is how far one is from the door. A wall lets through only the bass.
    step(delta,{ depth = 1,away = 0 } = {}) {
      const { bpm } = songs[song], long = beats(songs[song]);
      if (this.heard) { const now = (ctx.currentTime-from-(ctx.outputLatency || 0))*bpm/60; beat += delta*bpm/60; const off = now-beat; beat += Math.abs(off)>0.25 ? off : off*Math.min(1,4*delta); } else beat += delta*bpm/60;
      if (beat>=long+1) change(next()); else if (beat<0) beat = 0; play();
      if (volume) { const t = ctx.currentTime; volume.gain.setTargetAtTime(wanted ? 0.1/(1+0.09*away)+0.75*depth**1.6 : 0,t,0.12); far.frequency.setTargetAtTime(170*(110**depth),t,0.1); }
    }
  };
}
