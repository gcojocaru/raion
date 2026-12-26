// What the kiosks sell, in numbers and words: no page or renderer here. How each thing looks is in kiosk-labels.js, and kiosk.js puts it behind the glass.
// The brands are real, and so are the newspapers: it is November 1995. The prices are in whole lei, because the game has no bani, and go with those of the shop (`lei` in places.js).
import { HOME_FLAGS, STALL_GOODS, STALL_LOOKS } from './stall-goods.js';

// `kind` is the shape: a pack, a bar, a can, a bottle, a sachet, a sheet, or an open box with something in it (`holds`). `size` is [width, height, depth] in metres.
const SIZES = { pack:[0.055,0.088,0.022],bar:[0.112,0.034,0.022],can:[0.066,0.115,0.066],bottle:[0.068,0.245,0.068],sachet:[0.085,0.115,0.008],box:[0.15,0.062,0.1],sheet:[0.26,0.34,0.006],magazine:[0.2,0.27,0.008] };
const ware = (id,kind,lei,name,says,more = {}) => ({ id,kind,lei,name,says,size:SIZES[kind],...more });

export const WARES = [
  ware('doina','pack',1,'Doina','Țigări de la noi, de la fabrica din Chișinău. Cu filtru, cînd îi.'),
  ware('temp','pack',1,'Temp','Fără pretenții. Jumate din tutun îți rămîne pe limbă.'),
  ware('prima','pack',1,'Прима','Fără filtru. Cine fumează Prima nu cere foc, cere apă.'),
  ware('belomor','pack',1,'Беломорканал','Jumate din țigară îi tub gol. Măcar atîta nu-ți face rău.'),
  ware('cosmos','pack',2,'Космос','Înainte se dădeau pe sub mînă. Amu stau la geam și nu se uită nimeni la ele.'),
  ware('monte','pack',3,'Monte Carlo','Acolo îi cazino. Aici îi stația la 7.'),
  ware('bond','pack',3,'Bond Street','Strada-i din Londra. Pachetu’ a venit prin Odesa.'),
  ware('lm','pack',3,'L&M','Americane. Se vînd și cîte una, da’ asta nu scrie nicăieri.'),
  ware('camel','pack',4,'Camel','Cămila se uită înapoi. Știe ea ceva.'),
  ware('marlboro','pack',5,'Marlboro','Mulți țin pachetu’ gol și pun în el Doina.'),
  ware('kent','pack',5,'Kent','Astea nu se fumează. Astea se duc la doctor.'),
  // Each time there is another picture inside, until one has them all.
  ware('turbo','box',1,'Turbo','Guma ține cinci minute. Surpriza se ține o viață.',{ holds:'gum',series:[
    ['Ferrari F40','Trei sute douăzeci și patru pe oră. La noi, pînă la prima groapă.'],['Porsche 959','La spate scrie cîți cai are. La tine-n sat erau doi.'],['Lamborghini Countach','Ușile se deschid în sus. La troleibuzu’ nostru nu se deschid deloc.'],
    ['BMW M3','Pe asta o vrea tăt raionu’. Doi inși o și au, da’ nu spun de unde.'],['Opel Calibra','Cu asta vine cineva din Germania și stă trei zile la capota deschisă.'],['Mercedes 190 E','A șasea. Amu ai ce schimba, da’ n-ai cu cine.']] }),
  ware('love','box',1,'Love is…','Două gusturi într-o gumă și o dragoste pe hîrtie.',{ holds:'gum',series:[['Love is… nr. 1','„…cînd îi dai ei surpriza și păstrezi guma.”'],['Love is… nr. 2','„…cînd o aștepți la stație și lași trei troleibuze.”'],['Love is… nr. 3','„…cînd nu-ți place banana, da’ taci.”']] }),
  ware('donald','box',1,'Donald','Înăuntru îi un comics mic. Guma-i tare, da’ comicsu’ îi bun.',{ holds:'gum' }),
  ware('tipitip','box',1,'TipiTip','Din Turcia. Omu’ de pe hîrtie are nas cît o barabulă.',{ holds:'gum' }),
  ware('juicy','box',2,'Juicy Fruit','Cinci plăcuțe. Se împart la zece.',{ holds:'sticks' }),
  ware('orbit','box',2,'Orbit','Fără zahăr. La magazin tot era fără zahăr.',{ holds:'sticks' }),
  ware('stimorol','box',2,'Stimorol','De la televizor. Gustu’ ține cît reclama.',{ holds:'sticks' }),
  ware('snickers','bar',2,'Snickers','Se taie cu cuțitu’, la tătă familia.'),
  ware('mars','bar',2,'Mars','Cine are unu’ îl mănîncă după garaje, singur.'),
  ware('twix','bar',2,'Twix','Îs două. Unu’ pentru tine și unu’ tot pentru tine.'),
  ware('bounty','bar',3,'Bounty','În reclamă îi palmier și mare. Aici îi glod.'),
  ware('bucuria','box',2,'Chișinău de seară','Bomboane de la Bucuria. Pe cutie orașu’ are lumină la tăte geamurile.',{ holds:'sweets',size:[0.2,0.13,0.03] }),
  ware('kinder','box',3,'Kinder Surprise','„Îi pentru copil”, zic tăți. Da’ îl scutură ei la ureche.',{ holds:'eggs' }),
  ware('chupa','box',1,'Chupa Chups','Din ea rămîne bățu’. Bățu’ ține pînă seara.',{ holds:'lollies' }),
  ware('yupi','sachet',1,'Yupi','Un pliculeț la doi litri de apă. Limba rămîne portocalie pînă luni.'),
  ware('cola','can',3,'Coca-Cola','Cutia goală se pune acasă pe servantă, la vedere.'),
  ware('fanta','can',3,'Fanta','Portocale n-a văzut, da’ culoarea-i bună.'),
  ware('pepsi','can',3,'Pepsi','Pe asta o știm de pe timpuri, din sticlă. Amu îi în cutie.'),
  ware('beer','bottle',2,'Жигулёвское','Bere. Întîi te uiți la fund, să nu fie cineva înăuntru.',{ glass:'#5a3310' }),
  ware('water','bottle',1,'Gura Căinarului','Apă minerală de la noi. Sticla se dă înapoi.',{ glass:'#3f6a48' }),
  ware('rasputin','bottle',12,'Rasputin','Pe etichetă omu’ trebuie să-ți facă cu ochiu’. Dacă nu face, îi din garaj.',{ glass:'#c4ccca' }),
  ware('cricket','box',2,'Cricket','Brichetă. Merge și cînd nu-i lumină. Mai ales atunci.',{ holds:'lighters' }),
  ware('duracell','box',4,'Duracell','Două baterii. Țin mai mult decît lumina.',{ holds:'cells',burns:720 }),
  ware('suverana','sheet',1,'Moldova Suverană','Ziaru’ guvernului. Pe prima pagină tăte merg bine.'),
  ware('nezavisimaya','sheet',1,'Независимая Молдова','Tot a guvernului, da’ pe rusește.'),
  ware('flux','sheet',1,'Flux','Nou, din anu’ ista. Încă miroase a cerneală.'),
  ware('saptamina','sheet',1,'Săptămîna','Iese o dată pe săptămînă. S-a ținut de cuvînt.'),
  ware('litarta','sheet',1,'Literatura și Arta','În optzeci și nouă se stătea la rînd după ea. Amu stă ea.'),
  ware('novosti','sheet',1,'Кишинёвские новости','Programu’ la televizor îi pe la mijloc. De acolo se și începe.'),
  ware('makler','sheet',1,'Makler','Numai anunțuri. Se vinde tăt, se cumpără dolari.'),
  ware('aif','sheet',1,'Аргументы и факты','De la Moscova. Argumentele-s proaspete, faptele-s de săptămîna trecută.'),
  ware('spid','sheet',2,'СПИД-инфо','Se cumpără cu încă un ziar, ca să ai în ce-l înveli.'),
  ware('burda','magazine',8,'Burda Moden','Cu tipare. O revistă, patru vecine și o foarfecă.'),
  ware('murzilka','magazine',2,'Мурзилка','Pentru copii. Cel galben, cu beretă, îi el.')
];
export const wareOf = id => WARES.find(w=>w.id===id) ?? STALL_GOODS.find(w=>w.id===id) ?? STALL_LOOKS.find(w=>w.id===id);

