// Has ElevenLabs say what the small finds (eggs.js) and the neighbours among themselves (chatter.js) have to say and still say in silence: `npm run voices`. Every text costs credits, once.
import { mkdir,writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { ALOUD,BEHIND } from '../eggs.js';
import { CHATTER } from '../chatter.js';
import places from '../world/places.js';
import voiced from '../world/find-voices.js';
import { soundName } from './places-file.mjs';
import { speak } from './voice.mjs';

const root = new URL('../',import.meta.url), folder = new URL('sounds/talk/',root), key = process.env.ELEVENLABS_API_KEY, keyOf = ([who,text]) => who+': '+text;
// Each is [who, text, how it is said, how its file begins]. Who is `me`, a door, or the name of a neighbour.
const among = CHATTER.flatMap(({ who,lines })=>lines.map(([n,text,tone])=>{ const { name } = places.people.find(p=>p.id===who[n]); return [name,text,tone,name.split(',')[0]]; }));
const said = new Map([...ALOUD,...among].map(part=>[keyOf(part),part])), kept = Object.fromEntries(Object.entries(voiced).filter(([k,file])=>said.has(k) && existsSync(new URL(file,folder))));
const silent = [...said].filter(([k])=>!kept[k]);
const save = () => writeFile(new URL('world/find-voices.js',root),`// Which recording in sounds/talk says what: 'who: text'. Written by tools/voice-finds.mjs.\nexport default ${JSON.stringify(kept,null,2)};\n`);

console.log(`${silent.length} of ${said.size} texts are silent, ${silent.reduce((n,[,[,text]])=>n+text.length,0)} characters.`);
if (!key && silent.length) { for (const [k] of silent) console.log('  '+k); console.error('Put ELEVENLABS_API_KEY=… in the file .env and run this again.'); process.exit(1); }
await mkdir(folder,{ recursive:true });
for (const [k,[who,text,how,begins]] of silent) {
  // A longer "muttering to himself…" tone made the hero's voice say the first words twice.
  const [name,tone] = how ? [who,how] : BEHIND[who] ?? [,'quietly, dry'], voice = name ? places.people.find(p=>p.name===name)?.voice : places.voice;
  const sound = await speak({ voice,text:`[${tone}] ${text}` },key), base = soundName(`${begins ?? (name ? 'usa '+who : 'gind')} ${text.slice(0,40)}.mp3`);
  let file = base; for (let n=2;existsSync(new URL(file,folder));n++) file = base.replace('.',`-${n}.`);
  // Kept at once, so that nothing is paid for twice if a later one fails.
  await writeFile(new URL(file,folder),sound); kept[k] = file; await save(); console.log('♪ '+k);
}
await save();
