// The three games of the Brick Game (brick.js) on its screen of 10 by 20 squares: the race, the snake and the tanks. Only rules in here: no picture, no clock, no sound.
// Adapted from https://github.com/Coder-SACHIN28/brick-game, whose licence asks that this stays with it:
//
//   MIT License. Copyright (c) 2026 Sachin Kumar (Coder-SACHIN28)
//   Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction,
//   including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
//   furnished to do so, subject to the following conditions:
//   The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
//   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
//   NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
//   OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
//
// Changed here: two lanes instead of three that lay over each other, a snake may follow its own tail, the first tank comes at once, and the falling blocks, the advertisements and the second life are gone.
export const WIDE = 10, HIGH = 20, TOP = 20;
const picture = (...rows) => rows.flatMap((row,y)=>[...row].flatMap((c,x)=>c==='#' ? [[x-1,y]] : []));
const CAR = picture('.#.','###','.#.','#.#'), TANK = picture('.#.','###','#.#'), FOE = picture('#.#','###','.#.');
const at = (shape,x,y) => shape.map(([a,b])=>[x+a,y+b]);
// What a game has just done is in `heard`, for whoever makes the noise.
const begin = (level,more) => ({ score:0,level,over:false,heard:null,...more });
const rise = s => { if (s.level<TOP) { s.level++; s.heard = 'level'; } };

// The hero's car stands at the bottom, and the others come down the two lanes. Whoever passes a car gets something for it, and twice that at full speed.
const LANES = [3,6], MINE = HIGH-4;
export const between = level => Math.max(10,13-Math.floor(level/4));
const race = {
  id:'race',name:'CURSA',
  start:(level = 1) => begin(level,{ lane:0,cars:[],next:0,passed:0,roll:0 }),
  every:(s,fast) => Math.max(0.045,0.13-0.0045*s.level)*(fast ? 0.5 : 1),
  press(s,key) { const lane = { left:0,right:1 }[key]; if (lane===undefined || lane===s.lane) return; s.lane = lane; s.heard = 'move'; },
  tick(s,random,fast) {
    s.roll = (s.roll+1)%3; if (--s.next<=0) { s.next = between(s.level); s.cars.push({ lane:+(random()<0.5),y:-4 }); } for (const c of s.cars) c.y++;
    if (s.cars.some(c=>c.lane===s.lane && Math.abs(c.y-MINE)<4)) { s.over = true; s.heard = 'crash'; return; }
    if (s.cars[0]?.y>=HIGH) { s.cars.shift(); s.score += (fast ? 20 : 10)*s.level; s.heard = 'point'; if (++s.passed%10===0) rise(s); }
  },
  cells:s => [...Array.from({ length:HIGH },(_,y)=>y).filter(y=>(y+3-s.roll)%3).flatMap(y=>[[0,y],[WIDE-1,y]]),...at(CAR,LANES[s.lane],MINE),...s.cars.flatMap(c=>at(CAR,LANES[c.lane],c.y))],
  still:() => ({ ...race.start(),cars:[{ lane:1,y:9 },{ lane:0,y:1 }] })
};

// It grows with every bite, and four of them make it faster. The wall and its own body are the end of it.
const WAYS = { up:[0,-1],down:[0,1],left:[-1,0],right:[1,0] };
function feed(s,random) { const free = []; for (let y=0;y<HIGH;y++) for (let x=0;x<WIDE;x++) if (!s.body.some(([a,b])=>a===x && b===y)) free.push([x,y]); s.food = free[Math.floor(random()*free.length)] ?? null; }
const snake = {
  id:'snake',name:'ȘARPILI',
  start(level = 1,random = Math.random) { const s = begin(level,{ body:[[5,12],[5,13],[5,14]],way:[0,-1],turns:[],eaten:0 }); feed(s,random); return s; },
  every:(s,fast) => Math.max(0.055,0.24-0.0095*s.level)*(fast ? 0.5 : 1),
  // Two quick turns are both taken, one after the other.
  press(s,key) { const way = WAYS[key], last = s.turns.at(-1) ?? s.way; if (!way || s.turns.length>1 || way[0]===last[0] || way[1]===last[1]) return; s.turns.push(way); s.heard = 'move'; },
  tick(s,random) {
    s.way = s.turns.shift() ?? s.way; const x = s.body[0][0]+s.way[0], y = s.body[0][1]+s.way[1], eats = s.food?.[0]===x && s.food[1]===y; if (!eats) s.body.pop();
    if (x<0 || x>=WIDE || y<0 || y>=HIGH || s.body.some(([a,b])=>a===x && b===y)) { s.over = true; s.heard = 'crash'; return; }
    s.body.unshift([x,y]); if (!eats) return; s.score += 10*s.level; s.heard = 'point'; if (++s.eaten%4===0) rise(s); feed(s,random); if (!s.food) s.over = true;
  },
  // The food blinks.
  cells:(s,blink) => [...s.body,...(s.food && !blink ? [s.food] : [])],
  still:() => ({ ...snake.start(),body:[[6,6],[6,7],[6,8],[5,8],[4,8],[3,8],[3,9],[3,10],[3,11],[4,11],[5,11]],food:[6,3] })
};

