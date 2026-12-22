// Things a program can bring to life: Amp's trail maps and painted output.
const GEM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12l5 6-11 12L1 10z" fill="#0b9f95"/><path d="M6 4h12l5 6H1z" fill="#5fe0d3"/><path d="M8 10l4 12 4-12-4-6z" fill="#fff" opacity=".45"/></svg>';
const FLAG = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M4 2v21" stroke="currentColor" stroke-width="2.5"/><path d="M5 3l13 4.5L5 12z" fill="var(--hot)"/></svg>';
const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
const readMap = t => { const g = t.split('\n').map(r => [...r]); let r = 0, k = 0, d = 0; g.forEach((row, i) => row.forEach((x, j) => { const f = '^>v<'.indexOf(x); if (f >= 0) { r = i; k = j; d = f; row[j] = '.'; } })); return { g, r, c: k, d }; };
const WHY = { crash: 'Bump! There is rock in that direction.', tired: 'Amp gave up after 3,000 actions. Does your loop ever end?', nogem: 'There is nothing to grab on that square.', gems: 'A gem was left behind.', lost: "Amp didn't finish in the right place.", ok: 'Made it!' };

function Trail(host, map) {
  const m0 = readMap(map), W = m0.g[0].length, H = m0.g.length; let timer, m;
  host.style.width = `min(100%, ${W * 52}px)`; host.innerHTML = `<div class="trail" style="--w:${W};--h:${H}" role="img" aria-label="Trail map, ${H} rows by ${W} columns"><div class="tg">${m0.g.flatMap((row, i) => row.map((x, j) => `<i class="${x === '#' ? 'rk' : ''}" data-p="${i},${j}">${x === '*' ? GEM : x === 'F' ? FLAG : ''}</i>`)).join('')}</div><div class="hero1"><b></b>${Amp(40)}</div></div>`;
  const amp = host.querySelector('.hero1'), arrow = amp.querySelector('b'); let turn;
  const place = () => { amp.style.transform = `translate(${m.c * 100}%,${m.r * 100}%)`; arrow.style.transform = `rotate(${turn * 90}deg)`; };
  const reset = () => { clearInterval(timer); m = readMap(map); turn = m.d; amp.classList.remove('bump'); host.querySelectorAll('.tg i').forEach(x => x.classList.remove('been', 'got')); place(); };
  const act = ch => {
    if (ch === 'L') turn--; if (ch === 'R') turn++; const d = ((turn % 4) + 4) % 4;
    const sq = (r, k) => host.querySelector(`[data-p="${r},${k}"]`);
    if (ch === 'S') { const r = m.r + DR[d], k = m.c + DC[d]; if (!m.g[r] || !m.g[r][k] || m.g[r][k] === '#') { amp.classList.add('bump'); return 'crash'; } sq(m.r, m.c).classList.add('been'); m.r = r; m.c = k; }
    if (ch === 'G') { if (m.g[m.r][m.c] !== '*') return 'nogem'; m.g[m.r][m.c] = '.'; sq(m.r, m.c).classList.add('got'); }
    place(); return '';
  };
  const verdict = () => m.g.flat().includes('*') ? 'gems' : m0.g.flat().includes('F') ? (m0.g[m.r][m.c] === 'F' ? 'ok' : 'lost') : (m.r === m0.r && m.c === m0.c ? 'ok' : 'lost');
  reset();
  return { reset, play: log => new Promise(done => {
    reset(); let i = 0; const pace = reduced() ? 0 : Math.max(18, Math.min(230, 7000 / (log.length || 1)));
    if (!pace) { let e = ''; for (const ch of log) if ((e = act(ch))) break; return done(e || verdict()); }
    timer = setInterval(() => { if (!host.isConnected || i >= log.length) { clearInterval(timer); return done(verdict()); } if (log.length < 60) Sound.tick(); const e = act(log[i++]); if (e) { clearInterval(timer); done(e); } }, pace);
  }) };
}

