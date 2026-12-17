// Searching a binary search tree, from the first lesson on them: compare with
// the node, then go left for a smaller value or right for a bigger one. Each
// comparison rules out a whole subtree, so the search follows one path down.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { MAKE_BST, listText, pictureOfBST, plural, valuesField } from '../treeOps'
import { createRecorder } from '../trace'

const VALUES = valuesField()
const TARGET = { name: 'target', label: 'The value to look for', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }

function trace({ values, target }) {
  const code = `function search(root, target) {
  let node = root
  while (node !== null) {
    if (target === node.value) {
      return true
    }
    if (target < node.value) {
      node = node.left
    } else {
      node = node.right
    }
  }
  return false
}

const root = makeBST(${listText(VALUES, values)})
console.log(search(root, ${target}))

// Helper: build a binary search tree by putting each value in its place.
${MAKE_BST}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const { root, picture } = pictureOfBST(values, 'the binary search tree')
  const path = []
  const printed = []
  let looks = 0
  const step = (line, operation, note, node = null, extra = {}) =>
    recorder.step({ line, operation, note, variables: { target }, bintree: picture.snapshot(root, { pointers: { root, node }, compared: [...path], active: node ? [node] : [], ...extra }), printed: [...printed] })

  step(at('const root = makeBST'), 'build', root ? `makeBST builds a binary search tree of ${plural(picture.nodes.length, 'node')}: smaller values to the left of each node, bigger ones to the right.` : 'makeBST gives back null: the tree is empty.')
  let node = root
  step(at('let node = root'), 'start', node ? `Start at the top, ${node.value}.` : 'Start at the top: there is none, so node is null.', node)
  let found = false
  while (node !== null) {
    looks += 1
    if (target === node.value) {
      found = true
      step(at('return true'), 'found', `${target} is ${node.value}: found after ${plural(looks, 'look')}.`, node, { found: [node] })
      break
    }
    const side = target < node.value ? 'left' : 'right'
    step(at(side === 'left' ? 'node = node.left' : 'node = node.right'), `go ${side}`, `${target} is ${side === 'left' ? 'smaller' : 'bigger'} than ${node.value}, so if it is anywhere it is in the ${side} subtree. Everything on the other side is ruled out.`, node)
    path.push(node)
    node = node[side]
    if (node === null) step(at('while (node !== null)'), 'check', `There is no ${side} child: the path has ended, so ${target} is not in the tree.`, null)
  }
  if (!found) step(at('return false'), 'return', `Give back false after ${plural(looks, 'look')}.`, null)
  printed.push(String(found))
  step(at(`console.log(search(root, ${target}))`), 'print', `Print ${found}.`, null, found ? { found: [node] } : {})

  return recorder.finish(
    { answer: found, text: `The answer is ${found}: ${found ? `${target} is in the tree` : `${target} is not in the tree`}. ${looks === 0 ? 'The tree is empty, so there was nothing to look at.' : `${plural(looks, 'look')}, one on each level of the path.`}` },
    { counted: `${plural(looks, 'node')} looked at, out of ${picture.nodes.length}.` },
  )
}

export default {
  id: 'bst-search',
  title: 'Searching a binary search tree: one path down',
  views: ['bintree', 'variables'],
  inputs: [VALUES, TARGET],
  presets: [
    { label: 'The example', input: { values: [8, 3, 10, 1, 6, 14, 4, 7], target: 7 } },
    { label: 'An empty tree', input: { values: [], target: 5 } },
    { label: 'Not in the tree', input: { values: [8, 3, 10, 1, 6, 14, 4, 7], target: 5 } },
    { label: 'Values in order', input: { values: [1, 2, 3, 4, 5, 6, 7, 8], target: 8 } },
    { label: 'At the top', input: { values: [8, 3, 10], target: 8 } },
  ],
  random: () => ({ values: Array.from({ length: randomInteger(3, 8) }, () => randomInteger(0, 50)), target: randomInteger(0, 50) }),
  complexity: {
    time: 'One look on each level of the path: about log₂ n for a bushy tree, but up to n when the values went in sorted and the tree is a long thin line.',
    space: 'One variable, node, whatever the size of the tree.',
  },
  trace,
}
