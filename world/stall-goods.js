// What one can buy at the stalls of the bazaar, in numbers and words: no page or renderer here. So far that is the jeans, the toys, the leather, the sneakers, the cassettes, whatever runs on batteries, what the lady with the books has, the flowers, the sunflower seeds, the tools, the sausages, the galoshes, the tracksuits and the socks; whoever is behind another stall only talks. How they look is in jeans.js, toys.js, leather.js, sneakers.js, cassettes.js, electrics.js, attic.js, flowers.js, seeds.js, tools.js, sausages.js, tracksuits.js, socks.js and galoshes.js, and ../kiosk.js is the looking and the buying, as at the kiosks.
// `wears` is what it is on the hero: the slot, the piece and its colour, as in ../closet.js, where it hangs from then on. What comes as two pieces has the other one in `with`.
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

// The toys. `the` is how one speaks of the one he has, `on` where in the flat it stands, on the sill of the living room or on its floor, and `does` what F does with it there (../toys-home.js).
const toy = (id,lei,name,says,the,on,does) => ({ id:'toy_'+id,from:'stall',goods:'toys',lei,name,says,the,on,does });
export const TOYS = [
  toy('chicken',2,'Găinușă cu cheie','O întorci și ciugulește. Ce ciugulește, nu se știe.','găinușa','sill','întoarce găinușa'),
  toy('ball',3,'Minge cu dungă','Una-i deja pe balconu’ cuiva.','mingea','floor'),
  toy('car',4,'Mașinuță','O tragi înapoi și pleacă. Pîn’ la dulap.','mașinuța','floor','trage mașinuța înapoi'),
  toy('roly',5,'Nevaleașcă','O culci, se scoală. Altu’ așa în țară nu-i.','nevaleașca','sill','culcă nevaleașca'),
  toy('doll',8,'Păpușă','Pe cutie scrie Barby. Nu-i greșeală, îi altă fată.','păpușa','sill')
];
// It stays in the pockets, and one plays with it from the inventory (../brick.js).
export const BRICK = { id:'toy_brick',from:'stall',goods:'toys',lei:15,name:'Brick Game',says:'9999 de jocuri. Tăte-s unu’.' };

