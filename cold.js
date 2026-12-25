// The hero in November without a jacket: whoever stands about in a T-shirt rubs their hands, with the movement the neighbours have (`warm` in character/acts.js), until they wear something warm. No page and no THREE.
// Seconds one stands before the hands may come up, what the movement takes from one rub to the next, how long the hands take to come up or down, after how many rubs they hang again, and for how long.
export const WAIT = 2.5, RUB = 6.6, RISE = 0.7, ROUNDS = 2, REST = 8;
export const STAND = 'stand', WARM = 'warm';
// What keeps the wind out. Every other top is a shirt.
const THICK = ['sweater','cable sweater','turtleneck'];
export const bare = ({ jacket,top }) => jacket==='none' && !THICK.includes(top);

// `step` says what the hero does with their arms, as `act` for `advance`, or nothing. `seconds` is their own clock, which the rubbing follows, so the hands come up just before it begins.
export function createCold() {
  let on = false, begun = false, stood = 0, up = 0, rounds = 0, rubs = false, was = false;
  return {
    // `cold` says whether they feel it here and now, and `playing` whether anybody watches them walk about.
    step(delta,{ cold,speed,seconds,playing = true }) {
      // Whoever has an act stands as recorded, with their weight on one leg, and without one straight. It changes only in walking, where neither shows.
      if (!begun || !playing || speed>0.9) { begun = true; on = cold; }
      const turn = seconds%RUB>=RUB-RISE, turned = turn && !was; was = turn;
      if (!on || speed>0.3) { stood = up = 0; rubs = false; return on ? STAND : undefined; }
      stood += delta;
      if (!cold) rubs = false;
      else if (turned && rubs) { if (++rounds===ROUNDS) { rubs = false; stood = WAIT-REST; } }
      else if (turned && stood>WAIT) { rubs = true; rounds = 0; }
      up = Math.min(1,Math.max(0,up+(rubs ? delta : -delta)/RISE));
      return up===0 ? STAND : up===1 ? WARM : { from:STAND,to:WARM,t:up };
    }
  };
}
