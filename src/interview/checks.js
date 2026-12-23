// Checking answers that code can check, by running code for real.
//
// A predicted output is compared with what the snippet prints when it is run
// in the sandbox, the same sandbox that runs the learner's own code. Nothing
// is compared with a stored answer: the code is the answer.
import { pickCode } from '@/content/schema'
import { compareOutput } from './mock'

/**
 * Runs a question's snippet with `execute` (from useRunner) and compares what
 * it prints with the learner's prediction. Resolves to { correct, expected },
 * or to { failed: message } when the code could not be run.
 */
export async function checkOutput(execute, question, predicted) {
  const outcome = await execute({ action: 'run', kind: 'script', code: pickCode(question.snippet) })
  if (outcome.status === 'timeout') return { failed: 'The code took too long to run, so the prediction could not be checked.' }
  if (outcome.status === 'stopped') return { failed: 'The check was stopped before it finished.' }
  if (outcome.status !== 'done') return { failed: outcome.message ?? 'The code could not be run.' }
  if (outcome.reply.error) return { failed: `The code stopped with an error (${outcome.reply.error.name}), so the prediction could not be checked.` }
  return compareOutput(predicted, outcome.reply.printed)
}

/**
 * Compares chosen growth rates with a complexity question's answer:
 * { correct, parts: [{ part, chosen, expected, right }] }.
 */
export function checkGrowth(question, chosen) {
  const parts = Object.keys(question.answer ?? {}).map((part) => ({
    part,
    chosen: chosen?.[part] ?? null,
    expected: question.answer[part],
    right: chosen?.[part] === question.answer[part],
  }))
  return { correct: parts.length > 0 && parts.every((part) => part.right), parts }
}
