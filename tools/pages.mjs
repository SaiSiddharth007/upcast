// Writes a plain, searchable page for every lesson (learn/*.html), the lesson list (lessons.html), sitemap.xml and robots.txt.
// The course itself lives behind # addresses, which search engines treat as one page. Run after editing lessons:  node tools/pages.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs'; import vm from 'node:vm';
const root = new URL('..', import.meta.url).pathname, SITE = 'https://upcast-cpp.vercel.app/';
const COURSE = vm.runInThisContext(['dsl', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'c1', 'c2', 'w7', 'w8', 'science', 'extra', 'clarity'].map(f => readFileSync(`${root}js/content/${f}.js`, 'utf8')).join('\n') + '\n;COURSE');
const { hl, escHtml: esc, rich, paras, Amp } = vm.runInNewContext(readFileSync(root + 'js/ui.js', 'utf8') + ';({hl,escHtml,rich,paras,Amp})', { matchMedia: () => ({}), document: {}, window: {} });

// what people type when they look for each lesson
const FIND = {
  zero: 'What is a program? C++ for absolute beginners', hello: 'C++ Hello World explained line by line', variables: 'C++ variables and data types for beginners', math: 'C++ arithmetic, integer division and modulo', input: 'C++ input with std::cin', 'base-boss': 'C++ coin change program for beginners',
  if: 'C++ if, else and else if', while: 'C++ while loop explained', for: 'C++ for loop and nested loops', functions: 'C++ functions, parameters and return values', recursion: 'Recursion in C++ explained', 'forest-boss': 'FizzBuzz, palindromes and mazes in C++',
  vector: 'C++ vector explained', strings: 'C++ strings: search, slice and change text', maps: 'C++ map and unordered_map', structs: 'C++ structs for beginners', 'collections-boss': 'Word counter and Game of Life in C++',
  pointers: 'C++ pointers explained visually', references: 'C++ references and const references', heap: 'Stack vs heap memory in C++', arrays: 'C++ arrays and pointer arithmetic', ub: 'Undefined behaviour in C++ with examples', 'memory-boss': 'Linked list in C++: build it and reverse it',
  classes: 'C++ classes and encapsulation', raii: 'RAII and destructors in C++', operators: 'Operator overloading in C++', virtual: 'Virtual functions and polymorphism in C++', smart: 'C++ smart pointers: unique_ptr and shared_ptr', move: 'C++ move semantics explained', 'objects-boss': 'Matrix class in C++',
  templates: 'C++ templates explained', lambdas: 'C++ lambda expressions', algorithms: 'C++ STL algorithms: sort, find and count', bigo: 'Big O notation explained with C++', ranges: 'C++20 ranges and views', 'generic-boss': 'LRU cache in C++',
  toolkit: 'Competitive programming in C++: getting started', prefix: 'Prefix sums in C++', window: 'Two pointers and sliding window in C++', bsearch: 'Binary search in C++', stacks: 'Monotonic stack and bracket matching in C++', greedy: 'Greedy algorithms in C++', 'contest-boss': 'C++ contest practice problems',
  bfs: 'BFS in C++: shortest path in a maze', dfs: 'DFS and topological sort in C++', dsu: 'Union-find (DSU) in C++', dijkstra: "Dijkstra's algorithm in C++", dp1: 'Dynamic programming in C++ for beginners', dp2: 'Knapsack, LIS and edit distance in C++', bits: 'Bit manipulation, primes and fast powers in C++', fenwick: 'Fenwick tree in C++', 'graphs-boss': 'N-Queens and travelling salesman in C++',
  errors: 'C++ exceptions, optional and expected', variant: 'std::variant and std::visit in C++', concepts: 'C++20 concepts explained', constexpr: 'constexpr and compile-time C++', variadics: 'Variadic templates and fold expressions in C++', 'modern-boss': 'Build a calculator in C++',
  threads: 'C++ threads, mutex and data races', sync: 'C++ thread synchronisation: atomic, async and waiting', cache: 'Cache-friendly C++ and memory access', coroutines: 'C++20 coroutines and generators', craft: 'CMake, testing and good C++ practice', final: 'Thread pool in C++ from scratch',
  slopes: 'Numerical derivatives and floating-point error in C++', matrices: 'Gaussian elimination and matrices in C++', bridge: 'Beam bending moment and truss analysis in C++', futures: 'Euler and Runge-Kutta (RK4) in C++', chaos: 'Lorenz attractor in C++', heat: 'Heat equation simulation in C++', waves: 'Wave equation simulation in C++', fluids: 'Fluid simulation and Jacobi iteration in C++', wing: 'Lift, drag and glider simulation in C++', learning: 'Gradient descent from scratch in C++', quantum: 'Quantum simulation in C++: tunnelling and qubits', galaxies: 'N-body simulation in C++',
};
const plain = t => t.replace(/[‹›*]/g, '').replace(/\s+/g, ' ').trim(), clip = (t, n) => t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '').replace(/[,;:.]$/, '') + '…';
const ld = o => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`;
const who = { '@type': 'Person', name: 'M.V. Sai Siddharth', url: 'https://www.linkedin.com/in/m-v-sai-siddharth-2a3a23208/' };
const LOGO = readFileSync(root + 'index.html', 'utf8').match(/<link rel="icon"[^>]*>/)[0];
const page = ({ up, path, title, desc, color, crumb, h1, lead, body, data, visit }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="article"><meta property="og:site_name" content="Upcast"><meta property="og:url" content="${SITE}${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${SITE}img/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#3a0f24">
${LOGO}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Figtree:wght@400;600;800&family=JetBrains+Mono:wght@400;700&display=swap">
<link rel="stylesheet" href="${up}css/style.css">
${data}
</head>
<body>
<header class="top"><a id="logo" href="${up}#/" aria-label="Upcast home">${Amp(34)}<span>Upcast</span></a><nav><a href="${up}#/">Trail</a><a href="${up}lessons.html">Lessons</a><a href="${up}#/arena">Arena</a><a href="${up}#/lab">Lab</a></nav></header>
<div class="lesson read1" style="--c:${color}"><header class="lh"><div class="cin2">${crumb}<h1>${esc(h1)}</h1><p>${lead}</p></div></header>
<div class="lb solo"><main>
${body}
</main></div></div>
<footer><p>Made by <a href="${up}#creator">M.V. Sai Siddharth</a>. <b>Upcast</b> is a free, interactive C++ course with no sign-up. <a href="${up}lessons.html">See every lesson</a> or <a href="https://www.linkedin.com/company/upcast-cpp/" rel="noopener">follow Upcast CPP on LinkedIn</a>.</p></footer>
<script src="${up}js/visits.js"></script><script>countVisit('${visit}')</script>
</body>
</html>
`;
const KIND = { quiz: 'quick questions', guess: 'predict-the-output puzzles', fill: 'gap puzzles', order: 'ordering puzzles', bug: 'bug hunts', sorter: 'sorting puzzles', track: 'trace-by-hand puzzles', hack: 'break-the-code puzzles', route: 'maze puzzles' };
const show = s => s.t === 'say' ? `<section class="say0">${paras(s.text)}</section>`
  : s.t === 'more' ? `<section class="say0"><h2>${esc(s.title)}</h2>${paras(s.text)}</section>`
  : s.t === 'run' ? `<section><pre class="scr">${hl(s.code)}</pre>${s.note ? `<p class="note">${rich(s.note)}</p>` : ''}</section>`
  : s.t === 'viz' && s.name === 'anatomy' ? `<section class="say0"><h2>${esc(s.title)}</h2><pre class="scr">${hl(s.code)}</pre><ul>${s.parts.map(([a, b]) => `<li><code>${esc(a)}</code> ${rich(b)}</li>`).join('')}</ul></section>`
  : s.t === 'viz' && s.name === 'trace' ? `<section class="say0"><h2>Step by step: ${esc(s.title)}</h2><pre class="scr">${hl(s.code)}</pre><ol>${s.steps.filter(x => x.n).map(x => `<li>${rich(x.n)}</li>`).join('')}</ol></section>` : '';