// Text in, pixels out. Blank lines separate the frames of an animation.
function Paint(host, text, pal, label) {
  const fr = text.replace(/\r/g, '').split(/\n\s*\n/).map(f => f.split('\n').filter(Boolean)).filter(f => f.length).slice(0, 200), w = Math.min(120, Math.max(1, ...fr.flat().map(r => r.length))), h = Math.min(120, Math.max(1, ...fr.map(f => f.length))), s = Math.max(2, Math.floor(320 / Math.max(w, h)));
  host.innerHTML = `<figure class="px"><canvas width="${w * s}" height="${h * s}" role="img" aria-label="${label}"></canvas><figcaption>${label}</figcaption></figure>`;
  const g = host.querySelector('canvas').getContext('2d'); let f = 0, n = reduced() || fr.length > 1 ? 1e9 : 0;
  const draw = () => { g.clearRect(0, 0, w * s, h * s); let k = 0; (fr[f] || []).slice(0, 120).forEach((row, y) => [...row].slice(0, 120).forEach((ch, x) => { if (k++ > n) return; g.fillStyle = pal[ch] || '#a48591'; g.fillRect(x * s, y * s, s - (s > 5 ? 1 : 0), s - (s > 5 ? 1 : 0)); })); };
  draw(); if (reduced() || !fr.length) return;
  const all = w * h, t = setInterval(() => { if (!host.isConnected) return clearInterval(t); if (fr.length > 1) f = (f + 1) % fr.length; else { n += Math.max(1, all / 40); if (n > all) clearInterval(t); } draw(); }, fr.length > 1 ? 140 : 25);
}

// ── more machines ──────────────────────────────────────────────
{
const esc = escHtml, $ = (r, s) => r.querySelector(s), $$ = (r, s) => [...r.querySelectorAll(s)];
const btn = (a, label, cls = '', v = '') => `<button type="button" class="b ${cls}" data-a="${a}" data-v="${v}">${label}</button>`;
const shell = (host, title, inner, ctl = '') => { host.innerHTML = `<h3>${title}</h3><div class="stage">${inner}</div>${ctl ? `<div class="ctl">${ctl}</div>` : ''}<p class="say" aria-live="polite"></p>`; };
const talk = (host, t) => { $(host, '.say').innerHTML = rich(t); };
const wire = (host, acts) => host.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && acts[b.dataset.a]) { Sound.tick(); acts[b.dataset.a](b.dataset.v); } });
const slide = (id, label, min, max, v) => `<label class="inl grow">${label} <output>${v}</output><input type="range" data-s="${id}" min="${min}" max="${max}" value="${v}" aria-label="${label}"></label>`;

VIZ.anatomy = (host, s) => {
  let html = '', at = 0; s.parts.forEach(([p], i) => { const f = s.code.indexOf(p, at); html += hl(s.code.slice(at, f)) + `<button type="button" class="pt" data-a="p" data-v="${i}">${hl(p)}</button>`; at = f + p.length; }); html += hl(s.code.slice(at));
  shell(host, esc(s.title), `<pre class="scr ana">${html}</pre>`, btn('p', 'Next part', 'pri', 'n')); let k = 0;
  const seen = new Set(), draw = () => { seen.add(k); $$(host, '.pt').forEach((b, i) => { b.classList.toggle('on', i === k); b.classList.toggle('sn', seen.has(i)); }); talk(host, s.parts[k][1]); };
  wire(host, { p: v => { k = v === 'n' ? (k + 1) % s.parts.length : +v; draw(); } }); draw();
};

VIZ.prefix = host => {
  const a = [3, 1, 4, 1, 5, 9, 2, 6], p = [0]; a.forEach(x => p.push(p.at(-1) + x));
  shell(host, 'Two lookups, any range', '<div class="scrollx"><table class="pt1"></table></div>', slide('l', 'l =', 1, 8, 3) + slide('r', 'r =', 1, 8, 6));
  const L = $(host, '[data-s=l]'), R = $(host, '[data-s=r]'), draw = e => {
    if (+L.value > +R.value) e && e.target === L ? R.value = L.value : L.value = R.value; const l = +L.value, r = +R.value; $$(host, 'output').forEach((o, i) => o.textContent = i ? r : l);
    $(host, 'table').innerHTML = `<tr><th>i</th>${p.map((_, i) => `<td>${i}</td>`).join('')}</tr><tr><th>a[i]</th><td></td>${a.map((x, i) => `<td class="${i + 1 >= l && i + 1 <= r ? 'on' : ''}">${x}</td>`).join('')}</tr><tr><th>p[i]</th>${p.map((x, i) => `<td class="${i === r ? 'plus' : i === l - 1 ? 'minus' : ''}">${x}</td>`).join('')}</tr>`;
    talk(host, `p[${r}] − p[${l - 1}] = ${p[r]} − ${p[l - 1]} = **${p[r] - p[l - 1]}**. ${r - l + 1} ${r === l ? 'element' : 'elements'}, one subtraction.`); };
  L.oninput = R.oninput = draw; draw();
};

