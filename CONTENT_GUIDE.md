# Writing lessons for DSA Playground

This guide is for anyone adding or changing a lesson. It covers where a lesson lives, what it must contain, how to write it, and how to check it. The exact format is in [src/content/schema.js](src/content/schema.js). When this guide and that file disagree, the file wins.

The lesson to copy from is [src/content/lessons/foundations/loops.js](src/content/lessons/foundations/loops.js).

## Adding a lesson

A lesson is two things: one file, and one line in the curriculum.

1. **Write the file** at `src/content/lessons/<module id>/<lesson id>.js`. It exports one plain object and imports nothing.
2. **List it** in the `lessons` array of its module in [src/content/curriculum.js](src/content/curriculum.js), as `{ id, title }`, in the place where it should be taught. The id and the title must match the file.
3. **Run the checks**: `npm test`. The content tests find the new lesson by themselves.

No component, route or test needs changing. The lesson page, the curriculum map and the dashboard pick the lesson up from those two places.

A lesson's `id` becomes its address (`/learn/<id>`) and the key its progress is saved under. Once a lesson is published, never change its id.

If the lesson needs a new illustration, add it as `src/components/figures/lessons/Figure<Name>.vue`. Its key is the file name in lowercase with hyphens: `FigureLabelledBoxes.vue` is `labelled-boxes`.

