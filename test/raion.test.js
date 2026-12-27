import { trolleyAt, carsAt, ROUND, STOP, REACH } from '../world/timetable.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { readCharacter, updateCharacter, serializeCharacter, parseCharacter, JACKETS, TOPS, BOTTOMS, FOOTWEAR, HATS, HAIR_STYLES } from '../character/character.js';
import { OUTSOLE, gaitPose, pivotHeight, outflow, idlePose, runningBreath } from '../character/runner-stride.js';
import { strideRate } from '../character/cadence.js';
import { WEATHERS, airOf, ease } from '../world/weather.js';
import { mixOf, thunderAt, footing, voiceGain, lips, picked, STATIONS } from '../world/sound.js';
import { pushOut, freeWay } from '../world/solid.js';
import { moodOf, attend, express, plainly } from '../mood.js';
import { perform, changing, low } from '../character/acts.js';
import { stepWalker, steer, headFor, aside, chase, closeUp, twoShot, ahead, trail, WALK, JOG } from '../walk.js';
import { FIRST, stranger } from '../people.js';
import places from '../world/places.js';

test('outfits survive saving, and unknown clothes fall back to known ones',()=>{
  for (const look of [FIRST,...places.people.map(p=>p.look)]) {
    const read = readCharacter(look);
    for (const [key,v] of Object.entries(look)) if (typeof v!=='object') assert.equal(read[key],v,key);
    assert.deepEqual(parseCharacter(serializeCharacter(read)),read);
  }
  const odd = readCharacter({ jacket:'cape',top:7,bottom:null,shoes:'red' });
  assert.deepEqual([odd.jacket,odd.top,odd.bottom,odd.shoes],['denim','striped shirt','jeans','#dcd6c8']);
  assert.equal(updateCharacter(FIRST,{ jacket:'none' }).trousers,FIRST.trousers);
});

test('a stranger only wears things that exist',()=>{
  let s = 5; const random = () => (s = s*16807%2147483647)/2147483647;
  for (let i=0;i<300;i++) {
    const look = stranger(random), read = readCharacter(look);
    for (const key of ['hat','hatColour','jacket','jacketColour','top','shirt','bottom','trousers','footwear','shoes','hairStyle','beard','iris','height','skin']) assert.equal(read[key],look[key],key);
    assert.equal(stranger(random,false).body,'male');
    assert.deepEqual(Object.keys(look.face).filter(k=>read.face[k]!==look.face[k]),[]);
    if (look.hair==='#b9b3ab') assert.ok(look.face.age>=45,'nobody is grey at twenty');
  }
  assert.ok(JACKETS.length && TOPS.length && BOTTOMS.length && FOOTWEAR.length);
});

test('walking keeps a foot on the ground, never sinks and never overstretches a leg',()=>{
  for (const speed of [0.4,0.9,WALK,1.7]) {
    const rate = strideRate(speed);
    for (let i=0;i<200;i++) {
      const p = i/200, pose = gaitPose(p,speed,1,1,1), next = gaitPose(p+0.001,speed,1,1,1);
      for (const side of ['left','right']) {
        const a = pose[side], b = next[side], reach = Math.hypot(a.y-a.hipY,a.z-a.hipZ);
        assert.ok(reach<=0.8901,`leg ${reach} at ${speed}, ${p}`);
        assert.ok(a.y>0.0955,`ankle ${a.y} at ${speed}, ${p}`);
        // Whatever part of the sole is down, heel, flat or toe, travels backwards exactly as fast as the body goes forwards.
        const at = ({ y,z,pitch },[toe,lift]) => { const c = Math.cos(pitch), s = Math.sin(pitch), d = lift/1000-0.096; return [y+d*c-toe/1000*s,z+d*s+toe/1000*c]; };
        const lowest = foot => OUTSOLE.reduce((low,point)=>at(foot,point)[0]<at(foot,low)[0] ? point : low), down = lowest(a);
        if (a.t<0.6 && b.t>a.t && down===lowest(b)) assert.ok(Math.abs((at(b,down)[1]-at(a,down)[1])/(0.001/rate)-speed)<0.05*speed,`slip at ${speed}, ${a.t}`);
        assert.ok(Math.hypot(b.y-a.y,b.z-a.z)<0.02,'no jumps');
      }
      assert.ok(pose.left.t<0.62 || pose.right.t<0.62);
    }
    // Upright, not crouching: the standing leg is nearly straight, and the shoe clears the ground as the knee folds past it.
    const bend = ({ y,z,hipY,hipZ }) => 2*Math.acos(Math.min(1,Math.hypot(y-hipY,z-hipZ)/0.89))*180/Math.PI;
    assert.ok(bend(gaitPose(0.35,speed,1,1,1).left)<20,`crouches at ${speed}`); assert.ok(speed<0.7 || bend(gaitPose(0.74,speed,1,1,1).left)>45,`stiff knee at ${speed}`);
    // As the other heel lands, this leg trails behind the hip instead of folding under it.
    const last = gaitPose(0.499,speed,1,1,1).left; assert.ok(bend(last)<22,`folds before the step at ${speed}`); assert.ok(speed<WALK || Math.atan2(last.kneeZ-last.hipZ,last.hipY-last.kneeY)>0.17,`no push-off at ${speed}`);
    for (let p=0;p<1;p+=0.01) { const { y,pitch } = gaitPose(p,speed,1,1,1).left; assert.ok(y-pivotHeight(-pitch)>-0.007,`through the ground at ${speed}, ${p}`); }
  }
});

