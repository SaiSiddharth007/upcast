// The visual machines. Each is VIZ[name](host, step) and draws into host.
var VIZ = {};
{
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
const btn = (id, label, cls = '') => `<button type="button" class="b ${cls}" data-a="${id}">${label}</button>`;
// one click handler per machine: actions keyed by data-a
const wire = (host, acts) => host.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && host.contains(b) && acts[b.dataset.a]) { Sound.tick(); acts[b.dataset.a](b.dataset.v, b); } });
const frame = (host, title, inner, controls = '') => { host.innerHTML = `<h3>${title}</h3><div class="stage">${inner}</div>${controls ? `<div class="ctl">${controls}</div>` : ''}<p class="say" aria-live="polite"></p>`; };
const talk = (host, t) => { $(host, '.say').innerHTML = rich(t); };

// ── arrows between boxes, used by the memory pictures
function arrows(stage, svg) {
  const R = stage.getBoundingClientRect(); let d = '';
  svg.setAttribute('width', stage.scrollWidth); svg.setAttribute('height', stage.scrollHeight);
  for (const from of $$(stage, '[data-to]')) {
    const to = $(stage, `[data-id="${CSS.escape(from.dataset.to)}"]`); if (!to) continue;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const sx = stage.scrollLeft - R.left, sy = stage.scrollTop - R.top;
    const x1 = a.right + sx - 12, y1 = a.top + a.height / 2 + sy, right = b.left > a.right - 4;
    const x2 = (right ? b.left : b.right) + sx, y2 = b.top + b.height / 2 + sy, k = Math.max(34, Math.abs(x2 - x1) / 2);
    d += `<path d="M${x1} ${y1} C${x1 + k} ${y1} ${x2 + (right ? -k : k)} ${y2} ${x2 + (right ? -7 : 7)} ${y2}" marker-end="url(#ah)"/><circle cx="${x1}" cy="${y1}" r="4"/>`;
  }
  svg.innerHTML = `<defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs>` + d;
}

VIZ.trace = (host, s) => {
  const states = []; let S = {}, H = {}, O = '';
  for (const st of s.steps) { if (st.s) S = st.s; if (st.h) H = st.h; if (st.o) O += st.o; states.push({ l: st.l, S, H, O, n: st.n }); }
  const heapEver = s.steps.some(x => x.h);
  host.innerHTML = `<h3>Step through: ${esc(s.title)}</h3><div class="trace"><div class="tcode">${s.code.split('\n').map((l, i) => `<div data-l="${i + 1}"><i>${i + 1}</i><span>${hl(l) || ' '}</span></div>`).join('')}</div>
    <div class="mem"><svg class="arr" aria-hidden="true"></svg><div class="col"><b>Stack</b><div class="frames"></div></div>${heapEver ? '<div class="col"><b>Heap</b><div class="heap"></div></div>' : ''}</div></div>
    <div class="tout"><b>Output</b> <code></code></div><p class="say" aria-live="polite"></p>
    <div class="ctl">${btn('back', 'Back')}${btn('next', 'Next step', 'pri')}<input type="range" min="0" max="${states.length - 1}" value="0" aria-label="Step"></div>`;
  let i = 0; const mem = $(host, '.mem'), rng = $(host, 'input');
  const cell = (id, k, v) => { const p = typeof v === 'string' && v[0] === '@'; return `<div class="cell" data-id="${esc(id)}" ${p ? `data-to="${esc(v.slice(1))}"` : ''}><em>${esc(k)}</em><span>${p ? '' : esc(v)}</span></div>`; };
  const draw = () => {
    const c = states[i];
    $$(host, '[data-l]').forEach(d => d.classList.toggle('on', +d.dataset.l === c.l));
    $(host, '.frames').innerHTML = Object.entries(c.S).map(([f, vars]) => `<div class="fr"><u>${esc(f)}</u>${Object.entries(vars).map(([k, v]) => cell(f + '.' + k, k, v)).join('')}</div>`).reverse().join('');
    if (heapEver) $(host, '.heap').innerHTML = Object.entries(c.H).map(([k, v]) => typeof v === 'object' ? `<div class="fr" data-id="${esc(k)}"><u>${esc(k)}</u>${Object.entries(v).map(([a, b]) => cell(k + '.' + a, a, b)).join('')}</div>` : cell(k, '', v)).join('') || '<p class="mut">empty</p>';
    $(host, '.tout code').textContent = c.O || ' '; talk(host, c.n || ''); rng.value = i;
    $(host, '[data-a=back]').disabled = !i; $(host, '[data-a=next]').textContent = i === states.length - 1 ? 'Start over' : 'Next step';
    arrows(mem, $(host, '.arr'));
  };
  wire(host, { back: () => { i = Math.max(0, i - 1); draw(); }, next: () => { i = (i + 1) % states.length; draw(); } });
  rng.oninput = () => { i = +rng.value; draw(); };
  const ro = new ResizeObserver(() => arrows(mem, $(host, '.arr'))); ro.observe(mem); draw();
};

