// Lesson zero, plus steps woven into the original lessons. extend(lesson, after original step, steps)
COURSE[0].lessons.unshift(lesson('zero', 'What is a program?', 'Start here if you have never written a line of code', [
say(c`A computer is astonishingly fast and has no common sense at all. It does precisely what you say, in the order you say it, and never guesses what you meant.

A **program** is that list of instructions. Programming means breaking something you want into steps so small that nothing is left to guess.`),
order('Give a very literal robot instructions for tea. Order matters.', ['fill the kettle', 'boil the water', 'put a tea bag in the cup', 'pour the water into the cup', 'wait three minutes', 'take out the tea bag'], c`You just wrote an **algorithm**: a clear sequence of steps that finishes with the result. The kettle has to be filled before it boils, and the bag goes in before the water here.`),
say(c`This is Amp. Amp understands four commands: **step** forward, turn **left**, turn **right** and **grab** a gem. The yellow arrow shows which way Amp is facing. Left and right are from Amp's point of view, not yours.`),
route('Get Amp to the flag.', '####\n>..F\n####', 6, c`Three instructions, run from first to last. That's a program.`),
route('Pick up the gem on the way, then reach the flag.', '>..#\n##.*\n###F', 14, c`If it went wrong the first time, you found the faulty step and fixed it. That's **debugging**, and professionals do it every day.`),
more('What is actually inside the computer?', c`Two parts matter for now. The **processor** does the work: billions of tiny steps each second, such as "add these two numbers". The **memory** is a huge row of numbered boxes where values are kept while the program runs.

A program is mostly this: fetch values from boxes, do something with them, put the results back.

Everything in those boxes is a number, even letters, pictures and music. The capital A is stored as 65. Numbers are kept as patterns of on and off, written 1 and 0. Each of those is a **bit**, and 8 bits make a **byte**.`),
more('Why C++, and not the processor\'s own language?', c`Processors only understand numbers standing for tiny operations. Writing those by hand is miserable.

So people invented languages in between. You write something a human can read, and a program called a **compiler** translates the lot into processor instructions before it runs. C++ stays close to the machine, so it's very fast, while still letting you express big ideas.`),
quiz('What does a compiler do?', ['Translates your whole program into instructions the processor can run', 'Fixes your mistakes for you', 'Runs your program one word at a time', 'Connects your computer to the internet'], c`It also checks your grammar first and refuses to translate anything that doesn't make sense. Those complaints are **compile errors**. They're help, not punishment.`),
say(c`Now the same thing in real C++. Between the braces of ‹main› you write one command per line. Each ends with ‹()›, meaning "do it", and a semicolon, meaning "that's the end of this instruction".

Run it as it is. Amp will stop early, and you'll see where. Then add what's missing.`),
robot('Your first C++ program', c`Bring Amp to the flag, collecting the gem. Commands: ‹step();› ‹turnLeft();› ‹turnRight();› ‹grab();›`, { maps: ['>..#\n##.*\n###F'],
start: c`int main() {
    step();
    step();
    turnRight();

}`, sol: c`int main() {
    step();
    step();
    turnRight();
    step();
    turnLeft();
    step();
    grab();
    turnRight();
    step();
}`, hints: [c`These are the same moves you made with the buttons above.`, c`From the corner: step, turn left, step, grab, turn right, step.`] }),
]));

