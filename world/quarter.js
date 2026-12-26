// The other quarter, some stops of trolleybus 7 further on: the same blocks from the same factory, put together the other way round. The limestone stands on the right and the long panel block on the left,
// two towers at the end, and beside them a block that was never finished. The trolleybus leads here (../ride.js), and it has a page of its own (../quarter.html).
// `buildQuarter` answers with what `buildDistrict` does (district.js), except for the stairs, so that the game can take one for the other. x runs to the right, z towards the road.
import * as THREE from 'three';
import { Stock, snowy } from './stock.js';
import { groundMaterial, SKYLINE_AT } from './materials.js';
import { quarterMaterials } from './quarter-materials.js';
import { DOORWAY } from './doors.js';
import { block, painted } from './blocks.js';
import { SIZE, WIDE, apron, chart, fallen, grass, kerbs, lampPosts, plumes, turf, vines } from './district.js';
import { renderRoadsideTrees } from './roadside-trees.js';
import { flowUniforms } from './world-kit.js';
import { flow } from './light.js';
import { STREET, STAIRS, DEAD, FAILING } from './power.js';
import { trolleyLine, traffic } from './street.js';
import { cat } from './cat.js';
import { createBirds } from './birds.js';
import { cellar, dump, kvass, patch, phone, plate, scrawl, swan } from './quarter-life.js';
import { bin, createProps, footprint, garages, PROPS } from './props.js';
import { THERE, doorAt, inDepot } from './depot-plan.js';
import { stairAt } from './stair-plan.js';
import { BOILER, KIOSKS, PITCH, SHELL, arbour, boiler, crane, fence, loft, main, pitch, rocket, shell, site, stand, storks } from './quarter-parts.js';

export const YARD = { left:-49.4,right:43,far:-47,near:45 };
// Where one begins on its own page, and where one stands after getting off the trolleybus, and which way one looks then.
// Nobody uses the number that the quarter has on paper. Everybody gets off at the crane that has not moved since 1991.
export const NAME = 'La Macara';
export const START = { x:18.5,z:36,heading:0.13 }, OFF = { x:19.4,z:43.6,heading:0.1 };

// Turned as they are, no block may stand at turn 0 with its front at the z of entrance 3 (ENTRY in stair-plan.js), or it would get a hole for the stairs. Where the shop and the flat of the first yard are no rain falls (SHELTER in fall.js): here the limestone block, the shell and the hut on the site cover those places.
export const BLOCKS = [
  { x:-34,z:-33,sections:1,floors:16,tone:'#a3adac',seed:161,line:STAIRS },
  { x:-12,z:-40,sections:1,floors:16,tone:'#aeb0a6',seed:162,line:STAIRS+1 },
  { x:-56,z:8,turn:Math.PI/2,sections:3,floors:9,tone:'#a7a08f',seed:93,line:STAIRS+3 },
  { x:45,z:9.5,turn:-Math.PI/2,sections:3,floors:5,tone:'#c6b48c',seed:57,line:STAIRS+6,brick:true }
];
export const PROPS_HERE = [['swings',18,-7,1.45],['sandpit',11.5,6.5,0.15],['tyres',15,-12.6,0],['carpet',6,25,-0.3],['washing',19,22,0.2],['bench',8,1.2,1.7],['bench',16.6,9.6,Math.PI],['bench',-14,16.2,0,'#6b4a35'],['bench',-3,31.5,0.25],
  ['car',-26,-21.3,0.02,'#53707c'],['car',6,-18.7,Math.PI,'#b9ac8a'],['car',35.4,-4,Math.PI/2,'#d0cbbb'],['car',35.5,20,1.6,'#5c6b45'],['car',-46.2,24,-Math.PI/2,'#7b2119'],['motor',-20.4,36.2,-0.4]].map(([kind,x,z,turn,colour],i)=>({ id:String(i+1),kind,x,z,turn,...(colour && { colour }) }));
// Blocks too far away to walk to, as in blocks.js, and the two chimneys of the power station, which stand on the other side from here.
const FAR = [[-118,-70,60,9,1.4],[-92,-138,72,9,0.3],[-34,-128,16,16,0],[-8,-144,16,16,0.2],[62,-112,90,9,-0.15],[104,-38,72,5,1.57],[118,48,60,9,1.4],[-112,34,72,9,1.57],[-62,98,72,9,0],[18,92,90,5,0],[88,112,16,16,0.1],[110,124,16,16,0],[-20,146,90,9,0.1],[-126,112,60,5,1.2]];
const CHIMNEYS = [[196,-150,4.2],[172,-182,3.8]];