test('the old and whoever sneaks keep a foot on the ground as well, where it is, and the leg reaches it',()=>{
  for (const [speed,quick,sneak] of [[0.4,1.5,0],[0.6,1.45,0],[0.95,1.2,0],[0.5,1.27,1],[0.75,1.27,1],[1.1,1.27,1]]) for (let i=0;i<200;i++) {
    const p = i/200, pose = gaitPose(p,speed,1,1,1,quick,sneak), next = gaitPose(p+0.001,speed,1,1,1,quick,sneak), way = speed*0.001/strideRate(speed,quick);
    for (const side of ['left','right']) {
      const a = pose[side], b = next[side], bend = 2*Math.acos(Math.min(1,Math.hypot(a.y-a.hipY,a.z-a.hipZ)/0.89))*180/Math.PI; assert.ok(Math.hypot(a.y-a.hipY,a.z-a.hipZ)<0.8901 && a.y>0.0955,`${side} at ${speed}, ${p}`);
      if (a.t>0.05 && a.t<0.3 && !a.pitch && !b.pitch) assert.ok(Math.abs(b.z-a.z-way)<0.05*way,`slides at ${speed}, ${a.t}`);
      if (sneak && speed>0.7 && a.t>0.1 && a.t<0.5) assert.ok(bend>25,`stands up at ${speed}: ${bend}`); assert.ok(Math.hypot(b.y-a.y,b.z-a.z)<0.02,'no jumps');
    }
  }
});

test('a walk moves as recorded: the hips drop, sway and sink, the chest stays quieter, both sides alike',async ()=>{
  const { carriage } = await import('../character/posture.js'), at = Array.from({ length:100 },(_,i)=>carriage({ phase:i/100,speed:WALK,seconds:1 },1,1));
  const span = read => { const all = at.map(read), most = Math.max(...all), least = Math.min(...all); return [most-least,most+least]; };
  const [roll,rolled] = span(c=>c.roll), [tilt,tilted] = span(c=>c.gait.tilt), [sway,swayed] = span(c=>c.gait.sway), [sink] = span(c=>c.gait.hip);
  assert.ok(tilt>0.17 && sway>0.05 && sink>0.03 && sink<0.06,`stiff hips: ${[tilt,sway,sink]}`); assert.ok(roll>0.05 && roll<tilt/2,`chest ${roll}`);
  assert.ok(Math.max(...[rolled,tilted,swayed].map(Math.abs))<0.01,'lopsided');
  // While the left foot carries, the hips are over it and the right one hangs.
  assert.ok(at[35].gait.tilt<-0.03 && at[35].gait.sway<-0.02);
  for (let i=0;i<100;i++) assert.ok(Math.abs(at[i].gait.hip-at[(i+1)%100].gait.hip)<0.005,`the hips jump at ${i}`);
});

test('a run moves as recorded: both feet leave the ground, the knee folds and lands bent, and the foot on the ground stays there',()=>{
  const bend = ({ hipY,hipZ,kneeY,kneeZ,y,z }) => (Math.atan2(hipZ-kneeZ,hipY-kneeY)-Math.atan2(kneeZ-z,kneeY-y))*180/Math.PI;
  for (const speed of [2.6,3.6,4.5,4.8]) for (const scale of [0.93,1.05]) {
    const at = p => gaitPose(p,speed,scale,1,1), { stance,rate } = at(0), knees = Array.from({ length:100 },(_,i)=>bend(at(i/100).left)), stride = speed/(rate*scale);
    assert.ok(stance<0.5 && Math.max(...knees)>65 && Math.max(...knees)<130 && Math.min(...knees)>1 && knees[0]>15,`${speed}: ${Math.min(...knees)} to ${Math.max(...knees)}, lands at ${knees[0]}`);
    for (let p=0;p<1;p+=0.01) {
      const { left:{ y,pitch } } = at(p); assert.ok(y-pivotHeight(-pitch)>-0.008,`through the ground at ${speed}, ${p}`);
      const [a,b,c] = [0,1,2].map(i=>bend(at(p+0.002*i).left)); assert.ok(Math.abs(a-2*b+c)<0.9,`the knee jerks at ${speed}, ${p}`);
    }
    // While the foot is flat it goes back under the body as fast as the body goes forwards.
    const [a,b] = [0.1,0.14].map(p=>at(p).left.z); assert.ok(Math.abs((b-a)/(0.04*stride)-1)<0.25,`slides at ${speed}: ${(b-a)/(0.04*stride)}`);
  }
});

