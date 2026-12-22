// Lesson 1 of "Topological sorting". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'topological-sort-intro',
  module: 'topological-sort',
  title: 'Topological sort: an order that respects every link',
  summary:
    'A topological sort puts tasks in an order where each comes after everything it needs; one exists exactly when the one-way graph has no cycle, and Kahn’s algorithm or a depth-first search finds it in O(n + m).',

  terms: [
    {
      term: 'topological order',
      meaning: 'An order of the nodes of a directed graph in which every link points forward: each node comes after every node that has a link into it.',
    },
    {
      term: 'topological sort',
      meaning: 'Putting the nodes of a directed graph into a topological order, or a method that does it.',
    },
    {
      term: 'in-degree',
      meaning: 'The number of links coming into a node of a directed graph.',
    },
    {
      term: "Kahn's algorithm",
      meaning: 'A topological sort that starts with the nodes whose in-degree is 0, and each time it places a node, lowers the in-degree of the nodes its links lead to, placing them when they reach 0.',
    },
    {
      term: 'directed acyclic graph',
      meaning: 'A directed graph with no cycle. Exactly these graphs have a topological order.',
    },
    {
      term: 'DAG',
      meaning: 'Short for directed acyclic graph.',
    },
  ],

  intro: [
    'Getting dressed in the morning has rules: socks before shoes, a shirt before a jacket, underwear before trousers. Some pieces have no rule between them: you can put your socks on before or after your shirt. Any order that keeps every rule works.',
    'Write each piece of clothing as a node and each rule as a one-way link, from what goes on first to what goes on after. Finding a working order is then a question about a directed graph, and this lesson answers it in two ways.',
  ],

  why: [
    'Computers meet this problem all the time. A program is built from many files, and some must be built before the files that use them. A university course may need other courses first. A spreadsheet must work out a cell only after the cells its formula reads. Each is a list of tasks and a list of "this before that" rules, and the computer needs one order that breaks no rule.',
    'Trying orders one by one is hopeless: 10 tasks can be put in 3,628,800 orders. The methods of this lesson look at each task and each rule once. They also notice when no order can work at all, because some tasks wait for each other in a circle.',
  ],

  analogy: [
    'The night before, you lay your clothes out on the bed with a sticky note on each piece saying how many other pieces must go on before it. The shoes get a 2 (socks and trousers), the trousers a 2 (underwear and shirt, to tuck it in), the jacket a 1 (the shirt), and everything else a 0.',
    'In the morning you may put on any piece whose note says 0. Each time you put one on, you find the pieces that were waiting for it and lower their numbers by one. Put on the shirt, and the jacket’s note drops to 0: it is ready. When every piece is on, you are dressed, and you never broke a rule.',
    'If some notes never reach 0, those pieces are waiting for each other, and there is no way to get dressed at all.',
  ],

  beginner: [
    'Here are the six pieces as nodes, with letters as the visualizer uses them: A underwear, B shirt, C trousers, D socks, E shoes and F jacket. The five rules are one-way links: A>C, B>C, C>E, D>E and B>F.',
    'A **topological order** is an order of the nodes in which every link points forward: each node comes after every node with a link into it. A, B, D, C, F, E (underwear, shirt, socks, trousers, jacket, shoes) is one; check that each of the five links goes from left to right. Finding such an order is a **topological sort**.',
    'The **in-degree** of a node is the number of links coming into it: how many pieces must go on before it. It is the number on the sticky note. Here C and E have in-degree 2, F has 1, and A, B and D have 0.',
    '**Kahn\'s algorithm** does what you did in the morning. Count every in-degree. Put the nodes with in-degree 0 in a queue: they are ready. Then, again and again, take the node at the front, add it to the order, and lower by one the in-degree of every node its links lead to. A node whose in-degree reaches 0 joins the back of the queue.',
    {
      type: 'table',
      caption: 'Kahn’s algorithm on the dressing rules',
      head: ['Take', 'In-degrees lowered', 'Joins the queue', 'Waiting afterwards'],
      rows: [
        ['(start)', 'none', 'A, B, D', 'A B D'],
        ['A', 'C: 2 to 1', 'nothing', 'B D'],
        ['B', 'C: 1 to 0, F: 1 to 0', 'C, F', 'D C F'],
        ['D', 'E: 2 to 1', 'nothing', 'C F'],
        ['C', 'E: 1 to 0', 'E', 'F E'],
        ['F', 'none', 'nothing', 'E'],
        ['E', 'none', 'nothing', 'nobody: done'],
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `function topoOrder(graph) {
  const inDegree = new Map()
  for (const node of graph.keys()) {
    inDegree.set(node, 0)
  }
  for (const list of graph.values()) {
    for (const next of list) {
      inDegree.set(next, inDegree.get(next) + 1)
    }
  }
  const queue = []
  for (const [node, count] of inDegree) {
    if (count === 0) {
      queue.push(node)
    }
  }
  const order = []
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    order.push(node)
    for (const next of graph.get(node)) {
      inDegree.set(next, inDegree.get(next) - 1)
      if (inDegree.get(next) === 0) {
        queue.push(next)
      }
    }
  }
  if (order.length < graph.size) {
    return null
  }
  return order
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'C'], ['B', 'C'], ['C', 'E'], ['D', 'E'], ['B', 'F']])
const order = topoOrder(graph)
if (order === null) {
  console.log('A cycle: no order works')
} else {
  console.log(order.join(' '))
}

// Helper: give every node a list of its neighbours, from the links.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}
`,
      },
      caption: 'Prints A B D C F E.',
    },
    'There is usually more than one right order. D, B, F, A, C, E (socks, shirt, jacket, underwear, trousers, shoes) keeps every rule too, odd as a jacket before underwear may look: no rule forbids it. A method gives one of the right orders, not the only one.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the sticky notes',
      text: 'The in-degree is the number on a piece’s note. The queue is the pile of pieces whose note says 0, ready to put on. Putting a piece on and lowering the notes of the pieces waiting for it is one turn of the loop.',
    },
  ],

  technical: [
    'A directed graph with no cycle is a **directed acyclic graph**, a **DAG** for short. A topological order exists exactly when the graph is a DAG. If there is a cycle, no node on it can go first, because each waits for the one before it.',
    'If there is no cycle, some node has in-degree 0. Otherwise you could walk backwards along incoming links for ever, and with only so many nodes you would come back to one you passed: a cycle. Take that node first and remove it with its links; what is left still has no cycle, so repeat. That is why Kahn’s algorithm never gets stuck on a DAG, and why, when its queue runs dry with nodes left over, those nodes are held up by a cycle. Checking `order.length < graph.size` is how the code finds out.',
    'The depth-first way, in the walkthrough, visits a node’s links before finishing the node, and adds it to a list only when every node after it has finished. So each node is added after every node that must come after it. Reversed, the list is a topological order. Its cycle test is the one from the lesson on cycles: a link to a node still open, on the current path, closes a cycle.',
    'Both ways look at every node once and every link once or twice: O(n + m), with O(n) memory for the counts or states and the queue or the calls waiting. `order.reverse()` turns the array round in place and hands back the same array.',
    'Which right order you get depends on the order nodes become ready. Kahn’s algorithm with a queue places ready nodes first come, first served. Keeping the ready nodes in a min-heap instead gives the order that is first alphabetically, at O(log n) per node.',
  ],

  figures: [
    {
      figure: 'dressing-order',
      caption:
        'The dressing rules in the order Kahn’s algorithm gives: underwear, shirt, socks, trousers, jacket, shoes. Each rule is an arrow from what goes on first, and in a topological order every arrow points to the right.',
    },
  ],

  walkthrough: {
    intro: 'The depth-first way on the dressing rules: a piece is added to a list once everything that must come after it is finished, and the list is reversed at the end.',
    code: {
      javascript: `function topoOrder(graph) {
  const state = new Map()
  const order = []
  for (const node of graph.keys()) {
    if (!state.has(node) && !visit(graph, node, state, order)) {
      return null
    }
  }
  return order.reverse()
}

function visit(graph, node, state, order) {
  state.set(node, 'open')
  for (const next of graph.get(node)) {
    if (state.get(next) === 'open') {
      return false
    }
    if (!state.has(next) && !visit(graph, next, state, order)) {
      return false
    }
  }
  state.set(node, 'done')
  order.push(node)
  return true
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'C'], ['B', 'C'], ['C', 'E'], ['D', 'E'], ['B', 'F']])
const order = topoOrder(graph)
if (order === null) {
  console.log('A cycle: no order works')
} else {
  console.log(order.join(' '))
}

// Helper: give every node a list of its neighbours, from the links.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}
`,
    },
    steps: [
      { lines: [27], text: 'Build the dressing graph: six pieces and five one-way rules.' },
      { lines: [35, 45], text: 'The helper writes each rule into the list of the piece that goes on first.' },
      { lines: [28], text: 'Ask topoOrder for an order.' },
      { lines: [1, 5], text: '`state` will hold "open" or "done", and `order` the finished nodes. Visit A.' },
      { lines: [12, 14], text: 'A is open. Its only link leads to C.' },
      { lines: [18], text: 'C has no state: visit it first. C opens and leads to E, which opens too.' },
      { lines: [21, 24], text: 'E has no links, so it finishes and is added to the list. Then C finishes, then A: E, C, A.' },
      { lines: [4, 5], text: 'The loop visits B. C is done, so it is skipped; F is visited and finishes, then B: E, C, A, F, B.' },
      { lines: [15, 19], text: 'No link ever reaches an open node, and no deeper visit gives back false, so neither `return false` runs.' },
      { lines: [4, 5], text: 'C is done. D is visited, finds E done, and finishes.' },
      { lines: [5, 7], text: 'Had any visit found a cycle, topoOrder would hand back null here.' },
      { lines: [9], text: 'The list, E, C, A, F, B, D, has the last pieces first. Reverse it: D, B, F, A, C, E.' },
      { lines: [29, 33], text: 'The order is not null, so it is printed. Line 30 runs only for a cycle.' },
    ],
    output: ['D B F A C E'],
  },

  complexity: {
    time: {
      summary: 'O(n + m) for n tasks and m rules: each task is placed once and each rule looked at once or twice.',
      best: 'There is no lucky graph of the same size: every in-degree is counted, reading every rule, before anything is placed.',
      average: 'Every task placed once and every rule read twice, once to count and once to lower a count.',
      worst: 'The same O(n + m): a cycle stops the placing early, but the counting has read every rule.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Counting the in-degrees reads every list once: m steps, after n steps to start the counts.',
        'Each task joins the queue at most once, when its count reaches 0, and each of its rules lowers one count.',
        'So the total is about n + 2m: O(n + m), the badge meaning linear in the tasks plus the rules.',
      ],
    },
    space: {
      summary: 'O(n): a count for each task, a queue of at most n tasks, and the order.',
      growth: 'linear',
      why: ['The Map of in-degrees and the order each hold one entry per task, and the queue at most n.', 'The depth-first way needs a state per task and at most n calls waiting.'],
    },
  },

  prosCons: {
    pros: [
      'It finds a working order in O(n + m), however many orders there are.',
      'It notices a cycle by itself: the queue runs dry before every task is placed.',
      'Kahn’s algorithm uses a loop and a queue, so a long chain of rules cannot overflow the call stack.',
    ],
    cons: [
      'It gives one order of many; which one depends on the order tasks become ready.',
      'It only works on a DAG: with a cycle it can say no order exists, but not how to fix the rules.',
      'If one rule changes, the whole order is usually worked out again.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting to reverse the depth-first list',
      text: 'The depth-first way adds a node when everything after it is finished, so the list has the last tasks first. Printed as it is, shoes come before socks. Reverse it before using it.',
      wrong: {
        javascript: `function topoOrder(graph) {
  const done = new Set()
  const order = []
  for (const node of graph.keys()) {
    visit(graph, node, done, order)
  }
  return order
}

function visit(graph, node, done, order) {
  if (done.has(node)) {
    return
  }
  done.add(node)
  for (const next of graph.get(node)) {
    visit(graph, next, done, order)
  }
  order.push(node)
}

const graph = new Map()
graph.set('socks', ['shoes'])
graph.set('shoes', [])
console.log(topoOrder(graph).join(' '))
`,
      },
      right: {
        javascript: `function topoOrder(graph) {
  const done = new Set()
  const order = []
  for (const node of graph.keys()) {
    visit(graph, node, done, order)
  }
  return order.reverse()
}

function visit(graph, node, done, order) {
  if (done.has(node)) {
    return
  }
  done.add(node)
  for (const next of graph.get(node)) {
    visit(graph, next, done, order)
  }
  order.push(node)
}

const graph = new Map()
graph.set('socks', ['shoes'])
graph.set('shoes', [])
console.log(topoOrder(graph).join(' '))
`,
      },
    },
    {
      title: 'Queueing a node before its in-degree reaches 0',
      text: 'A node may join the queue only when its in-degree reaches 0, when everything it needs is placed. Queueing it whenever a count goes down places the shoes as soon as the trousers are on, before the socks, and can queue a node twice.',
    },
    {
      title: 'Not checking that every node was placed',
      text: 'When there is a cycle, the queue runs dry early and the order is missing the nodes on the cycle and after it. Without the check `order.length < graph.size`, the program hands back a short order as if all was well.',
    },
  ],

  applications: [
    {
      title: 'Build tools and package managers',
      text: 'Tools that build programs, or install the packages a program needs, work out an order in which each part comes after the parts it uses, and report an error when parts depend on each other in a circle.',
    },
    {
      title: 'Course prerequisites',
      text: 'A university lists, for each course, the courses that must be passed first. Planning which courses to take when is a topological sort: any course whose prerequisites are all done can be taken next.',
    },
    {
      title: 'Spreadsheets',
      text: 'When one cell changes, a spreadsheet recalculates the cells that use it in an order where each cell comes after the cells it reads. A formula that ends up reading its own cell is a cycle, reported as a circular reference.',
    },
  ],

  interview: [
    {
      id: 'topological-sort-intro-exists',
      level: 'beginner',
      type: 'concept',
      question: 'When does a topological order exist, and why can there be none when the graph has a cycle?',
      expects:
        'Exactly when the directed graph is a DAG. On a cycle, each node needs the one before it first, so none can be first. Without a cycle, some node has in-degree 0; removing it leaves no cycle, so an order can always be built.',
      approach: 'Try to place the nodes of a small cycle, A>B>C>A, then explain why a graph without one never gets stuck.',
      steps: [
        'In A>B>C>A, A needs C first, C needs B first and B needs A first: none can go first.',
        'With no cycle, walking backwards along incoming links must stop, at a node with in-degree 0.',
        'Place that node, remove it, and repeat on the rest, which still has no cycle.',
      ],
      why: 'A cycle makes every node on it wait for another; a DAG always has a node waiting for nobody.',
      alternatives: [],
      hints: ['Which node of A>B>C>A could go first?', 'Can every node of a DAG have a link coming in?'],
      followUps: ['How does Kahn’s algorithm notice a cycle?', 'Can a DAG have more than one topological order?'],
    },
    {
      id: 'topological-sort-intro-courses',
      level: 'intermediate',
      type: 'coding',
      question: 'There are `count` courses, numbered from 0. Each pair `[a, b]` says course a must be passed before course b. Write `canFinish(count, pairs)`, which says whether all the courses can be passed.',
      expects: 'Kahn’s algorithm on arrays indexed by course number: count the in-degrees, queue the courses at 0, and count how many get placed. All of them exactly when there is no cycle. O(n + m).',
      approach: 'The courses can all be passed exactly when the rules have a topological order, and Kahn’s algorithm finds out by counting what it places.',
      steps: [
        'Make a list of the courses after each course, and an in-degree for each.',
        'Queue every course whose in-degree is 0.',
        'Take courses from the queue, lowering the in-degrees of the courses after them and queueing those that reach 0.',
        'Return whether every course joined the queue.',
      ],
      code: {
        javascript: `function canFinish(count, pairs) {
  const after = []
  const inDegree = []
  for (let course = 0; course < count; course++) {
    after.push([])
    inDegree.push(0)
  }
  for (const [first, second] of pairs) {
    after[first].push(second)
    inDegree[second]++
  }
  const queue = []
  for (let course = 0; course < count; course++) {
    if (inDegree[course] === 0) {
      queue.push(course)
    }
  }
  let front = 0
  while (front < queue.length) {
    const course = queue[front]
    front++
    for (const next of after[course]) {
      inDegree[next]--
      if (inDegree[next] === 0) {
        queue.push(next)
      }
    }
  }
  return queue.length === count
}

console.log(canFinish(4, [[0, 1], [1, 2], [0, 3]]))
console.log(canFinish(3, [[0, 1], [1, 2], [2, 0]]))
`,
      },
      why: 'A course joins the queue once all its earlier courses are placed. Courses held up by a cycle never join, so the queue ends shorter than `count`.',
      complexity: { time: 'O(n + m) for n courses and m pairs.', space: 'O(n + m) for the lists, the counts and the queue.' },
      alternatives: ['The three-state depth-first search: the courses can be finished exactly when it finds no link to an open course.'],
      hints: ['What does a course with in-degree 0 need first?', 'How do you know at the end whether a cycle held some courses up?'],
      run: {
        kind: 'function',
        functionName: 'canFinish',
        starter: {
          javascript: `function canFinish(count, pairs) {
  // Return true when every course can be passed, false when a cycle holds some up
  return true
}
`,
        },
        tests: [
          { args: [4, [[0, 1], [1, 2], [0, 3]]], returns: true },
          { args: [3, [[0, 1], [1, 2], [2, 0]]], returns: false },
          { args: [0, []], returns: true },
          { args: [2, [[1, 1]]], returns: false },
          { args: [5, [[0, 1], [2, 3], [3, 4], [4, 2]]], returns: false },
          { args: [3, [[0, 2], [1, 2]]], returns: true },
        ],
      },
      followUps: ['How would you return an order to take them in?', 'What if two courses can be taken in the same term?'],
    },
    {
      id: 'topological-sort-intro-trace',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print? Why does B, the first node A leads to, come last?',
      snippet: {
        javascript: `function topoOrder(graph) {
  const done = new Set()
  const order = []
  for (const node of graph.keys()) {
    visit(graph, node, done, order)
  }
  return order.reverse()
}

function visit(graph, node, done, order) {
  if (done.has(node)) {
    return
  }
  done.add(node)
  for (const next of graph.get(node)) {
    visit(graph, next, done, order)
  }
  order.push(node)
}

const graph = new Map()
graph.set('A', ['B', 'C'])
graph.set('B', [])
graph.set('C', ['B'])
console.log(topoOrder(graph).join(' '))
`,
      },
      expects: 'It prints A C B. B finishes first, then C, which finds B done, then A. The list B, C, A is reversed. B comes last because C must come before it too.',
      approach: 'Follow the calls, writing down each node at the moment it finishes, then reverse.',
      steps: [
        'visit(A) calls visit(B); B has no links, so B is added: [B].',
        'visit(A) calls visit(C); C leads to B, which is done, so C is added: [B, C].',
        'A is added: [B, C, A]. B and C are skipped by the loop.',
        'Reversed: A C B.',
      ],
      why: 'A node is added only after every node after it, so reversing puts each node before everything it leads to; B is after both A and C.',
      alternatives: ['Kahn’s algorithm gives the same order here: A has in-degree 0, then C, then B.'],
      hints: ['Which node is the first to finish?', 'Which links lead into B?'],
      followUps: ['What would this code do with a cycle?', 'Why is the order reversed at the end?'],
    },
    {
      id: 'topological-sort-intro-first-order',
      level: 'advanced',
      type: 'complexity',
      question:
        'This version of Kahn’s algorithm returns the order that comes first alphabetically. It keeps the ready tasks in a plain array and, each time, searches it for the smallest name. How does its time grow, for n tasks and m rules, and how much memory does it use?',
      snippet: {
        javascript: `function firstOrder(tasks, rules) {
  const after = new Map()
  const inDegree = new Map()
  for (const task of tasks) {
    after.set(task, [])
    inDegree.set(task, 0)
  }
  for (const [first, second] of rules) {
    after.get(first).push(second)
    inDegree.set(second, inDegree.get(second) + 1)
  }
  const ready = []
  for (const task of tasks) {
    if (inDegree.get(task) === 0) {
      ready.push(task)
    }
  }
  const order = []
  while (ready.length > 0) {
    let best = 0
    for (let i = 1; i < ready.length; i++) {
      if (ready[i] < ready[best]) {
        best = i
      }
    }
    const task = ready[best]
    ready.splice(best, 1)
    order.push(task)
    for (const next of after.get(task)) {
      inDegree.set(next, inDegree.get(next) - 1)
      if (inDegree.get(next) === 0) {
        ready.push(next)
      }
    }
  }
  return order
}

console.log(firstOrder(['D', 'C', 'B', 'A'], [['C', 'A'], ['D', 'B']]).join(' '))
`,
      },
      expects:
        'O(n² + m) time: each of the n picks scans and splices a ready array that can hold nearly every task, and each rule is read twice. O(n + m) memory for the lists of rules, the counts, the ready array and the order. A strong answer names the case that makes the scans long, and the fix: a min-heap.',
      approach: 'Count the rounds of the `while` loop, then ask how long the `ready` array can be in one round. Count the work on the rules separately.',
      steps: [
        'Building `after` and the in-degrees reads every task and every rule once: O(n + m).',
        'The `while` loop places one task a round, so it runs n times when there is no cycle.',
        'Each round scans `ready` for the smallest name and splices it out: up to n steps each. With no rules at all, every task is ready from the start, and the scans take n, n − 1, … 1 steps: about n²/2.',
        'Across all the rounds, each rule lowers one count once: O(m).',
        'Total time O(n² + m). Memory O(n + m): `after` holds every rule, and the counts, `ready` and `order` hold at most n tasks each.',
      ],
      why: 'Plain Kahn’s algorithm takes any ready task in one step. Asking for the smallest one turns each pick into a search, and the number of ready tasks is what that search costs.',
      complexity: {
        time: 'O(n² + m): n picks, each scanning up to n ready tasks, plus one look at each rule to count and one to lower a count.',
        space: 'O(n + m): the lists of rules, the in-degrees, the ready tasks and the order.',
      },
      alternatives: [
        'Keep the ready tasks in a min-heap ordered by name: each pick and each insert is O(log n), so the total is O(n log n + m).',
      ],
      hints: [
        'How many times does the `while` loop run, and how long can `ready` be in one of those rounds?',
        'Try a graph with no rules at all: every task is ready at the start. How many names does the first scan read, and the second?',
        'n rounds of up to n steps is O(n²); the rules add O(m) on top. Which structure from the heaps lessons gives the smallest item in O(log n)?',
      ],
      followUps: ['What does this code print, and why is it not the order plain Kahn’s algorithm would give?', 'How would you return the order that comes last alphabetically instead?'],
    },
  ],

  exercises: [
    {
      id: 'topological-sort-intro-check',
      title: 'Does the order keep every rule?',
      level: 'beginner',
      kind: 'function',
      functionName: 'keepsEveryRule',
      prompt: [
        'Write `keepsEveryRule(order, links)`. `order` lists every task once; each link `[a, b]` means a must come before b. Return true when every link points forward in the order: when it is a topological order.',
      ],
      examples: [
        { input: "keepsEveryRule(['A', 'B', 'D', 'C', 'F', 'E'], [['A', 'C'], ['B', 'C'], ['C', 'E'], ['D', 'E'], ['B', 'F']])", output: 'true' },
        { input: "keepsEveryRule(['A', 'C', 'B', 'D', 'E', 'F'], [['A', 'C'], ['B', 'C'], ['C', 'E'], ['D', 'E'], ['B', 'F']])", output: 'false', note: 'C comes before B, but B must come first.' },
      ],
      constraints: ['The order lists 0 to 8 tasks, each once.', 'Every task in a link is in the order.'],
      starter: {
        javascript: `function keepsEveryRule(order, links) {
  // Your code here
  return true
}
`,
      },
      tests: [
        { args: [['A', 'B', 'D', 'C', 'F', 'E'], [['A', 'C'], ['B', 'C'], ['C', 'E'], ['D', 'E'], ['B', 'F']]], returns: true },
        { args: [['D', 'B', 'F', 'A', 'C', 'E'], [['A', 'C'], ['B', 'C'], ['C', 'E'], ['D', 'E'], ['B', 'F']]], returns: true },
        { args: [['A', 'C', 'B', 'D', 'E', 'F'], [['A', 'C'], ['B', 'C'], ['C', 'E'], ['D', 'E'], ['B', 'F']]], returns: false },
        { args: [['A'], []], returns: true },
        { args: [[], []], returns: true },
        { args: [['B', 'A'], [['A', 'B'], ['B', 'A']]], returns: false },
      ],
      hints: [
        'For each link, you need the positions of its two tasks in the order.',
        'Store each task’s position in a Map first, so that each look-up is one step.',
        'Return false as soon as a link goes from a later position to an earlier one.',
      ],
      solutions: [
        {
          title: 'Positions in a Map',
          code: {
            javascript: `function keepsEveryRule(order, links) {
  const position = new Map()
  for (let i = 0; i < order.length; i++) {
    position.set(order[i], i)
  }
  for (const [a, b] of links) {
    if (position.get(a) > position.get(b)) {
      return false
    }
  }
  return true
}
`,
          },
          explanation:
            'One pass stores where each task is; then each link is checked with two look-ups. With a cycle, some link on it must point backwards, so the last test gives false whatever the order.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the Map.' },
        },
        {
          title: 'The slow way, with indexOf',
          code: {
            javascript: `function keepsEveryRule(order, links) {
  for (const [a, b] of links) {
    if (order.indexOf(a) > order.indexOf(b)) {
      return false
    }
  }
  return true
}
`,
          },
          explanation:
            'The same check, finding each position by searching the order from the start. Shorter, but each `indexOf` can look at every task.',
          complexity: { time: 'O(n × m): two searches of the order per link.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'topological-sort-intro-order',
      title: 'Find the order',
      level: 'intermediate',
      kind: 'function',
      functionName: 'orderOf',
      prompt: [
        'Write `topoOrder(graph)`, which returns the nodes of a directed graph in a topological order, as an array, or null when there is a cycle and no order works.',
        'The tests call `orderOf(nodes, links)`, which builds the graph with one-way links. Only `topoOrder` needs writing. In every test only one order works, so any correct method gives the expected answer.',
      ],
      examples: [
        { input: "orderOf(['A', 'B', 'C', 'D'], [['C', 'A'], ['A', 'D'], ['D', 'B'], ['C', 'D']])", output: "['C', 'A', 'D', 'B']" },
        { input: "orderOf(['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['C', 'A']])", output: 'null' },
      ],
      constraints: ['There are 0 to 8 nodes, named by capital letters.', 'No link appears twice.'],
      starter: {
        javascript: `function topoOrder(graph) {
  const order = []
  // Your code here
  return order
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}
function orderOf(nodes, links) {
  return topoOrder(makeGraph(nodes, links))
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C']]], returns: ['A', 'B', 'C'] },
        { args: [['A', 'B', 'C', 'D'], [['C', 'A'], ['A', 'D'], ['D', 'B'], ['C', 'D']]], returns: ['C', 'A', 'D', 'B'] },
        { args: [['A'], []], returns: ['A'] },
        { args: [[], []], returns: [] },
        { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['C', 'A']]], returns: null },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'B'], ['A', 'D']]], returns: null },
      ],
      hints: [
        'Count the in-degree of every node by reading every list.',
        'Queue the nodes at 0. Take from the front, add to the order, and lower the counts its links lead to, queueing any that reach 0.',
        'At the end, if the order is shorter than `graph.size`, return null.',
      ],
      solutions: [
        {
          title: "Kahn's algorithm",
          code: {
            javascript: `function topoOrder(graph) {
  const inDegree = new Map()
  for (const node of graph.keys()) {
    inDegree.set(node, 0)
  }
  for (const list of graph.values()) {
    for (const next of list) {
      inDegree.set(next, inDegree.get(next) + 1)
    }
  }
  const queue = []
  for (const [node, count] of inDegree) {
    if (count === 0) {
      queue.push(node)
    }
  }
  const order = []
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    order.push(node)
    for (const next of graph.get(node)) {
      inDegree.set(next, inDegree.get(next) - 1)
      if (inDegree.get(next) === 0) {
        queue.push(next)
      }
    }
  }
  if (order.length < graph.size) {
    return null
  }
  return order
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}
function orderOf(nodes, links) {
  return topoOrder(makeGraph(nodes, links))
}
`,
          },
          explanation:
            'A node is placed only when everything with a link into it is placed. If a cycle holds some nodes up, they never reach 0, and the short order shows it.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the counts, the queue and the order.' },
        },
        {
          title: 'Depth first: finish, then reverse',
          code: {
            javascript: `function topoOrder(graph) {
  const state = new Map()
  const order = []
  for (const node of graph.keys()) {
    if (!state.has(node) && !visit(graph, node, state, order)) {
      return null
    }
  }
  return order.reverse()
}

function visit(graph, node, state, order) {
  state.set(node, 'open')
  for (const next of graph.get(node)) {
    if (state.get(next) === 'open') {
      return false
    }
    if (!state.has(next) && !visit(graph, next, state, order)) {
      return false
    }
  }
  state.set(node, 'done')
  order.push(node)
  return true
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}
function orderOf(nodes, links) {
  return topoOrder(makeGraph(nodes, links))
}
`,
          },
          explanation:
            'Each node is added after every node it leads to, so the reversed list puts it first. A link to an open node is a cycle, and false passes back to give null.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the states, the list and the calls waiting.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'topo-sort',
    input: {
      graph: {
        directed: true,
        nodes: ['A', 'B', 'C', 'D', 'E', 'F'],
        links: [
          ['A', 'C'],
          ['B', 'C'],
          ['C', 'E'],
          ['D', 'E'],
          ['B', 'F'],
        ],
      },
      method: 'kahn',
    },
    intro: 'Kahn’s algorithm on the dressing rules: A underwear, B shirt, C trousers, D socks, E shoes, F jacket. Watch each in-degree fall as pieces are placed, and a piece join the queue the moment its count reaches 0.',
  },

  experiment: {
    visualizer: 'topo-sort',
    intro: 'Type tasks as one-way links, A>B meaning A must come before B, and choose Kahn’s way or the depth-first way.',
    tasks: [
      'Choose "Getting dressed, depth first". Predict which piece is finished first and where it ends up after the reverse, then check.',
      'Choose "A cycle". Predict which tasks ever reach a count of 0, then run it.',
      'On "Getting dressed", add the link E>A, shoes before underwear. Predict what each way reports, then check.',
      'Choose "Tasks with no links". Predict the order Kahn’s way prints, then whether the depth-first way prints the same.',
    ],
  },

  quiz: [
    {
      id: 'topological-sort-intro-quiz-valid',
      type: 'choice',
      question: 'The rules are: underwear before trousers, shirt before trousers, trousers before shoes, socks before shoes, shirt before jacket. Which order keeps every rule?',
      options: [
        { text: 'socks, shirt, underwear, jacket, trousers, shoes', correct: true, why: 'Underwear and shirt come before trousers, trousers and socks before shoes, and the shirt before the jacket.' },
        { text: 'underwear, trousers, socks, shoes, shirt, jacket', why: 'The shirt must come before the trousers, so that it can be tucked in, but here it comes after them.' },
        { text: 'shirt, jacket, underwear, shoes, socks, trousers', why: 'The shoes come before the socks and the trousers, breaking two rules.' },
        { text: 'underwear, shirt, trousers, jacket, shoes, socks', why: 'The socks come last, after the shoes. Every other rule is kept, but one broken rule is enough.' },
      ],
    },
    {
      id: 'topological-sort-intro-quiz-trace',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function topoOrder(graph) {
  const inDegree = new Map()
  for (const node of graph.keys()) {
    inDegree.set(node, 0)
  }
  for (const list of graph.values()) {
    for (const next of list) {
      inDegree.set(next, inDegree.get(next) + 1)
    }
  }
  const queue = []
  for (const [node, count] of inDegree) {
    if (count === 0) {
      queue.push(node)
    }
  }
  const order = []
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    order.push(node)
    for (const next of graph.get(node)) {
      inDegree.set(next, inDegree.get(next) - 1)
      if (inDegree.get(next) === 0) {
        queue.push(next)
      }
    }
  }
  return order
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['B', 'A'], ['C', 'A'], ['A', 'D'], ['E', 'D']])
console.log(topoOrder(graph).join(' '))

// Helper: give every node a list of its neighbours, from the links.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}
`,
      },
      answer: ['B C E A D'],
      why: 'B, C and E have in-degree 0 and are queued in that order. B lowers A to 1, C lowers A to 0 so A joins, and E lowers D to 1. Then A lowers D to 0.',
    },
    {
      id: 'topological-sort-intro-quiz-lower',
      type: 'bug',
      question: 'This should print A B D C F E for the dressing rules. It prints that no order works. Which line is wrong?',
      code: {
        javascript: `function topoOrder(graph) {
  const inDegree = new Map()
  for (const node of graph.keys()) {
    inDegree.set(node, 0)
  }
  for (const list of graph.values()) {
    for (const next of list) {
      inDegree.set(next, inDegree.get(next) + 1)
    }
  }
  const queue = []
  for (const [node, count] of inDegree) {
    if (count === 0) {
      queue.push(node)
    }
  }
  const order = []
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    order.push(node)
    for (const next of graph.get(node)) {
      inDegree.set(next, inDegree.get(next) + 1)
      if (inDegree.get(next) === 0) {
        queue.push(next)
      }
    }
  }
  if (order.length < graph.size) {
    return null
  }
  return order
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'C'], ['B', 'C'], ['C', 'E'], ['D', 'E'], ['B', 'F']])
const order = topoOrder(graph)
if (order === null) {
  console.log('A cycle: no order works')
} else {
  console.log(order.join(' '))
}

// Helper: give every node a list of its neighbours, from the links.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}
`,
      },
      line: 24,
      fixed: {
        javascript: `function topoOrder(graph) {
  const inDegree = new Map()
  for (const node of graph.keys()) {
    inDegree.set(node, 0)
  }
  for (const list of graph.values()) {
    for (const next of list) {
      inDegree.set(next, inDegree.get(next) + 1)
    }
  }
  const queue = []
  for (const [node, count] of inDegree) {
    if (count === 0) {
      queue.push(node)
    }
  }
  const order = []
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    order.push(node)
    for (const next of graph.get(node)) {
      inDegree.set(next, inDegree.get(next) - 1)
      if (inDegree.get(next) === 0) {
        queue.push(next)
      }
    }
  }
  if (order.length < graph.size) {
    return null
  }
  return order
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'C'], ['B', 'C'], ['C', 'E'], ['D', 'E'], ['B', 'F']])
const order = topoOrder(graph)
if (order === null) {
  console.log('A cycle: no order works')
} else {
  console.log(order.join(' '))
}

// Helper: give every node a list of its neighbours, from the links.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}
`,
      },
      fixedPrints: ['A B D C F E'],
      why: 'Placing a node must lower the in-degree of each node its links lead to. Line 24 raises it, so no count ever falls to 0: only A, B and D are placed, as if there were a cycle.',
    },
    {
      id: 'topological-sort-intro-quiz-ready',
      type: 'blank',
      question: 'Fill in the gap so that the queue starts with the nodes that need nothing first, and the program prints A B D C F E.',
      code: {
        javascript: `function topoOrder(graph) {
  const inDegree = new Map()
  for (const node of graph.keys()) {
    inDegree.set(node, 0)
  }
  for (const list of graph.values()) {
    for (const next of list) {
      inDegree.set(next, inDegree.get(next) + 1)
    }
  }
  const queue = []
  for (const [node, count] of inDegree) {
    if (___) {
      queue.push(node)
    }
  }
  const order = []
  let front = 0
  while (front < queue.length) {
    const node = queue[front]
    front++
    order.push(node)
    for (const next of graph.get(node)) {
      inDegree.set(next, inDegree.get(next) - 1)
      if (inDegree.get(next) === 0) {
        queue.push(next)
      }
    }
  }
  return order
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E', 'F'], [['A', 'C'], ['B', 'C'], ['C', 'E'], ['D', 'E'], ['B', 'F']])
console.log(topoOrder(graph).join(' '))

// Helper: give every node a list of its neighbours, from the links.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
  }
  return graph
}
`,
      },
      answers: ['count === 0', 'inDegree.get(node) === 0', 'count < 1'],
      prints: ['A B D C F E'],
      why: 'A node with in-degree 0 has no link coming in: nothing must come before it, so it is ready at once. Here that is A, B and D.',
    },
    {
      id: 'topological-sort-intro-quiz-steps',
      type: 'order',
      question: 'Put the steps of Kahn’s algorithm in order.',
      steps: [
        'Count the in-degree of every node.',
        'Put every node whose in-degree is 0 in a queue.',
        'Take the node at the front of the queue and add it to the order.',
        'Lower by 1 the in-degree of each node its links lead to, queueing any that reach 0.',
        'When the queue is empty, check that every node is in the order.',
      ],
      why: 'The counts must exist before any node can be found ready. Each turn takes a ready node and may make others ready. At the end, the length of the order says whether a cycle held some back.',
    },
    {
      id: 'topological-sort-intro-quiz-cycle',
      type: 'choice',
      question: 'Kahn’s algorithm runs on a directed graph that has a cycle. What happens?',
      options: [
        { text: 'The queue runs out before every node is placed, so it reports that no order works.', correct: true, why: 'Each node on the cycle keeps an in-degree of at least 1 from the node before it, so it never joins the queue.' },
        { text: 'It loops for ever, going round the cycle.', why: 'Each node joins the queue at most once, so the loop always ends. Nodes on the cycle simply never join.' },
        { text: 'It places the nodes of the cycle in any order.', why: 'It never places them at all: their in-degree never reaches 0, because each waits for another on the cycle.' },
        { text: 'It stops with an error when it reaches the cycle.', why: 'Nothing goes wrong in the code. The only sign is that the order is shorter than the number of nodes.' },
      ],
    },
  ],

  takeaways: [
    'A topological order puts every task after all the tasks it needs: every link points forward.',
    'One exists exactly when the directed graph has no cycle: a directed acyclic graph, or DAG.',
    'Kahn’s algorithm counts each node’s in-degree, starts with the nodes at 0, and lowers the counts as nodes are placed; if the queue runs dry early, there is a cycle.',
    'The depth-first way adds a node to a list when everything after it is finished, then reverses the list.',
    'Both take O(n + m), and there can be many right orders: each method gives one of them.',
  ],

  related: [
    { lesson: 'graph-cycles', why: 'The cycle test the depth-first way uses, and why a cycle stops every order.' },
    { lesson: 'depth-first-search', why: 'The search behind the finish-and-reverse way.' },
    { lesson: 'queues', why: 'The queue of ready tasks in Kahn’s algorithm.' },
    { module: 'shortest-paths', why: 'The next topic: the cheapest way through a graph whose links have weights.' },
  ],
}
