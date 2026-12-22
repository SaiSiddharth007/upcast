// State, routing and pages.
const Store = (() => {
  const blank = { done: {}, miss: {}, seen: {}, code: {}, last: '', mute: false, round: null };
  let s = blank; try { s = { ...blank, ...JSON.parse(localStorage.getItem('upcast') || '{}') }; } catch (e) { /* private mode: progress lasts for this visit */ }
  return { s, save() { try { localStorage.setItem('upcast', JSON.stringify(s)); } catch (e) { /* as above */ } } };
})();
const LESSONS = COURSE.flatMap((w, wi) => w.lessons.map(l => ({ ...l, w, wi })));
const TASKS = LESSONS.flatMap(l => l.steps.map((s, i) => ({ s, l, key: s.key })).filter(x => x.s.task));
const PROBLEMS = [...TASKS.filter(t => t.s.cp), ...ARENA.map(s => ({ s, key: s.key }))].sort((a, b) => a.s.cp.rating - b.s.cp.rating);
const PEAK = 8849;
// Everything you do counts: a solved exercise is worth 3, trying an example, a machine or an explainer is worth 1.
const EXTRAS = LESSONS.flatMap(l => l.steps.filter(s => ['run', 'viz', 'more'].includes(s.t)).map(s => s.key));
const allDone = () => TASKS.every(t => Store.s.done[t.key]);
const altitude = () => allDone() ? PEAK : Math.round((TASKS.filter(t => Store.s.done[t.key]).length * 3 + EXTRAS.filter(k => Store.s.seen[k]).length) / (TASKS.length * 3 + EXTRAS.length) * PEAK);
const prog = l => { const t = TASKS.filter(x => x.l.id === l.id); return [t.filter(x => Store.s.done[x.key]).length, t.length]; };
const isDone = l => { const [a, b] = prog(l); return a === b; };
const nextLesson = () => LESSONS.find(l => l.id === Store.s.last && !isDone(l)) || LESSONS.find(l => !isDone(l)) || LESSONS[0];
const app = document.getElementById('app');
const q = (r, s) => r.querySelector(s), qa = (r, s) => [...r.querySelectorAll(s)];
const pick = a => a[Math.random() * a.length | 0];
const CHEER = ['Nice grip!', 'Exactly right.', 'You got it!', 'Solid footing.', 'Yes!', 'Higher we go!'], OOPS = ['Not quite. Have another look.', 'Close! Try again.', 'A slip, not a fall. Once more.'];

let shownAlt = null, altT;
function paintAlt() {
  const m = altitude(), from = shownAlt; shownAlt = m; const num = q(document, '#alt b'), set = v => { num.textContent = v.toLocaleString() + ' m'; };
  q(document, '#alt u').style.width = Math.max(m ? 4 : 0, m / PEAK * 100) + '%'; clearInterval(altT);
  if (from === null || m <= from) return set(m);
  const chip = document.createElement('span'); chip.className = 'plus1'; chip.textContent = `+${m - from} m`; q(document, '#alt').append(chip); setTimeout(() => chip.remove(), 1700);
  let i = 0; altT = setInterval(() => { set(Math.round(from + (m - from) * Math.min(1, ++i / 16))); if (i >= 16) clearInterval(altT); }, 28);
  const k = m / 1000 | 0; if (k > (from / 1000 | 0)) setTimeout(() => badge(`${(k * 1000).toLocaleString()} metres!`, m === PEAK ? 'You are standing on the summit.' : 'The view keeps getting better.'), 700);
}
function badge(title, text) {
  document.querySelectorAll('.badge').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'badge'; d.setAttribute('role', 'status'); d.innerHTML = `${Amp(58, 'joy')}<div><b>${escHtml(title)}</b><span>${escHtml(text)}</span></div>`; document.body.append(d); Sound.fanfare(); confetti(innerWidth / 2, innerHeight - 160, 90); setTimeout(() => d.remove(), 4200);
}
function tried(key) { if (Store.s.seen[key]) return; Store.s.seen[key] = 1; Store.save(); paintAlt(); }

// ── running code ───────────────────────────────────────────────
const busy = label => `<div class="busy">${Amp(34, 'hop')}<span>${label}</span></div>`;
function errorsHtml(r, userLines) {
  const errs = r.diags.filter(d => d.kind === 'error'), mine = errs.filter(d => d.line <= userLines).slice(0, 3);
  let h = '<p class="bad"><strong>It didn\'t compile.</strong> That happens to everyone, all day long.</p>';
  if (mine.length) h += mine.map(d => `<div class="diag"><button type="button" data-line="${d.line}">Line ${d.line}</button><div>${rich(Runner.explain(d.msg)) || 'The compiler says:'}<code>${escHtml(d.msg)}</code></div></div>`).join('');
  else if (errs.length) h += `<p>Your part looks fine by itself, but the tests couldn't use it. Check that the names, parameters and return type match the task exactly.</p><p>${escHtml(Runner.explain(errs[0].msg))}</p><code class="blk1">${escHtml(errs[0].msg)}</code>`;
  else h += `<p>${escHtml(Runner.explain(r.raw))}</p>`;
  return h + `<details><summary>Full compiler message</summary><pre>${escHtml(r.raw.slice(0, 6000))}</pre></details>`;
}
const offlineHtml = r => r.limited ? '<p class="bad"><strong>The compiler is busy.</strong> It limits how often we can ask. Wait half a minute and try again.</p>' : '<p class="bad"><strong>Couldn\'t reach the compiler.</strong> Check your connection and press Run again. Everything except running code works offline.</p>';
function resultHtml(r, userLines) {
  if (r.offline) return offlineHtml(r);
  if (!r.compiled) return errorsHtml(r, userLines);
  const crash = Runner.explainCrash(r) || (/runtime error/.test(r.stderr) ? Runner.explainCrash({ ...r, exit: 1 }) : ''), warn = r.diags.filter(d => d.kind === 'warning').slice(0, 2);
  return `<pre class="out">${escHtml(r.stdout) || '<i>(no output)</i>'}</pre>` + (crash ? `<p class="bad"><strong>${escHtml(crash)}</strong></p>` : '') + (r.stderr ? `<details><summary>Full report</summary><pre>${escHtml(r.stderr.slice(0, 5000))}</pre></details>` : '')
    + warn.map(d => `<div class="diag warn"><button type="button" data-line="${d.line}">Line ${d.line}</button><div>${rich(Runner.explain(d.msg)) || 'The compiler warns:'}<code>${escHtml(d.msg)}</code></div></div>`).join('') + (crash ? '' : `<small class="mut">Ran in ${r.ms || '<1'} ms</small>`);
}
function wireLines(box, ed) { box.onclick = e => { const b = e.target.closest('[data-line]'); if (b) ed.go(+b.dataset.line); }; }

// puts the film above the numbers it was made from
function showFilm(res, out, kind) { const d = document.createElement('div'), pre = q(res, 'pre.out'); res.prepend(d); if (!Film(d, out, kind)) return d.remove(); if (pre) { const f = document.createElement('details'); f.innerHTML = '<summary>See the numbers it printed</summary>'; pre.replaceWith(f); f.append(pre); } }
function runner(host, code, { stdin, san, key, note, lab, film } = {}) {
  host.innerHTML = `<div class="edh"></div>${stdin !== undefined ? `<label class="stdin">Input <textarea rows="${lab ? 2 : 1}" id="in${++edN}" spellcheck="false">${escHtml(stdin)}</textarea></label>` : ''}<div class="ctl"><button type="button" class="b pri run">Run</button><button type="button" class="b reset">Undo my changes</button>${lab ? '<label class="chk"><input type="checkbox" id="san"> Sanitizers</label>' : san ? '<span class="tag">sanitizers on</span>' : ''}</div><div class="res" aria-live="polite"></div>${note ? `<p class="note">${rich(note)}</p>` : ''}`;
  const res = q(host, '.res'), go = async () => {
    const b = q(host, '.run'); if (b.disabled) return; b.disabled = true; res.innerHTML = busy('Compiling…'); Sound.tick();
    const r = await Runner.run(ed.get(), { stdin: (q(host, '.stdin textarea') || {}).value || '', san: lab ? q(host, '#san').checked : san });
    b.disabled = false; res.innerHTML = resultHtml(r, 1e9); if (r.diags) ed.mark(r.diags); if (film && r.compiled) showFilm(res, r.stdout, film);
  };
  const ed = Editor(q(host, '.edh'), (key && Store.s.code[key]) || code, { onRun: go, onChange: v => { if (key) { v === code ? delete Store.s.code[key] : Store.s.code[key] = v; Store.save(); } } });
  wireLines(res, ed); q(host, '.run').onclick = go; q(host, '.reset').onclick = () => { ed.set(code); res.innerHTML = ''; };
  return ed;
}

