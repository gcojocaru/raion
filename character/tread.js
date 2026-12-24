// Feet that stay where they are on the ground while the body turns over them, and come after it one at a time. After motion captures 69_16 and 69_18 of the CMU Graphics Lab
// database (see recorded-walk.js): a quarter turn takes two steps of 0.45 s, first the foot on the side one turns to, each lifted 3 cm and turned a little further than the body is by then.
const STEP = 0.45, LIFT = 0.03, TWIST = 0.5, APART = 0.025, MOST = 0.95;
const wrap = a => Math.atan2(Math.sin(a),Math.cos(a)), between = (a,b,k) => [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+wrap(b[2]-a[2])*k];
const turned = ([x,z,yaw],by) => { const c = Math.cos(by), s = Math.sin(by); return [x*c+z*s,z*c-x*s,yaw+by]; };

// Call it with the clock, the way the body faces and where each foot would stand by itself, { left, right } of [x,z,yaw] as seen from the body. It gives back where they are, [x,z,yaw,lift].
export function createTread() {
  const feet = {}; let last, faced, rate = 0;
  return (seconds,heading,homes) => {
    const delta = seconds-last, fresh = !(delta>=0 && delta<0.5); last = seconds;
    if (fresh) { rate = 0; for (const side in homes) feet[side] = { at:turned(homes[side],heading),t:1 }; }
    else if (delta) rate += (wrap(heading-faced)/delta-rate)*(1-Math.exp(-20*delta)); faced = heading;
    const ahead = heading+Math.max(-0.7,Math.min(0.7,0.35*rate)), off = side => { const to = turned(homes[side],heading), { at } = feet[side]; return [Math.abs(wrap(to[2]-at[2])),Math.hypot(to[0]-at[0],to[1]-at[1])]; };
    for (const side in feet) { const foot = feet[side]; if (foot.t<1) { foot.t = Math.min(1,foot.t+delta/STEP*(1+0.3*Math.abs(rate))); if (foot.t===1) foot.at = foot.to; } }
    if (Object.values(feet).every(f=>f.t===1)) {
      // The foot on the side of the turn goes first, or else the one that is further off.
      const [first] = Object.keys(feet).filter(side=>{ const [yaw,far] = off(side); return yaw>(Math.abs(rate)>0.2 ? TWIST : 0.15) || far>APART; })
        .sort((a,b)=>Math.abs(rate)>0.2 ? (rate>0 ? 1 : -1)*(a==='left' ? -1 : 1) : off(b)[1]-off(a)[1]);
      if (first) Object.assign(feet[first],{ from:feet[first].at,t:0 });
    }
    const now = {};
    for (const side in feet) {
      const foot = feet[side]; let at = foot.at, lift = 0;
      if (foot.t<1) { foot.to = turned(homes[side],ahead); const k = foot.t*foot.t*(3-2*foot.t); at = between(foot.from,foot.to,k); lift = LIFT*Math.sin(Math.PI*foot.t)**2; }
      // No leg twists further than this: whoever is spun round faster slides.
      const twist = wrap(at[2]-heading); if (Math.abs(twist)>MOST) { at = turned(at,Math.sign(twist)*MOST-twist); if (foot.t===1) foot.at = at; }
      now[side] = [...turned(at,-heading),lift]; now[side][2] = wrap(now[side][2]);
    }
    return now;
  };
}
