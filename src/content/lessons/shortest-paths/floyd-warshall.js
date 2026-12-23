// Lesson 4 of "Shortest path algorithms". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'floyd-warshall',
  module: 'shortest-paths',
  title: 'Floyd–Warshall: every pair at once',
  summary:
    'The Floyd–Warshall algorithm fills a table with the shortest distance between every pair of nodes by letting each node in turn be a stop on the way; three loops, O(n³) time and n × n memory.',

  terms: [
    {
      term: 'all-pairs shortest paths',
      meaning: 'The problem of finding the shortest distance from every node to every other node, not just from one start.',
    },
    {
      term: 'Floyd–Warshall algorithm',
      meaning: 'A way to solve all-pairs shortest paths with a table: start from the links alone, then let each node in turn be a stop on the way, keeping every way that the stop makes shorter.',
    },
  ],

  intro: [
    'Dijkstra’s algorithm and the Bellman–Ford algorithm both answer for one start. Sometimes you want every answer at once, like the grid of distances some road atlases print, with a row and a column for each city and the distance between them where they cross.',
    'This lesson builds that whole table with three short loops, one inside another. It copes with negative weights, it notices a negative cycle, and its code is only a few lines long.',
  ],

  why: [
    'Some questions need the distance between every pair of nodes. Which town is the best place for a hospital, so that the farthest house is as near as possible? How far apart are the two farthest places in a network? Is every place within an hour of every other?',
    'You could run a one-start method from every node in turn. That works, but it is longer to write, and it needs care when weights are negative. For a small graph, one table filled by three loops does the whole job.',
  ],

  analogy: [
    'Picture the map app making, once and for all, a table of the quickest time between every two places you visit: home, school, the shop and the station. At first it only fills in the direct roads, and leaves a blank wherever there is none.',
    'Then it asks one question about every pair of places: would the trip be quicker if it went via home? Wherever it would, it writes the quicker time. Next it asks the same about going via school, then via the shop, then via the station. Each round can use the times the earlier rounds improved.',
    'Once every place has had its turn as the stop on the way, every time in the table is the quickest route, through any number of stops.',
  ],

  beginner: [
    'Finding the shortest distance from every node to every other is called **all-pairs shortest paths**. The answer is a table, `dist`, with a row for each node you start from and a column for each node you go to.',
    'The **Floyd–Warshall algorithm** fills it in two stages. First the start: 0 from each node to itself, the weight of the link where there is one, and Infinity everywhere else. Then let each node k in turn be a stop on the way. For every row i and column j, ask: is going from i to k and then from k to j shorter than what the table says? If dist[i][k] + dist[k][j] < dist[i][j], write the sum in.',
    'Here it is on the example: one-way links A>B 3, B>C 1, A>C 7, C>D 2 and D>A 2. The table starts with just those five weights.',
    {
      type: 'table',
      caption: 'The ways each stop makes shorter, in the order they are found',
      head: ['Stop', 'Shorter ways found'],
      rows: [
        ['A', 'D to B: 2 + 3 = 5. D to C: 2 + 7 = 9.'],
        ['B', 'A to C: 3 + 1 = 4, less than 7. D to C: 5 + 1 = 6, less than 9.'],
        ['C', 'A to D: 4 + 2 = 6. B to D: 1 + 2 = 3.'],
        ['D', 'B to A: 3 + 2 = 5. C to A: 2 + 2 = 4. C to B: 2 + 5 = 7.'],
      ],
    },
    'Look at D to C. The stop at A found 9, through A. The stop at B then found 6, by adding the link B>C to the 5 for D to B that the stop at A had just found. Later stops build on what earlier stops found. After all four stops the table is finished.',
    {
      type: 'table',
      caption: 'The finished table: the shortest distance from each row’s node to each column’s node',
      head: ['From', 'To A', 'To B', 'To C', 'To D'],
      rows: [
        ['A', '0', '3', '4', '6'],
        ['B', '5', '0', '1', '3'],
        ['C', '4', '7', '0', '2'],
        ['D', '2', '5', '6', '0'],
      ],
    },
    'The code is three loops, one inside another, with the stop k on the outside. Here they are on part of the example: only A, B and C, as rows and columns 0, 1 and 2, with the links A>B 3, B>C 1 and A>C 7.',
    {
      type: 'code',
      code: {
        javascript: `const dist = [
  [0, 3, 7],
  [Infinity, 0, 1],
  [Infinity, Infinity, 0],
]
const n = dist.length
for (let k = 0; k < n; k++) {
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (dist[i][k] + dist[k][j] < dist[i][j]) {
        dist[i][j] = dist[i][k] + dist[k][j]
      }
    }
  }
}
console.log(dist[0][2])
`,
      },
      caption: 'Prints 4.',
    },
    'The table also shows a negative cycle. Every place on the diagonal, from a node to itself, starts at 0. If a way round from a node back to itself adds up to less than 0, a stop will find it and write a negative number there. So after the loops, check the diagonal: a number below 0 means a negative cycle, and the table cannot be trusted.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the map app',
      text: 'Asking "is it quicker via home?" for every pair is one stop. Doing it for home, then school, then the shop, then the station means a trip through several of them is found piece by piece: the piece via home first, then the rest built on it.',
    },
  ],

  technical: [
    'What the table holds: after stops 0 to k, dist[i][j] is the length of the shortest way from i to j whose stops on the way are only among nodes 0 to k. Stop k either helps a way or not. If it does, the way is a best way from i to k plus a best way from k to j, each using only the earlier stops, and those are already in the table. So the answer is built from smaller answers, and after the last stop every node may be used.',
    'That is why k must be the outer loop. When stop k is tried, every dist[i][k] and dist[k][j] must already be final for the earlier stops. With k on the inside, each dist[i][j] would be settled in one go, before the places it needs are ready, and some ways would never be found.',
    'Changing the table in place, instead of building a new table for each stop, is safe. While k is the stop, row k and column k do not change: dist[k][k] is 0, so going through k from k gains nothing.',
    'Negative weights are fine. A negative cycle makes some diagonal place fall below 0, and then the other numbers mean nothing. For a graph whose links go both ways, put each weight in both places, dist[a][b] and dist[b][a].',
    'To get the paths, keep a second table, next[i][j], the first node after i on the way to j. It starts as j wherever there is a link, and when a stop k improves dist[i][j], set next[i][j] to next[i][k]. To walk a way, follow next from i until you reach j.',
    'Cost: n stops, each trying all n × n places, is n³ tries whatever the links: O(n³) time and O(n²) memory. Running Dijkstra’s algorithm from every node costs O(n × (n + m) log n), better when there are few links and no negative weights. On a graph where most pairs are linked, m is close to n², and the three loops win. The method is named after Robert Floyd, who published it in 1962, and Stephen Warshall, who published the same loops that year for the question of which nodes can reach which.',
  ],

  figures: [
    {
      figure: 'through-stop',
      caption:
        'One question the algorithm asks: is A to C shorter through the stop B? 3 + 1 = 4 beats the direct 7, so row A, column C becomes 4. The table on the right is the example after B has been a stop.',
    },
  ],

  walkthrough: {
    intro: 'The Floyd–Warshall algorithm on the lesson’s example: build the starting table from the links, let each node be a stop, check the diagonal, then print the table row by row.',
    code: {
      javascript: `function allPairs(nodes, links) {
  const n = nodes.length
  const index = new Map()
  for (let i = 0; i < n; i++) {
    index.set(nodes[i], i)
  }
  const dist = []
  for (let i = 0; i < n; i++) {
    const row = []
    for (let j = 0; j < n; j++) {
      if (i === j) {
        row.push(0)
      } else {
        row.push(Infinity)
      }
    }
    dist.push(row)
  }
  for (const [a, b, weight] of links) {
    dist[index.get(a)][index.get(b)] = weight
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j]
        }
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (dist[i][i] < 0) {
      return null
    }
  }
  return dist
}

const nodes = ['A', 'B', 'C', 'D']
const dist = allPairs(nodes, [['A', 'B', 3], ['B', 'C', 1], ['A', 'C', 7], ['C', 'D', 2], ['D', 'A', 2]])
if (dist === null) {
  console.log('A negative cycle: no shortest distances')
} else {
  for (let i = 0; i < nodes.length; i++) {
    console.log(nodes[i] + ': ' + dist[i].join(' '))
  }
}
`,
    },
    steps: [
      { lines: [39, 40], text: 'Four nodes and five one-way links: the lesson’s example.' },
      { lines: [1, 6], text: 'n is 4. index turns each node’s name into its row and column number: A 0, B 1, C 2, D 3.' },
      { lines: [7, 18], text: 'Build the starting table: 0 where a row meets its own column, Infinity everywhere else.' },
      { lines: [19, 21], text: 'Write each link’s weight in its row and column: 3 in row A, column B, and so on.' },
      { lines: [22, 24], text: 'The stop k is the outer loop. For each stop, try every row i and every column j.' },
      { lines: [25, 27], text: 'If going from i to k and on to j beats the table, write the sum in. With A as the stop, D to B becomes 5 and D to C becomes 9.' },
      { lines: [22, 30], text: 'The stops B, C and D follow, each building on what the earlier ones found, as the lesson’s table shows: 9 improvements in all.' },
      { lines: [31, 35], text: 'Check the diagonal. Every place is still 0, so there is no negative cycle.' },
      { lines: [36], text: 'Give back the finished table.' },
      { lines: [41, 47], text: 'The table is not null, so print each row with its node’s name: A: 0 3 4 6, then B, C and D.' },
    ],
    output: ['A: 0 3 4 6', 'B: 5 0 1 3', 'C: 4 7 0 2', 'D: 2 5 6 0'],
  },

  complexity: {
    time: {
      summary: 'O(n³) for n nodes: n stops, each trying all n × n places, however many links there are. No badge fits: the work grows with the cube of the number of nodes, eight times over when the nodes double.',
      best: 'There is no lucky graph: every one of the n × n × n tries is made, even when nothing improves.',
      average: 'n × n × n tries, each one addition and one comparison.',
      worst: 'n × n × n tries; a graph full of links costs no more than an empty one.',
      why: [
        'The three loops each run n times, one inside another: n × n × n tries.',
        'Nothing ends the loops early, so the count never changes.',
        'With 100 nodes that is a million tries, which is quick; with 10,000 nodes it is a million million, which is not.',
      ],
    },
    space: {
      summary: 'The table has n × n places: O(n²) memory, whatever the number of links.',
      growth: 'quadratic',
      why: [
        'One number for every pair of nodes, kept in place as the stops improve it.',
        'A second table for the paths doubles that, which is still O(n²).',
      ],
    },
  },

  prosCons: {
    pros: [
      'The shortest distance between every pair of nodes, in one short piece of code.',
      'Right with negative weights, and a negative cycle shows up on the diagonal.',
      'No heap and no queue: just a table and three loops.',
      'For small graphs, or graphs where most pairs are linked, it is as fast as anything.',
    ],
    cons: [
      'O(n³) time whatever the links, so it is far too slow for big graphs.',
      'The table needs n × n memory, even when there are few links.',
      'If you only need distances from one start, a one-start method does much less work.',
    ],
  },

  mistakes: [
    {
      title: 'Putting the stop loop inside',
      text: 'The stop k must be the outer loop. With k on the inside, each place is settled in one go, before the places it needs are ready. Here, with one-way links A>D, D>C and C>B, A to B should be 3, but with k inside it stays Infinity.',
      wrong: {
        javascript: `const dist = [
  [0, Infinity, Infinity, 1],
  [Infinity, 0, Infinity, Infinity],
  [Infinity, 1, 0, Infinity],
  [Infinity, Infinity, 1, 0],
]
for (let i = 0; i < 4; i++) {
  for (let j = 0; j < 4; j++) {
    for (let k = 0; k < 4; k++) {
      if (dist[i][k] + dist[k][j] < dist[i][j]) {
        dist[i][j] = dist[i][k] + dist[k][j]
      }
    }
  }
}
console.log(dist[0][1])
`,
      },
      right: {
        javascript: `const dist = [
  [0, Infinity, Infinity, 1],
  [Infinity, 0, Infinity, Infinity],
  [Infinity, 1, 0, Infinity],
  [Infinity, Infinity, 1, 0],
]
for (let k = 0; k < 4; k++) {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (dist[i][k] + dist[k][j] < dist[i][j]) {
        dist[i][j] = dist[i][k] + dist[k][j]
      }
    }
  }
}
console.log(dist[0][1])
`,
      },
    },
    {
      title: 'Starting the diagonal at Infinity',
      text: 'The distance from a node to itself is 0. If the diagonal starts at Infinity, the rest of the table still comes out right, but each diagonal place ends up holding the cheapest way round from that node back to itself, and a printed table shows those numbers instead of 0.',
    },
    {
      title: 'Using it on a big graph',
      text: 'For 10,000 nodes the table has 100 million places, and the loops make a million million tries. On a big graph with few links, run a one-start method from the nodes you need instead.',
    },
  ],

  applications: [
    {
      title: 'Distance tables',
      text: 'Some road atlases print a grid of the distances between major cities, one row and one column for each. For a few hundred places, three loops fill such a grid in one go.',
    },
    {
      title: 'Choosing a central place',
      text: 'The best place for a fire station or a warehouse is often the one whose farthest destination is nearest. Finding it needs the distance from every candidate to every place: the whole table.',
    },
    {
      title: 'Who can reach whom',
      text: 'The same three loops with true and false instead of numbers answer which nodes can reach which, directly or not: which tasks depend on which, or which pages of a small site link to which, through any number of steps.',
    },
  ],

  interview: [
    {
      id: 'floyd-warshall-order',
      level: 'intermediate',
      type: 'concept',
      question: 'In the Floyd–Warshall algorithm, why must the loop over the stop k be the outer one?',
      expects:
        'After the stops 0 to k − 1, dist[i][j] is the best way using only those stops. Trying stop k needs dist[i][k] and dist[k][j] to be final for the earlier stops, for every i and j. With k outside, all of them are, because a whole pass for each earlier stop has finished. With k inside, dist[i][j] is decided at once while places it depends on may still be Infinity.',
      approach: 'Say what the table means after each stop, then ask what stop k needs to be true.',
      steps: [
        'After stops 0 to k − 1, each place holds the best way using only those stops.',
        'Stop k improves i to j by joining a best way i to k and a best way k to j.',
        'Those two must already be right for the earlier stops, for every i and j.',
        'Only a full pass over all i and j for each stop, before the next stop, guarantees that.',
      ],
      why: 'The method builds bigger answers from smaller ones, and the smaller ones must be finished before they are used. The outer loop is what finishes them.',
      alternatives: [],
      hints: ['What does dist[i][j] mean halfway through?', 'Try one-way links A>D, D>C, C>B with k inside.'],
      followUps: ['Why is it safe to change the table in place?', 'Does the order of i and j matter?'],
    },
    {
      id: 'floyd-warshall-reach',
      level: 'intermediate',
      type: 'coding',
      question: 'Given the nodes and one-way links of a graph, return a table of true and false: can node i reach node j?',
      expects:
        'The same three loops on true and false: reach[i][j] becomes true if reach[i][k] and reach[k][j] are both true. Start with true on the diagonal and for each link. O(n³) time, O(n²) memory.',
      approach: 'Swap the numbers for true and false: "shorter through k" becomes "reachable through k".',
      steps: [
        'Make an n × n table, true on the diagonal, false elsewhere.',
        'Set reach[a][b] to true for every link a>b.',
        'For each stop k, then each i, then each j: if reach[i][k] and reach[k][j], set reach[i][j] to true.',
        'Return the table.',
      ],
      code: {
        javascript: `function canReach(nodes, links) {
  const n = nodes.length
  const reach = []
  for (let i = 0; i < n; i++) {
    const row = []
    for (let j = 0; j < n; j++) {
      row.push(i === j)
    }
    reach.push(row)
  }
  for (const [a, b] of links) {
    reach[nodes.indexOf(a)][nodes.indexOf(b)] = true
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (reach[i][k] && reach[k][j]) {
          reach[i][j] = true
        }
      }
    }
  }
  return reach
}

const reach = canReach(['A', 'B', 'C'], [['A', 'B'], ['B', 'C']])
console.log(reach[0][2] + ' ' + reach[2][0])
`,
      },
      why: 'After stop k, reach[i][j] is true exactly when some way from i to j uses only stops 0 to k: the same argument as for distances.',
      complexity: { time: 'O(n³).', space: 'O(n²).' },
      alternatives: ['A breadth-first search from every node: O(n × (n + m)), faster when there are few links.'],
      hints: ['What plays the part of "shorter" when there are no numbers?', 'Which loop goes outside?'],
      run: {
        kind: 'function',
        functionName: 'canReach',
        starter: {
          javascript: `function canReach(nodes, links) {
  // Return a table of rows in the order of nodes: reach[i][j] is true when nodes[i] can reach nodes[j]
  return []
}
`,
        },
        tests: [
          { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C']]], returns: [[true, true, true], [false, true, true], [false, false, true]] },
          { args: [['A'], []], returns: [[true]] },
          { args: [['A', 'B'], []], returns: [[true, false], [false, true]] },
          { args: [['A', 'B', 'C'], [['A', 'B'], ['B', 'C'], ['C', 'A']]], returns: [[true, true, true], [true, true, true], [true, true, true]] },
          {
            args: [['A', 'B', 'C', 'D'], [['A', 'D'], ['D', 'C'], ['C', 'B']]],
            returns: [[true, true, true, true], [false, true, false, false], [false, true, true, false], [false, true, true, true]],
          },
          {
            args: [['A', 'B', 'C', 'D'], [['A', 'B'], ['C', 'D'], ['D', 'C']]],
            returns: [[true, true, false, false], [false, true, false, false], [false, false, true, true], [false, false, true, true]],
          },
        ],
      },
      followUps: ['How would you find every node that can reach a given node?', 'How would you spot a cycle from the table?'],
    },
    {
      id: 'floyd-warshall-choose',
      level: 'advanced',
      type: 'concept',
      question: 'You need the distance between every pair of nodes. When would you use the Floyd–Warshall algorithm, and when Dijkstra’s algorithm from every node?',
      expects:
        'Floyd–Warshall: O(n³) whatever the links, copes with negative weights, simple; best for small graphs or graphs where most pairs are linked. Dijkstra from every node: O(n × (n + m) log n), much better for big graphs with few links, but only with weights of zero or more.',
      approach: 'Compare the costs in terms of n and m, then ask about negative weights.',
      steps: [
        'Floyd–Warshall costs n³ tries and n × n memory, however many links there are.',
        'Dijkstra from each node costs about n × (n + m) log n.',
        'When m is close to n², that is n³ log n, worse than n³; when m is close to n, it is about n² log n, far better.',
        'With negative weights Dijkstra can be wrong, so Floyd–Warshall, or Bellman–Ford first to remove the negative weights, is needed.',
      ],
      why: 'The best choice depends on how many links there are and whether any weight is below zero; the costs above make the trade clear.',
      alternatives: ['Run the Bellman–Ford algorithm once to remove negative weights without changing which ways are shortest, then Dijkstra from every node.'],
      hints: ['What is m for a graph where every pair is linked?', 'Which method minds negative weights?'],
      followUps: ['How much memory does each need?', 'What if you only need the distances from 3 of the nodes?'],
    },
    {
      id: 'floyd-warshall-growth',
      level: 'intermediate',
      type: 'complexity',
      question:
        'Nodes are numbered 0 to n − 1, and each link is [a, b, weight]. How do the time and the memory of this function grow with n? Would a graph with no links at all be any quicker?',
      snippet: {
        javascript: `function allDistances(n, links) {
  const dist = []
  for (let i = 0; i < n; i++) {
    const row = []
    for (let j = 0; j < n; j++) {
      if (i === j) {
        row.push(0)
      } else {
        row.push(Infinity)
      }
    }
    dist.push(row)
  }
  for (const [a, b, weight] of links) {
    dist[a][b] = weight
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j]
        }
      }
    }
  }
  return dist
}

console.log(allDistances(3, [[0, 1, 4], [1, 2, 1], [0, 2, 7]])[0][2])
`,
      },
      expects:
        'Time O(n³): three loops of n, one inside another, make n × n × n tries, and nothing ends them early. Reading the links adds one step per link, and with no link repeated there are at most n × n of them, so they never change the answer. Memory O(n²) for the table. A graph with no links is no quicker: every try is still made.',
      approach: 'Count the parts one by one: building the table, reading the links, then the three loops. Keep the biggest.',
      steps: [
        'Building the table: n rows of n places, n × n steps.',
        'Reading the links: one step per link, at most n × n of them.',
        'The three loops: n stops, each trying all n × n pairs, n³ tries in all, whatever the table holds.',
        'n³ is the biggest part, so the time is O(n³): it grows eight times over when n doubles. No growth rate of the seven fits it.',
        'The table is the only thing that grows with n: n × n numbers, O(n²) memory.',
      ],
      why: 'The loops do not look at the links at all: they try every stop for every pair. So their cost depends only on n, and the same n³ tries are made for an empty graph as for a full one.',
      complexity: {
        time: 'O(n³) for n nodes, whatever the number of links.',
        space: 'O(n²) for the table.',
      },
      answer: { space: 'quadratic' },
      alternatives: ['When there are few links and no weight below zero, Dijkstra’s algorithm from every node costs about n × (n + m) log n, far less than n³.'],
      hints: [
        'How many times does the innermost line run?',
        'Does any loop depend on the links, or stop early?',
        'n × n × n tries for the time, whatever the links; for the memory, count the places in the table.',
      ],
      followUps: ['What does this code print?', 'How much memory would a second table for the paths add?'],
    },
  ],

  exercises: [
    {
      id: 'floyd-warshall-table',
      title: 'The whole table',
      level: 'intermediate',
      kind: 'function',
      functionName: 'allPairs',
      prompt: [
        'Write `allPairs(nodes, links)`. `links` holds one-way links [a, b, weight], and weights may be negative. Return the table of shortest distances as an array of rows, in the order of `nodes`, with `Infinity` where there is no way. If the graph has a negative cycle, return `null`.',
        'The starter already builds the starting table. Add the loops and the check.',
      ],
      examples: [
        { input: "allPairs(['A', 'B', 'C'], [['A', 'B', 4], ['B', 'A', 1], ['B', 'C', 2]])", output: '[[0, 4, 6], [1, 0, 2], [Infinity, Infinity, 0]]' },
        { input: "allPairs(['A', 'B', 'C'], [['A', 'B', 1], ['B', 'C', -3], ['C', 'A', 1]])", output: 'null', note: 'A > B > C > A adds up to -1.' },
      ],
      constraints: ['1 to 5 nodes, 0 to 10 links.', 'No two links have the same start and end.'],
      starter: {
        javascript: `function allPairs(nodes, links) {
  const n = nodes.length
  const dist = []
  for (let i = 0; i < n; i++) {
    const row = []
    for (let j = 0; j < n; j++) {
      if (i === j) {
        row.push(0)
      } else {
        row.push(Infinity)
      }
    }
    dist.push(row)
  }
  for (const [a, b, weight] of links) {
    dist[nodes.indexOf(a)][nodes.indexOf(b)] = weight
  }
  // Your code here
  return dist
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 3], ['B', 'C', 1], ['A', 'C', 7], ['C', 'D', 2], ['D', 'A', 2]]], returns: [[0, 3, 4, 6], [5, 0, 1, 3], [4, 7, 0, 2], [2, 5, 6, 0]] },
        { args: [['A'], []], returns: [[0]] },
        { args: [['A', 'B'], []], returns: [[0, Infinity], [Infinity, 0]] },
        { args: [['A', 'B', 'C'], [['A', 'B', 4], ['B', 'A', 1], ['B', 'C', 2]]], returns: [[0, 4, 6], [1, 0, 2], [Infinity, Infinity, 0]] },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 5], ['A', 'C', 2], ['C', 'B', -2], ['B', 'D', 1]]], returns: [[0, 0, 2, 1], [Infinity, 0, Infinity, 1], [Infinity, -2, 0, -1], [Infinity, Infinity, Infinity, 0]] },
        { args: [['A', 'B', 'C'], [['A', 'B', 1], ['B', 'C', -3], ['C', 'A', 1]]], returns: null },
      ],
      hints: [
        'Three loops, one inside another: the stop k outside, then the row i, then the column j.',
        'Inside: if dist[i][k] + dist[k][j] is less than dist[i][j], write the sum in.',
        'Afterwards, if any dist[i][i] is below 0, return null.',
      ],
      solutions: [
        {
          title: 'Three loops, then the diagonal',
          code: {
            javascript: `function allPairs(nodes, links) {
  const n = nodes.length
  const dist = []
  for (let i = 0; i < n; i++) {
    const row = []
    for (let j = 0; j < n; j++) {
      if (i === j) {
        row.push(0)
      } else {
        row.push(Infinity)
      }
    }
    dist.push(row)
  }
  for (const [a, b, weight] of links) {
    dist[nodes.indexOf(a)][nodes.indexOf(b)] = weight
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j]
        }
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (dist[i][i] < 0) {
      return null
    }
  }
  return dist
}
`,
          },
          explanation:
            'Each node in turn is a stop, and every place the stop makes shorter is written in. A negative cycle makes the way round from one of its nodes back to itself cost less than 0, which shows on the diagonal.',
          complexity: { time: 'O(n³).', space: 'O(n²) for the table.' },
        },
        {
          title: 'The Bellman–Ford algorithm from every node',
          code: {
            javascript: `function allPairs(nodes, links) {
  const table = []
  for (const start of nodes) {
    const dist = new Map()
    for (const node of nodes) {
      dist.set(node, Infinity)
    }
    dist.set(start, 0)
    for (let round = 1; round < nodes.length; round++) {
      for (const [a, b, weight] of links) {
        if (dist.get(a) + weight < dist.get(b)) {
          dist.set(b, dist.get(a) + weight)
        }
      }
    }
    for (const [a, b, weight] of links) {
      if (dist.get(a) + weight < dist.get(b)) {
        return null
      }
    }
    const row = []
    for (const node of nodes) {
      row.push(dist.get(node))
    }
    table.push(row)
  }
  return table
}
`,
          },
          explanation:
            'One row at a time: the distances from each node, by the last lesson’s method. Every node of a negative cycle can reach that cycle, so one of the runs finds it. Right, but it costs n times the Bellman–Ford work.',
          complexity: { time: 'O(n × n × m): n runs of O(n × m).', space: 'O(n²) for the table.' },
        },
      ],
    },
    {
      id: 'floyd-warshall-centre',
      title: 'The best place for a fire station',
      level: 'advanced',
      kind: 'function',
      functionName: 'meetingPoint',
      prompt: [
        'Roads go both ways, each taking some minutes. Write `meetingPoint(nodes, links)`: the node whose farthest node is the nearest, measured by shortest distance. If several nodes tie, return the first of them in `nodes`. If no node can reach every other, return an empty string.',
      ],
      examples: [
        { input: "meetingPoint(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'E', 1]])", output: "'C'", note: 'From C, the farthest node is 2 away.' },
        { input: "meetingPoint(['A', 'B', 'C'], [['A', 'B', 1]])", output: "''", note: 'Nobody can reach C.' },
      ],
      constraints: ['1 to 6 nodes; each link [a, b, minutes] goes both ways.', 'Minutes are whole numbers from 1 to 20.'],
      starter: {
        javascript: `function meetingPoint(nodes, links) {
  // Your code here
  return ''
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'E', 1]]], returns: 'C' },
        { args: [['A', 'B', 'C'], [['A', 'B', 1]]], returns: '' },
        { args: [['A'], []], returns: 'A' },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 4], ['B', 'C', 1], ['C', 'D', 5], ['A', 'D', 2]]], returns: 'A' },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 10]]], returns: 'C' },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 2], ['A', 'C', 2], ['A', 'D', 2], ['B', 'C', 10]]], returns: 'A' },
      ],
      hints: [
        'First build the whole table of shortest distances, putting each weight in both directions.',
        'For each node, its worst case is the largest number in its row.',
        'Return the node with the smallest worst case, keeping the first on a tie. A worst case of Infinity never counts.',
      ],
      solutions: [
        {
          title: 'The table, then the smallest farthest',
          code: {
            javascript: `function meetingPoint(nodes, links) {
  const n = nodes.length
  const dist = []
  for (let i = 0; i < n; i++) {
    const row = []
    for (let j = 0; j < n; j++) {
      if (i === j) {
        row.push(0)
      } else {
        row.push(Infinity)
      }
    }
    dist.push(row)
  }
  for (const [a, b, weight] of links) {
    const i = nodes.indexOf(a)
    const j = nodes.indexOf(b)
    dist[i][j] = weight
    dist[j][i] = weight
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j]
        }
      }
    }
  }
  let best = ''
  let bestFarthest = Infinity
  for (let i = 0; i < n; i++) {
    let farthest = 0
    for (let j = 0; j < n; j++) {
      farthest = Math.max(farthest, dist[i][j])
    }
    if (farthest < bestFarthest) {
      best = nodes[i]
      bestFarthest = farthest
    }
  }
  return best
}
`,
          },
          explanation:
            'The table gives every distance at once. Each row’s largest number is how far that node’s farthest place is. Only a strictly smaller worst case replaces the best so far, so a tie keeps the earlier node, and a row with Infinity in it can never win.',
          complexity: { time: 'O(n³) for the table, then O(n²) to read it.', space: 'O(n²).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'floyd-warshall',
    input: {
      graph: { directed: true, nodes: ['A', 'B', 'C', 'D'], links: [['A', 'B', 3], ['B', 'C', 1], ['A', 'C', 7], ['C', 'D', 2], ['D', 'A', 2]] },
    },
    intro: 'The lesson’s example. Watch the table: each stop gets its column marked, and each row lists the places the stop made shorter, such as A to C going from 7 to 4 when B is the stop.',
  },

  experiment: {
    visualizer: 'floyd-warshall',
    intro: 'Change the graph and fill the table again. Before each run, predict which places each stop will improve, and what the finished table will look like.',
    tasks: [
      'On the example, predict which places change when A is the stop, then check. Why can rows B and C not change then?',
      'Press "Roads both ways". Predict whether the finished table reads the same when flipped across its diagonal, then check.',
      'Press "A negative weight, no cycle". Predict the distance from A to B, which has a direct link of 5, then run it.',
      'Press "A negative cycle". Predict which place on the diagonal is first to go below 0, then check.',
    ],
  },

  quiz: [
    {
      id: 'floyd-warshall-quiz-compare',
      type: 'choice',
      question: 'The algorithm’s key line is `if (dist[i][k] + dist[k][j] < dist[i][j])`. What does it compare?',
      options: [
        { text: 'Going from i to j with a stop at k, against the best way from i to j found so far.', correct: true, why: 'dist[i][k] + dist[k][j] is a way through k; dist[i][j] is the best known way. The smaller is kept.' },
        { text: 'The link from i to k against the link from k to j.', why: 'The two are added, not compared: together they make one way from i to j.' },
        { text: 'Going from i to j against coming back from j to i.', why: 'Coming back is dist[j][i], which this line never reads.' },
        { text: 'Whether k is on every way from i to j.', why: 'It only asks whether going through k is shorter, not whether every way passes k.' },
      ],
    },
    {
      id: 'floyd-warshall-quiz-small',
      type: 'output',
      question: 'One-way links A>B 4, B>C 1 and C>A 2. What does this program print?',
      code: {
        javascript: `const dist = [
  [0, 4, Infinity],
  [Infinity, 0, 1],
  [2, Infinity, 0],
]
for (let k = 0; k < 3; k++) {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (dist[i][k] + dist[k][j] < dist[i][j]) {
        dist[i][j] = dist[i][k] + dist[k][j]
      }
    }
  }
}
for (const row of dist) {
  console.log(row.join(' '))
}
`,
      },
      answer: ['0 4 5', '3 0 1', '2 6 0'],
      why: 'Stop A gives C to B: 2 + 4 = 6. Stop B gives A to C: 4 + 1 = 5. Stop C gives B to A: 1 + 2 = 3. Every way goes round the circle A, B, C.',
    },
    {
      id: 'floyd-warshall-quiz-first-stop',
      type: 'bug',
      question: 'This should print the lesson’s table, ending with C: 4 7 0 2 and D: 2 5 6 0. Some places come out as Infinity instead. Which line is wrong?',
      code: {
        javascript: `const nodes = ['A', 'B', 'C', 'D']
const dist = [
  [0, 3, 7, Infinity],
  [Infinity, 0, 1, Infinity],
  [Infinity, Infinity, 0, 2],
  [2, Infinity, Infinity, 0],
]
for (let k = 1; k < 4; k++) {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (dist[i][k] + dist[k][j] < dist[i][j]) {
        dist[i][j] = dist[i][k] + dist[k][j]
      }
    }
  }
}
for (let i = 0; i < 4; i++) {
  console.log(nodes[i] + ': ' + dist[i].join(' '))
}
`,
      },
      line: 8,
      fixed: {
        javascript: `const nodes = ['A', 'B', 'C', 'D']
const dist = [
  [0, 3, 7, Infinity],
  [Infinity, 0, 1, Infinity],
  [Infinity, Infinity, 0, 2],
  [2, Infinity, Infinity, 0],
]
for (let k = 0; k < 4; k++) {
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      if (dist[i][k] + dist[k][j] < dist[i][j]) {
        dist[i][j] = dist[i][k] + dist[k][j]
      }
    }
  }
}
for (let i = 0; i < 4; i++) {
  console.log(nodes[i] + ': ' + dist[i].join(' '))
}
`,
      },
      fixedPrints: ['A: 0 3 4 6', 'B: 5 0 1 3', 'C: 4 7 0 2', 'D: 2 5 6 0'],
      why: 'k starts at 1, so A is never a stop. D’s only link goes to A, so every way out of D passes A: without that stop, D to B, D to C and C to B are never found.',
    },
    {
      id: 'floyd-warshall-quiz-through',
      type: 'blank',
      question: 'Fill in the gap so that the way through the stop k is tried, and the program prints the row for A: 0 3 4.',
      code: {
        javascript: `const dist = [
  [0, 3, 7],
  [Infinity, 0, 1],
  [Infinity, Infinity, 0],
]
for (let k = 0; k < 3; k++) {
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (dist[i][k] + ___ < dist[i][j]) {
        dist[i][j] = dist[i][k] + dist[k][j]
      }
    }
  }
}
console.log(dist[0].join(' '))
`,
      },
      answers: ['dist[k][j]'],
      prints: ['0 3 4'],
      why: 'A way through k is the way from i to k, then the way from k on to j: dist[i][k] + dist[k][j], the same sum the next line writes in.',
    },
    {
      id: 'floyd-warshall-quiz-diagonal',
      type: 'choice',
      question: 'After the loops, the place in row B, column B holds -2. What does that tell you?',
      options: [
        { text: 'A negative cycle passes through B, so no shortest distances exist for the nodes it touches.', correct: true, why: 'The diagonal starts at 0. Only a way from B back to B that adds up to less than 0 can lower it.' },
        { text: 'B is 2 away from itself, going the other way round.', why: 'Distances are not signed by direction. A node is 0 from itself unless a cycle costs less than nothing.' },
        { text: 'Nothing: the diagonal is not used, so it can be ignored.', why: 'The diagonal is exactly where a negative cycle shows. Ignoring it would print numbers that mean nothing.' },
        { text: 'That B cannot be reached from any other node.', why: 'A node that cannot be reached has Infinity in its column, not a negative number on the diagonal.' },
      ],
    },
    {
      id: 'floyd-warshall-quiz-steps',
      type: 'order',
      question: 'Put the steps of the Floyd–Warshall algorithm in order.',
      steps: [
        'Fill the table with 0 on the diagonal and Infinity everywhere else.',
        'Write the weight of each link in its row and column.',
        'Let the first node be the stop, and improve every place it makes shorter.',
        'Do the same with each following node as the stop, until every node has had a turn.',
        'Check the diagonal for a number below 0.',
      ],
      why: 'The links overwrite the starting values, the stops build on one another in turn, and a negative cycle can only be judged once every stop is done.',
    },
  ],

  takeaways: [
    'All-pairs shortest paths asks for the distance between every pair of nodes: a table with a row and a column for each node.',
    'The Floyd–Warshall algorithm starts from the links, then lets each node in turn be a stop: if dist[i][k] + dist[k][j] < dist[i][j], write the sum in.',
    'The stop must be the outer loop, so that each stop builds on the finished work of the ones before it.',
    'A number below 0 on the diagonal means a negative cycle.',
    'It costs O(n³) time and n × n memory whatever the links, so it suits small graphs; for big graphs with few links, run a one-start method from each node.',
  ],

  related: [
    { lesson: 'dijkstra', why: 'The one-start method that is faster on big graphs with few links.' },
    { lesson: 'bellman-ford', why: 'The one-start method that also copes with negative weights.' },
    { lesson: 'graph-representations', why: 'The table of a graph, which is where this method starts.' },
    { lesson: 'two-dimensional-arrays', why: 'Rows and columns of an array of arrays, which hold the table.' },
  ],
}
