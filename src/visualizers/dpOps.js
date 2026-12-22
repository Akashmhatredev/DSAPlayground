// Shared by the visualizers of tables of answers (step 14): numbers and lists
// in words, inputs written into the code shown, tables of empty places, and
// the names of the rows and columns of a table built from two words.
import { count, listInWords } from '@/utils/words'
import { randomInteger } from './inputs'

export const plural = count
export const inWords = listInWords

/** A list written as JavaScript: [1, 2, 3]. */
export const listText = (list) => `[${list.join(', ')}]`

/** A grid written as JavaScript: [[1, 2], [3, 4]]. */
export const gridText = (grid) => `[${grid.map((row) => listText(row)).join(', ')}]`

/** A table of `rows` rows of `columns` places, every place empty (null) until it is filled. */
export const emptyTable = (rows, columns) => Array.from({ length: rows }, () => Array(columns).fill(null))

/** A letter as it is drawn in a table: a space is a dot, as in the string view. */
export const drawnLetter = (letter) => (letter === ' ' ? '·' : letter)

/** A letter as it is written in a note. */
export const saidLetter = (letter) => (letter === ' ' ? 'a space' : letter)

/** A word as it is written in a note: in quotation marks, or "the empty word". */
export const saidWord = (word) => (word === '' ? 'the empty word' : `"${word}"`)

/**
 * The names of the rows (or columns) of a table with an empty first row: 0 for
 * no letters yet, then each position with its letter, as the code numbers them.
 */
export const letterNames = (word) => ['0', ...[...word].map((letter, index) => `${index + 1} ${drawnLetter(letter)}`)]

/** A word of `min` to `max` letters, drawn from a few letters so that words share some. */
export function randomWord(min, max, letters = 'ABCDE') {
  const length = randomInteger(min, max)
  return Array.from({ length }, () => letters[randomInteger(0, letters.length - 1)]).join('')
}

/** A list of `min` to `max` items, each made by `make`. */
export const randomList = (min, max, make) => Array.from({ length: randomInteger(min, max) }, make)
