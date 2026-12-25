// The housing: panel blocks with loggias, a brick five-storey one with balconies, and those far away.
import { seeded } from './geom.js';
import { streetFrame, streetLeaf } from './doors.js';
import { aired, front } from './lived-in.js';
import { ENTRY, BASE, WINDOW, PORCH, JAMB, HALF, FLOOR, LEVELS, TOP, stairWalls } from './stair-plan.js';

const BAY = 3;
const PATCH = ['#a87f42','#8d5a30','#b9ae94','#71848a','#c0b79f','#9a8f78','#5f7b78','#7a4a33','#cbbf9d','#87906f'];
const DOORS = ['#6b412a','#4a5f66','#5f3a2c','#59674a'];
const LINEN = ['#d9d4c6','#c7ccd0','#a9b7bd','#c79f98','#d3c79c','#8595a4'];

// One block faces +z. Every section of six bays has its own stairwell. Notes the doors in world space. `line` is the power line of its first stairwell.
// A block that is only seen from `afar` hangs on that one line, and its doors are plain boards without hinges and handles.
export function block({ stock,solids,doors },{ x,z,turn = 0,sections,floors,tone,seed,line,brick = false,afar = false }) {
  const pick = seeded(seed), own = seeded(seed+1), any = list => list[Math.floor(pick()*list.length)], wall = brick ? 'stone' : 'panel';
  const plan = brick ? 'LWSWL' : 'LWSWLL', bays = sections*plan.length, long = bays*BAY, tall = BASE+floors*FLOOR;
  const depth = 12, face = depth/2, back = brick ? face-0.3 : face-1.25, deep = face-back;
  stock.at(x,z,turn);
  const shade = () => { const k = 0.94+0.12*pick(); return '#'+tone.match(/\w\w/g).map(v=>Math.min(255,Math.round(parseInt(v,16)*k)).toString(16).padStart(2,'0')).join(''); };
  const open = turn===0 && z+face===ENTRY.z, centre = ENTRY.x-x;
  if (open) {
    // Leave space for the stairwell behind the open door.
    const gap = HALF+0.06;
    for (const [a,b,h] of [[-long/2,centre-gap,0],[centre+gap,long/2,0],[centre-gap,centre+gap,BASE+TOP+FLOOR]]) {
      stock.box(wall,[(a+b)/2,(tall+h)/2,(back-face)/2],[b-a,tall-h,depth-deep],tone);
    }
  } else stock.box(wall,[0,tall/2,(back-face)/2],[long,tall,depth-deep],tone);
  stock.box('plaster',[0,BASE/2,back+deep/2],[long,BASE,deep],'#777168');
  for (let b=0;b<bays;b++) {
    const kind = plan[b%plan.length], on = line+(afar ? 0 : Math.floor(b/plan.length)), cx = (b+0.5)*BAY-long/2;
    const enter = open && cx===centre;
    for (let f=0;f<floors;f++) {
      const y = BASE+f*FLOOR, colour = shade(), window = enter && f>0 && f<LEVELS;
      const thickness = window ? WINDOW.depth : deep, mid = face-thickness/2;
      const hole = (w,h,sill,k) => {
        stock.box(wall,[cx,y+sill/2,mid],[BAY,sill,thickness],colour);
        stock.box(wall,[cx,y+(sill+h+FLOOR)/2,mid],[BAY,FLOOR-sill-h,thickness],colour);
        for (const s of [-1,1]) stock.box(wall,[cx+s*(BAY+w)/4,y+sill+h/2,mid],[(BAY-w)/2,h,thickness],colour);
        const seed = pick();
        if (!window) stock.box('pane',[cx,y+sill+h/2,face-0.2],[w,h,0.05],'#ffffff',undefined,[seed,k+10*on,w,h]);
        stock.box('metal',[cx,y+sill,face+0.02],[w+0.1,0.03,0.24],'#8c8a84',[0.12,0,0]);
      };
      if (kind==='S') {
        if (window) hole(1.5,1.4,0.78,1);
        else if (f) hole(1.5,0.95,0.1,1);
        else {
          // Over the open door it ends 1 cm under the landing, or the two flicker through each other. Outside the joint hides the gap.
          const top = FLOOR-(enter ? 0.01 : 0); stock.box(wall,[cx,y+(2.25+top)/2,mid],[BAY,top-2.25,deep],colour);
          for (const s of [-1,1]) stock.box(wall,[cx+s*(BAY/2+JAMB)/2,y+1.12,mid],[BAY/2-JAMB,2.26,deep],colour);
          if (enter) continue;
          if (afar) { stock.box('doorpaint',[cx,y+1.1,face-0.14],[1.5,2.2,0.06],DOORS[(seed+b)%DOORS.length]); continue; }
          const tone = DOORS[(seed+b)%DOORS.length]; streetFrame(stock,[cx,y,face-0.12],0.73,2.19,tone);
          for (const s of [-1,1]) streetLeaf(stock,s,[cx+s*0.73,y+0.018,face-0.12],tone,(at,[w,h,d])=>stock.box('pane',at,[w,h,d],'#ffffff',undefined,[0.3,1+10*on,w,h]));
        }
      } else if (kind==='W') {
        hole(1.55,1.45,0.85,0);
        if (pick()>0.93) { stock.box('metal',[cx+0.95,y+1.1,face+0.2],[0.5,0.42,0.36],'#a7a294'); }
      } else if (brick) {
        // A balcony hangs from the wall in front of its own window and door.
        hole(1.55,1.45,0.85,0);
        if (f) {
          const cy = y+0.02, out = face+0.5, paint = any(PATCH), s = pick();
          stock.box('concrete',[cx,cy-0.07,out],[2.7,0.14,1],'#8d887c');
          stock.box('front',[cx,cy+0.5,face+0.98],[2.7,0.95,0.05],paint,undefined,[s,0,0,0]);
          for (const e of [-1,1]) stock.box('front',[cx+e*1.33,cy+0.5,out],[0.05,0.95,0.96],paint,undefined,[s,0,0,0]);
          if (pick()<0.35) {
            stock.box('pane',[cx,cy+1.65,face+0.97],[2.66,1.35,0.04],'#ffffff',undefined,[pick(),3+10*on,2.66,1.35]);
            for (const e of [-1,1]) stock.box('front',[cx+e*1.33,cy+1.65,out],[0.05,1.35,0.96],paint,undefined,[s,0,0,0]);
            stock.box('sheet',[cx,cy+2.36,out],[2.8,0.06,1.1],'#8a8378');
          } else { washing(stock,cx,cy+1.9,face+0.8,pick,any); if (!afar) aired(stock,cx,cy-0.13,face+1,b,f,own); }
        }
      } else {
        // A loggia is a room without a front wall. Some are glazed with whatever could be found.
        stock.box('panel',[cx,y+0.02,mid],[BAY,0.16,deep],'#9b9484');
        for (const s of [-1,1]) stock.box('panel',[cx+s*(BAY/2-0.05),y+FLOOR/2,mid],[0.12,FLOOR,deep],colour);
        stock.box('pane',[cx-0.45,y+1.58,back+0.02],[1.3,1.4,0.05],'#ffffff',undefined,[pick(),0+10*on,1.3,1.4]);
        stock.box('pane',[cx+0.75,y+1.18,back+0.02],[0.72,2.15,0.05],'#ffffff',undefined,[pick(),2+10*on,0.72,2.15]);
        const paint = pick()<0.55 ? any(PATCH) : '#a69d89', s = pick();
        stock.box('front',[cx,y+0.6,face-0.05],[BAY-0.14,1.06,0.07],paint,undefined,[s,0,0,0]);
        stock.box('metal',[cx,y+1.15,face-0.05],[BAY-0.12,0.05,0.1],'#77736a');
        if (pick()<0.42) stock.box('pane',[cx,y+1.95,face-0.07],[BAY-0.16,1.55,0.04],'#ffffff',undefined,[pick(),3+10*on,BAY-0.16,1.55]);
        else {
          washing(stock,cx,y+2.35,face-0.35,pick,any); if (!afar) aired(stock,cx,y,face-0.01,b,f,own);
          if (pick()<0.3) stock.box('wood',[cx+(pick()-0.5)*1.6,y+0.95,back+0.35],[0.5,1.7,0.35],any(['#6c4a2c','#8a7a62','#4d5a5c']));
        }
      }
    }
    // Tarred joints between the panels.
    if (!brick && kind!=='L') for (let f=0;f<=floors;f++) {
      const seam = 0.035+0.035*pick();
      if (!enter || f) stock.box('tar',[cx,BASE+f*FLOOR,face+0.004],[BAY,seam,0.012],'#4b463e');
      if (f<floors) for (const s of [-1,1]) stock.box('tar',[cx+s*BAY/2,BASE+(f+0.5)*FLOOR,face+0.004],[0.035+0.03*pick(),FLOOR,0.012],'#4b463e');
    }
    if (kind==='S') entrance(stock,cx,face,Math.floor(b/plan.length)+1,pick,on);
  }
  if (!brick) for (const s of [-1,1]) {
    for (let f=0;f<=floors;f++) stock.box('tar',[s*(long/2+0.004),BASE+f*FLOOR,-0.3],[0.012,0.06+0.05*pick(),depth-0.7],'#4b463e');
    for (const d of [-2.9,0.2,3]) stock.box('tar',[s*(long/2+0.004),tall/2,d],[0.012,tall,0.06+0.05*pick()],'#4b463e');
  }
  stock.box(wall,[0,tall+0.3,0],[long+0.1,0.62,depth+0.1],tone); stock.box('metal',[0,tall+0.63,0],[long+0.3,0.05,depth+0.3],'#6d6a62');
  for (let s=0;s<sections;s++) {
    const cx = (s+0.45)*long/sections-long/2; stock.box(wall,[cx,tall+1.5,-1],[4,2.4,4],shade());
    // Aerials, all pointing at the same tower.
    for (let k=0;k<3;k++) { const ax = cx+3+2.1*k+pick(), h = tall+2.2+2*pick(); stock.bar('metal',[ax,tall,1],[ax,h,1],0.05,'#4a4844'); for (let i=0;i<4;i++) stock.bar('metal',[ax-0.55+0.09*i,h-0.12*i,1],[ax+0.55-0.09*i,h-0.12*i,1],0.025,'#4a4844'); }
  }
  for (const s of [-1,1]) stock.bar('metal',[s*(long/2-0.2),0.2,face+0.1],[s*(long/2-0.2),tall+0.4,face+0.1],0.13,'#7f7b71');
  if (!afar) front(stock,{ long,face,floors,plan,bay:BAY,pick:own });
  const c = Math.cos(turn), n = Math.sin(turn);
  if (open) solids.push(...stairWalls(x-long/2,x+long/2,z-face));
  else solids.push({ x,z,w:long,d:depth,turn,tall:true });
  for (let s=0;s<sections;s++) { const dx = (s*plan.length+2.5)*BAY-long/2, dz = face+1; doors.push([x+c*dx+n*dz,z-n*dx+c*dz]); }
}

