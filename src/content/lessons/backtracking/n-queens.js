// Lesson 4 of "Backtracking". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'n-queens',
  module: 'backtracking',
  title: 'N-Queens: pieces that must not clash',
  summary:
    'N-Queens places n queens on an n × n board so that none attacks another. Backtracking places one queen per row and steps back the moment a row has no safe square left.',

  terms: [
    {
      term: 'N-Queens',
      meaning: 'The puzzle of placing n chess queens on an n by n board so that no two share a row, a column or a diagonal.',
    },
    {
      term: 'constraint',
      meaning: 'A rule that every part of an answer must obey, such as no two queens on the same diagonal.',
    },
    {
      term: 'pruning',
      meaning: 'Giving up on a path as soon as it breaks a rule, so that no answer below it is ever built.',
    },
  ],

  intro: [
    'In a game of chess, a queen can move any number of squares along its row, along its column, or along either diagonal. Chess players have long set each other a puzzle: put eight queens on the board so that no queen could take another.',
    'This lesson solves that puzzle for a board of any size with backtracking. It brings together everything in this topic: choices made one at a time, dead ends, undoing, and above all the art of giving up on a choice as early as possible.',
  ],

  why: [
    'The queens are a stand-in for a whole family of real problems: placing things so that certain pairs never clash. Exams that share students must not be at the same time. Some guests must not sit side by side. In a number puzzle, the same number must not appear twice in a row.',
    'For problems like these the number of possible arrangements is gigantic. There are 4,426,165,368 ways to put eight queens on the 64 squares of a chessboard. Backtracking that checks the rules as it goes finds every solution after placing a queen only 2,056 times.',
  ],

  analogy: [
    'You are seating guests along one side of a long table, and some of them must not sit next to each other. You fill the chairs from the left. For each chair, you try the guests who are still standing, and only seat one who gets along with the person in the chair before.',
    'If you reach a chair where no guest left can sit, you do not seat the rest at random to see what happens. You stand the previous guest up again and try someone else in that chair. Giving up early, before the impossible part of the table is filled in, is what makes it quick.',
  ],

  beginner: [
    'Placing n queens on an n by n board so that none can take another is called **N-Queens**. Each rule an answer must obey, such as "no two queens on the same diagonal", is a **constraint**.',
    'Two queens in the same row would clash, so an answer has exactly one queen in each row. That turns the puzzle into a series of choices: which column for the queen in row 0, then which for row 1, and so on. Before placing a queen, check it against every queen above it. If it shares a column or a diagonal with one, that square is not safe.',
    {
      type: 'code',
      code: {
        javascript: `const queens = [1, 3]

function isSafe(row, column) {
  for (let r = 0; r < row; r++) {
    const c = queens[r]
    if (c === column || Math.abs(c - column) === row - r) {
      return false
    }
  }
  return true
}

console.log(isSafe(2, 0))
console.log(isSafe(2, 2))
`,
      },
      caption: 'Prints true, then false.',
    },
    '`queens[r]` is the column of the queen in row r. Two queens are on the same diagonal when the distance between their columns equals the distance between their rows. Row 2, column 0 clashes with neither queen above, so it is safe. Row 2, column 2 is one row below the queen at row 1, column 3, and one column away from it: a diagonal.',
    'The search places a queen in the first safe column of a row and moves on to the next row. When a row has no safe column at all, it is a dead end: the search takes back the queen in the row above and moves it to its next safe column.',
    'Checking each square before placing a queen means a bad choice is noticed at once. Every arrangement that would have built on that choice is never even started. Giving up on a path as soon as it breaks a constraint is called **pruning**, like cutting a branch off a tree, along with everything that would have grown from it.',
  ],

  technical: [
    'Pruning is the whole difference between possible and impossible. Counting for the 8 × 8 board:',
    {
      type: 'table',
      head: ['Method', 'Arrangements considered'],
      rows: [
        ['Any 8 of the 64 squares', '4,426,165,368'],
        ['One queen in each row', '16,777,216'],
        ['One in each row and each column', '40,320'],
        ['Backtracking with a check before each queen', '2,056 queens placed'],
      ],
      caption: 'The first three are worked out with formulas; the last was counted by running the search for all 92 answers',
    },
    'Each check looks back at the queens already placed, at most n of them, so checking a square costs up to n steps. The number of placements still grows very fast with n: n! is an upper limit, since each row can only use a column no earlier row has taken, but pruning keeps the real number far below it.',
    'Diagonals have a neat property. Going down-right along a diagonal, row − column stays the same; going down-left, row + column stays the same. Faster solutions keep three arrays of marks, for the columns and the two kinds of diagonal already taken, and check a square in one step instead of looking at every queen above. The marks are set when a queen is placed and cleared when it is taken back: the same choose, explore, undo.',
    'Some sizes have no answer at all: 2 × 2 and 3 × 3. Every size from 4 upwards has at least one, and answers come in families: turning or mirroring the board turns one answer into another. The 4 × 4 board has exactly two answers, and each is the mirror image of the other.',
    'Stopping at the first answer is a small change: make the function return true when it places the last queen, and have every call return true straight away when the call it made did. That is how the maze search stopped at the first way out.',
  ],

  figures: [
    {
      figure: 'queens-board',
      caption:
        'Left: with queens at row 0, column 0 and row 1, column 2, every square in row 2 is attacked, so the queen in row 1 must move. Right: an answer for 4 queens, in columns 1, 3, 0 and 2.',
    },
  ],

  walkthrough: {
    intro: 'Counting every way to place 4 queens: one queen per row, each checked against the queens above before it is placed.',
    code: {
      javascript: `const n = 4
const queens = []
let answers = 0

function isSafe(row, column) {
  for (let r = 0; r < row; r++) {
    const c = queens[r]
    if (c === column || Math.abs(c - column) === row - r) {
      return false
    }
  }
  return true
}

function place(row) {
  if (row === n) {
    answers = answers + 1
    return
  }
  for (let column = 0; column < n; column++) {
    if (isSafe(row, column)) {
      queens.push(column)
      place(row + 1)
      queens.pop()
    }
  }
}

place(0)
console.log(answers)
`,
    },
    steps: [
      { lines: [1, 3], text: 'A 4 by 4 board, the columns of the queens placed so far (one per row), and a count of answers.' },
      { lines: [5, 13], text: 'isSafe checks a square against every queen above it: same column, or columns as far apart as rows, which means a diagonal.' },
      { lines: [29], text: 'Start with row 0 and an empty board.' },
      { lines: [15, 19], text: 'If row equals n, a queen has been placed in every row: one more answer. This call is finished.' },
      { lines: [20, 22], text: 'Otherwise try each column of this row. A safe square gets a queen: its column goes on the end of queens.' },
      { lines: [23], text: 'Then fill the rows below. Row 0, column 0 leads to row 1, column 2, and then row 2 has no safe square, as in the picture: that call’s loop ends without placing anything.' },
      { lines: [24], text: 'Back from the rows below, take this queen off again, so the loop can try the next column of this row.' },
      { lines: [20, 26], text: 'Trying every column of every row this way finds the two answers: columns 1, 3, 0, 2 and columns 2, 0, 3, 1.' },
      { lines: [30], text: 'The program prints the count: 2 answers.' },
    ],
    output: ['2'],
  },

  complexity: {
    time: {
      summary: 'At most n! arrangements of one queen per row and column, cut down hugely by pruning; each check costs up to n steps.',
      best: 'Looking for every answer, there is no lucky board: the same paths are tried for a given n.',
      average: 'Far fewer than n! placements, because pruning abandons most paths after a few rows.',
      worst: 'Below n × n!, but still growing faster than exponentially as n grows.',
      growth: { best: 'factorial', average: 'factorial', worst: 'factorial' },
      why: [
        'Row 0 has n columns to try, row 1 at most n − 1 that are not in the same column, and so on, so the paths are at most n!.',
        'Each placement first checks up to n queens above it.',
        'Pruning cuts most paths short, so the real count is much smaller, but no known way of trying placements keeps it from growing faster than any exponential.',
      ],
    },
    space: {
      summary: 'One queen per row in the list, and one call per row on the call stack.',
      growth: 'linear',
      why: [
        'queens holds at most n columns.',
        'The calls in progress are one per row being filled, at most n + 1.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Checking each square before placing a queen prunes away almost every arrangement without building it.',
      'It finds every answer, or the first one, with the same short function.',
      'It only keeps the current board, so the memory stays small.',
      'The same pattern solves timetables, seating plans and number puzzles: anything with constraints.',
    ],
    cons: [
      'The time still grows faster than exponentially with n, so very large boards need other methods.',
      'A mistake in the safety check, such as testing only one diagonal, gives wrong answers that look plausible.',
      'How much pruning helps depends on the problem, and is hard to know without trying.',
    ],
  },

  mistakes: [
    {
      title: 'Checking only one diagonal',
      text: 'Writing `c - column === row - r` without `Math.abs` only catches the diagonal going one way. Queens on the other diagonal slip through, and the search reports answers that are not answers.',
      wrong: {
        javascript: `function isSafe(queens, row, column) {
  for (let r = 0; r < row; r++) {
    const c = queens[r]
    if (c === column || c - column === row - r) {
      return false
    }
  }
  return true
}

console.log(isSafe([0], 1, 1))
`,
      },
      right: {
        javascript: `function isSafe(queens, row, column) {
  for (let r = 0; r < row; r++) {
    const c = queens[r]
    if (c === column || Math.abs(c - column) === row - r) {
      return false
    }
  }
  return true
}

console.log(isSafe([0], 1, 1))
`,
      },
    },
    {
      title: 'Checking too late',
      text: 'Placing a queen in every column of every row and only checking the whole board at the end tries n to the power n boards: 16,777,216 for eight queens, instead of 2,056 placements. Check each square before placing, so that bad paths are pruned at once.',
    },
    {
      title: 'Not taking the queen back',
      text: 'Without `queens.pop()` after exploring, the queen stays in the list while the loop tries the next column, so the list has two queens for one row, and every later check looks at the wrong board.',
    },
  ],

  applications: [
    {
      title: 'Timetables',
      text: 'Exam timetables are built by placing one exam at a time in a slot that does not clash with any exam sharing its students, and moving an earlier exam when a later one has nowhere to go.',
    },
    {
      title: 'Number puzzles',
      text: 'Programs that solve grid number puzzles place one number at a time, prune any number that already appears in the same row, column or box, and step back when a square has no number left.',
    },
    {
      title: 'Seating and rosters',
      text: 'Seating plans, staff rosters and sports fixtures all have constraints between pairs. Small ones are solved by backtracking with pruning, exactly as the queens are.',
    },
  ],

  interview: [
    {
      id: 'n-queens-pruning',
      level: 'intermediate',
      type: 'concept',
      question: 'What is pruning in backtracking, and why does it matter so much for N-Queens?',
      expects:
        'Pruning is abandoning a partial solution as soon as it breaks a constraint, so nothing below it is explored. In N-Queens, checking each square before placing a queen stops a bad placement in row 2 from being extended into all the boards that start with it. For 8 queens it cuts billions of boards down to about two thousand placements.',
      approach: 'Compare checking at the end with checking at each step, and count what each explores.',
      steps: [
        'Without pruning, every complete board is built and then checked: n to the power n boards with one queen per row.',
        'With pruning, each queen is checked against those above before it is placed.',
        'A clash found in row k rules out every board that shares those first k rows.',
        'For 8 queens that means 2,056 placements instead of 16,777,216 boards.',
      ],
      why: 'Every rule is checked at the earliest moment it can be broken, so the search never spends work below a choice that is already wrong.',
      alternatives: [],
      hints: ['When can you first tell that two queens clash?', 'What happens to all the boards that start with a clash?'],
      followUps: ['How would you make the safety check take one step?', 'Where else have you used pruning?'],
    },
    {
      id: 'n-queens-safe',
      level: 'beginner',
      type: 'coding',
      question: 'queens[r] is the column of the queen in row r, for every row above row. Write isSafe(queens, row, column), which says whether a queen at row, column would be attacked.',
      expects:
        'Loop over the rows above. A clash is the same column, or a column difference equal to the row difference (a diagonal), with Math.abs for both diagonals. Return false on a clash, true after the loop. O(row) time.',
      approach: 'Write down when two queens attack each other, as a condition on their rows and columns.',
      steps: [
        'For each earlier row r, read the column c of its queen.',
        'Same column: c === column.',
        'Same diagonal: Math.abs(c − column) === row − r.',
        'Return false at the first clash; true if there is none.',
      ],
      code: {
        javascript: `function isSafe(queens, row, column) {
  for (let r = 0; r < row; r++) {
    const c = queens[r]
    if (c === column || Math.abs(c - column) === row - r) {
      return false
    }
  }
  return true
}

console.log(isSafe([1, 3], 2, 0))
`,
      },
      why: 'Rows cannot clash because there is one queen per row; columns and both diagonals are exactly the conditions checked.',
      complexity: { time: 'O(row).', space: 'O(1).' },
      alternatives: ['Keep marks for used columns and for the values row − column and row + column, and check in O(1).'],
      hints: ['Why do rows never need checking?', 'When are two squares on the same diagonal?'],
      run: {
        kind: 'function',
        functionName: 'isSafe',
        starter: {
          javascript: `function isSafe(queens, row, column) {
  // Return true if no queen in the rows above shares this column or a diagonal.
  return !queens.includes(column)
}
`,
        },
        tests: [
          { args: [[1, 3], 2, 0], returns: true },
          { args: [[1, 3], 2, 2], returns: false },
          { args: [[], 0, 3], returns: true },
          { args: [[0], 1, 0], returns: false },
          { args: [[0], 1, 1], returns: false },
          { args: [[1, 3, 0], 3, 2], returns: true },
        ],
      },
      followUps: ['How would you check in one step?', 'What changes if pieces only attack diagonally?'],
    },
    {
      id: 'n-queens-first',
      level: 'intermediate',
      type: 'debugging',
      question: 'This should stop at the first answer and print it, but it always prints an empty list. What is wrong?',
      snippet: {
        javascript: `const n = 4
const queens = []

function isSafe(row, column) {
  for (let r = 0; r < row; r++) {
    if (queens[r] === column || Math.abs(queens[r] - column) === row - r) return false
  }
  return true
}

function place(row) {
  if (row === n) return true
  for (let column = 0; column < n; column++) {
    if (isSafe(row, column)) {
      queens.push(column)
      place(row + 1)
      queens.pop()
    }
  }
  return false
}

place(0)
console.log(queens)
`,
      },
      expects:
        'place ignores what the recursive call returns, so after finding the answer it carries on, takes every queen back off and eventually returns false. It must return true at once when place(row + 1) does, without popping, so the answer stays in queens.',
      approach: 'Follow what happens after the last queen is placed: who learns that an answer was found?',
      steps: [
        'When row equals n, place returns true, but its caller does not look at that value.',
        'The caller goes on to pop its queen and try more columns, so the answer is dismantled.',
        'Use the returned value: if place(row + 1) returns true, return true immediately.',
        'Then no queen is popped on the way back, and queens still holds the answer.',
      ],
      code: {
        javascript: `const n = 4
const queens = []

function isSafe(row, column) {
  for (let r = 0; r < row; r++) {
    if (queens[r] === column || Math.abs(queens[r] - column) === row - r) return false
  }
  return true
}

function place(row) {
  if (row === n) return true
  for (let column = 0; column < n; column++) {
    if (isSafe(row, column)) {
      queens.push(column)
      if (place(row + 1)) return true
      queens.pop()
    }
  }
  return false
}

place(0)
console.log(queens)
`,
      },
      why: 'Success has to travel back up through every call; each call that hears it must stop and keep its queen.',
      complexity: { time: 'O(n!) at most, like the full search, but it stops at the first answer, usually long before the end.', space: 'O(n): the queens list and one call per row on the call stack.' },
      alternatives: ['Save a copy of queens when row equals n, and stop searching with a flag.'],
      hints: ['What does the call that placed the last queen do after place(row + 1) returns?', 'Is the value returned by the recursive call used anywhere?'],
      followUps: ['How would you collect every answer instead?', 'How would you print the board as rows of dots and Qs?'],
    },
    {
      id: 'n-queens-growth',
      level: 'intermediate',
      type: 'complexity',
      question: 'This counts every way to place n queens. How do the time and the memory it takes grow with n, in the worst case?',
      snippet: {
        javascript: `function countBoards(n) {
  const queens = []
  let count = 0

  function isSafe(row, column) {
    for (let r = 0; r < row; r++) {
      if (queens[r] === column || Math.abs(queens[r] - column) === row - r) {
        return false
      }
    }
    return true
  }

  function place(row) {
    if (row === n) {
      count++
      return
    }
    for (let column = 0; column < n; column++) {
      if (isSafe(row, column)) {
        queens.push(column)
        place(row + 1)
        queens.pop()
      }
    }
  }

  place(0)
  return count
}

console.log(countBoards(6))
`,
      },
      expects:
        'Time: n columns to try in the first row, at most n − 1 safe ones in the second, and so on, so at most n! full boards, cut down hugely by pruning but factorial at worst. Memory: queens holds at most n columns and the call stack at most n + 1 calls, so O(n), however many boards are tried. A good answer points out that the time explodes while the memory stays small.',
      approach: 'For the time, count the choices row by row. For the memory, ask what is kept at the deepest moment, not over the whole run.',
      steps: [
        'Row 0 has n columns to try. Each queen placed rules out its own column below, so row 1 has at most n − 1 safe columns, row 2 at most n − 2, and so on.',
        'So at most n × (n − 1) × … × 1 = n! full boards are reached: factorial time at worst, with each check costing up to n steps.',
        'At any moment, queens holds one column for each row filled so far: at most n numbers.',
        'The call stack holds one call of place for each of those rows, plus one. Nothing else grows, so the memory is O(n).',
      ],
      why: 'Backtracking keeps only the current path and undoes each choice before trying the next. The time counts every path tried, but the memory only ever holds one path, so it grows with the depth, n.',
      complexity: { time: 'O(n!) at most: n choices in the first row and fewer in each row below, cut down by pruning. Each check costs up to n steps.', space: 'O(n): the queens list and one call per row on the call stack.' },
      answer: { time: 'factorial', space: 'linear' },
      alternatives: ['Keep marks for used columns and for both diagonals, so that each check is one step. That saves a factor of n, but the search still grows factorially.'],
      hints: ['Once the first queen is placed, how many columns can the second row still use?', 'For the memory, how many queens and how many calls exist at the deepest moment of the search?'],
      followUps: ['Why does the time grow so much faster than the memory?', 'What would the memory be if every board found were saved in a list?'],
    },
  ],

  exercises: [
    {
      id: 'n-queens-is-safe',
      title: 'Is this square safe?',
      level: 'beginner',
      kind: 'function',
      functionName: 'isSafe',
      prompt: [
        '`queens` lists the column of the queen in each row above: `queens[0]` is the column of the queen in row 0, and so on. Write `isSafe(queens, row, column)`, which returns true if a queen at `row`, `column` would not be attacked by any of them.',
        'Two queens attack each other if they share a column, or if the distance between their columns equals the distance between their rows.',
      ],
      examples: [
        { input: 'isSafe([1, 3], 2, 0)', output: 'true' },
        { input: 'isSafe([1, 3], 2, 2)', output: 'false', note: 'On a diagonal with the queen in row 1, column 3.' },
      ],
      constraints: ['row equals the length of queens.', 'Columns are numbered from 0.'],
      starter: {
        javascript: `function isSafe(queens, row, column) {
  return !queens.includes(column)
}
`,
      },
      tests: [
        { args: [[1, 3], 2, 0], returns: true },
        { args: [[1, 3], 2, 2], returns: false },
        { args: [[], 0, 3], returns: true },
        { args: [[0], 1, 0], returns: false },
        { args: [[0], 1, 1], returns: false },
        { args: [[2], 1, 1], returns: false },
        { args: [[0, 2], 2, 3], returns: false },
        { args: [[1, 3, 0], 3, 2], returns: true },
      ],
      hints: [
        'Look at each row above, one at a time.',
        'Same column is easy. For a diagonal, compare the column distance with the row distance.',
        'Use Math.abs so that both diagonals are caught.',
      ],
      solutions: [
        {
          title: 'Check every queen above',
          code: {
            javascript: `function isSafe(queens, row, column) {
  for (let r = 0; r < row; r++) {
    const c = queens[r]
    if (c === column || Math.abs(c - column) === row - r) {
      return false
    }
  }
  return true
}
`,
          },
          explanation:
            'There is one queen per row, so rows never clash. A queen above clashes if it is in the same column, or if it is as many columns away as it is rows away, which puts the two on a diagonal. Math.abs makes the column distance positive whichever side the queen is on.',
          complexity: { time: 'O(row).', space: 'O(1).' },
        },
        {
          title: 'The same check with every',
          code: {
            javascript: `function isSafe(queens, row, column) {
  return queens.every((c, r) => c !== column && Math.abs(c - column) !== row - r)
}
`,
          },
          explanation:
            'every is true when the test holds for every item. Each queen above must be in a different column and not on a diagonal, which is the same condition, written as one line.',
          complexity: { time: 'O(row).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'n-queens-count',
      title: 'Count every answer',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countQueens',
      prompt: [
        'Write a function `countQueens(n)` that returns how many ways there are to place n queens on an n by n board so that no two attack each other.',
        'Place one queen per row, check each square before placing, and take the queen back after exploring the rows below.',
      ],
      examples: [
        { input: 'countQueens(4)', output: '2' },
        { input: 'countQueens(3)', output: '0' },
        { input: 'countQueens(1)', output: '1' },
      ],
      constraints: ['n is a whole number from 1 to 8.'],
      starter: {
        javascript: `function countQueens(n) {
  return n
}
`,
      },
      tests: [
        { args: [1], returns: 1 },
        { args: [2], returns: 0 },
        { args: [3], returns: 0 },
        { args: [4], returns: 2 },
        { args: [5], returns: 10 },
        { args: [6], returns: 4 },
        { args: [8], returns: 92 },
      ],
      hints: [
        'Keep a list of the columns used so far, one per row.',
        'A call for a row that equals n has found one answer: count it.',
        'For each column of the current row: if safe, push it, count the rows below, pop it.',
      ],
      solutions: [
        {
          title: 'One queen per row, checked before placing',
          code: {
            javascript: `function countQueens(n) {
  const queens = []

  function isSafe(row, column) {
    for (let r = 0; r < row; r++) {
      if (queens[r] === column || Math.abs(queens[r] - column) === row - r) {
        return false
      }
    }
    return true
  }

  function place(row) {
    if (row === n) {
      return 1
    }
    let count = 0
    for (let column = 0; column < n; column++) {
      if (isSafe(row, column)) {
        queens.push(column)
        count = count + place(row + 1)
        queens.pop()
      }
    }
    return count
  }

  return place(0)
}
`,
          },
          explanation:
            'Each call fills one row, trying every column that is safe with the queens above, and adds up the answers found below each choice. A row with no safe column adds nothing: a dead end. Reaching row n means every row has a queen, which is one answer.',
          complexity: { time: 'At most O(n × n!), far less in practice.', space: 'O(n).' },
        },
        {
          title: 'Marks for columns and diagonals',
          code: {
            javascript: `function countQueens(n) {
  const column = []
  const down = []
  const up = []

  function place(row) {
    if (row === n) {
      return 1
    }
    let count = 0
    for (let c = 0; c < n; c++) {
      if (column[c] || down[row - c + n] || up[row + c]) {
        continue
      }
      column[c] = down[row - c + n] = up[row + c] = true
      count = count + place(row + 1)
      column[c] = down[row - c + n] = up[row + c] = false
    }
    return count
  }

  return place(0)
}
`,
          },
          explanation:
            'On one kind of diagonal row − column stays the same, and on the other row + column does. Marking the column and both diagonals of every queen placed lets each square be checked in one step. The marks are set before exploring and cleared after: choose, explore, undo.',
          complexity: { time: 'The same placements, each checked in O(1).', space: 'O(n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'n-queens',
    input: { n: 4, mode: 'all' },
    intro: 'Every way to place 4 queens. Watch the attacked squares in each row, the dead ends where a row has no safe square, and each queen taken back to try the next column.',
  },

  experiment: {
    visualizer: 'n-queens',
    intro: 'Change the size of the board, or stop at the first answer, and run the search again.',
    tasks: [
      'With 4 queens and every way, count the dead ends in the tree. Which row do most of them happen in?',
      'Switch to the first way only. How many calls does it save, and which answer does it find?',
      'Try a board of 3. Predict whether there is any answer, and where the search gets stuck.',
      'Compare the 2 answers for 4 queens. How is one related to the other?',
    ],
  },

  quiz: [
    {
      id: 'n-queens-quiz-safe',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const queens = [0, 2]

function isSafe(row, column) {
  for (let r = 0; r < row; r++) {
    const c = queens[r]
    if (c === column || Math.abs(c - column) === row - r) {
      return false
    }
  }
  return true
}

console.log(isSafe(2, 1))
console.log(isSafe(2, 3))
`,
      },
      answer: ['false', 'false'],
      why: 'Row 2, column 1 is one row below the queen at row 1, column 2, and one column away: a diagonal. Row 2, column 3 is also one column away from that queen. Every square of row 2 is attacked here.',
    },
    {
      id: 'n-queens-quiz-attack',
      type: 'choice',
      question: 'A queen stands on row 1, column 1 of a 4 by 4 board. Which square is not attacked by it?',
      options: [
        { text: 'Row 3, column 2.', correct: true, why: 'It is 2 rows and 1 column away: not the same row or column, and not a diagonal, because the distances differ.' },
        { text: 'Row 3, column 3.', why: '2 rows and 2 columns away: the same diagonal.' },
        { text: 'Row 0, column 0.', why: '1 row and 1 column away: the same diagonal.' },
        { text: 'Row 2, column 1.', why: 'It is in the same column, one row down.' },
      ],
    },
    {
      id: 'n-queens-quiz-diagonal',
      type: 'bug',
      question: 'This should print false, because a queen at row 1, column 0 is on a diagonal with the queen at row 0, column 1. It prints true. Which line is wrong?',
      code: {
        javascript: `function isSafe(queens, row, column) {
  for (let r = 0; r < row; r++) {
    const c = queens[r]
    if (c === column || column - c === row - r) {
      return false
    }
  }
  return true
}

console.log(isSafe([1], 1, 0))
`,
      },
      line: 4,
      fixed: {
        javascript: `function isSafe(queens, row, column) {
  for (let r = 0; r < row; r++) {
    const c = queens[r]
    if (c === column || Math.abs(column - c) === row - r) {
      return false
    }
  }
  return true
}

console.log(isSafe([1], 1, 0))
`,
      },
      fixedPrints: ['false'],
      why: 'column − c is −1 here, which never equals the row distance 1. Only one diagonal is caught. Math.abs makes the column distance positive, so both diagonals are.',
    },
    {
      id: 'n-queens-quiz-undo',
      type: 'blank',
      question: 'Fill in the undo step so that this counts the 2 answers for 4 queens.',
      code: {
        javascript: `const n = 4
const queens = []
let answers = 0

function isSafe(row, column) {
  for (let r = 0; r < row; r++) {
    if (queens[r] === column || Math.abs(queens[r] - column) === row - r) {
      return false
    }
  }
  return true
}

function place(row) {
  if (row === n) {
    answers = answers + 1
    return
  }
  for (let column = 0; column < n; column++) {
    if (isSafe(row, column)) {
      queens.push(column)
      place(row + 1)
      ___
    }
  }
}

place(0)
console.log(answers)
`,
      },
      answers: ['queens.pop()'],
      prints: ['2'],
      why: 'After exploring the rows below, the queen in this row must come off so that the next column can be tried with the right board. pop removes the last queen placed, which is this row’s.',
    },
    {
      id: 'n-queens-quiz-pruning',
      type: 'choice',
      question: 'Why is checking each square before placing a queen so much faster than checking whole boards at the end?',
      options: [
        { text: 'A clash in an early row rules out every board that starts the same way, without building any of them.', correct: true, why: 'That is pruning: one check removes a whole branch of the tree of choices.' },
        { text: 'Each check is faster when there are fewer queens.', why: 'It is a little faster, but the big saving is the boards that are never built at all.' },
        { text: 'It uses less memory.', why: 'Both use little memory. The difference is in how many arrangements are tried.' },
        { text: 'It finds the answers in a better order.', why: 'The order does not matter for counting. It is the number of boards skipped that matters.' },
      ],
    },
    {
      id: 'n-queens-quiz-order',
      type: 'order',
      question: 'Put what happens when a row has no safe square in order.',
      steps: [
        'Every column of the row is checked and found attacked.',
        'The loop ends without placing a queen: the call returns.',
        'The call for the row above takes its queen back off.',
        'That call tries its queen in the next safe column.',
      ],
      why: 'A dead end hands control back to the row above, which undoes its choice and makes the next one: backtracking.',
    },
  ],

  takeaways: [
    'N-Queens places n queens so that no two share a row, a column or a diagonal: three constraints.',
    'Backtracking places one queen per row and checks each square against the queens above before placing.',
    'Pruning, giving up on a path the moment it breaks a constraint, cuts billions of boards down to thousands of placements.',
    'A row with no safe square is a dead end: the queen above is taken back and moved to its next column.',
    'The same choose, check, explore, undo pattern solves timetables, seating plans and number puzzles.',
  ],

  related: [
    { lesson: 'permutations', why: 'One queen per row and column is a permutation of the columns, filtered by the diagonals.' },
    { lesson: 'backtracking-intro', why: 'Dead ends and stepping back, first met in a maze.' },
    { lesson: 'subsets', why: 'Giving up early on paths whose total is already too big.' },
    { lesson: 'two-dimensional-arrays', why: 'Rows, columns and positions on a grid.' },
  ],
}
