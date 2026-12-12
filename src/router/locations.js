// Where things live in the app, as router locations. Code that links to a
// lesson asks here instead of spelling out the route, so the address of a
// lesson is decided in one place.

/** The name of the lesson route. Its parameters are `lessonId` and, optionally, `phase`. */
export const LESSON_ROUTE = 'lesson'

/** The phase a lesson opens on. It is left out of the address. */
export const FIRST_PHASE = 'learn'

/**
 * The location of a lesson page: /learn/<lessonId>, or /learn/<lessonId>/<phase>
 * for the phases after the first.
 */
export function lessonLocation(lessonId, phase = FIRST_PHASE) {
  const params = phase === FIRST_PHASE ? { lessonId } : { lessonId, phase }
  return { name: LESSON_ROUTE, params }
}
