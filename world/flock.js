// What the birds of the yard do, without drawing them (birds.js): they look for something on the ground, fly up from whoever comes too near, wait on a roof, a rail or a lamp post, and come back. No page and no THREE. Metres, seconds, and they look along -z like everybody.
const TAU = 2*Math.PI;
// `shy` is how near a stranger may come who walks, `fast` how fast they fly, `beat` how many times a second they beat their wings, `pace` how fast they go on foot, or how far they hop.
export const KINDS = {
  pigeon:{ shy:3.1,fast:8.5,beat:7,pace:0.42 },
  sparrow:{ shy:2.8,fast:7.5,beat:14,pace:0.09,hops:true },
  crow:{ shy:5.5,fast:9,beat:3.6,pace:0.5 }
};
// A handful is so many seconds of pecking for one of them, and after so many the rest is trodden into the mud.
const PECKS = 80, LASTS = 90;
const row = (count,from,to) => Array.from({ length:count },(_,i)=>from.map((v,d)=>v+(to[d]-v)*(i+0.5)/count));
// The rails of the flower beds, the letters over the shop, its canopy, the pipe of the heating main, and the lids of the bins.
const RAILS = [-19.1,-4.1,10.9,25.9].flatMap(x=>row(9,[x+0.3,0.55,-18.6],[x+9.8,0.55,-18.6])), SIGN = row(24,[37.87,5.37,10.3],[37.87,5.37,19.3]), CANOPY = row(18,[37.55,4.33,20],[37.55,4.33,28.6]);
const PIPE = row(26,[-39.5,0.98,1],[-39.5,0.98,15]), BINS = [[40,1.17,38.1],[37.9,1.17,38.3],[35.9,1.17,38.15]], POSTS = [[-30,7.2,-10.6],[-6,7.2,-10.6],[18,7.2,-10.6],[33.2,7.2,34],[8,7.2,43.6]];
// Who there is: how many, where on the ground they look for food [x, z, how far around], and where they sit. Some crows have no such place and only go from one lookout to another. `roofs` are the tops of the garages (district.js).
export const flocks = roofs => [
  { kind:'pigeon',count:9,ground:[35.4,12.4,1.8],perches:[...SIGN,...CANOPY] },
  { kind:'sparrow',count:7,ground:[-13.6,10.6,1.5],perches:[...PIPE,...RAILS.slice(0,18)] },
  { kind:'sparrow',count:5,ground:[15.6,-20.6,1.3],perches:RAILS },
  { kind:'crow',count:2,ground:[-11.5,33.4,2.6],perches:[...roofs,...POSTS] },
  { kind:'crow',count:3,perches:[...BINS,...POSTS,...roofs] }
];

