// The quiz, taken through the page with the stand-in lesson's five questions,
// one of each kind.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import QuizPanel from '@/components/quiz/QuizPanel.vue'
import QuizQuestion from '@/components/quiz/QuizQuestion.vue'
import { startingOrder } from '@/quiz/check'
import { storage } from '@/services/storage'
import { PROGRESS_KEY, useProgressStore } from '@/stores/progress'
import { fixtureLesson } from './fixtures/lesson'
import { buttonNamed, giveAnswer, takeQuiz } from './quiz-helpers'

vi.mock('@/content/curriculum', async () => ({ ...(await import('./fixtures/curriculum')) }))

enableAutoUnmount(afterEach)
afterEach(() => {
  storage.remove(PROGRESS_KEY)
  localStorage.clear()
})

const questions = fixtureLesson.quiz
const [choice, output, bug, blank, order] = questions
const clean = (text) => text.replace(/\s+/g, ' ').trim()

function mountQuiz(only = questions) {
  const pinia = createPinia()
  const wrapper = mount(QuizPanel, {
    props: { lessonId: 'arrays-intro', questions: only },
    attachTo: document.body,
    global: { plugins: [pinia] },
  })
  return { wrapper, progress: useProgressStore(pinia) }
}

/** Answers the question on screen and presses "Check my answer". */
async function answerAndCheck(wrapper, question, right) {
  await giveAnswer(wrapper, question, right)
  await buttonNamed(wrapper, 'Check my answer').trigger('click')
}

