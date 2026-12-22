// Shared pieces of the visualizers for the advanced algorithm patterns:
// stretches of a line (merging them, sweeping meetings) and lists of
// commands (the two trees that answer totals quickly), written into the
// code shown exactly as the learner typed them.
import { count, listInWords } from '@/utils/words'
import { randomInteger } from './inputs'

export const plural = count
export { listInWords }

/** A field of stretches of a line, each a start and an end. */
export function stretchesField({ name, label, hint, min = 0, max = 20, maxItems = 6 }) {
  return { name, label, kind: 'intervals', min, max, minItems: 1, maxItems, hint }
}

/** Stretches as the code writes them: [[1, 3], [2, 6]]. */
export const stretchesText = (stretches) => `[${stretches.map(([start, end]) => `[${start}, ${end}]`).join(', ')}]`

/** A stretch as it is said and printed: 1-3. */
export const stretchName = ([start, end]) => `${start}-${end}`

/** From 1 to `most` stretches at random, on a line from 0 to `max`, short ones more often. */
export function randomStretches(most = 6, max = 20, pick = randomInteger) {
  return Array.from({ length: pick(1, most) }, () => {
    const start = pick(0, max)
    const end = Math.min(max, start + pick(0, pick(0, 1) === 0 ? 4 : 10))
    return [start, end]
  })
}

/** Commands as the code writes them: [['add', 3, 2], ['sum', 4]]. */
export const commandsText = (commands) => `[${commands.map(({ command, args }) => `['${command}', ${args.join(', ')}]`).join(', ')}]`

/** A command as it is typed: add 3 2. */
export const commandName = ({ command, args }) => [command, ...args].join(' ')

/** A list of whole numbers as the code writes it: [5, 3, 8]. */
export const listText = (numbers) => `[${numbers.join(', ')}]`