// ── graded steps ───────────────────────────────────────────────
// each builder gets (body element, step, api) and calls api.win() / api.miss()
const sampleBox = s => `<div class="cmp smp"><div><small>${s.cp ? 'sample input' : 'example input'}</small><pre>${escHtml(val(s.tests[0][0]))}</pre></div><div><small>${s.cp ? 'sample output' : 'what to print'}</small><pre>${escHtml(val(s.tests[0][1]))}</pre></div></div>`;
function spec(s) {      // the concrete part of a challenge: an example, and what counts as finished
  const many = s.tests.length > 1, reads = !s.pre && !s.h && val(s.tests[0][0]);
  const io = s.pre || s.paint ? '' : reads && !s.ex ? sampleBox(s) : !s.h && !s.ex ? `<div class="cmp smp one"><div><small>what to print</small><pre>${escHtml(val(s.tests[0][1]))}</pre></div></div>` : '';
  const ex = s.ex ? `<div class="scrollx exs"><table><tr><th>${reads ? 'If the input is' : 'Example'}</th><th>${reads ? 'Print' : 'Result'}</th></tr>${s.ex.map(([a, b]) => `<tr><td${b ? '' : ' colspan="2"'}><code>${escHtml(a)}</code></td>${b ? `<td>${escHtml(b)}</td>` : ''}</tr>`).join('')}</table></div>` : '';
  const flag = s.pre && s.tests[0][0].includes('F'), gem = s.pre && s.tests.some(t => t[0].includes('*'));
  const end = s.pre ? `Amp ${flag ? 'stands on the flag' : 'is back where it started'}${gem ? ' with every gem collected' : ''}${many ? ', on both maps' : ''}.` : s.paint ? 'your picture matches the goal.' : s.cp ? `all ${s.tests.length} tests are accepted, including the hidden ones.` : s.h ? `the tests that call your code pass${s.san ? ', with no memory errors' : ''}. They have their own ‹main›, so don't write one.` : `the output matches exactly${many ? ` for ${s.tests.length} different inputs` : ''}${s.san ? ', with no memory errors' : ''}.`;
  return io + ex + (s.note ? `<p class="lim">${rich(s.note)}</p>` : '') + (s.pre ? `<p class="cmds"><b>Commands</b> ${['step', 'turnLeft', 'turnRight', 'grab'].map(x => `<code>${x}()</code>`).join(' ')}${/pathAhead|onGem|atFlag/.test(s.sol) ? ` <b>Questions</b> ${['pathAhead', 'onGem', 'atFlag'].filter(x => s.sol.includes(x)).map(x => `<code>${x}()</code>`).join(' ')}` : ''}</p>` : '') + `<p class="dw"><b>Done when</b> ${rich(end)}</p>`;
}
const TASK = {
  quiz: { name: 'Quick question', go(b, s, api) {
    b.innerHTML = `<p class="q">${rich(s.q)}</p><div class="opts">${shuffle(s.opts.map((o, i) => [o, i])).map(([o, i]) => `<button type="button" class="opt" data-i="${i}">${rich(o)}</button>`).join('')}</div>`;
    b.onclick = e => { const o = e.target.closest('.opt'); if (!o || o.disabled) return; if (o.dataset.i === '0') { o.classList.add('yes'); qa(b, '.opt').forEach(x => x.disabled = true); api.win(); } else { o.classList.add('no'); o.disabled = true; api.miss(); } };
  } },
  guess: { name: 'Predict the output', go(b, s, api) {
    b.innerHTML = `<p class="q">Be the computer. What does this print?</p><pre class="scr">${hl(s.code)}</pre><form class="ans"><input id="g${++edN}" aria-label="Your prediction" placeholder="Type the output" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="b pri">Check</button><button type="button" class="b rev" hidden>Show me</button></form>`;
    let n = 0; const f = q(b, 'form'), inp = q(b, 'input'), norm = x => x.trim().replace(/\s+/g, ' ');
    const end = () => { inp.value = s.ans; inp.disabled = true; qa(b, 'button').forEach(x => x.hidden = true); };
    f.onsubmit = e => { e.preventDefault(); if (!inp.value.trim()) return inp.focus(); if (norm(inp.value) === norm(s.ans)) { end(); api.win(); } else { api.miss(norm(inp.value).replace(/ /g, '') === norm(s.ans).replace(/ /g, '') ? 'The right characters, but check the spaces.' : ''); if (++n > 1) q(b, '.rev').hidden = false; inp.select(); } };
    q(b, '.rev').onclick = () => { end(); api.win(true); };
  } },
  bug: { name: 'Spot the bug', go(b, s, api) {
    b.innerHTML = `<p class="q">${rich(s.q)}</p><div class="scr buglines">${s.code.split('\n').map((l, i) => `<button type="button" data-n="${i + 1}" ${l.trim() ? '' : 'disabled'} aria-label="Line ${i + 1}: ${escHtml(l)}"><i>${i + 1}</i><span>${hl(l) || ' '}</span></button>`).join('')}</div>`;
    b.onclick = e => { const o = e.target.closest('[data-n]'); if (!o || o.disabled) return; if (+o.dataset.n === s.line) { o.classList.add('yes'); qa(b, '[data-n]').forEach(x => x.disabled = true); api.win(); } else { o.classList.add('no'); api.miss('That line is innocent.'); } };
  } },
  fill: { name: 'Fill the gaps', go(b, s, api) {
    const pool = shuffle([...s.answers, ...s.extra]), put = Array(s.answers.length).fill(null); let k = 0; const code = hl(s.code).replace(/▢/g, () => `<button type="button" class="gap" data-g="${k++}" aria-label="Gap ${k}">?</button>`);
    b.innerHTML = `<p class="q">${rich(s.q)}</p><pre class="scr">${code}</pre><div class="chips">${pool.map((x, i) => `<button type="button" class="chip" data-c="${i}">${escHtml(x)}</button>`).join('')}</div>`;
    const draw = () => { qa(b, '.gap').forEach((g, i) => { g.textContent = put[i] === null ? '?' : pool[put[i]]; g.classList.toggle('has', put[i] !== null); g.classList.remove('no'); }); qa(b, '.chip').forEach((c2, i) => c2.disabled = put.includes(i)); };
    b.onclick = e => { const c2 = e.target.closest('.chip'), g = e.target.closest('.gap'); if (g && !g.disabled) { put[g.dataset.g] = null; return draw(); } if (!c2 || c2.disabled) return; put[put.indexOf(null)] = +c2.dataset.c; Sound.tick(); draw(); if (put.includes(null)) return; const bad = put.flatMap((p, i) => pool[p] === s.answers[i] ? [] : [i]); if (!bad.length) { qa(b, 'button').forEach(x => x.disabled = true); api.win(); } else { bad.forEach(i => qa(b, '.gap')[i].classList.add('no')); api.miss('Tap a red gap to empty it.'); } };
  } },
  order: { name: 'Put it in order', go(b, s, api) {
    let mix; do mix = shuffle(s.lines); while (mix.join() === s.lines.join()); const got = [];
    b.innerHTML = `<p class="q">${rich(s.q)}</p><div class="scr ord" aria-label="Your program"></div><div class="chips col"></div>`;
    const draw = () => { q(b, '.ord').innerHTML = got.map((g, i) => `<button type="button" data-o="${i}" aria-label="Remove: ${escHtml(mix[g])}">${hl(mix[g])}</button>`).join('') || '<span class="tk-c">// tap the lines below to build the program</span>'; q(b, '.chips').innerHTML = mix.map((l, i) => got.includes(i) ? '' : `<button type="button" class="chip" data-p="${i}">${escHtml(l.trim())}</button>`).join(''); };
    b.onclick = e => { const p = e.target.closest('[data-p]'), o = e.target.closest('[data-o]'); if (o && !o.disabled) { got.splice(+o.dataset.o, 1); return draw(); } if (!p) return; got.push(+p.dataset.p); Sound.tick(); draw(); if (got.length < mix.length) return; const right = (g, i) => mix[g].trim() === s.lines[i].trim(); if (got.every(right)) { mix = s.lines; got.splice(0, got.length, ...s.lines.map((_, i) => i)); draw(); qa(b, 'button').forEach(x => x.disabled = true); api.win(); } else { const at = got.findIndex((g, i) => !right(g, i)); qa(b, '[data-o]')[at].classList.add('no'); api.miss('It goes wrong at the marked line. Tap lines to take them out.'); } };
    draw();
  } },
  sorter: { name: 'Sort them out', go(b, s, api) {
    const items = shuffle(s.items); let i = 0; b.innerHTML = `<p class="q">${rich(s.q)}</p><div class="card"></div><div class="bins">${s.bins.map((x, k) => `<button type="button" class="bin" data-b="${k}"><b>${escHtml(x)}</b><span></span></button>`).join('')}</div>`;
    const draw = () => { q(b, '.card').innerHTML = i < items.length ? `<code>${escHtml(items[i][0])}</code><small>${items.length - i} left</small>` : '<code>All sorted!</code>'; };
    b.onclick = e => { const n = e.target.closest('.bin'); if (!n || i >= items.length) return; if (+n.dataset.b === items[i][1]) { q(n, 'span').insertAdjacentHTML('beforeend', `<i>${escHtml(items[i][0])}</i>`); i++; Sound.tick(); draw(); if (i === items.length) { qa(b, '.bin').forEach(x => x.disabled = true); api.win(); } } else { n.classList.remove('shake'); void n.offsetWidth; n.classList.add('shake'); api.miss('Not that one. Where else could it go?'); } };
    draw();
  } },
  track: { name: 'Be the computer', go(b, s, api) {
    b.innerHTML = `<p class="q">${rich(s.q)}</p><pre class="scr">${hl(s.code)}</pre><div class="scrollx"><table class="trk"><tr>${s.cols.map(x => `<th>${escHtml(x)}</th>`).join('')}</tr>${s.rows.map((r, i) => `<tr>${r.map((x, j) => x[0] === '?' ? `<td><input id="t${++edN}" data-w="${escHtml(x.slice(1))}" aria-label="${escHtml(s.cols[j])}, row ${i + 1}" autocomplete="off" autocapitalize="off" spellcheck="false" size="${Math.max(3, x.length)}"></td>` : `<td>${escHtml(x)}</td>`).join('')}</tr>`).join('')}</table></div><div class="ctl"><button type="button" class="b pri chk1">Check</button><button type="button" class="b rev" hidden>Show me</button></div>`;
    const I = qa(b, 'input'), n = x => x.trim().replace(/[\s,]+/g, ' '); let k = 0; const end = r => { I.forEach(x => { x.value = x.dataset.w; x.disabled = true; x.className = 'yes'; }); qa(b, 'button').forEach(x => x.hidden = true); api.win(r); };
    const chk = () => { const e = I.find(x => !x.value.trim()); if (e) return e.focus(); const bad = I.filter(x => n(x.value) !== n(x.dataset.w)); I.forEach(x => x.className = bad.includes(x) ? 'no' : 'yes'); if (!bad.length) return end(); api.miss(`${bad.length} ${bad.length === 1 ? 'box needs' : 'boxes need'} another look.`); if (++k > 1) q(b, '.rev').hidden = false; bad[0].focus(); };
    q(b, '.chk1').onclick = chk; b.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('input')) chk(); }; q(b, '.rev').onclick = () => end(true);
  } },
  route: { name: 'Steer Amp', go(b, s, api) {
    const prog1 = [], names = { S: 'step', L: 'left', R: 'right', G: 'grab' };
    b.innerHTML = `<p class="q">${rich(s.q)}</p><div class="maps"><div></div></div><div class="prg" aria-label="Your program"></div><div class="ctl">${Object.entries(names).map(([k, v]) => `<button type="button" class="b code" data-k="${k}">${v}</button>`).join('')}<button type="button" class="b pri go">Run</button><button type="button" class="b und">Undo</button></div>`;
    const T = Trail(q(b, '.maps>div'), s.map), draw = () => { q(b, '.prg').innerHTML = prog1.map((k, i) => `<span>${i + 1}. ${names[k]}</span>`).join('') || '<em>Your program is empty. Add commands below.</em>'; }; let on = 0;
    b.onclick = async e => { const x = e.target.closest('button'); if (!x || on) return; if (x.dataset.k) { if (prog1.length < s.max) { prog1.push(x.dataset.k); Sound.tick(); } T.reset(); return draw(); } if (x.matches('.und')) { prog1.pop(); T.reset(); return draw(); } if (!prog1.length) return; on = 1; const r = await T.play(prog1.join('')); on = 0; r === 'ok' ? api.win() : api.miss(WHY[r]); }; draw();
  } },
  hack: { name: 'Hack this code', go(b, s, api) {
    b.innerHTML = `<h3>${escHtml(s.title)}</h3><p class="q">${rich(s.q)}</p><pre class="scr">${hl(s.code)}</pre><label class="stdin">Your input <textarea id="h${++edN}" rows="2" spellcheck="false">${escHtml(s.ex)}</textarea></label><div class="ctl"><button type="button" class="b pri run">Try to break it</button><button type="button" class="b rev" hidden>Show me</button></div><div class="res" aria-live="polite"></div>`;
    const ta = q(b, 'textarea'), res = q(b, '.res'), btn = q(b, '.run'); let n = 0, told = false;
    btn.onclick = async () => { if (btn.disabled) return; if (!ta.value.trim()) return ta.focus(); btn.disabled = true; res.innerHTML = busy('Running their code and a correct one…'); const [x, y] = await Promise.all([Runner.run(s.code, { stdin: ta.value }), Runner.run(s.good, { stdin: ta.value })]); btn.disabled = false;
      if (x.offline || y.offline) return res.innerHTML = offlineHtml(x.offline ? x : y); if (y.stdout.trim() === 'INVALID') { res.innerHTML = '<p class="bad"><strong>That input breaks the rules in the statement,</strong> so it doesn\'t count. Check the limits.</p>'; return Sound.bad(); }
      const same = tidy(x.stdout) === tidy(y.stdout); res.innerHTML = `<div class="test ${same ? 'ko' : 'ok'}"><div class="cmp"><div><small>their answer</small><pre>${escHtml(x.stdout || Runner.explainCrash(x) || '(nothing)')}</pre></div><div><small>right answer</small><pre>${escHtml(y.stdout)}</pre></div></div></div>`; if (!same) api.win(told); else { api.miss('It survived. Think about the extremes: equal, negative, huge, tiny.'); if (++n > 2) q(b, '.rev').hidden = false; } };
    q(b, '.rev').onclick = e => { told = true; ta.value = s.ans; e.target.hidden = true; btn.click(); };
  } },
  make: { name: 'Coding challenge', go(b, s, api, key) {
    let hint = 0, tries = 0; const cp = s.cp;
    b.innerHTML = `<h3>${escHtml(s.title)}</h3>${cp ? `<p class="meta"><b>${cp.rating}</b> ${cp.tags.map(t => `<span>${t}</span>`).join('')}</p>` : ''}<p class="q">${paras(s.brief).slice(3, -4)}</p>${cp ? `<p class="lim">${rich(cp.limits)}. <b>Your program must finish each test within ${LIMIT / 1000} seconds.</b></p>` : ''}${spec(s)}${s.pre ? `<div class="maps">${s.tests.map(() => '<div></div>').join('')}</div>` : ''}${s.paint ? '<div class="pics"><div></div><div></div></div>' : ''}<div class="edh"></div><div class="ctl"><button type="button" class="b pri run">${s.pre ? 'Run' : cp ? 'Submit' : s.paint ? 'Paint it' : 'Test my code'}</button><button type="button" class="b hint">Hint</button><button type="button" class="b sol" hidden>Show a solution</button><button type="button" class="b reset">Start over</button>${s.san ? '<span class="tag">sanitizers on</span>' : ''}</div><div class="hints"></div><div class="res" aria-live="polite"></div>`;
    const res = q(b, '.res'), hs = q(b, '.hints'), solB = q(b, '.sol'), trails = s.pre ? qa(b, '.maps>div').map((d, i) => Trail(d, s.tests[i][0])) : [];
    if (s.paint) Paint(q(b, '.pics>div'), val(s.tests[0][1]), s.paint, 'The goal');
    const go = async () => {
      const btn = q(b, '.run'); if (btn.disabled) return; const src = ed.get(), bare = src.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, '');
      btn.disabled = true; Sound.tick(); tries++; res.innerHTML = busy(s.pre ? 'Compiling…' : cp ? 'Judging…' : 'Compiling and testing…');
      const one1 = ([inp]) => Runner.run(program(s, src), { stdin: val(inp), san: s.san, skip: preLines(s) });
      const rs = [await one1(s.tests[0])];                       // one build first: no point asking for more if it doesn't compile
      if (rs[0].compiled && !rs[0].offline) rs.push(...await Promise.all(s.tests.slice(1).map(one1)));
      btn.disabled = false; if (tries > 2) solB.hidden = false;
      const off = rs.find(r => r.offline); if (off) return res.innerHTML = offlineHtml(off);
      if (!rs[0].compiled) { ed.mark(rs[0].diags); res.innerHTML = errorsHtml(rs[0], src.split('\n').length); Sound.bad(); return; }
      const ok = rs.map((r, i) => passes(s, r, i));
      if (s.pre) { btn.disabled = true; res.innerHTML = ''; await Promise.all(rs.map((r, i) => trails[i].play((trailOf(r.stdout) || { log: '' }).log))); btn.disabled = false; }
      if (s.paint) Paint(qa(b, '.pics>div')[1], rs[0].stdout, s.paint, 'Yours');
      const need = ok.every(Boolean) ? (s.need || []).filter(([re]) => !new RegExp(re).test(bare)) : [];
      const word = (r, i) => !cp ? (ok[i] ? 'Passed' : 'Not yet') : ok[i] ? 'Accepted' : r.timedOut || r.ms > LIMIT ? 'Time limit exceeded' : r.exit ? 'Runtime error' : 'Wrong answer';
      const brief = x => x.length > 400 ? x.slice(0, 160) + '…' : x;
      res.innerHTML = (cp ? `<p class="vd ${ok.every(Boolean) ? 'ac' : ''}">${ok.every(Boolean) ? 'Accepted' : word(rs[ok.indexOf(false)], ok.indexOf(false)) + ' on test ' + (ok.indexOf(false) + 1)}</p>` : '') + rs.map((r, i) => { const inp = val(s.tests[i][0]), t = s.pre && trailOf(r.stdout), said = s.pre ? r.stdout.replace(/\n?@@\S* \w+\s*$/, '').trim() : ''; return `<div class="test ${ok[i] ? 'ok' : 'ko'}"><b>${cp ? `Test ${i + 1}: ` : s.pre && rs.length > 1 ? `Map ${i + 1}: ` : ''}${word(r, i)}</b>${s.pre ? `<span>${t ? WHY[t.end] || '' : ''}</span>${said ? `<pre class="said">${escHtml(brief(said))}</pre>` : ''}` : inp ? `<span>${inp.length > 160 ? 'large input' : `input <code>${escHtml(inp)}</code>`}</span>` : ''}${cp ? `<span>${r.ms} ms</span>` : ''}${ok[i] || s.pre || s.paint || (cp && word(r, i) === 'Time limit exceeded') ? '' : `<div class="cmp"><div><small>expected</small><pre>${escHtml(brief(val(s.tests[i][1])))}</pre></div><div><small>yours</small><pre>${escHtml(brief(r.stdout)) || '(nothing)'}</pre></div></div>`}${cp && word(r, i) === 'Time limit exceeded' ? '<p>Right idea or not, it does too much work for this size. What is its complexity, and what do the limits allow?</p>' : ''}${!(t && r.exit === 0) && Runner.explainCrash(r) ? `<p class="bad"><strong>${escHtml(Runner.explainCrash(r))}</strong></p>` : ''}${s.paint && !ok[i] ? '<p>The two pictures differ. Compare them: is it a shift, a swap or a missing piece?</p>' : ''}</div>`; }).join('') + need.map(n => `<p class="bad"><strong>The result is right. One more thing:</strong> ${escHtml(n[1])}</p>`).join('');
      if (ok.every(Boolean) && !need.length) { api.win(); if (s.reel) { const box = document.createElement('div'); box.innerHTML = busy('Filming your code…'); res.append(box); const r = await Runner.run(src + '\n' + s.reel.code); if (!box.isConnected) return; box.innerHTML = '<h4>Your code, in motion</h4><div></div>'; if (!r.compiled || !Film(box.lastChild, r.stdout, s.reel.kind)) box.remove(); } } else { Sound.bad(); if (s.h && !ok.every(Boolean)) res.insertAdjacentHTML('beforeend', `<details><summary>See what the tests call</summary><pre class="scr">${hl(s.h.trim())}</pre></details>`); }
    };
    const ed = Editor(q(b, '.edh'), Store.s.code[key] || s.start, { onRun: go, onChange: v => { Store.s.code[key] = v; Store.save(); } });
    wireLines(res, ed); q(b, '.run').onclick = go;
    q(b, '.reset').onclick = () => { ed.set(s.start); res.innerHTML = ''; trails.forEach(t => t.reset()); };
    q(b, '.hint').onclick = e => { hs.insertAdjacentHTML('beforeend', `<p>${Amp(26)}<span>${rich(s.hints[hint++])}</span></p>`); Sound.tick(); if (hint >= s.hints.length) { e.target.disabled = true; solB.hidden = false; } };
    solB.onclick = () => { solB.hidden = true; hs.insertAdjacentHTML('beforeend', `<div class="solbox"><b>One good solution</b><pre class="scr">${hl(s.sol)}</pre><small>Read it, then type your own version from memory. That's what makes it stick.</small></div>`); };
  } },
};

