// Lesson 4 of "Advanced algorithm patterns". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'matrix-patterns',
  module: 'advanced-patterns',
  title: 'Matrix patterns: spirals and quarter turns',
  summary:
    'Three grid moves worth knowing by heart: reading in spiral order with four edges that move in, swapping rows with columns, and turning a quarter turn, each a matter of careful row and column arithmetic.',

  terms: [
    {
      term: 'spiral order',
      meaning: 'Reading a grid ring by ring from the outside in: along the top row, down the right column, back along the bottom row, up the left column, then the same again on the smaller grid inside.',
    },
    {
      term: 'transpose',
      meaning: 'To turn a grid’s rows into its columns: the value at row r, column c moves to row c, column r. A grid of 2 rows and 3 columns becomes one of 3 rows and 2 columns.',
    },
  ],

  intro: [
    'Many problems hand you a grid: a game board, a seating plan, a picture. You met grids as two-dimensional arrays, with a row index and a column index, and you have walked them row by row and searched them square by square. This lesson adds three grid moves that come up again and again: reading a grid from the outside in, swapping its rows with its columns, and turning it a quarter turn.',
    'None of them needs a clever idea. All of them need careful index arithmetic, and that is where the mistakes hide.',
  ],

  why: [
    'Pictures are grids, so turning a photo is turning a grid. Pieces in some games are small grids that turn. Tables of data often need their rows and columns swapped. And reading a grid in a spiral is a favourite interview question, because it is easy to describe and easy to get slightly wrong.',
    'The trouble is always the same kind: an index one too big, rows and columns swapped by accident, a number read twice, or code that works on a square grid and fails on one that is wider than it is tall. A short rule for each move keeps all of that under control.',
  ],

  analogy: [
    'Open a photo on a phone and tap edit. A row of tools appears: rotate, flip, crop. Each does one exact thing, and you pick the one the job needs.',
    'A photo is a grid of tiny squares of colour, in rows and columns. The rotate tool turns the whole grid a quarter turn: the left-hand column of the old picture becomes the top row of the new one, read from the bottom up. A picture that was wider than tall comes out taller than wide.',
    'The crop tool trims one edge at a time. Trim the top row, then the right-hand column, then the bottom row, then the left-hand column, and go round again. If you wrote down each strip as you cut it off, you would have read the whole photo from the outside in. The rows and columns are the same every time; half the skill is knowing which tool the job needs.',
  ],

  beginner: [
    'Reading a grid in **spiral order** means reading it ring by ring from the outside in: along the top row, down the right column, back along the bottom row, up the left column, then the same again on the smaller grid inside.',
    'Four numbers keep track of the part not read yet: `top` and `bottom` are its first and last rows, `left` and `right` its first and last columns. After a side is read, its edge moves in by one. Here is the 3 × 3 grid [[1, 2, 3], [4, 5, 6], [7, 8, 9]]:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Read the top row, 1 2 3. Row 0 is done, so top moves down to 1.',
        'Read the right column from top to bottom, 6 9. Column 2 is done, so right moves in to 1.',
        'Read the bottom row from right to left, 8 7. Row 2 is done, so bottom moves up to 1.',
        'Read the left column from bottom to top, 4. Column 0 is done, so left moves in to 1.',
        'The second ring is just 5. After it, top is below bottom, and the loop stops.',
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `function spiral(grid) {
  const out = []
  let top = 0
  let bottom = grid.length - 1
  let left = 0
  let right = grid[0].length - 1
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) {
      out.push(grid[top][c])
    }
    top++
    for (let r = top; r <= bottom; r++) {
      out.push(grid[r][right])
    }
    right--
    if (top <= bottom) {
      for (let c = right; c >= left; c--) {
        out.push(grid[bottom][c])
      }
      bottom--
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) {
        out.push(grid[r][left])
      }
      left++
    }
  }
  return out
}

console.log(spiral([[1, 2, 3], [4, 5, 6], [7, 8, 9]]).join(' '))
`,
      },
      caption: 'Prints 1 2 3 6 9 8 7 4 5.',
    },
    'The two `if` checks matter on grids that are not square. When only one row is left, reading the top row has used it up, so the bottom row must not be read again backwards. The same goes for a last single column.',
    'To **transpose** a grid is to turn its rows into its columns: the value at row r, column c moves to row c, column r. [[1, 2, 3], [4, 5, 6]], 2 rows of 3, transposes to [[1, 4], [2, 5], [3, 6]], 3 rows of 2. The values on the diagonal from the top-left corner stay where they are.',
    'A quarter turn clockwise is a transpose with each new row reversed. Turn the 3 × 3 grid and its rows become 7 4 1, 8 5 2 and 9 6 3: each is an old column, read from the bottom up. So new row c is old column c, read from the last row to the first:',
    {
      type: 'code',
      code: {
        javascript: `const grid = [[1, 2, 3], [4, 5, 6]]
const turned = []
for (let c = 0; c < grid[0].length; c++) {
  const row = []
  for (let r = grid.length - 1; r >= 0; r--) {
    row.push(grid[r][c])
  }
  turned.push(row)
}
for (const row of turned) {
  console.log(row.join(' '))
}
`,
      },
      caption: 'Prints 4 1, then 5 2, then 6 3.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the toolbox',
      text: 'Spiral order is the crop tool going round and round; the transpose and the quarter turn are the rotate tool. Each is a few lines of loops, and each has one rule to get right.',
    },
  ],

  technical: [
    'For a grid of R rows and C columns, here is where each move sends the value at row r, column c. Every move but the half turn swaps the shape.',
    {
      type: 'table',
      caption: 'Where each move sends the value at row r, column c',
      head: ['Move', 'New shape', 'The value goes to'],
      rows: [
        ['Transpose', 'C rows of R', 'row c, column r'],
        ['Quarter turn clockwise', 'C rows of R', 'row c, column R − 1 − r'],
        ['Quarter turn anticlockwise', 'C rows of R', 'row C − 1 − c, column r'],
        ['Half turn', 'R rows of C', 'row R − 1 − r, column C − 1 − c'],
      ],
    },
    'Each row of a JavaScript grid is its own array, so `grid.length` is the number of rows and `grid[0].length` the number of columns. Use the right one in each loop. On a square grid a mix-up goes unnoticed; on any other it misses values or reads past the end of a row, where JavaScript gives `undefined` instead of an error.',
    'A square grid can be turned without a second grid. Transpose it by swapping `grid[r][c]` with `grid[c][r]` for every column c after r, then reverse each row. The inner loop must start at c = r + 1: starting at 0 swaps every pair twice, which puts everything back. A grid that is not square cannot be turned where it is, because its shape changes: 2 rows of 3 become 3 rows of 2. It needs a new grid.',
    'Spiral details: an empty grid has no `grid[0]`, so check for that first. The loop runs while `top <= bottom` and `left <= right`, one ring per pass; a grid has about half as many rings as its shorter side. Without the two checks before the bottom row and the left column, a middle row or column left on its own is read twice: on 3 rows of 4, the 6 would come out again at the end.',
    'Turning anticlockwise is three turns clockwise, or a transpose with the order of the rows reversed. Flipping left to right reverses each row; flipping top to bottom reverses the order of the rows. Each of these moves reads every value once, so each costs O(R × C).',
    'A grid can also be kept row after row in one long list. Row r, column c is then at position r × C + c, and going back, r is `Math.floor(k / C)` and c is `k % C`. A browser keeps the pixels of a canvas picture this way, row after row, four numbers for each pixel.',
  ],

  figures: [
    {
      figure: 'spiral-turn',
      caption:
        'Left: the 3 × 3 grid read in spiral order, ring by ring, 1 2 3 6 9 8 7 4 5. Right: the same grid turned a quarter clockwise. Its left column, 1 4 7, read from the bottom up, is the new top row, 7 4 1.',
    },
  ],

  walkthrough: {
    intro: 'Turning a square grid a quarter clockwise without a second grid: transpose it where it is, then reverse each row. It prints the grid after each half of the job.',
    code: {
      javascript: `function show(label, grid) {
  const rows = []
  for (const row of grid) {
    rows.push(row.join(' '))
  }
  console.log(label + ': ' + rows.join(' / '))
}

const grid = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
const n = grid.length
for (let r = 0; r < n; r++) {
  for (let c = r + 1; c < n; c++) {
    const held = grid[r][c]
    grid[r][c] = grid[c][r]
    grid[c][r] = held
  }
}
show('transposed', grid)
for (const row of grid) {
  row.reverse()
}
show('turned', grid)
`,
    },
    steps: [
      { lines: [9, 10], text: 'A square grid of 3 rows and 3 columns, and its size, n = 3.' },
      { lines: [11, 12], text: 'Visit every pair of places above the diagonal: column c from r + 1 on. Each pair is visited once.' },
      { lines: [13, 15], text: 'Swap the two values, holding one aside so it is not overwritten. First 2 and 4 change places, then 3 and 7, then 6 and 8.' },
      { lines: [18], text: 'Show the grid: its rows are now the old columns.' },
      { lines: [1, 6], text: 'show joins each row with spaces, the rows with slashes, and prints them after the label.' },
      { lines: [19, 21], text: 'Reverse each row where it is: 1 4 7 becomes 7 4 1, and so on.' },
      { lines: [22], text: 'Show the turned grid: each old column, read from the bottom up, is now a row.' },
    ],
    output: ['transposed: 1 4 7 / 2 5 8 / 3 6 9', 'turned: 7 4 1 / 8 5 2 / 9 6 3'],
  },

  complexity: {
    time: {
      summary: 'O(R × C) for a grid of R rows and C columns: every value is read once. The badge means linear in the number of values, R × C.',
      best: 'There is no lucky grid: every one of the R × C values must be read or moved once.',
      average: 'Each value is read once, and copied or swapped once.',
      worst: 'The same: R × C reads, whatever the values and whatever the shape.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Spiral order puts each value into the output once and never looks at it again, because the edges move in past it.',
        'A transpose or a turn copies each value to exactly one new place.',
        'So the work grows in step with the number of values, R × C.',
      ],
    },
    space: {
      summary: 'O(R × C) for the new list or grid. Turning a square grid where it is needs only O(1).',
      growth: 'linear',
      why: [
        'Spiral order builds an output list holding every value once; a turn or transpose into a new grid holds every value once too.',
        'Turning a square grid in place keeps only `held` and the loop counters.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Each move reads every value once: O(R × C), as fast as reading the grid at all.',
      'The rules are short and can be checked on a 2 × 3 grid by hand.',
      'A square grid can be turned with no second grid.',
    ],
    cons: [
      'Off-by-one mistakes are easy: an edge moved too early, a loop that stops one short.',
      'A grid that is not square cannot be turned or transposed where it is.',
      'Code tested only on square grids can hide a rows-for-columns mix-up.',
    ],
  },

  mistakes: [
    {
      title: 'Using the number of rows for the columns too',
      text: 'On a square grid, `grid.length` and `grid[0].length` are the same, so using one for both goes unnoticed. On 2 rows of 3, the transpose below loses its last row.',
      wrong: {
        javascript: `const grid = [[1, 2, 3], [4, 5, 6]]
const transposed = []
for (let c = 0; c < grid.length; c++) {
  const row = []
  for (let r = 0; r < grid.length; r++) {
    row.push(grid[r][c])
  }
  transposed.push(row)
}
for (const row of transposed) {
  console.log(row.join(' '))
}
`,
      },
      right: {
        javascript: `const grid = [[1, 2, 3], [4, 5, 6]]
const transposed = []
for (let c = 0; c < grid[0].length; c++) {
  const row = []
  for (let r = 0; r < grid.length; r++) {
    row.push(grid[r][c])
  }
  transposed.push(row)
}
for (const row of transposed) {
  console.log(row.join(' '))
}
`,
      },
    },
    {
      title: 'Swapping every pair twice',
      text: 'Transposing a square grid in place with the inner loop starting at c = 0 swaps (r, c) with (c, r), and later (c, r) with (r, c) again. The grid ends exactly as it began. Start the inner loop at c = r + 1.',
    },
    {
      title: 'Reading a middle row twice',
      text: 'Leaving out the checks before the bottom row and the left column works on a 3 × 3 grid, and fails on 3 rows of 4: the single middle row left in the last ring is read forwards as a top row, then again backwards as a bottom row.',
    },
  ],

  applications: [
    {
      title: 'Turning photos',
      text: 'A photo is a grid of pixels. The rotate button in a photo editor turns that grid a quarter turn: the new rows are the old columns, read from the bottom up. A wide photo comes out tall, so a new grid is made.',
    },
    {
      title: 'Spreadsheets',
      text: 'Spreadsheet programs such as Excel and Google Sheets can paste a table transposed, so that its rows become columns. It is the transpose of this lesson, applied to cells.',
    },
    {
      title: 'Turning game pieces',
      text: 'Falling-block games can keep each piece as a small grid of filled and empty squares. Turning the piece is then a quarter turn of that grid, checked against the board before it is allowed.',
    },
  ],

  interview: [
    {
      id: 'matrix-patterns-rotate',
      level: 'intermediate',
      type: 'coding',
      question:
        'Turn an n × n grid a quarter turn clockwise, in place, without making a second grid. Write it as a function `turnInPlace(grid)` that changes `grid` and returns nothing; the tests call `turned(grid)`, which runs it and hands the grid back.',
      expects:
        'Transpose in place by swapping grid[r][c] with grid[c][r] for c > r, then reverse each row. O(n²) time, O(1) extra memory. A candidate should say why c starts at r + 1.',
      approach: 'Write down where (r, c) must go, (c, n − 1 − r), and split it into two moves that are easy to do in place.',
      steps: [
        'A transpose sends (r, c) to (c, r).',
        'Reversing each row then sends (c, r) to (c, n − 1 − r), which is the clockwise turn.',
        'Swap only above the diagonal, so each pair is swapped once.',
      ],
      code: {
        javascript: `function turnInPlace(grid) {
  const n = grid.length
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) {
      const held = grid[r][c]
      grid[r][c] = grid[c][r]
      grid[c][r] = held
    }
  }
  for (const row of grid) {
    row.reverse()
  }
}

function turned(grid) {
  turnInPlace(grid)
  return grid
}

const grid = [[1, 2], [3, 4]]
turnInPlace(grid)
console.log(grid[0].join(' ') + ' / ' + grid[1].join(' '))
`,
      },
      why: 'Two moves that each work in place, done one after the other, give the same result as the turn.',
      complexity: { time: 'O(n²): every value is moved twice.', space: 'O(1).' },
      alternatives: ['Turn the grid ring by ring, moving four values at a time round a cycle: the same cost, but harder to get right.'],
      hints: ['Where does the value at (r, c) end up?', 'Can you get there in two steps that are each easy in place?'],
      run: {
        kind: 'function',
        functionName: 'turned',
        starter: {
          javascript: `function turnInPlace(grid) {
  // Change grid itself: turn it a quarter turn clockwise. Return nothing.
}

// Helper: do not change this.
function turned(grid) {
  turnInPlace(grid)
  return grid
}
`,
        },
        tests: [
          { args: [[[1, 2], [3, 4]]], returns: [[3, 1], [4, 2]] },
          { args: [[[1]]], returns: [[1]] },
          { args: [[]], returns: [] },
          { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], returns: [[7, 4, 1], [8, 5, 2], [9, 6, 3]] },
          {
            args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]]],
            returns: [[13, 9, 5, 1], [14, 10, 6, 2], [15, 11, 7, 3], [16, 12, 8, 4]],
          },
          { args: [[[0, 0], [0, 1]]], returns: [[0, 0], [1, 0]] },
        ],
      },
      followUps: ['How would you turn it anticlockwise?', 'What about a grid that is not square?'],
    },
    {
      id: 'matrix-patterns-shape',
      level: 'beginner',
      type: 'concept',
      question: 'Why can a square grid be transposed in place, but a grid of 2 rows and 3 columns cannot?',
      expects: 'Transposing swaps the shape: R × C becomes C × R. A square keeps its shape, so values can swap places in the same arrays. A 2 × 3 grid must become 3 × 2, which needs a third row and shorter rows, so a new grid is made.',
      approach: 'Draw both grids and their transposes, and look at the shapes.',
      steps: [
        'The value at (r, c) goes to (c, r).',
        'For a square, every (c, r) is a place that already exists, so swapping works.',
        'For 2 × 3, the place (2, 0) does not exist: there is no row 2.',
      ],
      why: 'In place means writing only into places the grid already has, and a non-square transpose needs places it does not have.',
      alternatives: [],
      hints: ['What shape is the transpose of 2 × 3?', 'The value at (0, 2) must go to (2, 0). Does a grid of 2 rows have a row 2?'],
      followUps: ['Is the same true of a half turn?'],
    },
    {
      id: 'matrix-patterns-repeat',
      level: 'intermediate',
      type: 'debugging',
      question: 'This spiral prints 1 2 3 2 1 for a grid with one row, [[1, 2, 3]]. Find the bug and fix it.',
      snippet: {
        javascript: `function spiral(grid) {
  const out = []
  let top = 0
  let bottom = grid.length - 1
  let left = 0
  let right = grid[0].length - 1
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) {
      out.push(grid[top][c])
    }
    top++
    for (let r = top; r <= bottom; r++) {
      out.push(grid[r][right])
    }
    right--
    for (let c = right; c >= left; c--) {
      out.push(grid[bottom][c])
    }
    bottom--
    for (let r = bottom; r >= top; r--) {
      out.push(grid[r][left])
    }
    left++
  }
  return out
}

console.log(spiral([[1, 2, 3]]).join(' '))
`,
      },
      expects: 'After the top row is read, top is below bottom, but the bottom row is read anyway, backwards: the same row again. Read the bottom row only if top <= bottom, and the left column only if left <= right.',
      approach: 'Follow the four edges by hand on the single row.',
      steps: [
        'top and bottom start at 0; the top row gives 1 2 3 and top becomes 1.',
        'The bottom row is row 0 again, read from right (now 1) to left: 2 1.',
        'Guard the bottom row with if (top <= bottom), and the left column with if (left <= right).',
      ],
      code: {
        javascript: `function spiral(grid) {
  const out = []
  let top = 0
  let bottom = grid.length - 1
  let left = 0
  let right = grid[0].length - 1
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) {
      out.push(grid[top][c])
    }
    top++
    for (let r = top; r <= bottom; r++) {
      out.push(grid[r][right])
    }
    right--
    if (top <= bottom) {
      for (let c = right; c >= left; c--) {
        out.push(grid[bottom][c])
      }
      bottom--
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) {
        out.push(grid[r][left])
      }
      left++
    }
  }
  return out
}

console.log(spiral([[1, 2, 3]]).join(' '))
`,
      },
      why: 'The loop condition is only checked once per ring, but the edges cross in the middle of a ring. Each later side must check again that there is still something left to read.',
      complexity: { time: 'O(R × C): every value is read once.', space: 'O(R × C) for the list it returns, and a few variables besides.' },
      alternatives: [
        'Walk one step at a time, turning right whenever the next place is outside the grid or already read, with a grid of places read: no edges to guard, but R × C extra memory.',
      ],
      hints: ['After reading the top row, which rows are left?', 'The bottom row and the left column are read after `top` and `right` have moved. What should each check first?'],
      followUps: ['Which other shapes go wrong without the checks?'],
    },
  ],

  exercises: [
    {
      id: 'matrix-patterns-spiral',
      title: 'Spiral order',
      level: 'intermediate',
      kind: 'function',
      functionName: 'spiralOrder',
      prompt: [
        'Write `spiralOrder(grid)`: an array of every value of the grid, read in spiral order, clockwise from the top-left corner.',
        'Every row has the same length. The grid may be empty, a single row or a single column.',
      ],
      examples: [
        { input: 'spiralOrder([[1, 2, 3], [4, 5, 6], [7, 8, 9]])', output: '[1, 2, 3, 6, 9, 8, 7, 4, 5]' },
        { input: 'spiralOrder([[1], [2], [3]])', output: '[1, 2, 3]' },
      ],
      constraints: ['Up to 50 rows and 50 columns of whole numbers.'],
      starter: {
        javascript: `function spiralOrder(grid) {
  const out = []
  // Your code here
  return out
}
`,
      },
      tests: [
        { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], returns: [1, 2, 3, 6, 9, 8, 7, 4, 5] },
        { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], returns: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] },
        { args: [[[1], [2], [3]]], returns: [1, 2, 3] },
        { args: [[[5, 6, 7]]], returns: [5, 6, 7] },
        { args: [[]], returns: [] },
        { args: [[[1, 2], [3, 4]]], returns: [1, 2, 4, 3] },
      ],
      hints: [
        'Keep four edges, top, bottom, left and right, for the part not read yet.',
        'Read the top row, the right column, the bottom row backwards and the left column upwards, moving each edge in after its side.',
        'Check again before the bottom row and the left column that the edges have not crossed. And check for an empty grid first.',
      ],
      solutions: [
        {
          title: 'Four edges moving in',
          code: {
            javascript: `function spiralOrder(grid) {
  const out = []
  if (grid.length === 0) {
    return out
  }
  let top = 0
  let bottom = grid.length - 1
  let left = 0
  let right = grid[0].length - 1
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) {
      out.push(grid[top][c])
    }
    top++
    for (let r = top; r <= bottom; r++) {
      out.push(grid[r][right])
    }
    right--
    if (top <= bottom) {
      for (let c = right; c >= left; c--) {
        out.push(grid[bottom][c])
      }
      bottom--
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) {
        out.push(grid[r][left])
      }
      left++
    }
  }
  return out
}
`,
          },
          explanation: 'Each side is read between the current edges, then its edge moves in. The checks stop a last single row or column from being read twice.',
          complexity: { time: 'O(R × C).', space: 'O(R × C) for the output.' },
        },
        {
          title: 'Peel the top row, then turn the rest',
          code: {
            javascript: `function spiralOrder(grid) {
  const out = []
  let rest = grid
  while (rest.length > 0) {
    for (const value of rest[0]) {
      out.push(value)
    }
    rest = turnAnticlockwise(rest.slice(1))
  }
  return out
}

function turnAnticlockwise(grid) {
  const turned = []
  if (grid.length === 0) {
    return turned
  }
  for (let c = grid[0].length - 1; c >= 0; c--) {
    const row = []
    for (let r = 0; r < grid.length; r++) {
      row.push(grid[r][c])
    }
    turned.push(row)
  }
  return turned
}
`,
          },
          explanation:
            'The spiral always reads the top row next. After it is taken off, turning what is left a quarter anticlockwise brings the right column to the top, in the right order. It is short and hard to get wrong, but it copies the rest of the grid every time.',
          complexity: { time: 'O(R × C × min(R, C)): every turn copies what is left.', space: 'O(R × C).' },
        },
      ],
    },
    {
      id: 'matrix-patterns-anticlockwise',
      title: 'A quarter turn anticlockwise',
      level: 'beginner',
      kind: 'function',
      functionName: 'turnAnticlockwise',
      prompt: [
        'Write `turnAnticlockwise(grid)`: a new grid, the old one turned a quarter turn anticlockwise. Do not change the grid you are given.',
        'Turned anticlockwise, the right column becomes the top row, read from top to bottom. A grid of R rows and C columns becomes C rows of R.',
      ],
      examples: [
        { input: 'turnAnticlockwise([[1, 2, 3], [4, 5, 6], [7, 8, 9]])', output: '[[3, 6, 9], [2, 5, 8], [1, 4, 7]]' },
        { input: 'turnAnticlockwise([[1, 2, 3], [4, 5, 6]])', output: '[[3, 6], [2, 5], [1, 4]]' },
      ],
      constraints: ['Up to 50 rows and 50 columns of whole numbers; every row has the same length.', 'An empty grid turns into an empty grid.'],
      starter: {
        javascript: `function turnAnticlockwise(grid) {
  const turned = []
  // Your code here
  return turned
}
`,
      },
      tests: [
        { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], returns: [[3, 6, 9], [2, 5, 8], [1, 4, 7]] },
        { args: [[[1, 2, 3], [4, 5, 6]]], returns: [[3, 6], [2, 5], [1, 4]] },
        { args: [[[5]]], returns: [[5]] },
        { args: [[[1, 2]]], returns: [[2], [1]] },
        { args: [[[1], [2]]], returns: [[1, 2]] },
        { args: [[]], returns: [] },
      ],
      hints: [
        'The new grid has one row for every old column.',
        'New row 0 is the last old column, new row 1 the one before it, and so on.',
        'Each new row is its old column read from the top row down.',
      ],
      solutions: [
        {
          title: 'Read the columns from the right',
          code: {
            javascript: `function turnAnticlockwise(grid) {
  const turned = []
  if (grid.length === 0) {
    return turned
  }
  for (let c = grid[0].length - 1; c >= 0; c--) {
    const row = []
    for (let r = 0; r < grid.length; r++) {
      row.push(grid[r][c])
    }
    turned.push(row)
  }
  return turned
}
`,
          },
          explanation: 'The value at row r, column c goes to row C − 1 − c, column r. Walking the columns from the last to the first, and each one from the top down, builds the rows in that order.',
          complexity: { time: 'O(R × C).', space: 'O(R × C) for the new grid.' },
        },
        {
          title: 'Transpose, then reverse the order of the rows',
          code: {
            javascript: `function turnAnticlockwise(grid) {
  const transposed = []
  if (grid.length === 0) {
    return transposed
  }
  for (let c = 0; c < grid[0].length; c++) {
    const row = []
    for (let r = 0; r < grid.length; r++) {
      row.push(grid[r][c])
    }
    transposed.push(row)
  }
  return transposed.reverse()
}
`,
          },
          explanation: 'The transpose sends (r, c) to (c, r). Reversing the order of the rows then sends row c to row C − 1 − c: together, the anticlockwise turn.',
          complexity: { time: 'O(R × C).', space: 'O(R × C).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'matrix-walk',
    input: { grid: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], way: 'spiral' },
    intro: 'The lesson’s 3 × 3 grid read in spiral order. Watch the four edges, top, bottom, left and right, move in after each side, until top passes bottom.',
  },

  experiment: {
    visualizer: 'matrix-walk',
    intro: 'Choose a grid and a walk. Before each run, predict the order the values come out in, or the rows of the turned grid.',
    tasks: [
      'Press “A wide grid, in spiral order” (3 rows of 4). Predict the order the twelve values are read in, then check.',
      'Press “Two rows, turned”. Predict the shape of the turned grid and each of its rows, then check.',
      'Press “A single column, in spiral order”. Predict which of the four sides are read before the loop stops.',
      'Press “Four by four, in spiral order”. Predict how many rings there are and which value is read last.',
    ],
  },

  quiz: [
    {
      id: 'matrix-patterns-quiz-where',
      type: 'choice',
      question: 'A 3 × 3 grid is turned a quarter turn clockwise. Where does the value at row 0, column 2 (the top-right corner) end up?',
      options: [
        { text: 'Row 2, column 2: the bottom-right corner.', correct: true, why: 'Clockwise, (r, c) goes to (c, R − 1 − r) = (2, 3 − 1 − 0) = (2, 2). The top-right corner swings down to the bottom right.' },
        { text: 'Row 2, column 0: the bottom-left corner.', why: 'That is where a transpose, or a half turn, puts it. A clockwise quarter turn also reverses each new row.' },
        { text: 'Row 0, column 0: the top-left corner.', why: 'That is the anticlockwise turn: the right column becomes the top row.' },
        { text: 'Row 0, column 2: it does not move.', why: 'Only the very middle of a 3 × 3 grid stays put in a quarter turn.' },
      ],
    },
    {
      id: 'matrix-patterns-quiz-spiral',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function spiral(grid) {
  const out = []
  let top = 0
  let bottom = grid.length - 1
  let left = 0
  let right = grid[0].length - 1
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) {
      out.push(grid[top][c])
    }
    top++
    for (let r = top; r <= bottom; r++) {
      out.push(grid[r][right])
    }
    right--
    if (top <= bottom) {
      for (let c = right; c >= left; c--) {
        out.push(grid[bottom][c])
      }
      bottom--
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) {
        out.push(grid[r][left])
      }
      left++
    }
  }
  return out
}

