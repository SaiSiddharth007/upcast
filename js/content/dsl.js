// Tiny vocabulary the lessons are written in. ‹x› marks inline code, **x** bold.
var COURSE = [];
var c = String.raw;
const world = (id, name, color, blurb, lessons) => COURSE.push({ id, name, color, blurb, lessons });
const lesson = (id, title, sub, steps) => ({ id, title, sub, steps });
const say = (text) => ({ t: 'say', text });
const run = (code, o = {}) => ({ t: 'run', code, ...o });              // o: in, note, san, fails
const viz = (name, o = {}) => ({ t: 'viz', name, ...o });
const trace = (title, code, steps) => ({ t: 'viz', name: 'trace', title, code, steps });
// graded steps
const quiz = (q, opts, why, code) => ({ t: 'quiz', q, opts, why, code, task: 1 });   // opts[0] is right; shuffled on screen
const guess = (code, ans, why, o = {}) => ({ t: 'guess', code, ans, why, task: 1, ...o });
const fill = (q, code, answers, extra, why) => ({ t: 'fill', q, code, answers, extra, why, task: 1 });
const order = (q, lines, why) => ({ t: 'order', q, lines, why, task: 1 });
const bug = (q, code, line, why) => ({ t: 'bug', q, code, line, why, task: 1 });
const sorter = (q, bins, items, why) => ({ t: 'sorter', q, bins, items, why, task: 1 });
const make = (title, task, o) => ({ t: 'make', title, ...o, brief: task, task: 1 }); // o: start, sol, tests, h, need, hints, san

// ── more vocabulary ────────────────────────────────────────────
const more = (title, text) => ({ t: 'more', title, text });                                  // a fold-out, plain-words explanation
const anatomy = (title, code, parts) => ({ t: 'viz', name: 'anatomy', title, code, parts });   // parts: [snippet, meaning], in order of appearance
const track = (q, code, cols, rows, why) => ({ t: 'track', q, code, cols, rows, why, task: 1 });  // '?7' is a blank whose answer is 7
const hack = (title, q, o) => ({ t: 'hack', title, q, ...o, task: 1 });                      // o: code, good, ex (harmless input), ans (breaking input), why
const route = (q, map, max, why) => ({ t: 'route', q, map, max, why, task: 1 });              // steer Amp with buttons, no typing
const robot = (title, brief, o) => make(title, brief, { ...o, tests: o.maps.map(m => [m, '']), pre: ROBOT });
const contest = (title, rating, tags, limits, brief, o) => make(title, brief, { ...o, cp: { rating, tags, limits } });
// extra steps for an existing lesson, placed after its original step n (-1: at the top)
const extend = (id, n, steps) => EXTRA.push({ id, n, steps });
var EXTRA = [], ARENA = [];
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const val = x => typeof x === 'function' ? x() : x;

// The trail library that robot challenges compile against. Reads a map, obeys, prints what happened.
const ROBOT = c`#include <cstdlib>
#include <iostream>
#include <string>
#include <vector>
namespace trail_ {
struct World {
    std::vector<std::string> g; int r = 0, c = 0, d = 0, gems = 0, used = 0, sr = 0, sc = 0; bool flag = false; std::string log, end;
    World() { std::string s; while (std::getline(std::cin, s)) if (!s.empty()) g.push_back(s);
        for (int i = 0; i < (int)g.size(); i++) for (int j = 0; j < (int)g[i].size(); j++) { char ch = g[i][j]; auto k = std::string("^>v<").find(ch);
            if (k != std::string::npos) { r = sr = i; c = sc = j; d = (int)k; } if (ch == '*') gems++; if (ch == 'F') flag = true; } }
    void stop(const char* why) { end = why; std::exit(0); }
    void tick() { if (++used > 3000) stop("tired"); }
    bool open(int a, int b) const { return a >= 0 && b >= 0 && a < (int)g.size() && b < (int)g[a].size() && g[a][b] != '#'; }
    int nr() const { return r + (d == 2) - (d == 0); } int nc() const { return c + (d == 1) - (d == 3); }
    ~World() { bool home = flag ? g[r][c] == 'F' : (r == sr && c == sc); if (end.empty()) end = gems ? "gems" : home ? "ok" : "lost"; std::cout << "\n@@" << log << " " << end << std::endl; }
};
inline World w;
}
void step() { auto& w = trail_::w; w.tick(); w.log += 'S'; if (!w.open(w.nr(), w.nc())) w.stop("crash"); int a = w.nr(), b = w.nc(); w.r = a; w.c = b; }
void turnLeft() { auto& w = trail_::w; w.tick(); w.log += 'L'; w.d = (w.d + 3) % 4; }
void turnRight() { auto& w = trail_::w; w.tick(); w.log += 'R'; w.d = (w.d + 1) % 4; }
bool pathAhead() { auto& w = trail_::w; w.tick(); return w.open(w.nr(), w.nc()); }
bool onGem() { auto& w = trail_::w; w.tick(); return w.g[w.r][w.c] == '*'; }
bool atFlag() { auto& w = trail_::w; w.tick(); return w.g[w.r][w.c] == 'F'; }
void grab() { auto& w = trail_::w; w.tick(); w.log += 'G'; if (w.g[w.r][w.c] != '*') w.stop("nogem"); w.g[w.r][w.c] = '.'; w.gems--; }
`;
// How a challenge is assembled and judged. The site and tools/check.mjs share this.
const LIMIT = 2000;   // ms, for contest problems
const program = (s, src) => (s.pre || '') + src + '\n' + (s.h || '');
const preLines = s => (s.pre || '').split('\n').length - 1;
const tidy = x => x.replace(/[ \t]+$/gm, '').trim();
// The compiler service returns only about 32 KB of output, so a cut-off answer is judged on the part that arrived.
const sameOut = (got, want) => { const cut = got.match(/^([\s\S]{20000,}?)\s*\[Truncated\]\s*$/); return cut ? tidy(want).startsWith(tidy(cut[1])) : tidy(got) === tidy(want); };
const trailOf = out => { const m = out.match(/@@(\S*) (\w+)\s*$/); return m && { log: m[1], end: m[2] }; };
const passes = (s, r, i) => !r.exit && !r.timedOut && (s.pre ? (trailOf(r.stdout) || {}).end === 'ok' : sameOut(r.stdout, val(s.tests[i][1])) && !(s.cp && r.ms > LIMIT));

// Puts the extra steps in place and gives every step a key that later insertions can't disturb.
function assemble() {
  for (const l of COURSE.flatMap(w => w.lessons)) {
    l.steps.forEach((s, i) => { s.key = l.id + '.' + i; });
    EXTRA.filter(e => e.id === l.id).sort((a, b) => b.n - a.n).forEach(e => {
      e.steps.forEach((s, j) => { s.key = l.id + '.x' + (e.n + 1) + '_' + j; });
      l.steps.splice(e.n + 1, 0, ...e.steps);
    });
  }
  ARENA.forEach((s, i) => { s.key = 'arena.' + i; });
}