// Tanks come down in three lanes and shoot. One has three lives, and loses one to a shot, to a tank that runs into them, and to one that gets past.
const DEPTH = [12,HIGH-2], ROWS = [1,4,7], touches = (a,b,reach) => Math.abs(a.x-b.x)<=reach && Math.abs(a.y-b.y)<=reach;
const tanks = {
  id:'tanks',name:'TANCURI',held:true,
  start:(level = 1) => begin(level,{ x:4,y:17,lives:3,shots:[],foes:[],next:0,down:0 }),
  every:s => Math.max(0.05,0.1-0.003*s.level),
  press(s,key) {
    if (key==='fire') { if (s.shots.filter(b=>b.dy<0).length<2) { s.shots.push({ x:s.x,y:s.y-2,dy:-1 }); s.heard = 'shot'; } return; }
    const [dx,dy] = WAYS[key] ?? [0,0], x = Math.max(1,Math.min(WIDE-2,s.x+dx)), y = Math.max(DEPTH[0],Math.min(DEPTH[1],s.y+dy)); if (x===s.x && y===s.y) return; s.x = x; s.y = y; s.heard = 'move';
  },
  tick(s,random) {
    if (--s.next<=0) { const x = ROWS[Math.floor(random()*3)]; if (s.foes.length<4 && !s.foes.some(e=>Math.abs(e.x-x)<3 && e.y<4)) { s.foes.push({ x,y:1,moves:0,aims:Math.floor(15*random()) }); s.next = Math.max(16,44-2*s.level); } }
    let hurt = false; for (const b of s.shots) {
      b.y += b.dy; const foe = b.dy<0 && s.foes.find(e=>touches(b,e,1));
      if (foe) { b.gone = foe.gone = true; s.score += 15*s.level; s.heard = 'point'; if (++s.down%6===0) rise(s); s.foes = s.foes.filter(e=>!e.gone); } else if (b.dy>0 && touches(b,s,1)) b.gone = hurt = true;
    }
    s.shots = s.shots.filter(b=>!b.gone && b.y>=0 && b.y<HIGH);
    for (const e of s.foes) {
      if (++e.moves>=Math.max(5,13-Math.floor(s.level/2))) { e.moves = 0; e.y++; } if (e.y>=HIGH-1 || touches(e,s,2)) hurt = true;
      if (++e.aims>=Math.max(14,34-s.level)) { e.aims = 0; if (random()<0.6) s.shots.push({ x:e.x,y:e.y+2,dy:1 }); }
    }
    // Everything begins again from an empty field, or one shot would cost all three.
    if (hurt) { s.heard = 'crash'; if (--s.lives<=0) { s.over = true; return; } Object.assign(s,{ x:4,y:17,shots:[],foes:[],next:8 }); }
  },
  cells:s => [...at(TANK,s.x,s.y-1),...s.foes.flatMap(e=>at(FOE,e.x,e.y-1)),...s.shots.map(b=>[b.x,b.y])],
  still:() => ({ ...tanks.start(),foes:[{ x:7,y:3 },{ x:1,y:6 }],shots:[{ x:4,y:11,dy:-1 },{ x:7,y:8,dy:1 }] })
};

export const GAMES = [race,snake,tanks], MANY = 9999;
// The 9999 games on the box: the same three over and over, and every round begins a level higher, up to ten.
export const chosen = n => ({ game:GAMES[(n-1)%3],level:1+Math.floor((n-1)/3)%10 });