// What stands on the shelves of each kiosk, by the `goods` of its stall in bazaar-plan.js or of KIOSKS in quarter-parts.js, from the lowest shelf up. The hatch is in the middle of the lowest one (null). The money kiosk has nothing to show but a piece of paper.
const PRESS = [['makler','saptamina',null,'spid','aif'],['suverana','litarta','burda','murzilka','nezavisimaya','novosti'],['flux','suverana','burda','saptamina','aif','makler']];
export const SHELVES = {
  smokes:[['cricket','prima','belomor',null,'temp','doina','duracell'],['doina','temp','cosmos','monte','bond','lm','camel'],['marlboro','kent','camel','lm','bond','marlboro','monte'],['orbit','stimorol','juicy','turbo','love','donald']],
  sweets:[['turbo','love','tipitip',null,'donald','chupa','yupi'],['snickers','mars','twix','bounty','bucuria','kinder'],['cola','fanta','pepsi','cola','fanta','pepsi'],['beer','water','rasputin','beer','water','beer']],
  packets:[['turbo','donald','love',null,'chupa','cricket','duracell'],['snickers','mars','twix','bounty','kinder','bucuria'],['doina','temp','prima','lm','camel','marlboro','kent'],['cola','fanta','pepsi','rasputin','beer','water']],
  press:PRESS,
  money:[]
};