describe('QuizQuestion', () => {
  const mountQuestion = (question, modelValue = null, locked = false) =>
    mount(QuizQuestion, { props: { question, modelValue, locked }, attachTo: document.body })

  it('choice: offers every option as one group of radio buttons', () => {
    const wrapper = mountQuestion(choice)
    const radios = wrapper.findAll('input[type="radio"]')

    expect(wrapper.find('fieldset legend').text()).toBe('Choose one answer')
    expect(radios).toHaveLength(3)
    expect(new Set(radios.map((radio) => radio.attributes('name'))).size).toBe(1)
    expect(wrapper.findAll('.q-option').map((option) => option.text())).toEqual(choice.options.map((option) => option.text))
  })

  it('choice: reports the option picked', async () => {
    const wrapper = mountQuestion(choice)

    await wrapper.findAll('input[type="radio"]')[1].setValue(true)

    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual([1])
  })

  it('choice: does not give the answer away in the page', () => {
    const wrapper = mountQuestion(choice)

    expect(wrapper.html()).not.toContain(choice.options[0].why)
    expect(wrapper.html()).not.toMatch(/correct/i)
  })

  it('output: shows the code and a labelled box to type the output into', async () => {
    const wrapper = mountQuestion(output, '')
    const box = wrapper.find('textarea')

    expect(wrapper.find('.code-pre').text()).toContain('console.log(scores[2])')
    expect(wrapper.find(`label[for="${box.attributes('id')}"]`).text()).toBe('What does it print?')
    expect(wrapper.find(`#${box.attributes('aria-describedby')}`).text()).toContain('one line for each line the code prints')
    expect(wrapper.html()).not.toContain(output.why)

    await box.setValue('9\n3')
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['9\n3'])
  })

  it('bug: offers each line of the code to pick, numbered, and skips blank lines', () => {
    const wrapper = mountQuestion(bug)
    const lines = wrapper.findAll('.q-line')

    expect(wrapper.find('legend').text()).toBe('Pick the line that is wrong')
    expect(lines.map((line) => [line.find('.q-line-number').text(), line.find('code').text()])).toEqual([
      ['1', 'const scores = [7, 3, 9]'],
      ['2', 'const last = scores.length'],
      ['3', 'console.log(scores[last])'],
    ])
    // The fixed code is the answer. It must not be on the page.
    expect(wrapper.html()).not.toContain('scores.length - 1')
  })

  it('bug: keeps the real line numbers when the code has blank lines', async () => {
    const question = { ...bug, code: { javascript: 'let a = 1\n\nlet b = 2\n' } }
    const wrapper = mountQuestion(question)

    expect(wrapper.findAll('.q-line-number').map((number) => number.text())).toEqual(['1', '3'])
    await wrapper.findAll('input[type="radio"]')[1].setValue(true)
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual([3])
  })

  it('bug: offers plain steps instead when the question is about steps', () => {
    const question = { id: 'x', type: 'bug', steps: ['Find the length.', 'Add one to it.', 'Read the value there.'], line: 2 }
    const wrapper = mountQuestion(question)

    expect(wrapper.find('legend').text()).toBe('Pick the step that is wrong')
    expect(wrapper.findAll('.q-line').map((line) => line.text())).toEqual(['1Find the length.', '2Add one to it.', '3Read the value there.'])
    expect(wrapper.find('.q-line code').exists()).toBe(false)
  })

  it('blank: shows the code with its gap and a labelled box for what goes in it', async () => {
    const wrapper = mountQuestion(blank, '')

    expect(wrapper.find('.code-caption').text()).toBe('Code with a blank')
    expect(wrapper.find('.code-pre').text()).toContain('console.log(scores[___])')
    expect(wrapper.find('.q-blank label').text()).toBe('What goes in the blank?')

    await wrapper.find('.q-blank input').setValue('0')
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['0'])
  })

  it('order: shows the steps as they are arranged, each with a named button to move it up or down', () => {
    const wrapper = mountQuestion(order, [2, 0, 1])
    const steps = wrapper.findAll('.q-step')

    expect(steps.map((step) => step.find('.q-step-text').text())).toEqual([order.steps[2], order.steps[0], order.steps[1]])
    expect(steps[1].findAll('button').map((button) => button.attributes('aria-label'))).toEqual([
      'Move “Find the length of the array.” up',
      'Move “Find the length of the array.” down',
    ])
  })

  it('order: moves a step up or down', async () => {
    const wrapper = mountQuestion(order, [2, 0, 1])

    await wrapper.findAll('.q-step')[1].findAll('button')[0].trigger('click')
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual([[0, 2, 1]])

    await wrapper.setProps({ modelValue: [0, 2, 1] })
    await wrapper.findAll('.q-step')[1].findAll('button')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual([[0, 1, 2]])
  })

  it('order: does nothing when the first step is moved up or the last one down, and says those buttons are off', async () => {
    const wrapper = mountQuestion(order, [2, 0, 1])
    const steps = wrapper.findAll('.q-step')

    await steps[0].findAll('button')[0].trigger('click')
    await steps[2].findAll('button')[1].trigger('click')

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(steps[0].findAll('button')[0].attributes('aria-disabled')).toBe('true')
    expect(steps[2].findAll('button')[1].attributes('aria-disabled')).toBe('true')
    expect(steps[1].findAll('button')[0].attributes('aria-disabled')).toBeUndefined()
  })

  it.each([
    ['choice', choice, 0],
    ['bug', bug, 2],
  ])('%s: cannot be changed once it is locked', (label, question, answer) => {
    const wrapper = mountQuestion(question, answer, true)

    expect(wrapper.find('fieldset').element.disabled).toBe(true)
  })

  it('output, blank and order cannot be changed once locked either', async () => {
    expect(mountQuestion(output, '9', true).find('textarea').attributes('readonly')).toBeDefined()
    expect(mountQuestion(blank, '0', true).find('.q-blank input').element.disabled).toBe(true)

    const ordered = mountQuestion(order, [2, 0, 1], true)
    await ordered.findAll('.q-step')[1].findAll('button')[0].trigger('click')
    expect(ordered.emitted('update:modelValue')).toBeUndefined()
  })
})

