const CPT = body => `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n${body}}`;
world('contest', 'Contest crag', '#7d5200', 'Competitive programming starts here: read constraints, spot the pattern, get the green verdict.', [

lesson('toolkit', 'The contest toolkit', 'Constraints, verdicts and fast input', [
say(c`In a programming contest you get a statement, a time limit and hidden tests. Your program reads input, prints the answer and receives a **verdict**: Accepted, Wrong answer, Time limit exceeded or Runtime error. Partly right doesn't count.

The best trick comes before any code. **The constraints tell you how fast your solution must be.** A computer does very roughly 100 million simple steps in a second, so put the largest n into your complexity and see if it fits.`),
sorter('Read the constraint, then pick the slowest complexity that still fits in about a second.', ['O(2ⁿ)', 'O(n²)', 'O(n log n)', 'O(log n)'], [['n ≤ 20', 0], ['n ≤ 5,000', 1], ['n ≤ 200,000', 2], ['n ≤ 10^18', 3], ['n ≤ 2,000', 1], ['n ≤ 100,000', 2], ['n ≤ 16, any subset', 0]], c`2²⁰ is about a million. 5,000² is 25 million. 200,000² is 40 billion, which is hopeless, so think of sorting, a heap or a binary search.`),
anatomy('The contest template', CPT('    int n;\n    cin >> n;\n    vector<long long> a(n);\n    for (auto& x : a) cin >> x;\n    cout << a[0] << "\\n";\n'), [
['#include <bits/stdc++.h>', 'A GCC shortcut that includes the entire standard library. Great in contests, avoided in real projects because it is slow to compile and not portable.'],
['using namespace std;', 'Lets you write ‹cin› rather than ‹std::cin›. Fine in one short contest file. In a header it would leak into everybody else\'s code.'],
['ios::sync_with_stdio(false);', 'Stops C++ streams from keeping in step with C\'s ‹printf›. Reading becomes several times faster. After this, don\'t mix the two.'],
['cin.tie(nullptr);', 'Normally ‹cin› flushes ‹cout› before each read. Untying them saves a lot of tiny writes.'],
['vector<long long> a(n);', '‹long long› holds up to about 9.2 × 10¹⁸. Sums and products of big ints overflow an ‹int›, so reach for this early.'],
['"\\n"', 'Better than ‹endl›, which also flushes the output each time. With 200,000 lines that alone can cost you the time limit.']]),
hack('Hack: the innocent sum', c`This program adds n numbers, each up to 1,000,000,000 (n from 1 to 5). It passes the sample. Find an input that breaks it.`, {
code: c`#include <iostream>

int main() {
    int n;
    std::cin >> n;
    int sum = 0;
    for (int i = 0; i < n; i++) {
        int x;
        std::cin >> x;
        sum += x;
    }
    std::cout << sum;
}`, good: c`#include <iostream>

int main() {
    long long n, sum = 0, x;
    if (!(std::cin >> n) || n < 1 || n > 5) { std::cout << "INVALID"; return 0; }
    for (int i = 0; i < n; i++) {
        if (!(std::cin >> x) || x < 0 || x > 1000000000) { std::cout << "INVALID"; return 0; }
        sum += x;
    }
    std::cout << sum;
}`, ex: '3\n1 2 3', ans: '3\n1000000000 1000000000 1000000000', why: c`Three billion doesn't fit in an ‹int›, which stops near 2.1 billion. On Codeforces you can lock your solution and earn points by breaking other people's exactly like this.` }),
contest('Biggest product', 900, ['greedy', 'overflow'], c`2 ≤ n ≤ 100,000 and -10⁹ ≤ aᵢ ≤ 10⁹`, c`Read n and then n integers. Print the largest product of two elements at different positions.`, {
start: CPT('\n'), sol: CPT(`    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    cout << max(a[0] * a[1], a[n - 1] * a[n - 2]) << "\\n";
`), tests: [['5\n3 -2 7 1 4', '28'], ['3\n-10 -9 5', '90'], ['2\n1000000000 1000000000', '1000000000000000000'], ['2\n-3 4', '-12'], [() => '100000\n' + seq(100000, i => i % 5000 - 2000).join(' '), () => String(2999 * 2999)]], hints: [c`Two negatives make a positive. Which pairs could possibly be the best?`, c`After sorting, only the two smallest and the two largest matter. Use ‹long long›.`] }),
]),

lesson('prefix', 'Prefix sums', 'Answer any range question in one subtraction', [
say(c`"What's the total of positions l to r?" Adding them up each time is slow when there are 100,000 questions. So do the work **once**, up front.

Let ‹p[i]› be the sum of the first i elements. Then the sum from l to r is ‹p[r] - p[l-1]›: everything up to r, minus everything before l. Choose a range and watch it cancel.`),
viz('prefix'),
fill('Build the prefix array and answer one query (positions counted from 1).', c`#include <iostream>
#include <vector>
int main() {
    std::vector<int> a = {3, 1, 4, 1, 5};
    std::vector<int> p(a.size() + ▢);
    for (std::size_t i = 0; i < a.size(); i++) p[i + 1] = ▢ + a[i];
    int l = 2, r = 4;
    std::cout << p[r] - ▢;
}`, ['1', 'p[i]', 'p[l - 1]'], ['p[l]', 'a[l]'], c`The extra slot, ‹p[0] = 0›, means a range starting at position 1 needs no special case.`),
contest('Range sums', 1000, ['prefix sums'], c`1 ≤ n, q ≤ 50,000 and |aᵢ| ≤ 10⁹`, c`Read n and q, then n integers, then q pairs l r (counted from 1, l ≤ r). For each pair print the sum of positions l to r on its own line.`, {
start: CPT('    int n, q;\n    cin >> n >> q;\n\n'), sol: CPT(`    int n, q;
    cin >> n >> q;
    vector<long long> p(n + 1);
    for (int i = 1; i <= n; i++) {
        cin >> p[i];
        p[i] += p[i - 1];
    }
    while (q--) {
        int l, r;
        cin >> l >> r;
        cout << p[r] - p[l - 1] << "\\n";
    }
`), tests: [['5 3\n3 1 4 1 5\n1 5\n2 4\n3 3', '14\n6\n4'], ['3 1\n1000000000 1000000000 1000000000\n1 3', '3000000000'], [() => '50000 50000\n' + seq(50000, () => 1).join(' ') + '\n' + seq(50000, i => '1 ' + (i + 1)).join('\n'), () => seq(50000, i => i + 1).join('\n')]], hints: [c`Read straight into ‹p[i]› and add ‹p[i - 1]›.`] }),
say(c`Now flip the idea. If you must **add** x to every position from l to r many times, record only the edges: ‹d[l] += x› and ‹d[r+1] -= x›. One prefix sum over d at the end gives the finished array. This is a **difference array**.`),
contest('Busy trail', 1200, ['difference array'], c`1 ≤ n, q ≤ 50,000 and 1 ≤ x ≤ 10⁹`, c`A trail has n campsites, all empty. Each of q groups puts x people on every campsite from l to r. Print the size of the most crowded campsite. Input: n q, then q lines l r x.`, {
start: CPT('    int n, q;\n    cin >> n >> q;\n\n'), sol: CPT(`    int n, q;
    cin >> n >> q;
    vector<long long> d(n + 2);
    while (q--) {
        long long l, r, x;
        cin >> l >> r >> x;
        d[l] += x;
        d[r + 1] -= x;
    }
    long long now = 0, best = 0;
    for (int i = 1; i <= n; i++) {
        now += d[i];
        best = max(best, now);
    }
    cout << best << "\\n";
`), tests: [['5 3\n1 3 10\n2 5 4\n5 5 1', '14'], ['1 1\n1 1 7', '7'], [() => '50000 50000\n' + seq(50000, () => '1 50000 1000000000').join('\n'), '50000000000000']], hints: [c`Mark the two edges for each group, then sweep once from left to right.`, c`Give d a size of ‹n + 2› so that ‹d[r + 1]› is always valid.`] }),
]),

lesson('window', 'Two pointers', 'Slide a window instead of trying every range', [
say(c`There are about n²/2 different ranges in an array. Trying them all is too slow, but often you don't need to.

If all the numbers are positive, making a window longer only increases its sum, and making it shorter only decreases it. So keep two pointers. Push the right one forward, and whenever the window breaks the rule, pull the left one in.`),
viz('window'),
quiz(c`There is a while loop inside the for loop. Why is it still O(n)?`, ['The left pointer only moves forward, at most n times in total', 'Inner loops are free', 'The window has a fixed size', 'It is really O(n²)'], c`Count the total movement of each pointer, not the depth of the loops. Each element enters once and leaves once. This is **amortised** analysis.`),
order('Longest window with sum at most S. Assemble it.', ['for (int r = 0, l = 0; r < n; r++) {', '    sum += a[r];', '    while (sum > S) sum -= a[l++];', '    best = max(best, r - l + 1);', '}'], c`Take the new element, repair the window, and only then measure it.`),
contest('Water budget', 1100, ['two pointers'], c`1 ≤ n ≤ 100,000, 1 ≤ aᵢ ≤ 10⁴ and 1 ≤ S ≤ 10⁹`, c`Stage i of a hike costs aᵢ litres. Print the length of the longest run of consecutive stages costing at most S in total (0 if none). Input: n S, then the n costs.`, {
start: CPT('    int n;\n    long long S;\n    cin >> n >> S;\n\n'), sol: CPT(`    int n;
    long long S;
    cin >> n >> S;
    vector<int> a(n);
    for (int& x : a) cin >> x;
    long long sum = 0;
    int best = 0;
    for (int r = 0, l = 0; r < n; r++) {
        sum += a[r];
        while (sum > S) sum -= a[l++];
        best = max(best, r - l + 1);
    }
    cout << best << "\\n";
`), tests: [['6 8\n3 1 2 5 1 1', '3'], ['2 1\n5 6', '0'], ['3 100\n1 2 3', '3'], [() => '100000 60000\n' + seq(100000, () => 1).join(' '), '60000']], hints: [c`It's the loop you just assembled.`] }),
contest('No repeats', 1200, ['two pointers', 'strings'], c`1 ≤ length ≤ 100,000, lowercase letters`, c`Read a string. Print the length of its longest stretch with no repeated letter.`, {
start: CPT('    string s;\n    cin >> s;\n\n'), sol: CPT(`    string s;
    cin >> s;
    vector<int> last(26, -1);
    int best = 0, l = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        int& p = last[s[r] - 'a'];
        l = max(l, p + 1);
        p = r;
        best = max(best, r - l + 1);
    }
    cout << best << "\\n";
`), tests: [['abcabcbb', '3'], ['zzzz', '1'], ['abba', '2'], [() => 'abcdefghijklmnopqrstuvwxyz'.repeat(3800), '26']], hints: [c`Remember where you last saw each letter.`, c`When the letter is already in the window, jump l just past its last position. Never move l backwards: think about ‹abba›.`] }),
]),

lesson('bsearch', 'Binary search', 'Halve the problem, then halve it again', [
say(c`I'm thinking of a number from 1 to 1000. Guess the middle, hear "higher" or "lower", and half of the options vanish. Ten guesses are always enough, because 2¹⁰ is 1024. Play it:`),
viz('bsearch'),
say(c`Contest players see binary search more broadly. Imagine a row of answers to a yes/no question: ‹no no no yes yes yes›. If it switches only **once**, you can binary search for the switch. The array may not even exist, only the question.`),
bug('Finds the first value where ok() is true, but sometimes it never stops. Which line?', c`int firstTrue(int lo, int hi) {
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (ok(mid)) hi = mid;
        else lo = mid;
    }
    return lo;
}`, 5, c`With lo = 4 and hi = 5, mid is 4 and ‹lo = mid› changes nothing: an infinite loop. We know mid fails, so skip it: ‹lo = mid + 1›.`),
track('Desk-check it. We search for the first position where a[i] ≥ 7.', c`a = {1, 3, 4, 7, 7, 9, 12}   // positions 0 to 6
lo = 0, hi = 7
while (lo < hi) {
    mid = (lo + hi) / 2;
    if (a[mid] >= 7) hi = mid;
    else lo = mid + 1;
}`, ['lo', 'hi', 'mid', 'a[mid]'], [['0', '7', '3', '?7'], ['0', '?3', '?1', '3'], ['?2', '3', '?2', '?4'], ['?3', '3', '-', '-']], c`lo meets hi at position 3, the first 7. This is precisely what ‹std::lower_bound› does.`),
contest('Cutting rope', 1300, ['binary search on the answer'], c`1 ≤ n ≤ 50,000, 1 ≤ k ≤ 10⁹ and 1 ≤ aᵢ ≤ 10⁹`, c`You have n ropes of given whole lengths and need at least k pieces, all of the **same** whole length. You may cut ropes but not join them. Print the greatest possible length, or 0 if it can't be done. Input: n k, then the lengths.`, {
start: CPT('    long long n, k;\n    cin >> n >> k;\n\n'), sol: CPT(`    long long n, k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long lo = 0, hi = 1000000000;
    while (lo < hi) {
        long long mid = (lo + hi + 1) / 2, pieces = 0;
        for (long long x : a) pieces += x / mid;
        if (pieces >= k) lo = mid;
        else hi = mid - 1;
    }
    cout << lo << "\\n";
`), tests: [['4 11\n802 743 457 539', '200'], ['2 5\n1 2', '0'], ['1 1\n1000000000', '1000000000'], [() => '50000 100000\n' + seq(50000, () => 999).join(' '), '499']], hints: [c`Don't search for the cuts. Ask: "Is length L possible?" If it is, every shorter length is too.`, c`Pieces of length L available: the sum of ‹a[i] / L›.`, c`You want the **last** yes, so round mid up: ‹(lo + hi + 1) / 2›, with ‹lo = mid› or ‹hi = mid - 1›.`] }),
]),

lesson('stacks', 'Stacks that remember', 'Matching brackets and the monotonic stack', [
say(c`A stack is a pile: the last thing on is the first thing off. That fits anything nested, such as brackets, because the most recently opened one must close first.`),
contest('Balanced brackets', 1000, ['stack'], c`1 ≤ length ≤ 100,000`, c`Read a string made of ‹()[]{}›. Print ‹yes› if every bracket is closed by the right kind in the right order, otherwise ‹no›.`, {
start: CPT('    string s;\n    cin >> s;\n\n'), sol: CPT(`    string s, st;
    cin >> s;
    bool ok = true;
    for (char ch : s) {
        if (ch == '(') st += ')';
        else if (ch == '[') st += ']';
        else if (ch == '{') st += '}';
        else if (!st.empty() && st.back() == ch) st.pop_back();
        else ok = false;
    }
    cout << (ok && st.empty() ? "yes" : "no") << "\\n";
`), tests: [['{[()]}()', 'yes'], ['([)]', 'no'], ['((', 'no'], [')', 'no'], [() => '('.repeat(50000) + ')'.repeat(50000), 'yes']], hints: [c`On an opener, push the closer you now expect.`, c`At the end the stack must be empty.`] }),
say(c`A **monotonic stack** answers "what is the next bigger element?" for everyone in O(n). Keep positions still waiting for an answer. When a bigger value arrives, it answers everybody smaller at the top of the pile, and they leave.`),
track('Next greater element for a = {5, 2, 4, 8}. Fill in the values left on the stack (bottom to top) after each step.', c`for (int i = 0; i < n; i++) {
    while (!st.empty() && a[st.top()] < a[i]) {
        answer[st.top()] = a[i];
        st.pop();
    }
    st.push(i);
}`, ['a[i]', 'popped', 'stack values'], [['5', 'none', '5'], ['2', 'none', '?5 2'], ['4', '?2', '?5 4'], ['8', '4 5', '?8']], c`The stack always decreases from bottom to top. Every element is pushed once and popped at most once, so the total is O(n).`),
contest('Warmer days', 1300, ['monotonic stack'], c`1 ≤ n ≤ 100,000`, c`Read n daily temperatures. For each day print how many days until a **strictly warmer** one, or 0 if there isn't one. Put all the answers on one line, separated by spaces.`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    int n;
    cin >> n;
    vector<int> t(n), ans(n), st;
    for (int& x : t) cin >> x;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && t[st.back()] < t[i]) {
            ans[st.back()] = i - st.back();
            st.pop_back();
        }
        st.push_back(i);
    }
    for (int x : ans) cout << x << " ";
`), tests: [['8\n73 74 75 71 69 72 76 73', '1 1 4 2 1 1 0 0'], ['3\n5 5 5', '0 0 0'], [() => '100000\n' + seq(100000, i => i < 99999 ? 100000 - i : 200000).join(' '), () => seq(100000, i => 99999 - i).join(' ')]], hints: [c`Store **positions** on the stack so you can subtract them.`] }),
contest('Biggest billboard', 1700, ['monotonic stack'], c`1 ≤ n ≤ 100,000 and 0 ≤ hᵢ ≤ 10⁹`, c`n cliffs of width 1 stand side by side with heights hᵢ. Print the area of the largest rectangle that fits entirely inside their silhouette.`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    int n;
    cin >> n;
    vector<long long> h(n + 1), st;
    for (int i = 0; i < n; i++) cin >> h[i];
    long long best = 0;
    for (int i = 0; i <= n; i++) {
        while (!st.empty() && h[st.back()] >= h[i]) {
            long long tall = h[st.back()];
            st.pop_back();
            long long left = st.empty() ? 0 : st.back() + 1;
            best = max(best, tall * (i - left));
        }
        st.push_back(i);
    }
    cout << best << "\\n";
`), tests: [['7\n2 1 5 6 2 3 1', '10'], ['1\n0', '0'], ['4\n3 3 3 3', '12'], [() => '100000\n' + seq(100000, i => i + 1).join(' '), '2500050000']], hints: [c`For each cliff, how far can a rectangle of exactly its height stretch each way?`, c`When a lower cliff arrives, the taller ones on the stack can't extend past it. Pop them and settle their area.`, c`Add a final cliff of height 0 to flush the stack.`] }),
]),