function mountTask(host, t, onWin, review, codeKey) {
  const { s, key } = t, T = TASK[s.t], was = !!Store.s.done[key] && !review && !codeKey;
  host.className = 'task ' + s.t + (was ? ' done' : ''); host.innerHTML = `<div class="th0"><span>${s.cp ? 'Contest problem' : T.name}</span><b class="tick">${was ? 'Done' : ''}</b></div><div class="body"></div><div class="fb" aria-live="polite"></div>`;
  const fb = q(host, '.fb'); let missed = false;
  T.go(q(host, '.body'), s, {
    win(revealed) {
      const first = !Store.s.done[key]; Store.s.done[key] = 1; if (review) { if (!missed && !revealed) delete Store.s.miss[key]; } else if (missed || revealed) Store.s.miss[key] = 1;
      Store.save(); host.classList.add('done'); q(host, '.tick').textContent = 'Done'; revealed ? Sound.tick() : Sound.good();
      fb.className = 'fb yes'; fb.innerHTML = `<div>${Amp(44, revealed ? '' : 'joy')}</div><div><b>${revealed ? 'Here it is.' : pick(CHEER)}</b>${s.why ? paras(s.why) : ''}</div>`;
      if (s.t === 'make' && !revealed) { const r = host.getBoundingClientRect(); confetti(r.left + r.width / 2, Math.min(innerHeight * .6, Math.max(120, r.bottom - 120)), 60); }
      paintAlt(); onWin && onWin(first);
    },
    miss(m) { missed = true; Store.s.miss[key] = 1; Store.save(); Sound.bad(); fb.className = 'fb no'; fb.innerHTML = `<div>${Amp(44, 'oops')}</div><div><b>${m || pick(OOPS)}</b></div>`; },
  }, codeKey || key);
}