function washing(stock,x,y,z,pick,any) {
  if (pick()>0.34) return;
  for (let k=0,at=-1.1;at<1;k++) { const w = 0.3+0.5*pick(), h = 0.4+0.5*pick(); stock.box('linen',[x+at+w/2,y-h/2,z],[w,h,0.02],any(LINEN),[0.05*(pick()-0.5),0,0],[pick(),0.5,0,0]); at += w+0.05+0.25*pick(); }
}

function entrance(stock,x,face,number,pick,line) {
  const y = BASE;
  stock.box('concrete',[x,y+2.42,face+0.8],[3,0.16,1.9],'#8b867b'); stock.box('roof',[x,y+2.51,face+0.8],[3.06,0.03,1.96],'#2e2c2a');
  for (const s of [-1,1]) stock.bar('oldpaint',[x+s*1.35,0,face+1.6],[x+s*1.35,y+2.36,face+1.6],0.08,'#4d6a6b');
  for (let i=0;i<PORCH.count;i++) {
    const end = PORCH.start-i*PORCH.run, w = i===PORCH.count-1 ? end : PORCH.run, h = (i+1)*PORCH.rise;
    stock.box('concrete',[x,h/2,face+end-w/2],[2.3,h,w],'#948f84');
  }
  for (const s of [-1,1]) {
    stock.bar('oldpaint',[x+s*1.12,y+0.85,face+0.3],[x+s*1.12,y+0.85,face+1.3],0.045,'#4d6a6b'); stock.bar('oldpaint',[x+s*1.12,y+0.85,face+1.3],[x+s*1.12,0.9,face+2.15],0.045,'#4d6a6b');
    stock.bar('oldpaint',[x+s*1.12,0,face+2.15],[x+s*1.12,0.9,face+2.15],0.045,'#4d6a6b');
  }
  stock.box('metal',[x,y+2.3,face+0.35],[0.2,0.05,0.2],'#444'); stock.add('ball','bulb',[x,y+2.22,face+0.35],[0.13,0.16,0.13],'#ffe9c4',undefined,[line,0,0,0]);
  if (line!==ENTRY.line) stock.box('paint',[x+1.02,y+1.7,face+0.02],[0.3,0.4,0.02],'#c9c2ae');
  for (let k=0;k<4;k++) stock.box('linen',[x-1.05+0.13*(pick()-0.5)*2,y+1.2+0.45*pick(),face+0.012+0.002*k],[0.14+0.08*pick(),0.2,0.004],k%2 ? '#d8d2bf' : '#c3bda5',[0,0,0.2*(pick()-0.5)],[0.1,0,0,0]);
}

