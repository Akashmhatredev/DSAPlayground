// Where a lesson lives in the app.
//
// Lesson pages are added in a later step. Until their route exists, nothing
// may link to a lesson: a link that leads nowhere is worse than no link. Code
// that wants to point at a lesson asks here, and gets null while there is
// nowhere to point.
import { useRouter } from 'vue-router'

/** The name the lesson route has, or will have. Its one parameter is `lessonId`. */
export const LESSON_ROUTE = 'lesson'

/** Returns a function that gives the location of a lesson, or null if lessons cannot be opened yet. */
export function useLessonLocation() {
  const available = useRouter().hasRoute(LESSON_ROUTE)

  return (lessonId) => (available ? { name: LESSON_ROUTE, params: { lessonId } } : null)
}
