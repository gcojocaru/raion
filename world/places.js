// Who and what stands in the yard. Written by the editor: npm run dev, then press B.
export default {
  "lore": "Chișinău, a November in the nineties.\nThe light goes out some evenings, usually when there is something good on television.\nThe heating is on “only in the newspaper”.\nThe shop: bread at four, and black only. Sugar on Thursday, but nobody is supposed to know.\nTrolleybus 7 goes to the centre.\nMany have left or talk of leaving: Italy, Moscow, Canada.\nThe letter for Liuba was meant for entrance 3; Galina was looking at entrance 2.\nChapter 1 is over when all five errands are done and Marcel has had the last word.\nNobody begins with the same line twice: a line that was heard passes on to its next one, and at the end of the row a person has said it all. After the chapter everyone has one about the snow.",
  "voice": "Lh43EniPSWVSa09qnYAh",
  "flags": [
    {
      "id": "key_heard",
      "name": "Heard about Vasile’s car",
      "quest": "Cliuciu’ de 13",
      "note": "Bădia Vasile se sfădește cu mașina, la al doilea podiezd. Mașina tace."
    },
    {
      "id": "key_wanted",
      "name": "Vasile needs his 13 key",
      "quest": "Cliuciu’ de 13",
      "note": "Lu’ bădia Vasile îi trebuie cliuciu’ de 13. Îi la Sandu, la garaje, după ploșceadcă. L-a luat în septembrie, pe-o oră."
    },
    {
      "id": "key_found",
      "name": "Sandu gave back the 13 key",
      "quest": "Cliuciu’ de 13",
      "note": "Cliuciu’ îi la mine. Șters. De dus la bădia Vasile, la al doilea podiezd.",
      "gives": "Cliuciu’ de 13. Îi a lu’ bădia Vasile. Șters."
    },
    {
      "id": "key_back",
      "name": "Vasile has his key",
      "quest": "Cliuciu’ de 13",
      "note": "S-a pornit din prima. A stins-o pe loc.",
      "ends": true,
      "takes": "key_found"
    },
    {
      "id": "letter_heard",
      "name": "Heard that Galina rings at the wrong doors",
      "quest": "Scrisoarea",
      "note": "Galina, poștărița, sună la uși străine, la al doilea podiezd."
    },
    {
      "id": "letter",
      "name": "Galina has a letter for Liuba",
      "quest": "Scrisoarea",
      "note": "Galina are o scrisoare de la Moscova pentru tanti Liuba. Liuba șede pe scameică, la podiezdu’ trei."
    },
    {
      "id": "letter_told",
      "name": "Liuba knows about the letter",
      "quest": "Scrisoarea",
      "note": "Tanti Liuba știe de scrisoare. Vrea să șadă oleacă cu dînsa. De trecut iar pe la scameică."
    },
    {
      "id": "clothes",
      "name": "Liuba gave her son’s clothes",
      "quest": "Scrisoarea",
      "note": "Vine băietu’ de Anul Nou. Cu apelsine. Pînă atunci îi port eu geaca. De schimbat acasă, la dulap.",
      "ends": true,
      "gives": "Haine de la tanti Liuba. Geaca lu’ băietu’ și puloveru’ împletit. De schimbat acasă, la dulap."
    },
    {
      "id": "clothes_home",
      "name": "The clothes hang in the wardrobe (sets itself)",
      "takes": "clothes"
    },
    {
      "id": "clothes_on",
      "name": "Wears something from Liuba (sets and clears itself)"
    },
    {
      "id": "andrei_heard",
      "name": "Heard about the boy at the stop",
      "quest": "O oră la ostanofcă",
      "note": "Un băiet stă la ostanofcă de la amiază și se uită urît la ceas."
    },
    {
      "id": "andrei",
      "name": "Andrei is waiting for Ira",
      "quest": "O oră la ostanofcă",
      "note": "Andrei o așteaptă pe Ira. Podrugile ei îs la magazin. El îi foarte spocoinîi."
    },
    {
      "id": "ira_told",
      "name": "Ira went to the stop",
      "quest": "O oră la ostanofcă",
      "note": "El la ostanofcă, ea la magazin. O oră. Amu merg la kino.",
      "ends": true
    },
    {
      "id": "pillowcase_lost",
      "name": "Valentina is missing a pillowcase",
      "quest": "Navolocica",
      "note": "Lu’ tanti Valentina îi lipsește o navolocică cu floricele albastre. Își numără rufele lîngă sfoară. Vîntu’ nu ia și cîrligele."
    },
    {
      "id": "pillowcase",
      "name": "Sandu has the pillowcase",
      "quest": "Navolocica",
      "note": "Sandu șterge motoru’ cu o navolocică cu floricele. Tanti Valentina își numără rufele. De zis ori de tăcut?"
    },
    {
      "id": "pillowcase_told",
      "name": "Valentina knows who has it",
      "quest": "Navolocica",
      "note": "I-am zis. Sandu a mîncat zeamă în picioare.",
      "ends": true
    },
    {
      "id": "pillowcase_quiet",
      "name": "Kept quiet about the pillowcase",
      "quest": "Navolocica",
      "note": "N-am văzut nică. Nici Sandu n-a văzut nică.",
      "ends": true
    },
    {
      "id": "physics_heard",
      "name": "Heard that Pavel Ivanovici counts his pupils",
      "quest": "Corpu’ care stă",
      "note": "Pavel Ivanovici stă la mesteceni și își numără elevii. Nu-i iese."
    },
    {
      "id": "stand_up",
      "name": "Pavel wants Sandu to stand up",
      "quest": "Corpu’ care stă",
      "note": "Pavel Ivanovici zice că Sandu are cap. Numai să se scoale o dată în picioare. De zis lu’ Sandu, la garaje."
    },
    {
      "id": "physics",
      "name": "Sandu answered with physics",
      "quest": "Corpu’ care stă",
      "note": "Sandu nu se scoală. Zice că-i fizică: corpu’ care stă, tăt stă. De dus vorba înapoi la Pavel Ivanovici, la mesteceni."
    },
    {
      "id": "radio",
      "name": "Pavel gave his radio",
      "quest": "Corpu’ care stă",
      "note": "Unu’ din treizeci și unu a ținut minte. Pentru asta mi-a dat radiou’. De pus acasă, în zal, pe masă.",
      "gives": "Radio pe baterii. L-a reparat Pavel Ivanovici cu clasa a șaptea B. Locu’ lui îi acasă, în zal, pe masă."
    },
    {
      "id": "radio_home",
      "name": "The radio stands at home (sets itself)",
      "quest": "Corpu’ care stă",
      "note": "Radiou’ îi pe masă. Merge și fără curent.",
      "ends": true,
      "takes": "radio"
    },
    {
      "id": "yard_known",
      "name": "Every errand is finished (sets itself)",
      "note": "Tăte-s gata. Marcel vrea să zică ceva. Marcel tătdeauna vrea să zică ceva."
    },
    {
      "id": "chapter_one",
      "name": "Chapter 1 is over"
    },
    {
      "id": "chapter_two",
      "name": "Chapter 2 is over",
      "chapter": 2
    },
    {
      "id": "sugar_wanted",
      "name": "Liuba wants sugar",
      "quest": "Zahăru’, care nu-i",
      "note": "Tanti Liuba vrea să facă babă neagră. Zahăr nu-i. Rîndu’ stă sub becu’ din capu’ blocului, la dreapta, ca să nu se vadă că-i rînd.",
      "gives": "Batista lu’ tanti Liuba. Cu bani și cu nod.",
      "chapter": 2
    },
    {
      "id": "in_line",
      "name": "Has a place in the queue, after Andrei",
      "quest": "Zahăru’, care nu-i",
      "note": "Îs după Andrei. Înaintea lui tușește cineva. La opt deschid.",
      "chapter": 2
    },
    {
      "id": "ira_ahead",
      "name": "Let Ira go in front",
      "chapter": 2
    },
    {
      "id": "ira_behind",
      "name": "Ira stands behind",
      "chapter": 2
    },
    {
      "id": "eight",
      "name": "It is eight, and the door is about to open (sets itself)",
      "chapter": 2
    },
    {
      "id": "tin",
      "name": "First in the race after the bag: the last tin (sets itself)",
      "chapter": 2
    },
    {
      "id": "tin_lost",
      "name": "Vitalik has the last tin (sets itself)",
      "chapter": 2
    },
    {
      "id": "seeds",
      "name": "Took sunflower seeds from Lena",
      "gives": "Coji de răsărită. Lena a zis în buzunar, îs în buzunar."
    }
  ],
  "people": [
    {
      "id": "1",
      "name": "Marcel",
      "x": 4,
      "z": 0.2,
      "turn": 2.61,
      "look": {
        "hairStyle": "side part",
        "hair": "#dcb46e",
        "beard": "shadow",
        "skin": "#e8bf9f",
        "iris": "blue",
        "build": "broad",
        "height": 177,
        "face": {
          "length": -14,
          "cheeks": 30,
          "jaw": 10,
          "chin": -4,
          "size": 6,
          "tilt": 12,
          "brow": 18,
          "noseWidth": 10,
          "noseDepth": -6,
          "mouth": 26,
          "lips": 8
        },
        "jacket": "tracksuit",
        "jacketColour": "#2d5a3c",
        "top": "tee",
        "shirt": "#b9b19c",
        "bottom": "jeans",
        "trousers": "#37424f",
        "footwear": "sneakers",
        "shoes": "#cfc9ba",
        "hat": "beanie",
        "hatColour": "#6e1f2c"
      },
      "talk": [
        {
          "id": "1",
          "says": "Ăi! Încoa! Da’ eu credeam că te-ai dus în Italia, ca tăți.",
          "replies": [
            {
              "says": "Nu, îs tot aici.",
              "to": "2",
              "tone": "amused",
              "sound": "player-nu-is-tot-aici.mp3"
            },
            {
              "says": "Cine-i pin ogradă azi?",
              "to": "3",
              "sound": "player-cine-i-pin-ograda-azi.mp3"
            },
            {
              "says": "Mai tîrziu, Marcel.",
              "tone": "casual",
              "sound": "player-mai-tirziu-marcel.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-02-05-iulian-engaging-natural-pvc-s.mp3",
          "tone": "calling out, cheerful",
          "next": "13"
        },
        {
          "id": "2",
          "says": "Harașo. Trebuie să rămînă și aici cineva, să se plîngă.",
          "replies": [
            {
              "says": "Cine-i pin ogradă azi?",
              "to": "3",
              "sound": "player-cine-i-pin-ograda-azi-2.mp3"
            },
            {
              "says": "Mă strădui.",
              "tone": "chuckles",
              "sound": "player-ma-stradui.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-03-52-iulian-engaging-natural-pvc-s.mp3",
          "tone": "dry, amused"
        },
        {
          "id": "3",
          "says": "Da ca de obicei. Bădia Vasile îi la al doilea podiezd, se sfădește cu mașina. Fetele-s la magazin, au sobranie. Și mai îi un biet băiet la ostanofcă, stă acolo de la amiază.",
          "replies": [
            {
              "says": "Da’ ce are mașina?",
              "to": "4",
              "set": "key_heard",
              "tone": "curious",
              "sound": "player-da-ce-are-masina.mp3"
            },
            {
              "says": "Care băiet?",
              "to": "5",
              "set": "andrei_heard",
              "tone": "curious",
              "sound": "player-care-baiet.mp3"
            },
            {
              "says": "Spasibo, Marcel.",
              "tone": "cheerful",
              "sound": "player-spasibo-marcel.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-04-36-iulian-engaging-natural-pvc-s.mp3",
          "tone": "gossiping"
        },
        {
          "id": "4",
          "says": "Trebuie de desfăcut un bolt. Lu’ bădia Vasile îi trebuie cliuciu’, da’ cliuciu’ îi la Sandu. Sandu-i la garaje, după ploșceadcă.",
          "replies": [
            {
              "says": "Da’ la ostanofcă cine-i?",
              "to": "5",
              "set": "andrei_heard",
              "tone": "curious",
              "sound": "player-da-la-ostanofca-cine-i.mp3"
            },
            {
              "says": "Mă duc să văd.",
              "sound": "player-ma-duc-sa-vad.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-05-15-iulian-engaging-natural-pvc-s.mp3",
          "tone": "matter-of-fact"
        },
        {
          "id": "5",
          "says": "Andrei. Se uită la ceas de parcă ceasu’ îi dator cu bani.",
          "replies": [
            {
              "says": "Da’ mașina ce are?",
              "to": "4",
              "set": "key_heard",
              "tone": "curious",
              "sound": "player-da-masina-ce-are.mp3"
            },
            {
              "says": "Mă duc să văd.",
              "sound": "player-ma-duc-sa-vad-2.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-05-46-iulian-engaging-natural-pvc-s.mp3",
          "tone": "chuckles"
        },
        {
          "id": "6",
          "says": "S-a pornit! Tăt raionu’ a auzit. Amu, dacă tot îmbli: Galina sună la uși străine, și Valentina își numără rufele a treia oară.",
          "if": "key_back",
          "replies": [
            {
              "says": "Da’ Galina ce caută?",
              "to": "7",
              "if": "!letter_told",
              "set": "letter_heard",
              "tone": "curious",
              "sound": "player-da-galina-ce-cauta.mp3"
            },
            {
              "says": "Da’ Valentina ce-a pierdut?",
              "to": "8",
              "if": "!pillowcase_told",
              "set": "pillowcase_lost",
              "tone": "curious",
              "sound": "player-da-valentina-ce-a-pierdut.mp3"
            },
            {
              "says": "Da’ la ostanofcă cine-i?",
              "to": "5",
              "if": "!ira_told",
              "set": "andrei_heard",
              "sound": "player-da-la-ostanofca-cine-i-2.mp3"
            },
            {
              "says": "Da’ Pavel Ivanovici ce face la mesteceni?",
              "to": "12",
              "if": "!stand_up",
              "set": "physics_heard",
              "sound": "player-da-pavel-ivanovici-ce-face-la-mesteceni.mp3",
              "tone": "curious"
            },
            {
              "says": "Mai tîrziu, Marcel.",
              "tone": "casual",
              "sound": "player-mai-tirziu-marcel-2.mp3"
            }
          ],
          "tone": "excited, gossiping",
          "sound": "marcel-s-a-pornit-tat-raionu-a-auzit-amu-da.mp3",
          "next": "14"
        },
        {
          "id": "7",
          "says": "Pe cineva cu o scrisoare de la Moscova. În podiezdu’ doi nu-i. Du-te, pînă nu-i îngheață degetu’ pe sonerie.",
          "replies": [
            {
              "says": "Da’ Valentina ce-a pierdut?",
              "to": "8",
              "if": "!pillowcase_told",
              "set": "pillowcase_lost",
              "tone": "curious",
              "sound": "player-da-valentina-ce-a-pierdut-2.mp3"
            },
            {
              "says": "Mă duc să văd.",
              "sound": "player-ma-duc-sa-vad-3.mp3"
            }
          ],
          "tone": "amused",
          "sound": "marcel-pe-cineva-cu-o-scrisoare-de-la-moscova.mp3"
        },
        {
          "id": "8",
          "says": "O navolocică, de la nuntă. Numa’ nu-i zi că ți-am zis eu, că pe urmă numără și oamenii.",
          "replies": [
            {
              "says": "Da’ Galina ce caută?",
              "to": "7",
              "if": "!letter_told",
              "set": "letter_heard",
              "tone": "curious",
              "sound": "player-da-galina-ce-cauta-2.mp3"
            },
            {
              "says": "Mă duc să văd.",
              "sound": "player-ma-duc-sa-vad-4.mp3"
            }
          ],
          "tone": "whispering, conspiratorial",
          "sound": "marcel-o-navolocica-de-la-nunta-numa-nu-i-zi.mp3"
        },
        {
          "id": "9",
          "says": "Cliuci, scrisoare, dragoste, navolocică. La primărie pentru atîta dau medalie. Ori pensie, da’ nu pe amîndouă.",
          "if": "yard_known",
          "replies": [
            {
              "says": "Și amu?",
              "to": "10",
              "tone": "curious",
              "sound": "player-si-amu.mp3"
            },
            {
              "says": "Mai bine pensie.",
              "to": "10",
              "tone": "chuckles",
              "sound": "player-mai-bine-pensie.mp3"
            }
          ],
          "tone": "laughs, proud",
          "sound": "marcel-cliuci-scrisoare-dragoste-navolocica.mp3",
          "next": "10"
        },
        {
          "id": "10",
          "says": "Amu ești de-ai noștri. Adică o să te caute tăți.",
          "replies": [
            {
              "says": "Mersi, parcă.",
              "set": "chapter_one",
              "tone": "dry",
              "sound": "player-mersi-parca.mp3"
            }
          ],
          "tone": "warmly",
          "sound": "marcel-amu-esti-de-ai-nostri-adica-o-sa-te-cau.mp3"
        },
        {
          "id": "11",
          "says": "Nică nou. Așa arată cînd îi bine.",
          "if": "chapter_one",
          "replies": [
            {
              "says": "Hai, noroc, Marcel.",
              "tone": "cheerful",
              "sound": "player-hai-noroc-marcel.mp3"
            }
          ],
          "tone": "content",
          "sound": "marcel-nica-nou-asa-arata-cind-ii-bine.mp3",
          "next": "15"
        },
        {
          "id": "12",
          "says": "Își numără elevii. Copaci îs opt, elevi treizeci și unu. Al treilea an nu-i iese.",
          "replies": [
            {
              "says": "Mă duc să văd.",
              "sound": "player-ma-duc-sa-vad-3.mp3"
            }
          ],
          "sound": "marcel-isi-numara-elevii-copaci-is-opt-elevi.mp3",
          "tone": "gossiping, amused"
        },
        {
          "id": "13",
          "says": "Iar tu. Te-ai rătăcit, ori ți-i dor de mine?",
          "replies": [
            {
              "says": "Cine-i pin ogradă azi?",
              "to": "3",
              "sound": "player-cine-i-pin-ograda-azi.mp3"
            },
            {
              "says": "Mi-i dor, Marcel.",
              "tone": "dry",
              "sound": "player-mi-i-dor-marcel.mp3"
            }
          ],
          "tone": "teasing, amused",
          "sound": "marcel-iar-tu-te-ai-ratacit-ori-ti-i-dor-de-m.mp3"
        },
        {
          "id": "14",
          "says": "Nu, ce stai? Ograda singură nu se descurcă. Eu am încercat, am obosit.",
          "replies": [
            {
              "says": "Da’ Galina ce caută?",
              "to": "7",
              "set": "letter_heard",
              "if": "!letter_told",
              "tone": "curious",
              "sound": "player-da-galina-ce-cauta.mp3"
            },
            {
              "says": "Da’ Valentina ce-a pierdut?",
              "to": "8",
              "set": "pillowcase_lost",
              "if": "!pillowcase_told",
              "tone": "curious",
              "sound": "player-da-valentina-ce-a-pierdut.mp3"
            },
            {
              "says": "Da’ la ostanofcă cine-i?",
              "to": "5",
              "set": "andrei_heard",
              "if": "!ira_told",
              "tone": "curious",
              "sound": "player-da-la-ostanofca-cine-i.mp3"
            },
            {
              "says": "Da’ Pavel Ivanovici ce face la mesteceni?",
              "to": "12",
              "set": "physics_heard",
              "if": "!stand_up",
              "tone": "curious",
              "sound": "player-da-pavel-ivanovici-ce-face-la-mesteceni.mp3"
            },
            {
              "says": "Mă duc să văd.",
              "sound": "player-ma-duc-sa-vad.mp3"
            }
          ],
          "tone": "gossiping, impatient",
          "sound": "marcel-nu-ce-stai-ograda-singura-nu-se-descur.mp3"
        },
        {
          "id": "15",
          "says": "Că ninge, eu am zis primu’. Liuba a zis cu genunchii, eu am zis cu gura.",
          "replies": [
            {
              "says": "Se pune și cu gura, Marcel.",
              "tone": "dry, amused",
              "sound": "player-se-pune-si-cu-gura-marcel.mp3"
            }
          ],
          "tone": "smug, gossiping",
          "next": "16",
          "sound": "marcel-ca-ninge-eu-am-zis-primu-liuba-a-zis.mp3"
        },
        {
          "id": "16",
          "says": "Cineva a șters zăpada de pe scameica lu’ Liuba, și eu n-am văzut cine. Eu! N-am văzut!",
          "replies": [
            {
              "says": "N-am văzut nică.",
              "tone": "teasing",
              "sound": "player-n-am-vazut-nica.mp3"
            }
          ],
          "tone": "whispering, conspiratorial",
          "sound": "marcel-cineva-a-sters-zapada-de-pe-scameica-lu.mp3"
        }
      ],
      "act": "wave",
      "notes": "Knows where everybody is, and sends the player to the first errands. Has stayed while others went to Italy.",
      "voice": "uDtgx2yETLvuBvy8O70B"
    },
    {
      "id": "2",
      "name": "Bădia Vasile",
      "x": -18.4,
      "z": -17.75,
      "turn": -3.04,
      "look": {
        "hairStyle": "short",
        "hair": "#b9b3ab",
        "beard": "moustache",
        "skin": "#c98d64",
        "build": "broad",
        "height": 174,
        "face": {
          "length": -12,
          "cheeks": 38,
          "jaw": 52,
          "chin": 18,
          "spacing": 8,
          "size": -46,
          "tilt": -34,
          "brow": -48,
          "noseWidth": 58,
          "noseDepth": 40,
          "mouth": 18,
          "lips": -40
        },
        "shape": {
          "waist": 12
        },
        "complexion": {
          "texture": 80,
          "lines": 90
        },
        "jacket": "quilted",
        "top": "sailor",
        "shirt": "#26364a",
        "bottom": "trousers",
        "trousers": "#3b4350",
        "footwear": "boots",
        "shoes": "#1c1815",
        "jacketColour": "#4c5238"
      },
      "talk": [
        {
          "id": "1",
          "says": "Unșpe ani s-a pornit în fiecare dimineață. La minus douăzeci s-a pornit! Da’ azi, na, nică.",
          "replies": [
            {
              "says": "Da’ ce are?",
              "to": "2",
              "tone": "concerned",
              "sound": "player-da-ce-are.mp3"
            },
            {
              "says": "Poate a obosit, săraca.",
              "to": "3",
              "tone": "teasing",
              "sound": "player-poate-a-obosit-saraca.mp3"
            },
            {
              "says": "Succes, bădie.",
              "tone": "cheerful",
              "sound": "player-succes-badie.mp3"
            }
          ],
          "tone": "grumbling, indignant",
          "sound": "badia-vasile-unspe-ani-s-a-pornit-in-fiecare-dimineat.mp3"
        },
        {
          "id": "2",
          "says": "Starteru’. Un bolt. Zece minute de lucru, dacă nu-mi lua Sandu cliuciu’ de 13 în septembrie. Cică „pe-o oră”.",
          "replies": [
            {
              "says": "Las’ că i-l cer eu.",
              "to": "4",
              "set": "key_wanted",
              "tone": "reassuring",
              "sound": "player-las-ca-i-l-cer-eu.mp3"
            },
            {
              "says": "Da’ cu altu’ nu merge?",
              "to": "5",
              "tone": "curious",
              "sound": "player-da-cu-altu-nu-merge.mp3"
            }
          ],
          "tone": "annoyed",
          "sound": "badia-vasile-starteru-un-bolt-zece-minute-de-lucru.mp3"
        },
        {
          "id": "3",
          "says": "Eu am obosit. Ea-i mașină.",
          "replies": [
            {
              "says": "Și totuși, ce are?",
              "to": "2",
              "tone": "insistent",
              "sound": "player-si-totusi-ce-are.mp3"
            },
            {
              "says": "Și asta-i drept.",
              "tone": "thoughtful",
              "sound": "player-si-asta-i-drept.mp3"
            }
          ],
          "tone": "sighs, tired",
          "sound": "badia-vasile-eu-am-obosit-ea-i-masina.mp3"
        },
        {
          "id": "4",
          "says": "La garaje îi, șede pe vine, de parcă-i dă statu’ leafă pentru asta. Zi-i că nu-s supărat. Zi-i că am fost supărat în octombrie.",
          "replies": [
            {
              "says": "Acuș vin.",
              "tone": "confident",
              "sound": "player-acus-vin.mp3"
            }
          ],
          "tone": "grumbling",
          "sound": "badia-vasile-la-garaje-ii-sede-pe-vine-de-parca-i-d.mp3"
        },
        {
          "id": "5",
          "says": "Cu cel de 12 strici boltu’, cu cel de 14 îți strici mîna. În viață tăt îi de 13.",
          "replies": [
            {
              "says": "Îl iau eu de la Sandu.",
              "to": "4",
              "set": "key_wanted",
              "sound": "player-il-iau-eu-de-la-sandu.mp3"
            },
            {
              "says": "O să țin minte.",
              "tone": "amused",
              "sound": "player-o-sa-tin-minte.mp3"
            }
          ],
          "tone": "wise, matter-of-fact",
          "sound": "badia-vasile-cu-cel-de-12-strici-boltu-cu-cel-de-14.mp3"
        },
        {
          "id": "6",
          "says": "Nu, ce? Ți l-a dat?",
          "if": "key_wanted",
          "replies": [
            {
              "says": "Iaca-l.",
              "to": "7",
              "if": "key_found",
              "set": "key_back",
              "tone": "proud",
              "sound": "player-iaca-l.mp3"
            },
            {
              "says": "Unde ziceai că-i Sandu?",
              "to": "4",
              "sound": "player-unde-ziceai-ca-i-sandu.mp3"
            },
            {
              "says": "Încă nu.",
              "tone": "apologetic",
              "sound": "player-inca-nu.mp3"
            }
          ],
          "tone": "impatient, hopeful",
          "sound": "badia-vasile-nu-ce-ti-l-a-dat.mp3"
        },
        {
          "id": "7",
          "says": "Ia te uită. L-a și șters. Amu chiar că mă tem pentru dînsu’.",
          "replies": [
            {
              "says": "Și amu se pornește?",
              "to": "8",
              "tone": "hopeful",
              "sound": "player-si-amu-se-porneste.mp3"
            },
            {
              "says": "N-ai pentru ce.",
              "tone": "warmly",
              "sound": "player-n-ai-pentru-ce.mp3"
            }
          ],
          "tone": "surprised, chuckles",
          "sound": "badia-vasile-ia-te-uita-l-a-si-sters-amu-chiar-ca-m.mp3"
        },
        {
          "id": "8",
          "says": "Se pornește, ce să facă. Și pe urmă o sting, că benzina-i pentru duminică.",
          "replies": [
            {
              "says": "Atunci pe duminică.",
              "tone": "amused",
              "sound": "player-atunci-pe-duminica.mp3"
            }
          ],
          "tone": "calm, matter-of-fact",
          "sound": "badia-vasile-se-porneste-ce-sa-faca-si-pe-urma-o-st.mp3"
        },
        {
          "id": "9",
          "says": "Din prima s-a pornit! Să fi auzit cum toarce. Am stins-o pe loc. Benzina-i pentru duminică.",
          "if": "key_back",
          "replies": [
            {
              "says": "Da’ unde te duci mata duminică?",
              "to": "10",
              "tone": "curious",
              "sound": "player-da-unde-te-duci-mata-duminica.mp3"
            },
            {
              "says": "Maladeț, bădie.",
              "tone": "cheerful",
              "sound": "player-maladet-badie.mp3"
            }
          ],
          "tone": "delighted, proud",
          "sound": "badia-vasile-din-prima-s-a-pornit-sa-fi-auzit-cum-to.mp3",
          "next": "11"
        },
        {
          "id": "10",
          "says": "La frate-meu, la Orhei. El are vin, eu am mașină. Vot asta-i familie.",
          "replies": [
            {
              "says": "Salutări din partea mea.",
              "tone": "warmly",
              "sound": "player-salutari-din-partea-mea.mp3"
            }
          ],
          "tone": "content, chuckles",
          "sound": "badia-vasile-la-frate-meu-la-orhei-el-are-vin-eu-a.mp3"
        },
        {
          "id": "11",
          "says": "Motoru’ tace, da’ amu tace altfel. Tace mulțumit.",
          "replies": [
            {
              "says": "Se aude diferența.",
              "tone": "dry",
              "sound": "player-se-aude-diferenta.mp3"
            }
          ],
          "tone": "content, chuckles",
          "next": "12",
          "sound": "badia-vasile-motoru-tace-da-amu-tace-altfel-tace.mp3"
        },
        {
          "id": "12",
          "says": "Cliuciu’ îi la gît, pe șnur. Dacă mai vine Sandu după dînsu’, să mă ia cu tăt cu cliuci.",
          "replies": [
            {
              "says": "Strașnic sistem, bădie.",
              "tone": "amused",
              "sound": "player-strasnic-sistem-badie.mp3"
            }
          ],
          "tone": "proud, sly",
          "sound": "badia-vasile-cliuciu-ii-la-git-pe-snur-daca-mai-vi.mp3"
        },
        {
          "id": "13",
          "says": "Zăpadă pe mașină. N-o șterg, că așa nu se vede rugina.",
          "replies": [
            {
              "says": "Îi ca nouă, bădie.",
              "tone": "warmly, amused",
              "sound": "player-ii-ca-noua-badie.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "content, sly",
          "next": "9",
          "sound": "badia-vasile-zapada-pe-masina-n-o-sterg-ca-asa-nu-s.mp3"
        }
      ],
      "act": "hips",
      "notes": "His car has started every morning for eleven years, until today. Lent Sandu his 13 key in September and was angry in October. Drives on Sundays only, to his brother in Orhei, who has wine.",
      "voice": "OlBp4oyr3FBAGEAtJOnU"
    },
    {
      "id": "3",
      "name": "Tanti Liuba",
      "x": 4.83,
      "z": -21.45,
      "turn": -1.57,
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "complexion": {
          "texture": 75,
          "lines": 90
        },
        "hairStyle": "bun",
        "hair": "#b9b3ab",
        "skin": "#e3b08c",
        "iris": "grey",
        "build": "broad",
        "height": 156,
        "face": {
          "length": -18,
          "cheeks": 34,
          "jaw": 24,
          "chin": -6,
          "size": -16,
          "tilt": -26,
          "brow": -12,
          "noseWidth": 26,
          "noseDepth": 18,
          "mouth": 4,
          "lips": -30
        },
        "jacket": "sheepskin vest",
        "top": "sweater",
        "shirt": "#6e2f3a",
        "bottom": "skirt",
        "trousers": "#2b2a33",
        "footwear": "boots",
        "shoes": "#141111",
        "hat": "headscarf",
        "hatColour": "#8a3a2e",
        "jacketColour": "#4a3020"
      },
      "talk": [
        {
          "id": "1",
          "says": "Șezi, puiu’ mamei, șezi. Scameica-i rece, da’-i a noastră.",
          "replies": [
            {
              "says": "Ce mai faci, tanti Liuba?",
              "to": "2",
              "tone": "warmly",
              "sound": "player-ce-mai-faci-tanti-liuba.mp3"
            },
            {
              "says": "Galina are o scrisoare pentru mata. De la Moscova.",
              "to": "4",
              "if": "letter",
              "set": "letter_told",
              "tone": "gently",
              "sound": "player-galina-are-o-scrisoare-pentru-mata-de-l.mp3"
            },
            {
              "says": "Trebuie să fug.",
              "tone": "apologetic",
              "sound": "player-trebuie-sa-fug.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-31-18-amalia-romanian-narrator-pvc.mp3",
          "tone": "warmly, tender",
          "next": "13"
        },
        {
          "id": "2",
          "says": "Genunchii zic că pînă duminică ninge. Nu m-au mințit niciodată. Pe dînșii să-i întrebe la radio.",
          "replies": [
            {
              "says": "Da’ băietu’ matale ce mai face?",
              "to": "3",
              "tone": "gently",
              "sound": "player-da-baietu-matale-ce-mai-face.mp3"
            },
            {
              "says": "Să nu răcești.",
              "tone": "caring",
              "sound": "player-sa-nu-racesti.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-31-54-amalia-romanian-narrator-pvc.mp3",
          "tone": "chuckles, warm"
        },
        {
          "id": "3",
          "says": "La Moscova-i, face case la alții. Scrie și el cînd poate. Din august n-a mai putut.",
          "replies": [
            {
              "says": "Galina are o scrisoare pentru mata. De la Moscova.",
              "to": "4",
              "if": "letter",
              "set": "letter_told",
              "tone": "gently",
              "sound": "player-galina-are-o-scrisoare-pentru-mata-de-l-2.mp3"
            },
            {
              "says": "O să scrie.",
              "to": "5",
              "tone": "reassuring",
              "sound": "player-o-sa-scrie.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-32-48-amalia-romanian-narrator-pvc.mp3",
          "tone": "wistful, hiding worry"
        },
        {
          "id": "4",
          "says": "De la Moscova? … Nu, nu mă ridica. Lasă-mă oleacă să șed așa. Cît n-am deschis-o, îs numai vești bune.",
          "replies": [
            {
              "says": "Nu te grăbi.",
              "tone": "softly",
              "sound": "player-nu-te-grabi.mp3"
            }
          ],
          "tone": "startled, then trembling softly",
          "sound": "tanti-liuba-de-la-moscova-nu-nu-ma-ridica-lasa.mp3"
        },
        {
          "id": "5",
          "says": "Sigur că scrie. De-asta șed aici, nu sus. De aici vezi tu poșta înainte să te vadă ea pe tine.",
          "replies": [
            {
              "says": "Să nu răcești, tanti Liuba.",
              "tone": "caring",
              "sound": "player-sa-nu-racesti-tanti-liuba.mp3"
            }
          ],
          "tone": "softly, brave",
          "sound": "tanti-liuba-sigur-ca-scrie-de-asta-sed-aici-nu-sus.mp3"
        },
        {
          "id": "6",
          "says": "Vine de Anul Nou! Cu poiezdu’, două zile. Întreabă ce să aducă. Zic: pe tine să te aduci. Și apelsine.",
          "if": "letter_told",
          "replies": [
            {
              "says": "Vai, ce bine!",
              "to": "7",
              "tone": "delighted",
              "sound": "player-vai-ce-bine.mp3"
            },
            {
              "says": "Să-mi lași și mie un apelsin.",
              "to": "8",
              "tone": "playful",
              "sound": "player-sa-mi-lasi-si-mie-un-apelsin.mp3"
            }
          ],
          "tone": "overjoyed, close to tears",
          "sound": "tanti-liuba-vine-de-anul-nou-cu-poiezdu-doua-zile.mp3",
          "next": "9"
        },
        {
          "id": "7",
          "says": "Îmi trebuie făină. Și ouă. Și cineva să coboare masa de pe cerdac. Tu ai mîini bune.",
          "replies": [
            {
              "says": "O cobor eu.",
              "sound": "player-o-cobor-eu.mp3",
              "to": "9"
            },
            {
              "says": "De mîini mai vorbim.",
              "tone": "laughs",
              "sound": "player-de-miini-mai-vorbim.mp3",
              "to": "9"
            }
          ],
          "tone": "excited, bustling",
          "sound": "tanti-liuba-imi-trebuie-faina-si-oua-si-cineva-sa.mp3"
        },
        {
          "id": "8",
          "says": "Tu mi-ai adus vestea, ție-ți dau două.",
          "replies": [
            {
              "says": "Dogovorilisi.",
              "tone": "cheerful",
              "sound": "player-dogovorilisi.mp3",
              "to": "9"
            }
          ],
          "tone": "warmly, playful",
          "sound": "tanti-liuba-tu-mi-ai-adus-vestea-tie-ti-dau-doua.mp3"
        },
        {
          "id": "9",
          "says": "Stai. Da’ tu cu asta îmbli? În noiembrie?",
          "tone": "suddenly stern, motherly",
          "replies": [
            {
              "says": "Nu mi-i frig.",
              "to": "10",
              "tone": "stubborn",
              "sound": "player-nu-mi-i-frig.mp3"
            },
            {
              "says": "Mi-i frig din octombrie.",
              "to": "10",
              "tone": "dry, admitting it",
              "sound": "player-mi-i-frig-din-octombrie.mp3"
            }
          ],
          "sound": "tanti-liuba-stai-da-tu-cu-asta-imbli-in-noiembrie.mp3"
        },
        {
          "id": "10",
          "says": "Am sus geaca lu’ băietu’ și puloveru’ care i l-am împletit. Scrie că s-a îngrășat. Ia-le, că haina care nu se poartă șede și așteaptă și ea.",
          "tone": "warmly, a little sad",
          "replies": [
            {
              "says": "Mersi, tanti Liuba.",
              "set": "clothes",
              "tone": "touched, quietly",
              "sound": "player-mersi-tanti-liuba.mp3"
            }
          ],
          "sound": "tanti-liuba-am-sus-geaca-lu-baietu-si-puloveru-ca.mp3"
        },
        {
          "id": "11",
          "says": "Du-te și te schimbă. Da’ pe urmă să te văd și eu.",
          "tone": "warmly, shooing him off",
          "if": "clothes",
          "replies": [
            {
              "says": "Mă duc amu.",
              "tone": "smiling",
              "sound": "player-ma-duc-amu.mp3"
            }
          ],
          "sound": "tanti-liuba-du-te-si-te-schimba-da-pe-urma-sa-te-v.mp3",
          "next": "14"
        },
        {
          "id": "15",
          "says": "Geaca-i bună. Da’ fular ai? Nu-mi zice. Văd eu că n-ai.",
          "replies": [
            {
              "says": "Am guler, tanti Liuba.",
              "tone": "sheepish",
              "sound": "player-am-guler-tanti-liuba.mp3"
            }
          ],
          "if": "clothes_on",
          "tone": "motherly, warm",
          "sound": "tanti-liuba-geaca-i-buna-da-fular-ai-nu-mi-zice.mp3"
        },
        {
          "id": "12",
          "says": "Din spate, parcă-i el. Nu te întoarce încă oleacă.",
          "tone": "very softly, close to tears",
          "if": "clothes_on",
          "replies": [
            {
              "says": "Stau cît trebuie.",
              "tone": "gently, quietly",
              "sound": "player-stau-cit-trebuie.mp3"
            }
          ],
          "sound": "tanti-liuba-din-spate-parca-i-el-nu-te-intoarce-in.mp3",
          "next": "15"
        },
        {
          "id": "13",
          "says": "Iar ai venit. Șezi, că ți-am ținut locu’ cald.",
          "replies": [
            {
              "says": "Galina are o scrisoare pentru mata. De la Moscova.",
              "to": "4",
              "set": "letter_told",
              "if": "letter",
              "tone": "gently",
              "sound": "player-galina-are-o-scrisoare-pentru-mata-de-l.mp3"
            },
            {
              "says": "Să nu răcești, tanti Liuba.",
              "tone": "caring",
              "sound": "player-sa-nu-racesti-tanti-liuba.mp3"
            }
          ],
          "tone": "warmly, tender",
          "sound": "tanti-liuba-iar-ai-venit-sezi-ca-ti-am-tinut-locu.mp3"
        },
        {
          "id": "14",
          "says": "Tăt în maicuța asta? Eu îs bătrînă, da’ nu-s oarbă.",
          "replies": [
            {
              "says": "Mă duc amu.",
              "tone": "smiling",
              "sound": "player-ma-duc-amu.mp3"
            }
          ],
          "tone": "stern, motherly",
          "sound": "tanti-liuba-tat-in-maicuta-asta-eu-is-batrina-da.mp3"
        },
        {
          "id": "16",
          "says": "Vezi? Ninge. La radio au zis că nu. Da’ radiou’ n-are genunchi.",
          "replies": [
            {
              "says": "Eu pe genunchii matale mă uit, nu la radio.",
              "tone": "warmly, amused",
              "sound": "player-eu-pe-genunchii-matale-ma-uit-nu-la-rad.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "proud, warm",
          "next": "17",
          "sound": "tanti-liuba-vezi-ninge-la-radio-au-zis-ca-nu-da.mp3"
        },
        {
          "id": "17",
          "says": "Amu număr zilele pînă la poiezd. Făină am găsit. Masa-i tăt pe cerdac.",
          "replies": [
            {
              "says": "O cobor eu.",
              "sound": "player-o-cobor-eu.mp3"
            }
          ],
          "tone": "happy, hopeful",
          "next": "12",
          "sound": "tanti-liuba-amu-numar-zilele-pina-la-poiezd-faina-a.mp3"
        }
      ],
      "act": "sit",
      "notes": "Full name Liubov Ceban. Lives at entrance 3. Her son builds houses in Moscow and had not written since August. He is coming for New Year, by train, with oranges. Her knees say it will snow by Sunday. Gives away his jacket and the sweater she knitted for him, so that somebody wears them.",
      "voice": "SiPrAOfj9lsJNCulPAR3"
    },
    {
      "id": "4",
      "name": "Galina, poștărița",
      "x": -11.6,
      "z": -18.7,
      "turn": -0.46,
      "walk": [
        {
          "x": -10.5,
          "z": -20.6,
          "turn": 0,
          "wait": 8
        },
        {
          "x": -9.2,
          "z": -18.3,
          "turn": 0.5,
          "wait": 6
        }
      ],
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "hairStyle": "wavy",
        "hair": "#8b2c1c",
        "skin": "#e8bf9f",
        "iris": "green",
        "build": "classic",
        "height": 168,
        "face": {
          "length": 10,
          "cheeks": 16,
          "jaw": -8,
          "chin": 8,
          "size": 8,
          "tilt": 6,
          "brow": 12,
          "noseWidth": -8,
          "noseDepth": 10,
          "mouth": 12,
          "lips": 6
        },
        "complexion": {
          "lines": 35
        },
        "jacket": "coat",
        "jacketColour": "#26365a",
        "top": "shirt",
        "shirt": "#8fa3b5",
        "bottom": "trousers",
        "trousers": "#23262d",
        "footwear": "boots",
        "shoes": "#2a1c14"
      },
      "talk": [
        {
          "id": "1",
          "says": "Șaptezeci și trei? Șaptezeci și opt? Scrie băietu’ ista ca un doctor.",
          "replies": [
            {
              "says": "Da’ pentru cine-i?",
              "to": "2",
              "tone": "curious",
              "sound": "player-da-pentru-cine-i.mp3"
            },
            {
              "says": "Nu, succes.",
              "sound": "player-nu-succes.mp3"
            }
          ],
          "tone": "muttering, annoyed",
          "sound": "galina-postarita-saptezeci-si-trei-saptezeci-si-opt-scr.mp3"
        },
        {
          "id": "2",
          "says": "Ceban Liubov. De la Moscova. Am sunat la tăte ușile din podiezdu’ ista, și doi m-au întrebat unde li-i pensia.",
          "replies": [
            {
              "says": "Tanti Liuba? Șede pe scameică, la podiezdu’ trei.",
              "to": "3",
              "set": "letter",
              "tone": "helpful",
              "sound": "player-tanti-liuba-sede-pe-scameica-la-podiez.mp3"
            },
            {
              "says": "Habar n-am.",
              "sound": "player-habar-n-am.mp3"
            }
          ],
          "tone": "tired, exasperated",
          "sound": "galina-postarita-ceban-liubov-de-la-moscova-am-sunat-la.mp3"
        },
        {
          "id": "3",
          "says": "La trei! Da’ eu stau la doi, ca proasta. Fă un bine și zi-i, pînă nu se suie sus. Picioarele mele au terminat pe ziua de azi. Restu’ lucrează pînă la cinci.",
          "replies": [
            {
              "says": "Îi zic.",
              "sound": "player-ii-zic.mp3"
            },
            {
              "says": "Lasă-le să se odihnească.",
              "tone": "amused",
              "sound": "player-lasa-le-sa-se-odihneasca.mp3"
            }
          ],
          "tone": "exasperated, laughing at herself",
          "sound": "galina-postarita-la-trei-da-eu-stau-la-doi-ca-proasta.mp3"
        },
        {
          "id": "4",
          "says": "Nu, i-ai zis? Să audă întîi de la un om, pe urmă să vadă plicu’. Că tăți se gîndesc numai la rău.",
          "if": "letter",
          "replies": [
            {
              "says": "Acuș îi zic.",
              "sound": "player-acus-ii-zic.mp3"
            },
            {
              "says": "Da’ ce, îs vești rele?",
              "to": "5",
              "tone": "worried",
              "sound": "player-da-ce-is-vesti-rele.mp3"
            }
          ],
          "tone": "hopeful, impatient",
          "sound": "galina-postarita-nu-i-ai-zis-sa-auda-intii-de-la-un-om.mp3"
        },
        {
          "id": "5",
          "says": "Eu nu le citesc. Da’ veștile rele vin cu telegrama, și asta-i groasă.",
          "replies": [
            {
              "says": "Nu, atunci îi bine.",
              "tone": "relieved",
              "sound": "player-nu-atunci-ii-bine.mp3"
            }
          ],
          "tone": "knowingly",
          "sound": "galina-postarita-eu-nu-le-citesc-da-vestile-rele-vin-cu.mp3"
        },
        {
          "id": "6",
          "says": "I-am dat-o. M-a pus să i-o citesc de două ori. A doua oară am plîns amîndouă, așa că nu mă întreba.",
          "if": "letter_told",
          "replies": [
            {
              "says": "Nu întreb.",
              "tone": "gently",
              "sound": "player-nu-intreb.mp3"
            },
            {
              "says": "Vine acasă?",
              "to": "7",
              "tone": "hopeful",
              "sound": "player-vine-acasa.mp3"
            }
          ],
          "tone": "moved, sniffles",
          "sound": "galina-postarita-i-am-dat-o-m-a-pus-sa-i-o-citesc-de-dou.mp3",
          "next": "8"
        },
        {
          "id": "7",
          "says": "Cu apelsine. Amu du-te, că mai am unșpe facturi la lumină, și la celea nu plînge nimeni. Numai răcnesc.",
          "replies": [
            {
              "says": "Ține-te, Galina.",
              "tone": "warmly",
              "sound": "player-tine-te-galina.mp3"
            }
          ],
          "tone": "warmly, then brisk",
          "sound": "galina-postarita-cu-apelsine-amu-du-te-ca-mai-am-unspe.mp3"
        },
        {
          "id": "8",
          "says": "Unșpe facturi, unșpe uși. La a noua a deschis un cîine. Măcar dînsu’ n-a răcnit.",
          "replies": [
            {
              "says": "Și a plătit?",
              "tone": "curious, amused",
              "sound": "player-si-a-platit.mp3"
            }
          ],
          "tone": "tired, amused",
          "next": "9",
          "sound": "galina-postarita-unspe-facturi-unspe-usi-la-a-noua-a-de.mp3"
        },
        {
          "id": "9",
          "says": "Dacă mai vine ceva de la Moscova, îl duc singură. Să văd și eu o dată cum se bucură cineva cînd sun.",
          "replies": [
            {
              "says": "Eu mă bucur, Galina.",
              "tone": "warmly",
              "sound": "player-eu-ma-bucur-galina.mp3"
            }
          ],
          "tone": "wistful, warm",
          "sound": "galina-postarita-daca-mai-vine-ceva-de-la-moscova-il-duc.mp3"
        },
        {
          "id": "10",
          "says": "Pe zăpadă măcar văd pe unde am fost deja. De azi nu mai sun de două ori la aceeași ușă.",
          "replies": [
            {
              "says": "Vot asta-i progres.",
              "tone": "dry, amused",
              "sound": "player-vot-asta-i-progres.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "amused, tired",
          "next": "6",
          "sound": "galina-postarita-pe-zapada-macar-vad-pe-unde-am-fost-deja.mp3"
        }
      ],
      "act": "scratch",
      "notes": "The postwoman. Works until five. Never reads the letters, but read Liuba hers aloud, twice.",
      "voice": "gbLy9ep70G3JW53cTzFC"
    },
    {
      "id": "5",
      "name": "Ira",
      "x": 34.9,
      "z": 18.6,
      "turn": 1.15,
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "skin": "#e3b08c",
        "hairStyle": "long",
        "hair": "#c39a5c",
        "iris": "grey",
        "height": 170,
        "face": {
          "length": 24,
          "cheeks": 30,
          "jaw": -34,
          "chin": 10,
          "spacing": -8,
          "size": 10,
          "tilt": 22,
          "brow": 14,
          "noseWidth": -24,
          "noseDepth": 12,
          "mouth": 10,
          "lips": 26
        },
        "jacket": "leather",
        "jacketColour": "#9a6526",
        "top": "turtleneck",
        "shirt": "#b9b19c",
        "bottom": "plaid skirt",
        "trousers": "#7a2a22",
        "footwear": "boots",
        "shoes": "#5a3420"
      },
      "talk": [
        {
          "id": "1",
          "says": "…și i-a dat inelu’ înapoi, drept în troleibuz, de față cu tăți! Oi. Salut.",
          "replies": [
            {
              "says": "Cine, cui?",
              "to": "2",
              "tone": "curious",
              "sound": "player-cine-cui.mp3"
            },
            {
              "says": "Andrei îngheață la ostanofcă.",
              "to": "3",
              "if": "andrei",
              "set": "ira_told",
              "sound": "player-andrei-ingheata-la-ostanofca.mp3"
            },
            {
              "says": "Nu vă încurc.",
              "tone": "awkward",
              "sound": "player-nu-va-incurc.mp3"
            }
          ],
          "tone": "gossiping, excited",
          "sound": "ira-si-i-a-dat-inelu-inapoi-drept-in-trol.mp3",
          "next": "7"
        },
        {
          "id": "2",
          "says": "Nu-i cunoști. Adică îi cunoști. Coroce, eu n-am zis nică.",
          "replies": [
            {
              "says": "Andrei îngheață la ostanofcă.",
              "to": "3",
              "if": "andrei",
              "set": "ira_told",
              "sound": "player-andrei-ingheata-la-ostanofca-2.mp3"
            },
            {
              "says": "Aștepți pe cineva?",
              "to": "4",
              "if": "!andrei",
              "tone": "curious",
              "sound": "player-astepti-pe-cineva.mp3"
            },
            {
              "says": "Da, da, sigur.",
              "tone": "teasing",
              "sound": "player-da-da-sigur.mp3"
            }
          ],
          "tone": "quickly, flustered",
          "sound": "ira-nu-i-cunosti-adica-ii-cunosti-coroce.mp3"
        },
        {
          "id": "3",
          "says": "La ostanofcă?! Eu i-am zis la magazin! De-o oră stau aici și mă gîndesc că a uitat de mine!",
          "replies": [
            {
              "says": "Încă-i acolo. Fugi.",
              "to": "5",
              "tone": "urgent",
              "sound": "player-inca-i-acolo-fugi.mp3"
            },
            {
              "says": "Magazin, ostanofcă… se întîmplă.",
              "to": "5",
              "tone": "reassuring",
              "sound": "player-magazin-ostanofca-se-intimpla.mp3"
            }
          ],
          "tone": "shocked, indignant",
          "sound": "ira-la-ostanofca-eu-i-am-zis-la-magazin-d.mp3"
        },
        {
          "id": "4",
          "says": "Eu? Nu. Da. Întîrzie, și eu nu mă uit după dînsu’, așa că nici tu nu te uita.",
          "replies": [
            {
              "says": "N-am văzut nică.",
              "tone": "teasing",
              "sound": "player-n-am-vazut-nica.mp3"
            }
          ],
          "tone": "nervous, flustered",
          "sound": "ira-eu-nu-da-intirzie-si-eu-nu-ma-uit-du.mp3"
        },
        {
          "id": "5",
          "says": "Tăt, m-am dus. Fetelor, m-am dus! Natașa, restu’ mi-l zici mîine!",
          "replies": [
            {
              "says": "Fugi, fugi.",
              "tone": "laughing",
              "sound": "player-fugi-fugi.mp3"
            }
          ],
          "tone": "excited, rushing",
          "sound": "ira-tat-m-am-dus-fetelor-m-am-dus-natasa.mp3"
        },
        {
          "id": "6",
          "says": "Mă duc, mă duc. Numai să termin vorba.",
          "if": "ira_told",
          "replies": [
            {
              "says": "Da’ el deja-i vînăt, Ira.",
              "tone": "teasing",
              "sound": "player-da-el-deja-i-vinat-ira.mp3"
            }
          ],
          "tone": "hurried, dismissive",
          "sound": "ira-ma-duc-ma-duc-numai-sa-termin-vorba.mp3",
          "next": "8"
        },
        {
          "id": "7",
          "says": "Iar tu? Eu numa’ mă uit după troleibuz. Așa, în general.",
          "replies": [
            {
              "says": "Andrei îngheață la ostanofcă.",
              "to": "3",
              "set": "ira_told",
              "if": "andrei",
              "sound": "player-andrei-ingheata-la-ostanofca.mp3"
            },
            {
              "says": "Nu vă încurc.",
              "tone": "awkward",
              "sound": "player-nu-va-incurc.mp3"
            }
          ],
          "tone": "nervous, defensive",
          "sound": "ira-iar-tu-eu-numa-ma-uit-dupa-troleibuz.mp3"
        },
        {
          "id": "8",
          "says": "Nu te uita la mine! Cînd se uită cineva, eu nu pot pleca.",
          "replies": [
            {
              "says": "Tăt, nu mă uit.",
              "tone": "amused",
              "sound": "player-tat-nu-ma-uit.mp3"
            }
          ],
          "tone": "embarrassed, laughing",
          "sound": "ira-nu-te-uita-la-mine-cind-se-uita-cineva.mp3"
        }
      ],
      "act": "talk",
      "if": "!ira_told",
      "notes": "Meets Andrei today. Fair hair, brown jacket. Said “the shop”; he heard “the stop”. Friend of Natașa and Lena.",
      "voice": "znn3xedzq0kO6JXbSRB6"
    },
    {
      "id": "6",
      "name": "Natașa",
      "x": 34.2,
      "z": 19.6,
      "turn": 0.1,
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "skin": "#e3b08c",
        "hairStyle": "bob",
        "hair": "#281f20",
        "iris": "brown",
        "height": 166,
        "face": {
          "length": -40,
          "cheeks": 46,
          "jaw": 6,
          "chin": -20,
          "spacing": 22,
          "size": 20,
          "tilt": -14,
          "brow": 20,
          "noseWidth": 18,
          "noseDepth": -30,
          "mouth": -8,
          "lips": 34
        },
        "jacket": "coat",
        "jacketColour": "#5a2230",
        "top": "turtleneck",
        "shirt": "#33343c",
        "bottom": "skirt",
        "trousers": "#1d1a1c",
        "footwear": "boots",
        "shoes": "#141111",
        "hat": "beret",
        "hatColour": "#1d1a1c"
      },
      "talk": [
        {
          "id": "1",
          "says": "De luni mă las. Ce te uiți așa? N-am zis de care luni.",
          "replies": [
            {
              "says": "Ce-i nou?",
              "to": "2",
              "tone": "curious",
              "sound": "player-ce-i-nou.mp3"
            },
            {
              "says": "Frig azi.",
              "to": "3",
              "tone": "shivering",
              "sound": "player-frig-azi.mp3"
            },
            {
              "says": "Hai, pa.",
              "tone": "casual",
              "sound": "player-hai-pa.mp3"
            }
          ],
          "tone": "exhales smoke, deadpan",
          "sound": "natasa-de-luni-ma-las-ce-te-uiti-asa-n-am-zis.mp3",
          "next": "7"
        },
        {
          "id": "2",
          "says": "M-a sunat soră-mea din Padova. Are grijă de-o babă acolo. Zice că baba ceea-i mai bună ca a noastră, numai la a noastră să nu-i zic.",
          "replies": [
            {
              "says": "Da’ tu te-ai duce?",
              "to": "4",
              "tone": "curious",
              "sound": "player-da-tu-te-ai-duce.mp3"
            },
            {
              "says": "Eu tac.",
              "tone": "amused",
              "sound": "player-eu-tac.mp3"
            }
          ],
          "tone": "dry, amused",
          "sound": "natasa-m-a-sunat-sora-mea-din-padova-are-grija.mp3"
        },
        {
          "id": "3",
          "says": "Îi mai cald ca în casă. Căldura au dat-o, da’ numai în gazetă.",
          "replies": [
            {
              "says": "Da’ în rest, ce-i nou?",
              "to": "2",
              "tone": "curious",
              "sound": "player-da-in-rest-ce-i-nou.mp3"
            },
            {
              "says": "Vot-vot. Hai, pa.",
              "tone": "amused",
              "sound": "player-vot-vot-hai-pa.mp3"
            }
          ],
          "tone": "sarcastic",
          "sound": "natasa-ii-mai-cald-ca-in-casa-caldura-au-dat-o.mp3"
        },
        {
          "id": "4",
          "says": "În fiecare seară plec. În fiecare dimineață tăt aici îs. Cineva trebuie s-o asculte pe Ira.",
          "replies": [
            {
              "says": "Asta-i lucru pe-o stafcă întreagă.",
              "tone": "amused",
              "sound": "player-asta-i-lucru-pe-o-stafca-intreaga.mp3"
            }
          ],
          "tone": "wistful",
          "sound": "natasa-in-fiecare-seara-plec-in-fiecare-dimine.mp3"
        },
        {
          "id": "5",
          "says": "O oră ne-a tot zis că ei i-i paralel. Da’ ai zis tu o vorbă… i-ai văzut fața?",
          "if": "ira_told",
          "replies": [
            {
              "says": "Și amu?",
              "to": "6",
              "tone": "curious",
              "sound": "player-si-amu-2.mp3"
            },
            {
              "says": "Maladeț fata.",
              "tone": "impressed",
              "sound": "player-maladet-fata.mp3"
            }
          ],
          "tone": "laughing, gossiping",
          "sound": "natasa-o-ora-ne-a-tot-zis-ca-ei-i-i-paralel-da.mp3",
          "next": "9"
        },
        {
          "id": "6",
          "says": "Amu eu cu Lena trebuie să găsim despre cine vorbi. Ne gîndim la tine.",
          "replies": [
            {
              "says": "Eu tocmai plecam.",
              "tone": "nervous laugh",
              "sound": "player-eu-tocmai-plecam.mp3"
            }
          ],
          "tone": "mischievously",
          "sound": "natasa-amu-eu-cu-lena-trebuie-sa-gasim-despre-c.mp3"
        },
        {
          "id": "7",
          "says": "Tăt frig, tăt luni, tăt țigara asta. Zi tu ceva, că eu am terminat.",
          "replies": [
            {
              "says": "Nici eu n-am nică.",
              "tone": "dry",
              "sound": "player-nici-eu-n-am-nica.mp3"
            }
          ],
          "tone": "deadpan, exhales smoke",
          "next": "8",
          "sound": "natasa-tat-frig-tat-luni-tat-tigara-asta-zi.mp3"
        },
        {
          "id": "8",
          "says": "Da’ tu de ce n-ai plecat? Tăți pleacă. Nu, nu-mi zice. Lasă-mă să mă gîndesc deseară la asta.",
          "replies": [
            {
              "says": "Dacă afli, să-mi zici și mie.",
              "tone": "quietly, wry",
              "sound": "player-daca-afli-sa-mi-zici-si-mie.mp3"
            }
          ],
          "tone": "curious, quietly",
          "sound": "natasa-da-tu-de-ce-n-ai-plecat-tati-pleaca-n.mp3"
        },
        {
          "id": "9",
          "says": "Fără Ira îi liniște. Mi-am auzit gîndurile. Nu-mi trebuia.",
          "replies": [
            {
              "says": "Se întoarce ea mîine.",
              "tone": "warmly",
              "sound": "player-se-intoarce-ea-miine.mp3"
            }
          ],
          "tone": "dry, amused",
          "next": "7",
          "sound": "natasa-fara-ira-ii-liniste-mi-am-auzit-ginduri.mp3"
        },
        {
          "id": "10",
          "says": "Uite, ninge. Soră-mea la Padova are mandarine în copac. Da’ așa ceva n-are.",
          "replies": [
            {
              "says": "Să-i zici cînd sună.",
              "tone": "warmly",
              "sound": "player-sa-i-zici-cind-suna.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "wistful, warm",
          "next": "5",
          "sound": "natasa-uite-ninge-sora-mea-la-padova-are-mand.mp3"
        }
      ],
      "act": "smoke",
      "notes": "Gives up smoking “on Monday”. Her sister looks after an old woman in Padova. Talks of leaving every evening.",
      "voice": "kzOjSddNpacn5uKPKxDC"
    },
    {
      "id": "7",
      "name": "Lena",
      "x": 33.6,
      "z": 18.3,
      "turn": -1.4,
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "skin": "#e3b08c",
        "hairStyle": "fringe",
        "hair": "#5a3a24",
        "height": 173,
        "face": {
          "length": 36,
          "cheeks": -18,
          "jaw": 14,
          "chin": 26,
          "spacing": -18,
          "size": -10,
          "tilt": 6,
          "brow": -10,
          "noseWidth": -6,
          "noseDepth": 44,
          "mouth": 20,
          "lips": -22
        },
        "jacket": "sheepskin",
        "jacketColour": "#7a4a28",
        "top": "cable sweater",
        "shirt": "#b9b19c",
        "bottom": "jeans",
        "trousers": "#38506e",
        "footwear": "boots",
        "shoes": "#2a1c14"
      },
      "talk": [
        {
          "id": "1",
          "says": "Dă palma încoa. Răsărită, bunica o prăjește. De asta la magazin nu găsești.",
          "replies": [
            {
              "says": "Mersi.",
              "to": "2",
              "tone": "warmly",
              "sound": "player-mersi.mp3",
              "set": "seeds"
            },
            {
              "says": "Nu, că pe urmă nu mă opresc.",
              "to": "3",
              "tone": "amused",
              "sound": "player-nu-ca-pe-urma-nu-ma-opresc.mp3"
            }
          ],
          "tone": "friendly, chewing",
          "sound": "lena-da-palma-incoa-rasarita-bunica-o-praje.mp3",
          "next": "5"
        },
        {
          "id": "2",
          "says": "Cojile în buzunar, dacă se poate. Vînzătoarea are mătură și nu se teme s-o folosească.",
          "replies": [
            {
              "says": "Da’ la magazin îi ceva?",
              "to": "4",
              "tone": "curious",
              "sound": "player-da-la-magazin-ii-ceva.mp3"
            },
            {
              "says": "Poneal.",
              "sound": "player-poneal.mp3"
            }
          ],
          "tone": "amused, lowering her voice",
          "sound": "lena-cojile-in-buzunar-daca-se-poate-vinzat.mp3"
        },
        {
          "id": "3",
          "says": "Nimeni nu se oprește. Așa știi că-i bună.",
          "replies": [
            {
              "says": "Da’ la magazin îi ceva?",
              "to": "4",
              "tone": "curious",
              "sound": "player-da-la-magazin-ii-ceva-2.mp3"
            },
            {
              "says": "Hai, pa, Lena.",
              "tone": "cheerful",
              "sound": "player-hai-pa-lena.mp3"
            }
          ],
          "tone": "content",
          "sound": "lena-nimeni-nu-se-opreste-asa-stii-ca-i-buna.mp3"
        },
        {
          "id": "4",
          "says": "Butîlci. De tăte culorile. Pîine la patru, dacă-l crezi pe Iurii. Iaca-l, lîngă iașcici, se încălzește.",
          "replies": [
            {
              "says": "Îl întreb.",
              "sound": "player-il-intreb.mp3"
            }
          ],
          "tone": "dry, amused",
          "sound": "lena-butilci-de-tate-culorile-piine-la-patr.mp3"
        },
        {
          "id": "5",
          "says": "Eu tăt cu răsărita. Bunica prăjește cu căldarea, da’ mănîncă numa’ hulubii și eu.",
          "replies": [
            {
              "says": "Dă și mie oleacă.",
              "to": "2",
              "set": "seeds",
              "tone": "friendly",
              "sound": "player-da-si-mie-oleaca.mp3"
            },
            {
              "says": "Da’ la magazin îi ceva?",
              "to": "4",
              "tone": "curious",
              "sound": "player-da-la-magazin-ii-ceva.mp3"
            },
            {
              "says": "Salutări la bunica.",
              "tone": "warmly",
              "sound": "player-salutari-la-bunica.mp3"
            }
          ],
          "tone": "friendly, chewing",
          "next": "6",
          "sound": "lena-eu-tat-cu-rasarita-bunica-prajeste-cu-c.mp3"
        },
        {
          "id": "6",
          "says": "Natașa zice că eu vorbesc puțin. Eu nu vorbesc puțin. Eu mestec.",
          "replies": [
            {
              "says": "Se aude.",
              "tone": "dry",
              "sound": "player-se-aude.mp3"
            }
          ],
          "tone": "amused, chewing",
          "sound": "lena-natasa-zice-ca-eu-vorbesc-putin-eu-nu-v.mp3"
        },
        {
          "id": "7",
          "says": "Zăpada a acoperit cojile. Prima dată cînd vînzătoarea-i mulțumită de noi.",
          "replies": [
            {
              "says": "Pînă la primăvară.",
              "tone": "dry",
              "sound": "player-pina-la-primavara.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "content, amused",
          "next": "1",
          "sound": "lena-zapada-a-acoperit-cojile-prima-data-cin.mp3"
        }
      ],
      "act": "seeds",
      "notes": "Eats sunflower seeds her grandmother roasts.",
      "voice": "gCte8DU5EgI3W1KcuLSA"
    },
    {
      "id": "8",
      "name": "Iurii",
      "x": 36.4,
      "z": 6.8,
      "turn": 1.82,
      "look": {
        "hairStyle": "crew cut",
        "hair": "#281f20",
        "beard": "moustache",
        "skin": "#c98d64",
        "iris": "brown",
        "build": "broad",
        "height": 173,
        "face": {
          "length": -20,
          "cheeks": 24,
          "jaw": 40,
          "chin": 20,
          "size": -24,
          "tilt": -14,
          "brow": -36,
          "noseWidth": 34,
          "noseDepth": 20,
          "mouth": 12,
          "lips": -14
        },
        "complexion": {
          "texture": 40,
          "lines": 50
        },
        "shape": {
          "waist": 10
        },
        "jacket": "padded",
        "jacketColour": "#33343c",
        "top": "checked shirt",
        "shirt": "#7a3b30",
        "bottom": "jeans",
        "trousers": "#23262d",
        "footwear": "boots",
        "shoes": "#2a1c14",
        "hat": "ushanka",
        "hatColour": "#33343c"
      },
      "talk": [
        {
          "id": "1",
          "says": "Dacă ai venit după pîine: la patru. Dacă ai venit după zahăr: ce zahăr?",
          "replies": [
            {
              "says": "Pîine albă ori neagră?",
              "to": "2",
              "tone": "curious",
              "sound": "player-piine-alba-ori-neagra.mp3"
            },
            {
              "says": "Da’ în iașcici ce-i?",
              "to": "3",
              "tone": "curious",
              "sound": "player-da-in-iascici-ce-i.mp3"
            },
            {
              "says": "Eu numai treceam.",
              "to": "4",
              "tone": "casual",
              "sound": "player-eu-numai-treceam.mp3"
            }
          ],
          "tone": "bored, deadpan",
          "sound": "iurii-daca-ai-venit-dupa-piine-la-patru-daca.mp3",
          "next": "6"
        },
        {
          "id": "2",
          "says": "Neagră. Alba-i din povești.",
          "replies": [
            {
              "says": "Da’ zahăr?",
              "to": "5",
              "tone": "curious",
              "sound": "player-da-zahar.mp3"
            },
            {
              "says": "Atunci la patru.",
              "sound": "player-atunci-la-patru.mp3"
            }
          ],
          "tone": "deadpan",
          "sound": "iurii-neagra-alba-i-din-povesti.mp3"
        },
        {
          "id": "3",
          "says": "Butîlci goale. Cele pline nu stau afară. La noi nică plin nu stă afară.",
          "replies": [
            {
              "says": "Da’ zahăr?",
              "to": "5",
              "tone": "curious",
              "sound": "player-da-zahar-2.mp3"
            },
            {
              "says": "Logic.",
              "tone": "amused",
              "sound": "player-logic.mp3"
            }
          ],
          "tone": "dry",
          "sound": "iurii-butilci-goale-cele-pline-nu-stau-afara.mp3"
        },
        {
          "id": "4",
          "says": "Tăți numai trec. Pe urmă deschid ușa, și-s patruzeci, cu sumci.",
          "replies": [
            {
              "says": "Eu îs fără sumcă.",
              "sound": "player-eu-is-fara-sumca.mp3"
            },
            {
              "says": "Da’ pîinea-i albă ori neagră?",
              "to": "2",
              "tone": "curious",
              "sound": "player-da-piinea-i-alba-ori-neagra.mp3"
            }
          ],
          "tone": "sighs, weary",
          "sound": "iurii-tati-numai-trec-pe-urma-deschid-usa-si.mp3"
        },
        {
          "id": "5",
          "says": "Joi. Da’ nu ți-am zis eu. Și ia o sumcă din care nu se vede că-i pentru zahăr.",
          "replies": [
            {
              "says": "Ce joi? N-am auzit nică.",
              "tone": "whispering, playful",
              "sound": "player-ce-joi-n-am-auzit-nica.mp3"
            }
          ],
          "tone": "whispering, conspiratorial",
          "sound": "iurii-joi-da-nu-ti-am-zis-eu-si-ia-o-sumca.mp3"
        },
        {
          "id": "6",
          "says": "Dacă întrebi iar cît îi ceasu’: nu-i patru. Cînd o să fie patru, o să vezi coada, nu ceasu’.",
          "replies": [
            {
              "says": "Da’ zahăr?",
              "to": "5",
              "tone": "curious",
              "sound": "player-da-zahar.mp3"
            },
            {
              "says": "Atunci la patru.",
              "sound": "player-atunci-la-patru.mp3"
            }
          ],
          "tone": "deadpan, bored",
          "next": "7",
          "sound": "iurii-daca-intrebi-iar-cit-ii-ceasu-nu-i-pat.mp3"
        },
        {
          "id": "7",
          "says": "Unu’ m-a întrebat dacă se vinde iașcicu’ gol. La noi și golu’ are cumpărător.",
          "replies": [
            {
              "says": "Și cu cît l-ai dat?",
              "tone": "curious, amused",
              "sound": "player-si-cu-cit-l-ai-dat.mp3"
            }
          ],
          "tone": "dry, deadpan",
          "sound": "iurii-unu-m-a-intrebat-daca-se-vinde-iascicu.mp3"
        },
        {
          "id": "8",
          "says": "Amu o să ceară tăți lopeți. Lopeți nu-s. Lopeți au fost în iulie.",
          "replies": [
            {
              "says": "Logic.",
              "tone": "amused",
              "sound": "player-logic.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "deadpan, weary",
          "next": "1",
          "sound": "iurii-amu-o-sa-ceara-tati-lopeti-lopeti-nu-s.mp3"
        }
      ],
      "act": "warm",
      "notes": "Works at the shop: knows when there is bread and sugar.",
      "voice": "VtIA9MjzkDKATgcPEVAQ"
    },
    {
      "id": "9",
      "name": "Andrei",
      "x": 19.5,
      "z": 43.3,
      "turn": -2.85,
      "walk": [
        {
          "x": 23.4,
          "z": 43.9,
          "turn": -2.21,
          "wait": 4
        }
      ],
      "look": {
        "hairStyle": "curls",
        "hair": "#281f20",
        "beard": "clean",
        "skin": "#e3b08c",
        "iris": "brown",
        "build": "lean",
        "height": 180,
        "face": {
          "length": 8,
          "cheeks": -6,
          "jaw": -18,
          "chin": 4,
          "size": 14,
          "tilt": 6,
          "brow": 10,
          "noseWidth": -10,
          "noseDepth": 12,
          "mouth": 4,
          "lips": 14
        },
        "jacket": "leather",
        "jacketColour": "#1c1816",
        "top": "shirt",
        "shirt": "#b9b19c",
        "bottom": "trousers",
        "trousers": "#23262d",
        "footwear": "shoes",
        "shoes": "#141111"
      },
      "talk": [
        {
          "id": "1",
          "says": "Cît îi ceasu’ la tine? Al meu zice că ea întîrzie de-o oră, da’ îi sovietic, el mai exagerează.",
          "replies": [
            {
              "says": "Da’ pe cine aștepți?",
              "to": "2",
              "tone": "curious",
              "sound": "player-da-pe-cine-astepti.mp3"
            },
            {
              "says": "Merge corect, din păcate.",
              "to": "3",
              "tone": "sympathetic",
              "sound": "player-merge-corect-din-pacate.mp3"
            },
            {
              "says": "Scuze, mă grăbesc.",
              "tone": "apologetic",
              "sound": "player-scuze-ma-grabesc.mp3"
            }
          ],
          "tone": "nervous",
          "sound": "andrei-cit-ii-ceasu-la-tine-al-meu-zice-ca-ea.mp3"
        },
        {
          "id": "2",
          "says": "Pe Ira. Blondă, în curtcă cafenie. A zis „la ostanofcă, la trei”. Șaptele a trecut de atîtea ori, că șoferu’ deja îmi face cu mîna.",
          "replies": [
            {
              "says": "O caut eu.",
              "to": "4",
              "set": "andrei",
              "tone": "confident",
              "sound": "player-o-caut-eu.mp3"
            },
            {
              "says": "Poate nu mai vine.",
              "to": "5",
              "tone": "hesitant",
              "sound": "player-poate-nu-mai-vine.mp3"
            }
          ],
          "tone": "anxious, trying to joke",
          "sound": "andrei-pe-ira-blonda-in-curtca-cafenie-a-zis.mp3"
        },
        {
          "id": "3",
          "says": "De asta mă temeam. Da’ eu, între altele, m-am spălat pe cap. Cu apă rece.",
          "replies": [
            {
              "says": "Da’ pe cine aștepți?",
              "to": "2",
              "tone": "curious",
              "sound": "player-da-pe-cine-astepti-2.mp3"
            },
            {
              "says": "Gheroi.",
              "tone": "teasing, impressed",
              "sound": "player-gheroi.mp3"
            }
          ],
          "tone": "sighs, dejected",
          "sound": "andrei-de-asta-ma-temeam-da-eu-intre-altele.mp3"
        },
        {
          "id": "4",
          "says": "Serios? Cearcă la magazin, acolo-s podrugile ei. Numai nu zi că te-am trimis eu. Zi că-s spocoinîi.",
          "replies": [
            {
              "says": "Da, foarte spocoinîi.",
              "tone": "sarcastic, amused",
              "sound": "player-da-foarte-spocoinii.mp3"
            }
          ],
          "tone": "suddenly hopeful, speaking fast",
          "sound": "andrei-serios-cearca-la-magazin-acolo-s-podru.mp3"
        },
        {
          "id": "5",
          "says": "Vine. Prosto vine încet.",
          "replies": [
            {
              "says": "O caut eu.",
              "to": "4",
              "set": "andrei",
              "sound": "player-o-caut-eu-2.mp3"
            },
            {
              "says": "Vot așa, ține-te.",
              "tone": "encouraging",
              "sound": "player-vot-asa-tine-te.mp3"
            }
          ],
          "tone": "stubborn, quietly",
          "sound": "andrei-vine-prosto-vine-incet.mp3"
        },
        {
          "id": "6",
          "says": "Nu, ai găsit-o? Nu-mi zice. Ba nu, zi-mi.",
          "if": "andrei",
          "replies": [
            {
              "says": "Încă o caut.",
              "tone": "apologetic",
              "sound": "player-inca-o-caut.mp3"
            },
            {
              "says": "Unde s-o caut?",
              "to": "4",
              "sound": "player-unde-s-o-caut.mp3"
            }
          ],
          "tone": "anxious, flustered",
          "sound": "andrei-nu-ai-gasit-o-nu-mi-zice-ba-nu-zi-mi.mp3",
          "next": "7"
        },
        {
          "id": "7",
          "says": "A mai trecut un șapte. Șoferu’ m-a întrebat dacă nu vreau să conduc eu.",
          "replies": [
            {
              "says": "Unde s-o caut?",
              "to": "4",
              "sound": "player-unde-s-o-caut.mp3"
            },
            {
              "says": "Încă o caut.",
              "tone": "apologetic",
              "sound": "player-inca-o-caut.mp3"
            }
          ],
          "tone": "anxious, trying to joke",
          "sound": "andrei-a-mai-trecut-un-sapte-soferu-m-a-intre.mp3"
        }
      ],
      "act": "watch",
      "if": "!ira_told",
      "notes": "Has been waiting for Ira at the stop for an hour; she waited at the shop. Washed his hair in cold water for it. Has a Soviet watch.",
      "voice": "ANRS3e9rxJEXUpOhaPDb"
    },
    {
      "id": "10",
      "name": "Andrei",
      "x": 19.6,
      "z": 43.3,
      "turn": -2.21,
      "look": {
        "hairStyle": "curls",
        "hair": "#281f20",
        "beard": "clean",
        "skin": "#e3b08c",
        "iris": "brown",
        "build": "lean",
        "height": 180,
        "face": {
          "length": 8,
          "cheeks": -6,
          "jaw": -18,
          "chin": 4,
          "size": 14,
          "tilt": 6,
          "brow": 10,
          "noseWidth": -10,
          "noseDepth": 12,
          "mouth": 4,
          "lips": 14
        },
        "jacket": "leather",
        "jacketColour": "#1c1816",
        "top": "shirt",
        "shirt": "#b9b19c",
        "bottom": "trousers",
        "trousers": "#23262d",
        "footwear": "shoes",
        "shoes": "#141111"
      },
      "talk": [
        {
          "id": "1",
          "says": "La magazin! Ea era la magazin! Un cuvînt n-am auzit bine, și era să rămîn fără urechi.",
          "replies": [
            {
              "says": "Da’ a meritat?",
              "to": "2",
              "tone": "amused",
              "sound": "player-da-a-meritat.mp3"
            },
            {
              "says": "Cumpără-i ceva cald.",
              "to": "3",
              "tone": "warmly",
              "sound": "player-cumpara-i-ceva-cald.mp3"
            }
          ],
          "tone": "overjoyed, laughing",
          "sound": "andrei-la-magazin-ea-era-la-magazin-un-cuvint.mp3",
          "next": "4"
        },
        {
          "id": "2",
          "says": "Întreabă-mă cînd mi-oi simți picioarele. Da. Da, a meritat.",
          "replies": [
            {
              "says": "Seară faină la amîndoi.",
              "tone": "warmly",
              "sound": "player-seara-faina-la-amindoi.mp3"
            }
          ],
          "tone": "shivering, happy",
          "sound": "andrei-intreaba-ma-cind-mi-oi-simti-picioarele.mp3"
        },
        {
          "id": "3",
          "says": "I-am cumpărat bilet. S-au dus tăți banii de vineri, dus-întors.",
          "replies": [
            {
              "says": "Nu, ești bogat.",
              "tone": "teasing",
              "sound": "player-nu-esti-bogat.mp3"
            }
          ],
          "tone": "proud, sheepish",
          "sound": "andrei-i-am-cumparat-bilet-s-au-dus-tati-banii.mp3"
        },
        {
          "id": "4",
          "says": "Mi-a zis „durac” de șapte ori. La a șaptea a rîs. Amu șaptele-i număru’ nostru.",
          "replies": [
            {
              "says": "Numa’ să și vină.",
              "tone": "dry, amused",
              "sound": "player-numa-sa-si-vina.mp3"
            }
          ],
          "tone": "happy, laughing",
          "next": "5",
          "sound": "andrei-mi-a-zis-durac-de-sapte-ori-la-a-sapt.mp3"
        },
        {
          "id": "5",
          "says": "Să nu-i zici că m-am spălat pe cap cu apă rece. Să creadă că așa-s eu din naștere.",
          "replies": [
            {
              "says": "Poneal.",
              "sound": "player-poneal.mp3"
            }
          ],
          "tone": "whispering, sheepish",
          "sound": "andrei-sa-nu-i-zici-ca-m-am-spalat-pe-cap-cu-ap.mp3"
        },
        {
          "id": "6",
          "says": "Ninge, și șaptele nu vine. Să nu-i zici, da’ mie mi-i bine și așa.",
          "replies": [
            {
              "says": "Atunci n-am văzut nici un troleibuz.",
              "tone": "warmly, amused",
              "sound": "player-atunci-n-am-vazut-nici-un-troleibuz.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "happy, softly",
          "next": "1",
          "sound": "andrei-ninge-si-saptele-nu-vine-sa-nu-i-zici.mp3"
        }
      ],
      "act": "pockets",
      "if": "ira_told",
      "notes": "Has been waiting for Ira at the stop for an hour; she waited at the shop. Washed his hair in cold water for it. Has a Soviet watch.",
      "voice": "ANRS3e9rxJEXUpOhaPDb"
    },
    {
      "id": "11",
      "name": "Ira",
      "x": 20.6,
      "z": 43.5,
      "turn": 2.08,
      "way": [
        {
          "x": 35.5,
          "z": 20.4
        },
        {
          "x": 30.4,
          "z": 33.4
        },
        {
          "x": 20.9,
          "z": 41.4
        }
      ],
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "skin": "#e3b08c",
        "hairStyle": "long",
        "hair": "#c39a5c",
        "iris": "grey",
        "height": 170,
        "face": {
          "length": 24,
          "cheeks": 30,
          "jaw": -34,
          "chin": 10,
          "spacing": -8,
          "size": 10,
          "tilt": 22,
          "brow": 14,
          "noseWidth": -24,
          "noseDepth": 12,
          "mouth": 10,
          "lips": 26
        },
        "jacket": "leather",
        "jacketColour": "#9a6526",
        "top": "turtleneck",
        "shirt": "#b9b19c",
        "bottom": "plaid skirt",
        "trousers": "#7a2a22",
        "footwear": "boots",
        "shoes": "#5a3420"
      },
      "talk": [
        {
          "id": "1",
          "says": "O oră a stat aici! Pe frigu’ ista! Îi durac. Ce, nu-i durac?",
          "replies": [
            {
              "says": "Durac îi.",
              "to": "2",
              "tone": "laughing",
              "sound": "player-durac-ii.mp3"
            },
            {
              "says": "Da’ încotro mergeți?",
              "to": "3",
              "tone": "curious",
              "sound": "player-da-incotro-mergeti.mp3"
            }
          ],
          "tone": "laughing, tender",
          "sound": "ira-o-ora-a-stat-aici-pe-frigu-ista-ii-du.mp3",
          "next": "4"
        },
        {
          "id": "2",
          "says": "Da, da’ asta numai eu am voie s-o zic.",
          "replies": [
            {
              "says": "Poneal.",
              "tone": "amused",
              "sound": "player-poneal-2.mp3"
            }
          ],
          "tone": "playful, protective",
          "sound": "ira-da-da-asta-numai-eu-am-voie-s-o-zic.mp3"
        },
        {
          "id": "3",
          "says": "La kino, în centru. Dacă vine șaptele. Dacă-i lumină. Dacă nu, venim înapoi pe jos, tăt îi fain.",
          "replies": [
            {
              "says": "Distracție plăcută.",
              "tone": "warmly",
              "sound": "player-distractie-placuta.mp3"
            }
          ],
          "tone": "happy, dreamy",
          "sound": "ira-la-kino-in-centru-daca-vine-saptele-d.mp3"
        },
        {
          "id": "4",
          "says": "Natașei să-i zici că mi-i tăt una. Adică nu mi-i tăt una, da’ zi-i mai încet.",
          "replies": [
            {
              "says": "Îi zic în șoaptă.",
              "tone": "amused",
              "sound": "player-ii-zic-in-soapta.mp3"
            }
          ],
          "tone": "playful, tender",
          "next": "5",
          "sound": "ira-natasei-sa-i-zici-ca-mi-i-tat-una-adica.mp3"
        },
        {
          "id": "5",
          "says": "Data viitoare îi scriu pe mînă unde-l aștept. Cu pix. Pe amîndouă mîinile.",
          "replies": [
            {
              "says": "Și adresa.",
              "tone": "dry, amused",
              "sound": "player-si-adresa.mp3"
            }
          ],
          "tone": "laughing, playful",
          "sound": "ira-data-viitoare-ii-scriu-pe-mina-unde-l-as.mp3"
        },
        {
          "id": "6",
          "says": "Are zăpadă pe sprîncene și nu știe. Nu-i zice, că-i stă bine.",
          "replies": [
            {
              "says": "Eu tac.",
              "tone": "amused",
              "sound": "player-eu-tac.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "whispering, tender",
          "next": "1",
          "sound": "ira-are-zapada-pe-sprincene-si-nu-stie-nu-i.mp3"
        }
      ],
      "act": "talk",
      "if": "ira_told",
      "notes": "Meets Andrei today. Fair hair, brown jacket. Said “the shop”; he heard “the stop”. Friend of Natașa and Lena.",
      "voice": "znn3xedzq0kO6JXbSRB6"
    },
    {
      "id": "12",
      "name": "Moș Grigore",
      "x": 2.2,
      "z": 24.08,
      "turn": -2.64,
      "look": {
        "complexion": {
          "texture": 75,
          "lines": 90
        },
        "hairStyle": "side part",
        "hair": "#b9b3ab",
        "beard": "clean",
        "skin": "#e3b08c",
        "iris": "blue",
        "build": "classic",
        "height": 171,
        "face": {
          "length": 30,
          "cheeks": -20,
          "jaw": 4,
          "chin": 20,
          "size": -20,
          "tilt": -22,
          "brow": -30,
          "noseWidth": 22,
          "noseDepth": 44,
          "mouth": 0,
          "lips": -34
        },
        "jacket": "coat",
        "jacketColour": "#4a3b30",
        "top": "shirt",
        "shirt": "#b9b19c",
        "bottom": "trousers",
        "trousers": "#23262d",
        "footwear": "shoes",
        "shoes": "#141111",
        "hat": "cushma",
        "hatColour": "#33302c"
      },
      "talk": [
        {
          "id": "1",
          "says": "Aici scrie că la primăvară o să fie mai bine. Și primăvara trecută scria. Tăt cu poza asta.",
          "replies": [
            {
              "says": "Da’ altceva ce mai scrie?",
              "to": "2",
              "tone": "curious",
              "sound": "player-da-altceva-ce-mai-scrie.mp3"
            },
            {
              "says": "Și mata îi crezi?",
              "to": "3",
              "tone": "curious",
              "sound": "player-si-mata-ii-crezi.mp3"
            },
            {
              "says": "Citește, nu te încurc.",
              "tone": "politely",
              "sound": "player-citeste-nu-te-incurc.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-25-21-leon-ciobanu-nostalgic-and-re.mp3",
          "tone": "reading slowly, skeptical",
          "next": "5"
        },
        {
          "id": "2",
          "says": "Șah pe ultima pagină, și un om din Bălți care a crescut un bostan de șaizeci de chile. Pe ista îl cred.",
          "replies": [
            {
              "says": "Da’ de ce pe dînsu’?",
              "to": "4",
              "tone": "curious",
              "sound": "player-da-de-ce-pe-dinsu.mp3"
            },
            {
              "says": "Nu te mai încurc.",
              "tone": "politely",
              "sound": "player-nu-te-mai-incurc.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-26-25-leon-ciobanu-nostalgic-and-re.mp3",
          "tone": "amused"
        },
        {
          "id": "3",
          "says": "Eu cred în vreme și în necroloage. Ce-i la mijloc, judec singur.",
          "replies": [
            {
              "says": "Da’ ceva bun scrie?",
              "to": "2",
              "tone": "curious",
              "sound": "player-da-ceva-bun-scrie.mp3"
            },
            {
              "says": "Înțelept.",
              "tone": "respectful",
              "sound": "player-intelept.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-27-36-leon-ciobanu-nostalgic-and-re.mp3",
          "tone": "dry, thoughtful"
        },
        {
          "id": "4",
          "says": "Îi poza cu bostanu’.",
          "replies": [
            {
              "says": "Nu, aici n-ai ce zice.",
              "tone": "amused",
              "sound": "player-nu-aici-n-ai-ce-zice.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-28-42-leon-ciobanu-nostalgic-and-re.mp3",
          "tone": "deadpan"
        },
        {
          "id": "5",
          "says": "Am ajuns la ultima pagină și o iau de la capăt. Poate de data asta se termină altfel.",
          "replies": [
            {
              "says": "Să-mi zici și mie cum.",
              "tone": "warmly, amused",
              "sound": "player-sa-mi-zici-si-mie-cum.mp3"
            }
          ],
          "tone": "dry, thoughtful",
          "next": "6",
          "sound": "mos-grigore-am-ajuns-la-ultima-pagina-si-o-iau-de-la.mp3"
        },
        {
          "id": "6",
          "says": "Mat în trei mutări, scrie aici. Îl caut de marți. Regele încă nu știe nică.",
          "replies": [
            {
              "says": "De la mine n-o să afle.",
              "tone": "dry, amused",
              "sound": "player-de-la-mine-n-o-sa-afle.mp3"
            }
          ],
          "tone": "dry, sly",
          "sound": "mos-grigore-mat-in-trei-mutari-scrie-aici-il-caut.mp3"
        },
        {
          "id": "7",
          "says": "Ziaru’ de ieri zice că azi nu ninge. Pe ista îl păstrez. Minciună curată, cu dată și cu semnătură.",
          "replies": [
            {
              "says": "Înțelept.",
              "tone": "respectful",
              "sound": "player-intelept.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "proud, dry",
          "next": "1",
          "sound": "mos-grigore-ziaru-de-ieri-zice-ca-azi-nu-ninge-pe.mp3"
        }
      ],
      "act": "sit read",
      "notes": "Reads “Vocea curții”. Believes the weather and the obituaries, and the man from Bălți with a pumpkin of sixty kilos.",
      "voice": "2V7k6GOisfFlHlBdz8ec"
    },
    {
      "id": "13",
      "name": "Pavel Ivanovici",
      "x": 11,
      "z": 9.4,
      "turn": -1.42,
      "walk": [
        {
          "x": 11.3,
          "z": 12.8,
          "turn": -0.6
        },
        {
          "x": 16.4,
          "z": 12,
          "turn": 0.64
        }
      ],
      "look": {
        "complexion": {
          "texture": 75,
          "lines": 90
        },
        "hairStyle": "short",
        "hair": "#b9b3ab",
        "beard": "goatee",
        "skin": "#e8bf9f",
        "iris": "grey",
        "build": "lean",
        "height": 178,
        "face": {
          "length": 34,
          "cheeks": -28,
          "jaw": -14,
          "chin": 10,
          "size": -10,
          "tilt": -12,
          "brow": -16,
          "noseWidth": -4,
          "noseDepth": 30,
          "mouth": 4,
          "lips": -18
        },
        "jacket": "blazer",
        "top": "turtleneck",
        "shirt": "#4e5a66",
        "bottom": "trousers",
        "trousers": "#4b4a45",
        "footwear": "shoes",
        "shoes": "#2a1c14",
        "hat": "beret",
        "hatColour": "#3b4350",
        "jacketColour": "#5e4a35"
      },
      "talk": [
        {
          "id": "1",
          "says": "Mestecenii iștia i-am sădit cu clasa a șaptea B, în primăvara lui 1974. Cîte un copac de elev.",
          "replies": [
            {
              "says": "Cîți elevi erau?",
              "to": "2",
              "tone": "curious",
              "sound": "player-citi-elevi-erau.mp3"
            },
            {
              "says": "Ați fost profesor?",
              "to": "3",
              "tone": "curious",
              "sound": "player-ati-fost-profesor.mp3"
            },
            {
              "says": "Mari au crescut.",
              "to": "4",
              "tone": "admiring",
              "sound": "player-mari-au-crescut.mp3"
            }
          ],
          "tone": "proud, nostalgic",
          "sound": "pavel-ivanovici-mestecenii-istia-i-am-sadit-cu-clasa-a-s.mp3",
          "next": "12"
        },
        {
          "id": "2",
          "says": "Treizeci și unu. În ogradă au rămas opt copaci. Pe elevi nu-i mai pot număra, îs în cinci țări.",
          "replies": [
            {
              "says": "Vă mai scriu?",
              "to": "5",
              "tone": "gently",
              "sound": "player-va-mai-scriu.mp3"
            },
            {
              "says": "Care copac îi cel mai bun?",
              "to": "4",
              "sound": "player-care-copac-ii-cel-mai-bun.mp3"
            },
            {
              "says": "Opt tot îi ceva.",
              "tone": "reassuring",
              "sound": "player-opt-tot-ii-ceva.mp3"
            }
          ],
          "tone": "wistful",
          "sound": "pavel-ivanovici-treizeci-si-unu-in-ograda-au-ramas-opt.mp3"
        },
        {
          "id": "3",
          "says": "De fizică. Treizeci și șase de ani. La tot raionul i-am explicat ce-i curentul. Amu le explic de ce nu-i.",
          "replies": [
            {
              "says": "Și de ce nu-i?",
              "to": "6",
              "tone": "curious",
              "sound": "player-si-de-ce-nu-i.mp3"
            },
            {
              "says": "Care copac îi cel mai bun?",
              "to": "4",
              "tone": "curious",
              "sound": "player-care-copac-ii-cel-mai-bun.mp3"
            }
          ],
          "tone": "proud, then wry",
          "sound": "pavel-ivanovici-de-fizica-treizeci-si-sase-de-ani-la-t.mp3"
        },
        {
          "id": "4",
          "says": "Cel strîmb îi al lui Sandu. Îl uda cu limonad. Da’ uitați-vă la dînsul: singurul căruia nu i s-a rupt nici o creangă.",
          "replies": [
            {
              "says": "Sandu de la garaje?",
              "to": "7",
              "tone": "surprised",
              "sound": "player-sandu-de-la-garaje.mp3"
            },
            {
              "says": "Seamănă cu dînsu’.",
              "tone": "amused",
              "sound": "player-seamana-cu-dinsu.mp3"
            }
          ],
          "tone": "fondly, chuckles",
          "sound": "pavel-ivanovici-cel-strimb-ii-al-lui-sandu-il-uda-cu-li.mp3"
        },
        {
          "id": "5",
          "says": "De Anul Nou. Unul face poduri în Canada. La poduri i-am pus doi.",
          "replies": [
            {
              "says": "Care copac îi cel mai bun?",
              "to": "4",
              "sound": "player-care-copac-ii-cel-mai-bun.mp3"
            },
            {
              "says": "Înseamnă că l-ați învățat bine.",
              "tone": "warmly",
              "sound": "player-inseamna-ca-l-ati-invatat-bine.mp3"
            }
          ],
          "tone": "proud, amused",
          "sound": "pavel-ivanovici-de-anul-nou-unul-face-poduri-in-canada.mp3"
        },
        {
          "id": "6",
          "says": "Asta nu-i fizică, tinere. Asta-i buhgalterie. Mă iertați, eu la toți le zic „tinere”.",
          "replies": [
            {
              "says": "Care copac îi cel mai bun?",
              "to": "4",
              "sound": "player-care-copac-ii-cel-mai-bun.mp3"
            },
            {
              "says": "Seară bună, Pavel Ivanovici.",
              "tone": "respectful",
              "sound": "player-seara-buna-pavel-ivanovici.mp3"
            }
          ],
          "tone": "dry, courteous",
          "sound": "pavel-ivanovici-asta-nu-i-fizica-tinere-asta-i-buhgalt.mp3"
        },
        {
          "id": "7",
          "says": "Anume el. Cap are, slava Bogu, numai de s-ar scula o dată în picioare.",
          "replies": [
            {
              "says": "Îi zic să se scoale.",
              "tone": "amused",
              "sound": "player-ii-zic-sa-se-scoale.mp3",
              "set": "stand_up"
            }
          ],
          "tone": "sighs, fondly",
          "sound": "pavel-ivanovici-anume-el-cap-are-slava-bogu-numai-de.mp3"
        },
        {
          "id": "8",
          "says": "Ei, și ce-a zis? S-a sculat?",
          "if": "physics",
          "replies": [
            {
              "says": "Nu. Zice că-i fizică: corpu’ care stă, tăt stă.",
              "to": "9",
              "sound": "player-nu-zice-ca-i-fizica-corpu-care-sta-t.mp3",
              "tone": "amused"
            }
          ],
          "sound": "pavel-ivanovici-ei-si-ce-a-zis-s-a-sculat.mp3",
          "tone": "curious"
        },
        {
          "id": "9",
          "says": "Legea întîi… Treizeci și unu au fost în clasă, și tocmai el a ținut minte. Stați oleacă, nu plecați.",
          "replies": [
            {
              "says": "Pe ceilalți încă nu i-am întrebat.",
              "to": "10",
              "sound": "player-pe-ceilalti-inca-nu-i-am-intrebat.mp3",
              "tone": "gently joking"
            },
            {
              "says": "Stau, stau. Tot după lege.",
              "to": "10",
              "sound": "player-stau-stau-tot-dupa-lege.mp3",
              "tone": "amused"
            }
          ],
          "sound": "pavel-ivanovici-legea-intii-treizeci-si-unu-au-fost-in.mp3",
          "tone": "moved, then warmly"
        },
        {
          "id": "10",
          "says": "Radioul ista l-am reparat cu clasa lor. Merge pe baterii, lui îi tot una dacă-i curent. La mine acasă nu mai are cine-l asculta. Luați-l, tinere.",
          "replies": [
            {
              "says": "Mersi, Pavel Ivanovici. Am să-l ascult eu.",
              "set": "radio",
              "sound": "player-mersi-pavel-ivanovici-am-sa-l-ascult-e.mp3",
              "tone": "warmly"
            }
          ],
          "sound": "pavel-ivanovici-radioul-ista-l-am-reparat-cu-clasa-lor.mp3",
          "tone": "fondly, a little sad"
        },
        {
          "id": "11",
          "says": "Seara dați-l mai încet. Nu pentru vecini. Pentru baterii.",
          "if": "radio",
          "replies": [
            {
              "says": "Încă nu l-am pus pe masă.",
              "if": "!radio_home",
              "sound": "player-inca-nu-l-am-pus-pe-masa.mp3",
              "tone": "casual"
            },
            {
              "says": "Se aude pînă la etaju’ patru.",
              "if": "radio_home",
              "sound": "player-se-aude-pina-la-etaju-patru.mp3",
              "tone": "proud, amused"
            }
          ],
          "sound": "pavel-ivanovici-seara-dati-l-mai-incet-nu-pentru-vecini.mp3",
          "tone": "dry, courteous",
          "next": "13"
        },
        {
          "id": "12",
          "says": "Stau și număr. Dacă mai stau mult, o să mă numere ei pe mine.",
          "replies": [
            {
              "says": "Care copac îi cel mai bun?",
              "to": "4",
              "sound": "player-care-copac-ii-cel-mai-bun.mp3"
            },
            {
              "says": "Seară bună, Pavel Ivanovici.",
              "tone": "respectful",
              "sound": "player-seara-buna-pavel-ivanovici.mp3"
            }
          ],
          "tone": "thoughtful, wry",
          "sound": "pavel-ivanovici-stau-si-numar-daca-mai-stau-mult-o-sa.mp3"
        },
        {
          "id": "13",
          "says": "Dacă se aude prost, bateți-l ușor din stînga. Din dreapta n-are efect. Și asta-i tot fizică.",
          "replies": [
            {
              "says": "Din stînga. Am ținut minte.",
              "tone": "warmly",
              "sound": "player-din-stinga-am-tinut-minte.mp3"
            }
          ],
          "tone": "dry, proud",
          "next": "14",
          "sound": "pavel-ivanovici-daca-se-aude-prost-bateti-l-usor-din-st.mp3"
        },
        {
          "id": "14",
          "says": "Azi i-am numărat iar. Au ieșit treizeci și doi. V-am pus și pe dumneavoastră, tinere.",
          "replies": [
            {
              "says": "Atunci mai trebuie un copac.",
              "tone": "quietly, warmly",
              "sound": "player-atunci-mai-trebuie-un-copac.mp3"
            }
          ],
          "tone": "warmly, moved",
          "sound": "pavel-ivanovici-azi-i-am-numarat-iar-au-iesit-treizeci.mp3"
        },
        {
          "id": "15",
          "says": "Fiecare fulg are șase colțuri. Nici unul în plus. Vedeți, tinere, că se poate și cu ordine?",
          "replies": [
            {
              "says": "La fulgi, da.",
              "tone": "dry, amused",
              "sound": "player-la-fulgi-da.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "calm, fondly",
          "next": "11",
          "sound": "pavel-ivanovici-fiecare-fulg-are-sase-colturi-nici-unul.mp3"
        }
      ],
      "act": "behind",
      "notes": "Retired physics teacher, thirty-six years. Planted the birches with class 7B in spring 1974: 31 pupils, 8 trees left. Taught Sandu, whose tree is the crooked one. A former pupil builds bridges in Canada.",
      "voice": "8nBBDfYxYXmDNaqTCxPH"
    },
    {
      "id": "14",
      "name": "Tanti Valentina",
      "x": 15.6,
      "z": 27.1,
      "turn": 2.03,
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "hairStyle": "fringe",
        "hair": "#a5652e",
        "skin": "#e3b08c",
        "iris": "brown",
        "build": "broad",
        "height": 163,
        "face": {
          "length": -22,
          "cheeks": 28,
          "jaw": 20,
          "chin": 14,
          "size": -6,
          "tilt": -8,
          "brow": -24,
          "noseWidth": 14,
          "noseDepth": 6,
          "mouth": 8,
          "lips": -10
        },
        "complexion": {
          "lines": 55
        },
        "jacket": "housecoat",
        "top": "sweater",
        "shirt": "#8a6a2e",
        "bottom": "plaid skirt",
        "trousers": "#31513f",
        "footwear": "sneakers",
        "shoes": "#cfc9ba",
        "jacketColour": "#3a4a7a"
      },
      "talk": [
        {
          "id": "1",
          "says": "Nu pune mîna pe nică. Număr.",
          "replies": [
            {
              "says": "Da’ ce lipsește?",
              "to": "2",
              "set": "pillowcase_lost",
              "tone": "curious",
              "sound": "player-da-ce-lipseste.mp3"
            },
            {
              "says": "Navolocica-i la Sandu. Șterge motoru’ cu dînsa.",
              "to": "4",
              "if": "pillowcase",
              "set": "pillowcase_told",
              "tone": "hesitant",
              "sound": "player-navolocica-i-la-sandu-sterge-motoru-cu.mp3"
            },
            {
              "says": "Nu pun, nu pun.",
              "tone": "defensive",
              "sound": "player-nu-pun-nu-pun.mp3"
            }
          ],
          "tone": "stern, counting under her breath",
          "sound": "tanti-valentina-nu-pune-mina-pe-nica-numar.mp3",
          "next": "10"
        },
        {
          "id": "2",
          "says": "O navolocică. Albă, cu floricele albastre. Din complectu’ de la nuntă. Douăzeci și doi de ani, și nici o pată.",
          "replies": [
            {
              "says": "Poate a luat-o vîntu’.",
              "to": "3",
              "sound": "player-poate-a-luat-o-vintu.mp3"
            },
            {
              "says": "N-am văzut nică.",
              "to": "8",
              "if": "pillowcase",
              "set": "pillowcase_quiet",
              "tone": "nervous",
              "sound": "player-n-am-vazut-nica-2.mp3"
            },
            {
              "says": "Navolocica-i la Sandu. Șterge motoru’ cu dînsa.",
              "to": "4",
              "if": "pillowcase",
              "set": "pillowcase_told",
              "tone": "hesitant",
              "sound": "player-navolocica-i-la-sandu-sterge-motoru-cu-2.mp3"
            },
            {
              "says": "O să mă uit și eu.",
              "tone": "helpful",
              "sound": "player-o-sa-ma-uit-si-eu.mp3"
            }
          ],
          "tone": "upset, proud",
          "sound": "tanti-valentina-o-navolocica-alba-cu-floricele-albastr.mp3"
        },
        {
          "id": "3",
          "says": "Vîntu’ nu ia și cîrligele.",
          "replies": [
            {
              "says": "Și asta-i drept.",
              "tone": "thoughtful",
              "sound": "player-si-asta-i-drept-2.mp3"
            },
            {
              "says": "Mai întreb pin ogradă.",
              "sound": "player-mai-intreb-pin-ograda.mp3"
            }
          ],
          "tone": "suspicious, deadpan",
          "sound": "tanti-valentina-vintu-nu-ia-si-cirligele.mp3"
        },
        {
          "id": "4",
          "says": "MOTORU’?! Da’ eu i-am dat zeamă la băietu’ ista!",
          "replies": [
            {
              "says": "Poate nu știa a cui îi.",
              "to": "5",
              "tone": "timidly",
              "sound": "player-poate-nu-stia-a-cui-ii.mp3"
            },
            {
              "says": "Eu n-am zis nică.",
              "tone": "nervous",
              "sound": "player-eu-n-am-zis-nica.mp3"
            }
          ],
          "tone": "shouting, outraged",
          "sound": "tanti-valentina-motoru-da-eu-i-am-dat-zeama-la-baiet.mp3"
        },
        {
          "id": "5",
          "says": "Las’ că amu o să știe. Pînă la primăvară o să știe.",
          "replies": [
            {
              "says": "Săracu’ Sandu.",
              "tone": "sympathetic",
              "sound": "player-saracu-sandu.mp3"
            }
          ],
          "tone": "menacing, quiet",
          "sound": "tanti-valentina-las-ca-amu-o-sa-stie-pina-la-primavara.mp3"
        },
        {
          "id": "12",
          "says": "Lu’ Sandu să nu-i zici că i-am pus și carne în zeamă. Să creadă că așa a ieșit.",
          "replies": [
            {
              "says": "Eu tac.",
              "tone": "amused",
              "sound": "player-eu-tac.mp3"
            }
          ],
          "if": "pillowcase_told",
          "tone": "whispering, stern",
          "next": "9",
          "sound": "tanti-valentina-lu-sandu-sa-nu-i-zici-ca-i-am-pus-si-ca.mp3"
        },
        {
          "id": "11",
          "says": "Am spălat-o de trei ori. Albastră-i la loc, da’ miroase ca un autobuz.",
          "replies": [
            {
              "says": "Măcar îi acasă.",
              "tone": "warmly",
              "sound": "player-macar-ii-acasa.mp3"
            }
          ],
          "if": "pillowcase_told",
          "tone": "grumbling, dry",
          "next": "12",
          "sound": "tanti-valentina-am-spalat-o-de-trei-ori-albastra-i-la-l.mp3"
        },
        {
          "id": "6",
          "says": "A venit. Stătea cu șapca în mînă și zicea că o spală. Zic: cu ce, cu soliarcă?",
          "if": "pillowcase_told",
          "replies": [
            {
              "says": "Și l-ai iertat?",
              "to": "7",
              "tone": "curious",
              "sound": "player-si-l-ai-iertat.mp3"
            },
            {
              "says": "Așa-i trebuie.",
              "sound": "player-asa-i-trebuie.mp3"
            }
          ],
          "tone": "sarcastic, satisfied",
          "sound": "tanti-valentina-a-venit-statea-cu-sapca-in-mina-si-zice.mp3",
          "next": "11"
        },
        {
          "id": "7",
          "says": "I-am dat zeamă. Asta-i altceva.",
          "replies": [
            {
              "says": "Da, da, sigur.",
              "tone": "teasing",
              "sound": "player-da-da-sigur-2.mp3"
            }
          ],
          "tone": "gruff, hiding tenderness",
          "sound": "tanti-valentina-i-am-dat-zeama-asta-i-altceva.mp3"
        },
        {
          "id": "8",
          "says": "Da’ de ce te-ai înroșit?",
          "replies": [
            {
              "says": "De frig.",
              "tone": "nervous",
              "sound": "player-de-frig.mp3"
            }
          ],
          "tone": "suspicious",
          "sound": "tanti-valentina-da-de-ce-te-ai-inrosit.mp3"
        },
        {
          "id": "14",
          "says": "Eu nu zic nică. Da’ sfoara asta a văzut tăt.",
          "replies": [
            {
              "says": "Atunci să zică sfoara.",
              "tone": "nervous, dry",
              "sound": "player-atunci-sa-zica-sfoara.mp3"
            }
          ],
          "if": "pillowcase_quiet",
          "tone": "suspicious, deadpan",
          "sound": "tanti-valentina-eu-nu-zic-nica-da-sfoara-asta-a-vazut.mp3"
        },
        {
          "id": "13",
          "says": "Am numărat iar. Tăt una lipsește. Da’ tu tăt roșu ești.",
          "replies": [
            {
              "says": "De frig.",
              "tone": "nervous",
              "sound": "player-de-frig.mp3"
            }
          ],
          "if": "pillowcase_quiet",
          "tone": "suspicious, slow",
          "next": "14",
          "sound": "tanti-valentina-am-numarat-iar-tat-una-lipseste-da-tu.mp3"
        },
        {
          "id": "9",
          "says": "Tăt n-o găsesc. Da’ de undeva miroase a soliarcă.",
          "if": "pillowcase_quiet",
          "replies": [
            {
              "says": "De la magazin, poate.",
              "tone": "innocently",
              "sound": "player-de-la-magazin-poate.mp3"
            },
            {
              "says": "Eu nu simt nică.",
              "tone": "innocently",
              "sound": "player-eu-nu-simt-nica.mp3"
            }
          ],
          "tone": "suspicious, sniffs",
          "sound": "tanti-valentina-tat-n-o-gasesc-da-de-undeva-miroase-a.mp3",
          "next": "13"
        },
        {
          "id": "10",
          "says": "Șaptesprezece, optsprezece… Vezi? Din cauza ta iar îs la unu.",
          "replies": [
            {
              "says": "Da’ ce lipsește?",
              "to": "2",
              "set": "pillowcase_lost",
              "tone": "curious",
              "sound": "player-da-ce-lipseste.mp3"
            },
            {
              "says": "N-am văzut nică.",
              "to": "8",
              "set": "pillowcase_quiet",
              "if": "pillowcase",
              "tone": "teasing",
              "sound": "player-n-am-vazut-nica.mp3"
            },
            {
              "says": "Navolocica-i la Sandu. Șterge motoru’ cu dînsa.",
              "to": "4",
              "set": "pillowcase_told",
              "if": "pillowcase",
              "tone": "hesitant",
              "sound": "player-navolocica-i-la-sandu-sterge-motoru-cu.mp3"
            },
            {
              "says": "Nu pun, nu pun.",
              "tone": "defensive",
              "sound": "player-nu-pun-nu-pun.mp3"
            }
          ],
          "tone": "annoyed, counting",
          "sound": "tanti-valentina-saptesprezece-optsprezece-vezi-din-ca.mp3"
        },
        {
          "id": "15",
          "says": "Ninge pe rufe. Las’ să ningă. Zăpada măcar îi curată, nu ca unii.",
          "replies": [
            {
              "says": "Nu pun, nu pun.",
              "tone": "defensive",
              "sound": "player-nu-pun-nu-pun.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "gruff, content",
          "next": "6",
          "sound": "tanti-valentina-ninge-pe-rufe-las-sa-ninga-zapada-mac.mp3"
        }
      ],
      "act": "cross",
      "notes": "Missing a white pillowcase with blue flowers from her wedding set, twenty-two years old. Gave Sandu soup when he was a boy, and again after this.",
      "voice": "neZC2DQ42NvDV1SyoMxN"
    },
    {
      "id": "15",
      "name": "Tamara",
      "x": -24.07,
      "z": 7.75,
      "turn": -1.57,
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "hairStyle": "ponytail",
        "hair": "#5a3a24",
        "skin": "#c98d64",
        "iris": "brown",
        "build": "classic",
        "height": 165,
        "face": {
          "length": 6,
          "cheeks": 8,
          "jaw": -16,
          "chin": 0,
          "size": 12,
          "tilt": 10,
          "brow": 4,
          "noseWidth": 4,
          "noseDepth": -8,
          "mouth": 6,
          "lips": 18
        },
        "jacket": "padded",
        "jacketColour": "#6e1f2c",
        "top": "sweater",
        "shirt": "#b9b19c",
        "bottom": "jeans",
        "trousers": "#566473",
        "footwear": "sneakers",
        "shoes": "#d8d3c6",
        "hat": "beanie",
        "hatColour": "#b9b19c"
      },
      "talk": [
        {
          "id": "1",
          "says": "Șșș. Auzi? Nică. Dau multichi la televizor, am douăzeci de minute.",
          "replies": [
            {
              "says": "Da’ copiii unde-s?",
              "to": "2",
              "tone": "whispering, curious",
              "sound": "player-da-copiii-unde-s.mp3"
            },
            {
              "says": "Odihnește-te.",
              "tone": "softly",
              "sound": "player-odihneste-te.mp3"
            },
            {
              "says": "Și pe urmă?",
              "to": "3",
              "tone": "amused",
              "sound": "player-si-pe-urma.mp3"
            }
          ],
          "tone": "whispering, blissful",
          "sound": "tamara-sss-auzi-nica-dau-multichi-la-televiz.mp3",
          "next": "6"
        },
        {
          "id": "2",
          "says": "La Valentina acasă, tăți cinci, la un televizor. Cum se stinge lumina, vin fuga deodată, ca hulubii.",
          "replies": [
            {
              "says": "Da’ ce, se stinge în fiecare seară?",
              "to": "4",
              "tone": "curious",
              "sound": "player-da-ce-se-stinge-in-fiecare-seara.mp3"
            },
            {
              "says": "Atunci tac.",
              "tone": "whispering",
              "sound": "player-atunci-tac.mp3"
            }
          ],
          "tone": "tired, amused",
          "sound": "tamara-la-valentina-acasa-tati-cinci-la-un-te.mp3"
        },
        {
          "id": "3",
          "says": "Pe urmă unu’ pică de pe glob, unu’ mănîncă nisip, și mama cuiva zice că-i al meu.",
          "replies": [
            {
              "says": "Da’ era al tău?",
              "to": "5",
              "tone": "amused",
              "sound": "player-da-era-al-tau.mp3"
            },
            {
              "says": "Las’ că mai ai douăzeci de minute.",
              "tone": "reassuring",
              "sound": "player-las-ca-mai-ai-douazeci-de-minute.mp3"
            }
          ],
          "tone": "weary, deadpan",
          "sound": "tamara-pe-urma-unu-pica-de-pe-glob-unu-manin.mp3"
        },
        {
          "id": "4",
          "says": "Nu în fiecare. Numai cînd dau ceva bun. Marți era „Santa Barbara”. Tăt blocu’ a zis același cuvînt deodată.",
          "replies": [
            {
              "says": "L-am auzit și eu.",
              "tone": "laughing",
              "sound": "player-l-am-auzit-si-eu.mp3"
            }
          ],
          "tone": "laughs, dry",
          "sound": "tamara-nu-in-fiecare-numai-cind-dau-ceva-bun.mp3"
        },
        {
          "id": "5",
          "says": "Tătdeauna-i al meu.",
          "replies": [
            {
              "says": "Răbdare, Tamara.",
              "tone": "sympathetic",
              "sound": "player-rabdare-tamara.mp3"
            }
          ],
          "tone": "sighs, resigned",
          "sound": "tamara-tatdeauna-i-al-meu.mp3"
        },
        {
          "id": "6",
          "says": "Mai am unșpe minute. Nu vorbi. Șezi și taci cu mine.",
          "replies": [
            {
              "says": "Tac.",
              "tone": "whispering",
              "sound": "player-tac.mp3"
            }
          ],
          "tone": "whispering, blissful",
          "next": "7",
          "sound": "tamara-mai-am-unspe-minute-nu-vorbi-sezi-si-t.mp3"
        },
        {
          "id": "7",
          "says": "A venit unu’ să bea apă. M-a întrebat ce fac. Zic: nică. S-a speriat și a chemat-o pe Valentina.",
          "replies": [
            {
              "says": "Răbdare, Tamara.",
              "tone": "sympathetic",
              "sound": "player-rabdare-tamara.mp3"
            }
          ],
          "tone": "tired, deadpan",
          "sound": "tamara-a-venit-unu-sa-bea-apa-m-a-intrebat-ce.mp3"
        },
        {
          "id": "8",
          "says": "Ninge. Amu ies tăți cinci deodată. Copii îs cinci, mănuși îs șase, și tăte de stînga.",
          "replies": [
            {
              "says": "Se împart ei.",
              "tone": "amused",
              "sound": "player-se-impart-ei.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "tired, warm",
          "next": "1",
          "sound": "tamara-ninge-amu-ies-tati-cinci-deodata-copii.mp3"
        }
      ],
      "act": "sit seeds",
      "notes": "A mother in the yard. The five children watch cartoons at Valentina’s until the light goes out.",
      "voice": "kZXTQfulCLOSFsxuZQHx"
    },
    {
      "id": "16",
      "name": "Sandu",
      "x": -33.3,
      "z": 35.9,
      "turn": -1.07,
      "look": {
        "hairStyle": "buzz",
        "hair": "#5a3a24",
        "beard": "stubble",
        "skin": "#c98d64",
        "iris": "brown",
        "build": "classic",
        "height": 176,
        "face": {
          "length": -8,
          "cheeks": 12,
          "jaw": 26,
          "chin": 14,
          "size": -14,
          "tilt": -6,
          "brow": -28,
          "noseWidth": 20,
          "noseDepth": 16,
          "mouth": 10,
          "lips": -6
        },
        "jacket": "tracksuit",
        "jacketColour": "#26407c",
        "top": "sailor",
        "shirt": "#33343c",
        "bottom": "track pants",
        "trousers": "#1c2b45",
        "footwear": "sneakers",
        "shoes": "#d8d3c6",
        "hat": "flat cap",
        "hatColour": "#4e4a3f"
      },
      "talk": [
        {
          "id": "1",
          "says": "Îmi stai în lumină. Da’ las’, că oricum nu-i.",
          "replies": [
            {
              "says": "Da’ ce faci?",
              "to": "2",
              "tone": "curious",
              "sound": "player-da-ce-faci.mp3"
            },
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted",
              "sound": "player-badia-vasile-isi-vrea-inapoi-cliuciu-de.mp3",
              "set": "key_found"
            },
            {
              "says": "Pavel Ivanovici zice să te scoli în picioare.",
              "to": "3",
              "if": "stand_up",
              "set": "physics",
              "sound": "player-pavel-ivanovici-zice-sa-te-scoli-in-pici.mp3"
            },
            {
              "says": "Șezi, nu te scula.",
              "tone": "casual",
              "sound": "player-sezi-nu-te-scula.mp3"
            }
          ],
          "tone": "lazy, mumbling",
          "sound": "sandu-imi-stai-in-lumina-da-las-ca-oricum.mp3",
          "next": "13"
        },
        {
          "id": "2",
          "says": "Lucrez. Motoru’ trebuie să se odihnească, și eu mă odihnesc cu dînsu’, să nu-i fie urît.",
          "replies": [
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted",
              "sound": "player-badia-vasile-isi-vrea-inapoi-cliuciu-de-2.mp3",
              "set": "key_found"
            },
            {
              "says": "Pavel Ivanovici zice să te scoli în picioare.",
              "to": "3",
              "tone": "amused",
              "sound": "player-pavel-ivanovici-zice-sa-te-scoli-in-pici.mp3",
              "if": "stand_up",
              "set": "physics"
            },
            {
              "says": "Greu lucru.",
              "tone": "sarcastic",
              "sound": "player-greu-lucru.mp3"
            }
          ],
          "tone": "lazy, deadpan",
          "sound": "sandu-lucrez-motoru-trebuie-sa-se-odihneasca.mp3"
        },
        {
          "id": "3",
          "says": "Zi-i că-i fizică. Corpu’ care stă, tăt stă. El singur m-a învățat.",
          "replies": [
            {
              "says": "Ar fi mîndru de tine.",
              "tone": "amused",
              "sound": "player-ar-fi-mindru-de-tine.mp3"
            }
          ],
          "tone": "smug, lazy",
          "sound": "sandu-zi-i-ca-i-fizica-corpu-care-sta-tat-s.mp3"
        },
        {
          "id": "4",
          "says": "Stai, a LUI era? Da’ eu mă tot gîndeam a cui îi. Blin, așa cliuci bun. Na. L-am șters, zi-i că l-am șters.",
          "replies": [
            {
              "says": "Îi zic.",
              "sound": "player-ii-zic-2.mp3"
            }
          ],
          "tone": "surprised, sheepish",
          "sound": "sandu-stai-a-lui-era-da-eu-ma-tot-gindeam-a.mp3"
        },
        {
          "id": "8",
          "says": "Vot atît de serios era.",
          "replies": [
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted",
              "sound": "player-badia-vasile-isi-vrea-inapoi-cliuciu-de-4.mp3",
              "set": "key_found"
            },
            {
              "says": "Odihnește-te, Sandu.",
              "tone": "gently",
              "sound": "player-odihneste-te-sandu.mp3"
            }
          ],
          "tone": "grave",
          "sound": "sandu-vot-atit-de-serios-era.mp3"
        },
        {
          "id": "12",
          "says": "Vot. Maladeț.",
          "replies": [
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted",
              "sound": "player-badia-vasile-isi-vrea-inapoi-cliuciu-de-6.mp3",
              "set": "key_found"
            },
            {
              "says": "Odihnește-te, Sandu.",
              "tone": "gently",
              "sound": "player-odihneste-te-sandu-2.mp3"
            }
          ],
          "tone": "relieved",
          "sound": "sandu-vot-maladet.mp3"
        },
        {
          "id": "6",
          "says": "Harașo. În octombrie nu eram acasă.",
          "replies": [
            {
              "says": "Deștept.",
              "tone": "amused",
              "sound": "player-destept.mp3"
            }
          ],
          "tone": "relieved, deadpan",
          "sound": "sandu-haraso-in-octombrie-nu-eram-acasa.mp3"
        },
        {
          "id": "13",
          "says": "Iar tu? Dacă mai stai mult pe-aici, te apuci și tu de lucrat, ca mine.",
          "replies": [
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "set": "key_found",
              "if": "key_wanted",
              "sound": "player-badia-vasile-isi-vrea-inapoi-cliuciu-de.mp3"
            },
            {
              "says": "Pavel Ivanovici zice să te scoli în picioare.",
              "to": "3",
              "set": "physics",
              "if": "stand_up",
              "sound": "player-pavel-ivanovici-zice-sa-te-scoli-in-pici.mp3"
            },
            {
              "says": "Navolocica asta îi a lu’ tanti Valentina.",
              "tone": "calm, dry",
              "to": "17",
              "set": "pillowcase",
              "sound": "player-navolocica-asta-ii-a-lu-tanti-valentina.mp3",
              "if": "pillowcase_lost"
            },
            {
              "says": "Șezi, nu te scula.",
              "tone": "casual",
              "sound": "player-sezi-nu-te-scula.mp3"
            }
          ],
          "tone": "lazy, mumbling",
          "next": "14",
          "sound": "sandu-iar-tu-daca-mai-stai-mult-pe-aici-te-a.mp3"
        },
        {
          "id": "14",
          "says": "Mă gîndeam să mă scol. Pe urmă a trecut.",
          "replies": [
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "set": "key_found",
              "if": "key_wanted",
              "sound": "player-badia-vasile-isi-vrea-inapoi-cliuciu-de.mp3"
            },
            {
              "says": "Pavel Ivanovici zice să te scoli în picioare.",
              "to": "3",
              "set": "physics",
              "if": "stand_up",
              "sound": "player-pavel-ivanovici-zice-sa-te-scoli-in-pici.mp3"
            },
            {
              "says": "Navolocica asta îi a lu’ tanti Valentina.",
              "tone": "calm, dry",
              "to": "17",
              "set": "pillowcase",
              "sound": "player-navolocica-asta-ii-a-lu-tanti-valentina.mp3",
              "if": "pillowcase_lost"
            },
            {
              "says": "Odihnește-te, Sandu.",
              "tone": "gently",
              "sound": "player-odihneste-te-sandu.mp3"
            }
          ],
          "tone": "lazy, thoughtful",
          "sound": "sandu-ma-gindeam-sa-ma-scol-pe-urma-a-trecut.mp3"
        },
        {
          "id": "5",
          "says": "Da’ el încă-i supărat?",
          "if": "key_found",
          "replies": [
            {
              "says": "A fost în octombrie.",
              "to": "6",
              "tone": "reassuring",
              "sound": "player-a-fost-in-octombrie.mp3"
            },
            {
              "says": "Pavel Ivanovici zice să te scoli în picioare.",
              "to": "3",
              "if": "stand_up",
              "set": "physics",
              "sound": "player-pavel-ivanovici-zice-sa-te-scoli-in-pici.mp3"
            },
            {
              "says": "Întreabă-l singur.",
              "tone": "amused",
              "sound": "player-intreaba-l-singur.mp3"
            }
          ],
          "tone": "worried, sheepish",
          "sound": "sandu-da-el-inca-i-suparat.mp3",
          "next": "13"
        },
        {
          "id": "16",
          "says": "Ce te uiți? Îi cîrpă. Am găsit-o pe jos.",
          "if": "pillowcase_lost",
          "replies": [
            {
              "says": "Navolocica asta îi a lu’ tanti Valentina.",
              "tone": "calm, dry",
              "to": "17",
              "set": "pillowcase",
              "sound": "player-navolocica-asta-ii-a-lu-tanti-valentina.mp3"
            },
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "set": "key_found",
              "if": "key_wanted",
              "sound": "player-badia-vasile-isi-vrea-inapoi-cliuciu-de.mp3"
            },
            {
              "says": "Pavel Ivanovici zice să te scoli în picioare.",
              "to": "3",
              "set": "physics",
              "if": "stand_up",
              "sound": "player-pavel-ivanovici-zice-sa-te-scoli-in-pici.mp3"
            },
            {
              "says": "Cîrpă, da.",
              "tone": "dry",
              "sound": "player-cirpa-da.mp3"
            }
          ],
          "tone": "lazy, defensive",
          "next": "5",
          "sound": "sandu-ce-te-uiti-ii-cirpa-am-gasit-o-pe-jos.mp3"
        },
        {
          "id": "17",
          "says": "Da’ eu mă gîndeam de ce motoru’ miroase a curat. Numa’ lu’ tanti Valentina să nu-i zici.",
          "if": "pillowcase",
          "replies": [
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "set": "key_found",
              "if": "key_wanted",
              "sound": "player-badia-vasile-isi-vrea-inapoi-cliuciu-de.mp3"
            },
            {
              "says": "Pavel Ivanovici zice să te scoli în picioare.",
              "to": "3",
              "set": "physics",
              "if": "stand_up",
              "sound": "player-pavel-ivanovici-zice-sa-te-scoli-in-pici.mp3"
            },
            {
              "says": "Mă gîndesc.",
              "tone": "thoughtful",
              "sound": "player-ma-gindesc.mp3"
            }
          ],
          "tone": "sheepish, mumbling",
          "next": "5",
          "sound": "sandu-da-eu-ma-gindeam-de-ce-motoru-miroase.mp3"
        },
        {
          "id": "7",
          "says": "Cineva i-a zis lu’ tanti Valentina de navolocică. Două farfurii de zeamă am mîncat, în picioare.",
          "if": "pillowcase_told",
          "replies": [
            {
              "says": "În picioare? Tu?",
              "to": "8",
              "tone": "astonished",
              "sound": "player-in-picioare-tu.mp3"
            },
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted",
              "sound": "player-badia-vasile-isi-vrea-inapoi-cliuciu-de-3.mp3",
              "set": "key_found"
            },
            {
              "says": "Pavel Ivanovici zice să te scoli în picioare.",
              "to": "3",
              "if": "stand_up",
              "set": "physics",
              "sound": "player-pavel-ivanovici-zice-sa-te-scoli-in-pici.mp3"
            },
            {
              "says": "Ujas.",
              "tone": "sympathetic",
              "sound": "player-ujas.mp3"
            }
          ],
          "tone": "ashamed, mumbling",
          "sound": "sandu-cineva-i-a-zis-lu-tanti-valentina-de-na.mp3",
          "next": "11"
        },
        {
          "id": "11",
          "says": "Auzi, tu n-ai văzut nică, da? Nici eu.",
          "if": "pillowcase_quiet",
          "replies": [
            {
              "says": "Da’ ce era de văzut?",
              "to": "12",
              "tone": "curious",
              "sound": "player-da-ce-era-de-vazut.mp3"
            },
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted",
              "sound": "player-badia-vasile-isi-vrea-inapoi-cliuciu-de-5.mp3",
              "set": "key_found"
            },
            {
              "says": "Pavel Ivanovici zice să te scoli în picioare.",
              "to": "3",
              "if": "stand_up",
              "set": "physics",
              "sound": "player-pavel-ivanovici-zice-sa-te-scoli-in-pici.mp3"
            },
            {
              "says": "Nică.",
              "tone": "whispering",
              "sound": "player-nica.mp3"
            }
          ],
          "tone": "whispering, nervous",
          "sound": "sandu-auzi-tu-n-ai-vazut-nica-da-nici-eu.mp3",
          "next": "5"
        },
        {
          "id": "15",
          "says": "Ninge pe mine. Dacă mă scol, se strică. Uite ce frumos s-a pus.",
          "replies": [
            {
              "says": "Nu te mișca.",
              "tone": "softly, amused",
              "sound": "player-nu-te-misca.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "lazy, content",
          "next": "7",
          "sound": "sandu-ninge-pe-mine-daca-ma-scol-se-strica.mp3"
        }
      ],
      "act": "squat smoke",
      "notes": "Spends his days at the garages, squatting by an engine. Was in class 7B with Pavel Ivanovici. Has Vasile’s 13 key without knowing whose it is, and wipes the engine with Valentina’s pillowcase.",
      "voice": "5asM3ZxsegvXfXI5vqKQ"
    },
    {
      "id": "17",
      "name": "Vitalik",
      "x": -32,
      "z": 34.9,
      "turn": 2.18,
      "look": {
        "hairStyle": "mullet",
        "hair": "#a5652e",
        "beard": "moustache",
        "skin": "#e3b08c",
        "iris": "green",
        "build": "lean",
        "height": 184,
        "face": {
          "length": 24,
          "cheeks": -10,
          "jaw": -6,
          "chin": 20,
          "size": 4,
          "tilt": 4,
          "brow": -8,
          "noseWidth": -6,
          "noseDepth": 20,
          "mouth": 16,
          "lips": 2
        },
        "jacket": "denim",
        "jacketColour": "#7d8790",
        "top": "checked shirt",
        "shirt": "#7a3b30",
        "bottom": "camouflage",
        "trousers": "#4c5238",
        "footwear": "boots",
        "shoes": "#141111"
      },
      "talk": [
        {
          "id": "1",
          "says": "Davai, pentru luni! Luni mă duc la Moscova.",
          "replies": [
            {
              "says": "Da’ ce-o să faci acolo?",
              "to": "2",
              "tone": "curious",
              "sound": "player-da-ce-o-sa-faci-acolo.mp3"
            },
            {
              "says": "Și lunea trecută ai zis așa.",
              "to": "3",
              "tone": "teasing",
              "sound": "player-si-lunea-trecuta-ai-zis-asa.mp3"
            },
            {
              "says": "Drum bun.",
              "tone": "warmly",
              "sound": "player-drum-bun.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-34-39-leon-ciobanu-nostalgic-and-re.mp3",
          "tone": "cheerful, making a toast",
          "next": "6"
        },
        {
          "id": "2",
          "says": "La stroikă. Acolo plătesc cu dolari. Aici plătesc cu sfaturi.",
          "replies": [
            {
              "says": "Da’ cu Sandu cine rămîne?",
              "to": "4",
              "tone": "curious",
              "sound": "player-da-cu-sandu-cine-ramine.mp3"
            },
            {
              "says": "Nu, succes.",
              "sound": "player-nu-succes-2.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-35-24-leon-ciobanu-nostalgic-and-re.mp3",
          "tone": "proud, then bitter"
        },
        {
          "id": "3",
          "says": "Lunea trecută nu erau bilete. Lunea cealaltă era nuntă. Eu ce, îs de fier?",
          "replies": [
            {
              "says": "Da’ ce-o să faci la Moscova?",
              "to": "2",
              "tone": "curious",
              "sound": "player-da-ce-o-sa-faci-la-moscova.mp3"
            },
            {
              "says": "Hai, noroc.",
              "tone": "cheerful",
              "sound": "player-hai-noroc.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-36-39-leon-ciobanu-nostalgic-and-re.mp3",
          "tone": "defensive, amused"
        },
        {
          "id": "4",
          "says": "Uită-te la dînsu’. Șterge motoru’ cu o navolocică. Cu floricele albastre. Lui nu-i trebuie niancă, lui îi trebuie muzeu.",
          "replies": [
            {
              "says": "Navolocică cu floricele albastre?",
              "to": "5",
              "set": "pillowcase",
              "tone": "surprised, suspicious",
              "sound": "player-navolocica-cu-floricele-albastre.mp3"
            },
            {
              "says": "Se descurcă el.",
              "sound": "player-se-descurca-el.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-38-21-leon-ciobanu-nostalgic-and-re.mp3",
          "tone": "mocking, laughing"
        },
        {
          "id": "5",
          "says": "Intelighent, ce să-i faci. Cică a găsit-o „pe jos”. Cu tăt cu cîrlige.",
          "replies": [
            {
              "says": "Cred că știu a cui îi.",
              "tone": "knowingly",
              "sound": "player-cred-ca-stiu-a-cui-ii.mp3"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-39-29-leon-ciobanu-nostalgic-and-re.mp3",
          "tone": "sarcastic, amused"
        },
        {
          "id": "6",
          "says": "Ceamadanu’ îi gata. De două luni îi gata. Dorm lîngă dînsu’, să nu plece fără mine.",
          "replies": [
            {
              "says": "Da’ cu Sandu cine rămîne?",
              "to": "4",
              "if": "!pillowcase",
              "tone": "curious",
              "sound": "player-da-cu-sandu-cine-ramine.mp3"
            },
            {
              "says": "Hai, noroc.",
              "tone": "cheerful",
              "sound": "player-hai-noroc.mp3"
            }
          ],
          "tone": "cheerful, proud",
          "next": "7",
          "sound": "vitalik-ceamadanu-ii-gata-de-doua-luni-ii-gata.mp3"
        },
        {
          "id": "7",
          "says": "Unu’ s-a dus și s-a întors peste-o săptămînă. Zice că și acolo-i luni.",
          "replies": [
            {
              "says": "Da’ cu Sandu cine rămîne?",
              "to": "4",
              "if": "!pillowcase",
              "tone": "curious",
              "sound": "player-da-cu-sandu-cine-ramine.mp3"
            },
            {
              "says": "Asta-i cam peste tăt.",
              "tone": "dry",
              "sound": "player-asta-i-cam-peste-tat.mp3"
            }
          ],
          "tone": "thoughtful, amused",
          "sound": "vitalik-unu-s-a-dus-si-s-a-intors-peste-o-sapta.mp3"
        },
        {
          "id": "8",
          "says": "Nu, uite: ninge. Pe ninsoare cine pleacă? Eu am vrut, să știi.",
          "replies": [
            {
              "says": "Luni, Vitalik. Luni.",
              "tone": "warmly, amused",
              "sound": "player-luni-vitalik-luni.mp3"
            }
          ],
          "if": "chapter_one",
          "tone": "cheerful, defensive",
          "next": "1",
          "sound": "vitalik-nu-uite-ninge-pe-ninsoare-cine-pleaca.mp3"
        }
      ],
      "act": "drink",
      "notes": "Leaves for Moscow every Monday, to work in building. Sandu’s friend. Lets slip where the pillowcase is.",
      "voice": "zCILCMwOsMNLnHI2W9lY"
    },
    {
      "id": "18",
      "chapter": 2,
      "name": "Tanti Liuba",
      "x": 8.6,
      "z": -31.6,
      "turn": 0,
      "height": 5.1,
      "if": "!sugar_wanted",
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "complexion": {
          "texture": 75,
          "lines": 90
        },
        "hairStyle": "bun",
        "hair": "#b9b3ab",
        "skin": "#e3b08c",
        "iris": "grey",
        "build": "broad",
        "height": 156,
        "face": {
          "length": -18,
          "cheeks": 34,
          "jaw": 24,
          "chin": -6,
          "size": -16,
          "tilt": -26,
          "brow": -12,
          "noseWidth": 26,
          "noseDepth": 18,
          "mouth": 4,
          "lips": -30
        },
        "jacket": "sheepskin vest",
        "top": "sweater",
        "shirt": "#6e2f3a",
        "bottom": "skirt",
        "trousers": "#2b2a33",
        "footwear": "boots",
        "shoes": "#141111",
        "hat": "headscarf",
        "hatColour": "#8a3a2e",
        "jacketColour": "#4a3020"
      },
      "talk": [
        {
          "id": "L1",
          "says": "Nu dormi? Slava Domnului, că de cinci minute sun la ușă.",
          "replies": [
            {
              "says": "Ce s-a întîmplat?",
              "to": "L2",
              "sound": "player-ce-s-a-intimplat.mp3"
            },
            {
              "says": "Dormeam, tanti Liuba.",
              "to": "L3",
              "sound": "player-dormeam-tanti-liuba.mp3"
            }
          ],
          "next": "L2",
          "tone": "whispering, tender",
          "sound": "tanti-liuba-nu-dormi-slava-domnului-ca-de-cinci-mi.mp3"
        },
        {
          "id": "L3",
          "says": "Ajunge, puiule. Deja-i cinci.",
          "replies": [
            {
              "says": "Ce s-a întîmplat?",
              "to": "L2",
              "sound": "player-ce-s-a-intimplat.mp3"
            }
          ],
          "tone": "tenderly, calm",
          "sound": "tanti-liuba-ajunge-puiule-deja-i-cinci.mp3"
        },
        {
          "id": "L2",
          "says": "Iurii mi-a zis că azi zahăr nu-i. Eu nici n-am întrebat. Singur mi-a zis. Înțelegi?",
          "replies": [
            {
              "says": "Dacă nu-i, de ce mă trezești?",
              "to": "L4",
              "sound": "player-daca-nu-i-de-ce-ma-trezesti.mp3"
            },
            {
              "says": "Va să zică, este.",
              "to": "L5",
              "sound": "player-va-sa-zica-este.mp3"
            }
          ],
          "next": "L5",
          "tone": "conspiratorial, whispering",
          "sound": "tanti-liuba-iurii-mi-a-zis-ca-azi-zahar-nu-i-eu-nic.mp3"
        },
        {
          "id": "L4",
          "says": "Cînd nu-i, nu vorbește nimeni. Cînd este, ți se zice la ureche că nu-i.",
          "replies": [
            {
              "says": "Va să zică, este.",
              "to": "L5",
              "sound": "player-va-sa-zica-este.mp3"
            }
          ],
          "tone": "calm, patient, as to a child",
          "sound": "tanti-liuba-cind-nu-i-nu-vorbeste-nimeni-cind-este.mp3"
        },
        {
          "id": "L5",
          "says": "Băietu’ vine de Anu’ Nou, și vreau să-i fac babă neagră. Acolo intră două pahare de zahăr. Eu am o linguriță.",
          "replies": [
            {
              "says": "Da’ mata nu mergi?",
              "to": "L6",
              "sound": "player-da-mata-nu-mergi.mp3"
            },
            {
              "says": "Mă duc eu.",
              "to": "L7",
              "sound": "player-ma-duc-eu.mp3"
            }
          ],
          "next": "L7",
          "tone": "happy, then practical",
          "sound": "tanti-liuba-baietu-vine-de-anu-nou-si-vreau-sa-i.mp3"
        },
        {
          "id": "L6",
          "says": "Genunchii iștia nu-s de stat. Vin și eu pe urmă, să văd dacă trăiești.",
          "replies": [
            {
              "says": "Mă duc eu.",
              "to": "L7",
              "sound": "player-ma-duc-eu.mp3"
            }
          ],
          "tone": "weary, rubbing her knee",
          "sound": "tanti-liuba-genunchii-istia-nu-s-de-stat-vin-si-eu.mp3"
        },
        {
          "id": "L7",
          "says": "Na sumca. Din asta nu se vede nică. Banii-s în batistă. Nu-i număra, că i-am numărat eu.",
          "replies": [
            {
              "says": "Și dacă mă întreabă cineva ce duc?",
              "to": "L8",
              "sound": "player-si-daca-ma-intreaba-cineva-ce-duc.mp3"
            },
            {
              "says": "Cît să iau?",
              "to": "L9",
              "sound": "player-cit-sa-iau.mp3"
            }
          ],
          "tone": "matter-of-fact, handing things over",
          "sound": "tanti-liuba-na-sumca-din-asta-nu-se-vede-nica-bani.mp3"
        },
        {
          "id": "L8",
          "says": "Cartoafe. Tăți duc cartoafe.",
          "replies": [
            {
              "says": "Cartoafe. Poneal.",
              "set": "sugar_wanted",
              "sound": "player-cartoafe-poneal.mp3"
            }
          ],
          "tone": "deadpan, instantly",
          "sound": "tanti-liuba-cartoafe-tati-duc-cartoafe.mp3"
        },
        {
          "id": "L9",
          "says": "Cît dau. Numai să nu-ți pierzi rîndu’.",
          "replies": [
            {
              "says": "Nu-l pierd.",
              "set": "sugar_wanted",
              "sound": "player-nu-l-pierd.mp3"
            }
          ],
          "tone": "stern, firmly",
          "sound": "tanti-liuba-cit-dau-numai-sa-nu-ti-pierzi-rindu.mp3"
        }
      ],
      "act": "cross",
      "voice": "SiPrAOfj9lsJNCulPAR3"
    },
    {
      "id": "19",
      "chapter": 2,
      "name": "Marcel",
      "x": -26.4,
      "z": -9.4,
      "turn": 2.4,
      "look": {
        "hairStyle": "side part",
        "hair": "#dcb46e",
        "beard": "shadow",
        "skin": "#e8bf9f",
        "iris": "blue",
        "build": "broad",
        "height": 177,
        "face": {
          "length": -14,
          "cheeks": 30,
          "jaw": 10,
          "chin": -4,
          "size": 6,
          "tilt": 12,
          "brow": 18,
          "noseWidth": 10,
          "noseDepth": -6,
          "mouth": 26,
          "lips": 8
        },
        "jacket": "tracksuit",
        "jacketColour": "#2d5a3c",
        "top": "tee",
        "shirt": "#b9b19c",
        "bottom": "jeans",
        "trousers": "#37424f",
        "footwear": "sneakers",
        "shoes": "#cfc9ba",
        "hat": "beanie",
        "hatColour": "#6e1f2c"
      },
      "talk": [
        {
          "id": "A1",
          "says": "Ăi! Și tu ai ieșit la aer?",
          "replies": [
            {
              "says": "Cine-i ultimul?",
              "to": "A2",
              "sound": "player-cine-i-ultimul.mp3"
            },
            {
              "says": "La cinci dimineața?",
              "to": "A3",
              "sound": "player-la-cinci-dimineata.mp3"
            }
          ],
          "next": "A4",
          "tone": "cheerful, far too cheerful",
          "sound": "marcel-ai-si-tu-ai-iesit-la-aer.mp3"
        },
        {
          "id": "A2",
          "says": "Șșș! Care ultimu’? Aici nu-i nici un rînd. Rînd înseamnă că dau ceva.",
          "replies": [
            {
              "says": "Da’ mata ce faci aici?",
              "to": "A3",
              "sound": "player-da-mata-ce-faci-aici.mp3"
            },
            {
              "says": "Și după cine nu stai?",
              "to": "A4",
              "sound": "player-si-dupa-cine-nu-stai.mp3"
            }
          ],
          "tone": "startled, hushing",
          "sound": "marcel-sss-care-ultimu-aici-nu-i-nici-un-rin.mp3"
        },
        {
          "id": "A3",
          "says": "Iau aer. De la patru. Aeru’ cel bun se ia repede.",
          "replies": [
            {
              "says": "Și după cine nu stai?",
              "to": "A4",
              "sound": "player-si-dupa-cine-nu-stai.mp3"
            },
            {
              "says": "Respiră, nu te încurc.",
              "sound": "player-respira-nu-te-incurc.mp3"
            }
          ],
          "tone": "proud, dignified",
          "sound": "marcel-iau-aer-de-la-patru-aeru-cel-bun-se-i.mp3"
        },
        {
          "id": "A4",
          "says": "Nu stau după una cu basma verde. S-a dus pe-o minută, de un ceas.",
          "replies": [
            {
              "says": "Da’ ultimul cine nu-i?",
              "to": "A5",
              "sound": "player-da-ultimul-cine-nu-i.mp3"
            },
            {
              "says": "Spasibo, Marcel.",
              "sound": "player-spasibo-marcel.mp3"
            }
          ],
          "next": "A5",
          "tone": "conspiratorial, quietly, very fast",
          "sound": "marcel-nu-stau-dupa-una-cu-basma-verde-s-a-dus.mp3"
        },
        {
          "id": "A5",
          "says": "Cela cu ceasu’, de sub bec. Da’ eu nu ți-am zis nică.",
          "replies": [
            {
              "says": "Spasibo, Marcel.",
              "sound": "player-spasibo-marcel.mp3"
            }
          ],
          "tone": "conspiratorial, whispering",
          "sound": "marcel-cela-cu-ceasu-de-sub-bec-da-eu-nu-ti.mp3"
        },
        {
          "id": "J1",
          "says": "S-a mișcat perdeaua.",
          "replies": [],
          "tone": "nervous, whispering",
          "sound": "marcel-s-a-miscat-perdeaua.mp3"
        },
        {
          "id": "J4",
          "says": "S-A DESCHIS!",
          "replies": [],
          "tone": "excited, at the top of his voice",
          "sound": "marcel-s-a-deschis.mp3"
        }
      ],
      "act": "pockets",
      "voice": "uDtgx2yETLvuBvy8O70B"
    },
    {
      "id": "20",
      "chapter": 2,
      "name": "Tanti Valentina",
      "x": -30.6,
      "z": -7.6,
      "turn": 0.6,
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "hairStyle": "fringe",
        "hair": "#a5652e",
        "skin": "#e3b08c",
        "iris": "brown",
        "build": "broad",
        "height": 163,
        "face": {
          "length": -22,
          "cheeks": 28,
          "jaw": 20,
          "chin": 14,
          "size": -6,
          "tilt": -8,
          "brow": -24,
          "noseWidth": 14,
          "noseDepth": 6,
          "mouth": 8,
          "lips": -10
        },
        "complexion": {
          "lines": 55
        },
        "jacket": "housecoat",
        "top": "sweater",
        "shirt": "#8a6a2e",
        "bottom": "plaid skirt",
        "trousers": "#31513f",
        "footwear": "sneakers",
        "shoes": "#cfc9ba",
        "jacketColour": "#3a4a7a"
      },
      "talk": [
        {
          "id": "A6",
          "says": "Nu te băga. Număr.",
          "replies": [
            {
              "says": "Ce numeri, dacă nu-i rînd?",
              "to": "A7",
              "sound": "player-ce-numeri-daca-nu-i-rind.mp3"
            },
            {
              "says": "Cine-i ultimul?",
              "to": "A8",
              "sound": "player-cine-i-ultimul.mp3"
            }
          ],
          "next": "A8",
          "tone": "impatient, counting under her breath",
          "sound": "tanti-valentina-nu-te-baga-numar.mp3"
        },
        {
          "id": "A7",
          "says": "Oamenii care nu stau la rînd. Îs mulți.",
          "replies": [
            {
              "says": "Cine-i ultimul?",
              "to": "A8",
              "sound": "player-cine-i-ultimul.mp3"
            }
          ],
          "tone": "stern",
          "sound": "tanti-valentina-oamenii-care-nu-stau-la-rind-is-multi.mp3"
        },
        {
          "id": "A8",
          "says": "Nu știu. Eu îs a doua. După mine-i sumca mea. După sumcă era unu’ cu căciulă de iepure. S-a dus pe-o minută.",
          "replies": [
            {
              "says": "Sumca stă la rînd?",
              "to": "A9",
              "sound": "player-sumca-sta-la-rind.mp3"
            },
            {
              "says": "Mersi, tanti Valentina.",
              "sound": "player-mersi-tanti-valentina.mp3"
            }
          ],
          "tone": "matter-of-fact, precise",
          "sound": "tanti-valentina-nu-stiu-eu-is-a-doua-dupa-mine-i-sumca.mp3"
        },
        {
          "id": "A9",
          "says": "De la patru. Și nu se duce pe-o minută, ca alții.",
          "replies": [
            {
              "says": "Și-i dau și ei?",
              "to": "A10",
              "sound": "player-si-i-dau-si-ei.mp3"
            }
          ],
          "tone": "calm",
          "sound": "tanti-valentina-de-la-patru-si-nu-se-duce-pe-o-minuta.mp3"
        },
        {
          "id": "A10",
          "says": "Da’ de ce nu? Îi mai serioasă ca mulți oameni.",
          "replies": [
            {
              "says": "Și asta-i drept.",
              "sound": "player-si-asta-i-drept-2.mp3"
            }
          ],
          "tone": "calm, unshaken",
          "sound": "tanti-valentina-da-de-ce-nu-ii-mai-serioasa-ca-multi-o.mp3"
        }
      ],
      "act": "stand",
      "voice": "neZC2DQ42NvDV1SyoMxN"
    },
    {
      "id": "21",
      "chapter": 2,
      "name": "Moș Grigore",
      "x": -30.6,
      "z": -12.3,
      "turn": -2.6,
      "look": {
        "complexion": {
          "texture": 75,
          "lines": 90
        },
        "hairStyle": "side part",
        "hair": "#b9b3ab",
        "beard": "clean",
        "skin": "#e3b08c",
        "iris": "blue",
        "build": "classic",
        "height": 171,
        "face": {
          "length": 30,
          "cheeks": -20,
          "jaw": 4,
          "chin": 20,
          "size": -20,
          "tilt": -22,
          "brow": -30,
          "noseWidth": 22,
          "noseDepth": 44,
          "mouth": 0,
          "lips": -34
        },
        "jacket": "coat",
        "jacketColour": "#4a3b30",
        "top": "shirt",
        "shirt": "#b9b19c",
        "bottom": "trousers",
        "trousers": "#23262d",
        "footwear": "shoes",
        "shoes": "#141111",
        "hat": "cushma",
        "hatColour": "#33302c"
      },
      "talk": [
        {
          "id": "A11",
          "says": "Rînd nu-i. Da’ eu îl țin.",
          "replies": [
            {
              "says": "Și cine-i ultimul?",
              "to": "A12",
              "sound": "player-si-cine-i-ultimul.mp3"
            },
            {
              "says": "De mult îl ții?",
              "to": "A13",
              "sound": "player-de-mult-il-tii.mp3"
            }
          ],
          "next": "A12",
          "tone": "proud, official",
          "sound": "mos-grigore-rind-nu-i-da-eu-il-tin.mp3"
        },
        {
          "id": "A13",
          "says": "Din șaptezeci și doi. Atunci era pentru covoare. Covoru’ îl am și amu.",
          "replies": [
            {
              "says": "Și cine-i ultimul?",
              "to": "A12",
              "sound": "player-si-cine-i-ultimul.mp3"
            }
          ],
          "tone": "proud",
          "sound": "mos-grigore-din-saptezeci-si-doi-atunci-era-pentru.mp3"
        },
        {
          "id": "A12",
          "says": "În caiet scrie: „unu’ supărat”. Caută-l.",
          "replies": [
            {
              "says": "Aici tăți îs supărați.",
              "to": "A14",
              "sound": "player-aici-tati-is-suparati.mp3"
            },
            {
              "says": "Îl caut.",
              "sound": "player-il-caut.mp3"
            }
          ],
          "tone": "thoughtful, leafing through a notebook",
          "sound": "mos-grigore-in-caiet-scrie-unu-suparat-cauta-l.mp3"
        },
        {
          "id": "A14",
          "says": "Vot. De asta-i și greu.",
          "replies": [
            {
              "says": "Îl caut.",
              "sound": "player-il-caut.mp3"
            }
          ],
          "tone": "content, approving",
          "sound": "mos-grigore-vot-de-asta-i-si-greu.mp3"
        },
        {
          "id": "J2",
          "says": "Fără îmbulzeală! Intrăm cum am stat!",
          "replies": [],
          "tone": "stern, official, loud",
          "sound": "mos-grigore-fara-imbulzeala-intram-cum-am-stat.mp3"
        }
      ],
      "act": "stand",
      "voice": "2V7k6GOisfFlHlBdz8ec"
    },
    {
      "id": "22",
      "chapter": 2,
      "name": "Sandu",
      "x": 37.7,
      "z": 20.6,
      "turn": 1.57,
      "look": {
        "hairStyle": "buzz",
        "hair": "#5a3a24",
        "beard": "stubble",
        "skin": "#c98d64",
        "iris": "brown",
        "build": "classic",
        "height": 176,
        "face": {
          "length": -8,
          "cheeks": 12,
          "jaw": 26,
          "chin": 14,
          "size": -14,
          "tilt": -6,
          "brow": -28,
          "noseWidth": 20,
          "noseDepth": 16,
          "mouth": 10,
          "lips": -6
        },
        "jacket": "tracksuit",
        "jacketColour": "#26407c",
        "top": "sailor",
        "shirt": "#33343c",
        "bottom": "track pants",
        "trousers": "#1c2b45",
        "footwear": "sneakers",
        "shoes": "#d8d3c6",
        "hat": "flat cap",
        "hatColour": "#4e4a3f"
      },
      "talk": [
        {
          "id": "A15",
          "says": "Da’ ce dau aici?",
          "replies": [
            {
              "says": "Nu știu. Tu de cînd stai?",
              "to": "A16",
              "sound": "player-nu-stiu-tu-de-cind-stai.mp3"
            },
            {
              "says": "Nu dau nică.",
              "to": "A17",
              "sound": "player-nu-dau-nica.mp3"
            }
          ],
          "next": "A16",
          "tone": "calm",
          "sound": "sandu-da-ce-dau-aici.mp3"
        },
        {
          "id": "A16",
          "says": "Eu nu stau la rînd. Eu stau aici. Rîndu’ vine pe urmă.",
          "replies": [
            {
              "says": "Șezi, nu te scula.",
              "sound": "player-sezi-nu-te-scula.mp3"
            }
          ],
          "tone": "calm",
          "sound": "sandu-eu-nu-stau-la-rind-eu-stau-aici-rindu.mp3"
        },
        {
          "id": "A17",
          "says": "Atunci mai stau. Cînd nu dau nică, îi ceva bun.",
          "replies": [
            {
              "says": "Șezi, nu te scula.",
              "sound": "player-sezi-nu-te-scula.mp3"
            }
          ],
          "tone": "thoughtful, calm",
          "sound": "sandu-atunci-mai-stau-cind-nu-dau-nica-ii-ce.mp3"
        }
      ],
      "act": "squat",
      "voice": "5asM3ZxsegvXfXI5vqKQ"
    },
    {
      "id": "23",
      "chapter": 2,
      "name": "Andrei",
      "x": -31.9,
      "z": -10.3,
      "turn": -1.9,
      "look": {
        "hairStyle": "curls",
        "hair": "#281f20",
        "beard": "clean",
        "skin": "#e3b08c",
        "iris": "brown",
        "build": "lean",
        "height": 180,
        "face": {
          "length": 8,
          "cheeks": -6,
          "jaw": -18,
          "chin": 4,
          "size": 14,
          "tilt": 6,
          "brow": 10,
          "noseWidth": -10,
          "noseDepth": 12,
          "mouth": 4,
          "lips": 14
        },
        "jacket": "leather",
        "jacketColour": "#1c1816",
        "top": "shirt",
        "shirt": "#b9b19c",
        "bottom": "trousers",
        "trousers": "#23262d",
        "footwear": "shoes",
        "shoes": "#141111"
      },
      "talk": [
        {
          "id": "A18",
          "says": "Dacă vine una blondă și întreabă, eu de-abia am ajuns.",
          "replies": [
            {
              "says": "Da’ de cînd stai?",
              "to": "A20",
              "sound": "player-da-de-cind-stai.mp3"
            },
            {
              "says": "Cine-i ultimul?",
              "to": "A19",
              "sound": "player-cine-i-ultimul.mp3"
            }
          ],
          "next": "A19",
          "tone": "nervous, freezing",
          "sound": "andrei-daca-vine-una-blonda-si-intreaba-eu-de.mp3"
        },
        {
          "id": "A20",
          "says": "De la patru. Mi-a scris pe mînă unde să vin. Da’ eu m-am spălat pe cap, și s-a șters.",
          "replies": [
            {
              "says": "Cine-i ultimul?",
              "to": "A19",
              "sound": "player-cine-i-ultimul.mp3"
            }
          ],
          "tone": "ashamed",
          "sound": "andrei-de-la-patru-mi-a-scris-pe-mina-unde-sa.mp3"
        },
        {
          "id": "A19",
          "says": "Eu. Înaintea mea tușea cineva. S-a dus pe-o minută. Îl aud și amu.",
          "replies": [
            {
              "says": "Atunci eu îs după tine.",
              "to": "A21",
              "set": "in_line",
              "if": "sugar_wanted",
              "sound": "player-atunci-eu-is-dupa-tine.mp3"
            }
          ],
          "tone": "calm, simply",
          "sound": "andrei-eu-inaintea-mea-tusea-cineva-s-a-dus-p.mp3"
        },
        {
          "id": "A21",
          "says": "Ce frumos ai zis. Am să-i zic și eu așa.",
          "replies": [
            {
              "says": "Ei zi-i altceva.",
              "sound": "player-ei-zi-i-altceva.mp3"
            }
          ],
          "if": "in_line",
          "next": "A18",
          "tone": "moved, struck by it",
          "sound": "andrei-ce-frumos-ai-zis-am-sa-i-zic-si-eu-asa.mp3"
        }
      ],
      "act": "watch",
      "voice": "ANRS3e9rxJEXUpOhaPDb"
    },
    {
      "id": "24",
      "chapter": 2,
      "name": "Ira",
      "x": 20.6,
      "z": 43.5,
      "turn": 2.08,
      "if": "!in_line",
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "skin": "#e3b08c",
        "hairStyle": "long",
        "hair": "#c39a5c",
        "iris": "grey",
        "height": 170,
        "face": {
          "length": 24,
          "cheeks": 30,
          "jaw": -34,
          "chin": 10,
          "spacing": -8,
          "size": 10,
          "tilt": 22,
          "brow": 14,
          "noseWidth": -24,
          "noseDepth": 12,
          "mouth": 10,
          "lips": 26
        },
        "jacket": "leather",
        "jacketColour": "#9a6526",
        "top": "turtleneck",
        "shirt": "#b9b19c",
        "bottom": "plaid skirt",
        "trousers": "#7a2a22",
        "footwear": "boots",
        "shoes": "#5a3420"
      },
      "act": "watch",
      "voice": "znn3xedzq0kO6JXbSRB6"
    },
    {
      "id": "25",
      "chapter": 2,
      "name": "Ira",
      "x": -33.1,
      "z": -9.2,
      "turn": -2.2,
      "if": "in_line",
      "way": [
        {
          "x": 20.9,
          "z": 41.4
        },
        {
          "x": 17,
          "z": 22
        },
        {
          "x": 4,
          "z": 3
        },
        {
          "x": -24,
          "z": -6
        },
        {
          "x": -33.5,
          "z": -7
        }
      ],
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "skin": "#e3b08c",
        "hairStyle": "long",
        "hair": "#c39a5c",
        "iris": "grey",
        "height": 170,
        "face": {
          "length": 24,
          "cheeks": 30,
          "jaw": -34,
          "chin": 10,
          "spacing": -8,
          "size": 10,
          "tilt": 22,
          "brow": 14,
          "noseWidth": -24,
          "noseDepth": 12,
          "mouth": 10,
          "lips": 26
        },
        "jacket": "leather",
        "jacketColour": "#9a6526",
        "top": "turtleneck",
        "shirt": "#b9b19c",
        "bottom": "plaid skirt",
        "trousers": "#7a2a22",
        "footwear": "boots",
        "shoes": "#5a3420"
      },
      "talk": [
        {
          "id": "R1",
          "says": "La ostanofcă nu-i! Da’ eu i-am scris pe mînă unde să vină! Uf. Cine-i ultimul?",
          "replies": [
            {
              "says": "Eu.",
              "to": "R2",
              "sound": "player-eu.mp3"
            },
            {
              "says": "Care rînd?",
              "to": "R3",
              "sound": "player-care-rind.mp3"
            }
          ],
          "next": "R2",
          "tone": "annoyed, out of breath",
          "sound": "ira-la-ostanofca-nu-i-da-eu-i-am-scris-pe.mp3"
        },
        {
          "id": "R3",
          "says": "Nu-i? Atunci eu îs prima.",
          "replies": [
            {
              "says": "Stai, stai. Eu îs ultimul.",
              "to": "R2",
              "sound": "player-stai-stai-eu-is-ultimul.mp3"
            }
          ],
          "tone": "cheerful, brightly",
          "sound": "ira-nu-i-atunci-eu-is-prima.mp3"
        },
        {
          "id": "R2",
          "says": "Iaca-l, duracu’! Pot să stau cu dînsu’?",
          "replies": [
            {
              "says": "Stai cu dînsu’. Da’ la rînd ești după mine.",
              "to": "R4",
              "set": "ira_behind",
              "if": "!ira_ahead",
              "sound": "player-stai-cu-dinsu-da-la-rind-esti-dupa-mi.mp3"
            },
            {
              "says": "Treci înainte.",
              "to": "R5",
              "set": "ira_ahead",
              "if": "!ira_behind",
              "sound": "player-treci-inainte.mp3"
            }
          ],
          "tone": "surprised, delighted",
          "sound": "ira-iaca-l-duracu-pot-sa-stau-cu-dinsu.mp3"
        },
        {
          "id": "R4",
          "says": "Strict. Harașo. Eu numai să-i țin mîinile, că-s vinete.",
          "replies": [
            {
              "says": "Ține-le.",
              "sound": "player-tine-le.mp3"
            }
          ],
          "if": "ira_behind",
          "next": "R1",
          "tone": "courteous, respectful",
          "sound": "ira-strict-haraso-eu-numai-sa-i-tin-miinil.mp3"
        },
        {
          "id": "R5",
          "says": "Mersi! Andrei! De-un ceas te caut!",
          "replies": [
            {
              "says": "Și el te așteaptă de la patru.",
              "sound": "player-si-el-te-asteapta-de-la-patru.mp3"
            }
          ],
          "if": "ira_ahead",
          "next": "R1",
          "tone": "happy, over her shoulder, running",
          "sound": "ira-mersi-andrei-de-un-ceas-te-caut.mp3"
        }
      ],
      "act": "talk",
      "voice": "znn3xedzq0kO6JXbSRB6"
    },
    {
      "id": "26",
      "chapter": 2,
      "name": "Bădia Vasile",
      "x": -18.4,
      "z": -17.75,
      "turn": -3.04,
      "look": {
        "hairStyle": "short",
        "hair": "#b9b3ab",
        "beard": "moustache",
        "skin": "#c98d64",
        "build": "broad",
        "height": 174,
        "face": {
          "length": -12,
          "cheeks": 38,
          "jaw": 52,
          "chin": 18,
          "spacing": 8,
          "size": -46,
          "tilt": -34,
          "brow": -48,
          "noseWidth": 58,
          "noseDepth": 40,
          "mouth": 18,
          "lips": -40
        },
        "shape": {
          "waist": 12
        },
        "complexion": {
          "texture": 80,
          "lines": 90
        },
        "jacket": "quilted",
        "top": "sailor",
        "shirt": "#26364a",
        "bottom": "trousers",
        "trousers": "#3b4350",
        "footwear": "boots",
        "shoes": "#1c1815",
        "jacketColour": "#4c5238",
        "hat": "ushanka"
      },
      "act": "hips",
      "voice": "OlBp4oyr3FBAGEAtJOnU"
    },
    {
      "id": "27",
      "chapter": 2,
      "name": "Vitalik",
      "x": -26.8,
      "z": -7.2,
      "turn": 1.2,
      "if": "eight",
      "look": {
        "hairStyle": "mullet",
        "hair": "#a5652e",
        "beard": "moustache",
        "skin": "#e3b08c",
        "iris": "green",
        "build": "lean",
        "height": 184,
        "face": {
          "length": 24,
          "cheeks": -10,
          "jaw": -6,
          "chin": 20,
          "size": 4,
          "tilt": 4,
          "brow": -8,
          "noseWidth": -6,
          "noseDepth": 20,
          "mouth": 16,
          "lips": 2
        },
        "jacket": "denim",
        "jacketColour": "#7d8790",
        "top": "checked shirt",
        "shirt": "#7a3b30",
        "bottom": "camouflage",
        "trousers": "#4c5238",
        "footwear": "boots",
        "shoes": "#141111"
      },
      "act": "pockets",
      "voice": "zCILCMwOsMNLnHI2W9lY"
    },
    {
      "id": "28",
      "chapter": 2,
      "name": "Natașa",
      "x": 35.8,
      "z": 26.6,
      "turn": 0.6,
      "if": "eight",
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "skin": "#e3b08c",
        "hairStyle": "bob",
        "hair": "#281f20",
        "iris": "brown",
        "height": 166,
        "face": {
          "length": -40,
          "cheeks": 46,
          "jaw": 6,
          "chin": -20,
          "spacing": 22,
          "size": 20,
          "tilt": -14,
          "brow": 20,
          "noseWidth": 18,
          "noseDepth": -30,
          "mouth": -8,
          "lips": 34
        },
        "jacket": "coat",
        "jacketColour": "#5a2230",
        "top": "turtleneck",
        "shirt": "#33343c",
        "bottom": "skirt",
        "trousers": "#1d1a1c",
        "footwear": "boots",
        "shoes": "#141111",
        "hat": "beret",
        "hatColour": "#1d1a1c"
      },
      "act": "smoke",
      "voice": "kzOjSddNpacn5uKPKxDC"
    },
    {
      "id": "29",
      "chapter": 2,
      "name": "Lena",
      "x": 36.9,
      "z": 26.8,
      "turn": 0.9,
      "if": "eight",
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "skin": "#e3b08c",
        "hairStyle": "fringe",
        "hair": "#5a3a24",
        "height": 173,
        "face": {
          "length": 36,
          "cheeks": -18,
          "jaw": 14,
          "chin": 26,
          "spacing": -18,
          "size": -10,
          "tilt": 6,
          "brow": -10,
          "noseWidth": -6,
          "noseDepth": 44,
          "mouth": 20,
          "lips": -22
        },
        "jacket": "sheepskin",
        "jacketColour": "#7a4a28",
        "top": "cable sweater",
        "shirt": "#b9b19c",
        "bottom": "jeans",
        "trousers": "#38506e",
        "footwear": "boots",
        "shoes": "#2a1c14"
      },
      "act": "seeds",
      "voice": "gCte8DU5EgI3W1KcuLSA"
    },
    {
      "id": "30",
      "chapter": 2,
      "name": "Iurii",
      "x": 42,
      "z": 20.1,
      "turn": 1.57,
      "if": "eight",
      "look": {
        "hairStyle": "crew cut",
        "hair": "#281f20",
        "beard": "moustache",
        "skin": "#c98d64",
        "iris": "brown",
        "build": "broad",
        "height": 173,
        "face": {
          "length": -20,
          "cheeks": 24,
          "jaw": 40,
          "chin": 20,
          "size": -24,
          "tilt": -14,
          "brow": -36,
          "noseWidth": 34,
          "noseDepth": 20,
          "mouth": 12,
          "lips": -14
        },
        "complexion": {
          "texture": 40,
          "lines": 50
        },
        "shape": {
          "waist": 10
        },
        "jacket": "padded",
        "jacketColour": "#33343c",
        "top": "checked shirt",
        "shirt": "#7a3b30",
        "bottom": "jeans",
        "trousers": "#23262d",
        "footwear": "boots",
        "shoes": "#2a1c14",
        "hat": "ushanka",
        "hatColour": "#33343c"
      },
      "talk": [
        {
          "id": "J3",
          "says": "Deschid. Cîte unu’!",
          "replies": [],
          "tone": "gruff, shouting from behind a door",
          "sound": "iurii-deschid-cite-unu.mp3"
        }
      ],
      "act": "stand",
      "voice": "VtIA9MjzkDKATgcPEVAQ"
    }
  ],
  "props": [
    {
      "id": "1",
      "kind": "swings",
      "x": -19,
      "z": 11,
      "turn": 0.35
    },
    {
      "id": "2",
      "kind": "slide",
      "x": -11,
      "z": 15.5,
      "turn": -0.5
    },
    {
      "id": "3",
      "kind": "globe",
      "x": -9,
      "z": 7.6,
      "turn": 0
    },
    {
      "id": "4",
      "kind": "sandpit",
      "x": -15,
      "z": 6.2,
      "turn": 0.2
    },
    {
      "id": "5",
      "kind": "tyres",
      "x": -18,
      "z": 18.6,
      "turn": 0
    },
    {
      "id": "6",
      "kind": "carpet",
      "x": 10,
      "z": 16,
      "turn": 0.25
    },
    {
      "id": "7",
      "kind": "washing",
      "x": 17,
      "z": 29,
      "turn": -0.15
    },
    {
      "id": "8",
      "kind": "bench",
      "x": -7,
      "z": 19.5,
      "turn": 3.142,
      "colour": "#6b4a35"
    },
    {
      "id": "9",
      "kind": "bench",
      "x": 2.5,
      "z": 24,
      "turn": 0.5
    },
    {
      "id": "10",
      "kind": "bench",
      "x": -24,
      "z": 8,
      "turn": 1.571
    },
    {
      "id": "11",
      "kind": "car",
      "x": -17,
      "z": -15.9,
      "turn": 0,
      "colour": "#b9ac8a"
    },
    {
      "id": "12",
      "kind": "car",
      "x": 28.6,
      "z": 31,
      "turn": 1.601,
      "colour": "#7b2119"
    },
    {
      "id": "13",
      "kind": "car",
      "x": -37,
      "z": 34,
      "turn": 1.2,
      "colour": "#53707c"
    },
    {
      "id": "14",
      "kind": "car",
      "x": 12,
      "z": -12.9,
      "turn": 3.142,
      "colour": "#d0cbbb"
    },
    {
      "id": "15",
      "kind": "car",
      "x": -29,
      "z": -15.8,
      "turn": 0.02,
      "colour": "#5c6b45"
    },
    {
      "id": "16",
      "kind": "motor",
      "x": -33.05,
      "z": 34.75,
      "turn": 0.35
    }
  ]
};