VIZ.build = host => {
  const st = [['Preprocess', 'main.i', 'Handles every # line. ‹#include <iostream>› is replaced by the text of that file, tens of thousands of lines of it.', '…about 40,000 lines of library declarations…\n\nint main() {\n    std::cout << "Hello, mountain!\\n";\n}'],
    ['Compile', 'main.s', 'Checks your types and grammar, then translates to assembly for your processor. Most error messages come from here.', 'main:\n    sub   rsp, 8\n    lea   rsi, message[rip]\n    lea   rdi, std::cout[rip]\n    call  operator<<\n    xor   eax, eax\n    add   rsp, 8\n    ret'],
    ['Assemble', 'main.o', 'Turns assembly into raw machine code. Calls to things defined elsewhere are left as blanks.', '48 83 ec 08 48 8d 35 00\n00 00 00 48 8d 3d 00 00\n00 00 e8 ?? ?? ?? ?? 31\nc0 48 83 c4 08 c3'],
    ['Link', 'program', 'Fills in the blanks by joining your code to the library. "Undefined reference" errors come from here.', 'program\n  main ......... yours\n  std::cout .... from libstdc++\n  operator<< ... from libstdc++\n\nReady to run.']];
  let i = 0;
  frame(host, 'What happens when you press Run', `<div class="pipe">${st.map((x, k) => btn('go', `<span>${x[0]}</span><small>${x[1]}</small>`, 'pipeb').replace('data-a="go"', `data-a="go" data-v="${k}"`)).join('')}</div><pre class="scr"></pre>`);
  const draw = () => { $$(host, '.pipeb').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); $(host, '.scr').textContent = st[i][3]; talk(host, st[i][2]); };
  wire(host, { go: v => { i = +v; draw(); } }); draw();
};

VIZ.bits = host => {
  let v = 65;
  frame(host, 'Eight switches, three meanings', `<div class="bits"></div><dl class="read"><div><dt>unsigned char</dt><dd></dd></div><div><dt>signed char</dt><dd></dd></div><div><dt>as a letter</dt><dd></dd></div></dl>`, btn('dec', 'Subtract 1') + btn('inc', 'Add 1', 'pri') + btn('top', 'Jump to 127') + btn('max', 'Jump to 255'));
  const draw = msg => {
    $(host, '.bits').innerHTML = [7, 6, 5, 4, 3, 2, 1, 0].map(b => `<button type="button" class="bit ${v >> b & 1 ? 'on' : ''}" data-a="f" data-v="${b}" aria-pressed="${!!(v >> b & 1)}"><b>${v >> b & 1}</b><small>${1 << b}</small></button>`).join('');
    const d = $$(host, 'dd'); d[0].textContent = v; d[1].textContent = v > 127 ? v - 256 : v; d[2].textContent = v > 32 && v < 127 ? `'${String.fromCharCode(v)}'` : 'not printable';
    talk(host, msg || 'The same bits mean different things depending on the type. Each lit switch adds the number under it.');
  };
  wire(host, { f: b => { v ^= 1 << b; draw(); }, inc: () => { const o = v; v = (v + 1) & 255; draw(o === 255 ? 'It **wrapped round** to 0. Unsigned types do this by definition.' : o === 127 ? 'The signed reading leapt from 127 to -128: the top bit now means "minus 128".' : ''); }, dec: () => { const o = v; v = (v + 255) & 255; draw(o === 0 ? 'Below zero, unsigned wraps up to 255. A classic source of bugs with sizes.' : ''); }, top: () => { v = 127; draw('Now add 1 and watch the signed value.'); }, max: () => { v = 255; draw('All switches on. Now add 1.'); } });
  draw();
};

VIZ.logic = host => {
  const s = { sunny: 1, windy: 0, roped: 1 }, L = [['sunny && !windy', x => x.sunny && !x.windy], ['windy || !sunny', x => x.windy || !x.sunny], ['roped && (sunny || windy)', x => x.roped && (x.sunny || x.windy)], ['!(windy && roped)', x => !(x.windy && x.roped)]];
  frame(host, 'The switchboard', `<div class="sw"></div><div class="lamps"></div>`);
  const draw = () => {
    $(host, '.sw').innerHTML = Object.keys(s).map(k => `<button type="button" role="switch" aria-checked="${!!s[k]}" class="switch" data-a="t" data-v="${k}"><i></i><span>${k} = ${s[k] ? 'true' : 'false'}</span></button>`).join('');
    const on = L.filter(l => l[1](s)).length;
    $(host, '.lamps').innerHTML = L.map(l => `<div class="lamp ${l[1](s) ? 'on' : ''}"><i></i><code>${esc(l[0])}</code><span>${l[1](s) ? 'true' : 'false'}</span></div>`).join('');
    talk(host, on === 2 ? 'Exactly two lamps. You found one!' : `${on} of 4 lamps lit.`);
  };
  wire(host, { t: k => { s[k] ^= 1; draw(); } }); draw();
};

