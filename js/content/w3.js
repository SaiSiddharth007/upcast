world('collections', 'Backpack ridge', '#b5450b', 'Carry many things at once: lists, text, lookups and your own types.', [

lesson('vector', 'The stretchy list', 'std::vector, your default container', [
say(c`A ‹std::vector› holds any number of values of one type, side by side in memory. ‹push_back› adds to the end, ‹v[i]› reads position i (from 0) and ‹v.size()› counts.`),
run(c`#include <iostream>
#include <vector>

int main() {
    std::vector<int> peaks = {8849, 8611, 8586};
    peaks.push_back(8516);

    for (int p : peaks) {               // "for each p in peaks"
        std::cout << p << " ";
    }
    std::cout << "\nfirst " << peaks[0]
              << ", last " << peaks.back()
              << ", count " << peaks.size() << "\n";
}`),
say(c`How does it stretch? It keeps spare room. When that runs out it rents a bigger block, moves everything across and returns the old one. Add items and watch the **capacity**.`),
viz('vector'),
quiz(c`‹v› has 3 elements. What does ‹v[3]› do?`, ['Undefined behaviour: it reads past the end', 'Returns 0', 'Always throws an exception', 'Adds a fourth element'], c`Valid positions are 0, 1, 2. ‹v[3]› isn't checked. ‹v.at(3)› is checked and throws, which is handy while you're learning.`),
bug('This removes trailing zeros, but crashes on some inputs. Which line is careless?', c`#include <vector>

void trim(std::vector<int>& v) {
    while (v.back() == 0) {
        v.pop_back();
    }
}`, 4, c`If every element is 0 the vector becomes empty, and ‹back()› on an empty vector is undefined. Check ‹!v.empty() &&› first.`),
make('Highest and average', c`Read numbers until the input ends (there's at least one). Print the largest, then the average as a decimal, separated by a space.`, {
start: c`#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    int x{};
    while (std::cin >> x) v.push_back(x);

}`,
sol: c`#include <iostream>
#include <vector>

int main() {
    std::vector<int> v;
    int x{};
    while (std::cin >> x) v.push_back(x);
    int best = v[0];
    double sum = 0;
    for (int n : v) {
        if (n > best) best = n;
        sum += n;
    }
    std::cout << best << " " << sum / v.size() << "\n";
}`, tests: [['3 9 6', '9 6'], ['-5 -2', '-2 -3.5']], hints: [c`Start "best" at ‹v[0]›, not 0, or negative numbers will catch you out.`, c`Make the sum a ‹double› to avoid integer division.`] }),
]),

lesson('strings', 'Text is a list too', 'std::string inside and out', [
say(c`A ‹std::string› behaves like a vector of characters: index it, loop over it, ask its ‹size()›. It also has text tricks such as ‹+›, ‹find› and ‹substr›.`),
run(c`#include <cctype>
#include <iostream>
#include <string>

int main() {
    std::string s = "base camp";
    s += " seven";
    std::cout << s.size() << "\n";
    std::cout << s.substr(0, 4) << "\n";      // from 0, take 4
    std::cout << s.find("camp") << "\n";      // where it starts

    for (char& ch : s) ch = std::toupper(static_cast<unsigned char>(ch));
    std::cout << s << "\n";
}`, { note: c`The ‹&› in ‹char& ch› means "the real letter, not a copy". Remove it and see what changes.` }),
guess(c`#include <iostream>
#include <string>

int main() {
    std::string s = "stone";
    std::swap(s[0], s[4]);
    std::cout << s << char(s[1] + 1);
}`, 'etonsu', c`Swapping ends gives "etons". Characters are small numbers underneath, so ‹'t' + 1› is ‹'u'›.`),
make('Caesar cipher', c`Write ‹std::string shift(std::string s, int k)› that moves each lowercase letter ‹k› places along (0 to 25), wrapping z round to a. Leave everything else alone.`, {
start: c`#include <string>

std::string shift(std::string s, int k) {

    return s;
}`,
sol: c`#include <string>

std::string shift(std::string s, int k) {
    for (char& ch : s)
        if (ch >= 'a' && ch <= 'z')
            ch = 'a' + (ch - 'a' + k) % 26;
    return s;
}`, h: c`#include <iostream>
int main() { std::cout << shift("hello, xyz!", 3) << '|' << shift(shift("round trip", 10), 16); }`, tests: [['', 'khoor, abc!|round trip']], hints: [c`‹ch - 'a'› turns a letter into 0 to 25.`, c`Add k, take ‹% 26› to wrap, then add ‹'a'› back.`] }),
]),

lesson('maps', 'Look it up', 'map, unordered_map and set', [
say(c`A **map** stores pairs: a key and its value. Ask for a key, get the value. A **set** stores only keys, with no duplicates.

‹std::map› keeps keys sorted. ‹std::unordered_map› uses a **hash** to jump almost straight to the answer. Add some words and see which bucket each lands in.`),
viz('hash'),
run(c`#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> height = {{"K2", 8611}, {"Fuji", 3776}};
    height["Denali"] = 6190;

    if (height.contains("K2")) std::cout << "K2 is in\n";

    for (const auto& [name, metres] : height) {   // unpack each pair
        std::cout << name << ": " << metres << "\n";
    }
}`, { note: 'They come out in alphabetical order, not the order you added them.' }),
bug('This should only look, yet the map grows every time it runs. Which line does it?', c`#include <map>
#include <string>

bool isKnown(std::map<std::string, int>& ages, std::string who) {
    if (ages[who] > 0) {
        return true;
    }
    return false;
}`, 5, c`‹map[key]› **creates** a missing key with a zero value. Use ‹contains› or ‹find› when you only want to look.`),
sorter('Pick the right container for each job.', ['vector', 'map', 'set'], [['Scores in the order played', 0], ['Phone book by name', 1], ['Unique visitors', 2], ['Word → how often it appears', 1], ['Pixels in a row', 0], ['Which seats are taken', 2]], c`Ordered positions: vector. Look up by key: map. Only "is it there?": set.`),
make('First repeat', c`Read words. Print the first word that has **already appeared**, or ‹none›.`, {
start: c`#include <iostream>
#include <set>
#include <string>

int main() {
    std::set<std::string> seen;
    std::string w;

}`,
sol: c`#include <iostream>
#include <set>
#include <string>

int main() {
    std::set<std::string> seen;
    std::string w;
    while (std::cin >> w) {
        if (seen.contains(w)) {
            std::cout << w << "\n";
            return 0;
        }
        seen.insert(w);
    }
    std::cout << "none\n";
}`, tests: [['up down up down', 'up'], ['a b c', 'none'], ['go stop wait stop go', 'stop']], hints: [c`For each word: already in ‹seen›? Print it and ‹return 0;›. Otherwise insert it.`] }),
]),

lesson('structs', 'Design your own type', 'struct and enum class', [
say(c`A ‹struct› bundles related values into a new type, so a climber travels through your program as one thing. An ‹enum class› is a type with a short fixed list of named values.`),
run(c`#include <iostream>
#include <string>
#include <vector>

enum class Level { Novice, Expert };

struct Climber {
    std::string name;
    int summits = 0;                 // default value
    Level level = Level::Novice;
};

int main() {
    std::vector<Climber> team = {
        {"Junko", 7, Level::Expert},
        {.name = "Amp"},             // the rest use defaults
    };
    team[1].summits++;
    for (const Climber& c : team)
        std::cout << c.name << " " << c.summits
                  << (c.level == Level::Expert ? " expert" : " novice") << "\n";
}`),
fill('Finish the struct and use it.', c`#include <iostream>
▢ Point { int x = 0; int y = 0; }▢
int main() {
    Point p{.x = 3};
    std::cout << p▢x << p.y;
}`, ['struct', ';', '.'], ['enum', '::', ','], c`The semicolon after the closing brace is easy to forget. A dot reaches inside an object.`),
quiz(c`Why ‹enum class Level› rather than an int where 0 is novice?`, ['Names instead of magic numbers, and the compiler rejects mix-ups', 'It is faster', 'It uses no memory', 'An int cannot hold 0'], c`You can't accidentally pass a temperature where a ‹Level› belongs. Good types turn mistakes into compile errors.`),
make('Closest to camp', c`Given ‹struct Point { int x, y; };›, write ‹Point nearest(const std::vector<Point>& ps)› returning the point closest to (0, 0). The list isn't empty. On a tie, keep the earliest.`, {
start: c`#include <vector>

struct Point { int x, y; };

Point nearest(const std::vector<Point>& ps) {

}`,
sol: c`#include <vector>

struct Point { int x, y; };

Point nearest(const std::vector<Point>& ps) {
    Point best = ps[0];
    for (const Point& p : ps)
        if (p.x * p.x + p.y * p.y < best.x * best.x + best.y * best.y)
            best = p;
    return best;
}`, h: c`#include <iostream>
int main() { auto a = nearest({{3,4},{-1,2},{2,-1}}); auto b = nearest({{9,9}}); std::cout << a.x << ',' << a.y << ' ' << b.x << ',' << b.y; }`, tests: [['', '-1,2 9,9']], hints: [c`Compare squared distances: ‹x*x + y*y›. No square root needed.`] }),
]),

lesson('collections-boss', 'Camp challenge: word counter', 'Read, count, report', [
say(c`Counting things is half of all programming. This is the engine behind search indexes, trending topics and spell-checkers.

One gift from ‹map›: a missing key starts at zero, so ‹count[word]++› just works.`),
make('Word counter', c`Read words until input ends. Print each distinct word with its count, in alphabetical order, one per line as ‹word count›. Then print ‹top: word›, the most frequent word. On a tie, the alphabetically first one wins.`, {
start: c`#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> count;

}`,
sol: c`#include <iostream>
#include <map>
#include <string>

int main() {
    std::map<std::string, int> count;
    std::string w, top;
    while (std::cin >> w) count[w]++;
    int best = 0;
    for (const auto& [word, n] : count) {
        std::cout << word << " " << n << "\n";
        if (n > best) { best = n; top = word; }
    }
    std::cout << "top: " << top << "\n";
}`, tests: [['the cat the dog a cat the', 'a 1\ncat 2\ndog 1\nthe 3\ntop: the'], ['b a b a', 'a 2\nb 2\ntop: a']], hints: [c`‹std::map› already loops in alphabetical order.`, c`While printing, remember the best so far. A strict ‹>› keeps the earlier word on ties.`] }),
]),
]);
