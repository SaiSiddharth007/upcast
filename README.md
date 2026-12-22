# Upcast

**Live: https://upcast-cpp.vercel.app** (mirror: https://saisiddharth007.github.io/upcast/)

Made by M.V. Sai Siddharth, BTech 3rd year, IIT Tirupati. Follow [Upcast CPP on LinkedIn](https://www.linkedin.com/company/upcast-cpp/).

An interactive C++ course: 11 camps, 76 lessons and a timed contest arena, from first program to galaxy simulation.

Plain HTML, CSS and JavaScript with no build step. Open `index.html`, or serve the folder:

    python3 -m http.server 4173

Every push to `main` updates both live sites automatically.

- `js/content/w1.js` to `w8.js`: the lessons. `c1.js`, `c2.js`: competitive programming. `dsl.js` explains the vocabulary.
- `js/content/extra.js`: lesson zero, steps woven into older lessons (this keeps saved progress valid), arena-only problems.
- `js/content/science.js`: the observatory, C++ for Computational Engineering. `js/sim.js`: its live simulations, and films made from a program's output.
- `js/viz.js`, `js/stage.js`: the interactive machines, Amp's trail maps, painted output.
- `js/runner.js`: sends code to GCC 14.2 on Compiler Explorer (godbolt.org) and explains errors.
- `js/ui.js`, `js/app.js`: editor, sound, exercises, pages, progress.
- `js/content/clarity.js`: lesson intros, challenge briefs and worked examples.
- `js/visits.js`: anonymous page counts (Vercel Web Analytics), on the main live site only.
- `tools/pages.mjs`: writes the searchable reading pages in `learn/`, `lessons.html` and `sitemap.xml`. Run it after editing lessons.
- `tools/e2e.js`: a browser walkthrough of every lesson.
- `tools/check.mjs`: compiles every example and solution. Run it after editing lessons.

      node tools/check.mjs            # local clang++
      node tools/check.mjs --remote   # the compiler learners use; paced for its rate limit
