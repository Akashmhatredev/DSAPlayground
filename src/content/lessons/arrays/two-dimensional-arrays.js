// Lesson 6 of "Arrays". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'two-dimensional-arrays',
  module: 'arrays',
  title: 'Grids: arrays of arrays',
  summary:
    'An array whose elements are themselves arrays makes a grid, where every value has two numbers: the row it is in and its place along that row.',

  terms: [
    {
      term: 'two-dimensional array',
      meaning: 'An array whose elements are arrays of the same length, so that its values form rows and columns, like a grid.',
    },
    { term: 'row index', meaning: 'In a two-dimensional array, the first index: which row a value is in.' },
    { term: 'column index', meaning: 'In a two-dimensional array, the second index: how far along its row a value is.' },
  ],

  intro: [
    'Some information does not fit in a single row. The seats of a cinema come in rows. A chessboard has eight rows of eight squares. A picture is rows of coloured dots. A spreadsheet is rows and columns.',
    'You could squeeze any of these into one long array, but you would lose the shape: which seats are next to each other, which squares are in the same column.',
    'This lesson shows how to keep the shape: an array of arrays. It needs nothing new except a second pair of square brackets, and a loop inside a loop.',
  ],

  why: [
    'Many problems are about neighbours in two directions. A game needs to know what is above a piece as well as beside it. A booking system needs to find two free seats next to each other in the same row.',
    'With the values kept as a grid, those questions become simple sums on two numbers: the row above is one less, the seat beside is one more. With one long array, every question needs awkward arithmetic to work out where a row begins.',
  ],

  analogy: [
    'Think of a wall of lockers in a changing room: several rows of lockers, one above another.',
    {
      type: 'list',
      items: [
        '**Each row** is an ordinary row of lockers, like the arrays so far, numbered from 0.',
        '**The rows themselves** are numbered too, from the top, starting at 0.',
        '**To find one locker** you need two numbers: which row, then how far along it.',
      ],
    },
    'Locker “row 2, place 3” means: go down to the third row, then along to the fourth locker in it. The order matters. Row first, then place along the row.',
  ],

  beginner: [
    'An array can hold any value as an element, including another array. An array of arrays, all the same length, is a **two-dimensional array**. Written out, each inner array is one row:',
    {
      type: 'code',
      code: {
        javascript: `const grid = [
  [1, 2, 3],
  [4, 5, 6],
]

console.log(grid[1])
console.log(grid[1][2])
console.log(grid.length)
console.log(grid[0].length)
`,
      },
      caption: 'Prints [4, 5, 6], then 6, then 2, then 3.',
    },
    '`grid[1]` is the element at index 1 of the outer array: the whole second row, `[4, 5, 6]`. Adding a second index picks one value from that row: `grid[1][2]` is 6.',
    'The first index says which row. It is the **row index**. The second says how far along the row. It is the **column index**: all the values with the same column index line up in a column. So `grid[row][column]`, always in that order.',
    '`grid.length` is the number of rows, 2. `grid[0].length` is the length of the first row, which is the number of columns, 3.',
    'To visit every value, use a loop inside a loop. The outer loop picks a row; the inner loop goes along it:',
    {
      type: 'code',
      code: {
        javascript: `const grid = [
  [1, 2, 3],
  [4, 5, 6],
]
let total = 0

for (let row = 0; row < grid.length; row++) {
  for (let column = 0; column < grid[row].length; column++) {
    total = total + grid[row][column]
  }
}

console.log(total)
`,
      },
      caption: 'Prints 21.',
    },
  ],

  technical: [
    'Reading or changing one value is two index steps: one to find the row, one to find the value in it. That is still a fixed amount of work, O(1), however big the grid is.',
    'Visiting every value takes one visit per value. A grid of r rows and c columns has r × c values, so a full visit is O(r × c). For a square grid of n rows and n columns that is O(n²), which is why a nested loop over a grid is quadratic.',
    'The loops can go the other way round: an outer loop over the columns and an inner loop over the rows visits the values column by column. It is the same number of visits. Only the order changes, and the order decides what you can work out as you go, such as a total for each row or for each column.',
    'The neighbours of the value at `grid[r][c]` are easy to name: above is `grid[r - 1][c]`, below is `grid[r + 1][c]`, left is `grid[r][c - 1]` and right is `grid[r][c + 1]`. At the edges some of those are out of range, so check before using them.',
    'To make an empty grid, build it row by row. Each row must be a new array of its own:',
    {
      type: 'code',
      code: {
        javascript: `const rows = 2
const columns = 3
const grid = []

for (let row = 0; row < rows; row++) {
  const line = []
  for (let column = 0; column < columns; column++) {
    line.push(0)
  }
  grid.push(line)
}

grid[0][1] = 7
console.log(grid)
`,
      },
      caption: 'Prints [[0, 7, 0], [0, 0, 0]].',
    },
    'JavaScript does not insist that every row is the same length. An array of arrays of different lengths is allowed, but it is no longer a grid, and code that assumes it is will read out of range.',
  ],

  figures: [
    {
      figure: 'grid-index',
      caption:
        'A grid of 3 rows and 4 columns. The highlighted value is grid[1][2]: row 1, then column 2. Every value in the same column has the same column index.',
    },
  ],

  walkthrough: {
    intro: 'Counting the free seats in each row of a small cinema. Each row is an array of seats: 0 for free, 1 for taken.',
    code: {
      javascript: `const seats = [
  [1, 0, 0, 1],
  [0, 0, 0, 0],
  [1, 1, 0, 1],
]

for (let row = 0; row < seats.length; row++) {
  let free = 0
  for (let column = 0; column < seats[row].length; column++) {
    if (seats[row][column] === 0) {
      free = free + 1
    }
  }
  console.log(free)
}
`,
    },
    steps: [
      { lines: [1], text: 'A two-dimensional array: the cinema, as an array of rows.' },
      { lines: [2, 4], text: 'Three rows of four seats. Row 0 has two seats taken, row 1 is empty, row 2 has three taken.' },
      { lines: [7], text: 'The outer loop picks each row in turn: row index 0, 1, then 2.' },
      { lines: [8], text: 'A count of free seats, starting again at 0 for every row.' },
      { lines: [9], text: 'The inner loop goes along the row, column index 0 to 3.' },
      { lines: [10, 12], text: 'If the seat at this row and column is free, add 1 to the count.' },
      { lines: [14], text: 'After the inner loop has gone along the whole row, print its count: 2, then 4, then 1.' },
    ],
    output: ['2', '4', '1'],
  },

  complexity: {
    time: {
      summary: 'One visit to every seat: rows × columns visits, which grows like n² for a square grid.',
      best: 'There is no lucky cinema: every seat is checked, whatever is booked.',
      average: 'rows × columns visits. Three rows of four is 12 visits.',
      worst: 'The same rows × columns visits. For n rows of n seats, n × n.',
      growth: { best: 'quadratic', average: 'quadratic', worst: 'quadratic' },
      why: [
        'For each of the r rows, the inner loop visits all c seats in it: r × c visits in all.',
        'A square grid of side n has n × n values, so visiting them all is quadratic in n. Doubling the side quadruples the work, because the number of values quadruples.',
        'Measured against the number of values, it is one visit each: the grid is simply big.',
      ],
    },
    space: {
      summary: 'Two counters and one total. The grid itself takes rows × columns places.',
      growth: 'constant',
      why: ['The loops reuse the same few variables on every visit, and nothing new is built while counting, so the extra memory does not grow with the grid.'],
    },
  },

  prosCons: {
    pros: [
      'The shape of the information is kept: rows stay rows and columns stay columns.',
      'Any value is found in one step from two indexes.',
      'Neighbours in four directions are one index away.',
    ],
    cons: [
      'Visiting everything takes rows × columns steps, which grows fast.',
      'It is easy to swap the two indexes and read the wrong value.',
      'JavaScript allows rows of different lengths, which breaks code that assumes a grid.',
    ],
  },

  mistakes: [
    {
      title: 'Swapping the row and the column',
      text: '`grid[row][column]` is row first. Writing `grid[column][row]` reads a different value, or goes out of range when the grid is not square.',
      wrong: {
        javascript: `const grid = [
  [1, 2, 3],
  [4, 5, 6],
]
const row = 1
const column = 0

console.log(grid[column][row])
`,
      },
      right: {
        javascript: `const grid = [
  [1, 2, 3],
  [4, 5, 6],
]
const row = 1
const column = 0

console.log(grid[row][column])
`,
      },
    },
    {
      title: 'Using the number of rows for the columns',
      text: 'The inner loop must run to the length of the row, `grid[row].length`, not to `grid.length`. They are equal only for a square grid.',
      wrong: {
        javascript: `const grid = [
  [1, 2, 3],
  [4, 5, 6],
]
let total = 0

for (let row = 0; row < grid.length; row++) {
  for (let column = 0; column < grid.length; column++) {
    total = total + grid[row][column]
  }
}

console.log(total)
`,
      },
      right: {
        javascript: `const grid = [
  [1, 2, 3],
  [4, 5, 6],
]
let total = 0

for (let row = 0; row < grid.length; row++) {
  for (let column = 0; column < grid[row].length; column++) {
    total = total + grid[row][column]
  }
}

console.log(total)
`,
      },
    },
    {
      title: 'Reusing one row for every row',
      text: 'Building a grid by pushing the same row array several times makes every row the same array. Changing one value then changes it in every row. Make a new array for each row inside the outer loop.',
    },
  ],

  applications: [
    { title: 'Board games', text: 'Noughts and crosses, chess and draughts keep their boards as grids, and check for lines along rows, columns and diagonals.' },
    { title: 'Pictures', text: 'A picture is a grid of dots, each with a colour. Filters such as blurring look at each dot and its neighbours.' },
    { title: 'Maps in games', text: 'Many games store their world as a grid of squares: wall, floor, water. Moving a character changes its row or column by one.' },
    { title: 'Tables of data', text: 'A spreadsheet is a grid of cells, read row by row or column by column.' },
  ],

  interview: [
    {
      id: 'two-dimensional-arrays-cost',
      level: 'beginner',
      type: 'concept',
      question: 'What does it cost to read one value of a grid, and to visit every value?',
      expects: 'O(1) for one value, because it is two index steps; O(r × c) to visit all, which is O(n²) for an n by n grid. A strong answer adds that it is still one visit per value.',
      approach: 'Treat the two questions separately, and say what n means for a grid.',
      steps: [
        'One value: index the outer array to get the row, then index the row. Two steps: O(1).',
        'Every value: a nested loop visits r rows of c values: r × c visits.',
        'For a square grid of side n, that is n × n: O(n²).',
        'Measured against the number of values, it is linear: one visit each. The grid simply has n² values.',
      ],
      why: 'The size of a grid grows with both of its sides, so a full visit grows with their product.',
      alternatives: [],
      hints: ['How many values does a grid of 3 rows and 4 columns have?', 'What does n stand for here?'],
      followUps: ['How long does it take to sum one column?', 'How would you visit only the values on a diagonal?'],
    },
    {
      id: 'two-dimensional-arrays-column-sums',
      level: 'beginner',
      type: 'coding',
      question: 'Write a function that returns an array holding the total of each column of a grid.',
      expects: 'An outer loop over columns and an inner loop over rows, or one pass that adds each value into a totals array at its column index. O(r × c) time, O(c) extra memory for the answer.',
      approach: 'Decide which loop goes outside, then where each total is kept.',
      steps: [
        'The number of columns is the length of the first row.',
        'For each column index, start a total at 0.',
        'Go down every row, adding the value at that column index.',
        'Push the total onto the answer array.',
        'Return the answer: one total for each column.',
      ],
      code: {
        javascript: `function columnTotals(grid) {
  const totals = []
  for (let column = 0; column < grid[0].length; column++) {
    let total = 0
    for (let row = 0; row < grid.length; row++) {
      total = total + grid[row][column]
    }
    totals.push(total)
  }
  return totals
}

console.log(columnTotals([[1, 2, 3], [4, 5, 6]]))
`,
      },
      why: 'With columns in the outer loop, each total is finished before the next column starts.',
      complexity: { time: 'O(r × c): one visit per value.', space: 'O(c): one total per column.' },
      alternatives: ['Keep a totals array of zeros, then one row-by-row pass that adds `grid[row][column]` into `totals[column]`.'],
      hints: ['How many columns are there?', 'Which loop should be outside so that each column’s total is finished in one go?'],
      followUps: ['What if the grid could have no rows?', 'How would you find the row with the biggest total?'],
      run: {
        kind: 'function',
        functionName: 'columnTotals',
        starter: {
          javascript: `function columnTotals(grid) {
  // Return an array with the total of each column.
  return []
}
`,
        },
        tests: [
          { args: [[[1, 2, 3], [4, 5, 6]]], returns: [5, 7, 9] },
          { args: [[[7]]], returns: [7] },
          { args: [[[1, 2], [3, 4], [5, 6]]], returns: [9, 12] },
          { args: [[[-1, 0, 4]]], returns: [-1, 0, 4] },
        ],
      },
    },
    {
      id: 'two-dimensional-arrays-neighbours',
      level: 'intermediate',
      type: 'scenario',
      question: 'How would you count how many of the four neighbours of a square in a grid are walls, without reading outside the grid?',
      expects: 'The four neighbour positions as offsets of the row and column, each checked to be in range before it is read. O(1) per square.',
      approach: 'List the four positions, then the check each one needs.',
      steps: [
        'The neighbours of (r, c) are (r − 1, c), (r + 1, c), (r, c − 1) and (r, c + 1).',
        'For each, check that its row index is from 0 to the number of rows minus 1.',
        'And that its column index is from 0 to the length of that row minus 1.',
        'Only then read it, and add 1 if it is a wall.',
        'Four checks and at most four reads: O(1), however big the grid is.',
      ],
      why: 'Squares at the edges and corners have fewer than four neighbours; the checks skip the positions that do not exist.',
      complexity: { time: 'O(1) per square: four checks and at most four reads.', space: 'O(1): one count.' },
      alternatives: ['Keep the four offsets in an array, `[[-1, 0], [1, 0], [0, -1], [0, 1]]`, and loop over it, so the check is written once.'],
      hints: ['What are the row and column of the square above?', 'What is special about a square in the corner?'],
      followUps: ['How would you include the four diagonal neighbours?', 'What does it cost to do this for every square?'],
    },
    {
      id: 'two-dimensional-arrays-rotate',
      level: 'advanced',
      type: 'coding',
      question:
        'Turn a square grid a quarter turn clockwise, in place, using O(1) extra memory: the first row becomes the last column, the second row the column before it, and so on. Write it as a function `rotate(grid)` that returns the grid.',
      expects:
        'Two simple moves that together make the turn: swap every value across the diagonal from the top left to the bottom right, so that rows become columns, then turn each row round. Both are made of swaps, so the extra memory is one spare variable. O(n²) time for an n by n grid, which is one visit per value.',
      approach:
        'Work out on a 3 by 3 example where the value at row r, column c has to go. Then look for simpler moves that add up to that one.',
      steps: [
        'In a quarter turn clockwise, the value at row r, column c moves to row c, column n − 1 − r.',
        'Swapping across the diagonal moves the value at row r, column c to row c, column r. Each pair must be swapped once only, so only the values above the diagonal, where the column is bigger than the row, start a swap.',
        'Then turn each row round, with two indexes moving in from its ends. That moves column r to column n − 1 − r.',
        'Together the two moves take every value from row r, column c to row c, column n − 1 − r: the quarter turn.',
        'Every swap needs only one spare variable, so the extra memory is O(1).',
      ],
      code: {
        javascript: `function rotate(grid) {
  const n = grid.length

  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {
      const held = grid[r][c]
      grid[r][c] = grid[c][r]
      grid[c][r] = held
    }
  }

  for (const row of grid) {
    let left = 0
    let right = n - 1
    while (left < right) {
      const held = row[left]
      row[left] = row[right]
      row[right] = held
      left = left + 1
      right = right - 1
    }
  }

  return grid
}

console.log(rotate([[1, 2], [3, 4]]))
`,
      },
      why: 'Each move is a set of swaps, and a swap never loses a value. The diagonal swap turns rows into columns, and turning each row round puts the columns in the order a clockwise turn needs.',
      complexity: {
        time: 'O(n²) for an n by n grid: each value is moved at most twice, so the work is linear in the number of values.',
        space: 'O(1): one spare variable and a few indexes.',
      },
      alternatives: [
        'Build a new grid: row r of the answer is column r of the old grid, read from the bottom up. It is easier to get right, but it needs O(n²) extra memory.',
        'Move four values at a time, round each ring of the grid from the outside in. It is one move instead of two, but the index sums are easy to get wrong.',
      ],
      hints: [
        'On a 3 by 3 grid, where does the value in the top left corner end up? And the one in the top right corner?',
        'Can you get there in two simpler moves, each made only of swaps?',
        'Swap across the diagonal from the top left to the bottom right, then turn each row round.',
      ],
      followUps: ['How would you turn it anticlockwise instead?', 'What changes if the grid is not square?'],
      run: {
        kind: 'function',
        functionName: 'rotate',
        starter: {
          javascript: `function rotate(grid) {
  // Turn the square grid a quarter turn clockwise, in place, then return it.
  return grid
}
`,
        },
        tests: [
          { args: [[[1, 2], [3, 4]]], returns: [[3, 1], [4, 2]] },
          { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], returns: [[7, 4, 1], [8, 5, 2], [9, 6, 3]] },
          { args: [[[5]]], returns: [[5]] },
          { args: [[]], returns: [] },
          {
            args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]]],
            returns: [[13, 9, 5, 1], [14, 10, 6, 2], [15, 11, 7, 3], [16, 12, 8, 4]],
          },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'two-dimensional-arrays-row-totals',
      title: 'Total each row',
      level: 'beginner',
      kind: 'function',
      functionName: 'rowTotals',
      prompt: [
        'Write a function `rowTotals(grid)` that returns an array holding the total of each row of the grid, in order.',
        'The grid always has at least one row; a row may be empty.',
      ],
      examples: [
        { input: 'rowTotals([[1, 2, 3], [4, 5, 6]])', output: '[6, 15]' },
        { input: 'rowTotals([[7]])', output: '[7]' },
      ],
      constraints: ['Use a loop inside a loop.', 'An empty row has a total of 0.'],
      starter: {
        javascript: `function rowTotals(grid) {
  const totals = []
  return totals
}
`,
      },
      tests: [
        { args: [[[1, 2, 3], [4, 5, 6]]], returns: [6, 15] },
        { args: [[[7]]], returns: [7] },
        { args: [[[1, 1], [2, 2], [3, 3]]], returns: [2, 4, 6] },
        { args: [[[]]], returns: [0] },
        { args: [[[0, 0, 0], [9, 0, 1]]], returns: [0, 10] },
      ],
      hints: ['Start a new total at 0 for every row.', 'After the inner loop, push the row’s total onto the answer.'],
      solutions: [
        {
          title: 'One total per row',
          code: {
            javascript: `function rowTotals(grid) {
  const totals = []
  for (let row = 0; row < grid.length; row++) {
    let total = 0
    for (let column = 0; column < grid[row].length; column++) {
      total = total + grid[row][column]
    }
    totals.push(total)
  }
  return totals
}
`,
          },
          explanation:
            'The outer loop picks a row, the inner loop adds up the values along it, and the total is pushed once the row is finished. Using `grid[row].length` for the inner loop means rows of any length work, including an empty one, which gives 0.',
          complexity: { time: 'O(r × c): one visit per value.', space: 'O(r): one total per row.' },
        },
      ],
    },
    {
      id: 'two-dimensional-arrays-count',
      title: 'How many of them?',
      level: 'beginner',
      kind: 'function',
      functionName: 'countInGrid',
      prompt: ['Write a function `countInGrid(grid, value)` that returns how many times `value` appears anywhere in the grid.'],
      examples: [
        { input: 'countInGrid([[1, 0, 1], [0, 1, 1]], 1)', output: '4' },
        { input: 'countInGrid([[1, 0], [0, 1]], 5)', output: '0' },
      ],
      constraints: ['Visit every value once.'],
      starter: {
        javascript: `function countInGrid(grid, value) {
  let count = 0
  return count
}
`,
      },
      tests: [
        { args: [[[1, 0, 1], [0, 1, 1]], 1], returns: 4 },
        { args: [[[1, 0], [0, 1]], 5], returns: 0 },
        { args: [[[7]], 7], returns: 1 },
        { args: [[[2, 2], [2, 2]], 2], returns: 4 },
      ],
      hints: ['A nested loop visits every value.', 'Add 1 to the count when the value matches.'],
      solutions: [
        {
          title: 'Visit everything, count the matches',
          code: {
            javascript: `function countInGrid(grid, value) {
  let count = 0
  for (const line of grid) {
    for (const item of line) {
      if (item === value) {
        count = count + 1
      }
    }
  }
  return count
}
`,
          },
          explanation:
            'The positions are not needed, only the values, so two `for...of` loops are enough: the outer one hands over each row, the inner one each value in it. Every value is looked at once.',
          complexity: { time: 'O(r × c).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'grid-walk',
    input: { grid: [[1, 2, 3], [4, 5, 6]], job: 'rows' },
    intro:
      'Adding up each row of a grid with two rows. Watch the outer loop pick a row, then the inner loop go along it, value by value.',
  },

  experiment: {
    visualizer: 'grid-walk',
    intro: 'Type a grid, with a slash between the rows, and add up each row or each column. The two loops swap places.',
    tasks: [
      'Add up the example by rows, then by columns. Do both make the same number of visits?',
      'Make a grid of one row. How many times does the outer loop run when adding up by rows? And by columns?',
      'Make a grid of 4 rows and 5 columns. How many visits does a full walk take?',
      'Type rows of different lengths. What does the editor say, and why?',
    ],
  },

  quiz: [
    {
      id: 'two-dimensional-arrays-quiz-read',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const grid = [
  [5, 8, 1],
  [3, 9, 4],
]

console.log(grid[0][2])
console.log(grid[1][0])
`,
      },
      answer: ['1', '3'],
      why: '`grid[0][2]` is row 0, column 2: the last value of the first row, 1. `grid[1][0]` is row 1, column 0: the first value of the second row, 3.',
    },
    {
      id: 'two-dimensional-arrays-quiz-size',
      type: 'choice',
      question: 'A grid has 10 rows and 10 columns. A nested loop visits every value. How many visits is that?',
      options: [
        { text: '100', correct: true, why: 'Each of the 10 rows has 10 values: 10 × 10 = 100 visits.' },
        { text: '20', why: 'That adds the rows and columns. The inner loop runs all the way along every row: multiply them.' },
        { text: '10', why: 'That is the number of rows. Each row has 10 values to visit.' },
        { text: '1', why: 'Reading one value is one step, but visiting all of them takes one step each.' },
      ],
    },
    {
      id: 'two-dimensional-arrays-quiz-inner',
      type: 'bug',
      question: 'This program should add up every value in the grid and print 21. It prints 12. Which line is wrong?',
      code: {
        javascript: `const grid = [
  [1, 2, 3],
  [4, 5, 6],
]
let total = 0

for (let row = 0; row < grid.length; row++) {
  for (let column = 0; column < grid.length; column++) {
    total = total + grid[row][column]
  }
}

console.log(total)
`,
      },
      line: 8,
      fixed: {
        javascript: `const grid = [
  [1, 2, 3],
  [4, 5, 6],
]
let total = 0

for (let row = 0; row < grid.length; row++) {
  for (let column = 0; column < grid[row].length; column++) {
    total = total + grid[row][column]
  }
}

console.log(total)
`,
      },
      fixedPrints: ['21'],
      why: '`grid.length` is the number of rows, 2, so the inner loop only reaches columns 0 and 1 and misses the 3 and the 6. It must run to the length of the row, 3.',
    },
    {
      id: 'two-dimensional-arrays-quiz-columns',
      type: 'blank',
      question: 'Fill in the blank so that the program prints the number of columns.',
      code: {
        javascript: `const grid = [
  [1, 2, 3, 4],
  [5, 6, 7, 8],
]

console.log(grid[0].___)
`,
      },
      answers: ['length'],
      prints: ['4'],
      why: '`grid[0]` is the first row, an ordinary array. Its length is the number of values in a row, which is the number of columns.',
    },
    {
      id: 'two-dimensional-arrays-quiz-steps',
      type: 'order',
      question: 'Put the steps of reading grid[2][1] into the right order.',
      steps: [
        'Take the outer array, grid.',
        'Read the element at index 2: the third row.',
        'In that row, read the element at index 1.',
      ],
      why: 'The first index picks the row from the outer array; the second index picks the value from that row.',
    },
  ],

  takeaways: [
    'A two-dimensional array is an array of arrays: each inner array is one row.',
    'grid[row][column]: the row index first, then the column index.',
    'grid.length is the number of rows; grid[0].length is the number of columns.',
    'Reading one value is O(1). Visiting every value takes rows × columns steps: O(n²) for an n by n grid.',
    'Build each row as a new array of its own.',
  ],

  related: [
    { module: 'strings', why: 'Text, kept as a row of characters.' },
    { lesson: 'analyzing-code', why: 'Reading the cost of a loop inside a loop.' },
    { module: 'graphs', why: 'Maps and grids where the question is how to get from one square to another.' },
  ],
}