test('nobody walks through walls',()=>{
  const box = { x:2,z:-3,w:4,d:2,turn:0.7,tall:true }, post = { x:-1,z:0,r:0.2 };
  for (let i=0;i<400;i++) {
    const x = -4+8*((i*37)%101)/101, z = -7+9*((i*53)%97)/97, [a,b] = pushOut([box,post],x,z,0.3);
    const c = Math.cos(0.7), n = Math.sin(0.7), dx = a-2, dz = b+3, u = Math.max(0,Math.abs(c*dx-n*dz)-2), v = Math.max(0,Math.abs(n*dx+c*dz)-1);
    assert.ok(Math.hypot(u,v)>0.299,`${x},${z}`); assert.ok(Math.hypot(a+1,b)>0.499);
  }
  assert.deepEqual(pushOut([box,post],9,9,0.3),[9,9]);
  // Straight at a wall: stops in front of it.
  const wall = { x:0,z:-5,w:20,d:2,turn:0,tall:true }, who = { x:0,z:0,heading:0,speed:0 };
  for (let i=0;i<600;i++) stepWalker(who,1/60,{ aim:[0,1],yaw:0,jog:true,solids:[wall],yard:{ left:-9,right:9,far:-30,near:9 } });
  assert.ok(Math.abs(who.z+3.72)<0.01 && who.speed<0.3);
});

test('hands pass from one thing to the next without a jump, and a bench is reached little by little',()=>{
  // Every act of the walk home, in the order it happens there. An arm that only one of the two needs comes from its own swing and goes back to it.
  const hands = {}, arm = play => ['left','right'].map(side=>play[side] ? play[side].slice(0,8).map(v=>v*(play[side][8] ?? 1)) : Array(8).fill(0)); let last;
  for (const act of ['bag','escort','hooked','telling','hooked','free','bag']) for (let i=0;i<60;i++) {
    const now = arm(perform(changing(hands,act,1/60),3,'male')); if (last) now.flat().forEach((v,k)=>assert.ok(Math.abs(v-last.flat()[k])<0.12,`${act}: ${v} after ${last.flat()[k]}`)); last = now;
  }
  const sits = [0,0.5,1].map(sit=>perform({ sit,bag:true },0,'male')); const [,half] = sits.map(play=>play.low.sink); assert.ok(sits[0].low.sink<0.01 && half>0.2 && half<0.9 && sits[2].low.sink>0.999); assert.ok(sits[1].lean<-0.3 && Math.abs(sits[2].lean)<0.15,'one leans forward on the way down'); assert.ok(low('sit'));
});

test('a head turns to whoever it is told to look at and back, and only an open mouth moves the jaw',()=>{
  const one = plainly(); let heed; for (let i=0;i<120;i++) heed = attend(one,[-1,0.2],1/60); assert.ok(Math.abs(heed[0]+1)<0.01 && heed[1]>0.99);
  for (let i=0;i<240;i++) heed = attend(one,null,1/60); assert.ok(heed[1]<0.01);
  let face; for (let i=0;i<30;i++) face = express(one,1/60,{ lips:[0.8,0.5] }); assert.ok(face.jaw>0.75); for (let i=0;i<60;i++) face = express(one,1/60); assert.ok(face.jaw<0.01);
});

test('two who walk side by side go round whoever stands in their way, and still arrive',()=>{
  const goal = { x:0,z:-14,turn:0 }, yard = { left:-20,right:20,far:-20,near:9 };
  for (const at of [-0.6,0,0.3,0.6,1.2]) {
    const solids = [{ x:at,z:-5,r:0.26 },{ x:at-0.8,z:-9,r:0.3 }], who = { x:0,z:0,heading:0,speed:0,height:0 }; let there = false;
    for (let i=0;i<1800 && !there;i++) {
      const mate = [who.x+0.62*Math.cos(who.heading),who.z-0.62*Math.sin(who.heading)], far = Math.hypot(who.x,who.z+14), to = Math.atan2(who.x,who.z+14)+aside(solids,{ x:who.x+0.31,z:who.z },goal,0.69);
      for (const s of solids) for (const [x,z] of [[who.x,who.z],mate]) assert.ok(Math.hypot(x-s.x,z-s.z)>s.r+0.2,`${at}: ${x},${z}`);
      there = headFor(who,1/30,[{ ...goal,x:who.x-Math.sin(to)*far,z:who.z-Math.cos(to)*far }],{ pace:0.85,solids,yard });
    }
    assert.ok(there,`${at}`);
  }
  assert.equal(aside([{ x:3,z:-5,r:0.3 }],{ x:0,z:0 },goal,0.69),0);
});

