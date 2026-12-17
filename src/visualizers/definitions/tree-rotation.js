// A rotation at the top of a binary search tree, from the lesson on balanced
// trees. Rotating right lifts the left child up to the top and moves the old
// top down to its right; one subtree changes parent. Three links change, the
// in-order stays the same, and a lopsided tree can become one level shorter.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { MAKE_BST, PRINT_IN_ORDER, heightOf, inOrder, listText, pictureOfBST, valuesField } from '../treeOps'
import { createRecorder } from '../trace'

const VALUES = valuesField({ label: 'The tree, built from these values in order' })
const DIRECTION = {
  name: 'direction',
  label: 'Rotate the top',
  kind: 'choice',
  options: [
    { value: 'right', label: 'Right: the left child comes up' },
    { value: 'left', label: 'Left: the right child comes up' },
  ],
  hint: 'A rotation needs a child on the side that comes up.',
}

function trace({ values, direction }) {
  const up = direction === 'right' ? 'left' : 'right'
  const down = direction === 'right' ? 'right' : 'left'
  const name = direction === 'right' ? 'rotateRight' : 'rotateLeft'
  const code = `function ${name}(top) {
  const newTop = top.${up}
  top.${up} = newTop.${down}
  newTop.${down} = top
  return newTop
}

let root = makeBST(${listText(VALUES, values)})
printInOrder(root)
if (root !== null && root.${up} !== null) {
  root = ${name}(root)
}
printInOrder(root)

// Helpers: build a binary search tree, and print its values in order.
${MAKE_BST}
${PRINT_IN_ORDER}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  let { root, picture } = pictureOfBST(values, 'the binary search tree')
  const printed = []
  const step = (line, operation, note, pointers = {}, extra = {}) => recorder.step({ line, operation, note, bintree: picture.snapshot(root, { pointers: { root, ...pointers }, ...extra }), printed: [...printed] })
  const written = (tree) => (tree ? inOrder(tree).join(' ') : 'empty')
  const before = heightOf(root)

  step(at('let root = makeBST'), 'build', root ? `makeBST builds a binary search tree of height ${before}.` : 'makeBST gives back null: the tree is empty.')
  printed.push(written(root))
  step(at('printInOrder(root)', at('let root = makeBST')), 'print', `Print the values in order: ${printed[0]}.`)
  const possible = root !== null && root[up] !== null
  step(at(`if (root !== null && root.${up} !== null)`), 'check', possible ? `The top, ${root.value}, has a ${up} child, ${root[up].value}, which can come up.` : root ? `The top has no ${up} child, so there is nothing to lift up: no rotation.` : 'The tree is empty: no rotation.')
  if (possible) {
    const top = root
    const newTop = top[up]
    step(at(`const newTop = top.${up}`), 'start', `newTop is ${newTop.value}, the ${up} child: it will be the new top.`, { top, newTop }, { active: [newTop] })
    const moving = newTop[down]
    top[up] = moving
    step(
      at(`top.${up} = newTop.${down}`),
      'relink',
      moving ? `${newTop.value}'s ${down} subtree, from ${moving.value}, moves across to be ${top.value}'s ${up} subtree. Its values are all between ${Math.min(top.value, newTop.value)} and ${Math.max(top.value, newTop.value)}, so the order rule still holds.` : `${newTop.value} has no ${down} child, so ${top.value}'s ${up} link becomes empty.`,
      { top, newTop },
      { rewired: [{ node: top, side: up }], ...(moving ? { compared: [moving] } : {}) },
    )
    newTop[down] = top
    step(at(`newTop.${down} = top`), 'relink', `${top.value} becomes ${newTop.value}'s ${down} child.`, { top, newTop }, { rewired: [{ node: newTop, side: down }], changed: [top] })
    root = newTop
    step(at(`root = ${name}(root)`), 'assign', `root now points at ${newTop.value}, the new top. Three links changed in all, whatever the size of the tree.`, { newTop }, { found: [newTop] })
  }
  printed.push(written(root))
  step(at('printInOrder(root)', at(`if (root !== null && root.${up} !== null)`)), 'print', `Print the values in order again: ${printed[1]}, the same as before. The height went from ${before} to ${heightOf(root)}.`)

  return recorder.finish(
    { answer: [heightOf(root), ...(root ? inOrder(root) : [])], text: `The height is now ${heightOf(root)}, ${possible ? `after one rotation ${direction}` : 'with no rotation'}, and the values in order are ${written(root)}: a rotation never changes the order.` },
    { counted: possible ? 'Three changes in all: two links inside the tree, and root, which moved to the new top.' : 'No rotation was possible.' },
  )
}

export default {
  id: 'tree-rotation',
  title: 'A rotation: lifting a child to the top',
  views: ['bintree'],
  inputs: [VALUES, DIRECTION],
  presets: [
    { label: 'The example', input: { values: [8, 5, 10, 3, 6], direction: 'right' } },
    { label: 'An empty tree', input: { values: [], direction: 'right' } },
    { label: 'Leaning left', input: { values: [3, 2, 1], direction: 'right' } },
    { label: 'Leaning right', input: { values: [1, 2, 3], direction: 'left' } },
    { label: 'Nothing to lift', input: { values: [1, 2, 3], direction: 'right' } },
  ],
  random: () => ({ values: Array.from({ length: randomInteger(2, 8) }, () => randomInteger(0, 50)), direction: Math.random() < 0.5 ? 'right' : 'left' }),
  complexity: {
    time: 'Three links change: the same small amount of work however big the tree is.',
    space: 'Two variables, whatever the size of the tree.',
  },
  trace,
}
