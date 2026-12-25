// Makes the trailer for Instagram out of the game itself: 15 seconds, upright, with its own voices and music. It needs Chrome and ffmpeg, and everything lands in local/, which git ignores.
//   npm run trailer                 all of it: local/trailer.mp4, and local/trailer.jpg for its cover
//   npm run trailer -- iurii yard   only these shots again, by their names in trailer/cut.js, with the pictures kept of the others
//   npm run trailer -- titles       no shot at all: only what is written and heard, and the film
// trailer/cut.js says what comes when, trailer/shots.js what each shot shows. Every frame is drawn for as long as it takes, so a slow computer makes the same film: without a graphics card in a quarter of an hour.
import { spawn } from 'node:child_process';
import { mkdir,mkdtemp,readFile,readdir,rm,writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { FPS,LENGTH,SHOTS,SIZE } from './trailer/cut.js';
import { makeSound } from './trailer/sound.mjs';

const root = fileURLToPath(new URL('../',import.meta.url)), work = root+'local/trailer/', mac = process.platform==='darwin', asked = process.argv.slice(2), names = SHOTS.map(s=>s[0]), number = n => String(n).padStart(4,'0');
const program = process.env.CHROME || (mac ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const strange = asked.filter(name=>![...names,'titles'].includes(name)); if (strange.length) throw new Error(`there is no shot ${strange.join(', ')}, only ${names.join(', ')} and titles`);
if (SHOTS.reduce((sum,s)=>sum+s[2],0)!==LENGTH*FPS) throw new Error(`the shots in cut.js are not ${LENGTH*FPS} frames together`);
const wanted = asked.length ? SHOTS.filter(s=>asked.includes(s[0])) : SHOTS;
// The first thing a program prints that fits.
const says = (child,stream,wanted) => new Promise((done,fail)=>{
  let text = ''; child[stream].on('data',part=>{ text += part; const found = text.match(wanted); if (found) done(found[1]); });
  child.on('error',fail); child.on('exit',()=>fail(new Error('it ended early: '+text.slice(-500)))); setTimeout(()=>fail(new Error('no answer in 20 s: '+text.slice(-500))),20000).unref();
});

// Opens a page in a Chrome of its own that nobody sees, and closes it once `work` is done.
const open = new Set();
async function inChrome(url,work) {
  const profile = await mkdtemp(tmpdir()+'/raion-trailer-'), answers = new Map(); let id = 0;
  const chrome = spawn(program,['--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run','--mute-audio','--autoplay-policy=no-user-gesture-required',mac ? '--use-angle=metal' : '--enable-unsafe-swiftshader','about:blank'],{ stdio:['ignore','ignore','pipe'] }); open.add(chrome);
  try {
    const port = await says(chrome,'stderr',/ws:\/\/127\.0\.0\.1:(\d+)/), page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page');
    const socket = new WebSocket(page.webSocketDebuggerUrl); await new Promise((done,fail)=>{ socket.onopen = done; socket.onerror = fail; });
    const lost = () => { for (const [,fail] of answers.values()) fail(new Error('Chrome is gone')); answers.clear(); }; socket.onclose = lost;
    socket.onmessage = ({ data }) => {
      const { id,method,params,result,error } = JSON.parse(data);
      if (id) { const [done,fail] = answers.get(id); answers.delete(id); if (error) fail(new Error(error.message)); else done(result); }
      else if (method==='Runtime.exceptionThrown') console.log('  '+(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text));
    };
    const send = (method,params = {}) => new Promise((done,fail)=>{ answers.set(++id,[done,fail]); socket.send(JSON.stringify({ id,method,params })); });
    const run = async text => { const { result,exceptionDetails:bad } = await send('Runtime.evaluate',{ expression:`(async()=>{ ${text} })()`,awaitPromise:true,returnByValue:true }); if (bad) throw new Error(bad.exception?.description ?? bad.text); return result.value; };
    // The first questions may still reach the empty page before it, which is no answer yet.
    const until = async what => { for (let n=0;!await run(`return !!(${what})`).catch(error=>{ if (!/context|navigated/i.test(error.message)) throw error; });n++) { if (n>1200) throw new Error('not within 5 minutes: '+what); await new Promise(done=>setTimeout(done,250)); } };
    for (const part of ['Runtime','Page']) await send(part+'.enable');
    await send('Emulation.setDeviceMetricsOverride',{ width:SIZE[0],height:SIZE[1],deviceScaleFactor:1,mobile:false });
    // Chance falls out the same each time, so that a shot made again looks like the one before.
    await send('Page.addScriptToEvaluateOnNewDocument',{ source:'{ let s = 7; Math.random = () => { s = (s+0x6d2b79f5)|0; let t = Math.imul(s^s>>>15,1|s); t = t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }' });
    await send('Page.navigate',{ url }); await work({ send,run,until });
  } finally { if (chrome.exitCode===null && chrome.pid) { const gone = new Promise(done=>chrome.once('exit',done)); chrome.kill(); await gone; } await rm(profile,{ recursive:true,force:true,maxRetries:5 }); }
}

const play = (site,chapter,lips) => inChrome(`${site}?capitol=${chapter}`,async ({ run,until }) => {
  await until(`window.raion && document.body?.classList.contains('ready')`); await run(`window.trailer = await import('/tools/trailer/shots.js'); await trailer.ready();`);
  for (const [name,,length] of wanted.filter(s=>s[1]===chapter)) {
    const began = Date.now(), folder = work+name+'/'; await rm(folder,{ recursive:true,force:true }); await mkdir(folder,{ recursive:true });
    await run(`await trailer.begin('${name}',${JSON.stringify(lips[name] ?? [])})`);
    for (let i=0;i<length;i++) await writeFile(folder+number(i)+'.jpg',Buffer.from(await run(`return trailer.frame(${i})`),'base64'));
    console.log(`  ${name}: ${length} frames in ${Math.round((Date.now()-began)/1000)} s`);
  }
});
const write = site => inChrome(site+'tools/trailer/titles.html',async ({ send,run,until }) => {
  await until('window.seek'); await send('Emulation.setDefaultBackgroundColorOverride',{ color:{ r:0,g:0,b:0,a:0 } }); await rm(work+'titles',{ recursive:true,force:true }); await mkdir(work+'titles',{ recursive:true });
  for (let n=0;n<LENGTH*FPS;n++) { await run(`seek(${n/FPS})`); await writeFile(`${work}titles/${number(n)}.png`,Buffer.from((await send('Page.captureScreenshot',{ format:'png' })).data,'base64')); }
  console.log('  the titles');
});
// ffmpeg gets the pictures of all the shots one after another.
async function ffmpeg(options,pictures = []) {
  const child = spawn('ffmpeg',['-v','error','-y',...options],{ stdio:['pipe','inherit','inherit'] }), end = new Promise((done,fail)=>{ child.on('error',fail); child.on('exit',code=>code ? fail(new Error('ffmpeg could not do it')) : done()); });
  child.stdin.on('error',()=>{}); // when it stops early, `end` says so
  const feed = async () => { for (const path of pictures) if (!child.stdin.write(await readFile(path))) await Promise.race([new Promise(done=>child.stdin.once('drain',done)),end]); child.stdin.end(); };
  await Promise.all([feed(),end]);
}

console.log('The sound'); const { wav,lips } = makeSound(); await mkdir(work,{ recursive:true }); await writeFile(work+'sound.wav',wav);
let jobs = []; const server = spawn(process.execPath,[root+'tools/dev.mjs'],{ env:{ ...process.env,PORT:'0' },stdio:['ignore','pipe','inherit'] });
try {
  const site = await says(server,'stdout',/(http:\S+)/); console.log('The pictures');
  jobs = [write(site),...[...new Set(wanted.map(s=>s[1]))].map(chapter=>play(site,chapter,lips))]; await Promise.all(jobs);
} finally { server.kill(); for (const chrome of open) chrome.kill(); await Promise.allSettled(jobs); } // if one fails the others need not go on
const pictures = [], missing = [];
for (const [name,,length] of SHOTS) { const there = (await readdir(work+name).catch(()=>[])).filter(f=>f.endsWith('.jpg')); if (there.length===length) for (let i=0;i<length;i++) pictures.push(`${work}${name}/${number(i)}.jpg`); else missing.push(name); }
if (missing.length) throw new Error('make these shots too: npm run trailer -- '+missing.join(' '));
console.log('The film');
await ffmpeg(['-f','image2pipe','-c:v','mjpeg','-framerate',FPS,'-i','pipe:0','-framerate',FPS,'-i',work+'titles/%04d.png','-i',work+'sound.wav','-filter_complex',
  `[0:v]scale=in_range=pc:in_color_matrix=bt601:out_range=pc,format=gbrp[a];[1:v]format=gbrap[b];[a][b]overlay=format=gbrp,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709[v];[2:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,apad,atrim=0:${LENGTH}[s]`,
  '-map','[v]','-map','[s]','-t',LENGTH,'-c:v','libx264','-preset','slow','-profile:v','high','-crf','17','-maxrate','18M','-bufsize','24M','-g',2*FPS,'-c:a','aac','-b:a','256k','-movflags','+faststart',root+'local/trailer.mp4'],pictures);
await ffmpeg(['-ss',LENGTH-0.6,'-i',root+'local/trailer.mp4','-frames:v','1','-q:v','2','-update','1',root+'local/trailer.jpg']);
console.log(`local/trailer.mp4, ${LENGTH} s, and its cover local/trailer.jpg`);
