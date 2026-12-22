// The lesson format.
//
// A lesson is one plain object, the default export of a file in
// src/content/lessons/<module id>/<lesson id>.js. Lesson files import nothing.
// This file describes the format and holds the few helpers that read it; the
// rules are enforced by validate.js, and CONTENT_GUIDE.md explains how to
// write a lesson.
//
// TEXT is a string. Inside it, **word** marks a word being introduced and
// `code` marks code inside a sentence. Nothing else is special.
//
// BLOCKS is a list of blocks. A block is either TEXT (one paragraph) or one of:
//
//   { type: 'list', items: [TEXT], ordered?: true }
//   { type: 'code', code: CODE, caption?: TEXT, run?: false }
//   { type: 'callout', kind: 'note' | 'analogy' | 'warning' | 'mistake', title?: string, text: TEXT }
//   { type: 'table', head: [string], rows: [[TEXT]], caption?: string, links?: [lesson id | null] }
//       with `links`, one for each row, the first cell of a row leads to that lesson
//   { type: 'figure', figure: figure key, caption: TEXT }
//
// CODE is code keyed by language: { javascript: '...' }. Every sample must
// parse. Samples are also run by the content tests unless marked run: false.
//
// A LESSON has these parts, in the order a learner meets them:
//
//   id            the file name and the address; never changes
//   module        the id of the module it belongs to
//   title         the same title as in curriculum.js
//   summary       one sentence, readable before the lesson
//   terms         [{ term, meaning }]  the new words this lesson teaches
//   intro         BLOCKS  what this is about
//   why           BLOCKS  the problem that made people invent it
//   analogy       BLOCKS  the everyday picture
//   beginner      BLOCKS  the idea in plain words
//   technical     BLOCKS  the precise version
//   figures       [{ figure, caption }]  at least one illustration
//   walkthrough   { intro: TEXT, code: CODE, steps: [{ lines: [from, to?], text: TEXT }], output?: [string] }
//   complexity    { time: { summary, best, average, worst, why: BLOCKS, growth? },
//                   space: { summary, why: BLOCKS, growth? } }
//                 `growth` names a growth rate from src/utils/growth.js, such
//                 as 'linear': one for each of best, average and worst under
//                 `time`, a single one under `space`. The page then shows its
//                 name and its notation, so only lessons that come after the
//                 one teaching "Big O" may give it.
//   prosCons      { pros: [TEXT], cons: [TEXT] }
//   mistakes      [{ title, text: TEXT, wrong?: CODE, right?: CODE }]
//   applications  [{ title, text: TEXT }]
//   interview     [INTERVIEW QUESTION]
//   exercises     [EXERCISE]
//   takeaways     [TEXT]  the summary: the points to remember
//   related       [{ lesson: id, why: TEXT } | { module: id, why: TEXT }]
//
// and three parts that are shown by an engine instead of being read:
//
//   demo          { visualizer: id, input: { name: value }, intro: TEXT }
//                 the animated demonstration: a visualizer running on a fixed input
//   experiment    { visualizer: id, input?: { name: value }, intro: TEXT, tasks: [TEXT] }
//                 the same or another visualizer with the input in the
//                 learner's hands, and at least three things worth trying.
//                 `input` is what it starts on; without one the visualizer
//                 starts on its own first example.
//   quiz          [QUIZ QUESTION]  at least five, of at least three kinds
//
// A QUIZ QUESTION has an id starting with the lesson id, a `type`, a
// `question` (TEXT), and what its type needs:
//
//   choice  options: [{ text, why, correct?: true }]  three or more; exactly
//           one is correct, and every option says why it is right or wrong
//   output  code: CODE, answer: [string], why   what the code prints, line by line
//   bug     line: number, why, and either
//             code: CODE, fixed: CODE, fixedPrints: [string]   or
//             steps: [TEXT]   for a fault in steps written in plain words
//           `fixed` differs from `code` on that one line only
//   blank   code: CODE containing ___ once, answers: [string], prints: [string], why
//   order   steps: [TEXT] in the right order, why; code?: CODE
//
//   The content tests run all of it: an output answer is what the code really
//   prints, every accepted blank answer makes the code print `prints`, and a
//   bug's code really misbehaves while its fix prints `fixedPrints`.
//
// An INTERVIEW QUESTION:
//
//   id            unique in the whole curriculum; starts with the lesson id
//   level         beginner | intermediate | advanced
//   type          concept      explain an idea
//                 coding       write code, run against tests
//                 output       predict what some code prints
//                 debugging    find and fix the fault in some code
//                 scenario     plan the approach to a problem set in a situation
//                 complexity   work out how the cost of something grows
//   question      TEXT
//   snippet?      CODE  code the question is about (required for output and debugging)
//   expects       TEXT  what the interviewer is looking for
//   approach      TEXT  how to start thinking about it
//   steps         [TEXT]  the solution, step by step
//   code?         CODE  the model solution (required for coding and debugging)
//   why           TEXT  why the solution works
//   complexity?   { time: TEXT, space: TEXT }  what the solution costs
//                 (required for coding, debugging, scenario and complexity)
//   alternatives  [TEXT]  other ways to solve it; at least one for coding,
//                 debugging and scenario, and may be empty for the others
//   hints         [TEXT]  at least two, from gentle to direct
//   followUps     [TEXT]  what the interviewer may ask next
//   run?          for coding, and only coding: how the answer is run, in the
//                 shape of a program or function exercise (below):
//                 { kind: 'program' | 'function', functionName?, given?, starter: CODE, tests }
//                 The model answer `code` must pass every test and the
//                 starter must fail at least one.
//   answer?       for complexity, and only complexity: the growth rates of the
//                 answer, { time?: growth id, space?: growth id }, so that a
//                 mock interview can mark a choice among them. Allowed only
//                 from the lesson that teaches "Big O" onwards.
//
//   An output question's answer is what its snippet really prints: the
//   content tests and the mock interview both run it.
//
// Questions that span several topics are kept apart from the lessons, in
// src/content/interview/crossTopic.js: the same format, with `topics` (two or
// more module ids, in teaching order) and an id that starts with "cross-".
//
// An EXERCISE:
//
//   id            unique in the whole curriculum; starts with the lesson id
//   title, level
//   kind          steps | program | function
//   prompt        BLOCKS
//   examples      [{ input: string, output: string, note?: TEXT }]
//   constraints   [TEXT]
//   hints         [TEXT]  at least one
//   solutions     [{ title, explanation: TEXT, steps?: [TEXT], code?: CODE, complexity: { time, space } }]
//
//   kind steps     the answer is written in plain steps; solutions have `steps`.
//   kind program   the learner writes lines that print. `given` names the
//                  values that are already set for them; `starter` is CODE;
//                  tests are [{ given: { name: value }, prints: [string] }].
//   kind function  the learner writes a function called `functionName`;
//                  `starter` is CODE; tests are [{ args: [...], returns: value }].
//
//   For program and function exercises, every solution must pass every test
//   and the starter must fail at least one. The content tests run them.