// Everything that stands here, without the ground and what grows on it. Answers with what moves the trolleybus.
export function raise(kit) {
  const { stock,solids,doors } = kit; for (const one of BLOCKS) block(kit,one);
  storks(kit,-3,-40,Math.PI/2,27,10.4,30);
  shell(kit); crane(kit,28.4,-27.4,0.62); site(kit);
  // Concrete around the whole of it, and around the site. Whoever wants to get in finds where a panel is down.
  fence(kit,[-50,-47],[43,-47]); fence(kit,[-50,-47],[-50,-19.2]); fence(kit,[43,-47],[43,-13.2]); fence(kit,[1.2,-46.8],[1.2,-24.2]); fence(kit,[1.2,-24.2],[42.8,-24.2],[7],true);
  boiler(kit); main(kit,-41,-27,29,[[-23.4,-16.8,4.6],[-5,-1.6,2.7],[12,16,2.7]]);
  KIOSKS.forEach((k,i)=>stand(kit,20.6+4.3*i,40.2,k,700+i)); pitch(kit); loft(kit,-34,-9,0.5); rocket(kit,14,0,0.3); arbour(kit,-33.5,11,1.35);
  // Behind the third of these is the depot of chapter 3 (depot.js).
  garages(stock.at(THERE.x,THERE.z,Math.PI),THERE.count,8); solids.push({ x:THERE.x,z:THERE.z,w:THERE.count*THERE.wide,d:THERE.deep,turn:0,tall:true });
  const kerb = kerbs(stock); kerb(-20,-22.9,42,0.1); kerb(-3.5,-17.1,68,0.1); kerb(-42.1,14,0.1,58); kerb(31.1,14,0.1,58); kerb(36.9,9,0.1,48); kerb(-6,44.6,68,0.1);
  // A bench or two at every stairwell, and a bin.
  for (const [i,[x,z]] of doors.entries()) {
    const turn = i<2 ? 0 : x<0 ? Math.PI/2 : -Math.PI/2, c = Math.cos(turn), n = Math.sin(turn), at = (a,b) => [x+c*a+n*b,z-n*a+c*b];
    for (const s of i%2 ? [-1,1] : [-1]) { const [bx,bz] = at(2.6*s,1.4), way = turn-s*Math.PI/2; PROPS.bench.draw(stock.at(bx,bz,way),['#4b6b55','#6b4a35'][i%2]); solids.push(...footprint({ kind:'bench',x:bx,z:bz,turn:way })); }
    bin(stock.at(),...at(1.9,2.7)); const [bx,bz] = at(1.9,2.7); solids.push({ x:bx,z:bz,r:0.2 });
  }
  lampPosts(kit,[[-42.7,38],[-42.7,6],[-30,-16.2],[-2,-16.2],[26,-16.2],[30.4,12],[30.4,38],[2,43.6]],[STREET,DEAD,STREET,FAILING,DEAD,STREET,STREET,STREET],i=>i<2 ? [-1,0] : i<5 ? [0,-1] : i<7 ? [1,0] : [0,1],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0]]);
  life(kit); return trolleyLine(Object.assign(kit,{ stop:NAME.toUpperCase() }));
}
// What people have made of it.
function life(kit) {
  phone(kit,8.4,43.1,0); kvass(kit,2.6,40.9,0.06); dump(kit,40.4,-18.4,-Math.PI/2); patch(kit,-6.6,-31.2,4.6,4.6);
  cellar(kit,-11.4,38.4,2.9,'#4f6468'); cellar(kit,-15.2,38.9,3.2,'#7a4a33'); for (const [i,[x,z,turn]] of [[25.4,7.6,2.2],[26.6,9.6,1.9],[25.2,11.4,1.2]].entries()) swan(kit,x,z,turn,40+i);
  vines(kit,[[38.95,2,-Math.PI/2,5.2],[38.95,16.6,-Math.PI/2,5.4]]);
  for (const [at,turn,n] of [[[-24.97,3.5,-28.2],Math.PI/2,2],[[-2.97,3.5,-35.2],Math.PI/2,4],[[-52.4,3.5,35.03],0,6],[[41.2,3.5,32.03],0,3]]) { kit.stock.at(); plate(kit,at,turn,'str. Constructorilor',n); }
  // On the fence of the site is what everybody calls the place, on the towers who is champion, and on the boiler house who is alive.
  const { stock } = kit; stock.at(); scrawl(kit,[27.5,1.25,-24.02],[6.4,1.3],[[NAME.toUpperCase(),'#d8d4c8',0.7,-0.02]],{ seed:3 }); scrawl(kit,[-24.97,1.75,-32],[6.4,1.2],[['ZIMBRU CAMPIOANĂ','#2f6b4a',0.55,0.03]],{ turn:Math.PI/2,seed:8 });
  scrawl(kit,[BOILER.x+BOILER.w/2+0.03,1.55,BOILER.z+2.2],[2.5,0.8],[['ЦОЙ ЖИВ','#1d1c1b',0.68,-0.04]],{ turn:Math.PI/2,seed:11 }); scrawl(kit,[doorAt(1),1.6,37.68],[2.2,0.8],[['NU PARCA','#d8d4c8',0.36],['OCUPAT!','#d8d4c8',0.36]],{ turn:Math.PI,seed:14 });
  scrawl(kit,[PITCH.x+4,0.68,PITCH.z+PITCH.d/2+0.03],[3.8,0.62],[['MACARA 5 : 3 BUIUCANI','#e4dfd0',0.55]],{ seed:21,chalk:true });
}
// The birds: pigeons between the loft and the pipes, sparrows by the sandpit, and crows on the crane.
const line = (count,from,to) => Array.from({ length:count },(_,i)=>from.map((v,d)=>v+(to[d]-v)*(i+0.5)/count)), LOFT = [-34,-9,0.5], CRANE = [28.4,-27.4,0.62], from = ([x,z,turn],[a,y,b]) => [x+Math.cos(turn)*a+Math.sin(turn)*b,y,z-Math.sin(turn)*a+Math.cos(turn)*b];
export const FLOCKS = [
  { kind:'pigeon',count:11,ground:[-30.6,-12.3,1.7],perches:[...line(12,from(LOFT,[-1.35,4.14,-0.2]),from(LOFT,[1.35,4.14,-0.2])),...line(12,[-41,0.98,-15.5],[-41,0.98,-6])] },
  { kind:'sparrow',count:8,ground:[13.4,9.2,1.2],perches:line(18,[0.5,1.18,-0.4],[0.5,1.18,6.4]) },
  { kind:'crow',count:2,ground:[-10,-8,2.4],perches:[[-30,7.2,-16.8],[-2,7.2,-16.8],[26,7.2,-16.8]] },
  { kind:'crow',count:4,perches:[...line(9,from(CRANE,[3,31.1,0]),from(CRANE,[25,31.1,0])),...line(3,[8,12.05,-31.3],[14,12.05,-31.3])] }
];

