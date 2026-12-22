world('generic', 'Template glacier', '#00629b', 'Write it once for every type, then lean on the best standard library around.', [

lesson('templates', 'The type stamp', 'Function and class templates', [
say(c`Why write ‹max› for ints, then doubles, then strings? A **template** is a stamp with a hole where the type goes. The compiler presses out a real function for each type you use. Try it:`),
viz('stamp'),
run(c`#include <iostream>
#include <string>
#include <vector>

template <typename T>
T largest(const std::vector<T>& v) {
    T best = v.at(0);
    for (const T& x : v)
        if (best < x) best = x;
    return best;
}

template <typename T, int Size>      // values can be parameters too
struct Pouch {
    T items[Size]{};
    static constexpr int size() { return Size; }
};

int main() {
    std::cout << largest(std::vector{3, 9, 4}) << "\n";
    std::cout << largest(std::vector<std::string>{"fig", "yam", "oat"}) << "\n";
    std::cout << Pouch<char, 8>::size() << "\n";
}`),
quiz('Where does template code normally have to live?', ['In a header, visible to whoever uses it', 'In a .cpp file only', 'In a separate library', 'Inside main'], c`The compiler can only stamp out a version if it can see the whole stamp. That's why template libraries are mostly headers.`),
fill('A pair of any two types.', c`#include <iostream>
▢ <typename A, ▢ B>
struct Two { A first; B second; };
int main() {
    Two▢int, char▢ t{7, 'x'};
    std::cout << t.first << t.second;
}`, ['template', 'typename', '<', '>'], ['class T', '(', ')'], c`Each type parameter needs its own ‹typename›.`),
make('Generic stack', c`Write a class template ‹Stack<T>› with ‹push›, ‹T pop()› (last in, first out), ‹bool empty() const› and ‹size() const›. Use a vector inside.`, {
start: c`#include <vector>

template <typename T>
class Stack {

};`,
sol: c`#include <utility>
#include <vector>

template <typename T>
class Stack {
    std::vector<T> v_;
public:
    void push(T x) { v_.push_back(std::move(x)); }
    T pop() {
        T x = std::move(v_.back());
        v_.pop_back();
        return x;
    }
    bool empty() const { return v_.empty(); }
    std::size_t size() const { return v_.size(); }
};`, h: c`#include <iostream>
#include <string>
int main() { Stack<int> s; s.push(1); s.push(2); s.push(3); std::cout << s.pop() << s.pop() << s.size() << s.empty(); Stack<std::string> t; t.push("ok"); std::cout << t.pop() << t.empty(); }`, tests: [['', '3210ok1']], hints: [c`‹pop›: copy or move ‹v_.back()› out, then ‹pop_back()›, then return it.`] }),
]),

lesson('lambdas', 'Functions on the spot', 'Lambdas and captures', [
say(c`A **lambda** is a small unnamed function you can write right where it's needed, and pass around like a value.

‹[capture](parameters) { body }›

The square brackets say what it may use from outside: ‹[x]› takes a copy, ‹[&x]› a reference.`),
run(c`#include <algorithm>
#include <iostream>
#include <vector>

int main() {
    std::vector<int> v = {5, -8, 3, -1};
    int limit = 4;

    auto big = [limit](int x) { return x > limit; };
    std::cout << std::count_if(v.begin(), v.end(), big) << " above the limit\n";

    std::sort(v.begin(), v.end(), [](int a, int b) { return a > b; });
    for (int x : v) std::cout << x << " ";

    int calls = 0;
    auto tick = [&calls] { calls++; };
    tick(); tick();
    std::cout << "\n" << calls << " ticks\n";
}`),
guess(c`#include <iostream>

int main() {
    int n = 1;
    auto copy = [n]  { return n; };
    auto ref  = [&n] { return n; };
    n = 5;
    std::cout << copy() << ref();
}`, '15', c`The copy was taken when the lambda was created. The reference looks at n now.`),
bug('Calling the function this returns is undefined behaviour. Which line sets it up?', c`#include <functional>

std::function<int()> makeCounter() {
    int n = 0;
    return [&n] { return ++n; };
}`, 5, c`‹n› dies when makeCounter returns, but the lambda still refers to it. Capture by value: ‹[n]() mutable { return ++n; }›.`),
make('Compose', c`Write ‹auto compose(auto f, auto g)› that returns a lambda. Calling it with ‹x› gives ‹f(g(x))›.`, {
start: c`auto compose(auto f, auto g) {

}`,
sol: c`auto compose(auto f, auto g) {
    return [f, g](auto x) { return f(g(x)); };
}`, h: c`#include <iostream>
int main() { auto inc = [](int x) { return x + 1; }; auto dbl = [](int x) { return x * 2; }; std::cout << compose(inc, dbl)(5) << ' ' << compose(dbl, inc)(5) << ' ' << compose(compose(dbl, dbl), dbl)(1); }`, tests: [['', '11 12 8']], hints: [c`Capture f and g **by value**, because they're gone when compose returns.`] }),
]),

lesson('algorithms', 'Don\'t write that loop', 'Iterators and standard algorithms', [
say(c`The standard library has over a hundred ready-made algorithms. They work on any container because they speak through **iterators**: objects that point at a position and can step forward.

Sorting is the famous one. Race a few methods and count the work.`),
viz('sort'),
run(c`#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    std::vector<int> v = {4, 1, 7, 3, 7, 1};

    std::ranges::sort(v);
    auto dup = std::ranges::unique(v);
    v.erase(dup.begin(), dup.end());

    std::cout << "sum " << std::accumulate(v.begin(), v.end(), 0) << "\n";
    std::cout << "has 3? " << std::ranges::binary_search(v, 3) << "\n";
    auto it = std::ranges::lower_bound(v, 5);
    std::cout << "first >= 5 is " << *it << " at " << it - v.begin() << "\n";
}`, { note: c`‹std::ranges::› versions take the whole container, so there's no ‹begin()› and ‹end()› to mix up.` }),
sorter('Match the job to the algorithm.', ['find_if', 'any_of', 'transform', 'sort'], [['First negative number', 0], ['Is anyone under 18?', 1], ['Convert all to miles', 2], ['Rank the players', 3], ['Does a gap exist?', 1], ['Position of the first space', 0], ['Uppercase every letter', 2]], c`Named algorithms tell the reader **what** you mean. A raw loop only shows how.`),
make('Podium', c`Given ‹struct Runner { std::string name; int secs; };›, write ‹std::vector<std::string> podium(std::vector<Runner> rs)› returning the names of the 3 fastest (or fewer). Equal times go alphabetically.`, {
start: c`#include <algorithm>
#include <string>
#include <vector>

struct Runner { std::string name; int secs; };
`,
sol: c`#include <algorithm>
#include <string>
#include <vector>

struct Runner { std::string name; int secs; };

std::vector<std::string> podium(std::vector<Runner> rs) {
    std::sort(rs.begin(), rs.end(), [](const Runner& a, const Runner& b) {
        if (a.secs != b.secs) return a.secs < b.secs;
        return a.name < b.name;
    });
    std::vector<std::string> out;
    for (const Runner& r : rs) {
        if (out.size() == 3) break;
        out.push_back(r.name);
    }
    return out;
}`, h: c`#include <iostream>
int main() { for (auto& n : podium({{"Zed", 50}, {"Ana", 70}, {"Bo", 50}, {"Cy", 61}})) std::cout << n << ' '; for (auto& n : podium({{"Solo", 1}})) std::cout << n; }`, tests: [['', 'Bo Zed Cy Solo']], hints: [c`The comparator returns true when a should come **before** b. Compare times, then names.`] }),
]),

lesson('bigo', 'Will it scale?', 'Complexity and choosing containers', [
say(c`**Big O** describes how work grows with size. Ignore the constants and ask: if the data doubles, what happens? Slide n and watch the gap open up.`),
viz('bigo'),
sorter('How does the work grow?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'], [['v[i]', 0], ['std::sort', 3], ['Binary search', 1], ['Search an unsorted list', 2], ['Compare every pair', 4], ['unordered_map lookup (average)', 0], ['std::map lookup', 1], ['Insert at the front of a vector', 2]], c`Inserting at the front pushes every other element along by one.`),
bug('With 100,000 names this takes ages. Which line hides a loop?', c`#include <algorithm>
#include <string>
#include <vector>

int countUnique(const std::vector<std::string>& names) {
    std::vector<std::string> seen;
    for (const auto& n : names) {
        if (std::ranges::find(seen, n) == seen.end())
            seen.push_back(n);
    }
    return seen.size();
}`, 8, c`‹find› walks the whole of ‹seen› each time, so this is a loop inside a loop: O(n²). An ‹unordered_set› makes it roughly O(n).`),
make('Two sum', c`Write ‹bool hasPair(const std::vector<int>& v, int target)›: do two **different positions** add up to target? The test uses 200,000 numbers, so O(n²) will time out.`, {
start: c`#include <unordered_set>
#include <vector>

bool hasPair(const std::vector<int>& v, int target) {

}`,
sol: c`#include <unordered_set>
#include <vector>

bool hasPair(const std::vector<int>& v, int target) {
    std::unordered_set<int> seen;
    for (int x : v) {
        if (seen.contains(target - x)) return true;
        seen.insert(x);
    }
    return false;
}`, h: c`#include <iostream>
int main() { std::cout << hasPair({3, 9, 4}, 13) << hasPair({5, 1}, 10) << hasPair({5, 5}, 10) << hasPair({}, 0); std::vector<int> big(200000); for (int i = 0; i < 200000; i++) big[i] = i * 2; std::cout << hasPair(big, 399999); }`, tests: [['', '10100']], hints: [c`For each x, you need to have already seen ‹target - x›.`, c`Check first, insert second, so an element never pairs with itself.`] }),
]),

lesson('ranges', 'Pipelines', 'Ranges and views', [
say(c`**Views** chain steps together with ‹|›, like a water pipe with filters. They are **lazy**: nothing is computed until someone asks, and no temporary vectors are made. Switch the stages on and off:`),
viz('pipeline'),
run(c`#include <iostream>
#include <ranges>
#include <vector>

int main() {
    namespace vw = std::views;
    std::vector<int> v = {1, 2, 3, 4, 5, 6, 7, 8};

    auto evenSquares = v
        | vw::filter([](int x) { return x % 2 == 0; })
        | vw::transform([](int x) { return x * x; });
    for (int x : evenSquares) std::cout << x << " ";
    std::cout << "\n";

    for (int x : vw::iota(1) | vw::filter([](int n) { return n % 7 == 0; })
                             | vw::take(4))     // from an endless list!
        std::cout << x << " ";
}`),
order('First three odd numbers, tripled. Build the pipeline.', ['auto r = v', '  | vw::filter(isOdd)', '  | vw::take(3)', '  | vw::transform(triple);'], c`‹take› has to come after ‹filter›, otherwise you'd take three numbers and only then drop the evens. Transform goes last here because its line carries the semicolon.`),
make('Shouting initials', c`Write ‹std::string initials(const std::vector<std::string>& names)›. Skip empty strings, take each first letter and join them. Use a views pipeline.`, {
start: c`#include <ranges>
#include <string>
#include <vector>

std::string initials(const std::vector<std::string>& names) {
    std::string out;

    return out;
}`,
sol: c`#include <ranges>
#include <string>
#include <vector>

std::string initials(const std::vector<std::string>& names) {
    std::string out;
    for (char ch : names
            | std::views::filter([](const std::string& s) { return !s.empty(); })
            | std::views::transform([](const std::string& s) { return s[0]; }))
        out += ch;
    return out;
}`, h: c`#include <iostream>
int main() { std::cout << initials({"Rosa", "", "Ivan", "Bo"}) << initials({"", ""}) << '.'; }`, tests: [['', 'RIB.']], need: [['views', 'Use std::views in your answer.']], hints: [c`‹names | std::views::filter(…) | std::views::transform(…)› inside a range-for.`] }),
]),

lesson('generic-boss', 'Camp challenge: LRU cache', 'The interview legend', [
say(c`A **least recently used** cache keeps the last few things you touched and throws out whatever has been idle longest. Your browser and processor both use the idea.

The trick is two structures working together: a ‹std::list› in order of use, and an ‹unordered_map› from key to a **list iterator**. Both operations become O(1).

‹list.splice(list.begin(), list, it)› moves one node to the front without copying it, and all iterators stay valid.`),
make('LRU cache', c`Write ‹class LRU› with ‹LRU(int capacity)›, ‹int get(int key)› (returns -1 if missing) and ‹void put(int key, int value)›. Both count as a use. When full, putting a new key evicts the least recently used.`, { san: 1,
start: c`#include <list>
#include <unordered_map>
#include <utility>

class LRU {
    std::size_t cap_;
    std::list<std::pair<int, int>> items_;   // front = most recent
    std::unordered_map<int, std::list<std::pair<int, int>>::iterator> where_;
public:

};`,
sol: c`#include <list>
#include <unordered_map>
#include <utility>

class LRU {
    std::size_t cap_;
    std::list<std::pair<int, int>> items_;   // front = most recent
    std::unordered_map<int, std::list<std::pair<int, int>>::iterator> where_;
public:
    explicit LRU(int capacity) : cap_(capacity) {}
    int get(int key) {
        auto f = where_.find(key);
        if (f == where_.end()) return -1;
        items_.splice(items_.begin(), items_, f->second);
        return f->second->second;
    }
    void put(int key, int value) {
        if (auto f = where_.find(key); f != where_.end()) {
            f->second->second = value;
            items_.splice(items_.begin(), items_, f->second);
            return;
        }
        if (items_.size() == cap_) {
            where_.erase(items_.back().first);
            items_.pop_back();
        }
        items_.emplace_front(key, value);
        where_[key] = items_.begin();
    }
};`, h: c`#include <iostream>
int main() { LRU c(2); c.put(1, 10); c.put(2, 20); std::cout << c.get(1) << ' '; c.put(3, 30); std::cout << c.get(2) << ' ' << c.get(3) << ' '; c.put(1, 11); c.put(4, 40); std::cout << c.get(3) << ' ' << c.get(1) << ' ' << c.get(4); }`, tests: [['', '10 -1 30 -1 11 40']], hints: [c`‹get›: find in the map, splice the node to the front, return its value.`, c`‹put›: if the key exists, update and splice. Otherwise evict ‹items_.back()› when full, then ‹emplace_front›.`, c`When evicting, erase the key from the map **before** popping the list.`] }),
]),
]);
