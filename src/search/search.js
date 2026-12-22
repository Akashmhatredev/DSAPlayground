// Searching the course: lessons, the words they teach, and interview questions.
//
// Pure functions. The search page builds the index once from the lesson
// catalog, the glossary and the interview bank, then asks it for each query.
//
// How a query is matched: it is split into words, and every word must be found
// at the start of some word of the entry (so "hash" finds "hashing" and
// "hash table", "sor" finds "sort"). Matches in the title count for more than
// matches in the text, a whole word for more than its start, and the whole
// query found together in the title for most of all. Of two titles that match,
// the one the query covers more of comes first ("binary search" ranks "Binary
// search: halving the search" above "Binary search patterns: first, last and
// where it goes"). Lessons get a small lead over words, and words over
// questions, since a lesson is usually what a search is for.

/** The kinds of result, in the order they are shown. */
export const RESULT_KINDS = Object.freeze([
  Object.freeze({ id: 'lesson', label: 'Lessons' }),
  Object.freeze({ id: 'term', label: 'Words' }),
  Object.freeze({ id: 'question', label: 'Interview questions' }),
])

/** The fewest characters a query needs before anything is searched. */
export const MIN_QUERY = 2

/** Lower case, accents and marks removed, everything that is not a letter or a digit made a space. */
export function normalise(text) {
  return String(text ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

const wordsOf = (text) => (text ? text.split(' ') : [])

/**
 * The search index, from:
 *   lessons    [{ id, title, moduleTitle, summary }]
 *   terms      [{ term, meaning, lessonId, lessonTitle }]
 *   questions  [{ id, question, level, type, topicTitles: [string], lessonTitle }]
 * Each document keeps what the page needs to show it and link to it.
 */
export function buildSearchIndex({ lessons = [], terms = [], questions = [] }) {
  const documents = []
  const add = (kind, item, title, text) => {
    const normalTitle = normalise(title)
    const normalText = normalise(text)
    documents.push({ kind, item, title: normalTitle, titleWords: wordsOf(normalTitle), textWords: wordsOf(normalText) })
  }
  for (const lesson of lessons) add('lesson', lesson, lesson.title, `${lesson.summary ?? ''} ${lesson.moduleTitle ?? ''}`)
  for (const term of terms) add('term', term, term.term, `${term.meaning ?? ''} ${term.lessonTitle ?? ''}`)
  for (const question of questions) add('question', question, question.question, `${(question.topicTitles ?? []).join(' ')} ${question.lessonTitle ?? ''}`)
  return documents
}

const KIND_ORDER = Object.fromEntries(RESULT_KINDS.map((kind, index) => [kind.id, index]))
const KIND_LEAD = { lesson: 4, term: 2, question: 0 }

/** How well one query word matches a list of words: 3 for a whole word, 2 for the start of one, 0 for none. */
function wordScore(word, words) {
  let best = 0
  for (const candidate of words) {
    if (candidate === word) return 3
    if (candidate.startsWith(word)) best = 2
  }
  return best
}

/**
 * The documents that match every word of the query, best first:
 * [{ kind, item, score }]. A query shorter than MIN_QUERY matches nothing.
 */
export function search(index, query, { limit = Infinity } = {}) {
  const normal = normalise(query)
  if (normal.length < MIN_QUERY) return []
  const words = wordsOf(normal)

  const results = []
  for (const document of index) {
    let score = 0
    let matchedAll = true
    for (const word of words) {
      const inTitle = wordScore(word, document.titleWords)
      const inText = wordScore(word, document.textWords)
      if (inTitle === 0 && inText === 0) {
        matchedAll = false
        break
      }
      // A word found in the title counts as a title match; the text only counts where the title has nothing.
      score += Math.max(inTitle * 4, inText)
    }
    if (!matchedAll) continue
    const inTitle = words.filter((word) => wordScore(word, document.titleWords) > 0).length
    if (inTitle > 0) score += Math.round((10 * inTitle) / document.titleWords.length) + KIND_LEAD[document.kind]
    if (document.title === normal) score += 40
    else if (document.title.startsWith(normal)) score += 20
    else if (words.length > 1 && document.title.includes(normal)) score += 12
    results.push({ kind: document.kind, item: document.item, score, title: document.title })
  }

  results.sort((a, b) => b.score - a.score || KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.title.localeCompare(b.title))
  return results.slice(0, limit).map(({ kind, item, score }) => ({ kind, item, score }))
}

/** Results grouped by kind, in the order of RESULT_KINDS, leaving out kinds with none. */
export function groupResults(results) {
  return RESULT_KINDS.map((kind) => ({ ...kind, results: results.filter((result) => result.kind === kind.id) })).filter((group) => group.results.length > 0)
}
