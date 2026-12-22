// Compiles and runs C++ with GCC 14.2 through the public Compiler Explorer API.
(function (root) {
  const URL_ = 'https://godbolt.org/api/compiler/g142/compile';
  const cache = new Map();
  const text = a => (a || []).map(x => x.text).join('\n').replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '');

  async function run(code, { stdin = '', san = false, skip = 0 } = {}) {
    const key = JSON.stringify([code, stdin, !!san]);
    if (cache.has(key)) return cache.get(key);
    const body = JSON.stringify({
      source: code,
      options: {
        userArguments: '-std=c++23 -O1 -pthread -Wall' + (san ? ' -g -fsanitize=address,undefined' : ''),
        compilerOptions: { executorRequest: true },
        executeParameters: { args: [], stdin },
        filters: { execute: true },
      },
    });
    let j;
    for (let attempt = 0; ; attempt++) {
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 45000);
        const res = await fetch(URL_, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body });
        if (res.status === 429) {                                  // the service asks us to slow down
          clearTimeout(t); if (attempt >= 5) return { offline: true, limited: true, why: 'HTTP 429' };
          await new Promise(r => setTimeout(r, Math.min(30, +res.headers.get('Retry-After') || 4 * (attempt + 1)) * 1000)); continue;
        }
        if (!res.ok) throw new Error('HTTP ' + res.status);
        j = await res.json(); clearTimeout(t);
        break;
      } catch (e) {
        if (attempt >= 1) return { offline: true, why: String(e.message || e) };
        await new Promise(r => setTimeout(r, 1200));
      }
    }
    const b = j.buildResult || {};
    const compiled = !!j.didExecute || b.code === 0;
    const diags = (b.stderr || []).filter(x => x.tag && x.tag.line && /error|warning/.test(x.text))
      .map(x => ({ line: x.tag.line - skip, col: x.tag.column, kind: /error/.test(x.text) ? 'error' : 'warning', msg: String(x.tag.text || '').replace(/^\s*(fatal )?(error|warning):\s*/, '').replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '') }));
    const out = {
      compiled, diags, raw: compiled ? '' : text(b.stderr).replace(/^((?:<source>|\S*example\.cpp):)(\d+)/gm, (_, f, n) => f + (n - skip)),
      stdout: text(j.stdout), stderr: compiled ? text(j.stderr) : '',
      exit: j.code || 0, timedOut: !!j.timedOut, ms: Math.round(j.execTime || 0),
    };
    // timings and thread races should be allowed to differ between runs
    if (!/chrono|thread/.test(code) && !out.timedOut) cache.set(key, out);
    return out;
  }

  // Plain-English readings of the messages beginners meet most.
  const HINTS = [
    [/expected '[;,]' (or '[;,]' )?before|expected ';'/, 'A semicolon is missing. Check the end of this line and the one above it.'],
    [/expected '\}' at end/, 'There is an opening { with no matching }.'],
    [/expected '\)'/, 'A closing bracket ) is missing.'],
    [/'(cout|cin|string|vector|map|endl|set)' was not declared/, m => `Standard names live in std. Write std::${m[1]}, and check its #include.`],
    [/is not a member of 'std'/, 'Either the name is misspelt or its #include is missing at the top.'],
    [/'(.+?)' was not declared in this scope/, m => `The compiler has never heard of ${m[1]}. Is it spelt the same as where you created it, and still inside the same braces?`],
    [/no match for 'operator(.+?)'/, m => `${m[1]} doesn't know how to work with these two types.`],
    [/missing terminating/, 'A quotation mark was opened and never closed.'],
    [/discards qualifiers|assignment of read-only|read-only/, 'Something marked const is being changed here.'],
    [/use of deleted function/, 'This tries to copy something that cannot be copied. Did you mean std::move, or a reference?'],
    [/no return statement|control reaches end/, 'This function promises to return a value, but some path never does.'],
    [/is private within/, 'That member is private. Go through a public function instead.'],
    [/invalid conversion|cannot convert/, 'The types do not match, for example a pointer where a value is wanted, or text where a number is wanted.'],
    [/redeclaration|redefinition|conflicting declaration/, 'The same name is defined twice. The tests bring their own main, so remove yours if you added one.'],
    [/invalid new-expression of abstract|cannot declare variable .* abstract/, 'This class still has a pure virtual function nobody has implemented.'],
    [/too (few|many) arguments/, 'The number of arguments does not match the function.'],
    [/may be used uninitialized|is used uninitialized/, 'This is read before it is given a value.'],
    [/lvalue required/, 'The left of = must be something you can store into. Did you mean ==?'],
    [/static assertion failed/, 'A compile-time test failed, so the logic gives a different answer.'],
    [/undefined reference to .?main/, 'There is no main function.'],
    [/undefined reference/, 'You promised this function exists, but it is never defined.'],
  ];
  function explain(msg) {
    msg = String(msg).replace(/[‘’]/g, "'");
    for (const [re, h] of HINTS) { const m = msg.match(re); if (m) return typeof h === 'string' ? h : h(m); }
    return '';
  }
  function explainCrash(r) {
    const s = r.stderr;
    if (r.timedOut) return 'It ran too long and was stopped. Is there a loop that never ends, or is it waiting for input?';
    if (/heap-use-after-free/.test(s)) return 'Heap use after free: memory was used after it had been deleted.';
    if (/double-free/.test(s)) return 'Double free: the same memory was deleted twice.';
    if (/(heap|stack|global)-buffer-overflow/.test(s)) return 'Buffer overflow: it read or wrote past the end of an array.';
    if (/detected memory leaks/.test(s)) return 'Memory leak: something made with new was never deleted.';
    if (/alloc-dealloc-mismatch/.test(s)) return 'Mismatch: new[] needs delete[], and new needs delete.';
    if (/signed integer overflow/.test(s)) return 'Signed overflow: the number went past what an int can hold.';
    if (/null pointer/.test(s)) return 'A null pointer was followed.';
    if (/stack-overflow/.test(s)) return 'Stack overflow: the recursion never reached its base case.';
    if (/terminate called/.test(s)) return 'An exception was thrown and nobody caught it.';
    if (r.exit === 139 || /SIGSEGV/.test(s)) return 'Segmentation fault: it touched memory that does not belong to it.';
    if (r.exit === 136 || /SIGFPE/.test(s)) return 'Arithmetic fault, most likely an integer divided by zero.';
    return r.exit ? 'The program ended with an error (exit code ' + r.exit + ').' : '';
  }
  root.Runner = { run, explain, explainCrash };
  if (typeof module !== 'undefined') module.exports = root;
})(typeof window !== 'undefined' ? window : {});
