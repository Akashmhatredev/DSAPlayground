// The JavaScript runner core (src/playground/javascript/core.js) and the
// test helpers around it (src/playground/tests.js). The core is what runs a
// learner's code inside the sandbox worker; here it is called directly.
import { describe, expect, it } from 'vitest'
import { OUTPUT_LIMIT, hintFor, runJob } from '@/playground/javascript/core'
import { findImport, findSyntaxErrorLine, lineAt } from '@/playground/javascript/source'
import { blankCustomTest, completeResults, customTestFrom, describeGiven, exampleTests, readCustomTest, summarize } from '@/playground/tests'

const script = (code) => runJob({ action: 'run', kind: 'script', code })
const program = (code, given = {}) => runJob({ action: 'run', kind: 'program', code, given })
const call = (code, functionName, args) => runJob({ action: 'run', kind: 'function', code, functionName, args })

const areaExercise = {
  id: 'area-test',
  kind: 'function',
  functionName: 'area',
  tests: [
    { args: [3, 4], returns: 12 },
    { args: [0, 5], returns: 0 },
    { args: [2, 2], returns: 4 },
  ],
}

const countdownExercise = {
  id: 'countdown-test',
  kind: 'program',
  given: ['start'],
  tests: [
    { given: { start: 2 }, prints: ['2', '1', 'Lift off!'] },
    { given: { start: 0 }, prints: ['Lift off!'] },
  ],
}

const testJob = (exercise, code, tests = exampleTests(exercise)) => ({
  action: 'test',
  kind: exercise.kind,
  code,
  tests,
  ...(exercise.kind === 'function' ? { functionName: exercise.functionName } : {}),
})

describe('running code once', () => {
  it('collects what is printed, line by line, with each console level kept apart', () => {
    const reply = script("console.log('a', 1, [2, 'b'])\nconsole.warn('careful')\nconsole.error('oops')\nconsole.info('so')\nconsole.log('x\\ny')")

    expect(reply.error).toBeNull()
    expect(reply.printed).toEqual(["a 1 [2, 'b']", 'so', 'x', 'y'])
    expect(reply.console.map((entry) => entry.level)).toEqual(['log', 'warn', 'error', 'info', 'log'])
    expect(reply.console[1].text).toBe('careful')
    expect(reply.time).toBeGreaterThanOrEqual(0)
  })

  it('offers the rest of the console that beginners reach for', () => {
    const reply = script("console.count()\nconsole.count()\nconsole.group('in')\nconsole.log('deeper')\nconsole.groupEnd()\nconsole.assert(1 > 2, 'no')\nconsole.table([1])\nconsole.time('t')\nconsole.timeEnd('t')")

    expect(reply.error).toBeNull()
    expect(reply.console.slice(0, 6).map((entry) => entry.text)).toEqual(['default: 1', 'default: 2', 'in', '  deeper', 'Assertion failed: no', '[1]'])
    expect(reply.console[6].text).toMatch(/^t: \d+\.\d{3} ms$/)
  })

  it('gives a program the values set for it, as copies', () => {
    const numbers = [3, 1]
    const reply = program('numbers.push(9)\nconsole.log(numbers.length, limit)', { numbers, limit: 5 })

    expect(reply.printed).toEqual(['3 5'])
    expect(numbers).toEqual([3, 1])
  })

  it('calls a function with the arguments and writes what it returned', () => {
    expect(call('function area(w, h) {\n  return w * h\n}', 'area', [3, 4]).returned).toBe('12')
    expect(call('const greet = (name) => `hi ${name}`', 'greet', ['Ada']).returned).toBe("'hi Ada'")
    expect(call('function nothing() {}', 'nothing', []).returned).toBe('undefined')
  })

  it('says when the function the exercise asks for is not there', () => {
    const { error } = call('function Area(w, h) {\n  return w * h\n}', 'area', [3, 4])

    expect(error).toMatchObject({ name: 'Missing function', message: 'No function called area was found.', line: null })
  })

  it('caps what is printed, so a flood of output cannot fill the page', () => {
    const reply = script(`for (let i = 0; i < ${OUTPUT_LIMIT.lines + 50}; i++) console.log(i)`)

    expect(reply.truncated).toBe(true)
    expect(reply.console).toHaveLength(OUTPUT_LIMIT.lines)
    expect(reply.error).toBeNull()
  })
})