const L = COURSE.flatMap(w => w.lessons.map(l => ({ ...l, w }))), name = l => FIND[l.id] || l.title, file = l => `learn/${l.id}.html`;
for (const l of L) if (!FIND[l.id]) console.log('NO SEARCH TITLE', l.id);
mkdirSync(root + 'learn', { recursive: true }); for (const f of readdirSync(root + 'learn')) if (f.endsWith('.html') && !L.some(l => l.id + '.html' === f)) rmSync(root + 'learn/' + f);
L.forEach((l, i) => {
  const go = `<a class="b pri" href="../#/${l.id}">Open the interactive lesson</a>`, made = l.steps.filter(s => s.t === 'make'), n = {}; l.steps.forEach(s => { if (KIND[s.t]) n[s.t] = (n[s.t] || 0) + 1; });
  const desc = clip(plain(`${l.sub}. ${l.why} Free and interactive, no sign-up.`).replace(/([.?!])\./g, '$1'), 158), pv = L[i - 1], nx = L[i + 1], path = file(l);
  const kinds = Object.keys(n).map(k => n[k] === 1 ? KIND[k].replace(/^(quick question|.*(puzzle|hunt))s$/, '$1') : KIND[k]).map((k, j) => `${Object.values(n)[j]} ${k}`);
  writeFileSync(root + path, page({ up: '../', path, title: clip(name(l), 52) + ' | Upcast', desc, color: l.w.color, crumb: `<a href="../lessons.html#${l.w.id}">${esc(l.w.name)}</a>`, h1: name(l), lead: esc(l.sub), visit: 'learn/' + l.id,
    data: ld({ '@type': 'LearningResource', name: name(l), description: desc, url: SITE + path, inLanguage: 'en', isAccessibleForFree: true, learningResourceType: 'Interactive lesson', teaches: l.learn, author: who, isPartOf: { '@type': 'Course', name: 'Upcast: interactive C++ course', url: SITE } }) + ld({ '@type': 'BreadcrumbList', itemListElement: [['Upcast', SITE], ['Lessons', SITE + 'lessons.html'], [name(l), SITE + path]].map(([a, b], j) => ({ '@type': 'ListItem', position: j + 1, name: a, item: b })) }),
    body: `<section class="intro"><div><h2>Why this matters</h2><p>${esc(l.why)}</p></div><div><h2>You will be able to</h2><ul>${l.learn.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><p>This is the reading version. In the interactive one you run the code, play with the pictures and solve puzzles. ${go}</p></section>
${l.steps.map(show).filter(Boolean).join('\n')}
${made.length || kinds.length ? `<section class="say0"><h2>Practise it</h2>${kinds.length ? `<p>The interactive lesson also has ${kinds.join(', ').replace(/, ([^,]*)$/, ' and $1')}.</p>` : ''}${made.map(s => `<h3>${s.cp ? 'Contest problem' : 'Coding challenge'}: ${esc(s.title)}</h3>${paras(s.brief)}`).join('')}</section>` : ''}
<section class="end"><div>${Amp(84)}</div><div><h2>Now try it yourself</h2><p>It runs in your browser. Free, with no sign-up.</p><nav>${pv ? `<a class="b" href="${pv.id}.html">Back: ${esc(name(pv))}</a>` : ''}${go}${nx ? `<a class="b" href="${nx.id}.html">Next: ${esc(name(nx))}</a>` : ''}</nav></div></section>` }));
});
const all = 'Learn C++ step by step: all ' + L.length + ' free lessons', ad = `A free C++ course for beginners and beyond: ${L.length} interactive lessons on pointers, classes, STL, algorithms, graphs, threads and simulation. No sign-up.`;
writeFileSync(root + 'lessons.html', page({ up: '', path: 'lessons.html', title: all + ' | Upcast', desc: ad, color: '#c81d4e', crumb: '', h1: all, lead: 'From your very first program to simulating galaxies. Start anywhere.', visit: 'lessons',
  data: ld({ '@type': 'ItemList', name: all, itemListElement: L.map((l, i) => ({ '@type': 'ListItem', position: i + 1, name: name(l), url: SITE + file(l) })) }),
  body: COURSE.map(w => `<section class="say0" id="${w.id}"><h2>${esc(w.name)}</h2><p>${esc(w.blurb)}</p><ul>${w.lessons.map(l => `<li><a href="${file(l)}">${esc(name(l))}</a>. ${esc(l.sub)}.</li>`).join('')}</ul></section>`).join('\n') + `<section class="end"><div>${Amp(84, 'joy')}</div><div><h2>New to programming?</h2><p>Begin with the first lesson. You don't need to know anything.</p><nav><a class="b pri" href="./#/zero">Start climbing</a></nav></div></section>` }));
const urls = ['', 'lessons.html', ...L.map(file)];
writeFileSync(root + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(root + 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
console.log(`${L.length} lesson pages, ${urls.length} addresses in the sitemap.`);