const turned = (from,to) => Math.atan2(Math.sin(to-from),Math.cos(to-from)), clamp = (v,a,b) => Math.min(b,Math.max(a,v));
const apart = (a,x,z) => Math.hypot(a[0]-x,a[2]-z);
export function createFlock(list,random = Math.random) {
  const between = (a,b) => a+(b-a)*random(), birds = []; let begun = false, meal = null;
  for (const flock of list) for (let i=0;i<flock.count;i++) birds.push({ kind:flock.kind,flock,own:random(),at:[0,-9,0],heading:TAU*random(),state:'gone',t:0,alarm:Infinity,seat:null,way:null,phase:TAU*random(),open:0,flap:0,pitch:0,roll:0,down:0,ahead:0,look:0,glance:0,next:0,aim:0,step:0,does:'look' });
  const fellows = b => birds.filter(o=>o.flock===b.flock), danger = ({ shy },speed) => shy*(speed>0.3 ? 0.72+0.2*speed : 0.45);
  // Whoever has been fed (`guest`) lets people come much nearer, unless they run.
  const groundOf = b => b.guest ? [meal.x,meal.z,meal.r] : b.flock.ground, calm = (b,speed) => b.guest && speed<2 ? 0.3 : 1;
  const clear = (at,b,people,more) => people.every(p=>at[1]-(p.height ?? 0)>2.6 || apart(at,p.x,p.z)>danger(KINDS[b.kind],p.speed)*calm(b,p.speed)+more*(b.guest ? 0.5 : 1));
  // A free seat away from people, near the one the first of them chose, so that a flock stays one.
  function seatFor(b,people) {
    const taken = new Set(birds.map(o=>o.seat)), free = b.flock.perches.filter(p=>!taken.has(p) && clear(p,b,people,1.5)); if (!free.length) return null;
    const lead = fellows(b).find(o=>o!==b && o.seat)?.seat; let best, least = Infinity;
    for (const p of free) { const far = lead && b.flock.ground ? Math.hypot(...p.map((v,d)=>v-lead[d])) : 0.25*apart(b.at,p[0],p[2]), cost = far+between(0,b.flock.ground ? 1.2 : 24); if (cost<least) { least = cost; best = p; } }
    return best;
  }
  function spotFor(b,people) {
    const [x,z,r] = groundOf(b);
    for (let i=0;i<12;i++) { const a = TAU*random(), d = r*Math.sqrt(random()), at = [x+d*Math.cos(a),0,z+d*Math.sin(a)]; if (clear(at,b,people,0.6) && (b.guest ? birds : fellows(b)).every(o=>o===b || Math.hypot(...(o.way?.to ?? o.at).map((v,i)=>v-at[i]))>0.22)) return at; }
    return null;
  }
  // From here to there: up and away from whoever `scared` them, along a bow, and down to it from above.
  function fly(b,to,then,scared) {
    const from = [...b.at], long = Math.hypot(...to.map((v,i)=>v-from[i])) || 1, off = scared ? [from[0]-scared.x,from[2]-scared.z] : [to[0]-from[0],to[2]-from[2]], l = Math.hypot(...off) || 1, side = between(-0.35,0.35), low = Math.min(3.5,0.35*long);
    const a = [from[0]+low*(off[0]/l-side*off[1]/l),from[1]+0.6*low+between(0.2,0.8),from[2]+low*(off[1]/l+side*off[0]/l)], c = [to[0]-0.3*(to[0]-from[0])*Math.min(1,9/long),to[1]+Math.min(1.8,0.14*long)+0.2,to[2]-0.3*(to[2]-from[2])*Math.min(1,9/long)];
    const length = Math.hypot(...a.map((v,i)=>v-from[i]))+Math.hypot(...c.map((v,i)=>v-a[i]))+Math.hypot(...to.map((v,i)=>v-c[i]));
    Object.assign(b,{ state:'fly',way:{ from,a,c,to,then,long:0.35+length/KINDS[b.kind].fast },t:0,alarm:Infinity,down:0,ahead:0,look:0 });
  }
  const far = b => { const a = TAU*b.own; return [75*Math.cos(a),26+10*b.own,60*Math.sin(a)]; };
  const sit = (b,at,state,seat = null) => Object.assign(b,{ at:[...at],state,seat,t:between(0,4),way:null,open:0,flap:0,pitch:0,roll:0,down:0,ahead:0,does:'look',alarm:Infinity });
  function settle(b,here,people) {
    b.seat = null; if (!here) return sit(b,[0,-9,0],'gone');
    const spot = b.flock.ground && spotFor(b,people), seat = !spot && seatFor(b,people);
    if (spot) sit(b,spot,'ground'); else if (seat) { sit(b,seat,'perch',seat); b.t = between(8,50); } else sit(b,[0,-9,0],'gone');
  }
  function graze(b,delta,people) {
    const { pace,hops } = KINDS[b.kind], [x,z,r] = groundOf(b); b.t -= delta;
    // To food that is far off, and home from it, nobody walks.
    if (b.t<=0 && Math.hypot(b.at[0]-x,b.at[2]-z)>r+6) { const spot = spotFor(b,people), seat = !spot && seatFor(b,people); if (!spot && !seat) { b.t = 2; return; } b.at[1] = 0; b.seat = seat || null; return fly(b,spot || seat,spot ? 'ground' : 'perch'); }
    if (b.does==='walk') {
      b.heading += clamp(turned(b.heading,b.aim),-5*delta,5*delta); const before = b.step; b.step += delta*(hops ? 4.2 : 2.6);
      // A pigeon pushes its head forward and lets the body come after it. A sparrow hops with both feet.
      const go = hops ? pace*4.2*Math.max(0,Math.sin(TAU*b.step))*1.6 : pace; b.at[0] -= Math.sin(b.heading)*go*delta; b.at[2] -= Math.cos(b.heading)*go*delta;
      b.at[1] = hops ? 0.022*Math.max(0,Math.sin(TAU*b.step)) : 0; b.ahead = hops ? 0 : 1-2*(b.step%1);
      if (b.t<=0 && (!hops || Math.floor(before)!==Math.floor(b.step))) { b.at[1] = 0; b.t = 0; }
    } else { b.ahead += (0-b.ahead)*Math.min(1,9*delta); b.at[1] = 0; }
    // Three or four quick pecks, each down in a tenth of a second.
    const peck = b.does==='peck' ? 1-Math.abs(((b.t*2.3)%1)*2-1)**2.5 : 0; b.down += (peck-b.down)*Math.min(1,22*delta);
    if (b.does!=='look') b.look += (0-b.look)*Math.min(1,8*delta); else b.look += (b.glance-b.look)*Math.min(1,14*delta);
    if (b.t>0) return;
    const dice = random(), out = Math.hypot(b.at[0]-x,b.at[2]-z)>r; b.does = out ? 'walk' : dice<(b.guest ? 0.68 : 0.42) ? 'peck' : dice<(b.guest ? 0.95 : 0.8) ? 'walk' : 'look'; b.glance = between(-0.9,0.9); b.step = 0;
    b.t = b.does==='walk' ? between(0.5,hops ? 1.2 : 2.6) : b.does==='peck' ? between(0.9,2.4) : between(0.5,1.8);
    if (b.does==='walk') { const mate = fellows(b).find(o=>o!==b && o.state==='ground' && apart(o.at,b.at[0],b.at[2])<0.3); b.aim = out ? Math.atan2(b.at[0]-x,b.at[2]-z) : mate ? Math.atan2(mate.at[0]-b.at[0],mate.at[2]-b.at[2]) : b.heading+between(-1.3,1.3); }
  }
  function wait(b,delta,people) {
    b.t -= delta; b.next -= delta; b.look += (b.glance-b.look)*Math.min(1,14*delta); if (b.next<0) { b.next = between(0.8,3.6); b.glance = between(-1.1,1.1); }
    b.heading += turned(b.heading,b.face ?? b.heading)*Math.min(1,5*delta); if (b.t>0) return; b.t = between(5,9);
    if (b.flock.ground) {
      const [x,z,r] = groundOf(b); if (b.guest) b.t = between(1,3); if (!b.guest && !people.every(p=>Math.hypot(p.x-x,p.z-z)>danger(KINDS[b.kind],p.speed)+r+0.6)) return;
      const spot = spotFor(b,people); if (!spot) return; b.seat = null; fly(b,spot,'ground'); for (const o of fellows(b)) if (o.state==='perch') o.t = Math.min(o.t,between(0.2,3));
    } else { const seat = seatFor(b,people); if (seat) { b.seat = seat; fly(b,seat,'perch'); } }
  }
  function soar(b,delta) {
    const { from,a,c,to,then,long } = b.way, k = KINDS[b.kind]; b.t += delta; const x = Math.min(1,b.t/long), u = 0.45*x+0.55*x*x*(3-2*x), v = 1-u, was = b.heading;
    b.at = from.map((p,i)=>v*v*v*p+3*v*v*u*a[i]+3*v*u*u*c[i]+u*u*u*to[i]);
    const [dx,dy,dz] = from.map((p,i)=>3*v*v*(a[i]-p)+6*v*u*(c[i]-a[i])+3*u*u*(to[i]-c[i])), flat = Math.hypot(dx,dz); if (flat>0.05) b.heading += turned(b.heading,Math.atan2(-dx,-dz))*Math.min(1,12*delta);
    const landing = then==='gone' ? 0 : clamp((b.t-long+0.55)/0.4,0,1), leaving = clamp(1-b.t/0.9,0,1);
    b.pitch += (clamp(0.75*Math.atan2(dy,flat),-0.35,0.8)*(1-landing)+0.75*landing+0.35*leaving-b.pitch)*Math.min(1,10*delta); b.roll += (clamp(1.1*turned(was,b.heading)/Math.max(delta,1e-3)*0.25,-0.8,0.8)*(1-landing)-b.roll)*Math.min(1,6*delta);
    b.open = then==='gone' ? Math.min(1,b.t/0.12) : Math.min(1,b.t/0.12,(long-b.t)/0.14);
    // Sparrows fly in bursts, and the others stop beating their wings for a moment on the way down.
    const work = Math.max(leaving,landing,k.hops ? (Math.sin(b.t*9+TAU*b.own)>-0.35 ? 1 : 0) : dy>0.4 ? 1 : 0.5+0.5*Math.sin(b.t*2.4+TAU*b.own));
    b.phase += delta*TAU*k.beat*(0.75+0.25*work); b.flap = 0.12+(0.95*Math.sin(b.phase)+0.1)*(0.12+0.88*work);
    if (x<1) return;
    if (then==='gone') sit(b,[0,-9,0],'gone'); else { const { heading,seat } = b; sit(b,to,then,seat); b.heading = heading; b.face = heading+between(-0.6,0.6); b.t = then==='ground' ? between(0.2,1) : b.flock.ground ? between(10,22) : between(25,75); }
  }
  return {
    birds,
    // `people` are { x,z,speed,height }, `here` says whether a bird of this kind is about in this light and weather (`own`, 0 to 1, is how easily it goes home), and `watched` whether anybody is looking.
    // It gives back those that have just been startled.
    step(delta,{ people,here,watched = true }) {
      const up = [];
      for (const b of birds) {
        const about = here(b.kind,b.own) || !!b.guest;
        if (!begun || !watched && about===(b.state==='gone')) { settle(b,about,people); continue; }
        if (b.state==='gone') { if (!about) { b.t = between(1,14); continue; } if ((b.t -= delta)>0) continue; b.at = b.guest ? [meal.x+26*Math.cos(TAU*b.own),11+5*b.own,meal.z+26*Math.sin(TAU*b.own)] : far(b); const spot = b.flock.ground && spotFor(b,people), seat = !spot && seatFor(b,people); if (spot || seat) { b.seat = seat || null; fly(b,spot || seat,spot ? 'ground' : 'perch'); } else { b.at = [0,-9,0]; b.t = 4; } continue; }
        if (b.state==='fly') { soar(b,delta); continue; }
        if (!about) { b.late = (b.late ?? between(0.3,9))-delta; if (b.late<0) { b.late = undefined; b.seat = null; fly(b,far(b),'gone'); } continue; }
        const scared = people.find(p=>!clear(b.at,b,[p],0));
        if (scared && b.alarm===Infinity) {
          b.alarm = 0; b.from = scared; for (const o of fellows(b)) if (o!==b && (o.state==='ground' || o.state==='perch') && apart(o.at,b.at[0],b.at[2])<5) { const soon = 0.04+0.09*apart(o.at,b.at[0],b.at[2])+between(0,0.3); if (soon<o.alarm) { o.alarm = soon; o.from = scared; } }
        }
        if (b.alarm<Infinity && (b.alarm -= delta)<=0) {
          b.seat = null; b.seat = seatFor(b,people); up.push(b); b.at[1] = Math.max(0,b.at[1]); fly(b,b.seat ?? far(b),b.seat ? 'perch' : 'gone',b.from); continue;
        }
        if (b.state==='ground') { graze(b,delta,people); if (b.guest && b.does==='peck') meal.left -= delta*(b.kind==='sparrow' ? 0.35 : 1)/PECKS; } else wait(b,delta,people);
      }
      if (meal && (meal.left<=0 || (meal.t += delta)>LASTS)) { meal = null; for (const b of birds) if (b.guest) { b.guest = false; b.t = between(1,6); } }
      begun = true; return up;
    },
    // Somebody throws seeds there: whoever eats such things and is not too far off comes for them, whatever the weather. Another handful on the same place adds to it. It gives back how many come.
    feed(x,z,reach = 70) {
      if (meal && Math.hypot(meal.x-x,meal.z-z)<1.6) { meal.left = Math.min(2.2,meal.left+1); meal.t = 0; } else meal = { x,z,r:0.85,left:1,t:0 };
      let n = 0; for (const b of birds) { b.guest = b.kind!=='crow' && !!b.flock.ground && Math.hypot(b.flock.ground[0]-x,b.flock.ground[1]-z)<reach; if (!b.guest) continue; n++; b.late = undefined; if (b.state!=='fly') { b.t = Math.min(b.t,between(0.3,3.5)); if (b.state==='ground') b.does = 'look'; } } if (!n) meal = null; return n;
    },
    // What lies there: how much of it is left, 1 for a handful, and how many are at it.
    get meal() { return meal && { ...meal,eating:birds.filter(b=>b.guest && b.state==='ground').length }; },
    // A bird of this kind that can be heard from here, or nothing.
    caller(kind,x,z,reach = 45) { const near = birds.filter(b=>b.kind===kind && b.state!=='gone' && apart(b.at,x,z)<reach); return near.length ? near[Math.floor(random()*near.length)].at : null; }
  };
}
