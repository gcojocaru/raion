// What the yard sounds like. Rain, thunder, birds, children and the street are recordings, the wind and the trolleybus are made here.
import { ROUND } from '../tap.js';
import { LANE } from './timetable.js';
import { ENTRY, HOME } from './stair-plan.js';
import { RADIO, earshot } from './flat-plan.js';
import { NEXT, nextDoor, plates, telly } from './next-door.js';
import { DEPOT } from './depot-plan.js';
import { STAIRS, CITY, FAILING } from './power.js';

const FILES = ['title','rain','gutter','street','children','crow','sparrow','pigeon','thunder-1','thunder-2','thunder-3','thunder-4','thunder-5','waltz','step-leaves','step-earth','step-stone','door','cough','thud','key','hinge','shut','pee','splatter','tap','flush','pipes','bell','yawn','ah'];
// The loops repeat after so many seconds. Their files hold a little more on both ends, so an mp3 decoder may add silence without a gap.
const LOOPS = { rain:18,gutter:13,street:48,children:42,waltz:40,title:64 }, PAD = 0.25;
// Water that runs only when somebody lets it, and repeats too. Where it lands: the recording, how loud and how bright.
const RUNS = { pee:5.2,splatter:5.4,tap:3.2 }, LANDS = { water:['pee',0.4,9000],china:['splatter',0.3,9000],floor:['splatter',0.5,2600],basin:['tap',0.5,9000] };
// Birds that are heard now and then: where one may end in the recording (or how long a piece of it to take), how far away and how high they sit.
const BIRDS = { crow:{ ends:[0.95,2,3.2],far:[18,60],high:16,loud:0.75 },sparrow:{ piece:[2,5],of:10.6,far:[7,22],high:4,loud:0.6 },pigeon:{ ends:[2.1,4.3,6.8],far:[10,28],high:12,loud:0.3 } };
// Sounds laid out in one file, one after the other: how many and how many seconds apart. Snow is dry leaves, slower and duller.
const SHEETS = { 'step-leaves':[7,0.5],'step-earth':[12,0.5],'step-stone':[14,0.5],door:[2,2],cough:[3,1.6],thud:[1,0.8],key:[3,1],hinge:[3,1.5],shut:[3,1.1] };
const STEPS = { stone:['step-stone',0.3,7000,1],earth:['step-earth',0.34,2600,0.85],leaves:['step-leaves',0.32,8000,1],snow:['step-leaves',0.4,2400,0.6],floor:['step-stone',0.17,1300,0.85],socks:['step-earth',0.13,520,0.8] };
// How loud the neighbours are who are heard through their doors (next-door.js).
const NEAR = { telly:0.2,plates:0.22 };
// Another yard's playground, behind the limestone block.
const ELSEWHERE = [-82,2,26];

// How loud everything is in this air, 0 to 1, and how many times a minute each bird calls. `gust` is how far the trees lean right now, `asleep` how many people sleep.
export function mixOf({ rain,snow,storm },dusk,gust,asleep = 0) {
  const day = 1-dusk, dry = Math.max(0,1-rain*1.6), hush = 1-0.55*snow;
  return { rain:0.5*rain**0.9,gutter:0.6*rain,street:(0.5-0.18*dusk)*hush*(1-0.35*rain)*(1-0.6*asleep),children:0.55*day*dry*(1-storm)*hush*Math.max(0,1-2*asleep),wind:0.5*gust**1.3,leaves:0.2*gust**1.8*(1-0.75*snow)*(1-0.4*rain),
    // Snow lies on the ground like felt.
    dull:snow ? 9000*(1-0.8*snow) : 9000,crow:4*day*(1-0.75*rain)*(1-storm),sparrow:5*day*dry*(1-0.6*snow),pigeon:1.5*day*dry*(1-snow) };
}
// High frequencies die away first behind the door. Runoff at the entrance stays distinct. The yard steps back while someone talks: even a storm stays under the voices.
export function shelter(cover,talking,home,iron) {
  // Two more walls and shut windows: at home the street is a murmur, and no runoff is near.
  if (home) return { cutoff:600,level:talking ? 0.03 : 0.08,gutter:1 };
  // Sheet iron keeps the rain off and nothing else: on the roof of the garages it drums louder than in the yard.
  if (iron) return { cutoff:5200,level:talking ? 0.2 : 0.62,gutter:1.1 };
  return { cutoff:20000*0.075**cover,level:(talking ? 0.18 : 0.5)*(1-0.53*cover),gutter:1+0.42*cover };
}
// What a foot lands on, from the plan of the ground [asphalt, worn earth, concrete].
export const footing = ([asphalt,,slab],leafy,snow) => snow>0.3 ? 'snow' : Math.max(asphalt,slab)>0.45 ? 'stone' : leafy ? 'leaves' : 'earth';
// Light arrives at once and sound at 340 m/s: the later the thunder, the softer and the duller it is.
export const thunderAt = metres => ({ wait:metres/340,loud:Math.min(1,1.15-metres/2600),bright:Math.max(260,9000*Math.exp(-metres/520)) });

// How much to turn a voice up or down, so that all are about as loud as each other and none is cut off at its peaks.
export function voiceGain(samples) {
  let sum = 0, peak = 0; for (const v of samples) { sum += v*v; peak = Math.max(peak,Math.abs(v)); }
  return peak ? Math.min(Math.max(0.5,Math.min(4,0.08/Math.sqrt(sum/samples.length))),1/peak) : 1;
}

// What a mouth does for the sound it makes, [how open, how wide], both 0 to 1. `spectrum` is loudness, 0 to 255, in steps of `step` hertz. An open
// vowel is loud around 800 Hz, and a wide one, as in `i`, far above that, where a round one, as in `u`, has little.
export function lips(spectrum,step) {
  const band = (from,to) => { let sum = 0, n = 0; for (let i=Math.round(from/step);i*step<to;i++) { sum += spectrum[i]; n++; } return sum/n; };
  const limit = v => Math.max(0,Math.min(1,v)), middle = band(500,1100);
  return [limit((middle-105)/105),limit(0.5+(band(1800,3000)-middle+35)/70)];
}

// What the hero's radio picks up: real stations from Chișinău, live, and where on its scale each lies. The game holds no copy of any song.
export const STATIONS = [
  { name:'Radio Vintage',at:0.62,stream:'https://live.radiovintage.md/vintage_main' }, // hits of the nineties
  { name:'Retro FM',at:0.76,stream:'https://radio5.dixi.md/listen/station3/radio_retro128.aac' }, // Rotaru, Kuzmin, Roxette
  { name:'ROKS Tricolor',at:0.9,stream:'https://radio5.dixi.md/listen/roks_tricolor/roks_tricolor128.aac' }, // rock in Romanian
  { name:'Relax SanRemo',at:0.16,stream:'https://radio8.dixi.md/listen/relax_sanromero/relax_sanromero128.aac' }, // songs from Italy
  { name:'ROKS Classic Rock',at:0.38,stream:'https://radio5.dixi.md/listen/classic_rock/roks_classic_rock128.aac' }];
// What comes out of it: static while the needle travels and until the station is there, and the old waltz when the station fails or never comes.
export const picked = ({ error,paused,readyState },sought,silent) => sought<1.4 ? 'static' : error || paused || silent>6 ? 'waltz' : readyState<3 ? 'static' : 'station';

