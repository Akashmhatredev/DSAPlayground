// A learner's whole journey through one lesson, then interview practice and
// revision, ending on the dashboard, which must show exactly what they did.
import { expect, test } from '@playwright/test'
import { SAMPLE, lessonFile, open, watch } from './support.js'

const plain = (text) => text.replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim()

/** Answers the quiz question on screen correctly, through the page, as a learner would. */
async function answer(page, question) {
  const quiz = page.locator('.quiz')
  if (question.type === 'choice') await quiz.locator('.q-options .q-radio').nth(question.options.findIndex((option) => option.correct)).check()
  if (question.type === 'output') await quiz.locator('textarea').fill(question.answer.join('\n'))
  if (question.type === 'bug') await quiz.locator(`.q-lines .q-radio[value="${question.line}"]`).check()
  if (question.type === 'blank') await quiz.locator('.q-blank input').fill(question.answers[0])
  if (question.type === 'order') {
    for (let place = 0; place < question.steps.length; place += 1) {
      const target = plain(question.steps[place])
      const texts = (await quiz.locator('.q-step .q-step-text').allTextContents()).map(plain)
      for (let at = texts.indexOf(target); at > place; at -= 1) {
        await quiz.locator('.q-step').nth(at).getByRole('button', { name: /up$/ }).click()
      }
    }
  }
}

/** Replaces the code in the editor with `code`, as typing would. */
async function writeCode(page, code) {
  const editor = page.locator('.cm-content').first()
  await editor.click()
  await page.keyboard.press(process.platform === 'darwin' ? 'Meta+A' : 'Control+A')
  await page.keyboard.press('Delete')
  await page.keyboard.insertText(code)
}

test('a learner reads a lesson, runs it, passes its quiz, solves an exercise, practises and sees it all on the dashboard', async ({ page }) => {
  test.setTimeout(240_000)
  const watching = watch(page)
  const lesson = await lessonFile(SAMPLE.lesson)

  // Learn, then on to Experiment.
  await open(page, `/learn/${lesson.id}`)
  await page.getByRole('link', { name: 'Go to Experiment' }).click()

  // Experiment: run the visualizer to its last step.
  await expect(page.locator('.viz').first()).toBeVisible()
  await page.locator('.viz').first().focus()
  await page.keyboard.press('End')
  await page.getByRole('link', { name: 'Go to Understand' }).click()

  // Understand: pass the quiz.
  const quiz = page.locator('.quiz')
  await expect(quiz).toBeVisible()
  for (const [index, question] of lesson.quiz.entries()) {
    await answer(page, question)
    await quiz.getByRole('button', { name: 'Check my answer' }).click()
    await expect(quiz.locator('.quiz-verdict')).toHaveText(/Right\./)
    await quiz.getByRole('button', { name: index === lesson.quiz.length - 1 ? 'See my score' : 'Next question' }).click()
  }
  await expect(quiz.locator('.quiz-result-title')).toHaveText('You passed.')

  // An exercise, solved in the playground with its own first solution.
  const exercise = lesson.exercises.find((candidate) => candidate.id === SAMPLE.exercise)
  await open(page, `/playground/${exercise.id}`)
  await writeCode(page, exercise.solutions[0].code.javascript)
  await page.getByRole('button', { name: 'Run the tests' }).click()
  await expect(page.locator('.workspace [role="status"]').first()).toContainText('Solved!', { timeout: 30_000 })

  // An interview question, answered and rated.
  await open(page, `/interview/${SAMPLE.question}`)
  await page.getByRole('button', { name: 'Show the rest at once' }).click()
  await page.getByText('Shaky', { exact: true }).click()
  await expect(page.locator('.question-rated')).toContainText('Kept: shaky')

  // The dashboard shows exactly that.
  await open(page, '/dashboard')
  await expect(page.locator('.tally-line')).toContainText('1 of')
  await expect(page.locator('.facts')).toContainText('1 exercise solved')
  await expect(page.locator('.quiz-table tbody tr')).toHaveCount(1)
  await expect(page.locator('.interview-summary')).toContainText('You rated 1 answer: 0 solid, 1 shaky and 0 missed.')
  await expect(page.locator('.revision-card')).toContainText('The next review is tomorrow')
  watching.clean()
})

test('a mock interview runs against the clock, survives a reload, and leaves a report', async ({ page }) => {
  const watching = watch(page)
  await page.clock.install({ time: new Date(2026, 11, 22, 9, 0, 0) })
  await open(page, '/interview/mock')
  await page.getByRole('button', { name: 'Start: warm-up' }).click()
  await expect(page.locator('.clock-time')).toHaveText('15:00')

  await page.clock.fastForward('02:00')
  await expect(page.locator('.clock-time')).toHaveText('13:00')

  // A reload keeps the session and its clock.
  await page.reload()
  await expect(page.locator('.clock-time')).toHaveText(/^1[23]:\d\d$/)

  // Time runs out.
  await page.clock.fastForward('14:00')
  await expect(page.locator('.review')).toBeVisible()
  await expect(page.locator('.review')).toContainText('Time ran out.')

  for (const picker of await page.locator('.rating').all()) await picker.getByText('Missed', { exact: true }).click()
  await page.getByRole('button', { name: 'See the report' }).click()
  await expect(page.locator('#main h1')).toHaveText('Mock interview report')
  await expect(page.locator('.score-number')).toHaveText('0%')

  await open(page, '/interview/mock')
  await expect(page.locator('.history-table tbody tr')).toHaveCount(1)
  watching.clean()
})

test('revision: a lesson whose quiz was taken yesterday is due today, and a review moves it on', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 21, 10) })
  const lesson = await lessonFile(SAMPLE.lesson)
  await open(page, `/learn/${lesson.id}/understand`)
  const quiz = page.locator('.quiz')
  for (const [index, question] of lesson.quiz.entries()) {
    await answer(page, question)
    await quiz.getByRole('button', { name: 'Check my answer' }).click()
    await quiz.getByRole('button', { name: index === lesson.quiz.length - 1 ? 'See my score' : 'Next question' }).click()
  }

  await page.clock.setFixedTime(new Date(2026, 11, 22, 10))
  await open(page, '/review')
  await expect(page.locator('.queue-item')).toHaveCount(1)
  await page.getByRole('button', { name: 'Review it' }).click()
  await expect(page.locator('.quiz')).toBeVisible()

  // The review asks three of the lesson's quiz questions; answer each correctly.
  for (let index = 0; index < 3; index += 1) {
    const text = plain(await page.locator('.quiz-question').innerText())
    const question = lesson.quiz.find((candidate) => plain(candidate.question) === text)
    await answer(page, question)
    await quiz.getByRole('button', { name: 'Check my answer' }).click()
    await quiz.getByRole('button', { name: index === 2 ? 'See my score' : 'Next question' }).click()
  }
  await expect(page.locator('.review-result')).toContainText('moves on to box 2. It is due again in 2 days.')
})
