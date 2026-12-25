// The trailer as a list: what is seen, said and written, and when. `npm run trailer` (../trailer.mjs) makes the film of it.
export const FPS = 30, SIZE = [1080,1920], LENGTH = 15;
// One picture after another: a name in shots.js, the chapter it is played in, and its frames. The music has a beat every 15 frames, and each cut is on one.
export const SHOTS = [['marcel',1,75],['yard',1,45],['vasile',1,15],['valentina',1,15],['iurii',1,45],['line',2,45],['faces',2,15],['sneak',2,60],['carpet',2,15],['bench',2,30],['end',1,90]];
// Lines the game has already. `pieces` are the parts of the recording that are used, [from, to, silence before it], in seconds of it; `at` is the second of the film, `loud` how much louder than in the game.
// Whoever is `seen` in a shot moves the mouth to it, with the face of `tone` (../../mood.js).
export const VOICES = [
  { file:'elevenlabs-2026-12-22t20-02-05-iulian-engaging-natural-pvc-s.mp3',pieces:[[0,1.24,0],[2.12,4.08,0.1]],at:0,loud:1.4,seen:'marcel',who:'Marcel',tone:'happy' },
  { file:'iurii-daca-ai-venit-dupa-piine-la-patru-daca.mp3',pieces:[[3.08,4.42,0],[4.76,5.42,0.12]],at:4.1,loud:1.6,seen:'iurii',who:'Iurii',tone:'deadpan' },
  { file:'gind-cinci-dimineata-suna-cineva-ori-s-a-in.mp3',pieces:[[0.1,1.14,0]],at:6.95,loud:1.5 },
  { file:'rind-marcel-ai-da-eu-ce-nu-s-om.mp3',pieces:[[0,0.36,0],[0.57,1.9,0.08]],at:9.4,loud:1.4,seen:'sneak',who:'Marcel',tone:'outraged' },
  { file:'elevenlabs-2026-12-22t20-31-18-amalia-romanian-narrator-pvc.mp3',pieces:[[2.7,5.85,0]],at:11.1,loud:1.5,seen:'bench',who:'Tanti Liuba',tone:'warm' }
];
// What is written, from one second to another. A chapter has its name and its day from ../../chapter.js, and `hour` follows the day. `named` is when the name comes, if whoever speaks is not seen at once.
export const TITLES = [
  { from:0,to:2.5,who:'Marcel',says:'Ăi! Încoa! Da’ eu credeam că te-ai dus în Italia, ca tăți.' },
  { from:2.62,to:4,chapter:1 },
  { from:4.1,to:6.5,who:'Iurii',named:5,says:'Dacă ai venit după zahăr:\nce zahăr?' },
  { from:6.62,to:8,chapter:2,hour:'cinci dimineața' },
  { from:9.4,to:10.5,who:'Marcel',says:'Ăi! Da’ eu ce, nu-s om?' },
  { from:11.05,to:12,who:'Tanti Liuba',says:'Scameica-i rece, da’-i a noastră.' }
];
// The second the plate with the name of the game lands on, with the last chord, and the lines under it.
export const PLATE = 12, WHERE = 'gcojocaru.github.io/raion', HOW = 'Gratis, în browser, pe calculator';
