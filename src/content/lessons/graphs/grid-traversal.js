// Lesson 7 of "Graphs and graph traversal". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'grid-traversal',
  module: 'graphs',
  title: 'Grids are graphs: flood fill and islands',
  summary:
    'A grid is a graph in disguise: each place is a node joined to the places above, below, left and right, so a search can fill a region with a new colour, a flood fill, or count the islands on a map.',

  terms: [
    {
      term: 'grid graph',
      meaning: 'A graph made from a grid: each place of the grid is a node, joined by a link to the places directly above, below, to the left and to the right of it.',
    },
    {
      term: 'flood fill',
      meaning: 'Changing the colour of one place of a grid and of every place joined to it through places of the same colour, as the paint-bucket tool of a drawing program does.',
    },
  ],

  intro: [
    'You have met grids as two-dimensional arrays: rows of values, read with a row index and a column index. A picture on a screen is a grid of coloured dots, a map can be a grid of land and water, and a maze is a grid of walls and corridors.',
    'This lesson shows that a grid is already a graph, without writing a single link down. So the searches of the last lessons work on grids too: to fill a shape with a new colour, and to count the separate islands on a map.',
  ],

  why: [
    'A drawing program’s paint bucket must find every dot of a shape, however twisted, and stop exactly at its border. A map program may need the number and size of the islands on a map. A game needs to know which squares a player can walk to. All of these are questions about places joined to places.',
    'You could write every link of the grid into lists, but a picture of 1000 by 1000 dots has a million places and about two million links. There is no need: the neighbours of a place can be worked out from its row and column at the moment they are needed.',
  ],

  analogy: [
    'Many cities are laid out on a grid: streets run north to south and east to west, and every crossroads is joined by a road to the next crossroads in each of the four directions. Nobody needs a list of which crossroads are joined. From "3rd Street and 5th Avenue" you know the four neighbours at once: add or take away one from either number.',
    'Now imagine a flood. Water spreads from one crossroads to the next along the roads, never straight across a block, and stops where the ground is higher. Which crossroads end up under water is exactly what this lesson’s first method works out.',
  ],

  beginner: [
    'Take a grid of 3 rows and 3 columns, and call each place a node. Join each one to the place directly above it, below it, to its left and to its right, wherever those places exist. That graph is a **grid graph**. A place in the middle has four neighbours, a place on a side has three, and a corner has two.',
    'The neighbours of the place at row r, column c are at (r − 1, c), (r + 1, c), (r, c − 1) and (r, c + 1). A neighbour is real only if it is on the grid: its row from 0 to the number of rows minus 1, and its column likewise.',
    'Places that touch only at a corner are not joined. In the grid city you cannot drive diagonally through a block, and in a picture this rule makes a line one dot wide, even on a slant, a wall nothing leaks through. Some problems count all eight places around; they say so.',
    'A **flood fill** changes the colour of one place and of every place joined to it through places of the same colour. It is the paint-bucket tool: click inside a shape, and the whole shape changes colour.',
    'In the example, the fill starts at row 0, column 0 with the new colour 3. The start holds 1, so every 1 joined to it must become 3.',
    {
      type: 'code',
      code: {
        javascript: `function fill(grid, row, column, from, to) {
  if (row < 0 || row >= grid.length || column < 0 || column >= grid[0].length) {
    return
  }
  if (grid[row][column] !== from) {
    return
  }
  grid[row][column] = to
  fill(grid, row - 1, column, from, to)
  fill(grid, row + 1, column, from, to)
  fill(grid, row, column - 1, from, to)
  fill(grid, row, column + 1, from, to)
}

const grid = [[1, 1, 0], [1, 0, 0], [1, 1, 2]]
const from = grid[0][0]
if (from !== 3) {
  fill(grid, 0, 0, from, 3)
}
for (const line of grid) {
  console.log(line.join(' '))
}
`,
      },
      caption: 'Prints 3 3 0, then 3 0 0, then 3 3 2.',
    },
    '`fill` stops at once off the grid, or at a place that does not hold the old colour. Otherwise it paints the place and calls itself on the four neighbours. The 0s and the 2 stop the fill.',
    'Painting a place is also its "visited" mark: once it holds the new colour it no longer matches, so it is never painted twice. That is why the program first checks that the new colour is different. If the start were 3 already, painting would change nothing, and the calls would go back and forth for ever.',
    'Counting islands works the same way. On a map of 1 for land and 0 for water, an island is land joined up, down, left or right: a connected component of the land. Go through the map place by place. Land not yet reached starts a new island; then sink it, turning it and all land joined to it into water, so none of it is counted again. The walkthrough does this with a breadth-first search.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the grid city',
      text: 'The fill is the flood spreading along the roads, never across a block. Places of another colour are the higher ground it stops at.',
    },
  ],

  technical: [
    'A grid of R rows and C columns is a grid graph with n = R × C nodes. Each row has C − 1 links across and each column R − 1 links down, so there are R(C − 1) + C(R − 1) links, fewer than 2n. So a search over the whole grid costs O(n + m) = O(R × C).',
    'Check that a place is on the grid before reading it. In JavaScript `grid[-1]` is undefined, so `grid[-1][0]` stops the program with a TypeError.',
    'A flood fill that paints k places makes at most 4k + 1 calls: each painted place makes four, and every other call stops at once. So it costs O(k), at most O(R × C), and the shape decides the cost, not the size of the grid.',
    'The calls wait for each other. In a long winding shape every painted place can be waiting at once, so a big picture can overflow the call stack. A loop with a queue or stack of its own, as in the walkthrough, avoids that.',
    'Sinking an island changes the map. If the caller still needs it, copy it first, or keep a Set of places seen. A Set cannot hold the places as arrays, because two arrays `[1, 2]` are different objects and `has` would never find the second; use strings such as `\'1,2\'` instead.',
    'Where corners count, add the four diagonal places to the list of neighbours; nothing else changes. And a breadth-first search on a grid graph reaches places in order of how many moves away they are, which finds the fewest moves through a maze.',
  ],

  figures: [
    {
      figure: 'grid-neighbours',
      caption:
        'Left, a 3 by 3 grid: the place at row r, column c and its four neighbours, at r − 1, r + 1, c − 1 and c + 1. The corners are not joined. Right, the same nine places as a grid graph: each node is joined only to the places beside it.',
    },
  ],

  walkthrough: {
    intro: 'Counting the islands of a map of 4 rows and 5 columns. Each new piece of land starts an island, and a breadth-first search sinks the whole island so that none of it is counted twice.',
    code: {
      javascript: `function countIslands(grid) {
  let islands = 0
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1) {
        islands++
        sink(grid, r, c)
      }
    }
  }
  return islands
}

function sink(grid, row, column) {
  grid[row][column] = 0
  const queue = [[row, column]]
  let front = 0
  while (front < queue.length) {
    const [r, c] = queue[front]
    front++
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length && grid[nr][nc] === 1) {
        grid[nr][nc] = 0
        queue.push([nr, nc])
      }
    }
  }
}

const grid = [[1, 1, 0, 0, 1], [1, 0, 0, 1, 1], [0, 0, 1, 0, 0], [1, 0, 1, 1, 0]]
console.log(countIslands(grid))
`,
    },
    steps: [
      { lines: [30], text: 'The map: 1 is land, 0 is water.' },
      { lines: [31], text: 'Count its islands and print the answer.' },
      { lines: [1, 4], text: 'No islands yet. Go through the places row by row, each row from left to right.' },
      { lines: [5, 7], text: 'Row 0, column 0 is land that no island has reached: island 1. Sink it.' },
      { lines: [14, 17], text: 'Turn the start into water, and put it in a queue as a pair of numbers.' },
      { lines: [18, 20], text: 'Take the pair at the front. `[r, c]` takes its two numbers out.' },
      { lines: [21, 25], text: 'Each of the four places around it that is on the map and is land becomes water and joins the queue: (1, 0) and (0, 1).' },
      { lines: [18, 26], text: 'Neither has any land left around it. The queue is used up: island 1 had 3 places, all water now.' },
      { lines: [8, 9], text: 'Back in the scan, row 0, column 1 is water now, so it is not counted again.' },
      { lines: [5, 7], text: 'Row 0, column 4 starts island 2, row 2, column 2 island 3, and row 3, column 0 island 4, on its own.' },
      { lines: [11], text: 'Every place has been looked at: return 4, which is printed.' },
    ],
    output: ['4'],
  },

  complexity: {
    time: {
      summary: 'O(R × C) for a map of R rows and C columns: the scan looks at every place, and each piece of land is sunk once.',
      best: 'There is no lucky map of the same size: even all water is scanned place by place. Linear in the number of places.',
      average: 'Every place is scanned, and each piece of land checks four neighbours once.',
      worst: 'All land: every place is sunk and checks four neighbours, still a fixed amount of work per place.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The two loops look at each of the R × C places once.',
        'Land becomes water as it joins a queue, so it joins once and checks four neighbours once: at most five looks per place. The badge means linear in the number of places.',
      ],
    },
    space: {
      summary: 'O(R × C) at worst: the queue can hold a whole island.',
      growth: 'linear',
      why: ['The array behind the queue keeps every place of the island being sunk, which on a map of all land is every place.', 'The map is the input, so it is not counted.'],
    },
  },

  prosCons: {
    pros: [
      'No lists of links are needed: the neighbours of a place are worked out from its row and column.',
      'Painting or sinking a place is its visited mark, so no Set is needed.',
      'Every search from earlier lessons works unchanged on a grid.',
    ],
    cons: [
      'Painting or sinking changes the grid; keeping it needs a copy or a Set of places.',
      'A recursive flood fill can overflow the call stack on a big picture.',
      'Whether corners count must be decided first, and changing it changes the answers.',
    ],
  },

  mistakes: [
    {
      title: 'Filling with the colour that is already there',
      text: 'If the start already has the new colour, painting changes nothing, so the neighbours keep matching and the calls never end, until the call stack overflows. Check the colour before the first call.',
      wrong: {
        javascript: `function fill(grid, row, column, from, to) {
  if (row < 0 || row >= grid.length || column < 0 || column >= grid[0].length) {
    return
  }
  if (grid[row][column] !== from) {
    return
  }
  grid[row][column] = to
  fill(grid, row - 1, column, from, to)
  fill(grid, row + 1, column, from, to)
  fill(grid, row, column - 1, from, to)
  fill(grid, row, column + 1, from, to)
}

const grid = [[2, 2], [2, 0]]
fill(grid, 0, 0, grid[0][0], 2)
`,
      },
      right: {
        javascript: `function fill(grid, row, column, from, to) {
  if (row < 0 || row >= grid.length || column < 0 || column >= grid[0].length) {
    return
  }
  if (grid[row][column] !== from) {
    return
  }
  grid[row][column] = to
  fill(grid, row - 1, column, from, to)
  fill(grid, row + 1, column, from, to)
  fill(grid, row, column - 1, from, to)
  fill(grid, row, column + 1, from, to)
}

const grid = [[2, 2], [2, 0]]
if (grid[0][0] === 2) {
  console.log('It is that colour already')
} else {
  fill(grid, 0, 0, grid[0][0], 2)
}
`,
      },
    },
    {
      title: 'Reading a place before checking it is on the grid',
      text: 'Above the top row, `grid[-1]` is undefined, and reading `grid[-1][0]` stops the program with a TypeError. Put the checks of the row and column first: `&&` and `||` stop as soon as the answer is known.',
      wrong: {
        javascript: `const grid = [[1, 1], [1, 0]]
const row = -1
const column = 0
if (grid[row][column] === 1 && row >= 0) {
  console.log('land')
}
`,
      },
      right: {
        javascript: `const grid = [[1, 1], [1, 0]]
const row = -1
const column = 0
if (row >= 0 && row < grid.length && grid[row][column] === 1) {
  console.log('land')
} else {
  console.log('off the map, or water')
}
`,
      },
    },
    {
      title: 'Sinking land when it leaves the queue',
      text: 'Turn land into water the moment it joins the queue. If it is sunk only when taken out, two of its neighbours can both add it first, and it is counted and searched twice.',
    },
  ],

  applications: [
    {
      title: 'The paint bucket',
      text: 'Drawing programs fill a shape by a flood fill from the dot you click, stopping at dots of another colour, usually with a loop and a queue or stack of their own.',
    },
    {
      title: 'Counting shapes in a picture',
      text: 'Programs that study photos, such as cells under a microscope, mark each dot as part of a shape or not, then find each shape the way this lesson finds islands, to count and measure them.',
    },
    {
      title: 'Board games',
      text: 'In the board game Go, stones of one colour joined up, down, left or right form a group that is captured together. A program finds a group, and the empty points around it, with a search on the grid graph of the board.',
    },
  ],

  interview: [
    {
      id: 'grid-traversal-graph',
      level: 'beginner',
      type: 'concept',
      question: 'How is a grid a graph, and why do you not build lists of neighbours for it first?',
      expects:
        'Each place is a node joined to the places above, below, left and right: a grid graph. The neighbours of (r, c) come from adding or taking away one, so lists would only copy what arithmetic gives.',
      approach: 'Say what the nodes and links are, then how a search finds the neighbours of a place.',
      steps: [
        'A node for each place, named by its row and column.',
        'Links to (r − 1, c), (r + 1, c), (r, c − 1) and (r, c + 1), where they exist.',
        'A search works these out when it needs them, checking the limits of the grid.',
      ],
      why: 'Lists for a 1000 by 1000 grid would hold millions of entries that the arithmetic gives for free.',
      alternatives: ['Some problems join the four diagonal places too; only the list of moves changes.'],
      hints: ['What are the four neighbours of row 2, column 3?', 'How many links does a grid of n places have?'],
      followUps: ['How would you find the fewest moves from one corner to the other?', 'What changes if corners count as joined?'],
    },
    {
      id: 'grid-traversal-maze',
      level: 'intermediate',
      type: 'coding',
      question: 'A maze is a grid of 0 for open places and 1 for walls. Return the fewest moves from the top-left place to the bottom-right one, moving up, down, left or right, or −1 if it cannot be reached.',
      expects: 'A breadth-first search from the top-left corner on the grid graph of open places, keeping the number of moves to each place. O(R × C) time and memory.',
      approach: 'Breadth-first search reaches places in order of how many moves away they are, so the first time it reaches a place, it has the fewest moves.',
      steps: [
        'If either corner is a wall, return −1.',
        'Keep a grid of moves, −1 meaning not reached, with 0 at the start.',
        'From each place taken from the queue, give each open neighbour not yet reached one more move, and add it to the queue.',
        'Return the moves of the bottom-right place: still −1 if it was never reached.',
      ],
      code: {
        javascript: `function fewestMoves(grid) {
  const rows = grid.length
  const columns = grid[0].length
  if (grid[0][0] === 1 || grid[rows - 1][columns - 1] === 1) {
    return -1
  }
  const moves = []
  for (let r = 0; r < rows; r++) {
    const line = []
    for (let c = 0; c < columns; c++) {
      line.push(-1)
    }
    moves.push(line)
  }
  moves[0][0] = 0
  const queue = [[0, 0]]
  let front = 0
  while (front < queue.length) {
    const [r, c] = queue[front]
    front++
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (nr >= 0 && nr < rows && nc >= 0 && nc < columns && grid[nr][nc] === 0 && moves[nr][nc] === -1) {
        moves[nr][nc] = moves[r][c] + 1
        queue.push([nr, nc])
      }
    }
  }
  return moves[rows - 1][columns - 1]
}

console.log(fewestMoves([[0, 0, 0], [1, 1, 0], [0, 0, 0]]))
console.log(fewestMoves([[0, 1], [1, 0]]))
`,
      },
      why: 'Places one move away join the queue before places two moves away, so each place is first reached with the fewest moves. The first maze needs 4; in the second the walls cut the corners apart.',
      complexity: { time: 'O(R × C): each place joins the queue at most once.', space: 'O(R × C) for the moves and the queue.' },
      alternatives: ['A depth-first search can say whether the corner can be reached, but not the fewest moves without trying every route.'],
      hints: ['Which search reaches the nearest places first?', 'How do you mark a place as reached and remember its moves at the same time?'],
      run: {
        kind: 'function',
        functionName: 'fewestMoves',
        starter: {
          javascript: `function fewestMoves(grid) {
  // Return the fewest moves from the top-left place to the bottom-right one, or -1.
  return -1
}
`,
        },
        tests: [
          { args: [[[0, 0, 0], [1, 1, 0], [0, 0, 0]]], returns: 4 },
          { args: [[[0, 1], [1, 0]]], returns: -1 },
          { args: [[[0]]], returns: 0 },
          { args: [[[1]]], returns: -1 },
          { args: [[[0, 0], [0, 0]]], returns: 2 },
          { args: [[[0, 0, 0, 0], [1, 1, 1, 0], [0, 0, 0, 0], [0, 1, 1, 1], [0, 0, 0, 0]]], returns: 13 },
          { args: [[[0, 0, 1], [0, 0, 0]]], returns: 3 },
        ],
      },
      followUps: ['How would you print the route itself?', 'What if some moves cost more than others?'],
    },
    {
      id: 'grid-traversal-deep',
      level: 'intermediate',
      type: 'scenario',
      question: 'A recursive flood fill works on small pictures but crashes on a large picture filled with one colour. Why, and how would you fix it?',
      expects: 'Each call waits for the calls it makes, so a large region can have hundreds of thousands of calls waiting: a stack overflow. Use a loop with your own queue or stack of places instead.',
      approach: 'Count how many calls can be waiting at once, then remove the calls.',
      steps: [
        'In a large region the waiting calls grow with the region, and the call stack holds only some thousands.',
        'Instead, keep an array of places still to paint, and loop while it is not empty.',
        'Paint each place as it is added, and add its matching neighbours, as the walkthrough sinks an island.',
      ],
      why: 'An array can grow to millions of items; the call stack cannot. The work is the same.',
      complexity: {
        time: 'O(R × C) for a picture of R rows and C columns: each place is painted and added once, with or without recursion.',
        space: 'O(R × C) in the worst case, for the places waiting in the array, but no deep call stack.',
      },
      alternatives: ['Fill whole rows at a time, adding only the rows above and below, which keeps far fewer places waiting.'],
      hints: ['What is waiting while the deepest call runs?', 'What did the islands code use instead of calls?'],
      followUps: ['Does a queue or a stack paint the places in a different order?', 'How much memory does the queue need at worst?'],
    },
    {
      id: 'grid-traversal-square',
      level: 'intermediate',
      type: 'complexity',
      question:
        'This counts the open places that can be reached from the top-left corner of a square grid, n places wide and n places tall. How do its time and its memory grow with n?',
      snippet: {
        javascript: `function reachable(grid) {
  const n = grid.length
  const seen = []
  for (let r = 0; r < n; r++) {
    const line = []
    for (let c = 0; c < n; c++) {
      line.push(false)
    }
    seen.push(line)
  }
  seen[0][0] = true
  const queue = [[0, 0]]
  let front = 0
  while (front < queue.length) {
    const [r, c] = queue[front]
    front++
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (nr >= 0 && nr < n && nc >= 0 && nc < n && grid[nr][nc] === 0 && !seen[nr][nc]) {
        seen[nr][nc] = true
        queue.push([nr, nc])
      }
    }
  }
  return queue.length
}

console.log(reachable([[0, 0, 1], [1, 0, 0], [0, 1, 0]]))
`,
      },
      expects:
        'Quadratic in n, for both. The grid has n × n = n² places. Each place joins the queue at most once and looks at 4 neighbours, and the seen grid has n² entries. The search is linear in the number of places, but n here is the side, so the answer is O(n²). A strong candidate says which size they are measuring.',
      approach: 'Count the places first, then the work for each place.',
      steps: [
        'The grid has n rows of n places: n² places in all.',
        'Building the seen grid touches every place once: n² steps.',
        'Each open place joins the queue at most once, because it is marked as seen when it joins, and then looks at 4 neighbours: at most 4n² checks.',
        'So the time is O(n²). Counted in places it is linear, but counted in the side n it is quadratic.',
        'Memory: the seen grid holds n² entries and the queue up to n² places, so O(n²).',
      ],
      why: 'A grid search pays once for each place, as any breadth-first search pays once for each node. Doubling the side of a square grid gives four times as many places, so the work grows with the square of the side.',
      complexity: { time: 'O(n²) for a grid n places on each side: linear in its n² places.', space: 'O(n²) for the seen grid and the queue.' },
      answer: { time: 'quadratic', space: 'quadratic' },
      alternatives: ['Mark each place by writing 1 into the grid itself as it is reached, which saves the seen grid. The queue can still hold O(n²) places, so the memory is still quadratic in the worst case.'],
      hints: ['How many places does the grid have?', 'How many times can one place join the queue?', 'Doubling n gives four times as many places.'],
      followUps: ['What is the cost for a grid of R rows and C columns?', 'Would a depth-first search change the cost?'],
    },
  ],

  exercises: [
    {
      id: 'grid-traversal-fill',
      title: 'The paint bucket',
      level: 'beginner',
      kind: 'function',
      functionName: 'floodFill',
      prompt: [
        'Write `floodFill(grid, row, column, colour)`: paint the place at `row`, `column` and every place joined to it, up, down, left or right, through places of its old colour, with `colour`. Return the grid.',
        'If the place already has that colour, return the grid unchanged.',
      ],
      examples: [
        { input: 'floodFill([[1, 1, 0], [1, 0, 0], [1, 1, 2]], 0, 0, 3)', output: '[[3, 3, 0], [3, 0, 0], [3, 3, 2]]' },
        { input: 'floodFill([[1, 0, 1], [0, 1, 0], [1, 0, 1]], 1, 1, 7)', output: '[[1, 0, 1], [0, 7, 0], [1, 0, 1]]', note: 'Corners are not joined.' },
      ],
      constraints: ['The grid has 1 to 4 rows of 1 to 4 colours, each a whole number from 0 to 9.', 'The start is always on the grid.'],
      starter: {
        javascript: `function floodFill(grid, row, column, colour) {
  // Your code here
  return grid
}
`,
      },
      tests: [
        { args: [[[1, 1, 0], [1, 0, 0], [1, 1, 2]], 0, 0, 3], returns: [[3, 3, 0], [3, 0, 0], [3, 3, 2]] },
        { args: [[[2, 2], [2, 0]], 0, 1, 2], returns: [[2, 2], [2, 0]] },
        { args: [[[5]], 0, 0, 1], returns: [[1]] },
        { args: [[[0, 0, 1, 0], [0, 0, 1, 0], [1, 1, 1, 0]], 0, 0, 2], returns: [[2, 2, 1, 0], [2, 2, 1, 0], [1, 1, 1, 0]] },
        { args: [[[1, 0, 1], [0, 1, 0], [1, 0, 1]], 1, 1, 7], returns: [[1, 0, 1], [0, 7, 0], [1, 0, 1]] },
        { args: [[[0, 0, 0], [0, 0, 0]], 1, 2, 4], returns: [[4, 4, 4], [4, 4, 4]] },
      ],
      hints: [
        'Remember the old colour of the start. If it equals the new colour, return at once.',
        'Write a helper that stops off the grid or at a place not holding the old colour.',
        'Otherwise the helper paints the place and calls itself on the four places around it.',
      ],
      solutions: [
        {
          title: 'A function that calls itself',
          code: {
            javascript: `function floodFill(grid, row, column, colour) {
  const from = grid[row][column]
  if (from !== colour) {
    fill(grid, row, column, from, colour)
  }
  return grid
}

function fill(grid, row, column, from, to) {
  if (row < 0 || row >= grid.length || column < 0 || column >= grid[0].length) {
    return
  }
  if (grid[row][column] !== from) {
    return
  }
  grid[row][column] = to
  fill(grid, row - 1, column, from, to)
  fill(grid, row + 1, column, from, to)
  fill(grid, row, column - 1, from, to)
  fill(grid, row, column + 1, from, to)
}
`,
          },
          explanation:
            'Each call paints one matching place and spreads to its four neighbours; painting is the visited mark. Checking the colour first stops a fill with the same colour from going on for ever.',
          complexity: { time: 'O(R × C) at most: each painted place makes four calls.', space: 'O(R × C) at worst for the calls waiting.' },
        },
        {
          title: 'A loop with a queue',
          code: {
            javascript: `function floodFill(grid, row, column, colour) {
  const from = grid[row][column]
  if (from === colour) {
    return grid
  }
  grid[row][column] = colour
  const queue = [[row, column]]
  let front = 0
  while (front < queue.length) {
    const [r, c] = queue[front]
    front++
    for (const [nr, nc] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length && grid[nr][nc] === from) {
        grid[nr][nc] = colour
        queue.push([nr, nc])
      }
    }
  }
  return grid
}
`,
          },
          explanation:
            'The same fill as a breadth-first search: a place is painted as it joins the queue, so it joins once. No calls wait, so a big region cannot overflow the call stack.',
          complexity: { time: 'O(R × C) at most.', space: 'O(R × C) at worst for the queue.' },
        },
      ],
    },
    {
      id: 'grid-traversal-biggest',
      title: 'The biggest island',
      level: 'intermediate',
      kind: 'function',
      functionName: 'largestIsland',
      prompt: [
        'A map is a grid of 1 for land and 0 for water, and land joined up, down, left or right is one island. Write `largestIsland(grid)`, which returns how many places the biggest island has, or 0 if there is no land.',
      ],
      examples: [
        { input: 'largestIsland([[1, 1, 0, 0, 1], [1, 0, 0, 1, 1], [0, 0, 1, 0, 0], [1, 0, 1, 1, 0]])', output: '3' },
        { input: 'largestIsland([[1, 1, 1, 1], [1, 0, 0, 1], [1, 1, 1, 1]])', output: '10', note: 'A ring of land round a lake is one island.' },
      ],
      constraints: ['The map has 1 to 4 rows of 1 to 5 places.', 'You may change the map.'],
      starter: {
        javascript: `function largestIsland(grid) {
  let largest = 0
  // Your code here
  return largest
}
`,
      },
      tests: [
        { args: [[[1, 1, 0, 0, 1], [1, 0, 0, 1, 1], [0, 0, 1, 0, 0], [1, 0, 1, 1, 0]]], returns: 3 },
        { args: [[[0, 0, 0], [0, 0, 0]]], returns: 0 },
        { args: [[[1, 0, 1], [0, 1, 0], [1, 0, 1]]], returns: 1 },
        { args: [[[1, 1, 1, 1], [1, 0, 0, 1], [1, 1, 1, 1]]], returns: 10 },
        { args: [[[1]]], returns: 1 },
        { args: [[[1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 0, 1]]], returns: 6 },
      ],
      hints: [
        'Scan the map as in the walkthrough: land you meet starts a new island.',
        'Sink the island with a search, counting the places you sink.',
        'Keep the biggest count with Math.max.',
      ],
      solutions: [
        {
          title: 'Sink each island with a queue, and count it',
          code: {
            javascript: `function largestIsland(grid) {
  let largest = 0
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1) {
        grid[r][c] = 0
        const queue = [[r, c]]
        let front = 0
        while (front < queue.length) {
          const [qr, qc] = queue[front]
          front++
          for (const [nr, nc] of [[qr - 1, qc], [qr + 1, qc], [qr, qc - 1], [qr, qc + 1]]) {
            if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length && grid[nr][nc] === 1) {
              grid[nr][nc] = 0
              queue.push([nr, nc])
            }
          }
        }
        largest = Math.max(largest, queue.length)
      }
    }
  }
  return largest
}
`,
          },
          explanation:
            'Each piece of land joins the queue exactly once, as it is sunk, so the queue’s length at the end is the size of the island.',
          complexity: { time: 'O(R × C).', space: 'O(R × C) at worst for the queue.' },
        },
        {
          title: 'A recursive search that counts',
          code: {
            javascript: `function largestIsland(grid) {
  let largest = 0
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      largest = Math.max(largest, sink(grid, r, c))
    }
  }
  return largest
}

function sink(grid, row, column) {
  if (row < 0 || row >= grid.length || column < 0 || column >= grid[0].length) {
    return 0
  }
  if (grid[row][column] !== 1) {
    return 0
  }
  grid[row][column] = 0
  return 1 + sink(grid, row - 1, column) + sink(grid, row + 1, column) + sink(grid, row, column - 1) + sink(grid, row, column + 1)
}
`,
          },
          explanation:
            'A flood fill that turns land into water and hands back how many places it sank: 0 for water or off the map, otherwise 1 plus what its four calls sink.',
          complexity: { time: 'O(R × C).', space: 'O(R × C) at worst for the calls waiting.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'flood-fill',
    input: {
      grid: [
        [1, 1, 0],
        [1, 0, 0],
        [1, 1, 2],
      ],
      row: 0,
      column: 0,
      colour: 3,
    },
    intro: 'The example: fill from row 0, column 0 with colour 3. Watch every call try four places, and see which calls stop at once: off the grid, or a place that does not hold 1.',
  },

  experiment: {
    visualizer: 'islands',
    intro: 'Type a map of 1 for land and 0 for water, and count its islands. Watch each new island be sunk by a breadth-first search.',
    tasks: [
      'On the example, predict how many islands there are and how many places each has, then run it.',
      'Choose "Touching corners only". Predict whether the five pieces of land make one island or five, then check.',
      'Choose "One big island", a ring of land round a lake. Predict how many islands there are, then check.',
      'Make a map of all land, 4 rows of 5. Predict how many times a new island starts, then run it.',
    ],
  },

  quiz: [
    {
      id: 'grid-traversal-quiz-corner',
      type: 'choice',
      question: 'In the grid graph of a grid of 3 rows and 3 columns, how many neighbours does the place at row 0, column 2 have?',
      options: [
        { text: '2', correct: true, why: 'It is a corner: only the place below it, (1, 2), and the place to its left, (0, 1), are on the grid.' },
        { text: '3', why: 'That is a place on a side but not a corner, such as (0, 1). A corner loses two of its four directions.' },
        { text: '4', why: 'Only a place in the middle has all four. Above and to the right of (0, 2) is off the grid.' },
        { text: '8', why: 'That counts the diagonal places too, but in a grid graph only up, down, left and right are joined.' },
      ],
    },
    {
      id: 'grid-traversal-quiz-islands',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function countIslands(grid) {
  let islands = 0
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1) {
        islands++
        sink(grid, r, c)
      }
    }
  }
  return islands
}

function sink(grid, row, column) {
  if (row < 0 || row >= grid.length || column < 0 || column >= grid[0].length) {
    return
  }
  if (grid[row][column] !== 1) {
    return
  }
  grid[row][column] = 0
  sink(grid, row - 1, column)
  sink(grid, row + 1, column)
  sink(grid, row, column - 1)
  sink(grid, row, column + 1)
}

console.log(countIslands([[1, 0, 1], [0, 1, 0]]))
console.log(countIslands([[1, 1], [1, 1]]))
`,
      },
      answer: ['3', '1'],
      why: 'In the first map the pieces of land touch only at corners, which are not joined: three islands. In the second, all four places are joined: one island.',
    },
    {
      id: 'grid-traversal-quiz-down',
      type: 'bug',
      question: 'This should paint the three 1s and print 2 2, then 2 0. It prints something else. Which line is wrong?',
      code: {
        javascript: `function fill(grid, row, column, from, to) {
  if (row < 0 || row >= grid.length || column < 0 || column >= grid[0].length) {
    return
  }
  if (grid[row][column] !== from) {
    return
  }
  grid[row][column] = to
  fill(grid, row - 1, column, from, to)
  fill(grid, row - 1, column, from, to)
  fill(grid, row, column - 1, from, to)
  fill(grid, row, column + 1, from, to)
}

const grid = [[1, 1], [1, 0]]
fill(grid, 0, 0, 1, 2)
for (const line of grid) {
  console.log(line.join(' '))
}
`,
      },
      line: 10,
      fixed: {
        javascript: `function fill(grid, row, column, from, to) {
  if (row < 0 || row >= grid.length || column < 0 || column >= grid[0].length) {
    return
  }
  if (grid[row][column] !== from) {
    return
  }
  grid[row][column] = to
  fill(grid, row - 1, column, from, to)
  fill(grid, row + 1, column, from, to)
  fill(grid, row, column - 1, from, to)
  fill(grid, row, column + 1, from, to)
}

const grid = [[1, 1], [1, 0]]
fill(grid, 0, 0, 1, 2)
for (const line of grid) {
  console.log(line.join(' '))
}
`,
      },
      fixedPrints: ['2 2', '2 0'],
      why: 'Line 10 tries the place above a second time instead of the place below, so the fill can never go down. The 1 in row 1 is never reached, and the program prints 2 2, then 1 0.',
    },
    {
      id: 'grid-traversal-quiz-limits',
      type: 'blank',
      question: 'Fill in the gap so that the fill stops at the right-hand edge of the grid and the program prints 3 3 0, then 3 0 0, then 3 3 2.',
      code: {
        javascript: `function fill(grid, row, column, from, to) {
  if (row < 0 || row >= grid.length || column < 0 || ___) {
    return
  }
  if (grid[row][column] !== from) {
    return
  }
  grid[row][column] = to
  fill(grid, row - 1, column, from, to)
  fill(grid, row + 1, column, from, to)
  fill(grid, row, column - 1, from, to)
  fill(grid, row, column + 1, from, to)
}

const grid = [[1, 1, 0], [1, 0, 0], [1, 1, 2]]
fill(grid, 0, 0, 1, 3)
for (const line of grid) {
  console.log(line.join(' '))
}
`,
      },
      answers: ['column >= grid[0].length', 'column >= grid[row].length', 'column > grid[0].length - 1'],
      prints: ['3 3 0', '3 0 0', '3 3 2'],
      why: 'The columns run from 0 to the row’s length minus 1, so a column equal to the length or more is off the grid.',
    },
    {
      id: 'grid-traversal-quiz-steps',
      type: 'order',
      question: 'Put the steps of counting the islands of a map in order.',
      steps: [
        'Set the count of islands to 0.',
        'Look at the next place of the map, row by row.',
        'If it is land, add 1 to the count.',
        'Search from it, turning that land and all land joined to it into water.',
        'When every place has been looked at, the count is the number of islands.',
      ],
      why: 'Land found by the scan is a new island, and sinking it straight away stops the rest of it being counted again later in the scan.',
    },
    {
      id: 'grid-traversal-quiz-same',
      type: 'choice',
      question: 'Before the first call of `fill`, the program checks that the start does not already have the new colour. Why?',
      options: [
        { text: 'Otherwise painting changes nothing, the places keep matching, and the calls never end until the call stack overflows.', correct: true, why: 'Painting is the visited mark. With the same colour there is no mark, so the fill keeps going back and forth.' },
        { text: 'To save a little time: the fill would work, but do some pointless painting.', why: 'It would not work at all. Without a change of colour nothing stops the calls.' },
        { text: 'Because `fill` cannot give a place the colour it already has.', why: 'Assigning a value a place already holds is allowed; the trouble is that it marks nothing.' },
        { text: 'Because the start might be off the grid.', why: 'The first check inside `fill` handles places off the grid. This check is about the colour.' },
      ],
    },
  ],

  takeaways: [
    'A grid is a grid graph: every place is a node joined to the places above, below, left and right, worked out from its row and column.',
    'Places that touch only at a corner are not joined, unless a problem says all eight neighbours count.',
    'A flood fill paints a place and calls itself on its four neighbours, stopping off the grid or at a different colour.',
    'Check first that the new colour is different, or the fill never stops; on big pictures, use a loop with a queue.',
    'Counting islands is counting connected components: scan the map, and sink each new island so it is counted once.',
  ],

  related: [
    { lesson: 'two-dimensional-arrays', why: 'Grids as arrays of rows, read with a row index and a column index.' },
    { lesson: 'connected-components', why: 'Islands are the connected components of the land.' },
    { lesson: 'breadth-first-search', why: 'The search that sinks each island and finds the fewest moves through a maze.' },
    { lesson: 'the-call-stack', why: 'Why a deep flood fill can overflow.' },
  ],
}
