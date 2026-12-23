// The player's journal is one sheet of paper, folded in three and then in two. It comes out of the pocket and opens, and goes back the same way.
// The page itself is only looked at: while it moves, six copies of it stand in, each showing its own part and hinged to the next.
const LONG = { true:780,false:560 };
let sheet = null;

// Call it while `page` can still be seen, or already can. Resolves when the paper lies still.
export async function fold(page,opening) {
  sheet?.remove(); sheet = null; page.style.visibility = '';
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !page.offsetWidth) return;
  const w = page.offsetWidth, h = page.offsetHeight, half = w/2, third = h/3, part = className => Object.assign(document.createElement('div'),{ className });
  const mine = sheet = part('folding'), moves = [], { left,top } = page.getBoundingClientRect(); mine.inert = true; mine.ariaHidden = 'true'; mine.style.cssText = `left:${left}px;top:${top}px;width:${w}px;height:${h}px`;
  // Times run from folded (0) to open (1). Going back they are played in reverse.
  const move = (on,frames,easing = 'ease-in-out') => moves.push(on.animate(frames,{ duration:LONG[opening],direction:opening ? 'normal' : 'reverse',fill:'both',easing }));
  for (const side of [0,1]) {
    const book = part('leaf'); book.style.cssText = `left:${side*half}px;width:${half}px;height:${third}px;transform-origin:0 0`; mine.append(book);
    if (side) move(book,[{ transform:'rotateY(-178deg)' },{ transform:'rotateY(-178deg)',offset:0.16 },{ transform:'rotateY(0deg)',offset:0.56 },{ transform:'rotateY(0deg)' }]);
    for (let row=0,into=book;row<3;row++) {
      const leaf = part('leaf'), face = part('face'), back = part('face back'), shade = part('shade'), copy = page.cloneNode(true);
      leaf.style.cssText = `top:${row ? third : 0}px;width:${half}px;height:${third}px;transform-origin:0 0`;
      copy.removeAttribute('id'); copy.style.cssText = `position:absolute;left:${-side*half}px;top:${-row*third}px;width:${w}px;height:${h}px;max-height:none;box-shadow:none;overflow:hidden`;
      face.append(copy,shade); leaf.append(face,back); into.append(leaf); into = leaf;
      back.style.backgroundPosition = `${side ? 0 : 100}% ${row*50}%`;
      if (!row) continue;
      const shut = `rotateX(${row===1 ? 178 : 176}deg)`, from = row===1 ? 0.42 : 0.6, to = row===1 ? 0.84 : 1;
      move(leaf,[{ transform:shut },{ transform:shut,offset:from },{ transform:'rotateX(0deg)',offset:to },...(to<1 ? [{ transform:'rotateX(0deg)' }] : [])]);
      move(shade,[{ opacity:0.55 },{ opacity:0.55,offset:from },{ opacity:0,offset:to },...(to<1 ? [{ opacity:0 }] : [])]);
    }
  }
  move(mine,[{ transform:'translate(-30px,75vh) rotate(-16deg)' },{ transform:'translate(0,34px) rotate(-4deg)',offset:0.3 },{ transform:'none' }],'ease-out');
  document.body.append(mine); for (const copy of mine.querySelectorAll('.paper')) copy.scrollTop = page.scrollTop; if (opening) page.style.visibility = 'hidden';
  await Promise.allSettled(moves.map(m=>m.finished));
  if (sheet===mine) { mine.remove(); sheet = null; page.style.visibility = ''; }
}

// A page that comes and goes with a key. `draw` gives what is on it, and `move` hears whether it opens or closes, while it can be seen.
export function mountPage(page,draw,move) {
  return {
    get open() { return !page.hidden; },
    draw() { if (!page.hidden) page.replaceChildren(...draw()); },
    toggle(open = page.hidden) { if (open!==page.hidden) return; if (open) { page.hidden = false; this.draw(); } move(open); page.hidden = !open; }
  };
}