describe('QuizPanel: one question at a time', () => {
  it('starts on the first question and says how many there are', () => {
    const { wrapper } = mountQuiz()

    expect(wrapper.find('.quiz-count').text()).toBe('Question 1 of 5')
    expect(wrapper.find('h3').text()).toBe(choice.question)
    expect(wrapper.findAll('.quiz-dot')).toHaveLength(5)
    expect(wrapper.findAll('.quiz-dot.is-current')).toHaveLength(1)
  })

  it('will not check until an answer has been given, and says why', async () => {
    const { wrapper } = mountQuiz()
    const check = buttonNamed(wrapper, 'Check my answer')

    expect(check.attributes('aria-disabled')).toBe('true')
    expect(wrapper.find('.quiz-nudge').text()).toBe('Give an answer first.')

    await check.trigger('click')
    expect(wrapper.find('.quiz-feedback').exists()).toBe(false)
    expect(buttonNamed(wrapper, 'Check my answer').exists()).toBe(true)
  })

  it('allows checking as soon as an answer is given', async () => {
    const { wrapper } = mountQuiz()

    await giveAnswer(wrapper, choice, true)

    expect(buttonNamed(wrapper, 'Check my answer').attributes('aria-disabled')).toBeUndefined()
    expect(wrapper.find('.quiz-nudge').exists()).toBe(false)
  })

  it('has a place for feedback that is there from the start, so that it is read out when it fills', () => {
    const { wrapper } = mountQuiz()
    const area = wrapper.find('.quiz-feedback-area')

    expect(area.attributes('role')).toBe('status')
    expect(area.text()).toBe('')
  })

  it('locks the question once it is checked: one try per question', async () => {
    const { wrapper } = mountQuiz()

    await answerAndCheck(wrapper, choice, false)

    expect(wrapper.find('fieldset').element.disabled).toBe(true)
    expect(buttonNamed(wrapper, 'Check my answer')).toBeUndefined()
    expect(buttonNamed(wrapper, 'Next question').exists()).toBe(true)
  })

  it('moves to the next question, clears the feedback and puts the keyboard on the new question', async () => {
    const { wrapper } = mountQuiz()
    await answerAndCheck(wrapper, choice, true)

    await buttonNamed(wrapper, 'Next question').trigger('click')
    await flushPromises()

    expect(wrapper.find('.quiz-count').text()).toBe('Question 2 of 5')
    expect(clean(wrapper.find('h3').text())).toBe(output.question)
    expect(wrapper.find('.quiz-feedback').exists()).toBe(false)
    expect(document.activeElement).toBe(wrapper.find('h3').element)
  })

  it('marks each dot as right or wrong as the quiz goes on', async () => {
    const { wrapper } = mountQuiz()
    await answerAndCheck(wrapper, choice, true)
    await buttonNamed(wrapper, 'Next question').trigger('click')
    await answerAndCheck(wrapper, output, false)

    const dots = wrapper.findAll('.quiz-dot').map((dot) => dot.classes().filter((name) => name.startsWith('is-')).join())
    expect(dots).toEqual(['is-right', 'is-wrong,is-current', '', '', ''])
  })

  it('keeps the keyboard on the button after a step is moved, and says where the step went', async () => {
    const { wrapper } = mountQuiz([order, choice, output, bug, blank])
    const second = wrapper.findAll('.q-step')[1]
    const moving = second.find('.q-step-text').text()
    const up = second.findAll('button')[0]
    up.element.focus()

    await up.trigger('click')
    await flushPromises()

    const first = wrapper.findAll('.q-step')[0]
    expect(first.find('.q-step-text').text()).toBe(moving)
    expect(document.activeElement).toBe(first.findAll('button')[0].element)
    expect(wrapper.find('.q-order [role="status"]').text()).toBe(`“${moving}” is now step 1 of 3.`)
  })

  it('keeps the keyboard on the Down button when a step is moved down', async () => {
    const { wrapper } = mountQuiz([order, choice, output, bug, blank])
    const moving = wrapper.findAll('.q-step')[0].find('.q-step-text').text()

    await wrapper.findAll('.q-step')[0].findAll('button')[1].trigger('click')
    await flushPromises()

    const second = wrapper.findAll('.q-step')[1]
    expect(second.find('.q-step-text').text()).toBe(moving)
    expect(document.activeElement).toBe(second.findAll('button')[1].element)
    expect(wrapper.find('.q-order [role="status"]').text()).toBe(`“${moving}” is now step 2 of 3.`)
  })

  it('has the place for that announcement ready before any step is moved', () => {
    const { wrapper } = mountQuiz([order, choice, output, bug, blank])

    expect(wrapper.find('.q-order [role="status"]').text()).toBe('')
  })

  it('starts an "order" question mixed up, never already solved', async () => {
    const { wrapper } = mountQuiz([order, choice, output, bug, blank])
    const shown = wrapper.findAll('.q-step-text').map((step) => step.text())

    expect(shown).toEqual(startingOrder(order).map((position) => order.steps[position]))
    expect(shown).not.toEqual(order.steps)
  })
})

