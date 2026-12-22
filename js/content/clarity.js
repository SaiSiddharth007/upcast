// Plain statements of what each camp, lesson and challenge is for. Loaded last; overrides vaguer wording in the lesson files.
const CAMP_TEXT = {
  base: 'Never coded before? Start here. You will write complete programs that print text, store values, read input and calculate. By the end you will have built a coin-change machine.',
  forest: 'Make programs that choose and repeat. You will use if, while and for, write your own functions, and finish by steering Amp out of any maze.',
  collections: 'Work with thousands of values instead of one. You will use lists, text, lookup tables and types you design yourself, and build a word counter and the Game of Life.',
  memory: 'See where your data really lives. You will use addresses, pointers and the heap, learn to find memory bugs, and reverse a linked list by hand.',
  objects: 'Design types that protect their own data and clean up after themselves. You will write classes, use smart pointers, and build a matrix type.',
  generic: 'Write code once and use it with any type. You will write templates and lambdas, use the standard algorithms, and build an LRU cache, a favourite interview question.',
  contest: 'Start competitive programming. You will turn limits into a plan and learn six patterns that solve a large share of easy and medium contest problems.',
  graphs: 'Solve mazes, networks and optimisation problems. You will write BFS, DFS, Dijkstra, union-find, dynamic programming and Fenwick trees.',
  modern: 'Use the features professionals expect in C++17, 20 and 23: better error handling, variants, concepts and compile-time code. You will finish by writing a working calculator.',
  summit: 'Run code on several processor cores, make it fast on real hardware, and use professional tools. The last climb is a thread pool that uses nearly everything before it.',
};