// The leather. The jackets cost more than anybody in the block has, so whoever cannot pay may still try one on (`tries`) and look at himself in the mirror beside the stall (../mirror.js).
// `worn` is how rubbed it is and `gloss` how much it shines, both 0 to 1.
const leather = (id,lei,name,says,dye,more) => ({ id:'leather_'+id,from:'stall',goods:'leather',lei,name,says,dye,worn:0.3,gloss:0.6,...more }), jacket = (id,lei,name,says,dye,more) => leather(id,lei,name,says,dye,{ wears:['jacket','leather',dye],tries:true,...more });
export const LEATHER = [
  jacket('black',220,'Scurtă neagră','Scîrțîie la fiecare pas. Asta-i din preț.','#1f1b1a',{ gloss:1 }),
  jacket('brown',190,'Scurtă cafenie','Patru buzunare. Ce pui în ele, om vedea.','#4b2c1a',{ worn:0.8,gloss:0.3 }),
  jacket('cherry',205,'Scurtă vișinie','Pînă la prima ploaie îi vișinie.','#5a1f26'),
  leather('cap',18,'Șapcă de piele','Din ce-a rămas de la scurte. Se vede de la care.','#362b26',{ wears:['hat','leather cap','#362b26'] }),
  leather('wallet',6,'Portmoneu','Înăuntru îi deja poza unei femei. Nu-i a ta.','#4a2a1b')
];
// The sneakers. One tries them on standing on cardboard before the stall (../mirror.js). `white` ones show where one has been (../soil.js), and `brings` is what the seller says once they are bought.
const sneakers = (id,lei,name,says,kind,dye,more) => ({ id:'sneakers_'+id,from:'stall',goods:'sneakers',lei,name,says,dye,wears:['footwear',kind,dye],tries:true,...more });
// The first five stand in front, the others behind them.
export const SNEAKERS = [
  sneakers('two',15,'Adidași cu două dungi','Dungi puține, da’ cusute.','two stripes','#59616b'),
  sneakers('three',27,'Adidași cu trei dungi','Scrie Adibas. Dungile îs bune, literele-s din altă cutie.','three stripes','#23407e'),
  sneakers('five',29,'Adidași cu cinci dungi','De aproape îs dungi. De departe îi zebră.','five stripes','#1d1e22'),
  sneakers('white',32,'Adidași albi','Albi pînă la prima baltă.','four stripes','#e9e6dc',{ white:true }),
  sneakers('odd',9,'Adidași desperecheați','Stîngu’ îi cu trei, dreptu’ cu patru. În medie, firmă.','odd stripes','#6a2028',{ brings:'sister' }),
  sneakers('star',22,'Chedi înalți, negri','Pe steluță scrie Convers. Steluța are șapte colțuri, să ajungă.','high canvas','#1f1e20'),
  sneakers('red',24,'Chedi înalți, roșii','Șireturi îs cît pentru doi oameni.','high canvas','#9c2320'),
  sneakers('balls',12,'Chedi chinezești','Pe ei îs desenate două mingi. Nici una nu-i inclusă.','canvas','#2f4a78'),
  sneakers('air',33,'Adidași Nice','Cu pernă de aer. Aeru’ îi din Istanbul.','air window','#c9c6bd'),
  sneakers('flag',31,'Adidași Reebook','Cu doi de o. Unu-i de rezervă.','side flag','#24503f')
];
// The cassettes. `plays` is what is really on it (tapes.js), and the seller puts it in as soon as one looks at it (../tape-deck.js). `title` is what stands on the cover.
const tape = (id,lei,name,says,plays,more) => ({ id:'tape_'+id,from:'stall',goods:'cassettes',lei,name,says,plays,...more });
export const TAPES = [
  tape('metal',6,'Metal 95','Pe copertă-i un craniu. Înăuntru-i un vals.','waltz'),
  tape('techno',8,'Techno Ibiza','Ibiza-i după Ialoveni.','techno'),
  tape('italia',7,'Italia Hituri','Scrie Italia. Cu un singur l, de data asta.','italia'),
  tape('popsa',8,'Popsa 95','Trasă de la televizor. La refren sună telefonu’.','popsa'),
  tape('rap',9,'Rap','Cea mai cerută. Nimeni nu știe de ce.','rap'),
  tape('blank',3,'Casetă fără nume','Nu scrie nică și nu-i nică. Singura cinstită.','blank',{ brings:'honest' })
];
// What the old electrician sells. The two torches light up at L and the watch shows at H (../torch.js, ../watch.js), the calculator is used from the inventory (../calculator.js), and the alarm clock goes on the kitchen table (../alarm.js).
// `burns` is how many seconds of light are in the batteries: the chrome torch comes with some, and there are four packets more. After `counts` the card says how many one has.
const electric = (id,lei,name,says,more) => ({ id:'elec_'+id,from:'stall',goods:'batteries',lei,name,says,...more });
export const ELECTRICS = [
  electric('torch',9,'Fonar chinezesc','Bate pînă la blocu’ de vizavi. Acolo tot nu-i lumină.',{ burns:240 }),
  electric('dynamo',6,'Fonar cu dinam','Strîngi și luminează. Baterii nu cere, numai palmă.',{ brings:'palm' }),
  electric('watch',12,'Ceas Montana','Șaisprezece melodii. Cînd să tacă, hotărăște el.'),
  electric('calc',4,'Calculator','Merge pe lumină. Cînd se ia lumina, nu mai ai ce socoti.'),
  electric('alarm',5,'Ceas deșteptător','Merge înainte cu șapte minute. Așa ajungi la timp.'),
  electric('cells',3,'Baterii','Pe ele scrie Long Life. A cui, nu scrie.',{ burns:240,counts:'Pachete',series:[['Baterii','Pe ele scrie Long Life. A cui, nu scrie.'],['Baterii, pachetu’ doi','Primu’ a fost de probă.'],['Baterii, pachetu’ trei','Fonaru’ mănîncă mai bine ca tine.'],['Baterii, pachetu’ patru','Ultimu’. Moșu’ zice că mai aduce, da’ nu zice cînd.']] })
];
export const [TORCH,DYNAMO,WATCH,CALC,ALARM,CELLS] = ELECTRICS;
// What the lady with the books has brought from home. The camera is raised to the eye with V (../smena.js) and its pictures are developed in the bath (../darkroom.js), the telephone goes to the hall (../telephone.js), the coffee set on the kitchen table (../coffee.js), and the book is read from the inventory (../book.js).
// `shots` is how many pictures there are on a film: the camera comes with the end of one, and there are four more.
const attic = (id,lei,name,says,more) => ({ id:'attic_'+id,from:'stall',goods:'attic',lei,name,says,...more });
export const ATTIC = [
  attic('camera',14,'Aparat foto Smena','Înăuntru îi film de patru poze. Primele opt îs din Odesa, da’ nu-s ale tale.',{ shots:4 }),
  attic('film',4,'Film alb-negru','12 poze. În noiembrie nu se vede diferența.',{ shots:12,counts:'Filme',series:[['Film alb-negru','12 poze. În noiembrie nu se vede diferența.'],['Film alb-negru, al doilea','A expirat în nouăzeci și unu. Nu numai el.'],['Film alb-negru, al treilea','Pe primele două ai prins mai mult degetu’.'],['Film alb-negru, al patrulea','Ultimu’. L-a ținut în frigider, lîngă mărar.']] }),
  attic('phone',3,'Telefon roșu','Fir n-are. La tine în hol nici priza n-are, așa că se potrivesc.'),
  attic('coffee',7,'Serviciu de cofe','Cinci cești, șase farfurioare. Din Germania, de cînd erau două.',{ brings:'saucer' }),
  attic('book',2,'Amintiri din copilărie','Creangă, întreg. Pe prima foaie scrie cui i-a fost dăruită. Nu ție.',{ brings:'flower' })
];
export const [CAMERA,FILM,PHONE,COFFEE,BOOK] = ATTIC;
// The chrysanthemums, by the stem. Each stem is given to a neighbour with G, or goes into a jar at home (../flowers.js). `stacks`: in the inventory those of one colour share a place.
const FIVE = Array.from({ length:5 }), flower = (id,tone,name,says) => ({ id:'flower_'+id,from:'stall',goods:'flowers',lei:1,name,says,tone,stacks:true,counts:'Fire',series:FIVE.map(()=>[name,says]) });
export const FLOWERS = [
  flower('white','#ece8da','Crizantemă albă','Merge la orice. Și la bine, și la rău.'),
  flower('yellow','#e0b02c','Crizantemă galbenă','Zic unii că-i de despărțire. Baba zice că-i de lîngă gard.'),
  flower('red','#8e2338','Crizantemă vișinie','Cea mai scumpă la vedere. Costă cît celelalte.'),
  flower('orange','#c8662a','Crizantemă ruginie','Ultima culoare din noiembrie.'),
  flower('violet','#8b5a94','Crizantemă violetă','Asta a crescut singură. Baba nu știe de unde.')
];
// She sells no even number: one more is hers, up to eight times. Where a stem has gone is a flag too, and either takes it out of the pockets.
export const FREE_STEMS = Array.from({ length:8 },(_,i)=>({ id:'stall_flower_free_'+(i+1),of:FLOWERS[(3*i+1)%5] })), STEMS = [...FLOWERS.flatMap(of=>of.series.map((_,i)=>({ id:`stall_${of.id}_${i+1}`,of }))),...FREE_STEMS];
export const gone = ({ id }) => 'gave_'+id, jarred = ({ id }) => 'jar_'+id;
const FLOWER_FLAGS = [...FREE_STEMS.map(({ id,of })=>({ id,name:'One more, so that it is not even',chapter:2,ware:of.id,stacks:true,gives:`${of.name}. ${of.says}` })),...STEMS.flatMap(s=>[{ id:gone(s),name:`Given to somebody: ${s.id}`,chapter:2,takes:s.id },{ id:jarred(s),name:`In the jar at home: ${s.id}`,chapter:2,takes:s.id }])];
// The sunflower seeds of Lena’s grandmother, by the glass, each in a cornet of newspaper (../seeds.js). An empty one is unfolded and read (scraps.js, ../scrap.js): the flag that says so takes the cornet and leaves the scrap.
export const CORNET = { id:'seeds_cornet',from:'stall',goods:'seeds',lei:1,name:'Cornet cu răsărită',says:'Un pahar cu vîrf. Hîrtia îi din „Vocea curții” și intră în preț.',stacks:true,counts:'Cornete',series:Array.from({ length:8 },()=>['Cornet cu răsărită','Q – ronțăi. X – arunci la hulubi. Cojile-s în buzunar, cum te-a învățat Lena.']) };
export const eaten = n => 'ate_seeds_'+n;
export const SEED_FLAGS = CORNET.series.map((_,i)=>({ id:eaten(i+1),name:`Emptied a cornet of seeds: ${i+1}`,chapter:2,takes:'stall_seeds_cornet_'+(i+1),ware:'seeds_scrap',stacks:true,gives:'Bucăți din „Vocea curții”. Fiecare a fost cornet. Miros a prăjit.' }));
// The tools of the old man on the ground (../tools.js). A burnt bulb goes into a lamp on the stairs, and the good one from there into the pocket: which is where are flags, a bulb at a time, and the module keeps on which floor. The plane is only looked at (`keeps` names his line), and in the last box he buys (`wants`).
export const BULB = { id:'tools_bulb',from:'stall',goods:'tools',lei:1,name:'Bec ars',says:'Nu lucrează, garantat. Pe scară, sub lampă, încape în locu’ unuia bun.',stacks:true,counts:'Becuri',brings:'bulb',series:Array.from({ length:3 },()=>['Bec ars','Nu lucrează, garantat. Pe scară, sub lampă, încape în locu’ unuia bun.']) };
export const OIL = { id:'tools_oil',from:'stall',goods:'tools',lei:2,name:'Oloi de mașină',says:'Cu cioc lung. Pentru tăt ce scîrțîie: scrînciobu’ din ogradă, ușa de-acasă.' };
export const HAMMER = { id:'tools_hammer',from:'stall',goods:'tools',lei:4,name:'Ciocan și cuie',says:'Șase cuie drepte, restu’ din pod. Pentru pozele făcute de tine, pe peretele tău din sufragerie.' };
const TOOLS = [BULB,OIL,HAMMER];
export const taken = n => 'bulb_out_'+n, soldOn = n => 'bulb_sold_'+n, putBack = n => 'bulb_back_'+n, BULBS = BULB.series.map((_,i)=>i+1);
// The good bulbs he has in his pocket.
export const goodBulbs = has => BULBS.filter(n=>has(taken(n)) && !has(soldOn(n)) && !has(putBack(n)));
export const OILED = { swings:'oiled_swings',door:'oiled_door' };
const TOOL_FLAGS = [...Object.values(OILED).map(id=>({ id,name:`Some oil on what squeaks: ${id}`,chapter:2 })),...BULBS.flatMap(n=>[{ id:taken(n),name:`A burnt bulb on the stairs, and the good one out: ${n}`,chapter:2,takes:`stall_${BULB.id}_${n}`,ware:'tools_good',stacks:true,gives:'Bec bun. Îi de pe scară. Îl pui la loc, ori îl vinzi la moșu’ de la scule.' },{ id:soldOn(n),name:`Sold a good bulb: ${n}`,chapter:2,takes:taken(n),lei:2 },{ id:putBack(n),name:`Put a good bulb back: ${n}`,chapter:2,takes:taken(n) }])];
export const PLANE = { id:'tools_plane',goods:'tools',keeps:'plane',name:'Rindea',says:'Fag, neagră de la mînă. Cu dînsa s-au făcut ușile la jumate de Botanica.' };
export const WANTED = { id:'tools_wanted',goods:'tools',wants:has=>{ const [n] = goodBulbs(has); return n && soldOn(n); },brings:'good',lei:2,name:'Caut becuri bune',says:'Să ardă. De unde-s, nu întreabă nimeni.' };
// The sausages (../sausages.js). Two pieces are for tasting (`tastes`: the flag of the next one), and at the third he says something. A hot one is held in the hand and eaten with Q, one at a time (`waits`). The smoked ring hangs in the kitchen, and a slice of it is eaten, or left beside the cat of the shop.
const wurst = (id,lei,name,says,more) => ({ id:'sausage_'+id,from:'stall',goods:'sausages',lei,name,says,...more }), many = n => Array.from({ length:n },(_,i)=>i+1);
export const HOT = many(6), SLICED = many(6), TASTES = many(3), tasted = n => 'tasted_sausage_'+n, ateHot = n => 'ate_sausage_'+n, sliced = n => 'sausage_slice_'+n, ateSlice = n => 'ate_slice_'+n, catSlice = n => 'cat_slice_'+n;
export const hotOnes = has => HOT.filter(n=>has('stall_sausage_hot_'+n) && !has(ateHot(n))), slices = has => SLICED.filter(n=>has(sliced(n)) && !has(ateSlice(n)) && !has(catSlice(n)));
export const TASTE = { id:'sausage_taste',goods:'sausages',tastes:has=>{ const n = TASTES.find(n=>!has(tasted(n))); return n && tasted(n); },name:'De gustat',says:'Pe vîrfu’ cuțitului. Prima bucată-i ca să știi, a doua ca să fii sigur.' };
const FRESH = ['Cîrnaț fierbinte','Cu muștar și pîine, pe hîrtie. Q – muști. Cît îi cald, ți-i cald și ție.'];
export const SAUSAGE = wurst('hot',3,...FRESH,{ stacks:true,counts:'Luate',waits:has=>hotOnes(has).length>0,series:HOT.map(()=>FRESH) });
export const RING = wurst('ring',5,'Cîrnaț afumat','Un cerc întreg. Se ține în cui, în bucătărie, și se taie cîte o felie.');
// The old man in the smoke: he gets a hot one, he gives half of his bread, and the seller gives the money back.
export const FED = 'sausage_fed', REPAID = 'sausage_repaid', ATE_BREAD = 'ate_bread';
const SAUSAGE_FLAGS = [...TASTES.map(n=>({ id:tasted(n),name:`Tasted the sausage: ${n}`,chapter:2 })),...HOT.map(n=>({ id:ateHot(n),name:`A hot sausage eaten or given away: ${n}`,chapter:2,takes:'stall_sausage_hot_'+n })),
  { id:FED,name:'A sausage for the old man in the smoke, and half his bread',chapter:2,ware:'sausage_bread',gives:'Jumate de pîine. Îi de-acasă, din sobă. Q – rupi din ea.' },{ id:REPAID,name:'The money for his sausage came back',chapter:2,lei:3 },{ id:ATE_BREAD,name:'Ate the half of the bread',chapter:2,takes:FED },
  ...SLICED.flatMap(n=>[{ id:sliced(n),name:`Cut a slice of the ring: ${n}`,chapter:2,ware:'sausage_slice',stacks:true,gives:'Felie de cîrnaț. Q – o mănînci. Da’ și pisica de la magazin are nas.' },{ id:ateSlice(n),name:`Ate a slice: ${n}`,chapter:2,takes:sliced(n) },{ id:catSlice(n),name:`Left a slice beside the cat: ${n}`,chapter:2,takes:sliced(n) }])];