VIZ.hop = host => {
  const lv = [[0, 2, 4, 6, 8], [3, 4, 5, 6], [1, 4, 7, 10], [9, 7, 5, 3]]; let n = 0, a = 0, b = 5, st = 1, timer;
  frame(host, 'Hop to the flags', `<div class="dial"></div><div class="tiles"></div>`, btn('go', 'Run the loop', 'pri') + btn('skip', 'Another puzzle'));
  const op = () => st > 0 ? '<' : '>';
  const dial = (k, v) => `<span class="dl"><button type="button" data-a="d" data-v="${k}-" aria-label="Lower ${k}">−</button><b>${v}</b><button type="button" data-a="d" data-v="${k}+" aria-label="Raise ${k}">+</button></span>`;
  const draw = (hits = [], at = -1) => {
    $(host, '.dial').innerHTML = `<code>for (int i = </code>${dial('start', a)}<code>; i ${op()} </code>${dial('end', b)}<code>; i += </code>${dial('step', st)}<code>)</code>`;
    $(host, '.tiles').innerHTML = Array.from({ length: 12 }, (_, i) => `<div class="tile ${lv[n].includes(i) ? 'flag' : ''} ${hits.includes(i) ? 'hit' : ''}">${at === i ? Amp(34) : lv[n].includes(i) ? '<svg viewBox="0 0 20 24" width="20" aria-label="flag"><path d="M4 2v21" stroke="currentColor" stroke-width="2.5"/><path d="M5 3l13 4.500L5 12z" fill="var(--hot)"/></svg>' : ''}<small>${i}</small></div>`).join('');
  };
  const reset = m => { clearInterval(timer); draw(); talk(host, m || `Land on ${lv[n].join(', ')}${n === 3 ? ', in that order' : ''}.`); };
  wire(host, {
    d: v => { const k = v.slice(0, -1), d = v.endsWith('+') ? 1 : -1; if (k === 'start') a = Math.min(12, Math.max(-1, a + d)); if (k === 'end') b = Math.min(13, Math.max(-1, b + d)); if (k === 'step') { st += d; if (!st) st = d; st = Math.min(4, Math.max(-4, st)); } reset(); },
    skip: () => { n = (n + 1) % lv.length; reset(); },
    go: () => {
      clearInterval(timer); const seq = []; for (let i = a; (st > 0 ? i < b : i > b) && seq.length < 30; i += st) seq.push(i);
      const end = () => { const ok = JSON.stringify(seq) === JSON.stringify(lv[n]); if (ok) { Sound.good(); talk(host, 'Every flag, nothing else! ' + (n < 3 ? 'Try another puzzle.' : 'Loops can count down too.')); } else talk(host, !seq.length ? 'The condition was false right away, so the body never ran.' : `It visited ${seq.join(', ')}. Aim for ${lv[n].join(', ')}.`); };
      let k = 0; const hits = []; if (!seq.length) return end();
      const hop = () => { if (k >= seq.length) { clearInterval(timer); return end(); } hits.push(seq[k]); draw(hits, seq[k++]); }; hop(); timer = setInterval(hop, 330);
    } });
  reset();
};

VIZ.vector = host => {
  let v = [3, 1, 4], cap = 3, moved = 0, next = 0; const more = [1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3, 2, 3, 8, 4, 6];
  frame(host, 'A vector growing', `<div class="cells"></div><dl class="read"><div><dt>size</dt><dd></dd></div><div><dt>capacity</dt><dd></dd></div><div><dt>elements moved so far</dt><dd></dd></div></dl>`, btn('push', 'push_back', 'pri') + btn('pop', 'pop_back') + btn('res', 'reserve(16)') + btn('clr', 'Start over'));
  const draw = (m, grow) => { $(host, '.cells').innerHTML = Array.from({ length: cap }, (_, i) => `<div class="cel ${i < v.length ? 'full' : ''} ${grow ? 'pop' : ''}">${i < v.length ? v[i] : ''}</div>`).join(''); const d = $$(host, 'dd'); d[0].textContent = v.length; d[1].textContent = cap; d[2].textContent = moved; talk(host, m); };
  wire(host, {
    push: () => { if (v.length >= 24) return draw('That will do! Start over to go again.'); let g = v.length === cap; if (g) { moved += v.length; cap = cap ? cap * 2 : 1; } v.push(more[next++ % more.length]); draw(g ? `Full! Rented a block of ${cap} and moved ${v.length - 1} elements across. Old pointers and iterators are now **invalid**.` : 'There was room, so this was instant.', g); },
    pop: () => { if (v.length) { v.pop(); draw('Size shrinks, capacity stays.'); } else draw('Popping an empty vector is undefined behaviour. We stopped you.'); },
    res: () => { if (cap < 16) { moved += v.length; cap = 16; draw('One move now, and none for the next few pushes. Reserve when you know the size.', 1); } else draw('There is already that much room.'); },
    clr: () => { v = [3, 1, 4]; cap = 3; moved = 0; draw('Back to three elements.'); } });
  draw('Full from the start. What happens on the next push?');
};

