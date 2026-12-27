// Places and rooms go out of memory once the hero has left them (let-go.js, rooms.js, ride.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { FIRST } from '../people.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
// A page on which everything can be drawn and nothing shows, and on which every picture is there at once.
const nothing = new Proxy(function() {},{ get:(_,key)=>key===Symbol.toPrimitive ? () => 0 : nothing,set:()=>true,apply:()=>nothing }), picture = () => ({ width:1,height:1,addEventListener(type,done) { if (type==='load') setTimeout(()=>done.call(this)); },removeEventListener() {} });
globalThis.document = { hidden:false,addEventListener() {},getElementById:()=>nothing,createElement:()=>nothing,createElementNS:(_,name)=>name==='img' ? picture() : nothing }; globalThis.Path2D = nothing;
const THREE = await import('three'), { letGo, compiled } = await import('../let-go.js'), { createRoom } = await import('../rooms.js'), { createRide } = await import('../ride.js'), { createFolk } = await import('../folk.js'), { START } = await import('../world/district.js');
setFlagsFromString('--expose-gc'); const collect = runInNewContext('gc'), rest = async () => { for (let i=0;i<4;i++) { await new Promise(done=>setTimeout(done)); collect(); } };

// What a material was compiled with is known to the renderer alone.
const renderer = () => { const shaders = new Map(); return { shaders,properties:{ get:m=>({ uniforms:shaders.get(m) }) } }; };
const watch = (...all) => { const gone = new Set(); all.forEach(one=>one.addEventListener('dispose',()=>gone.add(one))); return gone; };

test('what is left goes with all its pictures, and what is still to be seen is spared',()=>{
  const { shaders,properties } = renderer(), scene = new THREE.Scene(), root = new THREE.Group(), [shared,own,photo,mark,target] = Array.from({ length:5 },()=>new THREE.Texture()); target.isRenderTargetTexture = true;
  const here = new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial({ map:shared })), wall = new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial({ map:shared })), depth = new THREE.MeshDepthMaterial(), door = new THREE.Mesh(here.geometry,[new THREE.MeshBasicMaterial({ map:own }),here.material]), many = new THREE.InstancedMesh(new THREE.BoxGeometry(),wall.material,3), sign = new THREE.Mesh(wall.geometry,new THREE.ShaderMaterial({ uniforms:{ drawn:{ value:mark },kept:{ value:target },much:{ value:1 } } }));
  wall.customDepthMaterial = depth; shaders.set(wall.material,{ photo:{ value:photo } }); scene.add(here); root.add(wall,door,many,sign);
  const all = [here.geometry,here.material,shared,wall.geometry,wall.material,photo,depth,door.material[0],own,many,many.geometry,sign.material,mark,target], names = gone => all.map((one,i)=>gone.has(one) ? i : -1).filter(i=>i>=0);
  let gone = watch(...all); letGo({ properties },[root],scene,true); assert.deepEqual(names(gone),[3,5,8,9,10,12],'the materials stay');
  gone = watch(...all); letGo({ properties },[root],scene); assert.deepEqual(names(gone),[3,4,5,6,7,8,9,10,11,12]);
});

test('whoever waits until all is compiled does not wait for what was let go of meanwhile',async()=>{
  const [quick,slow,gone] = [0,30,Infinity].map(long=>({ from:performance.now(),long })), known = new Map([quick,slow,gone].map(m=>[m,{ currentProgram:{ isReady:()=>performance.now()-m.from>=m.long } }])); let done = false;
  for (const parallel of [true,false]) { done = false; const all = compiled({ compile:()=>new Set(known.keys()),extensions:{ has:()=>parallel },properties:{ get:m=>known.get(m) ?? {} } }).then(()=>{ done = true; }); await new Promise(go=>setTimeout(go,60)); assert.equal(done,!known.has(gone)); known.delete(gone); await all; assert.ok(done); }
});