VIZ.window = host => {
  const a = [2, 5, 1, 3, 1, 1, 6, 2, 1, 4]; let l, r, sum, best, S = 8;
  shell(host, 'Longest stretch with sum at most S', '<div class="win"></div>', slide('s', 'S =', 3, 15, 8) + btn('n', 'Next move', 'pri') + btn('r', 'Start over'));
  const draw = m => { $(host, '.win').innerHTML = a.map((x, i) => `<div class="${i >= l && i <= r ? (sum > S ? 'over' : 'in') : ''}"><b>${x}</b><small>${[i === l && r >= l ? 'l' : '', i === r ? 'r' : ''].filter(Boolean).join(' ') || '&nbsp;'}</small></div>`).join(''); talk(host, m); };
  const reset = () => { l = 0; r = -1; sum = best = 0; draw('Press Next move. The rule: sum ≤ S.'); };
  wire(host, { r: reset, n: () => { if (sum > S) { sum -= a[l++]; if (sum <= S) best = Math.max(best, r - l + 1); return draw(sum > S ? `Sum is ${sum}, still too big. Pull l again.` : `Pulled l in. Sum is ${sum}, the rule holds again. Best length: **${best}**.`); } if (r === a.length - 1) return draw(`Done. Best length: **${best}**. Neither pointer ever moved backwards.`); sum += a[++r]; if (sum <= S) best = Math.max(best, r - l + 1); draw(sum > S ? `Added ${a[r]}: the sum is ${sum}, over ${S}. The window must shrink.` : `Added ${a[r]}: the sum is ${sum}. Best length: **${best}**.`); } });
  const s = $(host, '[data-s=s]'); s.oninput = () => { S = +s.value; $(host, 'output').textContent = S; reset(); }; reset();
};

VIZ.bsearch = host => {
  let lo, hi, x, n; shell(host, 'Find my number', '<div class="bsb"><u></u></div><p class="rng"></p>', `<label class="inl">Your guess <input id="bsg" inputmode="numeric" maxlength="4" autocomplete="off"></label>` + btn('g', 'Guess', 'pri') + btn('m', 'Guess the middle') + btn('r', 'New number'));
  const inp = $(host, 'input'), draw = m => { const u = $(host, '.bsb u'); u.style.left = (lo - 1) / 10 + '%'; u.style.width = Math.max(.6, (hi - lo + 1) / 10) + '%'; $(host, '.rng').textContent = `Still possible: ${lo} to ${hi} (${hi - lo + 1} left)`; talk(host, m); };
  const go = g => { if (!(g >= 1 && g <= 1000)) return talk(host, 'A whole number from 1 to 1000, please.'); n++; if (g === x) { lo = hi = x; Sound.good(); draw(`Yes, ${x}! Found in **${n} ${n === 1 ? 'guess' : 'guesses'}**. ${n <= 10 ? 'Guessing the middle never needs more than 10.' : 'Try always taking the middle: 10 is the most you need.'}`); } else { if (g < x) lo = Math.max(lo, g + 1); else hi = Math.min(hi, g - 1); draw(`${g} is too ${g < x ? 'low' : 'high'}. Guess ${n} done.`); } inp.value = ''; };
  const reset = () => { lo = 1; hi = 1000; n = 0; x = 1 + Math.random() * 1000 | 0; draw('A new number between 1 and 1000.'); };
  wire(host, { g: () => go(Math.round(+inp.value)), m: () => lo < hi || n === 0 || lo !== x ? go((lo + hi) >> 1) : talk(host, 'Already found. Pick a new number.'), r: reset }); inp.onkeydown = e => { if (e.key === 'Enter') go(Math.round(+inp.value)); }; reset();
};

