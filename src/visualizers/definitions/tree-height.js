// The height of a binary tree, worked out by a function that calls itself,
// from the lesson on height and depth. The height of a node is the number of
// links on the longest path down from it to a leaf node: 0 for a leaf node,
// and -1 for an empty place, so that a node's height is 1 more than its
// taller child's.
import { lineFinder } from '../codeLines'
import { createCallTracker } from '../recursion'
import { MAKE_TREE, levelOrderText, pictureOfTree, plural, treeField } from '../treeOps'
import { createRecorder } from '../trace'

const TREE = treeField()

function trace({ tree }) {
  const code = `function height(node) {
  if (node === null) {
    return -1
  }
  const left = height(node.left)
  const right = height(node.right)
  return 1 + Math.max(left, right)
}

const root = makeTree(${levelOrderText(tree)})
console.log(height(root))

// Helper: build a tree from its values, level by level.
${MAKE_TREE}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const { root, picture } = pictureOfTree(tree, 'the tree')
  const calls = createCallTracker()
  const notes = new Map()
  const finished = []
  const printed = []
  // Every node's depth, the number of links from the top down to it, written under it from the start.
  const depth = new Map()
  const jobs = root ? [[root, 0]] : []
  while (jobs.length) {
    const [node, level] = jobs.pop()
    depth.set(node, level)
    notes.set(node, `depth ${level}`)
    if (node.left) jobs.push([node.left, level + 1])
    if (node.right) jobs.push([node.right, level + 1])
  }
  const step = (line, operation, note, node = null, extra = {}) =>
    recorder.step({ line, operation, note, ...calls.snapshot(), bintree: picture.snapshot(root, { pointers: { root, ...(node ? { node } : {}) }, notes, done: [...finished], active: node ? [node] : [], ...extra }), printed: [...printed] })

  step(at('const root = makeTree'), 'build', root ? `makeTree builds a tree of ${plural(picture.nodes.length, 'node')}. Under each node is its depth: how many links it is below the top.` : 'makeTree gives back null: the tree is empty.')

  function height(node, caller) {
    const id = calls.call('height', { node: node ? node.value : null }, { label: `height(${node ? node.value : 'null'})` })
    if (node === null) {
      calls.returning(id, -1)
      step(at('return -1'), 'base case', `${caller}: an empty place has no links below it, not even to itself. Hand back -1, so that a leaf node comes out as 0.`, null)
      calls.leave(id, -1)
      return -1
    }
    step(at('function height(node)'), 'call', `height of the node holding ${node.value}: first find the heights of its two subtrees.`, node)
    const left = height(node.left, `The left child of ${node.value}`)
    const right = height(node.right, `The right child of ${node.value}`)
    const result = 1 + Math.max(left, right)
    notes.set(node, `depth ${depth.get(node)}, height ${result}`)
    finished.push(node)
    calls.returning(id, result)
    step(at('return 1 + Math.max(left, right)'), 'return', `The left subtree has height ${left} and the right ${right}. The taller is ${Math.max(left, right)}; one more link down to it makes ${result}.`, node, { found: [node] })
    calls.leave(id, result)
    return result
  }

  const answer = height(root, 'The top')
  printed.push(String(answer))
  step(at('console.log(height(root))'), 'print', `Every call has finished. Print the height of the whole tree: ${answer}.`, null)

  return recorder.finish(
    { answer, text: root ? `The height of the tree is ${answer}: the longest path down from the top has ${plural(answer, 'link')}.` : 'The tree is empty, and its height is -1 by this way of counting.' },
    { counted: `${plural(calls.snapshot().tree.nodes.length, 'call')} of height.` },
  )
}

export default {
  id: 'tree-height',
  title: 'Height and depth: the longest way down',
  views: ['bintree', 'calls'],
  inputs: [TREE],
  presets: [
    { label: 'The example', input: { tree: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7] } },
    { label: 'An empty tree', input: { tree: [] } },
    { label: 'One node', input: { tree: [5] } },
    { label: 'A long thin tree', input: { tree: [1, null, 2, null, null, null, 3, null, null, null, null, null, null, null, 4] } },
    { label: 'Full: 15 nodes', input: { tree: [8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15] } },
  ],
  random: () => {
    const tree = [Math.floor(Math.random() * 99)]
    for (let index = 1; index < 5 + Math.floor(Math.random() * 10); index += 1) tree.push(tree[Math.floor((index - 1) / 2)] === null || Math.random() < 0.3 ? null : Math.floor(Math.random() * 99))
    while (tree.at(-1) === null) tree.pop()
    return { tree }
  },
  complexity: {
    time: 'One call for every node and for every empty place under a node: the work grows in step with the number of nodes.',
    space: 'The waiting calls go as deep as the tree is high: about log₂ n for a bushy tree, up to n for a long thin one.',
  },
  trace,
}
