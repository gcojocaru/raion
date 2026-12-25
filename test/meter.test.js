import test from 'node:test';
import assert from 'node:assert/strict';
import { createMeter } from '../meter.js';

test('the meter averages half a second, shadows or not, and then begins anew',()=>{
  const info = { render:{},memory:{ geometries:5,textures:6 },programs:[1,2,3] }, count = createMeter(info), lines = [];
  // The shadows come on every second frame, and one frame in the first half second is late.
  for (let n=1,now=0;n<=62;n++) { const real = n===9 ? 50 : 20; now += real; info.render = n%2 ? { calls:100,triangles:1e6 } : { calls:300,triangles:3e6 }; const line = count(now,{ real,spent:n%2 ? 4 : 6,ratio:1.5 }); if (line) lines.push(line); }
  assert.equal(lines.length,2); assert.match(lines[0],/^47 fps · 1\.5x pixeli · cod 5\.0 ms · cel mai lung cadru 50 ms · 200 desenări · 2\.00 mil\. triunghiuri · 5 geometrii · 6 texturi · 3 shadere/);
  assert.match(lines[1],/^50 fps .* cel mai lung cadru 20 ms/);
});
