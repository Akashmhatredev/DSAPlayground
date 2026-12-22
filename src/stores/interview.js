// The learner's interview practice: how they rated their own answers, and
// what they wrote in the seven-step worksheet.
//
// A rating is the learner's own judgement after comparing their answer with
// the model answer. It is recorded only when they choose one, and every figure
// about ratings is worked out from these records. Saved on this device only,
// under "dsa:interview".
import { defineStore } from 'pinia'
import { computed, onScopeDispose, ref } from 'vue'
import { bank, bankTopics, findQuestion } from '@/interview/bank'
import {
  INTERVIEW_VERSION,
  MAX_NOTE,
  METHOD_STEPS,
  cleanInterview,
  emptyInterview,
  isRating,
  ratingTotals,
  topicRatings,
} from '@/interview/performance'
import { storage } from '@/services/storage'
import { recordOf } from '@/utils/progress'

export const INTERVIEW_KEY = 'interview'

const SAVE_DELAY = 400

export const useInterviewStore = defineStore('interview', () => {
  const data = ref(emptyInterview())
  const canSave = ref(storage.isAvailable())
  const loadFailed = ref(false)
  let timer = null

  function load() {
    const saved = storage.read(INTERVIEW_KEY, { version: INTERVIEW_VERSION })
    loadFailed.value = saved.status === 'unreadable'
    data.value = cleanInterview(saved.data)
  }

  function saveNow() {
    clearTimeout(timer)
    timer = null
    canSave.value = storage.write(INTERVIEW_KEY, data.value, { version: INTERVIEW_VERSION })
  }

  // Notes change with every key pressed; they are written a moment after typing stops.
  function saveSoon() {
    clearTimeout(timer)
    timer = setTimeout(saveNow, SAVE_DELAY)
  }

  load()
  onScopeDispose(storage.subscribe(INTERVIEW_KEY, load))
  const flush = () => {
    if (timer) saveNow()
  }
  window.addEventListener('pagehide', flush)
  onScopeDispose(() => {
    window.removeEventListener('pagehide', flush)
    flush()
  })

  /** The learner rates their answer to a question. Returns false, recording nothing, for an unknown question or rating. */
  function rate(questionId, rating) {
    if (!findQuestion(questionId) || !isRating(rating)) return false
    const before = recordOf(data.value.ratings, questionId) ?? null
    data.value.ratings[questionId] = { rating, at: Date.now(), times: (before?.times ?? 0) + 1 }
    saveNow()
    return true
  }

  /** Takes back the rating of a question. */
  function clearRating(questionId) {
    if (!recordOf(data.value.ratings, questionId)) return false
    delete data.value.ratings[questionId]
    saveNow()
    return true
  }

  /** Keeps what the learner wrote in one box of a question's worksheet. */
  function saveNote(questionId, step, text) {
    if (!findQuestion(questionId) || !METHOD_STEPS.some((candidate) => candidate.id === step)) return false
    const notes = { ...data.value.notes[questionId] }
    const value = String(text).slice(0, MAX_NOTE)
    if (value) notes[step] = value
    else delete notes[step]
    if (Object.keys(notes).length > 0) data.value.notes[questionId] = notes
    else delete data.value.notes[questionId]
    saveSoon()
    return true
  }

  /** Empties a question's worksheet. */
  function clearNotes(questionId) {
    if (!recordOf(data.value.notes, questionId)) return false
    delete data.value.notes[questionId]
    saveNow()
    return true
  }

  /** Puts imported data in place of what is here. */
  function replace(raw) {
    data.value = cleanInterview(raw)
    loadFailed.value = false
    saveNow()
  }

  /** Erases everything recorded here. */
  function reset() {
    clearTimeout(timer)
    timer = null
    data.value = emptyInterview()
    loadFailed.value = false
    storage.remove(INTERVIEW_KEY)
  }

  /** The rating of a question: { rating, at, times }, or null. */
  const ratingOf = (questionId) => recordOf(data.value.ratings, questionId) ?? null

  /** What the learner wrote in a question's worksheet: { [step]: text }. */
  const notesOf = (questionId) => recordOf(data.value.notes, questionId) ?? {}

  /** Ratings across the whole bank: { solid, shaky, missed, rated }. */
  const totals = computed(() => ratingTotals(data.value.ratings, bank))

  /** Ratings topic by topic, for the topics where something was rated. */
  const byTopic = computed(() => topicRatings(data.value.ratings, bank, bankTopics))

  /** Every rating, for working out weak topics: { [questionId]: { rating, at, times } }. */
  const ratings = computed(() => data.value.ratings)

  /** Everything saved, as it is saved: for moving it to another device. */
  const snapshot = () => data.value

  return { canSave, loadFailed, rate, clearRating, saveNote, clearNotes, replace, reset, reload: load, flush, ratingOf, notesOf, totals, byTopic, ratings, snapshot }
})
