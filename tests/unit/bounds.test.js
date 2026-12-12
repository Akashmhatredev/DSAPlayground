import { describe, expect, it } from 'vitest'
import { BOUNDS, CLAIMS, FUNCTIONS, byId, checkClaim, checkSide, degree, evaluate, firstFailure, tabulate } from '@/utils/bounds'

const f = (id) => byId(FUNCTIONS, id).coefficients
const g = (id) => byId(BOUNDS, id).coefficients

describe('polynomials', () => {
  it('are evaluated from their coefficients, constant first', () => {
    expect(evaluate([5, 3], 5)).toBe(20)
    expect(evaluate([0, 3, 1], 4)).toBe(28)
    expect(evaluate([7], 1000)).toBe(7)
    expect(evaluate([], 9)).toBe(0)
  })

  it('have the degree of their highest power that is really there', () => {
    expect(degree([7])).toBe(0)
    expect(degree([5, 3])).toBe(1)
    expect(degree([0, 3, 1])).toBe(2)
    expect(degree([4, 0, 0])).toBe(0)
    expect(degree([0, 0])).toBe(-1)
  })

  it('match their labels', () => {
    expect([1, 2, 10].map((n) => evaluate(f('three-n-plus-five'), n))).toEqual([8, 11, 35])
    expect([1, 2, 10].map((n) => evaluate(f('n-squared-plus-three-n'), n))).toEqual([4, 10, 130])
    expect([1, 2, 10].map((n) => evaluate(f('two-n-squared-plus-ten'), n))).toEqual([12, 18, 210])
    expect([1, 2, 10].map((n) => evaluate(g('n-squared'), n))).toEqual([1, 4, 100])
  })
})

describe('firstFailure: the first n where a polynomial is below zero', () => {
  it('is null for one that is never below zero', () => {
    expect(firstFailure([1, 1], 1)).toBeNull()
    expect(firstFailure([0], 1)).toBeNull()
    expect(firstFailure([], 1)).toBeNull()
    // n² − 4n + 4 touches zero at n = 2 and is never under it.
    expect(firstFailure([4, -4, 1], 1)).toBeNull()
  })

  it('finds a failure at the starting point itself', () => {
    // n − 5 is below zero until n = 5.
    expect(firstFailure([-5, 1], 1)).toBe(1)
    expect(firstFailure([-5, 1], 4)).toBe(4)
  })

  it('is null from the first n at which it holds for good', () => {
    expect(firstFailure([-5, 1], 5)).toBeNull()
    expect(firstFailure([-5, 1], 6)).toBeNull()
  })

  it('finds a failure that only comes later', () => {
    // 20 − n is fine until n = 20 and below zero from 21.
    expect(firstFailure([20, -1], 1)).toBe(21)
    // −n² + 10n + 5 is positive up to 10 and negative from 11.
    expect(firstFailure([5, 10, -1], 1)).toBe(11)
  })

  it('finds a dip between two stretches where it holds', () => {
    // (n − 3)(n − 6) = n² − 9n + 18 is below zero only at 4 and 5.
    expect(firstFailure([18, -9, 1], 1)).toBe(4)
    expect(firstFailure([18, -9, 1], 5)).toBe(5)
    expect(firstFailure([18, -9, 1], 6)).toBeNull()
  })

  it('answers at once for a starting point far beyond every root', () => {
    expect(firstFailure([-5, 1], 1_000_000)).toBeNull()
    expect(firstFailure([20, -1], 1_000_000)).toBe(1_000_000)
  })
})

