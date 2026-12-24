// GitHub Pages lets a browser keep every file for ten minutes, so right after a release some would be old and some new, and the game would not start.
// This asks each time whether the page, its code and its data have changed. Textures and sounds are left to the browser.
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{
  const { url,mode,method } = e.request, { origin,pathname } = new URL(url); if (method!=='GET' || origin!==location.origin) return;
  // A request for a page cannot be copied with other options, so its address is asked for.
  if (mode==='navigate') e.respondWith(fetch(url,{ cache:'no-cache' })); else if (/\.(js|json)$/.test(pathname)) e.respondWith(fetch(e.request,{ cache:'no-cache' }));
});
