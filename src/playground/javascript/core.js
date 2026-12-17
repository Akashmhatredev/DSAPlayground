// The JavaScript runner core: runs a learner's code and an exercise's tests,
// and reports exactly what happened.
//
// The same code runs in two places. In the app it runs inside a Web Worker,
// behind the guard in guard.js, where a run that takes too long is stopped by
// ending the worker (see ../runner.js). In the tests it runs directly, so that
// every exercise in every lesson is checked through the very code a learner's
// answer goes through.
//
// A JOB is one of:
//   { action: 'run', kind: 'script', code }
//   { action: 'run', kind: 'program', code, given: { name: value } }
//   { action: 'run', kind: 'function', code, functionName, args: [...] }
//   { action: 'test', kind: 'program' | 'function', code, functionName?, tests: [TEST] }
// where TEST is described in ../tests.js.
//
// The reply to a run:
//   { action: 'run', printed: [line], console: [{ level, text }], truncated,
//     returned: text | null, error: ERROR | null, time }
// and to a test job:
//   { action: 'test', error: ERROR | null, results: [TEST RESULT], time }
// An ERROR is { name, message, line, hint }: line counts from 1 in the
// learner's code, or is null when it cannot be told.
//
// Nothing a learner's code does can make a job throw: every failure becomes
// part of the reply. Everything in a reply is plain text, numbers and lists,
// so it can be posted from a worker.
import { describeDifference, describeOutputDifference, samePrinted, sameValue } from '../equality'
import { formatLogged, formatValue } from '../format'
import { OUTPUT_LIMIT } from '../limits'
import { callOf, expectedOf } from '../tests'
import { findImport, findSyntaxErrorLine, lineCount } from './source'

// Taken before any learner code runs. In the worker, the guard later removes
// or replaces some of these on the global object; these copies stay as they are.
const compileFunction = Function
const copyValue = globalThis.structuredClone
const performanceNow = globalThis.performance.now.bind(globalThis.performance)
const call = (fn, target, args) => Reflect.apply(fn, target, args)

export { OUTPUT_LIMIT }

const NAME = /^[A-Za-z_$][\w$]*$/

// ------------------------------------------------------------------ console

/** A console for one run. Collects what is printed, up to OUTPUT_LIMIT. */
function createConsole() {
  const entries = []
  let lines = 0
  let characters = 0
  let truncated = false
  let indent = ''
  const counts = new Map()
  const timers = new Map()

  function add(level, text) {
    if (truncated) return
    const size = text.split('\n').length
    if (lines + size > OUTPUT_LIMIT.lines || characters + text.length > OUTPUT_LIMIT.characters) {
      truncated = true
      return
    }
    entries[entries.length] = { level, text: indent ? text.replace(/^/gm, indent) : text }
    lines += size
    characters += text.length
  }

  const logger = (level) =>
    function (...values) {
      add(level, formatLogged(values))
    }

  const api = {
    log: logger('log'),
    info: logger('info'),
    debug: logger('log'),
    trace: logger('log'),
    warn: logger('warn'),
    error: logger('error'),
    table: (value) => add('log', formatValue(value, { quoted: true })),
    dir: (value) => add('log', formatValue(value, { quoted: true })),
    assert(condition, ...values) {
      if (!condition) add('error', values.length > 0 ? `Assertion failed: ${formatLogged(values)}` : 'Assertion failed')
    },
    count(label = 'default') {
      const total = (counts.get(label) ?? 0) + 1
      counts.set(label, total)
      add('log', `${label}: ${total}`)
    },
    countReset(label = 'default') {
      counts.delete(label)
    },
    group(...values) {
      if (values.length > 0) add('log', formatLogged(values))
      indent += '  '
    },
    groupCollapsed(...values) {
      api.group(...values)
    },
    groupEnd() {
      indent = indent.slice(2)
    },
    time(label = 'default') {
      timers.set(label, performanceNow())
    },
    timeLog(label = 'default') {
      if (timers.has(label)) add('log', `${label}: ${(performanceNow() - timers.get(label)).toFixed(3)} ms`)
    },
    timeEnd(label = 'default') {
      api.timeLog(label)
      timers.delete(label)
    },
    clear() {},
  }

  return {
    api,
    entries,
    /** The lines printed with console.log (and info), as a program's output. */
    printed() {
      const printed = []
      for (const entry of entries) {
        if (entry.level === 'log' || entry.level === 'info') for (const line of entry.text.split('\n')) printed[printed.length] = line
      }
      return printed
    },
    get truncated() {
      return truncated
    },
  }
}

// ------------------------------------------------------------------- errors

let lineOffset

/**
 * How far the line numbers in an error's stack are from the lines of the
 * learner's code. Found once by throwing from code built the same way.
 */
function stackOffset() {
  if (lineOffset !== undefined) return lineOffset
  try {
    compileFunction('console', 'probe', '\nthrow new Error("probe")')()
  } catch (error) {
    const line = stackLine(error?.stack)
    lineOffset = line === null ? null : line - 2
  }
  return lineOffset
}

