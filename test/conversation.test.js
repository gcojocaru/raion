import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createConversation, createTurn, shoulder } from '../conversation.js';
import { SELLERS, CUSTOMERS, STREET, solids } from '../world/bazaar-plan.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
const { PerspectiveCamera, Vector3 } = await import('../'+imports.three);
const aspect = 16/9, supplier = { x:0,z:0 }, buyer = { x:0,z:1.4 };

test('the shots stay on the same side of the eye line in every direction',()=>{
  for (const ratio of [4/3,16/9,21/9]) for (const d of [1,1.4,2.2]) for (let i=0;i<16;i++) {
    const x = d*Math.sin(i*Math.PI/8), z = d*Math.cos(i*Math.PI/8), other = { x,z };
    const a = shoulder(supplier,other,[],ratio), b = shoulder(other,supplier,[],ratio,true);
    assert.ok(a && b);
    for (const { eye,fov } of [a,b]) {
      assert.ok(eye[0]*z-eye[2]*x>0);
      assert.ok(fov>=15 && fov<=38);
    }
  }
});

test('a wall behind the listener forces a single, a wall across the sight line cancels the shot',()=>{
  const wall = { x:0,z:1.75,w:4,d:0.2,tall:true };
  assert.equal(shoulder(supplier,buyer,[wall],aspect).shoulder,false);
  assert.equal(shoulder(supplier,buyer,[{ ...wall,z:0.6 }],aspect),null);
  assert.equal(shoulder(supplier,buyer,[{ x:0.15,z:0.6,r:0.35 }],aspect),null);
  assert.equal(shoulder(supplier,supplier,[],aspect),null);
});

test('the apple stall leaves room for both angles beside the other customer',()=>{
  const seller = SELLERS.find(p=>p.id==='bazaar-apples'), walker = { x:0.4,z:STREET.z-1.6 };
  const all = [...solids,...CUSTOMERS.map(({ x,z })=>({ x,z,r:0.26 }))];
  assert.ok(shoulder(seller,walker,all,aspect));
  assert.ok(shoulder(walker,seller,all,aspect,true));
});

test('wait for the voice, give a short answer time to register, and cancel on exit',()=>{
  const turn = createTurn(), sound = { on:true }, choice = { says:'Da.',sound:'yes' };
  turn.begin({},choice);
  assert.equal(turn.step(0.3,sound),false);
  sound.speaking = 'me';
  assert.equal(turn.step(0.05,sound),false);
  assert.ok(turn.answering);
  assert.ok(turn.step(0.2,sound));
  sound.speaking = 'them';
  assert.ok(turn.step(0.1,sound));
  assert.ok(!turn.answering);
  assert.equal(turn.step(0.6,sound),false);
  sound.speaking = 'me';
  assert.equal(turn.step(0.1,sound),false);
  turn.begin(null,choice);
  assert.equal(turn.step(1,sound),false);
});

function scene() {
  const actor = (x,z,y) => ({ root:{ visible:true },portrait:{ value:0 },anchors:{ head:{ getWorldPosition:out=>out.set(x,y,z) } } });
  const hero = actor(0,1.4,1.6), one = { person:{ id:'1',act:'stand' },at:supplier,character:actor(0,0,1.66) };
  const camera = new PerspectiveCamera(48,aspect,0.1,700), shots = createConversation(camera,hero);
  const options = { one,walker:buyer,line:{ tone:'calm' },solids:()=>[],ordinary:true };
  function frame(n) {
    for (let i=0;i<n;i++) {
      const eye = new Vector3(0,2,4), aim = new Vector3(0,1.4,0);
      hero.root.visible = true; camera.fov = 48;
      const answer = shots.turn.step(0.05,{ on:false });
      const focus = shots.frame(0.05,{ ...options,answer,eye,aim,focus:4 });
      camera.position.copy(eye); camera.lookAt(aim); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
      assert.ok(eye.toArray().every(Number.isFinite) && focus>0);
    }
  }
  const screen = c => c.anchors.head.getWorldPosition(new Vector3()).project(camera);
  return { hero,one,camera,shots,options,frame,screen };
}

test('the walk home keeps its own camera while tanti Liuba speaks',()=>{
  const { options,frame,camera,hero } = scene();
  options.one = false; // main.js disables the ordinary speaker shot during the walk.
  options.ordinary = false;
  frame(2);
  assert.deepEqual(camera.position.toArray(),[0,2,4]);
  assert.equal(camera.fov,48);
  assert.ok(hero.root.visible);
});

test('a muted choice cuts to the hero and back, keeping both faces above the subtitles',()=>{
  const { hero,one,options,shots,frame,screen } = scene();
  frame(30);
  assert.ok(hero.root.visible && screen(one.character).x>0 && screen(one.character).y>0);
  options.line = { tone:'worried' };
  shots.turn.begin(options.line,{ says:'De ce?' });
  frame(10);
  assert.equal(hero.portrait.value,1);
  assert.equal(one.character.portrait.value,0);
  assert.ok(hero.root.visible && screen(hero).x<0 && screen(hero).y>0);
  frame(50);
  assert.equal(hero.portrait.value,0);
  assert.equal(one.character.portrait.value,1);
  assert.ok(!hero.root.visible);
  options.one = null; frame(18);
  assert.equal(shots.cut,0);
  assert.equal(one.character.portrait.value,0);
  assert.ok(hero.root.visible);
});

test('reduced motion and scripted car conversations keep their steady portrait',()=>{
  for (const calm of [true,false]) {
    const { hero,one,camera,shots,options,frame } = scene();
    options.calm = calm;
    if (!calm) { one.person.act = 'sit car'; one.person.turn = Math.PI; options.ordinary = false; }
    options.line = { tone:'stern' };
    frame(30); const at = camera.position.clone();
    shots.turn.begin(options.line,{ says:'Bine.' }); frame(12);
    assert.ok(camera.position.distanceTo(at)<1e-6 && !hero.root.visible);
    assert.equal(camera.fov,28);
  }
});

test('a new choice cancels the previous reverse shot and a missing voice cannot hold the subtitle',()=>{
  const turn = createTurn(), sound = { on:true,speaking:'me' }, choice = { says:'Da.',sound:'yes' };
  turn.begin({},choice);
  turn.step(0.1,sound); assert.ok(turn.step(0.2,sound));
  turn.begin({},null);
  assert.ok(!turn.step(0.05,sound) && !turn.pending && !turn.answering);
  turn.begin({},choice); sound.speaking = null;
  assert.ok(!turn.step(2.6,sound) && !turn.pending);
});

test('a strong line moves closer and settles, then leaves the same way it came in',()=>{
  const { camera,options,frame,shots } = scene();
  options.line = { tone:'shocked' };
  frame(24); const first = camera.fov;
  frame(28); const settled = camera.fov;
  assert.ok(first>settled && settled>=25 && first<28);
  frame(80); assert.equal(camera.fov,settled);
  options.one = null; frame(1);
  assert.ok(camera.fov-settled<0.5);
  frame(16); assert.equal(shots.cut,0);
});
