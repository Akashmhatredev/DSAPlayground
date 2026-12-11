// Runs lesson code for the content tests. Lesson code is written by the
// project's own authors, so it is run directly here; nothing in this file is
// part of the app. (Running a learner's code safely is a different job, done
// in a sandbox by the playground.)

/** How a printed value looks: text as it is, lists like [1, 2], everything else as JavaScript shows it. */
function show(value) {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return `[${value.map((item) => (typeof item === 'string' ? `'${item}'` : show(item))).join(', ')}]`
  return String(value)
}

/**
 * Runs a program and collects what it prints. `given` holds values that are
 * already set for the program, by name. Returns { printed, error }.
 */
export function runProgram(code, given = {}) {
  const printed = []
  const console = { log: (...values) => printed.push(values.map(show).join(' ')) }

  try {
    new Function('console', ...Object.keys(given), code)(console, ...Object.values(given))
    return { printed, error: null }
  } catch (error) {
    return { printed, error }
  }
}

/** Runs code that declares a function and hands that function back. */
export function loadFunction(code, name) {
  return new Function('console', `${code}\nreturn ${name}`)({ log() {} })
}

/** What a function exercise's code returns for each test: [{ args, returns, got }]. */
export function runFunctionTests(code, exercise) {
  return exercise.tests.map((test) => {
    // Each test gets a fresh function and its own copy of the arguments.
    const fn = loadFunction(code, exercise.functionName)
    return { ...test, got: fn(...structuredClone(test.args)) }
  })
}

/** What a program exercise's code prints for each test: [{ given, prints, got, error }]. */
export function runProgramTests(code, exercise) {
  return exercise.tests.map((test) => {
    const { printed, error } = runProgram(code, structuredClone(test.given))
    return { ...test, got: printed, error }
  })
}
