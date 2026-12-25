# Raion

A browser game about a yard in Chișinău in the nineties: plain ES modules, three.js in `vendor/`, no build step and nothing to install. The texts of the game are in Romanian, the code and its comments in English.
This repository and the page are public. What is only planned stays in the private wiki `raion-story` beside it.

## Commands

- `npm test`: the rules, the story and the files, 10 seconds. It fails while a spoken text has no sound.
- `npm run check`: plays a little of each chapter in a hidden Chrome, rides the trolleybus to every stop, and fails on any error. The pictures are `local/check-1.jpg` and so on.
  `npm run check -- 2 "raion.view({ yaw:1 })"` opens one chapter and runs code before its picture. `window.raion` at the end of `main.js` lists what there is to use.
  `npm run check -- --no-paint`, alone or with the above, is for a computer without a graphics card, such as a cloud container: it checks the same and paints nothing until the pictures.
  The neighbours come one by one for about 20 seconds; to wait for all: `while (!document.body.dataset.residents) await new Promise(r=>setTimeout(r,200));`
- `npm run dev`: the game and its editor. In the desktop app start `raion` from `.claude/launch.json`, which finds a free port by itself.

Run both `npm test` and `npm run check` before a pull request. Never measure speed in a hidden browser pane: it draws about one frame a second.

## Finding things

- `README.md` explains everything and is long: list its headings with `grep -n '^## ' README.md` and read the part you need. **The code** says what each file is for.
- `main.js` holds the page, the modes, the keys and the frame. Search it and read around what you find, not the whole file. New logic goes into a module of its own.
- What only one chapter plays has files of its own: `queue-game.js`, `race-game.js`, `shopping.js`, `shelf.js`, `way-home.js` and `unpacking.js` for chapter 2. They get the page as `game` (`main.js`). Something new to do with F is one entry in `offers` there, and its place in the list decides what wins.
- `world/places.js` (over 200 KB) holds people, talks, flags and props, and the editor writes it. Never print it whole. One person: `node -e "import('./world/places.js').then(m=>console.log(JSON.stringify(m.default.people.filter(p=>p.name==='Marcel').map(p=>p.talk),null,1)))"`
- `character/human-data.js`, `character/runner-palm.js`, `character/recorded-*.js`, `character/folds.js` and `world/cat-data.js` are data.

## Rules of the game

- **Texts first.** Show new spoken lines and what recording them costs, and record only after a yes. Until then they stay silent, and `npm test` fails for that reason.
- **Nobody repeats a line.** Link lines with `next`; whoever has said everything falls silent.
- **Chișinău, not Cluj.** Rînd, oloi, cleioncă, cofe, dînsu’; not coadă, ulei, mușama, nu-i bai. Chapter 1 is the reference.
- **The nineties, not the Soviet Union.** People know what is on sale, there is only too little of it. Goods are what a Moldovan shop had in 1995.
- **November is not winter.** Mud and wet asphalt, no ice or frost, even where a script says so. It snows only once chapter 1 is over.
- **Flat 79 stays bare.** Only what the player buys or is given appears there.
- **Movement comes from recordings** of real people, not from tuning by eye. Judge it from the camera of the game.
- **No text on black.** Every card, at the start of a chapter or between two parts of it, has a live `view` of the neighbourhood behind it, at the hour and in the weather of the story, with the text at the lower left like on the start screen. Pass the `view` to `through` (`main.js`), and keep what matters in the picture to the right of the text.
- **Desktop only.** No layouts or checks for phones.
- **No songs that belong to somebody** in the repository. They are streamed, or lie in `local/`, which git ignores.

## Pull requests

Label them `fix` for a repair, `chapter` for a finished chapter, and nothing for anything else new. The label raises the version after the merge, so never edit it in `package.json`. One session, one branch and one pull request for each feature.
