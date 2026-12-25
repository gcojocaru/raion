import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
const THREE = await import('three'), { squares,share,scatter,away,PLAIN,SIDE } = await import('../world/squares.js'), { Stock } = await import('../world/stock.js'), { DOORWAY } = await import('../world/doors.js');

const camera = new THREE.PerspectiveCamera(90,1,0.1,500), from = (x,y,z) => { camera.position.set(x,y,z); camera.updateMatrixWorld(); return camera; };
const spots = Array.from({ length:9000 },(_,i)=>[(i*37.71)%84-44,(i*61.37)%72-23]), list = spots.map(([x,z])=>[new THREE.Matrix4().makeTranslation(x,0,z),new THREE.Color('#7d7551')]);

test('every piece is in one square, and close by all of them are drawn',()=>{
  const cut = squares(spots,p=>p); assert.equal(cut.flat().length,spots.length); assert.equal(new Set(cut.flat()).size,spots.length);
  for (const some of cut) for (const d of [0,1]) { const at = some.map(p=>p[d]); assert.ok(Math.max(...at)-Math.min(...at)<=SIDE); }
  const all = scatter(new THREE.Scene(),new THREE.PlaneGeometry(0.1,0.1),new THREE.MeshStandardMaterial(),list,{ name:'grass',full:10,axes:'xz',most:5 });
  for (const mesh of all.children) { const many = mesh.count, { center } = mesh.boundingSphere; mesh.onBeforeRender(null,null,from(center.x,2,center.z)); assert.equal(mesh.count,many); }
  assert.equal(all.children.reduce((n,mesh)=>n+mesh.count,0),list.length);
});
test('the further away a square is, the fewer pieces it has, and never none',()=>{
  for (let d=0,was=1;d<200;d+=0.5) { const left = share(d,10); assert.ok(left<=was && left>0); if (d<=10) assert.equal(left,1); was = left; }
  const all = scatter(new THREE.Scene(),new THREE.PlaneGeometry(0.1,0.1),new THREE.MeshStandardMaterial(),list,{ name:'grass',full:10,axes:'xz',most:5 }), mesh = all.children[0], many = mesh.count, { center } = mesh.boundingSphere, counts = [0,30,60,120].map(d=>{ mesh.onBeforeRender(null,null,from(center.x,2,center.z+d)); return mesh.count; });
  assert.ok(counts[0]===many && counts.every((n,i)=>n>0 && (!i || n<counts[i-1])),String(counts));
  // A camera that zooms in sees more of them again.
  camera.fov = 20; camera.updateProjectionMatrix(); mesh.onBeforeRender(null,null,camera); assert.ok(mesh.count>counts[3]); camera.fov = 90; camera.updateProjectionMatrix();
});
test('handles and hinges are plain from afar, of the same size, and whole at the door',()=>{
  const stock = new Stock({ metal:new THREE.MeshStandardMaterial() },DOORWAY), scene = new THREE.Scene(); for (const x of [0,60]) stock.add('pull','metal',[x,1,0],[1,1,1]); stock.build(scene);
  const [here,there] = scene.children, look = (mesh,hook,...given) => { mesh[hook](...given); return mesh.geometry.drawRange.count; }; assert.equal(scene.children.length,2);
  const near = look(here,'onBeforeRender',null,null,from(0,1,2)), far = look(there,'onBeforeRender',null,null,camera); assert.ok(near>1000 && far===36); assert.ok(away(there,camera)>PLAIN);
  // The shadow goes by the same distance, whoever was drawn last.
  assert.equal(look(here,'onBeforeShadow',null,here,camera),near); assert.equal(look(there,'onBeforeShadow',null,there,camera),36);
  for (const kind of ['pull','barrel','quilt']) {
    const g = DOORWAY[kind](), [start,count] = g.userData.plain, size = (a,b) => { const box = new THREE.Box3(), v = new THREE.Vector3(); for (let i=a;i<a+b;i++) box.expandByPoint(v.fromBufferAttribute(g.attributes.position,i)); return box.getSize(v).toArray().sort((a,b)=>b-a); };
    assert.deepEqual([g.drawRange.start,g.drawRange.count],[0,start]); const whole = size(0,start), plain = size(start,count); assert.ok(Math.abs(plain[0]/whole[0]-1)<0.1,`${kind}: ${plain} for ${whole}`);
  }
});
