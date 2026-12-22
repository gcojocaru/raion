// Who and what stands in the yard. Written by the editor: npm run dev, then press B.
export default {
  "lore": "Chișinău, a November in the nineties.\nThe light goes out some evenings, usually when there is something good on television.\nThe heating is on “only in the newspaper”.\nThe shop: bread at four, and black only. Sugar on Thursday, but nobody is supposed to know.\nTrolleybus 7 goes to the centre.\nMany have left or talk of leaving: Italy, Moscow, Canada.\nThe letter for Liuba was meant for entrance 3; Galina was looking at entrance 2.\nChapter 1 is over when all four errands are done and Marcel has had the last word.",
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
      "note": "Cliuciu’ îi la mine. Șters. De dus la bădia Vasile, la al doilea podiezd."
    },
    {
      "id": "key_back",
      "name": "Vasile has his key",
      "quest": "Cliuciu’ de 13",
      "note": "S-a pornit din prima. A stins-o pe loc.",
      "ends": true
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
      "note": "Vine băietu’ de Anul Nou. Cu apelsine.",
      "ends": true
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
      "id": "yard_known",
      "name": "Every errand is finished (sets itself)",
      "note": "Tăte-s gata. Marcel vrea să zică ceva. Marcel tătdeauna vrea să zică ceva."
    },
    {
      "id": "chapter_one",
      "name": "Chapter 1 is over"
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
        "shoes": "#cfc9ba"
      },
      "talk": [
        {
          "id": "1",
          "says": "Ăi! Încoa! Da’ eu credeam că te-ai dus în Italia, ca tăți.",
          "replies": [
            {
              "says": "Nu, îs tot aici.",
              "to": "2"
            },
            {
              "says": "Cine-i pin ogradă azi?",
              "to": "3"
            },
            {
              "says": "Mai tîrziu, Marcel."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-02-05-iulian-engaging-natural-pvc-s.mp3"
        },
        {
          "id": "2",
          "says": "Harașo. Trebuie să rămînă și aici cineva, să se plîngă.",
          "replies": [
            {
              "says": "Cine-i pin ogradă azi?",
              "to": "3"
            },
            {
              "says": "Mă strădui."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-03-52-iulian-engaging-natural-pvc-s.mp3"
        },
        {
          "id": "3",
          "says": "Da ca de obicei. Bădia Vasile îi la al doilea podiezd, se sfădește cu mașina. Fetele-s la magazin, au sobranie. Și mai îi un biet băiet la ostanofcă, stă acolo de la amiază.",
          "replies": [
            {
              "says": "Da’ ce are mașina?",
              "to": "4",
              "set": "key_heard"
            },
            {
              "says": "Care băiet?",
              "to": "5",
              "set": "andrei_heard"
            },
            {
              "says": "Spasibo, Marcel."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-04-36-iulian-engaging-natural-pvc-s.mp3"
        },
        {
          "id": "4",
          "says": "Trebuie de desfăcut un bolt. Lu’ bădia Vasile îi trebuie cliuciu’, da’ cliuciu’ îi la Sandu. Sandu-i la garaje, după ploșceadcă.",
          "replies": [
            {
              "says": "Da’ la ostanofcă cine-i?",
              "to": "5",
              "set": "andrei_heard"
            },
            {
              "says": "Mă duc să văd."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-05-15-iulian-engaging-natural-pvc-s.mp3"
        },
        {
          "id": "5",
          "says": "Andrei. Se uită la ceas de parcă ceasu’ îi dator cu bani.",
          "replies": [
            {
              "says": "Da’ mașina ce are?",
              "to": "4",
              "set": "key_heard"
            },
            {
              "says": "Mă duc să văd."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-05-46-iulian-engaging-natural-pvc-s.mp3"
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
              "set": "letter_heard"
            },
            {
              "says": "Da’ Valentina ce-a pierdut?",
              "to": "8",
              "if": "!pillowcase_told",
              "set": "pillowcase_lost"
            },
            {
              "says": "Da’ la ostanofcă cine-i?",
              "to": "5",
              "if": "!ira_told",
              "set": "andrei_heard"
            },
            {
              "says": "Mai tîrziu, Marcel."
            }
          ]
        },
        {
          "id": "7",
          "says": "Pe cineva cu o scrisoare de la Moscova. În podiezdu’ doi nu-i. Du-te, pînă nu-i îngheață degetu’ pe sonerie.",
          "replies": [
            {
              "says": "Da’ Valentina ce-a pierdut?",
              "to": "8",
              "if": "!pillowcase_told",
              "set": "pillowcase_lost"
            },
            {
              "says": "Mă duc să văd."
            }
          ]
        },
        {
          "id": "8",
          "says": "O navolocică, de la nuntă. Numa’ nu-i zi că ți-am zis eu, că pe urmă numără și oamenii.",
          "replies": [
            {
              "says": "Da’ Galina ce caută?",
              "to": "7",
              "if": "!letter_told",
              "set": "letter_heard"
            },
            {
              "says": "Mă duc să văd."
            }
          ]
        },
        {
          "id": "9",
          "says": "Cliuci, scrisoare, dragoste, navolocică. La primărie pentru atîta dau medalie. Ori pensie, da’ nu pe amîndouă.",
          "if": "yard_known",
          "replies": [
            {
              "says": "Și amu?",
              "to": "10"
            },
            {
              "says": "Mai bine pensie.",
              "to": "10"
            }
          ]
        },
        {
          "id": "10",
          "says": "Amu ești de-ai noștri. Adică o să te caute tăți.",
          "replies": [
            {
              "says": "Mersi, parcă.",
              "set": "chapter_one"
            }
          ]
        },
        {
          "id": "11",
          "says": "Nică nou. Așa arată cînd îi bine.",
          "if": "chapter_one",
          "replies": [
            {
              "says": "Hai, noroc, Marcel."
            }
          ]
        }
      ],
      "act": "wave",
      "notes": "Knows where everybody is, and sends the player to the first errands. Has stayed while others went to Italy."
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
        "jacket": "none",
        "top": "sweater",
        "shirt": "#46503a",
        "bottom": "track pants",
        "trousers": "#1c2b45",
        "footwear": "shoes",
        "shoes": "#1c1815"
      },
      "talk": [
        {
          "id": "1",
          "says": "Unșpe ani s-a pornit în fiecare dimineață. La minus douăzeci s-a pornit! Da’ azi, na, nică.",
          "replies": [
            {
              "says": "Da’ ce are?",
              "to": "2"
            },
            {
              "says": "Poate a obosit, săraca.",
              "to": "3"
            },
            {
              "says": "Succes, bădie."
            }
          ]
        },
        {
          "id": "2",
          "says": "Starteru’. Un bolt. Zece minute de lucru, dacă nu-mi lua Sandu cliuciu’ de 13 în septembrie. Cică „pe-o oră”.",
          "replies": [
            {
              "says": "Las’ că i-l cer eu.",
              "to": "4",
              "set": "key_wanted"
            },
            {
              "says": "Da’ cu altu’ nu merge?",
              "to": "5"
            }
          ]
        },
        {
          "id": "3",
          "says": "Eu am obosit. Ea-i mașină.",
          "replies": [
            {
              "says": "Și totuși, ce are?",
              "to": "2"
            },
            {
              "says": "Și asta-i drept."
            }
          ]
        },
        {
          "id": "4",
          "says": "La garaje îi, șede pe vine, de parcă-i dă statu’ leafă pentru asta. Zi-i că nu-s supărat. Zi-i că am fost supărat în octombrie.",
          "replies": [
            {
              "says": "Acuș vin."
            }
          ]
        },
        {
          "id": "5",
          "says": "Cu cel de 12 strici boltu’, cu cel de 14 îți strici mîna. În viață tăt îi de 13.",
          "replies": [
            {
              "says": "Îl iau eu de la Sandu.",
              "to": "4",
              "set": "key_wanted"
            },
            {
              "says": "O să țin minte."
            }
          ]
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
              "set": "key_back"
            },
            {
              "says": "Unde ziceai că-i Sandu?",
              "to": "4"
            },
            {
              "says": "Încă nu."
            }
          ]
        },
        {
          "id": "7",
          "says": "Ia te uită. L-a și șters. Amu chiar că mă tem pentru dînsu’.",
          "replies": [
            {
              "says": "Și amu se pornește?",
              "to": "8"
            },
            {
              "says": "N-ai pentru ce."
            }
          ]
        },
        {
          "id": "8",
          "says": "Se pornește, ce să facă. Și pe urmă o sting, că benzina-i pentru duminică.",
          "replies": [
            {
              "says": "Atunci pe duminică."
            }
          ]
        },
        {
          "id": "9",
          "says": "Din prima s-a pornit! Să fi auzit cum toarce. Am stins-o pe loc. Benzina-i pentru duminică.",
          "if": "key_back",
          "replies": [
            {
              "says": "Da’ unde te duci mata duminică?",
              "to": "10"
            },
            {
              "says": "Maladeț, bădie."
            }
          ]
        },
        {
          "id": "10",
          "says": "La frate-meu, la Orhei. El are vin, eu am mașină. Vot asta-i familie.",
          "replies": [
            {
              "says": "Salutări din partea mea."
            }
          ]
        }
      ],
      "act": "hips",
      "notes": "His car has started every morning for eleven years, until today. Lent Sandu his 13 key in September and was angry in October. Drives on Sundays only, to his brother in Orhei, who has wine."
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
        "jacket": "none",
        "top": "sweater",
        "shirt": "#6e2f3a",
        "bottom": "skirt",
        "trousers": "#2b2a33",
        "footwear": "shoes",
        "shoes": "#141111"
      },
      "talk": [
        {
          "id": "1",
          "says": "Șezi, puiu’ mamei, șezi. Scameica-i rece, da’-i a noastră.",
          "replies": [
            {
              "says": "Ce mai faci, tanti Liuba?",
              "to": "2"
            },
            {
              "says": "Galina are o scrisoare pentru mata. De la Moscova.",
              "to": "4",
              "if": "letter",
              "set": "letter_told"
            },
            {
              "says": "Trebuie să fug."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-31-18-amalia-romanian-narrator-pvc.mp3"
        },
        {
          "id": "2",
          "says": "Genunchii zic că pînă duminică ninge. Nu m-au mințit niciodată. Pe dînșii să-i întrebe la radio.",
          "replies": [
            {
              "says": "Da’ băietu’ matale ce mai face?",
              "to": "3"
            },
            {
              "says": "Să nu răcești."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-31-54-amalia-romanian-narrator-pvc.mp3"
        },
        {
          "id": "3",
          "says": "La Moscova-i, face case la alții. Scrie și el cînd poate. Din august n-a mai putut.",
          "replies": [
            {
              "says": "Galina are o scrisoare pentru mata. De la Moscova.",
              "to": "4",
              "if": "letter",
              "set": "letter_told"
            },
            {
              "says": "O să scrie.",
              "to": "5"
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-32-48-amalia-romanian-narrator-pvc.mp3"
        },
        {
          "id": "4",
          "says": "De la Moscova? … Nu, nu mă ridica. Lasă-mă oleacă să șed așa. Cît n-am deschis-o, îs numai vești bune.",
          "replies": [
            {
              "says": "Nu te grăbi."
            }
          ]
        },
        {
          "id": "5",
          "says": "Sigur că scrie. De-asta șed aici, nu sus. De aici vezi tu poșta înainte să te vadă ea pe tine.",
          "replies": [
            {
              "says": "Să nu răcești, tanti Liuba."
            }
          ]
        },
        {
          "id": "6",
          "says": "Vine de Anul Nou! Cu poiezdu’, două zile. Întreabă ce să aducă. Zic: pe tine să te aduci. Și apelsine.",
          "if": "letter_told",
          "replies": [
            {
              "says": "Vai, ce bine!",
              "to": "7"
            },
            {
              "says": "Să-mi lași și mie un apelsin.",
              "to": "8"
            }
          ]
        },
        {
          "id": "7",
          "says": "Îmi trebuie făină. Și ouă. Și cineva să coboare masa de pe cerdac. Tu ai mîini bune.",
          "replies": [
            {
              "says": "O cobor eu."
            },
            {
              "says": "De mîini mai vorbim."
            }
          ]
        },
        {
          "id": "8",
          "says": "Tu mi-ai adus vestea, ție-ți dau două.",
          "replies": [
            {
              "says": "Dogovorilisi."
            }
          ]
        }
      ],
      "act": "sit",
      "notes": "Full name Liubov Ceban. Lives at entrance 3. Her son builds houses in Moscow and had not written since August. He is coming for New Year, by train, with oranges. Her knees say it will snow by Sunday."
    },
    {
      "id": "4",
      "name": "Galina, poștărița",
      "x": -11.6,
      "z": -18.7,
      "turn": -0.46,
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
        "jacket": "denim",
        "jacketColour": "#26365a",
        "top": "shirt",
        "shirt": "#8fa3b5",
        "bottom": "jeans",
        "trousers": "#23262d",
        "footwear": "shoes",
        "shoes": "#2a1c14"
      },
      "talk": [
        {
          "id": "1",
          "says": "Șaptezeci și trei? Șaptezeci și opt? Scrie băietu’ ista ca un doctor.",
          "replies": [
            {
              "says": "Da’ pentru cine-i?",
              "to": "2"
            },
            {
              "says": "Nu, succes."
            }
          ]
        },
        {
          "id": "2",
          "says": "Ceban Liubov. De la Moscova. Am sunat la tăte ușile din podiezdu’ ista, și doi m-au întrebat unde li-i pensia.",
          "replies": [
            {
              "says": "Tanti Liuba? Șede pe scameică, la podiezdu’ trei.",
              "to": "3",
              "set": "letter"
            },
            {
              "says": "Habar n-am."
            }
          ]
        },
        {
          "id": "3",
          "says": "La trei! Da’ eu stau la doi, ca proasta. Fă un bine și zi-i, pînă nu se suie sus. Picioarele mele au terminat pe ziua de azi. Restu’ lucrează pînă la cinci.",
          "replies": [
            {
              "says": "Îi zic."
            },
            {
              "says": "Lasă-le să se odihnească."
            }
          ]
        },
        {
          "id": "4",
          "says": "Nu, i-ai zis? Să audă întîi de la un om, pe urmă să vadă plicu’. Că tăți se gîndesc numai la rău.",
          "if": "letter",
          "replies": [
            {
              "says": "Acuș îi zic."
            },
            {
              "says": "Da’ ce, îs vești rele?",
              "to": "5"
            }
          ]
        },
        {
          "id": "5",
          "says": "Eu nu le citesc. Da’ veștile rele vin cu telegrama, și asta-i groasă.",
          "replies": [
            {
              "says": "Nu, atunci îi bine."
            }
          ]
        },
        {
          "id": "6",
          "says": "I-am dat-o. M-a pus să i-o citesc de două ori. A doua oară am plîns amîndouă, așa că nu mă întreba.",
          "if": "letter_told",
          "replies": [
            {
              "says": "Nu întreb."
            },
            {
              "says": "Vine acasă?",
              "to": "7"
            }
          ]
        },
        {
          "id": "7",
          "says": "Cu apelsine. Amu du-te, că mai am unșpe facturi la lumină, și la celea nu plînge nimeni. Numai răcnesc.",
          "replies": [
            {
              "says": "Ține-te, Galina."
            }
          ]
        }
      ],
      "act": "scratch",
      "notes": "The postwoman. Works until five. Never reads the letters, but read Liuba hers aloud, twice."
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
        "top": "sweater",
        "shirt": "#3a3f4a",
        "bottom": "plaid skirt",
        "trousers": "#7a2a22",
        "footwear": "sneakers",
        "shoes": "#d8d3c6"
      },
      "talk": [
        {
          "id": "1",
          "says": "…și i-a dat inelu’ înapoi, drept în troleibuz, de față cu tăți! Oi. Salut.",
          "replies": [
            {
              "says": "Cine, cui?",
              "to": "2"
            },
            {
              "says": "Andrei îngheață la ostanofcă.",
              "to": "3",
              "if": "andrei",
              "set": "ira_told"
            },
            {
              "says": "Nu vă încurc."
            }
          ]
        },
        {
          "id": "2",
          "says": "Nu-i cunoști. Adică îi cunoști. Coroce, eu n-am zis nică.",
          "replies": [
            {
              "says": "Andrei îngheață la ostanofcă.",
              "to": "3",
              "if": "andrei",
              "set": "ira_told"
            },
            {
              "says": "Aștepți pe cineva?",
              "to": "4",
              "if": "!andrei"
            },
            {
              "says": "Da, da, sigur."
            }
          ]
        },
        {
          "id": "3",
          "says": "La ostanofcă?! Eu i-am zis la magazin! De-o oră stau aici și mă gîndesc că a uitat de mine!",
          "replies": [
            {
              "says": "Încă-i acolo. Fugi.",
              "to": "5"
            },
            {
              "says": "Magazin, ostanofcă… se întîmplă.",
              "to": "5"
            }
          ]
        },
        {
          "id": "4",
          "says": "Eu? Nu. Da. Întîrzie, și eu nu mă uit după dînsu’, așa că nici tu nu te uita.",
          "replies": [
            {
              "says": "N-am văzut nică."
            }
          ]
        },
        {
          "id": "5",
          "says": "Tăt, m-am dus. Fetelor, m-am dus! Natașa, restu’ mi-l zici mîine!",
          "replies": [
            {
              "says": "Fugi, fugi."
            }
          ]
        },
        {
          "id": "6",
          "says": "Mă duc, mă duc. Numai să termin vorba.",
          "if": "ira_told",
          "replies": [
            {
              "says": "Da’ el deja-i vînăt, Ira."
            }
          ]
        }
      ],
      "act": "talk",
      "if": "!ira_told",
      "notes": "Meets Andrei today. Fair hair, brown jacket. Said “the shop”; he heard “the stop”. Friend of Natașa and Lena."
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
        "jacket": "leather",
        "jacketColour": "#1a1718",
        "top": "tee",
        "shirt": "#6b1f24",
        "bottom": "skirt",
        "trousers": "#1d1a1c",
        "footwear": "shoes",
        "shoes": "#141111"
      },
      "talk": [
        {
          "id": "1",
          "says": "De luni mă las. Ce te uiți așa? N-am zis de care luni.",
          "replies": [
            {
              "says": "Ce-i nou?",
              "to": "2"
            },
            {
              "says": "Frig azi.",
              "to": "3"
            },
            {
              "says": "Hai, pa."
            }
          ]
        },
        {
          "id": "2",
          "says": "M-a sunat soră-mea din Padova. Are grijă de-o babă acolo. Zice că baba ceea-i mai bună ca a noastră, numai la a noastră să nu-i zic.",
          "replies": [
            {
              "says": "Da’ tu te-ai duce?",
              "to": "4"
            },
            {
              "says": "Eu tac."
            }
          ]
        },
        {
          "id": "3",
          "says": "Îi mai cald ca în casă. Căldura au dat-o, da’ numai în gazetă.",
          "replies": [
            {
              "says": "Da’ în rest, ce-i nou?",
              "to": "2"
            },
            {
              "says": "Vot-vot. Hai, pa."
            }
          ]
        },
        {
          "id": "4",
          "says": "În fiecare seară plec. În fiecare dimineață tăt aici îs. Cineva trebuie s-o asculte pe Ira.",
          "replies": [
            {
              "says": "Asta-i lucru pe-o stafcă întreagă."
            }
          ]
        },
        {
          "id": "5",
          "says": "O oră ne-a tot zis că ei i-i paralel. Da’ ai zis tu o vorbă… i-ai văzut fața?",
          "if": "ira_told",
          "replies": [
            {
              "says": "Și amu?",
              "to": "6"
            },
            {
              "says": "Maladeț fata."
            }
          ]
        },
        {
          "id": "6",
          "says": "Amu eu cu Lena trebuie să găsim despre cine vorbi. Ne gîndim la tine.",
          "replies": [
            {
              "says": "Eu tocmai plecam."
            }
          ]
        }
      ],
      "act": "smoke",
      "notes": "Gives up smoking “on Monday”. Her sister looks after an old woman in Padova. Talks of leaving every evening."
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
        "jacket": "leather",
        "jacketColour": "#4a2c1a",
        "top": "shirt",
        "shirt": "#b9b19c",
        "bottom": "jeans",
        "trousers": "#38506e",
        "footwear": "shoes",
        "shoes": "#2a1c14"
      },
      "talk": [
        {
          "id": "1",
          "says": "Dă palma încoa. Răsărită, bunica o prăjește. De asta la magazin nu găsești.",
          "replies": [
            {
              "says": "Mersi.",
              "to": "2"
            },
            {
              "says": "Nu, că pe urmă nu mă opresc.",
              "to": "3"
            }
          ]
        },
        {
          "id": "2",
          "says": "Cojile în buzunar, dacă se poate. Vînzătoarea are mătură și nu se teme s-o folosească.",
          "replies": [
            {
              "says": "Da’ la magazin îi ceva?",
              "to": "4"
            },
            {
              "says": "Poneal."
            }
          ]
        },
        {
          "id": "3",
          "says": "Nimeni nu se oprește. Așa știi că-i bună.",
          "replies": [
            {
              "says": "Da’ la magazin îi ceva?",
              "to": "4"
            },
            {
              "says": "Hai, pa, Lena."
            }
          ]
        },
        {
          "id": "4",
          "says": "Butîlci. De tăte culorile. Pîine la patru, dacă-l crezi pe Iurii. Iaca-l, lîngă iașcici, se încălzește.",
          "replies": [
            {
              "says": "Îl întreb."
            }
          ]
        }
      ],
      "act": "seeds",
      "notes": "Eats sunflower seeds her grandmother roasts."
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
        "jacket": "denim",
        "jacketColour": "#36465a",
        "top": "sweater",
        "shirt": "#46503a",
        "bottom": "jeans",
        "trousers": "#23262d",
        "footwear": "shoes",
        "shoes": "#2a1c14"
      },
      "talk": [
        {
          "id": "1",
          "says": "Dacă ai venit după pîine: la patru. Dacă ai venit după zahăr: ce zahăr?",
          "replies": [
            {
              "says": "Pîine albă ori neagră?",
              "to": "2"
            },
            {
              "says": "Da’ în iașcici ce-i?",
              "to": "3"
            },
            {
              "says": "Eu numai treceam.",
              "to": "4"
            }
          ]
        },
        {
          "id": "2",
          "says": "Neagră. Alba-i din povești.",
          "replies": [
            {
              "says": "Da’ zahăr?",
              "to": "5"
            },
            {
              "says": "Atunci la patru."
            }
          ]
        },
        {
          "id": "3",
          "says": "Butîlci goale. Cele pline nu stau afară. La noi nică plin nu stă afară.",
          "replies": [
            {
              "says": "Da’ zahăr?",
              "to": "5"
            },
            {
              "says": "Logic."
            }
          ]
        },
        {
          "id": "4",
          "says": "Tăți numai trec. Pe urmă deschid ușa, și-s patruzeci, cu sumci.",
          "replies": [
            {
              "says": "Eu îs fără sumcă."
            },
            {
              "says": "Da’ pîinea-i albă ori neagră?",
              "to": "2"
            }
          ]
        },
        {
          "id": "5",
          "says": "Joi. Da’ nu ți-am zis eu. Și ia o sumcă din care nu se vede că-i pentru zahăr.",
          "replies": [
            {
              "says": "Ce joi? N-am auzit nică."
            }
          ]
        }
      ],
      "act": "warm",
      "notes": "Works at the shop: knows when there is bread and sugar."
    },
    {
      "id": "9",
      "name": "Andrei",
      "x": 19.5,
      "z": 43.3,
      "turn": -2.85,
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
        "bottom": "jeans",
        "trousers": "#37424f",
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
              "to": "2"
            },
            {
              "says": "Merge corect, din păcate.",
              "to": "3"
            },
            {
              "says": "Scuze, mă grăbesc."
            }
          ]
        },
        {
          "id": "2",
          "says": "Pe Ira. Blondă, în curtcă cafenie. A zis „la ostanofcă, la trei”. Șaptele a trecut de atîtea ori, că șoferu’ deja îmi face cu mîna.",
          "replies": [
            {
              "says": "O caut eu.",
              "to": "4",
              "set": "andrei"
            },
            {
              "says": "Poate nu mai vine.",
              "to": "5"
            }
          ]
        },
        {
          "id": "3",
          "says": "De asta mă temeam. Da’ eu, între altele, m-am spălat pe cap. Cu apă rece.",
          "replies": [
            {
              "says": "Da’ pe cine aștepți?",
              "to": "2"
            },
            {
              "says": "Gheroi."
            }
          ]
        },
        {
          "id": "4",
          "says": "Serios? Cearcă la magazin, acolo-s podrugile ei. Numai nu zi că te-am trimis eu. Zi că-s spocoinîi.",
          "replies": [
            {
              "says": "Da, foarte spocoinîi."
            }
          ]
        },
        {
          "id": "5",
          "says": "Vine. Prosto vine încet.",
          "replies": [
            {
              "says": "O caut eu.",
              "to": "4",
              "set": "andrei"
            },
            {
              "says": "Vot așa, ține-te."
            }
          ]
        },
        {
          "id": "6",
          "says": "Nu, ai găsit-o? Nu-mi zice. Ba nu, zi-mi.",
          "if": "andrei",
          "replies": [
            {
              "says": "Încă o caut."
            },
            {
              "says": "Unde s-o caut?",
              "to": "4"
            }
          ]
        }
      ],
      "act": "watch",
      "if": "!ira_told",
      "notes": "Has been waiting for Ira at the stop for an hour; she waited at the shop. Washed his hair in cold water for it. Has a Soviet watch."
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
        "bottom": "jeans",
        "trousers": "#37424f",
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
              "to": "2"
            },
            {
              "says": "Cumpără-i ceva cald.",
              "to": "3"
            }
          ]
        },
        {
          "id": "2",
          "says": "Întreabă-mă cînd mi-oi simți picioarele. Da. Da, a meritat.",
          "replies": [
            {
              "says": "Seară faină la amîndoi."
            }
          ]
        },
        {
          "id": "3",
          "says": "I-am cumpărat bilet. S-au dus tăți banii de vineri, dus-întors.",
          "replies": [
            {
              "says": "Nu, ești bogat."
            }
          ]
        }
      ],
      "act": "pockets",
      "if": "ira_told",
      "notes": "Has been waiting for Ira at the stop for an hour; she waited at the shop. Washed his hair in cold water for it. Has a Soviet watch."
    },
    {
      "id": "11",
      "name": "Ira",
      "x": 20.6,
      "z": 43.5,
      "turn": 2.08,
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
        "top": "sweater",
        "shirt": "#3a3f4a",
        "bottom": "plaid skirt",
        "trousers": "#7a2a22",
        "footwear": "sneakers",
        "shoes": "#d8d3c6"
      },
      "talk": [
        {
          "id": "1",
          "says": "O oră a stat aici! Pe frigu’ ista! Îi durac. Ce, nu-i durac?",
          "replies": [
            {
              "says": "Durac îi.",
              "to": "2"
            },
            {
              "says": "Da’ încotro mergeți?",
              "to": "3"
            }
          ]
        },
        {
          "id": "2",
          "says": "Da, da’ asta numai eu am voie s-o zic.",
          "replies": [
            {
              "says": "Poneal."
            }
          ]
        },
        {
          "id": "3",
          "says": "La kino, în centru. Dacă vine șaptele. Dacă-i lumină. Dacă nu, venim înapoi pe jos, tăt îi fain.",
          "replies": [
            {
              "says": "Distracție plăcută."
            }
          ]
        }
      ],
      "act": "talk",
      "if": "ira_told",
      "notes": "Meets Andrei today. Fair hair, brown jacket. Said “the shop”; he heard “the stop”. Friend of Natașa and Lena."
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
        "jacket": "leather",
        "jacketColour": "#1c1816",
        "top": "shirt",
        "shirt": "#b9b19c",
        "bottom": "jeans",
        "trousers": "#23262d",
        "footwear": "shoes",
        "shoes": "#141111"
      },
      "talk": [
        {
          "id": "1",
          "says": "Aici scrie că la primăvară o să fie mai bine. Și primăvara trecută scria. Tăt cu poza asta.",
          "replies": [
            {
              "says": "Da’ altceva ce mai scrie?",
              "to": "2"
            },
            {
              "says": "Și mata îi crezi?",
              "to": "3"
            },
            {
              "says": "Citește, nu te încurc."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-25-21-leon-ciobanu-nostalgic-and-re.mp3"
        },
        {
          "id": "2",
          "says": "Șah pe ultima pagină, și un om din Bălți care a crescut un bostan de șaizeci de chile. Pe ista îl cred.",
          "replies": [
            {
              "says": "Da’ de ce pe dînsu’?",
              "to": "4"
            },
            {
              "says": "Nu te mai încurc."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-26-25-leon-ciobanu-nostalgic-and-re.mp3"
        },
        {
          "id": "3",
          "says": "Eu cred în vreme și în necroloage. Ce-i la mijloc, judec singur.",
          "replies": [
            {
              "says": "Da’ ceva bun scrie?",
              "to": "2"
            },
            {
              "says": "Înțelept."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-27-36-leon-ciobanu-nostalgic-and-re.mp3"
        },
        {
          "id": "4",
          "says": "Îi poza cu bostanu’.",
          "replies": [
            {
              "says": "Nu, aici n-ai ce zice."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-28-42-leon-ciobanu-nostalgic-and-re.mp3"
        }
      ],
      "act": "sit read",
      "notes": "Reads “Vocea curții”. Believes the weather and the obituaries, and the man from Bălți with a pumpkin of sixty kilos."
    },
    {
      "id": "13",
      "name": "Pavel Ivanovici",
      "x": 11,
      "z": 9.4,
      "turn": -1.42,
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
        "jacket": "none",
        "top": "sweater",
        "shirt": "#4e5a66",
        "bottom": "jeans",
        "trousers": "#37424f",
        "footwear": "shoes",
        "shoes": "#2a1c14"
      },
      "talk": [
        {
          "id": "1",
          "says": "Mestecenii iștia i-am sădit cu clasa a șaptea B, în primăvara lui 1974. Cîte un copac de elev.",
          "replies": [
            {
              "says": "Cîți elevi erau?",
              "to": "2"
            },
            {
              "says": "Ați fost profesor?",
              "to": "3"
            },
            {
              "says": "Mari au crescut.",
              "to": "4"
            }
          ]
        },
        {
          "id": "2",
          "says": "Treizeci și unu. În ogradă au rămas opt copaci. Pe elevi nu-i mai pot număra, îs în cinci țări.",
          "replies": [
            {
              "says": "Vă mai scriu?",
              "to": "5"
            },
            {
              "says": "Opt tot îi ceva."
            }
          ]
        },
        {
          "id": "3",
          "says": "De fizică. Treizeci și șase de ani. La tot raionul i-am explicat ce-i curentul. Amu le explic de ce nu-i.",
          "replies": [
            {
              "says": "Și de ce nu-i?",
              "to": "6"
            },
            {
              "says": "Care copac îi cel mai bun?",
              "to": "4"
            }
          ]
        },
        {
          "id": "4",
          "says": "Cel strîmb îi al lui Sandu. Îl uda cu limonad. Da’ uitați-vă la dînsul: singurul căruia nu i s-a rupt nici o creangă.",
          "replies": [
            {
              "says": "Sandu de la garaje?",
              "to": "7"
            },
            {
              "says": "Seamănă cu dînsu’."
            }
          ]
        },
        {
          "id": "5",
          "says": "De Anul Nou. Unul face poduri în Canada. La poduri i-am pus doi.",
          "replies": [
            {
              "says": "Înseamnă că l-ați învățat bine."
            }
          ]
        },
        {
          "id": "6",
          "says": "Asta nu-i fizică, tinere. Asta-i buhgalterie. Mă iertați, eu la toți le zic „tinere”.",
          "replies": [
            {
              "says": "Seară bună, Pavel Ivanovici."
            }
          ]
        },
        {
          "id": "7",
          "says": "Anume el. Cap are, slava Bogu, numai de s-ar scula o dată în picioare.",
          "replies": [
            {
              "says": "Îi zic să se scoale."
            }
          ]
        }
      ],
      "act": "behind",
      "notes": "Retired physics teacher, thirty-six years. Planted the birches with class 7B in spring 1974: 31 pupils, 8 trees left. Taught Sandu, whose tree is the crooked one. A former pupil builds bridges in Canada."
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
        "jacket": "none",
        "top": "sweater",
        "shirt": "#8a6a2e",
        "bottom": "plaid skirt",
        "trousers": "#31513f",
        "footwear": "sneakers",
        "shoes": "#cfc9ba"
      },
      "talk": [
        {
          "id": "1",
          "says": "Nu pune mîna pe nică. Număr.",
          "replies": [
            {
              "says": "Da’ ce lipsește?",
              "to": "2",
              "set": "pillowcase_lost"
            },
            {
              "says": "Navolocica-i la Sandu. Șterge motoru’ cu dînsa.",
              "to": "4",
              "if": "pillowcase",
              "set": "pillowcase_told"
            },
            {
              "says": "Nu pun, nu pun."
            }
          ]
        },
        {
          "id": "2",
          "says": "O navolocică. Albă, cu floricele albastre. Din complectu’ de la nuntă. Douăzeci și doi de ani, și nici o pată.",
          "replies": [
            {
              "says": "Poate a luat-o vîntu’.",
              "to": "3"
            },
            {
              "says": "N-am văzut nică.",
              "to": "8",
              "if": "pillowcase",
              "set": "pillowcase_quiet"
            },
            {
              "says": "Navolocica-i la Sandu. Șterge motoru’ cu dînsa.",
              "to": "4",
              "if": "pillowcase",
              "set": "pillowcase_told"
            },
            {
              "says": "O să mă uit și eu."
            }
          ]
        },
        {
          "id": "3",
          "says": "Vîntu’ nu ia și cîrligele.",
          "replies": [
            {
              "says": "Și asta-i drept."
            },
            {
              "says": "Mai întreb pin ogradă."
            }
          ]
        },
        {
          "id": "4",
          "says": "MOTORU’?! Da’ eu i-am dat zeamă la băietu’ ista!",
          "replies": [
            {
              "says": "Poate nu știa a cui îi.",
              "to": "5"
            },
            {
              "says": "Eu n-am zis nică."
            }
          ]
        },
        {
          "id": "5",
          "says": "Las’ că amu o să știe. Pînă la primăvară o să știe.",
          "replies": [
            {
              "says": "Săracu’ Sandu."
            }
          ]
        },
        {
          "id": "6",
          "says": "A venit. Stătea cu șapca în mînă și zicea că o spală. Zic: cu ce, cu soliarcă?",
          "if": "pillowcase_told",
          "replies": [
            {
              "says": "Și l-ai iertat?",
              "to": "7"
            },
            {
              "says": "Așa-i trebuie."
            }
          ]
        },
        {
          "id": "7",
          "says": "I-am dat zeamă. Asta-i altceva.",
          "replies": [
            {
              "says": "Da, da, sigur."
            }
          ]
        },
        {
          "id": "8",
          "says": "Da’ de ce te-ai înroșit?",
          "replies": [
            {
              "says": "De frig."
            }
          ]
        },
        {
          "id": "9",
          "says": "Tăt n-o găsesc. Da’ de undeva miroase a soliarcă.",
          "if": "pillowcase_quiet",
          "replies": [
            {
              "says": "De la magazin, poate."
            },
            {
              "says": "Eu nu simt nică."
            }
          ]
        }
      ],
      "act": "cross",
      "notes": "Missing a white pillowcase with blue flowers from her wedding set, twenty-two years old. Gave Sandu soup when he was a boy, and again after this."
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
        "jacket": "tracksuit",
        "jacketColour": "#6e1f2c",
        "top": "tee",
        "shirt": "#b9b19c",
        "bottom": "jeans",
        "trousers": "#566473",
        "footwear": "sneakers",
        "shoes": "#d8d3c6"
      },
      "talk": [
        {
          "id": "1",
          "says": "Șșș. Auzi? Nică. Dau multichi la televizor, am douăzeci de minute.",
          "replies": [
            {
              "says": "Da’ copiii unde-s?",
              "to": "2"
            },
            {
              "says": "Odihnește-te."
            },
            {
              "says": "Și pe urmă?",
              "to": "3"
            }
          ]
        },
        {
          "id": "2",
          "says": "La Valentina acasă, tăți cinci, la un televizor. Cum se stinge lumina, vin fuga deodată, ca hulubii.",
          "replies": [
            {
              "says": "Da’ ce, se stinge în fiecare seară?",
              "to": "4"
            },
            {
              "says": "Atunci tac."
            }
          ]
        },
        {
          "id": "3",
          "says": "Pe urmă unu’ pică de pe glob, unu’ mănîncă nisip, și mama cuiva zice că-i al meu.",
          "replies": [
            {
              "says": "Da’ era al tău?",
              "to": "5"
            },
            {
              "says": "Las’ că mai ai douăzeci de minute."
            }
          ]
        },
        {
          "id": "4",
          "says": "Nu în fiecare. Numai cînd dau ceva bun. Marți era „Santa Barbara”. Tăt blocu’ a zis același cuvînt deodată.",
          "replies": [
            {
              "says": "L-am auzit și eu."
            }
          ]
        },
        {
          "id": "5",
          "says": "Tătdeauna-i al meu.",
          "replies": [
            {
              "says": "Răbdare, Tamara."
            }
          ]
        }
      ],
      "act": "sit seeds",
      "notes": "A mother in the yard. The five children watch cartoons at Valentina’s until the light goes out."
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
        "top": "tee",
        "shirt": "#33343c",
        "bottom": "track pants",
        "trousers": "#1c2b45",
        "footwear": "sneakers",
        "shoes": "#d8d3c6"
      },
      "talk": [
        {
          "id": "1",
          "says": "Îmi stai în lumină. Da’ las’, că oricum nu-i.",
          "replies": [
            {
              "says": "Da’ ce faci?",
              "to": "2"
            },
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted"
            },
            {
              "says": "Șezi, nu te scula."
            }
          ]
        },
        {
          "id": "2",
          "says": "Lucrez. Motoru’ trebuie să se odihnească, și eu mă odihnesc cu dînsu’, să nu-i fie urît.",
          "replies": [
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted"
            },
            {
              "says": "Pavel Ivanovici zice să te scoli în picioare.",
              "to": "3"
            },
            {
              "says": "Greu lucru."
            }
          ]
        },
        {
          "id": "3",
          "says": "Zi-i că-i fizică. Corpu’ care stă, tăt stă. El singur m-a învățat.",
          "replies": [
            {
              "says": "Ar fi mîndru de tine."
            }
          ]
        },
        {
          "id": "4",
          "says": "Stai, a LUI era? Da’ eu mă tot gîndeam a cui îi. Blin, așa cliuci bun. Na. L-am șters, zi-i că l-am șters.",
          "replies": [
            {
              "says": "Îi zic.",
              "set": "key_found"
            }
          ]
        },
        {
          "id": "7",
          "says": "Cineva i-a zis lu’ tanti Valentina de navolocică. Două farfurii de zeamă am mîncat, în picioare.",
          "if": "pillowcase_told",
          "replies": [
            {
              "says": "În picioare? Tu?",
              "to": "8"
            },
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted"
            },
            {
              "says": "Ujas."
            }
          ]
        },
        {
          "id": "8",
          "says": "Vot atît de serios era.",
          "replies": [
            {
              "says": "Odihnește-te, Sandu."
            },
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted"
            }
          ]
        },
        {
          "id": "11",
          "says": "Auzi, tu n-ai văzut nică, da? Nici eu.",
          "if": "pillowcase_quiet",
          "replies": [
            {
              "says": "Da’ ce era de văzut?",
              "to": "12"
            },
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted"
            },
            {
              "says": "Nică."
            }
          ]
        },
        {
          "id": "12",
          "says": "Vot. Maladeț.",
          "replies": [
            {
              "says": "Bădia Vasile își vrea înapoi cliuciu’ de 13.",
              "to": "4",
              "if": "key_wanted"
            },
            {
              "says": "Odihnește-te, Sandu."
            }
          ]
        },
        {
          "id": "5",
          "says": "Da’ el încă-i supărat?",
          "if": "key_found",
          "replies": [
            {
              "says": "A fost în octombrie.",
              "to": "6"
            },
            {
              "says": "Da’ tanti Valentina?",
              "to": "9",
              "if": "pillowcase_told"
            },
            {
              "says": "Da’ navolocica?",
              "to": "11",
              "if": "pillowcase_quiet"
            },
            {
              "says": "Întreabă-l singur."
            }
          ]
        },
        {
          "id": "6",
          "says": "Harașo. În octombrie nu eram acasă.",
          "replies": [
            {
              "says": "Deștept."
            }
          ]
        },
        {
          "id": "9",
          "says": "Două farfurii de zeamă am mîncat. În picioare.",
          "replies": [
            {
              "says": "În picioare? Tu?",
              "to": "10"
            },
            {
              "says": "Ujas."
            }
          ]
        },
        {
          "id": "10",
          "says": "Vot atît de serios era.",
          "replies": [
            {
              "says": "Odihnește-te, Sandu."
            }
          ]
        }
      ],
      "act": "squat smoke",
      "notes": "Spends his days at the garages, squatting by an engine. Was in class 7B with Pavel Ivanovici. Has Vasile’s 13 key without knowing whose it is, and wipes the engine with Valentina’s pillowcase."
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
        "top": "striped shirt",
        "shirt": "#7a3b30",
        "bottom": "jeans",
        "trousers": "#566473",
        "footwear": "sneakers",
        "shoes": "#3d4148"
      },
      "talk": [
        {
          "id": "1",
          "says": "Davai, pentru luni! Luni mă duc la Moscova.",
          "replies": [
            {
              "says": "Da’ ce-o să faci acolo?",
              "to": "2"
            },
            {
              "says": "Și lunea trecută ai zis așa.",
              "to": "3"
            },
            {
              "says": "Drum bun."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-34-39-leon-ciobanu-nostalgic-and-re.mp3"
        },
        {
          "id": "2",
          "says": "La stroikă. Acolo plătesc cu dolari. Aici plătesc cu sfaturi.",
          "replies": [
            {
              "says": "Da’ cu Sandu cine rămîne?",
              "to": "4"
            },
            {
              "says": "Nu, succes."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-35-24-leon-ciobanu-nostalgic-and-re.mp3"
        },
        {
          "id": "3",
          "says": "Lunea trecută nu erau bilete. Lunea cealaltă era nuntă. Eu ce, îs de fier?",
          "replies": [
            {
              "says": "Da’ ce-o să faci la Moscova?",
              "to": "2"
            },
            {
              "says": "Hai, noroc."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-36-39-leon-ciobanu-nostalgic-and-re.mp3"
        },
        {
          "id": "4",
          "says": "Uită-te la dînsu’. Șterge motoru’ cu o navolocică. Cu floricele albastre. Lui nu-i trebuie niancă, lui îi trebuie muzeu.",
          "replies": [
            {
              "says": "Navolocică cu floricele albastre?",
              "to": "5",
              "set": "pillowcase"
            },
            {
              "says": "Se descurcă el."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-38-21-leon-ciobanu-nostalgic-and-re.mp3"
        },
        {
          "id": "5",
          "says": "Intelighent, ce să-i faci. Cică a găsit-o „pe jos”. Cu tăt cu cîrlige.",
          "replies": [
            {
              "says": "Cred că știu a cui îi."
            }
          ],
          "sound": "elevenlabs-2026-12-22t20-39-29-leon-ciobanu-nostalgic-and-re.mp3"
        }
      ],
      "act": "drink",
      "notes": "Leaves for Moscow every Monday, to work in building. Sandu’s friend. Lets slip where the pillowcase is."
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
    }
  ]
};
