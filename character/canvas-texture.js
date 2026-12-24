import * as THREE from 'three';

export function makeTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// The same picture for everybody who wears it: `key` names all that the drawing depends on. Held weakly, so that a colour
// tried once in the editor goes away. One person's dispose() only makes the others send the picture to the graphics card again.
const shared = new Map();
export function sharedTex(key, w, h, draw, srgb = true) {
  key += ' ' + w + 'x' + h + srgb; let t = shared.get(key)?.deref();
  if (!t) shared.set(key, new WeakRef(t = makeTex(w, h, draw, srgb)));
  return t;
}
// a soft round contact shadow: black at opacity a out to `inner` of the radius, fading to nothing at the edge
export const blobTex = (inner, a) => sharedTex('blob ' + inner + ' ' + a, 128, 128, x => { const g = x.createRadialGradient(64, 64, 64 * inner, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
