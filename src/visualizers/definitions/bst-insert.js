// Inserting into a binary search tree, from the lesson on inserting and
// searching: follow the path a search would take until it reaches an empty
// place, and put the new node there. Values that go in sorted make a long
// thin tree.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { MAKE_BST, PRINT_IN_ORDER, heightOf, listText, pictureOfBST, plural, valuesField } from '../treeOps'
import { createRecorder } from '../trace'

const VALUES = valuesField({ label: 'The tree, built from these values in order', maxItems: 7 })
const VALUE = { name: 'value', label: 'The value to insert', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }

function trace({ values, value }) {
  const code = `function insert(root, value) {
  const node = { value: value, left: null, right: null }
  if (root === null) {
    return node
  }
  let current = root
  while (true) {
    if (value === current.value) {
      return root
    }
    if (value < current.value) {
      if (current.left === null) {
        current.left = node
        return root
      }
      current = current.left
    } else {
      if (current.right === null) {
        current.right = node
        return root
      }
      current = current.right
    }
  }
}

let root = makeBST(${listText(VALUES, values)})
root = insert(root, ${value})
printInOrder(root)

// Helpers: build a binary search tree, and print its values in order.
${MAKE_BST}
${PRINT_IN_ORDER}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  let { root, picture } = pictureOfBST(values, 'the binary search tree', [value])
  const path = []
  const printed = []
  const fresh = { value, left: null, right: null }
  let added = false
  const step = (line, operation, note, current = null, extra = {}) =>
    recorder.step({ line, operation, note, variables: { value }, bintree: picture.snapshot(root, { pointers: { root, current }, compared: [...path], active: current ? [current] : [], ...extra }), printed: [...printed] })

  step(at('let root = makeBST'), 'build', root ? `makeBST builds the tree from ${values.length === 1 ? 'one value' : `${values.length} values`}, each going to its place in turn. Its height is ${heightOf(root)}.` : 'makeBST gives back null: the tree is empty.')
  step(at(`root = insert(root, ${value})`), 'call', `Insert ${value}. The new node will hang from an empty place, found by following the path a search for ${value} would take.`)
  if (root === null) {
    picture.adopt(fresh)
    root = fresh
    added = true
    step(at('return node', at('if (root === null)')), 'insert', `The tree is empty, so the new node is the whole tree: give it back as the top.`, null, { changed: [fresh] })
  } else {
    let current = root
    step(at('let current = root'), 'start', `Start at the top, ${current.value}.`, current)
    for (;;) {
      if (value === current.value) {
        step(at('return root', at('if (value === current.value)')), 'already there', `${value} is already in the tree. A binary search tree keeps each value once, so nothing changes.`, current, { found: [current] })
        break
      }
      const side = value < current.value ? 'left' : 'right'
      if (current[side] === null) {
        picture.adopt(fresh)
        current[side] = fresh
        added = true
        step(at(`current.${side} = node`), 'insert', `${value} is ${side === 'left' ? 'smaller' : 'bigger'} than ${current.value}, and ${current.value} has no ${side} child: the new node goes there. Nothing else moves.`, current, { changed: [fresh], rewired: [{ node: current, side }] })
        break
      }
      step(at(`current = current.${side}`), `go ${side}`, `${value} is ${side === 'left' ? 'smaller' : 'bigger'} than ${current.value}: go ${side}, to ${current[side].value}.`, current)
      path.push(current)
      current = current[side]
    }
  }
  const order = []
  const stack = []
  for (let node = root; node || stack.length; ) {
    while (node) {
      stack.push(node)
      node = node.left
    }
    node = stack.pop()
    order.push(node.value)
    node = node.right
  }
  printed.push(order.join(' '))
  step(at('printInOrder(root)', at(`root = insert(root, ${value})`)), 'print', `Print the values in order, smallest first: ${order.join(' ')}. The tree has height ${heightOf(root)}.`, null, added ? { changed: [fresh] } : {})

  return recorder.finish(
    { answer: order, text: `${added ? `Inserted ${value} after ${plural(path.length + (values.length ? 1 : 0), 'look')}` : `Nothing to insert: ${value} was already there`}. In order the tree holds ${order.join(', ')}, and its height is ${heightOf(root)}.` },
    { counted: `${plural(path.length + (values.length ? 1 : 0), 'node')} looked at on the way down.` },
  )
}

export default {
  id: 'bst-insert',
  title: 'Inserting into a binary search tree',
  views: ['bintree', 'variables'],
  inputs: [VALUES, VALUE],
  presets: [
    { label: 'The example', input: { values: [8, 3, 10, 1, 6, 14], value: 7 } },
    { label: 'Into an empty tree', input: { values: [], value: 5 } },
    { label: 'Already there', input: { values: [8, 3, 10], value: 3 } },
    { label: 'Values in order', input: { values: [1, 2, 3, 4, 5, 6, 7], value: 8 } },
    { label: 'A new smallest', input: { values: [8, 3, 10, 1, 6, 14], value: 0 } },
  ],
  random: () => ({ values: Array.from({ length: randomInteger(2, 7) }, () => randomInteger(0, 50)), value: randomInteger(0, 50) }),
  complexity: {
    time: 'One look on each level of the path down: about log₂ n for a bushy tree, up to n for a long thin one.',
    space: 'One new node, and one variable to walk with.',
  },
  trace,
}