// The galoshes (../galoshes.js). At first there are only left ones. Once the man with the right ones has his lefts from the depot (`MET`, a flag of chapter 3) the two stand together: then there are pairs, and whoever has two lefts gives one for a right one (`swaps`: the flag of that).
export const MET = 'galoshes_sold', SWAPPED = 'galosh_swapped';
const galosh = (id,lei,name,says,more) => ({ id:'galosh_'+id,from:'stall',goods:'galoshes',lei,name,says,...more });
export const LEFTS = galosh('lefts',3,'Doi galoși stîngi','Se trag peste încălțări, și baltă nu mai este. Merg bine. Drept – mai puțin.',{ brings:'lefts' }), PAIR = galosh('pair',5,'Galoși, pereche','Un stîng și un drept. Primii de doi ani încoace.');
export const SWAP = { id:'galosh_swap',goods:'galoshes',swaps:has=>has('stall_galosh_lefts') && !has(SWAPPED) ? SWAPPED : undefined,brings:'swap',name:'Un drept pentru un stîng',says:'Dai unu’ de-al tău, iei unu’ de-al lui. Lei nu cere nimeni.' };
export const galoshesOf = has => has('stall_galosh_pair') || has(SWAPPED) ? 'pair' : has('stall_galosh_lefts') ? 'lefts' : null;
const GALOSH_FLAGS = [{ id:SWAPPED,name:'A left galosh for a right one',chapter:3,takes:'stall_galosh_lefts',ware:PAIR.id,gives:`${PAIR.name}. ${PAIR.says}` }];
// The tracksuits, each a jacket and trousers (`with`). Whoever sells them runs against him, to the hall and back (../lap.js): when she is first he gets one of them for less, once (`off`: how much, and the flag of that), and when she is second again he gets her stopwatch.
export const FIRST = 'lap_first', CHEAPER = 'lap_cheaper', STOPWATCH = 'lap_stopwatch', LESS = 3;
const suit = (id,lei,name,says,dye) => ({ id:'suit_'+id,from:'stall',goods:'tracksuits',lei,name,says,wears:['jacket',id,dye],with:['bottom',id+' pants',dye],dye,off:has=>has(FIRST) && !has(CHEAPER) ? { lei:LESS,flag:CHEAPER } : null });
export const SUITS = [
  suit('parachute',18,'Costum „Parașută”','Fîșîie. Cine te așteaptă știe de la colț că vii.','#4b2478'),
  suit('abibas',16,'Costum „Abibas”','O dungă în plus, la același preț.','#17181c'),
  suit('cccp',14,'Costum „СССР”','Țara nu mai este. Guma ține.','#1d2c55')
];
export const piecesOf = ({ wears,with:other }) => other ? [wears,other] : [wears];
// Whoever wears the silk one is heard.
export const rustles = look => ['jacket','bottom'].some(slot=>/parachute/.test(look[slot]));
const LAP_FLAGS = [{ id:FIRST,name:'She was first, at last: a tracksuit costs less',chapter:2 },{ id:CHEAPER,name:'A tracksuit for less',chapter:2,lei:LESS },{ id:STOPWATCH,name:'The stopwatch of the woman with the tracksuits',chapter:2,ware:'stopwatch',gives:'Secundometru. „Агат”, din Zlatoust. Amu fiecare fugă pînă la hală și înapoi are timp.' }];
// The socks (../socks.js): at home he walks around in them, and wool keeps the feet warm (`warm`). `look` is which picture of socks.js they have.
const sock = (look,lei,name,says,more) => ({ id:'socks_'+look,from:'stall',goods:'socks',lei,look,name,says,...more });
export const SOCKS = [sock('black',1,'Ciorapi negri','Bumbac curat. Scrie și pe dînșii.'),sock('rhombs',2,'Ciorapi cu romburi','Verzi, cu romburi roz. Se văd numai cînd te descalți.'),sock('wool',3,'Ciorapi de lînă','Groși. Și uzi tot țin de cald.',{ warm:true })];
// While the teacher gives his lesson the player stands behind his counter (../sock-hour.js). For every pair he finds there is a leu, once (`paired`), `LESSON` is that he did it at all, and at the end he gets his mark on a page, or a ten in place of it.
export const PAIRS_WANTED = ['cherry','mustard','snow','two','rhombs','blues','black','navy'], paired = look => 'socks_pair_'+look, LESSON = 'socks_lesson', MARK = 'socks_mark', TEN = 'socks_ten';
const SOCK_FLAGS = [...PAIRS_WANTED.map(look=>({ id:paired(look),name:`Found the other sock: ${look}`,chapter:2,lei:1 })),{ id:LESSON,name:'Stood behind the socks for a lesson',chapter:2 },{ id:MARK,name:'A mark for the socks',chapter:2,ware:'socks_mark',gives:'Foaie din catalog. Lucru practic, ciorapi. „Se poate și mai bine.”' },{ id:TEN,name:'A ten for the socks',chapter:2,takes:MARK,ware:'socks_ten',gives:'Foaie din catalog. Lucru practic, ciorapi: 10, zece. Cu semnătură.' }];
// The oilcloth (../oilcloth.js): two for the kitchen table, of which one lies on top (`lays`), and the end of a roll for the window on the stairs that has no glass. `look` is which pattern of oilcloth.js they have.
const cloth = (id,look,lei,name,says,more) => ({ id:'oilcloth_'+id,from:'stall',goods:'oilcloth',lei,look,name,says,...more });
export const CLOTHS = [cloth('blue','blue',5,'Cleioncă cu carouri','Albastră, în carouri. Pe masa din bucătărie. Ce se varsă se șterge.',{ lays:true }),cloth('grapes','grapes',6,'Cleioncă cu struguri','Struguri tăt anu’. Pe masa din bucătărie.',{ lays:true })];
export const CLOTH_END = cloth('end','roses',1,'Capăt de cleioncă','De la fundu’ sulului. Tocmai bun pentru geamu’ de pe scară, unde nu-i sticlă.');
export const GLAZED = 'oilcloth_window';
// While she has her tea the player cuts (../cloth-hour.js). For every piece that is right there is a leu, once (`cut`). Windows get a palm more (`palm`), but nobody says so.
export const ORDERS = [{ n:1,cm:100,look:'red' },{ n:2,cm:120,look:'blue' },{ n:3,cm:80,look:'green',window:true },{ n:4,cm:140,look:'grapes' },{ n:5,cm:60,look:'roses',window:true },{ n:6,cm:90,look:'lemons' }];
export const cut = n => 'cloth_cut_'+n, palm = n => 'cloth_palm_'+n;
const CLOTH_FLAGS = [{ id:GLAZED,name:'Oilcloth in the window on the stairs',chapter:2,takes:'stall_'+CLOTH_END.id },...ORDERS.flatMap(({ n,window })=>[{ id:cut(n),name:`Cut a piece of oilcloth: ${n}`,chapter:2,lei:1 },...(window ? [{ id:palm(n),name:`A palm more for a window: ${n}`,chapter:2 }] : [])])];
// The carpets (../carpets.js): two for the wall beside the bed, of which one hangs there, and a small one before it. Whoever carries the long one to the gate (../carry.js) gets a leu for everything he did not hit, once.
const carpet = (look,lei,name,says,more) => ({ id:'carpet_'+look,from:'stall',goods:'carpets',lei,look,name,says,...more });
export const CARPETS = [carpet('deer',9,'Covor cu cerbi','De pluș, cu cerbi la izvor. Se atîrnă la pat.',{ hangs:true }),carpet('roses',11,'Covor cu trandafiri','Trandafiri pe negru, ca la bunica. Se atîrnă la pat.',{ hangs:true })];
export const CARPET_RUG = carpet('rug',3,'Carpetă','Mică, cu romburi. Să nu pui picioarele drept pe linoleum.');
export const CARRIED = 'carpet_carried', carried = n => 'carpet_leu_'+n;
const CARPET_FLAGS = [{ id:CARRIED,name:'Carried the carpet to the gate',chapter:2 },...[1,2,3,4,5].map(n=>({ id:carried(n),name:`For the carpet: leu ${n}`,chapter:2,lei:1 }))];
// The car parts (../spares.js): the dog stands beside the radio and nods, the horn is the doorbell from then on, and the knob hangs on the chain of the cistern. Each is put there once with F.
const spare = (id,lei,name,says) => ({ id:'spare_'+id,from:'stall',goods:'spares',lei,name,says });
export const DOG = spare('dog',3,'Cățeluș care dă din cap','De pus la geamu’ din spate. Mașină n-ai, da’ radiou ai. Zice „da” la orice.'), HORN = spare('horn',5,'Claxon de Jiguli','Două glasuri. În loc de sonerie: cine sună la ușă se aude pînă la gară.'), KNOB = spare('knob',2,'Nucă cu trandafir','De la schimbător, cu trandafir înăuntru. Merge la lanțu’ de la veceu.');
export const SPARES = [DOG,HORN,KNOB];
// Whoever holds the lamp for him (../hold-lamp.js) gets a leu for every part that comes off whole, and one for never being shouted at, once. `COIN` is that he found out about the spanner of 14.
export const LAMP = 'lamp_held', COIN = 'lamp_coin', SHOUTED = 'lamp_shouted', lamp = n => 'lamp_leu_'+n;
const LAMP_FLAGS = [{ id:LAMP,name:'Held the lamp for the man with the parts',chapter:2 },{ id:COIN,name:'A coin beside the 14, in place of the 13',chapter:2 },{ id:SHOUTED,name:'He had to be told where the light goes',chapter:2 },...[1,2,3,4,5].map(n=>({ id:lamp(n),name:`For the lamp: leu ${n}`,chapter:2,lei:1 }))];
// The pots (../pots.js, ../kettle.js): the kettle takes the place of the old one on the stove, the mugs of the kindergarten stand on the sill of the kitchen, and the colander hangs on its lamp. Each is put there once with F.
const ware79 = (id,lei,name,says,more) => ({ id:'kitchen_'+id,from:'stall',goods:'kitchen',lei,name,says,...more }), mug = (look,name,says,more) => ware79('mug_'+look,2,name,says,{ look,...more });
export const KETTLE = ware79('kettle',5,'Ceainic cu fluier','Cînd fierbe, șuieră. Îl auzi și din baie.'), SIEVE = ware79('sieve',3,'Strecurătoare','Pentru macaroane. Sau pentru lampă, cine are lampă și n-are macaroane.');
export const MUGS = [mug('cherry','Cană cu cireșe','De la grădiniță. Fiecare avea desenu’ lui, ca să n-o încurce.'),mug('duck','Cană cu rățușcă','De la grădiniță. Toarta îi pentru o mînă mică.'),mug('umbrella','Cană cu umbreluță','De la grădiniță. Pe fund scrie 14.',{ brings:'umbrella' })];
export const KITCHENWARE = [KETTLE,...MUGS,SIEVE];
// Whoever knocks on her pots (../pots.js) gets a leu for every two he was right about, and one more for all eight, once. `SNAIL` is the fourth mug, for whoever knocks her tune back to her. It is not for sale.
export const KNOCKED = 'pots_knocked', SNAIL = 'pots_snail', SNAIL_HOME = 'home_kitchen_mug_snail', knocked = n => 'pots_leu_'+n;
const POT_FLAGS = [{ id:KNOCKED,name:'Knocked on the pots of the bazaar',chapter:2 },{ id:SNAIL,name:'The mug with the snail',chapter:2,ware:'kitchen_mug_snail',gives:'Cană cu melc. De la grădiniță. Pe fund nu scrie nică: asta a fost a ei.' },{ id:SNAIL_HOME,name:'At home: the mug with the snail',chapter:2,takes:SNAIL },...[1,2,3,4,5].map(n=>({ id:knocked(n),name:`For the pots: leu ${n}`,chapter:2,lei:1 }))];
// What the lady with the pickles sells (../pantry.js): a jar of cucumbers that stands where the fridge was, a tea mushroom for the sill of the bedroom, and oil in a bottle of lemonade. Of the cucumbers there are `CUCUMBERS`, and for the empty jar she gives a leu back. The mushroom grows with every tea, up to `LAYERS`.
const pickled = (id,lei,name,says,more) => ({ id:'jars_'+id,from:'stall',goods:'jars',lei,name,says,...more });
export const CUCUMBER = pickled('cucumbers',3,'Borcan cu castraveți','Trei litri, după soacră-sa. Borcanu’ gol îl ia înapoi cu un leu.'), MUSHROOM = pickled('mushroom',2,'Ciupercă de ceai','Vie. Bea ceai dulce și crește. Cei care o au nu știu nici ei ce-i.',{ brings:'mushroom' }), LEMONADE = pickled('oil',2,'Oloi de casă','De răsărită. În butîlcă de limonad, cu tot cu etichetă.');
export const PICKLES = [CUCUMBER,MUSHROOM,LEMONADE], CUCUMBERS = 6, LAYERS = 5;
export const crunched = n => 'cucumber_'+n, grown = n => 'mushroom_'+n, SIPPED = 'oil_drunk', EMPTY = 'jar_empty', RETURNED = 'jar_returned';
// Whoever closes five jars for her (../pickling.js) gets a leu for each good one up to three, and five for all of them, once. `CHERRY` is that there was a cherry leaf in one, as her mother-in-law wrote it: she gives him the sheet, which hangs beside the stove at home.
export const CLOSED = 'jars_closed', CHERRY = 'jars_cherry', SHEET_HOME = 'home_jars_sheet', closed = n => 'jars_leu_'+n;
const JAR_FLAGS = [...Array.from({ length:CUCUMBERS },(_,i)=>({ id:crunched(i+1),name:`Ate a pickled cucumber: ${i+1}`,chapter:2 })),...Array.from({ length:LAYERS },(_,i)=>({ id:grown(i+1),name:`Tea for the mushroom: ${i+1}`,chapter:2 })),{ id:SIPPED,name:'Drank from the bottle that says lemonade',chapter:2 },
  { id:EMPTY,name:'Took the empty jar along',chapter:2,ware:'jars_empty',gives:'Borcan gol de trei litri. Tanti de la murături îl ia înapoi cu un leu.' },{ id:RETURNED,name:'Brought the jar back',chapter:2,takes:EMPTY,lei:1 },
  { id:CLOSED,name:'Closed jars for the lady with the pickles',chapter:2 },{ id:CHERRY,name:'A cherry leaf, as the mother-in-law wrote it',chapter:2,ware:'jars_sheet',gives:'Foaia cu rețeta. Cu cerneală a scris soacra, cu creionu’ – nora. Amu o știe pe de rost.' },{ id:SHEET_HOME,name:'At home: the recipe beside the stove',chapter:2,takes:CHERRY },...[1,2,3,4,5].map(n=>({ id:closed(n),name:`For the jars: leu ${n}`,chapter:2,lei:1 }))];
