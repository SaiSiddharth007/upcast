world('objects', 'Object pass', '#a3202a', 'Types that look after themselves: classes, lifetimes, ownership and moving.', [

lesson('classes', 'Keeping promises', 'Classes, private data and member functions', [
say(c`A struct lets anyone change anything. A **class** can keep its data ‹private› and offer a few safe actions, so it's never in a nonsense state. That promise is called an **invariant**.`),
run(c`#include <iostream>

class Oxygen {
public:
    explicit Oxygen(int percent) : level_{percent} {}   // constructor

    void breathe(int amount) {
        level_ = amount > level_ ? 0 : level_ - amount; // never below 0
    }
    int  level() const { return level_; }               // const: only looks
    bool low()   const { return level_ < 20; }

private:
    int level_;
};

int main() {
    Oxygen tank{50};
    tank.breathe(35);
    std::cout << tank.level() << (tank.low() ? " LOW\n" : " ok\n");
    tank.breathe(500);
    std::cout << tank.level() << "\n";
}`, { note: c`Try ‹tank.level_ = 900;› in main. The compiler guards the door.` }),
quiz(c`What does the ‹const› in ‹int level() const› promise?`, ['Calling it will not change the object', 'It always returns the same number', 'It can only be called once', 'The result cannot be stored'], c`Which means you can call it on a ‹const Oxygen&›. Mark every function that only looks as const.`),
fill('Finish the class.', c`#include <iostream>
class Counter {
▢:
    void tick() { ++n_; }
    int count() ▢ { return n_; }
▢:
    int n_ = 0;
};
int main() { Counter k; k.tick(); std::cout << k.count(); }`, ['public', 'const', 'private'], ['void', 'static'], c`Public actions first, private data at the bottom. A trailing underscore is a common style for private members.`),
make('Bank account', c`Write class ‹Account›, starting at 0. ‹void deposit(int)› ignores amounts that aren't positive. ‹bool withdraw(int)› refuses (returns false, changes nothing) if the amount isn't positive or exceeds the balance. ‹int balance() const› reports it.`, {
start: c`class Account {
public:

private:
    int balance_ = 0;
};`,
sol: c`class Account {
public:
    void deposit(int n) { if (n > 0) balance_ += n; }
    bool withdraw(int n) {
        if (n <= 0 || n > balance_) return false;
        balance_ -= n;
        return true;
    }
    int balance() const { return balance_; }
private:
    int balance_ = 0;
};`, h: c`#include <iostream>
int main() { Account a; a.deposit(100); a.deposit(-50); std::cout << a.withdraw(30) << a.withdraw(71) << a.withdraw(-5) << ' '; const Account& r = a; std::cout << r.balance(); }`, tests: [['', '100 70']], hints: [c`Refuse first, then act: ‹if (n <= 0 || n > balance_) return false;›`] }),
]),

lesson('raii', 'Cleaning up by itself', 'Destructors and RAII, the best idea in C++', [
say(c`A **constructor** runs when an object is born. A **destructor**, written ‹~Name()›, runs when it dies, automatically, at the closing brace, **however** you leave: normal exit, early return or exception.

So give every resource an owner: the constructor acquires, the destructor releases. This is **RAII**, and it's why good C++ needs no garbage collector. Open scopes, create objects, then leave.`),
viz('raii'),
run(c`#include <iostream>
#include <string>

struct Tent {
    std::string name;
    explicit Tent(std::string n) : name{n} { std::cout << "pitch " << name << "\n"; }
    ~Tent() { std::cout << "pack " << name << "\n"; }
};

int main() {
    Tent a{"red"};
    {
        Tent b{"blue"};
        std::cout << "zzz\n";
    }                       // blue is packed here
    Tent c{"green"};
}                           // green, then red`),
guess(c`#include <iostream>

struct T {
    char c;
    ~T() { std::cout << c; }
};
void f(bool early) {
    T a{'a'};
    if (early) return;
    T b{'b'};
}
int main() { f(true); f(false); }`, 'aba', c`The early return destroys only a. The second call destroys in **reverse** order of creation: b, then a.`),
make('Lap timer', c`Write a struct ‹Guard› that takes an ‹int&› in its constructor, adds 1 to it, and subtracts 1 in its destructor, so the number always shows how many guards are alive.`, {
start: c`struct Guard {

};`,
sol: c`struct Guard {
    int& n;
    explicit Guard(int& x) : n{x} { ++n; }
    ~Guard() { --n; }
};`, h: c`#include <iostream>
int main() { int n = 0; { Guard a{n}; { Guard b{n}; std::cout << n; } std::cout << n; } std::cout << n; }`, tests: [['', '210']], hints: [c`Store a reference member: ‹int& n;› and set it with ‹: n{x}›.`] }),
]),

lesson('operators', 'Types that feel built in', 'Operator overloading', [
say(c`You can teach ‹+›, ‹==› and even ‹<<› to work with your own types. They're just functions with special names. Do it when the meaning is obvious, and resist when it isn't.`),
run(c`#include <compare>
#include <iostream>

struct Vec {
    double x{}, y{};
    Vec& operator+=(const Vec& o) { x += o.x; y += o.y; return *this; }
    auto operator<=>(const Vec&) const = default;   // == != < > for free
};
Vec operator+(Vec a, const Vec& b) { return a += b; }
Vec operator*(Vec v, double k)     { return {v.x * k, v.y * k}; }
std::ostream& operator<<(std::ostream& os, const Vec& v) {
    return os << "(" << v.x << ", " << v.y << ")";
}

int main() {
    Vec pos{1, 2}, wind{0.5, -1};
    std::cout << pos + wind * 2 << "\n";
    std::cout << std::boolalpha << (pos == Vec{1, 2}) << "\n";
}`),
quiz(c`Why does ‹operator<<› return the stream?`, [c`So calls can be chained: cout << a << b`, 'To save memory', 'Because void is not allowed', 'To flush the output'], c`‹cout << a << b› is ‹(cout << a) << b›, so the first part has to hand the stream back.`),
make('Fractions', c`Write ‹struct Fraction { int n, d; }› (d is always positive) with ‹operator+›, ‹operator==› (1/2 equals 2/4) and ‹operator<<› printing in lowest terms as ‹n/d›. ‹std::gcd› lives in ‹<numeric>›.`, {
start: c`#include <iostream>
#include <numeric>

struct Fraction { int n, d; };
`,
sol: c`#include <iostream>
#include <numeric>

struct Fraction { int n, d; };

Fraction operator+(Fraction a, Fraction b) { return {a.n * b.d + b.n * a.d, a.d * b.d}; }
bool operator==(Fraction a, Fraction b) { return a.n * b.d == b.n * a.d; }
std::ostream& operator<<(std::ostream& os, Fraction f) {
    int g = std::gcd(f.n, f.d);
    return os << f.n / g << '/' << f.d / g;
}`, h: c`
int main() { Fraction a{1,2}, b{1,6}; std::cout << a + b << ' ' << (a == Fraction{2,4}) << (a == b) << ' ' << Fraction{6,8}; }`, tests: [['', '2/3 10 3/4']], hints: [c`a/b + c/d is (a·d + c·b) / (b·d).`, c`Compare by cross-multiplying. In ‹<<›, divide both parts by their gcd.`] }),
]),

lesson('virtual', 'One call, many shapes', 'Inheritance and virtual functions', [
say(c`A **derived** class is a kind of its **base**. When a function is ‹virtual›, a call through a base reference runs the version belonging to the **actual object**, chosen at run time.

Each object quietly carries a pointer to a table of its functions. Pick a creature and make the call:`),
viz('vtable'),
run(c`#include <iostream>
#include <memory>
#include <vector>

struct Animal {
    virtual ~Animal() = default;                 // always, in a base class
    virtual void speak() const = 0;              // "= 0": must be provided
};
struct Yak  : Animal { void speak() const override { std::cout << "Grunt\n"; } };
struct Pika : Animal { void speak() const override { std::cout << "Eep!\n"; } };

int main() {
    std::vector<std::unique_ptr<Animal>> herd;
    herd.push_back(std::make_unique<Yak>());
    herd.push_back(std::make_unique<Pika>());
    for (const auto& a : herd) a->speak();
}`, { note: c`Converting a Yak pointer to an Animal pointer is called an **upcast**. That's where this site gets its name.` }),
guess(c`#include <iostream>

struct Base {
    virtual void a() { std::cout << "Ba "; }
    void b()         { std::cout << "Bb "; }
    virtual ~Base() = default;
};
struct Derived : Base {
    void a() override { std::cout << "Da "; }
    void b()          { std::cout << "Db "; }
};
int main() {
    Derived d;
    Base& r = d;
    r.a();
    r.b();
}`, 'Da Bb', c`‹a› is virtual, so the real type decides. ‹b› isn't, so the type of the **reference** decides.`),
bug('Deleting a Dog through an Animal pointer is undefined here. Which line needs one more word?', c`struct Animal {
    ~Animal() {}
    virtual void speak() {}
};
struct Dog : Animal {
    int* toys = new int[5];
    ~Dog() { delete[] toys; }
};`, 2, c`Without a ‹virtual› destructor in the base, ‹~Dog› never runs. The rule: any virtual function means a virtual destructor.`),
make('Shapes', c`Make an abstract ‹Shape› with ‹virtual double area() const›, then ‹Rect(w, h)› and ‹Square(s)› (a Square is a Rect). Finally ‹double total(const std::vector<std::unique_ptr<Shape>>&)› adds up the areas.`, {
start: c`#include <memory>
#include <vector>

struct Shape {
    virtual ~Shape() = default;

};
`,
sol: c`#include <memory>
#include <vector>

struct Shape {
    virtual ~Shape() = default;
    virtual double area() const = 0;
};
struct Rect : Shape {
    double w, h;
    Rect(double w, double h) : w{w}, h{h} {}
    double area() const override { return w * h; }
};
struct Square : Rect {
    explicit Square(double s) : Rect{s, s} {}
};
double total(const std::vector<std::unique_ptr<Shape>>& v) {
    double t = 0;
    for (const auto& s : v) t += s->area();
    return t;
}`, h: c`#include <iostream>
#include <type_traits>
int main() { std::vector<std::unique_ptr<Shape>> v; v.push_back(std::make_unique<Rect>(2, 3.5)); v.push_back(std::make_unique<Square>(4)); std::cout << total(v) << ' ' << std::is_abstract_v<Shape>; }`, tests: [['', '23 1']], hints: [c`‹= 0› makes ‹area› pure virtual and Shape abstract.`, c`‹struct Square : Rect { explicit Square(double s) : Rect{s, s} {} };›`] }),
]),

lesson('smart', 'Pointers that tidy up', 'unique_ptr, shared_ptr and weak_ptr', [
say(c`A **smart pointer** is RAII for heap objects. Choose by asking who owns it:

‹std::unique_ptr›: exactly one owner. It's free and should be your default.
‹std::shared_ptr›: many owners. The object dies when the last one leaves.
‹std::weak_ptr›: an observer that doesn't keep it alive.`),
viz('owner'),
run(c`#include <iostream>
#include <memory>

struct Rope { ~Rope() { std::cout << "rope coiled\n"; } };

int main() {
    auto mine = std::make_unique<Rope>();
    // auto copy = mine;              // won't compile: only one owner
    auto yours = std::move(mine);     // hand it over
    std::cout << (mine ? "mine" : "handed over") << "\n";

    auto a = std::make_shared<int>(7);
    auto b = a;
    std::cout << *b << " has " << a.use_count() << " owners\n";
}`),
quiz('Two objects hold a shared_ptr to each other, and everyone else lets go. What happens?', ['Neither is ever freed: a leak', 'Both are freed', 'The program crashes', 'The compiler reports it'], c`Each keeps the other's count at 1. Break the **cycle** by making one direction a ‹weak_ptr›, for instance child to parent.`),
make('A tree that owns itself', c`Using ‹struct Node { int v; std::unique_ptr<Node> left, right; };›, write ‹void insert(std::unique_ptr<Node>& root, int v)› for a binary search tree (smaller goes left, others right) and ‹int depth(const std::unique_ptr<Node>& root)›, where empty is 0.`, { san: 1,
start: c`#include <algorithm>
#include <memory>

struct Node {
    int v;
    std::unique_ptr<Node> left, right;
};
`,
sol: c`#include <algorithm>
#include <memory>

struct Node {
    int v;
    std::unique_ptr<Node> left, right;
};

void insert(std::unique_ptr<Node>& root, int v) {
    if (!root) root = std::make_unique<Node>(v);
    else insert(v < root->v ? root->left : root->right, v);
}
int depth(const std::unique_ptr<Node>& root) {
    return root ? 1 + std::max(depth(root->left), depth(root->right)) : 0;
}`, h: c`#include <iostream>
int main() { std::unique_ptr<Node> r; std::cout << depth(r); for (int v : {5, 2, 8, 1, 3, 0}) insert(r, v); std::cout << depth(r) << r->left->right->v << r->right->v; }`, tests: [['', '0438']], hints: [c`Passing the unique_ptr **by reference** lets you fill an empty slot directly.`, c`Empty: ‹root = std::make_unique<Node>(v)›. Otherwise recurse left or right.`] }),
]),

lesson('move', 'Move, don\'t copy', 'Move semantics and the rule of five', [
say(c`Copying a million-element vector means a million copies. **Moving** just hands over the pointer to the data and leaves the source empty. Try both:`),
viz('move'),
say(c`A move happens automatically from temporaries and returned locals. ‹std::move(x)› doesn't move anything by itself. It's you saying "I'm done with x, feel free to raid it".

If your class manages a resource by hand it needs five functions: destructor, copy constructor, copy assignment, move constructor, move assignment. That's the **rule of five**. If its members are vectors, strings and smart pointers it needs none: the **rule of zero**. Aim for zero.`),
run(c`#include <iostream>
#include <utility>

struct Loud {
    Loud()                { std::cout << "made\n"; }
    Loud(const Loud&)     { std::cout << "copied\n"; }
    Loud(Loud&&) noexcept { std::cout << "moved\n"; }
};
Loud build() { return Loud{}; }

int main() {
    Loud a = build();          // no copy, no move at all!
    Loud b = a;
    Loud c = std::move(a);
}`, { note: c`The first line builds the object straight into a. This is **copy elision**, guaranteed since C++17.` }),
quiz(c`After ‹auto b = std::move(a);› on strings, what can you safely do with a?`, ['Assign to it or let it be destroyed', 'Rely on it being unchanged', 'Nothing, it no longer exists', 'Rely on it throwing if read'], c`A moved-from standard object is "valid but unspecified". Give it a new value before using it again.`),
make('Build your own unique_ptr', c`Write class ‹IntPtr› that owns an ‹int*›: an explicit constructor from ‹int*›, a destructor, no copying, move construction, move assignment, ‹operator*› and ‹int* get() const›.`, { san: 1,
start: c`#include <utility>

class IntPtr {
    int* p_ = nullptr;
public:

};`,
sol: c`#include <utility>

class IntPtr {
    int* p_ = nullptr;
public:
    explicit IntPtr(int* p) : p_{p} {}
    ~IntPtr() { delete p_; }
    IntPtr(const IntPtr&) = delete;
    IntPtr& operator=(const IntPtr&) = delete;
    IntPtr(IntPtr&& o) noexcept : p_{std::exchange(o.p_, nullptr)} {}
    IntPtr& operator=(IntPtr&& o) noexcept {
        std::swap(p_, o.p_);
        return *this;
    }
    int& operator*() const { return *p_; }
    int* get() const { return p_; }
};`, h: c`#include <iostream>
#include <type_traits>
int main() { IntPtr a{new int{4}}; IntPtr b{std::move(a)}; std::cout << *b << (a.get() == nullptr); IntPtr c{new int{9}}; c = std::move(b); std::cout << *c << std::is_copy_constructible_v<IntPtr> << std::is_copy_assignable_v<IntPtr>; }`, tests: [['', '41400']], hints: [c`‹IntPtr(const IntPtr&) = delete;› forbids copies.`, c`‹std::exchange(o.p_, nullptr)› takes the pointer and leaves null behind, in one go.`, c`For move assignment, swapping is neat: the old value dies along with the other object.`] }),
]),

lesson('objects-boss', 'Camp challenge: matrix', 'A complete, well-behaved type', [
say(c`Combine it all: an invariant, const-correct access, operators, and the rule of zero. Store the grid in **one** flat vector, where row r, column c lives at ‹r * cols + c›. It's simpler and much faster than a vector of vectors.`),
make('Matrix', c`Write class ‹Matrix(rows, cols)› filled with zeros. Provide ‹operator()(r, c)› in both const and non-const versions, ‹rows()›, ‹cols()›, and ‹operator*› for matrix multiplication. Values are ‹int›.`, { san: 1,
start: c`#include <vector>

class Matrix {
public:
    Matrix(int rows, int cols);

private:
    int rows_, cols_;
    std::vector<int> data_;
};`,
sol: c`#include <vector>

class Matrix {
public:
    Matrix(int rows, int cols) : rows_{rows}, cols_{cols}, data_(rows * cols) {}
    int& operator()(int r, int c)       { return data_[r * cols_ + c]; }
    int  operator()(int r, int c) const { return data_[r * cols_ + c]; }
    int rows() const { return rows_; }
    int cols() const { return cols_; }
private:
    int rows_, cols_;
    std::vector<int> data_;
};
Matrix operator*(const Matrix& a, const Matrix& b) {
    Matrix out(a.rows(), b.cols());
    for (int r = 0; r < a.rows(); r++)
        for (int k = 0; k < a.cols(); k++)
            for (int c = 0; c < b.cols(); c++)
                out(r, c) += a(r, k) * b(k, c);
    return out;
}`, h: c`#include <iostream>
int main() { Matrix a(2, 3), b(3, 2); int k = 1; for (int r = 0; r < 2; r++) for (int c = 0; c < 3; c++) { a(r, c) = k; b(c, r) = k++; } const Matrix m = a * b; std::cout << m.rows() << m.cols(); for (int r = 0; r < 2; r++) for (int c = 0; c < 2; c++) std::cout << ' ' << m(r, c); }`, tests: [['', '22 14 32 32 77']], hints: [c`‹int& operator()(int r, int c) { return data_[r * cols_ + c]; }› plus a const twin returning ‹int›.`, c`out(r, c) is the sum over k of a(r, k) × b(k, c).`] }),
]),
]);
