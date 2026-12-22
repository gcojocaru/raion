// The few helpers with which the tools build their panels.
export function el(tag,set = {},...children) { const e = Object.assign(document.createElement(tag),set); e.append(...children); return e; }
export function button(text,onclick,set) { return el('button',{ type:'button',textContent:text,onclick:()=>onclick(),...set }); }
export function field(label,input) { return el('label',{},el('span',{ textContent:label }),input); }
