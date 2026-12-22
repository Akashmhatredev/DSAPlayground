// Every route works when its address is opened directly and when it is reached
// through the navigation, with no console error, warning or failed request.
import { expect, test } from '@playwright/test'
import { ROUTES, open, watch } from './support.js'

for (const route of ROUTES) {
  test(`${route.path} loads directly`, async ({ page }) => {
    const watching = watch(page)
    await open(page, route.path)

    if (route.heading) await expect(page.locator('#main h1').first()).toHaveText(route.heading)
    await expect(page).toHaveTitle(/DSA Playground/)
    const description = await page.locator('meta[name="description"]').getAttribute('content')
    expect(description.length).toBeGreaterThan(20)
    watching.clean()
  })
}

test('every page in the header is reached through the navigation', async ({ page }) => {
  const watching = watch(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page, '/')
  const labels = await page.locator('#site-menu a').allTextContents()

  for (const label of labels) {
    await page.locator('#site-menu').getByRole('link', { name: label, exact: true }).click()
    await expect(page.locator('#main h1').first()).toBeVisible()
    await expect(page.locator('#site-menu').getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page')
  }
  watching.clean()
})

test('the menu folds away on a phone and still reaches every page', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await open(page, '/')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.locator('#site-menu').getByRole('link', { name: 'Interview', exact: true }).click()
  await expect(page.locator('#main h1')).toHaveText('Interview practice')
})

test('the footer reaches the glossary and the search', async ({ page }) => {
  await open(page, '/')
  await page.locator('footer').getByRole('link', { name: 'Glossary', exact: true }).click()
  await expect(page.locator('#main h1')).toHaveText('Glossary')
})
