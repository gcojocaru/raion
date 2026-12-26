// The Brick Game from the toy stall: its three games by their rules, and how one takes it out and puts it back.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, HIGH, MANY, WIDE, between, chosen } from '../brick-rules.js';
import { bestOf, createBrick } from '../brick.js';
import { BUTTONS, CASE } from '../brick-case.js';
import { drawPockets, pockets } from '../pockets.js';
import { withKiosks } from '../world/kiosk-goods.js';
import { BRICK, bought } from '../world/stall-goods.js';

const seeded = (n = 7) => () => (n = (n*16807)%2147483647)/2147483647, [race,snake,tanks] = GAMES;
const pen = new Proxy(function() {},{ get:(_,key)=>key===Symbol.toPrimitive ? () => 0 : pen,set:() => true,apply:() => pen });

test('there are 9999 games, and they are the same three, a level higher every round',()=>{
  assert.deepEqual([1,2,3,4,31,MANY].map(n=>[chosen(n).game.id,chosen(n).level]),[['race',1],['snake',1],['tanks',1],['race',2],['race',1],['tanks',3]]);
  for (const g of GAMES) { const cells = g.cells(g.still()); assert.ok(cells.length>10); for (const [x,y] of cells) assert.ok(Number.isInteger(x) && Number.isInteger(y) && x>=0 && x<WIDE && y<HIGH,g.id); assert.ok(g.every(g.start(20),false)<g.every(g.start(1),false)); }
});

test('in the race there is always a way past, also at the highest level, and whoever stays put hits somebody',()=>{
  for (const level of [1,8,20]) {
    const random = seeded(level+3), s = race.start(level); let row = 0;
    for (;row<3000 && !s.over;row++) { const mine = s.cars.find(c=>c.y<HIGH && c.y>5); if (mine?.lane===s.lane) race.press(s,mine.lane ? 'left' : 'right'); race.tick(s,random,false); }
    assert.equal(s.over,false,`level ${level} after ${row} rows`); assert.ok(s.passed>200 && s.score>0 && s.level===20); assert.ok(between(level)>=10);
  }
  const s = race.start(1), random = seeded(); for (let i=0;i<400 && !s.over;i++) race.tick(s,random,false); assert.ok(s.over); assert.equal(s.heard,'crash');
  // No two cars side by side, and each lane is within the edges of the road.
  for (const lane of [0,1]) { const xs = race.cells({ ...race.start(),lane,roll:0 }).filter(([x,y])=>y>=HIGH-4 && x>0 && x<WIDE-1).map(([x])=>x); assert.deepEqual([Math.min(...xs),Math.max(...xs)],lane ? [5,7] : [2,4]); }
});

test('the snake grows with what it eats, takes two quick turns, never turns back into itself, and may follow its tail',()=>{
  const random = seeded(), s = snake.start(1,random); s.food = [5,11]; snake.tick(s,random); assert.equal(s.body.length,4); assert.equal(s.score,10); assert.ok(!s.body.some(([x,y])=>x===s.food[0] && y===s.food[1]));
  s.food = [0,0]; snake.press(s,'down'); assert.equal(s.turns.length,0); snake.press(s,'left'); snake.press(s,'down'); snake.press(s,'right'); assert.equal(s.turns.length,2); snake.tick(s,random); snake.tick(s,random); assert.deepEqual(s.body[0],[4,12]); assert.equal(s.over,false);
  // Four squares in a ring go round for ever, five do not.
  const ring = { ...snake.start(),body:[[4,4],[4,5],[5,5],[5,4]],way:[0,-1],food:[0,0],turns:[[1,0]] }; snake.tick(ring,random); assert.equal(ring.over,false); assert.deepEqual(ring.body[0],[5,4]);
  const knot = { ...snake.start(),body:[[4,4],[4,5],[5,5],[5,4],[5,3]],way:[0,-1],food:[0,0],turns:[[1,0]] }; snake.tick(knot,random); assert.equal(knot.over,true);
  const wall = snake.start(1,random); wall.food = [0,0]; for (let i=0;i<13;i++) snake.tick(wall,random); assert.equal(wall.over,true);
  const full = { ...snake.start(),body:Array.from({ length:WIDE*HIGH-1 },(_,i)=>{ const y = Math.floor((i+1)/WIDE), x = (i+1)%WIDE; return [y%2 ? WIDE-1-x : x,y]; }),way:[-1,0],food:[0,0] }; assert.deepEqual(full.body[0],[1,0]); snake.tick(full,random); assert.ok(full.over && full.food===null);
});

