// What the yard sounds like. Rain, thunder, birds, children and the street are recordings, the wind and the trolleybus are made here.
import { LANE } from './timetable.js';
import { STAIRS, CITY, FAILING } from './power.js';

const FILES = ['rain','gutter','street','children','crow','sparrow','pigeon','thunder-1','thunder-2','thunder-3','thunder-4','thunder-5','waltz','step-leaves','step-earth','step-stone','door','cough','thud'];
// The loops repeat after so many seconds. Their files hold a little more on both ends, so an mp3 decoder may add silence without a gap.
const LOOPS = { rain:18,gutter:13,street:48,children:42,waltz:40 }, PAD = 0.25;
// Birds that are heard now and then: where one may end in the recording (or how long a piece of it to take), how far away and how high they sit.
const BIRDS = { crow:{ ends:[0.95,2,3.2],far:[18,60],high:16,loud:0.75 },sparrow:{ piece:[2,5],of:10.6,far:[7,22],high:4,loud:0.6 },pigeon:{ ends:[2.1,4.3,6.8],far:[10,28],high:12,loud:0.3 } };
// Sounds laid out in one file, one after the other: how many and how many seconds apart. Snow is dry leaves, slower and duller.
const SHEETS = { 'step-leaves':[7,0.5],'step-earth':[12,0.5],'step-stone':[14,0.5],door:[2,2],cough:[3,1.6],thud:[1,0.8] };
const STEPS = { stone:['step-stone',0.3,7000,1],earth:['step-earth',0.34,2600,0.85],leaves:['step-leaves',0.32,8000,1],snow:['step-leaves',0.4,2400,0.6],floor:['step-stone',0.17,1300,0.85] };
// Another yard's playground, behind the limestone block.
const ELSEWHERE = [-82,2,26];

// How loud everything is in this air, 0 to 1, and how many times a minute each bird calls. `gust` is how far the trees lean right now.
export function mixOf({ rain,snow,storm },dusk,gust) {
  const day = 1-dusk, dry = Math.max(0,1-rain*1.6), hush = 1-0.55*snow;
  return { rain:rain**0.9,gutter:rain,street:(0.5-0.18*dusk)*hush*(1-0.35*rain),children:0.55*day*dry*(1-storm)*hush,wind:0.5*gust**1.3,leaves:0.2*gust**1.8*(1-0.75*snow)*(1-0.4*rain),
    // Snow lies on the ground like felt.
    dull:snow ? 9000*(1-0.8*snow) : 9000,crow:4*day*(1-0.75*rain)*(1-storm),sparrow:5*day*dry*(1-0.6*snow),pigeon:1.5*day*dry*(1-snow) };
}
// High frequencies die away first behind the door. Runoff at the entrance stays distinct. The yard steps back while someone talks: even a storm stays under the voices.
export function shelter(cover,talking) {
  return { cutoff:20000*0.075**cover,level:(talking ? 0.18 : 0.5)*(1-0.53*cover),gutter:1+0.42*cover };
}
// What a foot lands on, from the plan of the ground [asphalt, worn earth, concrete].
export const footing = ([asphalt,,slab],leafy,snow) => snow>0.3 ? 'snow' : Math.max(asphalt,slab)>0.45 ? 'stone' : leafy ? 'leaves' : 'earth';
// Light arrives at once and sound at 340 m/s: the later the thunder, the softer and the duller it is.
export const thunderAt = metres => ({ wait:metres/340,loud:Math.min(1,1.15-metres/2600),bright:Math.max(260,9000*Math.exp(-metres/520)) });

