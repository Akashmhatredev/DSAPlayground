// The jump game, from its lesson: from position i you may jump forward up to
// jumps[i] places. Can you get from position 0 to the last position? Walk
// along keeping farthest, the farthest place reachable so far. Every position
// up to farthest can be reached, which stays true each time round the loop;
// a position past farthest can never be reached, so the answer is false.
import { count } from '@/utils/words'
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const JUMPS = { name: 'jumps', label: 'The jumps', kind: 'number-list', min: 0, max: 4, minItems: 1, maxItems: 8, hint: 'From 1 to 8 whole numbers from 0 to 4, separated by commas. From position i you may jump forward up to that many places.' }

function trace({ jumps }) {
  const call = `console.log(canReachEnd([${jumps.join(', ')}]))`
  const code = `function canReachEnd(jumps) {
  let farthest = 0
  for (let i = 0; i < jumps.length; i++) {
    if (i > farthest) {
      return false
    }
    farthest = Math.max(farthest, i + jumps[i])
  }
  return true
}

${call}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const last = jumps.length - 1
  const printed = []
  let farthest = 0
  let raises = 0
  let looked = 0
  const step = (line, operation, note, variables, { i = null, state = 'active', stuck = false } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables,
      array: {
        name: 'jumps',
        items: jumps,
        [state]: i === null || i > last ? [] : [i],
        discarded: stuck ? jumps.map((unused, index) => index).filter((index) => index > farthest) : [],
        pointers: i === null ? {} : { i },
        window: { from: 0, to: Math.min(farthest, last), label: 'can reach' },
      },
      printed: [...printed],
    })

  step(at(call), 'call', jumps.length === 1 ? 'One position, 0, which is also the last. You start there already.' : `${jumps.length} positions, 0 to ${last}. Can you jump from position 0 to position ${last}?`, {})
  step(at('let farthest = 0'), 'start', 'You start at position 0, so it can be reached: farthest is 0.', { farthest })

  let answer = true
  for (let i = 0; i < jumps.length; i++) {
    looked += 1
    if (i > farthest) {
      step(at('if (i > farthest)'), 'check', `Position ${i} is past farthest, ${farthest}: no jump from any position before it gets this far.`, { farthest, i }, { i, state: 'discarded', stuck: true })
      answer = false
      step(at('return false'), 'return', i === last ? `Give back false: position ${i}, the last one, can never be reached.` : `Give back false: positions ${i} to ${last} can never be reached, and that includes the last one.`, { farthest, i }, { i, state: 'discarded', stuck: true })
      break
    }
    step(
      at('if (i > farthest)'),
      'check',
      i === 0
        ? 'Position 0 is not past farthest, 0. Every position from 0 to farthest can be reached, and each turn of the loop keeps that true.'
        : `Position ${i} is not past farthest, ${farthest}: it can be reached.`,
      { farthest, i },
      { i },
    )
    const reach = i + jumps[i]
    const before = farthest
    farthest = Math.max(farthest, reach)
    if (farthest > before) raises += 1
    step(
      at('farthest = Math.max(farthest, i + jumps[i])'),
      farthest > before ? 'farther' : 'no farther',
      jumps[i] === 0
        ? `From position ${i} you cannot jump at all: 0 places. farthest stays ${farthest}.`
        : farthest > before
          ? `From position ${i} you can jump up to ${count(jumps[i], 'place')}, to ${i} + ${jumps[i]} = ${reach}. That is past ${before}: farthest becomes ${farthest}.`
          : `From position ${i} you can jump up to ${count(jumps[i], 'place')}, to ${i} + ${jumps[i]} = ${reach}. That is not past ${before}: farthest stays ${farthest}.`,
      { farthest, i, reach },
      { i, state: 'changed' },
    )
  }
  if (answer) {
    step(at('return true'), 'return', `Every position has been reached, the last one, ${last}, too. Give back true.`, { farthest })
  }
  printed.push(String(answer))
  step(at(call), 'print', `Print ${answer}.`, {}, { stuck: !answer })

  return recorder.finish(
    {
      answer,
      text: answer
        ? jumps.length === 1
          ? 'The answer is true: with one position, you start on the last one.'
          : `The answer is true: the last position, ${last}, can be reached from position 0.`
        : `The answer is false: nothing gets past position ${farthest}, so the last position, ${last}, cannot be reached.`,
    },
    { counted: `${count(looked, 'position')} looked at, and farthest moved forward ${count(raises, 'time')}.` },
  )
}

export default {
  id: 'jump-game',
  title: 'The jump game: keep the farthest place you can reach',
  views: ['array', 'variables'],
  inputs: [JUMPS],
  presets: [
    { label: 'The example', input: { jumps: [2, 3, 1, 1, 4] } },
    { label: 'Stuck at a 0', input: { jumps: [3, 2, 1, 0, 4] } },
    { label: 'A single position', input: { jumps: [0] } },
    { label: 'A 0 at the start', input: { jumps: [0, 2, 3] } },
    { label: 'A 0 you can jump over', input: { jumps: [2, 0, 1, 0] } },
    { label: 'One step at a time', input: { jumps: [1, 1, 1, 1, 1, 1, 1, 0] } },
  ],
  random: () => ({ jumps: Array.from({ length: randomInteger(1, 8) }, () => (Math.random() < 0.25 ? 0 : randomInteger(0, 4))) }),
  complexity: {
    time: 'One look at each position, and the walk stops early at a position nobody can reach: the work grows in step with the length of the list.',
    space: 'Two numbers, farthest and i, however long the list is.',
  },
  trace,
}