VIZ.hash = host => {
  const B = 7; let b = Array.from({ length: B }, () => []); const sug = ['yak', 'goat', 'pika', 'ibex', 'lynx', 'crow', 'hare', 'wolf'];
  const h = w => { let x = 0; for (const ch of w) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
  frame(host, 'Inside an unordered_map', `<div class="bks"></div>`, `<label class="inl">Word <input id="hashw" maxlength="10" value="yak" autocomplete="off"></label>` + btn('add', 'Insert', 'pri') + btn('find', 'Look up'));
  const inp = $(host, 'input'); const draw = (hot = -1, w) => { $(host, '.bks').innerHTML = b.map((l, i) => `<div class="bk ${i === hot ? 'hot' : ''}"><small>${i}</small>${l.map(x => `<span class="${x === w ? 'me' : ''}">${esc(x)}</span>`).join('')}</div>`).join(''); };
  const calc = w => `hash("${w}") = ${h(w)}, and ${h(w)} % ${B} = **${h(w) % B}**.`;
  const add = () => { const w = inp.value.trim(); if (!w) return; const i = h(w) % B, dup = b[i].includes(w), col = b[i].length; if (!dup) b[i].push(w); draw(i, w); talk(host, calc(w) + (dup ? ' Already there: keys are unique.' : col ? ' A **collision**: this bucket already had something, so they share.' : ' Straight in.')); inp.value = sug.find(x => !b.flat().includes(x)) || ''; };
  wire(host, { add, find: () => { const w = inp.value.trim(), i = h(w) % B; if (!w) return; draw(i, w); talk(host, calc(w) + ` Only bucket ${i} is searched. ${b[i].includes(w) ? 'Found it.' : 'Not there.'}`); } });
  inp.onkeydown = e => { if (e.key === 'Enter') add(); };
  draw(); talk(host, 'A hash turns any key into a number, and the remainder picks a bucket.');
};

VIZ.pointer = host => {
  let mem, p;
  const reset = () => { mem = [['a', 7], ['b', 12], ['v[0]', 10], ['v[1]', 20], ['v[2]', 30]]; p = -1; };
  frame(host, 'Pointer cockpit', `<div class="street"></div>`, btn('a', 'p = &a', 'code') + btn('b', 'p = &b', 'code') + btn('v', 'p = &v[0]', 'code') + btn('inc', 'p++', 'code') + btn('w', '*p = 99', 'code') + btn('add', '*p += 1', 'code') + btn('nul', 'p = nullptr', 'code') + btn('r', 'Reset'));
  const adr = i => '0x' + (0x7ff0 + i * 4).toString(16);
  const draw = m => { $(host, '.street').innerHTML = mem.map((x, i) => `<div class="house ${i === p ? 'on' : ''}"><small>${adr(i)}</small><b>${x[1]}</b><em>${x[0]}</em><i>${i === p ? Amp(38) : ''}</i></div>`).join('') + `<div class="pp"><em>int* p</em><b>${p === -1 ? 'nullptr' : adr(p)}</b></div>`; talk(host, m); };
  const need = f => () => { if (p < 0) return draw('p is null. Following it with ‹*p› would crash. Aim it somewhere first.'); f(); };
  wire(host, { a: () => { p = 0; draw('p now holds the address of a. a itself is untouched.'); }, b: () => { p = 1; draw('Same pointer, new target.'); }, v: () => { p = 2; draw('Aimed at the first element. Now try ‹p++›.'); },
    inc: need(() => { if (p === 4) return draw('One past the end is allowed, but following it is not. We stopped you here.'); if (p < 2) return draw('Walking from one separate variable to another is not allowed. Only arrays can be walked. Try ‹p = &v[0]›.'); p++; draw('One **element** along. The address grew by 4, the size of an int.'); }),
    w: need(() => { mem[p][1] = 99; draw(`Went to ${adr(p)} and wrote 99. ${mem[p][0]} changed without being named!`); }), add: need(() => { mem[p][1]++; draw('Read through the arrow, add one, write back.'); }), nul: () => { p = -1; draw('Pointing at nothing, honestly.'); }, r: () => { reset(); draw('Fresh street.'); } });
  reset(); draw('p points nowhere yet. Give it an address.');
};

VIZ.list = host => {
  let L, k; const init = () => { L = [3, 7]; k = 8; };
  frame(host, 'Nodes and arrows', `<div class="lst"></div>`, btn('f', 'Insert at front', 'pri') + btn('m', 'Insert after first') + btn('d', 'Delete first') + btn('rv', 'Reverse') + btn('r', 'Reset'));
  const draw = (m, hot) => { $(host, '.lst').innerHTML = `<span class="hd">head</span><i>→</i>` + L.map((x, i) => `<span class="nd ${x === hot ? 'hot' : ''}"><b>${x}</b><small>next</small></span><i>→</i>`).join('') + `<span class="hd">null</span>`; talk(host, m); };
  const full = () => L.length > 7 && (draw('Plenty of nodes! Delete a few first.'), 1);
  wire(host, { f: () => { if (full()) return; L.unshift(k); draw('Two arrows changed: new → old head, then head → new. The length of the list made no difference.', k++); }, m: () => { if (full()) return; if (!L.length) return draw('No first node to insert after.'); L.splice(1, 0, k); draw('Still two arrows. A vector would have had to shift everything along.', k++); }, d: () => { if (!L.length) return draw('Empty already.'); const x = L.shift(); draw(`Save head->next, delete node ${x}, then move head. In another order you would read freed memory.`); }, rv: () => { L.reverse(); draw('Every arrow flipped, no node moved. You will write this one below.'); }, r: () => { init(); draw('Back to two nodes.'); } });
  init(); draw('To reach a value you have to follow the arrows from head.');
};

VIZ.raii = host => {
  let sc, log, n; const names = ['file', 'lock', 'socket', 'buffer', 'timer', 'rope', 'tent', 'lamp'];
  const init = () => { sc = [[]]; log = []; n = 0; };
  frame(host, 'Scopes and lifetimes', `<div class="rai"><div class="onion"></div><ol class="log" aria-label="Log"></ol></div>`, btn('mk', 'Create object', 'pri') + btn('op', 'Open scope {', 'code') + btn('cl', 'Close scope }', 'code') + btn('th', 'throw!', 'code') + btn('r', 'Reset'));
  const kill = s => { while (s.length) log.push('~' + s.pop() + '()'); };
  const draw = m => { const nest = i => i < sc.length ? `<div class="scope"><small>${i ? '{ scope ' + i : 'main() {'}</small><div>${sc[i].map(o => `<span>${o}</span>`).join('')}</div>${nest(i + 1)}</div>` : ''; $(host, '.onion').innerHTML = nest(0); $(host, '.log').innerHTML = log.slice(-9).map(x => `<li class="${x[0] === '~' ? 'die' : ''}">${x}</li>`).join(''); talk(host, m); };
  wire(host, { mk: () => { if (n >= 8) return draw('Out of names! Reset to continue.'); const o = names[n++]; sc.at(-1).push(o); log.push(o + '()'); draw(`Constructor of ${o} runs and acquires its resource.`); }, op: () => { if (sc.length > 3) return draw('Deep enough!'); sc.push([]); draw('A new pair of braces.'); }, cl: () => { if (sc.length < 2) return draw('Only main is left. Open a scope first.'); const c = sc.at(-1).length; kill(sc.pop()); draw(c ? 'Destroyed in reverse order of creation, automatically.' : 'Nothing lived there.'); }, th: () => { const c = sc.flat().length; while (sc.length) kill(sc.pop()); sc = [[]]; n = 0; draw(c ? 'An exception, caught just outside main\'s body. On the way out **every** destructor still ran, innermost first. No leaks.' : 'Nothing alive, nothing to clean. Create something first!'); }, r: () => { init(); draw('Fresh start.'); } });
  init(); draw('Create a few objects in a few scopes, then leave.');
};

VIZ.vtable = host => {
  const T = { Yak: ['Yak::speak', 'Animal::sleep'], Pika: ['Pika::speak', 'Pika::sleep'], Animal: null }; let t = 'Yak', f = 0;
  frame(host, 'How a virtual call finds its way', `<div class="vt"></div>`, btn('t', 'Object: Yak').replace('data-a="t"', 'data-a="t" data-v="Yak"') + btn('t', 'Object: Pika').replace('data-a="t"', 'data-a="t" data-v="Pika"') + btn('f', 'a.speak()', 'code pri').replace('data-a="f"', 'data-a="f" data-v="0"') + btn('f', 'a.sleep()', 'code pri').replace('data-a="f"', 'data-a="f" data-v="1"'));
  const draw = go => { $(host, '.vt').innerHTML = `<div class="vb ${go ? 'on' : ''}"><small>your code</small><code>Animal& a = the${t};</code><code>a.${f ? 'sleep' : 'speak'}();</code></div><i>→</i><div class="vb ${go ? 'on' : ''}"><small>the ${t} object</small><code>vptr</code><code>data…</code></div><i>→</i><div class="vb"><small>${t}'s vtable</small>${T[t].map((x, i) => `<code class="${go && i === f ? 'hot' : ''}">[${i}] ${x}</code>`).join('')}</div>`;
    talk(host, go ? `Follow vptr to ${t}'s table, take slot ${f}, call **${T[t][f]}**.${t === 'Yak' && f ? ' Yak never overrode sleep, so its table points at the inherited one.' : ''}` : `The code only knows it has an Animal. The object is really a ${t}. Make a call.`); };
  wire(host, { t: v => { t = v; draw(); }, f: v => { f = +v; draw(1); } }); draw();
};

VIZ.owner = host => {
  let o, w, ever; const init = () => { o = ['a']; w = 0; ever = 1; };
  frame(host, 'A shared balloon', `<div class="own"></div>`, btn('cp', 'Copy a shared_ptr', 'pri') + btn('dr', 'Drop an owner') + btn('wk', 'Add a weak_ptr') + btn('lk', 'weak.lock()', 'code') + btn('r', 'New balloon'));
  const draw = m => { const live = o.length > 0; $(host, '.own').innerHTML = `<svg viewBox="0 0 420 210" role="img" aria-label="${live ? o.length + ' owners' : 'popped'}">${o.map((x, i) => { const X = 210 + (i - (o.length - 1) / 2) * 62; return `<path d="M210 112 Q${(210 + X) / 2} 150 ${X} 168" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="${X - 22}" y="166" width="44" height="34" rx="8" fill="var(--c)"/><text x="${X}" y="189" text-anchor="middle" fill="#fff" font-weight="700">${x}</text>`; }).join('')}${live ? `<path d="M210 114 l-8 10 h16z" fill="var(--hot)"/><ellipse cx="210" cy="62" rx="46" ry="54" fill="var(--hot)"/><path d="M186 36q8-14 20-15" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><text x="210" y="74" text-anchor="middle" fill="#fff" font-size="32" font-weight="800">${o.length}</text>` : `<g stroke="var(--hot)" stroke-width="7" stroke-linecap="round"><path d="M180 40l-22-16M240 40l22-16M172 74l-30 4M248 74l30 4M196 100l-10 26M224 100l10 26"/></g><text x="210" y="76" text-anchor="middle" font-size="24" font-weight="800" fill="currentColor">pop!</text>`}${Array.from({ length: w }, (_, i) => `<path d="M${330 + i * 24} 150 Q300 90 262 70" fill="none" stroke="currentColor" stroke-dasharray="4 6" stroke-width="2"/><circle cx="${330 + i * 24}" cy="158" r="9" fill="none" stroke="currentColor" stroke-width="2.5"/>`).join('')}</svg>`; talk(host, m); };
  wire(host, { cp: () => { if (!o.length) return draw('No owner left to copy from.'); if (o.length > 5) return draw('Popular balloon! Drop some owners.'); o.push(String.fromCharCode(97 + ever++ % 26)); draw(`‹auto ${o.at(-1)} = a;› The count is now ${o.length}.`); }, dr: () => { if (!o.length) return draw('Already gone.'); const x = o.pop(); draw(o.length ? `${x} goes out of scope. ${o.length} left, so the object lives.` : `The last owner left, so the object is destroyed right now.${w ? ' The weak_ptr did not keep it alive.' : ''}`); }, wk: () => { if (!o.length) return draw('Nothing to observe.'); w = Math.min(3, w + 1); draw('Watching, not owning: the count did not change.'); }, lk: () => draw(!w ? 'Add a weak_ptr first.' : o.length ? '‹lock()› gives you a real shared_ptr for a moment, so it cannot vanish while you use it.' : '‹lock()› returns null. You find out safely that it is gone.'), r: () => { init(); draw('One balloon, one owner.'); } });
  init(); draw('The number is the reference count.');
};

VIZ.move = host => {
  let a, b, cost; const init = () => { a = 1; b = 0; cost = 0; };
  frame(host, 'Copy or move?', `<div class="mv"></div>`, btn('c', 'b = a', 'code pri') + btn('m', 'b = std::move(a)', 'code pri') + btn('r', 'Reset'));
  const blk = (n, c) => `<div class="blk ${n ? '' : 'no'}">${n ? Array.from({ length: 24 }, () => `<i style="background:${c}"></i>`).join('') : 'nullptr'}</div>`;
  const draw = m => { $(host, '.mv').innerHTML = `<div class="own2"><b>a</b>${blk(a, 'var(--c)')}</div><div class="own2"><b>b</b>${blk(b, b === 2 ? 'var(--c)' : 'var(--hot)')}</div><dl class="read"><div><dt>elements copied</dt><dd>${cost.toLocaleString()}</dd></div></dl>`; talk(host, m); };
  wire(host, { c: () => { if (!a) return draw('a is empty now, so there is nothing left to copy. Reset.'); b = 1; cost += 1000000; draw('A new block and a million copies. Now there are two separate vectors.'); }, m: () => { if (!a) return draw('Already moved from. Reset to go again.'); a = 0; b = 2; draw('Three pointers changed hands. **Same block**, new owner, a left empty. It takes the same time for 10 elements or 10 billion.'); }, r: () => { init(); draw('a owns a million elements.'); } });
  init(); draw('a owns a million elements.');
};

VIZ.stamp = host => {
  let T = null; const made = new Set(), ex = { int: '3, 9', double: '2.5, 1.5', 'std::string': '"yak", "ape"', Mountain: 'k2, fuji' };
  frame(host, 'The template press', `<div class="stp"><pre class="scr"></pre><pre class="scr out"></pre></div><p class="made"></p>`, Object.keys(ex).map(k => btn('t', k, 'code').replace('data-a="t"', `data-a="t" data-v="${k}"`)).join(''));
  const draw = m => { $(host, '.scr').innerHTML = hl('template <typename T>\nT bigger(T a, T b) {\n    return a < b ? b : a;\n}'); $(host, '.out').innerHTML = T ? hl(`// from bigger(${ex[T]})\n${T} bigger(${T} a, ${T} b) {\n    return a < b ? b : a;\n}`) : '<span class="tk-c">// pick a type to stamp one out</span>'; $(host, '.made').textContent = made.size ? `In your program: ${[...made].map(x => `bigger<${x}>`).join(', ')}` : 'In your program: nothing yet. Unused templates cost nothing.'; talk(host, m); };
  wire(host, { t: v => { const had = made.has(v); T = v; if (v === 'Mountain') return draw('Error! Mountain has no ‹operator<›, so this copy can\'t compile. A template only demands what it uses.'); made.add(v); draw(had ? 'Already stamped, so the same function is reused.' : `The compiler wrote a real ${v} version. It runs as fast as if you had typed it.`); } });
  draw('T is the hole in the stamp.');
};

VIZ.sort = host => {
  const N = 26; let arr, gen, timer, cmp, mvs, fast; 
  const fresh = () => { clearInterval(timer); arr = Array.from({ length: N }, (_, i) => i + 1); for (let i = N - 1; i; i--) { const j = Math.random() * (i + 1) | 0; [arr[i], arr[j]] = [arr[j], arr[i]]; } cmp = mvs = 0; };
  const G = {
    *bubble(a) { for (let i = a.length; i > 1; i--) { let s = 0; for (let j = 1; j < i; j++) { cmp++; yield [j - 1, j]; if (a[j - 1] > a[j]) { [a[j - 1], a[j]] = [a[j], a[j - 1]]; mvs++; s = 1; } } if (!s) return; } },
    *insertion(a) { for (let i = 1; i < a.length; i++) for (let j = i; j; j--) { cmp++; yield [j - 1, j]; if (a[j - 1] <= a[j]) break; [a[j - 1], a[j]] = [a[j], a[j - 1]]; mvs++; } },
    *quick(a, lo = 0, hi = a.length - 1) { if (lo >= hi) return; const p = a[(lo + hi) >> 1]; let i = lo, j = hi; while (i <= j) { while (cmp++, yield [i, hi], a[i] < p) i++; while (cmp++, yield [lo, j], a[j] > p) j--; if (i <= j) { if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; mvs++; } i++; j--; } } yield* G.quick(a, lo, j); yield* G.quick(a, i, hi); } };
  frame(host, 'Sorting race', `<div class="bars"></div><dl class="read"><div><dt>comparisons</dt><dd></dd></div><div><dt>swaps</dt><dd></dd></div></dl>`, btn('s', 'Bubble').replace('data-a="s"', 'data-a="s" data-v="bubble"') + btn('s', 'Insertion').replace('data-a="s"', 'data-a="s" data-v="insertion"') + btn('s', 'Quick', 'pri').replace('data-a="s"', 'data-a="s" data-v="quick"') + btn('sh', 'Shuffle'));
  const draw = (hot = []) => { $(host, '.bars').innerHTML = arr.map((x, i) => `<i class="${hot.includes(i) ? 'hot' : ''}" style="height:${x / N * 100}%"></i>`).join(''); const d = $$(host, 'dd'); d[0].textContent = cmp; d[1].textContent = mvs; };
  const say2 = { bubble: 'Swaps neighbours over and over. Easy to write, slow for big lists: O(n²).', insertion: 'Slides each item into place. Still O(n²), but superb on short or nearly sorted lists.', quick: 'Splits around a pivot, then does each side. O(n log n) on average, and the heart of most ‹std::sort› versions.' };
  wire(host, { s: k => { if (arr.every((x, i) => !i || arr[i - 1] < x)) fresh(); clearInterval(timer); cmp = mvs = 0; gen = G[k](arr); talk(host, say2[k]); timer = setInterval(() => { if (!host.isConnected) return clearInterval(timer); const r = gen.next(); draw(r.done ? [] : r.value); if (r.done) { clearInterval(timer); talk(host, `${say2[k]} Done in **${cmp} comparisons**.`); } }, 18); }, sh: () => { fresh(); draw(); talk(host, 'Shuffled.'); } });
  fresh(); draw(); talk(host, 'Pick a method. They all need the same answer but do very different amounts of work.');
};