/** The line number of the first frame of code built with `new Function`, as written in a stack. */
function stackLine(stack) {
  if (typeof stack !== 'string') return null
  for (const frame of stack.split('\n')) {
    // Chrome and Node write "<anonymous>:4:7"; Firefox writes "> Function:4:7".
    const found = frame.match(/<anonymous>:(\d+):\d+/) ?? frame.match(/> (?:Function|eval):(\d+):\d+/)
    if (found) return Number(found[1])
  }
  return null
}

/** A plain-words hint for the errors beginners meet most. */
export function hintFor(name, message) {
  if (name === 'RangeError' && /call stack/i.test(message)) {
    return 'A function called itself, or another function, so many times without stopping that JavaScript gave up. Look for the case that should stop the calls, and check that every call gets closer to it.'
  }
  if (name === 'ReferenceError') {
    const missing = message.match(/^(.+) is not defined/)
    if (missing) {
      return `\`${missing[1]}\` is used here, but nothing by that name exists at this point. Check the spelling, capital letters included, and that it is declared before this line.`
    }
    if (/before initialization/.test(message)) return 'This name is used on a line before the line that declares it. Move the declaration up.'
  }
  if (name === 'TypeError') {
    const property = message.match(/Cannot read propert(?:y|ies) of (undefined|null)(?: \(reading '(.+)'\))?/)
    if (property) {
      return `Something here was ${property[1]} when the code asked it for ${property[2] ? `\`${property[2]}\`` : 'a property'}. Often it is a position past the end of a list, or a function that returned nothing.`
    }
    if (/is not a function/.test(message)) return 'Something is called with brackets, as if it were a function, but it holds something else. Check the name and what it holds.'
    if (/constant variable/.test(message)) return 'A `const` cannot be given a new value. Declare it with `let` if it has to change.'
    if (/not iterable/.test(message)) return 'A `for...of` loop, or something like it, was given a value it cannot walk through, such as undefined or a number.'
  }
  if (name === 'SyntaxError') {
    if (/has already been declared/.test(message)) return 'The same name is declared twice. A value that is set for you is already declared: use it without `let` or `const`.'
    if (/end of input/.test(message)) return 'The code stops in the middle of something: a bracket, brace or quotation mark that is opened is never closed.'
    if (/Illegal return/.test(message)) return '`return` can only be used inside a function.'
    return 'JavaScript could not read the code, so none of it ran. Look on this line, or the one before it, for a missing or extra bracket, comma or quotation mark.'
  }
  return ''
}

/** An error, as plain data with the line in the learner's code. Never throws. */
function describeError(error, code) {
  let name = 'Error'
  let message = ''
  let stack = null
  try {
    if (typeof error === 'object' && error !== null) {
      name = typeof error.name === 'string' ? error.name : 'Error'
      message = typeof error.message === 'string' ? error.message : ''
      stack = error.stack
    } else {
      name = 'Thrown value'
      message = `The code threw ${formatValue(error, { quoted: true })}. It is usual to throw an error made with \`new Error('...')\`.`
    }
  } catch {
    message = 'The code threw something that could not be read.'
  }

  const offset = stackOffset()
  const raw = offset === null ? null : stackLine(stack)
  const line = raw === null ? null : raw - offset
  return { name, message, line: line !== null && line >= 1 && line <= lineCount(code) ? line : null, hint: hintFor(name, message) }
}

/** The error for code that tries to load other files. */
function importError(found) {
  const what = { statement: 'An `import` statement', call: '`import(...)`', meta: '`import.meta`' }[found.kind]
  return {
    name: 'Not available',
    message: `${what} loads other files, and the playground runs your code on its own.`,
    line: found.line,
    hint: 'Everything the code needs has to be written in it. Remove the import and write the code it would have brought in.',
  }
}

// ------------------------------------------------------------------ running

/**
 * Builds a function from the learner's code. Returns { fn } or { error }.
 * Building is where syntax errors are found: nothing has run yet.
 */
function build(code, parameters, { returnName = null } = {}) {
  const found = findImport(code)
  if (found) return { error: importError(found) }

  const body = returnName ? `${code}\n;return typeof ${returnName} === 'function' ? ${returnName} : undefined` : code
  try {
    return { fn: compileFunction(...parameters, body) }
  } catch (error) {
    const described = describeError(error, code)
    if (described.name === 'SyntaxError') described.line = findSyntaxErrorLine(code, described.message, { given: parameters.slice(1) })
    return { error: described }
  }
}

/** Calls fn with the arguments, timing it. Returns { value, time } or { error, time }. */
function measure(fn, args, code) {
  const start = performanceNow()
  try {
    const value = call(fn, undefined, args)
    return { value, time: performanceNow() - start }
  } catch (error) {
    const time = performanceNow() - start
    return { error: describeError(error, code), time }
  }
}

function check(condition, message) {
  if (!condition) throw new TypeError(message)
}