export function createSound(doors,failing) {
  const spots = doors.map(([x,z])=>[x,1.6,z]), between = ([a,b]) => a+(b-a)*Math.random(), any = list => list[Math.floor(Math.random()*list.length)];
  const behind = {}; let on = true, paused = false, ctx, out, yard, walls, steps, echo, noise, wait = 0, struck = 0, buzz, had = [], level = {}, wind, whine, bus, road, aerial, whistle, sweep, through, direct, around, dial = null, sought = 0, silent = 0, playing = null; const tape = {}, places = {};
  let passing;
  const ease = (param,value,slow = 0.25) => param.setTargetAtTime(value,ctx.currentTime,slow);
  const filter = (type,frequency,Q = 0.7) => new BiquadFilterNode(ctx,{ type,frequency,Q });
  const place = ([x,y,z],near) => new PannerNode(ctx,{ panningModel:'HRTF',distanceModel:'inverse',refDistance:near,positionX:x,positionY:y,positionZ:z });
  const move = (to,[x,y,z]) => { ease(to.positionX,x,0.08); ease(to.positionY,y,0.08); ease(to.positionZ,z,0.08); };
  const dance = () => [spots[1][0]+4,1.8,spots[1][2]-0.6];
  const chain = (...nodes) => { nodes.reduce((a,b)=>a.connect(b)); return nodes.at(-1); };
  const hiss = () => { const s = new AudioBufferSourceNode(ctx,{ buffer:noise,loop:true }); s.start(0,Math.random()*5); return s; };

  function build() {
    ctx = new AudioContext(); out = new GainNode(ctx,{ gain:0 }); ease(out.gain,1,0.8);
    chain(out,new DynamicsCompressorNode(ctx,{ threshold:-9,ratio:8,attack:0.004,release:0.3 }),ctx.destination);
    yard = new GainNode(ctx); walls = filter('lowpass',20000); chain(yard,walls,out);
    steps = new GainNode(ctx); steps.connect(out);
    echo = new GainNode(ctx,{ gain:0 });
    for (const delayTime of [0.045,0.098]) chain(steps,new DelayNode(ctx,{ delayTime }),filter('lowpass',2100),echo);
    echo.connect(out);
    noise = new AudioBuffer({ numberOfChannels:2,length:ctx.sampleRate*6,sampleRate:ctx.sampleRate });
    for (const c of [0,1]) { const d = noise.getChannelData(c); for (let i=0;i<d.length;i++) d[i] = (Math.random()*2-1)*0.5; }
    for (const name of ['rain','gutter','street','children','waltz','radio','station','static','title','wind','leaves']) level[name] = new GainNode(ctx,{ gain:0 });
    places.gutter = place(spots[0],6); places.children = place(ELSEWHERE,30); places.dull = filter('lowpass',9000);
    chain(level.rain,yard); chain(level.gutter,places.gutter,yard); chain(level.street,places.dull,yard); chain(level.children,filter('lowpass',2600),places.children,yard);
    // An old waltz on somebody's radio, behind the ground-floor window beside the second door.
    chain(level.waltz,filter('lowpass',1100),places.waltz = place(dance(),3),yard);
    // The hero's own radio, a small loudspeaker on the table at home: a station, the static between two of them, or the same waltz.
    const speaker = new GainNode(ctx,{ channelCount:1,channelCountMode:'explicit' });
    through = filter('lowpass',3300); direct = new GainNode(ctx,{ gain:0 }); around = new GainNode(ctx,{ gain:0 }); places.radio = place([0,HOME.height,0],1); places.radio.rolloffFactor = 0;
    // Its warmth: one channel, an amplifier that rounds the peaks off, more on one side than on the other, and a wooden box that hums along with the low notes.
    const round = Float32Array.from({ length:2049 },(_,i)=>(Math.tanh(3.5*(i/1024-1)+0.35)-Math.tanh(0.35))/6), box = new BiquadFilterNode(ctx,{ type:'peaking',frequency:260,Q:0.9,gain:5 });
    chain(speaker,new WaveShaperNode(ctx,{ curve:round,oversample:'2x' }),filter('highpass',130),box,through);
    // Straight from the loudspeaker, or from the doorway it comes through. How loud that is, step() works out, because the way there is not a straight line.
    chain(through,direct,places.radio,out);
    // And what the walls of the rooms throw back, from everywhere.
    const walled = new AudioBuffer({ numberOfChannels:2,length:Math.round(ctx.sampleRate*0.4),sampleRate:ctx.sampleRate });
    for (const c of [0,1]) { const d = walled.getChannelData(c); for (let i=0;i<d.length;i++) d[i] = (Math.random()*2-1)*Math.exp(-i/ctx.sampleRate/0.07); }
    chain(through,new ConvolverNode(ctx,{ buffer:walled }),around,out);
    aerial = new Audio(); aerial.crossOrigin = 'anonymous'; level.radio.connect(speaker);
    // Some stations send twice as loud as others, and the radio evens them out.
    chain(new MediaElementAudioSourceNode(ctx,{ mediaElement:aerial }),new DynamicsCompressorNode(ctx,{ threshold:-34,ratio:8,attack:0.02,release:0.6 }),level.station,speaker);
    sweep = filter('bandpass',1500,0.6); chain(hiss(),sweep,level.static,speaker);
    whistle = new OscillatorNode(ctx,{ frequency:60 }); chain(whistle,new GainNode(ctx,{ gain:0.06 }),level.static); whistle.start();
    // The music of the start screen is not in the yard, so nothing there muffles it.
    level.title.connect(out);
    const mains = new OscillatorNode(ctx,{ type:'sawtooth',frequency:100 }); buzz = new GainNode(ctx,{ gain:0 }); chain(mains,filter('highpass',500),filter('lowpass',3200),buzz,places.buzz = place(failing,2),yard); mains.start();
    wind = filter('bandpass',220,0.5); chain(hiss(),wind,level.wind,yard);
    chain(hiss(),filter('highpass',1900),filter('lowpass',6500),level.leaves,yard);
    // It whistles where a pane is missing on the stairs (../oilcloth.js).
    level.draught = new GainNode(ctx,{ gain:0 }); whine = filter('bandpass',620,7); chain(hiss(),whine,level.draught,out);
    // The motor sings higher the faster it turns, and the tyres hiss on the road.
    const motor = filter('lowpass',1500); road = filter('bandpass',650,0.5);
    bus = { at:place([200,1,LANE],9),hum:new GainNode(ctx,{ gain:0 }),tyres:new GainNode(ctx,{ gain:0 }) };
    bus.tones = [[1,0.5,'sawtooth'],[2.01,0.35,'triangle'],[5.03,0.12,'triangle']].map(([k,gain,type])=>{ const o = new OscillatorNode(ctx,{ type,frequency:40 }); chain(o,new GainNode(ctx,{ gain }),motor); o.start(); return [o,k]; });
    chain(motor,bus.hum,bus.at,yard); chain(hiss(),road,bus.tyres,bus.at);
    // A car: more tyres than motor.
    passing = { due:0, at:place([200,0.6,LANE],7),loud:new GainNode(ctx,{ gain:0 }),tone:filter('bandpass',900,0.4),motor:new OscillatorNode(ctx,{ type:'sawtooth',frequency:62 }) };
    chain(hiss(),passing.tone,passing.loud,passing.at,yard); chain(passing.motor,filter('lowpass',240),new GainNode(ctx,{ gain:0.5 }),passing.loud); passing.motor.start();
    // Behind the doors on the stairs, made here. What comes through is dull, and the stairwell throws it back.
    for (const [name,make] of [['telly',telly],['plates',plates]]) {
      const { at,bright,rate } = NEXT[name], samples = make(), buffer = new AudioBuffer({ length:samples.length,sampleRate:rate }), s = new AudioBufferSourceNode(ctx,{ buffer,loop:true }); buffer.copyToChannel(samples,0);
      chain(s,filter('lowpass',bright),behind[name] = new GainNode(ctx,{ gain:0 }),places[name] = place(at,1.5),steps); s.start(0,buffer.duration*Math.random());
    }
    for (const name of FILES) load(name);
  }
  async function load(name) {
    try {
      const got = await fetch(new URL(`../sounds/${name}.mp3`,import.meta.url)); if (!got.ok) throw new Error(got.status);
      tape[name] = await ctx.decodeAudioData(await got.arrayBuffer());
      if (LOOPS[name]) { const s = new AudioBufferSourceNode(ctx,{ buffer:tape[name],loop:true,loopStart:PAD,loopEnd:PAD+LOOPS[name] }); s.connect(level[name]); if (name==='waltz') s.connect(level.radio); s.start(0,PAD+(name==='title' ? 0 : Math.random()*LOOPS[name])); }
    } catch (error) { console.warn('No sound for',name,error); }
  }
  // Part of a recording, once, with soft ends.
  function once(name,to,{ from = 0,long,loud,wait = 0,rate = 1,destination = yard }) {
    if (!tape[name]) return;
    const s = new AudioBufferSourceNode(ctx,{ buffer:tape[name],playbackRate:rate }), g = new GainNode(ctx,{ gain:0 }), t = ctx.currentTime+wait, end = t+(long ?? tape[name].duration-from)/rate;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(loud,t+0.03); g.gain.setValueAtTime(loud,end-0.2); g.gain.linearRampToValueAtTime(0,end);
    chain(s,g,to).connect(destination); s.start(t,from); s.stop(end); s.onended = () => to.disconnect();
  }
  // One of those in the yard (`caller` in flock.js), or now and then one that nobody sees.
  function bird(name,ear,caller) {
    const { ends,piece,of,far,high,loud } = BIRDS[name], long = ends ? any(ends) : between(piece), a = Math.random()*2*Math.PI, d = between(far), seen = Math.random()<0.75 && caller?.(name,ear.x,ear.z);
    once(name,place(seen || [ear.x+d*Math.cos(a),high*between([0.7,1.4]),ear.z+d*Math.sin(a)],12),{ from:ends ? 0 : Math.random()*(of-long),long,loud,rate:between([0.94,1.06]) });
  }
  function one(name,to,loud,rate = 1,destination) { const [count,apart] = SHEETS[name]; once(name,to,{ from:apart*Math.floor(Math.random()*count),long:apart-0.02,loud,destination,rate:rate*between([0.93,1.07]) }); }
  function thunder() {
    const { wait,loud,bright } = thunderAt(between([250,1900])), to = filter('lowpass',bright);
    once('thunder-'+(1+Math.floor(Math.random()*5)),to,{ wait,loud,rate:between([0.86,1.04]) });
  }
  // Small sounds close to the ear, made of grains of noise: [when, how long it rings, how loud], in seconds.
  function grains(long,list,...through) {
    if (ctx?.state!=='running') return;
    const buffer = new AudioBuffer({ length:Math.ceil(long*ctx.sampleRate),sampleRate:ctx.sampleRate }), d = buffer.getChannelData(0);
    for (const [at,ring,loud] of list) for (let i=0,from=Math.floor(at*ctx.sampleRate),n=Math.min(d.length-from,Math.floor(6*ring*ctx.sampleRate));i<n;i++) d[from+i] += loud*(Math.random()*2-1)*Math.min(1,i/12)*Math.exp(-i/(ring*ctx.sampleRate));
    const s = new AudioBufferSourceNode(ctx,{ buffer }); chain(s,...through).connect(out); s.start();
  }
  // A sheet of paper moves through the air and crackles where it bends. `bends` are the moments of that.
  function paper(opening) {
    const long = opening ? 0.95 : 0.75, bends = opening ? [0.06,0.3,0.52,0.68] : [0.05,0.2,0.42], list = [];
    for (const at of bends) { for (let i=0;i<26;i++) list.push([Math.max(0,at+0.17*(Math.random()+Math.random()-0.7)),between([0.0008,0.005]),0.75*Math.random()**3]); for (let i=0;i<14;i++) list.push([at+0.012*i,0.016,0.045*Math.sin(Math.PI*(i+1)/15)]); }
    // The last one is the sheet pulled tight, or pressed flat.
    list.push([bends.at(-1)+0.1,0.012,opening ? 0.4 : 0.25]);
    grains(long,list,filter('highpass',700),new BiquadFilterNode(ctx,{ type:'peaking',frequency:3400,Q:0.8,gain:7 }),filter('lowpass',opening ? 9500 : 7000),new GainNode(ctx,{ gain:0.2 }));
  }
  // The rocker lets go and lands.
  const click = on => ctx && grains(0.12,[[0,0.0012,0.5],[0.016,0.0035,1],[0.017,0.012,0.35]],new BiquadFilterNode(ctx,{ type:'peaking',frequency:on ? 2300 : 1750,Q:2.5,gain:12 }),filter('lowpass',5200),new GainNode(ctx,{ gain:0.3 }));
  // A sunflower seed between two teeth, and a handful of them on wet ground.
  const crack = () => ctx && grains(0.14,[[0,0.0009,0.9],[0.012+0.02*Math.random(),0.0025,0.5],[0.06,0.004,0.12]],new BiquadFilterNode(ctx,{ type:'peaking',frequency:between([2300,3300]),Q:2,gain:10 }),filter('lowpass',6500),new GainNode(ctx,{ gain:0.11 }));
  // A bite through a skin that gives way, and some chewing.
  const chew = () => ctx && grains(1.1,[[0,0.0012,0.6],[0.02,0.006,0.4],[0.3,0.02,0.16],[0.33,0.004,0.12],[0.62,0.022,0.13],[0.95,0.02,0.09]],new BiquadFilterNode(ctx,{ type:'peaking',frequency:between([1100,1500]),Q:1.4,gain:9 }),filter('lowpass',3400),new GainNode(ctx,{ gain:0.13 }));
  const scatter = at => ctx && grains(1,Array.from({ length:44 },()=>[0.4+0.13*(Math.random()+Math.random()+Math.random()),0.0014,0.6*Math.random()**2]),filter('highpass',1300),filter('lowpass',6000),new GainNode(ctx,{ gain:0.3 }),place(at,2));
  // A match along its box, and the flare.
  const match = () => ctx && grains(1.1,[...Array.from({ length:40 },(_,i)=>[0.004*i,0.004,0.12+0.3*Math.random()*i/40]),[0.17,0.09,0.55],...Array.from({ length:24 },()=>[0.25+0.6*Math.random()**2,0.002,0.3*Math.random()**2])],filter('highpass',900),filter('lowpass',7500),new GainNode(ctx,{ gain:0.3 }));
  // A pencil writes a line: short strokes, back and forth.
  const pencil = () => ctx && grains(0.75,Array.from({ length:6 },(_,k)=>Array.from({ length:26 },(_,i)=>[0.1*k+0.0028*i+0.02*Math.random(),0.0022,(0.1+0.16*Math.random())*Math.sin(Math.PI*(i+1)/27)])).flat(),filter('highpass',1500),new BiquadFilterNode(ctx,{ type:'peaking',frequency:3000,Q:0.9,gain:6 }),filter('lowpass',7000),new GainNode(ctx,{ gain:0.35 }));
  // A rubber stamp comes down on paper with a table under it, `wait` seconds from now.
  function stamp(wait = 0) {
    if (ctx?.state!=='running') return;
    once('thud',filter('lowpass',1400),{ from:0,long:0.6,loud:0.34,wait,rate:1.5,destination:out }); grains(wait+0.2,[[wait+0.02,0.004,0.8],[wait+0.024,0.018,0.4]],filter('lowpass',2600),new GainNode(ctx,{ gain:0.2 }));
  }
  // Notes of a music box: [when, how high in hertz, how loud].
  function chime(notes) {
    if (ctx?.state!=='running') return;
    for (const [at,pitch,loud] of notes) for (const [k,share,ring] of [[1,1,0.5],[2,0.18,0.3],[5.4,0.09,0.07]]) {
      const t = ctx.currentTime+at, o = new OscillatorNode(ctx,{ frequency:pitch*k }), g = new GainNode(ctx,{ gain:0 }); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.09*loud*share,t+0.004); g.gain.setTargetAtTime(0,t+0.004,ring);
      chain(o,g,out); o.start(t); o.stop(t+6*ring); o.onended = () => g.disconnect();
    }
  }
  // A voice, a hinge or a motor: a tone that follows `pitch`, [when, hertz], and is as loud as `loud` says, [when, how loud]. Both begin at 0.
  function tone(type,pitch,loud,...through) {
    const t = ctx.currentTime+0.02, o = new OscillatorNode(ctx,{ type }), g = new GainNode(ctx,{ gain:0 });
    for (const [param,list] of [[o.frequency,pitch],[g.gain,loud]]) for (const [at,v] of list) param[at ? 'linearRampToValueAtTime' : 'setValueAtTime'](v,t+at);
    chain(o,g,...through); o.start(t); o.stop(t+loud.at(-1)[0]); o.onended = () => g.disconnect();
  }
  const awake = play => (...how) => { if (ctx?.state==='running') play(...how); };
  // Vasile's car: the starter grinds, the motor catches at once, idles, and is switched off again to save petrol.
  const engine = awake(({ x,z })=>{
    const to = place([x,0.6,z],6), teeth = Array.from({ length:20 },(_,i)=>i); to.connect(yard);
    tone('sawtooth',teeth.map(i=>[0.05*i,i%2 ? 128 : 84]),[...teeth.map(i=>[0.05*i,i ? i%2 ? 0.3 : 0.12 : 0]),[1.02,0]],filter('bandpass',760,1.4),to);
    const catches = [[0,14],[0.9,16],[1.2,74],[1.9,38],[2.4,31],[5,29],[5.5,8]], runs = [[0,0],[0.86,0],[1.1,0.6],[1.9,0.4],[5,0.36],[5.5,0]];
    tone('sawtooth',catches,runs,filter('lowpass',360,1.5),to); tone('square',catches.map(([at,hz])=>[at,2.03*hz]),runs.map(([at,v])=>[at,0.22*v]),filter('lowpass',900),to);
    if (tape.thud) once('thud',place([x,0.6,z],6),{ wait:5.45,long:0.6,loud:0.5,rate:1.3 });
  });
  // The whole block at once, behind its windows: a groan when the light goes, and a cheer when it is back.
  const crowd = awake(up=>{
    const mouth = filter('bandpass',up ? 820 : 520,1.3); chain(mouth,filter('lowpass',1900),new GainNode(ctx,{ gain:1.3 }),place([0,9,-25],22),yard);
    for (let i=0;i<16;i++) {
      const hz = between(i%2 ? [95,140] : [175,250])*(up ? 1.2 : 1), late = between([0.01,0.35]), long = between([0.7,1.2]);
      tone('sawtooth',[[0,hz],[late+0.2,hz*(up ? 1.3 : 1.1)],[late+long,hz*(up ? 1.22 : 0.7)]],[[0,0],[late,0],[late+0.14,0.16],[late+0.6*long,0.13],[late+long,0]],mouth);
    }
  });
  // A swing that nobody has oiled since it was painted.
  const creak = awake((much = 1)=>{ for (const [type,k,loud] of [['sawtooth',1,0.05],['triangle',2.71,0.04]]) tone(type,[[0,290],[0.28,430],[0.5,390],[0.8,390],[0.81,350],[1.1,255],[1.35,300]].map(([at,hz])=>[at,k*hz]),[[0,0],[0.06,loud],[0.44,loud*0.7],[0.5,0],[0.8,0],[0.87,loud*0.8],[1.25,loud*0.5],[1.35,0]].map(([at,v])=>[at,much*v]),filter('bandpass',1350,3),out); });
  // An old doorbell is a buzzer. It rings through the stairwell, a short press, or a long one inside the flat it calls to, `at` the door.
  // The horn of a Zhiguli in its place (../spares.js): two voices a third apart, a short press or a long one.
  const horn = awake((at,loud = 1,long = 0.45)=>{ const to = filter('lowpass',2600); chain(to,new GainNode(ctx,{ gain:0.55*loud }),place(at,3)); for (const [hz,k] of [[418,1],[522,0.8]]) for (const [type,many] of [['sawtooth',0.11],['square',0.05]]) tone(type,[[0,0.94*hz],[0.035,hz],[long,hz],[long+0.05,0.97*hz]],[[0,0],[0.012,many*k],[long,many*k],[long+0.06,0]],to); });
  const bell = awake((at,loud = 1,long = at ? undefined : 0.75)=>once('bell',at ? place(at,3) : filter('lowpass',4200),{ long,loud:0.45*loud,destination:at ? out : steps }));
  // The same bell, a big dog behind the door, and small claws running away from it.
  const bark = awake(()=>{
    bell(); const door = filter('lowpass',1500); chain(door,new GainNode(ctx,{ gain:0.65 }),steps);
    for (const [at,k] of [[0.95,1],[1.2,1.08],[1.75,0.95],[2,1.05],[2.2,1.1]]) for (const [type,by,loud] of [['sawtooth',1,0.5],['square',1.52,0.2]])
      tone(type,[[0,k*by*150],[at,k*by*150],[at+0.05,k*by*265],[at+0.16,k*by*120]],[[0,0],[at,0],[at+0.02,loud],[at+0.09,loud*0.7],[at+0.17,0]],filter('bandpass',620,0.9),door);
    grains(3.7,Array.from({ length:16 },(_,i)=>[2.5+0.065*i+0.012*Math.random(),0.004,0.7*(1-i/17)]),filter('bandpass',1700,1.2),new GainNode(ctx,{ gain:0.5 }));
  });
  // The hero's own doors: the key turns twice, the hinge complains for as long as the door swings, and it falls shut. The one in the hall is padded.
  const key = awake(()=>one('key',filter('lowpass',12000),0.4,1,steps)), hinge = awake(()=>one('hinge',filter('lowpass',9000),0.32,1,steps)), shut = awake(padded=>one('shut',filter('lowpass',padded ? 2600 : 10000),0.6,1,steps));
  // Knuckles on a padded door.
  const yawn = awake(()=>once('yawn',filter('lowpass',7000),{ loud:0.5,destination:out }));
  // The clock, higher and lower in turn.
  const tick = awake((at,low)=>grains(0.06,[[0,0.0011,0.9],[0.004,0.004,0.35]],new BiquadFilterNode(ctx,{ type:'peaking',frequency:low ? 2100 : 2700,Q:4,gain:14 }),filter('lowpass',6000),new GainNode(ctx,{ gain:0.09 }),place(at,1)));
  // Wings clap when a bird takes off, a flock a little apart from one another: [beats a second, how long a beat rings, how loud, how bright].
  const WINGS = { pigeon:[8,0.011,0.5,1900],sparrow:[17,0.004,0.13,4200],crow:[4.5,0.022,0.45,900] };
  const flutter = awake((at,kind,count)=>{
    const [beat,ring,loud,bright] = WINGS[kind], list = [];
    for (let n=0;n<count;n++) { const from = n ? 0.5*Math.random() : 0, rate = beat*between([0.88,1.12]); for (let i=0;i<1.1*rate;i++) list.push([from+i/rate+0.004*Math.random(),ring*between([0.7,1.3]),loud*(1-i/(1.1*rate))**1.2*between([0.6,1])]); }
    grains(1.9,list,filter('highpass',220),filter('lowpass',bright),new GainNode(ctx,{ gain:0.5/Math.sqrt(count) }),place([at[0],at[1]+0.6,at[2]],3));
  });
  const knock = awake(()=>{ for (const wait of [0,0.21,0.42]) once('thud',filter('lowpass',1700),{ long:0.35,loud:0.4,wait,rate:1.9,destination:steps }); });
  // A blow on a carpet, and the dust.
  const beat = awake(()=>{ once('thud',filter('lowpass',1100),{ long:0.6,loud:0.55,rate:1.15,destination:steps }); grains(0.5,[[0.02,0.012,0.6],[0.03,0.09,0.12]],filter('lowpass',3200),new GainNode(ctx,{ gain:0.22 })); });
  // What was bought comes to its place (unpacking.js). Cloth runs off its roll for `long` seconds, and oilcloth crackles.
  const unroll = awake((long,crisp)=>{ const n = Math.round(110*long); grains(long+0.2,Array.from({ length:n },(_,i)=>[long*i/n+0.01*Math.random(),crisp ? 0.002 : 0.014,(crisp ? 0.5*Math.random()**2 : 0.16)*Math.sin(Math.PI*(i+4)/(n+8))]),filter('highpass',crisp ? 1100 : 160),filter('lowpass',crisp ? 7500 : 1700),new GainNode(ctx,{ gain:0.4 })); });
  // Then it lies there: a blow of cloth, or the ring of tin or glass, two notes, higher with each thing that is in its place, and the hero's sigh, never twice at the same pitch.
  const RINGS = { tin:[[0,820],[0,1730],[0.07,840]],glass:[[0,2350],[0,4010],[0.12,2520],[0.12,4280]] }, NOTES = [523,587,659,784,880,1047,1175,1319,1568];
  const settle = awake((what,nth)=>{
    if (what==='cloth') beat(); else { once('thud',filter('lowpass',1500),{ long:0.3,loud:0.25,rate:1.9,destination:steps }); for (const [at,hz] of RINGS[what]) tone('sine',[[0,hz],[at+0.5,hz]],[[0,0],[at,0],[at+0.003,0.07],[at+0.12,0.02],[at+0.5,0]],out); }
    chime([[0.25,NOTES[nth],0.7],[0.4,NOTES[nth+2],1]]); once('ah',filter('lowpass',7000),{ loud:0.5,wait:0.45,rate:[1,0.95,1.04,0.97,1.06,0.93,1.02][nth%7],destination:out });
  });
  // A foot against a concrete wall. The second time somebody below answers on the heating pipe.
  // Somebody lets himself down on the planks of a bench, and his clothes when he gets up again.
  // Scissors in oilcloth: two blades along each other, and the snap at the end. And a drawing pin pushed into old wood.
  const snip = awake(()=>grains(0.4,[...Array.from({ length:16 },(_,i)=>[0.02*i+0.004*Math.random(),0.004,0.1+0.16*Math.random()]),[0.33,0.0015,0.75]],new BiquadFilterNode(ctx,{ type:'peaking',frequency:4300,Q:1.6,gain:9 }),filter('highpass',1500),new GainNode(ctx,{ gain:0.16 })));
  const pin = awake(()=>{ grains(0.2,[[0,0.002,0.8],[0.012,0.02,0.35]],filter('lowpass',2300),new GainNode(ctx,{ gain:0.4 })); });
  // Somebody a few steps away who talks without anybody else making out a word: a voice through a mouth that opens and closes, a few syllables long, up at the end of a question and down when that was that.
  const mutter = awake((at,her,loud = 1)=>{ const t = 3+Math.floor(5*Math.random()), hz = (her ? 215 : 118)*between([0.94,1.08]), rise = Math.random()<0.4 ? 1.35 : 0.8, pitch = [], open = []; for (let i=0;i<t;i++) { const from = 0.15*i, k = i/Math.max(1,t-1); pitch.push([from,hz*(1+(rise-1)*k**2)*between([0.92,1.12])]); open.push([from,0],[from+0.035,0.05*loud*between([0.6,1])],[from+0.13,0.006*loud]); } open.push([0.15*t+0.05,0]); const f = her ? 1.18 : 1; for (const [name,Q,share] of [[between([480,680])*f,5,1],[between([1100,1700])*f,8,0.6]]) tone('sawtooth',pitch,open.map(([a,v])=>[a,v*share]),filter('bandpass',name,Q),filter('lowpass',2600),place(at,2.2),out); });
  const rustle = awake(()=>grains(0.5,Array.from({ length:26 },(_,i)=>[0.016*i+0.01*Math.random(),0.012,0.2*Math.random()*Math.sin(Math.PI*(i+2)/29)]),filter('highpass',300),filter('lowpass',2400),new GainNode(ctx,{ gain:0.3 })));
  // Toys: a key that is wound or a spring drawn back, the flywheel of a car that runs down, the bells in a roly-poly, and tin or rubber that knocks against something.
  const ratchet = awake(long=>grains(long+0.1,Array.from({ length:Math.round(16*long) },(_,i)=>[i/16+0.006*Math.random(),0.002,0.7+0.3*Math.random()]),new BiquadFilterNode(ctx,{ type:'peaking',frequency:3100,Q:3,gain:12 }),filter('highpass',900),new GainNode(ctx,{ gain:0.1 })));
  const whirr = awake((long,wait)=>{ const list = []; for (let t=0;t<long;t+=1/(24+150*(1-t/long))) list.push([wait+t,0.0025,(0.5+0.3*Math.random())*Math.min(1,8*t)*(1-t/long)**0.6]); grains(wait+long+0.1,list,filter('bandpass',1500),filter('lowpass',4200),new GainNode(ctx,{ gain:0.5 })); });
  const jingle = awake(()=>chime([[0.12,2093,0.3],[0.5,2637,0.24],[0.98,2093,0.18],[1.5,2637,0.12],[2,2093,0.08]]));
  // The Smena: a spring, and the shutter that shuts again. A sheet goes into a tray, coffee comes out of a pot, and what there is in a telephone that hangs on nothing: a crackle, and far behind it the old waltz.
  const shutter = awake(()=>grains(0.2,[[0,0.0012,0.8],[0.011,0.004,0.7],[0.062,0.0015,0.6],[0.071,0.008,0.3]],new BiquadFilterNode(ctx,{ type:'peaking',frequency:2700,Q:2.2,gain:11 }),filter('lowpass',6400),new GainNode(ctx,{ gain:0.34 })));
  const dip = awake(()=>once('splatter',filter('lowpass',1500),{ from:0.4,long:0.45,loud:0.3,rate:0.6,destination:steps })), trickle = awake(long=>once('tap',filter('lowpass',1300),{ from:0.5,long,loud:0.35,rate:1.25,destination:steps }));
  const line = awake(long=>{ grains(long,Array.from({ length:Math.round(26*long) },()=>[long*Math.random(),0.001+0.003*Math.random(),0.15+0.5*Math.random()**3]),filter('bandpass',1700),new GainNode(ctx,{ gain:0.16 })); if (tape.waltz) once('waltz',filter('bandpass',1150,1.6),{ from:4,long:long-0.8,loud:0.5,wait:0.8,destination:out }); });
  const clack = awake(loud=>once('thud',filter('lowpass',1500),{ long:0.18,loud:0.6*loud,rate:2,destination:steps }));
  // The Brick Game: a small loudspeaker that can only be on or off. What it plays for each thing, as [when, how high, how long].
  const BEEPS = { move:[[0,880,0.025]],shot:[[0,1568,0.02],[0.03,1175,0.03]],point:[[0,1319,0.04],[0.05,1760,0.05]],level:[[0,1047,0.07],[0.09,1319,0.07],[0.18,1568,0.07],[0.27,2093,0.13]],crash:[[0,220,0.09],[0.1,165,0.1],[0.21,110,0.24]],start:[[0,784,0.08],[0.1,988,0.08],[0.2,784,0.08],[0.3,1319,0.16]] };
  const beep = awake(what=>{ for (const [at,hz,long] of BEEPS[what]) tone('square',[[at,hz],[at+long,hz]],[[0,0],[at,0],[at+0.002,0.035],[at+long,0.035],[at+long+0.004,0]],out); });
  // The watch from the bazaar, a loudspeaker the size of a button, and one blow of the hammer of the alarm clock (../watch.js, ../alarm.js).
  const chirp = awake(list=>{ for (const [at,hz,long] of list) tone('square',[[at,2*hz],[at+long,2*hz]],[[0,0],[at,0],[at+0.003,0.012],[at+long,0.009],[at+long+0.01,0]],filter('highpass',1500),out); });
  const ding = awake((at,loud)=>{ const to = place(at,2); for (const [hz,k] of [[2310,1],[3470,0.6],[5230,0.35]]) tone('sine',[[0,hz],[0.2,hz]],[[0,0],[0.002,0.09*k*loud],[0.06,0.03*k*loud],[0.2,0]],to); });
  const sit = awake(()=>{ once('thud',filter('lowpass',520),{ long:0.35,loud:0.3,rate:1.35,destination:steps }); rustle(); });
  const splash = awake(()=>{ once('splatter',filter('lowpass',2400),{ from:0.4,long:0.7,loud:0.9,rate:0.75,destination:steps }); once('thud',filter('lowpass',700),{ long:0.4,loud:0.5,rate:1.2,destination:steps }); });
  // A foot in a puddle, more of it at a `run`, 0 to 1, and the water that is in the shoe from then on.
  const wade = awake((run = 0)=>once('splatter',filter('lowpass',1700+900*run),{ from:0.4,long:0.32+0.25*run,loud:0.28+0.4*run,rate:0.95-0.15*run,destination:steps })), squelch = awake(()=>once('splatter',filter('lowpass',820),{ from:0.45,long:0.13,loud:0.4,rate:0.5+0.08*Math.random(),destination:steps }));
  // Parachute silk at every step, two palms, and breath that runs short: `much` from 0 to 1, in or out.
  const silk = awake((run = 0)=>grains(0.3,Array.from({ length:22 },(_,i)=>[0.008*i+0.008*Math.random(),0.003,(0.3+0.5*Math.random())*Math.sin(Math.PI*(i+1)/24)]),filter('highpass',1900),filter('lowpass',8200),new GainNode(ctx,{ gain:0.1+0.13*run }),steps)), clap = awake(()=>grains(0.2,[[0,0.004,1],[0.009,0.005,0.7],[0.02,0.014,0.45]],filter('bandpass',1350),new GainNode(ctx,{ gain:1.1 })));
  const pant = awake((much,out)=>grains(0.5,Array.from({ length:60 },(_,i)=>[0.0055*i,0.006,(0.6+0.4*Math.random())*Math.sin(Math.PI*(i+1)/62)**1.4]),filter('bandpass',out ? 820 : 1500),filter('lowpass',out ? 2400 : 4200),new GainNode(ctx,{ gain:(out ? 0.34 : 0.2)*much })));
  const kick = awake(()=>once('thud',filter('lowpass',900),{ long:0.6,loud:0.7,rate:0.95,destination:steps }));
  // Enamel on iron (../pots.js). A good pot rings long, and its notes lie apart as those of a bell do. A cracked one coughs: the crack rubs against itself, and it is over before it has begun.
  const pot = awake((at,hz,{ cracked = false,loud = 1 } = {})=>{
    const to = new GainNode(ctx,{ gain:loud }); chain(to,place(at,2),out); grains(0.06,[[0,0.0035,0.7]],filter('lowpass',cracked ? 1500 : 2400),new GainNode(ctx,{ gain:0.16*loud }),place(at,2));
    if (cracked) { const dull = filter('bandpass',900,1.1); dull.connect(to); for (const [k,v] of [[0.5,0.3],[0.53,0.26],[1.31,0.1]]) tone('sawtooth',[[0,hz*k*1.04],[0.12,hz*k*0.95]],[[0,0],[0.003,v],[0.045,v*0.4],[0.12,0]],dull); return grains(0.16,Array.from({ length:9 },(_,i)=>[0.014*i+0.004*Math.random(),0.002,0.5*(1-i/10)]),filter('bandpass',2100,2),new GainNode(ctx,{ gain:0.12*loud }),place(at,2)); }
    for (const [k,v,long] of [[1,0.15,1.9],[1.004,0.05,1.9],[2.32,0.06,1.1],[3.93,0.032,0.6],[5.71,0.018,0.3]]) tone('sine',[[0,hz*k],[long,hz*k]],[[0,0],[0.003,v],[0.08*long,v*0.62],[0.25*long,v*0.3],[0.55*long,v*0.1],[long,0]],to);
  });
  // Jars (../pickling.js, ../pantry.js): something falls to the bottom, the key goes around on a lid and gets higher the tighter it is, the glass complains, and it goes. And the lid that comes off a jar, with the air that rushes in.
  const drops = awake((at,heavy)=>grains(0.12,[[0,0.004+0.006*heavy,0.5+0.4*heavy],[0.03,0.003,0.2*heavy]],filter('bandpass',2300-1100*heavy,2.5),new GainNode(ctx,{ gain:0.05+0.16*heavy }),place(at,2)));
  const twist = awake((at,tight)=>{ grains(0.09,[[0,0.0016,0.8],[0.018,0.0022,0.5],[0.037,0.0014,0.35]],new BiquadFilterNode(ctx,{ type:'peaking',frequency:1300+2300*tight,Q:4,gain:14 }),filter('highpass',500),new GainNode(ctx,{ gain:0.07+0.05*tight }),place(at,2)); });
  const strains = awake((at,much)=>{ const to = new GainNode(ctx,{ gain:0.05+0.05*much }); chain(to,filter('bandpass',2600,1.5),place(at,2),out); tone('sawtooth',[[0,820+500*much],[0.07,1020+700*much],[0.12,900+600*much]],[[0,0],[0.01,0.6],[0.08,0.4],[0.12,0]],to); });
  const cracks = awake(at=>{ grains(0.6,[[0,0.004,1],[0.012,0.009,0.8],...Array.from({ length:14 },()=>[0.03+0.4*Math.random()**2,0.002+0.006*Math.random(),0.5*Math.random()])],filter('highpass',1800),new GainNode(ctx,{ gain:0.3 }),place(at,2)); const to = new GainNode(ctx,{ gain:0.07 }); chain(to,place(at,2),out); for (const hz of [2870,4130,5320]) tone('sine',[[0,hz],[0.3,hz*0.99]],[[0,0],[0.002,1],[0.08,0.3],[0.3,0]],to); });
  // Apples and nuts (../peeling.js, ../fruit.js): the knife under the peel, duller the deeper it goes (-1 to 1), the peel that tears or half an apple that goes with it, and a walnut in a door.
  const peels = awake((at,deep)=>grains(0.13,Array.from({ length:6 },(_,i)=>[0.018*i+0.006*Math.random(),0.006,0.16+0.2*Math.random()]),new BiquadFilterNode(ctx,{ type:'peaking',frequency:3100-1500*deep,Q:1.6,gain:9 }),filter('highpass',900-500*deep),new GainNode(ctx,{ gain:0.06+0.02*deep }),place(at,2)));
  // A head of cabbage: it leaves two hands, is caught against a coat, and lands on others of its kind or on the street.
  const throws = awake(at=>once('thud',filter('bandpass',700,0.7),{ long:0.3,loud:0.16,rate:0.9,destination:place(at,2) })), catches = awake(heavy=>{ once('thud',filter('lowpass',heavy ? 700 : 1500),{ long:0.4,loud:heavy ? 0.55 : 0.36,rate:heavy ? 0.8 : 1.35,destination:steps }); grains(0.1,[[0.004,0.006,0.4],[0.03,0.01,0.2]],filter('bandpass',1900,0.8),new GainNode(ctx,{ gain:0.12 })); }), lands = awake((at,down)=>{ const to = place(at,2); once('thud',filter('lowpass',down ? 1100 : 1700),{ long:0.4,loud:down ? 0.6 : 0.3,rate:down ? 1 : 1.6,destination:to }); if (down) grains(0.16,Array.from({ length:7 },(_,i)=>[0.012*i,0.006,0.4*Math.random()]),filter('bandpass',2100,0.8),new GainNode(ctx,{ gain:0.14 }),place(at,2)); });
  const rips = awake(at=>grains(0.3,[[0,0.003,0.9],...Array.from({ length:9 },(_,i)=>[0.015+0.014*i,0.004,0.5*Math.random()]),[0.17,0.02,0.3]],filter('bandpass',1700,0.8),new GainNode(ctx,{ gain:0.22 }),place(at,2)));
  const nut = awake(at=>{ grains(0.5,[[0,0.0015,1],[0.006,0.006,0.8],[0.03,0.002,0.6],...Array.from({ length:8 },()=>[0.05+0.25*Math.random(),0.002,0.3*Math.random()])],new BiquadFilterNode(ctx,{ type:'peaking',frequency:1500,Q:2.2,gain:12 }),filter('highpass',300),new GainNode(ctx,{ gain:0.3 }),place(at,2)); });
  const pops = awake(()=>{ const to = new GainNode(ctx,{ gain:0.3 }); to.connect(out); tone('sine',[[0,190],[0.05,460],[0.09,420]],[[0,0],[0.006,1],[0.045,0.5],[0.09,0]],to); grains(0.25,[[0,0.004,0.7],[0.02,0.03,0.18]],filter('bandpass',1500,0.9),new GainNode(ctx,{ gain:0.3 })); });
  // The kettle with the whistle, for as long as it is on the fire (../kettle.js): `simmer` is how much the water makes itself heard, and `whistles` how much steam goes through the whistle, both 0 to 1. `dull` is how high the doors in between let it through. The higher the pressure, the higher it whistles, and one hears that it is only a hole in a piece of tin.
  let spout = null;
  function kettle({ at,simmer = 0,whistles = 0,dull = 12000,loud = 1 }) {
    if (ctx?.state!=='running' || !spout && !simmer && !whistles) return;
    if (!spout) {
      spout = { through:filter('lowpass',dull),at:place(at,2),simmer:new GainNode(ctx,{ gain:0 }),air:new GainNode(ctx,{ gain:0 }),tone:new GainNode(ctx,{ gain:0 }) }; spout.at.rolloffFactor = 0; chain(spout.through,spout.at,out); chain(hiss(),filter('bandpass',430,0.8),spout.simmer,spout.through); chain(hiss(),filter('bandpass',2500,5),spout.air,spout.through); chain(spout.tone,spout.through);
      spout.pipes = [[1,1],[1.012,0.7],[2.01,0.18]].map(([k,gain])=>{ const o = new OscillatorNode(ctx,{ frequency:1500*k }); chain(o,new GainNode(ctx,{ gain }),spout.tone); o.start(); return [o,k]; }); const shake = new OscillatorNode(ctx,{ frequency:11 }), deep = new GainNode(ctx,{ gain:14 }); shake.connect(deep); for (const [o] of spout.pipes) deep.connect(o.frequency); shake.start();
    }
    move(spout.at,at); ease(spout.through.frequency,dull,0.1); ease(spout.simmer.gain,0.5*simmer*loud,0.2); ease(spout.air.gain,0.35*whistles*loud,0.2); ease(spout.tone.gain,0.07*whistles**1.5*loud,0.2); for (const [o,k] of spout.pipes) ease(o.frequency,k*(1450+850*whistles),0.35);
  }
  const pipe = awake(()=>{ kick(); for (const at of [0.9,1.12,1.34,1.75,1.97]) for (const [hz,loud,ring] of [[410,0.12,0.3],[1130,0.09,0.2],[2270,0.05,0.1]]) tone('sine',[[0,hz],[at+ring,hz]],[[0,0],[at,0],[at+0.003,loud],[at+0.3*ring,loud*0.3],[at+ring,0]],filter('lowpass',2600),steps); });
  // The tools: the thread of a bulb that has rusted into its socket, a hammer on a nail that goes deeper with each blow, the bottom of an oil can that is pressed in and springs back, and a knuckle on wood.
  const thread = awake(()=>{ const hz = between([900,1300]); tone('sawtooth',[[0,hz],[0.09,hz*1.25],[0.2,hz*0.9]],[[0,0],[0.02,0.03],[0.12,0.018],[0.2,0]],filter('bandpass',2600,4),out); grains(0.22,Array.from({ length:7 },(_,i)=>[0.026*i,0.003,0.3*Math.random()]),filter('highpass',1500),new GainNode(ctx,{ gain:0.12 })); });
  const nail = awake((at,n = 0)=>{ const to = place(at,2); to.connect(out); once('thud',filter('lowpass',1900),{ long:0.4,loud:0.6,rate:1.5+0.12*n,destination:steps }); for (const [k,loud] of [[1,0.09],[2.63,0.05],[4.1,0.03]]) tone('sine',[[0,(1180+190*n)*k],[0.3,(1180+190*n)*k]],[[0,0],[0.002,loud],[0.05,loud*0.35],[0.3,0]],to); });
  const oil = awake(()=>grains(0.3,[[0,0.0016,0.8],[0.004,0.007,0.35],[0.13,0.0014,0.6],[0.134,0.006,0.25]],new BiquadFilterNode(ctx,{ type:'peaking',frequency:1650,Q:7,gain:16 }),filter('lowpass',5200),new GainNode(ctx,{ gain:0.13 }))), tap = awake(()=>once('thud',filter('lowpass',2600),{ long:0.25,loud:0.22,rate:2.4,destination:steps }));
  // Three knocks on the heating pipe, from somebody who wants to sleep.
  const answer = awake(()=>{ for (const at of [0,0.24,0.48]) for (const [hz,loud,ring] of [[410,0.12,0.3],[1130,0.09,0.2],[2270,0.05,0.1]]) tone('sine',[[0,hz],[at+ring,hz]],[[0,0],[at,0],[at+0.003,loud],[at+0.3*ring,loud*0.3],[at+ring,0]],filter('lowpass',2600),steps); });
  // Two chords on an electric guitar that is only in one's head: root, fifth and octave through a small amplifier turned up too far.
  // The tune of the race, made up for it: a guitar for every note that is hit, a dead string for a slip, and under it a drum and a bass.
  const RIFF = [0,0,3,3,5,5,3,0,0,0,3,5,7,7,5,3,10,10,7,7,5,5,3,5,7,7,5,3,0,0,-2,0], BASS = [0,0,3,-5]; let fuzz;
  const pluck = awake((slot,just)=>{
    if (slot===null) return tone('square',[[0,70],[0.07,52]],[[0,0],[0.004,0.12],[0.08,0]],filter('lowpass',420),out);
    if (!fuzz) { fuzz = new WaveShaperNode(ctx,{ curve:Float32Array.from({ length:257 },(_,i)=>Math.tanh((i/128-1)*5)),oversample:'2x' }); chain(fuzz,filter('highpass',110),filter('lowpass',2600),new GainNode(ctx,{ gain:0.13 }),out); }
    const root = 164.8*2**(RIFF[slot%32]/12), long = just ? 0.42 : 0.24; for (const k of [1,1.498,2]) tone('sawtooth',[[0,root*k],[long,root*k]],[[0,0],[0.005,0.26],[0.6*long,0.12],[long,0]],fuzz);
  });
  const drum = awake(beat=>{
    tone('sine',[[0,beat%2 ? 210 : 130],[0.1,beat%2 ? 150 : 44]],[[0,0],[0.003,beat%2 ? 0.1 : 0.34],[0.13,0]],out); if (beat<0) return;
    const hz = 82.4*2**(BASS[Math.floor(beat/4)%4]/12); tone('triangle',[[0,hz],[0.26,hz]],[[0,0],[0.01,0.2],[0.2,0.1],[0.26,0]],filter('lowpass',500),out);
  });
  // The song of the race, if this computer has it: local/ is not in the repository, because the song belongs to somebody. Without it there is the tune above.
  let record = null, spin = null;
  const song = {
    async prepare() { if (record || !ctx) return; try { const got = await fetch(new URL('../local/race.mp3',import.meta.url)); if (got.ok) record = await ctx.decodeAudioData(await got.arrayBuffer()); } catch { /* then the tune */ } },
    start() { song.stop(); if (!record || ctx.state!=='running') return; const s = new AudioBufferSourceNode(ctx,{ buffer:record,loop:true,loopStart:ROUND[0],loopEnd:ROUND[1] }), g = new GainNode(ctx,{ gain:0.75 }); chain(s,g,out); s.start(); spin = { s,g,from:ctx.currentTime }; },
    stop() { if (!spin) return; const { s,g } = spin; spin = null; g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setTargetAtTime(0,ctx.currentTime,0.5); s.stop(ctx.currentTime+2.5); s.onended = () => g.disconnect(); },
    // A miss takes the sound out of it for a moment.
    miss() { if (!spin) return; const { gain } = spin.g, t = ctx.currentTime; gain.cancelScheduledValues(t); gain.setTargetAtTime(0.2,t,0.02); gain.setTargetAtTime(0.75,t+0.28,0.08); },
    // How far it is for whoever listens, or null when it does not play.
    get at() { return spin && ctx.state==='running' ? ctx.currentTime-spin.from-(ctx.outputLatency || 0) : null; }
  };
  const strum = awake(()=>{
    const amp = new WaveShaperNode(ctx,{ curve:Float32Array.from({ length:257 },(_,i)=>Math.tanh((i/128-1)*7)),oversample:'2x' }); chain(amp,filter('highpass',90),filter('lowpass',2400),new GainNode(ctx,{ gain:0.13 }),out);
    for (const [at,root,long] of [[0,82.4,0.55],[0.6,82.4,0.25],[0.9,110,1.7]]) for (const [i,k] of [1,1.498,2].entries()) { const t = at+0.012*i; tone('sawtooth',[[0,root*k],[at+long,root*k]],[[0,0],[t,0],[t+0.006,0.3],[at+0.7*long,0.16],[at+long,0]],amp); }
  });
  // What the cassette of chapter 3 plays on its small loudspeaker, both made up for it: a drum and a bass for Vadic, and for Jora a guitar that has only just been picked up.
  const TUNES = { rap:[0,0,3,0,-2,-2,0,3],rock:[0,7,12,15,-4,3,8,12,3,10,15,19,-2,5,10,14] };
  const cassette = awake((kind,at)=>{
    const speaker = filter('highpass',kind==='rap' ? 90 : 180); chain(speaker,filter('lowpass',3400),new GainNode(ctx,{ gain:0.8 }),place(at,2.5),out); const list = TUNES[kind], note = n => 110*2**(n/12);
    const ring = (type,t,hz,long,loud) => tone(type,[[0,hz],[t+long,hz]],[[0,0],[t,0],[t+0.006,loud],[t+0.4*long,0.45*loud],[t+long,0]],speaker);
    if (kind==='rap') for (let i=0;i<32;i++) {
      const t = 0.34*i; if (i%2===0) ring('triangle',t,note(list[i/2%8]-12),0.6,0.3); ring('square',t,6200,0.03,0.02);
      if (i%8===0 || i%8===3 || i%8===6) tone('sine',[[0,130],[t,130],[t+0.09,46]],[[0,0],[t,0],[t+0.004,0.4],[t+0.16,0]],speaker); if (i%4===2) tone('triangle',[[0,240],[t,240],[t+0.1,150]],[[0,0],[t,0],[t+0.003,0.25],[t+0.12,0]],speaker);
    } else for (let i=0;i<48;i++) for (const [type,k,loud] of [['triangle',2,0.2],['sawtooth',2,0.025],['sine',4,0.04]]) ring(type,0.29*i+0.02*(i%3),k*note(list[i%16]),1.3,loud);
  });
  // Water that runs for as long as it is told to, `much` of it from 0 to 1.
  const runs = {}, pour = awake((much,what)=>{
    const [wanted,loud,bright] = much ? LANDS[what] : [];
    if (wanted && !runs[wanted] && tape[wanted]) {
      const s = new AudioBufferSourceNode(ctx,{ buffer:tape[wanted],loop:true,loopStart:PAD,loopEnd:PAD+RUNS[wanted] }), tone = filter('lowpass',bright), gain = new GainNode(ctx,{ gain:0 });
      chain(s,tone,gain,steps); s.start(0,PAD); runs[wanted] = { tone,gain };
    }
    for (const name in runs) ease(runs[name].gain.gain,name===wanted ? much*loud : 0,0.03);
    if (runs[wanted]) ease(runs[wanted].tone.frequency,bright,0.04);
  });
  // The chain, the lever, all the water at once, and the last of it going down with a gulp. And the hot tap: no water, only pipes that groan and knock.
  const flush = awake(()=>once('flush',filter('lowpass',12000),{ loud:0.5,destination:steps })), groan = awake(()=>once('pipes',filter('lowpass',9000),{ loud:0.55,destination:steps }));
  // An errand ends on two notes, the chapter on a turn of a waltz.
  const done = (wait = 0) => { stamp(wait); chime([[wait+0.2,784,0.8],[wait+0.36,1047,1]]); };
  const chapter = wait => { stamp(wait); chime([[0,523,0.9],[0.24,659,0.6],[0.48,784,0.6],[0.72,1047,1],[0.96,988,0.6],[1.2,880,0.6],[1.44,784,0.9],[1.68,659,0.6],[1.92,587,0.6],[2.16,523,1],[2.16,784,0.6],[2.16,1047,0.5]].map(([at,...n])=>[wait+0.35+at,...n])); };
  // What is said in a talk, one thing at a time. Whatever comes next, even nothing, cuts it off.
  const spoken = new Map(); let saying = null;
  // The latest 64 stay, more than anybody has to say: all of them would take hundreds of megabytes.
  function recording(name) {
    const kept = spoken.get(name); spoken.delete(name);
    if (kept) spoken.set(name,kept); else spoken.set(name,fetch(new URL('../sounds/talk/'+name,import.meta.url)).then(got=>{ if (!got.ok) throw new Error(got.status); return got.arrayBuffer(); }).then(data=>ctx.decodeAudioData(data))
      .catch(error=>{ spoken.delete(name); console.warn('No sound for',name,error); }));
    if (spoken.size>64) spoken.delete(spoken.keys().next().value);
    return spoken.get(name);
  }
  // Fetches what someone may say before it is needed.
  function prepare(names) { if (on && ctx) for (const name of names) if (name) recording(name); }
  // A thought is nowhere in the room: soft, close, and a little late in each ear, as one hears oneself.
  function inward(from) {
    const soft = chain(from,new GainNode(ctx,{ gain:0.75 }),new BiquadFilterNode(ctx,{ type:'lowshelf',frequency:240,gain:3 }),filter('lowpass',5200)); soft.connect(out);
    for (const [delayTime,pan,gain] of [[0.013,-0.9,0.35],[0.021,0.9,0.35],[0.09,-0.4,0.12],[0.13,0.4,0.09]]) chain(soft,new DelayNode(ctx,{ delayTime }),filter('lowpass',2200),new GainNode(ctx,{ gain }),new StereoPannerNode(ctx,{ pan }),out);
    return soft;
  }
  // `list` is what to say, one after the other: [file, where, if anywhere, whether through a door, whether it is only thought, whether the hero says it aloud], after `wait` seconds.
  async function say(list,wait = 0) {
    if (saying?.gain) { ease(saying.gain.gain,0,0.02); saying.tape.stop(ctx.currentTime+0.15); }
    const now = saying = {}; if (!list.length) return;
    wake(); if (!on || !ctx) return;
    const tapes = list.map(([name])=>recording(name));
    if (wait) { await new Promise(done=>setTimeout(done,1000*wait)); if (saying!==now) return; }
    for (const [i,[,at,shut,thought,mine]] of list.entries()) {
      const buffer = await tapes[i]; if (saying!==now) return; if (!buffer) continue;
      now.tape = new AudioBufferSourceNode(ctx,{ buffer }); now.gain = new GainNode(ctx,{ gain:voiceGain(buffer.getChannelData(0)) }); let end = at ? place(at,3) : now.gain;
      if (thought) end = inward(chain(now.tape,now.gain)); else chain(now.tape,now.gain,...(shut ? [filter('lowpass',1300)] : []),...(at ? [end] : [])).connect(out);
      // Only the lips of somebody who stands there can be seen.
      if (mine || at && !shut) { now.ear = new AnalyserNode(ctx,{ fftSize:1024,smoothingTimeConstant:0.4 }); now.gain.connect(now.ear); }
      now.who = mine ? 'me' : at ? 'them' : null; now.tape.start();
      await new Promise(done=>{ now.tape.onended = done; }); now.ear = now.who = null; end.disconnect(); if (saying!==now) return;
    }
    saying = null;
  }
  const heard = new Uint8Array(512);
  // The lips of whoever is speaking now, or null when nobody in sight is. The hero asks for his own (`mine`).
  function mouth(mine = false) { if (!saying?.ear || mine!==(saying.who==='me')) return null; saying.ear.getByteFrequencyData(heard); return lips(heard,ctx.sampleRate/1024); }
  // A station is fetched only while somebody listens.
  function tune(stream = null) {
    if (!aerial || aerial.getAttribute('src')===stream) return;
    if (stream) { aerial.src = stream; aerial.play().catch(()=>{}); } else { aerial.removeAttribute('src'); aerial.load(); }
  }
  function detune() { tune(); dial = playing = null; }
  function wake() { if (!on || paused || document.hidden) return; if (!ctx) build(); if (ctx.state!=='running') ctx.resume(); }
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) { ctx?.suspend(); detune(); } else if (ctx) wake(); });
  return {
    // Browsers only let a page be heard after a click or a key.
    wake,say,cassette,mouth,prepare,paper(opening) { if (ctx?.state==='running') paper(opening); },click,crack,chew,scatter,thread,nail,oil,tap,answer,match,pencil,stamp,done,chapter,engine,crowd,creak,bell,horn,yawn,tick,bark,knock,flutter,beat,unroll,settle,sit,rustle,silk,clap,snip,pin,mutter,pant,ratchet,whirr,jingle,clack,shutter,pot,kettle,drops,twist,strains,cracks,pops,peels,throws,catches,lands,rips,nut,dip,trickle,line,beep,chirp,ding,kick,splash,wade,squelch,pipe,strum,pluck,drum,song,pour,flush,groan,key,hinge,shut,get on() { return on; },get speaking() { return saying?.who ?? null; },get lost() { return playing==='waltz'; },get context() { return ctx; },get out() { return out; },get tape() { return tape; },
    set(next) { on = next; if (on) wake(); else ctx?.suspend(); },
    // Under the menu of the game nothing is heard, and afterwards everything goes on where it was.
    pause(now) { paused = now; if (paused) ctx?.suspend(); else if (ctx) wake(); },
    // The hero is in another place, with other doors and another lamp that fails.
    moved(doors,lamp) { spots.splice(0,spots.length,...doors.map(([x,z])=>[x,1.6,z])); failing = lamp; had = []; if (ctx) { move(places.waltz,dance()); move(places.buzz,failing); } },
    // The cars on the road (timetable.js). Of two one hears the nearer, higher while it comes than when it goes.
    traffic(delta,{ cars,ear,rain }) {
      if (ctx?.state!=='running' || (passing.due -= delta)>0) return; passing.due = 0.1;
      const car = cars.filter(Boolean).sort((a,b)=>Math.abs(a.x-ear.x)-Math.abs(b.x-ear.x))[0]; ease(passing.loud.gain,car ? 0.42+0.25*rain : 0,0.4); if (!car) return;
      const comes = Math.max(-1,Math.min(1,(ear.x-car.x)*Math.sign(car.speed)/25)); move(passing.at,[car.x,0.6,car.z]); ease(passing.tone.frequency,(900+900*rain)*(1+0.12*comes),0.1); ease(passing.motor.frequency,62*(1+0.05*comes),0.1);
    },
    // One foot comes down.
    foot(ground,speed) { if (ctx?.state!=='running') return; const [name,loud,bright,rate] = STEPS[ground]; one(name,filter('lowpass',bright),loud*between([0.7,1])*Math.min(1.4,0.6+0.3*speed),rate,steps); },
    step(delta,{ camera,title,talking,cover = 0,home = false,iron = false,radio = null,tape = false,telly:shouts,air,dusk,asleep,gust,strikes,trolley,power,caller,draught = 0 }) {
      if (ctx?.state!=='running') { struck = strikes; return detune(); }
      if (strikes!==struck) { struck = strikes; thunder(); }
      const ear = camera.position, e = camera.matrixWorld.elements, l = ctx.listener;
      // Firefox has no other way to turn the listener.
      l.setPosition(ear.x,ear.y,ear.z); l.setOrientation(-e[8],-e[9],-e[10],e[4],e[5],e[6]);
      if ((wait -= delta)>0) return; wait += 0.1;
      const mix = mixOf(air,dusk,gust,asleep), room = shelter(cover,talking,home,iron);
      ease(walls.frequency,room.cutoff,0.1); ease(yard.gain,room.level*(title ? 0.4 : 1),0.3); ease(echo.gain,home ? 0 : 0.23*cover,0.08);
      mix.gutter *= room.gutter;
      const near = nextDoor({ cover:title ? 0 : cover,home,asleep,power:power[ENTRY.line],talking });
      // In the depot of chapter 3 the whole raion watches, and `shouts` says how loud that is through the door.
      const shows = shouts ?? near.telly; move(places.telly,shouts===undefined ? NEXT.telly.at : [ear.x,1.4,DEPOT.far]); ease(behind.telly.gain,(shouts===undefined ? 1 : 3)*NEAR.telly*shows,shows && shouts===undefined ? 0.4 : 0.05); ease(behind.plates.gain,NEAR.plates*near.plates,0.4);
      // With the power gone the radio stops, the relays drop and the hum of the city sinks.
      mix.street *= power[CITY]>0 ? 1 : 0.4; mix.waltz = power[STAIRS+1]>0.5 && asleep<0.4 && !title && !tape ? 0.6 : 0; mix.title = title ? 0.45 : 0;
      spots.forEach((spot,i)=>{ const live = power[STAIRS+i]>0; if (had[i] && !live) one('thud',place([spot[0],1,spot[2]],8),0.5); had[i] = live; });
      ease(buzz.gain,0.09*dusk*Math.max(0,power[FAILING])*(0.4+0.6*Math.random()),0.02);
      if (Math.random()<1/450) one('door',place(any(spots),9),0.7); if (Math.random()<1/800) one('cough',place(any(spots),5),0.3);
      for (const name in LOOPS) ease(level[name].gain,mix[name],name!=='title' ? 0.25 : title ? 0.8 : 1.5);
      const to = home && !title ? radio : null; if (to!==dial) { dial = to; sought = silent = 0; }
      sought += 0.1; silent = dial!==null && aerial.readyState<3 ? silent+0.1 : 0;
      // The old station goes under in the static before the new one is asked for.
      if (dial===null) tune(); else if (sought>0.4) tune(STATIONS[dial].stream);
      playing = dial===null ? null : picked(aerial,sought,silent);
      // Static comes at once, and what is found rises out of it while it fades. A little of it always stays, and the station swells and sinks a bit.
      const lost = playing==='static', slow = lost ? 0.08 : playing ? 0.5 : 0.05;
      ease(level.radio.gain,playing==='waltz' ? 0.8 : 0,slow); ease(level.station.gain,playing==='station' ? between([0.34,0.46]) : 0,slow); ease(level.static.gain,(lost ? 0.7 : playing ? 0.06 : 0)*between([0.6,1.4]),playing && !lost ? 0.8 : slow);
      if (playing) {
        const { at,far,doors } = earshot(ear), kept = 0.65**doors; move(places.radio,[at[0],HOME.height+RADIO.y+0.1,at[1]]);
        ease(direct.gain,kept*Math.min(1.6,1.2/Math.max(0.1,far)),0.12); ease(around.gain,0.3*kept,0.2); ease(through.frequency,3300*0.55**doors,0.2);
      }
      ease(sweep.frequency,lost ? between([900,2800]) : 1500,0.2); ease(whistle.frequency,lost ? between([400,2400]) : 60,0.3);
      ease(places.dull.frequency,mix.dull); ease(level.wind.gain,mix.wind*(0.75+0.5*Math.random()),0.5); ease(wind.frequency,130+330*gust,0.6); ease(level.leaves.gain,mix.leaves*(0.4+1.2*Math.random()),0.12);
      ease(level.draught.gain,title ? 0 : 0.5*draught*draught*(0.35+0.5*gust+0.5*Math.random()),0.5); ease(whine.frequency,480+260*gust+260*Math.random(),0.7);
      // Water runs down beside the nearest door.
      move(places.gutter,spots.reduce((a,b)=>Math.hypot(a[0]-ear.x,a[2]-ear.z)<Math.hypot(b[0]-ear.x,b[2]-ear.z) ? a : b));
      const [x,speed] = trolley ?? [200,0], v = trolley ? speed/9 : 0; move(bus.at,[x,1,LANE]); ease(bus.hum.gain,0.15*Math.min(1,v*2)*(0.5+0.5*v)); ease(bus.tyres.gain,v**1.5*(0.4+0.4*air.rain));
      for (const [o,k] of bus.tones) ease(o.frequency,(34+230*v)*k,0.1); ease(road.frequency,650+1500*air.rain);
      for (const name in BIRDS) if (Math.random()<mix[name]/600) bird(name,ear,caller);
    }
  };
}
