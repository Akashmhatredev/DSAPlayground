// A link checker over all the content: every lesson is opened in its Learn and
// Understand phases, and the main pages too; every link inside the site that
// any of them shows must lead to something that exists. A link is checked
// against the course's own ids (every lesson, exercise and interview question),
// and a sample of them is also followed, to show the app agrees.
import { expect, test } from '@playwright/test'
import { contentIds, lessonIds, open } from './support.js'

const PHASES = new Set(['experiment', 'understand'])
const PAGES = new Set(['', '/learn', '/playground', '/interview', '/interview/mock', '/review', '/search', '/glossary', '/dashboard', '/styleguide'])

/** Why an address inside the site leads nowhere, or null when it leads somewhere. */
function problemWith(href, ids) {
  const url = new URL(href, 'http://localhost')
  const path = url.pathname.replace(/\/$/, '')
  if (PAGES.has(path)) return null
  const [, section, id, extra, more] = path.split('/')
  if (section === 'learn' && ids.lessons.has(id) && (!extra || (PHASES.has(extra) && !more))) return null
  if (section === 'playground' && ids.exercises.has(id) && !extra) return null
  if (section === 'interview' && ids.questions.has(id) && !extra) return null
  if (section === 'interview' && id === 'mock' && extra && !more) return null
  return `${href} leads nowhere`
}

test('every link in the content leads somewhere real', async ({ page }) => {
  test.setTimeout(900_000)
  const ids = await contentIds()
  const found = new Map()
  const collect = async (from) => {
    const hrefs = await page.locator('#main a[href^="/"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')))
    for (const href of hrefs) if (!found.has(href)) found.set(href, from)
  }

  for (const path of ['/', '/learn', '/playground', '/interview', '/glossary', '/search?q=tree']) {
    await open(page, path)
    if (path === '/glossary') await expect(page.locator('.term').first()).toBeVisible()
    await collect(path)
  }
  for (const { id } of lessonIds) {
    for (const phase of ['', '/understand']) {
      await open(page, `/learn/${id}${phase}`)
      await collect(`/learn/${id}${phase}`)
    }
  }

  const broken = [...found].map(([href, from]) => (problemWith(href, ids) ? `${problemWith(href, ids)} (on ${from})` : null)).filter(Boolean)
  expect(broken).toEqual([])
  expect(found.size).toBeGreaterThan(300)

  // The app agrees with the check: a spread of the links, followed for real, show their page.
  const sample = [...found.keys()].filter((href) => !href.startsWith('/#')).filter((unused, index) => index % 40 === 0)
  for (const href of sample) {
    await page.goto(href)
    await expect(page.locator('#main h1').first(), href).toBeVisible()
    await expect(page.locator('#main h1').first(), href).not.toHaveText(/not found/i)
  }
})
