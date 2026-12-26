// The pictures taken with the Smena, kept in this browser and nowhere else: what is still on the film, and what has been developed. Thirty-six at most, and the oldest go first.
// Where a browser does not let a page keep anything they last until it is closed.
export const MOST = 36;
// What stays of a list once there is one more: the developed ones go before what nobody has seen yet, and those on the wall last of them.
export function room(list,most = MOST) { const gone = []; let left = [...list]; while (left.length>most) { const one = left.find(p=>p.state==='print' && p.hung===undefined) ?? left.find(p=>p.state==='print') ?? left[0]; gone.push(one); left = left.filter(p=>p!==one); } return { left,gone }; }
export function createPhotos(factory = globalThis.indexedDB) {
  let list = [], next = 1; const base = new Promise(done=>{ try { const ask = factory.open('raion',1); ask.onupgradeneeded = () => ask.result.createObjectStore('photos',{ keyPath:'id' }); ask.onsuccess = () => done(ask.result); ask.onerror = ask.onblocked = () => done(null); } catch { done(null); } });
  const write = act => base.then(db=>{ if (db) try { act(db.transaction('photos','readwrite').objectStore('photos')); } catch {} });
  const ready = base.then(db=>db && new Promise(done=>{ const ask = db.transaction('photos').objectStore('photos').getAll(); ask.onsuccess = () => { const mine = list; list = [...ask.result.sort((a,b)=>a.id-b.id)]; next = Math.max(next,(list.at(-1)?.id ?? 0)+1); for (const p of mine) { p.id = next++; list.push(p); write(s=>s.put(p)); } done(); }; ask.onerror = () => done(); }));
  return {
    ready,get all() { return list; },get film() { return list.filter(p=>p.state==='film'); },get prints() { return list.filter(p=>p.state==='print'); },
    add(photo) { const one = { state:'film',...photo,id:next++ }, { left,gone } = room([...list,one]); list = left; write(s=>{ s.put(one); for (const p of gone) s.delete(p.id); }); return one; },
    change(one,what) { Object.assign(one,what); write(s=>s.put(one)); },drop(one) { list = list.filter(p=>p!==one); write(s=>s.delete(one.id)); }
  };
}
