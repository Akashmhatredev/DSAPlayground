// Binary trees and binary search trees, for the tree visualizers.
//
// Trees here are real JavaScript nodes, { value, left, right }, built and
// changed by real code. TreePicture gives every node an id and turns the
// nodes into the bintree snapshot that TreeView draws. The programs shown on
// screen use the helpers below, written out in full, so that the code and the
// picture always agree.
import { formatField } from './inputs'

export const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

/** The input field for a tree typed in level order. */
export function treeField({ label = 'The tree, level by level', max = 99 } = {}) {
  return {
    name: 'tree',
    label,
    kind: 'tree',
    min: 0,
    max,
    maxItems: 15,
    hint: `Up to 15 places in level order, numbers from 0 to ${max} with - for an empty place: the top node, then its children, then theirs, left to right.`,
  }
}

/** The input field for the values a binary search tree is built from, in the order they are inserted. */
export function valuesField({ label = 'Values, in the order they are inserted', maxItems = 8 } = {}) {
  return {
    name: 'values',
    label,
    kind: 'number-list',
    min: 0,
    max: 99,
    minItems: 0,
    maxItems,
    hint: `From 0 to ${maxItems} whole numbers from 0 to 99, separated by commas. A value already in the tree is left out.`,
  }
}

/** A tree in level order as it is written in code: [4, 2, 6, null, 3]. */
export const levelOrderText = (values) => `[${values.map((value) => (value === null ? 'null' : value)).join(', ')}]`
export const listText = (field, values) => `[${formatField(field, values)}]`

// ------------------------------------------------------------ helpers shown

export const MAKE_TREE = `function makeTree(values) {
  const nodes = []
  for (const value of values) {
    if (value === null) {
      nodes.push(null)
    } else {
      nodes.push({ value: value, left: null, right: null })
    }
  }
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i] !== null && 2 * i + 1 < nodes.length) {
      nodes[i].left = nodes[2 * i + 1]
    }
    if (nodes[i] !== null && 2 * i + 2 < nodes.length) {
      nodes[i].right = nodes[2 * i + 2]
    }
  }
  if (nodes.length === 0) {
    return null
  }
  return nodes[0]
}
`

export const MAKE_BST = `function makeBST(values) {
  let root = null
  for (const value of values) {
    root = place(root, value)
  }
  return root
}

function place(node, value) {
  if (node === null) {
    return { value: value, left: null, right: null }
  }
  if (value < node.value) {
    node.left = place(node.left, value)
  } else if (value > node.value) {
    node.right = place(node.right, value)
  }
  return node
}
`

export const PRINT_IN_ORDER = `function printInOrder(root) {
  const values = []
  collect(root, values)
  if (values.length === 0) {
    console.log('empty')
  } else {
    console.log(values.join(' '))
  }
}

function collect(node, values) {
  if (node === null) {
    return
  }
  collect(node.left, values)
  values.push(node.value)
  collect(node.right, values)
}
`

// ------------------------------------------------------------ real trees

/** Real nodes from a level-order list with nulls, as makeTree builds them. Returns { root, nodes } in level order. */
export function buildTree(values) {
  const nodes = values.map((value) => (value === null ? null : { value, left: null, right: null }))
  nodes.forEach((node, index) => {
    if (node === null) return
    if (2 * index + 1 < nodes.length) node.left = nodes[2 * index + 1]
    if (2 * index + 2 < nodes.length) node.right = nodes[2 * index + 2]
  })
  return { root: nodes[0] ?? null, nodes: nodes.filter(Boolean) }
}

/** Real nodes of a binary search tree, as makeBST builds it. Returns { root, nodes } in the order they were made. */
export function buildBST(values) {
  const nodes = []
  let root = null
  for (const value of values) {
    if (root === null) {
      root = { value, left: null, right: null }
      nodes.push(root)
      continue
    }
    let node = root
    for (;;) {
      if (value === node.value) break
      const side = value < node.value ? 'left' : 'right'
      if (node[side] === null) {
        node[side] = { value, left: null, right: null }
        nodes.push(node[side])
        break
      }
      node = node[side]
    }
  }
  return { root, nodes }
}

/** The values of a tree in in-order: left subtree, the node, right subtree. */
export function inOrder(root) {
  const values = []
  const stack = []
  let node = root
  while (node || stack.length) {
    while (node) {
      stack.push(node)
      node = node.left
    }
    node = stack.pop()
    values.push(node.value)
    node = node.right
  }
  return values
}

