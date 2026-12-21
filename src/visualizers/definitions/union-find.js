// Union-find, from its lesson: every item points to a parent, and the item at
// the top of each tree names its group. find climbs to the top; union hangs
// one group's top under the other's. Union by size hangs the smaller group
// under the larger, so trees stay short; path compression points everything
// find passed straight at the top, so the next climb is shorter still.
import { lineFinder } from '../codeLines'
import { plural } from '../graphOps'
import { createRecorder } from '../trace'

const COUNT = 8
const COMMANDS = {
  name: 'commands',
  label: 'Commands',
  kind: 'commands',
  commands: [
    { name: 'union', takes: ['number', 'number'] },
    { name: 'find', takes: ['number'] },
  ],
  min: 0,
  max: COUNT - 1,
  wordLength: 1,
  minItems: 1,
  maxItems: 8,
  hint: `Up to 8 commands for the people 0 to ${COUNT - 1}, separated by commas: union 0 1 puts 0 and 1 in one group, find 1 gives the top of 1's group.`,
}
const METHOD = {
  name: 'method',
  label: 'The way',
  kind: 'choice',
  options: [
    { value: 'plain', label: 'Plain: hang b’s group under a’s' },
    { value: 'size', label: 'Union by size' },
    { value: 'both', label: 'Union by size, and path compression' },
  ],
  hint: 'The groups come out the same; the trees, and the climbs, do not.',
}

const FIND_PLAIN = `function find(parent, x) {
  while (parent[x] !== x) {
    x = parent[x]
  }
  return x
}`
const FIND_COMPRESS = `function find(parent, x) {
  let top = x
  while (parent[top] !== top) {
    top = parent[top]
  }
  while (parent[x] !== top) {
    const next = parent[x]
    parent[x] = top
    x = next
  }
  return top
}`
const UNION_PLAIN = `function union(parent, a, b) {
  const topA = find(parent, a)
  const topB = find(parent, b)
  if (topA !== topB) {
    parent[topB] = topA
  }
}`
const UNION_SIZE = `function union(parent, size, a, b) {
  let topA = find(parent, a)
  let topB = find(parent, b)
  if (topA === topB) {
    return
  }
  if (size[topA] < size[topB]) {
    const held = topA
    topA = topB
    topB = held
  }
  parent[topB] = topA
  size[topA] += size[topB]
}`

