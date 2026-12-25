// What those who sell at the bazaar say, by the `goods` of their stall in bazaar-plan.js: `name` is how they are called while they speak, and `talk` is a talk of talk.js.
// The first line opens the first talk and its `next` the one after, and then they fall silent. Nobody names a price, because those are not decided. Nothing is recorded yet.
export const TALKS = {
  socks:{ name:'Bădia de la ciorapi',talk:[
    { id:'1',says:'Ciorapi, bumbac curat! Stai drept cînd vorbesc cu tine. … Scuze. Obișnuința.',replies:[{ says:'Sînteți profesor?',to:'2' }],next:'4' },
    { id:'2',says:'De istorie, douăzeci și nouă de ani. În ultimii cinci s-a schimbat de trei ori. Ciorapii măcar rămîn ciorapi.',replies:[{ says:'Și la lecții cine-i?',to:'3' },{ says:'Asta-i materie grea.' }] },
    { id:'3',says:'Tot eu. Dimineața istorie, după-amiază ciorapi. La ciorapi vin mai mulți.',replies:[{ says:'Și ascultă mai bine.' }] },
    { id:'4',says:'Ieri a cumpărat de la mine o fostă elevă. S-a făcut că nu mă cunoaște, să nu-mi fie mie rușine. I-aș pune zece.',replies:[{ says:'Zece îi puțin.' }] }
  ] },
  jeans:{ name:'Femeia de la blugi',talk:[
    { id:'1',says:'Blugi firmă! Uite: pe-o parte scrie Levis, pe ceea parte Lewis. Doi la preț de unu’.',replies:[{ says:'Și care-i adevărat?',to:'2' },{ says:'Da’ unde se probează?',to:'3' }],next:'4' },
    { id:'2',says:'Fermoaru’. Fermoaru’ îi adevărat.',replies:[{ says:'Tăt îi bine.' }] },
    { id:'3',says:'Aici, pe carton. Eu țin cearșafu’ și mă uit în altă parte. De cinci ani mă uit în altă parte.',replies:[{ says:'Altă dată.' }] },
    { id:'4',says:'O zi și-o noapte cu autobuzu’, și înapoi dorm cu capu’ pe marfă. Fiică-mea crede că Turcia-i un autobuz.',replies:[{ says:'Da’ Istanbulu’ cum îi?',to:'5' }] },
    { id:'5',says:'Nu știu. Am fost numai de patruzeci de ori.',replies:[{ says:'Poate la a patruzeci și una.' }] }
  ] },
  toys:{ name:'Tanti de la jucării',talk:[
    { id:'1',says:'Mașinuța merge singură. Numai trebuie s-o împingi.',replies:[{ says:'Știu eu una așa, în ogradă.' }],next:'2' },
    { id:'2',says:'Copiii nu cer. Se uită la păpușă, pe urmă la mama, și zic singuri că nu le place. La cinci ani, și deja mint frumos.',replies:[{ says:'Le place, da.' }] }
  ] },
  leather:{ name:'Omu’ de la scurte',talk:[
    { id:'1',says:'Piele adevărată. Italia!',replies:[{ says:'Aici scrie Italla.',to:'2' }],next:'4' },
    { id:'2',says:'Italla-i oleacă mai încolo. De asta-i mai ieftină. Uite, îi dau foc cu bricheta, și nică!',replies:[{ says:'Fumegă.',to:'3' }] },
    { id:'3',says:'Nu fumegă. Respiră. Pielea adevărată respiră.',replies:[{ says:'Atunci las-o să doarmă.' }] },
    { id:'4',says:'Asta de pe mine îi tăt marfă. Seara o pun la loc pe umeraș și mă duc acasă în fufaică.',replies:[{ says:'Da’ ziua îți stă bine.' }] }
  ] },
  flowers:{ name:'Baba de la flori',talk:[
    { id:'1',says:'Crizanteme, puiule! Ia. Și dacă n-ai cui le da, tăt ia.',replies:[{ says:'Și ce fac cu dînsele?',to:'2' }],next:'3' },
    { id:'2',says:'Le ții în mînă și te duci prin oraș. Pînă la capăt se găsește cui.',replies:[{ says:'Asta-i plan.' }] },
    { id:'3',says:'Moșneagu’ mi-a adus flori numai o dată, cînd eram supărată pe dînsu’. Amu le cresc singură, da’ nu mai am pe cine fi supărată.',replies:[{ says:'Frumoase le-ai crescut.' }] }
  ] },
  apples:{ name:'Moșu’ de la mere',talk:[
    { id:'1',says:'Mere din livada mea! Cele frumoase îs deasupra. Da’ și cele de dedesubt îs cinstite.',replies:[{ says:'Și care-s mai dulci?',to:'2' }],next:'3' },
    { id:'2',says:'Cele mușcate de viespe. Viespea n-are de ce să mintă.',replies:[{ says:'Atunci o cred pe viespe.' }] },
    { id:'3',says:'Înainte pleca de la noi un tren întreg de mere la Leningrad. Amu nici trenu’ nu mai vine, nici Leningradu’ nu mai este.',replies:[{ says:'Da’ merele?',to:'4' }] },
    { id:'4',says:'Merele nu citesc gazeta. Cresc.',replies:[{ says:'Bine fac.' }] }
  ] },
  potatoes:{ name:'Tanti de la barabule',talk:[
    { id:'1',says:'Barabule roșii, de la Briceni! Tătă iarna stau în beci și nu se plîng.',replies:[{ says:'Cartoafe, adică.',to:'2' }],next:'3' },
    { id:'2',says:'Cartoafe-s la magazin. Astea-s barabule.',replies:[{ says:'Mă iertați.' }] },
    { id:'3',says:'Doișpe ari am săpat singură. Băieții-s la Tiumeni, la petrol. Îi întreb la telefon ce mănîncă. Zic: cartoafe.',replies:[{ says:'Barabule nu-s acolo.' }] }
  ] },
  cabbage:{ name:'Bădia de la varză',talk:[
    { id:'1',says:'Varză! Da’ nu de mare. De la Criuleni.',replies:[{ says:'Asta voiam să aud.' }],next:'2' },
    { id:'2',says:'Nevasta zice că vorbesc cu verzele. Vorbesc. De la patru dimineața îs aici, cu cine altu’?',replies:[{ says:'Și ce zic verzele?',to:'3' }] },
    { id:'3',says:'Nică. Ascultă. Acasă așa ceva nu mi s-a întîmplat.',replies:[{ says:'Hai, nu vă țin de vorbă.' }] }
  ] },
  jars:{ name:'Tanti de la murături',talk:[
    { id:'1',says:'Oloiu’ îi de casă. Pe butîlcă scrie limonad, da’ tu nu te lua după dînsa. Nepotu’ s-a luat.',replies:[{ says:'Și ce-a zis?',to:'2' }],next:'3' },
    { id:'2',says:'Nică. Da’ de atunci miroase tăt ce toarnă.',replies:[{ says:'Om învățat.' }] },
    { id:'3',says:'Castraveții-s ca la soacră-mea. Treizeci de ani ne-am sfădit, da’ la castraveți avea dreptate.',replies:[{ says:'Asta să-i zici ei.',to:'4' }] },
    { id:'4',says:'Îi zic. Sîmbăta, la țintirim. Duc și un borcan.',replies:[{ says:'Se bucură, cred.' }] }
  ] },
  sausages:{ name:'Bădia de la cîrnați',talk:[
    { id:'1',says:'Cîrnaț de casă! Gustă, că gustatu’ nu costă nică.',replies:[{ says:'Da’ din ce-i?',to:'2' }],next:'4' },
    { id:'2',says:'Din inimă.',replies:[{ says:'A cui?',to:'3' }] },
    { id:'3',says:'Vot de asta nu le mai pun nume la porci.',replies:[{ says:'Îmi pare rău pentru dînsu’.' }] },
    { id:'4',says:'Vine aici un moș cu pîinea de acasă și șede în fum. Nu cere nică. Eu numai suflu în partea lui.',replies:[{ says:'Suflă mai tare.' }] }
  ] },
  kitchen:{ name:'Tanti de la termosuri',talk:[
    { id:'1',says:'Termos chinezesc, cu păsări. Pui ceai azi, și mîine-i tăt fierbinte. Numai că-i de ieri.',replies:[{ says:'Da’ păsările ce păsări îs?',to:'2' }],next:'3' },
    { id:'2',says:'Chinezești. Nici una nu seamănă cu alta, și nici una cu o pasăre.',replies:[{ says:'Măcar îs vesele.' }] },
    { id:'3',says:'Am lucrat la grădiniță, pînă s-a închis. Amu vînd oale, da’ tăt pe înălțime le pun. Aproape că le zic să se ia de mînuță.',replies:[{ says:'Stau cuminți.' }] }
  ] },
  boxes:{ name:'Băietu’ de la angro',talk:[
    { id:'1',says:'Angro, bratan. Mai puțin de-o cutie nu vînd.',replies:[{ says:'Da’ ce-i în cutie?',to:'2' }],next:'3' },
    { id:'2',says:'Angro.',replies:[{ says:'Clar.' }] },
    { id:'3',says:'Tăt ce-i în caiet îi pe datorie. Ei mie, eu altora. Dacă plătesc tăți într-o zi, eu nu știu ce mă fac.',replies:[{ says:'Nu te teme, nu plătesc.' }] }
  ] },
  cassettes:{ name:'Băietu’ de la casete',talk:[
    { id:'1',says:'Ce-ți pun? Numai ține minte: ce scrie pe casetă și ce-i pe casetă îs două lucruri.',replies:[{ says:'Da’ ce cîntă amu?',to:'2' },{ says:'Ceva de dansat ai?',to:'3' }],next:'4' },
    { id:'2',says:'Un vals. Eu îs cu metalu’, da’ baba de la flori zice că la metal i se ofilesc crizantemele.',replies:[{ says:'Crizantemele au dreptate.' }] },
    { id:'3',says:'Am nunta lu’ văru-meu. Se dansează două ore, și pe urmă se bat. Îi stereo.',replies:[{ says:'Mai mă gîndesc.' }] },
    { id:'4',says:'Noaptea le scriu. Pe una se aude cum se ia lumina și cum mama zice «iar». Pe ceea o cer cel mai des.',replies:[{ says:'Salutări la mama.' }] }
  ] },
  sneakers:{ name:'Tanti de la adidași',talk:[
    { id:'1',says:'Adidași cu trei dungi, cu patru, cu cinci! Cu cît îs mai multe dungi, cu atîta-i mai firmă.',replies:[{ says:'Da’ cu două?',to:'2' },{ says:'Și-s originali?',to:'3' }],next:'4' },
    { id:'2',says:'Cu două îs pentru oameni modești.',replies:[{ says:'Atunci pentru mine.' }] },
    { id:'3',says:'Foarte originali. Doi la fel nu găsești.',replies:[{ says:'Nici în pereche?' }] },
    { id:'4',says:'Băietu’ i-a vrut pe cei albi. Tătă toamna i-am zis că-s marfă. Duminică i i-am dat. Amu doarme încălțat.',replies:[{ says:'Las’ să doarmă.' }] }
  ] },
  galoshes:{ name:'Bădia de la galoși',talk:[
    { id:'1',says:'Galoși. Direct de la fabrică. Asta-i leafa mea pe trei luni.',replies:[{ says:'Da’ tăți îs de stînga.',to:'2' }],next:'4' },
    { id:'2',says:'Cei de dreapta i-au dat la smena a doua.',replies:[{ says:'Și unde-i smena a doua?',to:'3' }] },
    { id:'3',says:'La celălalt bazar. Duminică ne întîlnim și facem perechi.',replies:[{ says:'Asta-i producție.' }] },
    { id:'4',says:'Douăzeci și șase de ani am încălțat orașu’ ista. Eu cînd plouă, nu mă uit la cer. Mă uit la picioare.',replies:[{ says:'Și cum stăm?',to:'5' }] },
    { id:'5',says:'Tu? Rău. Da’ nu-i nică, plouă pînă în aprilie.',replies:[{ says:'Mă mai gîndesc pînă atunci.' }] }
  ] },
  tracksuits:{ name:'Femeia de la costume',talk:[
    { id:'1',says:'Costum sportiv! Îi bun la nuntă, la grădină și la spital. La sport n-am văzut pe nimeni.',replies:[{ says:'Eu mai alerg. După troleibuz.' }],next:'2' },
    { id:'2',says:'Eu am alergat opt sute de metri pentru republică. Care republică, amu nu mai știu. Da’ locu’ doi îi al meu.',replies:[{ says:'Și nu ți-l ia nimeni.' }] }
  ] },
  batteries:{ name:'Moșu’ de la baterii',talk:[
    { id:'1',says:'Baterii, fonare, ceasuri. Tăt ce-ți trebuie cînd se ia lumina.',replies:[{ says:'Da’ calculatoru’ la ce-i bun?',to:'2' }],next:'3' },
    { id:'2',says:'Să socoți cît plăteai, dacă era.',replies:[{ says:'Practic.' }] },
    { id:'3',says:'Treizeci și cinci de ani am fost electrician. Am dat lumină la tăt sectoru’. Amu le vînd fonare.',replies:[{ says:'Tăt lumină-i.' }] }
  ] },
  spares:{ name:'Omu’ de la piese',talk:[
    { id:'1',says:'Piese! Dacă n-am azi, vină mîine.',replies:[{ says:'Da’ mîine de unde ai?',to:'2' }],next:'3' },
    { id:'2',says:'Depinde cine-și lasă mașina la poartă.',replies:[{ says:'Bine că eu îs pe jos.' }] },
    { id:'3',says:'Asta din spate-i a mea. În august încă mergea. Amu o vînd cîte oleacă. Volanu’ l-am lăsat la urmă.',replies:[{ says:'Și acasă cu ce te duci?',to:'4' }] },
    { id:'4',says:'Cu șaptele. Da’ volanu’ îl iau cu mine.',replies:[{ says:'Să nu te pună să conduci.' }] }
  ] },
  tools:{ name:'Moșu’ de la scule',talk:[
    { id:'1',says:'Uită-te, nu te grăbi. Aici tăt lucrează, afară de becuri.',replies:[{ says:'Și cine cumpără becuri arse?',to:'2' }],next:'4' },
    { id:'2',says:'Cine are lucru. Pe cel ars îl pui la serviciu, și pe cel bun îl iei acasă.',replies:[{ says:'Și la serviciu cum vezi?',to:'3' }] },
    { id:'3',says:'Da’ ce-i de văzut acolo?',replies:[{ says:'Și asta-i un răspuns.' }] },
    { id:'4',says:'Cu rindeaua asta am făcut uși la jumate de Botanica. Dacă la tine ușa se închide, să știi că-i a mea.',replies:[{ says:'La mine scîrțîie.',to:'5' }] },
    { id:'5',says:'Atunci îi a lu’ Fedea. Fedea se grăbea.',replies:[{ says:'Se aude că se grăbea.' }] }
  ] },
  attic:{ name:'Doamna de la cărți',talk:[
    { id:'1',says:'Serviciu de cofe, din Germania, de șase persoane. Adică de cinci. Pe a șasea a scăpat-o cumnata în șaptezeci și nouă.',replies:[{ says:'Și cumnata?',to:'2' },{ says:'Da’ telefonu’ merge?',to:'3' }],next:'4' },
    { id:'2',says:'Cu dînsa nu vorbesc. Da’ farfurioara am păstrat-o, să știe.',replies:[{ says:'Strașnic lucru.' }] },
    { id:'3',says:'Nu are fir. Zice nepotu’ că așa-s amu cele mai moderne.',replies:[{ says:'Înainte de vreme.' }] },
    { id:'4',says:'Cărțile le aduc duminică de duminică, și tăt așa le duc înapoi. Greu nu-i. Mai greu ar fi să le ia cineva.',replies:[{ says:'Atunci numai le răsfoiesc.' }] }
  ] },
  seeds:{ name:'Baba de la răsărită',talk:[
    { id:'1',says:'Răsărită! Cornetu’ îi din gazetă. Întîi mănîncă, pe urmă citește. Invers îți trece pofta.',replies:[{ says:'Numai mănînc.' }],next:'2' },
    { id:'2',says:'Lena mea zicea că numai ea și hulubii mănîncă din asta. Amu am trecut la oameni.',replies:[{ says:'Lena de la magazin?',to:'3' }] },
    { id:'3',says:'O cunoști? Și cu tine vorbește?',replies:[{ says:'Mai mult mestecă.',to:'4' }] },
    { id:'4',says:'Și la mine tăt așa. Vine, șede lîngă sac și tace. Da’ vine.',replies:[{ says:'Asta-i vorbă lungă, la dînsa.' }] }
  ] },
  carpets:{ name:'Omu’ de la covoare',talk:[
    { id:'1',says:'Covor de perete! Îi și cald, îi și frumos, și nu se aude vecinu’.',replies:[{ says:'Da’ pe jos nu se pune?',to:'2' }],next:'3' },
    { id:'2',says:'Pe jos?! Cu papucii?!',replies:[{ says:'Am întrebat și eu.' }] },
    { id:'3',says:'Vin cîte doi și se sfădesc pe culoare. Ista-i semn bun. Cînd nu se mai sfădesc, mi-l aduc înapoi.',replies:[{ says:'Și îl iei?',to:'4' }] },
    { id:'4',says:'Îl iau. Da’ o lună nu-l vînd. Dacă se împacă?',replies:[{ says:'Ține-l două.' }] }
  ] },
  oilcloth:{ name:'Tanti de la cleioncă',talk:[
    { id:'1',says:'Cleioncă la metru! Măsor de la nas pînă la deget. Nasu’ îi verificat.',replies:[{ says:'Și iese un metru?',to:'2' }],next:'3' },
    { id:'2',says:'La mine iese. La bărbatu-meu ieșea optzeci, de asta stau eu aici.',replies:[{ says:'Cu nasu’ nu te pui.' }] },
    { id:'3',says:'Unii iau pentru masă, alții pentru geam, că sticlă nu-i. Eu nu întreb. La geam tai cu o palmă mai mult și zic că mi-a lunecat mîna.',replies:[{ says:'Bună mînă.' }] }
  ] }
};
