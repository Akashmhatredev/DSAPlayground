// Binary digits, written once for the bit manipulation and number theory
// visualizers: a number's digits as text for a note, how many digits a number
// needs, the digit at one place, and the places where two numbers differ.
import { count, listInWords } from '@/utils/words'

export const plural = count
export const listed = listInWords

/** The last `width` binary digits of a whole number, as JavaScript keeps it in 32: binary(12, 8) is '00001100'. */
export function binary(value, width) {
  return (value >>> 0).toString(2).padStart(32, '0').slice(32 - width)
}

/** How many binary digits a whole number from 0 up needs, at least 1: 13 (1101) needs 4. */
export function digitCount(n) {
  let digits = 1
  while (2 ** digits <= n) digits += 1
  return digits
}

/** The binary digit, 0 or 1, of a whole number at a position counted from 0 at the right, as JavaScript keeps it in 32. */
export const digitAt = (value, position) => Math.floor((value >>> 0) / 2 ** position) % 2

/** The positions, from 0 at the right, where two numbers have different digits, within `width`. */
export const differences = (a, b, width) => Array.from({ length: width }, (unused, position) => position).filter((position) => digitAt(a, position) !== digitAt(b, position))

/** The positions, from 0 at the right, where a number has a 1, within `width`. */
export const ones = (value, width) => Array.from({ length: width }, (unused, position) => position).filter((position) => digitAt(value, position) === 1)
