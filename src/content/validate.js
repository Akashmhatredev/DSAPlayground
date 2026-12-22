// Checks lessons against the format in schema.js.
//
// validateLesson looks at one lesson on its own. validateCurriculum looks at
// all of them together: ids, titles, references between lessons, and the rule
// that no word is used before the lesson that teaches it.
//
// Both return a list of problems as plain sentences, each starting with where
// the problem is ("walkthrough.steps[2]: ..."). An empty list means the
// content is sound. Nothing here runs lesson code; code is only checked to see
// that it parses. Running it is the job of the content tests.
import { QUESTION_TYPES } from '@/quiz/check'
import { GROWTH_IDS } from '@/utils/growth'
import { inlineProblem, plainText } from '@/utils/richText'
import {
  CALLOUT_KINDS,
  DEFAULT_LANGUAGE,
  EXERCISE_KINDS,
  INTERVIEW_TYPES,
  LEVELS,
  pickCode,
  proseOf,
  wordCount,
} from './schema'

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/

const KNOWN_PARTS = new Set([
  'id',
  'module',
  'title',
  'summary',
  'terms',
  'intro',
  'why',
  'analogy',
  'beginner',
  'technical',
  'figures',
  'walkthrough',
  'complexity',
  'prosCons',
  'mistakes',
  'applications',
  'interview',
  'exercises',
  'takeaways',
  'related',
  'demo',
  'experiment',
  'quiz',
])

/** The gap a "fill in the blank" question leaves in its code. */
export const BLANK = '___'

// The fewest words each reading part may have and still say something.
const MINIMUM_WORDS = { intro: 40, why: 40, analogy: 40, beginner: 120, technical: 80 }

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value) => typeof value === 'string' && value.trim().length > 0
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Why a piece of code does not parse, or null when it does. */
export function syntaxProblem(code) {
  try {
    // Building a function compiles the code without running any of it.
    new Function(code)
    return null
  } catch (error) {
    return error.message
  }
}

/**
 * A pattern that finds a term in running text: as a whole word, in any case,
 * with the common endings (loop, loops, looped, looping).
 */
/** The term whose lesson makes it allowed to name growth rates in their notation. */
const NOTATION_TERM = /^big o$/i

export function termPattern(term) {
  return new RegExp(`(?<![\\w-])${escapeRegExp(term)}(?:s|es|d|ed|ing)?(?![\\w-])`, 'i')
}

// ---------------------------------------------------------------------------
// One lesson
// ---------------------------------------------------------------------------

/**
 * The small checkers every part of the format is checked with. Each reports a
 * problem under the path it is given, through `report(where, message)`.
 */
