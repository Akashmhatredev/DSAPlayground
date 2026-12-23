// Lesson 1 of "Backtracking". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'backtracking-intro',
  module: 'backtracking',
  title: 'Backtracking: finding a way through a maze',
  summary:
    'Backtracking makes one choice at a time, follows it as far as it leads, and steps back to try the next choice whenever it reaches a dead end.',

  terms: [
    {
      term: 'backtracking',
      meaning: 'Solving a problem by making one choice at a time, following each choice as far as it leads, and undoing it to try another when it cannot work.',
    },
    {
      term: 'dead end',
      meaning: 'A point where no choice leads anywhere new, so the search must step back and try something else.',
    },
    {
      term: 'search space',
      meaning: 'Every combination of choices a problem allows. Backtracking explores it one path at a time.',
    },
  ],

  intro: [
    'The recursion lessons ended with functions that branch: each call made two or more calls. This topic puts that branching to work on a new kind of problem, where you have to make a series of choices and some of them turn out to be wrong.',
    'The first example is the oldest puzzle of that kind: finding a way through a maze. You walk until you can go no further, step back to the last place where you had a choice, and try the next way. Written as code, that is one short recursive function, and the same idea solves puzzles that look nothing like mazes.',
  ],

  why: [
    'Many problems are a series of choices. Which way to turn at each corner of a maze. Which number to write in each empty square of a puzzle. Which time slot to give each exam. Usually most combinations of choices are useless, and you cannot tell which ones work without trying.',
    'Trying every combination one after another is hopeless: the number of combinations grows exponentially. Backtracking is a careful way of trying: it builds a combination one choice at a time, gives up on it the moment it cannot work, and never tries the same path twice.',
  ],

  analogy: [
    'You are in a maze with a piece of chalk. At every square you step on, you draw a mark on the floor. When a corridor splits, you take the first way you have not marked. When you reach a point where every way is a wall or already marked, you walk back to the last square where you had a choice, and take the next way from there.',
    'The chalk marks stop you walking in circles. Walking back only as far as the last choice means you never throw away the part of the path that might still be right. And because every square is marked once, you are sure to find a way out if there is one, or to know there is none.',
  ],

  beginner: [
    'This way of searching is called **backtracking**: make one choice, follow it as far as it leads, and when it cannot work, undo it and try the next choice. A place where no choice leads anywhere new is a **dead end**. Every combination of choices the problem allows is its **search space**; backtracking walks through it one path at a time.',
    'In a maze, the choices are the moves: right, down, left, up. Here is the whole search for a small maze, where `.` is an open square and `#` a wall. To keep it short, it only tries right and then down.',
    {
      type: 'code',
      code: {
        javascript: `const maze = ['..#', '.##', '...']
const visited = [[false, false, false], [false, false, false], [false, false, false]]
const path = []

function explore(row, column) {
  if (row > 2 || column > 2 || maze[row][column] === '#' || visited[row][column]) {
    return false
  }
  visited[row][column] = true
  path.push(row + ',' + column)
  if (row === 2 && column === 2) {
    return true
  }
  if (explore(row, column + 1) || explore(row + 1, column)) {
    return true
  }
  path.pop()
  return false
}

console.log(explore(0, 0))
console.log(path.join(' '))
`,
      },
      caption: 'Prints true, then 0,0 1,0 2,0 2,1 2,2.',
    },
    'Each call stands on one square. If the square is off the maze, a wall or already visited, it is not a way forward, so the call returns false. Otherwise it marks the square, adds it to the path and, unless it is the way out, tries moving right and then down. If one of those finds the way out, it returns true straight away. If neither does, the square is a dead end: it takes the square back off the path and returns false, so the call that came before it tries its next move.',
    'Follow it from the top left. It goes right to `0,1`, but right again is a wall and down is a wall: a dead end. It steps back to `0,0` and tries down instead, then down again, then right twice, and reaches the way out.',
    {
      type: 'callout',
      kind: 'note',
      title: 'Choose, explore, undo',
      text: 'Every backtracking function has the same three moves. Make a choice (step onto a square and add it to the path). Explore everything that follows from it (the recursive calls). Undo the choice if it did not work out (take the square back off the path).',
    },
  ],

  technical: [
    'The call stack does the remembering. Each call waiting on the call stack is a square on the current path, stopped at the move it is trying. When a call returns false, the call underneath carries on with its next move, which is exactly walking back to the last choice and taking the next way.',
    'The visited marks are what make it finish. Without them, the search could step right then left then right again for ever. With them, every square is entered at most once, so in a maze of n squares there are at most n calls that go on to explore, each trying at most four moves.',
    'The order of the moves decides which way out is found. Trying right first and trying down first can give different paths, and neither is guaranteed to be the shortest. Backtracking answers "is there a way?" and "show me one". Finding the shortest needs a different search, which spreads out evenly in all directions and comes in a later topic.',
    'Here is the pattern every backtracking function follows, whatever its choices are:',
    {
      type: 'list',
      ordered: true,
      items: [
        'If the current state is not allowed, return at once: a dead end.',
        'If the current state is a complete answer, record it or return it.',
        'Otherwise, for each choice: make it, call the function on the new state, and undo the choice.',
      ],
    },
    'In a maze the search space is small, because the visited marks stop any square being explored twice. In the problems of the next lessons, the same square, or the same item, can be part of many different answers, so the marks are taken away again when a choice is undone, and the search space can grow exponentially. The art of backtracking is giving up on a path as early as possible.',
  ],

  figures: [
    {
      figure: 'maze-backtrack',
      caption:
        'The lesson’s maze, searched trying right first. Along the top it reached a dead end and stepped back to the start, crossing four squares off. Then it went down the left side and along the bottom to the way out.',
    },
  ],

  walkthrough: {
    intro: 'The same maze search, now trying all four moves and counting how many squares it gave up on.',
    code: {
      javascript: `const maze = ['....', '.##.', '..##', '#...']
const visited = maze.map((line) => [false, false, false, false])
let deadEnds = 0

function explore(row, column) {
  if (row < 0 || row > 3 || column < 0 || column > 3) {
    return false
  }
  if (maze[row][column] === '#' || visited[row][column]) {
    return false
  }
  visited[row][column] = true
  if (row === 3 && column === 3) {
    return true
  }
  const found = explore(row, column + 1) || explore(row + 1, column) || explore(row, column - 1) || explore(row - 1, column)
  if (!found) {
    deadEnds = deadEnds + 1
  }
  return found
}

console.log(explore(0, 0))
console.log(deadEnds)
`,
    },
    steps: [
      { lines: [1], text: 'A 4 by 4 maze: each string is one row, `.` an open square and `#` a wall.' },
      { lines: [2, 3], text: 'A visited mark for every square, all false at first, and a count of dead ends.' },
      { lines: [23], text: 'The search starts from the top left square, 0,0.' },
      { lines: [5, 11], text: 'A square off the edge, a wall or a square already visited is not a way forward: return false.' },
      { lines: [12], text: 'Otherwise, mark the square, so the search never comes back to it.' },
      { lines: [13, 15], text: 'The bottom right square, 3,3, is the way out: return true.' },
      { lines: [16], text: 'Try the moves in order: right, down, left, up. `||` stops at the first move that finds the way out. Along the top row it goes right three times, then down to 1,3.' },
      { lines: [17, 20], text: 'From 1,3 every move is a wall, the edge or visited: found is false. That square is a dead end, and so, stepping back, are 0,3, 0,2 and 0,1. Each adds one to the count and returns false.' },
      { lines: [16], text: 'Back at 0,0, the next move is down. That way leads down the left side and along the bottom to 3,3, and true comes back up through every call.' },
      { lines: [23, 24], text: 'It prints true, then 4: the four squares along the top that were given up.' },
    ],
    output: ['true', '4'],
  },

  complexity: {
    time: {
      summary: 'Each open square is entered at most once, and tries at most four moves.',
      best: 'The first move from every square leads the right way: only the squares on that path are entered.',
      average: 'Some dead ends are explored before the way out is found.',
      worst: 'Every open square is entered once, for example when there is no way out at all.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The visited marks mean no square is entered twice.',
        'From each square at most four moves are tried, a fixed amount of work.',
        'So the work grows in step with the number of squares in the maze. In the best case only the path is walked, which still grows with the size of the maze.',
      ],
    },
    space: {
      summary: 'A visited mark for every square, and up to one call per square on the call stack.',
      growth: 'linear',
      why: [
        'The visited marks take one place per square.',
        'The calls waiting on the call stack are the squares on the current path, which can be as long as the number of squares.',
      ],
    },
  },

  prosCons: {
    pros: [
      'It is guaranteed to find a way out if there is one, and to say there is none if there is not.',
      'It keeps only the current path, not every path, so it needs little memory.',
      'The same short pattern of choose, explore and undo works for many different problems.',
      'It gives up on a path at the first dead end instead of trying every combination blindly.',
    ],
    cons: [
      'The path it finds depends on the order of the moves, and is often not the shortest.',
      'Without visited marks it can walk in circles for ever.',
      'In problems where choices can be combined in many ways, the search space grows exponentially.',
    ],
  },

  mistakes: [
    {
      title: 'No visited marks',
      text: 'Without marking squares, the search can step right, then left back onto the same square, then right again, without end. Mark every square when it is entered, and treat a marked square as a wall.',
    },
    {
      title: 'Forgetting to undo',
      text: 'When a square turns out to be a dead end, it must be taken back off the path. Without `path.pop()`, the path that is printed at the end still holds every dead end that was tried.',
      wrong: {
        javascript: `const maze = ['..#', '.##', '...']
const visited = [[false, false, false], [false, false, false], [false, false, false]]
const path = []

function explore(row, column) {
  if (row > 2 || column > 2 || maze[row][column] === '#' || visited[row][column]) {
    return false
  }
  visited[row][column] = true
  path.push(row + ',' + column)
  if (row === 2 && column === 2) {
    return true
  }
  return explore(row, column + 1) || explore(row + 1, column)
}

explore(0, 0)
console.log(path.join(' '))
`,
      },
      right: {
        javascript: `const maze = ['..#', '.##', '...']
const visited = [[false, false, false], [false, false, false], [false, false, false]]
const path = []

function explore(row, column) {
  if (row > 2 || column > 2 || maze[row][column] === '#' || visited[row][column]) {
    return false
  }
  visited[row][column] = true
  path.push(row + ',' + column)
  if (row === 2 && column === 2) {
    return true
  }
  if (explore(row, column + 1) || explore(row + 1, column)) {
    return true
  }
  path.pop()
  return false
}

explore(0, 0)
console.log(path.join(' '))
`,
      },
    },
    {
      title: 'Expecting the shortest way',
      text: 'Backtracking returns the first way out it comes across, which depends on the order the moves are tried in. It may wander a long way round. If the shortest way is needed, a different search is needed.',
    },
  ],

  applications: [
    {
      title: 'Puzzles',
      text: 'Programs that solve number puzzles fill in one empty square at a time, check that nothing clashes, and step back when a square has no number left that fits.',
    },
    {
      title: 'Timetables',
      text: 'Giving every exam a time slot so that no student has two at once can be done by placing one exam at a time and moving an exam back out when the ones after it cannot be placed.',
    },
    {
      title: 'Games with hidden mazes',
      text: 'Characters in simple games find their way through levels the same way: try a direction, and turn back at a dead end.',
    },
  ],

  interview: [
    {
      id: 'backtracking-intro-what',
      level: 'beginner',
      type: 'concept',
      question: 'What is backtracking? Describe the steps every backtracking function follows.',
      expects:
        'Building a solution one choice at a time, exploring each choice recursively, and undoing it when it leads to a dead end, then trying the next choice. The steps: reject invalid states, record complete solutions, otherwise for each choice make it, recurse, undo it.',
      approach: 'Describe it with a maze first, then state the general pattern.',
      steps: [
        'Make one choice, such as a move in a maze.',
        'Explore everything that follows from it with a recursive call.',
        'If that call finds no solution, undo the choice and try the next.',
        'Stop when a solution is found, or when every choice has been tried.',
      ],
      why: 'Undoing only the last choice keeps every earlier choice that may still be right, so nothing is explored twice and nothing is missed.',
      alternatives: [],
      hints: ['What do you do at a dead end in a maze?', 'What must be undone before trying the next choice?'],
      followUps: ['How is it different from trying every combination?', 'Where does the call stack come in?'],
    },
    {
      id: 'backtracking-intro-escape',
      level: 'intermediate',
      type: 'coding',
      question: 'Given a grid of strings, where . is open and # is a wall, return true if you can walk from the top left to the bottom right moving up, down, left or right. Write it as `canEscape(maze)`, where maze is an array of strings, one for each row.',
      expects:
        'A recursive search from the start that rejects squares off the grid, walls and visited squares, marks each square it enters, returns true at the goal, and tries the four moves. O(rows × columns) time and space.',
      approach: 'Write the reject checks first, then the goal check, then the four moves.',
      steps: [
        'Keep a visited mark for every square.',
        'In explore(row, column): return false off the grid, on a wall, or on a visited square.',
        'Mark the square. Return true if it is the bottom right.',
        'Return true if any of the four moves returns true; otherwise return false.',
      ],
      code: {
        javascript: `function canEscape(maze) {
  const rows = maze.length
  const columns = maze[0].length
  const visited = maze.map((line) => line.split('').map(() => false))

  function explore(row, column) {
    if (row < 0 || row >= rows || column < 0 || column >= columns) return false
    if (maze[row][column] === '#' || visited[row][column]) return false
    visited[row][column] = true
    if (row === rows - 1 && column === columns - 1) return true
    return explore(row, column + 1) || explore(row + 1, column) || explore(row, column - 1) || explore(row - 1, column)
  }

  return explore(0, 0)
}

console.log(canEscape(['..#', '#..', '#..']))
`,
      },
      why: 'Every reachable square is entered once, so the search either reaches the goal or runs out of squares, and both answers are correct.',
      complexity: { time: 'O(rows × columns).', space: 'O(rows × columns) for the marks and the call stack.' },
      alternatives: ['Keep a list of squares still to visit instead of recursive calls, which avoids a deep call stack on big grids.'],
      hints: ['What stops the search going in circles?', 'Which three things make a square not a way forward?'],
      run: {
        kind: 'function',
        functionName: 'canEscape',
        starter: {
          javascript: `function canEscape(maze) {
  // Return true if there is a way from the top left square to the bottom right one.
  return true
}
`,
        },
        tests: [
          { args: [['..', '..']], returns: true },
          { args: [['.#', '#.']], returns: false },
          { args: [['.']], returns: true },
          { args: [['#.']], returns: false },
          { args: [['..#', '#..', '#..']], returns: true },
          { args: [['..#.', '.##.', '#...', '...#']], returns: false },
        ],
      },
      followUps: ['How would you return the path, not just true?', 'What if the grid had a million squares?'],
    },
    {
      id: 'backtracking-intro-shortest',
      level: 'intermediate',
      type: 'concept',
      question: 'Does this kind of backtracking search find the shortest way through a maze? Why or why not?',
      expects:
        'No. It follows each choice as deep as it goes and returns the first way out it reaches, which depends on the order of the moves. A shorter way may sit behind a move it would have tried later. Finding the shortest needs a search that explores all squares at distance 1, then 2, and so on.',
      approach: 'Think of a maze with two ways out of different lengths, and which one is tried first.',
      steps: [
        'The search goes as far as possible along its first move before trying the second.',
        'If the first move leads to a long way out, it returns that one and never looks at the second.',
        'So the answer depends on the order of the moves, not on the length.',
        'A search that spreads out evenly, one distance at a time, finds the shortest.',
      ],
      why: 'Backtracking stops at the first success, and nothing in it compares the lengths of different paths.',
      alternatives: ['Search every path and keep the shortest: correct, but it can be exponentially slow.'],
      hints: ['Draw a maze with a short way down and a long way right. Which does a right-first search find?', 'Backtracking stops at the first way out it reaches, and which one that is depends on the order of the moves, not on the length.'],
      followUps: ['How would you find every way out?', 'How would you make it stop early once a shorter path is impossible?'],
    },
  ],

  exercises: [
    {
      id: 'backtracking-intro-can-escape',
      title: 'Is there a way out?',
      level: 'beginner',
      kind: 'function',
      functionName: 'canEscape',
      prompt: [
        'A maze is an array of strings of the same length: `.` is an open square and `#` is a wall. You start at the top left and the way out is the bottom right. You may move up, down, left or right, one square at a time.',
        'Write a function `canEscape(maze)` that returns true if there is a way out and false if there is not.',
      ],
      examples: [
        { input: "canEscape(['..', '..'])", output: 'true' },
        { input: "canEscape(['.#', '#.'])", output: 'false', note: 'Both moves from the start hit a wall.' },
      ],
      constraints: ['The maze has 1 to 6 rows of 1 to 6 squares.', 'The start or the way out may itself be a wall.'],
      starter: {
        javascript: `function canEscape(maze) {
  return true
}
`,
      },
      tests: [
        { args: [['..', '..']], returns: true },
        { args: [['.#', '#.']], returns: false },
        { args: [['.']], returns: true },
        { args: [['#.']], returns: false },
        { args: [['...', '.#.', '...']], returns: true },
        { args: [['..#', '#..', '#..']], returns: true },
        { args: [['...#', '##.#', '....']], returns: true },
        { args: [['..#.', '.##.', '#...', '...#']], returns: false },
      ],
      hints: [
        'Write a function inside canEscape that explores from one square, and call it on 0, 0.',
        'Return false off the edge, on a wall, or on a square already visited. Mark a square when you enter it.',
        'Return true at the bottom right; otherwise return whether any of the four moves finds the way.',
      ],
      solutions: [
        {
          title: 'Backtracking with visited marks',
          code: {
            javascript: `function canEscape(maze) {
  const rows = maze.length
  const columns = maze[0].length
  const visited = maze.map((line) => line.split('').map(() => false))

  function explore(row, column) {
    if (row < 0 || row >= rows || column < 0 || column >= columns) {
      return false
    }
    if (maze[row][column] === '#' || visited[row][column]) {
      return false
    }
    visited[row][column] = true
    if (row === rows - 1 && column === columns - 1) {
      return true
    }
    return explore(row, column + 1) || explore(row + 1, column) || explore(row, column - 1) || explore(row - 1, column)
  }

  return explore(0, 0)
}
`,
          },
          explanation:
            'Each call rejects squares that are not a way forward, marks the square it stands on, and tries the four moves. `||` stops at the first move that finds the way out. Because of the marks, every square is entered at most once, so the search always ends.',
          complexity: { time: 'O(rows × columns).', space: 'O(rows × columns).' },
        },
      ],
    },
    {
      id: 'backtracking-intro-count-paths',
      title: 'Every way out',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countPaths',
      prompt: [
        'Using the same kind of maze, count every different way from the top left to the bottom right that never steps on the same square twice. Write `countPaths(maze)`.',
        'This time a square must be unmarked again when you step back from it: a square that was a dead end on one path may be part of another path.',
      ],
      examples: [
        { input: "countPaths(['..', '..'])", output: '2', note: 'Right then down, or down then right.' },
        { input: "countPaths(['...', '...', '...'])", output: '12' },
      ],
      constraints: ['The maze has 1 to 4 rows of 1 to 4 squares.', 'A maze whose start is a wall has 0 ways.'],
      starter: {
        javascript: `function countPaths(maze) {
  return 1
}
`,
      },
      tests: [
        { args: [['..', '..']], returns: 2 },
        { args: [['...', '...', '...']], returns: 12 },
        { args: [['...', '.#.', '...']], returns: 2 },
        { args: [['.#', '#.']], returns: 0 },
        { args: [['.']], returns: 1 },
        { args: [['#.']], returns: 0 },
        { args: [['....', '....', '....', '....']], returns: 184 },
      ],
      hints: [
        'Return 0 for a square you cannot enter and 1 for the way out.',
        'Otherwise mark the square, add up the counts of the four moves, then unmark it.',
        'Unmarking is the undo step: it lets other paths use the square.',
      ],
      solutions: [
        {
          title: 'Mark, count every move, unmark',
          code: {
            javascript: `function countPaths(maze) {
  const rows = maze.length
  const columns = maze[0].length
  const visited = maze.map((line) => line.split('').map(() => false))

  function walk(row, column) {
    if (row < 0 || row >= rows || column < 0 || column >= columns) {
      return 0
    }
    if (maze[row][column] === '#' || visited[row][column]) {
      return 0
    }
    if (row === rows - 1 && column === columns - 1) {
      return 1
    }
    visited[row][column] = true
    const total = walk(row, column + 1) + walk(row + 1, column) + walk(row, column - 1) + walk(row - 1, column)
    visited[row][column] = false
    return total
  }

  return walk(0, 0)
}
`,
          },
          explanation:
            'Each call counts the ways out from its square without stepping on any square already on the current path. Marking a square before exploring and unmarking it after is the choose and undo of backtracking: the mark only lasts while the square is on the path being explored.',
          complexity: { time: 'Exponential in the number of squares: 184 paths for an open 4 by 4 grid.', space: 'O(rows × columns).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'maze',
    input: {
      maze: [
        [0, 0, 0, 0],
        [0, 1, 1, 0],
        [0, 0, 1, 1],
        [1, 0, 0, 0],
      ],
      order: 'right',
    },
    intro: 'The lesson’s maze, searched trying right first. Watch the path grow along the top, hit a dead end, and step back to the start before going down.',
  },

  experiment: {
    visualizer: 'maze',
    intro: 'Change the maze, or the order the moves are tried in, and run the search again. 0 is an open square and 1 a wall.',
    tasks: [
      'Search the example with down tried first. Does it meet any dead ends this time? Is the way out the same?',
      'Turn the square at row 2, column 1 into a wall. Predict what the search will do, then check.',
      'Make a maze with no way out. How many squares are tried before the search gives up?',
      'Make a 3 by 3 maze with no walls. Which way out does right-first find, and is it a shortest one?',
    ],
  },

  quiz: [
    {
      id: 'backtracking-intro-quiz-path',
      type: 'output',
      question: 'This search only moves right or down. What does it print?',
      code: {
        javascript: `const maze = ['.#', '..']
const path = []

function explore(row, column) {
  if (row > 1 || column > 1 || maze[row][column] === '#') {
    return false
  }
  path.push(row + ',' + column)
  if (row === 1 && column === 1) {
    return true
  }
  if (explore(row, column + 1) || explore(row + 1, column)) {
    return true
  }
  path.pop()
  return false
}

console.log(explore(0, 0))
console.log(path.join(' '))
`,
      },
      answer: ['true', '0,0 1,0 1,1'],
      why: 'From 0,0, right is a wall, so it goes down to 1,0, then right to 1,1, the way out. The path holds the three squares it stood on.',
    },
    {
      id: 'backtracking-intro-quiz-dead-end',
      type: 'choice',
      question: 'The search reaches a square where every move is a wall, the edge or a visited square. What does it do?',
      options: [
        { text: 'Takes the square off the path and returns false, so the square before tries its next move.', correct: true, why: 'That is the step back of backtracking: undo the last choice, and carry on from the one before.' },
        { text: 'Starts the whole search again from the beginning.', why: 'Starting again would throw away every earlier choice, even the right ones. Backtracking only undoes the last one.' },
        { text: 'Stops and reports that there is no way out.', why: 'This is only one dead end. Other choices earlier on the path may still lead out.' },
        { text: 'Removes the visited marks from every square.', why: 'The marks stay, so that the search never wastes time going back into the dead end.' },
      ],
    },
    {
      id: 'backtracking-intro-quiz-undo',
      type: 'bug',
      question: 'This should print the way out, 0,0 1,0 2,0 2,1 2,2. It prints the dead end 0,1 as well. Which line is wrong?',
      code: {
        javascript: `const maze = ['..#', '.##', '...']
const visited = [[false, false, false], [false, false, false], [false, false, false]]
const path = []

function explore(row, column) {
  if (row > 2 || column > 2 || maze[row][column] === '#' || visited[row][column]) {
    return false
  }
  visited[row][column] = true
  path.push(row + ',' + column)
  if (row === 2 && column === 2) {
    return true
  }
  if (explore(row, column + 1) || explore(row + 1, column)) {
    return true
  }
  path.slice(0, -1)
  return false
}

explore(0, 0)
console.log(path.join(' '))
`,
      },
      line: 17,
      fixed: {
        javascript: `const maze = ['..#', '.##', '...']
const visited = [[false, false, false], [false, false, false], [false, false, false]]
const path = []

function explore(row, column) {
  if (row > 2 || column > 2 || maze[row][column] === '#' || visited[row][column]) {
    return false
  }
  visited[row][column] = true
  path.push(row + ',' + column)
  if (row === 2 && column === 2) {
    return true
  }
  if (explore(row, column + 1) || explore(row + 1, column)) {
    return true
  }
  path.pop()
  return false
}

explore(0, 0)
console.log(path.join(' '))
`,
      },
      fixedPrints: ['0,0 1,0 2,0 2,1 2,2'],
      why: 'slice makes a new, shorter copy and leaves path as it was, so the dead end 0,1 is never taken off. pop removes the last square from path itself: that is the undo step.',
    },
    {
      id: 'backtracking-intro-quiz-mark',
      type: 'blank',
      question: 'Fill in the gap so that the search marks each square it enters, and prints true.',
      code: {
        javascript: `const maze = ['...', '...']
const visited = [[false, false, false], [false, false, false]]

function explore(row, column) {
  if (row < 0 || row > 1 || column < 0 || column > 2 || visited[row][column]) {
    return false
  }
  visited[row][column] = ___
  if (row === 1 && column === 2) {
    return true
  }
  return explore(row, column + 1) || explore(row + 1, column) || explore(row, column - 1) || explore(row - 1, column)
}

console.log(explore(0, 0))
`,
      },
      answers: ['true'],
      prints: ['true'],
      why: 'Marking the square as visited means no later call can step back onto it, which is what stops the search going round in circles.',
    },
    {
      id: 'backtracking-intro-quiz-shortest',
      type: 'choice',
      question: 'A maze has a short way out going down and a long way going right. A search that tries right first will return:',
      options: [
        { text: 'The long way, if it leads out: it is tried first, and the search stops at the first way out.', correct: true, why: 'Backtracking follows its first choice as far as it goes and stops at the first success.' },
        { text: 'The short way, because backtracking always finds the shortest.', why: 'Nothing in backtracking compares lengths. It finds a way, not the best way.' },
        { text: 'Both ways.', why: 'It returns as soon as one way is found, unless it is written to collect them all.' },
        { text: 'Neither, because two ways out confuse it.', why: 'It simply returns the first one it reaches.' },
      ],
    },
    {
      id: 'backtracking-intro-quiz-order',
      type: 'order',
      question: 'Put the parts of a backtracking call in the order they happen.',
      steps: [
        'Return false if this state is not allowed.',
        'Make the choice: mark the square and add it to the path.',
        'Return true if this is a complete answer.',
        'Try each next move with a recursive call.',
        'If none worked, undo the choice and return false.',
      ],
      why: 'Reject first, so nothing is changed for a square that is not a way forward. Undo last, only when every move from here has failed.',
    },
  ],

  takeaways: [
    'Backtracking makes one choice at a time, follows it as far as it leads, and undoes it at a dead end.',
    'Every backtracking function has the same shape: reject, accept a complete answer, or choose, explore and undo.',
    'The call stack remembers the current path and where to step back to.',
    'Visited marks stop a maze search from walking in circles, so every square is entered once.',
    'It finds a way out, not necessarily the shortest, and the order of the choices decides which one.',
  ],

  related: [
    { lesson: 'recursion-trees', why: 'The choices backtracking explores form a tree of calls.' },
    { lesson: 'the-call-stack', why: 'Where the current path is kept while the search goes deeper.' },
    { lesson: 'two-dimensional-arrays', why: 'Grids of rows and columns, like the maze.' },
    { lesson: 'subsets', why: 'Backtracking where every path is an answer, and the marks are undone.' },
  ],
}