console.log(spiral([[1, 2, 3], [4, 5, 6]]).join(' '))
`,
      },
      answer: ['1 2 3 6 5 4'],
      why: 'The top row gives 1 2 3. The right column, from row 1, gives 6. The bottom row, row 1, read from right to left between the new edges, gives 5 4. Then top is below bottom and the loop stops.',
    },
    {
      id: 'matrix-patterns-quiz-twice',
      type: 'bug',
      question: 'This should transpose the grid and print 1 3 / 2 4. It prints 1 2 / 3 4. Which line is wrong?',
      code: {
        javascript: `const grid = [[1, 2], [3, 4]]
const n = grid.length
for (let r = 0; r < n; r++) {
  for (let c = 0; c < n; c++) {
    const held = grid[r][c]
    grid[r][c] = grid[c][r]
    grid[c][r] = held
  }
}
console.log(grid[0].join(' ') + ' / ' + grid[1].join(' '))
`,
      },
      line: 4,
      fixed: {
        javascript: `const grid = [[1, 2], [3, 4]]
const n = grid.length
for (let r = 0; r < n; r++) {
  for (let c = r + 1; c < n; c++) {
    const held = grid[r][c]
    grid[r][c] = grid[c][r]
    grid[c][r] = held
  }
}
console.log(grid[0].join(' ') + ' / ' + grid[1].join(' '))
`,
      },
      fixedPrints: ['1 3 / 2 4'],
      why: 'Starting c at 0 visits each pair twice: (0, 1) swaps 2 and 3, and later (1, 0) swaps them back. Starting at r + 1 visits only the places above the diagonal, once each.',
    },
    {
      id: 'matrix-patterns-quiz-turn',
      type: 'blank',
      question: 'Fill in the gap so that the grid is turned a quarter clockwise and the program prints 4 1, then 5 2, then 6 3.',
      code: {
        javascript: `const grid = [[1, 2, 3], [4, 5, 6]]
