// The sounds of what is said. A control to give one text its sound, and a sheet with every text beside its sound, like the
// script of a radio play. The files are in sounds/talk; tools/dev.mjs lists them and keeps new ones.
import { el, button, field } from './dom.js';
import FINDS from '../world/find-voices.js';
import { TALKS } from '../world/bazaar-talk.js';

// Everything that is said, in order: the lines of each person, each followed by the replies of the player.
export const textsOf = people => people.flatMap(person=>[...(person.talk ?? []).flatMap((line,n)=>[{ person,of:line,n },...line.replies.map((of,m)=>({ person,of,n,m }))]),...[person.tries,person.returned,person.sister,person.honest,person.mama,person.palm,person.lit,person.saucer,person.flower,person.pair,...(person.thanks ?? []),person.flock,person.third,person.lena,person.bulb,person.good,person.plane,person.taste,person.fed,person.bread,person.lefts,person.swap,person.leaves,person.kept,person.all,person.some,person.exact,person.runs,person.stumbles,person.first,person.second].filter(Boolean).map(of=>({ person,of }))]);
// What a voice is asked to say: the text, after how to say it. Players never see the second.
export const spoken = ({ says,tone }) => tone ? `[${tone}] ${says}` : says;
// Files that no text uses. Those of the small finds belong to tools/voice-finds.mjs, and those of the bazaar to world/bazaar-talk.js.
export const spare = (files,people) => { const used = new Set([...textsOf([...people,...Object.values(TALKS)]).map(t=>t.of.sound),...Object.values(FINDS)]); return files.filter(f=>!used.has(f)); };

export const SHEET_STYLE = `
.build.map.sheet{right:0}
.sheet .top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}.sheet .chip{border:1px dashed var(--edge);border-radius:5px;padding:4px 4px 4px 10px;cursor:grab;display:flex;gap:8px;align-items:center;max-width:100%}
.sheet .chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sheet .said{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,560px);gap:14px;align-items:start;border-top:1px solid var(--edge);padding:6px 4px}.sheet .said.over{background:#c65f2a55}
.sheet .said>button{border:0;text-align:left;white-space:normal;line-height:1.35;font-weight:500}.sheet .said.answers>button{padding-left:34px;color:var(--quiet)}.sheet .said.voiced>button::after{content:' ♪';color:#ee9a63}
.build .sound{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.build .sound select{flex:1 1 90px;width:auto}.build .sound p{flex-basis:100%;margin:2px 0}.sheet .sound{margin:0}.build .take{display:flex;gap:5px}.build .take:empty{display:none}.sheet .voice{max-width:420px}.build .sound .tone{flex:1 1 130px;width:auto}.build .reply .sound{grid-column:1/-1;margin:0}
.sheet h2 button{border:0;padding:4px 0;color:#ee9a63;font-size:14px}.sheet .top label{margin:0}.sheet .top label span{width:auto}
@media (max-width:800px){.sheet .said{grid-template-columns:minmax(0,1fr);gap:4px}.sheet .said .sound{padding-left:34px}}`;

