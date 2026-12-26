// The inventory: what the hero carries and how much money they have. A flag in world/places.js may put something in the pockets (`gives`), take away
// what another flag gave (`takes`, its id), and bring or cost money (`lei`). What is only carried to be sold has a `worth`, and a flag that `pays` sells all of it and brings the hero one part in so many. As with the journal, everything follows from the flags that are set.
// shortcut: a flag pays only once, so work that can be done again (the bottles) will need a sum of its own in the save.
import { el, button } from './tools/dom.js';
import { many } from './report.js';

// The flags whose things are still there.
export const pockets = (flags,set) => flags.filter(f=>f.gives && set.has(f.id) && !flags.some(o=>set.has(o.id) && (o.takes===f.id || o.pays && f.worth)));
// Never less than nothing: in a save from before the goods of chapter 2 had a price they are not paid for.
export const purse = (flags,set) => Math.max(0,sumOf(flags,set));
const worthOf = (flags,set) => flags.reduce((sum,f)=>sum+(set.has(f.id) ? f.worth ?? 0 : 0),0);
const sumOf = (flags,set) => flags.reduce((sum,f)=>sum+(set.has(f.id) ? (f.lei ?? 0)+(f.pays ? Math.round(worthOf(flags,set)/f.pays) : 0) : 0),0);
// Whether there is money enough for a flag. One that is set is paid for already.
export const affords = (flags,set,id) => set.has(id) || sumOf(flags,set)+(flags.find(f=>f.id===id)?.lei ?? 0)>=0;
const WALLET = 'stall_leather_wallet'; // Whoever has bought one keeps the money in it (world/stall-goods.js).
export const lei = n => many(n,'Un leu','lei');
// The name of a thing ends at the first full stop, and the rest says what it is.
export const nameOf = says => says.split(/\. (.*)/s,2);

// The pictures in textures/pockets, by the id of the flag. What was bought at a kiosk or a stall (`ware`) has one by its own name, and a thing without either is a parcel. They are taken in tools/pockets-studio.js.
export const DRAWN = { key_found:'spanner',seeds:'husks',radio:'radio',clothes:'jacket',sugar_wanted:'hanky',carpet:'carpet',kilo:'sugar',thermos:'thermos',blanket:'tiger',cloth:'oilcloth',runner:'runner',glasses:'glasses',cabbage:'seaweed',tin_taken:'condensed',sugar_got:'sugar',rap:'cassette',rock:'cassette',key_again:'spanner',keep:'player',
  loot_dura:'batteries',loot_blank:'blanks',loot_calc:'calculator',loot_game:'game',loot_karate:'video',loot_walkman:'walkman',loot_dryer:'dryer',loot_telly:'telly',loot_galoshes:'galoshes' };
const WIDE = 5, LEAST = 20;
const picture = name => el('img',{ src:`textures/pockets/${name}.webp`,alt:'' });
export const pictureOf = flag => flag.ware ? (flag.id.startsWith('kiosk_') ? 'kiosk_' : '')+flag.ware : DRAWN[flag.id] ?? 'parcel';
// The slip that says what a flag has just put in the pockets.
export const drawGift = flag => [picture(pictureOf(flag)),el('p',{},el('small',{ textContent:'În inventar' }),el('b',{ textContent:nameOf(flag.gives)[0] }))];

// `uses` has what one can do with a thing, by the id of its flag: the words on a button and what it does.
export function drawPockets(flags,set,uses = {}) {
  const things = [['key','Cheia de la 79. Ușa albastră, cu potcoavă.']], about = el('p',{ className:'about' });
  // What `stacks` shares a slot with others of its kind, and the slot says how many there are.
  const stacks = new Map(); for (const f of pockets(flags,set)) { const drawn = pictureOf(f), same = f.stacks && stacks.get(drawn); if (same) { same[3]++; continue; } const thing = [drawn,f.gives,uses[f.id],1]; things.push(thing); if (f.stacks) stacks.set(drawn,thing); }
  const slots = things.map(([drawn,says,use,many = 1])=>{
    const [name,more = ''] = nameOf(says), slot = button('',()=>pick(),{ className:'slot',ariaLabel:name }), pick = () => {
      for (const s of slots) s.ariaPressed = s===slot; about.replaceChildren(el('b',{ textContent:name }),more,...(use ? [button(use[0],use[1],{ className:'use' })] : []));
    };
    slot.append(picture(drawn)); if (many>1) slot.append(el('small',{ textContent:`×${many}` })); slot.onpointerenter = slot.onfocus = pick; return slot;
  });
  const empty = Math.max(LEAST,Math.ceil(slots.length/WIDE)*WIDE)-slots.length; slots[0].onfocus();
  return [el('header',{},el('h2',{ textContent:'Inventar' }),el('output',{},...(set.has(WALLET) ? [picture('leather_wallet')] : []),lei(purse(flags,set)))),el('div',{ className:'slots' },...slots,...Array.from({ length:empty },()=>el('i',{ className:'slot' }))),about];
}
