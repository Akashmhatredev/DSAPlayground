// Moving progress to another device: a file written from one storage and read
// into another restores the same state; a bad file is refused and changes nothing.
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { bank } from '@/interview/bank'
import * as mock from '@/interview/mock'
import { INTERVIEW_VERSION } from '@/interview/performance'
import { REVISION_VERSION } from '@/revision/schedule'
import { createStorage, storage } from '@/services/storage'
import { MAX_FILE, PARTS, TRANSFER_APP, TRANSFER_FORMAT, applyImport, buildExport, exportFileName, readImport } from '@/services/transfer'
import { useInterviewStore } from '@/stores/interview'
import { useMockStore } from '@/stores/mock'
import { PLAYGROUND_VERSION, usePlaygroundStore } from '@/stores/playground'
import { useProgressStore } from '@/stores/progress'
import { useRevisionStore } from '@/stores/revision'
import { PROGRESS_VERSION, emptyProgress } from '@/utils/progress'

/** A storage area kept in a Map, as a second device would have its own. */
function memoryArea() {
  const map = new Map()
  return { getItem: (key) => map.get(key) ?? null, setItem: (key, value) => map.set(key, String(value)), removeItem: (key) => map.delete(key), map }
}

const time = new Date(2026, 11, 20, 10).getTime()
const question = bank[0]

function fillDevice(device) {
  device.write('progress', { ...emptyProgress(), lessons: { 'arrays-intro': { firstVisitedAt: time, lastVisitedAt: time, completedAt: time } }, activeDays: ['2026-12-20'], bookmarks: { 'arrays-intro': time } }, { version: PROGRESS_VERSION })
  device.write('interview', { ratings: { [question.id]: { rating: 'shaky', at: time, times: 2 } }, notes: { [question.id]: { understand: 'Find the pair.' } } }, { version: INTERVIEW_VERSION })
  device.write('revision', { items: { 'arrays-intro': { box: 2, due: '2026-12-24', last: '2026-12-20', reviews: 2, lapses: 0 } } }, { version: REVISION_VERSION })
  device.write('playground', { drafts: { 'arrays-intro-first': { code: 'return 1', savedAt: time } } }, { version: PLAYGROUND_VERSION })
}

describe('the export file', () => {
  it('holds each part as it is stored, and leaves out parts with nothing in them', () => {
    const device = createStorage(memoryArea())
    fillDevice(device)
    const file = buildExport(device.read, time)

    expect(file).toMatchObject({ app: TRANSFER_APP, format: TRANSFER_FORMAT, exportedAt: time })
    expect(Object.keys(file.parts)).toEqual(['progress', 'interview', 'revision', 'playground'])
    expect(file.parts.interview).toEqual({ version: INTERVIEW_VERSION, data: { ratings: { [question.id]: { rating: 'shaky', at: time, times: 2 } }, notes: { [question.id]: { understand: 'Find the pair.' } } } })
  })

  it('is named after the day it was saved', () => {
    expect(exportFileName(new Date(2026, 11, 2, 23).getTime())).toBe('dsa-playground-progress-2026-12-02.json')
  })

  it('is read back exactly as it was written', () => {
    const device = createStorage(memoryArea())
    fillDevice(device)
    const result = readImport(JSON.stringify(buildExport(device.read, time)))

    expect(result.ok).toBe(true)
    expect(result.exportedAt).toBe(time)
    for (const part of PARTS) {
      if (result.parts[part.key]) expect(result.parts[part.key], part.key).toEqual(device.read(part.key, { version: part.version }).data)
    }
    expect(result.summary).toMatchObject({ lessonsFinished: 1, bookmarks: 1, activeDays: 1, ratings: 1, worksheets: 1, mockInterviews: 0, reviews: 2, drafts: 1 })
  })

  it('brings an older version of progress up to date', () => {
    const file = { app: TRANSFER_APP, format: 1, parts: { progress: { version: 1, data: { lessons: {}, exercises: {}, quizzes: {}, bookmarks: { 'arrays-intro': time }, activeDays: [] } } } }
    const result = readImport(JSON.stringify(file))

    expect(result.ok).toBe(true)
    expect(result.parts.progress.phases).toEqual({})
    expect(result.parts.progress.bookmarks).toEqual({ 'arrays-intro': time })
  })
})

