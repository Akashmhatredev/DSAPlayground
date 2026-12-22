// Lesson 1 of "Graphs and graph traversal". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'graphs-intro',
  module: 'graphs',
  title: 'Graphs: things joined by links',
  summary:
    'A graph is a set of nodes joined by links in any pattern, like cities joined by roads or friends online; links may go both ways or one way and may carry a number, and code keeps each node’s list of neighbours.',

  terms: [
    {
      term: 'graph',
      meaning: 'A set of nodes and the links between them, where any node may be linked to any number of others, in any pattern.',
    },
    {
      term: 'vertex',
      meaning: 'The formal name for a node of a graph. The plural is vertices.',
    },
    {
      term: 'directed graph',
      meaning: 'A graph whose links go one way, from one node to another, like one-way streets. Its links are drawn as arrows.',
    },
    {
      term: 'undirected graph',
      meaning: 'A graph whose links go both ways: if A is linked to B, then B is linked to A.',
    },
    {
      term: 'weighted graph',
      meaning: 'A graph with a number, its weight, on every link, such as the length of a road.',
    },
  ],

  intro: [
    'Think of the cities in your country and the roads between them. Or think of your friends on a social network, and their friends, and their friends’ friends. Neither is a line, like a list, and neither has a top, like a tree. Anything can be joined to anything.',
    'You have met two shapes made of nodes joined by links: a linked list joins each node to the next, and a tree joins each node to the nodes below it. Take away every rule about which node may be joined to which, and what is left is a graph.',
  ],

  why: [
    'Many real questions are about connections. Can I drive from this city to that one? Who are my friends’ friends? Which web pages link to this one? The things in these questions are not in a line and have no top, and the joins can go round in loops: from one town to a second, on to a third, and back to the first.',
    'A list cannot hold joins like these, and a tree allows only one way down to each node. A graph allows any pattern. Once a problem is written as a graph, the same few methods answer it, whatever the nodes stand for: to the code, cities and friends are just nodes and links.',
  ],

  analogy: [
    'Picture a road map of a few towns. Each town is a dot, and each road between two towns is a line joining their dots. The map does not care where the towns really are or how the roads bend. It records one thing: which towns have a road between them.',
    'Most roads can be driven both ways. A one-way street can be driven in one direction only, so the map gives it an arrow. And many maps write each road’s length beside it, so that you can add up how far a trip is.',
    'Two-way roads, one-way roads and roads with a length are the three kinds of graph in this lesson. A graph is the road map with everything else taken away: dots for the towns, lines for the roads.',
  ],

  beginner: [
    'A **graph** is a set of nodes joined by links, in any pattern. On the road map, the towns are the nodes and the roads are the links. On a social network, the people are the nodes and the friendships are the links.',
    'Books and websites use a second set of names. The formal name for a node of a graph is a **vertex**, and more than one are vertices. A link is also called an **edge**. This course mostly says node and link, the words its pictures use.',
    'This lesson’s example is five friends, Asha, Ben, Chen, Dev and Ella, written A to E. Asha is friends with Ben and Chen, both of them are friends with Dev, and Dev is friends with Ella. That is five nodes and five links: A-B, A-C, B-D, C-D and D-E. A node’s neighbours are the nodes it is linked to: Dev has three, B, C and E, and Ella has one.',
    'Friendship goes both ways: if Ben is Asha’s friend, Asha is Ben’s. A graph whose links all go both ways is an **undirected graph**, drawn with plain lines.',
    'On many apps you can follow someone who does not follow you back. A follow is a link that goes one way, from the follower to the person followed. A graph whose links go one way is a **directed graph**, drawn with arrows. Like a one-way street, a link from A to B does not take you back from B to A. If B follows A too, that is a second link.',
    'When each link carries a number, such as a road’s length or a journey’s minutes, that number is the link’s weight, and the graph is a **weighted graph**. The kinds mix: one-way streets with their lengths make a graph that is directed and weighted at once.',
    'A tree is a special graph. It has no cycle, and there is exactly one way between any two of its nodes. A graph keeps neither rule. In the friends graph, A, B, D, C and back to A is a cycle, and Asha can reach Dev through Ben or through Chen.',
    'A program keeps a graph by giving each node a list of its neighbours, and keeping all the lists in a Map, with the node as the key. Here are the five friends, typed in by hand.',
    {
      type: 'code',
      code: {
        javascript: `const graph = new Map()
graph.set('A', ['B', 'C'])
graph.set('B', ['A', 'D'])
graph.set('C', ['A', 'D'])
graph.set('D', ['B', 'C', 'E'])
graph.set('E', ['D'])

console.log(graph.get('D').join(' '))
console.log(graph.get('B').includes('C'))
`,
      },
      caption: 'Prints B C E, then false.',
    },
    'To find Dev’s friends, ask the Map for one list. To find out whether Ben and Chen are friends, look for C in Ben’s list. Typing lists by hand means writing every friendship twice, so the code in this course builds them from the links with a helper, `makeGraph`, which the walkthrough explains.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the road map',
      text: 'Each node’s list is like the signpost at the edge of a town, naming every town you can drive to straight from there. A two-way road is on the signposts at both of its ends. A one-way street is only on the signpost of the town it leaves.',
    },
  ],

  technical: [
    'Stated exactly, a graph is a set of nodes and a set of links, each link a pair of nodes: in order, from A to B, in a directed graph, and in no order in an undirected one, where A-B and B-A are the same link. Costs depend on two sizes: n, the number of nodes, and m, the number of links.',
    'An undirected graph of n nodes has at most n × (n − 1) / 2 links, one for each pair: 10 for five nodes. A directed graph can have twice as many, because A to B and B to A are two different links. A graph may also have no links at all, and a tree of n nodes has exactly n − 1.',
    'In the Map, an undirected link is in two lists and a directed link in one, so the lists hold 2m or m entries: 10 for the friends’ 5 links. A node with no links still needs an empty list, which is why `makeGraph` is given the nodes as well as the links.',
    'The lists are arrays, so neighbours come out in the order their links were added. Typing the links in another order changes the order in which code reaches the nodes, never which nodes it can reach.',
    'For a weighted graph, each entry is a pair, `[neighbour, weight]`, and each link is written `[a, b, weight]`. For a directed graph, makeGraph leaves out the line that adds the link the other way.',
    {
      type: 'code',
      code: {
        javascript: `function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b, weight] of links) {
    graph.get(a).push([b, weight])
    graph.get(b).push([a, weight])
  }
  return graph
}

const roads = makeGraph(['A', 'B', 'C'], [['A', 'B', 4], ['B', 'C', 7], ['A', 'C', 3]])
for (const [town, km] of roads.get('A')) {
  console.log('A to ' + town + ': ' + km + ' km')
}
`,
      },
      caption: 'Prints A to B: 4 km, then A to C: 3 km.',
    },
    'Some graphs allow a link from a node to itself, or two links between the same two nodes. The graphs in this course have neither, and the visualizers refuse them.',
  ],

  figures: [
    {
      figure: 'graph-kinds',
      caption:
        'The three kinds of graph, each with three nodes. Friends make an undirected graph with plain lines; following makes a directed graph with arrows; roads with their lengths make a weighted graph with a number on each link.',
    },
  ],

  walkthrough: {
    intro: 'makeGraph builds the five friends from their links. Then the program prints every node’s list and counts the entries, to show that each two-way link is written twice.',
    code: {
      javascript: `function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(a)
  }
  return graph
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']])
let entries = 0
for (const [node, list] of graph) {
  console.log(node + ': [' + list.join(', ') + ']')
  entries = entries + list.length
}
console.log(entries + ' entries for ' + entries / 2 + ' links')
`,
    },
    steps: [
      { lines: [13], text: 'Call makeGraph with the five friends and their five links.' },
      { lines: [1, 2], text: 'Start an empty Map: each key will be a node, each value its list of neighbours.' },
      { lines: [3, 5], text: 'Every node gets an empty list first, so a node with no links is still in the Map.' },
      { lines: [6, 7], text: 'The first link is A-B: B goes on the end of A’s list.' },
      { lines: [8], text: 'Friendship goes both ways, so A goes on the end of B’s list too. A directed graph leaves this line out.' },
      { lines: [6, 9], text: 'The other four links are added the same way, ending with D’s list as [B, C, E].' },
      { lines: [10], text: 'Hand back the Map, which the program keeps in graph.' },
      { lines: [14], text: 'entries will count every name in every list.' },
      { lines: [15, 16], text: 'A Map gives its entries back in the order they were set, so the lists print from A to E.' },
      { lines: [17], text: 'Each list’s length is added: 2, 2, 2, 3 and 1.' },
      { lines: [19], text: '10 entries, twice the number of links, because each two-way link is in two lists.' },
    ],
    output: ['A: [B, C]', 'B: [A, D]', 'C: [A, D]', 'D: [B, C, E]', 'E: [D]', '10 entries for 5 links'],
  },

  complexity: {
    time: {
      summary: 'makeGraph takes O(n + m): a step for each of the n nodes, and one or two for each of the m links.',
      best: 'There is no lucky graph: every node gets a list and every link is written down.',
      average: 'About n + 2m steps for an undirected graph.',
      worst: 'The same n + 2m steps: the badge means linear in the nodes plus the links.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The first loop sets an empty list for each node: n steps.',
        'The second loop adds each link once, or twice when it goes both ways: m or 2m steps, each one Map lookup and one push.',
        'So the work grows in step with the nodes and the links together, which is written O(n + m).',
      ],
    },
    space: {
      summary: 'n lists holding up to 2m entries between them: O(n + m).',
      growth: 'linear',
      why: [
        'Every node has a list, even an empty one, and every link is one or two entries.',
        'If every pair of nodes is linked, the lists hold about n × n entries. The next lesson compares other ways of writing a graph down.',
      ],
    },
  },

  prosCons: {
    pros: [
      'One idea fits roads, friendships, web pages and much more, so the same methods work on all of them.',
      'Links may form any pattern: loops, several ways between two nodes, and nodes with no links at all.',
      'Directions and numbers fit in naturally: an arrow for a one-way link, a weight for a length.',
    ],
    cons: [
      'A graph has no top and no first node, so there is no obvious place to start.',
      'Links can go round in loops, so code walking a graph can go round for ever unless it remembers where it has been.',
      'Checking whether two nodes are linked means reading through one node’s list, not a single look.',
    ],
  },

  mistakes: [
    {
      title: 'Adding a two-way link to only one list',
      text: 'In an undirected graph a link goes into both nodes’ lists. Forgetting the second push turns friendship into following: B is in A’s list, but A is missing from B’s.',
      wrong: {
        javascript: `const graph = new Map([['A', []], ['B', []], ['C', []]])
for (const [a, b] of [['A', 'B'], ['B', 'C']]) {
  graph.get(a).push(b)
}
console.log(graph.get('B').join(' '))
`,
      },
      right: {
        javascript: `const graph = new Map([['A', []], ['B', []], ['C', []]])
for (const [a, b] of [['A', 'B'], ['B', 'C']]) {
  graph.get(a).push(b)
  graph.get(b).push(a)
}
console.log(graph.get('B').join(' '))
`,
      },
    },
    {
      title: 'Forgetting the nodes that have no links',
      text: 'A Map built from the links alone leaves out every node with no link. Its list is then `undefined`, and reading its length stops the program with a TypeError. Give every node an empty list first, as makeGraph does.',
      wrong: {
        javascript: `const graph = new Map()
for (const [a, b] of [['A', 'B'], ['B', 'C']]) {
  if (!graph.has(a)) {
    graph.set(a, [])
  }
  if (!graph.has(b)) {
    graph.set(b, [])
  }
  graph.get(a).push(b)
  graph.get(b).push(a)
}
console.log(graph.get('D').length)
`,
      },
      right: {
        javascript: `const graph = new Map()
for (const node of ['A', 'B', 'C', 'D']) {
  graph.set(node, [])
}
for (const [a, b] of [['A', 'B'], ['B', 'C']]) {
  graph.get(a).push(b)
  graph.get(b).push(a)
}
console.log(graph.get('D').length)
`,
      },
    },
    {
      title: 'Treating a one-way link as two-way',
      text: 'If A follows B, that says nothing about whether B follows A. Adding one-way links both ways gives wrong answers without any error, so check which kind of graph a problem describes first.',
    },
  ],

  applications: [
    {
      title: 'Maps and directions',
      text: 'A map app can keep places as nodes and roads as links, weighted by length or travel time, with one-way links for one-way streets. Planning a trip is then a question about that graph.',
    },
    {
      title: 'Social networks',
      text: 'Friendship on many sites is a two-way link and following a one-way link. Suggestions of people you might know can come from your friends’ friends: nodes two links away from you.',
    },
    {
      title: 'The web',
      text: 'Web pages are nodes, and the links between them go one way: a page can link to another that does not link back. Search engines find new pages by following links from pages they already know.',
    },
  ],

  interview: [
    {
      id: 'graphs-intro-tree',
      level: 'beginner',
      type: 'concept',
      question: 'What is a graph, and what makes a tree a special kind of graph?',
      expects: 'Nodes (vertices) joined by links (edges) in any pattern. A tree is a graph with no cycle and exactly one way between any two nodes.',
      approach: 'Say what a graph allows, then the rules a tree adds.',
      steps: [
        'A graph is nodes joined by links, with no rule about which may be joined; links may go one way or both, and carry weights.',
        'A tree adds two rules: no cycle, and exactly one way between any two nodes.',
        'So a tree of n nodes has n − 1 links, while a graph may have from none to n × (n − 1) / 2.',
      ],
      why: 'With no cycles and one way to each node, tree code never meets a node twice. Graph code must remember which nodes it has seen.',
      alternatives: [],
      hints: ['What can a graph have that a tree never has?', 'How many ways are there between two nodes of a tree?'],
      followUps: ['How many links can a graph of n nodes have at most?', 'Why does code walking a graph need to remember where it has been?'],
    },
    {
      id: 'graphs-intro-kinds',
      level: 'beginner',
      type: 'concept',
      question: 'Give an example each of an undirected, a directed and a weighted graph, and say how each changes the lists of neighbours you build.',
      expects: 'An everyday example of each, and what one link becomes in the lists: two entries, one entry, or entries that carry a weight.',
      approach: 'Pick an everyday example of each, then ask what one link becomes in the lists.',
      steps: [
        'Undirected, friends: a link A-B adds B to A’s list and A to B’s.',
        'Directed, who follows whom: a link from A to B adds B to A’s list only.',
        'Weighted, towns and road lengths: each entry becomes a pair, neighbour and weight.',
      ],
      why: 'The kind of graph decides what one link means, and so what it becomes in the lists.',
      alternatives: [],
      hints: ['Does a friendship go both ways? Does a follow?', 'Where would you keep the length of a road?'],
      followUps: ['How would you store a two-way road whose travel time differs in each direction?', 'What is in the list of a node with no links?'],
    },
    {
      id: 'graphs-intro-mutual',
      level: 'intermediate',
      type: 'coding',
      question:
        'You are given who follows whom, as one-way links. List every pair of people who follow each other, each pair once. Write it as `mutual(graph)`, where the graph is a Map from each person to the people they follow, returning each pair as one text such as `A and B`, with the name that sorts first written first.',
      expects: 'Lists for a directed graph, a check of each link’s reverse, and a rule that lists each pair once.',
      approach: 'A mutual follow is two links, one each way, so check each link’s reverse.',
      steps: [
        'Build each person’s list of the people they follow.',
        'For the link from a to b, look for a in b’s list.',
        'If it is there, they follow each other. Keep the pair only when a comes before b.',
      ],
      code: {
        javascript: `function mutual(graph) {
  const pairs = []
  for (const [a, list] of graph) {
    for (const b of list) {
      if (a < b && graph.get(b).includes(a)) {
        pairs.push(a + ' and ' + b)
      }
    }
  }
  return pairs
}

// Helpers: build the lists from one-way links, and sort the answer.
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

function mutualOf(nodes, links) {
  return mutual(makeGraph(nodes, links)).sort()
}

console.log(mutualOf(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'A'], ['B', 'C'], ['C', 'D'], ['D', 'C'], ['D', 'A']]))
`,
      },
      why: 'Each mutual pair is found twice, once from each of its links, and the a < b test keeps one.',
      complexity: { time: 'O(n + m × d), where d is the longest list, because includes reads a list.', space: 'O(n + m) for the lists.' },
      alternatives: ['Put every link into a Set as a string such as "A>B" and look for "B>A": each check is then about one step, O(n + m) in all.'],
      hints: ['What two links make a mutual follow?', 'How do you avoid listing A and B, then B and A?'],
      run: {
        kind: 'function',
        functionName: 'mutualOf',
        starter: {
          javascript: `function mutual(graph) {
  const pairs = []
  // Add 'a and b' for each pair who follow each other, a before b, each pair once.
  return pairs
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

function mutualOf(nodes, links) {
  return mutual(makeGraph(nodes, links)).sort()
}
`,
        },
        tests: [
          { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'A'], ['B', 'C'], ['C', 'D'], ['D', 'C'], ['D', 'A']]], returns: ['A and B', 'C and D'] },
          { args: [['A', 'B'], []], returns: [] },
          { args: [['A', 'B'], [['A', 'B']]], returns: [] },
          { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'A'], ['A', 'C'], ['C', 'A'], ['B', 'C'], ['C', 'B']]], returns: ['A and B', 'A and C', 'B and C'] },
          { args: [['X'], []], returns: [] },
          { args: [['P', 'Q', 'R'], [['R', 'P'], ['P', 'R'], ['Q', 'P']]], returns: ['P and R'] },
        ],
      },
      followUps: ['How would you count how many people follow each person?', 'How would you build an undirected graph of the mutual follows only?'],
    },
  ],

  exercises: [
    {
      id: 'graphs-intro-common',
      title: 'Friends in common',
      level: 'beginner',
      kind: 'function',
      functionName: 'commonOf',
      prompt: [
        'Write `common(graph, a, b)`, which returns the neighbours that nodes a and b share, in alphabetical order. The graph is undirected.',
        'The tests call `commonOf(nodes, links, a, b)`, which builds the graph with makeGraph and then calls your function. Only `common` needs writing.',
      ],
      examples: [
        { input: "commonOf(['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']], 'A', 'D')", output: "['B', 'C']" },
        { input: "commonOf(['A', 'B'], [['A', 'B']], 'A', 'B')", output: '[]', note: 'A and B are friends, but share no other friend.' },
      ],
      constraints: ['The graph has 1 to 8 nodes, named by capital letters.', 'a and b are two different nodes of the graph.'],
      starter: {
        javascript: `function common(graph, a, b) {
  const both = []
  // Your code here
  return both
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(a)
  }
  return graph
}

function commonOf(nodes, links, a, b) {
  return common(makeGraph(nodes, links), a, b)
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']], 'A', 'D'], returns: ['B', 'C'] },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']], 'A', 'E'], returns: [] },
        { args: [['A', 'B'], [['A', 'B']], 'A', 'B'], returns: [] },
        { args: [['A', 'B', 'C'], [['A', 'B']], 'C', 'A'], returns: [] },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'C'], ['B', 'D'], ['C', 'D']], 'A', 'B'], returns: ['C', 'D'] },
        { args: [['A', 'B', 'C', 'D', 'E'], [['E', 'A'], ['D', 'A'], ['C', 'A'], ['E', 'B'], ['C', 'B']], 'A', 'B'], returns: ['C', 'E'] },
      ],
      hints: [
        'A friend in common is in a’s list and also in b’s list.',
        'Go through a’s list, and check whether b’s list includes each friend.',
        'Push each one found in both into `both`, and call `both.sort()` before returning it: the lists are in the order the links were typed.',
      ],
      solutions: [
        {
          title: 'Look for each friend in the other list',
          code: {
            javascript: `function common(graph, a, b) {
  const both = []
  for (const friend of graph.get(a)) {
    if (graph.get(b).includes(friend)) {
      both.push(friend)
    }
  }
  both.sort()
  return both
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(a)
  }
  return graph
}

function commonOf(nodes, links, a, b) {
  return common(makeGraph(nodes, links), a, b)
}
`,
          },
          explanation: 'Every friend of a is looked for in b’s list. The ones in both are kept, then sorted. includes reads b’s list from the start, so each check can cost as many steps as b has friends.',
          complexity: { time: 'O(da × db), for lists of da and db friends, plus sorting the answer.', space: 'O(1) besides the answer.' },
        },
        {
          title: 'Put one list in a Set first',
          code: {
            javascript: `function common(graph, a, b) {
  const friendsOfB = new Set(graph.get(b))
  const both = []
  for (const friend of graph.get(a)) {
    if (friendsOfB.has(friend)) {
      both.push(friend)
    }
  }
  both.sort()
  return both
}

// Helpers: do not change these.
function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(a)
  }
  return graph
}

