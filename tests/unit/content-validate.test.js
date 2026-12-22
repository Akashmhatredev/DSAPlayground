// The validator itself: a complete lesson passes, and each rule catches the
// fault it is there to catch. The lesson used is the stand-in from fixtures.
import { describe, expect, it } from 'vitest'
import { syntaxProblem, termPattern, validateCurriculum, validateLesson } from '@/content/validate'
import { modules as fixtureModules } from './fixtures/curriculum'
import { fixtureLesson } from './fixtures/lesson'

const figures = ['labelled-boxes']
const visualizers = ['sum-loop']

/** A fresh copy of the complete lesson, changed by `change`, then validated. */
function problemsAfter(change) {
  const lesson = structuredClone(fixtureLesson)
  change(lesson)
  return validateLesson(lesson, { figures, visualizers })
}

// The stand-in lesson's quiz has one question of each kind, in this order.
const [CHOICE, OUTPUT, BUG, BLANK_QUESTION, ORDER] = [0, 1, 2, 3, 4]

describe('validateLesson: a complete lesson', () => {
  it('has no problems', () => {
    expect(validateLesson(fixtureLesson, { figures, visualizers })).toEqual([])
  })

  it('has a quiz with one question of each kind, so every kind is checked below', () => {
    expect(fixtureLesson.quiz.map((question) => question.type)).toEqual(['choice', 'output', 'bug', 'blank', 'order'])
  })

  it('is not changed by being checked', () => {
    const before = JSON.stringify(fixtureLesson)

    validateLesson(fixtureLesson, { figures, visualizers })

    expect(JSON.stringify(fixtureLesson)).toBe(before)
  })

  it('skips the figure and visualizer checks when it is not told which exist', () => {
    const lesson = structuredClone(fixtureLesson)
    lesson.figures[0].figure = 'a-figure-nobody-drew'
    lesson.demo.visualizer = 'a-visualizer-nobody-built'

    expect(validateLesson(lesson)).toEqual([])
  })

  it('says so plainly when it is not given a lesson at all', () => {
    expect(validateLesson(null)).toEqual(['lesson: is not an object'])
    expect(validateLesson('a lesson')).toEqual(['lesson: is not an object'])
  })
})

