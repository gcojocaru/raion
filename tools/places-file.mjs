import { ACTS, low } from '../character/acts.js';
import { withKiosks } from '../world/kiosk-goods.js';

// What the editor may save: who and what stands in the yard, what people say, and the flags of the story. Written as a module the page can import.
const need = (ok,what) => { if (!ok) throw new TypeError(what); };
const text = v => typeof v==='string', list = Array.isArray;
export const isSound = v => text(v) && /^[a-z0-9-]+\.(mp3|m4a|ogg|wav)$/.test(v);
const sound = v => v===undefined || isSound(v);
// How a text is said, for the voice only: a few words, which are sent in square brackets.
const tone = v => v===undefined || text(v) && /^[^[\]]{1,100}$/.test(v);
// The ID of a voice at ElevenLabs.
export const isVoice = v => text(v) && /^[A-Za-z0-9]{1,64}$/.test(v);
const voiceOf = (who,v) => need(v===undefined || isVoice(v),`the voice of ${who} is not an ID from ElevenLabs`);

// The name under which a sound file is kept: plain letters, so that it works in any address.
export function soundName(file) {
  const [,name,kind] = file.toLowerCase().normalize('NFD').match(/^(.*)\.(mp3|m4a|ogg|wav)$/s) ?? []; need(kind,'a sound is an mp3, m4a, ogg or wav file');
  return (name.replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,'-').replace(/^-/,'').slice(0,60).replace(/-$/,'') || 'sound')+'.'+kind;
}

export function checkPlaces(data) {
  need(list(data?.people) && list(data.props) && list(data.flags ?? []),'needs people, props and flags');
  need(data.lore===undefined || text(data.lore),'the lore is a text'); voiceOf('the player',data.voice);
  const { flags = [] } = data, known = id => id===undefined || withKiosks(flags).some(f=>f.id===id), condition = c => c===undefined || (text(c) && c.split(/[|&]/).every(one=>known(one.replace(/^!/,''))));
  for (const [kind,items] of [['person',data.people],['prop',data.props],['flag',flags]]) {
    need(items.every(i=>text(i?.id) && i.id) && new Set(items.map(i=>i.id)).size===items.length,`every ${kind} needs its own id`);
    if (kind==='flag') {
      need(items.every(f=>text(f.name) && f.id[0]!=='!'),'every flag needs a name'); need(items.every(f=>f.chapter===undefined || Number.isInteger(f.chapter) && f.chapter>0),'the chapter of a flag is a number from 1');
      for (const f of items) need((f.gives===undefined || text(f.gives) && f.gives) && known(f.takes) && [f.lei,f.worth,f.pays].every(n=>n===undefined || Number.isInteger(n)) && f.pays!==0,`flag „${f.name}” gives a thing by its name, takes what a flag gave, or moves whole lei`);
      for (const f of items) need((f.note===undefined || text(f.note)) && (f.quest===undefined || text(f.quest) && text(f.note)) && (f.ends===undefined || f.ends===true),`flag „${f.name}” needs a note for its errand`);
    }
    else for (const i of items) need([i.x,i.z,i.turn].every(Number.isFinite),`${kind} ${i.id} needs x, z and turn`);
  }
  for (const p of data.props) need(text(p.kind) && (p.colour===undefined || /^#[0-9a-f]{6}$/i.test(p.colour)),`prop ${p.id} needs a kind and a plain colour`);
  for (const { id,name,look,act,walk,way,notes,voice,chapter,height,unseen,talk = [],if:when } of data.people) {
    voiceOf(name,voice);
    need((chapter===undefined || Number.isInteger(chapter) && chapter>0) && (height===undefined || Number.isFinite(height)),`the chapter of person ${id} is a number from 1, and the height a number`); need(unseen===undefined || unseen===true && !talk.length,`person ${id}, whom nobody sees, speaks only in the talks of others`);
    need(condition(when) && (act===undefined || text(act) && Object.hasOwn(ACTS,act)) && text(name) && (notes===undefined || text(notes)) && look && typeof look==='object',`person ${id} needs a name, a look, something to do and flags that exist`);
    need(walk===undefined || !low(act) && list(walk) && walk.length>0 && walk.every(s=>[s?.x,s?.z,s?.turn,s?.wait ?? 0].every(Number.isFinite)),`person ${id} needs x, z and turn for every stop of their walk, and stands`);
    need(way===undefined || !low(act) && list(way) && way.length>0 && way.every(s=>[s?.x,s?.z].every(Number.isFinite)),`person ${id} needs x and z for every point of their way, and stands`);
    need(list(talk) && talk.every(l=>text(l?.id) && text(l.says) && sound(l.sound) && tone(l.tone) && condition(l.if) && [l.next,l.to].every(id=>id===undefined || talk.some(o=>o.id===id)) && [l.once,l.pause].every(o=>o===undefined || o===true) && (l.by===undefined || data.people.some(p=>p.name===l.by)) && list(l.replies) && l.replies.every(r=>text(r?.says) && sound(r.sound) && tone(r.tone) && known(r.set) && condition(r.if) && (r.to===undefined || talk.some(o=>o.id===r.to)))),`person ${id} says something broken`);
  }
  return data;
}

export const printPlaces = ({ lore = '',voice,flags = [],people,props }) => `// Who and what stands in the yard. Written by the editor: npm run dev, then press B.\nexport default ${JSON.stringify({ lore,voice,flags,people,props },null,2)};\n`;