function commonOf(nodes, links, a, b) {
  return common(makeGraph(nodes, links), a, b)
}
`,
          },
          explanation: 'Copying b’s friends into a Set once makes every later check about one step, which matters when both people have thousands of friends.',
          complexity: { time: 'O(da + db), plus sorting the answer.', space: 'O(db) for the Set.' },
        },
      ],
    },
    {
      id: 'graphs-intro-followers',
      title: 'Count the followers',
      level: 'beginner',
      kind: 'function',
      functionName: 'followersOf',
      prompt: [
        'In a directed graph of who follows whom, a link from a to b means a follows b, so b is in a’s list. Write `followers(graph, person)`, which returns how many people follow `person`. Careful: a person’s own list holds the people they follow, not their followers.',
        'The tests call `followersOf(nodes, links, person)`, which builds the graph with one-way links and calls your function. Only `followers` needs writing.',
      ],
      examples: [
        { input: "followersOf(['A', 'B', 'C', 'D'], [['A', 'B'], ['C', 'B'], ['D', 'B'], ['B', 'A']], 'B')", output: '3' },
        { input: "followersOf(['A', 'B', 'C', 'D'], [['A', 'B'], ['C', 'B'], ['D', 'B'], ['B', 'A']], 'C')", output: '0', note: 'C follows B, but nobody follows C.' },
      ],
      constraints: ['The graph has 1 to 8 nodes, named by capital letters.', 'person is a node of the graph, and no link appears twice.'],
      starter: {
        javascript: `function followers(graph, person) {
  let count = 0
  // Your code here
  return count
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

function followersOf(nodes, links, person) {
  return followers(makeGraph(nodes, links), person)
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['C', 'B'], ['D', 'B'], ['B', 'A']], 'B'], returns: 3 },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['C', 'B'], ['D', 'B'], ['B', 'A']], 'A'], returns: 1 },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['C', 'B'], ['D', 'B'], ['B', 'A']], 'C'], returns: 0 },
        { args: [['A'], [], 'A'], returns: 0 },
        { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['C', 'A']], 'C'], returns: 1 },
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'E'], ['B', 'E'], ['C', 'E'], ['D', 'E'], ['E', 'A']], 'E'], returns: 4 },
      ],
      hints: [
        'Who follows B? Everyone whose list has B in it.',
        'Go through every entry of the Map with `for (const [node, list] of graph)`.',
        'Add 1 to count for each list that includes person.',
      ],
      solutions: [
        {
          title: 'Look in every list',
          code: {
            javascript: `function followers(graph, person) {
  let count = 0
  for (const [node, list] of graph) {
    if (list.includes(person)) {
      count = count + 1
    }
  }
  return count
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

function followersOf(nodes, links, person) {
  return followers(makeGraph(nodes, links), person)
}
`,
          },
          explanation: 'The lists only say whom each person follows, so finding one person’s followers means reading every list. Each list that includes the person is one follower.',
          complexity: { time: 'O(n + m): every list is read once, and together they hold the m links.', space: 'O(1).' },
        },
        {
          title: 'Count everyone’s followers at once',
          code: {
            javascript: `function followers(graph, person) {
  const counts = new Map()
  for (const [node, list] of graph) {
    counts.set(node, 0)
  }
  for (const [node, list] of graph) {
    for (const followed of list) {
      counts.set(followed, counts.get(followed) + 1)
    }
  }
  return counts.get(person)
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

function followersOf(nodes, links, person) {
  return followers(makeGraph(nodes, links), person)
}
`,
          },
          explanation: 'Each entry in a list is one follow, so adding 1 for the person followed, once per entry, counts everybody’s followers in one pass. That is much faster when you need the counts for many people.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the counts.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'graph-build',
    input: {
      graph: { directed: false, nodes: ['A', 'B', 'C', 'D', 'E'], links: [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']] },
      way: 'lists',
    },
    intro: 'makeGraph building the five friends from their links. Watch each link add a name to two lists, because friendship goes both ways, then read each node’s neighbours from its own list.',
  },

  experiment: {
    visualizer: 'graph-build',
    intro: 'Type your own graph as links, A-B for a link both ways or A>B for one way, and keep it as a list of neighbours for each node. Before each run, say what every list will hold.',
    tasks: [
      'Type A>B, B>A, then A-B on its own. Predict how many entries the lists hold each time, then check. Do the two graphs say the same thing?',
      'Choose the preset with a node on its own. Predict what D’s list holds, then run it.',
      'Type the friends in another order: D-E, C-D, B-D, A-C, A-B. Predict D’s list. Which changes, the friends in it or their order?',
      'Type four nodes with every pair linked. Predict the number of links and of entries in the lists, then check.',
    ],
  },

  quiz: [
    {
      id: 'graphs-intro-quiz-kind',
      type: 'choice',
      question: 'On a video site you can subscribe to a channel without the channel subscribing to you. What kind of graph do the subscriptions make?',
      options: [
        { text: 'A directed graph', correct: true, why: 'A subscription goes one way, from the subscriber to the channel, so each one is an arrow.' },
        { text: 'An undirected graph', why: 'That would mean every subscription went both ways, so the channel would always subscribe to you too.' },
        { text: 'A weighted graph', why: 'A weight is a number on a link. Nothing gives a subscription a number here, only a direction.' },
        { text: 'A tree', why: 'Two channels can subscribe to each other, which makes a cycle, and a tree never has one.' },
      ],
    },
    {
      id: 'graphs-intro-quiz-lists',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(a)
  }
  return graph
}

const graph = makeGraph(['P', 'Q', 'R', 'S'], [['P', 'Q'], ['R', 'Q'], ['Q', 'S']])
console.log(graph.get('Q').join(' '))
console.log(graph.get('P').length)
`,
      },
      answer: ['P R S', '1'],
      why: 'Q is in all three links, which add P, R and S to its list in that order. P is in one link only.',
    },
    {
      id: 'graphs-intro-quiz-both',
      type: 'blank',
      question: 'Fill in the gap so that every link goes both ways and the program prints Dev’s friends: B C E.',
      code: {
        javascript: `function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(___)
  }
  return graph
}

const graph = makeGraph(['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']])
console.log(graph.get('D').join(' '))
`,
      },
      answers: ['a'],
      prints: ['B C E'],
      why: 'For the link to go both ways, a must go into b’s list too. That is how D gets B and C, from B-D and C-D.',
    },
    {
      id: 'graphs-intro-quiz-missing',
      type: 'bug',
      question: 'Four people, A to D, are friends in a line: A with B, B with C, C with D. This should print how many friends each has, but it stops with an error. Which line is wrong?',
      code: {
        javascript: `function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(a)
  }
  return graph
}