// ── pages ──────────────────────────────────────────────────────
const CAMPS = [[650, 648], [872, 634], [1104, 596], [872, 548], [1078, 492], [884, 436], [1066, 380], [926, 322], [1046, 262], [1002, 112], [1074, 168]];
const dome = (x, y, d) => `<path class="ray" d="M${x + 10} ${y - 30}L${x + 150} ${y - 150}L${x + 178} ${y - 112}z" fill="url(#ray)"/><path d="M${x - 24} ${y + 6}V${y - 12}A24 24 0 0 1 ${x + 24} ${y - 12}V${y + 6}z" fill="${d ? '#ffc62e' : '#fff'}"/><path d="M${x + 4} ${y - 35.5}A24 24 0 0 1 ${x + 24} ${y - 12}V${y + 6}H${x + 8}z" fill="${d ? '#e39b00' : '#f0c9d3'}"/><path d="M${x + 2} ${y - 18}L${x + 20} ${y - 40}l8 6L${x + 11} ${y - 12}z" fill="#2b1362"/><path d="M${x - 24} ${y - 10}h48v4h-48z" fill="#2b1362"/>`;
function mountain() {
  const cur = nextLesson(), all = allDone(), at = all ? COURSE.length - 1 : cur.wi, narrow = innerWidth < 900;
  const trail = `M470 716 C540 690 ${CAMPS[0].join(' ')} ${CAMPS[0].join(' ')}` + CAMPS.slice(1, 10).map((p, i) => { const a = CAMPS[i], dir = p[0] > a[0] ? 1 : -1; return ` C${a[0] + dir * 90} ${a[1] - 4} ${p[0] - dir * 10} ${p[1] + 46} ${p[0]} ${p[1]}`; }).join('');
  return `<svg class="mount" viewBox="${narrow ? '520 40 690 680' : '0 0 1440 720'}" preserveAspectRatio="xMidYMax slice" role="group" aria-label="Map of the eleven camps">
  <defs><linearGradient id="ray"><stop stop-color="#fff8dc" stop-opacity=".85"/><stop offset="1" stop-color="#fff8dc" stop-opacity="0"/></linearGradient><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop stop-color="var(--m1)"/><stop offset="1" stop-color="var(--m1b)"/></linearGradient><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--m2)"/><stop offset="1" stop-color="var(--m2b)"/></linearGradient></defs>
  <circle cx="1230" cy="170" r="92" fill="var(--sun)"/>
  <g fill="var(--cloud)"><path d="M620 170q8-34 44-28 20-36 58-14 40-8 40 30 34 2 32 26H600q-6-14 20-14z"/><path d="M1240 330q6-26 34-22 16-28 46-10 32-6 32 24 28 2 26 20h-156q-4-12 18-12z"/></g>
  <path d="M-20 720V560L120 440 210 500 340 372 470 520 600 430 760 600 1180 500 1290 380 1380 470 1460 410V720z" fill="var(--far)"/>
  <path d="M400 720 560 566 610 580 742 398 790 410 926 176 960 188 1010 84 1052 168 1088 172 1190 372 1238 386 1330 540 1376 548 1480 720z" fill="url(#g1)"/>
  <path d="M1010 84 1052 168 1088 172 1190 372 1238 386 1330 540 1376 548 1480 720H1150L1100 600 1150 520 1070 440 1100 330 1030 250z" fill="url(#g2)"/>
  <path d="M1010 84 1052 168 1088 172 1128 250 1090 236 1066 270 1040 214 1012 262 984 218 950 256 926 226 894 232 926 176 960 188z" fill="var(--snow)"/><path d="M1010 84 1052 168 1088 172 1128 250 1090 236 1066 270 1040 214z" fill="var(--snow2)"/>
  <path d="${trail}" fill="none" stroke="var(--trail)" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 15"/>
  <path d="M-20 720V640L90 600 230 650 400 610 560 690 700 672 830 720zM1200 720l120-70 90 20 70-40v90z" fill="var(--near)"/>
  <g fill="var(--tree)">${[[60, 646, 1.3], [118, 662, 1], [250, 684, 1.5], [330, 664, 1.1], [398, 690, 1.4], [1330, 694, 1.3], [1390, 706, 1.6]].map(([x, y, k]) => `<path d="M${x} ${y - 78 * k}l${20 * k} ${36 * k}h${-9 * k}l${17 * k} ${34 * k}h${-56 * k}l${17 * k} ${-34 * k}h${-9 * k}z"/>`).join('')}</g>
  ${COURSE.map((w, i) => { const [x, y] = CAMPS[i], d = w.lessons.every(isDone), W = w.name.length * 11.5 + 26, left = [0, 3, 5, 7, 9].includes(i); return `<a href="#camp-${w.id}" class="camp ${d ? 'dn' : ''}" aria-label="${w.name}"><circle cx="${x}" cy="${y - 10}" r="34" fill="transparent"/>${w.id === 'science' ? dome(x, y, d) : `<path d="M${x - 24} ${y + 6}L${x} ${y - 32}L${x + 24} ${y + 6}z" fill="${d ? '#ffc62e' : '#fff'}"/><path d="M${x} ${y - 32}L${x + 24} ${y + 6}H${x + 6}z" fill="${d ? '#e39b00' : '#f0c9d3'}"/><path d="M${x - 7} ${y + 6}L${x} ${y - 14}L${x + 7} ${y + 6}z" fill="#3a0f24"/>`}${narrow ? '' : `<g transform="translate(${left ? x - W - 34 : x + 34} ${y - 26})"><rect width="${W}" height="34" rx="17" fill="#3a0f24"/><text x="${W / 2}" y="23" text-anchor="middle">${w.name}</text></g>`}</a>`; }).join('')}
  <g transform="translate(${CAMPS[at][0] - 32} ${CAMPS[at][1] - 104})" style="pointer-events:none">${Amp(62, 'bob')}</g></svg>`;
}

