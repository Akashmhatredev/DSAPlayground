import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_PREFIX, createStorage, storage } from '@/services/storage'

/** A stand-in for localStorage that can be told to fail. */
function fakeArea({ failWrites = false, failReads = false } = {}) {
  const items = new Map()
  const area = {
    failWrites,
    failReads,
    items,
    getItem(key) {
      if (area.failReads) throw new DOMException('Access is denied', 'SecurityError')
      return items.has(key) ? items.get(key) : null
    },
    setItem(key, value) {
      if (area.failWrites) throw new DOMException('The quota has been exceeded', 'QuotaExceededError')
      items.set(key, String(value))
    },
    removeItem(key) {
      if (area.failWrites) throw new DOMException('Access is denied', 'SecurityError')
      items.delete(key)
    },
  }
  return area
}

beforeEach(() => localStorage.clear())
afterEach(() => localStorage.clear())

describe('storage: saving and reading back', () => {
  it('reads back what was written', () => {
    const store = createStorage(fakeArea())
    const data = { lessons: { 'arrays-intro': { completedAt: 5 } }, days: ['2026-12-11'], count: 3 }

    expect(store.write('progress', data)).toBe(true)
    expect(store.read('progress')).toEqual({ status: 'ok', data })
  })

  it('reports nothing saved as empty', () => {
    expect(createStorage(fakeArea()).read('progress')).toEqual({ status: 'empty', data: null })
  })

  it('keeps values saved under different names apart', () => {
    const store = createStorage(fakeArea())

    store.write('progress', { a: 1 })
    store.write('preferences', { b: 2 })

    expect(store.read('progress').data).toEqual({ a: 1 })
    expect(store.read('preferences').data).toEqual({ b: 2 })
  })

  it('replaces the old value on a second write', () => {
    const store = createStorage(fakeArea())

    store.write('progress', { step: 1 })
    store.write('progress', { step: 2 })

    expect(store.read('progress').data).toEqual({ step: 2 })
  })

  it('forgets a value that is removed', () => {
    const store = createStorage(fakeArea())
    store.write('progress', { a: 1 })

    store.remove('progress')

    expect(store.read('progress').status).toBe('empty')
  })

  it('uses the browser storage by default', () => {
    storage.write('check', { ok: true })

    expect(JSON.parse(localStorage.getItem('dsa:check'))).toEqual({ version: 1, data: { ok: true } })
    expect(storage.read('check').data).toEqual({ ok: true })

    storage.remove('check')
    expect(localStorage.getItem('dsa:check')).toBeNull()
  })
})

describe('storage: namespacing', () => {
  it('puts every key under the "dsa:" prefix', () => {
    const area = fakeArea()
    const store = createStorage(area)

    store.write('progress', {})
    store.write('preferences', {})

    expect(STORAGE_PREFIX).toBe('dsa:')
    expect([...area.items.keys()]).toEqual(['dsa:progress', 'dsa:preferences'])
  })

  it('never reads a key that is outside its prefix', () => {
    const area = fakeArea()
    area.items.set('progress', JSON.stringify({ version: 1, data: { stolen: true } }))

    expect(createStorage(area).read('progress').status).toBe('empty')
  })

  it('removes only its own key', () => {
    const area = fakeArea()
    area.items.set('progress', 'someone else')
    const store = createStorage(area)
    store.write('progress', {})

    store.remove('progress')

    expect([...area.items.keys()]).toEqual(['progress'])
  })
})

describe('storage: versions', () => {
  it('wraps what it saves with the version it was saved by', () => {
    const area = fakeArea()

    createStorage(area).write('progress', { a: 1 }, { version: 3 })

    expect(JSON.parse(area.items.get('dsa:progress'))).toEqual({ version: 3, data: { a: 1 } })
  })

  it('reads data saved by the same version', () => {
    const store = createStorage(fakeArea())
    store.write('progress', { a: 1 }, { version: 3 })

    expect(store.read('progress', { version: 3 })).toEqual({ status: 'ok', data: { a: 1 } })
  })

  it('hands older data to the migration and returns what it makes of it', () => {
    const store = createStorage(fakeArea())
    store.write('progress', { done: ['a'] }, { version: 1 })
    const migrate = vi.fn((data) => ({ finished: data.done }))

    const result = store.read('progress', { version: 2, migrate })

    expect(migrate).toHaveBeenCalledWith({ done: ['a'] }, 1)
    expect(result).toEqual({ status: 'migrated', data: { finished: ['a'] } })
  })

  it('reports older data as unreadable when there is no migration', () => {
    const store = createStorage(fakeArea())
    store.write('progress', { a: 1 }, { version: 1 })

    expect(store.read('progress', { version: 2 })).toEqual({ status: 'unreadable', data: null })
  })

  it('reports older data as unreadable when the migration gives up', () => {
    const store = createStorage(fakeArea())
    store.write('progress', { a: 1 }, { version: 1 })

    expect(store.read('progress', { version: 2, migrate: () => null }).status).toBe('unreadable')
  })

  it('reports older data as unreadable when the migration throws', () => {
    const store = createStorage(fakeArea())
    store.write('progress', { a: 1 }, { version: 1 })
    const migrate = () => {
      throw new Error('cannot migrate')
    }

    expect(store.read('progress', { version: 2, migrate }).status).toBe('unreadable')
  })

  it('never guesses at data saved by a newer version', () => {
    const store = createStorage(fakeArea())
    store.write('progress', { a: 1 }, { version: 5 })
    const migrate = vi.fn()

    expect(store.read('progress', { version: 2, migrate }).status).toBe('unreadable')
    expect(migrate).not.toHaveBeenCalled()
  })
})

