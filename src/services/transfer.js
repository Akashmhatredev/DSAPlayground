// Moving everything a learner has recorded to another device, as a file.
//
// The file holds each part of the saved data exactly as it is stored (its
// version and its data), so a file written today can be read by a later
// version of the site, which migrates old parts the way it migrates its own
// storage. Reading a file is all or nothing: if any part is damaged, from a
// newer version, or not this site's at all, nothing is imported and the reason
// is given.
//
// The file:
//
//   { app: 'dsa-playground', format: 1, exportedAt: time,
//     parts: { progress: { version, data }, interview: …, mock: …, revision: …, playground: … } }
//
// A part with nothing recorded is left out of the file, and importing a file
// empties the parts it leaves out, so the device ends up exactly as the file says.
import { MOCK_VERSION, cleanMocks } from '@/interview/mock'
import { INTERVIEW_VERSION, cleanInterview } from '@/interview/performance'
import { REVISION_VERSION, cleanRevision } from '@/revision/schedule'
import { PROGRESS_VERSION, cleanProgress, isEmptyProgress, migrateProgress, storedCounts } from '@/utils/progress'
import { PLAYGROUND_VERSION, cleanDrafts } from '@/stores/playground'

export const TRANSFER_APP = 'dsa-playground'
export const TRANSFER_FORMAT = 1

/** The largest file read, in characters. A real one is a few hundred kilobytes at most. */
export const MAX_FILE = 5 * 1024 * 1024

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * The parts, in the order they are written. Each knows its storage name, its
 * current version, how to migrate an older version (or not), how to clean
 * what it reads, and when it holds nothing.
 */
export const PARTS = Object.freeze([
  {
    key: 'progress',
    label: 'progress',
    version: PROGRESS_VERSION,
    migrate: migrateProgress,
    clean: cleanProgress,
    isEmpty: isEmptyProgress,
  },
  {
    key: 'interview',
    label: 'interview ratings and worksheets',
    version: INTERVIEW_VERSION,
    clean: cleanInterview,
    isEmpty: (data) => Object.keys(data.ratings).length === 0 && Object.keys(data.notes).length === 0,
  },
  {
    key: 'mock',
    label: 'mock interviews',
    version: MOCK_VERSION,
    clean: cleanMocks,
    isEmpty: (data) => data.active === null && data.history.length === 0,
  },
  {
    key: 'revision',
    label: 'revision reviews',
    version: REVISION_VERSION,
    clean: cleanRevision,
    isEmpty: (data) => Object.keys(data.items).length === 0,
  },
  {
    key: 'playground',
    label: 'code written in the playground',
    version: PLAYGROUND_VERSION,
    clean: (data) => ({ drafts: cleanDrafts(data) }),
    isEmpty: (data) => Object.keys(data.drafts).length === 0,
  },
])

/**
 * The export file's contents, from what is saved. `read(name, options)` is
 * the storage service's read. Parts that hold nothing are left out.
 */
export function buildExport(read, now = Date.now()) {
  const parts = {}
  for (const part of PARTS) {
    const saved = read(part.key, { version: part.version, migrate: part.migrate })
    if (saved.status !== 'ok' && saved.status !== 'migrated') continue
    const data = part.clean(saved.data)
    if (!part.isEmpty(data)) parts[part.key] = { version: part.version, data }
  }
  return { app: TRANSFER_APP, format: TRANSFER_FORMAT, exportedAt: now, parts }
}

/** The name the export file is saved under: "dsa-playground-progress-2026-12-22.json". */
export function exportFileName(now = Date.now()) {
  const date = new Date(now)
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  return `${TRANSFER_APP}-progress-${day}.json`
}

const refuse = (reason) => ({ ok: false, reason })

/**
 * Reads an export file. Resolves to { ok: true, parts, summary, exportedAt },
 * where `parts` holds each part's data in the current shape, or to
 * { ok: false, reason } with the reason in plain words.
 */
export function readImport(text) {
  if (typeof text !== 'string') return refuse('The file is empty.')
  if (text.length > MAX_FILE) return refuse('The file is far too big to be progress saved by this site.')
  if (text.trim() === '') return refuse('The file is empty.')

  let file
  try {
    file = JSON.parse(text)
  } catch {
    return refuse('The file is not a progress file: it could not be read as JSON.')
  }
  if (!isRecord(file) || file.app !== TRANSFER_APP) return refuse('The file was not made by DSA Playground’s “Save to a file”.')
  if (!Number.isInteger(file.format)) return refuse('The file does not say which format it is in.')
  if (file.format > TRANSFER_FORMAT) return refuse('The file was made by a newer version of this site. Open the site on the device that made it, or update this one.')
  if (!isRecord(file.parts)) return refuse('The file has no progress in it.')

  for (const key of Object.keys(file.parts)) {
    if (!PARTS.some((part) => part.key === key)) return refuse(`The file has a part this site does not know (“${key}”).`)
  }

  const parts = {}
  for (const part of PARTS) {
    if (!(part.key in file.parts)) continue
    const stored = file.parts[part.key]
    if (!isRecord(stored) || !Number.isInteger(stored.version) || !('data' in stored)) return refuse(`The ${part.label} in the file are damaged.`)
    if (stored.version > part.version) return refuse(`The ${part.label} in the file were saved by a newer version of this site.`)

    let data = stored.data
    if (stored.version < part.version) {
      try {
        data = part.migrate ? part.migrate(data, stored.version) : null
      } catch {
        data = null
      }
      if (data === null || data === undefined) return refuse(`The ${part.label} in the file are from a version this site can no longer read.`)
    }
    if (!isRecord(data)) return refuse(`The ${part.label} in the file are damaged.`)
    parts[part.key] = part.clean(data)
  }

  return { ok: true, parts, summary: summarise(parts), exportedAt: Number.isFinite(file.exportedAt) ? file.exportedAt : null }
}

/** What a file holds, counted: shown before anything is replaced. */
export function summarise(parts) {
  const progress = parts.progress ? storedCounts(parts.progress) : storedCounts(cleanProgress({}))
  return {
    ...progress,
    ratings: parts.interview ? Object.keys(parts.interview.ratings).length : 0,
    worksheets: parts.interview ? Object.keys(parts.interview.notes).length : 0,
    mockInterviews: parts.mock ? parts.mock.history.length + (parts.mock.active ? 1 : 0) : 0,
    reviews: parts.revision ? Object.values(parts.revision.items).reduce((sum, item) => sum + item.reviews, 0) : 0,
    drafts: parts.playground ? Object.keys(parts.playground.drafts).length : 0,
  }
}

/**
 * Puts an imported file's parts in place, through the stores, so the pages
 * show them at once. `stores` maps each part's key to a store with `replace`
 * and `reset`. A part the file leaves out is emptied.
 */
export function applyImport(parts, stores) {
  for (const part of PARTS) {
    const store = stores[part.key]
    if (!store) continue
    if (parts[part.key]) store.replace(parts[part.key])
    else store.reset()
  }
}
