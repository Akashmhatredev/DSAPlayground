// Lesson 1 of "Disjoint Set Union". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'union-find-intro',
  module: 'union-find',
  title: 'Union-find: groups that keep merging',
  summary:
    'Union-find keeps items in groups that only ever merge: every item points to a parent, the top of each tree names its group, and two small tricks make every operation as good as constant.',

  terms: [
    {
      term: 'disjoint set union',
      meaning: 'A structure that keeps items in groups that never overlap, and does two jobs quickly: merging two groups, and saying which group an item is in.',
    },
    {
      term: 'union-find',
      meaning: 'Another name for disjoint set union, after its two operations: union, which merges two groups, and find, which names the group of an item.',
    },
    {
      term: 'union by size',
      meaning: 'Merging two groups by hanging the top of the smaller group under the top of the larger one, which keeps every tree at most log₂ n tall.',
    },
    {
      term: 'path compression',
      meaning: 'Pointing every item that find passes on its climb straight at the top of its group, so that the next find from any of them takes one step.',
    },
  ],

  intro: [
    'The lesson on connected components found the separate pieces of a graph by searching over every node and link. That works when the graph is finished before you ask anything. Often it is not: links arrive one at a time, with questions in between. "Are these two joined yet?" A whole search for every question is slow.',
    'This lesson builds a small structure for exactly that job. It merges two groups in a moment, and says whether two items are in the same group in a moment. It takes one or two arrays and two short functions.',
  ],

  why: [
    'Picture computers joined by cables, one cable at a time, and someone asking after each cable: "can computer 3 reach computer 7 now?" A breadth-first search answers, but it looks at the whole network every time. Thousands of cables and thousands of questions make millions of steps.',
    'The obvious fix is a group number beside every computer: asking is then instant. Merging is not, because when two groups join, every computer in one of them needs a new number, and one group can hold almost everything. People wanted both jobs fast at once, and this structure is how they did it.',
  ],

  analogy: [
    'Picture a party where everyone arrives alone. Each guest starts as a group of one. As the evening goes on, friend groups form and join up: when someone from one group gets talking to someone from another, the two groups become one.',
    'Nobody keeps a list of who is in which group. Each guest just points at one friend, and each group has one guest, its leader, who points at themselves. To find your group, follow the pointing from friend to friend until you reach someone who points at themselves: that leader names your group.',
    'When two groups join, only one thing changes: one leader starts pointing at the other leader. Everyone else keeps pointing where they were, and still ends up at the right leader.',
  ],

  beginner: [
    'This structure is called a **disjoint set union**: "disjoint" means no item is ever in two groups at once. It is also called **union-find**, after its two operations.',
    'Number the items 0, 1, 2 and so on, and keep one array, `parent`. Each item points at its parent, another item of its group. The item at the top of each tree points at itself and names the group. At the start, every item is its own parent.',
    {
      type: 'list',
      items: [
        'find(x) climbs from x to its parent, then to that parent’s parent, until it reaches an item that is its own parent: the top of the group.',
        'union(a, b) finds the top of a and the top of b. If they differ, `parent[topB] = topA` hangs one under the other. One change, and two groups are one.',
        'Two items are in the same group when find gives the same top for both.',
      ],
    },
    'Eight people, 0 to 7, arrive at the party:',
    {
      type: 'table',
      caption: 'Union and find on eight people, with the parent array after each command',
      head: ['Command', 'What happens', 'parent'],
      rows: [
        ['(start)', 'Everyone is their own parent.', '0 1 2 3 4 5 6 7'],
        ['union 0 1', 'Hang 1 under 0.', '0 0 2 3 4 5 6 7'],
        ['union 2 3', 'Hang 3 under 2.', '0 0 2 2 4 5 6 7'],
        ['union 1 3', 'The tops are 0 and 2: hang 2 under 0.', '0 0 0 2 4 5 6 7'],
        ['find 3', 'Climb 3 → 2 → 0: the top is 0.', '0 0 0 2 4 5 6 7'],
        ['union 4 5', 'Hang 5 under 4.', '0 0 0 2 4 4 6 7'],
        ['find 5', 'Climb 5 → 4: the top is 4.', '0 0 0 2 4 4 6 7'],
      ],
    },
    'union 1 3 hung the whole group of 3, by its top 2, under the top of the group of 1. Hanging only 3 would leave 2 behind.',
    {
      type: 'code',
      code: {
        javascript: `function find(parent, x) {
  while (parent[x] !== x) {
    x = parent[x]
  }
  return x
}

function union(parent, a, b) {
  const topA = find(parent, a)
  const topB = find(parent, b)
  if (topA !== topB) {
    parent[topB] = topA
  }
}

const parent = [0, 1, 2, 3, 4, 5, 6, 7]
union(parent, 0, 1)
union(parent, 2, 3)
union(parent, 1, 3)
console.log(find(parent, 3))
union(parent, 4, 5)
console.log(find(parent, 5))
console.log(parent.join(' '))
`,
      },
      caption: 'Prints 0, then 4, then 0 0 0 2 4 4 6 7.',
    },
    'There is a catch. union 1 0, union 2 1, union 3 2 and union 4 3 build a line: 0 points at 1, 1 at 2, 2 at 3 and 3 at 4. find 0 climbs four steps, and with n items a line makes one find climb n − 1 steps.',
    '**Union by size** fixes that. A second array, `size`, holds how many items each top has in its group. A union hangs the top of the smaller group under the top of the larger one, and adds the sizes. Then no tree is ever taller than log₂ n: for a million items, no climb is longer than 19 steps.',
    '**Path compression** makes later climbs shorter still. Once find reaches the top, it points every item it passed straight at the top, so the next find from any of them takes one step.',
    'With both tricks, each operation costs a fixed handful of steps in practice. What union-find cannot do is split a group again.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the party',
      text: 'Union by size is the leader of the smaller group agreeing to follow the leader of the bigger one. Path compression is a guest who, having asked their way to the leader once, remembers the leader from then on.',
    },
  ],

  technical: [
    'The structure keeps one rule: following `parent` from any item ends at the top of its group. union only ever hangs a top under the top of a different group, so it never makes a cycle. A top is an item with `parent[x] === x`, and the number of groups is the number of tops.',
    'Union by size keeps `size` right only for tops; the size of the group of x is `size[find(parent, x)]`. When the sizes are equal, either top may go under the other. This code, like the demonstration, keeps the top of a on top:',
    {
      type: 'code',
      code: {
        javascript: `function find(parent, x) {
  while (parent[x] !== x) {
    x = parent[x]
  }
  return x
}

function union(parent, size, a, b) {
  let topA = find(parent, a)
  let topB = find(parent, b)
  if (topA === topB) {
    return
  }
  if (size[topA] < size[topB]) {
    const held = topA
    topA = topB
    topB = held
  }
  parent[topB] = topA
  size[topA] += size[topB]
}

const parent = [0, 1, 2, 3, 4]
const size = [1, 1, 1, 1, 1]
union(parent, size, 1, 0)
union(parent, size, 2, 1)
union(parent, size, 3, 2)
union(parent, size, 4, 3)
console.log(parent.join(' '))
console.log(size[1])
`,
      },
      caption: 'Prints 1 1 1 1 1, then 5.',
    },
    'Why log₂ n? An item moves one step further from its top only when its group is hung under one at least as big, so its group at least doubles. A group of 1 can double only log₂ n times. A variant, union by rank, hangs the lower tree under the higher one and gives the same limit.',
    'Path compression is often written as a function that calls itself, pointing each item at the top on the way back:',
    {
      type: 'code',
      code: {
        javascript: `function find(parent, x) {
  if (parent[x] === x) {
    return x
  }
  parent[x] = find(parent, parent[x])
  return parent[x]
}

const parent = [1, 2, 3, 3]
console.log(find(parent, 0))
console.log(parent.join(' '))
`,
      },
      caption: 'Prints 3, then 3 3 3 3.',
    },
    'The cost. Plain unions allow a line, so one find can take O(n). Union by size alone keeps every find within O(log n). With both tricks, any m operations on n items take O(m α(n)), where α, the inverse Ackermann function, is at most 4 for any number of items that could fit in a computer. So the amortized cost of an operation is as good as constant, though one single find can still climb log₂ n steps.',
    'Items that are not the numbers 0 to n − 1, such as letters, use a Map: `parent.get(x)` and `parent.set(x, top)`. And union-find only ever adds: it cannot split a group or undo a union. If links can be taken away, rebuild it from the links that are left.',
  ],

  figures: [
    {
      figure: 'parent-trees',
      caption:
        'The groups after union 0 1, union 2 3, union 1 3 and union 4 5, drawn as trees with an arrow from each item to its parent, and the parent array underneath. find 3 climbs 3 → 2 → 0.',
    },
  ],

  walkthrough: {
    intro: 'Union-find with both tricks on six items. union returns true when it really merges two groups, which makes counting them easy. Watch the parent of 3 before and after one find.',
    code: {
      javascript: `function find(parent, x) {
  let top = x
  while (parent[top] !== top) {
    top = parent[top]
  }
  while (parent[x] !== top) {
    const next = parent[x]
    parent[x] = top
    x = next
  }
  return top
}

function union(parent, size, a, b) {
  let topA = find(parent, a)
  let topB = find(parent, b)
  if (topA === topB) {
    return false
  }
  if (size[topA] < size[topB]) {
    const held = topA
    topA = topB
    topB = held
  }
  parent[topB] = topA
  size[topA] += size[topB]
  return true
}

const parent = [0, 1, 2, 3, 4, 5]
const size = [1, 1, 1, 1, 1, 1]
let groups = 6
const pairs = [[0, 1], [2, 3], [1, 3], [4, 5], [5, 4]]
for (const [a, b] of pairs) {
  if (union(parent, size, a, b)) {
    groups--
  }
}
console.log(parent.join(' '))
console.log(find(parent, 3))
console.log(parent.join(' '))
console.log(groups + ' groups')
`,
    },
    steps: [
      { lines: [30, 33], text: 'Six items, each its own parent: six groups of size 1.' },
      { lines: [34, 35], text: 'The loop takes the pair 0 and 1 and calls union.' },
      { lines: [14, 16], text: 'union finds the top of each item.' },
      { lines: [1, 5], text: 'find climbs until it reaches an item that is its own parent. 0 and 1 are tops already.' },
      { lines: [6, 11], text: 'The second loop has nothing to point at the top, so find returns.' },
      { lines: [17, 24], text: 'The tops differ, and the sizes are equal, so there is no swap.' },
      { lines: [25, 27], text: 'Hang 1 under 0, make its group size 2, and return true.' },
      { lines: [36], text: 'A real merge: 5 groups now.' },
      { lines: [34, 36], text: 'Then 3 hangs under 2 (4 groups), and for the pair 1 and 3, the top 2 hangs under the top 0, which now has size 4 (3 groups).' },
      { lines: [34, 36], text: '5 hangs under 4: 2 groups.' },
      { lines: [17, 18], text: 'The pair 5 and 4 has one top, 4, so union returns false and the count stays.' },
      { lines: [39], text: 'It prints 0 0 0 2 4 4: 3 still points at 2.' },
      { lines: [40], text: 'Line 40 calls find(parent, 3).' },
      { lines: [1, 5], text: 'The first loop climbs 3 → 2 → 0: the top is 0.' },
      { lines: [6, 9], text: 'Path compression: the parent of 3 becomes 0. Then x is 2, which already points at 0, so the loop stops.' },
      { lines: [11], text: 'find returns 0, and line 40 prints it.' },
      { lines: [41, 42], text: 'It prints 0 0 0 0 4 4, with 3 now straight under the top, then 2 groups.' },
    ],
    output: ['0 0 0 2 4 4', '0', '0 0 0 0 4 4', '2 groups'],
  },

  complexity: {
    time: {
      summary: 'With union by size and path compression, a long run of finds and unions costs O(α(n)) each on average: as good as constant. One single find can climb up to log₂ n steps.',
      best: 'The item is a top, or points straight at one: a find of one or two steps.',
      average: 'Over a long run, path compression keeps every path so short that each operation costs a handful of steps: O(α(n)), as good as constant.',
      worst: 'One find just after many unions can climb the whole height of a tree: up to log₂ n steps with union by size.',
      growth: { best: 'constant', average: 'constant', worst: 'logarithmic' },
      why: [
        'Plain unions can build lines: a find climbs up to n − 1 steps, O(n).',
        'Union by size keeps every tree at most log₂ n tall: O(log n).',
        'Path compression means no long climb is paid twice: m operations cost O(m α(n)), and α(n) is at most 4 in practice.',
      ],
    },
    space: {
      summary: 'One parent and one size for each item: O(n).',
      growth: 'linear',
      why: ['The parent and size arrays have one place for every item.', 'find and union use a few variables each.'],
    },
  },

  prosCons: {
    pros: [
      'Merging two groups and asking "same group?" are both as good as constant time.',
      'Short to write: one or two arrays and two functions of a few lines.',
      'Links can arrive one at a time with questions in between, and nothing is rebuilt.',
      'Counting the groups is free: start at n and take one away for every real merge.',
    ],
    cons: [
      'Groups can only merge: no splitting, no removing an item, no undo.',
      'It answers "same group?" but keeps no path between two items.',
      'Without union by size the trees can grow into lines, and a find costs O(n).',
    ],
  },

  mistakes: [
    {
      title: 'Hanging the item instead of its top',
      text: 'union must change the parent of the top of b, not of b. Setting `parent[b]` cuts b away from its old top, and part of its group is left behind.',
      wrong: {
        javascript: `function union(parent, a, b) {
  parent[b] = a
}
`,
      },
      right: {
        javascript: `function find(parent, x) {
  while (parent[x] !== x) {
    x = parent[x]
  }
  return x
}

function union(parent, a, b) {
  const topA = find(parent, a)
  const topB = find(parent, b)
  if (topA !== topB) {
    parent[topB] = topA
  }
}

const parent = [0, 1, 2]
union(parent, 1, 0)
union(parent, 2, 0)
console.log(find(parent, 1) === find(parent, 2))
`,
      },
    },
    {
      title: 'Comparing parents instead of tops',
      text: 'Two items of one group can have different parents: in the example, 1 points at 0 and 3 points at 2, yet both are in the group of 0. Compare `find(parent, a)` with `find(parent, b)`, never `parent[a]` with `parent[b]`.',
    },
    {
      title: 'Reading the size of an item that is not a top',
      text: 'Only the size of each top is kept up to date. The size of the group of x is `size[find(parent, x)]`, not `size[x]`.',
    },
  ],

  applications: [
    {
      title: 'Networks that join up',
      text: 'A program that follows which computers can reach each other, as connections are added, can keep them in a union-find: a new connection is a union, and "can these two talk?" is two finds.',
    },
    {
      title: 'Regions of a picture',
      text: 'Image programs label the separate regions of a picture by joining each pixel with its neighbours of the same colour. A union-find does the joining in one pass over the pixels.',
    },
    {
      title: 'The cheapest network',
      text: 'A later lesson builds the cheapest set of links that joins every node of a weighted graph. It keeps a link only when its two ends are in different groups, which is the question union-find answers.',
    },
  ],

  interview: [
    {
      id: 'union-find-intro-what',
      level: 'beginner',
      type: 'concept',
      question: 'What is union-find, what are its two operations, and what can it not do?',
      expects: 'Groups that never overlap, kept as a parent array. find climbs to the top; union hangs one top under the other. With union by size and path compression both are nearly O(1) amortized. It cannot split a group or say how two items are joined.',
      approach: 'Start from the parent array, then describe each operation as a change to it.',
      steps: [
        'parent[i] = i at the start: every item is a group of one.',
        'find(x) follows parents until an item is its own parent: the top.',
        'union(a, b) finds both tops and, if they differ, sets the parent of one to the other.',
        'Union by size and path compression keep the trees flat.',
        'There is no split, and no path between items is stored.',
      ],
      why: 'Changing one parent merges two whole groups, because every member reaches the world through its top.',
      alternatives: ['A group number for every item: instant to ask, but O(n) to merge.'],
      hints: ['What does each item store?', 'How do you know you have reached the top?'],
      followUps: ['How would you count the groups?', 'How would you find the size of a group?'],
    },
    {
      id: 'union-find-intro-line',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print, and what would union by size change?',
      snippet: {
        javascript: `function find(parent, x) {
  let steps = 0
  while (parent[x] !== x) {
    x = parent[x]
    steps++
  }
  return [x, steps]
}

function union(parent, a, b) {
  const topA = find(parent, a)[0]
  const topB = find(parent, b)[0]
  if (topA !== topB) {
    parent[topB] = topA
  }
}

const parent = [0, 1, 2, 3, 4]
union(parent, 1, 0)
union(parent, 2, 1)
union(parent, 3, 2)
union(parent, 4, 3)
console.log(find(parent, 0).join(' '))
`,
      },
      expects: 'It prints 4 4: the unions build the line 0 → 1 → 2 → 3 → 4. By size, every newcomer would hang under 1, and find 0 would take one step.',
      approach: 'Write down the parent array after each union.',
      steps: ['Each union hangs the old top under the new item: parent ends as 1 2 3 4 4.', 'find 0 climbs four steps to 4: it prints 4 4.', 'By size, each single newcomer goes under the growing group of 1: parent 1 1 1 1 1.'],
      why: 'Plain union hangs the top of b under the top of a, so naming the newest item first builds a line. Union by size ignores that order.',
      alternatives: [],
      hints: ['Which item is the top after union 1 0?', 'Each union hangs the whole line under one new item.'],
      followUps: ['What would path compression do to the line after this find?'],
    },
    {
      id: 'union-find-intro-earliest',
      level: 'advanced',
      type: 'coding',
      question: 'n people become friends at known times. Given `logs`, a list of [time, a, b] sorted by time, return the earliest time at which everyone is in one friend group, or -1 if that never happens.',
      expects: 'Union-find with a count of groups starting at n. Each real merge lowers it; when it reaches 1, return that time. O(n + m α(n)) for m logs.',
      approach: '"Is everyone in one group?" means "is the number of groups 1?"',
      steps: ['Make parent and size arrays; set groups to n.', 'For each log, find both tops; if they differ, merge and lower groups.', 'When groups reaches 1, return the time; after the last log, return -1.'],
      code: {
        javascript: `function earliestAllFriends(n, logs) {
  const parent = []
  const size = []
  for (let i = 0; i < n; i++) {
    parent.push(i)
    size.push(1)
  }
  let groups = n
  for (const [time, a, b] of logs) {
    let topA = find(parent, a)
    let topB = find(parent, b)
    if (topA === topB) {
      continue
    }
    if (size[topA] < size[topB]) {
      const held = topA
      topA = topB
      topB = held
    }
    parent[topB] = topA
    size[topA] += size[topB]
    groups--
    if (groups === 1) {
      return time
    }
  }
  return -1
}

function find(parent, x) {
  let top = x
  while (parent[top] !== top) {
    top = parent[top]
  }
  while (parent[x] !== top) {
    const next = parent[x]
    parent[x] = top
    x = next
  }
  return top
}

console.log(earliestAllFriends(4, [[1, 0, 1], [3, 2, 3], [5, 1, 0], [8, 1, 2]]))
`,
      },
      why: 'Groups only merge, so the first time the count reaches 1 is the answer.',
      complexity: { time: 'O(n + m α(n)) for m logs.', space: 'O(n).' },
      alternatives: ['A breadth-first search after every log: O(m × (n + m)).'],
      hints: ['What number tells you everyone is together?', 'Not every log merges: the one at time 5 joins two friends already.'],
      run: {
        kind: 'function',
        functionName: 'earliestAllFriends',
        starter: {
          javascript: `function earliestAllFriends(n, logs) {
  // Return the earliest time at which all n people are in one friend group, or -1
  return -1
}
`,
        },
        tests: [
          { args: [4, [[1, 0, 1], [3, 2, 3], [5, 1, 0], [8, 1, 2]]], returns: 8 },
          { args: [3, [[2, 0, 1]]], returns: -1 },
          { args: [2, [[7, 1, 0]]], returns: 7 },
          { args: [4, [[1, 0, 1], [2, 2, 3], [4, 0, 1], [6, 3, 2]]], returns: -1 },
          { args: [5, [[0, 0, 1], [1, 1, 2], [2, 2, 3], [3, 3, 4], [4, 0, 4]]], returns: 3 },
          { args: [3, []], returns: -1 },
        ],
      },
      followUps: ['What if the logs were not sorted by time?'],
    },
    {
      id: 'union-find-intro-by-size',
      level: 'advanced',
      type: 'complexity',
      question:
        'This union-find uses union by size but no path compression. In the worst case, how does the time of one `find` grow with n, the number of items? And how does the memory of the whole structure grow?',
      snippet: {
        javascript: `function find(parent, x) {
  while (parent[x] !== x) {
    x = parent[x]
  }
  return x
}

function union(parent, size, a, b) {
  let topA = find(parent, a)
  let topB = find(parent, b)
  if (topA === topB) {
    return
  }
  if (size[topA] < size[topB]) {
    const held = topA
    topA = topB
    topB = held
  }
  parent[topB] = topA
  size[topA] += size[topB]
}

const parent = [0, 1, 2, 3, 4, 5, 6, 7]
const size = [1, 1, 1, 1, 1, 1, 1, 1]
union(parent, size, 0, 1)
union(parent, size, 2, 3)
union(parent, size, 0, 2)
union(parent, size, 4, 5)
union(parent, size, 6, 7)
union(parent, size, 4, 6)
union(parent, size, 0, 4)
console.log(parent.join(' '))
`,
      },
      expects:
        'O(log n) for one find in the worst case, and O(n) memory for the two arrays. The reason: an item only moves one step further from its top when its group is hung under a group at least as big, so its group at least doubles each time. A group of n items can double at most log₂ n times, so no item is more than log₂ n steps from its top.',
      approach: 'Ask what has to happen for an item to get one step further from its top, and what that does to the size of its group.',
      steps: [
        'A find climbs one step for each parent between the item and its top, so its cost is the item’s distance from the top.',
        'That distance only grows when the item’s whole group is hung under another top.',
        'Union by size only does that when the other group is at least as big, so the item’s group at least doubles.',
        'Starting from 1 item, a group can double at most log₂ n times before it holds all n.',
        'So a find climbs at most log₂ n steps: O(log n). The snippet builds the worst case for 8 items: item 7 is 3 steps from the top, and log₂ 8 = 3.',
        'Memory: one parent and one size for each item, O(n).',
      ],
      why: 'Union by size ties the distance from the top to the number of times a group doubled, and doubling n times would need 2ⁿ items. Without it, plain unions can build a line where a find climbs n − 1 steps.',
      complexity: {
        time: 'O(log n) for one find in the worst case, and the same for a union, which does two finds.',
        space: 'O(n): the parent and size arrays.',
      },
      answer: { time: 'logarithmic', space: 'linear' },
      alternatives: ['Add path compression: one find can still climb log₂ n steps, but over a long run each operation costs O(α(n)), as good as constant.'],
      hints: [
        'What has to happen for an item to get one step further from its top?',
        'When item 7 is hung one step lower, how big is the group it joins, compared with its own?',
        'Its group at least doubles each time. How many times can a group of 1 double before it holds n items?',
      ],
      followUps: ['What does this program print?', 'What is the worst case for one find with plain unions, by neither size nor path compression?'],
    },
  ],

  exercises: [
    {
      id: 'union-find-intro-count-groups',
      title: 'How many friend groups?',
      level: 'beginner',
      kind: 'function',
      functionName: 'countGroups',
      prompt: [
        'n people at a party are numbered 0 to n − 1. Each pair [a, b] in `pairs` says that a and b are friends, and friends of friends are in the same group. Write `countGroups(n, pairs)` that returns how many friend groups there are.',
      ],
      examples: [
        { input: 'countGroups(5, [[0, 1], [1, 2], [3, 4]])', output: '2' },
        { input: 'countGroups(3, [])', output: '3', note: 'Nobody knows anybody: three groups of one.' },
      ],
      constraints: ['n is a whole number from 0 to 100.', 'Each pair holds two whole numbers from 0 to n − 1. A pair may come twice, and a and b may be the same person.'],
      starter: {
        javascript: `function countGroups(n, pairs) {
  // Your code here
  return n
}
`,
      },
      tests: [
        { args: [5, [[0, 1], [1, 2], [3, 4]]], returns: 2 },
        { args: [3, []], returns: 3 },
        { args: [0, []], returns: 0 },
        { args: [4, [[0, 1], [1, 0], [0, 1]]], returns: 3 },
        { args: [3, [[2, 2]]], returns: 3 },
        { args: [6, [[0, 1], [2, 3], [4, 5], [1, 3], [5, 0]]], returns: 1 },
      ],
      hints: ['Make `parent` with parent[i] = i for every person.', 'For each pair, find both tops. If they differ, hang one under the other and lower the count.', 'A pair with one top, such as [2, 2], changes nothing.'],
      solutions: [
        {
          title: 'Union-find with a count',
          code: {
            javascript: `function countGroups(n, pairs) {
  const parent = []
  const size = []
  for (let i = 0; i < n; i++) {
    parent.push(i)
    size.push(1)
  }
  let groups = n
  for (const [a, b] of pairs) {
    let topA = find(parent, a)
    let topB = find(parent, b)
    if (topA === topB) {
      continue
    }
    if (size[topA] < size[topB]) {
      const held = topA
      topA = topB
      topB = held
    }
    parent[topB] = topA
    size[topA] += size[topB]
    groups--
  }
  return groups
}

function find(parent, x) {
  let top = x
  while (parent[top] !== top) {
    top = parent[top]
  }
  while (parent[x] !== top) {
    const next = parent[x]
    parent[x] = top
    x = next
  }
  return top
}
`,
          },
          explanation: 'Everyone starts apart: n groups. Each pair whose tops differ makes one group out of two; pairs inside one group are skipped.',
          complexity: { time: 'O(n + p α(n)) for p pairs: as good as linear.', space: 'O(n).' },
        },
        {
          title: 'A search from every person',
          code: {
            javascript: `function countGroups(n, pairs) {
  const friends = []
  for (let i = 0; i < n; i++) {
    friends.push([])
  }
  for (const [a, b] of pairs) {
    friends[a].push(b)
    friends[b].push(a)
  }
  const seen = new Set()
  let groups = 0
  for (let person = 0; person < n; person++) {
    if (seen.has(person)) {
      continue
    }
    groups++
    seen.add(person)
    const queue = [person]
    let front = 0
    while (front < queue.length) {
      const current = queue[front]
      front++
      for (const next of friends[current]) {
        if (!seen.has(next)) {
          seen.add(next)
          queue.push(next)
        }
      }
    }
  }
  return groups
}
`,
          },
          explanation: 'The connected components way: list each person’s friends, and start a breadth-first search from every person not yet seen. Each search marks one group. Just as fast here, because every pair is known before the question.',
          complexity: { time: 'O(n + p) for p pairs.', space: 'O(n + p).' },
        },
      ],
    },
    {
      id: 'union-find-intro-extra-cable',
      title: 'The first cable that was not needed',
      level: 'intermediate',
      kind: 'function',
      functionName: 'firstExtraCable',
      prompt: [
        'n computers, numbered 0 to n − 1, are joined by cables laid one at a time, in the order of the list `cables`. A cable is extra if its two computers can already reach each other through the cables laid before it.',
        'Write `firstExtraCable(n, cables)` that returns the position in the list of the first extra cable, or -1 if there is none.',
      ],
      examples: [
        { input: 'firstExtraCable(4, [[0, 1], [1, 2], [2, 0], [2, 3]])', output: '2', note: '0 and 2 are already joined through 1 when cable 2 is laid.' },
        { input: 'firstExtraCable(3, [[0, 1], [1, 2]])', output: '-1' },
      ],
      constraints: ['n is a whole number from 1 to 100.', 'Each cable holds two whole numbers from 0 to n − 1. A cable from a computer to itself is extra: a computer can always reach itself.'],
      starter: {
        javascript: `function firstExtraCable(n, cables) {
  // Your code here
  return -1
}
`,
      },
      tests: [
        { args: [4, [[0, 1], [1, 2], [2, 0], [2, 3]]], returns: 2 },
        { args: [3, [[0, 1], [1, 2]]], returns: -1 },
        { args: [2, []], returns: -1 },
        { args: [2, [[0, 1], [1, 0]]], returns: 1 },
        { args: [3, [[1, 1]]], returns: 0 },
        { args: [6, [[0, 1], [2, 3], [4, 5], [1, 2], [3, 4], [5, 0], [0, 3]]], returns: 5 },
      ],
      hints: ['Lay the cables in order with union.', 'A cable is extra exactly when its two ends already have the same top.', 'Return the position i as soon as find gives the same top for both ends of cable i.'],
      solutions: [
        {
          title: 'Union-find: the first union that merges nothing',
          code: {
            javascript: `function firstExtraCable(n, cables) {
  const parent = []
  const size = []
  for (let i = 0; i < n; i++) {
    parent.push(i)
    size.push(1)
  }
  for (let i = 0; i < cables.length; i++) {
    let topA = find(parent, cables[i][0])
    let topB = find(parent, cables[i][1])
    if (topA === topB) {
      return i
    }
    if (size[topA] < size[topB]) {
      const held = topA
      topA = topB
      topB = held
    }
    parent[topB] = topA
    size[topA] += size[topB]
  }
  return -1
}

function find(parent, x) {
  let top = x
  while (parent[top] !== top) {
    top = parent[top]
  }
  while (parent[x] !== top) {
    const next = parent[x]
    parent[x] = top
    x = next
  }
  return top
}
`,
          },
          explanation: 'Each cable is a union. If its two ends already share a top, they were joined before it arrived: it is extra.',
          complexity: { time: 'O(n + c α(n)) for c cables.', space: 'O(n).' },
        },
        {
          title: 'The slow way: a search before every cable',
          code: {
            javascript: `function firstExtraCable(n, cables) {
  for (let i = 0; i < cables.length; i++) {
    const [a, b] = cables[i]
    if (canReach(n, cables.slice(0, i), a, b)) {
      return i
    }
  }
  return -1
}

function canReach(n, laid, from, to) {
  const lists = []
  for (let i = 0; i < n; i++) {
    lists.push([])
  }
  for (const [a, b] of laid) {
    lists[a].push(b)
    lists[b].push(a)
  }
  const seen = new Set([from])
  const queue = [from]
  let front = 0
  while (front < queue.length) {
    const current = queue[front]
    front++
    if (current === to) {
      return true
    }
    for (const next of lists[current]) {
      if (!seen.has(next)) {
        seen.add(next)
        queue.push(next)
      }
    }
  }
  return false
}
`,
          },
          explanation: 'Before each cable, rebuild the network laid so far and search from one end. Correct, but it searches everything again for every cable: the cost union-find avoids.',
          complexity: { time: 'O(c × (n + c)) for c cables.', space: 'O(n + c).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'union-find',
    input: {
      commands: [
        { command: 'union', args: [0, 1] },
        { command: 'union', args: [2, 3] },
        { command: 'union', args: [1, 3] },
        { command: 'find', args: [3] },
        { command: 'union', args: [4, 5] },
        { command: 'find', args: [5] },
      ],
      method: 'size',
    },
    intro: 'The lesson’s example, with union by size. Watch each union hang one top under another, and each find climb to the top of its tree.',
  },

  experiment: {
    visualizer: 'union-find',
    intro: 'Type your own unions and finds for the people 0 to 7, and choose how groups are joined. Watch how tall the trees grow.',
    tasks: [
      'Choose the preset "A long line, plain". Before running it, predict how many steps find 0 has to climb.',
      'Choose "The same line, by size". Predict which person ends up as the top and how many steps find 0 takes, then check.',
      'Choose "Path compression": find 4 runs twice. Predict how many steps each climb takes, then check.',
      'Type union 0 1, union 1 0, find 0. Predict what the second union changes, then run it.',
    ],
  },

  quiz: [
    {
      id: 'union-find-intro-quiz-parent',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function find(parent, x) {
  while (parent[x] !== x) {
    x = parent[x]
  }
  return x
}

function union(parent, a, b) {
  const topA = find(parent, a)
  const topB = find(parent, b)
  if (topA !== topB) {
    parent[topB] = topA
  }
}

const parent = [0, 1, 2, 3, 4]
union(parent, 3, 4)
union(parent, 0, 4)
union(parent, 2, 1)
console.log(parent.join(' '))
console.log(find(parent, 4))
`,
      },
      answer: ['0 2 2 0 3', '0'],
      why: 'union 0 4 finds the top of 4, which is 3, and hangs 3 under 0. So find 4 climbs 4 → 3 → 0.',
    },
    {
      id: 'union-find-intro-quiz-same',
      type: 'choice',
      question: 'How do you check whether items a and b are in the same group?',
      options: [
        { text: 'Check whether find(parent, a) and find(parent, b) give the same top.', correct: true, why: 'Every item of a group climbs to the same top, and items of different groups never do.' },
        { text: 'Check whether parent[a] equals parent[b].', why: 'Items of one group can have different parents: in 0 0 0 2, items 1 and 3 share the top 0.' },
        { text: 'Check whether parent[a] is b, or parent[b] is a.', why: 'That only spots an item and its own parent; most pairs are further apart.' },
        { text: 'Check whether size[a] equals size[b].', why: 'Two different groups can have the same size, and sizes are only kept for tops.' },
      ],
    },
    {
      id: 'union-find-intro-quiz-item',
      type: 'bug',
      question: 'After these two unions, 0, 1 and 2 should be in one group, so this should print true. It prints false. Which line is wrong?',
      code: {
        javascript: `function find(parent, x) {
  while (parent[x] !== x) {
    x = parent[x]
  }
  return x
}

function union(parent, a, b) {
  const topA = find(parent, a)
  const topB = find(parent, b)
  if (topA !== topB) {
    parent[b] = topA
  }
}

const parent = [0, 1, 2]
union(parent, 1, 0)
union(parent, 2, 0)
console.log(find(parent, 1) === find(parent, 2))
`,
      },
      line: 12,
      fixed: {
        javascript: `function find(parent, x) {
  while (parent[x] !== x) {
    x = parent[x]
  }
  return x
}

function union(parent, a, b) {
  const topA = find(parent, a)
  const topB = find(parent, b)
  if (topA !== topB) {
    parent[topB] = topA
  }
}

const parent = [0, 1, 2]
union(parent, 1, 0)
union(parent, 2, 0)
console.log(find(parent, 1) === find(parent, 2))
`,
      },
      fixedPrints: ['true'],
      why: 'The second union moves 0 itself under 2, cutting it away from its top, 1, which is left alone. The top must move, so everything under it comes along.',
    },
    {
      id: 'union-find-intro-quiz-size',
      type: 'blank',
      question: 'Fill in the gap so that each top counts everyone in its merged group, and the program prints 5.',
      code: {
        javascript: `function find(parent, x) {
  while (parent[x] !== x) {
    x = parent[x]
  }
  return x
}

function union(parent, size, a, b) {
  let topA = find(parent, a)
  let topB = find(parent, b)
  if (topA === topB) {
    return
  }
  if (size[topA] < size[topB]) {
    const held = topA
    topA = topB
    topB = held
  }
  parent[topB] = topA
  size[topA] += ___
}

const parent = [0, 1, 2, 3, 4]
const size = [1, 1, 1, 1, 1]
union(parent, size, 0, 1)
union(parent, size, 2, 3)
union(parent, size, 4, 2)
union(parent, size, 0, 2)
console.log(size[find(parent, 1)])
`,
      },
      answers: ['size[topB]'],
      prints: ['5'],
      why: 'The top that stays gains the whole other group, not just 1: here groups of 3 and 2 merge into 5.',
    },
    {
      id: 'union-find-intro-quiz-tall',
      type: 'choice',
      question: 'Sixteen items are merged in some order with union by size and no path compression. What is the longest climb a find can ever need?',
      options: [
        { text: '4 steps, because log₂ 16 is 4.', correct: true, why: 'Each step down means the group of the item at least doubled, and 1 can double only four times before reaching 16.' },
        { text: '15 steps: a line through all 16 items.', why: 'Plain unions can build that line; union by size never hangs a bigger group under a smaller one.' },
        { text: '8 steps, half of the items.', why: 'The limit comes from doubling, which can happen only log₂ 16 times.' },
        { text: '1 step: every item points straight at its top.', why: 'That is where path compression heads. Union by size alone hangs whole trees under a top.' },
      ],
    },
    {
      id: 'union-find-intro-quiz-steps',
      type: 'order',
      question: 'Put the steps of counting groups with union-find in order.',
      steps: [
        'Set parent[i] to i for every item, and the count to n.',
        'Take the next pair [a, b].',
        'Find the tops of a and b.',
        'If the tops differ, hang one under the other and lower the count by one.',
        'When every pair is done, the count is the number of groups.',
      ],
      why: 'Everything starts apart, so the count starts at n; each pair needs both tops before a merge can lower it.',
    },
  ],

  takeaways: [
    'Union-find, or disjoint set union, keeps items in groups that never overlap: union merges two groups, find names the group of an item.',
    'Every item points to a parent; the top of each tree points at itself and names the group. Two items are in one group when their tops are the same.',
    'union hangs one top under the other: one change, however big the groups are.',
    'Union by size keeps every tree at most log₂ n tall; path compression points every item a find passes straight at the top.',
    'With both, each operation is as good as constant time. Groups can merge but never split.',
  ],

  related: [
    { lesson: 'connected-components', why: 'The same groups, found by one search over a finished graph.' },
    { lesson: 'kruskal', why: 'Kruskal’s algorithm uses union-find to decide which links to keep.' },
    { lesson: 'graph-cycles', why: 'A union whose two ends are already in one group has found a cycle.' },
    { lesson: 'dynamic-arrays', why: 'Amortized cost, the way the cost of union-find is counted over a long run.' },
  ],
}
