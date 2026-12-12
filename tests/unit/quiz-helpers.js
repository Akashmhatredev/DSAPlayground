// Answering quiz questions through the page, the way a learner would: by
// picking, typing and moving things. Shared by the quiz tests and the lesson
// flow tests.
import { flushPromises } from '@vue/test-utils'

const plain = (text) => text.replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim()
const clean = (text) => text.replace(/\s+/g, ' ').trim()

/** The button inside `wrapper` whose words are exactly `label`. */
export const buttonNamed = (wrapper, label) => wrapper.findAll('button').find((candidate) => clean(candidate.text()) === label)

/** Moves the steps of an "order" question into the order given (positions in the right order). */
async function arrange(quiz, question, wanted) {
  for (let place = 0; place < wanted.length; place += 1) {
    const target = plain(question.steps[wanted[place]])
    let at = quiz.findAll('.q-step').findIndex((step) => clean(step.find('.q-step-text').text()) === target)

    while (at > place) {
      await quiz.findAll('.q-step')[at].findAll('button')[0].trigger('click')
      at -= 1
    }
  }
}

/** Gives an answer to the question on screen. `right` chooses between the right answer and a wrong one. */
export async function giveAnswer(quiz, question, right = true) {
  if (question.type === 'choice') {
    const correct = question.options.findIndex((option) => option.correct)
    const pick = right ? correct : (correct + 1) % question.options.length
    await quiz.findAll('.q-options input[type="radio"]')[pick].setValue(true)
  }

  if (question.type === 'output') {
    await quiz.find('textarea').setValue(right ? question.answer.join('\n') : 'definitely not this')
  }

  if (question.type === 'bug') {
    const radios = quiz.findAll('.q-lines input[type="radio"]')
    const wanted = radios.find((radio) => Number(radio.element.value) === question.line)
    const other = radios.find((radio) => Number(radio.element.value) !== question.line)
    await (right ? wanted : other).setValue(true)
  }

  if (question.type === 'blank') {
    await quiz.find('.q-blank input').setValue(right ? question.answers[0] : 'definitelyWrong')
  }

  if (question.type === 'order') {
    const inOrder = question.steps.map((unused, index) => index)
    await arrange(quiz, question, right ? inOrder : [...inOrder].reverse())
  }
}

/**
 * Takes a whole quiz, answering right or wrong as `pattern` says
 * ([true, true, false, ...]), and stops on the score.
 */
export async function takeQuiz(quiz, questions, pattern) {
  for (const [index, question] of questions.entries()) {
    await giveAnswer(quiz, question, pattern[index])
    await buttonNamed(quiz, 'Check my answer').trigger('click')
    await buttonNamed(quiz, index === questions.length - 1 ? 'See my score' : 'Next question').trigger('click')
    await flushPromises()
  }
}
