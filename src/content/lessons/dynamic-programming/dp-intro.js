// Lesson 1 of "Dynamic programming". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'dp-intro',
  module: 'dynamic-programming',
  title: 'Dynamic programming: never work anything out twice',
  summary:
    'When a function that calls itself keeps meeting the same smaller problems, writing each answer down the first time and looking it up after that turns millions of calls into a few dozen.',

  terms: [
    {
      term: 'dynamic programming',
      meaning: 'Solving a big problem by splitting it into smaller problems that come up again and again, working out each smaller problem only once, writing its answer down, and building the big answer from the answers written down.',
    },
    {
      term: 'overlapping subproblems',
      meaning: 'Smaller problems that come up many times while a big problem is being solved, such as fib(2), which plain fib works out again and again.',
    },
    {
      term: 'memoization',
      meaning: 'Writing down the answer of each function call the first time it is worked out, and looking it up instead of working it out again when the same call comes back.',
    },
  ],

  intro: [
    'Someone asks you what 37 × 12 is. You work it out on paper: 444. Five minutes later they ask again. You do not do the sum a second time. You look at the paper.',
    'The recursion lessons met a function that never does this. Plain fib, the one that calls itself twice, works out fib(2) again every time it needs it, and fib(3), and fib(4). This lesson gives it a piece of paper: a Map where every answer is written down the first time and read back after that. That one change takes fib(30) from about 2.7 million calls to 59.',
  ],

  why: [
    'A recursive definition is often the clearest way to describe a problem: the answer for n is built from the answers for smaller numbers. But when the smaller problems repeat, the code repeats all their work too, and the number of calls can grow exponentially. fib(40) makes over 300 million calls to find one number.',
    'Yet there are only 41 different questions in fib(40): fib(0) to fib(40). If each one is answered once and remembered, hundreds of millions of calls shrink to under a hundred. Many real problems have the same shape, from the cheapest route between two places to the fewest coins for an amount.',
  ],

  analogy: [
    'You are doing a page of maths homework. Question 4 asks for 37 × 12, and you work it out on the side: 444. Before moving on you write "37 × 12 = 444" in a little list in the margin.',
    'Question 9 needs 37 × 12 as one of its steps. Before you start any working, you glance at your margin note. It is there, so you copy 444 and carry on. Question 15 needs it too, and again it costs you one glance.',
    'Every sum is worked out once and only once. The habit has two halves: look at your notes before working anything out, and write every new answer down. Never doing the same work twice is the whole idea of this module.',
  ],

  beginner: [
    'Here is plain fib from the lesson on recursion trees, working out fib(5). It calls fib(4) and fib(3). fib(4) calls fib(3) and fib(2). Draw all the calls and you find 15 of them, although only six different values, fib(0) to fib(5), exist. fib(3) is worked out twice, fib(2) three times, fib(1) five times.',
    'Smaller problems that come up again and again while a big problem is being solved are called **overlapping subproblems**. The two halves of the recursion tree of fib(5) overlap: the right half, fib(3), is exactly a piece of the left half. Every repeat redoes all of the work below it.',
    'The fix is to keep a note of each answer. **Memoization** means writing down the answer of each call the first time it is worked out, and looking it up instead of working it out again when the same call comes back. The place where the answers are kept is called the memo, and a Map is a good memo: the key is the argument, n, and the value is the answer.',
    {
      type: 'code',
      code: {
        javascript: `const memo = new Map()

function fib(n) {
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  const answer = fib(n - 1) + fib(n - 2)
  memo.set(n, answer)
  return answer
}

console.log(fib(30))
console.log(fib(50))
`,
      },
      caption: 'Prints 832040, then 12586269025.',
    },
    'Only two things changed from plain fib. Before working anything out, the function looks in the memo (`memo.has(n)`). After working an answer out, it writes it down (`memo.set(n, answer)`). Plain fib(50) would need over 40 billion calls; this one answers at once.',
    'Follow fib(5) with the memo. The calls go down the left side first, as before: fib(5), fib(4), fib(3), fib(2), and then the base cases fib(1) and fib(0).',
    {
      type: 'list',
      ordered: true,
      items: [
        'fib(2) gets 1 + 0 = 1 and writes "2 → 1" in the memo.',
        'fib(3) calls fib(1), a base case, gets 1 + 1 = 2 and writes "3 → 2".',
        'fib(4) now needs fib(2). It is in the memo: 1 comes back at once, with no calls under it. fib(4) writes "4 → 3".',
        'fib(5) now needs fib(3). It is in the memo too: 2 at once. fib(5) writes "5 → 5" and returns 5.',
      ],
    },
    'That is 9 calls instead of 15, and two of them were answered straight from the memo. In the visualizer those calls are marked "remembered", because no work under them was repeated. The bigger n gets, the bigger the saving.',
    'The whole method has a name. **Dynamic programming** is solving a big problem by splitting it into smaller problems that repeat, working out each one only once, writing its answer down, and building the big answer from the answers written down. Memoization is the first way of doing it; the next lesson shows the second.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the margin',
      text: 'The memo is the list in the margin of your homework. `memo.has(n)` is the glance before you start working, and `memo.set(n, answer)` is writing the new answer down. A "remembered" call is a question answered by one glance.',
    },
  ],

  technical: [
    'Memoization works for a function whose answer depends only on its arguments and which changes nothing outside itself. Then the same arguments always give the same answer, so a written-down answer can be trusted. A function that reads a variable that changes, or changes a list it was given, cannot be memoized safely.',
    'The memo needs one key for each different question. For fib that is just n. For a function of two numbers, join both into one key, such as the string `row + \',\' + column`. An array does not work as a key: two arrays with the same items are two different objects, so `memo.has([1, 2])` is false even straight after `memo.set([1, 2], 5)`.',
    'Counting the calls. With the memo, each value of n from 2 upwards is worked out once, and that working out makes two calls. Every other call is either a base case or is answered from the memo. So fib(n) makes 2n − 1 calls for any n of 1 or more, and the memo ends up holding n − 1 answers.',
    {
      type: 'table',
      head: ['n', 'Calls, plain fib', 'Calls, with a memo', 'Answered from the memo'],
      rows: [
        ['5', '15', '9', '2'],
        ['10', '177', '19', '7'],
        ['20', '21,891', '39', '17'],
        ['30', '2,692,537', '59', '27'],
      ],
      caption: 'Counted by running both versions with a counter that every call adds 1 to',
    },
    'Dynamic programming only pays when the smaller problems overlap. Merge sort also splits a problem in two, but its halves share no items, so no call is ever made twice and a memo would never be read. Ask: does the same smaller problem come back? If it does, write its answer down.',
    'Two limits remain. The calls still wait for each other: fib(n) with a memo goes n calls deep, so for an n of ten thousand or so (the exact limit depends on the browser) the call stack overflows with a RangeError. The next lesson fills the answers with a loop instead. And JavaScript keeps whole numbers exact only up to 9,007,199,254,740,991: fib(78) fits, fib(79) does not, however it is worked out.',
    {
      type: 'callout',
      kind: 'note',
      title: 'Where the names come from',
      text: 'Richard Bellman, an American mathematician, named dynamic programming in the 1950s. "Programming" then meant planning, as in a programme of events, not writing code. Memoization comes from memo, a note written so that something is remembered: there is no r in it. The word was made by the British researcher Donald Michie in 1968.',
    },
  ],

  figures: [
    {
      figure: 'remembered-calls',
      caption:
        'The calls of fib(5) with a memo. Each value is worked out once and written in the memo beside the tree. The second fib(3) and the second fib(2) are remembered: answered from the memo, with no calls under them. 9 calls instead of 15.',
    },
  ],

  walkthrough: {
    intro: 'fib with a memo and a counter of calls, printing a line each time an answer is written down and each time one is remembered. Watch how few calls are left.',
    code: {
      javascript: `const memo = new Map()
let calls = 0

function fib(n) {
  calls = calls + 1
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    console.log('fib(' + n + ') remembered: ' + memo.get(n))
    return memo.get(n)
  }
  const answer = fib(n - 1) + fib(n - 2)
  memo.set(n, answer)
  console.log('fib(' + n + ') written down: ' + answer)
  return answer
}

console.log(fib(5))
console.log(calls + ' calls')
`,
    },
    steps: [
      { lines: [1, 2], text: 'The memo starts as an empty Map, outside the function, so that every call shares it. The counter of calls starts at 0.' },
      { lines: [19], text: 'The program calls fib(5).' },
      { lines: [4, 5], text: 'Every call, whatever its n, first adds 1 to the counter.' },
      { lines: [6], text: 'n is 5, not 1 or less, so this is not a base case.' },
      { lines: [9], text: 'Is 5 in the memo? Not yet: nothing has been written down.' },
      { lines: [13], text: 'fib(5) needs fib(4) and fib(3), and calls fib(4) first. That call goes the same way, and so on down: fib(3), then fib(2), then fib(1).' },
      { lines: [6, 7], text: 'fib(1) and fib(0) are base cases. They return 1 and 0 at once, and nothing is written for them.' },
      { lines: [13, 16], text: 'fib(2) adds 1 + 0, writes "2 → 1" in the memo, prints that it wrote it, and returns 1. fib(3) then calls fib(1), gets 1, and writes fib(3) = 2 the same way.' },
      { lines: [9, 11], text: 'Back in fib(4), the second call is fib(2). This time it is in the memo, so it prints that it was remembered and returns 1 with no calls under it.' },
      { lines: [13, 16], text: 'fib(4) writes 2 + 1 = 3. Then fib(5) calls fib(3), which is remembered too: 2. fib(5) writes 3 + 2 = 5 and returns it.' },
      { lines: [19], text: 'The program prints the 5 that came back.' },
      { lines: [20], text: 'The counter says 9 calls. Plain fib(5) makes 15.' },
    ],
    output: [
      'fib(2) written down: 1',
      'fib(3) written down: 2',
      'fib(2) remembered: 1',
      'fib(4) written down: 3',
      'fib(3) remembered: 2',
      'fib(5) written down: 5',
      '5',
      '9 calls',
    ],
  },

  complexity: {
    time: {
      summary: 'With a memo, fib(n) makes 2n − 1 calls: each value from 2 to n is worked out once. Plain fib makes about 1.6ⁿ.',
      best: 'There is no lucky input: for a given n, every value from 2 to n is worked out exactly once.',
      average: '2n − 1 calls, each doing a fixed amount of work: a look in the memo, maybe an addition and a write.',
      worst: 'The same 2n − 1 calls. Calling it again later is even cheaper: fib(n) is then one look in the memo.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'A value of n above 1 is worked out only the first time it is asked for, and that makes two calls.',
        'Every other call is a base case or is answered from the memo, and makes no calls of its own.',
        'A Map look-up takes about the same time however full the Map is.',
      ],
    },
    space: {
      summary: 'The memo holds n − 1 answers, and the calls go n deep on the call stack.',
      growth: 'linear',
      why: [
        'Each value from 2 to n is written in the memo once.',
        'The first chain of calls goes fib(n), fib(n − 1), down to fib(1) before anything returns: n frames at once.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Turns exponential work into a few calls for each different question: fib(30) drops from 2,692,537 calls to 59.',
      'It is a small change to a recursive function: one look in the memo before working, one write after.',
      'The function keeps the shape of its definition, so it is still easy to check against the problem.',
    ],
    cons: [
      'Every answer written down takes memory, one entry for each different question.',
      'The calls still wait for each other, so very deep problems overflow the call stack.',
      'It helps only when smaller problems repeat. Without overlapping subproblems the memo is written and never read.',
      'The function must depend only on its arguments, or a remembered answer can be wrong.',
    ],
  },

  mistakes: [
    {
      title: 'Making a new memo inside the function',
      text: 'If `const memo = new Map()` is inside the function, every call makes its own empty memo, so nothing written by one call is ever seen by another. The function gives the right answer but is exactly as slow as plain fib. The memo must be made once, outside, and shared by every call.',
      wrong: {
        javascript: `function fib(n) {
  const memo = new Map()
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  const answer = fib(n - 1) + fib(n - 2)
  memo.set(n, answer)
  return answer
}

console.log(fib(30))
`,
      },
      right: {
        javascript: `const memo = new Map()

function fib(n) {
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  const answer = fib(n - 1) + fib(n - 2)
  memo.set(n, answer)
  return answer
}

console.log(fib(30))
`,
      },
    },
    {
      title: 'Writing answers down but never looking',
      text: 'A memo only saves work if the function checks it before working anything out. Code that calls `memo.set` but never `memo.has` keeps a full notebook and still makes every call of plain fib.',
    },
    {
      title: 'Using an array as the key',
      text: 'Two arrays with the same items are different objects, so a Map never finds `[2, 3]` again, even right after storing it. For two arguments, make one string key out of both.',
      wrong: {
        javascript: `const memo = new Map()
memo.set([2, 3], 10)
console.log(memo.has([2, 3]))
`,
      },
      right: {
        javascript: `const memo = new Map()
memo.set(2 + ',' + 3, 10)
console.log(memo.has(2 + ',' + 3))
`,
      },
    },
  ],

  applications: [
    {
      title: 'The shortest path lessons',
      text: 'Bellman–Ford and Floyd–Warshall were dynamic programming already. Each round builds better distances from the distances written down in the round before, instead of searching every route again.',
    },
    {
      title: 'Ready-made memo helpers',
      text: 'Lodash, a popular JavaScript library, has a `memoize` helper that wraps a function with a memo. React has `useMemo`, which keeps the result of a slow calculation so it is not worked out again every time the screen is drawn.',
    },
    {
      title: 'Comparing DNA',
      text: 'Biologists line up two strings of DNA letters to see how alike they are. The standard method, published by Needleman and Wunsch in 1970, fills a table with the best score for every pair of beginnings of the two strings, each worked out once from smaller ones.',
    },
  ],

  interview: [
    {
      id: 'dp-intro-overlap',
      level: 'beginner',
      type: 'concept',
      question: 'What are overlapping subproblems, and why does memoization only help when a problem has them?',
      expects:
        'Smaller problems that a recursive solution meets more than once, such as fib(2) inside fib(5). Memoization stores each answer the first time and returns it on later calls, saving the repeated work. If nothing repeats, as in merge sort, the stored answers are never read: memory spent, nothing saved.',
      approach: 'Draw the recursion tree of a small case and look for boxes with the same label.',
      steps: [
        'In plain fib(5), fib(3) is worked out twice and fib(2) three times: the subproblems overlap.',
        'With a memo, the second fib(3) is one look-up instead of a whole branch of calls.',
        'In merge sort each call works on a different stretch of the array, so a memo would never be read.',
      ],
      why: 'The saving of memoization is exactly the work of the repeated calls, so it is zero when nothing repeats.',
      alternatives: [],
      hints: ['Which boxes in the recursion tree of fib(5) have the same label?', 'Does merge sort ever sort the same stretch twice?'],
      followUps: ['How many calls does fib(n) make with a memo?', 'What must be true of a function before you memoize it?'],
    },
    {
      id: 'dp-intro-fewest-steps',
      level: 'intermediate',
      type: 'coding',
      question: 'From a whole number n you may subtract 1, halve it if it is even, or divide it by 3 if 3 divides it. Write `steps(n)`: the fewest moves that take n down to 1.',
      expects:
        'A recursive function trying every allowed move and keeping the smallest, with a memo. Halving whenever you can is not always best: 10 → 5 → 4 → 2 → 1 is 4 moves, but 10 → 9 → 3 → 1 is 3. O(n) time and memory.',
      approach: 'Say what steps(n) needs: the best of steps(n − 1), and steps(n / 2) or steps(n / 3) when allowed, plus one move.',
      steps: [
        'Base case: steps(1) is 0.',
        'Otherwise try n − 1, and n / 2 when n is even, and n / 3 when 3 divides n.',
        'The answer is 1 plus the smallest of those.',
        'Many numbers are reached in several ways, so keep a memo from n to its answer.',
      ],
      code: {
        javascript: `const memo = new Map()

function steps(n) {
  if (n === 1) {
    return 0
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  let best = steps(n - 1)
  if (n % 2 === 0) {
    best = Math.min(best, steps(n / 2))
  }
  if (n % 3 === 0) {
    best = Math.min(best, steps(n / 3))
  }
  memo.set(n, best + 1)
  return best + 1
}

console.log(steps(10))
console.log(steps(1000))
`,
      },
      why: 'Every way down from n starts with one of the three moves, so the fewest moves from n is one more than the fewest from the best number it can move to. The memo makes each number be worked out once.',
      complexity: { time: 'O(n): each number from 2 to n is worked out once, trying at most three moves.', space: 'O(n) for the memo, and the calls go n deep.' },
      alternatives: ['Fill a list of answers from 1 up to n with a loop, with no deep calls: the next lesson does that.', 'A breadth-first search from n also finds the fewest moves.'],
      hints: ['Is halving whenever you can always best? Try 10.', 'Each number can be reached from several bigger numbers. Which tool stops you solving it twice?'],
      run: {
        kind: 'function',
        functionName: 'steps',
        starter: {
          javascript: `function steps(n) {
  // Return the fewest moves (subtract 1, halve when even, divide by 3 when 3 divides it) that take n down to 1
  return 0
}
`,
        },
        tests: [
          { args: [1], returns: 0 },
          { args: [2], returns: 1 },
          { args: [10], returns: 3 },
          { args: [7], returns: 3 },
          { args: [15], returns: 4 },
          { args: [1000], returns: 9 },
        ],
      },
      followUps: ['Why does steps(100000) overflow the call stack?', 'How would you also return the numbers on the way down?'],
    },
    {
      id: 'dp-intro-count',
      level: 'beginner',
      type: 'output',
      question: 'How many calls does this make, and what does it print?',
      snippet: {
        javascript: `const memo = new Map()
let calls = 0

function fib(n) {
  calls = calls + 1
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  const answer = fib(n - 1) + fib(n - 2)
  memo.set(n, answer)
  return answer
}

console.log(fib(6))
console.log(calls)
`,
      },
      expects:
        'fib(6) is 8. The first chain goes fib(6) down to fib(1), then fib(0): 7 calls. On the way back, fib(3) calls fib(1), and fib(4), fib(5) and fib(6) each make one call that is answered from the memo: 4 more, 11 in all. It prints 8, then 11.',
      approach: 'Count the calls in the left chain, then one extra call for each value on the way back up.',
      steps: [
        'Left chain: fib(6) down to fib(1), six calls, then fib(0) from fib(2): seven.',
        'fib(3) calls fib(1): a base case, one more call.',
        'fib(4), fib(5) and fib(6) each make a second call that is answered from the memo: three more.',
        '7 + 1 + 3 = 11 calls. It prints 8, then 11.',
      ],
      why: 'With a memo, fib(n) makes 2n − 1 calls: 11 for n = 6.',
      alternatives: [],
      hints: ['Which calls are made before the first value is written down?', 'How many calls does each value make after that?'],
      followUps: ['How many calls would plain fib(6) make?', 'How many of the 11 calls were answered from the memo?'],
    },
  ],

  exercises: [
    {
      id: 'dp-intro-tribonacci',
      title: 'Tribonacci with a memo',
      level: 'beginner',
      kind: 'function',
      functionName: 'trib',
      prompt: [
        'The tribonacci numbers start 0, 0, 1, and each one after that is the sum of the three before it: 0, 0, 1, 1, 2, 4, 7, 13, 24.',
        'Write `trib(n)`, counting from 0, as a function that calls itself, with a memo so that each value is worked out only once. The plain version makes over 11 trillion calls for trib(50); yours should answer at once.',
      ],
      examples: [
        { input: 'trib(6)', output: '7' },
        { input: 'trib(50)', output: '3122171529233' },
      ],
      constraints: ['n is a whole number from 0 to 60.'],
      starter: {
        javascript: `const memo = new Map()

function trib(n) {
  if (n <= 1) {
    return 0
  }
  if (n === 2) {
    return 1
  }
  // Look in the memo first. Then work the answer out, write it down and return it.
  return 0
}
`,
      },
      tests: [
        { args: [0], returns: 0 },
        { args: [1], returns: 0 },
        { args: [2], returns: 1 },
        { args: [6], returns: 7 },
        { args: [8], returns: 24 },
        { args: [50], returns: 3122171529233 },
      ],
      hints: [
        'The base cases are already there. What does trib(n) add up?',
        'trib(n) is trib(n - 1) + trib(n - 2) + trib(n - 3).',
        'Before adding, return memo.get(n) if memo.has(n). After adding, memo.set(n, answer).',
      ],
      solutions: [
        {
          title: 'The definition, with a memo',
          code: {
            javascript: `const memo = new Map()

function trib(n) {
  if (n <= 1) {
    return 0
  }
  if (n === 2) {
    return 1
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  const answer = trib(n - 1) + trib(n - 2) + trib(n - 3)
  memo.set(n, answer)
  return answer
}
`,
          },
          explanation:
            'Exactly the recursive definition, plus the two halves of the habit: look in the memo before working, write the answer down after. Each value from 3 to n is worked out once and makes three calls; every other call is a base case or a look-up.',
          complexity: { time: 'O(n): about three calls for each value up to n.', space: 'O(n) for the memo and for the calls, which go n deep.' },
        },
        {
          title: 'A loop that keeps the last three',
          code: {
            javascript: `function trib(n) {
  let a = 0
  let b = 0
  let c = 1
  if (n <= 1) {
    return 0
  }
  for (let i = 3; i <= n; i++) {
    const next = a + b + c
    a = b
    b = c
    c = next
  }
  return c
}
`,
          },
          explanation:
            'Each number needs only the three before it, so a loop can start from the base cases and slide three variables forward. Each value is worked out once, from the smallest up, with no calls at all.',
          complexity: { time: 'O(n).', space: 'O(1): three variables.' },
        },
      ],
    },
    {
      id: 'dp-intro-choose',
      title: 'Choosing k from n, with a two-part key',
      level: 'intermediate',
      kind: 'function',
      functionName: 'choose',
      prompt: [
        '`choose(n, k)` is the number of ways to pick k friends out of n, when the order does not matter. Think about friend number n: either you pick them, and then pick k − 1 of the other n − 1, or you do not, and pick all k from the other n − 1. So choose(n, k) = choose(n − 1, k − 1) + choose(n − 1, k). When k is 0 or k equals n there is exactly 1 way.',
        'Write `choose(n, k)` as a function that calls itself, with a memo. The answer depends on two numbers, so the memo needs a key made from both, such as `n + \',\' + k`.',
      ],
      examples: [
        { input: 'choose(5, 2)', output: '10' },
        { input: 'choose(4, 0)', output: '1' },
      ],
      constraints: ['n is a whole number from 0 to 50, and k is from 0 to n.'],
      starter: {
        javascript: `const memo = new Map()

function choose(n, k) {
  if (k === 0 || k === n) {
    return 1
  }
  // Your code here: look in the memo, work the answer out, write it down.
  return 0
}
`,
      },
      tests: [
        { args: [5, 2], returns: 10 },
        { args: [0, 0], returns: 1 },
        { args: [4, 0], returns: 1 },
        { args: [4, 4], returns: 1 },
        { args: [10, 3], returns: 120 },
        { args: [50, 25], returns: 126410606437752 },
      ],
      hints: [
        'The base cases are written for you. What does every other call add up?',
        'Make one key from both numbers: const key = n + \',\' + k.',
        'Return memo.get(key) if it is there; otherwise add choose(n - 1, k - 1) and choose(n - 1, k), write the sum down under key, and return it.',
      ],
      solutions: [
        {
          title: 'The rule, with a memo keyed by both numbers',
          code: {
            javascript: `const memo = new Map()

function choose(n, k) {
  if (k === 0 || k === n) {
    return 1
  }
  const key = n + ',' + k
  if (memo.has(key)) {
    return memo.get(key)
  }
  const answer = choose(n - 1, k - 1) + choose(n - 1, k)
  memo.set(key, answer)
  return answer
}
`,
          },
          explanation:
            'The same pair (n, k) is reached by many routes, so the subproblems overlap heavily: plain recursion makes over 250 trillion calls for choose(50, 25). With the memo each pair is worked out once. The key joins both numbers into one string, because a Map would never find an array key again.',
          complexity: { time: 'O(n × k): at most one working out for each pair of numbers.', space: 'O(n × k) for the memo, and n deep for the calls.' },
        },
        {
          title: 'Build the rows one by one',
          code: {
            javascript: `function choose(n, k) {
  let row = [1]
  for (let size = 1; size <= n; size++) {
    const next = [1]
    for (let i = 1; i < size; i++) {
      next.push(row[i - 1] + row[i])
    }
    next.push(1)
    row = next
  }
  return row[k]
}
`,
          },
          explanation:
            'The answers for one n form a row, choose(n, 0) to choose(n, n), and each row is made from the row above by the same rule, starting from [1] for n = 0. A loop builds the rows from the smallest up, so nothing is worked out twice and no calls wait on the call stack.',
          complexity: { time: 'O(n²): every number in every row up to n.', space: 'O(n): two rows at a time.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'fib-dp',
    input: { n: 5, method: 'memo' },
    intro: 'fib(5) with a memo, the lesson’s example. Watch the memo fill up beside the tree of calls, and the two calls marked "remembered": the second fib(2) and the second fib(3), answered at once.',
  },

  experiment: {
    visualizer: 'fib-dp',
    intro: 'Choose n and the way fib works its answer out. The line under the run counts all three ways on the same n, so you can compare them.',
    tasks: [
      'fib(5) with a memo made 9 calls. Predict how many fib(6) with a memo makes, then run it and check.',
      'Switch fib(6) to the plain way. Predict the number of calls before you run it, then compare it with the memo’s count.',
      'Run fib(6) with a memo again. Before you do, predict which calls will be marked remembered, then check the tree.',
      'Run fib(1) with a memo. Predict whether anything is written in the memo at all, and why.',
    ],
  },

  quiz: [
    {
      id: 'dp-intro-quiz-overlap',
      type: 'choice',
      question: 'Which of these has overlapping subproblems, so that a memo would save work?',
      options: [
        { text: 'Plain fib, which calls fib(n − 1) and fib(n − 2).', correct: true, why: 'fib(n − 1) calls fib(n − 2) as well, so the same smaller problems are solved again and again.' },
        { text: 'Merge sort, which sorts the two halves of an array.', why: 'The two halves share no items, so no smaller problem is ever solved twice. A memo would never be read.' },
        { text: 'Adding up a list with one loop.', why: 'A loop that visits each item once never repeats a piece of work, so there is nothing to remember.' },
        { text: 'Binary search, which looks at one half of a sorted list.', why: 'Each step throws half away and never comes back to it. No question is asked twice.' },
      ],
    },
    {
      id: 'dp-intro-quiz-worked',
      type: 'output',
      question: 'This fib prints a line each time it works an answer out. What does it print?',
      code: {
        javascript: `const memo = new Map()

function fib(n) {
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  console.log('working out fib(' + n + ')')
  const answer = fib(n - 1) + fib(n - 2)
  memo.set(n, answer)
  return answer
}

console.log(fib(4))
`,
      },
      answer: ['working out fib(4)', 'working out fib(3)', 'working out fib(2)', '3'],
      why: 'Each value above 1 is worked out once, on the way down the left side: fib(4), then fib(3), then fib(2). The second fib(2), from fib(4), is answered from the memo, so it prints nothing. Then fib(4) is 3.',
    },
    {
      id: 'dp-intro-quiz-lookup',
      type: 'blank',
      question: 'Fill in the gap so that a call that is already in the memo gives back the answer written there. The program should print 55.',
      code: {
        javascript: `const memo = new Map()

function fib(n) {
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    return ___
  }
  const answer = fib(n - 1) + fib(n - 2)
  memo.set(n, answer)
  return answer
}

console.log(fib(10))
`,
      },
      answers: ['memo.get(n)'],
      prints: ['55'],
      why: 'memo.has(n) only says the answer is there; memo.get(n) reads it. Returning it straight away is the whole saving: no calls are made under this one.',
    },
    {
      id: 'dp-intro-quiz-swapped',
      type: 'bug',
      question: 'This should print 8, which is fib(6). It prints a wrong number. Which line is wrong?',
      code: {
        javascript: `const memo = new Map()

function fib(n) {
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  const answer = fib(n - 1) + fib(n - 2)
  memo.set(answer, n)
  return answer
}

console.log(fib(6))
`,
      },
      line: 11,
      fixed: {
        javascript: `const memo = new Map()

function fib(n) {
  if (n <= 1) {
    return n
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  const answer = fib(n - 1) + fib(n - 2)
  memo.set(n, answer)
  return answer
}

console.log(fib(6))
`,
      },
      fixedPrints: ['8'],
      why: 'The key and the value are swapped. fib(2) writes "1 → 2" instead of "2 → 1", fib(3) writes "2 → 3", and later a call to fib(2) finds the key 2 and wrongly gets 3. The key must be the question, n, and the value its answer.',
    },
    {
      id: 'dp-intro-quiz-order',
      type: 'order',
      question: 'Put the steps of one call of a function with a memo in the order it does them.',
      steps: [
        'If it is a base case, return its answer at once.',
        'If the answer is in the memo already, return it.',
        'Otherwise work it out from smaller calls.',
        'Write the answer in the memo.',
        'Return the answer.',
      ],
      why: 'Base cases need no memo. Looking in the memo must come before any working out, or nothing is saved, and the answer must be written down before the call ends, or later calls cannot find it.',
    },
    {
      id: 'dp-intro-quiz-thirty',
      type: 'choice',
      question: 'Plain fib(30) makes 2,692,537 calls. About how many does fib(30) make with a memo?',
      options: [
        { text: '59', correct: true, why: 'Each value from 2 to 30 is worked out once and makes two calls; with fib(30) itself counted, that is 2 × 30 − 1 = 59.' },
        { text: '31', why: 'There are 31 different values, but each one worked out makes two calls, and some of those are base cases or look-ups that are calls too.' },
        { text: 'About 1,346,000, half as many', why: 'A memo does not halve the work: it removes every repeated branch, which is almost all of it.' },
        { text: '2,692,537, the same', why: 'That would be true only if the memo were never read, for example if it were made inside the function.' },
      ],
    },
  ],

  takeaways: [
    'Overlapping subproblems are smaller problems that come up again and again, like fib(2) inside plain fib.',
    'Memoization writes each answer down the first time and looks it up after that: look in the memo first, write in it last.',
    'Dynamic programming is solving each smaller problem once and building the big answer from the answers written down.',
    'With a memo, fib(n) makes 2n − 1 calls instead of about 1.6ⁿ: 59 instead of 2,692,537 for fib(30).',
    'A memo only helps when the subproblems overlap, and only for a function whose answer depends on its arguments alone.',
  ],

  related: [
    { lesson: 'recursion-trees', why: 'The recursion tree of plain fib, and all the repeated calls in it.' },
    { lesson: 'maps-and-sets-in-javascript', why: 'The Map that holds the memo.' },
    { lesson: 'memoization-vs-tabulation', why: 'The second way to write answers down: a loop filling a table from the smallest answer up.' },
    { lesson: 'climbing-stairs', why: 'The first counting problem solved this way.' },
  ],
}
