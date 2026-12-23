// Lesson 2 of "Dynamic programming". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'memoization-vs-tabulation',
  module: 'dynamic-programming',
  title: 'Memoization and tabulation',
  summary:
    'Dynamic programming can start from the big question and write answers down as calls need them, or start from the smallest questions and fill a table upwards with a loop, with no calls waiting at all.',

  terms: [
    {
      term: 'top-down',
      meaning: 'Starting from the big question and breaking it into smaller ones only as they are needed, as a function that calls itself with a memo does.',
    },
    {
      term: 'bottom-up',
      meaning: 'Starting from the smallest questions and working up to the big one, each answer built from answers already worked out.',
    },
    {
      term: 'tabulation',
      meaning: 'Dynamic programming done bottom-up: a loop fills a table of answers from the smallest question to the big one, in an order where every answer a place needs is already in the table.',
    },
    {
      term: 'optimal substructure',
      meaning: 'A problem has it when its best answer is made of best answers to smaller problems, so knowing the best answer to each smaller problem is enough to build the best answer to the big one.',
    },
  ],

  intro: [
    'The last lesson wrote answers down while the function called itself: fib(6) asked for fib(5), which asked for fib(4), and every answer went into the memo as it came back. That was one way of doing dynamic programming.',
    'This lesson shows the other way, which turns the work round. A loop starts from fib(0) and fib(1), which need nothing, and fills in fib(2), fib(3) and so on, each from the two answers just before it, until it reaches the one you asked for. No call ever waits for another. Then it compares the two ways, and names the property a "best answer" problem must have for either of them to work.',
  ],

  why: [
    'A memo keeps the calls of the function that calls itself, and calls wait for each other on the call stack. fib(1000000) with a memo needs a million calls waiting at once, far more than the call stack holds, so it stops with a RangeError. A loop needs no waiting calls at all.',
    'Calls also cost time of their own, and a memo has to be looked up on every one of them. A loop that reads a list by position does less work for the same answers. Knowing both ways lets you pick the one that fits: the memo is quicker to write, the loop is safer and usually faster.',
  ],

  analogy: [
    'A friend asks you for line 6 of a list. Line 0 holds 0, line 1 holds 1, and every later line is the sum of the two lines above it. You have a notebook, and there are two ways to fill it in.',
    'The first: you look for line 6. It is empty, so you need lines 5 and 4. Line 5 is empty too, so you need lines 4 and 3, and so on down, with a pile of questions waiting in your head. As each answer comes back you write it down, so no line is worked out twice.',
    'The second: you ignore the question for a moment and write line 0 and line 1, which you know. Then you write line 2 from the two lines above it, then line 3, then line 4, never needing a line that is not on the page already. When you write line 6, the answer is simply the last note on the page. Nothing was ever waiting.',
  ],

  beginner: [
    'Both ways solve each smaller problem once and write its answer down. The difference is the direction they travel in.',
    'fib with a memo is **top-down**. It starts from the big question at the top, fib(6), and goes down to smaller questions only when one is needed. The answers are written down on the way back up.',
    'The other direction is **bottom-up**: start from the smallest questions, fib(0) and fib(1), and work up to the big one. Dynamic programming done bottom-up, with a loop filling a table of answers, is called **tabulation**. The table here is an ordinary list, and `table[i]` holds fib(i).',
    {
      type: 'code',
      code: {
        javascript: `function fib(n) {
  const table = [0, 1]
  for (let i = 2; i <= n; i++) {
    table.push(table[i - 1] + table[i - 2])
  }
  return table[n]
}

console.log(fib(6))
console.log(fib(50))
`,
      },
      caption: 'Prints 8, then 12586269025.',
    },
    'The table starts with the two base cases. Then the loop fills place 2, place 3 and so on, each from the two places just before it. For fib(6) the table ends up as 0, 1, 1, 2, 3, 5, 8: seven places, each filled once.',
    'The one thing tabulation needs you to get right is the order. Every place reads places i − 1 and i − 2, which have smaller numbers, and the loop goes upwards, so whenever a place is filled, the places it needs are already there. Choosing an order with that property is most of the work of writing a table.',
    'Here is what the three ways cost on fib(6), counted by running them: the plain function makes 25 calls, the memo makes 11 calls, 3 of them answered from the memo, and the table fills 7 places with no calls at all.',
    'Many dynamic programming problems ask for the best of something: the fewest coins, the most money, the quickest route. For those there is a second condition. Say the quickest way from home to school passes the shop. Then its first part, from home to the shop, must be the quickest way to the shop, because if there were a quicker one, you could swap it in and the whole trip would get quicker. A problem whose best answer is made of best answers to smaller problems has **optimal substructure**. That is what lets a table keep only the best answer for each smaller problem and forget the rest.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the notebook',
      text: 'Top-down is looking for line 6 and chasing the empty lines it needs, writing each down as it is found. Bottom-up is writing line 0, line 1, line 2 in order, each from the lines above it, until line 6 is the last one written.',
    },
  ],

  technical: [
    'Both ways do the same adding: n − 1 additions for fib(n). They differ in everything around it.',
    {
      type: 'table',
      head: ['What', 'Memoization (top-down)', 'Tabulation (bottom-up)'],
      rows: [
        ['Shape of the code', 'The recursive definition, plus a memo', 'A loop over the places of a table'],
        ['Order', 'Worked out by the calls themselves', 'Chosen by you, so each place’s needs come first'],
        ['Which smaller problems', 'Only the ones the big question reaches', 'Every place in the table'],
        ['Call stack', 'Up to n calls waiting at once', 'None'],
        ['Memory', 'The memo plus the waiting calls', 'The table, and sometimes only its last few places'],
      ],
      caption: 'The same answers, worked out in two directions',
    },
    'The call stack is the difference you meet first. This program works out the last digit of fib(1000000) both ways. The last digit of a sum depends only on the last digits of the two numbers, so `% 10` keeps every number small.',
    {
      type: 'code',
      code: {
        javascript: `const memo = new Map()

function lastDigitMemo(n) {
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  const digit = (lastDigitMemo(n - 1) + lastDigitMemo(n - 2)) % 10
  memo.set(n, digit)
  return digit
}

function lastDigitTable(n) {
  const table = [0, 1]
  for (let i = 2; i <= n; i++) {
    table.push((table[i - 1] + table[i - 2]) % 10)
  }
  return table[n]
}

try {
  console.log(lastDigitMemo(1000000))
} catch (error) {
  console.log(error.name)
}
console.log(lastDigitTable(1000000))
`,
      },
      caption: 'Prints RangeError, then 5.',
    },
    'Top-down still has real strengths. It is the quickest to write, because it is the recursive definition with two lines added. And it works out only the smaller problems the big question really reaches, which matters when the table would be huge and mostly unused. Bottom-up wins on deep problems, avoids the cost of the calls, and, because the order is in your hands, lets you throw away places that will never be read again: fib needs only the last two.',
    'Optimal substructure, stated exactly: the best answer to a problem is one of a few choices, each combined with the best answer to a smaller problem. The quickest route has it. The longest route that never visits a place twice does not: the longest route from A to C through B is usually not the longest route from A to B followed by B to C, because the longest way to B may already pass through C. A table of best answers would build the wrong thing.',
    'Counting problems, such as "how many ways are there", do not ask for a best answer, so they need no optimal substructure. They need a different promise: that the smaller problems split the ways into groups that do not overlap, so the counts can be added. Either way, the overlapping subproblems are what make writing answers down pay.',
  ],

  figures: [
    {
      figure: 'top-down-bottom-up',
      caption:
        'Two directions for fib(6). Top-down calls from fib(6) down to fib(0), and the answers come back up. Bottom-up fills a table from place 0 to place 6, each place from the two before it: place 6 is 5 + 3 = 8.',
    },
  ],

  walkthrough: {
    intro: 'fib(6) by tabulation, the same code the demonstration runs, printing each place as it is filled.',
    code: {
      javascript: `function fib(n) {
  const table = []
  for (let i = 0; i <= n; i++) {
    if (i <= 1) {
      table.push(i)
    } else {
      table.push(table[i - 1] + table[i - 2])
    }
    console.log('place ' + i + ': ' + table[i])
  }
  return table[n]
}

console.log('fib(6) is ' + fib(6))
`,
    },
    steps: [
      { lines: [14], text: 'The program calls fib(6). The print waits for the answer.' },
      { lines: [1, 2], text: 'The table starts empty. It will hold fib(0) at place 0, fib(1) at place 1, and so on.' },
      { lines: [3], text: 'The loop goes from i = 0 up to i = 6: the smallest question first.' },
      { lines: [4, 5], text: 'Places 0 and 1 are base cases. Their answers are their own numbers, 0 and 1, pushed straight in.' },
      { lines: [9], text: 'Each place is printed as soon as it is filled: place 0: 0, then place 1: 1.' },
      { lines: [6, 8], text: 'Place 2 reads places 1 and 0, both already filled because the loop goes upwards: 1 + 0 is 1.' },
      { lines: [9], text: 'It prints place 2: 1.' },
      { lines: [3, 10], text: 'Places 3 to 6 are filled the same way, each from the two before it: 2, 3, 5 and 8, each printed as it is filled.' },
      { lines: [11], text: 'The loop is done. fib(6) is the last place, table[6], which is 8.' },
      { lines: [14], text: 'The program prints fib(6) is 8.' },
    ],
    output: ['place 0: 0', 'place 1: 1', 'place 2: 1', 'place 3: 2', 'place 4: 3', 'place 5: 5', 'place 6: 8', 'fib(6) is 8'],
  },

  complexity: {
    time: {
      summary: 'The table fills n + 1 places, each with at most one addition: O(n), the same as the memo but with no calls.',
      best: 'There is no lucky input: every place from 0 to n is filled once.',
      average: 'n + 1 places, each a push and at most one addition.',
      worst: 'The same n + 1 places. The loop never goes back.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The loop runs once for each i from 0 to n.',
        'Each place reads two places by position and adds them: a fixed amount of work.',
        'The memo does the same additions, plus about 2n calls and memo look-ups around them.',
      ],
    },
    space: {
      summary: 'The table holds n + 1 answers. There are no waiting calls.',
      growth: 'linear',
      why: [
        'One place for each value from 0 to n, all kept until the end.',
        'The memo way keeps about as many answers and also up to n calls on the call stack.',
        'Only the last two places are ever read again, so keeping just two numbers would do, as later lessons show.',
      ],
    },
  },

  prosCons: {
    pros: [
      'A loop needs no calls waiting on the call stack, so tabulation never overflows it however big n is.',
      'No function calls and no memo look-ups: reading a list by position is cheap.',
      'The order is in your hands, so places that will never be read again can be thrown away.',
      'The table is easy to print and check, place by place.',
    ],
    cons: [
      'You must find an order in which every place’s needs are filled first, which is not always obvious.',
      'It fills every place, even ones the big question never needs.',
      'It reads less like the definition of the problem than the top-down version.',
    ],
  },

  mistakes: [
    {
      title: 'Filling the table in the wrong order',
      text: 'A place must only read places that are already filled. Going downwards reads empty places, which are `undefined`, and adding `undefined` gives `NaN`, which then spreads through the table.',
      wrong: {
        javascript: `const n = 6
const table = [0, 1]
for (let i = n; i >= 2; i--) {
  table[i] = table[i - 1] + table[i - 2]
}
console.log(table[n])
`,
      },
      right: {
        javascript: `const n = 6
const table = [0, 1]
for (let i = 2; i <= n; i++) {
  table[i] = table[i - 1] + table[i - 2]
}
console.log(table[n])
`,
      },
    },
    {
      title: 'Stopping one place short',
      text: 'The answer for n is in place n, so the loop must reach it: `i <= n`, not `i < n`. With `<` the last place is never filled and `table[n]` is `undefined`.',
    },
    {
      title: 'Keeping only the best when the best is not built from best parts',
      text: 'A table of best answers is only right for problems with optimal substructure. For the longest route that never visits a place twice, keeping the longest route to each place gives wrong answers, because the longest way to one place may block the rest of the route.',
    },
  ],

  applications: [
    {
      title: 'Spreadsheets',
      text: 'A spreadsheet works out each cell from the cells its formula refers to, so it must work them out in an order where every cell a formula reads is done first: the same ordering problem a table has.',
    },
    {
      title: 'Shortest routes',
      text: 'Floyd–Warshall is tabulation: each round lets one more node be a stop on the way and builds on the distances the earlier rounds wrote in the table. It works because routes have optimal substructure: every part of a shortest path is itself a shortest path.',
    },
    {
      title: 'Breaking a paragraph into lines',
      text: 'TeX, Donald Knuth’s typesetting system, chooses where to end each line of a paragraph with a method by Knuth and Michael Plass: it works out the best way to set the paragraph up to each place a line could end, from the best ways up to the earlier places.',
    },
  ],

  interview: [
    {
      id: 'memoization-vs-tabulation-which',
      level: 'beginner',
      type: 'concept',
      question: 'What is the difference between memoization and tabulation, and when would you choose each?',
      expects:
        'Memoization is top-down: the recursive function with a memo, solving smaller problems only as they are reached. Tabulation is bottom-up: a loop filling a table from the base cases in an order where every needed answer is ready. Choose memoization for a quick, readable solution or when few states are reached; choose tabulation for deep recursion, speed, or to keep only the last few answers.',
      approach: 'Compare the direction, the order, the call stack and which smaller problems get solved.',
      steps: [
        'Both solve each smaller problem once and store its answer.',
        'Top-down follows the recursive definition and lets the calls find the order.',
        'Bottom-up needs an explicit order but uses no call stack.',
        'Pick by depth, by how many states are reached, and by whether memory can be saved.',
      ],
      why: 'They do the same useful work; the difference is in the calls around it, the order, and what can be thrown away.',
      alternatives: [],
      hints: ['Which one can overflow the call stack?', 'Which one might skip some smaller problems?'],
      followUps: ['How would you turn a memoized function into a table?', 'Can you keep less than the whole table?'],
    },
    {
      id: 'memoization-vs-tabulation-steps-down',
      level: 'intermediate',
      type: 'coding',
      question: 'From n you may subtract 1, halve it if even, or divide by 3 if 3 divides it. Write `steps(n)`, the fewest moves to reach 1, bottom-up, so that `steps(1000000)` works.',
      expects:
        'A table where place i holds the fewest moves from i to 1, filled from 2 upwards. Each place reads i − 1, i / 2 and i / 3, all smaller than i, so they are already filled. O(n) time and memory, no recursion.',
      approach: 'Write the top-down rule first, then notice that every number it reads is smaller, so filling upwards works.',
      steps: [
        'table[1] = 0. Place 0 is never used.',
        'For i from 2 to n: best = table[i − 1], then the smaller of that and table[i / 2] or table[i / 3] where allowed.',
        'table[i] = best + 1.',
        'Return table[n].',
      ],
      code: {
        javascript: `function steps(n) {
  const table = [0, 0]
  for (let i = 2; i <= n; i++) {
    let best = table[i - 1]
    if (i % 2 === 0) {
      best = Math.min(best, table[i / 2])
    }
    if (i % 3 === 0) {
      best = Math.min(best, table[i / 3])
    }
    table.push(best + 1)
  }
  return table[n]
}

console.log(steps(10))
console.log(steps(1000000))
`,
      },
      why: 'Every move makes the number smaller, so filling places in increasing order always has the places it needs. It has optimal substructure: after the first move, the rest must be the fewest moves from where you land.',
      complexity: { time: 'O(n): n places, each trying at most three moves.', space: 'O(n) for the table.' },
      alternatives: ['Top-down with a memo is shorter but goes n calls deep and overflows for a million.'],
      hints: ['Which places does place i read? Are they smaller or bigger than i?', 'Fill the table in increasing order from 2.'],
      run: {
        kind: 'function',
        functionName: 'steps',
        starter: {
          javascript: `function steps(n) {
  // Return the fewest moves that take n down to 1, filling a table from the bottom up
  return 0
}
`,
        },
        tests: [
          { args: [1], returns: 0 },
          { args: [2], returns: 1 },
          { args: [10], returns: 3 },
          { args: [15], returns: 4 },
          { args: [100], returns: 7 },
          { args: [1000000], returns: 19 },
        ],
      },
      followUps: ['Can you also print the numbers on the way down?', 'Could you keep less than the whole table here?'],
    },
    {
      id: 'memoization-vs-tabulation-substructure',
      level: 'intermediate',
      type: 'concept',
      question: 'What is optimal substructure? Give a problem that has it and one that does not.',
      expects:
        'A best answer made of best answers to smaller problems. Shortest routes have it: any part of a shortest route is a shortest route between its ends, or it could be swapped for a shorter part. The longest route that never repeats a place lacks it: the longest route to a middle place may use places the rest of the route needs, so best parts do not combine into a best whole.',
      approach: 'Take a best answer, cut it in two, and ask whether each part must be best for its own smaller problem.',
      steps: [
        'Cut a shortest route from A to C at B.',
        'If the A-to-B part were not shortest, swapping in a shorter one would shorten the whole route: impossible.',
        'For the longest route without repeats, the longest A-to-B route might pass through C, so it cannot be part of a route that ends at C.',
      ],
      why: 'Dynamic programming keeps only one best answer per smaller problem, so it is only right when best wholes are built from best parts.',
      alternatives: [],
      hints: ['Try cutting a best answer in two.', 'What could stop two best parts from fitting together?'],
      followUps: ['Does a counting problem need optimal substructure?', 'Which graph lessons relied on it?'],
    },
  ],

  exercises: [
    {
      id: 'memoization-vs-tabulation-triangle',
      title: 'The cheapest way down a triangle',
      level: 'intermediate',
      kind: 'function',
      functionName: 'cheapestPath',
      prompt: [
        'A triangle of numbers is given as a list of rows: the first row has 1 number, the next 2, and so on. Start at the top. At each step go down to one of the two numbers just below: the one at the same position, or the one at the next position. The cost of a way down is the sum of the numbers on it.',
        'Write `cheapestPath(triangle)`: the smallest cost of a way from the top to the bottom row. Always stepping to the smaller of the two numbers below is not enough. Try both directions: top-down with a memo, and bottom-up from the last row.',
      ],
      examples: [
        { input: 'cheapestPath([[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]])', output: '11', note: '2 + 3 + 5 + 1.' },
        { input: 'cheapestPath([[1], [2, 3], [9, 9, 1]])', output: '5', note: 'Going to 2 looks cheaper, but 1 + 3 + 1 is best.' },
      ],
      constraints: ['The triangle has from 1 to 12 rows.', 'The numbers are whole numbers from -50 to 50.'],
      starter: {
        javascript: `function cheapestPath(triangle) {
  // This always steps to the smaller number below. It is not always right.
  let column = 0
  let total = triangle[0][0]
  for (let row = 1; row < triangle.length; row++) {
    if (triangle[row][column + 1] < triangle[row][column]) {
      column = column + 1
    }
    total = total + triangle[row][column]
  }
  return total
}
`,
      },
      tests: [
        { args: [[[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]], returns: 11 },
        { args: [[[5]]], returns: 5 },
        { args: [[[1], [2, 3], [9, 9, 1]]], returns: 5 },
        { args: [[[-1], [2, 3], [1, -1, -3]]], returns: -1 },
        { args: [[[0], [0, 0], [0, 0, 0]]], returns: 0 },
        { args: [[[7], [3, 8], [8, 1, 0], [2, 7, 4, 4], [4, 5, 2, 6, 5]]], returns: 17 },
      ],
      hints: [
        'The cheapest way down from a number is that number plus the cheaper of the cheapest ways down from the two numbers below it.',
        'Top-down: cost(row, column), with a memo keyed by row + \',\' + column. The bottom row is the base case.',
        'Bottom-up: start with a copy of the bottom row, and work upwards, replacing each row by its numbers plus the smaller of the two answers below.',
      ],
      solutions: [
        {
          title: 'Bottom-up, from the last row',
          code: {
            javascript: `function cheapestPath(triangle) {
  let below = triangle[triangle.length - 1].slice()
  for (let row = triangle.length - 2; row >= 0; row--) {
    const here = []
    for (let column = 0; column <= row; column++) {
      here.push(triangle[row][column] + Math.min(below[column], below[column + 1]))
    }
    below = here
  }
  return below[0]
}
`,
          },
          explanation:
            'The answers for the bottom row are the numbers themselves. Each row above is worked out from the row below it, which is already finished, so the order is from the bottom up. When the top row is reached it holds one answer: the cheapest way down from the top. Only one row of answers is kept at a time.',
          complexity: { time: 'O(n²) for n rows: every number is looked at once.', space: 'O(n): one row of answers.' },
        },
        {
          title: 'Top-down, with a memo',
          code: {
            javascript: `function cheapestPath(triangle) {
  const memo = new Map()
  function cost(row, column) {
    if (row === triangle.length - 1) {
      return triangle[row][column]
    }
    const key = row + ',' + column
    if (memo.has(key)) {
      return memo.get(key)
    }
    const answer = triangle[row][column] + Math.min(cost(row + 1, column), cost(row + 1, column + 1))
    memo.set(key, answer)
    return answer
  }
  return cost(0, 0)
}
`,
          },
          explanation:
            'The same rule written as a function that calls itself. Two different numbers above share a number below, so the subproblems overlap, and the memo makes each place be worked out once. The memo is made inside cheapestPath, so each triangle gets its own.',
          complexity: { time: 'O(n²): each place is worked out once.', space: 'O(n²) for the memo, and n calls deep.' },
        },
      ],
    },
    {
      id: 'memoization-vs-tabulation-last-digit',
      title: 'Too deep for a memo',
      level: 'beginner',
      kind: 'function',
      functionName: 'lastDigit',
      prompt: [
        'Write `lastDigit(n)`: the last digit of fib(n), for n up to 1,000,000. The last digit of a sum depends only on the last digits of the two numbers added, so you can keep only last digits with `% 10`.',
        'The starter is top-down with a memo. It is right for small n, but for a million it needs a million calls waiting at once, and stops with a RangeError. Rewrite it bottom-up.',
      ],
      examples: [
        { input: 'lastDigit(10)', output: '5', note: 'fib(10) is 55.' },
        { input: 'lastDigit(1000000)', output: '5' },
      ],
      constraints: ['n is a whole number from 0 to 1,000,000.'],
      starter: {
        javascript: `const memo = new Map()

function lastDigit(n) {
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  const digit = (lastDigit(n - 1) + lastDigit(n - 2)) % 10
  memo.set(n, digit)
  return digit
}
`,
      },
      tests: [
        { args: [0], returns: 0 },
        { args: [1], returns: 1 },
        { args: [7], returns: 3 },
        { args: [10], returns: 5 },
        { args: [60], returns: 0 },
        { args: [1000000], returns: 5 },
      ],
      hints: [
        'Which places does place i need? Are they before or after it?',
        'Start a list with [0, 1] and fill it upwards with a loop.',
        'Each new place is (table[i - 1] + table[i - 2]) % 10. Return table[n].',
      ],
      solutions: [
        {
          title: 'A table, filled upwards',
          code: {
            javascript: `function lastDigit(n) {
  const table = [0, 1]
  for (let i = 2; i <= n; i++) {
    table.push((table[i - 1] + table[i - 2]) % 10)
  }
  return table[n]
}
`,
          },
          explanation:
            'The same rule as the starter, filled from the smallest place up. Each place needs only the two before it, which are already in the table, and nothing waits on the call stack, so a million places are fine.',
          complexity: { time: 'O(n).', space: 'O(n): one digit for each place.' },
        },
        {
          title: 'Only the last two digits',
          code: {
            javascript: `function lastDigit(n) {
  let before = 0
  let last = 1
  if (n === 0) {
    return 0
  }
  for (let i = 2; i <= n; i++) {
    const next = (before + last) % 10
    before = last
    last = next
  }
  return last
}
`,
          },
          explanation:
            'Bottom-up lets you choose what to keep. Only the last two places are ever read again, so two variables are enough: they slide forward one place at a time.',
          complexity: { time: 'O(n).', space: 'O(1): two variables.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'fib-dp',
    input: { n: 6, method: 'table' },
    intro: 'fib(6) by tabulation, as in the walkthrough. Watch each place fill from left to right, with arrows from the two places it reads, and notice that no call is ever made.',
  },

  experiment: {
    visualizer: 'fib-dp',
    intro: 'Choose n and the way of working fib out. Compare the table with the memo on the same n: the same answer, worked out in two directions.',
    tasks: [
      'Choose fib(6) with a table. Predict how many places are filled before the answer is printed, then run it.',
      'Run fib(6) with a memo. Predict the most calls waiting at the same time, then find the step where the most are waiting. How many does the table ever have?',
      'In the table run, which two places does place 4 read? Predict them, then check the arrows.',
      'Set n to 0 and choose the table. Predict how many places it fills and what it prints, then check.',
    ],
  },

  quiz: [
    {
      id: 'memoization-vs-tabulation-quiz-direction',
      type: 'choice',
      question: 'Which of these is bottom-up?',
      options: [
        { text: 'A loop that fills places 0, 1, 2 and so on, each from places already filled.', correct: true, why: 'It starts from the smallest questions and works up to the big one: that is bottom-up, and this way of filling a table is tabulation.' },
        { text: 'fib with a memo, starting from fib(n).', why: 'That starts from the big question and goes down to smaller ones as they are needed: top-down.' },
        { text: 'Plain fib, with no memo.', why: 'Plain fib is top-down too, and does not write any answer down at all.' },
        { text: 'A loop that fills places n, n − 1, n − 2 and so on.', why: 'That fills the biggest question first, before the places it needs exist.' },
      ],
    },
    {
      id: 'memoization-vs-tabulation-quiz-table',
      type: 'output',
      question: 'Each place of this table is the place before it plus twice the place before that. What does it print?',
      code: {
        javascript: `const table = [1, 1]
for (let i = 2; i <= 6; i++) {
  table.push(table[i - 1] + 2 * table[i - 2])
}
console.log(table.join(' '))
`,
      },
      answer: ['1 1 3 5 11 21 43'],
      why: 'Place 2 is 1 + 2 × 1 = 3, place 3 is 3 + 2 × 1 = 5, place 4 is 5 + 2 × 3 = 11, place 5 is 11 + 2 × 5 = 21, place 6 is 21 + 2 × 11 = 43.',
    },
    {
      id: 'memoization-vs-tabulation-quiz-reach',
      type: 'blank',
      question: 'Fill in the gap so that the loop reaches place n and the program prints fib(7), which is 13.',
      code: {
        javascript: `function fib(n) {
  const table = [0, 1]
  for (let i = 2; i ___ n; i++) {
    table.push(table[i - 1] + table[i - 2])
  }
  return table[n]
}

console.log(fib(7))
`,
      },
      answers: ['<='],
      prints: ['13'],
      why: 'The answer is in place n, so the loop must still run when i equals n. With < it stops one place short and table[7] is undefined.',
    },
    {
      id: 'memoization-vs-tabulation-quiz-order',
      type: 'bug',
      question: 'This should print 8, which is fib(6). It prints NaN. Which line is wrong?',
      code: {
        javascript: `const n = 6
const table = [0, 1]
for (let i = n; i >= 2; i--) {
  table[i] = table[i - 1] + table[i - 2]
}
console.log(table[n])
`,
      },
      line: 3,
      fixed: {
        javascript: `const n = 6
const table = [0, 1]
for (let i = 2; i <= n; i++) {
  table[i] = table[i - 1] + table[i - 2]
}
console.log(table[n])
`,
      },
      fixedPrints: ['8'],
      why: 'Going downwards, place 6 reads places 5 and 4 before they are filled. They are undefined, so place 6 becomes NaN. The loop must fill the smallest places first.',
    },
    {
      id: 'memoization-vs-tabulation-quiz-plan',
      type: 'order',
      question: 'Put the steps of writing a tabulation in order.',
      steps: [
        'Decide what each place of the table stands for, such as table[i] = fib(i).',
        'Fill in the base cases.',
        'Choose an order in which every place’s needs come before it.',
        'Loop in that order, filling each place from places already filled.',
        'Read the answer from the place for the big question.',
      ],
      why: 'You cannot fill a place without knowing what it means, the base cases come before anything built on them, and the answer can only be read once the loop is done.',
    },
    {
      id: 'memoization-vs-tabulation-quiz-substructure',
      type: 'choice',
      question: 'Which of these problems does NOT have optimal substructure?',
      options: [
        { text: 'The longest route between two towns that never visits a town twice.', correct: true, why: 'The longest route to a middle town may use towns the rest of the route needs, so the best whole is not made of best parts.' },
        { text: 'The quickest route between two towns.', why: 'Every part of a quickest route is a quickest route between its own ends; otherwise you could swap in a quicker part.' },
        { text: 'The fewest moves to bring n down to 1 by subtracting 1, halving or dividing by 3.', why: 'After the first move, the rest must be the fewest moves from where you land, so it has optimal substructure.' },
        { text: 'The cheapest way down a triangle of numbers.', why: 'Below the first number, the rest of a cheapest way must be the cheapest way down from where you step.' },
      ],
    },
  ],

  takeaways: [
    'Top-down starts from the big question and works out smaller ones as calls need them; memoization writes each down.',
    'Bottom-up starts from the smallest questions; tabulation fills a table with a loop, each place from places already filled.',
    'The order of a table must put every place’s needs before it.',
    'Tabulation needs no waiting calls, so it never overflows the call stack, and it can throw away places it will not read again.',
    'Optimal substructure means a best answer is made of best answers to smaller problems; best-answer problems need it.',
  ],

  related: [
    { lesson: 'dp-intro', why: 'Memoization, the top-down way this lesson compares with.' },
    { lesson: 'the-call-stack', why: 'Why deep calls overflow, which tabulation avoids.' },
    { lesson: 'climbing-stairs', why: 'A counting problem filled bottom-up.' },
    { lesson: 'floyd-warshall', why: 'A whole table of distances, filled round by round.' },
  ],
}