describe('a file that is not right', () => {
  const good = () => ({ app: TRANSFER_APP, format: 1, exportedAt: time, parts: { progress: { version: PROGRESS_VERSION, data: emptyProgress() } } })

  it.each([
    ['an empty file', '', 'The file is empty.'],
    ['a file that is not JSON', 'progress: lots', 'could not be read as JSON'],
    ['another site’s file', JSON.stringify({ app: 'something-else', format: 1, parts: {} }), 'was not made by DSA Playground'],
    ['a file with no format', JSON.stringify({ app: TRANSFER_APP, parts: {} }), 'does not say which format'],
    ['a file from a newer version', JSON.stringify({ ...good(), format: TRANSFER_FORMAT + 1 }), 'made by a newer version'],
    ['a file with no parts', JSON.stringify({ app: TRANSFER_APP, format: 1 }), 'has no progress in it'],
    ['a part this site does not know', JSON.stringify({ ...good(), parts: { ...good().parts, secrets: { version: 1, data: {} } } }), 'does not know (“secrets”)'],
    ['a damaged part', JSON.stringify({ ...good(), parts: { interview: { data: {} } } }), 'interview ratings and worksheets in the file are damaged'],
    ['a part from a newer version', JSON.stringify({ ...good(), parts: { mock: { version: 99, data: {} } } }), 'mock interviews in the file were saved by a newer version'],
    ['a part too old to read', JSON.stringify({ ...good(), parts: { revision: { version: 0, data: {} } } }), 'can no longer read'],
    ['a part whose data is not an object', JSON.stringify({ ...good(), parts: { progress: { version: PROGRESS_VERSION, data: [1, 2] } } }), 'progress in the file are damaged'],
  ])('refuses %s, saying why', (name, text, reason) => {
    const result = readImport(text)
    expect(result.ok).toBe(false)
    expect(result.reason).toContain(reason)
  })

  it('refuses a file far bigger than progress could be', () => {
    expect(readImport(' '.repeat(MAX_FILE + 1)).reason).toContain('far too big')
  })
})

describe('loading a file into the stores', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
  })
  afterEach(() => localStorage.clear())

  const stores = () => ({ progress: useProgressStore(), interview: useInterviewStore(), mock: useMockStore(), revision: useRevisionStore(), playground: usePlaygroundStore() })

  it('restores on one device exactly what another saved', () => {
    const other = createStorage(memoryArea())
    fillDevice(other)
    const result = readImport(JSON.stringify(buildExport(other.read, time)))

    const here = stores()
    here.progress.visitLesson('strings-intro')
    applyImport(result.parts, here)

    expect(here.progress.snapshot()).toEqual(other.read('progress', { version: PROGRESS_VERSION }).data)
    expect(here.progress.isCompleted('arrays-intro')).toBe(true)
    expect(here.progress.isBookmarked('arrays-intro')).toBe(true)
    expect(here.interview.ratingOf(question.id).rating).toBe('shaky')
    expect(here.revision.snapshot().items['arrays-intro'].box).toBe(2)
    expect(here.playground.draftOf('arrays-intro-first').code).toBe('return 1')
    // Parts the file did not hold are emptied, so the device ends up as the file says.
    expect(here.mock.history).toEqual([])

    // And it is on the device, not only in memory.
    setActivePinia(createPinia())
    expect(useProgressStore().isCompleted('arrays-intro')).toBe(true)
    expect(storage.read('interview', { version: INTERVIEW_VERSION }).data.ratings[question.id].times).toBe(2)
  })

  it('round-trips a mock interview history too', () => {
    const report = { id: 'mock-1', setup: mock.normalSetup({}), startedAt: time, endedAt: time + 1000, endReason: 'finished', limitMs: 60000, usedMs: 1000, questions: [{ id: question.id, lessonId: null, topics: ['arrays'], level: 'beginner', type: 'concept', markedBy: 'self', score: 0.5, answered: true, spentMs: 1000 }] }
    const device = createStorage(memoryArea())
    device.write('mock', { active: null, history: [report] }, { version: mock.MOCK_VERSION })
    const result = readImport(JSON.stringify(buildExport(device.read, time)))

    const here = stores()
    applyImport(result.parts, here)
    expect(here.mock.reportOf('mock-1')).toEqual(mock.cleanReport(report))
  })
})