// What the man with the apples sells (../fruit.js): a kilo of apples to eat on the way, walnuts that one cracks in the door of the kitchen, and two bunches of grapes that hang in the alcove until the New Year. There are `KILO` apples with `BITES` in each, and `NUTS_IN` nuts.
const grown79 = (id,lei,name,says,more) => ({ id:'apples_'+id,from:'stall',goods:'apples',lei,name,says,...more });
export const APPLES = grown79('kilo',2,'Un kil de mere','Cinci la kil, în plasă. Unu’ îi mușcat de viespe.'), NUTS = grown79('nuts',2,'Nuci','O șapcă de gazetă, plină. Clește nu dă.',{ brings:'nuts' }), GRAPES = grown79('grapes',3,'Poamă de păstrat','Moldova, două poame legate cu ață. Se atîrnă și așteaptă Anu’ Nou.');
export const ORCHARD = [APPLES,NUTS,GRAPES], KILO = 5, BITES = 5, NUTS_IN = 6;
export const appleGone = n => 'apple_eaten_'+n, nutGone = n => 'nut_cracked_'+n;
// Whoever peels five for him (../peeling.js) gets a leu for each peel in one piece up to three, and five for all of them, once. `LETTER` is that he found the letter of 1983 under the paper: then he has the crate too, and it stands beside his bed.
export const PEELED = 'apples_peeled', LETTER = 'apples_letter', CRATE_HOME = 'home_apples_crate', peeled = n => 'apples_leu_'+n;
const APPLE_FLAGS = [...Array.from({ length:KILO },(_,i)=>({ id:appleGone(i+1),name:`Ate an apple: ${i+1}`,chapter:2,...(i===KILO-1 && { takes:'stall_'+APPLES.id }) })),...Array.from({ length:NUTS_IN },(_,i)=>({ id:nutGone(i+1),name:`Cracked a walnut in the door: ${i+1}`,chapter:2,...(i===NUTS_IN-1 && { takes:'stall_'+NUTS.id }) })),
  { id:PEELED,name:'Peeled apples for the man with the apples',chapter:2 },{ id:LETTER,name:'A letter from Leningrad under the apples',chapter:2,ware:'apples_crate',gives:'Ladă de mere. Pe dînsa scrie Leningrad. A fost pînă acolo și s-a întors goală, aproape.' },{ id:CRATE_HOME,name:'At home: the crate beside the bed',chapter:2,takes:LETTER },...[1,2,3,4,5].map(n=>({ id:peeled(n),name:`For the apples: leu ${n}`,chapter:2,lei:1 }))];