VIZ.flood = host => {
  const R = 8, C = 14, N = R * C, S = 3 * C + 1, E = 4 * C + 12; let wall = new Set([5, 19, 33, 47, 61, 75, 51, 65, 79, 93, 107, 24, 25, 38].map(x => x)), timer;
  shell(host, 'Water finds the way', '<div class="fld"></div>', btn('b', 'Flood (BFS)', 'pri') + btn('d', 'Plunge (DFS)') + btn('c', 'Clear walls'));
  const F = $(host, '.fld'); F.innerHTML = seq(N, i => `<button type="button" data-a="w" data-v="${i}" aria-label="Square ${i % C + 1}, ${(i / C | 0) + 1}"></button>`).join(''); const cell = [...F.children];
  const base = () => { clearInterval(timer); cell.forEach((x, i) => { x.className = i === S ? 's' : i === E ? 'e' : wall.has(i) ? 'wl' : ''; x.textContent = i === S ? 'S' : i === E ? 'E' : ''; }); };
  const go = dfs => { base(); const q = [S], par = { [S]: -1 }, dist = { [S]: 0 }, seenAt = []; const near = i => [i - C, i % C < C - 1 ? i + 1 : -1, i + C, i % C ? i - 1 : -1].filter(j => j >= 0 && j < N && !wall.has(j));
    if (dfs) { const go2 = u => { seenAt.push(u); if (u === E) return true; for (const v of near(u)) if (!(v in par)) { par[v] = u; dist[v] = dist[u] + 1; if (go2(v)) return true; } return false; }; go2(S); } else while (q.length) { const u = q.shift(); seenAt.push(u); if (u === E) break; for (const v of near(u)) if (!(v in par)) { par[v] = u; dist[v] = dist[u] + 1; q.push(v); } }
    let k = 0; talk(host, dfs ? 'Following one path as deep as it goes…' : 'Spreading one step at a time…'); timer = setInterval(() => { if (!host.isConnected) return clearInterval(timer); if (k < seenAt.length) { const u = seenAt[k++]; cell[u].classList.add('wet'); if (u !== S && u !== E) cell[u].textContent = dist[u]; return; } clearInterval(timer); if (!(E in par)) return talk(host, 'No way through! Everything reachable is wet, and E is still dry. That is how BFS proves there is no path.'); for (let u = E; u !== -1; u = par[u]) cell[u].classList.add('path'); talk(host, dfs ? `DFS arrived after **${dist[E]} steps**. It found **a** path, rarely the shortest. Compare with BFS.` : `Shortest path: **${dist[E]} steps**. ${seenAt.length} squares were explored.`); }, reduced() ? 1 : 28); };
  wire(host, { w: v => { v = +v; if (v === S || v === E) return; wall.has(v) ? wall.delete(v) : wall.add(v); base(); talk(host, 'Keep drawing, then flood it again.'); }, b: () => go(0), d: () => go(1), c: () => { wall.clear(); base(); talk(host, 'An open field.'); } }); base(); talk(host, 'Tap squares to add or remove rock, then flood the maze from S.');
};

