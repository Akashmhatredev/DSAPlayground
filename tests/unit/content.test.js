// Every lesson in the curriculum, checked for real: the format rules, the
// references between lessons, and the code. Code samples are run, printed
// output is compared with what the lesson says is printed, every exercise
// solution must pass every test, and every starter must fail at least one.
import { describe, expect, it } from 'vitest'
import { lessonFigureKeys } from '@/components/figures/lessonFigures'
import { modules } from '@/content/curriculum'
import { lessonCatalog } from '@/content/lessons'
import { pickCode, readingMinutes, wordCount } from '@/content/schema'
import { BLANK, validateCurriculum, validateLesson } from '@/content/validate'
import { checkAnswer, startingOrder } from '@/quiz/check'
import { countingProgram } from '@/visualizers/counting'
import { inputProblem } from '@/visualizers/inputs'
import { isExplorer, loadVisualizer, visualizerIds } from '@/visualizers/registry'
import { SORTS } from '@/visualizers/sorts'
import { growthById } from '@/utils/growth'
import { runExerciseTests, runProgram } from './content/runner'

const files = import.meta.glob('/src/content/lessons/*/*.js', { eager: true, import: 'default' })
const sources = import.meta.glob('/src/content/lessons/*/*.js', { eager: true, query: '?raw', import: 'default' })

const lessons = Object.entries(files).map(([path, lesson]) => {
  const [, module, id] = path.match(/lessons\/([^/]+)\/([^/]+)\.js$/)
  return { module, id, lesson, path }
})
const byId = new Map(lessons.map((file) => [file.id, file.lesson]))
const inOrder = lessonCatalog.map((entry) => byId.get(entry.id)).filter(Boolean)

/** Every block of a given type anywhere in a lesson. */
function blocksOf(part, type, found = []) {
  if (Array.isArray(part)) part.forEach((item) => blocksOf(item, type, found))
  else if (typeof part === 'object' && part !== null) {
    if (part.type === type) found.push(part)
    Object.values(part).forEach((value) => blocksOf(value, type, found))
  }
  return found
}