test('the keys walk, jog and stop',()=>{
  const who = { x:0,z:0,heading:0,speed:0 }, options = { solids:[],yard:{ left:-99,right:99,far:-99,near:99 },yaw:0 };
  assert.deepEqual(steer(new Set(['KeyW','ArrowUp','Shift'])),[0,1]); assert.deepEqual(steer(new Set(['KeyA','KeyD'])),[0,0]);
  for (let i=0;i<180;i++) stepWalker(who,1/60,{ ...options,aim:steer(new Set(['KeyD'])) });
  assert.ok(who.x>2.5 && Math.abs(who.speed-WALK)<0.05,'walks to the right');
  for (let i=0;i<120;i++) stepWalker(who,1/60,{ ...options,aim:[0,1],jog:true });
  assert.ok(Math.abs(who.speed-JOG)<0.05); for (let i=0;i<90;i++) stepWalker(who,1/60,{ ...options,aim:[0,0] });
  assert.equal(who.speed,0);
});

test('turning back is quick and tight, and the camera comes round behind the walker',()=>{
  const who = { x:0,z:0,heading:0,speed:WALK }, options = { solids:[],yard:{ left:-99,right:99,far:-99,near:99 } }; let wide = 0;
  for (let i=0;i<30;i++) { stepWalker(who,1/60,{ ...options,aim:[0,-1.001],yaw:0.01 }); wide = Math.max(wide,Math.abs(who.x)); }
  assert.ok(wide<0.2 && Math.cos(who.heading)<-0.99,`${wide} ${who.heading}`);
  let yaw = 0; const right = { heading:-Math.PI/2,speed:WALK }; for (let i=0;i<360;i++) yaw = trail(yaw,right,1/60); assert.ok(Math.abs(yaw+Math.PI/2)<0.05);
  assert.equal(trail(0.3,{ heading:2,speed:0 },1),0.3); assert.ok(trail(0,{ heading:1.5,speed:0 },0.1,1)>0.1,'at eye level a wall does not stop the view'); assert.ok(Math.abs(trail(0,{ heading:Math.PI,speed:WALK },1))<1e-9,'and does not spin when walked towards');
});

test('the camera stops at a wall behind the walker',()=>{
  const wall = { x:0,z:3,w:30,d:1,turn:0,tall:true };
  assert.equal(freeWay([],0,0,0,5),1); assert.ok(Math.abs(freeWay([wall],0,0,0,5,0)-0.5)<1e-9);
  assert.ok(chase({ x:0,z:0 },0,0.1,3.3,[wall]).eye[2]<2.4); assert.ok(chase({ x:0,z:0 },0,0.1,3.3,[]).eye[2]>3.2);
});

test('a talk is seen from the front, from where nobody and nothing is in the way',()=>{
  // Whoever looks along -z is seen from there, a little from the side, and stands right of the middle.
  const who = { x:2,z:1 }, self = { ...who,r:0.26 }, far = ({ eye }) => Math.hypot(eye[0],eye[2]), free = closeUp(who,0,[self],1);
  assert.ok(free.eye[2]<-1.2 && free.eye[0]<0 && Math.abs(far(free)-1.35)<1e-9 && free.target[0]>0,JSON.stringify(free));
  // Seen from there, x grows to the left.
  const friend = { x:who.x+free.eye[0],z:who.z+free.eye[2],r:0.26 }, other = closeUp(who,0,[self,friend],1);
  assert.ok(Math.hypot(who.x+other.eye[0]-friend.x,who.z+other.eye[2]-friend.z)>0.4,'not inside a friend');
  assert.ok(who.z+closeUp(who,0,[{ x:2,z:-0.2,w:9,d:0.6,turn:0,tall:true }],1).eye[2]>0.1,'before the wall');
});

test('two who talk to each other are both in the picture, right of the middle, seen from where the hero is',()=>{
  const width = 1.2, two = [{ x:9.2,z:-27 },{ x:9.2,z:-26 }];
  for (const hero of [{ x:6.5,z:-29 },{ x:12,z:-24 }]) for (const [p,q] of [two,[...two].reverse()]) {
    const { eye,target } = twoShot(p,q,hero,two.map(o=>({ ...o,r:0.26 })),width), mid = [9.2,-26.5], dir = [target[0]-eye[0],target[2]-eye[2]], d = Math.hypot(...dir); assert.ok(eye[0]*(hero.x-9.2)>0);
    for (const o of two) { const dx = o.x-mid[0]-eye[0], dz = o.z-mid[1]-eye[2], ahead = (dx*dir[0]+dz*dir[1])/d, right = (dz*dir[0]-dx*dir[1])/d/ahead/width*2; assert.ok(right>-0.45 && right<0.95,`at ${right.toFixed(2)}`); }
  }
});

