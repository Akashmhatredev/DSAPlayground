// Searching on the answer, from the lesson on binary search patterns: the
// whole-number square root of n is the largest x with x × x ≤ n. The answers
// to "is x × x ≤ n?" are yes, yes, …, yes, no, no, …, so binary search can
// find where the yeses stop, without any array to search.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const FIELD = { name: 'n', label: 'The number n', kind: 'number', min: 0, max: 1000, hint: 'A whole number from 0 to 1000.' }

const plural = (count, word) => `${count} ${count === 1 ? word : word === 'try' ? 'tries' : `${word}s`}`

function trace({ n }) {
  const code = `function squareRoot(n) {
  let low = 0
  let high = n
  let answer = 0
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (middle * middle <= n) {
      answer = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}

console.log(squareRoot(${n}))
`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  let looks = 0
  const step = (line, operation, note, variables) => recorder.step({ line, operation, note, variables })
  step(at('console.log(squareRoot('), 'call', `Find the largest whole number whose square is at most ${n}.`, {})
  let low = 0
  let high = n
  let answer = 0
  step(at('let answer = 0'), 'start', `The answer is somewhere from 0 to ${n}: low is 0 and high is ${n}. There is no array; the range of possible answers is what gets halved.`, { low, high, answer })
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    looks += 1
    step(at('const middle ='), 'middle', `Try the middle of ${low} to ${high}: ${middle}. Try ${looks}.`, { low, high, middle, answer })
    const fits = middle * middle <= n
    if (fits) {
      answer = middle
      low = middle + 1
      step(at('low = middle + 1'), 'yes', `${middle} × ${middle} = ${middle * middle}, which is at most ${n}. ${middle} works, and so does every smaller number: remember it and look higher. low moves to ${low}.`, { low, high, middle, answer })
    } else {
      high = middle - 1
      step(at('high = middle - 1'), 'no', `${middle} × ${middle} = ${middle * middle}, more than ${n}. ${middle} is too big, and so is every larger number: look lower. high moves to ${high}.`, { low, high, middle, answer })
    }
  }
  step(at('return answer'), 'return', `low has passed high: the yeses stop at ${answer}. ${answer} × ${answer} = ${answer * answer} is at most ${n}, and ${answer + 1} × ${answer + 1} = ${(answer + 1) ** 2} is not.`, { low, high, answer })
  recorder.step({ line: at('console.log(squareRoot('), operation: 'print', note: `Print the answer, ${answer}.`, variables: { answer }, printed: [String(answer)] })

  return recorder.finish(
    { answer, text: `The whole-number square root of ${n} is ${answer}, found in ${plural(looks, 'try')} out of ${plural(n + 1, 'possible answer')}. Trying them one by one from 0 would take ${plural(answer + 2 > n + 1 ? n + 1 : answer + 2, 'try')}.` },
    { counted: `${plural(looks, 'try')}: each halves the possible answers.` },
  )
}

export default {
  id: 'search-on-answer',
  title: 'Searching on the answer: a whole-number square root',
  views: ['variables'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { n: 40 } },
    { label: 'Zero', input: { n: 0 } },
    { label: 'A perfect square', input: { n: 49 } },
    { label: 'One', input: { n: 1 } },
    { label: 'A thousand', input: { n: 1000 } },
  ],
  random: () => ({ n: randomInteger(0, 1000) }),
  complexity: {
    time: 'Each try halves the possible answers, from 0 to n: about log₂ n tries, instead of up to √n tries counting up from 0.',
    space: 'Four whole numbers, whatever n is.',
  },
  trace,
}
