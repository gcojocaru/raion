import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { subdivide, triangles, coarseTriangles } from '../character/human-body.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const THREE = await import('three'), { thin,detail,uncovered } = await import('../character/detail.js');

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
  const root = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(0.3,200,150)), eye = new THREE.Mesh(new THREE.SphereGeometry(0.012,8,6)); for (const o of [body,eye]) { o.castShadow = true; root.add(o); }
  const g = body.geometry, fine = g.index.count; [...thin(root)]; const [,[start,count],[begin,rest]] = g.userData.far, range = () => [g.drawRange.start,g.drawRange.count];
  assert.equal(start,fine); assert.ok(count<fine/2 && start+count===begin && rest<count && begin+rest===g.index.count); assert.deepEqual(range(),[0,fine]);
  // Every triangle looks outwards, so none is a hole.
  const [a,b,c] = [0,1,2].map(()=>new THREE.Vector3()); for (let k=start;k<begin+rest;k+=3) { [a,b,c].forEach((v,d)=>v.fromBufferAttribute(g.attributes.position,g.index.getX(k+d))); const middle = a.clone().add(b).add(c); assert.ok(b.sub(a).cross(c.sub(a)).dot(middle)>=-1e-9); }
  body.onBeforeShadow(); assert.deepEqual(range(),[start,count]); body.onAfterShadow(); assert.deepEqual(range(),[0,fine]);
  detail(root,1); assert.deepEqual(range(),[0,fine]); assert.ok(eye.castShadow);
  detail(root,2.1); assert.deepEqual(range(),[start,count]); assert.ok(!eye.castShadow);
  body.onBeforeShadow(); assert.deepEqual(range(),[begin,rest]); body.onAfterShadow(); assert.deepEqual(range(),[start,count]);
  detail(root,1.9); assert.deepEqual(range(),[start,count]); detail(root,1.7); assert.deepEqual(range(),[0,fine]); assert.ok(eye.castShadow);
  // Across the yard the third list is enough, for the shadow too.
  detail(root,9.1); assert.deepEqual(range(),[begin,rest]); body.onBeforeShadow(); assert.deepEqual(range(),[begin,rest]); body.onAfterShadow(); assert.deepEqual(range(),[begin,rest]);
  detail(root,8.5); assert.deepEqual(range(),[begin,rest]); detail(root,7.5); assert.deepEqual(range(),[start,count]); detail(root,30); detail(root,1); assert.deepEqual(range(),[0,fine]);
});
test('from across the yard an eye is still there, and what is no surface keeps the list it brings',()=>{
  const root = new THREE.Group(), eye = new THREE.Mesh(new THREE.SphereGeometry(0.012,40,28)), beard = new THREE.Mesh(new THREE.PlaneGeometry(0.1,0.1,20,20)); root.add(eye,beard); beard.geometry.userData.farther = [0,1,2];
  const fine = eye.geometry.index.count; [...thin(root)]; detail(root,3); assert.equal(eye.geometry.drawRange.count,fine); detail(root,10);
  assert.ok(eye.geometry.drawRange.count>=60 && eye.geometry.drawRange.count<fine/4,`${eye.geometry.drawRange.count} of ${fine}`); assert.equal(beard.geometry.drawRange.count,3);
});

test('small details return for a close-up and a small mesh can bring its own middle distance triangles',()=>{
  const root = new THREE.Group(), eye = new THREE.Mesh(new THREE.SphereGeometry(0.014,40,28)), lashes = new THREE.Mesh(new THREE.PlaneGeometry());
  eye.castShadow = lashes.castShadow = true;
  const g = eye.geometry, fine = g.index.count;
  g.userData.coarse = g.index.array.slice(0,1200);
  lashes.geometry.userData.closeOnly = true;
  root.add(eye,lashes); [...thin(root)];
  for (const distance of [3,12,4,1]) {
    detail(root,distance);
    assert.equal(lashes.visible,distance===1);
    assert.equal(eye.visible,true);
    if (distance===1) assert.deepEqual(g.drawRange,{ start:0,count:fine });
    else if (distance<9) assert.equal(g.drawRange.count,1200);
    else assert.ok(g.drawRange.count<=1200);
  }
});

