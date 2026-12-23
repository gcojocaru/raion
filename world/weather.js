// The weathers to choose from, and what each does to the sky and the ground. They come from the driving game sedan-drive.
export const WEATHERS = [{ kind:'clear',label:'Senin' },{ kind:'partly',label:'Parțial noros' },{ kind:'overcast',label:'Înnorat' },
  { kind:'fog',label:'Ceață' },{ kind:'rain',label:'Ploaie',amount:0.7 },{ kind:'snow',label:'Ninsoare',amount:0.7 },{ kind:'storm',label:'Furtună',amount:1 }];
// How much cloud, haze and gloom, and how hard the wind blows.
const LOOK = { clear:[0,0,0,0.15],partly:[0.45,0,0,0.25],overcast:[1,0.12,0.3,0.3],fog:[0.85,1,0.15,0.05],rain:[1,0.5,0.45,0.5],snow:[1,0.45,0.2,0.35],storm:[1,0.6,0.65,1] };

// What the air and the ground head for, every value 0 to 1. The yard keeps its October puddles in dry weather too.
export function airOf(kind) {
  const { kind:known,amount = 0 } = WEATHERS.find(w=>w.kind===kind) ?? WEATHERS[2], [cover,haze,gloom,wind] = LOOK[known];
  const rain = known==='rain' || known==='storm' ? amount : 0, flakes = known==='snow' ? amount : 0;
  return { cover,haze:haze*(amount ? 0.5+0.5*amount : 1),gloom,wind,rain,flakes,wet:rain ? 0.55+0.45*rain : 0.5,snow:flakes ? 0.4+0.6*flakes : 0,storm:known==='storm' ? 1 : 0 };
}
// Moves every value of `air` towards `goal` by at most `most`. Says whether anything moved.
export function ease(air,goal,most) {
  let moved = false;
  for (const key in goal) if (air[key]!==goal[key]) { const d = goal[key]-air[key]; air[key] = Math.abs(d)<=most ? goal[key] : air[key]+Math.sign(d)*most; moved = true; }
  return moved;
}
