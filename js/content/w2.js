world('forest', 'Forking forest', '#0b6e69', 'Make decisions, repeat yourself without repeating yourself, and name your ideas.', [

lesson('if', 'Which way?', 'if, else and true/false thinking', [
say(c`‹if› runs a block only when its condition is true. Compare with ‹== != < > <= >=› and combine with ‹&&› (and), ‹||› (or) and ‹!› (not).`),
run(c`#include <iostream>

int main() {
    int wind{};
    std::cin >> wind;

    if (wind > 80) {
        std::cout << "Stay in the tent.\n";
    } else if (wind > 40) {
        std::cout << "Rope up.\n";
    } else {
        std::cout << "Perfect climbing weather!\n";
    }
}`, { in: '55' }),
say(c`Flip the switches and watch which lamps light up. Try to find a setting that lights exactly two of them.`),
viz('logic'),
quiz(c`‹if (x != 0 && 10 / x > 2)› is safe when x is 0. Why?`, ['&& stops as soon as the left side is false', 'Dividing by zero gives 0', 'The compiler removes it', 'It is not safe'], c`This is **short-circuiting**. The right side never runs, so nothing is divided by zero.`),
bug('This always says "Summit!", whatever the height. Find the culprit.', c`#include <iostream>

int main() {
    int height = 10;
    if (height = 8849) {
        std::cout << "Summit!\n";
    }
}`, 5, c`One ‹=› **assigns** 8849, and any non-zero number counts as true. It should be ‹==›.`),
make('Leap year', c`Read a year. Print ‹leap› or ‹common›. A year is leap if it divides by 4, except centuries, which must divide by 400.`, {
start: c`#include <iostream>

int main() {
    int y{};
    std::cin >> y;

}`,
sol: c`#include <iostream>

int main() {
    int y{};
    std::cin >> y;
    if ((y % 4 == 0 && y % 100 != 0) || y % 400 == 0)
        std::cout << "leap\n";
    else
        std::cout << "common\n";
}`, tests: [['2024', 'leap'], ['1900', 'common'], ['2000', 'leap'], ['2023', 'common']], hints: [c`"Divides by 4" is ‹y % 4 == 0›.`, c`Leap when (by 4 **and not** by 100) **or** by 400.`] }),
]),

lesson('while', 'Again, again', 'while loops and knowing when to stop', [
say(c`‹while› repeats a block for as long as its condition holds. Something inside must move towards the exit, or it runs forever.

Step through this one slowly. Before each step, guess what changes.`),
trace('Halving', c`int n = 20;
int steps = 0;
while (n > 1) {
    n = n / 2;
    steps++;
}
std::cout << steps;`, [
{ l: 1, s: { main: { n: 20 } }, n: 'n starts at 20.' }, { l: 2, s: { main: { n: 20, steps: 0 } }, n: 'A counter, starting at zero.' },
{ l: 3, n: '20 > 1 is true, so go in.' }, { l: 4, s: { main: { n: 10, steps: 0 } }, n: '20 / 2 is 10.' }, { l: 5, s: { main: { n: 10, steps: 1 } }, n: 'Count it.' },
{ l: 3, n: 'Back to the top. 10 > 1, carry on.' }, { l: 4, s: { main: { n: 5, steps: 1 } }, n: 'Now 5.' }, { l: 5, s: { main: { n: 5, steps: 2 } }, n: 'Two steps.' },
{ l: 3, n: '5 > 1, still true.' }, { l: 4, s: { main: { n: 2, steps: 2 } }, n: '5 / 2 is 2. Integer division!' }, { l: 5, s: { main: { n: 2, steps: 3 } }, n: 'Three.' },
{ l: 3, n: '2 > 1, one more.' }, { l: 4, s: { main: { n: 1, steps: 3 } }, n: 'Down to 1.' }, { l: 5, s: { main: { n: 1, steps: 4 } }, n: 'Four.' },
{ l: 3, n: '1 > 1 is false. Leave the loop.' }, { l: 7, o: '4', n: 'It took 4 halvings.' }]),
say(c`A favourite trick: ‹std::cin >> x› can itself be the condition. It turns false when the input runs out.`),
run(c`#include <iostream>

int main() {
    int x{}, sum{};
    while (std::cin >> x) {
        sum += x;
    }
    std::cout << "Total: " << sum << "\n";
}`, { in: '4 8 15 16 23 42' }),
guess(c`#include <iostream>

int main() {
    int i = 3;
    while (i > 0) {
        std::cout << i << " ";
        i--;
    }
    std::cout << "go";
}`, '3 2 1 go', c`It prints **before** subtracting, and 0 never gets in.`),
make('Collatz', c`Read ‹n›. If it's even, halve it. If it's odd, make it ‹3n + 1›. Repeat until it reaches 1, then print how many steps that took. (Nobody has proved it always gets there!)`, {
start: c`#include <iostream>

int main() {
    long long n{};
    std::cin >> n;
    int steps = 0;

    std::cout << steps << "\n";
}`,
sol: c`#include <iostream>

int main() {
    long long n{};
    std::cin >> n;
    int steps = 0;
    while (n != 1) {
        if (n % 2 == 0) n /= 2;
        else n = 3 * n + 1;
        steps++;
    }
    std::cout << steps << "\n";
}`, tests: [['6', '8'], ['1', '0'], ['27', '111']], hints: [c`The loop is ‹while (n != 1)›.`, c`Inside: an ‹if› with ‹n % 2 == 0›, an ‹else›, and ‹steps++›.`] }),
]),

lesson('for', 'Counting hops', 'for loops, and loops inside loops', [
say(c`When you know how you're counting, ‹for› puts the start, the condition and the step on one line. Set the dials so Amp lands on every flag and on nothing else.`),
viz('hop'),
say(c`Programmers count from 0. ‹for (int i = 0; i < 5; i++)› runs exactly 5 times: 0, 1, 2, 3, 4. Loops also nest, and the inner one runs in full for every turn of the outer one.`),
run(c`#include <iostream>

int main() {
    for (int row = 1; row <= 5; row++) {
        for (int col = 0; col < row; col++) {
            std::cout << "* ";
        }
        std::cout << "\n";
    }
}`, { note: 'Can you turn the slope upside down?' }),
guess(c`#include <iostream>

int main() {
    for (int i = 0; i < 10; i++) {
        if (i == 2) continue;
        if (i == 5) break;
        std::cout << i;
    }
}`, '0134', c`‹continue› skips to the next turn, so no 2. ‹break› leaves the loop altogether, so nothing from 5 on.`),
quiz(c`How many times does the body run? ‹for (int i = 0; i <= 10; i++)›`, ['11', '10', '9', 'Forever'], c`0 to 10 inclusive is 11 values. This is the classic **off-by-one**.`),
make('Mountain', c`Read a height ‹h› and draw a centred mountain of ‹#›. Row ‹r› (from 1) has ‹h - r› spaces and then ‹2r - 1› hashes. No spaces after the hashes.`, {
start: c`#include <iostream>

int main() {
    int h{};
    std::cin >> h;

}`,
sol: c`#include <iostream>

int main() {
    int h{};
    std::cin >> h;
    for (int r = 1; r <= h; r++) {
        for (int i = 0; i < h - r; i++) std::cout << ' ';
        for (int i = 0; i < 2 * r - 1; i++) std::cout << '#';
        std::cout << "\n";
    }
}`, tests: [['3', '  #\n ###\n#####'], ['1', '#'], ['5', '    #\n   ###\n  #####\n #######\n#########']], hints: [c`One outer loop for rows, and two loops one after the other inside it.`, c`First inner loop prints ‹h - r› spaces, the second ‹2 * r - 1› hashes, then a newline.`] }),
]),

lesson('functions', 'Naming an idea', 'Write functions, pass values, return answers', [
say(c`A **function** is a named recipe: values go in, one comes out. The type before the name is what it returns. ‹void› means it returns nothing.

Each call gets its own fresh set of variables, stacked on top of the caller's. Watch ‹n› in both places.`),
trace('A call and its copy', c`int bump(int n) {
    n = n + 1;
    return n;
}
int main() {
    int n = 5;
    int m = bump(n);
    std::cout << n << " " << m;
}`, [
{ l: 6, s: { main: { n: 5 } }, n: 'main has its own n.' }, { l: 7, n: 'Calling bump(n) copies 5 into it.' },
{ l: 1, s: { main: { n: 5 }, bump: { n: 5 } }, n: 'A new frame. This n is a different box.' }, { l: 2, s: { main: { n: 5 }, bump: { n: 6 } }, n: "Only bump's copy changes." },
{ l: 3, n: 'Hand 6 back and disappear.' }, { l: 7, s: { main: { n: 5, m: 6 } }, n: "bump's frame is gone. m catches the 6." }, { l: 8, o: '5 6', n: "main's n never moved." }]),
run(c`#include <iostream>

double toFahrenheit(double celsius) {
    return celsius * 9 / 5 + 32;
}

// Same name, different parameter: this is overloading
int    twice(int x)    { return x * 2; }
double twice(double x) { return x * 2; }

int main() {
    std::cout << toFahrenheit(-10) << "\n";
    std::cout << twice(4) << " " << twice(1.25) << "\n";
}`),
quiz('You call a function above the place where it is defined, and the compiler complains. What is the simplest fix?', ['Declare it first: int f(int);', 'Add #include <f>', 'Call it twice', 'Make it void'], c`C++ reads top to bottom. A **declaration** promises that the function exists. Header files are mostly collections of those promises.`),
fill('Write a function that says which of two is larger.', c`#include <iostream>
▢ larger(int a, int b) {
    ▢ a > b ▢ a : b;
}
int main() { std::cout << larger(3, 9); }`, ['int', 'return', '?'], ['void', 'if', '&&'], c`‹condition ? yes : no› is a compact if-else that gives you a value.`),
make('Prime test', c`Write ‹bool isPrime(int n)›. A prime is greater than 1 and only divides by 1 and itself. The tests have their own ‹main›, so write just the function.`, {
start: c`bool isPrime(int n) {

}`,
sol: c`bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0) return false;
    return true;
}`, h: c`#include <iostream>
int main() { for (int n : {0, 1, 2, 3, 4, 9, 25, 29, 97, 7919}) std::cout << isPrime(n); }`, tests: [['', '0011000111']], hints: [c`Rule out ‹n < 2› first. Then try dividing by 2, 3, 4…`, c`You can stop once ‹d * d > n›, because factors come in pairs.`] }),
]),

lesson('recursion', 'Functions that call themselves', 'Recursion and the call stack', [
say(c`A recursive function solves a big problem by asking itself for a slightly smaller one. It needs a **base case** that answers without asking again.

Watch the stack grow on the way down and unwind on the way back.`),
trace('factorial(3)', c`int fact(int n) {
    if (n <= 1) return 1;
    return n * fact(n - 1);
}
int main() {
    std::cout << fact(3);
}`, [
{ l: 6, s: { main: {} }, n: 'main asks for fact(3).' }, { l: 3, s: { main: {}, 'fact(3)': { n: 3 } }, n: '3 × fact(2). Must wait for fact(2).' },
{ l: 3, s: { main: {}, 'fact(3)': { n: 3 }, 'fact(2)': { n: 2 } }, n: '2 × fact(1). Waiting too.' }, { l: 2, s: { main: {}, 'fact(3)': { n: 3 }, 'fact(2)': { n: 2 }, 'fact(1)': { n: 1 } }, n: 'Base case! Answer: 1.' },
{ l: 3, s: { main: {}, 'fact(3)': { n: 3 }, 'fact(2)': { n: 2, result: '2 × 1 = 2' } }, n: 'fact(2) can finish.' }, { l: 3, s: { main: {}, 'fact(3)': { n: 3, result: '3 × 2 = 6' } }, n: 'fact(3) can finish.' }, { l: 6, s: { main: {} }, o: '6', n: 'All the way home.' }]),
quiz('What happens if you forget the base case?', ['The stack fills up and the program crashes', 'It returns 0', 'The compiler always refuses it', 'It runs forever using no memory'], c`Every call takes stack space, usually a few megabytes in total. Running out is a **stack overflow**.`),
guess(c`#include <iostream>

void f(int n) {
    if (n == 0) return;
    f(n - 1);
    std::cout << n;
}
int main() { f(4); }`, '1234', c`Each call prints **after** the smaller call returns, so the smallest number comes first. Put the print before the call and you'd get 4321.`),
make('Greatest common divisor', c`Euclid's 2300-year-old algorithm: ‹gcd(a, 0)› is ‹a›, otherwise ‹gcd(a, b)› is ‹gcd(b, a % b)›. Write ‹int gcd(int a, int b)› recursively.`, {
start: c`int gcd(int a, int b) {

}`,
sol: c`int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}`, h: c`#include <iostream>
int main() { std::cout << gcd(48, 18) << ' ' << gcd(17, 5) << ' ' << gcd(0, 9) << ' ' << gcd(1071, 462); }`, tests: [['', '6 1 9 21']], need: [['gcd[\\s\\S]*gcd', 'Call gcd from inside gcd.']], hints: [c`Two lines: the base case, then the recursive call. The task text is nearly the code.`] }),
]),

lesson('forest-boss', 'Camp challenge: FizzBuzz and friends', 'Loops, decisions and functions together', [
say(c`FizzBuzz is the most famous warm-up in programming interviews. Then comes a harder one: undoing a number digit by digit.`),
make('FizzBuzz', c`Read ‹n›. For 1 to n print one per line: ‹Fizz› for multiples of 3, ‹Buzz› for multiples of 5, ‹FizzBuzz› for both, otherwise the number.`, {
start: c`#include <iostream>

int main() {
    int n{};
    std::cin >> n;

}`,
sol: c`#include <iostream>

int main() {
    int n{};
    std::cin >> n;
    for (int i = 1; i <= n; i++) {
        if (i % 15 == 0) std::cout << "FizzBuzz\n";
        else if (i % 3 == 0) std::cout << "Fizz\n";
        else if (i % 5 == 0) std::cout << "Buzz\n";
        else std::cout << i << "\n";
    }
}`, tests: [['5', '1\n2\nFizz\n4\nBuzz'], ['15', '1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz']], hints: [c`Check "both" first, or it will never be reached.`] }),
make('Palindrome numbers', c`Write ‹bool isPalindrome(int n)›: true when a non-negative number reads the same backwards. Don't convert it to text. Peel digits with ‹% 10› and ‹/ 10›.`, {
start: c`bool isPalindrome(int n) {

}`,
sol: c`bool isPalindrome(int n) {
    int rest = n, back = 0;
    while (rest > 0) {
        back = back * 10 + rest % 10;
        rest /= 10;
    }
    return back == n;
}`, h: c`#include <iostream>
int main() { for (int n : {0, 7, 10, 121, 1221, 1231, 90109}) std::cout << isPalindrome(n); }`, tests: [['', '1101101']], hints: [c`Build the reversed number: ‹back = back * 10 + n % 10›.`, c`Keep a copy of the original to compare against.`] }),
]),
]);
