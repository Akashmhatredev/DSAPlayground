// Lesson 10 of "Dynamic programming". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'grid-paths',
  module: 'dynamic-programming',
  title: 'Paths through a grid',
  summary:
    'Moving only right or down, the ways to reach a place of a grid are the ways to reach the place above plus the place to its left; one table counts every path, avoids blocked places, and finds the cheapest path too.',

  terms: [
    {
      term: 'lattice path',
      meaning: 'A path across a grid that moves one step at a time in a few fixed directions; in this lesson, only right or down.',
    },
  ],

  intro: [
    'A city of square blocks. You start at the top left corner and want to reach the bottom right corner, and you only ever walk right or down, never back. How many different routes are there? And if one crossing is closed for repairs?',
    'A route like that is a **lattice path**: a path across a grid that moves one step at a time, here only right or down. This lesson counts them with a table the shape of the map, which is the gentlest table of the module, and then uses the same table to find the cheapest route when every place has a cost.',
  ],

  why: [
    'Counting routes is a classic puzzle, and the same shape of problem turns up in robots crossing a warehouse floor, games on a board, and counting arrangements in mathematics. The cheapest-route version is how a robot, or a puzzle, picks its way across a map of costs.',
    'Listing every route is slow: a 10 by 10 map has 48,620 of them, and the number grows very fast with the size. Each place of the table holds a count instead, so a map of R rows and C columns needs R × C small additions.',
  ],

  analogy: [
    'Imagine walking the city with a notebook. At each crossing you write a note: how many routes from the start reach this crossing. The start has 1 route, standing still.',
    'Every other crossing is reached by its last step, either from the crossing above or from the crossing to its left. So its note is the sum of those two notes, both already written. You never walk a route twice; you only add two numbers you wrote down earlier. A closed crossing gets a note of 0.',
  ],

  beginner: [
    'The map is a grid of 0s and 1s: 0 is an open place, 1 is blocked. The worked example is 3 by 3 with the middle blocked. Moving right or down from the top left to the bottom right, there are 2 lattice paths: along the top and down the right side, or down the left side and along the bottom.',
    'Every path into a place arrives either from the place above or from the place to its left, never both. So ways[r][c] = ways[r − 1][c] + ways[r][c − 1]. The start has 1 way, a blocked place has 0, and a place on the top row or the left column has only one neighbour to read.',
    '**The slow way.** Write the rule as a function that calls itself, starting at the bottom right corner.',
    {
      type: 'code',
      code: {
        javascript: `const grid = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]
let calls = 0

function ways(r, c) {
  calls = calls + 1
  if (grid[r][c] === 1) {
    return 0
  }
  if (r === 0 && c === 0) {
    return 1
  }
  let total = 0
  if (r > 0) {
    total = total + ways(r - 1, c)
  }
  if (c > 0) {
    total = total + ways(r, c - 1)
  }
  return total
}

console.log(ways(2, 2) + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 2 after 11 calls.',
    },
    'Each call asks about the place above and the place to its left, and those ask about theirs. On an open map the same places are asked about along many routes, and the calls grow as fast as the number of paths.',
    '**Writing the answers down.** A memo keyed by `r + "," + c` means each place is worked out once.',
    {
      type: 'code',
      code: {
        javascript: `const grid = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]
const memo = new Map()
let calls = 0

function ways(r, c) {
  calls = calls + 1
  const key = r + ',' + c
  if (memo.has(key)) {
    return memo.get(key)
  }
  let total = 0
  if (grid[r][c] === 0) {
    if (r === 0 && c === 0) {
      total = 1
    } else {
      if (r > 0) {
        total = total + ways(r - 1, c)
      }
      if (c > 0) {
        total = total + ways(r, c - 1)
      }
    }
  }
  memo.set(key, total)
  return total
}

console.log(ways(2, 2) + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 2 after 11 calls.',
    },
    'The same 11 calls: on this small map only two questions repeat, the blocked middle and the start, and both are quick. The difference shows on a bigger open map, as the precise version counts.',
    '**The table.** Tabulation fills the map row by row, from the top left, so the places above and to the left are always ready. That gives the table below, 9 places, each filled once.',
    {
      type: 'table',
      caption: 'ways for the 3 by 3 map with the middle blocked',
      head: ['Row', 'Column 0', 'Column 1', 'Column 2'],
      rows: [
        ['0', '1 (the start)', '1', '1'],
        ['1', '1', '0 (blocked)', '1 + 0 = 1'],
        ['2', '1', '0 + 1 = 1', '1 + 1 = 2'],
      ],
    },
    'The top row and the left column are all 1: there is only one way to walk straight along an edge. The middle is blocked, so it adds nothing to its neighbours. The bottom right corner adds the 1 above it and the 1 to its left: 2 paths.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the notebook',
      text: 'Every crossing’s note is written once, as the sum of two notes already in the book. The closed crossing’s note is 0, so nothing passes through it.',
    },
  ],

  technical: [
    'For a map of R rows and C columns: ways[0][0] = 1 if the start is open; ways[r][c] = 0 for a blocked place; otherwise ways[r][c] = (ways[r − 1][c] if r > 0) + (ways[r][c − 1] if c > 0). The answer is ways[R − 1][C − 1]. A blocked start or end gives 0. Filling row by row, left to right, puts every place after both places it reads.',
    'Why adding is right: the last step into (r, c) comes from above or from the left, so every path to (r, c) is a path to one of them plus one step, and no path is both. The rule counts every path exactly once. Moving only right and down also means no path can loop, which is why the table has a safe filling order at all.',
    'Without blocked places there is a formula. A path from corner to corner makes R − 1 steps down and C − 1 steps right, in some order. Choosing which of the R + C − 2 steps are the downs gives the count, the binomial number “R + C − 2 choose R − 1”: the number of ways to choose R − 1 things from R + C − 2. For 3 by 3 that is 4 choose 2, which is 6. The open table is Pascal’s triangle turned on its side: the triangle of numbers in which each is the sum of the two next to it in the row above. With blocked places there is no simple formula, and the table is the way.',
    'Cost: R × C places, each from at most two others: O(R × C) time and memory, linear in the size of the map. The count alone needs one row, a space optimisation: ways[c] = ways[c] + ways[c − 1], from left to right, since ways[c] still holds the row above when it is read. Counts grow fast: from an open 30 by 30 map on, they pass 2⁵³, the largest whole number up to which JavaScript keeps every whole number exactly.',
    'Here are the slow way and the memo version on an open 10 by 10 map, whose table has 100 places:',
    {
      type: 'code',
      code: {
        javascript: `const size = 10
const memo = new Map()
let slowCalls = 0
let memoCalls = 0

function slow(r, c) {
  slowCalls = slowCalls + 1
  if (r === 0 && c === 0) {
    return 1
  }
  let total = 0
  if (r > 0) {
    total = total + slow(r - 1, c)
  }
  if (c > 0) {
    total = total + slow(r, c - 1)
  }
  return total
}

function remembered(r, c) {
  memoCalls = memoCalls + 1
  const key = r + ',' + c
  if (memo.has(key)) {
    return memo.get(key)
  }
  let total = 0
  if (r === 0 && c === 0) {
    total = 1
  } else {
    if (r > 0) {
      total = total + remembered(r - 1, c)
    }
    if (c > 0) {
      total = total + remembered(r, c - 1)
    }
  }
  memo.set(key, total)
  return total
}

console.log('slow: ' + slow(size - 1, size - 1) + ' after ' + slowCalls + ' calls')
console.log('memo: ' + remembered(size - 1, size - 1) + ' after ' + memoCalls + ' calls')
`,
      },
      caption: 'Prints slow: 48620 after 184755 calls, then memo: 48620 after 181 calls.',
    },
    '**The cheapest path.** Give every place a cost instead of open or blocked, and ask for the path whose costs add up to the least. The same table works with two changes: a place keeps its own cost plus the smaller of the place above and the place to its left, instead of the sum of both. For costs 1 3 1 / 1 5 1 / 4 2 1 the cheapest path costs 7: 1, 3, 1, 1, 1. Walking back from the corner, always to the cheaper of above and left, names it.',
  ],

  figures: [
    {
      figure: 'grid-ways',
      caption: 'The 3 by 3 map with the middle blocked, each place holding its number of ways. The two lattice paths go along the top and down, or down and along the bottom, so the corner holds 1 + 1 = 2.',
    },
  ],

  walkthrough: {
    intro: 'The table for the worked example, filled row by row. Watch which neighbours each place can read, and what the blocked place adds.',
    code: {
      javascript: `function countPaths(grid) {
  const ways = []
  for (let r = 0; r < grid.length; r++) {
    ways.push([])
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1) {
        ways[r].push(0)
      } else if (r === 0 && c === 0) {
        ways[r].push(1)
      } else {
        let total = 0
        if (r > 0) {
          total = total + ways[r - 1][c]
        }
        if (c > 0) {
          total = total + ways[r][c - 1]
        }
        ways[r].push(total)
      }
    }
  }
  return ways[grid.length - 1][grid[0].length - 1]
}

const grid = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]
console.log(countPaths(grid))
`,
    },
    steps: [
      { lines: [25], text: 'The map: 0 is open and 1 is blocked. The middle place is blocked.' },
      { lines: [26], text: 'Count the paths and print the answer.' },
      { lines: [1, 5], text: 'ways gets one row for each row of the map, and one place for each column.' },
      { lines: [6, 9], text: 'Row 0, column 0 is open and is the start: 1 way, standing still.' },
      { lines: [10, 11], text: 'Any other open place starts its total at 0.' },
      { lines: [12, 14], text: 'If there is a row above, add its ways. On row 0 there is none.' },
      { lines: [15, 18], text: 'If there is a column to the left, add its ways, and write the total. Row 0 becomes 1, 1, 1; row 1 starts with 1, from above.' },
      { lines: [6, 7], text: 'Row 1, column 1 is blocked: 0 ways, so no path passes through it.' },
      { lines: [10, 18], text: 'Row 1, column 2: 1 from above plus 0 from the blocked place. Row 2: 1, then 0 + 1 = 1, then 1 + 1 = 2.' },
      { lines: [22], text: 'Hand back the bottom right place, 2, which the last line prints.' },
    ],
    output: ['2'],
  },

  complexity: {
    time: {
      summary: 'O(R × C) for a map of R rows and C columns: every place filled once from at most two others. The badge means linear in the number of places; for a square n by n map that is n².',
      best: 'There is no lucky map: every place is filled, blocked or not, once each.',
      average: 'R × C places, each at most two additions.',
      worst: 'The same R × C places. Listing the paths one by one could take as long as their number, 48,620 on a 10 by 10 map.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: ['Each place is a check for blocked and at most two additions.', 'Twice as many places means twice the work.'],
    },
    space: {
      summary: 'O(R × C) for the whole table, or O(C) with one row when only the count is wanted. The badge means linear in the number of places.',
      growth: 'linear',
      why: ['The table has one count for every place of the map.', 'Each row reads only itself and the row above, so one row, updated from left to right, is enough for the count.'],
    },
  },

  prosCons: {
    pros: [
      'Counts every path with R × C additions, however many paths there are.',
      'Blocked places need no special care beyond a 0.',
      'The same table, with the smaller of two instead of the sum, finds the cheapest path.',
    ],
    cons: [
      'Only works because moves go right and down; with moves in all four directions paths can loop, and counting them is a different, much harder problem.',
      'Counts grow so fast that big maps pass the whole numbers JavaScript keeps exactly.',
      'Counting does not list the paths; listing them takes as long as there are paths.',
    ],
  },

  mistakes: [
    {
      title: 'Checking the start before checking for a block',
      text: 'If the start is blocked there are 0 paths. Checking "is this the start?" first gives it 1 way anyway, and every path then seems to start from a blocked place.',
      wrong: {
        javascript: `const grid = [[1, 0], [0, 0]]
const ways = []
for (let r = 0; r < 2; r++) {
  ways.push([])
  for (let c = 0; c < 2; c++) {
    if (r === 0 && c === 0) {
      ways[r].push(1)
    } else if (grid[r][c] === 1) {
      ways[r].push(0)
    } else {
      let total = 0
      if (r > 0) {
        total = total + ways[r - 1][c]
      }
      if (c > 0) {
        total = total + ways[r][c - 1]
      }
      ways[r].push(total)
    }
  }
}
console.log(ways[1][1])
`,
      },
      right: {
        javascript: `const grid = [[1, 0], [0, 0]]
const ways = []
for (let r = 0; r < 2; r++) {
  ways.push([])
  for (let c = 0; c < 2; c++) {
    if (grid[r][c] === 1) {
      ways[r].push(0)
    } else if (r === 0 && c === 0) {
      ways[r].push(1)
    } else {
      let total = 0
      if (r > 0) {
        total = total + ways[r - 1][c]
      }
      if (c > 0) {
        total = total + ways[r][c - 1]
      }
      ways[r].push(total)
    }
  }
}
console.log(ways[1][1])
`,
      },
    },
    {
      title: 'Reading outside the map',
      text: 'On row 0 there is no row above, so `ways[r - 1]` is `ways[-1]`, which is undefined, and reading `[c]` from it stops the program. Check r > 0 and c > 0 before reading, or give the table an extra row and column of 0s.',
    },
    {
      title: 'Using the formula on a map with blocked places',
      text: 'The binomial number “R + C − 2 choose R − 1” counts the paths of an open map only. One blocked place in the middle of a 3 by 3 map cuts 6 paths to 2. With blocks, fill the table.',
    },
  ],

  applications: [
    {
      title: 'Robots on a warehouse floor',
      text: 'A robot that only moves forward along aisles and across them, with some places taken by shelves, can count or choose its routes with this table.',
    },
    {
      title: 'Counting in mathematics',
      text: 'The open table is Pascal’s triangle. Counting lattice paths is a standard way to work out binomial numbers and to prove facts about them.',
    },
    {
      title: 'Cheapest routes in puzzles and games',
      text: 'Board games and puzzles where a piece moves only forward, collecting or paying a cost on each square, use the cheapest-path table to find the best route.',
    },
  ],

  interview: [
    {
      id: 'grid-paths-why-add',
      level: 'beginner',
      type: 'concept',
      question: 'Why is the number of paths to a place the number to the place above plus the number to the place on its left?',
      expects: 'Every path ends with one step, from above or from the left, never both. So the paths to (r, c) split into two groups with no overlap, each counted by its neighbour. A blocked place has 0, and the start has 1.',
      approach: 'Look at the last step of any path into the place.',
      steps: [
        'The last step into (r, c) is a step down from (r − 1, c) or a step right from (r, c − 1).',
        'Each path to (r, c) is a path to one of those plus that step, and no path is in both groups.',
        'So ways[r][c] = ways[r − 1][c] + ways[r][c − 1].',
      ],
      why: 'Splitting by the last step counts every path once, which is what makes adding the two neighbours exact.',
      alternatives: ['Without blocked places, count the orders of R − 1 downs and C − 1 rights: R + C − 2 choose R − 1.'],
      hints: ['Where could the last step have come from?', 'Can a path come from both neighbours at once?'],
      followUps: ['What changes if diagonal steps down and right are allowed too?'],
    },
    {
      id: 'grid-paths-one-row',
      level: 'intermediate',
      type: 'coding',
      question:
        'Count the paths from the top-left place to the bottom-right one through a map of 0s (open) and 1s (blocked), moving right or down, keeping only one row. Write it as a function `countPaths(grid)`.',
      expects: 'One list ways of C numbers. For each row, for each column from left to right: 0 if blocked, otherwise ways[c] + ways[c − 1] (the old ways[c] is the place above). O(R × C) time, O(C) memory.',
      approach: 'Notice that when ways[c] is updated, it still holds the place above, and ways[c − 1] already holds the new place to the left.',
      steps: [
        'Start ways with 1 at column 0 (if the start is open) and 0 elsewhere, as if a row above held them.',
        'For each row, for c from 0: if blocked, ways[c] = 0; else if c > 0, ways[c] = ways[c] + ways[c − 1].',
        'After the last row, ways[C − 1] is the answer.',
      ],
      code: {
        javascript: `function countPaths(grid) {
  const ways = []
  for (let c = 0; c < grid[0].length; c++) {
    ways.push(0)
  }
  ways[0] = 1
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1) {
        ways[c] = 0
      } else if (c > 0) {
        ways[c] = ways[c] + ways[c - 1]
      }
    }
  }
  return ways[grid[0].length - 1]
}

console.log(countPaths([[0, 0, 0], [0, 1, 0], [0, 0, 0]]))
`,
      },
      why: 'Going left to right, the place to the left is already the new row and the place itself is still the old row, which is exactly what the rule reads.',
      complexity: { time: 'O(R × C).', space: 'O(C): one row.' },
      alternatives: ['Keep the full table: same time, O(R × C) memory, and the paths can be walked back.'],
      hints: ['Before updating ways[c], what does it hold?', 'What should the start hold, and what if it is blocked?'],
      run: {
        kind: 'function',
        functionName: 'countPaths',
        starter: {
          javascript: `function countPaths(grid) {
  // Return the number of paths from the top-left place to the bottom-right one, moving right or down
  return 0
}
`,
        },
        tests: [
          { args: [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], returns: 2 },
          { args: [[[0]]], returns: 1 },
          { args: [[[1]]], returns: 0 },
          { args: [[[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]], returns: 10 },
          { args: [[[0, 1], [1, 0]]], returns: 0 },
          { args: [[[0, 0, 0], [1, 1, 0], [0, 0, 0]]], returns: 1 },
        ],
      },
      followUps: ['Why must this loop go left to right, when the one-row knapsack went right to left?'],
    },
    {
      id: 'grid-paths-pascal',
      level: 'intermediate',
      type: 'output',
      question: 'This fills the table of an open map of 3 rows and 4 columns, one row at a time. What does it print?',
      snippet: {
        javascript: `let row = [1, 1, 1, 1]
console.log(row.join(' '))
for (let r = 1; r < 3; r++) {
  for (let c = 1; c < 4; c++) {
    row[c] = row[c] + row[c - 1]
  }
  console.log(row.join(' '))
}
`,
      },
      expects: 'It prints 1 1 1 1, then 1 2 3 4, then 1 3 6 10. The last number, 10, is the number of paths, 5 choose 2: choose which 2 of the 5 steps are downs.',
      approach: 'Each new place is the old value above plus the new value to its left.',
      steps: ['Row 0 is all 1s.', 'Row 1: 1, 1 + 1 = 2, 1 + 2 = 3, 1 + 3 = 4.', 'Row 2: 1, 2 + 1 = 3, 3 + 3 = 6, 4 + 6 = 10.'],
      why: 'These are the numbers of Pascal’s triangle, because each is the sum of two neighbours, exactly as each binomial number is.',
      alternatives: [],
      hints: ['Row 0 is printed once before the loop starts.', 'When row[c] is updated, row[c − 1] already belongs to the new row.'],
      followUps: ['What would the next row be?'],
    },
    {
      id: 'grid-paths-square',
      level: 'intermediate',
      type: 'complexity',
      question:
        'This counts the paths through an open map of n rows and n columns, moving right or down, keeping one row. How do its time and its memory grow with n, the length of one side?',
      snippet: {
        javascript: `function openPaths(n) {
  const row = []
  for (let c = 0; c < n; c++) {
    row.push(1)
  }
  for (let r = 1; r < n; r++) {
    for (let c = 1; c < n; c++) {
      row[c] = row[c] + row[c - 1]
    }
  }
  return row[n - 1]
}

console.log(openPaths(4))
`,
      },
      expects:
        'O(n²) time: n − 1 rows of n − 1 additions each, plus n steps to start the row. O(n) memory: one row of n counts. A good answer notices that the lesson calls the same work linear, because it measures by the number of places, n × n, while this question measures by the side.',
      approach: 'Count how many times the line inside both loops runs, then count what is kept at the fullest moment.',
      steps: [
        'Starting the row takes n steps.',
        'The outer loop runs n − 1 times, and the inner loop n − 1 times for each: (n − 1) × (n − 1) additions.',
        'That is about n², so the time is O(n²): doubling the side makes four times the work.',
        'Only `row` grows with n: n counts, O(n) memory, however many rows are filled.',
      ],
      why: 'Every place of the map but the first row and column is filled once with one addition, and there are about n × n places. Keeping one row means memory follows the width only.',
      complexity: {
        time: 'O(n²) for an n by n map: one addition per place.',
        space: 'O(n): one row.',
      },
      answer: { time: 'quadratic', space: 'linear' },
      alternatives: [
        'On an open map the count is the binomial number 2n − 2 choose n − 1, which a loop of n − 1 multiplications and divisions works out: O(n) time and O(1) memory. It cannot cope with blocked places.',
        'The full table gives the same O(n²) time with O(n²) memory, and lets you walk a path back.',
      ],
      hints: [
        'How many times does the line inside both loops run?',
        'n − 1 rows of n − 1 additions: what is that, roughly, for a big n?',
        'For the memory, ask which array grows with n, and how long it gets.',
      ],
      followUps: ['What does this program print?', 'How would the time grow if the map had n rows and only 3 columns?'],
    },
  ],

  exercises: [
    {
      id: 'grid-paths-count',
      title: 'Count the paths',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countPaths',
      prompt: ['Write `countPaths(grid)`. `grid` is a list of rows of 0s (open) and 1s (blocked). Moving only right or down, return how many paths lead from the top left place to the bottom right place. If either of them is blocked, there are none.'],
      examples: [
        { input: 'countPaths([[0, 0, 0], [0, 1, 0], [0, 0, 0]])', output: '2' },
        { input: 'countPaths([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])', output: '10' },
      ],
      constraints: ['From 1 to 12 rows and 1 to 12 columns, every row the same length.'],
      starter: {
        javascript: `function countPaths(grid) {
  // Your code here
  return 1
}
`,
      },
      tests: [
        { args: [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], returns: 2 },
        { args: [[[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]], returns: 10 },
        { args: [[[0, 0, 0, 0, 0]]], returns: 1 },
        { args: [[[0, 0, 1], [0, 1, 0], [1, 0, 0]]], returns: 0 },
        { args: [[[1, 0], [0, 0]]], returns: 0 },
        { args: [[[0]]], returns: 1 },
      ],
      hints: [
        'Every path into a place comes from the place above or the place to its left.',
        'Fill a table row by row: 0 for blocked, 1 for an open start, otherwise above + left where they exist.',
        'Check for a block before checking for the start.',
      ],
      solutions: [
        {
          title: 'The table',
          code: {
            javascript: `function countPaths(grid) {
  const ways = []
  for (let r = 0; r < grid.length; r++) {
    ways.push([])
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1) {
        ways[r].push(0)
      } else if (r === 0 && c === 0) {
        ways[r].push(1)
      } else {
        let total = 0
        if (r > 0) {
          total = total + ways[r - 1][c]
        }
        if (c > 0) {
          total = total + ways[r][c - 1]
        }
        ways[r].push(total)
      }
    }
  }
  return ways[grid.length - 1][grid[0].length - 1]
}
`,
          },
          explanation: 'Row by row, both neighbours are ready when a place is filled. Blocked places hold 0, which also covers a blocked start or end.',
          complexity: { time: 'O(R × C).', space: 'O(R × C).' },
        },
        {
          title: 'The recursion, with a memo',
          code: {
            javascript: `function countPaths(grid) {
  const memo = new Map()
  function ways(r, c) {
    if (grid[r][c] === 1) {
      return 0
    }
    if (r === 0 && c === 0) {
      return 1
    }
    const key = r + ',' + c
    if (memo.has(key)) {
      return memo.get(key)
    }
    let total = 0
    if (r > 0) {
      total = total + ways(r - 1, c)
    }
    if (c > 0) {
      total = total + ways(r, c - 1)
    }
    memo.set(key, total)
    return total
  }
  return ways(grid.length - 1, grid[0].length - 1)
}
`,
          },
          explanation: 'The same rule from the corner backwards. Each place is worked out once; without the memo, an open 12 by 12 map would make hundreds of thousands of calls.',
          complexity: { time: 'O(R × C).', space: 'O(R × C) for the memo, plus up to R + C waiting calls.' },
        },
      ],
    },
    {
      id: 'grid-paths-cheapest',
      title: 'The cheapest path',
      level: 'intermediate',
      kind: 'function',
      functionName: 'cheapestPath',
      prompt: ['Write `cheapestPath(costs)`. Every place of the map has a cost of 0 or more. Moving only right or down from the top left to the bottom right, return the smallest total of the costs of the places on the path, both corners included.'],
      examples: [
        { input: 'cheapestPath([[1, 3, 1], [1, 5, 1], [4, 2, 1]])', output: '7', note: '1, 3, 1, 1, 1.' },
        { input: 'cheapestPath([[5]])', output: '5' },
      ],
      constraints: ['From 1 to 12 rows and 1 to 12 columns; costs are whole numbers from 0 to 99.'],
      starter: {
        javascript: `function cheapestPath(costs) {
  // Your code here
  return costs[0][0]
}
`,
      },
      tests: [
        { args: [[[1, 3, 1], [1, 5, 1], [4, 2, 1]]], returns: 7 },
        { args: [[[5]]], returns: 5 },
        { args: [[[1, 2, 3]]], returns: 6 },
        { args: [[[1], [2], [3]]], returns: 6 },
        { args: [[[1, 9], [1, 1]]], returns: 3 },
        { args: [[[0, 0, 0], [0, 9, 0], [0, 0, 0]]], returns: 0 },
      ],
      hints: [
        'The cheapest path to a place ends with a step from above or from the left.',
        'best[r][c] = costs[r][c] + the smaller of best[r − 1][c] and best[r][c − 1], using only neighbours that exist.',
        'Start best[0][0] at costs[0][0].',
      ],
      solutions: [
        {
          title: 'The table',
          code: {
            javascript: `function cheapestPath(costs) {
  const best = []
  for (let r = 0; r < costs.length; r++) {
    best.push([])
    for (let c = 0; c < costs[0].length; c++) {
      let before = Infinity
      if (r === 0 && c === 0) {
        before = 0
      }
      if (r > 0) {
        before = Math.min(before, best[r - 1][c])
      }
      if (c > 0) {
        before = Math.min(before, best[r][c - 1])
      }
      best[r].push(costs[r][c] + before)
    }
  }
  return best[costs.length - 1][costs[0].length - 1]
}
`,
          },
          explanation: 'The counting table with the smaller of two instead of the sum, plus the place’s own cost. Infinity stands for "no neighbour here", so it never wins a comparison; the start has nothing before it.',
          complexity: { time: 'O(R × C).', space: 'O(R × C).' },
        },
        {
          title: 'The slow way: try both moves',
          code: {
            javascript: `function cheapestPath(costs) {
  function cheapest(r, c) {
    if (r === 0 && c === 0) {
      return costs[0][0]
    }
    let before = Infinity
    if (r > 0) {
      before = Math.min(before, cheapest(r - 1, c))
    }
    if (c > 0) {
      before = Math.min(before, cheapest(r, c - 1))
    }
    return costs[r][c] + before
  }
  return cheapest(costs.length - 1, costs[0].length - 1)
}
`,
          },
          explanation: 'Tries every path backwards from the corner. Right, and fine for small maps, but it makes as many calls as there are paths, which grows very fast: add a memo, or use the table, for big maps.',
          complexity: { time: 'O(number of paths): up to R + C − 2 choose R − 1 on an open map.', space: 'O(R + C) for the waiting calls.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'grid-paths',
    input: {
      grid: [
        [0, 0, 0],
        [0, 1, 0],
        [0, 0, 0],
      ],
    },
    intro: 'The lesson’s 3 by 3 map with the middle blocked. Watch the top row and the left column read only one neighbour, the blocked place stay at 0, and the corner add up the ways around the block.',
  },

  experiment: {
    visualizer: 'grid-paths',
    intro: 'Change the map and fill the table again. Before each run, predict the number in the bottom right place.',
    tasks: [
      'Press "No blocked place". Predict the count with the formula, 5 choose 2, then check, and compare the table with Pascal’s triangle.',
      'Press "A single row". Predict every number in the table before you run it.',
      'Press "No way through". Predict which places end up 0, then check.',
      'In the example, also block the place at row 0, column 2. Predict the new count, then check.',
    ],
  },

  quiz: [
    {
      id: 'grid-paths-quiz-reads',
      type: 'choice',
      question: 'Moving only right or down, which places does ways[r][c] read?',
      options: [
        { text: 'The place above and the place to its left.', correct: true, why: 'Every path into (r, c) arrives with a step down from above or a step right from the left.' },
        { text: 'The place below and the place to its right.', why: 'Those come after (r, c) on any path, so they cannot be how a path arrives.' },
        { text: 'All four neighbours.', why: 'Paths never move up or left, so only two neighbours can lead into a place.' },
        { text: 'The place up and to the left.', why: 'A diagonal step is not allowed. That place is reached in two steps, through one of the two real neighbours.' },
      ],
    },
    {
      id: 'grid-paths-quiz-table',
      type: 'output',
      question: 'This prints the table for an open map of 2 rows and 3 columns. What does it print?',
      code: {
        javascript: `const ways = []
for (let r = 0; r < 2; r++) {
  ways.push([])
  for (let c = 0; c < 3; c++) {
    if (r === 0 || c === 0) {
      ways[r].push(1)
    } else {
      ways[r].push(ways[r - 1][c] + ways[r][c - 1])
    }
  }
  console.log(ways[r].join(' '))
}
`,
      },
      answer: ['1 1 1', '1 2 3'],
      why: 'The top row and the left column have one way each. Row 1: 1 + 1 = 2, then 1 + 2 = 3. A 2 by 3 map has 3 choose 1 = 3 paths.',
    },
    {
      id: 'grid-paths-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap so that the place above is read, and the program prints 2.',
      code: {
        javascript: `const grid = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]
const ways = []
for (let r = 0; r < 3; r++) {
  ways.push([])
  for (let c = 0; c < 3; c++) {
    if (grid[r][c] === 1) {
      ways[r].push(0)
    } else if (r === 0 && c === 0) {
      ways[r].push(1)
    } else {
      let total = 0
      if (r > 0) {
        total = total + ways[r - 1][___]
      }
      if (c > 0) {
        total = total + ways[r][c - 1]
      }
      ways[r].push(total)
    }
  }
}
console.log(ways[2][2])
`,
      },
      answers: ['c'],
      prints: ['2'],
      why: 'The place above is in the row before, r − 1, and the same column, c.',
    },
    {
      id: 'grid-paths-quiz-blocked',
      type: 'bug',
      question: 'With the middle blocked there are 2 paths, so this should print 2. It prints 4. Which line is wrong?',
      code: {
        javascript: `const grid = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]
const ways = []
for (let r = 0; r < 3; r++) {
  ways.push([])
  for (let c = 0; c < 3; c++) {
    if (grid[r][c] === 1) {
      ways[r].push(1)
    } else if (r === 0 && c === 0) {
      ways[r].push(1)
    } else {
      let total = 0
      if (r > 0) {
        total = total + ways[r - 1][c]
      }
      if (c > 0) {
        total = total + ways[r][c - 1]
      }
      ways[r].push(total)
    }
  }
}
console.log(ways[2][2])
`,
      },
      line: 7,
      fixed: {
        javascript: `const grid = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]
const ways = []
for (let r = 0; r < 3; r++) {
  ways.push([])
  for (let c = 0; c < 3; c++) {
    if (grid[r][c] === 1) {
      ways[r].push(0)
    } else if (r === 0 && c === 0) {
      ways[r].push(1)
    } else {
      let total = 0
      if (r > 0) {
        total = total + ways[r - 1][c]
      }
      if (c > 0) {
        total = total + ways[r][c - 1]
      }
      ways[r].push(total)
    }
  }
}
console.log(ways[2][2])
`,
      },
      fixedPrints: ['2'],
      why: 'A blocked place must have 0 ways, so that no path goes through it. Giving it 1 lets paths through the middle, as if it were a second start.',
    },
    {
      id: 'grid-paths-quiz-fill',
      type: 'order',
      question: 'Put the steps of filling one place of the table in order.',
      steps: [
        'If the place is blocked, write 0 and stop.',
        'If it is the start, write 1 and stop.',
        'Otherwise start a total at 0.',
        'Add the place above, if there is a row above.',
        'Add the place to the left, if there is a column to the left, and write the total.',
      ],
      why: 'The block check comes first, so a blocked start gets 0; then the start; then the two neighbours, each only if it exists.',
    },
    {
      id: 'grid-paths-quiz-open',
      type: 'choice',
      question: 'An open map has 3 rows and 3 columns. How many lattice paths lead from the top left to the bottom right, moving right or down?',
      options: [
        { text: '6', correct: true, why: 'Each path is 2 downs and 2 rights in some order: 4 choose 2, which is 6.' },
        { text: '9', why: 'That is the number of places, not of paths.' },
        { text: '4', why: 'That is the number of steps in each path: 2 down and 2 right.' },
        { text: '2', why: 'That is the count with the middle blocked. Open, the paths through the middle count too.' },
      ],
    },
  ],

  takeaways: [
    'A lattice path moves step by step across a grid, here only right or down.',
    'ways[r][c] = ways[r − 1][c] + ways[r][c − 1]: the start has 1, a blocked place 0, and the edges read only one neighbour.',
    'The table fills R × C places, O(R × C); the slow recursion makes as many calls as there are paths.',
    'Without blocks the count is the binomial number “R + C − 2 choose R − 1”, and the table is Pascal’s triangle.',
    'With costs instead of blocks, the smaller of the two neighbours plus the place’s cost gives the cheapest path.',
  ],

  related: [
    { lesson: 'climbing-stairs', why: 'The same adding of two earlier answers, on a line instead of a grid.' },
    { lesson: 'grid-traversal', why: 'Grids as graphs, where moves in all four directions can loop.' },
    { lesson: 'edit-distance', why: 'Another table read from above and from the left.' },
    { lesson: 'two-dimensional-arrays', why: 'Rows and columns, the shape of the table.' },
  ],
}
