// The learner's work in the playground: the code they wrote for each exercise
// and for the scratchpad, what they typed as input, and the tests they added.
//
// This is kept apart from progress. Progress records what was done (an
// exercise solved); this is the work itself, so that it is still there after
// the page is closed. It is saved on this device only, under "dsa:playground".
import { defineStore } from 'pinia'
import { onScopeDispose, ref } from 'vue'
import { storage } from '@/services/storage'

export const PLAYGROUND_KEY = 'playground'
export const PLAYGROUND_VERSION = 1

/** The key the scratchpad's work is kept under. Exercise ids never take this form. */
export const SCRATCH = '~scratch'

/** The most code kept for one exercise, in characters. Far more than any exercise needs. */
export const MAX_CODE = 50000

/** The most tests of their own a learner can add to one exercise. */
export const MAX_CUSTOM_TESTS = 12

const SAVE_DELAY = 400

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Keeps only drafts of the right shape, so damaged saved data cannot break a page. */
export function cleanDrafts(data) {
  const drafts = {}
  if (!isRecord(data?.drafts)) return drafts
  for (const [key, draft] of Object.entries(data.drafts)) {
    if (!isRecord(draft)) continue
    const clean = {}
    if (typeof draft.code === 'string') clean.code = draft.code.slice(0, MAX_CODE)
    if (isRecord(draft.input)) clean.input = Object.fromEntries(Object.entries(draft.input).filter(([, value]) => typeof value === 'string'))
    if (Array.isArray(draft.custom)) {
      clean.custom = draft.custom
        .filter((test) => isRecord(test) && typeof test.id === 'string')
        .slice(0, MAX_CUSTOM_TESTS)
        .map((test) => ({
          id: test.id,
          ...(typeof test.args === 'string' ? { args: test.args } : {}),
          ...(isRecord(test.given) ? { given: Object.fromEntries(Object.entries(test.given).filter(([, value]) => typeof value === 'string')) } : {}),
          expected: typeof test.expected === 'string' ? test.expected : '',
        }))
    }
    if (Number.isFinite(draft.savedAt)) clean.savedAt = draft.savedAt
    drafts[key] = clean
  }
  return drafts
}

export const usePlaygroundStore = defineStore('playground', () => {
  const drafts = ref({})
  const canSave = ref(storage.isAvailable())
  let timer = null

  function load() {
    const saved = storage.read(PLAYGROUND_KEY, { version: PLAYGROUND_VERSION })
    drafts.value = cleanDrafts(saved.data)
  }

  function saveNow() {
    clearTimeout(timer)
    timer = null
    canSave.value = storage.write(PLAYGROUND_KEY, { drafts: drafts.value }, { version: PLAYGROUND_VERSION })
  }

  // Typing changes the code many times a second; it is written to the device
  // a moment after the typing stops.
  function saveSoon() {
    clearTimeout(timer)
    timer = setTimeout(saveNow, SAVE_DELAY)
  }

  load()
  onScopeDispose(storage.subscribe(PLAYGROUND_KEY, load))

  // A change still waiting to be written is written at once when the page is
  // hidden or closed, so the last few keystrokes are never lost.
  const flushWaiting = () => {
    if (timer) saveNow()
  }
  const onVisibility = () => {
    if (document.visibilityState === 'hidden') flushWaiting()
  }
  window.addEventListener('pagehide', flushWaiting)
  document.addEventListener('visibilitychange', onVisibility)
  onScopeDispose(() => {
    window.removeEventListener('pagehide', flushWaiting)
    document.removeEventListener('visibilitychange', onVisibility)
    flushWaiting()
  })

  function draftOf(key) {
    return drafts.value[key] ?? null
  }

  function update(key, change) {
    drafts.value[key] = { ...drafts.value[key], ...change, savedAt: Date.now() }
    saveSoon()
  }

  return {
    canSave,
    draftOf,
    /** Keeps the code written for an exercise (or the scratchpad). */
    saveCode: (key, code) => update(key, { code: String(code).slice(0, MAX_CODE) }),
    /** Keeps what was typed as the input of a run: { field: text }. */
    saveInput: (key, input) => update(key, { input: { ...input } }),
    /** Keeps the learner's own tests for an exercise. */
    saveCustom: (key, custom) => update(key, { custom: custom.slice(0, MAX_CUSTOM_TESTS).map((test) => ({ ...test })) }),
    /** Forgets everything kept for an exercise. */
    clearDraft(key) {
      delete drafts.value[key]
      saveNow()
    },
    /** Writes any change still waiting to be saved. */
    flush() {
      if (timer) saveNow()
    },
    /** Puts imported work, { drafts }, in place of what is here. */
    replace(data) {
      drafts.value = cleanDrafts(data)
      saveNow()
    },
    /** Forgets all the work kept here. */
    reset() {
      clearTimeout(timer)
      timer = null
      drafts.value = {}
      storage.remove(PLAYGROUND_KEY)
    },
    reload: load,
    /** Everything kept, as it is saved. */
    snapshot: () => ({ drafts: drafts.value }),
  }
})