// The ways: [colour, width, path, blur], and what is bare or paved, [colour, x, z, half width, half depth].
const plan = (doors,solids,S,wide) => chart(S,wide,(ctx,line,k)=>{
  const R = '#f00', G = '#0f0', B = '#00f';
  line(R,5.4,'M-45 -20 H40 M-45 -20 V48 M34 -20 V48'); line(R,5.4,'M-85 48 H85'); line(R,3.4,'M-85 47 H85 M-85 50 H85'); line(R,7,'M-340 48 H340 M-150 48 V-340 M78 48 V-90 H190'); line(R,5,'M78 -40 H52'); line(R,3.6,'M-45 35.7 H-19');
  line(B,2,'M-48.8 -18 V42 M37.8 -14 V32 M-43 -25.4 H-4'); line(B,3,'M6 43.2 H31');
  ctx.filter = 'none'; ctx.fillStyle = R; ctx.fillRect(PITCH.x-PITCH.w/2,PITCH.z-PITCH.d/2,PITCH.w,PITCH.d); ctx.fillStyle = B; for (const [x,z] of doors) if (z<-20) ctx.fillRect(x-1.3,z,2.6,5);
  for (const s of [...solids.filter(s=>s.tall && s.w>5 && s.d>3),{ x:SHELL.x,z:SHELL.z,w:SHELL.bays*SHELL.bay,d:11,turn:0 },...FAR.map(([x,z,w,,turn])=>({ x,z,w,d:w<20 ? w : 12,turn }))]) apron(ctx,s);
  // From the stop to every door by the shortest way, and through the hole in the fence.
  line(G,1.5,'M16 42 C10 30 4 20 3 10 C2 0 -2 -10 -8 -17 M18 38 C24 30 27 22 31 16 M12 36 C-6 26 -22 20 -42 14 M4 12 C10 8 20 4 31 2 M-28 14 C-34 6 -36 0 -42 -3 M14 41 C4 35 -8 34 -20 35.6 M20 -18 L20.6 -26 C21 -30 16 -34 10 -36 M4 14 C-4 18 -18 18 -28 17',3); line(G,0.7,'M8 -17 C10 -8 13 -4 14 -2 M-28 -1 C-31 -5 -33 -8 -34 -12 M22 20 C16 14 10 10 6 10',2);
  ctx.filter = `blur(${6*k/9}px)`; ctx.fillStyle = G; for (const [x,z,a,b] of [[22,-29,19,4],[22,-44.6,20,1.6],[14,1,4.5,4],[18,-6,3.4,4],[-33.5,11,3.4,3],[-34,-9,3,2.6],[-27,27,3.5,6],[24,42,8,1.5]]) { ctx.beginPath(); ctx.ellipse(x,z,a,b,0,0,7); ctx.fill(); }
});

