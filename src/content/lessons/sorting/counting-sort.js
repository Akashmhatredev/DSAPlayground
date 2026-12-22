// Lesson 6 of "Sorting". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'counting-sort',
  module: 'sorting',
  title: 'Counting sort: sorting without comparing',
  summary:
    'Counting sort never compares two items: it counts how many there are of each value, then puts every item straight into its place, in work that grows with n plus the range of values.',

  terms: [
    {
      term: 'comparison sort',
      meaning: 'A sort that learns about the order of the items only by comparing them with each other, two at a time.',
    },
    {
      term: 'counting sort',
      meaning: 'Sorting whole numbers from a small known range by counting how many items have each value, then placing the items by those counts, without comparing items.',
    },
  ],

  intro: [
    'Every sort so far has worked the same way underneath: pick two items, ask which is smaller, act on the answer. Bubble, selection, insertion, merge and quick sort differ only in which pairs they ask about. And it has been proved that any sort working like that needs about n × log₂ n comparisons in the worst case. Merge sort already reaches that limit.',
    'This lesson’s sort goes under the limit, by never comparing items at all. It does that by using something about the values themselves: they are whole numbers from a small, known range, such as marks from 0 to 100 or dice rolls from 1 to 6.',
  ],

  why: [
    'A great deal of real data has exactly that shape: lots of items, few possible values. Ten thousand exam marks from 0 to 100. A million people’s ages. Every pixel of a photo, each with a brightness from 0 to 255. Sorting such data by comparing wastes most of its work.',
    'Counting sort handles it in a couple of passes over the data. It is also stable, which makes it the building block of sorts that handle bigger numbers digit by digit, and its first step, counting how often each value appears, is useful entirely on its own.',
  ],

  analogy: [
    'A teacher has thirty tests to sort by grade, and every grade is from 1 to 5. She does not compare tests with each other at all. She puts five empty trays on the desk, labelled 1 to 5, and drops each test into the tray for its grade, in the order the tests come.',
    'Then she empties the trays in order onto one pile: everything from tray 1, then tray 2, up to tray 5. The pile is sorted. She looked at each test once to drop it in, and once more to move it to the pile. With thirty tests or three thousand, it is two looks per test plus the five trays.',
    'Within each tray the tests are still in the order they arrived, so two pupils with the same grade stay in their original order. And the method only works because she knew the grades were 1 to 5: with marks from 0 to a million, she would need a million trays.',
  ],

  beginner: [
    'A sort that learns about the order only by comparing items, two at a time, is a **comparison sort**. All five sorts so far are comparison sorts. **Counting sort** is not. It sorts whole numbers from a small known range, say 0 to k, in two steps:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Count: make one counter for every possible value, 0 to k, all starting at 0. Go through the items once, adding 1 to the counter for each item’s value.',
        'Rebuild: go through the counters in order. Write each value into the array as many times as its counter says.',
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `const items = [3, 1, 4, 1, 5, 2]
const largest = 5

const counts = new Array(largest + 1).fill(0)
for (const item of items) {
  counts[item] = counts[item] + 1
}
console.log(counts)

let next = 0
for (let value = 0; value <= largest; value++) {
  for (let copy = 0; copy < counts[value]; copy++) {
    items[next] = value
    next = next + 1
  }
}
console.log(items)
`,
      },
      caption: 'Prints [0, 2, 1, 1, 1, 1], then [1, 1, 2, 3, 4, 5].',
    },
    '`new Array(largest + 1).fill(0)` makes `largest + 1` counters, one for each value from 0 to largest, all 0. `counts[item]` uses the item’s value as an index, so the counter is found in one step, with no comparing. After counting, `counts[1]` is 2: there are two 1s.',
    'That simple version writes fresh numbers, which is fine for plain numbers. But often the value is only the sort key of something bigger, such as a pupil with a grade, and the whole item must be moved. Then counting sort works out where each value’s block of places starts, and puts every item into the next free place of its block, in the order the items come:',
    {
      type: 'code',
      code: {
        javascript: `const pupils = [['Ava', 3], ['Ben', 1], ['Cara', 3], ['Dev', 2]]
const largest = 3

const counts = new Array(largest + 1).fill(0)
for (const pupil of pupils) {
  counts[pupil[1]] = counts[pupil[1]] + 1
}

const starts = new Array(largest + 1).fill(0)
for (let value = 1; value <= largest; value++) {
  starts[value] = starts[value - 1] + counts[value - 1]
}

const result = new Array(pupils.length)
for (const pupil of pupils) {
  result[starts[pupil[1]]] = pupil
  starts[pupil[1]] = starts[pupil[1]] + 1
}

console.log(result.map((pupil) => pupil[0]).join(', '))
`,
      },
      caption: 'Prints Ben, Dev, Ava, Cara.',
    },
    'The 1s start at position 0. The 2s start just after all the 1s, the 3s just after all the 2s: each block starts where the one before it started, plus how many items it holds. Ava and Cara both have a 3, and Ava comes first in the result, because she came first in the input. This version of counting sort is stable.',
  ],

  technical: [
    'Count the work for n items with values from 0 to k. Counting looks at each item once: n steps. Working out where the blocks start looks at each possible value once: k steps. Placing looks at each item once more: n steps. In all, about 2n + k steps: O(n + k). Not one comparison between items.',
    {
      type: 'table',
      head: ['8 items, values 0 to 9', 'Comparisons', 'Swaps', 'Writes'],
      rows: [
        ['Counting sort', '0', '0', '33: 8 counts, 9 block starts, 8 placings, 8 moves of a block start'],
        ['Insertion sort', '14', '0', '15'],
        ['Merge sort', '15', '0', '48'],
        ['Quick sort', '15', '13', '0'],
      ],
      caption: 'Counted by running each sort on [3, 1, 4, 1, 5, 9, 2, 6]',
    },
    'On eight items the difference is small, and counting sort even writes more. On many items with a small range it is enormous: a million marks from 0 to 100 take about two million steps, where merge sort would make about twenty million comparisons.',
    'The catch is k. The counters need k + 1 places and the work includes k steps, so counting sort is only worth it when the range of values is not much bigger than the number of items. Ten numbers from 0 to a billion would need a billion counters. It also needs whole numbers, or something that can be turned into them, such as grades A to E turned into 0 to 4.',
    'The extra memory is the counters and the result array: O(n + k). Counting sort is not in place. It is stable when it places items in the order they come, as above, and that is what lets it sort big numbers in several rounds, one digit at a time, starting from the last digit.',
  ],

  figures: [
    {
      figure: 'counting-tally',
      caption:
        'Counting sort on [3, 1, 4, 1, 5, 2], values 0 to 5. Each item adds one to the counter for its value; reading the counters in order rebuilds the array: two 1s, one 2, one 3, one 4, one 5.',
    },
  ],

  walkthrough: {
    intro: 'Sorting dice rolls. The values can only be 1 to 6, so the counters are known before the first roll is read.',
    code: {
      javascript: `const rolls = [3, 6, 1, 3, 6, 6, 2]
const counts = new Array(7).fill(0)

for (const roll of rolls) {
  counts[roll] = counts[roll] + 1
}

const sorted = []
for (let face = 1; face <= 6; face++) {
  for (let copy = 0; copy < counts[face]; copy++) {
    sorted.push(face)
  }
}

console.log(counts)
console.log(sorted)
`,
    },
    steps: [
      { lines: [1], text: 'Seven rolls of a die, in the order they were thrown.' },
      { lines: [2], text: 'Seven counters, for positions 0 to 6, so that a roll can be its own index. Position 0 is never used: no die shows 0.' },
      { lines: [4, 6], text: 'Each roll adds one to its own counter, found in one step. No roll is compared with another.' },
      { lines: [8], text: 'A new, empty array for the result.' },
      { lines: [9, 13], text: 'For each face from 1 to 6, push it as many times as it was counted: one 1, one 2, two 3s, no 4s or 5s, three 6s.' },
      { lines: [15], text: 'The counters: [0, 1, 1, 2, 0, 0, 3].' },
      { lines: [16], text: 'The rolls in order: [1, 2, 3, 3, 6, 6, 6].' },
    ],
    output: ['[0, 1, 1, 2, 0, 0, 3]', '[1, 2, 3, 3, 6, 6, 6]'],
  },

  complexity: {
    time: {
      summary: 'About 2n + k steps for n items with values from 0 to k, and no comparisons.',
      best: 'Every item is counted and placed whatever the order: n + k steps at the least.',
      average: 'The same: the order of the items makes no difference at all.',
      worst: 'Still about 2n + k. It grows in step with n as long as the range k is no bigger than about n.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Counting and placing each look at every item once.',
        'Working out the block starts looks at every possible value once, which is k steps.',
        'When k is about n or smaller, the total grows in step with n. When k is much bigger, k dominates and counting sort is a poor choice.',
      ],
    },
    space: {
      summary: 'k + 1 counters and a result array of n places.',
      growth: 'linear',
      why: [
        'There must be a counter for every possible value, used or not.',
        'Placing whole items needs a separate result array, because items cannot be written over before they have been placed.',
      ],
    },
  },

  prosCons: {
    pros: [
      'No comparisons: it beats the n × log₂ n limit that every comparison sort is bound by.',
      'About 2n + k steps whatever the order: completely predictable.',
      'The placing version is stable.',
      'Counting alone answers questions such as how many of each value there are.',
    ],
    cons: [
      'Only for whole numbers from a known range, or keys that can be turned into them.',
      'A wide range costs a counter for every possible value, used or not.',
      'It needs O(n + k) extra memory and is not in place.',
    ],
  },

  mistakes: [
    {
      title: 'One counter too few',
      text: 'Values from 0 to `largest` need `largest + 1` counters. With `new Array(largest)`, the largest value has no counter: it starts as `undefined`, adding 1 gives `NaN`, and a loop that runs `NaN` times never runs, so the largest values vanish from the result.',
      wrong: {
        javascript: `const items = [2, 0, 2, 1]
const largest = 2
const counts = new Array(largest).fill(0)
for (const item of items) {
  counts[item] = counts[item] + 1
}
const sorted = []
for (let value = 0; value < counts.length; value++) {
  for (let copy = 0; copy < counts[value]; copy++) {
    sorted.push(value)
  }
}
console.log(sorted)
`,
      },
      right: {
        javascript: `const items = [2, 0, 2, 1]
const largest = 2
const counts = new Array(largest + 1).fill(0)
for (const item of items) {
  counts[item] = counts[item] + 1
}
const sorted = []
for (let value = 0; value < counts.length; value++) {
  for (let copy = 0; copy < counts[value]; copy++) {
    sorted.push(value)
  }
}
console.log(sorted)
`,
      },
    },
    {
      title: 'Rebuilding from the counts when the items carry more',
      text: 'The simple version writes fresh values. If each item is a pupil with a grade, writing “3” twice loses which two pupils had a 3. When the value is only the sort key, use the version that places whole items into their blocks.',
    },
    {
      title: 'Using it on a wide range',
      text: 'Sorting a few phone numbers by counting would need a counter for every possible phone number: billions of them, nearly all 0. Counting sort pays off only when the range of values is small compared with the number of items.',
    },
  ],

  applications: [
    { title: 'Marks, ages and ratings', text: 'Exam marks from 0 to 100, ages from 0 to 120, star ratings from 1 to 5: large numbers of items with a small range of values are counting sort’s home ground.' },
    { title: 'Counting on its own', text: 'A photo editor’s brightness chart counts how many pixels have each brightness from 0 to 255: exactly counting sort’s first step, without the sorting.' },
    { title: 'Sorting by digits', text: 'Big numbers can be sorted one digit at a time, from the last digit to the first, with a stable counting sort on each digit. Each round has only ten possible values, 0 to 9.' },
  ],

  interview: [
    {
      id: 'counting-sort-limit',
      level: 'intermediate',
      type: 'concept',
      question: 'Comparison sorts need about n × log₂ n comparisons in the worst case. How can counting sort be faster?',
      expects:
        'The n log n limit applies only to sorts that learn about order by comparing items. Counting sort never compares; it uses each value directly as an index into the counters, which works because the values are small whole numbers from a known range. Its cost is O(n + k), so it wins when k is small, and pays for it with memory and with the restriction on values.',
      approach: 'Ask what the limit assumes, and whether counting sort meets that assumption.',
      steps: [
        'The limit is about how many yes-or-no answers to “is a smaller than b?” are needed to tell every possible order apart.',
        'Counting sort never asks that question.',
        'It finds each item’s counter in one step, by using the value as an index.',
        'That only works because the values are whole numbers in a small known range.',
        'So it is O(n + k), and the limit does not apply.',
      ],
      why: 'A limit on what comparisons can do says nothing about a method that gets its information another way.',
      alternatives: [],
      hints: ['Which question does the limit count?', 'Does counting sort ever ask it?'],
      followUps: ['When is counting sort a bad choice?', 'Could you sort words this way?'],
    },
    {
      id: 'counting-sort-three-values',
      level: 'beginner',
      type: 'coding',
      question: 'An array holds only 0s, 1s and 2s. Sort it without comparing items.',
      expects:
        'Count the 0s, 1s and 2s in one pass, then write that many of each back in order. O(n) time, O(1) extra space, because there are always exactly three counters.',
      approach: 'With three possible values, counting sort needs only three counters.',
      steps: [
        'Make three counters, all 0.',
        'Go through the array, adding 1 to the counter for each value.',
        'Write the counted number of 0s, then of 1s, then of 2s, back into the array.',
      ],
      code: {
        javascript: `function sortThree(items) {
  const counts = [0, 0, 0]
  for (const item of items) {
    counts[item] = counts[item] + 1
  }
  let next = 0
  for (let value = 0; value <= 2; value++) {
    for (let copy = 0; copy < counts[value]; copy++) {
      items[next] = value
      next = next + 1
    }
  }
  return items
}

console.log(sortThree([2, 0, 1, 2, 0, 1, 1]))
`,
      },
      why: 'The counts say exactly how many of each value there are, and the values are already in order 0, 1, 2, so writing them out in that order sorts the array.',
      complexity: { time: 'O(n).', space: 'O(1): three counters.' },
      alternatives: ['A single pass that swaps 0s to the front and 2s to the back also works in O(n), without a second pass.'],
      hints: ['How many counters do you need?', 'In what order should the values be written back?'],
      followUps: ['Can you do it in a single pass?', 'What if the values were 0 to 9?'],
      run: {
        kind: 'function',
        functionName: 'sortThree',
        starter: {
          javascript: `function sortThree(items) {
  // Put the 0s, then the 1s, then the 2s in order without comparing items, and return the array.
  return items
}
`,
        },
        tests: [
          { args: [[2, 0, 1, 2, 0, 1, 1]], returns: [0, 0, 1, 1, 1, 2, 2] },
          { args: [[]], returns: [] },
          { args: [[1]], returns: [1] },
          { args: [[2, 2, 2]], returns: [2, 2, 2] },
          { args: [[2, 1, 0]], returns: [0, 1, 2] },
        ],
      },
    },
    {
      id: 'counting-sort-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this print?',
      snippet: {
        javascript: `const items = [2, 0, 2, 1, 2]
const counts = new Array(3).fill(0)

for (const item of items) {
  counts[item] = counts[item] + 1
}

console.log(counts)
`,
      },
      expects: 'It prints [1, 1, 3]: one 0, one 1 and three 2s. Each item adds one to the counter at the index equal to its value.',
      approach: 'Go through the items and keep a tally for each value.',
      steps: ['2: counts becomes [0, 0, 1].', '0: [1, 0, 1].', '2: [1, 0, 2].', '1: [1, 1, 2].', '2: [1, 1, 3]. It prints [1, 1, 3].'],
      why: 'The value of each item is used as the index of its counter, so the counters end up holding how many times each value appears.',
      alternatives: [],
      hints: ['Which counter does each item add to?', 'Start from [0, 0, 0]. The first item is 2, so add 1 to the counter at index 2, then go on to the next item.'],
      followUps: ['What would the sorted array be?', 'What if an item were 3?'],
    },
  ],

  exercises: [
    {
      id: 'counting-sort-write-it',
      title: 'Write counting sort',
      level: 'beginner',
      kind: 'function',
      functionName: 'countingSort',
      prompt: [
        'Write a function `countingSort(items, largest)` that sorts an array of whole numbers from 0 to `largest` into ascending order by counting, and returns it.',
        'Do not compare items with each other.',
      ],
      examples: [
        { input: 'countingSort([3, 1, 4, 1, 5], 5)', output: '[1, 1, 3, 4, 5]' },
        { input: 'countingSort([0, 0], 3)', output: '[0, 0]' },
      ],
      constraints: ['Every item is a whole number from 0 to largest.', 'Do not use the built-in sort method.'],
      starter: {
        javascript: `function countingSort(items, largest) {
  const counts = new Array(largest + 1).fill(0)
  return items
}
`,
      },
      tests: [
        { args: [[3, 1, 4, 1, 5], 5], returns: [1, 1, 3, 4, 5] },
        { args: [[0, 0], 3], returns: [0, 0] },
        { args: [[], 4], returns: [] },
        { args: [[9, 0, 9, 0], 9], returns: [0, 0, 9, 9] },
        { args: [[2, 1, 0], 2], returns: [0, 1, 2] },
      ],
      hints: ['Count each value with counts[item] += 1.', 'Then go through the values from 0 to largest, writing each one counts[value] times.'],
      solutions: [
        {
          title: 'Count, then rebuild',
          code: {
            javascript: `function countingSort(items, largest) {
  const counts = new Array(largest + 1).fill(0)
  for (const item of items) {
    counts[item] = counts[item] + 1
  }
  let next = 0
  for (let value = 0; value <= largest; value++) {
    for (let copy = 0; copy < counts[value]; copy++) {
      items[next] = value
      next = next + 1
    }
  }
  return items
}
`,
          },
          explanation:
            'After counting, `counts[v]` is how many items have the value v. Writing the values out from 0 upwards, each as many times as it was counted, gives every item back in ascending order. No two items are ever compared.',
          complexity: { time: 'O(n + k), with k = largest.', space: 'O(k) for the counters.' },
        },
      ],
    },
    {
      id: 'counting-sort-by-grade',
      title: 'Pupils in grade order',
      level: 'intermediate',
      kind: 'function',
      functionName: 'namesByGrade',
      prompt: [
        'Each pupil is a pair `[name, grade]`, with a grade from 1 to 5. Write a function `namesByGrade(pupils)` that returns the names in grade order, lowest grade first.',
        'Pupils with the same grade must stay in the order they were given. Use counting, not comparisons.',
      ],
      examples: [{ input: "namesByGrade([['Ava', 3], ['Ben', 1], ['Cara', 3]])", output: "['Ben', 'Ava', 'Cara']" }],
      constraints: ['Grades are whole numbers from 1 to 5.', 'Keep pupils with equal grades in their original order.'],
      starter: {
        javascript: `function namesByGrade(pupils) {
  return pupils.map((pupil) => pupil[0])
}
`,
      },
      tests: [
        { args: [[['Ava', 3], ['Ben', 1], ['Cara', 3]]], returns: ['Ben', 'Ava', 'Cara'] },
        { args: [[]], returns: [] },
        { args: [[['Eli', 5], ['Fay', 4], ['Gus', 5], ['Hal', 1]]], returns: ['Hal', 'Fay', 'Eli', 'Gus'] },
        { args: [[['Ivy', 2], ['Jo', 2]]], returns: ['Ivy', 'Jo'] },
      ],
      hints: ['Count the pupils with each grade.', 'Work out where each grade’s block starts.', 'Place each pupil into the next free place of their block, in the order given.'],
      solutions: [
        {
          title: 'Blocks, filled in order',
          code: {
            javascript: `function namesByGrade(pupils) {
  const counts = new Array(6).fill(0)
  for (const pupil of pupils) {
    counts[pupil[1]] = counts[pupil[1]] + 1
  }
  const starts = new Array(6).fill(0)
  for (let grade = 1; grade <= 5; grade++) {
    starts[grade] = starts[grade - 1] + counts[grade - 1]
  }
  const result = new Array(pupils.length)
  for (const pupil of pupils) {
    result[starts[pupil[1]]] = pupil[0]
    starts[pupil[1]] = starts[pupil[1]] + 1
  }
  return result
}
`,
          },
          explanation:
            'The counts give the size of each grade’s block, and adding them up gives where each block starts. Going through the pupils in their original order and filling each block from its start keeps equal grades in that order, which is what makes the sort stable.',
          complexity: { time: 'O(n + k), with k = 5 grades.', space: 'O(n + k).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'counting-sort',
    input: { numbers: [3, 1, 4, 1, 5, 9, 2, 6] },
    intro: 'Sorting eight values from 0 to 9. Watch the counters fill, the block starts being added up, and each item going straight to its place in the result. No two items are ever compared.',
  },

  experiment: {
    visualizer: 'counting-sort',
    intro: 'Choose values from 0 to 9, or make an array of a chosen size and arrangement. The comparison count stays at 0.',
    tasks: [
      'Sort an array that is already sorted, then the same values reversed. Do the counts change at all?',
      'Sort an array with many duplicates. Do equal values, labelled a, b and c, keep their order?',
      'Sort an array of eight 7s. How many of the steps are spent on values that never appear?',
      'Look at the writes. Where do the 9 block-start writes come from?',
      'Compare the writes with merge sort on the same array. Which does less work on 8 items, and why might that change with 8,000?',
    ],
  },

  quiz: [
    {
      id: 'counting-sort-quiz-counts',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const items = [1, 3, 1, 0, 3, 3]
const counts = new Array(4).fill(0)

for (const item of items) {
  counts[item] = counts[item] + 1
}

console.log(counts)
`,
      },
      answer: ['[1, 2, 0, 3]'],
      why: 'One 0, two 1s, no 2s and three 3s. Each item adds one to the counter whose index is its value.',
    },
    {
      id: 'counting-sort-quiz-range',
      type: 'choice',
      question: 'For which data is counting sort a poor choice?',
      options: [
        { text: 'Twenty numbers from 0 to 1,000,000,000', correct: true, why: 'It would need a billion counters, nearly all of them 0, to sort just twenty numbers.' },
        { text: 'A million ages from 0 to 120', why: 'That is ideal: many items, a small range. About two million steps.' },
        { text: 'Ten thousand marks from 0 to 100', why: 'Also ideal: 101 counters for ten thousand items.' },
        { text: 'Dice rolls from 1 to 6', why: 'Six counters, however many rolls. Perfect for counting sort.' },
      ],
    },
    {
      id: 'counting-sort-quiz-size',
      type: 'bug',
      question: 'This should print [0, 1, 2, 2]. It prints [0, 1]. Which line is wrong?',
      code: {
        javascript: `const items = [2, 0, 2, 1]
const largest = 2
const counts = new Array(largest).fill(0)

for (const item of items) {
  counts[item] = counts[item] + 1
}

const sorted = []
for (let value = 0; value < counts.length; value++) {
  for (let copy = 0; copy < counts[value]; copy++) {
    sorted.push(value)
  }
}

console.log(sorted)
`,
      },
      line: 3,
      fixed: {
        javascript: `const items = [2, 0, 2, 1]
const largest = 2
const counts = new Array(largest + 1).fill(0)

for (const item of items) {
  counts[item] = counts[item] + 1
}

const sorted = []
for (let value = 0; value < counts.length; value++) {
  for (let copy = 0; copy < counts[value]; copy++) {
    sorted.push(value)
  }
}

console.log(sorted)
`,
      },
      fixedPrints: ['[0, 1, 2, 2]'],
      why: 'Values from 0 to 2 need three counters. With only two, the counter for 2 starts as undefined, adding 1 to it gives NaN, and the rebuild loop pushes a value NaN times, which is never, so the 2s disappear.',
    },
    {
      id: 'counting-sort-quiz-blank',
      type: 'blank',
      question: 'Fill in the blank so that each value is written as many times as it was counted.',
      code: {
        javascript: `const counts = [0, 2, 1, 0, 1]
const sorted = []

for (let value = 0; value < counts.length; value++) {
  for (let copy = 0; copy < ___; copy++) {
    sorted.push(value)
  }
}

console.log(sorted)
`,
      },
      answers: ['counts[value]'],
      prints: ['[1, 1, 2, 4]'],
      why: '`counts[value]` is how many items had that value, so the inner loop pushes it exactly that many times.',
    },
    {
      id: 'counting-sort-quiz-comparison',
      type: 'choice',
      question: 'Which of these is not a comparison sort?',
      options: [
        { text: 'Counting sort', correct: true, why: 'It uses each value as an index into the counters and never compares two items.' },
        { text: 'Merge sort', why: 'Merging compares the two front items to decide which goes next.' },
        { text: 'Quick sort', why: 'Partitioning compares every item with the pivot.' },
        { text: 'Insertion sort', why: 'Each card is compared with the items before it.' },
      ],
    },
    {
      id: 'counting-sort-quiz-order',
      type: 'order',
      question: 'Put the steps of the stable version of counting sort in order.',
      steps: [
        'Make one counter for each possible value, all 0.',
        'Go through the items, adding 1 to the counter for each item’s value.',
        'Work out where each value’s block of places starts.',
        'Go through the items again, in order, putting each into the next free place of its block.',
      ],
      why: 'The block starts depend on all the counts, and placing depends on the block starts, so each step needs the one before it finished.',
    },
  ],

  takeaways: [
    'A comparison sort learns the order only by comparing items, and needs about n × log₂ n comparisons in the worst case.',
    'Counting sort never compares: it counts how many items have each value, using the value as an index.',
    'It takes about 2n + k steps for values from 0 to k: O(n + k).',
    'It needs a known, small range of whole numbers, and O(n + k) extra memory.',
    'Placing whole items into blocks, in the order they come, makes it stable.',
  ],

  related: [
    { lesson: 'choosing-a-sort', why: 'How to pick between all the sorts of this module.' },
    { lesson: 'merge-sort', why: 'The comparison sort that reaches the n log n limit.' },
    { lesson: 'arrays-intro', why: 'Why using a value as an index finds its counter in one step.' },
  ],
}
