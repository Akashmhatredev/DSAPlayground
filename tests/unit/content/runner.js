// Runs lesson code for the tests, through the playground's own runner core
// (src/playground/javascript/core.js): the code a learner's answer goes
// through in the browser is the code every sample, quiz and exercise in the
// lessons is checked with here. Only the worker around it is left out: these
// tests call the core directly.
import { runJob } from '@/playground/javascript/core'
import { exampleTests } from '@/playground/tests'

/**
 * Runs a program and collects what it prints. `given` holds values that are
 * already set for the program, by name. Returns { printed, error }, where
 * error is null or { name, message, line, hint }.
 */
export function runProgram(code, given = {}) {
  const reply = runJob({ action: 'run', kind: 'program', code, given })
  return { printed: reply.printed, error: reply.error }
}

/**
 * Runs an exercise's own tests against some code, as the playground's "Run
 * the tests" does. Returns the runner's reply: { error, results, time }, each
 * result with a status of passed, failed or error.
 */
export function runExerciseTests(code, exercise) {
  const job = { action: 'test', kind: exercise.kind, code, tests: exampleTests(exercise) }
  if (exercise.kind === 'function') job.functionName = exercise.functionName
  return runJob(job)
}