// What the man with the cabbages sells (../cabbage.js): a head of cabbage of `LEAVES` leaves with the stump, a bag of sour cabbage that drips until it is in the sink (`FORKFULS` in it), and a pot of `ROLLS` sarmale. `BAY` is that he found the bay leaf in the fourth of them, and `BILL` the letter that comes of it.
const cabbage = (id,lei,name,says) => ({ id:'cabbage_'+id,from:'stall',goods:'cabbage',lei,name,says });
export const HEAD = cabbage('head',1,'O varză','De la Criuleni. Foaie cu foaie, pînă la cocean.'), SOUR = cabbage('sour',2,'Varză murată','Un kil, în pungă. Punga picură, așa că du-o drept în chiuvetă.'), SARMALE = { ...cabbage('rolls',4,'Oală cu sarmale','De la nevasta lui, mici, cum se cuvine. Într-una îi o foaie de dafin.'),brings:'rolls' };
export const CABBAGES = [HEAD,SOUR,SARMALE], LEAVES = 7, FORKFULS = 4, ROLLS = 6;
export const leafGone = n => 'cabbage_leaf_'+n, forkGone = n => 'cabbage_fork_'+n, rollGone = n => 'cabbage_roll_'+n, BAY = 'cabbage_bay', BILL = 'cabbage_bill';
// Whoever catches twenty heads for him (../catching.js) gets up to three lei, and five if none has fallen, once. `ANSWERED` is that a cabbage has spoken to him (../listening.js).
export const CAUGHT = 'cabbage_caught', ANSWERED = 'cabbage_answered', caught = n => 'cabbage_leu_'+n;
const CABBAGE_FLAGS = [...[['Ate a leaf of the cabbage',LEAVES,leafGone],['Ate of the sour cabbage',FORKFULS,forkGone],['Ate one of the sarmale',ROLLS,rollGone]].flatMap(([name,many,gone])=>Array.from({ length:many },(_,i)=>({ id:gone(i+1),name:`${name}: ${i+1}`,chapter:2 }))),
  { id:BAY,name:'The bay leaf in the sarmale',chapter:2 },{ id:BILL,name:'The bill in the burnt mailbox',chapter:2,ware:'cabbage_bill',gives:'Factura la lumină. Foaia de dafin nu minte: a venit o scrisoare. Opt lei și douăzeci de bani.' },
  { id:CAUGHT,name:'Caught the cabbages of the bazaar',chapter:2 },{ id:ANSWERED,name:'A cabbage has answered him',chapter:2 },...[1,2,3,4,5].map(n=>({ id:caught(n),name:`For the cabbages: leu ${n}`,chapter:2,lei:1 }))];
