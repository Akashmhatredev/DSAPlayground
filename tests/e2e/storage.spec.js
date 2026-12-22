// When the browser will not store anything (some private windows, storage
// full or switched off), every page still works and says that nothing is
// being saved.
import { expect, test } from '@playwright/test'
import { open, watch } from './support.js'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const refuse = () => {
      throw new DOMException('Storage is switched off', 'SecurityError')
    }
    Object.defineProperty(window, 'localStorage', { get: refuse, configurable: true })
  })
})

test('the pages work, and say nothing is being saved', async ({ page }) => {
  const watching = watch(page)
  await open(page, '/dashboard')
  await expect(page.getByText('Your progress cannot be saved on this device')).toBeVisible()

  await open(page, '/interview')
  await expect(page.getByText('Your ratings cannot be saved on this device')).toBeVisible()

  await open(page, '/review')
  await expect(page.getByText('Your reviews cannot be saved on this device')).toBeVisible()

  await open(page, '/interview/mock')
  await expect(page.getByText('This interview cannot be saved on this device')).toBeVisible()
  await page.getByRole('button', { name: 'Start: warm-up' }).click()
  await expect(page.locator('.clock-time')).toBeVisible()
  watching.clean()
})

test('a lesson can still be finished, for as long as the tab is open', async ({ page }) => {
  await open(page, '/learn/arrays-intro')
  await page.getByRole('button', { name: 'I have finished this lesson' }).click()
  await page.locator('#site-menu, .site-nav').getByRole('link', { name: 'Dashboard' }).click().catch(async () => {
    await page.getByRole('button', { name: 'Menu' }).click()
    await page.locator('#site-menu').getByRole('link', { name: 'Dashboard' }).click()
  })
  await expect(page.locator('.tally-line')).toContainText('1 of')
})