// id: [subtitle, why it matters, [what you'll be able to do]]
const LESSON_TEXT = {
  zero: ['Give a computer exact steps, first with buttons and then in C++', 'Every program, from a calculator to a game, is a list of exact steps. Get comfortable with that idea and the rest of C++ is learning new kinds of step.', ['Break a task into small steps in the right order', 'Find and fix a wrong step', 'Run your first real C++ program']],
  hello: ['Print text on the screen, and learn what every symbol means', 'Printing is how a program talks to you. You will also break this one on purpose, because reading error messages is a skill you need from day one.', ['Write a complete program with main', 'Print several lines of text', 'Fix a missing semicolon']],
  variables: ['Store numbers, text and yes/no values, and change them', 'A program that remembers nothing can do very little. Variables are its memory, and in C++ each one has a type that decides what fits.', ['Create int, double, char, bool and string variables', 'Pick the right type for a value', 'Swap two variables']],
  math: ['Add, divide and find remainders without losing the decimals', 'In C++, 7 / 2 is 3. That surprise causes real bugs in averages, prices and percentages, so meet it now.', ['Use + - * / and %', 'Know when the decimal part is thrown away', 'Split minutes into hours and minutes']],
  input: ['Let the user type numbers and words into your program', 'So far, your programs always do the same thing. With input, one program can answer endless different questions.', ['Read numbers and words with std::cin', 'Know what happens at spaces and new lines', 'Give variables a safe starting value']],
  'base-boss': ['Work out how to pay any amount with the fewest coins', 'Nothing new here. This challenge joins variables, input, division and remainders into one useful program.', ['Plan before typing', 'Carry a leftover from one step to the next']],
  if: ['Make your program choose between different actions', 'Without choices a program does the same thing every time. if is how it reacts to the weather, a password or a score.', ['Write if, else if and else', 'Combine conditions with &&, || and !', 'Avoid mixing up = and ==']],
  while: ['Repeat something until a condition changes', 'Use while when you cannot know in advance how many repeats are needed, such as reading until the input ends.', ['Write a loop that always stops', 'Trace a loop by hand, turn by turn', 'Read a whole list of numbers']],
  for: ['Repeat something a known number of times, and draw with nested loops', 'Counting loops are the most common loops in programming. Two of them, one inside the other, can draw any grid.', ['Read and write for (start; condition; step)', 'Draw patterns with nested loops', 'Use break and continue, and avoid off-by-one errors']],
  functions: ['Package steps under a name and reuse them', 'Functions stop you writing the same code twice, and let you think about one small piece at a time.', ['Write functions with parameters and a return value', 'Explain why changing a copy leaves the original alone', 'Build a bigger action from smaller ones']],
  recursion: ['Solve a problem by having a function call itself', 'Some problems contain smaller copies of themselves: folders in folders, branches on branches. Recursion follows that shape directly.', ['Choose a base case that stops the calls', 'Follow the call stack as it grows and shrinks', 'Draw a fractal in a few lines']],
  'forest-boss': ['Escape any maze, solve FizzBuzz and spot palindromes', 'Three challenges that mix loops, decisions and functions. FizzBuzz really is asked in interviews.', ['Combine nested conditions and loops', 'Pull a number apart digit by digit']],
  vector: ['Keep a list of values that can grow', 'std::vector is the container C++ programmers use most. Learn it well and you can handle most everyday data.', ['Add, read and loop over elements', 'Explain what happens when a vector runs out of room', 'Avoid reading past the end']],
  strings: ['Search, slice and change text one character at a time', 'Names, messages and files are all text. In C++, text is a row of characters, and characters are numbers you can calculate with.', ['Use size, find and substr', 'Change every letter in a loop', 'Write a cipher that shifts letters']],
  maps: ['Find a value instantly by its name', 'Searching a long list is slow. A map goes almost straight to the answer, like looking up a word in a dictionary.', ['Store and look up pairs with map', 'Remember what you have seen with set', 'Choose between vector, map and set']],
  structs: ['Group related values into one type of your own', 'A player has a name, a score and a position. A struct keeps them together so they cannot get mixed up.', ['Define a struct and create objects from it', 'Store structs in a vector', 'Use enum class instead of mystery numbers']],
  'collections-boss': ['Count words in a text, then animate the Game of Life', 'Two complete small programs. The word counter is the idea behind search engines, and Life shows how simple rules create complex behaviour.', ['Combine a map with a loop', 'Work with a two-dimensional grid']],
  pointers: ['Store the address of a variable and use it to change the variable', 'Pointers explain how C++ works underneath: arrays, objects and dynamic memory all rest on them. Go slowly here, because it pays off for the rest of the course.', ['Use & to get an address and * to follow it', 'Tell apart moving a pointer and changing its target', 'Change a caller\'s variable from inside a function']],
  references: ['Pass data to functions without copying it', 'Copying a million-element vector just to read it is wasteful. References avoid the copy, and const promises not to change it.', ['Choose between a value, T& and const T&', 'Change a caller\'s data on purpose', 'Avoid returning a reference to something that is gone']],
  heap: ['Create data that outlives a function, and give it back correctly', 'Leaks and use-after-free cause crashes and security holes in real software. You will cause one safely, then fix it.', ['Explain the stack and the heap', 'Match every new with a delete', 'Read a sanitizer report']],
  arrays: ['Step through memory with a pointer', 'Array indexing is really pointer arithmetic. Knowing that makes iterators, strings and fast code much easier to follow.', ['Predict where p + 2 points', 'Use half-open ranges, [begin, end)', 'Pass any array safely with std::span']],
  ub: ['Recognise the mistakes C++ will not warn you about', 'Some bugs seem to work on your machine and fail on someone else\'s. Knowing the list is the best protection.', ['Spot six common kinds of undefined behaviour', 'Remove elements while looping without breaking the loop', 'Use sanitizers to catch hidden bugs']],
  'memory-boss': ['Build a chain of nodes with raw pointers, then reverse it', 'The linked list is the classic test of whether you understand pointers, and a common interview question.', ['Follow and rewire pointers in the right order', 'Reverse a list without extra memory']],
  classes: ['Hide data behind functions that keep it valid', 'If any code can set a bank balance to -900, one day some code will. A class makes that impossible.', ['Write a class with public and private parts', 'Use constructors to begin in a valid state', 'Mark functions that only look as const']],
  raii: ['Make objects clean up after themselves automatically', 'Files, locks and memory must be released even when something goes wrong. RAII guarantees it, and it is the idea that makes C++ dependable.', ['Write a constructor and a destructor', 'Predict the order in which objects are destroyed', 'Tie any resource to an object\'s lifetime']],
  operators: ['Make + == and << work with your own types', 'a + b is easier to read than add(a, b). For types like money, vectors and fractions, operators make code read like maths.', ['Overload +, == and <<', 'Get every comparison from a single line', 'Know when not to overload']],
  virtual: ['Call one function and let each object respond in its own way', 'This lets you add new kinds of object later without touching the code that uses them.', ['Derive a class from a base', 'Write and override virtual functions', 'Remember why a base class needs a virtual destructor']],
  smart: ['Let the compiler delete heap objects for you', 'Modern C++ code almost never writes delete. Smart pointers do it at the right moment and make it clear who owns what.', ['Choose between unique_ptr, shared_ptr and weak_ptr', 'Hand over ownership with std::move', 'Break a reference cycle']],
  move: ['Hand over big data instead of copying it', 'Moving a huge vector takes the same tiny time as moving a small one. It is a major reason modern C++ is fast.', ['Tell a copy from a move', 'Write move operations for your own class', 'Know when you need none of them: the rule of zero']],
  'objects-boss': ['Write a matrix type with safe access and multiplication', 'Matrices sit under graphics, physics and machine learning. Here you design the whole type yourself.', ['Store a grid in one flat vector', 'Offer const and non-const access', 'Overload multiplication']],
  templates: ['Write one function or class that works for every type', 'std::vector works for int, string and your own types because it is a template. Now you can write tools like that.', ['Write function and class templates', 'Read what <typename T> means', 'Understand why templates live in headers']],
  lambdas: ['Write a small function right where you need it', 'Sorting by a custom rule or filtering a list needs a tiny one-off function. A lambda is exactly that.', ['Write a lambda with parameters', 'Capture outside variables by copy or by reference', 'Return a lambda from a function']],
  algorithms: ['Replace hand-written loops with tested library functions', 'sort, find_if and count_if are correct, fast and readable. Knowing they exist saves hours.', ['Sort by any rule', 'Search sorted data with binary search', 'Pick an algorithm by its name']],
  bigo: ['Predict whether your code will cope with a million items', 'Code that is instant for 100 items can take hours for a million. Big O lets you see that before you run it.', ['Find the complexity of a loop', 'Spot a hidden O(n²)', 'Choose a container by its speed']],
  ranges: ['Chain filter, transform and take into one readable line', 'Ranges (C++20) describe what you want from your data, step by step, without temporary lists.', ['Build a pipeline with |', 'Explain what lazy means', 'Take values from an endless sequence']],
  'generic-boss': ['Build a cache where every operation takes constant time', 'A least-recently-used cache is among the most asked interview questions, and browsers and databases use the same idea.', ['Combine a list and a hash map', 'Keep stored iterators valid']],
  toolkit: ['Read a problem\'s limits and know how fast your solution must be', 'Contest problems are won before coding: the limits tell you which approaches can work. You also need fast input and safe number types.', ['Turn n ≤ 200,000 into a target complexity', 'Use a contest template and know what each line does', 'Break code that overflows']],
  prefix: ['Answer "what is the sum from l to r?" instantly', 'Adding up a range for every question is too slow when there are 100,000 questions. Prepare once, then answer each with one subtraction.', ['Build and use a prefix sum array', 'Add to whole ranges with a difference array']],
  window: ['Find the best stretch of an array in a single pass', 'Checking every possible stretch is O(n²). Two pointers that only move forward do it in O(n).', ['Grow and shrink a sliding window', 'Explain why a loop in a loop can still be O(n)', 'Recognise "longest stretch with…" problems']],
  bsearch: ['Halve the search space each time, even when there is no array', 'Binary search finds one item among a billion in 30 steps. It can also search for the best possible answer to a problem.', ['Write binary search without infinite loops', 'Turn "find the maximum" into yes/no questions']],
  stacks: ['Match brackets and find the next bigger element in one pass', 'A stack remembers what is still unfinished. Kept in order, it answers "next greater" questions for every element at once.', ['Check nested brackets', 'Use a monotonic stack', 'Find the largest rectangle in a histogram']],
  greedy: ['Know when taking the best option now is safe, and when it fails', 'Greedy solutions are short and fast, but many are wrong. You will break one first, then prove others correct.', ['Find a counterexample', 'Use the exchange argument', 'Solve scheduling and pairing problems']],
  'contest-boss': ['Solve three contest problems without being told the technique', 'In a real round nobody tells you which pattern to use. Recognising it is the skill you practise here.', ['Choose a technique from the limits', 'Test edge cases before submitting']],
  bfs: ['Find the shortest path through a maze or network', 'Maps, puzzles and social networks are all graphs. When every step costs the same, BFS gives the fewest steps.', ['Turn a grid into a graph', 'Write BFS with a queue', 'Report when there is no route']],
  dfs: ['Explore every branch, then come back and try the next', 'DFS is the basis of maze exploration, counting regions, checking dependencies and trying all possibilities.', ['Write DFS with recursion', 'Count separate regions in a grid', 'Order tasks that depend on each other']],
  dsu: ['Merge groups and check whether two items are connected', 'When groups keep joining, searching the graph again each time is too slow. Union-find answers almost instantly.', ['Write find and unite', 'Speed it up with path compression', 'Track the size of each group']],
  dijkstra: ['Find the shortest route when roads have different lengths', 'BFS counts steps, but real roads have distances. Navigation software builds on the idea you will write here.', ['Use a priority queue as a min-heap', 'Write Dijkstra\'s algorithm', 'Explain why negative lengths break it']],
  dp1: ['Save the answers to small problems and build big ones from them', 'Dynamic programming turns some impossibly slow solutions into instant ones. It feels hard mostly because the steps are rarely spelled out, so here they are.', ['Define a state in one sentence', 'Write the rule that builds it from smaller states', 'Solve coin and path problems']],
  dp2: ['Recognise three DP patterns that keep coming back', 'Packing, best subsequence and comparing two strings appear again and again in contests and interviews.', ['Solve 0/1 knapsack', 'Find the longest increasing subsequence in O(n log n)', 'Compute the edit distance between two words']],
  bits: ['Use binary tricks, find primes quickly and compute huge powers', 'Bits let you store sets in one number and try every subset with a simple loop. The number tricks turn up all over contests and cryptography.', ['Use & | ^ << and >>', 'List all subsets with a bitmask', 'Write a sieve and fast exponentiation']],
  fenwick: ['Answer range sums while the values keep changing', 'Prefix sums break as soon as one value changes. A Fenwick tree handles both changes and questions in about 20 steps for a million values.', ['See how block sums combine', 'Write a Fenwick tree in eight lines']],
  'graphs-boss': ['Place tents that never clash, and find the shortest grand tour', 'Two famous problems: n queens and the travelling salesman. Both look impossible until you choose the right state.', ['Prune a search with backtracking', 'Use a bitmask as a DP state']],
  errors: ['Report failure clearly with exceptions, optional and expected', 'Files go missing and users type nonsense. Good code makes failure visible and impossible to ignore by accident.', ['Return "no answer" with optional', 'Return a reason with expected', 'Throw and catch exceptions safely']],
  variant: ['Store one of several types and handle every case', 'A message may be a click, a key press or a timer. variant holds exactly one, and the compiler checks that you covered them all.', ['Define and visit a variant', 'Choose between variant and virtual functions']],
  concepts: ['State what a template needs, and get readable errors', 'Without concepts, one wrong type can produce pages of errors. With them, you get one clear sentence.', ['Write a concept with requires', 'Choose between overloads by ability']],
  constexpr: ['Have the compiler do the work before the program runs', 'Work done while compiling costs nothing at run time, and mistakes show up before the program even exists.', ['Write constexpr functions', 'Prove facts with static_assert', 'Pick code by type with if constexpr']],
  variadics: ['Write functions that take any number of arguments of any type', 'make_unique and emplace_back work this way. After this lesson, library code stops looking like magic.', ['Use parameter packs and fold expressions', 'Forward arguments without extra copies']],
  'modern-boss': ['Write a program that evaluates text like (2+3)*4', 'This is how calculators, spreadsheets and programming languages read what you type. It is a real parser, small enough to finish today.', ['Give each precedence level its own function', 'Report syntax errors cleanly']],
  threads: ['Split work across processor cores without corrupting data', 'Every modern computer has several cores, and one thread uses only one. Sharing data between threads is where things go wrong, so you will cause that first.', ['Start and join threads', 'Protect shared data with a mutex', 'Recognise and avoid deadlock']],
  sync: ['Let threads wait for each other and pass messages', 'Threads that constantly check "is it ready yet?" waste power. These tools let them sleep until there is something to do.', ['Wait with a condition_variable', 'Use atomic for one shared value', 'Get a result back with async']],
  cache: ['Make the same calculation run faster by reordering memory access', 'Two loops doing equal work can differ greatly in speed, just because of the order in which they touch memory.', ['Explain hits and misses', 'Loop in the fast direction', 'Lay out data for speed']],
  coroutines: ['Write functions that pause, hand back a value and continue', 'Generators let you write an endless sequence or a tree walk as a simple loop, producing values only when asked.', ['Use co_yield with std::generator', 'Explain where a paused function keeps its variables']],
  craft: ['Build, test and review C++ the way teams do', 'Writing code is part of the job. The rest is building it anywhere, catching bugs automatically and making it easy for others to read.', ['Write a small CMake file', 'Choose the right tool for a bug', 'Modernise old code']],
  final: ['Build a thread pool that runs jobs in parallel', 'Servers and game engines keep a team of threads ready and feed them work. Building one uses nearly everything in this course.', ['Design a class before writing it', 'Combine templates, moves, locks and RAII']],
};

