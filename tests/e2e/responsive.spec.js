// No page scrolls sideways on a narrow phone (320 px). Wide pictures and tables
// scroll inside their own boxes, which is allowed; the page itself must not.
import { expect, test } from '@playwright/test'
import { ROUTES, open } from './support.js'

for (const width of [320, 1280]) {
  for (const route of ROUTES) {
    test(`${route.path} fits a ${width} px screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await open(page, route.path)
      const overflow = await page.evaluate(() => {
        const root = document.scrollingElement
        const wide = [...document.querySelectorAll('#main *')]
          .filter((element) => !element.closest('.scroll-x, [role="region"], pre, .code-scroll, .cm-editor, .viz-stage'))
          .filter((element) => element.getBoundingClientRect().right > root.clientWidth + 1)
          .slice(0, 3)
          .map((element) => `${element.tagName.toLowerCase()}.${[...element.classList].join('.')}`)
        return { scroll: root.scrollWidth - root.clientWidth, wide }
      })
      expect(overflow).toEqual({ scroll: 0, wide: [] })
    })
  }
}
