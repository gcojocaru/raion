// The editor of the yard: put people and props down, move them, and write what people say. It changes `places` in memory
// and shows the result at once. Save sends the lot to tools/dev.mjs, which writes world/places.js.
import * as THREE from 'three';
import { mountEditor } from '../character/character-editor.js';
import { stranger } from '../people.js';
import { isLong } from '../character/character.js';
import { ACTS } from '../character/acts.js';
import { PROPS } from '../world/props.js';
import { seatNear } from '../world/seats.js';
import { YARD, START } from '../world/district.js';
import { pushOut } from '../world/solid.js';
import { el, button, field } from './dom.js';
import { createMap, MAP_STYLE } from './story-map.js';
import { createSounds, SHEET_STYLE } from './sound-sheet.js';

const STYLE = `
.build{position:fixed;top:0;bottom:0;width:250px;background:#1b1c1bf2;padding:14px;overflow:auto;scrollbar-width:thin;scrollbar-color:#ffffff2e transparent;
--character-text:var(--paper);--character-muted:var(--quiet);--character-surface:#1d1e1d;--character-soft:#c65f2a2e;--character-line:#ffffff22;--character-accent:var(--rust);--character-accent-text:#ee9a63}
.build.things{left:0;border-right:1px solid var(--edge)}.build.detail{right:0;width:350px;border-left:1px solid var(--edge)}
body:not([data-mode=build]) .build{display:none}
.build h2{font-size:12px;color:var(--quiet);margin:20px 0 8px}.build.detail>h2:first-child{margin-top:0}
.build button{padding:7px 10px;border:1px solid var(--edge)}.build .main{background:var(--rust);color:#fff}
.build .row{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.build .list button{display:block;width:100%;border:0;text-align:left;font-weight:500}
.build label{display:flex;align-items:center;gap:8px;margin:8px 0}.build label span{width:62px;color:var(--quiet)}
.build :is(input:not([type=color],[type=checkbox]),textarea,select){font:inherit;color:inherit;background:#0003;border:1px solid var(--edge);border-radius:3px;padding:7px 8px;min-width:0;flex:1;width:100%}
.build textarea{resize:vertical;display:block;margin-bottom:8px}.build .line{border:1px solid var(--edge);border-radius:5px;padding:10px;margin:10px 0}.build .line h3{margin:0 0 7px;font-size:13px;display:flex;justify-content:space-between;align-items:center}
.build .reply{display:grid;grid-template-columns:1fr auto;gap:5px;margin:7px 0 7px 12px}.build .reply select{grid-column:1/-1}
.build .flag{display:flex;gap:5px;align-items:center;margin:5px 0}.build .line>select{margin-bottom:8px}
.build p{color:var(--quiet);margin:8px 0}.build summary{cursor:pointer;padding:8px 0;font-weight:600}`;

const round = v => Math.round(v*100)/100, nextId = list => String(1+Math.max(0,...list.map(i=>+i.id || 0)));
const KINDS = { people:'Person',...Object.fromEntries(Object.entries(PROPS).map(([k,p])=>[k,p.label])) };

