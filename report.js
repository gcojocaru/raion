// The end of a chapter: what the player did, as a school report, and the way on.
import { el, button } from './tools/dom.js';
import { EGGS, count, tally } from './eggs.js';
import { bought, low } from './world/goods.js';
import { taken } from './world/search-plan.js';

export const fresh = () => ({ seconds:0,metres:0,jogged:0,replies:0,lei:0,place:0,seen:0,talks:{},found:{} });
// One chapter after another, by their places in the list: the figures of those finished are put away, and new ones begin. What was found counts for the whole game.
export const turnPage = (past,stats,from,to) => ({ past:Object.assign([...past],{ [from]:stats }).slice(0,to),stats:{ ...fresh(),found:stats.found } });

export const many = (n,one,more) => n===1 ? one : `${n} ${!n || n%100>0 && n%100<20 ? '' : 'de '}${more}`;
const far = m => m<995 ? `${Math.round(m/10)*10} m` : `${(m/1000).toFixed(1).replace('.',',')} km`;
// `everyone` is how many people there are to talk to, `quiet` whether the pillowcase stayed a secret.
export function titleOf({ metres,jogged,talks,found = {} },everyone,quiet) {
  return count(found)>=EGGS ? 'Ochii ogrăzii' : Object.keys(talks).length>=everyone ? 'Gura ogrăzii' : jogged>metres/2 ? 'Sportivu’' : quiet ? 'Mormînt' : 'Om de-al nostru';
}
export function rowsOf({ seconds,metres,jogged,replies,lei = 0,talks,found = {} },everyone,quiet) {
  const minutes = Math.max(1,Math.round(seconds/60)), met = Object.keys(talks), best = met.sort((a,b)=>talks[b]-talks[a])[0];
  return [
    ['Timp în ogradă',many(minutes,'Un minut','minute'),minutes>10 ? 'Bădia Vasile zicea că-s zece.' : 'Bădia Vasile de atîta desface un bolt.'],
    ['Drum făcut',far(metres),jogged>=10 ? `Din care ${far(jogged)} în fugă. Nimeni nu te-a alergat.` : 'Tăt la pas. Corect, unde să te grăbești?'],
    ['Oameni ascultați',`${met.length} din ${everyone}`,met.length<everyone ? 'Restu’ s-au supărat, da’ tac.' : 'Amu ei vorbesc de tine.'],
    ['Vorbe zise',many(replies,'O vorbă','vorbe'),'Marcel zice atîtea pînă la amiază.'],
    ...(best ? [['Cel mai des cu',best,'Să nu afle ceilalți.']] : []),
    ['Navolocica',quiet ? 'Ai tăcut' : 'Ai zis',quiet ? 'Tanti Valentina simte ceva. Soliarcă.' : 'Sandu a stat în picioare. Istoric.'],
    ...(tally(found) ? [['Mărunțișuri',tally(found),count(found)<EGGS ? 'Restu’ îs pe-aproape. Nu te grăbi.' : 'Nici tanti Valentina nu numără așa.']] : []),
    ['Cîștig',many(lei,'Un leu','lei'),'Da’ de amu îți zic „bună ziua”.']
  ];
}

export const yardReport = (stats,everyone,quiet) => ({ rows:rowsOf(stats,everyone,quiet),title:titleOf(stats,everyone,quiet) });
// The morning of the sugar: `has` asks for a flag.
export function sugarReport({ place,seen },has) {
  const first = has('tin'), things = bought(has), house = things.filter(g=>g.home), names = list => list.map((g,i)=>i ? low(g) : g.name).join(', ');
  const [where,remark] = !has('tin_taken') ? has('left_tin') ? ['La Iurii','N-ai luat-o. Amu-i zece lei.'] : ['La Vitalik','Pentru drum. Luni.'] : has('tin_tamara') ? ['La copilu’ Tamarei','Ține minte.'] : has('tin_sold') ? ['5 lei','Amu-i zece.'] : has('tin_liuba') ? ['La tanti Liuba','Îi tort.'] : ['Pe poliță','Prima avere.'];
  return { rows:[
    ['La opt erai',first ? 'Primu’' : `Al ${place || 19}-lea`,first ? 'Și înaintea sumcii.' : 'Sumca a stat mai bine.'],
    ['Te-au văzut',seen ? many(seen,'O dată','ori') : 'Niciodată',seen ? 'Și te țin minte.' : 'Tanti Liuba zice că stăteai frumos.'],
    ['Ai cumpărat',things.length ? names(things) : 'Varză de mare',things.length ? first ? 'Restu’ le-a rămas celor din spate.' : 'Restu’ l-au luat cei din față.' : 'Prima din optzeci și doi.'],
    ...(house.length ? [['Pentru casă',many(house.length,'Un lucru','lucruri'),'Tăte-s la locu’ lor.']] : []),
    ['Zgușonca',where,remark],['Zahăr',has('kilo') ? 'Două chile' : 'Un chil',has('kilo') ? 'Natașa nu mai vorbește cu tine.' : 'De la sumcă.']
  ],title:first && !seen ? 'Statuie' : first ? 'Primu’ cu picioare' : has('tin_sold') ? 'Comersant' : house.length>1 ? 'Gospodar' : things.length ? 'Om de rînd' : 'Om de varză' };
}

