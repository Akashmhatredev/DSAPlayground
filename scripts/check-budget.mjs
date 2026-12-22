// Checks the production build against the size budget stated in README.md.
// Run it after `npm run build`: npm run budget
//
// Sizes are gzip sizes, the way a browser downloads the files. The budget:
//
//   first load, JavaScript   what every page needs before it can show anything
//   first load, CSS          the stylesheet every page needs
//   any one chunk            a file fetched later, when a page or a picture needs it
//   any one lesson           a lesson's own content, fetched when it is opened
import { readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'

export const BUDGET_KB = Object.freeze({ firstLoadJs: 60, firstLoadCss: 10, chunk: 100, lesson: 16 })

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const kb = (bytes) => Math.round((bytes / 1024) * 10) / 10
const gzipped = (file) => gzipSync(readFileSync(`${dist}${file}`)).length

const html = readFileSync(`${dist}index.html`, 'utf8')
const firstLoad = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(js|css))"/g)].map((match) => ({ file: match[1], type: match[2] }))
const sum = (type) => firstLoad.filter((entry) => entry.type === type).reduce((total, entry) => total + gzipped(entry.file), 0)

// The build's manifest says which source file each chunk came from (vite.config.js turns it on).
const manifest = JSON.parse(readFileSync(`${dist}.vite/manifest.json`, 'utf8'))
const lessonFiles = new Set(Object.entries(manifest).filter(([source]) => source.startsWith('src/content/lessons/')).map(([, entry]) => entry.file.replace(/^assets\//, '')))
const chunks = readdirSync(`${dist}assets`)
  .filter((file) => file.endsWith('.js'))
  .map((file) => ({ file, size: gzipped(`assets/${file}`), lesson: lessonFiles.has(file) }))

const checks = [
  { name: 'First load, JavaScript', size: sum('js'), budget: BUDGET_KB.firstLoadJs },
  { name: 'First load, CSS', size: sum('css'), budget: BUDGET_KB.firstLoadCss },
  ...[chunks.filter((chunk) => !chunk.lesson).sort((a, b) => b.size - a.size)[0]].map((chunk) => ({ name: `Largest chunk (${chunk.file})`, size: chunk.size, budget: BUDGET_KB.chunk })),
  ...[chunks.filter((chunk) => chunk.lesson).sort((a, b) => b.size - a.size)[0]].map((chunk) => ({ name: `Largest lesson (${chunk.file})`, size: chunk.size, budget: BUDGET_KB.lesson })),
]

let failed = false
for (const check of checks) {
  const over = kb(check.size) > check.budget
  failed ||= over
  console.log(`${over ? 'OVER' : 'ok  '}  ${check.name}: ${kb(check.size)} kB of ${check.budget} kB`)
}
console.log(`${chunks.length} JavaScript files, ${chunks.filter((chunk) => chunk.lesson).length} of them lessons.`)
process.exit(failed ? 1 : 0)