describe('validateLesson: each rule', () => {
  it.each([
    // --- identity
    ['an id that is not an id', (l) => (l.id = 'Arrays Intro'), 'id: is not an id'],
    ['a missing module', (l) => delete l.module, 'module: is not a module id'],
    ['a missing title', (l) => delete l.title, 'title: is missing or empty'],
    ['a title that is too long', (l) => (l.title = 'A'.repeat(71)), 'title: is longer than 70 characters'],
    ['a summary that is too short', (l) => (l.summary = 'Too short.'), 'summary: is too short'],
    ['a summary that is not a sentence', (l) => (l.summary = l.summary.replace(/\.$/, '')), 'summary: does not end like a sentence'],
    ['a misspelt part', (l) => (l.mistake = []), 'mistake: is not a part of a lesson'],

    // --- every reading part is required
    ...['intro', 'why', 'analogy', 'beginner', 'technical'].map((part) => [
      `a missing "${part}"`,
      (l) => delete l[part],
      `${part}: is missing or is not a list`,
    ]),
    ...['intro', 'why', 'analogy', 'beginner', 'technical'].map((part) => [
      `a "${part}" that is too thin`,
      (l) => (l[part] = ['Only a few words here.']),
      `${part}: is too thin`,
    ]),
    ['a missing walkthrough', (l) => delete l.walkthrough, 'walkthrough: is missing'],
    ['missing complexity', (l) => delete l.complexity, 'complexity: is missing'],
    ['missing time complexity', (l) => delete l.complexity.time, 'complexity.time: is missing'],
    ['missing space complexity', (l) => delete l.complexity.space, 'complexity.space: is missing'],
    ['a missing worst case', (l) => delete l.complexity.time.worst, 'complexity.time.worst: is missing or empty'],
    ['a missing reason for the time', (l) => (l.complexity.time.why = []), 'complexity.time.why: needs at least 1'],
    ['missing pros and cons', (l) => delete l.prosCons, 'prosCons: is missing'],
    ['only one advantage', (l) => (l.prosCons.pros = l.prosCons.pros.slice(0, 1)), 'prosCons.pros: needs at least 2'],
    ['no disadvantages', (l) => (l.prosCons.cons = []), 'prosCons.cons: needs at least 2'],
    ['only one mistake', (l) => (l.mistakes = l.mistakes.slice(0, 1)), 'mistakes: needs at least 2'],
    ['only one application', (l) => (l.applications = l.applications.slice(0, 1)), 'applications: needs at least 2'],
    ['only one interview question', (l) => (l.interview = l.interview.slice(0, 1)), 'interview: needs at least 2'],
    ['no exercises', (l) => (l.exercises = []), 'exercises: needs at least 1'],
    ['too few takeaways', (l) => (l.takeaways = l.takeaways.slice(0, 2)), 'takeaways: needs at least 3'],
    ['nothing related', (l) => (l.related = []), 'related: needs at least 1'],
    ['no figures', (l) => (l.figures = []), 'figures: needs at least 1'],
    ['no new words', (l) => (l.terms = []), 'terms: needs at least 1'],

    // --- new words
    ['a term with no meaning', (l) => delete l.terms[0].meaning, 'terms[0].meaning: is missing or empty'],
    ['a term defined twice', (l) => l.terms.push({ ...l.terms[0] }), '"array" is defined twice'],
    [
      'a term that is never introduced in bold',
      (l) => l.terms.push({ term: 'element', meaning: 'One of the values held in an array.' }),
      '"element" is never introduced in bold',
    ],

    // --- text and blocks
    ['an unclosed bold marking', (l) => (l.intro[0] = `${l.intro[0]} **oops`), 'intro[0]: has ** without a matching **'],
    ['an unclosed code marking', (l) => (l.why[0] = `${l.why[0]} \`oops`), 'why[0]: has a backtick without a matching backtick'],
    ['a block of an unknown type', (l) => l.beginner.push({ type: 'video', src: 'x' }), '"video" is not a type of block'],
    ['a block that is neither text nor a block', (l) => l.beginner.push(42), 'is neither text nor a block'],
    ['a list with one item', (l) => l.beginner.push({ type: 'list', items: ['Alone.'] }), '.items: needs at least 2'],
    ['a callout of an unknown kind', (l) => (l.analogy[2].kind = 'shout'), '"shout" is not a kind of callout'],
    ['a table row of the wrong width', (l) => l.beginner[4].rows.push(['3']), 'does not have one cell for each column'],
    ['a figure nobody drew', (l) => (l.figures[0].figure = 'missing-figure'), 'there is no figure called "missing-figure"'],
    ['a figure block nobody drew', (l) => (l.beginner[6].figure = 'missing-figure'), 'there is no figure called "missing-figure"'],
    ['a figure without a caption', (l) => delete l.figures[0].caption, 'figures[0].caption: is missing or empty'],

    // --- code
    ['code in the text that does not parse', (l) => (l.beginner[1].code.javascript = 'const = 5'), 'beginner[1].code: does not parse'],
    ['code with no JavaScript', (l) => (l.beginner[1].code = { python: 'x = 1' }), 'beginner[1].code: is missing its javascript code'],
    ['walkthrough code that does not parse', (l) => (l.walkthrough.code.javascript = 'let let = 1'), 'walkthrough.code: does not parse'],
    ['a "works" sample that does not parse', (l) => (l.mistakes[0].right.javascript = 'if ('), 'mistakes[0].right: does not parse'],
    ['an exercise starter that does not parse', (l) => (l.exercises[0].starter.javascript = 'function ('), 'exercises[0].starter: does not parse'],
    ['a solution that does not parse', (l) => (l.exercises[0].solutions[0].code.javascript = 'return ('), 'solutions[0].code: does not parse'],

    // --- the walkthrough
    ['a walkthrough with too few steps', (l) => (l.walkthrough.steps = l.walkthrough.steps.slice(0, 2)), 'walkthrough.steps: needs at least 3'],
    ['a step pointing past the end of the code', (l) => (l.walkthrough.steps[0].lines = [99]), 'line 99 is past the end of the code'],
    ['a step with its lines the wrong way round', (l) => (l.walkthrough.steps[0].lines = [3, 1]), 'must be [line] or [first line, last line]'],
    ['a line of code that is never explained', (l) => (l.walkthrough.steps[1].lines = [1]), 'line 2 of the code is never explained'],
    ['a step with no explanation', (l) => delete l.walkthrough.steps[0].text, 'walkthrough.steps[0].text: is missing or empty'],
    ['output that is not lines of text', (l) => (l.walkthrough.output = [3, 5]), 'walkthrough.output[0]: is not a line of text'],

    // --- interview questions
    ['a question id that does not start with the lesson id', (l) => (l.interview[0].id = 'index-question'), 'must start with "arrays-intro-"'],
    ['a question of an unknown type', (l) => (l.interview[0].type = 'riddle'), '"riddle" is not a type of question'],
    ['a question of an unknown level', (l) => (l.interview[0].level = 'easy'), '"easy" is not a level'],
    ['a question without what the interviewer expects', (l) => delete l.interview[0].expects, 'interview[0].expects: is missing or empty'],
    ['a question without hints', (l) => (l.interview[0].hints = []), 'interview[0].hints: needs at least 2'],
    ['a question with a single hint', (l) => (l.interview[0].hints = l.interview[0].hints.slice(0, 1)), 'interview[0].hints: needs at least 2, has 1'],
    ['a question without follow-ups', (l) => (l.interview[0].followUps = []), 'interview[0].followUps: needs at least 1'],
    ['a question without its list of alternatives', (l) => delete l.interview[0].alternatives, 'interview[0].alternatives: is missing'],
    ['a coding question without code', (l) => delete l.interview[1].code, 'interview[1].code: is missing its javascript code'],
    ['a coding question without its cost', (l) => delete l.interview[1].complexity, 'interview[1].complexity: is missing'],
    ['an output question without the code that prints', (l) => (l.interview[0].type = 'output'), 'interview[0].snippet: is missing its javascript code'],
    ['a question of a type that was renamed', (l) => (l.interview[0].type = 'trace'), '"trace" is not a type of question'],
    ['a coding question with no alternatives', (l) => (l.interview[1].alternatives = []), 'interview[1].alternatives: needs at least 1'],
    ['a scenario question without its cost', (l) => (l.interview[0].type = 'scenario'), 'interview[0].complexity: is missing'],
    ['a coding question that cannot be run', (l) => delete l.interview[1].run, 'interview[1].run: is missing: a coding question needs a starter and tests'],
    ['a coding question of an unknown run kind', (l) => (l.interview[1].run.kind = 'steps'), 'interview[1].run.kind: must be program or function'],
    ['a coding question with one test', (l) => (l.interview[1].run.tests = l.interview[1].run.tests.slice(0, 1)), 'interview[1].run.tests: needs at least 2'],
    ['a coding question whose test sets the wrong values', (l) => (l.interview[1].run.tests[0].given = { other: 1 }), 'interview[1].run.tests[0].given: must set exactly the values named'],
    ['a coding question without a starter', (l) => delete l.interview[1].run.starter, 'interview[1].run.starter: is missing its javascript code'],
    ['a run on a question that is not coding', (l) => (l.interview[0].run = l.interview[1].run), 'interview[0].run: only a coding question is run against tests'],
    ['an answer on a question that is not about cost', (l) => (l.interview[0].answer = { time: 'linear' }), 'interview[0].answer: only a complexity question names its answer'],
    ['a complexity answer that names no growth rate', (l) => Object.assign(l.interview[0], { type: 'complexity', complexity: { time: 'One step.', space: 'Nothing extra.' }, answer: {} }), 'interview[0].answer: must name the growth rate of the time, the space, or both'],
    ['a complexity answer that is not a growth rate', (l) => Object.assign(l.interview[0], { type: 'complexity', complexity: { time: 'One step.', space: 'Nothing extra.' }, answer: { time: 'O(1)' } }), 'interview[0].answer.time: must be one of the growth rates'],
    ['a complexity answer about something else', (l) => Object.assign(l.interview[0], { type: 'complexity', complexity: { time: 'One step.', space: 'Nothing extra.' }, answer: { memory: 'constant' } }), 'interview[0].answer.memory: is not time or space'],

    // --- exercises
    ['an exercise of an unknown kind', (l) => (l.exercises[0].kind = 'essay'), '"essay" is not a kind of exercise'],
    ['an exercise without hints', (l) => (l.exercises[0].hints = []), 'exercises[0].hints: needs at least 1'],
    ['an exercise without a solution', (l) => (l.exercises[0].solutions = []), 'exercises[0].solutions: needs at least 1'],
    ['a solution without an explanation', (l) => delete l.exercises[0].solutions[0].explanation, 'solutions[0].explanation: is missing or empty'],
    ['a solution without its cost', (l) => delete l.exercises[0].solutions[0].complexity, 'solutions[0].complexity: is missing'],
    ['a function exercise with too few tests', (l) => (l.exercises[0].tests = l.exercises[0].tests.slice(0, 2)), 'exercises[0].tests: needs at least 3'],
    ['a function exercise with no function name', (l) => delete l.exercises[0].functionName, 'functionName: is not a name a function can have'],
    ['a function test without its arguments', (l) => delete l.exercises[0].tests[0].args, 'tests[0].args: must be the list of arguments'],
    ['a function test without its expected result', (l) => delete l.exercises[0].tests[0].returns, 'tests[0].returns: is missing'],
    ['a program exercise that does not say what is given', (l) => delete l.exercises[1].given, 'exercises[1].given: must list the names'],
    ['a program test that sets the wrong values', (l) => (l.exercises[1].tests[0].given = { other: 1 }), 'tests[0].given: must set exactly the values named'],
    ['a program test without expected output', (l) => delete l.exercises[1].tests[0].prints, 'tests[0].prints: must list the lines'],
    ['a program exercise with one test', (l) => (l.exercises[1].tests = l.exercises[1].tests.slice(0, 1)), 'exercises[1].tests: needs at least 2'],
    ['a paper exercise whose solution has no steps', (l) => delete l.exercises[2].solutions[0].steps, 'solutions[0].steps: is missing or is not a list'],
    ['an example without its output', (l) => delete l.exercises[0].examples[0].output, 'examples[0]: needs an input and an output'],

    // --- the demonstration and the experiment
    ['a missing demonstration', (l) => delete l.demo, 'demo: is missing'],
    ['a demonstration with no visualizer', (l) => delete l.demo.visualizer, 'demo.visualizer: is missing'],
    ['a demonstration of a visualizer nobody built', (l) => (l.demo.visualizer = 'bubble-sort'), 'demo.visualizer: there is no visualizer called "bubble-sort"'],
    ['a demonstration with no input', (l) => delete l.demo.input, 'demo.input: must give the input'],
    ['a demonstration with no introduction', (l) => delete l.demo.intro, 'demo.intro: is missing or empty'],
    ['a missing experiment', (l) => delete l.experiment, 'experiment: is missing'],
    ['an experiment on a visualizer nobody built', (l) => (l.experiment.visualizer = 'quick-sort'), 'experiment.visualizer: there is no visualizer called "quick-sort"'],
    ['an experiment with no introduction', (l) => (l.experiment.intro = 'Try it.'), 'experiment.intro: is too short'],
    ['an experiment with too few things to try', (l) => (l.experiment.tasks = l.experiment.tasks.slice(0, 2)), 'experiment.tasks: needs at least 3'],
    ['an experiment whose starting input is not a set of named values', (l) => (l.experiment.input = [3, 5]), 'experiment.input: must be the input the experiment starts on'],

    // --- growth rates
    ['a growth rate for time that is one name, not one for each case', (l) => (l.complexity.time.growth = 'linear'), 'complexity.time.growth: must name a growth rate for best, average and worst'],
    ['a growth rate missing for one case', (l) => (l.complexity.time.growth = { best: 'constant', worst: 'linear' }), 'complexity.time.growth.average: must be one of the growth rates'],
    ['a growth rate that does not exist', (l) => (l.complexity.time.growth = { best: 'constant', average: 'cubic', worst: 'linear' }), 'complexity.time.growth.average: must be one of the growth rates: constant, logarithmic'],
    ['a growth rate for memory that does not exist', (l) => (l.complexity.space.growth = 'tiny'), 'complexity.space.growth: must be one of the growth rates'],
    ['a growth rate written as notation', (l) => (l.complexity.space.growth = 'O(1)'), 'complexity.space.growth: must be one of the growth rates'],

    // --- the quiz
    ['a missing quiz', (l) => delete l.quiz, 'quiz: is missing or is not a list'],
    ['a quiz with too few questions', (l) => (l.quiz = l.quiz.slice(0, 4)), 'quiz: needs at least 5'],
    [
      'a quiz with too few kinds of question',
      (l) => (l.quiz = [0, 1, 2, 3, 4].map((n) => ({ ...l.quiz[n % 2], id: `arrays-intro-quiz-${n}` }))),
      'quiz: needs at least 3 kinds of question, has 2',
    ],
    ['a quiz question whose id does not start with the lesson id', (l) => (l.quiz[CHOICE].id = 'first-index'), 'quiz[0].id: must start with "arrays-intro-"'],
    ['a quiz question of an unknown type', (l) => (l.quiz[CHOICE].type = 'essay'), '"essay" is not a type of quiz question'],
    ['a quiz question with no question', (l) => delete l.quiz[OUTPUT].question, 'quiz[1].question: is missing or empty'],
    ['a quiz answer with no explanation', (l) => delete l.quiz[OUTPUT].why, 'quiz[1].why: is missing or empty'],

    ['a choice with only two options', (l) => l.quiz[CHOICE].options.pop(), 'quiz[0].options: needs at least 3'],
    ['a choice with no correct option', (l) => delete l.quiz[CHOICE].options[0].correct, 'must have exactly one correct option, has 0'],
    ['a choice with two correct options', (l) => (l.quiz[CHOICE].options[1].correct = true), 'must have exactly one correct option, has 2'],
    ['a wrong option that does not say why it is wrong', (l) => delete l.quiz[CHOICE].options[1].why, 'quiz[0].options[1].why: is missing or empty'],
    ['the right option not saying why it is right', (l) => (l.quiz[CHOICE].options[0].why = 'Yes.'), 'quiz[0].options[0].why: is too short'],

    ['an output question whose code does not parse', (l) => (l.quiz[OUTPUT].code.javascript = 'console.log('), 'quiz[1].code: does not parse'],
    ['an output question with no expected output', (l) => delete l.quiz[OUTPUT].answer, 'quiz[1].answer: is missing or is not a list'],
    ['expected output that is not lines of text', (l) => (l.quiz[OUTPUT].answer = [9, 3]), 'quiz[1].answer[0]: is not a line of text'],

    ['a bug question pointing at a line that does not exist', (l) => (l.quiz[BUG].line = 9), 'quiz[2].line: must be the number of the line'],
    ['a bug question with no line', (l) => delete l.quiz[BUG].line, 'quiz[2].line: must be the number of the line'],
    ['a bug question with no fixed code', (l) => delete l.quiz[BUG].fixed, 'quiz[2].fixed: is missing its javascript code'],
    ['a fix that is the same as the bug', (l) => (l.quiz[BUG].fixed = structuredClone(l.quiz[BUG].code)), 'quiz[2].fixed: must differ from the code on line 2 and nowhere else'],
    [
      'a fix that changes some other line as well',
      (l) => (l.quiz[BUG].fixed.javascript = l.quiz[BUG].fixed.javascript.replace('[7, 3, 9]', '[7, 3, 8]')),
      'quiz[2].fixed: must differ from the code on line 2 and nowhere else',
    ],
    ['a bug question that does not say what the fix prints', (l) => delete l.quiz[BUG].fixedPrints, 'quiz[2].fixedPrints: is missing or is not a list'],
    [
      'a bug in plain steps with too few steps',
      (l) => Object.assign(l.quiz[BUG], { steps: ['Do this first.', 'Then do this.'], code: undefined, fixed: undefined }),
      'quiz[2].steps: needs at least 3',
    ],

    ['a blank question with no blank', (l) => (l.quiz[BLANK_QUESTION].code.javascript = 'console.log(1)\n'), 'quiz[3].code: must contain ___ exactly once'],
    ['a blank question with two blanks', (l) => (l.quiz[BLANK_QUESTION].code.javascript = 'console.log(___ + ___)\n'), 'quiz[3].code: must contain ___ exactly once'],
    ['a blank question with no accepted answer', (l) => (l.quiz[BLANK_QUESTION].answers = []), 'quiz[3].answers: needs at least 1'],
    ['an accepted answer that does not make working code', (l) => l.quiz[BLANK_QUESTION].answers.push(']['), 'quiz[3].answers[1]: does not make code that parses'],
    ['a blank question that does not say what is printed', (l) => delete l.quiz[BLANK_QUESTION].prints, 'quiz[3].prints: is missing or is not a list'],

    ['an order question with two steps', (l) => l.quiz[ORDER].steps.pop(), 'quiz[4].steps: needs at least 3'],
    ['an order question with the same step twice', (l) => (l.quiz[ORDER].steps[2] = l.quiz[ORDER].steps[0]), 'has the same step twice'],

    // --- related
    ['a reference that names nothing', (l) => (l.related[0] = { why: 'Because it comes next in the order.' }), 'must name exactly one of `lesson` or `module`'],
    ['a reference that names two things', (l) => (l.related[0].module = 'arrays'), 'must name exactly one of `lesson` or `module`'],
    ['a reference with no reason', (l) => delete l.related[0].why, 'related[0].why: is missing or empty'],
  ])('catches %s', (label, change, expected) => {
    const problems = problemsAfter(change)

    expect(problems.join('\n')).toContain(expected)
  })

  it('accepts a false starter that is still valid code: that is what the content tests are for', () => {
    // Whether code gives the right answer is checked by running it, not here.
    expect(problemsAfter((l) => (l.exercises[0].solutions[0].code.javascript = 'function firstOf() { return 0 }'))).toEqual([])
  })

  it('accepts a bug question about steps written in plain words, with no code at all', () => {
    const problems = problemsAfter((l) => {
      l.quiz[BUG] = {
        id: 'arrays-intro-quiz-steps',
        type: 'bug',
        question: 'One of these steps for reading the last value is wrong. Which one?',
        steps: ['Find the length of the array.', 'Add one to the length.', 'Read the value at that index.'],
        line: 2,
        why: 'The last index is one less than the length, not one more, because counting starts at 0.',
      }
    })

    expect(problems).toEqual([])
  })

  it('accepts several answers to a blank, as long as each one makes working code', () => {
    expect(problemsAfter((l) => l.quiz[BLANK_QUESTION].answers.push('1 - 1'))).toEqual([])
  })
})