// `pick` chooses a person, `write` goes to one of their texts, `redraw` shows a change outside the sheet.
export function createSounds({ places,change,pick,write,close,redraw }) {
  let files = [], playing = null, missing = false, note = '', shown = null;
  // What was generated for a text and is not kept yet, and how to show it where the text stands now.
  const takes = new WeakMap(), showTake = new WeakMap();
  // The run that voices all that is silent, while it goes on. `still` is set for a change that needs no new page: it would take the
  // keyboard away from whoever is typing.
  let run = null, still = false; const rows = new WeakMap(), told = el('p',{ role:'status' });
  const root = el('aside',{ className:'build map sheet',ariaLabel:'Sounds',hidden:true });

  async function list() { try { const got = await fetch('/sounds/talk'); if (got.ok) files = await got.json(); } catch { /* without the list, the sounds in use are still there */ } draw(); }
  // Sends a file to be kept and answers with its name there. `as` is what to call it.
  async function add(file,as) {
    const data = await file.arrayBuffer();
    await new OfflineAudioContext(1,1,44100).decodeAudioData(data.slice(0)).catch(()=>{ throw new Error(`this browser cannot play ${file.name}`); });
    const reply = await fetch('/sounds/talk?name='+encodeURIComponent(as ? as+file.name.slice(file.name.lastIndexOf('.')) : file.name),{ method:'PUT',body:data });
    if (!reply.ok) throw new Error(reply.status===404 ? 'stop npm run dev and start it again' : await reply.text());
    const name = await reply.text(); if (!files.includes(name)) files.push(name); return name;
  }
  function give(text,name) { takes.delete(text.of); change(null,()=>{ if (name) text.of.sound = name; else delete text.of.sound; }); redraw(); }
  const nameOf = ({ person,of,m }) => `${m===undefined ? of.by ?? person.name : 'player'} ${of.says.slice(0,40)}`;
  // A file for one text is named after who says what, as downloads are often called anything.
  async function attach(text,file,tell) {
    tell('Adding…');
    try { const name = await add(file,nameOf(text)); tell(''); if (textsOf(places.people).some(t=>t.of===text.of)) give(text,name); }
    catch (error) { tell('Not added: '+error.message); }
  }
  const setTake = (of,take) => { takes.set(of,take); showTake.get(of)?.(); };
  async function ask({ person,of,m }) {
    if (m===undefined && of.by) person = places.people.find(p=>p.name===of.by);
    const voice = m===undefined ? person.voice : places.voice;
    if (!of.says.trim()) throw new Error('there is nothing to say yet');
    if (!voice) throw new Error(`give ${m===undefined ? person.name : 'the player'} a voice first, on the Sounds page`);
    const reply = await fetch('/voice',{ method:'POST',headers:{ 'Content-Type':'application/json' },body:JSON.stringify({ voice,text:spoken(of) }) });
    if (!reply.ok) throw new Error(reply.status===404 ? 'stop npm run dev and start it again' : await reply.text());
    return new File([await reply.blob()],'take.mp3');
  }
  // Asks for a recording. It waits in the page until it is kept, so that the bad ones never become files.
  async function generate(text) {
    const { of } = text, before = takes.get(of); if (before?.busy) return;
    setTake(of,{ ...before,busy:true,note:'Generating…' });
    try { const file = await ask(text); setTake(of,{ file,src:URL.createObjectURL(file) }); }
    catch (error) { setTake(of,{ ...before,note:'Not generated: '+error.message }); }
  }
  // Voices one text after another and gives each its sound at once. What fails stays silent, so the next run takes it up again.
  async function generateAll(list) {
    const letters = list.reduce((sum,t)=>sum+spoken(t.of).length,0);
    if (!confirm(`Generate ${list.length} sounds with ElevenLabs? That is ${letters.toLocaleString('en')} characters of your credits.`)) return;
    const mine = run = {}, queue = [...list]; let done = 0, failed = 0, inRow = 0, why = '';
    const tell = () => { told.textContent = note = `Generating… ${done} of ${list.length}`; }; tell(); draw();
    async function work() {
      for (let text; run===mine && (text = queue.shift());) {
        const { of } = text; if (of.sound || takes.get(of)?.busy || takes.get(of)?.file) continue;
        setTake(of,{ busy:true,note:'Generating…' });
        try {
          const name = await add(await ask(text),nameOf(text)); takes.delete(of);
          // Undo puts new texts in the place of the old ones, and this one would be lost.
          if (!textsOf(places.people).some(t=>t.of===of)) { run = null; why = 'the yard was changed by Undo'; break; }
          done++; inRow = 0; tell(); still = true; change('generated',()=>{ of.sound = name; }); still = false; rows.get(of)?.replaceWith(row(text));
        } catch (error) { failed++; setTake(of,{ note:'Not generated: '+error.message }); if (++inRow>=3 && run===mine) { run = null; why = error.message; } }
      }
    }
    // As many at once as the smallest paid plan allows.
    await Promise.all([work(),work(),work()]);
    if (run && run!==mine) return; run = null;
    note = `${done} of ${list.length} generated${failed ? `, ${failed} failed` : ''}${why ? ', stopped: '+why : ''}.${done ? ' Save with Cmd or Ctrl and S to keep them.' : ''}`; draw(); redraw();
  }
  // Whose voice says it: the ID that ElevenLabs copies from the menu of a voice. Who stands in the yard twice has one voice.
  function voiceField(who,all) {
    const input = el('input',{ value:all[0].voice ?? '',placeholder:'Voice ID from ElevenLabs',ariaLabel:'Voice of '+who,spellcheck:false });
    input.oninput = () => change('voice'+who,()=>{ const id = input.value.trim(); for (const of of all) if (id) of.voice = id; else delete of.voice; });
    const label = field('Voice',input); label.classList.add('voice'); return label;
  }
  async function addSpare(list) {
    note = 'Adding…'; draw(); const failed = [];
    for (const file of list) try { await add(file); } catch (error) { failed.push(error.message); }
    note = failed.length ? 'Not added: '+failed.join('; ') : ''; draw();
  }
  const chooser = (label,multiple,take) => { const input = el('input',{ type:'file',accept:'.mp3,.m4a,.ogg,.wav',multiple,hidden:true }); input.onchange = () => { const got = [...input.files]; input.value = ''; if (got.length) take(got); }; return [button(label,()=>input.click()),input]; };
  function listen(src,label) {
    const b = button('Listen',()=>{
      const stop = b.textContent==='Stop'; playing?.pause(); if (stop) return;
      const sound = playing = new Audio(src); sound.onpause = () => { b.textContent = 'Listen'; }; b.textContent = 'Stop';
      sound.play().catch(error=>{ if (error.name!=='AbortError') b.textContent = 'Cannot be played'; });
    },{ ariaLabel:'Listen to '+label });
    return b;
  }
  // Chooses, adds and plays the sound of one text.
  function control(text) {
    const { of } = text, label = (text.m===undefined ? 'line' : 'reply')+' '+(of.says || '…'), status = el('p',{ role:'status',hidden:true }), tell = s => { status.textContent = s; status.hidden = !s; };
    const select = el('select',{ ariaLabel:'Sound of '+label,title:of.sound ?? '' },new Option('No sound',''),...(of.sound ? [new Option('♪ '+of.sound,of.sound,true,true)] : []));
    // Filled only when it is about to open: there are hundreds of these.
    const fill = () => { if (select.options.length<3) for (const f of files.toSorted()) if (f!==of.sound) select.add(new Option('♪ '+f,f)); };
    select.onpointerdown = select.onfocus = fill; select.onchange = () => give(text,select.value);
    const make = button('Generate',()=>generate(text),{ ariaLabel:'Generate '+label }), made = el('div',{ className:'take' });
    const show = () => {
      const take = takes.get(of); make.textContent = take?.file ? 'Try again' : 'Generate'; make.ariaLabel = make.textContent+': '+label; tell(take?.note ?? '');
      made.replaceChildren(...(take?.file ? [listen(take.src,'the new '+label),button('Keep',()=>attach(text,take.file,tell),{ className:'main',ariaLabel:'Keep the new '+label })] : []));
    };
    showTake.set(of,show); show();
    const tone = el('input',{ className:'tone',value:of.tone ?? '',maxLength:100,placeholder:'How it is said',ariaLabel:'How it is said: '+label,title:'For the generated voice only, in English: whispering, tired, laughs' });
    tone.oninput = () => { const how = tone.value.replace(/[[\]]/g,''); still = true; change('tone',()=>{ if (how.trim()) of.tone = how; else delete of.tone; }); still = false; };
    return el('div',{ className:'sound' },select,...chooser(of.sound ? 'Replace' : 'Add a sound',false,([file])=>attach(text,file,tell)),...(of.sound ? [listen('sounds/talk/'+of.sound,label)] : []),tone,make,made,status);
  }

  function row(text) {
    const { person,of,n,m } = text, controls = control(text), status = controls.lastChild;
    const e = el('div',{ className:'said'+(m===undefined ? '' : ' answers')+(of.sound ? ' voiced' : '') },button((m===undefined ? `${n+1}. ` : '↳ ')+(of.says || '…'),()=>write(person,n,m)),controls);
    e.ondragover = event => { event.preventDefault(); e.classList.add('over'); }; e.ondragleave = event => { if (!e.contains(event.relatedTarget)) e.classList.remove('over'); };
    e.ondrop = event => {
      event.preventDefault(); e.classList.remove('over'); const dropped = [...event.dataTransfer.files], name = event.dataTransfer.getData('text/plain');
      if (dropped.length===1) event.stopPropagation(), attach(text,dropped[0],s=>{ status.textContent = s; status.hidden = !s; });
      else if (!dropped.length && files.includes(name)) event.stopPropagation(), give(text,name);
    };
    rows.set(of,e); return e;
  }
  // Files dropped anywhere else wait at the top, and the page never opens them instead.
  root.ondragover = event => event.preventDefault(); root.ondrop = event => { event.preventDefault(); if (event.dataTransfer.files.length) addSpare([...event.dataTransfer.files]); };

  function draw(person = shown) {
    shown = person; if (root.hidden || still) return;
    const top = root.scrollTop, held = [...root.querySelectorAll('button,select,input')].indexOf(document.activeElement);
    const all = textsOf(places.people), voiced = list => `${list.filter(t=>t.of.sound).length} of ${list.length} have a sound`, idle = spare(files,places.people);
    const only = el('input',{ type:'checkbox',checked:missing }); only.onchange = () => { missing = only.checked; draw(); };
    const silent = all.filter(t=>(!person || t.person===person) && !t.of.sound && t.of.says.trim() && !takes.get(t.of)?.file);
    told.textContent = note || 'Drop a sound file on what is said. Several at once wait here until you drag each one to its text.';
    const people = (person ? [person] : places.people).map(p=>[p,all.filter(t=>t.person===p)]);
    root.replaceChildren(
      el('div',{ className:'head' },el('h2',{ textContent:person ? person.name : 'Sounds' }),...(person ? [button('Everyone',()=>pick(null))] : []),button('Back to the yard',close)),
      el('div',{ className:'top' },...chooser('Add several sounds',true,addSpare),el('label',{},only,el('span',{ textContent:'Only what has no sound yet' })),el('span',{ textContent:voiced(all) }),...(run ? [button('Stop',()=>{ run = null; draw(); })] : silent.length ? [button(`Generate the ${silent.length} without a sound`,()=>generateAll(silent),{ className:'main' })] : [])),
      el('h2',{ textContent:'The player' }),voiceField('the player',[places]),
      told,
      ...(idle.length ? [el('h2',{ textContent:'Sounds without a text' }),el('div',{ className:'top' },...idle.map(name=>{ const chip = el('div',{ className:'chip',draggable:true,title:name },el('span',{ textContent:name }),listen('sounds/talk/'+name,name)); chip.ondragstart = event => event.dataTransfer.setData('text/plain',name); return chip; }))] : []),
      ...people.flatMap(([p,texts])=>{ const list = missing ? texts.filter(t=>!t.of.sound) : texts; return list.length ? [el('h2',{},button(p.name,()=>pick(p.id)),` · ${voiced(texts)}`),voiceField(p.name,places.people.filter(o=>o.name===p.name)),...list.map(row)] : []; }));
    // The page is a new one, so give the keyboard its place back.
    root.scrollTop = top; if (held>=0) root.querySelectorAll('button,select,input')[held]?.focus({ preventScroll:true });
  }
  return { root,draw,list,control,quiet() { playing?.pause(); },stop() { run = null; } };
}