// The evening of the cassette.
export function cassetteReport({ boxes = 0 },has) {
  const ran = ['galoshes','galoshes_two','galoshes_many'].filter(has).length, bag = taken(has).length;
  return { rows:[
    ['Rap ori rock',...(has('rap') ? ['Rap','Jora a ascultat și el. Politicos.'] : ['Rock','Vadic zice că strigă tăți.'])],
    ...(has('boys_said') ? [['Backstreet Boys','O întrebare','Noi n-am auzit-o.']] : []),
    ['Cutii scuturate',many(boxes,'Una','cutii'),'Cutiile n-au zis nică.'],
    ['Galoși',ran ? many(ran,'O cutie','cutii') : 'Nici unu’',ran ? 'Tăți stîngi.' : 'Jora-i oleacă dezamăgit.'],
    ['Cliuciu’ de 13',...(has('key_home') ? ['Adus în aceeași zi','Bădia Vasile l-a arătat la tăt podiezdu’.'] : ['Încă la tine','Bădia Vasile se uită la ceas.'])],
    ['Geanta',...(has('grabbed') ? ['La paznic','A ajutat și el.'] : has('sold_dear') ? ['Vîndută','Dintr-un garaj. Au zis că-i cinstit.'] : has('sold_cheap') ? ['Vîndută','Din import. La jumătate.'] : bag ? [many(bag,'Un lucru','lucruri'),'Așteaptă bazaru’.'] : ['Goală','Jora atîta a și zis.'])],
    ['Vadic','Opt fără două','A intrat. Și pe urmă a ieșit, cu tăt cu ușă.'],['Paznicu’','N-a văzut pe nimeni','Și pe nimeni l-a alergat pînă la stație.']
  ],title:bag ? 'Om cu muzică și cu marfă' : 'Om cu muzică' };
}

// What the button to a chapter says.
export const named = ({ name,day }) => `${name.split(':')[0]}: ${day.split(',')[0]}`;
// `read` has the hero read lines aloud, or fall silent when there are none.
export function mountReport(dialog,read) {
  const show = (...children) => { dialog.replaceChildren(...children); dialog.scrollTop = 0; dialog.querySelector('button').focus({ preventScroll:true }); };
  const back = text => button(text,()=>dialog.close());
  const go = ({ chapter,begin }) => { read([]); if (begin) { dialog.close(); return begin(); } show(el('h2',{ textContent:named(chapter) }),el('p',{ textContent:chapter.soon }),el('p',{ className:'title' },el('strong',{ className:'stamp',textContent:'Va urma' })),el('div',{ className:'ways' },back('Înapoi în ogradă'))); };
  const letter = (day,lines,next) => { read(lines); show(el('p',{ className:'day',textContent:`Chișinău, ${day.toLowerCase()}` }),...lines.map(textContent=>el('p',{ className:'line',textContent })),
    el('div',{ className:'ways' },...(next ? [button(named(next.chapter)+' →',()=>go(next))] : []),back('Rămîi în ogradă'))); };
  dialog.addEventListener('close',()=>read([]));
  return {
    get open() { return dialog.open; },
    // `next` is the chapter that follows, with a way to `begin` it once there is one.
    show({ rows,title },{ end,sums,day },lines,next) {
      if (!dialog.open) dialog.showModal();
      show(el('h2',{ textContent:end }),el('p',{ textContent:sums }),
        el('dl',{},...rows.map(([what,much,remark])=>el('div',{},el('dt',{ textContent:what }),el('dd',{},el('b',{ textContent:much }),el('i',{ textContent:remark }))))),
        el('p',{ className:'title' },'Calificativ: ',el('strong',{ className:'stamp',textContent:title })),
        el('div',{ className:'ways' },button('Scrie-i mamei →',()=>letter(day,lines,next))));
    }
  };
}
