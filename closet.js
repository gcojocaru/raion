// The hero's own clothes. They begin the story in a tee, track pants and old sneakers, and all the rest somebody has to give them.
import { readCharacter } from './character/character.js';
import { SLOTS } from './character/character-editor.js';

// What one starts in, and the colours there are to choose from.
export const BASIC = { jacket:'none',jacketColour:'#42648c',top:'tee',shirt:'#8b8a84',bottom:'track pants',trousers:'#1c2b45',footwear:'sneakers',shoes:'#cfc9ba',hat:'none',hatColour:'#33343c' };
const COLOURS = { top:['#8b8a84','#4e5a66','#7a3b30','#46503a'],bottom:['#1c2b45','#22252a','#5a1f26','#2f4236'],footwear:['#cfc9ba','#3d4148','#6b5f4c','#5a2230'] };
// What comes with a flag of world/places.js: the slot, the piece and its colour.
export const GIFTS = { clothes:[['jacket','denim','#5b7391'],['top','cable sweater','#a89a7c']] };
// Additional choices in the wardrobe after the story begins, independent of gifts.
export const WARDROBE = [['jacket','anorak','#657987'],['jacket','cardigan','#69634b']];

// The clothes of somebody, without the rest of them.
export const clothesOf = look => Object.fromEntries(SLOTS.flatMap(([,key,,dye])=>[[key,look[key]],[dye,look[dye]]]));
// The hero is a man. Someone saved as a woman keeps the face, the hair and the height.
export const asMan = look => readCharacter({ ...look,body:'male',bottom:/skirt/.test(look.bottom) ? 'track pants' : look.bottom });

// Who the hero is after a visit: the look, and the clothes the story began in. `saved` is what was kept, if anything, `first` the hero of a new player.
// Whoever was already playing before there was a wardrobe keeps what they wore, also those who never changed anything and so have no look saved.
const BEFORE = { jacket:'denim',jacketColour:'#4d6076',top:'striped shirt',shirt:'#6f5f49',bottom:'jeans',trousers:'#37424f' };
export function comeBack(saved,own,begun,first) {
  const look = asMan(!begun && !own ? { ...(saved ?? first),...BASIC } : saved ?? { ...first,...(begun && BEFORE) });
  return { look,own:clothesOf(asMan({ ...look,...own })) };
}

// The pieces to choose from in each slot, for the character editor: at the beginning the colours of the basic ones, later what one owns.
// That is `own`, the clothes the story began in, and what the flags in `set` have brought. A jacket and a hat can also stay off.
export const basics = () => Object.entries(COLOURS).map(([key,list])=>[key,list.map(colour=>[BASIC[key],colour])]);
export function owned(own,set) {
  return SLOTS.map(([,key,,dye])=>{
    const all = [...(key==='jacket' || key==='hat' ? [['none',own[dye]]] : []),...(own[key]==='none' ? [] : [[own[key],own[dye]]]),...Object.entries(GIFTS).filter(([id])=>set.has(id)).flatMap(([,list])=>list.filter(g=>g[0]===key).map(g=>g.slice(1))),...WARDROBE.filter(([slot,piece,colour])=>slot===key && (own[key]!==piece || own[dye]!==colour)).map(([,piece,colour])=>[piece,colour])];
    return [key,all];
  }).filter(([key,all])=>all.some(([piece])=>piece!=='none'));
}
export const choosy = slots => slots.some(([,all])=>all.length>1);
// Whether somebody wears anything that came with a flag.
export const wears = (look,id) => GIFTS[id].some(([key,piece,colour])=>look[key]===piece && look[SLOTS.find(s=>s[1]===key)[3]]===colour);