describe('checkSide', () => {
  const upper = (settings) => checkSide({ side: 'upper', ...settings })
  const lower = (settings) => checkSide({ side: 'lower', ...settings })

  it('holds for 3n + 5 under 4 × n from n = 5, and says so', () => {
    expect(upper({ f: f('three-n-plus-five'), g: g('n'), constant: 4, start: 5 })).toEqual({ holds: true, breaksAt: null, advice: null, holdsFrom: 5 })
  })

  it('breaks one step before, names the place, and says where it would hold from', () => {
    expect(upper({ f: f('three-n-plus-five'), g: g('n'), constant: 4, start: 4 })).toEqual({
      holds: false,
      breaksAt: { n: 4, f: 17, bound: 16 },
      advice: 'start-later',
      holdsFrom: 5,
    })
  })

  it('reports the first break, not a later one', () => {
    expect(upper({ f: f('three-n-plus-five'), g: g('n'), constant: 4, start: 1 }).breaksAt).toEqual({ n: 1, f: 8, bound: 4 })
  })

  it('asks for a bigger constant when no starting point can help', () => {
    // 3n + 5 is above 3 × n for ever.
    const verdict = upper({ f: f('three-n-plus-five'), g: g('n'), constant: 3, start: 20 })

    expect(verdict.holds).toBe(false)
    expect(verdict.advice).toBe('constant')
    expect(verdict.holdsFrom).toBeNull()
  })

  it('says it is impossible when the function grows faster than the bound', () => {
    const verdict = upper({ f: f('n-squared-plus-three-n'), g: g('n'), constant: 10, start: 1 })

    expect(verdict.holds).toBe(false)
    expect(verdict.advice).toBe('impossible')
    // It holds at first, with so big a constant, and breaks later.
    expect(verdict.breaksAt).toEqual({ n: 8, f: 88, bound: 80 })
  })

  it('accepts a loose ceiling: 3n + 5 under 1 × n² once n is large enough', () => {
    expect(upper({ f: f('three-n-plus-five'), g: g('n-squared'), constant: 1, start: 5 }).holds).toBe(true)
    expect(upper({ f: f('three-n-plus-five'), g: g('n-squared'), constant: 1, start: 1 })).toMatchObject({ holds: false, advice: 'start-later', holdsFrom: 5 })
  })

  it('never lets a constant step count through a ceiling that is at least as high', () => {
    expect(upper({ f: f('seven'), g: g('one'), constant: 7, start: 1 }).holds).toBe(true)
    expect(upper({ f: f('seven'), g: g('one'), constant: 6, start: 1 })).toMatchObject({ holds: false, advice: 'constant' })
  })

  it('holds for 3n + 5 over 3 × n from the very start', () => {
    expect(lower({ f: f('three-n-plus-five'), g: g('n'), constant: 3, start: 1 }).holds).toBe(true)
  })

  it('asks for a smaller constant when the floor is too high for ever', () => {
    expect(lower({ f: f('three-n-plus-five'), g: g('n'), constant: 4, start: 6 })).toMatchObject({
      holds: false,
      breaksAt: { n: 6, f: 23, bound: 24 },
      advice: 'constant',
    })
  })

  it('says a floor is impossible when the bound grows faster than the function', () => {
    expect(lower({ f: f('three-n-plus-five'), g: g('n-squared'), constant: 1, start: 1 })).toMatchObject({ holds: false, advice: 'impossible' })
  })

  it('treats touching the bound as holding', () => {
    // At n = 5, 3n + 5 and 4 × n are both 20.
    expect(upper({ f: f('three-n-plus-five'), g: g('n'), constant: 4, start: 5 }).holds).toBe(true)
    expect(lower({ f: f('two-n'), g: g('n'), constant: 2, start: 1 }).holds).toBe(true)
  })
})