function creator() {
  const star = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 337) % 1440}" cy="${(i * 191) % ((i * 337) % 1440 > 620 ? 90 : 520)}" r="${1 + i % 3 * .7}"/>`).join('');
  const beam = [[-66, 0], [-47, 1], [-29, 0], [-12, 1], [7, 0], [19, 1]].map(([a, k]) => `<g transform="rotate(${a} 600 800)"><path class="beam b${k}" d="M596 800L578 -100h44L604 800z" fill="url(#laser)"/></g>`).join('');
  return `<section class="creator" id="creator" aria-labelledby="cname"><svg class="sky" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#fff" opacity=".7">${star}</g><path d="M0 760V610L150 520 290 600 440 480 600 610 760 540 930 630 1090 530 1260 620 1440 540V760z" fill="#2b1145"/><path d="M0 760V680L200 620 420 690 640 630 900 700 1150 640 1440 700V760z" fill="#3a0f24"/></svg>
  <div class="crin"><figure class="pic"><svg class="beams" viewBox="0 0 1200 800" aria-hidden="true"><defs><linearGradient id="laser" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#b6ff4a" stop-opacity=".85"/><stop offset=".55" stop-color="#5fe03a" stop-opacity=".35"/><stop offset="1" stop-color="#5fe03a" stop-opacity="0"/></linearGradient></defs>${beam}</svg><button type="button" id="five" aria-label="High five Amp">${Amp(92, 'bob')}</button><div class="fr1"><div class="fr2"><img src="img/creator.jpg?2" width="688" height="860" alt="M.V. Sai Siddharth in glasses and a black hoodie, seated in a lounge with warm wooden decor"></div></div>
  <svg class="ridge" viewBox="0 0 400 110" aria-hidden="true"><path d="M0 110 62 44 92 66 142 14 196 78 232 50 276 88 330 34 400 110z" fill="#e8385f"/><path d="M142 14 196 78 232 50 276 88 330 34 400 110H176z" fill="#a81b4a"/><path d="M142 14 118 39l14 9 10-9 12 12 10-10zM330 34l-20 20 12 7 9-8 12 10 6-9z" fill="#fff"/></svg></figure>
  <div class="who"><p class="lead">Meet the creator</p><h2 id="cname">M.V. Sai Siddharth</h2><p class="uni">BTech, 3rd year, <b>IIT Tirupati</b></p><p>Built Upcast so that C++ can be learned by touching it, breaking it and climbing on.</p>
  <h3>Interested in</h3><ul class="ints"><li><svg viewBox="0 0 64 48" aria-hidden="true"><path d="M4 40 18 12H46L60 40zM18 12 32 40 46 12M18 40V12M46 40V12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg>Computational engineering</li><li><svg viewBox="0 0 64 48" aria-hidden="true"><path d="M4 36C16 36 18 10 30 12s12 26 30 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><g fill="currentColor"><circle cx="8" cy="30" r="3.5"/><circle cx="19" cy="25" r="3.5"/><circle cx="30" cy="7" r="3.5"/><circle cx="41" cy="28" r="3.5"/><circle cx="55" cy="38" r="3.5"/></g></svg>Scientific machine learning</li></ul>
  <h3>Also worked on</h3><ul class="also"><li><a href="https://resiliroute-ner.vercel.app" rel="noopener">ResiliRoute</a><span>Disaster-resilient routing for India's North East</span></li></ul>
  <nav class="soc"><a class="b gh" href="https://www.linkedin.com/in/m-v-sai-siddharth-2a3a23208/" rel="noopener">LinkedIn</a><a class="b gh" href="https://github.com/SaiSiddharth007" rel="noopener">GitHub</a><a class="b pri" href="https://www.linkedin.com/company/upcast-cpp/" rel="noopener">Follow Upcast CPP</a></nav></div></div></section>`;
}

