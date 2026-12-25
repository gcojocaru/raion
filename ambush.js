// The two of chapter 3 who mean to frighten people on the stairs. They stand in the way, so their talk begins by itself, and once there is a plan they run ahead to the garages.
// Where they stand and the way they run are in world/depot-plan.js, and what they say is in world/places.js.
import { CHAPTERS } from './chapter.js';

export const PAIR = ['Vadic','Jora'];

// `game` is what main.js shares with the parts of a chapter.
export function createAmbush(game) {
  const { story,walker,folk } = game;
  return {
    step() {
      if (game.chapter!==CHAPTERS[2] || game.mode!=='walk' || !game.ready || game.talking) return;
      // Neither comes without the other, because each speaks in the talk of the other.
      const [first,second] = PAIR.map(name=>[...folk.all.values()].find(o=>o.here && o.person.name===name)); if (!first || !second) return;
      const { person } = first;
      if (story.has('depot_plan')) { if (person.height!==undefined) game.restage(true); }
      // Whoever has run from them once may go past, or talk to them of their own accord.
      else if (!story.heard(person.id,person.talk[0].id) && folk.near(walker.x,walker.z,walker.height)===person) game.speak(person);
    }
  };
}
