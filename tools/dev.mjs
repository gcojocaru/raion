// Serves the project folder, and saves what the editor sends: the yard to world/places.js, sounds to sounds/talk. It also
// asks ElevenLabs for voices, so that the key stays here and never reaches the page. `npm run dev`, then open http://localhost:5190/
import { createServer } from 'node:http';
import { mkdir,readdir,readFile,writeFile,rename } from 'node:fs/promises';
import { extname,normalize,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkPlaces,isSound,printPlaces,soundName } from './places-file.mjs';
import { speak } from './voice.mjs';

const root = fileURLToPath(new URL('../',import.meta.url)), port = Number(process.env.PORT || 5190), places = root+'world/places.js', talk = root+'sounds/talk/';
const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg','.m4a':'audio/mp4','.ogg':'audio/ogg','.wav':'audio/wav','.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8' };
// Only the game's own page may save: any other site open in the browser can reach this port too.
const ours = ['localhost','127.0.0.1'].map(name=>`http://${name}:${port}`);

async function save(req,res) {
  if (!ours.includes(req.headers.origin)) return res.writeHead(403).end('Not from this page');
  try {
    const url = new URL(req.url,ours[0]); if (url.pathname==='/sounds/talk') return res.end(await keep(req,soundName(url.searchParams.get('name') ?? '')));
    let json = ''; for await (const part of req.setEncoding('utf8')) if ((json += part).length>8e6) throw new TypeError('too big');
    if (url.pathname==='/voice') { const said = await speak(JSON.parse(json),process.env.ELEVENLABS_API_KEY); return res.writeHead(200,{ 'Content-Type':types['.mp3'] }).end(said); }
    // Written aside first, so that a crash never leaves half a file.
    await writeFile(places+'.tmp',printPlaces(checkPlaces(JSON.parse(json)))); await rename(places+'.tmp',places);
    res.writeHead(204).end();
  } catch (error) { res.writeHead(error instanceof TypeError || error instanceof SyntaxError ? 400 : 500).end(error.message); }
}
// Keeps a sound and answers with its name. One that is there already is never written over: the same is used again, another gets a number.
async function keep(req,name) {
  const parts = []; let size = 0; for await (const part of req) { parts.push(part); if ((size += part.length)>2e7) throw new TypeError('the sound is over 20 MB'); }
  const sound = Buffer.concat(parts); if (!size) throw new TypeError('the sound is empty'); await mkdir(talk,{ recursive:true });
  for (let n=1;;n++) {
    const as = n>1 ? name.replace('.',`-${n}.`) : name;
    try { await writeFile(talk+as,sound,{ flag:'wx' }); return as; } catch (error) { if (error.code!=='EEXIST') throw error; if (sound.equals(await readFile(talk+as))) return as; }
  }
}
const server = createServer(async (req,res)=>{
  if (req.method==='PUT' && /^\/(places$|sounds\/talk\?)/.test(req.url)) return save(req,res);
  if (req.method==='POST' && req.url==='/voice') return save(req,res);
  if (req.url==='/sounds/talk') return res.writeHead(200,{ 'Content-Type':types['.json'],'Cache-Control':'no-store' }).end(JSON.stringify((await readdir(talk).catch(()=>[])).filter(isSound)));
  try {
    const path = normalize(root+decodeURIComponent(req.url.split('?')[0])), type = types[extname(path)];
    if (path!==root && (!path.startsWith(root) || path.slice(root.length).split(sep).some(p=>p.startsWith('.')) || !type)) return res.writeHead(404).end();
    const body = await readFile(path===root ? root+'index.html' : path);
    res.writeHead(200,{ 'Content-Type':type ?? types['.html'],'Cache-Control':'no-store' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(port,'127.0.0.1',()=>console.log('Raion: http://localhost:'+server.address().port+'/'));
