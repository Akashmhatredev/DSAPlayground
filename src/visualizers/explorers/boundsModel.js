// The numbers and the words behind the bounds explorer. Pure functions: the
// component only draws what these return. The deciding itself is in
// src/utils/bounds.js.
import { BOUNDS, CLAIMS, FUNCTIONS, byId, checkClaim, tabulate } from '@/utils/bounds'

export const CONSTANT_MAX = 10
export const START_MAX = 20
const CLAIM_IDS = CLAIMS.map((claim) => claim.id)

/**
 * The settings the explorer starts from. `claims` limits which of the three
 * claims the learner may choose: a lesson that has only taught Big O offers
 * only that one.
 */
export const BOUNDS_DEFAULTS = Object.freeze({
  f: 'three-n-plus-five',
  g: 'n',
  claim: 'upper',
  constant: 4,
  lowerConstant: 3,
  start: 5,
  claims: CLAIM_IDS,
})

const wholeFrom1 = (value, max) => Number.isInteger(value) && value >= 1 && value <= max

/** Why a lesson's settings are not valid, or null when they are. */
export function boundsProblem(settings) {
  const merged = { ...BOUNDS_DEFAULTS, ...settings }
  const unknown = Object.keys(settings ?? {}).find((name) => !(name in BOUNDS_DEFAULTS))
  if (unknown) return `"${unknown}" is not a setting of this explorer`
  if (!byId(FUNCTIONS, merged.f)) return `"${merged.f}" is not one of the functions`
  if (!byId(BOUNDS, merged.g)) return `"${merged.g}" is not one of the bounds`
  if (!Array.isArray(merged.claims) || merged.claims.length === 0) return '"claims" must name at least one claim'
  const stranger = merged.claims.find((id) => !CLAIM_IDS.includes(id))
  if (stranger) return `"${stranger}" is not a claim`
  if (!merged.claims.includes(merged.claim)) return `"claim" must be one of the claims offered: ${merged.claims.join(', ')}`
  if (!wholeFrom1(merged.constant, CONSTANT_MAX)) return `"constant" must be a whole number from 1 to ${CONSTANT_MAX}`
  if (!wholeFrom1(merged.lowerConstant, CONSTANT_MAX)) return `"lowerConstant" must be a whole number from 1 to ${CONSTANT_MAX}`
  if (!wholeFrom1(merged.start, START_MAX)) return `"start" must be a whole number from 1 to ${START_MAX}`
  return null
}

const number = (value) => value.toLocaleString('en-US')
const multiple = (constant, g) => `${constant} × ${g.label}`

/** The claim written out: "3n + 5 is O(n)", and what that promises in plain words. */
export function statement({ f, g, claim, constant, lowerConstant, start }) {
  const { symbol, name } = byId(CLAIMS, claim)
  const from = `from n = ${start} on`
  const meaning = {
    upper: `${from}, ${f.label} is never more than ${multiple(constant, g)}`,
    lower: `${from}, ${f.label} is never less than ${multiple(constant, g)}`,
    tight: `${from}, ${f.label} stays between ${multiple(lowerConstant, g)} and ${multiple(constant, g)}`,
  }[claim]

  return { short: `${f.label} is ${symbol}(${g.label})`, name, meaning }
}

const sideWords = { upper: 'more than', lower: 'less than' }

/** One side of the verdict, as sentences: what went wrong and what would fix it. */
function explainSide(side, { f, g, start }) {
  const bound = multiple(side.constant, g)
  if (side.holds) return null

  const { n, f: value, bound: limit } = side.breaksAt
  const broken = `At n = ${n}, ${f.label} is ${number(value)}, which is ${sideWords[side.side]} ${bound} = ${number(limit)}.`

  const fix = {
    'start-later':
      side.holdsFrom > start
        ? `It does hold from n = ${side.holdsFrom} on. Move the starting point there.`
        : `It does hold from n = ${side.holdsFrom} on.`,
    constant:
      side.side === 'upper'
        ? `No starting point rescues it with this constant: ${f.label} keeps ahead of ${bound} for ever. Try a bigger constant.`
        : `No starting point rescues it with this constant: ${bound} keeps ahead of ${f.label} for ever. Try a smaller constant.`,
    impossible:
      side.side === 'upper'
        ? `No constant can make this true. ${f.label} grows faster than ${g.label}, so it overtakes any multiple of it in the end.`
        : `No constant can make this true. ${g.label} grows faster than ${f.label}, so any multiple of it gets ahead in the end.`,
  }[side.advice]

  return { broken, fix }
}

/**
 * Everything the explorer shows for one group of settings: the claim in
 * words, the exact verdict, the lines to draw and the table behind them.
 */
export function boundsView(settings) {
  const f = byId(FUNCTIONS, settings.f)
  const g = byId(BOUNDS, settings.g)
  const { claim, constant, lowerConstant, start } = settings
  const upTo = Math.min(30, Math.max(20, start + 10))

  const verdict = checkClaim({ f: f.coefficients, g: g.coefficients, claim, constant, lowerConstant, start })
  const rows = tabulate({ f: f.coefficients, g: g.coefficients, claim, constant, lowerConstant, upTo })
  const said = statement({ f, g, claim, constant, lowerConstant, start })

  const inside = (row) => (row.upper === undefined || row.f <= row.upper) && (row.lower === undefined || row.f >= row.lower)
  const lowerLabel = multiple(claim === 'tight' ? lowerConstant : constant, g)

  const series = [{ id: 'f', label: `The method: ${f.label}`, short: f.label, color: '--chart-1', points: rows.map((row) => ({ x: row.n, y: row.f })) }]
  if (claim !== 'lower') {
    series.push({ id: 'upper', label: `The ceiling: ${multiple(constant, g)}`, short: 'ceiling', color: '--chart-2', points: rows.map((row) => ({ x: row.n, y: row.upper })) })
  }
  if (claim !== 'upper') {
    series.push({ id: 'lower', label: `The floor: ${lowerLabel}`, short: 'floor', color: '--chart-3', points: rows.map((row) => ({ x: row.n, y: row.lower })) })
  }

  return {
    f,
    g,
    upTo,
    statement: said,
    holds: verdict.holds,
    // For a claim that holds, one sentence. For one that fails, what broke and what would mend it.
    summary: verdict.holds
      ? `Yes. ${said.meaning[0].toUpperCase()}${said.meaning.slice(1)}, however large n gets.`
      : `No. This does not hold from n = ${start} on.`,
    problems: verdict.sides.map((side) => explainSide(side, { f, g, start })).filter(Boolean),
    series,
    yMax: Math.max(1, ...rows.flatMap((row) => [row.f, row.upper ?? 0, row.lower ?? 0])),
    columns: [
      { id: 'f', label: f.label },
      ...(claim !== 'upper' ? [{ id: 'lower', label: `Floor: ${lowerLabel}` }] : []),
      ...(claim !== 'lower' ? [{ id: 'upper', label: `Ceiling: ${multiple(constant, g)}` }] : []),
    ],
    rows: rows.map((row) => ({
      n: row.n,
      f: number(row.f),
      lower: row.lower === undefined ? null : number(row.lower),
      upper: row.upper === undefined ? null : number(row.upper),
      counts: row.n >= start,
      inside: inside(row),
    })),
  }
}

/** The chart in words, for someone who cannot see it. */
export function describeBounds(settings, view) {
  const lines = view.series.map((entry) => entry.label).join('; ')
  return `${lines}, for n from 1 to ${view.upTo}, with the part from the starting point n = ${settings.start} shaded. ${view.summary} ${view.problems.map((problem) => problem.broken).join(' ')}`
}
