// Counting the nodes, or the leaf nodes, of a binary tree with a function
// that calls itself on each child, from the first lessons on trees. Each call
// answers for the subtree under its node, and adds up what its two children's
// calls hand back.
import { lineFinder } from '../codeLines'
import { createCallTracker } from '../recursion'
import { MAKE_TREE, levelOrderText, pictureOfTree, plural, treeField } from '../treeOps'
import { createRecorder } from '../trace'

const TREE = treeField()
const JOB = {
  name: 'job',
  label: 'What to count',
  kind: 'choice',
  options: [
    { value: 'nodes', label: 'Every node' },
    { value: 'leaves', label: 'Only the leaf nodes' },
  ],
  hint: 'A leaf node is a node with no children.',
}

const CODE = {
  nodes: `function countNodes(node) {
  if (node === null) {
    return 0
  }
  const left = countNodes(node.left)
  const right = countNodes(node.right)
  return 1 + left + right
}
`,
  leaves: `function countLeaves(node) {
  if (node === null) {
    return 0
  }
  if (node.left === null && node.right === null) {
    return 1
  }
  const left = countLeaves(node.left)
  const right = countLeaves(node.right)
  return left + right
}
`,
}

function trace({ tree, job }) {
  const name = job === 'nodes' ? 'countNodes' : 'countLeaves'
  const code = `${CODE[job]}\nconst root = makeTree(${levelOrderText(tree)})\nconsole.log(${name}(root))\n\n// Helper: build a tree from its values, level by level.\n${MAKE_TREE}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const { root, picture } = pictureOfTree(tree, 'the tree')
  const calls = createCallTracker()
  const notes = new Map()
  const finished = []
  const printed = []
  const step = (line, operation, note, node = null, extra = {}) =>
    recorder.step({ line, operation, note, ...calls.snapshot(), bintree: picture.snapshot(root, { pointers: { root, ...(node ? { node } : {}) }, notes, done: [...finished], active: node ? [node] : [], ...extra }), printed: [...printed] })

  step(at('const root = makeTree'), 'build', root ? `makeTree links the values into a tree of ${plural(picture.nodes.length, 'node')}. root points at the top node, ${root.value}.` : 'makeTree gives back null: the tree is empty.')

  function count(node, caller) {
    const id = calls.call(name, { node: node ? node.value : null }, { label: `${name}(${node ? node.value : 'null'})` })
    if (node === null) {
      calls.returning(id, 0)
      step(at('return 0'), 'base case', `${name} on an empty place: there is no node here, so it hands back 0 to ${caller}.`, null)
      calls.leave(id, 0)
      return 0
    }
    step(at(`function ${name}(node)`), 'call', `${name} on the node holding ${node.value}: count ${job === 'nodes' ? 'the nodes' : 'the leaf nodes'} in the subtree under it.`, node)
    if (job === 'leaves' && node.left === null && node.right === null) {
      notes.set(node, '= 1')
      finished.push(node)
      calls.returning(id, 1)
      step(at('return 1'), 'leaf', `${node.value} has no children: it is a leaf node. Hand back 1.`, node, { found: [node] })
      calls.leave(id, 1)
      return 1
    }
    const left = count(node.left, `the call on ${node.value}`)
    const right = count(node.right, `the call on ${node.value}`)
    const total = job === 'nodes' ? 1 + left + right : left + right
    notes.set(node, `= ${total}`)
    finished.push(node)
    calls.returning(id, total)
    step(
      at(job === 'nodes' ? 'return 1 + left + right' : 'return left + right'),
      'return',
      job === 'nodes' ? `Its left subtree has ${left} and its right subtree ${right}. Add 1 for the node itself: ${total}.` : `Its left subtree has ${plural(left, 'leaf node')} and its right subtree ${right}: ${total} in all.`,
      node,
    )
    calls.leave(id, total)
    return total
  }

  const answer = count(root, 'the program')
  printed.push(String(answer))
  step(at(`console.log(${name}(root))`), 'print', `Every call has finished. Print ${answer}.`, null)

  const what = job === 'nodes' ? plural(answer, 'node') : plural(answer, 'leaf node')
  const made = calls.snapshot().tree.nodes.length
  return recorder.finish({ answer, text: `The tree has ${what}, counted with ${plural(made, 'call')} of ${name}.` }, { counted: `${plural(made, 'call')}: one for each node${job === 'nodes' ? ', and one for each empty place under a node' : ' reached, and one for each empty place a call looked at'}.` })
}

export default {
  id: 'tree-count',
  title: 'Counting a tree, one subtree at a time',
  views: ['bintree', 'calls'],
  inputs: [TREE, JOB],
  presets: [
    { label: 'The example', input: { tree: [8, 3, 10, 1, 6, null, 14], job: 'nodes' } },
    { label: 'An empty tree', input: { tree: [], job: 'nodes' } },
    { label: 'One node', input: { tree: [5], job: 'leaves' } },
    { label: 'The leaf nodes', input: { tree: [8, 3, 10, 1, 6, null, 14], job: 'leaves' } },
    { label: 'A long thin tree', input: { tree: [1, 2, null, 3, null, null, null, 4], job: 'nodes' } },
    { label: 'Full: 15 nodes', input: { tree: [8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15], job: 'leaves' } },
  ],
  random: () => {
    const tree = [Math.floor(Math.random() * 99)]
    for (let index = 1; index < 7 + Math.floor(Math.random() * 9); index += 1) tree.push(tree[Math.floor((index - 1) / 2)] === null || Math.random() < 0.3 ? null : Math.floor(Math.random() * 99))
    while (tree.at(-1) === null) tree.pop()
    return { tree, job: Math.random() < 0.5 ? 'nodes' : 'leaves' }
  },
  complexity: {
    time: 'One call for each node, and one for each empty place under a node: the work grows in step with the number of nodes.',
    space: 'The waiting calls go as deep as the tree: about log₂ n for a bushy tree, up to n for a long thin one.',
  },
  trace,
}
