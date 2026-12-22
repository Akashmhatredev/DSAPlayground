// Lesson 3 of "Dynamic programming". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'climbing-stairs',
  module: 'dynamic-programming',
  title: 'Climbing stairs: counting the ways',
  summary:
    'The ways to reach a stair split by the last step taken, so the count for each stair is the sum of the counts for the stairs one step below it: a rule that fills a row of answers from the bottom up.',

  terms: [
    {
      term: 'recurrence relation',
      meaning: 'A rule that gives each answer from answers to smaller versions of the same problem, such as ways[n] = ways[n − 1] + ways[n − 2], together with the base cases it starts from.',
    },
  ],

  intro: [
    'A staircase has 5 stairs. With each step you climb 1 stair or 2. In how many different ways can you get to the top? 1 + 1 + 1 + 1 + 1 is one way. 2 + 2 + 1 is another, and 2 + 1 + 2 is a third: the same steps in a different order make a different climb.',
    'You could write them all out and count, and get 8. This lesson counts them without listing a single one, by writing down one number for each stair. It is the first counting problem of dynamic programming, and its rule turns out to be an old friend.',
  ],

  why: [
    'Listing every way is brute force, and the lists grow fast. 10 stairs have 89 ways, 30 stairs have 1,346,269, and 50 stairs have more than 20 billion. Nobody can list those, but counting them takes a moment.',
    'The same shape turns up in many counting questions: how many ways a row of tiles can be laid, or how many ways a string of digits can be read as a coded message. Each time, the count for something big is built from the counts for smaller pieces. The skill this lesson teaches is finding that rule.',
  ],

  analogy: [
    'Take a piece of chalk and climb the staircase slowly. Before you start, write 1 on the floor at the bottom: there is one way to be standing there, which is to do nothing.',
    'On each stair, write how many ways there are to reach it. To work that number out you do not need to remember any climbs. Your last step into this stair came from the stair just below or from the one below that, so you add the two numbers already written there.',
    'When you reach the top, its number is the answer. Every number was written once, from numbers already on the stairs, and nothing was ever worked out twice.',
  ],

  beginner: [
    'The trick is to think about the last step. Every way to reach stair 5 ends with a step of 1 or a step of 2.',
    {
      type: 'list',
      items: [
        'If the last step was 1, you were on stair 4 before it. There are as many such ways as there are ways to reach stair 4.',
        'If the last step was 2, you were on stair 3. There are as many such ways as there are ways to reach stair 3.',
      ],
    },
    'Every way is in exactly one of these two groups, so the number of ways to reach stair 5 is the ways to stair 4 plus the ways to stair 3. The same is true of every stair: ways[n] = ways[n − 1] + ways[n − 2].',
    'A rule like this, which gives each answer from answers to smaller versions of the same problem, is called a **recurrence relation**. It always comes with base cases, the answers it starts from. Here ways[0] = 1, because there is exactly one way to be at the bottom: take no step at all. And ways[1] = 1: a single step of 1.',
    'ways[0] = 1 may look odd, but it is what makes the rule give the right count for stair 2: ways[1] + ways[0] = 2, which are 1 + 1 and 2. Now fill a row of answers from the bottom up:',
    {
      type: 'table',
      head: ['Stair', '0', '1', '2', '3', '4', '5'],
      rows: [['Ways', '1', '1', '2', '3', '5', '8']],
      caption: 'Each count is the sum of the two counts before it',
    },
    'It is the Fibonacci numbers again, moved along by one place: ways[n] is fib(n + 1). The same rule, so the same numbers. Here is the table as code, the same code the demonstration runs:',
    {
      type: 'code',
      code: {
        javascript: `function climb(n, most) {
  const ways = [1]
  for (let i = 1; i <= n; i++) {
    let total = 0
    for (let size = 1; size <= most && size <= i; size++) {
      total = total + ways[i - size]
    }
    ways.push(total)
  }
  return ways[n]
}

console.log(climb(5, 2))
console.log(climb(5, 3))
`,
      },
      caption: 'Prints 8, then 13.',
    },
    '`most` is the biggest step you may take. The inner loop adds the counts of the stairs a last step could come from: with steps of up to 2, stairs i − 1 and i − 2; with steps of up to 3, stairs i − 1, i − 2 and i − 3. `size <= i` stops it reaching below the floor. With steps of 1, 2 or 3, the row for 5 stairs is 1, 1, 2, 4, 7, 13.',
    'The three ways of working, counted on 5 stairs with steps of 1 or 2: the recurrence written as a plain function that calls itself makes 15 calls; with a memo, 9 calls; and the table fills 5 places after stair 0 with 4 additions.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the chalk',
      text: 'The table is the chalk on the stairs. Filling place i is standing on stair i and adding the numbers written on the stairs your last step could come from.',
    },
  ],

  technical: [
    'A recurrence relation is a complete description of a counting problem only together with its base cases. For any set of step sizes it is: ways[0] = 1, and for n of 1 or more, ways[n] is the sum of ways[n − s] over every step size s that is n or less. The check `size <= i` in the code applies that "n or less", so no other base case is needed.',
    'Why adding is right: group the ways to reach stair n by their last step. Each way has exactly one last step, so no way is counted in two groups, and no way is left out. A group with last step s holds one way for each way of reaching stair n − s. Counting needs exactly this promise, that the groups do not overlap; a best-answer problem would need optimal substructure instead.',
    'Order matters here. 1 + 2 and 2 + 1 are different climbs, because they are different sequences of steps. If the order did not matter, and you only cared which step sizes were used, the question would be different, and so would the rule: the lesson on coins returns to that.',
    'This program counts the work of all three ways on 5 stairs, by running them:',
    {
      type: 'code',
      code: {
        javascript: `let plainCalls = 0
function plainWays(n) {
  plainCalls = plainCalls + 1
  if (n <= 1) {
    return 1
  }
  return plainWays(n - 1) + plainWays(n - 2)
}

let memoCalls = 0
const memo = new Map()
function memoWays(n) {
  memoCalls = memoCalls + 1
  if (n <= 1) {
    return 1
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  const answer = memoWays(n - 1) + memoWays(n - 2)
  memo.set(n, answer)
  return answer
}

let additions = 0
function tableWays(n) {
  const ways = [1, 1]
  for (let i = 2; i <= n; i++) {
    ways.push(ways[i - 1] + ways[i - 2])
    additions = additions + 1
  }
  return ways[n]
}

console.log(plainWays(5) + ' ways, ' + plainCalls + ' calls')
console.log(memoWays(5) + ' ways, ' + memoCalls + ' calls')
console.log(tableWays(5) + ' ways, ' + additions + ' additions')
`,
      },
      caption: 'Prints 8 ways, 15 calls, then 8 ways, 9 calls, then 8 ways, 4 additions.',
    },
    'The plain function makes about 1.6 times as many calls for each extra stair, like plain fib: 2,692,537 calls for 30 stairs. The memo makes 2n − 1 calls and the table n − 1 additions: both grow in step with n. With k step sizes, the table does up to k additions per stair, O(n × k) in all, and needs O(n) memory, or only the last k counts if you keep just those.',
    'The counts themselves grow fast: about 1.6 times per stair for steps of 1 or 2, about 1.84 times for steps of 1, 2 or 3. JavaScript keeps whole numbers exact only up to 9,007,199,254,740,991, so with steps of 1 or 2 the answers are exact up to 77 stairs and not beyond.',
  ],

  figures: [
    {
      figure: 'stair-ways',
      caption:
        'A staircase of 5 stairs with the number of ways to reach each one written on it: 1, 1, 2, 3, 5, 8. The last step into stair 5 comes from stair 4 or from stair 3, so its number is 5 + 3.',
    },
  ],

  walkthrough: {
    intro: 'The table for 5 stairs with steps of 1 or 2, printing each stair’s count as it is written.',
    code: {
      javascript: `function climb(n, most) {
  const ways = [1]
  for (let i = 1; i <= n; i++) {
    let total = 0
    for (let size = 1; size <= most && size <= i; size++) {
      total = total + ways[i - size]
    }
    ways.push(total)
    console.log('stair ' + i + ': ' + total)
  }
  return ways[n]
}

console.log(climb(5, 2))
`,
    },
    steps: [
      { lines: [14], text: 'The program asks for the ways to climb 5 stairs with steps of up to 2.' },
      { lines: [1, 2], text: 'The row starts with stair 0, the floor: 1 way, taking no step.' },
      { lines: [3, 4], text: 'Stair 1 first. Its total starts at 0.' },
      { lines: [5, 7], text: 'A last step of 1 comes from stair 0: add 1. A step of 2 would come from below the floor, so `size <= i` stops the inner loop. The total is 1.' },
      { lines: [8, 9], text: 'Write 1 for stair 1 and print it.' },
      { lines: [3, 7], text: 'Stair 2: a last step of 1 from stair 1 (1 way) or of 2 from stair 0 (1 way). The total is 1 + 1 = 2.' },
      { lines: [8, 9], text: 'Write 2 for stair 2 and print it.' },
      { lines: [3, 10], text: 'Stairs 3, 4 and 5 go the same way, each adding the two counts below it: 2 + 1 = 3, 3 + 2 = 5, 5 + 3 = 8.' },
      { lines: [11], text: 'The row is full. Return the count for stair 5, which is 8.' },
      { lines: [14], text: 'The program prints 8.' },
    ],
    output: ['stair 1: 1', 'stair 2: 2', 'stair 3: 3', 'stair 4: 5', 'stair 5: 8', '8'],
  },

  complexity: {
    time: {
      summary: 'O(n × k) for n stairs and k step sizes: each stair adds up to k counts once. The badge means linear in the number of stairs, for steps of 1 or 2.',
      best: 'There is no lucky staircase: every stair from 1 to n is filled once.',
      average: 'n stairs, each with one or two additions for steps of 1 or 2.',
      worst: 'The same n stairs. The plain recursive count, by contrast, needs about 1.6ⁿ calls.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The outer loop runs once per stair.',
        'The inner loop adds at most k earlier counts, a fixed number for a given set of steps.',
        'Each count is read from the row by position, which takes the same time wherever it is.',
      ],
    },
    space: {
      summary: 'The row keeps one count for every stair, n + 1 in all.',
      growth: 'linear',
      why: [
        'ways holds the count for stair 0 to stair n.',
        'Only the last k counts are ever read again, so keeping just those would need a fixed amount of memory.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Counts billions of ways without listing any of them.',
      'The recurrence relation comes straight from one question: where did the last step come from?',
      'The same code handles any set of step sizes.',
    ],
    cons: [
      'It gives the number of ways, not the ways themselves; listing them still takes as long as there are ways.',
      'The counts outgrow JavaScript’s exact whole numbers after 77 stairs with steps of 1 or 2.',
      'Getting the base case wrong, such as ways[0] = 0, quietly makes every later count wrong.',
    ],
  },

  mistakes: [
    {
      title: 'Starting the floor at 0 ways',
      text: 'It feels as if standing still is not a way to climb, but ways[0] must be 1. With 0 there, stair 2 gets only 1 way, not 2, and every count after it is too small.',
      wrong: {
        javascript: `const ways = [0, 1]
for (let i = 2; i <= 5; i++) {
  ways.push(ways[i - 1] + ways[i - 2])
}
console.log(ways[5])
`,
      },
      right: {
        javascript: `const ways = [1, 1]
for (let i = 2; i <= 5; i++) {
  ways.push(ways[i - 1] + ways[i - 2])
}
console.log(ways[5])
`,
      },
    },
    {
      title: 'Reaching below the floor',
      text: 'With steps of up to 3, stair 2 would read ways[-1], which is `undefined`, and the sum becomes `NaN`. Only add a step size that is no bigger than the stair: `size <= i`.',
    },
    {
      title: 'Treating 1 + 2 and 2 + 1 as one climb',
      text: 'This rule counts sequences of steps, so the order matters. If a question only cares which steps were used, it is a different question with a different rule, as the lesson on coins shows.',
    },
  ],

  applications: [
    {
      title: 'Reading coded messages',
      text: 'If A is 1, B is 2 and so on up to Z = 26, the digits 226 can be read as BZ, VF or BBF. Counting the readings of a long string of digits uses a recurrence relation of exactly this shape: the last letter used one digit or two.',
    },
    {
      title: 'Laying tiles',
      text: 'The number of ways to cover a strip 2 squares tall and n squares long with 2 × 1 tiles follows the same rule: the right end is one upright tile or two flat ones. It is the climbing stairs count again.',
    },
    {
      title: 'Counting in probability',
      text: 'Many probability questions, such as the chance of reaching a score with throws of a die, are worked out by counting the ways to reach each total from the totals below it, filled up from 0.',
    },
  ],

  interview: [
    {
      id: 'climbing-stairs-derive',
      level: 'beginner',
      type: 'scenario',
      question: 'You climb n stairs taking 1 or 2 at a time. How would you work out the number of different ways, and why is it right?',
      expects:
        'Split the ways by their last step: from n − 1 or from n − 2. The groups never overlap and cover every way, so ways[n] = ways[n − 1] + ways[n − 2], with ways[0] = ways[1] = 1. Fill a table from 0 up, or keep two variables. O(n) time.',
      approach: 'Ask where the last step into stair n could have started.',
      steps: [
        'Every climb to stair n ends with a step of 1 from n − 1 or a step of 2 from n − 2.',
        'Each climb is in exactly one of those groups, so add their counts.',
        'Base cases: ways[0] = 1 (no step) and ways[1] = 1.',
        'Fill ways[2] to ways[n] in order and return ways[n].',
      ],
      why: 'Grouping by the last step splits the climbs into groups with no overlap, each the same size as a smaller problem.',
      complexity: { time: 'O(n): one addition for each stair from 2 to n.', space: 'O(n) for the table, or O(1) keeping only the last two counts.' },
      alternatives: ['A memo on the recursive version gives the same O(n) time, with n calls deep.'],
      hints: ['Where could your last step have started?', 'What should ways[0] be so that ways[2] comes out as 2?'],
      followUps: ['What if you could also take 3 stairs at a time?', 'What if some stairs were broken?'],
    },
    {
      id: 'climbing-stairs-decode',
      level: 'intermediate',
      type: 'coding',
      question: 'A message of letters was coded as digits, with A = 1, B = 2, up to Z = 26, and written with no spaces. Write `readings(digits)`: how many ways the string of digits can be read back as letters.',
      expects:
        'A table where place i counts the readings of the first i digits. The last letter used one digit (allowed unless it is 0) or two digits (allowed if they make 10 to 26). Add the counts for those two cases. readings("226") is 3: BZ, VF, BBF. O(n) time.',
      approach: 'Climbing stairs with rules: the last letter is a step of one digit or two, and some steps are not allowed.',
      steps: [
        'ways[0] = 1: an empty string has one reading, the empty message.',
        'For i from 1 to the length: if digit i − 1 is not 0, add ways[i − 1].',
        'If i is 2 or more and the two digits ending at i − 1 make 10 to 26, add ways[i − 2].',
        'Return the last place.',
      ],
      code: {
        javascript: `function readings(digits) {
  const ways = [1]
  for (let i = 1; i <= digits.length; i++) {
    let total = 0
    if (digits[i - 1] !== '0') {
      total = total + ways[i - 1]
    }
    if (i >= 2) {
      const two = digits.slice(i - 2, i)
      if (two >= '10' && two <= '26') {
        total = total + ways[i - 2]
      }
    }
    ways.push(total)
  }
  return ways[digits.length]
}

console.log(readings('226'))
console.log(readings('06'))
`,
      },
      why: 'Every reading ends with a one-digit letter or a two-digit letter, never both, so the two counts add up to all readings. Two strings of two digits compare the same way as the numbers they show, so comparing with "10" and "26" works.',
      complexity: { time: 'O(n) for n digits.', space: 'O(n), or O(1) keeping only the last two counts.' },
      alternatives: ['Top-down with a memo keyed by the position reached.'],
      hints: ['How is this like climbing stairs?', 'Which steps are not allowed? Think about 0.'],
      run: {
        kind: 'function',
        functionName: 'readings',
        starter: {
          javascript: `function readings(digits) {
  // Return how many ways the string of digits can be read back as letters (A = 1 ... Z = 26)
  return 0
}
`,
        },
        tests: [
          { args: ['226'], returns: 3 },
          { args: ['06'], returns: 0 },
          { args: ['10'], returns: 1 },
          { args: ['27'], returns: 1 },
          { args: ['100'], returns: 0 },
          { args: ['11106'], returns: 2 },
        ],
      },
      followUps: ['What does "06" give, and why?', 'How would you list the readings, not just count them?'],
    },
    {
      id: 'climbing-stairs-odd-steps',
      level: 'beginner',
      type: 'output',
      question: 'Here the steps may be 1 or 3 stairs. What does this print?',
      snippet: {
        javascript: `const ways = [1]
for (let i = 1; i <= 6; i++) {
  let total = ways[i - 1]
  if (i >= 3) {
    total = total + ways[i - 3]
  }
  ways.push(total)
}
console.log(ways.join(' '))
`,
      },
      expects:
        'Each stair adds the count one below, and from stair 3 on also the count three below: 1, 1, 1, 2, 3, 4, 6. It prints 1 1 1 2 3 4 6.',
      approach: 'Fill the row by hand, one stair at a time.',
      steps: [
        'Stairs 1 and 2 can only be reached by steps of 1: 1 and 1.',
        'Stair 3: ways[2] + ways[0] = 1 + 1 = 2.',
        'Stair 4: 2 + 1 = 3. Stair 5: 3 + 1 = 4. Stair 6: 4 + 2 = 6.',
      ],
      why: 'The recurrence relation is ways[n] = ways[n − 1] + ways[n − 3], with the second part only when n is 3 or more.',
      alternatives: [],
      hints: ['Which stairs can a last step of 3 come from?', 'Fill the places one by one.'],
      followUps: ['List the 6 climbs of 6 stairs.', 'What would steps of 2 and 3 only give for 1 stair?'],
    },
  ],

  exercises: [
    {
      id: 'climbing-stairs-three-sizes',
      title: 'Steps of 1, 2 or 3',
      level: 'beginner',
      kind: 'function',
      functionName: 'climb3',
      prompt: [
        'Write `climb3(n)`: the number of ways to climb n stairs when each step is 1, 2 or 3 stairs. Different orders of the same steps count as different ways.',
        'The starter uses the rule for steps of 1 or 2. Change the recurrence relation, and keep the work in step with n.',
      ],
      examples: [
        { input: 'climb3(3)', output: '4', note: '1 + 1 + 1, 1 + 2, 2 + 1 and 3.' },
        { input: 'climb3(5)', output: '13' },
      ],
      constraints: ['n is a whole number from 0 to 30.'],
      starter: {
        javascript: `function climb3(n) {
  const ways = [1, 1]
  for (let i = 2; i <= n; i++) {
    ways.push(ways[i - 1] + ways[i - 2])
  }
  return ways[n]
}
`,
      },
      tests: [
        { args: [0], returns: 1 },
        { args: [1], returns: 1 },
        { args: [2], returns: 2 },
        { args: [3], returns: 4 },
        { args: [5], returns: 13 },
        { args: [30], returns: 53798080 },
      ],
      hints: [
        'The last step can now come from three stairs below as well.',
        'ways[i] = ways[i - 1] + ways[i - 2] + ways[i - 3], but only for the stairs that exist.',
        'Start from [1] and add ways[i - size] for each size from 1 to 3 that is no more than i.',
      ],
      solutions: [
        {
          title: 'A table from the bottom up',
          code: {
            javascript: `function climb3(n) {
  const ways = [1]
  for (let i = 1; i <= n; i++) {
    let total = 0
    for (let size = 1; size <= 3 && size <= i; size++) {
      total = total + ways[i - size]
    }
    ways.push(total)
  }
  return ways[n]
}
`,
          },
          explanation:
            'Each stair adds the counts of the up to three stairs a last step could come from. `size <= i` keeps the small stairs from reading below the floor, so the floor, ways[0] = 1, is the only base case.',
          complexity: { time: 'O(n): at most three additions per stair.', space: 'O(n) for the row.' },
        },
        {
          title: 'Top-down, with a memo',
          code: {
            javascript: `const memo = new Map()

function climb3(n) {
  if (n === 0) {
    return 1
  }
  if (memo.has(n)) {
    return memo.get(n)
  }
  let total = 0
  for (let size = 1; size <= 3 && size <= n; size++) {
    total = total + climb3(n - size)
  }
  memo.set(n, total)
  return total
}
`,
          },
          explanation:
            'The same recurrence relation as a function that calls itself. Without the memo, climb3(30) would make over 100 million calls; with it, each stair is worked out once.',
          complexity: { time: 'O(n).', space: 'O(n) for the memo and the calls.' },
        },
      ],
    },
    {
      id: 'climbing-stairs-broken',
      title: 'Broken stairs',
      level: 'intermediate',
      kind: 'function',
      functionName: 'waysAround',
      prompt: [
        'Some stairs are broken and must never be stepped on. Write `waysAround(n, broken)`: the number of ways to climb n stairs with steps of 1 or 2, never landing on a stair whose number is in the list `broken`. The floor is stair 0 and is never broken; stair n is never broken either.',
      ],
      examples: [
        { input: 'waysAround(5, [2])', output: '2', note: '1 + 2 + 2 and 1 + 2 + 1 + 1: both jump over stair 2.' },
        { input: 'waysAround(3, [1, 2])', output: '0', note: 'Two broken stairs side by side cannot be jumped.' },
      ],
      constraints: ['n is a whole number from 1 to 40.', 'broken holds stair numbers from 1 to n − 1, possibly repeated.'],
      starter: {
        javascript: `function waysAround(n, broken) {
  const ways = [1, 1]
  for (let i = 2; i <= n; i++) {
    ways.push(ways[i - 1] + ways[i - 2])
  }
  return ways[n]
}
`,
      },
      tests: [
        { args: [5, []], returns: 8 },
        { args: [5, [2]], returns: 2 },
        { args: [3, [1, 2]], returns: 0 },
        { args: [1, []], returns: 1 },
        { args: [4, [1]], returns: 2 },
        { args: [6, [2, 2]], returns: 3 },
        { args: [12, [5, 9, 10]], returns: 0 },
      ],
      hints: [
        'How many ways are there to stand on a broken stair?',
        'A broken stair gets 0 in the row. Every other stair adds the two below it, as before.',
        'Fill the row from stair 1, checking broken.includes(i) first; stair 1 can only be reached from the floor.',
      ],
      solutions: [
        {
          title: 'A zero for every broken stair',
          code: {
            javascript: `function waysAround(n, broken) {
  const ways = [1]
  for (let i = 1; i <= n; i++) {
    if (broken.includes(i)) {
      ways.push(0)
    } else {
      let total = ways[i - 1]
      if (i >= 2) {
        total = total + ways[i - 2]
      }
      ways.push(total)
    }
  }
  return ways[n]
}
`,
          },
          explanation:
            'There is no way to stand on a broken stair, so its count is 0. Any step from it then adds nothing, which is exactly "never land there". The recurrence relation is unchanged for every other stair. Repeated numbers in broken do no harm.',
          complexity: { time: 'O(n × b) for b broken stairs, because includes looks through the list.', space: 'O(n).' },
        },
        {
          title: 'A Set for quick checks',
          code: {
            javascript: `function waysAround(n, broken) {
  const isBroken = new Set(broken)
  let before = 0
  let last = 1
  for (let i = 1; i <= n; i++) {
    let now = 0
    if (!isBroken.has(i)) {
      now = last + before
    }
    before = last
    last = now
  }
  return last
}
`,
          },
          explanation:
            'A Set answers "is this stair broken?" at once, and only the last two counts are ever read, so two variables replace the row. Starting with before = 0 and last = 1 makes stair 1 read 1 from the floor and 0 from below it.',
          complexity: { time: 'O(n + b).', space: 'O(b) for the Set, plus two variables.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'climbing-stairs',
    input: { n: 5, most: 2 },
    intro: 'The lesson’s 5 stairs with steps of 1 or 2. Watch each place of the row being filled, with arrows from the two places it adds up.',
  },

  experiment: {
    visualizer: 'climbing-stairs',
    intro: 'Choose the number of stairs and the steps you may take, and fill the row again.',
    tasks: [
      '5 stairs with steps of 1 or 2 give 8 ways. Predict the count for 6 stairs, then check.',
      'Choose steps of 1, 2 or 3 with 5 stairs. Predict which places stair 5 reads and its count, then run it.',
      'Run a single stair with each kind of step. Predict both answers first, and say why they are the same.',
      'Using the Fibonacci numbers, predict the count for 12 stairs with steps of 1 or 2, then check it.',
    ],
  },

  quiz: [
    {
      id: 'climbing-stairs-quiz-row',
      type: 'output',
      question: 'What does this print?',
      code: {
        javascript: `const ways = [1, 1]
for (let i = 2; i <= 6; i++) {
  ways.push(ways[i - 1] + ways[i - 2])
}
console.log(ways.join(' '))
`,
      },
      answer: ['1 1 2 3 5 8 13'],
      why: 'Each place is the sum of the two before it: 1 + 1 = 2, 2 + 1 = 3, 3 + 2 = 5, 5 + 3 = 8, 8 + 5 = 13. The row covers stairs 0 to 6.',
    },
    {
      id: 'climbing-stairs-quiz-floor',
      type: 'choice',
      question: 'Why is ways[0], the number of ways to stand on the floor, set to 1?',
      options: [
        { text: 'There is exactly one way to be at the bottom, taking no step, and it makes ways[2] come out as 2.', correct: true, why: 'Doing nothing is one way to be where you start. With it, the rule gives 1 + 1 = 2 for stair 2: 1 + 1 and 2.' },
        { text: 'Lists in JavaScript cannot start with 0.', why: 'A list can start with any value. The 1 is a fact about the staircase, not about JavaScript.' },
        { text: 'It does not matter; any number would do.', why: 'Every later count is built from it. With 0, stair 2 would get 1 way instead of 2, and everything after would be wrong.' },
        { text: 'Because the first stair has one way.', why: 'That is ways[1]. ways[0] is the floor, before any step.' },
      ],
    },
    {
      id: 'climbing-stairs-quiz-rule',
      type: 'blank',
      question: 'Fill in the gap so that the row follows the recurrence relation for steps of 1 or 2, and prints 13 for 6 stairs.',
      code: {
        javascript: `const ways = [1, 1]
for (let i = 2; i <= 6; i++) {
  ways.push(ways[i - 1] + ___)
}
console.log(ways[6])
`,
      },
      answers: ['ways[i - 2]', 'ways[i-2]'],
      prints: ['13'],
      why: 'A last step of 2 comes from stair i − 2, so its count is added to the count for stair i − 1.',
    },
    {
      id: 'climbing-stairs-quiz-floor-bug',
      type: 'bug',
      question: 'This should print 8, the ways to climb 5 stairs with steps of 1 or 2. It prints 5. Which line is wrong?',
      code: {
        javascript: `const ways = [0, 1]
for (let i = 2; i <= 5; i++) {
  ways.push(ways[i - 1] + ways[i - 2])
}
console.log(ways[5])
`,
      },
      line: 1,
      fixed: {
        javascript: `const ways = [1, 1]
for (let i = 2; i <= 5; i++) {
  ways.push(ways[i - 1] + ways[i - 2])
}
console.log(ways[5])
`,
      },
      fixedPrints: ['8'],
      why: 'The floor has one way, not none. With 0 there the row is 0, 1, 1, 2, 3, 5: plain fib, one place behind, so every count is too small.',
    },
    {
      id: 'climbing-stairs-quiz-trace',
      type: 'order',
      question: '`climb(3, 2)` runs. Put what happens in order.',
      steps: [
        'ways starts as [1]: one way to be on the floor.',
        'Stair 1 can only come from the floor: 1 way.',
        'Stair 2 adds stairs 1 and 0: 1 + 1 = 2.',
        'Stair 3 adds stairs 2 and 1: 2 + 1 = 3.',
        'The function returns 3.',
      ],
      why: 'The row is filled from the bottom up, each stair after the ones it reads, and the answer can only be returned once stair 3 is filled.',
    },
    {
      id: 'climbing-stairs-quiz-next',
      type: 'choice',
      question: 'With steps of 1 or 2, there are 34 ways to climb 8 stairs and 55 ways to climb 9. How many ways are there to climb 10?',
      options: [
        { text: '89', correct: true, why: 'ways[10] = ways[9] + ways[8] = 55 + 34 = 89.' },
        { text: '110', why: 'That is 55 doubled. The rule adds the two counts before it, not the last one twice.' },
        { text: '76', why: 'That adds the gap between the last two counts, 55 − 34 = 21, to 55. The rule adds the counts themselves: 55 + 34.' },
        { text: '1,870', why: 'That is 55 × 34. The groups of climbs are added, not multiplied: every climb is in exactly one group.' },
      ],
    },
  ],

  takeaways: [
    'Group the ways by their last step: every way is in exactly one group, so the counts add up.',
    'A recurrence relation gives each answer from smaller answers: ways[n] = ways[n − 1] + ways[n − 2], with ways[0] = 1.',
    'The counts for steps of 1 or 2 are the Fibonacci numbers again, one place along.',
    'The plain recursive count makes 15 calls for 5 stairs, the memo 9, and the table 4 additions; only the first grows exponentially.',
    'Other step sizes change only which earlier places are added.',
  ],

  related: [
    { lesson: 'memoization-vs-tabulation', why: 'Filling a row of answers bottom-up, as this lesson does.' },
    { lesson: 'recursion-trees', why: 'Why the plain recursive count is exponential.' },
    { lesson: 'house-robber', why: 'The next row of answers, where each place chooses the better of two.' },
    { lesson: 'coin-change', why: 'Counting when the order of the coins does not matter.' },
  ],
}