const graph = makeGraph(['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['C', 'D']])
for (const [node, list] of graph) {
  console.log(node + ' ' + list.length)
}
`,
      },
      line: 13,
      fixed: {
        javascript: `function makeGraph(nodes, links) {
  const graph = new Map()
  for (const node of nodes) {
    graph.set(node, [])
  }
  for (const [a, b] of links) {
    graph.get(a).push(b)
    graph.get(b).push(a)
  }
  return graph
}

const graph = makeGraph(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'D']])
for (const [node, list] of graph) {
  console.log(node + ' ' + list.length)
}
`,
      },
      fixedPrints: ['A 1', 'B 2', 'C 2', 'D 1'],
      why: 'D is in a link but not in the list of nodes, so it never gets a list, and pushing onto its undefined list is a TypeError.',
    },
    {
      id: 'graphs-intro-quiz-tree',
      type: 'choice',
      question: 'A graph has 6 nodes, no cycle, and exactly one way between any two of its nodes. How many links does it have?',
      options: [
        { text: '5', correct: true, why: 'That graph is a tree, and a tree of n nodes has n − 1 links: every node but one is joined to the node above it.' },
        { text: '6', why: 'One link for every node is one too many. With 6 nodes and 6 links, there is always a cycle.' },
        { text: '15', why: 'That is the most a graph of 6 nodes can have, 6 × 5 / 2, one for every pair. It would be full of cycles.' },
        { text: '10', why: 'That is how many entries 5 two-way links make in the lists. Each is written twice, but it is still one link.' },
      ],
    },
    {
      id: 'graphs-intro-quiz-build',
      type: 'order',
      question: 'Put the steps of makeGraph in order, for an undirected graph.',
      steps: [
        'Make an empty Map.',
        'Give every node an empty list in the Map.',
        'Take the next link, from a to b, and add b to a’s list.',
        'Then add a to b’s list too, because the link goes both ways.',
        'When every link has been added, hand back the Map.',
      ],
      why: 'The lists must exist before anything is pushed onto them, and each link goes into both lists before the next link is taken.',
    },
  ],

  takeaways: [
    'A graph is nodes joined by links in any pattern. A node is also called a vertex, and a link an edge.',
    'An undirected graph’s links go both ways, like friendship; a directed graph’s go one way, like following, and are drawn as arrows.',
    'A weighted graph has a number on each link, such as a road’s length.',
    'A tree is a special graph: no cycle, and exactly one way between any two nodes.',
    'Code keeps a graph as a Map from each node to its list of neighbours, built by makeGraph: a two-way link is written in two lists.',
  ],

  related: [
    { lesson: 'graph-representations', why: 'Other ways to write a graph down: a table of 0s and 1s, and a plain list of links.' },
    { lesson: 'breadth-first-search', why: 'The first way to explore a graph: the nearest nodes first.' },
    { lesson: 'trees-intro', why: 'Trees, the special graphs with no cycle and one way to every node.' },
    { lesson: 'maps-and-sets-in-javascript', why: 'The Map that holds each node’s list of neighbours.' },
  ],
}