VIZ.bigo = host => {
  frame(host, 'Steps needed as n grows', `<div class="big"></div>`, `<label class="inl grow">n = <output></output><input type="range" min="1" max="6" step="0.1" value="2" aria-label="Size n"></label>`);
  const r = $(host, 'input'), F = [['O(1)', 'v[i]', () => 1], ['O(log n)', 'binary search', n => Math.log2(n)], ['O(n)', 'find', n => n], ['O(n log n)', 'sort', n => n * Math.log2(n)], ['O(n²)', 'compare all pairs', n => n * n]];
  const time = s => { const t = s / 1e9; return t < 1e-6 ? 'nanoseconds' : t < 1e-3 ? Math.round(t * 1e6) + ' µs' : t < 1 ? Math.round(t * 1e3) + ' ms' : t < 90 ? Math.round(t) + ' s' : Math.round(t / 60) + ' min'; };
  const draw = () => { const n = Math.round(10 ** r.value); $(host, 'output').textContent = n.toLocaleString(); $(host, '.big').innerHTML = F.map(f => { const v = Math.max(1, f[2](n)); return `<div><span><b>${f[0]}</b> ${f[1]}</span><i><u style="width:${Math.max(.6, Math.log10(v) / 12 * 100)}%"></u></i><span>${Math.round(v).toLocaleString()}</span><span>${time(v)}</span></div>`; }).join(''); talk(host, 'Times assume a billion simple steps per second. Bars are on a **logarithmic** scale, so each extra bit of length means many times more work.'); };
  r.oninput = draw; draw();
};