describe('errors', () => {
  it('reports a run-time error with its name, its message, the line and a hint', () => {
    const { error } = script('const list = [1]\n\nconsole.log(list[3].length)')

    expect(error).toMatchObject({ name: 'TypeError', line: 3 })
    expect(error.message).toContain("reading 'length'")
    expect(error.hint).toContain('past the end of a list')
  })

  it('finds the line inside a function, and in a program with values set for it', () => {
    expect(script('function f() {\n  return missing + 1\n}\nf()').error).toMatchObject({ name: 'ReferenceError', line: 2 })
    expect(program('console.log(start)\nstart.go()', { start: 1 }).error).toMatchObject({ name: 'TypeError', line: 2 })
  })

  it('explains a function that never stops calling itself', () => {
    const { error } = script('function down(n) {\n  return down(n - 1)\n}\ndown(5)')

    expect(error).toMatchObject({ name: 'RangeError', line: 2 })
    expect(error.hint).toContain('called itself')
  })

  it('finds the line of a syntax error, although JavaScript does not say it', () => {
    expect(script('let a = 1\nlet b = (2\nconsole.log(a)').error).toMatchObject({ name: 'SyntaxError', line: 3 })
    expect(script('let x = 1\nlet x = 2').error).toMatchObject({ name: 'SyntaxError', line: 2 })
  })

  it('points at the declaration of a value that was already set for the learner', () => {
    const { error } = program('// start is set\nlet start = 3\nconsole.log(start)', { start: 5 })

    expect(error).toMatchObject({ name: 'SyntaxError', line: 2 })
    expect(error.hint).toContain('already declared')
  })

  it('reports a thrown value that is not an error', () => {
    const { error } = script("throw 'oops'")

    expect(error.name).toBe('Thrown value')
    expect(error.message).toContain("'oops'")
  })

  it('refuses code that loads other files, before anything runs', () => {
    for (const code of ["import x from 'y'", "console.log(1)\nconst m = import('x')", 'console.log(import.meta)']) {
      const reply = script(code)
      expect(reply.error.name, code).toBe('Not available')
      expect(reply.printed, code).toEqual([])
    }
    expect(script("console.log('import(\"x\")') // import('y')").error).toBeNull()
  })

  it('has hints for the common errors and none for the rest', () => {
    expect(hintFor('ReferenceError', 'total is not defined')).toContain('`total`')
    expect(hintFor('TypeError', 'x is not a function')).toContain('as if it were a function')
    expect(hintFor('TypeError', 'Assignment to constant variable.')).toContain('`let`')
    expect(hintFor('SyntaxError', 'Unexpected end of input')).toContain('never closed')
    expect(hintFor('URIError', 'bad')).toBe('')
  })
})

describe('reading code', () => {
  it('counts lines and finds imports where they really are', () => {
    expect(lineAt('a\nb\nc', 4)).toBe(3)
    expect(findImport("const a = 'import x from y'\n/* import('z') */")).toBeNull()
    expect(findImport("\n\nimport x from 'y'")).toEqual({ line: 3, kind: 'statement' })
    expect(findImport('x = import.meta')).toEqual({ line: 1, kind: 'meta' })
  })

  it('finds no syntax error in good code', () => {
    expect(findSyntaxErrorLine('let a = [1, 2]\nconsole.log(a)')).toBeNull()
  })
})

