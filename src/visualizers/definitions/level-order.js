// Visiting a binary tree level by level, from the lesson on level-order
// traversal: a queue holds the nodes waiting their turn, and each node taken
// from the front puts its children at the back.
import { lineFinder } from '../codeLines'
import { MAKE_TREE, levelOrderText, pictureOfTree, plural, treeField } from '../treeOps'
import { createRecorder } from '../trace'

const TREE = treeField()

function trace({ tree }) {
  const code = `function levelOrder(root) {
  if (root === null) {
    return
  }
  const queue = [root]
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    console.log(node.value)
    if (node.left !== null) {
      queue.push(node.left)
    }
    if (node.right !== null) {
      queue.push(node.right)
    }
  }
}

const root = makeTree(${levelOrderText(tree)})
levelOrder(root)

// Helper: build a tree from its values, level by level.
${MAKE_TREE}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const { root, picture } = pictureOfTree(tree, 'the tree')
  const queue = []
  let front = 0
  const visit = []
  const visited = []
  const printed = []
  const step = (line, operation, note, node = null, extra = {}) =>
    recorder.step({
      line,
      operation,
      note,
      variables: { front },
      bintree: picture.snapshot(root, { pointers: { root, ...(node ? { node } : {}) }, visit: [...visit], done: [...visited], compared: queue.slice(front).filter((waiting) => waiting !== node), active: node ? [node] : [], ...extra }),
      queue: { name: 'queue', items: queue.slice(front).map((waiting) => waiting.value) },
      printed: [...printed],
    })

  step(at('const root = makeTree'), 'build', root ? `makeTree builds a tree of ${plural(picture.nodes.length, 'node')}.` : 'makeTree gives back null: the tree is empty.')
  step(at('if (root === null)'), 'check', root ? `There is a top node, ${root.value}.` : 'root is null: there is nothing to visit.')
  if (root) {
    queue.push(root)
    step(at('const queue = [root]'), 'enqueue', `The queue starts with the top node, ${root.value}.`, null, { changed: [root] })
    while (front < queue.length) {
      const node = queue[front]
      front++
      visit.push(node.value)
      visited.push(node)
      printed.push(String(node.value))
      step(at('console.log(node.value)'), 'visit', `Take ${node.value} from the front of the queue and visit it: print it.`, node, { found: [node] })
      for (const side of ['left', 'right']) {
        if (node[side] !== null) {
          queue.push(node[side])
          step(at(`queue.push(node.${side})`), 'enqueue', `Its ${side} child, ${node[side].value}, joins the back of the queue. It waits behind every node already there, so a whole level is visited before the next.`, node, { changed: [node[side]] })
        }
      }
    }
    step(at('while (front < queue.length)'), 'check', 'The queue is empty: every node has been visited.')
  }
  return recorder.finish(
    { answer: [...visit], text: visit.length ? `The level-order visit order is ${visit.join(', ')}: the top, then each level from left to right.` : 'The tree is empty, so nothing was visited.' },
    { counted: `${plural(visit.length, 'node')}, each joining the queue once and leaving it once.` },
  )
}

export default {
  id: 'level-order',
  title: 'Level by level, with a queue',
  views: ['bintree', 'queue', 'variables'],
  inputs: [TREE],
  presets: [
    { label: 'The example', input: { tree: [8, 3, 10, 1, 6, null, 14] } },
    { label: 'An empty tree', input: { tree: [] } },
    { label: 'One node', input: { tree: [5] } },
    { label: 'Full: 15 nodes', input: { tree: [8, 4, 12, 2, 6, 10, 14, 1, 3, 5, 7, 9, 11, 13, 15] } },
    { label: 'A long thin tree', input: { tree: [1, null, 2, null, null, null, 3] } },
  ],
  random: () => {
    const tree = [Math.floor(Math.random() * 99)]
    for (let index = 1; index < 5 + Math.floor(Math.random() * 10); index += 1) tree.push(tree[Math.floor((index - 1) / 2)] === null || Math.random() < 0.25 ? null : Math.floor(Math.random() * 99))
    while (tree.at(-1) === null) tree.pop()
    return { tree }
  },
  complexity: {
    time: 'Each node joins the queue once and leaves it once: the work grows in step with the number of nodes.',
    space: 'The queue holds up to one whole level at a time: about half the nodes, at the bottom of a full tree.',
  },
  trace,
}
