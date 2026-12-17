// Tests in the playground: the exercise's own, and the learner's.
//
// An exercise's tests come from the lesson. A learner may add tests of their
// own; those are typed as text (see literal.js) and turned into the same shape
// before a run. Only the exercise's own tests decide whether it is solved:
// the expected answer of a learner's test is the learner's own guess.
//
// A TEST, as sent to the runner:
//   function exercises  { id, source, args: [...], returns }
//   program exercises   { id, source, given: { name: value }, prints: [line] }
//   source is 'example' (from the lesson) or 'custom' (written by the learner)
//
// A TEST RESULT, as the runner sends it back:
//   { id, source, status, call, expected, got, difference, console, truncated, error, time }
//   status is passed, failed, error, timeout (it was running when time ran
//   out) or skipped (it never started).
import { formatCall, formatValue } from './format'
import { parseArguments, parseValue } from './literal'

export const TEST_STATUSES = Object.freeze(['passed', 'failed', 'error', 'timeout', 'skipped'])

/** How a program's starting values are written: "start = 3, limit = 5". */
export function describeGiven(given) {
  const names = Object.keys(given)
  if (names.length === 0) return 'no values set'
  return names.map((name) => `${name} = ${formatValue(given[name], { quoted: true })}`).join(', ')
}

/** What a test does, in code or words: "area(3, 4)" or "start = 3". */
export function callOf(test, functionName) {
  return test.args ? formatCall(functionName, test.args) : describeGiven(test.given ?? {})
}

/** What a test expects, as text: a return value, or the printed lines. */
export function expectedOf(test) {
  return test.args ? formatValue(test.returns, { quoted: true }) : test.prints.join('\n')
}

/** The tests an exercise brings with it, in the shape the runner takes. */
export function exampleTests(exercise) {
  return (exercise.tests ?? []).map((test, index) =>
    exercise.kind === 'function'
      ? { id: `example-${index + 1}`, source: 'example', args: test.args, returns: test.returns }
      : { id: `example-${index + 1}`, source: 'example', given: test.given, prints: test.prints },
  )
}

// ------------------------------------------------------------ custom tests

let lastId = 0

/** A new, empty test of the learner's own, for an exercise of the given kind. */
export function blankCustomTest(exercise) {
  lastId += 1
  const id = `custom-${Date.now().toString(36)}-${lastId}`
  if (exercise.kind === 'function') return { id, args: '', expected: '' }
  return { id, given: Object.fromEntries((exercise.given ?? []).map((name) => [name, ''])), expected: '' }
}

/** A custom test whose fields are filled in from one of the exercise's own tests, as a starting point. */
export function customTestFrom(exercise, test) {
  const base = blankCustomTest(exercise)
  if (exercise.kind === 'function') {
    return {
      ...base,
      args: test.args.map((value) => formatValue(value, { quoted: true })).join(', '),
      expected: formatValue(test.returns, { quoted: true }),
    }
  }
  return {
    ...base,
    given: Object.fromEntries(Object.entries(test.given).map(([name, value]) => [name, formatValue(value, { quoted: true })])),
    expected: test.prints.join('\n'),
  }
}

/**
 * Checks a custom test as typed. Returns { ok: true, test } with the test in
 * the runner's shape, or { ok: false, errors: { field: message } }.
 */
export function readCustomTest(exercise, custom) {
  const errors = {}

  if (exercise.kind === 'function') {
    const args = parseArguments(custom.args ?? '')
    if (!args.ok) errors.args = args.error
    const returns = String(custom.expected ?? '').trim() === '' ? { ok: false, error: 'Write the value the function should return.' } : parseValue(custom.expected)
    if (!returns.ok) errors.expected = returns.error
    if (Object.keys(errors).length > 0) return { ok: false, errors }
    return { ok: true, test: { id: custom.id, source: 'custom', args: args.value, returns: returns.value } }
  }

  const given = {}
  for (const name of exercise.given ?? []) {
    const text = custom.given?.[name] ?? ''
    const value = String(text).trim() === '' ? { ok: false, error: `Write the value of ${name}.` } : parseValue(text)
    if (value.ok) given[name] = value.value
    else errors[`given.${name}`] = value.error
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors }
  // Each line of the box is one printed line. A box left empty means "prints nothing".
  const expected = String(custom.expected ?? '')
  const prints = expected === '' ? [] : expected.replace(/\n$/, '').split('\n')
  return { ok: true, test: { id: custom.id, source: 'custom', given, prints } }
}

// ----------------------------------------------------------------- results

/** Counts results: { total, passed, examples: { total, passed }, custom: { total, passed }, solved }. */
export function summarize(results) {
  const tally = (source) => {
    const group = results.filter((result) => result.source === source)
    return { total: group.length, passed: group.filter((result) => result.status === 'passed').length }
  }
  const examples = tally('example')
  const custom = tally('custom')
  return {
    total: results.length,
    passed: examples.passed + custom.passed,
    examples,
    custom,
    // Solved means every one of the exercise's own tests passed.
    solved: examples.total > 0 && examples.passed === examples.total,
  }
}

/**
 * The results to show when a run ended early: the tests that finished keep
 * their results, the one that was running is marked `timeout` (or `skipped`
 * when the run was stopped by hand), and the rest are `skipped`.
 */
export function completeResults(tests, finished, { reason = 'timeout', functionName = '' } = {}) {
  return tests.map((test, index) => {
    const done = finished.find((result) => result.id === test.id)
    if (done) return done
    const status = index === finished.length && reason === 'timeout' ? 'timeout' : 'skipped'
    return {
      id: test.id,
      source: test.source,
      status,
      call: callOf(test, functionName),
      expected: expectedOf(test),
      got: '',
      difference: '',
      console: [],
      truncated: false,
      error: null,
      time: null,
    }
  })
}
