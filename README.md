# DSA Playground

An interactive platform for learning data structures and algorithms from zero: plain-language explanations, everyday comparisons, animations that run the real algorithm one step at a time, a coding playground and interview practice.

**Status:** complete. The project was built in 15 reviewed steps (25 until the last ones were combined), and every one of them is in: the foundation, the design system, the landing page and curriculum map, progress tracking, the lesson engine, the three-phase lesson with its visualizer and quiz engines, the coding playground, and all 32 topics with 135 lessons, from what an algorithm is to segment trees, dynamic programming and contest habits. Step 15 added interview practice (451 questions, every one with hints and a model answer, and 128 coding questions that run against tests), timed mock interviews with a report, revision on a spaced schedule with weak topics picked out from the learner's own results, search, a glossary, moving progress to another device, and the release audit: an end-to-end suite in Chrome, axe on every route, a bundle budget and link previews. [IMPLEMENT.md](IMPLEMENT.md) records every step.

## Requirements

- Node.js 24 (`.nvmrc` pins it; run `nvm use`)
- npm

## Getting started

```bash
npm install
npm run dev
```

The dev server runs at <http://localhost:5190>. The curriculum map is at `/learn`, a lesson at `/learn/<lesson id>` (for example `/learn/loops`, then `/learn/loops/experiment` and `/learn/loops/understand`), the playground at `/playground`, interview practice at `/interview` (one question at `/interview/<question id>`, mock interviews at `/interview/mock`), revision at `/review`, search at `/search`, the glossary at `/glossary`, the dashboard at `/dashboard`, and the design system is documented live at `/styleguide`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server on port 5190. |
| `npm run build` | Builds the production bundle into `dist/`. |
| `npm run preview` | Serves the production build on port 5191. |
| `npm test` | Runs the unit tests once. |
| `npm run test:watch` | Runs the unit tests in watch mode. |
| `npm run test:e2e` | Builds the site, serves it on port 5191 and runs the end-to-end suite in Chrome (Playwright and axe). It uses the Chrome installed on the machine; without one, run `npx playwright install chromium` and set `PW_CHANNEL=` (empty). |
| `npm run budget` | Checks the last build against the size budget below. |
| `npm run social-preview` | Draws `public/social-preview.png`, the picture link previews show, again (its numbers come from the curriculum). |

Both ports are fixed. If one is taken, the command fails instead of picking another port.

## Stack

Vue 3 (`<script setup>`, JavaScript only), Vite, Vue Router, Pinia, plain CSS with CSS variables, GSAP for the motion inside visualizers, CodeMirror 6 for the code editor (with the Lezer JavaScript grammar, which the runner also reads code with), Vitest and Vue Test Utils. There is no TypeScript and no UI framework. Fonts are bundled from `@fontsource` packages and served from the app itself.