describe('storage: damaged data', () => {
  it.each([
    ['text that is not JSON', '{"version":1,"data":{'],
    ['an empty string', ''],
    ['JSON that is not an object', '42'],
    ['null', 'null'],
    ['an array', '[1,2,3]'],
    ['an object with no version', '{"data":{}}'],
    ['an object with no data', '{"version":1}'],
    ['a version that is not a whole number', '{"version":"1","data":{}}'],
  ])('reports %s as unreadable without throwing', (label, text) => {
    const area = fakeArea()
    area.items.set('dsa:progress', text)

    expect(createStorage(area).read('progress')).toEqual({ status: 'unreadable', data: null })
  })

  it('can be written over after damaged data was found', () => {
    const area = fakeArea()
    area.items.set('dsa:progress', 'not json')
    const store = createStorage(area)

    expect(store.write('progress', { fresh: true })).toBe(true)
    expect(store.read('progress')).toEqual({ status: 'ok', data: { fresh: true } })
  })
})

describe('storage: when the device will not store', () => {
  it('says so, and keeps the value for the rest of the session', () => {
    const area = fakeArea({ failWrites: true })
    const store = createStorage(area)

    expect(store.write('progress', { a: 1 })).toBe(false)
    expect(area.items.size).toBe(0)
    expect(store.read('progress')).toEqual({ status: 'ok', data: { a: 1 } })
  })

  it('keeps the newest value when several writes fail', () => {
    const store = createStorage(fakeArea({ failWrites: true }))

    store.write('progress', { step: 1 })
    store.write('progress', { step: 2 })

    expect(store.read('progress').data).toEqual({ step: 2 })
  })

  it('prefers the value held in memory to an older one left on the device', () => {
    const area = fakeArea()
    const store = createStorage(area)
    store.write('progress', { step: 1 })

    area.failWrites = true
    store.write('progress', { step: 2 })

    expect(store.read('progress').data).toEqual({ step: 2 })
  })

  it('goes back to the device as soon as a write succeeds', () => {
    const area = fakeArea({ failWrites: true })
    const store = createStorage(area)
    store.write('progress', { step: 1 })

    area.failWrites = false

    expect(store.write('progress', { step: 2 })).toBe(true)
    expect(JSON.parse(area.items.get('dsa:progress')).data).toEqual({ step: 2 })
    expect(store.read('progress').data).toEqual({ step: 2 })
  })

  it('forgets a value held in memory when it is removed, without throwing', () => {
    const store = createStorage(fakeArea({ failWrites: true }))
    store.write('progress', { a: 1 })

    expect(() => store.remove('progress')).not.toThrow()
    expect(store.read('progress').status).toBe('empty')
  })

  it('treats a device that cannot be read as having nothing saved', () => {
    const area = fakeArea()
    createStorage(area).write('progress', { a: 1 })
    area.failReads = true

    expect(createStorage(area).read('progress').status).toBe('empty')
  })

  it('works with no storage at all', () => {
    const store = createStorage(null)

    expect(store.isAvailable()).toBe(false)
    expect(store.write('progress', { a: 1 })).toBe(false)
    expect(store.read('progress').data).toEqual({ a: 1 })
    expect(() => store.remove('progress')).not.toThrow()
    expect(store.read('progress').status).toBe('empty')
  })

  it('refuses a value that cannot be written as JSON, without throwing', () => {
    const store = createStorage(fakeArea())
    const loop = {}
    loop.self = loop

    expect(store.write('progress', loop)).toBe(false)
    expect(store.read('progress').status).toBe('empty')
  })
})

describe('storage: checking whether the device will store', () => {
  it('is available when a value can be written and removed', () => {
    const area = fakeArea()

    expect(createStorage(area).isAvailable()).toBe(true)
    expect(area.items.size).toBe(0)
  })

  it('is not available when writing fails', () => {
    expect(createStorage(fakeArea({ failWrites: true })).isAvailable()).toBe(false)
  })

  it('checks again each time it is asked', () => {
    const area = fakeArea({ failWrites: true })
    const store = createStorage(area)
    expect(store.isAvailable()).toBe(false)

    area.failWrites = false

    expect(store.isAvailable()).toBe(true)
  })
})

describe('storage: changes made in another tab', () => {
  const otherTabChanged = (key, area = localStorage) =>
    window.dispatchEvent(new StorageEvent('storage', { key, storageArea: area }))

  it('tells the listener when its key changes', () => {
    const listener = vi.fn()
    const stop = storage.subscribe('progress', listener)

    otherTabChanged('dsa:progress')

    expect(listener).toHaveBeenCalledTimes(1)
    stop()
  })

  it('says nothing about other keys', () => {
    const listener = vi.fn()
    const stop = storage.subscribe('progress', listener)

    otherTabChanged('dsa:preferences')
    otherTabChanged('progress')
    otherTabChanged('someone-elses-key')

    expect(listener).not.toHaveBeenCalled()
    stop()
  })

  it('tells the listener when the other tab cleared everything', () => {
    const listener = vi.fn()
    const stop = storage.subscribe('progress', listener)

    otherTabChanged(null)

    expect(listener).toHaveBeenCalledTimes(1)
    stop()
  })

  it('ignores changes to a different storage area', () => {
    const listener = vi.fn()
    const stop = storage.subscribe('progress', listener)

    otherTabChanged('dsa:progress', sessionStorage)

    expect(listener).not.toHaveBeenCalled()
    stop()
  })

  it('stops telling the listener once it is told to stop', () => {
    const listener = vi.fn()
    const stop = storage.subscribe('progress', listener)

    stop()
    otherTabChanged('dsa:progress')

    expect(listener).not.toHaveBeenCalled()
  })
})