function trace({ commands, method }) {
  const bySize = method !== 'plain'
  const compress = method === 'both'
  const calls = commands.map(({ command, args }) => (command === 'union' ? (bySize ? `union(parent, size, ${args[0]}, ${args[1]})` : `union(parent, ${args[0]}, ${args[1]})`) : `console.log(find(parent, ${args[0]}))`))
  const code = `${compress ? FIND_COMPRESS : FIND_PLAIN}

${bySize ? UNION_SIZE : UNION_PLAIN}

const parent = [${Array.from({ length: COUNT }, (unused, index) => index).join(', ')}]${bySize ? `\nconst size = [${Array(COUNT).fill(1).join(', ')}]` : ''}
${calls.join('\n')}
console.log(parent.join(' '))`
  const at = lineFinder(code)
  const findLine = at('function find(')
  const unionLine = at('function union(')
  // The commands are written one a line, straight after parent (and size).
  const callLine = (index) => at('const parent = [') + (bySize ? 2 : 1) + index
  const recorder = createRecorder({ code })
  const parent = Array.from({ length: COUNT }, (unused, index) => index)
  const size = Array(COUNT).fill(1)
  const printed = []
  let climbs = 0
  const step = (line, operation, note, { active = [], found = [], changed = [], pointers = {} } = {}) =>
    recorder.step({
      line,
      operation,
      note,
      forest: { name: 'the groups', parent, sizes: bySize ? size : null, active, found, changed, pointers },
      array: { name: 'parent', items: parent, changed, active },
      printed: [...printed],
    })

  /** Climbs from x to the top, showing the climb, and the compression when there is one. */
  function find(x, why) {
    const path = [x]
    let top = x
    while (parent[top] !== top) {
      top = parent[top]
      path.push(top)
      climbs += 1
    }
    step(at(compress ? 'return top' : 'return x', findLine), 'find', path.length === 1 ? `${why}: ${x} is its own parent, so ${x} is the top of its group.` : `${why}: climb from ${x}, ${path.join(' → ')}. ${top} is its own parent: the top of the group, after ${plural(path.length - 1, 'step')} up.`, { active: path.slice(0, -1), found: [top], pointers: { x } })
    if (compress) {
      const moved = path.slice(0, -1).filter((id) => parent[id] !== top)
      for (const id of moved) parent[id] = top
      if (moved.length) step(at('parent[x] = top', findLine), 'compress', `Path compression: point ${moved.join(' and ')} straight at ${top}. Next time, the climb from ${moved.length === 1 ? 'it' : 'them'} is one step.`, { changed: moved, found: [top] })
    }
    return top
  }

  step(at('const parent = ['), 'start', `${COUNT} people, each in a group of their own: everyone is their own parent, the top of a tree of one.`)
  commands.forEach(({ command, args }, index) => {
    if (command === 'find') {
      const top = find(args[0], `find ${args[0]}`)
      printed.push(String(top))
      step(callLine(index), 'print', `Print ${top}: the top that names ${args[0]}'s group.`, { found: [top], pointers: { x: args[0] } })
      return
    }
    const [a, b] = args
    let topA = find(a, `union ${a} ${b}: find ${a}`)
    let topB = find(b, `union ${a} ${b}: find ${b}`)
    if (topA === topB) {
      step(at(bySize ? 'return' : 'if (topA !== topB)', unionLine), 'same group', `${a} and ${b} have the same top, ${topA}: they are in one group already. Nothing to do.`, { found: [topA] })
      return
    }
    let swapped = false
    if (bySize && size[topA] < size[topB]) {
      ;[topA, topB] = [topB, topA]
      swapped = true
    }
    parent[topB] = topA
    if (bySize) size[topA] += size[topB]
    step(
      at('parent[topB] = topA', unionLine),
      'join',
      bySize
        ? `${swapped ? `${topB}'s group is the smaller, so it goes under ${topA}'s, the other way round from how they were named. ` : ''}Hang ${topB} under ${topA}: the group of ${topA} now has ${size[topA]} people${swapped ? '' : `, ${topB}'s group being no bigger`}.`
        : `Hang ${topB}, the top of ${b}'s group, under ${topA}, the top of ${a}'s: one group now.`,
      { changed: [topB], found: [topA] },
    )
  })
  printed.push(parent.join(' '))
  step(at("console.log(parent.join(' '))"), 'print', `Print the parent array as it ends: ${parent.join(' ')}.`)
  const tops = parent.filter((value, index) => value === index).length
  return recorder.finish(
    { answer: [...printed], text: `${printed.length > 1 ? `find gave ${printed.slice(0, -1).join(', ')}, and the` : 'The'} parent array ends as ${parent.join(' ')}: ${plural(tops, 'group')}.` },
    { counted: `${plural(climbs, 'step')} up a tree in all the finds.` },
  )
}

const c = (command, ...args) => ({ command, args })

export default {
  id: 'union-find',
  title: 'Union-find: groups that keep joining',
  views: ['forest', 'array'],
  inputs: [COMMANDS, METHOD],
  presets: [
    { label: 'The example', input: { commands: [c('union', 0, 1), c('union', 2, 3), c('union', 1, 3), c('find', 3), c('union', 4, 5), c('find', 5)], method: 'size' } },
    { label: 'A long line, plain', input: { commands: [c('union', 1, 0), c('union', 2, 1), c('union', 3, 2), c('union', 4, 3), c('find', 0)], method: 'plain' } },
    { label: 'The same line, by size', input: { commands: [c('union', 1, 0), c('union', 2, 1), c('union', 3, 2), c('union', 4, 3), c('find', 0)], method: 'size' } },
    { label: 'Path compression', input: { commands: [c('union', 1, 0), c('union', 3, 2), c('union', 1, 3), c('union', 5, 4), c('union', 1, 5), c('find', 4), c('find', 4)], method: 'both' } },
  ],
  random: () => {
    const count = 1 + Math.floor(Math.random() * 8)
    const person = () => Math.floor(Math.random() * COUNT)
    const commands = Array.from({ length: count }, () => (Math.random() < 0.7 ? c('union', person(), person()) : c('find', person())))
    return { commands, method: ['plain', 'size', 'both'][Math.floor(Math.random() * 3)] }
  },
  complexity: {
    time: 'Plain, a climb can be as long as the group: O(n). By size, no tree is taller than log₂ n. With path compression as well, the average work per command grows so slowly that, for any number of people that could ever exist, it is as good as constant.',
    space: 'One parent for each person, and one size for each when joining by size: in step with the number of people.',
  },
  trace,
}