describe('syntaxProblem', () => {
  it('finds nothing wrong with code that parses, even if running it would fail', () => {
    expect(syntaxProblem('const a = 1\nconsole.log(a)')).toBeNull()
    expect(syntaxProblem('lives = 2')).toBeNull()
    expect(syntaxProblem('undefinedThing()')).toBeNull()
  })

  it('reports code that does not parse', () => {
    expect(syntaxProblem('const = 5')).toEqual(expect.any(String))
    expect(syntaxProblem('if (')).toEqual(expect.any(String))
  })

  it('does not run the code it checks', () => {
    globalThis.codeWasRun = false

    syntaxProblem('globalThis.codeWasRun = true')

    expect(globalThis.codeWasRun).toBe(false)
    delete globalThis.codeWasRun
  })
})

describe('termPattern', () => {
  it.each(['a loop here', 'Loops repeat', 'it looped twice', 'while looping', 'the loop.', '(loop)'])('finds the term in "%s"', (text) => {
    expect(termPattern('loop').test(text)).toBe(true)
  })

  it.each(['a loophole', 'schloop', 'loop-the-loop', 'in-loop'])('does not find it inside another word: "%s"', (text) => {
    expect(termPattern('loop').test(text)).toBe(false)
  })

  it('finds a term of several words as a phrase only', () => {
    expect(termPattern('function call').test('a function call is made')).toBe(true)
    expect(termPattern('function call').test('they call it a function')).toBe(false)
  })

  it('treats signs in a term as plain characters', () => {
    expect(termPattern('c++').test('written in c++ today')).toBe(true)
  })
})

