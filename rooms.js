// The rooms behind a door: the flat, the shop and the depot. Each is built when the hero comes and let go of once they are out again, as the places of the trolleybus are (ride.js).
import { Group } from 'three';
import { photosReady } from './world/stock.js';
import { letGo } from './let-go.js';

// Whoever has a room elsewhere keeps its `house` in the scene. `build` makes the room, and `put` hears of it when it is there, and gets null when it is gone.
export function createRoom({ renderer,scene,look },build,put) {
  // The yard is taken out of the scene and put back (ride.js), and the room goes with it.
  const house = new Group(); scene.add(house); let room = null, making = null, wanted = false;
  async function make() { const next = await build(); next.root.visible = false; await Promise.all([photosReady(),look.prepare(next.root)]); house.add(next.root); room = next; put(next); }
  // What failed is tried again the next time.
  const ready = () => making ??= make().catch(error=>{ making = null; throw error; });
  return { ready,house,
    // For every frame: whether the hero is there or about to be, or out of it for good. In between, while a card is up or at the door, all stays as it is. What cannot be loaded is tried only once each time they come.
    step(here,out) {
      if (here && !wanted) ready().catch(()=>{}); wanted = here; if (here || !out || !room) return;
      const { root } = room; root.removeFromParent(); letGo(renderer,[root],scene); room = making = null; put(null);
    } };
}