// ── Base camp ──────────────────────────────────────────────────
extend('hello', 2, [anatomy('Tap any part of the program', c`#include <iostream>

int main() {
    std::cout << "Hello!\n";
    return 0;
}`, [['#include <iostream>', 'Before compiling, paste in the library that knows about input and output (the **i** and **o** of iostream). Without this line, ‹std::cout› is an unknown word.'], ['int', 'main will hand back a whole number when it finishes. The operating system reads it.'], ['main()', 'The special name where every program begins. The empty brackets mean it takes no input values.'], ['{', 'Opens the body. Everything up to the matching } belongs to main.'], ['std::', '"From the standard library". The two colons mean "look inside". It stops their names clashing with yours.'], ['cout', 'Short for **c**haracter **out**put. It stands for the screen.'], ['<<', 'Points the way the data flows: from the text, into the screen.'], ['"Hello!', 'Text goes between double quotes, exactly as it should appear.'], ['\\n', 'One special character meaning "start a new line". The backslash says the next letter is a code.'], [';', 'End of the statement, like a full stop. Forgetting it is the most common mistake there is.'], ['return 0;', 'Tell the operating system everything went well. In main you may leave it out and the compiler adds it.']])]);
extend('variables', 0, [more('What is a variable, slowly', c`Think of a labelled box. ‹int age = 20;› does three things: it finds a free box big enough for a whole number, sticks the label ‹age› on it, and puts 20 inside.

Later ‹age› means "whatever is in that box now". Writing ‹age = 21;› throws out the 20 and puts in 21. The ‹=› is not a claim that two things are equal, as in maths. It's an action: **take the right side, store it on the left**. So ‹age = age + 1;› makes sense: read the box, add one, put it back.

Names may use letters, digits and underscores, but can't start with a digit. ‹Age› and ‹age› are different names.`)]);
extend('variables', 5, [track('Swapping two boxes needs a third. Fill in what every box holds after each line.', c`int a = 3, b = 7;
int t = a;
a = b;
b = t;`, ['after', 'a', 'b', 't'], [['int t = a;', '3', '7', '?3'], ['a = b;', '?7', '7', '?3'], ['b = t;', '?7', '?3', '3']], c`Without t, ‹a = b› would destroy the only copy of 3. Tables like this, called **desk checks**, are the best debugging tool that needs no computer.`)]);
extend('math', 3, [hack('Hack: the broken average', c`This program reads two whole numbers (1 to 1000) and prints their average. It's right for some pairs and wrong for others. Find a pair that exposes it.`, {
code: c`#include <iostream>

int main() {
    int a, b;
    std::cin >> a >> b;
    double average = (a + b) / 2;
    std::cout << average;
}`, good: c`#include <iostream>

int main() {
    int a, b;
    if (!(std::cin >> a >> b) || a < 1 || b < 1 || a > 1000 || b > 1000) { std::cout << "INVALID"; return 0; }
    std::cout << (a + b) / 2.0;
}`, ex: '2 4', ans: '1 2', why: c`Any pair with an odd total breaks it, because ‹(a + b) / 2› drops the half. Trying to break code, including your own, is how good programmers test.` })]);
extend('input', 0, [more('What is a stream?', c`Picture a conveyor belt of characters. Whatever the user types is placed on the belt, spaces and Enter included.

‹std::cin >> age› steps past any spaces, picks up characters for as long as they look like a number, turns them into one, and stores it in ‹age›. The rest stays on the belt for the next ‹>>›.

That's why typing ‹10 20› on one line, or on two, makes no difference. It's also why reading a number fails if the next thing on the belt is a letter.`)]);

