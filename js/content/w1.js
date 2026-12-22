world('base', 'Base camp', '#c81d4e', 'Your first programs: talk to the machine, give it things to remember, do sums.', [

lesson('hello', 'Hello, machine', 'Write a program, run it, break it on purpose', [
say(c`A C++ program is a text file that a **compiler** turns into instructions your processor runs directly. That is why C++ is fast, and why it powers browsers, game engines and spacecraft.

Every program begins at a function called ‹main›. Press Run. Then change the message and run it again.`),
run(c`#include <iostream>

int main() {
    std::cout << "Hello, mountain!\n";
}`),
say(c`Reading it from the top:

‹#include <iostream>› brings in the standard tools for input and output.
‹std::cout› is the screen. ‹std::› says "this name comes from the standard library".
‹<<› sends what's on its right towards the screen.
‹\n› starts a new line, and every statement ends with a semicolon.`),
viz('build'),
quiz('Where does every C++ program start running?', ['In the function main', 'At the first line of the file', 'At the first #include', 'In std::cout'], c`The operating system launches your program and calls ‹main›. Its position in the file doesn't matter.`),
bug('This refuses to compile. Tap the guilty line.', c`#include <iostream>

int main() {
    std::cout << "Ready to climb\n"
    std::cout << "Let's go\n";
}`, 4, c`The statement on line 4 has no semicolon. Compilers often report this on the **next** line, because that's where they noticed. When an error makes no sense, look one line up.`),
make('Introduce yourself', c`Print exactly two lines: ‹Hello, C++!› and then ‹I am ready to climb.›`, {
start: c`#include <iostream>

int main() {
    // your two lines go here
}`,
sol: c`#include <iostream>

int main() {
    std::cout << "Hello, C++!\n";
    std::cout << "I am ready to climb.\n";
}`, tests: [['', 'Hello, C++!\nI am ready to climb.']],
hints: [c`Copy the ‹std::cout› line from the first example. You need it twice.`, c`Capital letters, commas and the final full stop all count.`] }),
]),

lesson('variables', 'Boxes with names', 'Variables and the types that shape them', [
say(c`A **variable** is a named box in memory. In C++ each box has a **type**, chosen when you create it, which fixes what fits inside and how much room it takes.`),
run(c`#include <iostream>
#include <string>

int main() {
    int altitude = 1200;          // whole numbers
    double temperature = -3.5;    // numbers with a fraction
    char grade = 'A';             // exactly one character
    bool roped = true;            // true or false
    std::string name = "Amp";     // text

    altitude = altitude + 300;    // reuse the box, new value
    std::cout << name << " is at " << altitude << " m, "
              << temperature << " C, grade " << grade
              << ", roped: " << roped << "\n";
}`, { note: c`‹true› prints as 1. Add ‹std::boolalpha <<› before ‹roped› to see the word.` }),
sorter('Drop each value into the box that fits it best.', ['int', 'double', 'char', 'bool', 'std::string'], [['42', 0], ['3.14', 1], [`'z'`, 2], ['false', 3], ['"z"', 4], ['-7', 0], ['0.5', 1], ['"42"', 4]], c`Quotes decide a lot: ‹'z'› is one character, ‹"z"› is text, and ‹"42"› is text that happens to look like a number.`),
say(c`An ‹int› is usually 32 bits, which reaches about 2.1 billion. Here is a small 8-bit box to play with. Flip the bits, then keep adding 1 at the top of the range and see what happens.`),
viz('bits'),
guess(c`#include <iostream>

int main() {
    int a = 5;
    int b = a;
    a = 9;
    std::cout << a << " " << b;
}`, '9 5', c`‹b = a› copies the value. The boxes are separate, so changing ‹a› later leaves ‹b› alone.`),
quiz(c`What does ‹auto x = 2.5;› do?`, ['The compiler works out that x is a double', 'x can change type later', 'x is an int', 'It is slower than writing the type'], c`‹auto› is worked out once, at compile time, from the value on the right. The type is then fixed.`),
make('Trail sign', c`Create an ‹int› called ‹km› holding 12 and a ‹std::string› called ‹place› holding ‹Summit›. Use both to print ‹Summit: 12 km›`, {
start: c`#include <iostream>
#include <string>

int main() {
    // make km and place

    // print the sign
}`,
sol: c`#include <iostream>
#include <string>

int main() {
    int km = 12;
    std::string place = "Summit";
    std::cout << place << ": " << km << " km\n";
}`, tests: [['', 'Summit: 12 km']], need: [['\\bint\\s+km\\b', 'Declare an int named km.'], ['string\\s+place\\b', 'Declare a std::string named place.']],
hints: [c`‹int km = 12;› makes the first box.`, c`Chain the pieces: ‹std::cout << place << ": " << km ...›`] }),
]),

lesson('math', 'Doing the sums', 'Arithmetic, and the integer division trap', [
say(c`‹+ - * /› do what you expect, with one famous surprise: **an int divided by an int gives an int**. The fraction is thrown away, not rounded.

‹%› gives the remainder. Together they split things into groups and leftovers.`),
run(c`#include <iostream>

int main() {
    std::cout << 7 / 2   << "\n";   // 3
    std::cout << 7 % 2   << "\n";   // 1
    std::cout << 7 / 2.0 << "\n";   // 3.5
    int n = 10;
    n += 5;     // same as n = n + 5
    n++;        // add one
    std::cout << n << "\n";
}`),
guess(c`#include <iostream>

int main() {
    std::cout << 17 / 5 << " " << 17 % 5;
}`, '3 2', c`17 is three groups of 5 with 2 left over.`),
bug('Someone wants the average of 3 and 4 to be 3.5, but it prints 3. Which line is wrong?', c`#include <iostream>

int main() {
    int a = 3, b = 4;
    double avg = (a + b) / 2;
    std::cout << avg << "\n";
}`, 5, c`‹(a + b) / 2› is all ints, so it becomes 3 **before** it reaches the double. Write ‹/ 2.0›.`),
fill('Complete the test for an even number.', c`#include <iostream>
int main() {
    int n = 8;
    bool even = (n ▢ 2 ▢ 0);
    std::cout << even;
}`, ['%', '=='], ['/', '='], c`‹%› finds the remainder and ‹==› compares. A single ‹=› would assign instead.`),
make('Minutes to hours', c`‹mins› is 135. Using ‹/› and ‹%›, print ‹2h 15m›. It should still be right if ‹mins› changes.`, {
start: c`#include <iostream>

int main() {
    int mins = 135;
    // print hours and leftover minutes
}`,
sol: c`#include <iostream>

int main() {
    int mins = 135;
    std::cout << mins / 60 << "h " << mins % 60 << "m\n";
}`, tests: [['', '2h 15m']], need: [['%', 'Use % for the leftover minutes.']], hints: [c`How many whole 60s fit in 135? That's ‹mins / 60›.`] }),
]),

lesson('input', 'Listening', 'Read numbers and text from the user', [
say(c`‹std::cin› is the keyboard, and ‹>>› pulls values out of it into your variables. It skips spaces and newlines, reading one piece at a time.

The **Input** box under the code plays the part of the keyboard. Change it and run again.`),
run(c`#include <iostream>
#include <string>

int main() {
    std::string name;
    int age{};
    std::cin >> name >> age;
    std::cout << "Hi " << name << ", next year you'll be "
              << age + 1 << "\n";
}`, { in: 'Maya 29' }),
say(c`Notice ‹int age{};›. The empty braces set it to zero. A plain ‹int age;› inside a function holds whatever junk was in memory before, and reading it is a bug. Make braces a habit.`),
quiz(c`Input is ‹Ada Lovelace›. What does ‹std::cin >> name;› store?`, ['Ada', 'Ada Lovelace', 'Lovelace', 'Nothing'], c`‹>>› stops at a space. For a whole line use ‹std::getline(std::cin, name)›.`),
order('Put this program together: read a number, print its square.', ['#include <iostream>', 'int main() {', '    int n{};', '    std::cin >> n;', '    std::cout << n * n;', '}'], c`Create the box, fill it, then use it.`),
make('Rectangle', c`Read a width and a height (whole numbers). Print the area, then the perimeter, on separate lines.`, {
start: c`#include <iostream>

int main() {
    int w{}, h{};

}`,
sol: c`#include <iostream>

int main() {
    int w{}, h{};
    std::cin >> w >> h;
    std::cout << w * h << "\n" << 2 * (w + h) << "\n";
}`, tests: [['3 4', '12\n14'], ['10 1', '10\n22']], hints: [c`‹std::cin >> w >> h;› reads both.`, c`Perimeter is ‹2 * (w + h)›. The brackets matter.`] }),
]),

lesson('base-boss', 'Camp challenge: coin counter', 'Everything so far in one program', [
say(c`Time to leave camp. A shop till gives change using as few coins as possible: take as many of the biggest coin as fit, then carry the leftovers on to the next size.

You know ‹/› and ‹%›, so you have everything you need.`),
quiz('With coins of 25, 10, 5 and 1, how do you make 67 with the fewest?', ['25 ×2, 10 ×1, 5 ×1, 1 ×2', '25 ×2, 10 ×1, 1 ×7', '10 ×6, 5 ×1, 1 ×2', '25 ×1, 10 ×4, 1 ×2'], c`67 / 25 is 2, leaving 17. 17 / 10 is 1, leaving 7. Then one 5 and two 1s: six coins.`),
make('Coin counter', c`Read an amount in cents. Print how many quarters (25), dimes (10), nickels (5) and pennies (1) to give, separated by spaces. For 67 print ‹2 1 1 2›.`, {
start: c`#include <iostream>

int main() {
    int cents{};
    std::cin >> cents;

}`,
sol: c`#include <iostream>

int main() {
    int cents{};
    std::cin >> cents;
    int q = cents / 25; cents %= 25;
    int d = cents / 10; cents %= 10;
    int n = cents / 5;  cents %= 5;
    std::cout << q << " " << d << " " << n << " " << cents << "\n";
}`, tests: [['67', '2 1 1 2'], ['99', '3 2 0 4'], ['5', '0 0 1 0']], hints: [c`‹int q = cents / 25;› then keep only the leftovers: ‹cents %= 25;›`, c`Repeat for 10 and 5. Whatever remains is pennies.`] }),
]),
]);
