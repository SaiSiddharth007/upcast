world('graphs', 'Graph gorge', '#14586b', 'Mazes, networks and dynamic programming: the ideas behind most hard problems.', [

lesson('bfs', 'Flooding a maze', 'Graphs and breadth-first search', [
say(c`A **graph** is dots joined by lines: cities and roads, people and friendships, squares of a maze and the steps between them.

**Breadth-first search** (BFS) explores like water spreading: everything one step away, then two steps, and so on. So the first time it reaches a place, it has found a **shortest** way there. Draw some walls and let it flow.`),
viz('flood'),
order('The heart of BFS.', ['queue<int> q{{start}}; dist[start] = 0;', 'while (!q.empty()) {', '    int u = q.front(); q.pop();', '    for (int v : g[u])', '        if (dist[v] == -1) {', '            dist[v] = dist[u] + 1; q.push(v);', '        }', '}'], c`Mark a node the moment you **push** it. Mark it only when it is popped, and the queue fills with duplicates.`),
quiz('Swap the queue for a stack. What do you get?', ['Depth-first search, which no longer finds shortest paths', 'The same algorithm', 'A faster BFS', 'An infinite loop'], c`A queue serves the oldest discovery first, so the search spreads. A stack serves the newest first, so it plunges.`),
contest('Escape the maze', 1300, ['bfs', 'grid'], c`1 ≤ R, C ≤ 500`, c`Read R and C, then R rows of a maze: ‹#› is rock, ‹.› is open, ‹S› the start and ‹E› the exit. Moving up, down, left and right, print the fewest steps from S to E, or -1.`, {
start: CPT('    int R, C;\n    cin >> R >> C;\n    vector<string> g(R);\n    for (auto& row : g) cin >> row;\n\n'), sol: CPT(`    int R, C;
    cin >> R >> C;
    vector<string> g(R);
    for (auto& row : g) cin >> row;
    vector<vector<int>> dist(R, vector<int>(C, -1));
    queue<pair<int, int>> q;
    int er = 0, ec = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] == 'S') { q.push({r, c}); dist[r][c] = 0; }
            if (g[r][c] == 'E') { er = r; ec = c; }
        }
    int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
    while (!q.empty()) {
        auto [r, c] = q.front();
        q.pop();
        for (int k = 0; k < 4; k++) {
            int a = r + dr[k], b = c + dc[k];
            if (a < 0 || b < 0 || a >= R || b >= C || g[a][b] == '#' || dist[a][b] != -1) continue;
            dist[a][b] = dist[r][c] + 1;
            q.push({a, b});
        }
    }
    cout << dist[er][ec] << "\\n";
`), tests: [['3 5\nS.#..\n..#.E\n.....', '7'], ['1 3\nS#E', '-1'], ['1 2\nSE', '1'], [() => '400 400\n' + seq(400, r => seq(400, k => r + k === 0 ? 'S' : r + k === 798 ? 'E' : '.').join('')).join('\n'), '798']], hints: [c`Each open square is a node. The arrays ‹dr› and ‹dc› make four neighbours one loop.`, c`Check the bounds **before** you look at ‹g[a][b]›.`] }),
]),

lesson('dfs', 'Going deep', 'Depth-first search and backtracking', [
say(c`**Depth-first search** (DFS) follows one path as far as it goes, then backs up and tries the next. Recursion does the remembering for you.

Your turn to be the search. Amp is at the mouth of a branching cave and you can't see the map from inside your code. Collect every gem and come home.`),
robot('Explore the cave', c`Write ‹explore()› so Amp collects **every gem** and finishes back at the entrance. The caves branch but have no loops. The same code must solve both.`, {
maps: ['#########\n#*..#..*#\n#.#.#.#.#\n###...###\n###.#####\n#*....#*#\n###.#...#\n###.#####\n###^#####', '#######\n#*...*#\n###.###\n#*...*#\n###.###\n###^###'],
start: c`// step()  turnLeft()  turnRight()  pathAhead()  onGem()  grab()

void explore() {
    if (onGem()) grab();
    // look left, ahead and right
    // where there's a path: go in, explore, come back
}

int main() {
    explore();
}`, sol: c`void explore() {
    if (onGem()) grab();
    turnLeft();
    for (int i = 0; i < 3; i++) {
        if (pathAhead()) {
            step();
            explore();      // comes back facing the way we came
            step();
            turnLeft();
            turnLeft();     // face the branch again
        }
        turnRight();
    }
}

int main() {
    explore();
}`, need: [['explore[\\s\\S]*explore[\\s\\S]*explore', 'Let explore() call itself.']], hints: [c`Make a promise about where ‹explore()› leaves Amp: same square, facing **back** towards where it came from.`, c`Turn left once, then three times over: check ahead, maybe visit, turn right. You end up facing backwards for free.`, c`After ‹explore()› returns inside a branch, one ‹step()› brings you home, and two left turns face you at the branch again.`] }),
contest('Count the islands', 1200, ['dfs', 'grid'], c`1 ≤ R, C ≤ 300`, c`Read R and C, then a map of ‹#› (land) and ‹.› (sea). Land squares touching by a side belong to the same island. Print the number of islands and the size of the largest one (0 if none).`, {
start: CPT('    int R, C;\n    cin >> R >> C;\n\n'), sol: `#include <bits/stdc++.h>
using namespace std;

int R, C;
vector<string> g;

int sink(int r, int c) {
    if (r < 0 || c < 0 || r >= R || c >= C || g[r][c] != '#') return 0;
    g[r][c] = '.';
    return 1 + sink(r - 1, c) + sink(r + 1, c) + sink(r, c - 1) + sink(r, c + 1);
}

int main() {
    cin >> R >> C;
    g.resize(R);
    for (auto& row : g) cin >> row;
    int islands = 0, best = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (g[r][c] == '#') {
                islands++;
                best = max(best, sink(r, c));
            }
    cout << islands << " " << best << "\\n";
}`, tests: [['4 5\n##..#\n#...#\n..#..\n...##', '4 3'], ['1 3\n...', '0 0'], [() => '300 300\n' + seq(300, r => seq(300, k => (r + k) % 2 ? '.' : '#').join('')).join('\n'), '45000 1']], hints: [c`When you meet land, count an island and "sink" all of it so you never count it twice.`, c`‹int sink(r, c)› returns 1 plus the four recursive calls, or 0 off the map or in the sea.`] }),
contest('Course planner', 1500, ['topological sort'], c`1 ≤ n ≤ 20,000 and 0 ≤ m ≤ 40,000`, c`There are n courses, numbered 1 to n, and m rules a b meaning "a before b". Print an order that obeys all the rules, or ‹impossible›. When several courses are available, take the smallest number first.`, {
start: CPT('    int n, m;\n    cin >> n >> m;\n\n'), sol: CPT(`    int n, m;
    cin >> n >> m;
    vector<vector<int>> g(n + 1);
    vector<int> need(n + 1), order;
    while (m--) {
        int a, b;
        cin >> a >> b;
        g[a].push_back(b);
        need[b]++;
    }
    priority_queue<int, vector<int>, greater<>> ready;
    for (int i = 1; i <= n; i++) if (!need[i]) ready.push(i);
    while (!ready.empty()) {
        int u = ready.top();
        ready.pop();
        order.push_back(u);
        for (int v : g[u]) if (--need[v] == 0) ready.push(v);
    }
    if ((int)order.size() < n) cout << "impossible";
    else for (int u : order) cout << u << " ";
`), tests: [['4 3\n3 1\n1 2\n4 2', '3 1 4 2'], ['2 2\n1 2\n2 1', 'impossible'], ['3 0', '1 2 3'], [() => '20000 19999\n' + seq(19999, i => (i + 2) + ' ' + (i + 1)).join('\n'), () => seq(20000, i => 20000 - i).join(' ')]], hints: [c`Count how many unmet requirements each course has. Those with zero are ready.`, c`Finishing a course lowers the count of everything that depends on it. If you run out early, there's a cycle.`, c`"Smallest first" means a min-heap: ‹priority_queue<int, vector<int>, greater<>>›.`] }),
]),

lesson('dsu', 'Who is connected?', 'Union-find, tiny and nearly instant', [
say(c`Groups keep merging, and you keep being asked: are these two in the same group? **Union-find** (or DSU) gives every group a leader. Each member points towards its leader, and merging two groups points one leader at the other.

Tap two climbers to rope them together.`),
viz('dsu'),
anatomy('Union-find in eight lines', c`vector<int> p(n + 1);
iota(p.begin(), p.end(), 0);

int find(int x) {
    return p[x] == x ? x : p[x] = find(p[x]);
}
void unite(int a, int b) {
    p[find(a)] = find(b);
}`, [['iota(p.begin(), p.end(), 0);', 'Fills p with 0, 1, 2, … so everyone begins as their own leader.'], ['p[x] == x ? x', 'Somebody who points at themselves is a leader. We are done.'], ['p[x] = find(p[x])', '**Path compression**. On the way back, x is pointed straight at the leader, so the next question is nearly free.'], ['p[find(a)] = find(b);', 'Join the **leaders**, never a and b themselves, or you would tear a out of its old group.']]),
bug('After unite(1,2) and unite(1,3), this says 2 and 3 are not connected. Which line?', c`int find(int x) {
    while (p[x] != x) x = p[x];
    return x;
}
void unite(int a, int b) {
    p[a] = find(b);
}`, 6, c`‹p[a] = …› moves only a, abandoning whoever was in its group. It must be ‹p[find(a)] = find(b)›.`),
contest('Rope teams', 1400, ['dsu'], c`1 ≤ n, q ≤ 50,000`, c`n climbers start alone. Process q commands. ‹+ a b› ropes their teams together. ‹? a› asks for the size of a's team, which you print on its own line.`, {
start: CPT('    int n, q;\n    cin >> n >> q;\n\n'), sol: `#include <bits/stdc++.h>
using namespace std;

vector<int> p, sz;
int find(int x) { return p[x] == x ? x : p[x] = find(p[x]); }

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    p.resize(n + 1);
    sz.assign(n + 1, 1);
    iota(p.begin(), p.end(), 0);
    while (q--) {
        char t;
        int a, b;
        cin >> t >> a;
        a = find(a);
        if (t == '?') { cout << sz[a] << "\\n"; continue; }
        cin >> b;
        b = find(b);
        if (a == b) continue;
        if (sz[a] > sz[b]) swap(a, b);
        p[a] = b;
        sz[b] += sz[a];
    }
}`, tests: [['5 6\n+ 1 2\n+ 3 4\n? 1\n+ 2 3\n? 4\n? 5', '2\n4\n1'], ['2 3\n+ 1 2\n+ 2 1\n? 1', '2'], [() => '50000 50000\n' + seq(49999, i => `+ ${i + 1} ${i + 2}`).join('\n') + '\n? 1', '50000']], hints: [c`Keep a ‹size› for each leader and add them when you merge.`, c`If both already share a leader, do nothing, or you'll count people twice.`] }),
]),

lesson('dijkstra', 'Roads of different lengths', "Dijkstra's algorithm", [
say(c`BFS counts steps. When roads have different lengths you need **Dijkstra**: always settle the closest place not yet settled, and see whether going through it gives anyone a shorter route. A **priority queue** hands you the closest one.

It relies on lengths never being negative. Otherwise a place you'd settled could still improve later.`),
track('Roads: A–B 4, A–C 1, C–B 2, B–D 5, C–D 8. Fill in the best known distances after settling each place.', c`settle the closest unsettled place u
for each road u -> v of length w:
    dist[v] = min(dist[v], dist[u] + w)`, ['settled', 'B', 'C', 'D'], [['A', '4', '1', '∞'], ['C', '?3', '1', '?9'], ['B', '3', '1', '?8'], ['D', '3', '1', '8']], c`B improves from 4 to 3 through C, and then D improves from 9 to 8 through B. The direct-looking route was not the best.`),
bug('This runs, but far too slowly and sometimes wrongly. Which line picks the wrong end of the queue?', c`vector<long long> dist(n + 1, INF);
priority_queue<pair<long long, int>> pq;
dist[s] = 0;
pq.push({0, s});`, 2, c`‹priority_queue› gives the **largest** first. You need ‹priority_queue<pair<long long,int>, vector<pair<long long,int>>, greater<>>›.`),
contest('Shortest route', 1500, ['dijkstra'], c`1 ≤ n ≤ 20,000, 0 ≤ m ≤ 40,000 and 1 ≤ w ≤ 10⁹`, c`Read n and m, then m two-way roads a b w. Print the shortest distance from place 1 to place n, or -1.`, {
start: CPT('    int n, m;\n    cin >> n >> m;\n\n'), sol: CPT(`    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, long long>>> g(n + 1);
    while (m--) {
        int a, b, w;
        cin >> a >> b >> w;
        g[a].push_back({b, w});
        g[b].push_back({a, w});
    }
    vector<long long> dist(n + 1, LLONG_MAX);
    using P = pair<long long, int>;
    priority_queue<P, vector<P>, greater<>> pq;
    pq.push({0, 1});
    dist[1] = 0;
    while (!pq.empty()) {
        auto [d, u] = pq.top();
        pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : g[u])
            if (d + w < dist[v]) {
                dist[v] = d + w;
                pq.push({dist[v], v});
            }
    }
    cout << (dist[n] == LLONG_MAX ? -1 : dist[n]) << "\\n";
`), tests: [['4 5\n1 2 4\n1 3 1\n3 2 2\n2 4 5\n3 4 8', '8'], ['2 0', '-1'], ['1 0', '0'], [() => '20000 19999\n' + seq(19999, i => `${i + 1} ${i + 2} 1000000000`).join('\n'), '19999000000000']], hints: [c`Push ‹{distance, place}› so that the queue sorts by distance.`, c`Old entries stay in the queue. Skip one when ‹d > dist[u]›.`] }),
]),

lesson('dp1', 'Never solve it twice', 'Dynamic programming from scratch', [
say(c`**Dynamic programming** (DP) sounds grand, but it means: break a problem into smaller ones, and write the answers down so you never solve the same one twice.

Every DP needs three decisions:
1. **State**: what does ‹dp[i]› mean, in one plain sentence?
2. **Transition**: how do you build it from smaller answers?
3. **Base case**: which answer do you know for free?

Here are the coins that fooled the greedy machine. Click any amount to see how its answer was built.`),
viz('coins'),
run(c`#include <iostream>
#include <vector>

long long calls = 0;
long long slow(int n) { calls++; return n < 2 ? n : slow(n - 1) + slow(n - 2); }

std::vector<long long> memo(100, -1);
long long quick(int n) {
    calls++;
    if (n < 2) return n;
    if (memo[n] != -1) return memo[n];          // seen it before
    return memo[n] = quick(n - 1) + quick(n - 2);
}

int main() {
    std::cout << slow(30) << " took " << calls << " calls\n";
    calls = 0;
    std::cout << quick(30) << " took " << calls << " calls\n";
}`, { note: 'One extra line turns millions of calls into dozens. That is the whole idea.' }),
track('ways[i] = how many ways to climb i steps, taking 1 or 2 at a time. Fill in the rest.', c`ways[0] = 1; ways[1] = 1;
for (int i = 2; i <= n; i++)
    ways[i] = ways[i - 1] + ways[i - 2];`, ['i = 0', '1', '2', '3', '4', '5'], [['1', '1', '?2', '?3', '?5', '?8']], c`Your last move was either 1 step (from i − 1) or 2 steps (from i − 2). You've just rediscovered the Fibonacci numbers.`),
contest('Fewest coins', 1300, ['dp'], c`1 ≤ k ≤ 20, 1 ≤ coin ≤ 10⁴ and 0 ≤ amount ≤ 100,000`, c`Read k and the amount, then k coin values (use each as often as you like). Print the fewest coins that make the amount, or -1.`, {
start: CPT('    int k, amount;\n    cin >> k >> amount;\n\n'), sol: CPT(`    int k, amount;
    cin >> k >> amount;
    vector<int> coin(k), dp(amount + 1, 1e9);
    for (int& c : coin) cin >> c;
    dp[0] = 0;
    for (int i = 1; i <= amount; i++)
        for (int c : coin)
            if (c <= i) dp[i] = min(dp[i], dp[i - c] + 1);
    cout << (dp[amount] >= 1e9 ? -1 : dp[amount]) << "\\n";
`), tests: [['3 6\n1 3 4', '2'], ['1 3\n2', '-1'], ['2 0\n5 7', '0'], ['3 99999\n1 2 5', '20001']], hints: [c`State: ‹dp[i]› is the fewest coins that make i.`, c`If the last coin is c, the rest is ‹dp[i - c]›. Try every c.`] }),
contest('Stepping stones', 1100, ['dp'], c`1 ≤ n ≤ 100,000 and 0 ≤ hᵢ ≤ 10⁹`, c`Amp stands on the first of n stones with heights hᵢ. A jump goes 1 or 2 stones ahead and costs the difference in height. Print the lowest total cost to reach the last stone.`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    int n;
    cin >> n;
    vector<long long> h(n), dp(n);
    for (auto& x : h) cin >> x;
    for (int i = 1; i < n; i++) {
        dp[i] = dp[i - 1] + abs(h[i] - h[i - 1]);
        if (i > 1) dp[i] = min(dp[i], dp[i - 2] + abs(h[i] - h[i - 2]));
    }
    cout << dp[n - 1] << "\\n";
`), tests: [['4\n10 30 40 20', '30'], ['1\n5', '0'], ['2\n1 9', '8'], [() => '100000\n' + seq(100000, i => i % 2 ? 1000000000 : 0).join(' '), '1000000000']], hints: [c`State: ‹dp[i]› is the lowest cost to stand on stone i. Where could you have come from?`] }),
]),

lesson('dp2', 'Classic patterns', 'Knapsack, subsequences and edit distance', [
say(c`Most DP problems are a familiar one in disguise. Learn these three and you'll recognise their cousins everywhere.

**Knapsack**: for each item, take it or leave it.
**Subsequences**: what's the best one that **ends here**?
**Two strings**: compare prefixes, with a table of i by j.`),
bug('Each item may be packed at most once, but this can pack the same one repeatedly. Which line?', c`for (int i = 0; i < n; i++) {
    for (int w = weight[i]; w <= W; w++) {
        dp[w] = max(dp[w], dp[w - weight[i]] + value[i]);
    }
}`, 2, c`Going upwards, ‹dp[w - weight[i]]› may already include item i. Go **downwards** from W to use each once. Upwards is right when items are unlimited, as with coins.`),
contest('Packing for the climb', 1400, ['dp', 'knapsack'], c`1 ≤ n ≤ 200, 1 ≤ W ≤ 100,000, 1 ≤ wᵢ ≤ W and 1 ≤ vᵢ ≤ 10⁹`, c`Read n and W, then n lines each with a weight and a value. Each item can be packed once. Print the greatest total value with total weight at most W.`, {
start: CPT('    int n, W;\n    cin >> n >> W;\n\n'), sol: CPT(`    int n, W;
    cin >> n >> W;
    vector<long long> dp(W + 1);
    while (n--) {
        long long w, v;
        cin >> w >> v;
        for (int x = W; x >= w; x--) dp[x] = max(dp[x], dp[x - w] + v);
    }
    cout << dp[W] << "\\n";
`), tests: [['3 8\n3 30\n4 50\n5 60', '90'], ['1 5\n2 10', '10'], [() => '200 100000\n' + seq(200, () => '500 1000000000').join('\n'), '200000000000']], hints: [c`‹dp[x]› is the best value with capacity x. For each item, loop x from W **down** to w.`] }),
contest('Rising trail', 1600, ['dp', 'binary search'], c`1 ≤ n ≤ 100,000`, c`Read n heights. Keep some, in order, so that each is **strictly higher** than the one before. Print the greatest number you can keep.`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    int n;
    cin >> n;
    vector<int> tail;
    while (n--) {
        int x;
        cin >> x;
        auto it = lower_bound(tail.begin(), tail.end(), x);
        if (it == tail.end()) tail.push_back(x);
        else *it = x;
    }
    cout << tail.size() << "\\n";
`), tests: [['8\n10 9 2 5 3 7 101 18', '4'], ['3\n4 4 4', '1'], [() => '100000\n' + seq(100000, i => i + 1).join(' '), '100000']], hints: [c`The O(n²) version: ‹dp[i]› is 1 plus the best ‹dp[j]› for j < i with a lower height. Too slow here.`, c`Keep ‹tail[k]›, the smallest possible last height of a rising trail of length k + 1. It stays sorted, so use ‹lower_bound›.`] }),
contest('Edit distance', 1600, ['dp', 'strings'], c`1 ≤ lengths ≤ 2,000`, c`Read two lowercase words. In one move you may insert, delete or replace a letter. Print the fewest moves that turn the first word into the second. Spell-checkers and DNA tools rely on this.`, {
start: CPT('    string a, b;\n    cin >> a >> b;\n\n'), sol: CPT(`    string a, b;
    cin >> a >> b;
    int n = a.size(), m = b.size();
    vector<vector<int>> dp(n + 1, vector<int>(m + 1));
    for (int i = 0; i <= n; i++)
        for (int j = 0; j <= m; j++) {
            if (!i || !j) { dp[i][j] = i + j; continue; }
            dp[i][j] = min({dp[i - 1][j] + 1, dp[i][j - 1] + 1,
                            dp[i - 1][j - 1] + (a[i - 1] != b[j - 1])});
        }
    cout << dp[n][m] << "\\n";
`), tests: [['kitten sitting', '3'], ['summit summit', '0'], ['a xyz', '3'], [() => 'a'.repeat(2000) + ' ' + 'b'.repeat(2000), '2000']], hints: [c`‹dp[i][j]› turns the first i letters into the first j letters. Turning nothing into j letters takes j inserts.`, c`Look at the last letters: delete one, insert one, or match/replace the pair.`] }),
]),