export const DEFAULT_LANGUAGE = 'javascript'
export const LANGUAGES = Object.freeze([DEFAULT_LANGUAGE])

export const LEVELS = Object.freeze(['beginner', 'intermediate', 'advanced'])
export const CALLOUT_KINDS = Object.freeze(['note', 'analogy', 'warning', 'mistake'])
export const INTERVIEW_TYPES = Object.freeze(['concept', 'coding', 'output', 'debugging', 'scenario', 'complexity'])
export const EXERCISE_KINDS = Object.freeze(['steps', 'program', 'function'])

/** How fast a careful reader gets through lesson text, in words a minute. */
export const WORDS_PER_MINUTE = 160

/** The code of a sample in the wanted language, falling back to JavaScript. */
export function pickCode(sample, language = DEFAULT_LANGUAGE) {
  return sample?.[language] ?? sample?.[DEFAULT_LANGUAGE] ?? ''
}

// Keys whose contents are not prose: ids, settings, code and test data.
const NOT_PROSE = new Set([
  'id',
  'module',
  'lesson',
  'figure',
  'type',
  'kind',
  'level',
  'ordered',
  'run',
  'lines',
  'code',
  'snippet',
  'starter',
  'wrong',
  'right',
  'output',
  'given',
  'tests',
  'functionName',
  'examples',
  // Quiz, demo and experiment data that is not for reading.
  'visualizer',
  'input',
  'answer',
  'answers',
  'correct',
  'line',
  'fixed',
  'prints',
  'fixedPrints',
  'growth',
  // Lesson ids a table links to, and the topics a question across topics names.
  'links',
  'topics',
])

/**
 * Every piece of prose in a lesson (or in any part of one), as a flat list of
 * strings. Code, ids and test data are left out.
 */
export function proseOf(part) {
  if (typeof part === 'string') return [part]
  if (Array.isArray(part)) return part.flatMap(proseOf)
  if (typeof part !== 'object' || part === null) return []

  return Object.entries(part)
    .filter(([key]) => !NOT_PROSE.has(key))
    .flatMap(([, value]) => proseOf(value))
}

/** How many words of prose a lesson (or a part of one) holds. */
export function wordCount(part) {
  return proseOf(part).reduce(
    (total, text) => total + text.replace(/\*\*|`/g, '').split(/\s+/).filter(Boolean).length,
    0,
  )
}

/**
 * About how long a lesson takes to read, in whole minutes. Worked out from
 * the lesson's own words, so it is never a number someone typed in and forgot.
 */
export function readingMinutes(lesson) {
  return Math.max(1, Math.round(wordCount(lesson) / WORDS_PER_MINUTE))
}