// [x, z, size, model, width] as in `plant` (district.js): poplars in rows, walnuts and limes in the yard, and three spruces. No birches here.
const TREES = [...[[-36,-14.6,2],[-22,-14.4,2.2],[-9,-14.6,1.9],[7,-14.8,2.1],[28.8,-10,2],[28.6,4,2.2],[28.8,25,1.9],[41.2,35,2.1],[-10,42.8,1.9],[41.4,42.4,2],[8,39.4,1.7]].map(([x,z,s])=>[x,z,s,2,0.5]),
  ...[[2.2,19.5,1.5],[-20,24,1.35],[-33,20.5,1.2],[8.6,20.5,1.25],[-6,37,1.3],[4,-6,1.15],[-29.6,-5,1.1],[12,16,1.2],[-15,33,1.15],[25.6,30.5,1.1]].map(([x,z,s])=>[x,z,s,2,1.05]),[-17,-12.4,1.2,1,0.9],[28.2,14.6,1.35,1,0.9],[37.8,40.6,1.1,1,0.9],
  ...[[-60,-54,1.8],[-44,-56,1.6],[-26,-55,1.9],[4,-55,1.7],[22,-57,1.8],[40,-54,1.6],[58,-40,1.7],[60,-20,1.6],[62,44,1.7],[-66,52,1.6],[-34,57,1.7],[-4,57,1.6],[30,57,1.8],[60,58,1.6]].map(([x,z,s])=>[x,z,s,2,0.9])];

export function buildQuarter(scene) {
  const stock = new Stock(quarterMaterials(),DOORWAY), solids = [], doors = [], lamps = [], kit = { stock,solids,doors,lamps,scene }, trolley = raise(kit), road = traffic(scene), props = createProps(scene,stock.materials,solids); props.show(PROPS_HERE);
  for (const [x,z,s] of TREES) solids.push({ x,z,r:0.2*s });
  const ways = plan(doors,solids,1536,SIZE), trees = renderRoadsideTrees(scene,TREES,()=>0,(m,kind)=>snowy(m,kind==='far' ? 0.18 : 0.5),60);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(SIZE,SIZE).rotateX(-Math.PI/2),groundMaterial(ways.texture,SIZE,true)); ground.name = 'ground'; ground.receiveShadow = true;
  // Drawn after the ground of the yard, so that what lies under that costs nothing.
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(1200,1200).rotateX(-Math.PI/2),groundMaterial(plan(doors,solids,1024,WIDE).texture,WIDE,true)); beyond.name = 'beyond'; beyond.position.y = -0.06; beyond.renderOrder = 1; scene.add(ground,beyond);
  stock.build(scene); grass(scene,ways,solids); const meadow = turf(scene,ways), leaves = fallen(scene,ways,solids), smoke = plumes(scene,CHIMNEYS.map(([x,z])=>[x,80,z]));
  // The city all around. It throws no shadows here.
  const far = new Stock(stock.materials), all = new THREE.Group(); painted(far,FAR,616); for (const [x,z,r] of CHIMNEYS) far.at().add('cone','chimney',[x,40,z],[2*r,80,2*r]); far.build(all);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(SKYLINE_AT,SKYLINE_AT,62,72,1,true).translate(0,30,0),stock.materials.skyline); ring.position.set(0,0,-20); ring.rotation.y = 2.3; ring.name = 'skyline'; all.add(ring); all.traverse(o=>{ o.castShadow = false; }); scene.add(all);
  // It is warm on the heating main. The cat has it to itself.
  const puss = cat([-40.98,0.94,9.4]); puss.rotation.y = 1.3; scene.add(puss); const birds = createBirds(scene,FLOCKS);
  // Under the crowns the leaves lie thick.
  const crowns = solids.filter(s=>s.r>0.2 && s.r<0.6);
  return { solids,doors,lamps,props,birds,kiosks:kit.kiosks,stairs:(x,z)=>inDepot({ x,z }) ? stairAt(x,z) : null,ground:(x,z)=>ways.at(x,z),leafy:(x,z)=>crowns.some(c=>Math.hypot(c.x-x,c.z-z)<4.5),trolley:null,cars:[],late:0,line:trolley,step(delta,camera) {
    flowUniforms.flowTime.value += delta; flowUniforms.flowWind.value = Math.min(1,flow.wind.value*(1.17+0.83*Math.sin(flow.now.value*0.21))); flow.blown.value += delta*1.85*flow.wind.value;
    trees(camera.position.x,camera.position.z); leaves(camera); smoke(camera); meadow(camera); const now = flow.now.value+22+this.late; this.trolley = trolley(now); this.cars = road(now);
  } };
}