test('whoever speaks to somebody beside them turns so far that the head can do the rest',()=>{
  for (let i=0;i<=24;i++) { const at = { x:1,z:2 }, to = { x:1,z:3 }, a = i/24*Math.PI, f = ahead(at,to,{ x:1+3*Math.sin(a),z:2+3*Math.cos(a) }); assert.ok(Math.abs(Math.atan2(f.x-at.x,f.z-at.z))<0.9); }
});

test('lips open with a loud vowel, spread for i and stay round for u',()=>{
  const step = 43, voice = peaks => Uint8Array.from({ length:512 },(_,i)=>peaks.reduce((most,[at,loud])=>Math.max(most,loud-Math.abs(i*step-at)/12),0));
  const [a,i,u,hush] = [[[800,230],[1300,210]],[[300,230],[2400,220]],[[300,230],[800,190]],[]].map(p=>lips(voice(p),step));
  assert.ok(a[0]>i[0] && a[0]>0.4,`${a} ${i}`); assert.ok(i[1]>u[1],`${i} ${u}`); assert.equal(hush[0],0);
  for (const v of [a,i,u,hush].flat()) assert.ok(v>=0 && v<=1);
});

test('every way to say a line has a face',()=>{
  for (const { name,talk = [] } of places.people) for (const { tone,by } of talk) if (tone && !places.people.some(p=>p.unseen && p.name===by)) assert.ok(moodOf(tone),`${name}: add a word of "${tone}" to mood.js`);
  assert.deepEqual(moodOf('whispering, nervous'),moodOf('nervous')); assert.equal(moodOf(undefined),null);
});

test('the page only loads files that match their hashes, and every texture is credited',()=>{
  const map = JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for (const path of Object.values(map.imports)) assert.ok(map.integrity[path],path);
  for (const [path,hash] of Object.entries(map.integrity)) assert.equal('sha384-'+createHash('sha384').update(readFileSync(path)).digest('base64'),hash,path);
  const credits = readFileSync('textures/README.md','utf8');
  for (const file of readdirSync('textures').filter(f=>f!=='README.md')) assert.ok(credits.includes(file),file);
});

test('every recording is there and credited, and nothing else lies around',()=>{
  const names = JSON.parse(readFileSync('world/sound.js','utf8').match(/FILES = (\[.*?\])/)[1].replaceAll("'",'"')).map(n=>n+'.mp3'), credits = readFileSync('sounds/README.md','utf8');
  assert.deepEqual(readdirSync('sounds').filter(f=>f!=='README.md' && f!=='talk').sort(),names.sort());
  for (const file of names) assert.ok(credits.includes('`'+file+'`'),file);
});

test('between two stations there is static, and the waltz only when a station fails or never comes',()=>{
  const on = { error:null,paused:false,readyState:4 }, off = { ...on,readyState:1 };
  assert.deepEqual([picked(on,0.5,0),picked(on,2,0),picked(off,2,2),picked(off,9,6.1),picked({ ...on,paused:true },2,0),picked({ ...off,error:{ code:4 } },2,2)],['static','station','static','waltz','waltz','waltz']);
  // The published game is served over https, and there a browser plays nothing that is not.
  for (const { name,at,stream } of STATIONS) assert.ok(name && stream.startsWith('https://') && at>0.05 && at<0.95,name);
  assert.equal(new Set(STATIONS.map(s=>s.at)).size,STATIONS.length);
});

test('a quiet voice is turned up and a loud one down, but never past its peaks',()=>{
  const near = (a,b) => assert.ok(Math.abs(a-b)<1e-6,`${a} is not ${b}`), flat = v => new Float32Array(100).fill(v);
  near(voiceGain(flat(0.04)),2); near(voiceGain(flat(0.1)),0.8); near(voiceGain(flat(0.001)),4); assert.equal(voiceGain(flat(0)),1);
  const click = flat(0.02); click[3] = 0.5; assert.ok(voiceGain(click)*0.5<=1.000001);
});

test('every weather and hour has its own sound',()=>{
  const at = (kind,dusk = 0) => { const air = airOf(kind); return mixOf(air,dusk,Math.min(1,air.wind*1.17)); };
  for (const { kind } of WEATHERS) for (const dusk of [0,0.5,1]) for (const [key,v] of Object.entries(at(kind,dusk))) assert.ok(v>=0 && (v<=1 || ['dull','crow','sparrow','pigeon'].includes(key)),`${kind} ${key} ${v}`);
  assert.ok(at('storm').rain>at('rain').rain && at('rain').rain>0 && at('overcast').rain===0 && at('snow').rain===0);
  assert.ok(at('storm').wind>at('clear').wind && at('storm').leaves>at('fog').leaves);
  assert.ok(at('snow').dull<4000 && at('snow').street<at('overcast').street);
  for (const kind of ['rain','storm']) assert.equal(at(kind).children,0); for (const key of ['children','crow','sparrow','pigeon']) assert.equal(at('clear',1)[key],0);
  const near = thunderAt(250), far = thunderAt(1900); assert.ok(near.wait<1 && far.wait>5 && near.loud>far.loud && far.loud>0.3 && near.bright>5*far.bright);
});