VIZ.dsu = host => {
  let p, pick; const N = 8, P = seq(N, i => [210 + 150 * Math.cos(i / N * 6.283 - 1.57), 135 + 102 * Math.sin(i / N * 6.283 - 1.57)]), find = x => p[x] === x ? x : find(p[x]);
  shell(host, 'Roping climbers together', '<div class="own"></div>', btn('q', 'Compress all paths') + btn('r', 'Start over')); const col = ['#c81d4e', '#0b6e69', '#b5450b', '#33307f', '#a3202a', '#00629b', '#7d5200', '#7a2169'];
  const draw = m => { $(host, '.own').innerHTML = `<svg viewBox="0 0 420 270" role="group" aria-label="Eight climbers"><defs><marker id="dm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor"/></marker></defs>${p.map((q, i) => { if (q === i) return ''; const [a, b] = P[i], [x, y] = P[q], d = Math.hypot(x - a, y - b); return `<path d="M${a} ${b}L${x - (x - a) / d * 25} ${y - (y - b) / d * 25}" stroke="currentColor" stroke-width="3" marker-end="url(#dm)"/>`; }).join('')}${P.map(([x, y], i) => `<g role="button" tabindex="0" data-a="n" data-v="${i}" aria-label="Climber ${i + 1}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="22" fill="${col[find(i)]}" stroke="${pick === i ? '#ffc62e' : p[i] === i ? 'currentColor' : 'none'}" stroke-width="5"/><text x="${x}" y="${y + 7}" text-anchor="middle" fill="#fff" font-weight="800" font-size="19">${i + 1}</text></g>`).join('')}</svg>`; talk(host, m); };
  const reset = () => { p = seq(N, i => i); pick = null; draw('Everyone is their own leader. An outline marks a leader. Tap two climbers.'); };
  const tap = v => { v = +v; if (pick === null) { pick = v; return draw(`${v + 1} chosen. Now tap somebody else.`); } const a = find(pick), b = find(v), x = pick; pick = null; if (x === v) return draw('Same climber. Pick two different ones.'); if (a === b) return draw(`${x + 1} and ${v + 1} are **already connected**: both lead to ${a + 1}.`); p[a] = b; const teams = new Set(p.map((_, i) => find(i))).size; draw(`Leader ${a + 1} now points at leader ${b + 1}. ${teams} ${teams === 1 ? 'team' : 'teams'} left.`); };
  wire(host, { n: tap, r: reset, q: () => { p = p.map((_, i) => find(i)); draw('Everyone points straight at their leader. Real code does this bit by bit, inside every find.'); } }); host.addEventListener('keydown', e => { const n = e.target.closest('[data-a=n]'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(n.dataset.v); } }); reset();
};

VIZ.coins = host => {
  const K = [1, 3, 4], N = 15, dp = [0], use = [0]; for (let i = 1; i < N; i++) { dp[i] = 99; for (const k of K) if (k <= i && dp[i - k] + 1 < dp[i]) { dp[i] = dp[i - k] + 1; use[i] = k; } } let i = 6;
  shell(host, 'Fewest coins, using 1, 3 and 4', '<div class="dpr"></div>', btn('p', 'One less') + btn('n', 'One more', 'pri'));
  const draw = () => { const ch = []; for (let x = i; x; x -= use[x]) ch.push(use[x]); $(host, '.dpr').innerHTML = dp.map((d, x) => `<button type="button" data-a="c" data-v="${x}" class="${x === i ? 'on' : K.some(k => i - k === x) ? (x === i - use[i] ? 'src best' : 'src') : ''}"><small>${x}</small><b>${d}</b></button>`).join(''); talk(host, i ? `dp[${i}] = 1 + min(${K.filter(k => k <= i).map(k => `dp[${i - k}] = ${dp[i - k]}`).join(', ')}) = **${dp[i]}**. The coins: ${ch.join(' + ')}.` : 'dp[0] = 0. Making nothing takes no coins. This is the base case that all the others grow from.'); };
  wire(host, { c: v => { i = +v; draw(); }, p: () => { i = Math.max(0, i - 1); draw(); }, n: () => { i = Math.min(N - 1, i + 1); draw(); } }); draw();
};

VIZ.segtree = host => {
  const a = [5, 3, 8, 1, 4, 7, 2, 6]; let hot = -1; shell(host, 'A tree of sums', '<div class="sg"></div>', slide('l', 'l =', 1, 8, 2) + slide('r', 'r =', 1, 8, 7));
  const L = $(host, '[data-s=l]'), R = $(host, '[data-s=r]'), sum = (x, y) => a.slice(x, y).reduce((p, q) => p + q, 0);
  const draw = e => { if (+L.value > +R.value) e && e.target === L ? R.value = L.value : L.value = R.value; const l = L.value - 1, r = +R.value; $$(host, 'output').forEach((o, i) => o.textContent = i ? r : l + 1); const got = []; (function q(x, y) { if (y <= l || x >= r) return; if (l <= x && y <= r) return got.push([x, y]); const m = (x + y) / 2; q(x, m); q(m, y); })(0, 8);
    $(host, '.sg').innerHTML = [8, 4, 2, 1].map(w => `<div>${seq(8 / w, k => { const x = k * w, on = got.some(g => g[0] === x && g[1] === x + w); return `<button type="button" ${w === 1 ? `data-a="v" data-v="${x}" aria-label="Add 1 to position ${x + 1}"` : 'disabled'} class="${on ? 'on' : ''} ${hot >= x && hot < x + w ? 'hot' : ''}" style="flex:${w}">${sum(x, x + w)}</button>`; }).join('')}</div>`).join('');
    talk(host, hot >= 0 ? `Position ${hot + 1} grew by 1. Only the **4 outlined** nodes changed, one per level.` : `Sum of ${l + 1} to ${r} = ${got.map(g => sum(...g)).join(' + ')} = **${sum(l, r)}**, from ${got.length} ${got.length === 1 ? 'block' : 'blocks'} rather than ${r - l} values.`); };
  wire(host, { v: x => { hot = +x; a[hot]++; draw(); } }); L.oninput = R.oninput = e => { hot = -1; draw(e); }; draw();
};
}