/** The number of links on the longest path down from a node: -1 for no node, 0 for a lone node. */
export function heightOf(root) {
  if (!root) return -1
  let best = -1
  const jobs = [[root, 0]]
  while (jobs.length) {
    const [node, depth] = jobs.pop()
    best = Math.max(best, depth)
    if (node.left) jobs.push([node.left, depth + 1])
    if (node.right) jobs.push([node.right, depth + 1])
  }
  return best
}

// ------------------------------------------------------------ the picture

/**
 * Keeps an id for every real node, and the column each is drawn in. Columns
 * come from in-order, worked out once from every node the run will have:
 * `bySlot: 'value'` for a binary search tree (its in-order is the order of
 * its values, so a value keeps its column whatever happens to the links),
 * and in-order position for a tree that does not change shape.
 */
export class TreePicture {
  constructor({ name = 'the tree', bySlot = 'position' } = {}) {
    this.name = name
    this.bySlot = bySlot
    this.ids = new Map()
    this.nodes = []
    this.slots = {}
    this.gone = new Set()
  }

  add(node) {
    if (!this.ids.has(node)) {
      this.ids.set(node, `t${this.ids.size + 1}`)
      this.nodes.push(node)
    }
    return node
  }

  /** Gives every node its column: by in-order position of the tree as it is now, or by value among every value given. */
  placeColumns(root, values = []) {
    if (this.bySlot === 'value') {
      const all = [...new Set([...this.nodes.map((node) => node.value), ...values])].sort((a, b) => a - b)
      for (const node of this.nodes) this.slots[this.idOf(node)] = all.indexOf(node.value)
      this.columnOfValue = (value) => all.indexOf(value)
      return
    }
    inOrderNodes(root).forEach((node, column) => {
      this.slots[this.idOf(node)] = column
    })
  }

  /** A node made during the run, put in the column its value was given. */
  adopt(node) {
    this.add(node)
    if (this.columnOfValue) this.slots[this.idOf(node)] = this.columnOfValue(node.value)
    return node
  }

  forget(node) {
    this.gone.add(node)
  }

  idOf(node) {
    return node ? (this.ids.get(node) ?? null) : null
  }

  /** The snapshot for recorder.step: pointers is { name: node or null }, states are lists of nodes, notes is a Map(node -> text). */
  snapshot(root, { pointers = {}, visit = [], notes = new Map(), rewired = [], ...states } = {}) {
    const ids = (list) => (list ?? []).filter(Boolean).map((node) => this.idOf(node))
    const shown = this.nodes.filter((node) => !this.gone.has(node))
    return {
      name: this.name,
      root: this.idOf(root),
      nodes: shown.map((node) => ({ id: this.idOf(node), value: node.value, left: this.idOf(node.left), right: this.idOf(node.right) })),
      slots: this.slots,
      notes: Object.fromEntries([...notes].map(([node, text]) => [this.idOf(node), text])),
      pointers: Object.fromEntries(Object.entries(pointers).map(([name, node]) => [name, node ? this.idOf(node) : null])),
      visit,
      rewired: rewired.filter(({ node }) => node).map(({ node, side }) => ({ from: this.idOf(node), side })),
      ...Object.fromEntries(Object.entries(states).map(([state, list]) => [state, ids(list)])),
    }
  }
}

/** The nodes of a tree in in-order. */
export function inOrderNodes(root) {
  const found = []
  const stack = []
  let node = root
  while (node || stack.length) {
    while (node) {
      stack.push(node)
      node = node.left
    }
    node = stack.pop()
    found.push(node)
    node = node.right
  }
  return found
}

/** A picture of a tree typed in level order: the real nodes, every node added, columns by in-order position. */
export function pictureOfTree(values, name) {
  const { root, nodes } = buildTree(values)
  const picture = new TreePicture({ name })
  nodes.forEach((node) => picture.add(node))
  picture.placeColumns(root)
  return { root, picture }
}

/** A picture of a binary search tree built from values, with room in the columns for `extra` values the run will add. */
export function pictureOfBST(values, name, extra = []) {
  const { root, nodes } = buildBST(values)
  const picture = new TreePicture({ name, bySlot: 'value' })
  nodes.forEach((node) => picture.add(node))
  picture.placeColumns(root, extra)
  return { root, picture }
}