test('the trolleybus stops at its stop and never jumps',()=>{
  let last = null, waited = 0;
  for (let t=0;t<ROUND*2;t+=0.05) {
    const now = trolleyAt(t);
    if (now && last) assert.ok(last[0]-now[0]>=-1e-9 && last[0]-now[0]<=0.4501,`jumps at ${t}`);
    if (now?.[1]===0) { assert.equal(now[0],STOP); waited += 0.05; }
    last = now;
  }
  assert.ok(waited>17 && waited<19);
});

test('the cars keep to their lanes, never jump, and never meet the trolleybus where one can see it',()=>{
  const last = [null,null], seen = [0,0], step = 0.05;
  for (let t=0;t<ROUND*40;t+=step) carsAt(t).forEach((car,i)=>{
    const before = last[i]; last[i] = car;
    if (!car) { if (before) assert.ok(Math.abs(before.x)>REACH-1,`vanishes at ${t}`); return; }
    if (before) assert.ok(Math.abs(car.x-before.x-car.speed*step)<1e-6 && car.kind===before.kind,`jumps at ${t}`); else { seen[i]++; assert.ok(Math.abs(car.x)>REACH-1,`appears at ${t}`); }
    assert.ok(car.kind>=0 && car.kind<1 && (car.speed>0)===(car.z>49)); const bus = trolleyAt(t);
    if (bus && Math.abs(car.x)<100) assert.ok(Math.abs(bus[0]-car.x)>12,`beside the trolleybus at ${t}`);
  });
  assert.ok(seen.every(n=>n>12 && n<36),seen.join());
});

test('the quick ways to smooth cloth and to tie it to the body give what the plain ones give',async()=>{
  registerHooks({ resolve:(name,context,next)=>next(name==='three' ? new URL('../vendor/three-0.184.0/build/three.module.js',import.meta.url).href : name,context) });
  const { relax } = await import('../character/human-body.js'), { nearest } = await import('../character/wardrobe.js');
  let s = 11; const random = () => (s = s*16807%2147483647)/2147483647, some = (n,make) => Array.from({ length:n },make);
  // Few different heights, so that many points are equally far.
  const n = 400, position = Float32Array.from(some(3*n,()=>Math.round(random()*12)/20)), use = Uint8Array.from(some(n,()=>random()<0.7)), four = nearest({ position,use });
  for (let k=0;k<200;k++) {
    const p = some(3,()=>Math.fround(random()*0.8-0.1));
    const all = some(n,(_,i)=>[(position[3*i]-p[0])**2+(position[3*i+1]-p[1])**2+(position[3*i+2]-p[2])**2,i]).filter(([,i])=>use[i]);
    assert.deepEqual(four(...p),all.sort((a,b)=>a[0]-b[0] || a[1]-b[1]).slice(0,4));
  }
  const rings = some(n,(_,i)=>i ? some(Math.floor(random()*7),()=>Math.floor(random()*n)) : []), hold = some(n,random);
  for (const size of [1,3]) {
    const values = Float32Array.from(some(size*n,random)); let plain = values;
    for (let pass=0;pass<3;pass++) plain = plain.map((v,at,from)=>{ const i = Math.floor(at/size), ring = rings[i]; return ring.length ? v+hold[i]*0.5*(ring.reduce((sum,j)=>sum+from[size*j+at%size],0)/ring.length-v) : v; });
    assert.deepEqual(relax(values,size,rings,3,hold),plain);
  }
});

test('every hairstyle is whole, and its loose layers stay close to the head',async()=>{
  registerHooks({ resolve:(name,context,next)=>next(name==='three' ? new URL('../vendor/three-0.184.0/build/three.module.js',import.meta.url).href : name,context) });
  const { hairGeometry, longGrain } = await import('../character/runner-hair.js'), { hairPiece, joinNormals, section } = await import('../character/runner-head.js');
  const tint = { r:1,g:1,b:1 };
  for (const style of HAIR_STYLES.filter(s=>s!=='shaved')) {
    for (const g of [hairGeometry(style,false,216,40,tint,section,joinNormals),hairPiece(style,false,true)?.geometry]) {
      if (!g) continue;
      const count = g.attributes.position.count;
      for (const [name,a] of Object.entries(g.attributes)) { assert.equal(a.count,count,`${style} ${name}`); assert.ok(a.array.every(Number.isFinite),`${style} ${name}`); }
      assert.ok(g.index.array.every(i=>i<count),style);
      assert.ok(g.attributes.position.array.every(v=>Math.abs(v)<0.3),style);
    }
  }
  // Loose hair stays put at the ears, moves more towards its ends and never swings into the back.
  const { swayShapes, lockShapes } = await import('../character/human-hair.js'), { carriage } = await import('../character/posture.js');
  const [side,back] = swayShapes([0,0,0.1, 0,-0.15,0.1, 0,-0.35,0.1]);
  assert.equal(side[0],0); assert.ok(side[3]>0 && side[6]>2*side[3] && side[6]<0.1);
  for (const speed of [0,1.3,3]) for (let phase=0;phase<1;phase+=0.05) assert.ok(carriage({ phase,speed,seconds:phase },1,0.09).loose[1]*back[8]>-0.002,`${speed} ${phase}`);
  // A lock beside the face swings away from the cheek, on either side, and never into it.
  const [sway,,out] = lockShapes([0.08,0,0, 0.08,-0.12,0, -0.08,-0.12,0]);
  assert.equal(sway[0],0); for (const s of [-1,-0.4,0.4,1]) for (const [i,away] of [[3,1],[6,-1]]) { const x = away*(s*sway[i]+Math.abs(s)*out[i]); assert.ok(s*away>0 ? x>0.005*Math.abs(s) : Math.abs(x)<1e-6,`${s} ${away}`); }
  // The strands run on across the parting and down the middle of the back.
  for (const z of [-60,0,40,90]) for (const y of [20,70,110]) assert.ok(Math.abs(longGrain(12.9,y,z,true)[0]-longGrain(13.1,y,z,true)[0])<0.02,`${y} ${z}`);
});

