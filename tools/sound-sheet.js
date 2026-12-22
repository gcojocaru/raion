// The sounds of what is said. A control to give one text its sound, and a sheet with every text beside its sound, like the
// script of a radio play. The files are in sounds/talk; tools/dev.mjs lists them and keeps new ones.
import { el, button } from './dom.js';

// Everything that is said, in order: the lines of each person, each followed by the replies of the player.
export const textsOf = people => people.flatMap(person=>(person.talk ?? []).flatMap((line,n)=>[{ person,of:line,n },...line.replies.map((of,m)=>({ person,of,n,m }))]));
// Files that no text uses.
export const spare = (files,people) => { const used = new Set(textsOf(people).map(t=>t.of.sound)); return files.filter(f=>!used.has(f)); };

export const SHEET_STYLE = `
.build.map.sheet{right:0}
.sheet .top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}.sheet .chip{border:1px dashed var(--edge);border-radius:5px;padding:4px 4px 4px 10px;cursor:grab;display:flex;gap:8px;align-items:center;max-width:100%}
.sheet .chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sheet .said{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:14px;align-items:start;border-top:1px solid var(--edge);padding:6px 4px}.sheet .said.over{background:#c65f2a55}
.sheet .said>button{border:0;text-align:left;white-space:normal;line-height:1.35;font-weight:500}.sheet .said.answers>button{padding-left:34px;color:var(--quiet)}.sheet .said.voiced>button::after{content:' ♪';color:#ee9a63}
.build .sound{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin-bottom:8px}.build .sound select{flex:1 1 90px;width:auto}.build .sound p{flex-basis:100%;margin:2px 0}.sheet .sound{margin:0}.build .reply .sound{grid-column:1/-1;margin:0}
.sheet h2 button{border:0;padding:4px 0;color:#ee9a63;font-size:14px}.sheet .top label{margin:0}.sheet .top label span{width:auto}
@media (max-width:800px){.sheet .said{grid-template-columns:minmax(0,1fr);gap:4px}.sheet .said .sound{padding-left:34px}}`;

// `pick` chooses a person, `write` goes to one of their texts, `redraw` shows a change outside the sheet.
export function createSounds({ places,change,pick,write,close,redraw }) {
  let files = [], playing = null, missing = false, note = '', shown = null;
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
  function give(text,name) { change(null,()=>{ if (name) text.of.sound = name; else delete text.of.sound; }); redraw(); }
  // A file for one text is named after who says what, as downloads are often called anything.
  async function attach(text,file,tell) {
    tell('Adding…');
    try { const name = await add(file,`${text.m===undefined ? text.person.name : 'player'} ${text.of.says.slice(0,40)}`); tell(''); if (textsOf(places.people).some(t=>t.of===text.of)) give(text,name); }
    catch (error) { tell('Not added: '+error.message); }
  }
  async function addSpare(list) {
    note = 'Adding…'; draw(); const failed = [];
    for (const file of list) try { await add(file); } catch (error) { failed.push(error.message); }
    note = failed.length ? 'Not added: '+failed.join('; ') : ''; draw();
  }
  const chooser = (label,multiple,take) => { const input = el('input',{ type:'file',accept:'.mp3,.m4a,.ogg,.wav',multiple,hidden:true }); input.onchange = () => { const got = [...input.files]; input.value = ''; if (got.length) take(got); }; return [button(label,()=>input.click()),input]; };
  function listen(name,label) {
    const b = button('Listen',()=>{
      const stop = b.textContent==='Stop'; playing?.pause(); if (stop) return;
      const sound = playing = new Audio('sounds/talk/'+name); sound.onpause = () => { b.textContent = 'Listen'; }; b.textContent = 'Stop';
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
    return el('div',{ className:'sound' },select,...chooser(of.sound ? 'Replace' : 'Add a sound',false,([file])=>attach(text,file,tell)),...(of.sound ? [listen(of.sound,label)] : []),status);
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
    return e;
  }
  // Files dropped anywhere else wait at the top, and the page never opens them instead.
  root.ondragover = event => event.preventDefault(); root.ondrop = event => { event.preventDefault(); if (event.dataTransfer.files.length) addSpare([...event.dataTransfer.files]); };

  function draw(person = shown) {
    shown = person; if (root.hidden) return;
    const top = root.scrollTop, held = [...root.querySelectorAll('button,select,input')].indexOf(document.activeElement);
    const all = textsOf(places.people), voiced = list => `${list.filter(t=>t.of.sound).length} of ${list.length} have a sound`, idle = spare(files,places.people);
    const only = el('input',{ type:'checkbox',checked:missing }); only.onchange = () => { missing = only.checked; draw(); };
    const people = (person ? [person] : places.people).map(p=>[p,all.filter(t=>t.person===p)]);
    root.replaceChildren(
      el('div',{ className:'head' },el('h2',{ textContent:person ? person.name : 'Sounds' }),...(person ? [button('Everyone',()=>pick(null))] : []),button('Back to the yard',close)),
      el('div',{ className:'top' },...chooser('Add several sounds',true,addSpare),el('label',{},only,el('span',{ textContent:'Only what has no sound yet' })),el('span',{ textContent:voiced(all) })),
      el('p',{ role:'status',textContent:note || 'Drop a sound file on what is said. Several at once wait here until you drag each one to its text.' }),
      ...(idle.length ? [el('h2',{ textContent:'Sounds without a text' }),el('div',{ className:'top' },...idle.map(name=>{ const chip = el('div',{ className:'chip',draggable:true,title:name },el('span',{ textContent:name }),listen(name,name)); chip.ondragstart = event => event.dataTransfer.setData('text/plain',name); return chip; }))] : []),
      ...people.flatMap(([p,texts])=>{ const list = missing ? texts.filter(t=>!t.of.sound) : texts; return list.length ? [el('h2',{},button(p.name,()=>pick(p.id)),` · ${voiced(texts)}`),...list.map(row)] : []; }));
    // The page is a new one, so give the keyboard its place back.
    root.scrollTop = top; if (held>=0) root.querySelectorAll('button,select,input')[held]?.focus({ preventScroll:true });
  }
  return { root,draw,list,control,quiet() { playing?.pause(); } };
}