describe('running tests', () => {
  it('passes a right answer, and says how a wrong one differs', () => {
    const right = runJob(testJob(areaExercise, 'function area(w, h) {\n  return w * h\n}'))
    const wrong = runJob(testJob(areaExercise, 'function area(w, h) {\n  return w + h\n}'))

    expect(right.error).toBeNull()
    expect(right.results.map((result) => result.status)).toEqual(['passed', 'passed', 'passed'])
    expect(right.results[0]).toMatchObject({ call: 'area(3, 4)', expected: '12', got: '12', difference: '' })
    expect(wrong.results.map((result) => result.status)).toEqual(['failed', 'failed', 'passed'])
    expect(wrong.results[0]).toMatchObject({ got: '7', difference: 'Expected 12, but got 7.' })
  })

  it('compares lists and objects by what they hold', () => {
    const exercise = { kind: 'function', functionName: 'pair', tests: [{ args: [1], returns: [1, { one: true }] }] }

    expect(runJob(testJob(exercise, 'function pair(n) {\n  return [n, { one: n === 1 }]\n}')).results[0].status).toBe('passed')
  })

  it('runs every test on fresh code, so one test cannot change the next', () => {
    const code = 'let calls = 0\nfunction area(w, h) {\n  calls = calls + 1\n  return calls === 1 ? w * h : -1\n}'

    expect(runJob(testJob(areaExercise, code)).results.map((result) => result.status)).toEqual(['passed', 'passed', 'passed'])
  })

  it('gives each test its own copy of the arguments', () => {
    const exercise = { kind: 'function', functionName: 'drain', tests: [{ args: [[1, 2]], returns: 2 }, { args: [[1, 2]], returns: 2 }] }
    const tests = exampleTests(exercise)

    runJob(testJob(exercise, 'function drain(list) {\n  const n = list.length\n  list.length = 0\n  return n\n}', tests))
    expect(tests[0].args).toEqual([[1, 2]])
  })

  it('checks a program by what it prints', () => {
    const right = "let count = start\nwhile (count >= 1) {\n  console.log(count)\n  count = count - 1\n}\nconsole.log('Lift off!')"
    const reply = runJob(testJob(countdownExercise, right))

    expect(reply.results.map((result) => result.status)).toEqual(['passed', 'passed'])
    expect(reply.results[0]).toMatchObject({ call: 'start = 2', expected: '2\n1\nLift off!', got: '2\n1\nLift off!' })

    const wrong = runJob(testJob(countdownExercise, "console.log(start)\nconsole.log('Lift off!')"))
    expect(wrong.results[0]).toMatchObject({ status: 'failed', difference: 'Line 2 should be "1", but it is "Lift off!".' })
  })

  it('marks a test that throws as an error, with what it printed before', () => {
    const reply = runJob(testJob(countdownExercise, "console.log(start)\nif (start === 0) missing()\nconsole.log('Lift off!')"))

    expect(reply.results[1]).toMatchObject({ status: 'error', got: '0' })
    expect(reply.results[1].error).toMatchObject({ name: 'ReferenceError', line: 2 })
  })

  it('reports a syntax error once, for the whole run, and runs no test', () => {
    const reply = runJob(testJob(areaExercise, 'function area(w, h) {\n  return w * h'))

    expect(reply.error).toMatchObject({ name: 'SyntaxError' })
    expect(reply.results.map((result) => result.status)).toEqual(['skipped', 'skipped', 'skipped'])
  })

  it('reports each finished test as it finishes', () => {
    const seen = []
    runJob(testJob(areaExercise, 'function area(w, h) {\n  return w * h\n}'), { onProgress: (result) => seen.push(result.id) })

    expect(seen).toEqual(['example-1', 'example-2', 'example-3'])
  })

  it('times every test', () => {
    const reply = runJob(testJob(areaExercise, 'function area(w, h) {\n  return w * h\n}'))

    for (const result of reply.results) expect(result.time).toBeGreaterThanOrEqual(0)
    expect(reply.time).toBeGreaterThanOrEqual(0)
  })

  it('refuses a job built wrongly by the page', () => {
    expect(() => runJob({ action: 'run', kind: 'script' })).toThrow('code')
    expect(() => runJob({ action: 'dance', kind: 'script', code: '' })).toThrow()
    expect(() => runJob({ action: 'run', kind: 'function', code: '', functionName: 'not a name' })).toThrow()
  })
})