// ── Forest ─────────────────────────────────────────────────────
extend('if', 1, [anatomy('Reading a decision', c`if (wind > 40 && !roped) {
    std::cout << "Rope up!\n";
} else {
    std::cout << "Carry on.\n";
}`, [['if', 'Asks a question whose answer is true or false.'], ['(wind > 40 && !roped)', 'The condition, always in brackets. Read it aloud: "wind is over 40 **and** we are **not** roped".'], ['{', 'The block that runs only when the answer is true. Braces are optional for a single statement, but use them: they prevent nasty bugs.'], ['else', 'Otherwise. Exactly one of the two blocks runs, never both.']])]);
extend('if', 5, [robot('Left or straight on?', c`After one step the trail either carries on ahead or bends **left**. One program must handle both maps. Ask with ‹pathAhead()›, which is true when the next square is free.`, { maps: ['####\n>.F#\n####', '#F##\n>.##\n####'],
start: c`int main() {
    step();
    // is there a path ahead?

}`, sol: c`int main() {
    step();
    if (pathAhead()) {
        step();
    } else {
        turnLeft();
        step();
    }
}`, need: [['\\bif\\b', 'Use an if.']], hints: [c`‹if (pathAhead()) { … } else { … }›`, c`In the else: turn left first, then step.`] }),
hack('Hack: biggest of three', c`It should print the largest of three whole numbers. The author tested ‹1 2 3›, ‹3 2 1› and ‹1 3 2›, and was happy. You shouldn't be.`, {
code: c`#include <iostream>

int main() {
    int a, b, c;
    std::cin >> a >> b >> c;
    if (a > b && a > c) std::cout << a;
    else if (b > a && b > c) std::cout << b;
    else std::cout << c;
}`, good: c`#include <algorithm>
#include <iostream>

int main() {
    int a, b, c;
    if (!(std::cin >> a >> b >> c)) { std::cout << "INVALID"; return 0; }
    std::cout << std::max({a, b, c});
}`, ex: '1 3 2', ans: '5 5 1', why: c`When the two biggest are **equal**, neither ‹>› is true and it falls through to c. Always test ties, zeros and negatives.` })]);
extend('while', 1, [robot('How long is the trail?', c`The trails have different lengths, with gems at unknown places. Reach the flag and pick up every gem. New questions: ‹atFlag()› and ‹onGem()›.`, { maps: ['>..*.*F', '>*.......*...*F'],
start: c`int main() {
    while (!atFlag()) {

    }
}`, sol: c`int main() {
    while (!atFlag()) {
        step();
        if (onGem()) grab();
    }
}`, need: [['while', 'Use a while loop.']], hints: [c`In each turn: take one step, then check for a gem.`] })]);
extend('while', 4, [track('Adding up the digits of 345. Fill in the table.', c`int n = 345, sum = 0;
while (n > 0) {
    int digit = n % 10;
    sum += digit;
    n /= 10;
}`, ['turn', 'digit', 'sum', 'n afterwards'], [['1', '5', '?5', '?34'], ['2', '?4', '?9', '?3'], ['3', '?3', '?12', '?0']], c`‹% 10› reads the last digit and ‹/ 10› removes it. You'll use this pair many times.`)]);
extend('for', 0, [anatomy('The three parts of a for loop', c`for (int i = 0; i < 5; i++) {
    std::cout << i;
}`, [['int i = 0;', '**Start**. Runs once, before anything else. By tradition, counters are called i, j and k.'], ['i < 5;', '**Condition**. Checked before every turn, including the first. False means the loop is over.'], ['i++', '**Step**. Runs after every turn, and then the condition is checked again. ‹i++› means add one.'], ['std::cout << i;', '**Body**. Runs with i = 0, 1, 2, 3 and 4. When i becomes 5 the condition fails, so 5 is never printed.']])]);
extend('for', 3, [robot('Climb the staircase', c`Four identical steps lead to the flag. Write the moves for **one**, and let a ‹for› loop repeat them.`, { maps: ['####F\n###..\n##..#\n#..##\n>.###'],
start: c`int main() {
    step();
    turnLeft();
    step();
    turnRight();
}`, sol: c`int main() {
    for (int i = 0; i < 4; i++) {
        step();
        turnLeft();
        step();
        turnRight();
    }
}`, need: [['\\bfor\\b', 'Use a for loop.']], hints: [c`Wrap the four lines in ‹for (int i = 0; i < 4; i++) { … }›.`] }),
make('Paint a chessboard', c`Your output becomes a picture! Print 8 rows of 8 characters, using ‹W› for a light square and ‹B› for a dark one. The top left is light. Watch it appear as you go.`, { paint: { W: '#ffe28a', B: '#7e1240' },
start: c`#include <iostream>

int main() {
    for (int row = 0; row < 8; row++) {
        for (int col = 0; col < 8; col++) {
            std::cout << 'W';
        }
        std::cout << "\n";
    }
}`, sol: c`#include <iostream>

int main() {
    for (int row = 0; row < 8; row++) {
        for (int col = 0; col < 8; col++) {
            std::cout << ((row + col) % 2 == 0 ? 'W' : 'B');
        }
        std::cout << "\n";
    }
}`, tests: [['', seq(8, r => seq(8, k => (r + k) % 2 ? 'B' : 'W').join('')).join('\n')]], hints: [c`Moving one square in any direction changes the colour. What changes by exactly 1 each time?`, c`When ‹row + col› is even, the square is light.`] })]);
extend('for', 4, [track('Fill in the running total.', c`int sum = 0;
for (int i = 1; i <= 4; i++) sum += i * i;`, ['i', 'i * i', 'sum'], [['1', '1', '?1'], ['2', '4', '?5'], ['3', '?9', '?14'], ['4', '?16', '?30']], c`‹sum› carries the result from one turn to the next. A variable like this is called an **accumulator**.`)]);
extend('functions', 0, [more('Why bother with functions?', c`Three reasons.

**Names.** ‹isPrime(n)› tells the reader what is happening. Six lines of loop make them work it out.
**Once only.** Write it once and use it a hundred times. A fix in one place fixes every use.
**Forgetting.** Once it works, you can stop thinking about how. That's how people build programs with millions of lines.

The names in the definition are **parameters**. The actual values you pass are **arguments**. ‹return› does two things: it hands back the answer and leaves the function at once.`),
anatomy('Reading a function', c`double toMiles(double km) {
    return km * 0.6214;
}`, [['double', 'The **return type**: what sort of value comes back.'], ['toMiles', 'The name you choose. A verb or a clear result works best.'], ['double km', 'A **parameter**: a local variable filled in by the caller. Separate several with commas, giving each its own type.'], ['return', 'Hand this value back and leave. Any line after a return that runs is never reached.']])]);
extend('functions', 2, [robot('Teach Amp a trick', c`Three alleys, each two squares deep with a gem at the end. Write a function ‹fetch()› for one alley, then use it three times.`, { maps: ['#*#*#*##\n#.#.#.##\n>......F'],
start: c`void turnAround() {
    turnLeft();
    turnLeft();
}

void fetch() {
    // from the corridor: go up the alley, grab, come back,
    // and end up facing along the corridor again
}

int main() {
    for (int i = 0; i < 3; i++) {
        step();
        fetch();
        step();
    }
    step();
}`, sol: c`void turnAround() {
    turnLeft();
    turnLeft();
}

void fetch() {
    turnLeft();
    step();
    step();
    grab();
    turnAround();
    step();
    step();
    turnLeft();
}

int main() {
    for (int i = 0; i < 3; i++) {
        step();
        fetch();
        step();
    }
    step();
}`, hints: [c`Go in: left, step, step, grab. Come out: turn around, step, step.`, c`Coming out, Amp faces down. One left turn faces along the corridor again.`] }),
make('Paint a sunrise', c`Write ‹char pixel(int x, int y)› for a 24 × 24 picture, where x goes right and y goes **down**. Rows from y = 16 are sea ‹S›. Above it, points within distance 7 of (12, 13) are sun ‹Y›. Everything else is sky ‹O›. The loops are written for you.`, { paint: { S: '#14586b', Y: '#ffc62e', O: '#f2557a' },
start: c`char pixel(int x, int y) {
    return 'O';
}`, sol: c`char pixel(int x, int y) {
    if (y >= 16) return 'S';
    int dx = x - 12, dy = y - 13;
    if (dx * dx + dy * dy <= 49) return 'Y';
    return 'O';
}`, h: c`#include <iostream>
int main() { for (int y = 0; y < 24; y++) { for (int x = 0; x < 24; x++) std::cout << pixel(x, y); std::cout << '\n'; } }`, tests: [['', seq(24, y => seq(24, x => y >= 16 ? 'S' : (x - 12) ** 2 + (y - 13) ** 2 <= 49 ? 'Y' : 'O').join('')).join('\n')]], hints: [c`Check the sea first, since it covers the bottom of the sun.`, c`Distance without square roots: ‹dx * dx + dy * dy <= 7 * 7›.`] })]);
extend('functions', 4, [hack('Hack: almost prime', c`This prints 1 for a prime and 0 otherwise, for n from 2 to 10,000. One symbol is wrong. Find an n that fools it.`, {
code: c`#include <iostream>

bool isPrime(int n) {
    for (int d = 2; d * d < n; d++)
        if (n % d == 0) return false;
    return true;
}
int main() {
    int n;
    std::cin >> n;
    std::cout << isPrime(n);
}`, good: c`#include <iostream>

int main() {
    int n;
    if (!(std::cin >> n) || n < 2 || n > 10000) { std::cout << "INVALID"; return 0; }
    bool prime = true;
    for (int d = 2; d * d <= n; d++) if (n % d == 0) prime = false;
    std::cout << prime;
}`, ex: '7', ans: '25', why: c`Squares of primes, such as 4, 9 and 25, slip through because ‹d * d < n› stops just short of the root. Boundary values are where bugs live.` })]);
extend('recursion', 0, [more('How can a function call itself?', c`It feels circular, but look at what happens. Each call gets its **own** fresh variables and waits for the smaller call to finish, like a stack of plates.

Asking "how many people are ahead of me in this queue?" works the same way. You ask the person in front, they ask the person in front of them, and so on. The first person knows the answer without asking: none. That's the **base case**. Then each person adds one and passes the answer back.

To write one, trust that the function already works for smaller inputs. Then ask only: how do I use that answer to get mine?`)]);
extend('recursion', 3, [make('Paint a fractal', c`Write ‹bool filled(int x, int y, int size)› for a Sierpinski triangle. A square of size 1 is filled. Otherwise split it into four quarters: the bottom right is empty, and each of the others is the same picture at half the size.`, { paint: { '#': '#ffc62e', '.': '#2a1023' },
start: c`bool filled(int x, int y, int size) {
    if (size == 1) return true;
    int half = size / 2;

    return false;
}`, sol: c`bool filled(int x, int y, int size) {
    if (size == 1) return true;
    int half = size / 2;
    if (x >= half && y >= half) return false;
    return filled(x % half, y % half, half);
}`, h: c`#include <iostream>
int main() { for (int y = 0; y < 32; y++) { for (int x = 0; x < 32; x++) std::cout << (filled(x, y, 32) ? '#' : '.'); std::cout << '\n'; } }`, tests: [['', seq(32, y => seq(32, x => x & y ? '.' : '#').join('')).join('\n')]], hints: [c`You're in the bottom right quarter when both ‹x >= half› and ‹y >= half›.`, c`Otherwise find your position within the quarter: ‹x % half›, ‹y % half›. Then ask again with half the size.`] })]);
extend('forest-boss', 0, [robot('Escape any maze', c`Find the flag in **both** mazes with one program. There's an ancient trick: keep one hand on the wall and never let go.`, { maps: ['#########\n#>..#...#\n###.#.#.#\n#...#.#.#\n#.###.#.#\n#.....#F#\n#########', '#######\n#F..#.#\n###.#.#\n#...#.#\n#.###.#\n#....>#\n#######'],
start: c`int main() {
    while (!atFlag()) {

    }
}`, sol: c`int main() {
    while (!atFlag()) {
        turnRight();
        while (!pathAhead()) turnLeft();
        step();
    }
}`, hints: [c`Before every step, prefer the right. If that's blocked try ahead, then left, then back.`, c`Turn right once. Then, while there is no path ahead, turn left. Then step.`] })]);