lesson('greedy', 'Greedy, and when it lies', 'Take the best now, and prove it', [
say(c`A **greedy** algorithm takes the choice that looks best right now and never goes back. It's short and fast, and often **wrong**. Your job is to prove it, or to break it.

First, break one.`),
hack('Hack: the coin machine', c`Coins are worth 1, 3 and 4. This machine always takes the largest coin that fits, and claims to use the **fewest** coins. Enter an amount (1 to 1000) where it doesn't.`, {
code: c`#include <iostream>

int main() {
    int amount, coins = 0;
    std::cin >> amount;
    for (int c : {4, 3, 1}) {
        coins += amount / c;
        amount %= c;
    }
    std::cout << coins;
}`, good: c`#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    int n;
    if (!(std::cin >> n) || n < 1 || n > 1000) { std::cout << "INVALID"; return 0; }
    std::vector<int> best(n + 1, 1e9);
    best[0] = 0;
    for (int i = 1; i <= n; i++)
        for (int c : {1, 3, 4})
            if (i >= c) best[i] = std::min(best[i], best[i - c] + 1);
    std::cout << best[n];
}`, ex: '5', ans: '6', why: c`For 6, greedy takes 4 + 1 + 1, but 3 + 3 is better. Greedy works for real currencies because of how the coin values are spaced. In general you need dynamic programming, which is waiting at the next camp.` }),
quiz('Which of these is a proof that a greedy choice is safe?', ['Take any best solution and show you can swap in the greedy choice without making it worse', 'It passes the samples', 'It is the fastest approach', 'It works for small n'], c`This is the **exchange argument**. If swapping in the greedy choice never hurts, some best solution starts with it.`),
contest('Festival', 1100, ['greedy', 'sorting'], c`1 ≤ n ≤ 50,000 and 0 ≤ start < end ≤ 10⁹`, c`There are n shows, each with a start and an end time. You can watch only one at a time, but may start a show at the exact moment another ends. Print the most shows you can watch in full.`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    int n;
    cin >> n;
    vector<pair<int, int>> v(n);
    for (auto& [e, s] : v) cin >> s >> e;
    sort(v.begin(), v.end());
    int free = 0, seen = 0;
    for (auto [e, s] : v)
        if (s >= free) {
            seen++;
            free = e;
        }
    cout << seen << "\\n";
`), tests: [['3\n3 5\n4 9\n5 8', '2'], ['3\n1 10\n9 12\n11 20', '2'], ['4\n0 100\n1 2\n2 3\n3 4', '3'], [() => '50000\n' + seq(50000, i => (50000 - i) + ' ' + (50001 - i)).join('\n'), '50000']], hints: [c`Sort by… start? length? end? Try to break each idea with three shows.`, c`The show that **ends first** leaves the most room for the rest.`] }),
contest('Two to a boat', 1000, ['greedy', 'two pointers'], c`1 ≤ n ≤ 50,000 and 1 ≤ wᵢ ≤ W ≤ 10⁹`, c`n hikers must cross a river. Each boat carries at most **two** people with a total weight of at most W. Print the fewest boats needed. Input: n W, then the weights.`, {
start: CPT('    long long n, W;\n    cin >> n >> W;\n\n'), sol: CPT(`    long long n, W;
    cin >> n >> W;
    vector<long long> w(n);
    for (auto& x : w) cin >> x;
    sort(w.begin(), w.end());
    int boats = 0;
    for (int l = 0, r = n - 1; l <= r; r--) {
        if (l < r && w[l] + w[r] <= W) l++;
        boats++;
    }
    cout << boats << "\\n";
`), tests: [['4 10\n7 2 3 9', '3'], ['1 5\n5', '1'], ['4 10\n5 5 5 5', '2'], [() => '50000 10\n' + seq(50000, i => i % 2 ? 9 : 1).join(' '), '25000']], hints: [c`The heaviest person must go in some boat. Who is the best partner for them?`, c`If even the lightest can't join the heaviest, the heaviest goes alone.`] }),
]),

lesson('contest-boss', 'Camp challenge: a mini contest', 'Three problems, rising difficulty', [
say(c`Try these as you would in a real round. Read all three first, estimate the complexity you need, and check the edge cases before you submit.

When you're stuck for more than twenty minutes, take a hint. Learning an idea is worth more than guarding your pride.`),
contest('Best climb', 1000, ['greedy'], c`1 ≤ n ≤ 100,000 and 0 ≤ hᵢ ≤ 10⁹`, c`Heights along a trail are given in walking order. Choose a start and a later finish to gain as much height as possible (finish minus start). Print that gain, or 0 if it's all downhill.`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    int n;
    cin >> n;
    int low = INT_MAX, best = 0;
    while (n--) {
        int h;
        cin >> h;
        low = min(low, h);
        best = max(best, h - low);
    }
    cout << best << "\\n";
`), tests: [['6\n7 1 5 3 6 4', '5'], ['3\n9 5 1', '0'], [() => '100000\n' + seq(100000, i => i * 3).join(' '), '299997']], hints: [c`If you finish here, where should you have started?`] }),
contest('Rain on the ridge', 1500, ['two pointers'], c`1 ≤ n ≤ 100,000 and 0 ≤ hᵢ ≤ 10⁹`, c`Heights of a ridge, each 1 wide, are given from left to right. After heavy rain, how many units of water stay trapped between them?`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    int n;
    cin >> n;
    vector<long long> h(n);
    for (auto& x : h) cin >> x;
    long long water = 0, L = 0, R = 0;
    for (int l = 0, r = n - 1; l <= r;) {
        if (h[l] < h[r]) { L = max(L, h[l]); water += L - h[l++]; }
        else             { R = max(R, h[r]); water += R - h[r--]; }
    }
    cout << water << "\\n";
`), tests: [['12\n0 1 0 2 1 0 1 3 2 1 2 1', '6'], ['3\n5 0 5', '5'], ['4\n1 2 3 4', '0'], [() => '100000\n' + seq(100000, i => i === 0 || i === 99999 ? 1000000000 : 0).join(' '), '99998000000000']], hints: [c`Water above position i reaches min(highest to the left, highest to the right).`, c`Two passes with prefix maximums are enough. Two pointers do it without extra memory.`] }),
contest('How unsorted?', 1600, ['divide and conquer'], c`1 ≤ n ≤ 100,000`, c`An **inversion** is a pair of positions i < j with aᵢ > aⱼ. Count them.`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: `#include <bits/stdc++.h>
using namespace std;

long long count(vector<int>& a, vector<int>& t, int l, int r) {
    if (r - l < 2) return 0;
    int m = (l + r) / 2, i = l, j = m, k = l;
    long long inv = count(a, t, l, m) + count(a, t, m, r);
    while (i < m || j < r) {
        if (j == r || (i < m && a[i] <= a[j])) t[k++] = a[i++];
        else { inv += m - i; t[k++] = a[j++]; }
    }
    copy(t.begin() + l, t.begin() + r, a.begin() + l);
    return inv;
}

int main() {
    int n;
    cin >> n;
    vector<int> a(n), t(n);
    for (int& x : a) cin >> x;
    cout << count(a, t, 0, n) << "\\n";
}`, tests: [['5\n2 4 1 3 5', '3'], ['3\n1 1 1', '0'], ['1\n9', '0'], [() => '100000\n' + seq(100000, i => 100000 - i).join(' '), '4999950000']], hints: [c`Merge sort. While merging, an element taken from the right half jumps ahead of everything left in the left half.`, c`Add ‹m - i› at that moment. Use ‹long long›.`] }),
]),
]);