describe('the tests of an exercise, and the learner own', () => {
  it('turns an exercise tests into the runner shape', () => {
    expect(exampleTests(areaExercise)[0]).toEqual({ id: 'example-1', source: 'example', args: [3, 4], returns: 12 })
    expect(exampleTests(countdownExercise)[1]).toEqual({ id: 'example-2', source: 'example', given: { start: 0 }, prints: ['Lift off!'] })
  })

  it('starts a custom test empty, or from one of the exercise tests', () => {
    const blank = blankCustomTest(areaExercise)
    expect(blank).toMatchObject({ args: '', expected: '' })
    expect(blankCustomTest(areaExercise).id).not.toBe(blank.id)
    expect(blankCustomTest(countdownExercise)).toMatchObject({ given: { start: '' }, expected: '' })
    expect(customTestFrom(areaExercise, areaExercise.tests[0])).toMatchObject({ args: '3, 4', expected: '12' })
    expect(customTestFrom(countdownExercise, countdownExercise.tests[0])).toMatchObject({ given: { start: '2' }, expected: '2\n1\nLift off!' })
  })

  it('reads a custom test as typed, or says what is wrong with each field', () => {
    expect(readCustomTest(areaExercise, { id: 'c', args: '5, 2', expected: '10' })).toEqual({
      ok: true,
      test: { id: 'c', source: 'custom', args: [5, 2], returns: 10 },
    })
    const bad = readCustomTest(areaExercise, { id: 'c', args: '5 2', expected: '' })
    expect(bad.ok).toBe(false)
    expect(Object.keys(bad.errors)).toEqual(['args', 'expected'])

    expect(readCustomTest(countdownExercise, { id: 'p', given: { start: '1' }, expected: '1\nLift off!\n' })).toEqual({
      ok: true,
      test: { id: 'p', source: 'custom', given: { start: 1 }, prints: ['1', 'Lift off!'] },
    })
    expect(readCustomTest(countdownExercise, { id: 'p', given: { start: '' }, expected: '' }).errors).toEqual({ 'given.start': 'Write the value of start.' })
    expect(readCustomTest(countdownExercise, { id: 'p', given: { start: '0' }, expected: '' }).test.prints).toEqual([])
  })

  it('counts results, and calls an exercise solved only when every one of its own tests passed', () => {
    const results = [
      { source: 'example', status: 'passed' },
      { source: 'example', status: 'passed' },
      { source: 'custom', status: 'failed' },
    ]
    expect(summarize(results)).toEqual({ total: 3, passed: 2, examples: { total: 2, passed: 2 }, custom: { total: 1, passed: 0 }, solved: true })
    expect(summarize([{ source: 'example', status: 'error' }]).solved).toBe(false)
    expect(summarize([{ source: 'custom', status: 'passed' }]).solved).toBe(false)
  })

  it('fills in the tests a stopped run never finished', () => {
    const tests = exampleTests(areaExercise)
    const finished = [{ id: 'example-1', source: 'example', status: 'passed' }]

    expect(completeResults(tests, finished, { reason: 'timeout', functionName: 'area' }).map((result) => result.status)).toEqual(['passed', 'timeout', 'skipped'])
    expect(completeResults(tests, finished, { reason: 'stopped', functionName: 'area' }).map((result) => result.status)).toEqual(['passed', 'skipped', 'skipped'])
    expect(completeResults(tests, [], { functionName: 'area' })[0]).toMatchObject({ call: 'area(3, 4)', expected: '12' })
  })

  it('writes the values a program starts with', () => {
    expect(describeGiven({ start: 3, word: 'hi' })).toBe("start = 3, word = 'hi'")
    expect(describeGiven({})).toBe('no values set')
  })
})
