// The observatory: C++ for Computational Engineering. film: how the site plays back a program's output (see js/sim.js).
// reel: a second main that runs with the learner's own code after a challenge passes, and becomes a film.
const about = (why, learn, l) => Object.assign(l, { why, learn });
const reel = (kind, code) => ({ kind, code });
world('science', 'The observatory', '#2b1362', 'C++ for Computational Engineering. Simulate bridges, wings, orbits, heat, waves, fluids, a quantum particle and galaxies, and turn your own code into films. Every simulation here is live, so touch everything.', [

about('Computers cannot do calculus. They subtract, divide and hope the step was small enough. Knowing when that works is where all simulation begins.', ['Estimate a slope from two nearby points', 'Explain why a smaller step can make the answer worse', 'Compare doubles safely'],
lesson('slopes', 'How small is small enough?', 'Derivatives, rounding and the best step size', [
say(c`The **derivative** of a curve is its slope at one point. Your car's speed is the derivative of its position.

A computer finds it the way you would with a ruler: take two points close together, and divide the rise by the run. The gap between them is called **h**.

Smaller h should mean a better answer. Drag the slider and see if that's true.`),
say(c`**From zero: what is a slope?** A road that climbs 3 metres while you walk 10 has a slope of 3 / 10 = 0.3. Rise divided by run. That's all.

On a straight road the slope is the same everywhere. On a curve it changes from point to point, so we ask for the slope **right here**.

You already use this. If a car is at 20 m after 2.0 seconds, and at 22.1 m after 2.1 seconds, its speed is about (22.1 - 20) / 0.1 = 21 metres per second. Speed is the slope of position. Acceleration is the slope of speed. A growth rate is the slope of a population.`),
viz('tangent'),
say(c`**The formula, with real numbers.** Take f(x) = x² and ask for the slope at x = 3. The rule is (f(3 + h) - f(3)) / h.

h = 1 gives (16 - 9) / 1 = **7**
h = 0.1 gives (9.61 - 9) / 0.1 = **6.1**
h = 0.01 gives (9.0601 - 9) / 0.01 = **6.01**

It's heading for 6, which is the true slope. The error is exactly h here: ten times smaller h, ten times smaller error. That's the falling line on the left of the chart.

**The two-sided trick.** Step forwards and backwards by h, and divide by 2h: (f(3 + h) - f(3 - h)) / 2h. With h = 0.1 that's (9.61 - 8.41) / 0.2 = **6 exactly**. The errors on the two sides cancel. In general its error shrinks like h², so ten times smaller h gives a hundred times smaller error.`),
trace('one slope, slowly', c`double x = 3, h = 0.5;
double ahead = (x + h) * (x + h);
double here = x * x;
double rise = ahead - here;
double slope = rise / h;`, [{ l: 1, s: { main: { x: 3, h: 0.5 } }, n: 'We want the slope of x² at x = 3, and we look half a step ahead.' }, { l: 2, s: { main: { x: 3, h: 0.5, ahead: 12.25 } }, n: 'The height at 3.5 is 3.5 × 3.5 = 12.25.' }, { l: 3, s: { main: { x: 3, h: 0.5, ahead: 12.25, here: 9 } }, n: 'The height where we stand is 9.' }, { l: 4, s: { main: { x: 3, h: 0.5, ahead: 12.25, here: 9, rise: 3.25 } }, n: 'The curve rose by 3.25 over that distance.' }, { l: 5, s: { main: { x: 3, h: 0.5, ahead: 12.25, here: 9, rise: 3.25, slope: 6.5 } }, n: '3.25 / 0.5 = 6.5. The true answer is 6, so the error is 0.5, the same as h.' }]),
run(c`#include <cmath>
#include <iostream>

int main() {
    double truth = std::cos(1.0);          // the exact slope of sin at 1

    for (int k = 1; k <= 15; k += 2) {
        double h = std::pow(10.0, -k);
        double slope = (std::sin(1.0 + h) - std::sin(1.0)) / h;
        std::cout << "h = 1e-" << k << "   error = " << std::abs(slope - truth) << "\n";
    }
}`, { note: 'Try the two-sided version: (sin(1 + h) - sin(1 - h)) / (2 * h). Which h is best now?' }),
more('Why does it get worse?', c`A ‹double› keeps about 16 digits. sin(1) and sin(1.00000000000001) agree in nearly all of them.

When you subtract two almost equal numbers, the matching digits cancel, and only the last few unreliable ones are left. Then you divide by a tiny h, which makes that leftover noise huge. It's like weighing a ship with and without its captain to find the captain's weight.`),
say(c`**Two errors pulling in opposite directions.** Every numerical method has both, so it's worth knowing them by name.

**Truncation error** comes from the maths: a finite step isn't an infinitely small one. It shrinks as h shrinks. For the one-sided rule it's about h.

**Rounding error** comes from the machine: each height is off by about 1e-16, and you divide that by h. So it **grows** as h shrinks, like 1e-16 / h.

The best h is where the two are equal. For the one-sided rule, h = 1e-16 / h gives h = **1e-8**. For the two-sided rule, h² = 1e-16 / h gives h of about **1e-5**. Look at the chart again: the bottom of each V sits right there.`),
anatomy('The slope, piece by piece', c`double h = std::pow(10.0, -k);
double slope = (std::sin(1.0 + h) - std::sin(1.0)) / h;
double error = std::abs(slope - truth);`, [['std::pow(10.0, -k)', '10 to the power -k, so k = 3 gives 0.001. This is how the loop tries smaller and smaller steps.'], ['std::sin(1.0 + h)', 'The height of the curve a little way ahead.'], ['- std::sin(1.0)', 'Minus the height here. That difference is the **rise**. When h is tiny, this subtraction is where the digits are lost.'], ['/ h', 'Divided by the **run**. Any noise in the rise is magnified by 1/h.'], ['std::abs(slope - truth)', 'How far off we are, ignoring the sign. ‹std::abs› from ‹<cmath>› works on doubles.']]),
quiz(c`What does ‹0.1 + 0.2 == 0.3› give?`, ['false', 'true', 'It does not compile', 'It depends on the day'], c`0.1 and 0.2 can't be stored exactly in binary, just as 1/3 can't be written exactly in decimal. The sum is 0.30000000000000004.`),
bug('This loop should stop at 1.0, but it runs forever. Which line is to blame?', c`double t = 0.0;
while (t != 1.0) {
    t += 0.1;
    advance(t);
}`, 2, c`After ten steps t is 0.9999999999999999, so it's never exactly 1.0. Count steps with an int, or write ‹while (t < 1.0 - 1e-9)›.`),
more('How can a function be handed to another function?', c`You've seen lambdas such as ‹[](double x) { return x * x; }›. Every lambda has its own secret type that you can't write down.

‹template <typename F>› says "F is whatever type you hand me". The compiler then makes a version of ‹derivative› for that exact lambda. Inside, you call it like any function: ‹f(x + h)›.`),
make('Slope of anything', c`Write a function template ‹derivative(f, x)› that returns the slope of ‹f› at ‹x› as a ‹double›.

Use the two-sided formula: (f(x + h) - f(x - h)) / (2h), with h = 1e-5.`, {
start: c`template <typename F>
double derivative(F f, double x) {
    // your code here
    return 0;
}`,
sol: c`template <typename F>
double derivative(F f, double x) {
    const double h = 1e-5;
    return (f(x + h) - f(x - h)) / (2 * h);
}`, h: c`#include <cmath>
#include <iostream>
int main() {
    std::cout << derivative([](double x) { return x * x * x; }, 2.0) << "\n";
    std::cout << derivative([](double x) { return std::sin(x); }, 1.0) << "\n";
    std::cout << derivative([](double x) { return 5 * x; }, 100.0) << "\n";
}`, tests: [['', '12\n0.540302\n5']], ex: [['derivative(x * x * x, at 2)', '12'], ['derivative(sin, at 1)', '0.540302']],
hints: [c`F is a lambda, so call it like any function: ‹f(x + h)›.`, c`Mind the brackets: divide by ‹(2 * h)›, not by 2 and then times h.`],
reel: reel('line', c`#include <cmath>
#include <iostream>
int main() {
    for (int frame = 0; frame < 40; frame++) {
        double p = frame * 0.157;
        auto f = [p](double x) { return std::sin(x) * std::cos(2 * x + p); };
        for (int i = 0; i < 80; i++) std::cout << std::round(derivative(f, i * 0.08) * 100) / 100 << ' ';
        std::cout << '\n';
    }
}`), why: c`One small template now works on every smooth function there is. The film shows the slope of a moving wave, found by your code at 80 points per frame.` }),
])),

about('Graphics, robotics, search engines and neural networks all run on one operation: multiplying by a matrix. Seeing what it does makes the arithmetic easy to remember.', ['Say what a matrix does to space', 'Multiply a matrix by a vector', 'Solve a system of equations by elimination'],
lesson('matrices', 'Matrices that bend space', 'Transformations, eigenvectors and linear systems', [
say(c`A **matrix** is a grid of numbers. A 2 × 2 one is a machine: put in a point (x, y), get out a new point.

Its first **column** says where the x arrow lands. Its second column says where the y arrow lands. Everything else follows along.`),
say(c`**From zero: what is a vector?** An arrow. (4, 5) means "go 4 to the right and 5 up". You can add arrows by walking one after the other, and stretch an arrow by multiplying it by a number.

Two arrows are special: **x** = (1, 0), one step right, and **y** = (0, 1), one step up. Every other arrow is a mixture of them. (4, 5) is 4 of the first plus 5 of the second.

So if you know where a machine sends those two arrows, you know where it sends **everything**. A matrix writes down exactly those two answers, side by side.`),
viz('warp'),
say(c`**Multiplying, two ways.** Take the matrix with rows (1, 2) and (3, 1), and the vector (2, 3).

**By columns** (what it means): the columns are (1, 3) and (2, 1). Take 2 of the first and 3 of the second: 2·(1, 3) + 3·(2, 1) = (2 + 6, 6 + 3) = **(8, 9)**.

**By rows** (how it's usually coded): the first row meets the vector, 1·2 + 2·3 = **8**. Then the second row, 3·2 + 1·3 = **9**.

The same numbers get multiplied either way. Think in columns, and code in rows.

**The determinant** of the matrix with rows (a, b) and (c, d) is a·d - b·c. It tells you how areas grow. Here it's 1·1 - 2·3 = -5: areas become 5 times bigger, and the minus sign means that the picture is flipped over.

**An eigenvector** is an arrow that comes out pointing the same way. The matrix with rows (2, 1) and (1, 2) sends (1, 1) to (3, 3). Same direction, 3 times longer. That 3 is its **eigenvalue**. Bridges have eigenvectors too: they're the shapes in which the bridge naturally sways.`),
guess(c`#include <iostream>

int main() {
    int m[2][2] = {{2, 1},
                   {0, 3}};
    int v[2] = {4, 5};

    for (int row = 0; row < 2; row++) {
        int sum = 0;
        for (int col = 0; col < 2; col++) sum += m[row][col] * v[col];
        std::cout << sum << " ";
    }
}`, '13 15', c`Each row is matched with the vector: 2·4 + 1·5 = 13, then 0·4 + 3·5 = 15.`),
run(c`#include <cmath>
#include <iostream>

int main() {
    // turn by 0.12 radians and shrink by 1%, over and over
    double a = 0.12, k = 0.99;
    double m[2][2] = {{k * std::cos(a), -k * std::sin(a)},
                      {k * std::sin(a),  k * std::cos(a)}};
    double x = 1, y = 0;

    for (int i = 0; i < 450; i++) {
        std::cout << x << " " << y << "\n";
        double nx = m[0][0] * x + m[0][1] * y;
        double ny = m[1][0] * x + m[1][1] * y;
        x = nx;
        y = ny;
    }
}`, { film: 'path', note: 'Your output becomes a film. Change k to 1.0 for a perfect circle, or a to 2.4 for a flower.' }),
anatomy('One matrix step, piece by piece', c`double m[2][2] = {{k * std::cos(a), -k * std::sin(a)},
                  {k * std::sin(a),  k * std::cos(a)}};
double nx = m[0][0] * x + m[0][1] * y;
double ny = m[1][0] * x + m[1][1] * y;
x = nx;`, [['{k * std::cos(a), -k * std::sin(a)}', 'The top row. Read the first **column** instead: (cos a, sin a) is where the x arrow points after turning by the angle a.'], ['{k * std::sin(a),  k * std::cos(a)}', 'The bottom row. The second column, (-sin a, cos a), is the y arrow after the same turn. The k shrinks everything a little.'], ['m[0][0] * x + m[0][1] * y', 'Row 0 meets the vector. That gives the new x.'], ['m[1][0] * x + m[1][1] * y', 'Row 1 meets the **same old** vector. That is why the new values go into nx and ny first.'], ['x = nx', 'Only now is it safe to overwrite x. Doing it earlier would spoil the line for ny.']]),
quiz('A matrix squashes the whole plane onto one line. What follows?', ['Its determinant is 0 and it has no inverse', 'Its determinant is 1', 'It is a rotation', 'Nothing special'], c`Many points land on the same spot, so there's no way to tell where they came from. ‹det = 0› is the warning sign that a system has no unique solution.`),
say(c`**Working backwards: solving a system.** Two teas and one coffee cost 3. One tea and three coffees cost 5. What does each cost?

2x + y = 3
x + 3y = 5

That's a matrix question: which vector does this matrix send to (3, 5)?

**Eliminate.** Half of the first line is x + 0.5y = 1.5. Take it away from the second line: x disappears, and 2.5y = 3.5 is left, so y = **1.4**.

**Go back up.** Put y into the first line: 2x + 1.4 = 3, so x = **0.8**.

With a hundred unknowns you do the same. Clear the first column below the diagonal, then the second, and so on, until you have a triangle. Then climb back up from the last row.

**Why pivoting?** You divide by the number on the diagonal. If it's 0, that fails. If it's tiny, you magnify every rounding error, just as with a tiny h. So before each column, swap up the row with the biggest number there.`),
trace('elimination on the tea shop', c`// 2x +  y = 3
//  x + 3y = 5
double k = 1.0 / 2.0;
double a = 3 - k * 1;
double b = 5 - k * 3;
double y = b / a;
double x = (3 - 1 * y) / 2;`, [{ l: 3, s: { main: { k: 0.5 } }, n: 'How much of row 1 to subtract from row 2, so that its x becomes 0: 1 / 2.' }, { l: 4, s: { main: { k: 0.5, a: 2.5 } }, n: 'The y part of row 2: 3 - 0.5 × 1 = 2.5.' }, { l: 5, s: { main: { k: 0.5, a: 2.5, b: 3.5 } }, n: 'Do the same to the right-hand side: 5 - 0.5 × 3 = 3.5. Now row 2 reads 2.5y = 3.5.' }, { l: 6, s: { main: { k: 0.5, a: 2.5, b: 3.5, y: 1.4 } }, n: 'One unknown left, so divide.' }, { l: 7, s: { main: { k: 0.5, a: 2.5, b: 3.5, y: 1.4, x: 0.8 } }, n: 'Back up to row 1, which now has only x unknown.' }]),
make('Solve the system', c`Write ‹solve(A, b)› that finds x so that A·x = b, using **Gaussian elimination**.

1. For each column, find the row at or below the diagonal with the largest absolute value there, and swap it up. This is called pivoting.
2. Subtract multiples of that row from the rows below, so that the column becomes 0 under the diagonal.
3. Work back from the last row to find each x.

The system always has exactly one solution.`, {
start: c`#include <cmath>
#include <utility>
#include <vector>

using Matrix = std::vector<std::vector<double>>;

std::vector<double> solve(Matrix A, std::vector<double> b) {
    int n = b.size();
    std::vector<double> x(n);

    return x;
}`,
sol: c`#include <cmath>
#include <utility>
#include <vector>

using Matrix = std::vector<std::vector<double>>;

std::vector<double> solve(Matrix A, std::vector<double> b) {
    int n = b.size();
    std::vector<double> x(n);
    for (int col = 0; col < n; col++) {
        int best = col;
        for (int r = col + 1; r < n; r++)
            if (std::abs(A[r][col]) > std::abs(A[best][col])) best = r;
        std::swap(A[col], A[best]);
        std::swap(b[col], b[best]);
        for (int r = col + 1; r < n; r++) {
            double k = A[r][col] / A[col][col];
            for (int j = col; j < n; j++) A[r][j] -= k * A[col][j];
            b[r] -= k * b[col];
        }
    }
    for (int r = n - 1; r >= 0; r--) {
        double sum = b[r];
        for (int j = r + 1; j < n; j++) sum -= A[r][j] * x[j];
        x[r] = sum / A[r][r];
    }
    return x;
}`, h: c`#include <iostream>
void show(const std::vector<double>& x) { for (double v : x) std::cout << std::round(v * 1000) / 1000 + 0.0 << ' '; std::cout << '\n'; }
int main() {
    show(solve({{2, 1}, {1, 3}}, {3, 5}));
    show(solve({{0, 1}, {1, 0}}, {2, 3}));
    show(solve({{2, 1, -1}, {-3, -1, 2}, {-2, 1, 2}}, {8, -11, -3}));
    show(solve({{1e-20, 1}, {1, 1}}, {1, 2}));
}`, tests: [['', '0.8 1.4\n3 2\n2 3 -1\n1 1']], ex: [['solve({{2, 1}, {1, 3}}, {3, 5})', '0.8 1.4'], ['solve({{0, 1}, {1, 0}}, {2, 3})', '3 2']], note: 'Check the first: 2 × 0.8 + 1.4 = 3, and 0.8 + 3 × 1.4 = 5.',
hints: [c`Swap whole rows with ‹std::swap(A[col], A[best])›, and swap b in the same way.`, c`The multiple to subtract from row r is ‹A[r][col] / A[col][col]›. Do the same to b[r].`, c`Going back up: x[r] = (b[r] minus every A[r][j]·x[j] with j > r) / A[r][r].`], why: c`The last test has 1e-20 on the diagonal. Without pivoting you'd divide by it and lose everything. Real engineering codes solve systems with millions of rows on the same idea.` }),
])),

about('Every bridge, roof and crane is designed by working out the force in each part before anything is built. This is the daily work of a civil engineer, and it runs on the matrices from the last lesson.', ['Tell tension from compression', 'Work out supports, bending moments and stress by hand', 'Write a function that finds the bending moment under any set of loads'],
lesson('bridge', 'Build a bridge that holds', 'Civil engineering: forces, beams and trusses', [
say(c`**From zero: what does a force do inside a bar?** Pull a rope and it goes tight. Every piece of it is being pulled apart. That's **tension**. Push the ends of a pencil together and it's being squashed. That's **compression**.

Those are the only two things a straight bar in a frame can feel along its length. Steel cables are great in tension and useless in compression. Concrete is the reverse, which is why we put steel rods inside it.

**Why do bridges have triangles?** Pin four sticks into a square and you can lean it over with a finger. Pin three into a triangle, and it can't change shape unless a stick changes length. So a frame of triangles, a **truss**, is stiff using very little material.

Here's one. Teal bars are being pulled, coral bars are being pushed, and a thicker glow means more force. Drag the truck. Then tap a bar to remove it.`),
viz('truss'),
say(c`**How does the computer know every force?** With one law: **nothing is moving, so the forces at every joint must cancel out.**

At each joint you can write two equations: the left-right forces add up to 0, and so do the up-down forces. This bridge has 13 joints, so that's 26 equations. The unknowns are the forces in 23 bars, plus 3 at the supports. 26 equations and 26 unknowns: precisely the kind of system your ‹solve(A, b)› handles.

That's why removing a single bar brings it down. With 25 unknowns there's no longer a way to satisfy all 26 equations. Real bridges carry spare bars for safety, which engineers call **redundancy**.

**Why do the middle bars break first?** The bridge wants to sag in the middle. The top gets squashed and the bottom gets stretched, most of all at the centre. Make the bridge taller and those forces fall. A tall truss is a long lever, and a long lever needs less force.`),
say(c`**Now a simple beam, by hand.** A plank of length 10 m rests on a support at each end. Someone weighing 12 stands 4 m from the left. (Use any unit of weight you like.)

**Step 1: the supports.** Together they push up with 12. The nearer one carries more. Turning about the left end must balance: right × 10 = 12 × 4, so **right = 4.8** and **left = 12 - 4.8 = 7.2**.

**Step 2: the bending moment.** This measures how hard the plank is being bent at a point: force × distance. Stand at x and look only to your left. The support pushes up with 7.2 at a distance x, so the moment is 7.2 · x. Under the person, at x = 4, that's **28.8**.

Go past the person, and their weight now pushes down on your left side: at x = 8, 7.2 · 8 - 12 · 4 = **9.6**. At the right end it's back to 0.

So the plank is bent the most right under the person. That's where it'll break.`),
track(c`The plank is 10 m long. A load of 20 stands 5 m from the left, right in the middle. Fill in the two supports, and the bending moment under the load.`, c`right  = weight * distance / span
left   = weight - right
moment = left * distance`, ['right', 'left', 'moment'], [['?10', '?10', '?50']], c`In the middle, each support takes half. The moment is 10 × 5 = 50. For the same load, the middle is always the worst place to stand.`),
say(c`**From moment to breaking: stress.** Stress is force shared over an area. Ten people on a snow shoe don't sink, but one person on a stiletto heel does. A material breaks when its stress passes a limit.

When a rectangular beam bends, the top is squashed, the bottom is stretched, and the middle feels nothing. For width b and height h, the highest stress is

**stress = 6 · moment / (b · h²)**

Look at that square on h. A beam **twice as wide** is twice as strong. A beam **twice as tall** is four times as strong, for the same amount of extra wood. That's why floor joists stand on their thin edge, and why steel beams are shaped like the letter I: the material sits at the top and bottom, where the work is.`),
run(c`#include <cmath>
#include <iostream>

int main() {
    const double span = 40;             // metres
    const double stiffness = 9e6;       // E times I, in kN m2: how hard the beam is to bend
    const double truck = 400;           // kN, about 40 tonnes

    for (double at = 1; at < 40; at += 1) {            // the truck drives across
        for (double x = 0; x <= span; x += 0.5) {      // the sag at every half metre
            double near = x, a = at;
            if (x > at) { near = span - x; a = span - at; }          // measure from the other end
            double b = span - a;
            double sag = truck * b * near * (span * span - b * b - near * near) / (6 * span * stiffness);
            std::cout << std::round(-sag * 1000 * 10) / 10 << " ";   // millimetres, downwards
        }
        std::cout << "\n";
    }
}`, { film: 'line', note: 'The shape of the bridge as the truck crosses, exaggerated. In the numbers, find the largest sag: about 59 mm. Make the span 80 and it sags 8 times as much, because sag grows with the cube of the length.' }),
anatomy('The sag formula, piece by piece', c`double near = x, a = at;
if (x > at) { near = span - x; a = span - at; }
double b = span - a;
double sag = truck * b * near * (span * span - b * b - near * near) / (6 * span * stiffness);`, [['double near = x, a = at', 'The point we ask about, and the truck, both measured from the left end.'], ['if (x > at)', 'The textbook formula holds only up to the load. Beyond it, look at the bridge in a mirror: measure both from the right.'], ['double b = span - a', 'The distance from the truck to the far end.'], ['truck * b * near', 'More weight gives more sag. At the ends, near is 0, so the sag is 0: the supports don\'t move.'], ['span * span - b * b - near * near', 'Gives the curve its smooth shape. It comes from adding up all the tiny bends along the beam.'], ['6 * span * stiffness', 'Stiffer material (E) or a better shape (I) means less sag.']]),
quiz('You have one plank, 5 cm by 20 cm. How should you lay it across a stream?', ['Standing on its thin edge, 20 cm tall', 'Flat, 20 cm wide', 'It makes no difference', 'At an angle'], c`Height counts squared. On its edge: 5 · 20² = 2000. Flat: 20 · 5² = 500. It's **four times** stronger on its edge. (In real life, stop it from tipping over!)`),
make('Will it hold?', c`Write ‹moment(span, loads, x)›: the bending moment at x in a beam resting on supports at 0 and ‹span›, with any number of loads on it.

1. The left support carries, for every load, weight · (span - at) / span. Add them up.
2. The moment at x is left · x, minus weight · (x - at) for every load that stands to the **left** of x.`, {
start: c`#include <vector>

struct Load {
    double weight;
    double at;        // distance from the left end
};

double moment(double span, const std::vector<Load>& loads, double x) {

    return 0;
}`,
sol: c`#include <vector>

struct Load {
    double weight;
    double at;        // distance from the left end
};

double moment(double span, const std::vector<Load>& loads, double x) {
    double left = 0;
    for (const Load& l : loads) left += l.weight * (span - l.at) / span;

    double m = left * x;
    for (const Load& l : loads)
        if (l.at < x) m -= l.weight * (x - l.at);
    return m;
}`, h: c`#include <cmath>
#include <iostream>
double r(double v) { return std::round(v * 1000) / 1000 + 0.0; }
int main() {
    std::vector<Load> one{{12, 4}}, two{{10, 2}, {10, 8}};
    std::cout << r(moment(10, one, 4)) << ' ' << r(moment(10, one, 8)) << ' ' << r(moment(10, one, 10)) << '\n';
    std::cout << r(moment(10, two, 5)) << ' ' << r(moment(10, two, 2)) << ' ' << r(moment(10, {}, 5)) << '\n';
}`, tests: [['', '28.8 9.6 0\n20 20 0']], ex: [['span 10, load 12 at 4, asked at x = 4', '28.8'], ['the same beam at x = 8', '9.6'], ['loads of 10 at 2 and at 8, asked at x = 5', '20']],
hints: [c`Use two separate loops: one to find the left support, then one to subtract the loads that you've already walked past.`, c`A load counts only if ‹l.at < x›.`, c`At the far end the answer must come out as 0. That's a good check that your supports are right.`],
reel: reel('line', c`#include <cmath>
#include <iostream>
int main() {
    for (int f = 0; f < 50; f++) {
        double front = f * 0.9 - 4;
        std::vector<Load> truck;
        for (double back : {0.0, 3.0, 8.0}) { double at = front - back + 4; if (at > 0 && at < 40) truck.push_back({back ? 14.0 : 6.0, at}); }
        for (int i = 0; i <= 80; i++) std::cout << std::round(moment(40, truck, i * 0.5) * 10) / 10 << ' ';
        std::cout << '\n';
    }
}`), why: c`That's a real design check. The film shows the bending in a 40 m bridge as a truck with three axles drives over it: straight lines between the wheels, and a corner under each one. Engineers take the highest point of all those curves and make the beam strong enough for it, with a generous safety margin.` }),
])),

about('Planets, circuits, medicines in the blood and falling skydivers all obey rules about how fast things change. Follow the rule in small steps and you can see the future.', ['Step a system forward with Euler and RK4', 'Explain why Euler gains energy', 'Write a solver that works for any equation'],
lesson('futures', 'Predict the future', 'Differential equations, Euler and Runge-Kutta', [
say(c`A **differential equation** tells you how fast something is changing right now. For a planet: gravity changes the velocity, and velocity changes the position.

**Euler's method** believes that rule for a whole step: new = old + step × rate. **RK4** looks at the rate four times within the step and takes a careful average.`),
say(c`**From zero: a rule about change.** Hot coffee cools quickly at first, then slowly. The rule: each minute it loses 10% of the **gap** between it and the room.

In symbols, T' = -0.1 · (T - 20). Read T' as "how fast T is changing". The little mark is the slope from the first lesson.

Notice what the rule doesn't say. It never tells you the temperature at 3 o'clock. It only tells you which way things are heading **from wherever you are**. To find the future, you follow it step by step.

At 90° the gap is 70, so it loses 7 in the first minute: 83°. Now the gap is 63, so it loses 6.3: 76.7°. You just solved a differential equation with **Euler's method**.`),
trace('coffee, minute by minute', c`double T = 90, h = 1;
for (int minute = 1; minute <= 3; minute++) {
    double rate = -0.1 * (T - 20);
    T = T + h * rate;
}`, [{ l: 1, s: { main: { T: 90, h: 1 } }, n: 'Fresh coffee at 90°, in a room at 20°.' }, { l: 3, s: { main: { T: 90, h: 1, minute: 1, rate: -7 } }, n: 'The gap is 70, and a tenth of it is 7. Negative, because it is cooling.' }, { l: 4, s: { main: { T: 83, h: 1, minute: 1, rate: -7 } }, n: 'Follow that rate for one whole minute.' }, { l: 3, s: { main: { T: 83, h: 1, minute: 2, rate: -6.3 } }, n: 'Ask again from the new place. The gap is smaller, so it cools more slowly.' }, { l: 4, s: { main: { T: 76.7, h: 1, minute: 2, rate: -6.3 } }, n: '83 - 6.3.' }, { l: 3, s: { main: { T: 76.7, h: 1, minute: 3, rate: -5.67 } }, n: 'A tenth of 56.7.' }, { l: 4, s: { main: { T: 71.03, h: 1, minute: 3, rate: -5.67 } }, n: 'The exact answer is 71.86. Euler is a little low, because the rate was already fading **during** each minute.' }]),
viz('orbit'),
say(c`**A planet needs four numbers.** The coffee had one number, T. A planet has a position (x, y) and a velocity (vx, vy). Together they're its **state**, and each one has its own rate:

x' = vx and y' = vy, because velocity is how position changes.
vx' and vy' come from gravity, which points at the star and weakens with distance.

It's the same method, with four numbers stepped together.

**Why does Euler's planet escape?** A planet on a circle is always turning. Euler looks along the current direction and walks **straight** for a whole step, so it always lands slightly outside the circle. Every step makes the same mistake in the same direction, and the errors add up instead of cancelling.`),
run(c`#include <iostream>

int main() {
    // a swinging pendulum: angle against speed. Coral dots gain energy, teal ones don't.
    double h = 0.05;
    double x1 = 1, v1 = 0;      // careful method (teal)
    double x2 = 1, v2 = 0;      // Euler (coral)

    for (int i = 0; i < 600; i++) {
        std::cout << x1 << " " << v1 << " " << x2 << " " << v2 << "\n";

        v1 += -x1 * h;          // new speed first...
        x1 += v1 * h;           // ...then use it

        double oldX = x2;
        x2 += v2 * h;           // Euler: both from old values
        v2 += -oldX * h;
    }
}`, { film: 'path', note: 'Only the order of two lines differs! Using the fresh speed keeps the loop closed. It is called semi-implicit Euler, and games use it everywhere.' }),
anatomy('Two lines that change everything', c`v1 += -x1 * h;
x1 += v1 * h;

double oldX = x2;
x2 += v2 * h;
v2 += -oldX * h;`, [['v1 += -x1 * h', 'The spring pulls back towards 0, harder the further you are: acceleration is -x.'], ['x1 += v1 * h', 'Moves using the speed that was **just updated**. This tiny change stops the energy from growing.'], ['double oldX = x2', 'Real Euler must use only old values, so we save the position before changing it.'], ['x2 += v2 * h', 'Moves with the old speed.'], ['v2 += -oldX * h', 'Pulls using the old position. Correct Euler, and it spirals outwards.']]),
track(c`Euler on y' = y with h = 0.5: every step does ‹y = y + 0.5 * y›. Fill in y.`, c`double y = 8;
for (int i = 1; i <= 3; i++)
    y = y + 0.5 * y;`, ['i', 'y'], [['1', '?12'], ['2', '?18'], ['3', '?27']], c`The exact answer is 8 · e^1.5 ≈ 35.9. With steps this big, Euler falls well behind.`),
quiz('You halve the time step. What happens to the total error of RK4?', ['It falls about 16 times', 'It falls about 2 times', 'It stays the same', 'It doubles'], c`RK4 is a **fourth-order** method: the error shrinks like h⁴, and 2⁴ = 16. For Euler, halving the step only halves the error.`),
say(c`**RK4, explained slowly.** Euler looks at the slope once, at the start, and trusts it for the whole step. But the slope changes along the way. RK4 sends scouts ahead first.

Take y' = y, starting at y = 1, with one big step h = 1. The true answer is e = 2.71828.

**k1**, the slope at the start: y is 1, so k1 = **1**.
**k2**, go halfway using k1: y would be 1.5, so k2 = **1.5**.
**k3**, go halfway again, using the better k2: y would be 1.75, so k3 = **1.75**.
**k4**, go all the way using k3: y would be 2.75, so k4 = **2.75**.

Now average them, counting the two middle ones double, because the middle represents the step best: (1 + 2·1.5 + 2·1.75 + 2.75) / 6 = 1.7083.

New y = 1 + 1.7083 = **2.7083**. Euler would have said 2. For four looks at the slope instead of one, the error dropped from 0.72 to 0.01.`),
more('What does "fourth-order" mean?', c`It says how fast the error falls as you shrink the step.

**First order** (Euler): half the step, half the error.
**Fourth order** (RK4): half the step, 1/16 of the error.

Suppose you need six correct digits. Euler may need a million steps where RK4 needs a few dozen. RK4 does four times the work per step, and is still thousands of times cheaper.`),
make('One RK4 step', c`Write a template ‹rk4(f, t, y, h)› that takes one step of size h for y' = f(t, y), and returns the new y.

k1 = f(t, y)
k2 = f(t + h/2, y + h/2 · k1)
k3 = f(t + h/2, y + h/2 · k2)
k4 = f(t + h, y + h · k3)

new y = y + h/6 · (k1 + 2k2 + 2k3 + k4)`, {
start: c`template <typename F>
double rk4(F f, double t, double y, double h) {
    double k1 = f(t, y);

    return y;
}`,
sol: c`template <typename F>
double rk4(F f, double t, double y, double h) {
    double k1 = f(t, y);
    double k2 = f(t + h / 2, y + h / 2 * k1);
    double k3 = f(t + h / 2, y + h / 2 * k2);
    double k4 = f(t + h, y + h * k3);
    return y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4);
}`, h: c`#include <iostream>
int main() {
    auto grow = [](double, double y) { return y; };
    std::cout << rk4(grow, 0, 1, 1) << "\n";
    double y = 1;
    for (int i = 0; i < 10; i++) y = rk4(grow, i * 0.1, y, 0.1);
    std::cout << y << "\n";
    std::cout << rk4([](double t, double) { return 3 * t * t; }, 1, 1, 1) << "\n";
}`, tests: [['', '2.70833\n2.71828\n8']], ex: [["rk4(y' = y, t = 0, y = 1, h = 1)", '2.70833'], ["ten steps of h = 0.1 on y' = y", '2.71828, which is e']],
hints: [c`Each k is a slope. The next one is measured at a point reached using the previous slope.`, c`k2 is ‹f(t + h / 2, y + h / 2 * k1)›. k3 is the same with k2 inside.`],
reel: reel('line', c`#include <cmath>
#include <iostream>
int main() {
    for (int frame = 0; frame < 50; frame++) {
        double push = frame * 0.09, y = 0;
        for (int i = 0; i < 90; i++) {
            std::cout << std::round(y * 100) / 100 << ' ';
            y = rk4([push](double t, double y) { return std::sin(t * 2.2 + push) * 3 - y * std::cos(t * push * 0.4); }, i * 0.1, y, 0.1);
        }
        std::cout << '\n';
    }
}`), why: c`These six lines, from about 1900, still fly spacecraft. Your film shows 50 different futures from the same start, each with a slightly different push.` }),
])),

about('Some systems follow exact rules and still cannot be predicted for long. Weather is one. It is also some of the most beautiful mathematics there is.', ['Simulate a system of three equations', 'Explain what chaos means, and what it does not', 'Give your own type + and * so formulas read like maths'],
lesson('chaos', 'The butterfly effect', 'Chaos, the Lorenz attractor and vector types', [
say(c`In 1961 Edward Lorenz restarted a weather simulation, typing 0.506 where the computer had held 0.506127. The new forecast soon looked nothing like the old one.

His equations have three numbers and no randomness at all. Here are two copies that start 0.00001 apart.`),
say(c`**What do the three numbers mean?** Picture a thin layer of air, warm below and cool above. Warm air rises, cool air sinks, and the layer starts to roll like a conveyor belt.

**x** is how fast it rolls, and in which direction.
**y** is the temperature difference between the rising and the sinking side.
**z** is how uneven the temperature is from bottom to top.

Each number changes at a rate that depends on the others:

x' = 10 · (y - x)
y' = x · (28 - z) - y
z' = x · y - (8/3) · z

Together, (x, y, z) is one **point in space**. As time passes the point moves and draws a curve. The left wing is rolling one way, the right wing is rolling the other. Each jump between wings is the wind changing direction.`),
viz('butterfly'),
say(c`**One step by hand.** Start at (1, 1, 20).

x' = 10 · (1 - 1) = 0
y' = 1 · (28 - 20) - 1 = 7
z' = 1 · 1 - 2.667 · 20 = -52.33

With h = 0.01, the point moves to (1, 1.07, 19.48). It's the coffee again with three numbers instead of one.

**How fast do the two copies part?** Watch the gold line: it climbs steadily, and its scale is logarithmic. So the distance is **multiplied** by about the same factor each second, roughly e^0.9 ≈ 2.5.

That has a brutal consequence. Suppose you measure the start ten times more accurately. You gain only the time it takes to grow tenfold: about 2.5 more seconds. A thousand times better gives 7.5 seconds. **You can't measure your way out of chaos.**

**So is it a mess?** No. Both curves stay on the same butterfly for ever. That shape is called an **attractor**. We can't say where the point will be, but we know very well where it can be. Weather and climate are related in the same way.`),
run(c`#include <iostream>

int main() {
    double x = 1, y = 1, z = 20;
    const double h = 0.012;

    for (int i = 0; i < 1500; i++) {
        double dx = 10 * (y - x);
        double dy = x * (28 - z) - y;
        double dz = x * y - 8.0 / 3 * z;
        x += h * dx;
        y += h * dy;
        z += h * dz;
        std::cout << x << " " << z << "\n";     // seen from the front
    }
}`, { film: 'path', note: 'Print y instead of x for a side view. Then change 28 to 14 and see the chaos die.' }),
anatomy('Three rates, then three steps', c`double dx = 10 * (y - x);
double dy = x * (28 - z) - y;
double dz = x * y - 8.0 / 3 * z;
x += h * dx;`, [['10 * (y - x)', 'x chases y. The 10 says how eagerly.'], ['x * (28 - z)', 'Two of the unknowns are **multiplied** together. That is called non-linear, and without it there is no chaos.'], ['8.0 / 3', 'Written with 8.0, because ‹8 / 3› between ints would be 2.'], ['x += h * dx', 'All three rates are worked out **before** anything moves. Update x too early, and dy would use a mixture of old and new.']]),
quiz('What does "chaotic" mean in science?', ['Tiny differences at the start grow until the results have nothing in common', 'The system is random', 'The program has a bug', 'The numbers get infinitely large'], c`The rules are exact, and the same start always gives the same result. But you can never measure the start perfectly, so the future blurs.`),
sorter('Chaotic, or predictable for ages?', ['Chaotic', 'Predictable'], [['the weather', 0], ['a grandfather clock', 1], ['a double pendulum', 0], ['a stone falling', 1], ['smoke from a candle', 0], ['the next solar eclipse', 1]], c`A clock and an eclipse forgive small errors. The others multiply them.`),
say(c`**Teaching + a new trick.** Writing every formula three times, for x, y and z, is slow and easy to get wrong. C++ lets you say what ‹+› means for your own type.

‹a + b› is only a short way to call a function named ‹operator+›. So this function

‹Vec3 operator+(Vec3 a, Vec3 b)›

is what runs when you write ‹p + v›. It takes two vectors, adds them member by member, and returns a new one. In the same way, ‹v * 0.5› calls ‹operator*(v, 0.5)›.

The usual order still holds: ‹p + v * h› multiplies first. After this, code looks like the physics book: ‹p = p + v * h›.`),
make('Vectors that read like maths', c`Make a ‹Vec3› with ‹double› members x, y, z, so that ‹p + v * h› works. Write:

‹operator+› for two Vec3
‹operator*› for a Vec3 times a double
‹length(v)›, the square root of x² + y² + z²`, {
start: c`#include <cmath>

struct Vec3 {
    double x = 0, y = 0, z = 0;
};

// your operators here
`,
sol: c`#include <cmath>

struct Vec3 {
    double x = 0, y = 0, z = 0;
};

Vec3 operator+(Vec3 a, Vec3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
Vec3 operator*(Vec3 a, double k) { return {a.x * k, a.y * k, a.z * k}; }
double length(Vec3 v) { return std::sqrt(v.x * v.x + v.y * v.y + v.z * v.z); }`, h: c`#include <iostream>
int main() {
    Vec3 p{1, 2, 3}, v{10, 20, 30};
    Vec3 q = p + v * 0.5;
    std::cout << q.x << ' ' << q.y << ' ' << q.z << '\n' << length({2, 3, 6}) << '\n' << length(p + p * -1) << '\n';
}`, tests: [['', '6 12 18\n7\n0']], ex: [['Vec3{1, 2, 3} + Vec3{10, 20, 30} * 0.5', '6 12 18'], ['length({2, 3, 6})', '7']],
hints: [c`‹Vec3 operator+(Vec3 a, Vec3 b)› returns a new Vec3: ‹return {a.x + b.x, ...};›`, c`‹Vec3 operator*(Vec3 a, double k)› multiplies every member by k.`],
reel: reel('path', c`#include <iostream>
Vec3 rate(Vec3 p) { return {0.95 * 0 + (p.z - 0.7) * p.x - 3.5 * p.y, 3.5 * p.x + (p.z - 0.7) * p.y, 0.6 + 0.95 * p.z - p.z * p.z * p.z / 3 - (p.x * p.x + p.y * p.y) * (1 + 0.25 * p.z) + 0.1 * p.z * p.x * p.x * p.x}; }
int main() {
    Vec3 p{0.1, 0, 0}; double h = 0.008;
    for (int i = 0; i < 6000; i++) {
        Vec3 a = rate(p), b = rate(p + a * (h / 2)), c = rate(p + b * (h / 2)), d = rate(p + c * h);
        p = p + (a + b * 2 + c * 2 + d) * (h / 6);
        if (i % 4 == 0) std::cout << p.x + 0.35 * p.y << ' ' << p.z << '\n';
    }
}`), why: c`Now an RK4 step is one readable line. The film is a different strange attractor, the **Aizawa**, moved entirely by your Vec3.` }),
])),

about('Heat, perfume in a room and even share prices spread by the same equation. It is the friendliest way into simulating things that fill space.', ['Turn a plate of metal into a grid of numbers', 'Update every cell from its neighbours', 'Keep a simulation from blowing up'],
lesson('heat', 'Heat that spreads', 'Grids, neighbours and stability', [
say(c`Cut a metal plate into small squares and store one temperature for each. Then repeat one rule: **every square moves a little towards the average of its neighbours**.

That's the heat equation. No calculus needed to run it. Paint on the plate, then push r past 0.25.`),
say(c`**From zero: why does heat spread?** Put a hot square beside a cold one. Heat flows from hot to cold, and the bigger the difference, the faster it flows. That's the only law we need.

So the flow from a neighbour into me is r · (neighbour - me). If the neighbour is hotter, it's positive and I warm up. If it's colder, I lose heat.

I have four neighbours, so add up four flows:

r·(left - me) + r·(right - me) + r·(up - me) + r·(down - me)

Collect the terms and you get the famous rule:

**new me = me + r · (left + right + up + down - 4·me)**

The 4 isn't magic. It's there because "me" was subtracted once for each neighbour.`),
viz('heat'),
say(c`**With numbers.** I'm at 80. My neighbours are 20, 40, 20 and 0, and r = 0.2. They add up to 80, and four times me is 320. So the change is 0.2 · (80 - 320) = -48, and I drop to **32**. The new value is much closer to the neighbours' average, which is 20.

**Why 0.25 is a cliff.** Rearrange the same rule:

new me = **(1 - 4r)** · me + r · (sum of the neighbours)

With r = 0.2 I keep 20% of myself and take 20% from each neighbour. A sensible mixture. With r = 0.25 I keep nothing. With r = 0.3 I keep **minus** 20%. A hot square turns cold, its neighbours turn too hot, and on the next step they overshoot further. That's the checkerboard you saw.

**What r is made of.** r = k · dt / dx², where k says how well the material conducts, dt is the time step and dx is the size of a square. Look at the square on dx: for squares **half** the size you need a time step **four** times shorter. With four times as many squares in 2D as well, twice the detail costs 16 times the work. That's why weather centres need supercomputers.`),
run(c`#include <algorithm>
#include <iostream>
#include <vector>

const int W = 48, H = 27;
using Grid = std::vector<std::vector<double>>;

void show(const Grid& g) {
    for (auto& row : g) {
        for (double v : row) std::cout << "0123456789abcdefghijklmnopqrstuvwxyz"[std::clamp(int(v * 35), 0, 35)];
        std::cout << "\n";
    }
    std::cout << "\n";
}

int main() {
    Grid now(H, std::vector<double>(W));
    double r = 0.2;

    for (int frame = 0; frame < 22; frame++) {
        show(now);
        for (int step = 0; step < 6; step++) {
            for (int x = 8; x < 40; x++) now[H - 6][x] = 1;      // a glowing bar
            now[7][12] = now[7][35] = 3;                         // two sparks
            Grid next = now;
            for (int y = 1; y < H - 1; y++)
                for (int x = 1; x < W - 1; x++)
                    next[y][x] = now[y][x] + r * (now[y - 1][x] + now[y + 1][x] + now[y][x - 1] + now[y][x + 1] - 4 * now[y][x]);
            now = next;
        }
    }
}`, { film: 'heat', note: 'Each letter is a temperature from 0 to z. Move the bar, add more sparks, or try r = 0.27 and watch it break.' }),
anatomy('The loop at the heart of it', c`Grid next = now;
for (int y = 1; y < H - 1; y++)
    for (int x = 1; x < W - 1; x++)
        next[y][x] = now[y][x] + r * (now[y - 1][x] + now[y + 1][x] + now[y][x - 1] + now[y][x + 1] - 4 * now[y][x]);
now = next;`, [['Grid next = now', 'A second grid. We read from one and write to the other, so that every square sees the **same moment** in time.'], ['int y = 1; y < H - 1', 'Skips the first and last row. Those squares have a missing neighbour, and ‹now[-1]› would read outside the vector.'], ['now[y - 1][x] + now[y + 1][x]', 'The neighbours above and below. The row comes first, so y is the first index.'], ['now[y][x - 1] + now[y][x + 1]', 'The neighbours to the left and right.'], ['- 4 * now[y][x]', 'Minus me, once for each neighbour.'], ['now = next', 'The new moment becomes the present, and we go again.']]),
more('What happens at the edges?', c`The edge squares never change here, so they stay at 0: imagine the plate held in ice. That's a **fixed boundary**.

You could instead copy the neighbour into the edge square, so that no heat flows out. That's an **insulated boundary**. The same equation with different edges gives a completely different future, so engineers always state both.`),
track(c`A rod of five squares, with r = 0.25. Each inner square becomes ‹u[i] + r * (u[i-1] + u[i+1] - 2 * u[i])›. The ends stay 0. Fill in the row after one step.`, c`start:  0  0  80  0  0`, ['u[1]', 'u[2]', 'u[3]'], [['?20', '?40', '?20']], c`The middle gives a quarter of its heat to each side: 80 - 40 = 40. The total is still 80, because heat moves but never disappears.`),
bug('The heat drifts to the right for no reason. Which line causes it?', c`for (int step = 0; step < 100; step++) {
    for (int i = 1; i < n - 1; i++) {
        u[i] = u[i] + r * (u[i - 1] + u[i + 1] - 2 * u[i]);
    }
}`, 3, c`It overwrites u while still reading from it, so ‹u[i - 1]› is already the **new** value. Write into a second array and swap afterwards.`),
make('Heat one rod', c`Write ‹heatStep(u, r)› that returns the rod after one step. ‹u› is a ‹std::vector<double>›.

Every inner square becomes u[i] + r · (u[i-1] + u[i+1] - 2·u[i]), always using the **old** values. The first and last squares don't change.`, {
start: c`#include <vector>

std::vector<double> heatStep(const std::vector<double>& u, double r) {
    std::vector<double> next = u;

    return next;
}`,
sol: c`#include <cstddef>
#include <vector>

std::vector<double> heatStep(const std::vector<double>& u, double r) {
    std::vector<double> next = u;
    for (std::size_t i = 1; i + 1 < u.size(); i++)
        next[i] = u[i] + r * (u[i - 1] + u[i + 1] - 2 * u[i]);
    return next;
}`, h: c`#include <iostream>
void show(const std::vector<double>& u) { for (double x : u) std::cout << x << ' '; std::cout << '\n'; }
int main() { show(heatStep({0, 0, 80, 0, 0}, 0.25)); show(heatStep({100, 0, 0, 0}, 0.5)); show(heatStep({7, 3}, 0.5)); std::vector<double> u{0, 0, 80, 0, 0}; for (int i = 0; i < 2; i++) u = heatStep(u, 0.25); show(u); }`, tests: [['', '0 20 40 20 0\n100 50 0 0\n7 3\n0 20 30 20 0']], ex: [['heatStep({0, 0, 80, 0, 0}, 0.25)', '0 20 40 20 0'], ['heatStep({100, 0, 0, 0}, 0.5)', '100 50 0 0']],
hints: [c`Loop i from 1 while ‹i + 1 < u.size()›, so both neighbours exist.`, c`Read only from ‹u› and write only to ‹next›.`],
reel: reel('line', c`#include <cmath>
#include <iostream>
int main() {
    std::vector<double> u(90);
    for (int i = 0; i < 90; i++) u[i] = (i / 9) % 2 ? 1 : 0;
    for (int frame = 0; frame < 45; frame++) {
        for (double x : u) std::cout << std::round(x * 100) / 100 << ' ';
        std::cout << '\n';
        for (int k = 0; k <= frame; k++) u = heatStep(u, 0.4);
    }
}`), why: c`Watch your function melt a row of sharp hot and cold blocks into one smooth curve. Heat always destroys the sharpest details first.` }),
])),

about('Sound, earthquakes, light and Wi-Fi are waves. Change one term in the heat equation and instead of fading, things start to travel.', ['Simulate a wave with two past moments', 'Use the CFL limit to choose a time step', 'Recognise interference'],
lesson('waves', 'Ripples and echoes', 'The wave equation and the CFL condition', [
say(c`Heat has no memory. Water does: it **overshoots**. A pushed square keeps moving after the push.

So each step needs two moments, now and before: ‹next = 2 * now - before + c² * (neighbours - 4 * now)›. That one change turns fading into travelling. Tap the water.`),
say(c`**From zero: why does a wave travel?** Hold a rope between two people and lift one point. Its neighbours are lower, so they pull it down. The rule is the same as for heat: the pull is (neighbours' average - me).

But here's the difference. For heat, that pull changes the **temperature** directly. For a rope, it changes the **speed**. The point speeds up towards the middle, arrives at full speed, shoots past, and is pulled back from the other side. Meanwhile it has tugged its neighbours, and they tug theirs. That's how the bump moves along.

Nothing in the rope travels sideways. Only the shape does.`),
viz('ripple'),
say(c`**Where the formula comes from.** We need a speed, but we store only heights. No problem: speed is how far it moved since the last step, **now - before**.

Keep that speed: next = now + (now - before) = 2·now - before
Add the pull: + c² · (neighbours - me, for each neighbour)

In one dimension: **next = 2·now - before + c² · (left + right - 2·now)**

**With numbers.** now = 4, before = 3, the neighbours are 6 and 4, and c² = 0.5. Carrying on gives 2·4 - 3 = 5. The pull is 0.5 · (10 - 8) = 1, upwards. So next = **6**.

**Why it can explode.** In one step, a square hears only from its direct neighbours. So news can travel one square per step at most. If the real wave should move faster than that, the grid can't deliver the news in time, and the numbers run away. In one dimension c² must stay at or below 1. In two dimensions the limit is 0.5, because a diagonal needs two hops.`),
run(c`#include <algorithm>
#include <cmath>
#include <iostream>
#include <vector>

const int W = 48, H = 27;
using Grid = std::vector<std::vector<double>>;

int main() {
    Grid now(H, std::vector<double>(W)), before = now;

    for (int t = 0; t < 88; t++) {
        now[9][12]  = std::sin(t * 0.5);        // two singing stones
        now[17][35] = std::sin(t * 0.5);

        Grid next = now;
        for (int y = 1; y < H - 1; y++)
            for (int x = 1; x < W - 1; x++)
                next[y][x] = 2 * now[y][x] - before[y][x]
                    + 0.25 * (now[y - 1][x] + now[y + 1][x] + now[y][x - 1] + now[y][x + 1] - 4 * now[y][x]);
        before = now;
        now = next;

        if (t % 4) continue;                    // film every 4th step
        for (auto& row : now) {
            for (double v : row) std::cout << "0123456789abcdefghijklmnopqrstuvwxyz"[std::clamp(int(18 + v * 34), 0, 35)];
            std::cout << "\n";
        }
        std::cout << "\n";
    }
}`, { film: 'wave', note: 'Where do the two waves cancel? Slow one stone down to 0.3, or move them closer together.' }),
anatomy('Three moments in time', c`Grid next = now;
next[y][x] = 2 * now[y][x] - before[y][x]
    + 0.25 * (now[y - 1][x] + now[y + 1][x] + now[y][x - 1] + now[y][x + 1] - 4 * now[y][x]);
before = now;
now = next;`, [['Grid next', 'The future, one step ahead.'], ['2 * now[y][x] - before[y][x]', 'Carry on moving as you were. This is the memory that heat does not have.'], ['0.25', 'c², the wave speed squared, measured in squares per step. So the wave moves half a square each step.'], ['- 4 * now[y][x]', 'The pull towards the neighbours, exactly as for heat.'], ['before = now', 'Shift time along: the present becomes the past…'], ['now = next', '…and the future becomes the present. Swap these two lines, and ‹before› would equal ‹now›: no memory, no wave.']]),
more('What is interference?', c`Waves add. Where two crests meet, the water is twice as high. Where a crest meets a dip of the same size, it's flat, although both waves are still there and carry on afterwards.

With two slits, some places are the same distance from both, so crests always arrive together: a bright beam. At others, one path is half a wavelength longer, so a crest always meets a dip: permanent calm. Noise-cancelling headphones work like this. Keep the idea in mind for the quantum lesson.`),
fill('Complete the wave rule.', c`#include <iostream>
int main() {
    double before = 1, now = 2, left = 3, right = 5, c2 = 0.5;
    double next = ▢ * now - ▢ + c2 * (left + right - ▢ * now);
    std::cout << next;
}`, ['2', 'before', '2'], ['4', 'next', '0'], c`2·now - before carries on in the same direction. The rest is the pull of the neighbours: in one dimension there are two, so subtract 2·now.`),
quiz('Your wave simulation explodes. What should you try first?', ['A smaller time step', 'A bigger time step', 'More threads', 'Printing less'], c`The **CFL condition**: in one step, a wave must not cross more than about one grid square. A finer grid therefore needs smaller time steps too, which is why accurate simulations get so expensive.`),
make('Pluck a string', c`Write ‹waveStep(now, before, c2)› for a string fixed at both ends. It returns the next shape.

Every inner point becomes 2·now[i] - before[i] + c2 · (now[i-1] + now[i+1] - 2·now[i]). The first and last points are 0.`, {
start: c`#include <vector>

std::vector<double> waveStep(const std::vector<double>& now, const std::vector<double>& before, double c2) {
    std::vector<double> next(now.size());

    return next;
}`,
sol: c`#include <cstddef>
#include <vector>

std::vector<double> waveStep(const std::vector<double>& now, const std::vector<double>& before, double c2) {
    std::vector<double> next(now.size());
    for (std::size_t i = 1; i + 1 < now.size(); i++)
        next[i] = 2 * now[i] - before[i] + c2 * (now[i - 1] + now[i + 1] - 2 * now[i]);
    return next;
}`, h: c`#include <iostream>
void show(const std::vector<double>& u) { for (double x : u) std::cout << x << ' '; std::cout << '\n'; }
int main() { show(waveStep({0, 0, 8, 0, 0}, {0, 0, 8, 0, 0}, 0.25)); show(waveStep({0, 1, 2, 1, 0}, {0, 0, 0, 0, 0}, 1)); show(waveStep({5, 5}, {5, 5}, 1)); }`, tests: [['', '0 2 4 2 0\n0 2 2 2 0\n0 0']], ex: [['now = before = {0, 0, 8, 0, 0}, c2 = 0.25', '0 2 4 2 0'], ['now = {0, 1, 2, 1, 0}, before all 0, c2 = 1', '0 2 2 2 0']],
hints: [c`‹next(now.size())› is already full of zeros, so the ends need no work.`, c`Loop over the inner points only: from 1 while ‹i + 1 < now.size()›.`],
reel: reel('line', c`#include <cmath>
#include <iostream>
int main() {
    int n = 90; std::vector<double> now(n);
    for (int i = 0; i < n; i++) now[i] = std::exp(-(i - 22.0) * (i - 22.0) / 30);
    auto before = now;
    for (int f = 0; f < 60; f++) {
        for (double x : now) std::cout << std::round(x * 100) / 100 + 0.0 << ' ';
        std::cout << '\n';
        for (int k = 0; k < 4; k++) { auto next = waveStep(now, before, 0.9); before = now; now = next; }
    }
}`), why: c`Look at the echo: the pulse splits in two, and each half comes back from the wall **upside down**. Nobody told it to. It follows from the ends being held still.` }),
])),

about('Aircraft, blood flow, weather and film effects all rest on simulating fluids. The heart of it is one small loop that repeats until nothing changes.', ['Carry a quantity along with a flow', 'Solve for pressure by repeated averaging', 'Decide when an iterative method is finished'],
lesson('fluids', 'Ink in water', 'Advection, pressure and iterative solvers', [
say(c`A fluid does two things at every step. It **carries** things along, including its own motion. And it **refuses to be squashed**: wherever it would pile up, pressure pushes it back.

Finding that pressure means solving thousands of equations at once, for every frame. Set the pressure passes to 0 to see what happens without it.`),
say(c`**From zero: how do you store a river?** As a grid again. But each square now holds an **arrow**: how fast the water there is moving, and which way. In code that's two numbers per square, vx and vy. A third grid holds the ink.

The laws have a grand name, the **Navier-Stokes equations**, but in words they say three things:

**1.** Moving water carries everything with it, even its own motion.
**2.** Stirring, wind and gravity add speed.
**3.** Water can't be squashed. As much must flow out of each square as flows in.

Each frame does those three jobs one after the other.`),
viz('ink'),
say(c`**Job 1: carry, by looking backwards.** You might push each square's ink forwards. But then some squares receive nothing and others receive three lots.

So we turn it round. Every square asks: "**whose water is arriving here now?**" It walks backwards along the arrow. If the water moves 2.25 squares to the right per step, my ink was 2.25 squares to my left.

That's between two squares, so mix them. If one holds 10 and the next holds 20, then a quarter of the way along the value is 10 · 0.75 + 20 · 0.25 = **12.5**. In two dimensions you mix four squares in the same way. The result is always between existing values, so it can never explode.

**Job 3: stop the piling up.** For each square, count what flows in minus what flows out. If 3 comes in from the left and only 1 leaves on the right, then 2 units pile up. That's the **divergence**, and it must be 0.

So give the square a high **pressure**, which pushes the water away. But that changes what the neighbours receive, so their pressure must change, and theirs… Everything depends on everything. It's a system of equations with one unknown per square: 11,664 of them in the tank above, for every frame.`),
run(c`#include <algorithm>
#include <cmath>
#include <iostream>
#include <vector>

const int W = 48, H = 27;
using Grid = std::vector<std::vector<double>>;

int main() {
    Grid ink(H, std::vector<double>(W));
    for (int y = 0; y < H; y++)
        for (int x = 0; x < W; x++)
            ink[y][x] = (x / 6 + y / 6) % 2;             // a checkerboard of ink

    for (int frame = 0; frame < 22; frame++) {
        for (auto& row : ink) {
            for (double v : row) std::cout << "0123456789abcdefghijklmnopqrstuvwxyz"[std::clamp(int(v * 35), 0, 35)];
            std::cout << "\n";
        }
        std::cout << "\n";

        Grid next = ink;
        for (int y = 0; y < H; y++)
            for (int x = 0; x < W; x++) {
                double dx = x - W / 2.0, dy = y - H / 2.0;
                double turn = 0.35 * std::exp(-(dx * dx + dy * dy) / 120);   // a whirlpool
                double fromX = std::clamp(x + dy * turn, 0.0, W - 1.001);    // where did this ink come from?
                double fromY = std::clamp(y - dx * turn, 0.0, H - 1.001);
                int i = fromX, j = fromY;
                double a = fromX - i, b = fromY - j;
                next[y][x] = (ink[j][i] * (1 - a) + ink[j][i + 1] * a) * (1 - b)
                           + (ink[j + 1][i] * (1 - a) + ink[j + 1][i + 1] * a) * b;
            }
        ink = next;
    }
}`, { film: 'heat', note: 'Each square asks "where did my ink come from?" and looks back along the flow. That trick, from 1999, never blows up. Try a turn of 0.8.' }),
anatomy('Looking back along the flow', c`double fromX = std::clamp(x + dy * turn, 0.0, W - 1.001);
int i = fromX, j = fromY;
double a = fromX - i, b = fromY - j;
next[y][x] = (ink[j][i] * (1 - a) + ink[j][i + 1] * a) * (1 - b)
           + (ink[j + 1][i] * (1 - a) + ink[j + 1][i + 1] * a) * b;`, [['std::clamp', 'Keeps the answer inside the grid. Without it, squares at the edge would read outside the vector.'], ['x + dy * turn', 'The place this ink came from. Around a whirlpool, the arrow is always at right angles to the line from the centre, so x uses dy.'], ['int i = fromX', 'Putting a double into an int drops the decimals: 7.25 becomes 7, the square on the left.'], ['double a = fromX - i', 'The part that was dropped, 0.25. It says how far we are towards the next square.'], ['ink[j][i] * (1 - a) + ink[j][i + 1] * a', 'Mix left and right on the upper row.'], ['ink[j + 1][i] * (1 - a)', 'The same on the lower row, and then mix the two rows using b. This is **bilinear interpolation**, which every graphics card does billions of times a second.']]),
order('Put one frame of a fluid simulation in order.', ['add the forces: stirring, wind, gravity', 'find the pressure that stops the piling up', 'subtract its slope from the velocity', 'carry the ink along with the flow'], c`Push, find the pressure, correct, carry. Film studios use the same four stages, with far more squares.`),
quiz('When should a loop that keeps improving its answer stop?', ['When a pass changes nothing by more than a small tolerance', 'When the answer is exactly right', 'After exactly 100 passes', 'Never'], c`It gets closer and closer, but rounding means "exactly right" may never come. Set a tolerance such as 1e-6, and a maximum number of passes as a safety net.`),
say(c`**Solving thousands of equations by gossip.** Elimination, from the matrix lesson, would take far too long here. There's a lazier way.

Suppose the rule is "every square must equal the average of its four neighbours". Start with any guess. Then let every square **replace itself by its neighbours' average**. If they hold 4, 8, 2 and 6, I become 5.

After one pass the guess is still wrong, but less wrong. Repeat. News spreads from the edges by one square per pass, like gossip in a village, until nobody changes their mind any more. That's **Jacobi's method**, from the 1840s.

**When do you stop?** Remember the biggest change made in a pass. Once it's tiny, such as 0.000001, more passes won't help. That number is what your function returns.`),
trace('five squares in a row', c`// the ends are held at 0 and 8
double a = 0, b = 0, c = 0;
double na = (0 + b) / 2;
double nb = (a + c) / 2;
double nc = (b + 8) / 2;`, [{ l: 2, s: { guess: { a: 0, b: 0, c: 0 } }, n: 'In one dimension a square has two neighbours. The right answer is 2, 4, 6: a straight line from 0 to 8. We begin with a bad guess.' }, { l: 5, s: { 'after pass 1': { a: 0, b: 0, c: 4 } }, n: 'Only c touches the 8, so only c has heard the news.' }, { l: 5, s: { 'after pass 2': { a: 0, b: 2, c: 4 } }, n: 'Now b hears it from c.' }, { l: 5, s: { 'after pass 3': { a: 1, b: 2, c: 5 } }, n: 'And a hears it from b, while c improves.' }, { l: 5, s: { 'after pass 4': { a: 1, b: 3, c: 5 } }, n: 'Closer every time. The biggest change is shrinking.' }, { l: 5, s: { 'after many passes': { a: 2, b: 4, c: 6 } }, n: 'Everyone equals the average of their neighbours, and nothing changes any more. Solved, without elimination.' }]),
make('Relax the grid', c`Write ‹relax(g)› that does one **Jacobi pass** over a grid of doubles, and returns the largest change it made.

Every inner cell becomes the average of its four neighbours, using the **old** values. Cells on the edge don't change. The grid is changed in place.`, {
start: c`#include <algorithm>
#include <cmath>
#include <vector>

using Grid = std::vector<std::vector<double>>;

double relax(Grid& g) {
    Grid old = g;
    double biggest = 0;

    return biggest;
}`,
sol: c`#include <algorithm>
#include <cmath>
#include <cstddef>
#include <vector>

using Grid = std::vector<std::vector<double>>;

double relax(Grid& g) {
    Grid old = g;
    double biggest = 0;
    for (std::size_t y = 1; y + 1 < g.size(); y++)
        for (std::size_t x = 1; x + 1 < g[y].size(); x++) {
            g[y][x] = (old[y - 1][x] + old[y + 1][x] + old[y][x - 1] + old[y][x + 1]) / 4;
            biggest = std::max(biggest, std::abs(g[y][x] - old[y][x]));
        }
    return biggest;
}`, h: c`#include <iostream>
int main() {
    Grid g{{8, 8, 8, 8}, {0, 0, 0, 0}, {0, 0, 0, 0}, {0, 0, 0, 0}};
    std::cout << relax(g) << '\n';
    for (auto& r : g) { for (double v : r) std::cout << v << ' '; std::cout << '\n'; }
    std::cout << relax(g) << '\n';
    int n = 0; while (relax(g) > 1e-9 && n < 1000) n++;
    std::cout << std::round(g[1][1] * 1000) / 1000 << ' ' << (n < 1000 ? "settled" : "never settled");
}`, tests: [['', '2\n8 8 8 8\n0 2 2 0\n0 0 0 0\n0 0 0 0\n0.5\n3 settled']], ex: [['the cell between 8 above and 0, 0, 0', '2'], ['relax(g) on that grid', 'returns 2, the largest change']],
hints: [c`Both loops skip the edge: start at 1 and stop while ‹y + 1 < g.size()›.`, c`Read from ‹old›, write to ‹g›.`, c`‹biggest = std::max(biggest, std::abs(g[y][x] - old[y][x]));›`],
reel: reel('heat', c`#include <iostream>
int main() {
    Grid g(25, std::vector<double>(46));
    for (int x = 0; x < 46; x++) g[0][x] = 1, g[24][x] = (x / 6) % 2;
    for (int f = 0; f < 22; f++) {
        for (auto& r : g) { for (double v : r) std::cout << "0123456789abcdefghijklmnopqrstuvwxyz"[int(std::clamp(v, 0.0, 1.0) * 35)]; std::cout << '\n'; }
        std::cout << '\n';
        for (int k = 0; k < 1 + f * f / 3; k++) relax(g);
    }
}`), why: c`Your loop spreads the edges inwards until every cell agrees with its neighbours. The same loop finds the voltage in a chip, the shape of a soap film and the pressure in the ink above.` }),
])),

about('Aircraft, wind turbines, fans, racing cars and rockets are all designed by simulating air. Aerospace and mechanical engineers meet these few ideas every working day.', ['Explain lift without the usual myths', 'Calculate lift and drag, and see why speed matters so much', 'Simulate the flight of a glider'],
lesson('wing', 'Why planes fly', 'Aerospace and mechanical engineering: airflow, lift and flight', [
say(c`**From zero: air is heavy.** The air in a small bedroom weighs about as much as a ten-year-old child. You don't notice, because it pushes on you equally from all sides.

**Newton's idea:** to push something up, you must push something else down. A swimmer pushes water back to go forwards. A wing pushes **air down**, and the air pushes the wing up. That upward push is **lift**.

**Pressure's version of the same story:** air speeds up over the top of the wing, and where air moves faster along a flow, its pressure is lower. Higher pressure below and lower pressure above add up to a push upwards. It isn't a rival explanation. It's the same force, counted in a different way.

Tilt the wing. Bright means fast air. Watch what happens to the air above it, and behind it.`),
viz('wing'),
say(c`**A myth to throw away.** You may have heard that the air above must hurry to meet its partner from below at the back edge. It doesn't. Watch the streaks: the air above gets there **first**. The two never meet again.

**The angle of attack** is the tilt between the wing and the oncoming air. A little more tilt pushes the air down more, so there's more lift. But past about 15 degrees, the real air can no longer follow the curve of the top. It breaks away into messy swirls, and the lift collapses. That's a **stall**.

The picture above can't show a stall, because it uses "ideal" air with no friction at all. **Every simulation leaves something out.** Knowing what it leaves out is what makes you an engineer rather than someone with a pretty picture.`),
say(c`**The lift formula, one piece at a time.**

**lift = ½ · ρ · v² · S · C**

**ρ** ("rho") is the density of the air: 1.2 kg in each cubic metre at sea level.
**v** is the speed, and it's **squared**. Fly twice as fast and each bit of air is pushed twice as hard, and you also meet twice as much of it per second. Two times two.
**S** is the area of the wings.
**C** is the lift coefficient. It packs the shape and the tilt into one number, usually between 0 and 1.5. It's measured in wind tunnels, or computed.

**With numbers.** A small plane: v = 50 m/s, S = 16 m², C = 0.5. So lift = 0.5 · 1.2 · 2500 · 16 · 0.5 = **12,000 newtons**. That holds up about 1,200 kg, which is indeed what a small plane weighs.

**Drag** follows the same formula, with a smaller C, and pushes backwards. The square is back: to go twice as fast, your engine must beat four times the drag.`),
trace('is it fast enough to take off?', c`double rho = 1.2, S = 16, C = 1.4;
double weight = 1100 * 9.8;
double v = 20;
double lift = 0.5 * rho * v * v * S * C;
v = 30;
lift = 0.5 * rho * v * v * S * C;`, [{ l: 1, s: { main: { rho: 1.2, S: 16, C: 1.4 } }, n: 'Taking off, the pilot lifts the nose and lowers the flaps. That raises C to about 1.4.' }, { l: 2, s: { main: { rho: 1.2, S: 16, C: 1.4, weight: 10780 } }, n: '1,100 kg times gravity, in newtons.' }, { l: 3, s: { main: { rho: 1.2, S: 16, C: 1.4, weight: 10780, v: 20 } }, n: '20 m/s is 72 km/h, along the runway.' }, { l: 4, s: { main: { rho: 1.2, S: 16, C: 1.4, weight: 10780, v: 20, lift: 5376 } }, n: 'Only half of the weight. The wheels stay on the ground.' }, { l: 5, s: { main: { rho: 1.2, S: 16, C: 1.4, weight: 10780, v: 30, lift: 5376 } }, n: 'Now 108 km/h: 1.5 times faster.' }, { l: 6, s: { main: { rho: 1.2, S: 16, C: 1.4, weight: 10780, v: 30, lift: 12096 } }, n: '1.5² = 2.25 times the lift. More than the weight: **it flies**.' }]),
run(c`#include <cmath>
#include <iostream>

struct Ball { double x = 0, y = 1, vx = 32, vy = 12; };

int main() {
    // three balls thrown the same way: no air (teal), air (coral), air and backspin (gold)
    double drag[3] = {0, 0.008, 0.008};
    double spin[3] = {0, 0, 0.007};
    Ball ball[3];
    const double h = 0.02;

    for (int step = 0; step < 200; step++) {
        for (int i = 0; i < 3; i++) {
            Ball& b = ball[i];
            std::cout << b.x << " " << b.y << " ";
            if (b.y <= 0) continue;                                 // it has landed

            double v = std::hypot(b.vx, b.vy);
            double ax = -drag[i] * v * b.vx - spin[i] * v * b.vy;
            double ay = -drag[i] * v * b.vy + spin[i] * v * b.vx - 9.8;
            b.vx += h * ax;
            b.vy += h * ay;
            b.x += h * b.vx;
            b.y += h * b.vy;
        }
        std::cout << "\n";
    }
}`, { film: 'path', note: 'Air steals more than a quarter of the distance. Backspin makes lift, as a wing does, and wins nearly all of it back. Golf balls have dimples for this reason. Try spin = -0.007 for a diving topspin shot.' }),
anatomy('Drag and lift as arrows', c`double v = std::hypot(b.vx, b.vy);
double ax = -drag[i] * v * b.vx - spin[i] * v * b.vy;
double ay = -drag[i] * v * b.vy + spin[i] * v * b.vx - 9.8;
b.vx += h * ax;`, [['std::hypot(b.vx, b.vy)', 'The speed: the length of the velocity arrow, by Pythagoras.'], ['-drag[i] * v * b.vx', 'Drag points **against** the velocity, hence the minus. v times vx is how "v squared, in this direction" is written.'], ['- spin[i] * v * b.vy', 'Lift points **across** the velocity. To turn the arrow (vx, vy) by a quarter turn, swap the two and flip one sign: (-vy, vx).'], ['- 9.8', 'Gravity acts on ay only, and always downwards.'], ['b.vx += h * ax', 'Speed first, then position: the steady method from the pendulum.']]),
quiz('A plane slows from 100 m/s to 50 m/s and must stay level. What does the pilot need to do?', ['Raise the lift coefficient to 4 times its value, with more tilt and flaps', 'Raise it to 2 times its value', 'Nothing', 'Lower the nose'], c`Half the speed gives a quarter of the lift, so C must make up a factor of 4. That's why airliners land with the nose up and those huge flaps out.`),
sorter('Which part of engineering is that?', ['Lift', 'Drag', 'Weight'], [['A parachute slows the fall', 1], ['A racing car wing presses the tyres down', 0], ['Fuel burns off, and the plane can climb higher', 2], ['A cyclist crouches', 1], ['A helicopter hovers', 0], ['Carbon fibre replaces aluminium', 2]], c`A racing car's wing is an aircraft wing turned upside down. And every kilogram saved saves fuel on every flight for thirty years.`),
make('Fly the glider', c`A glider has a position (x, y), a speed v and an angle a: the direction it flies in, in radians, with 0 meaning level. Write ‹fly(g, drag, h)› that returns the glider after a step of h.

In tidy units, where gravity is 1 and it glides steadily at speed 1, the four rates are:

v changes by -sin(a) - drag · v²
a changes by (v² - cos(a)) / v
x changes by v · cos(a)
y changes by v · sin(a)

Work out **all four** rates from the old values. Then new = old + h · rate.`, {
start: c`#include <cmath>

struct Glider {
    double x, y, v, a;
};

Glider fly(Glider g, double drag, double h) {
    // work out the four rates first

    return g;
}`,
sol: c`#include <cmath>

struct Glider {
    double x, y, v, a;
};

Glider fly(Glider g, double drag, double h) {
    double dv = -std::sin(g.a) - drag * g.v * g.v;
    double da = (g.v * g.v - std::cos(g.a)) / g.v;
    double dx = g.v * std::cos(g.a);
    double dy = g.v * std::sin(g.a);
    return {g.x + h * dx, g.y + h * dy, g.v + h * dv, g.a + h * da};
}`, h: c`#include <iostream>
double r(double v) { return std::round(v * 1000) / 1000 + 0.0; }
void show(Glider g) { std::cout << r(g.x) << ' ' << r(g.y) << ' ' << r(g.v) << ' ' << r(g.a) << '\n'; }
int main() {
    show(fly({0, 5, 1, 0}, 0, 0.5));
    show(fly({0, 0, 2, 0}, 0.1, 0.1));
    show(fly({0, 0, 1, std::acos(-1.0) / 2}, 0, 0.1));
    Glider g{0, 0, 1, 0};
    for (int i = 0; i < 1000; i++) g = fly(g, 0, 0.01);
    show(g);
}`, tests: [['', '0.5 5 1 0\n0.2 0 1.96 0.15\n0 0.1 0.9 1.671\n10 0 1 0']], ex: [['level at speed 1, no drag, h = 0.5', 'x = 0.5, and nothing else changes'], ['level at speed 2, drag 0.1, h = 0.1', 'x = 0.2, v = 1.96, a = 0.15']], note: 'In the second example there is too much lift for its weight, since 2² = 4 against 1. So the path curves upwards: a grows by 0.1 × (4 - 1) / 2 = 0.15.',
hints: [c`Store the rates in four variables: dv, da, dx and dy. Only then build the new glider.`, c`‹std::sin› and ‹std::cos› take radians, so g.a can go straight in.`, c`Return everything at once: ‹return {g.x + h * dx, ...};› in the same order as the struct.`],
reel: reel('path', c`#include <iostream>
int main() {
    Glider g[3] = {{0, 0, 1.4, 0}, {0, 0, 2.4, 0}, {0, 0, 3.2, 0}};
    std::cout.precision(4);
    for (int i = 0; i < 9000; i++) {
        if (i % 16 == 0) { for (auto& p : g) std::cout << p.x << ' ' << p.y << ' '; std::cout << '\n'; }
        for (auto& p : g) p = fly(p, 0.08, 0.002);
    }
}`), why: c`Three launches of the same glider. Thrown gently, it rides a gentle wave. Thrown hard, it **loops the loop**. Thrown harder still, it loops twice. Then each one settles into the same wave. Pilots call that wave the **phugoid**, and it was first worked out in 1908. Fold a paper plane and throw it: you'll see exactly this.` }),
])),

about('Machine learning sounds like magic, but training is one idea: measure how wrong you are, then step downhill. You will write it from scratch, in a few lines.', ['Explain a learning rate and a local minimum', 'Fit a line to data with gradient descent', 'See how scientific machine learning uses the same loop'],
lesson('learning', 'Teach a machine', 'Gradient descent and fitting models', [
say(c`A model has knobs. The **loss** says how wrong it is for each setting, so the loss is a landscape, and the best model sits in the deepest valley.

You can't see the landscape. You can only feel the slope under your feet. So: take a step downhill, and repeat. That's **gradient descent**.`),
say(c`**From zero: what is a model?** A formula with adjustable numbers. "Price = a × size + b" is a model with two knobs, a and b. Learning means finding good settings from examples.

**How wrong are we?** Say the examples are (1, 3) and (2, 5), and both knobs are at 0. The model guesses 0 each time, so the errors are -3 and -5.

Square them, so that too low and too high both count as bad, and big misses count much more: 9 and 25. The average is **17**. That's the **loss**. A perfect model has loss 0.

Turn a knob and the loss changes. Imagine every pair (a, b) as a spot on a map, with the loss as the height there. That's the landscape below.`),
viz('descent'),
say(c`**Which way is down?** For each knob, ask: if I turn it up slightly, does the loss rise or fall, and how steeply? That's a slope, one for each knob. Together they're called the **gradient**, an arrow pointing straight uphill. So go the other way:

**knob = knob - rate × slope**

If the slope is positive, up is worse, so the knob goes down. If it's negative, the knob goes up. Near the bottom the slope is small, so the steps shrink by themselves.

**The slope of a squared error.** Write e = guess - truth. Raise e slightly and e² rises by about 2e times as much, because the slope of x² is 2x: you met 6 at x = 3. And turning the knob a moves the guess by x. Multiply the two: the slope for a is **2 · e · x**. For b, which moves the guess by exactly 1, it's **2 · e**. Average over all the examples.

**The learning rate** is how boldly you step. Too small and you need for ever. Too big and you leap over the valley and climb the far side.

**A local minimum** is a small dip that isn't the deepest one. From inside it, every direction is up. **Momentum** helps: remember some of your last step, like a heavy ball, and roll through.`),
run(c`#include <cmath>
#include <iostream>
#include <vector>

int main() {
    // learn the shape of sin(x) from 40 examples, with a model of 5 knobs
    std::vector<double> knob(5);

    for (int round = 0; round <= 3000; round++) {
        std::vector<double> slope(5);
        for (int i = 0; i < 40; i++) {
            double x = i / 19.5 - 1;                   // from -1 to 1
            double guess = 0, power = 1;
            for (double k : knob) { guess += k * power; power *= x; }
            double error = guess - std::sin(3 * x);
            power = 1;
            for (double& s : slope) { s += 2 * error * power / 40; power *= x; }
        }
        for (int k = 0; k < 5; k++) knob[k] -= 0.3 * slope[k];

        if (round == 0 || std::log2(round) * 5 == std::floor(std::log2(round) * 5) || round % 100 == 0) {
            for (int i = 0; i < 60; i++) {             // film the model's current guess
                double x = i / 29.5 - 1, guess = 0, power = 1;
                for (double k : knob) { guess += k * power; power *= x; }
                std::cout << std::round(guess * 100) / 100 << " ";
            }
            std::cout << "\n";
        }
    }
}`, { film: 'line', note: 'It starts as a nearly straight line and bends itself into a wave. Nobody told it what a sine is. Change 0.3 to 0.02 and it learns far more slowly.' }),
guess(c`#include <iostream>

int main() {
    double x = 10;                  // minimise x * x, whose slope is 2 * x
    for (int i = 0; i < 3; i++)
        x -= 0.25 * (2 * x);
    std::cout << x;
}`, '1.25', c`Each step removes half of x: 10, 5, 2.5, 1.25. It gets close to 0 quickly but never quite lands there.`),
anatomy('Learning, in five lines', c`for (double k : knob) { guess += k * power; power *= x; }
double error = guess - std::sin(3 * x);
for (double& s : slope) { s += 2 * error * power / 40; power *= x; }
for (int k = 0; k < 5; k++) knob[k] -= 0.3 * slope[k];`, [['guess += k * power; power *= x', 'Builds k0 + k1·x + k2·x² + k3·x³ + k4·x⁴ without calling pow. The five knobs decide how the curve bends.'], ['double error = guess - std::sin(3 * x)', 'How far this guess is from the truth. This line is the only place that ever sees the right answer.'], ['double& s', 'A **reference**, so that adding to s changes the vector itself and not a copy.'], ['2 * error * power / 40', 'The slope for this knob: 2 · e, times how strongly the knob moves the guess, averaged over 40 examples.'], ['knob[k] -= 0.3 * slope[k]', 'The step downhill. 0.3 is the learning rate. That is all of machine learning, in one line.']]),
trace('three steps downhill', c`double x = 8, rate = 0.25;
for (int i = 0; i < 3; i++) {
    double slope = 2 * x;
    x = x - rate * slope;
}`, [{ l: 1, s: { main: { x: 8, rate: 0.25, loss: 64 } }, n: 'The loss is x². We start high on the right-hand side.' }, { l: 3, s: { main: { x: 8, rate: 0.25, loss: 64, slope: 16 } }, n: 'The slope of x² is 2x = 16: steep, and uphill to the right. So we go left.' }, { l: 4, s: { main: { x: 4, rate: 0.25, loss: 16, slope: 16 } }, n: '8 - 0.25 × 16 = 4. The loss fell from 64 to 16.' }, { l: 3, s: { main: { x: 4, rate: 0.25, loss: 16, slope: 8 } }, n: 'Less steep here.' }, { l: 4, s: { main: { x: 2, rate: 0.25, loss: 4, slope: 8 } }, n: 'A smaller step, because the slope is smaller.' }, { l: 4, s: { main: { x: 1, rate: 0.25, loss: 1, slope: 4 } }, n: 'It keeps halving. With rate = 1 it would jump from 8 to -8 and back for ever. Try that on paper.' }]),
quiz('The loss jumps around and grows with every step. What is the likely cause?', ['The learning rate is too high', 'The learning rate is too low', 'There is too much data', 'The computer is too slow'], c`Each step leaps right across the valley and lands higher up on the other side. It's the same kind of blow-up as heat with r above 0.25.`),
more('Where does this meet physics?', c`In **scientific machine learning**, the loss also includes a law of nature. A network that predicts temperature is punished whenever its answer breaks the heat equation.

These are called physics-informed neural networks. They can learn from very little data, because the physics fills the gaps. You've now written both halves: the equation, and the learning.`),
make('Fit a line', c`Write ‹fit(x, y, rate, rounds)› that finds the line y = a·x + b closest to the points. Return ‹std::pair{a, b}›.

Start from a = 0 and b = 0. In each round, with e = a·x[i] + b - y[i] for each of the n points:

slope of a = average of 2·e·x[i]
slope of b = average of 2·e

Then subtract rate × slope from both, **together**.`, {
start: c`#include <utility>
#include <vector>

std::pair<double, double> fit(const std::vector<double>& x, const std::vector<double>& y, double rate, int rounds) {
    double a = 0, b = 0;

    return {a, b};
}`,
sol: c`#include <cstddef>
#include <utility>
#include <vector>

std::pair<double, double> fit(const std::vector<double>& x, const std::vector<double>& y, double rate, int rounds) {
    double a = 0, b = 0;
    for (int r = 0; r < rounds; r++) {
        double da = 0, db = 0;
        for (std::size_t i = 0; i < x.size(); i++) {
            double e = a * x[i] + b - y[i];
            da += 2 * e * x[i] / x.size();
            db += 2 * e / x.size();
        }
        a -= rate * da;
        b -= rate * db;
    }
    return {a, b};
}`, h: c`#include <cmath>
#include <iostream>
void show(std::pair<double, double> p) { std::cout << std::round(p.first * 1000) / 1000 + 0.0 << ' ' << std::round(p.second * 1000) / 1000 + 0.0 << '\n'; }
int main() { show(fit({1, 2}, {3, 5}, 0.1, 1)); show(fit({0, 1, 2, 3}, {1, 3, 5, 7}, 0.1, 2000)); show(fit({0, 1, 2}, {0, 0, 3}, 0.1, 3000)); }`, tests: [['', '1.3 0.8\n2 1\n1.5 -0.5']], ex: [['fit({1, 2}, {3, 5}, 0.1, 1)', '1.3 0.8'], ['fit({0, 1, 2, 3}, {1, 3, 5, 7}, 0.1, 2000)', '2 1']], note: 'After one round: the errors are -3 and -5, so the slope of a is (-6 - 20) / 2 = -13, and a = 0 + 0.1 × 13 = 1.3.',
hints: [c`Two loops: rounds outside, points inside. Reset both slopes to 0 at the start of each round.`, c`Divide by ‹x.size()› to get the average.`, c`Change a and b only after the inner loop has finished.`],
reel: reel('line', c`#include <cmath>
#include <iostream>
int main() {
    std::vector<double> x, y;
    for (int i = 0; i < 30; i++) { x.push_back(i / 15.0 - 1); y.push_back(1.7 * x[i] - 0.4 + 0.2 * std::sin(i * 12.9)); }
    for (int f = 0; f < 45; f++) {
        auto [a, b] = fit(x, y, 0.08, f * f / 12);
        for (int i = 0; i < 40; i++) std::cout << std::round((a * (i / 19.5 - 1) + b) * 100) / 100 + 0.0 << ' ';
        std::cout << '\n';
    }
}`), why: c`You just trained a model from scratch. The film shows your line swinging from "no idea" to the best fit. A large neural network runs this loop with billions of knobs instead of two.` }),
])),

about('Chips, lasers, solar cells and MRI scanners all run on quantum physics, and quantum computers are programmed with exactly the arithmetic in this lesson. It needs no prior physics.', ['Explain amplitudes, superposition, interference and measurement', 'Simulate a particle passing through a wall', 'Program a qubit with std::complex'],
lesson('quantum', 'A particle that is everywhere', 'Quantum mechanics from scratch: waves, chance and qubits', [
say(c`**Start with a puzzle.** Fire electrons, one at a time, at a wall with two slits. Each one arrives as a single dot on the screen behind. But after thousands of dots, a pattern appears: bright bands with empty bands between them.

You've seen that pattern: it's the **interference** from the ripple tank. But each electron went through alone. What did it interfere with?

The answer that has survived a century of tests: before you look, an electron isn't at one place. It's described by a **wave spread over all the places it could be**. When you look, you find it at one of them.

We'll build that idea in four small pieces: chance, arrows, waves and looking.`),
say(c`**Piece 1: ordinary chance.** Flip a coin under a cup. It's heads with chance 0.5 and tails with chance 0.5. Chances are never negative, and they add up to 1.

If something can happen in two ways, you **add** the chances, so more ways always make it more likely. With ordinary chance, opening a second slit could never make a spot on the screen **darker**. But it does. So nature must be adding something else.

**Piece 2: arrows instead of chances.** Nature gives every possibility an **arrow**, called its **amplitude**. An arrow has a length and a direction.

To combine two ways, put the arrows end to end. To get the chance, take the length of the result and **square** it.

Two arrows of length 0.5 pointing the same way: total 1, chance **1**.
Two arrows of length 0.5 pointing opposite ways: total 0, chance **0**. Two ways to get there, and it never happens.

That's the whole mystery of quantum mechanics in two lines. Everything else is working out which way the arrows point.`),
more('Why complex numbers?', c`An arrow on paper needs two numbers: how far right, and how far up. A **complex number** is precisely that pair, written a + bi.

There's nothing imaginary about it in practice. ‹std::complex<double>› holds two doubles. Adding two of them puts the arrows end to end. Multiplying by i turns an arrow by a quarter turn, and that's the reason they're so handy: quantum arrows are always turning.

‹std::norm(z)› gives a² + b², the length squared. That's the chance. (Careful: ‹std::abs(z)› gives the length without the square.)`),
trace('adding arrows, then squaring', c`std::complex<double> viaLeft  { 0.5, 0.0};
std::complex<double> viaRight {-0.5, 0.0};
auto total = viaLeft + viaRight;
double chance = std::norm(total);`, [{ l: 1, s: { main: { viaLeft: '0.5 + 0i' } }, n: 'The arrow for "through the left slit": length 0.5, pointing right. By itself its chance would be 0.25.' }, { l: 2, s: { main: { viaLeft: '0.5 + 0i', viaRight: '-0.5 + 0i' } }, n: 'This path is half a wavelength longer, so its arrow has turned halfway round and points left. By itself: also 0.25.' }, { l: 3, s: { main: { viaLeft: '0.5 + 0i', viaRight: '-0.5 + 0i', total: '0 + 0i' } }, n: 'End to end, they bring you back to the start.' }, { l: 4, s: { main: { viaLeft: '0.5 + 0i', viaRight: '-0.5 + 0i', total: '0 + 0i', chance: 0 } }, n: 'Chance 0: a dark band. Ordinary chance would have said 0.25 + 0.25 = 0.5.' }]),
say(c`**Piece 3: a wave of arrows.** Give every point along a line its own arrow. That collection is the **wave function**, written ψ and pronounced "psi".

Below, a particle travels to the right. Each point's arrow sticks out from the line, and because neighbouring arrows are turned slightly, they form a glowing **corkscrew**. A tighter corkscrew means a faster particle. The glow underneath is the length squared: where you'd probably find it.

In its way stands a wall. The particle doesn't have the energy to climb over it. A tennis ball would bounce back, every single time. Watch closely.`),
viz('psi'),
say(c`**It got through.** Not over the wall: through it. Inside the wall the wave doesn't stop dead. It fades quickly, and if the wall is thin, a little is left at the far side and carries on. This is **quantum tunnelling**.

It's no curiosity. The Sun shines because hydrogen nuclei tunnel together. The memory in your phone stores each bit by pushing electrons through a wall.

**Did the particle split in two?** No. The **wave** split. There's still one particle, with, say, a 30% chance of being beyond the wall. Press Look and you'll find it whole, in one place.

**Piece 4: looking.** When you measure, one result is picked at random, with chance = length squared. And the wave changes: the rest of it is gone, and what's left is a narrow peak where you found the particle. Look again at once and it's still there. That's called the **collapse**. Quantum mechanics predicts the odds perfectly, and says that no one can predict the single result.`),
say(c`**The law that moves the wave.** It's called the **Schrödinger equation**, and you already have the parts. Compare the three laws on a line:

**Heat:** the change is (neighbours - me).
**Water:** the change **of the speed** is (neighbours - me).
**Quantum:** the change is **i ×** (neighbours - me), with a little extra turning where there's a wall.

That i is a quarter turn. So the neighbours don't make my arrow shorter, as heat would. They **turn** it. Nothing fades away: the total chance stays 1, as it must, because the particle is always somewhere.

In code we store the two parts of each arrow separately. ‹re› is the right-left part and ‹im› is the up-down part. A quarter turn swaps them, with one minus sign: re is changed by im, and im is changed by minus re.`),
run(c`#include <cmath>
#include <iostream>
#include <vector>

int main() {
    const int N = 360;
    std::vector<double> re(N), im(N), wall(N);

    for (int x = 0; x < N; x++) {
        double bump = std::exp(-(x - 90.0) * (x - 90.0) / 800);     // a bump around x = 90
        re[x] = bump * std::cos(0.6 * x);                           // turning arrows: moving right
        im[x] = bump * std::sin(0.6 * x);
        if (x >= 200 && x < 204) wall[x] = 0.25;                    // higher than the particle's energy, 0.18
    }

    auto pull = [&](const std::vector<double>& a, int x) {          // "energy" of the arrow at x
        return -0.5 * (a[x - 1] + a[x + 1] - 2 * a[x]) + wall[x] * a[x];
    };

    for (int t = 0; t <= 1500; t++) {
        if (t % 25 == 0) {                                          // film the chances
            for (int x = 0; x < N; x += 4) {
                double p = re[x] * re[x] + im[x] * im[x];
                std::cout << std::round(p * 100) / 100 << " ";
            }
            std::cout << "\n";
        }
        for (int x = 1; x < N - 1; x++) re[x] += 0.25 * pull(im, x);
        for (int x = 1; x < N - 1; x++) im[x] -= 0.25 * pull(re, x);
    }
}`, { film: 'line', note: 'The wall stands just right of the middle. Make it 12 squares wide and almost nothing gets through. Set its height to 0.1, below the energy, and most of it sails over. Yet a little still bounces back, which no ball would do.' }),
anatomy('The quantum step, piece by piece', c`re[x] = bump * std::cos(0.6 * x);
im[x] = bump * std::sin(0.6 * x);
-0.5 * (a[x - 1] + a[x + 1] - 2 * a[x]) + wall[x] * a[x]
re[x] += 0.25 * pull(im, x);
im[x] -= 0.25 * pull(re, x);
double p = re[x] * re[x] + im[x] * im[x];`, [['bump', 'The length of the arrow: big near x = 90, and almost 0 far away. This is what "it is probably around there" looks like.'], ['std::cos(0.6 * x)', 'The direction of the arrow. It turns by 0.6 radians per square, and that turning **is** the motion. Use -0.6 and it moves left.'], ['a[x - 1] + a[x + 1] - 2 * a[x]', 'Neighbours minus me, exactly as in the rod and the string. Here it measures the energy of motion.'], ['wall[x] * a[x]', 'The energy of the wall. It turns the arrows inside it at a different rate.'], ['re[x] += 0.25 * pull(im, x)', 'The quarter turn: the right-left part is fed by the up-down part…'], ['im[x] -= 0.25 * pull(re, x)', '…and the other way round, with a minus. It uses the **new** re, the same trick that kept the pendulum steady.'], ['re[x] * re[x] + im[x] * im[x]', 'Length squared, by Pythagoras. The chance of finding it at x.']]),
quiz('Two paths lead to the same spot. Their arrows are 0.6 and -0.6. What is the chance of finding the particle there?', ['0', '0.72', '1.2', '0.36'], c`Add the arrows first: 0.6 - 0.6 = 0. Then square: 0. Squaring first and adding afterwards gives 0.72, which is what ordinary chance would say, and it's wrong here.`),
say(c`**From particles to computers: the qubit.** A normal bit is 0 or 1. A **qubit** has two arrows: one for 0 and one for 1. Call them a and b. When you look, you get 0 with chance |a|² and 1 with chance |b|², so |a|² + |b|² = 1.

Before you look it can have both arrows at once. That's **superposition**.

You program it with **gates**, and a gate is a 2 × 2 matrix, just like the ones that bent space. The most famous is the **Hadamard gate**, H:

new a = (a + b) / √2
new b = (a - b) / √2

Start with a certain 0, so a = 1 and b = 0. After H, both arrows are 1/√2 ≈ 0.707. Square that: 0.5 and 0.5. A perfect coin.

Now apply H **again**. A coin tossed twice is still random. But here new b = (0.707 - 0.707) / √2 = **0**, and new a = **1**. The two ways of getting to 1 cancelled, and it's a certain 0 once more. Quantum algorithms are clever arrangements of this: make the wrong answers cancel, and the right one add up.`),
guess(c`#include <iostream>

int main() {
    int a = 1, b = 0;               // a certain 0 (we leave out the / √2)
    for (int gate = 0; gate < 2; gate++) {
        int newA = a + b;
        int newB = a - b;
        a = newA;
        b = newB;
    }
    std::cout << a << " " << b;
}`, '2 0', c`After one gate: 1 and 1, an even chance. After two: 1 + 1 = 2 and 1 - 1 = 0. The 2 becomes 1 once you divide by √2 twice. The path to "1" has cancelled itself out.`),
sorter('True, or a popular myth?', ['True', 'Myth'], [['A measurement gives one definite result', 0], ['The particle splits into pieces', 1], ['Two possible ways can cancel each other out', 0], ['A quantum computer simply tries every answer at once and prints the best', 1], ['The total chance always stays 1', 0], ['Tunnelling lets a particle break the law of energy', 1]], c`You can hold many answers at once, but looking shows only **one**, at random. The skill lies in making the wrong ones cancel first. And in tunnelling, the particle has the same energy after the wall as before.`),
make('Program a qubit', c`A gate is a 2 × 2 matrix of complex numbers, and a qubit is a pair of arrows. Write two functions:

‹applyGate(g, q)› returns the new qubit, by ordinary matrix times vector:
new a = g[0][0]·a + g[0][1]·b
new b = g[1][0]·a + g[1][1]·b

‹chanceOfOne(q)› returns the chance of reading a 1, which is the length of b, squared.`, {
start: c`#include <array>
#include <complex>

using Arrow = std::complex<double>;
using Gate = std::array<std::array<Arrow, 2>, 2>;

struct Qubit {
    Arrow a = 1;      // the arrow for 0
    Arrow b = 0;      // the arrow for 1
};

Qubit applyGate(const Gate& g, Qubit q) {
    return q;
}

double chanceOfOne(Qubit q) {
    return 0;
}`,
sol: c`#include <array>
#include <complex>

using Arrow = std::complex<double>;
using Gate = std::array<std::array<Arrow, 2>, 2>;

struct Qubit {
    Arrow a = 1;      // the arrow for 0
    Arrow b = 0;      // the arrow for 1
};

Qubit applyGate(const Gate& g, Qubit q) {
    return {g[0][0] * q.a + g[0][1] * q.b,
            g[1][0] * q.a + g[1][1] * q.b};
}

double chanceOfOne(Qubit q) {
    return std::norm(q.b);
}`, h: c`#include <cmath>
#include <iostream>
double r(double x) { return std::round(x * 1000) / 1000 + 0.0; }
int main() {
    const double s = 1 / std::sqrt(2.0); const Arrow i{0, 1};
    Gate H{{{{s, s}}, {{s, -s}}}}, X{{{{0, 1}}, {{1, 0}}}}, S{{{{1, 0}}, {{0, i}}}}, Y{{{{0, -i}}, {{i, 0}}}};
    Qubit q;
    std::cout << r(chanceOfOne(q)) << ' ' << r(chanceOfOne(applyGate(X, q))) << ' ' << r(chanceOfOne(applyGate(H, q))) << ' ' << r(chanceOfOne(applyGate(H, applyGate(H, q)))) << '\n';
    std::cout << r(chanceOfOne(applyGate(H, applyGate(S, applyGate(H, q))))) << ' ' << r(chanceOfOne(applyGate(H, applyGate(S, applyGate(S, applyGate(H, q)))))) << ' ' << r(chanceOfOne(applyGate(Y, q))) << '\n';
}`, tests: [['', '0 1 0.5 0\n0.5 1 1']], ex: [['chanceOfOne(Qubit{})', '0'], ['one Hadamard gate', '0.5, a perfect coin'], ['two Hadamard gates', '0, a certain 0 again']],
hints: [c`Complex numbers use plain ‹*› and ‹+›, so the formulas in the task can be typed almost as they are.`, c`Both new arrows need the **old** a and b. Building the answer in one go does that: ‹return {first, second};›`, c`‹std::norm(q.b)› is the length squared.`],
reel: reel('line', c`#include <cmath>
#include <iostream>
int main() {
    for (int frame = 0; frame < 48; frame++) {
        double detune = 3 * std::sin(frame * 0.131), w = std::sqrt(1 + detune * detune), dt = 0.12, c = std::cos(w * dt / 2), s = std::sin(w * dt / 2) / w;
        Gate pulse{{{{Arrow{c, -detune * s}, Arrow{0, -s}}}, {{Arrow{0, -s}, Arrow{c, detune * s}}}}};
        Qubit q;
        for (int i = 0; i < 100; i++) { std::cout << std::round(chanceOfOne(q) * 100) / 100 << ' '; q = applyGate(pulse, q); }
        std::cout << '\n';
    }
}`), why: c`You just wrote the core of a quantum computer simulator. Real ones do the same with more arrows: 2 qubits need 4, 10 need 1,024, and 50 need about a **quadrillion**. That's why we want to build the real thing.

In the film, a laser shines on your qubit. The curve is the chance of reading 1 as time passes, and it swings fully only when the laser is tuned exactly right. That's how real qubits are controlled.` }),
])),
about('Everything comes together: vectors, time steps, energy and speed. Astronomers use this method to learn how galaxies, and the solar system, came to be.', ['Compute the pull between many bodies', 'Choose a method that conserves energy', 'Estimate when n² becomes too slow'],
lesson('galaxies', 'Crash two galaxies', 'The final project: an n-body simulation', [
say(c`Gravity has one rule: every body pulls every other, more weakly as they get further apart. Two bodies give a tidy ellipse. With three, no general formula exists, and all we can do is **simulate**.

Our own galaxy may one day meet its neighbour, Andromeda. Here's what such a meeting looks like.`),
say(c`**From zero: Newton's rule.** The pull on you from a body of mass m at a distance d is **m / d²** (in units where the constant G is 1). Twice as heavy, twice the pull. Twice as far away, a **quarter** of the pull.

A body of mass 8 at a distance of 2 pulls with 8 / 4 = 2. Move it to a distance of 4, and it pulls with only 0.5.

But a pull also has a **direction**: towards the other body. Let (dx, dy) be the arrow from me to it, and d its length. Divide the arrow by d and it keeps its direction but has length 1. Multiply by the strength:

(dx, dy) / d · m / d² = **m · (dx, dy) / d³**

That's where the odd d³ comes from. It isn't a new law: one d belongs to the direction, and two belong to the strength.`),
viz('galaxy'),
say(c`**Where do the long tails come from?** Gravity weakens with distance, so the near side of a galaxy is pulled harder than its middle, and the middle harder than the far side. The galaxy gets **stretched**. Spin turns the stretched parts into arcs. The Moon does the same to our oceans, and we call it the tides, hence "tidal tails".

**Do the stars crash?** Almost never. If the Sun were a football in Tirupati, the nearest star would be another football several thousand kilometres away. Galaxies pass through each other like two swarms of bees.

**A practical trick.** When two points get very close, d is nearly 0, and m / d² becomes enormous. One step then flings the star out of the galaxy. So simulations add a small number: d² + 0.5 instead of d². That's called **softening**. It treats each star as a small fuzzy cloud rather than a point.`),
run(c`#include <algorithm>
#include <cmath>
#include <iostream>
#include <vector>

struct Star { double x, y, vx, vy; };

int main() {
    std::vector<Star> stars;
    double ax = -14, ay = -4, avx = 0.36, bx = 14, by = 4, bvx = -0.36, avy = 0, bvy = 0;   // two heavy cores
    for (int i = 0; i < 3000; i++) {
        double r = 1 + 7 * std::sqrt(i / 3000.0), t = i * 2.4, v = std::sqrt(9 / r);
        bool a = i % 2;
        stars.push_back({(a ? ax : bx) + r * std::cos(t), (a ? ay : by) + r * std::sin(t),
                         (a ? avx : bvx) - v * std::sin(t), v * std::cos(t)});
    }
    const double h = 0.1;
    for (int step = 0; step < 22 * 24; step++) {
        if (step % 24 == 0) {                                    // take a photograph
            double sky[27][48] = {};
            for (auto& s : stars) {
                int c = std::floor(s.x + 24), r = std::floor(s.y / 1.0 + 13.5);
                if (c >= 0 && c < 48 && r >= 0 && r < 27) sky[r][c]++;
            }
            for (auto& row : sky) {
                for (double n : row) std::cout << "0123456789abcdefghijklmnopqrstuvwxyz"[std::min(35, int(9 * std::sqrt(n)))];
                std::cout << "\n";
            }
            std::cout << "\n";
        }
        auto pull = [](double dx, double dy) { return 9 / std::pow(dx * dx + dy * dy + 0.5, 1.5); };
        double k = pull(bx - ax, by - ay), dx = bx - ax, dy = by - ay;
        avx += h * k * dx; avy += h * k * dy; bvx -= h * k * dx; bvy -= h * k * dy;
        ax += h * avx; ay += h * avy; bx += h * bvx; by += h * bvy;
        for (auto& s : stars) {
            double p = pull(ax - s.x, ay - s.y), q = pull(bx - s.x, by - s.y);
            s.vx += h * (p * (ax - s.x) + q * (bx - s.x));
            s.vy += h * (p * (ay - s.y) + q * (by - s.y));
            s.x += h * s.vx;
            s.y += h * s.vy;
        }
    }
}`, { film: 'heat', note: 'Three thousand stars, photographed 22 times by your C++. Change the starting speed 0.36, or set ay and by to 0 for a head-on crash.' }),
anatomy('One star, one moment', c`auto pull = [](double dx, double dy) { return 9 / std::pow(dx * dx + dy * dy + 0.5, 1.5); };
double p = pull(ax - s.x, ay - s.y), q = pull(bx - s.x, by - s.y);
s.vx += h * (p * (ax - s.x) + q * (bx - s.x));
s.x += h * s.vx;`, [['dx * dx + dy * dy + 0.5', 'd², by Pythagoras, plus the softening.'], ['1.5', '(d²) to the power 1.5 is d³. This avoids taking a square root first.'], ['ax - s.x', 'The arrow from the star to core A. Always **target minus me**. The other way round, gravity would push.'], ['p * (ax - s.x) + q * (bx - s.x)', 'Pulls from different bodies simply add up.'], ['s.x += h * s.vx', 'Moves with the speed that was just updated: semi-implicit Euler, which keeps the orbits steady.']]),
say(c`**Counting the work.** With 3 bodies there are 6 pulls to work out: each of the 3 feels the other 2. With n bodies there are n · (n - 1), which is about n².

100 bodies: about 10,000 pulls
1,000 bodies: about 1,000,000
100,000 bodies: about 10,000,000,000, for a **single** step

In the film above, the stars feel only the two cores, not each other. That turns n² into 2n, and it's why 3,000 stars run in a blink. In the challenge you'll write the full version.`),
quiz('Every body pulls every other. You go from 1,000 bodies to 10,000. How much more work is one step?', ['About 100 times', 'About 10 times', 'About 1,000 times', 'The same'], c`Every pair counts, so the work grows like n². Real codes group distant stars into one heavy "average star". That's the **Barnes-Hut** tree, and it takes about n log n.`),
sorter('Which tool for which job?', ['RK4', 'Semi-implicit Euler', 'Jacobi passes'], [['a rocket burn that lasts two minutes', 0], ['a solar system over a million years', 1], ['the pressure in a pipe', 2], ['bouncing objects in a game', 1], ['the voltage across a chip', 2], ['one accurate swing of a pendulum', 0]], c`RK4 is very accurate over short times. Semi-implicit Euler is rougher but keeps the energy steady for ages. Jacobi solves for a balance rather than a motion.`),
make('The three-body dance', c`Write ‹step(bodies, h)› that moves every body forward by h.

For each pair, body j pulls body i with acceleration m[j] · d / |d|³, where d is the arrow from i to j. (We measure in units where G = 1.)

1. Update **all** the velocities, using the current positions.
2. Then move every body: position += h × its new velocity.

No two bodies are ever in the same place.`, {
start: c`#include <cmath>
#include <vector>

struct Body {
    double x, y, vx, vy, m;
};

void step(std::vector<Body>& bodies, double h) {

}`,
sol: c`#include <cmath>
#include <vector>

struct Body {
    double x, y, vx, vy, m;
};

void step(std::vector<Body>& bodies, double h) {
    for (auto& a : bodies)
        for (auto& b : bodies) {
            if (&a == &b) continue;
            double dx = b.x - a.x, dy = b.y - a.y;
            double d = std::sqrt(dx * dx + dy * dy);
            a.vx += h * b.m * dx / (d * d * d);
            a.vy += h * b.m * dy / (d * d * d);
        }
    for (auto& a : bodies) {
        a.x += h * a.vx;
        a.y += h * a.vy;
    }
}`, h: c`#include <iostream>
double r3(double v) { return std::round(v * 1000) / 1000 + 0.0; }
int main() {
    std::vector<Body> two{{0, 0, 0, 0, 4}, {2, 0, 0, 0, 8}};
    step(two, 0.1);
    std::cout << r3(two[0].vx) << ' ' << r3(two[1].vx) << ' ' << r3(two[0].x) << ' ' << r3(two[1].x) << '\n';
    std::vector<Body> one{{1, 1, 2, -1, 5}};
    step(one, 0.5);
    std::cout << one[0].x << ' ' << one[0].y << '\n';
    std::vector<Body> orbit{{0, 0, 0, 0, 1}, {1, 0, 0, 1, 1e-9}};
    for (int i = 0; i < 100000; i++) step(orbit, 0.001);
    double r = std::hypot(orbit[1].x - orbit[0].x, orbit[1].y - orbit[0].y);
    std::cout << (std::abs(r - 1) < 0.01 ? "stable orbit" : "the orbit drifted") << '\n';
}`, tests: [['', '0.2 -0.1 0.02 1.99\n2 0.5\nstable orbit']], ex: [['masses 4 and 8, 2 apart, at rest, h = 0.1', 'speeds become 0.2 and -0.1'], ['a small planet after 100,000 steps', 'still on its circle']], note: 'The pull on the first body is 8 · 2 / 2³ = 2, and 0.1 × 2 = 0.2.',
hints: [c`Two loops over the same vector. Skip the case where both are the same body.`, c`‹double d = std::sqrt(dx * dx + dy * dy);› then ‹a.vx += h * b.m * dx / (d * d * d);›`, c`Move the bodies in a separate loop, after every velocity is done. Otherwise later bodies feel positions from the future.`],
reel: reel('path', c`#include <iostream>
int main() {
    double a = 0.97000436, b = 0.24308753, c = 0.93240737, d = 0.86473146;
    std::vector<Body> s{{a, -b, c / 2, d / 2, 1}, {-a, b, c / 2, d / 2, 1}, {0, 0, -c, -d, 1}};
    std::cout.precision(4);
    for (int i = 0; i < 6400; i++) { if (i % 12 == 0) { for (auto& p : s) std::cout << p.x << ' ' << p.y << ' '; std::cout << '\n'; } step(s, 0.001); }
}`), why: c`Three equal stars chasing each other round a figure of eight. Mathematicians only found this orbit in 1993, with a computer, and **your code just flew it**.

You started with "what is a program?". Now you can simulate a universe.` }),
say(c`Where next? Make the grid bigger and give each thread a slice. Swap Jacobi for multigrid. Look at **Eigen** for matrices, **CUDA** for graphics cards and **MPI** for supercomputers. Then pick something in the world you're curious about, and simulate it.`),
])),
]);
