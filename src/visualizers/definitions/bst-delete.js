// Deleting from a binary search tree, from the lesson on deleting: find the
// node, then one of three cases. No children: just remove it. One child: the
// child takes its place. Two children: copy in the next bigger value (the
// smallest value of the right subtree, its in-order successor) and delete
// that one instead, which has at most one child.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createCallTracker } from '../recursion'
import { MAKE_BST, PRINT_IN_ORDER, inOrder, listText, pictureOfBST, plural, valuesField } from '../treeOps'
import { createRecorder } from '../trace'

const VALUES = valuesField({ label: 'The tree, built from these values in order' })
const VALUE = { name: 'value', label: 'The value to delete', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }

function trace({ values, value }) {
  const code = `function remove(node, value) {
  if (node === null) {
    return null
  }
  if (value < node.value) {
    node.left = remove(node.left, value)
    return node
  }
  if (value > node.value) {
    node.right = remove(node.right, value)
    return node
  }
  if (node.left === null) {
    return node.right
  }
  if (node.right === null) {
    return node.left
  }
  let successor = node.right
  while (successor.left !== null) {
    successor = successor.left
  }
  node.value = successor.value
  node.right = remove(node.right, successor.value)
  return node
}

let root = makeBST(${listText(VALUES, values)})
root = remove(root, ${value})
printInOrder(root)

// Helpers: build a binary search tree, and print its values in order.
${MAKE_BST}
${PRINT_IN_ORDER}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  let { root, picture } = pictureOfBST(values, 'the binary search tree')
  const calls = createCallTracker()
  const printed = []
  let caseFound = null
  const step = (line, operation, note, node = null, extra = {}) =>
    recorder.step({ line, operation, note, variables: { value }, ...calls.snapshot(), bintree: picture.snapshot(root, { pointers: { root, ...(node ? { node } : {}) }, active: node ? [node] : [], ...extra }), printed: [...printed] })

  step(at('let root = makeBST'), 'build', root ? `makeBST builds a binary search tree of ${plural(picture.nodes.length, 'node')}.` : 'makeBST gives back null: the tree is empty.')

  function remove(node, target, parentSays) {
    const id = calls.call('remove', { node: node ? node.value : null, value: target }, { label: `remove(${node ? node.value : 'null'}, ${target})` })
    if (node === null) {
      calls.returning(id, null)
      step(at('return null', at('if (node === null)')), 'not found', `${parentSays}: an empty place. ${target} is not in the tree, so nothing is removed: hand back null, leaving the empty place as it was.`, null)
      calls.leave(id, null)
      return null
    }
    if (target !== node.value) {
      const side = target < node.value ? 'left' : 'right'
      step(at(`node.${side} = remove(node.${side}, value)`), `go ${side}`, `${target} is ${side === 'left' ? 'smaller' : 'bigger'} than ${node.value}: remove it from the ${side} subtree, and take back whatever that subtree becomes.`, node)
      const before = node[side]
      node[side] = remove(node[side], target, `The ${side} child of ${node.value}`)
      calls.returning(id, node.value)
      step(at('return node', at(`node.${side} = remove(node.${side}, value)`)), 'relink', before === node[side] ? `${node.value}'s ${side} link stays as it was. Hand back ${node.value}.` : `${node.value}'s ${side} link now leads to ${node[side] ? node[side].value : 'nothing'}. Hand back ${node.value}.`, node, before === node[side] ? {} : { rewired: [{ node, side }] })
      calls.leave(id, node.value)
      return node
    }
    if (node.left === null || node.right === null) {
      const child = node.left ?? node.right
      caseFound ??= child === null ? 'no children' : 'one child'
      calls.returning(id, child ? child.value : null)
      step(
        at(node.left === null ? 'return node.right' : 'return node.left'),
        child === null ? 'no children' : 'one child',
        child === null ? `Found ${target}. It has no children, so it can simply go: hand back null in its place.` : `Found ${target}. It has one child, ${child.value}, which takes its place: hand back ${child.value}. Everything under ${child.value} comes along.`,
        child,
        { found: child ? [child] : [], removed: [node] },
      )
      // Once its parent stops pointing at it, nothing reaches it, and JavaScript throws it away.
      picture.forget(node)
      calls.leave(id, child ? child.value : null)
      return child
    }
    caseFound ??= 'two children'
    step(at('let successor = node.right'), 'two children', `Found ${target}. It has two children, so it cannot simply go. Its place will take the next bigger value: the smallest value in its right subtree. Start at its right child, ${node.right.value}.`, node, { compared: [node.right] })
    let successor = node.right
    while (successor.left !== null) {
      successor = successor.left
      step(at('successor = successor.left'), 'go left', `Go left to ${successor.value}: smaller values are always to the left.`, node, { compared: [successor] })
    }
    step(at('node.value = successor.value'), 'copy', `${successor.value} has no left child, so it is the smallest in the right subtree. Copy ${successor.value} into the node that held ${target}. The order is still right: it is bigger than everything on the left and smaller than everything else on the right.`, node, { changed: [node] })
    node.value = successor.value
    const before = node.right
    node.right = remove(node.right, successor.value, `The right child of ${node.value}`)
    calls.returning(id, node.value)
    step(at('node.right = remove(node.right, successor.value)'), 'relink', `The old ${successor.value} has been taken out of the right subtree, which had at most one child to hand up. Hand back ${node.value}.`, node, before === node.right ? {} : { rewired: [{ node, side: 'right' }] })
    calls.leave(id, node.value)
    return node
  }

  const before = root
  root = remove(root, value, 'The top')
  step(at(`root = remove(root, ${value})`), 'assign', before === root ? 'root still points at the same top node.' : `root now points at ${root ? root.value : 'nothing: the tree is empty'}.`, null)
  const order = inOrder(root)
  printed.push(order.length ? order.join(' ') : 'empty')
  step(at('printInOrder(root)', at(`root = remove(root, ${value})`)), 'print', `Print the values in order: ${printed[0]}.`, null)

  return recorder.finish(
    { answer: order, text: caseFound ? `Deleted ${value}: the case of a node with ${caseFound}. In order the tree now holds ${order.length ? order.join(', ') : 'nothing'}.` : `Not found: ${value} is not in the tree, so it still holds ${order.length ? order.join(', ') : 'nothing'}.` },
    { counted: `${plural(calls.snapshot().tree.nodes.length, 'call')} of remove.` },
  )
}

export default {
  id: 'bst-delete',
  title: 'Deleting from a binary search tree: the three cases',
  views: ['bintree', 'calls'],
  inputs: [VALUES, VALUE],
  presets: [
    { label: 'Two children', input: { values: [8, 3, 10, 1, 6, 14, 4, 7], value: 3 } },
    { label: 'From an empty tree', input: { values: [], value: 5 } },
    { label: 'No children', input: { values: [8, 3, 10, 1, 6, 14, 4, 7], value: 4 } },
    { label: 'One child', input: { values: [8, 3, 10, 1, 6, 14, 4, 7], value: 10 } },
    { label: 'The top', input: { values: [8, 3, 10, 1, 6, 14, 4, 7], value: 8 } },
    { label: 'Not there', input: { values: [8, 3, 10], value: 5 } },
  ],
  random: () => {
    const values = Array.from({ length: randomInteger(2, 8) }, () => randomInteger(0, 50))
    return { values, value: Math.random() < 0.8 ? values[randomInteger(0, values.length - 1)] : randomInteger(0, 50) }
  },
  complexity: {
    time: 'One path down to the node, and for two children one more path down to its successor: about log₂ n for a bushy tree, up to n for a long thin one.',
    space: 'The waiting calls go as deep as the path: up to n for a long thin tree.',
  },
  trace,
}
