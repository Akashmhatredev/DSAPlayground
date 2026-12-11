// Where things live in the app, as router locations. Code that links to a
// lesson asks here instead of spelling out the route, so the address of a
// lesson is decided in one place.

/** The name of the lesson route. Its one parameter is `lessonId`. */
export const LESSON_ROUTE = 'lesson'

/** The location of a lesson page. */
export function lessonLocation(lessonId) {
  return { name: LESSON_ROUTE, params: { lessonId } }
}
