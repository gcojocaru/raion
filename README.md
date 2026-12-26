# Raion: Chișinău, 1990s

A small neighbourhood of Chișinău in November, some year in the nineties. Make a character, wake up at home, walk around.
Chapter 1 is five small errands between the neighbours, and shows how to play as it goes. A report closes it, and then it snows. Chapter 2 is a morning in a queue for sugar that there is not.
Nine small things are hidden around the yard, and more at home: the posters, the marks on a door frame, and what a bathroom is for. The journal counts them from the first one on.

Play it at https://gcojocaru.github.io/raion/ on a computer with a keyboard.

```
npm run dev     # then open http://localhost:5190
npm test
npm run check   # plays a little of each chapter and rides to every stop in a hidden Chrome, and leaves pictures in local/
npm run check -- --no-paint   # the same without a graphics card: nothing is painted until the pictures
npm run trailer # makes the trailer for Instagram, local/trailer.mp4
```

WASD or arrows walk, Shift jogs, the camera follows behind and drag looks around, C returns to the character, J opens the journal,
I the inventory with their money, U the hero's identity card (buletin), with a photo taken before the wardrobe. What somebody hands over shows in the corner with its picture. Nothing in chapter 1 pays yet.
F before anything one can sit on sits him down, in any chapter (`bench.js`): the benches of the yard and of the quarter, those at the domino tables and at the stops, the plinth and the folding seats at the House of Culture, and at home the sofa, the stool and the bed. He takes the nearest free place, beside whoever sits there already, lays an ankle on his other knee after a while and looks about, and the camera comes round to his face. At home, where one looks out of his own eyes, they go down with him instead. One can talk from there. F or a step gets him up; with tanti Liuba’s bag in his hand he stays on his feet. `world/seats.js` says how high each seat is and where on it one sits: whatever has a `seat` among its solids can be sat on, and `test/seats.test.js` tries them all.
At home every lamp is off when a chapter begins, by day and by night, and stays as the player leaves it. F works the light switch one looks at, and also the radio once somebody has given it: it goes on the table in the living room, and plays without electricity too.
R turns it to the next station, with static in between. The stations are real ones from Chișinău, live, so they need the internet; when one cannot be reached, the radio plays the old waltz.
They are listed in `STATIONS` in `world/sound.js`. A new one needs an `https` address that lets other pages use its sound (an `Access-Control-Allow-Origin` header), or it stays silent.
The hero is a man who begins in a tee, track pants and old sneakers, and before the story starts one chooses only their colours. More clothes come from the neighbours.
At home F before the wardrobe in the bedroom changes them, once there is something to choose. A story begun before there was a wardrobe keeps what the hero wore.
The game opens on the start screen: **Continuă** where the story stands, **Reia un capitol**, **Poveste nouă**, **Personaj** or **Setări** (the settings), with the arrows and Enter or
the mouse. The menu leads back to it. It is always dusk there, whatever the time of day in the game, it has music of its own, and there is static on the picture (`fuzz` in `look.js`).
**Începe**, **Poveste nouă** and **Personaj** fly to a window beside the entrance and through it into the bedroom, where the character is made before the wardrobe (`fly` in
`main.js`). Any key or a click skips the flight, and with reduced motion there is none. The music goes on until **Joacă**.
A story begins with a card that says which day it is, and a click or a key skips it. `chapter.js` lists the chapters, each with its day, time, weather and starting place, and the letter the hero
writes home after the report. The save remembers which one is being played. Until the chapter is finished time and weather stay as the chapter says, and T, E and their buttons do nothing.
The button after the letter leads to the next chapter, and so does one on the start screen, marked **nou**, for whoever finished before there was a next one. The report counts each chapter by itself, what was found counts for the whole game, and the journal opens the reports of the chapters before.
Chapter 2 is the morning of the sugar, from tanti Liuba at the door to the flat with the new things in it: the queue round the corner of the shop, eight o’clock, the counter, whose bag it was, the way home to the bench where she tells of her son, and what one bought put in its place. `?capitol=2` in the address begins it from its beginning, and **Poveste nouă** goes back to chapter 1.
**Reia un capitol** on the start screen, there once chapter 1 is finished, begins any chapter one has reached again (`replay` in `main.js`): what was done in it and after it is forgotten, what was found and the face stay. A chapter marked `soon` in `chapter.js` is only announced to players: the button after the letter opens a page that says „Va urma”, and the start screen does not offer it. Chapter 3 is one now. What there is of it stands under **Chapter 3, being built**, and what is only planned is not in here, because the repository is public.
The queue stands at the shop from the start, seventeen people and a bag. A lorry came in the night, there is enough for ten, and everybody says what they are after. One finds its end round the corner, and comes after Andrei. As soon as Ira has run up and found hers the queue begins to move, and the clock runs from half past five to eight in one minute. That is „Pin spate”: hold W to move up while nobody looks, and be in a place of the queue when somebody does (S goes back to the last one). There nobody sees him, and a green circle round his feet says so; beside the others it is red, and whoever looks catches him. A pale ring on the ground shows the next place, and the space bar lets the curtain of the shop move once. Meanwhile more people come and stand behind him, and whoever is caught goes behind them too. Lena and Galina keep a place. Nobody can fail: after a minute the door opens, and the place one has then counts. `world/goods.js` says for each of the eight things who takes it (`until`, the place of whoever does): the first may choose among all, the carpet is for nobody else, the tenth finds two glasses, and after that there is only seaweed. Eight o’clock sets a flag `left_…` for all that is still there, and `tin` for the first or `tin_lost` for everybody else. R plays it again. The rules are in `world/queue-plan.js`, the people and the camera in `world/queue.js` and `world/queue-show.js`, the circle and the ring in `world/queue-signs.js`, and which recording says what in `world/queue-voices.js`.
The room behind the door is built whenever one goes in (`rooms.js`), the first time behind a card with the front of the shop, which stays until it is done (`OPENING` in `shopping.js`, `work` of `through` in `main.js`). Inside, moș Grigore writes one into his notebook (`written`), bădia Vasile pays thirty lei for the key (`paid`), and only then Iurii serves. With „Ceva pentru casă” the view goes to the shelf (`shelf.js`): A and D or the mouse go from one thing to the next, which gets a line round it (`world/outline.js`), a card says what it is, where it goes and what it costs, and F takes it. A price is the `lei` of the flag that buys the thing, so the thirty lei decide how much one takes, and what is left stays in the pocket. Only the sugar is paid from the handkerchief of tanti Liuba. Each thing on the shelf stands for a reply in `world/places.js`, whose `set` is its `id` in `world/goods.js`. What was bought for the flat (`home` in `world/goods.js`) is a carpet, a thermos, a throw with a tiger, an oilcloth, a runner and two tea glasses (`wares` in `world/flat.js`). The shapes are in `world/wares.js`. `world/shop-plan.js` says who stands where at each point of the story (`SEATS`): the last seat whose condition holds counts, and a person without one stands where the editor put them. `moveOn` in `shopping.js` moves everybody once a talk is over, in the dark with a card or on their own feet. After the shop tanti Liuba and the hero walk to the bench together and talk on the way (`way-home.js`), he with her bag in his hand, round whoever stands there (`aside` in `walk.js`), and once more round the trees if they have not finished. She holds his arm, they look at each other, and the camera cuts between the views in `SHOTS`, to whoever speaks and to the yard in between. After the last word one sees them sit down on the bench (`close`), and only then the errand at home begins; these talks with her cannot be left, and Esc only pauses them; what she says first depends on the place one had. A line with `to` whose next line does not fit goes on to the `next` of that one. The tin one has won can be kept on the shelf at home, sold, or given away. The four stats of the script (what a choice does to the player's name, nerves and so on) are not built yet.
At home nothing is in its place yet. After the bench (`sugar_got`) the errand „Acasă” begins: a line says what goes where, a pale green shape shows the spot, and F puts the thing there (`unpacking.js`). Cloth runs off its roll and the rest is set down (`world/laying.js`), it makes a sound, and the hero thinks something of it. `put` in `world/goods.js` names the flag of that, and `PLACES` in `world/flat-plan.js` how near one has to be. The tin goes on the shelf the same way, unless somebody else has it. With the last thing `chapter_two` sets itself and the report opens; for whoever bought nothing for the flat that is on the bench. From then on the shop is open at any hour, with Iurii back behind the counter. He sells what is left for the flat to whoever still has money (`onSale` in `world/goods.js`), and it is in its place as soon as the talk is over.
The race through the yard is not in the story at the moment; it waits for the potatoes. With `npm run dev` it can be run in chapter 2: once everybody has loaded press R, anywhere and as often as you like. **Debug** at the right edge has the same, the queue, its end, the shop, the walk home from it (`walkHome` in `main.js`, from any chapter and as often as you like), and each chapter from its start; players do not see it.

### Chapter 3, being built

A chapter with both `soon` and a `start` in `chapter.js` can be opened with `npm run dev`, at `/?capitol=3` or under **Debug**, while players still read „Va urma”. When it is finished `soon` goes, and `npm test` then asks for its `remark`, `end`, `sums` and `letter`.
It is an evening in the rain: the shop is shut, nobody queues, and because it is `steady` the power stays on instead of failing after a minute. Marcel and bădia Vasile are there and say nothing yet.
On the landing below flat 79 Vadic and Jora stand in the way, and their talk begins as soon as one comes near (`ambush.js`). It is one talk of Vadic’s in which Jora has lines of his own, and so has Vadic’s mother, who is only heard: she is `unseen` in `world/places.js`, has a voice but no body, and the picture stays with Vadic. Out of it comes a cassette, `rap` or `rock`, and at its end `depot_plan`. None of it is recorded yet, so it is read and `npm test` fails.
The third garage from the left leads into the depot, three garages in one (`world/depot-plan.js` has its numbers, `world/depot.js` builds it, `break-in.js` lets one in and out). Its door opens once `depot_go` is set, and with `depot_plan` Vadic and Jora run down the stairs and across the yard and wait in front of it (`SEATS` and `DOWN` in `world/depot-plan.js`). No talk sets `depot_go` yet: **To the depot of chapter 3** under Debug does. It is a room of its own like the shop, with no lamp: what light there is comes from the street through the cracks of the door, so it goes with the power, and a little from the sky under the roof (`CRACKS`).
In the race tins fall down the screen of a little electronic game, in one lane for A and one for D (`handheld.js`), and one catches them in time. Each key is a leg: the more one catches the faster one runs, eight in a row give a second wind, a miss slows down, and a key too many does so a little. A puddle falls down the lane between them, and the space bar jumps over it. Whoever steers nowhere is led to the door along the nearer of the two ways (`onward` in `world/race-plan.js`); the arrows left and right change over to the other one. The line at the top shows both runners on their way to the last tin, and the tin hangs over the door. At the door the little screen says who was first, the time, how many were caught and the best time so far, which the browser remembers.

The notes, their beat and what a miss costs are in `tap.js`, the puddles in `world/race-plan.js`. They are written for a song that belongs to somebody, so it is not in this repository: put 28.3 seconds of it, from 0:58 on, into `local/race.mp3`, a folder git leaves alone. Without that file the race plays a small tune of its own to the same beat.
The chapter has `mud`, so the grass and the trodden earth of the yard slow whoever runs over them and let them slide, and whoever walks does not notice. The asphalt round by the drive is longer and firm.
Every step in the mud leaves a print, and shoes carry it onto the asphalt and up the stairs until it is gone: the player, the neighbours, and those who came by before (`WAYS` and `UP` in `world/tracks.js`). There are none in the shop, and at the door of flat 79 the shoes come off.
`world/race-plan.js` has the ways of the neighbours, how fast they are and how well they stand in mud, `grip` in `tap.js` is the hero's own hold in the race, and `MUD` and `HEAVY` in `walk.js` say how bad it is.
Esc opens the menu, and everything stands still while it is open: dawn, day, evening or night (T), the weather (E), the sound (M), the numbers of the performance (P: frame rate, pixel ratio, what the code takes for a frame, the longest frame, draw calls, triangles, and what is in memory), and the version, which
comes from `package.json`. The letters also work without the menu. At night most windows are dark, nobody plays outside and there are stars; the power goes only in the evening.
Chapter 1 begins at a quarter to four and `fades` into the evening within half an hour of play (`chapter.js`), and a reload finds the same light. The power holds until it is over.
Whoever comes near two neighbours may hear them talk to each other, each exchange once (`chatter.js`). A talk or a thought cuts them short, and they go on after it.
A scene can let one hour pass into another as slowly as it likes: in the console `raion.setHour('dawn',0); raion.setHour('day',240)` is a dawn of four minutes. The sound starts with the first click or key.

The story begins at home, in flat 79. Leave by the front door and take the stairs down to the yard. To find the way back, walk
across the yard and a little to the right to the blue **3** on the long block. Go up the steps and
through the open doors. The camera moves to eye level inside. Turn right at the first apartment landing and
follow the stairs toward the window. The flights double back up to floor 3, with four flats on
each floor (73–84), all closed but one. Once the chapter is finished, try rain (Ploaie) at dusk and listen from the landing.

The blue door with the horseshoe on the second landing, **79**, is home. Stand before it and press F to go in, and press F
at the same door inside to leave. The bathroom is on the left, the living room on the right with the bedroom behind it, and
the kitchen straight ahead. After the chapter, stay in for an evening until the power goes.

## The editor

With `npm run dev` running, press B (or **Edit the yard**). Pick something under Add and click the ground; click a person
or a prop to change it, drag to move it, R and Shift+R to turn it. Cmd or Ctrl with S saves, Z undoes, D duplicates;
Delete removes. A person has a name, an appearance and a conversation: lines, and replies that lead to other lines or end
it. **Doing** is what they do meanwhile: smoke, wave, read a newspaper, squat and so on (`character/acts.js`); whoever sits
moves onto a bench within reach. Flags remember what happened: a reply can set one, a reply can be offered only if one is
set (or not), and a later line can open the talk instead of the first. Nobody repeats themselves: a line can name the one that opens the talk
**the next time**, and once a person has said the last of these and has nothing left to offer, one can no longer talk to them. A person can be there only if a flag is set (or not);
they come and go while nobody looks, and the editor always shows them. To move someone, add them twice under one name, with the same look and
opposite conditions: they walk from the first place to the second. When something stands between the two, `way` in `world/places.js` lists the points (`x`, `z`) to go by for the
second one, and then they run. Someone can also walk a round: `walk` in `world/places.js` lists the
stops after the place where they stand, each with `x`, `z`, `turn` and, if not ten, the seconds to `wait`. It is written by hand, on free ground in straight lines, and the editor keeps
it. They wait for whoever comes close, and those who sit or squat cannot walk. The tick beside a flag sets it now, for trying things out. **Walk here** (or B) tries it out at once, and F talks to whoever stands close.

Lines and replies can have a sound (mp3, m4a, ogg or wav, up to 20 MB). **Sounds** lists everything that is said with its
sound beside it: drop a file on a text, or drop several and drag each one to its text. Copies are kept in `sounds/talk`, and
stay there when a sound is taken off. In a talk the reply is heard first, then the person, from where they stand. The files
are part of the published page, so commit them, and use only recordings you may share.

**Every text needs a sound.** `npm test` fails while a line, a reply or a thought of the hero is silent, and names it.

**Generate**, beside a text, has [ElevenLabs](https://elevenlabs.io) say it. Put a key in a file named `.env` here, which git
ignores, as `ELEVENLABS_API_KEY=…`, and start `npm run dev` again. On the Sounds page give each person a voice, and the player one:
the ID that ElevenLabs copies from the menu of a voice. Listen, then **Keep** it or **Try again**; every try costs credits,
and what is not kept is gone when the page is closed. Voices from their library need a paid plan, and so does publishing
without naming them.

**Generate the … without a sound** does this for everyone at once, or for one person after a click on their name, and gives each
text its sound without asking. **Stop** ends it, and the next time it takes up what is still silent. Listen, then generate the bad ones
again one by one. The field beside a text is how it is said, in English: `whispering`, `tired, sighs`. Only the voice gets it, players never
see it. A new text starts without one.

What the small finds say, the hero's thoughts and the neighbours behind their doors, is written in `eggs.js`, and what the neighbours say to each other in `chatter.js`. Neither has a place in the editor.
`npm run voices` has ElevenLabs say whatever of it is still silent, with the same key, and lists it when there is no key. After a
change to a text only that one is silent again. To hear one anew, delete its line in `world/find-voices.js`.

A flag can also write in the player's journal: open the line under it and give it an **errand** and a **note**. The notes of an
errand follow the order of the flags, the last one set is what to do now, and one that **finishes the errand** ticks it off. A
note without an errand stands by itself. When every errand is finished, the flag `yard_known` sets itself, and the flag that ends
a chapter (`chapter_one`, `chapter_two`) opens the report, so keep those. A flag of a later chapter needs `"chapter": 2` in `world/places.js`, by hand: the journal shows only the errands of the chapter being played. A person of a later chapter has the same `chapter`, and one who is in several has an entry for each with the same name, look and voice. The editor shows the people of the chapter being played and gives it to whoever is added. A `height` puts somebody on the stairs. `unseen` is for whoever is only heard in the talk of somebody else. The car starts on `key_back`, and the pillowcase goes home on `pillowcase_told`.
`radio` lets the player put the radio on its table, which sets `radio_home`. `clothes` puts the clothes of tanti Liuba into the wardrobe (`GIFTS` in `closet.js`); opening it sets `clothes_home`, and `clothes_on` is set while one wears any of them. A reply that sets
a flag of a finished errand is not offered any more, without a condition of its own.

A flag can also fill the player's inventory: open the second line under it. The player **gets** a thing (what stands after the first full stop describes
it), it **takes away** what came with another flag, and brings lei, or costs them with a number below 0. A reply that costs more than the player has is not offered. Each flag pays once.

**Story map** shows how it all hangs together, drawn from the yard itself: which flags follow from which, who sets them and
what they change. Click a person to see their conversation as a chart, and a line in it to write. Lore has two places: the
notes of each person, and the lore of the yard on the map. Players do not see either, but both are in `world/places.js` and
so in the published files.

What is only planned stays out of this repository, because it is public. It is in the story wiki, `raion-story`, a private repository that is cloned beside this one. `npm run wiki` writes what the game says into its pages, people, errands and
lines, and names what the wiki does not know yet. Run it after a merge.

Save writes `world/places.js`, which the game reads, so commit it like any other file. The published page has no editor.
A new kind of prop is one more entry in `world/props.js`.

## The trailer

`npm run trailer` makes the film for Instagram out of the game itself: 15 seconds, 1080×1920, with sound, and a picture for its cover. It needs Chrome and [ffmpeg](https://ffmpeg.org).
It opens each chapter in a hidden Chrome, stops the clock of the game and draws one frame after another, so a slow computer makes the same film, only later: without a graphics card it takes about twenty minutes.
All of it lands in `local/`, which git ignores: `trailer.mp4`, `trailer.jpg`, and in `trailer/` the frames of each shot.

- `tools/trailer/cut.js` is the list of what one sees, hears and reads, and when. The music has a beat every 15 frames, and every cut is on one. The plate lands with its last chord.
- `tools/trailer/shots.js` has a camera for each shot, and what stands before it.
- `tools/trailer/sound.mjs` puts the voices, the music and the sounds of the yard together. The voices are lines the game already has, so nothing is recorded for it.
- `tools/trailer/titles.html` draws the titles. The plate comes from `index.html`, the names, days and hours of the chapters from `chapter.js`.

`npm run trailer -- iurii yard` makes only these shots again and keeps the others, `npm run trailer -- titles` none, only what is written and heard. A line that is recorded again may get a new file: change its name in `cut.js`, and where it starts and ends.
Who publishes the film without a paid plan of ElevenLabs has to name them beside it, for the voices and the music.
## The trolleybus

Once a chapter is over, F at the stop, while trolleybus 7 stands there, opens the board with its stops: the yard, the bazaar, the House of Culture and La Macara. The trolleybus waits while one reads. While a chapter goes on the driver takes nobody. In the debug menu **Take the trolleybus** opens the board at any time.
- The ride is played in the world as it is and filmed: the hero gets on, the doors close, one shot follows the other under the name of the stop, and at the end the hero gets off. C brings the next camera and keeps it, any other key ends the ride, and F gets on and off at once. Whoever wants no motion gets a card instead.
- `ride.js` plays it, and `ride-shots.js` says in metres where each camera is. `world/stops.js` has the names on the board and what lies around the two places beyond the road, `world/roadside.js` builds that, `world/trolleybus.js` the trolleybus with its doors, its lamps and its cabin, and `world/street.js` drives it along its wires. Its body is one shell, and one function in GLSL cuts the holes for the windows and the doors out of the paint, the lining and the shadow, so the sun falls through the windows onto the floor. In the rain it runs its wipers and drops stay on the glass, but none fall in the cabin (`cab` in `world/fall.js`).
- A new stop is an entry in `STOPS` and one in `BUILD` in `ride.js`, which answers with what `buildDistrict` does as far as the place has it. All lie around the same road, so only one of them is in the scene, and `ride.place` is the one where the hero is.
- A place is built for every ride there and let go of when the hero leaves it, because nearly all the memory of the game is people, about 20 MB each. They come one by one during the ride (`gather`), and for each of them somebody goes in the place one leaves who is not seen just then (`fewer`), so there is never much more than one crowd. Afterwards the rest go (`scatter`), and `close` ends what a place has outside of the scene, such as its music. Of the yard only the people go and what lies on the graphics card, because the whole game knows its houses. Whoever ends the ride early sees the last ones come.
- A stop with an `hour` always has that one: at the House of Culture it is night.

## The bazaar

An open-air market of the nineties, right behind the stop: its fence stands on the pavement, and the gate opens to a small square from which the street of stalls leads to the hall. The trolleybus goes there, and it has a page of its own: `bazaar.html`, so http://localhost:5190/bazaar.html while `npm run dev` runs. One can walk through it and talk with those who sell there (F), but only the kiosks and the stalls with the jeans, the toys and the leather sell anything (see The kiosks). On its own page what was said is forgotten when it is loaded again.
`world/bazaar-plan.js` says where the stalls and the people stand and what each sells, `world/bazaar-talk.js` what the sellers say, with the recording of each text, `world/bazaar-goods.js` draws the goods, `world/bazaar.js` builds the stalls, the fences and the pavement, `world/bazaar-things.js` draws what stands around besides (`THINGS` in the plan: the cart, the pump, the scales, what is piled up behind the counters), `bazaar-place.js` puts them beside the road with everybody who is there, for the game and for the page, and `bazaar-page.js` is the page.
The signs of the stalls have no prices, because those are not decided. Only the kiosks, the jeans, the toys and the leather have some.
Five kinds of jeans lie there in piles and hang behind the seller: blue, dark, boiled in chlorine, black and cherry. When the talk with her ends the view goes to the counter, and once she has nothing left to say F does that. Choosing and buying go as at a kiosk, and nobody speaks. A pair one has bought hangs in the wardrobe of flat 79 from then on (`GIFTS` in `closet.js`), and F on it at the stall sends the hero behind the sheet beside it, where he changes (`fitting.js`). With F the sheet is also there for all the trousers he has, one after the other. The first time she says something about them meanwhile (`tries` in `world/bazaar-talk.js`). Whoever starts chapter 2 again gives it back and wears what the story began in.
The toys lie on a folding bed: a clockwork chicken, a ball, a car with a flywheel, a roly-poly and a doll. One chicken pecks there all the time. What one buys is in the pockets, and F at the window of the living room in flat 79 puts it down, one after the other: the chicken, the roly-poly and the doll on the sill, the car and the ball on the floor. There F winds up the chicken, pushes the roly-poly over and draws the car back, and the ball rolls away from whoever walks into it (`toys-home.js`). The sixth thing there, the Brick Game, stays in the pockets: its button in the inventory takes it out, and then it has the keys until Esc puts it back or somebody speaks to the hero (`brick.js`). Of its 9999 games there are three, a race, a snake and tanks, over and over, each round a level higher; the best score of each is kept. The rules are in `brick-rules.js`, adapted from [Coder-SACHIN28/brick-game](https://github.com/Coder-SACHIN28/brick-game) under the MIT licence that stands at the top of that file, and the case and the screen are drawn in `brick-case.js`. One toy, and only one, can go to the children of Tamara in the yard instead. `world/toys.js` draws the toys for the stall, the flat and the inventory, with their faces and labels in one picture.
At the leather one can pay for a cap, which hangs in the wardrobe from then on, and for a wallet, which shows beside the money in the inventory. The three jackets cost about two hundred lei, more than there is to earn so far, so F tries one on instead (`tries` in `world/stall-goods.js`): he walks to the mirror beside the stall, A and D turn him around, and F, Esc or a step away brings it back to the counter (`mirror.js`). What is on loan is never saved, and whatever else begins, a talk or the trolleybus, finds him in his own clothes. The seller has a line for when he sees him in it and one for when it comes back (`tries` and `returned` in `world/bazaar-talk.js`), each once. `world/leather.js` draws all of it, with the seams, the zips and the labels in one picture.
`world/stall-goods.js` is the list of what the stalls sell. Of the jeans it has the name, the price, a line about each, the dye of the cloth and what it is on the hero. `world/jeans.js` draws them: the cloth is a photo of denim, and the seams, the pockets, the labels and the prices are one picture drawn there. A stall that is to sell something else puts its goods into that list, and its function in `GOODS` answers with where each lies.

## The disco

A neighbourhood of its own around a House of Culture where a disco of the nineties is on. The trolleybus goes there, and it has a page of its own: `discoteca.html`, so http://localhost:5190/discoteca.html while `npm run dev` runs. One comes over the square, up the steps and through the foyer into the hall. F dances there, and once more brings another dance; at the desk of the DJ it brings another song, and M turns the music off. Nobody speaks.
- `world/disco-plan.js` says in numbers where everything and everybody is, `world/disco.js` builds the square, the house and the foyer, `world/disco-hall.js` the hall, `disco-place.js` puts them beside the road with the crowd, the music and the lamps, for the game and for the page, and `discoteca-page.js` is the page.
- `world/disco-music.js` holds the four songs as notes and plays them on instruments of its own: no files, and nothing that belongs to somebody. A song is ready in a second or two, and its beat goes on when the sound is off. The lamps of `world/disco-lights.js`, the crowd of `disco-crowd.js` and the hero all go by that beat.
- `world/disco-steps.js` says who dances what. The dances are recordings of people, in `character/recorded-dance.js`, each as many beats long as it says there, and `character/acts.js` plays them. There is a song for couples and one to which everybody does the same.
- The lamps change at most as often as the drum, about twice a second, and hold still for those who have asked their system for less motion.

## Versions

Every merged pull request raises the version, and its label says which number:

| Label | For | Example |
|---|---|---|
| `fix` | a repair, nothing new to see | 1.4.0 → 1.4.1 |
| none | something new | 1.4.1 → 1.5.0 |
| `chapter` | a finished chapter | 1.5.0 → 2.0.0 |

So 1.0.0 is chapter 1, finished. The middle number has no limit: 1.10.0 follows 1.9.0. Set the label before merging, and leave the
version in `package.json` alone: `.github/workflows/version.yml` raises it on `main` after the merge, tags it and has the page
published again. A commit made straight on `main` raises nothing.
`.github/workflows/test.yml` runs `npm test` for every pull request.

GitHub Pages lets browsers keep files for ten minutes. `sw.js` asks each time whether the code has changed, so that nobody gets half of an old version and half of a new one. If the game still cannot load, the page says so and offers to try again.

## The kiosks

Six kiosks stand at the stops of the trolleybus: three at La Macara, and at the bazaar one with cigarettes and gum, one with newspapers and one that changes money, which is closed for ten minutes since nobody knows when. From close by F leans in to the window. A D W S or the mouse go from one thing to the next, a card says what it is and what it costs, F or a click buys it, and Esc leaves. What one has bought lies on the ledge for a moment and is in the inventory, with a picture of its own. Every thing can be had once, only the gums with pictures (`series`) until one has them all. They are paid with the lei of chapter 2, so there is nothing to pay with before bădia Vasile pays them, and whoever starts chapter 2 again gives everything back. Nobody speaks, so there is nothing to record. The pages of the two places alone show the kiosks, but one buys only in the game.

`world/kiosk-goods.js` is the list of what is sold: name, price in lei, a line about it, size in metres, and which shelf of which kiosk it stands on (`SHELVES`). From each thing it makes the flags that buying it sets, and `withKiosks` adds them to those of `world/places.js`. `world/kiosk-labels.js` draws the labels, the advertisements and the papers on the glass, all in one picture. `world/kiosk.js` builds a kiosk out of that for both places, and `kiosk.js` is the looking in and the buying. The brands and the newspapers are real, drawn from memory; which of them stood in Chișinău in November 1995, and for how much, nobody has checked yet.

## The other quarter

Some stops of trolleybus 7 further on there is a second quarter, La Macara. Everybody calls it by the crane that has not moved since 1991; its houses are in strada Constructorilor. The name is `NAME` in `world/quarter.js`, from where the stop and the fence of the building site have it, and once more on the board in `world/stops.js`. `/quarter.html` shows it without the game. The blocks are the same, put together the other way round, and between them stand a block that was never finished with its crane, a boiler house, kiosks, a pitch and a pigeon loft.
Nobody lives there so far, and no door opens. Whoever goes to the start screen, changes the hero or begins a chapter there is back in the yard. On its own page one walks as the hero this browser has, T, E and M change the hour, the weather and the sound, and nothing is saved.
`buildQuarter` answers with what `buildDistrict` does, except for the stairs, and with birds of its own (`FLOCKS`). One can sit there too, on the benches at the doors and in the arbour.

## The code

- `character/` is the character: body, face, hair, clothes (`wardrobe.js` cuts them, `cloth.js` draws the fabric, `folds.js` holds how each one hangs, `hats.js` makes the hats, `detail.js` draws whoever is far away with fewer triangles, and across the yard with fewer still) and
  walking. It started as a copy of character-creation-sdk 0.8.0.
  After changing a body or a cut, run `node tools/cloth-folds.mjs`: it drops every garment on a standing body and writes `folds.js`.
- `world/` is the neighbourhood: `places.js` says who and what stands where, `props.js` draws what can be moved, `district.js` builds the rest, `blocks.js` builds the panel and limestone blocks, `lived-in.js` what the people have added to them (the gas pipe, what hangs on the balconies, what was left by the garages),
  `marks.js` what lies flat on the ground (carpets of leaves, gutters, ruts, lids, chalk: one mesh with one picture) and `litter.js` the small things on it, drawn only near the camera,
  `behind.js` what the windows of the flat look out on (drawn only for who is at home) and the city in the distance,
  `tracks.js` who leaves traces of mud where and `footprints.js` how they look, `next-door.js` what is heard behind the doors on the stairs, `stairwell.js` the inside of entrance 3, `stair-parts.js` its cast flights, its bottles and jars, and everything that is written or pinned on its walls, `flat-plan.js`, `flat.js`, `laying.js`, `fittings.js`, `bed.js`, `clock.js`, `bathroom.js` and `candles.js` the hero's flat (its plan, what is in it, how what was bought comes to its place, the shapes of its radiators, sink, stove and bath, the bed and its rumpled blanket, the clock across from it, the water that runs, and the candles for when the power goes), `pillowcase.js` the pillowcase of tanti Valentina, `flock.js` what the birds do and where they sit, and `birds.js` how they are drawn (pigeons by the shop, sparrows at the sandpit, hooded crows on lamp posts and garages, none in the rain or after dark), `play.js` how the swings and the carpet move, `race-plan.js`, `race.js` and `puddles.js` the race of chapter 2, `bag.js` the shopping bag of oilcloth, `shop-plan.js` and `shop.js` the inside of the shop (a room of its own; it and the yard are never drawn together), `shop-clutter.js` what fills it without being for sale and what belongs to the building, `scales.js` the scales on its counter, `cat.js` the cat on them (a scan, in `cat-data.js`), `shop-fittings.js` its till and its cooler, `weaves.js` what is woven on the carpet, the runner, the oilcloth and the blanket, in the shop and in the flat, `shop-back.js` the store behind its counter, which one only looks into, `carton.js` the cardboard boxes there and in the depot, `depot-plan.js` and `depot.js` the depot of chapter 3 (another room of its own), `find-voices.js` which recording belongs to which find, `street.js` the cars, the road and the stop, `trolleybus.js` the trolleybus, `timetable.js` when they come, `materials.js` the paint, stone and rust, and what moves in them (the washing in the wind, the lights and shadows in the windows, the rain in the puddles), `hours.js` the four
  times of day and how one becomes another, `light.js` what they do to the sky and the light, `weather.js` the seven weathers and `fall.js` the rain and snow (both after sedan-drive), `squares.js` draws the grass, the leaves and the door fittings a square at a time and with less from afar,
  `sound.js` what one hears.
- `quarter.html` and `quarter.js` are the page of the other quarter, `world/quarter.js` its plan `world/quarter-parts.js` what was built only there and `world/quarter-life.js` what people brought: the telephone, the barrel of kvass, the vegetable patch, the cellars, the bins, and what is written on the walls (`scrawl`). `world/quarter-materials.js` puts photos of mud, leaves, rust, peeling paint and cast concrete on it, which the first yard does not have. The ground, the grass, the kerbs and the lamps come from `district.js`.
- `look.js` is the film look, `wake.js` waking up in the dark, `tap.js` running with a key for each leg, `walk.js` the walking, the sliding in mud, the rounds of the neighbours and the camera, `people.js` ready-made looks, `folk.js` the
  residents and whom they look at, `talk.js` the conversations, `mood.js` the face for each way of saying a line, `journal.js` the journal, `pockets.js` the inventory and the money (its pictures are taken in `tools/pockets-studio.js`), `ambush.js` the two on the stairs of chapter 3, `closet.js` the hero's own clothes, `cold.js` how they rub their hands while they stand outside without a jacket, `chatter.js` what the neighbours say to each other while one passes, `buletin.js` the identity card, `paper.js` how its sheet unfolds, `lessons.js` the hints for new players, `meter.js` the numbers of the performance, `report.js` the end of the chapter, `eggs.js` the small things to find (spoilers), `queue-game.js`, `race-game.js`, `shopping.js`, `shelf.js`, `way-home.js` and `unpacking.js` chapter 2 as it is played, `break-in.js` the way into the depot of chapter 3, `bench.js` sitting on a bench, `ride.js` the ride to the other quarter and back, `kiosk.js` looking into the window of a kiosk and buying something, `rooms.js` the flat, the shop and the depot, which are there only while the hero is (the flat from the porch on, so that its door opens at once), `let-go.js` what takes a place or a room off the graphics card, and how to wait for what is compiled there, `main.js` the page and the list `offers` of everything F can do. `tools/` has the dev server, the editor, the check and the trailer.

No build step and no dependencies to install: plain ES modules with three.js in `vendor/`. Photos are CC0, except the cat of the shop, a scan by mustafasahinfb under CC BY 4.0, all credited in
`textures/README.md`, and the recordings are public domain, credited in `sounds/README.md`, except the voices in `sounds/talk`, the hero's doors and the music, which were made with [ElevenLabs](https://elevenlabs.io). How people walk, run, sneak, wait in a queue, step round, shuffle in old age, use their hands, sit down, get up and lay one leg over the other was measured from recordings 07_01, 09_01, 139_31, 40_10, 40_11, 137_28, 69_16, 69_18, 137_33, 19_08, 18_10, 143_18 and 14_30, and how they dance from 15_04, 15_05, 20_01, 49_02, 55_02 and 93_03, of the [CMU Graphics Lab Motion Capture Database](http://mocap.cs.cmu.edu), created with funding from NSF EIA-0196217. The bodies come from [MakeHuman](https://github.com/makehumancommunity/makehuman) hm08, also CC0, by Manuel
Bastioni, Data Collection AB, Joel Palmius and Jonas Hauquier.
