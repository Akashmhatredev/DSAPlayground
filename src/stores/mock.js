// Timed mock interviews: the session in progress, if any, and the reports of
// past sessions.
//
// The session is saved after every change, so it survives a reload. Its clock
// is worked out from when it started and how long it was paused (see
// interview/mock.js), never from a timer that ticks: a tab in the background,
// a reload or a closed laptop cannot make it wrong. Saved on this device only,
// under "dsa:mock".
import { defineStore } from 'pinia'
import { computed, onScopeDispose, ref } from 'vue'
import { bank, findQuestion, loadQuestion } from '@/interview/bank'
import * as mock from '@/interview/mock'
import { storage } from '@/services/storage'
import { usePlaygroundStore } from './playground'

export const MOCK_KEY = 'mock'

/** Where the code written for a coding question during a mock interview is kept, apart from practice. */
export const mockDraftKey = (questionId) => `~mock-${questionId}`

export const useMockStore = defineStore('mock', () => {
  const data = ref(mock.emptyMocks())
  const canSave = ref(storage.isAvailable())
  const loadFailed = ref(false)

  function load() {
    const saved = storage.read(MOCK_KEY, { version: mock.MOCK_VERSION })
    loadFailed.value = saved.status === 'unreadable'
    data.value = mock.cleanMocks(saved.data)
  }

  function save() {
    canSave.value = storage.write(MOCK_KEY, data.value, { version: mock.MOCK_VERSION })
  }

  load()
  onScopeDispose(storage.subscribe(MOCK_KEY, load))

  /** Applies a change to the session in progress and saves it. */
  function change(next) {
    if (!data.value.active || next === data.value.active) return false
    data.value.active = next
    save()
    return true
  }

  function forgetDrafts(session) {
    if (!session) return
    const playground = usePlaygroundStore()
    for (const question of session.questions) {
      if (playground.draftOf(mockDraftKey(question.id))) playground.clearDraft(mockDraftKey(question.id))
    }
  }

  /**
   * Starts a session. Resolves to { ok: true, shortfall } where shortfall is
   * how many fewer questions matched than were asked for, or to { ok: false,
   * reason } when none matched or a session is already under way.
   */
  async function start(setup, { random = Math.random, now = () => Date.now() } = {}) {
    if (data.value.active) return { ok: false, reason: 'A mock interview is already under way. Finish it first.' }
    const clean = mock.normalSetup(setup)
    const chosen = mock.selectQuestions(bank, clean, random)
    if (chosen.length === 0) return { ok: false, reason: 'No questions match those choices. Choose more topics or another level.' }

    // A complexity question marked by choice needs its answer, which is kept with the full question.
    const questions = []
    for (const entry of chosen) {
      if (entry.marking !== 'choice') {
        questions.push(entry)
        continue
      }
      const loaded = await loadQuestion(entry.id)
      questions.push({ ...entry, expected: loaded.question.answer })
    }
    if (data.value.active) return { ok: false, reason: 'A mock interview is already under way. Finish it first.' }

    const session = mock.createSession({ id: `mock-${Date.now().toString(36)}-${Math.floor(random() * 1e6).toString(36)}`, setup: clean, questions, now: now() })
    forgetDrafts(session)
    data.value.active = session
    save()
    return { ok: true, shortfall: clean.count - chosen.length }
  }

  const at = () => Date.now()
  /** Applies `step` to the session in progress, if there is one. Returns whether anything changed. */
  const withActive = (step) => (data.value.active ? change(step(data.value.active)) : false)

  /** Ends the session if its time has run out. Called on every tick of the clock and on load. */
  const tick = (now = at()) => withActive((session) => mock.expireIfDue(session, now))
  const goTo = (position, now = at()) => withActive((session) => mock.goTo(session, position, now))
  const pause = (now = at()) => withActive((session) => mock.pause(session, now))
  const resume = (now = at()) => withActive((session) => mock.resume(session, now))
  const saveAnswer = (questionId, given) => withActive((session) => mock.answer(session, questionId, given))
  /** Ends the session now: 'finished' when the learner is done, 'left' when they stop early. */
  const finish = (reason = 'finished', now = at()) => withActive((session) => mock.end(session, now, reason))
  const recordCheck = (questionId, check) => withActive((session) => mock.recordCheck(session, questionId, check))
  const rate = (questionId, rating) => withActive((session) => mock.rate(session, questionId, rating))

  /**
   * Turns the reviewed session into a report and keeps it. Returns the
   * report's id, or null while some answer still waits for a rating.
   */
  function complete() {
    const session = data.value.active
    if (!session) return null
    const report = mock.buildReport(session, findQuestion)
    if (!report) return null
    data.value.history = [...data.value.history, report].slice(-mock.HISTORY_LIMIT)
    data.value.active = null
    save()
    forgetDrafts(session)
    return report.id
  }

  /** Puts imported data in place of what is here. */
  function replace(raw) {
    data.value = mock.cleanMocks(raw)
    loadFailed.value = false
    save()
  }

  /** Erases everything recorded here. */
  function reset() {
    forgetDrafts(data.value.active)
    data.value = mock.emptyMocks()
    loadFailed.value = false
    storage.remove(MOCK_KEY)
  }

  const active = computed(() => data.value.active)
  /** Past reports, newest first. */
  const history = computed(() => [...data.value.history].reverse())
  const reportOf = (id) => data.value.history.find((report) => report.id === id) ?? null
  const snapshot = () => data.value

  return { canSave, loadFailed, active, history, reportOf, start, tick, goTo, pause, resume, saveAnswer, finish, recordCheck, rate, complete, replace, reset, reload: load, snapshot }
})