test('crowd hair keeps the sculpted surface from hairline to crown and restores every strand up close',async()=>{
  const { hairGeometry } = await import('../character/runner-hair.js'), { joinNormals,section } = await import('../character/runner-head.js');
  for (const style of ['buzz','curls','long','side part']) {
    const g = hairGeometry(style,false,216,40,{ r:1,g:1,b:1 },section,joinNormals), hair = new THREE.Mesh(g), root = new THREE.Group();
    hair.castShadow = true; root.add(hair);
    const fine = g.index.array;
    [...thin(root)];
    for (const distance of [3,12]) {
      detail(root,distance);
      const { start,count } = g.drawRange, list = g.index.array.subarray(start,start+count);
      assert.ok(count/3 <= (distance===3 ? 3600 : 1100),style);
      assert.ok(list.every(i=>i<217*41));
      // Both sides of the UV seam, from the first row to the last.
      for (const corner of [0,40,216*41,217*41-1]) assert.ok(list.includes(corner),style);
      let area = 0;
      for (let k=0;k<count;k+=3) {
        const a = list[k], b = list[k+1], c = list[k+2], x = i => Math.floor(i/41), y = i => i%41;
        const twice = (y(b)-y(a))*(x(c)-x(a))-(y(c)-y(a))*(x(b)-x(a));
        assert.ok(twice>0); area += twice;
      }
      assert.equal(area,216*40*2);
    }
    detail(root,1);
    assert.deepEqual(g.index.array.subarray(0,g.drawRange.count),fine);
  }
});

test('each pair of socks gets its own valid ranges even when cloned from the same pattern',async()=>{
  const { sockShape } = await import('../character/runner-sock.js');
  const pattern = sockShape(()=>0.045), fine = pattern.index.count;
  for (let i=0;i<2;i++) {
    const root = new THREE.Group(), g = pattern.clone(), sock = new THREE.Mesh(g);
    sock.castShadow = true; root.add(sock); [...thin(root)];
    for (const distance of [3,12,1]) {
      detail(root,distance);
      const { start,count } = g.drawRange;
      assert.ok(start+count<=g.index.count && count>0);
      if (distance===1) assert.equal(count,fine);
      else {
        assert.ok(count/3<=(distance===3 ? 800 : 300));
        const list = g.index.array.subarray(start,start+count);
        assert.ok(list.includes(0) && list.includes(g.attributes.position.count-1));
        assert.ok(list.every(k=>k<g.attributes.position.count));
      }
    }
    assert.equal(pattern.userData.far,undefined);
  }
});

test('from across the yard a shirt is not drawn under the jacket, but it is where the jacket ends',()=>{
  // Two sheets, 4 mm apart and facing up. The one above covers the left half.
  const sheet = (w,x,y) => { const g = new THREE.PlaneGeometry(w,0.6,Math.round(w/0.03),20).rotateX(-Math.PI/2).translate(x,y,0); return { o:new THREE.Mesh(g),g,farther:[...g.index.array] }; };
  const shirt = sheet(0.6,0,0), jacket = sheet(0.3,-0.15,0.004), left = uncovered(shirt,[jacket]), xs = left.map(i=>shirt.g.attributes.position.getX(i)), inner = i => Math.abs(shirt.g.attributes.position.getZ(i))<0.2;
  assert.equal(left.length%3,0); for (let k=0;k<left.length;k+=3) assert.ok(Math.max(...xs.slice(k,k+3))>-0.04 || !left.slice(k,k+3).every(inner));
  // Whatever can be seen beside it is whole.
  const beside = list => { let n = 0; for (let k=0;k<list.length;k+=3) if (list.slice(k,k+3).some(i=>shirt.g.attributes.position.getX(i)>0.001)) n++; return n; }; assert.equal(beside(left),beside(shirt.farther));
  assert.deepEqual(uncovered(jacket,[shirt]),jacket.farther);
  // Two that only meet over it hide it neither, or there would be a hole at the throat.
  const strip = x => sheet(0.03,x,0.004), narrow = uncovered(shirt,[strip(-0.03),strip(0.03)]); assert.equal(narrow.length,shirt.farther.length);
});