const rows = grid.length
const columns = grid[0].length
const turned = []
for (let c = 0; c < columns; c++) {
  turned.push([])
}
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < columns; c++) {
    turned[c][___] = grid[r][c]
  }
}
for (const row of turned) {
  console.log(row.join(' '))
}
`,
      },
      answers: ['rows - 1 - r', 'rows-1-r', 'rows - r - 1', 'rows-r-1'],
      prints: ['4 1', '5 2', '6 3'],
      why: 'Clockwise, row r, column c goes to row c, column R − 1 − r. The bottom row, r = 1, lands in column 0, and the top row in the last column.',
    },
    {
      id: 'matrix-patterns-quiz-ring',
      type: 'order',
      question: 'Put the steps of reading one ring of a grid in spiral order in order.',
      steps: [
        'Read the top row from left to right, then move top down by one.',
        'Read the right column from top to bottom, then move right in by one.',
        'If top is not below bottom, read the bottom row from right to left, then move bottom up by one.',
        'If left is not past right, read the left column from bottom to top, then move left in by one.',
      ],
      why: 'A spiral goes clockwise from the top-left corner: top, right, bottom, left. Each edge moves in only after its side is read, so that the next side starts in the right place.',
    },
    {
      id: 'matrix-patterns-quiz-shape',
      type: 'choice',
      question: 'What shape is the transpose of a grid with 2 rows and 5 columns?',
      options: [
        { text: '5 rows and 2 columns.', correct: true, why: 'Rows become columns: each of the 5 old columns becomes a row of 2 values.' },
        { text: '2 rows and 5 columns.', why: 'Only a square grid keeps its shape. Transposing swaps the two numbers.' },
        { text: '5 rows and 5 columns.', why: 'No values are added; there are still 10 of them, now in 5 rows of 2.' },
        { text: '10 rows of 1 value.', why: 'That is the grid laid out as one long column, not its transpose.' },
      ],
    },
  ],

  takeaways: [
    'Spiral order reads a grid ring by ring with four edges, top, bottom, left and right, each moving in after its side is read.',
    'Check the edges again before the bottom row and the left column, or a single middle row or column is read twice.',
    'To transpose a grid is to swap rows with columns: (r, c) goes to (c, r), and R × C becomes C × R.',
    'A quarter turn clockwise is a transpose with each row reversed: (r, c) goes to (c, R − 1 − r).',
    'Each move reads every value once, O(R × C); only a square grid can be turned where it is.',
  ],

  related: [
    { lesson: 'two-dimensional-arrays', why: 'Grids, row indexes and column indexes.' },
    { lesson: 'grid-traversal', why: 'Walking a grid by its neighbours instead of by rows and rings.' },
    { lesson: 'two-pointers-opposite-ends', why: 'Edges that move in from both ends, as the spiral’s do.' },
    { lesson: 'fenwick-trees', why: 'The next tool: totals of a list that can change.' },
  ],
}
