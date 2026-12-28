// What those who sell at the bazaar say, by the `goods` of their stall in bazaar-plan.js: `name` is how they are called while they speak, and `talk` is a talk of talk.js.
// The first line opens the first talk and its `next` the one after, and then they fall silent. Nobody names a price, because those are not decided. A `sound` is a file in sounds/talk, and `tone` is how it was asked for, which also sets the face (mood.js).
export const TALKS = {
  // `leaves` is what he says before he goes to his lesson (../sock-hour.js), and `all` or `some` when he is back.
  socks:{ name:'Bădia de la ciorapi',leaves:{ id:'leaves',says:'Ești liber o oră? Am lecție la a opta. Tu stai aici, și perechile le cauți în grămadă.',sound:'badia-de-la-ciorapi-esti-liber-o-ora-am-lectie-la-a-opta-t.mp3',tone:'brisk, a little shy' },
    all:{ id:'all',says:'Tăte perechile? Zece. Al doilea zece pe anu’ ista, și tot la ciorapi.',sound:'badia-de-la-ciorapi-tate-perechile-zece-al-doilea-zece-pe.mp3',tone:'impressed, dry' },some:{ id:'some',says:'Unu’ a plecat cu unu negru și unu albastru. Nu-i nimic. La istorie tot așa îi.',sound:'badia-de-la-ciorapi-unu-a-plecat-cu-unu-negru-si-unu-albast.mp3',tone:'dry, forgiving' },talk:[
    { id:'1',says:'Ciorapi, bumbac curat! Stai drept cînd vorbesc cu tine. … Scuze. Obișnuința.',sound:'badia-de-la-ciorapi-ciorapi-bumbac-curat-stai-drept-cind-v.mp3',tone:'stern, then embarrassed',replies:[{ says:'Sînteți profesor?',sound:'player-sinteti-profesor.mp3',tone:'curious',to:'2' }],next:'4' },
    { id:'2',says:'De istorie, douăzeci și nouă de ani. În ultimii cinci s-a schimbat de trei ori. Ciorapii măcar rămîn ciorapi.',sound:'badia-de-la-ciorapi-de-istorie-douazeci-si-noua-de-ani-in.mp3',tone:'wistful, dry',replies:[{ says:'Și la lecții cine-i?',sound:'player-si-la-lectii-cine-i.mp3',tone:'curious',to:'3' },{ says:'Asta-i materie grea.',sound:'player-asta-i-materie-grea.mp3',tone:'sympathetic' }] },
    { id:'3',says:'Tot eu. Dimineața istorie, după-amiază ciorapi. La ciorapi vin mai mulți.',sound:'badia-de-la-ciorapi-tot-eu-dimineata-istorie-dupa-amiaza-c.mp3',tone:'dry',replies:[{ says:'Și ascultă mai bine.',sound:'player-si-asculta-mai-bine.mp3',tone:'reassuring' }] },
    { id:'4',says:'Ieri a cumpărat de la mine o fostă elevă. S-a făcut că nu mă cunoaște, să nu-mi fie mie rușine. I-aș pune zece.',sound:'badia-de-la-ciorapi-ieri-a-cumparat-de-la-mine-o-fosta-eleva.mp3',tone:'wistful, warm',replies:[{ says:'Zece îi puțin.',sound:'player-zece-ii-putin.mp3',tone:'amused' }] },
    { id:'5',if:'socks_lesson',says:'Azi au venit tăți. Am crezut că-i interesant. Nu. Numai la noi în clasă mergea caloriferu’.',sound:'badia-de-la-ciorapi-azi-au-venit-tati-am-crezut-ca-i-intere.mp3',tone:'wistful, dry',next:'5',replies:[] }
  ] },
  // `tries` is what she says without being asked, once, while somebody is behind the sheet (../fitting.js) or before the mirror (../mirror.js), `returned` when what was on loan comes back, and `sister` when somebody buys the two sneakers that do not match.
  jeans:{ name:'Femeia de la blugi',tries:{ id:'tries',says:'Băietu’ meu fix de iștia poartă. Se îmbracă foarte ușor și țin foarte mult.',sound:'femeia-de-la-blugi-baietu-meu-fix-de-istia-poarta-se-imbr.mp3',tone:'warm, brisk' },talk:[
    { id:'1',says:'Blugi firmă! Uite: pe-o parte scrie Levis, pe ceea parte Lewis. Doi la preț de unu’.',sound:'femeia-de-la-blugi-blugi-firma-uite-pe-o-parte-scrie-levi.mp3',tone:'tired, brisk',replies:[{ says:'Și care-i adevărat?',sound:'player-si-care-i-adevarat.mp3',tone:'curious',to:'2' },{ says:'Da’ unde se probează?',sound:'player-da-unde-se-probeaza.mp3',tone:'curious',to:'3' }],next:'4' },
    { id:'2',says:'Fermoaru’. Fermoaru’ îi adevărat.',sound:'femeia-de-la-blugi-fermoaru-fermoaru-ii-adevarat.mp3',tone:'deadpan',replies:[{ says:'Tăt îi bine.',sound:'player-tat-ii-bine.mp3',tone:'reassuring' }] },
    { id:'3',says:'Aici, pe carton. Eu țin cearșafu’ și mă uit în altă parte. De cinci ani mă uit în altă parte.',sound:'femeia-de-la-blugi-aici-pe-carton-eu-tin-cearsafu-si-ma.mp3',tone:'weary, deadpan',replies:[{ says:'Altă dată.',sound:'player-alta-data.mp3',tone:'politely' }] },
    { id:'4',says:'O zi și-o noapte cu autobuzu’, și înapoi dorm cu capu’ pe marfă. Fiică-mea crede că Turcia-i un autobuz.',sound:'femeia-de-la-blugi-o-zi-si-o-noapte-cu-autobuzu-si-inapoi.mp3',tone:'tired',replies:[{ says:'Da’ Istanbulu’ cum îi?',sound:'player-da-istanbulu-cum-ii.mp3',tone:'curious',to:'5' }] },
    { id:'5',says:'Nu știu. Am fost numai de patruzeci de ori.',sound:'femeia-de-la-blugi-nu-stiu-am-fost-numai-de-patruzeci-de-o.mp3',tone:'deadpan',replies:[{ says:'Poate la a patruzeci și una.',sound:'player-poate-la-a-patruzeci-si-una.mp3',tone:'amused' }] }
  ] },
  toys:{ name:'Tanti de la jucării',talk:[
    { id:'1',says:'Mașinuța merge singură. Numai trebuie s-o împingi.',sound:'tanti-de-la-jucarii-masinuta-merge-singura-numai-trebuie-s.mp3',tone:'deadpan',replies:[{ says:'Știu eu una așa, în ogradă.',sound:'player-stiu-eu-una-asa-in-ograda.mp3',tone:'amused' }],next:'2' },
    { id:'2',says:'Copiii nu cer. Se uită la păpușă, pe urmă la mama, și zic singuri că nu le place. La cinci ani, și deja mint frumos.',sound:'tanti-de-la-jucarii-copiii-nu-cer-se-uita-la-papusa-pe-urm.mp3',tone:'wistful, tender',replies:[{ says:'Le place, da.',sound:'player-le-place-da.mp3',tone:'thoughtful' }] }
  ] },
  leather:{ name:'Omu’ de la scurte',tries:{ id:'tries',says:'Stai drept. … Vezi? Amu nici mama nu te-ar cunoaște. Da’ nu te duce departe cu dînsa.',sound:'omu-de-la-scurte-stai-drept-vezi-amu-nici-mama-nu-te.mp3',tone:'proud, then wary' },
    returned:{ id:'returned',says:'Nu-i nică. Tăți o probează. De cumpărat, a cumpărat unu’, în august.',sound:'omu-de-la-scurte-nu-i-nica-tati-o-probeaza-de-cumparat.mp3',tone:'resigned, dry' },talk:[
    { id:'1',says:'Piele adevărată. Italia!',sound:'omu-de-la-scurte-piele-adevarata-italia.mp3',tone:'proud',replies:[{ says:'Aici scrie Italla.',sound:'player-aici-scrie-italla.mp3',tone:'suspicious',to:'2' }],next:'4' },
    { id:'2',says:'Italla-i oleacă mai încolo. De asta-i mai ieftină. Uite, îi dau foc cu bricheta, și nică!',sound:'omu-de-la-scurte-italla-i-oleaca-mai-incolo-de-asta-i-ma.mp3',tone:'smug, brisk',replies:[{ says:'Fumegă.',sound:'player-fumega.mp3',tone:'deadpan',to:'3' }] },
    { id:'3',says:'Nu fumegă. Respiră. Pielea adevărată respiră.',sound:'omu-de-la-scurte-nu-fumega-respira-pielea-adevarata-res.mp3',tone:'defensive, serious',replies:[{ says:'Atunci las-o să doarmă.',sound:'player-atunci-las-o-sa-doarma.mp3',tone:'amused' }] },
    { id:'4',says:'Asta de pe mine îi tăt marfă. Seara o pun la loc pe umeraș și mă duc acasă în fufaică.',sound:'omu-de-la-scurte-asta-de-pe-mine-ii-tat-marfa-seara-o-pu.mp3',tone:'amused, lowering his voice',replies:[{ says:'Da’ ziua îți stă bine.',sound:'player-da-ziua-iti-sta-bine.mp3',tone:'friendly' }] }
  ] },
  flowers:{ name:'Baba de la flori',pair:{ id:'pair',says:'Cu soț nu-ți dau. Cu soț îi la țintirim. Na, ține una de la mine.',sound:'baba-de-la-flori-cu-sot-nu-ti-dau-cu-sot-ii-la-tintirim.mp3',tone:'elderly, stern, then tender' },
    // What everybody says to a flower (../flowers.js), and she herself to one of her own.
    thanks:[
      { id:'thanks',by:'Tanti Liuba',says:'O pun în geam. Cine vine de la tren să vadă că-i cineva acasă.',sound:'tanti-liuba-o-pun-in-geam-cine-vine-de-la-tren-sa-v.mp3',tone:'elderly, warm, a little proud' },
      { id:'thanks',by:'Marcel',says:'Mie? … Și eu amu ce zic la oameni?',sound:'marcel-mie-si-eu-amu-ce-zic-la-oameni.mp3',tone:'taken aback, embarrassed' },
      { id:'thanks',by:'Bădia Vasile',says:'Pune-o în mașină. Ea-i cea supărată.',sound:'badia-vasile-pune-o-in-masina-ea-i-cea-suparata.mp3',tone:'gruff, dry' },
      { id:'thanks',by:'Tanti Valentina',says:'Una. Bine-i. Una nici nu trebuie s-o număr.',sound:'tanti-valentina-una-bine-i-una-nici-nu-trebuie-s-o-num.mp3',tone:'brisk, softening' },
      { id:'thanks',by:'Galina, poștărița',says:'Tătă viața duc la alții. Amu nici nu știu unde se semnează.',sound:'galina-postarita-tata-viata-duc-la-altii-amu-nici-nu-sti.mp3',tone:'moved, amused' },
      { id:'thanks',by:'Ira',says:'Lu’ Andrei să nu-i zici. … Ba da. Zi-i.',sound:'ira-lu-andrei-sa-nu-i-zici-ba-da-zi-i.mp3',tone:'conspiratorial, then mischievous' },
      { id:'thanks',by:'Andrei',says:'Mersi! I-o dau lu’ Ira. Îi zic că-i de la tine. … Ba nu-i zic.',sound:'andrei-mersi-i-o-dau-lu-ira-ii-zic-ca-i-de-l.mp3',tone:'eager, then sheepish' },
      { id:'thanks',by:'Natașa',says:'Nu-mi da, că pe urmă nu mai plec.',sound:'natasa-nu-mi-da-ca-pe-urma-nu-mai-plec.mp3',tone:'dry, wistful' },
      { id:'thanks',by:'Lena',says:'Din asta semințe nu ies. … Da’ îi frumoasă.',sound:'lena-din-asta-seminte-nu-ies-da-ii-frumoa.mp3',tone:'flat, then shyly' },
      { id:'thanks',by:'Iurii',says:'Cît ceri? … Nică? Atunci ceva nu-i în regulă.',sound:'iurii-cit-ceri-nica-atunci-ceva-nu-i-in-re.mp3',tone:'suspicious, brisk' },
      { id:'thanks',by:'Moș Grigore',says:'Una, deci nu-i de mort. Da’ mă uit și în gazetă, să fiu sigur.',sound:'mos-grigore-una-deci-nu-i-de-mort-da-ma-uit-si-in.mp3',tone:'elderly, deadpan' },
      { id:'thanks',by:'Pavel Ivanovici',says:'Treizeci și șase de ani am primit flori pe întîi septembrie, tinere. În noiembrie, niciodată.',sound:'pavel-ivanovici-treizeci-si-sase-de-ani-am-primit-flori.mp3',tone:'elderly, precise, moved' },
      { id:'thanks',by:'Tamara',says:'Repede, pînă n-o văd copiii. Că o mănîncă.',sound:'tamara-repede-pina-n-o-vad-copiii-ca-o-maninc.mp3',tone:'hurried, amused' },
      { id:'thanks',by:'Sandu',says:'Pune-mi-o după ureche. Eu îs cu mînele în motor.',sound:'sandu-pune-mi-o-dupa-ureche-eu-is-cu-minele-i.mp3',tone:'busy, deadpan' },
      { id:'thanks',by:'Vitalik',says:'O iau la Moscova. Luni. Pînă luni ține?',sound:'vitalik-o-iau-la-moscova-luni-pina-luni-tine.mp3',tone:'cocky, then unsure' },
      { id:'thanks',says:'Mie?! … Da’ asta-i din ograda mea. … Dă-ncoace. Tot îi altfel.',sound:'baba-de-la-flori-mie-da-asta-i-din-ograda-mea-da.mp3',tone:'elderly, stunned, then moved' }
    ],talk:[
    { id:'1',says:'Crizanteme, puiule! Ia. Și dacă n-ai cui le da, tăt ia.',sound:'baba-de-la-flori-crizanteme-puiule-ia-si-daca-n-ai-cui.mp3',tone:'elderly, tender',replies:[{ says:'Și ce fac cu dînsele?',sound:'player-si-ce-fac-cu-dinsele.mp3',tone:'curious',to:'2' }],next:'3' },
    { id:'2',says:'Le ții în mînă și te duci prin oraș. Pînă la capăt se găsește cui.',sound:'baba-de-la-flori-le-tii-in-mina-si-te-duci-prin-oras-pin.mp3',tone:'elderly, gently',replies:[{ says:'Asta-i plan.',sound:'player-asta-i-plan.mp3',tone:'amused' }] },
    { id:'3',says:'Moșneagu’ mi-a adus flori numai o dată, cînd eram supărată pe dînsu’. Amu le cresc singură, da’ nu mai am pe cine fi supărată.',sound:'baba-de-la-flori-mosneagu-mi-a-adus-flori-numai-o-data.mp3',tone:'elderly, wistful',replies:[{ says:'Frumoase le-ai crescut.',sound:'player-frumoase-le-ai-crescut.mp3',tone:'warmly' }] }
  ] },
  // What he says while somebody peels with him (../peeling.js), about the walnuts, and about the letter: `reads` before it is read to him, and `under` after.
  apples:{ name:'Moșu’ de la mere',
    peels:{ id:'peels',says:'Na cuțîtu’. Dintr-o bucată, de la coadă pînă la capăt. Cine rupe coaja, o mănîncă.',sound:'mosu-de-la-mere-na-cutitu-dintr-o-bucata-de-la-coada.mp3',tone:'brisk, a little solemn' },
    right:{ id:'right',says:'Cinci din cinci. Baba mea întîi se uita la coajă, și pe urmă la om.',sound:'mosu-de-la-mere-cinci-din-cinci-baba-mea-intii-se-uita.mp3',tone:'impressed, tender' },
    nuts:{ id:'nuts',says:'Nucile le spargi cu ușa. Da’ cu a ta, nu cu a vecinului.',sound:'mosu-de-la-mere-nucile-le-spargi-cu-usa-da-cu-a-ta-nu.mp3',tone:'dry, confidential' },
    reads:{ id:'reads',says:'Citește-mi tu, că ochelarii îs acasă.',sound:'mosu-de-la-mere-citeste-mi-tu-ca-ochelarii-is-acasa.mp3',tone:'offhand, hiding that he is curious' },
    under:{ id:'under',says:'Doișpe ani a stat sub mere. Și eu credeam că de acolo nu răspunde nimeni.',sound:'mosu-de-la-mere-doispe-ani-a-stat-sub-mere-si-eu-credea.mp3',tone:'very quiet, moved' },
    talk:[
    { id:'1',says:'Mere din livada mea! Cele frumoase îs deasupra. Da’ și cele de dedesubt îs cinstite.',sound:'mosu-de-la-mere-mere-din-livada-mea-cele-frumoase-is-de.mp3',tone:'warm, proud',replies:[{ says:'Și care-s mai dulci?',sound:'player-si-care-s-mai-dulci.mp3',tone:'curious',to:'2' }],next:'3' },
    { id:'2',says:'Cele mușcate de viespe. Viespea n-are de ce să mintă.',sound:'mosu-de-la-mere-cele-muscate-de-viespe-viespea-n-are-de.mp3',tone:'dry, amused',replies:[{ says:'Atunci o cred pe viespe.',sound:'player-atunci-o-cred-pe-viespe.mp3',tone:'amused' }] },
    { id:'3',says:'Înainte pleca de la noi un tren întreg de mere la Leningrad. Amu nici trenu’ nu mai vine, nici Leningradu’ nu mai este.',sound:'mosu-de-la-mere-inainte-pleca-de-la-noi-un-tren-intreg-d.mp3',tone:'wistful',replies:[{ says:'Da’ merele?',sound:'player-da-merele.mp3',tone:'curious',to:'4' }] },
    { id:'4',says:'Merele nu citesc gazeta. Cresc.',sound:'mosu-de-la-mere-merele-nu-citesc-gazeta-cresc.mp3',tone:'content, calm',replies:[{ says:'Bine fac.',sound:'player-bine-fac.mp3',tone:'warm' }],next:'5' },
    { id:'5',if:'apples_letter',says:'I-am scris înapoi. Pe plic am pus Leningrad. Lasă, poșta știe.',sound:'mosu-de-la-mere-i-am-scris-inapoi-pe-plic-am-pus-lening.mp3',tone:'content, sly',replies:[] }
  ] },
  potatoes:{ name:'Tanti de la barabule',talk:[
    { id:'1',says:'Barabule roșii, de la Briceni! Tătă iarna stau în beci și nu se plîng.',sound:'tanti-de-la-barabule-barabule-rosii-de-la-briceni-tata-iarn.mp3',tone:'proud, loud',replies:[{ says:'Cartoafe, adică.',sound:'player-cartoafe-adica.mp3',tone:'casual',to:'2' }],next:'3' },
    { id:'2',says:'Cartoafe-s la magazin. Astea-s barabule.',sound:'tanti-de-la-barabule-cartoafe-s-la-magazin-astea-s-barabule.mp3',tone:'indignant',replies:[{ says:'Mă iertați.',sound:'player-ma-iertati.mp3',tone:'apologetic' }] },
    { id:'3',says:'Doișpe ari am săpat singură. Băieții-s la Tiumeni, la petrol. Îi întreb la telefon ce mănîncă. Zic: cartoafe.',sound:'tanti-de-la-barabule-doispe-ari-am-sapat-singura-baietii-s-l.mp3',tone:'proud, then wistful',replies:[{ says:'Barabule nu-s acolo.',sound:'player-barabule-nu-s-acolo.mp3',tone:'dry' }] }
  ] },
  // What he says while somebody catches with him (../catching.js), about the sarmale, and to his cabbages: `nobody` when he thinks he is alone with them, `answers` what the hero says from behind the pile (../listening.js), and `again` and `keeps` after that.
  cabbage:{ name:'Bădia de la varză',
    catches:{ id:'catches',says:'Stai acolo și prinde. Eu le arunc, ele știu unde se duc.',sound:'badia-de-la-varza-stai-acolo-si-prinde-eu-le-arunc-ele-s.mp3',tone:'brisk, deadpan' },
    right:{ id:'right',says:'Nici una jos. Nevasta mea pe mine nu m-a prins așa.',sound:'badia-de-la-varza-nici-una-jos-nevasta-mea-pe-mine-nu-m-a.mp3',tone:'impressed, dry' },
    rolls:{ id:'rolls',says:'Sarmalele îs de la nevasta. Într-una îi o foaie de dafin. Cine o găsește, primește scrisoare.',sound:'badia-de-la-varza-sarmalele-is-de-la-nevasta-intr-una-ii.mp3',tone:'warm, confidential' },
    nobody:{ id:'nobody',says:'Măi fetelor, azi n-a venit nimeni.',sound:'badia-de-la-varza-mai-fetelor-azi-n-a-venit-nimeni.mp3',tone:'softly, to himself, a little sad' },
    answers:{ id:'answers',by:'player',says:'Vine mîine.',sound:'player-vine-miine.mp3',tone:'in a small disguised voice, from behind a pile of cabbages' },
    again:{ id:'again',says:'Știu că ești tu. Da’ mai zi o dată.',sound:'badia-de-la-varza-stiu-ca-esti-tu-da-mai-zi-o-data.mp3',tone:'quiet, moved, amused' },
    keeps:{ id:'keeps',says:'Pe asta n-o vînd. Asta ascultă.',sound:'badia-de-la-varza-pe-asta-n-o-vind-asta-asculta.mp3',tone:'proud, tender, deadpan' },talk:[
    { id:'1',says:'Varză! Da’ nu de mare. De la Criuleni.',sound:'badia-de-la-varza-varza-da-nu-de-mare-de-la-criuleni.mp3',tone:'calling out, then dry',replies:[{ says:'Asta voiam să aud.',sound:'player-asta-voiam-sa-aud.mp3',tone:'amused' }],next:'2' },
    { id:'2',says:'Nevasta zice că vorbesc cu verzele. Vorbesc. De la patru dimineața îs aici, cu cine altu’?',sound:'badia-de-la-varza-nevasta-zice-ca-vorbesc-cu-verzele-vorb.mp3',tone:'matter-of-fact',replies:[{ says:'Și ce zic verzele?',sound:'player-si-ce-zic-verzele.mp3',tone:'curious',to:'3' }],next:'4' },
    { id:'3',says:'Nică. Ascultă. Acasă așa ceva nu mi s-a întîmplat.',sound:'badia-de-la-varza-nica-asculta-acasa-asa-ceva-nu-mi-s-a.mp3',tone:'dry, amused',replies:[{ says:'Hai, nu vă țin de vorbă.',sound:'player-hai-nu-va-tin-de-vorba.mp3',tone:'politely' }] },
    { id:'4',if:'cabbage_answered',says:'Nevasta zice că amu vorbesc mai puțin. I-am zis: amu știu că mă aude cineva.',sound:'badia-de-la-varza-nevasta-zice-ca-amu-vorbesc-mai-putin-i.mp3',tone:'content, warm, dry',next:'4',replies:[] }
  ] },
  // What she says while somebody closes her jars (../pickling.js), about the tea mushroom, and when she has tasted the one with the cherry leaf.
  jars:{ name:'Tanti de la murături',
    leaves:{ id:'leaves',says:'Eu mă duc la brînză, tu la borcane. Foaia-i acolo. Ce-i cu creionu’ am scris eu.',sound:'tanti-de-la-muraturi-eu-ma-duc-la-brinza-tu-la-borcane-foai.mp3',tone:'brisk, matter-of-fact' },
    right:{ id:'right',says:'Nici unu’ nu plînge. La mine în primu’ an au plîns tăte, și eu cu dînsele.',sound:'tanti-de-la-muraturi-nici-unu-nu-plinge-la-mine-in-primu-a.mp3',tone:'pleased, amused at herself' },
    mushroom:{ id:'mushroom',says:'Dă-i ceai dulce și nu te sfădi lîngă dînsa. Se lasă la fund.',sound:'tanti-de-la-muraturi-da-i-ceai-dulce-si-nu-te-sfadi-linga-di.mp3',tone:'confidential, serious' },
    cherry:{ id:'cherry',says:'Cine ți-a zis cu frunză de vișin? … Bine. Pe ista i-l duc ei.',sound:'tanti-de-la-muraturi-cine-ti-a-zis-cu-frunza-de-visin-bine.mp3',tone:'suspicious, then very quiet and moved' },
    talk:[
    { id:'1',says:'Oloiu’ îi de casă. Pe butîlcă scrie limonad, da’ tu nu te lua după dînsa. Nepotu’ s-a luat.',sound:'tanti-de-la-muraturi-oloiu-ii-de-casa-pe-butilca-scrie-limo.mp3',tone:'knowingly',replies:[{ says:'Și ce-a zis?',sound:'player-si-ce-a-zis.mp3',tone:'curious',to:'2' }],next:'3' },
    { id:'2',says:'Nică. Da’ de atunci miroase tăt ce toarnă.',sound:'tanti-de-la-muraturi-nica-da-de-atunci-miroase-tat-ce-toarn.mp3',tone:'dry',replies:[{ says:'Om învățat.',sound:'player-om-invatat.mp3',tone:'dry' }] },
    { id:'3',says:'Castraveții-s ca la soacră-mea. Treizeci de ani ne-am sfădit, da’ la castraveți avea dreptate.',sound:'tanti-de-la-muraturi-castravetii-s-ca-la-soacra-mea-treizeci.mp3',tone:'wistful, amused',replies:[{ says:'Asta să-i zici ei.',sound:'player-asta-sa-i-zici-ei.mp3',tone:'gently',to:'4' }] },
    { id:'4',says:'Îi zic. Sîmbăta, la țintirim. Duc și un borcan.',sound:'tanti-de-la-muraturi-ii-zic-simbata-la-tintirim-duc-si-un.mp3',tone:'tender',replies:[{ says:'Se bucură, cred.',sound:'player-se-bucura-cred.mp3',tone:'warm' }],next:'5' },
    { id:'5',if:'jars_cherry',says:'Am gustat din cel cu vișin. Treizeci de ani, și avea dreptate și la pătlăgele. Să nu-i zici.',sound:'tanti-de-la-muraturi-am-gustat-din-cel-cu-visin-treizeci-de.mp3',tone:'quiet, rueful, amused',replies:[] }
  ] },
  sausages:{ name:'Bădia de la cîrnați',
    // At the third piece from his knife, and once somebody has bought one for the old man (../sausages.js).
    taste:{ id:'taste',says:'Al treilea gust nu mai îi gust. Al treilea îi masă.',sound:'badia-de-la-cirnati-al-treilea-gust-nu-mai-ii-gust-al-treil.mp3',tone:'amused' },
    fed:{ id:'fed',says:'Lui i-ai luat? Ține banii. Pe ista trebuia să-l pun eu, demult.',sound:'badia-de-la-cirnati-lui-i-ai-luat-tine-banii-pe-ista-trebu.mp3',tone:'quietly, ashamed' },
    talk:[
    { id:'1',says:'Cîrnaț de casă! Gustă, că gustatu’ nu costă nică.',sound:'badia-de-la-cirnati-cirnat-de-casa-gusta-ca-gustatu-nu-co.mp3',tone:'cheerful, loud',replies:[{ says:'Da’ din ce-i?',sound:'player-da-din-ce-i.mp3',tone:'curious',to:'2' }],next:'4' },
    { id:'2',says:'Din inimă.',sound:'badia-de-la-cirnati-din-inima.mp3',tone:'proud',replies:[{ says:'A cui?',sound:'player-a-cui.mp3',tone:'suspicious',to:'3' }] },
    { id:'3',says:'Vot de asta nu le mai pun nume la porci.',sound:'badia-de-la-cirnati-vot-de-asta-nu-le-mai-pun-nume-la-porci.mp3',tone:'resigned',replies:[{ says:'Îmi pare rău pentru dînsu’.',sound:'player-imi-pare-rau-pentru-dinsu.mp3',tone:'sympathetic' }] },
    { id:'4',says:'Vine aici un moș cu pîinea de acasă și șede în fum. Nu cere nică. Eu numai suflu în partea lui.',sound:'badia-de-la-cirnati-vine-aici-un-mos-cu-piinea-de-acasa-si-s.mp3',tone:'warmly, quietly',replies:[{ says:'Suflă mai tare.',sound:'player-sufla-mai-tare.mp3',tone:'warm' }] }
  ] },
  // The old man of whom he speaks. He sells nothing: he stands in the smoke with his own bread.
  smoke:{ name:'Moșu’ din fum',
    bread:{ id:'bread',says:'Stai. Fără pîine nu se mănîncă. Ține jumate, îi de-acasă.',sound:'mosu-din-fum-stai-fara-piine-nu-se-maninca-tine-jum.mp3',tone:'elderly, tender' },
    talk:[
    { id:'1',if:'!sausage_fed',says:'Eu numai după miros vin. Mirosu’ nu costă.',sound:'mosu-din-fum-eu-numai-dupa-miros-vin-mirosu-nu-cost.mp3',tone:'elderly, calm',replies:[] }
  ] },
  // What she says while somebody knocks on her pots and turns them against the lamp (../pots.js), about one of the mugs, and when she hears her tune again.
  kitchen:{ name:'Tanti de la termosuri',
    leaves:{ id:'leaves',says:'Ciocăne în fiecare. Care cîntă îi oală, care tușește îi ghiveci.',sound:'tanti-de-la-termosuri-ciocane-in-fiecare-care-cinta-ii-oala.mp3',tone:'warm, matter-of-fact' },
    right:{ id:'right',says:'Ai ureche. La grădiniță te-aș fi pus la tobă.',sound:'tanti-de-la-termosuri-ai-ureche-la-gradinita-te-as-fi-pus-la.mp3',tone:'amused, impressed' },
    umbrella:{ id:'umbrella',says:'Umbreluța a fost a lu’ unu’ care nu dormea la amiază. Nici eu nu dormeam.',sound:'tanti-de-la-termosuri-umbreluta-a-fost-a-lu-unu-care-nu-dorm.mp3',tone:'wistful, warm' },
    snail:{ id:'snail',says:'Melc, melc… Douăj’ de copii, și nici unu’ nu știa ce-i aceea „bourești”. Nici eu.',sound:'tanti-de-la-termosuri-melc-melc-douaj-de-copii-si-nici-unu.mp3',tone:'touched, laughing softly' },
    talk:[
    { id:'1',says:'Termos chinezesc, cu păsări. Pui ceai azi, și mîine-i tăt fierbinte. Numai că-i de ieri.',sound:'tanti-de-la-termosuri-termos-chinezesc-cu-pasari-pui-ceai-az.mp3',tone:'friendly',replies:[{ says:'Da’ păsările ce păsări îs?',sound:'player-da-pasarile-ce-pasari-is.mp3',tone:'curious',to:'2' }],next:'3' },
    { id:'2',says:'Chinezești. Nici una nu seamănă cu alta, și nici una cu o pasăre.',sound:'tanti-de-la-termosuri-chinezesti-nici-una-nu-seamana-cu-alta.mp3',tone:'amused',replies:[{ says:'Măcar îs vesele.',sound:'player-macar-is-vesele.mp3',tone:'amused' }] },
    { id:'3',says:'Am lucrat la grădiniță, pînă s-a închis. Amu vînd oale, da’ tăt pe înălțime le pun. Aproape că le zic să se ia de mînuță.',sound:'tanti-de-la-termosuri-am-lucrat-la-gradinita-pina-s-a-inchis.mp3',tone:'wistful, warm',replies:[{ says:'Stau cuminți.',sound:'player-stau-cuminti.mp3',tone:'amused' }],next:'4' },
    { id:'4',if:'pots_knocked',says:'A venit o mamă după o oală. Am cunoscut-o îndată: stătea cu mînuțele la spate.',sound:'tanti-de-la-termosuri-a-venit-o-mama-dupa-o-oala-am-cunoscut.mp3',tone:'tender, amused',replies:[] }
  ] },
  boxes:{ name:'Băietu’ de la angro',talk:[
    { id:'1',says:'Angro, bratan. Mai puțin de-o cutie nu vînd.',sound:'baietu-de-la-angro-angro-bratan-mai-putin-de-o-cutie-nu-v.mp3',tone:'bored, brisk',replies:[{ says:'Da’ ce-i în cutie?',sound:'player-da-ce-i-in-cutie.mp3',tone:'curious',to:'2' }],next:'3' },
    { id:'2',says:'Angro.',sound:'baietu-de-la-angro-angro.mp3',tone:'deadpan',replies:[{ says:'Clar.',sound:'player-clar.mp3',tone:'deadpan' }] },
    { id:'3',says:'Tăt ce-i în caiet îi pe datorie. Ei mie, eu altora. Dacă plătesc tăți într-o zi, eu nu știu ce mă fac.',sound:'baietu-de-la-angro-tat-ce-i-in-caiet-ii-pe-datorie-ei-mie.mp3',tone:'worried',replies:[{ says:'Nu te teme, nu plătesc.',sound:'player-nu-te-teme-nu-platesc.mp3',tone:'reassuring' }] }
  ] },
  // Here `tries` comes once one has heard for the first time what is on a cassette, and `honest` when somebody buys the blank one. `mama` is on the tape with the rap, after the light has gone.
  cassettes:{ name:'Băietu’ de la casete',tries:{ id:'tries',says:'Asta nu-i ce scrie. Da’ amu știi.',sound:'baietu-de-la-casete-asta-nu-i-ce-scrie-da-amu-stii.mp3',tone:'amused, lazy' },honest:{ id:'honest',says:'Pe asta măcar nu te-am mințit.',sound:'baietu-de-la-casete-pe-asta-macar-nu-te-am-mintit.mp3',tone:'dry, warm' },mama:{ id:'mama',by:'Mama lui',says:'Iar!',sound:'mama-lui-iar.mp3',tone:'an elderly woman, from another room, resigned' },talk:[
    { id:'1',says:'Ce-ți pun? Numai ține minte: ce scrie pe casetă și ce-i pe casetă îs două lucruri.',sound:'baietu-de-la-casete-ce-ti-pun-numai-tine-minte-ce-scrie-pe.mp3',tone:'amused, lazy',replies:[{ says:'Da’ ce cîntă amu?',sound:'player-da-ce-cinta-amu.mp3',tone:'curious',to:'2' },{ says:'Ceva de dansat ai?',sound:'player-ceva-de-dansat-ai.mp3',tone:'curious',to:'3' }],next:'4' },
    { id:'2',says:'Un vals. Eu îs cu metalu’, da’ baba de la flori zice că la metal i se ofilesc crizantemele.',sound:'baietu-de-la-casete-un-vals-eu-is-cu-metalu-da-baba-de-l.mp3',tone:'amused',replies:[{ says:'Crizantemele au dreptate.',sound:'player-crizantemele-au-dreptate.mp3',tone:'dry' }] },
    { id:'3',says:'Am nunta lu’ văru-meu. Se dansează două ore, și pe urmă se bat. Îi stereo.',sound:'baietu-de-la-casete-am-nunta-lu-varu-meu-se-danseaza-doua.mp3',tone:'dry, amused',replies:[{ says:'Mai mă gîndesc.',sound:'player-mai-ma-gindesc.mp3',tone:'hesitant' }] },
    { id:'4',says:'Noaptea le scriu. Pe una se aude cum se ia lumina și cum mama zice «iar». Pe ceea o cer cel mai des.',sound:'baietu-de-la-casete-noaptea-le-scriu-pe-una-se-aude-cum-se.mp3',tone:'fondly, quietly',replies:[{ says:'Salutări la mama.',sound:'player-salutari-la-mama.mp3',tone:'friendly' }] }
  ] },
  sneakers:{ name:'Tanti de la adidași',tries:{ id:'tries',says:'Fă doi pași. … Nu pe asfalt, pe carton! Pe asfalt îs deja a tăi.',sound:'tanti-de-la-adidasi-fa-doi-pasi-nu-pe-asfalt-pe-carton.mp3',tone:'friendly, then alarmed' },
    sister:{ id:'sister',says:'Perechea asta are o soră. Tot așa arată.',sound:'tanti-de-la-adidasi-perechea-asta-are-o-sora-tot-asa-arata.mp3',tone:'dry, pleased' },talk:[
    { id:'1',says:'Adidași cu trei dungi, cu patru, cu cinci! Cu cît îs mai multe dungi, cu atîta-i mai firmă.',sound:'tanti-de-la-adidasi-adidasi-cu-trei-dungi-cu-patru-cu-cinc.mp3',tone:'lively, calling out',replies:[{ says:'Da’ cu două?',sound:'player-da-cu-doua.mp3',tone:'curious',to:'2' },{ says:'Și-s originali?',sound:'player-si-s-originali.mp3',tone:'suspicious',to:'3' }],next:'4' },
    { id:'2',says:'Cu două îs pentru oameni modești.',sound:'tanti-de-la-adidasi-cu-doua-is-pentru-oameni-modesti.mp3',tone:'dry',replies:[{ says:'Atunci pentru mine.',sound:'player-atunci-pentru-mine.mp3',tone:'amused' }] },
    { id:'3',says:'Foarte originali. Doi la fel nu găsești.',sound:'tanti-de-la-adidasi-foarte-originali-doi-la-fel-nu-gasesti.mp3',tone:'proud',replies:[{ says:'Nici în pereche?',sound:'player-nici-in-pereche.mp3',tone:'surprised' }] },
    { id:'4',says:'Băietu’ i-a vrut pe cei albi. Tătă toamna i-am zis că-s marfă. Duminică i i-am dat. Amu doarme încălțat.',sound:'tanti-de-la-adidasi-baietu-i-a-vrut-pe-cei-albi-tata-toamn.mp3',tone:'tender, amused',replies:[{ says:'Las’ să doarmă.',sound:'player-las-sa-doarma.mp3',tone:'warmly' }] }
  ] },
  // The one who has the right ones, once he stands beside him.
  rights:{ name:'Un om cu galoși',talk:[
    { id:'1',says:'Amu strigăm pe rînd. El stîngu’, eu dreptu’.',sound:'un-om-cu-galosi-amu-strigam-pe-rind-el-stingu-eu-drep.mp3',tone:'content, a little proud',replies:[] }
  ] },
  galoshes:{ name:'Bădia de la galoși',lefts:{ id:'lefts',says:'Amîndoi îs de stînga. Dacă vezi că faci cerc, nu te speria.',sound:'badia-de-la-galosi-amindoi-is-de-stinga-daca-vezi-ca-faci.mp3',tone:'deadpan, kind' },
    swap:{ id:'swap',says:'Doi ani am strigat amîndoi „galoși”, și nu ne-am auzit. Dă-ncoa’ un stîng. Ține un drept.',sound:'badia-de-la-galosi-doi-ani-am-strigat-amindoi-galosi-si.mp3',tone:'moved, then matter-of-fact' },talk:[
    { id:'1',if:'!galoshes_sold',says:'Galoși. Direct de la fabrică. Asta-i leafa mea pe trei luni.',sound:'badia-de-la-galosi-galosi-direct-de-la-fabrica-asta-i-lea.mp3',tone:'tired, dry',replies:[{ says:'Da’ tăți îs de stînga.',sound:'player-da-tati-is-de-stinga.mp3',tone:'surprised',to:'2' }],next:'4' },
    { id:'2',says:'Cei de dreapta i-au dat la smena a doua.',sound:'badia-de-la-galosi-cei-de-dreapta-i-au-dat-la-smena-a-doua.mp3',tone:'deadpan',replies:[{ says:'Și unde-i smena a doua?',sound:'player-si-unde-i-smena-a-doua.mp3',tone:'curious',to:'3' }] },
    { id:'3',says:'La celălalt bazar. Duminică ne întîlnim și facem perechi.',sound:'badia-de-la-galosi-la-celalalt-bazar-duminica-ne-intilnim.mp3',tone:'matter-of-fact',replies:[{ says:'Asta-i producție.',sound:'player-asta-i-productie.mp3',tone:'amused' }] },
    { id:'4',says:'Douăzeci și șase de ani am încălțat orașu’ ista. Eu cînd plouă, nu mă uit la cer. Mă uit la picioare.',sound:'badia-de-la-galosi-douazeci-si-sase-de-ani-am-incaltat-oras.mp3',tone:'proud, tired',replies:[{ says:'Și cum stăm?',sound:'player-si-cum-stam.mp3',tone:'curious',to:'5' }] },
    { id:'5',says:'Tu? Rău. Da’ nu-i nică, plouă pînă în aprilie.',sound:'badia-de-la-galosi-tu-rau-da-nu-i-nica-ploua-pina-in-ap.mp3',tone:'dry',replies:[{ says:'Mă mai gîndesc pînă atunci.',sound:'player-ma-mai-gindesc-pina-atunci.mp3',tone:'amused' }] }
  ] },
  // What she says at the line of chalk and after the run (../lap.js), each once.
  tracksuits:{ name:'Femeia de la costume',runs:{ id:'runs',says:'Hai pînă la hală și înapoi. De la opt sute încoace nu m-a mai chemat nimeni.',sound:'femeia-de-la-costume-hai-pina-la-hala-si-inapoi-de-la-opt-su.mp3',tone:'surprised, pleased, brisk' },stumbles:{ id:'stumbles',says:'Cu doi stîngi? Bun. La stadion tot la stînga se aleargă.',sound:'femeia-de-la-costume-cu-doi-stingi-bun-la-stadion-tot-la-st.mp3',tone:'dry, amused' },
    first:{ id:'first',says:'Locu’ întîi! Primu’ din viața mea. Îți las trei lei din costum.',sound:'femeia-de-la-costume-locu-intii-primu-din-viata-mea-iti-l.mp3',tone:'out of breath, overjoyed' },second:{ id:'second',says:'Iar locu’ doi. Da’ amu măcar știu care republică. Ține secundometru’.',sound:'femeia-de-la-costume-iar-locu-doi-da-amu-macar-stiu-care-r.mp3',tone:'out of breath, warm, wry' },talk:[
    { id:'1',says:'Costum sportiv! Îi bun la nuntă, la grădină și la spital. La sport n-am văzut pe nimeni.',sound:'femeia-de-la-costume-costum-sportiv-ii-bun-la-nunta-la-grad.mp3',tone:'brisk, dry',replies:[{ says:'Eu mai alerg. După troleibuz.',sound:'player-eu-mai-alerg-dupa-troleibuz.mp3',tone:'amused' }],next:'2' },
    { id:'2',says:'Eu am alergat opt sute de metri pentru republică. Care republică, amu nu mai știu. Da’ locu’ doi îi al meu.',sound:'femeia-de-la-costume-eu-am-alergat-opt-sute-de-metri-pentru.mp3',tone:'proud, wistful',replies:[{ says:'Și nu ți-l ia nimeni.',sound:'player-si-nu-ti-l-ia-nimeni.mp3',tone:'warm' }] }
  ] },
  batteries:{ name:'Moșu’ de la baterii',talk:[
    { id:'1',says:'Baterii, fonare, ceasuri. Tăt ce-ți trebuie cînd se ia lumina.',sound:'mosu-de-la-baterii-baterii-fonare-ceasuri-tat-ce-ti-treb.mp3',tone:'elderly, matter-of-fact',replies:[{ says:'Da’ calculatoru’ la ce-i bun?',sound:'player-da-calculatoru-la-ce-i-bun.mp3',tone:'curious',to:'2' }],next:'3' },
    { id:'2',says:'Să socoți cît plăteai, dacă era.',sound:'mosu-de-la-baterii-sa-socoti-cit-plateai-daca-era.mp3',tone:'elderly, dry',replies:[{ says:'Practic.',sound:'player-practic.mp3',tone:'dry' }] },
    { id:'3',says:'Treizeci și cinci de ani am fost electrician. Am dat lumină la tăt sectoru’. Amu le vînd fonare.',sound:'mosu-de-la-baterii-treizeci-si-cinci-de-ani-am-fost-electri.mp3',tone:'elderly, wistful',replies:[{ says:'Tăt lumină-i.',sound:'player-tat-lumina-i.mp3',tone:'reassuring' }] }
  ],
    // Once a torch shines in his face, once one has bought the one without batteries, and what Sandu says when he is lit up in the dark, wherever that is (torch.js).
    tries:{ id:'tries',says:'Nu-n ochi! În ochi mi-a luminat statu’ treizeci și cinci de ani.',sound:'mosu-de-la-baterii-nu-n-ochi-in-ochi-mi-a-luminat-statu-t.mp3',tone:'elderly, startled, then dry' },
    palm:{ id:'palm',says:'Ista merge pe mînă. Centrala ești tu.',sound:'mosu-de-la-baterii-ista-merge-pe-mina-centrala-esti-tu.mp3',tone:'elderly, matter-of-fact' },
    lit:{ id:'lit',by:'Sandu',says:'Stinge, bre, că se vede că n-avem lumină.',sound:'sandu-stinge-bre-ca-se-vede-ca-n-avem-lumina.mp3',tone:'lazy, squinting' } },
  spares:{ name:'Omu’ de la piese',talk:[
    { id:'1',says:'Piese! Dacă n-am azi, vină mîine.',sound:'omu-de-la-piese-piese-daca-n-am-azi-vina-miine.mp3',tone:'casual, sly',replies:[{ says:'Da’ mîine de unde ai?',sound:'player-da-miine-de-unde-ai.mp3',tone:'curious',to:'2' }],next:'3' },
    { id:'2',says:'Depinde cine-și lasă mașina la poartă.',sound:'omu-de-la-piese-depinde-cine-si-lasa-masina-la-poarta.mp3',tone:'conspiratorial',replies:[{ says:'Bine că eu îs pe jos.',sound:'player-bine-ca-eu-is-pe-jos.mp3',tone:'relieved' }] },
    { id:'3',says:'Asta din spate-i a mea. În august încă mergea. Amu o vînd cîte oleacă. Volanu’ l-am lăsat la urmă.',sound:'omu-de-la-piese-asta-din-spate-i-a-mea-in-august-inca-m.mp3',tone:'wistful',replies:[{ says:'Și acasă cu ce te duci?',sound:'player-si-acasa-cu-ce-te-duci.mp3',tone:'curious',to:'4' }] },
    { id:'4',says:'Cu șaptele. Da’ volanu’ îl iau cu mine.',sound:'omu-de-la-piese-cu-saptele-da-volanu-il-iau-cu-mine.mp3',tone:'deadpan',replies:[{ says:'Să nu te pună să conduci.',sound:'player-sa-nu-te-puna-sa-conduci.mp3',tone:'amused' }],next:'5' },
    { id:'5',if:'lamp_held',says:'A vrut unu’ volanu’. I-am zis că-i vîndut. Mi l-am vîndut mie.',sound:'omu-de-la-piese-a-vrut-unu-volanu-i-am-zis-ca-i-vindu.mp3',tone:'deadpan, then tender',replies:[] }
  ],
    // While somebody holds the lamp for him: at the start, the first time the light goes elsewhere, after the coin, and at the end if he has shouted (../hold-lamp.js).
    leaves:{ id:'leaves',says:'Vină-ncoa’ și ține lampa. Unde mi-s mînile, acolo să fie și lumina.',sound:'omu-de-la-piese-vina-ncoa-si-tine-lampa-unde-mi-s-mini.mp3',tone:'brisk, from under the bonnet' },
    shouts:{ id:'shouts',says:'Mie să-mi luminezi, nu ție!',sound:'omu-de-la-piese-mie-sa-mi-luminezi-nu-tie.mp3',tone:'annoyed, loud' },
    coin:{ id:'coin',says:'Un ban, zici? Treizeci de ani lucrez cu cheile, și la asta nu m-am gîndit.',sound:'omu-de-la-piese-un-ban-zici-treizeci-de-ani-lucrez-cu.mp3',tone:'astonished, quiet' },
    sorry:{ id:'sorry',says:'Tot așa striga și taică-meu la mine. Amu știu de ce.',sound:'omu-de-la-piese-tot-asa-striga-si-taica-meu-la-mine-amu.mp3',tone:'quiet, half a smile' } },
  tools:{ name:'Moșu’ de la scule',
    // At the first burnt bulb, at the first good one he buys, and when somebody touches the plane (../tools.js, ../kiosk.js).
    bulb:{ id:'bulb',says:'Pe ista nu-l pune acasă. Acasă se pune cel bun.',sound:'mosu-de-la-scule-pe-ista-nu-l-pune-acasa-acasa-se-pune-c.mp3',tone:'elderly, matter-of-fact' },
    good:{ id:'good',says:'Îi cald încă. Nu te întreb de unde.',sound:'mosu-de-la-scule-ii-cald-inca-nu-te-intreb-de-unde.mp3',tone:'elderly, dry, low' },
    plane:{ id:'plane',says:'Rindeaua nu-i de vînzare. Da’ pune mîna, că se bucură.',sound:'mosu-de-la-scule-rindeaua-nu-i-de-vinzare-da-pune-mina.mp3',tone:'elderly, tender' },talk:[
    { id:'1',says:'Uită-te, nu te grăbi. Aici tăt lucrează, afară de becuri.',sound:'mosu-de-la-scule-uita-te-nu-te-grabi-aici-tat-lucreaza.mp3',tone:'elderly, slow, gruff',replies:[{ says:'Și cine cumpără becuri arse?',sound:'player-si-cine-cumpara-becuri-arse.mp3',tone:'curious',to:'2' }],next:'4' },
    { id:'2',says:'Cine are lucru. Pe cel ars îl pui la serviciu, și pe cel bun îl iei acasă.',sound:'mosu-de-la-scule-cine-are-lucru-pe-cel-ars-il-pui-la-ser.mp3',tone:'elderly, matter-of-fact',replies:[{ says:'Și la serviciu cum vezi?',sound:'player-si-la-serviciu-cum-vezi.mp3',tone:'curious',to:'3' }] },
    { id:'3',says:'Da’ ce-i de văzut acolo?',sound:'mosu-de-la-scule-da-ce-i-de-vazut-acolo.mp3',tone:'elderly, gruff',replies:[{ says:'Și asta-i un răspuns.',sound:'player-si-asta-i-un-raspuns.mp3',tone:'amused' }] },
    { id:'4',says:'Cu rindeaua asta am făcut uși la jumate de Botanica. Dacă la tine ușa se închide, să știi că-i a mea.',sound:'mosu-de-la-scule-cu-rindeaua-asta-am-facut-usi-la-jumate.mp3',tone:'elderly, proud',replies:[{ says:'La mine scîrțîie.',sound:'player-la-mine-scirtiie.mp3',tone:'apologetic',to:'5' }] },
    { id:'5',says:'Atunci îi a lu’ Fedea. Fedea se grăbea.',sound:'mosu-de-la-scule-atunci-ii-a-lu-fedea-fedea-se-grabea.mp3',tone:'elderly, dismissive',replies:[{ says:'Se aude că se grăbea.',sound:'player-se-aude-ca-se-grabea.mp3',tone:'dry' }] }
  ] },
  // What she says while one looks at the camera, and once one has bought the coffee set or the book.
  attic:{ name:'Doamna de la cărți',tries:{ id:'tries',says:'Cu el m-a pozat bărbatu-meu în șaizeci și doi. Uită-te bine în vizor: poate încă-s acolo.',sound:'doamna-de-la-carti-cu-el-m-a-pozat-barbatu-meu-in-saizeci-s.mp3',tone:'wistful, dry, courteous' },
    saucer:{ id:'saucer',says:'Farfurioara a șasea ți-o dau pe deasupra. Să ai de ce te sfădi.',sound:'doamna-de-la-carti-farfurioara-a-sasea-ti-o-dau-pe-deasupra.mp3',tone:'dry, courteous' },
    flower:{ id:'flower',says:'Pe asta o iei? … Stai, să scot floarea din ea. Ba nu. Las-o acolo.',sound:'doamna-de-la-carti-pe-asta-o-iei-stai-sa-scot-floarea-d.mp3',tone:'hesitating, then gently, wistful' },talk:[
    { id:'1',says:'Serviciu de cofe, din Germania, de șase persoane. Adică de cinci. Pe a șasea a scăpat-o cumnata în șaptezeci și nouă.',sound:'doamna-de-la-carti-serviciu-de-cofe-din-germania-de-sase.mp3',tone:'dry, courteous',replies:[{ says:'Și cumnata?',sound:'player-si-cumnata.mp3',tone:'curious',to:'2' },{ says:'Da’ telefonu’ merge?',sound:'player-da-telefonu-merge.mp3',tone:'curious',to:'3' }],next:'4' },
    { id:'2',says:'Cu dînsa nu vorbesc. Da’ farfurioara am păstrat-o, să știe.',sound:'doamna-de-la-carti-cu-dinsa-nu-vorbesc-da-farfurioara-am.mp3',tone:'stern, dignified',replies:[{ says:'Strașnic lucru.',sound:'player-strasnic-lucru.mp3',tone:'dry' }] },
    { id:'3',says:'Nu are fir. Zice nepotu’ că așa-s amu cele mai moderne.',sound:'doamna-de-la-carti-nu-are-fir-zice-nepotu-ca-asa-s-amu-ce.mp3',tone:'dry, courteous',replies:[{ says:'Înainte de vreme.',sound:'player-inainte-de-vreme.mp3',tone:'dry' }] },
    { id:'4',says:'Cărțile le aduc duminică de duminică, și tăt așa le duc înapoi. Greu nu-i. Mai greu ar fi să le ia cineva.',sound:'doamna-de-la-carti-cartile-le-aduc-duminica-de-duminica-si.mp3',tone:'wistful, dignified',replies:[{ says:'Atunci numai le răsfoiesc.',sound:'player-atunci-numai-le-rasfoiesc.mp3',tone:'gently' }] }
  ] },
  seeds:{ name:'Baba de la răsărită',
    // When the pigeons come for what he throws, at his third cornet, and what Lena says to one of them (../seeds.js).
    flock:{ id:'flock',says:'Iaca, și hulubii. Ai cumpărat pentru unu’ și mănîncă șapte.',sound:'baba-de-la-rasarita-iaca-si-hulubii-ai-cumparat-pentru-unu.mp3',tone:'elderly, amused' },
    third:{ id:'third',says:'Iar? Tu mesteci ca Lena.',sound:'baba-de-la-rasarita-iar-tu-mesteci-ca-lena.mp3',tone:'elderly, tender' },
    lena:{ id:'cornet',by:'Lena',says:'Îi de la bunica. … Cornetu’ îl cunosc.',sound:'lena-ii-de-la-bunica-cornetu-il-cunosc.mp3',tone:'chewing, quietly pleased' },
    talk:[
    { id:'1',says:'Răsărită! Cornetu’ îi din gazetă. Întîi mănîncă, pe urmă citește. Invers îți trece pofta.',sound:'baba-de-la-rasarita-rasarita-cornetu-ii-din-gazeta-intii.mp3',tone:'elderly, cheerful',replies:[{ says:'Numai mănînc.',sound:'player-numai-maninc.mp3',tone:'amused' }],next:'2' },
    { id:'2',says:'Lena mea zicea că numai ea și hulubii mănîncă din asta. Amu am trecut la oameni.',sound:'baba-de-la-rasarita-lena-mea-zicea-ca-numai-ea-si-hulubii-ma.mp3',tone:'elderly, amused',replies:[{ says:'Lena de la magazin?',sound:'player-lena-de-la-magazin.mp3',tone:'surprised',to:'3' }] },
    { id:'3',says:'O cunoști? Și cu tine vorbește?',sound:'baba-de-la-rasarita-o-cunosti-si-cu-tine-vorbeste.mp3',tone:'elderly, surprised',replies:[{ says:'Mai mult mestecă.',sound:'player-mai-mult-mesteca.mp3',tone:'amused',to:'4' }] },
    { id:'4',says:'Și la mine tăt așa. Vine, șede lîngă sac și tace. Da’ vine.',sound:'baba-de-la-rasarita-si-la-mine-tat-asa-vine-sede-linga-sac.mp3',tone:'elderly, tender',replies:[{ says:'Asta-i vorbă lungă, la dînsa.',sound:'player-asta-i-vorba-lunga-la-dinsa.mp3',tone:'warm' }] }
  ] },
  // The long one that goes to the gate (../carry.js): what he says when one takes it, and when it comes back because the two were quiet.
  carpets:{ name:'Omu’ de la covoare',leaves:{ id:'leaves',says:'Ia-l pe umăr și du-l la poartă. La cotituri mai încet: tu te-ai întors, da’ el încă nu.',sound:'omu-de-la-covoare-ia-l-pe-umar-si-du-l-la-poarta-la-cotit.mp3',tone:'businesslike, a warning at the end' },
    kept:{ id:'kept',says:'Tăceau amîndoi? Pune-l jos. Îl țin deoparte, poate se răzgîndesc.',sound:'omu-de-la-covoare-taceau-amindoi-pune-l-jos-il-tin-deopa.mp3',tone:'worried, quiet' },talk:[
    { id:'1',says:'Covor de perete! Îi și cald, îi și frumos, și nu se aude vecinu’.',sound:'omu-de-la-covoare-covor-de-perete-ii-si-cald-ii-si-frumo.mp3',tone:'proud, loud',replies:[{ says:'Da’ pe jos nu se pune?',sound:'player-da-pe-jos-nu-se-pune.mp3',tone:'curious',to:'2' }],next:'3' },
    { id:'2',says:'Pe jos?! Cu papucii?!',sound:'omu-de-la-covoare-pe-jos-cu-papucii.mp3',tone:'shocked',replies:[{ says:'Am întrebat și eu.',sound:'player-am-intrebat-si-eu.mp3',tone:'apologetic' }] },
    { id:'3',says:'Vin cîte doi și se sfădesc pe culoare. Ista-i semn bun. Cînd nu se mai sfădesc, mi-l aduc înapoi.',sound:'omu-de-la-covoare-vin-cite-doi-si-se-sfadesc-pe-culoare-i.mp3',tone:'knowingly',replies:[{ says:'Și îl iei?',sound:'player-si-il-iei.mp3',tone:'curious',to:'4' }] },
    { id:'4',says:'Îl iau. Da’ o lună nu-l vînd. Dacă se împacă?',sound:'omu-de-la-covoare-il-iau-da-o-luna-nu-l-vind-daca-se-im.mp3',tone:'worried, soft',replies:[{ says:'Ține-l două.',sound:'player-tine-l-doua.mp3',tone:'warm' }] },
    { id:'5',if:'carpet_carried',says:'N-au venit înapoi. Se sfădesc, slavă Domnului.',sound:'omu-de-la-covoare-n-au-venit-inapoi-se-sfadesc-slava-dom.mp3',tone:'relieved',next:'5',replies:[] }
  ] },
  // The two whose carpet it is. They talk to each other only.
  wife:{ name:'Femeia cu covoru’',all:{ id:'red',says:'Eu am zis roșu. Și tu mi-ai spus că ista-i roșu!',sound:'femeia-cu-covoru-eu-am-zis-rosu-si-tu-mi-ai-spus-ca-ista.mp3',tone:'cross, certain she is right' } },
  husband:{ name:'Omu’ cu covoru’',all:{ id:'wall',says:'Douăzeci de ani am avut perete gol. Amu măcar avem pe ce ne sfădi.',sound:'omu-cu-covoru-douazeci-de-ani-am-avut-perete-gol-amu.mp3',tone:'tired, content' } },
  // `leaves` is what she says before she goes for her tea (../cloth-hour.js), and one of the others when everything is cut.
  oilcloth:{ name:'Tanti de la cleioncă',leaves:{ id:'leaves',says:'Mă duc să beau un ceai. Ține foarfecele. Pe foaie scrie cît, și scrie și unde.',sound:'tanti-de-la-cleionca-ma-duc-sa-beau-un-ceai-tine-foarfecele.mp3',tone:'brisk, glad of the break' },
    palm:{ id:'palm',says:'Tăte drepte. Și la geamuri cu o palmă mai mult. Eu nu te-am învățat.',sound:'tanti-de-la-cleionca-tate-drepte-si-la-geamuri-cu-o-palma-ma.mp3',tone:'pleased, conspiratorial' },exact:{ id:'exact',says:'Tăte drepte. Și la geam drept. Nu-i nimic, mîna învață și ea să lunece.',sound:'tanti-de-la-cleionca-tate-drepte-si-la-geam-drept-nu-i-nimi.mp3',tone:'dry, kind' },talk:[
    { id:'1',says:'Cleioncă la metru! Măsor de la nas pînă la deget. Nasu’ îi verificat.',sound:'tanti-de-la-cleionca-cleionca-la-metru-masor-de-la-nas-pina.mp3',tone:'amused, lively',replies:[{ says:'Și iese un metru?',sound:'player-si-iese-un-metru.mp3',tone:'curious',to:'2' }],next:'3' },
    { id:'2',says:'La mine iese. La bărbatu-meu ieșea optzeci, de asta stau eu aici.',sound:'tanti-de-la-cleionca-la-mine-iese-la-barbatu-meu-iesea-optze.mp3',tone:'proud, amused',replies:[{ says:'Cu nasu’ nu te pui.',sound:'player-cu-nasu-nu-te-pui.mp3',tone:'amused' }] },
    { id:'3',says:'Unii iau pentru masă, alții pentru geam, că sticlă nu-i. Eu nu întreb. La geam tai cu o palmă mai mult și zic că mi-a lunecat mîna.',sound:'tanti-de-la-cleionca-unii-iau-pentru-masa-altii-pentru-geam.mp3',tone:'conspiratorial, warm',replies:[{ says:'Bună mînă.',sound:'player-buna-mina.mp3',tone:'warm' }] },
    { id:'4',if:'oilcloth_window',says:'Sticla-i cît o pensie, cleionca-i un leu. De asta se vede tulbure afară.',sound:'tanti-de-la-cleionca-sticla-i-cit-o-pensie-cleionca-i-un-leu.mp3',tone:'wry, matter-of-fact',next:'4',replies:[] }
  ] }
};
