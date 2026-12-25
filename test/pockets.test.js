import test from 'node:test';
import assert from 'node:assert/strict';
import places from '../world/places.js';
import { checkPlaces } from '../tools/places-file.mjs';
import { readdirSync } from 'node:fs';
import { withKiosks } from '../world/kiosk-goods.js';
import { pockets, purse, affords, lei, nameOf, pictureOf, DRAWN } from '../pockets.js';
import { offered } from '../talk.js';
import { fresh, rowsOf } from '../report.js';

const flags = [{ id:'work',lei:20 },{ id:'gum',gives:'Gumă',lei:-15 },{ id:'swap',takes:'gum',gives:'Abțibild' }], after = (...ids) => new Set(ids);

test('a thing stays in the pockets until it is handed on, whatever came first',()=>{
  assert.deepEqual([after(),after('gum'),after('gum','swap'),after('swap','gum')].map(set=>pockets(flags,set).map(f=>f.gives)),[[],['Gumă'],['Abțibild'],['Abțibild']]);
  const carried = (...ids) => pockets(places.flags,after(...ids)).length;
  assert.deepEqual([carried('key_wanted'),carried('key_found'),carried('key_found','key_back'),carried('seeds'),carried('radio'),carried('radio','radio_home'),carried('clothes'),carried('clothes','clothes_home')],[0,1,0,1,1,0,1,0]);
  assert.deepEqual(['Gumă','Cliuciu’ de 13. Șters. De dus.'].map(nameOf),[['Gumă'],['Cliuciu’ de 13','Șters. De dus.']]);
});

test('every thing one can carry has a picture of its own, and there is none of anything else',()=>{
  const all = withKiosks(places.flags).filter(f=>f.gives), used = new Set(['key','parcel',...all.map(pictureOf)]); for (const f of places.flags.filter(f=>f.gives)) assert.ok(DRAWN[f.id],f.id);
  assert.deepEqual(readdirSync(new URL('../textures/pockets/',import.meta.url)).filter(f=>f.endsWith('.webp')).sort(),[...used].map(n=>n+'.webp').sort());
});

test('money is what came in without what was spent, and nobody can spend more than that',()=>{
  assert.deepEqual([after(),after('work'),after('work','gum')].map(set=>purse(flags,set)),[0,20,5]);
  assert.deepEqual([affords(flags,after(),'gum'),affords(flags,after('work'),'gum'),affords(flags,after('work','gum'),'gum'),affords(flags,after(),'work')],[false,true,true,true]);
  const line = { replies:[{ says:'Dă una.',set:'gum' },{ says:'Pa.' }] }, says = set => offered(line,{ has:id=>set.has(id),over:()=>false,affords:id=>affords(flags,set,id) }).length;
  assert.deepEqual([says(after()),says(after('work'))],[1,2]);
  assert.deepEqual([0,1,5,20].map(lei),['0 lei','Un leu','5 lei','20 de lei']);
  assert.equal(rowsOf({ ...fresh(),lei:20 },15,false).at(-1)[1],'20 de lei');
});

test('whatever a flag gives, takes or pays really happens in a talk, and a broken one is not saved',()=>{
  const said = places.people.flatMap(p=>p.talk ?? []).flatMap(l=>l.replies.map(r=>r.set));
  for (const f of places.flags.filter(f=>(f.gives || f.takes || f.lei) && !f.id.endsWith('_home'))) assert.ok(said.includes(f.id),f.id);
  const save = more => () => checkPlaces({ people:[],props:[],flags:[{ id:'f',name:'F',...more },{ id:'g',name:'G' }] });
  for (const good of [{ gives:'Gumă' },{ takes:'g' },{ lei:-5 }]) assert.doesNotThrow(save(good));
  for (const bad of [{ gives:'' },{ gives:1 },{ takes:'x' },{ lei:1.5 },{ lei:'5' }]) assert.throws(save(bad),TypeError);
});
