// Writes what the game says into the story wiki, a private repository beside this one (../raion-story): `npm run wiki`. On each page everything
// below LINE is written anew, and what somebody wrote above it is never touched. Then it names the people and errands the wiki does not know.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readdir,readFile,writeFile } from 'node:fs/promises';
import { join,resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import places from '../world/places.js';
import { CHAPTERS,flagsOf,peopleOf } from '../chapter.js';
import { soundName } from './places-file.mjs';

export const LINE = '<!-- `npm run wiki` writes everything below this line. Write above it. -->';
export const pageOf = name => `people/${soundName(name+'.mp3').slice(0,-4)}.md`;
export const written = page => page.split(LINE)[0].trimEnd();
export const fill = (page,facts) => `${written(page)}\n\n${LINE}\n\n## From the game\n\n${facts}\n`;

const list = items => items.join('\n'), hour = clock => `${Math.floor(clock)}:${String(Math.round(clock%1*60)).padStart(2,'0')}`, when = c => c ? ` *(if \`${c}\`)*` : '', questsOf = flags => [...new Set(flags.map(f=>f.quest).filter(Boolean))];
const line = l => list([`- ${l.by ? l.by+': ' : ''}„${l.says}”${when(l.if)}`,...l.replies.map(r=>`  - „${r.says}”${when(r.if)}${r.set ? ` sets \`${r.set}\`` : ''}`)]);

export function personFacts(name,{ people,flags }) {
  const all = people.filter(p=>p.name===name), notes = [...new Set(all.map(p=>p.notes).filter(Boolean))];
  return [...notes,...all.map(p=>{
    const talk = p.talk ?? [], set = talk.flatMap(l=>l.replies.map(r=>r.set)), errands = questsOf(flags.filter(f=>set.includes(f.id)));
    return [`### Chapter ${p.chapter ?? 1}${when(p.if)}`,...(errands.length ? [`Errands: ${errands.join(', ')}.`] : []),
      talk.length ? `<details><summary>What is said (${talk.length})</summary>\n\n${list(talk.map(line))}\n\n</details>` : 'Says nothing.'].join('\n\n');
  })].join('\n\n');
}
export function chapterFacts(chapter,{ people,flags }) {
  if (!chapter.start) return `${chapter.day}. Players are only told that it is coming: „${chapter.soon}”`;
  const own = flagsOf(chapter,flags), here = [...new Set(peopleOf(chapter,people).map(p=>p.name))], loose = own.filter(f=>!f.quest);
  return [`${chapter.day}, ${hour(chapter.clock)}, ${chapter.hour}, ${chapter.weather}.${chapter.remark ? ` „${chapter.remark}”` : ''}${chapter.soon ? ' Players are only told that it is coming.' : ''}`,
    `**People:** ${here.map(name=>`[${name}](../${pageOf(name)})`).join(' · ')}`,
    ...questsOf(own).map(q=>`### ${q}\n\n${list(own.filter(f=>f.quest===q).map(f=>`- \`${f.id}\` „${f.note}”${f.ends ? ' **Ends it.**' : ''}`))}`),
    ...(loose.length ? [`### Other flags\n\n${list(loose.map(f=>`- \`${f.id}\` ${f.name}`))}`] : []),
    ...(chapter.letter.length ? [`### The letter home\n\n${list(chapter.letter.map(l=>`- „${l.says}”${when(l.if)}`))}`] : [])].join('\n\n');
}
export const homeFacts = (version,{ people,flags }) => [`Raion ${version}.`,list(['| Chapter | People | Lines | Errands |','|---|---|---|---|',...CHAPTERS.map(c=>{
  const here = peopleOf(c,people); return `| ${c.name}${c.soon ? ' (only announced)' : ''} | ${new Set(here.map(p=>p.name)).size} | ${here.flatMap(p=>p.talk ?? []).length} | ${questsOf(flagsOf(c,flags)).length} |`;
})])].join('\n\n');

// The page of each thing in the game with its facts, and the errands that have to be told of in what somebody wrote there. `files` are the pages of the chapters.
export const pagesFor = (data,version,files) => [
  { page:'README.md',facts:homeFacts(version,data),errands:[] },
  ...CHAPTERS.map((c,i)=>({ page:'chapters/'+(files.find(f=>f.startsWith(`${i+1}-`)) ?? `${i+1}-….md`),facts:chapterFacts(c,data),errands:questsOf(flagsOf(c,data.flags)) })),
  ...[...new Set(data.people.map(p=>p.name))].map(name=>({ page:pageOf(name),facts:personFacts(name,data),errands:[] }))
];

if (process.argv[1]===fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../',import.meta.url));
  // Beside the repository itself, also when this runs in one of its worktrees.
  const wiki = resolve(execFileSync('git',['rev-parse','--path-format=absolute','--git-common-dir'],{ cwd:root,encoding:'utf8' }).trim(),'../../raion-story');
  if (!existsSync(wiki)) { console.error(`There is no wiki at ${wiki}. It is private: clone raion-story there.`); process.exit(1); }
  const { version } = JSON.parse(await readFile(join(root,'package.json'),'utf8')), gaps = []; let count = 0;
  for (const { page,facts,errands } of pagesFor(places,version,await readdir(join(wiki,'chapters')))) {
    const file = join(wiki,page); if (!existsSync(file)) { gaps.push(`${page} does not exist`); continue; }
    const old = await readFile(file,'utf8'); gaps.push(...errands.filter(q=>!written(old).includes(q)).map(q=>`${page} does not mention the errand „${q}”`));
    await writeFile(file,fill(old,facts)); count++;
  }
  console.log(`${count} pages written in ${wiki}, from Raion ${version}.`); for (const gap of gaps) console.log('  '+gap);
}