// Example rows are [call, result]. A string is a note under the automatic sample input and output.
const CH = {
  'zero.9': { b: c`Amp has to pick up the gem **and** end on the flag. The program below gets as far as the corner. Add the missing commands, one per line, each ending in ‹();›` },
  'hello.6': { b: c`Write a program that prints these two lines, exactly as shown, including capitals and punctuation.` },
  'variables.7': { t: 'Trail sign', b: c`Make a signpost out of two variables.

1. Create an ‹int› called ‹km› with the value 12.
2. Create a ‹std::string› called ‹place› with the value ‹Summit›.
3. Print the place, a colon and a space, the distance, and then ‹ km›. Use the variables rather than typing the values again.` },
  'math.5': { b: c`‹mins› holds a length of time in minutes. Print it as hours and leftover minutes, in the form ‹2h 15m›. Calculate both numbers from ‹mins›, so the program would still be right for any other value.`, n: c`135 minutes is 2 full hours (120 minutes) with 15 left over.` },
  'input.5': { b: c`Read two whole numbers: the width and the height of a rectangle. On the first line print its area, and on the second its perimeter.`, n: c`Area is 3 × 4 = 12. Perimeter is 3 + 4 + 3 + 4 = 14.` },
  'base-boss.2': { b: c`Read an amount in cents and pay it with as **few coins as possible**. The coins are 25, 10, 5 and 1. Print four numbers, separated by spaces: how many of each coin, from the largest to the smallest.`, n: c`67 = 25 + 25 + 10 + 5 + 1 + 1, so two 25s, one 10, one 5 and two 1s.` },
  'if.x6_0': { b: c`There are two maps, and **one** program must solve both. Take one step. After that the path either continues straight ahead (map 1) or turns left (map 2). Use ‹if (pathAhead())› to find out which, and go to the flag.` },
  'if.6': { b: c`Read a year and print ‹leap› if it is a leap year, or ‹common› if it isn't.

A year divisible by 4 is a leap year. The exception: a year divisible by 100 is **not**, unless it is also divisible by 400.`, e: [['2024', 'leap (divides by 4)'], ['1900', 'common (divides by 100 but not 400)'], ['2000', 'leap (divides by 400)']] },
  'while.x2_0': { b: c`The two trails have different lengths, and the gems are in different places, so you can't count steps in advance. Keep walking until ‹atFlag()› is true. After each step, ask ‹onGem()› and pick up the gem if there is one.` },
  'while.5': { t: 'Count the Collatz steps', b: c`Read a whole number n. If it is even, halve it. If it is odd, multiply it by 3 and add 1. Repeat until n becomes 1, and print **how many steps** that took.`, n: c`6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1 is 8 steps.` },
  'for.x4_0': { b: c`The staircase has four identical stairs. The code below climbs **one**: step, turn left, step, turn right. Put it in a ‹for› loop that runs four times, so you don't have to copy it.` },
  'for.x4_1': { b: c`Print 8 lines of 8 letters: ‹W› for a light square and ‹B› for a dark one. Neighbouring squares must always differ, and the top left is ‹W›. The site turns your letters into the picture. At the moment the code prints only ‹W›.` },
  'for.6': { t: 'Draw a mountain', b: c`Read a height h and draw a mountain of ‹#› characters that many rows tall. Row 1 has one ‹#›, row 2 has three, row 3 has five, and so on. Put spaces **in front** of each row so the mountain is centred: row r needs h - r spaces.`, n: c`For height 3: 2 spaces and 1 hash, then 1 space and 3 hashes, then no spaces and 5 hashes.` },
  'functions.x3_0': { b: c`Three side alleys each hide a gem, two squares in. ‹main› already walks along the corridor and calls ‹fetch()› at every alley. Write ‹fetch()›: turn into the alley, take the gem, come back out, and face along the corridor again.` },
  'functions.x3_1': { b: c`Write a function that decides the colour of **one** pixel. Ready-made loops call ‹pixel(x, y)› for all 24 × 24 positions, where x counts to the right and y counts **down**. Return:

‹'S'› for sea, when y is 16 or more
‹'Y'› for the sun, when the point is above the sea and at most 7 away from (12, 13)
‹'O'› for sky, everywhere else`, e: [['pixel(0, 20)', "'S'"], ['pixel(12, 13)', "'Y', the centre of the sun"], ['pixel(0, 0)', "'O'"]] },
  'functions.5': { b: c`Write a function that returns ‹true› if n is a prime number, and ‹false› if it isn't. A prime is **greater than 1** and can only be divided evenly by 1 and itself.`, e: [['isPrime(7)', 'true'], ['isPrime(9)', 'false, because 3 × 3 = 9'], ['isPrime(1)', 'false, by definition']] },
  'recursion.x4_0': { b: c`Write a function that says whether pixel (x, y) is filled in, for a square picture that is ‹size› pixels wide.

1. If the size is 1, it is filled.
2. Otherwise cut the picture into four quarters. The **bottom right** quarter is empty.
3. Each of the other three quarters is the same picture at half the size, so call ‹filled› again.`, e: [['filled(0, 0, 32)', 'true'], ['filled(31, 31, 32)', 'false, in the bottom right quarter']] },
  'recursion.4': { b: c`Write a function that returns the greatest whole number that divides both a and b. Use Euclid's rule, with the function calling itself:

If b is 0, the answer is a. Otherwise the answer is ‹gcd(b, a % b)›.`, e: [['gcd(48, 18)', '6'], ['gcd(17, 5)', '1'], ['gcd(0, 9)', '9']] },
  'forest-boss.x1_0': { b: c`Write one program that reaches the flag in **both** mazes. Follow the wall on your right-hand side: before every step, prefer turning right. If that is blocked try straight on, then left, then back. It works in any maze whose walls are all connected.` },
  'forest-boss.1': { b: c`Read n and go through the numbers from 1 to n, printing one line for each:

‹FizzBuzz› if it divides by both 3 and 5
‹Fizz› if it divides only by 3
‹Buzz› if it divides only by 5
otherwise the number itself` },
  'forest-boss.2': { b: c`Write a function that returns ‹true› if the number reads the same forwards and backwards. The number is never negative. Work with the digits, not with text: ‹n % 10› gives the last digit and ‹n / 10› removes it.`, e: [['isPalindrome(1221)', 'true'], ['isPalindrome(1231)', 'false'], ['isPalindrome(10)', 'false, because backwards it is 01']] },
  'vector.6': { b: c`Read whole numbers until the input ends. There is always at least one. On one line, print the largest number, a space, and the average of them all. The average keeps its decimals.`, n: c`The largest of 3, 9 and 6 is 9, and the average is 18 / 3 = 6. The code to read the numbers is already there.` },
  'strings.3': { b: c`Hide a message by moving every lowercase letter k places forward in the alphabet. After z, carry on from a. Capitals, spaces and punctuation stay as they are. Return the new text. k is between 0 and 25.`, e: [['shift("abc", 3)', '"def"'], ['shift("xyz", 3)', '"abc", wrapping past z'], ['shift("hello, xyz!", 3)', '"khoor, abc!"']] },
  'maps.5': { b: c`Read words one at a time. As soon as you meet a word that has **already appeared**, print it and stop. If the input ends without any repeat, print ‹none›.`, n: c`The words are up, down, up, down. The third is the first one we have seen before, so the answer is up.` },
  'structs.4': { b: c`You get a list of points and must return the one closest to (0, 0). There is at least one point. If two are equally close, return the one that comes **first** in the list.`, e: [['nearest({{3,4}, {-1,2}, {2,-1}})', '{-1, 2}: it ties with {2, -1} but comes first'], ['nearest({{9,9}})', '{9, 9}']] },
  'collections-boss.1': { b: c`Read words until the input ends, then print a report:

1. One line for each **different** word: the word, a space, and how often it appeared. Go in alphabetical order.
2. A last line, ‹top: › followed by the most frequent word. If several tie, choose the alphabetically first.` },
  'collections-boss.x2_0': { b: c`In the **Game of Life**, every cell of a grid is alive ‹#› or dead ‹.›. All cells change at the same moment, depending on how many of their 8 neighbours are alive:

A **live** cell stays alive with 2 or 3 live neighbours, and dies otherwise.
A **dead** cell comes alive with exactly 3.

Write ‹evolve›, which takes the current grid and returns the next one. Beyond the edge, everything counts as dead. The site calls it 30 times and plays the result.` },
  'pointers.5': { b: c`Write a function that swaps the values of two variables that belong to the caller. You receive their **addresses**, so follow the pointers with ‹*›. Don't use ‹std::swap›.`, e: [['x = 3, y = 8, then swapInts(&x, &y)', 'x is 8 and y is 3']] },
  'references.4': { b: c`Make this function force every number in the caller's vector into the range from ‹lo› to ‹hi›. Anything below ‹lo› becomes ‹lo›, anything above ‹hi› becomes ‹hi›, and the rest stay the same. The starter has the wrong parameter type, so the caller would never see the changes. Fix that too.`, e: [['v = {-5, 3, 99, 10}, then clampAll(v, 0, 10)', 'v is {0, 3, 10, 10}']] },
  'heap.6': { b: c`This program prints the right answer, 60, but never gives back the memory it takes with ‹new›. Change ‹sum› so that nothing leaks, while it still prints 60. There are two good ways to do it: release the memory, or don't use ‹new› at all.` },
  'arrays.4': { t: 'Reverse an array with two pointers', b: c`Reverse the numbers between two pointers, in place. ‹first› points at the first number. ‹last› points **one past** the final number, so don't read from it directly. The range may be empty.`, e: [['{1, 2, 3, 4, 5}', '{5, 4, 3, 2, 1}'], ['{1, 2, 3, 4}', '{4, 3, 2, 1}'], ['first == last', 'nothing happens']] },
  'ub.4': { t: 'Find the two hidden bugs', b: c`‹biggestGap› should return the largest difference between two numbers that are **next to each other**, or 0 if there are fewer than two. It contains two cases of undefined behaviour. Find and fix both.`, e: [['biggestGap({1, 4, 2, 9})', '7, between 2 and 9'], ['biggestGap({5})', '0'], ['biggestGap({})', '0']] },
  'memory-boss.3': { b: c`You get a pointer to the first node of a list. Turn every arrow round so that the list runs backwards, and return a pointer to the **new** first node. Reuse the existing nodes. An empty list (‹nullptr›) stays empty.`, e: [['1 → 2 → 3 → null', '3 → 2 → 1 → null'], ['nullptr', 'nullptr']] },
  'classes.4': { b: c`Write a class ‹Account› whose balance starts at 0 and can never go wrong.

‹deposit(n)› adds n, but ignores it if n is zero or negative.
‹withdraw(n)› takes n out and returns ‹true›. If n is zero, negative or more than the balance, it changes nothing and returns ‹false›.
‹balance()› returns the current balance, and is ‹const›.`, e: [['deposit(100), withdraw(30)', 'true, the balance is 70'], ['then withdraw(71)', 'false, still 70'], ['then deposit(-50)', 'ignored, still 70']] },
  'raii.4': { t: 'Count the living objects', b: c`Write a struct ‹Guard› that keeps a counter up to date. Its constructor takes a reference to an ‹int› and adds 1 to it. Its destructor subtracts 1. So the counter always shows how many guards exist at that moment.`, e: [['int n = 0; { Guard a{n}; … }', 'inside the braces n is 1'], ['after the closing brace', 'n is 0 again']] },
  'operators.3': { b: c`Teach C++ to work with fractions. ‹n› is the top number and ‹d› the bottom, which is always positive. Write three operators:

‹+› adds two fractions.
‹==› is true when they have the same value, even if written differently.
‹<<› prints in lowest terms, as ‹n/d›. ‹std::gcd› from ‹<numeric>› helps.`, e: [['Fraction{1,2} + Fraction{1,6}', 'prints as 2/3'], ['Fraction{1,2} == Fraction{2,4}', 'true'], ['std::cout << Fraction{6,8}', '3/4']] },
  'virtual.5': { b: c`Build a small family of shapes.

1. ‹Shape› is abstract: it has a pure virtual ‹double area() const›.
2. ‹Rect(w, h)› derives from Shape.
3. ‹Square(s)› derives from Rect.
4. ‹total(shapes)› takes a ‹const std::vector<std::unique_ptr<Shape>>&› and returns the sum of all the areas.`, e: [['total of Rect(2, 3.5) and Square(4)', '7 + 16 = 23']] },
  'smart.4': { t: 'A search tree that frees itself', b: c`In a binary search tree, smaller values go to the left of a node, and equal or larger ones to the right. Each node owns its children, so the whole tree frees itself. Write two functions:

‹void insert(std::unique_ptr<Node>& root, int v)› adds a value in the right place.
‹int depth(const std::unique_ptr<Node>& root)› returns the number of levels. An empty tree has 0.`, e: [['insert 5, 2, 8', 'depth 2: 5 on top, with 2 and 8 below'], ['then insert 1, 3, 0', 'depth 4: 5 → 2 → 1 → 0']] },
  'move.5': { b: c`Write a class ‹IntPtr› that owns one ‹int› on the heap, like a small ‹std::unique_ptr<int>›. It needs:

an ‹explicit› constructor taking an ‹int*›, and a destructor that deletes it
**no copying** (delete the copy constructor and copy assignment)
a move constructor and move assignment, which leave the source holding ‹nullptr› or your old pointer
‹*p› to reach the int, and ‹get()› to return the raw pointer`, e: [['IntPtr b{std::move(a)}', '*b works, a.get() is nullptr'], ['IntPtr c = b', 'must not compile']] },
  'objects-boss.1': { b: c`Write a class ‹Matrix› holding a grid of ints.

‹Matrix(rows, cols)› creates a grid filled with zeros.
‹m(r, c)› reads or writes a cell. It must also work, for reading only, on a ‹const› matrix.
‹rows()› and ‹cols()› return the size.
‹a * b› multiplies: cell (r, c) of the result is row r of a times column c of b, added up. The sizes always fit.`, e: [['{1 2 3 / 4 5 6} × {1 4 / 2 5 / 3 6}', '{14 32 / 32 77}'], ['top left: 1·1 + 2·2 + 3·3', '14']] },
  'templates.5': { b: c`Write a stack that works for any type T. The last thing you put on is the first to come off.

‹push(x)› puts a value on top.
‹pop()› removes the top value and returns it. It is never called on an empty stack.
‹empty()› and ‹size()› report its state, and both are ‹const›.`, e: [['push 1, 2, 3, then pop()', '3'], ['pop() again', '2'], ['size()', '1']] },
  'lambdas.4': { t: 'Join two functions into one', b: c`Write a function that takes two functions, f and g, and returns a **new function**. Calling the new one with x first applies g, then gives the result to f.`, e: [['inc adds 1, dbl doubles', ''], ['compose(inc, dbl)(5)', '11: double to 10, then add 1'], ['compose(dbl, inc)(5)', '12: add 1 to get 6, then double']] },
  'algorithms.4': { b: c`Given a list of runners with their times in seconds, return the **names** of the three fastest, quickest first. With fewer than three runners, return them all. Runners with equal times go in alphabetical order.`, e: [['Zed 50, Ana 70, Bo 50, Cy 61', '{"Bo", "Zed", "Cy"}'], ['Solo 1', '{"Solo"}']] },
  'bigo.4': { t: 'Find a pair with a given sum', b: c`Return ‹true› if two numbers at **different positions** add up to ‹target›. One of the tests has 200,000 numbers, so comparing every pair (O(n²)) is too slow. Aim for a single pass.`, e: [['hasPair({3, 9, 4}, 13)', 'true: 9 + 4'], ['hasPair({5, 1}, 10)', 'false: one 5 cannot be used twice'], ['hasPair({5, 5}, 10)', 'true: two different positions']] },
  'ranges.4': { t: 'Collect the initials', b: c`Take the first letter of every name and join them into one string. Some names are empty, so skip those. Solve it with a pipeline of ‹std::views›.`, e: [['initials({"Rosa", "", "Ivan", "Bo"})', '"RIB"'], ['initials({"", ""})', '""']] },
  'generic-boss.1': { b: c`Build a cache that remembers at most ‹capacity› items and forgets the one that has gone **unused the longest**.

‹get(key)› returns the value, or -1 if the key isn't there.
‹put(key, value)› adds or updates an item. If the cache is full and the key is new, first remove the least recently used item.

Both count as using the item, and both should take constant time.`, e: [['LRU c(2); put(1,10); put(2,20)', 'holds 1 and 2'], ['get(1)', '10, and 1 is now the most recent'], ['put(3,30)', 'full, so 2 is removed'], ['get(2)', '-1']] },
  'dfs.1': { b: c`Write ‹explore()› so that Amp picks up **every gem** and finishes on the square where it started. The caves branch but never loop back on themselves. One program must solve both maps, so don't count steps: at each square, look left, ahead and right, and explore every open direction.` },
  'errors.4': { t: 'Turn text into a number, safely', b: c`Convert text into a whole number, but only if it really is one. Return the number when **every** character is a digit. Return ‹std::nullopt› if the text is empty or contains anything else, including a minus sign. The numbers stay below a million.`, e: [['parse("42")', '42'], ['parse("4x")', 'nullopt'], ['parse("")', 'nullopt'], ['parse("-1")', 'nullopt']] },
  'variant.3': { t: 'Score a game', b: c`A game is a list of events. Start from 0, go through them in order, and return the final score:

‹Hit› adds its ‹points›.
‹Miss› subtracts 1.
‹Reset› puts the score back to 0.`, e: [['{Hit{5}, Miss{}, Hit{3}}', '5 - 1 + 3 = 7'], ['{Hit{50}, Reset{}, Miss{}}', '-1'], ['{}', '0']] },
  'concepts.3': { b: c`Write ‹describe(x)›, which returns a different text depending on what x can do.

1. Write a concept ‹HasName› that is true for types with a member ‹.name› that converts to ‹std::string›.
2. For those types return ‹"named "› followed by the name.
3. For numbers such as int and double return ‹"number"›.
4. For everything else return ‹"unknown"›.`, e: [['describe(Yak{"Yeti"})', '"named Yeti"'], ['describe(3.5)', '"number"'], ['describe(Rock{})', '"unknown"']] },
  'constexpr.3': { t: 'Count primes while compiling', b: c`Write ‹countPrimes(n)›, which returns how many primes are **smaller than** n. Mark it ‹constexpr› so that the compiler itself can run it. The tests are ‹static_assert› checks: a wrong answer means the program won't compile.`, e: [['countPrimes(10)', '4: the primes 2, 3, 5 and 7'], ['countPrimes(2)', '0']] },
  'variadics.3': { b: c`Write ‹make<T>(…)›, your own version of ‹std::make_unique›. It takes any number of arguments, creates a T on the heap with them, and returns a ‹std::unique_ptr<T>›. Pass the arguments on with ‹std::forward›, so temporaries are moved rather than copied.`, e: [['*make<int>(5)', '5'], ['make<Kit>(name, 1)', 'copies name, which is still needed'], ['make<Kit>(std::string("pick"), 2)', 'moves the temporary']] },
  'modern-boss.2': { b: c`Write ‹eval(text)›, which works out a calculation given as text. It must handle whole numbers, ‹+ - * /›, brackets, spaces anywhere between them, and a minus in front of a number or bracket. ‹*› and ‹/› come before ‹+› and ‹-›. Division drops the decimals.

If the text isn't a valid calculation, return ‹std::unexpected("syntax")›. If it divides by zero, return ‹std::unexpected("div0")›.`, e: [['eval("2 + 3 * 4")', '14'], ['eval("(2+3)*4")', '20'], ['eval("7/(1-1)")', 'error "div0"'], ['eval("2 +")', 'error "syntax"']] },
  'threads.5': { b: c`Add up a big vector using several threads.

1. Divide the vector into ‹parts› pieces of nearly equal size.
2. Start one ‹std::jthread› for each piece. It adds up its piece and stores the result in its own ‹slot›.
3. When all the threads have finished, return the sum of the slots.

There may be more parts than numbers, so some pieces can be empty.`, e: [['the numbers 0 to 100000, parts = 4', '5000050000'], ['parallelSum({1, 2}, 3)', '3']] },
  'sync.4': { t: 'A channel between threads', b: c`Build a pipe through which one thread sends numbers to another.

‹send(x)› puts a number in.
‹receive()› takes the oldest number out. If there is none, it **waits** until one arrives.
‹close()› says that nothing more will come. Numbers already in the channel can still be received. After that, ‹receive()› returns ‹std::nullopt›.`, e: [['send(1), send(2), close()', ''], ['receive(), receive()', '1, then 2'], ['receive()', 'nullopt']] },
  'cache.5': { t: 'Particles laid out for speed', b: c`‹Particles› keeps all positions in one vector and all speeds in another, which is quick for the processor to read. Add three functions:

‹add(x, vx)› adds a particle at position x with speed vx.
‹step(dt)› moves every particle: its position grows by speed × dt.
‹maxX()› returns the largest position. It is ‹const›, and there is always at least one particle.`, e: [['add(0, 2), add(5, -1), step(0.5)', 'positions 1 and 4.5'], ['maxX()', '4.5']] },
  'coroutines.4': { b: c`Write a generator that hands out the values of a binary search tree **from smallest to largest**, one at a time. For each node: first everything on its left, then its own value, then everything on its right. An empty tree yields nothing.`, e: [['5 with left child 2 and right child 9', '2, 5, 9'], ['walk(nullptr)', 'no values at all']] },
  'craft.4': { b: c`‹totalLength› adds up the lengths of all the words. It works, but a reviewer would reject it. Rewrite the inside and the parameter so that:

it never uses ‹new› (at present it leaks)
the vector is not copied when it is passed in
no word is copied inside the loop`, e: [['totalLength({"yak", "", "summit"})', '9'], ['totalLength({})', '0']] },
  'final.2': { b: c`Write a class ‹Pool› that keeps a fixed team of threads and gives them jobs.

‹Pool(n)› starts n worker threads that wait for work.
‹submit(f)› queues the function f and returns a ‹std::future› for its result, straight away.
The destructor lets every queued job finish, then stops the workers.

Different jobs must be able to run **at the same time**, and one test checks that.`, e: [['auto r = pool.submit([] { return 6 * 7; });', 'returns at once'], ['r.get()', '42, when the job is done']] },
};

