// The shared shape of a sorting visualizer. Each one is a sort from sorts.js
// with its own worked example; the input rules, the ready-made arrangements
// and the trace are the same for all of them.
import { arrange } from './arrangements'
import { randomInteger } from './inputs'
import { sortTrace } from './sorts'

/** The input field for a sort: up to 8 whole numbers from `min` to `max`. */
export function numbersField({ min = 1, max = 99 } = {}) {
  return {
    name: 'numbers',
    label: 'The array',
    kind: 'number-list',
    min,
    max,
    minItems: 1,
    maxItems: 8,
    hint: `From 1 to 8 whole numbers from ${min} to ${max}, separated by commas.`,
  }
}

/** The four arrangements every sort is worth trying, as ready-made inputs. */
export function arrangementPresets({ sorted, duplicates }) {
  return [
    { label: 'Already sorted', input: { numbers: sorted } },
    { label: 'Reversed', input: { numbers: [...sorted].reverse() } },
    { label: 'Almost in order', input: { numbers: [sorted[0], sorted[1], sorted[3], sorted[2], ...sorted.slice(4)] } },
    { label: 'Many duplicates', input: { numbers: duplicates } },
  ]
}

/**
 * A sorting visualizer. `sort` is the id in sorts.js, `example` the worked
 * example the lesson uses, `complexity` how its work and memory grow.
 */
export function sortDefinition({ id, sort, title, example, complexity, min = 1, max = 99, sorted, duplicates }) {
  const field = numbersField({ min, max })
  return {
    id,
    title,
    views: ['bars', 'variables'],
    inputs: [field],
    presets: [{ label: 'The example', input: { numbers: example } }, ...arrangementPresets({ sorted, duplicates })],
    random: () => ({ numbers: arrange('random', randomInteger(3, 8), { min, max }) }),
    arrange: { field: 'numbers', minSize: 2, maxSize: 8 },
    complexity,
    trace: ({ numbers }) => sortTrace(sort, numbers, { largest: max }),
  }
}

/** The values most sorts are tried on: 1 to 99. */
export const SORTED = [12, 25, 31, 47, 58, 64, 79, 93]
export const DUPLICATES = [40, 20, 40, 60, 20, 40, 60, 20]
