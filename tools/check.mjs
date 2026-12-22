// Verifies every program in the course against a real compiler.
//   node tools/check.mjs            local clang++ (skips steps that need GCC 14)
//   node tools/check.mjs --remote   GCC 14.2 on Compiler Explorer, the one learners use
//   add --failed to repeat only what failed last time
//   add --camp memory,objects to check only those camps
//   add --shard 1/3 to run a third of the programs
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpdir, availableParallelism } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';

const root = new URL('..', import.meta.url).pathname;
const src = ['dsl', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'c1', 'c2', 'w7', 'w8', 'science', 'extra', 'clarity'].map(f => readFileSync(`${root}js/content/${f}.js`, 'utf8')).join('\n');
const COURSE = vm.runInThisContext(src + '\n;COURSE');
const { ARENA, preLines, program, passes, val, trailOf } = vm.runInThisContext('({ ARENA, preLines, program, passes, val, trailOf })');
const remote = process.argv.includes('--remote');
const dir = mkdtempSync(join(tmpdir(), 'upcast-'));
let N = 0; const built = new Map();
const sh = (cmd, args, input = '', ms = 60000) => new Promise(ok => {
  const p = spawn(cmd, args, { timeout: ms }); let stdout = '', stderr = '';
  p.stdout.on('data', d => stdout += d); p.stderr.on('data', d => stderr += d); p.stdin.on('error', () => {});
  p.on('close', status => ok({ status, stdout, stderr })); p.stdin.end(input);
});

async function exec(code, stdin, san, skip = 0) {
  if (!remote) {
    const key = san + code;                        // build each distinct program once, then run it for every input
    if (!built.has(key)) built.set(key, (async () => {
      const f = join(dir, `p${N++}`); writeFileSync(f + '.cpp', code);
      const b = await sh('clang++', ['-std=c++23', '-O1', '-I' + root + 'tools/include', '-pthread', '-fexperimental-library', ...(san ? ['-fsanitize=address,undefined'] : []), f + '.cpp', '-o', f]);
      if (!b.status) await sh(f, [], '', 1);       // macOS scans a new binary on first launch; get that out of the way
      return { f, b };
    })());
    const { f, b } = await built.get(key);
    if (b.status) return { compiled: false, err: b.stderr.slice(0, 700) };
    const r = await sh(f, [], stdin, 15000);   // time limits are judged only with --remote
    return { compiled: true, out: r.stdout, stdout: r.stdout, exit: r.status ?? 1, ms: 0, err: r.stderr.slice(0, 400) };
  }
  const { Runner } = createRequire(import.meta.url)('../js/runner.js');
  const r = await Runner.run(code, { stdin, san, skip });
  if (r.offline) throw new Error('compiler unreachable: ' + r.why);
  return { compiled: r.compiled, out: r.stdout, stdout: r.stdout, ms: r.ms, timedOut: r.timedOut, exit: r.exit, err: (r.raw || r.stderr).slice(0, 700) };
}
const norm = s => s.replace(/[ \t]+$/gm, '').trim();
const only = process.argv.includes('--camp') ? process.argv[process.argv.indexOf('--camp') + 1].split(',') : null;
for (const l of COURSE.flatMap(w => w.lessons)) if (!l.why) console.log('NO INTRO', l.id);
for (const s of [...COURSE.flatMap(w => w.lessons.flatMap(l => l.steps)), ...ARENA]) if (s.t === 'make' && !s.pre && !s.paint && !s.note && !s.ex && s.h) console.log('NO EXAMPLE', s.key, s.title);
{ const keys = new Set(COURSE.flatMap(w => w.lessons.flatMap(l => l.steps.map(s => s.key)))), { CH, SAMPLE_WHY } = vm.runInThisContext('({ CH, SAMPLE_WHY })'), titles = [...COURSE.flatMap(w => w.lessons.flatMap(l => l.steps)), ...ARENA].filter(s => s.cp).map(s => s.title);
  for (const k in CH) if (!keys.has(k)) console.log('UNKNOWN CHALLENGE', k); for (const t in SAMPLE_WHY) if (!titles.includes(t)) console.log('UNKNOWN PROBLEM', t); for (const t of titles) if (!SAMPLE_WHY[t]) console.log('NO SAMPLE NOTE', t); }
