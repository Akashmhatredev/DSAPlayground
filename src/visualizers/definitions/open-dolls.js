// Opening nesting dolls: a function that calls itself, from the first
// recursion lesson. Each call opens one doll and calls itself for the smaller
// doll inside; the smallest doll is solid, and that is where the calls stop.
// After a smaller doll is dealt with, the call that opened it carries on and
// closes it, so the closing happens in the opposite order to the opening.
import { randomInteger } from '../inputs'
import { createCallTracker } from '../recursion'
import { createRecorder } from '../trace'

const FIELD = {
  name: 'size',
  label: 'Number of dolls',
  kind: 'number',
  min: 1,
  max: 7,
  hint: 'From 1 to 7 dolls. Each one adds a call to follow.',
}

const LINE = { start: 1, check: 2, solid: 3, stop: 4, open: 6, call: 7, close: 8, end: 9, first: 11 }

function trace({ size }) {
  const code = `function openDoll(size) {
  if (size === 1) {
    console.log('Doll 1 is solid. Nothing inside.')
    return
  }
  console.log(\`Opening doll \${size}\`)
  openDoll(size - 1)
  console.log(\`Closing doll \${size}\`)
}

openDoll(${size})
`
  const recorder = createRecorder({ code })
  const calls = createCallTracker()
  const printed = []
  const step = (line, operation, note) => recorder.step({ line, operation, note, ...calls.snapshot(), printed })

  function openDoll(doll, from) {
    const id = calls.call('openDoll', { size: doll })
    step(
      from,
      'call',
      from === LINE.first
        ? `The program calls openDoll(${doll}). A call starts, with size set to ${doll}.`
        : `openDoll(${doll + 1}) calls openDoll(${doll}): the same function, for the doll inside. openDoll(${doll + 1}) waits on line 7 until it finishes.`,
    )

    const solid = doll === 1
    step(LINE.check, 'compare', `Is size 1? ${solid ? 'Yes: this is the smallest doll, so this call does not call again.' : `No, size is ${doll}, so there is a smaller doll inside.`}`)

    if (solid) {
      printed.push('Doll 1 is solid. Nothing inside.')
      step(LINE.solid, 'print', 'Print that doll 1 is solid.')
      calls.returning(id)
      step(LINE.stop, 'return', size === 1 ? 'return ends openDoll(1).' : 'return ends openDoll(1). It is the first call to finish, although it started last.')
      calls.leave(id)
      return
    }

    printed.push(`Opening doll ${doll}`)
    step(LINE.open, 'print', `Print "Opening doll ${doll}".`)
    openDoll(doll - 1, LINE.call)

    printed.push(`Closing doll ${doll}`)
    step(LINE.close, 'print', `openDoll(${doll - 1}) has finished, so openDoll(${doll}) carries on from where it waited: print "Closing doll ${doll}".`)
    calls.returning(id)
    step(LINE.end, 'return', `openDoll(${doll}) has reached its last line and finishes.${doll === size ? '' : ` openDoll(${doll + 1}) carries on.`}`)
    calls.leave(id)
  }

  openDoll(size, LINE.first)
  step(LINE.first, 'end', `Every call has finished: ${size === 1 ? 'the one doll is done' : `the dolls were opened from ${size} down to 1 and closed from 2 back up to ${size}`}.`)

  return recorder.finish(
    {
      answer: [...printed],
      text:
        size === 1
          ? `For one doll, the only line is "${printed[0]}", from a single call.`
          : `${printed[0]} came first and ${printed.at(-1)} came last: ${printed.length} lines from ${size} calls.`,
    },
    { counted: `${size} ${size === 1 ? 'call' : 'calls'} of openDoll, at most ${size} open at the same time.` },
  )
}

export default {
  id: 'open-dolls',
  title: 'A function that calls itself: opening nesting dolls',
  views: ['calls'],
  inputs: [FIELD],
  presets: [
    { label: 'The example', input: { size: 3 } },
    { label: 'Just one doll', input: { size: 1 } },
    { label: 'Two dolls', input: { size: 2 } },
    { label: 'The most dolls', input: { size: 7 } },
  ],
  random: () => ({ size: randomInteger(2, 6) }),
  complexity: {
    time: 'One call for each doll, and each call does a fixed amount of work: the work grows in step with the number of dolls.',
    space: 'Every call stays open until the smaller dolls are done, so the most calls open at once is the number of dolls.',
  },
  trace,
}