describe('QuizPanel: feedback explains every answer', () => {
  const feedbackAfter = async (question, right) => {
    const { wrapper } = mountQuiz([question, ...questions.filter((candidate) => candidate !== question)])
    await answerAndCheck(wrapper, question, right)
    return wrapper.find('.quiz-feedback')
  }

  it.each(questions.map((question) => [question.type, question]))('%s: says "Right." and why, for a right answer', async (type, question) => {
    const feedback = await feedbackAfter(question, true)

    expect(feedback.classes()).toContain('is-right')
    expect(feedback.find('.quiz-verdict').text()).toBe('Right.')
    expect(clean(feedback.text())).toContain(clean((question.why ?? question.options.find((option) => option.correct).why).replace(/`/g, '')))
  })

  it.each(questions.map((question) => [question.type, question]))('%s: says "Not quite." and why, for a wrong answer', async (type, question) => {
    const feedback = await feedbackAfter(question, false)

    expect(feedback.classes()).toContain('is-wrong')
    expect(feedback.find('.quiz-verdict').text()).toBe('Not quite.')
  })

  it('choice: explains the option that was picked, then gives the right one with its reason', async () => {
    const feedback = clean((await feedbackAfter(choice, false)).text())

    expect(feedback).toContain(choice.options[1].why)
    expect(feedback).toContain(`The right answer: ${choice.options[0].text} ${choice.options[0].why}`)
  })

  it('output: shows what the code really prints', async () => {
    const feedback = await feedbackAfter(output, false)

    expect(feedback.find('.quiz-lines').text()).toBe('9\n3')
  })

  it('bug: names the line that is wrong', async () => {
    const feedback = clean((await feedbackAfter(bug, false)).text())

    expect(feedback).toContain('The one that is wrong is number 2: const last = scores.length')
  })

  it('blank: gives an answer that works', async () => {
    expect(clean((await feedbackAfter(blank, false)).text())).toContain('An answer that works: 0')
  })

  it('order: shows the right order', async () => {
    const feedback = await feedbackAfter(order, false)

    expect(feedback.findAll('ol li').map((step) => step.text())).toEqual(order.steps)
  })

  it('does not repeat the right answer when the answer given was right', async () => {
    const feedback = await feedbackAfter(output, true)

    expect(feedback.find('.quiz-lines').exists()).toBe(false)
    expect(feedback.text()).not.toContain('It prints:')
  })
})

describe('QuizPanel: the score', () => {
  it('shows the score, saves it, finishes the lesson and marks Understand as done on a pass', async () => {
    const { wrapper, progress } = mountQuiz()

    await takeQuiz(wrapper, questions, [true, true, true, true, true])

    expect(wrapper.find('.quiz-result-title').text()).toBe('You passed.')
    expect(clean(wrapper.find('.quiz-score').text())).toBe('5 of 5 right, which is 100%')
    expect(progress.quizOf('arrays-intro')).toMatchObject({ attempts: 1, last: { correct: 5, total: 5, percent: 100 } })
    expect(progress.isCompleted('arrays-intro')).toBe(true)
    expect(progress.phasesOf('arrays-intro').understand).toBe(true)
    expect(wrapper.emitted('finished')).toEqual([[{ correct: 5, total: 5, percent: 100, passed: true }]])
  })

  it('passes at four out of five', async () => {
    const { wrapper, progress } = mountQuiz()

    await takeQuiz(wrapper, questions, [true, true, false, true, true])

    expect(wrapper.find('.quiz-result-title').text()).toBe('You passed.')
    expect(clean(wrapper.find('.quiz-score').text())).toBe('4 of 5 right, which is 80%')
    expect(progress.isCompleted('arrays-intro')).toBe(true)
  })

  it('does not pass at three out of five: the score is saved, the lesson is not finished', async () => {
    const { wrapper, progress } = mountQuiz()

    await takeQuiz(wrapper, questions, [true, false, false, true, true])

    expect(wrapper.find('.quiz-result-title').text()).toBe('Not a pass yet.')
    expect(clean(wrapper.find('.quiz-score').text())).toBe('3 of 5 right, which is 60%')
    expect(wrapper.find('.quiz-result').text()).toContain('70% or more is a pass')
    expect(progress.quizOf('arrays-intro')).toMatchObject({ attempts: 1, last: { correct: 3, percent: 60 } })
    expect(progress.isCompleted('arrays-intro')).toBe(false)
    expect(progress.phasesOf('arrays-intro').understand).toBe(false)
  })

  it('saves nothing until the last question has been answered', async () => {
    const { wrapper, progress } = mountQuiz()

    await answerAndCheck(wrapper, choice, true)
    await buttonNamed(wrapper, 'Next question').trigger('click')
    await answerAndCheck(wrapper, output, true)

    expect(progress.quizOf('arrays-intro')).toBeNull()
    expect(progress.isEmpty).toBe(true)
  })

  it('lists which questions were right and which were missed', async () => {
    const { wrapper } = mountQuiz()

    await takeQuiz(wrapper, questions, [true, false, true, false, true])

    expect(wrapper.findAll('.quiz-review-item .tag').map((tag) => tag.text())).toEqual(['Right', 'Missed', 'Right', 'Missed', 'Right'])
    expect(wrapper.findAll('.quiz-review-item').map((item) => clean(item.text()).replace(/^(Right|Missed) /, ''))).toEqual(
      questions.map((question) => clean(question.question.replace(/`/g, ''))),
    )
  })

  it('puts the keyboard on the result when the quiz ends', async () => {
    const { wrapper } = mountQuiz()

    await takeQuiz(wrapper, questions, [true, true, true, true, true])

    expect(document.activeElement).toBe(wrapper.find('.quiz-result-title').element)
  })

  it('counts towards the streak, pass or not', async () => {
    const { wrapper, progress } = mountQuiz()

    await takeQuiz(wrapper, questions, [false, false, false, false, false])

    expect(progress.streak.current).toBe(1)
  })
})