// ── Collections ────────────────────────────────────────────────
extend('vector', 0, [more('Why not just use many variables?', c`Imagine 1,000 temperatures. You don't want ‹t0›, ‹t1›, ‹t2› and so on, and you couldn't loop over them.

A vector is one name for a whole row of boxes, and you pick one by its number. That number can be a **variable**: ‹t[i]› inside a loop visits each in turn. This is where loops and data finally meet.

Counting begins at 0 because the number is really a distance: how many boxes to walk from the start. The first is 0 boxes away.`),
anatomy('Reading a vector', c`std::vector<int> v(5, 0);
v.push_back(7);
for (int x : v)`, [['std::vector', 'The type. It needs ‹#include <vector>› at the top.'], ['<int>', 'What each element is. It could be ‹double›, ‹std::string› or even another vector.'], ['(5, 0)', 'Start with 5 elements, all 0. With braces, ‹{5, 0}› would instead mean two elements: 5 and 0.'], ['.push_back(7)', 'The dot means "ask this object to do something". Here: add 7 at the end.'], ['int x : v', 'Read the colon as "in". For each x in v, first to last.']])]);
extend('vector', 5, [hack('Hack: the lazy maximum', c`It reads n (1 to 10) and then n whole numbers between -1000 and 1000, and prints the largest. Break it.`, {
code: c`#include <iostream>

int main() {
    int n, x, best = 0;
    std::cin >> n;
    while (n--) {
        std::cin >> x;
        if (x > best) best = x;
    }
    std::cout << best;
}`, good: c`#include <algorithm>
#include <iostream>

int main() {
    int n, x, best = -100000;
    if (!(std::cin >> n) || n < 1 || n > 10) { std::cout << "INVALID"; return 0; }
    while (n--) {
        if (!(std::cin >> x) || x < -1000 || x > 1000) { std::cout << "INVALID"; return 0; }
        best = std::max(best, x);
    }
    std::cout << best;
}`, ex: '3\n4 9 2', ans: '2\n-5 -3', why: c`If they're all negative, nothing beats 0. Start from the first element, never from a number you made up.` })]);
extend('strings', 2, [track('Every character has a number: a is 97, and capital A is 65. Work these out.', c`char c = 'd';
int position = c - 'a';
char upper = c - 'a' + 'A';`, ['c', 'position', 'upper', 'number of upper'], [["'d'", '3', "'D'", '68'], ["'f'", '?5', "'F'", '?70'], ["'z'", '?25', "'Z'", '?90']], c`Letters are numbered in a row, so subtracting ‹'a'› gives a position from 0 to 25. Half of all string puzzles use this.`)]);
extend('maps', 0, [more('How does hashing work, in plain words?', c`Think of a cloakroom with 100 numbered hooks. To find your coat quickly, turn your **name** into a hook number with a fixed rule, such as adding up the letters and taking the last two digits.

Coming back later, you apply the rule again and walk straight to the hook without searching. That rule is the **hash function**.

Sometimes two names give the same hook. That's a **collision**, and the two coats just share. With enough hooks it's rare, so finding anything takes about the same time whether there are 100 coats or 100 million.`)]);
extend('structs', 1, [anatomy('Reading a struct', c`struct Peak {
    std::string name;
    int metres = 0;
};
Peak p{"K2", 8611};
p.metres += 1;`, [['struct Peak', 'Invent a new type called Peak. Nothing is stored yet: it is a design, not an object.'], ['std::string name;', 'A **member**. Every Peak carries its own name.'], ['= 0;', 'A default, used when nobody provides a value.'], ['};', 'This closing brace needs a semicolon. Leave it out and the errors are baffling.'], ['Peak p', 'Now build a real one, called p.'], ['{"K2", 8611}', 'Fill the members in the order they were declared.'], ['p.metres', 'Reach inside with a dot.']])]);
extend('collections-boss', 1, [make('Bring a world to life', c`Conway's **Game of Life**. Each cell looks at its 8 neighbours. A live cell ‹#› survives with 2 or 3 live neighbours. A dead cell ‹.› comes alive with exactly 3. All others are dead. Cells beyond the edge count as dead.

Write ‹std::vector<std::string> evolve(const std::vector<std::string>& g)› returning the next generation. Your code runs 30 generations, and you get to watch.`, { paint: { '#': '#ffc62e', '.': '#2a1023' },
start: c`#include <string>
#include <vector>

std::vector<std::string> evolve(const std::vector<std::string>& g) {
    std::vector<std::string> next = g;

    return next;
}`, sol: c`#include <string>
#include <vector>

std::vector<std::string> evolve(const std::vector<std::string>& g) {
    std::vector<std::string> next = g;
    int R = g.size(), C = g[0].size();
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            int n = 0;
            for (int dr = -1; dr <= 1; dr++)
                for (int dc = -1; dc <= 1; dc++) {
                    if (dr == 0 && dc == 0) continue;
                    int a = r + dr, b = c + dc;
                    if (a >= 0 && b >= 0 && a < R && b < C && g[a][b] == '#') n++;
                }
            next[r][c] = (n == 3 || (n == 2 && g[r][c] == '#')) ? '#' : '.';
        }
    return next;
}`, h: c`#include <iostream>
int main() { std::vector<std::string> g(20, std::string(20, '.')); g[9][10] = g[9][11] = g[10][9] = g[10][10] = g[11][10] = '#'; g[1][2] = g[2][3] = g[3][1] = g[3][2] = g[3][3] = '#'; for (int t = 0; t < 30; t++) { for (auto& r : g) std::cout << r << '\n'; std::cout << '\n'; g = evolve(g); } }`, tests: [['', () => { let g = seq(20, () => seq(20, () => 0)); for (const [r, k] of [[9, 10], [9, 11], [10, 9], [10, 10], [11, 10], [1, 2], [2, 3], [3, 1], [3, 2], [3, 3]]) g[r][k] = 1; const f = []; for (let t = 0; t < 30; t++) { f.push(g.map(r => r.map(x => x ? '#' : '.').join('')).join('\n')); g = g.map((row, r) => row.map((x, k) => { let n = -x; for (let a = r - 1; a < r + 2; a++) for (let b = k - 1; b < k + 2; b++) n += (g[a] || [])[b] || 0; return n === 3 || (n === 2 && x) ? 1 : 0; })); } return f.join('\n\n'); }]], hints: [c`Read from ‹g› and write to ‹next›. If you change g as you go, later cells see the future.`, c`Two small loops, from -1 to 1, visit the neighbours. Skip the cell itself and check the edges.`] })]);

