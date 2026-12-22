// Serves the project folder, and saves what the editor sends to world/places.js. `npm run dev`, then open http://localhost:5190/
import { createServer } from 'node:http';
import { readFile,writeFile,rename } from 'node:fs/promises';
import { extname,normalize,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkPlaces,printPlaces } from './places-file.mjs';

const root = fileURLToPath(new URL('../',import.meta.url)), port = Number(process.env.PORT || 5190), places = root+'world/places.js';
const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.md':'text/plain; charset=utf-8' };
// Only the game's own page may save: any other site open in the browser can reach this port too.
const ours = ['localhost','127.0.0.1'].map(name=>`http://${name}:${port}`);

async function save(req,res) {
  if (!ours.includes(req.headers.origin)) return res.writeHead(403).end('Not from this page');
  try {
    let json = ''; for await (const part of req.setEncoding('utf8')) if ((json += part).length>8e6) throw new TypeError('too big');
    // Written aside first, so that a crash never leaves half a file.
    await writeFile(places+'.tmp',printPlaces(checkPlaces(JSON.parse(json)))); await rename(places+'.tmp',places);
    res.writeHead(204).end();
  } catch (error) { res.writeHead(error instanceof TypeError || error instanceof SyntaxError ? 400 : 500).end(error.message); }
}
createServer(async (req,res)=>{
  if (req.method==='PUT' && req.url==='/places') return save(req,res);
  try {
    const path = normalize(root+decodeURIComponent(req.url.split('?')[0])), type = types[extname(path)];
    if (path!==root && (!path.startsWith(root) || path.slice(root.length).split(sep).some(p=>p.startsWith('.')) || !type)) return res.writeHead(404).end();
    const body = await readFile(path===root ? root+'index.html' : path);
    res.writeHead(200,{ 'Content-Type':type ?? types['.html'],'Cache-Control':'no-store' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(port,'127.0.0.1',()=>console.log('Raion: http://localhost:'+port+'/'));