describe('checkClaim', () => {
  const claim = (settings) => checkClaim({ lowerConstant: 1, ...settings })

  it('checks only the ceiling for Big O and only the floor for Big Omega', () => {
    expect(claim({ f: f('three-n-plus-five'), g: g('n'), claim: 'upper', constant: 4, start: 5 }).sides.map((side) => side.side)).toEqual(['upper'])
    expect(claim({ f: f('three-n-plus-five'), g: g('n'), claim: 'lower', constant: 3, start: 1 }).sides.map((side) => side.side)).toEqual(['lower'])
  })

  it('needs both sides for Big Theta, each with its own constant', () => {
    const verdict = claim({ f: f('three-n-plus-five'), g: g('n'), claim: 'tight', constant: 4, lowerConstant: 3, start: 5 })

    expect(verdict.holds).toBe(true)
    expect(verdict.sides.map((side) => [side.side, side.constant, side.holds])).toEqual([
      ['lower', 3, true],
      ['upper', 4, true],
    ])
  })

  it('fails Big Theta when only one side holds, and says which', () => {
    const verdict = claim({ f: f('three-n-plus-five'), g: g('n-squared'), claim: 'tight', constant: 1, lowerConstant: 1, start: 5 })

    expect(verdict.holds).toBe(false)
    expect(verdict.sides.map((side) => [side.side, side.holds, side.advice])).toEqual([
      ['lower', false, 'impossible'],
      ['upper', true, null],
    ])
  })

  it('agrees with checking every n one at a time, for every setting the explorer offers', () => {
    // No verdict here can change after n = 40: with these coefficients and constants every root lies below 25.
    const FAR = 400
    let checked = 0

    for (const fn of FUNCTIONS) {
      for (const bound of BOUNDS) {
        for (const kind of CLAIMS.map((entry) => entry.id)) {
          for (let constant = 1; constant <= 10; constant += 1) {
            for (const lowerConstant of [1, 2, 3, 5, 10]) {
              for (const start of [1, 2, 3, 5, 8, 13, 20]) {
                const settings = { f: fn.coefficients, g: bound.coefficients, claim: kind, constant, lowerConstant, start }
                let holds = true
                for (let n = start; n <= FAR && holds; n += 1) {
                  const value = evaluate(fn.coefficients, n)
                  const ceiling = constant * evaluate(bound.coefficients, n)
                  const floor = (kind === 'tight' ? lowerConstant : constant) * evaluate(bound.coefficients, n)
                  if (kind !== 'lower' && value > ceiling) holds = false
                  if (kind !== 'upper' && value < floor) holds = false
                }

                expect(checkClaim(settings).holds, JSON.stringify({ f: fn.label, g: bound.label, kind, constant, lowerConstant, start })).toBe(holds)
                checked += 1
              }
            }
          }
        }
      }
    }
    expect(checked).toBe(5 * 3 * 3 * 10 * 5 * 7)
  })

  it('gives advice that really works', () => {
    for (const fn of FUNCTIONS) {
      for (const bound of BOUNDS) {
        for (const side of ['upper', 'lower']) {
          for (let constant = 1; constant <= 10; constant += 1) {
            const settings = { f: fn.coefficients, g: bound.coefficients, constant, side }
            const verdict = checkSide({ ...settings, start: 1 })
            const where = JSON.stringify({ f: fn.label, g: bound.label, side, constant })

            if (verdict.advice === 'start-later') {
              expect(checkSide({ ...settings, start: verdict.holdsFrom }).holds, where).toBe(true)
              expect(checkSide({ ...settings, start: verdict.holdsFrom - 1 }).holds, where).toBe(false)
            }
            if (verdict.advice === 'impossible') {
              // No constant, however generous, and no starting point rescues it.
              for (const other of [1, 10, 1000]) expect(checkSide({ ...settings, constant: other, start: 5000 }).holds, where).toBe(false)
            }
            if (verdict.advice === 'constant') {
              const better = side === 'upper' ? 1000 : 1
              expect(checkSide({ ...settings, constant: better, start: 50 }).holds, where).toBe(true)
            }
          }
        }
      }
    }
  })
})

describe('tabulate', () => {
  it('lists the function and its bounds for each n from 1', () => {
    expect(tabulate({ f: f('three-n-plus-five'), g: g('n'), claim: 'tight', constant: 4, lowerConstant: 3, upTo: 3 })).toEqual([
      { n: 1, f: 8, upper: 4, lower: 3 },
      { n: 2, f: 11, upper: 8, lower: 6 },
      { n: 3, f: 14, upper: 12, lower: 9 },
    ])
  })

  it('leaves out the side a claim does not have', () => {
    expect(tabulate({ f: f('seven'), g: g('one'), claim: 'upper', constant: 9, upTo: 1 })).toEqual([{ n: 1, f: 7, upper: 9 }])
    expect(tabulate({ f: f('seven'), g: g('one'), claim: 'lower', constant: 2, upTo: 1 })).toEqual([{ n: 1, f: 7, lower: 2 }])
  })
})

describe('the three claims', () => {
  it('are Big O, Big Omega and Big Theta, each with the everyday promise it resembles', () => {
    expect(CLAIMS.map((claim) => [claim.id, claim.name, claim.symbol, claim.words])).toEqual([
      ['upper', 'Big O', 'O', 'at most'],
      ['lower', 'Big Omega', 'Ω', 'at least'],
      ['tight', 'Big Theta', 'Θ', 'between'],
    ])
    for (const claim of CLAIMS) expect(claim.promise).toContain(claim.words)
  })
})