export const STALL_LOOKS = [PLANE,WANTED,TASTE,SWAP];
export const STALL_GOODS = [...STALL_WARES,...TOYS,BRICK,...LEATHER,...SNEAKERS,...TAPES,...ELECTRICS,...ATTIC,...FLOWERS,CORNET,...TOOLS,SAUSAGE,RING,LEFTS,PAIR,...SUITS,...SOCKS,...CLOTHS,CLOTH_END,...CARPETS,CARPET_RUG,...SPARES,...KITCHENWARE,...PICKLES,...ORCHARD,...CABBAGES];
// Each toy is bought once, and then it is in the pockets, at home, or with the children of Tamara, whose flags are in places.js because she speaks of them.
export const bought = ({ id }) => 'stall_'+id, atHome = ({ id }) => 'home_'+id, given = ({ id }) => 'tamara_'+id;
export const HOME_FLAGS = [...[...TOYS,ALARM,PHONE,COFFEE,RING,...SPARES,...KITCHENWARE,...PICKLES,GRAPES,...CABBAGES].map(t=>({ id:atHome(t),name:`At home: ${t.id}`,chapter:2,takes:bought(t) })),...FLOWER_FLAGS,...SEED_FLAGS,...TOOL_FLAGS,...SAUSAGE_FLAGS,...GALOSH_FLAGS,...LAP_FLAGS,...SOCK_FLAGS,...CLOTH_FLAGS,...CARPET_FLAGS,...LAMP_FLAGS,...POT_FLAGS,...JAR_FLAGS,...APPLE_FLAGS,...CABBAGE_FLAGS];
