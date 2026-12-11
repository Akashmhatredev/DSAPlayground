// Small helpers for writing numbers and lists as plain English.

/** A number with its noun: count(1, 'lesson') is "1 lesson", count(3, 'lesson') is "3 lessons". */
export function count(number, singular, plural = `${singular}s`) {
  return `${number} ${number === 1 ? singular : plural}`
}

/** A list as it is said aloud: "a", "a and b", "a, b and c". */
export function listInWords(items) {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`
}
