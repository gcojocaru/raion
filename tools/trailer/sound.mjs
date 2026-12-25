// The sound of the trailer: its voices, the music of the start screen under them, and the yard, the rain and the thunder from sounds/. ffmpeg reads the files, the rest is sums.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lips,voiceGain } from '../../world/sound.js';
import { FPS,LENGTH,PLATE,VOICES } from './cut.js';

const RATE = 48000, N = LENGTH*RATE, sounds = fileURLToPath(new URL('../../sounds/',import.meta.url)), at = seconds => Math.trunc(seconds*RATE);
function read(file,channels) {
  const { stdout,stderr,status,error } = spawnSync('ffmpeg',['-v','error','-i',sounds+file,'-ac',channels,'-ar',RATE,'-f','f32le','-'],{ maxBuffer:2**30 });
  if (error) throw new Error('the trailer needs ffmpeg: '+error.message); if (status) throw new Error(`${file}: ${stderr}`);
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset,stdout.byteOffset+stdout.length));
}
const fade = (i,length,up,down) => Math.min(1,i/(up-1),(length-1-i)/(down-1));

// The pieces of a line one after another, as loud as the game plays it.
function cut({ file,pieces }) {
  const all = read('talk/'+file,1), gain = voiceGain(all), out = [];
  for (const [from,to,silence] of pieces) { const piece = all.subarray(at(from),at(to)), soft = Math.min(at(0.02),piece.length>>2); for (let i=0;i<at(silence);i++) out.push(0); piece.forEach((v,i)=>out.push(v*gain*fade(i,piece.length,soft,soft))); }
  return Float32Array.from(out);
}
// What the mouth does in each frame of a line. In the game the browser tells how much there is of each pitch; here it is worked out the way browsers do it, for the pitches `lips` asks for.
function mouth(line) {
  const size = 1024, step = RATE/size, bins = Array.from({ length:Math.ceil(3000/step) },(_,k)=>k), last = bins.map(()=>0), frames = [];
  const bell = Array.from({ length:size },(_,i)=>0.42-0.5*Math.cos(2*Math.PI*i/(size-1))+0.08*Math.cos(4*Math.PI*i/(size-1)));
  for (let n=1;n<=Math.trunc((line.length+size)/RATE*FPS);n++) {
    const from = at(n/FPS)-size, spectrum = bins.map(k=>{
      let a = 0, b = 0; for (let i=0;i<size;i++) { const v = (line[from+i] ?? 0)*bell[i], turn = 2*Math.PI*k*i/size; a += v*Math.cos(turn); b += v*Math.sin(turn); }
      last[k] = 0.4*last[k]+0.6*Math.hypot(a,b)/size; return Math.max(0,Math.min(255,255*(20*Math.log10(Math.max(last[k],1e-9))+100)/70));
    }); frames.push(lips(spectrum,step));
  }
  return frames;
}

