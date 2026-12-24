import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { subdivide, triangles, coarseTriangles } from '../character/human-body.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const THREE = await import('three'), { thin,detail } = await import('../character/detail.js');

test('the coarse list of a refined surface has a quarter of the triangles, covers the same ground, and leaves a cut edge as it is',()=>{
  // A flat sheet of 6 by 6 quads.
  const position = [], quads = []; for (let y=0;y<7;y++) for (let x=0;x<7;x++) { position.push(x,y,0); if (x<6 && y<6) quads.push(7*y+x,7*y+x+1,7*y+x+8,7*y+x+7); }
  const sheet = subdivide({ position:Float32Array.from(position),quads:Uint32Array.from(quads),skinIndex:new Uint8Array(4*49),skinWeight:new Uint8Array(4*49) }), at = i => sheet.position.subarray(3*i,3*i+3);
  const area = list => { let sum = 0; for (let k=0;k<list.length;k+=3) { const [a,b,c] = [0,1,2].map(d=>at(list[k+d])), one = ((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2; assert.ok(one>0); sum += one; } return sum; };
  const fine = triangles(sheet.quads), far = coarseTriangles(sheet.quads); assert.equal(far.length*4,fine.length);
  // The corners of the sheet are rounded a little.
  assert.ok(Math.abs(area(far)/area(fine)-1)<0.01);
  const keep = (...q) => q.every(i=>at(i)[0]<=2.51), cut = triangles(sheet.quads,keep), cutFar = coarseTriangles(sheet.quads,keep); assert.ok(cutFar.length<cut.length); assert.ok(Math.abs(area(cutFar)/area(cut)-1)<0.01);
});
test('whoever is far away has fewer triangles without a hole, a coarse shadow at any distance, and does not change to and fro',()=>{
  const root = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(0.3,80,60)), eye = new THREE.Mesh(new THREE.SphereGeometry(0.012,8,6)); for (const o of [body,eye]) { o.castShadow = true; root.add(o); }
  const g = body.geometry, fine = g.index.count; [...thin(root)]; const [start,count] = g.userData.far, range = () => [g.drawRange.start,g.drawRange.count];
  assert.equal(start,fine); assert.ok(count<fine/2 && start+count===g.index.count); assert.deepEqual(range(),[0,fine]);
  // Every triangle looks outwards, so none is a hole.
  const [a,b,c] = [0,1,2].map(()=>new THREE.Vector3()); for (let k=start;k<start+count;k+=3) { [a,b,c].forEach((v,d)=>v.fromBufferAttribute(g.attributes.position,g.index.getX(k+d))); const middle = a.clone().add(b).add(c); assert.ok(b.sub(a).cross(c.sub(a)).dot(middle)>=-1e-9); }
  body.onBeforeShadow(); assert.deepEqual(range(),[start,count]); body.onAfterShadow(); assert.deepEqual(range(),[0,fine]);
  detail(root,1); assert.deepEqual(range(),[0,fine]); assert.ok(eye.castShadow);
  detail(root,2.1); assert.deepEqual(range(),[start,count]); assert.ok(!eye.castShadow);
  detail(root,1.9); assert.deepEqual(range(),[start,count]); detail(root,1.7); assert.deepEqual(range(),[0,fine]); assert.ok(eye.castShadow);
});
