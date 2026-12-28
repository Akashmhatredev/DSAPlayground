# DSA Playground: implementation tracker

This file is the single source of truth for what gets built, in what order, and where each step stands. It is updated at the start and at the end of every step, so work can resume from it at any time.

- **Last updated:** 2026-12-28
- **Current step:** 16, Read aloud: lessons spoken paragraph by paragraph (issue #32)
- **Current status:** `WAITING FOR MANUAL MERGE`
- **Next action:** the owner reviews `feat/016-read-aloud` (all work is uncommitted in the working tree), commits it and merges it into `main`. No further step is planned. The descriptions for issues #1–#9 still need pasting into GitHub.
- **Plan change (2026-12-28):** after the 15 planned steps were finished and merged, the owner asked for a read-aloud feature. It is step 16, added at the end of the plan.
- **Plan change (2026-12-15):** at the owner's request, the sixteen steps that were still planned (the old steps 10–25) were combined into six, so the plan now has 15 steps. Each new step takes whole old steps, in their old order; section 6 says which.

---

## 1. Project overview

DSA Playground is an interactive learning platform that teaches data structures and algorithms from absolute beginner to interview level. It is a working application, not a documentation site: learners read, watch real algorithms run step by step, change the inputs, write and run code, and practise for interviews.

**Stack**

- Vue 3 with the Composition API and `<script setup>`, in JavaScript. No TypeScript.
- Vite, Vue Router, Pinia.
- Plain CSS with CSS variables and reusable components. No UI framework.
- SVG and CSS animation for visualizers, with GSAP where a sequence needs it.
- Vitest and Vue Test Utils.
- `localStorage` for progress.
- JavaScript is the teaching language. Code samples are stored per language so Python can be added later.

**Design direction**

An original take on the anti-polish raw aesthetic (<https://www.uistyleguide.com/style/anti-polish-raw-aesthetic>): editorial and experimental, bold type, thick black borders, hard offset shadows, paper-like backgrounds, asymmetric layouts, monospaced technical labels, strong contrast, playful diagrams and annotations. Palette: warm cream, near-black, electric orange, cobalt blue, always through CSS variables. No generic SaaS dashboard look, no glassmorphism, no heavy gradients, no conventional docs layout.

**Teaching model**

Every concept follows: understand the problem → learn the concept → visualize it → experiment → solve problems → prepare for interviews. Everything is explained as if to a 15-year-old, with an everyday analogy, and no technical term is used before it is explained.

Every lesson has these 19 parts: introduction, why the concept exists, everyday analogy, beginner explanation, technical explanation, visual illustration, animated demonstration, step-by-step code walkthrough, interactive experiment, time complexity, space complexity, advantages and disadvantages, common mistakes, real-world applications, interview questions, coding exercises, quiz, summary, related concepts.

**Rules that hold for every step**

- Visualizers run the real algorithm on the learner's input. No decorative animation.
- Visualizer controls: reset, play, pause, step forward, step backward, speed.
- Each visualizer shows the current state, the current operation, active indexes or nodes, the highlighted code line, an explanation of the step, the final result and the complexity.
- The coding playground really executes JavaScript in a sandbox. No faked or hardcoded output.
- Complexity estimates (educational) are always labelled apart from measured runtimes.
- Progress numbers come only from real learner activity. Nothing is seeded.
- No button, link or feature is shown as working before it works.
- Curriculum content is pure data, kept apart from UI components.
- New algorithms plug into the shared visualizer architecture instead of copying it.
- Every page is responsive and keyboard accessible, and honours reduced motion.
- The production build passes at the end of every step.

---

## 2. Status

### Status values

| Status | Meaning |
| --- | --- |
| `NOT STARTED` | No GitHub issue and no branch yet. |
| `ISSUE READY` | The GitHub issue exists. No branch yet. |
| `BRANCH READY` | The issue and the branch both exist. No implementation yet. |
| `IN PROGRESS` | Being implemented on its branch. Only one step may hold this status. |
| `WAITING FOR MANUAL MERGE` | Implemented and validated on its branch. Waiting for the owner to review and merge. |
| `COMPLETED` | Verified as merged into `main`. Set only after checking `main`, never because the work is finished. |

The **Description** column tracks the issue text on GitHub separately: `PENDING` means the description on GitHub is empty or unverified and the text in this file still has to be pasted in; `UPDATED` means the description on GitHub was checked and matches.

### Status board

| Step | Issue | Title | Branch | Issue | Description | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | #1 | Project setup and architecture | `feat/001-project-foundation` | exists, closed | `PENDING` | `COMPLETED` |
| 2 | #2 | Design system and branding | `feat/002-dsa-design-system` | exists, closed | `PENDING` | `COMPLETED` |
| 3 | #3 | Landing page and navigation | `feat/003-landing-page` | exists, closed | `PENDING` | `COMPLETED` |
| 4 | #4 | Learning dashboard and progress | `feat/004-learning-dashboard` | exists, closed | `PENDING` | `COMPLETED` |
| 5 | #5 | Curriculum and lesson engine | `feat/005-curriculum-engine` | exists, closed | `PENDING` | `COMPLETED` |
| 6 | #6 | Learn → Experiment → Understand | `feat/006-learning-workflow` | exists, closed | `PENDING` | `COMPLETED` |
| 7 | #7 | Big O visualizer | `feat/007-big-o-visualizer` | exists, closed | `PENDING` | `COMPLETED` |
| 8 | #8 | Array and string visualizers | `feat/008-array-string-visualizer` | exists, closed | `PENDING` | `COMPLETED` |
| 9 | #9 | Searching and sorting animations | `feat/009-search-sort-visualizer` | exists, closed | `PENDING` | `COMPLETED` |
| 10 | #19 | Coding playground, recursion and backtracking | `feat/010-recursion-playground` | exists, open | `UPDATED` | `COMPLETED` |
| 11 | #21 | Linked lists, stacks, queues, hash tables and array patterns | `feat/011-lists-hashing-patterns` | exists, closed | `UPDATED` | `COMPLETED` |
| 12 | #23 | Trees, binary search trees, heaps and tries | `feat/012-trees-heaps-tries` | exists, closed | `UPDATED` | `COMPLETED` |
| 13 | #24 | Graph traversal, shortest paths, spanning trees and union-find | `feat/013-graph-algorithms` | exists, closed | `UPDATED` | `COMPLETED` |
| 14 | #27 | Greedy, dynamic programming, bit manipulation and advanced algorithms | `feat/014-greedy-dp-advanced` | exists, closed | `UPDATED` | `COMPLETED` |
| 15 | #29 | Interview mode, mock interviews, revision and release polish | `feat/015-interview-revision-release` | exists, open | `UPDATED` | `COMPLETED` |
| 16 | #32 | Read aloud: lessons spoken paragraph by paragraph | `feat/016-read-aloud` | exists, open | `UPDATED` | `WAITING FOR MANUAL MERGE` |

Where the roadmap comes from:

- **Steps 1–9:** the titles are the titles of the existing GitHub issues #1–#9, and the branches are the nine branches that already exist on the remote.
- **Steps 10–15:** until 2026-12-15 the plan had 25 steps: step 10 was the example given in the workflow instructions, and steps 11–25 were proposed in this file to cover the rest of the master brief. On 2026-12-15 the owner asked for the sixteen remaining steps to become six. The combined steps keep the old steps whole and in order:

  | New step | Old steps |
  | --- | --- |
  | 10 | 10 Recursion and backtracking, 11 JavaScript coding playground |
  | 11 | 12 Linked lists, stacks and queues, 13 Hash tables, 14 Two pointers, sliding window and prefix sums |
  | 12 | 15 Binary trees and BSTs, 16 Heaps and tries |
  | 13 | 17 Graph traversal, 18 Shortest paths, spanning trees and union-find |
  | 14 | 19 Greedy and dynamic programming, 20 Bits and monotonic stack and queue, 21 Advanced strings, patterns and competitive programming |
  | 15 | 22 Interview mode, 23 Mock interviews, 24 Revision and weak topics, 25 Accessibility, responsiveness and release polish |

- **Issue numbers from step 10 on** are not the step numbers. Pull request #10 took the number 10 (see "Issue numbers and step numbers" in section 3), so this file records the real number when an issue is made: step 10 is issue #19.
- At the end of every step, the report gives the next step's issue title, branch name and description, ready to paste into GitHub.

### GitHub state (checked 2026-12-28, at the start of step 16)

- GitHub CLI is installed but **not logged in**. By instruction it is never logged in from this workflow.
- The repository is public, so issues can be **read** through GitHub's public API without a login. They cannot be edited that way.
- Issues #1–#9 exist and are closed. All nine still have **empty descriptions**.
- Issue #19 (step 10) and issue #29 (step 15) are still open although their steps are merged. #21, #23, #24 and #27 are closed by their merges.
- Issue #30, "Drag and drop dashboard", was opened by the owner on 2026-12-22 with no description. It is not part of this plan and nothing has been done for it.
- Pull request #10 merged step 1, #11 step 2, #12 step 3, #13 step 4, #14 step 5, #15 step 6, #16 step 7, #17 step 8, #18 step 9, #20 step 10, #22 step 11, #25 step 12, #26 step 13, #28 step 14 and #31 step 15. `main` is at `a21ed5b`.
- The step 15 commit (`258b012`) included this file, so the copy on `main` was current when step 16 began.
- The remote still has two branches whose names begin with a hyphen, `-feat/010-recursion-playground` and `-feat/015-interview-revision-release`. Neither holds commits of its own, and neither is used. The owner may delete them on GitHub; this workflow never deletes branches.
- Issue #32, "Read aloud: lessons spoken paragraph by paragraph", is step 16. The owner created it on 2026-12-28, during the step, with the description in section 6 except its Dependencies section; the text on GitHub begins with a line reading "Description:". Its branch, `feat/016-read-aloud`, was created locally from `main` at `a21ed5b`, not pushed, and set to track nothing.

**Manual action for the owner:** paste the descriptions from section 6 into issues #1–#9. See "Updating issue descriptions by hand" below.

---

## 3. Workflow

### One step at a time

1. Exactly one step is in progress at any time, on exactly one feature branch.
2. A step implements its own issue and nothing from later steps.
3. When a step is implemented: run the tests and the production build, review the changed files, update this file (work log, results, status), summarize the work, list the changed files, list known limitations, and ask the owner to review and merge.
4. Then stop. The next step starts only when the owner sends `next`.

### What `next` does

1. Check that the previous feature branch has been merged into `main` (see "How a merge is verified").
2. If it has not been merged, stop and ask the owner to merge it first.
3. If it has, fetch the latest `main`.
4. Read this file and pick the next step that is not `COMPLETED`. Mark the merged step `COMPLETED`.
5. Check whether the step's GitHub issue exists. Never create a duplicate.
6. If the issue exists but its description is missing, update it when GitHub write access exists; otherwise make sure the complete description is in this file and tell the owner to paste it.
7. If the issue does not exist, create it when GitHub write access exists; otherwise put the complete description in this file and tell the owner to create it.
8. Check the working tree, then check whether the feature branch exists.
9. If the branch exists and holds no commits of its own, check it out and fast-forward it to the latest `main` (`git merge --ff-only origin/main`). If it cannot fast-forward, stop and explain.
10. If the branch does not exist, create it from the latest `main`. If that is not possible, give the owner the exact command.
11. Implement that one step, then stop again.

### How a merge is verified

A finished step is treated as merged only when `origin/main` actually contains its work:

- `git fetch origin`, then confirm the step's commits are reachable from `origin/main` (`git branch -r --contains <commit>`), or, for a squash merge, that the step's files on `origin/main` match the branch (`git diff origin/main origin/<branch>` shows no differences for the step's files).
- A branch that merely exists, or that points at the same commit as `main` because it has no commits, is **not** merged work. All nine pre-created branches started in that state.

### Git safety rules

- Never merge a feature branch into `main`. The owner merges.
- Never push to `main`.
- Never commit unless the owner explicitly asks.
- Never delete branches.
- Never overwrite or discard uncommitted changes.
- Never switch branches without checking the working tree first.
- Never work on two steps' branches at once, and never build a later step early.
- Never assume a branch is merged because its implementation is finished.
- If there are unexpected uncommitted changes or merge conflicts, stop and explain before doing anything.
- Never run `gh auth login` or change GitHub authentication.
- When a Git or GitHub operation cannot be done, say so and give the exact title, description, branch name and commands for doing it by hand.

Commit messages use `type(scope): summary` and reference the step's issue, for example `feat(foundation): project setup and architecture (#1)`. Commits are authored by the repository owner only.

### Manual merge instructions

Because nothing is committed without an explicit request, a finished step sits as **uncommitted changes on its feature branch**. To merge it:

1. Review the work:

   ```bash
   git status
   git diff            # tracked changes
   git status --short  # includes new files
   ```

2. Commit and push the branch (or ask for it to be done by sending "commit" or "commit and push"):

   ```bash
   git add -A
   git commit -m "feat(<scope>): <summary> (#<issue>)"
   git push origin <branch>
   ```

   `git add -A` stages everything, including this file. If files are staged one by one instead, remember `IMPLEMENT.md`: it is updated in every step.

3. Merge into `main`, either way:

   - **Locally, without a pull request:**

     ```bash
     git switch main
     git pull origin main
     git merge --no-ff <branch> -m "feat: <step title> (closes #<issue>)"
     git push origin main
     ```

   - **With a pull request on GitHub:** open a pull request from `<branch>` into `main`, put `Closes #<issue>` in its description, review it, and merge it. Read the numbering note below first.

4. Send `next`.

### Updating issue descriptions by hand

Each of steps 1–10 in section 6 has its issue description between two marker comments, and every later step gets them when it starts. To copy one to the clipboard on macOS (shown for issue 1; change the number for the others):

```bash
sed -n '/^<!-- issue-1:start -->$/,/^<!-- issue-1:end -->$/p' IMPLEMENT.md | sed '1d;$d' | pbcopy
```

Then open the issue on GitHub, choose **Edit** on the description, paste and save. Do not change the issue titles. When a description is pasted, tell the workflow (or change `PENDING` to `UPDATED` in the status board) so it can be verified.

### Issue numbers and step numbers

GitHub numbers issues and pull requests from the same counter. Step 1 was merged through pull request #10, so the number 10 is taken, and every further pull request takes another number. From step 10 onward an issue's number will therefore **not** equal its step number.

This file is the map between the two. The status board lists the real issue number for every step once the issue exists, and branch names keep using the step number (`feat/010-…` is step 10 whatever its issue is called).

---

## 4. Architecture carried across steps

These decisions are made once and reused. A step that needs to change one records the change here.

**Folder layout**

```
src/
  main.js            app bootstrap
  App.vue            app shell
  config/            site-wide constants (name, tagline)
  router/            route table and router factory
  stores/            Pinia stores (progress, playground, interview, mock, revision)
  pages/             one component per route
  components/        reusable UI (ui/, lesson/, quiz/, charts/, figures/, layout/, dashboard/)
  content/           curriculum data: pure JavaScript, no Vue imports
  visualizers/       tracers, step player, views, shell, registry
  quiz/              marking and scoring: pure functions
  playground/        code editor, sandboxed runner, test harness
  composables/       shared composition functions
  services/          side-effect boundaries (storage)
  utils/             pure helpers
  styles/            tokens and base stylesheet
tests/unit/          Vitest suites
```

A folder is created in the step that first puts a file in it.

**Content is data.** A lesson is one plain JavaScript module with no imports. `src/content/curriculum.js` is the single source of truth for modules, lesson ids and their order. Code samples are keyed by language (`{ javascript: '…' }`). A validator and a content test suite check every lesson: required parts, unique ids, working cross-references, code that parses and runs, quiz answers that are really correct, exercise solutions that pass their tests.

Since step 5:

- **The lesson format** is described in `src/content/schema.js`, enforced by `src/content/validate.js`, and explained for authors in `CONTENT_GUIDE.md`. A lesson lives at `src/content/lessons/<module id>/<lesson id>.js`.
- **Adding a lesson** means writing that file and listing `{ id, title }` in the curriculum. Nothing else changes.
- **Lesson text** is plain strings with two markings, `**bold**` and `` `code` ``. No HTML is read from lesson text. Longer parts are lists of blocks: paragraph, list, code, callout, table, figure.
- **No word before it is taught.** Each lesson lists its new words in `terms`. `validateCurriculum` fails if any lesson uses a word that a later lesson teaches, anywhere in its text except `related`.
- **Exercises come in three kinds**: `steps` (answered on paper), `program` (lines that print, tested by their output for given values) and `function` (tested by return values). `program` exists so that lessons before "functions" can have checked exercises.
- **Lesson code is run only by the tests** (`tests/unit/content/runner.js`), never in the app. Running a learner's code safely is step 10's job (it was step 11 before the plan was combined).
- **Lessons and figures are fetched on demand.** `src/content/lessons.js` and `src/components/figures/lessonFigures.js` find them by file name, so neither needs a registry edited by hand.
- **The lesson page's sections** are listed once, in `src/components/lesson/sections.js`. Since step 6 that list is `lessonPhases`: three phases, each with its sections.
- **Reading time and level are worked out**, from the lesson's words and from its module. A lesson does not store either.

**Visualizers are trace players.** Each algorithm has a *tracer*: a pure function that runs the real algorithm on the given input and records a list of steps. A step is a snapshot: the state to draw, what to highlight, the active code line, the operation name and a plain-language note. A single *step player* (play, pause, forward, back, seek, speed, reset) drives any trace, and stepping backward is free because steps are snapshots. *Views* (array, bars, linked list, tree, graph, table, bits and so on) draw one step. A *shell* supplies the controls, the code panel with line highlighting, the explanation, the result and the complexity panel. Adding an algorithm means writing a tracer and choosing a view.

Since step 6:

- **A visualizer is one file**, `src/visualizers/definitions/<id>.js`, found by file name and fetched on demand (`src/visualizers/registry.js`). It exports `{ id, title, views, inputs, presets, random, complexity, trace(input) }`. Lessons name a visualizer by id in `demo` and `experiment`.
- **A tracer is the algorithm with `recorder.step(...)` calls** (`src/visualizers/trace.js`). A trace is `{ code, language, steps, result }`. A step is `{ line, operation, note, scopes, array, printed }`: `scopes` holds the variables, each with a state (new, changed, active, idle) worked out by comparing with the step before; `array` holds the cells, each with a state (changed, active, compared, done, idle), and named pointers; `printed` is everything printed so far. The result is `{ answer, text }`, plus `correct` when the visualizer shows faulty code on purpose.
- **A view that needs a new kind of state** (bars, a linked list, a tree, a graph, a table) adds its snapshot to `recorder.step` in `trace.js`, a component in `src/visualizers/views/`, and one line in `VisualizerShell.vue` that draws it. Views describe themselves in words (`role="img"` with a full label) and animate only through `canAnimate()` in `src/visualizers/motion.js`.
- **The code a trace shows has the learner's input written into it**, so the code and the picture cannot disagree. `tests/unit/visualizer-tracers.test.js` runs that code and compares what it prints with the last step. Every visualizer needs an entry in that file's `cases` (inputs to try, and the right answer worked out directly); the suite fails without one.
- **Copies are made by hand** (`copy()` in `trace.js`), not with `structuredClone`, which throws on the reactive objects Vue hands to a tracer.
- **A run is at most 400 steps** (`MAX_STEPS`). Input limits keep real runs far below that.
- **`useStepPlayer`** (`src/visualizers/player.js`) plays any trace: `play`, `pause`, `toggle`, `next`, `previous`, `seek`, `reset`, `setSpeed`. Speeds are slow, normal and fast (2600, 1500 and 650 ms a step).
- **`VisualizerShell`** owns the controls and the keyboard: Space plays or pauses, Left and Right step, Home and End jump. The keys act only when the keyboard is inside the shell, and not in a text box, the speed menu, the slider, or a code panel that has to scroll. Buttons that have nothing to do are marked `aria-disabled` and stay focusable, so the keyboard focus is never dropped. Its layout follows its own width (a container query), because it does not always have the full page.
- **Counted and estimated stay apart.** "Counted in this run" is the number of steps in the trace. `complexity.time` and `complexity.space` are sentences about how the cost grows. Step 7 can add counted operations beside them.
- **`LessonVisualizer`** is what a lesson uses: a visualizer id, an input, and whether the learner may edit it. It reports `finished` when a run is followed to its last step.
- **Quizzes.** Five question types (`choice`, `output`, `bug`, `blank`, `order`) are data in the lesson. `src/quiz/check.js` marks and scores them; `PASS_MARK` is 70. `QuizPanel` gives one try per question with explained feedback, saves the score with `progress.recordQuiz`, and on a pass calls `progress.completeLesson` and `progress.completePhase(lessonId, 'understand')`.
- **Lesson phases.** `learn`, `experiment`, `understand`. The route is `/learn/:lessonId/:phase(experiment|understand)?`; Learn has no suffix. `lessonLocation(lessonId, phase)` builds the location. A phase is done when: Learn, the learner presses the onward button at its end; Experiment, a run in the Experiment phase reaches its last step; Understand, the quiz is passed.
- **Saved progress is version 2.** It gained `phases: { [lessonId]: { learn?, experiment?, understand? } }`, each a time. `migrations` in `src/utils/progress.js` upgrades version 1 when it is read. **Any later change to the saved shape needs a new version number and a migration there**, so that learners keep their progress.
- **New store functions:** `completePhase(lessonId, phase)`, `phasesOf(lessonId)`, `quizOf(lessonId)`.
- **Small buttons are full-size under a finger.** `BaseButton` with `size="sm"` is at least `--size-control` tall when the pointer is coarse.
- **Unit tests see no motion.** The test browser has no `matchMedia`, so `canAnimate()` is false and views render their final state at once.
- **`tests/unit/quiz-helpers.js`** answers quiz questions through the page, right or wrong, for any test that needs a quiz taken.

Since step 7:

- **Two kinds of visualizer.** A definition without a `kind` records a run and plays it back, as before. A definition with `kind: 'explorer'` is something to adjust: it names a component, its `defaults` and a `check(settings)`. `LessonVisualizer` shows either. In a lesson's demonstration an explorer has its settings fixed and one control to move; in the experiment every control is unlocked. An explorer says `finished` the first time the learner changes something, which is what marks the Experiment phase as done for it.
- **An explorer is a model and a component.** `src/visualizers/explorers/<name>Model.js` holds pure functions that turn settings into everything shown, including the chart in words and the table behind it. The component only draws that. The three are `step-counter`, `growth-rates` and `bounds`.
- **Growth rates are data.** `src/utils/growth.js` lists the seven, in order, each with its name, formula, notation, plain meaning and the number of steps for a size (exactly, as a big whole number, where there is one). The badge, the growth chart, the step counter and the validator all read that one list.
- **`LineChart`** (`src/components/charts/LineChart.vue`) is the project's only chart. It is SVG drawn at the measured size of its box, so lettering stays the same size at every width. It takes series, an even or a tenfold scale, a ceiling at which lines are cut and marked, a marker, a shaded region and a readout that follows the pointer. Its arithmetic is in `src/utils/chart.js`. There is no chart library. **Every chart is described in words and has its numbers in a table on the same page.**
- **Chart colours are tokens**, chosen with a checker and not by eye. `--chart-1` to `--chart-3` (cobalt, orange, deep green) are for separate series, always in that order. `--growth-constant` to `--growth-factorial` are seven steps of cobalt, light to dark, because the growth rates are ordered. A chart that needs a fourth unordered series should be split into two charts, not given a new colour.
- **Counted, worked out and illustrated are three different things**, and a page says which a number is. A count comes from running code. A step count on the growth chart is worked out from a formula. A time in seconds is an illustration and is labelled so. Nothing in this step is timed.
- **The step counter's programs** (`src/visualizers/counting.js`) are each written once, as real code that counts its own steps, and used two ways: run plainly for the count at any size, or run with a recorder for the walk-through. `tests/unit/visualizer-counting.test.js` checks every count against a formula written separately in the test, at every size allowed.
- **The bounds explorer decides exactly.** `src/utils/bounds.js` works with polynomials that have whole-number coefficients. For those, whether one stays under or over a multiple of another from a point on, for ever, can be settled by checking up to just past the largest root (Cauchy's bound). Functions with logarithms were left out because they cannot be settled that way.
- **The memory view** counts extra memory from the variables a step really holds: one cell for a single value, one for each item of a list the code built. The input is drawn by the list view and is not counted. A definition gives the other way's run through `recorder.finish(result, { memory })`.
- **New input kind `choice`**, a menu, for choosing between ways of doing the same job.
- **`VisualizerShell` takes `counted`**, a sentence that replaces "n steps from start to finish" for code that keeps its own count.
- **Lessons may name growth rates** with `complexity.time.growth` (one for each of best, average and worst) and `complexity.space.growth`. `ComplexityTable` and `ComplexityBadge` show them. The validator allows them only from the lesson that teaches the term "Big O" onwards.
- **`experiment.input`** is the optional starting input, or starting settings, of a lesson's experiment.
- **Words kept for later topics.** The complexity lessons never say "array", "recursion", "sort", "binary search", "stack", "queue", "pointer", "tree" or "graph", so that steps 8 to 17 can teach them as new words. They say "list", "a function that calls itself", "put in order" and "the halving method". `CONTENT_GUIDE.md` lists the rule. **Step 10 must not be surprised**: lesson `analyzing-code` shows a function that calls itself twice, without the word.
- **A best case is an input of the same size**, never a smaller one. Four foundation lessons said otherwise and were corrected.
- **Vue drops the line break between two elements written one after the other**, so text read by a screen reader can run together ("LinearO(n)"). Put `{{ ' ' }}` between them. This has now been found in steps 4, 6 and 7.

Since step 8:

- **Array operations are written once**, in `src/visualizers/arrayOps.js`: read, change, insert, delete, add to the end, remove from the end, find. Each is real code on a copy of the array that counts `moved` (a value copied from one position to another) and `visited` (any other element read or written); their sum is the step count shown. Each has its own program, which the tests run. `operationTrace(id, items, args)` gives a trace for the shell. The array lab and the visualizers `array-update` and `array-insert` are built on it; step 9's searching and sorting can add operations here.
- **The array snapshot grew**: `capacity` (empty places drawn after the items), `moves: [{ from, to }]` (each shift marked and animated; record one step per shift) and `outside` (a position that does not exist, drawn as a ghost; pointers may point at it).
- **New snapshots**: `grid` (rows of values, states as `[row, column]` lists, pointers to a row, a column or a place) and `strings` (one row of characters per string, each with a `status` of `new`, `kept` or `old`). New views `GridView` and `StringView`. A string is never shown being edited: a new string is marked new.
- **Every scrolling box is a positioned element** (`position: relative`), including `.scroll-x`. Without it, text hidden for screen readers inside a scrolled box (`.sr-only` is absolutely positioned) escaped the box and widened the page. Keep this on any new scrolling box.
- **Views keep long rows on one line** and scroll them inside a keyboard-reachable region; the shell's stage has a column that may shrink (`minmax(0, 1fr)`). Do not go back to wrapping cells: positions must stay in a line.
- **The animation library is fetched on demand.** `loadGsap()` in `src/visualizers/motion.js` fetches GSAP the first time a picture moves; views call it inside their animation watcher and use `loadedGsap()` when cleaning up. No view may import `gsap` directly. A device that asks for reduced motion never downloads it.
- **New input kinds**: `number-grid` (rows separated by a slash) and `text` (letters and spaces only, so it can be written into code without escaping).
- **The array lab** (`array-lab`, an explorer) takes `start`, `operations` and `operation`. Its array may not grow past 10 items; that is the lab's own limit, said as such, and checked before anything runs.
- **The landing page runs the engine**: `src/components/home/LiveArrayDemo.vue`, fetched on its own with `defineAsyncComponent`. It never starts by itself. `FigureLockers` was removed with it.
- **Buttons inside forms** may be `type="submit"`; every other button stays `type="button"`. The whole-page test checks this.
- **The no-word-early rule now has teeth for arrays and strings**: 22 more words are taught. Later topics must still avoid "sort" (and "sorted"), "linear search", "binary search", "stack", "queue", "pointer", "tree", "graph", "hash" and "linked list" until their lessons exist, variable names in walkthroughs included. `CONTENT_GUIDE.md` keeps the list.

Since step 9:

- **Sorts are written once**, in `src/visualizers/sorts.js`: bubble, selection, insertion, merge, quick (last item as the pivot) and counting sort. Each is real code on tagged copies of the items that counts `comparisons` (two items compared), `swaps` and `writes` (any other value put into an array, counting sort's counter updates included) at the moment it does them. `runSort(id, numbers, { record })` runs one, counting only when no `record` is given; `sortTrace(id, numbers)` gives the trace. The six sort visualizers are `sortDefinition(...)` with a worked example. Step 12's heap sort should be added here.
- **Equal values are tagged** a, b, c in the order they start in (`tagged`, `equalOrder`). The code compares values only; the tags follow the items, so the picture can show whether a sort is stable. `SORTS[].stable` is checked by the tests, never trusted.
- **New snapshot `bars`** and `counts` on every step (see `trace.js`), drawn by `BarsView`: bars as tall as their values, states `compared`, `moved`, `active`, `pivot`, `done`, `muted` (outside `range`), a `boundary` line, a `held` value and a `helper` row lined up under positions `offset` onwards. Bars share the width of their box between 1.5 rem and full size (a container query on `.bars`), and scroll beyond that.
- **The array view has a `discarded` state**, crossed through, for positions a search has ruled out.
- **A trace may carry `counted`**, the sentence shown under "Counted in this run".
- **Input fields**: a number list may say `increasing: 'why'`. `parseField` then returns `{ error, fix }` for a list out of order, and `InputEditor` shows the fix as a button; nothing is put in order without it. A definition may give `arrange: { field, minSize, maxSize }`, and the editor offers to make an array of a chosen size and arrangement (`src/visualizers/arrangements.js`). Number lists stay at 8 items, except lists that must be in order (searching), which may hold 15.
- **The player takes its own speeds**: `useStepPlayer(source, { speeds })`. Every visualizer gained a fourth speed, Very fast (250 ms).
- **The comparison of sorts** (`sort-compare`, an explorer) keeps two traces in step by work: tick t shows each side's last step with no more than t operations (`framesOf`, `sideAt`), so a step that did several operations is shown for as many ticks. Its table of bigger arrays (16 to 1,024 items) runs the same sorts without recording, on arrays from a repeatable generator (`seeded`, which uses the high bits: the low bits of that generator repeat).
- **Lesson tables may link rows to lessons** (`links`, one lesson id or `null` per row). The validator checks the ids; a content test checks that the summary of sorts agrees with each sort lesson's own growth rates and with `sorts.js`.
- **The built-in sort is watched through its comparator** (`builtin-sort`). Chrome's sort works on its own copy, so the array does not change until the end; the visualizer records the pairs the engine really asks about, which can differ between browsers. With no comparator it passes a comparator that does the default text comparison, which gives the same order.
- **Words now taught**: 23 more, including "sorted", "linear search", "binary search", "stable", "pivot", "partition", "merge", "comparator" and the name of every sort. Later topics must still avoid "recursion", "stack", "queue", "pointer", "tree", "graph", "hash", "heap", "linked list", "two pointers", "sliding window" and "prefix sum". **Step 10 must not be surprised**: merge sort and quick sort call themselves and say "a function that calls itself"; their lessons point to the recursion module.

Since step 10:

- **The playground runs learner code for real.** `src/playground/javascript/core.js` is the runner core: `runJob(job)` runs a script, a program with values set for it, or a function with arguments, or an exercise's tests, and returns plain data (printed lines, console entries, the returned value as text, `{ name, message, line, hint }` for an error, measured times). Nothing a learner's code does makes it throw. The same function runs inside the sandbox worker and in the content tests, so every lesson's samples, quizzes and exercises are checked through the code a learner's answer goes through.
- **The sandbox** is a module worker, `src/playground/javascript/sandbox.worker.js`, made fresh for every run by `createRunner` (`src/playground/runner.js`). The worker loads the core, then on its first message applies the guard (`guard.js`): it removes the network, storage, messaging and code-from-text functions from the global object and every object it inherits from, and replaces the `Function` constructors and `eval`. `import` is refused when the code is read, with the Lezer grammar (`source.js`), which also finds the line of a syntax error. The page ends the worker 3 seconds after the code starts (`TIME_LIMIT_MS`); output stops at 1,000 lines (`src/playground/limits.js`). Jobs are posted as plain copies (`plainCopy`), because Vue's wrapped objects cannot be posted. On Vercel the worker file also gets a strict content security policy (`vercel.json`).
- **Languages are entries** in `src/playground/languages.js`: a worker that answers the same jobs, and the editor's support. Only JavaScript exists. The editor's JavaScript is written out in `javascript/editorLanguage.js` from `@lezer/javascript`, instead of `@codemirror/lang-javascript`, which would bring completion and linting and double the editor's size.
- **Tests and the learner's own tests** are described in `src/playground/tests.js`. Values typed for a test are read by `literal.js`, which reads values and never runs code. Results are compared by `equality.js` (lists in order, objects by key, NaN equal to NaN, 0 equal to −0) and differences are put into words for a beginner. Only the exercise's own tests decide "solved"; the learner's expected answers could be wrong.
- **Progress.** Running an exercise's tests records `attemptExercise`, or `completeExercise` when all of the exercise's own tests pass; a run stopped by hand or a sandbox that fails records nothing. `progress.exerciseOf(lessonId, exerciseId)` was added. The saved shape of progress did not change.
- **The learner's work** (code, input, own tests) is kept in a separate store, `src/stores/playground.js`, saved as `dsa:playground` version 1, a moment after typing stops and at once when the page is hidden. It is not progress and erasing progress does not erase it.
- **The editor** (`src/components/playground/CodeEditor.vue`, CodeMirror 6) and the workspace are fetched only when an editor opens. Tab indents; Esc then Tab leaves the editor, which the editor states under itself and is described by. New colour tokens `--editor-selection` and `--editor-error`, with contrast pairs for every code colour on them.
- **Every exercise is listed without loading every lesson**: the Vite plugin `plugins/exercise-index.js` reads the lesson files at build time and serves `virtual:exercise-index`. `src/playground/problems.js` puts it in teaching order. Lesson files stay the only place an exercise is written.
- **Routes**: `/playground` (scratchpad and every runnable exercise) and `/playground/:exerciseId` (one exercise: statement, editor, hints one at a time, each solution behind its own reveal). "Playground" is in the header and the footer. `ExerciseCard` opens the workspace in place; its statement and solutions are now `ExerciseStatement` and `ExerciseSolution`, shared with the problem page.
- **Recursion is recorded with a call tracker** (`src/visualizers/recursion.js`): `call`, `returning`, `leave` and `snapshot()`. It keeps the calls in progress and the tree of calls in step, with one id per call in both, and refuses to finish a call out of order. At most 60 calls per run (`MAX_CALLS`).
- **New snapshots**: `calls`, `tree` (nodes with `parent`, `choice`, `state`, `result`, `repeated`) and `board` (`marks`, `checkered`, and the states `current`, `path`, `attacked`, `dead`). **New views**: `CallStackView` (`'calls'`), `RecursionTreeView` (`'tree'`) and `BacktrackingTreeView` (`'choices'`), both drawn by `TreeDiagram` with the layout in `src/visualizers/treeLayout.js`, worked out from the whole run so nothing moves, and `BoardView` (`'board'`). The shell fetches these four on demand.
- **The tracer harness** gained `exhaustive: true` (a visualizer with only a few inputs is tested on all of them) and `stopsEarly(input)` (code shown failing on purpose must really fail with a RangeError, and the trace must show how its output begins). `tests/unit/recursion.test.js` checks every recursive visualizer: calls start and finish one at a time, the running call is the tree's active node, depths and numbers of calls are the real ones.
- **Words now taught**: 22 more, including "recursion", "base case", "stack", "call stack", "stack frame", "stack overflow", "tree", "iterative", "backtracking", "dead end", "subset", "permutation", "constraint" and "pruning". "Stack" and "tree" are taught here because recursion needs them, so **step 11's stacks lesson and step 12's trees lesson must not list them again**; they teach the operations of a stack and the parts of a tree. Later topics must still avoid "queue", "pointer", "graph", "hash", "heap", "linked list", "two pointers", "sliding window", "prefix sum", "memoization" and "dynamic programming". Two earlier lessons were reworded to make room: counting sort no longer says the trays are "stacked", and conditions no longer compares a branch to a tree's.

Since step 11:

- **Linked lists and hash tables are written once**, like arrays and sorts: `src/visualizers/listOps.js` (eight operations on real nodes, counting nodes visited, pointers changed and nodes made, each with the program it runs) and `src/visualizers/hashOps.js` (chaining and linear probing with deletion markers, four hash functions, counting keys hashed and places looked at). `ListPicture` keeps an id for every real node and turns the nodes into the `list` snapshot. Long programs find their lines by text (`lineFinder` in `src/visualizers/codeLines.js`), which throws when the text is missing.
- **New snapshots and views**: `list` (`LinkedListView`, SVG: nodes in drawing order, arrows that may turn back, lifted nodes, named pointers, changed arrows in the accent colour), `stack` (`StackView`), `queue` (`QueueView`, a line or a ring of fixed places), `tables` (`HashTableView`, buckets with chains or single places, deletion markers, the hash worked out in words, two tables side by side while one grows) and `maps` (`MapView`, JavaScript Maps and Sets). Arrays and strings gained `window` (a bracket over a stretch); arrays gained `totals` (running totals drawn on the boundaries between cells). All five views are fetched on demand. `formatValue` now writes `null`.
- **New input kinds**: `commands` (`push 4, pop`, `set cat 3`: a list of `{ command, args }` with numbers or lower-case words), text fields limited to given `characters` (brackets), and sorted number lists that allow `repeats`.
- **Labs for structures**: `StructureLab.vue` draws any model in `src/visualizers/explorers/structureLabs.js` (linked list, stack, queue, hash table). Each operation runs for real as a trace, and is counted beside an array doing the same job, which is also counted by running real code (`arrayOps.js`, or an array of key-value pairs). A lab holds at most 8 items (`LAB_LIMIT`).
- **Words now taught**: 50 more, from "linked list", "node", "object", "pointer", "head node" and "null" to "rotated sorted array", "search on the answer" and "monotonic". **"Node" is taught here**, so step 12's trees lessons must not list it again; they teach root, child, leaf and the rest. Still to come, and so still banned: "graph", "heap", "priority queue", "trie", "memoization", "dynamic programming". Everyday words already used in earlier lessons ("head", "push", "pop", "top", "front", "back", "key", "undo", "window", "pair", "chain") cannot be terms; the lessons teach phrases such as "head node" and "key-value pair" instead. `the-call-stack` no longer says "Node" (the program that runs JavaScript outside a browser).
- **The tracer tests** gained answers worked out with plain arrays, Maps and Sets for every new visualizer; `tests/unit/structures.test.js` runs the list and table operations against arrays and Maps over long random runs and checks the views and the labs.

Since step 12:

- **Trees are written once**, in `src/visualizers/treeOps.js`: real nodes `{ value, left, right }` built from a level-order list (`MAKE_TREE`) or by inserting values (`MAKE_BST`), and `TreePicture`, which gives every node an id and a column. Columns come from in-order, by value for a binary search tree, so a node never moves sideways when links change; only its row does. The 10 tree tracers use it, with the call tracker beside the tree for the recursive ones.
- **Heaps are written once**, in `src/visualizers/heapOps.js` (sift up, sift down, build, check, and one command on a heap for the lab). **Heap sort** is in `sorts.js` as `HEAP_SORT`, outside `SORTS`: the sorting module's comparison and summary table cannot name it, because their lessons come first.
- **New snapshots and views**: `bintree` (`TreeView`), `heap` (`HeapView`, which draws one array as a tree and as an array, so they cannot disagree), `trie` (`TrieView`, laid out from every node the run ever had). New input kind `tree`: level order with `-` for an empty place.
- **Two more labs** on the step 11 lab model: the tree builder (`bst-lab`, beside a sorted array) and the heap lab (`heap-lab`, beside an array in no order). The tree builder keeps its tree as its values in pre-order, which rebuild exactly the same tree.
- **Words**: "node" and "tree" were already taught, so the trees lessons teach "root node", "parent node", "child node", "leaf node" and "subtree"; "tree height" and "node depth" are phrases because "height" and "depth" are everyday words in earlier lessons; "trie" is introduced as another name for the term "prefix tree", because the validator would read every earlier "tries" as the word. `permutations` was reworded to drop "subtrees". **Step 13 must not teach a bare "edge"** (nine lessons now say "edge case"); the trees lessons call it a link. **Step 14 must not teach a bare "bit"**: `common-growth-rates` and `tree-traversal-level-order` say "a bit" in its everyday sense; teach "binary digit" and name it bit in bold, as "trie" was.
- **Visualizer and lab text is not read by the validator.** The heap lab, opened in the first heap lesson, said "sift up" two lessons before it is taught; this step checked every demonstration and experiment against the words of later lessons with a throwaway script, which found nothing more once that was fixed. A later step could make that check part of `npm test`.

Since step 13:

- **Graphs are written once**, in `src/visualizers/graphOps.js`: the graph field and a node field, the helper every graph visualizer shows (`makeGraph`, a `Map` from each node to its list of neighbours, which step 11 taught), each node's neighbours in the same order, a min-heap (`HEAP_CODE`) for Dijkstra and Prim with `comeOutOrder` for its picture, the true distances (`trueDistances`) used to judge Dijkstra, every spanning tree by brute force (`everySpanningTree`), and random graphs. New input kind `graph`: links typed `A-B`, `A>B` or `A-B 4`, written back the same way; a ready-made graph must be exactly what typing would give.
- **Where nodes are drawn** (`graphLayout.js`): a spring model from a fixed start, so the same graph is always drawn the same way and no node moves during a run; laid out for the width there is, from 190 to 400 pixels, never scaled down, so letters stay full size on a phone. The learner may drag nodes; the text alternative says everything without them.
- **New snapshots and views**: `graph` (`GraphView`), `distances` (`DistanceView`, ∞ for no way yet), `pq` (`PriorityQueueView`, cards in the order the heap will give them back) and `forest` (`ForestView`, union-find's trees). Grids take row and column names and draw `Infinity` as ∞.
- **16 tracers and a lab**: the graph lab compares a list of neighbours with a table of 0s and 1s on the step 11 lab model. Two answers are deliberately coarse, because their detail depends on how ties fall: the cycle finder answers yes or no (the cycle it names is checked to be real), and Prim answers its total (its tree is checked to be a spanning tree of that weight).
- **Tests**: random graphs for the tracer cases come from a well-spread generator (`wellSpread`); the plain one repeats its low digits, which made every graph a single node, and a check now makes sure the graph cases try many different graphs.
- **Words**: "edge" is not a term (nine earlier lessons say "edge case"); `graphs-intro` teaches it in bold as the other name for a link. Greedy algorithms and bit manipulation (step 14) sit between the graphs topic and the other four topics of this step, so **step 14's lessons must not use this step's terms that come after them**: "topological sort", "directed acyclic graph", "DAG", "in-degree", "shortest path", "Dijkstra's algorithm", "relaxation", "negative weight", "negative cycle", "union-find", "spanning tree" and the rest of that table, nor name Dijkstra, Bellman–Ford, Floyd–Warshall, Kahn, Kruskal or Prim.

Since step 14:

- **Four new snapshots and views**: `dp` (`DPTableView`: a list or table of answers, empty places dashed, an arrow from every place read to the place being filled, the answer's places ringed), `bits` (`BitsView`: numbers as aligned binary digits with place values, the column worked on, the result under a rule; negative numbers in 32 digits), `match` (`PatternView`: the text, the pattern at its shift, the pair compared, a helper table under either; rows may be renamed and found places given a length, for a pattern compared with itself) and `intervals` (`IntervalView`: stretches on a number line, a line across them, a result lane). Calls answered from a memo are marked with `calls.remember(id)` and drawn as "remembered". A queue may be open at both ends (`bothEnds`), and says which end a value left by. New input kind `intervals` (`1-3, 2-6`); grids may require a smallest number of columns (`minColumns`).
- **35 tracers in five groups**, each with a small helper module where it needed one (`dpOps.js`, `bitsOps.js`, `stringsOps.js`, `patternsOps.js`), its test cases in `tests/unit/cases/<group>.js` (merged into the tracer harness) and its own test file (`dp`, `greedy-monotonic`, `bits-numbers`, `strings`, `patterns`). The groups were built in parallel by five agents from one brief that fixed every visualizer's inputs, views and words, against the shared views I built first; I reviewed each group's runs and made the shared changes they reported (queues open at both ends, renamed pattern rows, the grid's smallest row, an interval line not named before its lesson).
- **Two visualizers share a lesson's slots differently**: `number-theory-basics` shows `gcd` and lets the learner try `sieve`; `mod-power` is the demonstration of `contest-habits`, where it shows why products are kept small (JavaScript's whole numbers are exact only up to 2⁵³), and the stress test is its experiment.
- **Words**: "bit" and "binary digit" are already used in their everyday sense, so `binary-numbers` teaches "binary number" and "base 2" and names a binary digit a **bit** in bold. Greedy algorithms and bits come before the step 13 graph topics in the curriculum, so their lessons and visualizers never name them. **Step 15's interview strategies sit between the advanced patterns and the competitive programming lessons**, so they must not use the competitive programming terms ("time limit", "GCD", "prime number", "stress testing" and the rest).

Since step 15:

- **The interview question format grew.** Six types (`concept`, `coding`, `output`, `debugging`, `scenario`, `complexity`), named in `src/content/schema.js` and described for the interface in `src/interview/types.js`, which also says how a mock interview marks each. `trace` became `output`, and the 33 `steps` questions were given one of the new types by hand. Every question has at least two hints; coding, debugging and scenario questions say what they cost and give an alternative. **A coding question runs**: `run` describes it as a program or function exercise does, and the content tests run the model answer against those tests (it must pass) and the starter (it must fail one). An output question's snippet must print, the same every time. A complexity question may name its answer as growth rates (`answer: { time, space }`), allowed only from the "Big O" lesson on. The validator's question checks are one function (`interviewQuestion`) shared by lessons and the questions across topics.
- **Questions across topics** live in `src/content/interview/crossTopic.js`, checked by `validateCrossTopic`: two or more topics in teaching order, ids starting `cross-`, and only the words taught up to the latest topic's last lesson. `tests/unit/cross-topic.test.js` runs their code.
- **Every topic has questions at all three levels** (a content test). The bank holds 451 questions: 435 in lessons and 16 across topics.
- **Indexes read at build time.** `plugins/content-index.js` serves `virtual:interview-index`, `virtual:glossary` and `virtual:lesson-summaries`, as `exercise-index.js` does for exercises, so the bank, search and glossary list everything without loading every lesson. `src/interview/bank.js` puts the bank in teaching order and holds the filters (`readFilters`, `filtersQuery`, `filterQuestions`), which live in the address.
- **Three new stores, each with its own versioned key, cleaning and `replace`/`reset`**: `interview` (ratings and the seven-step worksheet; pure parts in `src/interview/performance.js`), `mock` (the session under way and up to 40 reports; pure parts in `src/interview/mock.js`, where the clock is always passed in) and `revision` (reviews; pure parts in `src/revision/schedule.js` and `src/revision/weakness.js`). The progress store gained `snapshot`, `replace` and `reload`; the playground store `replace`, `reset` and `snapshot`. The saved shape of progress did not change.
- **Vue cannot see `Object.hasOwn`**: a computed figure that reads a record with it alone is not worked out again when the record is added. Use `recordOf` (`in`, then `Object.hasOwn`), as the progress code already did; this step's ratings missed it at first.
- **A mock interview's clock** is worked out from `startedAt`, `pausedMs` and `pausedAt`, never counted by a timer. A session left running ends at its limit (`expireIfDue`), and only the time up to the limit counts. Output predictions are marked by running the snippet in the sandbox when the interview ends (`src/interview/checks.js`); if the sandbox fails, the learner rates that answer instead.
- **Weak topics now weigh every result**, not only quizzes: latest quiz scores, exercises tried, interview ratings and the last 10 mock interviews, averaged, weak below 70% over at least two results, with the reasons in words. `progress.weakTopics` (quiz scores only) remains in the store but the dashboard no longer shows it.
- **Revision**: a lesson joins the queue when its quiz is first taken; reviews are three of its quiz questions, chosen once from the lesson, the day and the number of reviews; boxes of 1, 2, 4, 7, 15 and 30 days; anything wrong goes back to the first box. `QuizPanel` takes `review`, which records nothing as a quiz score.
- **Moving progress**: `src/services/transfer.js` writes every store's saved data, as stored, to one file, and reads it back all or nothing, migrating older parts. Erasing progress on the dashboard now erases ratings, mock interviews and reviews too, but still not the code written in the playground.
- **Error boundaries** (`ErrorBoundary.vue`) surround every visualizer and code editor. `ExerciseWorkspace` emits `tested` after each finished run of its tests.
- **New routes**: `/interview`, `/interview/:questionId`, `/interview/mock`, `/interview/mock/:reportId`, `/review`, `/search` and `/glossary`. The header has seven entries and folds into the menu below 66rem.
- **The end-to-end suite** (`tests/e2e`, `npm run test:e2e`) uses `@playwright/test` and `@axe-core/playwright`, now dev dependencies, against the production build on port 5191 with the installed Chrome. `npm run budget` checks the build against the budget in the README (the build now writes a manifest for it). `npm run social-preview` draws the link-preview picture.
- **Visualizer text was checked across all 135 lessons** for words taught later; five slips from steps 8 to 11 were reworded ("Nearly sorted", "A collision", "Two pointers, whatever the length", the quoted "Maximum call stack size exceeded"). That check is still a script outside `npm test`; it also reports internal option values that are never shown.

Since step 16:

- **Reading aloud** uses the browser's Web Speech API, behind `src/speech/engine.js` (`speechEngine()`, replaced in tests with `setSpeechEngine`). What is read is taken from the page itself by `readableBlocks` in `src/speech/blocks.js`: headings, paragraphs, list items, captions and definition parts in page order, leaving out code, tables, visualizers, quizzes, editors, closed disclosures, button labels and hidden text. A component that adds text a learner reads needs nothing more to be read aloud; anything that should be silent can carry `data-read-skip`.
- **`useReadAloudStore`** (`src/stores/readAloud.js`) keeps the settings under `dsa:read-aloud` (on or off, speed, voice, carry on; not part of the progress file) and the reading going on: the queue of blocks, the position, and the element it was started from. Each block started gets a new number, so the end of dropped speech, which browsers report late, is ignored. The block being read carries `data-reading`, styled in `base.css`. Voices are kept unwrapped (`markRaw`): an utterance refuses a Vue proxy of a voice.
- **`ListenButton`** reads the nearest `<section>` (`scope="part"`) or what it sits in (the nearest `[data-read-target]`, else its parent). `LessonPart` and `ProseBlocks` place them, so every lesson has them; `ModelAnswer` and the question page do the same. `ReadAloudToggle` shows them; `ReadAloudBar`, in `App.vue`, is the player, and stops reading when the route changes.

**The playground is a sandbox.** Learner code runs in a Web Worker with no DOM access and with network APIs removed. A run that exceeds its time limit is stopped by terminating the worker. Console output and errors are captured and shown. Measured runtime is displayed apart from the educational complexity estimate. The runner sits behind a small language interface so a Python runner can be added later.

**Progress is local and real.** Pinia stores persist through one storage service (`src/services/storage.js`) that namespaces keys with `dsa:`, versions the saved data and survives corrupt data, quota errors and private mode. Every number on the dashboard is derived from recorded activity.

Since step 4:

- **The progress store** (`src/stores/progress.js`) is the only thing that records activity. Its actions are `visitLesson`, `completeLesson`, `uncompleteLesson`, `attemptExercise`, `completeExercise`, `recordQuiz`, `toggleBookmark` and `reset`. Each returns `false` and records nothing when the lesson is not in the curriculum.
- **Every figure is worked out by pure functions** in `src/utils/progress.js` and `src/utils/streak.js`, from the saved data and the curriculum. Nothing derived is stored, so a figure cannot disagree with the data behind it.
- **A lesson in the curriculum is `{ id, title }`** inside its module's `lessons` array. Lesson ids are unique across the whole curriculum and never change, because saved progress is keyed by them.
- **The lesson route is named `lesson`, with one parameter `lessonId`.** Anything that links to a lesson gets its location from `lessonLocation()` in `src/router/locations.js`. (Step 4 shipped this as a helper that returned nothing while the route did not exist; step 5 added the route and replaced the helper.)
- **A streak day** is a day on which the learner finished a lesson, solved an exercise or took a quiz. Opening a page does not count.
- **A weak topic** is one whose latest quiz scores average below 70% (`WEAK_TOPIC_THRESHOLD`). Step 15 builds on this.

**Styling.** All colours, type sizes, spacing, borders and shadows are CSS variables in `src/styles/tokens.css`. Components use scoped styles built on those tokens.

**Routes (planned)**

| Route | Page | Added in step |
| --- | --- | --- |
| `/` | Home, later the landing page | 1, redone in 3 |
| `/styleguide` | Living design-system reference | 2 |
| `/learn` | Curriculum map | 3 |
| `/dashboard` | Learning dashboard | 4 |
| `/learn/:lessonId` | Lesson, Learn phase | 5 |
| `/learn/:lessonId/experiment`, `/learn/:lessonId/understand` | Lesson, the other two phases | 6 |
| `/playground`, `/playground/:exerciseId` | Coding playground, and one exercise in it | 10 |
| `/interview`, `/interview/:questionId` | Interview practice, and one question | 15 |
| `/interview/mock`, `/interview/mock/:reportId` | Timed mock interview, and a past report | 15 |
| `/review` | Revision queue | 15 |
| `/search`, `/glossary` | Search, and every taught word | 15 |
| anything else | Page not found | 1 |

**Ports.** Dev server 5190, preview 5191.

---

## 5. Dependencies between steps

| Step | Depends on | Why |
| --- | --- | --- |
| 1 | none | First step. |
| 2 | 1 | Needs the app, router and test setup. |
| 3 | 2 | Pages are assembled from design-system components. |
| 4 | 3 | Uses the navigation and the curriculum outline. |
| 5 | 4 | Lessons record visits, completion and bookmarks in the progress store. |
| 6 | 5 | Adds the Experiment and Understand phases to the lesson page. |
| 7 | 6 | First topic built on the visualizer engine and quiz engine. |
| 8 | 6 | Uses the engine; extends the array view. |
| 9 | 8 | Sorting and searching draw on the array view. |
| 10 | 5, 6 | Makes lesson exercises runnable; adds the call stack and the tree of calls to the visualizer engine. |
| 11 | 8, 9, 10 | Linked lists, stacks and queues build on arrays and on the call stack; hashing builds on arrays; the patterns extend binary search; exercises run in the playground. |
| 12 | 10, 11 | Trees need recursion and the tree of calls; heaps and tries reuse the tree view. |
| 13 | 11, 12 | Graph traversal uses queues and stacks; Dijkstra needs a priority queue (a heap). |
| 14 | 10, 11, 12, 13 | Dynamic programming builds on recursion; monotonic structures on stacks and queues; segment trees on the tree view; grid paths and the greedy choices of step 13's algorithms on graphs. |
| 15 | all | Interview mode, mock interviews and revision draw on every lesson; the final audit covers the whole application. |
| 16 | 5, 6, 15 | Reads the parts of the lesson page aloud, and the interview question pages; tested with the end-to-end suite. |

Steps are still delivered strictly in numeric order.

---

## 6. Steps

Lesson lists are the plan for each step. If a list changes when its step starts, the change is recorded here first.

Until step 10 lands, coding exercises appear in lessons as practice cards (problem, examples, hints, a solution that can be revealed, and its explanation). Their solutions are still verified by the content tests. From step 10 they run in the sandbox.

---

### Step 1 · Issue #1 · Project setup and architecture

- **Branch:** `feat/001-project-foundation` (exists on the remote)
- **Status:** `COMPLETED` (merged into `main` by the owner through pull request #10, merge commit `0d4f1b3`; verified 2026-12-10)
- **Depends on:** none

<!-- issue-1:start -->
#### Objective

Set up the DSA Playground codebase so every later step starts from a working, tested, buildable base: a Vue 3 + Vite application in JavaScript with routing, state management and a test runner wired together, plus the architecture and folder layout that keep curriculum content, visualizers and UI apart.

This step delivers no lessons, no visualizers and no design system. It delivers the ground they are built on.

#### Scope

In scope:

- Vite + Vue 3 project in JavaScript using `<script setup>`, pinned to Node 24.
- Vue Router in history mode with a home route and a "page not found" route.
- Pinia registered on the app. No feature stores yet.
- Vitest, Vue Test Utils and jsdom, with the first test suites.
- An accessible app shell, a plain home page that states honestly what exists so far, and a "page not found" page.
- A small base stylesheet with provisional colour variables.
- Project documentation: `README.md` (setup, scripts, architecture, folder layout) and `IMPLEMENT.md` (the implementation tracker for all 25 steps).

Out of scope:

- Design tokens, fonts, branding and reusable UI components (#2).
- Landing page and site navigation (#3).
- Progress tracking, lessons, visualizers, the coding playground, interview mode.
- GSAP (added with the visualizer engine in #6).
- ESLint, Prettier and CI. They are not in the project's stack list and can get their own issue.

#### Implementation tasks

- [ ] `package.json` with scripts `dev` (port 5190), `build`, `preview` (port 5191), `test` (single run) and `test:watch`; `engines` and `.nvmrc` for Node 24; `package-lock.json` committed.
- [ ] Runtime dependencies limited to `vue`, `vue-router` and `pinia`. Dev dependencies limited to `vite`, `@vitejs/plugin-vue`, `vitest`, `@vue/test-utils` and `jsdom`.
- [ ] `vite.config.js`: Vue plugin, `@` alias for `src`, dev and preview ports, Vitest configuration (jsdom, `tests/unit/**/*.test.js`).
- [ ] `index.html` with `lang`, viewport and description meta, and an original SVG favicon.
- [ ] `src/main.js` creating the app with Pinia and the router.
- [ ] `src/router/`: a route table and a router factory that accepts a history object (web history in the app, memory history in tests). Pages are lazy-loaded. The tab title is set from route meta after each navigation. Scroll goes to the top on navigation and is restored on back and forward.
- [ ] `src/App.vue`: skip link, header with the product name linking home, `<main id="main">` holding the routed page. After an in-app navigation, keyboard focus moves to `<main>` so screen-reader and keyboard users land on the new page.
- [ ] `src/pages/HomePage.vue`: what DSA Playground is and what is built so far. No links or buttons to features that do not exist.
- [ ] `src/pages/NotFoundPage.vue` with a working link home.
- [ ] `src/styles/base.css`: minimal reset, readable defaults, visible focus styles, reduced-motion rule, provisional variables (paper, ink, accent).
- [ ] `vercel.json` rewrite so deep links work with history-mode routing.
- [ ] `.gitignore` for `node_modules`, `dist`, logs, and editor and OS files.
- [ ] `README.md` and `IMPLEMENT.md`.

#### Acceptance criteria

- [ ] On Node 24, `npm install` succeeds from a clean clone.
- [ ] `npm run dev` serves the app on port 5190 and `/` shows the home page.
- [ ] An unknown URL shows the "page not found" page, and its link returns home.
- [ ] The browser tab title changes with the route.
- [ ] The skip link is the first focusable element and moves focus to the main content.
- [ ] `npm test` passes.
- [ ] `npm run build` completes without errors or warnings, and `npm run preview` serves the result on port 5191, including for a deep link.
- [ ] The repository contains no TypeScript and no dependency outside the lists above.
- [ ] Nothing on screen links to or advertises a feature that does not exist yet.
- [ ] All work is on `feat/001-project-foundation`. `main` is untouched and nothing is merged.

#### Testing requirements

- Router: `/` resolves to the home route; an unknown path resolves to the not-found route; the document title follows the route; the scroll behaviour returns the saved position when there is one and the top otherwise.
- App shell: mounts with the router and Pinia; the skip link targets `<main id="main">`; the product name links home; `/` renders the home page and an unknown path renders the not-found page; focus moves to `<main>` after an in-app navigation.
- Pages: each page has exactly one `<h1>`; the not-found page links home.
- `npm run build` is run as part of validation.

#### Dependencies

None. This is the first step. It starts from `main` at `489ef57` ("first commit").
<!-- issue-1:end -->

#### Work log

**2026-12-09: implemented on `feat/001-project-foundation`.** The branch was checked out from the remote at `489ef57`, the same commit as `main`. All work is uncommitted in the working tree, because nothing is committed without an explicit request. Nothing was pushed or merged.

What was built:

- Vue 3 + Vite project in JavaScript, with Vue Router and Pinia installed and registered.
- Router factory taking the history as a parameter, two lazy-loaded routes (home and a catch-all "page not found"), tab titles from route meta, scroll behaviour.
- App shell with a skip link, a header, and a `<main>` landmark that receives focus after in-app navigation (not on first load, and not when only the hash changes).
- Home page that states plainly what exists so far, and a "page not found" page that names the missing path and links home.
- Base stylesheet with provisional variables, visible focus styles and a reduced-motion rule.
- Vitest, Vue Test Utils and jsdom, with three test suites.
- `vercel.json` rewrite, `.gitignore`, `.nvmrc`, SVG favicon, `README.md`, and this file.

Installed versions: `vue` 3.5.47, `vue-router` 5.6.1, `pinia` 4.1.0, `vite` 8.4.2, `@vitejs/plugin-vue` 6.1.1, `vitest` 5.1.2, `@vue/test-utils` 2.6.0, `jsdom` 31.0.1. `engines` is `^22.22.2 || >=24.15.0`, the range `jsdom` 31 requires.

Files added or changed:

```
.gitignore                    new
.nvmrc                        new
IMPLEMENT.md                  new
README.md                     rewritten (was a one-line title)
index.html                    new
package.json                  new
package-lock.json             new
public/favicon.svg            new
src/App.vue                   new
src/main.js                   new
src/config/site.js            new
src/pages/HomePage.vue        new
src/pages/NotFoundPage.vue    new
src/router/index.js           new
src/router/routes.js          new
src/styles/base.css           new
tests/unit/app.test.js        new
tests/unit/helpers.js         new
tests/unit/pages.test.js      new
tests/unit/router.test.js     new
tests/unit/setup.js           new
vercel.json                   new
vite.config.js                new
```

Validation results:

| Check | Result |
| --- | --- |
| `npm test` | Passed: 27 tests in 3 files. |
| `npm run build` | Passed with no errors or warnings. Main bundle 93.99 kB (36.75 kB gzipped); each page is its own chunk. |
| Clean copy: `npm ci`, `npm test`, `npm run build` on only the files that would be committed | Passed. |
| `npm run dev` on port 5190 | Served `/` and a deep link; no errors or warnings in the server log. |
| Browser check of the production build (`npm run preview`, port 5191) in Chrome | Passed: 23 of 23 checks. |
| TypeScript files or `lang="ts"` | None. |

The browser check was run with a throwaway script, not a test suite kept in the repository; the end-to-end suite is planned for step 25. It covered: the home page and its title; a deep link to an unknown path served by the app with the right heading and title; the link home; browser back; the header link; the skip link being the first Tab stop, visible when focused and moving focus to `<main>`; focus moving to `<main>` after navigation and not on first load; no horizontal scrolling at 320 px, including with a very long missing path; the favicon; and no console errors, warnings or failed requests.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| `npm install` succeeds from a clean clone on Node 24 | Met (`npm ci` on a clean copy, Node 24.18.0). |
| `npm run dev` serves the app on 5190 and `/` shows the home page | Met. |
| An unknown URL shows "page not found" and its link returns home | Met (unit test and browser check). |
| The tab title changes with the route | Met (unit test and browser check). |
| The skip link is the first focusable element and moves focus to the main content | Met (unit test and browser check). |
| `npm test` passes | Met. |
| `npm run build` has no errors or warnings; `npm run preview` serves it on 5191, including a deep link | Met. |
| No TypeScript and no dependency outside the lists | Met. |
| Nothing links to or advertises a feature that does not exist | Met (unit test asserts the home page has no links or buttons). |
| All work on `feat/001-project-foundation`; `main` untouched; nothing merged | Met. Work is uncommitted on the branch. |

Known limitations and open points:

- **Styling is provisional.** Colours and fonts are stand-ins using system fonts. Step 2 replaces them with the design system.
- **Dev-dependency advisories.** `npm audit` reports 5 moderate advisories, all in one chain used only by the test tooling: `@vue/test-utils` → `js-beautify` → `glob`, `editorconfig` → `minimatch`. None of it ships to the browser. The only fix npm offers is a downgrade to `@vue/test-utils` 2.4.11, which was not applied.
- **npm notice on install.** npm 11 prints a notice that the optional macOS file-watching package `fsevents` has an install script not listed in `allowScripts`. Install, tests and build are unaffected.
- **Deployment not exercised.** `vercel.json` is in place but no deployment was made. Deep links were verified only against Vite's dev and preview servers.
- **No linting, formatting or CI**, as scoped.
- **Issue descriptions** for #1–#9 are still empty on GitHub and have to be pasted by hand.

How the merge was to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `package.json`, `src/main.js` and `IMPLEMENT.md`) with the same content as the branch. The branch pointing at the same commit as `main` does not count, because that was already true before any work existed.

**2026-12-10: merge verified.** The owner committed the work as `702d350` and merged it through pull request #10. After `git fetch`, `702d350` is an ancestor of `origin/main` (`0d4f1b3`). A first `next` was refused earlier the same day because `origin/main` was then still at `489ef57`.

---

### Step 2 · Issue #2 · Design system and branding

- **Branch:** `feat/002-dsa-design-system` (exists on the remote, at `0d4f1b3`, the same commit as `main`)
- **Status:** `COMPLETED` (merged into `main` by the owner through pull request #11, merge commit `7a3badf`; verified 2026-12-11)
- **Depends on:** step 1

<!-- issue-2:start -->
#### Objective

Give DSA Playground its own visual identity and a set of reusable building blocks in the anti-polish raw aesthetic, so every later page is assembled from tokens and components instead of being styled from scratch.

#### Scope

In scope:

- Design tokens as CSS variables: colour, typography, spacing, borders, hard offset shadows, motion.
- Self-hosted fonts: a bold display face, a text face, a monospace for labels and code, and a handwritten face used only for annotations.
- Brand: an original wordmark and logo mark, favicon, tagline.
- Base styles and layout primitives.
- A core set of UI components.
- A `/styleguide` page that shows every token and every component state. It is the review surface for this step and the reference for later ones.
- The app shell restyled with the brand.

Out of scope:

- The landing page and site navigation (#3).
- Lesson, visualizer, playground and dashboard components. They are built in their own steps from these tokens.
- A dark theme. The palette is designed for cream paper; a dark variant can be proposed later.

Reference for the direction, not for copying: <https://www.uistyleguide.com/style/anti-polish-raw-aesthetic>.

#### Implementation tasks

- [ ] `src/styles/tokens.css`:
  - Colour: paper (warm cream) and paper tints, ink (near-black), electric orange, cobalt blue, and semantic colours for success, warning, danger and highlight. Each visualizer state (active, compared, done, discarded) gets a named token for later steps.
  - Type: a fixed size scale, with separate families for display, text, mono and handwriting.
  - Spacing scale, border widths (thick by default), hard offset shadows (no blur), radii (square or nearly square), z-index scale, durations and easings.
- [ ] Fonts installed from `@fontsource` packages and self-hosted. The chosen families are recorded in `IMPLEMENT.md`.
- [ ] `src/styles/contrast-pairs.js`: the list of every foreground and background combination the design allows, with the contrast each must reach.
- [ ] `src/styles/base.css` rebuilt on the tokens: reset, typography, links, lists, focus ring, selection colour, reduced-motion handling.
- [ ] Layout primitives: page container, stack, cluster, grid, and helpers for the deliberate offsets and overlaps of the asymmetric layouts.
- [ ] Components in `src/components/ui/`, each keyboard accessible and documented on the styleguide page:
  - `BaseButton` (primary, secondary, ghost; renders a button or a router link; disabled and pressed states)
  - `BaseCard` (bordered panel with offset shadow, optional mono label)
  - `BaseTag` (monospaced technical label)
  - `BaseCallout` (note, analogy, warning, common mistake)
  - `CodeBlock` (line numbers, highlighted lines, light JavaScript token colouring from a small in-house tokenizer, no editor dependency)
  - `BaseTabs` (arrow-key navigation, correct tab roles)
  - `ProgressBar` (with a text value)
  - `BaseDialog` (native `<dialog>`, focus returns to the opener)
  - `BaseField` (text input, select, range, with label and error text)
  - `BaseIcon` (original inline SVG icon set)
  - `AnnotationNote` (hand-drawn style arrow and note for diagrams)
- [ ] `/styleguide` route listing tokens (swatches with names and contrast ratios, type scale, spacing, shadows) and live examples of every component.
- [ ] Brand assets as SVG: wordmark, logo mark, favicon. Tagline and one-line description in `src/config/site.js`.
- [ ] App shell (header and footer) restyled. Full navigation waits for #3.

#### Acceptance criteria

- [ ] No colour, font size, spacing, border or shadow value is hard-coded in a component. Everything goes through a token.
- [ ] Every text and background pair used by the tokens meets WCAG 2.1 AA contrast (4.5:1 for body text, 3:1 for large text and UI borders).
- [ ] Fonts load from the app's own origin. No third-party font requests.
- [ ] Every component works with the keyboard and shows a visible focus state.
- [ ] `/styleguide` shows all tokens and all component states, and is usable at 320 px width.
- [ ] With reduced motion requested, no component animates.
- [ ] The look is recognisably the raw aesthetic (thick borders, hard shadows, paper, mono labels, bold type) and is not a generic dashboard look.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- Unit tests for each component: variants render, attributes and roles are correct, events fire, disabled state blocks interaction.
- Keyboard tests for `BaseTabs` (arrow keys, Home, End) and `BaseDialog` (opens, closes with Escape, restores focus).
- Tokenizer tests for `CodeBlock`: keywords, strings, numbers, comments and template literals are classified correctly, and the output text is identical to the input.
- A contrast test that reads the colour tokens and asserts the AA ratio for every declared text and background pair.
- A test that reads every `.vue` file and fails if one hard-codes a colour, a font size, a spacing value, a border or a shadow.
- A route test for `/styleguide`.

#### Dependencies

- Step 1 (#1): app, router, test setup.
- Allowed new dependencies: `@fontsource` font packages only.
<!-- issue-2:end -->

#### Work log

**2026-12-10: implemented on `feat/002-dsa-design-system`.** The branch was already at `0d4f1b3`, the same commit as `main`, with a clean working tree. All work is uncommitted in the working tree. Nothing was pushed or merged.

Changes to the issue text made when the step started (both are in the description above):

- **A fourth typeface.** The plan named three (display, text, mono). A handwritten face was added for annotations only, because the reference style is built on hand-drawn touches and the brief asks for playful annotations.
- **Two extra safeguards.** The list of allowed colour pairs (`contrast-pairs.js`) and the test that rejects hard-coded values were added so the two main acceptance criteria are enforced by tests, not by review.

What was built:

- **Tokens** (`src/styles/tokens.css`): a 14-colour palette, colour roles (surfaces, text, accents, states, focus), visualizer-state colours, code colours, four font families, a nine-step type scale, a ten-step spacing scale, borders, hard offset shadows, tilts, layers, durations and easings.
- **Typefaces**, all self-hosted from `@fontsource` packages: Bricolage Grotesque (display, with its width axis for condensed headlines), Atkinson Hyperlegible Next (text), Atkinson Hyperlegible Mono (code and labels), Shantell Sans (annotations).
- **Base styles** rebuilt on the tokens, with a light paper grain behind the content, a highlighter hover on links, one focus ring for everything, and a reduced-motion rule that stops all movement.
- **Layout helpers** (`src/styles/layout.css`): `container`, `stack`, `cluster`, `grid-auto`, `split`, `scroll-x`, and `tilt-left`, `tilt-right`, `tilt-strong`, `shift-right`, `shift-left`, `overlap-up`.
- **Eleven components** in `src/components/ui/`: `BaseButton`, `BaseCard`, `BaseTag`, `BaseCallout`, `CodeBlock`, `BaseTabs`, `ProgressBar`, `BaseDialog`, `BaseField`, `BaseIcon` (24 original icons), `AnnotationNote`.
- **A JavaScript tokenizer** (`src/utils/highlight.js`) for colouring code samples, including the code inside template-literal expressions.
- **Brand**: a logo mark (D, S and A in three array cells, with optional index numbers), a wordmark, a version of both for dark surfaces, and a new favicon.
- **`/styleguide`**: six sections (brand, colour, type, space and motion, layout, components) generated from the real token file, with every component live and a table of all 60 allowed colour pairs with measured contrast.
- **App shell**: restyled header with the wordmark, a new footer linking to the styleguide, and restyled home and "page not found" pages.

Decisions worth knowing for later steps:

- **Colour roles, not raw colours.** Components use `--surface-*`, `--text-*`, `--accent` and so on. Coloured surfaces re-point `--text-link` and `--focus` so links and focus rings stay readable on them.
- **A new colour combination must be listed first.** Add it to `src/styles/contrast-pairs.js`; the contrast test then measures it.
- **Bright fills always sit inside an ink border.** Orange, green, red and yellow are too light to mark an edge against paper on their own.
- **Font-size tokens are named `--font-size-*`**, so they cannot be confused with the text-colour roles (`--text`, `--text-soft`).
- **Vitest keeps stylesheets** (`css: true` in `vite.config.js`), because the token tests and the styleguide read the real text of `tokens.css`.
- **jsdom has no `<dialog>` methods.** `tests/unit/setup.js` provides stand-ins for `showModal()` and `close()`. Focus trapping, the inert page and Escape were verified in Chrome.

Files added:

```
src/styles/tokens.css
src/styles/layout.css
src/styles/contrast-pairs.js
src/styles/index.js
src/utils/tokens.js
src/utils/contrast.js
src/utils/highlight.js
src/components/ui/AnnotationNote.vue
src/components/ui/BaseButton.vue
src/components/ui/BaseCallout.vue
src/components/ui/BaseCard.vue
src/components/ui/BaseDialog.vue
src/components/ui/BaseField.vue
src/components/ui/BaseIcon.vue
src/components/ui/BaseTabs.vue
src/components/ui/BaseTag.vue
src/components/ui/CodeBlock.vue
src/components/ui/ProgressBar.vue
src/components/ui/callouts.js
src/components/ui/icons.js
src/components/brand/BrandMark.vue
src/components/brand/BrandWordmark.vue
src/components/layout/SiteHeader.vue
src/components/layout/SiteFooter.vue
src/pages/StyleguidePage.vue
src/pages/styleguide/designTokens.js
src/pages/styleguide/SectionBrand.vue
src/pages/styleguide/SectionColour.vue
src/pages/styleguide/SectionComponents.vue
src/pages/styleguide/SectionLayout.vue
src/pages/styleguide/SectionSpace.vue
src/pages/styleguide/SectionType.vue
src/pages/styleguide/StyleguideSection.vue
src/pages/styleguide/StyleguideSpecimen.vue
tests/unit/brand.test.js
tests/unit/contrast.test.js
tests/unit/highlight.test.js
tests/unit/no-raw-values.test.js
tests/unit/styleguide.test.js
tests/unit/tokens.test.js
tests/unit/ui/BaseButton.test.js
tests/unit/ui/BaseDialog.test.js
tests/unit/ui/BaseField.test.js
tests/unit/ui/BaseTabs.test.js
tests/unit/ui/CodeBlock.test.js
tests/unit/ui/display.test.js
```

Files changed:

```
IMPLEMENT.md                  status, GitHub state, numbering, this work log
README.md                     design system section, layout
index.html                    theme colour
package.json                  four font packages
package-lock.json
public/favicon.svg            new mark
src/App.vue                   header and footer components, tokens
src/config/site.js            description
src/main.js                   loads src/styles
src/pages/HomePage.vue        restyled, links to the styleguide
src/pages/NotFoundPage.vue    restyled
src/router/routes.js          /styleguide
src/styles/base.css           rebuilt on tokens
tests/unit/app.test.js        footer, brand name, link checks
tests/unit/helpers.js         accessibleText, brokenLinks
tests/unit/pages.test.js
tests/unit/router.test.js     /styleguide
tests/unit/setup.js           dialog stand-ins
vite.config.js                keeps stylesheets in tests
```

Validation results:

| Check | Result |
| --- | --- |
| `npm test` | Passed: 412 tests in 15 files. |
| `npm run build` | Passed with no errors or warnings. Main bundle 98.4 kB; the styleguide is its own 47.8 kB chunk. |
| Clean copy: `npm ci`, `npm test`, `npm run build` on only the files that would be committed | Passed. |
| `npm run dev` on port 5190 | Served `/` and `/styleguide`; no errors or warnings in the server log. |
| Browser check of the production build in Chrome | Passed: 52 of 52 checks. |
| Accessibility scan (axe, WCAG 2.1 A and AA) in Chrome | No violations on the home page, the "page not found" page, and the styleguide (as loaded, with the dialog open, with the contrast table open, and at 320 px). |
| TypeScript files or `lang="ts"` | None. |

The browser check and the accessibility scan were run with throwaway scripts that borrow Playwright and axe from another project on the same machine. They are not part of this repository; the end-to-end suite is planned for step 25. The check covered: all three pages and their titles; all four typefaces loading and being used where intended; every network request staying on the app's own origin; in-page links; a focus ring on each of the 38 tab stops of the styleguide; arrow keys, Home and End on the tabs; the dialog opening as a modal, holding focus, closing on Escape and on a backdrop click, and returning focus to its opener; the slider driving the progress bars; the field error; stepped easing on buttons; nothing animating under reduced motion; and no horizontal scrolling at 320, 375 and 768 px.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| No colour, font size, spacing, border or shadow hard-coded in a component | Met. Enforced by `tests/unit/no-raw-values.test.js` over all 27 `.vue` files; the test also proves it rejects each kind of hard-coded value. |
| Every text and background pair meets WCAG 2.1 AA | Met. All 60 listed pairs pass in `tests/unit/tokens.test.js`, and axe found no contrast failure in Chrome. |
| Fonts load from the app's own origin | Met. No request left the app's origin in the browser check. |
| Every component works with the keyboard and shows focus | Met (unit tests for tabs, dialog and fields; browser check of all tab stops). |
| `/styleguide` shows all tokens and component states and works at 320 px | Met. |
| With reduced motion requested, nothing animates | Met (browser check with reduced motion emulated). |
| Recognisably the raw aesthetic, not a generic dashboard | Met in my judgement; this one is for the owner to confirm by looking at `/styleguide`. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **Font weight on first load.** The three typefaces used on every page total about 127 kB, and the handwritten face adds 77 kB on pages that show an annotation. Text is shown in a fallback font until they arrive. Trimming or preloading is a job for step 25.
- **Colouring covers JavaScript only.** Code in any other language is shown uncoloured. A Python tokenizer can be added beside the JavaScript one when Python examples arrive.
- **The code colouring is not a parser.** It classifies tokens well enough for teaching samples and is tested for never changing the text, but unusual code may be coloured imperfectly.
- **No dark theme**, as scoped.
- **The home page is still a stand-in.** It is restyled and links to the styleguide; the real landing page is step 3.
- **Dev-dependency advisories** are unchanged from step 1: 5 moderate, all under `@vue/test-utils`, none shipped to the browser.
- **Issue descriptions** for #1–#9 are still empty on GitHub.

How the merge was to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/styles/tokens.css` and `src/pages/StyleguidePage.vue`).

**2026-12-11: merge verified.** The owner committed the work as `6542944` (64 files) and merged it through pull request #11. After `git fetch`, `6542944` is an ancestor of `origin/main` (`7a3badf`) and the step's files are present there. One file was left out of that commit: `IMPLEMENT.md`. Its step 2 update stayed uncommitted in the working tree and is carried into step 3.

---

### Step 3 · Issue #3 · Landing page and navigation

- **Branch:** `feat/003-landing-page`
- **Status:** `COMPLETED` (merged into `main` through pull request #12, verified 2026-12-11)
- **Depends on:** step 2

<!-- issue-3:start -->
#### Objective

Build the front door of DSA Playground: a landing page that explains what the product is and how it teaches, global navigation that works on every screen size, and a curriculum map that shows the whole learning path honestly, including what is not built yet.

#### Scope

In scope:

- Global header navigation, mobile menu and footer.
- Landing page at `/`.
- Curriculum outline data and the curriculum map page at `/learn`.
- Per-route titles and descriptions.

Out of scope:

- The dashboard (#4) and lesson pages (#5). Navigation items for them are added in their own steps.
- Live visualizers on the landing page. The engine arrives in #6; a live demo is added to the landing page in #8.
- Sign-in, accounts or any back end.

#### Implementation tasks

- [ ] `src/router/navigation.js`: one list of navigation items, each tied to a named route. The header, the mobile menu and the footer all read from it. An item is added only when its route exists.
- [ ] Header: wordmark linking home, primary navigation, `aria-current="page"` on the current item.
- [ ] Mobile menu: a disclosure button with `aria-expanded`, focus moves into the menu when it opens, Escape closes it and returns focus to the button, and navigating, tabbing away or pressing anywhere outside closes it.
- [ ] Footer: short description, navigation, link to the styleguide, link to the source repository.
- [ ] `src/content/curriculum.js`: the full list of curriculum modules as pure data. Each has an id, title, one-line plain-language summary, everyday-analogy hook, level (beginner, intermediate, advanced), order and a lessons array that is empty until the module is built. The modules cover every topic in the master brief, from programming foundations to competitive programming fundamentals.
- [ ] Landing page sections:
  - Hero: what DSA Playground is, who it is for, primary action leading to `/learn`.
  - How you learn: the Learn → Experiment → Understand loop, with original annotated illustrations.
  - What you will learn: the curriculum by level, from the outline data.
  - What makes it different: real algorithm execution, plain-language teaching, interview preparation. Only claims that are true of the finished product, and a clear "being built" marker where a feature is not live yet.
  - Where the build is: a plain list of what is ready today and what is not.
- [ ] `/learn`: curriculum map grouped by level. A module without lessons is clearly marked as not built yet and is not a link.
- [ ] Original SVG illustrations in `src/components/figures/`, each with a text alternative.
- [ ] Motion with CSS only, switched off under reduced motion.
- [ ] Route meta: title and description for every route.

#### Acceptance criteria

- [ ] Every navigation item and every link on the landing page and curriculum map leads to a page that exists. Nothing is a dead link.
- [ ] The header, mobile menu and footer work from 320 px to wide desktop without horizontal scrolling.
- [ ] The mobile menu is fully usable with the keyboard and announces its open and closed state.
- [ ] The current page is marked in the navigation.
- [ ] The curriculum map lists every module in the outline, and unbuilt modules are plainly marked.
- [ ] The landing page explains the product to someone who has never programmed, without unexplained jargon.
- [ ] The landing page follows the design system and uses asymmetric, editorial layout, not a standard marketing template.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- Navigation config: every item resolves to a registered route.
- Header: renders the items, marks the current route.
- Mobile menu: opens, closes, Escape, focus return, closes after navigation, closes on a press outside.
- Illustrations: each is one labelled image, and its description mentions every word and number drawn in it.
- Curriculum data: ids unique, order values unique, required fields present, every brief topic covered by a module.
- Curriculum map: renders every module; unbuilt modules are not links.
- Link check: every router link rendered by the landing page and the curriculum map resolves to a registered route that is not the not-found route.
- Route tests for `/` and `/learn`.

#### Dependencies

- Step 2 (#2): tokens, components, brand.
<!-- issue-3:end -->

#### Work log

**2026-12-11: implemented on `feat/003-landing-page`.** On `next`, the branch was at `0d4f1b3` with no commits of its own, one merge behind `main`. It was fast-forwarded to `7a3badf` with `git merge --ff-only origin/main`. The working tree held one uncommitted change at that point, this tracker (see "GitHub state" above); it was left untouched by the fast-forward and checked afterwards against a copy taken beforehand. All step 3 work is uncommitted in the working tree. Nothing was pushed or merged.

Changes to the issue text made when the step started (all are in the description above):

- **The "page not found" page** was already restyled in step 2, so that item was removed from the scope.
- **A fifth landing section**, "Where the build is", was added: a plain list of what is ready and what is not.
- **The menu also closes on a press outside it**, in addition to Escape, tabbing away and following a link.
- **A test for the illustrations** was added to the testing requirements.

What was built:

- **Curriculum data** (`src/content/curriculum.js`): 32 topics in teaching order across three levels (10 beginner, 12 intermediate, 10 advanced). Each has a stable id, a title, a one-sentence summary written for a beginner, an everyday picture, the brief topics it covers and an empty `lessons` list. The file imports nothing. It also lists the 32 topics from the master brief, and a test confirms every one is taught by a module.
- **Navigation** (`src/router/navigation.js`): one list that feeds the header, the small-screen menu and the footer.
- **Header** with the wordmark, the main navigation and `aria-current` on the current page. Below 40rem the links fold behind a Menu button.
- **Small-screen menu**: the button reports open or closed, opening moves the keyboard to the first link, Escape closes it and returns focus to the button, and it closes when a link is followed, when the keyboard leaves it, or when anything outside it is pressed. While closed, its links are removed from the page for everyone, including keyboard and screen-reader users.
- **Footer** with the wordmark, the tagline, the navigation, a link to the styleguide and a link to the source repository.
- **Landing page** at `/`: a hero that explains the words "data structure" and "algorithm" before using them; "Three moves, every lesson" (Learn, Experiment, Understand); "From zero to interview-ready" (the three levels, each introduced through everyday pictures); "Why this one?"; and "Where the build is". Every feature that is not live carries a "Being built" tag.
- **Curriculum map** at `/learn`: every topic under its level, numbered 01 to 32, with its summary and everyday picture. A topic without lessons is drawn in dashed outline, tagged "Not built yet" and is not a link. A built topic would show its lesson count.
- **Four original illustrations** (`src/components/figures/`): the hero's row of lockers, and one each for Learn, Experiment and Understand. Each is a single labelled image whose description covers everything written in the picture.
- **Page titles and descriptions**: every route has both, and the router updates the description tag on navigation.
- **Motion**: one CSS animation (the marker in the hero drops into place in steps). It is off under reduced motion.

Decisions worth knowing for later steps:

- **To make a topic live**, put lesson ids in its `lessons` array in `curriculum.js`. The map and the landing page pick it up; no numbers on screen are typed by hand. Step 5 adds the lesson route and turns built topics on the map into links.
- **Module ids are permanent.** They will appear in addresses and in saved progress.
- **To add a page to the menu**, add one entry to `navigation.js` after its route exists.
- **`order` is not stored.** It is the module's position in the list, so reordering the curriculum means moving an entry.
- **Illustrations take their colours from `src/styles/figures.css`**, which uses the visualizer-state tokens, so orange and green mean the same in a drawing as they will in a live visualizer.
- **The live array demo on the landing page is still planned for step 8**, when the visualizer engine and array view exist. Until then the hero shows a static figure.

Files added:

```
src/content/curriculum.js
src/router/navigation.js
src/pages/CurriculumPage.vue
src/components/figures/FigureLockers.vue
src/components/figures/FigureLearn.vue
src/components/figures/FigureExperiment.vue
src/components/figures/FigureUnderstand.vue
src/styles/figures.css
tests/unit/curriculum.test.js
tests/unit/curriculum-page.built.test.js
tests/unit/figures.test.js
tests/unit/navigation.test.js
```

Files changed:

```
IMPLEMENT.md                             steps 2 and 3: status, GitHub state, work logs
README.md                                curriculum and navigation section, layout
src/components/layout/SiteHeader.vue     navigation and the small-screen menu
src/components/layout/SiteFooter.vue     navigation, source link, wordmark
src/config/site.js                       repository address
src/pages/HomePage.vue                   the landing page
src/router/index.js                      page descriptions
src/router/routes.js                     /learn, a description per route
src/styles/index.js                      loads figures.css
src/styles/layout.css                    shift helpers collapse on narrow screens
tests/unit/app.test.js                   new pages, header and footer navigation
tests/unit/no-raw-values.test.js         a border may use currentColor
tests/unit/pages.test.js                 landing page and curriculum map
tests/unit/router.test.js                /learn, descriptions
```

No dependency was added or changed.

Validation results:

| Check | Result |
| --- | --- |
| `npm test` | Passed: 606 tests in 19 files. |
| `npm run build` | Passed with no errors or warnings. Main bundle 102.8 kB; the landing page is a 13.4 kB chunk and the curriculum map a 3.1 kB chunk. |
| Clean copy: `npm ci`, `npm test`, `npm run build` on only the files that would be committed | Passed. |
| `npm run dev` on port 5190 | Served `/` and `/learn`; no errors or warnings in the server log. |
| Browser check of the production build in Chrome | Passed: 70 of 70 checks. |
| Accessibility scan (axe, WCAG 2.1 A and AA) in Chrome | No violations on the landing page (desktop, 320 px, and on a phone with the menu open), the curriculum map (desktop and phone) and the "page not found" page. |
| TypeScript files or `lang="ts"` | None. |

The browser check and the accessibility scan were run with throwaway scripts that borrow Playwright and axe from another project on the same machine; they are not part of this repository. The check covered: titles, headings and descriptions of every page; header links, the current-page mark and focus moving to the new page; browser back; in-page links on both pages; a crawl from the landing page confirming every internal link leads to a real page; the footer links; a focus ring on every tab stop of both pages; the small-screen menu by keyboard (Tab to the button, Enter, focus on the first link, Escape, tabbing out) and by touch (tap to open, tap to close, tap a link, tap outside); no horizontal scrolling at 320, 375, 768 and 1024 px; nothing moving under reduced motion; and every request staying on the app's own origin.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| Every navigation item and every link leads to a page that exists | Met (unit tests resolve every link; the browser crawl found no dead link). |
| Header, mobile menu and footer work from 320 px to wide desktop without horizontal scrolling | Met. |
| The mobile menu is fully usable with the keyboard and announces its state | Met (unit tests and the browser check). |
| The current page is marked in the navigation | Met. |
| The curriculum map lists every module, and unbuilt modules are plainly marked | Met: all 32 listed, all 32 marked "Not built yet", none a link. |
| The landing page explains the product to someone who has never programmed, without unexplained jargon | Met in my judgement: "data structure" and "algorithm" are defined in the hero, and topics are introduced by an everyday picture before their name. For the owner to confirm by reading it. |
| The landing page follows the design system and uses asymmetric, editorial layout | Met in my judgement; for the owner to confirm by looking. The test for hard-coded values passes on all 32 `.vue` files. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **Nothing to learn yet.** The landing page describes the finished product and says so; every topic on the map is "Not built yet". The first lessons arrive in step 5.
- **The hero picture is static.** The live demo is planned for step 8.
- **Menu tests run with the button forced visible.** The test browser has a wide window, where the stylesheet hides the Menu button, so the unit tests show it by hand. The real narrow layout was verified in Chrome at 360 px.
- **The footer links to the GitHub repository.** That address is in `src/config/site.js`; change or remove it there if the repository should not be linked.
- **No social preview image or search-engine extras** beyond a title and description per page. Those are part of step 25.
- **Dev-dependency advisories** are unchanged: 5 moderate, all under `@vue/test-utils`, none shipped to the browser.
- **Issue descriptions** for #1–#9 are still empty on GitHub.

How the merge was to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/content/curriculum.js` and `src/pages/CurriculumPage.vue`), and `IMPLEMENT.md` on `main` should show step 3.

**2026-12-11: merge verified.** The owner committed the work as `0c124c8`, this tracker included, and merged it through pull request #12. After `git fetch`, `origin/main` is at `4a0728a`, `0c124c8` is an ancestor of it, and the step's files are present there.

---

### Step 4 · Issue #4 · Learning dashboard and progress

- **Branch:** `feat/004-learning-dashboard`
- **Status:** `COMPLETED` (merged into `main` through pull request #13, verified 2026-12-11)
- **Depends on:** step 3

<!-- issue-4:start -->
#### Objective

Record what a learner really does and show it back to them: a persistent progress store and a dashboard whose every number is derived from recorded activity. With no activity, the dashboard shows honest empty states, never sample data.

#### Scope

In scope:

- A storage service over `localStorage`.
- A Pinia progress store: lesson visits and completions, exercise attempts and completions, quiz scores, bookmarks, recently visited lessons, learning streak, and a first weak-topic calculation.
- The dashboard page at `/dashboard`, added to the navigation.
- Reset of all progress, behind a confirmation.
- The shape of a lesson entry in the curriculum (`{ id, title }`), because the store and the dashboard need to name lessons.

Out of scope:

- The lesson pages that produce the activity (#5 and #6). This step builds and tests the store through its actions; later steps call them.
- Interview performance (#22, #23) and the spaced revision queue (#24). The store is shaped so they can be added without a rewrite.
- Accounts and cloud sync.

#### Implementation tasks

- [ ] `src/services/storage.js`: keys namespaced with `dsa:`; saved data wrapped with a schema version; a read reports whether the data was empty, fine, migrated or unreadable, and never throws; quota and private-mode failures fall back to in-memory storage and tell the caller, so the UI can say so; a migration hook for future versions; a way to hear about changes made in another tab.
- [ ] `src/utils/days.js` and `src/utils/streak.js`: pure functions for local calendar days and for the current and longest streak, with "today" passed in so they can be tested. A streak is alive if the last active day is today or yesterday.
- [ ] `src/utils/progress.js`: the shape of saved progress, a cleaner that turns anything read from storage into well-formed progress, and pure functions for every figure the dashboard shows.
- [ ] `src/stores/progress.js`:
  - State: lessons (first visit, last visit, completion time), exercises (attempts, completion time), quizzes (best score, last score, attempts, time), bookmarks, active days.
  - Actions: `visitLesson`, `completeLesson`, `uncompleteLesson`, `attemptExercise`, `completeExercise`, `recordQuiz`, `toggleBookmark`, `reset`. An action is refused when its lesson is not in the curriculum.
  - Getters: lesson totals, per-module progress against the lessons that exist in the curriculum, current and longest streak, the last 14 days of activity, recent lessons (most recent first, capped), bookmarks, quiz results and summary, weak topics (modules whose latest quiz results average below a stated threshold), and the lesson to continue with.
  - Persists after every action, loads on first use, and stays in step across browser tabs.
- [ ] `src/content/curriculum.js`: a lesson entry is `{ id, title }`; lesson ids are unique across the curriculum.
- [ ] `/dashboard`:
  - Continue where you left off.
  - Overall progress and progress per module.
  - Streak, with the rule explained in plain words and the last 14 days drawn day by day.
  - Recently visited lessons, bookmarks, quiz scores, weak topics.
  - Empty states that say what will appear and point to `/learn`.
  - A notice when progress cannot be saved on this device, and another when saved progress could not be read.
  - Reset progress, with a confirmation dialog. Damaged saved data can be erased the same way.
- [ ] `EmptyState` component, with an example on the styleguide.
- [ ] Dashboard added to the navigation config.

#### Acceptance criteria

- [ ] With no recorded activity, the dashboard shows zeros and empty states. No sample or seeded data exists anywhere in the build.
- [ ] Every number on the dashboard changes only through a store action and matches the stored data.
- [ ] Progress survives a reload and a browser restart.
- [ ] Corrupt saved data does not break the app, is reported to the learner, and can be erased.
- [ ] When storage is unavailable, the app still works for the session and says that progress will not be saved.
- [ ] Totals count only lessons that exist in the curriculum, so progress never shows against content that is not built.
- [ ] Reset clears everything after confirmation and cannot be triggered by accident.
- [ ] The dashboard follows the design system and does not look like a generic analytics dashboard.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- Storage service: round trip, namespacing, version mismatch, corrupt JSON, write failure fallback, changes from another tab.
- Streak: empty history, single day, consecutive days, a gap, duplicate entries for one day, last activity yesterday (alive) and two days ago (broken), month and year boundaries, leap years, daylight-saving changes.
- Progress functions: cleaning of damaged data; every figure, including the recent-lessons cap and ordering; lessons outside the curriculum never counted.
- Store: every action and getter, bookmark toggle, quiz best and last, persistence round trip, reset, two tabs, storage failure, and every figure recalculated after a change.
- Dashboard: empty state; populated state driven through store actions shows the right numbers; reset flow with confirmation and cancel.
- Route test for `/dashboard` and the navigation item.

#### Dependencies

- Step 3 (#3): navigation and the curriculum outline.
<!-- issue-4:end -->

#### Work log

**2026-12-11: implemented on `feat/004-learning-dashboard`.** On `next`, step 3 was verified as merged (pull request #12, `main` at `4a0728a`). The working tree was clean and the branch was already level with `main`, so nothing had to be fast-forwarded. All step 4 work is uncommitted in the working tree. Nothing was pushed or merged.

Changes to the issue text made during the step (all are in the description above):

- **Recent lessons are worked out, not stored.** The list is sorted from each lesson's last-visit time. Keeping a second stored list would let the two disagree.
- **`attemptExercise` was added** beside `completeExercise`, because the state records attempts and a failed try has to be recordable.
- **The pure logic moved into `src/utils/progress.js`**, so the store stays thin and every figure can be tested without a store.
- **The lesson entry shape (`{ id, title }`) is fixed here**, one step earlier than planned, because the dashboard has to name lessons.
- **An `EmptyState` component** joined the design system.
- **Damaged saved data is reported and can be erased.** Found while checking in the browser: with no lessons to record against, the "could not be read" warning could otherwise never be cleared.

What was built:

- **Storage service** (`src/services/storage.js`): every key starts with `dsa:`; every value is saved as `{ version, data }`; a read returns a status (`empty`, `ok`, `migrated`, `unreadable`) and never throws; when the device refuses a write the value is kept in memory for the tab and `write` returns `false`; `subscribe` reports changes made in another tab.
- **Day and streak helpers** (`src/utils/days.js`, `src/utils/streak.js`): local calendar days as `YYYY-MM-DD`, whole-day arithmetic that daylight-saving changes cannot disturb, and the current and longest streak with "today" passed in.
- **Progress logic** (`src/utils/progress.js`): the saved shape, a cleaner that keeps the well-formed parts of whatever was read and drops the rest, and one pure function per figure: lesson totals, progress per topic, recent lessons, bookmarks, exercise totals, quiz results and summary, weak topics, and the lesson to continue with.
- **Progress store** (`src/stores/progress.js`): eight actions, each refused for a lesson that is not in the curriculum; saves after every action; loads on first use; reloads when another tab saves, without writing back.
- **Dashboard** at `/dashboard`, in the header, the small-screen menu and the footer:
  - **Continue**: start, resume, next or "every lesson is finished", or "nothing to continue yet" while no lessons exist.
  - **Streak**: days in a row, the longest run, one sentence on where it stands today, the last 14 days as a strip of boxes, and the counting rule in plain words.
  - **Lessons**: finished out of those that exist, with a bar overall and a bar per topic that has lessons.
  - **Recently opened** and **Bookmarks**: lists with the topic, the day in words, and a "Finished" tag.
  - **Quiz scores**: latest score, best score and tries per lesson, and **Topics to practise** with its 70% rule stated.
  - **Start over**: says what is stored, asks for confirmation in a dialog, erases, and says that it did.
  - **Notices**: why everything is zero (while no lessons exist), progress cannot be saved, saved progress could not be read.
- **`EmptyState`** (`src/components/ui/EmptyState.vue`) with an example on the styleguide.
- **Lesson link helper** (`src/composables/lessonLink.js`): gives a lesson's location, or nothing while lesson pages do not exist.

What the dashboard shows today: the curriculum has no lessons, so the store refuses every recording and the page shows honest zeros, four empty states and a note explaining why. The populated state was built and tested against a five-lesson stand-in curriculum (`tests/unit/fixtures/curriculum.js`).

Two defects found and fixed along the way:

- **Figures did not update after a change.** A lookup written with `Object.hasOwn` is invisible to Vue's change tracking, so a figure read once kept its old value. `recordOf` in `src/utils/progress.js` now checks with `in` first. Thirteen regression tests read each figure, change the data and read it again; they fail without the fix.
- **Words ran together.** Two pieces of text side by side in a flex row ("0" and "lessons finished") had no space between them in the page text, so they would be read out and copied as "0lessons". Fixed in the new components, and in three places from step 3 that had the same fault (`HomePage.vue` twice, `CurriculumPage.vue` once).

Decisions worth knowing for later steps:

- **Step 5 records activity by calling the store.** `visitLesson(id)` when a lesson page opens, `completeLesson(id)` and `uncompleteLesson(id)` for "mark complete", `toggleBookmark(id)` for the bookmark button, with `isCompleted(id)` and `isBookmarked(id)` for their state. Step 6 calls `recordQuiz(id, { correct, total })`. Step 11 calls `attemptExercise` and `completeExercise`.
- **Step 5 must name its route `lesson` with the parameter `lessonId`.** The dashboard then links to lessons without being touched.
- **Step 5 must update `tests/unit/dashboard.test.js`.** It asserts the dashboard against a curriculum with no lessons, and says so in its first test.
- **To change what is saved**, raise `PROGRESS_VERSION` and add a function to `migrations` in `src/utils/progress.js`.
- **Progress on a lesson that leaves the curriculum** stays on the device but is never counted or listed. It is included in what "Start over" says is stored, and erased with the rest.
- **Exercise totals are counts only.** The curriculum does not list exercises, so the dashboard says "3 exercises solved", not "3 of 12".

Files added:

```
src/services/storage.js
src/stores/progress.js
src/utils/days.js
src/utils/streak.js
src/utils/progress.js
src/utils/words.js
src/composables/lessonLink.js
src/pages/DashboardPage.vue
src/components/dashboard/ContinueCard.vue
src/components/dashboard/StreakCard.vue
src/components/dashboard/LessonList.vue
src/components/dashboard/LessonRef.vue
src/components/dashboard/ResetProgress.vue
src/components/ui/EmptyState.vue
tests/unit/fixtures/curriculum.js
tests/unit/storage.test.js
tests/unit/days.test.js
tests/unit/streak.test.js
tests/unit/words.test.js
tests/unit/progress-data.test.js
tests/unit/progress-store.test.js
tests/unit/dashboard.test.js
tests/unit/dashboard.populated.test.js
```

Files changed:

```
IMPLEMENT.md                                 step 3 completed, step 4 work log, architecture notes
README.md                                    progress and dashboard section, layout
src/content/curriculum.js                    lesson entries are { id, title } and frozen
src/router/routes.js                         /dashboard
src/router/navigation.js                     Dashboard entry
src/pages/HomePage.vue                       dashboard listed as ready; two missing spaces
src/pages/CurriculumPage.vue                 one missing space
src/pages/styleguide/SectionComponents.vue   EmptyState example
tests/unit/app.test.js                       /dashboard
tests/unit/router.test.js                    /dashboard, its title and description
tests/unit/navigation.test.js                Dashboard entry and current-page mark
tests/unit/pages.test.js                     status list, spaces between words
tests/unit/curriculum.test.js                lesson entry rules
tests/unit/curriculum-page.built.test.js     lesson entries as { id, title }
tests/unit/styleguide.test.js                EmptyState
tests/unit/ui/display.test.js                EmptyState
```

No dependency was added or changed.

Validation results:

| Check | Result |
| --- | --- |
| `npm test` | Passed: 1006 tests in 27 files (606 in 19 before this step). |
| `npm run build` | Passed with no errors or warnings. Main bundle 109.7 kB; the dashboard is a 25.6 kB chunk loaded on demand. |
| Clean copy: `npm ci`, `npm test`, `npm run build` on only the files that would be committed | Passed. |
| `npm run dev` on port 5190 | Served `/dashboard` and its modules; no errors or warnings in the server log. |
| Browser check in Chrome | Passed: 100 of 100 checks, plus 8 of 8 in a second script. |
| Accessibility scan (axe, WCAG 2.1 A and AA) in Chrome | No violations in any of 11 states (listed below). |
| TypeScript files or `lang="ts"` | None. |

The browser checks and the accessibility scan were run with throwaway scripts that borrow Playwright and axe from another project on the same machine; they are not part of this repository. They ran against two builds:

- **The real production build**, where no lessons exist: titles and description; the header link, current-page mark and focus moving to the page; zeros and empty states; nothing stored by opening the page; every recording refused; every link leading to the curriculum; a focus ring on all 13 tab stops; no sideways scrolling at 320, 375, 768, 1024 and 1440 px; the phone menu listing the dashboard; the header fitting on one line at 641, 660, 700 and 800 px; the warning when storage is blocked and when `localStorage` cannot be touched at all; damaged data reported, erased and staying gone.
- **A throwaway build with the five-lesson stand-in curriculum**, built outside the repository, with the store driven as lesson pages will drive it: figures updating without a reload; bars drawn to the right length; saving under `dsa:progress` only; the page reading the same after a reload and after closing and reopening the whole browser; two tabs keeping each other up to date in both directions without overwriting each other; the erase dialog (a real modal, focus kept inside, Escape, "Keep my progress" and a click outside all erasing nothing, confirmation erasing everything, focus moving to the message, the other tab emptying); the quiz table scrolling inside its own region by keyboard at 320 px; progress bars not animating under reduced motion.

Accessibility scans covered: the real dashboard on desktop, at 320 px, on a phone with the menu open, and with the storage warning; the stand-in dashboard before any activity, with activity on desktop and at 320 px, with the erase dialog open, and just after erasing.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| With no recorded activity, the dashboard shows zeros and empty states; no sample or seeded data exists anywhere in the build | Met. A new store is empty and writes nothing; the only lesson data in `src/` is the real curriculum, which has none. The stand-in curriculum lives under `tests/` and is not part of the build. |
| Every number changes only through a store action and matches the stored data | Met. The saved data is private to the store; every figure is a pure function of it; tests compare figures with what is saved. |
| Progress survives a reload and a browser restart | Met (unit tests; reload and full browser restart checked in Chrome). |
| Corrupt saved data does not break the app, is reported and can be erased | Met. |
| When storage is unavailable, the app still works for the session and says that progress will not be saved | Met, for a full or blocked store and for a browser that refuses access to `localStorage` altogether. |
| Totals count only lessons that exist in the curriculum | Met. Actions refuse unknown lessons, and saved progress on a lesson that has left the curriculum is never counted. |
| Reset clears everything after confirmation and cannot be triggered by accident | Met. Two deliberate presses are needed, the dialog does not put focus on the erase button, and every way of dismissing it erases nothing. |
| The dashboard follows the design system and does not look like a generic analytics dashboard | Met in my judgement; for the owner to confirm by looking. The test for hard-coded values passes on all 39 `.vue` files. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **The dashboard is empty in the real app, and stays empty until step 5.** No lessons exist, so nothing can be recorded. This is the honest state, and the page says so.
- **The populated dashboard has never run against real lessons.** It was tested with a stand-in curriculum, in unit tests and in a throwaway browser build. Step 5 is the first time real lessons drive it.
- **Lesson names on the dashboard are plain text** until step 5 adds the lesson route.
- **Progress stays on one device and one browser.** There is no account and no sync, by design in this step.
- **The storage warnings appear on the dashboard only.** When lesson pages arrive, a learner whose progress cannot be saved should be told there too. Noted for step 5.
- **The streak counts finishing things, not opening pages.** A learner who only reads on a given day gets no streak day. This is a deliberate rule, stated on the page; say so if you want opening a lesson to count.
- **Two changes reach outside the dashboard**: the three missing spaces in step 3 pages, and "The dashboard" added to the landing page's list of what is ready.
- **Dev-dependency advisories** are unchanged: 5 moderate, all under `@vue/test-utils`, none shipped to the browser.
- **Issue descriptions** for #1–#9 are still empty on GitHub. The description for #4 above was revised in this step.

How the merge was to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/stores/progress.js` and `src/pages/DashboardPage.vue`), and `IMPLEMENT.md` on `main` should show step 4.

**2026-12-11: merge verified.** The owner committed the work as `527bbb0`, this tracker included, and merged it through pull request #13. After `git fetch`, `origin/main` is at `cdc4e44`, `527bbb0` is an ancestor of it, and the step's files are present there.

---

### Step 5 · Issue #5 · Curriculum and lesson engine

- **Branch:** `feat/005-curriculum-engine`
- **Status:** `COMPLETED` (merged into `main` through pull request #14, verified 2026-12-11)
- **Depends on:** step 4

<!-- issue-5:start -->
#### Objective

Build the engine that turns lesson data into lesson pages: a lesson format that covers the full teaching structure, a validator that keeps content honest, a loader, the lesson page itself, and the first complete module (programming foundations) written to the standard every later lesson must meet.

#### Scope

In scope:

- Lesson schema, validator and content test suite.
- Curriculum data extended with lessons; lazy loading of lesson modules.
- Lesson route and lesson page with all reading sections.
- Progress integration: visit, bookmark, mark complete.
- The "Programming foundations" module.

Out of scope:

- The animated demonstration, the interactive experiment and the quiz. Their data fields are defined here, but the visualizer engine and the quiz engine are built in #6.
- Running exercise code in the browser (#11). Exercises appear as practice cards with hints and a solution that can be revealed.
- Topics beyond programming foundations.

#### Implementation tasks

- [ ] `src/content/schema.js` describing a lesson: `id`, `module`, `title`, `summary` (one sentence), `terms` (each new word with its plain meaning), `intro`, `why`, `analogy`, `beginner`, `technical`, `figures`, `walkthrough` (code, a note for every line that does something, and what it prints), `complexity` (time in the best, typical and worst case, space, and plain-language reasons), `prosCons`, `mistakes`, `applications`, `interview`, `exercises`, `takeaways` (the summary) and `related`. `demo`, `experiment` and `quiz` are named as parts that arrive in #6. The level comes from the module and the reading time is counted from the words, so neither is stored.
- [ ] Lesson text as plain strings with two markings (bold and code) and a small set of blocks (paragraph, list, code, callout, table, figure). No HTML is read from lesson text.
- [ ] Code samples keyed by language (`{ javascript: '…' }`) with a helper that picks the active language, so Python can be added without changing lessons' structure.
- [ ] Interview question format ready for interview mode: level, type (concept, steps, trace, coding, debugging), what the interviewer expects, approach, step-by-step solution, why it works, time and space complexity, alternatives, hints, follow-ups.
- [ ] Exercise format: prompt, examples, constraints, starter code, hints, tests, one or more solutions with explanations and complexity. Three kinds: answered on paper, a program tested by what it prints for given values, and a function tested by what it returns.
- [ ] `src/content/validate.js` and `tests/unit/content.test.js`, checking for every lesson: required parts present and long enough to be meaningful; ids unique across the curriculum; `related` and curriculum references resolve; every word in `terms` has a meaning and is introduced in bold; no word is used before the lesson that teaches it; every JavaScript sample parses; every runnable sample runs without error; a walkthrough prints exactly what the lesson says; every exercise solution passes its tests and its starter code fails at least one.
- [ ] `src/content/curriculum.js` extended with each module's lessons in order, as `{ id, title }` entries (the shape set in #4), and a loader that imports a lesson module on demand. The content test checks that each entry's title matches its lesson file.
- [ ] Routes: `/learn/:lessonId`, named `lesson` with the parameter `lessonId` (the name the dashboard's links already expect); an unknown lesson id shows a clear "lesson not found" state. `/learn` now links the lessons that exist.
- [ ] Lesson page: header (title, level, minutes, module), "new words" panel, all reading sections in the teaching order, in-page section navigation, previous and next lesson, related lessons, bookmark toggle, mark complete. Visiting records the lesson in the progress store. A learner whose progress cannot be saved is told so on the lesson page, as on the dashboard.
- [ ] Section components in `src/components/lesson/`, including the code walkthrough (code beside its explanation, with the matching lines highlighted), the complexity table, interview questions with expandable model answers, and exercise practice cards.
- [ ] A `RevealBox` component for hints and answers that stay closed until asked for, with an example on the styleguide.
- [ ] Illustrations as original SVG components in `src/components/figures/lessons/`, referenced from lessons by key, fetched on demand, each with a text alternative.
- [ ] The landing page and the curriculum map updated to say truthfully what is now ready.
- [ ] Module "Programming foundations", six lessons, each complete in every reading part:
  1. `what-is-an-algorithm`: a recipe that always works
  2. `variables-and-values`: labelled boxes
  3. `conditions`: making decisions
  4. `loops`: repeating work
  5. `functions`: reusable machines
  6. `tracing-code`: running code in your head, line by line
- [ ] A content guide (`CONTENT_GUIDE.md`) describing the lesson format and the writing rules: explain to a 15-year-old, analogy first, define every term, no invented facts or numbers.

#### Acceptance criteria

- [ ] A new lesson can be added by writing one data file and listing its id in the curriculum. No component changes are needed.
- [ ] The content test fails for a lesson that is missing a part, has a broken reference, has code that does not parse, or has an exercise solution that fails its tests.
- [ ] All six foundation lessons pass validation and read clearly for a complete beginner, with every technical word explained before it is used.
- [ ] The lesson page renders every reading section, works from 320 px upward, and is navigable by keyboard.
- [ ] Visiting, bookmarking and completing a lesson show up on the dashboard.
- [ ] Lessons are loaded on demand, not bundled into the first page load.
- [ ] No section is shown for parts that are not built yet (demo, experiment, quiz); nothing is presented as a placeholder.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- Validator: a complete lesson passes; one test per rule shows the violation is caught.
- Content suite over every lesson in the curriculum, including running code samples and exercise solutions.
- Loader: loads a known lesson; rejects an unknown id.
- Lesson page: renders all sections from a fixture; bookmark and complete call the store; previous and next are correct at the first and last lesson.
- Routes: a real lesson; an unknown lesson id.
- Dashboard: `tests/unit/dashboard.test.js` is rewritten for a curriculum that has lessons, and the dashboard's lesson names are checked to be working links.

#### Dependencies

- Step 4 (#4): progress store.
- Steps 2 and 3: components, navigation, curriculum outline.
<!-- issue-5:end -->

#### Work log

**2026-12-11: implemented on `feat/005-curriculum-engine`.** On `next`, step 4 was verified as merged (pull request #13, `main` at `cdc4e44`). The working tree was clean and the branch was already level with `main`. All step 5 work is uncommitted in the working tree. Nothing was pushed or merged.

Changes to the issue text made during the step (all are in the description above):

- **`minutes` and `level` are not stored in a lesson.** The reading time is counted from the lesson's words and the level comes from its module, so neither can go stale.
- **The summary section is the field `takeaways`**, because `summary` is already the one-sentence description.
- **Exercises have three kinds.** Lessons that come before "functions" cannot ask for a function, so a `program` kind was added: the learner's lines are run with some values already set and are tested by what they print. Lesson 1, which comes before any code, uses the `steps` kind, answered on paper.
- **"No word before it is taught" became a check**, not just a writing rule.
- **`RevealBox`** joined the design system.
- **The landing page and the curriculum map** had to change, because what they said about lessons was no longer true.

What was built:

- **Lesson format** (`src/content/schema.js`) with helpers: picking a sample's language, collecting a lesson's prose, counting words, working out reading time.
- **Validator** (`src/content/validate.js`): `validateLesson` for one lesson (every part present and long enough, markings balanced, blocks well formed, code that parses, every walkthrough line explained, question and exercise rules) and `validateCurriculum` across lessons (files and curriculum agree, ids unique, references resolve, no word taught twice or used early).
- **Loader** (`src/content/lessons.js`): the catalog of lessons, where a lesson sits and what comes before and after it, and fetching one lesson's content on demand.
- **Lesson page** at `/learn/:lessonId`:
  - a header with the topic, the position ("Lesson 4 of 6"), the summary, the level, the reading time and a bookmark button
  - an "On this page" list that follows the reader on wide screens
  - seventeen sections: new words, the sixteen reading parts in teaching order
  - a code walkthrough where picking a step marks its lines in the code
  - hints and model answers that stay closed until asked for
  - exercises as practice cards that say plainly that code cannot be run on the page yet
  - "I have finished this lesson", and previous and next lesson
  - states for loading, for a lesson that does not exist, and for a lesson whose file did not arrive (with "Try again")
  - a warning when progress cannot be saved
- **Six lessons**, "Programming foundations": what is an algorithm, variables and values, conditions, loops, functions, tracing code. Each has every reading part, three interview questions with full model answers and two exercises. Between them they teach 30 new words.
- **Six illustrations** (`src/components/figures/lessons/`), one per lesson.
- **Content tests** (`tests/unit/content.test.js`): every sample runs, every walkthrough prints what it claims, every caption of the form "Prints …" is true, every solution passes its tests, every starter fails at least one.
- **`CONTENT_GUIDE.md`**: how to add a lesson and how to write one.
- **The curriculum map** lists the lessons of a built topic as links. **The landing page** offers the first lesson as its main action, and its "ready" and "not built" lists are worked out from the curriculum.
- **The dashboard** links every lesson it names.

Defects found and fixed along the way:

- **The page scrolled sideways on a phone.** A grid with one implicit column grew as wide as its widest code line. Found in Chrome at 360 px, not by the unit tests. The lesson grids now have a column that may shrink.
- **Three illustrations had drawing faults** seen only in the browser: a note cut off at the edge, tape drawn across the value it was sealing, and a label touching an arrowhead.
- **A comment before a component's root element** made it two-rooted while developing, which broke `RevealBox` in tests. Comments now sit inside the root.
- **The tab title was reset by links to a section.** The router set the route's generic title again on every navigation, including a jump within the page. It now leaves the title alone when only the part of the page changes.

Decisions worth knowing for later steps:

- **Step 6 adds `demo`, `experiment` and `quiz`** to the six lessons, to `lessonSections` and to the validator's required parts. The lesson page already ignores them when absent.
- **Step 6 records quiz scores** with `progress.recordQuiz(lessonId, { correct, total })`.
- **Step 11 runs exercise code in a sandbox.** The test format is ready for it: `program` tests give values and expect printed lines; `function` tests give arguments and expect a return value. `tests/unit/content/runner.js` shows the expected behaviour, including how printed values are shown, but it is not a sandbox and must not be shipped.
- **Interview mode (step 22)** can collect every lesson's `interview` list. Question ids are unique across the curriculum and start with the lesson id.
- **A term is matched as a whole word with common endings** (`loop`, `loops`, `looped`, `looping`). Where a common word would be awkward to ban from earlier lessons, teach a phrase instead: this module teaches "function call" and "return value", not "call" and "return".
- **`tests/unit/dashboard.test.js` now expects real lessons.** It reads its numbers from the curriculum, so it does not need changing when more lessons are added.

Files added:

```
CONTENT_GUIDE.md
src/content/schema.js
src/content/validate.js
src/content/lessons.js
src/content/lessons/foundations/what-is-an-algorithm.js
src/content/lessons/foundations/variables-and-values.js
src/content/lessons/foundations/conditions.js
src/content/lessons/foundations/loops.js
src/content/lessons/foundations/functions.js
src/content/lessons/foundations/tracing-code.js
src/pages/LessonPage.vue
src/components/lesson/sections.js
src/components/lesson/RichText.vue
src/components/lesson/ProseBlocks.vue
src/components/lesson/LessonFigure.vue
src/components/lesson/CodeWalkthrough.vue
src/components/lesson/InterviewQuestion.vue
src/components/lesson/ExerciseCard.vue
src/components/lesson/LessonContent.vue
src/components/ui/RevealBox.vue
src/components/figures/lessonFigures.js
src/components/figures/lessons/FigureInputStepsOutput.vue
src/components/figures/lessons/FigureLabelledBoxes.vue
src/components/figures/lessons/FigureDecisionFork.vue
src/components/figures/lessons/FigureLoopLaps.vue
src/components/figures/lessons/FigureFunctionMachine.vue
src/components/figures/lessons/FigureTraceTable.vue
src/router/locations.js
src/utils/richText.js
tests/unit/content.test.js
tests/unit/content/runner.js
tests/unit/content-schema.test.js
tests/unit/content-validate.test.js
tests/unit/lessons-loader.test.js
tests/unit/lesson-content.test.js
tests/unit/lesson-page.test.js
tests/unit/lesson-page.loading.test.js
tests/unit/rich-text.test.js
tests/unit/fixtures/lesson.js
```

Files changed:

```
IMPLEMENT.md                                 step 4 completed, step 5 work log, architecture notes
README.md                                    lessons section, layout, status
src/content/curriculum.js                    the six foundation lessons
src/router/routes.js                         /learn/:lessonId
src/router/index.js                          setPageMeta; title kept on links within a page
src/pages/CurriculumPage.vue                 built topics list their lessons as links
src/pages/HomePage.vue                       first lesson as the main action; honest ready and not-built lists
src/pages/styleguide/SectionComponents.vue   RevealBox example
src/components/dashboard/LessonRef.vue       always a link, now that lessons have pages
src/components/dashboard/ContinueCard.vue    always has its button, for the same reason
tests/unit/dashboard.test.js                 rewritten for a curriculum with lessons
tests/unit/dashboard.populated.test.js       lesson names are links
tests/unit/pages.test.js                     landing page and curriculum map with lessons
tests/unit/figures.test.js                   the six lesson figures
tests/unit/router.test.js                    lesson route; page titles
tests/unit/app.test.js                       lesson pages in the link check
tests/unit/styleguide.test.js                RevealBox
tests/unit/ui/display.test.js                RevealBox
```

File removed:

```
src/composables/lessonLink.js                replaced by src/router/locations.js
```

No dependency was added or changed.

Validation results:

| Check | Result |
| --- | --- |
| `npm test` | Passed: 1435 tests in 35 files (1006 in 27 before this step). |
| `npm run build` | Passed with no errors or warnings. Main bundle 112.2 kB. The lesson page is a 30.0 kB chunk; each lesson is its own chunk of 19 to 20 kB and each illustration its own chunk of about 2 kB. |
| Clean copy: `npm ci`, `npm test`, `npm run build` on only the files that would be committed | Passed. |
| `npm run dev` on port 5190 | Served `/learn/loops` and its modules; no errors or warnings in the server log. |
| Browser check of the production build in Chrome | Passed: 115 of 115 checks. |
| Accessibility scan (axe, WCAG 2.1 A and AA) in Chrome | No violations in any of 14 states (listed below). |
| TypeScript files or `lang="ts"` | None. |

The browser check and the accessibility scan were run with throwaway scripts that borrow Playwright and axe from another project on the same machine; they are not part of this repository. The check covered:

- **Every lesson:** tab title, heading, description, seventeen sections, seventeen working section links, a drawn illustration, no empty section.
- **Loading on demand:** the landing page, the curriculum map and the dashboard fetch no lesson; opening one lesson fetches that lesson and its one illustration only.
- **Reading:** the section list following the reader; section links scrolling to their section and keeping the tab title; back; an address ending in a section; the walkthrough by mouse, keyboard and touch; answers opening and closing from the keyboard; no Run button; a focus ring on every tab stop.
- **Progress:** the visit recorded; bookmark and finish by keyboard, surviving a reload; next lesson starting at the top with focus on the page; the dashboard showing all of it and linking back; finish taken back; the ends of the curriculum.
- **Getting there:** from the landing page, from the curriculum map, and a crawl of every internal link from the landing page finding no dead one.
- **When things go wrong:** an unknown lesson; storage blocked; a lesson file that does not arrive, and "Try again" recovering once it can.
- **Small screens:** no sideways scrolling in any lesson at 320, 360 and 768 px; the section list at the top; the walkthrough stacked; a wide table scrolling in its own region by keyboard.
- **Reduced motion**, and every request staying on the app's own origin.

Accessibility scans covered: each of the six lessons on desktop; one lesson with every hint and answer open; the dashboard with real lessons recorded; the landing page; the curriculum map; "lesson not found"; a lesson with the storage warning; one lesson on a phone and one at 320 px.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| A new lesson can be added by writing one data file and listing its id in the curriculum, with no component changes | Met. Lessons and figures are found by file name; the content tests pick new ones up by themselves. |
| The content test fails for a lesson that is missing a part, has a broken reference, has code that does not parse, or has an exercise solution that fails its tests | Met. 98 tests each feed the validator one fault and check that it is reported; the content tests run every solution. |
| All six foundation lessons pass validation and read clearly for a complete beginner, with every technical word explained before it is used | Validation: met. No lesson uses a word that a later lesson teaches. Reading clearly: met in my judgement; **for the owner to confirm by reading them.** |
| The lesson page renders every reading section, works from 320 px upward, and is navigable by keyboard | Met. |
| Visiting, bookmarking and completing a lesson show up on the dashboard | Met (unit tests through the whole app, and in Chrome). |
| Lessons are loaded on demand, not bundled into the first page load | Met (checked from the network requests in Chrome). |
| No section is shown for parts that are not built yet; nothing is presented as a placeholder | Met. Exercises say that code cannot be run on the page yet, and offer no Run button. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **The lessons have been read by nobody but their author.** The checks cover format, code and vocabulary order. They cannot judge whether an explanation is clear or a comparison lands. This is the part of the step that most needs the owner's eyes.
- **Reading only.** No animation, no experiment, no quiz: those are step 6. Exercises are practice cards; code cannot be run on the page until step 11.
- **The "no word before it is taught" check knows only the words lessons list in `terms`.** A technical word nobody listed is invisible to it.
- **The walkthrough marks lines by sight only.** Each step names its lines in words ("Lines 4 to 6"), so nothing is lost to a screen reader, but the highlight itself is not announced.
- **Reading time is an estimate** at 160 words a minute over all the lesson's text, including answers and hints.
- **One topic of 32 has lessons.** The landing page and the curriculum map say so.
- **Progress on a lesson cannot be recorded from more than opening, bookmarking and finishing** until quizzes (step 6) and runnable exercises (step 11) exist.
- **Dev-dependency advisories** are unchanged: 5 moderate, all under `@vue/test-utils`, none shipped to the browser.
- **Issue descriptions** for #1–#9 are still empty on GitHub. The description for #5 above was revised in this step.

How the merge was to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/content/validate.js`, `src/pages/LessonPage.vue` and `src/content/lessons/foundations/loops.js`), and `IMPLEMENT.md` on `main` should show step 5.

**2026-12-11: merge verified.** The owner committed the work as `61d8526`, this tracker included, and merged it through pull request #14. After `git fetch`, `origin/main` is at `4c4769c`, `61d8526` is an ancestor of it, the step's files are present there, and the removed `src/composables/lessonLink.js` is gone.

---

### Step 6 · Issue #6 · Learn → Experiment → Understand

- **Branch:** `feat/006-learning-workflow` (at `4c4769c`, level with `main`, when the step started)
- **Status:** `COMPLETED` (merged into `main` through pull request #15, verified 2026-12-12)
- **Depends on:** step 5

<!-- issue-6:start -->
#### Objective

Build the core learning loop. Every lesson gets three phases: **Learn** (the explanation), **Experiment** (a visual playground that runs the real algorithm on inputs the learner chooses, step by step) and **Understand** (questions with immediate, explained feedback). This step delivers the reusable visualizer engine and the quiz engine that every later topic plugs into.

#### Scope

In scope:

- The three-phase lesson flow.
- The visualizer engine: trace format, step player, shell, input editor, registry, and the first views.
- The quiz engine with several question types, scoring and persistence.
- Experiments and quizzes for the six programming-foundations lessons.

Out of scope:

- Topic visualizers beyond what the foundation lessons need (#7 onward).
- Running learner-written code (#11). Coding exercises stay as practice cards.
- Interview mode (#22).

#### Implementation tasks

- [ ] Lesson page restructured into Learn, Experiment and Understand, with the current phase in the URL so it can be linked and survives reload: `/learn/<lesson>` for Learn, `/learn/<lesson>/experiment` and `/learn/<lesson>/understand`.
- [ ] A clear indication of which phases the learner has done, each for a real reason: Learn when they reach its end and move on, Experiment when they have followed a run to its last step, Understand when they pass the quiz.
- [ ] Trace format in `src/visualizers/`: a trace holds the code being run, a list of steps and the final result. A step holds the active code line, the operation name, a plain-language note, every variable with its state (new, changed, being read), the list with a state for each cell (active, compared, changed, done) and its named pointers, and everything printed so far.
- [ ] A recorder helper so a tracer is the real algorithm with "record a step" calls, written as a pure function of its input.
- [ ] `useStepPlayer`: play, pause, step forward, step backward, seek, speed, reset. It stops at the ends, pauses when the tab is hidden, and under reduced motion moves between steps without animation.
- [ ] `VisualizerShell`: the stage, the controls, a scrubber, a step counter, the code panel with the active line highlighted, the explanation of the current step (announced to screen readers), the operation name, the final result, and the complexity panel. Keyboard shortcuts for play/pause and stepping, active only when the shell has focus.
- [ ] Input editor: the learner edits the input, with validation and size limits that explain themselves, plus presets and a random input. Changing the input re-runs the tracer.
- [ ] A registry mapping a visualizer id to its tracer, view, input rules and presets, loaded on demand. Lessons refer to visualizers by id.
- [ ] First views: `VariablesView` (named boxes holding values) and `ArrayView` version 1 (cells with index labels, highlight states, named pointers). Transitions between steps animated with GSAP, derived only from the trace.
- [ ] First tracers, one per foundation lesson: finding the largest number by following steps written in plain words, variable assignment and reassignment, a branch being chosen, a loop summing a list, a function call and its return value, and a loop with a bug in it to trace. The code a trace shows has the learner's input written into it.
- [ ] Quiz engine in the Understand phase, with these question types: multiple choice, predict the output, find the bug, fill in the blank, put the steps in order. Each answer gets immediate feedback that explains why it is right or wrong. The score is saved through the progress store, and the quiz can be retaken.
- [ ] Lesson completion: a lesson is marked complete when its quiz is passed at 70 % or better; the learner can also mark it by hand.
- [ ] The phases a learner has done are saved with the rest of their progress. The saved format moves to version 2, and progress saved by version 1 is upgraded when it is read, not discarded.
- [ ] `demo`, `experiment` and `quiz` data added to the six foundation lessons (five quiz questions each, of at least three kinds), their sections grouped into phases in `src/components/lesson/sections.js`, and the validator now requires them.
- [ ] Content tests extended: every "predict the output" answer is checked by actually running the snippet; every multiple-choice question has exactly one correct option and an explanation for every option; every accepted answer to a blank is put in the gap and run; code with a bug is run to show that it misbehaves and that its fix works.
- [ ] The landing page updated to say truthfully what is now ready.
- [ ] `CONTENT_GUIDE.md` extended: the three phases, the demonstration and the experiment, the five quiz question formats, and how to write a visualizer.
- [ ] `gsap` added as a dependency.

#### Acceptance criteria

- [ ] In every foundation lesson the learner can move through Learn, Experiment and Understand.
- [ ] In Experiment, changing the input changes the execution shown, and the final result is the algorithm's real result for that input.
- [ ] Reset, play, pause, step forward, step backward and speed all work, by mouse and by keyboard.
- [ ] At every step the highlighted code line, the highlighted values and the explanation agree with each other.
- [ ] Adding a new visualizer needs only a tracer, a registry entry and (if no existing view fits) a view. The player and shell are not copied.
- [ ] Quiz feedback explains every answer; scores appear on the dashboard; passing the quiz completes the lesson.
- [ ] With reduced motion requested, nothing animates and everything still works.
- [ ] Screen-reader users get the explanation of each step as text, and each picture described in words.
- [ ] Progress saved before this step is still there afterwards.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- Step player with fake timers: play advances at the chosen speed, pause stops, forward and back respect the ends, seek, reset, speed change while playing.
- Each tracer: for many inputs (including empty and single-element where they are valid), the trace's final result equals the result computed directly; every step has a note and a code line that exists; the number of steps is bounded.
- Shell: controls call the player; the highlighted line matches the step; the explanation updates; keyboard shortcuts work only when focused.
- Input editor: valid input accepted, invalid input rejected with a message, size limit enforced.
- Quiz engine: checking for each question type, scoring, pass threshold, saving the score, retake.
- Lesson flow: phase in the URL, phase switching, phases marked as done, completion on pass.
- Saved progress: version 1 data is upgraded, and nothing in it is lost.

#### Dependencies

- Step 5 (#5): lesson schema, lesson page, foundation lessons.
- Step 4 (#4): progress store for scores and completion.
- New dependency: `gsap`.
<!-- issue-6:end -->

#### Work log

**2026-12-11 and 2026-12-12: implemented on `feat/006-learning-workflow`.** On `next`, step 5 was verified as merged (pull request #14, `main` at `4c4769c`). The working tree was clean and the branch was already level with `main`. All step 6 work is uncommitted in the working tree. Nothing was pushed or merged.

Changes to the issue text made during the step (all are in the description above):

- **What makes a phase "done" is written down.** The issue asked for "a clear indication of which phases the learner has done" without saying what counts. Each phase now has one real event.
- **Learn has the plain address.** `/learn/loops` is the Learn phase, so every link made before this step still opens the lesson where it starts.
- **The step format is spelled out**, including what has been printed so far, which the foundation lessons need.
- **The six tracers are named as built.** The sixth lesson, on tracing code, runs code with a bug in it and says honestly whether the answer came out right.
- **Saved progress moves to version 2**, with an upgrade for version 1.
- **The content tests run more of the quiz** than the issue asked for: blanks and bugs as well as outputs and choices.
- **The landing page and the content guide** had to change, because what they said was no longer true.

What was built:

- **Visualizer engine** (`src/visualizers/`):
  - `trace.js`: the recorder a tracer calls after each step, and the trace it returns.
  - `player.js`: `useStepPlayer`, with play, pause, step forward, step back, jump to a step, start again and three speeds. It stops at the ends and pauses when the tab is hidden.
  - `inputs.js`: reading and checking what a learner types, with messages that give the limit and the reason for it.
  - `registry.js`: finds a visualizer by id and fetches it when a lesson needs it.
  - `VisualizerShell.vue`: the code with the current line marked, the pictures, the explanation of the step (read out as it changes), the operation, what has been printed, the controls, a slider over the steps, the result, and the cost panel with counted steps kept apart from estimates.
  - `InputEditor.vue`: one labelled box per input, ready-made inputs, and a random one.
  - `LessonVisualizer.vue`: the piece a lesson uses.
  - `views/ArrayView.vue` and `views/VariablesView.vue`: a list as cells with positions, states and named pointers; variables as labelled boxes, grouped by where they live. Each is one described picture to a screen reader. GSAP pops a value that changes and slides a pointer that moves.
- **Six visualizers** (`src/visualizers/definitions/`), one per lesson: `largest-steps`, `basket-total`, `grade-branch`, `sum-loop`, `function-call`, `largest-bug`.
- **Quiz engine**: `src/quiz/check.js` (marking each of five question types, scoring, the 70% pass mark, the mixed-up starting order for "put in order"), `QuizQuestion.vue` (one question of any type) and `QuizPanel.vue` (one try per question, explained feedback, the score, the review, taking it again, the best score so far).
- **Three-phase lesson page**: phase links under the lesson header with the current one marked and "Done" on those done; `LessonLearn`, `LessonExperiment` and `LessonUnderstand`; a card at the foot of Learn and of Experiment leading to the next phase and saying what makes the phase count; the tab title naming the phase.
- **Lesson data**: a demonstration, an experiment with four or five things to try, and a five-question quiz for each of the six lessons. 27 things to try and 30 quiz questions in all, every question type used.
- **Validator and content tests** for all of it.
- **Progress**: phases saved per lesson; version 2 with a migration; `completePhase`, `phasesOf`, `quizOf`.
- **Landing page**: all three phases and "the animations are real" are marked as ready in the first lessons; "Animations" and "Quizzes" left the not-built list.

Defects found and fixed along the way:

- **A visualizer crashed as soon as its input was edited.** `structuredClone` cannot copy the reactive objects Vue passes around. The recorder now copies by hand, and tests feed it reactive input.
- **`/learn/loops/Experiment` opened a lesson with no phase.** Routes match whatever the capitals; the phase is now read in lower case.
- **Found only in Chrome, not by the unit tests:**
  - The slider's label broke onto three lines wherever the visualizer shared a row with the list of things to try. The shell's layout now follows its own width, and the slider takes a row of its own rather than shrinking.
  - **Moving a quiz step with the keyboard dropped the keyboard focus.** The browser takes the focus away from a button that moves in the page. The focus is now put back on the same button, and the move is announced ("… is now step 1 of 5").
  - **On a narrow screen the arrow keys could not scroll the code** inside a visualizer, because the shell used them to step. A code panel that has to scroll now keeps its keys.
  - **Buttons were 35 to 38 px tall under a finger.** Small buttons are now at least 44 px on touch devices.
- **Two statements had gone out of date**: the landing page's lists, and a sentence in the tracing lesson that called visualizers "being built".

Files added:

```
src/visualizers/trace.js
src/visualizers/player.js
src/visualizers/inputs.js
src/visualizers/registry.js
src/visualizers/motion.js
src/visualizers/VisualizerShell.vue
src/visualizers/InputEditor.vue
src/visualizers/LessonVisualizer.vue
src/visualizers/views/ArrayView.vue
src/visualizers/views/VariablesView.vue
src/visualizers/definitions/largest-steps.js
src/visualizers/definitions/basket-total.js
src/visualizers/definitions/grade-branch.js
src/visualizers/definitions/sum-loop.js
src/visualizers/definitions/function-call.js
src/visualizers/definitions/largest-bug.js
src/quiz/check.js
src/components/quiz/QuizQuestion.vue
src/components/quiz/QuizPanel.vue
src/components/lesson/LessonPart.vue
src/components/lesson/LessonLearn.vue
src/components/lesson/LessonExperiment.vue
src/components/lesson/LessonUnderstand.vue
tests/unit/visualizer-trace.test.js
tests/unit/visualizer-player.test.js
tests/unit/visualizer-inputs.test.js
tests/unit/visualizer-tracers.test.js
tests/unit/visualizer-ui.test.js
tests/unit/quiz-check.test.js
tests/unit/quiz-panel.test.js
tests/unit/quiz-helpers.js
```

Files changed:

```
IMPLEMENT.md                                 step 5 completed, step 6 work log, architecture notes
README.md                                    visualizers, quizzes, phases, layout, status, the GSAP licence
CONTENT_GUIDE.md                             phases, demonstration, experiment, quiz formats, writing a visualizer
package.json, package-lock.json              gsap
src/content/schema.js                        demo, experiment and quiz described; their data kept out of the prose
src/content/validate.js                      rules for demo, experiment and quiz; quiz ids unique
src/content/lessons/foundations/*.js         all six: demo, experiment, quiz (and one sentence in tracing-code)
src/components/lesson/sections.js            sections grouped into three phases
src/pages/LessonPage.vue                     phase links, the phase's content, onward card, title per phase
src/router/routes.js                         the phase in the lesson route
src/router/locations.js                      lessonLocation(lessonId, phase)
src/stores/progress.js                       completePhase, phasesOf, quizOf
src/utils/progress.js                        version 2, phases, migration from version 1
src/components/ui/BaseButton.vue             small buttons full-size under a finger
src/pages/HomePage.vue                       what is ready, truthfully
tests/unit/fixtures/lesson.js                demo, experiment and one quiz question of each type
tests/unit/content.test.js                   demo, experiment and quiz checks, run for real
tests/unit/content-validate.test.js          one test per new rule
tests/unit/lesson-content.test.js            rewritten for the three phase components
tests/unit/lesson-page.test.js               phases, phases done, finishing by quiz; whole-page checks on every phase
tests/unit/lessons-loader.test.js            phase locations
tests/unit/router.test.js                    phase routes
tests/unit/progress-data.test.js             version 2, migration, phases
tests/unit/progress-store.test.js            completePhase, phasesOf, quizOf
tests/unit/pages.test.js                     the landing page's new claims
```

File removed:

```
src/components/lesson/LessonContent.vue      replaced by LessonLearn, LessonExperiment and LessonUnderstand
```

Dependency added: **`gsap` 3.15.1** (`^3.15.1`), used only by the two views. It is the first dependency of this project that is not under an open-source licence: it is free to use, commercial sites included, under the [GSAP standard licence](https://gsap.com/standard-license). The README says so. **For the owner to read before the project is reused commercially.**

Validation results:

| Check | Result |
| --- | --- |
| `npm test` | Passed: 2098 tests in 42 files (1435 in 35 before this step). No Vue warnings in the output. |
| `npm run build` | Passed with no errors or warnings. Main bundle 114.4 kB (112.2 before). The lesson page is a 129.2 kB chunk, 46.4 kB gzipped (30.0 kB before): it now carries the visualizer engine, the quiz engine and GSAP. Each visualizer is its own chunk of 2.2 to 3.0 kB; each lesson is 22 to 24 kB. |
| Clean copy: `npm ci`, `npm test`, `npm run build` on only the files that would be committed | Passed. |
| `npm run dev` on port 5190 | All 18 lesson pages (six lessons, three phases) used in Chrome: stepping, playing, random inputs, an invalid input, a whole quiz. No message in the console, so no Vue warning. |
| Browser check of the production build in Chrome | Passed: 174 of 174 checks. |
| Accessibility scan (axe, WCAG 2.1 A and AA) in Chrome | No violations in any of 92 states (listed below). |
| New regression tests | The tests for the focus fix and the scrolling fix were run against the code without the fixes and failed, as they should. |
| TypeScript files or `lang="ts"` | None. |

The browser check and the accessibility scan were run with throwaway scripts that borrow Playwright and axe from another project on the same machine; they are not part of this repository. The check covered:

- **Every lesson, every phase:** opens from its own address with the right heading and the right phase marked; no sideways scrolling.
- **The controls by mouse:** forward, back, start again, play, pause, play again from the end; fast really faster than slow; the slider jumping to a step and moving by its own arrow keys; buttons with nothing to do marked as off and still holding the focus; playback pausing when the tab is hidden.
- **The picture agreeing with the code:** the marked line, the changed value, the state of each cell and the pointer under the item being read, at chosen steps; the result and the printed output at the end.
- **The keyboard:** Tab reaching the visualizer and each control in order; a visible focus ring; Space, Left, Right, Home and End; Space not scrolling the page; Space and Enter on a focused button pressing only that button; keys left alone in the speed menu, the input box and a scrolling code panel; nothing happening while the keyboard is elsewhere.
- **The input editor:** a valid input running at once; more items giving more steps; an empty list; text among numbers, too many numbers and a number out of range each rejected with its message while the last valid run stays; ready-made inputs; twelve random inputs, each valid and each summed correctly by the real code.
- **The other five visualizers:** plain steps for lesson one; one box per input; the branch changing at the boundary; a function's variables kept apart from the program's; buggy code called wrong when it is wrong and right when it is right.
- **Motion:** the pictures animate on a step change; with reduced motion requested no inline animation appears at all, and stepping and playing still work.
- **Phases:** each has its own address and tab title; the browser's Back and Forward move between them; focus moves to the content; switching at the top does not mark Learn as done, pressing the onward button at its end does; unknown phases and unknown lessons get the right "not found" page.
- **The quiz:** no checking without an answer; wrong and right feedback for every question type; focus moving to the next question and to the result; four of five passing, finishing the lesson and marking Understand; a second, failed try keeping the best score and the finished lesson; three of five not passing; the dashboard showing latest, best and tries; all six real quizzes passed with every right answer accepted; one question answered and one step moved with the keyboard alone.
- **Saved progress:** data in the version 1 format read, shown and upgraded with nothing lost; phases surviving a reload; the visualizer and the phase marks still working with storage blocked.
- **Loading on demand:** the landing page fetches no lesson, visualizer or animation code; a lesson fetches its own visualizer and no other.
- **Small screens:** no sideways scrolling at 320, 360, 414, 768 and 1024 px in any phase; controls at least 44 px tall under a finger; the slider at a usable length; the controls and the quiz working by touch.

Accessibility scans covered: each of the six lessons in each of the three phases on desktop (18); the Experiment phase with a result showing and with an input error showing; a quiz result; the dashboard with six quiz results; the landing page; one lesson's three phases on a phone; and, on desktop and on a phone, every type of quiz question unanswered, answered, and with right and wrong feedback, three quiz results, every visualizer in the middle of a run and at its end, and the "Wrong answer" verdict (66).

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| In every foundation lesson the learner can move through Learn, Experiment and Understand | Met (unit tests through the whole app for all 18 pages, and in Chrome). |
| In Experiment, changing the input changes the execution shown, and the final result is the algorithm's real result for that input | Met. Each tracer is compared with an answer worked out directly over many inputs, and the code it shows is run and compared with what it says was printed. |
| Reset, play, pause, step forward, step backward and speed all work, by mouse and by keyboard | Met (in Chrome, both ways). |
| At every step the highlighted code line, the highlighted values and the explanation agree with each other | Met for the tracers: one test walks a whole run and compares the line, the note, every cell's state and every variable on screen with the trace at each step. Whether each note is the *best* explanation of its step is a matter of reading. |
| Adding a new visualizer needs only a tracer, a registry entry and (if no existing view fits) a view | Met, and with less: the registry finds a definition by its file name, so there is no entry to add. Six visualizers share one shell and one player. A test case is required. |
| Quiz feedback explains every answer; scores appear on the dashboard; passing the quiz completes the lesson | Met. |
| With reduced motion requested, nothing animates and everything still works | Met (measured in Chrome: no inline animation on any element). |
| Screen-reader users get the explanation of each step as text, and each picture described in words | Met as built: the note is a live region and each picture carries a full description. **Not tried with a real screen reader.** |
| Progress saved before this step is still there afterwards | Met (unit tests, and in Chrome with version 1 data put in storage). |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **The 30 quiz questions and the 27 experiment tasks have been read by nobody but their author.** The checks prove that every answer is correct and every piece of code does what the quiz says. They cannot judge whether a question is fair or a wrong option is tempting. This, with the explanations inside the visualizers, is the part of the step that most needs the owner's eyes.
- **Not tried with a real screen reader.** The markup follows the rules and axe finds no violation, but nobody has listened to a run.
- **Motion is modest by design**: a value that changes pops, a new variable drops in, a pointer slides. Values do not fly from a cell into a variable. Whether that is enough is a design call for the owner.
- **Only two kinds of picture exist**: a list of cells and variables as boxes. Bars, linked lists, trees, graphs and tables arrive with the topics that need them.
- **"Counted in this run" counts recorded steps**, not comparisons or assignments. Counting operations is step 7's subject.
- **A quiz in progress is not saved.** Leaving the page part-way through starts it again. Scores are saved only when a quiz is finished.
- **The order of quiz questions and of choices is fixed.** Only "put in order" questions are mixed up. Taking a quiz again shows the same questions.
- **Experiment is marked done by reaching the last step of any run**, including a run of an untouched example. It does not require that the input was changed.
- **Learn is marked done by the onward button**, not by scrolling. A learner who reads to the end and then uses the phase links at the top is not marked.
- **Exercises still cannot be run on the page.** That is step 11.
- **The lesson page chunk grew from 30 kB to 129 kB** (46 kB gzipped), mostly GSAP. It is fetched only when a lesson is opened.
- **Dev-dependency advisories** are unchanged: 5 moderate, all under `@vue/test-utils`, none shipped to the browser.
- **Issue descriptions** for #1–#9 are still empty on GitHub. The description for #6 above was revised in this step.

How the merge was to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/visualizers/player.js`, `src/quiz/check.js` and `src/components/lesson/LessonExperiment.vue`), `src/components/lesson/LessonContent.vue` must be gone, and `IMPLEMENT.md` on `main` should show step 6 as `WAITING FOR MANUAL MERGE`.

**2026-12-12: merge verified.** The owner committed the work as `5383179`, this tracker included, and merged it through pull request #15. After `git fetch`, `origin/main` is at `2944beb`, `5383179` is an ancestor of it, the step's files are present there, and the removed `src/components/lesson/LessonContent.vue` is gone.

---

### Step 7 · Issue #7 · Big O visualizer

- **Branch:** `feat/007-big-o-visualizer` (at `2944beb`, level with `main`, when the step started)
- **Status:** `COMPLETED` (merged into `main` through pull request #16, verified 2026-12-13)
- **Depends on:** step 6

<!-- issue-7:start -->
#### Objective

Teach time and space complexity from zero. Learners should come away able to say, in plain words, what "this takes O(n) time" means, and to work out the complexity of simple code. Big O, Big Omega and Big Theta are shown through visualizers that count real operations, not through formulas alone.

#### Scope

In scope:

- The "Time and space complexity" module with its lessons. It covers two of the project's required topics: time and space complexity, and Big O, Big Omega and Big Theta.
- Four visualizers: growth-rate explorer, step counter, bounds explorer, memory meter. A fifth, small one shows a best case and a worst case of the same search.
- A second kind of visualizer in the engine, for things that are adjusted and not played back.
- Reusable complexity components for all later lessons.

Out of scope:

- Complexity of specific data structures and algorithms. Each later topic covers its own.
- Amortized analysis in depth. It is introduced with dynamic arrays in #8.

#### Implementation tasks

- [ ] Lessons, each with all 19 parts:
  1. `counting-steps`: why we count steps instead of timing with a stopwatch
  2. `big-o-notation`: describing how work grows as the input grows
  3. `common-growth-rates`: constant, logarithmic, linear, linearithmic, quadratic, exponential, factorial, each with an everyday example
  4. `best-average-worst`: best, average and worst case, and what Big Omega and Big Theta add to Big O
  5. `space-complexity`: how much extra memory an algorithm needs
  6. `analyzing-code`: reading loops, nested loops, halving loops and recursion; dropping constants and smaller terms
- [ ] The engine learns a second kind of visualizer, an **explorer**: a component with settings instead of a recorded run. In a demonstration its settings are fixed and one control moves; in the experiment all of them do. Changing a setting is what marks the Experiment phase as done for an explorer.
- [ ] Growth-rate explorer: an SVG chart of the seven common growth rates with a slider for input size (2 to 30), curves that can be switched on and off, an ordinary or a tenfold (logarithmic) vertical scale, and a table of exact step counts with a translation into time ("at one step every millisecond"), clearly labelled as an illustration and not a measurement. A curve that outgrows the chart is cut off at the top, marked, and explained in words.
- [ ] Step counter: runs real code that counts its own steps (one step, one loop, a loop inside a loop, every pair once, a halving loop, a function that calls itself twice) for an input size the learner picks, counts the steps actually taken, and plots the counted steps against the formula. For small sizes it can be stepped through in the visualizer shell with code-line highlighting. A lesson can limit which pieces of code are offered and hide the name of the growth rate.
- [ ] Bounds explorer: the learner picks a step count such as `3n + 5`, a simple function to compare it with, a constant and a starting point, and sees whether it stays under (Big O), over (Big Omega) or between (Big Theta) from that point on. The verdict is exact for every n, says where a failed claim breaks, and says what would mend it. Each claim has an everyday promise it resembles. A lesson can limit which claims are offered.
- [ ] Memory meter: a step-through of turning a list round, by swapping in place or by building a second list, with a meter that counts the extra memory cells in use from the variables the code really holds, and a chart of both ways over the whole run.
- [ ] A step-through of the same search run twice on one list, for a number that is first and a number that is missing: a best case and a worst case.
- [ ] `ComplexityBadge` and `ComplexityTable` components, used by every lesson's complexity section. Lessons name the growth rate of each case with `growth`, and may do so only from the lesson that teaches Big O onwards.
- [ ] An SVG chart component built in the project, with colours chosen by a checker for colour-blind readers and for contrast. No chart library.
- [ ] Earlier lessons kept true: the landing page names every topic that is built, and any earlier lesson that calls a small input a "best case" is corrected.

#### Acceptance criteria

- [ ] Step counts shown are produced by running the code, and match the known formulas.
- [ ] The growth-rate chart stays readable when exponential and factorial curves are switched on (clipping and scale are handled and explained).
- [ ] The bounds explorer gives the correct verdict for the chosen function, bound, constant and starting point.
- [ ] Every chart has a text or table alternative with the same information.
- [ ] Estimated times are labelled as illustrations, separate from anything measured.
- [ ] All six lessons pass content validation and explain every term in plain language.
- [ ] No lesson uses Big O notation, or names a growth rate, before the lesson that teaches it.
- [ ] No word is borrowed from a later topic that has not been written yet.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- Step counters against closed forms written separately in the test: `1`, `n`, `n²`, `n(n − 1)/2`, `⌊log₂ n⌋ + 1`, `2ⁿ − 1`, for every size each one allows.
- Chart scale functions: linear and logarithmic mapping, clipping, tick generation.
- Bounds logic: cases that hold, cases that fail, the boundary at the starting point, and agreement with checking every n one at a time for every setting the explorer offers.
- Component tests for the explorers' controls and for `ComplexityBadge` and `ComplexityTable`.
- Content suite for the new lessons.

#### Dependencies

- Step 6 (#6): visualizer engine and quiz engine.
<!-- issue-7:end -->

#### Work log

**2026-12-12 and 2026-12-13: implemented on `feat/007-big-o-visualizer`.** On `next`, step 6 was verified as merged (pull request #15, `main` at `2944beb`). The working tree was clean and the branch was already level with `main`. All step 7 work is uncommitted in the working tree. Nothing was pushed or merged.

Changes to the issue text made during the step (all are in the description above):

- **Explorers are a second kind of visualizer.** A chart with sliders is not a recording of a run, so the engine was taught a kind that is adjusted and not played. This is a change to the engine from step 6, not only new content.
- **The "operation counter" is called the step counter**, because the lessons teach "step count". It has six pieces of code, not five: a loop inside a loop (n × n) and every pair once (n × (n − 1) ÷ 2) are both there, because the difference between them is the lesson on constant factors.
- **The bounds explorer works with polynomials only**, five step counts against three simple functions. For those the verdict can be exact for every n. It also says what would mend a failed claim.
- **The memory meter is a step-through**, with a meter and a chart, so that the learner sees which line of code takes or gives back memory.
- **A fifth visualizer**, the search run twice, was added for the lesson on best and worst case.
- **Growth rates are named only once Big O has been taught.** The issue said the badge is "used by every lesson's complexity section". Showing "O(n)" in a lesson that comes before notation is taught would break the rule the project rests on, so the table is used by every lesson and the badge appears from `big-o-notation` on. The validator enforces it.
- **Chart colours were checked, not chosen by eye**, and added to the design tokens.
- **Four earlier lessons were corrected**, and the landing page was made to name every built topic.

What was built:

- **Six lessons**, "Time and space complexity": counting steps not seconds, Big O, the common growth rates, best, average and worst case (with Big Omega and Big Theta), space, and reading the Big O from code. Each has every part: about 3,500 words, an illustration, a demonstration, an experiment with four or five things to try, five quiz questions, three interview questions and two exercises. Between them they teach 27 new words.
- **Six illustrations**: a stopwatch against a tally, a step count under its ceiling, the growth ladder, three searches, two shelves, and the shapes of loops.
- **The engine's second kind of visualizer**: `kind: 'explorer'` in the registry, shown by `LessonVisualizer`, with the rule for marking the Experiment phase as done.
- **Step counter** (`step-counter`): six programs in `src/visualizers/counting.js`, each real code counting its own steps; the count for any size; a walk-through for small sizes; a chart of counted steps as dots over the formula as a line; a table of the same numbers; the name of the growth rate.
- **Growth explorer** (`growth-rates`): seven curves, a size slider, switches, an ordinary and a tenfold scale, cut-off curves marked and explained, a table of exact steps with illustrative times, and the full table of the chart.
- **Bounds explorer** (`bounds`): Big O, Big Omega and Big Theta as a ceiling, a floor and both; an exact verdict; what breaks and what would mend it; a chart with the starting point marked and the region shaded; a table saying where the claim holds.
- **Memory meter** (`reverse-memory`): turning a list round in place or by copying, with the new `memory` view.
- **Search cases** (`search-cases`): one search, a lucky input and an unlucky one.
- **`LineChart`** and its arithmetic (`src/utils/chart.js`): scales, round tick values, cutting a line at a ceiling, a readout that follows the pointer.
- **`ComplexityBadge` and `ComplexityTable`**, and the `growth` field in the lesson format.
- **Growth rates as data** (`src/utils/growth.js`) and **the bounds logic** (`src/utils/bounds.js`).
- **A `choice` kind of visualizer input**, a `counted` sentence for the shell, and whole-run data on a trace.
- **Chart colours in the design tokens**, with their contrast pairs.

Defects found and fixed along the way:

- **Caught by the tests written for this step:**
  - The search visualizer lost what the first search had printed while the second one ran.
  - The step counter crashed on any size too large to walk through. It asked for a kind of callout that does not exist.
  - A screen reader would have heard "Constant1", "LinearO(n)" and "3 cellsMost so far: 3": elements written one after another with nothing between them.
  - A formula given as a model answer returned −0, not 0, for an empty list.
  - Illustrative times were cut down, not rounded: 2.76 years read "about 2 years".
- **Found only in Chrome:**
  - The growth badge was invisible inside the table's dark heading cell: cream lettering on a cream badge.
  - Formulas in table headings were unreadable (soft grey on ink) and put into capitals, so `n` read as `N`.
  - On the tenfold scale the numbers up the side were cut off: "10 million" read "0 million". The margin is now as wide as the longest number.
  - On a phone the side title of every chart and the names at the ends of lines were cut off.
  - Three illustrations had drawing faults: two labels running into each other, a label cut off at the edge, squares merging into a blot.
  - **The last growth-rate switch could be unticked on screen while its curve stayed drawn.** It is now turned off, stays ticked, and says why.
  - The row of the memory table for the step being shown had cream lettering on yellow.
  - Under the step counter the shell said "14 steps from start to finish" beside code that had just counted 5. The shell can now be given its own sentence.
- **Found by reading the earlier lessons against the new ones:** four foundation lessons gave a small input ("an empty list", "a list with one number") as their best case, which the new lesson on cases names as a mistake.

Files added:

```
src/content/lessons/complexity/counting-steps.js
src/content/lessons/complexity/big-o-notation.js
src/content/lessons/complexity/common-growth-rates.js
src/content/lessons/complexity/best-average-worst.js
src/content/lessons/complexity/space-complexity.js
src/content/lessons/complexity/analyzing-code.js
src/components/figures/lessons/FigureStopwatchTally.vue
src/components/figures/lessons/FigureCeilingLine.vue
src/components/figures/lessons/FigureGrowthLadder.vue
src/components/figures/lessons/FigureThreeCases.vue
src/components/figures/lessons/FigureTwoShelves.vue
src/components/figures/lessons/FigureLoopShapes.vue
src/components/charts/LineChart.vue
src/components/lesson/ComplexityBadge.vue
src/components/lesson/ComplexityTable.vue
src/composables/useElementWidth.js
src/utils/growth.js
src/utils/chart.js
src/utils/bounds.js
src/visualizers/counting.js
src/visualizers/memory.js
src/visualizers/views/MemoryView.vue
src/visualizers/explorers/explorer.css
src/visualizers/explorers/growthModel.js
src/visualizers/explorers/GrowthExplorer.vue
src/visualizers/explorers/counterModel.js
src/visualizers/explorers/StepCounter.vue
src/visualizers/explorers/boundsModel.js
src/visualizers/explorers/BoundsExplorer.vue
src/visualizers/definitions/step-counter.js
src/visualizers/definitions/growth-rates.js
src/visualizers/definitions/bounds.js
src/visualizers/definitions/reverse-memory.js
src/visualizers/definitions/search-cases.js
tests/unit/growth.test.js
tests/unit/chart.test.js
tests/unit/bounds.test.js
tests/unit/visualizer-counting.test.js
tests/unit/visualizer-explorers.test.js
tests/unit/complexity-components.test.js
```

Files changed:

```
IMPLEMENT.md                                 step 6 completed, step 7 work log, architecture notes
README.md                                    explorers, chart, chart colours, layout, status
CONTENT_GUIDE.md                             growth rates, explorers, the memory view, borrowed words
src/content/curriculum.js                    the six complexity lessons
src/content/schema.js                        `growth`, `experiment.input`
src/content/validate.js                      growth-rate rules; the starting input of an experiment
src/content/lessons/foundations/*.js         four best-case sentences; one sentence in the first lesson
src/components/lesson/LessonLearn.vue        uses ComplexityTable and ComplexityBadge
src/components/lesson/LessonExperiment.vue   passes on the experiment's starting input
src/pages/LessonPage.vue                     what makes Experiment count, for explorers too
src/pages/HomePage.vue                       names every built topic
src/styles/tokens.css                        chart colours and the growth ramp
src/styles/contrast-pairs.js                 their contrast pairs
src/visualizers/registry.js                  the explorer kind
src/visualizers/LessonVisualizer.vue         shows an explorer or a recorded run
src/visualizers/VisualizerShell.vue          the memory view; `counted`
src/visualizers/trace.js                     whole-run data on a trace
src/visualizers/inputs.js                    the `choice` kind
src/visualizers/InputEditor.vue              a menu for a `choice`
tests/unit/content.test.js                   explorers, the new topic, the growth-rate rule
tests/unit/content-validate.test.js          one test per new rule
tests/unit/visualizer-tracers.test.js        the two new step-throughs; explorers set aside
tests/unit/lesson-page.test.js               experiments that are explorers; growth badges
tests/unit/figures.test.js                   the six new illustrations
tests/unit/pages.test.js                     the landing page's new claim
tests/unit/no-raw-values.test.js             the stylesheet the explorers share
```

No dependency was added or changed.

Validation results:

| Check | Result |
| --- | --- |
| `npm test` | Passed: 2827 tests in 48 files (2098 in 42 before this step). No Vue warnings in the output. |
| `npm run build` | Passed with no errors or warnings. Main bundle 114.5 kB (114.4 before). The lesson page is a 148.0 kB chunk, 52.4 kB gzipped (129.2 kB before): the chart and the memory view ship with it. Each explorer is its own chunk of 4.6 to 5.8 kB; each new lesson is 22.6 to 24.6 kB. |
| Clean copy: `npm ci`, `npm test`, `npm run build` on only the files that would be committed | Passed. |
| `npm run dev` on port 5190 | All 18 new lesson pages used in Chrome: every slider, menu, switch and table, and a run to its end. No message in the console, so no Vue warning. |
| Browser check of the production build in Chrome | Passed: 201 of 201 checks. |
| Accessibility scan (axe, WCAG 2.1 A and AA) in Chrome | No violations in any of 44 states (listed below). |
| Chart colours | Checked with a palette validator: the three series colours stay distinct for colour-blind readers and reach 3:1 against paper; the growth ramp is one hue with a clear step of lightness between neighbours, its lightest step at 3.19:1. |
| TypeScript files or `lang="ts"` | None. |

The browser check and the accessibility scan were run with throwaway scripts that borrow Playwright and axe from another project on the same machine; they are not part of this repository. The check covered:

- **Every lesson, every phase**, all twelve: opens from its own address with the right heading and the right phase marked; no sideways scrolling.
- **The growth explorer:** the exact steps for 10 and for 20 items; the slider by keyboard; cut-off curves marked and explained; the tenfold scale, numbered in words that fit; switches; the last switch turned off and freed again; one curve drawn whole; the readout under the pointer; the full table opened from the keyboard; Experiment marked as done by a change and still done after a reload; the demonstration with its curves fixed.
- **The step counter:** every count against its formula for all six pieces of code, at small sizes and at the largest allowed; a run too long to follow still counted, with a way back; a small run followed to its end; the calls waiting inside a function that calls itself; the count kept apart from the moves; two pieces of code and no growth rate named in the first lesson; the demonstration as a walk-through alone.
- **The bounds explorer:** the claim breaking one step too early and holding from the right starting point; the three kinds of advice; pressing the chart to move the starting point; the table; only Big O offered in the lesson that has only taught Big O; all three claims in the later lesson, with the ceiling breaking before the floor.
- **The memory meter and the search:** three extra cells at most for swapping, a cell per item for copying, at six items and at eight; the chart of both; its table; one step and five steps for the two searches.
- **Badges and illustrations:** growth rates named from the Big O lesson and not before; the badge readable in the dark heading; each new illustration drawn, described, and with none of its lettering cut off.
- **Quizzes and the dashboard:** every right answer accepted in all six new quizzes; a fail; the dashboard counting six of twelve lessons.
- **Other pages:** the landing page naming both built topics; the curriculum map linking all twelve lessons.
- **Loading on demand:** an earlier lesson fetches no explorer; a lesson fetches its own explorer and no other.
- **Small screens:** all eighteen new pages at 360 px with no sideways scrolling and no chart lettering cut off; switches at least 44 px tall and working by touch; the same at 320, 414, 768 and 1024 px.

Accessibility scans covered: each of the six new lessons in each of the three phases, and the Learn phase of the six earlier lessons (24); the growth explorer on the tenfold scale, with one curve, and with its full table open; the step counter with a run too long to follow, with a function calling itself mid-run, and in the first lesson; the bounds explorer with a claim that fails, with its table open, and on Big Theta; the memory meter at the end of a run and with its table open; the dashboard, the landing page, the curriculum map and the styleguide; and five of the new pages on a phone.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| Step counts shown are produced by running the code, and match the known formulas | Met. Each count is compared with a formula written separately in the test, at every size allowed, and a test confirms the code does not consult its own formula. |
| The growth-rate chart stays readable when exponential and factorial curves are switched on | Met. They are cut off at the top, marked, and the page says which, how tall the chart is, and how to see them whole. On the tenfold scale nothing is cut. |
| The bounds explorer gives the correct verdict for the chosen function, bound, constant and starting point | Met. 15,750 combinations are compared with checking every n one at a time. |
| Every chart has a text or table alternative with the same information | Met. Each chart has a description in words and a table of every number it draws. |
| Estimated times are labelled as illustrations, separate from anything measured | Met. Nothing in this step is timed, and the page says so beside the times. |
| All six lessons pass content validation and explain every term in plain language | Validation: met. Plain language: met in my judgement; **for the owner to confirm by reading them.** |
| No lesson uses Big O notation, or names a growth rate, before the lesson that teaches it | Met, and enforced by the validator from now on. |
| No word is borrowed from a later topic that has not been written yet | Met by care, not by a check: the validator only knows words that lessons list. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **The six lessons, 30 quiz questions and 29 experiment tasks have been read by nobody but their author.** The checks prove the code runs, the answers are right and no word is used early. They cannot judge whether the explanation of a logarithm, or of Big Theta, will land with a beginner. This is the part that most needs the owner's eyes.
- **Not tried with a real screen reader.** Charts are described in words and have tables, and axe finds no violation, but nobody has listened to them.
- **The bounds explorer has no logarithms.** `log n` and `n log n` cannot be chosen, because the exact verdict depends on the functions being polynomials.
- **The growth chart stops at 30 items.** Beyond that the factorial numbers are too long to be useful.
- **The pointer readout on a chart is for a mouse.** Keyboard and touch users get the same numbers from the slider and the tables, not from the chart itself.
- **Growth curves share one hue.** On an ordinary scale the two darkest, 2ⁿ and n!, are hard to tell apart by colour. They are named at their ends and listed with keys, and the table has every value.
- **An explorer counts as tried after one change of any control.** It does not check that the learner did the suggested tasks.
- **The lesson page chunk grew again**, from 129 kB to 148 kB (52 kB gzipped). It is fetched only when a lesson is opened.
- **"Average case" is explained with one assumption**, that the item is equally likely to be anywhere. Nothing harder is attempted.
- **Amortized cost is not covered.** It belongs with dynamic arrays in step 8, as planned.
- **Exercises still cannot be run on the page.** That is step 11.
- **Dev-dependency advisories** are unchanged: 5 moderate, all under `@vue/test-utils`, none shipped to the browser.
- **Issue descriptions** for #1–#9 are still empty on GitHub. The description for #7 above was revised in this step.

How the merge was to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/content/lessons/complexity/big-o-notation.js`, `src/visualizers/explorers/GrowthExplorer.vue` and `src/utils/bounds.js`), and `IMPLEMENT.md` on `main` should show step 7 as `WAITING FOR MANUAL MERGE`.

**2026-12-13: merge verified.** The owner committed the work as `0098c08`, this tracker included, and merged it through pull request #16. After `git fetch`, `origin/main` is at `7e7d544`, `0098c08` is an ancestor of it, and the step's files are present there.

---

### Step 8 · Issue #8 · Array and string visualizers

- **Branch:** `feat/008-array-string-visualizer` (at `7e7d544`, level with `main`, when the step started)
- **Status:** `COMPLETED` (merged into `main` through pull request #17, verified 2026-12-13)
- **Depends on:** step 6 (and step 7 for the complexity components)

<!-- issue-8:start -->
#### Objective

Teach arrays and strings, the first real data structures, using the row-of-numbered-lockers analogy, and let learners perform every operation themselves and watch what it costs. This step also completes the array view that most later topics build on.

#### Scope

In scope:

- The "Arrays" and "Strings" modules with their lessons.
- The full array view, a grid view and a string view.
- The array lab, where learners run operations on their own array.
- A live mini demo on the landing page.

Out of scope:

- Searching and sorting (#9).
- Two pointers, sliding window and prefix sums (#14).
- Hash-based techniques (#13).

#### Implementation tasks

- [ ] Lessons, each with all 19 parts:
  1. `arrays-intro`: a row of numbered lockers; values and indexes; why counting starts at 0
  2. `array-access-and-update`: reading and changing a locker in one step
  3. `array-insert-and-delete`: why everything after the position has to shift
  4. `array-traversal`: visiting every item; sum, largest, counting matches
  5. `dynamic-arrays`: how `push` keeps working when the array is full; resizing; the idea of amortized cost
  6. `two-dimensional-arrays`: grids, rows and columns
  7. `strings-intro`: a string as a row of characters; why strings cannot be changed in place
  8. `string-operations`: reversing, checking a palindrome, counting characters
  9. `building-strings`: the hidden cost of repeated joining
- [ ] `ArrayView` version 2: insertion with visible shifting, deletion with closing the gap, capacity and resizing, pointer labels, out-of-bounds feedback. Long arrays stay on one line and scroll inside their own box.
- [ ] `GridView` for two-dimensional arrays and `StringView` for characters with indexes, showing that a changed string is a new string.
- [ ] The array operations (read, change, insert, delete, push, pop, find) written once as real code that counts the elements it moves and visits, used by the lab and by the lesson visualizers.
- [ ] Visualizers, one per lesson: reading a position (including one that does not exist), changing a position, inserting, visiting every element (add up, find the largest, count one value), pushing with resize, walking a grid by rows or by columns, changing one letter of a string, working through a string (turn it round, check it reads the same both ways, count a letter), and building a string two ways. Pop and delete are in the lab.
- [ ] Array lab: the learner builds an array and applies operations (get, set, insert, delete, push, pop, find). Each operation runs as a real trace, reports how many elementary steps it took and states its complexity, so the cost of inserting at the front can be compared with pushing at the end. A lesson can limit which operations are offered.
- [ ] Landing page: replace one static illustration with a small live array demo built on the engine. It does not start by itself, and it is fetched on its own so that the first page load stays small.
- [ ] Two new kinds of visualizer input: a grid of numbers and a short text.

#### Acceptance criteria

- [ ] Every operation in the array lab changes the array exactly as the real operation would, including the error cases (index out of range, deleting from an empty array).
- [ ] The step count shown for an operation equals the number of elements actually moved or visited.
- [ ] Insertion and deletion animations show each individual shift, tied to the highlighted code line.
- [ ] Strings are shown as immutable: an "edit" visibly creates a new string.
- [ ] All nine lessons pass content validation; the locker analogy is carried through consistently.
- [ ] Views are usable at 320 px (long arrays scroll inside their container) and by keyboard.
- [ ] No word is used before the lesson that teaches it, and no word is borrowed from a later topic.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- Each tracer against the equivalent built-in or direct computation over many inputs, including empty arrays, one element, first and last positions.
- Shift counts: inserting at index `i` in an array of `n` items moves `n − i` items; deleting moves `n − i − 1`.
- Resize behaviour of the dynamic array tracer.
- Array lab: operation sequence produces the right array; invalid operations are rejected with a message.
- View tests for highlight states, pointers and text alternatives.
- Content suite for the new lessons.

#### Dependencies

- Step 6 (#6): engine and `ArrayView` version 1.
- Step 7 (#7): complexity components.
<!-- issue-8:end -->

#### Work log

**2026-12-13: implemented on `feat/008-array-string-visualizer`.** On `next`, step 7 was verified as merged (pull request #16, `main` at `7e7d544`). The working tree was clean and the branch was already level with `main`. All step 8 work is uncommitted in the working tree. Nothing was pushed or merged.

Changes to the issue text made during the step (all are in the description above):

- **The tracers are listed as built**, one visualizer per lesson. Pop and delete live in the lab, where they can be compared with the rest; "reverse in place" became turning a string round, since a string cannot be changed in place, and swapping in place had already been shown in step 7.
- **The array operations are written once** and shared by the lab and the lesson visualizers, so a count shown anywhere comes from the same code.
- **The live demo does not start by itself** and is fetched on its own.
- **Two input kinds were added**, a grid and a text, which the grid and string visualizers need.
- **A criterion was added**: no word used early, and none borrowed from a later topic.

What was built:

- **Nine lessons**, "Arrays" (six) and "Strings" (three): arrays as lockers, reading and changing, inserting and deleting, visiting every element, dynamic arrays and amortized cost, grids, strings as characters, turning round / checking / counting, and the hidden cost of joining. Between 2,300 and 3,150 words each, every part present, nine illustrations, 22 new words, 42 things to try, 45 quiz questions, 27 interview questions, 18 exercises.
- **The array operations** (`src/visualizers/arrayOps.js`): seven operations as real code that counts moves and visits, each with its program and a trace.
- **`ArrayView` version 2**: each shift marked with an arrow and animated, spare capacity as empty places, a missing position as a dashed ghost, a long array scrolling inside its own box.
- **`GridView`** and **`StringView`**, with new `grid` and `strings` snapshots in the recorder.
- **Nine visualizers**: `array-access`, `array-update`, `array-insert`, `array-traverse`, `dynamic-push`, `grid-walk`, `string-edit`, `string-ops`, `string-building`.
- **The array lab** (`array-lab`): the learner's own array, seven operations, a trace for each run, the steps counted and explained, the worst-case growth, a record of every run, refusals with reasons, a starting array of their own.
- **The live demo** on the landing page, in place of the static lockers picture.
- **Input kinds** `number-grid` and `text`.
- **GSAP fetched on demand** for every view.

Defects found and fixed along the way:

- **Caught by the tests written for this step:**
  - The grid walk lost what it had printed each time it started the next row.
  - A preset was longer than its own limit (`never odd or even`, 17 characters against 12).
  - The grid view joined a pointer's name to its number with no space ("row1"), and put a column's number before its name.
  - Result sentences that began with a number or a quote mark, which the harness requires to be sentences.
  - A quiz question about grids stated the wrong output for its faulty code (7 instead of 12), and a choice question in the strings lessons had two right answers ("no on" reads the same both ways). Both were caught while checking the questions.
- **Found only in Chrome:**
  - **The page grew 161 px wider in the array lab at 320 px.** The screen-reader text of a growth badge is absolutely positioned; inside a scrolled table that was not a positioned element, it escaped the scroll box. Every scrolling box is now positioned. This could have happened in step 7's cost tables too.
  - At 360 px the array and the empty variables box stuck out of the visualizer's stage: the stage's column grew to fit the widest row. It may now shrink, and the row scrolls.
  - Three illustrations had drawing faults: a label under a box, a label on top of the grid, and a last line cut off at the bottom.
  - The lab's record table squeezed its badges and scrolled at full width.
- **Found by looking at the bundle:** the live demo made the landing page download GSAP, about 70 kB, on every visit. GSAP is now fetched the first time a picture moves, on every page, and never with reduced motion.

Files added:

```
src/content/lessons/arrays/arrays-intro.js
src/content/lessons/arrays/array-access-and-update.js
src/content/lessons/arrays/array-insert-and-delete.js
src/content/lessons/arrays/array-traversal.js
src/content/lessons/arrays/dynamic-arrays.js
src/content/lessons/arrays/two-dimensional-arrays.js
src/content/lessons/strings/strings-intro.js
src/content/lessons/strings/string-operations.js
src/content/lessons/strings/building-strings.js
src/components/figures/lessons/FigureArrayIndex.vue
src/components/figures/lessons/FigureArrayUpdate.vue
src/components/figures/lessons/FigureArrayShift.vue
src/components/figures/lessons/FigureArrayWalk.vue
src/components/figures/lessons/FigureArrayGrowth.vue
src/components/figures/lessons/FigureGridIndex.vue
src/components/figures/lessons/FigureStringChars.vue
src/components/figures/lessons/FigurePalindromeCheck.vue
src/components/figures/lessons/FigureStringCopies.vue
src/components/home/LiveArrayDemo.vue
src/visualizers/arrayOps.js
src/visualizers/views/GridView.vue
src/visualizers/views/StringView.vue
src/visualizers/explorers/labModel.js
src/visualizers/explorers/ArrayLab.vue
src/visualizers/definitions/array-access.js
src/visualizers/definitions/array-update.js
src/visualizers/definitions/array-insert.js
src/visualizers/definitions/array-traverse.js
src/visualizers/definitions/dynamic-push.js
src/visualizers/definitions/grid-walk.js
src/visualizers/definitions/string-edit.js
src/visualizers/definitions/string-ops.js
src/visualizers/definitions/string-building.js
src/visualizers/definitions/array-lab.js
tests/unit/array-ops.test.js
tests/unit/array-views.test.js
tests/unit/array-lab.test.js
```

Files changed:

```
IMPLEMENT.md                                 step 7 completed, step 8 work log, architecture notes
README.md                                    arrays and strings, the lab, the new views, the live demo, GSAP on demand
CONTENT_GUIDE.md                             new views and input kinds, the array lab, words kept for later topics
src/content/curriculum.js                    the nine lessons
src/pages/HomePage.vue                       the live demo in the hero
src/visualizers/trace.js                     capacity, moves, outside; grid and strings snapshots
src/visualizers/views/ArrayView.vue          version 2
src/visualizers/views/VariablesView.vue      GSAP on demand
src/visualizers/VisualizerShell.vue          grid and string views; a stage column that may shrink
src/visualizers/inputs.js                    number-grid and text
src/visualizers/motion.js                    loadGsap and loadedGsap
src/styles/layout.css                        .scroll-x is positioned
src/components/ui/CodeBlock.vue              the code panel is positioned
tests/unit/content.test.js                   the new modules and their picture
tests/unit/lesson-page.test.js               the lab and the new views in lesson pages; submit buttons
tests/unit/visualizer-tracers.test.js        nine new test cases; ghosts, grids and text
tests/unit/visualizer-trace.test.js          the new snapshots
tests/unit/visualizer-explorers.test.js      the array lab
tests/unit/visualizer-ui.test.js             GSAP on demand
tests/unit/figures.test.js                   nine new illustrations; the lockers picture removed
tests/unit/pages.test.js                     the landing page's new claim
```

File removed:

```
src/components/figures/FigureLockers.vue     replaced on the landing page by the live demo, and used nowhere else
```

No dependency was added or changed.

Validation results:

| Check | Result |
| --- | --- |
| `npm test` | Passed: 3545 tests in 51 files (2827 in 48 before this step). No Vue warnings in the output. |
| `npm run build` | Passed with no errors or warnings. Main bundle 114.6 kB. The lesson page fell from 148.0 kB to 83.7 kB (25.8 kB gzipped) because GSAP, 70.0 kB, is now its own chunk, fetched only when a picture moves. The live demo is 2.4 kB, the lab 6.1 kB, the array view and its helpers 9.1 kB; each new lesson is 19 to 22.6 kB. |
| Clean copy: `npm ci`, `npm test`, `npm run build` on only the files that would be committed | Passed. |
| `npm run dev` on port 5190 | The landing page and all 27 new lesson pages used in Chrome: every lab operation, every preset, an invalid input, every quiz opened. No message in the console, so no Vue warning. |
| Browser check of the production build in Chrome | Passed: 154 of 154 checks. |
| Accessibility scan (axe, WCAG 2.1 A and AA) in Chrome | No violations in any of 36 states. |
| The twelve earlier lessons, every phase, at 1280 and 360 px | No sideways scrolling, nothing sticking out, no axe violation, no console message on any of 72 pages. |
| TypeScript files or `lang="ts"` | None. |

The browser check and the scans were run with throwaway scripts that borrow Playwright and axe from another project on the same machine; they are not part of this repository. The check covered:

- **Every new lesson, every phase:** opens from its address, no sideways scrolling, axe clean.
- **The live demo:** fetched on its own, with no lesson code and no GSAP on load; never starts by itself; Play from the keyboard; stepped to the end with every element moved; its cost stated; adding to the end moving nothing; leads to the lab.
- **The array lab:** Enter in a box runs it; the result read out and focused; 4 moves and 1 other step for an insert at the front, with the formula; one trace step per shift, each marked; the record setting the insert beside a push; a missing position refused with the array unchanged and the ghost drawn; limits explained beside the box; deleting and removing from an empty array refused; finding a missing value looking at all 10; the lab's own size limit; a long array scrolling by keyboard at 320 px without stepping the run; nothing sticking out; Start again; Experiment marked done and kept after a reload; the earlier lesson offering only reading and changing.
- **The other visualizers:** undefined and the ghost for one too far; the largest of the example; 8 pushes giving 8 places and 7 copies, with empty places and the bigger block shown; column totals; the old string kept beside the new one, and each join a new string; Anna and race car not reading the same both ways; 108 characters copied against 24.
- **Motion:** shifted values slide; with reduced motion nothing moves, the arrow and the words stay, and GSAP is never fetched.
- **Quizzes, dashboard, map:** every right answer accepted in all nine quizzes; nine of twenty-one lessons counted; every new lesson linked.
- **Illustrations:** each drawn, with none of its lettering cut off.
- **Phones and widths:** every new lesson's Learn and Experiment at 360 px, the landing page by touch, and three experiments at 320, 414 and 768 px, with no sideways scrolling and nothing sticking out.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| Every operation in the array lab changes the array exactly as the real operation would, including the error cases | Met. Each operation is checked against JavaScript's own methods (`splice`, `push`, `pop`, `indexOf`) on more than 500 cases, and the error cases are refused with the array unchanged. |
| The step count shown equals the number of elements actually moved or visited | Met. The count comes from counters in the code itself; the tests check moves of n − i for an insert and n − i − 1 for a delete at every position, and one trace step per move. |
| Insertion and deletion animations show each individual shift, tied to the highlighted code line | Met. One step per shift, on the line that copies; the moved value is marked, and animated when motion is allowed. |
| Strings are shown as immutable: an "edit" visibly creates a new string | Met. The string view marks every new string as new and the one it replaced as no longer used; the original never changes at any step, which a test checks. |
| All nine lessons pass content validation; the locker analogy is carried through consistently | Met. The lockers come back in the analogy of every arrays lesson except dynamic arrays, which uses a photo album for the growing block; a test checks it. |
| Views are usable at 320 px and by keyboard | Met. |
| No word is used before the lesson that teaches it, and no word is borrowed from a later topic | The first is checked by the validator. The second is by care: the validator does not know words that no lesson lists. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **The nine lessons, 45 quiz questions and 42 experiment tasks have been read by nobody but their author.** The checks prove the code, the answers and the word order; they cannot judge whether amortized cost or immutability will land with a beginner. This needs the owner's eyes most.
- **Not tried with a real screen reader.**
- **The cost of joining strings is a model.** The lesson says so: JavaScript engines may delay the copies, so the real cost can be lower than the count. Nothing in this step is timed.
- **Assigning to a character of a string** is shown doing nothing, which is what JavaScript does outside strict mode. The lessons say that strict mode stops the program instead.
- **The lab's array holds at most 10 items**, to keep every step easy to follow. The lab says that this is its own limit.
- **The lab models an array that always has room.** Capacity and resizing are taught with their own visualizer, in the dynamic arrays lesson, not in the lab.
- **The live demo sits in the tilted hero card**, as the static picture did. It reads well, but a tilted control panel is a design choice to confirm.
- **The landing page now runs code from the engine**, 2.4 kB plus 9.1 kB of shared view code, fetched after the page is shown. GSAP comes only if a learner presses Play or Step.
- **Exercises still cannot be run on the page.** That is step 11.
- **Dev-dependency advisories** are unchanged: 5 moderate, all under `@vue/test-utils`, none shipped to the browser.
- **Issue descriptions** for #1–#9 are still empty on GitHub. The description for #8 above was revised in this step.

How the merge was to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/visualizers/arrayOps.js`, `src/content/lessons/arrays/arrays-intro.js` and `src/components/home/LiveArrayDemo.vue`), `src/components/figures/FigureLockers.vue` must be gone, and `IMPLEMENT.md` on `main` should show step 8 as `WAITING FOR MANUAL MERGE`.

**2026-12-13: merge verified.** The owner committed the work as `7860a38`, this tracker included, and merged it through pull request #17. After `git fetch`, `origin/main` is at `79d7633`, `7860a38` is an ancestor of it, the step's files are present there, and `FigureLockers.vue` is gone.

---

### Step 9 · Issue #9 · Searching and sorting animations

- **Branch:** `feat/009-search-sort-visualizer` (at `79d7633`, level with `main`, when the step started)
- **Status:** `COMPLETED` (implemented and validated 2026-12-14; merged into `main` through pull request #18, verified 2026-12-15)
- **Depends on:** step 8

<!-- issue-9:start -->
#### Objective

Teach how to find things and how to put things in order. Learners watch each algorithm work on their own input, see why binary search needs sorted data, and can compare sorting algorithms by the number of comparisons and moves they really make.

#### Scope

In scope:

- The "Searching" and "Sorting" modules with their lessons.
- Animated, steppable linear search, binary search and seven sorting algorithms.
- A side-by-side comparison of two sorting algorithms on the same input.

Out of scope:

- Binary search patterns such as first and last occurrence, rotated arrays and searching on the answer (#14).
- Heap sort (#16, with heaps).
- A full treatment of recursion (#10). Merge sort and quick sort explain the idea briefly and link forward.

#### Implementation tasks

- [ ] Lessons, each with all 19 parts:
  1. `linear-search`: checking every locker in turn
  2. `binary-search`: the guessing game; halving the search area; why the data must be sorted
  3. `bubble-sort`: neighbours swapping until the largest floats to the end
  4. `selection-sort`: repeatedly picking the smallest remaining item
  5. `insertion-sort`: sorting a hand of playing cards
  6. `merge-sort`: split, sort the halves, merge
  7. `quick-sort`: pick a pivot, partition, repeat
  8. `counting-sort`: sorting by counting, without comparing
  9. `choosing-a-sort`: stability, extra memory, nearly sorted data, and how JavaScript's built-in `sort` behaves (including the comparator pitfall with numbers)
- [ ] `BarsView`: values as bars, with highlight states for compared, swapped, sorted region, pivot and partition boundary, and a secondary row for merge sort's helper array (also used for counting sort's result). Insertion sort's card is drawn held to one side. Equal values are labelled a, b, c.
- [ ] Binary search view on `ArrayView`: low, middle and high pointers, with the discarded half visibly crossed out.
- [ ] Tracers for all nine algorithms, each counting comparisons, swaps and writes as they happen: linear search, binary search, the six sorts of the lessons, and JavaScript's built-in sort, watched through its comparator, for `choosing-a-sort`. The sorts are written once and shared by their visualizers and the comparison.
- [ ] Input controls: custom values, size, and presets (random, already sorted, reversed, nearly sorted, many duplicates). For binary search, unsorted input is explained and sorted first with the learner's consent. Binary search takes up to 15 numbers, each once, so that its answer is always the one `indexOf` gives.
- [ ] Compare mode: two algorithms run on the same input side by side, driven by one set of controls, with their running counts. Counts are labelled as operation counts, not time. One tick is one operation by each, so the one with less work finishes first; a table counts the same two on arrays of up to 1,024 items.
- [ ] Summary table of all sorts: best, average and worst time, space, stable or not, each linking to its lesson. Lesson tables gain links for this.

#### Acceptance criteria

- [ ] Every sorting trace ends with the input correctly sorted, for any valid input.
- [ ] Binary search returns the right index or "not found", and never reads outside the array.
- [ ] The comparison and swap counts shown are the counts of operations actually performed.
- [ ] Stable sorts keep equal items in their original order, and the visualizer can show this with labelled duplicates.
- [ ] Compare mode keeps both algorithms in step and makes the difference in work visible.
- [ ] All nine lessons pass content validation.
- [ ] Views work at 320 px and by keyboard; under reduced motion bars change without animation.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- Each sort against `[...input].sort((a, b) => a - b)` over many random inputs plus the edge cases: empty, one item, all equal, already sorted, reversed.
- Stability checks for bubble, insertion, merge and counting sort using items with equal keys.
- Known counts: bubble sort on reversed input makes `n(n − 1)/2` comparisons; selection sort always does.
- Binary search against `indexOf` on sorted input, for present and absent targets, first and last positions, and empty arrays.
- Compare mode: both traces advance together and finish correctly when their lengths differ.
- Content suite for the new lessons.

#### Dependencies

- Step 8 (#8): `ArrayView` version 2 and the arrays lessons.
- Step 7 (#7): complexity components.
<!-- issue-9:end -->

#### Work log

**2026-12-13 to 2026-12-14: implemented on `feat/009-search-sort-visualizer`.** On `next`, step 8 was verified as merged (pull request #17, `main` at `79d7633`). The working tree was clean and the branch was already level with `main`. All step 9 work is uncommitted in the working tree. Nothing was pushed or merged.

Changes to the issue text made during the step (all are in the description above):

- **The nine tracers are named.** The issue counted nine algorithms with seven sorts, but its lesson list has six sorts. The seventh is JavaScript's built-in sort, which `choosing-a-sort` is about: its steps are hidden inside the engine, but every comparison it makes can be watched through the comparator, so that is what its visualizer records.
- **Binary search takes up to 15 numbers, each once.** Fifteen shows the halving better than eight, and with no repeats there is one right answer, the one `indexOf` gives. Finding the first of several copies is left to step 14, as the issue says.
- **Compare mode is kept in step by work**: one tick is one operation by each sort. Stepping both by their own steps would have compared pictures, not work. The table of bigger arrays was added because on 16 items the simple sorts often win, which is true and worth seeing, but only bigger arrays show why the faster sorts matter.
- **Counting sort's counter updates count as writes**, so that the comparison does not make it look nearly free.

What was built:

- **Nine lessons**, "Searching" (two) and "Sorting" (seven): linear search, binary search, bubble, selection, insertion, merge, quick and counting sort, and choosing a sort. Between 2,970 and 3,530 words each, every part present, nine illustrations, 23 new words, 45 things to try, 54 quiz questions, 27 interview questions, 18 exercises.
- **The sorts** (`src/visualizers/sorts.js`): six sorts as real code that counts comparisons, swaps and writes, tags equal values, and records its steps; `sortDefinition.js` for their visualizers.
- **`BarsView`**, with a running tally, a key, the helper row, the held card, the pivot and the boundary, motion that slides swapped and shifted bars, and widths that fit the box.
- **Ten visualizers**: `linear-search`, `binary-search`, `bubble-sort`, `selection-sort`, `insertion-sort`, `merge-sort`, `quick-sort`, `counting-sort`, `builtin-sort`, and the explorer `sort-compare`.
- **Input controls**: the fix offered for an unsorted list, and making an array of a chosen size and arrangement (`arrangements.js`).
- **Ruled-out cells** in the array view, crossed through.
- **Tables that link to lessons**, and the summary table of the sorts.
- **A fourth speed**, Very fast, for long sorting runs.

Defects found and fixed along the way:

- **Caught by the tests written for this step:**
  - Search results that began with a number, which the harness requires to be sentences: "The value 2 is at position 2".
  - The built-in sort's steps were identical for "smallest first" and "largest first" on equal values, so a change of comparator changed nothing on screen. Each step now names the comparator it used.
  - The comparison reported "operations so far" as the tick, not as the operations the shown step had done, which a step doing two operations at once made disagree with its own tally.
  - The repeatable generator for the table of bigger arrays used the low bits of its state, which repeat after a few draws: the "random" arrays were barely random. It now uses the high bits.
  - Two quiz questions stated outputs their code did not print (a merge that stops when one half runs out, and a partition with the pivot left out); both were caught by running them, before they shipped.
  - Counting sort's explanation of a missing counter said the rebuild never reaches it. JavaScript grows the array instead; the count is `NaN` and the loop runs no times. The text now says so.
- **Found only in Chrome or by looking at the pages:**
  - Bars had a fixed width, so eight bars stuck out of the stage beside the code and sixteen did not fit the comparison. They now share the box's width.
  - Linear search's last step forgot the positions it had crossed out.
  - The choosing-a-sort illustration's last box was cut off at the bottom.
  - The label "i + 1" under bubble sort's bars crowded narrow bars; the compared pair is highlighted anyway, so it was dropped.

Files added:

```
src/content/lessons/searching/linear-search.js
src/content/lessons/searching/binary-search.js
src/content/lessons/sorting/bubble-sort.js
src/content/lessons/sorting/selection-sort.js
src/content/lessons/sorting/insertion-sort.js
src/content/lessons/sorting/merge-sort.js
src/content/lessons/sorting/quick-sort.js
src/content/lessons/sorting/counting-sort.js
src/content/lessons/sorting/choosing-a-sort.js
src/components/figures/lessons/FigureLinearScan.vue
src/components/figures/lessons/FigureBinaryHalving.vue
src/components/figures/lessons/FigureBubblePass.vue
src/components/figures/lessons/FigureSelectionRounds.vue
src/components/figures/lessons/FigureInsertionHand.vue
src/components/figures/lessons/FigureMergeSplit.vue
src/components/figures/lessons/FigureQuickPartition.vue
src/components/figures/lessons/FigureCountingTally.vue
src/components/figures/lessons/FigureSortChooser.vue
src/visualizers/sorts.js
src/visualizers/sortDefinition.js
src/visualizers/arrangements.js
src/visualizers/views/BarsView.vue
src/visualizers/explorers/compareModel.js
src/visualizers/explorers/SortCompare.vue
src/visualizers/definitions/linear-search.js
src/visualizers/definitions/binary-search.js
src/visualizers/definitions/bubble-sort.js
src/visualizers/definitions/selection-sort.js
src/visualizers/definitions/insertion-sort.js
src/visualizers/definitions/merge-sort.js
src/visualizers/definitions/quick-sort.js
src/visualizers/definitions/counting-sort.js
src/visualizers/definitions/builtin-sort.js
src/visualizers/definitions/sort-compare.js
tests/unit/sorts.test.js
tests/unit/sort-views.test.js
```

Files changed:

```
IMPLEMENT.md                                 step 8 completed, step 9 work log, architecture notes
README.md                                    searching and sorting, bars, the comparison, the built-in sort
CONTENT_GUIDE.md                             bars, sorts, arrangements, ordered lists, table links, words still reserved
src/content/curriculum.js                    the nine lessons
src/content/schema.js                        table links; links are not prose
src/content/validate.js                      table links checked
src/components/lesson/ProseBlocks.vue        linked table rows
src/visualizers/trace.js                     bars and counts snapshots; the discarded state
src/visualizers/views/ArrayView.vue          ruled-out cells, crossed through
src/visualizers/VisualizerShell.vue          the bars view; a trace's own "counted" sentence
src/visualizers/LessonVisualizer.vue         passes a definition's arrangements to the editor
src/visualizers/InputEditor.vue              the fix button; making an array
src/visualizers/inputs.js                    increasing lists, with a fix
src/visualizers/player.js                    a fourth speed; speeds per player
tests/unit/content.test.js                   module order; the summary table against the lessons and the code
tests/unit/figures.test.js                   nine new illustrations
tests/unit/visualizer-tracers.test.js        nine new test cases; the bars view; lists of 15 for searching
tests/unit/visualizer-explorers.test.js      the comparison of sorts
tests/unit/visualizer-trace.test.js          the new snapshot fields
tests/unit/visualizer-inputs.test.js         fixes in parseInput
tests/unit/visualizer-player.test.js         the fourth speed
tests/unit/visualizer-ui.test.js             the fourth speed
tests/unit/complexity-components.test.js     fixes in parseInput
tests/unit/pages.test.js                     the landing page's list of topics
```

No file was removed. No dependency was added or changed.

Validation results:

| Check | Result |
| --- | --- |
| `npm test` | Passed: 4,234 tests in 53 files (3,545 in 51 before this step). No Vue warnings in the output. |
| `npm run build` | Passed with no errors or warnings. Main bundle 114.6 kB, unchanged. The lesson page grew from 83.7 kB to 96.9 kB (29.6 kB gzipped), mostly the bars view, which the shell imports. The sorts are 20.2 kB and the comparison 8.0 kB, each fetched only by a lesson that uses them; each new lesson is 19 to 25 kB. |
| Clean copy: `npm ci`, `npm test`, `npm run build` on only the files that would be committed | Passed. |
| `npm run dev` on port 5190 | Every new lesson's three phases used in Chrome: every demo stepped to the end, every preset, an array made, an unsorted list fixed, the comparison played, changed and counted on bigger arrays, every quiz opened. No message in the console, so no Vue warning. |
| Browser check of the production build in Chrome | Passed: 109 of 109 checks. |
| Accessibility scan (axe, WCAG 2.1 A and AA) in Chrome | No violations in any of 30 states. |
| The twenty-one earlier lessons, every phase, at 1280 and 360 px | No sideways scrolling, nothing sticking out, no axe violation, no console message on any of 126 pages. |
| The step 8 browser check, run again | 153 of 154: the one difference is the dashboard's total, now 30 lessons. |
| TypeScript files or `lang="ts"` | None. |

The browser check and the scans were run with throwaway scripts that borrow Playwright and axe from another project on the same machine; they are not part of this repository. The check covered:

- **Every new lesson, every phase:** opens from its address, no sideways scrolling, axe clean.
- **The searches:** linear search crosses out what it has looked at; binary search draws low, middle and high and finds 33 in 2 looks against linear search's 6; an unsorted array is explained and left alone until "Put them in order" is pressed, then searched.
- **The sorts:** every demo ends sorted with every bar done and its tally shown; selection sort ends with 5b before 5a; counting sort fills its result row with no comparisons; merge sort's merged row, quick sort's pivot and boundary, insertion sort's card; an array of 6 made in reversed order is sorted with 15 comparisons.
- **The built-in sort:** every question explained as text, ending with [1, 10, 100, 25, 9]; the summary table links to all six sorts and the links work.
- **The comparison:** one set of controls plays both, never more operations than ticks; the end says which finished first; the table of four sizes; changing the sorts and arrangement starts again; the experiment is marked done.
- **Motion:** a swap slides the bars; with reduced motion bars change at once and GSAP is never fetched.
- **Quizzes and map:** every right answer accepted in all nine quizzes; every new lesson linked from the map.
- **Widths:** every new lesson's Learn and Experiment at 320 and 360 px, and the comparison with its table at 768 px, with no sideways scrolling and nothing sticking out.
- **Illustrations:** each drawn with nothing cut off.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| Every sorting trace ends with the input correctly sorted, for any valid input | Met. Each sort is checked against JavaScript's own sort on more than 150 arrays per sort, the edge cases included, and the harness runs every preset and hundreds of inputs through each visualizer. |
| Binary search returns the right index or "not found", and never reads outside the array | Met. Checked against `indexOf` for every value present and values absent at both ends and between, on arrays of every length from 0 to 15; every middle it looks at is inside the search range and the array. |
| The comparison and swap counts shown are the counts of operations actually performed | Met. They come from counters in the code; the tests check them against n(n − 1)/2 and the other formulas, and check that the running counts only grow and end at the run's totals. |
| Stable sorts keep equal items in their original order, and the visualizer can show this with labelled duplicates | Met. Bubble, insertion, merge and counting sort keep the order on every array tried; selection and quick sort are shown breaking it. Duplicates are labelled a, b, c. |
| Compare mode keeps both algorithms in step and makes the difference in work visible | Met, in step by operations; checked tick by tick, including after the shorter run has finished. |
| All nine lessons pass content validation | Met. |
| Views work at 320 px and by keyboard; under reduced motion bars change without animation | Met. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **The nine lessons, 54 quiz questions and 45 experiment tasks have been read by nobody but their author.** The checks prove the code, the answers and the word order; they cannot judge whether a beginner follows partitioning or merging. This needs the owner's eyes most.
- **Not tried with a real screen reader.**
- **The built-in sort's trace depends on the browser.** Chrome's engine is what the tests and checks ran; another browser may ask different questions, which the visualizer says. The claims in `choosing-a-sort` about Chrome's sort (merging, insertion sort for short runs, adaptive, stable) are about Chrome; stability is required of every browser since 2019.
- **The counts are operations, not times,** and they weigh a comparison, a swap and a write the same. Merge sort's writes make it lose to insertion sort on 16 random items; the lessons and the table say why, but a learner may be surprised.
- **Quick sort uses the last item as its pivot,** as taught, so the comparison's sorted and nearly sorted arrangements show its worst case. Better pivots are explained, not built.
- **Binary search lists hold at most 15 numbers, each once.** Repeated values are left to step 14.
- **The lesson page is 13 kB larger**, because the shell imports the bars view for every visualizer. Fetching views on demand, as GSAP now is, would win it back; not done in this step.
- **Exercises still cannot be run on the page.** That is step 11.
- **Dev-dependency advisories** are unchanged: 5 moderate, all under `@vue/test-utils`, none shipped to the browser.
- **Issue descriptions** for #1–#9 are still empty on GitHub. The description for #9 above was revised in this step.

How the merge was to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/visualizers/sorts.js`, `src/content/lessons/sorting/merge-sort.js` and `src/visualizers/explorers/SortCompare.vue`), and `IMPLEMENT.md` on `main` should show step 9 as `WAITING FOR MANUAL MERGE`. Step 10 then needs its issue and branch created; only issue descriptions can be written here if GitHub access is not available.

---

### Step 10 · Issue #19 · Coding playground, recursion and backtracking

- **Branch:** `feat/010-recursion-playground` (created from `main` at `7908526` on 2026-12-15)
- **Status:** `COMPLETED` (merged into `main` through pull request #20, verified 2026-12-17)
- **Depends on:** steps 5 and 6
- **Combines:** the old step 10 (Recursion and Backtracking Visualizer) and the old step 11 (JavaScript coding playground)

<!-- issue-10:start -->
#### Objective

Two things the rest of the course needs. First, a real coding playground: learners write JavaScript, run it in a sandbox and see genuine output, errors and test results, and every lesson's exercises become runnable. Second, recursion made visible: learners watch the call stack grow and shrink, see the tree of calls a recursive function makes, and watch backtracking explore choices, hit dead ends and undo them.

#### Scope

In scope:

- The JavaScript coding playground: sandboxed runner, editor, tests, problem mode and the `/playground` route.
- Runnable exercises in every existing lesson, counted in progress when all tests pass.
- The "Recursion and backtracking" module with its lessons, views and tracers.

Out of scope:

- A Python runner (the runner interface leaves room for one).
- Memoization and dynamic programming (step 14). Recursion trees here only mark repeated calls.
- Trees as a data structure (step 12).

#### Implementation tasks

Playground:

- [ ] Sandbox: code runs in a Web Worker with no DOM, and with network and import APIs removed. A time limit is enforced by terminating the worker, so infinite loops cannot freeze the page. Output volume is capped.
- [ ] Runner interface with one implementation (`javascript`), shaped so a Python runner can be added later.
- [ ] Editor: CodeMirror 6 with JavaScript highlighting, line numbers, and a documented way to leave the editor with the keyboard.
- [ ] Panels: input, output, console (log, warn, error), errors with line numbers.
- [ ] Tests: example test cases, custom test cases the learner adds, expected versus actual with a readable difference, and a pass/fail summary.
- [ ] Problem mode: statement, examples, constraints, hints, and several approaches (brute force and optimized), each with explanation and complexity, behind a deliberate "reveal".
- [ ] Measured run time is shown as "measured on this device, varies between runs", apart from the complexity estimate.
- [ ] `/playground` route: a free scratchpad and a problem list drawn from all lessons' exercises.
- [ ] Lesson exercise cards become runnable; passing all tests records the exercise in the progress store.
- [ ] New dependencies: `codemirror` and the CodeMirror JavaScript language packages.

Recursion and backtracking:

- [ ] Lessons, each with all 19 parts: `recursion-intro` (nesting dolls), `base-case-and-recursive-case`, `the-call-stack`, `recursion-trees` (why naive Fibonacci repeats work), `recursion-vs-loops`, `backtracking-intro` (finding a way through a maze), `subsets`, `permutations`, `n-queens`.
- [ ] Views: `CallStackView` (frames pushed and popped, with arguments and return values), `RecursionTreeView` (grows as calls happen; repeated calls marked), `BacktrackingTreeView` (choices, dead ends, undo), `BoardView` for N-Queens.
- [ ] Tracers: factorial, sum of a list, power, Fibonacci, subsets, permutations, N-Queens. Input limits keep traces small and are explained to the learner.
- [ ] The call stack and the recursion tree stay linked: the active frame is the active tree node.
- [ ] The recursion lessons' exercises run in the playground.

#### Acceptance criteria

- [ ] Output, errors and test results come from actually executing the learner's code.
- [ ] An infinite loop is stopped with a clear message and the page stays responsive.
- [ ] Learner code cannot reach the page's DOM, storage or the network.
- [ ] Runtime and syntax errors show the message and the line.
- [ ] Custom test cases can be added, edited, removed and run.
- [ ] Every exercise in every lesson runs, and its reference solution passes in the browser sandbox.
- [ ] Measured time and complexity estimates are never presented as the same thing.
- [ ] The call stack shown at each step matches the real chain of active calls, and return values flow back up frame by frame.
- [ ] Backtracking shows each choice, dead end and undo, and finds every valid solution for the given input.
- [ ] A missing base case is demonstrated safely (a capped trace with an explanation), never a frozen page.
- [ ] All lessons pass content validation. Views work at 320 px and by keyboard.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- Runner core: return values, console capture, thrown errors, syntax errors, deep equality of results, output cap.
- Timeout handling with a controllable worker stand-in.
- Test-case manager: add, edit, remove, run, summary.
- Sandbox guard: the removed APIs are not reachable from learner code.
- Content suite: every exercise's solution passes and its starter fails, through the same runner core.
- Recursion tracers against direct computation: factorial, Fibonacci, subset count 2ⁿ, permutation count n!, known N-Queens solution counts.
- Stack depth in the trace equals the real recursion depth; every push has a matching pop. Step and depth caps are enforced.

#### Dependencies

- Step 5 (#5): lesson engine and exercise cards.
- Step 6 (#6): visualizer engine and quiz engine.
- Steps 7–9: their lessons' exercises become runnable here.
<!-- issue-10:end -->

#### Work log

**2026-12-15: started.** On `next`, step 9 was verified as merged: `origin/main` (`7908526`, pull request #18) contains the tip of `feat/009-search-sort-visualizer` and the two have no differences. The owner had already created issue #19 with the description above (the Dependencies section was left out on GitHub, and the text there starts with a line reading "Description:"). A branch named `-feat/010-recursion-playground`, with a leading hyphen, exists on the remote at `7908526` with no commits of its own; Git refuses a local branch name that starts with a hyphen, so the planned name `feat/010-recursion-playground` was created from `main` instead and the hyphenated branch was left alone. The working tree was clean.

**2026-12-15 to 2026-12-16: implemented on `feat/010-recursion-playground`.** All step 10 work is uncommitted in the working tree. Nothing was pushed or merged.

What was built:

- **The playground.** A runner core that runs learner code and an exercise's tests and reports exactly what happened (`src/playground/javascript/core.js`); a fresh sandbox worker for every run, with a guard that removes the network, storage, messaging and code-from-text functions, a 3-second limit enforced by ending the worker, and a 1,000-line output cap; CodeMirror 6 as the editor; a workspace with input fields, Run, Run the tests, Stop and Start again, an error report with the line marked in the editor and a plain-words hint, Output, Console and Tests tabs, the learner's own tests, and measured times labelled as measured. `/playground` has a scratchpad and every one of the 68 coding exercises; `/playground/:exerciseId` has one exercise with hints one at a time and every solution behind its own reveal. Every exercise card on a lesson page opens the same workspace in place. Passing an exercise's own tests records it as solved; the learner's code and tests are kept on the device.
- **Recursion and backtracking.** Nine lessons in the two topics the curriculum already had: Recursion (`recursion-intro`, `base-case-and-recursive-case`, `the-call-stack`, `recursion-trees`, `recursion-vs-loops`) and Backtracking (`backtracking-intro`, `subsets`, `permutations`, `n-queens`), each with all 19 parts, a new illustration, a demonstration, an experiment, 6 quiz questions, 3 interview questions and 2 runnable exercises (33 solutions in all). Ten visualizers: `open-dolls`, `sum-list`, `missing-base-case`, `factorial`, `fibonacci`, `power` (calling itself, a loop, repeated squaring), `maze`, `subsets`, `permutations`, `n-queens`. Four views: the calls in progress, a tree of calls, a tree of choices, and a board.

Changes to the issue text, and choices made where it left room:

- **Two topics, not one module.** The issue said "the Recursion and backtracking module"; the curriculum already had "Recursion" (beginner) and "Backtracking" (intermediate) as separate topics, and the landing page names both, so the lessons went into those two.
- **The editor's JavaScript comes from `@lezer/javascript` directly**, written out in `editorLanguage.js`, instead of `@codemirror/lang-javascript`, which was installed, measured and removed: it brings completion and linting that the playground does not use. New dependencies: `@codemirror/state`, `view`, `commands`, `language`, `@lezer/highlight` and `@lezer/javascript`. The meta package `codemirror` was not needed.
- **`import` is refused by reading the code**, not only by removing functions: the grammar finds `import` statements, `import(...)` and `import.meta`, and `eval`, the `Function` constructors and `setTimeout` with a string are replaced so code cannot be built from text to get round it. A strict content security policy for the worker file was added to `vercel.json` as a second layer.
- **A maze tracer was added** for `backtracking-intro`, which the issue's tracer list did not include; the lesson's picture is a maze. The issue's tracers are all there.
- **Input limits** keep every run under 100 steps, which the tests require: Fibonacci up to n = 6, permutations of up to 3 items, subsets of up to 4, N-Queens up to a 4 × 4 board (a 5 × 5 board makes 54 calls and over 300 steps), mazes up to 5 × 5. The lessons explain the growth with tables and the exercises go further (`countQueens(8)`).
- **A missing base case is shown with the real code.** The visualizer stops after 10 calls and says so; the test harness runs the code shown and checks that it really ends in a RangeError, with the trace matching the start of its real output.
- **Two earlier lessons were reworded** so that "stack" and "tree" could be taught: counting sort said the trays were "stacked", and conditions compared a branch to a tree's.
- **Not done: N-Queens beyond 4 in the visualizer, and Python.** Both are explained above or in the issue's "out of scope".

Defects found and fixed during the step:

- Exercise data reached the worker wrapped by Vue and could not be posted (`DataCloneError`); the runner now posts a plain copy and reports a failure to post instead of waiting.
- The editor could stick out of its box on narrow problem pages: its grid column grew to the longest line.
- The tree of choices was shrunk to fit by the site-wide `svg { max-width: 100% }`, making N-Queens unreadable; it is now drawn at full size and scrolls, keeping the call running now in view, and its labels have a halo so lines do not cross them.
- The maze was drawn with the chessboard's light and dark squares, which looked like a state; only the queens' board is checkered now.
- Test results sat in a box inside the tab's box; difference sentences began with a small letter; a few result sentences began with a digit, which the harness refuses.
- Lesson checks caught: a walkthrough line not explained, a step pointing at a blank line, short texts, a bug question whose fix was a trick (replaced with a real mistake, `slice` for `pop`), `**` in an exercise rule read as bold.
- A maze example and a preset that were meant to show dead ends did not hit any; both were redrawn.

Files added:

- Playground: `src/playground/` (`javascript/core.js`, `javascript/guard.js`, `javascript/sandbox.worker.js`, `javascript/source.js`, `javascript/editorLanguage.js`, `runner.js`, `useRunner.js`, `languages.js`, `tests.js`, `format.js`, `equality.js`, `literal.js`, `limits.js`, `kinds.js`, `problems.js`), `src/stores/playground.js`, `src/components/playground/` (`CodeEditor.vue`, `ExerciseWorkspace.vue`, `TestResults.vue`, `CustomTests.vue`, `RunConsole.vue`, `RunError.vue`), `src/components/lesson/ExerciseStatement.vue`, `src/components/lesson/ExerciseSolution.vue`, `src/pages/PlaygroundPage.vue`, `src/pages/ProblemPage.vue`, `plugins/exercise-index.js`.
- Recursion: `src/visualizers/recursion.js`, `src/visualizers/treeLayout.js`, `src/visualizers/views/` (`CallStackView.vue`, `TreeDiagram.vue`, `RecursionTreeView.vue`, `BacktrackingTreeView.vue`, `BoardView.vue`), ten definitions in `src/visualizers/definitions/`, nine lessons in `src/content/lessons/recursion/` and `src/content/lessons/backtracking/`, nine figures (`FigureNestingDolls`, `FigureCinemaRows`, `FigureCallStack`, `FigureFibTree`, `FigureLoopVsCalls`, `FigureMazeBacktrack`, `FigureSubsetChoices`, `FigurePermutationTree`, `FigureQueensBoard`).
- Tests: `playground-values`, `playground-core`, `playground-runner`, `playground-workspace`, `playground-pages`, `recursion`.

Files changed: `ExerciseCard.vue` (runnable in place), `LessonUnderstand.vue`, `BaseField.vue` (a textarea option and a `code` option), `icons.js` (a stop icon), `curriculum.js`, `conditions.js`, `counting-sort.js`, `HomePage.vue` (the playground moved to "ready"), `navigation.js`, `routes.js`, `progress.js` (`exerciseOf`), `tokens.css` and `contrast-pairs.js` (two editor colours), `VisualizerShell.vue` (four views fetched on demand), `trace.js` (three snapshots), `vite.config.js` (the plugin, module workers), `vercel.json`, `package.json` and `package-lock.json`, the tests listed under validation, `README.md`, `CONTENT_GUIDE.md` and this file.

Validation:

| Check | Result |
| --- | --- |
| `npm test` | 5,294 tests in 59 files pass, with no Vue warnings. |
| `npm run build` | Passes with no warnings. The editor (106 kB compressed) and its grammar (41 kB) load only when an editor opens; the sandbox worker is 148 kB, fetched on the first run. The lesson page fell from 96.9 kB to 85.3 kB, because the exercise parts are now a separate chunk; the first page load is 116.1 kB. |
| Clean copy (`npm ci`, tests and build on only the 352 files that would be committed) | Passes. |
| `npm audit` | 5 moderate advisories, all under `@vue/test-utils` and unchanged; none in what is shipped (`npm audit --omit=dev`: 0). |
| Browser check of the production build in Chrome | 132 of 132. |
| Accessibility scan (axe, WCAG 2.1 A and AA) | No violations in 32 states: 27 lesson pages and 5 with the playground (the page, an error with the console open, a problem, a problem with failing tests, a lesson with an editor open). |
| Development server | The playground runs and every new page opens with no console message. |
| TypeScript files | None. |

The browser check used throwaway scripts that borrow Playwright and axe from another project on this machine. It covered: every new lesson, every phase, at 1280 and 360 px, with no sideways scrolling and nothing sticking out; every right quiz answer accepted in all nine quizzes; the dolls drawn newest on top; factorial four frames deep; fib(4)'s nine calls with four marked "again"; the missing base case cut off at 10 calls; power's three ways counted; the maze's four dead ends; 8 subsets, 6 orders, N-Queens' answers and dead ends; no animation library fetched under reduced motion; the playground's scratchpad running, an error with its line, the console, a loop stopped after 3 seconds with the page still answering, `fetch`, storage, the page, `navigator` and `eval` out of reach, `import` refused; Tab indenting and Esc then Tab leaving the editor; a problem failing on its starter, solved by its solution, counted on the dashboard; hints one at a time; an exercise solved in place on its lesson page and its code still there after a reload; 320 px on the playground and a problem page; the thirty earlier lessons in every phase with no sideways scrolling; and no console error, warning or failed request anywhere.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| Output, errors and test results come from actually executing the learner's code | Met. Everything shown comes from `runJob`, run in the worker; the tests drive the same core. |
| An infinite loop is stopped with a clear message and the page stays responsive | Met. Checked in Chrome: stopped at 3 seconds, the page answered at once; unit-tested with a controllable worker stand-in. |
| Learner code cannot reach the page's DOM, storage or the network | Met for what a worker can reach: no page, cookies or `localStorage` exist in a worker, and the guard removes the rest. Checked in Chrome and in a fresh JavaScript realm in the tests. See the limitations. |
| Runtime errors and syntax errors show the message and the line | Met. Syntax error lines come from reading the code; see the limitations for the cases that have none. |
| Custom test cases can be added, edited, removed and run | Met, up to 12 per exercise, kept on the device. |
| Every exercise in every lesson runs, and its reference solution passes in the browser sandbox | Met: the content tests run all 68 exercises' 88 solutions through the runner core; the browser check solved exercises in the real sandbox. |
| Measured time and complexity estimates are never presented as the same thing | Met. Times say "measured on this device" and that they are not the time complexity; solutions say their costs are estimates. |
| The call stack shown at each step matches the real chain of active calls, and return values flow back up frame by frame | Met. Tested for every recursive visualizer: one call starts or finishes per step, the depth is the real one, every value is handed back on its own step. |
| Backtracking shows each choice, dead end and undo, and finds every valid solution for the given input | Met. Subsets, orders and queen placements are checked against answers worked out another way (counting in binary, the next order, all n to the n boards). |
| A missing base case is demonstrated safely (a capped trace with an explanation), never a frozen page | Met, in the visualizer and in the playground (a RangeError, explained). |
| All lessons pass content validation. Views work at 320 px and by keyboard | Met. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **The nine lessons, 54 quiz questions, 27 interview answers and 18 exercises have been read only by their author.** The checks prove the code, the answers and the word order, not that a beginner can follow the call stack or N-Queens.
- **The sandbox is a worker, not a separate site.** A worker on the same origin could still use what the guard does not know about, if a browser adds a new network function; the content security policy on Vercel covers that in production, but it cannot be tried before deployment, and does not apply to `npm run dev` or `vite preview`.
- **Tests can be fooled on purpose**: code can print the expected answers, or change JavaScript's built-in objects. They run on the learner's own device and only affect the learner's own progress; they are for learning, not grading.
- **Code that waits** (`setTimeout`, promises) is not followed: a run ends when the code's first pass ends.
- **Syntax error lines** come from reading the code with the editor's grammar; a few errors the grammar accepts (other than declaring a name twice) are reported without a line. Error lines in Safari's stacks have not been tried.
- **Every run starts a new worker**, which takes a moment the first time the worker file is fetched.
- **Not tried with a real screen reader**, and the editor has only been tried by keyboard in Chrome.
- **Older exercises keep their single solution**; the new ones have two where there is more than one good way.
- **Dev-dependency advisories** are unchanged.
- **Issue descriptions** for #1–#9 are still empty on GitHub; #19 has the step 10 text without its Dependencies section.

How the merge is to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/playground/javascript/core.js`, `src/content/lessons/recursion/the-call-stack.js` and `src/visualizers/views/TreeDiagram.vue`), and `IMPLEMENT.md` on `main` should show step 10 as `WAITING FOR MANUAL MERGE`. Step 11 then needs its issue (the description is in its section below) and its branch, `feat/011-lists-hashing-patterns`.

**2026-12-17: merge verified.** The owner committed the step as `b5feeea` and merged it through pull request #20 (`b97617e`). `origin/main` contains `b5feeea`, and the branch and `main` have no differences.

---

### Step 11 · Issue #21 · Linked lists, stacks, queues, hash tables and array patterns

- **Branch:** `feat/011-lists-hashing-patterns` (created by the owner; level with `main` at `b97617e` when the step began)
- **Status:** `COMPLETED` (merged into `main` through pull request #22, verified 2026-12-17)
- **Depends on:** steps 8, 9 and 10
- **Combines:** the old steps 12 (Linked list, stack and queue visualizers), 13 (Hash table visualizer) and 14 (Two pointers, sliding window and prefix sums)

The issue description, ready to paste into GitHub, is between the markers.

**Lesson list changes (2026-12-17, before the lessons were written):**

- `binary-search-patterns` became two lessons, `binary-search-variations` (first and last occurrence, insertion point, rotated sorted arrays) and `searching-on-the-answer` (binary search over possible answers, with no array), so that searching on the answer has its own visualizer, demonstration and experiment. Step 11 therefore has 23 lessons, not 22.
- Two lesson ids were changed because a lesson may not share its id with a topic (`tests/unit/curriculum.test.js`): `prefix-sums` is `prefix-sums-intro`, and the first binary search lesson is `binary-search-variations`, not `binary-search-patterns`.
- The issue text below is unchanged.

<!-- issue-11:start -->
#### Objective

Teach the classic linear structures beyond arrays (linked lists, stacks and queues) and show what each makes cheap and what it makes costly compared with an array; show how hash maps and hash sets find things in a single step, and what collisions are; and teach the array patterns (two pointers, sliding window, prefix sums, binary search patterns) that turn slow nested-loop solutions into fast ones, with the signs that each one applies.

#### Scope

In scope:

- The topics "Linked lists", "Stacks and queues", "Hash maps and hash sets", "Two pointers", "Sliding window", "Prefix sums" and "Binary search patterns", with their lessons.
- The views and tracers they need, and labs for the linked list, the stack, the queue and the hash table.
- Runnable exercises for every lesson, in the playground from step 10.

Out of scope:

- Monotonic stacks and queues (step 14).
- Priority queues and heaps (step 12).
- Graph searches that use a queue or a stack (step 13).

#### Implementation tasks

Linked lists, stacks and queues:

- [ ] Lessons, each with all 19 parts: `linked-lists-intro` (a treasure hunt where each clue points to the next), `singly-linked-list-operations`, `doubly-linked-lists`, `reversing-a-linked-list`, `fast-and-slow-pointers` (middle node, cycle detection), `stacks` (a pile of plates), `stack-applications` (matching brackets, undo), `queues` (a line at a counter), `circular-queues-and-deques`.
- [ ] Views: `LinkedListView` (nodes and arrows, pointer labels, arrows rewired one at a time), `StackView`, `QueueView`.
- [ ] Tracers: insert and delete at the head, the tail and the middle; search; reverse; find the middle; detect a cycle; push, pop, peek; bracket matching; enqueue, dequeue; a circular buffer wrapping round.
- [ ] Labs for each structure, with the cost of every operation shown beside the array equivalent.
- [ ] "Stack" and "call stack" are already taught (step 10, `the-call-stack`): `stacks` builds on them and teaches the operations instead of listing "stack" again.

Hash tables:

- [ ] Lessons, each with all 19 parts: `hashing-intro` (a coat check: the ticket number says which hook), `hash-functions`, `collisions-chaining`, `collisions-open-addressing`, `load-factor-and-resizing`, `maps-and-sets-in-javascript` (`Map`, `Set`, objects), `hashing-patterns` (counting, two-sum, removing duplicates, grouping anagrams).
- [ ] View: `HashTableView` with buckets, the hash of a key worked out step by step, chains or probe sequences on a collision, and every key rehashed when the table grows.
- [ ] Tracers: insert, look up and delete with chaining and with linear probing; resize; counting; two-sum with a map.
- [ ] The learner chooses the table size and the hash function, to cause collisions on purpose.

Array patterns:

- [ ] Lessons, each with all 19 parts: `two-pointers-opposite-ends` (a pair with a target sum in sorted data), `two-pointers-same-direction` (removing duplicates in place), `sliding-window-fixed`, `sliding-window-variable` (the longest stretch without a repeat), `prefix-sums` (range totals in one step), `binary-search-patterns` (first and last occurrence, insert position, rotated array, searching on the answer).
- [ ] `ArrayView` extended with a window bracket, moving pointers and a row of running totals.
- [ ] Each lesson shows the brute-force way beside the pattern, with both operation counts.
- [ ] Tracers for every problem named above.
- [ ] These lessons come before the backtracking lessons in teaching order, so they must not use the words those lessons teach ("backtracking", "dead end", "subset", "permutation", "constraint", "pruning").

#### Acceptance criteria

- [ ] Pointer changes are shown one at a time, in the order the code makes them.
- [ ] Operations on empty structures are handled and explained.
- [ ] Stacks and queues behave strictly last in, first out and first in, first out.
- [ ] The bucket shown for a key is the one the displayed hash function really gives.
- [ ] Collisions, chains, probe sequences and deletion markers are shown correctly, and resizing rehashes every key visibly.
- [ ] Average and worst hashing costs are both explained and can be reproduced in the visualizer.
- [ ] Pattern and brute force give the same answer on every input, and the difference in work is visible.
- [ ] Window edges and pointer moves match the highlighted code line at every step.
- [ ] Binary search variants stop and return the right index on all inputs, duplicates and empty arrays included.
- [ ] All lessons pass content validation, and every exercise runs in the playground with its solutions passing.
- [ ] Views work at 320 px and by keyboard.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- List, stack and queue tracers against reference implementations over random sequences of operations.
- Cycle detection on lists with and without a cycle; reversing empty, one-item and long lists.
- Bracket matching on balanced, unbalanced and interleaved input.
- Table tracers against `Map` and `Set` over random sequences of operations; forced collisions, deleting under open addressing, resize thresholds.
- Every pattern tracer against a brute-force reference over random inputs; the edge cases of every binary search variant.
- Content suite for the new lessons, exercises run through the playground's runner core.

#### Dependencies

- Step 8 (#8): arrays and `ArrayView`.
- Step 9 (#9): binary search, which the binary search patterns extend.
- Step 10 (#19): the playground, the call stack lesson that teaches "stack", and the call tracker.
<!-- issue-11:end -->

#### Work log

**2026-12-17: started.** On `next`, step 10 was verified as merged: `origin/main` (`b97617e`, pull request #20) contains the step's commit `b5feeea`. The owner had already created issue #21 with the description above (without its Dependencies section) and the branch `feat/011-lists-hashing-patterns`, level with `main`. The working tree was clean.

**2026-12-17: implemented on `feat/011-lists-hashing-patterns`.** All step 11 work is uncommitted in the working tree. Nothing was pushed or merged.

What was built:

- **Seven topics, 23 lessons**, each with all 19 parts, a new illustration, a demonstration, an experiment, 6 quiz questions, 3 interview questions and 2 runnable exercises: Linked lists (`linked-lists-intro`, `singly-linked-list-operations`, `doubly-linked-lists`, `reversing-a-linked-list`, `fast-and-slow-pointers`), Stacks and queues (`stacks`, `stack-applications`, `queues`, `circular-queues-and-deques`), Hash maps and hash sets (`hashing-intro`, `hash-functions`, `collisions-chaining`, `collisions-open-addressing`, `load-factor-and-resizing`, `maps-and-sets-in-javascript`, `hashing-patterns`), Two pointers (`two-pointers-opposite-ends`, `two-pointers-same-direction`), Sliding window (`sliding-window-fixed`, `sliding-window-variable`), Prefix sums (`prefix-sums-intro`), Binary search patterns (`binary-search-variations`, `searching-on-the-answer`). In all: 61 new terms, 138 quiz questions, 69 interview questions, 46 exercises with 85 solutions, 92 experiment tasks, about 86,000 words.
- **23 visualizers**: walking a list, the operations of a singly and of a doubly linked list, reversing, the middle node, finding a loop; push, pop and peek, bracket matching, a queue, a circular queue, a deque; a hash table (chaining or linear probing, four hash functions, 1 to 11 buckets), a table that grows, counting with a Map and a Set, two-sum; a pair with a target sum, removing repeats, the largest sum of k in a row, the longest stretch with no repeat, prefix sums, three binary search variants, a rotated sorted array, and searching on the answer. Each pattern visualizer offers the brute-force way as a choice where a run of it stays short, and always reports the other way's count on the same input, worked out by running it.
- **Four labs** (linked list, stack, queue, hash table), sharing one component: every operation runs for real as a trace and is counted beside an array doing the same job, counted by running real code too.
- **The engine pieces** listed in section 4 under "Since step 11": six views, three new input kinds, `listOps.js`, `hashOps.js`, `codeLines.js`.

Changes to the issue text, and choices made where it left room:

- **23 lessons, not 22, and two ids changed** (recorded above, before the lessons were written): searching on the answer has its own lesson, and `prefix-sums` and the first binary search lesson were renamed because a lesson may not share its topic's id.
- **"The cost of every operation beside the array equivalent"** is counted, not stated: the linked list lab runs the matching array operation from `arrayOps.js`; the stack lab compares a stack whose top is the end of an array with one whose top is the front; the queue lab compares a front position with `shift`; the hash lab compares an array of key-value pairs searched from the start.
- **"Average and worst hashing costs reproduced in the visualizer"**: the learner chooses the hash function (adding up letter codes, mixing them in order, the first letter only, the length only) and the number of buckets (down to 1), so a crowded table and a well-spread one can be set side by side; each run reports the entries or places looked at per command.
- **The running totals are drawn on the boundaries between cells**, one more than the cells, so that `prefix[i]` sits just before position `i`, like the readings of the distance counter in the lesson's picture.
- **The pattern visualizers keep runs under 100 steps**, so brute force is a choice only where its run stays short; where it would not (the longest stretch with no repeat), its count is still reported beside the window's.
- **The lessons were written in parallel**, by six writers working from one brief that fixed every lesson's terms, visualizers and rules, then checked as a whole: the validator across all lessons, the content tests, a read of the outside claims, and the browser check.
- **Words**: "node", "object", "pointer" and "null" are taught in `linked-lists-intro`. Words already used in their everyday sense ("head", "push", "key", "window" and others) are taught as phrases ("head node", "key-value pair", "fixed-size window"). `the-call-stack` was reworded to drop "Node" (the program), so that "node" could be taught.

Defects found and fixed during the step:

- A stack's or queue's `removed` value was read as a list of states, which threw; only lists now count as states.
- Since step 8, the first character of every string sat 4 px higher than the rest: the site's `li + li` margin. Every view drawing rows or piles of list items now resets it.
- A window's name widened the column of its first box, and boxes outside a window sat lower than those inside.
- A table holding keys alone showed "cat: null"; a table of one bucket said "1 buckets".
- The hash table controls said "collisions", "chaining" and "linear probing" in lessons before those words are taught; they now say "When two keys share a bucket", "Keep a list in each bucket" and "Try the next place along". Two notes said "two pointers" before its lesson; they now say "a slow pointer and a fast pointer".
- The doubly linked list's call step pointed at the function's first line instead of the call.
- The tracer checks caught: result sentences starting with a digit or not naming the answer, notes too short to read ("Print 2."), and pointer labels on positions past the end.
- Two page tests listed the ready topics by hand and expected "1 lessons"; the figure tests listed the 39 figures by hand. All now cover step 11.

Files added:

- Engine: `src/visualizers/listOps.js`, `hashOps.js`, `codeLines.js`; views `LinkedListView.vue`, `StackView.vue`, `QueueView.vue`, `HashTableView.vue`, `MapView.vue`; labs `explorers/structureLabs.js`, `StructureLab.vue`, `LinkedListLab.vue`, `StackLab.vue`, `QueueLab.vue`, `HashLab.vue`; 27 definitions (the 23 visualizers and the 4 labs).
- Content: 23 lessons in `src/content/lessons/{linked-lists,stacks-and-queues,hashing,two-pointers,sliding-window,prefix-sums,binary-search-patterns}/`, and 23 figures (`FigureTreasureHunt`, `FigureInsertNode`, `FigureTwoWayNodes`, `FigureReversePointers`, `FigureCycleChase`, `FigurePlateStack`, `FigureBracketStack`, `FigureQueueFront`, `FigureRingQueue`, `FigureHashBuckets`, `FigureHashSpread`, `FigureBucketChains`, `FigureProbeWrap`, `FigureLoadFactorGrow`, `FigureMapSetBanana`, `FigureTwoSumLookup`, `FigurePairPointers`, `FigureReadWrite`, `FigureWindowSlide`, `FigureWindowGrowShrink`, `FigureRunningTotals`, `FigureFirstLastInsert`, `FigureYesNoLine`).
- Tests: `tests/unit/structures.test.js`.

Files changed: `trace.js` (five snapshots, windows, totals), `inputs.js` (commands, characters, repeats), `VisualizerShell.vue`, `ArrayView.vue`, `StringView.vue`, `curriculum.js`, `the-call-stack.js`, the tests `visualizer-tracers`, `visualizer-explorers`, `visualizer-trace`, `content`, `figures` and `pages`, `README.md`, `CONTENT_GUIDE.md` and this file.

Validation:

| Check | Result |
| --- | --- |
| `npm test` | 6,920 tests in 60 files pass, with no Vue warnings. |
| `npm run build` | Passes with no warnings. Each view, lab and engine module is its own chunk, fetched when a lesson needs it; the lesson page grew from 85.3 kB to 93.0 kB (the recorder, the input parser and the array and string views), and the first page load is unchanged at 116.2 kB. |
| Clean copy (`npm ci`, tests and build on only the 440 files that would be committed) | Passes. |
| `npm audit` | Unchanged: 5 moderate advisories under `@vue/test-utils`; `npm audit --omit=dev`: 0. |
| Browser check of the production build in Chrome | 262 of 262. |
| Accessibility scan (axe, WCAG 2.1 A and AA) | No violations in 73 states: the 23 lessons in all three phases, and 4 labs after a run. |
| Figure lettering | No text cut off at the edge of any new figure at 1280 or 360 px. |
| Development server | The new pages, labs and the playground run with no console message. |
| TypeScript files | None. |

The browser check used throwaway scripts that borrow Playwright and axe from another project on this machine. It covered: every new lesson in every phase at 1280 and 360 px, with no sideways scrolling and nothing sticking out; every right quiz answer accepted in all 23 quizzes; the list walk printing 4 9 2 and reaching null; an insertion changing two arrows, one step each; a reversal turning arrows while the nodes stay in place; the middle node; a stack drawn top first; a circular queue of 4 places with the way round drawn; a hash worked out above the buckets; a deletion marker under linear probing; the old and new tables side by side while keys move; a window bracket; running totals on the boundaries; the four labs counting both ways, and two of them at 320 px; 114 exercises listed in the playground; five new exercises failing on their starters and solved in the browser sandbox, then counted on the dashboard; no animation library fetched under reduced motion; the 39 earlier lessons in every phase without sideways scrolling; no console error, warning or failed request anywhere. The new views were also screenshotted at 1280 and 360 px and looked at.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| Pointer changes are shown one at a time, in the order the code makes them | Met. Each pointer write is its own step; `structures.test.js` checks the order for an insertion and a reversal. |
| Operations on empty structures are handled and explained | Met. Every list, stack, queue and table operation has an empty case, in the code and in the notes, and the tests cover it. |
| Stacks and queues behave strictly last in, first out and first in, first out | Met. Tested over 200 random fillings and emptyings, and against plain arrays over random command lists. |
| The bucket shown for a key is the one the displayed hash function really gives | Met. Tested for all four hash functions on many keys, including by running the code shown. |
| Collisions, chains, probe sequences and deletion markers are shown correctly, and resizing rehashes every key visibly | Met. Both methods agree with a `Map` over 400 random commands for every hash function; a resize moves each key in its own step, beside the old table. |
| Average and worst hashing costs are both explained and can be reproduced in the visualizer | Met, through the choice of hash function and number of buckets (see above). |
| Pattern and brute force give the same answer on every input, and the difference in work is visible | Met. Every pattern visualizer is checked against a brute-force answer over its test inputs; both counts are shown. |
| Window edges and pointer moves match the highlighted code line at every step | Met. Each window or pointer move is recorded on the line that makes it; the code shown is run by the tests. |
| Binary search variants stop and return the right index on all inputs, duplicates and empty arrays included | Met. Tested against `indexOf`, `lastIndexOf` and `findIndex` on sorted lists of 0 to 15 numbers with repeats. |
| All lessons pass content validation, and every exercise runs in the playground with its solutions passing | Met: 46 exercises, 85 solutions, through the runner core; five solved in the browser sandbox. |
| Views work at 320 px and by keyboard | Met. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **The 23 lessons have not been read by a beginner.** The checks prove the code, the answers, the word order and the outside claims I checked, not that a fifteen-year-old can follow a hash table's probe sequence. Several lessons are longer than planned (up to 4,524 words).
- **Words in the visualizers and labs are not checked by the validator**, only lesson text. They were checked by hand for this step's words.
- **Limits**: the labs hold at most 8 items; hash keys are 1 to 6 lower-case letters; a probing table that is full refuses new keys in the hash table visualizer, and only the growing-table visualizer grows.
- **Step 12 must mind its words**: "root", "child", "level", "height", "depth", "tries" and "tried" are already used in their everyday sense, so the trees and tries lessons must teach phrases (see the step 12 issue).
- **Not tried with a real screen reader**, nor in Safari or Firefox.
- **Dev-dependency advisories** are unchanged.
- **Issue descriptions** for #1–#9 are still empty on GitHub; #19 and #21 have their step's text without the Dependencies section.

How the merge is to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/visualizers/listOps.js`, `src/content/lessons/hashing/hashing-intro.js` and `src/visualizers/views/LinkedListView.vue`), and `IMPLEMENT.md` on `main` should show step 11 as `WAITING FOR MANUAL MERGE`. Step 12 then needs its issue (the description is in its section below) and its branch, `feat/012-trees-heaps-tries`.

**2026-12-17: merge verified.** The owner committed the step as `cc6d1bd` and merged it through pull request #22 (`9c51906`). `origin/main` contains `cc6d1bd`, and the merge has no differences from it.

---

### Step 12 · Issue #23 · Trees, binary search trees, heaps and tries

- **Branch:** `feat/012-trees-heaps-tries` (created by the owner; level with `main` at `9c51906` when the step began)
- **Status:** `WAITING FOR MANUAL MERGE` (started and implemented 2026-12-17)
- **Depends on:** steps 10 and 11
- **Combines:** the old steps 15 (Binary tree and BST visualizers) and 16 (Heap and trie visualizers)

The issue description, ready to paste into GitHub, is between the markers.

<!-- issue-12:start -->
#### Objective

Teach trees: how information that branches is stored, how to walk a tree in each order, and how a binary search tree keeps its items searchable by following a single path down. Then teach two specialised trees: the heap, which can always hand over the most urgent item next, and the trie, which stores words by their shared beginnings.

#### Scope

In scope:

- The topics "Trees and binary trees", "Binary search trees", "Heaps and priority queues" and "Tries", with their lessons.
- The views and tracers they need, a tree builder, and heap sort added to the sorts.
- Runnable exercises for every lesson, in the playground.

Out of scope:

- Graphs and their searches (step 13), although breadth-first order on a tree is taught here as level order.
- Self-balancing trees in full: rotations are shown in outline only.
- Segment trees and Fenwick trees (step 14).

#### Implementation tasks

Binary trees and binary search trees:

- [ ] Lessons, each with all 19 parts: `trees-intro` (a family tree; folders inside folders), `binary-trees`, `tree-traversals-depth-first` (pre-order, in-order, post-order), `tree-traversal-level-order` (with a queue), `tree-height-and-depth`, `binary-search-trees`, `bst-insert-and-search`, `bst-delete` (the three cases), `balanced-trees` (why balance matters; rotations in outline), `lowest-common-ancestor`.
- [ ] View: `TreeView` with automatic layout (reusing `treeLayout.js` where it fits), node and edge highlights, a ribbon showing the visit order, and the call stack beside it for recursive traversals.
- [ ] Tracers: the four traversals, height, search, insert, delete, checking that a tree is a binary search tree, lowest common ancestor.
- [ ] A tree builder (an explorer): the learner inserts and deletes values, or loads presets including a degenerate, list-like tree.

Heaps and tries:

- [ ] Lessons, each with all 19 parts: `heaps-intro` (a hospital waiting room where the most urgent patient is seen first), `heap-as-an-array`, `heap-insert-and-extract`, `building-a-heap`, `heap-sort`, `priority-queues` (top-k problems, merging sorted lists), `tries-intro` (autocomplete), `trie-operations`.
- [ ] Views: `HeapView` showing the tree and the array together, kept in step; `TrieView` with shared beginnings and end-of-word markers.
- [ ] Tracers: sift up, sift down, insert, extract, building a heap, heap sort (added to `src/visualizers/sorts.js`, with its tests in `tests/unit/sorts.test.js`), top-k; trie insert, search, prefix search, delete.

Words, which the validator will hold this step to:

- [ ] "Tree" (step 10) and "node" (step 11, `linked-lists-intro`) are already taught: `trees-intro` builds on them and does not list them again.
- [ ] Several words this step needs are already used in their everyday sense by earlier lessons, so they cannot be listed as bare terms: "root" (a square root), "child", "level", "height", "depth" and "tries" or "tried" (which the validator reads as forms of "trie"). Teach phrases instead ("root node", "child node", "tree height", "node depth", "level order", "trie node" or "prefix tree"), or reword the earlier lessons first and say so in the work log.

#### Acceptance criteria

- [ ] Traversal orders are correct for any tree the learner builds.
- [ ] Binary search tree insert, search and delete keep the ordering rule, and delete shows which of the three cases applies.
- [ ] The degenerate tree makes the worst case visible.
- [ ] The tree and array pictures of a heap always agree, and the heap rule holds after every operation.
- [ ] Trie search tells a whole word from a word's beginning.
- [ ] All lessons pass content validation, and every exercise runs in the playground with its solutions passing.
- [ ] Views work at 320 px and by keyboard.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- Traversals against reference implementations; binary search tree operations checked by validating the tree after every random operation and comparing its in-order walk with a sorted array.
- Heap rule checked after random sequences of operations; extraction order against a sorted reference; heap sort against the built-in sort, and its counts in `sorts.test.js`.
- Trie against a `Set` of words for search, and against filtering for prefix search.
- Content suite for the new lessons, exercises run through the playground's runner core.

#### Dependencies

- Step 10 (#19): recursion, the call tracker and the tree of calls.
- Step 11 (#21): nodes and pointers, queues (level order), hashing (tries are often compared with hash maps).
<!-- issue-12:end -->

#### Work log

**2026-12-17: started.** On `next`, step 11 was verified as merged: `origin/main` (`9c51906`, pull request #22) contains the step's commit `cc6d1bd`. The owner had already created issue #23 with the description above (without its Dependencies section) and the branch `feat/012-trees-heaps-tries`, level with `main`. The working tree was clean.

**2026-12-17: implemented on `feat/012-trees-heaps-tries`.** All step 12 work is uncommitted in the working tree. Nothing was pushed or merged.

What was built:

- **Four topics, 18 lessons**, each with all 19 parts, a new illustration, a demonstration, an experiment, 6 quiz questions, 3 interview questions and 2 runnable exercises: Trees and binary trees (`trees-intro`, `binary-trees`, `tree-traversals-depth-first`, `tree-traversal-level-order`, `tree-height-and-depth`), Binary search trees (`binary-search-trees-intro`, `bst-insert-and-search`, `bst-delete`, `balanced-trees`, `lowest-common-ancestor`), Heaps and priority queues (`heaps-intro`, `heap-as-an-array`, `heap-insert-and-extract`, `building-a-heap`, `heap-sort`, `priority-queues`), Tries (`tries-intro`, `trie-operations`). In all: 42 new terms, 108 quiz questions, 54 interview questions, 36 exercises with 69 solutions, 72 experiment tasks, about 66,000 words.
- **17 visualizers**: counting nodes or leaves, the three depth-first orders, level order with its queue, height and depth, checking the ordering rule, search, insert, delete (the three cases), the lowest common ancestor, a rotation; inserting into a heap, checking the heap rule, taking the top, building a heap (with the count for inserting one at a time beside it), heap sort, the k largest; and a prefix tree's insert, search, prefix and remove.
- **Two labs** on the step 11 lab model: the tree builder (a binary search tree beside a sorted array, with ready-made starts, one of them a long thin line) and the heap lab (a min-heap beside an array in no order).
- **The engine pieces** listed in section 4 under "Since step 12": three views, the `tree` input, `treeOps.js`, `heapOps.js`, heap sort in `sorts.js`.

Changes to the issue text, and choices made where it left room:

- **`binary-search-trees` is `binary-search-trees-intro`**: a lesson may not share its topic's id.
- **"Trie" is the second name of the term "prefix tree"**, taught in bold beside it (see section 4).
- **`TreeView` places nodes by their in-order position**, not with `treeLayout.js`, so that a delete or a rotation changes links without sliding the nodes sideways; `TrieView` does use `treeLayout.js`, over every node the run ever had.
- **Heap sort is in `sorts.js` but outside `SORTS`**, and is tested in `sorts.test.js` beside the six: the sorting module's comparison and summary cannot name it, because their lessons come first.
- **The trie visualizer's `prefix` command answers yes or no**; listing every word under a beginning, as autocomplete does, is taught in `trie-operations` and its exercises.
- **The heap lab is a min-heap only** (the heap visualizers offer min or max); its code calls the downward walk `moveDown`, because the first heap lesson opens it two lessons before "sift down" is taught.
- **The k largest** shows linear growth for a fixed k, as counting sort treats its range; the lesson gives O(n log k) and says it becomes O(n log n) when k grows with n.
- **The lessons were written in parallel** by four writers from one brief that fixed every lesson's terms, visualizers and rules, then checked as a whole: the validator across all lessons, the content tests, the visualizer words, a read of the outside claims, and the browser check.

Defects found and fixed during the step:

- The heap lab said "sift up" and "sift it down" in the first heap lesson; it now says what happens in plain words.
- `build-heap` promised "fewer than 2n swaps"; measured on every size to 300 the most is 0.99 n, so it now says fewer than n swaps and 2n comparisons, as the lesson does.
- The rotation's summary, "3 links changed, and root moved", read as four changes; it now counts two links and `root`.
- The tree builder's remove did not count the walk to the in-order successor.
- The code shown by the tree helpers used the conditional operator, which no lesson has taught; it uses if and else.
- `bst-lca` printed "Print 0.", too short to read; `tree-count` claimed more calls than it counted.
- From step 11, `pair-sum` could make a random target below 0, outside its own field; more random runs in the tests found it.
- One lesson said C++'s `partial_sort` "is" built on a heap; the standard does not require it, so it now says "usually".

Files added:

- Engine: `src/visualizers/treeOps.js`, `heapOps.js`; views `TreeView.vue`, `HeapView.vue`, `TrieView.vue`; labs `explorers/BstLab.vue`, `HeapLab.vue`; 19 definitions (`tree-count`, `tree-traversal`, `level-order`, `tree-height`, `bst-validate`, `bst-search`, `bst-insert`, `bst-delete`, `bst-lca`, `tree-rotation`, `heap-insert`, `heap-check`, `heap-extract`, `build-heap`, `heap-sort`, `top-k`, `trie-ops`, `bst-lab`, `heap-lab`).
- Content: 18 lessons in `src/content/lessons/{trees,binary-search-trees,heaps,tries}/`, and 18 figures (`FigureTreeParts`, `FigureTreeFromList`, `FigureThreeOrders`, `FigureLevelQueue`, `FigureHeightDepth`, `FigureBstPath`, `FigureInsertOrder`, `FigureSuccessorCopy`, `FigureRotateRight`, `FigureSplitPoint`, `FigureUrgentTop`, `FigureHeapPositions`, `FigureSiftPaths`, `FigureHeapifyLevels`, `FigureHeapSortRounds`, `FigureMergeFronts`, `FigurePrefixTree`, `FigureTrieCollect`).
- Tests: `tests/unit/trees.test.js`.

Files changed: `trace.js` (three snapshots), `inputs.js` (the tree input), `sorts.js` (heap sort), `VisualizerShell.vue`, `explorers/StructureLab.vue` (tree and heap views, ready-made starts), `explorers/structureLabs.js`, `definitions/pair-sum.js`, `curriculum.js`, `permutations.js`, the tests `visualizer-tracers`, `visualizer-explorers`, `visualizer-trace`, `sorts`, `content`, `figures` and `pages`, `README.md`, `CONTENT_GUIDE.md` and this file.

Validation:

| Check | Result |
| --- | --- |
| `npm test` | 8,149 tests in 61 files pass, with no Vue warnings. |
| `npm run build` | Passes with no warnings. The lesson page grew from 93.0 kB to 97.8 kB; the new views, labs and engine modules are their own chunks, fetched when a lesson needs them; the first page load is unchanged at 116.2 kB. |
| Clean copy (`npm ci`, tests and build on only the 503 files that would be committed) | Passed. It ran before the last changes (the tree builder's ready-made starts, heap sort's tests moved into `sorts.test.js`, and the guide), which edited existing files and added none; a second run was not done. |
| `npm audit` | Unchanged: 5 moderate advisories under `@vue/test-utils`; dependencies did not change. |
| Browser check of the production build in Chrome | 211 of 211. |
| Accessibility scan (axe, WCAG 2.1 A and AA) | No violations in 59 states: the 18 lessons in all three phases, 4 labs after a run, and the tree builder after a ready-made start. |
| Figure lettering | No text past the edge in any of the 18 new figures at 1280 or 360 px (658 pieces of text). |
| Words in visualizers and labs | No word taught by a later lesson, and no word of a later step, in any text the 18 lessons' demonstrations and experiments can show. |
| Development server | The new pages and labs run with no console message. |
| TypeScript files | None. |

The browser check used throwaway scripts that borrow Playwright and axe from another project on this machine. It covered: every new lesson in every phase at 1280 and 360 px, with no sideways scrolling and nothing sticking out; every right quiz answer accepted in all 18 quizzes; a counted tree of 6 nodes and 5 links with `root` over the top; pre-order printing 8 3 1 6 10 14 with the visit order along the bottom; level order with its queue; heights and depths written under the nodes; a delete naming its case and showing the node taken out; a rotation marking each changed link while the in-order stays the same; a heap drawn as a tree and as an array with the same values; heap sort ending sorted; three end-of-word rings in a prefix tree; the two labs counting both ways in four lessons, and at 320 px; the long thin start of the tree builder; 150 exercises listed in the playground; four new exercises failing on their starters and solved in the browser sandbox, then counted on the dashboard; no animation library fetched under reduced motion; the 62 earlier lessons in every phase without sideways scrolling; no console error, warning or failed request anywhere. The new views were also screenshotted at 1280 and 360 px and looked at.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| Traversal orders are correct for any tree the learner builds | Met. Every order, level order included, is checked against a reference over many random trees, and the code shown is run by the tests. |
| Binary search tree insert, search and delete keep the ordering rule, and delete shows which of the three cases applies | Met. 600 random inserts, removes and searches keep the in-order equal to a sorted `Set`; the delete names its case, tested for all three. |
| The degenerate tree makes the worst case visible | Met. Sorted values give a line of height n − 1 in the visualizers and the tree builder, which has it as a ready-made start; the lab counts the looks beside a sorted array. |
| The tree and array pictures of a heap always agree, and the heap rule holds after every operation | Met. Both are drawn from one array, and a test compares them at every step; 800 random operations on a min-heap and on a max-heap keep the rule. |
| Trie search tells a whole word from a word's beginning | Met. Search is checked against a `Set` and prefix against filtering the words, over the visualizer's test inputs; "car" in a tree holding "card" is found as a beginning, not a word. |
| All lessons pass content validation, and every exercise runs in the playground with its solutions passing | Met: 36 exercises, 69 solutions, through the runner core; four solved in the browser sandbox. |
| Views work at 320 px and by keyboard | Met. Trees wider than the screen scroll sideways inside their own box, keeping the node in hand in view. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **The 18 lessons have not been read by a beginner.** The checks prove the code, the answers, the word order and the outside claims I checked, not that a fifteen-year-old can follow the in-order successor. The lessons run from 3,364 to about 3,900 words, longer than the 3,600 planned.
- **Limits**: trees have at most 15 places; the labs hold at most 8 values; prefix trees take words of up to 5 letters and at most 6 commands.
- **Self-balancing trees are in outline only**, as the issue's scope says: one rotation is shown, not AVL or red-black rebalancing.
- **Not tried with a real screen reader**, nor in Safari or Firefox.
- **Dev-dependency advisories** are unchanged.
- **Issue descriptions** for #1–#9 are still empty on GitHub; #19, #21 and #23 have their step's text without the Dependencies section.

How the merge is to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/visualizers/treeOps.js`, `src/content/lessons/heaps/heaps-intro.js` and `src/visualizers/views/TreeView.vue`), and `IMPLEMENT.md` on `main` should show step 12 as `WAITING FOR MANUAL MERGE`. Step 13 then needs its issue (the description is in its section below) and its branch, `feat/013-graph-algorithms`.

**2026-12-17: merge verified.** The owner committed the step as `78ba856` and merged it through pull request #25 (`3a75795`). `origin/main` contains `78ba856`, and the merge has no differences from it.

---

### Step 13 · Issue #24 · Graph traversal, shortest paths, spanning trees and union-find

- **Branch:** `feat/013-graph-algorithms` (created by the owner; level with `main` at `3a75795` when the step began)
- **Status:** `WAITING FOR MANUAL MERGE` (started 2026-12-17, implemented 2026-12-21)
- **Depends on:** steps 11 and 12
- **Combines:** the old steps 17 (Graph traversal visualizer) and 18 (Shortest paths, spanning trees and union-find)

The issue description, ready to paste into GitHub, is between the markers.

<!-- issue-13:start -->
#### Objective

Teach graphs and the two basic ways of exploring them, breadth-first and depth-first, and how to put tasks with prerequisites in a workable order. Then teach how to find the cheapest route and the cheapest network that connects everything, and the union-find structure that makes one of those algorithms fast.

#### Scope

In scope:

- The topics "Graphs and graph traversal" (with BFS and DFS), "Topological sorting", "Shortest path algorithms", "Disjoint Set Union" and "Minimum spanning trees", with their lessons.
- The views, tracers and a graph editor they need.
- Runnable exercises for every lesson, in the playground.

Out of scope:

- Greedy algorithms and dynamic programming as topics (step 14), although Dijkstra, Prim and Kruskal are greedy and Bellman–Ford and Floyd–Warshall build answers from smaller ones; the lessons may say what they do without those words.
- A* and other searches guided by an estimate.

#### Implementation tasks

Graph traversal:

- [ ] Lessons, each with all 19 parts, in the module `graphs`: `graphs-intro` (cities and roads; friends in a social network), `graph-representations` (adjacency list, adjacency matrix, list of links), `breadth-first-search` (ripples spreading in a pond), `depth-first-search` (exploring a maze by always going deeper), `connected-components`, `graph-cycles`, `grid-traversal` (flood fill, counting islands).
- [ ] In the module `topological-sort`: `topological-sort-intro` (getting dressed in a workable order), with Kahn's method and the depth-first method.
- [ ] View: `GraphView` with nodes placed by a fixed layout or dragged, directed and undirected links, weights, and states for unvisited, waiting (in the queue or stack) and visited; the queue or stack shown beside the graph; `GridView` reused for grid problems.
- [ ] A graph editor (an explorer): add and remove nodes and links, with presets.
- [ ] Tracers: BFS, DFS (calling itself, and with its own stack), components, cycles in directed and undirected graphs, flood fill, topological sort (Kahn's method and the depth-first method).

Shortest paths, union-find and spanning trees:

- [ ] Lessons, each with all 19 parts: in the module `shortest-paths`, `shortest-path-intro` (a map app choosing a route), `dijkstra`, `bellman-ford` (when roads can have a negative cost), `floyd-warshall` (every pair); in the module `union-find`, `union-find-intro` (friend groups merging at a party; union by size; path compression); in the module `minimum-spanning-trees`, `minimum-spanning-trees-intro` (wiring every house with the least cable), `kruskal`, `prim`.
- [ ] Views: `GraphView` with link states (being looked at, chosen, rejected), a table of distances, the priority queue's contents, and a `ForestView` for union-find.
- [ ] Tracers: Dijkstra, Bellman–Ford with negative-cycle detection, Floyd–Warshall on small graphs, union and find, Kruskal, Prim.
- [ ] Dijkstra's failure on negative links is shown on purpose with a preset.

Words and order, which the validator will hold this step to:

- [ ] A lesson may not share its id with a topic (`tests/unit/curriculum.test.js`), hence `topological-sort-intro`, `union-find-intro` and `minimum-spanning-trees-intro`.
- [ ] "Edge" is used in its everyday sense by nine earlier lessons ("edge case"), so it cannot be a bare term: teach a phrase such as "graph edge", or keep "link", which the trees lessons use. "Cycle" (step 11), "queue", "stack", "priority queue", "heap" and "depth-first traversal" (step 12) are already taught and must not be listed again.
- [ ] In the curriculum, greedy algorithms and bit manipulation (step 14) come between the graphs topic and the four advanced topics of this step. Step 14's greedy lessons will therefore come before Dijkstra, Prim and Kruskal: this step should keep their names out of anything step 14 would need to say, and the tracker must record which words it teaches so step 14 can avoid them.

#### Acceptance criteria

- [ ] Visit order matches the real algorithm for the learner's graph and starting node.
- [ ] The queue or stack shown is the algorithm's actual queue or stack at each step.
- [ ] Topological sort reports a cycle instead of an order when one exists.
- [ ] The graph view has a text alternative listing nodes, links and the current state.
- [ ] Distances and paths shown are correct for the learner's graph, and the priority queue and distance table match the algorithm's state at each step.
- [ ] Kruskal and Prim reach the same total weight.
- [ ] Negative cycles are detected and explained.
- [ ] All lessons pass content validation, and every exercise runs in the playground with its solutions passing.
- [ ] Views work at 320 px and by keyboard.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- BFS distances and DFS reachability against reference implementations on random graphs.
- Topological orders checked against the list of links; graphs with a cycle refused.
- Flood fill and island counts on fixed and random grids.
- Dijkstra against Bellman–Ford and Floyd–Warshall on random graphs with no negative links.
- Minimum spanning tree weight: Kruskal against Prim.
- Union-find against a naive grouping over random unions.
- Content suite for the new lessons, exercises run through the playground's runner core.

#### Dependencies

- Step 11 (#21): queues and stacks, hash maps for adjacency lists.
- Step 12 (#23): trees, depth-first and level-order traversals, heaps and priority queues for Dijkstra and Prim.
<!-- issue-13:end -->

#### Work log

**2026-12-17: started.** On `next`, step 12 was verified as merged: `origin/main` (`3a75795`, pull request #25) contains the step's commit `78ba856`. The owner had already created issue #24 with the description above (without its Dependencies section) and the branch `feat/013-graph-algorithms`, level with `main`. The working tree was clean.

**2026-12-21: implemented on `feat/013-graph-algorithms`.** All step 13 work is uncommitted in the working tree. Nothing was pushed or merged.

What was built:

- **Five topics, 16 lessons**, each with all 19 parts, a new illustration, a demonstration, an experiment, 6 quiz questions, 3 interview questions and 2 runnable exercises: Graphs and graph traversal (`graphs-intro`, `graph-representations`, `breadth-first-search`, `depth-first-search`, `connected-components`, `graph-cycles`, `grid-traversal`), Topological sorting (`topological-sort-intro`), Shortest path algorithms (`shortest-path-intro`, `dijkstra`, `bellman-ford`, `floyd-warshall`), Disjoint Set Union (`union-find-intro`), Minimum spanning trees (`minimum-spanning-trees-intro`, `kruskal`, `prim`). In all: 42 new terms, 96 quiz questions, 48 interview questions, 32 exercises with 60 solutions, 64 experiment tasks, about 61,000 words.
- **16 visualizers**: building a graph as lists or as a table; breadth-first search; depth-first search (calling itself, or with its own stack); connected components; finding a cycle (both kinds of graph); flood fill; counting islands; topological sort (Kahn's way and the depth-first way); the fewest links; Dijkstra; Bellman–Ford; Floyd–Warshall; union-find (plain, by size, with path compression); a spanning tree, compared with the cheapest; Kruskal; Prim.
- **A graph lab** (the graph editor of the issue): the learner's own graph, nodes and links added and removed, each operation run for real on lists of neighbours and counted beside a table of 0s and 1s, with ready-made starts.
- **The engine pieces** listed in section 4 under "Since step 13": the graph input, four views, `graphOps.js`, `graphLayout.js`.

Changes to the issue text, and choices made where it left room:

- **"Nodes placed by a fixed layout or dragged"**: a spring layout from a fixed start, worked out once for the whole run, laid out for the width of the screen (190 to 400 pixels) rather than scaled down; any node can be dragged and put back. Graphs are typed as their links (`A-B 4`) rather than drawn, so every graph can also be written into the code shown.
- **The graph editor is a lab** on the step 11 model: building is typing the start, and adding and removing are operations, each counted against a table of 0s and 1s, which is what a graph editor can teach about the two ways of keeping a graph.
- **Dijkstra's failure on negative links** is not a special mode: the visualizer accepts negative weights, and every run with one is judged against the true distances, worked out the Bellman–Ford way; the preset "A negative weight" shows it going wrong.
- **The priority queue's contents** are drawn as cards in the order the code's min-heap will give them back, worked out by taking them out of a copy of the heap, rather than as the heap's array.
- **Floyd–Warshall** shows one step for each row and stop (all its columns at once, every improved place named), so that a 4-node run stays under 30 steps; the code runs all three loops.
- **Two answers are kept coarse** because their detail depends on how ties fall: the cycle finder's answer is yes or no, and Prim's is its total; the cycle it names and the tree it builds are checked separately to be real.
- **No growth badge for O(n³) or O(n × m)**: none of the seven rates is right, so Floyd–Warshall and Bellman–Ford give the rate in Big O notation in their summaries. The content test that wanted a badge on every lesson after Big O now accepts that, and says why.
- **Words**: see section 4. No lesson names an algorithm before its own lesson (checked by script, since the validator only checks whole terms).

Defects found and fixed during the step:

- The repeatable generator of the tracer tests made every random graph the single node A: it repeats its low digits in short cycles. The graph cases use a well-spread generator, and a check now fails when a case tries too few different graphs.
- Random one-way graphs were capped at half the links they can have.
- Two descriptions of empty views were too short to read ("heap is empty.").
- Floyd–Warshall's note quoted a value changed during its own row (only possible with a negative cycle); it now quotes the value at the start of the row and says when it dropped.
- The depth-first search's memory sentence understated the loop's stack, which can hold a node more than once.
- The visualizer-text check still banned the step 12 list ("graph" among them); updated to step 14's words.
- Several notes were wrong or awkward and were reworded: a link "would make a cycle" when it was the tree's own link seen from its other end; "by a cheaper link" when the earlier link could cost the same; "6 nodes taken from the queue before the goal", which counted the goal; "12 links followed" for 6 links followed both ways; "4 + -4", now "4 + (-4)"; "B is the top of its own group" for a top with others under it.
- Raw font sizes in the two new SVG views were replaced with tokens (the token test caught them).

Files added:

- Engine: `src/visualizers/graphOps.js`, `graphLayout.js`; views `GraphView.vue`, `DistanceView.vue`, `PriorityQueueView.vue`, `ForestView.vue`; lab `explorers/GraphLab.vue`; 17 definitions (`graph-build`, `bfs`, `dfs`, `components`, `graph-cycle`, `flood-fill`, `islands`, `topo-sort`, `bfs-path`, `dijkstra`, `bellman-ford`, `floyd-warshall`, `union-find`, `spanning-tree`, `kruskal`, `prim`, `graph-lab`).
- Content: 16 lessons in `src/content/lessons/{graphs,topological-sort,shortest-paths,union-find,minimum-spanning-trees}/`, and 16 figures (`FigureGraphKinds`, `FigureGraphWays`, `FigureBfsRings`, `FigureDfsDive`, `FigureFriendGroups`, `FigureCycleTests`, `FigureGridNeighbours`, `FigureDressingOrder`, `FigureFewestVsCheapest`, `FigureSettleNearest`, `FigureEveryLinkRounds`, `FigureThroughStop`, `FigureParentTrees`, `FigureVillageCut`, `FigureCheapestFirst`, `FigureGrowingTree`).
- Tests: `tests/unit/graphs.test.js`.

Files changed: `trace.js` (four snapshots, grid names), `inputs.js` (the graph input), `VisualizerShell.vue`, `views/GridView.vue`, `explorers/StructureLab.vue` (graph view, node arguments, item word), `explorers/structureLabs.js`, `curriculum.js`, the tests `visualizer-tracers`, `visualizer-explorers`, `visualizer-trace`, `content`, `figures` and `pages`, `README.md`, `CONTENT_GUIDE.md` and this file.

Validation:

| Check | Result |
| --- | --- |
| `npm test` | 9,271 tests in 62 files pass, with no Vue warnings. |
| `npm run build` | Passes with no warnings. The lesson page grew from 97.8 kB to 104.0 kB (the graph input and the new snapshots); the views, the lab and the engine modules are their own chunks; the first page load is unchanged at 116.2 kB. |
| Clean copy (`npm ci`, tests and build on only the 560 files that would be committed) | Passes. |
| `npm audit` | Unchanged: 5 moderate advisories in development tools; dependencies did not change. |
| Browser check of the production build in Chrome | 184 of 184. |
| Accessibility scan (axe, WCAG 2.1 A and AA) | No violations in 49 states: the 16 lessons in all three phases, and the graph lab after a run. |
| Figure lettering | No text past the edge in any of the 16 new figures at 1280 or 360 px (672 pieces of text). |
| Words | All 96 lessons validate; no text a demonstration or experiment can show uses a later term; no lesson names an algorithm before its own lesson. |
| Development server | The new pages and the lab run with no console message. |
| TypeScript files | None. |

The browser check covered: every new lesson in every phase at 1280 and 360 px, with no sideways scrolling and nothing sticking out; every right quiz answer accepted in all 16 quizzes; a graph of 5 nodes and 5 links with each node's list; breadth-first search's queue and visit order; depth-first search's calls piling up; flood fill's grid; topological sort's counts; Dijkstra's table with ∞ and its heap as cards; Dijkstra marked wrong on the negative weight preset; Floyd–Warshall's table named by the nodes; union-find's trees beside the parent array; Kruskal's links cheapest first, kept and left out; Prim's total equal to Kruskal's; the graph lab counting both ways, and at 320 px; 182 exercises listed in the playground; four new exercises failing on their starters and solved in the browser sandbox, then counted on the dashboard; no animation library fetched under reduced motion; the 80 earlier lessons in every phase without sideways scrolling; no console error, warning or failed request anywhere. The views were also screenshotted at 1280, 360 and 320 px and looked at.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| Visit order matches the real algorithm for the learner's graph and starting node | Met. Breadth-first and depth-first orders are checked against separate references on 60 graphs each, and both depth-first versions give the same order on 3,000 random graphs. |
| The queue or stack shown is the algorithm's actual queue or stack at each step | Met. They are drawn from the tracer's own queue and stack, which run the code shown; the tests run that code and compare what it prints. |
| Topological sort reports a cycle instead of an order when one exists | Met. On 300 random one-way graphs, both methods refuse exactly the graphs with a cycle, and every order they give has every link pointing forward. |
| The graph view has a text alternative listing nodes, links and the current state | Met. Every node with its state and note, every link with its weight and state, the names and the visit order; tested. |
| Distances and paths shown are correct, and the priority queue and distance table match the algorithm's state at each step | Met. Dijkstra, Bellman–Ford and Floyd–Warshall agree on 150 random graphs; the paths are walked back from the real Map; the heap's cards are its entries in the order it gives them back. |
| Kruskal and Prim reach the same total weight | Met, and both equal the cheapest found by trying every spanning tree, on 150 random graphs and from every start. |
| Negative cycles are detected and explained | Met. Bellman–Ford names the cycle (each one named is checked to add up to less than 0) and Floyd–Warshall points at the node whose distance to itself is below 0. |
| All lessons pass content validation, and every exercise runs in the playground with its solutions passing | Met: 32 exercises, 60 solutions, through the runner core; four solved in the browser sandbox. |
| Views work at 320 px and by keyboard | Met. Graphs are laid out for the room there is, so at 320 px they fit without scrolling. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **The 16 lessons have not been read by a beginner.** The checks prove the code, the answers, the word order and the outside claims I checked, not that a fifteen-year-old can follow Floyd–Warshall's table. They run from 3,518 to 4,366 words; the four shortest path lessons are the longest.
- **Limits**: graphs have at most 8 nodes and 12 links (fewer for Bellman–Ford, 5 and 8, and Floyd–Warshall, 4 and 8, to keep every step shown); grids at most 4 × 4 for flood fill and 4 × 5 for islands; union-find has 8 people and at most 8 commands.
- **Dragging nodes** works with a mouse, a pen or a finger, not with the keyboard; it only tidies the drawing, and the text alternative says everything without it.
- **Not tried with a real screen reader**, nor in Safari or Firefox.
- **Dev-dependency advisories** are unchanged.
- **Issue descriptions** for #1–#9 are still empty on GitHub; #19, #21, #23 and #24 have their step's text without the Dependencies section.

How the merge is to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/visualizers/graphOps.js`, `src/content/lessons/shortest-paths/dijkstra.js` and `src/visualizers/views/GraphView.vue`), and `IMPLEMENT.md` on `main` should show step 13 as `WAITING FOR MANUAL MERGE`. Step 14 then needs its issue (the description is in its section below) and its branch, `feat/014-greedy-dp-advanced`.

**2026-12-21: merge verified.** The owner committed the step as `b53d4f5` and merged it through pull request #26 (`54f7bdd`). `origin/main` contains `b53d4f5`, and the merge has no differences from it.

---

### Step 14 · Issue #27 · Greedy, dynamic programming, bit manipulation and advanced algorithms

- **Branch:** `feat/014-greedy-dp-advanced` (created by the owner; level with `main` at `54f7bdd` when the step began)
- **Status:** `COMPLETED` (started 2026-12-21, implemented 2026-12-22, merged 2026-12-22 as pull request #28, `e263f81`)
- **Depends on:** steps 10, 11, 12 and 13
- **Combines:** the old steps 19 (Greedy algorithms and dynamic programming tables), 20 (Bit manipulation and monotonic stack and queue) and 21 (Advanced strings, advanced patterns and competitive programming)

The issue description, ready to paste into GitHub, is between the markers.

<!-- issue-14:start -->
#### Objective

Teach two ways of solving optimisation problems, greedy choices and dynamic programming, and when greedy is safe; how numbers look as binary digits and what the bit operators do; the monotonic stack and queue patterns; and the advanced material that completes the curriculum: fast pattern matching in text, further algorithm patterns, range-query structures and the fundamentals of competitive programming.

#### Scope

In scope:

- The topics "Greedy algorithms", "Bit manipulation", "Dynamic programming", "Monotonic stacks and queues", "Advanced string algorithms", "Advanced algorithm patterns" and "Competitive programming fundamentals", with their lessons.
- The views, tracers and explorers they need.
- Runnable exercises for every lesson, in the playground.

Out of scope:

- "Interview problem-solving strategies", interview mode and revision (step 15).

#### Implementation tasks

Greedy algorithms and dynamic programming:

- [ ] Lessons, greedy (module `greedy`): `greedy-intro` (giving change with the fewest coins), `interval-scheduling`, `jump-game`, `when-greedy-fails`.
- [ ] Lessons, dynamic programming (module `dynamic-programming`): `dp-intro` (writing answers down so you never redo them), `memoization-vs-tabulation`, `climbing-stairs`, `house-robber`, `coin-change`, `knapsack`, `longest-common-subsequence`, `longest-increasing-subsequence`, `edit-distance`, `grid-paths`.
- [ ] View: `DPTableView` for one- and two-dimensional tables, showing the fill order, arrows to the cells each new cell is computed from, and the reconstruction of the answer; the tree of calls from step 10 with remembered calls marked.
- [ ] Each dynamic programming lesson goes brute-force recursion, then memoization, then a table, with operation counts for all three.
- [ ] A coin set where greedy gives the wrong answer is used to motivate dynamic programming.

Bit manipulation, monotonic stack and queue:

- [ ] Lessons, bits (module `bit-manipulation`): `binary-numbers` (a row of light switches), `bitwise-operators` (AND, OR, XOR, NOT, shifts), `bit-tricks` (test, set, clear and toggle a bit; power of two; counting set bits), `xor-patterns` (the single number), `bitmasks-for-subsets`. JavaScript's 32-bit behaviour and `BigInt` are explained.
- [ ] Lessons, monotonic (module `monotonic-structures`): `monotonic-stack` (next greater element, daily temperatures), `largest-rectangle-in-histogram`, `monotonic-queue` (sliding window maximum).
- [ ] Views: `BitsView` (bit rows aligned in columns, operations worked column by column, shifts animated), and a stack or deque beside `ArrayView` or `BarsView` for the monotonic patterns.
- [ ] Tracers for every operation and problem above.

Advanced strings, advanced patterns and competitive programming:

- [ ] Lessons, strings (module `advanced-strings`): `pattern-matching-intro` (the slow way and why it is slow), `kmp` (the "how far can I fall back" table), `rabin-karp` (rolling hash), `z-algorithm`.
- [ ] Lessons, patterns (module `advanced-patterns`): `merge-intervals`, `divide-and-conquer`, `line-sweep`, `matrix-patterns`, `fenwick-trees`, `segment-trees`.
- [ ] Lessons, competitive programming (module `competitive-programming`): `reading-constraints` (choosing an algorithm from the input limits), `number-theory-basics` (greatest common divisor, sieve of primes, modular arithmetic), `contest-habits` (templates, testing against brute force, typical pitfalls including number precision in JavaScript).
- [ ] Views: a pattern-alignment view (text and pattern sliding against each other with the helper table), an interval timeline, a segment tree view built on `TreeView`.
- [ ] Tracers for each algorithm named above.

Words and order, which the validator will hold this step to:

- [ ] In the curriculum, `greedy` and `bit-manipulation` come right after the graphs topic and **before** topological sorting, shortest paths, union-find and spanning trees (step 13). Their lessons must not use those topics' terms ("topological sort", "directed acyclic graph", "DAG", "in-degree", "shortest path", "Dijkstra's algorithm", "relaxation", "negative weight", "negative cycle", "Bellman–Ford algorithm", "Floyd–Warshall algorithm", "all-pairs shortest paths", "disjoint set union", "union-find", "union by size", "path compression", "spanning tree", "minimum spanning tree", "MST", "Kruskal's algorithm", "Prim's algorithm"), nor name those algorithms. Dynamic programming and the later topics come after them and may use them.
- [ ] Step 13's Dijkstra, Prim and Kruskal lessons describe "taking the best-looking choice at each step" without the word greedy, because greedy was not taught when they were written. They come after the greedy lessons, so once those exist they may be updated to call the three algorithms greedy; the greedy lessons, coming first, can only point ahead to "lessons later in the course".
- [ ] "Bit" is used in its everyday sense ("a bit of patience") by two earlier lessons, so it cannot be a bare term: teach "binary digit" and name it **bit** in bold, as the trie and edge were.
- [ ] A lesson may not share its id with a topic (`tests/unit/curriculum.test.js`).
- [ ] "Monotonic", "sliding window", "prefix sum", "binary search", "recursion", "call stack", "heap" and "priority queue" are already taught and must not be listed again.

#### Acceptance criteria

- [ ] Every dynamic programming table cell shown is the value the algorithm computes, and the arrows point at the cells it actually read.
- [ ] The reconstructed answer (which items, which characters, which path) is valid and optimal.
- [ ] Greedy and dynamic programming results are compared on inputs where they agree and where they differ.
- [ ] Bit results match JavaScript's operators, including negative numbers and shifts.
- [ ] The monotonic structure shown keeps its ordering rule at every step, and every pop is explained; pattern results match brute force on every input.
- [ ] Pattern matchers find every occurrence, and the helper tables shown are the real ones.
- [ ] Range-query structures return the same answers as direct summation after arbitrary updates.
- [ ] Every topic except "Interview problem-solving strategies" (step 15) has lessons.
- [ ] All lessons pass content validation, and every exercise runs in the playground with its solutions passing.
- [ ] Views work at 320 px and by keyboard.
- [ ] `npm test` and `npm run build` pass.

#### Testing requirements

- Table tracers against brute-force solutions on small random inputs; reconstructed solutions checked for validity and optimal value; greedy tracers against the proven-correct cases and the known counterexamples.
- Bit tracers against the native operators over random integers and edge values; monotonic tracers against brute-force references over random inputs.
- Matchers against a naive search over random texts and patterns.
- Fenwick and segment trees against brute force over random updates and queries.
- Sieve, greatest common divisor and modular helpers against direct checks.
- A curriculum coverage test: every module but the interview strategies has at least one lesson.
- Content suite for the new lessons, exercises run through the playground's runner core.

#### Dependencies

- Step 10 (#19): recursion, the call tracker and the tree of calls, for memoization.
- Step 11 (#21): stacks, queues, deques, sliding windows and prefix sums, for the monotonic patterns.
- Step 12 (#23): trees and `TreeView`, for segment trees.
- Step 13 (#24): graphs, for the greedy choices of Dijkstra, Prim and Kruskal and for grid paths.
<!-- issue-14:end -->

#### Work log

**2026-12-21: started.** On `next`, step 13 was verified as merged: `origin/main` (`54f7bdd`, pull request #26) contains the step's commit `b53d4f5`. The owner had already created issue #27 with the description above (without its Dependencies section) and the branch `feat/014-greedy-dp-advanced`, level with `main`. The working tree was clean.

**2026-12-22: implemented on `feat/014-greedy-dp-advanced`.** All step 14 work is uncommitted in the working tree. Nothing was pushed or merged.

What was built:

- **Seven topics, 35 lessons**, each with all 19 parts, a new illustration, a demonstration, an experiment, 6 quiz questions, 3 interview questions and 2 runnable exercises: Greedy algorithms (`greedy-intro`, `interval-scheduling`, `jump-game`, `when-greedy-fails`), Bit manipulation (`binary-numbers`, `bitwise-operators`, `bit-tricks`, `xor-patterns`, `bitmasks-for-subsets`), Dynamic programming (`dp-intro`, `memoization-vs-tabulation`, `climbing-stairs`, `house-robber`, `coin-change`, `knapsack`, `longest-common-subsequence`, `longest-increasing-subsequence`, `edit-distance`, `grid-paths`), Monotonic stacks and queues (`monotonic-stack`, `largest-rectangle-in-histogram`, `monotonic-queue`), Advanced string algorithms (`pattern-matching-intro`, `kmp`, `rabin-karp`, `z-algorithm`), Advanced algorithm patterns (`merge-intervals`, `divide-and-conquer`, `line-sweep`, `matrix-patterns`, `fenwick-trees`, `segment-trees`), Competitive programming fundamentals (`reading-constraints`, `number-theory-basics`, `contest-habits`). In all: 81 new terms, 210 quiz questions, 105 interview questions, 70 exercises with 137 solutions, 139 experiment tasks, about 138,000 words. Every topic but the interview strategies (step 15) now has lessons.
- **35 visualizers**: paying with coins largest first, interval scheduling, the jump game, largest first against the fewest coins; binary numbers, the bitwise operators, bit tricks, the single number, subsets by bitmask; Fibonacci three ways (plain, with a memo, with a table), climbing stairs, house robber, coin change, the knapsack, the longest common subsequence, the longest increasing subsequence, edit distance, grid paths; the next greater number, the largest rectangle in a histogram, the largest in every window; naive matching, KMP, Rabin–Karp, the Z-algorithm; merging intervals, counting inversions, a line sweep, spiral order and a quarter turn, a Fenwick tree, a segment tree; the greatest common divisor, the sieve, a power mod a number, and a stress test.
- **The engine pieces** listed in section 4 under "Since step 14": four views, remembered calls, queues open at both ends, the intervals input.

Changes to the issue text, and choices made where it left room:

- **"Each dynamic programming lesson goes brute-force recursion → memoization → table, with operation counts for all three"**: the lessons walk through all three, and every visualizer's count gives all three, each counted by really running it (the Fibonacci one also shows the three ways as a choice). The table visualizers draw the table; the memo appears as a Map, and calls answered from it are drawn as "remembered".
- **"Arrows to the cells each new cell is computed from"**: an arrow runs from every place a step reads to the place it fills; in a single row, arrows to places two or more away arc under the row so that they never cross the places between.
- **"A coin set where greedy gives the wrong answer"**: coins 1, 3 and 4 for 6, in `when-greedy-fails` (largest first against the fewest, found by a breadth-first search over the amounts still to pay) and again in `coin-change`, where the table gets it right.
- **`reading-constraints`** uses the step counter and growth explorers of step 7; any time per step it gives is called an illustration, as the project keeps estimates apart from measurements.
- **Lesson slots**: a lesson has one demonstration and one experiment, so `number-theory-basics` shows the greatest common divisor and lets the learner try the sieve, while the power mod a number is the demonstration of `contest-habits`, where it shows why products are taken mod m as they are made (`20 ** 30 % 1000` prints 544 in JavaScript; the true answer is 0).
- **The engine was built in parallel**: five agents wrote the visualizer groups from one brief against the shared views built first, each group with its own helper, test cases and test file; eight writers then wrote the lessons from a second brief. Everything was checked as a whole afterwards.

Defects found and fixed during the step:

- Interval scheduling sorted by end only, which keeps the wrong meeting when one has no length (found by its builder); it now breaks ties by start.
- The monotonic queue claimed O(n) "whatever k is" while its code uses `shift`, which moves the rest of the queue; it now says so, and the lesson shows the front-position version that is O(n).
- A value popped from the back of a monotonic queue was described as leaving "the front"; queues can now be open at both ends and say which end a value left by.
- The knapsack accepted items with a weight and no value and ran only to say so; the field now refuses them with a reason (`minColumns`).
- The interval view named its line a "sweep line", a term of a later lesson than some visualizers that draw one; it now describes it plainly.
- A pattern compared with itself (KMP's table, the Z-algorithm) was drawn in rows named "text" and "pattern"; rows can now be named, and the Z-algorithm underlines its matches.
- Tick labels on a long number line ran together, and arrows in a single-row table crossed the places between.
- `recursion.test.js` now also checks the inversion counter's calls; the segment tree makes a fresh top-level call per command, which those one-call checks do not allow, so its own tests check its calls.
- The shared scratch tools were deleted part-way through the step; they were recreated.

Files added:

- Engine: views `DPTableView.vue`, `BitsView.vue`, `PatternView.vue`, `IntervalView.vue`; helpers `dpOps.js`, `bitsOps.js`, `stringsOps.js`, `patternsOps.js`; 35 definitions.
- Content: 35 lessons in `src/content/lessons/{greedy,bit-manipulation,dynamic-programming,monotonic-structures,advanced-strings,advanced-patterns,competitive-programming}/`, and 35 figures.
- Tests: `tests/unit/cases/` (`helpers.js` and five group files), `dp.test.js`, `greedy-monotonic.test.js`, `bits-numbers.test.js`, `strings.test.js`, `patterns.test.js`, `step14-views.test.js`.

Files changed: `trace.js` (four snapshots, remembered calls, queues open at both ends), `recursion.js`, `inputs.js` (intervals, `minColumns`), `VisualizerShell.vue`, `views/TreeDiagram.vue`, `views/QueueView.vue`, `curriculum.js`, the tests `visualizer-tracers`, `visualizer-trace`, `recursion`, `content`, `figures` and `pages`, `README.md`, `CONTENT_GUIDE.md` and this file.

Validation:

| Check | Result |
| --- | --- |
| `npm test` | 11,783 tests in 68 files pass, with no Vue warnings. |
| `npm run build` | Passes with no warnings. The lesson page grew from 104.0 kB to 111.3 kB: the map of what to load on demand gained 105 entries (35 visualizers, lessons and figures); the views and visualizers themselves are separate chunks. The first page load is unchanged at 116.2 kB. |
| Clean copy (`npm ci`, tests and build on only the 685 files that would be committed) | Passes. |
| `npm audit` | Unchanged: 5 moderate advisories in development tools; dependencies did not change. |
| Browser check of the production build in Chrome | 369 of 369. |
| Accessibility scan (axe, WCAG 2.1 A and AA) | No violations in 105 states: the 35 lessons in all three phases. |
| Figure lettering | No text past the edge in any of the 35 new figures at 1280 or 360 px (1,622 pieces of text). |
| Words | All 131 lessons validate; no text a demonstration or experiment can show uses a later term; no lesson names an algorithm (or Euclid, Eratosthenes, Levenshtein, Fenwick) before its own lesson, and none names Kadane. |
| Development server | The new pages run with no console message. |
| TypeScript files | None. |

The browser check covered: every new lesson in every phase at 1280 and 360 px, with no sideways scrolling and nothing sticking out; every right quiz answer accepted in all 35 quizzes; meetings on a number line, kept and left out; numbers as rows of digits under their place values; calls answered from memory; a row of answers with empty places and arrows from the places read; a full knapsack table with the answer's places ringed; bars beside a stack; KMP's pattern compared with itself under named rows; merged stretches in their own lane; a segment tree with each node's range; 252 exercises listed in the playground; four new exercises failing on their starters and solved in the browser sandbox, then counted on the dashboard; no animation library fetched under reduced motion; the 96 earlier lessons in every phase without sideways scrolling; no console error, warning or failed request anywhere. The new views were also screenshotted at 1280 and 360 px and looked at.

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| Every dynamic programming table cell shown is the value the algorithm computes, and the arrows point at the cells it actually read | Met. Each table is recomputed another way in `dp.test.js`; each step fills at most one place, reads only places already filled, and never changes a filled place; the arrows are drawn from the step's own reads. |
| The reconstructed answer is valid and optimal | Met. Coins add up, items fit with the best value (checked by trying every set), the letters are a subsequence of both words, the run increases, the edits turn one word into the other, no two houses taken are side by side. |
| Greedy and dynamic programming results are compared on inputs where they agree and where they differ | Met: `greedy-vs-best` says right or wrong against the fewest coins, and `coin-change` gets the cases right that largest first gets wrong. |
| Bit results match JavaScript's operators, including negative numbers and shifts | Met, over every input the fields allow; ~ is shown in 32 digits as a negative number. |
| The monotonic structure shown keeps its ordering rule at every step, every pop is explained; pattern results match brute force | Met. |
| Pattern matchers find every occurrence, and the helper tables shown are the real ones | Met: all four against an `indexOf` search on 500 random texts; the fall-back table and the Z values against their definitions. |
| Range-query structures return the same answers as direct summation after arbitrary updates | Met for the Fenwick and segment trees over random commands. |
| Every topic except "Interview problem-solving strategies" has lessons | Met. |
| All lessons pass content validation, and every exercise runs in the playground with its solutions passing | Met: 70 exercises, 137 solutions, through the runner core; four solved in the browser sandbox. |
| Views work at 320 px and by keyboard | Met. Wide tables and long number lines scroll sideways inside their own box. |
| `npm test` and `npm run build` pass | Met. |

Known limitations and open points:

- **The 35 lessons have not been read by a beginner.** They run from 3,423 to 4,485 words, above the 3,600 planned; the monotonic and the first dynamic programming lessons are the longest.
- **Limits**: tables stay small enough to show every place filled (words of up to 6 letters, capacities up to 6, at most 8 numbers); texts up to 12 letters; bits up to 255 (32 digits for negative results).
- **Spaces count as letters** in the two-word dynamic programming visualizers (drawn ·), because the text field allows them.
- **Not tried with a real screen reader**, nor in Safari or Firefox.
- **Dev-dependency advisories** are unchanged.
- **Issue descriptions** for #1–#9 are still empty on GitHub; #19, #21, #23, #24 and #27 have their step's text without the Dependencies section.

How the merge is to be verified on `next`: after `git fetch`, `origin/main` must contain this step's files (for example `src/visualizers/views/DPTableView.vue`, `src/content/lessons/dynamic-programming/knapsack.js` and `tests/unit/cases/dp.js`), and `IMPLEMENT.md` on `main` should show step 14 as `WAITING FOR MANUAL MERGE`. Step 15 then needs its issue (the description is in its section below) and its branch, `feat/015-interview-revision-release`.

---

### Step 15 · Issue #29 · Interview mode, mock interviews, revision and release polish

- **Branch:** `feat/015-interview-revision-release` (created by the owner; level with `main` at `e263f81` when the step began)
- **Status:** `COMPLETED` (started 2026-12-22, implemented 2026-12-22, merged as pull request #31, `a21ed5b`)
- **Depends on:** all previous steps
- **Combines:** the old steps 22 (Interview mode and question bank), 23 (Timed mock interviews), 24 (Revision queue and weak-topic practice) and 25 (Accessibility, responsiveness and release polish)

The issue description, ready to paste into GitHub, is between the markers.

<!-- issue-15:start -->
#### Objective

Build the interview preparation section (a browsable bank of questions for every topic, with complete model answers and guided practice), timed mock interviews with an honest report, and personalised revision from recorded activity. Then audit the finished application end to end and fix what the audit finds, so the release meets the quality bar in the master brief.

#### Scope

In scope:

- The topic "Interview problem-solving strategies", with its lessons, the last topic without lessons.
- The interview bank, mock interviews, the revision queue, search, the glossary, progress export and import.
- An end-to-end audit (accessibility, responsiveness, performance, content, honesty, robustness) and the release.

Out of scope:

- Accounts, a server, or syncing between devices other than by an exported file.

#### Implementation tasks

Interview mode and question bank:

- [ ] `/interview`: questions drawn from every lesson's interview data plus cross-topic questions, with filters for topic, level (beginner, intermediate, advanced) and type (concept, coding, predict the output, debugging, scenario, complexity analysis); the filters' state in the URL.
- [ ] Each question shows, in order and behind deliberate reveals: progressive hints, what the interviewer expects, how to approach it, the step-by-step solution, why it works, time complexity, space complexity, alternative approaches, follow-up questions.
- [ ] Coding questions open in the playground runner with tests.
- [ ] A guided worksheet for the seven-step method: understand the problem, identify inputs and outputs, consider edge cases, think of a brute-force solution, optimise, explain the complexity, test.
- [ ] Self-rating after each question (solid, shaky, missed) stored as interview performance in a Pinia store, with per-topic summaries on the dashboard.
- [ ] Lessons, each with all 19 parts (module `interview-strategies`): `the-seven-steps`, `thinking-out-loud`, `edge-case-checklist`, `recognising-patterns` (which signs in a problem point to which technique).
- [ ] Content tests extend to the question bank: every question has every required part; coding questions' solutions pass their tests; complexity statements are present for every solution.

Timed mock interviews:

- [ ] `/interview/mock`: set up a session by topics, level, number of questions and duration; presets such as "30 minutes, arrays and hashing".
- [ ] Session: a visible timer with warnings, one question at a time, coding questions run against tests in the sandbox, objective questions scored automatically, open questions self-rated against the model answer after the session.
- [ ] A session survives a page reload. Leaving early ends it and records what was done.
- [ ] Report: score, time per question, results by topic and by question type, the model answers, and suggested lessons to revisit.
- [ ] History of past sessions, with trends drawn only from recorded sessions. Results feed weak-topic detection.

Revision queue and weak-topic practice:

- [ ] A weak-topic model combining quiz scores, exercise attempts, interview ratings and mock results, with the reasoning shown to the learner ("you missed 3 of 5 questions on binary search").
- [ ] A revision queue at `/review`: items become due on a spaced schedule; a review is a short set of questions from that lesson; the result moves the item forward or back.
- [ ] "Due today" and weak topics on the dashboard.
- [ ] Bookmarks management, global search across lessons, terms and interview questions, and a glossary page built from every lesson's terms.
- [ ] Export and import of all progress as a file.

Accessibility, responsiveness and release polish:

- [ ] Accessibility: automated checks with axe through Playwright on every route, a full keyboard pass, text alternatives for every visualizer, colour contrast, reduced motion.
- [ ] Responsiveness: every page and visualizer from 320 px to wide desktop.
- [ ] Performance: route-level code splitting checked, lessons and visualizers loaded on demand, bundle sizes reviewed against a stated budget.
- [ ] Content: every lesson has all 19 parts; every code sample and solution runs; every internal link resolves.
- [ ] Honesty pass: no control without a function, no statistic without a data source.
- [ ] Robustness: error boundaries around visualizers and the playground, graceful behaviour when storage is unavailable.
- [ ] Release: page metadata and social preview, final README, deployment configuration.
- [ ] New dev dependencies: `@playwright/test` and `@axe-core/playwright` (until now the browser checks borrowed them from another project).

Words and order, which the validator will hold this step to:

- [ ] In the curriculum, `interview-strategies` comes after the advanced algorithm patterns and **before** competitive programming fundamentals (step 14). Its lessons must not use that topic's terms ("time limit", "greatest common divisor", "GCD", "Euclidean algorithm", "prime number", "sieve of Eratosthenes", "modular arithmetic", "fast exponentiation", "stress testing").
- [ ] "Edge case", "pattern", "brute force" and "constraint" are already used or taught; a lesson may not share its id with a topic.

#### Acceptance criteria

- [ ] Every topic in the curriculum has interview questions at all three levels, each with every part listed above; model answers are technically correct and runnable where they contain code.
- [ ] Interview filters combine correctly, and their state is in the URL.
- [ ] Ratings persist and appear on the dashboard as real interview performance.
- [ ] The mock timer is accurate across tab switches and reloads; automatic scores come from real test runs and real answer checks; the report reflects exactly what happened; session history persists.
- [ ] Weak topics and due reviews are derived only from recorded results, with the reason visible; the schedule behaves as documented across days.
- [ ] Search finds lessons, terms and questions, and works by keyboard.
- [ ] Exported progress can be imported on another device and restores the same state; a bad file is rejected safely.
- [ ] No axe violations at WCAG 2.1 AA on any route; every feature is operable by keyboard alone.
- [ ] No horizontal scrolling at 320 px outside deliberately scrollable visualizer stages.
- [ ] Every route works on direct load and through navigation; every lesson passes the full content validation; every topic has lessons.
- [ ] `npm test`, the end-to-end suite and `npm run build` pass.

#### Testing requirements

- Question bank validation and solution execution; filter logic, including empty results; interview store: rating, history, per-topic summary, persistence.
- Mock timer logic with fake time, including pause across reload and expiry; question selection (respects filters, no repeats, handles too few matching questions); scoring and report aggregation; session persistence and recovery.
- Weak-topic scoring on constructed histories; scheduling with an injected clock; search indexing and ranking; export and import round trip, invalid and outdated files.
- End-to-end suite: route smoke tests, axe on every route, one full learner journey (open a lesson, run the experiment, pass the quiz, solve an exercise, see it on the dashboard); a link checker over all content; the complete unit and content suites.

#### Dependencies

- Steps 1–14: every lesson, visualizer and store the interview bank, revision and audit draw on.
<!-- issue-15:end -->

#### Work log

**2026-12-22: started.** On `next`, step 14 was verified as merged: `origin/main` (`e263f81`, pull request #28) contains the step's commit `c1b605d`. The owner had created issue #29 with the description above (without its Dependencies section) and the branch `feat/015-interview-revision-release`, level with `main`. A second branch, `-feat/015-interview-revision-release`, with a leading hyphen, also exists on GitHub and is not used (see section 2). The working tree was clean.

**2026-12-22: implemented on `feat/015-interview-revision-release`.** All step 15 work is uncommitted in the working tree. Nothing was pushed or merged.

What was built:

- **Interview practice** (`/interview`, `/interview/<question id>`): a bank of 451 questions, 435 from the lessons and 16 across topics, filtered by topic, level and type with the filters in the address. Each question gives its hints one at a time and its model answer part by part, in order, behind deliberate reveals; coding questions open in the playground's editor with their own tests; output predictions are checked by running the code; complexity answers that name their growth rates are checked; every question has the seven-step worksheet; the learner rates their answer, and the ratings are summed topic by topic on the dashboard. Interview questions inside lessons link to their practice page.
- **The question bank brought up to the new format** by four writers working on separate groups of lessons: all 128 coding questions now run against 724 tests; `trace` became `output`, and the 33 `steps` questions were reclassified; missing costs, hints and alternatives were added; 30 new questions fill every topic's missing levels and give every topic from complexity onward a complexity analysis question; 32 complexity questions name their answer as growth rates (each checked by hand). By type: 157 concept, 128 coding, 79 output, 28 debugging, 25 scenario, 34 complexity; by level: 197 beginner, 201 intermediate, 53 advanced.
- **16 questions across topics** (`src/content/interview/crossTopic.js`), from "a Map to beat a sort" to an LRU cache and word search with a prefix tree, with their own validator rules and tests.
- **Four lessons, "Interview problem-solving strategies"**, the last topic: `the-seven-steps`, `thinking-out-loud`, `edge-case-checklist`, `recognising-patterns` (a table of 12 signals, each linked to its lesson). 5 new terms, 24 quiz questions, 12 interview questions, 8 exercises with 16 solutions, 16 experiment tasks, 4 new figures, about 17,600 words. Every topic in the curriculum now has lessons: 135 lessons in 32 topics.
- **Timed mock interviews** (`/interview/mock`, `/interview/mock/<report id>`): six ready-made interviews or the learner's own choice of topics, level, number and time; questions chosen at random without repeats, types mixed; a clock worked out from timestamps that survives tab switches and reloads, can be paused, and ends a forgotten session at its limit; marking by tests, by running predicted outputs, by growth rates, and by the learner's own rating for the rest; a report with the score, time per question, results by topic and by type, the model answers and lessons to revisit; a history with a chart of scores.
- **Revision** (`/review`): a spaced queue of lessons (1, 2, 4, 7, 15 and 30 days) built from the quizzes taken, short reviews of three quiz questions, and **weak topics** worked out from quiz scores, exercises, interview ratings and mock interviews together, each with its reasons in words. "Due today" and the weak topics are on the dashboard.
- **Search** (`/search`) across lessons, taught words and interview questions; a **glossary** (`/glossary`) of all 355 taught words; **bookmarks** can be removed from the dashboard; **progress moves to another device** as a file, read back all or nothing.
- **Release polish**: error boundaries around every visualizer and editor; every page tells the learner when nothing can be saved; link-preview tags and a preview picture drawn in the site's own type (`npm run social-preview`), absolute when `VITE_SITE_URL` is set; caching and security headers in `vercel.json`; a size budget (`npm run budget`); the home page says the course is complete; the README rewritten for release.
- **An end-to-end suite** (`tests/e2e`, `npm run test:e2e`, with `@playwright/test` and `@axe-core/playwright` as dev dependencies) in Chrome against the production build.

Changes to the issue text, and choices made where it left room:

- **Types.** The issue's six types became the format's six; existing questions were renamed or reclassified rather than mapped at display time, so the filters, the marking and the validator use one list.
- **"Coding questions open in the playground runner with tests"**: they open in the playground's own workspace on the question page (the same editor, runner and test display), not on `/playground/<id>`, which stays for exercises. Passing a coding question's tests is not recorded as an exercise; the learner's rating is what counts.
- **"Objective questions scored automatically"**: coding (share of tests passed), output (the snippet run in the sandbox) and complexity questions that name their answer. Concept, scenario and debugging questions, and complexity questions whose answer is not one of the seven growth rates, are rated by the learner against the model answer, as the issue allows for open questions.
- **The mock clock keeps running when the page is closed**, as in a real interview, and says so; the learner can pause it. "Pause across reload" in the testing requirements is covered: a paused session stays paused after a reload.
- **Weak topics** now weigh every kind of result and need at least two results; the quiz-only rule of step 4 is no longer shown.
- **Erasing progress** on the dashboard now erases interview ratings, mock interviews and reviews as well; the code written in the playground is still kept, as before.
- **The header** has seven entries (Home, Curriculum, Playground, Interview, Revision, Dashboard, Search) and folds into the menu below 66rem; the glossary is in the footer.
- **The link checker** opens every lesson in its Learn and Understand phases and the main pages, and checks each link inside the site against the course's own ids, then follows a sample for real.

Defects found and fixed during the step:

- `kruskal-sort` explained its bug wrongly (it said the links were taken in the order typed); the code and the printed 19 were right. Rewritten. (Found by a writer.)
- `quick-sort-partition`'s tests checked only the count, so code that only counted passed; it now checks both groups.
- Five pieces of visualizer text from steps 8 to 11 used words before their lessons ("Nearly sorted", "A collision", "Two pointers, whatever the length", and the quoted "Maximum call stack size exceeded"). Reworded.
- The home page's status card, turned at an angle, stuck out 8 pixels at 320 px wide once its list grew; it is no longer turned on narrow screens.
- Ratings were read with `Object.hasOwn` alone, which Vue does not watch, so a new rating did not show until something else changed; they use `recordOf`.
- A review's quiz was chosen from the number of reviews, so recording the review swapped the questions under the result; the questions are now chosen once.
- Mock interview store actions failed when no session was under way; they now do nothing.
- In the clean copy, the test that reads all 135 lesson files from disk ran past the usual 5 seconds on a cold start beside the other test files; it now has 60 seconds, as does the new test of the content index.
- The preset buttons of the mock interview wrapped onto three lines; they say "Start" and carry the interview's name in their label.

Validation:

| Check | Result |
| --- | --- |
| `npm test` | 12,543 tests in 76 files pass, with no Vue warnings. |
| `npm run test:e2e` (Chrome, production build) | 80 of 80 in 4.4 minutes: 17 routes opened directly and through the header, the menu and the footer with no console error, warning or failed request; axe on all 17 routes and in 3 more states (a whole answer open and rated, a mock interview running, paused, ending and in review, the dashboard and revision with activity); no sideways scrolling on any route at 320 and 1280 px; the learner journey (lesson, experiment, quiz, exercise solved in the sandbox, interview question rated, dashboard); a mock interview against Playwright's clock with a reload and expiry; a revision review the next day; the link checker over every lesson in two phases; storage switched off. |
| `npm run build` | Passes with no warnings. |
| `npm run budget` | First load 45.6 kB of JavaScript (budget 60) and 5.1 kB of CSS (budget 10); largest chunk 84.4 kB (100); largest lesson 10.9 kB (16). |
| Clean copy (`npm ci`, tests, build and budget on only the 747 files that would be committed) | Passes: 12,543 tests, the build and the budget. The first run timed out one test (below); the second passed. |
| `npm audit` | Unchanged: 5 moderate advisories in development tools (through `@vue/test-utils`); the new dependencies add none. |
| Words | All 135 lessons and the 16 questions across topics validate; no visualizer text in any lesson uses a later word (the six reports left are option values that are never shown); no algorithm is named before its lesson. |
| Figure lettering | No text past the edge of the four new figures at 1280 or 360 px (202 pieces of text). |
| Answer keys | All 32 complexity answers checked by hand against their code. |
| Development server | The new pages run with no console message. |

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| Every topic has interview questions at all three levels, each with every part; model answers correct and runnable where they contain code | Met: a content test checks the levels; the validator checks the parts; every snippet and answer runs, every coding answer passes its tests. Correctness beyond what runs rests on the writers and my review of the new questions and every answer key. |
| Interview filters combine correctly, and their state is in the URL | Met (unit and end-to-end tests). |
| Ratings persist and appear on the dashboard as real interview performance | Met. |
| The mock timer is accurate across tab switches and reloads; automatic scores come from real test runs and real answer checks; the report reflects exactly what happened; history persists | Met: tested with a faked clock in unit tests and with Playwright's clock in Chrome, including a reload and expiry while away. |
| Weak topics and due reviews come only from recorded results, with the reason visible; the schedule behaves as documented across days | Met: tested over many days with an injected clock. |
| Search finds lessons, terms and questions, and works by keyboard | Met: a search form with a labelled box and results as links. |
| Exported progress can be imported on another device and restores the same state; a bad file is rejected safely | Met: a round trip between two storages in tests; eleven kinds of bad file refused with a reason and nothing changed. |
| No axe violations at WCAG 2.1 AA on any route; every feature operable by keyboard alone | Met for axe on every route and the main states. Keyboard: every control is a native button, link, field or radio group; the end-to-end journeys drive the main flows; a full manual keyboard pass and a screen reader were not tried. |
| No horizontal scrolling at 320 px outside scrollable stages | Met on every route. |
| Every route works on direct load and through navigation; every lesson passes validation; every topic has lessons | Met. |
| `npm test`, the end-to-end suite and `npm run build` pass | Met. |

Known limitations:

- **The five new lessons' word counts** (4,255 to 4,483) are above the 3,600 planned, like step 14's; no beginner has read them.
- **Correctness of 451 questions** is checked by running their code and by review; open answers (concept, scenario) are not machine-checked.
- **Self-rated marks** count in mock interview scores and weak topics: they are only as honest as the learner.
- **The clock uses the device's time.** Changing the device clock during a session changes the time left.
- **Revision days** are the device's calendar days; travelling across time zones can move a review by a day.
- **Not tried with a real screen reader**, nor in Safari or Firefox. The end-to-end suite runs only in Chrome.
- **Social previews** need `VITE_SITE_URL` set at build time to show the picture everywhere.
- **The visualizer-text word check** is still a script outside `npm test`.
- **Dev-dependency advisories** are unchanged.
- **Issue descriptions** for #1–#9 are still empty on GitHub; #19, #21, #23, #24, #27 and #29 have their step's text without the Dependencies section.

How the merge is to be verified: after `git fetch`, `origin/main` must contain this step's files (for example `src/interview/mock.js`, `src/content/lessons/interview-strategies/the-seven-steps.js` and `tests/e2e/journey.spec.js`). This was the last step of the original plan.

**2026-12-28: merge verified.** `origin/main` is at `a21ed5b`, pull request #31, which contains the step's commit `258b012`.

---

### Step 16 · Issue #32 · Read aloud: lessons spoken paragraph by paragraph

- **Branch:** `feat/016-read-aloud` (created from `main` at `a21ed5b`)
- **Status:** `WAITING FOR MANUAL MERGE` (started 2026-12-28, implemented 2026-12-28)
- **Depends on:** steps 5, 6 and 15
- **Added:** 2026-12-28, at the owner's request ("a feature which will read it for me, with an option to read it from the speaker at every paragraph or topic"), after the planned steps were finished.

The issue description, ready to paste into GitHub, is between the markers.

<!-- issue-16:start -->
#### Objective

Let a learner have a lesson read aloud through the device's speaker, one paragraph or one whole part (topic) at a time, with the paragraph being read highlighted, using the speech voices built into the browser.

#### Scope

In scope:

- Lessons, in all three phases, and interview question pages.
- A read-aloud switch, a speaker button beside every part and every paragraph, a player bar while reading, and preferences kept on the device.

Out of scope:

- Recorded audio, voices from a paid service, reading code character by character, and translation.

#### Implementation tasks

- [ ] A small speech engine around the browser's Web Speech API (`speechSynthesis`), replaceable in tests. Where the browser cannot speak, nothing about reading aloud is shown.
- [ ] What gets read: headings, paragraphs, list items, captions and the parts of a definition, in page order. Code, tables, visualizers, quizzes and editors are left out, and so are button labels and text hidden from the page. Long paragraphs are split into sentences, which some browsers need to avoid cutting speech off.
- [ ] A "Read aloud" switch in the lesson header, off by default and remembered on the device. When it is on, a speaker button sits beside every part's heading (it reads the whole part) and beside every paragraph and list (it reads that one).
- [ ] A player bar while reading: what is being read, the previous and next paragraph, pause and resume, stop, speed (0.5× to 2×), voice (the browser's voices, English first; voices that send the text to an online service are marked), and "carry on to the next part".
- [ ] Speed and voice can also be chosen before anything is read, under the page's title while reading aloud is on, with "Try this voice" to hear a sample.
- [ ] The paragraph being read is highlighted and kept in view, with no smooth scrolling when reduced motion is asked for. Reading stops when the learner leaves the page or turns the switch off.
- [ ] The same on an interview question page: the question, the hints shown and the parts of the model answer shown.
- [ ] Preferences (on or off, speed, voice, carry on) kept under `dsa:read-aloud`. They describe the device, not the learner's progress, so they are not part of the progress file.

#### Acceptance criteria

- [ ] Every paragraph and every part of a lesson can be read aloud on its own. What is spoken is the text on screen, without button labels or hidden text, and code is never read out.
- [ ] Pause, resume, previous, next, stop, speed and voice work while reading, and the highlighted paragraph is always the one being read.
- [ ] With "carry on" on, reading goes on through the following parts to the end of the page; with it off, it stops at the end of the paragraph or part chosen.
- [ ] Nothing about reading aloud is shown in a browser without speech synthesis.
- [ ] Everything works by keyboard; no axe violations with the switch on and the bar showing; no horizontal scrolling at 320 px.
- [ ] `npm test`, the end-to-end suite and `npm run build` pass.

#### Testing requirements

- What gets read, on real lesson markup; text cleaning; sentence splitting.
- The reader with a stand-in speech engine: order, the three scopes (paragraph, part, carry on), previous and next at the edges, pause and resume, stop, changing speed or voice mid-paragraph, late events from a stopped run ignored, the highlight.
- Components: the switch hidden without speech; buttons shown when it is on; preferences kept.
- End-to-end in Chrome with a stand-in speech engine: reading a paragraph and a part, the bar's controls, axe with the bar showing, 320 px.

#### Dependencies

- Steps 5 and 6 (the lesson page and its parts) and step 15 (interview question pages, the end-to-end suite).
<!-- issue-16:end -->

The second-to-last task above was added on 2026-12-28, during the step, when the owner asked for the voice and speed to be offered more plainly ("give me voice option also speed").

#### Work log

**2026-12-28: started.** Step 15 was verified as merged (`a21ed5b`, pull request #31, contains `258b012`). The working tree was clean. GitHub CLI is not logged in, so no issue was created from here; the owner then created issue #32 with the description above (including the speed and voice task), without its Dependencies section, and it was checked through the public API. The branch `feat/016-read-aloud` was created locally from `origin/main` with no upstream, so nothing can be pushed to `main` from it by mistake.

**2026-12-28: implemented on `feat/016-read-aloud`.** All step 16 work is uncommitted in the working tree. Nothing was pushed or merged.

What was built:

- **Read aloud on every lesson and interview question page.** A "Read aloud" switch (off by default, remembered) puts a speaker button beside every part's heading, which reads the whole part, heading first, and beside every paragraph, point and note, which reads that one. Pressed again while its own reading goes on, a button stops it. With "Carry on to the next part", reading goes on to the end of the page.
- **What is said is what is shown.** The text is taken from the page: headings, paragraphs, list items, captions, in page order, without button labels, hidden text, code, tables, visualizers, quizzes, editors or closed disclosures. Long paragraphs are said a sentence or two at a time.
- **Speed and voice.** Speeds from 0.5× to 2×; the browser's voices, English first (British English first of all), grouped by language, with online voices marked and explained; "Try this voice" says a sample. They can be set before reading, in a panel under the title while reading aloud is on, and during reading in the player, where a change is heard from the start of the paragraph being read.
- **The player.** What is being read ("Why it exists: paragraph 2 of 4"), previous, pause and carry on, next, stop, Escape to stop. The paragraph being read is highlighted like a marker pen and kept in view (no smooth scrolling under reduced motion). On a phone, the controls show their icons and speed and voice fold away; on a wide screen they are open. Leaving the page stops the reading.
- **Nothing where it cannot work.** In a browser without speech synthesis, no switch, button or panel is shown.

Choices made where the request left room:

- **The switch** keeps lessons uncluttered for learners who do not want to listen; the request asked for an option.
- **A paragraph's button reads one paragraph and a part's reads one part**, the "paragraph or topic" of the request; "carry on" covers reading on.
- **The browser's own voices** cost nothing, need no account and mostly run on the device. Voices a browser marks as not local send the text to its online speech service; they are marked, and the default is an English voice on the device where there is one.
- **The settings are a preference of the device**, not progress, so they are not in the progress file of step 15 and "Erase my progress" leaves them.
- **The player is fetched on its own**, after the page, so the first load stays within the budget.

Defects found and fixed during the step:

- A part's button showed "Stop" while one of its paragraphs was read from that paragraph's button, and pressing it stopped instead of reading the part. A button now shows "Stop" only for reading it started.
- A speaker button inside a heading would have become part of the heading's name for screen readers; the question page's buttons sit after their headings.
- An inline speaker button stretched the first line of every paragraph; it floats beside the text.
- The player took a third of a phone's height; its controls show icons only there, and speed and voice fold away.
- Three earlier tests mounted lesson parts without a store; they now give them one.

Validation:

| Check | Result |
| --- | --- |
| `npm test` | 12,577 tests in 77 files pass, with no Vue warnings (28 new in `read-aloud.test.js`). |
| `npm run test:e2e` (Chrome, production build) | 87 of 87, 7 of them new in `read-aloud.spec.js`, with a stand-in speech engine: one paragraph read exactly as shown, then stopping; a whole part heading first with pause, carry on, next, speed, Escape and stop; speed and voice chosen and tried before reading, kept after a reload; the switch remembered and turned off; an interview question read; axe with the switch on and the player showing at 320 px, with no sideways scrolling; nothing shown without speech synthesis. |
| Chrome's real speech engine | Muted: 180 voices listed, the paragraph spoken (`speechSynthesis.speaking`), no console error, the voice accepted by the browser. |
| `npm run build` and `npm run budget` | Pass: first load 45.8 kB of JavaScript (budget 60) and 5.2 kB of CSS (10). |
| Clean copy (`npm ci`, tests, build and budget on only the 757 files that would be committed) | Passes: 12,577 tests, the build and the budget. |
| `npm audit` | Unchanged: no dependency was added. |

Acceptance criteria:

| Criterion | Result |
| --- | --- |
| Every paragraph and every part can be read on its own; what is spoken is the text on screen, and code is never read | Met (unit tests on lesson markup, and in Chrome against the paragraph's own text). |
| Pause, resume, previous, next, stop, speed and voice work while reading; the highlight follows | Met. |
| Carry on reads to the end of the page; without it reading stops at the end of the choice | Met. |
| Nothing shown without speech synthesis | Met. |
| Keyboard, axe, 320 px | Met: every control is a native button, select or checkbox; axe finds nothing. Not tried with a real screen reader. |
| `npm test`, the end-to-end suite and the build pass | Met. |

Known limitations:

- **Voices differ between browsers and devices**: their number, quality and languages are the browser's. Firefox on some systems has none, and then nothing is shown.
- **Pausing is unreliable in some browsers**, notably Chrome on Android, which may not resume where it paused; Stop and the speaker buttons always work.
- **Words are read as the voice says them**: inline code such as `scores[2]` and symbols are read the way the voice chooses.
- **Online voices** send the text to the browser's speech service; they are marked, and not chosen by default.
- **Not tried with a screen reader running at the same time**, nor in Safari or Firefox.

How the merge is to be verified: after `git fetch`, `origin/main` must contain this step's files (for example `src/speech/blocks.js`, `src/stores/readAloud.js` and `tests/e2e/read-aloud.spec.js`).