// Buying something sets a flag, as everything one gets in this game does (../pockets.js), so that it is saved, paid and carried like the rest. Of a series each picture has a flag of its own.
// They belong to chapter 2, which is where the first money comes from: whoever begins it again has neither the one nor the other.
export const boughtAs = ({ id,series,from = 'kiosk' }) => series ? series.map((_,i)=>`${from}_${id}_${i+1}`) : [from+'_'+id];
export const KIOSK_FLAGS = [...WARES,...STALL_GOODS].flatMap(w=>boughtAs(w).map((id,i)=>({ id,name:`Bought at a ${w.from ?? 'kiosk'}: ${w.id}`,chapter:2,lei:-w.lei,ware:w.id,...(w.stacks && { stacks:true }),gives:w.series ? w.series[i].join('. ') : `${w.name}. ${w.says}` })));
export const withKiosks = flags => [...flags,...KIOSK_FLAGS,...HOME_FLAGS];
// The flag that buying this sets next, or undefined when one has all there is.
export const nextOf = (w,has) => boughtAs(w).find(id=>!has(id));

// Where one stands to look into a window: `x` along the front and `z` before it, in metres. `front` is where the glass is.
export const FRONT = 0.42;
export const toKiosk = ({ x,z,turn },at) => { const dx = at.x-x, dz = at.z-z, c = Math.cos(turn), s = Math.sin(turn); return { x:c*dx-s*dz,z:s*dx+c*dz }; };
export const fromKiosk = ({ x,z,turn },[a,y,b]) => { const c = Math.cos(turn), s = Math.sin(turn); return [x+c*a+s*b,y,z-s*a+c*b]; };
export const before = (kiosk,at) => { const p = toKiosk(kiosk,at); return Math.abs(p.x)<kiosk.w/2 && p.z>FRONT && p.z<FRONT+1.5; };
// From one thing to the next: along the shelf round and round, and up or down to whatever is nearest there. `spots` are { row, x }.
export function step(spots,now,across,up) {
  const at = spots[now]; if (!at) return 0; if (up) { const row = spots.filter(s=>s.row===at.row+up).sort((a,b)=>Math.abs(a.x-at.x)-Math.abs(b.x-at.x))[0]; return row ? spots.indexOf(row) : now; }
  const row = spots.filter(s=>s.row===at.row).sort((a,b)=>a.x-b.x); return spots.indexOf(row[(row.indexOf(at)+across+row.length)%row.length]);
}
