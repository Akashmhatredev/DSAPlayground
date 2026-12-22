// The sieve of Eratosthenes, from the lesson on number theory: write down
// every number up to n, then for each prime p cross out its multiples from
// p × p on. Once p × p is past n, every number left is prime.
import { listed, plural } from '../bitsOps'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const N = { name: 'n', label: 'n', kind: 'number', min: 2, max: 40, hint: 'A whole number from 2 to 40: the primes up to n are found.' }

function trace({ n }) {
  const code = `function sieve(n) {
  const isPrime = []
  for (let i = 0; i <= n; i++) {
    isPrime.push(i >= 2)
  }
  for (let p = 2; p * p <= n; p++) {
    if (isPrime[p]) {
      for (let m = p * p; m <= n; m += p) {
        isPrime[m] = false
      }
    }
  }
  const primes = []
  for (let i = 2; i <= n; i++) {
    if (isPrime[i]) {
      primes.push(i)
    }
  }
  return primes
}

console.log(sieve(${n}).join(' '))`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const numbers = Array.from({ length: n + 1 }, (unused, index) => index)
  const isPrime = numbers.map((i) => i >= 2)
  const printed = []
  // The primes found so far, while crossing out; every prime, once the crossing out is over.
  const known = []
  const step = (line, operation, note, { p = null, changed = [], variables = {} } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      array: {
        name: 'the numbers 0 to n',
        items: numbers,
        changed,
        active: p === null ? [] : [p],
        done: known,
        discarded: numbers.filter((i) => !isPrime[i] && !changed.includes(i)),
        pointers: p === null ? {} : { p },
      },
      printed: [...printed],
    })

  step(at('isPrime.push(i >= 2)'), 'start', `Write down every number from 0 to ${n}. 0 and 1 are not prime; every number from 2 on might be, until it is crossed out.`, { variables: { n } })
  let crossings = 0
  // How many primes crossed out each number, to find one crossed out twice.
  const crossedBy = new Map()
  let p = 2
  for (; p * p <= n; p++) {
    if (!isPrime[p]) {
      step(at('if (isPrime[p])'), 'skip', `${p} is crossed out already: it is a multiple of a smaller prime, and its own multiples were crossed out with that prime's. Skip it.`, { p, variables: { n, p } })
      continue
    }
    known.push(p)
    const crossed = []
    const already = []
    for (let m = p * p; m <= n; m += p) {
      if (isPrime[m]) crossed.push(m)
      else already.push(m)
      isPrime[m] = false
      crossings += 1
      crossedBy.set(m, (crossedBy.get(m) ?? 0) + 1)
    }
    const start = p === 2 ? 'Start at 2 × 2 = 4, as 2 itself stays.' : `Start at ${p} × ${p} = ${p * p}: every smaller multiple of ${p} has a smaller prime factor too, and is crossed out already.`
    const twice = already.length ? ` ${listed(already.map(String))} ${already.length === 1 ? 'was' : 'were'} crossed out already.` : ''
    step(
      at('isPrime[m] = false'),
      'cross out',
      `${p} is not crossed out, so ${p} is prime. Cross out its multiples from ${p * p} on: ${listed([...crossed, ...already].sort((x, y) => x - y).map(String))}. ${start}${twice}`,
      { p, changed: crossed, variables: { n, p } },
    )
  }
  const primes = numbers.filter((i) => isPrime[i])
  const largest = p - 1
  step(
    at('for (let p = 2; p * p <= n; p++)'),
    'stop',
    p === 2
      ? `p is 2, and 2 × 2 = 4 is past ${n}: there is nothing to cross out, so stop.`
      : `p is ${p}, and ${p} × ${p} = ${p * p} is past ${n}: stop. A number up to ${n} that is not prime has a prime factor no bigger than ${largest}, so it is crossed out already.`,
    { variables: { n, p } },
  )
  known.splice(0, known.length, ...primes)
  step(at('primes.push(i)'), 'collect', `Every number not crossed out is prime. Collect them: ${listed(primes.map(String))}.`, { variables: { n, primes } })
  printed.push(primes.join(' '))
  step(at(`console.log(sieve(${n}).join(' '))`), 'print', `Print the ${primes.length === 1 ? 'only prime' : `${primes.length} primes`} up to ${n}.`, { variables: { n, primes } })

  const twiceOver = [...crossedBy.entries()].filter(([, times]) => times > 1).map(([m]) => m)
  return recorder.finish(
    { answer: primes, text: `The ${primes.length === 1 ? 'only prime' : 'primes'} up to ${n} ${primes.length === 1 ? 'is' : 'are'} ${listed(primes.map(String))}.` },
    {
      counted:
        crossings === 0
          ? `No crossing out: ${n === 2 ? '2 is the only number to look at' : 'every number from 2 to 3 is prime'}.`
          : `${plural(crossings, 'crossing out', 'crossings out')}, for the ${plural(n - 1 - primes.length, 'number')} from 2 to ${n} that are not prime${twiceOver.length ? `: ${plural(twiceOver.length, 'number')}, such as ${Math.min(...twiceOver)}, ${twiceOver.length === 1 ? 'was' : 'were'} crossed out by more than one prime` : ''}.`,
    },
  )
}

export default {
  id: 'sieve',
  title: 'The sieve of Eratosthenes: cross out the multiples',
  views: ['array', 'variables'],
  inputs: [N],
  presets: [
    { label: 'The example: up to 30', input: { n: 30 } },
    { label: 'The smallest: up to 2', input: { n: 2 } },
    { label: 'The largest: up to 40', input: { n: 40 } },
    { label: 'A square: up to 25', input: { n: 25 } },
    { label: 'Just past a square: up to 10', input: { n: 10 } },
  ],
  random: () => ({ n: randomInteger(2, 40) }),
  complexity: {
    time: 'Each prime p up to √n crosses out about n ÷ p numbers, and those add up to about n × log log n: barely more than one look at each number.',
    space: 'One true or false for every number from 0 to n.',
  },
  trace,
}