function home() {
  const n = nextLesson(), started = Object.keys(Store.s.done).length > 0, top = allDone();
  document.title = 'Upcast: learn C++ online, free and interactive';
  app.innerHTML = `<section class="hero"><div class="htxt"><h1>${top ? 'You made it to the top' : 'Climb from hello world to C++ mastery'}</h1><p>${top ? 'Every lesson finished. The view is yours.' : 'Eleven camps, ' + LESSONS.length + ' lessons, from your very first line to simulating galaxies. Write real C++, take the machine apart, and climb a little higher with every answer.'}</p><a class="b pri big" href="#/${n.id}">${top ? 'Climb it again' : started ? 'Continue: ' + n.title : 'Start climbing'}</a></div>${mountain()}</section>
  ${COURSE.map(w => `<section class="campband" id="camp-${w.id}" style="--c:${w.color}">${w.id === 'science' ? '<canvas class="skyfilm" aria-hidden="true"></canvas>' : ''}<div class="cin"><header><h2>${w.name}</h2><p>${w.blurb}</p><p class="count"><b>${w.lessons.filter(isDone).length}</b> of ${w.lessons.length} lessons done</p></header><ol>${w.lessons.map(l => { const [a, b] = prog(l); return `<li><a href="#/${l.id}"><span class="ring" style="--p:${a / b * 100}%">${a === b ? '<svg viewBox="0 0 20 20" width="18"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</span><span><b>${l.title}</b><small>${l.sub}</small></span></a></li>`; }).join('')}</ol></div></section>`).join('')}${creator()}`;
  skyFilm(q(app, '.skyfilm'));
  q(app, '#five').onclick = e => { const r = e.currentTarget.getBoundingClientRect(); Sound.win(); confetti(r.left + r.width / 2, r.top + 40, 110); };
}

function lessonPage(l) {
  Store.s.last = l.id; Store.save(); document.title = l.title + ' · Upcast';
  const mine = TASKS.filter(t => t.l.id === l.id), idx = LESSONS.findIndex(x => x.id === l.id), nx = LESSONS[idx + 1], pv = LESSONS[idx - 1];
  app.innerHTML = `<div class="lesson" style="--c:${l.w.color}"><header class="lh"><div class="cin2"><a href="#camp-${l.w.id}">${l.w.name}</a><h1 tabindex="-1">${escHtml(l.title)}</h1><p>${l.sub}</p></div><svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V62L130 30 250 58 420 12 560 52 700 34 860 66 1010 20 1180 56 1300 26 1440 60V90z" fill="var(--bg)"/></svg></header>
  <div class="lb"><aside class="rope" aria-hidden="true"><div class="line"><u></u>${mine.map((t, i) => `<i style="bottom:${(i + 1) / mine.length * 100}%"></i>`).join('')}<div class="clm">${Amp(46)}</div></div></aside><main></main></div></div>`;
  const main = q(app, 'main');
  if (l.why) { const it = document.createElement('section'), n = l.steps.filter(s => s.t === 'make').length; it.className = 'intro'; it.innerHTML = `<div><h2>Why this matters</h2><p>${escHtml(l.why)}</p></div><div><h2>You will be able to</h2><ul>${l.learn.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul></div><p>${mine.length} exercises${n ? `, ${n} of them ${n === 1 ? 'a coding challenge' : 'coding challenges'}` : ''}${pv ? `. Comes after <a href="#/${pv.id}">${escHtml(pv.title)}</a>.` : '. No experience needed.'}</p>`; main.append(it); }
  l.steps.forEach((s, i) => {
    const key = s.key, d = document.createElement('section'); main.append(d);
    if (EXTRAS.includes(key)) { const f = e => { if (s.t === 'run' ? e.target.closest('.run') : e.target.closest(s.t === 'viz' ? 'button,input,[data-a]' : 'summary')) { tried(key); rope(); } }; d.addEventListener('click', f); if (s.t === 'viz') d.addEventListener('input', f); }
    if (s.t === 'say') { d.className = 'say0'; d.innerHTML = paras(s.text); }
    else if (s.t === 'more') { d.className = 'more'; d.innerHTML = `<details><summary>${escHtml(s.title)}</summary>${paras(s.text)}</details>`; }
    else if (s.t === 'run') { d.className = 'runbox'; runner(d, s.code, { stdin: s.in, san: s.san, key, note: s.note, film: s.film }); }
    else if (s.t === 'viz') { d.className = 'viz v-' + s.name; VIZ[s.name](d, s); }
    else mountTask(d, { s, key }, first => { rope(); if (first && isDone(l)) party(); }, false);
  });
  const end = document.createElement('section'); end.className = 'end'; main.append(end);
  const rope = () => {
    const [a, b] = prog(l), pc = a / b * 100; q(app, '.line u').style.height = pc + '%'; q(app, '.clm').style.bottom = pc + '%'; qa(app, '.line i').forEach((k, i) => k.classList.toggle('on', i < a));
    end.innerHTML = `<div>${Amp(84, a === b ? 'joy' : '')}</div><div><h2>${a === b ? (nx ? 'Lesson complete!' : 'You reached the stars!') : `${b - a} ${b - a === 1 ? 'step' : 'steps'} left on this pitch`}</h2><p>You're at ${altitude().toLocaleString()} m of ${PEAK.toLocaleString()} m.${a === b ? '' : ' You can move on any time and come back later.'}</p><nav>${pv ? `<a class="b" href="#/${pv.id}">Back: ${escHtml(pv.title)}</a>` : ''}<a class="b pri" href="${nx ? '#/' + nx.id : '#/'}">${nx ? 'Next: ' + escHtml(nx.title) : 'See the mountain'}</a>${a === b ? `<button class="b" type="button" data-share="${l.id}">Share this lesson</button>` : ''}<button class="b" type="button" data-feedback>Got stuck? Tell me</button></nav></div>`;
  };
  const party = () => { if (l.w.lessons.every(isDone)) return setTimeout(() => badge(`${l.w.name} complete!`, nx ? `Next camp: ${nx.w.name}` : 'That was the last one.'), 900); Sound.win(); confetti(innerWidth / 2, innerHeight / 3, 160); };
  rope();
}

function review() {
  document.title = 'Review · Upcast';
  const pool = TASKS.filter(t => t.s.t !== 'make' && t.s.t !== 'hack' && Store.s.done[t.key]), set = [...shuffle(pool.filter(t => Store.s.miss[t.key])), ...shuffle(pool.filter(t => !Store.s.miss[t.key]))].slice(0, 6);
  app.innerHTML = `<div class="lesson" style="--c:#0b6e69"><header class="lh"><div class="cin2"><h1 tabindex="-1">Campfire review</h1><p>${set.length ? 'Six things you have already met, the ones that tripped you up first.' : 'Nothing to review yet.'}</p></div></header><div class="lb solo"><main></main></div></div>`;
  const main = q(app, 'main'); if (!set.length) { main.innerHTML = `<section class="end"><div>${Amp(84)}</div><div><h2>The fire isn't lit yet</h2><p>Answer a few questions on the trail and they'll come back here to be practised.</p><nav><a class="b pri" href="#/${nextLesson().id}">Go to ${escHtml(nextLesson().title)}</a></nav></div></section>`; return; }
  let left = set.length;
  set.forEach(t => { const w = document.createElement('div'); w.innerHTML = `<a class="from" href="#/${t.l.id}">${escHtml(t.l.title)}</a><section></section>`; main.append(w); let hit = 0; mountTask(q(w, 'section'), t, () => { if (!hit++ && !--left) { confetti(); Sound.win(); q(main, '.end h2').textContent = 'All warm. Another round?'; } }, true); });
  main.insertAdjacentHTML('beforeend', `<section class="end"><div>${Amp(84)}</div><div><h2>A little each day beats a lot once</h2><nav><button type="button" class="b pri" id="again">New set</button></nav></div></section>`); q(main, '#again').onclick = () => { review(); scrollTo(0, 0); };
}

