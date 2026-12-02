# JavaQuest

Learn Java by writing Java: **17 modules, 82 coding challenges and 45 quizzes (127 total)**, from `Hello` to streams, records and CTF-style crypto. Your code is compiled by the **real `javac`** and runs on a JVM **inside the browser**, so there's no server to host or pay for.

- VS Code-style editor (Monaco) with Java syntax highlighting, Ctrl+Enter to run, Ctrl+Shift+Enter to submit
- Run with custom stdin, or Submit against sample and hidden test cases with expected/actual diffs
- Lessons for each module, hints, and a reference solution that unlocks after you solve the challenge or submit twice
- Real compiler errors, exception stack traces, time limit (infinite loop) and output limit detection
- Progress and code drafts saved in your browser (localStorage)
- Easy / Medium / Hard filters, search, an "Unsolved" filter, and a free-form playground

## Modules

| # | Module | # | Module |
|---|---|---|---|
| 1 | Basics & Output | 10 | Recursion |
| 2 | Variables, Types & Operators | 11 | Classes & Objects |
| 3 | Input with Scanner (includes the Exer5 calculator) | 12 | Inheritance, Polymorphism & Interfaces |
| 4 | Conditionals | 13 | Exceptions |
| 5 | Loops | 14 | Collections Framework |
| 6 | Methods | 15 | Sorting, Searching & Algorithms |
| 7 | Arrays | 16 | Modern Java: Lambdas, Streams & Records |
| 8 | Strings | 17 | Practical & Security Projects (log analyzer, hex, XOR brute force, Base64 onion, IPv4 validator, inventory) |
| 9 | 2D Arrays | | |

## How code runs

```
Browser ── CheerpJ 5 (WebAssembly JVM, JDK 17) ──┐
  1. first visit: compiles java/Tool.java once with javac and caches it in IndexedDB
  2. Run/Submit: writes Main.java + stdin files to /str/<run-id>/
  3. Tool.java compiles via javax.tools, runs Main once per test in a fresh ClassLoader
     (static fields reset), redirects System.in/out, enforces 6 s and 64 KB limits
  4. writes result.json → the page reads it and grades line by line
```

The first Run downloads the CheerpJ runtime from `cjrtnc.leaningtech.com` (it's large, so give it up to a minute) and caches it after that.

## Run locally

```bash
python3 -m http.server 8080 --directory site    # or: npm run dev
# open http://localhost:8080
```

CheerpJ has to be served over HTTP. Opening `index.html` straight from disk won't work.

## Deploy (GitHub → Vercel)

```bash
git init && git add . && git commit -m "JavaQuest: 127 Java challenges"
git branch -M main
git remote add origin https://github.com/<your-user>/javaquest.git
git push -u origin main
```

Then in Vercel: **Add New → Project → import the repo → Deploy**. `vercel.json` already sets the output directory to `site/` and skips the build, because `site/data.js` is prebuilt and committed (Vercel has no JDK).

## Add or edit challenges

Challenges live in `content/*.js`. A coding challenge looks like this:

```js
{ id: 'm5c9', type: 'code', diff: 'm', title: 'My challenge',
  desc: `<p>Problem statement…</p>`,
  starter: SC,                       // default Scanner template
  sol: J`public class Main { ... }`,  // reference solution (String.raw)
  tests: [{ in: '5\n', out: '120\n' }, { in: '0\n' }],   // out is optional
  hint: 'A nudge, not the answer.' }
```

Then rebuild. **This needs a JDK 17+ and Node 18+:**

```bash
node build.mjs
```

`build.mjs` compiles every reference solution and quiz snippet with `javac --release 17` and runs them against the tests. Any `out` you wrote must match the reference output exactly. Missing outputs are filled in from the reference solution. Each starter must compile. Quiz answers are checked by running the code. If anything fails, the build stops and nothing is written.

## Limits

- **Infinite loops:** the runner enforces a 6 s limit inside the JVM. If the browser JVM can't interrupt a tight loop, the tab may freeze until you reload. Your draft is saved.
- **stdin isn't interactive.** Type all the input in the Input tab before pressing Run, like a judge system.
- One file per program. Extra classes go in the same file without `public`. No `package` declarations.
- **CheerpJ licensing:** CheerpJ is free for personal and non-commercial use. Check <https://cheerpj.com/> for the current terms before any commercial or organisation-wide deployment. The credit link on the home page should stay.

## Project layout

```
site/            deployable static site (index.html, app.js, style.css, data.js*, tool.js*)
content/         challenge sources (lessons, quizzes, coding problems)
java/Tool.java   in-browser compile-and-run harness
build.mjs        verifier + generator (*generated files)
```
