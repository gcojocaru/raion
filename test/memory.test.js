// What nobody needs any more goes out of memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { FIRST } from '../people.js';

const { imports } = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
registerHooks({ resolve:(name,context,next)=>next(imports[name] ? new URL('../'+imports[name],import.meta.url).href : name,context) });
// A page on which everything can be drawn and nothing shows.
const nothing = new Proxy(function() {},{ get:(_,key)=>key===Symbol.toPrimitive ? () => 0 : nothing,set:()=>true,apply:()=>nothing }); globalThis.document = { createElement:()=>nothing,createElementNS:()=>nothing }; globalThis.Path2D = nothing;
const { Scene } = await import('three'), { createFolk } = await import('../folk.js'), { createCharacter } = await import('../character/character-three.js'), { reference } = await import('../character/human-model.js'), { sewOutfit } = await import('../character/wardrobe.js');
setFlagsFromString('--expose-gc'); const collect = runInNewContext('gc');

test('whoever leaves the yard takes along what they hold',()=>{
  const folk = createFolk(new Scene(),[],{ has:()=>false },{ left:-50,right:50,far:-50,near:50 }), person = (id,act) => ({ id,name:id,x:0,z:0,turn:0,look:FIRST,act });
  for (const act of ['note','beat','smoke','drink','sit read']) {
    folk.show([person('stays'),person('goes',act)]); const { thing } = folk.all.get('goes').held, left = new Set();
    if (act==='note') {
      const writer = folk.all.get('goes'), pencil = thing.children.at(-1);
      for (let i=0;i<80;i++) {
        folk.live(writer,0.1);
        assert.ok(Math.abs(pencil.position.x)<0.105 && Math.abs(pencil.position.y)<0.075);
        assert.ok(Math.abs(pencil.position.z-0.003)<1e-5);
      }
      const eyes = who => who.character.root.getObjectByName('eyes').material.map;
      assert.notEqual(eyes(writer),eyes(folk.all.get('stays')));
    }
    thing.traverse(m=>{ for (const r of [m.geometry,...[m.material].flat(),...[m.material].flat().map(k=>k?.map)]) if (r) { left.add(r); r.addEventListener('dispose',()=>left.delete(r)); } }); assert.ok(left.size>1,act);
    folk.show([person('stays')]); assert.equal(left.size,0,`${act}: ${[...left].map(r=>r.type ?? 'texture')}`);
  }
});

test('those who wear the same share one outfit, and it is gone once nobody wears it',async()=>{
  const wear = { jacket:'blazer',top:'sailor',bottom:'camouflage' }, base = reference('male');
  const outfit = () => { const steps = sewOutfit('male',base,base.bones,wear); let step; do step = steps.next(); while (!step.done); return step.value; };
  // Only yes or no is compared, because an outfit is far too large to be printed.
  const rest = async () => { for (let i=0;i<3;i++) { await new Promise(done=>setTimeout(done)); collect(); } };
  let one = createCharacter({ ...FIRST,...wear }); const worn = new WeakRef(outfit()); await rest(); assert.ok(worn.deref()===outfit(),'worn');
  one.dispose(); one = null; await rest(); assert.ok(!worn.deref(),'taken off');
});
