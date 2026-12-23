// Lesson 5 of "Advanced algorithm patterns". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'fenwick-trees',
  module: 'advanced-patterns',
  title: 'Fenwick trees: running totals that can change',
  summary:
    'A Fenwick tree keeps running totals in pieces as long as each position’s lowest set bit, so both the total of the first i values and a change to one value take O(log n) steps.',

  terms: [
    {
      term: 'Fenwick tree',
      meaning: 'One array that keeps running totals in pieces, so that both the total of the first i values of a list and a change to one value take about log₂ n steps. Named after Peter Fenwick, who described it in 1994.',
    },
    {
      term: 'binary indexed tree',
      meaning: 'Another name for a Fenwick tree: the binary digits of each position decide which values it holds the total of.',
    },
    {
      term: 'lowest set bit',
      meaning: 'The rightmost 1 in a number’s binary digits, taken as a number on its own. 12 is 1100 in binary, so its lowest set bit is 100, which is 4. In JavaScript, i & -i gives it.',
    },
  ],

  intro: [
    'In the prefix sums lesson you added a list up once, kept every running total, and then found the total of any stretch with one subtraction. That works beautifully, as long as the list never changes.',
    'Change one value, and every running total after it is wrong. Fixing them costs up to n steps per change. This lesson builds a structure that sits between the two: both the total of the first i values and a change to one value take about log₂ n steps. It moves by binary digits, so it puts the bit lessons to work.',
  ],

  why: [
    'Many lists keep changing while people keep asking about them. A shop records sales per day and corrects yesterday’s figure, while someone asks for the total of the last month. A game updates a player’s points, while the leaderboard asks how many players have fewer.',
    'With changes and questions mixed together, both simple tools are slow. Keeping only the list makes each total cost up to n steps. Keeping running totals makes each change cost up to n steps. For a million values, that is up to a million steps for one operation. The structure in this lesson needs about 20, because log₂ of a million is about 20.',
  ],

  analogy: [
    'Your toolbox holds two tools that each half fit this job. A notebook of running totals answers “how much up to here?” in one look, but change one number and every total after it must be rubbed out and written again. The list itself is easy to change, but adding it up means going through all of it.',
    'Now picture a set of measuring rods of lengths 1, 2, 4 and 8. To measure 13, you do not lay down thirteen rods of length 1: you lay an 8, a 4 and a 1 end to end. Any whole length is a few rods, one for each 1 in its binary digits.',
    'The tool in this lesson stores totals the way those rods measure. Each stored total covers a stretch of 1, 2, 4 or 8 values, so any running total is a few stored totals laid end to end, and a change touches only the few that lie over it. Half the skill is knowing which tool fits: for a list that never changes, the notebook; for one that does, the rods.',
  ],

  beginner: [
    'The structure is called a **Fenwick tree**, after Peter Fenwick, who described it in 1994. It is also called a **binary indexed tree**, because the binary digits of each position decide what is stored there. Despite the name, it is just one array, `tree`, one place longer than the list.',
    'Positions count from 1. Place i holds the total of a stretch of values that ends at position i. How long is the stretch? As long as the **lowest set bit** of i: the rightmost 1 in i’s binary digits, taken as a number on its own. 6 is 110 in binary, its lowest set bit is 10, which is 2, so `tree[6]` holds the total of 2 values: positions 5 and 6.',
    {
      type: 'table',
      caption: 'What each place of a Fenwick tree over 8 values covers',
      head: ['i', 'Binary', 'Lowest set bit', 'tree[i] covers'],
      rows: [
        ['1', '0001', '1', 'position 1'],
        ['2', '0010', '2', 'positions 1 to 2'],
        ['3', '0011', '1', 'position 3'],
        ['4', '0100', '4', 'positions 1 to 4'],
        ['5', '0101', '1', 'position 5'],
        ['6', '0110', '2', 'positions 5 to 6'],
        ['7', '0111', '1', 'position 7'],
        ['8', '1000', '8', 'positions 1 to 8'],
      ],
    },
    'JavaScript gives the lowest set bit in one step: `i & -i`. In two’s complement, -i is i with every bit flipped, plus 1. The flip turns i’s lowest 1 into a 0 and the 0s below it into 1s, and adding 1 carries back up to that same place. So i and -i share exactly one 1: the lowest set bit. For 6: 00000110 & 11111010 is 00000010, which is 2.',
    '**The total of the first i values**: start at i, add `tree[i]`, then drop i by its lowest set bit, and repeat until i is 0. Each stretch starts just after the next one ends, so they fit end to end. With the values 5, 3, 8, 1, 6, 2, 7, 4, the tree holds 5, 8, 8, 17, 6, 8, 7, 36, and the total of the first 6 values is tree[6] + tree[4] = 8 + 17 = 25.',
    '**Adding x to the value at position i**: start at i, add x to `tree[i]`, then climb i by its lowest set bit, and repeat while i is inside the tree. That visits exactly the places whose stretch covers position i. Adding 2 at position 3 changes tree[3], tree[4] and tree[8].',
    {
      type: 'code',
      code: {
        javascript: `const values = [5, 3, 8, 1, 6, 2, 7, 4]
const tree = [0, 0, 0, 0, 0, 0, 0, 0, 0]

function add(i, x) {
  while (i < tree.length) {
    tree[i] = tree[i] + x
    i = i + (i & -i)
  }
}

function sum(i) {
  let total = 0
  while (i > 0) {
    total = total + tree[i]
    i = i - (i & -i)
  }
  return total
}

for (let i = 1; i <= values.length; i++) {
  add(i, values[i - 1])
}
console.log(sum(6))
add(3, 2)
console.log(sum(6))
`,
      },
      caption: 'Prints 25, then 27.',
    },
    'The total of the stretch from position l to position r, a range sum, is sum(r) − sum(l − 1), just as with prefix sums. After the change, positions 3 to 6 total 27 − 8 = 19.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the toolbox',
      text: 'Each place of tree is a measuring rod of length 1, 2, 4 or 8, laid so that it ends at its own position. A running total is a few rods laid end to end, and a change only touches the rods that lie over it.',
    },
  ],

  technical: [
    'Why the total works: dropping the lowest set bit from i gives j = i − (i & −i), and tree[i] covers positions j + 1 to i. So each step covers the stretch just below the one before, with no gap and no overlap, until j is 0. Each step clears one 1 from i, so the total of the first i values takes as many steps as i has 1s: at most about log₂ n + 1. For 13, which is 1101, it adds tree[13], tree[12] and tree[8]: position 13, positions 9 to 12 and positions 1 to 8.',
    'Why adding works: climbing to i + (i & −i) moves to the next place whose stretch also covers the position. Each climb moves the lowest set bit at least one place to the left, so an add takes at most about log₂ n steps too. From position 5 in a tree of 16 it visits 5, 6, 8 and 16.',
    'Positions start at 1 because 0 has no set bit: 0 & -0 is 0, so a loop at position 0 would never move. The array has n + 1 places and tree[0] is never used. To use a Fenwick tree with a list counted from 0, add 1 to every position on the way in.',
    'Building with n adds costs O(n log n). It can also be built in O(n): copy the values into places 1 to n, then, for each i in order, add tree[i] into tree[i + (i & −i)] if that place exists.',
    'A Fenwick tree adds and keeps running totals. To set a value instead of adding to it, keep the values as well and add the difference, the new value minus the old. It works for anything that can be added and taken away again, such as counts. It cannot keep the smallest or largest value of a stretch, because a smallest value cannot be taken back out of a total. The next lesson’s tree can.',
    'Bitwise operators work on 32-bit whole numbers, so `i & -i` is one step for any position up to about two billion. Each operation is O(log n) and the whole structure is O(n) memory: about as small and as quick as a structure for changing totals gets.',
  ],

  figures: [
    {
      figure: 'fenwick-stretches',
      caption:
        'The values 5, 3, 8, 1, 6, 2, 7, 4 and their Fenwick tree. The total of the first 6 values is tree[6], covering positions 5 to 6, plus tree[4], covering positions 1 to 4: 8 + 17 = 25.',
    },
  ],

  walkthrough: {
    intro: 'A Fenwick tree built from the lesson’s eight values, asked for a running total, changed, asked again, and then asked for a range sum.',
    code: {
      javascript: `function add(tree, i, x) {
  while (i < tree.length) {
    tree[i] = tree[i] + x
    i = i + (i & -i)
  }
}

function sum(tree, i) {
  let total = 0
  while (i > 0) {
    total = total + tree[i]
    i = i - (i & -i)
  }
  return total
}

const values = [5, 3, 8, 1, 6, 2, 7, 4]
const tree = []
for (let k = 0; k <= values.length; k++) {
  tree.push(0)
}
for (let i = 1; i <= values.length; i++) {
  add(tree, i, values[i - 1])
}
console.log('tree: ' + tree.slice(1).join(' '))
console.log('first 6: ' + sum(tree, 6))
add(tree, 3, 2)
console.log('first 6: ' + sum(tree, 6))
console.log('3 to 6: ' + (sum(tree, 6) - sum(tree, 2)))
`,
    },
    steps: [
      { lines: [17, 21], text: 'Eight values, and a tree of nine zeros: places 1 to 8, plus tree[0], which is never used.' },
      { lines: [22, 23], text: 'Build: add each value at its position, counting from 1. The value at position i is values[i - 1].' },
      { lines: [1, 5], text: 'add grows tree[i] by x, then climbs i by its lowest set bit while i is inside the tree. The 5 at position 1 goes into places 1, 2, 4 and 8.' },
      { lines: [25], text: 'Print places 1 to 8: 5 8 8 17 6 8 7 36. Place 8 holds the total of all eight values.' },
      { lines: [26], text: 'Ask for the total of the first 6 values.' },
      { lines: [8, 14], text: 'sum adds tree[6], 8, and drops 6 by its lowest set bit, 2, to 4. It adds tree[4], 17, and drops 4 by 4 to 0. It returns 25.' },
      { lines: [27], text: 'Add 2 to the value at position 3.' },
      { lines: [1, 5], text: 'i climbs from 3 to 4, to 8, then to 16, outside the tree: tree[3], tree[4] and tree[8] each grow by 2.' },
      { lines: [28], text: 'The total of the first 6 again: tree[6] + tree[4] = 8 + 19 = 27.' },
      { lines: [29], text: 'A range sum: positions 3 to 6 are the first 6 minus the first 2, 27 − 8 = 19.' },
    ],
    output: ['tree: 5 8 8 17 6 8 7 36', 'first 6: 25', 'first 6: 27', '3 to 6: 19'],
  },

  complexity: {
    time: {
      summary: 'O(log n) for each running total or each add on n values; building with n adds is O(n log n).',
      best: 'A total takes one step for each 1 in i’s binary digits, so the total of all 8 values in a tree of 8 is a single step, tree[8]. An add at position 8 is one step too.',
      average: 'About half of a position’s binary digits are 1s, so a total takes about (log₂ n)/2 steps; an add climbs about as far.',
      worst: 'A position whose digits are all 1s, such as 7 or 15, takes about log₂ n steps to total, and an add at position 1 climbs through every power of two.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'Each step of a total clears one 1 from i, and i has at most about log₂ n + 1 binary digits.',
        'Each step of an add moves i’s lowest set bit at least one place left, so it can climb at most about log₂ n times before passing n.',
        'i & -i is one bitwise operation on a 32-bit number: a constant amount of work.',
      ],
    },
    space: {
      summary: 'O(n): one array of n + 1 numbers.',
      growth: 'linear',
      why: ['tree has one place for each value, plus tree[0], which is never used.', 'A total or an add keeps only i and a running total.'],
    },
  },

  prosCons: {
    pros: [
      'Both a running total and a change take O(log n), where each simple tool is slow at one of them.',
      'It is one array of n + 1 numbers: no nodes and no pointers.',
      'The whole structure is two short loops.',
    ],
    cons: [
      'Positions must start at 1, an easy source of off-by-one mistakes.',
      'It keeps totals and counts, which can be taken away again, but not the smallest or largest value of a stretch.',
      'Why it works is hard to see from the code alone.',
    ],
  },

  mistakes: [
    {
      title: 'Starting positions at 0',
      text: 'The lowest set bit of 0 is 0, so an add at position 0 never moves and loops for ever. Shift every position up by one on the way in: the value at index k goes to position k + 1.',
      wrong: {
        javascript: `const values = [4, 7, 1]
const tree = [0, 0, 0]
function add(i, x) {
  while (i < tree.length) {
    tree[i] = tree[i] + x
    i = i + (i & -i)
  }
}
for (let k = 0; k < values.length; k++) {
  add(k, values[k])
}
`,
      },
      right: {
        javascript: `const values = [4, 7, 1]
const tree = [0, 0, 0, 0]
function add(i, x) {
  while (i < tree.length) {
    tree[i] = tree[i] + x
    i = i + (i & -i)
  }
}
for (let k = 0; k < values.length; k++) {
  add(k + 1, values[k])
}
console.log(tree.join(' '))
`,
      },
    },
    {
      title: 'Adding the new value instead of the difference',
      text: 'add(i, x) adds x to what is there. To change the value at position i from 8 to 10, add 2, not 10. Keep the values in their own array, so that the difference, new minus old, can be worked out.',
    },
    {
      title: 'Asking it for the smallest value of a stretch',
      text: 'The range sum from l to r works because sum(l − 1) can be taken away from sum(r). A smallest value cannot be taken away like that, so a Fenwick tree cannot give the smallest or largest value of any stretch. The next lesson’s tree can.',
    },
  ],

  applications: [
    {
      title: 'Data compression',
      text: 'Peter Fenwick designed it for arithmetic coding, a way of compressing data that needs running totals of how often each symbol has appeared so far, updated after every symbol.',
    },
    {
      title: 'Ranks on a changing leaderboard',
      text: 'Keep, for every possible score, how many players have it. A player’s rank is one more than the number of players with a higher score: a range sum over the scores, while scores keep changing.',
    },
    {
      title: 'Counting inversions one number at a time',
      text: 'Walk a list from the left, keeping a count of every value seen so far. The values already seen that are bigger than the current one form a range sum, and each new value is one add: another O(n log n) way to count the inversions of the divide and conquer lesson.',
    },
  ],

  interview: [
    {
      id: 'fenwick-trees-when',
      level: 'beginner',
      type: 'concept',
      question: 'When would you use a Fenwick tree rather than an array of prefix sums?',
      expects:
        'When the values change between questions. Prefix sums answer in O(1) but a change costs O(n). A Fenwick tree costs O(log n) for both. If the list never changes, prefix sums are simpler and faster.',
      approach: 'Compare the cost of a question and of a change for each tool.',
      steps: [
        'Prefix sums: a range sum is one subtraction, but changing one value means fixing every total after it.',
        'Fenwick tree: both take about log₂ n steps.',
        'Many changes mixed with many questions: the Fenwick tree. No changes: prefix sums.',
      ],
      why: 'Each tool is fast at one job and the Fenwick tree is reasonably fast at both, so the mix of jobs decides.',
      alternatives: ['If you need the smallest or largest of a stretch, neither fits; a tree of stretches, as in the next lesson, does.'],
      hints: ['What does a change cost with prefix sums?', 'Prefix sums: O(1) a question, O(n) a change. A Fenwick tree: O(log n) for both. Which suits a list that keeps changing?'],
      followUps: ['What does building a Fenwick tree cost?'],
    },
    {
      id: 'fenwick-trees-visits',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print? Explain each list of places.',
      snippet: {
        javascript: `function totalPlaces(i) {
  const places = []
  while (i > 0) {
    places.push(i)
    i = i - (i & -i)
  }
  return places
}

function addPlaces(i, n) {
  const places = []
  while (i <= n) {
    places.push(i)
    i = i + (i & -i)
  }
  return places
}

console.log(totalPlaces(13).join(' '))
console.log(addPlaces(5, 16).join(' '))
`,
      },
      expects: 'It prints 13 12 8, then 5 6 8 16. 13 is 1101: dropping its lowest set bit three times gives 12, 8, 0. From 5 (101), climbing gives 6 (110), 8 (1000) and 16 (10000), then 32, past 16.',
      approach: 'Write each number in binary and follow its lowest set bit.',
      steps: [
        '13 = 1101, lowest set bit 1: 12 = 1100, lowest 4: 8 = 1000, lowest 8: 0. Places 13, 12, 8.',
        '5 = 101, lowest 1: 6 = 110, lowest 2: 8 = 1000, lowest 8: 16, lowest 16: 32 > 16. Places 5, 6, 8, 16.',
      ],
      why: 'The total of the first 13 values is three stretches end to end: 13 alone, 9 to 12 and 1 to 8. Position 5 lies inside the stretches of places 5, 6, 8 and 16.',
      alternatives: [],
      hints: ['Write 13 and 5 in binary.', '`i & -i` is the lowest set bit of i: `totalPlaces` takes it away each time, `addPlaces` adds it.'],
      followUps: ['Which position needs the most steps to total, in a tree of 16?'],
    },
    {
      id: 'fenwick-trees-inversions',
      level: 'advanced',
      type: 'coding',
      question: 'Count the inversions of a list of whole numbers from 0 to 1,000 using a Fenwick tree over the values. Write it as a function `countInversions(numbers)`.',
      expects:
        'Walk from the left, keeping counts of the values seen, indexed by value + 1. For each number, the seen values bigger than it are the count seen so far minus the total of counts up to its own value. Add that, then add 1 at its position. O(n log M) for values up to M.',
      approach: 'An inversion is an earlier number that is bigger. Ask, for each number, how many earlier ones are bigger.',
      steps: [
        'Make a Fenwick tree with a place for every possible value.',
        'For the number at index seen, the earlier numbers not bigger than it are sum(value + 1).',
        'So seen − sum(value + 1) are bigger: add that to the count, then add 1 at value + 1.',
      ],
      code: {
        javascript: `function add(tree, i, x) {
  while (i < tree.length) {
    tree[i] = tree[i] + x
    i = i + (i & -i)
  }
}

function sum(tree, i) {
  let total = 0
  while (i > 0) {
    total = total + tree[i]
    i = i - (i & -i)
  }
  return total
}

function countInversions(numbers) {
  let largest = 0
  for (const number of numbers) {
    largest = Math.max(largest, number)
  }
  const tree = []
  for (let k = 0; k <= largest + 1; k++) {
    tree.push(0)
  }
  let count = 0
  for (let seen = 0; seen < numbers.length; seen++) {
    const position = numbers[seen] + 1
    count = count + seen - sum(tree, position)
    add(tree, position, 1)
  }
  return count
}

console.log(countInversions([5, 2, 8, 1, 9, 3]))
`,
      },
      why: 'sum(value + 1) counts the earlier numbers that are smaller or equal, so the rest of the earlier numbers are strictly bigger: exactly the inversions that end at this number.',
      complexity: { time: 'O(n log M) for n numbers with values up to M.', space: 'O(M) for the tree.' },
      alternatives: ['Merge sort with a counter, from the divide and conquer lesson: O(n log n) whatever the size of the values.'],
      hints: ['How many earlier numbers are bigger than this one?', 'Can a running total over the values tell you how many are smaller or equal?'],
      run: {
        kind: 'function',
        functionName: 'countInversions',
        starter: {
          javascript: `function countInversions(numbers) {
  // Return how many pairs i < j have numbers[i] bigger than numbers[j]; every number is from 0 to 1000
  return 0
}
`,
        },
        tests: [
          { args: [[5, 2, 8, 1, 9, 3]], returns: 7 },
          { args: [[]], returns: 0 },
          { args: [[3, 2, 1]], returns: 3 },
          { args: [[4, 4, 4]], returns: 0 },
          { args: [[1000, 0]], returns: 1 },
          { args: [[2, 4, 1, 3, 5]], returns: 3 },
        ],
      },
      followUps: ['What if the values could be as large as a billion?'],
    },
  ],

  exercises: [
    {
      id: 'fenwick-trees-stretch',
      title: 'Which stretch does a place cover?',
      level: 'beginner',
      kind: 'function',
      functionName: 'stretchOf',
      prompt: [
        'In a Fenwick tree, place i holds the total of a stretch that ends at position i and is as long as i’s lowest set bit. Write `stretchOf(i)`: the first and last positions of that stretch, as [first, last].',
      ],
      examples: [
        { input: 'stretchOf(6)', output: '[5, 6]', note: '6 is 110, its lowest set bit is 2: two positions ending at 6.' },
        { input: 'stretchOf(8)', output: '[1, 8]' },
      ],
      constraints: ['i is a whole number from 1 to 255.'],
      starter: {
        javascript: `function stretchOf(i) {
  const length = 1
  return [i - length + 1, i]
}
`,
      },
      tests: [
        { args: [6], returns: [5, 6] },
        { args: [8], returns: [1, 8] },
        { args: [7], returns: [7, 7] },
        { args: [1], returns: [1, 1] },
        { args: [12], returns: [9, 12] },
        { args: [160], returns: [129, 160] },
      ],
      hints: ['The length of the stretch is the lowest set bit of i.', 'i & -i gives it in one step.', 'The stretch ends at i, so it starts at i − length + 1.'],
      solutions: [
        {
          title: 'i & -i',
          code: {
            javascript: `function stretchOf(i) {
  const length = i & -i
  return [i - length + 1, i]
}
`,
          },
          explanation: 'i & -i keeps only the lowest set bit of i, which is the length of the stretch. The stretch ends at i, so its first position is length − 1 places before.',
          complexity: { time: 'O(1).', space: 'O(1).' },
        },
        {
          title: 'Double a power of two until it fits',
          code: {
            javascript: `function stretchOf(i) {
  let length = 1
  while (i % (length * 2) === 0) {
    length = length * 2
  }
  return [i - length + 1, i]
}
`,
          },
          explanation: 'The lowest set bit is the biggest power of two that divides i exactly. Start at 1 and keep doubling while the next power of two still divides i.',
          complexity: { time: 'O(log i).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'fenwick-trees-totals',
      title: 'Totals of a changing list',
      level: 'intermediate',
      kind: 'function',
      functionName: 'rangeTotals',
      prompt: [
        'Write `rangeTotals(values, commands)`. Positions count from 1. Each command is either `[\'add\', i, x]`, which adds x to the value at position i, or `[\'sum\', l, r]`, which asks for the total of positions l to r.',
        'Return an array of the totals asked for, in order. Use a Fenwick tree, so that each command takes about log₂ n steps.',
      ],
      examples: [
        { input: "rangeTotals([5, 3, 8, 1, 6, 2, 7, 4], [['sum', 1, 6], ['add', 3, 2], ['sum', 1, 6], ['sum', 3, 6]])", output: '[25, 27, 19]' },
        { input: "rangeTotals([9], [['sum', 1, 1], ['add', 1, -4], ['sum', 1, 1]])", output: '[9, 5]' },
      ],
      constraints: ['From 1 to 1,000 values and up to 1,000 commands.', 'Every position is between 1 and the number of values, and l is never after r.', 'x may be negative.'],
      starter: {
        javascript: `function rangeTotals(values, commands) {
  const answers = []
  // Your code here
  return answers
}
`,
      },
      tests: [
        { args: [[5, 3, 8, 1, 6, 2, 7, 4], [['sum', 1, 6], ['add', 3, 2], ['sum', 1, 6], ['sum', 3, 6]]], returns: [25, 27, 19] },
        { args: [[9], [['sum', 1, 1], ['add', 1, -4], ['sum', 1, 1]]], returns: [9, 5] },
        { args: [[1, 2, 3], [['add', 2, 5]]], returns: [] },
        { args: [[0, 0, 0, 0], [['add', 4, 7], ['sum', 1, 3], ['sum', 2, 4]]], returns: [0, 7] },
        { args: [[2, 4, 6, 8, 10], [['sum', 2, 2], ['sum', 1, 5], ['add', 5, -10], ['sum', 4, 5]]], returns: [4, 30, 8] },
        { args: [[3, 3, 3, 3, 3, 3], [['sum', 1, 6], ['add', 1, 1], ['add', 6, 1], ['sum', 2, 5], ['sum', 1, 6]]], returns: [18, 12, 20] },
      ],
      hints: [
        'Build the tree first: n + 1 zeros, then add each value at its position.',
        'For an add command, call add. For a sum command, the answer is sum(r) − sum(l − 1).',
        'sum(0) is 0, because the loop does not run, so l = 1 needs no special case.',
      ],
      solutions: [
        {
          title: 'A Fenwick tree',
          code: {
            javascript: `function rangeTotals(values, commands) {
  const tree = []
  for (let k = 0; k <= values.length; k++) {
    tree.push(0)
  }
  for (let i = 1; i <= values.length; i++) {
    add(tree, i, values[i - 1])
  }
  const answers = []
  for (const [name, a, b] of commands) {
    if (name === 'add') {
      add(tree, a, b)
    } else {
      answers.push(sum(tree, b) - sum(tree, a - 1))
    }
  }
  return answers
}

function add(tree, i, x) {
  while (i < tree.length) {
    tree[i] = tree[i] + x
    i = i + (i & -i)
  }
}

function sum(tree, i) {
  let total = 0
  while (i > 0) {
    total = total + tree[i]
    i = i - (i & -i)
  }
  return total
}
`,
          },
          explanation: 'Every add climbs through the places that cover its position, and every range sum is two running totals, each dropping through a few places. Both cost about log₂ n steps.',
          complexity: { time: 'O((n + q) log n) for n values and q commands.', space: 'O(n).' },
        },
        {
          title: 'Keep the list and add up each stretch',
          code: {
            javascript: `function rangeTotals(values, commands) {
  const list = values.slice()
  const answers = []
  for (const [name, a, b] of commands) {
    if (name === 'add') {
      list[a - 1] = list[a - 1] + b
    } else {
      let total = 0
      for (let p = a; p <= b; p++) {
        total = total + list[p - 1]
      }
      answers.push(total)
    }
  }
  return answers
}
`,
          },
          explanation: 'A change is one step, but every total walks its whole stretch. Fine for a few commands, slow for many long stretches.',
          complexity: { time: 'O(q × n) at worst.', space: 'O(n) for the copy.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'fenwick',
    input: {
      values: [5, 3, 8, 1, 6, 2, 7, 4],
      commands: [
        { command: 'sum', args: [6] },
        { command: 'add', args: [3, 2] },
        { command: 'sum', args: [6] },
      ],
    },
    intro: 'The lesson’s eight values. Watch the build climb by the lowest set bit, then sum 6 drop from place 6 to place 4, add 3 2 climb through places 3, 4 and 8, and sum 6 give 27.',
  },

  experiment: {
    visualizer: 'fenwick',
    intro: 'Choose values and commands, and watch i climb and drop by its lowest set bit. Before each run, predict which places each command visits.',
    tasks: [
      'On the example, predict from the binary digits of 6 which places sum 6 adds up, then check.',
      'Change the first command to sum 7. Predict how many places it adds up, and which, then check.',
      'Add the command add 1 1. Predict which places of the tree it changes, then check.',
      'Press “Positions outside the list”. Predict what is printed for sum 0 and for add 5 2.',
    ],
  },

  quiz: [
    {
      id: 'fenwick-trees-quiz-lowest',
      type: 'choice',
      question: 'What is the lowest set bit of 12?',
      options: [
        { text: '4', correct: true, why: '12 is 1100 in binary. Its rightmost 1, on its own, is 100, which is 4.' },
        { text: '2', why: 'The rightmost 1 is in position 2, counting from 0 at the right, but the bit itself is worth 2², which is 4.' },
        { text: '8', why: '8 is the highest set bit of 12, the leftmost 1, not the lowest.' },
        { text: '1', why: 'The last binary digit of 12 is 0, because 12 is even. Only odd numbers have 1 as their lowest set bit.' },
      ],
    },
    {
      id: 'fenwick-trees-quiz-drops',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `let i = 11
while (i > 0) {
  console.log(i)
  i = i - (i & -i)
}
`,
      },
      answer: ['11', '10', '8'],
      why: '11 is 1011, so it drops by 1 to 10. 10 is 1010, so it drops by 2 to 8. 8 is 1000, so it drops by 8 to 0, and the loop stops. These are the places the total of the first 11 values adds up.',
    },
    {
      id: 'fenwick-trees-quiz-last-place',
      type: 'bug',
      question: 'This should print 10, the total of 1, 2, 3 and 4. It prints 0. Which line is wrong?',
      code: {
        javascript: `const values = [1, 2, 3, 4]
const tree = [0, 0, 0, 0, 0]

function add(i, x) {
  while (i < tree.length - 1) {
    tree[i] = tree[i] + x
    i = i + (i & -i)
  }
}

function sum(i) {
  let total = 0
  while (i > 0) {
    total = total + tree[i]
    i = i - (i & -i)
  }
  return total
}

for (let i = 1; i <= values.length; i++) {
  add(i, values[i - 1])
}
console.log(sum(4))
`,
      },
      line: 5,
      fixed: {
        javascript: `const values = [1, 2, 3, 4]
const tree = [0, 0, 0, 0, 0]

function add(i, x) {
  while (i < tree.length) {
    tree[i] = tree[i] + x
    i = i + (i & -i)
  }
}

function sum(i) {
  let total = 0
  while (i > 0) {
    total = total + tree[i]
    i = i - (i & -i)
  }
  return total
}

for (let i = 1; i <= values.length; i++) {
  add(i, values[i - 1])
}
console.log(sum(4))
`,
      },
      fixedPrints: ['10'],
      why: 'tree has 5 places, 0 to 4, and place 4 is a real place: it holds the total of positions 1 to 4. Stopping before tree.length − 1 never writes to it, so sum(4), which reads only tree[4], gets 0.',
    },
    {
      id: 'fenwick-trees-quiz-climb',
      type: 'blank',
      question: 'Fill in the gap so that add climbs to the next place that covers the position, and the program prints 25.',
      code: {
        javascript: `const values = [5, 3, 8, 1, 6, 2, 7, 4]
const tree = [0, 0, 0, 0, 0, 0, 0, 0, 0]

function add(i, x) {
  while (i < tree.length) {
    tree[i] = tree[i] + x
    i = i + (___)
  }
}

function sum(i) {
  let total = 0
  while (i > 0) {
    total = total + tree[i]
    i = i - (i & -i)
  }
  return total
}

for (let i = 1; i <= values.length; i++) {
  add(i, values[i - 1])
}
console.log(sum(6))
`,
      },
      answers: ['i & -i', 'i&-i', '-i & i', '-i&i'],
      prints: ['25'],
      why: 'Adding the lowest set bit moves to the next place whose stretch also covers the position. The first 6 values, 5, 3, 8, 1, 6 and 2, total 25.',
    },
    {
      id: 'fenwick-trees-quiz-thirteen',
      type: 'order',
      question: 'Put the steps of finding the total of the first 13 values in order.',
      steps: [
        'Add tree[13], which covers position 13 alone.',
        'Drop 13 by its lowest set bit, 1, to 12.',
        'Add tree[12], which covers positions 9 to 12.',
        'Drop 12 by its lowest set bit, 4, to 8.',
        'Add tree[8], which covers positions 1 to 8, then drop to 0 and stop.',
      ],
      why: 'The total starts at position 13 and works down: each drop clears the lowest 1 of 1101, giving 1100 and then 1000, and each stretch starts just after the next one ends.',
    },
    {
      id: 'fenwick-trees-quiz-zero',
      type: 'choice',
      question: 'Why do the positions of a Fenwick tree start at 1, not 0?',
      options: [
        { text: 'Because 0 has no set bit: 0 & -0 is 0, so from position 0, i would never move.', correct: true, why: 'Every move adds or takes away the lowest set bit. At 0 that is 0, so an add would loop for ever.' },
        { text: 'Because JavaScript arrays start at 1.', why: 'They start at 0. That is exactly why tree[0] is left unused and the array is one place longer.' },
        { text: 'To save memory.', why: 'It costs memory: one extra place, tree[0], that is never used.' },
        { text: 'Because the first value of the list is always 0.', why: 'The values can be anything. The positions start at 1; the values do not change.' },
      ],
    },
  ],

  takeaways: [
    'Prefix sums go wrong when a value changes; a Fenwick tree keeps both running totals and changes at O(log n).',
    'A Fenwick tree, or binary indexed tree, is one array: tree[i] holds the total of a stretch ending at i, as long as i’s lowest set bit.',
    'i & -i is the lowest set bit, because in two’s complement -i shares only that 1 with i.',
    'To total the first i values, add tree[i] and drop i by its lowest set bit; to add to position i, climb by it.',
    'Positions start at 1, since 0 has no set bit; the range sum from l to r is sum(r) − sum(l − 1).',
  ],

  related: [
    { lesson: 'prefix-sums-intro', why: 'Running totals for a list that never changes.' },
    { lesson: 'bit-tricks', why: 'Set bits, and tricks with & and two’s complement.' },
    { lesson: 'divide-and-conquer', why: 'Counting inversions, which a Fenwick tree can also do.' },
    { lesson: 'segment-trees', why: 'A tree of stretches that also gives the smallest or largest value.' },
  ],
}
