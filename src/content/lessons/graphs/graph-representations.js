// Lesson 2 of "Graphs and graph traversal". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'graph-representations',
  module: 'graphs',
  title: 'Writing a graph down: lists, a table, a list of links',
  summary:
    'A graph can be written down as a list of neighbours for each node, as a table of 0s and 1s, or as a plain list of its links; each makes different jobs quick and takes different memory.',

  terms: [
    {
      term: 'adjacency list',
      meaning: 'A graph written down as a list of neighbours for every node. This course keeps the lists in a Map.',
    },
    {
      term: 'adjacency matrix',
      meaning: 'A graph written down as a table with a row and a column for each node, holding 1 where a link goes from the row’s node to the column’s node, and 0 everywhere else.',
    },
    {
      term: 'edge list',
      meaning: 'A graph written down as one plain list of its links, each a pair of nodes, in the order they come.',
    },
    {
      term: 'sparse graph',
      meaning: 'A graph with few links compared with all the pairs of nodes there are, such as each node linked to only a handful of others.',
    },
    {
      term: 'dense graph',
      meaning: 'A graph in which most pairs of nodes are linked, so it has close to n × n links.',
    },
  ],

  intro: [
    'The last lesson kept a graph as a list of neighbours for each node. That is not the only way. You could draw up a table with a row and a column for each node, and mark the places where a link joins them. Or you could simply write down the links, one after another.',
    'Each way makes some jobs quick and others slow, and each takes a different amount of memory. This lesson compares the three, so that you can choose the right one for a problem.',
  ],

  why: [
    'Programs ask graphs different questions. One keeps asking “are these two nodes linked?” and wants each answer in one step. Another walks through the graph and only ever wants a node’s neighbours. A third has millions of nodes and cannot spare memory for pairs of nodes that are not linked.',
    'No way of writing a graph down is best at all three. Choosing well means knowing what each way costs, in steps and in memory, and what the graph you have looks like.',
  ],

  analogy: [
    'Think of three ways to record the roads between cities. At the edge of each city stands a signpost, naming every city you can drive to straight from there.',
    'At the back of a road atlas is a chart with every city down the side and along the top, and a tick where a road runs straight between the city of that row and the city of that column. And the road office keeps a register: one line for each road, naming the two cities it joins.',
    'All three describe the same roads. To check whether two cities have a road between them, the chart is quickest: one look. To see where you can go next, the signpost is quickest. To add a road, the register is simplest: one more line at the end.',
  ],

  beginner: [
    'This lesson’s example is four towns, A to D, joined by four one-way roads: A to B, B to C, C to A, and C to D. It is a directed graph. Here are three ways to write it down.',
    'The first is the one from the last lesson: each node gets a list of the nodes its links lead to. That is an **adjacency list**; two nodes joined by a link are called adjacent. A’s list is [B], B’s is [C], C’s is [A, D], and D’s is empty: 4 entries, one for each road.',
    'The second is a table with a row and a column for each node, in the same order. The place in row A, column B holds 1 if a link goes from A to B, and 0 if not. That is an **adjacency matrix**, matrix being the mathematicians’ word for a table of numbers.',
    {
      type: 'table',
      caption: 'The four one-way roads as an adjacency matrix: read the row first, then the column',
      head: ['From', 'to A', 'to B', 'to C', 'to D'],
      rows: [
        ['A', '0', '1', '0', '0'],
        ['B', '0', '0', '1', '0'],
        ['C', '1', '0', '0', '1'],
        ['D', '0', '0', '0', '0'],
      ],
    },
    'In JavaScript the table is an array of rows, each row an array of numbers, so `table[0][1]` is row A, column B. A two-way link puts a 1 in two places, row A column B and row B column A, so the table of an undirected graph is the same when flipped over its diagonal.',
    'The third way is the simplest: the links themselves, one after another, as they come. That is an **edge list**. It is what makeGraph is given and what you type into the visualizers, and it holds each link once.',
    {
      type: 'code',
      code: {
        javascript: `const links = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']]
const lists = new Map([['A', ['B']], ['B', ['C']], ['C', ['A', 'D']], ['D', []]])
const table = [
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [1, 0, 0, 1],
  [0, 0, 0, 0],
]

console.log(lists.get('C').join(' '))
console.log(table[2][0])
console.log(links.length)
`,
      },
      caption: 'Prints A D, then 1, then 4.',
    },
    'Each way answers some questions faster. Is there a link from C to A? The table answers in one look, `table[2][0]`; the lists search C’s list; the edge list searches every link. Where can you go from C? The lists hand over C’s list; the table reads C’s whole row, 0s and all; the edge list reads every link.',
    'They take different room too. The lists and the edge list hold one entry for each link. The table holds a place for every pair of nodes, n × n of them, linked or not: 16 places for these 4 roads, and a million for 1,000 towns, however few roads there are.',
    'Most real graphs have few links compared with all the pairs they could have. A town has roads to a handful of others, not to every town in the country. A graph like that is a **sparse graph**, and lists suit it. A graph in which most pairs of nodes are linked is a **dense graph**. There the table wastes little room, and its one-look check pays off.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the roads',
      text: 'The signposts are the adjacency list, the chart in the atlas is the adjacency matrix, and the register is the edge list. A chart of every town in a country would be enormous and almost empty.',
    },
  ],

  technical: [
    'Here is what each job costs, with n nodes and m links. Reading every list is O(n + m), each list and each entry once. The table has no shortcut: finding the 1s in a row means reading all of it.',
    {
      type: 'table',
      caption: 'The cost of each job in each way, for n nodes and m links',
      head: ['Job', 'Adjacency list', 'Adjacency matrix', 'Edge list'],
      rows: [
        ['Memory', 'O(n + m)', 'O(n²)', 'O(m)'],
        ['Is there a link from a to b?', 'O(length of a’s list)', 'O(1)', 'O(m)'],
        ['List one node’s neighbours', 'O(length of its list)', 'O(n): the whole row', 'O(m)'],
        ['Add a link', 'O(1)', 'O(1)', 'O(1)'],
        ['Add a node', 'O(1): a new empty list', 'O(n²): a bigger table', 'O(1)'],
        ['Visit every link', 'O(n + m)', 'O(n²)', 'O(m)'],
      ],
    },
    'A table is usually made at its full size, so a new node means a bigger table with every place copied. In JavaScript you could instead push a 0 onto every row and add a row, O(n) steps, but the memory still grows by a whole row and column.',
    'Sparse and dense have no exact line between them. A graph is sparse when m is far below n × n, for example when every node has a few links whatever n is; then O(n + m) is far less than O(n²). It is dense when m is close to n × n; then the two are about the same, and the table’s one-look check wins.',
    'Weights fit every way. The lists hold pairs, `[neighbour, weight]`. The edge list holds triples, `[a, b, weight]`. The table holds the weight in place of the 1, and then needs a separate mark for “no link”, such as Infinity or null, because 0 could be a real weight.',
    'An edge list does not mention a node with no links, so code that uses one keeps a list of the nodes too, as makeGraph is given. Building the lists from it takes O(n + m); building the table takes O(n²) for the zeros, plus one step per link.',
  ],

  figures: [
    {
      figure: 'graph-ways',
      caption:
        'The four one-way roads written down three ways: a list of neighbours for each node, a table of 0s and 1s with a row and a column for each node, and a plain list of the links in the order they were typed.',
    },
  ],

  walkthrough: {
    intro: 'Building the adjacency matrix of the four one-way roads from their edge list, then answering two questions about links with one look each.',
    code: {
      javascript: `function makeTable(nodes, links) {
  const position = new Map()
  for (let i = 0; i < nodes.length; i++) {
    position.set(nodes[i], i)
  }
  const table = []
  for (let i = 0; i < nodes.length; i++) {
    const row = []
    for (let j = 0; j < nodes.length; j++) {
      row.push(0)
    }
    table.push(row)
  }
  for (const [a, b] of links) {
    table[position.get(a)][position.get(b)] = 1
  }
  return table
}

const nodes = ['A', 'B', 'C', 'D']
const table = makeTable(nodes, [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']])
for (let i = 0; i < nodes.length; i++) {
  console.log(nodes[i] + ': ' + table[i].join(' '))
}
console.log('C to A: ' + table[2][0])
console.log('A to C: ' + table[0][2])
`,
    },
    steps: [
      { lines: [20], text: 'The four towns, in the order of their rows and columns.' },
      { lines: [21], text: 'Call makeTable with the nodes and the edge list of the roads.' },
      { lines: [1, 5], text: 'position remembers each node’s row and column: A is 0, B 1, C 2 and D 3.' },
      { lines: [6, 13], text: 'Build n rows of n zeros: 16 places, all saying “no link” for now.' },
      { lines: [14, 15], text: 'For each link, put 1 in the row of a and the column of b. A to B sets row 0, column 1.' },
      { lines: [14, 16], text: 'The other links set row 1 column 2, row 2 column 0 and row 2 column 3. Nothing else changes: the links go one way.' },
      { lines: [17], text: 'Hand back the table.' },
      { lines: [22, 24], text: 'Print each row with its node’s name, reading every place of every row.' },
      { lines: [25], text: 'A road from C to A? One look at row 2, column 0: 1.' },
      { lines: [26], text: 'From A to C? Row 0, column 2 holds 0: that road only goes from C to A.' },
    ],
    output: ['A: 0 1 0 0', 'B: 0 0 1 0', 'C: 1 0 0 1', 'D: 0 0 0 0', 'C to A: 1', 'A to C: 0'],
  },

  complexity: {
    time: {
      summary: 'Building the adjacency matrix takes O(n²) steps for the zeros, plus one per link: O(n² + m), which is O(n²) because m is never more than n × n.',
      best: 'There is no lucky graph: even with no links at all, all n × n places are filled with 0 first.',
      average: 'n × n zeros and then one step for each link.',
      worst: 'A dense graph, with about n × n links: still about twice n × n steps, so O(n²).',
      growth: { best: 'quadratic', average: 'quadratic', worst: 'quadratic' },
      why: [
        'The loops in the middle of makeTable write n × n zeros.',
        'The last loop does one step per link, and m is at most n × n.',
        'An adjacency list takes O(n + m) to build, much less for a sparse graph.',
      ],
    },
    space: {
      summary: 'The table has n × n places, however many links there are: O(n²).',
      growth: 'quadratic',
      why: [
        'Every pair of nodes has a place, linked or not.',
        'An adjacency list needs O(n + m) and an edge list O(m), which for a sparse graph is far less.',
      ],
    },
  },

  prosCons: {
    pros: [
      'The adjacency matrix answers “is there a link from a to b?” in one look.',
      'The adjacency list hands over a node’s neighbours in as many steps as it has, and takes memory only for real links.',
      'The edge list is the simplest to write, to read from a file and to put in order.',
    ],
    cons: [
      'The adjacency matrix takes n × n places however few links there are, and reads a whole row to list neighbours.',
      'The adjacency list needs a search to check one link.',
      'The edge list is slow for almost any question about one node, because every link must be read.',
    ],
  },

  mistakes: [
    {
      title: 'Mixing up the row and the column',
      text: 'In a directed graph, row a, column b is the link from a to b. Reading `table[b][a]` asks about the link the other way, which may not exist.',
      wrong: {
        javascript: `const table = [
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [1, 0, 0, 1],
  [0, 0, 0, 0],
]
const a = 0
const b = 1
console.log('A to B: ' + table[b][a])
`,
      },
      right: {
        javascript: `const table = [
  [0, 1, 0, 0],
  [0, 0, 1, 0],
  [1, 0, 0, 1],
  [0, 0, 0, 0],
]
const a = 0
const b = 1
console.log('A to B: ' + table[a][b])
`,
      },
    },
    {
      title: 'Using 0 for “no link” in a weighted table',
      text: 'When the table holds weights, a 0 could be a real link that costs nothing. Mark missing links with something no weight can be, such as Infinity or null.',
    },
    {
      title: 'Choosing the table for a big sparse graph',
      text: 'A map of 100,000 road junctions as an adjacency matrix has 10,000,000,000 places, nearly all 0. As an adjacency list it holds a few entries per junction.',
    },
  ],

  applications: [
    {
      title: 'Road and rail networks',
      text: 'Each junction or station is linked to only a few others, so these graphs are sparse. A route planner can keep them as lists of neighbours, so that a step from a place reads only the roads that leave it.',
    },
    {
      title: 'Links shared in files',
      text: 'Data about networks is often shared as a text file with one link per line, which is an edge list. A program reads it and then builds the lists or the table it needs.',
    },
    {
      title: 'The distance chart of an atlas',
      text: 'A chart with a row and a column for each city and a number for every pair is a table in which no place is wasted.',
    },
  ],

  interview: [
    {
      id: 'graph-representations-compare',
      level: 'beginner',
      type: 'concept',
      question: 'Compare an adjacency list and an adjacency matrix. When would you choose each?',
      expects: 'Memory, checking one link, and listing neighbours compared, ending with lists for sparse graphs and the matrix for small or dense ones.',
      approach: 'Compare memory first, then the two jobs a program does most: check one link, list the neighbours.',
      steps: [
        'Memory: O(n + m) for the lists, which store real links only; O(n²) for the matrix, which stores every pair.',
        'Check a link: the list searches one node’s list; the matrix takes one look. List neighbours: the list hands them over; the matrix reads a whole row.',
        'So use lists when m is far below n × n, and the matrix when the graph is dense or small and links are checked often.',
      ],
      why: 'Most graph methods list neighbours over and over, which costs O(n + m) in all with lists and O(n²) with the matrix.',
      alternatives: ['Lists of neighbours kept in Sets, not arrays, check one link in about one step and still use O(n + m) memory.'],
      hints: ['How many places does the matrix have?', 'Which job do graph methods do most often?'],
      followUps: ['How would you store weights in each?', 'What does adding a node cost in each?'],
    },
    {
      id: 'graph-representations-scale',
      level: 'intermediate',
      type: 'scenario',
      question: 'A social network has a million people, each with about 200 friends. How much memory would an adjacency matrix need, and what would you use instead?',
      expects: 'The two counts worked out, 10¹² places against about 2 × 10⁸ entries, and the conclusion: the graph is sparse, so lists.',
      approach: 'Work out n × n, then the number of links and entries.',
      steps: [
        'n is 10⁶, so the matrix has n × n = 10¹² places, nearly all 0.',
        'Each person has about 200 friends, so there are about 10⁶ × 200 / 2 = 10⁸ friendships.',
        'An adjacency list writes each friendship twice: about 2 × 10⁸ entries, plus a list per person.',
        'That is about 5,000 times less, so use an adjacency list.',
      ],
      why: 'The matrix pays for every pair; the list pays only for links, and 200 out of a possible million per person is very sparse.',
      complexity: {
        time: 'Listing one person’s friends takes about 200 steps with lists, against a million, n, along a row of the matrix.',
        space: 'O(n + m) for the lists, about 2 × 10⁸ entries, against O(n²), 10¹² places, for the matrix.',
      },
      alternatives: ['An edge list of the 10⁸ friendships uses even less memory, but cannot list one person’s friends without reading them all.'],
      hints: ['How many pairs of people are there?', 'How many friendships, counting each once?'],
      followUps: ['Which questions would still be slow with the lists?', 'What changes if the friendships go one way, like following?'],
    },
    {
      id: 'graph-representations-reverse',
      level: 'intermediate',
      type: 'coding',
      question:
        'Given the adjacency list of a directed graph, build the adjacency list of the same graph with every link turned round. Write it as `turnRound(graph)`, returning a new Map; the tests build the graph from one-way links and read each list back in sorted order.',
      expects: 'A new Map with an empty list for every node, then, for each entry b in a’s list, a pushed onto b’s new list. O(n + m).',
      approach: 'A link from a to b becomes a link from b to a. Visit every link once.',
      steps: [
        'Make a new Map and give every node an empty list.',
        'For each node a and each b in a’s list, push a onto b’s list in the new Map.',
        'Return the new Map.',
      ],
      code: {
        javascript: `function turnRound(graph) {
  const result = new Map()
  for (const [node, list] of graph) {
    result.set(node, [])
  }
  for (const [a, list] of graph) {
    for (const b of list) {
      result.get(b).push(a)
    }
  }
  return result
}

// Helpers: build the lists from one-way links, and read the answer back.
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

function turnRoundOf(nodes, links) {
  const result = {}
  for (const [node, list] of turnRound(makeGraph(nodes, links))) {
    result[node] = list.slice().sort()
  }
  return result
}

console.log(turnRoundOf(['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']]))
`,
      },
      why: 'Every link is read once and written once, the other way round, and every node gets a list first, so a node with no links is kept.',
      complexity: { time: 'O(n + m).', space: 'O(n + m) for the new lists.' },
      alternatives: ['With an adjacency matrix, turning every link round is flipping the table over its diagonal: O(n²).'],
      hints: ['What does a link from a to b become?', 'Why give every node an empty list first?'],
      run: {
        kind: 'function',
        functionName: 'turnRoundOf',
        starter: {
          javascript: `function turnRound(graph) {
  const result = new Map()
  // Return a new Map in which each link from a to b becomes a link from b to a.
  return result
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

function turnRoundOf(nodes, links) {
  const result = {}
  for (const [node, list] of turnRound(makeGraph(nodes, links))) {
    result[node] = list.slice().sort()
  }
  return result
}
`,
        },
        tests: [
          { args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']]], returns: { A: ['C'], B: ['A'], C: ['B'], D: ['C'] } },
          { args: [['A'], []], returns: { A: [] } },
          { args: [['A', 'B'], [['A', 'B'], ['B', 'A']]], returns: { A: ['B'], B: ['A'] } },
          { args: [['A', 'B', 'C'], [['A', 'C'], ['B', 'C']]], returns: { A: [], B: [], C: ['A', 'B'] } },
          { args: [['A', 'B', 'C'], [['A', 'B'], ['A', 'C']]], returns: { A: [], B: ['A'], C: ['A'] } },
        ],
      },
      followUps: ['What is this new graph useful for?', 'How would you do it with an edge list?'],
    },
  ],

  exercises: [
    {
      id: 'graph-representations-table',
      title: 'From links to a table',
      level: 'beginner',
      kind: 'function',
      functionName: 'toTable',
      prompt: [
        'Write `toTable(nodes, links)`, which returns the adjacency matrix of an undirected graph: an array with one row for each node, in the order of `nodes`, each row holding a 0 or 1 for each node.',
        'Every link goes both ways, so it puts a 1 in two places.',
      ],
      examples: [
        { input: "toTable(['A', 'B', 'C'], [['A', 'B'], ['B', 'C']])", output: '[[0, 1, 0], [1, 0, 1], [0, 1, 0]]' },
        { input: "toTable(['A', 'B'], [])", output: '[[0, 0], [0, 0]]', note: 'No links: all 0s, but still a row and a column for each node.' },
      ],
      constraints: ['1 to 8 nodes, named by capital letters.', 'Links join two different nodes, and no link appears twice.'],
      starter: {
        javascript: `function toTable(nodes, links) {
  const table = []
  // Your code here
  return table
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C']]], returns: [[0, 1, 0], [1, 0, 1], [0, 1, 0]] },
        { args: [['A'], []], returns: [[0]] },
        { args: [['A', 'B'], []], returns: [[0, 0], [0, 0]] },
        { args: [['A', 'B', 'C', 'D'], [['D', 'A']]], returns: [[0, 0, 0, 1], [0, 0, 0, 0], [0, 0, 0, 0], [1, 0, 0, 0]] },
        { args: [['A', 'B', 'C'], [['A', 'B'], ['A', 'C'], ['B', 'C']]], returns: [[0, 1, 1], [1, 0, 1], [1, 1, 0]] },
        {
          args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']]],
          returns: [
            [0, 1, 1, 0, 0],
            [1, 0, 0, 1, 0],
            [1, 0, 0, 1, 0],
            [0, 1, 1, 0, 1],
            [0, 0, 0, 1, 0],
          ],
        },
      ],
      hints: [
        'First make n rows of n zeros, with a loop inside a loop.',
        'Each node needs a number: its row and its column. A Map from node to position gives it in one step.',
        'For each link [a, b], set table[row of a][column of b] = 1 and table[row of b][column of a] = 1.',
      ],
      solutions: [
        {
          title: 'A Map of positions',
          code: {
            javascript: `function toTable(nodes, links) {
  const position = new Map()
  for (let i = 0; i < nodes.length; i++) {
    position.set(nodes[i], i)
  }
  const table = []
  for (let i = 0; i < nodes.length; i++) {
    const row = []
    for (let j = 0; j < nodes.length; j++) {
      row.push(0)
    }
    table.push(row)
  }
  for (const [a, b] of links) {
    table[position.get(a)][position.get(b)] = 1
    table[position.get(b)][position.get(a)] = 1
  }
  return table
}
`,
          },
          explanation: 'The Map gives each node’s position in one step. The zeros cost n × n steps, and each link two more.',
          complexity: { time: 'O(n² + m).', space: 'O(n²) for the table.' },
        },
        {
          title: 'Find each position with indexOf',
          code: {
            javascript: `function toTable(nodes, links) {
  const table = []
  for (let i = 0; i < nodes.length; i++) {
    const row = []
    for (let j = 0; j < nodes.length; j++) {
      row.push(0)
    }
    table.push(row)
  }
  for (const [a, b] of links) {
    const i = nodes.indexOf(a)
    const j = nodes.indexOf(b)
    table[i][j] = 1
    table[j][i] = 1
  }
  return table
}
`,
          },
          explanation: 'Shorter, but indexOf searches the nodes from the start for every link, so each link costs up to n steps instead of one.',
          complexity: { time: 'O(n² + m × n).', space: 'O(n²) for the table.' },
        },
      ],
    },
    {
      id: 'graph-representations-links',
      title: 'From lists back to links',
      level: 'intermediate',
      kind: 'function',
      functionName: 'linkListOf',
      prompt: [
        'Write `linkList(graph)`, which turns the adjacency list of an undirected graph into an edge list: every link once, written as text such as `\'A-B\'` with the earlier letter first. Go through the nodes in the Map’s order and each list in its own order.',
        'Each link is in two lists, so take care to give it once. The tests call `linkListOf(nodes, links)`, which builds the graph with makeGraph and calls your function. Only `linkList` needs writing.',
      ],
      examples: [
        { input: "linkListOf(['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']])", output: "['A-B', 'A-C', 'B-D', 'C-D', 'D-E']" },
        { input: "linkListOf(['A', 'B', 'C'], [['C', 'A'], ['B', 'C'], ['A', 'B']])", output: "['A-C', 'A-B', 'B-C']", note: 'A’s list is [C, B], so A-C comes first.' },
      ],
      constraints: ['1 to 8 nodes, named by capital letters.', 'Links join two different nodes, and no link appears twice.'],
      starter: {
        javascript: `function linkList(graph) {
  const result = []
  // Your code here
  return result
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

function linkListOf(nodes, links) {
  return linkList(makeGraph(nodes, links))
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E']]], returns: ['A-B', 'A-C', 'B-D', 'C-D', 'D-E'] },
        { args: [['A', 'B', 'C'], []], returns: [] },
        { args: [['A', 'B'], [['B', 'A']]], returns: ['A-B'] },
        { args: [['A', 'B', 'C', 'D', 'E'], [['D', 'E'], ['A', 'B']]], returns: ['A-B', 'D-E'] },
        { args: [['A', 'B', 'C'], [['C', 'A'], ['B', 'C'], ['A', 'B']]], returns: ['A-C', 'A-B', 'B-C'] },
        { args: [['A', 'B', 'C', 'D'], [['A', 'D'], ['B', 'D'], ['C', 'D']]], returns: ['A-D', 'B-D', 'C-D'] },
      ],
      hints: [
        'Go through every node and every neighbour in its list: each link turns up twice, once from each end.',
        'Keep only one of the two: the one seen from the earlier letter.',
        'Push node + \'-\' + next only when node < next.',
      ],
      solutions: [
        {
          title: 'Keep the link from its earlier end',
          code: {
            javascript: `function linkList(graph) {
  const result = []
  for (const [node, list] of graph) {
    for (const next of list) {
      if (node < next) {
        result.push(node + '-' + next)
      }
    }
  }
  return result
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

function linkListOf(nodes, links) {
  return linkList(makeGraph(nodes, links))
}
`,
          },
          explanation: 'Every link is seen once from each end. The test node < next is true at exactly one of them, the earlier letter, so each link is pushed once, already written the right way round.',
          complexity: { time: 'O(n + m).', space: 'O(m) for the answer.' },
        },
        {
          title: 'Remember the links already given',
          code: {
            javascript: `function linkList(graph) {
  const result = []
  const given = new Set()
  for (const [node, list] of graph) {
    for (const next of list) {
      let name = node + '-' + next
      if (next < node) {
        name = next + '-' + node
      }
      if (!given.has(name)) {
        given.add(name)
        result.push(name)
      }
    }
  }
  return result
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

function linkListOf(nodes, links) {
  return linkList(makeGraph(nodes, links))
}
`,
          },
          explanation: 'Each link is named the same way from both ends, earlier letter first, and a Set remembers the names already given, so the second sighting is skipped.',
          complexity: { time: 'O(n + m).', space: 'O(m) for the Set and the answer.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'graph-build',
    input: {
      graph: { directed: true, nodes: ['A', 'B', 'C', 'D'], links: [['A', 'B'], ['B', 'C'], ['C', 'A'], ['C', 'D']] },
      way: 'table',
    },
    intro: 'The four one-way roads written as an adjacency matrix. Watch each link put a single 1 in its row and column, then watch every place of each row being read to find the 1s.',
  },

  experiment: {
    visualizer: 'graph-lab',
    input: { operation: 'check' },
    intro: 'Your own graph as an adjacency list, each job run for real and counted beside an adjacency matrix doing the same job. It starts with the five friends.',
    tasks: [
      'Ask whether A and E are linked. Predict how many looks the lists need and how many the table needs, then check.',
      'List D’s neighbours, then E’s. Predict both counts each time. Why does the table’s count stay the same?',
      'Add a node F. Predict how many places the table must copy, then check. What did the lists have to do?',
      'Choose the start with every node linked and ask whether two nodes are linked. Is the gap between the two ways bigger or smaller than for the friends? Why?',
    ],
  },

  quiz: [
    {
      id: 'graph-representations-quiz-memory',
      type: 'choice',
      question: 'A graph has 1,000 nodes. How many places does its adjacency matrix have?',
      options: [
        { text: '1,000,000', correct: true, why: 'A row and a column for each node: 1,000 × 1,000 places, whatever the number of links.' },
        { text: '1,000', why: 'That is one per node, the number of lists in an adjacency list. The table has a whole row for each node.' },
        { text: '2,000', why: 'That counts the rows and the columns, not the places where they meet.' },
        { text: '499,500', why: 'That is the number of pairs, 1,000 × 999 / 2. The table has a place for both orders of each pair, and for each node with itself.' },
      ],
    },
    {
      id: 'graph-representations-quiz-row',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const nodes = ['A', 'B', 'C', 'D']
const table = [
  [0, 1, 1, 0],
  [1, 0, 0, 1],
  [1, 0, 0, 1],
  [0, 1, 1, 0],
]
const found = []
for (let j = 0; j < nodes.length; j++) {
  if (table[3][j] === 1) {
    found.push(nodes[j])
  }
}
console.log(found.join(' '))
console.log(table[0][3])
`,
      },
      answer: ['B C', '0'],
      why: 'Row 3 is D’s row, 0 1 1 0, so D’s neighbours are B and C. table[0][3] is row A, column D, which holds 0: A and D are not linked.',
    },
    {
      id: 'graph-representations-quiz-both',
      type: 'blank',
      question: 'Fill in the gap so that every link goes both ways and the table of the line A-B-C is printed.',
      code: {
        javascript: `const nodes = ['A', 'B', 'C']
const position = new Map([['A', 0], ['B', 1], ['C', 2]])
const table = [
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
]
for (const [a, b] of [['A', 'B'], ['B', 'C']]) {
  table[position.get(a)][position.get(b)] = 1
  table[___][position.get(a)] = 1
}
for (let i = 0; i < nodes.length; i++) {
  console.log(nodes[i] + ': ' + table[i].join(' '))
}
`,
      },
      answers: ['position.get(b)'],
      prints: ['A: 0 1 0', 'B: 1 0 1', 'C: 0 1 0'],
      why: 'The first line marks the link from a to b. For it to go both ways, row b, column a needs a 1 too, so the row is b’s position.',
    },
    {
      id: 'graph-representations-quiz-count',
      type: 'bug',
      question: 'The five friends are kept as an adjacency list. This should print how many links the graph has, 5. Which line is wrong?',
      code: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C', 'E']], ['E', ['D']]])
let total = 0
for (const [node, list] of graph) {
  total = total + list.length
}
console.log(total)
`,
      },
      line: 6,
      fixed: {
        javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['A', 'D']], ['C', ['A', 'D']], ['D', ['B', 'C', 'E']], ['E', ['D']]])
let total = 0
for (const [node, list] of graph) {
  total = total + list.length
}
console.log(total / 2)
`,
      },
      fixedPrints: ['5'],
      why: 'Each two-way link is in two lists, so adding up the list lengths gives 10, twice the number of links. Halving it gives 5.',
    },
    {
      id: 'graph-representations-quiz-choose',
      type: 'choice',
      question: 'A program keeps a map of 50,000 road junctions, each joined to 3 or 4 others, and mostly asks where you can go next from a junction. Which way suits it best?',
      options: [
        { text: 'An adjacency list', correct: true, why: 'The graph is sparse, so the lists are small, and each junction’s next steps are its own list.' },
        { text: 'An adjacency matrix', why: 'That is 2,500,000,000 places, nearly all 0, and listing a junction’s roads reads a whole row of 50,000.' },
        { text: 'An edge list', why: 'It is small, but finding the roads from one junction means reading every road in the country.' },
      ],
    },
    {
      id: 'graph-representations-quiz-steps',
      type: 'order',
      question: 'Put the steps of building an adjacency matrix from an edge list in order.',
      steps: [
        'Give each node a position: the number of its row and its column.',
        'Make n rows of n zeros.',
        'Take the next link, from a to b, and find the positions of a and b.',
        'Put 1 in row a, column b.',
        'When every link has been marked, hand back the table.',
      ],
      why: 'Positions say where to write, and the zeros must exist before a 1 can replace one.',
    },
  ],

  takeaways: [
    'An adjacency list gives each node a list of its neighbours; it uses O(n + m) memory and hands over neighbours quickly.',
    'An adjacency matrix is an n × n table of 0s and 1s; it checks one link in one look but always uses O(n²) memory.',
    'An edge list is just the links, as they come: the simplest to write, and slow for questions about one node.',
    'Most real graphs are sparse, with few links compared with n × n, so adjacency lists are the usual choice.',
    'A dense graph, or a small one where links are checked often, suits the adjacency matrix.',
  ],

  related: [
    { lesson: 'graphs-intro', why: 'Graphs, their kinds, and makeGraph, which builds the adjacency list.' },
    { lesson: 'two-dimensional-arrays', why: 'Arrays of rows, which is what an adjacency matrix is in JavaScript.' },
    { lesson: 'breadth-first-search', why: 'The first method that walks a graph, reading one adjacency list after another.' },
    { lesson: 'space-complexity', why: 'Counting memory, the biggest difference between the three ways.' },
  ],
}
