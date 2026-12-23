// Timed mock interviews: choosing the questions, keeping the time, marking the
// answers and writing the report. Pure functions: no storage, no Vue, and the
// clock is always passed in, so the tests can move time by hand.
//
// A session, as it is saved (times in milliseconds since 1970):
//
//   id          a unique id
//   setup       { topics: [module id] (empty: every topic), level, count, minutes, preset }
//   questions   [{ id, marking, expected? }]  in the order they are asked;
//               `expected` is a complexity question's answer as growth rates
//   status      'running'  the clock is on (or paused)
//               'checking' time is up; predicted outputs are being checked
//               'reviewing' the learner rates the answers that cannot be marked by code
//   startedAt   when it began
//   limitMs     how long it may run
//   pausedAt    when it was paused, or null
//   pausedMs    how long it has spent paused, before pausedAt
//   current     the position of the question on screen
//   shownAt     when the clock last started counting for the question on
//               screen (null while paused or once ended)
//   spentMs     { [questionId]: ms }  time spent on each question
//   answers     { [questionId]: ANSWER }
//   checks      { [questionId]: { correct, expected: [line] } | { failed: message } }
//   ratings     { [questionId]: 'solid' | 'shaky' | 'missed' }  given in review
//   endedAt     when it ended, or null
//   endReason   'finished' (the learner said so), 'time' (the time ran out) or
//               'left' (the learner ended it early)
//
// An ANSWER holds what the learner gave, by how the question is marked:
//   tests   { tests: { passed, total } }  the latest run of the question's tests
//   output  { text }   the lines they predicted
//   choice  { time?, space? }  the growth rates they chose
//   self    { text? }  notes, if they wrote any; the rating comes in review
import { ratingValue } from './performance'

/** The mock interview's own bounds. */
export const MOCK_DURATIONS = Object.freeze([15, 20, 30, 45, 60])
export const MIN_QUESTIONS = 1
export const MAX_QUESTIONS = 8

/** When the timer warns that time is running out, in milliseconds left. */
export const WARNINGS = Object.freeze([5 * 60 * 1000, 60 * 1000])

/** How many past sessions are kept. The oldest is dropped first. */
export const HISTORY_LIMIT = 40

/** The value of `level` that allows every level. */
export const ANY_LEVEL = 'any'

/**
 * Ready-made sessions. `topics` empty means every topic. Each is checked by
 * the tests to have enough questions to fill it.
 */
export const PRESETS = Object.freeze(
  [
    { id: 'warm-up', title: 'Warm-up', minutes: 15, count: 3, level: 'beginner', topics: [], blurb: 'Three beginner questions from anywhere in the course.' },
    { id: 'arrays-hashing', title: 'Arrays and hashing', minutes: 30, count: 4, level: ANY_LEVEL, topics: ['arrays', 'strings', 'hashing'], blurb: 'Four questions on arrays, strings and hash tables.' },
    { id: 'pointers-windows', title: 'Pointers and windows', minutes: 30, count: 4, level: ANY_LEVEL, topics: ['two-pointers', 'sliding-window', 'prefix-sums', 'binary-search-patterns'], blurb: 'Four questions on the array patterns.' },
    { id: 'trees-graphs', title: 'Trees and graphs', minutes: 45, count: 5, level: ANY_LEVEL, topics: ['trees', 'binary-search-trees', 'graphs', 'shortest-paths'], blurb: 'Five questions on trees, graph searches and shortest paths.' },
    { id: 'dynamic-programming', title: 'Dynamic programming', minutes: 45, count: 4, level: ANY_LEVEL, topics: ['dynamic-programming', 'greedy'], blurb: 'Four questions on dynamic programming and greedy choices.' },
    { id: 'full-loop', title: 'A full interview', minutes: 60, count: 6, level: ANY_LEVEL, topics: [], blurb: 'Six questions from every topic, at every level.' },
  ].map((preset) => Object.freeze({ ...preset, topics: Object.freeze(preset.topics) })),
)

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