// ── Memory ─────────────────────────────────────────────────────
extend('pointers', 0, [more('Pointers, one more time, slowly', c`You have a friend's **house**, and a slip of paper with the **address**. They're different things. Copying the paper doesn't copy the house. Two people can hold the same address. You can cross it out and write another. And if the house is knocked down, the paper still exists, but following it leads to trouble.

A pointer is the slip of paper.

The star has two meanings, which is what confuses everyone. In a **declaration**, ‹int* p› means "p is a pointer to an int". In an **expression**, ‹*p› means "go to the address and use what's there".`),
anatomy('Every star and ampersand', c`int x = 5;
int* p = &x;
*p = 9;
int y = *p;
int* q = p;`, [['int x = 5;', 'An ordinary box. Say it lives at address 0x7ff0.'], ['int* p', 'A box meant for holding the **address** of an int.'], ['&x', '"Address of x". So p now contains 0x7ff0.'], ['*p = 9;', 'Star on the left: go there and **write**. x becomes 9.'], ['*p;', 'Star on the right: go there and **read**. y becomes a separate box holding 9.'], ['= p;', 'No star: copy the address itself. q and p now both point at x.']])]);
extend('references', 0, [more('Pointer or reference?', c`Both let you reach a variable that lives elsewhere. A **reference** is a nickname: once Robert is also called Bob, anything you do to Bob happens to Robert. You never write a star, it can't be empty, and it can't be switched to someone else.

A **pointer** is an address you hold. It can be empty (‹nullptr›), and can be aimed at something new later.

A simple rule: use a reference by default. Use a pointer when "nothing" is a possible answer or when the target must change.`)]);
extend('heap', 0, [more('Stack and heap in everyday terms', c`The **stack** is your desk. Each function puts its papers on top, and when it finishes, its papers are swept away. It's instant and tidy, but small, and nothing survives.

The **heap** is a storage warehouse. You ask for space of any size (‹new›), get a ticket with the address (a pointer), and keep it as long as you like. But nobody clears it for you. Lose the ticket without handing back the space and it stays rented until the program ends: a **leak**. Use the space after handing it back and you may be opening someone else's boxes.`)]);
extend('arrays', 2, [track('a starts at address 1000 and each int takes 4 bytes. Fill in the blanks.', c`int a[4] = {10, 20, 30, 40};
int* p = a;`, ['expression', 'address', 'value there'], [['p', '1000', '10'], ['p + 1', '?1004', '?20'], ['p + 3', '?1012', '?40'], ['&a[2]', '?1008', '?30']], c`Adding 1 to an ‹int*› moves 4 bytes. That's why ‹a[i]› is instant for any i: one multiplication, one addition.`)]);