const b64 = { enc: s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), dec: s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0))) };
function lab(shared) {
  document.title = 'Lab · Upcast';
  const blank = '#include <iostream>\n\nint main() {\n    std::cout << "What if...?\\n";\n}'; let code = blank; try { if (shared) code = b64.dec(shared); } catch (e) { /* broken link: start blank */ }
  const ex = LESSONS.flatMap(l => l.steps.filter(s => s.t === 'run').map(s => ({ n: l.title, s })));
  app.innerHTML = `<div class="lesson" style="--c:#1c2a4a"><header class="lh"><div class="cin2"><h1 tabindex="-1">The lab</h1><p>An empty file, GCC 14 and C++23. No tests, no marks.</p></div></header><div class="lb solo"><main><div class="ctl"><label class="inl">Start from <select id="ex"><option value="">Blank program</option>${ex.map((e, i) => `<option value="${i}">${escHtml(e.n)}</option>`).join('')}</select></label><button type="button" class="b" id="share">Copy link to this code</button></div><section class="runbox"></section></main></div></div>`;
  const box = q(app, '.runbox'); let ed = runner(box, code, { stdin: '', key: shared ? null : 'lab', lab: 1 });
  q(app, '#ex').onchange = e => { const x = ex[e.target.value]; ed.set(x ? x.s.code : blank); q(box, '.stdin textarea').value = (x && x.s.in) || ''; q(box, '#san').checked = !!(x && x.s.san); q(box, '.res').innerHTML = ''; };
  q(app, '#share').onclick = async e => { const url = location.href.split('#')[0] + '#/lab/' + b64.enc(ed.get()); try { await navigator.clipboard.writeText(url); e.target.textContent = 'Link copied'; } catch (x) { prompt('Copy this link', url); } setTimeout(() => e.target.textContent = 'Copy link to this code', 1800); };
}

// ── arena ──────────────────────────────────────────────────────
const clock = ms => { const t = Math.max(0, Math.ceil(ms / 1000)); return `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`; };
let tickT;
function arena(sub) {
  clearInterval(tickT); const head = (h, p) => `<div class="lesson" style="--c:#7d5200"><header class="lh"><div class="cin2">${sub ? '<a href="#/arena">The arena</a>' : ''}<h1 tabindex="-1">${h}</h1><p>${p}</p></div></header><div class="lb solo"><main></main></div></div>`;
  const one = PROBLEMS.find(p => p.key === sub);
  if (one) { document.title = one.s.title + ' · Arena'; const t0 = Date.now(); app.innerHTML = head(escHtml(one.s.title), one.l ? `From the lesson ${escHtml(one.l.title)}` : 'An arena problem'); const main = q(app, 'main'); main.innerHTML = '<section class="board"><b class="clk">0:00</b><div class="tl"><strong>Practice: no deadline</strong><small>This clock only shows how long you have spent. For a countdown, start a round in the arena.</small></div></section><section></section>';
    tickT = setInterval(() => { if (!main.isConnected) return clearInterval(tickT); q(main, '.clk').textContent = clock(Date.now() - t0); }, 1000); return mountTask(main.lastElementChild, one, () => { clearInterval(tickT); q(main, '.tl strong').textContent = `Solved in ${clock(Date.now() - t0)}`; }); }
  document.title = 'Arena · Upcast';
  if (sub === 'round' && Store.s.round) return playRound(head);
  const got = PROBLEMS.filter(p => Store.s.done[p.key]).length, tags = [...new Set(PROBLEMS.flatMap(p => p.s.cp.tags))].sort();
  app.innerHTML = head('The arena', `${PROBLEMS.length} contest problems with real limits and verdicts. You have solved ${got}.`);
  const R0 = Store.s.round; q(app, 'main').innerHTML = `<section class="end"><div>${Amp(84)}</div><div><h2>${R0 ? 'Your round is still running' : 'Race the clock'}</h2><p>${R0 ? 'The clock at the top of the page keeps counting, even when you visit other pages.' : 'Get four problems, from easy to hard, and solve as many as you can before the time runs out.'}</p>${R0 ? '' : `<div class="mins" role="group" aria-label="Round length">${[[30, 'Quick'], [60, 'Standard'], [90, 'Relaxed']].map(([m, n]) => `<button type="button" data-m="${m}" aria-pressed="${m === 60}"><b>${m} min</b><small>${n}</small></button>`).join('')}</div>`}<nav>${R0 ? '<a class="b pri" href="#/arena/round">Back to my round</a>' : '<button type="button" class="b pri" id="rnd">Start a 60-minute round</button>'}</nav></div></section>
  <section class="rules"><h2>How time works here</h2><dl><div><dt>Round time</dt><dd>The countdown for the whole round. It starts when you press Start and shows at the top of every page. At 0:00 the round ends.</dd></div><div><dt>Points</dt><dd>Each problem is worth its rating at the start and loses value every minute, down to 40% at the end. Solve early to score more.</dd></div><div><dt>${LIMIT / 1000} seconds per test</dt><dd>A different limit: how long your <strong>program</strong> may run. If it's slower, the verdict is "Time limit exceeded".</dd></div><div><dt>Practice</dt><dd>Open any problem below to solve it with no deadline.</dd></div></dl></section><section><div class="ctl"><label class="inl">Topic <select id="tg"><option value="">All topics</option>${tags.map(t => `<option>${t}</option>`).join('')}</select></label><label class="chk"><input type="checkbox" id="un"> Unsolved only</label></div><ol class="plist"></ol></section>`;
  const list = () => { const t = q(app, '#tg').value, u = q(app, '#un').checked, L = PROBLEMS.filter(p => (!t || p.s.cp.tags.includes(t)) && !(u && Store.s.done[p.key])); q(app, '.plist').innerHTML = L.map(p => `<li><a href="#/arena/${p.key}"><b class="rt" style="--r:${(p.s.cp.rating - 800) / 10}%">${p.s.cp.rating}</b><span><strong>${escHtml(p.s.title)}</strong><small>${p.s.cp.tags.join(', ')}</small></span><em>${Store.s.done[p.key] ? 'Solved' : ''}</em></a></li>`).join('') || '<li>Nothing left here. Well done!</li>'; };
  q(app, '#tg').onchange = q(app, '#un').onchange = list; list();
  let mins = 60; qa(app, '.mins button').forEach(x => x.onclick = () => { mins = +x.dataset.m; qa(app, '.mins button').forEach(y => y.setAttribute('aria-pressed', y === x)); q(app, '#rnd').textContent = `Start a ${mins}-minute round`; });
  const st = q(app, '#rnd'); if (st) st.onclick = () => { const used = new Set(), keys = [[800, 1000], [1100, 1200], [1300, 1400], [1500, 1800]].map(([a, b]) => { const c1 = shuffle(PROBLEMS.filter(p => p.s.cp.rating >= a && p.s.cp.rating <= b && !used.has(p.key))), p = c1.find(x => !Store.s.done[x.key]) || c1[0]; used.add(p.key); delete Store.s.code['round.' + p.key]; return p.key; }); Store.s.round = { keys, start: Date.now(), mins, won: {} }; Store.save(); location.hash = '#/arena/round'; };
}
function playRound(head) {
  const R = Store.s.round, P = R.keys.map(k => PROBLEMS.find(p => p.key === k)).filter(Boolean), total = (R.mins || 60) * 6e4, left = () => R.start + total - Date.now(), worth = (p, at) => Math.max(p.s.cp.rating * .3, p.s.cp.rating * (1 - .6 * (at - R.start) / total)) | 0;
  app.innerHTML = head('Round in progress', `Four problems, ${R.mins || 60} minutes. Solve them in any order. Your code is saved as you type.`);
  const main = q(app, 'main'); main.innerHTML = `<section class="board"><div class="tl"><small class="lab1">time left</small><b class="clk" role="timer"></b></div><div class="cells2"></div><button type="button" class="b" id="stop">Finish round</button><i class="bar"><u></u></i></section>`; let over = false; const time = () => { const c1 = q(main, '.clk'); c1.textContent = clock(left()); c1.classList.toggle('low', left() < 3e5); q(main, '.bar u').style.width = Math.max(0, left() / total * 100) + '%'; };
  const score = () => P.reduce((a, p) => a + (R.won[p.key] || 0), 0), paint = () => { if (over) { q(main, '.clk').textContent = 'Finished'; q(main, '.lab1').textContent = 'round'; } else time(); q(main, '.cells2').innerHTML = P.map((p, i) => `<a href="#/arena/round" data-g="${i}" class="${R.won[p.key] ? 'ok' : ''}">${'ABCD'[i]}<small>${R.won[p.key] || worth(p, Math.min(Date.now(), R.start + total))}</small></a>`).join('') + `<span><small>score</small>${score()}</span>`; };
  P.forEach((p, i) => { const d = document.createElement('section'); main.append(d); mountTask(d, p, () => { if (over || R.won[p.key]) return; R.won[p.key] = worth(p, Date.now()); Store.save(); paint(); if (P.every(x => R.won[x.key])) end(); }, false, 'round.' + p.key); d.id = 'pr' + i; q(d, 'h3').prepend('ABCD'[i] + '. '); if (R.won[p.key]) d.classList.add('done'); });
  const end = () => { if (over) return; const up = left() <= 0; over = true; clearInterval(tickT); Store.s.round = null; Store.save(); paint(); miniClock(); const n = Object.keys(R.won).length; q(app, 'h1').textContent = n === 4 ? 'Clean sweep!' : up ? "Time's up!" : 'Round over'; q(app, '.lh p').textContent = `${n} of 4 solved for ${score()} points. ${n === 4 ? 'Superb.' : 'The problems stay here, so finish the ones you missed. That is where the learning is.'}`; q(main, '#stop').outerHTML = '<a class="b" href="#/arena">Back to the arena</a>'; if (n) { confetti(innerWidth / 2, innerHeight / 3, 60 * n); Sound.win(); } scrollTo({ top: 0 }); };
  q(main, '#stop').onclick = end; q(main, '.cells2').onclick = e => { const a = e.target.closest('[data-g]'); if (a) { e.preventDefault(); q(main, '#pr' + a.dataset.g).scrollIntoView(); } };
  paint(); if (left() <= 0) return end(); tickT = setInterval(() => { if (!main.isConnected) return clearInterval(tickT); if (left() <= 0) return end(); time(); }, 500);
}

