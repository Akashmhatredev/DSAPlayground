// The six types of interview question, in the order the filters list them.
// The lesson format names a question's type by its id (see content/schema.js);
// everything shown about a type comes from here.
//
//   label    the type's name, as the filters show it
//   task     what the question asks the learner to do, in plain words
//   marking  how a mock interview marks an answer of this type:
//              tests   the answer is run against the question's tests
//              output  the predicted lines are compared with what the code
//                      really prints when it is run
//              choice  a growth rate is chosen, when the question names its
//                      answer as growth rates (otherwise self)
//              self    the learner rates their answer against the model answer
import { INTERVIEW_TYPES } from '@/content/schema'

export const QUESTION_TYPES = Object.freeze(
  [
    { id: 'concept', label: 'Concept', task: 'Explain an idea', marking: 'self' },
    { id: 'coding', label: 'Coding', task: 'Write code', marking: 'tests' },
    { id: 'output', label: 'Predict the output', task: 'Predict the output', marking: 'output' },
    { id: 'debugging', label: 'Debugging', task: 'Find the bug', marking: 'self' },
    { id: 'scenario', label: 'Scenario', task: 'Plan an approach', marking: 'self' },
    { id: 'complexity', label: 'Complexity analysis', task: 'Work out the cost', marking: 'choice' },
  ].map((type) => Object.freeze(type)),
)

if (QUESTION_TYPES.map((type) => type.id).join() !== INTERVIEW_TYPES.join()) {
  throw new Error('The interview question types here and in content/schema.js must be the same, in the same order.')
}

const byId = new Map(QUESTION_TYPES.map((type) => [type.id, type]))

/** The description of a type of question, or undefined for an id that is not one. */
export const questionType = (id) => byId.get(id)

/** The three levels of a question, in order, with their names. */
export const QUESTION_LEVELS = Object.freeze([
  Object.freeze({ id: 'beginner', label: 'Beginner' }),
  Object.freeze({ id: 'intermediate', label: 'Intermediate' }),
  Object.freeze({ id: 'advanced', label: 'Advanced' }),
])

/**
 * How a mock interview marks a question: 'tests', 'output', 'choice' or
 * 'self'. A complexity question is marked by choice only when it names its
 * answer as growth rates.
 */
export function markingOf(question) {
  const marking = questionType(question.type)?.marking ?? 'self'
  if (marking === 'choice' && !question.answer) return 'self'
  return marking
}
