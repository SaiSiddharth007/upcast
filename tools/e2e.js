// Browser walkthrough: completes every lesson and arena problem with a stand-in compiler, looking for errors and overflow.
// In the page console on a local server:  eval(await (await fetch('tools/e2e.js')).text())   → result in window.E2E. Erases saved progress!
window.E2E = null;
(async () => {
  const errs = [], wideP = [], unsolved = [], vague = [], wait = ms => new Promise(r => setTimeout(r, ms));
  addEventListener('error', e => errs.push(location.hash + ' ' + e.message)); addEventListener('unhandledrejection', e => errs.push(location.hash + ' ' + (e.reason && e.reason.stack || e.reason)));
  localStorage.removeItem('upcast'); Object.assign(Store.s, { done: {}, miss: {}, seen: {}, code: {}, last: '', round: null, mute: true });
  document.body.style.overflowX = 'visible'; window.confetti = () => {};
  const all = [...TASKS, ...ARENA.map(s => ({ s, key: s.key }))];
  Runner.run = async (code, o) => {
    const base = { compiled: true, diags: [], raw: '', stderr: '', exit: 0, ms: 1 };
    for (const { s } of all) {
      if (s.t === 'hack' && (code === s.code || code === s.good)) return { ...base, stdout: code === s.code && o.stdin === s.ans ? 'bad' : 'same' };
      if (s.t === 'make' && code === program(s, s.sol)) return { ...base, stdout: s.pre ? '\n@@SS ok' : val(s.tests[s.tests.findIndex(x => val(x[0]) === (o.stdin || ''))][1]) };
    }
    return { ...base, stdout: 'x' };
  };
  const over = l => { const w = document.documentElement.scrollWidth; if (w > innerWidth) wideP.push(l + ':' + w); };
  const steer = map => {   // shortest command list, so no puzzle needs more slots than it has
    const z = readMap(map), gems = z.g.flat().filter(x => x === '*').length, seen = new Set(), queue = [[z.r, z.c, z.d, '', '']];
    while (queue.length) { const [r, k, d, got, p] = queue.shift(), id = [r, k, d, got].join('|'); if (seen.has(id)) continue; seen.add(id); if (z.g[r][k] === 'F' && got.split(';').filter(Boolean).length === gems) return p; if (z.g[r][k] === '*' && !got.includes(r + ',' + k)) queue.push([r, k, d, got + r + ',' + k + ';', p + 'G']); queue.push([r, k, (d + 1) % 4, got, p + 'R'], [r, k, (d + 3) % 4, got, p + 'L']); const a = r + DR[d], b = k + DC[d]; if (z.g[a] && z.g[a][b] && z.g[a][b] !== '#') queue.push([a, b, d, got, p + 'S']); }
  };
  const solve = async (d, s, name) => {
    const $ = x => d.querySelector(x), $$ = x => [...d.querySelectorAll(x)];
    if (s.t === 'quiz') $('[data-i="0"]').click();
    if (s.t === 'guess') { $('input').value = s.ans; $('form').requestSubmit(); }
    if (s.t === 'bug') $(`[data-n="${s.line}"]`).click();
    if (s.t === 'fill') for (const a of s.answers) $$('.chip').find(c => !c.disabled && c.textContent === a).click();
    if (s.t === 'order') for (const a of s.lines) $$('.chip').find(c => c.textContent === a.trim()).click();
    if (s.t === 'sorter') for (let g = 0; !d.classList.contains('done') && g < 50; g++) { const t = $('.card code').textContent; $(`[data-b="${s.items.find(x => x[0] === t)[1]}"]`).click(); }
    if (s.t === 'track') { $$('input').forEach(x => x.value = x.dataset.w); $('.chk1').click(); }
    if (s.t === 'route') { const p = steer(s.map); if (!p || p.length > s.max) unsolved.push('route needs more slots'); for (const ch of p) $(`[data-k=${ch}]`).click(); $('.go').click(); await wait(p.length * 240 + 300); }
    if (s.t === 'hack') { $('textarea').value = s.ans; $('.run').click(); await wait(10); }
    if (s.t === 'make') { if (!$('.dw')) vague.push(name); const ta = $('.ed textarea'); ta.value = s.sol; ta.dispatchEvent(new Event('input')); $('.run').click(); await wait(s.pre ? 1100 : 15); }
    if (!d.classList.contains('done')) unsolved.push(name + ' ' + s.t);
  };
  for (const l of LESSONS) {
    location.hash = '#/' + l.id; await wait(25); over(l.id); if (!document.querySelector('.intro')) vague.push(l.id);
    const secs = [...document.querySelectorAll('main > section:not(.intro)')];
    for (let i = 0; i < l.steps.length; i++) {
      const s = l.steps[i], d = secs[i];
      if (s.t === 'more') { d.querySelector('summary').click(); d.querySelector('details').open = true; }
      if (s.t === 'run') { d.querySelector('.run').click(); await wait(3); }
      if (s.t === 'viz') for (let k = 0; k < 3; k++) for (let j = 0, n = Math.min(60, d.querySelectorAll('[data-a]').length); j < n; j++) { const b = d.querySelectorAll('[data-a]')[j]; if (b && !b.disabled) b.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
      if (s.t === 'viz') d.querySelectorAll('input[type=range]').forEach(x => { x.value = x.max; x.dispatchEvent(new Event('input', { bubbles: true })); });
      if (s.task) await solve(d, s, l.id + '#' + i); over(l.id + '#' + i);
    }
  }
  const extrasMissed = EXTRAS.filter(k => !Store.s.seen[k]);
  for (const p of PROBLEMS.filter(p => !p.l)) { location.hash = '#/arena/' + p.key; await wait(25); await solve(document.querySelector('.task'), p.s, p.key); over(p.key); }
  location.hash = '#/arena'; await wait(40); over('arena'); document.querySelector('.mins [data-m="30"]').click(); document.querySelector('#rnd').click(); await wait(60); over('round');
  const clockText = document.querySelector('.clk').textContent; location.hash = '#/hello'; await wait(1100); const mini = document.querySelector('#rclock').textContent; over('mini clock'); location.hash = '#/arena/round'; await wait(50);
  for (const [i, k] of [...Store.s.round.keys].entries()) await solve(document.querySelector('#pr' + i), PROBLEMS.find(p => p.key === k).s, 'round');
  await wait(50); const end = document.querySelector('.lh h1').textContent + ' / ' + document.querySelector('.lh p').textContent;
  location.hash = '#/'; await wait(50); over('home');
  window.E2E = { errs, wideP, unsolved, vague, extrasMissed, altitude: altitude(), clockText, mini, end }; localStorage.removeItem('upcast');
})().catch(e => { window.E2E = 'FAILED at ' + location.hash + ' ' + e.stack; });