// How loud something is over time, in straight lines from one [second, volume] to the next.
const curve = points => i => { const t = i/RATE, n = points.findIndex(p=>p[0]>=t); if (n<1) return points.at(n)[1]; const [a,b] = [points[n-1],points[n]]; return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]); };
const LIPS = {}, silence = () => new Float64Array(2*N); // left and right by turns
export function makeSound() {
  const rest = silence(), voice = silence();
  const add = (to,x,second,volume,{ from = 0,long = 1e3,up = 0.005,down = 0.05,side = 0 } = {}) => {
    const part = x.subarray(2*at(from),2*Math.min(x.length/2,at(from)+at(long))), length = part.length/2, start = at(second), [a,b] = [at(up),at(down)], sides = [Math.min(1,1-side),Math.min(1,1+side)];
    for (let i=0;i<length && start+i<N;i++) for (const c of [0,1]) to[2*(start+i)+c] += part[2*i+c]*volume*sides[c]*fade(i,length,a,b);
  };
  // Goes round and round for as long as it is heard.
  const under = (x,points) => { const volume = curve(points); for (let i=0;i<N;i++) { const v = volume(i); for (const c of [0,1]) rest[2*i+c] += x[(2*i+c)%x.length]*v; } };
  for (const v of VOICES) { const line = cut(v), both = new Float32Array(2*line.length); line.forEach((s,i)=>{ both[2*i] = both[2*i+1] = s; }); add(voice,both,v.at,v.loud); if (v.seen) LIPS[v.seen] = mouth(line); }
  // The last turn of the tune, which comes home to its first chord as the plate lands. It makes room for whoever speaks.
  const tune = read('title.mp3',2).subarray(2*at(60.239-PLATE)).subarray(0,2*N), even = 0.12/Math.sqrt(tune.reduce((sum,v)=>sum+v*v,0)/tune.length), heard = new Float64Array(N+1), room = new Float64Array(N+1), volume = curve([[0,0.9],[0.02,1],[6.4,1],[6.5,0.8],[8,1],[12,1.12],[13.9,1.05],[15,0]]);
  const around = at(0.12), glide = at(0.045), sum = (list,a,b) => list[Math.min(N,Math.max(0,b))]-list[Math.min(N,Math.max(0,a))];
  for (let i=0;i<N;i++) heard[i+1] = heard[i]+(Math.max(Math.abs(voice[2*i]),Math.abs(voice[2*i+1]))>0.01);
  for (let i=0;i<N;i++) room[i+1] = room[i]+(sum(heard,i-around,i+around+1)>0);
  for (let i=0;i<N;i++) { const v = even*volume(i)*(1-0.58*sum(room,i-glide,i+glide)/(2*glide)); for (const c of [0,1]) rest[2*i+c] += (tune[2*i+c] ?? 0)*v; }
  // The yard by day, the queue in the rain, home, and the yard again.
  const [rain,children,sparrow,thud,step] = ['rain','children','sparrow','thud','step-earth'].map(name=>read(name+'.mp3',2));
  under(read('street.mp3',2),[[0,0.22],[6.48,0.22],[6.5,0.1],[10.5,0.1],[10.52,0],[11,0],[11.02,0.2],[12,0.15],[13,0.05],[15,0]]);
  under(rain.subarray(2*at(0.3)),[[0,0],[6.48,0],[6.52,0.5],[10.48,0.5],[10.52,0.09],[10.98,0.09],[11,0]]);
  add(rest,children,2.2,0.12,{ from:3,long:2.4,up:0.3,down:0.5,side:0.3 }); add(rest,sparrow,3.3,0.2,{ from:1,long:1.4,up:0.05,down:0.3,side:-0.3 }); add(rest,sparrow,11,0.22,{ from:4,long:1.1,up:0.03,down:0.2,side:0.3 });
  add(rest,read('crow.mp3',2),2.75,0.3,{ long:1,up:0.01,down:0.2,side:0.4 }); for (let i=0;i<3;i++) add(rest,step,2.62+0.52*i,0.28,{ from:0.5*(i+2),long:0.46,up:0.01,down:0.1 });
  add(rest,read('thunder-3.mp3',2),6.5,0.62,{ from:1.09,long:3.6,up:0.003,down:1.6 }); add(rest,thud,10.93,0.35); add(rest,thud,PLATE,0.7); // the carpet, and the plate
  const mix = rest.map((v,i)=>v+voice[i]), most = Math.max(1,mix.reduce((most,v)=>Math.max(most,Math.abs(v)),0)/0.98), wav = Buffer.alloc(44+4*N);
  wav.write('RIFF',0); wav.writeUInt32LE(36+4*N,4); wav.write('WAVEfmt ',8); [[16,4],[1,2],[2,2],[RATE,4],[4*RATE,4],[4,2],[16,2]].reduce((o,[v,size])=>wav.writeUIntLE(v,o,size),16); wav.write('data',36); wav.writeUInt32LE(4*N,40);
  mix.forEach((v,i)=>wav.writeInt16LE(Math.trunc(32767*v/most),44+2*i)); return { wav,lips:LIPS };
}