describe('validateCurriculum', () => {
  // Two lessons in one topic, in order, built from the complete lesson.
  const second = (changes = {}) => ({
    ...structuredClone(fixtureLesson),
    id: 'array-reading',
    title: 'Reading and changing items',
    terms: [{ term: 'element', meaning: 'One of the values held in an array.' }],
    interview: fixtureLesson.interview.map((question) => ({ ...question, id: question.id.replace('arrays-intro', 'array-reading') })),
    exercises: fixtureLesson.exercises.map((exercise) => ({ ...exercise, id: exercise.id.replace('arrays-intro', 'array-reading') })),
    quiz: fixtureLesson.quiz.map((question) => ({ ...question, id: question.id.replace('arrays-intro', 'array-reading') })),
    related: [{ lesson: 'arrays-intro', why: 'Where arrays were first introduced.' }],
    ...changes,
  })
  const modules = [
    {
      id: 'arrays',
      title: 'Arrays',
      lessons: [
        { id: 'arrays-intro', title: 'What is an array?' },
        { id: 'array-reading', title: 'Reading and changing items' },
      ],
    },
    { id: 'searching', title: 'Searching', lessons: [] },
  ]
  const file = (lesson, module = 'arrays') => ({ module, id: lesson.id, lesson })
  const check = (lessons, withModules = modules) => validateCurriculum({ modules: withModules, lessons })

  it('finds nothing wrong when the files and the curriculum agree', () => {
    expect(check([file(fixtureLesson), file(second())])).toEqual([])
  })

  it('works with the stand-in curriculum the other tests use', () => {
    // Its first lesson is the complete lesson; the others have no files, and that is reported.
    const problems = validateCurriculum({ modules: fixtureModules, lessons: [file(fixtureLesson)] })

    expect(problems.filter((problem) => problem.startsWith('arrays-intro'))).toEqual([])
    expect(problems).toContain('array-reading: is in the curriculum but has no file at lessons/arrays/array-reading.js')
  })

  it('catches a lesson that is in the curriculum but has no file', () => {
    expect(check([file(fixtureLesson)]).join('\n')).toContain(
      'array-reading: is in the curriculum but has no file at lessons/arrays/array-reading.js',
    )
  })

  it('catches a file that is not in the curriculum', () => {
    const stray = second({ id: 'array-extras', title: 'Extras' })

    expect(check([file(fixtureLesson), file(second()), file(stray)]).join('\n')).toContain(
      'array-extras: has a file but is not listed in the curriculum',
    )
  })

  it('catches a file in the wrong folder', () => {
    expect(check([file(fixtureLesson, 'strings'), file(second())]).join('\n')).toContain(
      'arrays-intro: is in the folder "strings" but the curriculum puts it in "arrays"',
    )
  })

  it('catches a file whose own id or module disagrees with where it is', () => {
    const problems = check([{ module: 'arrays', id: 'arrays-intro', lesson: { ...fixtureLesson, id: 'arrays', module: 'lists' } }, file(second())]).join('\n')

    expect(problems).toContain('arrays-intro: the file says its id is "arrays"')
    expect(problems).toContain('arrays-intro: the file says its module is "lists"')
  })

  it('catches a title that differs between the curriculum and the file', () => {
    expect(check([file({ ...fixtureLesson, title: 'Arrays, an introduction' }), file(second())]).join('\n')).toContain(
      'arrays-intro: is titled "Arrays, an introduction" in its file and "What is an array?" in the curriculum',
    )
  })

  it('catches a question or exercise id used in two lessons', () => {
    const clash = second()
    clash.interview[0].id = 'arrays-intro-index'

    expect(check([file(fixtureLesson), file(clash)]).join('\n')).toContain(
      'array-reading: the id "arrays-intro-index" is already used in "arrays-intro"',
    )
  })

  it('catches a quiz question id used in two lessons', () => {
    const clash = second()
    clash.quiz[0].id = 'arrays-intro-quiz-first'

    expect(check([file(fixtureLesson), file(clash)]).join('\n')).toContain(
      'array-reading: the id "arrays-intro-quiz-first" is already used in "arrays-intro"',
    )
  })

  it('finds a word used too early in a quiz question, an option or a thing to try', () => {
    for (const place of [
      (lesson) => (lesson.quiz[0].question = 'What is the index of the first element in an array?'),
      (lesson) => (lesson.quiz[0].options[1].why = 'Index 1 holds the second element, because counting starts at 0.'),
      (lesson) => (lesson.experiment.tasks[0] = 'Use an array with no element at all. What happens?'),
      (lesson) => (lesson.demo.intro = `${lesson.demo.intro} Each element is visited once.`),
    ]) {
      const early = structuredClone(fixtureLesson)
      place(early)

      expect(check([file(early), file(second())]).join('\n')).toContain('uses "element" before "array-reading" teaches it')
    }
  })

  it('catches a reference to a lesson that does not exist', () => {
    const lost = second({ related: [{ lesson: 'array-sorting', why: 'Putting an array in order.' }] })

    expect(check([file(fixtureLesson), file(lost)]).join('\n')).toContain(
      'array-reading related[0]: there is no lesson called "array-sorting"',
    )
  })

  it('catches a reference to a module that does not exist', () => {
    const lost = second({ related: [{ module: 'wizardry', why: 'Something that is not a topic.' }] })

    expect(check([file(fixtureLesson), file(lost)]).join('\n')).toContain(
      'array-reading related[0]: there is no module called "wizardry"',
    )
  })

  it('catches a lesson that lists itself as related', () => {
    const selfish = second({ related: [{ lesson: 'array-reading', why: 'This very lesson, again.' }] })

    expect(check([file(fixtureLesson), file(selfish)]).join('\n')).toContain(
      'array-reading related[0]: points at the lesson itself',
    )
  })

  it('catches a word taught twice', () => {
    const repeat = second({ terms: [{ term: 'Index', meaning: 'The number of a place in an array.' }] })

    expect(check([file(fixtureLesson), file(repeat)]).join('\n')).toContain(
      'array-reading: teaches "Index", which "arrays-intro" already taught',
    )
  })

  it('catches a word used before the lesson that teaches it', () => {
    const early = structuredClone(fixtureLesson)
    early.why.push('Each value in an array is one of its elements, and elements are numbered.')

    const problems = check([file(early), file(second())]).join('\n')

    expect(problems).toContain('arrays-intro: uses "element" before "array-reading" teaches it')
    expect(problems).toContain('one of its elements')
  })

  it('finds that word in a question, an exercise or a mistake too, not only in the reading parts', () => {
    for (const place of [
      (lesson) => (lesson.interview[0].question = 'What is the first element of an array?'),
      (lesson) => (lesson.exercises[0].hints[0] = 'Which element comes first?'),
      (lesson) => (lesson.mistakes[1].text = `${lesson.mistakes[1].text} There is no such element.`),
      (lesson) => (lesson.takeaways[0] = 'An array keeps its elements in order under one name.'),
    ]) {
      const early = structuredClone(fixtureLesson)
      place(early)

      expect(check([file(early), file(second())]).join('\n')).toContain('uses "element" before "array-reading" teaches it')
    }
  })

  it('lets a lesson name a later lesson where it points forward to it', () => {
    const pointing = structuredClone(fixtureLesson)
    pointing.related = [{ lesson: 'array-reading', why: 'Reading and changing each element of an array.' }]

    expect(check([file(pointing), file(second())])).toEqual([])
  })

  it('does not mind the same word in code, where it is not prose', () => {
    const coded = structuredClone(fixtureLesson)
    coded.walkthrough.code.javascript = coded.walkthrough.code.javascript.replace('scores', 'element')
    coded.walkthrough.steps[0].text = 'Create an array of three values and give it a name.'

    expect(check([file(coded), file(second())])).toEqual([])
  })

  describe('growth rates and the notation they are shown in', () => {
    const growth = { time: { best: 'constant', average: 'linear', worst: 'linear' }, space: 'constant' }
    const naming = (lesson) => {
      lesson.complexity.time.growth = growth.time
      lesson.complexity.space.growth = growth.space
      return lesson
    }
    const teachesNotation = (changes = {}) =>
      second({ terms: [{ term: 'Big O', meaning: 'A way of writing how fast a step count grows.' }], intro: ['**Big O** is a way of writing how fast the work grows, and this is a sentence long enough to be an introduction.'], ...changes })

    it('accepts a lesson that names growth rates and stays within the rules', () => {
      expect(validateLesson(naming(structuredClone(fixtureLesson)), { figures, visualizers })).toEqual([])
    })

    it('lets the lesson that teaches Big O name growth rates itself', () => {
      expect(check([file(fixtureLesson), file(naming(teachesNotation()))])).toEqual([])
    })

    it('lets every lesson after it name them too', () => {
      const third = naming(second({ id: 'array-inserting', title: 'Adding and removing items', terms: [] }))
      for (const part of ['interview', 'exercises', 'quiz']) third[part] = third[part].map((item) => ({ ...item, id: item.id.replace('array-reading', 'array-inserting') }))
      const three = [{ ...modules[0], lessons: [...modules[0].lessons, { id: 'array-inserting', title: 'Adding and removing items' }] }, modules[1]]

      expect(check([file(fixtureLesson), file(teachesNotation()), file(third)], three)).toEqual([])
    })

    it('catches a lesson that names a growth rate before Big O has been taught', () => {
      expect(check([file(naming(structuredClone(fixtureLesson))), file(teachesNotation())])).toContain(
        'arrays-intro: names a growth rate (in its complexity or an interview answer), but no lesson up to this one teaches "Big O"',
      )
    })

    it('catches it when only the memory, or only the time, is named', () => {
      const memoryOnly = structuredClone(fixtureLesson)
      memoryOnly.complexity.space.growth = 'constant'
      const timeOnly = structuredClone(fixtureLesson)
      timeOnly.complexity.time.growth = growth.time

      for (const early of [memoryOnly, timeOnly]) {
        expect(check([file(early), file(teachesNotation())]).join('\n')).toContain('arrays-intro: names a growth rate')
      }
    })

    it('catches growth rates named when no lesson teaches Big O at all', () => {
      expect(check([file(fixtureLesson), file(naming(second()))])).toContain(
        'array-reading: names a growth rate (in its complexity or an interview answer), but no lesson up to this one teaches "Big O"',
      )
    })

    it('is not fooled by a term that merely contains the words', () => {
      const near = teachesNotation({ terms: [{ term: 'Big Omega', meaning: 'A floor under a step count.' }], intro: ['**Big Omega** is a floor under the work, and this is a sentence long enough to be an introduction.'] })

      expect(check([file(fixtureLesson), file(naming(near))]).join('\n')).toContain('array-reading: names a growth rate')
    })
  })

  it('lets a later lesson use every word the earlier lessons taught', () => {
    const later = second()
    later.intro.push('Every array has an index for each place, and the first index is 0.')

    expect(check([file(fixtureLesson), file(later)])).toEqual([])
  })
})
