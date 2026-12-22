# Raion: Chișinău, 1990s

A small neighbourhood of Chișinău in autumn, some year in the nineties. Make a character, step outside, walk around.
There is no gameplay yet.

Play it at https://gcojocaru.github.io/raion/ on a computer with a keyboard.

```
npm run dev     # then open http://localhost:5190
npm test
```

WASD or arrows walk, Shift jogs, drag looks around, C returns to the character, T switches day and evening,
E changes the weather, M turns the sound off and on. The sound starts with the first click or key.

- `character/` is the character: body, face, hair, clothes (`wardrobe.js` cuts them, `cloth.js` draws the fabric) and
  walking. It started as a copy of character-creation-sdk 0.8.0.
- `world/` is the neighbourhood: `district.js` places everything, `blocks.js` builds the panel and limestone blocks,
  `street.js` the cars, the trolleybus and its stop, `timetable.js` when it comes, `materials.js` the paint, stone and rust, `light.js` the day and
  the evening, `weather.js` the seven weathers and `fall.js` the rain and snow (both after sedan-drive),
  `sound.js` what one hears.
- `look.js` is the film look, `walk.js` the walking and the camera, `people.js` the residents, `main.js` the page.

No build step and no dependencies to install: plain ES modules with three.js in `vendor/`. Photos are CC0, credited in
`textures/README.md`, and the recordings are public domain, credited in `sounds/README.md`. The bodies come from [MakeHuman](https://github.com/makehumancommunity/makehuman) hm08, also CC0, by Manuel
Bastioni, Data Collection AB, Joel Palmius and Jonas Hauquier.