// ── Objects ────────────────────────────────────────────────────
extend('classes', 0, [more('What is an object, really?', c`Think of a coffee machine. You press buttons (**public** functions). Inside are water, heat and pressure (**private** data). You can't reach in and set the pressure to 900, and you wouldn't want to.

A **class** is the blueprint. An **object** is one machine built from it. You can build many, each with its own water level.

This is about trust. If the only way to change the data is through functions that check it, the data is always sensible, and when something is wrong there are only a few places to look.`)]);
extend('classes', 1, [anatomy('Reading a class', c`class Oxygen {
public:
    explicit Oxygen(int p) : level_{p} {}
    int level() const { return level_; }
private:
    int level_;
};`, [['class Oxygen', 'Like a struct, except members are private unless you say otherwise.'], ['public:', 'From here on, anyone may use these.'], ['explicit', 'Forbids silent conversions, so an int can never turn into an Oxygen by accident.'], ['Oxygen(int p)', 'The **constructor**: same name as the class, no return type. It runs once, when an object is created.'], [': level_{p}', 'The **initialiser list**. Members are given their first values here, before the body runs.'], ['const {', 'A promise that this function will not change the object.'], ['private:', 'Only this class\'s own functions can touch what follows.']])]);
extend('virtual', 0, [more('Why would I want this?', c`Suppose a game has yaks, goats and pikas. Without virtual functions, the code that moves them needs an ‹if› for each kind, and every new animal means hunting down every one of those ifs.

With them, the loop says ‹animal.move()› and each animal knows how. Add a snow leopard and the loop doesn't change at all.

That's **polymorphism**: one request, many behaviours. The caller knows **what** to ask for. The object knows **how**.`)]);
extend('move', 0, [more('Moving, explained with houses', c`You're giving a friend your furniture. **Copying** means building an identical set of everything, which is slow. **Moving** means handing over the house keys: instant, whatever the amount of furniture, and now your key ring is empty.

A vector is a small key ring: a pointer, a size and a capacity. The furniture is the block on the heap.

An **rvalue** is a value nobody will use again, such as the result of a function. C++ spots those and moves from them automatically. ‹std::move(x)› just labels x as "nobody needs this any more".`)]);