test('everything one can wear is whole and stays on the body',async()=>{
  registerHooks({ resolve:(name,context,next)=>next(name==='three' ? new URL('../vendor/three-0.184.0/build/three.module.js',import.meta.url).href : name,context) });
  const { reference } = await import('../character/human-model.js'), { sewOutfit,foldRegion,SAME } = await import('../character/wardrobe.js'), { default:folds } = await import('../character/folds.js'), { hatShapes } = await import('../character/hats.js');
  for (const sex of ['male','female']) for (const [i,jacket] of JACKETS.entries()) {
    // Every top and every bottom comes round under some jacket.
    const wear = { jacket,top:TOPS[i%TOPS.length],bottom:BOTTOMS[i%BOTTOMS.length] }, name = [sex,...Object.values(wear)].join(), base = reference(sex), steps = sewOutfit(sex,base,base.bones,wear);
    let step; do step = steps.next(); while (!step.done);
    assert.equal(step.value.layers.some(layer=>layer.name==="jacket"), jacket!=="none", name);
    for (const { position,cut } of step.value.layers) {
      assert.ok(position.every(Number.isFinite) && cut.every(Number.isFinite),name);
      assert.ok(position.every((v,k)=>cut[Math.floor(k/3)]<0 || Math.abs(v-base.skin.position[k])<0.12),name);
    }
    for (const { position,edge,index } of step.value.extras) assert.ok(position.every(v=>Math.abs(v)<1) && edge.every(Number.isFinite) && index.every(k=>k<edge.length),name);
  }
  // The folds were made for these very bodies. After a change to a body or a cut: node tools/cloth-folds.mjs
  for (const sex of ['male','female']) for (const kind of ['tee','sailor','shirt','sweater',...JACKETS.filter(j=>j!=='none' && !SAME[j]),'jeans','trousers','track pants']) {
    const base = reference(sex); assert.equal(atob(folds[`${kind} ${sex}`] ?? '').length,foldRegion(base.limbs,base.skin.position,/jeans|trousers|pants/.test(kind)).length,`${kind} ${sex}`);
  }
  // The thinnest jacket still lies over each top, all the way round.
  for (const sex of ['male','female']) for (const top of TOPS) {
    const base = reference(sex), { position:P,normal:N } = base.skin, steps = sewOutfit(sex,base,base.bones,{ jacket:'denim',top,bottom:'jeans' });
    let step; do step = steps.next(); while (!step.done);
    const [,under,over] = step.value.layers;
    // Deeper inside than this the top is not drawn.
    for (let i=0;i<over.cut.length;i++) if (over.cut[i]>0.004 && over.cut[i]<=0.12 && under.cut[i]>0.004 && P[3*i+1]>-0.1) {
      const gap = [0,1,2].reduce((sum,k)=>sum+(over.position[3*i+k]-under.position[3*i+k])*N[3*i+k],0); assert.ok(gap>=0,`${sex} ${top} ${gap}`);
    }
  }
  for (const hat of HATS) {
    const shapes = hatShapes(hat); assert.equal(shapes.length>0,hat!=='none',hat);
    for (const [,g] of shapes) assert.ok(g.attributes.position.array.every(v=>Math.abs(v)<0.25),hat);
  }
});

