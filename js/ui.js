// Shared bits: text markup, C++ highlighting, Amp, sound, confetti and the code editor.
const escHtml = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const rich = t => escHtml(t).replace(/‹([^›]*)›/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const paras = t => t.split(/\n\n+/).map(p => `<p>${rich(p).replace(/\n/g, '<br>')}</p>`).join('');
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const KW = new Set('alignas alignof and auto break case catch class co_await co_return co_yield concept const consteval constexpr const_cast continue decltype default delete do dynamic_cast else enum explicit extern false final for friend goto if inline mutable namespace new noexcept not nullptr operator or override private protected public reinterpret_cast requires return sizeof static static_assert static_cast struct switch template this throw true try typedef typename union using virtual volatile while'.split(' '));
const TY = new Set('void bool char int long short float double unsigned signed size_t string vector map set unordered_map unordered_set array span optional expected variant unique_ptr shared_ptr weak_ptr thread jthread mutex future atomic generator function queue list pair ostream'.split(' '));
const hl = src => {
  const re = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(^[ \t]*#[^\n]*)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])+'?)|(\b\d[\w.']*)|([A-Za-z_]\w*)|([\s\S])/gm;
  let out = '', m;
  while ((m = re.exec(src))) {
    const x = escHtml(m[0]);
    out += m[1] ? `<span class="tk-c">${x}</span>` : m[2] ? `<span class="tk-p">${x}</span>` : m[3] ? `<span class="tk-s">${x}</span>` : m[4] ? `<span class="tk-n">${x}</span>`
      : m[5] ? KW.has(m[5]) ? `<span class="tk-k">${x}</span>` : TY.has(m[5]) ? `<span class="tk-t">${x}</span>` : src[re.lastIndex] === '(' ? `<span class="tk-f">${x}</span>` : x : x;
  }
  return out;
};

// Amp, the ampersand who climbs
const Amp = (size = 60, mood = '') => `<svg class="amp ${mood}" width="${size}" height="${size * 1.12}" viewBox="0 0 64 72" aria-hidden="true">
<path d="M22 60v8M40 60v8" stroke="#3a0f24" stroke-width="5" stroke-linecap="round"/><rect x="2" y="27" width="16" height="25" rx="6" fill="#0b8f86"/><path d="M4 34h12" stroke="#076a63" stroke-width="3"/>
<path d="M52 58 22 24C11 9 41 1 41 17c0 11-26 14-26 28 0 18 28 19 38-7" fill="none" stroke="#3a0f24" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M52 58 22 24C11 9 41 1 41 17c0 11-26 14-26 28 0 18 28 19 38-7" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="25" cy="16" r="6.5" fill="#fff" stroke="#3a0f24" stroke-width="2.5"/><circle cx="39" cy="16" r="6.5" fill="#fff" stroke="#3a0f24" stroke-width="2.5"/><g class="pup" fill="#3a0f24"><circle cx="26.5" cy="16" r="2.8"/><circle cx="40.5" cy="16" r="2.8"/></g></svg>`;

const Sound = (() => {
  let ac; const on = () => !Store.s.mute;
  const note = (f, t, d, v = .06, type = 'triangle') => { const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + d); };
  const play = notes => { if (!on()) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); notes.forEach(n => note(...n)); } catch (e) { /* sound is optional */ } };
  let last = 0; const soft = f => { const t = performance.now(); if (t - last < 70) return; last = t; f(); };   // a press and its action make one sound, not two
  return {
    press: () => soft(() => play([[330, 0, .07, .11], [495, .03, .06, .07]])),
    tick: () => soft(() => play([[620, 0, .06, .08]])),
    good: () => play([[523, 0, .16, .13], [659, .08, .16, .13], [784, .16, .3, .13]]),
    bad: () => play([[208, 0, .16, .1], [165, .11, .24, .1]]),
    win: () => play([[523, 0, .15, .13], [659, .1, .15, .13], [784, .2, .15, .13], [1047, .3, .5, .14]]),
    fanfare: () => play([[392, 0, .14, .12], [523, .12, .14, .12], [659, .24, .14, .12], [784, .36, .3, .13], [659, .62, .12, .11], [1047, .74, .7, .14], [784, .74, .7, .08], [523, .74, .7, .08]]),
  };
})();

function confetti(x = innerWidth / 2, y = innerHeight / 3, n = 90) {
  if (reduced()) return;
  const cv = document.createElement('canvas'); cv.className = 'conf'; cv.width = innerWidth; cv.height = innerHeight; document.body.append(cv);
  const g = cv.getContext('2d'), col = ['#ffc62e', '#e8385f', '#0b9f95', '#ffffff', '#ff7a3d'], P = Array.from({ length: n }, () => ({ x, y, a: Math.random() * 6.3, vx: (Math.random() - .5) * 17, vy: -Math.random() * 14 - 3, s: 5 + Math.random() * 8, c: col[Math.random() * 5 | 0] }));
  let f = 0; const step = () => { g.clearRect(0, 0, cv.width, cv.height); for (const p of P) { p.vy += .42; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.a += .16; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); } ++f < 130 ? requestAnimationFrame(step) : cv.remove(); }; step();
}

let edN = 0;
function Editor(host, code, { onRun, onChange, label = 'C++ code' } = {}) {
  const id = 'code' + ++edN;
  host.innerHTML = `<div class="ed"><div class="gut" aria-hidden="true"></div><div class="edin"><pre aria-hidden="true"></pre><textarea id="${id}" aria-label="${label}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea></div></div>`;
  const ta = host.querySelector('textarea'), pre = host.querySelector('pre'), gut = host.querySelector('.gut'); let marks = {}, esc = false;
  const draw = () => { pre.innerHTML = hl(ta.value) + '\n'; gut.innerHTML = ta.value.split('\n').map((_, i) => `<div class="${marks[i + 1] || ''}">${i + 1}</div>`).join(''); };
  const ins = t => { if (!document.execCommand('insertText', false, t)) { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } };
  ta.value = code; draw();
  ta.addEventListener('input', () => { marks = {}; draw(); onChange && onChange(ta.value); });
  ta.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); return onRun && onRun(); }
    if (e.key === 'Escape') { esc = true; return; }                       // Esc then Tab leaves the editor
    if (e.key === 'Tab' && !esc && !e.shiftKey) { e.preventDefault(); return ins('    '); }
    const s = ta.selectionStart, line = ta.value.slice(ta.value.lastIndexOf('\n', s - 1) + 1, s);
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); const pad = line.match(/^\s*/)[0], open = /\{\s*$/.test(line); ins('\n' + pad + (open ? '    ' : '')); if (open && ta.value[ta.selectionStart] === '}') { const at = ta.selectionStart; ins('\n' + pad); ta.setSelectionRange(at, at); } }
    if (e.key === '}' && /^\s{4,}$/.test(line) && s === ta.selectionEnd) { ta.setSelectionRange(s - 4, s); }
    esc = false;
  });
  return { get: () => ta.value, set: v => { ta.value = v; marks = {}; draw(); onChange && onChange(v); }, lines: () => ta.value.split('\n').length, mark: ds => { marks = {}; ds.forEach(d => { if (marks[d.line] !== 'error') marks[d.line] = d.kind; }); draw(); },
    go: n => { const at = ta.value.split('\n').slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0); ta.focus({ preventScroll: true }); ta.setSelectionRange(at, at + (ta.value.split('\n')[n - 1] || '').length); } };
}
