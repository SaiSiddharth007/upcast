world('summit', 'The summit', '#1c2a4a', 'Threads, hardware and craft: what separates people who know C++ from people who ship it.', [

lesson('threads', 'Two hands at once', 'Threads and data races', [
say(c`A **thread** is a second line of execution through your program, sharing the same memory. That sharing is the power and the danger.

‹counter++› looks like one step but is really three: load, add, store. You're the scheduler here. Try to make two increments add up to 1.`),
viz('threads'),
run(c`#include <iostream>
#include <mutex>
#include <thread>

int counter = 0;
std::mutex m;

void work() {
    for (int i = 0; i < 100000; i++) {
        std::lock_guard lock{m};     // RAII: unlocks by itself
        counter++;
    }
}

int main() {
    {
        std::jthread a{work}, b{work};   // jthread joins by itself
    }
    std::cout << counter << "\n";
}`, { note: 'Remove the lock_guard line and run it a few times. The answer may change, or may look fine, which is worse.' }),
quiz('Two threads read the same variable and nobody writes to it. Is that a data race?', ['No, reading together is safe', 'Yes, always', 'Only for doubles', 'Only without a mutex'], c`A **data race** needs at least two threads, at least one write, and no synchronisation. It's undefined behaviour.`),
bug('Two threads run these and the program sometimes freezes forever. Which line has the locks the wrong way round?', c`void deposit() {
    std::lock_guard a{mAccount};
    std::lock_guard b{mLog};
}
void audit() {
    std::lock_guard a{mLog};
    std::lock_guard b{mAccount};
}`, 6, c`Each holds one lock and waits for the other: **deadlock**. Always lock in the same order, or take both at once with ‹std::scoped_lock lock{mAccount, mLog};›.`),
make('Parallel sum', c`Write ‹long long parallelSum(const std::vector<int>& v, int parts)› that splits v into ‹parts› chunks, sums each on its own ‹std::jthread›, and combines the results. No shared counter: give each thread its own slot.`, {
start: c`#include <thread>
#include <vector>

long long parallelSum(const std::vector<int>& v, int parts) {
    std::vector<long long> slot(parts);

}`,
sol: c`#include <thread>
#include <vector>

long long parallelSum(const std::vector<int>& v, int parts) {
    std::vector<long long> slot(parts);
    {
        std::vector<std::jthread> ts;
        for (int p = 0; p < parts; p++)
            ts.emplace_back([&, p] {
                std::size_t from = v.size() * p / parts, to = v.size() * (p + 1) / parts;
                long long s = 0;
                for (std::size_t i = from; i < to; i++) s += v[i];
                slot[p] = s;
            });
    }
    long long total = 0;
    for (long long s : slot) total += s;
    return total;
}`, h: c`#include <iostream>
int main() { std::vector<int> v(100001); for (int i = 0; i <= 100000; i++) v[i] = i; std::cout << parallelSum(v, 4) << ' ' << parallelSum(v, 1) << ' ' << parallelSum({1, 2}, 3); }`, tests: [['', '5000050000 5000050000 3']], need: [['thread', 'Use std::jthread or std::thread.']], hints: [c`Chunk p covers ‹[size*p/parts, size*(p+1)/parts)›.`, c`Capture p **by value** and the rest by reference: ‹[&, p]›.`, c`Put the threads in an inner scope so they've all joined before you add up the slots.`] }),
]),

lesson('sync', 'Working together', 'condition_variable, atomic and async', [
say(c`Threads often need to **wait** for each other. A ‹condition_variable› lets one sleep until another says "look again". An ‹atomic› makes a single variable safe without a lock. ‹std::async› runs a function elsewhere and hands you a ‹future› for the answer.`),
run(c`#include <atomic>
#include <condition_variable>
#include <future>
#include <iostream>
#include <mutex>
#include <queue>
#include <thread>

std::queue<int> parcels;
std::mutex m;
std::condition_variable cv;

int main() {
    std::jthread consumer{[] {
        for (int got = 0; got < 3; got++) {
            std::unique_lock lock{m};
            cv.wait(lock, [] { return !parcels.empty(); });
            std::cout << "got " << parcels.front() << "\n";
            parcels.pop();
        }
    }};
    for (int i = 1; i <= 3; i++) {
        { std::lock_guard lock{m}; parcels.push(i * 10); }
        cv.notify_one();
    }
    consumer.join();

    std::atomic<int> hits = 0;
    { std::jthread a{[&] { hits++; }}, b{[&] { hits++; }}; }
    auto answer = std::async(std::launch::async, [] { return 6 * 7; });
    std::cout << hits << " " << answer.get() << "\n";
}`),
quiz(c`Why give ‹cv.wait› a condition to check?`, ['Threads can wake for no reason, or after someone else took the item', 'It makes waking faster', 'Because it is required by the compiler', 'To release the memory'], c`These are **spurious wakeups**. Always wait on a condition, never on the notification alone.`),
sorter('Pick the lightest tool that works.', ['atomic', 'mutex', 'nothing needed'], [['A shared hit counter', 0], ['Moving money between two accounts', 1], ['Each thread has its own vector', 2], ['A "please stop" flag', 0], ['Pushing to a shared std::vector', 1], ['Reading a constant table', 2]], c`Atomics protect a single variable. As soon as two things must change together, you need a mutex.`),
make('Channel', c`Write ‹class Channel› carrying ints between threads: ‹void send(int)›, ‹void close()› and ‹std::optional<int> receive()›, which waits for a value and returns ‹nullopt› once the channel is closed **and** empty.`, {
start: c`#include <condition_variable>
#include <mutex>
#include <optional>
#include <queue>

class Channel {

};`,
sol: c`#include <condition_variable>
#include <mutex>
#include <optional>
#include <queue>

class Channel {
    std::queue<int> q_;
    std::mutex m_;
    std::condition_variable cv_;
    bool closed_ = false;
public:
    void send(int x) {
        { std::lock_guard l{m_}; q_.push(x); }
        cv_.notify_one();
    }
    void close() {
        { std::lock_guard l{m_}; closed_ = true; }
        cv_.notify_all();
    }
    std::optional<int> receive() {
        std::unique_lock l{m_};
        cv_.wait(l, [&] { return closed_ || !q_.empty(); });
        if (q_.empty()) return std::nullopt;
        int x = q_.front();
        q_.pop();
        return x;
    }
};`, h: c`#include <iostream>
#include <thread>
int main() { Channel ch; long sum = 0; int n = 0; { std::jthread r{[&] { while (auto x = ch.receive()) { sum += *x; n++; } }}; for (int i = 1; i <= 1000; i++) ch.send(i); ch.close(); } std::cout << sum << ' ' << n << ' ' << ch.receive().has_value(); }`, tests: [['', '500500 1000 0']], hints: [c`Wait until ‹closed_ || !q_.empty()›.`, c`After waking: if the queue is empty, it must be closed, so return nullopt.`, c`‹close› should ‹notify_all›, since several receivers may be asleep.`] }),
]),

lesson('cache', 'Think like the hardware', 'Caches and data layout', [
say(c`Fetching from main memory can take a hundred times longer than from the processor's **cache**. Memory arrives in lines of (usually) 64 bytes, so if the next value you need is right next door, it's already here.

Below, both routes read the same 64 numbers in a small pretend cache. Run them both.`),
viz('cache'),
run(c`#include <chrono>
#include <iostream>
#include <vector>

int main() {
    const int n = 2000;
    std::vector<int> g(n * n, 1);
    auto time = [&](auto body) {
        auto t0 = std::chrono::steady_clock::now();
        long sum = 0;
        for (int a = 0; a < n; a++)
            for (int b = 0; b < n; b++) sum += body(a, b);
        std::chrono::duration<double, std::milli> ms = std::chrono::steady_clock::now() - t0;
        std::cout << ms.count() << " ms (sum " << sum << ")\n";
    };
    std::cout << "along rows:   "; time([&](int a, int b) { return g[a * n + b]; });
    std::cout << "down columns: "; time([&](int a, int b) { return g[b * n + a]; });
}`, { note: 'Same work, same answer. Timings vary on a shared server, so run it a few times.' }),
quiz('Inserting in the middle of 1000 ints: vector or list. Which is usually faster in practice?', ['vector, because shifting neighbouring memory is very fast', 'list, because it is O(1)', 'They are identical', 'list, because it uses less memory'], c`The list has to chase 500 scattered pointers just to find the middle, missing the cache on the way. **Measure**, and start with vector.`),
order('Shrink a struct by ordering its members. Largest first!', ['struct Packed {', '    double d;', '    int i;', '    char c;', '};'], c`Each member must sit at a multiple of its own size, so the compiler inserts **padding**. ‹{char, double, int}› takes 24 bytes, while this order takes 16.`),
make('Struct of arrays', c`‹Particles› stores each field in its own vector, so the hot loop reads only what it needs. Write ‹add(x, vx)›, ‹step(dt)› (each x grows by vx × dt) and ‹double maxX() const› (at least one particle exists).`, {
start: c`#include <algorithm>
#include <vector>

struct Particles {
    std::vector<double> x, vx;

};`,
sol: c`#include <algorithm>
#include <vector>

struct Particles {
    std::vector<double> x, vx;
    void add(double x0, double v0) { x.push_back(x0); vx.push_back(v0); }
    void step(double dt) {
        for (std::size_t i = 0; i < x.size(); i++) x[i] += vx[i] * dt;
    }
    double maxX() const { return *std::ranges::max_element(x); }
};`, h: c`#include <iostream>
int main() { Particles p; p.add(0, 2); p.add(5, -1); p.step(0.5); std::cout << p.maxX() << ' '; p.step(4); std::cout << p.maxX(); }`, tests: [['', '4.5 9']], hints: [c`‹std::ranges::max_element› returns an iterator, so put a ‹*› in front.`] }),
]),

lesson('coroutines', 'Pause and resume', 'Coroutines and generators', [
say(c`A **coroutine** is a function that can stop halfway, hand you something, and carry on later with all its locals intact. Any function using ‹co_yield›, ‹co_await› or ‹co_return› is one.`),
trace('Ping-pong with a generator', c`std::generator<int> count() {
    int i = 1;
    while (true)
        co_yield i++;
}
int main() {
    for (int x : count()) {
        if (x > 2) break;
        std::cout << x;
    }
}`, [
{ l: 7, s: { main: {} }, h: { coroutine: { i: '?', state: 'not started' } }, n: "Calling count() runs none of its body. It only sets up a frame on the heap." },
{ l: 2, h: { coroutine: { i: 1, state: 'running' } }, n: 'The loop asks for a value, so it starts.' }, { l: 4, s: { main: { x: 1 } }, h: { coroutine: { i: 2, state: 'paused' } }, n: 'Yield 1 and freeze right here.' },
{ l: 9, o: '1', n: 'main uses it.' }, { l: 4, h: { coroutine: { i: 2, state: 'running' } }, n: 'Resumed just after the yield. i is still 2!' }, { l: 4, s: { main: { x: 2 } }, h: { coroutine: { i: 3, state: 'paused' } }, n: 'Yield 2, freeze.' },
{ l: 9, o: '2', n: 'Used.' }, { l: 4, s: { main: { x: 3 } }, h: { coroutine: { i: 4, state: 'paused' } }, n: 'Yield 3.' }, { l: 8, s: { main: {} }, h: {}, n: 'We break. The generator is destroyed, and its frame with it.' }]),
run(c`#include <generator>
#include <iostream>
#include <ranges>

std::generator<long> fibonacci() {
    long a = 0, b = 1;
    while (true) {
        co_yield a;
        b += a;
        a = b - a;
    }
}

int main() {
    for (long f : fibonacci() | std::views::take(12))
        std::cout << f << " ";
}`, { note: c`‹std::generator› arrived in C++23.`, gcc: 1 }),
quiz('A coroutine takes a const std::string& parameter and is resumed long after the call. What is the danger?', ['The string may be gone, leaving a dangling reference', 'It is slower', 'It will not compile', 'The string is copied twice'], c`The frame stores the reference, not the string. Take coroutine parameters **by value** unless you're sure they'll outlive it.`),
make('Walk a tree', c`Write ‹std::generator<int> walk(const Node* n)› that yields the values of a binary search tree in sorted order: left side, itself, right side.`, { gcc: 1,
start: c`#include <generator>

struct Node {
    int v;
    const Node* left = nullptr;
    const Node* right = nullptr;
};

std::generator<int> walk(const Node* n) {

}`,
sol: c`#include <generator>

struct Node {
    int v;
    const Node* left = nullptr;
    const Node* right = nullptr;
};

std::generator<int> walk(const Node* n) {
    if (!n) co_return;
    for (int x : walk(n->left)) co_yield x;
    co_yield n->v;
    for (int x : walk(n->right)) co_yield x;
}`, h: c`#include <iostream>
int main() { Node a{1}, c{3}, b{2, &a, &c}, e{9}, d{5, &b, &e}; for (int x : walk(&d)) std::cout << x; for (int x : walk(nullptr)) std::cout << x; }`, tests: [['', '12359']], need: [['co_yield', 'Use co_yield.']], hints: [c`A null node: ‹co_return;›`, c`‹for (int x : walk(n->left)) co_yield x;› passes the child's values along.`] }),
]),

lesson('craft', 'Shipping it', 'Tools and habits of professionals', [
say(c`Knowing the language is half the job. Here is the other half.

**Build with CMake.** Describe your targets once and build anywhere.
**Turn on warnings.** ‹-Wall -Wextra -Werror› catches bugs for free.
**Test with sanitizers.** ‹-fsanitize=address,undefined› on every test run, and ‹-fsanitize=thread› for threaded code.
**Format and lint** automatically with clang-format and clang-tidy.
**Profile before optimising.** Your guess about the slow part is usually wrong.`),
order('Put this CMakeLists.txt in order.', ['cmake_minimum_required(VERSION 3.25)', 'project(climb LANGUAGES CXX)', 'add_executable(climb main.cpp)', 'target_compile_features(climb PRIVATE cxx_std_23)'], c`Then ‹cmake -B build› and ‹cmake --build build› give you a program.`),
sorter('Which tool do you reach for?', ['AddressSanitizer', 'ThreadSanitizer', 'debugger', 'profiler'], [['Random crash after a delete', 0], ['Counter is sometimes wrong', 1], ['Why is x -1 at this line?', 2], ['It is right, but slow', 3], ['Buffer read past the end', 0], ['Which function uses 80% of the time?', 3]], c`Each takes minutes to learn and saves days.`),
sorter('Review this code. Keep or question?', ['good modern C++', 'question it'], [['new without a smart pointer', 1], ['const auto& in a range-for', 0], ['using namespace std; in a header', 1], ['std::unique_ptr member', 0], ['[[nodiscard]] on an error result', 0], ['A C-style cast (int)x', 1], ['#define MAX 100', 1], ['constexpr int max = 100;', 0]], c`Macros ignore scope and types. ‹using namespace› in a header leaks into every file that includes it.`),
make('Code review', c`Modernise this function without changing what it returns: no raw ‹new›, no copies of the input, no unused work. The checker looks for ‹new› and for passing by value.`, { san: 1,
start: c`#include <string>
#include <vector>

int totalLength(std::vector<std::string> words) {
    int* total = new int(0);
    for (std::size_t i = 0; i < words.size(); i++) {
        std::string w = words[i];
        *total = *total + (int)w.size();
    }
    return *total;
}`,
sol: c`#include <string>
#include <vector>

int totalLength(const std::vector<std::string>& words) {
    std::size_t total = 0;
    for (const auto& w : words) total += w.size();
    return static_cast<int>(total);
}`, h: c`#include <iostream>
int main() { std::cout << totalLength({"yak", "", "summit"}) << totalLength({}); }`, tests: [['', '90']], need: [['^(?![\\s\\S]*\\bnew\\b)', 'There is still a raw new.'], ['const\\s+std::vector<std::string>\\s*&|std::span<const std::string>', 'Take the vector by const reference.']], hints: [c`A plain local total is enough.`, c`‹const std::vector<std::string>& words› and ‹const auto& w›.`] }),
]),

lesson('final', 'The summit push: thread pool', 'Everything you know, in one class', [
say(c`One last pitch. A **thread pool** starts a few workers once and feeds them jobs. Servers, games and browsers are all built around one.

It uses nearly everything: templates, lambdas, forwarding, move semantics, RAII, mutexes and condition variables. Plan before you type:

Workers loop: wait for a job or for "stop", take one, unlock, run it.
‹submit› wraps the function in a ‹std::packaged_task›, queues it and returns the future.
The destructor says stop, wakes everyone, finishes queued work and joins.`),
quiz('Why must a worker unlock the mutex before running its job?', ['Otherwise only one job could run at a time', 'Because jobs cannot see mutexes', 'To avoid a compile error', 'It makes the queue shorter'], c`The lock protects the **queue**, not the work. Hold locks for as short a time as possible.`),
make('Thread pool', c`Write ‹class Pool› with ‹explicit Pool(int workers)›, a destructor that finishes all queued jobs, and ‹auto submit(F f)› returning a ‹std::future› for ‹f()›. Jobs must really run in parallel.`, {
start: c`#include <condition_variable>
#include <functional>
#include <future>
#include <memory>
#include <mutex>
#include <queue>
#include <thread>
#include <vector>

class Pool {
    std::queue<std::function<void()>> jobs_;
    std::mutex m_;
    std::condition_variable cv_;
    bool stop_ = false;
    std::vector<std::jthread> workers_;   // declared last: destroyed first
public:

};`,
sol: c`#include <condition_variable>
#include <functional>
#include <future>
#include <memory>
#include <mutex>
#include <queue>
#include <thread>
#include <vector>

class Pool {
    std::queue<std::function<void()>> jobs_;
    std::mutex m_;
    std::condition_variable cv_;
    bool stop_ = false;
    std::vector<std::jthread> workers_;   // declared last: destroyed first

    void loop() {
        while (true) {
            std::function<void()> job;
            {
                std::unique_lock l{m_};
                cv_.wait(l, [&] { return stop_ || !jobs_.empty(); });
                if (jobs_.empty()) return;
                job = std::move(jobs_.front());
                jobs_.pop();
            }
            job();
        }
    }
public:
    explicit Pool(int n) {
        for (int i = 0; i < n; i++) workers_.emplace_back([this] { loop(); });
    }
    ~Pool() {
        { std::lock_guard l{m_}; stop_ = true; }
        cv_.notify_all();
    }
    template <typename F>
    auto submit(F f) {
        using R = std::invoke_result_t<F>;
        auto task = std::make_shared<std::packaged_task<R()>>(std::move(f));
        auto result = task->get_future();
        { std::lock_guard l{m_}; jobs_.push([task] { (*task)(); }); }
        cv_.notify_one();
        return result;
    }
};`, h: c`#include <atomic>
#include <chrono>
#include <iostream>
int main() { using namespace std::chrono_literals; { Pool p{3}; std::vector<std::future<int>> fs; for (int i = 1; i <= 5; i++) fs.push_back(p.submit([i] { return i * i; })); int s = 0; for (auto& f : fs) s += f.get(); std::cout << s << ' '; std::promise<void> go; auto wait = go.get_future(); auto a = p.submit([&] { return wait.wait_for(5s) == std::future_status::ready; }); p.submit([&] { go.set_value(); }); std::cout << a.get() << ' '; } std::atomic<int> n = 0; { Pool p{2}; for (int i = 0; i < 100; i++) p.submit([&] { n++; }); } std::cout << n; }`, tests: [['', '55 1 100']], hints: [c`‹std::function› needs something copyable, but ‹packaged_task› only moves. Hold it in a ‹std::shared_ptr› and queue a lambda that calls it.`, c`Worker: wait for ‹stop_ || !jobs_.empty()›. If the queue is empty after waking, return. That way queued jobs finish first.`, c`Destructor: set ‹stop_› under the lock, then ‹notify_all()›. The jthreads join by themselves.`, c`‹using R = std::invoke_result_t<F>;› gives you what f returns.`] }),
say(c`From here, the way up is to build. Write a ray tracer, a tiny database, a game or a language. Read other people's code. Keep the C++ Core Guidelines and cppreference.com open in a tab, and watch a CppCon talk now and then.

The view gets better the more you climb.`),
]),
]);
