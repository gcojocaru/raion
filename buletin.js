// Who the hero is, on an identity card of the time. The yard only knows them as „Ăi” and „de la 79”, so that is their name.
import { el } from './tools/dom.js';
import { title } from './character/character-editor.js';

// `me` is the appearance and `photo` the address of a picture of it. The places of the fields are in index.html.
export function drawCard(me,photo) {
  const field = (at,what,says) => el('div',{ className:at },el('dt',{ textContent:what }),el('dd',{ textContent:says }));
  return [el('h2',{ textContent:'Republica Moldova' }),el('p',{ className:'kind' },el('span',{ textContent:'MDA CA' }),el('span',{ textContent:'Buletin de identitate' })),
    el('i',{ className:'emblem' }),el('img',{ className:'face',src:photo,alt:'Poza mea' }),el('img',{ className:'ghost',src:photo,alt:'' }),
    el('dl',{},field('n1','Numele','De la 79'),field('n2','Prenumele','Ăi'),field('n3','Data nașterii','30 02 1973'),field('sex','Sex',me.body==='female' ? 'F' : 'M'),field('n4','Locul nașterii','MDA Chișinău'),
      field('n5','Grupa sangvină, înălțimea, culoarea ochilor',`0(I)Rh+ ${me.height} ${title(me.iris,'iris')}`),field('n6','Data eliberării','14 02 1994'),field('office','Oficiul','13'),field('until','Valabil pînă la','Luni')),
    el('i',{ className:'seal',textContent:'0000079' }),el('i',{ className:'sign' }),el('p',{ className:'number' },'A00000079',el('small',{ textContent:'MDA' }))];
}
