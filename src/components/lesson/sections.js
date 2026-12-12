// The three phases of a lesson and the sections inside each, in the order a
// learner meets them. The lesson page, its phase links and its "On this page"
// list are all built from this, so they cannot drift apart.
const section = (id, title) => Object.freeze({ id, title })

export const lessonPhases = Object.freeze([
  Object.freeze({
    id: 'learn',
    title: 'Learn',
    summary: 'The idea, explained in plain words, with a picture you can run.',
    sections: Object.freeze([
      section('new-words', 'New words'),
      section('introduction', 'What this is about'),
      section('why', 'Why it exists'),
      section('everyday-picture', 'An everyday picture'),
      section('plain-words', 'In plain words'),
      section('precise-version', 'The precise version'),
      section('picture', 'The picture'),
      section('watch-it-run', 'Watch it run'),
      section('code', 'The code, line by line'),
      section('time', 'Time: how much work?'),
      section('space', 'Space: how much memory?'),
      section('good-and-bad', 'Good points and bad points'),
      section('mistakes', 'Common mistakes'),
      section('uses', 'Where it is used'),
      section('summary', 'Summary'),
    ]),
  }),
  Object.freeze({
    id: 'experiment',
    title: 'Experiment',
    summary: 'Change the input and watch what the real code does with it.',
    sections: Object.freeze([section('try-it', 'Try it yourself')]),
  }),
  Object.freeze({
    id: 'understand',
    title: 'Understand',
    summary: 'Check yourself: a quiz, interview questions and practice.',
    sections: Object.freeze([
      section('quiz', 'Quiz'),
      section('interview', 'Interview questions'),
      section('practice', 'Practice'),
      section('related', 'Where to go next'),
    ]),
  }),
])

export const PHASE_IDS = Object.freeze(lessonPhases.map((phase) => phase.id))
export const DEFAULT_PHASE = PHASE_IDS[0]

/** A phase by its id, or undefined. */
export const findPhase = (id) => lessonPhases.find((phase) => phase.id === id)

/** The phase after this one, or null after the last. */
export const nextPhase = (id) => lessonPhases[PHASE_IDS.indexOf(id) + 1] ?? null

/**
 * A phase's sections by id, each with its number in that phase ("01", "02"),
 * so a template can write `part.why`.
 */
export function partsOf(phaseId) {
  return Object.fromEntries(
    findPhase(phaseId).sections.map((entry, index) => [entry.id, { ...entry, number: String(index + 1).padStart(2, '0') }]),
  )
}
