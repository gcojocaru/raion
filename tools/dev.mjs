// Serves the project folder. `npm run dev`, then open http://localhost:5190/
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname,normalize,sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../',import.meta.url));
const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.md':'text/plain; charset=utf-8' };
createServer(async (req,res)=>{
  try {
    const path = normalize(root+decodeURIComponent(req.url.split('?')[0])), type = types[extname(path)];
    if (path!==root && (!path.startsWith(root) || path.slice(root.length).split(sep).some(p=>p.startsWith('.')) || !type)) return res.writeHead(404).end();
    const body = await readFile(path===root ? root+'index.html' : path);
    res.writeHead(200,{ 'Content-Type':type ?? types['.html'],'Cache-Control':'no-store' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(Number(process.env.PORT || 5190),'127.0.0.1',()=>console.log('Raion: http://localhost:'+(process.env.PORT || 5190)+'/'));