/** A setup with every value in bounds. Unknown topics are kept out by the caller, which knows them. */
export function normalSetup(setup = {}) {
  const count = Number.isInteger(setup.count) ? clamp(setup.count, MIN_QUESTIONS, MAX_QUESTIONS) : 4
  const minutes = MOCK_DURATIONS.includes(setup.minutes) ? setup.minutes : 30
  const level = ['beginner', 'intermediate', 'advanced'].includes(setup.level) ? setup.level : ANY_LEVEL
  const topics = Array.isArray(setup.topics) ? [...new Set(setup.topics.filter((topic) => typeof topic === 'string'))] : []
  return { topics, level, count, minutes, preset: typeof setup.preset === 'string' ? setup.preset : null }
}

/** The questions in `bank` that a setup allows. */
export function matchingQuestions(bank, setup) {
  return bank.filter(
    (entry) =>
      (setup.topics.length === 0 || entry.topics.some((topic) => setup.topics.includes(topic))) &&
      (setup.level === ANY_LEVEL || entry.level === setup.level),
  )
}

/**
 * Chooses the questions of a session: `setup.count` of those it allows, at
 * random, never the same one twice. When fewer match, all of them are taken.
 * The order mixes types: no type comes twice in a row while another is left.
 * `random` returns a number from 0 up to 1, like Math.random.
 */
export function selectQuestions(bank, setup, random = Math.random) {
  const pool = [...matchingQuestions(bank, setup)]
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1))
    ;[pool[index], pool[other]] = [pool[other], pool[index]]
  }
  const chosen = pool.slice(0, setup.count)
  const ordered = []
  while (chosen.length > 0) {
    const last = ordered.at(-1)?.type
    const next = chosen.findIndex((entry) => entry.type !== last)
    ordered.push(...chosen.splice(next === -1 ? 0 : next, 1))
  }
  return ordered
}

/** A new session, running from `now`. `questions` are bank entries, with `expected` filled in for choice questions. */
export function createSession({ id, setup, questions, now }) {
  return {
    id,
    setup,
    questions: questions.map((question) => ({ id: question.id, marking: question.marking, ...(question.expected ? { expected: { ...question.expected } } : {}) })),
    status: 'running',
    startedAt: now,
    limitMs: setup.minutes * 60 * 1000,
    pausedAt: null,
    pausedMs: 0,
    current: 0,
    shownAt: now,
    spentMs: Object.fromEntries(questions.map((question) => [question.id, 0])),
    answers: {},
    checks: {},
    ratings: {},
    endedAt: null,
    endReason: null,
  }
}

/** How long the session has run, pauses left out. Stops counting when it ends. */
export function elapsedMs(session, now) {
  const end = session.endedAt ?? now
  const paused = session.pausedMs + (session.pausedAt === null ? 0 : end - session.pausedAt)
  return Math.max(0, end - session.startedAt - paused)
}

/** How long is left on the clock. */
export function remainingMs(session, now) {
  return Math.max(0, session.limitMs - elapsedMs(session, now))
}

