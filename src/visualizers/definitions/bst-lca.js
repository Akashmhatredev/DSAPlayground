// The lowest common ancestor of two values in a binary search tree, from the
// lesson on it: walk down from the top while both values are on the same
// side; the first node where they split (or that holds one of them) is the
// deepest node with both of them below it.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { MAKE_BST, listText, pictureOfBST, plural, valuesField } from '../treeOps'
import { createRecorder } from '../trace'

const VALUES = valuesField({ label: 'The tree, built from these values in order' })
const A = { name: 'a', label: 'The first value', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }
const B = { name: 'b', label: 'The second value', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }

function trace({ values, a, b }) {
  const code = `function lowestCommonAncestor(root, a, b) {
  let node = root
  while (node !== null) {
    if (a < node.value && b < node.value) {
      node = node.left
    } else if (a > node.value && b > node.value) {
      node = node.right
    } else {
      return node.value
    }
  }
  return null
}

function contains(node, value) {
  while (node !== null && node.value !== value) {
    if (value < node.value) {
      node = node.left
    } else {
      node = node.right
    }
  }
  return node !== null
}

const root = makeBST(${listText(VALUES, values)})
if (contains(root, ${a}) && contains(root, ${b})) {
  console.log(lowestCommonAncestor(root, ${a}, ${b}))
} else {
  console.log('not both in the tree')
}

// Helper: build a binary search tree by putting each value in its place.
${MAKE_BST}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const { root, picture } = pictureOfBST(values, 'the binary search tree')
  const present = new Set(picture.nodes.map((node) => node.value))
  const marks = picture.nodes.filter((node) => node.value === a || node.value === b)
  const path = []
  const printed = []
  const step = (line, operation, note, node = null, extra = {}) =>
    recorder.step({ line, operation, note, variables: { a, b }, bintree: picture.snapshot(root, { pointers: { root, node }, done: [...marks], compared: [...path], active: node ? [node] : [], ...extra }), printed: [...printed] })

  step(at('const root = makeBST'), 'build', root ? `makeBST builds a binary search tree of ${plural(picture.nodes.length, 'node')}. The two values asked about are shaded.` : 'makeBST gives back null: the tree is empty.')
  const both = present.has(a) && present.has(b)
  step(at(`if (contains(root, ${a})`), 'check', both ? `Both ${a} and ${b} are in the tree.` : `${!present.has(a) ? a : b} is not in the tree, so the question has no answer here.`)
  let answer = 'not both in the tree'
  if (both) {
    step(at(`console.log(lowestCommonAncestor(root`), 'call', `Walk down from the top, looking for the first node that does not have both values on one side.`)
    let node = root
    for (;;) {
      if (a < node.value && b < node.value) {
        step(at('node = node.left'), 'go left', `${a} and ${b} are both smaller than ${node.value}: both are in its left subtree, so a lower common ancestor is there. Go left.`, node)
        path.push(node)
        node = node.left
      } else if (a > node.value && b > node.value) {
        step(at('node = node.right'), 'go right', `${a} and ${b} are both bigger than ${node.value}: both are in its right subtree. Go right.`, node)
        path.push(node)
        node = node.right
      } else {
        answer = node.value
        step(
          at('return node.value'),
          'split',
          a === node.value || b === node.value
            ? `${node.value} is one of the two values itself, and the other is below it: ${node.value} is the lowest common ancestor.`
            : `${Math.min(a, b)} is smaller than ${node.value} and ${Math.max(a, b)} is bigger: they split here, one to each side. No lower node has both below it, so ${node.value} is the lowest common ancestor.`,
          node,
          { found: [node] },
        )
        break
      }
    }
  }
  printed.push(String(answer))
  step(at(both ? 'console.log(lowestCommonAncestor(root' : "console.log('not both in the tree')"), 'print', `Print the answer, ${answer}.`)
  return recorder.finish(
    { answer, text: both ? `The lowest common ancestor of ${a} and ${b} is ${answer}, found after ${plural(path.length + 1, 'look')} on one path down.` : `The answer is not both in the tree: ${!present.has(a) ? a : b} is missing.` },
    { counted: `${plural(both ? path.length + 1 : 0, 'node')} looked at on the way down.` },
  )
}

export default {
  id: 'bst-lca',
  title: 'The lowest common ancestor in a binary search tree',
  views: ['bintree', 'variables'],
  inputs: [VALUES, A, B],
  presets: [
    { label: 'The example', input: { values: [8, 3, 10, 1, 6, 14, 4, 7], a: 4, b: 7 } },
    { label: 'An empty tree', input: { values: [], a: 1, b: 2 } },
    { label: 'Split at the top', input: { values: [8, 3, 10, 1, 6, 14, 4, 7], a: 1, b: 14 } },
    { label: 'One is above the other', input: { values: [8, 3, 10, 1, 6, 14, 4, 7], a: 3, b: 7 } },
    { label: 'One is missing', input: { values: [8, 3, 10], a: 3, b: 5 } },
  ],
  random: () => {
    const values = Array.from({ length: randomInteger(2, 8) }, () => randomInteger(0, 50))
    return { values, a: values[randomInteger(0, values.length - 1)], b: values[randomInteger(0, values.length - 1)] }
  },
  complexity: {
    time: 'One path down from the top: about log₂ n for a bushy tree, up to n for a long thin one.',
    space: 'One variable, node, whatever the size of the tree.',
  },
  trace,
}
