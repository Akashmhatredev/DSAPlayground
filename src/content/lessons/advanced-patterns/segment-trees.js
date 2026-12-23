// Lesson 6 of "Advanced algorithm patterns". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'segment-trees',
  module: 'advanced-patterns',
  title: 'Segment trees: the total of any stretch',
  summary:
    'A segment tree keeps the total of every stretch made by halving a list, so a question about any stretch and a change to one value each take O(log n), for totals, smallest and largest values alike.',

  terms: [
    {
      term: 'segment tree',
      meaning: 'A binary tree in which every node holds the total (or the smallest, or the largest value) of a stretch of a list: the root node the whole list, each child half of its parent’s stretch, and each leaf node one value.',
    },
    {
      term: 'range query',
      meaning: 'A question about a stretch of a list, such as the total, the smallest or the largest of the values from position l to position r.',
    },
    {
      term: 'point update',
      meaning: 'A change to one value of a list, after which the answers to range queries must take the new value into account.',
    },
  ],

  intro: [
    'The last lesson’s Fenwick tree keeps running totals of a changing list, at O(log n) for each change and each total. It has one limit: it only works for things that can be taken away again, such as totals and counts. Ask it for the smallest value between positions 2 and 5, and it has no answer.',
    'This lesson’s tree has no such limit. It keeps an answer for every stretch you get by halving the list again and again, and any stretch you ask about is made of a few of those. Totals, smallest values, largest values: each takes O(log n) to ask about, or to change.',
  ],

  why: [
    'A weather station records a temperature every hour, and corrects a reading now and then. Someone asks: what was the coldest hour between 2 and 5? The warmest last week? With a plain list, each question means looking at every reading in the stretch. Running totals let you subtract your way to a total, but not to a smallest value: the coldest of hours 0 to 5 says nothing about the coldest of hours 2 to 5.',
    'Questions about stretches, mixed with changes to single values, turn up often enough to have their own names, and a tool that does both in O(log n). On a million readings, each question looks at no more than about 80 places, instead of up to a million.',
  ],

  analogy: [
    'Picture a big toolbox with a lid and trays that lift out. Taped to the lid is a label: “64 screws in all”. Lift the lid, and there are two trays, each with its own label: “30 screws” on the left, “34” on the right. Each tray opens into two smaller compartments, labelled the same way, down to the single compartments at the bottom.',
    'To find how many screws are in compartments 3 to 6, you do not open every compartment and count. You read the labels of the few trays that lie wholly inside the stretch you want, open only the trays that are partly inside it, and ignore the trays wholly outside it.',
    'When you add a screw to one compartment, you fix its label and the label of every tray above it, one per level. Half the skill is knowing which tool fits the job: for any stretch, and for the smallest or largest as well as the total, this is the tool.',
  ],

  beginner: [
    'A **segment tree** is a binary tree in which every node holds the total of a stretch of a list. The root node holds the whole list, each child holds half of its parent’s stretch, and each leaf node holds one value. It is built from the bottom up: the leaves are the values, and each parent is the sum of its two children.',
    'Take the values 5, 3, 8, 1, 6, 2, at positions 0 to 5. The root holds 0–5, total 25. Its children hold 0–2, total 16, and 3–5, total 9. Splitting again gives 0–1 (8), 2 (8), 3–4 (7) and 5 (2), and the last splits give the single values. The tree is kept in an array, much as a heap is, but counted from 1: place 1 is the root, and the children of place p are places 2p and 2p + 1. An array of 4n places is always enough.',
    'A **range query** asks about a stretch, such as the total of positions 1 to 4. It starts at the root, and at every node the node’s stretch is in one of three cases:',
    {
      type: 'list',
      items: [
        'No overlap: the stretch is wholly outside the one asked for. None of it counts. Give back 0, and look no further down.',
        'Inside: the stretch is wholly inside the one asked for. All of it counts. Give back the node’s total, and look no further down.',
        'Part overlap: some of it counts. Ask both children, and add up their answers.',
      ],
    },
    'For positions 1 to 4: the root, 0–5, is partly inside, so ask both children. 0–2 is partly inside, and so is its child 0–1, whose children are 0, outside, and 1, inside, worth 3. The leaf 2 is inside, worth 8. On the right, 3–5 is partly inside: 3–4 is inside, worth 7, and 5 is outside. The total is 3 + 8 + 7 = 18, from three nodes used whole.',
    'A **point update** changes one value. Walk down from the root to the leaf for that position, always into the half that holds it, change the leaf, and add up each node again on the way back up. Setting position 2 to 4 walks 0–5, 0–2 and then the leaf 2. On the way back, 0–2 becomes 8 + 4 = 12 and the root 12 + 9 = 21. Asked again, positions 1 to 4 total 3 + 4 + 7 = 14.',
    {
      type: 'code',
      code: {
        javascript: `const values = [5, 3, 8, 1, 6, 2]
const tree = []
for (let k = 0; k < 4 * values.length; k++) {
  tree.push(0)
}

function build(node, lo, hi) {
  if (lo === hi) {
    tree[node] = values[lo]
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  build(2 * node, lo, mid)
  build(2 * node + 1, mid + 1, hi)
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}

function sum(node, lo, hi, l, r) {
  if (r < lo || hi < l) {
    return 0
  }
  if (l <= lo && hi <= r) {
    return tree[node]
  }
  const mid = Math.floor((lo + hi) / 2)
  return sum(2 * node, lo, mid, l, r) + sum(2 * node + 1, mid + 1, hi, l, r)
}

build(1, 0, values.length - 1)
console.log(tree[1])
console.log(sum(1, 0, values.length - 1, 1, 4))
`,
      },
      caption: 'Prints 25, then 18.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the toolbox',
      text: 'Each node is a tray with a label. A range query reads the labels of the trays wholly inside the stretch, opens only the trays partly inside it, and ignores the rest. A point update fixes one compartment’s label and every label above it.',
    },
  ],

  technical: [
    'Each call is told the stretch of its node, lo to hi; the root is place 1 with 0 to n − 1. A node splits at mid = Math.floor((lo + hi) / 2): its left child holds lo to mid and its right child mid + 1 to hi. The halves never overlap and never leave a gap, and a node with lo === hi is a leaf.',
    'The tree is about log₂ n levels high. Building visits every node once, and there are fewer than 2n nodes: O(n). A point update walks one path from the root to a leaf and back up it, one node per level: O(log n).',
    'A range query is O(log n) too, which takes a moment to see. On any level, a node partly inside the query must hold one of the query’s two ends, so at most two nodes per level are partly inside, and only those ask their children. So at most four nodes are looked at on each level, about 4 log₂ n in all. The query for 1 to 4 above looked at 9 places and used 3 of them whole.',
    'Why 4n places? When n is a power of two the tree is a perfect binary tree and needs 2n places. Otherwise the last level is ragged and the numbering can run on further: 6 values use places up to 13. 4n is always enough, and the places never used just hold 0.',
    'Other questions need two changes: how a node combines its children’s answers, and what a node with no overlap gives back. For the smallest value, combine with `Math.min` and give back `Infinity`, a value that never wins. For the largest, use `Math.max` and `-Infinity`. Any way of combining works as long as the grouping does not matter, as with +, the smallest and the largest.',
    {
      type: 'code',
      code: {
        javascript: `const values = [5, 3, 8, 1, 6, 2]
const n = values.length
const tree = []
for (let k = 0; k < 4 * n; k++) {
  tree.push(0)
}

function build(node, lo, hi) {
  if (lo === hi) {
    tree[node] = values[lo]
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  build(2 * node, lo, mid)
  build(2 * node + 1, mid + 1, hi)
  tree[node] = Math.min(tree[2 * node], tree[2 * node + 1])
}

function smallest(node, lo, hi, l, r) {
  if (r < lo || hi < l) {
    return Infinity
  }
  if (l <= lo && hi <= r) {
    return tree[node]
  }
  const mid = Math.floor((lo + hi) / 2)
  return Math.min(smallest(2 * node, lo, mid, l, r), smallest(2 * node + 1, mid + 1, hi, l, r))
}

function change(node, lo, hi, i, x) {
  if (lo === hi) {
    tree[node] = x
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  if (i <= mid) {
    change(2 * node, lo, mid, i, x)
  } else {
    change(2 * node + 1, mid + 1, hi, i, x)
  }
  tree[node] = Math.min(tree[2 * node], tree[2 * node + 1])
}

build(1, 0, n - 1)
console.log(smallest(1, 0, n - 1, 1, 4))
change(1, 0, n - 1, 3, 9)
console.log(smallest(1, 0, n - 1, 1, 4))
`,
      },
      caption: 'Prints 1, then 3.',
    },
    'Compared with a Fenwick tree: the Fenwick tree is shorter, uses n + 1 places instead of 4n, and is usually quicker, but it only handles what can be taken away again. The segment tree handles the smallest, the largest and more, and with an extra trick it can even change a whole stretch at once. Positions here count from 0, not 1.',
  ],

  figures: [
    {
      figure: 'segment-stretches',
      caption:
        'The segment tree of 5, 3, 8, 1, 6, 2, each node marked with its stretch. The range query for positions 1 to 4 uses three nodes whole (1, 2 and 3–4: 3 + 8 + 7 = 18), opens the nodes partly inside, and stops at the two nodes wholly outside.',
    },
  ],

  walkthrough: {
    intro: 'A segment tree of totals for the lesson’s six values: built, asked for positions 1 to 4, changed at position 2, and asked again.',
    code: {
      javascript: `const values = [5, 3, 8, 1, 6, 2]
const n = values.length
const tree = []
for (let k = 0; k < 4 * n; k++) {
  tree.push(0)
}

function build(node, lo, hi) {
  if (lo === hi) {
    tree[node] = values[lo]
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  build(2 * node, lo, mid)
  build(2 * node + 1, mid + 1, hi)
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}

function sum(node, lo, hi, l, r) {
  if (r < lo || hi < l) {
    return 0
  }
  if (l <= lo && hi <= r) {
    return tree[node]
  }
  const mid = Math.floor((lo + hi) / 2)
  return sum(2 * node, lo, mid, l, r) + sum(2 * node + 1, mid + 1, hi, l, r)
}

function change(node, lo, hi, i, x) {
  if (lo === hi) {
    tree[node] = x
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  if (i <= mid) {
    change(2 * node, lo, mid, i, x)
  } else {
    change(2 * node + 1, mid + 1, hi, i, x)
  }
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}

build(1, 0, n - 1)
console.log('total: ' + tree[1])
console.log('1 to 4: ' + sum(1, 0, n - 1, 1, 4))
change(1, 0, n - 1, 2, 4)
console.log('total: ' + tree[1])
console.log('1 to 4: ' + sum(1, 0, n - 1, 1, 4))
`,
    },
    steps: [
      { lines: [1, 6], text: 'Six values, and a tree array of 4 × 6 = 24 zeros.' },
      { lines: [44], text: 'Build from the root: place 1, positions 0 to 5.' },
      { lines: [8, 17], text: 'A leaf takes its value. Any other node splits at mid, builds both children, then adds their totals. The root ends at 25, its children at 16 and 9.' },
      { lines: [45], text: 'Print the root’s total, 25: the whole list.' },
      { lines: [46], text: 'A range query: the total of positions 1 to 4, starting at the root.' },
      { lines: [26, 27], text: 'Part overlap: the root (0–5), then 0–2, 0–1 and 3–5 each ask both children and add up their answers.' },
      { lines: [19, 22], text: 'No overlap: the leaves 0 and 5 lie outside 1 to 4, so each gives back 0.' },
      { lines: [23, 25], text: 'Inside: the leaf 1 (3), the leaf 2 (8) and the node 3–4 (7) give back their totals. 3 + 8 + 7 = 18 is printed.' },
      { lines: [47], text: 'A point update: set position 2 to 4.' },
      { lines: [30, 42], text: 'Position 2 is in the left half of 0–5, then in the right half of 0–2: the leaf 2. It becomes 4, and on the way back 0–2 becomes 12 and the root 21.' },
      { lines: [48, 49], text: 'Print the new total, 21, and positions 1 to 4 again: 3 + 4 + 7 = 14.' },
    ],
    output: ['total: 25', '1 to 4: 18', 'total: 21', '1 to 4: 14'],
  },

  complexity: {
    time: {
      summary: 'O(log n) for each range query or point update on n values, and O(n) to build.',
      best: 'A range query for the whole list is answered at the root in one step. A point update always walks the full height, about log₂ n nodes.',
      average: 'A typical range query looks at a few nodes on each of the about log₂ n levels.',
      worst: 'At most four nodes on each level: about 4 log₂ n for a range query, and one path down and back for a point update.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'The tree has about log₂ n levels, because each level halves the stretches.',
        'At most two nodes per level are partly inside a query, so no more than four per level are looked at.',
        'A point update visits one node per level on the way down and the same nodes on the way up.',
      ],
    },
    space: {
      summary: 'O(n): an array of 4n places, plus about log₂ n calls waiting for each other.',
      growth: 'linear',
      why: ['Fewer than 2n nodes are used, kept in at most 4n places.', 'The calls go about log₂ n deep.'],
    },
  },

  prosCons: {
    pros: [
      'Both a range query and a point update take O(log n).',
      'It answers the smallest and the largest of a stretch, not just the total.',
      'It is built in O(n), and the same code serves many questions by changing how two answers combine.',
    ],
    cons: [
      'It needs 4n places, where a Fenwick tree needs n + 1.',
      'It is longer to write than a Fenwick tree, and each case is a chance for an off-by-one mistake.',
      'For a list that never changes and only totals, prefix sums are simpler and answer in O(1).',
    ],
  },

  mistakes: [
    {
      title: 'Giving back 0 for no overlap in a minimum tree',
      text: 'A node with no overlap must give back a value that changes nothing when combined. For totals that is 0, but for the smallest value it is `Infinity`: a 0 would win every comparison, and every answer would be 0.',
    },
    {
      title: 'Forgetting to add up the nodes on the way back up',
      text: 'A point update that changes the leaf and stops leaves every node above it holding the old total. The next range query reads those nodes whole and gives the old answer. Every node on the path must be worked out again from its children.',
    },
    {
      title: 'Splitting into halves that overlap',
      text: 'The children must hold lo to mid and mid + 1 to hi. Splitting into lo to mid and mid to hi gives both halves the middle position, and a node holding two positions, such as 0 to 1, calls itself with 0 to 1 again for ever.',
      wrong: {
        javascript: `const values = [5, 3]
const tree = [0, 0, 0, 0, 0, 0, 0, 0]
function build(node, lo, hi) {
  if (lo === hi) {
    tree[node] = values[lo]
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  build(2 * node, lo, mid)
  build(2 * node + 1, mid, hi)
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}
build(1, 0, 1)
`,
      },
      right: {
        javascript: `const values = [5, 3]
const tree = [0, 0, 0, 0, 0, 0, 0, 0]
function build(node, lo, hi) {
  if (lo === hi) {
    tree[node] = values[lo]
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  build(2 * node, lo, mid)
  build(2 * node + 1, mid + 1, hi)
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}
build(1, 0, 1)
console.log(tree[1])
`,
      },
    },
  ],

  applications: [
    {
      title: 'The coldest and warmest readings',
      text: 'Readings that keep arriving and are sometimes corrected, with questions such as “the lowest between 2 and 5”, are exactly the mix of range queries and point updates a segment tree answers in O(log n) each.',
    },
    {
      title: 'Area covered by rectangles',
      text: 'The area covered by many overlapping rectangles can be found by sweeping a line across them, as in the line sweep lesson, while a segment tree keeps track of how much of the sweep line is covered as rectangles start and end.',
    },
    {
      title: 'Programming contests',
      text: 'Questions about stretches of a list mixed with changes are a standard kind of contest problem, and the segment tree is the usual tool for them, often with the smallest or largest value instead of a total.',
    },
  ],

  interview: [
    {
      id: 'segment-trees-choose',
      level: 'intermediate',
      type: 'concept',
      question: 'Fenwick tree or segment tree: how do you choose between them?',
      expects:
        'Both do range queries and point updates in O(log n). A Fenwick tree is shorter and uses n + 1 places, but needs an answer that can be taken away again, such as a total. A segment tree uses 4n places and more code, but handles minimum, maximum and similar, and can be extended to change whole stretches.',
      approach: 'Ask what the question combines, and whether it can be undone.',
      steps: [
        'Totals or counts only: either works; a Fenwick tree is quicker to write.',
        'Smallest or largest of a stretch: a segment tree, because a minimum cannot be subtracted.',
        'A list that never changes: neither; prefix sums answer totals in O(1).',
      ],
      why: 'A Fenwick tree finds a stretch as the difference of two running totals; a segment tree builds it from whole nodes and never needs to take anything away.',
      alternatives: [],
      hints: ['Can you take a minimum back out of a combined answer?', 'A Fenwick tree finds the total of l to r as total(r) minus total(l − 1). What would “minus” mean for a minimum?'],
      followUps: ['What would you use for the smallest value of a list that never changes?'],
    },
    {
      id: 'segment-trees-query',
      level: 'intermediate',
      type: 'complexity',
      question: 'Describe how a range query works on a segment tree, and why it looks at only O(log n) nodes.',
      expects:
        'Recurse from the root; at each node, no overlap returns the neutral value, inside returns the node’s answer, part overlap combines both children. At most two nodes per level are partly inside, because each holds one end of the query, so at most four per level are visited.',
      approach: 'Name the three cases first, then count the nodes per level.',
      steps: [
        'Start at the root with its stretch, 0 to n − 1.',
        'No overlap: give back 0, or Infinity for a minimum.',
        'Inside: give back the node’s answer.',
        'Part overlap: ask both children and combine.',
        'Only nodes holding an end of the query are partly inside: two per level, so about 4 log₂ n nodes in all.',
      ],
      why: 'Every node wholly inside or outside stops at once; only the two edges of the query cause any further work.',
      complexity: {
        time: 'O(log n): at most four nodes on each of about log₂ n levels.',
        space: 'O(log n) for the calls waiting, one for each level.',
      },
      answer: { time: 'logarithmic' },
      alternatives: [],
      hints: ['When can a node answer without asking its children?', 'Which nodes can be partly inside the query?'],
      followUps: ['How does a point update differ?'],
    },
    {
      id: 'segment-trees-maximum',
      level: 'advanced',
      type: 'coding',
      question:
        'Build a structure over a list that gives the largest value of any stretch and lets single values change, each in O(log n). Write it as three functions, `build`, `largest` and `change`; the tests call `runAll(list, actions)`, which the starter gives you.',
      expects: 'A segment tree that combines with Math.max and gives back -Infinity for no overlap; build, query and change as for totals.',
      approach: 'Take the segment tree of totals and change only how two answers combine and what an outside node gives back.',
      steps: [
        'Build: a leaf holds its value; a parent holds the larger of its children.',
        'Query: no overlap gives -Infinity, inside gives the node, part overlap the larger of both children.',
        'Change: walk down to the leaf, set it, and recompute the larger child on the way up.',
      ],
      code: {
        javascript: `let values = []
let tree = []

function build(node, lo, hi) {
  if (lo === hi) {
    tree[node] = values[lo]
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  build(2 * node, lo, mid)
  build(2 * node + 1, mid + 1, hi)
  tree[node] = Math.max(tree[2 * node], tree[2 * node + 1])
}

function largest(node, lo, hi, l, r) {
  if (r < lo || hi < l) {
    return -Infinity
  }
  if (l <= lo && hi <= r) {
    return tree[node]
  }
  const mid = Math.floor((lo + hi) / 2)
  return Math.max(largest(2 * node, lo, mid, l, r), largest(2 * node + 1, mid + 1, hi, l, r))
}

function change(node, lo, hi, i, x) {
  if (lo === hi) {
    tree[node] = x
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  if (i <= mid) {
    change(2 * node, lo, mid, i, x)
  } else {
    change(2 * node + 1, mid + 1, hi, i, x)
  }
  tree[node] = Math.max(tree[2 * node], tree[2 * node + 1])
}

function runAll(list, actions) {
  values = list
  tree = []
  for (let k = 0; k < 4 * values.length; k++) {
    tree.push(0)
  }
  const n = values.length
  build(1, 0, n - 1)
  const answers = []
  for (const [kind, a, b] of actions) {
    if (kind === 'largest') {
      answers.push(largest(1, 0, n - 1, a, b))
    } else {
      change(1, 0, n - 1, a, b)
    }
  }
  return answers
}

console.log(runAll([5, 3, 8, 1, 6, 2], [['largest', 1, 4], ['change', 2, 0], ['largest', 1, 4]]).join(' '))
`,
      },
      why: 'The largest of a stretch is the largest of the largests of any pieces that cover it exactly, so whole nodes can be combined just as totals are.',
      complexity: { time: 'O(n) to build, O(log n) per query or change.', space: 'O(n).' },
      alternatives: ['Look through the stretch each time: O(n) per query, O(1) per change.'],
      hints: ['Start from the segment tree of totals. Which two things change when it keeps the largest instead?', 'What is the largest of nothing? It must never win.'],
      run: {
        kind: 'function',
        functionName: 'runAll',
        starter: {
          javascript: `let values = []
let tree = []

function build(node, lo, hi) {
  // Fill tree[node] with the largest of values[lo] to values[hi], building its children first
}

function largest(node, lo, hi, l, r) {
  // Return the largest value from position l to position r; this node covers lo to hi
  return 0
}

function change(node, lo, hi, i, x) {
  // Set position i to x, then fix every node above it
}

// Helper: do not change this. It builds the tree over list, then runs each action:
// ['largest', l, r] gives back an answer, ['change', i, x] changes a value.
function runAll(list, actions) {
  values = list
  tree = []
  for (let k = 0; k < 4 * values.length; k++) {
    tree.push(0)
  }
  const n = values.length
  build(1, 0, n - 1)
  const answers = []
  for (const [kind, a, b] of actions) {
    if (kind === 'largest') {
      answers.push(largest(1, 0, n - 1, a, b))
    } else {
      change(1, 0, n - 1, a, b)
    }
  }
  return answers
}
`,
        },
        tests: [
          { args: [[5, 3, 8, 1, 6, 2], [['largest', 1, 4], ['change', 2, 0], ['largest', 1, 4]]], returns: [8, 6] },
          { args: [[7], [['largest', 0, 0], ['change', 0, -3], ['largest', 0, 0]]], returns: [7, -3] },
          { args: [[1, 2, 3, 4], [['largest', 0, 3], ['largest', 0, 1], ['largest', 3, 3]]], returns: [4, 2, 4] },
          { args: [[-5, -2, -9], [['largest', 0, 2], ['largest', 2, 2]]], returns: [-2, -9] },
          { args: [[4, 4, 4, 4, 4], [['change', 3, 10], ['largest', 0, 2], ['largest', 2, 4]]], returns: [4, 10] },
          { args: [[2, 9, 4, 7, 1, 8, 3], [['largest', 2, 4], ['change', 3, 0], ['largest', 2, 4], ['largest', 0, 6]]], returns: [7, 4, 9] },
        ],
      },
      followUps: ['How would you also give back where the largest value is?'],
    },
  ],

  exercises: [
    {
      id: 'segment-trees-sums',
      title: 'Totals with changes',
      level: 'intermediate',
      kind: 'function',
      functionName: 'rangeSums',
      prompt: [
        'Write `rangeSums(values, commands)`. Positions count from 0. Each command is either `[\'set\', i, x]`, which makes the value at position i equal to x, or `[\'sum\', l, r]`, which asks for the total of positions l to r.',
        'Return an array of the totals asked for, in order. Use a segment tree, so that each command takes about log₂ n steps.',
      ],
      examples: [
        { input: "rangeSums([5, 3, 8, 1, 6, 2], [['sum', 1, 4], ['set', 2, 4], ['sum', 1, 4]])", output: '[18, 14]' },
        { input: "rangeSums([7], [['sum', 0, 0], ['set', 0, -3], ['sum', 0, 0]])", output: '[7, -3]' },
      ],
      constraints: ['From 1 to 1,000 values and up to 1,000 commands.', 'Every position is inside the list, and l is never after r.'],
      starter: {
        javascript: `function rangeSums(values, commands) {
  const answers = []
  // Your code here
  return answers
}
`,
      },
      tests: [
        { args: [[5, 3, 8, 1, 6, 2], [['sum', 1, 4], ['set', 2, 4], ['sum', 1, 4]]], returns: [18, 14] },
        { args: [[7], [['sum', 0, 0], ['set', 0, -3], ['sum', 0, 0]]], returns: [7, -3] },
        { args: [[1, 2, 3], [['set', 1, 10]]], returns: [] },
        { args: [[4, 4, 4, 4], [['sum', 0, 3], ['set', 3, 0], ['sum', 2, 3], ['sum', 3, 3]]], returns: [16, 4, 0] },
        { args: [[2, 9, 4, 7, 1], [['sum', 0, 4], ['sum', 2, 2], ['set', 0, 5], ['sum', 0, 1]]], returns: [23, 4, 14] },
        { args: [[3, 1, 4, 1, 5, 9, 2, 6], [['sum', 1, 6], ['set', 7, 0], ['sum', 3, 7]]], returns: [22, 17] },
      ],
      hints: [
        'Make a tree array of 4n zeros and build it from place 1, positions 0 to n − 1.',
        'A sum command is a range query with the three cases: no overlap, inside, part overlap.',
        'A set command walks down to the leaf, sets it, and adds up each node again on the way back.',
      ],
      solutions: [
        {
          title: 'A segment tree',
          code: {
            javascript: `function rangeSums(values, commands) {
  const n = values.length
  const tree = []
  for (let k = 0; k < 4 * n; k++) {
    tree.push(0)
  }

  function build(node, lo, hi) {
    if (lo === hi) {
      tree[node] = values[lo]
      return
    }
    const mid = Math.floor((lo + hi) / 2)
    build(2 * node, lo, mid)
    build(2 * node + 1, mid + 1, hi)
    tree[node] = tree[2 * node] + tree[2 * node + 1]
  }

  function sum(node, lo, hi, l, r) {
    if (r < lo || hi < l) {
      return 0
    }
    if (l <= lo && hi <= r) {
      return tree[node]
    }
    const mid = Math.floor((lo + hi) / 2)
    return sum(2 * node, lo, mid, l, r) + sum(2 * node + 1, mid + 1, hi, l, r)
  }

  function change(node, lo, hi, i, x) {
    if (lo === hi) {
      tree[node] = x
      return
    }
    const mid = Math.floor((lo + hi) / 2)
    if (i <= mid) {
      change(2 * node, lo, mid, i, x)
    } else {
      change(2 * node + 1, mid + 1, hi, i, x)
    }
    tree[node] = tree[2 * node] + tree[2 * node + 1]
  }

  build(1, 0, n - 1)
  const answers = []
  for (const [name, a, b] of commands) {
    if (name === 'set') {
      change(1, 0, n - 1, a, b)
    } else {
      answers.push(sum(1, 0, n - 1, a, b))
    }
  }
  return answers
}
`,
          },
          explanation: 'Build once in O(n). Each sum uses whole nodes inside the stretch and opens only the nodes partly inside it; each set fixes one path from a leaf to the root.',
          complexity: { time: 'O(n + q log n) for n values and q commands.', space: 'O(n).' },
        },
        {
          title: 'Keep the list and add up each stretch',
          code: {
            javascript: `function rangeSums(values, commands) {
  const list = values.slice()
  const answers = []
  for (const [name, a, b] of commands) {
    if (name === 'set') {
      list[a] = b
    } else {
      let total = 0
      for (let p = a; p <= b; p++) {
        total = total + list[p]
      }
      answers.push(total)
    }
  }
  return answers
}
`,
          },
          explanation: 'A set is one step, but every sum walks its whole stretch. Fine for short lists or few questions.',
          complexity: { time: 'O(q × n) at worst.', space: 'O(n) for the copy.' },
        },
      ],
    },
    {
      id: 'segment-trees-minimums',
      title: 'The smallest of a stretch, with changes',
      level: 'advanced',
      kind: 'function',
      functionName: 'rangeMinimums',
      prompt: [
        'Write `rangeMinimums(values, commands)`. Positions count from 0. Each command is either `[\'set\', i, x]` or `[\'min\', l, r]`, which asks for the smallest value from position l to position r.',
        'Return an array of the answers to the min commands, in order. A Fenwick tree cannot do this; a segment tree can.',
      ],
      examples: [
        { input: "rangeMinimums([5, 3, 8, 1, 6, 2], [['min', 0, 2], ['min', 1, 4], ['set', 3, 9], ['min', 1, 4]])", output: '[3, 1, 3]' },
        { input: "rangeMinimums([4, -2, 6], [['min', 0, 2], ['set', 1, 5], ['min', 0, 2]])", output: '[-2, 4]' },
      ],
      constraints: ['From 1 to 1,000 values and up to 1,000 commands.', 'Values may be negative. Every position is inside the list, and l is never after r.'],
      starter: {
        javascript: `function rangeMinimums(values, commands) {
  const answers = []
  // Your code here
  return answers
}
`,
      },
      tests: [
        { args: [[5, 3, 8, 1, 6, 2], [['min', 0, 2], ['min', 1, 4], ['set', 3, 9], ['min', 1, 4]]], returns: [3, 1, 3] },
        { args: [[7], [['min', 0, 0]]], returns: [7] },
        { args: [[4, -2, 6], [['min', 0, 2], ['set', 1, 5], ['min', 0, 2]]], returns: [-2, 4] },
        { args: [[2, 2, 2, 2], [['min', 1, 3], ['set', 2, 1], ['min', 0, 1], ['min', 2, 3]]], returns: [2, 2, 1] },
        { args: [[9, 8, 7], [['set', 0, 1]]], returns: [] },
        { args: [[10, 20, 30, 40, 50], [['min', 1, 3], ['set', 2, 5], ['min', 0, 4], ['min', 3, 4]]], returns: [20, 5, 40] },
      ],
      hints: [
        'Start from the segment tree of totals.',
        'Combine two children with Math.min instead of +.',
        'A node with no overlap must give back something that never wins a Math.min: Infinity.',
      ],
      solutions: [
        {
          title: 'A segment tree of smallest values',
          code: {
            javascript: `function rangeMinimums(values, commands) {
  const n = values.length
  const tree = []
  for (let k = 0; k < 4 * n; k++) {
    tree.push(0)
  }

  function build(node, lo, hi) {
    if (lo === hi) {
      tree[node] = values[lo]
      return
    }
    const mid = Math.floor((lo + hi) / 2)
    build(2 * node, lo, mid)
    build(2 * node + 1, mid + 1, hi)
    tree[node] = Math.min(tree[2 * node], tree[2 * node + 1])
  }

  function smallest(node, lo, hi, l, r) {
    if (r < lo || hi < l) {
      return Infinity
    }
    if (l <= lo && hi <= r) {
      return tree[node]
    }
    const mid = Math.floor((lo + hi) / 2)
    return Math.min(smallest(2 * node, lo, mid, l, r), smallest(2 * node + 1, mid + 1, hi, l, r))
  }

  function change(node, lo, hi, i, x) {
    if (lo === hi) {
      tree[node] = x
      return
    }
    const mid = Math.floor((lo + hi) / 2)
    if (i <= mid) {
      change(2 * node, lo, mid, i, x)
    } else {
      change(2 * node + 1, mid + 1, hi, i, x)
    }
    tree[node] = Math.min(tree[2 * node], tree[2 * node + 1])
  }

  build(1, 0, n - 1)
  const answers = []
  for (const [name, a, b] of commands) {
    if (name === 'set') {
      change(1, 0, n - 1, a, b)
    } else {
      answers.push(smallest(1, 0, n - 1, a, b))
    }
  }
  return answers
}
`,
          },
          explanation: 'Each node holds the smallest value of its stretch. The smallest of a stretch is the smallest of the whole nodes that cover it, so the three cases work exactly as for totals, with Infinity standing for “nothing here”.',
          complexity: { time: 'O(n + q log n).', space: 'O(n).' },
        },
        {
          title: 'Keep the list and look through each stretch',
          code: {
            javascript: `function rangeMinimums(values, commands) {
  const list = values.slice()
  const answers = []
  for (const [name, a, b] of commands) {
    if (name === 'set') {
      list[a] = b
    } else {
      let low = Infinity
      for (let p = a; p <= b; p++) {
        low = Math.min(low, list[p])
      }
      answers.push(low)
    }
  }
  return answers
}
`,
          },
          explanation: 'Each min command looks at every value in its stretch. Simple, and slow when stretches are long and questions many.',
          complexity: { time: 'O(q × n) at worst.', space: 'O(n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'segment-tree',
    input: {
      values: [5, 3, 8, 1, 6, 2],
      commands: [
        { command: 'sum', args: [1, 4] },
        { command: 'set', args: [2, 4] },
        { command: 'sum', args: [1, 4] },
      ],
    },
    intro: 'The lesson’s six values. Watch the tree being built from the bottom up, then the range query for 1 to 4 stop at nodes wholly inside or outside, the point update walk down to position 2 and back up, and the same query give 14.',
  },

  experiment: {
    visualizer: 'segment-tree',
    intro: 'Choose values and commands. Before each run, predict which nodes a range query uses whole and which path a point update walks.',
    tasks: [
      'On the example, predict which three places sum 1 4 uses whole, then check.',
      'Change the first command to sum 0 5. Predict how many places it looks at, then check.',
      'Press “Eight values”. Predict the places set 7 0 walks down through, then check.',
      'Press “Positions that do not exist”. Predict what each of the three commands prints.',
    ],
  },

  quiz: [
    {
      id: 'segment-trees-quiz-case',
      type: 'choice',
      question: 'A node holds positions 3 to 5. A range query asks for positions 1 to 4. Which case is the node in?',
      options: [
        { text: 'Part overlap: ask both children.', correct: true, why: 'Positions 3 and 4 are inside the query, but 5 is not, so the node’s total cannot be used whole.' },
        { text: 'Inside: give back its total.', why: 'Its total includes position 5, which the query does not ask for.' },
        { text: 'No overlap: give back 0.', why: 'Positions 3 and 4 are in both stretches, so they overlap.' },
        { text: 'It is a leaf, so it gives back its value.', why: 'A leaf holds one position; this node holds three.' },
      ],
    },
    {
      id: 'segment-trees-quiz-build',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const values = [4, 1, 3, 2]
const tree = []
for (let k = 0; k < 4 * values.length; k++) {
  tree.push(0)
}

function build(node, lo, hi) {
  if (lo === hi) {
    tree[node] = values[lo]
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  build(2 * node, lo, mid)
  build(2 * node + 1, mid + 1, hi)
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}

build(1, 0, values.length - 1)
console.log(tree[1] + ' ' + tree[2] + ' ' + tree[3])
console.log(tree[4] + ' ' + tree[5] + ' ' + tree[6] + ' ' + tree[7])
`,
      },
      answer: ['10 5 5', '4 1 3 2'],
      why: 'The root, place 1, holds all four values: 10. Its children hold positions 0–1 (4 + 1 = 5) and 2–3 (3 + 2 = 5). Places 4 to 7 are the leaves, the values themselves.',
    },
    {
      id: 'segment-trees-quiz-wrong-half',
      type: 'bug',
      question: 'This should set position 2 to 4 and print 14, the total of positions 1 to 4. It prints 21. Which line is wrong?',
      code: {
        javascript: `const values = [5, 3, 8, 1, 6, 2]
const n = values.length
const tree = []
for (let k = 0; k < 4 * n; k++) {
  tree.push(0)
}

function build(node, lo, hi) {
  if (lo === hi) {
    tree[node] = values[lo]
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  build(2 * node, lo, mid)
  build(2 * node + 1, mid + 1, hi)
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}

function sum(node, lo, hi, l, r) {
  if (r < lo || hi < l) {
    return 0
  }
  if (l <= lo && hi <= r) {
    return tree[node]
  }
  const mid = Math.floor((lo + hi) / 2)
  return sum(2 * node, lo, mid, l, r) + sum(2 * node + 1, mid + 1, hi, l, r)
}

function change(node, lo, hi, i, x) {
  if (lo === hi) {
    tree[node] = x
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  if (i < mid) {
    change(2 * node, lo, mid, i, x)
  } else {
    change(2 * node + 1, mid + 1, hi, i, x)
  }
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}

build(1, 0, n - 1)
change(1, 0, n - 1, 2, 4)
console.log(sum(1, 0, n - 1, 1, 4))
`,
      },
      line: 36,
      fixed: {
        javascript: `const values = [5, 3, 8, 1, 6, 2]
const n = values.length
const tree = []
for (let k = 0; k < 4 * n; k++) {
  tree.push(0)
}

function build(node, lo, hi) {
  if (lo === hi) {
    tree[node] = values[lo]
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  build(2 * node, lo, mid)
  build(2 * node + 1, mid + 1, hi)
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}

function sum(node, lo, hi, l, r) {
  if (r < lo || hi < l) {
    return 0
  }
  if (l <= lo && hi <= r) {
    return tree[node]
  }
  const mid = Math.floor((lo + hi) / 2)
  return sum(2 * node, lo, mid, l, r) + sum(2 * node + 1, mid + 1, hi, l, r)
}

function change(node, lo, hi, i, x) {
  if (lo === hi) {
    tree[node] = x
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  if (i <= mid) {
    change(2 * node, lo, mid, i, x)
  } else {
    change(2 * node + 1, mid + 1, hi, i, x)
  }
  tree[node] = tree[2 * node] + tree[2 * node + 1]
}

build(1, 0, n - 1)
change(1, 0, n - 1, 2, 4)
console.log(sum(1, 0, n - 1, 1, 4))
`,
      },
      fixedPrints: ['14'],
      why: 'The left child holds lo to mid, mid included. At the root, mid is 2, so position 2 belongs on the left, but `i < mid` sends it right, into 3–5, and the walk ends up changing position 3 instead.',
    },
    {
      id: 'segment-trees-quiz-min-outside',
      type: 'blank',
      question: 'This segment tree keeps the smallest value of each stretch. Fill in what a node with no overlap gives back, so that the program prints 1, the smallest of positions 1 to 4.',
      code: {
        javascript: `const values = [5, 3, 8, 1, 6, 2]
const n = values.length
const tree = []
for (let k = 0; k < 4 * n; k++) {
  tree.push(0)
}

function build(node, lo, hi) {
  if (lo === hi) {
    tree[node] = values[lo]
    return
  }
  const mid = Math.floor((lo + hi) / 2)
  build(2 * node, lo, mid)
  build(2 * node + 1, mid + 1, hi)
  tree[node] = Math.min(tree[2 * node], tree[2 * node + 1])
}

function smallest(node, lo, hi, l, r) {
  if (r < lo || hi < l) {
    return ___
  }
  if (l <= lo && hi <= r) {
    return tree[node]
  }
  const mid = Math.floor((lo + hi) / 2)
  return Math.min(smallest(2 * node, lo, mid, l, r), smallest(2 * node + 1, mid + 1, hi, l, r))
}

build(1, 0, n - 1)
console.log(smallest(1, 0, n - 1, 1, 4))
`,
      },
      answers: ['Infinity'],
      prints: ['1'],
      why: 'A node outside the stretch must not change the answer, so it gives back a value that never wins a Math.min: Infinity. With 0, as for totals, every answer would be 0.',
    },
    {
      id: 'segment-trees-quiz-update',
      type: 'order',
      question: 'Put the steps of the point update “set position 2 to 4” on the tree of 5, 3, 8, 1, 6, 2 in order.',
      steps: [
        'Start at the root, which holds positions 0 to 5.',
        'Position 2 is in its left half: go down to the node for 0 to 2.',
        'Position 2 is in that node’s right half: go down to the leaf for position 2 and set it to 4.',
        'On the way back, the node for 0 to 2 becomes 8 + 4 = 12.',
        'Finally the root becomes 12 + 9 = 21.',
      ],
      why: 'A point update goes down one path to the leaf, then fixes the same nodes in the opposite order, each from its children, which are already up to date.',
    },
    {
      id: 'segment-trees-quiz-why-min',
      type: 'choice',
      question: 'Why can a segment tree give the smallest value of a stretch when a Fenwick tree cannot?',
      options: [
        { text: 'It builds the answer from whole nodes that lie inside the stretch, and never has to take anything away.', correct: true, why: 'A Fenwick tree finds a stretch as one running total minus another, and a smallest value cannot be subtracted. A segment tree only ever combines pieces.' },
        { text: 'It keeps the values sorted.', why: 'The values stay in their own positions. Each node only stores one answer for its stretch.' },
        { text: 'It uses 4n places instead of n + 1.', why: 'The extra places are a cost of its layout, not the reason it can answer more questions.' },
        { text: 'Its positions count from 0.', why: 'Where positions start makes no difference to which questions can be answered.' },
      ],
    },
  ],

  takeaways: [
    'A segment tree is a binary tree of stretches: the root node holds the whole list, each child half of its parent’s stretch, each leaf node one value.',
    'A range query has three cases at each node: no overlap gives nothing, inside gives the node’s answer, part overlap asks both children.',
    'A point update walks down to one leaf and works out every node above it again on the way back up.',
    'Both take O(log n), building takes O(n), and the array needs 4n places.',
    'Unlike a Fenwick tree, it can give the smallest or largest of a stretch: combine with Math.min or Math.max instead of +.',
  ],

  related: [
    { lesson: 'fenwick-trees', why: 'Shorter and smaller, for totals that can change.' },
    { lesson: 'prefix-sums-intro', why: 'Range sums in one step, for a list that never changes.' },
    { lesson: 'heap-as-an-array', why: 'Another tree kept in an array, with children found by arithmetic.' },
    { lesson: 'line-sweep', why: 'The sweep that a segment tree can ride along with, for areas of rectangles.' },
  ],
}