test('a room is there while the hero is, and goes once they are out of it',async()=>{
  const scene = new THREE.Scene(), look = { prepare:async()=>{} }; let built = 0, fails = false, now;
  const room = createRoom({ renderer:renderer(),scene,look },async()=>{ built++; if (fails) throw new Error('no net'); return { root:new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial()) }; },next=>{ now = next; }), soon = () => new Promise(done=>setTimeout(done,5));
  room.step(false,true); await soon(); assert.equal(built,0,'nobody has come yet');
  for (let i=0;i<3;i++) room.step(true,false); await soon(); assert.equal(built,1); assert.ok(now && now.root.parent); const first = new WeakRef(now.root), gone = watch(now.root.geometry,now.root.material);
  // Far from the door, and still inside: the bedroom is further from the stairs than the way out of the yard.
  room.step(true,true); room.step(false,false); assert.ok(now,'on the doorstep it stays');
  room.step(false,true); assert.equal(now,null); assert.equal(gone.size,2); gone.clear(); await rest(); assert.ok(!first.deref(),'nobody holds it');
  await room.ready(); assert.equal(built,2); assert.ok(now,'built anew'); room.step(false,true);
  fails = true; for (let i=0;i<3;i++) { room.step(true,false); await soon(); } assert.equal(built,3,'tried only once'); fails = false; room.step(false,true); room.step(true,false); await soon(); assert.ok(now,'and again the next time');
});

test('whoever rides away leaves nobody and nothing behind, and finds the yard as it was',async()=>{
  const scene = new THREE.Scene(), sun = new THREE.DirectionalLight(), sky = new THREE.Group(), yard = new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial({ map:new THREE.Texture() })), silent = { has:()=>false,heard:()=>false,over:()=>false,affords:()=>false }; scene.add(sun,sky,yard);
  const line = Object.assign(()=>{},{ inside() {} }), district = { line,doors:[],lamps:[[0,0,0,0]],solids:[] }, bounds = { left:-50,right:50,far:-50,near:50 }, folk = createFolk(scene,[],silent,bounds), person = id => ({ id,name:id,x:0,z:0,turn:0,look:FIRST }), cast = ['Ira','Lena'].map(person);
  let calls = 0, film = null; const made = []; folk.show(cast); for (const one of folk.all.values()) one.character.root.visible = false;
  const game = { renderer:renderer(),scene,walker:{ x:START[0],z:START[1],height:0 },district,sound:{ on:false,hinge() {},moved() {} },look:{ async prepare(root) { made.push(root.name); } },calm:{ matches:true },story:silent,store:new Map(),folk,hero:null,stats:{ found:{} },ready:true,mode:'walk',held:new Set(),
    face() {},shine() {},pause:()=>new Promise(done=>setTimeout(done)),gather() { calls++; },async through(says,move,long,view,work) { await Promise.all([film?.promise,work()]); await move(); } };
  const ride = createRide(game,new Set([sky])), shown = () => scene.children.map(o=>o.name || (o===yard ? 'yard' : o.isLight ? 'light' : o===sky ? 'sky' : '?'));
  const gone = watch(yard.geometry,yard.material,yard.material.map);
  // One of the bazaar has come by the time one gets there, and so one of the yard has gone.
  film = Promise.withResolvers(); let trip = ride.go('bazaar'); while (made.length<2) await new Promise(done=>setTimeout(done,5)); assert.equal(folk.all.size,1,'one comes, one goes'); assert.equal(ride.peopled,false); film.resolve(); await trip;
  assert.equal(ride.here,'bazaar'); assert.deepEqual(shown(),['light','sky','bazaar']); assert.equal(folk.all.size,0); assert.deepEqual([yard.geometry,yard.material,yard.material.map].map(one=>gone.has(one)),[true,false,true]);
  const root = new WeakRef(ride.place.root); game.mode = 'start'; ride.home(); game.mode = 'walk'; assert.equal(ride.here,'yard'); assert.deepEqual(shown(),['light','sky','yard']); assert.equal(calls,1,'and everybody comes back');
  // Whoever was just being made there is finished and goes as well, and nobody else is made.
  made.length = 0; for (let i=0;i<60 && root.deref() && made.length<2;i++) { await new Promise(done=>setTimeout(done,300)); collect(); } assert.ok(made.length<2,'nobody else is made there'); assert.ok(!root.deref(),'nobody holds the bazaar');
  // Called off half way, before the other quarter is built.
  film = Promise.withResolvers(); trip = ride.go('quarter'); await new Promise(done=>setTimeout(done)); assert.equal(ride.peopled,false); ride.home(); assert.equal(calls,2); film.resolve(); await trip; assert.equal(ride.here,'yard'); assert.deepEqual(shown(),['light','sky','yard']); assert.ok(ride.peopled);
});
