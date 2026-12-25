// three.js keeps whatever it has drawn on the graphics card until it is told otherwise. This tells it, for a place (ride.js) or a room (rooms.js) the hero has left.
// Nothing breaks by it: what is drawn once more goes there again by itself.

// All that lies there for these parts of a scene. The photos of a surface (world/stock.js) are known only to its shader, so `shaders` answers with the uniforms of a material. What something draws into, such as a shadow, is nobody's here.
export function belongings(roots,shaders = () => null) {
  const all = new Set(), pictures = values => { for (const v of values) if (v?.isTexture && !v.isRenderTargetTexture && !v.renderTarget) all.add(v); };
  for (const root of roots) root.traverse(o=>{
    for (const one of [o.geometry,o.skeleton,o.isInstancedMesh && o]) if (one) all.add(one);
    for (const m of [o.material,o.customDepthMaterial].flat()) if (m && !all.has(m)) { all.add(m); pictures(Object.values(m)); pictures(Object.values({ ...m.uniforms,...shaders(m) }).map(u=>u?.value)); }
  });
  return all;
}
// What the `scene` still shows is spared. Whatever comes back soon may keep its `compiled` materials, which are small and take long to make.
export function letGo(renderer,roots,scene,compiled = false) {
  const shaders = m => renderer.properties.get(m).uniforms, stays = belongings([scene],shaders);
  for (const one of belongings(roots,shaders)) if (!stays.has(one) && !(compiled && one.isMaterial)) one.dispose();
}
// What `compileAsync` of three.js does, which fails and never ends when a material is let go of while it waits.
export async function compiled(renderer,...what) {
  const waits = renderer.compile(...what), pause = () => new Promise(done=>setTimeout(done,10)); if (!renderer.extensions.has('KHR_parallel_shader_compile')) await pause();
  for (;;) { for (const m of waits) { const program = renderer.properties.get(m).currentProgram; if (!program || program.isReady()) waits.delete(m); } if (!waits.size) return; await pause(); }
}