// ── Generic ────────────────────────────────────────────────────
extend('templates', 1, [anatomy('Reading a template', c`template <typename T>
T largest(const std::vector<T>& v) {
    T best = v.at(0);`, [['template', 'What follows is a pattern, not yet a function.'], ['<typename T>', 'T stands for a type to be decided later. Any name works, but T is traditional.'], ['T largest', 'Returns whatever T turns out to be.'], ['const std::vector<T>& v', 'Pass it a ‹vector<int>› and the compiler works out that T is int. This is called **deduction**.'], ['T best', 'Every T in the pattern is replaced by the same type.']])]);
extend('lambdas', 0, [anatomy('Reading a lambda', c`auto big = [limit](int x) -> bool { return x > limit; };`, [['auto big', 'Every lambda has its own secret type with no name you could write, so let ‹auto› work it out.'], ['[limit]', 'The **capture**. Take a copy of the outside variable ‹limit› along. ‹[&]› would reach all of them by reference.'], ['(int x)', 'Parameters, as in any function.'], ['-> bool', 'The return type. Usually left out, because the compiler can tell.'], ['{ return x > limit; }', 'The body. It runs when you call ‹big(5)›, not when it is written.']])]);
extend('bigo', 0, [more('Big O without the maths', c`You're looking for a name in a phone book of a million people.

**O(n)**: read every line. Double the book, double the work.
**O(log n)**: open the middle, discard half, repeat. Double the book and you need just **one** more look.
**O(n²)**: compare everybody with everybody else. Double the book, four times the work.
**O(1)**: the name is on a bookmark. The size of the book is irrelevant.

To find it in code: count how many times the innermost line runs. A loop to n gives n. A loop inside a loop gives n × n. Halving each time gives log n.`)]);
extend('threads', 0, [more('Threads in a kitchen', c`One cook can chop, then boil, then wash up. Two cooks can work at once, sharing the kitchen. Dinner is ready sooner, unless both reach for the only knife.

The cooks are **threads**, the kitchen is **memory**, and the knife is shared data. A **mutex** is the rule "take the token before you use the knife, and give it back afterwards".

If they spend their time waiting for the token, two cooks are no faster than one. The best plan gives each cook their own board, knife and vegetables.`)]);

