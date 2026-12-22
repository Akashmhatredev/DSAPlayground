// Draws the picture link previews show (public/social-preview.png, 1200 by 630)
// in the site's own colours and typefaces, with Chrome, from plain HTML.
// Run it again whenever the numbers on it change: npm run social-preview
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { curriculumTotals } from '../src/content/curriculum.js'

const root = fileURLToPath(new URL('..', import.meta.url))
// Fonts go in as data: a page made from a string may not fetch files from disk.
const font = (path) => `data:font/woff2;base64,${readFileSync(`${root}node_modules/${path}`).toString('base64')}`
const tokens = readFileSync(`${root}src/styles/tokens.css`, 'utf8')
const colour = (name) => tokens.match(new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'i'))[1]
const [paper, ink, orange, cobalt] = ['paper', 'ink', 'orange', 'cobalt'].map(colour)
const totals = curriculumTotals()

const html = `<!doctype html><html><head><style>
@font-face { font-family: Display; src: url(${font('@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')}); font-weight: 200 800; }
@font-face { font-family: Mono; src: url(${font('@fontsource-variable/atkinson-hyperlegible-mono/files/atkinson-hyperlegible-mono-latin-wght-normal.woff2')}); font-weight: 200 800; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; background: ${paper}; color: ${ink}; font-family: Display, sans-serif; padding: 64px 72px; position: relative; overflow: hidden; }
.frame { position: absolute; inset: 24px; border: 6px solid ${ink}; }
.label { font-family: Mono, monospace; font-size: 24px; letter-spacing: 0.08em; text-transform: uppercase; }
.tag { display: inline-block; background: ${orange}; color: ${ink}; border: 4px solid ${ink}; padding: 6px 14px; transform: rotate(-2deg); }
h1 { font-size: 112px; line-height: 0.95; font-weight: 800; margin-top: 28px; letter-spacing: -0.02em; }
p { font-size: 34px; line-height: 1.25; margin-top: 20px; max-width: 760px; }
.cells { position: absolute; right: 80px; bottom: 150px; display: flex; }
.cell { width: 86px; height: 86px; border: 5px solid ${ink}; margin-left: -5px; display: grid; place-items: center; font-family: Mono, monospace; font-size: 38px; font-weight: 700; background: ${paper}; }
.cell.on { background: ${cobalt}; color: ${paper}; }
.cell.hot { background: ${orange}; }
.shadow { box-shadow: 12px 12px 0 ${ink}; display: flex; }
.facts { position: absolute; left: 72px; bottom: 64px; }
</style></head><body>
<div class="frame"></div>
<span class="label tag">For complete beginners</span>
<h1>DSA Playground</h1>
<p>Data structures and algorithms from zero, with pictures you can run.</p>
<div class="cells"><div class="shadow"><div class="cell">3</div><div class="cell on">8</div><div class="cell hot">12</div><div class="cell">19</div></div></div>
<p class="label facts">${totals.lessons} lessons · ${totals.modules} topics · interview practice</p>
</body></html>`

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: `${root}public/social-preview.png` })
await browser.close()
console.log(`Wrote public/social-preview.png (${totals.lessons} lessons, ${totals.modules} topics).`)
