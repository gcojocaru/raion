// The line of numbers along the top of the page (P). Everything in it is an average of half a second, except for the longest frame and what is in memory.
// `info` is `renderer.info`, which the page resets before each picture.
export function createMeter(info) {
  let since = 0, frames = 0, work = 0, longest = 0, calls = 0, triangles = 0;
  // After each frame: `real` is the time since the one before it, `spent` what the code took for it, both in milliseconds. Answers with a new line twice a second.
  return function count(now,{ real,spent,ratio }) {
    frames++; work += spent; longest = Math.max(longest,real); calls += info.render.calls; triangles += info.render.triangles;
    if (now-since<=500) return;
    // The pixel ratio stands beside the rate, because the page lowers it to keep the rate up. Only Chrome tells how much memory the code holds.
    const held = performance.memory?.usedJSHeapSize, line = [`${Math.round(frames*1000/(now-since))} fps`,`${ratio}x pixeli`,`cod ${(work/frames).toFixed(1)} ms`,`cel mai lung cadru ${Math.round(longest)} ms`,
      `${Math.round(calls/frames)} desenări`,`${(triangles/frames/1e6).toFixed(2)} mil. triunghiuri`,`${info.memory.geometries} geometrii`,`${info.memory.textures} texturi`,`${info.programs.length} shadere`,...(held ? [`${Math.round(held/2**20)} MB`] : [])].join(' · ');
    since = now; frames = work = longest = calls = triangles = 0; return line;
  };
}