test('every weather keeps its values in range, and one turns into another without overshooting',()=>{
  for (const { kind } of WEATHERS) for (const [key,v] of Object.entries(airOf(kind))) assert.ok(v>=0 && v<=1,`${kind} ${key} ${v}`);
  assert.deepEqual(airOf('hail'),airOf('overcast')); assert.equal(airOf('overcast').wet,0.5);
  assert.ok(airOf('storm').rain>airOf('rain').rain && airOf('rain').snow===0 && airOf('snow').rain===0 && airOf('snow').snow>0.7);
  const air = airOf('clear'), goal = airOf('storm'); let steps = 0;
  while (ease(air,goal,0.03)) { assert.ok(++steps<40); for (const key in goal) assert.ok(air[key]<=1 && air[key]>=0); }
  assert.deepEqual(air,goal);
});

test('the power goes one stairwell at a time, then everywhere, and always comes back',async()=>{
  const { powerAt, ROUND, STREET, STAIRS, SHOP, CITY, DEAD, FAILING, LINES } = await import('../world/power.js');
  for (let t=0;t<ROUND*3;t+=0.5) for (const calm of [false,true]) { const p = powerAt(t,calm); assert.equal(p.length,LINES); assert.ok(p.every(v=>v>=-1 && v<=1),`${t}`); assert.equal(p[DEAD],0); assert.ok(p[FAILING]>=0); }
  for (let r=0;r<3;r++) {
    const out = t => powerAt(r*ROUND+t).slice(STAIRS,SHOP).filter(v=>v<=0).length;
    assert.deepEqual([0,43,55,100,200].map(out),[0,1,2,12,0]); const dark = powerAt(r*ROUND+100); assert.ok(dark[STREET]<0 && dark[CITY]<0 && dark[SHOP]<0);
  }
});

test('a step sounds like the ground under it',()=>{
  assert.equal(footing([1,0,0],true,0),'stone'); assert.equal(footing([0,0,1],false,0),'stone'); assert.equal(footing([0,1,0],false,0),'earth');
  assert.equal(footing([0,0,0],true,0),'leaves'); assert.equal(footing([1,0,0],false,0.8),'snow');
});

test('breath leaves the mouth only while the chest sinks',()=>{
  for (let i=0;i<200;i++) {
    const seconds = 0.1+i*0.05, phase = i*0.01, e = 1e-3;
    assert.equal(outflow({ seconds,phase,speed:0 })>1e-9,idlePose(seconds+e,0).breath<idlePose(seconds-e,0).breath,`rest ${seconds}`);
    if (i%100) assert.equal(outflow({ seconds,phase,speed:1.35 })>1e-9,runningBreath(phase+e,1,0,0).lift<runningBreath(phase-e,1,0,0).lift,`steps ${phase}`);
  }
});

test('the character editor has a Romanian word for everything one can choose',async ()=>{
  const c = await import('../character/character.js'), { WORDS } = await import('../character/character-editor.js');
  const lists = [c.BODIES,c.BUILDS,c.HAIR_STYLES,c.BEARDS,c.BODY_HAIR,JACKETS,TOPS,BOTTOMS,FOOTWEAR,HATS,...[c.SHAPE_LIMITS,c.IRIS,c.FACE_PRESETS,c.FACE_GROUPS,c.COMPLEXIONS,c.COMPLEXIONS.natural].map(Object.keys)];
  for (const word of lists.flat()) assert.ok(WORDS[word],word);
});

test('idle blinks and breathing stay bounded',()=>{
  assert.deepEqual(idlePose(0,0),{ breath:0,blink:0 });
  assert.ok(idlePose(2.15,0).blink>0.99);
  assert.equal(idlePose(2.4,0).blink,0);
  assert.ok(idlePose(3.46,1.9).blink>0.99);
  assert.ok(idlePose(2.1,0).breath>0.99);
  assert.equal(idlePose(2.1,1.9).breath,0);
  for (const speed of [0,0.95,1.9]) for (let i=1;i<=1200;i++) {
    const { breath,blink } = idlePose(i/100,speed);
    assert.ok(Number.isFinite(breath) && breath>=0 && breath<=1);
    assert.ok(Number.isFinite(blink) && blink>=0 && blink<=1);

  }
})

test('a face is mixed from sculpted shapes: nothing moves by itself, each slider does something, and nobody is torn apart',async ()=>{
  const { moveFace,recipe,skinPlaces } = await import('../character/face-shapes.js'), { unpack } = await import('../character/human-body.js'), { default:data } = await import('../character/human-data.js'), { FACE_GROUPS } = await import('../character/runner-face.js');
  const body = unpack(data), most = mix => moveFace(mix,body.n,0.1).reduce((a,v)=>Math.max(a,Math.abs(v)),0);
  assert.equal(most({}),0);
  for (const sex of ['male','female']) for (const key of Object.values(FACE_GROUPS).flatMap(Object.keys)) for (const v of [-100,100]) {
    const mix = recipe(sex,{ [key]:v }), plain = recipe(sex,{}); assert.notDeepEqual(mix,plain,`${sex} ${key} ${v}`); assert.ok(most(mix)<0.06,`${sex} ${key} ${v}: ${most(mix)}`);
  }
  assert.ok(skinPlaces(body).every(v=>v>=0 && v<=1));
});
