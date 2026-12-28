// What of the goods of the lady with the pickles is in flat 79: the jar of cucumbers and the bottle on the sill of the kitchen, the tea mushroom on that of the bedroom, and the recipe beside the stove. ../pantry.js says what they do.
import * as THREE from 'three';
import { CUCUMBER, LAYERS, LEMONADE, MUSHROOM } from './stall-goods.js';
import { MUSHROOM_AT, OIL_AT, PICKLES_AT, RECIPE_AT, place } from './flat-plan.js';
import { THINGS, sheetOf } from './pickles.js';
import { lathe, made } from './kitchenware.js';
import { tint } from './car.js';
import { HOME } from './stair-plan.js';

const inWorld = ({ a,b,y }) => { const [x,z] = place(a,b); return new THREE.Vector3(x,HOME.height+y,z); };
export function pantryAtHome(make) {
  const root = new THREE.Group(), own = ({ picture,color,vertexColors,...more } = {}) => { const m = picture ? make({ ...more,declare:'uniform sampler2D marks; ',uniforms:{ marks:{ value:picture } },age:'paint = texture2D(marks,vFace).rgb;' }) : make(more); if (color) m.color.set(color); return m; };
  const cucumbers = THINGS[CUCUMBER.id](own), mushroom = THINGS[MUSHROOM.id](own), oil = THINGS[LEMONADE.id](own), sheet = sheetOf(own), all = { cucumbers,mushroom,oil,sheet }; root.name = 'pantry';
  // The small glass that one drinks the tea of the mushroom out of.
  const glass = new THREE.Group(), clear = own({ rough:0.05,color:'#c9d6cc',transparent:true,depthWrite:false,side:THREE.DoubleSide,age:'float rim = 1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))); diffuseColor.a = 0.1+0.5*rim*rim;' }), tea = new THREE.Mesh(lathe([[0,0.006],[0.0245,0.007],[0.028,0.07],[0,0.07]],24),own({ rough:0.05,color:'#b0762c',transparent:true,depthWrite:false,age:'diffuseColor.a = 0.6;' })), wall = new THREE.Mesh(lathe([[0,0.003],[0.027,0.001],[0.0315,0.092],[0.0295,0.092],[0.0255,0.007]],24),clear); clear.userData.noShadow = tea.material.userData.noShadow = true; tea.renderOrder = 1; wall.renderOrder = 3; glass.add(tea,wall); glass.visible = false;
  const at = { cucumbers:inWorld(PICKLES_AT),mushroom:inWorld(MUSHROOM_AT),oil:inWorld(OIL_AT),sheet:inWorld(RECIPE_AT) }; for (const [k,o] of Object.entries(all)) { o.position.copy(at[k]); o.visible = false; root.add(o); } mushroom.rotation.y = 0.4; oil.rotation.y = Math.PI+0.15; sheet.rotation.set(0,RECIPE_AT.turn,0.025); root.add(glass);
  const pin = new THREE.Group(); made(pin,tint('#a3271c',new THREE.SphereGeometry(0.006,10,7).translate(0,0.278,0.008)),own({ rough:0.4 })); sheet.add(pin);
  const fruits = cucumbers.children.filter(o=>o.name==='cucumber'), swims = mushroom.getObjectByName('swims'), layers = swims.children, cloth = mushroom.children.at(-1);
  return { root,...all,at,glass,tea,fruits,swims,cloth,rests:fruits.map(o=>({ at:o.position.clone(),turn:o.quaternion.clone() })),top:swims.position.y,lid:cucumbers.getObjectByName('lid'),cork:oil.getObjectByName('cork'),brine:cucumbers.getObjectByName('brine'),
    // How many of the layers have grown: there is always one more than it has had tea.
    grown(n) { layers.forEach((o,i)=>{ o.visible = i<=Math.min(n,LAYERS); }); }
  };
}
