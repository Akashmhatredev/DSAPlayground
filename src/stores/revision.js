// Revision: which lessons are due to be revised, and which topics need
// practice.
//
// The queue is worked out from the quizzes in progress (a lesson joins it when
// its quiz is first taken) and from the reviews recorded here. Weak topics are
// worked out from progress, interview ratings and mock interview reports.
// Nothing here is guessed: every item and every reason comes from a recorded
// result. Reviews are saved on this device only, under "dsa:revision".
import { defineStore } from 'pinia'
import { computed, onScopeDispose, ref } from 'vue'
import { modules } from '@/content/curriculum'
import { findLesson, lessonCatalog } from '@/content/lessons'
import { bank } from '@/interview/bank'
import { REVISION_VERSION, afterReview, cleanRevision, emptyRevision, revisionQueue } from '@/revision/schedule'
import { topicStanding, weakTopics as findWeak } from '@/revision/weakness'
import { storage } from '@/services/storage'
import { recordOf } from '@/utils/progress'
import { useInterviewStore } from './interview'
import { useMockStore } from './mock'
import { useProgressStore } from './progress'

export const REVISION_KEY = 'revision'

export const useRevisionStore = defineStore('revision', () => {
  const progress = useProgressStore()
  const interview = useInterviewStore()
  const mocks = useMockStore()

  const data = ref(emptyRevision())
  const canSave = ref(storage.isAvailable())
  const loadFailed = ref(false)

  function load() {
    const saved = storage.read(REVISION_KEY, { version: REVISION_VERSION })
    loadFailed.value = saved.status === 'unreadable'
    data.value = cleanRevision(saved.data)
  }

  function save() {
    canSave.value = storage.write(REVISION_KEY, data.value, { version: REVISION_VERSION })
  }

  load()
  onScopeDispose(storage.subscribe(REVISION_KEY, load))

  /** The progress data as saved: the queue and the weak topics are worked out from it. */
  const saved = computed(() => progress.snapshot())

  /** Every lesson in the queue, in teaching order, each with its state: due, soon or later. */
  const queue = computed(() => revisionQueue(lessonCatalog, saved.value, data.value, progress.today))

  /** The lessons due today or earlier, the longest overdue first. */
  const due = computed(() =>
    queue.value
      .filter((item) => item.state === 'due')
      .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0)),
  )

  /** The lessons due in the coming days, soonest first. */
  const upcoming = computed(() =>
    queue.value
      .filter((item) => item.state !== 'due')
      .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0)),
  )

  /** The learner finished a review of a lesson with `correct` of `total` right. Returns false for a lesson not in the queue. */
  function recordReview(lessonId, { correct, total }) {
    const item = queue.value.find((entry) => entry.lesson.id === lessonId)
    const valid = Number.isInteger(total) && total > 0 && Number.isInteger(correct) && correct >= 0 && correct <= total
    if (!item || !valid) return false
    progress.refreshToday()
    data.value.items[lessonId] = afterReview(recordOf(data.value.items, lessonId) ?? null, { correct, total }, progress.today)
    save()
    return true
  }

  /** The queue entry of a lesson, or null when it is not in the queue. */
  const itemOf = (lessonId) => queue.value.find((entry) => entry.lesson.id === lessonId) ?? null

  const evidence = computed(() => ({ modules, progress: saved.value, ratings: interview.ratings, mocks: [...mocks.history].reverse(), bank }))

  /** Every topic with evidence, with its score and the reasons. */
  const standing = computed(() => topicStanding(evidence.value))

  /** The weak topics, weakest first, each with the reasons it was picked. */
  const weakTopics = computed(() => findWeak(evidence.value))

  /** Puts imported data in place of what is here. */
  function replace(raw) {
    data.value = cleanRevision(raw)
    loadFailed.value = false
    save()
  }

  /** Erases everything recorded here. */
  function reset() {
    data.value = emptyRevision()
    loadFailed.value = false
    storage.remove(REVISION_KEY)
  }

  const snapshot = () => data.value

  return { canSave, loadFailed, queue, due, upcoming, itemOf, recordReview, standing, weakTopics, replace, reset, reload: load, snapshot, findLesson }
})