// ── Arena-only problems ────────────────────────────────────────
ARENA.push(
contest('Digit dance', 800, ['maths'], c`1 ≤ n ≤ 10¹⁸`, c`Replace n by the sum of its digits until one digit is left. Print that digit and how many replacements it took.`, {
start: CPT('    long long n;\n    cin >> n;\n\n'), sol: CPT(`    long long n;
    cin >> n;
    int k = 0;
    while (n > 9) {
        long long s = 0;
        while (n) { s += n % 10; n /= 10; }
        n = s;
        k++;
    }
    cout << n << " " << k << "\\n";
`), tests: [['987', '6 2'], ['5', '5 0'], ['999999999999999999', '9 2']], hints: [c`An inner loop adds the digits. An outer loop repeats while n is above 9.`] }),
contest('Squeeze', 900, ['strings'], c`1 ≤ length ≤ 100,000, lowercase letters`, c`Compress a word: each run of equal letters becomes the letter followed by the run's length. Print the compressed word if it's **strictly shorter**, otherwise the original.`, {
start: CPT('    string s;\n    cin >> s;\n\n'), sol: CPT(`    string s, t;
    cin >> s;
    for (size_t i = 0, j; i < s.size(); i = j) {
        for (j = i; j < s.size() && s[j] == s[i]; j++) {}
        t += s[i] + to_string(j - i);
    }
    cout << (t.size() < s.size() ? t : s) << "\\n";
`), tests: [['aaabbbbc', 'a3b4c1'], ['abc', 'abc'], ['aabb', 'aabb'], [() => 'z'.repeat(100000), 'z100000']], hints: [c`Let j run ahead from i to the end of the run, then jump i to j.`] }),
contest('Best stretch', 1100, ['dp'], c`1 ≤ n ≤ 100,000 and |aᵢ| ≤ 10⁹`, c`Print the largest possible sum of one or more **consecutive** elements.`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    long long n, x, here = 0, best = LLONG_MIN;
    cin >> n;
    while (cin >> x) {
        here = max(here, 0LL) + x;
        best = max(best, here);
    }
    cout << best << "\\n";
`), tests: [['9\n-2 1 -3 4 -1 2 1 -5 4', '6'], ['3\n-5 -2 -9', '-2'], [() => '100000\n' + seq(100000, () => 1000000000).join(' '), '100000000000000']], hints: [c`What is the best stretch **ending here**? Either extend the previous one or start again.`] }),
contest('Tidy calendar', 1200, ['sorting'], c`1 ≤ n ≤ 50,000 and 0 ≤ l ≤ r ≤ 10⁹`, c`Read n closed intervals l r. Merge those that overlap or share an endpoint. Print how many remain and their total length (sum of r - l).`, {
start: CPT('    int n;\n    cin >> n;\n\n'), sol: CPT(`    int n;
    cin >> n;
    vector<pair<long long, long long>> v(n);
    for (auto& [l, r] : v) cin >> l >> r;
    sort(v.begin(), v.end());
    long long count = 0, total = 0, end = -1;
    for (auto [l, r] : v) {
        if (l > end) { count++; total += r - l; end = r; }
        else if (r > end) { total += r - end; end = r; }
    }
    cout << count << " " << total << "\\n";
`), tests: [['4\n1 3\n2 6\n8 10\n10 12', '2 9'], ['2\n1 10\n3 4', '1 9'], ['1\n5 5', '1 0'], [() => '50000\n' + seq(50000, i => (i * 2) + ' ' + (i * 2 + 1)).join('\n'), '50000 50000']], hints: [c`Sort by left end. Then each interval either starts a new block or stretches the current one.`] }),
contest('Snail trail', 1200, ['simulation'], c`1 ≤ R, C ≤ 200`, c`Read R and C, then an R × C grid of integers. Print them in clockwise spiral order from the top left, separated by spaces.`, {
start: CPT('    int R, C;\n    cin >> R >> C;\n\n'), sol: CPT(`    int R, C;
    cin >> R >> C;
    vector<vector<int>> g(R, vector<int>(C));
    for (auto& row : g) for (int& x : row) cin >> x;
    int top = 0, bottom = R - 1, left = 0, right = C - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) cout << g[top][c] << " ";
        top++;
        for (int r = top; r <= bottom; r++) cout << g[r][right] << " ";
        right--;
        if (top <= bottom) for (int c = right; c >= left; c--) cout << g[bottom][c] << " ";
        bottom--;
        if (left <= right) for (int r = bottom; r >= top; r--) cout << g[r][left] << " ";
        left++;
    }
`), tests: [['3 3\n1 2 3\n4 5 6\n7 8 9', '1 2 3 6 9 8 7 4 5'], ['1 4\n1 2 3 4', '1 2 3 4'], ['3 1\n1\n2\n3', '1 2 3'], ['2 3\n1 2 3\n4 5 6', '1 2 3 6 5 4']], hints: [c`Keep four walls: top, bottom, left and right. Walk along one, then move it inwards.`, c`Check that a row or column remains before the third and fourth walks.`] }),
contest('Close pairs', 1700, ['binary search', 'two pointers'], c`2 ≤ n ≤ 50,000, 0 ≤ aᵢ ≤ 10⁹ and 1 ≤ k ≤ n(n-1)/2`, c`Take the absolute difference of every pair of positions. Print the k-th smallest of these differences. Input: n k, then the numbers.`, {
start: CPT('    long long n, k;\n    cin >> n >> k;\n\n'), sol: CPT(`    long long n, k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    long long lo = 0, hi = a.back() - a[0];
    while (lo < hi) {
        long long mid = (lo + hi) / 2, pairs = 0;
        for (int r = 0, l = 0; r < n; r++) {
            while (a[r] - a[l] > mid) l++;
            pairs += r - l;
        }
        if (pairs >= k) hi = mid;
        else lo = mid + 1;
    }
    cout << lo << "\\n";
`), tests: [['3 1\n1 3 1', '0'], ['4 5\n1 4 9 16', '12'], ['2 1\n0 1000000000', '1000000000'], [() => '50000 49999\n' + seq(50000, i => i * 7).join(' '), '7']], hints: [c`Too many pairs to list. Ask instead: how many pairs have a difference of **at most** D?`, c`Sort, then count those with two pointers in O(n). Binary search on D.`] }),
);
assemble();