GSAP is free to use under its own licence, the [GSAP standard licence](https://gsap.com/standard-license), which is not an open-source licence like the MIT licence of the other dependencies. Read it before reusing this project commercially.

## Project layout

```
index.html             page shell
public/                files served as they are (favicon, the link-preview picture)
plugins/
  exercise-index.js    lists every exercise for the playground, read from the lesson files at build time
  content-index.js     lists every interview question, every taught word and every lesson summary, the same way
scripts/
  check-budget.mjs     checks the build against the size budget
  social-preview.mjs   draws the link-preview picture
playwright.config.js   the end-to-end suite: Chrome against the production build
src/
  main.js              creates the app with Pinia and the router
  App.vue              app shell: skip link, header, main landmark, footer
  config/              site-wide constants (name, tagline, repository)
  content/
    curriculum.js      every topic and lesson, in order: pure data, no imports
    schema.js          the lesson format, and the helpers that read it
    validate.js        the rules every lesson must pass
    lessons.js         finds lessons and fetches one when it is opened
    lessons/           one folder per topic, one file per lesson: pure data
    interview/
      crossTopic.js    interview questions that draw on several topics: pure data
  router/
    routes.js          route table, with a title and description per page
    navigation.js      the one list the header, menu and footer are built from
    locations.js       where a lesson lives, as a router location
    index.js           router factory
  visualizers/
    trace.js           records an algorithm's steps as it really runs
    player.js          plays a recording: play, pause, step, back, speed
    inputs.js          reads and checks what a learner types as input
    registry.js        finds a visualizer by name and fetches it when needed
    counting.js        the step counter's programs: real code that counts its own steps
    arrayOps.js        what can be done to an array, each operation real code that counts its moves
    sorts.js           six sorts, each real code that counts its comparisons, swaps and writes
    sortDefinition.js  the shared shape of a sorting visualizer
    arrangements.js    arrays of a chosen size: random, sorted, reversed, nearly sorted, many duplicates
    memory.js          counts the extra memory a run is using
    recursion.js       keeps the calls in progress and the tree of calls in step
    treeLayout.js      where each call of a tree of calls is drawn
    listOps.js         what can be done to a linked list, each operation real code on real nodes
    hashOps.js         hash tables with chaining or linear probing, and four hash functions
    codeLines.js       finds a line of a long program by its text
    treeOps.js         binary trees and binary search trees: real nodes, and the code the visualizers show
    heapOps.js         heaps in an array: sift up, sift down, build, check
    graphOps.js        graphs: the graph input, the code that builds one, a min-heap, random graphs
    graphLayout.js     where each node of a graph is drawn, the same in every step
    definitions/       one file per visualizer: the algorithm and its inputs
    views/             the pictures: an array, bars, a grid, strings, variables as boxes, a memory meter,
                       the calls in progress, a tree of calls or choices, a board, a linked list,
                       a stack, a queue, hash tables, Maps and Sets, a binary tree, a heap
                       (tree and array together), a prefix tree, a graph, a table of
                       distances, a priority queue, union-find's groups, a dynamic
                       programming table, binary digits, a pattern in a text, intervals
    explorers/         visualizers that are adjusted, not run: each a model and a component
    VisualizerShell.vue  code, pictures, explanation, controls, keyboard
    InputEditor.vue    the learner's input, ready-made inputs, a random one
    LessonVisualizer.vue  puts those together for a lesson
  quiz/
    check.js           marks an answer and scores a quiz: pure functions
  interview/
    types.js           the six types of interview question, and how each is marked
    bank.js            every question, its filters, and loading one whole
    performance.js     the learner's ratings and the seven-step worksheet: shape and sums
    mock.js            mock interviews: choosing questions, the clock, marking, the report
    checks.js          checks a predicted output by running the code, and a chosen growth rate
  revision/
    schedule.js        the spaced revision schedule
    weakness.js        weak topics from quizzes, exercises, interview ratings and mock interviews
  search/
    search.js          the search index and its ranking
  speech/
    engine.js          the browser's speech (speechSynthesis), replaceable in tests
    blocks.js          what is read aloud from a page, and splitting long text
  playground/
    javascript/        the runner core, the sandbox worker and its guard, the editor’s grammar
    runner.js          runs a job in a fresh worker, with a time limit
    tests.js           the tests of an exercise and the learner’s own
    format.js, equality.js, literal.js  writing values, comparing them, reading typed ones
    languages.js       the languages the playground runs: JavaScript
    problems.js        every runnable exercise, in teaching order
  stores/
    progress.js        what the learner did: lessons, exercises, quizzes, bookmarks
    playground.js      the learner’s code and own tests, kept on the device
    interview.js       the learner's ratings of their interview answers, and their worksheets
    mock.js            the mock interview under way, and the reports of past ones
    revision.js        the revision queue and the weak topics
    readAloud.js       reading aloud: the settings kept on the device, and what is being read
  services/
    storage.js         the one place the app touches the browser's storage
    transfer.js        everything recorded, saved to a file and read back
  pages/               one component per route
    styleguide/        the sections of the styleguide page
  components/
    ui/                reusable building blocks (button, card, code block, ...)
    brand/             logo mark and wordmark
    layout/            site header (with the small-screen menu) and footer
    figures/           illustrations, each an SVG with a full text description
      lessons/         the figures lessons use, found by file name
    lesson/            the parts of a lesson page, one component per phase
    playground/        the editor, the workspace, test results, the learner’s own tests
    charts/            the line chart, drawn as SVG at the size of its box
    home/              the live array example on the landing page
    quiz/              a quiz question of each kind, and the quiz itself
    dashboard/         the parts of the dashboard page
    interview/         the model answer, hints, worksheet, answers and the mock interview screens
    review/            the weak topics, shared by the dashboard and the revision page
    readAloud/         the read-aloud switch, the speaker buttons and the player
  styles/
    tokens.css         every colour, size, spacing, border and shadow
    base.css           how plain HTML looks
    layout.css         layout helper classes
    figures.css        the shared pen and colours of the illustrations
    contrast-pairs.js  the colour combinations that are allowed
    index.js           loads fonts and stylesheets in order
  utils/               pure helpers (tokens, contrast, code tokenizer, days,
                       streaks, progress figures, lesson text markings,
                       growth rates, chart scales, bounds)
tests/e2e/             Playwright suites: every route, axe, small screens, journeys, links, storage switched off
tests/unit/            Vitest suites
  content.test.js      runs every lesson's code and checks every lesson's rules
  visualizer-tracers.test.js  checks every visualizer against answers worked out directly
  visualizer-counting.test.js  checks every step count against its formula
  bounds.test.js       checks every Big O, Omega and Theta verdict against brute force
  content/             runs lesson code for those tests, through the playground’s runner core
  playground-*.test.js the runner core, the sandbox guard, the time limit, the workspace and its pages
  recursion.test.js    calls start and finish in order, at the real depth, in every recursive visualizer
  structures.test.js   linked lists and hash tables against arrays and Maps over long random runs, the views, the labs
  trees.test.js        binary search trees, heaps and heap sort against simple references, the tree views, the labs
  graphs.test.js       graph visualizers checked against each other on random graphs, the graph views, the graph lab
  cases/               step 14's tracer test cases, one file per group, merged into visualizer-tracers.test.js
  step14-views.test.js the dynamic programming table, binary digits, pattern and interval views
  cross-topic.test.js  the questions across topics: their format, their words and their code
  interview-bank.test.js  the bank, its filters, loading a question, the interview store
  mock.test.js         mock interviews with the clock in the test's hands: pauses, reloads, marking, the report
  revision.test.js     the spaced schedule over many days, weak topics on histories built by hand
  search.test.js, transfer.test.js  search ranking; a progress file round trip, and every bad file refused
  interview-pages.test.js, step15-pages.test.js  the new pages, a whole mock interview, the error boundary
  read-aloud.test.js   what is read from a page, the reader with a stand-in speech engine, the buttons and the player
  fixtures/            a stand-in curriculum and a stand-in lesson for tests
CONTENT_GUIDE.md       how to write a lesson
IMPLEMENT.md           roadmap, issue descriptions and status for all 15 steps
```


## Design system

The look is an original take on the raw, anti-polish aesthetic: cream paper with a light grain, near-black ink, electric orange and cobalt blue, thick borders, hard offset shadows, monospaced labels, slight tilts and stepped motion. `/styleguide` shows all of it live.

- **Tokens.** `src/styles/tokens.css` defines every colour, font size, spacing value, border and shadow as a CSS variable. Components read them through `var()` and never hard-code these values. `tests/unit/no-raw-values.test.js` scans every `.vue` file and fails if one does.
- **Colour roles.** Components ask for a role (`--surface-raised`, `--text-link`, `--accent`), not a raw colour. Roles point at the palette.
- **Contrast.** `src/styles/contrast-pairs.js` lists every foreground and background combination the design allows. `tests/unit/tokens.test.js` measures each one against the WCAG 2.1 AA thresholds (4.5 to 1 for text, 3 to 1 for borders and focus rings). To use a new combination, add it to the list first.
- **Typefaces.** Bricolage Grotesque for headlines, Atkinson Hyperlegible Next for text, Atkinson Hyperlegible Mono for code and labels, Shantell Sans for handwritten annotations.
- **Components.** `src/components/ui/` holds `BaseButton`, `BaseCard`, `BaseTag`, `BaseCallout`, `CodeBlock`, `BaseTabs`, `ProgressBar`, `BaseDialog`, `BaseField`, `EmptyState`, `RevealBox`, `BaseIcon` and `AnnotationNote`. Each has a live example and usage note on the styleguide page.
- **Layout helpers.** `src/styles/layout.css` provides `container`, `stack`, `cluster`, `grid-auto` and `split`, plus `tilt-left`, `tilt-right`, `shift-right` and `overlap-up` for breaking the grid on purpose.
- **Motion.** Durations and easings are tokens. When a learner's device asks for reduced motion, nothing animates.
- **Chart colours.** Lines for separate things use `--chart-1` to `--chart-3`, always in that order. The seven growth rates come in an order, so they share one hue, a ramp of cobalt that darkens as the growth gets faster. The first set was checked to stay distinct for colour-blind readers. The ramp relies on lightness alone, each step clearly darker than the one before. Both have enough contrast against paper. Colour is still never the only signal: every line is named, and every chart has a table.

## Curriculum and navigation

- **The curriculum is data.** `src/content/curriculum.js` lists all 32 topics in teaching order, each with a level, a one-sentence summary a beginner can read, the everyday picture its lessons start from, and its lessons as `{ id, title }` entries. It imports nothing. The landing page and the curriculum map both read it, and every count on screen ("32 topics", "no lessons built yet") is computed from it.
- **Nothing links to what does not exist.** A topic is "built" once its `lessons` array has entries. Until then the map draws it in outline, marks it "Not built yet", and does not make it a link.
- **One navigation list.** `src/router/navigation.js` feeds the header, the small-screen menu and the footer. An entry is added only when its route exists, and a test resolves every entry against the route table.
- **Illustrations describe themselves.** Each figure in `src/components/figures/` is one image to a screen reader, with a description that covers everything written in the picture. A test checks that no drawn word or number is missing from the description.

## Lessons

- **A lesson is one data file.** `src/content/lessons/<topic>/<lesson>.js` exports a plain object and imports nothing. To add a lesson, write that file and list it in the curriculum. No component changes. [CONTENT_GUIDE.md](CONTENT_GUIDE.md) explains how to write one.
- **Costs are named once they have been taught.** Every lesson has a time part and a space part. Lessons before Big O is taught describe cost in plain words. From that lesson on, each case carries a badge with the name and the notation of its growth rate, and the validator refuses one any earlier.
- **Every lesson has the same parts, in three phases.** Learn: new words, introduction, why it exists, an everyday picture, a plain explanation, a precise explanation, an illustration, an animated demonstration, code explained line by line, time, space, good and bad points, common mistakes, uses and a summary. Experiment: the visualizer with the input in the learner's hands, and things worth trying. Understand: a quiz, interview questions with model answers, practice exercises and where to go next.
- **The phase is in the address.** `/learn/loops` is Learn, `/learn/loops/experiment` and `/learn/loops/understand` are the other two, so a phase can be linked to, reloaded and reached with the browser's Back button. Which part belongs to which phase is one list, `src/components/lesson/sections.js`.
- **A phase is done for a real reason.** Learn when the learner reaches its end and moves on, Experiment when they have followed a run to its last step, Understand when they pass the quiz.
- **Lessons are checked, not trusted.** `src/content/validate.js` holds the format rules. `tests/unit/content.test.js` runs every code sample through the playground’s own runner core, compares what a walkthrough prints with what the lesson says it prints, runs every exercise solution against its tests, and requires every starter to fail at least one. It also runs the quiz: an "output" answer must be what the code really prints, every accepted answer to a blank must make the code work, and code with a bug must really misbehave while its fix works.
- **No word before it is taught.** Each lesson lists the words it teaches. The validator fails if a lesson uses a word that a later lesson teaches, anywhere in its text.
- **Lessons are fetched when opened.** Each lesson and each illustration is its own file in the build, so the first page load carries none of them.
- **Reading time is counted, not typed.** It is worked out from the lesson's own words.

## Visualizers

- **A visualizer runs the real algorithm.** Each file in `src/visualizers/definitions/` runs its algorithm on the learner's input and records a snapshot after every step: the line that ran, what happened in words, every variable, the list, and what has been printed. Nothing is drawn by hand, so a different input gives different steps.
- **The page plays the recording.** `useStepPlayer` in `src/visualizers/player.js` gives start again, play, pause, step forward, step back, a speed and a jump to any step. Because every step is a complete snapshot, stepping back is as exact as stepping forward. Playback pauses when the tab is hidden.
- **One shell for every visualizer.** `VisualizerShell.vue` shows the code with the current line marked, the pictures, the explanation of the step, the controls and the result. With the keyboard inside it, Space plays or pauses, Left and Right step, Home and End jump to the ends. The keys do nothing while the keyboard is elsewhere on the page, in a text box, or on a code panel that needs them to scroll.
- **The code shown is the code that ran.** The learner's input is written into it. A test runs that code and compares what it prints with the last recorded step.
- **Counted and estimated are kept apart.** "Counted in this run" is the number of steps the run really took. "How the work grows" and "how the memory grows" are estimates, labelled as such.
- **Inputs are checked before they run.** `src/visualizers/inputs.js` accepts what follows the visualizer's rules and explains what does not, including the size limit and the reason for it. While an input is invalid the last valid run stays on screen.
- **Motion is optional.** GSAP animates a value that changes and a pointer that moves. When the device asks for reduced motion nothing animates, and every step still works.
- **Checked against answers worked out directly.** `tests/unit/visualizer-tracers.test.js` runs each visualizer on many inputs, the smallest and largest allowed among them, and compares its result with the answer computed another way. A new visualizer without a test case fails the suite.
- **Fetched when needed.** Each visualizer is its own file in the build. GSAP is fetched the first time a picture actually moves (`loadGsap()` in `src/visualizers/motion.js`), so no page waits for it, and a device that asks for reduced motion never downloads it.

Some visualizers are **explorers**: something to adjust, such as a chart with a slider, instead of a run to play back. In a lesson's demonstration an explorer has its settings fixed and one control to move. In the experiment every control is unlocked.

- **The step counter** runs real code that counts its own steps, for a size the learner chooses. The count comes from running the code, never from a formula, and a test checks every count against its formula at every size. Small runs can be followed step by step. A chart sets the counted steps beside the formula.
- **The growth chart** draws the seven common growth rates. The step counts are worked out from each formula. The times beside them are labelled as an illustration, because nothing is timed. When a curve leaves the top of the chart, it is marked and the page says so.
- **The bounds explorer** decides whether a step count stays under, over or between multiples of a simpler function from a starting point on: Big O, Big Omega and Big Theta. The verdict is exact for every n, not only for the part of the chart on screen, and a test checks it against brute force for every setting the explorer offers.
- **The memory meter** counts the extra memory cells a run is using from the variables it really holds, and shows another way of doing the same job beside it.
- **The array lab** is the learner's own array and seven operations: read, change, insert, delete, add to the end, remove from the end and find. Each runs as real code, written once in `src/visualizers/arrayOps.js`, that counts every element it moves and every other element it reads or writes; a test checks the counts against the formulas (inserting at position i moves n − i items, deleting moves n − i − 1) and the results against JavaScript's own methods. Every run can be followed step by step and is listed beside the others, so that inserting at the front can be set beside adding to the end. Positions that do not exist, and deleting from an empty array, are refused with a reason, and the refused run can still be followed.
- **The array view shows every shift.** A value that has just moved is marked with an arrow and slides in from where it came from, one step per shift. Spare room in a growing array is drawn as empty places, and a position that does not exist as a dashed ghost. A long array scrolls inside its own box, by keyboard too.
- **Grids and strings have their own views.** A grid is drawn with its row and column numbers. A string is drawn as characters, and because a string cannot be changed, a new string is marked as new and the one it replaced as no longer used: nothing is ever shown being edited in place.
- **Sorts are drawn as bars and counted as they run.** Six sorts (bubble, selection, insertion, merge, quick and counting) are written once in `src/visualizers/sorts.js`, each counting every comparison, swap and write at the moment it happens; the tests check each against JavaScript's own sort and its counts against the formulas. Equal values are labelled a, b, c, so a learner can see which sorts keep them in order. Merge sort's merged items and counting sort's result appear in a second row under the bars; quick sort's pivot and boundary and insertion sort's card in hand are drawn too. Bars share the width of their box and scroll when there are too many.
- **The editor can make an array of a chosen arrangement**, and explains an array that breaks a rule, such as an unsorted one for binary search, offering to put it in order only when the learner presses the button.
- **Two sorts can be compared on the same array.** One tick of the shared controls is one operation by each sort, so the one that needs less work finishes first; the counts are operations, not times. A table counts the same two sorts on arrays of up to 1,024 items, run for real without drawing. On small arrays insertion sort often wins, and the table shows where merge sort takes over.
- **The built-in sort is watched through its comparator.** Its steps cannot be recorded, but every question it asks can: the visualizer records the pairs your browser's own sort really compares, and shows why, with no comparator, 10 comes before 9.
- **The landing page runs the engine.** Its live example gives the same array one new value two ways, at the front and at the end, and counts the moves. It never starts by itself, and it is fetched on its own, so the first page load stays small.
- **Every chart is also a table.** `LineChart` is drawn as SVG at the real size of its box, described in words for screen readers, and each explorer shows the same numbers as a table. There is no chart library.

- **Functions that call themselves are drawn as calls.** The calls in progress are drawn as a pile, the newest on top, each saying what it waits for or hands back. A tree of every call made so far grows as the calls are made, with calls that repeat an earlier one marked "again"; for backtracking, the tree is of choices, with dead ends crossed out and answers marked. Mazes and queens are drawn on a board. A call has the same id in the pile and in the tree, so the call running now is always the active node, and `tests/unit/recursion.test.js` checks that calls start and finish one at a time, in order, at the real depth.

- **Linked lists are drawn as nodes and arrows**, one pointer change per step, in the order the code makes them. Nodes keep their places, so when a list is turned round only the arrows move; a new node waits below the line until it is linked in, and a node taken out drops below it. Named pointers (head, before, slow, fast) are labels over the nodes they hold.
- **Stacks, queues and hash tables have their own pictures.** A stack is a pile, top first; a queue is a line, front first, or a fixed row of places that wraps round; a hash table is its buckets, with the hash of the key in hand worked out in words so the bucket can be checked by hand, chains or deletion markers, and the old and new tables side by side while it grows. Windows are brackets over an array or a string, and running totals sit on the boundaries between cells.
- **Each structure has a lab.** The learner's own linked list, stack, queue or hash table, and its operations. Each operation runs for real and is counted beside an array doing the same job, counted by running real code too, so "for four items, a linked list inserts at the head in three steps and an array in five" is something to see happen.

- **Trees keep their nodes in place.** A binary tree is drawn with every node in its own column for the whole run, its place in in-order, so when links change (a delete, a rotation) nothing slides sideways. Recursive walks show the calls in progress beside the tree, and the order nodes are visited in grows along the bottom. A heap is drawn twice from one array, as a tree and as the array, so the two cannot disagree; a prefix tree marks where each word ends.
- **Graphs are drawn once and judged honestly.** Where each node sits is worked out from the whole graph, for the width of the screen, so nothing moves while a run plays, and the learner can drag a node aside. Dijkstra's algorithm accepts negative weights on purpose: when one makes it wrong, the result says so, against the true distances worked out the Bellman–Ford way.

[CONTENT_GUIDE.md](CONTENT_GUIDE.md) explains how to write a visualizer or an explorer.

## The playground

- **Code really runs.** `/playground` has a scratchpad and every coding exercise from the lessons; each exercise also opens in place on its lesson page and at `/playground/<exercise id>`. Output, errors and test results all come from running the learner’s code.
- **In a sandbox.** Each run gets a fresh Web Worker, which has no page, no cookies and no `localStorage`. Before the code runs, a guard removes the network (`fetch`, `XMLHttpRequest`, `WebSocket` and the rest), the site’s other storage, messaging, and every way of building code from text (`eval`, the `Function` constructors, `setTimeout` with a string); `import` is refused when the code is read. On Vercel the worker file is also served with a strict content security policy.
- **A loop that never ends cannot freeze the page.** The code has 3 seconds; then the worker is ended. Output is capped at 1,000 lines.
- **Errors are explained.** The error’s name, its message, the line (found from the stack, or by reading the code for a syntax error, which JavaScript does not locate), and a plain-words hint for the common ones. The line is marked in the editor.
- **Tests.** An exercise’s own tests, and tests the learner adds, each showing what was expected, what came back and how they differ. Only the exercise’s own tests decide whether it is solved, and solving it is recorded as progress.
- **Measured time is labelled as measured**, on this device, varying between runs, and never as the time complexity.
- **One runner core.** `src/playground/javascript/core.js` runs a job and returns plain data. The worker runs it in the browser; the content tests run every lesson’s code and every exercise through the same function.
- **The work is kept.** Code, input and the learner’s own tests are saved on the device as they are typed (`dsa:playground`), apart from progress.
- **The editor** is CodeMirror 6, loaded only when an editor opens. Tab indents; pressing Esc and then Tab moves the keyboard on, which the editor says under itself.
- **Room for another language.** A language is a worker that answers the same jobs, listed in `src/playground/languages.js`. Only JavaScript exists.

## Quizzes

- **Five kinds of question**: choose one answer, predict what code prints, find the line with the bug, fill in a blank, and put steps in order. Each is data in the lesson file.
- **Every answer is explained**, right or wrong, as soon as it is checked. A question can be answered once per try, and the quiz can be taken as often as the learner likes.
- **Marking is pure.** `src/quiz/check.js` marks an answer and scores a quiz. 70% or more is a pass.
- **A pass is real progress.** The score is saved through the progress store; a pass finishes the lesson and marks its Understand phase as done. The dashboard shows the latest score, the best score and the number of tries.

## Progress and the dashboard

Progress is kept in the browser, on the learner's own device. There is no account and nothing is sent anywhere.

- **One store records activity.** `src/stores/progress.js` has an action for each thing a learner can do: open a lesson, finish it, try or solve an exercise, take a quiz, bookmark a lesson, erase everything. Nothing else writes progress, and there is no sample data. An action is refused when its lesson is not in the curriculum. Lesson pages record the visit, the bookmark, the phases done and "finished"; quizzes record their scores; the playground records an exercise as tried when its tests run, and as solved when all of them pass.
- **Every figure is worked out, never stored.** The functions in `src/utils/progress.js` and `src/utils/streak.js` turn the saved data and the curriculum into what the dashboard shows: lessons finished, progress per topic, the streak, recent lessons, bookmarks, quiz scores, weak topics and the lesson to continue with. They are pure, so each is tested with plain data.
- **Only lessons that exist are counted.** Progress is measured against the lessons in the curriculum, never against topics that are still planned.
- **Storage goes through one service.** `src/services/storage.js` prefixes every key with `dsa:`, saves data with a version number, and never throws. Progress saved by an older version of the site is upgraded when it is read, not thrown away. Damaged data is reported and can be erased from the dashboard. When the browser refuses to store anything, the app keeps working for the session and the dashboard says that nothing is being saved.
- **Tabs stay in step.** A change saved in one tab shows up in every other open tab.
- **What counts as a streak day.** Finishing a lesson, solving an exercise or taking a quiz. Opening a page does not count. A streak is still alive the day after the last active day.
- **What counts as a weak topic.** See "Revision and weak topics" below: since step 15 every kind of result counts, not only quizzes.

## Interview practice

- **One bank of every question.** `/interview` lists every interview question in the lessons, 435, and 16 that draw on several topics, filtered by topic, level and type (concept, coding, predict the output, debugging, scenario, complexity analysis). The filters are in the address, so a filtered list can be bookmarked and shared. The list comes from an index built from the lesson files (`plugins/content-index.js`); a question's full answer is fetched with its lesson when it is opened.
- **Every topic, every level.** Each of the 32 topics has questions at beginner, intermediate and advanced level; a test checks it.
- **Deliberate reveals.** A question's page gives the hints one at a time, then the model answer part by part, in the order an interviewer would want to hear it: what they are looking for, how to approach it, the solution step by step, why it works, the time and the space it costs, other approaches and follow-up questions. Only the next part can be opened.
- **Answers that can be checked are checked for real.** A coding question opens in the playground's editor with its own tests (each coding question's model answer passes them and its starter fails one, which the content tests run). A predicted output is checked by running the code in the sandbox. A complexity question that names its answer checks the growth rates chosen.
- **The seven-step worksheet.** Every question has a box for each step of the method its lesson teaches, kept on the device.
- **The learner's own rating.** After comparing with the model answer, the learner rates their answer solid, shaky or missed (`dsa:interview`). The dashboard sums the ratings topic by topic.