describe('QuizPanel: taking it again', () => {
  it('starts again from the first question with every answer cleared', async () => {
    const { wrapper } = mountQuiz()
    await takeQuiz(wrapper, questions, [true, false, false, true, true])

    await buttonNamed(wrapper, 'Take the quiz again').trigger('click')
    await flushPromises()

    expect(wrapper.find('.quiz-count').text()).toBe('Question 1 of 5')
    expect(wrapper.findAll('input[type="radio"]').filter((radio) => radio.element.checked)).toHaveLength(0)
    expect(wrapper.findAll('.quiz-dot.is-right, .quiz-dot.is-wrong')).toHaveLength(0)
    expect(buttonNamed(wrapper, 'Check my answer').attributes('aria-disabled')).toBe('true')
    expect(document.activeElement).toBe(wrapper.find('h3').element)
  })

  it('records the second try, keeps the best score and finishes the lesson once it is passed', async () => {
    const { wrapper, progress } = mountQuiz()
    await takeQuiz(wrapper, questions, [true, false, false, true, true])
    expect(progress.isCompleted('arrays-intro')).toBe(false)

    await buttonNamed(wrapper, 'Take the quiz again').trigger('click')
    await flushPromises()
    await takeQuiz(wrapper, questions, [true, true, true, true, true])

    expect(progress.quizOf('arrays-intro')).toMatchObject({ attempts: 2, last: { percent: 100 }, best: { percent: 100 } })
    expect(progress.isCompleted('arrays-intro')).toBe(true)
  })

  it('never lowers the best score with a worse second try', async () => {
    const { wrapper, progress } = mountQuiz()
    await takeQuiz(wrapper, questions, [true, true, true, true, true])
    await buttonNamed(wrapper, 'Take the quiz again').trigger('click')
    await flushPromises()

    await takeQuiz(wrapper, questions, [false, false, false, false, false])

    expect(progress.quizOf('arrays-intro')).toMatchObject({ attempts: 2, last: { percent: 0 }, best: { percent: 100 } })
    // A lesson finished by passing stays finished.
    expect(progress.isCompleted('arrays-intro')).toBe(true)
  })

  it('shows the best score so far, and only once there is one', async () => {
    const { wrapper } = mountQuiz()
    expect(wrapper.find('.quiz-best').exists()).toBe(false)

    await takeQuiz(wrapper, questions, [true, true, true, true, false])

    expect(clean(wrapper.find('.quiz-best').text())).toBe('Your best so far: 4 of 5 (80%), from 1 try.')
  })

  it('shows a best score from an earlier visit as soon as the quiz is opened', () => {
    const pinia = createPinia()
    useProgressStore(pinia).recordQuiz('arrays-intro', { correct: 3, total: 5 })

    const wrapper = mount(QuizPanel, { props: { lessonId: 'arrays-intro', questions }, global: { plugins: [pinia] } })

    expect(clean(wrapper.find('.quiz-best').text())).toBe('Your best so far: 3 of 5 (60%), from 1 try.')
  })
})
