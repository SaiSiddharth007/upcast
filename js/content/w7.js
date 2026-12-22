world('modern', 'Modern wall', '#7a2169', 'The expressive end of the language: errors as values, closed choices and work done by the compiler.', [

lesson('errors', 'When things go wrong', 'Exceptions, optional and expected', [
say(c`C++ gives you three honest ways to say "that didn't work":

‹throw› an **exception** for rare problems the caller can't ignore.
‹std::optional<T>› when having no answer is normal.
‹std::expected<T, E>› when the caller needs to know why (C++23).

An exception climbs the call stack until a ‹catch› fits, destroying locals on the way. RAII means nothing leaks.`),
run(c`#include <expected>
#include <iostream>
#include <optional>
#include <stdexcept>
#include <string>

std::optional<int> firstEven(int a, int b) {
    if (a % 2 == 0) return a;
    if (b % 2 == 0) return b;
    return std::nullopt;
}
std::expected<double, std::string> divide(double a, double b) {
    if (b == 0) return std::unexpected("division by zero");
    return a / b;
}

int main() {
    std::cout << firstEven(3, 8).value_or(-1) << "\n";

    if (auto r = divide(1, 0)) std::cout << *r << "\n";
    else std::cout << "error: " << r.error() << "\n";

    try {
        throw std::runtime_error("rope snapped");
    } catch (const std::exception& e) {       // catch by const reference
        std::cout << "caught: " << e.what() << "\n";
    }
}`),
guess(c`#include <iostream>
#include <stdexcept>

struct Clip { ~Clip() { std::cout << "B"; } };
void climb() {
    Clip c;
    std::cout << "A";
    throw std::runtime_error("slip");
    std::cout << "X";
}
int main() {
    try { climb(); std::cout << "Y"; }
    catch (const std::exception&) { std::cout << "C"; }
    std::cout << "D";
}`, 'ABCD', c`The throw skips X, destroys the Clip (B) while leaving climb, skips Y, and lands in the catch.`),
sorter('Which tool fits best?', ['optional', 'expected', 'exception'], [['Search found nothing', 0], ['Config parse failed: say where', 1], ['Constructor could not get its resource', 2], ['A middle name', 0], ['Form input is invalid: explain why', 1]], c`Constructors have no return value, so throwing is their only way to report failure.`),
make('Safe parsing', c`Write ‹std::optional<int> parse(const std::string& s)› for non-negative whole numbers. Return ‹std::nullopt› for an empty string or anything that isn't a digit. Inputs stay below a million.`, {
start: c`#include <optional>
#include <string>

std::optional<int> parse(const std::string& s) {

}`,
sol: c`#include <optional>
#include <string>

std::optional<int> parse(const std::string& s) {
    if (s.empty()) return std::nullopt;
    int n = 0;
    for (char ch : s) {
        if (ch < '0' || ch > '9') return std::nullopt;
        n = n * 10 + (ch - '0');
    }
    return n;
}`, h: c`#include <iostream>
int main() { for (std::string s : {"42", "", "0", "4x", "-1", "900001"}) { auto r = parse(s); if (r) std::cout << *r; else std::cout << "none"; std::cout << ' '; } }`, tests: [['', '42 none 0 none none 900001']], hints: [c`Build up the number: ‹n = n * 10 + (ch - '0')›.`] }),
]),

lesson('variant', 'One of these, exactly', 'variant and visit', [
say(c`A ‹std::variant<A, B, C>› holds exactly one of its types and always knows which. ‹std::visit› calls the right function for whatever is inside. If you forget a case, it **won't compile**.

It's the modern alternative to inheritance when the list of kinds is closed.`),
run(c`#include <iostream>
#include <string>
#include <variant>
#include <vector>

struct Snow { int cm; };
struct Rain { double mm; };
struct Clear {};
using Weather = std::variant<Snow, Rain, Clear>;

template <class... Fs> struct overloaded : Fs... { using Fs::operator()...; };

std::string report(const Weather& w) {
    return std::visit(overloaded{
        [](Snow s) { return "snow, " + std::to_string(s.cm) + " cm"; },
        [](Rain)   { return std::string("wet"); },
        [](Clear)  { return std::string("lovely"); },
    }, w);
}

int main() {
    std::vector<Weather> week = {Snow{12}, Clear{}, Rain{3.2}};
    for (const auto& w : week) std::cout << report(w) << "\n";
}`, { note: 'Delete the Rain line and run it. The error is long, but the idea is simple: a case is missing.' }),
quiz('Your drawing app lets plug-ins add new kinds of shape at run time. Variant or virtual functions?', ['Virtual functions, because the set of types is open', 'Variant, because it is newer', 'Variant, because it is closed', 'Neither can do it'], c`Variant: closed set of types, easy to add operations. Virtual: open set of types, harder to add operations. Choose by which will grow.`),
make('Traffic of messages', c`Given the types below, write ‹int score(const std::vector<Event>& es)›: a ‹Hit› adds its points, a ‹Miss› subtracts 1, a ‹Reset› sets the score back to 0.`, {
start: c`#include <variant>
#include <vector>

struct Hit { int points; };
struct Miss {};
struct Reset {};
using Event = std::variant<Hit, Miss, Reset>;

int score(const std::vector<Event>& es) {

}`,
sol: c`#include <variant>
#include <vector>

struct Hit { int points; };
struct Miss {};
struct Reset {};
using Event = std::variant<Hit, Miss, Reset>;

int score(const std::vector<Event>& es) {
    struct Scorer {
        int total = 0;
        void operator()(Hit h) { total += h.points; }
        void operator()(Miss)  { total -= 1; }
        void operator()(Reset) { total = 0; }
    } s;
    for (const Event& e : es) std::visit(s, e);
    return s.total;
}`, h: c`#include <iostream>
int main() { std::cout << score({Hit{5}, Miss{}, Hit{3}}) << ' ' << score({Hit{50}, Reset{}, Miss{}}) << ' ' << score({}); }`, tests: [['', '7 -1 0']], hints: [c`A struct with three ‹operator()› overloads works as a visitor.`, c`Or use ‹std::get_if<Hit>(&e)›, which gives a pointer, or null when it's another type.`] }),
]),

lesson('concepts', 'Say what you need', 'Constraining templates with concepts', [
say(c`A plain template accepts anything, then fails deep inside with a page of errors. A **concept** states the requirements up front, so mistakes are caught at the door with a readable message.`),
run(c`#include <concepts>
#include <iostream>
#include <string>

template <typename T>
concept Climbs = requires(T t) {
    { t.height() } -> std::convertible_to<int>;   // must have height()
};

struct Goat { int height() const { return 3; } };
struct Fish {};

int reach(const Climbs auto& x) { return x.height() * 100; }

auto add(std::integral auto a, std::integral auto b) { return a + b; }

int main() {
    std::cout << reach(Goat{}) << "\n";
    std::cout << add(2, 40L) << "\n";
    std::cout << Climbs<Goat> << Climbs<Fish> << "\n";
    // reach(Fish{});     // try me
}`),
quiz('Two overloads both match, but one has a stricter concept. Which is called?', ['The more constrained one', 'The first one written', 'Neither: it is ambiguous', 'The shorter one'], c`"Most specialised wins". It lets you write a general version and a faster one for types that can do more.`),
make('Describe anything', c`Write a concept ‹HasName› for types with a ‹.name› convertible to ‹std::string›. Then write ‹std::string describe(const auto& x)› overloads: ‹named NAME› for those, ‹number› for arithmetic types, ‹unknown› for the rest.`, {
start: c`#include <concepts>
#include <string>
#include <type_traits>
`,
sol: c`#include <concepts>
#include <string>
#include <type_traits>

template <typename T>
concept HasName = requires(const T& t) {
    { t.name } -> std::convertible_to<std::string>;
};
template <typename T>
concept Number = std::is_arithmetic_v<T>;

std::string describe(const auto&) { return "unknown"; }
std::string describe(const HasName auto& x) { return "named " + x.name; }
std::string describe(const Number auto&) { return "number"; }`, h: c`#include <iostream>
struct Yak { std::string name; }; struct Rock {};
int main() { std::cout << describe(Yak{"Yeti"}) << ' ' << describe(3.5) << ' ' << describe(Rock{}) << ' ' << HasName<Yak> << HasName<int>; }`, tests: [['', 'named Yeti number unknown 10']], hints: [c`‹concept HasName = requires(const T& t) { { t.name } -> std::convertible_to<std::string>; };›`, c`‹const HasName auto& x› is a constrained parameter. One function with ‹if constexpr› works too.`] }),
]),

lesson('constexpr', 'Before it even runs', 'Compile-time programming', [
say(c`A ‹constexpr› function **can** run while your program is being compiled. ‹consteval› **must**. ‹static_assert› is a test the compiler runs, so if it fails, there's no program at all.

The result is baked into the executable, costing nothing at run time.`),
run(c`#include <array>
#include <iostream>

constexpr auto makeSquares() {
    std::array<int, 10> a{};
    for (int i = 0; i < 10; i++) a[i] = i * i;
    return a;
}
constexpr auto squares = makeSquares();     // built by the compiler
static_assert(squares[9] == 81);

template <typename T>
auto half(T x) {
    if constexpr (std::is_integral_v<T>) return x / 2.0;  // branch chosen
    else return x / 2;                                    // at compile time
}

int main() {
    std::cout << squares[7] << " " << half(5) << "\n";
}`, { note: 'Change 81 to 82. Your program never gets the chance to be wrong.' }),
sorter('When is it known?', ['compile time', 'run time'], [['sizeof(int)', 0], ['A value from std::cin', 1], ['std::array<int, 4>::size()', 0], ['A vector\'s size()', 1], ['A template argument', 0], ['The current time', 1]], c`Template arguments and array sizes must be compile-time constants. That's exactly why ‹constexpr› is useful.`),
make('Compile-time primes', c`Write ‹constexpr int countPrimes(int n)›: how many primes are **below** n. The tests use ‹static_assert›, so if it compiles, it's right.`, {
start: c`int countPrimes(int n) {

}`,
sol: c`constexpr bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0) return false;
    return true;
}
constexpr int countPrimes(int n) {
    int k = 0;
    for (int i = 2; i < n; i++) k += isPrime(i);
    return k;
}`, h: c`#include <iostream>
static_assert(countPrimes(10) == 4); static_assert(countPrimes(2) == 0); static_assert(countPrimes(100) == 25);
int main() { std::cout << "proved " << countPrimes(1000); }`, tests: [['', 'proved 168']], hints: [c`Ordinary code with ‹constexpr› in front. Helper functions need it too.`] }),
]),

lesson('variadics', 'Any number of anything', 'Variadic templates and perfect forwarding', [
say(c`‹typename... Ts› is a **pack**: zero or more types. A **fold expression** applies an operator across the pack.

‹T&&› on a template parameter is a **forwarding reference**, accepting both temporaries and named objects. ‹std::forward<T>(x)› passes it on exactly as it arrived, so moves stay moves. That's how ‹make_unique› and ‹emplace_back› work.`),
run(c`#include <iostream>
#include <string>
#include <utility>

auto sum(auto... xs) { return (xs + ... + 0); }

template <typename... Ts>
void show(const Ts&... xs) {
    ((std::cout << xs << " | "), ...);
    std::cout << sizeof...(xs) << " items\n";
}

void take(const std::string&) { std::cout << "copyable\n"; }
void take(std::string&&)      { std::cout << "movable\n"; }

template <typename T>
void relay(T&& x) { take(std::forward<T>(x)); }

int main() {
    std::cout << sum(1, 2, 3, 4) << "\n";
    show("yak", 3, 2.5, 'k');
    std::string s = "hi";
    relay(s);
    relay(std::string("temp"));
}`),
fill('True only if every argument is positive.', c`#include <iostream>
bool allPositive(auto▢ xs) {
    return ((xs > 0) ▢ ▢);
}
int main() { std::cout << allPositive(1, 2, 3) << allPositive(4, -1); }`, ['...', '&&', '...'], ['||', 'xs'], c`‹(expr && ...)› expands to ‹a && b && c›.`),
make('Your own make_unique', c`Write ‹make<T>(args...)› returning ‹std::unique_ptr<T>›, forwarding any arguments perfectly to T's constructor. Don't use ‹std::make_unique›.`, { san: 1,
start: c`#include <memory>
#include <utility>
`,
sol: c`#include <memory>
#include <utility>

template <typename T, typename... Args>
std::unique_ptr<T> make(Args&&... args) {
    return std::unique_ptr<T>(new T(std::forward<Args>(args)...));
}`, h: c`#include <iostream>
#include <string>
struct Kit { std::string s; char how; Kit(const std::string& x, int) : s{x}, how{'c'} {} Kit(std::string&& x, int) : s{std::move(x)}, how{'m'} {} };
int main() { std::string n = "axe"; auto a = make<Kit>(n, 1); auto b = make<Kit>(std::string("pick"), 2); std::cout << a->s << a->how << ' ' << b->s << b->how << ' ' << *make<int>(5); }`, tests: [['', 'axec pickm 5']], need: [['^(?![\\s\\S]*make_unique)', 'Build it without std::make_unique.']], hints: [c`‹template <typename T, typename... Args> std::unique_ptr<T> make(Args&&... args)›`, c`Inside: ‹new T(std::forward<Args>(args)...)›. The dots go outside the brackets of forward.`] }),
]),

lesson('modern-boss', 'Camp challenge: calculator', 'Parse and evaluate real expressions', [
say(c`You're going to write an interpreter. A **recursive descent parser** gives each level of precedence its own function:

‹expr›: terms joined by + or -
‹term›: factors joined by * or /
‹factor›: a number, a minus sign and a factor, or (expr) in brackets

Each function eats its part of the text and returns a value. Precedence simply falls out of who calls whom.`),
quiz(c`In ‹2 + 3 * 4›, why does the multiplication happen first?`, ['expr calls term, and term finishes 3 * 4 before returning', 'The parser reads right to left', 'We sort the operators', 'std::cin does it'], c`Tighter-binding operators live deeper in the call chain.`),
make('Calculator', c`Write ‹std::expected<int, std::string> eval(std::string_view s)› for whole numbers with ‹+ - * / ( )›, unary minus and spaces. Return the error ‹"syntax"› for malformed input and ‹"div0"› for division by zero.`, { san: 1,
start: c`#include <cctype>
#include <expected>
#include <string>
#include <string_view>

// Tip: a small struct holding the text and a position
// makes the three functions easy to write.

std::expected<int, std::string> eval(std::string_view s) {

}`,
sol: c`#include <cctype>
#include <expected>
#include <string>
#include <string_view>

struct Parser {
    std::string_view s;
    std::size_t i = 0;

    char peek() {
        while (i < s.size() && s[i] == ' ') i++;
        return i < s.size() ? s[i] : '\0';
    }
    int factor() {
        char ch = peek();
        if (ch == '-') { i++; return -factor(); }
        if (ch == '(') {
            i++;
            int v = expr();
            if (peek() != ')') throw std::string("syntax");
            i++;
            return v;
        }
        if (!std::isdigit(static_cast<unsigned char>(ch))) throw std::string("syntax");
        int v = 0;
        while (i < s.size() && std::isdigit(static_cast<unsigned char>(s[i])))
            v = v * 10 + (s[i++] - '0');
        return v;
    }
    int term() {
        int v = factor();
        for (char op = peek(); op == '*' || op == '/'; op = peek()) {
            i++;
            int r = factor();
            if (op == '/' && r == 0) throw std::string("div0");
            v = op == '*' ? v * r : v / r;
        }
        return v;
    }
    int expr() {
        int v = term();
        for (char op = peek(); op == '+' || op == '-'; op = peek()) {
            i++;
            int r = term();
            v = op == '+' ? v + r : v - r;
        }
        return v;
    }
};

std::expected<int, std::string> eval(std::string_view s) {
    try {
        Parser p{s};
        int v = p.expr();
        if (p.peek() != '\0') return std::unexpected("syntax");
        return v;
    } catch (const std::string& e) {
        return std::unexpected(e);
    }
}`, h: c`#include <iostream>
int main() { for (auto s : {"2 + 3 * 4", "(2+3)*4", "10 - 4 - 3", "-(3) * -2", "7/(1-1)", "2 +", "(1", "1 2"}) { auto r = eval(s); if (r) std::cout << *r; else std::cout << r.error(); std::cout << ' '; } }`, tests: [['', '14 20 3 6 div0 syntax syntax syntax']], hints: [c`Write ‹peek()› first: skip spaces and return the current character, or '\0' at the end.`, c`‹expr› is: ‹v = term();› then while the next character is + or -, eat it and combine with another term.`, c`Throwing inside the parser and catching once in ‹eval› is a clean way to bail out from deep recursion.`, c`After ‹expr()› returns, any leftover text means a syntax error.`] }),
]),
]);
