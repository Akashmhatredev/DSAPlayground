// Reading aloud in Chrome. The browser's speech is replaced by a stand-in
// that says nothing, keeps what it was asked to say, and "finishes" each
// piece after a moment, so the tests are quiet and do not depend on the
// voices a machine has.
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { SAMPLE, open, watch } from './support.js'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const spoken = []
    window.__spoken = spoken
    let current = null
    let paused = false
    let timer = null
    const finishSoon = (utterance) => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (paused || current !== utterance) return
        current = null
        utterance.onend?.({})
      }, 250)
    }
    class Utterance {
      constructor(text) {
        this.text = text
        this.rate = 1
        this.voice = null
        this.lang = ''
      }
    }
    const synth = {
      getVoices: () => [{ name: 'Test voice', lang: 'en-GB', localService: true, voiceURI: 'test-voice', default: true }],
      addEventListener() {},
      removeEventListener() {},
      speak(utterance) {
        spoken.push({ text: utterance.text, rate: utterance.rate })
        current = utterance
        finishSoon(utterance)
      },
      pause() {
        paused = true
        clearTimeout(timer)
      },
      resume() {
        if (!paused) return
        paused = false
        if (current) finishSoon(current)
      },
      cancel() {
        clearTimeout(timer)
        const dropped = current
        current = null
        dropped?.onerror?.({ error: 'interrupted' })
      },
    }
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
    window.SpeechSynthesisUtterance = Utterance
  })
})

const spoken = (page) => page.evaluate(() => window.__spoken.map((item) => item.text))

test('a learner turns reading aloud on and hears one paragraph, exactly as it is shown', async ({ page }) => {
  const watching = watch(page)
  await open(page, `/learn/${SAMPLE.lesson}`)
  await expect(page.locator('.listen')).toHaveCount(0)

  await page.getByRole('button', { name: 'Read aloud', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Read aloud', exact: true })).toHaveAttribute('aria-pressed', 'true')
  expect(await page.locator('.listen').count()).toBeGreaterThan(10)

  const paragraph = page.locator('#introduction p.block-text').first()
  const shown = (await paragraph.innerText()).replace(/\s+/g, ' ').trim()
  await paragraph.getByRole('button', { name: 'Read this paragraph aloud' }).click()

  await expect(paragraph).toHaveAttribute('data-reading', '')
  await expect(page.locator('.reading')).toBeVisible()
  await expect.poll(async () => (await spoken(page)).join(' ')).toBe(shown)
  // One paragraph, then it stops.
  await expect(page.locator('.reading')).toHaveCount(0)
  await expect(page.locator('[data-reading]')).toHaveCount(0)
  watching.clean()
})

test('a whole part is read heading first, with the player’s controls working', async ({ page }) => {
  await open(page, `/learn/${SAMPLE.lesson}`)
  await page.getByRole('button', { name: 'Read aloud', exact: true }).click()

  const part = page.locator('#why')
  const heading = (await part.locator('h2').innerText()).trim()
  await part.locator('.part-head .listen').click()
  await expect.poll(async () => (await spoken(page))[0]).toBe(heading)
  await expect(page.locator('.reading-where')).toContainText(`${heading}: paragraph`)

  await page.locator('.reading').getByRole('button', { name: 'Pause' }).click()
  await expect(page.locator('.reading-state')).toHaveText('Paused')
  const whilePaused = (await spoken(page)).length
  await page.waitForTimeout(700)
  expect((await spoken(page)).length).toBe(whilePaused)

  await page.locator('.reading').getByRole('button', { name: 'Carry on' }).click()
  await page.locator('.reading').getByRole('button', { name: 'Next' }).click()
  // On a screen this wide, the speed and the voice are open in the player.
  await expect(page.locator('.reading-more')).toHaveAttribute('open', '')
  await page.locator('.reading select').first().selectOption('1.5')
  await expect.poll(async () => page.evaluate(() => window.__spoken.at(-1).rate)).toBe(1.5)

  // Escape, from inside the player, stops the reading.
  await page.locator('.reading select').first().focus()
  await page.keyboard.press('Escape')
  await expect(page.locator('.reading')).toHaveCount(0)

  // So does Stop.
  await part.locator('.part-head .listen').click()
  await page.locator('.reading').getByRole('button', { name: 'Stop' }).click()
  await expect(page.locator('.reading')).toHaveCount(0)
  await expect(page.locator('[data-reading]')).toHaveCount(0)
})

test('speed and voice can be chosen, and tried, before anything is read', async ({ page }) => {
  await open(page, `/learn/${SAMPLE.lesson}`)
  await page.getByRole('button', { name: 'Read aloud', exact: true }).click()
  const panel = page.getByRole('region', { name: 'Reading aloud settings' })
  await expect(panel).toBeVisible()

  await panel.getByLabel('Speed').selectOption('0.75')
  await expect(panel.getByLabel('Voice')).toHaveValue('test-voice')
  await panel.getByRole('button', { name: 'Try this voice' }).click()
  await expect.poll(async () => page.evaluate(() => window.__spoken.at(-1))).toEqual({ text: 'This is how the lessons will sound, with this voice, at this speed.', rate: 0.75 })
  await expect(page.locator('.reading')).toHaveCount(0)

  await page.locator('#introduction p.block-text').first().getByRole('button', { name: 'Read this paragraph aloud' }).click()
  await expect.poll(async () => page.evaluate(() => window.__spoken.at(-1).rate)).toBe(0.75)
  await page.reload()
  await expect(page.getByRole('region', { name: 'Reading aloud settings' }).getByLabel('Speed')).toHaveValue('0.75')
})

test('the choice is remembered, and turning it off takes the buttons away', async ({ page }) => {
  await open(page, `/learn/${SAMPLE.lesson}`)
  await page.getByRole('button', { name: 'Read aloud', exact: true }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Read aloud', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Read aloud', exact: true }).click()
  await expect(page.locator('.listen')).toHaveCount(0)
})

test('an interview question can be read aloud', async ({ page }) => {
  await open(page, `/interview/${SAMPLE.question}`)
  await page.getByRole('button', { name: 'Read aloud', exact: true }).click()
  await page.getByRole('button', { name: 'Read the question aloud' }).click()
  const title = (await page.locator('.question-title').innerText()).replace(/\s+/g, ' ').trim()
  await expect.poll(async () => spoken(page)).toContain(title)
})

test('axe finds nothing with reading aloud on and the player showing, and nothing scrolls sideways at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await open(page, `/learn/${SAMPLE.lesson}`)
  await page.getByRole('button', { name: 'Read aloud', exact: true }).click()
  await page.locator('#why .part-head .listen').click()
  await page.locator('.reading').getByRole('button', { name: 'Pause' }).click()

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  expect(results.violations.map((violation) => `${violation.id}: ${violation.nodes[0]?.target.join(' ')}`)).toEqual([])
  const overflow = await page.evaluate(() => document.scrollingElement.scrollWidth - document.scrollingElement.clientWidth)
  expect(overflow).toBe(0)
})

test('in a browser that cannot speak, nothing about reading aloud is shown', async ({ browser }) => {
  const page = await browser.newPage()
  await page.addInitScript(() => {
    delete window.speechSynthesis
    delete window.SpeechSynthesisUtterance
  })
  await open(page, `/learn/${SAMPLE.lesson}`)
  await expect(page.getByRole('button', { name: 'Read aloud', exact: true })).toHaveCount(0)
  await page.close()
})