describe('the lessons as a whole', () => {
  it('finds the lesson files', () => {
    expect(lessons.length).toBeGreaterThan(0)
    expect(lessons.length).toBe(lessonCatalog.length)
  })

  it('agrees with the curriculum, and no lesson breaks a rule that spans lessons', () => {
    expect(validateCurriculum({ modules, lessons })).toEqual([])
  })

  it('keeps lesson files as pure data: no imports', () => {
    for (const [path, source] of Object.entries(sources)) expect(source, path).not.toMatch(/^\s*import\s/m)
  })

  it('teaches the programming foundations in six lessons, in this order', () => {
    expect(modules.find((module) => module.id === 'foundations').lessons.map((lesson) => lesson.id)).toEqual([
      'what-is-an-algorithm',
      'variables-and-values',
      'conditions',
      'loops',
      'functions',
      'tracing-code',
    ])
  })

  it('teaches time and space complexity in six lessons, in this order', () => {
    expect(modules.find((module) => module.id === 'complexity').lessons.map((lesson) => lesson.id)).toEqual([
      'counting-steps',
      'big-o-notation',
      'common-growth-rates',
      'best-average-worst',
      'space-complexity',
      'analyzing-code',
    ])
  })

  it('teaches arrays in six lessons and strings in three, in this order', () => {
    const order = (id) => modules.find((module) => module.id === id).lessons.map((lesson) => lesson.id)

    expect(order('arrays')).toEqual(['arrays-intro', 'array-access-and-update', 'array-insert-and-delete', 'array-traversal', 'dynamic-arrays', 'two-dimensional-arrays'])
    expect(order('strings')).toEqual(['strings-intro', 'string-operations', 'building-strings'])
  })

  it('teaches searching in two lessons and sorting in seven, in this order', () => {
    const order = (id) => modules.find((module) => module.id === id).lessons.map((lesson) => lesson.id)

    expect(order('searching')).toEqual(['linear-search', 'binary-search'])
    expect(order('sorting')).toEqual(['bubble-sort', 'selection-sort', 'insertion-sort', 'merge-sort', 'quick-sort', 'counting-sort', 'choosing-a-sort'])
  })

  it('teaches recursion in five lessons and backtracking in four, in this order', () => {
    const order = (id) => modules.find((module) => module.id === id).lessons.map((lesson) => lesson.id)

    expect(order('recursion')).toEqual(['recursion-intro', 'base-case-and-recursive-case', 'the-call-stack', 'recursion-trees', 'recursion-vs-loops'])
    expect(order('backtracking')).toEqual(['backtracking-intro', 'subsets', 'permutations', 'n-queens'])
  })

  it('teaches linked lists, stacks and queues, hashing and the array patterns in this order', () => {
    const order = (id) => modules.find((module) => module.id === id).lessons.map((lesson) => lesson.id)

    expect(order('linked-lists')).toEqual(['linked-lists-intro', 'singly-linked-list-operations', 'doubly-linked-lists', 'reversing-a-linked-list', 'fast-and-slow-pointers'])
    expect(order('stacks-and-queues')).toEqual(['stacks', 'stack-applications', 'queues', 'circular-queues-and-deques'])
    expect(order('hashing')).toEqual([
      'hashing-intro',
      'hash-functions',
      'collisions-chaining',
      'collisions-open-addressing',
      'load-factor-and-resizing',
      'maps-and-sets-in-javascript',
      'hashing-patterns',
    ])
    expect(order('two-pointers')).toEqual(['two-pointers-opposite-ends', 'two-pointers-same-direction'])
    expect(order('sliding-window')).toEqual(['sliding-window-fixed', 'sliding-window-variable'])
    expect(order('prefix-sums')).toEqual(['prefix-sums-intro'])
    expect(order('binary-search-patterns')).toEqual(['binary-search-variations', 'searching-on-the-answer'])
    // The array patterns come before backtracking, which teaches words they must not use.
    const ids = inOrder.map((lesson) => lesson.id)
    expect(ids.indexOf('searching-on-the-answer')).toBeLessThan(ids.indexOf('backtracking-intro'))
  })

  it('teaches trees, binary search trees, heaps and tries in this order, after backtracking', () => {
    const order = (id) => modules.find((module) => module.id === id).lessons.map((lesson) => lesson.id)

    expect(order('trees')).toEqual(['trees-intro', 'binary-trees', 'tree-traversals-depth-first', 'tree-traversal-level-order', 'tree-height-and-depth'])
    expect(order('binary-search-trees')).toEqual(['binary-search-trees-intro', 'bst-insert-and-search', 'bst-delete', 'balanced-trees', 'lowest-common-ancestor'])
    expect(order('heaps')).toEqual(['heaps-intro', 'heap-as-an-array', 'heap-insert-and-extract', 'building-a-heap', 'heap-sort', 'priority-queues'])
    expect(order('tries')).toEqual(['tries-intro', 'trie-operations'])
    const ids = inOrder.map((lesson) => lesson.id)
    expect(ids.indexOf('n-queens')).toBeLessThan(ids.indexOf('trees-intro'))
  })

  it('teaches graphs, then topological sorting, shortest paths, union-find and spanning trees, in this order', () => {
    const order = (id) => modules.find((module) => module.id === id).lessons.map((lesson) => lesson.id)

    expect(order('graphs')).toEqual(['graphs-intro', 'graph-representations', 'breadth-first-search', 'depth-first-search', 'connected-components', 'graph-cycles', 'grid-traversal'])
    expect(order('topological-sort')).toEqual(['topological-sort-intro'])
    expect(order('shortest-paths')).toEqual(['shortest-path-intro', 'dijkstra', 'bellman-ford', 'floyd-warshall'])
    expect(order('union-find')).toEqual(['union-find-intro'])
    expect(order('minimum-spanning-trees')).toEqual(['minimum-spanning-trees-intro', 'kruskal', 'prim'])
    const ids = inOrder.map((lesson) => lesson.id)
    // Union-find comes before Kruskal's algorithm, which uses it; heaps come before Dijkstra's and Prim's, which use them.
    expect(ids.indexOf('union-find-intro')).toBeLessThan(ids.indexOf('kruskal'))
    expect(ids.indexOf('priority-queues')).toBeLessThan(ids.indexOf('dijkstra'))
  })

  it('teaches greedy algorithms and bits before the graph topics after them, and the rest of step 14 after', () => {
    const order = (id) => modules.find((module) => module.id === id).lessons.map((lesson) => lesson.id)

    expect(order('greedy')).toEqual(['greedy-intro', 'interval-scheduling', 'jump-game', 'when-greedy-fails'])
    expect(order('bit-manipulation')).toEqual(['binary-numbers', 'bitwise-operators', 'bit-tricks', 'xor-patterns', 'bitmasks-for-subsets'])
    expect(order('dynamic-programming')).toEqual(['dp-intro', 'memoization-vs-tabulation', 'climbing-stairs', 'house-robber', 'coin-change', 'knapsack', 'longest-common-subsequence', 'longest-increasing-subsequence', 'edit-distance', 'grid-paths'])
    expect(order('monotonic-structures')).toEqual(['monotonic-stack', 'largest-rectangle-in-histogram', 'monotonic-queue'])
    expect(order('advanced-strings')).toEqual(['pattern-matching-intro', 'kmp', 'rabin-karp', 'z-algorithm'])
    expect(order('advanced-patterns')).toEqual(['merge-intervals', 'divide-and-conquer', 'line-sweep', 'matrix-patterns', 'fenwick-trees', 'segment-trees'])
    expect(order('competitive-programming')).toEqual(['reading-constraints', 'number-theory-basics', 'contest-habits'])
    const ids = inOrder.map((lesson) => lesson.id)
    // The bits lessons come before the Fenwick tree, which moves by the lowest set bit.
    expect(ids.indexOf('bit-tricks')).toBeLessThan(ids.indexOf('fenwick-trees'))
    expect(ids.indexOf('grid-traversal')).toBeLessThan(ids.indexOf('greedy-intro'))
  })

  it('teaches the interview strategies in four lessons, between the advanced patterns and competitive programming', () => {
    const order = (id) => modules.find((module) => module.id === id).lessons.map((lesson) => lesson.id)
    const topics = modules.map((module) => module.id)

    expect(order('interview-strategies')).toEqual(['the-seven-steps', 'thinking-out-loud', 'edge-case-checklist', 'recognising-patterns'])
    expect(topics.indexOf('advanced-patterns')).toBeLessThan(topics.indexOf('interview-strategies'))
    expect(topics.indexOf('interview-strategies')).toBeLessThan(topics.indexOf('competitive-programming'))
  })

  it('has interview questions at all three levels in every topic', () => {
    // The interview bank filters by topic and level: every topic must have something at every level.
    for (const module of modules) {
      const levels = new Set(module.lessons.flatMap(({ id }) => byId.get(id)?.interview ?? []).map((question) => question.level))
      expect([...levels].sort(), module.id).toEqual(['advanced', 'beginner', 'intermediate'])
    }
  })

  it('carries each module’s everyday picture through its lessons', () => {
    const pictures = {
      'linked-lists': ['treasure', 'clue'],
      'stacks-and-queues': ['plate', 'line', 'queue at', 'counter'],
      hashing: ['coat', 'ticket', 'hook'],
      trees: ['family', 'folder'],
      heaps: ['hospital', 'urgent', 'patient'],
      tries: ['autocomplete', 'phone', 'typ'],
      graphs: ['cit', 'road', 'friend'],
      'topological-sort': ['dress', 'sock', 'shoe'],
      'shortest-paths': ['map', 'route', 'home'],
      'union-find': ['party', 'friend', 'group'],
      'minimum-spanning-trees': ['village', 'cable', 'house'],
      greedy: ['coin', 'change'],
      'bit-manipulation': ['switch', 'light'],
      'dynamic-programming': ['writ', 'note', 'twice'],
      'monotonic-structures': ['crowd', 'tall'],
      'advanced-strings': ['book', 'phrase', 'page'],
      'advanced-patterns': ['tool'],
      'interview-strategies': ['pilot', 'checklist'],
      'competitive-programming': ['chess', 'timer', 'clock'],
    }
    for (const [moduleId, words] of Object.entries(pictures)) {
      for (const { id } of modules.find((module) => module.id === moduleId).lessons) {
        const analogy = JSON.stringify(byId.get(id).analogy).toLowerCase()
        expect(words.some((word) => analogy.includes(word)), id).toBe(true)
      }
    }
  })

  it('sums up the sorts in a table that agrees with each sort’s own lesson and with the code', () => {
    // The table in "choosing-a-sort" links every row to a lesson. Its growth
    // rates must be the ones that lesson gives, and its "Stable" column must be
    // what sorts.js says, which the sort tests check by running each sort.
    const [table] = blocksOf(byId.get('choosing-a-sort'), 'table').filter((block) => block.links)
    const notation = (growth, lessonId) => (lessonId === 'counting-sort' ? 'O(n + k)' : growthById(growth).notation)

    expect(table.links).toEqual(SORTS.map((sort) => sort.lesson))
    table.rows.forEach(([name, best, average, worst, memory, stable], row) => {
      const lessonId = table.links[row]
      const { time, space } = byId.get(lessonId).complexity
      const sort = SORTS.find((candidate) => candidate.lesson === lessonId)

      expect(name).toBe(sort.label)
      expect([best, average, worst], lessonId).toEqual([time.growth.best, time.growth.average, time.growth.worst].map((growth) => notation(growth, lessonId)))
      expect(memory, lessonId).toBe(notation(space.growth, lessonId))
      expect(stable, lessonId).toBe(sort.stable ? 'yes' : 'no')
    })
  })

  it('carries the locker picture through the arrays lessons', () => {
    // The everyday picture of the module comes back in every lesson's analogy, so the learner keeps one picture in mind.
    for (const id of ['arrays-intro', 'array-access-and-update', 'array-insert-and-delete', 'array-traversal', 'two-dimensional-arrays']) {
      const lesson = byId.get(id)
      const words = JSON.stringify(lesson.analogy).toLowerCase()
      expect(words.includes('locker') || words.includes('bench'), id).toBe(true)
    }
  })

  it('names growth rates only from the lesson that teaches Big O onwards', () => {
    const namesGrowth = (lesson) => lesson.complexity.time.growth !== undefined || lesson.complexity.space.growth !== undefined
    const notationAt = inOrder.findIndex((lesson) => lesson.id === 'big-o-notation')

    expect(inOrder.slice(0, notationAt).filter(namesGrowth).map((lesson) => lesson.id)).toEqual([])
    // From there on, every lesson names the growth rate of each case, and of its memory. When none of
    // the seven rates is right (Floyd–Warshall's n³, Bellman–Ford's n × m), it leaves the cases out
    // and its summary gives the rate in Big O notation instead: a wrong badge would be worse than none.
    for (const lesson of inOrder.slice(notationAt)) {
      const { time } = lesson.complexity
      if (time.growth === undefined) expect(time.summary, lesson.id).toMatch(/O\(/)
      else expect(Object.keys(time.growth), lesson.id).toEqual(['best', 'average', 'worst'])
      expect(lesson.complexity.space.growth, lesson.id).toBeTruthy()
    }
  })
})

describe.each(inOrder.map((lesson) => [lesson.id, lesson]))('lesson "%s"', (id, lesson) => {
  it('follows the lesson format', () => {
    expect(validateLesson(lesson, { figures: lessonFigureKeys, visualizers: visualizerIds })).toEqual([])
  })

  it('has a demonstration that runs: its input follows the rules of its visualizer', async () => {
    const definition = await loadVisualizer(lesson.demo.visualizer)

    if (isExplorer(definition)) {
      // An explorer is given settings. Its own check says whether they are valid.
      expect(definition.check(lesson.demo.input)).toBeNull()
      return
    }
    expect(inputProblem(definition.inputs, lesson.demo.input)).toBeNull()
    expect(definition.trace(lesson.demo.input).steps.length).toBeGreaterThan(3)
  })

  it('has an experiment on a visualizer whose input the learner can change', async () => {
    const definition = await loadVisualizer(lesson.experiment.visualizer)
    const { input } = lesson.experiment

    if (isExplorer(definition)) {
      expect(definition.check(input ?? {})).toBeNull()
      expect(Object.keys(definition.defaults).length).toBeGreaterThan(1)
      return
    }
    expect(definition.inputs.length).toBeGreaterThan(0)
    expect(definition.presets.length).toBeGreaterThanOrEqual(3)
    if (input) expect(inputProblem(definition.inputs, input)).toBeNull()
  })

  it('walks through its demonstration step by step when it uses the step counter', async () => {
    if (lesson.demo.visualizer !== 'step-counter') return
    const { program, size } = lesson.demo.input

    // A demonstration is followed one step at a time, so it must be small enough to trace.
    expect(size).toBeLessThanOrEqual(countingProgram(program).sizes.traceMax)
  })

  describe('its quiz', () => {
    const ofType = (type) => lesson.quiz.filter((question) => question.type === type).map((question) => [question.id, question])
    const printedBy = (code) => runProgram(code)

    it('has at least five questions of at least three kinds', () => {
      expect(lesson.quiz.length).toBeGreaterThanOrEqual(5)
      expect(new Set(lesson.quiz.map((question) => question.type)).size).toBeGreaterThanOrEqual(3)
    })

    it('marks the right answer to every question as right', () => {
      for (const question of lesson.quiz) {
        const right = {
          choice: () => question.options.findIndex((option) => option.correct),
          output: () => question.answer.join('\n'),
          bug: () => question.line,
          blank: () => question.answers[0],
          order: () => question.steps.map((unused, index) => index),
        }[question.type]()

        expect(checkAnswer(question, right), question.id).toBe(true)
      }
    })

    it.each(ofType('choice'))('"%s": every option says why, and exactly one is correct', (id, question) => {
      expect(question.options.filter((option) => option.correct)).toHaveLength(1)
      for (const option of question.options) expect(option.why.length, option.text).toBeGreaterThan(20)
      // No two options may read the same, or one of them could not be told from the other.
      expect(new Set(question.options.map((option) => option.text)).size).toBe(question.options.length)
    })

    it.each(ofType('output'))('"%s": the code really prints the answer the quiz expects', (id, question) => {
      const { printed, error } = printedBy(pickCode(question.code))

      expect(error).toBeNull()
      expect(printed).toEqual(question.answer)
    })

    it.each(ofType('blank'))('"%s": every accepted answer makes the code print what the quiz says', (id, question) => {
      for (const accepted of question.answers) {
        const { printed, error } = printedBy(pickCode(question.code).replace(BLANK, accepted))

        expect(error, accepted).toBeNull()
        expect(printed, accepted).toEqual(question.prints)
      }
    })

    it.each(ofType('bug').filter(([, question]) => question.code))('"%s": the code really misbehaves, and the fix really works', (id, question) => {
      const broken = printedBy(pickCode(question.code))
      const mended = printedBy(pickCode(question.fixed))

      expect(mended.error).toBeNull()
      expect(mended.printed).toEqual(question.fixedPrints)
      // The bug is real: the broken code stops with an error, or prints something else.
      expect(broken.error !== null || broken.printed.join('\n') !== mended.printed.join('\n')).toBe(true)
    })

    it.each(ofType('order'))('"%s": starts mixed up, the same way every time', (id, question) => {
      const order = startingOrder(question)

      expect([...order].sort()).toEqual(question.steps.map((unused, index) => index))
      expect(order).not.toEqual(question.steps.map((unused, index) => index))
      expect(startingOrder(question)).toEqual(order)
      if (question.code) expect(printedBy(pickCode(question.code)).error).toBeNull()
    })
  })

  it('is a real lesson, not a stub', () => {
    expect(wordCount(lesson)).toBeGreaterThan(1500)
    expect(readingMinutes(lesson)).toBeGreaterThanOrEqual(8)
  })

  it('has a walkthrough whose code runs and prints exactly what the lesson says', () => {
    const { printed, error } = runProgram(pickCode(lesson.walkthrough.code))

    expect(error).toBeNull()
    expect(printed).toEqual(lesson.walkthrough.output ?? [])
  })

  it('has code samples in its text that all run without an error', () => {
    for (const block of blocksOf(lesson, 'code')) {
      if (block.run === false) continue
      const { error } = runProgram(pickCode(block.code))
      expect(error, pickCode(block.code)).toBeNull()
    }
  })

  it('prints what its captions claim', () => {
    // A caption of the form "Prints 25, then 30." is a promise about the output.
    for (const block of blocksOf(lesson, 'code')) {
      const claim = block.caption?.match(/^Prints (.+?)\.?$/)
      if (!claim || block.run === false) continue

      const { printed } = runProgram(pickCode(block.code))
      const words = claim[1].replace(/, which is not in the list/, '')
      for (const line of printed) expect(words, `${block.caption} / printed ${printed.join(' | ')}`).toContain(line)
    }
  })

  it('shows "works" code that really works', () => {
    for (const mistake of lesson.mistakes) {
      if (!mistake.right) continue
      expect(runProgram(pickCode(mistake.right)).error, mistake.title).toBeNull()
    }
  })

  it('has interview answers whose code runs', () => {
    for (const question of lesson.interview) {
      if (question.snippet) expect(runProgram(pickCode(question.snippet)).error, `${question.id} snippet`).toBeNull()
      // A coding question's answer is run against its own tests, below.
      if (question.code && question.type !== 'coding') expect(runProgram(pickCode(question.code)).error, `${question.id} answer`).toBeNull()
    }
  })

  it('has output questions whose code prints, and prints the same every time', () => {
    // A mock interview marks a prediction by running the code: it must print something, and always the same.
    for (const question of lesson.interview.filter((candidate) => candidate.type === 'output')) {
      const first = runProgram(pickCode(question.snippet))
      expect(first.printed.length, `${question.id} prints nothing`).toBeGreaterThan(0)
      expect(runProgram(pickCode(question.snippet)).printed, question.id).toEqual(first.printed)
    }
  })

  const coding = lesson.interview.filter((question) => question.type === 'coding' && question.run)

  // Coding questions run in the playground like exercises, through the same runner core.
  it.each(coding.map((question) => [question.id, question]))('interview question "%s": the model answer passes every test', (questionId, question) => {
    const reply = runExerciseTests(pickCode(question.code), question.run)

    expect(reply.error).toBeNull()
    for (const result of reply.results) {
      const why = result.difference || result.error?.message || ''
      expect(result.status, `${result.call} ${why}`).toBe('passed')
    }
  })

  it.each(coding.map((question) => [question.id, question]))('interview question "%s": the starter runs, and fails at least one test', (questionId, question) => {
    const reply = runExerciseTests(pickCode(question.run.starter), question.run)

    expect(reply.error).toBeNull()
    expect(reply.results.filter((result) => result.status !== 'passed').length).toBeGreaterThan(0)
    if (question.run.kind === 'program') {
      for (const result of reply.results) expect(result.error, result.call).toBeNull()
    }
  })

  const runnable = lesson.exercises.filter((exercise) => exercise.kind !== 'steps')

  // Exercises are checked by the playground's own runner core, the code that
  // runs a learner's answer: what passes here passes in the browser.
  it.each(runnable.map((exercise) => [exercise.id, exercise]))('exercise "%s": every solution passes every test', (exerciseId, exercise) => {
    for (const solution of exercise.solutions) {
      const reply = runExerciseTests(pickCode(solution.code), exercise)

      expect(reply.error, solution.title).toBeNull()
      for (const result of reply.results) {
        const why = result.difference || result.error?.message || ''
        expect(result.status, `${solution.title}: ${result.call} ${why}`).toBe('passed')
      }
    }
  })

  it.each(runnable.map((exercise) => [exercise.id, exercise]))('exercise "%s": the starter runs, and fails at least one test', (exerciseId, exercise) => {
    const reply = runExerciseTests(pickCode(exercise.starter), exercise)

    // A starter may be unfinished, but it must be readable code.
    expect(reply.error).toBeNull()
    expect(reply.results.filter((result) => result.status !== 'passed').length).toBeGreaterThan(0)
    if (exercise.kind === 'program') {
      // ...and a program's starter must not crash either.
      for (const result of reply.results) expect(result.error, result.call).toBeNull()
    }
  })

  it('shows examples that agree with its tests', () => {
    // Each example of a function exercise is written as a call, such as "area(3, 4)".
    for (const exercise of lesson.exercises.filter((candidate) => candidate.kind === 'function')) {
      for (const example of exercise.examples) {
        const fn = new Function(`${pickCode(exercise.solutions[0].code)}\nreturn ${example.input}`)
        expect(fn(), `${exercise.id}: ${example.input}`).toEqual(new Function(`return ${example.output}`)())
      }
    }
  })
})
