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
      "id": "sugar_wanted",
      "name": "Liuba wants sugar",
      "quest": "Zahăru’ lu’ tanti Liuba",
      "note": "De mers la magazin și de găsit capătu’ rîndului. Tanti Liuba vrea zahăr pentru baba neagră, da’ marfă-i numai pentru zece oameni.",
      "gives": "Batista lu’ tanti Liuba. Cu bani și cu nod.",
      "chapter": 2
    },
    {
      "id": "in_line",
      "name": "Has a place in the queue, after Andrei",
      "quest": "Zahăru’ lu’ tanti Liuba",
      "note": "Îs după Andrei, al nouășpelea. Marfă-i pentru zece. La opt deschid.",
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
      "name": "First at the door at eight (sets itself)",
      "chapter": 2
    },
    {
      "id": "tin_lost",
      "name": "Not the first at the door at eight (sets itself)",
      "chapter": 2
    },
    {
      "id": "inside",
      "name": "Inside the shop (sets itself)",
      "quest": "Zahăru’ lu’ tanti Liuba",
      "note": "Am intrat. Moș Grigore are caietu’, și în caiet nu-s.",
      "chapter": 2
    },
    {
      "id": "written",
      "name": "Grigore has written him down",
      "quest": "Zahăru’ lu’ tanti Liuba",
      "note": "Îs în caiet. Amu-i rîndu’ meu la tejghea.",
      "chapter": 2
    },
    {
      "id": "paid",
      "name": "Vasile has paid for his key",
      "lei": 30,
      "chapter": 2
    },
    {
      "id": "left_carpet",
      "name": "Still there at eight, for the first only: Covor (sets itself)",
      "chapter": 2
    },
    {
      "id": "left_tin",
      "name": "Still there at eight, up to place 3: Zgușoncă (sets itself)",
      "chapter": 2
    },
    {
      "id": "left_kilo",
      "name": "Still there at eight, up to place 4: Zahăr (sets itself)",
      "chapter": 2
    },
    {
      "id": "left_thermos",
      "name": "Still there at eight, up to place 5: Termos (sets itself)",
      "chapter": 2
    },
    {
      "id": "left_blanket",
      "name": "Still there at eight, up to place 7: Pled cu tigru (sets itself)",
      "chapter": 2
    },
    {
      "id": "left_cloth",
      "name": "Still there at eight, up to place 8: Cleioncă (sets itself)",
      "chapter": 2
    },
    {
      "id": "left_runner",
      "name": "Still there at eight, up to place 8: Dorojcă (sets itself)",
      "chapter": 2
    },
    {
      "id": "left_glasses",
      "name": "Still there at eight, up to place 10: Două pahare (sets itself)",
      "chapter": 2
    },
    {
      "id": "carpet",
      "name": "Bought the carpet",
      "gives": "Covor de la Ungheni. Locu’ lui îi pe perete, la 79.",
      "chapter": 2,
      "lei": -25
    },
    {
      "id": "kilo",
      "name": "Bought sugar",
      "gives": "Zahăr. Un chil, cîntărit din mînă.",
      "chapter": 2
    },
    {
      "id": "thermos",
      "name": "Bought the thermos",
      "gives": "Termos chinezesc. Locu’ lui îi la geam, la bucătărie.",
      "chapter": 2,
      "lei": -12
    },
    {
      "id": "blanket",
      "name": "Bought the throw with the tiger",
      "gives": "Pled cu tigru. Locu’ lui îi pe divan, în zal.",
      "chapter": 2,
      "lei": -15
    },
    {
      "id": "cloth",
      "name": "Bought the oilcloth",
      "gives": "Cleioncă. Locu’ ei îi pe masa din bucătărie.",
      "chapter": 2,
      "lei": -6
    },
    {
      "id": "runner",
      "name": "Bought the runner",
      "gives": "Dorojcă. Doi metri. Locu’ ei îi în coridor.",
      "chapter": 2,
      "lei": -8
    },
    {
      "id": "glasses",
      "name": "Bought two tea glasses",
      "gives": "Două pahare de ceai. Locu’ lor îi pe masa din bucătărie.",
      "lei": -2,
      "chapter": 2
    },
    {
      "id": "cabbage",
      "name": "Bought seaweed, because nothing else was left",
      "gives": "Varză de mare. Prima din optzeci și doi.",
      "chapter": 2
    },
    {
      "id": "served",
      "name": "Paid, and out of the shop",
      "quest": "Zahăru’ lu’ tanti Liuba",
      "note": "Am luat ce mi-a ajuns. Tanti Liuba m-așteaptă afară, în fața magazinului.",
      "chapter": 2
    },
    {
      "id": "sugar",
      "name": "Liuba shows whose bag it was: three kilos of sugar",
      "quest": "Zahăru’ lu’ tanti Liuba",
      "note": "Sumca era a lu’ tanti Liuba. Trei chile. Mergem acasă.",
      "takes": "sugar_wanted",
      "chapter": 2
    },
    {
      "id": "tin_taken",
      "name": "Bought the tin",
      "gives": "Zgușoncă. Lovită. Una la tăt raionu’.",
      "chapter": 2,
      "lei": -1
    },
    {
      "id": "tin_tamara",
      "name": "Gave the tin to Tamara’s child",
      "takes": "tin_taken",
      "chapter": 2
    },
    {
      "id": "tin_sold",
      "name": "Sold the tin to Iurii",
      "takes": "tin_taken",
      "lei": 5,
      "chapter": 2
    },
    {
      "id": "tin_kept",
      "name": "Did not sell the tin to Iurii",
      "chapter": 2
    },
    {
      "id": "tin_liuba",
      "name": "Gave the tin to Liuba",
      "takes": "tin_taken",
      "chapter": 2
    },
    {
      "id": "potatoes",
      "name": "Told Marcel it is potatoes",
      "chapter": 2
    },
    {
      "id": "home",
      "name": "Walks home with Liuba (sets itself)",
      "chapter": 2
    },
    {
      "id": "sugar_got",
      "name": "Has a kilo from Liuba, and the errand is over",
      "quest": "Zahăru’ lu’ tanti Liuba",
      "note": "Zahăr este. Un chil îi la mine, pentru cine vine la ceai.",
      "ends": true,
      "gives": "Un chil de zahăr. Pentru cine vine la ceai.",
      "chapter": 2
    },
    {
      "id": "unpack",
      "name": "Has things to put in their place at home (sets itself)",
      "quest": "Acasă",
      "note": "Sus, la 79. Ce-am cumpărat nu se pune singur la loc.",
      "chapter": 2
    },
    {
      "id": "carpet_home",
      "name": "The carpet hangs (sets itself)",
      "takes": "carpet",
      "chapter": 2
    },
    {
      "id": "tin_home",
      "name": "The tin stands on the shelf (sets itself)",
      "takes": "tin_taken",
      "chapter": 2
    },
    {
      "id": "thermos_home",
      "name": "The thermos stands at the window (sets itself)",
      "takes": "thermos",
      "chapter": 2
    },
    {
      "id": "blanket_home",
      "name": "The tiger lies on the sofa (sets itself)",
      "takes": "blanket",
      "chapter": 2
    },
    {
      "id": "cloth_home",
      "name": "The oilcloth lies on the table (sets itself)",
      "takes": "cloth",
      "chapter": 2
    },
    {
      "id": "runner_home",
      "name": "The runner lies in the hall (sets itself)",
      "takes": "runner",
      "chapter": 2
    },
    {
      "id": "glasses_home",
      "name": "The glasses stand on the table (sets itself)",
      "takes": "glasses",
      "chapter": 2
    },
    {
      "id": "tamara_toy_chicken",
      "name": "Gave Tamara’s children: a clockwork chicken",
      "chapter": 2,
      "takes": "stall_toy_chicken"
    },
    {
      "id": "tamara_toy_ball",
      "name": "Gave Tamara’s children: a ball",
      "chapter": 2,
      "takes": "stall_toy_ball"
    },
    {
      "id": "tamara_toy_car",
      "name": "Gave Tamara’s children: a toy car",
      "chapter": 2,
      "takes": "stall_toy_car"
    },
    {
      "id": "tamara_toy_roly",
      "name": "Gave Tamara’s children: a roly-poly",
      "chapter": 2,
      "takes": "stall_toy_roly"
    },
    {
      "id": "tamara_toy_doll",
      "name": "Gave Tamara’s children: a doll",
      "chapter": 2,
      "takes": "stall_toy_doll"
    },
    {
      "id": "chapter_two",
      "name": "Chapter 2 is over: all is in its place (sets itself)",
      "quest": "Acasă",
      "note": "Cîte am, atîtea-s la locu’ lor.",
      "ends": true,
      "chapter": 2
    },
    {
      "id": "seeds",
      "name": "Took sunflower seeds from Lena",
      "gives": "Coji de răsărită. Lena a zis în buzunar, îs în buzunar."
    },
    {
      "id": "rap",
      "name": "Has the cassette with rap, from Vadic",
      "quest": "Caseta",
      "note": "Am casetă cu rap. Pe cealaltă parte îi tot rap, al lu’ Vadic.",
      "gives": "Casetă cu rap. Pe cealaltă parte îi rapu’ lu’ Vadic.",
      "chapter": 3
    },
    {
      "id": "rock",
      "name": "Has the cassette with rock, from Jora",
      "quest": "Caseta",
      "note": "Am casetă cu rock. Primu’ minut îi engleză.",
      "gives": "Casetă cu rock. A lu’ Jora, de la lecția de engleză.",
      "chapter": 3
    },
    {
      "id": "boys_said",
      "name": "Asked about the Backstreet Boys",
      "chapter": 3
    },
    {
      "id": "depot_plan",
      "name": "Vadic and Jora wait at the stop",
      "quest": "Caseta",
      "note": "Trei oameni, două casete, nici un magnitofon. La șapte, la garajele de la Macara, cu cliuciu’ de 13 de la bădia Vasile.",
      "chapter": 3
    },
    {
      "id": "depot_go",
      "name": "The third garage is open",
      "quest": "Depozitu’",
      "note": "Al treilea garaj. Cînd strigă la televizor, mergem. Cînd tac, stăm.",
      "chapter": 3
    },
    {
      "id": "key_again",
      "name": "Vasile has lent the key once more",
      "quest": "Cliuciu’ de 13, iară",
      "note": "Cliuciu’ îi la mine, pînă la opt. Amu cu troleibuzu’ 7 la Macara: garajele de lîngă centrala termică, al treilea.",
      "gives": "Cliuciu’ de 13. Iară. Pînă la opt.",
      "chapter": 3
    },
    {
      "id": "key_late",
      "name": "The key is still here after the three have listened",
      "quest": "Cliuciu’ de 13, iară",
      "note": "A trecut de opt, și cliuciu’ îi tăt la mine. De dus la bădia Vasile, în mașină, și pe urmă la somn.",
      "chapter": 3
    },
    {
      "id": "key_home",
      "name": "Vasile has his key back the same day",
      "quest": "Cliuciu’ de 13, iară",
      "note": "Adus în aceeași zi. Bădia Vasile s-a uitat la ceas de două ori.",
      "ends": true,
      "takes": "key_again",
      "chapter": 3
    },
    {
      "id": "spotted",
      "name": "The torch found the hero in the depot",
      "chapter": 3
    },
    {
      "id": "light_men",
      "name": "Told the guard they are from the electricity",
      "chapter": 3
    },
    {
      "id": "galoshes",
      "name": "Ran from the depot with a box of left galoshes",
      "chapter": 3
    },
    {
      "id": "galoshes_two",
      "name": "Ran a second time",
      "chapter": 3
    },
    {
      "id": "galoshes_many",
      "name": "Ran a third time",
      "chapter": 3
    },
    {
      "id": "box_shaken",
      "name": "Found the box with the player",
      "chapter": 3
    },
    {
      "id": "tape_on",
      "name": "The cassette is in, and the power goes",
      "chapter": 3
    },
    {
      "id": "guard_saw",
      "name": "The guard saw nobody",
      "quest": "Depozitu’",
      "note": "Paznicu’ a strigat că nu-i nimeni. Se uita drept la mine.",
      "ends": true,
      "chapter": 3
    },
    {
      "id": "greedy",
      "name": "Looks for more after the player is found",
      "chapter": 3
    },
    {
      "id": "enough",
      "name": "Has enough, and comes back to the door",
      "chapter": 3
    },
    {
      "id": "grabbed",
      "name": "The guard has taken the bag",
      "chapter": 3
    },
    {
      "id": "wares",
      "name": "Something in the bag can be sold",
      "chapter": 3
    },
    {
      "id": "bag_full",
      "name": "Three things in the bag, or the television",
      "chapter": 3
    },
    {
      "id": "loot_dura",
      "name": "In the bag: batteries",
      "gives": "Baterii «Dura». O cutie întreagă. Numai să nu citească cumpărătoru’.",
      "worth": 15,
      "chapter": 3
    },
    {
      "id": "loot_blank",
      "name": "In the bag: ten blank cassettes",
      "gives": "Zece casete goale. Nouăzeci de minute fiecare.",
      "worth": 20,
      "chapter": 3
    },
    {
      "id": "loot_calc",
      "name": "In the bag: a calculator",
      "gives": "Calculator. Cu soare. În noiembrie nu prea socoate.",
      "worth": 12,
      "chapter": 3
    },
    {
      "id": "loot_game",
      "name": "In the bag: an electronic game",
      "gives": "Joc electronic. 999 de jocuri, și tăte aceleași.",
      "worth": 30,
      "chapter": 3
    },
    {
      "id": "loot_karate",
      "name": "In the bag: a video with karate",
      "gives": "Casetă video cu karate. Fără început. Nu se simte.",
      "worth": 10,
      "chapter": 3
    },
    {
      "id": "loot_walkman",
      "name": "In the bag: a pocket cassette player",
      "gives": "Pleier. Casetofon de buzunar, cu căști. În urechea dreaptă îi liniște.",
      "worth": 45,
      "chapter": 3
    },
    {
      "id": "loot_dryer",
      "name": "In the bag: a hair dryer",
      "gives": "Uscător de păr. Pentru cine are și păr, și lumină.",
      "worth": 35,
      "chapter": 3
    },
    {
      "id": "loot_telly",
      "name": "In the bag: a small television",
      "gives": "Televizor mic, alb-negru. Cu antenă, și cu loc pentru un mileu.",
      "worth": 90,
      "chapter": 3
    },
    {
      "id": "loot_galoshes",
      "name": "In the bag: a box of left galoshes",
      "gives": "Galoși stîngi, o cutie. Undeva este omu’ lor.",
      "chapter": 3
    },
    {
      "id": "keep",
      "name": "Goes home with the player",
      "quest": "Caseta",
      "note": "Magnitofonu’ îi la mine. Amu acasă, cu dînsu’ sub geacă.",
      "gives": "Magnitofon „Panasonik”. Cu K. Cu tot cu baterii.",
      "chapter": 3
    },
    {
      "id": "knock",
      "name": "Vadic and Jora knock at flat 79",
      "chapter": 3
    },
    {
      "id": "let_in",
      "name": "The two are let into flat 79",
      "chapter": 3
    },
    {
      "id": "listened",
      "name": "The three have listened to the cassette",
      "quest": "Caseta",
      "note": "Trei oameni, două casete și un magnitofon. Amu știm și cum sună. De amu, la somn.",
      "chapter": 3
    },
    {
      "id": "slept",
      "name": "The morning after",
      "quest": "Caseta",
      "note": "Geanta la bazar, cu troleibuzu’ 7. Vadic și Jora îs la poartă.",
      "chapter": 3
    },
    {
      "id": "galoshes_left",
      "name": "Only the left galoshes are still to be sold",
      "quest": "Caseta",
      "note": "Rămîn galoșii. Undeva la bazar îi un om cu tăți drepții.",
      "chapter": 3
    },
    {
      "id": "chapter_three",
      "name": "Chapter 3 is over: the bag is sold, or there was nothing in it",
      "quest": "Caseta",
      "note": "Caseta-i ascultată, geanta-i goală. Împărțit drept la trei.",
      "ends": true,
      "chapter": 3
    },
    {
      "id": "sold_dear",
      "name": "Sold the bag at the bazaar and said where it is from",
      "pays": 3,
      "chapter": 3
    },
    {
      "id": "sold_cheap",
      "name": "Sold the bag at the bazaar for half, as imported",
      "pays": 6,
      "chapter": 3
    },
    {
      "id": "galoshes_sold",
      "name": "The man with the right galoshes has the left ones",
      "takes": "loot_galoshes",
      "lei": 60,
      "chapter": 3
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
          "length": -40,
          "cheeks": 75,
          "jaw": 15,
          "chin": -15,
          "spacing": 30,
          "size": 25,
          "tilt": 15,
          "brow": 30,
          "noseWidth": 30,
          "noseDepth": -35,
          "bridge": -60,
          "mouth": 45,
          "lips": 20,
          "weight": 60,
          "own": 21
        },
        "shape": {
          "weight": 35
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
        "hatColour": "#6e1f2c",
        "complexion": {
          "pores": 35,
          "freckles": 45,
          "lines": 18,
          "shine": 42
        }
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
        "build": "classic",
        "height": 174,
        "face": {
          "length": -30,
          "cheeks": 60,
          "jaw": 85,
          "chin": 40,
          "spacing": 16,
          "size": -55,
          "tilt": -30,
          "brow": -55,
          "noseWidth": 90,
          "noseDepth": 60,
          "bridge": -20,
          "mouth": 30,
          "lips": -45,
          "weight": 70,
          "age": 70,
          "own": -48
        },
        "shape": {
          "weight": 75
        },
        "complexion": {
          "pores": 90,
          "freckles": 40,
          "lines": 90,
          "shine": 48
        },
        "jacket": "quilted",
        "top": "sailor",
        "shirt": "#26364a",
        "bottom": "trousers",
        "trousers": "#3b4350",
        "footwear": "boots",
        "shoes": "#1c1815",
        "jacketColour": "#4c5238",
        "iris": "brown"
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
          "pores": 70,
          "freckles": 40,
          "lines": 92,
          "shine": 28
        },
        "hairStyle": "bun",
        "hair": "#b9b3ab",
        "skin": "#e3b08c",
        "iris": "grey",
        "build": "classic",
        "height": 156,
        "face": {
          "length": -55,
          "cheeks": 70,
          "jaw": 20,
          "chin": -30,
          "spacing": 10,
          "size": -25,
          "tilt": -45,
          "brow": -10,
          "noseWidth": 50,
          "noseDepth": 20,
          "bridge": -35,
          "mouth": -5,
          "lips": -50,
          "weight": 75,
          "age": 88,
          "own": 64
        },
        "shape": {
          "weight": 70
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
          "length": 30,
          "cheeks": 30,
          "jaw": -35,
          "chin": 25,
          "spacing": -10,
          "size": 5,
          "tilt": 15,
          "brow": 35,
          "noseWidth": -25,
          "noseDepth": 45,
          "bridge": 45,
          "mouth": 20,
          "weight": -10,
          "age": 42,
          "own": -5
        },
        "complexion": {
          "pores": 45,
          "freckles": 85,
          "lines": 45,
          "shine": 35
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
          "length": 40,
          "cheeks": 35,
          "jaw": -70,
          "chin": 25,
          "spacing": -10,
          "size": 25,
          "tilt": 45,
          "brow": 30,
          "noseWidth": -40,
          "noseDepth": 20,
          "bridge": 15,
          "mouth": 8,
          "lips": 40,
          "weight": -20,
          "own": -74
        },
        "jacket": "leather",
        "jacketColour": "#9a6526",
        "top": "turtleneck",
        "shirt": "#b9b19c",
        "bottom": "plaid skirt",
        "trousers": "#7a2a22",
        "footwear": "boots",
        "shoes": "#5a3420",
        "complexion": {
          "pores": 22,
          "freckles": 30,
          "lines": 10,
          "shine": 32
        }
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
          "length": -60,
          "cheeks": 80,
          "jaw": -30,
          "chin": -35,
          "spacing": 30,
          "size": 45,
          "tilt": 20,
          "brow": 30,
          "noseWidth": 20,
          "noseDepth": -50,
          "bridge": -40,
          "mouth": -15,
          "lips": 70,
          "weight": 20,
          "own": 37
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
        "hatColour": "#1d1a1c",
        "complexion": {
          "pores": 25,
          "freckles": 10,
          "lines": 12,
          "shine": 34
        }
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
          "length": 60,
          "cheeks": -30,
          "jaw": 35,
          "chin": 50,
          "spacing": -25,
          "size": -10,
          "tilt": 5,
          "brow": -20,
          "noseWidth": -5,
          "noseDepth": 65,
          "bridge": 60,
          "mouth": 25,
          "lips": -30,
          "weight": -15,
          "age": 18,
          "own": -31
        },
        "jacket": "sheepskin",
        "jacketColour": "#7a4a28",
        "top": "cable sweater",
        "shirt": "#b9b19c",
        "bottom": "jeans",
        "trousers": "#38506e",
        "footwear": "boots",
        "shoes": "#2a1c14",
        "complexion": {
          "pores": 40,
          "freckles": 40,
          "lines": 30,
          "shine": 34
        },
        "iris": "hazel"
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
          "length": -35,
          "cheeks": 30,
          "jaw": 80,
          "chin": 35,
          "spacing": -12,
          "size": -40,
          "tilt": -10,
          "brow": -60,
          "noseWidth": 60,
          "noseDepth": 35,
          "bridge": 40,
          "mouth": 20,
          "lips": -20,
          "weight": 45,
          "age": 38,
          "own": 80
        },
        "shape": {
          "weight": 50
        },
        "complexion": {
          "pores": 65,
          "freckles": 25,
          "lines": 50,
          "shine": 45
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
          "length": 25,
          "cheeks": -25,
          "jaw": -45,
          "chin": 10,
          "spacing": -5,
          "size": 15,
          "tilt": 10,
          "brow": 5,
          "noseWidth": -20,
          "noseDepth": 30,
          "bridge": 35,
          "lips": 25,
          "weight": -30,
          "own": 11
        },
        "jacket": "leather",
        "jacketColour": "#1c1816",
        "top": "shirt",
        "shirt": "#b9b19c",
        "bottom": "trousers",
        "trousers": "#23262d",
        "footwear": "shoes",
        "shoes": "#141111",
        "complexion": {
          "pores": 35,
          "freckles": 10,
          "lines": 16,
          "shine": 36
        }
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
          "length": 25,
          "cheeks": -25,
          "jaw": -45,
          "chin": 10,
          "spacing": -5,
          "size": 15,
          "tilt": 10,
          "brow": 5,
          "noseWidth": -20,
          "noseDepth": 30,
          "bridge": 35,
          "lips": 25,
          "weight": -30,
          "own": 11
        },
        "jacket": "leather",
        "jacketColour": "#1c1816",
        "top": "shirt",
        "shirt": "#b9b19c",
        "bottom": "trousers",
        "trousers": "#23262d",
        "footwear": "shoes",
        "shoes": "#141111",
        "complexion": {
          "pores": 35,
          "freckles": 10,
          "lines": 16,
          "shine": 36
        }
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
          "length": 40,
          "cheeks": 35,
          "jaw": -70,
          "chin": 25,
          "spacing": -10,
          "size": 25,
          "tilt": 45,
          "brow": 30,
          "noseWidth": -40,
          "noseDepth": 20,
          "bridge": 15,
          "mouth": 8,
          "lips": 40,
          "weight": -20,
          "own": -74
        },
        "jacket": "leather",
        "jacketColour": "#9a6526",
        "top": "turtleneck",
        "shirt": "#b9b19c",
        "bottom": "plaid skirt",
        "trousers": "#7a2a22",
        "footwear": "boots",
        "shoes": "#5a3420",
        "complexion": {
          "pores": 22,
          "freckles": 30,
          "lines": 10,
          "shine": 32
        }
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
          "pores": 80,
          "freckles": 45,
          "lines": 95,
          "shine": 24
        },
        "hairStyle": "side part",
        "hair": "#b9b3ab",
        "beard": "clean",
        "skin": "#e3b08c",
        "iris": "blue",
        "build": "classic",
        "height": 171,
        "face": {
          "length": 58,
          "cheeks": -45,
          "jaw": -10,
          "chin": 45,
          "spacing": -8,
          "size": -30,
          "tilt": -35,
          "brow": -40,
          "noseWidth": 30,
          "noseDepth": 55,
          "bridge": 50,
          "lips": -60,
          "weight": -35,
          "age": 95,
          "own": -58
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
          "pores": 60,
          "freckles": 30,
          "lines": 80,
          "shine": 30
        },
        "hairStyle": "short",
        "hair": "#b9b3ab",
        "beard": "goatee",
        "skin": "#e8bf9f",
        "iris": "grey",
        "build": "lean",
        "height": 178,
        "face": {
          "length": 70,
          "cheeks": -60,
          "jaw": -45,
          "chin": 15,
          "spacing": -18,
          "size": -10,
          "tilt": -12,
          "brow": -10,
          "noseWidth": -20,
          "noseDepth": 60,
          "bridge": 35,
          "mouth": -6,
          "lips": -45,
          "weight": -50,
          "age": 74,
          "own": 54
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
        "hairStyle": "wavy",
        "hair": "#5e2420",
        "skin": "#e3b08c",
        "iris": "hazel",
        "build": "classic",
        "height": 163,
        "face": {
          "length": -10,
          "cheeks": 45,
          "jaw": 40,
          "chin": 30,
          "size": -12,
          "tilt": -20,
          "brow": -45,
          "noseWidth": 20,
          "noseDepth": 30,
          "bridge": 30,
          "mouth": 22,
          "lips": -30,
          "weight": 60,
          "age": 50,
          "own": -15
        },
        "shape": {
          "weight": 55
        },
        "complexion": {
          "pores": 50,
          "freckles": 60,
          "lines": 55,
          "shine": 40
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
          "length": -5,
          "cheeks": 50,
          "jaw": -20,
          "chin": -10,
          "spacing": 15,
          "size": 10,
          "tilt": 35,
          "brow": 15,
          "noseWidth": 25,
          "noseDepth": -10,
          "bridge": -30,
          "mouth": 15,
          "lips": 50,
          "weight": 35,
          "age": 12,
          "own": -84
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
        "hatColour": "#b9b19c",
        "complexion": {
          "pores": 38,
          "freckles": 20,
          "lines": 22,
          "shine": 40
        }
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
          "cheeks": -15,
          "jaw": 40,
          "chin": 30,
          "spacing": -5,
          "size": -30,
          "tilt": -5,
          "brow": -45,
          "noseWidth": 35,
          "noseDepth": 50,
          "bridge": 90,
          "mouth": 15,
          "lips": -15,
          "weight": -15,
          "age": 30,
          "own": 27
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
        "hatColour": "#4e4a3f",
        "complexion": {
          "pores": 70,
          "freckles": 35,
          "lines": 45,
          "shine": 35
        }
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
        "hair": "#7a5a35",
        "beard": "moustache",
        "skin": "#e3b08c",
        "iris": "green",
        "build": "lean",
        "height": 184,
        "face": {
          "length": 65,
          "cheeks": -45,
          "jaw": -30,
          "chin": 55,
          "spacing": 10,
          "size": 8,
          "tilt": -15,
          "brow": 10,
          "noseWidth": -15,
          "noseDepth": 55,
          "bridge": 20,
          "mouth": 40,
          "lips": -10,
          "weight": -45,
          "age": 14,
          "own": -41
        },
        "jacket": "denim",
        "jacketColour": "#7d8790",
        "top": "checked shirt",
        "shirt": "#7a3b30",
        "bottom": "camouflage",
        "trousers": "#4c5238",
        "footwear": "boots",
        "shoes": "#141111",
        "complexion": {
          "pores": 50,
          "freckles": 90,
          "lines": 28,
          "shine": 38
        }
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
      "if": "!in_line",
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "complexion": {
          "pores": 70,
          "freckles": 40,
          "lines": 92,
          "shine": 28
        },
        "hairStyle": "bun",
        "hair": "#b9b3ab",
        "skin": "#e3b08c",
        "iris": "grey",
        "build": "classic",
        "height": 156,
        "face": {
          "length": -55,
          "cheeks": 70,
          "jaw": 20,
          "chin": -30,
          "spacing": 10,
          "size": -25,
          "tilt": -45,
          "brow": -10,
          "noseWidth": 50,
          "noseDepth": 20,
          "bridge": -35,
          "mouth": -5,
          "lips": -50,
          "weight": 75,
          "age": 88,
          "own": 64
        },
        "shape": {
          "weight": 70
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
          "says": "Iurii mi-a zis că azi are zahăr. Numai mie mi-a zis.",
          "replies": [
            {
              "says": "Da’ de ce la cinci, tanti Liuba?",
              "to": "L4",
              "tone": "sleepy",
              "sound": "player-da-de-ce-la-cinci-tanti-liuba.mp3"
            },
            {
              "says": "Și-i mult?",
              "to": "L10",
              "tone": "curious",
              "sound": "player-si-i-mult.mp3"
            }
          ],
          "next": "L5",
          "tone": "conspiratorial, whispering",
          "sound": "tanti-liuba-iurii-mi-a-zis-ca-azi-are-zahar-numai-m.mp3"
        },
        {
          "id": "L4",
          "says": "Că așa le-a zis la tăți.",
          "replies": [
            {
              "says": "Va să zică, ne grăbim.",
              "to": "L5",
              "sound": "player-va-sa-zica-ne-grabim.mp3"
            }
          ],
          "tone": "calm, patient, as to a child",
          "sound": "tanti-liuba-ca-asa-le-a-zis-la-tati.mp3"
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
          "says": "Zahăr. Da’ restu’ vezi singur. Cine-i în față alege, cine-i în urmă se uită în ceafă.",
          "replies": [
            {
              "says": "Tăt, m-am dus.",
              "set": "sugar_wanted",
              "sound": "player-tat-m-am-dus.mp3"
            }
          ],
          "tone": "stern, firmly",
          "sound": "tanti-liuba-zahar-da-restu-vezi-singur-cine-i-in.mp3"
        },
        {
          "id": "L10",
          "says": "Ajunge la zece oameni. Da’ în raion îs trei mii. Vot și socoate.",
          "replies": [
            {
              "says": "Va să zică, ne grăbim.",
              "to": "L5",
              "sound": "player-va-sa-zica-ne-grabim.mp3"
            }
          ],
          "tone": "matter-of-fact",
          "sound": "tanti-liuba-ajunge-la-zece-oameni-da-in-raion-is-t.mp3"
        },
        {
          "id": "L11",
          "says": "Hai, mai iute, puiule! Cît îți legi șireturile, trei oameni s-au pus la rînd.",
          "replies": [],
          "tone": "whispering, hurrying him, tender",
          "sound": "tanti-liuba-hai-mai-iute-puiule-cit-iti-legi.mp3"
        }
      ],
      "act": "cross",
      "voice": "SiPrAOfj9lsJNCulPAR3"
    },
    {
      "id": "19",
      "chapter": 2,
      "name": "Marcel",
      "x": 38.3,
      "z": 10.9,
      "turn": 3.14,
      "look": {
        "hairStyle": "side part",
        "hair": "#dcb46e",
        "beard": "shadow",
        "skin": "#e8bf9f",
        "iris": "blue",
        "build": "broad",
        "height": 177,
        "face": {
          "length": -40,
          "cheeks": 75,
          "jaw": 15,
          "chin": -15,
          "spacing": 30,
          "size": 25,
          "tilt": 15,
          "brow": 30,
          "noseWidth": 30,
          "noseDepth": -35,
          "bridge": -60,
          "mouth": 45,
          "lips": 20,
          "weight": 60,
          "own": 21
        },
        "shape": {
          "weight": 35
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
        "hatColour": "#6e1f2c",
        "complexion": {
          "pores": 35,
          "freckles": 45,
          "lines": 18,
          "shine": 42
        }
      },
      "talk": [
        {
          "id": "M1",
          "says": "Ăi! Nu te băga! Rîndu-i după colț.",
          "replies": [
            {
              "says": "Da’ ce-au adus?",
              "to": "M2",
              "tone": "curious",
              "sound": "player-da-ce-au-adus.mp3"
            },
            {
              "says": "Eu numai întreb.",
              "to": "M2",
              "tone": "plain",
              "sound": "player-eu-numai-intreb.mp3"
            }
          ],
          "if": "!eight",
          "next": "M2",
          "tone": "indignant, far too loud",
          "sound": "marcel-ai-nu-te-baga-rindu-i-dupa-colt.mp3"
        },
        {
          "id": "M2",
          "says": "Covor, zgușoncă, zahăr, cofe, termos, picioarele lu’ Bush, pled cu tigru… Tăt spisocu’ îl știu pe de rost.",
          "replies": [
            {
              "says": "Și ajunge la tăți?",
              "to": "M3",
              "tone": "curious",
              "sound": "player-si-ajunge-la-tati.mp3"
            },
            {
              "says": "Spasibo, Marcel.",
              "tone": "cheerful",
              "sound": "player-spasibo-marcel.mp3"
            }
          ],
          "next": "M3",
          "tone": "proud, quick",
          "sound": "marcel-covor-zgusonca-zahar-cofe-termos-pi.mp3"
        },
        {
          "id": "M3",
          "says": "Ajunge la zece. Eu-s al șaptelea, m-am numărat de două ori. Tigru’ îl iau eu.",
          "replies": [
            {
              "says": "Și asta-i drept.",
              "tone": "thoughtful",
              "sound": "player-si-asta-i-drept.mp3"
            }
          ],
          "tone": "confident, a little nervous",
          "sound": "marcel-ajunge-la-zece-eu-s-al-saptelea-m-am-n.mp3"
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
        },
        {
          "id": "Z8",
          "says": "Da’ ce duci?",
          "replies": [
            {
              "says": "Cartoafe.",
              "to": "Z9",
              "set": "potatoes",
              "tone": "quietly, dry",
              "sound": "player-cartoafe.mp3"
            },
            {
              "says": "Nică.",
              "to": "Z10",
              "tone": "whispering",
              "sound": "player-nica.mp3"
            }
          ],
          "if": "sugar&!potatoes",
          "tone": "suspicious",
          "sound": "marcel-da-ce-duci.mp3"
        },
        {
          "id": "Z9",
          "says": "AU ADUS CARTOAFE!",
          "replies": [],
          "tone": "excited, sniffs, then shouts",
          "sound": "marcel-au-adus-cartoafe.mp3"
        },
        {
          "id": "Z10",
          "says": "Și în ceea sumcă?",
          "replies": [
            {
              "says": "Cartoafe.",
              "to": "Z9",
              "set": "potatoes",
              "tone": "quietly, dry",
              "sound": "player-cartoafe.mp3"
            }
          ],
          "tone": "suspicious",
          "sound": "marcel-si-in-ceea-sumca.mp3"
        },
        {
          "id": "J7",
          "says": "Pin spate! Dau pin spate!",
          "replies": [],
          "tone": "excited, shouting",
          "sound": "marcel-pin-spate-dau-pin-spate.mp3"
        },
        {
          "id": "M4",
          "says": "Da’ noi sîntem nouășpe!",
          "replies": [],
          "tone": "nervous, loud",
          "sound": "marcel-da-noi-sintem-nouaspe.mp3"
        },
        {
          "id": "In1",
          "says": "Am luat tigru’! Se uită la mine!",
          "replies": [
            {
              "says": "Să-l hrănești.",
              "tone": "quietly, dry",
              "sound": "player-sa-l-hranesti.mp3"
            }
          ],
          "if": "inside&!left_blanket&!served",
          "next": "In1",
          "tone": "excited, too loud",
          "sound": "marcel-am-luat-tigru-se-uita-la-mine.mp3"
        }
      ],
      "act": "pockets",
      "voice": "uDtgx2yETLvuBvy8O70B"
    },
    {
      "id": "20",
      "chapter": 2,
      "name": "Tanti Valentina",
      "x": 38.3,
      "z": 15.9,
      "turn": 3.14,
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "hairStyle": "wavy",
        "hair": "#5e2420",
        "skin": "#e3b08c",
        "iris": "hazel",
        "build": "classic",
        "height": 163,
        "face": {
          "length": -10,
          "cheeks": 45,
          "jaw": 40,
          "chin": 30,
          "size": -12,
          "tilt": -20,
          "brow": -45,
          "noseWidth": 20,
          "noseDepth": 30,
          "bridge": 30,
          "mouth": 22,
          "lips": -30,
          "weight": 60,
          "age": 50,
          "own": -15
        },
        "shape": {
          "weight": 55
        },
        "complexion": {
          "pores": 50,
          "freckles": 60,
          "lines": 55,
          "shine": 40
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
          "tone": "impatient, counting under her breath",
          "sound": "tanti-valentina-nu-te-baga-numar.mp3",
          "replies": [
            {
              "says": "Cîți îs?",
              "to": "A8",
              "tone": "curious",
              "sound": "player-citi-is.mp3"
            }
          ],
          "if": "!eight",
          "next": "A8"
        },
        {
          "id": "A8",
          "says": "Șaptesprezece oameni și o sumcă. Sumca-i prima, eu îs a doua.",
          "replies": [
            {
              "says": "Sumca stă la rînd?",
              "to": "A9",
              "sound": "player-sumca-sta-la-rind.mp3"
            },
            {
              "says": "Și mata ce iei?",
              "to": "A23",
              "tone": "curious",
              "sound": "player-si-mata-ce-iei.mp3"
            },
            {
              "says": "Mersi, tanti Valentina.",
              "sound": "player-mersi-tanti-valentina.mp3"
            }
          ],
          "tone": "matter-of-fact, precise",
          "sound": "tanti-valentina-saptesprezece-oameni-si-o-sumca-sumca-i.mp3"
        },
        {
          "id": "A9",
          "says": "De la patru. Și nu se duce pe-o minută, ca alții.",
          "replies": [
            {
              "says": "Și a cui îi?",
              "to": "A10",
              "tone": "curious",
              "sound": "player-si-a-cui-ii.mp3"
            }
          ],
          "tone": "calm",
          "sound": "tanti-valentina-de-la-patru-si-nu-se-duce-pe-o-minuta.mp3"
        },
        {
          "id": "A10",
          "says": "N-a zis. Da’ nodu’ cela eu undeva l-am mai văzut.",
          "replies": [
            {
              "says": "Și asta-i drept.",
              "tone": "thoughtful",
              "sound": "player-si-asta-i-drept.mp3"
            }
          ],
          "tone": "thoughtful, suspicious",
          "sound": "tanti-valentina-n-a-zis-da-nodu-cela-eu-undeva-l-am-m.mp3"
        },
        {
          "id": "J9",
          "says": "Ține rîndu’!",
          "replies": [],
          "tone": "excited, shouting",
          "sound": "tanti-valentina-tine-rindu.mp3"
        },
        {
          "id": "A23",
          "says": "Covoru’. Mie nu-mi trebuie. Da’ dacă-l ia altu’, eu nu dorm.",
          "replies": [
            {
              "says": "Mersi, tanti Valentina.",
              "sound": "player-mersi-tanti-valentina.mp3"
            }
          ],
          "tone": "calm, stern",
          "sound": "tanti-valentina-covoru-mie-nu-mi-trebuie-da-daca-l-i.mp3"
        },
        {
          "id": "In1",
          "says": "Covoru’ îi la mine. Amu pot să dorm.",
          "replies": [
            {
              "says": "Somn ușor, tanti Valentina.",
              "tone": "quietly, dry",
              "sound": "player-somn-usor-tanti-valentina.mp3"
            }
          ],
          "if": "inside&!left_carpet&!served",
          "next": "In1",
          "tone": "content, deeply satisfied",
          "sound": "tanti-valentina-covoru-ii-la-mine-amu-pot-sa-dorm.mp3"
        }
      ],
      "act": "cross",
      "voice": "neZC2DQ42NvDV1SyoMxN"
    },
    {
      "id": "21",
      "chapter": 2,
      "name": "Moș Grigore",
      "x": 37.3,
      "z": 18.7,
      "turn": 0,
      "look": {
        "complexion": {
          "pores": 80,
          "freckles": 45,
          "lines": 95,
          "shine": 24
        },
        "hairStyle": "side part",
        "hair": "#b9b3ab",
        "beard": "clean",
        "skin": "#e3b08c",
        "iris": "blue",
        "build": "classic",
        "height": 171,
        "face": {
          "length": 58,
          "cheeks": -45,
          "jaw": -10,
          "chin": 45,
          "spacing": -8,
          "size": -30,
          "tilt": -35,
          "brow": -40,
          "noseWidth": 30,
          "noseDepth": 55,
          "bridge": 50,
          "lips": -60,
          "weight": -35,
          "age": 95,
          "own": -58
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
          "says": "Da’ tu nu ești în caiet.",
          "replies": [
            {
              "says": "Da’ cum se împarte?",
              "to": "G2",
              "tone": "curious",
              "sound": "player-da-cum-se-imparte.mp3"
            },
            {
              "says": "De mult îl ții?",
              "to": "A13",
              "sound": "player-de-mult-il-tii.mp3"
            }
          ],
          "if": "!eight",
          "next": "G2",
          "tone": "stern, official",
          "sound": "mos-grigore-da-tu-nu-esti-in-caiet.mp3"
        },
        {
          "id": "A13",
          "says": "Din șaptezeci și doi. Atunci era pentru covoare. Covoru’ îl am și amu.",
          "tone": "proud",
          "sound": "mos-grigore-din-saptezeci-si-doi-atunci-era-pentru.mp3",
          "replies": [
            {
              "says": "Și după cine mă pun?",
              "to": "A12",
              "tone": "curious",
              "sound": "player-si-dupa-cine-ma-pun.mp3"
            }
          ]
        },
        {
          "id": "G2",
          "says": "Al unșpelea ia aer. Vot așa-i scris.",
          "replies": [
            {
              "says": "Și după cine mă pun?",
              "to": "A12",
              "tone": "curious",
              "sound": "player-si-dupa-cine-ma-pun.mp3"
            }
          ],
          "next": "A12",
          "tone": "stern, reading out a rule",
          "sound": "mos-grigore-al-unspelea-ia-aer-vot-asa-i-scris.mp3"
        },
        {
          "id": "A12",
          "says": "După ultimu’. Mergi pînă se termină oamenii. Îi după colț.",
          "replies": [
            {
              "says": "Îl caut.",
              "sound": "player-il-caut.mp3"
            }
          ],
          "tone": "matter-of-fact",
          "sound": "mos-grigore-dupa-ultimu-mergi-pina-se-termina-oame.mp3"
        },
        {
          "id": "K1",
          "says": "Stai, stai. Da’ tu după cine erai?",
          "if": "inside&!written",
          "next": "K4",
          "replies": [
            {
              "says": "După sumcă.",
              "to": "K2",
              "tone": "quietly, dry",
              "sound": "player-dupa-sumca.mp3"
            },
            {
              "says": "După Andrei.",
              "to": "K4",
              "tone": "plain",
              "sound": "player-dupa-andrei.mp3"
            }
          ],
          "tone": "suspicious, leafing through a notebook",
          "sound": "mos-grigore-stai-stai-da-tu-dupa-cine-erai.mp3"
        },
        {
          "id": "K2",
          "says": "Sumca, îl cunoști?",
          "to": "K3",
          "next": "K3",
          "replies": [],
          "tone": "stern, official, asking a witness",
          "sound": "mos-grigore-sumca-il-cunosti.mp3"
        },
        {
          "id": "K3",
          "says": "Tace. Va să zică, te cunoaște.",
          "replies": [
            {
              "says": "Mersi, sumcă.",
              "set": "written",
              "tone": "amused",
              "sound": "player-mersi-sumca.mp3"
            }
          ],
          "tone": "thoughtful, satisfied",
          "sound": "mos-grigore-tace-va-sa-zica-te-cunoaste.mp3"
        },
        {
          "id": "K4",
          "says": "Andrei încă-i după colț.",
          "replies": [
            {
              "says": "El stă mai încet.",
              "set": "written",
              "tone": "quietly, dry",
              "sound": "player-el-sta-mai-incet.mp3"
            }
          ],
          "tone": "suspicious",
          "sound": "mos-grigore-andrei-inca-i-dupa-colt.mp3"
        }
      ],
      "act": "note",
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
          "cheeks": -15,
          "jaw": 40,
          "chin": 30,
          "spacing": -5,
          "size": -30,
          "tilt": -5,
          "brow": -45,
          "noseWidth": 35,
          "noseDepth": 50,
          "bridge": 90,
          "mouth": 15,
          "lips": -15,
          "weight": -15,
          "age": 30,
          "own": 27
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
        "hatColour": "#4e4a3f",
        "complexion": {
          "pores": 70,
          "freckles": 35,
          "lines": 45,
          "shine": 35
        }
      },
      "talk": [
        {
          "id": "A15",
          "says": "Ce-au adus? Zahăr?",
          "replies": [
            {
              "says": "Zahăr. Da’ tu de cînd stai?",
              "to": "A16",
              "sound": "player-zahar-da-tu-de-cind-stai.mp3"
            },
            {
              "says": "Da, da’ numai pentru zece.",
              "to": "A17",
              "sound": "player-da-da-numai-pentru-zece.mp3"
            }
          ],
          "next": "A16",
          "tone": "calm",
          "sound": "sandu-ce-au-adus-zahar.mp3"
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
          "says": "Atunci eu-s al doișpelea. Al doișpelea n-are unde se grăbi.",
          "replies": [
            {
              "says": "Șezi, nu te scula.",
              "tone": "casual",
              "sound": "player-sezi-nu-te-scula.mp3"
            }
          ],
          "tone": "thoughtful, calm",
          "sound": "sandu-atunci-eu-s-al-doispelea-al-doispelea-n.mp3"
        },
        {
          "id": "Z11",
          "says": "Ce-au adus acolo?",
          "replies": [
            {
              "says": "Cartoafe, Sandu.",
              "tone": "amused",
              "sound": "player-cartoafe-sandu.mp3"
            }
          ],
          "if": "potatoes",
          "next": "Z11",
          "tone": "calm, lazy",
          "sound": "sandu-ce-au-adus-acolo.mp3"
        },
        {
          "id": "J8",
          "says": "Da’ ce, arde?",
          "replies": [],
          "tone": "calm, lazy",
          "sound": "sandu-da-ce-arde.mp3"
        }
      ],
      "act": "squat",
      "voice": "5asM3ZxsegvXfXI5vqKQ"
    },
    {
      "id": "23",
      "chapter": 2,
      "name": "Andrei",
      "x": 43.44,
      "z": 4.7,
      "turn": 1.57,
      "look": {
        "hairStyle": "curls",
        "hair": "#281f20",
        "beard": "clean",
        "skin": "#e3b08c",
        "iris": "brown",
        "build": "lean",
        "height": 180,
        "face": {
          "length": 25,
          "cheeks": -25,
          "jaw": -45,
          "chin": 10,
          "spacing": -5,
          "size": 15,
          "tilt": 10,
          "brow": 5,
          "noseWidth": -20,
          "noseDepth": 30,
          "bridge": 35,
          "lips": 25,
          "weight": -30,
          "own": 11
        },
        "jacket": "leather",
        "jacketColour": "#1c1816",
        "top": "shirt",
        "shirt": "#b9b19c",
        "bottom": "trousers",
        "trousers": "#23262d",
        "footwear": "shoes",
        "shoes": "#141111",
        "complexion": {
          "pores": 35,
          "freckles": 10,
          "lines": 16,
          "shine": 36
        }
      },
      "talk": [
        {
          "id": "A18",
          "says": "Dacă vine una blondă și întreabă, eu de-abia am ajuns.",
          "tone": "nervous, freezing",
          "sound": "andrei-daca-vine-una-blonda-si-intreaba-eu-de.mp3",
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
            },
            {
              "says": "Și ce iei, dacă-i numai pentru zece?",
              "to": "A22",
              "tone": "curious",
              "sound": "player-si-ce-iei-daca-i-numai-pentru-zece.mp3"
            }
          ],
          "if": "!eight",
          "next": "A19"
        },
        {
          "id": "A20",
          "says": "De la patru. Mi-a scris pe mînă unde să vin. Da’ eu m-am spălat pe cap, și s-a șters.",
          "tone": "ashamed",
          "sound": "andrei-de-la-patru-mi-a-scris-pe-mina-unde-sa.mp3",
          "replies": [
            {
              "says": "Cine-i ultimul?",
              "to": "A19",
              "sound": "player-cine-i-ultimul.mp3"
            }
          ]
        },
        {
          "id": "A19",
          "says": "Eu. Tăți am venit la patru. Da’ eu am alergat cel mai încet.",
          "replies": [
            {
              "says": "Atunci eu îs după tine.",
              "to": "A21",
              "set": "in_line",
              "sound": "player-atunci-eu-is-dupa-tine.mp3",
              "if": "sugar_wanted"
            }
          ],
          "tone": "ashamed, simply",
          "sound": "andrei-eu-tati-am-venit-la-patru-da-eu-am-al.mp3"
        },
        {
          "id": "A21",
          "says": "Ce frumos ai zis. Am să-i zic și eu așa.",
          "tone": "moved, struck by it",
          "sound": "andrei-ce-frumos-ai-zis-am-sa-i-zic-si-eu-asa.mp3",
          "replies": [
            {
              "says": "Ei zi-i altceva.",
              "sound": "player-ei-zi-i-altceva.mp3"
            }
          ],
          "if": "in_line",
          "next": "A18"
        },
        {
          "id": "A22",
          "says": "Varză de mare. Ceea este tătdeauna. Din tăt rîndu’, numai eu îs spocoinîi.",
          "replies": [
            {
              "says": "Cine-i ultimul?",
              "to": "A19",
              "sound": "player-cine-i-ultimul.mp3"
            }
          ],
          "tone": "calm, freezing",
          "sound": "andrei-varza-de-mare-ceea-este-tatdeauna-din.mp3"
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
          "length": 40,
          "cheeks": 35,
          "jaw": -70,
          "chin": 25,
          "spacing": -10,
          "size": 25,
          "tilt": 45,
          "brow": 30,
          "noseWidth": -40,
          "noseDepth": 20,
          "bridge": 15,
          "mouth": 8,
          "lips": 40,
          "weight": -20,
          "own": -74
        },
        "jacket": "leather",
        "jacketColour": "#9a6526",
        "top": "turtleneck",
        "shirt": "#b9b19c",
        "bottom": "plaid skirt",
        "trousers": "#7a2a22",
        "footwear": "boots",
        "shoes": "#5a3420",
        "complexion": {
          "pores": 22,
          "freckles": 30,
          "lines": 10,
          "shine": 32
        }
      },
      "act": "watch",
      "voice": "znn3xedzq0kO6JXbSRB6"
    },
    {
      "id": "25",
      "chapter": 2,
      "name": "Ira",
      "x": 45.39,
      "z": 4.7,
      "turn": 1.57,
      "if": "in_line",
      "way": [
        {
          "x": 20.9,
          "z": 41.4
        },
        {
          "x": 24,
          "z": 30
        },
        {
          "x": 31.5,
          "z": 14
        },
        {
          "x": 33.5,
          "z": 4
        },
        {
          "x": 38,
          "z": 1.6
        },
        {
          "x": 45,
          "z": 2.2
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
          "length": 40,
          "cheeks": 35,
          "jaw": -70,
          "chin": 25,
          "spacing": -10,
          "size": 25,
          "tilt": 45,
          "brow": 30,
          "noseWidth": -40,
          "noseDepth": 20,
          "bridge": 15,
          "mouth": 8,
          "lips": 40,
          "weight": -20,
          "own": -74
        },
        "jacket": "leather",
        "jacketColour": "#9a6526",
        "top": "turtleneck",
        "shirt": "#b9b19c",
        "bottom": "plaid skirt",
        "trousers": "#7a2a22",
        "footwear": "boots",
        "shoes": "#5a3420",
        "complexion": {
          "pores": 22,
          "freckles": 30,
          "lines": 10,
          "shine": 32
        }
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
          "sound": "ira-la-ostanofca-nu-i-da-eu-i-am-scris-pe.mp3",
          "if": "!eight"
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
      "x": 38.3,
      "z": 8.9,
      "turn": 3.14,
      "look": {
        "hairStyle": "short",
        "hair": "#b9b3ab",
        "beard": "moustache",
        "skin": "#c98d64",
        "build": "classic",
        "height": 174,
        "face": {
          "length": -30,
          "cheeks": 60,
          "jaw": 85,
          "chin": 40,
          "spacing": 16,
          "size": -55,
          "tilt": -30,
          "brow": -55,
          "noseWidth": 90,
          "noseDepth": 60,
          "bridge": -20,
          "mouth": 30,
          "lips": -45,
          "weight": 70,
          "age": 70,
          "own": -48
        },
        "shape": {
          "weight": 75
        },
        "complexion": {
          "pores": 90,
          "freckles": 40,
          "lines": 90,
          "shine": 48
        },
        "jacket": "quilted",
        "top": "sailor",
        "shirt": "#26364a",
        "bottom": "trousers",
        "trousers": "#3b4350",
        "footwear": "boots",
        "shoes": "#1c1815",
        "jacketColour": "#4c5238",
        "hat": "ushanka",
        "iris": "brown"
      },
      "act": "hips",
      "voice": "OlBp4oyr3FBAGEAtJOnU",
      "talk": [
        {
          "id": "Va1",
          "says": "Eu după oloi stau.",
          "replies": [
            {
              "says": "Pentru mîncare?",
              "to": "Va2",
              "tone": "curious",
              "sound": "player-pentru-mincare.mp3"
            }
          ],
          "if": "!eight",
          "next": "Va2",
          "tone": "calm, sleepy",
          "sound": "badia-vasile-eu-dupa-oloi-stau.mp3"
        },
        {
          "id": "Va2",
          "says": "Pentru mașină. La mîncare avem slănină.",
          "replies": [
            {
              "says": "Logic.",
              "tone": "amused",
              "sound": "player-logic.mp3"
            }
          ],
          "tone": "matter-of-fact",
          "sound": "badia-vasile-pentru-masina-la-mincare-avem-slanina.mp3"
        },
        {
          "id": "J6",
          "says": "Eu nu fug. Eu mă grăbesc.",
          "replies": [],
          "tone": "grumbling, out of breath",
          "sound": "badia-vasile-eu-nu-fug-eu-ma-grabesc.mp3"
        },
        {
          "id": "Va3",
          "says": "Na, treizeci de lei. Pentru cliuciu’. Da’ să iei ceva pentru casă.",
          "if": "written&!paid&!served",
          "replies": [
            {
              "says": "Mersi.",
              "set": "paid",
              "tone": "warm",
              "sound": "player-mersi.mp3"
            }
          ],
          "tone": "grumbling, generous",
          "sound": "badia-vasile-na-treizeci-de-lei-pentru-cliuciu.mp3"
        }
      ]
    },
    {
      "id": "27",
      "chapter": 2,
      "name": "Vitalik",
      "x": 38.3,
      "z": 14.9,
      "turn": 3.14,
      "look": {
        "hairStyle": "mullet",
        "hair": "#7a5a35",
        "beard": "moustache",
        "skin": "#e3b08c",
        "iris": "green",
        "build": "lean",
        "height": 184,
        "face": {
          "length": 65,
          "cheeks": -45,
          "jaw": -30,
          "chin": 55,
          "spacing": 10,
          "size": 8,
          "tilt": -15,
          "brow": 10,
          "noseWidth": -15,
          "noseDepth": 55,
          "bridge": 20,
          "mouth": 40,
          "lips": -10,
          "weight": -45,
          "age": 14,
          "own": -41
        },
        "jacket": "denim",
        "jacketColour": "#7d8790",
        "top": "checked shirt",
        "shirt": "#7a3b30",
        "bottom": "camouflage",
        "trousers": "#4c5238",
        "footwear": "boots",
        "shoes": "#141111",
        "complexion": {
          "pores": 50,
          "freckles": 90,
          "lines": 28,
          "shine": 38
        }
      },
      "act": "pockets",
      "voice": "zCILCMwOsMNLnHI2W9lY",
      "talk": [
        {
          "id": "Vi1",
          "says": "Eu după zgușoncă stau. Luni mă duc la Moscova, și-mi trebuie ceva dulce la drum.",
          "replies": [
            {
              "says": "Luni, Vitalik.",
              "tone": "quietly, dry",
              "sound": "player-luni-vitalik.mp3"
            }
          ],
          "if": "!eight",
          "next": "Vi1",
          "tone": "confident, cheerful",
          "sound": "vitalik-eu-dupa-zgusonca-stau-luni-ma-duc-la-mo.mp3"
        },
        {
          "id": "J13",
          "says": "Zgușonca am luat-o eu. Pentru drum.",
          "if": "inside&!left_tin&!served",
          "replies": [
            {
              "says": "Luni?",
              "to": "J14",
              "tone": "surprised",
              "sound": "player-luni.mp3"
            }
          ],
          "next": "J14",
          "tone": "smug",
          "sound": "vitalik-zgusonca-am-luat-o-eu-pentru-drum.mp3"
        },
        {
          "id": "J14",
          "says": "Luni.",
          "replies": [
            {
              "says": "Să-ți fie de drum.",
              "tone": "amused",
              "sound": "player-sa-ti-fie-de-drum.mp3"
            }
          ],
          "tone": "upset, hurt",
          "sound": "vitalik-luni.mp3"
        },
        {
          "id": "J5",
          "says": "Davai, noroc! Luni mă duc la Moscova!",
          "replies": [],
          "tone": "cheerful, out of breath",
          "sound": "vitalik-davai-noroc-luni-ma-duc-la-moscova.mp3"
        }
      ]
    },
    {
      "id": "28",
      "chapter": 2,
      "name": "Natașa",
      "x": 38.3,
      "z": 13.9,
      "turn": 3.14,
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "skin": "#e3b08c",
        "hairStyle": "bob",
        "hair": "#281f20",
        "iris": "brown",
        "height": 166,
        "face": {
          "length": -60,
          "cheeks": 80,
          "jaw": -30,
          "chin": -35,
          "spacing": 30,
          "size": 45,
          "tilt": 20,
          "brow": 30,
          "noseWidth": 20,
          "noseDepth": -50,
          "bridge": -40,
          "mouth": -15,
          "lips": 70,
          "weight": 20,
          "own": 37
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
        "hatColour": "#1d1a1c",
        "complexion": {
          "pores": 25,
          "freckles": 10,
          "lines": 12,
          "shine": 34
        }
      },
      "act": "smoke",
      "voice": "kzOjSddNpacn5uKPKxDC",
      "talk": [
        {
          "id": "Na1",
          "says": "Eu iau tăt zahăru’ și-l vînd la bazar. Asta nu-i rînd. Asta-i biznes.",
          "replies": [
            {
              "says": "Și cine-l cumpără?",
              "to": "Na2",
              "tone": "curious",
              "sound": "player-si-cine-l-cumpara.mp3"
            }
          ],
          "if": "!eight",
          "next": "Na2",
          "tone": "bored, proud of it",
          "sound": "natasa-eu-iau-tat-zaharu-si-l-vind-la-bazar-a.mp3"
        },
        {
          "id": "Na2",
          "says": "Cei care stau după mine.",
          "replies": [
            {
              "says": "Mersi, Natașa.",
              "tone": "amused",
              "sound": "player-mersi-natasa.mp3"
            }
          ],
          "tone": "deadpan",
          "sound": "natasa-cei-care-stau-dupa-mine.mp3"
        },
        {
          "id": "In1",
          "says": "Vrei zahăr? Vină la bazar, de la zece. Ție îți fac schidcă.",
          "replies": [
            {
              "says": "Și cu cît mi-l dai?",
              "to": "In2",
              "tone": "curious",
              "sound": "player-si-cu-cit-mi-l-dai.mp3"
            }
          ],
          "if": "inside&!left_kilo&!served",
          "next": "In2",
          "tone": "bored, businesslike, chewing",
          "sound": "natasa-vrei-zahar-vina-la-bazar-de-la-zece-t.mp3"
        },
        {
          "id": "In2",
          "says": "De două ori mai scump. La străini îi de trei ori.",
          "replies": [
            {
              "says": "Mersi, Natașa.",
              "tone": "amused",
              "sound": "player-mersi-natasa.mp3"
            }
          ],
          "tone": "deadpan",
          "sound": "natasa-de-doua-ori-mai-scump-la-straini-ii-de.mp3"
        }
      ]
    },
    {
      "id": "29",
      "chapter": 2,
      "name": "Lena",
      "x": 38.3,
      "z": 6.9,
      "turn": 3.14,
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "skin": "#e3b08c",
        "hairStyle": "fringe",
        "hair": "#5a3a24",
        "height": 173,
        "face": {
          "length": 60,
          "cheeks": -30,
          "jaw": 35,
          "chin": 50,
          "spacing": -25,
          "size": -10,
          "tilt": 5,
          "brow": -20,
          "noseWidth": -5,
          "noseDepth": 65,
          "bridge": 60,
          "mouth": 25,
          "lips": -30,
          "weight": -15,
          "age": 18,
          "own": -31
        },
        "jacket": "sheepskin",
        "jacketColour": "#7a4a28",
        "top": "cable sweater",
        "shirt": "#b9b19c",
        "bottom": "jeans",
        "trousers": "#38506e",
        "footwear": "boots",
        "shoes": "#2a1c14",
        "complexion": {
          "pores": 40,
          "freckles": 40,
          "lines": 30,
          "shine": 34
        },
        "iris": "hazel"
      },
      "act": "seeds",
      "voice": "gCte8DU5EgI3W1KcuLSA",
      "talk": [
        {
          "id": "Le1",
          "says": "Rîndu-i după colț. Da’ dacă ajungi pînă la mine, îți țin locu’.",
          "if": "!eight",
          "next": "Le1",
          "replies": [
            {
              "says": "Ajung.",
              "tone": "confident",
              "sound": "player-ajung.mp3"
            }
          ],
          "tone": "friendly, chewing seeds",
          "sound": "lena-rindu-i-dupa-colt-da-daca-ajungi-pina.mp3"
        },
        {
          "id": "R14",
          "says": "Tanti Valentina, da’ sumca asta-i la rînd?",
          "if": "inside&!served",
          "replies": [],
          "to": "R15",
          "next": "R17",
          "tone": "courteous, chewing gum",
          "sound": "lena-tanti-valentina-da-sumca-asta-i-la-rin.mp3"
        },
        {
          "id": "R15",
          "says": "Îi. De la patru.",
          "by": "Tanti Valentina",
          "replies": [],
          "to": "R16",
          "tone": "calm",
          "sound": "tanti-valentina-ii-de-la-patru.mp3"
        },
        {
          "id": "R16",
          "says": "Da’ eu îs om!",
          "replies": [],
          "to": "R17",
          "tone": "indignant",
          "sound": "lena-da-eu-is-om.mp3"
        },
        {
          "id": "R17",
          "says": "Atunci trebuia să vii la patru.",
          "by": "Tanti Valentina",
          "replies": [
            {
              "says": "Înapoi, Lena. Sumca a fost prima.",
              "tone": "plain",
              "sound": "player-inapoi-lena-sumca-a-fost-prima.mp3"
            }
          ],
          "tone": "calm",
          "sound": "tanti-valentina-atunci-trebuia-sa-vii-la-patru.mp3"
        }
      ]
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
          "length": -35,
          "cheeks": 30,
          "jaw": 80,
          "chin": 35,
          "spacing": -12,
          "size": -40,
          "tilt": -10,
          "brow": -60,
          "noseWidth": 60,
          "noseDepth": 35,
          "bridge": 40,
          "mouth": 20,
          "lips": -20,
          "weight": 45,
          "age": 38,
          "own": 80
        },
        "shape": {
          "weight": 50
        },
        "complexion": {
          "pores": 65,
          "freckles": 25,
          "lines": 50,
          "shine": 45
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
          "id": "C1",
          "says": "Primu’. Nu, alege.",
          "replies": [],
          "if": "written&!served&tin",
          "to": "P",
          "next": "P",
          "tone": "stern, almost respectful",
          "sound": "iurii-primu-nu-alege.mp3"
        },
        {
          "id": "C2",
          "says": "Operativ.",
          "replies": [],
          "if": "written&!served&left_tin&!tin",
          "to": "P",
          "next": "P",
          "tone": "gruff, impressed",
          "sound": "iurii-operativ.mp3"
        },
        {
          "id": "C3",
          "says": "Ce-a fost mai bun s-a dus.",
          "replies": [],
          "if": "written&!served&left_blanket&!left_tin",
          "to": "P",
          "next": "P",
          "tone": "gruff, brisk",
          "sound": "iurii-ce-a-fost-mai-bun-s-a-dus.mp3"
        },
        {
          "id": "C4",
          "says": "Zahăr a fost. Amu numai miroase.",
          "replies": [],
          "if": "written&!served&left_runner&!left_blanket",
          "to": "P",
          "next": "P",
          "tone": "dry",
          "sound": "iurii-zahar-a-fost-amu-numai-miroase.mp3"
        },
        {
          "id": "C5",
          "says": "Ce vezi, asta-i.",
          "replies": [],
          "if": "written&!served&left_glasses&!left_runner",
          "to": "P",
          "next": "P",
          "tone": "tired",
          "sound": "iurii-ce-vezi-asta-i.mp3"
        },
        {
          "id": "C6",
          "says": "Varză de mare.",
          "replies": [
            {
              "says": "Da’ altceva nu-i?",
              "to": "C7",
              "tone": "hopeful",
              "sound": "player-da-altceva-nu-i.mp3"
            },
            {
              "says": "Atunci, o varză.",
              "to": "C8",
              "set": "cabbage",
              "tone": "resigned",
              "sound": "player-atunci-o-varza.mp3"
            }
          ],
          "if": "written&!served&!left_glasses",
          "next": "C7",
          "tone": "bored, not looking up",
          "sound": "iurii-varza-de-mare.mp3"
        },
        {
          "id": "C7",
          "says": "Este. Altă varză de mare.",
          "replies": [
            {
              "says": "Atunci, o varză.",
              "to": "C8",
              "set": "cabbage",
              "tone": "resigned",
              "sound": "player-atunci-o-varza.mp3"
            }
          ],
          "tone": "bored",
          "sound": "iurii-este-alta-varza-de-mare.mp3"
        },
        {
          "id": "C8",
          "says": "Din optzeci și doi n-a luat nimeni. De jos nu lua, că se dărîmă tăt.",
          "replies": [
            {
              "says": "Cît îi?",
              "to": "V1",
              "sound": "player-cit-ii.mp3"
            }
          ],
          "if": "cabbage&!served",
          "tone": "surprised, moved",
          "sound": "iurii-din-optzeci-si-doi-n-a-luat-nimeni-de-j.mp3"
        },
        {
          "id": "P",
          "says": "Ce-ți dau?",
          "replies": [
            {
              "says": "Ceva pentru casă.",
              "to": "PH",
              "sound": "player-ceva-pentru-casa.mp3"
            }
          ],
          "tone": "gruff, brisk",
          "sound": "iurii-ce-ti-dau.mp3"
        },
        {
          "id": "PH",
          "says": "Pentru casă? Da’ ce, amu ai și casă?",
          "replies": [
            {
              "says": "Tăt. Cît îi?",
              "to": "V1",
              "if": "carpet|tin_taken|kilo|thermos|blanket|runner|cloth|glasses",
              "sound": "player-tat-cit-ii.mp3"
            },
            {
              "says": "Covoru’.",
              "to": "T_carpet",
              "set": "carpet",
              "if": "left_carpet",
              "sound": "player-covoru.mp3"
            },
            {
              "says": "Zgușoncă.",
              "to": "T_tin_taken",
              "set": "tin_taken",
              "if": "left_tin",
              "sound": "player-zgusonca.mp3"
            },
            {
              "says": "Zahăr.",
              "to": "T_kilo",
              "set": "kilo",
              "if": "left_kilo",
              "sound": "player-zahar.mp3"
            },
            {
              "says": "Termosu’.",
              "to": "T_thermos",
              "set": "thermos",
              "if": "left_thermos",
              "sound": "player-termosu.mp3"
            },
            {
              "says": "Pledu’ cu tigru.",
              "to": "T_blanket",
              "set": "blanket",
              "if": "left_blanket",
              "sound": "player-pledu-cu-tigru.mp3"
            },
            {
              "says": "Dorojca.",
              "to": "T_runner",
              "set": "runner",
              "if": "left_runner",
              "sound": "player-dorojca.mp3"
            },
            {
              "says": "Cleionca.",
              "to": "T_cloth",
              "set": "cloth",
              "if": "left_cloth",
              "sound": "player-cleionca.mp3"
            },
            {
              "says": "Paharele.",
              "to": "T_glasses",
              "set": "glasses",
              "if": "left_glasses",
              "tone": "plain",
              "sound": "player-paharele.mp3"
            }
          ],
          "tone": "surprised, amused",
          "sound": "iurii-pentru-casa-da-ce-amu-ai-si-casa.mp3"
        },
        {
          "id": "T_tin_taken",
          "says": "Ultima. Îi lovită, da’ înăuntru-i dulce. A picat numai o dată.",
          "replies": [],
          "to": "PH",
          "tone": "gruff, generous",
          "sound": "iurii-ultima-ii-lovita-da-inauntru-i-dulce.mp3"
        },
        {
          "id": "T_kilo",
          "says": "Un chil. Pe cîntar doarme mîța, da’ eu din mînă nu greșesc.",
          "replies": [],
          "to": "PH",
          "tone": "matter-of-fact",
          "sound": "iurii-un-chil-pe-cintar-doarme-mita-da-eu-d.mp3"
        },
        {
          "id": "T_carpet",
          "says": "De la Ungheni. Acolo leafa o dau în covoare. Cald au, pîine n-au.",
          "replies": [],
          "to": "W4",
          "tone": "matter-of-fact",
          "sound": "iurii-de-la-ungheni-acolo-leafa-o-dau-in-covo.mp3"
        },
        {
          "id": "T_thermos",
          "says": "Chinezesc. Ține cald o zi. Da’ ce torni în dînsu’, asta-i treaba ta.",
          "replies": [],
          "to": "W4",
          "tone": "knowingly",
          "sound": "iurii-chinezesc-tine-cald-o-zi-da-ce-torni.mp3"
        },
        {
          "id": "T_blanket",
          "says": "Turcesc. Să nu-l speli, că tigru’ se face mîță.",
          "replies": [],
          "to": "W4",
          "tone": "stern, confidential",
          "sound": "iurii-turcesc-sa-nu-l-speli-ca-tigru-se-fac.mp3"
        },
        {
          "id": "T_cloth",
          "says": "O ștergi cu cîrpa, și parcă n-a mîncat nimeni.",
          "replies": [],
          "to": "W4",
          "tone": "matter-of-fact",
          "sound": "iurii-o-stergi-cu-cirpa-si-parca-n-a-mincat-n.mp3"
        },
        {
          "id": "T_runner",
          "says": "Doi metri. Mai lung îi numai rîndu’ de afară.",
          "replies": [],
          "to": "W4",
          "tone": "dry",
          "sound": "iurii-doi-metri-mai-lung-ii-numai-rindu-de-a.mp3"
        },
        {
          "id": "T_glasses",
          "says": "Două. Erau șase, da’ patru n-au ajuns la Chișinău.",
          "replies": [],
          "to": "W4",
          "tone": "deadpan",
          "sound": "iurii-doua-erau-sase-da-patru-n-au-ajuns.mp3"
        },
        {
          "id": "V1",
          "says": "Banii.",
          "replies": [
            {
              "says": "Îs în batistă.",
              "to": "V2",
              "set": "served",
              "sound": "player-is-in-batista.mp3"
            }
          ],
          "tone": "gruff, brisk",
          "sound": "iurii-banii.mp3"
        },
        {
          "id": "V2",
          "says": "Da’ ce-i cu nodu’ ista? Îi al doilea azi.",
          "replies": [
            {
              "says": "Spasibo, Iurii.",
              "tone": "whispering",
              "sound": "player-spasibo-iurii.mp3"
            }
          ],
          "tone": "suspicious, struggling with a knot",
          "sound": "iurii-da-ce-i-cu-nodu-ista-ii-al-doilea-azi.mp3"
        },
        {
          "id": "W4",
          "says": "Banii pune-i lîngă mîță. Ea numără.",
          "if": "chapter_two",
          "next": "PH",
          "once": true,
          "replies": [
            {
              "says": "Covoru’.",
              "to": "T_carpet",
              "set": "carpet",
              "if": "left_carpet",
              "sound": "player-covoru.mp3"
            },
            {
              "says": "Termosu’.",
              "to": "T_thermos",
              "set": "thermos",
              "if": "left_thermos",
              "sound": "player-termosu.mp3"
            },
            {
              "says": "Pledu’ cu tigru.",
              "to": "T_blanket",
              "set": "blanket",
              "if": "left_blanket",
              "sound": "player-pledu-cu-tigru.mp3"
            },
            {
              "says": "Dorojca.",
              "to": "T_runner",
              "set": "runner",
              "if": "left_runner",
              "sound": "player-dorojca.mp3"
            },
            {
              "says": "Cleionca.",
              "to": "T_cloth",
              "set": "cloth",
              "if": "left_cloth",
              "sound": "player-cleionca.mp3"
            },
            {
              "says": "Paharele.",
              "to": "T_glasses",
              "set": "glasses",
              "if": "left_glasses",
              "tone": "plain",
              "sound": "player-paharele.mp3"
            },
            {
              "says": "Mersi.",
              "sound": "player-mersi.mp3"
            }
          ],
          "tone": "matter-of-fact",
          "sound": "iurii-banii-pune-i-linga-mita-ea-numara.mp3"
        },
        {
          "id": "W7",
          "says": "Poliță mai am. Marfă nu.",
          "if": "chapter_two",
          "next": "W7",
          "replies": [
            {
              "says": "Logic.",
              "tone": "amused",
              "sound": "player-logic.mp3"
            }
          ],
          "tone": "tired",
          "sound": "iurii-polita-mai-am-marfa-nu.mp3"
        },
        {
          "id": "W8",
          "says": "Ai venit după a doua? Așa cerere n-am avut din optzeci și doi.",
          "if": "chapter_two&cabbage",
          "next": "W8",
          "replies": [
            {
              "says": "Nu.",
              "tone": "plain",
              "sound": "player-nu.mp3"
            }
          ],
          "tone": "surprised, moved",
          "sound": "iurii-ai-venit-dupa-a-doua-asa-cerere-n-am-av.mp3"
        },
        {
          "id": "W1",
          "says": "La opt ai ales c-un ochi. Amu ai timp de amîndoi.",
          "if": "chapter_two&left_carpet&!carpet|chapter_two&left_thermos&!thermos|chapter_two&left_blanket&!blanket|chapter_two&left_runner&!runner|chapter_two&left_cloth&!cloth|chapter_two&left_glasses&!glasses",
          "next": "W2",
          "replies": [
            {
              "says": "Covoru’.",
              "to": "T_carpet",
              "set": "carpet",
              "if": "left_carpet",
              "sound": "player-covoru.mp3"
            },
            {
              "says": "Termosu’.",
              "to": "T_thermos",
              "set": "thermos",
              "if": "left_thermos",
              "sound": "player-termosu.mp3"
            },
            {
              "says": "Pledu’ cu tigru.",
              "to": "T_blanket",
              "set": "blanket",
              "if": "left_blanket",
              "sound": "player-pledu-cu-tigru.mp3"
            },
            {
              "says": "Dorojca.",
              "to": "T_runner",
              "set": "runner",
              "if": "left_runner",
              "sound": "player-dorojca.mp3"
            },
            {
              "says": "Cleionca.",
              "to": "T_cloth",
              "set": "cloth",
              "if": "left_cloth",
              "sound": "player-cleionca.mp3"
            },
            {
              "says": "Paharele.",
              "to": "T_glasses",
              "set": "glasses",
              "if": "left_glasses",
              "tone": "plain",
              "sound": "player-paharele.mp3"
            },
            {
              "says": "Zahăr.",
              "to": "W5",
              "sound": "player-zahar.mp3"
            },
            {
              "says": "Numai mă uit.",
              "to": "W6",
              "tone": "casual",
              "sound": "player-numai-ma-uit.mp3"
            }
          ],
          "tone": "dry",
          "sound": "iurii-la-opt-ai-ales-c-un-ochi-amu-ai-timp-de.mp3"
        },
        {
          "id": "W2",
          "says": "Jumate îs la cartoafe. Cealaltă jumate a uitat să iasă.",
          "next": "W3",
          "replies": [
            {
              "says": "Covoru’.",
              "to": "T_carpet",
              "set": "carpet",
              "if": "left_carpet",
              "sound": "player-covoru.mp3"
            },
            {
              "says": "Termosu’.",
              "to": "T_thermos",
              "set": "thermos",
              "if": "left_thermos",
              "sound": "player-termosu.mp3"
            },
            {
              "says": "Pledu’ cu tigru.",
              "to": "T_blanket",
              "set": "blanket",
              "if": "left_blanket",
              "sound": "player-pledu-cu-tigru.mp3"
            },
            {
              "says": "Dorojca.",
              "to": "T_runner",
              "set": "runner",
              "if": "left_runner",
              "sound": "player-dorojca.mp3"
            },
            {
              "says": "Cleionca.",
              "to": "T_cloth",
              "set": "cloth",
              "if": "left_cloth",
              "sound": "player-cleionca.mp3"
            },
            {
              "says": "Paharele.",
              "to": "T_glasses",
              "set": "glasses",
              "if": "left_glasses",
              "tone": "plain",
              "sound": "player-paharele.mp3"
            },
            {
              "says": "Zahăr.",
              "to": "W5",
              "sound": "player-zahar.mp3"
            },
            {
              "says": "Numai mă uit.",
              "tone": "casual",
              "sound": "player-numai-ma-uit.mp3"
            }
          ],
          "tone": "deadpan",
          "sound": "iurii-jumate-is-la-cartoafe-cealalta-jumate-a.mp3"
        },
        {
          "id": "W3",
          "says": "Iar tu? Pe vremuri atîta venea numai revizia.",
          "replies": [
            {
              "says": "Covoru’.",
              "to": "T_carpet",
              "set": "carpet",
              "if": "left_carpet",
              "sound": "player-covoru.mp3"
            },
            {
              "says": "Termosu’.",
              "to": "T_thermos",
              "set": "thermos",
              "if": "left_thermos",
              "sound": "player-termosu.mp3"
            },
            {
              "says": "Pledu’ cu tigru.",
              "to": "T_blanket",
              "set": "blanket",
              "if": "left_blanket",
              "sound": "player-pledu-cu-tigru.mp3"
            },
            {
              "says": "Dorojca.",
              "to": "T_runner",
              "set": "runner",
              "if": "left_runner",
              "sound": "player-dorojca.mp3"
            },
            {
              "says": "Cleionca.",
              "to": "T_cloth",
              "set": "cloth",
              "if": "left_cloth",
              "sound": "player-cleionca.mp3"
            },
            {
              "says": "Paharele.",
              "to": "T_glasses",
              "set": "glasses",
              "if": "left_glasses",
              "tone": "plain",
              "sound": "player-paharele.mp3"
            },
            {
              "says": "Numai mă uit.",
              "tone": "casual",
              "sound": "player-numai-ma-uit.mp3"
            }
          ],
          "tone": "gruff, amused",
          "sound": "iurii-iar-tu-pe-vremuri-atita-venea-numai-rev.mp3"
        },
        {
          "id": "W5",
          "says": "Joi. Da’ care joi, nu ți-am zis nică atunci.",
          "replies": [
            {
              "says": "Logic.",
              "tone": "amused",
              "sound": "player-logic.mp3"
            }
          ],
          "tone": "whispering, conspiratorial",
          "sound": "iurii-joi-da-care-joi-nu-ti-am-zis-nica-atu.mp3"
        },
        {
          "id": "W6",
          "says": "Uită-te. Pentru uitat încă nu-i rînd.",
          "replies": [],
          "tone": "bored",
          "sound": "iurii-uita-te-pentru-uitat-inca-nu-i-rind.mp3"
        },
        {
          "id": "U4",
          "says": "Da’ zgușonca ceea n-o vinzi?",
          "if": "served&tin_taken&!tin_tamara&!tin_sold&!tin_liuba&!tin_kept",
          "replies": [
            {
              "says": "Cît dai?",
              "to": "U5",
              "tone": "curious",
              "sound": "player-cit-dai.mp3"
            },
            {
              "says": "Nu.",
              "set": "tin_kept",
              "tone": "plain",
              "sound": "player-nu.mp3"
            }
          ],
          "next": "U5",
          "tone": "curious, casual",
          "sound": "iurii-da-zgusonca-ceea-n-o-vinzi.mp3"
        },
        {
          "id": "U5",
          "says": "Cinci lei.",
          "replies": [
            {
              "says": "Harașo.",
              "to": "U7",
              "set": "tin_sold",
              "tone": "plain",
              "sound": "player-haraso.mp3"
            },
            {
              "says": "Da’ mata mi-ai vîndut-o c-un leu.",
              "to": "U6",
              "tone": "quietly, dry",
              "sound": "player-da-mata-mi-ai-vindut-o-c-un-leu.mp3"
            },
            {
              "says": "Nu, o las pentru mine.",
              "set": "tin_kept",
              "tone": "quietly, dry",
              "sound": "player-nu-o-las-pentru-mine.mp3"
            }
          ],
          "tone": "bitter",
          "sound": "iurii-cinci-lei.mp3"
        },
        {
          "id": "U6",
          "says": "Atunci era lovită. Amu-i ultima.",
          "replies": [],
          "to": "U5",
          "tone": "knowingly, explaining",
          "sound": "iurii-atunci-era-lovita-amu-i-ultima.mp3"
        },
        {
          "id": "U7",
          "says": "Zgușoncă! Ultima! Zece lei!",
          "replies": [],
          "tone": "excited, shouting",
          "sound": "iurii-zgusonca-ultima-zece-lei.mp3"
        },
        {
          "id": "J3",
          "says": "Deschid. Cîte unu’!",
          "replies": [],
          "tone": "gruff, shouting from behind a door",
          "sound": "iurii-deschid-cite-unu.mp3"
        },
        {
          "id": "D1",
          "says": "Marfă-i numai pentru zece oameni!",
          "replies": [],
          "tone": "gruff, shouting from behind a door",
          "sound": "iurii-marfa-i-numai-pentru-zece-oameni.mp3"
        },
        {
          "id": "D2",
          "says": "Atunci nouă stau degeaba.",
          "replies": [],
          "tone": "gruff, shouting from behind a door",
          "sound": "iurii-atunci-noua-stau-degeaba.mp3"
        }
      ],
      "act": "stand",
      "voice": "VtIA9MjzkDKATgcPEVAQ"
    },
    {
      "id": "31",
      "name": "Galina, poștărița",
      "chapter": 2,
      "x": 38.3,
      "z": 12.9,
      "turn": 3.14,
      "act": "stand",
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
          "length": 30,
          "cheeks": 30,
          "jaw": -35,
          "chin": 25,
          "spacing": -10,
          "size": 5,
          "tilt": 15,
          "brow": 35,
          "noseWidth": -25,
          "noseDepth": 45,
          "bridge": 45,
          "mouth": 20,
          "weight": -10,
          "age": 42,
          "own": -5
        },
        "complexion": {
          "pores": 45,
          "freckles": 85,
          "lines": 45,
          "shine": 35
        },
        "jacket": "coat",
        "jacketColour": "#26365a",
        "top": "shirt",
        "shirt": "#8fa3b5",
        "bottom": "trousers",
        "trousers": "#23262d",
        "footwear": "boots",
        "shoes": "#2a1c14",
        "hat": "headscarf",
        "hatColour": "#2f7a48"
      },
      "voice": "gbLy9ep70G3JW53cTzFC",
      "talk": [
        {
          "id": "Ga1",
          "says": "Scrisori n-am. Da’ lîngă mine este loc, dacă ajungi.",
          "if": "!eight",
          "replies": [
            {
              "says": "Și mata ce iei?",
              "to": "Ga2",
              "tone": "curious",
              "sound": "player-si-mata-ce-iei.mp3"
            },
            {
              "says": "Spasibo, Galina.",
              "tone": "warm",
              "sound": "player-spasibo-galina.mp3"
            }
          ],
          "tone": "kind, a little tired",
          "sound": "galina-postarita-scrisori-n-am-da-linga-mine-este-loc.mp3",
          "next": "Ga2"
        },
        {
          "id": "Ga2",
          "says": "Cofe și un termos. Îmblu din ușă în ușă, și la un ceai nu mă cheamă nimeni. Mă chem singură.",
          "replies": [
            {
              "says": "Spasibo, Galina.",
              "tone": "warm",
              "sound": "player-spasibo-galina.mp3"
            }
          ],
          "tone": "kind, a little tired",
          "sound": "galina-postarita-cofe-si-un-termos-imblu-din-usa-in-usa.mp3"
        }
      ]
    },
    {
      "id": "32",
      "name": "Pavel Ivanovici",
      "chapter": 2,
      "x": 38.3,
      "z": 11.9,
      "turn": 3.14,
      "act": "behind",
      "look": {
        "complexion": {
          "pores": 60,
          "freckles": 30,
          "lines": 80,
          "shine": 30
        },
        "hairStyle": "short",
        "hair": "#b9b3ab",
        "beard": "goatee",
        "skin": "#e8bf9f",
        "iris": "grey",
        "build": "lean",
        "height": 178,
        "face": {
          "length": 70,
          "cheeks": -60,
          "jaw": -45,
          "chin": 15,
          "spacing": -18,
          "size": -10,
          "tilt": -12,
          "brow": -10,
          "noseWidth": -20,
          "noseDepth": 60,
          "bridge": 35,
          "mouth": -6,
          "lips": -45,
          "weight": -50,
          "age": 74,
          "own": 54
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
      "voice": "8nBBDfYxYXmDNaqTCxPH",
      "talk": [
        {
          "id": "Pv1",
          "says": "Pensia pe septembrie mi-au dat-o în becuri. Azi aș vrea ceva de mîncare.",
          "replies": [
            {
              "says": "Și ce-ați făcut cu becurile?",
              "to": "Pv2",
              "tone": "curious",
              "sound": "player-si-ce-ati-facut-cu-becurile.mp3"
            }
          ],
          "if": "!eight",
          "next": "Pv2",
          "tone": "courteous, tired",
          "sound": "pavel-ivanovici-pensia-pe-septembrie-mi-au-dat-o-in-becu.mp3"
        },
        {
          "id": "Pv2",
          "says": "Le-am pus. Amu văd foarte bine că frigiderul îi gol. Stau după picioarele lui Bush.",
          "replies": [
            {
              "says": "Logic.",
              "tone": "amused",
              "sound": "player-logic.mp3"
            }
          ],
          "tone": "courteous, lecturing",
          "sound": "pavel-ivanovici-le-am-pus-amu-vad-foarte-bine-ca-frigid.mp3"
        }
      ]
    },
    {
      "id": "33",
      "name": "Tanti Liuba",
      "if": "served",
      "chapter": 2,
      "x": 34.2,
      "z": 19.4,
      "turn": -1.8,
      "act": "stand",
      "look": {
        "body": "female",
        "bodyHair": "smooth",
        "complexion": {
          "pores": 70,
          "freckles": 40,
          "lines": 92,
          "shine": 28
        },
        "hairStyle": "bun",
        "hair": "#b9b3ab",
        "skin": "#e3b08c",
        "iris": "grey",
        "build": "classic",
        "height": 156,
        "face": {
          "length": -55,
          "cheeks": 70,
          "jaw": 20,
          "chin": -30,
          "spacing": 10,
          "size": -25,
          "tilt": -45,
          "brow": -10,
          "noseWidth": 50,
          "noseDepth": 20,
          "bridge": -35,
          "mouth": -5,
          "lips": -50,
          "weight": 75,
          "age": 88,
          "own": 64
        },
        "shape": {
          "weight": 70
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
      "voice": "SiPrAOfj9lsJNCulPAR3",
      "talk": [
        {
          "id": "Z1",
          "says": "Nu, ce-ai luat?",
          "replies": [
            {
              "says": "Zahăr. Un chil.",
              "to": "Z2",
              "if": "kilo&!cabbage",
              "sound": "player-zahar-un-chil.mp3"
            },
            {
              "says": "Zahăr nu mi-a ajuns.",
              "to": "Z3",
              "if": "!kilo&!cabbage",
              "tone": "ashamed",
              "sound": "player-zahar-nu-mi-a-ajuns.mp3"
            },
            {
              "says": "Varză de mare.",
              "to": "Z4",
              "if": "cabbage",
              "tone": "ashamed",
              "sound": "player-varza-de-mare.mp3"
            }
          ],
          "if": "served&!sugar",
          "next": "Z5",
          "tone": "curious, warm",
          "sound": "tanti-liuba-nu-ce-ai-luat.mp3"
        },
        {
          "id": "Z2",
          "says": "Maladeț. Ista-i al tău, să știi.",
          "replies": [],
          "to": "Z5",
          "tone": "proud",
          "sound": "tanti-liuba-maladet-ista-i-al-tau-sa-stii.mp3"
        },
        {
          "id": "Z3",
          "says": "Las’, puiule. Zahăr avem.",
          "replies": [],
          "to": "Z5",
          "tone": "calm, knowingly",
          "sound": "tanti-liuba-las-puiule-zahar-avem.mp3"
        },
        {
          "id": "Z4",
          "says": "Varză? Din optzeci și doi, tu ești primu’.",
          "replies": [],
          "to": "Z5",
          "tone": "astonished, kind",
          "sound": "tanti-liuba-varza-din-optzeci-si-doi-tu-esti-primu.mp3"
        },
        {
          "id": "Z5",
          "says": "Amu ia și sumca ceea, că-i grea.",
          "replies": [
            {
              "says": "Care sumcă?",
              "to": "Z6",
              "tone": "surprised",
              "sound": "player-care-sumca.mp3"
            }
          ],
          "tone": "matter-of-fact, casual",
          "sound": "tanti-liuba-amu-ia-si-sumca-ceea-ca-i-grea.mp3"
        },
        {
          "id": "Z6",
          "says": "Care stă prima de la patru. Îi a mea.",
          "replies": [
            {
              "says": "Da’ pe mine m-ai trezit la cinci!",
              "to": "Z7",
              "tone": "indignant",
              "sound": "player-da-pe-mine-m-ai-trezit-la-cinci.mp3"
            },
            {
              "says": "Și ce-i în ea?",
              "to": "Z8",
              "tone": "curious",
              "sound": "player-si-ce-i-in-ea.mp3"
            }
          ],
          "tone": "calm, simply",
          "sound": "tanti-liuba-care-sta-prima-de-la-patru-ii-a-mea.mp3"
        },
        {
          "id": "Z7",
          "says": "La patru dormeai așa de dulce. Și singur nu te-ai fi dus.",
          "replies": [
            {
              "says": "Și ce-i în ea?",
              "to": "Z8",
              "tone": "curious",
              "sound": "player-si-ce-i-in-ea.mp3"
            }
          ],
          "tone": "tender",
          "sound": "tanti-liuba-la-patru-dormeai-asa-de-dulce-si-singur.mp3"
        },
        {
          "id": "Z8",
          "says": "Sumca a stat frumos, și a ales. Zahăr, zahăr și zahăr.",
          "replies": [
            {
              "says": "Și la ce-ți trebuie trei?",
              "to": "Z9",
              "set": "sugar",
              "tone": "amused",
              "sound": "player-si-la-ce-ti-trebuie-trei.mp3"
            }
          ],
          "tone": "proud, mischievous",
          "sound": "tanti-liuba-sumca-a-stat-frumos-si-a-ales-zahar-z.mp3"
        },
        {
          "id": "Z9",
          "says": "Unu’ pentru băiet, unu’ pentru baba neagră. Despre al treilea îți zic acasă.",
          "replies": [
            {
              "says": "Harașo.",
              "tone": "plain",
              "sound": "player-haraso.mp3"
            }
          ],
          "tone": "warm, secretive",
          "sound": "tanti-liuba-unu-pentru-baiet-unu-pentru-baba-neag.mp3"
        },
        {
          "id": "E1",
          "says": "Cînd era mic, îl lăsam să țină rîndu’, și eu fugeam la lucru. Avea șase ani.",
          "if": "home",
          "replies": [
            {
              "says": "Și nu se temea?",
              "to": "E2",
              "tone": "soft, curious",
              "sound": "player-si-nu-se-temea.mp3"
            },
            {
              "says": "Și-l ținea?",
              "to": "E3",
              "tone": "soft, curious",
              "sound": "player-si-l-tinea.mp3"
            }
          ],
          "next": "E6",
          "tone": "wistful, remembering",
          "sound": "tanti-liuba-cind-era-mic-il-lasam-sa-tina-rindu-s.mp3"
        },
        {
          "id": "E2",
          "says": "Zicea: mamă, da’ dacă vine rîndu’, și tu nu te-ai întors?",
          "replies": [
            {
              "says": "Și ce-i ziceai?",
              "to": "E4",
              "tone": "soft, curious",
              "sound": "player-si-ce-i-ziceai.mp3"
            }
          ],
          "tone": "wistful",
          "sound": "tanti-liuba-zicea-mama-da-daca-vine-rindu-si-tu.mp3"
        },
        {
          "id": "E3",
          "says": "Nici unu’ n-a pierdut. Numai mă întreba, de fiecare dată.",
          "replies": [
            {
              "says": "Ce te întreba?",
              "to": "E2",
              "tone": "soft, curious",
              "sound": "player-ce-te-intreba.mp3"
            }
          ],
          "tone": "proud",
          "sound": "tanti-liuba-nici-unu-n-a-pierdut-numai-ma-intreba.mp3"
        },
        {
          "id": "E4",
          "says": "Că mă întorc. Și m-am întors tătdeauna.",
          "replies": [],
          "to": "E5",
          "tone": "softly",
          "sound": "tanti-liuba-ca-ma-intorc-si-m-am-intors-tatdeauna.mp3"
        },
        {
          "id": "E5",
          "says": "Amu țin eu rîndu’.",
          "replies": [
            {
              "says": "Se întoarce, tanti Liuba.",
              "to": "E6",
              "tone": "warm",
              "sound": "player-se-intoarce-tanti-liuba.mp3"
            },
            {
              "says": "Stau și eu cu mata.",
              "to": "E6",
              "tone": "warm",
              "sound": "player-stau-si-eu-cu-mata.mp3"
            }
          ],
          "tone": "wistful, quiet",
          "sound": "tanti-liuba-amu-tin-eu-rindu.mp3"
        },
        {
          "id": "E6",
          "says": "Na. Un chil îi al tău. Să ai cu ce primi omu’, cînd îți vine cineva la ceai.",
          "replies": [
            {
              "says": "La mine nu vine nimeni.",
              "to": "E7",
              "tone": "quietly, dry",
              "sound": "player-la-mine-nu-vine-nimeni.mp3"
            },
            {
              "says": "Mersi, tanti Liuba.",
              "to": "E7",
              "sound": "player-mersi-tanti-liuba.mp3"
            }
          ],
          "next": "E7",
          "tone": "cheerful, brisk",
          "sound": "tanti-liuba-na-un-chil-ii-al-tau-sa-ai-cu-ce-primi.mp3"
        },
        {
          "id": "E7",
          "says": "Vine, puiule. La cine are zahăr, tătdeauna vine cineva.",
          "replies": [
            {
              "says": "Care zahăr? Cartoafe.",
              "set": "sugar_got",
              "tone": "quietly, dry",
              "sound": "player-care-zahar-cartoafe.mp3"
            }
          ],
          "tone": "warm, certain",
          "sound": "tanti-liuba-vine-puiule-la-cine-are-zahar-tatdeau.mp3"
        },
        {
          "id": "U8",
          "says": "Da’ ce ai aici așa tare?",
          "if": "home&tin_taken&!tin_tamara&!tin_sold&!tin_liuba",
          "replies": [
            {
              "says": "Zgușoncă. Pentru baba neagră.",
              "to": "U9",
              "set": "tin_liuba",
              "tone": "quietly, dry",
              "sound": "player-zgusonca-pentru-baba-neagra.mp3"
            },
            {
              "says": "Cartoafe.",
              "to": "U10",
              "tone": "quietly, dry",
              "sound": "player-cartoafe.mp3"
            }
          ],
          "next": "E1",
          "tone": "curious",
          "sound": "tanti-liuba-da-ce-ai-aici-asa-tare.mp3"
        },
        {
          "id": "U9",
          "says": "Cu zgușoncă? Atunci nu mai îi babă neagră. Atunci îi tort.",
          "replies": [],
          "to": "E1",
          "tone": "surprised",
          "sound": "tanti-liuba-cu-zgusonca-atunci-nu-mai-ii-baba-neagr.mp3"
        },
        {
          "id": "U10",
          "says": "Harașo. Să crească mari.",
          "replies": [],
          "to": "E1",
          "tone": "knowingly",
          "sound": "tanti-liuba-haraso-sa-creasca-mari.mp3"
        },
        {
          "id": "W1",
          "says": "Primu’! Din nouășpe! Am să le zic la tăți, pînă la Paști.",
          "if": "home&tin",
          "replies": [],
          "to": "U8",
          "next": "U8",
          "tone": "proud, delighted",
          "sound": "tanti-liuba-primu-din-nouaspe.mp3"
        },
        {
          "id": "W2",
          "says": "Bine, puiule. Nici primu’, nici ultimu’. Așa se trăiește mult.",
          "if": "home&!tin&left_glasses",
          "replies": [],
          "to": "U8",
          "next": "U8",
          "tone": "calm, warm",
          "sound": "tanti-liuba-bine-puiule-nici-primu-nici-ultimu.mp3"
        },
        {
          "id": "W3",
          "says": "Ultimu’. Nu-i nică. Cineva trebuie să stingă și lumina.",
          "if": "home&!tin&!left_glasses",
          "replies": [],
          "to": "U8",
          "next": "U8",
          "tone": "comforting, dry",
          "sound": "tanti-liuba-ultimu-nu-i-nica.mp3"
        }
      ]
    },
    {
      "id": "34",
      "name": "Tamara",
      "chapter": 2,
      "x": 38.3,
      "z": 9.9,
      "turn": 3.14,
      "act": "seeds",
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
          "length": -5,
          "cheeks": 50,
          "jaw": -20,
          "chin": -10,
          "spacing": 15,
          "size": 10,
          "tilt": 35,
          "brow": 15,
          "noseWidth": 25,
          "noseDepth": -10,
          "bridge": -30,
          "mouth": 15,
          "lips": 50,
          "weight": 35,
          "age": 12,
          "own": -84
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
        "hatColour": "#b9b19c",
        "complexion": {
          "pores": 38,
          "freckles": 20,
          "lines": 22,
          "shine": 40
        }
      },
      "voice": "kZXTQfulCLOSFsxuZQHx",
      "talk": [
        {
          "id": "Ta1",
          "says": "Eu după cleioncă stau. Pe cea veche a mîncat-o cel mic.",
          "replies": [
            {
              "says": "Pe tătă?",
              "to": "Ta2",
              "tone": "surprised",
              "sound": "player-pe-tata.mp3"
            }
          ],
          "if": "!eight",
          "next": "Ta2",
          "tone": "calm, resigned",
          "sound": "tamara-eu-dupa-cleionca-stau-pe-cea-veche-a-mi.mp3"
        },
        {
          "id": "Ta2",
          "says": "Numai colțurile. La mijloc nu ajunge.",
          "replies": [
            {
              "says": "Și asta-i drept.",
              "tone": "thoughtful",
              "sound": "player-si-asta-i-drept.mp3"
            }
          ],
          "tone": "matter-of-fact",
          "sound": "tamara-numai-colturile-la-mijloc-nu-ajunge.mp3"
        },
        {
          "id": "U1",
          "says": "Nu te uita, mamă. Nu-i a noastră.",
          "if": "served&tin_taken&!tin_tamara&!tin_sold&!tin_liuba",
          "replies": [
            {
              "says": "Amu îi a voastră.",
              "to": "U2",
              "set": "tin_tamara",
              "tone": "warm",
              "sound": "player-amu-ii-a-voastra.mp3"
            },
            {
              "says": "Frig azi, Tamara.",
              "to": "U3",
              "tone": "warm",
              "sound": "player-frig-azi-tamara.mp3"
            }
          ],
          "next": "U3",
          "tone": "gently, quiet",
          "sound": "tamara-nu-te-uita-mama-nu-i-a-noastra.mp3"
        },
        {
          "id": "U2",
          "says": "Mersi. Asta am s-o țin minte.",
          "replies": [
            {
              "says": "N-ai pentru ce.",
              "sound": "player-n-ai-pentru-ce.mp3"
            }
          ],
          "tone": "warm, simple",
          "sound": "tamara-mersi-asta-am-s-o-tin-minte.mp3"
        },
        {
          "id": "U3",
          "says": "Frig.",
          "replies": [],
          "tone": "calm",
          "sound": "tamara-frig.mp3"
        },
        {
          "id": "T1",
          "says": "Da’ acolo ce ai?",
          "replies": [
            {
              "says": "O găinușă, pentru copii.",
              "to": "T2",
              "set": "tamara_toy_chicken",
              "if": "stall_toy_chicken&!home_toy_chicken",
              "tone": "warm",
              "sound": "player-o-gainusa-pentru-copii.mp3"
            },
            {
              "says": "O minge, pentru copii.",
              "to": "T2",
              "set": "tamara_toy_ball",
              "if": "stall_toy_ball&!home_toy_ball",
              "tone": "warm",
              "sound": "player-o-minge-pentru-copii.mp3"
            },
            {
              "says": "O mașinuță, pentru copii.",
              "to": "T2",
              "set": "tamara_toy_car",
              "if": "stall_toy_car&!home_toy_car",
              "tone": "warm",
              "sound": "player-o-masinuta-pentru-copii.mp3"
            },
            {
              "says": "O nevaleașcă, pentru copii.",
              "to": "T2",
              "set": "tamara_toy_roly",
              "if": "stall_toy_roly&!home_toy_roly",
              "tone": "warm",
              "sound": "player-o-nevaleasca-pentru-copii.mp3"
            },
            {
              "says": "O păpușă, pentru copii.",
              "to": "T2",
              "set": "tamara_toy_doll",
              "if": "stall_toy_doll&!home_toy_doll",
              "tone": "warm",
              "sound": "player-o-papusa-pentru-copii.mp3"
            },
            {
              "says": "Nică. Mă duc acasă.",
              "tone": "casually",
              "sound": "player-nica-ma-duc-acasa.mp3"
            }
          ],
          "if": "chapter_two&stall_toy_chicken&!home_toy_chicken&!tamara_toy_chicken&!tamara_toy_ball&!tamara_toy_car&!tamara_toy_roly&!tamara_toy_doll|chapter_two&stall_toy_ball&!home_toy_ball&!tamara_toy_chicken&!tamara_toy_ball&!tamara_toy_car&!tamara_toy_roly&!tamara_toy_doll|chapter_two&stall_toy_car&!home_toy_car&!tamara_toy_chicken&!tamara_toy_ball&!tamara_toy_car&!tamara_toy_roly&!tamara_toy_doll|chapter_two&stall_toy_roly&!home_toy_roly&!tamara_toy_chicken&!tamara_toy_ball&!tamara_toy_car&!tamara_toy_roly&!tamara_toy_doll|chapter_two&stall_toy_doll&!home_toy_doll&!tamara_toy_chicken&!tamara_toy_ball&!tamara_toy_car&!tamara_toy_roly&!tamara_toy_doll",
          "tone": "curious, amused",
          "next": "T1",
          "once": true,
          "sound": "tamara-da-acolo-ce-ai.mp3"
        },
        {
          "id": "T2",
          "says": "Una la cinci copii? Amu o să fie război.",
          "replies": [
            {
              "says": "Atunci o iau înapoi.",
              "to": "T3",
              "tone": "teasing",
              "sound": "player-atunci-o-iau-inapoi.mp3"
            }
          ],
          "tone": "laughing, tired",
          "sound": "tamara-una-la-cinci-copii-amu-o-sa-fie-razboi.mp3"
        },
        {
          "id": "T3",
          "says": "Dă-o încoa. Măcar o să știu pentru ce se bat.",
          "replies": [
            {
              "says": "N-ai pentru ce.",
              "sound": "player-n-ai-pentru-ce.mp3"
            }
          ],
          "tone": "warm, deadpan",
          "sound": "tamara-da-o-incoa-macar-o-sa-stiu-pentru-ce-se.mp3"
        }
      ]
    },
    {
      "id": "35",
      "chapter": 3,
      "name": "Vadic",
      "x": 9.5,
      "z": -27,
      "turn": 1.571,
      "height": 3.7,
      "act": "lean smoke",
      "look": {
        "hairStyle": "crew cut",
        "hair": "#5a3a24",
        "beard": "shadow",
        "skin": "#e3b08c",
        "iris": "green",
        "build": "lean",
        "height": 166,
        "face": {
          "length": 20,
          "cheeks": -45,
          "jaw": -40,
          "chin": -30,
          "spacing": -10,
          "size": 20,
          "tilt": -10,
          "brow": -35,
          "noseWidth": -15,
          "noseDepth": 45,
          "bridge": 25,
          "mouth": -10,
          "lips": -15,
          "weight": -55,
          "age": 18,
          "own": 70
        },
        "complexion": {
          "pores": 55,
          "freckles": 30,
          "lines": 10,
          "shine": 50
        },
        "shape": {
          "shoulders": 12,
          "chest": 15,
          "waist": 14,
          "arms": 18,
          "thighs": 14,
          "calves": 18
        },
        "jacket": "tracksuit",
        "jacketColour": "#4a2f63",
        "top": "tee",
        "shirt": "#b9b19c",
        "bottom": "track pants",
        "trousers": "#4a2f63",
        "footwear": "shoes",
        "shoes": "#141111",
        "hat": "flat cap",
        "hatColour": "#2b2724"
      },
      "notes": "A bandit in his own head, calls himself Taison. Every threat of his falls apart by itself. About twenty, short and thin, the tracksuit is too big. Away for two months: his grandmother, the potatoes. For rap.",
      "talk": [
        {
          "id": "S1",
          "says": "Slîș, pațan! Ia vină încoa. Din ce raion ești?",
          "if": "!rap&!rock",
          "replies": [
            {
              "says": "De aici. De la 79.",
              "to": "S2",
              "sound": "player-de-aici-de-la-79.mp3",
              "tone": "calm"
            },
            {
              "says": "Din ista. Da’ voi din care?",
              "to": "S4",
              "sound": "player-din-ista-da-voi-din-care.mp3",
              "tone": "dry"
            }
          ],
          "next": "S12",
          "tone": "blocking the way, a tough street voice",
          "sound": "vadic-slis-patan-ia-vina-incoa-din-ce-raion.mp3"
        },
        {
          "id": "S2",
          "says": "A, vecinu’! Bună seara.",
          "by": "Jora",
          "replies": [],
          "to": "S3",
          "tone": "warm, pleased",
          "sound": "jora-a-vecinu-buna-seara.mp3"
        },
        {
          "id": "S4",
          "says": "Tot de aișea. De mai sus.",
          "by": "Jora",
          "replies": [],
          "to": "S3",
          "tone": "friendly, helpful",
          "sound": "jora-tot-de-aisea-de-mai-sus.mp3"
        },
        {
          "id": "S3",
          "says": "Jora! Noi îl speriem!",
          "replies": [],
          "to": "S5",
          "tone": "hissing",
          "sound": "vadic-jora-noi-il-speriem.mp3"
        },
        {
          "id": "S5",
          "says": "Scuze. … Amu îți rup mînile. Și îți duc eu sumca, pînă se prind la loc.",
          "by": "Jora",
          "replies": [],
          "to": "S6",
          "tone": "sheepish, then a dark, menacing growl",
          "sound": "jora-scuze-amu-iti-rup-minile-si-iti-duc-eu-sumca-pina-se-pr.mp3"
        },
        {
          "id": "S6",
          "says": "Tu știi cine-s eu? Eu-s Taison!",
          "replies": [
            {
              "says": "Nu semeni.",
              "to": "S7",
              "sound": "player-nu-semeni.mp3",
              "tone": "dry"
            },
            {
              "says": "Nu v-am mai văzut.",
              "to": "S8",
              "sound": "player-nu-v-am-mai-vazut.mp3",
              "tone": "calm"
            }
          ],
          "tone": "chest out",
          "sound": "vadic-tu-stii-cine-s-eu-eu-s-taison.mp3"
        },
        {
          "id": "S7",
          "says": "Da, tăți îi zic așa.",
          "by": "Jora",
          "replies": [],
          "to": "S8",
          "tone": "apologetic",
          "sound": "jora-da-tati-ii-zic-asa.mp3"
        },
        {
          "id": "S8",
          "says": "Noi două luni am fost plecați. Poneal? Plecați.",
          "replies": [],
          "to": "S9",
          "tone": "hard, full of meaning",
          "sound": "vadic-noi-doua-luni-am-fost-plecati-poneal-p.mp3"
        },
        {
          "id": "S9",
          "says": "La bunica, la cartoafe.",
          "by": "Jora",
          "replies": [],
          "to": "S10",
          "tone": "friendly, helpful",
          "sound": "jora-la-bunica-la-cartoafe.mp3"
        },
        {
          "id": "S10",
          "says": "Vadic! Ți-ai luat fularu’?",
          "by": "Mama lu’ Vadic",
          "replies": [],
          "to": "S11",
          "tone": "shouting down the stairwell",
          "sound": "mama-lu-vadic-vadic-ti-ai-luat-fularu.mp3"
        },
        {
          "id": "S11",
          "says": "Luat, mamă!",
          "replies": [],
          "to": "S12",
          "tone": "shouting up the stairwell to his mother, embarrassed",
          "sound": "vadic-luat-mama.mp3"
        },
        {
          "id": "S12",
          "says": "O întrebare, și filtrează bazaru’. Rap ori rock? Greșești, te duci acasă și mai ieși o dată.",
          "replies": [
            {
              "says": "Rap.",
              "to": "S16",
              "sound": "player-rap.mp3",
              "tone": "firm"
            },
            {
              "says": "Rock.",
              "to": "S19",
              "sound": "player-rock.mp3",
              "tone": "firm"
            },
            {
              "says": "Da’ Backstreet Boys?",
              "set": "boys_said",
              "to": "S13",
              "sound": "player-da-backstreet-boys.mp3",
              "tone": "innocent"
            }
          ],
          "tone": "menacing again, twice as hard",
          "sound": "vadic-o-intrebare-si-filtreaza-bazaru-rap-o.mp3"
        },
        {
          "id": "S13",
          "says": "Ne poneal! Cine ascultă așa ceva?!",
          "replies": [],
          "to": "S14",
          "tone": "threatening",
          "sound": "vadic-ne-poneal-cine-asculta-asa-ceva.mp3"
        },
        {
          "id": "S14",
          "says": "Tu. Îi știi pe tăți cinci pe nume.",
          "by": "Jora",
          "replies": [],
          "to": "S15",
          "tone": "friendly, helpful",
          "sound": "jora-tu-ii-stii-pe-tati-cinci-pe-nume.mp3"
        },
        {
          "id": "S15",
          "says": "Noi n-am auzit nică. Zi altceva.",
          "replies": [
            {
              "says": "Rap.",
              "to": "S16",
              "sound": "player-rap.mp3",
              "tone": "firm"
            },
            {
              "says": "Rock.",
              "to": "S19",
              "sound": "player-rock.mp3",
              "tone": "firm"
            }
          ],
          "tone": "through his teeth",
          "sound": "vadic-noi-n-am-auzit-nica-zi-altceva.mp3"
        },
        {
          "id": "S16",
          "says": "Vot! Pațan de-al nostru! Jora, nu-l bate!",
          "replies": [],
          "to": "S17",
          "tone": "shouting with joy",
          "sound": "vadic-vot-patan-de-al-nostru-jora-nu-l-bate.mp3"
        },
        {
          "id": "S17",
          "says": "Da’ eu nici nu vroiam.",
          "by": "Jora",
          "replies": [],
          "to": "S18",
          "tone": "surprised",
          "sound": "jora-da-eu-nici-nu-vroiam.mp3"
        },
        {
          "id": "S18",
          "says": "Na, bratan. O pierzi, te găsesc. Pe-o parte îi rap. Pe cealaltă… coroce, tot rap. Al meu. Da’ ce rîzi?!",
          "replies": [
            {
              "says": "Mersi. Da’ pe ce s-o ascult?",
              "set": "rap",
              "to": "S23",
              "sound": "player-mersi-da-pe-ce-s-o-ascult.mp3",
              "tone": "puzzled"
            },
            {
              "says": "Eu am numai radio. Radiou’ n-are gaură.",
              "set": "rap",
              "to": "S24",
              "sound": "player-eu-am-numai-radio-radiou-n-are-gaura.mp3",
              "tone": "dry"
            }
          ],
          "tone": "threatening, then shy, then threatening",
          "sound": "vadic-na-bratan-o-pierzi-te-gasesc-pe-o-pa.mp3"
        },
        {
          "id": "S19",
          "says": "Rock? Ia zi zece grupe.",
          "by": "Jora",
          "replies": [
            {
              "says": "Nirvana.",
              "to": "S20",
              "sound": "player-nirvana.mp3",
              "tone": "calm"
            },
            {
              "says": "Kino.",
              "to": "S20",
              "sound": "player-kino.mp3",
              "tone": "calm"
            }
          ],
          "tone": "a strict examiner",
          "sound": "jora-rock-ia-zi-zece-grupe.mp3"
        },
        {
          "id": "S20",
          "says": "Harașo. Eu tot numai una știu.",
          "by": "Jora",
          "replies": [],
          "to": "S21",
          "tone": "a slow nod, honest",
          "sound": "jora-haraso-eu-tot-numai-una-stiu.mp3"
        },
        {
          "id": "S21",
          "says": "Rock?! Strigă tăți, și nimeni nu zice ce s-a întîmplat! Ține-mă, Jora!",
          "replies": [],
          "to": "S22",
          "tone": "exploding",
          "sound": "vadic-rock-striga-tati-si-nimeni-nu-zice-ce.mp3"
        },
        {
          "id": "S22",
          "says": "Te țin. Na, vecine. Îi furată, de la lecția de engleză. Mi-i rușine și amu.",
          "by": "Jora",
          "replies": [
            {
              "says": "Mersi. Da’ pe ce s-o ascult?",
              "set": "rock",
              "to": "S23",
              "sound": "player-mersi-da-pe-ce-s-o-ascult.mp3",
              "tone": "puzzled"
            },
            {
              "says": "Eu am numai radio. Radiou’ n-are gaură.",
              "set": "rock",
              "to": "S24",
              "sound": "player-eu-am-numai-radio-radiou-n-are-gaura.mp3",
              "tone": "dry"
            }
          ],
          "tone": "calm, then ashamed",
          "sound": "jora-te-tin-na-vecine-ii-furata-de-la-lec.mp3"
        },
        {
          "id": "S23",
          "says": "Cum pe ce?! Tu ce, borzîi? Pe mafon! Pe… Jora, da’ noi pe ce ascultăm?",
          "replies": [],
          "to": "S25",
          "tone": "aggressive, then lost",
          "sound": "vadic-cum-pe-ce-tu-ce-borzii-pe-mafon-pe.mp3"
        },
        {
          "id": "S24",
          "says": "Gaură pot să fac.",
          "by": "Jora",
          "replies": [
            {
              "says": "Nu, lasă. Îi de la Pavel Ivanovici.",
              "to": "S25",
              "sound": "player-nu-lasa-ii-de-la-pavel-ivanovici.mp3",
              "tone": "quickly"
            }
          ],
          "tone": "softly, looking at his fist",
          "sound": "jora-gaura-pot-sa-fac.mp3"
        },
        {
          "id": "S25",
          "says": "Noi tot n-avem pe ce. El îmi povestește piesele.",
          "by": "Jora",
          "replies": [],
          "to": "S26",
          "tone": "simply",
          "sound": "jora-noi-tot-n-avem-pe-ce-el-imi-povesteste.mp3"
        },
        {
          "id": "S26",
          "says": "Trei pațani, două casete și nici un mafon. Dacă află raionu’, îi cașmar.",
          "replies": [
            {
              "says": "Și ce facem?",
              "to": "S27",
              "sound": "player-si-ce-facem.mp3",
              "tone": "curious"
            },
            {
              "says": "Asta-i tătă țara. Noroc, băieți.",
              "sound": "player-asta-i-tata-tara-noroc-baieti.mp3",
              "tone": "dry"
            }
          ],
          "tone": "alarmed",
          "sound": "vadic-trei-patani-doua-casete-si-nici-un-mafo.mp3"
        },
        {
          "id": "S27",
          "says": "La bazar îi două sute de lei. Eu am patru.",
          "replies": [],
          "tone": "lowering his voice, important",
          "if": "rap&!depot_plan|rock&!depot_plan",
          "to": "S28",
          "next": "S36",
          "sound": "vadic-la-bazar-ii-doua-sute-de-lei-eu-am-patru.mp3"
        },
        {
          "id": "S28",
          "says": "Doi. Doi îs ai mei.",
          "replies": [
            {
              "says": "Și de unde luăm restu’?",
              "to": "S31",
              "tone": "curious",
              "sound": "player-si-de-unde-luam-restu.mp3"
            },
            {
              "says": "Să-l furați, adică?",
              "to": "S32",
              "sound": "player-sa-l-furati-adica.mp3",
              "tone": "suspicious"
            }
          ],
          "tone": "honest",
          "by": "Jora",
          "sound": "jora-doi-doi-is-ai-mei.mp3"
        },
        {
          "id": "S31",
          "says": "Cu bani poate orișicine.",
          "replies": [],
          "to": "S33",
          "tone": "contemptuous",
          "sound": "vadic-cu-bani-poate-orisicine.mp3"
        },
        {
          "id": "S32",
          "says": "Noi nu furăm! Noi lucrăm po poneatiam: luăm înainte să se piardă.",
          "replies": [],
          "to": "S33",
          "tone": "laying down the law",
          "sound": "vadic-noi-nu-furam-noi-lucram-po-poneatiam-l.mp3"
        },
        {
          "id": "S33",
          "says": "Eu noaptea nu dorm, îmi fac griji. La garaje, al treilea, tot descarcă cutii. Scrie «Panasonik», cu K. Va să zică-i firmă.",
          "by": "Jora",
          "replies": [],
          "tone": "low, worried",
          "sound": "jora-eu-noaptea-nu-dorm-imi-fac-griji-la-ga.mp3",
          "to": "S33a"
        },
        {
          "id": "S33a",
          "says": "Nu aicea. La Macara, cu troleibuzu’ 7. Acolo pe noi nu ne știe nimeni.",
          "replies": [],
          "to": "S33b",
          "tone": "whispering, important",
          "sound": "vadic-nu-aicea-la-macara-cu-troleibuzu-7-acolo-pe-noi-nu-ne.mp3"
        },
        {
          "id": "S33b",
          "says": "Da’ nici aici.",
          "by": "Jora",
          "replies": [
            {
              "says": "Da’ a cui îs?",
              "to": "S34",
              "sound": "player-da-a-cui-is.mp3",
              "tone": "curious"
            },
            {
              "says": "Eu nu fur, băieți.",
              "to": "S35",
              "sound": "player-eu-nu-fur-baieti.mp3",
              "tone": "firm"
            }
          ],
          "tone": "honest",
          "sound": "jora-da-nici-aici.mp3"
        },
        {
          "id": "S34",
          "says": "A unui loh, a cui să fie. Nici cîine n-are.",
          "replies": [
            {
              "says": "Eu nu fur, băieți.",
              "to": "S35",
              "sound": "player-eu-nu-fur-baieti.mp3",
              "tone": "firm"
            },
            {
              "says": "Numai unu’. Pentru casetă.",
              "to": "S36",
              "sound": "player-numai-unu-pentru-caseta.mp3",
              "tone": "quietly"
            }
          ],
          "tone": "waving it away",
          "sound": "vadic-a-unui-loh-a-cui-sa-fie-nici-ciine-n-a.mp3"
        },
        {
          "id": "S35",
          "says": "Da’ cine fură?! Eu în viața mea n-am luat nică! De asta mergem tăți trei, că singur mi-i frică. Rușine, am vrut să zic.",
          "replies": [
            {
              "says": "Numai unu’. Pentru casetă.",
              "to": "S36",
              "sound": "player-numai-unu-pentru-caseta.mp3",
              "tone": "quietly"
            }
          ],
          "tone": "outraged, then quickly correcting himself",
          "sound": "vadic-da-cine-fura-eu-in-viata-mea-n-am-lua.mp3"
        },
        {
          "id": "S36",
          "says": "Mafonu’ îi al tău. Restu’ îl vindem la bazar, și împărțim drept la trei: două părți mie.",
          "replies": [
            {
              "says": "Da’ Jora ce face?",
              "to": "S38",
              "sound": "player-da-jora-ce-face.mp3",
              "tone": "curious"
            },
            {
              "says": "Și cînd mergem?",
              "to": "S37",
              "sound": "player-si-cind-mergem.mp3",
              "tone": "curious"
            }
          ],
          "tone": "a boss dividing the loot",
          "next": "S37",
          "sound": "vadic-mafonu-ii-al-tau-restu-il-vindem-la-bazar-si-impartim.mp3"
        },
        {
          "id": "S38",
          "says": "Eu îs transportu’.",
          "by": "Jora",
          "replies": [
            {
              "says": "Și cînd mergem?",
              "to": "S37",
              "sound": "player-si-cind-mergem.mp3",
              "tone": "curious"
            }
          ],
          "tone": "modest",
          "sound": "jora-eu-is-transportu.mp3"
        },
        {
          "id": "S37",
          "says": "Azi, la șapte fix. La șapte-i «Santa Barbara». Tăt raionu’ șede la televizor, poți să duci și blocu’.",
          "replies": [
            {
              "says": "Da’ de ce nu la noapte?",
              "to": "S39",
              "sound": "player-da-de-ce-nu-la-noapte.mp3",
              "tone": "puzzled"
            },
            {
              "says": "La șapte, atunci.",
              "to": "S42",
              "sound": "player-la-sapte-atunci.mp3",
              "tone": "calm"
            }
          ],
          "next": "S42",
          "tone": "whispering the plan",
          "sound": "vadic-azi-la-sapte-fix-la-sapte-i-santa-bar.mp3"
        },
        {
          "id": "S39",
          "says": "Noaptea lucrează amatorii.",
          "replies": [],
          "to": "S40",
          "tone": "scornful, a professional",
          "sound": "vadic-noaptea-lucreaza-amatorii.mp3"
        },
        {
          "id": "S40",
          "says": "La opt îi încuie mama ușa.",
          "by": "Jora",
          "replies": [],
          "to": "S41",
          "tone": "friendly, helpful",
          "sound": "jora-la-opt-ii-incuie-mama-usa.mp3"
        },
        {
          "id": "S41",
          "says": "O încuie, da’ cu voia mea!",
          "replies": [],
          "to": "S42",
          "tone": "wounded dignity",
          "sound": "vadic-o-incuie-da-cu-voia-mea.mp3"
        },
        {
          "id": "S42",
          "says": "Ușa o ia Jora pe umăr. Una dă, și zboară!",
          "replies": [],
          "to": "S43",
          "next": "S43",
          "tone": "a general",
          "sound": "vadic-usa-o-ia-jora-pe-umar-una-da-si-zboara.mp3"
        },
        {
          "id": "S43",
          "says": "Nu pot, îi pe bolturi. Și-i păcat de ușă.",
          "by": "Jora",
          "replies": [
            {
              "says": "De cît îs?",
              "to": "S44",
              "sound": "player-de-cit-is.mp3",
              "tone": "resigned"
            }
          ],
          "next": "S44",
          "tone": "worried",
          "sound": "jora-nu-pot-ii-pe-bolturi-si-i-pacat-de-usa.mp3"
        },
        {
          "id": "S44",
          "says": "De 13.",
          "by": "Jora",
          "replies": [
            {
              "says": "Atunci cereți cliuciu’ de la bădia Vasile.",
              "to": "S45",
              "sound": "player-atunci-cereti-cliuciu-de-la-badia-vasil.mp3",
              "tone": "calm"
            },
            {
              "says": "Nu. Numai nu iară.",
              "to": "S45",
              "sound": "player-nu-numai-nu-iara.mp3",
              "tone": "tired"
            }
          ],
          "next": "S45",
          "tone": "ashamed, very quietly",
          "sound": "jora-de-13.mp3"
        },
        {
          "id": "S45",
          "says": "Nouă nu ne dă. I-am spart un far, cu mingea.",
          "replies": [],
          "to": "S46",
          "next": "S46",
          "tone": "suddenly small",
          "sound": "vadic-noua-nu-ne-da-i-am-spart-un-far-cu-min.mp3"
        },
        {
          "id": "S46",
          "says": "Două. Al doilea cu capu’.",
          "by": "Jora",
          "replies": [
            {
              "says": "Mă duc eu.",
              "set": "depot_plan",
              "sound": "player-ma-duc-eu.mp3"
            },
            {
              "says": "Îl iau eu. Pe-o oră.",
              "set": "depot_plan",
              "sound": "player-il-iau-eu-pe-o-ora.mp3",
              "tone": "giving in"
            }
          ],
          "tone": "exact",
          "sound": "jora-doua-al-doilea-cu-capu.mp3"
        },
        {
          "id": "S47",
          "says": "Fără cliuci nu-i depozit. Îi numai ușă. Jora i-a dat una, și pe urmă și-a cerut scuze.",
          "if": "depot_plan&!key_again&!depot_go",
          "replies": [
            {
              "says": "Acuș vin.",
              "sound": "player-acus-vin.mp3"
            }
          ],
          "next": "S47",
          "tone": "patient, a specialist",
          "sound": "vadic-fara-cliuci-nu-i-depozit-ii-numai-usa.mp3"
        },
        {
          "id": "G1",
          "says": "Cliuciu’ îi? Harașo. Ascultă la geamuri: cînd strigă la televizor, mergem. Cînd tac, stai ca stîlpu’.",
          "if": "key_again&!depot_go&!galoshes&!keep",
          "replies": [
            {
              "says": "Da’ dacă vine cineva?",
              "to": "G5",
              "sound": "player-da-daca-vine-cineva.mp3"
            },
            {
              "says": "Da’ dacă se stinge lumina?",
              "to": "G7",
              "sound": "player-da-daca-se-stinge-lumina.mp3"
            },
            {
              "says": "Hai.",
              "set": "depot_go",
              "sound": "player-hai.mp3"
            }
          ],
          "tone": "whispering, a general",
          "sound": "vadic-cliuciu-ii-haraso-asculta-la-geamuri-cind-striga-la-te.mp3"
        },
        {
          "id": "G5",
          "says": "Fac ca cucuveaua.",
          "by": "Jora",
          "replies": [],
          "to": "G6",
          "tone": "proud",
          "sound": "jora-fac-ca-cucuveaua.mp3"
        },
        {
          "id": "G6",
          "says": "În noiembrie? Ce, ea n-a plecat?",
          "replies": [
            {
              "says": "Da’ dacă se stinge lumina?",
              "to": "G7",
              "sound": "player-da-daca-se-stinge-lumina.mp3"
            },
            {
              "says": "Hai.",
              "set": "depot_go",
              "sound": "player-hai.mp3"
            }
          ],
          "tone": "suspicious, whispering",
          "sound": "vadic-in-noiembrie-ce-ea-n-a-plecat.mp3"
        },
        {
          "id": "G7",
          "says": "Atunci tace tăt raionu’. Și se aude tăt ce facem.",
          "replies": [
            {
              "says": "Hai.",
              "set": "depot_go",
              "sound": "player-hai.mp3"
            }
          ],
          "tone": "simply",
          "sound": "vadic-atunci-tace-tat-raionu-si-se-aude-tat-ce-facem.mp3"
        },
        {
          "id": "D1",
          "says": "Șșș! Tac. Acuș află.",
          "replies": [],
          "tone": "tense, whispering",
          "sound": "vadic-sss-tac-acus-afla.mp3"
        },
        {
          "id": "D2",
          "says": "Stai! Se uită unu’ la altu’.",
          "replies": [],
          "tone": "tense, whispering",
          "sound": "vadic-stai-se-uita-unu-la-altu.mp3"
        },
        {
          "id": "D3",
          "says": "Nu mișca. Muzică tristă.",
          "replies": [],
          "tone": "moved, whispering",
          "sound": "vadic-nu-misca-muzica-trista.mp3"
        },
        {
          "id": "D4",
          "says": "Amu! Plînge!",
          "replies": [],
          "tone": "urgent, whispering",
          "sound": "vadic-amu-plinge.mp3"
        },
        {
          "id": "D5",
          "says": "Hai, hai, se sfădesc!",
          "replies": [],
          "tone": "urgent, whispering",
          "sound": "vadic-hai-hai-se-sfadesc.mp3"
        },
        {
          "id": "D6",
          "says": "Reclamă! Avem două minute!",
          "replies": [],
          "tone": "overjoyed, whispering",
          "sound": "vadic-reclama-avem-doua-minute.mp3"
        },
        {
          "id": "D7",
          "says": "U-hu. U-hu.",
          "if": "spotted&depot_go&!light_men&!galoshes&!box_shaken",
          "by": "Jora",
          "replies": [],
          "to": "D8",
          "tone": "nervous, a bad owl, then a cough",
          "sound": "jora-u-hu-u-hu.mp3"
        },
        {
          "id": "D8",
          "says": "Cucuveaua nu tușește. La pămînt!",
          "replies": [],
          "to": "D9",
          "tone": "whispering, alarmed",
          "sound": "vadic-cucuveaua-nu-tuseste-la-pamint.mp3"
        },
        {
          "id": "D9",
          "says": "Ăi! Cine-i acolo?!",
          "by": "Paznicu’",
          "replies": [
            {
              "says": "Noi sîntem de la lumină.",
              "set": "light_men",
              "to": "D10",
              "sound": "player-noi-sintem-de-la-lumina.mp3"
            },
            {
              "says": "Fugi!",
              "to": "D12",
              "sound": "player-fugi.mp3"
            }
          ],
          "tone": "shouting, angry, from outside",
          "sound": "paznicu-ai-cine-i-acolo.mp3"
        },
        {
          "id": "D10",
          "says": "De la lumină?! Aici lumină n-a fost niciodată!",
          "by": "Paznicu’",
          "replies": [
            {
              "says": "De asta și am venit.",
              "to": "D11",
              "sound": "player-de-asta-si-am-venit.mp3"
            }
          ],
          "tone": "shouting, outraged",
          "sound": "paznicu-de-la-lumina-aici-lumina-n-a-fost-nici.mp3"
        },
        {
          "id": "D11",
          "says": "Apăi faceți mai repede, că nu văd nică!",
          "by": "Paznicu’",
          "replies": [
            {
              "says": "Spor la lucru.",
              "sound": "player-spor-la-lucru.mp3"
            }
          ],
          "tone": "shouting, impatient",
          "sound": "paznicu-apai-faceti-mai-repede-ca-nu-vad-nica.mp3"
        },
        {
          "id": "D12",
          "says": "Ia cutia! Orișicare!",
          "replies": [
            {
              "says": "Am luat!",
              "sound": "player-am-luat.mp3"
            }
          ],
          "tone": "alarmed, shouting in a whisper",
          "sound": "vadic-ia-cutia-orisicare.mp3"
        },
        {
          "id": "D13",
          "says": "Galoși.",
          "if": "galoshes&!galoshes_two&!depot_go",
          "by": "Jora",
          "replies": [],
          "to": "D14",
          "tone": "matter-of-fact, looking into the box",
          "sound": "jora-galosi.mp3"
        },
        {
          "id": "D14",
          "says": "Buni galoși.",
          "replies": [],
          "to": "D15",
          "tone": "proud",
          "sound": "vadic-buni-galosi.mp3"
        },
        {
          "id": "D15",
          "says": "Stîngi.",
          "by": "Jora",
          "replies": [
            {
              "says": "Mai mergem o dată.",
              "set": "depot_go",
              "sound": "player-mai-mergem-o-data.mp3"
            }
          ],
          "tone": "honest",
          "sound": "jora-stingi.mp3"
        },
        {
          "id": "D16",
          "says": "Iară stîngi. Amu avem o pereche.",
          "if": "galoshes_two&!galoshes_many&!depot_go",
          "by": "Jora",
          "replies": [
            {
              "says": "Asta nu-i pereche.",
              "to": "D17",
              "sound": "player-asta-nu-i-pereche.mp3"
            },
            {
              "says": "Mai mergem o dată.",
              "set": "depot_go",
              "sound": "player-mai-mergem-o-data.mp3"
            }
          ],
          "tone": "content",
          "sound": "jora-iara-stingi-amu-avem-o-pereche.mp3"
        },
        {
          "id": "D17",
          "says": "Depinde încotro mergi.",
          "by": "Jora",
          "replies": [
            {
              "says": "Mai mergem o dată.",
              "set": "depot_go",
              "sound": "player-mai-mergem-o-data.mp3"
            }
          ],
          "tone": "wise",
          "sound": "jora-depinde-incotro-mergi.mp3"
        },
        {
          "id": "D18",
          "says": "Cu atîtea deschizi tarabă.",
          "if": "galoshes_many&!depot_go",
          "by": "Jora",
          "replies": [
            {
              "says": "Mai mergem o dată.",
              "set": "depot_go",
              "sound": "player-mai-mergem-o-data.mp3"
            }
          ],
          "tone": "content",
          "sound": "jora-cu-atitea-deschizi-taraba.mp3"
        },
        {
          "id": "D19",
          "says": "Ista-i! Da’ merge? Că la bazar tătdeauna zic că merge.",
          "if": "box_shaken&!tape_on&!greedy",
          "replies": [
            {
              "says": "Ajunge. Hai acasă.",
              "if": "!wares&!loot_galoshes",
              "to": "E1",
              "tone": "calm",
              "sound": "player-ajunge-hai-acasa.mp3",
              "hint": "Cu magnitofonu’ și cu ce-i în geantă."
            },
            {
              "says": "Ajunge. Hai acasă.",
              "if": "wares&!bag_full|loot_galoshes&!bag_full",
              "to": "E2",
              "tone": "calm",
              "sound": "player-ajunge-hai-acasa.mp3",
              "hint": "Cu magnitofonu’ și cu ce-i în geantă."
            },
            {
              "says": "Ajunge. Hai acasă.",
              "if": "bag_full",
              "to": "E3",
              "tone": "calm",
              "sound": "player-ajunge-hai-acasa.mp3",
              "hint": "Cu magnitofonu’ și cu ce-i în geantă."
            },
            {
              "says": "Mai caut oleacă.",
              "set": "greedy",
              "tone": "whispering, tempted",
              "sound": "player-mai-caut-oleaca.mp3",
              "hint": "Cît mai ține filmu’. Dacă vă aud, geanta rămîne la paznic."
            }
          ],
          "tone": "excited, breathless",
          "sound": "vadic-ista-i-da-merge-ca-la-bazar-tatdeauna-zic-ca-merge.mp3"
        },
        {
          "id": "F1",
          "says": "Vot! Numai ia ce se vinde. Galoși avem.",
          "replies": [],
          "tone": "greedy, whispering",
          "sound": "vadic-vot-numai-ia-ce-se-vinde-galosi-avem.mp3"
        },
        {
          "id": "F2",
          "says": "Ultima parte! Acuș se pupă, și gata!",
          "replies": [],
          "tone": "urgent, whispering",
          "sound": "vadic-ultima-parte-acus-se-pupa-si-gata.mp3"
        },
        {
          "id": "F3",
          "says": "Nu mai intră. Eu aș duce și dulapu’, da’ dulapu’ nu ne-a făcut nică.",
          "replies": [],
          "tone": "sorry, whispering",
          "by": "Jora",
          "sound": "jora-nu-mai-intra-eu-as-duce-si-dulapu-da-dulapu-nu-ne-a-fac.mp3"
        },
        {
          "id": "E1",
          "says": "Numai mafonu’. Atîta am și zis.",
          "replies": [],
          "tone": "content",
          "by": "Jora",
          "if": "enough&!tape_on&!wares&!loot_galoshes",
          "to": "D21",
          "sound": "jora-numai-mafonu-atita-am-si-zis.mp3"
        },
        {
          "id": "E2",
          "says": "Amu avem și de vîndut. Oleacă.",
          "replies": [],
          "tone": "content",
          "by": "Jora",
          "if": "enough&!tape_on&wares&!bag_full|enough&!tape_on&loot_galoshes&!bag_full",
          "to": "D21",
          "sound": "jora-amu-avem-si-de-vindut-oleaca.mp3"
        },
        {
          "id": "E3",
          "says": "Amu nu mai sîntem băieți. Amu sîntem magazin.",
          "replies": [],
          "tone": "worried",
          "by": "Jora",
          "if": "enough&!tape_on&bag_full",
          "to": "D21",
          "sound": "jora-amu-nu-mai-sintem-baieti-amu-sintem-magazin.mp3"
        },
        {
          "id": "R1",
          "says": "Stai! Îi grea sumca?!",
          "replies": [
            {
              "says": "Oleacă.",
              "to": "R2",
              "tone": "small, honest",
              "sound": "player-oleaca.mp3"
            }
          ],
          "tone": "shouting, triumphant",
          "by": "Paznicu’",
          "if": "grabbed&!tape_on",
          "sound": "paznicu-stai-ii-grea-sumca.mp3"
        },
        {
          "id": "R2",
          "says": "Las-o jos! Jos, că-ți rupi spatele!",
          "replies": [],
          "tone": "shouting, bossy",
          "by": "Paznicu’",
          "to": "R3",
          "sound": "paznicu-las-o-jos-jos-ca-ti-rupi-spatele.mp3"
        },
        {
          "id": "R3",
          "says": "Om bun.",
          "replies": [],
          "tone": "moved",
          "by": "Jora",
          "to": "R4",
          "sound": "jora-om-bun.mp3"
        },
        {
          "id": "R4",
          "says": "Mafonu’ îi? Îi! Restu’… restu’ nici n-a fost.",
          "replies": [],
          "tone": "alarmed, then dignified",
          "to": "D21",
          "sound": "vadic-mafonu-ii-ii-restu-restu-nici-n-a-fost.mp3"
        },
        {
          "id": "D21",
          "says": "Și dacă nu merge, unde-l aduci înapoi? Aici?",
          "by": "Jora",
          "replies": [
            {
              "says": "Am caseta la mine.",
              "to": "D20",
              "sound": "player-am-caseta-la-mine.mp3"
            }
          ],
          "tone": "thoughtful",
          "sound": "jora-si-daca-nu-merge-unde-l-aduci-inapoi-aici.mp3"
        },
        {
          "id": "D20",
          "says": "Dă încoa. Și baterii au pus! Vot îs oameni serioși. Numai încet…",
          "replies": [
            {
              "says": "Încet, încet.",
              "set": "tape_on",
              "to": "D22",
              "sound": "player-incet-incet.mp3"
            }
          ],
          "tone": "tender, in awe",
          "sound": "vadic-da-incoa-si-baterii-au-pus-vot-is-oameni-seriosi-numai.mp3"
        },
        {
          "id": "D22",
          "says": "Iară!",
          "by": "Raionu’",
          "replies": [],
          "to": "D23",
          "tone": "a whole block of flats at once, groaning, from outside",
          "sound": "raionu-iara.mp3"
        },
        {
          "id": "D23",
          "says": "Io! Eu-s Taison! Tăt raionu’ tremură cînd… Bunico, închide ușa, că înregistrez!",
          "if": "tape_on&rap&!guard_saw",
          "by": "Caseta",
          "replies": [],
          "to": "D24",
          "next": "D25",
          "tone": "a home recording, a boy rapping badly, much too loud",
          "sound": "caseta-io-eu-s-taison-tat-raionu-tremura-cind-bunico-inchide.mp3"
        },
        {
          "id": "D24",
          "says": "Ista nu-s eu.",
          "replies": [],
          "to": "D27",
          "tone": "very small",
          "sound": "vadic-ista-nu-s-eu.mp3"
        },
        {
          "id": "D25",
          "says": "London is the capital of Great Britain. Repeat, please.",
          "by": "Caseta",
          "replies": [],
          "to": "D26",
          "tone": "a strict lady on an old language tape, much too loud",
          "sound": "caseta-london-is-the-capital-of-great-britain-repeat-please.mp3"
        },
        {
          "id": "D26",
          "says": "London is the capital…",
          "by": "Jora",
          "replies": [],
          "to": "D27",
          "tone": "honest, obedient",
          "sound": "jora-london-is-the-capital.mp3"
        },
        {
          "id": "D27",
          "says": "Ei! Ce-i acolo?",
          "if": "tape_on&!guard_saw",
          "by": "Cineva din drum",
          "replies": [],
          "to": "D28",
          "tone": "suspicious, shouting from the road",
          "sound": "cineva-din-drum-ei-ce-i-acolo.mp3"
        },
        {
          "id": "D28",
          "says": "Nimeni!",
          "by": "Paznicu’",
          "replies": [],
          "to": "D29",
          "tone": "shouting back across the road",
          "sound": "paznicu-nimeni-2.mp3"
        },
        {
          "id": "D29",
          "says": "Da’ ce s-a auzit?",
          "by": "Cineva din drum",
          "replies": [],
          "to": "D30",
          "tone": "suspicious, shouting from the road",
          "sound": "cineva-din-drum-da-ce-s-a-auzit.mp3"
        },
        {
          "id": "D30",
          "says": "Galoșii!",
          "by": "Paznicu’",
          "replies": [],
          "to": "D31",
          "tone": "shouting back across the road, annoyed",
          "sound": "paznicu-galosii-2.mp3"
        },
        {
          "id": "D31",
          "says": "Măi, nimenilor! Număr pînă la trei, și să nu vă mai văd! Doi!",
          "by": "Paznicu’",
          "replies": [
            {
              "says": "Fugi!",
              "set": "guard_saw",
              "sound": "player-fugi.mp3"
            }
          ],
          "tone": "shouting at the top of his voice, furious",
          "sound": "paznicu-mai-nimenilor-numar-pina-la-trei-si-s.mp3"
        },
        {
          "id": "C1",
          "says": "Ne-a văzut. Drept la noi s-a uitat, și a zis că nu-i nimeni.",
          "replies": [],
          "tone": "whispering, shaken",
          "if": "guard_saw&!keep&!light_men&!grabbed",
          "to": "C2",
          "sound": "vadic-ne-a-vazut-drept-la-noi-s-a-uitat-si-a-zis-ca-nu-i-nim.mp3"
        },
        {
          "id": "C2",
          "says": "Da’ încălțările lui le-ai văzut? Îs ude tăte. Mîne îi duc niște galoși.",
          "replies": [],
          "tone": "softly, no joke in it",
          "by": "Jora",
          "if": "guard_saw&!keep&light_men|guard_saw&!keep&grabbed",
          "to": "C3",
          "sound": "jora-da-incaltarile-lui-le-ai-vazut-is-ude-tate-mine-ii-duc.mp3"
        },
        {
          "id": "C3",
          "says": "Stîngi?",
          "replies": [],
          "tone": "scornful",
          "to": "C4",
          "sound": "vadic-stingi.mp3"
        },
        {
          "id": "C4",
          "says": "Doi.",
          "replies": [
            {
              "says": "Hai acasă.",
              "if": "wares|loot_galoshes",
              "set": "keep",
              "to": "C5",
              "tone": "calm",
              "sound": "player-hai-acasa.mp3"
            },
            {
              "says": "Hai acasă.",
              "if": "!wares&!loot_galoshes",
              "set": "keep",
              "to": "C13",
              "tone": "calm",
              "sound": "player-hai-acasa.mp3"
            }
          ],
          "tone": "simply",
          "by": "Jora",
          "sound": "jora-doi.mp3"
        },
        {
          "id": "C5",
          "says": "Marfa stă la tine. La mine mama numără și ciorapii.",
          "replies": [],
          "tone": "very small",
          "to": "C13",
          "sound": "vadic-marfa-sta-la-tine-la-mine-mama-numara-si-ciorapii.mp3"
        },
        {
          "id": "C13",
          "says": "Cît îi? Opt fără două?! Mama!",
          "replies": [
            {
              "says": "Fugi, Taison.",
              "sound": "player-fugi-taison.mp3"
            }
          ],
          "tone": "alarmed, terrified",
          "sound": "vadic-cit-ii-opt-fara-doua-mama.mp3"
        },
        {
          "id": "H1",
          "says": "Șșș! Deschide, că îs în tapoci!",
          "replies": [
            {
              "says": "Da’ mama nu te-a încuiat?",
              "to": "H2",
              "tone": "puzzled",
              "sound": "player-da-mama-nu-te-a-incuiat.mp3"
            },
            {
              "says": "Intrați.",
              "to": "H4",
              "tone": "calm",
              "sound": "player-intrati.mp3"
            }
          ],
          "tone": "whispering through the door, urgent",
          "if": "knock&!let_in",
          "sound": "vadic-sss-deschide-ca-is-in-tapoci.mp3"
        },
        {
          "id": "H2",
          "says": "M-a încuiat. Jora a scos ușa din balamale.",
          "replies": [],
          "tone": "proud",
          "to": "H3",
          "sound": "vadic-m-a-incuiat-jora-a-scos-usa-din-balamale.mp3"
        },
        {
          "id": "H3",
          "says": "O pun la loc. I-am promis.",
          "replies": [],
          "tone": "serious",
          "by": "Jora",
          "to": "H4",
          "sound": "jora-o-pun-la-loc-i-am-promis.mp3"
        },
        {
          "id": "H4",
          "says": "Noi numai o parte ascultăm. Și ne ducem.",
          "replies": [
            {
              "says": "Care parte?",
              "if": "rap",
              "set": "let_in",
              "to": "H5",
              "tone": "curious",
              "sound": "player-care-parte.mp3"
            },
            {
              "says": "Care parte?",
              "if": "rock",
              "set": "let_in",
              "to": "H7",
              "tone": "curious",
              "sound": "player-care-parte.mp3"
            }
          ],
          "tone": "shy",
          "by": "Jora",
          "sound": "jora-noi-numai-o-parte-ascultam-si-ne-ducem.mp3"
        },
        {
          "id": "H5",
          "says": "Numai nu partea mea.",
          "replies": [],
          "tone": "very small",
          "to": "H6",
          "sound": "vadic-numai-nu-partea-mea.mp3"
        },
        {
          "id": "H6",
          "says": "Ba partea ta. Îi bună. Numai bunica strigă oleacă tare.",
          "replies": [],
          "tone": "warm, honest",
          "by": "Jora",
          "pause": true,
          "sound": "jora-ba-partea-ta-ii-buna-numai-bunica-striga-oleaca-tare.mp3"
        },
        {
          "id": "H7",
          "says": "De la început. Eu la «repeat, please» tătdeauna răspund.",
          "replies": [],
          "tone": "shy, looking forward to it",
          "by": "Jora",
          "to": "H8",
          "sound": "jora-de-la-inceput-eu-la-repeat-please-tatdeauna-raspund.mp3"
        },
        {
          "id": "H8",
          "says": "Lasă-l. Îi la lecția a treia.",
          "replies": [],
          "tone": "patient",
          "pause": true,
          "sound": "vadic-lasa-l-ii-la-lectia-a-treia.mp3"
        },
        {
          "id": "H9",
          "says": "Trei pațani, două casete și un mafon. Dacă află raionu’, vine tăt aicea.",
          "replies": [],
          "tone": "content, leaning back",
          "if": "let_in&!listened",
          "to": "H10",
          "sound": "vadic-trei-patani-doua-casete-si-un-mafon-daca-afla-raionu-v.mp3"
        },
        {
          "id": "H10",
          "says": "Eu pîn-amu muzica o știam numai cum o povestește Vadic.",
          "replies": [],
          "tone": "quiet, no joke in it",
          "by": "Jora",
          "to": "H11",
          "sound": "jora-eu-pin-amu-muzica-o-stiam-numai-cum-o-povesteste-vadic.mp3"
        },
        {
          "id": "H11",
          "says": "Și cum îi mai bine?",
          "replies": [],
          "tone": "after a long silence, soft",
          "to": "H12",
          "sound": "vadic-si-cum-ii-mai-bine.mp3"
        },
        {
          "id": "H12",
          "says": "La tine îs mai multe împușcături.",
          "replies": [
            {
              "says": "Încă o dată?",
              "set": "listened",
              "tone": "warm",
              "sound": "player-inca-o-data.mp3"
            }
          ],
          "tone": "honest, warm",
          "by": "Jora",
          "sound": "jora-la-tine-is-mai-multe-impuscaturi.mp3"
        },
        {
          "id": "Z1",
          "says": "Marfă firmă! Din import! Nu întreba din care!",
          "replies": [
            {
              "says": "Cum merge?",
              "to": "Z2",
              "tone": "curious",
              "sound": "player-cum-merge.mp3"
            }
          ],
          "tone": "a merchant, far too loud",
          "if": "slept&wares&!sold_dear&!sold_cheap",
          "sound": "vadic-marfa-firma-din-import-nu-intreba-din-care.mp3"
        },
        {
          "id": "Z2",
          "says": "Marfa merge. Numai oamenii trec.",
          "replies": [],
          "tone": "honest",
          "by": "Jora",
          "to": "Z3",
          "sound": "jora-marfa-merge-numai-oamenii-trec.mp3"
        },
        {
          "id": "Z3",
          "says": "Da’ de unde-i marfa asta?",
          "replies": [
            {
              "says": "Din import.",
              "set": "sold_cheap",
              "to": "Z4",
              "tone": "innocent",
              "sound": "player-din-import.mp3"
            },
            {
              "says": "Dintr-un garaj.",
              "set": "sold_dear",
              "to": "Z5",
              "tone": "honest",
              "sound": "player-dintr-un-garaj.mp3"
            }
          ],
          "tone": "suspicious",
          "by": "O femeie",
          "sound": "o-femeie-da-de-unde-i-marfa-asta.mp3"
        },
        {
          "id": "Z4",
          "says": "Din import, cu glod pe cutie? Dau jumătate.",
          "replies": [],
          "tone": "dry",
          "by": "O femeie",
          "to": "Z6",
          "sound": "o-femeie-din-import-cu-glod-pe-cutie-dau-jumatate.mp3"
        },
        {
          "id": "Z5",
          "says": "Vot! Primu’ om cinstit din tăt bazaru’. Dau cît ceri.",
          "replies": [],
          "tone": "surprised, warm",
          "by": "O femeie",
          "to": "Z6",
          "sound": "o-femeie-vot-primu-om-cinstit-din-tat-bazaru-dau-cit-ceri.mp3"
        },
        {
          "id": "Z6",
          "says": "Două părți mie… Las’. Drept la trei. Da’ să nu afle raionu’.",
          "replies": [],
          "tone": "counting, moved",
          "sound": "vadic-doua-parti-mie-las-drept-la-trei-da-sa-nu-afle-raionu.mp3"
        },
        {
          "id": "P1",
          "says": "Trei! Stai, măi!",
          "by": "Paznicu’",
          "replies": [],
          "tone": "shouting, running",
          "sound": "paznicu-trei-stai-mai.mp3"
        },
        {
          "id": "P2",
          "says": "Te văd, măi! Tăt te văd!",
          "by": "Paznicu’",
          "replies": [],
          "tone": "shouting, out of breath, running",
          "sound": "paznicu-te-vad-mai-tat-te-vad.mp3"
        },
        {
          "id": "P3",
          "says": "Fugiți, fugiți! Bolturile le strîng eu!",
          "by": "Paznicu’",
          "replies": [],
          "tone": "shouting after them from far away, out of breath",
          "sound": "paznicu-fugiti-fugiti-bolturile-le-string-eu.mp3"
        }
      ],
      "voice": "mi9VH6tUBXzOLS3T4Zhl"
    },
    {
      "id": "36",
      "chapter": 3,
      "name": "Jora",
      "x": 9.47,
      "z": -26,
      "turn": 1.571,
      "height": 3.7,
      "act": "lean pockets",
      "look": {
        "hairStyle": "buzz",
        "hair": "#281f20",
        "beard": "stubble",
        "skin": "#e3b08c",
        "iris": "brown",
        "build": "broad",
        "height": 200,
        "face": {
          "length": 20,
          "cheeks": 30,
          "jaw": 95,
          "chin": 60,
          "spacing": -10,
          "size": -45,
          "tilt": -15,
          "brow": -70,
          "noseWidth": 75,
          "noseDepth": 35,
          "bridge": 55,
          "mouth": 25,
          "lips": -10,
          "weight": 30,
          "age": 24,
          "own": 1
        },
        "complexion": {
          "pores": 70,
          "freckles": 10,
          "lines": 25,
          "shine": 45
        },
        "shape": {
          "shoulders": 12,
          "chest": 15,
          "waist": 6,
          "arms": 18,
          "thighs": 14,
          "calves": 18
        },
        "jacket": "leather",
        "jacketColour": "#17140f",
        "top": "turtleneck",
        "shirt": "#23262d",
        "bottom": "trousers",
        "trousers": "#1f2126",
        "footwear": "boots",
        "shoes": "#1c1815",
        "hat": "none"
      },
      "notes": "As big as a wardrobe and looks truly dangerous. Polite, slow and honest, and spoils every threat of Vadic’s by telling the truth. For rock, and knows one band.",
      "voice": "flT7eoDJclYSobTEQL4e"
    },
    {
      "id": "37",
      "chapter": 3,
      "name": "Marcel",
      "x": 9.1,
      "z": -21.6,
      "turn": 0.6,
      "act": "pockets",
      "voice": "uDtgx2yETLvuBvy8O70B",
      "look": {
        "hairStyle": "side part",
        "hair": "#dcb46e",
        "beard": "shadow",
        "skin": "#e8bf9f",
        "iris": "blue",
        "build": "broad",
        "height": 177,
        "face": {
          "length": -40,
          "cheeks": 75,
          "jaw": 15,
          "chin": -15,
          "spacing": 30,
          "size": 25,
          "tilt": 15,
          "brow": 30,
          "noseWidth": 30,
          "noseDepth": -35,
          "bridge": -60,
          "mouth": 45,
          "lips": 20,
          "weight": 60,
          "own": 21
        },
        "shape": {
          "weight": 35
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
        "hatColour": "#6e1f2c",
        "complexion": {
          "pores": 35,
          "freckles": 45,
          "lines": 18,
          "shine": 42
        }
      },
      "talk": [
        {
          "id": "M1",
          "says": "Unde te duci? La șapte-i «Santa Barbara». Azi află.",
          "if": "depot_plan&!depot_go&!keep",
          "replies": [
            {
              "says": "Ce află?",
              "to": "M2",
              "sound": "player-ce-afla.mp3"
            },
            {
              "says": "Am treabă, Marcel.",
              "to": "M3",
              "sound": "player-am-treaba-marcel.mp3"
            }
          ],
          "next": "M1",
          "tone": "worried",
          "sound": "marcel-unde-te-duci-la-sapte-i-santa-barbara-azi-afla.mp3"
        },
        {
          "id": "M2",
          "says": "Dacă știam, nu mă uitam.",
          "replies": [
            {
              "says": "Am treabă, Marcel.",
              "to": "M3",
              "sound": "player-am-treaba-marcel.mp3"
            },
            {
              "says": "Să-mi povestești și mie.",
              "sound": "player-sa-mi-povestesti-si-mie.mp3"
            }
          ],
          "tone": "excited, thrilled",
          "sound": "marcel-daca-stiam-nu-ma-uitam.mp3"
        },
        {
          "id": "M3",
          "says": "Treabă? Miercuri, pe ploaie? Eu n-am văzut nică. Da’ mîne să-mi zici tăt.",
          "replies": [
            {
              "says": "Nu-i nică de zis.",
              "sound": "player-nu-i-nica-de-zis.mp3"
            }
          ],
          "tone": "suspicious, delighted",
          "sound": "marcel-treaba-miercuri-pe-ploaie-eu-n-am-vazut-nica-da-mine.mp3"
        },
        {
          "id": "M4",
          "says": "Da’ ce duci acolo, sub geacă?",
          "if": "keep",
          "replies": [
            {
              "says": "O cutie.",
              "to": "M5",
              "sound": "player-o-cutie.mp3"
            }
          ],
          "next": "M4",
          "tone": "curious, very interested",
          "sound": "marcel-da-ce-duci-acolo-sub-geaca.mp3"
        },
        {
          "id": "M5",
          "says": "O cutie. Harașo. Eu n-am văzut nică. Da’ dacă mai ai una, eu pot să nu văd și mai bine.",
          "replies": [
            {
              "says": "Noapte bună, Marcel.",
              "sound": "player-noapte-buna-marcel.mp3"
            }
          ],
          "tone": "grave, then hopeful",
          "sound": "marcel-o-cutie-haraso-eu-n-am-vazut-nica-da-daca-mai-ai-una.mp3"
        }
      ]
    },
    {
      "id": "38",
      "chapter": 3,
      "name": "Bădia Vasile",
      "x": -17.12,
      "z": -15.54,
      "turn": 1.571,
      "act": "sit car",
      "voice": "OlBp4oyr3FBAGEAtJOnU",
      "look": {
        "hairStyle": "short",
        "hair": "#b9b3ab",
        "beard": "moustache",
        "skin": "#c98d64",
        "build": "classic",
        "height": 174,
        "face": {
          "length": -30,
          "cheeks": 60,
          "jaw": 85,
          "chin": 40,
          "spacing": 16,
          "size": -55,
          "tilt": -30,
          "brow": -55,
          "noseWidth": 90,
          "noseDepth": 60,
          "bridge": -20,
          "mouth": 30,
          "lips": -45,
          "weight": 70,
          "age": 70,
          "own": -48
        },
        "shape": {
          "weight": 75
        },
        "complexion": {
          "pores": 90,
          "freckles": 40,
          "lines": 90,
          "shine": 48
        },
        "jacket": "quilted",
        "top": "sailor",
        "shirt": "#26364a",
        "bottom": "trousers",
        "trousers": "#3b4350",
        "footwear": "boots",
        "shoes": "#1c1815",
        "jacketColour": "#4c5238",
        "iris": "brown"
      },
      "talk": [
        {
          "id": "B1",
          "says": "Urcă, nu sta în ploaie. Nu mergem nicăieri, da’ îi uscat.",
          "if": "depot_plan&!key_again",
          "replies": [
            {
              "says": "Da’ de ce șezi în mașină?",
              "to": "B2",
              "sound": "player-da-de-ce-sezi-in-masina.mp3"
            },
            {
              "says": "Bădie, îmi trebuie cliuciu’ de 13.",
              "to": "B3",
              "sound": "player-badie-imi-trebuie-cliuciu-de-13.mp3"
            }
          ],
          "tone": "friendly, inviting",
          "sound": "badia-vasile-urca-nu-sta-in-ploaie-nu-mergem-nicaieri-da-ii.mp3"
        },
        {
          "id": "B2",
          "says": "Acasă se pregătesc de «Santa Barbara». Eu acolo nu cunosc pe nimeni.",
          "replies": [
            {
              "says": "Bădie, îmi trebuie cliuciu’ de 13.",
              "to": "B3",
              "sound": "player-badie-imi-trebuie-cliuciu-de-13.mp3"
            }
          ],
          "tone": "grumbling",
          "sound": "badia-vasile-acasa-se-pregatesc-de-santa-barbara-eu-acolo-nu.mp3"
        },
        {
          "id": "B3",
          "says": "Cliuciu’. Pe cît?",
          "replies": [
            {
              "says": "Pe-o oră.",
              "to": "B4",
              "sound": "player-pe-o-ora.mp3"
            },
            {
              "says": "Pînă la opt.",
              "to": "B5",
              "sound": "player-pina-la-opt.mp3"
            }
          ],
          "tone": "grave, very still",
          "sound": "badia-vasile-cliuciu-pe-cit.mp3"
        },
        {
          "id": "B4",
          "says": "Așa a zis și Sandu. În septembrie.",
          "replies": [
            {
              "says": "Eu îl aduc azi.",
              "to": "B6",
              "sound": "player-eu-il-aduc-azi.mp3"
            }
          ],
          "tone": "grave, after a long silence",
          "sound": "badia-vasile-asa-a-zis-si-sandu-in-septembrie.mp3"
        },
        {
          "id": "B5",
          "says": "Pînă la opt. Om cu ceas. Sandu nici luna nu mi-a zis-o.",
          "replies": [
            {
              "says": "Îl aduc, bădie.",
              "to": "B6",
              "sound": "player-il-aduc-badie.mp3"
            }
          ],
          "tone": "surprised, respectful",
          "sound": "badia-vasile-pina-la-opt-om-cu-ceas-sandu-nici-luna-nu-mi-a.mp3"
        },
        {
          "id": "B6",
          "says": "Și ce desfaci?",
          "replies": [
            {
              "says": "Un bolt.",
              "to": "B7",
              "sound": "player-un-bolt.mp3"
            },
            {
              "says": "O ușă.",
              "to": "B8",
              "sound": "player-o-usa.mp3"
            }
          ],
          "tone": "suspicious, too casual",
          "sound": "badia-vasile-si-ce-desfaci.mp3"
        },
        {
          "id": "B7",
          "says": "Un bolt. Și eu tăt așa zic, cînd nu vreau să zic.",
          "replies": [],
          "to": "B9",
          "tone": "dry",
          "sound": "badia-vasile-un-bolt-si-eu-tat-asa-zic-cind-nu-vreau-sa-zic.mp3"
        },
        {
          "id": "B8",
          "says": "A ta?",
          "replies": [
            {
              "says": "Nu chiar.",
              "to": "B10",
              "sound": "player-nu-chiar.mp3"
            }
          ],
          "tone": "suspicious, looking straight ahead",
          "sound": "badia-vasile-a-ta.mp3"
        },
        {
          "id": "B10",
          "says": "Atunci n-am întrebat nică. Plouă, n-am auzit.",
          "replies": [],
          "to": "B9",
          "tone": "calm, quiet",
          "sound": "badia-vasile-atunci-n-am-intrebat-nica-ploua-n-am-auzit.mp3"
        },
        {
          "id": "B9",
          "says": "Na. Douăzeci de ani îl am. Pînă amu n-a desfăcut nică ce nu s-a putut strînge la loc.",
          "replies": [
            {
              "says": "O să țin minte.",
              "set": "key_again",
              "sound": "player-o-sa-tin-minte-2.mp3"
            },
            {
              "says": "Îl și șterg.",
              "set": "key_again",
              "sound": "player-il-si-sterg.mp3"
            }
          ],
          "tone": "grave, handing it over",
          "sound": "badia-vasile-na-douazeci-de-ani-il-am-pina-amu-n-a-desfacut.mp3"
        },
        {
          "id": "B11",
          "says": "Nu-i încă opt. Eu nu zic nică. Eu mă uit la ceas.",
          "if": "key_again&!keep",
          "replies": [
            {
              "says": "Acuș, bădie.",
              "sound": "player-acus-badie.mp3"
            }
          ],
          "next": "B11",
          "tone": "patient, menacing",
          "sound": "badia-vasile-nu-i-inca-opt-eu-nu-zic-nica-eu-ma-uit-la-ceas.mp3"
        },
        {
          "id": "K1",
          "says": "Stai să văd. Azi îi tăt azi?",
          "if": "keep&!key_home",
          "replies": [
            {
              "says": "Iaca cliuciu’, bădie.",
              "set": "key_home",
              "to": "K2",
              "sound": "player-iaca-cliuciu-badie.mp3"
            }
          ],
          "tone": "curious, looking at his watch",
          "sound": "badia-vasile-stai-sa-vad-azi-ii-tat-azi.mp3"
        },
        {
          "id": "K2",
          "says": "În aceeași zi. Și șters. Să te vadă Sandu.",
          "replies": [],
          "to": "K3",
          "tone": "moved, hiding it",
          "sound": "badia-vasile-in-aceeasi-zi-si-sters-sa-te-vada-sandu.mp3"
        },
        {
          "id": "K3",
          "says": "Ai strîns la loc ce-ai desfăcut?",
          "replies": [
            {
              "says": "Bolturile, da.",
              "to": "K4",
              "sound": "player-bolturile-da.mp3"
            }
          ],
          "tone": "calm, but he means it",
          "sound": "badia-vasile-ai-strins-la-loc-ce-ai-desfacut.mp3"
        },
        {
          "id": "K4",
          "says": "Bolturile… Harașo. Bolturile-s ușor.",
          "replies": [
            {
              "says": "Noapte bună, bădie.",
              "sound": "player-noapte-buna-badie.mp3"
            }
          ],
          "tone": "grave, nods slowly",
          "sound": "badia-vasile-bolturile-haraso-bolturile-s-usor.mp3"
        }
      ]
    },
    {
      "id": "39",
      "chapter": 3,
      "name": "Mama lu’ Vadic",
      "unseen": true,
      "x": 7.5,
      "z": -32.4,
      "turn": 0,
      "height": 7.9,
      "look": {
        "body": "female"
      },
      "notes": "Only her voice, from the last floor.",
      "voice": "VfYbXifNhVYN6kh7VFj5"
    },
    {
      "id": "41",
      "chapter": 3,
      "name": "Paznicu’",
      "unseen": true,
      "x": -26.3,
      "z": 37.2,
      "turn": 0,
      "height": 0,
      "look": {},
      "notes": "Only his voice and his torch. Young, loud, shouts at everybody and means nobody harm. Nobody sent him: he is only a guard, and his shoes are wet.",
      "voice": "Fz5f9ouyMrCdFUEJGpA1"
    },
    {
      "id": "42",
      "chapter": 3,
      "name": "Cineva din drum",
      "unseen": true,
      "x": -20,
      "z": 52,
      "turn": 0,
      "height": 0,
      "look": {},
      "notes": "Shouts from the road and is never seen.",
      "voice": "6s3k342K7mdx8JRT5o52"
    },
    {
      "id": "43",
      "chapter": 3,
      "name": "Caseta",
      "unseen": true,
      "x": -25.5,
      "z": 38.6,
      "turn": 0,
      "height": 0,
      "look": {},
      "notes": "What the cassette plays into the silence.",
      "voice": "CpGtoGY8SdJ5zkY4HAjX"
    },
    {
      "id": "44",
      "chapter": 3,
      "name": "Raionu’",
      "unseen": true,
      "x": 0,
      "z": 0,
      "turn": 0,
      "height": 0,
      "look": {},
      "notes": "Everybody at once, when the power goes.",
      "voice": "kAL6nPEmY66BmMyyYceO"
    },
    {
      "id": "45",
      "chapter": 3,
      "name": "O femeie",
      "place": "bazaar",
      "x": -33.95,
      "z": 60.3,
      "turn": 1.571,
      "if": "slept&wares&!sold_dear&!sold_cheap",
      "act": "hips",
      "notes": "Buys at the bazaar, on the morning after. Has been lied to by professionals.",
      "look": {
        "body": "female",
        "hairStyle": "bun",
        "hair": "#4a3424",
        "skin": "#e3b08c",
        "iris": "brown",
        "build": "broad",
        "height": 163,
        "face": {
          "cheeks": 35,
          "jaw": 15,
          "brow": -20,
          "weight": 40,
          "age": 52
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
        "hatColour": "#5a2230"
      },
      "voice": "wEJjJg8SheKHTwm83mZY"
    },
    {
      "id": "46",
      "chapter": 3,
      "name": "Un om cu galoși",
      "place": "bazaar",
      "x": -29.75,
      "z": 58.1,
      "turn": 1.2,
      "if": "slept&loot_galoshes&!galoshes_sold",
      "act": "warm",
      "notes": "The second shift: the factory paid him in right galoshes, and he has stood at the bazaar with them for two years.",
      "look": {
        "body": "male",
        "hairStyle": "short",
        "hair": "#8d877e",
        "beard": "stubble",
        "skin": "#d9a27c",
        "iris": "grey",
        "build": "lean",
        "height": 171,
        "face": {
          "cheeks": -30,
          "jaw": 10,
          "brow": -10,
          "noseWidth": 20,
          "weight": -30,
          "age": 61
        },
        "jacket": "padded",
        "jacketColour": "#33343c",
        "top": "checked shirt",
        "shirt": "#6f5f49",
        "bottom": "trousers",
        "trousers": "#3b4350",
        "footwear": "boots",
        "shoes": "#1c1815",
        "hat": "ushanka",
        "hatColour": "#33343c"
      },
      "talk": [
        {
          "id": "Z7",
          "says": "Stîngi?! Eu de doi ani stau aicea cu o ladă de drepți. La uzină cu dînșii ne-au dat leafa.",
          "replies": [
            {
              "says": "Patruzeci și trei.",
              "to": "Z8",
              "set": "galoshes_sold",
              "tone": "quietly",
              "sound": "player-patruzeci-si-trei.mp3"
            }
          ],
          "tone": "stunned, almost whispering",
          "next": "Z7",
          "sound": "un-om-cu-galosi-stingi-eu-de-doi-ani-stau-aicea-cu-o-lada-de.mp3"
        },
        {
          "id": "Z8",
          "says": "Dă mîna. Nu pentru tîrg. Așa, dă mîna.",
          "replies": [],
          "tone": "trembling, moved",
          "sound": "un-om-cu-galosi-da-mina-nu-pentru-tirg-asa-da-mina.mp3"
        }
      ],
      "voice": "MYNA0J46R3W2rmJRaxex"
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
    },
    {
      "id": "17",
      "kind": "table",
      "x": -1.6,
      "z": 20.6,
      "turn": 0.35
    },
    {
      "id": "18",
      "kind": "cabbages",
      "x": 12.3,
      "z": -22.75,
      "turn": 0
    },
    {
      "id": "19",
      "kind": "covered",
      "x": -13.6,
      "z": 38.2,
      "turn": 1.62
    },
    {
      "id": "20",
      "kind": "pile",
      "x": -24.5,
      "z": 37.2,
      "turn": 0
    }
  ]
};