VIZ.pipeline = host => {
  const st = [['filter(even)', 1], ['transform(x * x)', 1], ['take(3)', 1]];
  frame(host, 'A lazy pipeline', `<div class="pl"></div>`);
  const draw = () => {
    const src = [1, 2, 3, 4, 5, 6, 7, 8]; let taken = 0, touched = 0; const rows = [];
    for (const x of src) { let v = x; const cells = []; let dead = 0; touched++; if (st[0][1]) { if (v % 2) dead = 1; cells.push(dead ? '✕' : v); } if (st[1][1]) { if (!dead) v = v * v; cells.push(dead ? '' : v); } if (st[2][1]) { if (!dead) taken++; cells.push(dead ? '' : v); } rows.push([x, cells, dead ? '' : v]); if (st[2][1] && taken === 3) break; }
    const on = st.filter(s => s[1]);
    $(host, '.pl').innerHTML = `<div class="swr">${st.map((s, i) => `<button type="button" class="switch" role="switch" aria-checked="${!!s[1]}" data-a="t" data-v="${i}"><i></i><code>${s[0]}</code></button>`).join('')}</div><div class="scrollx"><table><tr><th>v</th>${on.map(s => `<th>${s[0].split('(')[0]}</th>`).join('')}<th>out</th></tr>${src.map((x, i) => rows[i] ? `<tr><td>${x}</td>${rows[i][1].map(c => `<td class="${c === '✕' ? 'x' : ''}">${c}</td>`).join('')}<td class="o">${rows[i][2]}</td></tr>` : `<tr class="off"><td>${x}</td>${on.map(() => '<td></td>').join('')}<td></td></tr>`).join('')}</table></div>`;
    talk(host, touched < 8 ? `Each value goes all the way through before the next one starts. After 3 results the pipe shuts, so ${8 - touched} values were **never even looked at**.` : 'Each value goes all the way through before the next one starts. All 8 were needed.');
  };
  wire(host, { t: i => { st[i][1] ^= 1; draw(); } }); draw();
};

