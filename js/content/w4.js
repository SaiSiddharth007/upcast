world('memory', 'Memory ravine', '#33307f', 'The part everyone fears. See the boxes and arrows and it stops being scary.', [

lesson('pointers', 'Addresses and arrows', 'What a pointer really is', [
say(c`Memory is one long street of numbered houses. Every variable lives at an **address**.

A **pointer** is a variable that holds an address. ‹&x› asks "where does x live?" and ‹*p› means "go to that address". Drive one yourself:`),
viz('pointer'),
trace('Changing x without saying x', c`int x = 5;
int y = 8;
int* p = &x;
*p = 50;
p = &y;
*p += 1;
std::cout << x << " " << y;`, [
{ l: 1, s: { main: { x: 5 } }, n: 'An ordinary box.' }, { l: 2, s: { main: { x: 5, y: 8 } }, n: 'Another.' }, { l: 3, s: { main: { x: 5, y: 8, p: '@main.x' } }, n: "p holds x's address. We draw that as an arrow." },
{ l: 4, s: { main: { x: 50, y: 8, p: '@main.x' } }, n: 'Follow the arrow and write 50. x changes!' }, { l: 5, s: { main: { x: 50, y: 8, p: '@main.y' } }, n: 'No star: this moves the arrow itself.' },
{ l: 6, s: { main: { x: 50, y: 9, p: '@main.y' } }, n: 'Follow it again. Now y changes.' }, { l: 7, o: '50 9', n: 'With a star: the target. Without: the arrow.' }]),
guess(c`#include <iostream>

int main() {
    int a = 1, b = 2;
    int* p = &a;
    int* q = &b;
    *p = *q;
    q = p;
    *q = 7;
    std::cout << a << b;
}`, '72', c`‹*p = *q› copies 2 into a. Then q points at a as well, and writing 7 through q changes a. b was never touched.`),
quiz(c`What does ‹nullptr› mean?`, ['"Points at nothing". Following it is a bug', 'A pointer to zero', 'A deleted variable', 'An empty string'], c`Check ‹if (p)› before following a pointer that may be null. Following a null one usually crashes.`),
make('Swap by address', c`Write ‹void swapInts(int* a, int* b)› that exchanges the two values it points to. No ‹std::swap›!`, {
start: c`void swapInts(int* a, int* b) {

}`,
sol: c`void swapInts(int* a, int* b) {
    int t = *a;
    *a = *b;
    *b = t;
}`, h: c`#include <iostream>
int main() { int x = 3, y = 8; swapInts(&x, &y); std::cout << x << ' ' << y; swapInts(&x, &x); std::cout << ' ' << x; }`, tests: [['', '8 3 8']], need: [['^(?![\\s\\S]*std::swap)', 'Do it by hand, without std::swap.']], hints: [c`You need a temporary box: ‹int t = *a;›`, c`All three lines use stars, because you want the values, not the arrows.`] }),
]),

lesson('references', 'A second name', 'References, const and how to pass things', [
say(c`A **reference** (‹int&›) is another name for an existing variable. No stars, never null, and it can't be re-aimed.

The main use is passing arguments. Copying a big vector into a function is slow, and changes to a copy are lost.`),
trace('Three ways to pass', c`void f(int copy, int& ref, const int& peek) {
    copy = 0;
    ref = 0;
}
int main() {
    int a = 1, b = 2, c = 3;
    f(a, b, c);
    std::cout << a << b << c;
}`, [
{ l: 6, s: { main: { a: 1, b: 2, c: 3 } }, n: 'Three boxes.' }, { l: 1, s: { main: { a: 1, b: 2, c: 3 }, f: { copy: 1, ref: '@main.b', peek: '@main.c' } }, n: 'copy is a new box. ref and peek lead back to main.' },
{ l: 2, s: { main: { a: 1, b: 2, c: 3 }, f: { copy: 0, ref: '@main.b', peek: '@main.c' } }, n: 'Only the copy changes.' }, { l: 3, s: { main: { a: 1, b: 0, c: 3 }, f: { copy: 0, ref: '@main.b', peek: '@main.c' } }, n: "This writes to main's b." },
{ l: 8, s: { main: { a: 1, b: 0, c: 3 } }, o: '103', n: 'peek is const, so trying to change it would not compile.' }]),
sorter('How should each function take its argument?', ['by value', 'const T&', 'T&'], [['Print a long string', 1], ['Double an int and return it', 0], ['Sort a vector in place', 2], ['Sum a huge vector', 1], ['Is this char a vowel?', 0], ['Add an item to my list', 2]], c`Small and cheap: by value. Big and only read: ‹const T&›. To be modified: ‹T&›.`),
bug('This function hands back something that no longer exists. Which line?', c`#include <string>

const std::string& greet(std::string name) {
    std::string msg = "Hi " + name;
    return msg;
}`, 5, c`‹msg› is destroyed when the function ends, so the reference points at rubble: a **dangling reference**. Return ‹std::string› by value. The compiler makes that cheap.`),
make('Clamp them all', c`Write ‹void clampAll(…)› that takes a ‹std::vector<int>›, a low and a high, and changes the caller's vector so every value lies between low and high.`, {
start: c`#include <vector>

void clampAll(std::vector<int> v, int lo, int hi) {

}`,
sol: c`#include <vector>

void clampAll(std::vector<int>& v, int lo, int hi) {
    for (int& x : v) {
        if (x < lo) x = lo;
        if (x > hi) x = hi;
    }
}`, h: c`#include <iostream>
int main() { std::vector<int> v{-5, 3, 99, 10}; clampAll(v, 0, 10); for (int x : v) std::cout << x << ' '; }`, tests: [['', '0 3 10 10']], hints: [c`Two ‹&›s are missing: one on the parameter, one in the loop.`] }),
]),

lesson('heap', 'Stack and heap', 'new, delete and who cleans up', [
say(c`Local variables live on the **stack** and vanish at the closing brace. Sometimes data must outlive a function or be sized at run time. That lives on the **heap**: ‹new› rents space and ‹delete› gives it back.

Forget the second part and you have a **memory leak**.`),
trace('Rent, use, return', c`int* make() {
    int* p = new int(42);
    return p;
}
int main() {
    int* q = make();
    *q += 1;
    delete q;
    q = nullptr;
}`, [
{ l: 6, s: { main: {} }, n: 'Call make().' }, { l: 2, s: { main: {}, make: { p: '@box' } }, h: { box: 42 }, n: 'A box on the heap, with an arrow to it from the stack.' },
{ l: 3, s: { main: { q: '@box' } }, n: "make's frame is gone. The heap box survives." }, { l: 7, h: { box: 43 }, n: 'Use it through the pointer.' },
{ l: 8, s: { main: { q: 'dangling!' } }, h: {}, n: 'The box is returned. q still holds the old address, which is dangerous.' }, { l: 9, s: { main: { q: 'nullptr' } }, n: 'Now q honestly points at nothing.' }]),
say(c`Below is a broken program with the **sanitizers** switched on. They are detectives built into the compiler. Run it and read the report, then fix the bug.`),
run(c`#include <iostream>

int main() {
    int* scores = new int[3]{10, 20, 30};
    delete[] scores;
    std::cout << scores[1] << "\n";   // too late!
}`, { san: 1, crash: 1, note: 'Heap-use-after-free: the most exploited kind of bug in the world. In real projects, always test with sanitizers on.' }),
sorter('What goes wrong?', ['leak', 'use after free', 'fine'], [['new, never delete', 0], ['delete p; then *p', 1], ['std::vector goes out of scope', 2], ['p = new int; p = new int;', 0], ['Return a pointer to a local', 1], ['new, use, delete', 2]], c`‹std::vector› does its own ‹new› and ‹delete›. In modern C++ you rarely write either yourself.`),
quiz(c`You wrote ‹new int[10]›. How do you release it?`, ['delete[] p;', 'delete p;', 'free(p);', 'p = nullptr;'], c`The forms must match: ‹new› with ‹delete›, ‹new[]› with ‹delete[]›. Better still, use a vector.`),
make('Stop the leak', c`This program is right but leaks. Fix it so the sanitizer stays quiet. The output must stay ‹60›.`, { san: 1,
start: c`#include <iostream>

int sum(int n) {
    int* data = new int[n];
    for (int i = 0; i < n; i++) data[i] = (i + 1) * 10;
    int total = 0;
    for (int i = 0; i < n; i++) total += data[i];
    return total;
}

int main() { std::cout << sum(3); }`,
sol: c`#include <iostream>
#include <vector>

int sum(int n) {
    std::vector<int> data(n);
    for (int i = 0; i < n; i++) data[i] = (i + 1) * 10;
    int total = 0;
    for (int i = 0; i < n; i++) total += data[i];
    return total;
}

int main() { std::cout << sum(3); }`, tests: [['', '60']], hints: [c`Either ‹delete[] data;› before returning, or swap the array for a ‹std::vector<int> data(n);›.`] }),
]),

lesson('arrays', 'Walking through memory', 'Arrays, pointer arithmetic and span', [
say(c`Elements of an array sit side by side, so a pointer can walk. ‹p + 1› means "the next element", however many bytes that is. In fact ‹a[i]› is just shorthand for ‹*(a + i)›.`),
run(c`#include <array>
#include <iostream>
#include <span>

int sum(std::span<const int> s) {        // a view: pointer + length
    int t = 0;
    for (int x : s) t += x;
    return t;
}

int main() {
    std::array<int, 5> a = {1, 2, 3, 4, 5};
    int* p = a.data();
    std::cout << *p << " " << *(p + 2) << " " << p[4] << "\n";
    std::cout << sum(a) << "\n";
    std::cout << sum(std::span(a).subspan(1, 3)) << "\n";
}`, { note: c`‹std::span› accepts arrays and vectors alike, copies nothing and knows its own length.` }),
guess(c`#include <iostream>

int main() {
    int a[] = {10, 20, 30, 40};
    int* p = a + 1;
    p += 2;
    std::cout << *p << " " << *(p - 1) << " " << (p - a);
}`, '40 30 3', c`Start at index 1, move 2 to reach index 3. Subtracting pointers gives the distance in elements.`),
quiz(c`Ranges in C++ are written ‹[begin, end)›. What does ‹end› point at?`, ['One past the last element', 'The last element', 'nullptr', 'The first element'], c`"Half-open" ranges make the size simply ‹end - begin›, and an empty range is ‹begin == end›. Never follow ‹end› itself.`),
make('Reverse with two pointers', c`Write ‹void reverse(int* first, int* last)› that reverses the values in ‹[first, last)› in place, where ‹last› is one past the end.`, { san: 1,
start: c`void reverse(int* first, int* last) {

}`,
sol: c`void reverse(int* first, int* last) {
    while (first < last) {
        --last;
        int t = *first;
        *first = *last;
        *last = t;
        ++first;
    }
}`, h: c`#include <iostream>
int main() { int a[] = {1,2,3,4,5}; reverse(a, a + 5); for (int x : a) std::cout << x; int b[] = {1,2,3,4}; reverse(b, b + 4); for (int x : b) std::cout << x; reverse(b, b); std::cout << b[0]; }`, tests: [['', '5432143214']], hints: [c`Walk inwards from both ends, swapping as you go.`, c`‹last› starts one too far, so step it back **before** using it.`] }),
]),

lesson('ub', 'Here be dragons', 'Undefined behaviour, and how to hunt it', [
say(c`Some mistakes have **undefined behaviour**: the language makes no promise at all. The program may crash, print nonsense, or work perfectly until launch day. The compiler assumes you never do these things, and optimises on that basis.`),
sorter('Defined or a dragon?', ['well defined', 'undefined'], [['Overflowing an int', 1], ['Overflowing an unsigned', 0], ['Reading v[v.size()]', 1], ['v.at(99) on a small vector', 0], ['Reading an uninitialised int', 1], ['5 / 2', 0], ['Following nullptr', 1], ['Dividing an int by 0', 1]], c`Unsigned numbers wrap by definition. Signed overflow is undefined. ‹at()› throws a proper exception.`),
run(c`#include <iostream>
#include <limits>

int main() {
    int big = std::numeric_limits<int>::max();
    std::cout << "about to add one...\n";
    big = big + 1;
    std::cout << big << "\n";
}`, { san: 1, note: 'It seems to work, but the sanitizer report tells the truth.' }),
bug('Removing evens while looping. Which line sets the trap?', c`#include <vector>

void dropEvens(std::vector<int>& v) {
    for (auto it = v.begin(); it != v.end(); ++it) {
        if (*it % 2 == 0) {
            v.erase(it);
        }
    }
}`, 6, c`‹erase› **invalidates** ‹it›, and the loop then steps an invalid iterator. Use ‹it = v.erase(it)› with care, or simply ‹std::erase_if(v, …)›.`),
make('Slay the dragons', c`This function should return the largest gap between neighbours, or 0 when there are fewer than two values. It has two bugs. Fix both.`, { san: 1,
start: c`#include <vector>

int biggestGap(const std::vector<int>& v) {
    int best;
    for (std::size_t i = 0; i < v.size(); i++) {
        int gap = v[i + 1] - v[i];
        if (gap < 0) gap = -gap;
        if (gap > best) best = gap;
    }
    return best;
}`,
sol: c`#include <vector>

int biggestGap(const std::vector<int>& v) {
    int best = 0;
    for (std::size_t i = 0; i + 1 < v.size(); i++) {
        int gap = v[i + 1] - v[i];
        if (gap < 0) gap = -gap;
        if (gap > best) best = gap;
    }
    return best;
}`, h: c`#include <iostream>
int main() { std::cout << biggestGap({1, 4, 2, 9}) << ' ' << biggestGap({5}) << ' ' << biggestGap({}) << ' ' << biggestGap({10, 1}); }`, tests: [['', '7 0 0 9']], hints: [c`What is ‹best› before the first comparison?`, c`Why ‹i + 1 < v.size()› and not ‹i < v.size() - 1›? Sizes are unsigned, so 0 - 1 is enormous.`] }),
]),

lesson('memory-boss', 'Camp challenge: linked list', 'Build a data structure from raw pointers', [
say(c`A **linked list** scatters its nodes around the heap. Each one holds a value and an arrow to the next. Inserting is only a matter of re-aiming arrows.`),
viz('list'),
order('Insert a new node at the front. Order matters!', ['Node* n = new Node{value};', 'n->next = head;', 'head = n;'], c`Aim the new node at the old head **first**. Move head first and you lose the rest of the list. ‹n->next› is short for ‹(*n).next›.`),
make('Reverse a linked list', c`The classic interview question. Write ‹Node* reverse(Node* head)› that flips every arrow and returns the new head. Don't create nodes.`, { san: 1,
start: c`struct Node {
    int value;
    Node* next = nullptr;
};

Node* reverse(Node* head) {

}`,
sol: c`struct Node {
    int value;
    Node* next = nullptr;
};

Node* reverse(Node* head) {
    Node* prev = nullptr;
    while (head) {
        Node* next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}`, h: c`#include <iostream>
int main() { Node c{3}, b{2, &c}, a{1, &b}; for (Node* n = reverse(&a); n; n = n->next) std::cout << n->value; Node one{9}; std::cout << reverse(&one)->value << (reverse(nullptr) == nullptr); }`, tests: [['', '32191']], hints: [c`Keep three arrows: ‹prev›, ‹head› and the saved ‹next›.`, c`In the loop: save next, aim ‹head->next› at prev, then shuffle prev and head along.`] }),
]),
]);
