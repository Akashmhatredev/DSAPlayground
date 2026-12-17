// Checking whether a binary tree is a binary search tree, from the first
// lesson on them. It is not enough for each node to be bigger than its left
// child and smaller than its right: every value in the left subtree must be
// smaller, and every value in the right subtree bigger. So each call carries
// the range of values its subtree is allowed: low and high.
import { lineFinder } from '../codeLines'
import { createCallTracker } from '../recursion'
import { MAKE_TREE, levelOrderText, pictureOfTree, plural, treeField } from '../treeOps'
import { createRecorder } from '../trace'

const TREE = treeField()
const shown = (bound) => (bound === -Infinity ? '-Infinity' : bound === Infinity ? 'Infinity' : String(bound))

function trace({ tree }) {
  const code = `function isBST(node, low, high) {
  if (node === null) {
    return true
  }
  if (node.value <= low || node.value >= high) {
    return false
  }
  return isBST(node.left, low, node.value) && isBST(node.right, node.value, high)
}

const root = makeTree(${levelOrderText(tree)})
console.log(isBST(root, -Infinity, Infinity))

// Helper: build a tree from its values, level by level.
${MAKE_TREE}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const { root, picture } = pictureOfTree(tree, 'the tree')
  const calls = createCallTracker()
  const notes = new Map()
  const passed = []
  const printed = []
  const step = (line, operation, note, node = null, extra = {}) =>
    recorder.step({ line, operation, note, ...calls.snapshot(), bintree: picture.snapshot(root, { pointers: { root, ...(node ? { node } : {}) }, notes, done: [...passed], active: node ? [node] : [], ...extra }), printed: [...printed] })

  step(at('const root = makeTree'), 'build', root ? `makeTree builds a tree of ${plural(picture.nodes.length, 'node')}. Start with no limits at all: any value is allowed at the top.` : 'makeTree gives back null: an empty tree.')
  let broken = null

  function check(node, low, high) {
    const range = `between ${shown(low)} and ${shown(high)}`
    const id = calls.call('isBST', { node: node ? node.value : null, low, high }, { label: `isBST(${node ? node.value : 'null'}, ${shown(low)}, ${shown(high)})` })
    if (node === null) {
      calls.returning(id, true)
      step(at('return true', at('if (node === null)')), 'empty', 'An empty place breaks no rule: hand back true.', null)
      calls.leave(id, true)
      return true
    }
    // Written short under the node, so it fits between its neighbours: −∞ and ∞ for no limit.
    notes.set(node, `${low === -Infinity ? '−∞' : low} to ${high === Infinity ? '∞' : high}`)
    const ok = node.value > low && node.value < high
    step(at('if (node.value <= low'), 'compare', `Must ${node.value} be ${range}? ${ok ? 'It is.' : `It is not: ${node.value <= low ? `it must be more than ${shown(low)}` : `it must be less than ${shown(high)}`}, because of a node above it.`}`, node, ok ? {} : { removed: [node] })
    if (!ok) {
      broken = node
      calls.returning(id, false)
      step(at('return false'), 'fail', `Hand back false: the tree is not a binary search tree, and no other node needs checking.`, node, { removed: [node] })
      calls.leave(id, false)
      return false
    }
    passed.push(node)
    const result = check(node.left, low, node.value) && check(node.right, node.value, high)
    calls.returning(id, result)
    step(at('return isBST(node.left'), 'return', result ? `Both subtrees of ${node.value} keep within their ranges: hand back true.` : `A subtree of ${node.value} broke the rule: hand back false. && does not look at the right subtree once the left one has failed.`, node, result ? {} : { removed: [broken] })
    calls.leave(id, result)
    return result
  }

  const answer = check(root, -Infinity, Infinity)
  printed.push(String(answer))
  step(at('console.log(isBST(root'), 'print', `Print ${answer}.`, null, broken ? { removed: [broken] } : {})

  return recorder.finish(
    { answer, text: answer ? `The answer is true: every node is inside the range its place allows, so the tree is a binary search tree.` : `The answer is false: ${broken.value} is outside the range its place allows.` },
    { counted: `${plural(calls.snapshot().tree.nodes.length, 'call')} of isBST.` },
  )
}

export default {
  id: 'bst-validate',
  title: 'Is it a binary search tree? Each node within its range',
  views: ['bintree', 'calls'],
  inputs: [TREE],
  presets: [
    { label: 'A binary search tree', input: { tree: [8, 3, 10, 1, 6, null, 14] } },
    { label: 'An empty tree', input: { tree: [] } },
    { label: 'Wrong deep down', input: { tree: [8, 3, 10, 1, 9] } },
    { label: 'Wrong at once', input: { tree: [8, 9, 10] } },
    { label: 'Equal values', input: { tree: [5, 5] } },
  ],
  random: () => {
    const tree = [Math.floor(Math.random() * 99)]
    for (let index = 1; index < 3 + Math.floor(Math.random() * 10); index += 1) tree.push(tree[Math.floor((index - 1) / 2)] === null || Math.random() < 0.25 ? null : Math.floor(Math.random() * 99))
    while (tree.at(-1) === null) tree.pop()
    return { tree }
  },
  complexity: {
    time: 'At most one call for each node and each empty place under a node, and it stops at the first broken rule.',
    space: 'The waiting calls go as deep as the tree: up to n for a long thin one.',
  },
  trace,
}