VIZ.threads = host => {
  let c, T, mx, own; const init = () => { c = 0; own = null; T = [{ pc: 0, r: '–' }, { pc: 0, r: '–' }]; }; mx = 0;
  frame(host, 'You are the scheduler', `<div class="th"></div>`, btn('s0', 'Step thread A', 'pri') + btn('s1', 'Step thread B', 'pri') + btn('m', 'Use a mutex: off') + btn('r', 'Reset'));
  const ops = () => mx ? ['lock', 'load', 'add 1', 'store', 'unlock'] : ['load', 'add 1', 'store'];
  const draw = m => { $(host, '.th').innerHTML = `<div class="cnt"><small>counter</small><b>${c}</b>${mx ? `<small>${own === null ? 'mutex free' : 'locked by ' + 'AB'[own]}</small>` : ''}</div>` + T.map((t, i) => `<div class="thr"><b>Thread ${'AB'[i]}</b><small>register: ${t.r}</small>${ops().map((o, k) => `<code class="${k === t.pc ? 'hot' : k < t.pc ? 'dn' : ''}">${o}</code>`).join('')}</div>`).join(''); $(host, '[data-a=m]').textContent = 'Use a mutex: ' + (mx ? 'on' : 'off'); talk(host, m); };
  const step = i => () => { const t = T[i], o = ops()[t.pc], N = 'AB'[i]; if (!o) return draw(`Thread ${N} has finished.`); let m = '';
    if (o === 'lock') { if (own !== null) return draw(`Thread ${N} is blocked. It waits until ${'AB'[own]} unlocks.`); own = i; m = `${N} holds the lock.`; } if (o === 'load') { t.r = c; m = `${N} read ${c} into its own register.`; } if (o === 'add 1') { t.r++; m = `${N} has ${t.r}, but nobody else can see it yet.`; } if (o === 'store') { c = t.r; m = `${N} wrote ${c}.`; } if (o === 'unlock') { own = null; m = `${N} let go of the lock.`; }
    t.pc++; if (T.every(x => x.pc >= ops().length)) m = c === 2 ? (mx ? 'Always 2 with a mutex, whatever order you choose.' : 'You got 2 this time. Now reset and find an order that loses one.') : '**Lost update!** Two increments, but the counter says 1. That is a data race.'; draw(m); };
  wire(host, { s0: step(0), s1: step(1), m: () => { mx ^= 1; init(); draw(mx ? 'Same challenge with a lock. Try to break it now.' : 'No lock. Anything can happen.'); }, r: () => { init(); draw('Counter back to 0.'); } });
  init(); draw('Hint: load on both before anyone stores.');
};