// `cast` lists the people of the chapter being played, and `part` is its number: only they stand in the yard.
export function createEditor({ canvas,camera,places,folk,cast,part,props,solids,talk,story,play }) {
  document.head.append(el('style',{ textContent:STYLE+MAP_STYLE+SHEET_STYLE }));
  const things = document.body.appendChild(el('aside',{ className:'build things',ariaLabel:'Everything in the yard' }));
  const [tools,flags,lists] = [el('div'),el('div'),el('div')]; things.append(tools,flags,lists);
  const detail = document.body.appendChild(el('aside',{ className:'build detail',ariaLabel:'Selected' }));
  const pages = { places,change,close:()=>showPage(null),pick:id=>choose(id && { list:'people',id }) };
  // Goes to line `n` of the chosen person, or to its reply `m`.
  function write(n,m) { const card = detail.querySelectorAll('.line')[n], at = m===undefined ? card.querySelector('textarea') : card.querySelectorAll('.reply')[m].querySelector('input'); at.scrollIntoView({ block:'center' }); at.focus({ preventScroll:true }); }
  const map = createMap({ ...pages,story,write }), sounds = createSounds({ ...pages,redraw:()=>drawDetail(),write(person,n,m) { pages.pick(person.id); showPage(null); write(n,m); } });
  // Right above the picture, so that a talk being tried out stays in front.
  canvas.after(map.root,sounds.root); places.lore ??= '';
  // One of the two pages that cover the yard, or none.
  function showPage(page) { for (const p of [map,sounds]) p.root.hidden = p!==page; things.hidden = !!page; detail.hidden = page===sounds; sounds.quiet(); drawPage(); if (page) page.root.querySelector('button:not([hidden])').focus(); else canvas.focus({ preventScroll:true }); }
  function drawPage() { const person = chosen?.list==='people' ? item() : null; map.draw(person); sounds.draw(person); }
  const spot = { x:START[0],z:START[1],yaw:0 }, past = [];
  // `chosen` is the id with its list, `kind` what the next click puts down.
  let open = false, far = 24, pitch = 0.75, chosen = null, kind = null, dirty = false, gesture = null, message = '', place = null;
  const item = () => chosen && places[chosen.list].find(i=>i.id===chosen.id);
  // Whoever sits moves onto the bench within reach.
  const sit = i => { const seat = /^sit/.test(i.act) && seatNear(solids,i.x,i.z); if (seat) Object.assign(i,Object.fromEntries(Object.entries(seat).map(([k,v])=>[k,round(v)]))); return seat; };
  const objectOf = ({ list,id }) => list==='people' ? folk.all.get(id)?.character.root : props.objects.get(id);

  // A run of changes with the same name (one drag, one stretch of typing) is undone in one go.
  function change(name,edit) {
    if (!name || name!==gesture) { past.push(JSON.stringify(places)); if (past.length>200) past.shift(); }
    gesture = name; edit(); dirty = true; message = ''; show();
  }
  function show() { folk.show(cast(),open); props.show(places.props,open); drawThings(); drawPage(); mark(); }
  function undo() { if (!past.length) return; delete places.voice; Object.assign(places,JSON.parse(past.pop())); gesture = null; dirty = true; message = ''; if (!item()) chosen = null; show(); drawFlags(); drawDetail(); }
  function choose(next) { chosen = next; gesture = null; drawThings(); drawDetail(); drawPage(); mark(); }

  function add(kind,x,z) {
    const list = kind==='people' ? 'people' : 'props', id = nextId(places[list]);
    change(null,()=>places[list].push(kind==='people' ? { id,name:'Neighbour '+id,x,z,turn:round(angle(spot.yaw+Math.PI)),...(part()>1 && { chapter:part() }),look:stranger() } : { id,kind,x,z,turn:0 }));
    choose({ list,id });
  }
  function duplicate() { const i = item(); if (!i) return; const { list } = chosen, id = nextId(places[list]); change(null,()=>places[list].push({ ...structuredClone(i),id,x:round(i.x+1),z:round(i.z+1) })); choose({ list,id }); }
  function remove() { if (!item()) return; const { list,id } = chosen; change(null,()=>{ places[list] = places[list].filter(i=>i.id!==id); }); choose(null); }

  let saving = false;
  async function save() {
    if (saving) return;
    const body = JSON.stringify(places); saving = true; message = 'Saving…'; drawThings();
    try {
      const reply = await fetch('/places',{ method:'PUT',headers:{ 'Content-Type':'application/json' },body });
      if (!reply.ok) throw new Error(reply.status===404 || reply.status>=500 ? 'start the game with npm run dev' : await reply.text());
      dirty = JSON.stringify(places)!==body; message = 'Saved to world/places.js';
    } catch (error) { message = 'Not saved: '+error.message; }
    saving = false; drawThings();
  }

  // An outline around the chosen one.
  const outline = new THREE.Box3Helper(new THREE.Box3(),'#ff8a3c'); outline.material.depthTest = false; outline.material.toneMapped = false; outline.renderOrder = 9;
  const PERSON = new THREE.Box3(new THREE.Vector3(-0.3,0,-0.3),new THREE.Vector3(0.3,1.85,0.3)), bounds = new WeakMap(), flip = new THREE.Matrix4();
  // The size of a thing in its own coordinates, before it is turned.
  function boxOf(at) {
    if (at.list==='people') return PERSON;
    const o = objectOf(at); if (bounds.has(o)) return bounds.get(o);
    const box = new THREE.Box3(), part = new THREE.Box3(); o.updateMatrixWorld(true); flip.copy(o.matrixWorld).invert();
    o.traverse(m=>{ if (!m.isMesh) return; if (m.isInstancedMesh) m.computeBoundingBox(); else m.geometry.computeBoundingBox(); box.union(part.copy(m.isInstancedMesh ? m.boundingBox : m.geometry.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(flip)); });
    bounds.set(o,box); return box;
  }
  function mark() { const o = open && item() && objectOf(chosen); if (!o) return outline.removeFromParent(); outline.box.copy(boxOf(chosen)); if (outline.parent!==o) o.add(outline); }

  const caster = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0,1,0)), hit = new THREE.Vector3(), ray = new THREE.Ray();
  function aimAt(e) { caster.setFromCamera(new THREE.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera); }
  function groundAt(e) { aimAt(e); return caster.ray.intersectPlane(ground,hit) && hit.distanceTo(camera.position)<150 ? { x:hit.x,z:hit.z } : null; }
  // Behind the walls and past the kerb nobody could see it or walk there.
  const inYard = ({ x,z }) => x>=YARD.left && x<=YARD.right && z>=YARD.far && z<=YARD.near && String(pushOut(solids.filter(s=>s.tall),x,z,0.01))===String([x,z]);
  function under(e) {
    aimAt(e); let best = null, reach = Infinity;
    for (const list of ['people','props']) for (const { id } of places[list]) {
      const at = { list,id }, o = objectOf(at); if (!o) continue; o.updateMatrixWorld();
      ray.copy(caster.ray).applyMatrix4(flip.copy(o.matrixWorld).invert());
      const d = ray.intersectBox(boxOf(at),hit)?.distanceTo(ray.origin); if (d<reach) { best = at; reach = d; }
    }
    return best;
  }

  let drag = null;
  canvas.addEventListener('pointerdown',e=>{
    if (!open || talk.person) return;
    canvas.focus({ preventScroll:true });
    if (kind && e.button===0) { const at = groundAt(e); if (!at || !inYard(at)) message = 'That is inside a building or outside the yard.'; else { add(kind,round(at.x),round(at.z)); if (!e.shiftKey) kind = null; } return drawThings(); }
    const got = e.button===0 ? under(e) : null; drag = { x:e.clientX,y:e.clientY,pan:e.button!==0 }; canvas.setPointerCapture(e.pointerId);
    if (got) { choose(got); const at = groundAt(e), i = item(); if (at) drag.grip = { x:i.x-at.x,z:i.z-at.z }; else drag = null; }
    else drag.empty = true;
  });
  canvas.addEventListener('pointermove',e=>{
    if (!open || !drag) return;
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
    if (!drag.moved && Math.hypot(dx,dy)<4) return;
    drag.moved = true;
    if (drag.grip) { const at = groundAt(e), i = item(); if (!at || !i) return; const to = { x:round(at.x+drag.grip.x),z:round(at.z+drag.grip.z) }; if (inYard(to)) { change('drag',()=>{ Object.assign(i,to); sit(i); }); place?.(); } return; }
    drag.x = e.clientX; drag.y = e.clientY;
    if (drag.pan) move(-dx*far*0.0011,dy*far*0.0011); else { spot.yaw -= dx*0.0052; pitch = Math.max(0.08,Math.min(1.5,pitch+dy*0.004)); }
  });
  for (const type of ['pointerup','pointercancel']) canvas.addEventListener(type,()=>{ if (open && drag?.empty && !drag.pan && !drag.moved) choose(null); drag = null; gesture = null; });
  canvas.addEventListener('contextmenu',e=>{ if (open) e.preventDefault(); });
  canvas.addEventListener('wheel',e=>{ if (!open) return; e.preventDefault(); far = Math.max(2.5,Math.min(70,far*Math.exp(e.deltaY*0.001))); },{ passive:false });
  // Every click or change of field begins a new step for undo.
  for (const type of ['pointerdown','focusin']) document.addEventListener(type,()=>{ gesture = null; },true);

  addEventListener('keydown',e=>{
    if (!open || talk.person) return;
    const command = e.metaKey || e.ctrlKey, typing = e.composedPath()[0].matches?.('textarea,select,input:not([type=range],[type=checkbox],[type=color])');
    if (command && e.code==='KeyS') { e.preventDefault(); return save(); }
    if (typing) return;
    if (command && e.code==='KeyZ') { e.preventDefault(); undo(); }
    else if (command && e.code==='KeyD') { e.preventDefault(); if (!things.hidden) duplicate(); }
    else if (command || e.altKey) return;
    else if (e.key==='Escape') { if (kind) { kind = null; drawThings(); } else if (things.hidden && !chosen) showPage(null); else choose(null); }
    // These need the yard in sight.
    else if (things.hidden) return;
    else if (e.key==='Delete' || e.key==='Backspace') remove();
    else if (e.code==='KeyR' && item()) { const i = item(); change('turn',()=>{ i.turn = round(angle(i.turn+(e.shiftKey ? -1 : 1)*Math.PI/12)); }); place?.(); }
  });
  addEventListener('beforeunload',e=>{ if (dirty) e.preventDefault(); });

  // Along the picture: right and away from the camera.
  function move(right,ahead) {
    const c = Math.cos(spot.yaw), s = Math.sin(spot.yaw);
    spot.x = Math.max(YARD.left,Math.min(YARD.right,spot.x+c*right-s*ahead)); spot.z = Math.max(YARD.far,Math.min(YARD.near,spot.z-s*right-c*ahead));
  }
  function fly(delta,[right,ahead],fast,eye,aim) {
    const step = delta*(4+far*0.6)*(fast ? 2.5 : 1); move(right*step,ahead*step);
    aim.set(spot.x,0.9,spot.z); eye.set(spot.x+Math.sin(spot.yaw)*Math.cos(pitch)*far,0.9+Math.sin(pitch)*far,spot.z+Math.cos(spot.yaw)*Math.cos(pitch)*far);
  }

  function drawThings() {
    if (!open) return;
    const pick = (list,i,text) => button(text,()=>{ choose({ list,id:i.id }); spot.x = i.x; spot.z = i.z; move(0,0); },{ ariaPressed:chosen?.list===list && chosen.id===i.id });
    const top = things.scrollTop, held = [...things.querySelectorAll('button')].indexOf(document.activeElement);
    tools.replaceChildren(
      el('div',{ className:'row' },button(dirty ? 'Save *' : 'Save',save,{ className:'main' }),button('Undo',()=>undo(),{ disabled:!past.length }),button('Walk here (B)',play),button('Story map',()=>showPage(map)),button('Sounds',()=>{ showPage(sounds); sounds.list(); })),
      el('p',{ role:'status',textContent:message || (kind ? `Click the ground to put down: ${KINDS[kind]}. Hold Shift for several, Esc to stop.` : 'Drag to look, WASD to move, scroll to zoom. Drag a thing to move it, R turns it. T changes the time, E the weather.') }),
      el('h2',{ textContent:'Add' }),el('div',{ className:'row' },...Object.entries(KINDS).map(([k,label])=>button(label,()=>{ kind = kind===k ? null : k; drawThings(); },{ ariaPressed:kind===k }))));
    lists.replaceChildren(
      el('h2',{ textContent:'People' }),el('div',{ className:'list' },...cast().map(p=>pick('people',p,p.name+(p.talk?.length ? ' · talks' : '')+(p.if ? ' · comes and goes' : '')))),
      el('h2',{ textContent:'Props' }),el('div',{ className:'list' },...places.props.map(p=>pick('props',p,`${KINDS[p.kind] ?? p.kind} ${p.id}`))));
    // The buttons are new ones, so give the keyboard its place back.
    things.scrollTop = top; if (held>=0) things.querySelectorAll('button')[held]?.focus({ preventScroll:true });
  }

  // The flags of the story. The tick says whether one is set right now, to try out what depends on it.
  let ticks = [];
  function drawFlags() {
    ticks = [];
    flags.replaceChildren(el('h2',{ textContent:'Flags' }),...places.flags.map(flag=>{
      const tick = el('input',{ type:'checkbox',ariaLabel:'Set now: '+flag.name,title:'Set now' }), name = el('input',{ value:flag.name,ariaLabel:'Name of the flag' });
      tick.onchange = () => story.set(flag.id,tick.checked); ticks.push(()=>{ tick.checked = story.has(flag.id); });
      name.oninput = () => { change('flag'+flag.id,()=>{ flag.name = name.value; }); for (const o of [...detail.querySelectorAll('option[data-lead]'),...flags.querySelectorAll('option[data-lead]')]) if (o.value.replace('!','')===flag.id) o.textContent = o.dataset.lead+flag.name; };
      // What the player's journal says once it is set (journal.js).
      const text = (tag,key,label) => { const input = el(tag,{ value:flag[key] ?? '',placeholder:label,ariaLabel:`${label}: ${flag.name}` }); input.oninput = () => change(key+flag.id,()=>{ if (input.value) flag[key] = input.value; else delete flag[key]; }); return input; };
      const ends = el('input',{ type:'checkbox',checked:!!flag.ends }); ends.onchange = () => change(null,()=>{ if (ends.checked) flag.ends = true; else delete flag.ends; });
      // What it puts into the player's inventory or takes out of it (pockets.js).
      const lei = el('input',{ type:'number',step:1,value:flag.lei ?? '',placeholder:'Lei, below 0 is a price',ariaLabel:'Lei: '+flag.name }); lei.oninput = () => change('lei'+flag.id,()=>{ const n = Math.round(lei.valueAsNumber); if (n) flag.lei = n; else delete flag.lei; });
      return el('div',{},el('div',{ className:'flag' },tick,name,button('✕',()=>removeFlag(flag.id),{ ariaLabel:'Delete flag '+flag.name })),
        el('details',{},el('summary',{ textContent:flag.quest ? 'Journal: '+flag.quest : flag.note ? 'Journal' : 'Not in the journal' }),text('input','quest','Errand'),text('textarea','note','Note'),el('label',{},ends,'Finishes the errand')),
        el('details',{},el('summary',{ textContent:flag.gives || flag.takes || flag.lei ? 'Inventory' : 'Not in the inventory' }),text('input','gives','Gets: name. What it is.'),flagSelect(flag,'takes','Takes nothing away',{ 'Takes what came with: ':'' },'Takes away: '+flag.name),lei));
    }),button('Add a flag',()=>{ change(null,newFlag); nameFlag(); }));
    tell();
  }
  function tell() { for (const update of ticks) update(); drawPage(); }
  // Not a plain number: players keep the ids of what they have done, so an old one must never come back as something else.
  function newFlag() { const flag = { id:crypto.randomUUID().slice(0,8),name:'Flag '+(places.flags.length+1) }; places.flags.push(flag); return flag; }
  function nameFlag() { drawFlags(); drawDetail(); const last = [...flags.querySelectorAll('.flag input:not([type=checkbox])')].at(-1); last.focus(); last.select(); }
  function removeFlag(id) {
    change(null,()=>{
      places.flags = places.flags.filter(f=>f.id!==id); for (const f of places.flags) if (f.takes===id) delete f.takes;
      for (const o of places.people.flatMap(p=>[p,...(p.talk ?? []).flatMap(line=>[line,...line.replies])])) { if (o.set===id) delete o.set; if (o.if?.split(/[|&]/).some(one=>one.replace('!','')===id)) delete o.if; }
    });
    drawFlags(); drawDetail();
  }
  // Chooses a flag for `key` of a line or a reply. `leads` is what to write before the name, and the sign it is saved with.
  function flagSelect(of,key,none,leads,label) {
    const option = (lead,sign,f) => { const o = new Option(lead+f.name,sign+f.id); o.dataset.lead = lead; return o; };
    const select = el('select',{ ariaLabel:label },new Option(none,''),...Object.entries(leads).flatMap(([lead,sign])=>places.flags.map(f=>option(lead,sign,f))),...Object.entries(leads).map(([lead,sign])=>new Option(lead+'a new flag',sign+'new')));
    select.value = of[key] ?? '';
    select.onchange = () => {
      const fresh = select.value.endsWith('new');
      change(null,()=>{ if (fresh) of[key] = select.value.replace('new',newFlag().id); else if (select.value) of[key] = select.value; else delete of[key]; });
      if (fresh) nameFlag();
    };
    return select;
  }

  function drawDetail() {
    place = null; const i = item();
    if (!i) return detail.replaceChildren(el('p',{ textContent:'Click someone or something to change it.' }));
    const person = chosen.list==='people', numbers = [];
    const number = (label,step,get,set) => { const input = el('input',{ type:'number',step,value:get() }); input.oninput = () => { if (Number.isFinite(input.valueAsNumber)) change(label,()=>set(input.valueAsNumber)); }; numbers.push(()=>{ input.value = get(); }); return field(label,input); };
    const parts = [el('h2',{ textContent:person ? 'Person' : KINDS[i.kind] ?? i.kind })];
    if (person) { const input = el('input',{ value:i.name }); input.oninput = () => change('name',()=>{ i.name = input.value; }); parts.push(field('Name',input)); }
    parts.push(number('X',0.1,()=>i.x,v=>{ i.x = v; }),number('Z',0.1,()=>i.z,v=>{ i.z = v; }),number('Turn °',15,()=>Math.round(i.turn*180/Math.PI),v=>{ i.turn = round(angle(v*Math.PI/180)); }));
    if (person) {
      const act = el('select',{},...Object.entries(ACTS).map(([k,label])=>Object.assign(new Option(label,k),{ disabled:/^squat/.test(k) && isLong(i.look) }))); act.value = i.act ?? 'stand';
      act.onchange = () => { change(null,()=>{ if (act.value==='stand') delete i.act; else i.act = act.value; sit(i); }); place?.(); if (/^sit/.test(i.act) && !seatNear(solids,i.x,i.z)) { message = 'Drag them onto a bench.'; drawThings(); } }; parts.push(field('Doing',act));
    }
    if (person) parts.push(field('When',flagSelect(i,'if','Always here',{ 'Here if: ':'','Here unless: ':'!' },'When this person is here')));
    if (PROPS[i.kind]?.colour) { const input = el('input',{ type:'color',value:i.colour ?? PROPS[i.kind].colour }); input.onchange = () => change('colour',()=>{ i.colour = input.value; }); parts.push(field('Colour',input)); }
    if (person) { const notes = el('textarea',{ rows:3,value:i.notes ?? '',ariaLabel:'Notes',placeholder:'Who they are and what is true about them. Players never see this.' }); notes.oninput = () => change('notes',()=>{ if (notes.value) i.notes = notes.value; else delete i.notes; }); parts.push(el('h2',{ textContent:'Notes' }),notes); }
    parts.push(el('div',{ className:'row' },button('Duplicate',duplicate),button('Delete',remove)));
    if (person) {
      const talks = el('div'), look = el('details',{},el('summary',{ textContent:'Appearance' })), looks = mountEditor(look,{ value:i.look,onChange(next) { change('look',()=>{ i.look = next; }); } });
      look.insertBefore(button('Someone else',()=>{ change(null,()=>{ i.look = stranger(); }); looks.setValue(i.look); }),look.lastChild);
      drawTalk(talks,i); parts.push(el('h2',{ textContent:'Conversation' }),talks,look);
    }
    detail.replaceChildren(...parts); place = () => numbers.forEach(update=>update());
  }

  // One card for each line, with the replies the player can give and where each of them leads.
  function drawTalk(box,person) {
    const lines = person.talk ?? [], redraw = edit => { change(null,edit); drawTalk(box,person); };
    const caption = line => `Goes to ${lines.indexOf(line)+1}. ${line.says.slice(0,34) || '…'}`;
    const newLine = () => { const line = { id:nextId(lines),says:'',replies:[] }; (person.talk ??= []).push(line); return line; };
    // Which line opens the talk once this one has. At the end of such a row a person has no more to say.
    const nextSelect = (line,n) => { const next = el('select',{ ariaLabel:`What opens the talk after line ${n+1}` },new Option('The next time: no other line',''),...lines.filter(l=>l!==line).map(l=>{ const o = new Option('The next time: '+caption(l),l.id); o.dataset.lead = 'The next time: '; return o; })); next.value = line.next ?? ''; next.onchange = () => redraw(()=>{ if (next.value) line.next = next.value; else delete line.next; }); return next; };
    box.replaceChildren(...lines.map((line,n)=>{
      const says = el('textarea',{ rows:2,value:line.says,ariaLabel:`Line ${n+1}`,placeholder:`What ${person.name} says` });
      says.oninput = () => { change('says'+line.id,()=>{ line.says = says.value; }); for (const o of box.querySelectorAll('option')) if (o.value===line.id) o.textContent = (o.dataset.lead ?? '')+caption(line); };
      return el('div',{ className:'line' },
        el('h3',{ textContent:n ? `Line ${n+1}` : 'Line 1, the start' },button('Delete',()=>redraw(()=>{
          person.talk = lines.filter(l=>l!==line); for (const l of person.talk) { for (const way of ['next','to']) if (l[way]===line.id) delete l[way]; for (const r of l.replies) if (r.to===line.id) delete r.to; } delete person.talk[0]?.if; if (!person.talk.length) delete person.talk;
        }),{ ariaLabel:`Delete line ${n+1}` })),says,sounds.control({ person,of:line,n }),
        ...(n ? [flagSelect(line,'if','Reached only through replies',{ 'Opens the talk if: ':'','Opens the talk unless: ':'!' },`When line ${n+1} opens the talk`)] : []),
        nextSelect(line,n),
        ...line.replies.map((reply,m)=>{
          const answer = el('input',{ value:reply.says,ariaLabel:`Reply ${m+1} to line ${n+1}`,placeholder:'What the player answers' }); answer.oninput = () => change('reply'+line.id+m,()=>{ reply.says = answer.value; });
          const to = el('select',{ ariaLabel:`Where reply ${m+1} leads` },new Option('Ends the conversation',''),...lines.map(l=>new Option(caption(l),l.id)),new Option('Goes to a new line','new')); to.value = reply.to ?? '';
          to.onchange = () => redraw(()=>{ if (to.value==='new') reply.to = newLine().id; else if (to.value) reply.to = to.value; else delete reply.to; });
          return el('div',{ className:'reply' },answer,button('✕',()=>redraw(()=>line.replies.splice(m,1)),{ ariaLabel:`Delete reply ${m+1}` }),sounds.control({ person,of:reply,n,m }),to,
            flagSelect(reply,'set','Sets no flag',{ 'Sets: ':'' },`Flag set by reply ${m+1}`),flagSelect(reply,'if','Always offered',{ 'Offered if: ':'','Offered unless: ':'!' },`When reply ${m+1} is offered`));
        }),button('Add a reply',()=>redraw(()=>line.replies.push({ says:'' }))));
    }),el('div',{ className:'row' },button('Add a line',()=>redraw(newLine)),...(lines.length ? [button('Try it',()=>talk.start(person))] : [])));
  }

  return {
    spot,fly,tell,
    open() { open = true; sounds.list(); show(); drawFlags(); drawDetail(); canvas.focus({ preventScroll:true }); },
    close() { open = false; sounds.quiet(); sounds.stop(); kind = drag = null; mark(); folk.show(cast()); props.show(places.props); }
  };
}

const angle = a => Math.atan2(Math.sin(a),Math.cos(a));