## Mock interviews

- **Against the clock.** `/interview/mock` sets up an interview from ready-made ones or from chosen topics, level, number of questions and time. Questions are chosen at random from those that match, never twice, mixing types; if fewer match than were asked for, the learner is told.
- **A clock that cannot drift.** Time left is worked out from when the session began and how long it was paused, never from a timer that counts, so a tab in the background or a reload cannot make it wrong. The session is saved after every change and survives a reload; a session left running ends at its limit, and only time up to the limit counts. It can be paused.
- **Marked when it ends.** Coding answers by the share of the question's tests their last run passed; predicted outputs by running the code; complexity answers against the growth rates the question names; everything else by the learner, against the model answers, as solid (1), shaky (½) or missed (0).
- **A report from the session alone.** Score, time on each question, results by topic and by type, the model answers and the lessons to go back to. Past reports are kept (`dsa:mock`, the latest 40), with a chart of the scores once there are two.

## Revision and weak topics

- **Spaced revision.** A lesson joins the queue at `/review` when its quiz is first taken, and is due the next day. A review is three of its quiz questions, the same three if the page is reloaded. All right moves it a box on, and the gaps grow: 1, 2, 4, 7, 15 and 30 days. Anything wrong sends it back to the first box. Days are calendar days on the learner's device (`dsa:revision`).
- **Weak topics, with the reasons.** A topic's score is the average of every result about it: latest quiz scores, exercises tried (1 solved, 0 not yet), interview ratings and the last ten mock interviews. It is listed when that is below 70% over at least two results, and the reasons are shown in words ("Interview questions: you missed 2 and were shaky on 1 of the 4 questions you rated").
- **On the dashboard.** What is due today, the weak topics, and interview practice topic by topic.