VIZ.cache = host => {
  let timer; frame(host, 'Rows or columns?', `<div class="cg"></div><dl class="read"><div><dt>hits</dt><dd>0</dd></div><div><dt>misses</dt><dd>0</dd></div><div><dt>time, pretend cycles</dt><dd>0</dd></div></dl>`, btn('row', 'Go along rows', 'pri') + btn('col', 'Go down columns', 'pri'));
  $(host, '.cg').innerHTML = '<i></i>'.repeat(64); const C = $$(host, '.cg i'), D = $$(host, 'dd');
  const go = byCol => { clearInterval(timer); let k = 0, h = 0, m = 0; const lines = []; C.forEach(x => x.className = ''); talk(host, 'Each row is one cache line of 8 values. The cache holds 4 lines.');
    timer = setInterval(() => { if (!host.isConnected || k > 63) { clearInterval(timer); if (k > 63) talk(host, byCol ? 'Every step lands on a different line, and it is evicted before we come back. **64 misses.**' : 'One miss brings in the whole row, then seven free hits. **Same loop, same sum**, a fraction of the time.'); return; } const r = byCol ? k % 8 : k >> 3, c = byCol ? k >> 3 : k % 8, at = lines.indexOf(r); if (at >= 0) { h++; lines.splice(at, 1); } else { m++; if (lines.length === 4) lines.shift(); } lines.push(r); C.forEach((x, i) => x.classList.toggle('in', lines.includes(i >> 3))); C[r * 8 + c].classList.add(at >= 0 ? 'h' : 'm'); D[0].textContent = h; D[1].textContent = m; D[2].textContent = (h * 4 + m * 200).toLocaleString(); k++; }, 45); };
  wire(host, { row: () => go(0), col: () => go(1) }); talk(host, 'A hit costs about 4 cycles here and a miss about 200.');
};
}