test('a tank that comes at once can be shot, two shots are in the air at most, and three hits are the end',()=>{
  const random = seeded(), s = tanks.start(1); tanks.tick(s,random); assert.equal(s.foes.length,1); for (let i=0;i<5;i++) tanks.press(s,'fire'); assert.equal(s.shots.filter(b=>b.dy<0).length,2);
  Object.assign(s,{ foes:[{ x:4,y:3,moves:0,aims:0 }],shots:[],next:99 }); tanks.press(s,'fire'); for (let i=0;i<20 && s.foes.length;i++) tanks.tick(s,()=>0.9); assert.equal(s.score,15);
  for (let i=0;i<30;i++) for (const key of ['left','up']) tanks.press(s,key); assert.deepEqual([s.x,s.y],[1,12]); for (let i=0;i<30;i++) for (const key of ['right','down']) tanks.press(s,key); assert.deepEqual([s.x,s.y],[WIDE-2,HIGH-2]);
  const idle = tanks.start(1); let lives = 3, rows = 0; for (;rows<20000 && !idle.over;rows++) { tanks.tick(idle,random); assert.ok(idle.lives===lives || idle.lives===lives-1); lives = idle.lives; assert.ok(idle.foes.length<5); } assert.ok(idle.over && rows>100);
});

test('it is taken out of the inventory, has the keys, keeps the best score, and waits where one left it',()=>{
  const set = new Set(), saved = {}, heard = [], sound = new Proxy({},{ get:(_,key)=>what=>heard.push(key==='beep' ? what : key) }), canvas = { hidden:true,getContext:()=>pen,clientWidth:CASE[0],clientHeight:CASE[1],setPointerCapture() {} };
  globalThis.devicePixelRatio = 1; const game = { story:{ has:id=>set.has(id) },sound,store:{ get:id=>saved[id] ?? null,set:(id,v)=>{ saved[id] = v; } },mode:'walk',talking:false,held:new Set(['KeyW']),calm:{ matches:false },focus() {} }, brick = createBrick(game,canvas,seeded());
  const key = (code,more) => brick.key({ code,key:code==='Escape' ? 'Escape' : '',repeat:false,...more }), tap = code => { key(code); brick.up({ code }); };
  brick.open(); assert.equal(brick.on,false); assert.equal(key('KeyD'),false); set.add(bought(BRICK)); brick.open(); assert.equal(brick.on,true); assert.equal(canvas.hidden,false); assert.equal(game.held.size,0);
  tap('KeyA'); assert.equal(brick.state.n,MANY); tap('KeyD'); assert.equal(brick.state.n,1); tap('Space'); assert.equal(brick.state.phase,'playing'); assert.equal(key('KeyM'),false); assert.equal(key('KeyT'),true);
  // Somebody speaks to him: it is away, and later it goes on from there.
  for (let t=0;t<1;t+=0.02) brick.step(0.02); const rows = brick.state.cars[0].y; game.talking = true; brick.step(0.02); assert.equal(brick.on,false); brick.open(); assert.equal(brick.on,false); game.talking = false; brick.open(); assert.equal(brick.state.phase,'paused'); brick.step(1); assert.equal(brick.state.cars[0].y,rows); tap('Space');
  // Straight on until it is lost. The best score is kept for the next time, and nonsense in the save is nothing.
  for (let t=0;t<90 && brick.state.phase!=='over';t+=0.02) { const s = brick.state, mine = s.cars.find(c=>c.y>5 && c.y<HIGH); if (s.phase==='playing' && s.passed<3 && mine?.lane===s.lane) tap(mine.lane ? 'KeyA' : 'KeyD'); brick.step(0.02); }
  assert.equal(brick.state.phase,'over'); assert.ok(brick.state.score>=30); assert.equal(bestOf(saved['raion-brick']).race,brick.state.score); for (const bad of [null,'x','[]','{"race":"9"}','null']) assert.deepEqual(bestOf(bad),{ race:0,snake:0,tanks:0 }); assert.ok(heard.includes('crash') && heard.includes('point'));
  tap('Space'); assert.equal(brick.state.phase,'choosing'); const [,x,y] = BUTTONS.find(b=>b[0]==='right'); canvas.onpointerdown({ offsetX:x,offsetY:y,preventDefault() {} }); canvas.onpointerup(); assert.equal(brick.state.n,2);
  assert.equal(key('KeyI'),false); assert.equal(brick.on,false); brick.open(); assert.equal(key('Escape'),true); assert.equal(brick.on,false); brick.open(); set.clear(); brick.step(0.02); assert.equal(brick.on,false);
});

test('it costs more than any toy and stays in the pockets, where a button takes it out',()=>{
  const flags = withKiosks([]), flag = flags.find(f=>f.id===bought(BRICK)); assert.equal(flag.lei,-15); assert.equal(pockets(flags,new Set([flag.id])).length,1); assert.ok(!flags.some(f=>f.takes===flag.id)); assert.doesNotMatch(BRICK.name+BRICK.says,/[şţŞŢ]/); assert.equal(typeof drawPockets,'function');
});
