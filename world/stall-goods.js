// What one can buy at the stalls of the bazaar, in numbers and words: no page or renderer here. So far that is the jeans; whoever is behind another stall only talks. How they look is in jeans.js, and ../kiosk.js is the looking and the buying, as at the kiosks.
// `wears` is what it is on the hero: the slot, the piece and its colour, as in ../closet.js, where it hangs from then on.
// Of the cloth itself `dye` is the colour on the stall, `thread` how much the stitches show in it, 0 to 1, `worn` how far it is rubbed pale, 0 to 1, and `boiled` how blotched.
const jeans = (id,lei,name,says,piece,dye,more) => ({ id:'jeans_'+id,from:'stall',goods:'jeans',lei,name,says,wears:['bottom',piece,dye],dye,thread:1,worn:0.5,boiled:0,...more });

// In the order in which they lie on the counter, from left to right.
export const STALL_WARES = [
  jeans('blue',28,'Blugi Levis','Pe ceea parte scrie Lewis. Fermoaru’ îi adevărat.','jeans','#48678c',{ worn:0.8 }),
  jeans('dark',26,'Blugi Lewis','Închiși la culoare. După prima spălare îi albastru și ligheanu’.','jeans','#22314f',{ worn:0.12 }),
  jeans('boiled',32,'Varioncă','Fierți în cratiță, cu clor. Fiecare pereche iese altfel, și asta se cheamă modă.','boiled jeans','#5b7da3',{ worn:0.35,boiled:1 }),
  jeans('black',30,'Blugi negri','Merg și la nuntă, și la înmormîntare. Depinde cu ce față vii.','jeans','#1d1e23',{ worn:0.2,thread:0.12 }),
  jeans('cherry',29,'Blugi vișinii','S-au spălat cu o cămașă roșie. Amu îs model nou.','jeans','#5c1f2b',{ worn:0.35,thread:0.8 })
];