export function createSound(doors,failing) {
  const spots = doors.map(([x,z])=>[x,1.6,z]), between = ([a,b]) => a+(b-a)*Math.random(), any = list => list[Math.floor(Math.random()*list.length)];
  let on = true, ctx, out, yard, walls, steps, echo, noise, wait = 0, struck = 0, buzz, had = [], level = {}, wind, bus, road; const tape = {}, places = {};
  const ease = (param,value,slow = 0.25) => param.setTargetAtTime(value,ctx.currentTime,slow);
  const filter = (type,frequency,Q = 0.7) => new BiquadFilterNode(ctx,{ type,frequency,Q });
  const place = ([x,y,z],near) => new PannerNode(ctx,{ panningModel:'HRTF',distanceModel:'inverse',refDistance:near,positionX:x,positionY:y,positionZ:z });
  const move = (to,[x,y,z]) => { ease(to.positionX,x,0.08); ease(to.positionY,y,0.08); ease(to.positionZ,z,0.08); };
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
    for (const name of ['rain','gutter','street','children','waltz','wind','leaves']) level[name] = new GainNode(ctx,{ gain:0 });
    places.gutter = place(spots[0],6); places.children = place(ELSEWHERE,30); places.dull = filter('lowpass',9000);
    chain(level.rain,yard); chain(level.gutter,places.gutter,yard); chain(level.street,places.dull,yard); chain(level.children,filter('lowpass',2600),places.children,yard);
    // An old waltz on somebody's radio, behind the ground-floor window beside the second door.
    chain(level.waltz,filter('lowpass',1100),place([spots[1][0]+4,1.8,spots[1][2]-0.6],3),yard);
    const mains = new OscillatorNode(ctx,{ type:'sawtooth',frequency:100 }); buzz = new GainNode(ctx,{ gain:0 }); chain(mains,filter('highpass',500),filter('lowpass',3200),buzz,place(failing,2),yard); mains.start();
    wind = filter('bandpass',220,0.5); chain(hiss(),wind,level.wind,yard);
    chain(hiss(),filter('highpass',1900),filter('lowpass',6500),level.leaves,yard);
    // The motor sings higher the faster it turns, and the tyres hiss on the road.
    const motor = filter('lowpass',1500); road = filter('bandpass',650,0.5);
    bus = { at:place([200,1,LANE],9),hum:new GainNode(ctx,{ gain:0 }),tyres:new GainNode(ctx,{ gain:0 }) };
    bus.tones = [[1,0.5,'sawtooth'],[2.01,0.35,'triangle'],[5.03,0.12,'triangle']].map(([k,gain,type])=>{ const o = new OscillatorNode(ctx,{ type,frequency:40 }); chain(o,new GainNode(ctx,{ gain }),motor); o.start(); return [o,k]; });
    chain(motor,bus.hum,bus.at,yard); chain(hiss(),road,bus.tyres,bus.at);
    for (const name of FILES) load(name);
  }
  async function load(name) {
    try {
      const got = await fetch(new URL(`../sounds/${name}.mp3`,import.meta.url)); if (!got.ok) throw new Error(got.status);
      tape[name] = await ctx.decodeAudioData(await got.arrayBuffer());
      if (LOOPS[name]) { const s = new AudioBufferSourceNode(ctx,{ buffer:tape[name],loop:true,loopStart:PAD,loopEnd:PAD+LOOPS[name] }); s.connect(level[name]); s.start(0,PAD+Math.random()*LOOPS[name]); }
    } catch (error) { console.warn('No sound for',name,error); }
  }
  // Part of a recording, once, with soft ends.
  function once(name,to,{ from = 0,long,loud,wait = 0,rate = 1,destination = yard }) {
    if (!tape[name]) return;
    const s = new AudioBufferSourceNode(ctx,{ buffer:tape[name],playbackRate:rate }), g = new GainNode(ctx,{ gain:0 }), t = ctx.currentTime+wait, end = t+(long ?? tape[name].duration-from)/rate;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(loud,t+0.03); g.gain.setValueAtTime(loud,end-0.2); g.gain.linearRampToValueAtTime(0,end);
    chain(s,g,to).connect(destination); s.start(t,from); s.stop(end); s.onended = () => to.disconnect();
  }
  function bird(name,ear) {
    const { ends,piece,of,far,high,loud } = BIRDS[name], long = ends ? any(ends) : between(piece), a = Math.random()*2*Math.PI, d = between(far);
    once(name,place([ear.x+d*Math.cos(a),high*between([0.7,1.4]),ear.z+d*Math.sin(a)],12),{ from:ends ? 0 : Math.random()*(of-long),long,loud,rate:between([0.94,1.06]) });
  }
  function one(name,to,loud,rate = 1,destination) { const [count,apart] = SHEETS[name]; once(name,to,{ from:apart*Math.floor(Math.random()*count),long:apart-0.02,loud,destination,rate:rate*between([0.93,1.07]) }); }
  function thunder() {
    const { wait,loud,bright } = thunderAt(between([250,1900])), to = filter('lowpass',bright);
    once('thunder-'+(1+Math.floor(Math.random()*5)),to,{ wait,loud,rate:between([0.86,1.04]) });
  }
  // What is said in a talk, one thing at a time. Whatever comes next, even nothing, cuts it off.
  const spoken = new Map(); let saying = null;
  function recording(name) {
    if (!spoken.has(name)) spoken.set(name,fetch(new URL('../sounds/talk/'+name,import.meta.url)).then(got=>{ if (!got.ok) throw new Error(got.status); return got.arrayBuffer(); }).then(data=>ctx.decodeAudioData(data))
      .catch(error=>{ spoken.delete(name); console.warn('No sound for',name,error); }));
    return spoken.get(name);
  }
  // Fetches what someone may say before it is needed.
  function prepare(names) { if (on && ctx) for (const name of names) if (name) recording(name); }
  // `list` is what to say, one after the other: [file, where, if anywhere].
  async function say(list) {
    if (saying?.gain) { ease(saying.gain.gain,0,0.02); saying.tape.stop(ctx.currentTime+0.15); }
    const now = saying = {}; if (!list.length) return;
    wake(); if (!on || !ctx) return;
    const tapes = list.map(([name])=>recording(name));
    for (const [i,[,at]] of list.entries()) {
      const buffer = await tapes[i]; if (saying!==now) return; if (!buffer) continue;
      now.tape = new AudioBufferSourceNode(ctx,{ buffer }); now.gain = new GainNode(ctx); const end = at ? place(at,3) : now.gain;
      chain(now.tape,now.gain,...(at ? [end] : [])).connect(out); now.tape.start();
      await new Promise(done=>{ now.tape.onended = done; }); end.disconnect(); if (saying!==now) return;
    }
    saying = null;
  }
  function wake() { if (!on || document.hidden) return; if (!ctx) build(); if (ctx.state!=='running') ctx.resume(); }
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) ctx?.suspend(); else if (ctx) wake(); });
  return {
    // Browsers only let a page be heard after a click or a key.
    wake,say,prepare,get on() { return on; },get context() { return ctx; },get out() { return out; },get tape() { return tape; },
    set(next) { on = next; if (on) wake(); else ctx?.suspend(); },
    // One foot comes down.
    foot(ground,speed) { if (ctx?.state!=='running') return; const [name,loud,bright,rate] = STEPS[ground]; one(name,filter('lowpass',bright),loud*between([0.7,1])*Math.min(1.4,0.6+0.3*speed),rate,steps); },
    step(delta,{ camera,talking,cover = 0,echo:hollow = true,air,dusk,gust,strikes,trolley,power }) {
      if (ctx?.state!=='running') { struck = strikes; return; }
      if (strikes!==struck) { struck = strikes; thunder(); }
      const ear = camera.position, e = camera.matrixWorld.elements, l = ctx.listener;
      // Firefox has no other way to turn the listener.
      l.setPosition(ear.x,ear.y,ear.z); l.setOrientation(-e[8],-e[9],-e[10],e[4],e[5],e[6]);
      if ((wait -= delta)>0) return; wait += 0.1;
      const mix = mixOf(air,dusk,gust), room = shelter(cover,talking);
      ease(walls.frequency,room.cutoff,0.1); ease(yard.gain,room.level,0.3); ease(echo.gain,hollow ? 0.23*cover : 0,0.08);
      mix.gutter *= room.gutter;
      // With the power gone the radio stops, the relays drop and the hum of the city sinks.
      mix.street *= power[CITY]>0 ? 1 : 0.4; mix.waltz = power[STAIRS+1]>0.5 ? 0.6 : 0;
      spots.forEach((spot,i)=>{ const live = power[STAIRS+i]>0; if (had[i] && !live) one('thud',place([spot[0],1,spot[2]],8),0.5); had[i] = live; });
      ease(buzz.gain,0.09*dusk*Math.max(0,power[FAILING])*(0.4+0.6*Math.random()),0.02);
      if (Math.random()<1/450) one('door',place(any(spots),9),0.7); if (Math.random()<1/800) one('cough',place(any(spots),5),0.3);
      for (const name in LOOPS) ease(level[name].gain,mix[name]);
      ease(places.dull.frequency,mix.dull); ease(level.wind.gain,mix.wind*(0.75+0.5*Math.random()),0.5); ease(wind.frequency,130+330*gust,0.6); ease(level.leaves.gain,mix.leaves*(0.4+1.2*Math.random()),0.12);
      // Water runs down beside the nearest door.
      move(places.gutter,spots.reduce((a,b)=>Math.hypot(a[0]-ear.x,a[2]-ear.z)<Math.hypot(b[0]-ear.x,b[2]-ear.z) ? a : b));
      const [x,speed] = trolley ?? [200,0], v = trolley ? speed/9 : 0; move(bus.at,[x,1,LANE]); ease(bus.hum.gain,0.15*Math.min(1,v*2)*(0.5+0.5*v)); ease(bus.tyres.gain,v**1.5*(0.4+0.4*air.rain));
      for (const [o,k] of bus.tones) ease(o.frequency,(34+230*v)*k,0.1); ease(road.frequency,650+1500*air.rain);
      for (const name in BIRDS) if (Math.random()<mix[name]/600) bird(name,ear);
    }
  };
}
