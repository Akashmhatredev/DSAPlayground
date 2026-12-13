// The numbers behind the step counter. Pure functions: the component only
// draws what these return.
import { GROWTH_RATES, formatCount } from '@/utils/growth'
import { COUNTING_IDS, COUNTING_PROGRAMS, countingProgram, sampleSizes } from '../counting'

/**
 * The settings the counter starts from. `programs` limits which code the
 * learner may choose. `names` says whether to name the growth rate of the
 * code: a lesson that comes before growth rates are taught turns it off.
 */
export const COUNTER_DEFAULTS = Object.freeze({ program: 'loop', size: 5, programs: COUNTING_IDS, names: true })

/** Why a lesson's settings are not valid, or null when they are. */
export function counterProblem(settings) {
  const { program, size, programs, names } = { ...COUNTER_DEFAULTS, ...settings }
  const unknown = Object.keys(settings ?? {}).find((name) => !(name in COUNTER_DEFAULTS))
  if (unknown) return `"${unknown}" is not a setting of this explorer`
  if (!Array.isArray(programs) || programs.length === 0) return '"programs" must name at least one piece of code'
  const stranger = programs.find((id) => !COUNTING_IDS.includes(id))
  if (stranger) return `"${stranger}" is not one of the counter's programs`
  if (!programs.includes(program)) return `"program" must be one of the programs offered: ${programs.join(', ')}`

  const { min, max } = countingProgram(program).sizes
  if (!Number.isInteger(size) || size < min || size > max) return `"size" must be a whole number from ${min} to ${max} for "${program}"`
  if (typeof names !== 'boolean') return '"names" must be true or false'
  return null
}

/** The programs a learner may choose from, in their usual order. */
export function offered(programs) {
  return COUNTING_PROGRAMS.filter((program) => programs.includes(program.id))
}

/** A size brought inside the limits of a program. */
export function fitSize(program, size) {
  return Math.min(program.sizes.max, Math.max(program.sizes.min, Math.round(size)))
}

/**
 * Everything the counter shows for one program and one size.
 *
 * `counted` comes from running the code. `formula` is the short way of
 * working the same number out. They are kept apart on purpose, and `agrees`
 * says whether they came to the same thing.
 */
export function countRun(program, size) {
  const counted = program.count(size)
  const formula = program.formula.value(size)
  const growth = GROWTH_RATES.find((rate) => rate.id === program.growth)

  // One real run for each size on the chart.
  const sizes = sampleSizes(size, 48, program.sizes.min)
  const measured = sizes.map((n) => ({ x: n, y: program.count(n) }))
  const expected = sizes.map((n) => ({ x: n, y: program.formula.value(n) }))

  return {
    counted,
    formula,
    agrees: counted === formula,
    growth,
    canStep: size <= program.sizes.traceMax,
    yMax: Math.max(1, ...measured.map((point) => point.y)),
    xDomain: [program.sizes.min, Math.max(size, program.sizes.min + 1)],
    series: [
      { id: 'formula', label: `The formula: ${program.formula.text}`, short: 'formula', color: '--chart-1', points: expected },
      { id: 'counted', label: 'Counted by running the code', short: 'counted', color: '--chart-2', kind: 'dots', points: measured },
    ],
    rows: sizes.map((n, index) => ({ n, counted: formatCount(measured[index].y), formula: formatCount(expected[index].y) })),
  }
}

/** The chart in words, for someone who cannot see it. */
export function describeCount(program, size, run) {
  return (
    `Steps counted by running “${program.label}” for input sizes from ${program.sizes.min} to ${size}, ` +
    `as dots, with the formula ${program.formula.text} as a line through them. ` +
    `For ${size} the code took ${formatCount(run.counted)} steps and the formula gives ${formatCount(run.formula)}.`
  )
}