// Why the sample answer to each contest problem is what it is.
const SAMPLE_WHY = {
  'Biggest product': '7 × 4 = 28 beats every other pair.',
  'Range sums': '3+1+4+1+5 = 14, then 1+4+1 = 6, and position 3 alone is 4.',
  'Busy trail': 'Campsites 2 and 3 have 10 + 4 = 14 people. Campsite 5 has only 4 + 1.',
  'Water budget': 'Several runs of 3 stages fit, such as 1 + 2 + 5 = 8. No run of 4 does.',
  'No repeats': '"abc" is the longest stretch without a repeat.',
  'Cutting rope': 'With length 200 you get 4 + 3 + 2 + 2 = 11 pieces. With 201 only 10.',
  'Balanced brackets': 'Each bracket is closed by its own kind, innermost first.',
  'Warmer days': 'After 73, the next day is warmer, so 1. After 75, the wait is 4 days, until 76.',
  'Biggest billboard': 'The cliffs of height 5 and 6 hold a rectangle 2 wide and 5 tall.',
  'Festival': 'Watch 3 to 5, then 5 to 8. The show from 4 to 9 overlaps both.',
  'Two to a boat': 'The 9 travels alone, 7 shares with 2, and 3 takes the last boat: three boats.',
  'Best climb': 'Start at height 1 and finish at 6.',
  'Rain on the ridge': 'The dips hold 1 + 1 + 2 + 1 + 1 = 6 units.',
  'How unsorted?': 'The pairs are (2, 1), (4, 1) and (4, 3).',
  'Escape the maze': 'The only way is down, along the bottom row and up again.',
  'Count the islands': 'Four separate pieces of land. The largest, in the top left, has 3 squares.',
  'Course planner': '3 and 4 are available first. Take 3, which frees 1. Then take 1, then 4, then 2.',
  'Rope teams': 'Teams grow to {1,2} and {3,4}, then merge into one of 4. Climber 5 stays alone.',
  'Shortest route': '1 → 3 → 2 → 4 costs 1 + 2 + 5 = 8.',
  'Fewest coins': '3 + 3 uses two coins.',
  'Stepping stones': '10 → 30 → 20 costs 20 + 10 = 30.',
  'Packing for the climb': 'The items weighing 3 and 5 fill the bag exactly: 30 + 60 = 90.',
  'Rising trail': 'For example 2, 3, 7, 18.',
  'Edit distance': 'Replace k with s, replace e with i, and add g.',
  'The odd one out': '1 and 2 both appear twice. 4 appears once.',
  'Prime factory': 'The primes are 2, 3, 5 and 7.',
  'Enormous powers': '2¹⁰ = 1024, and the remainder after dividing by 1000 is 24.',
  'Live leaderboard': '5 + 7 = 12. Then position 3 drops to 5, so positions 2 to 5 add up to 5.',
  'Quiet camps': 'On a 4 × 4 field there are exactly two arrangements, mirror images of each other.',
  'Grand tour': '1 → 2 → 4 → 3 → 1 costs 10 + 25 + 30 + 15 = 80.',
  'Digit dance': '9+8+7 = 24, then 2+4 = 6: two replacements.',
  'Squeeze': 'Three a, four b and one c: 6 characters instead of 8.',
  'Best stretch': '4 - 1 + 2 + 1 = 6.',
  'Tidy calendar': '1–3 joins 2–6, and 8–10 touches 10–12. That leaves 1–6 and 8–12, with lengths 5 + 4 = 9.',
  'Snail trail': 'Along the top, down the right side, back along the bottom, up the left side, and into the middle.',
  'Close pairs': 'The differences are 0, 2 and 2. The smallest is 0.',
};

COURSE.forEach(w => { w.blurb = CAMP_TEXT[w.id] || w.blurb; w.lessons.forEach(l => { const t = LESSON_TEXT[l.id]; if (t) [l.sub, l.why, l.learn] = t; }); });
[...COURSE.flatMap(w => w.lessons.flatMap(l => l.steps)), ...ARENA].filter(s => s.t === 'make').forEach(s => {
  const x = CH[s.key]; if (x) { s.brief = x.b; if (x.t) s.title = x.t; s.ex = x.e; s.note = x.n; }
  if (s.cp) s.note = SAMPLE_WHY[s.title];
});