// Blocks too far away to walk to: x, z, width, floors, turn. Those under 20 m are towers.
export const FAR = [[-140,-120,14,16,0.3],[-118,-96,14,16,0.1],[-30,-150,16,16,0],[4,-168,16,16,0.2],[118,-40,60,9,1.4],
  [-104,6,72,5,1.57],[-118,92,60,9,1.2],[110,6,72,9,1.57],[132,104,60,5,1.2],[-62,84,72,5,0],[14,90,72,9,0],[86,98,54,9,0.1],[-20,140,90,9,0.1],[60,150,16,16,0]];
// These three stand before the windows of flat 79. From there they are built like the blocks of the yard (behind.js), from the yard they are painted too.
export const FACING = [[-93,-58,54,9,0.05],[70,-78,72,9,-0.1],[30,-120,90,9,0.04]];
const TONES = ['#a49b8a','#8f8a80','#a89a80','#9aa0a0'];

// They are plain boxes with everything else painted on.
export function painted(stock,list,seed) {
  const pick = seeded(seed);
  for (const [x,z,w,floors,turn] of list) {
    const d = w<20 ? w : 12, h = BASE+floors*FLOOR+0.6, tone = TONES[Math.floor(pick()*4)];
    stock.at(x,z,turn).box('far',[0,h/2,0],[w,h,d],tone,undefined,[pick(),h,w,turn]); stock.box('metal',[0,h+0.02,0],[w+0.3,0.06,d+0.3],'#6d6a62');
    // The lifts and the way out to the roof.
    for (let n=Math.max(1,Math.round(w/18)),i=0;i<n;i++) stock.box('panel',[(i+0.45)*w/n-w/2,h+1.2,-1],[4,2.4,4],tone);
  }
  stock.at();
}

export function chimneys(stock) { for (const [x,z,r] of [[-208,-142,4.2],[-180,-172,3.8]]) stock.at().add('cone','chimney',[x,40,z],[2*r,80,2*r]); }
