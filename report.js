// The end of a chapter: what the player did, as a school report, and the way on.
import { el, button } from './tools/dom.js';
import { EGGS, count, tally } from './eggs.js';

export const fresh = () => ({ seconds:0,metres:0,jogged:0,replies:0,lei:0,talks:{},found:{} });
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

// `read` has the hero read lines aloud, or fall silent when there are none.
export function mountReport(dialog,read) {
  const show = (...children) => { dialog.replaceChildren(...children); dialog.scrollTop = 0; dialog.querySelector('button').focus({ preventScroll:true }); };
  const named = ({ name,day }) => `${name.split(':')[0]}: ${day.split(',')[0]}`, back = text => button(text,()=>dialog.close());
  const go = ({ chapter,begin }) => { read([]); if (begin) { dialog.close(); return begin(); } show(el('h2',{ textContent:named(chapter) }),el('p',{ textContent:chapter.soon }),el('div',{ className:'ways' },back('Înapoi în ogradă'))); };
  const letter = (day,lines,next) => { read(lines); show(el('p',{ className:'day',textContent:`Chișinău, ${day.toLowerCase()}` }),...lines.map(textContent=>el('p',{ className:'line',textContent })),
    el('div',{ className:'ways' },...(next ? [button(named(next.chapter)+' →',()=>go(next))] : []),back('Rămîi în ogradă'))); };
  dialog.addEventListener('close',()=>read([]));
  return {
    get open() { return dialog.open; },
    // `next` is the chapter that follows, with a way to `begin` it once there is one.
    show(stats,everyone,quiet,{ end,sums,day },lines,next) {
      if (!dialog.open) dialog.showModal();
      show(el('h2',{ textContent:end }),el('p',{ textContent:sums }),
        el('dl',{},...rowsOf(stats,everyone,quiet).map(([what,much,remark])=>el('div',{},el('dt',{ textContent:what }),el('dd',{},el('b',{ textContent:much }),el('i',{ textContent:remark }))))),
        el('p',{ className:'title' },'Calificativ: ',el('strong',{ className:'stamp',textContent:titleOf(stats,everyone,quiet) })),
        el('div',{ className:'ways' },button('Scrie-i mamei →',()=>letter(day,lines,next))));
    }
  };
}