// a small countdown in the header, so a running round is visible from every page
function miniClock() { const a = q(document, '#rclock'), R = Store.s.round; a.hidden = !R; if (R) { const ms = R.start + (R.mins || 60) * 6e4 - Date.now(); a.textContent = ms > 0 ? clock(ms) : "Time's up"; a.classList.toggle('low', ms < 3e5); a.setAttribute('aria-label', 'Arena round, ' + a.textContent + ' left'); } }
setInterval(miniClock, 1000);

let shown = null;
function navigate() {
  const h = decodeURIComponent(location.hash), camp = h.startsWith('#camp-') || h === '#creator';
  if (camp && shown === 'home') return document.getElementById(h.slice(1))?.scrollIntoView();
  const [, a, b] = h.split('/'), l = LESSONS.find(x => x.id === a);
  app.onclick = null; shown = l ? a : ['review', 'lab', 'arena'].includes(a) ? a : 'home';
  l ? lessonPage(l) : a === 'review' ? review() : a === 'lab' ? lab(b) : a === 'arena' ? arena(b) : home();
  qa(document, '.top nav a').forEach(x => x.toggleAttribute('aria-current', x.getAttribute('href') === '#/' + (shown === 'home' ? '' : shown)));
  countVisit(l ? 'lesson/' + a : shown === 'arena' && b ? 'arena/' + (b === 'round' ? b : 'problem') : shown); miniClock(); paintAlt(); const jump = () => document.getElementById(h.slice(1))?.scrollIntoView({ behavior: 'instant' });
  if (camp) { jump(); if (document.readyState !== 'complete') addEventListener('load', () => setTimeout(jump, 60), { once: true }); } else scrollTo({ top: 0, behavior: 'instant' }),  q(app, 'h1[tabindex]')?.focus({ preventScroll: true });
}
addEventListener('hashchange', navigate);
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('button,a,summary,select,[role=button]'); if (!b || b.disabled) return; Sound.press();
  if (b.matches('.b,.opt,.bin,.chip,.mins button') && !reduced()) { const r = b.getBoundingClientRect(), d = document.createElement('span'); d.className = 'rip'; d.style.left = e.clientX - r.left + 'px'; d.style.top = e.clientY - r.top + 'px'; b.append(d); setTimeout(() => d.remove(), 500); }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && e.target.matches && e.target.matches('button,a')) Sound.press(); });
let wide = innerWidth >= 900; addEventListener('resize', () => { if (wide !== innerWidth >= 900) { wide = !wide; const m = q(app, '.mount'); if (m) m.outerHTML = mountain(); } });
const mute = q(document, '#mute'), paintMute = () => { mute.setAttribute('aria-pressed', !Store.s.mute); mute.setAttribute('aria-label', Store.s.mute ? 'Turn sound on' : 'Turn sound off'); };
mute.onclick = () => { Store.s.mute = !Store.s.mute; Store.save(); paintMute(); Sound.good(); }; paintMute();
const wipe = q(document, '#wipe'); wipe.onclick = () => { if (!wipe.dataset.sure) { wipe.dataset.sure = 1; wipe.textContent = 'Really erase everything? Click again'; setTimeout(() => { delete wipe.dataset.sure; wipe.textContent = 'Erase my progress'; }, 4000); } else { Object.assign(Store.s, { done: {}, miss: {}, seen: {}, code: {}, last: '', round: null }); Store.save(); location.hash = '#/'; navigate(); } };
// share: the phone's own share sheet where there is one, otherwise the link is copied
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-share]'); if (!b) return; const l = LESSONS.find(x => x.id === b.dataset.share), was = b.dataset.was || (b.dataset.was = b.textContent), say = t => { b.textContent = t; setTimeout(() => { b.textContent = was; }, 2200); };
  const link = { title: l ? l.title + ' · Upcast' : 'Upcast', text: l ? `I just finished "${l.title}" on Upcast, a free C++ course you can play with:` : 'Upcast is a free C++ course you can play with, right in the browser:', url: 'https://upcast-cpp.vercel.app/' + (l ? `learn/${l.id}.html` : '') };
  if (navigator.share && matchMedia('(pointer:coarse)').matches) return navigator.share(link).catch(() => {});
  try { await navigator.clipboard.writeText(`${link.text} ${link.url}`); say('Link copied!'); } catch { say(link.url); }
});

// feedback: nothing is sent from here; the learner posts it from their own account
const fbk = q(document, '#fbk'), fbx = q(fbk, '#fbx'), fbNote = q(fbk, '.fbn'), fbHelp = fbNote.textContent;
let fbPage = '';
const fbLink = () => { const t = fbx.value.trim(); q(fbk, '#fbg').href = 'https://github.com/SaiSiddharth007/upcast/issues/new?' + new URLSearchParams({ title: 'Feedback: ' + fbPage, body: `${t}\n\nPage: ${fbPage}` }); };
document.addEventListener('click', e => { if (!e.target.closest('[data-feedback]')) return; fbPage = shown === 'home' ? 'Trail' : document.title.replace(/ · (Upcast|Arena)$/, ''); q(fbk, '.fbw').textContent = 'About: ' + fbPage; fbNote.textContent = fbHelp; fbLink(); fbk.showModal(); fbx.focus(); });
fbx.oninput = fbLink;
q(fbk, '.fba').addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; if (!fbx.value.trim()) { e.preventDefault(); fbNote.textContent = 'Write a line first, then choose where to send it.'; return fbx.focus(); }
  if (a.id === 'fbl') navigator.clipboard.writeText(`Upcast feedback (${fbPage}): ${fbx.value.trim()}`).then(() => { fbNote.textContent = 'Copied. Paste it into a LinkedIn message.'; }, () => { fbNote.textContent = "Couldn't copy it. Select your text above and copy it yourself."; }); });

q(document, '#logo').innerHTML = Amp(34) + '<span>Upcast</span>';
navigate();
