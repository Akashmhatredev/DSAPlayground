// No axe violations at WCAG 2.1 A and AA on any route, in the states a learner
// meets: every lesson phase, a question with its whole answer open, a mock
// interview running and in review, a revision review, and the dashboard with
// recorded activity.
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { ROUTES, SAMPLE, open } from './support.js'

async function scan(page, label) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  const found = results.violations.map((violation) => `${label}: ${violation.id} (${violation.nodes.length}) ${violation.nodes[0]?.target.join(' ')}`)
  expect(found).toEqual([])
}

for (const route of ROUTES) {
  test(`axe finds nothing on ${route.path}`, async ({ page }) => {
    await open(page, route.path)
    await scan(page, route.path)
  })
}

test('axe finds nothing on a question with its whole answer open, rated', async ({ page }) => {
  await open(page, `/interview/${SAMPLE.question}`)
  await page.getByRole('button', { name: 'Show the rest at once' }).click()
  await page.getByText('Show hint 1 of').click()
  await page.getByText('Solid', { exact: true }).click()
  await scan(page, 'question, answer open')
})

test('axe finds nothing in a mock interview, running and in review', async ({ page }) => {
  await open(page, '/interview/mock')
  await page.getByRole('button', { name: 'Start: warm-up' }).click()
  await expect(page.locator('.clock-time')).toBeVisible()
  await scan(page, 'mock running')

  await page.getByRole('button', { name: 'Pause the clock' }).click()
  await scan(page, 'mock paused')
  await page.getByRole('button', { name: 'Carry on' }).click()

  await page.getByRole('button', { name: 'End the interview' }).click()
  await scan(page, 'mock end dialog')
  await page.getByRole('button', { name: 'End it and mark my answers' }).click()
  await expect(page.locator('.review')).toBeVisible()
  await scan(page, 'mock review')
})

test('axe finds nothing on the dashboard and the revision page with activity recorded', async ({ page }) => {
  await open(page, '/learn/arrays-intro')
  await page.getByRole('button', { name: /bookmark/i }).first().click()
  await open(page, '/dashboard')
  await scan(page, 'dashboard with a bookmark')
  await open(page, '/review')
  await scan(page, 'revision')
})
