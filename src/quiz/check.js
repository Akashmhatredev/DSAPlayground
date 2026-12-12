// Checking quiz answers and scoring a quiz. Pure functions: a question and an
// answer go in, a verdict comes out.
//
// The five kinds of question, and what a learner's answer looks like for each:
//
//   choice  pick one option            the position of the option picked
//   output  predict what code prints   the text typed, one printed line per line
//   bug     find the line with the bug  the number of the line picked
//   blank   fill in the blank           the text typed
//   order   put the steps in order      the steps as arranged, as their
//                                       positions in the right order
//
// The format of a question is described in src/content/schema.js.

export const QUESTION_TYPES = Object.freeze(['choice', 'output', 'bug', 'blank', 'order'])

/** The percentage needed to pass a quiz. */
export const PASS_MARK = 70

/** Printed output with the differences that do not matter removed: spaces at line ends, blank lines at the end. */
export function normalizeOutput(text) {
  return String(text ?? '')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/\n+$/, '')
    .trimStart()
}

/** A typed word or piece of code with the spacing evened out. Capital letters still matter. */
export function normalizeBlank(text) {
  return String(text ?? '')
    .trim()
    .replace(/\s+/g, ' ')
}

/** Whether the learner has given an answer that can be checked. */
export function isAnswered(question, answer) {
  switch (question.type) {
    case 'choice':
    case 'bug':
      return Number.isInteger(answer)
    case 'output':
      return typeof answer === 'string' && answer.trim() !== ''
    case 'blank':
      return normalizeBlank(answer) !== ''
    case 'order':
      return Array.isArray(answer) && answer.length === question.steps.length
    default:
      return false
  }
}

/** Whether an answer is right. */
export function checkAnswer(question, answer) {
  if (!isAnswered(question, answer)) return false

  switch (question.type) {
    case 'choice':
      return question.options[answer]?.correct === true
    case 'output':
      return normalizeOutput(answer) === normalizeOutput(question.answer.join('\n'))
    case 'bug':
      return answer === question.line
    case 'blank':
      return question.answers.some((accepted) => normalizeBlank(accepted) === normalizeBlank(answer))
    case 'order':
      return answer.every((position, index) => position === index)
    default:
      return false
  }
}

/** The lines a bug question shows: lines of code, or steps written in words. */
export function bugLines(question, pickCode) {
  return question.steps ?? pickCode(question.code).replace(/\n$/, '').split('\n')
}

/**
 * The order in which an "order" question first shows its steps, as positions
 * in the right order. It is mixed up the same way every time for the same
 * question, and is never already in the right order.
 */
export function startingOrder(question) {
  const size = question.steps.length
  // A number worked out from the question's id, so each question is mixed differently.
  let seed = [...question.id].reduce((total, character) => (total * 31 + character.codePointAt(0)) % 9973, 7)

  const order = Array.from({ length: size }, (unused, index) => index)
  for (let index = size - 1; index > 0; index -= 1) {
    seed = (seed * 137 + 11) % 9973
    const other = seed % (index + 1)
    ;[order[index], order[other]] = [order[other], order[index]]
  }

  // Mixing can land on the right order by chance. Moving the first step to the end fixes that.
  if (order.every((position, index) => position === index)) order.push(order.shift())
  return order
}

/** A whole number percentage. */
export function percentOf(correct, total) {
  return total > 0 ? Math.round((correct / total) * 100) : 0
}

/** The score for a finished quiz, from a list saying whether each answer was right. */
export function scoreQuiz(results) {
  const total = results.length
  const correct = results.filter(Boolean).length
  const percent = percentOf(correct, total)

  return { correct, total, percent, passed: total > 0 && percent >= PASS_MARK }
}