/** The clock as minutes and seconds: "29:59". Rounded up, so "0:00" means the time is really up. */
export function clockText(ms) {
  const seconds = Math.ceil(ms / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** The warnings already passed at this much time left: a list of WARNINGS values. */
export const warningsPassed = (ms) => WARNINGS.filter((warning) => ms <= warning)

/** Adds the time since `shownAt` to the question on screen. */
function counted(session, now) {
  if (session.shownAt === null) return session
  const question = session.questions[session.current]
  const spent = Math.max(0, now - session.shownAt)
  return { ...session, shownAt: now, spentMs: { ...session.spentMs, [question.id]: (session.spentMs[question.id] ?? 0) + spent } }
}

/** Shows another question. The time so far goes to the one that was on screen. */
export function goTo(session, position, now) {
  if (session.status !== 'running' || position < 0 || position >= session.questions.length) return session
  const next = counted(session, now)
  return { ...next, current: position, shownAt: session.pausedAt === null ? now : null }
}

/** Stops the clock. */
export function pause(session, now) {
  if (session.status !== 'running' || session.pausedAt !== null) return session
  return { ...counted(session, now), pausedAt: now, shownAt: null }
}

/** Starts the clock again. */
export function resume(session, now) {
  if (session.status !== 'running' || session.pausedAt === null) return session
  return { ...session, pausedMs: session.pausedMs + Math.max(0, now - session.pausedAt), pausedAt: null, shownAt: now }
}

/** Keeps part of the learner's answer to a question. */
export function answer(session, questionId, change) {
  if (session.status !== 'running' || !session.questions.some((question) => question.id === questionId)) return session
  return { ...session, answers: { ...session.answers, [questionId]: { ...session.answers[questionId], ...change } } }
}

/** True when any question's answer is marked by running the code it is about. */
const needsChecks = (session) => session.questions.some((question) => question.marking === 'output')

/**
 * Ends the session at `now` for `reason`: the time on screen is counted, a
 * pause is closed, and the session moves on to checking (or straight to
 * review when nothing needs to run).
 */
export function end(session, now, reason) {
  if (session.status !== 'running') return session
  const at = Math.max(session.startedAt, now)
  let next = counted(session, at)
  if (next.pausedAt !== null) next = { ...next, pausedMs: next.pausedMs + Math.max(0, at - next.pausedAt), pausedAt: null }
  return { ...next, shownAt: null, endedAt: at, endReason: reason, status: needsChecks(session) ? 'checking' : 'reviewing' }
}

/**
 * Ends a running session whose time has run out, at the moment it ran out:
 * after a reload, a session left running for hours still ends at its limit,
 * and only the time up to the limit is counted. A paused session never runs out.
 */
export function expireIfDue(session, now) {
  if (session.status !== 'running' || session.pausedAt !== null || remainingMs(session, now) > 0) return session
  const outAt = session.startedAt + session.pausedMs + session.limitMs
  return end(session, outAt, 'time')
}

/**
 * Compares predicted output with what the code printed. Spaces at the ends of
 * lines and empty lines at the start and the end are forgiven, as the
 * playground forgives them; everything else must match.
 */
export function compareOutput(text, printed) {
  const lines = (value) => {
    const list = value.map((line) => String(line).replace(/\s+$/, ''))
    while (list.length > 0 && list[0] === '') list.shift()
    while (list.length > 0 && list.at(-1) === '') list.pop()
    return list
  }
  const predicted = lines(String(text ?? '').split(/\r?\n/))
  const expected = lines(printed)
  return { correct: predicted.length === expected.length && predicted.every((line, index) => line === expected[index]), expected }
}

/** Keeps the result of checking one predicted output. When nothing is left to check, review begins. */
export function recordCheck(session, questionId, check) {
  if (session.status !== 'checking') return session
  const checks = { ...session.checks, [questionId]: check }
  const done = session.questions.filter((question) => question.marking === 'output').every((question) => checks[question.id])
  return { ...session, checks, status: done ? 'reviewing' : 'checking' }
}

/**
 * How a question is marked once the session has ended: 'tests', 'output' and
 * 'choice' by code; 'self' by the learner. A predicted output that could not
 * be checked (the sandbox failed) is rated by the learner instead.
 */
export function markedBy(session, question) {
  if (question.marking === 'output' && session.checks[question.id]?.failed) return 'self'
  return question.marking
}

/** True when the learner gave any answer to a question. */
export function isAnswered(session, question) {
  const given = session.answers[question.id] ?? {}
  return Boolean(given.tests || (typeof given.text === 'string' && given.text.trim()) || given.time || given.space)
}

/**
 * A question's score, from 0 to 1, or null while it waits for the learner's
 * rating. Code marks what it can: the share of tests passed, a prediction
 * right or wrong, the share of growth rates chosen right. The learner's rating
 * marks the rest: solid 1, shaky one half, missed 0.
 */
export function scoreOf(session, question) {
  const given = session.answers[question.id] ?? {}
  switch (markedBy(session, question)) {
    case 'tests':
      return given.tests && given.tests.total > 0 ? given.tests.passed / given.tests.total : 0
    case 'output':
      return isAnswered(session, question) && session.checks[question.id]?.correct ? 1 : 0
    case 'choice': {
      const parts = Object.keys(question.expected ?? {})
      if (parts.length === 0) return 0
      return parts.filter((part) => given[part] === question.expected[part]).length / parts.length
    }
    default:
      return session.ratings[question.id] ? ratingValue(session.ratings[question.id]) : null
  }
}

/** The learner rates their answer to a question marked by them. */
export function rate(session, questionId, rating) {
  const question = session.questions.find((candidate) => candidate.id === questionId)
  if (session.status !== 'reviewing' || !question || markedBy(session, question) !== 'self' || ratingValue(rating) === null) return session
  return { ...session, ratings: { ...session.ratings, [questionId]: rating } }
}

/** The questions still waiting for the learner's rating. */
export function unrated(session) {
  return session.questions.filter((question) => scoreOf(session, question) === null)
}

/** Adds up points as { points, total, percent }. */
function tally(scores) {
  const points = scores.reduce((sum, score) => sum + score, 0)
  return { points: Math.round(points * 100) / 100, total: scores.length, percent: scores.length > 0 ? Math.round((points / scores.length) * 100) : 0 }
}

/**
 * The report of a finished session, as it is kept in the history. Every
 * number in it comes from the session: the answers, the checks, the ratings
 * and the clock. `entryOf(id)` gives a question's bank entry (topics, level,
 * type, lesson). Returns null while some answer still waits for a rating.
 */
export function buildReport(session, entryOf) {
  if (session.status !== 'reviewing' || unrated(session).length > 0) return null

  const questions = session.questions.map((question) => {
    const entry = entryOf(question.id)
    return {
      id: question.id,
      lessonId: entry?.lesson?.id ?? null,
      topics: entry ? [...entry.topics] : [],
      level: entry?.level ?? null,
      type: entry?.type ?? null,
      markedBy: markedBy(session, question),
      score: scoreOf(session, question),
      answered: isAnswered(session, question),
      spentMs: session.spentMs[question.id] ?? 0,
    }
  })

  return {
    id: session.id,
    setup: session.setup,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    endReason: session.endReason,
    limitMs: session.limitMs,
    usedMs: elapsedMs(session, session.endedAt),
    questions,
    score: tally(questions.map((question) => question.score)),
  }
}

/** A report's results grouped by `key` ('topics' or 'type'): [{ id, points, total, percent }], in first-seen order. */
export function resultsBy(report, key) {
  const groups = new Map()
  for (const question of report.questions) {
    const ids = key === 'topics' ? question.topics : [question[key]]
    for (const id of ids) {
      if (!groups.has(id)) groups.set(id, [])
      groups.get(id).push(question.score)
    }
  }
  return [...groups].map(([id, scores]) => ({ id, ...tally(scores) }))
}

/** The lessons to go back to after a session: those of the questions not fully right, without repeats, worst first. */
export function lessonsToRevisit(report) {
  const seen = new Set()
  return report.questions
    .filter((question) => question.score < 1 && question.lessonId)
    .sort((a, b) => a.score - b.score)
    .map((question) => question.lessonId)
    .filter((id) => !seen.has(id) && seen.add(id))
}

// ---------------------------------------------------------------------------
// Cleaning saved data: it is never trusted.
// ---------------------------------------------------------------------------

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)
const isTime = (value) => Number.isFinite(value) && value >= 0
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const STATUSES = ['running', 'checking', 'reviewing']
const MARKINGS = ['tests', 'output', 'choice', 'self']
const END_REASONS = ['finished', 'time', 'left']

/** A saved session, if it has the right shape; otherwise null. */
export function cleanSession(raw) {
  if (!isRecord(raw) || typeof raw.id !== 'string' || !STATUSES.includes(raw.status)) return null
  if (!isTime(raw.startedAt) || !isTime(raw.limitMs) || raw.limitMs === 0 || !isTime(raw.pausedMs)) return null
  if (!Array.isArray(raw.questions) || raw.questions.length === 0) return null
  const questions = raw.questions.filter((question) => isRecord(question) && ID.test(question.id ?? '') && MARKINGS.includes(question.marking))
  if (questions.length !== raw.questions.length) return null
  const running = raw.status === 'running'
  if (running && raw.endedAt !== null) return null
  if (!running && (!isTime(raw.endedAt) || !END_REASONS.includes(raw.endReason))) return null
  const current = Number.isInteger(raw.current) ? clamp(raw.current, 0, questions.length - 1) : 0
  const ids = new Set(questions.map((question) => question.id))
  const only = (value, keep) => Object.fromEntries(Object.entries(isRecord(value) ? value : {}).filter(([id, item]) => ids.has(id) && keep(item)))
  return {
    id: raw.id,
    setup: normalSetup(raw.setup),
    questions: questions.map((question) => ({ id: question.id, marking: question.marking, ...(isRecord(question.expected) ? { expected: { ...question.expected } } : {}) })),
    status: raw.status,
    startedAt: raw.startedAt,
    limitMs: raw.limitMs,
    pausedAt: running && isTime(raw.pausedAt) ? raw.pausedAt : null,
    pausedMs: raw.pausedMs,
    current,
    shownAt: running && isTime(raw.shownAt) && !isTime(raw.pausedAt) ? raw.shownAt : null,
    spentMs: only(raw.spentMs, isTime),
    answers: only(raw.answers, isRecord),
    checks: only(raw.checks, isRecord),
    ratings: only(raw.ratings, (rating) => ratingValue(rating) !== null),
    endedAt: running ? null : raw.endedAt,
    endReason: running ? null : raw.endReason,
  }
}

/** A saved report, if it has the right shape; otherwise null. */
export function cleanReport(raw) {
  if (!isRecord(raw) || typeof raw.id !== 'string' || !isTime(raw.startedAt) || !isTime(raw.endedAt)) return null
  if (!END_REASONS.includes(raw.endReason) || !Array.isArray(raw.questions) || raw.questions.length === 0) return null
  const questions = []
  for (const question of raw.questions) {
    if (!isRecord(question) || !ID.test(question.id ?? '') || !Number.isFinite(question.score) || question.score < 0 || question.score > 1) return null
    questions.push({
      id: question.id,
      lessonId: typeof question.lessonId === 'string' ? question.lessonId : null,
      topics: Array.isArray(question.topics) ? question.topics.filter((topic) => typeof topic === 'string') : [],
      level: typeof question.level === 'string' ? question.level : null,
      type: typeof question.type === 'string' ? question.type : null,
      markedBy: MARKINGS.includes(question.markedBy) ? question.markedBy : 'self',
      score: question.score,
      answered: Boolean(question.answered),
      spentMs: isTime(question.spentMs) ? question.spentMs : 0,
    })
  }
  return {
    id: raw.id,
    setup: normalSetup(raw.setup),
    startedAt: raw.startedAt,
    endedAt: raw.endedAt,
    endReason: raw.endReason,
    limitMs: isTime(raw.limitMs) ? raw.limitMs : 0,
    usedMs: isTime(raw.usedMs) ? raw.usedMs : 0,
    questions,
    score: tally(questions.map((question) => question.score)),
  }
}

/** Mock data with nothing recorded. */
export function emptyMocks() {
  return { active: null, history: [] }
}

/** Turns anything at all into well-formed mock data. */
export function cleanMocks(raw) {
  const source = isRecord(raw) ? raw : {}
  const history = (Array.isArray(source.history) ? source.history : []).map(cleanReport).filter(Boolean)
  const unique = history.filter((report, index) => history.findIndex((other) => other.id === report.id) === index)
  return { active: cleanSession(source.active), history: unique.sort((a, b) => a.endedAt - b.endedAt).slice(-HISTORY_LIMIT) }
}

/** Goes up whenever the saved shape changes. */
export const MOCK_VERSION = 1

/** A session's setup in a few words: the preset's title, or "Your own" with its topics. */
export function setupTitle(setup, topicTitle = (id) => id) {
  const preset = PRESETS.find((candidate) => candidate.id === setup.preset)
  if (preset) return preset.title
  if (setup.topics.length === 0) return 'Your own: every topic'
  if (setup.topics.length <= 2) return `Your own: ${setup.topics.map(topicTitle).join(' and ')}`
  return `Your own: ${setup.topics.length} topics`
}

/** Why a session ended, in words. */
export const END_REASONS_TEXT = Object.freeze({ finished: 'Finished', time: 'Time ran out', left: 'Ended early' })