## Search, the glossary and moving progress

- **Search** (`/search`) looks through every lesson, every taught word and every interview question; every word of the query must match the start of a word. The query is in the address.
- **The glossary** (`/glossary`) lists every word the lessons teach, A to Z, with its meaning and the lesson that teaches it.
- **Moving progress.** The dashboard saves everything recorded (progress, ratings, worksheets, mock interviews, reviews and the code written in the playground) to a file, and loads one. Loading shows what the file holds and asks first; a file that is damaged, from a newer version or not this site's is refused and nothing changes. Older files are upgraded the way saved data is.

## Reading aloud

- **Any lesson, read to you.** "Read aloud" in a lesson's header (and on an interview question's page) puts a speaker button beside every part and every paragraph. A part's button reads the whole part, heading first; a paragraph's reads that paragraph. With "Carry on to the next part", reading goes on to the end of the page. The choice, the speed and the voice are kept on this device (`dsa:read-aloud`).
- **What is shown is what is said.** The reader takes the text from the page itself (`src/speech/blocks.js`): headings, paragraphs, list items and captions, in page order, without button labels or hidden text. Code, tables, visualizers, quizzes, editors and closed disclosures are not read. Long paragraphs are said a sentence or two at a time, because some browsers cut long speech off.
- **Speed and voice, before and during.** While reading aloud is on, a panel under the lesson's title (and the question's) sets the speed, from 0.5× to 2×, and the voice, with English voices first, and "Try this voice" says a sample sentence with them. The player offers the same while reading, and a change is heard from the start of the paragraph being read.
- **A player while reading.** What is being read, the paragraph before and after, pause and carry on, and stop (also Escape). The paragraph being read is highlighted and kept in view. Leaving the page stops it.
- **The browser's own voices.** It uses the Web Speech API (`speechSynthesis`) through `src/speech/engine.js`. English voices on the device are offered first; a voice the browser marks as online is labelled, because it sends the text to that browser's speech service. Where a browser cannot speak, nothing about reading aloud is shown.

