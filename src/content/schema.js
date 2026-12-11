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
//   { type: 'table', head: [string], rows: [[TEXT]], caption?: string }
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
//   complexity    { time: { summary, best, average, worst, why: BLOCKS }, space: { summary, why: BLOCKS } }
//   prosCons      { pros: [TEXT], cons: [TEXT] }
//   mistakes      [{ title, text: TEXT, wrong?: CODE, right?: CODE }]
//   applications  [{ title, text: TEXT }]
//   interview     [INTERVIEW QUESTION]
//   exercises     [EXERCISE]
//   takeaways     [TEXT]  the summary: the points to remember
//   related       [{ lesson: id, why: TEXT } | { module: id, why: TEXT }]
//
// Three more parts are added in a later step, with the engines that show
// them: `demo`, `experiment` and `quiz`. Until then a lesson leaves them out
// and the lesson page shows no section for them.
//
// An INTERVIEW QUESTION:
//
//   id            unique in the whole curriculum; starts with the lesson id
//   level         beginner | intermediate | advanced
//   type          concept | steps | trace | coding | debugging
//   question      TEXT
//   snippet?      CODE  code the question is about (required for trace and debugging)
//   expects       TEXT  what the interviewer is looking for
//   approach      TEXT  how to start thinking about it
//   steps         [TEXT]  the solution, step by step
//   code?         CODE  the model solution (required for coding and debugging)
//   why           TEXT  why the solution works
//   complexity?   { time: TEXT, space: TEXT }  (required for coding)
//   alternatives  [TEXT]  other ways to solve it; may be empty
//   hints         [TEXT]  at least one, from gentle to direct
//   followUps     [TEXT]  what the interviewer may ask next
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
export const INTERVIEW_TYPES = Object.freeze(['concept', 'steps', 'trace', 'coding', 'debugging'])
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
