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

### Explain the idea twice

`beginner` explains the idea in plain words, with small examples. `technical` states it exactly and adds the details: the edge cases, the exact rules, what the language really does. A learner who stops after `beginner` should still have understood the idea correctly.

### Do not invent facts or numbers

- No statistics, dates or claims about the world that you cannot stand behind. "A map app follows an algorithm to find a quick route" is fine. "Most apps use this algorithm" is not, unless it is true and you know it.
- Never state what code prints without it being checked. Put the output in `walkthrough.output`, or write a caption of the form `Prints 7, then 30.`. The content tests run the code and compare.
- Do not describe a feature of this site as if it exists when it does not.

### Talk about cost without notation until it has been taught

Every lesson has a time part and a space part. Before the complexity topic, describe cost in plain words: "one look at each number", "the work doubles when the list doubles". Do not write Big O notation in a lesson that comes before the lesson that teaches it.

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
{ type: 'figure', figure: 'labelled-boxes', caption: '...' }
```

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

| Type | The learner is asked to | Also needs |
| --- | --- | --- |
| `concept` | explain an idea | |
| `steps` | describe a method in plain steps | |
| `trace` | say what some code does | `snippet` |
| `coding` | write code | `code`, `complexity` |
| `debugging` | find and fix a bug | `snippet`, `code` |

Every question has a complete model answer: `expects` (what the interviewer is looking for), `approach` (how to start thinking), `steps`, `why` (why the answer works), `alternatives` (other ways, or an empty list), `hints` (from gentle to direct) and `followUps` (what may be asked next).

## Exercises

Each exercise has an `id` starting with the lesson id, a `title`, a `level`, a `prompt`, `examples`, `constraints`, `hints` and at least one solution with an `explanation` and its cost. There are three kinds:

| Kind | The learner | Checked by |
| --- | --- | --- |
| `steps` | writes an answer on paper | nothing; the solution has `steps` |
| `program` | writes lines that print | `tests: [{ given: { name: value }, prints: ['line'] }]` |
| `function` | writes a function named `functionName` | `tests: [{ args: [...], returns: value }]` |

Use `program` before functions have been taught. The values named in `given` are already set when the learner's code runs, so the starter must not declare them.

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
- **`experiment.tasks`** needs at least three. Each one asks the learner to predict something and then find out: an edge case (nothing, one item, the largest allowed), a comparison (twice as many items), or an input that breaks an assumption. "Play with the input" is not a task.
- The demonstration and the experiment may use the same visualizer or different ones.

Nothing in these two parts states what the code prints. The visualizer works that out by running it.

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
| `views` | The pictures to draw, in order: `'array'`, `'variables'` or both. |
| `inputs` | One field for each value the learner can change: `{ name, label, kind, min, max, hint }`, with `kind` `'number'` or `'number-list'` (which also takes `minItems` and `maxItems`). The hint states the limits. |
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
- **Do not change the input.** Copy a list before sorting or swapping it.
- **Keep runs short.** Limit the input so that the longest run stays well under a hundred steps, and say why in the hint. A run of more than 400 steps is refused.
- **Be honest about wrong answers.** If the visualizer shows faulty code on purpose, set `correct: true` or `false` in the result by working out the right answer separately. The page then says "Right answer" or "Wrong answer".
- **Add a test case** for the new visualizer to `cases` in [tests/unit/visualizer-tracers.test.js](tests/unit/visualizer-tracers.test.js): the inputs to try and the right answer worked out directly. A visualizer without one fails the suite.

A new kind of picture (a tree, a linked list) is a new view in `src/visualizers/views/`, used by every visualizer that needs it. It must describe itself in words for a screen reader, and animate only through `canAnimate()` so that it stays still for learners who ask for less motion.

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
| `related` points at lessons and modules that exist | `validateCurriculum` |
| No word is taught twice or used before it is taught | `validateCurriculum` |
| The demonstration and the experiment name visualizers that exist; the experiment has three tasks | `validateLesson` |
| The quiz has five questions of three kinds, each complete for its kind | `validateLesson` |
| Code samples run; the walkthrough prints what the lesson says | `tests/unit/content.test.js` |
| Solutions pass their tests; starters fail at least one | `tests/unit/content.test.js` |
| The demonstration's input follows its visualizer's rules | `tests/unit/content.test.js` |
| Quiz: the right answer is accepted; `output` answers are what the code prints; every `blank` answer works; a `bug` misbehaves and its fix works | `tests/unit/content.test.js` |
| Every visualizer gives the right answer on many inputs, the smallest and largest allowed among them, and its shown code prints what its last step says | `tests/unit/visualizer-tracers.test.js` |

The checks cannot tell whether a lesson is clear, kind and correct. Read it aloud once before you call it done.

## Before you finish

- [ ] The lesson reads clearly from top to bottom to someone who has never programmed.
- [ ] Every new word is in `terms`, in bold where it is explained, and used only afterwards.
- [ ] The analogy is one picture, and the lesson comes back to it.
- [ ] Every claim about what code prints is checked by a test.
- [ ] The demonstration uses the lesson's worked example, and each experiment task asks for a prediction.
- [ ] Every quiz option and answer has a reason, and no question gives its answer away.
- [ ] Nothing describes a feature of the site that does not exist yet.
- [ ] `npm test` passes.
- [ ] You opened all three phases in the browser, ran the visualizer and took the quiz.
