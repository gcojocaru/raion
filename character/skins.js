// The photos of skin on the heads, and the brows, which lie on the same map: see textures/README.md.
import * as THREE from 'three';

// The colour of the cheeks in each, so that the photo gives only what is lighter, darker, redder or paler than that.
const CHEEKS = {
  'female-young':[0.776,0.515,0.371], 'female-ruddy':[0.815,0.485,0.352],
  'female-grown':[0.730,0.445,0.309], 'female-old':[0.708,0.440,0.314],
  'male-young':[0.823,0.456,0.292], 'male-ruddy':[0.665,0.392,0.262],
  'male-grown':[0.708,0.402,0.258], 'male-old':[0.823,0.451,0.266]
};
const loader = new THREE.TextureLoader(), photos = new Map(), waiting = [];
function photo(name,colour = true) {
  if (!photos.has(name) && typeof Image==='undefined') photos.set(name,{ ready:{ value:0 },map:{ value:null },cheeks:{ value:new THREE.Vector3(1,1,1) } }); // a test, which draws nothing
  if (!photos.has(name)) {
    const entry = { ready:{ value:0 },cheeks:{ value:new THREE.Vector3(...CHEEKS[name] ?? [1,1,1]) } };
    waiting.push(new Promise(done=>{ entry.map = { value:loader.load(new URL(`../textures/skin/${name}.webp`,import.meta.url).href,()=>{ entry.ready.value = 1; done(); },undefined,done) }; }));
    entry.map.value.anisotropy = 8; if (colour) entry.map.value.colorSpace = THREE.SRGBColorSpace;
    photos.set(name,entry);
  }
  return photos.get(name);
}
export const skinsReady = () => Promise.all(waiting);
export const brows = () => photo('brows',false);
// The years that the photos were taken at, on the slider.
const YEARS = [[0,'young'],[45,'grown'],[88,'old']];
// Two photos and how much of the second one shows.
export function skinAt(sex,age,ruddy) {
  const k = age>YEARS[1][0] ? 1 : 0, [[a,one],[b,two]] = [YEARS[k],YEARS[k+1]];
  return { from:photo(`${sex}-${one==='young' && ruddy ? 'ruddy' : one}`),to:photo(`${sex}-${two}`),part:Math.min(1,Math.max(0,(age-a)/(b-a))) };
}