const jobs = [];
const FAILED = join(tmpdir(), 'upcast-failed.json');
for (const w of [...COURSE, { id: 'arena', lessons: [{ id: 'arena', steps: ARENA }] }]) if (!only || only.includes(w.id)) for (const l of w.lessons) l.steps.forEach((s, i) => {
  const at = `${w.id}/${l.id}#${i} ${s.t}`;
  if (s.gcc && !remote) return;
  if (s.t === 'run') jobs.push(async () => { const r = await exec(s.code, s.in || '', s.san); return (!r.compiled || (!s.crash && r.exit) || (s.film && r.out.length > 31000)) && [at, r]; });
  if (s.t === 'guess') jobs.push(async () => { const r = await exec(s.code, '', 0); return norm(r.out || '') !== s.ans && [at, r, s.ans]; });
  if (s.t === 'fill') jobs.push(async () => { let k = 0; const r = await exec(s.code.replace(/▢/g, () => s.answers[k++]), '', 0); return (!r.compiled || k !== s.answers.length) && [at, r]; });
  if (s.t === 'bug' && s.line > s.code.split('\n').length) console.log('BAD LINE', at);
  if (s.t === 'viz' && s.name === 'anatomy') { let at0 = 0; for (const [part] of s.parts) { const f = s.code.indexOf(part, at0); if (f < 0) console.log('ANATOMY PART MISSING', at, part); at0 = f + part.length; } }
  if (s.t === 'hack') jobs.push(async () => {
    const [bx, gx, ba, ga] = [await exec(s.code, s.ex, 0), await exec(s.good, s.ex, 0), await exec(s.code, s.ans, 0), await exec(s.good, s.ans, 0)];
    return !(bx.compiled && gx.compiled && norm(bx.out) === norm(gx.out) && ga.out !== 'INVALID' && norm(ba.out) !== norm(ga.out)) && [at, bx, gx, ba, ga];
  });
  if (s.t === 'make') {
    s.tests.forEach(([inp, want], k) => jobs.push(async () => { const r = await exec(program(s, s.sol), val(inp), s.san, preLines(s)); if (s.cp && r.ms > 1000) console.log('slow', r.ms, at); return !passes(s, r, k) && [at + ' SOLUTION', { ...r, out: String(r.out).slice(-300), stdout: '' }, String(val(want)).slice(0, 200)]; }));
    jobs.push(async () => {   // the untouched starter must not already pass
      if ((s.need || []).some(([re]) => !new RegExp(re).test(s.start))) return false;
      const r = await exec(program(s, s.start), val(s.tests[0][0]), s.san, preLines(s));
      return r.compiled && passes(s, r, 0) && s.tests.length === 1 && !(!remote && /leak/.test(s.brief)) && [at + ' STARTER ALREADY PASSES', r];
    });
    if (s.reel) jobs.push(async () => { const r = await exec(s.sol + '\n' + s.reel.code, '', 0); return (!r.compiled || r.exit || r.out.length > 31000 || r.out.split('\n').length < 20) && [at + ' REEL', { ...r, out: r.out && r.out.length, stdout: '' }]; });
    for (const [re, msg] of s.need || []) if (!new RegExp(re).test(s.sol)) console.log('NEED FAILS', at, msg);
  }
});
const [k, of] = (process.argv[process.argv.indexOf('--shard') + 1] || '').split('/').map(Number);
if (of) jobs.splice(0, jobs.length, ...jobs.filter((_, i) => i % of === k - 1));
jobs.forEach((j, i) => j.n = i);
if (process.argv.includes('--failed')) { const f = JSON.parse(readFileSync(FAILED, 'utf8')); jobs.splice(0, jobs.length, ...jobs.filter(j => f.includes(j.n))); }
const failed = [];
let bad = 0, done = 0;
const lane = async () => { while (jobs.length) { const j = jobs.shift(); let r; try { r = await j(); } catch (e) { r = ['ERROR', String(e)]; } done++; if (r) { bad++; failed.push(j.n); console.log('✗', JSON.stringify(r, null, 1).replace(/\\n/g, '\n')); } } };
await Promise.all(Array.from({ length: remote ? 3 : Math.max(4, availableParallelism() - 2) }, lane));
const L = COURSE.flatMap(w => w.lessons), T = [...L.flatMap(l => l.steps), ...ARENA].filter(s => s.task);
console.log(`${COURSE.length} camps, ${L.length} lessons, ${T.length} graded steps (${T.filter(t => t.t === 'make').length} coding challenges). ${done} programs checked, ${bad} problems.`);
writeFileSync(FAILED, JSON.stringify(failed));
process.exit(bad ? 1 : 0);
