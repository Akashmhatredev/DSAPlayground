// The one place the app touches the browser's storage.
//
// Everything saved goes through here, so four rules hold everywhere:
//
//   1. Every key starts with "dsa:", so this app's data can never collide
//      with anything else stored for the same address.
//   2. Every value is wrapped as { version, data }. When the shape of some
//      data changes later, its version goes up and old data can be migrated.
//   3. Nothing here throws. Missing, damaged or out-of-date data is reported
//      as such and the caller carries on with its defaults.
//   4. When the browser refuses to store something (storage is full, switched
//      off, or blocked in a private window), the value is kept in memory, so
//      the app keeps working until the tab is closed. `write` returns false
//      so the interface can say that nothing is being saved.

export const STORAGE_PREFIX = 'dsa:'

const UNREADABLE = Object.freeze({ status: 'unreadable', data: null })
const EMPTY = Object.freeze({ status: 'empty', data: null })

/** The browser's localStorage, or null where the browser will not hand it over. */
function deviceStorage() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    // Some browsers throw on the mere mention of localStorage when storage is blocked.
    return null
  }
}

const isEnvelope = (value) =>
  typeof value === 'object' && value !== null && Number.isInteger(value.version) && 'data' in value

/**
 * Builds a storage service on top of a storage area. The area is a parameter
 * so tests can pass one that fails; the app uses the browser's localStorage.
 */
export function createStorage(area = deviceStorage()) {
  // Values the device refused to take. They live as long as the tab does.
  const memory = new Map()
  const keyFor = (name) => `${STORAGE_PREFIX}${name}`

  /** Whether the device will store anything right now. Checked by really trying. */
  function isAvailable() {
    if (!area) return false
    const probe = keyFor('probe')
    try {
      area.setItem(probe, '1')
      area.removeItem(probe)
      return true
    } catch {
      return false
    }
  }

  function savedText(key) {
    if (memory.has(key)) return memory.get(key)
    try {
      return area?.getItem(key) ?? null
    } catch {
      return null
    }
  }

  /**
   * Reads what was saved under `name`. Returns { status, data }:
   *
   *   empty       nothing was saved
   *   ok          saved by this version
   *   migrated    saved by an older version and brought up to date by `migrate`
   *   unreadable  damaged, from a newer version, or older with no way to migrate
   *
   * `data` is null unless the status is ok or migrated.
   * `migrate(data, fromVersion)` returns the data in the current shape, or
   * null if it cannot.
   */
  function read(name, { version = 1, migrate } = {}) {
    const text = savedText(keyFor(name))
    if (text === null) return EMPTY

    let saved
    try {
      saved = JSON.parse(text)
    } catch {
      return UNREADABLE
    }
    if (!isEnvelope(saved)) return UNREADABLE
    if (saved.version === version) return { status: 'ok', data: saved.data }
    if (saved.version > version || !migrate) return UNREADABLE

    try {
      const data = migrate(saved.data, saved.version)
      return data === null || data === undefined ? UNREADABLE : { status: 'migrated', data }
    } catch {
      return UNREADABLE
    }
  }

  /**
   * Saves `data` under `name`. Returns true if it reached the device, and
   * false if it could only be kept in memory for this tab.
   */
  function write(name, data, { version = 1 } = {}) {
    const key = keyFor(name)

    let text
    try {
      text = JSON.stringify({ version, data })
    } catch {
      return false
    }

    try {
      if (!area) throw new Error('This browser has no storage to write to.')
      area.setItem(key, text)
      memory.delete(key)
      return true
    } catch {
      memory.set(key, text)
      return false
    }
  }

  /** Forgets whatever was saved under `name`, on the device and in memory. */
  function remove(name) {
    const key = keyFor(name)
    memory.delete(key)
    try {
      area?.removeItem(key)
    } catch {
      // Nothing could be stored, so there is nothing left to remove.
    }
  }

  /**
   * Calls `listener` whenever another tab changes what is saved under `name`.
   * (A tab is never told about its own writes.) Returns a function that stops
   * listening.
   */
  function subscribe(name, listener) {
    if (typeof window === 'undefined') return () => {}

    const key = keyFor(name)
    const onStorage = (event) => {
      if (event.storageArea && area && event.storageArea !== area) return
      // A null key means the other tab cleared everything at once.
      if (event.key === key || event.key === null) listener()
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }

  return { isAvailable, read, write, remove, subscribe }
}

/** The storage service the app uses. */
export const storage = createStorage()