lesson('bits', 'Bits and numbers', 'XOR, subsets, sieves and fast powers', [
say(c`‹&›, ‹|›, ‹^› and ‹<<› work on all the bits of a number at once. An ‹int› can stand for a **set** of up to 31 things, one bit each, which makes "try every subset" a simple counting loop.`),
run(c`#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> kit = {"rope", "axe", "tent"};
    for (int mask = 0; mask < (1 << kit.size()); mask++) {
        std::cout << mask << ": ";
        for (std::size_t i = 0; i < kit.size(); i++)
            if (mask >> i & 1) std::cout << kit[i] << " ";
        std::cout << "\n";
    }
}`, { note: 'Every number from 0 to 7 is one choice of kit. Add a fourth item and there are 16.' }),
guess(c`#include <iostream>

int main() {
    int x = 12;                      // 1100 in binary
    std::cout << (x & 10) << " " << (x | 3) << " " << (x ^ x) << " " << (x >> 2);
}`, '8 15 0 3', c`1100 & 1010 is 1000. 1100 | 0011 is 1111. Anything XOR itself is 0. Shifting right by 2 divides by 4.`),
contest('The odd one out', 800, ['bits'], c`1 ≤ n ≤ 99,999, n is odd`, c`Every number in the list appears exactly twice, apart from one that appears once. Print it. Can you do it with a single variable?`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    int n, x, all = 0;
    cin >> n;
    while (cin >> x) all ^= x;
    cout << all << "\\n";
`), tests: [['5\n4 1 2 1 2', '4'], ['1\n7', '7'], [() => '99999\n' + seq(99999, i => i < 99998 ? (i >> 1) + 1 : 77777).join(' '), '77777']], hints: [c`‹a ^ a› is 0 and ‹a ^ 0› is a. The order doesn't matter.`] }),
contest('Prime factory', 1200, ['sieve', 'maths'], c`2 ≤ n ≤ 5,000,000`, c`Print how many primes there are up to and including n, and the largest of them. Testing each number separately is too slow.`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    int n;
    cin >> n;
    vector<bool> bad(n + 1);
    int count = 0, last = 0;
    for (long long i = 2; i <= n; i++) {
        if (bad[i]) continue;
        count++;
        last = i;
        for (long long j = i * i; j <= n; j += i) bad[j] = true;
    }
    cout << count << " " << last << "\\n";
`), tests: [['10', '4 7'], ['2', '1 2'], ['5000000', '348513 4999999']], hints: [c`The **sieve of Eratosthenes**: for each prime, cross out all its multiples.`, c`Begin crossing out at i × i. Smaller multiples have been crossed out already. Watch for overflow.`] }),
contest('Enormous powers', 1400, ['fast exponentiation'], c`0 ≤ a, b ≤ 10¹⁸ and 2 ≤ m ≤ 2 × 10⁹`, c`Read a, b and m. Print aᵇ mod m. (Take 0⁰ as 1.) Multiplying b times would outlive the sun.`, {
start: CPT('    long long a, b, m;\n    cin >> a >> b >> m;\n\n'), sol: CPT(`    long long a, b, m;
    cin >> a >> b >> m;
    long long result = 1;
    a %= m;
    while (b > 0) {
        if (b & 1) result = result * a % m;
        a = a * a % m;
        b >>= 1;
    }
    cout << result << "\\n";
`), tests: [['2 10 1000', '24'], ['5 0 7', '1'], ['2 1000000006 1000000007', '1'], ['999999999999999999 1000000000000000000 1000000000', '1'], ['1000000000000000000 1 999999999', '1']], hints: [c`a¹³ is a⁸ · a⁴ · a¹, because 13 is 1101 in binary.`, c`Square a at every turn, halve b, and multiply into the result when the lowest bit is 1. Take ‹% m› after each multiplication.`] }),
]),

lesson('fenwick', 'Trees over arrays', 'Range queries that survive updates', [
say(c`Prefix sums are perfect until a value changes, and then the whole table must be rebuilt. A tree solves this: each node stores the sum of a block, and blocks double in size as you go up.

A **change** touches one node per level. A **query** needs at most a couple of nodes per level. Both take O(log n). Pick a range to see which blocks add up to it, or click a value to change it.`),
viz('segtree'),
quiz('With a million elements, about how many nodes does one update touch?', ['About 20', 'About 1,000', 'About 500,000', 'All of them'], c`2²⁰ is about a million, so the tree is 20 levels tall.`),
anatomy('A Fenwick tree: the short version', c`vector<long long> t(n + 1);

void add(int i, long long x) {
    for (; i <= n; i += i & -i) t[i] += x;
}
long long sum(int i) {
    long long s = 0;
    for (; i > 0; i -= i & -i) s += t[i];
    return s;
}`, [['t(n + 1)', 'Positions count from 1. ‹t[i]› stores the sum of the block that **ends** at i.'], ['i & -i', 'The lowest set bit of i, which is also the length of the block at i. For 12 (1100) that is 4 (0100).'], ['t[i] += x', 'Update every block that contains this position. Adding the lowest bit jumps to the next larger one.'], ['i -= i & -i', 'Removing the lowest bit jumps to the block just before this one.'], ['s += t[i]', 'So sum(12) is t[12] + t[8]: just two blocks. A range l to r is ‹sum(r) - sum(l - 1)›.']]),
contest('Live leaderboard', 1700, ['fenwick', 'segment tree'], c`1 ≤ n, q ≤ 50,000 and |x| ≤ 10⁹`, c`Start with n zeros. Handle q commands. ‹+ i x› adds x to position i. ‹? l r› prints the sum from l to r.`, {
start: CPT('    int n, q;\n    cin >> n >> q;\n\n'), sol: CPT(`    int n, q;
    cin >> n >> q;
    vector<long long> t(n + 1);
    auto add = [&](int i, long long x) { for (; i <= n; i += i & -i) t[i] += x; };
    auto sum = [&](int i) { long long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; };
    while (q--) {
        char c;
        long long a, b;
        cin >> c >> a >> b;
        if (c == '+') add(a, b);
        else cout << sum(b) - sum(a - 1) << "\\n";
    }
`), tests: [['5 6\n+ 1 5\n+ 3 7\n? 1 3\n+ 3 -2\n? 2 5\n? 4 4', '12\n5\n0'], ['1 2\n+ 1 1000000000\n? 1 1', '1000000000'], [() => '50000 50000\n' + seq(50000, i => i % 2 ? '? 1 50000' : `+ ${i + 1} 1`).join('\n'), () => seq(25000, i => i + 1).join('\n')]], hints: [c`Copy the two functions above and learn them by heart. They're worth it.`] }),
]),

lesson('graphs-boss', 'Camp challenge: hard round', 'Two problems worth being proud of', [
say(c`These mix ideas from both camps. Expect to think for a while with pen and paper. That's the real sport.`),
contest('Quiet camps', 1500, ['backtracking'], c`1 ≤ n ≤ 10`, c`Place n tents on an n × n field so that no two share a row, a column or a diagonal. Print the number of ways. (Chess players know this as the n queens problem.)`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: `#include <bits/stdc++.h>
using namespace std;

int n;
int place(int row, int cols, int d1, int d2) {
    if (row == n) return 1;
    int ways = 0;
    for (int c = 0; c < n; c++) {
        int a = 1 << c, b = 1 << (row + c), e = 1 << (row - c + n);
        if (cols & a || d1 & b || d2 & e) continue;
        ways += place(row + 1, cols | a, d1 | b, d2 | e);
    }
    return ways;
}

int main() {
    cin >> n;
    cout << place(0, 0, 0, 0) << "\\n";
}`, tests: [['4', '2'], ['1', '1'], ['3', '0'], ['8', '92'], ['10', '724']], hints: [c`Go row by row. In each row, try every column that is still safe.`, c`Squares on the same diagonal share ‹row + col›. On the other diagonal they share ‹row - col›.`, c`Undo your choice after the recursive call, or pass the used sets as bitmasks so there's nothing to undo.`] }),
contest('Grand tour', 1800, ['bitmask dp'], c`2 ≤ n ≤ 15 and 0 ≤ d ≤ 10⁶`, c`Read n, then an n × n table of distances between huts. Start at hut 1, visit every hut exactly once and return to hut 1. Print the shortest total. Trying all orders means 14! routes, about 87 billion.`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    int n;
    cin >> n;
    vector<vector<int>> d(n, vector<int>(n));
    for (auto& row : d) for (int& x : row) cin >> x;
    const int INF = 1e9;
    vector<vector<int>> dp(1 << n, vector<int>(n, INF));
    dp[1][0] = 0;
    for (int mask = 1; mask < (1 << n); mask++)
        for (int u = 0; u < n; u++) {
            if (dp[mask][u] == INF) continue;
            for (int v = 0; v < n; v++)
                if (!(mask >> v & 1)) {
                    int& to = dp[mask | 1 << v][v];
                    to = min(to, dp[mask][u] + d[u][v]);
                }
        }
    int best = INF;
    for (int u = 1; u < n; u++) best = min(best, dp.back()[u] + d[u][0]);
    cout << best << "\\n";
`), tests: [['4\n0 10 15 20\n10 0 35 25\n15 35 0 30\n20 25 30 0', '80'], ['2\n0 7\n3 0', '10'], [() => '15\n' + seq(15, r => seq(15, k => r === k ? 0 : (r + 1) % 15 === k ? 1 : 1000).join(' ')).join('\n'), '15']], hints: [c`It doesn't matter in which order you visited the huts so far, only **which** ones, and where you are now.`, c`State: ‹dp[mask][u]› is the shortest way to have visited exactly the huts in mask, ending at u. That's 2¹⁵ × 15 states.`] }),
]),
]);