function checkJob(job) {
  check(typeof job === 'object' && job !== null, 'A job must be an object.')
  check(typeof job.code === 'string', 'A job needs code.')
  check(['run', 'test'].includes(job.action), 'A job is a run or a test.')
  check(['script', 'program', 'function'].includes(job.kind), 'A job is for a script, a program or a function.')
  if (job.kind === 'function') check(NAME.test(job.functionName ?? ''), 'A function job needs the function name.')
  if (job.kind === 'program' && job.action === 'run') {
    for (const name of Object.keys(job.given ?? {})) check(NAME.test(name), `${name} cannot be a variable name.`)
  }
}

/** The values a program starts with, as parameters and their (copied) values. */
function givenOf(given = {}) {
  const names = Object.keys(given)
  return { names, values: names.map((name) => copyValue(given[name])) }
}

function missingFunction(name) {
  return {
    name: 'Missing function',
    message: `No function called ${name} was found.`,
    line: null,
    hint: `The tests call \`${name}\`. Check that the code declares a function with exactly that name, capital letters included.`,
  }
}

function runOnce(job) {
  const console = createConsole()
  const reply = (fields) => ({ action: 'run', printed: console.printed(), console: console.entries, truncated: console.truncated, returned: null, error: null, time: null, ...fields })

  if (job.kind === 'function') {
    const built = build(job.code, ['console'], { returnName: job.functionName })
    if (built.error) return reply({ error: built.error })
    const loaded = measure(built.fn, [console.api], job.code)
    if (loaded.error) return reply({ error: loaded.error, time: loaded.time })
    if (typeof loaded.value !== 'function') return reply({ error: missingFunction(job.functionName) })
    const result = measure(loaded.value, copyValue(job.args ?? []), job.code)
    if (result.error) return reply({ error: result.error, time: result.time })
    return reply({ returned: formatValue(result.value, { quoted: true }), time: result.time })
  }

  const { names, values } = givenOf(job.kind === 'program' ? job.given : {})
  const built = build(job.code, ['console', ...names])
  if (built.error) return reply({ error: built.error })
  const result = measure(built.fn, [console.api, ...values], job.code)
  return reply({ error: result.error ?? null, time: result.time })
}

function testResult(test, functionName, fields) {
  return {
    id: test.id,
    source: test.source,
    status: 'failed',
    call: callOf(test, functionName),
    expected: expectedOf(test),
    got: '',
    difference: '',
    console: [],
    truncated: false,
    error: null,
    time: null,
    ...fields,
  }
}

function runTest(job, test) {
  const console = createConsole()
  const output = () => ({ console: console.entries, truncated: console.truncated })

  if (job.kind === 'function') {
    const built = build(job.code, ['console'], { returnName: job.functionName })
    if (built.error) return testResult(test, job.functionName, { status: 'error', error: built.error })
    const loaded = measure(built.fn, [console.api], job.code)
    if (loaded.error) return testResult(test, job.functionName, { status: 'error', error: loaded.error, ...output() })
    if (typeof loaded.value !== 'function') return testResult(test, job.functionName, { status: 'error', error: missingFunction(job.functionName), ...output() })

    const result = measure(loaded.value, copyValue(test.args), job.code)
    if (result.error) return testResult(test, job.functionName, { status: 'error', error: result.error, time: result.time, ...output() })
    const passed = sameValue(test.returns, result.value)
    return testResult(test, job.functionName, {
      status: passed ? 'passed' : 'failed',
      got: formatValue(result.value, { quoted: true }),
      difference: passed ? '' : describeDifference(test.returns, result.value),
      time: result.time,
      ...output(),
    })
  }

  const { names, values } = givenOf(test.given)
  const built = build(job.code, ['console', ...names])
  if (built.error) return testResult(test, '', { status: 'error', error: built.error })
  const result = measure(built.fn, [console.api, ...values], job.code)
  const printed = console.printed()
  if (result.error) return testResult(test, '', { status: 'error', error: result.error, got: printed.join('\n'), time: result.time, ...output() })
  const passed = samePrinted(test.prints, printed)
  return testResult(test, '', {
    status: passed ? 'passed' : 'failed',
    got: printed.join('\n'),
    difference: passed ? '' : describeOutputDifference(test.prints, printed),
    time: result.time,
    ...output(),
  })
}

function runTests(job, { onProgress }) {
  const start = performanceNow()
  // Read the code once first: a syntax error or an import is reported once,
  // for the whole run, instead of once for every test.
  const names = job.kind === 'program' ? Object.keys(job.tests[0]?.given ?? {}) : []
  const first = build(job.code, ['console', ...names], { returnName: job.kind === 'function' ? job.functionName : null })
  if (first.error) {
    return { action: 'test', error: first.error, results: job.tests.map((test) => testResult(test, job.functionName, { status: 'skipped' })), time: null }
  }

  const results = []
  for (const test of job.tests) {
    const result = runTest(job, test)
    results[results.length] = result
    onProgress?.(result)
  }
  return { action: 'test', error: null, results, time: performanceNow() - start }
}

/**
 * Runs one job and returns its reply. `onProgress(result)` is called after
 * each test of a test job, so that a run stopped part-way still has the
 * results of the tests that finished.
 */
export function runJob(job, { onProgress } = {}) {
  checkJob(job)
  return job.action === 'run' ? runOnce(job) : runTests(job, { onProgress })
}
