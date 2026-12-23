// Lesson 3 of "Shortest path algorithms". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'bellman-ford',
  module: 'shortest-paths',
  title: 'Bellman–Ford: when weights can be negative',
  summary:
    'The Bellman–Ford algorithm relaxes every link, round after round, n − 1 times; it is slower than Dijkstra’s algorithm but right with negative weights, and one more round finds a negative cycle.',

  terms: [
    {
      term: 'Bellman–Ford algorithm',
      meaning: 'A way to find the shortest distances from one start node that stays right when some weights are below zero: relax every link, in a fixed order, n − 1 times over.',
    },
    {
      term: 'negative cycle',
      meaning: 'A cycle whose weights add up to less than zero. Going round it again and again makes a way cheaper without end, so the nodes it leads to have no shortest distance.',
    },
  ],

  intro: [
    'Dijkstra’s algorithm is fast, but a single negative weight can make it wrong, and it never warns you. This lesson gives a slower method that does not mind negative weights, and that can tell when no right answer exists at all.',
    'It is also simpler. There is no heap and nothing is settled: just one loop over a plain list of links, done again and again.',
  ],

  why: [
    'In some graphs a link stands for a gain rather than a cost: part of a journey that pays you back, or a trade that makes money. Those links have negative weights, and on such a graph Dijkstra’s algorithm can settle a node before its cheapest way has been seen.',
    'Worse, a graph can hold a cycle whose weights add up to less than zero. Going round it again and again makes a way cheaper and cheaper, so there is no cheapest way at all. A good method should notice that and say so, instead of printing a wrong number.',
  ],

  analogy: [
    'Picture planning the route home from a pile of road notes instead of a map app. Each note says: from this crossing to that one takes so many minutes, and one even says that a road gives you 3 minutes back. You do not choose which note to read next. You read the pile from top to bottom, and whenever a note shows a quicker way to a crossing than the time you have written down, you write the quicker time.',
    'One reading may not be enough: a note near the top may need a time you only found further down. So you read the whole pile again. A quickest route home never needs to pass a crossing twice, so it uses fewer roads than there are crossings, and that many readings are always enough. If a whole reading changes nothing, you can stop early.',
  ],

  beginner: [
    'The **Bellman–Ford algorithm** uses the same step as Dijkstra’s algorithm, relaxation, but it does not pick which link to relax. It relaxes every link, in the order of the list, and repeats that whole round.',
    {
      type: 'list',
      ordered: true,
      items: [
        'Set every distance to Infinity and the start’s to 0.',
        'One round: go over every link a>b of weight w, in order. If dist[a] + w is less than dist[b], set dist[b] to dist[a] + w.',
        'Do n − 1 rounds, n being the number of nodes. If a round changes nothing, stop early.',
        'Then go over every link once more. If any link can still lower a distance, there is a negative cycle.',
      ],
    },
    'Here it is on the example from A. The links go one way: A>B 4, A>C 5, C>B -3, B>D 2 and D>E 1.',
    {
      type: 'table',
      caption: 'Round 1 of the Bellman–Ford algorithm from A, one link at a time',
      head: ['Link', 'The sum', 'What happens'],
      rows: [
        ['A>B 4', '0 + 4 = 4', 'Less than ∞: B becomes 4.'],
        ['A>C 5', '0 + 5 = 5', 'Less than ∞: C becomes 5.'],
        ['C>B -3', '5 + (-3) = 2', 'Less than 4: B becomes 2.'],
        ['B>D 2', '2 + 2 = 4', 'Less than ∞: D becomes 4.'],
        ['D>E 1', '4 + 1 = 5', 'Less than ∞: E becomes 5.'],
      ],
    },
    'Round 2 goes over the same five links, and none of them lowers anything, so the run stops early. The last check finds nothing either. The distances are A 0, B 2, C 5, D 4 and E 5.',
    'Dijkstra’s algorithm gets this graph wrong. It settles B at 4 before it takes C, so it never uses the link of -3, and it prints B 4, D 6 and E 7.',
    'Why n − 1 rounds? Unless there is a negative cycle, a shortest path never visits a node twice, so it has at most n nodes and n − 1 links. Round 1 is sure to get the first link of every shortest path right, round 2 the second, and so on. Often the order of the list lets one round do much more, as round 1 did here. But in a bad order, each round gets only one link further.',
    {
      type: 'code',
      code: {
        javascript: `function roundsNeeded(nodes, links, start) {
  const dist = new Map()
  for (const node of nodes) {
    dist.set(node, Infinity)
  }
  dist.set(start, 0)
  let rounds = 0
  let changed = true
  while (changed) {
    changed = false
    rounds++
    for (const [a, b, weight] of links) {
      if (dist.get(a) + weight < dist.get(b)) {
        dist.set(b, dist.get(a) + weight)
        changed = true
      }
    }
  }
  return rounds
}

const nodes = ['A', 'B', 'C', 'D', 'E']
console.log(roundsNeeded(nodes, [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['D', 'E', 1]], 'A'))
console.log(roundsNeeded(nodes, [['D', 'E', 1], ['C', 'D', 1], ['B', 'C', 1], ['A', 'B', 1]], 'A'))
`,
      },
      caption: 'Prints 2, then 5.',
    },
    'The same four links take 2 rounds in a good order: one to find everything, one to see that nothing changes. In the worst order they take 5: four to reach E, one link further each time, then one to see that nothing changes. That loop has no limit, which is only safe because these graphs have no negative cycle.',
    'A **negative cycle** is a cycle whose weights add up to less than zero. Take A>B 1, B>C 2, C>B -4 and C>D 1. Going B > C > B costs 2 + (-4) = -2, so every time round makes the way to B, C and D 2 cheaper. There is no shortest distance to them. After n − 1 rounds the distances are still falling, and the extra check catches it: some link can still lower a distance.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the route home',
      text: 'A negative cycle is a loop of roads that gives you back more time than it takes. Drive round it once and you are home earlier; drive round it ten times and you are home before you set off. No quickest route exists, and the notes would keep changing for ever.',
    },
  ],

  technical: [
    'The rule in full: dist[start] = 0 and every other distance is `Infinity`. Repeat n − 1 times: for every link (a, b, w), if dist[a] + w < dist[b], set dist[b] = dist[a] + w. Then, if any link still has dist[a] + w < dist[b], report a negative cycle that the start can reach.',
    'Why it is right: after round k, each node’s distance is at most the length of the best way to it that uses k links or fewer, because round k relaxes the last link of that way after round k − 1 has the rest. And a distance is never too small, because every value written is the length of some real way. With no negative cycle, some shortest path to each node has at most n − 1 links, so n − 1 rounds give every distance exactly.',
    'JavaScript does the right thing with `Infinity`: `Infinity + (-3)` is still `Infinity`, and `Infinity < Infinity` is false. So a link out of a node not reached yet never lowers anything, and no extra check is needed.',
    'The check only finds negative cycles that the start can reach. One elsewhere cannot change any distance from the start, so it does not matter for them. On an undirected graph, a link of negative weight is a negative cycle by itself: go along it and straight back. That is why the method is used on directed graphs.',
    'To get the paths, record from[b] = a whenever dist[b] is lowered, as Dijkstra’s algorithm does. Richard Bellman and Lester Ford published the method in the 1950s.',
    'Cost: up to n − 1 rounds of m relaxations, then one more pass: O(n × m) time. Dijkstra’s algorithm needs O((n + m) log n), far less on a big graph, so Bellman–Ford is the choice only when weights can be negative or a negative cycle must be found. Memory is one distance per node: O(n).',
  ],

  figures: [
    {
      figure: 'every-link-rounds',
      caption:
        'The example graph, with its link of weight -3, and the distances from A after each round. Round 1 finds every distance, B going from 4 to 2 through C; round 2 changes nothing, so the run stops early.',
    },
  ],

  walkthrough: {
    intro: 'The Bellman–Ford algorithm on two graphs: the lesson’s example, and a graph with a negative cycle, where it gives back null instead of distances.',
    code: {
      javascript: `function bellmanFord(nodes, links, start) {
  const dist = new Map()
  for (const node of nodes) {
    dist.set(node, Infinity)
  }
  dist.set(start, 0)
  for (let round = 1; round < nodes.length; round++) {
    let changed = false
    for (const [a, b, weight] of links) {
      if (dist.get(a) + weight < dist.get(b)) {
        dist.set(b, dist.get(a) + weight)
        changed = true
      }
    }
    if (!changed) {
      break
    }
  }
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      return null
    }
  }
  return dist
}

function show(dist) {
  if (dist === null) {
    console.log('A negative cycle: no shortest distances')
    return
  }
  const parts = []
  for (const [node, d] of dist) {
    parts.push(node + ' ' + d)
  }
  console.log(parts.join(', '))
}

show(bellmanFord(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 4], ['A', 'C', 5], ['C', 'B', -3], ['B', 'D', 2], ['D', 'E', 1]], 'A'))
show(bellmanFord(['A', 'B', 'C', 'D'], [['A', 'B', 1], ['B', 'C', 2], ['C', 'B', -4], ['C', 'D', 1]], 'A'))
`,
    },
    steps: [
      { lines: [39], text: 'Run the algorithm on the example: five nodes, five one-way links in a plain list, from A.' },
      { lines: [1, 6], text: 'Every distance starts at Infinity, and A’s is set to 0.' },
      { lines: [7, 8], text: 'At most n − 1 = 4 rounds. Each round starts with nothing changed.' },
      { lines: [9, 13], text: 'Relax every link in order. In round 1, A>B gives B 4, A>C gives C 5, C>B lowers B to 2, then D gets 4 and E gets 5.' },
      { lines: [15, 17], text: 'Round 1 changed something, so round 2 runs. It changes nothing, so break ends the rounds early.' },
      { lines: [19, 23], text: 'One more pass: no link can lower a distance, so there is no negative cycle.' },
      { lines: [24], text: 'Give back the distances.' },
      { lines: [27, 37], text: 'show prints each node and its distance on one line: A 0, B 2, C 5, D 4, E 5.' },
      { lines: [40], text: 'Now the graph with the cycle B > C > B, which adds up to 2 + (-4) = -2.' },
      { lines: [7, 17], text: 'Every one of the 3 rounds lowers something: B goes 1, -1, -3, -5 as the way goes round the cycle again and again.' },
      { lines: [19, 21], text: 'The extra pass finds B>C can still lower C. Only a negative cycle can do that after n − 1 rounds, so the function gives back null.' },
      { lines: [28, 30], text: 'show sees null and says there are no shortest distances.' },
    ],
    output: ['A 0, B 2, C 5, D 4, E 5', 'A negative cycle: no shortest distances'],
  },

  complexity: {
    time: {
      summary: 'O(n × m) for n nodes and m links: up to n − 1 rounds, each relaxing every link, then one more pass. No single badge fits a product of two sizes; with about as many links as nodes, the work grows with the square of the size.',
      best: 'The links are listed in a good order, each after the links before it on the shortest paths: round 1 finds every distance, round 2 changes nothing, and the run stops. About 3m relaxations.',
      average: 'How many rounds are needed depends on the order of the list: anything from 2 to n − 1 rounds of m relaxations.',
      worst: 'The links are in the worst order, or there is a negative cycle: all n − 1 rounds run, then the check. About n × m relaxations.',
      why: [
        'Each round looks at every one of the m links once.',
        'There are at most n − 1 rounds, because a shortest path has at most n − 1 links.',
        'Stopping early saves rounds, but nothing stops a bad order or a negative cycle from needing them all.',
      ],
    },
    space: {
      summary: 'One distance for each node, and a few variables: O(n).',
      growth: 'linear',
      why: ['The distances are the only thing that grows. The list of links is the input, and is not counted.', 'Recording where each node came from adds one more entry per node, still O(n).'],
    },
  },

  prosCons: {
    pros: [
      'Right with negative weights, where Dijkstra’s algorithm can be wrong.',
      'It finds a negative cycle that the start can reach, and says so instead of printing wrong distances.',
      'Simple to write: no heap, just loops over a plain list of links.',
      'Each relaxation needs only one link and two distances, so the work can be shared between machines, as some routing protocols do.',
    ],
    cons: [
      'Slow: O(n × m), against O((n + m) log n) for Dijkstra’s algorithm.',
      'The order of the list decides how many rounds are needed, and a bad order needs them all.',
      'On an undirected graph, any link with a negative weight is a negative cycle by itself.',
    ],
  },

  mistakes: [
    {
      title: 'Going over the links only once',
      text: 'One round is enough only when the list happens to be in a good order. In the order D>E, C>D, B>C, A>B, one round finds B and nothing else. Always allow n − 1 rounds, and stop early only when a round changes nothing.',
    },
    {
      title: 'Looping until nothing changes, with no limit',
      text: 'With a negative cycle, some distance falls in every round, so a loop that waits for a quiet round never ends. Stop after n − 1 rounds, then check once more.',
      wrong: {
        javascript: `let changed = true
while (changed) {
  changed = false
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      dist.set(b, dist.get(a) + weight)
      changed = true
    }
  }
}
`,
      },
      right: {
        javascript: `const nodes = ['A', 'B', 'C']
const links = [['A', 'B', 1], ['B', 'C', 2], ['C', 'B', -4]]
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity]])
for (let round = 1; round < nodes.length; round++) {
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      dist.set(b, dist.get(a) + weight)
    }
  }
}
let cycle = false
for (const [a, b, weight] of links) {
  if (dist.get(a) + weight < dist.get(b)) {
    cycle = true
  }
}
console.log(cycle)
`,
      },
    },
    {
      title: 'Treating an undirected link of negative weight as one link',
      text: 'A link that goes both ways is two links, one each way. If its weight is -2, going there and back costs -4, a negative cycle. Bellman–Ford will rightly report it, which surprises people who expected distances.',
    },
  ],

  applications: [
    {
      title: 'Routing protocols that share distances',
      text: 'In RIP, an early routing protocol, each router keeps its distance to every network and regularly sends that list to its neighbours. A router that hears of a shorter way through a neighbour lowers its own distance: relaxation, shared out between machines. This family of protocols is called distance-vector routing.',
    },
    {
      title: 'Money exchange rates',
      text: 'Exchange rates multiply along a chain of trades. Taking the logarithm of each rate and making it negative turns that product into a sum, and a loop of trades that ends with more money than it started with becomes a negative cycle, which the extra check finds.',
    },
    {
      title: 'Preparing a graph for faster methods',
      text: 'One method for finding the distance between every pair of nodes runs Bellman–Ford once to change the weights so that none is below zero without changing which ways are shortest, then runs Dijkstra’s algorithm from every node.',
    },
  ],

  interview: [
    {
      id: 'bellman-ford-rounds',
      level: 'intermediate',
      type: 'concept',
      question: 'Why does the Bellman–Ford algorithm do n − 1 rounds, and why may it stop early?',
      expects:
        'Without a negative cycle a shortest path visits each node at most once, so it has at most n − 1 links. After round k, every node whose shortest path has k links or fewer has its right distance, so n − 1 rounds cover every node. If a round changes nothing, the next round would see the same distances and change nothing either, so stopping is safe.',
      approach: 'Count the links a shortest path can have, then say what one round is sure to add.',
      steps: [
        'A shortest path with no repeated node has at most n nodes, so at most n − 1 links.',
        'Each round relaxes every link, so it carries right distances at least one link further along every shortest path.',
        'After n − 1 rounds, every shortest path has been followed to its end.',
        'A round that changes nothing leaves the same distances for the next round, which therefore changes nothing too.',
      ],
      why: 'Distances only ever fall to lengths of real ways, and each round extends the right ones by at least one link.',
      alternatives: ['Keep a queue of nodes whose distance just fell and only relax their links; it is often faster, but has the same worst case.'],
      hints: ['How many links can a path have if it never repeats a node?', 'What does a round with no change tell you about the next one?'],
      followUps: ['What happens in round n if there is a negative cycle?', 'Which order of links needs only one round to find everything?'],
    },
    {
      id: 'bellman-ford-any-cycle',
      level: 'advanced',
      type: 'coding',
      question: 'Given the nodes and one-way weighted links of a graph, return true if it has a negative cycle anywhere, even one no single start can reach.',
      expects:
        'Start every distance at 0 instead of Infinity, as if a new node joined every node with a link of weight 0. Run n rounds of relaxation, then check whether any link can still lower a distance. O(n × m) time, O(n) memory.',
      approach: 'A start only finds cycles it can reach. What start could reach every node?',
      steps: [
        'Picture an extra node with a link of weight 0 to every node; from it, every node is 0 away at first.',
        'So set every distance to 0.',
        'With the extra node there are n + 1 nodes, so relax every link n times.',
        'If any link can still lower a distance, return true; otherwise false.',
      ],
      code: {
        javascript: `function hasNegativeCycle(nodes, links) {
  const dist = new Map()
  for (const node of nodes) {
    dist.set(node, 0)
  }
  for (let round = 1; round <= nodes.length; round++) {
    for (const [a, b, weight] of links) {
      if (dist.get(a) + weight < dist.get(b)) {
        dist.set(b, dist.get(a) + weight)
      }
    }
  }
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      return true
    }
  }
  return false
}

console.log(hasNegativeCycle(['A', 'B', 'C', 'D'], [['A', 'B', 1], ['C', 'D', -2], ['D', 'C', 1]]))
console.log(hasNegativeCycle(['A', 'B', 'C'], [['A', 'B', -2], ['B', 'C', -1]]))
`,
      },
      why: 'Starting every node at 0 is the same as starting from the extra node, which reaches everything. So every negative cycle in the graph is reachable, and the usual check finds it.',
      complexity: { time: 'O(n × m).', space: 'O(n).' },
      alternatives: ['Run the usual method once from every node: right, but n times the work.'],
      hints: ['Why would the usual method miss some cycles?', 'What if every node were a start?'],
      run: {
        kind: 'function',
        functionName: 'hasNegativeCycle',
        starter: {
          javascript: `function hasNegativeCycle(nodes, links) {
  // Return true if any cycle of one-way links [a, b, weight] adds up to less than 0
  return false
}
`,
        },
        tests: [
          { args: [['A', 'B', 'C', 'D'], [['A', 'B', 1], ['C', 'D', -2], ['D', 'C', 1]]], returns: true },
          { args: [['A', 'B', 'C'], [['A', 'B', -2], ['B', 'C', -1]]], returns: false },
          { args: [['A'], []], returns: false },
          { args: [['A'], [['A', 'A', -1]]], returns: true },
          { args: [['A', 'B', 'C'], [['A', 'B', 1], ['B', 'C', -3], ['C', 'A', 2]]], returns: false },
          { args: [['A', 'B', 'C'], [['A', 'B', 1], ['B', 'C', -3], ['C', 'A', 1]]], returns: true },
        ],
      },
      followUps: ['How would you list the nodes on the cycle?', 'Can Dijkstra’s algorithm find negative cycles?'],
    },
    {
      id: 'bellman-ford-check',
      level: 'intermediate',
      type: 'debugging',
      question: 'This program says there is a negative cycle, but the graph has none. Find and fix the bug.',
      snippet: {
        javascript: `const nodes = ['A', 'B', 'C']
const links = [['A', 'B', 2], ['B', 'C', -1]]
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity]])
for (let round = 1; round < nodes.length; round++) {
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      dist.set(b, dist.get(a) + weight)
    }
  }
}
let cycle = false
for (const [a, b, weight] of links) {
  if (dist.get(a) + weight <= dist.get(b)) {
    cycle = true
  }
}
console.log(cycle)
`,
      },
      expects:
        'The check uses <= where it must use <. After the rounds, every link on a shortest path has dist[a] + w equal to dist[b], so <= finds a link at once and reports a cycle that is not there. Only a link that can still make a distance strictly smaller shows a negative cycle.',
      approach: 'Work out the final distances, then try the check on the link A>B by hand.',
      steps: [
        'After the rounds, A is 0, B is 2 and C is 1.',
        'For A>B: 0 + 2 = 2, which equals B’s 2.',
        'With <=, equal counts, so cycle becomes true.',
        'Change <= to < on line 13: an equal sum means the link is already used, not that it can still help.',
      ],
      code: {
        javascript: `const nodes = ['A', 'B', 'C']
const links = [['A', 'B', 2], ['B', 'C', -1]]
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity]])
for (let round = 1; round < nodes.length; round++) {
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      dist.set(b, dist.get(a) + weight)
    }
  }
}
let cycle = false
for (const [a, b, weight] of links) {
  if (dist.get(a) + weight < dist.get(b)) {
    cycle = true
  }
}
console.log(cycle)
`,
      },
      why: 'With final distances, links on shortest paths give an equal sum. A negative cycle is the only thing that leaves a strictly smaller sum after n − 1 rounds.',
      complexity: { time: 'O(n × m): n − 1 rounds over the m links, then one more pass for the check.', space: 'O(n) for the distances.' },
      alternatives: ['Run round n as an ordinary round with a `changed` flag: if it lowers any distance, there is a negative cycle. It is the same check, written as one more round.'],
      hints: ['What are the distances after the rounds?', 'Is 2 <= 2 true?'],
      followUps: ['Would the same bug matter in the rounds themselves?', 'How would you name the nodes on a real negative cycle?'],
    },
  ],

  exercises: [
    {
      id: 'bellman-ford-distances',
      title: 'Distances, or a cycle',
      level: 'intermediate',
      kind: 'function',
      functionName: 'shortestFrom',
      prompt: [
        'Write `shortestFrom(nodes, links, start)`. `links` is a list of one-way links [a, b, weight], and weights may be negative. Return an array with the shortest distance from `start` to each node, in the order of `nodes`, using `Infinity` for a node that cannot be reached.',
        'If the start can reach a negative cycle, return `null` instead.',
      ],
      examples: [
        { input: "shortestFrom(['A', 'B', 'C', 'D', 'E'], [['A', 'B', 4], ['A', 'C', 5], ['C', 'B', -3], ['B', 'D', 2], ['D', 'E', 1]], 'A')", output: '[0, 2, 5, 4, 5]' },
        { input: "shortestFrom(['A', 'B', 'C', 'D'], [['A', 'B', 1], ['B', 'C', 2], ['C', 'B', -4], ['C', 'D', 1]], 'A')", output: 'null', note: 'B > C > B adds up to -2.' },
      ],
      constraints: ['The start is one of the nodes.', 'There are 1 to 6 nodes and 0 to 10 links.'],
      starter: {
        javascript: `function shortestFrom(nodes, links, start) {
  // Your code here
  return []
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E'], [['A', 'B', 4], ['A', 'C', 5], ['C', 'B', -3], ['B', 'D', 2], ['D', 'E', 1]], 'A'], returns: [0, 2, 5, 4, 5] },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 1], ['B', 'C', 2], ['C', 'B', -4], ['C', 'D', 1]], 'A'], returns: null },
        { args: [['A'], [], 'A'], returns: [0] },
        { args: [['A', 'B', 'C'], [['B', 'C', 2]], 'A'], returns: [0, Infinity, Infinity] },
        { args: [['A', 'B', 'C', 'D', 'E'], [['D', 'E', 1], ['C', 'D', 1], ['B', 'C', 1], ['A', 'B', 1]], 'A'], returns: [0, 1, 2, 3, 4] },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 3], ['C', 'D', -2], ['D', 'C', 1]], 'A'], returns: [0, 3, Infinity, Infinity] },
      ],
      hints: [
        'Keep the distances in a Map: Infinity for every node, 0 for the start.',
        'Relax every link, and repeat that n − 1 times, or until a round changes nothing.',
        'Then check every link once more: if one can still lower a distance, return null. Otherwise build the array in the order of nodes.',
      ],
      solutions: [
        {
          title: 'Rounds, then a check',
          code: {
            javascript: `function shortestFrom(nodes, links, start) {
  const dist = new Map()
  for (const node of nodes) {
    dist.set(node, Infinity)
  }
  dist.set(start, 0)
  for (let round = 1; round < nodes.length; round++) {
    let changed = false
    for (const [a, b, weight] of links) {
      if (dist.get(a) + weight < dist.get(b)) {
        dist.set(b, dist.get(a) + weight)
        changed = true
      }
    }
    if (!changed) {
      break
    }
  }
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      return null
    }
  }
  const result = []
  for (const node of nodes) {
    result.push(dist.get(node))
  }
  return result
}
`,
          },
          explanation:
            'The rounds find every distance when there is no negative cycle, and stop early once nothing changes. The extra pass catches a cycle the start can reach. A cycle the start cannot reach keeps Infinity on its nodes, and Infinity plus any weight never beats Infinity, so it is rightly ignored.',
          complexity: { time: 'O(n × m).', space: 'O(n).' },
        },
      ],
    },
    {
      id: 'bellman-ford-limited',
      title: 'Cheapest within a number of links',
      level: 'advanced',
      kind: 'function',
      functionName: 'cheapestWithin',
      prompt: [
        'Flights go one way between cities, each with a price. Write `cheapestWithin(nodes, links, start, goal, most)`: the cheapest total price from `start` to `goal` using at most `most` flights, or -1 if it cannot be done.',
        'Round k of the Bellman–Ford algorithm finds the best ways of up to k links, but only if each round uses the distances from before the round. Work from a copy.',
      ],
      examples: [
        { input: "cheapestWithin(['A', 'B', 'C'], [['A', 'B', 100], ['B', 'C', 100], ['A', 'C', 500]], 'A', 'C', 2)", output: '200' },
        { input: "cheapestWithin(['A', 'B', 'C'], [['A', 'B', 100], ['B', 'C', 100], ['A', 'C', 500]], 'A', 'C', 1)", output: '500', note: 'One flight only: the direct one.' },
      ],
      constraints: ['Start and goal are nodes; most is from 0 to 5.', 'Prices are whole numbers and may be negative, but no cycle adds up to less than 0.'],
      starter: {
        javascript: `function cheapestWithin(nodes, links, start, goal, most) {
  // Your code here
  return -1
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C'], [['A', 'B', 100], ['B', 'C', 100], ['A', 'C', 500]], 'A', 'C', 2], returns: 200 },
        { args: [['A', 'B', 'C'], [['A', 'B', 100], ['B', 'C', 100], ['A', 'C', 500]], 'A', 'C', 1], returns: 500 },
        { args: [['A', 'B', 'C', 'D'], [['A', 'B', 1], ['B', 'C', 1], ['C', 'D', 1], ['A', 'D', 10]], 'A', 'D', 1], returns: 10 },
        { args: [['A', 'B'], [['B', 'A', 5]], 'A', 'B', 3], returns: -1 },
        { args: [['A', 'B'], [['A', 'B', 5]], 'A', 'A', 0], returns: 0 },
        { args: [['A', 'B', 'C'], [['A', 'B', 4], ['B', 'C', -2], ['A', 'C', 3]], 'A', 'C', 2], returns: 2 },
      ],
      hints: [
        'Start with Infinity everywhere and 0 at the start: the best ways of 0 links.',
        'Do `most` rounds. In each round, copy the distances first, read from the old ones and write into the copy.',
        'Without the copy, one round can chain several links, as A>B, B>C, C>D would in a single round.',
      ],
      solutions: [
        {
          title: 'Rounds that read from the round before',
          code: {
            javascript: `function cheapestWithin(nodes, links, start, goal, most) {
  let dist = new Map()
  for (const node of nodes) {
    dist.set(node, Infinity)
  }
  dist.set(start, 0)
  for (let round = 1; round <= most; round++) {
    const next = new Map(dist)
    for (const [a, b, weight] of links) {
      if (dist.get(a) + weight < next.get(b)) {
        next.set(b, dist.get(a) + weight)
      }
    }
    dist = next
  }
  if (dist.get(goal) === Infinity) {
    return -1
  }
  return dist.get(goal)
}
`,
          },
          explanation:
            'Each round reads only the distances of the round before, so after round k every distance is the cheapest way of at most k links, never more. Writing into the same Map would let a value found earlier in the round be used again, adding a second link in one round.',
          complexity: { time: 'O(most × m).', space: 'O(n) for two copies of the distances.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bellman-ford',
    input: {
      graph: { directed: true, nodes: ['A', 'B', 'C', 'D', 'E'], links: [['A', 'B', 4], ['A', 'C', 5], ['C', 'B', -3], ['B', 'D', 2], ['D', 'E', 1]] },
      start: 'A',
    },
    intro: 'The lesson’s example from A. Watch B drop from 4 to 2 when the link of -3 is relaxed, all within round 1, then round 2 change nothing and end the run early.',
  },

  experiment: {
    visualizer: 'bellman-ford',
    intro: 'Change the links, their order and their weights, and run the algorithm again. Before each run, predict how many rounds it needs and what the final check will find.',
    tasks: [
      'On the example, predict the distances after round 1, and whether round 2 will change anything. Then check.',
      'Press "Links in a bad order" and predict how many rounds pass before E has a distance. Then press "Links in a good order" and compare.',
      'Press "A negative cycle". Predict which link the final check finds still lowering a distance, then check.',
      'Add the link B>C 2 to the example. Predict whether the graph now has a negative cycle, and which nodes are on it. Then run it.',
    ],
  },

  quiz: [
    {
      id: 'bellman-ford-quiz-rounds',
      type: 'choice',
      question: 'A graph has 6 nodes and no negative cycle. How many rounds over the links are always enough?',
      options: [
        { text: '5', correct: true, why: 'A shortest path visits each node at most once, so it has at most 6 − 1 = 5 links, and each round gets at least one more link right.' },
        { text: '6', why: 'One per node is one too many: a path through all 6 nodes has only 5 links. A sixth round is only used as the check.' },
        { text: '1', why: 'One round is enough only when the links happen to be in a good order. In the worst order, each round gets one link further.' },
        { text: 'One for each link in the graph.', why: 'The number of rounds depends on the length of the paths, not on how many links there are.' },
      ],
    },
    {
      id: 'bellman-ford-quiz-two-rounds',
      type: 'output',
      question: 'The links are listed in a bad order. What does this program print?',
      code: {
        javascript: `const links = [['B', 'C', 2], ['A', 'B', 1]]
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity]])
for (let round = 1; round <= 2; round++) {
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      dist.set(b, dist.get(a) + weight)
    }
  }
  console.log(round + ': ' + dist.get('B') + ' ' + dist.get('C'))
}
`,
      },
      answer: ['1: 1 Infinity', '2: 1 3'],
      why: 'In round 1, B>C comes first, while B is still Infinity, so it does nothing; then A>B gives B 1. In round 2, B>C gives C 1 + 2 = 3.',
    },
    {
      id: 'bellman-ford-quiz-too-few',
      type: 'bug',
      question: 'This should print A 0, B 1, C 2, D 3, E 4. E comes out as Infinity. Which line is wrong?',
      code: {
        javascript: `const nodes = ['A', 'B', 'C', 'D', 'E']
const links = [['D', 'E', 1], ['C', 'D', 1], ['B', 'C', 1], ['A', 'B', 1]]
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity], ['D', Infinity], ['E', Infinity]])
for (let round = 1; round < nodes.length - 1; round++) {
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      dist.set(b, dist.get(a) + weight)
    }
  }
}
const parts = []
for (const [node, d] of dist) {
  parts.push(node + ' ' + d)
}
console.log(parts.join(', '))
`,
      },
      line: 4,
      fixed: {
        javascript: `const nodes = ['A', 'B', 'C', 'D', 'E']
const links = [['D', 'E', 1], ['C', 'D', 1], ['B', 'C', 1], ['A', 'B', 1]]
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity], ['D', Infinity], ['E', Infinity]])
for (let round = 1; round < nodes.length; round++) {
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      dist.set(b, dist.get(a) + weight)
    }
  }
}
const parts = []
for (const [node, d] of dist) {
  parts.push(node + ' ' + d)
}
console.log(parts.join(', '))
`,
      },
      fixedPrints: ['A 0, B 1, C 2, D 3, E 4'],
      why: 'The loop runs only 3 rounds, one fewer than n − 1 = 4. In this order each round gets one link further, so the fourth link, to E, is never reached.',
    },
    {
      id: 'bellman-ford-quiz-check',
      type: 'blank',
      question: 'Fill in the gap in the final check, so that it finds the negative cycle B > C > B and the program prints true.',
      code: {
        javascript: `const nodes = ['A', 'B', 'C']
const links = [['A', 'B', 1], ['B', 'C', 2], ['C', 'B', -4]]
const dist = new Map([['A', 0], ['B', Infinity], ['C', Infinity]])
for (let round = 1; round < nodes.length; round++) {
  for (const [a, b, weight] of links) {
    if (dist.get(a) + weight < dist.get(b)) {
      dist.set(b, dist.get(a) + weight)
    }
  }
}
let cycle = false
for (const [a, b, weight] of links) {
  if (dist.get(a) + weight < ___) {
    cycle = true
  }
}
console.log(cycle)
`,
      },
      answers: ['dist.get(b)'],
      prints: ['true'],
      why: 'The check asks the same question as relaxation: can this link still lower b’s distance? After n − 1 rounds, a yes means a negative cycle.',
    },
    {
      id: 'bellman-ford-quiz-cycle',
      type: 'choice',
      question: 'One-way links: A>B 1, B>C 2, C>B -4. What is the shortest distance from A to C?',
      options: [
        { text: 'There is none: every trip round B > C > B makes the way 2 cheaper, without end.', correct: true, why: 'B > C > B adds up to -2, a negative cycle, so any way to C can be beaten by going round once more.' },
        { text: '3', why: 'That is A > B > C, 1 + 2. Going on to B and back to C costs -4 + 2 = -2 more, so 3 is not the least.' },
        { text: '1', why: 'That is the way round the cycle once, 3 − 2. Going round again gives -1, then -3, and so on.' },
        { text: '-1', why: 'That is twice round the cycle, but a third time gives -3. There is no last time round.' },
      ],
    },
    {
      id: 'bellman-ford-quiz-steps',
      type: 'order',
      question: 'Put the steps of the Bellman–Ford algorithm in order.',
      steps: [
        'Set every distance to Infinity and the start’s to 0.',
        'Relax every link in the list, in order.',
        'Repeat the round, n − 1 times in all, or until a round changes nothing.',
        'Go over every link once more, checking whether any can still lower a distance.',
        'If one can, report a negative cycle; otherwise the distances are final.',
      ],
      why: 'The rounds need the starting distances, the check can only come after all the rounds, and its answer decides what is reported.',
    },
  ],

  takeaways: [
    'The Bellman–Ford algorithm relaxes every link, round after round; n − 1 rounds are enough because a shortest path has at most n − 1 links.',
    'A round that changes nothing means the distances are final, so the run can stop early.',
    'It is right with negative weights, where Dijkstra’s algorithm can be wrong, but it costs O(n × m).',
    'A negative cycle adds up to less than zero, so no shortest distance exists; one more round that still lowers a distance reveals it.',
    'On an undirected graph, a single link of negative weight is already a negative cycle.',
  ],

  related: [
    { lesson: 'dijkstra', why: 'The faster method for weights of zero or more.' },
    { lesson: 'floyd-warshall', why: 'Every pair of nodes at once, which also copes with negative weights.' },
    { lesson: 'graph-cycles', why: 'Finding cycles in a graph, before weights are added.' },
    { lesson: 'shortest-path-intro', why: 'What a shortest path is, and why weights need care.' },
  ],
}
