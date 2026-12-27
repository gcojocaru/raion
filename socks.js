// What he has on his feet inside his shoes. At home the shoes stay at the door, as everywhere here, and he walks around in his socks: the old pair has a hole at the big toe, and whoever has bought better ones at the bazaar (world/socks.js) has those on.
import * as THREE from 'three';
import { Stock, surface } from './world/stock.js';
import { FOOT_SHAPES, drawFoot, legPicture, sockMaterials } from './world/socks.js';
import { SOCKS, bought } from './world/stall-goods.js';
import { HOME } from './world/stair-plan.js';
import { SHOES_AT, place } from './world/flat-plan.js';
import { ANKLE } from './character/runner-stride.js';
import { sockKnit } from './character/runner-sock.js';

const SAVED = 'raion-socks-v1', OLD = 'old';
export function createSocks(game) {
  const { scene,hero,story,store,sound } = game, feet = { left:new THREE.Group(),right:new THREE.Group() }, pair = new THREE.Group(), legs = new Map(), sides = Object.keys(feet), anchor = side => hero.anchors[side+'Foot'];
  let worn = store.get(SAVED) ?? OLD, had = null, shown = '', paints = null, shoes = [], shins = [], joint = null, bare = false;
  for (const side of sides) { anchor(side).add(feet[side]); feet[side].name = 'sock foot'; feet[side].visible = false; } pair.name = 'shoes at the door'; pair.visible = false; scene.add(pair);
  const owned = () => SOCKS.filter(s=>story.has(bought(s))), look = () => owned().some(s=>s.look===worn) ? worn : OLD, empty = g => { g.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); g.clear(); };
  const legOf = kind => { if (!legs.has(kind)) { if (kind===OLD) legs.set(kind,sockKnit('#8d8a84','#3d3b40')); else { const map = new THREE.CanvasTexture(legPicture(kind)); map.wrapS = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; legs.set(kind,new THREE.MeshStandardMaterial({ map,roughness:0.95,vertexColors:true })); } } return legs.get(kind); };
  function wear(ware) { worn = ware.look; store.set(SAVED,worn); sound.rustle(); game.cheer(`${ware.name} – îs pe tine.`); }
  // His body is made anew whenever something about him changes, and with it his shoes. The same ones stand at the door.
  function meet() {
    joint = anchor('left').parent; shoes = sides.flatMap(side=>anchor(side).parent.children.filter(o=>o.isMesh)); shins = []; hero.root.traverse(o=>{ if (o.isMesh && o.name==='sock') { o.userData.own ??= o.material; shins.push(o); } });
    pair.clear(); const [x,z] = place(SHOES_AT.a,SHOES_AT.b); pair.position.set(x,HOME.height+ANKLE,z); pair.rotation.y = SHOES_AT.turn; sides.forEach((side,i)=>{ const g = new THREE.Group(); g.position.set(i ? 0.072 : -0.066,0,i ? 0.02 : -0.012); g.rotation.y = i ? -0.16 : 0.05; for (const o of anchor(side).parent.children) if (o.isMesh) { const twin = new THREE.Mesh(o.geometry,o.material); twin.position.copy(o.position); twin.quaternion.copy(o.quaternion); twin.scale.copy(o.scale); twin.castShadow = twin.receiveShadow = true; g.add(twin); } pair.add(g); });
  }
  function dress() {
    const { bottom,footwear } = hero.value, tights = /skirt/.test(bottom), kind = tights ? 'charcoal' : look(), key = [bare,kind,joint.uuid,joint.id].join(); if (key===shown) return; shown = key;
    for (const o of shoes) o.visible = !bare; pair.visible = bare; for (const side of sides) { empty(feet[side]); feet[side].visible = bare; }
    // The shaft of a boot is what one sees of the leg as long as it is on.
    for (const o of shins) o.material = tights || !bare && (footwear==='boots' || kind===OLD) ? o.userData.own : legOf(kind);
    if (bare) { paints ??= { ...sockMaterials(),toe:surface({ rough:0.55 }) }; for (const side of sides) { const stock = new Stock(paints,FOOT_SHAPES); drawFoot(stock,side,kind,-ANKLE); stock.build(feet[side]); } }
  }
  return {
    wear,look,get bare() { return bare; },get warm() { return !!SOCKS.find(s=>s.look===look())?.warm; },
    // For the inventory: whatever pair is not on him can be put on.
    get uses() { return Object.fromEntries(owned().filter(s=>s.look!==look()).map(s=>[bought(s),['Pune-i',()=>wear(s)]])); },
    // `home` is in flat 79. Before the wardrobe he has his shoes on, because he chooses them there.
    step({ home,creates }) {
      const all = owned(), fresh = had && all.find(s=>!had.includes(s)); had = all; if (fresh) wear(fresh); bare = home && !creates; if (anchor('left').parent!==joint) meet(); dress();
    }
  };
}