If the lesson needs a new visualizer, see [Writing a visualizer](#writing-a-visualizer).

## The parts of a lesson

A lesson is taught in three phases, each with its own address. Every lesson has all of these parts. The page shows them in this order.

| Phase | Part | Field | What it is for |
| --- | --- | --- | --- |
| Learn | New words | `terms` | Every word this lesson teaches, with a plain meaning. |
| | Introduction | `intro` | What this is about, starting from something the learner already knows. |
| | Why it exists | `why` | The problem that made people invent it. |
| | Everyday picture | `analogy` | One comparison from ordinary life. |
| | In plain words | `beginner` | The idea, explained for someone meeting it for the first time. |
| | The precise version | `technical` | The same idea stated exactly, with the details. |
| | The picture | `figures` | At least one illustration, with a caption. |
| | Watch it run | `demo` | A visualizer running the idea on one fixed input. |
| | The code, line by line | `walkthrough` | One piece of code, every line explained, with what it prints. |
| | Time | `complexity.time` | How the work grows, in the best, typical and worst case. |
| | Space | `complexity.space` | How much extra memory it needs. |
| | Good points and bad points | `prosCons` | At least two of each. |
| | Common mistakes | `mistakes` | At least two, with code that goes wrong and code that works where it helps. |
| | Where it is used | `applications` | At least two real uses. |
| | Summary | `takeaways` | At least three points to remember. |
| Experiment | Try it yourself | `experiment` | A visualizer with the input in the learner's hands, and things worth trying. |
| Understand | Quiz | `quiz` | At least five questions of at least three kinds, each with an explanation. |
| | Interview questions | `interview` | At least two, each with a full model answer. |
| | Practice | `exercises` | At least one, with hints and a solution. |
| | Where to go next | `related` | Lessons and topics that connect to this one. |

The addresses are `/learn/<id>` for Learn, `/learn/<id>/experiment` and `/learn/<id>/understand`. Which part belongs to which phase is decided in one place, [src/components/lesson/sections.js](src/components/lesson/sections.js), not in the lesson file.

A phase counts as done for a real reason. Learn is done when the learner reaches its end and moves on. Experiment is done when they have followed a run to its last step. Understand is done when they pass the quiz, which also marks the lesson as finished.

Two things are worked out for you, so do not write them: the reading time (counted from the lesson's words) and the level (taken from the module).

## Writing rules

These matter more than the format. A lesson that follows the format and breaks these rules is not finished.

### Write for a 15-year-old who has never programmed

- Use short sentences and ordinary words.
- Say "you". Say what to do and what happens.
- If a sentence needs to be read twice, split it.

### Start from something familiar

Every lesson opens with something from everyday life, and its `analogy` is one clear comparison: a recipe, a row of boxes, a fork in a path. Choose one picture and stay with it. Do not stack three comparisons on top of each other.

### Never use a word before it is explained

This is the rule the whole project rests on.

- **List every new word in `terms`**, with a meaning a beginner can read.
- **Introduce each one in bold** (`**loop**`) at the place in the reading parts where it is explained. The validator checks that every term appears in bold.
- **Do not use a word that a later lesson teaches.** The validator checks this across the whole curriculum. If lesson 3 teaches "condition", lessons 1 and 2 cannot contain the word, in the text, in a question, in a hint or anywhere else. Only `related`, which points forward on purpose, is exempt.
- **A word is taught once.** Two lessons cannot both list the same term.

When the validator reports that you used a word too early, do not look for a way round it. Either rewrite the sentence in plain words, or ask whether the word belongs in your lesson's `terms` instead.

Ordinary words that happen to be technical terms need care. "Call", "return", "state" and "type" are all easy to use without noticing. Where a common word would be awkward to ban, teach a phrase instead: this curriculum teaches "function call" and "return value", not "call" and "return".

Every topic now has its lessons, so the validator knows every word the course teaches; the paragraph below records the rule as it stood while topics were still being written. The interview strategies lessons, which come between the advanced patterns and competitive programming, teach "clarifying question", "rubber duck debugging", "happy path", "boundary value" and "pattern recognition", and must never use the competitive programming words ("time limit", "GCD", "prime number", "stress testing" and the rest).

The validator only knows the words that lessons already list. It cannot stop you borrowing a word from a topic that has no lessons yet, so that is your job. Until its topic is written, do not use "greedy", "memoization", "dynamic programming", "bit" (a binary digit), "bitmask", "monotonic stack" or "heuristic", not even as the name of a variable in a walkthrough. The validator only checks whole terms, so it would not stop "Dijkstra" in a lesson before `dijkstra` either: do not name an algorithm before its own lesson. ("Array" is taught in `arrays-intro`, "sorted" in `linear-search`, the names of the sorts in their own lessons; "recursion" in `recursion-intro`; "stack" and "call stack" in `the-call-stack`; "tree" in `recursion-trees`; "node", "pointer", "object" and "null" in `linked-lists-intro`; "queue" in `queues`; "hash table" and "hash function" in `hashing-intro`; "brute force" in `hashing-patterns`; "two pointers" in `two-pointers-opposite-ends`; "sliding window" in `sliding-window-fixed`; "prefix sum" in `prefix-sums`; "backtracking" and "dead end" in `backtracking-intro`; "constraint" and "pruning" in `n-queens`. Lessons before them say "list", "in order", "a function that calls itself", "the halving method", "the slow way" and "running total".)

Some everyday words are already used in their everyday sense by earlier lessons, so they cannot be listed as terms: "head", "push", "pop", "top", "front", "back", "key", "undo", "bracket", "window", "pair", "chain", "root", "child", "parent", "leaf", "level", "height", "depth", "edge", "balanced", and "tries" and "tried" (which the validator reads as forms of "trie"). Teach a phrase instead, as the linked list, hashing and trees lessons do with "head node", "key-value pair", "root node", "tree height" and "prefix tree", and use the everyday word freely. The graph lessons add "link", "path", "degree", "weight", "visit", "neighbour", "distance" and "connected" to these: "edge" is taught in bold in `graphs-intro` as the other name for a link, not as a term, because nine earlier lessons say "edge case".

Some words were taught in a topic earlier than their own: "stack" (the call stack) and "tree" (a tree of calls), because recursion needs them, and "node", taught with linked lists. The stacks lessons build on "stack" and teach its operations instead; the trees lessons must build on "tree" and "node" and teach the parts of a tree (root, child, leaf). A word that is taught counts in every form, so "stacks", "stacked", "trees" and "nodes" are taught words too.

### Write for the ear as well

Lessons can be read aloud: the reader says headings, paragraphs, list items and captions as they appear on the page, and skips code and tables. So a paragraph must make sense without the code block next to it (say what the code does in words), and a table's main point belongs in the sentence before it.

### Explain the idea twice

`beginner` explains the idea in plain words, with small examples. `technical` states it exactly and adds the details: the edge cases, the exact rules, what the language really does. A learner who stops after `beginner` should still have understood the idea correctly.

### Do not invent facts or numbers

- No statistics, dates or claims about the world that you cannot stand behind. "A map app follows an algorithm to find a quick route" is fine. "Most apps use this algorithm" is not, unless it is true and you know it.
- Never state what code prints without it being checked. Put the output in `walkthrough.output`, or write a caption of the form `Prints 7, then 30.`. The content tests run the code and compare.
- Do not describe a feature of this site as if it exists when it does not.

### Talk about cost without notation until it has been taught

Every lesson has a time part and a space part. Before the complexity topic, describe cost in plain words: "one look at each number", "the work doubles when the list doubles". Do not write Big O notation in a lesson that comes before the lesson that teaches it, which is `big-o-notation`.

From that lesson on, name the growth rate as well. Add `growth` to both parts, using the ids in [src/utils/growth.js](src/utils/growth.js): `constant`, `logarithmic`, `linear`, `linearithmic`, `quadratic`, `exponential`, `factorial`.

```js
complexity: {
  time: {
    summary: 'Anything from one step to one step for every item.',
    best: 'The number is the first one looked at. One step.',
    average: 'About half of the list is looked at.',
    worst: 'The number is last, or not there. Every item is looked at.',
    growth: { best: 'constant', average: 'linear', worst: 'linear' },
    why: [...],
  },
  space: { summary: 'Three variables, however long the list is.', growth: 'constant', why: [...] },
},
```

The page then shows a badge with the name and the notation beside each case. The validator refuses `growth` in a lesson that comes before `big-o-notation`, and refuses an id that is not one of the seven.

When none of the seven is right for the time, leave `time.growth` out and give the rate in Big O notation in the summary: Floyd–Warshall's O(n³) and Bellman–Ford's O(n × m) do this. A wrong badge would be worse than none. Graph costs have two sizes, n nodes and m links; where a badge is given, the summary says which size it means ("linear in the nodes plus the links").

Two things to get right, because lesson `best-average-worst` teaches them:

- **A best case is not a small input.** "An empty list" is a list of size 0. The best case is the kindest input of the same size. If the method can never stop early, say so: "There is no lucky list."
- **Count memory at its fullest moment**, and do not count the input.

### Keep code small and honest

- Code is JavaScript, in an object keyed by language: `{ javascript: '...' }`. That shape leaves room for other languages later.
- Use only what has been taught so far. A lesson before "functions" cannot use a function in its samples.
- Every sample must parse. Every sample in the text is run by the tests, so it must not throw. Mark a sample `run: false` only when running it is the point of the mistake being shown.
- Code that "goes wrong" (`mistakes[].wrong`) is only checked to parse, because failing is its job. Code that "works" (`mistakes[].right`) is run.

## Text and blocks

Text is a plain string. Two markings are understood inside it:

- `**word**` for a word being introduced, or stressed.
- `` `code` `` for code inside a sentence.

Nothing else is special, and no HTML is read from lesson text.

Most parts are a list of blocks. A block is a string (one paragraph) or one of these:

```js
{ type: 'list', items: ['First.', 'Second.'], ordered: true }
{ type: 'code', code: { javascript: `let total = 0\n` }, caption: 'Prints nothing.' }
{ type: 'callout', kind: 'warning', title: 'Never forget the change', text: '...' }
{ type: 'table', caption: 'What the table shows', head: ['Sign', 'Meaning'], rows: [['`>`', 'Bigger than']] }
{ type: 'table', caption: '...', head: ['Sort', 'Worst'], rows: [['Merge sort', 'O(n log n)']], links: ['merge-sort'] }
{ type: 'figure', figure: 'labelled-boxes', caption: '...' }
```

A table may give `links`, one lesson id (or `null`) for each row: the first cell of that row then leads to the lesson. The validator checks that every link is a lesson that exists and is not the lesson itself. The summary of the sorts in `choosing-a-sort` uses it; a test also checks that its growth rates are the ones each sort's own lesson gives.

Callout kinds are `note`, `analogy`, `warning` and `mistake`.

## The code walkthrough

```js
walkthrough: {
  intro: 'One sentence on what this code does and what to watch.',
  code: { javascript: `const prices = [3, 5, 2]\n...` },
  steps: [
    { lines: [1], text: 'The input: a list of three prices.' },
    { lines: [4, 6], text: 'Lines 4 to 6 together.' },
  ],
  output: ['10'],
}
```

- Every line of code that does something must be covered by a step. Lines holding only brackets are exempt.
- Steps are in the order the code runs, which is not always top to bottom. A line may appear in more than one step.
- `output` is every line the code prints, in order. The tests run the code and compare.

## Interview questions

Each question has an `id` starting with the lesson id, a `level`, and a `type`:

| Type | The learner is asked to | Also needs | Marked in a mock interview by |
| --- | --- | --- | --- |
| `concept` | explain an idea | | the learner, against the model answer |
| `coding` | write code | `code`, `run`, `complexity`, one alternative or more | running it against `run.tests` |
| `output` | say what some code prints | `snippet` that prints | running the snippet and comparing the lines |
| `debugging` | find and fix a bug | `snippet`, `code`, `complexity`, one alternative or more | the learner |
| `scenario` | plan the approach to a problem set in a situation ("how would you…") | `complexity`, one alternative or more | the learner |
| `complexity` | work out how the cost of something grows | `complexity`; `answer` where it can | choosing growth rates, when it has an `answer`; otherwise the learner |

Every question has a complete model answer: `expects` (what the interviewer is looking for), `approach` (how to start thinking), `steps`, `why` (why the answer works), `alternatives` (other ways, or an empty list where the type allows), `hints` (at least two, from gentle to direct: they are shown one at a time) and `followUps` (what may be asked next).

**Coding questions run.** `run` describes the answer as a program or function exercise does (see below): `{ kind: 'function', functionName, starter, tests: [{ args, returns }] }` or `{ kind: 'program', given, starter, tests: [{ given, prints }] }`. The model answer `code` must pass every test and the starter must fail at least one; the tests check both. Use `program` only before the `functions` lesson. The learner sees the question, then the starter in the editor: if the question does not name the function and its parameters, the starter must declare them, with a comment saying what to return.

**Output questions are marked by running.** The learner writes the lines they expect; the mock interview runs the snippet and compares. So the snippet must print at least one line, and the same lines every time.

**Complexity questions may name their answer** as growth rates, `answer: { time: 'linear', space: 'constant' }` (either or both), so that a mock interview can mark the choice. Only from the lesson that teaches "Big O" onwards, and only when the answer really is one of the seven rates for one size; otherwise leave `answer` out and the learner marks it.

**Every topic has questions at all three levels.** A test checks it. An advanced question still uses only what the lessons up to it have taught: a harder case, two ideas combined, or the next question a strong candidate is asked.

**Questions across topics** live apart from the lessons, in `src/content/interview/crossTopic.js`: the same format, an id starting with `cross-`, and `topics`, the ids of two or more modules in teaching order. A question there may use every word taught up to the last lesson of the latest topic it names. `tests/unit/cross-topic.test.js` checks them.

## Exercises

Each exercise has an `id` starting with the lesson id, a `title`, a `level`, a `prompt`, `examples`, `constraints`, `hints` and at least one solution with an `explanation` and its cost. There are three kinds:

| Kind | The learner | Checked by |
| --- | --- | --- |
| `steps` | writes an answer on paper | nothing; the solution has `steps` |
| `program` | writes lines that print | `tests: [{ given: { name: value }, prints: ['line'] }]` |
| `function` | writes a function named `functionName` | `tests: [{ args: [...], returns: value }]` |

Use `program` before functions have been taught. The values named in `given` are already set when the learner's code runs, so the starter must not declare them.

Exercises of these two kinds run in the playground: on the lesson page, in place, and at `/playground/<exercise id>`. The learner runs the exercise’s own tests, and passing all of them records the exercise as solved. So write tests that a learner can read: each one is shown as a call (`area(3, 4)`) or as the values a program starts with, beside what it should return or print.

Results are compared the way a person reads them: lists item by item, objects key by key in any order, NaN equal to NaN; a program’s printed lines are compared with spaces at the ends of lines forgiven. Each test gets its own copy of the arguments and fresh code, so one test cannot change the next. Code may not use `import`, the network or `eval`, and a run stops after 3 seconds.

Give each exercise more than one solution where there is more than one good way (a loop and recursion, slow and fast): the playground shows each as a separate approach behind its own reveal.

Test arguments are plain values (numbers, text, arrays, objects), so an exercise on linked lists gives the learner helpers in the starter: `makeList(values)` and `toArray(head)`, and a wrapper such as `reverseValues(values)` that turns an array into a list, calls the learner's function and turns the answer back into an array. `functionName` is the wrapper's, the tests give arrays, and the prompt says that only the first function needs writing. Every solution carries the same helpers.

For `program` and `function` exercises the tests enforce two things:

- **Every solution passes every test.**
- **The starter fails at least one test.** A starter that already passes is not an exercise.

Write tests for the awkward cases: nothing, one item, equal values, negative numbers, the edges of every range.

## The demonstration and the experiment

Both name a visualizer by its id, which is its file name in `src/visualizers/definitions/`.

```js
demo: {
  visualizer: 'sum-loop',
  input: { prices: [3, 5, 2] },
  intro: 'The loop that adds up a basket, running on three prices. Watch `price` take each item in turn.',
},
experiment: {
  visualizer: 'sum-loop',
  intro: 'Change the list of prices and run the loop again. Count the iterations: there is always exactly one for each item.',
  tasks: [
    'Empty the list. How many times does the loop body run, and what is printed?',
    'Use a single item. How many iterations is that?',
    'Use six items and read how many steps the run took. Then use three.',
  ],
},
```

- **`demo.input`** must follow the visualizer's own rules for its inputs. Use the same values as the worked example in the lesson's text, so that the learner sees the numbers they have just read about.
- **`demo.intro`** says what to watch for. It is not a second explanation.
- **`experiment.input`** is optional: what the experiment starts on. Without it the visualizer starts on its own first example.
- **`experiment.tasks`** needs at least three. Each one asks the learner to predict something and then find out: an edge case (nothing, one item, the largest allowed), a comparison (twice as many items), or an input that breaks an assumption. "Play with the input" is not a task.
- The demonstration and the experiment may use the same visualizer or different ones.

Nothing in these two parts states what the code prints. The visualizer works that out by running it.

### The explorers

Some visualizers are not recordings of a run but things to adjust. For these, `input` holds settings, laid over the explorer's own defaults. In a demonstration the settings are fixed and one control is left to move. In an experiment every control is unlocked.

| Visualizer | What it is | Settings |
| --- | --- | --- |
| `sort-compare` | Two sorts on the same array, side by side, under one set of controls. One tick is one operation by each (a comparison, a swap or a write), so the one that needs less work finishes first. A table counts the same two on arrays of 16 to 1,024 items. | `left` and `right` (two different sorts), `sorts` (which to offer: `bubble`, `selection`, `insertion`, `merge`, `quick`, `counting`), `arrangement` (`random`, `sorted`, `reversed`, `nearly`, `duplicates`), `start` (2 to 16 whole numbers from 1 to 20) |
| `array-lab` | The learner's own array and seven operations: read, change, insert, delete, add to the end, remove from the end, find. Each runs for real, is counted, and is listed beside the others. | `start` (up to 10 whole numbers), `operations` (which to offer: `get`, `set`, `insert`, `delete`, `push`, `pop`, `find`), `operation` (the one chosen first) |
| `linked-list-lab` | The learner's own linked list and eight operations, each run for real and counted beside an array doing the same job (counted by running the array operations too). | `start` (up to 8 whole numbers), `operations` (`insert-head`, `insert-tail`, `insert-at`, `delete-head`, `delete-tail`, `delete-at`, `find`, `get`), `operation` |
| `stack-lab` | A stack whose top is the end of an array, beside the same stack with its top at the front. | `start`, `operations` (`push`, `pop`, `peek`), `operation` |
| `queue-lab` | A queue kept as an array and a front position, beside an array whose first value is taken with a shift. | `start`, `operations` (`enqueue`, `dequeue`, `peek`), `operation` |
| `bst-lab` | The tree builder: the learner's own binary search tree, beside a sorted array (binary search, then shifting). Three ready-made starts, one of them sorted values that make a long thin line. | `start` (up to 8 values, inserted in order), `operations` (`insert`, `remove`, `search`), `operation` |
| `heap-lab` | The learner's own min-heap, beside an array in no order. | `start` (up to 8 values), `operations` (`insert`, `extract`, `peek`), `operation` |
| `graph-lab` | The learner's own graph, kept as a list of neighbours for each node, beside a table of 0s and 1s. | `start` (a graph, links both ways, up to 8 nodes and 12 links), `operations` (`check`, `neighbours`, `add-link`, `remove-link`, `add-node`, `remove-node`), `operation` |
| `hash-lab` | The learner's own hash table, beside an array of key-value pairs searched from the start. The learner can change the method, the hash function and the number of buckets. | `start` (up to 8 keys), `method` (`chaining`, `probing`), `hashing` (`letters`, `weighted`, `first`, `length`), `size` (1 to 11), `operations` (`set`, `get`, `remove`), `operation` |
| `step-counter` | Real code that counts its own steps, for a size the learner chooses, with a chart of the counts. | `program` (`constant`, `loop`, `grid`, `pairs`, `halving`, `doubling`), `size`, `programs` (which of them to offer), `names` (`false` hides the name of the growth rate) |
| `growth-rates` | The seven growth rates on one chart. | `size` (2 to 30), `curves` (growth ids), `scale` (`linear` or `log`) |
| `bounds` | Does a step count stay under, over or between multiples of a simpler function? | `f`, `g`, `claim` (`upper`, `lower`, `tight`), `constant`, `lowerConstant`, `start`, `claims` (which of them to offer) |

```js
experiment: {
  visualizer: 'step-counter',
  input: { program: 'loop', size: 5, programs: ['constant', 'loop'], names: false },
  intro: '...',
  tasks: [...],
},
```

Use the settings to keep an explorer inside what the lesson has taught. A lesson before `common-growth-rates` sets `names: false`. A lesson that has only taught Big O sets `claims: ['upper']`, so that Big Omega and Big Theta never appear. A lesson that has not yet taught inserting gives the array lab `operations: ['get', 'set']`. The content tests run each explorer's own check on the settings you give.

## The quiz

At least five questions, of at least three of the five kinds. Every question has an `id` that starts with the lesson id, a `type`, a `question`, and an explanation that is shown whether the answer was right or wrong. A score of 70% or more is a pass.

| Type | The learner | It needs |
| --- | --- | --- |
| `choice` | picks one option | `options: [{ text, why, correct? }]`: three or more, exactly one with `correct: true`, and a `why` on every option |
| `output` | types what the code prints | `code`, `answer: ['line', 'line']`, `why` |
| `bug` | picks the line that is wrong | `line`, `why`, and either `code` with `fixed` and `fixedPrints`, or `steps` for a fault in plain steps |
| `blank` | types what goes in the gap | `code` containing `___` exactly once, `answers: [...]`, `prints: [...]`, `why` |
| `order` | moves steps into order | `steps` in the right order, `why`, and `code` if the steps are about some code |

```js
{
  id: 'loops-quiz-off-by-one',
  type: 'bug',
  question: 'This loop should print 1, 2 and 3. Which line is wrong?',
  code: { javascript: `let count = 1\n\nwhile (count < 3) {\n  console.log(count)\n  count = count + 1\n}\n` },
  line: 3,
  fixed: { javascript: `let count = 1\n\nwhile (count <= 3) {\n  console.log(count)\n  count = count + 1\n}\n` },
  fixedPrints: ['1', '2', '3'],
  why: 'With `<` the loop stops before 3 is printed. The condition must still be true when `count` is 3.',
},
```

Rules that keep a quiz fair:

- **Ask about this lesson.** A question may use only words the learner has been taught by the end of this lesson. The checks enforce it, as they do for the rest of the text.
- **Every wrong option needs its own reason.** "Wrong" is not a reason. Say what the learner was probably thinking and where it goes astray.
- **Make wrong options tempting.** Each should be the result of a real mistake: an off-by-one, the wrong branch, reading `=` as "equals".
- **`output`: the answer is what the code really prints.** Write one string for each printed line. The learner's spacing at the ends of lines is forgiven; the order of the lines and capital letters are not.
- **`bug`: `fixed` differs from `code` on line `line` and nowhere else.** The buggy code must really misbehave and the fixed code must really print `fixedPrints`.
- **`blank`: list every answer you would accept.** Each one is put in the gap and run, and must make the code print `prints`. Spacing is evened out before comparing (`a+b` is not `a + b`, so list both if you accept both).
- **`order`: write the steps in the right order.** The page mixes them up, the same way every time, and never shows them already solved. Use steps that have only one right order.
- **Do not give the answer away** in the `question` or in the code's comments.

## Writing a visualizer

A visualizer is one file, `src/visualizers/definitions/<id>.js`. It runs the real algorithm on the learner's input and records a snapshot after every step. The shell, the controls, the pictures and the input editor are shared, so the file has no interface code in it. The one to copy from is [src/visualizers/definitions/sum-loop.js](src/visualizers/definitions/sum-loop.js).

Its default export:

| Field | What it is |
| --- | --- |
| `id` | The file name. |
| `title` | What it shows, as a short heading. |
| `views` | The pictures to draw, in order: `'array'`, `'bars'`, `'grid'`, `'string'`, `'variables'`, `'memory'`, `'calls'`, `'tree'`, `'choices'`, `'board'`, `'list'`, `'stack'`, `'queue'`, `'table'`, `'map'`, `'bintree'`, `'heap'`, `'trie'`, `'graph'`, `'distances'`, `'pq'`, `'forest'`, `'dp'`, `'bits'`, `'match'`, `'intervals'`. |
| `inputs` | One field for each value the learner can change: `{ name, label, kind, min, max, hint }`, with `kind` `'number'` or `'number-list'` (which also takes `minItems` and `maxItems`). The hint states the limits. Other kinds: `'choice'`, with `options: [{ value, label }]`, for choosing between ways of doing the same job; `'number-grid'`, with `maxRows` and `maxColumns`, typed as rows with a slash between them (`1 2 3 / 4 5 6`); `'text'`, with `minLength` and `maxLength`, letters and spaces only, so that it can be written into code as it is. A number list may say `increasing: 'why'`: the numbers must then be in order, smallest first, each once (with `repeats: true`, equal numbers side by side are allowed). A list that is not is explained with that reason, and a button offers to put it in order; nothing is put in order unless the learner presses it. Lists stepped through item by item hold at most 8 numbers; a list that must be in order, for searching, may hold 15. A `'text'` field may give `characters: '()[]{}'` to allow only those characters. `'commands'`, with `commands: [{ name, takes?: ['number' \| 'word'] }]`, `min`, `max`, `wordLength` and `maxItems` (at most 10), is a list of commands typed as `push 4, pop, set cat 3`; its value is `[{ command, args }]`. `'tree'`, with `min`, `max` and `maxItems` (15), is a binary tree typed in level order with `-` for an empty place (`8 3 10 1 6 - 14`); its value is a list of numbers and nulls, and a number under an empty place is refused. `'graph'`, with `directed` (`true`, `false` or `'either'`: the arrows typed decide), `weighted`, `min` and `max` (the weights), `maxNodes` (at most 8) and `maxLinks` (at most 12), is a graph typed as its links: `A-B` both ways, `A>B` one way, a weight after each link when weighted (`A-B 4`), and a node with no links alone (`E`). Its value is `{ directed, nodes, links }`, the nodes in alphabetical order and the links in the order typed, each `[from, to]` or `[from, to, weight]`; a ready-made value must be written exactly as typing it would give it. Use `graphField()` and `nodeField()` in `src/visualizers/graphOps.js`. `'intervals'`, with `min`, `max`, `minItems` and `maxItems` (at most 8), is stretches of a line typed as `1-3, 2-6, 8-10`; its value is `[[start, end]]` in the order typed, and a start after its end is refused. |
| `arrange` | Optional: `{ field, minSize, maxSize }`. The editor then offers to make an array of a chosen size and arrangement (random, already sorted, reversed, nearly sorted, many duplicates) for that number-list field. Every sort has it. |
| `presets` | Ready-made inputs, `{ label, input }`, the lesson's worked example first, then the edge cases. |
| `random` | A function that returns a random input that follows the rules. |
| `complexity` | `{ time, space }`: how the work and the memory grow, in sentences. These are estimates, and the page shows them apart from the counted steps of the run. |
| `trace(input)` | Runs the algorithm and returns the recording. |

Inside `trace`:

```js
const recorder = createRecorder({ code })   // the code as shown, with the input written into it

recorder.step({
  line: 5,                                   // the line of `code` that has just run
  operation: 'add',                          // one or two words, shown as a tag
  note: `The loop body: ${before} + ${price} is ${total}. Assign ${total} to total.`,
  variables: { total, price },               // or scopes: [{ title, variables }] to keep a function's apart
  active: ['price'],                         // names being read in this step
  array: { name: 'prices', items: prices, active: [index], done: [...], pointers: { price: index } },
  printed: [],                               // everything printed so far
})

return recorder.finish({ answer: total, text: `The prices add up to ${total}.` })
```

The rules:

- **Run the real algorithm.** Every value in a step comes from a variable of the code that is running, never from a number typed into the visualizer. The steps must change when the input changes.
- **Show the code that ran.** Write the learner's input into `code`, so that the code and the picture always agree. The checks run that code and compare what it prints with the last step.
- **One step for each thing worth seeing**: a line that declares, compares, assigns, moves on or prints. The note says what just happened with the actual values, in words the lesson has already taught.
- **Do not change the input.** Copy a list before putting it in order or swapping its items. If the copy is then changed on purpose, as when a list is turned round in place, set `changesList: true` in its test case.
- **Keep runs short.** Limit the input so that the longest run stays under a hundred steps (the tests check it), and say why in the hint. A run of more than 400 steps is refused.
- **Be honest about wrong answers.** If the visualizer shows faulty code on purpose, set `correct: true` or `false` in the result by working out the right answer separately. The page then says "Right answer" or "Wrong answer".
- **Add a test case** for the new visualizer to `cases` in [tests/unit/visualizer-tracers.test.js](tests/unit/visualizer-tracers.test.js), or, from step 14 on, to its group's file in `tests/unit/cases/` (merged into `cases`, with shared helpers in `cases/helpers.js`): the inputs to try and the right answer worked out directly. A visualizer without one fails the suite. A visualizer that allows fewer than about forty inputs sets `exhaustive: true` and is tested on every one of them. Code shown failing on purpose, such as a function with no base case, sets `stopsEarly(input)`: the test then checks that the code really fails with a RangeError and that the trace shows how its output begins.

A new kind of picture (a tree, a linked list) is a new view in `src/visualizers/views/`, used by every visualizer that needs it. It must describe itself in words for a screen reader, and animate only through `canAnimate()` so that it stays still for learners who ask for less motion.

**The array view** (`'array'`) draws a list as numbered places. Besides the states and pointers, a step can give it:

- `capacity`: how many places the storage has. The places past the last item are drawn empty, so a growing array can show its spare room.
- `moves: [{ from, to }]`: values that have just been copied from one position to another. Each is marked with an arrow and slides in from where it came from. Record **one step per shift**, so that a learner sees every element move.
- `outside`: a position that was asked for and does not exist. It is drawn as a dashed ghost, and a pointer may point at it.

A long list scrolls inside its own box, which can be scrolled with the keyboard, so keep the row in one line rather than wrapping it.

**The grid view** (`'grid'`) draws `grid: { name, rows, active?, compared?, changed?, done?, pointers?, rowNames?, columnNames? }`. The states are lists of `[row, column]`, and a pointer is `{ row }`, `{ column }` or both. Names for the rows and columns (the nodes of a graph) replace their numbers, and `Infinity` is drawn as ∞.

**The string view** (`'string'`) draws `strings: [{ name, text, status, ... }]`, one row of characters for each. A string cannot be changed, so never show one being edited: when the code makes a new string, give it `status: 'new'`, and, where it helps, show the one it replaced with `status: 'old'` under a different name (`'result, before'`). A space is drawn as a dot.

**Operations on an array** are written once, in `src/visualizers/arrayOps.js`, as real code that counts every element it moves and every other element it reads or writes. The array lab and the lesson visualizers for reading, changing and inserting all use them, through `operationTrace(id, items, args)`. A new operation goes there, with its program, its counts and its tests in `tests/unit/array-ops.test.js`.

**The bars view** (`'bars'`) draws `bars: { name, items, compared?, moved?, active?, done?, pivot?, range?, boundary?, held?, helper?, pointers? }` as bars as tall as their values, for watching an array being put in order. Items are numbers, or `{ value, tag }` when equal values must be told apart: the sorts tag every repeated value a, b, c in the order it starts in, so that a learner can see whether they keep that order. `range` mutes the bars outside the part being worked on, `boundary` draws a dividing line before a position, `held` is a value taken out of the array (insertion sort's card), and `helper` is a second row drawn under positions `offset` onwards (merge sort's merged items, counting sort's result). Give `counts: { comparisons, swaps, writes }` with every step, as totals so far; the view shows them and the comparison of sorts keeps two runs in step by them. A trace may carry `counted`, the sentence the shell shows under "Counted in this run".

**Sorts are written once**, in `src/visualizers/sorts.js`, as real code that counts every comparison of two items, every swap and every other write to an array, counters included. Each sort's visualizer is a few lines that call `sortDefinition` with its worked example; the comparison of sorts runs the same code without recording, to count much bigger arrays. A new sort goes there, with its program and its tests in `tests/unit/sorts.test.js`, which check it against JavaScript's own sort, its stability, and its counts against the formulas.

**Functions that call themselves** are recorded with the call tracker in `src/visualizers/recursion.js`. Call `calls.call(name, args, { label?, choice? })` when a call starts, `calls.returning(id, value)` for the step where it hands its value back, and `calls.leave(id, value, { state? })` when it has finished, then pass `...calls.snapshot()` to every step. The tracker keeps two pictures in step, and refuses to let a call finish while a later one is still running:

- **`calls`**, drawn by the view `'calls'`: the calls in progress, newest on top, each saying what it waits for or hands back. Its words avoid "stack" until the lesson that teaches it.
- **`tree`**, drawn by `'tree'` (every call so far, with calls that repeat an earlier one marked "again") or by `'choices'` (every choice so far, each labelled with the `choice` that led to it, with dead ends crossed out: finish a call with `{ state: 'dead' }` or `{ state: 'solution' }`). The tree is laid out from the whole run, so nothing moves as it grows.

Give each call its own step when it starts and when it finishes, so that calls start and finish one at a time; `tests/unit/recursion.test.js` checks this for every recursive visualizer, and that the call running is always the tree’s active node.

**A linked list** (`'list'`) draws `list: { name, doubly?, nodes: [{ id, value, next, prev? }], pointers?: { name: id | null }, lifted?, rewired?: [{ from, side }], ...states }` as boxes and arrows. `nodes` are in the order they are drawn, left to right, which need not be the order of the arrows: a list being turned round keeps its nodes where they are. `lifted` nodes are drawn below the line (a new node not linked in yet, a node just taken out), `rewired` arrows are drawn thick in the accent colour, and a pointer holding null points at a "null" box. Do not build these by hand: `ListPicture` in `src/visualizers/listOps.js` keeps an id for every real node and makes the snapshot. Change **one pointer per step**, in the order the code does.

**A stack** (`'stack'`) draws `stack: { name, items, removed?: { value, name }, ...states }` as a pile, top first; **a queue** (`'queue'`) draws `queue: { name, items }` as a line, front first, or `{ name, ring: true, slots }` as a fixed row of places that wraps round, with `pointers` such as front and back. `removed` is a value just taken out, drawn beside it.

**A hash table** (`'table'`) draws `table` (or `tables`, for a table that is growing beside its old one): `{ name, method: 'chaining' | 'probing', buckets: [[{ key, value, state?, tombstone? }]], active?, compared?, found?, working?: { key, text, index } }`. `working` is the hash of the key in hand, worked out in words, so that the bucket can be checked by hand. **A Map or a Set** (`'map'`) draws `maps: [{ name, kind, entries: [{ key, value?, state? }] }]`.

**Windows and running totals**: an array (and a string) may have `window: [from, to]`, drawn as a bracket over those cells. An array may have `totals: { name, items }` with one more item than the array, drawn on the boundaries between the cells: `totals[i]` sits just before cell `i`.

**Operations on linked lists and hash tables are written once**, like those on arrays: `src/visualizers/listOps.js` (each operation real code on real nodes, counting nodes visited, pointers changed and nodes made) and `src/visualizers/hashOps.js` (chaining and linear probing, four hash functions, counting keys hashed and places looked at). Long programs find their lines by text with `lineFinder(code)` from `src/visualizers/codeLines.js`, which throws if the text is not there, so a tracer cannot point at a line that does not exist.

**A binary tree** (`'bintree'`) draws `bintree: { name, root, nodes: [{ id, value, left, right }], slots?, notes?, pointers?, visit?, rewired?, ...states }` as circles joined by links, each node in its own column for the whole run (its place in in-order), so nothing slides sideways when links change. `notes` are short texts under nodes (a height, an allowed range), `visit` the order nodes have been visited in, drawn as a ribbon, and a node the top cannot reach is drawn below the tree. Use `TreePicture` in `src/visualizers/treeOps.js`: it keeps the ids and the columns (by value, for a binary search tree), and its helpers `MAKE_TREE`, `MAKE_BST` and `PRINT_IN_ORDER` are the code the visualizers show.

**A heap** (`'heap'`) draws `heap: { name, kind: 'min' | 'max', items, size?, ...states }` twice from the same array, as a tree (each node labelled with its position) and as the array, so the two can never disagree; positions past `size` (heap sort's sorted part) are only in the array. Heap operations are written once in `src/visualizers/heapOps.js`; heap sort is in `sorts.js`, kept out of `SORTS` because the sorting module's lessons come before the word.

**A graph** (`'graph'`) draws `graph: { name, directed, nodes, links, ...node states, linkStates?, notes?, pointers?, visit?, order? }` as lettered circles joined by lines, arrows when links go one way, a weight on each weighted link. Node states, in order of priority, are `active`, `found`, `path` (on the current path, with a second ring), `waiting` and `done`; link states, given as `linkStates: { active, chosen, rejected, done }` lists of link positions, are told apart by thickness and dashes as well as colour. `notes` are short texts under nodes (a distance, a group), `visit` the order of visits, and `order: { label, links }` a ribbon of links in some order, such as cheapest first. Where each node sits is worked out once from the whole graph (`graphLayout.js`), for the width there is, so nothing moves while a run plays; the learner may drag a node and put the nodes back. Use `graphPicture(graph)` from `graphOps.js`, whose `makeGraphCode` is the helper every graph visualizer shows (a `Map` from each node to its neighbours) and whose `neighbours(graph)` gives the lists in the same order.

**A table of distances** (`'distances'`) draws `distances: { name, rows: [{ node, distance, via? }], heading?, ...states }`, with a "came from" column when the rows give `via`, and ∞ for no way found yet. **A priority queue** (`'pq'`) draws `pq: { name, entries: [{ priority, item }], changed?, taken? }` as cards, smallest first: pass `comeOutOrder(heap)` so the order is exactly the order the code's min-heap will give them back. **Union-find's groups** (`'forest'`) draw `forest: { name, parent: [index], sizes?, ...states, pointers? }` as trees side by side, each item pointing up to its parent, the size of each group above its top.

**A dynamic programming table** (`'dp'`) draws `dp: { name, rows: [[value | null]], rowNames?, columnNames?, active?: [r, c], reads?: [[r, c]], done?, path?, blocked? }`: one row for a list of answers, several for a table. A place not filled yet (`null`) is dashed and empty; an arrow runs from every place in `reads` to the `active` place, so the learner sees what each new answer is worked out from; `path` rings the places the answer is read back from, and `blocked` marks places that cannot be used. Infinity is drawn ∞.

**Binary digits** (`'bits'`) draw `bits: { width, rows: [{ label, value, role? }], operator?, column?, changed? }` as rows of 0s and 1s lined up like a sum on paper, the place values on top (up to 16 digits), a rule above the row whose `role` is `result`, the `column` being worked on highlighted in every row. Positions count from 0 at the right. A negative value is written in two's complement, as JavaScript keeps it in 32 bits, so give `width: 32` for one.

**A pattern in a text** (`'match'`) draws `match: { text, pattern, shift, compare?, matched?, state?, found?, table?, window? }`: the text with its positions, the pattern under it at `shift`, the pair at `compare` marked as a match or a mismatch (`state`), letters already matched, every place in `found` underlined, a `window` of the text, and a helper `table: { name, values, under: 'pattern' | 'text', active? }` lined up under the pattern or the text.

**Stretches of a line** (`'intervals'`) draw `intervals: { name, items: [[start, end]], labels?, min?, max?, cursor?, result?, resultName?, ...states }` on a number line, each stretch a bar on its own lane (states `active`, `chosen`, `rejected`, `done`), a sweep line at `cursor`, and a result lane below for stretches worked out from them.

A queue that items may leave at either end (a deque, a monotonic queue) sets `bothEnds: true`, and a value just taken out says which end it left by (`removed: { value, name, from: 'back' }`). A `'number-grid'` field may set `minColumns`, so that a row of too few numbers (an item with a weight and no value) is refused with a reason.

A call answered from a memo is marked with `calls.remember(id)` (see `recursion.js`): the tree of calls draws it with a dashed box and the word "remembered", not "again", because no work was repeated.

**A prefix tree** (`'trie'`) draws `trie: { name, nodes: [{ id, parent, char, end }], word?, pointers?, ...states }`, an empty top node and one node per letter, a second ring where a word ends. It is laid out from every node the run ever had, so removing a word leaves the rest in place.

**A board** (`'board'`) draws `board: { name, marks: [[mark]], checkered?, current?, path?, attacked?, dead?: [[row, column]] }`: a maze (marks `wall`, `start`, `exit`) or a chessboard (`checkered: true`, marks `queen`). Squares that are ruled out or attacked are crossed, not only shaded.

**A cell that has been ruled out**, such as the half a search no longer needs, is given in `discarded` and drawn crossed through.

**The memory view** (`'memory'`) shows the extra memory a run is using, beside another way of doing the same job. The count is not typed in: it is worked out from the variables each step holds, one cell for a single value and one for each item of a list the code has built. So pass every variable the code really has, and leave the input out of `variables`. Give the other way's run as the second argument of `finish`:

```js
return recorder.finish(result, { memory: { label: 'Swap the items where they are', other: { label: 'Build a second list', cells: memoryOverTime(otherTrace) } } })
```

**A visualizer whose code keeps its own count**, as the step counter's does, passes that count to the shell as `counted`, so that "the code counted 5 steps" is not confused with the number of moves the run is shown in.

### Writing an explorer

An explorer is for something that is adjusted, not run: a chart with sliders. It has three parts.

1. **A model**, `src/visualizers/explorers/<name>Model.js`: pure functions that turn settings into everything the page shows, including the chart in words and the table behind it, and a function that says why a group of settings is not valid.
2. **A component**, `src/visualizers/explorers/<Name>.vue`. It is given `title`, `settings` and `editable`, draws what the model returns, and says `finished` the first time the learner changes something. The labs for linked lists, stacks, queues, hash tables, binary search trees and heaps share one component, `StructureLab.vue`, given a model from `structureLabs.js`; a new lab of that kind is a model and a three-line wrapper. A model may offer `presets: [{ label, start }]`, ready-made starts shown as buttons under the start field.
3. **A definition**, `src/visualizers/definitions/<id>.js`, with `kind: 'explorer'`, `title`, `component` (a function that imports the component), `defaults` and `check`.

The rules:

- **Every chart has its numbers on the page too.** Use `LineChart` from `src/components/charts/`, give it a `description` that puts the picture into words, and show a table with the same values. A chart is never the only place a number can be read.
- **Say where a number came from.** Counted by running code, worked out from a formula, or an illustration: these are different, and the page must not blur them. A time in seconds that was not measured is labelled as an illustration.
- **Never tell two lines apart by colour alone.** Name each line, at its end or in a list with a key.
- **A control that cannot be used is turned off**, with a sentence saying why.
- **Add its broken settings** to `broken` in [tests/unit/visualizer-explorers.test.js](tests/unit/visualizer-explorers.test.js). An explorer without them fails the suite.

## What the checks do

`npm test` runs these on every lesson:

| Check | Where |
| --- | --- |
| Every part is present and long enough to say something | `validateLesson` |
| Markings are balanced, blocks are well formed, figures exist | `validateLesson` |
| Every code sample parses | `validateLesson` |
| Every line of the walkthrough is explained | `validateLesson` |
| The lesson matches the curriculum: id, module, folder, title | `validateCurriculum` |
| No file is missing and no file is unlisted | `validateCurriculum` |
| Interview question, exercise and quiz question ids are unique | `validateCurriculum` |
| Interview questions are complete for their type: hints, cost, alternatives, `run`, `answer` | `validateLesson` (and `validateCrossTopic` for the questions across topics) |
| Every coding question's model answer passes its tests and its starter fails one; every output question's code prints, the same each time | `tests/unit/content.test.js`, `tests/unit/cross-topic.test.js` |
| Every topic has interview questions at all three levels | `tests/unit/content.test.js` |
| `related` points at lessons and modules that exist | `validateCurriculum` |
| No word is taught twice or used before it is taught | `validateCurriculum` |
| A growth rate is one of the seven, and is named only from the lesson that teaches Big O | `validateLesson`, `validateCurriculum` |
| The demonstration and the experiment name visualizers that exist; the experiment has three tasks | `validateLesson` |
| The quiz has five questions of three kinds, each complete for its kind | `validateLesson` |
| Code samples run; the walkthrough prints what the lesson says | `tests/unit/content.test.js` |
| Solutions pass their tests and starters fail at least one, run through the playground’s own runner core | `tests/unit/content.test.js` |
| The demonstration's input follows its visualizer's rules, and so do the settings given to an explorer | `tests/unit/content.test.js` |
| Quiz: the right answer is accepted; `output` answers are what the code prints; every `blank` answer works; a `bug` misbehaves and its fix works | `tests/unit/content.test.js` |
| Every visualizer gives the right answer on many inputs, the smallest and largest allowed among them, and its shown code prints what its last step says | `tests/unit/visualizer-tracers.test.js` |
| Every piece of code in the step counter takes exactly the number of steps its formula says, at every size it allows | `tests/unit/visualizer-counting.test.js` |
| Every array operation gives the same array as JavaScript's own methods, moves n − i items to insert and n − i − 1 to delete, and shows code that prints what it did | `tests/unit/array-ops.test.js` |
| Every sort gives the same order as JavaScript's own sort on hundreds of arrays; the stable ones always keep equal values in order; the counts match n(n − 1)/2 and the other formulas; binary search answers as `indexOf` does and never looks outside its range; the comparison keeps both runs in step by work | `tests/unit/sorts.test.js` |
| The summary table of the sorts agrees with each sort's own lesson and with `sorts.js` | `tests/unit/content.test.js` |
| The bounds explorer's verdicts agree with checking every n one at a time | `tests/unit/bounds.test.js` |
| Every recursive visualizer starts and finishes calls one at a time, at the real depth, makes the number of calls its rule says, and keeps the call running as the tree's active node | `tests/unit/recursion.test.js` |
| Graph visualizers checked against each other over hundreds of random graphs: breadth-first order by distance, topological orders against every link, Dijkstra against Bellman–Ford and Floyd–Warshall, Kruskal against Prim against trying every spanning tree, union-find against grouping by hand; every cycle named is real; where nodes are drawn; the graph views; the graph lab against a set of links | `tests/unit/graphs.test.js` |
| Binary search trees keep their order through 600 random inserts, removes and searches; heaps keep the heap rule through 800 random inserts and takes; heap sort agrees with JavaScript's sort; the heap's tree and array agree in every step; a prefix tree tells a word from a beginning | `tests/unit/trees.test.js` |
| The linked list operations agree with an array, and the hash tables (both methods, every hash function) with a Map, over long random runs; stacks and queues are last in first out and first in first out; pointer changes come one at a time; the bucket shown is the one the hash function gives; the labs count both ways by running code | `tests/unit/structures.test.js` |

Text a visualizer shows (its notes, presets and results) is not read by the validator. When a lesson uses a visualizer, read what it shows on the lesson's input and presets for words taught later.

The checks cannot tell whether a lesson is clear, kind and correct. Read it aloud once before you call it done.

## Before you finish

- [ ] The lesson reads clearly from top to bottom to someone who has never programmed.
- [ ] Every new word is in `terms`, in bold where it is explained, and used only afterwards.
- [ ] The analogy is one picture, and the lesson comes back to it.
- [ ] Every claim about what code prints is checked by a test.
- [ ] The demonstration uses the lesson's worked example, and each experiment task asks for a prediction.
- [ ] From `big-o-notation` on, both cost parts name their growth rate (or, when none of the seven fits the time, its summary gives the rate in Big O notation), and the best case is an input of the same size.
- [ ] No word is borrowed from a topic that has not been written yet.
- [ ] Every quiz option and answer has a reason, and no question gives its answer away.
- [ ] Nothing describes a feature of the site that does not exist yet.
- [ ] `npm test` passes.
- [ ] You opened all three phases in the browser, ran the visualizer and took the quiz.