## Reliability and accessibility

- **A failure stays in its box.** Every visualizer and every code editor sits in an error boundary (`src/components/ui/ErrorBoundary.vue`): if one throws, it says so, offers to try again, and the rest of the page goes on working.
- **Storage switched off.** Every page works without storage and says that nothing is being saved; the end-to-end suite checks it.
- **Checked in a real browser.** `npm run test:e2e` opens every route directly and through the navigation with no console error, warning or failed request; runs axe (WCAG 2.1 A and AA) on every route and on the states a learner meets (a lesson in each phase, a whole answer open, a mock interview running and in review, the dashboard with activity); checks that no page scrolls sideways at 320 and 1280 pixels; follows a learner from a lesson through its quiz, an exercise and an interview question to the dashboard, and through a mock interview with a reload; and checks every link in the content.

## Performance budget

Gzip sizes, as a browser downloads them, checked by `npm run budget` after a build:

| What | Budget | At release |
| --- | --- | --- |
| First load, JavaScript (every page needs it) | 60 kB | 45.6 kB |
| First load, CSS | 10 kB | 5.1 kB |
| Any one chunk fetched later | 100 kB | 84.4 kB (the code editor's grammar tables) |
| Any one lesson | 16 kB | 10.9 kB |

Pages, lessons, illustrations, visualizers, the editor, the sandbox and GSAP are each fetched only when they are needed.

## Architecture in brief

- **Routing.** `src/router/routes.js` is the route table; pages are loaded on demand. `createAppRouter()` in `src/router/index.js` takes the history as a parameter, so the app runs on the browser's address bar and the tests run on an in-memory history. The router sets the tab title and the page description after each navigation.
- **App shell.** `src/App.vue` provides the skip link, the header, the `<main>` landmark and the footer. After an in-app navigation it moves keyboard focus to `<main>`, so keyboard and screen-reader users start at the top of the new page.
- **State.** Pinia holds six stores: progress, the playground, interview ratings, mock interviews, revision and reading aloud. Each saves through the storage service under its own versioned key, cleans what it reads, and can be emptied or replaced from a file.
- **Imports.** `@` is an alias for `src`.

The rules that later steps follow (curriculum content as pure data, visualizers as players of recorded algorithm steps, sandboxed code execution, progress built only from real activity) are set out in [IMPLEMENT.md](IMPLEMENT.md).

## Workflow

One GitHub issue, one feature branch, one implementation, one review. Every branch is reviewed and merged by hand by the repository owner; nothing is merged automatically and nothing is pushed to `main` directly. The full process, including what happens on the `next` command, is in section 3 of [IMPLEMENT.md](IMPLEMENT.md).

## Deployment

The app is a static single-page application, ready for Vercel. `vercel.json` rewrites every path to `index.html` so deep links work with history-mode routing, gives the playground’s sandbox worker a content security policy that allows no network at all, caches the built assets for a year (their names change with their content), and sends `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy` with every page.

Link previews use `public/social-preview.png`. Previews need an absolute address for the picture: set `VITE_SITE_URL` to the site's address (for example `https://dsa-playground.vercel.app`) in the build environment, and the build writes the absolute address, the canonical link and `og:url` into the page. Without it the page still works, with a relative picture address that some previews cannot follow.
