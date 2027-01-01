// Plays a little of each chapter in a Chrome of its own that nobody sees, and fails on any error. Pictures go to local/, which git ignores.
//   npm run check                              every chapter, the ride on the trolleybus to every stop, and the pages of the bazaar, the disco and Subsol
//   npm run check -- 2 "raion.view({ yaw:1 })"   only chapter 2, with some code to run before its picture; what the code returns is printed
//   npm run check -- bazaar                    only the bazaar, or `discoteca` for the disco, `subsol` for the fights, or `ride` for the trolleybus, with code too if one likes
//   npm run check -- --no-paint                for a computer without a graphics card, beside any of the above: nothing is painted until the picture
// It serves the files itself on a free port. CHROME names the program if it is not in its usual place. Only TOGETHER of them play at once, or the computer has nothing left for anything else.
import { spawn } from 'node:child_process';
import { mkdir,mkdtemp,rm,writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { PLAYABLE } from '../chapter.js';
import { toWorld } from '../world/disco-plan.js';
import { STREET } from '../world/bazaar-plan.js';
import { BOXES } from '../world/search-plan.js';
import { BEDSIDE } from '../world/flat-plan.js';
import { HOME } from '../world/stair-plan.js';
import { STOPS } from '../world/stops.js';
import { STOP } from '../world/timetable.js';
import { RIDES } from '../ride-shots.js';

const root = fileURLToPath(new URL('../',import.meta.url)), mac = process.platform==='darwin', noPaint = process.argv.includes('--no-paint'), [only,code] = process.argv.slice(2).filter(word=>word!=='--no-paint');
const program = process.env.CHROME || (mac ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const TOGETHER = 2, PLACES = ['bazaar','discoteca','subsol'], RIDE = 'ride', MOST = { 'the yard':2,'the queue':2.3,'the bazaar':2.3,'the disco':2.3,'the basement':2.3 }; // Millions of triangles in a frame. Raise one only for something that is worth it.
// Without a graphics card a frame takes about a second to paint, and every wait below runs out. With --no-paint the page does all it does otherwise, but the calls that draw do nothing until `painting`. three.js counts the triangles it sends, so the limits hold all the same, as long as the window has its usual size. The page is still slower there, so the waits are three times as long.
const UNPAINTED = `for (const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) { const all = WebGL2RenderingContext.prototype, draw = all[name]; all[name] = function(...what) { if (window.painting) draw.apply(this,what); }; }`;
// Only the software renderer says this, and only then it is no fault of the game.
const LACKS = /KHR_parallel_shader_compile extension not supported/;
// The reflections of the sky are drawn once for each weather, so they are made again. The ground stays as wet as the page has it. After two frames, because of the shadows, the page stands still, or the picture would wait for ever more of them.
const PAINT = `window.painting = true; raion.renderer.setAnimationLoop(null); const wet = raion.flow.wet.value; raion.light?.weather(localStorage.getItem('raion-weather-v1') ?? 'overcast',false); raion.flow.wet.value = wet; for (let i=0;i<2;i++) raion.frame(0.001);`;
const sleep = seconds => new Promise(done=>setTimeout(done,1000*seconds));
// The first thing a program prints that fits.
const says = (child,stream,wanted) => new Promise((done,fail)=>{
  let text = ''; child[stream].on('data',part=>{ text += part; const found = text.match(wanted); if (found) done(found[1]); });
  child.on('error',fail); child.on('exit',()=>fail(new Error('it ended early: '+text.slice(-500)))); setTimeout(()=>fail(new Error('no answer in 20 s: '+text.slice(-500))),20000).unref();
});

async function play(site,number) {
  const profile = await mkdtemp(tmpdir()+'/raion-check-'), wrong = [], answers = new Map(), alone = PLACES.includes(number), name = typeof number==='string' ? number : 'chapter '+number; let id = 0;
  const chrome = spawn(program,['--headless=new','--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run','--mute-audio','--autoplay-policy=no-user-gesture-required','--window-size=1280,800',...(mac ? ['--use-angle=metal'] : []),'about:blank'],{ stdio:['ignore','ignore','pipe'] });
  try {
    const port = await says(chrome,'stderr',/ws:\/\/127\.0\.0\.1:(\d+)/), page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page');
    const socket = new WebSocket(page.webSocketDebuggerUrl); await new Promise((done,fail)=>{ socket.onopen = done; socket.onerror = fail; });
    socket.onmessage = ({ data }) => {
      const { id,method,params,result,error } = JSON.parse(data);
      if (id) { answers.get(id)(error ? { error } : result); answers.delete(id); }
      else if (method==='Runtime.exceptionThrown') wrong.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
      else if (method==='Runtime.consoleAPICalled' && ['error','warning'].includes(params.type)) { const said = params.args.map(a=>a.value ?? a.description).join(' '); if (!noPaint || !LACKS.test(said)) wrong.push(said); }
      // The song of the race belongs to somebody and is not in the repository: without it a tune of our own plays.
      else if (method==='Network.responseReceived' && params.response.status>=400 && !params.response.url.endsWith('/local/race.mp3')) wrong.push(`${params.response.status} ${params.response.url}`);
    };
    const send = (method,params = {}) => new Promise(done=>{ answers.set(++id,done); socket.send(JSON.stringify({ id,method,params })); });
    const run = async text => { const { result,exceptionDetails:bad } = await send('Runtime.evaluate',{ expression:`(async()=>{ ${text} })()`,awaitPromise:true,returnByValue:true }); if (bad) throw new Error(bad.exception?.description ?? bad.text); return result.value; };
    const until = async (what,seconds) => { if (noPaint) seconds *= 3; for (let n=0;n<4*seconds;n++) { if (await run(`return ${what}`)) return; await sleep(0.25); } throw new Error(`not within ${seconds} s: ${what}`); };
    // Count submissions over two frames so the shadow pass runs once.
    const count = async (name,x,z,yaw) => {
      const { sum,calls,seen } = await run(`
        Object.assign(raion.walker,{ x:${x},z:${z},height:0,speed:0 });
        raion.view({ yaw:${yaw},pitch:0.08,k:1 });
        for (let i=0;i<12;i++) raion.frame(0.05);
        let sum = 0, calls = 0;
        for (let i=0;i<2;i++) {
          raion.frame(0.001);
          const frame = raion.renderer.info.render;
          sum += frame.triangles/2e6; calls += frame.calls/2;
        }
        return { sum,calls,seen:[...raion.folk.all.values()].filter(o=>o.character.root.visible).length };
      `);
      console.log(`  ${name}: ${sum.toFixed(2)} million triangles, ${calls} draw calls with ${seen} neighbours`);
      if (sum>MOST[name]) wrong.push(`${name} draws ${sum.toFixed(2)} million triangles, more than ${MOST[name]}`);
      return seen;
    };
    for (const part of ['Runtime','Page','Network']) await send(part+'.enable');
    if (noPaint) await send('Page.addScriptToEvaluateOnNewDocument',{ source:UNPAINTED });
    // Chapter 2 is played as if the flat could not be loaded: what happens in the yard does not need it.
    if (number===2 && !code) await send('Network.setBlockedURLs',{ urls:['*/world/flat.js'] });
    await send('Page.navigate',{ url:alone ? `${site}${number}.html` : `${site}?capitol=${number===RIDE ? 1 : number}` }); await until(`!!window.raion && document.body?.classList.contains('ready')`,alone ? 90 : 40);
    if (!alone) await run(`raion.setMode('walk'); Object.assign(raion.walker,{ x:13.5,z:7,height:0 });`); await sleep(2.5);
    if (code) { const said = await run(code); if (said!==undefined) console.log(JSON.stringify(said)); await sleep(1); }
    else if (number==='bazaar') {
      // From the square behind the gate, where the whole street is in view, and then on foot between the stalls.
      for (const x of [-33,-24,-12,4]) await count('the bazaar',x,STREET.z,-1.57);
      await run(`Object.assign(raion.walker,{ x:-26,z:${STREET.z} });`); await send('Input.dispatchKeyEvent',{ type:'rawKeyDown',code:'KeyW',key:'w',windowsVirtualKeyCode:87 }); await until('raion.walker.x>-22',20); await send('Input.dispatchKeyEvent',{ type:'keyUp',code:'KeyW',key:'w',windowsVirtualKeyCode:87 });
      // At the counter with the apples F begins a talk, which stays open for the picture.
      await run(`Object.assign(raion.walker,{ x:0.4,z:${STREET.z-1.6},speed:0 });`); await until(`document.getElementById('near').textContent.startsWith('F')`,5); await send('Input.dispatchKeyEvent',{ type:'rawKeyDown',code:'KeyF',key:'f',windowsVirtualKeyCode:70 }); await send('Input.dispatchKeyEvent',{ type:'keyUp',code:'KeyF',key:'f',windowsVirtualKeyCode:70 });
      if (await run(`const { talk,camera,frame } = raion; for (let i=0;i<30;i++) frame(0.05); return !talk.person || !camera.position.toArray().every(Number.isFinite);`)) wrong.push('nobody answers at the counter with the apples'); await sleep(1);
    }
    else if (number==='discoteca') {
      // From the square, from the steps, and from the end of the hall, where everybody who dances is in view.
      await until('!!document.body.dataset.crowd',90); let seen = 0;
      for (const [x,z] of [[-3.4,26],[-1.5,9],[0,-3],[0.5,-8]]) { const at = toWorld(x,z); seen = await count('the disco',at.x,at.z,-1.57); } if (seen<15) wrong.push(`only ${seen} people are seen in the hall`);
      // F, and he dances. A step, and he stops.
      const tap = async (type,code,key,number) => send('Input.dispatchKeyEvent',{ type,code,key,windowsVirtualKeyCode:number }), label = `document.getElementById('near').textContent`;
      await until(`${label}==='F – dansează'`,5); await tap('rawKeyDown','KeyF','f',70); await tap('keyUp','KeyF','f',70); await until(`${label}==='F – alt dans'`,5); await sleep(1.5);
      const beat = await run('return raion.deck.beat;'); await sleep(1); if (await run('return raion.deck.beat;')===beat) wrong.push('the music stands still');
      await tap('rawKeyDown','KeyW','w',87); await until(`${label}==='F – dansează'`,10); await tap('keyUp','KeyW','w',87);
    }
    else if (number==='subsol') {
      // Every card is left with a click, and the first fight goes on with real keys until somebody has hit and somebody lies on the floor.
      await until('!!document.body.dataset.crowd',90); const tap = async (code,key,number) => { for (const type of ['rawKeyDown','keyUp']) await send('Input.dispatchKeyEvent',{ type,code,key,windowsVirtualKeyCode:number }); };
      await run(`document.getElementById('go').click(); document.querySelector('[data-bet]').click();`); await until(`raion.state.mode==='fight'`,20);
      // Whoever has never boxed is told one thing at a time: first to go there, and then to punch.
      const told = `document.getElementById('lesson').classList.contains('on') && document.getElementById('lesson').textContent`; await until(`/^W/.test(${told})`,20);
      await send('Input.dispatchKeyEvent',{ type:'rawKeyDown',code:'KeyW',key:'w',windowsVirtualKeyCode:87 }); await until('raion.fight.you.far<1.3',20); await send('Input.dispatchKeyEvent',{ type:'keyUp',code:'KeyW',key:'w',windowsVirtualKeyCode:87 });
      await until(`/^clic/.test(${told})`,20);
      const hp = await run('return raion.fight.him.hp;'); for (let n=0;n<40 && await run('return raion.fight.him.hp;')===hp;n++) { await tap('KeyJ','j',74); await sleep(0.3); } if (await run('return raion.fight.him.hp;')===hp) wrong.push('none of his punches lands'); 
      for (const [id,code,key,number] of [['quick','KeyJ','j',74],['heavy','KeyK','k',75]]) { const open = () => run(`const { LESSONS } = await import('./world/fight-lessons.js'); return raion.state.learned.${id}<LESSONS.find(l=>l.id==='${id}').need;`); for (let n=0;n<60 && await open();n++) { await run(`const { you,him } = raion.fight; Object.assign(you,{ breath:1,spent:0,empty:false }); Object.assign(him,{ x:you.x-Math.sin(you.yaw),z:you.z-Math.cos(you.yaw),guard:false });`); await tap(code,key,number); await sleep(0.4); } if (await open()) wrong.push(id+' is not learned by doing it'); }
      // While it is paused nothing moves.
      await tap('KeyP','p',80); const at = await run('return raion.fight.t;'); await sleep(1); if (await run('return raion.fight.t;')!==at) wrong.push('the fight goes on behind the pause');
      const equipment = await run(`
        const { me,foe } = raion, hands = [me,foe].flatMap(b=>[b.person.anchors.leftHand,b.person.anchors.rightHand]);
        const covers = () => hands.map(h=>h.children.filter(o=>o.visible).length).join();
        const bare = covers(); document.getElementById('gloves').click();
        const dressed = covers(); document.getElementById('gloves').click();
        return [bare,dressed,covers(),localStorage.getItem('raion-subsol-gloves')];`);
      if (equipment.join('|')!=='0,0,0,0|1,1,1,1|0,0,0,0|0') wrong.push('the gloves do not go on and off both fighters');
      await tap('KeyP','p',80);
      const { sum,calls } = await run('for (let i=0;i<5;i++) raion.frame(0.02); const { triangles,calls } = raion.renderer.info.render; return { sum:triangles/1e6,calls };'); console.log(`  the basement: ${sum.toFixed(2)} million triangles, ${calls} draw calls`); if (sum>MOST['the basement']) wrong.push(`the basement draws ${sum.toFixed(2)} million triangles`);
      // Whoever has nothing left lies down, is counted out, and the next card comes.
      await run(`const { fight } = raion; Object.assign(fight.him,{ downs:fight.him.ups,hp:1,does:'free',guard:false,open:9,x:fight.you.x+0.9*Math.sin(fight.you.yaw+Math.PI),z:fight.you.z+0.9*Math.cos(fight.you.yaw+Math.PI) });`); for (let n=0;n<40 && await run('return raion.fight.him.hp>0;');n++) { await tap('KeyJ','j',74); await sleep(0.3); }
      await until(`!!document.querySelector('.goals.won')`,40); if (await run('return raion.state.at;')!==1) wrong.push('a fight that was won does not count'); if (!await run(`return raion.state.best.vadic?.marks[0]===1 && raion.state.best.vadic.time>0 && JSON.parse(localStorage.getItem('raion-subsol-v1')).best.vadic.marks[0]===1;`)) wrong.push('the marks are not written down');
      await run(`document.getElementById('go').click();`); if (!await run(`return !!document.querySelector('[data-train]');`)) wrong.push('no week of training comes after the sheet'); await run(`document.querySelector('[data-train=fists]').click();`); if (!await run(`return raion.state.trained.join()==='fists' && raion.state.free===0 && document.querySelector('[data-train=fists] b').textContent==='3';`)) wrong.push('a week of training adds nothing');
      // Whoever was beaten can be called again, without a bet, and from there it goes on to the next one.
      await run(`document.getElementById('rivals').click(); document.querySelector('[data-rival=vadic]').click();`); if (!await run(`return raion.fight.foe.id==='vadic' && raion.state.again==='vadic' && !document.querySelector('[data-bet]');`)) wrong.push('nobody comes for a rematch');
      await run(`document.getElementById('rivals').click(); document.getElementById('go').click();`); if (!await run(`return raion.state.again===null && raion.state.at===1;`)) wrong.push('it does not go on after a rematch'); if (await run(`return !!document.querySelector('[data-train]');`)) await run(`document.getElementById('go').click();`);
      if (!await run(`return document.querySelectorAll('.paper .stats .marks').length===10;`)) wrong.push('the two are not compared before the fight'); if (!await run(`return raion.fight.foe.id==='vitalik' && !!document.querySelector('[data-bet]');`)) wrong.push('the next one does not come');
      // The other raions are the same page loaded again. In each a fight begins, and a punch to the body lands.
      for (const [at,raion] of [[4,'macara'],[7,'bazar'],[10,'casa']]) {
        await run(`localStorage.setItem('raion-subsol-v1',JSON.stringify({ at:${at},lei:100,bet:5,trained:[],told:[] })); location.reload();`); await sleep(1); await until(`window.raion?.here.id==='${raion}' && !!document.body.dataset.crowd`,90);
        await run(`document.getElementById('go').click(); document.querySelector('[data-bet]').click();`); await until(`raion.state.mode==='fight'`,20);
        const hp = await run('return raion.fight.him.hp;'); for (let n=0;n<40 && await run('return raion.fight.him.hp;')===hp;n++) { await run(`const { you,him } = raion.fight; Object.assign(him,{ does:'free',guard:false,x:0,z:-0.5 }); Object.assign(you,{ does:'free',breath:1,spent:0,empty:false,x:0,z:0.5 });`); await tap('KeyQ','q',81); await sleep(0.3); } if (await run('return raion.fight.him.hp;')===hp) wrong.push('no punch to the body lands in '+raion); if (await run(`return ${told};`)) wrong.push('whoever has boxed before is still told how');
        const { sum,calls } = await run('for (let i=0;i<5;i++) raion.frame(0.02); const { triangles,calls } = raion.renderer.info.render; return { sum:triangles/1e6,calls };'); console.log(`  ${raion}: ${sum.toFixed(2)} million triangles, ${calls} draw calls`); if (sum>MOST['the basement']) wrong.push(`${raion} draws ${sum.toFixed(2)} million triangles`);
      }
    }
    else if (number===RIDE) {
      // To every stop and home again. F gets on at once, any key ends the card, and F gets off at once.
      const tap = async (code,key,number) => { for (const type of ['rawKeyDown','keyUp']) await send('Input.dispatchKeyEvent',{ type,code,key,windowsVirtualKeyCode:number }); }, posed = `document.body.classList.contains('posed')`;
      // The card also ends by itself, and a slow computer may stand still for most of that time. So its clock is stopped here, and only a key can end it. While the stop is being built nobody could see that a key has, so C waits for that.
      await run(`const later = window.setTimeout; window.stopped = true; window.setTimeout = (does,ms,...rest)=>window.stopped && ms===${RIDES} ? 0 : later(does,ms,...rest); Object.assign(raion.walker,{ x:11,z:42.5 });`);
      for (const { id } of [...STOPS.slice(1),STOPS[0]]) {
        await run(`raion.ride.choose();`); if (!await run(`const button = document.querySelector('#stops [value=${id}]'); button?.click(); return !!button;`)) wrong.push(id+' is not on the board');
        await until('raion.ride.on',5); await tap('KeyF','f',70); await until(posed+' && !raion.ride.building',40); await tap('KeyC','c',67); await sleep(0.5); if (!await run('return '+posed)) wrong.push('C ends the ride to '+id);
        await tap('KeyG','g',71); await until(`raion.ride.here==='${id}' && document.body.classList.contains('ready')`,40); await tap('KeyF','f',70); await until('!raion.ride.on',5); await sleep(0.5);
        const far = await run(`const { walker,camera,ride } = raion; return camera.position.toArray().every(Number.isFinite) ? Math.hypot(walker.x-ride.place.off.x,walker.z-ride.place.off.z)+walker.height : 1e3;`); if (far>0.5) wrong.push('one does not get off at '+id);
      }
      // Once more without a key, for the film of it, until one has got off.
      await run(`window.stopped = false; raion.ride.go('quarter');`); await sleep(1); await until(posed,30); await sleep(9); await until(`raion.ride.here==='quarter'`,20); await until('!raion.ride.on',30);
    }
    else {
      // A key that is held down acts once: at the birch.
      await until(`document.getElementById('near').textContent.startsWith('F')`,5);
      for (let n=0;n<10;n++) { await send('Input.dispatchKeyEvent',{ type:'rawKeyDown',code:'KeyF',key:'f',windowsVirtualKeyCode:70,autoRepeat:n>0 }); await sleep(0.05); }
      await send('Input.dispatchKeyEvent',{ type:'keyUp',code:'KeyF',key:'f',windowsVirtualKeyCode:70 });
      const times = await run(`return JSON.parse(localStorage.getItem('raion-stats-v1')).found.birch`); if (times!==1) wrong.push(`one press of F at the birch counted ${times} times`);
      // The camera comes round to whoever one talks with, and the talk stays open for the picture.
      if (number===1) {
        await until('!!document.body.dataset.residents',90);
        // From the block across the whole yard, where most of what is built, planted and lying about is in view.
        await count('the yard',1.5,-10,3.14);
        const lost = await run(`const { folk,walker,talk,camera,frame } = raion, { person,at } = [...folk.all.values()].find(o=>o.here && o.person.talk?.length); Object.assign(walker,{ x:at.x+1.2,z:at.z,height:at.height,speed:0 }); talk.start(person); for (let i=0;i<30;i++) frame(0.05); return !talk.person || !camera.position.toArray().every(Number.isFinite);`);
        if (lost) wrong.push('the camera is lost in a talk');
      }
      // In the queue most neighbours are in view at once.
      if (number===2) {
        await until('!!document.body.dataset.residents',90);
        await run(`raion.story.set('in_line');`); const seen = await count('the queue',35.6,12,-1.2); if (seen<8) wrong.push(`only ${seen} neighbours are seen in the queue`);
        // Any key sends the card away, and then he stands in the queue.
        await run(`raion.story.set('ira_behind'); raion.startLine();`); await sleep(1.5); await send('Input.dispatchKeyEvent',{ type:'rawKeyDown',code:'KeyG',key:'g',windowsVirtualKeyCode:71 }); await send('Input.dispatchKeyEvent',{ type:'keyUp',code:'KeyG',key:'g',windowsVirtualKeyCode:71 });
        await until('raion.line.staged',10);
      }
      // On the landing below flat 79 a talk begins by itself. The depot is built when one goes in, the first time behind a card that stays until it is done.
      if (number===3) {
        await until('!!document.body.dataset.residents',90);
        const tap = async (code,key,number) => { for (const type of ['rawKeyDown','keyUp']) await send('Input.dispatchKeyEvent',{ type,code,key,windowsVirtualKeyCode:number }); }, near = text => `document.getElementById('near').textContent.includes('${text}')`, posed = `document.body.classList.contains('posed')`;
        await run(`Object.assign(raion.walker,{ x:7.5,z:-27.4,height:3.7,speed:0 });`); await until(`raion.talk.person?.name==='Vadic'`,5);
        // Nothing goes on by itself, however long one waits.
        const first = await run('return raion.talk.line.id;'); await sleep(8); if (await run('return raion.talk.line?.id;')!==first) wrong.push('the talk on the stairs goes on by itself'); await run(`raion.talk.end();`); await sleep(1);
        // Out of the door on foot, and Marcel begins.
        await run(`raion.story.set('rap'); raion.story.set('depot_plan'); Object.assign(raion.walker,{ x:7.5,z:-25,height:0.9,speed:0 }); `); await sleep(0.5); await run(`raion.view({ yaw:Math.PI });`); await send('Input.dispatchKeyEvent',{ type:'rawKeyDown',code:'KeyW',key:'w',windowsVirtualKeyCode:87 }); await until(`raion.talk.person?.name==='Marcel'`,10); await send('Input.dispatchKeyEvent',{ type:'keyUp',code:'KeyW',key:'w',windowsVirtualKeyCode:87 }); await run(`raion.talk.end();`);
        // Without the key the trolleybus takes nobody, and with it only to La Macara, where the two are already waiting.
        const ride = async to => {
          await run(`Object.assign(raion.walker,{ x:${STOP-0.4},z:44.4,height:0,speed:0 });`);
          // Once it has set out, the long straight way is skipped.
          await until('!!raion.ride.place.trolley',40); await run('raion.ride.place.late += 14;'); await until(near('troleibuz'),45); await tap('KeyF','f',70); await until(`document.getElementById('route').open`,5);
          const open = await run(`return [...document.querySelectorAll('#stops button:enabled')].map(b=>b.value).join();`); if (open!==to) wrong.push(`the board lets one go to ${open}, not only to ${to}`);
          await run(`document.querySelector('#stops [value=${to}]').click();`); await until('raion.ride.on',5); await tap('KeyF','f',70); await until(posed,30); await sleep(0.5); await tap('KeyG','g',71); await until(`raion.ride.here==='${to}' && document.body.classList.contains('ready')`,40); await tap('KeyF','f',70); await until('!raion.ride.on',10);
        };
        await run(`raion.story.set('key_again');`); await ride('quarter'); await until(`['Vadic','Jora'].every(name=>[...raion.folk.all.values()].some(o=>o.here && o.person.name===name))`,20);
        await run(`raion.story.set('depot_go'); Object.assign(raion.walker,{ x:-26.32,z:36.75,height:0,speed:0 });`); await until(`document.getElementById('near').textContent.includes('garaj')`,5);
        await send('Input.dispatchKeyEvent',{ type:'rawKeyDown',code:'KeyF',key:'f',windowsVirtualKeyCode:70 }); await send('Input.dispatchKeyEvent',{ type:'keyUp',code:'KeyF',key:'f',windowsVirtualKeyCode:70 });
        await until(`!!raion.depot?.root.visible && document.body.classList.contains('ready')`,30); await sleep(1);
        if (await run('let o = raion.depot.root; while (o.parent) o = o.parent; return o!==raion.scene;')) wrong.push('the depot is there but not in the picture');
        // The search: whoever is heard too often is sent out, to a card from which F leads in again. Then a box is opened, what is in it goes into the bag, and the box with the player is opened. Then the whole talk with its first answers, the run, home, the two at the door, the three round the player, the night, and the bazaar.
        const press = async (code,key,number) => { for (const type of ['rawKeyDown','keyUp']) await send('Input.dispatchKeyEvent',{ type,code,key,windowsVirtualKeyCode:number }); }, answer = `document.querySelector('#talk button')?.click()`;
        const talkTo = async (done,seconds) => { for (let n=0;n<4*seconds;n++) { if (await run(`if (${done}) return true; if (raion.talk.person) ${answer};`)) return; await sleep(0.25); } throw new Error(`the talk does not lead to ${done}`); };
        await until('!!raion.cassette.search',10);
        await run(`const { search } = raion.cassette; while (search.loud) search.step(0.1,0);`); await until(`document.body.dataset.telly==='quiet'`,3); if (await run(`return document.getElementById('search').hidden;`)) wrong.push('one does not see the time and the noise');
        await run(`raion.story.set('light_men'); const { search } = raion.cassette; while (search.fills<2) search.step(0.1,3.6); for (let i=0;i<9;i++) search.shake({ id:99 });`); await until(posed,10); await sleep(0.5); if (!await run(`return raion.story.has('galoshes') && !raion.story.has('depot_go');`)) wrong.push('one is heard three times, and nothing happens');
        await press('KeyF','f',70); await talkTo(`raion.story.has('depot_go')`,20); await until(`raion.cassette.search?.fills===0 && document.body.classList.contains('ready')`,30);
        const [right,other] = await run(`const { right,holds } = raion.cassette.search; return [right,holds.findIndex(id=>id?.startsWith('loot_') && id!=='loot_galoshes')];`), go = async (box,does) => { await run(`raion.cassette.search.calm(); Object.assign(raion.walker,{ x:${BOXES[box].x},z:${BOXES[box].z},speed:0 });`); await until(`document.getElementById('near').textContent.includes('${does}')`,5); await press('KeyF','f',70); };
        await go(other,'deschide'); await go(other,'F – ia '); await until(`raion.story.has('wares')`,5); await until(`document.querySelectorAll('#loot .thing:not(.ghost)').length===1 && !document.getElementById('loot').hidden`,5); await go(right,'deschide'); await until(`raion.story.has('box_shaken')`,5);
        await until(`raion.talk.person?.name==='Vadic'`,30); await talkTo(`raion.story.has('guard_saw')`,40); await until(`!document.getElementById('toy').hidden`,20);
        // The run to the stop, with every tin caught and the mouse held down, and what the two say there.
        const mouse = (type,buttons) => send('Input.dispatchMouseEvent',{ type,button:'left',x:640,y:300,buttons,clickCount:1 }); await mouse('mousePressed',1);
        await run(`globalThis.runs = setInterval(()=>{ const t = raion.taps, press = (code,key) => dispatchEvent(new KeyboardEvent('keydown',{ code,key,bubbles:true,cancelable:true })); for (const n of t.notes) if (!n.done && !n.off && Math.abs(n.at-t.clock)<0.09) press(n.leg ? 'KeyD' : 'KeyA',n.leg ? 'd' : 'a'); if (t.water!==null && t.water<0.1) press('Space',' '); },15);`);
        await until(`raion.talk.person?.name==='Vadic'`,45); await run('clearInterval(runs);'); await mouse('mouseReleased',0); await talkTo(`raion.story.has('keep')`,40); await talkTo('!raion.talk.person',30); await until(`![...raion.folk.all.values()].some(o=>o.here && o.person.name==='Vadic') && document.body.classList.contains('ready')`,20);
        await ride('yard');
        await run(`raion.setMode('walk'); Object.assign(raion.walker,{ x:${HOME.door},z:${HOME.near-0.4},height:${HOME.height},speed:0 });`); await until(`raion.story.has('knock')`,40);
        await until(`document.getElementById('near').textContent.includes('deschide')`,20); await press('KeyF','f',70); await until(`raion.talk.person?.name==='Vadic'`,20); await talkTo(`raion.story.has('let_in')`,40); await talkTo('!raion.talk.person',20); await until('raion.cassette.seated',20); await talkTo(`raion.story.has('listened')`,60); await until('!raion.cassette.seated',20);
        // The key goes back, and he goes to bed, from where he could also sit on it. In the morning he sells what is in the bag, and that is the end.
        await run(`raion.story.set('key_home'); Object.assign(raion.walker,{ x:${BEDSIDE.x+0.1},z:${BEDSIDE.z+1.2},height:${BEDSIDE.height},speed:0 }); raion.view({ yaw:4.7,pitch:0.5 });`); await until(`document.getElementById('near').textContent.includes('culcă-te')`,10); await press('KeyF','f',70); await until(`raion.story.has('slept') && document.body.classList.contains('ready') && !document.body.classList.contains('waking')`,30);
        await ride('bazaar'); const seller = `[...(raion.ride.place.folk?.all.values() ?? [])].find(o=>o.person.name==='Vadic')`; await until(`!!${seller}`,30);
        await run(`const { at } = ${seller}; Object.assign(raion.walker,{ x:at.x+0.2,z:at.z-1.3,height:0,speed:0 });`); await until(`document.getElementById('near').textContent.includes('Vadic')`,10); await press('KeyF','f',70); await talkTo(`raion.story.has('sold_cheap') || raion.story.has('sold_dear')`,30); await talkTo('!raion.talk.person',30);
        if (await run(`return raion.story.has('loot_galoshes');`)) await run(`raion.story.set('galoshes_sold');`); await until(`raion.story.has('chapter_three') && document.getElementById('report').open`,20); await sleep(1);
      }
    }
    if (noPaint) await run(PAINT);
    const { data } = await send('Page.captureScreenshot',{ format:'jpeg',quality:80 }), picture = `local/check-${number}.jpg`; await writeFile(root+picture,Buffer.from(data,'base64'));
    console.log(`${name}: ${wrong.length ? 'WRONG' : 'fine'}, ${picture}`);
  } catch (error) { wrong.push(error.message); console.log(`${name}: WRONG`); }
  // A helper of Chrome may outlive it and hold on to its stderr, and then this would never end.
  finally { if (chrome.exitCode===null && chrome.pid) { const gone = new Promise(done=>chrome.once('exit',done)); chrome.kill(); await gone; } chrome.stderr.destroy(); await rm(profile,{ recursive:true,force:true,maxRetries:5 }); }
  for (const one of new Set(wrong)) console.log('  '+one); return !wrong.length;
}

const numbers = [...PLAYABLE.map((_,i)=>i+1),RIDE,...PLACES].filter(n=>!only || String(n)===only); if (!numbers.length) throw new Error('there is no chapter '+only);
if (noPaint) console.log('--no-paint: nothing is painted until the pictures, the waits may take three times as long, and the software renderer may lack KHR_parallel_shader_compile');
await mkdir(root+'local',{ recursive:true });
const server = spawn(process.execPath,[root+'tools/dev.mjs'],{ env:{ ...process.env,PORT:'0' },stdio:['ignore','pipe','inherit'] });
try {
  const site = await says(server,'stdout',/(http:\S+)/), waiting = [...numbers]; let fine = true;
  // Whoever is done takes the next one.
  await Promise.all(Array.from({ length:TOGETHER },async()=>{ while (waiting.length) if (!await play(site,waiting.shift())) fine = false; })); process.exitCode = fine ? 0 : 1;
} finally { server.kill(); }
