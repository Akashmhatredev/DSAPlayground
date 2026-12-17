// Visiting every node of a binary tree depth first, from the lesson on
// depth-first traversals: pre-order (the node, then its left subtree, then its
// right), in-order (left, node, right) and post-order (left, right, node). The
// same three calls in a different order give three different visit orders.
import { lineFinder } from '../codeLines'
import { createCallTracker } from '../recursion'
import { MAKE_TREE, levelOrderText, pictureOfTree, plural, treeField } from '../treeOps'
import { createRecorder } from '../trace'

const TREE = treeField()
const ORDER = {
  name: 'order',
  label: 'The order',
  kind: 'choice',
  options: [
    { value: 'pre', label: 'Pre-order: node, left, right' },
    { value: 'in', label: 'In-order: left, node, right' },
    { value: 'post', label: 'Post-order: left, right, node' },
  ],
  hint: 'Only where the node itself is visited changes.',
}

const NAMES = { pre: 'preOrder', in: 'inOrder', post: 'postOrder' }
const BODY = {
  pre: ['console.log(node.value)', 'NAME(node.left)', 'NAME(node.right)'],
  in: ['NAME(node.left)', 'console.log(node.value)', 'NAME(node.right)'],
  post: ['NAME(node.left)', 'NAME(node.right)', 'console.log(node.value)'],
}

function trace({ tree, order }) {
  const name = NAMES[order]
  const body = BODY[order].map((line) => `  ${line.replace('NAME', name)}`).join('\n')
  const code = `function ${name}(node) {\n  if (node === null) {\n    return\n  }\n${body}\n}\n\nconst root = makeTree(${levelOrderText(tree)})\n${name}(root)\n\n// Helper: build a tree from its values, level by level.\n${MAKE_TREE}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const { root, picture } = pictureOfTree(tree, 'the tree')
  const calls = createCallTracker()
  const visit = []
  const visited = []
  const printed = []
  const step = (line, operation, note, node = null, extra = {}) =>
    recorder.step({ line, operation, note, ...calls.snapshot(), bintree: picture.snapshot(root, { pointers: { root, ...(node ? { node } : {}) }, visit: [...visit], done: [...visited], active: node ? [node] : [], ...extra }), printed: [...printed] })

  step(at('const root = makeTree'), 'build', root ? `makeTree builds a tree of ${plural(picture.nodes.length, 'node')}, with ${root.value} at the top.` : 'makeTree gives back null: the tree is empty, so nothing will be visited.')

  function walk(node, side) {
    const id = calls.call(name, { node: node ? node.value : null }, { label: `${name}(${node ? node.value : 'null'})` })
    if (node === null) {
      calls.returning(id, undefined)
      step(at('return', at(`function ${name}(node)`)), 'empty', `${side}: an empty place. There is nothing to visit, so this call returns at once.`, null)
      calls.leave(id, undefined)
      return
    }
    step(at(`function ${name}(node)`), 'call', `${side}: the node holding ${node.value}. ${order === 'pre' ? 'Visit it first, then its left subtree, then its right.' : order === 'in' ? 'Its left subtree comes first, then the node, then its right subtree.' : 'Both its subtrees come first; the node itself last.'}`, node)
    for (const part of BODY[order]) {
      if (part.startsWith('console')) {
        visit.push(node.value)
        visited.push(node)
        printed.push(String(node.value))
        step(at('console.log(node.value)'), 'visit', `Visit ${node.value}: print it. That is visit ${visit.length}.`, node, { found: [node] })
      } else {
        const child = part.includes('left') ? 'left' : 'right'
        walk(node[child], `The ${child} child of ${node.value}`)
      }
    }
    calls.returning(id, undefined)
    step(at(BODY[order][2].replace('NAME', name)), 'return', `Both subtrees of ${node.value} are done${order === 'post' ? ', and so is the node' : ''}. This call returns to the call that made it.`, node)
    calls.leave(id, undefined)
  }

  walk(root, 'The top')
  return recorder.finish(
    { answer: [...visit], text: visit.length ? `The ${order === 'pre' ? 'pre-order' : order === 'in' ? 'in-order' : 'post-order'} visit order is ${visit.join(', ')}: each node visited once.` : 'The tree is empty, so nothing was visited.' },
    { counted: `${plural(visit.length, 'node')} visited, with ${plural(calls.snapshot().tree.nodes.length, 'call')} in all.` },
  )
}

export default {
  id: 'tree-traversal',
  title: 'Depth first: pre-order, in-order and post-order',
  views: ['bintree', 'calls'],
  inputs: [TREE, ORDER],
  presets: [
    { label: 'The example, pre-order', input: { tree: [8, 3, 10, 1, 6, null, 14], order: 'pre' } },
    { label: 'An empty tree', input: { tree: [], order: 'in' } },
    { label: 'The example, in-order', input: { tree: [8, 3, 10, 1, 6, null, 14], order: 'in' } },
    { label: 'The example, post-order', input: { tree: [8, 3, 10, 1, 6, null, 14], order: 'post' } },
    { label: 'Leaning left', input: { tree: [4, 3, null, 2, null, null, null, 1], order: 'pre' } },
  ],
  random: () => {
    const tree = [Math.floor(Math.random() * 99)]
    for (let index = 1; index < 5 + Math.floor(Math.random() * 10); index += 1) tree.push(tree[Math.floor((index - 1) / 2)] === null || Math.random() < 0.25 ? null : Math.floor(Math.random() * 99))
    while (tree.at(-1) === null) tree.pop()
    return { tree, order: ['pre', 'in', 'post'][Math.floor(Math.random() * 3)] }
  },
  complexity: {
    time: 'Every node is visited once, and every empty place under a node is looked at once: the work grows in step with the number of nodes.',
    space: 'The waiting calls go as deep as the tree: about log₂ n for a bushy tree, up to n for a long thin one.',
  },
  trace,
}