function makeCheckers(report) {
  function text(value, where, { min = 1, sentence = false } = {}) {
    if (!isText(value)) return report(where, 'is missing or empty')
    const marking = inlineProblem(value)
    if (marking) report(where, marking)
    if (plainText(value).trim().length < min) report(where, `is too short to be useful (under ${min} characters)`)
    // A sentence may close a quotation or a bracket after its full stop.
    if (sentence && !/[.?!][”’"')]?$/.test(plainText(value).trim())) report(where, 'does not end like a sentence')
  }

  function list(value, where, { min = 1, each }) {
    if (!Array.isArray(value)) return report(where, 'is missing or is not a list')
    if (value.length < min) report(where, `needs at least ${min}, has ${value.length}`)
    value.forEach((item, index) => each(item, `${where}[${index}]`))
  }

  const texts = (value, where, options = {}) =>
    list(value, where, { min: options.min ?? 1, each: (item, path) => text(item, path, { min: options.minLength ?? 10 }) })

  function code(sample, where) {
    if (!isRecord(sample) || !isText(sample[DEFAULT_LANGUAGE])) {
      return report(where, `is missing its ${DEFAULT_LANGUAGE} code`)
    }
    const problem = syntaxProblem(sample[DEFAULT_LANGUAGE])
    if (problem) report(where, `does not parse (${problem})`)
  }

  function level(value, where) {
    if (!LEVELS.includes(value)) report(where, `"${value}" is not a level`)
  }

  function cost(value, where) {
    if (!isRecord(value)) return report(where, 'is missing')
    text(value.time, `${where}.time`, { min: 5 })
    text(value.space, `${where}.space`, { min: 5 })
  }

  function growthRate(value, where) {
    if (!GROWTH_IDS.includes(value)) report(where, `must be one of the growth rates: ${GROWTH_IDS.join(', ')}`)
  }

  return { report, text, list, texts, code, level, cost, growthRate }
}

/**
 * Something a learner writes and runs against tests: a program or function
 * exercise, or the `run` of a coding interview question. Both have a kind, a
 * starter and tests, in the same shape.
 */
function runnable(spec, where, { report, list, code }) {
  code(spec.starter, `${where}.starter`)

  if (spec.kind === 'program') {
    const given = spec.given
    if (!Array.isArray(given) || given.some((name) => !IDENTIFIER.test(name))) {
      report(`${where}.given`, 'must list the names of the values that are set for the learner')
    }
    list(spec.tests, `${where}.tests`, {
      min: 2,
      each(test, path) {
        const names = isRecord(test?.given) ? Object.keys(test.given).sort().join() : null
        if (names === null || (Array.isArray(given) && names !== [...given].sort().join())) {
          report(`${path}.given`, 'must set exactly the values named in `given`')
        }
        if (!Array.isArray(test?.prints) || test.prints.some((line) => typeof line !== 'string')) {
          report(`${path}.prints`, 'must list the lines the program should print')
        }
      },
    })
  }

  if (spec.kind === 'function') {
    if (typeof spec.functionName !== 'string' || !IDENTIFIER.test(spec.functionName)) {
      report(`${where}.functionName`, 'is not a name a function can have')
    }
    list(spec.tests, `${where}.tests`, {
      min: 3,
      each(test, path) {
        if (!Array.isArray(test?.args)) report(`${path}.args`, 'must be the list of arguments to call with')
        if (!isRecord(test) || !('returns' in test)) report(`${path}.returns`, 'is missing')
      },
    })
  }
}

// What each type of interview question must have beyond the parts every
// question has. A coding question runs against tests; a question about code
// shows it; a question with a solution to weigh says what it costs and what
// else could be done.
const NEEDS_SNIPPET = new Set(['output', 'debugging'])
const NEEDS_CODE = new Set(['coding', 'debugging'])
const NEEDS_COST = new Set(['coding', 'debugging', 'scenario', 'complexity'])
const NEEDS_ALTERNATIVES = new Set(['coding', 'debugging', 'scenario'])
const RUN_KINDS = Object.freeze(['program', 'function'])

/**
 * Checks one interview question (its id is checked by the caller, which knows
 * what it must start with). Used for the questions in lessons and for the
 * questions that span several topics.
 */
function interviewQuestion(question, where, checks) {
  const { report, text, texts, code, level, cost, growthRate } = checks

  level(question.level, `${where}.level`)
  const type = question.type
  if (!INTERVIEW_TYPES.includes(type)) report(`${where}.type`, `"${type}" is not a type of question`)
  text(question.question, `${where}.question`, { min: 15 })
  text(question.expects, `${where}.expects`, { min: 40 })
  text(question.approach, `${where}.approach`, { min: 40 })
  texts(question.steps, `${where}.steps`, { min: 2 })
  text(question.why, `${where}.why`, { min: 40 })
  // Hints are given one at a time, from gentle to direct: one is not a ladder.
  texts(question.hints, `${where}.hints`, { min: 2 })
  texts(question.followUps, `${where}.followUps`)
  if (!Array.isArray(question.alternatives)) report(`${where}.alternatives`, 'is missing (use an empty list when there are none)')
  else texts(question.alternatives, `${where}.alternatives`, { min: NEEDS_ALTERNATIVES.has(type) ? 1 : 0 })

  if (question.snippet !== undefined || NEEDS_SNIPPET.has(type)) code(question.snippet, `${where}.snippet`)
  if (question.code !== undefined || NEEDS_CODE.has(type)) code(question.code, `${where}.code`)
  if (question.complexity !== undefined || NEEDS_COST.has(type)) cost(question.complexity, `${where}.complexity`)

  // A coding question is written and run against tests, like an exercise.
  if (type === 'coding') {
    const run = question.run
    if (!isRecord(run)) report(`${where}.run`, 'is missing: a coding question needs a starter and tests')
    else if (!RUN_KINDS.includes(run.kind)) report(`${where}.run.kind`, `must be ${RUN_KINDS.join(' or ')}`)
    else runnable(run, `${where}.run`, checks)
  } else if (question.run !== undefined) {
    report(`${where}.run`, 'only a coding question is run against tests')
  }

  // A complexity question may name the growth rates of its answer, so that a
  // mock interview can mark a choice among them.
  if (question.answer !== undefined) {
    const answer = question.answer
    if (type !== 'complexity') report(`${where}.answer`, 'only a complexity question names its answer as growth rates')
    else if (!isRecord(answer)) report(`${where}.answer`, 'must name the growth rate of the time, the space, or both')
    else {
      for (const key of Object.keys(answer)) if (!['time', 'space'].includes(key)) report(`${where}.answer.${key}`, 'is not time or space')
      if (answer.time === undefined && answer.space === undefined) report(`${where}.answer`, 'must name the growth rate of the time, the space, or both')
      if (answer.time !== undefined) growthRate(answer.time, `${where}.answer.time`)
      if (answer.space !== undefined) growthRate(answer.space, `${where}.answer.space`)
    }
  }
}

/**
 * Checks one lesson. `figures` and `visualizers` are the figure keys and the
 * visualizer ids that exist; leave either out to skip that check.
 */
export function validateLesson(lesson, { figures = null, visualizers = null } = {}) {
  const problems = []
  const report = (where, message) => problems.push(`${where}: ${message}`)

  if (!isRecord(lesson)) return ['lesson: is not an object']

  // --- small checkers, each reporting under the path it is given ----------

  const checks = makeCheckers(report)
  const { text, list, texts, code, level, cost, growthRate } = checks

  function block(value, where) {
    if (typeof value === 'string') return text(value, where, { min: 10 })
    if (!isRecord(value)) return report(where, 'is neither text nor a block')

    switch (value.type) {
      case 'list':
        texts(value.items, `${where}.items`, { min: 2, minLength: 3 })
        break
      case 'code':
        code(value.code, `${where}.code`)
        if (value.caption !== undefined) text(value.caption, `${where}.caption`)
        break
      case 'callout':
        if (!CALLOUT_KINDS.includes(value.kind)) report(`${where}.kind`, `"${value.kind}" is not a kind of callout`)
        text(value.text, `${where}.text`, { min: 20 })
        break
      case 'table':
        texts(value.head, `${where}.head`, { min: 2, minLength: 1 })
        list(value.rows, `${where}.rows`, {
          each(row, path) {
            if (!Array.isArray(row) || row.length !== value.head?.length) {
              return report(path, 'does not have one cell for each column')
            }
            row.forEach((cell, index) => text(cell, `${path}[${index}]`))
          },
        })
        if (value.links !== undefined) {
          if (!Array.isArray(value.links) || value.links.length !== value.rows?.length) report(`${where}.links`, 'must give one lesson id (or null) for each row')
          else value.links.forEach((link, index) => link !== null && !(typeof link === 'string' && ID.test(link)) && report(`${where}.links[${index}]`, 'is not a lesson id'))
        }
        break
      case 'figure':
        figure(value, where)
        break
      default:
        report(where, `"${value.type}" is not a type of block`)
    }
  }

  function blocks(value, where, minWords = 0) {
    list(value, where, { each: block })
    if (Array.isArray(value) && wordCount(value) < minWords) {
      report(where, `is too thin: ${wordCount(value)} words, needs at least ${minWords}`)
    }
  }

  function figure(value, where) {
    if (!isRecord(value)) return report(where, 'is not a figure')
    if (!isText(value.figure)) report(`${where}.figure`, 'is missing')
    else if (figures && !figures.includes(value.figure)) report(`${where}.figure`, `there is no figure called "${value.figure}"`)
    text(value.caption, `${where}.caption`, { min: 20 })
  }

  function ownId(value, where) {
    if (typeof value !== 'string' || !ID.test(value)) return report(where, 'is not an id (lowercase words joined by hyphens)')
    if (isText(lesson.id) && !value.startsWith(`${lesson.id}-`)) report(where, `must start with "${lesson.id}-"`)
  }

  function printed(value, where) {
    list(value, where, {
      each(line, path) {
        if (typeof line !== 'string') report(path, 'is not a line of text')
      },
    })
  }

  function visualizer(value, where) {
    if (!isText(value)) return report(where, 'is missing')
    if (visualizers && !visualizers.includes(value)) report(where, `there is no visualizer called "${value}"`)
  }

  // --- the parts, in the order of schema.js -------------------------------

  for (const key of Object.keys(lesson)) {
    if (!KNOWN_PARTS.has(key)) report(key, 'is not a part of a lesson (check the spelling)')
  }

  if (typeof lesson.id !== 'string' || !ID.test(lesson.id)) report('id', 'is not an id (lowercase words joined by hyphens)')
  if (typeof lesson.module !== 'string' || !ID.test(lesson.module)) report('module', 'is not a module id')
  text(lesson.title, 'title', { min: 3 })
  if (isText(lesson.title) && lesson.title.length > 70) report('title', 'is longer than 70 characters')
  text(lesson.summary, 'summary', { min: 40, sentence: true })
  if (isText(lesson.summary) && plainText(lesson.summary).length > 220) report('summary', 'is longer than one sentence should be')

  // New words. Each must be introduced in bold somewhere in the reading parts.
  const reading = ['intro', 'why', 'analogy', 'beginner', 'technical'].flatMap((key) => proseOf(lesson[key]))
  const introduced = reading.flatMap((string) => [...string.matchAll(/\*\*([^*]+)\*\*/g)].map((match) => match[1].toLowerCase()))
  const seenTerms = new Set()
  list(lesson.terms, 'terms', {
    each(entry, where) {
      if (!isRecord(entry)) return report(where, 'is not a term with a meaning')
      text(entry.term, `${where}.term`)
      text(entry.meaning, `${where}.meaning`, { min: 20, sentence: true })
      if (!isText(entry.term)) return

      const term = entry.term.toLowerCase()
      if (seenTerms.has(term)) report(`${where}.term`, `"${entry.term}" is defined twice`)
      seenTerms.add(term)
      if (!introduced.some((word) => termPattern(term).test(word))) {
        report(`${where}.term`, `"${entry.term}" is never introduced in bold (**${entry.term}**) in the reading parts`)
      }
    },
  })

  for (const [key, minWords] of Object.entries(MINIMUM_WORDS)) blocks(lesson[key], key, minWords)

  list(lesson.figures, 'figures', { each: figure })

  // The code walkthrough: every line that does something must be explained.
  const walkthrough = lesson.walkthrough
  if (!isRecord(walkthrough)) {
    report('walkthrough', 'is missing')
  } else {
    text(walkthrough.intro, 'walkthrough.intro', { min: 20 })
    code(walkthrough.code, 'walkthrough.code')

    const lines = pickCode(walkthrough.code).replace(/\n$/, '').split('\n')
    const explained = new Set()
    list(walkthrough.steps, 'walkthrough.steps', {
      min: 3,
      each(step, where) {
        if (!isRecord(step)) return report(where, 'is not a step')
        text(step.text, `${where}.text`, { min: 20 })

        const [from, to = from] = Array.isArray(step.lines) ? step.lines : []
        if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to < from) {
          return report(`${where}.lines`, 'must be [line] or [first line, last line]')
        }
        if (to > lines.length) return report(`${where}.lines`, `line ${to} is past the end of the code (${lines.length} lines)`)
        for (let line = from; line <= to; line += 1) explained.add(line)
      },
    })
    lines.forEach((line, index) => {
      // A line holding only brackets does nothing that needs explaining.
      if (/[A-Za-z0-9]/.test(line) && !explained.has(index + 1)) {
        report('walkthrough.steps', `line ${index + 1} of the code is never explained`)
      }
    })

    if (walkthrough.output !== undefined) printed(walkthrough.output, 'walkthrough.output')
  }

  if (!isRecord(lesson.complexity)) {
    report('complexity', 'is missing')
  } else {
    const { time, space } = lesson.complexity
    if (!isRecord(time)) {
      report('complexity.time', 'is missing')
    } else {
      for (const key of ['summary', 'best', 'average', 'worst']) {
        text(time[key], `complexity.time.${key}`, { min: 15, sentence: true })
      }
      blocks(time.why, 'complexity.time.why', 20)
      if (time.growth !== undefined) {
        if (!isRecord(time.growth)) report('complexity.time.growth', 'must name a growth rate for best, average and worst')
        else for (const key of ['best', 'average', 'worst']) growthRate(time.growth[key], `complexity.time.growth.${key}`)
      }
    }
    if (!isRecord(space)) {
      report('complexity.space', 'is missing')
    } else {
      text(space.summary, 'complexity.space.summary', { min: 15, sentence: true })
      blocks(space.why, 'complexity.space.why', 15)
      if (space.growth !== undefined) growthRate(space.growth, 'complexity.space.growth')
    }
  }

  if (!isRecord(lesson.prosCons)) {
    report('prosCons', 'is missing')
  } else {
    texts(lesson.prosCons.pros, 'prosCons.pros', { min: 2, minLength: 20 })
    texts(lesson.prosCons.cons, 'prosCons.cons', { min: 2, minLength: 20 })
  }

  list(lesson.mistakes, 'mistakes', {
    min: 2,
    each(mistake, where) {
      if (!isRecord(mistake)) return report(where, 'is not a mistake')
      text(mistake.title, `${where}.title`, { min: 5 })
      text(mistake.text, `${where}.text`, { min: 40 })
      if (mistake.wrong !== undefined) code(mistake.wrong, `${where}.wrong`)
      if (mistake.right !== undefined) code(mistake.right, `${where}.right`)
    },
  })

  list(lesson.applications, 'applications', {
    min: 2,
    each(application, where) {
      if (!isRecord(application)) return report(where, 'is not an application')
      text(application.title, `${where}.title`, { min: 3 })
      text(application.text, `${where}.text`, { min: 40 })
    },
  })

  list(lesson.interview, 'interview', {
    min: 2,
    each(question, where) {
      if (!isRecord(question)) return report(where, 'is not a question')
      ownId(question.id, `${where}.id`)
      interviewQuestion(question, where, checks)
    },
  })

  list(lesson.exercises, 'exercises', {
    each(exercise, where) {
      if (!isRecord(exercise)) return report(where, 'is not an exercise')
      ownId(exercise.id, `${where}.id`)
      text(exercise.title, `${where}.title`, { min: 3 })
      level(exercise.level, `${where}.level`)
      blocks(exercise.prompt, `${where}.prompt`, 10)
      texts(exercise.hints, `${where}.hints`)
      texts(exercise.constraints, `${where}.constraints`, { min: 0, minLength: 5 })
      list(exercise.examples, `${where}.examples`, {
        min: 0,
        each(example, path) {
          if (!isRecord(example) || !isText(example.input) || !isText(example.output)) {
            report(path, 'needs an input and an output, both as text')
          }
        },
      })

      const kind = exercise.kind
      if (!EXERCISE_KINDS.includes(kind)) return report(`${where}.kind`, `"${kind}" is not a kind of exercise`)

      list(exercise.solutions, `${where}.solutions`, {
        each(solution, path) {
          if (!isRecord(solution)) return report(path, 'is not a solution')
          text(solution.title, `${path}.title`, { min: 3 })
          text(solution.explanation, `${path}.explanation`, { min: 40 })
          cost(solution.complexity, `${path}.complexity`)
          if (kind === 'steps') texts(solution.steps, `${path}.steps`, { min: 3 })
          else code(solution.code, `${path}.code`)
        },
      })

      if (kind === 'steps') return
      runnable(exercise, where, checks)
    },
  })

  // The demonstration and the experiment each name a visualizer.
  if (!isRecord(lesson.demo)) {
    report('demo', 'is missing')
  } else {
    visualizer(lesson.demo.visualizer, 'demo.visualizer')
    if (!isRecord(lesson.demo.input)) report('demo.input', 'must give the input the demonstration runs on')
    text(lesson.demo.intro, 'demo.intro', { min: 40 })
  }

  if (!isRecord(lesson.experiment)) {
    report('experiment', 'is missing')
  } else {
    visualizer(lesson.experiment.visualizer, 'experiment.visualizer')
    if (lesson.experiment.input !== undefined && !isRecord(lesson.experiment.input)) {
      report('experiment.input', 'must be the input the experiment starts on, as { name: value }')
    }
    text(lesson.experiment.intro, 'experiment.intro', { min: 40 })
    texts(lesson.experiment.tasks, 'experiment.tasks', { min: 3, minLength: 15 })
  }

  // The quiz: enough questions, of enough kinds, each complete for its kind.
  const kinds = new Set()
  list(lesson.quiz, 'quiz', {
    min: 5,
    each(question, where) {
      if (!isRecord(question)) return report(where, 'is not a question')
      ownId(question.id, `${where}.id`)
      text(question.question, `${where}.question`, { min: 15 })
      if (!QUESTION_TYPES.includes(question.type)) {
        return report(`${where}.type`, `"${question.type}" is not a type of quiz question`)
      }
      kinds.add(question.type)
      // Every answer is explained. A choice explains each option instead.
      if (question.type !== 'choice') text(question.why, `${where}.why`, { min: 40 })

      if (question.type === 'choice') {
        list(question.options, `${where}.options`, {
          min: 3,
          each(option, path) {
            if (!isRecord(option)) return report(path, 'is not an option')
            text(option.text, `${path}.text`)
            text(option.why, `${path}.why`, { min: 20 })
          },
        })
        const right = Array.isArray(question.options) ? question.options.filter((option) => option?.correct === true).length : 0
        if (right !== 1) report(`${where}.options`, `must have exactly one correct option, has ${right}`)
        if (question.code !== undefined) code(question.code, `${where}.code`)
      }

      if (question.type === 'output') {
        code(question.code, `${where}.code`)
        printed(question.answer, `${where}.answer`)
      }

      if (question.type === 'bug') {
        let lines = []
        if (question.steps !== undefined) {
          texts(question.steps, `${where}.steps`, { min: 3 })
          lines = Array.isArray(question.steps) ? question.steps : []
        } else {
          code(question.code, `${where}.code`)
          code(question.fixed, `${where}.fixed`)
          printed(question.fixedPrints, `${where}.fixedPrints`)
          lines = pickCode(question.code).replace(/\n$/, '').split('\n')

          // The fix must change the line the question points at, and no other.
          const mended = pickCode(question.fixed).replace(/\n$/, '').split('\n')
          const changed = lines.flatMap((line, index) => (line === mended[index] ? [] : [index + 1]))
          if (mended.length !== lines.length || changed.join() !== String(question.line)) {
            report(`${where}.fixed`, `must differ from the code on line ${question.line} and nowhere else`)
          }
        }
        if (!Number.isInteger(question.line) || question.line < 1 || question.line > lines.length || !String(lines[question.line - 1]).trim()) {
          report(`${where}.line`, 'must be the number of the line (or step) that is wrong')
        }
      }

      if (question.type === 'blank') {
        const source = pickCode(question.code)
        if (source.split(BLANK).length !== 2) report(`${where}.code`, `must contain ${BLANK} exactly once`)
        list(question.answers, `${where}.answers`, {
          each(accepted, path) {
            if (!isText(accepted)) return report(path, 'is not an answer')
            const problem = syntaxProblem(source.replace(BLANK, accepted))
            if (problem) report(path, `does not make code that parses (${problem})`)
          },
        })
        printed(question.prints, `${where}.prints`)
      }

      if (question.type === 'order') {
        texts(question.steps, `${where}.steps`, { min: 3 })
        if (Array.isArray(question.steps) && new Set(question.steps).size !== question.steps.length) {
          report(`${where}.steps`, 'has the same step twice, so the order could not be told')
        }
        if (question.code !== undefined) code(question.code, `${where}.code`)
      }
    },
  })
  if (Array.isArray(lesson.quiz) && lesson.quiz.length > 0 && kinds.size < 3) {
    report('quiz', `needs at least 3 kinds of question, has ${kinds.size}`)
  }

  texts(lesson.takeaways, 'takeaways', { min: 3, minLength: 20 })

  list(lesson.related, 'related', {
    each(entry, where) {
      if (!isRecord(entry)) return report(where, 'is not a reference')
      const targets = ['lesson', 'module'].filter((key) => entry[key] !== undefined)
      if (targets.length !== 1) report(where, 'must name exactly one of `lesson` or `module`')
      else if (typeof entry[targets[0]] !== 'string' || !ID.test(entry[targets[0]])) report(`${where}.${targets[0]}`, 'is not an id')
      text(entry.why, `${where}.why`, { min: 20 })
    },
  })

  return problems
}

// ---------------------------------------------------------------------------
// All the lessons together
// ---------------------------------------------------------------------------

/**
 * Checks the lessons against the curriculum and against each other.
 *
 *   modules  the curriculum's modules
 *   lessons  every lesson file found: [{ module: folder name, id: file name, lesson }]
 */
export function validateCurriculum({ modules, lessons }) {
  const problems = []
  const report = (where, message) => problems.push(`${where}: ${message}`)

  const listed = modules.flatMap((module) => module.lessons.map((entry) => ({ ...entry, module: module.id })))
  const moduleIds = new Set(modules.map((module) => module.id))
  const files = new Map(lessons.map((file) => [file.id, file]))

  // Every lesson in the curriculum has a file in the right folder, and every file is in the curriculum.
  for (const entry of listed) {
    const file = files.get(entry.id)
    if (!file) {
      report(entry.id, `is in the curriculum but has no file at lessons/${entry.module}/${entry.id}.js`)
      continue
    }
    if (file.module !== entry.module) report(entry.id, `is in the folder "${file.module}" but the curriculum puts it in "${entry.module}"`)
    if (file.lesson?.id !== entry.id) report(entry.id, `the file says its id is "${file.lesson?.id}"`)
    if (file.lesson?.module !== entry.module) report(entry.id, `the file says its module is "${file.lesson?.module}"`)
    if (file.lesson?.title !== entry.title) {
      report(entry.id, `is titled "${file.lesson?.title}" in its file and "${entry.title}" in the curriculum`)
    }
  }
  const listedIds = new Set(listed.map((entry) => entry.id))
  for (const file of lessons) {
    if (!listedIds.has(file.id)) report(file.id, 'has a file but is not listed in the curriculum')
  }

  // Lessons in teaching order, for the checks that depend on order.
  const ordered = listed.map((entry) => files.get(entry.id)?.lesson).filter((lesson) => typeof lesson === 'object' && lesson !== null)

  // Question and exercise ids are unique across the whole curriculum.
  const owners = new Map()
  const asList = (value) => (Array.isArray(value) ? value : [])
  for (const lesson of ordered) {
    for (const item of [...asList(lesson.interview), ...asList(lesson.exercises), ...asList(lesson.quiz)]) {
      if (owners.has(item?.id)) report(lesson.id, `the id "${item.id}" is already used in "${owners.get(item.id)}"`)
      else owners.set(item?.id, lesson.id)
    }
  }

  // Links in tables lead to lessons that exist.
  const tablesOf = (value) =>
    Array.isArray(value) ? value.flatMap(tablesOf) : isRecord(value) ? (value.type === 'table' ? [value] : Object.values(value).flatMap(tablesOf)) : []
  for (const lesson of ordered) {
    for (const table of tablesOf(lesson)) {
      for (const link of Array.isArray(table.links) ? table.links : []) {
        if (link === null) continue
        if (link === lesson.id) report(lesson.id, `a table links to the lesson itself ("${link}")`)
        else if (!listedIds.has(link)) report(lesson.id, `a table links to "${link}", which is not a lesson`)
      }
    }
  }

  // References lead somewhere real.
  for (const lesson of ordered) {
    for (const [index, entry] of (lesson.related ?? []).entries()) {
      const where = `${lesson.id} related[${index}]`
      if (entry?.lesson !== undefined) {
        if (entry.lesson === lesson.id) report(where, 'points at the lesson itself')
        else if (!listedIds.has(entry.lesson)) report(where, `there is no lesson called "${entry.lesson}"`)
      }
      if (entry?.module !== undefined && !moduleIds.has(entry.module)) report(where, `there is no module called "${entry.module}"`)
    }
  }

  // A growth rate is named with its notation, so a lesson may name one only
  // once the notation has been taught.
  const namesGrowth = (lesson) =>
    lesson.complexity?.time?.growth !== undefined ||
    lesson.complexity?.space?.growth !== undefined ||
    asList(lesson.interview).some((question) => question?.answer !== undefined)
  const notationAt = ordered.findIndex((lesson) => (lesson.terms ?? []).some((entry) => NOTATION_TERM.test(String(entry?.term ?? ''))))
  ordered.forEach((lesson, position) => {
    if (namesGrowth(lesson) && (notationAt === -1 || position < notationAt)) {
      report(lesson.id, 'names a growth rate (in its complexity or an interview answer), but no lesson up to this one teaches "Big O"')
    }
  })

  // A word is taught once, and never used before the lesson that teaches it.
  const taughtIn = new Map()
  for (const lesson of ordered) {
    for (const entry of lesson.terms ?? []) {
      const term = String(entry?.term ?? '').toLowerCase()
      if (!term) continue
      if (taughtIn.has(term)) report(lesson.id, `teaches "${entry.term}", which "${taughtIn.get(term)}" already taught`)
      else taughtIn.set(term, lesson.id)
    }
  }
  ordered.forEach((lesson, position) => {
    // What points forward to later lessons is allowed to name them.
    const { related, ...rest } = lesson
    const words = proseOf(rest).map(plainText)

    for (const later of ordered.slice(position + 1)) {
      for (const entry of later.terms ?? []) {
        if (taughtIn.get(String(entry?.term ?? '').toLowerCase()) !== later.id) continue
        const pattern = termPattern(entry.term)
        const found = words.find((text) => pattern.test(text))
        if (found) {
          const at = found.search(pattern)
          const excerpt = found.slice(Math.max(0, at - 30), at + entry.term.length + 30).trim()
          report(lesson.id, `uses "${entry.term}" before "${later.id}" teaches it: "...${excerpt}..."`)
        }
      }
    }
  })

  return problems
}

/** Ids of questions that span several topics start with this, which no lesson id does. */
export const CROSS_TOPIC_PREFIX = 'cross-'

/**
 * Checks the interview questions that span several topics
 * (src/content/interview/crossTopic.js), against the curriculum.
 *
 *   questions  the list of questions
 *   modules    the curriculum's modules
 *   lessons    every lesson file found, as for validateCurriculum
 *
 * Each question is complete for its type, as a lesson's questions are; names
 * two or more topics that have lessons, in teaching order; has an id that
 * starts with "cross-" and is used nowhere else; and uses no word before the
 * lesson that teaches it. A question may use every word taught up to the last
 * lesson of the latest topic it names, and no word taught after that.
 */
export function validateCrossTopic(questions, { modules, lessons }) {
  const problems = []
  const report = (where, message) => problems.push(`${where}: ${message}`)
  const checks = makeCheckers(report)
  if (!Array.isArray(questions)) return ['questions: is not a list']

  const files = new Map(lessons.map((file) => [file.id, file.lesson]))
  const ordered = modules.flatMap((module) => module.lessons.map((entry) => files.get(entry.id))).filter(isRecord)
  const position = new Map(ordered.map((lesson, index) => [lesson.id, index]))
  const lastLessonOf = new Map(
    modules.filter((module) => module.lessons.length > 0).map((module) => [module.id, position.get(module.lessons.at(-1).id)]),
  )
  const moduleOrder = modules.map((module) => module.id)

  const taken = new Set(ordered.flatMap((lesson) => [lesson.interview, lesson.exercises, lesson.quiz].flatMap((items) => (Array.isArray(items) ? items.map((item) => item?.id) : []))))
  const taughtIn = new Map()
  for (const lesson of ordered) {
    for (const entry of lesson.terms ?? []) {
      const term = String(entry?.term ?? '').toLowerCase()
      if (term && !taughtIn.has(term)) taughtIn.set(term, { lesson: lesson.id, term: entry.term })
    }
  }

  questions.forEach((question, index) => {
    const where = `cross-topic[${index}]${isRecord(question) && isText(question.id) ? ` (${question.id})` : ''}`
    if (!isRecord(question)) return report(where, 'is not a question')

    if (typeof question.id !== 'string' || !ID.test(question.id) || !question.id.startsWith(CROSS_TOPIC_PREFIX)) {
      report(`${where}.id`, `must be an id that starts with "${CROSS_TOPIC_PREFIX}"`)
    } else if (taken.has(question.id)) {
      report(`${where}.id`, 'is already used')
    } else {
      taken.add(question.id)
    }

    const topics = question.topics
    if (!Array.isArray(topics) || topics.length < 2) return report(`${where}.topics`, 'must name at least two topics')
    for (const topic of topics) {
      if (!lastLessonOf.has(topic)) report(`${where}.topics`, `"${topic}" is not a topic with lessons`)
    }
    if (new Set(topics).size !== topics.length) report(`${where}.topics`, 'names a topic twice')
    const inOrder = [...topics].sort((a, b) => moduleOrder.indexOf(a) - moduleOrder.indexOf(b))
    if (inOrder.join() !== topics.join()) report(`${where}.topics`, 'must be in teaching order')

    interviewQuestion(question, where, checks)

    // Words: everything taught after the latest topic's last lesson is still to come.
    const reach = Math.max(...topics.map((topic) => lastLessonOf.get(topic) ?? -1))
    if (reach < 0) return
    const words = proseOf(question).map(plainText)
    for (const { lesson, term } of taughtIn.values()) {
      if (position.get(lesson) <= reach) continue
      const pattern = termPattern(term)
      const found = words.find((line) => pattern.test(line))
      if (found) report(where, `uses "${term}", which "${lesson}" teaches after its topics`)
    }
    if (question.answer !== undefined) {
      const notation = ordered.findIndex((lesson) => (lesson.terms ?? []).some((entry) => NOTATION_TERM.test(String(entry?.term ?? ''))))
      if (notation === -1 || notation > reach) report(`${where}.answer`, 'names a growth rate before "Big O" is taught')
    }
  })

  return problems
}
