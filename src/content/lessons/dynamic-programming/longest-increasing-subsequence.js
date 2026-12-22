// Lesson 8 of "Dynamic programming". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'longest-increasing-subsequence',
  module: 'dynamic-programming',
  title: 'The longest increasing subsequence',
  summary:
    'The longest increasing subsequence of a list keeps the most numbers, in order, each larger than the one before; a list of the longest run ending at each place finds it in O(n²), and a cleverer way in O(n log n).',

  terms: [
    {
      term: 'longest increasing subsequence',
      meaning: 'The longest subsequence of a list of numbers in which every number is larger than the one before it. There can be more than one of the same length.',
    },
    {
      term: 'LIS',
      meaning: 'Short for longest increasing subsequence: the numbers themselves, or how many there are.',
    },
  ],

  intro: [
    'Here are the scores of a player over eight games: 3, 1, 4, 1, 5, 9, 2, 6. Pick some games, keeping them in order, so that every score you picked beats the one before it. How many games can you pick at most?',
    'The picks form a subsequence of the list, with one extra rule: each number must be larger than the last. This lesson finds the longest one with a single row of answers, one for each place in the list, and then outlines a faster way.',
  ],

  why: [
    'Questions about the longest stretch of steady growth turn up in many shapes: the longest run of rising prices, the most boxes that fit one inside the next, the most cards already in the right order. Each asks for the **longest increasing subsequence**, or is built on it.',
    'Trying every subsequence means trying 2ⁿ of them, about a million for 20 numbers. Picking greedily, taking each number that beats the last one picked, can go badly wrong: starting with 9 in 9, 1, 2, 3 gets stuck at one number. The row of answers below is sure, and takes about n² / 2 steps.',
  ],

  analogy: [
    'Imagine the eight scores written on cards in a row. Under each card you will write one note: the longest run of rising scores that ends with this card. You fill the notes from left to right.',
    'For a new card you never count from the start again. You read the notes already written under the earlier cards with smaller scores, take the largest, and add one. Every note is worked out once and read many times, which is the whole trick of writing answers down.',
  ],

  beginner: [
    'An **LIS**, short for longest increasing subsequence, keeps some numbers of a list in their order, each larger than the one before, and as many as possible. Equal numbers do not count as increasing. For 3, 1, 4, 1, 5, 9, 2, 6 the LIS has 4 numbers: 3, 4, 5, 9 is one, and 1, 4, 5, 6 is another of the same length.',
    'The key question is a smaller one: what is the longest increasing run that **ends** at place i? Call it longest[i]. The run ending at i is that number on its own, or it extends a run ending at some earlier place j with a smaller number. So longest[i] = 1 + the largest longest[j] over the earlier places j holding a smaller number, or 1 if there are none.',
    '**The slow way.** Write that rule as a function that calls itself, and try it for every place.',
    {
      type: 'code',
      code: {
        javascript: `const numbers = [3, 1, 4, 1, 5, 9, 2, 6]
let calls = 0

function endingAt(i) {
  calls = calls + 1
  let longest = 1
  for (let j = 0; j < i; j++) {
    if (numbers[j] < numbers[i]) {
      longest = Math.max(longest, 1 + endingAt(j))
    }
  }
  return longest
}

let best = 0
for (let i = 0; i < numbers.length; i++) {
  best = Math.max(best, endingAt(i))
}
console.log(best + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 4 after 47 calls.',
    },
    'Each call asks again about every smaller number before it, and those ask again about theirs. On a list that only goes up, every place asks about every earlier place, and the calls double with every number.',
    '**Writing the answers down.** Keep each finished answer in a memo, under its place.',
    {
      type: 'code',
      code: {
        javascript: `const numbers = [3, 1, 4, 1, 5, 9, 2, 6]
const memo = new Map()
let calls = 0

function endingAt(i) {
  calls = calls + 1
  if (memo.has(i)) {
    return memo.get(i)
  }
  let longest = 1
  for (let j = 0; j < i; j++) {
    if (numbers[j] < numbers[i]) {
      longest = Math.max(longest, 1 + endingAt(j))
    }
  }
  memo.set(i, longest)
  return longest
}

let best = 0
for (let i = 0; i < numbers.length; i++) {
  best = Math.max(best, endingAt(i))
}
console.log(best + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 4 after 27 calls.',
    },
    '**The table.** Here the table is one row, filled from left to right, because longest[i] only reads earlier places. A second row, before[i], remembers which earlier place the run came from, or -1 when it starts here.',
    {
      type: 'table',
      caption: 'The two rows for 3, 1, 4, 1, 5, 9, 2, 6',
      head: ['Place', '0', '1', '2', '3', '4', '5', '6', '7'],
      rows: [
        ['Number', '3', '1', '4', '1', '5', '9', '2', '6'],
        ['longest', '1', '1', '2', '1', '3', '4', '2', '4'],
        ['before', '-1', '-1', '0', '-1', '2', '4', '1', '4'],
      ],
    },
    'Place 4 holds 5. The earlier smaller numbers are 3, 1, 4 and 1, with lengths 1, 1, 2 and 1. The largest is 2, at place 2, so longest[4] = 3 and before[4] = 2. The 8 places take 28 comparisons in all, one for each earlier place of each place.',
    '**Walking back.** The answer is the largest number in the row, 4, not the last one: a run can end anywhere. It first appears at place 5, which holds 9. Follow before from there: place 5 came from place 4 (5), which came from place 2 (4), which came from place 0 (3), which starts the run. Read backwards, the picks are 3, 4, 5, 9.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the cards',
      text: 'The note under each card is written once, from the notes under smaller cards to its left. To name the run, also note which card each one extended, and follow those notes back from the card with the largest number.',
    },
  ],

  technical: [
    'For a list of n numbers, longest[i] = 1 + max(longest[j]) over j < i with numbers[j] < numbers[i], or 1 when no such j exists. The answer is max(longest[0], …, longest[n − 1]), and 0 for an empty list. The comparison is strict: a list of equal numbers has an LIS of 1. For a non-decreasing version, where equal numbers may follow each other, use `<=` instead.',
    'Optimal substructure: if an LIS ending at i passes through j just before i, its part up to j is a longest run ending at j, or a longer one could replace it. The answers overlap because many later places read the same earlier ones. Recording before[i] only when a strictly longer run is found keeps the first earlier place that gives it, which decides which of several answers is spelled.',
    'Cost: place i compares with all i earlier places, so the table takes 0 + 1 + … + (n − 1) = n(n − 1) / 2 comparisons whatever the list holds: O(n²). Memory is the two rows, O(n). Without the memo, a list that only goes up makes 2ⁿ − 1 calls. Here are both versions on the numbers 0 to 19, whose table takes 20 × 19 / 2 = 190 comparisons:',
    {
      type: 'code',
      code: {
        javascript: `const numbers = []
for (let i = 0; i < 20; i++) {
  numbers.push(i)
}
const memo = new Map()
let slowCalls = 0
let memoCalls = 0

function slow(i) {
  slowCalls = slowCalls + 1
  let longest = 1
  for (let j = 0; j < i; j++) {
    if (numbers[j] < numbers[i]) {
      longest = Math.max(longest, 1 + slow(j))
    }
  }
  return longest
}

function remembered(i) {
  memoCalls = memoCalls + 1
  if (memo.has(i)) {
    return memo.get(i)
  }
  let longest = 1
  for (let j = 0; j < i; j++) {
    if (numbers[j] < numbers[i]) {
      longest = Math.max(longest, 1 + remembered(j))
    }
  }
  memo.set(i, longest)
  return longest
}

let a = 0
let b = 0
for (let i = 0; i < numbers.length; i++) {
  a = Math.max(a, slow(i))
  b = Math.max(b, remembered(i))
}
console.log('slow: ' + a + ' after ' + slowCalls + ' calls')
console.log('memo: ' + b + ' after ' + memoCalls + ' calls')
`,
      },
      caption: 'Prints slow: 20 after 1048575 calls, then memo: 20 after 210 calls.',
    },
    'A faster way exists, in outline. Keep a list `tails`, where tails[k] is the smallest number that can end an increasing run of length k + 1 seen so far. That list is always in increasing order. For each number, binary search tails for the first value that is not smaller; replace it with the number, or add the number at the end if there is none. At the end, the length of tails is the length of the LIS. Each number costs one binary search, so the whole method is O(n log n).',
    'On the example, tails ends as 1, 2, 5, 6. The length, 4, is right, but this is not one of the runs: 2 comes after 5 in the list. Spelling an answer with the faster way needs extra bookkeeping.',
  ],

  figures: [
    {
      figure: 'increasing-run',
      caption: 'The scores 3, 1, 4, 1, 5, 9, 2, 6 with longest[i] under each: the longest increasing run ending there. Arrows join 3, 4, 5 and 9, the run found by following before back from place 5.',
    },
  ],

  walkthrough: {
    intro: 'The two rows for the example, then the walk back along before. Watch which earlier places each new place can extend.',
    code: {
      javascript: `function longestIncreasing(numbers) {
  const longest = []
  const before = []
  for (let i = 0; i < numbers.length; i++) {
    longest.push(1)
    before.push(-1)
    for (let j = 0; j < i; j++) {
      if (numbers[j] < numbers[i] && longest[j] + 1 > longest[i]) {
        longest[i] = longest[j] + 1
        before[i] = j
      }
    }
  }
  let end = 0
  for (let i = 1; i < numbers.length; i++) {
    if (longest[i] > longest[end]) {
      end = i
    }
  }
  const picks = []
  let i = end
  while (i !== -1) {
    picks.push(numbers[i])
    i = before[i]
  }
  return picks.reverse()
}

const picks = longestIncreasing([3, 1, 4, 1, 5, 9, 2, 6])
console.log('Length: ' + picks.length)
console.log('Picks: ' + picks.join(', '))
`,
    },
    steps: [
      { lines: [29], text: 'Find an LIS of the eight scores.' },
      { lines: [1, 3], text: 'Two rows: longest, the longest run ending at each place, and before, the place it came from.' },
      { lines: [4, 6], text: 'Every place starts as a run of its own: length 1, coming from nowhere (-1).' },
      { lines: [7, 11], text: 'Look at every earlier place j. If its number is smaller and its run, plus this number, is longer than the best so far, extend it. At place 2 (4), place 0 (3) gives 2, and place 1 (1) gives no more.' },
      { lines: [4, 13], text: 'The same for every place. longest ends as 1 1 2 1 3 4 2 4.' },
      { lines: [14, 19], text: 'Find the largest length. Places 5 and 7 both have 4; only a strictly larger one replaces end, so end stays at place 5.' },
      { lines: [20, 25], text: 'Follow before from place 5: pick 9, then 5 (place 4), 4 (place 2) and 3 (place 0), whose before is -1.' },
      { lines: [26], text: 'The picks were found last first, so turn them round: 3, 4, 5, 9.' },
      { lines: [30, 31], text: 'Print the length and the picks.' },
    ],
    output: ['Length: 4', 'Picks: 3, 4, 5, 9'],
  },

  complexity: {
    time: {
      summary: 'O(n²) for n numbers: each place compares with every place before it. A faster method takes O(n log n).',
      best: 'There is no lucky list: even a list that only goes up compares every pair, n(n − 1) / 2 comparisons.',
      average: 'n(n − 1) / 2 comparisons, plus up to n steps to walk back.',
      worst: 'The same n(n − 1) / 2 comparisons. Trying every subsequence would cost O(n × 2ⁿ).',
      growth: { best: 'quadratic', average: 'quadratic', worst: 'quadratic' },
      why: ['Place i looks at all i places before it: 0 + 1 + … + (n − 1) = n(n − 1) / 2.', 'Twice as many numbers means about four times the comparisons.'],
    },
    space: {
      summary: 'O(n): one length and one earlier place for every number.',
      growth: 'linear',
      why: ['longest and before have n entries each, and the list of picks holds at most n more.', 'The slow recursion needs no rows, but up to n calls can wait on the call stack at once.'],
    },
  },

  prosCons: {
    pros: [
      'A short double loop that finds the true LIS, where greedy picking can fail.',
      'The before row spells an answer, not just its length.',
      'The same pattern works for other rules: largest sum, or boxes that fit inside each other.',
    ],
    cons: [
      'O(n²) is slow for a list of a million numbers; the faster method is harder to get right.',
      'Gives one answer of several; the order of the loops decides which.',
      'The answer is easy to misread: it is the largest length in the row, not the last one.',
    ],
  },

  mistakes: [
    {
      title: 'Taking the last place as the answer',
      text: 'longest[n − 1] is only the longest run that ends with the last number. For 1, 2, 3, 0 it is 1, but the LIS is 1, 2, 3. Take the largest value in the row.',
      wrong: {
        javascript: `const numbers = [1, 2, 3, 0]
const longest = []
for (let i = 0; i < numbers.length; i++) {
  longest.push(1)
  for (let j = 0; j < i; j++) {
    if (numbers[j] < numbers[i]) {
      longest[i] = Math.max(longest[i], longest[j] + 1)
    }
  }
}
console.log(longest[numbers.length - 1])
`,
      },
      right: {
        javascript: `const numbers = [1, 2, 3, 0]
const longest = []
let best = 0
for (let i = 0; i < numbers.length; i++) {
  longest.push(1)
  for (let j = 0; j < i; j++) {
    if (numbers[j] < numbers[i]) {
      longest[i] = Math.max(longest[i], longest[j] + 1)
    }
  }
  best = Math.max(best, longest[i])
}
console.log(best)
`,
      },
    },
    {
      title: 'Letting equal numbers count as increasing',
      text: 'With `<=` in place of `<`, a run may repeat a number, so 5, 5, 5 gives 3. That answers a different question, the longest non-decreasing subsequence. Read the problem to see which one it asks for.',
    },
    {
      title: 'Reading the faster method’s list as the answer',
      text: 'In the O(n log n) method, tails holds the right number of values, but they need not appear in that order in the list: for the example it ends as 1, 2, 5, 6. Only its length is the answer.',
    },
  ],

  applications: [
    {
      title: 'Boxes inside boxes',
      text: 'To fit the most boxes one inside the next, put them in order of width and find the longest increasing run of their heights, with care for equal widths. Many nesting puzzles reduce to this.',
    },
    {
      title: 'How sorted is a list?',
      text: 'The numbers outside an LIS are the fewest that must be moved to put the list in order, since the LIS can stay where it is. For 3, 1, 4, 1, 5, 9, 2, 6 that is 8 − 4 = 4 moves.',
    },
    {
      title: 'Comparing versions',
      text: 'Some file comparison methods match the lines that occur exactly once in both versions, then keep the longest run of them that is increasing in both, as a backbone for the rest.',
    },
  ],

  interview: [
    {
      id: 'longest-increasing-subsequence-ends',
      level: 'beginner',
      type: 'concept',
      question: 'Why does the table store the longest run ending at each place, and why is the answer the largest value rather than the last one?',
      expects:
        'A run that ends at i can only be extended by later, larger numbers, so knowing where it ends makes the rule work: longest[i] = 1 + the best longest[j] over earlier smaller numbers. The LIS can end at any place, so the answer is the largest value in the row.',
      approach: 'Try to write longest[i] as "the LIS of the first i numbers" and see why extending it fails: you do not know its last number.',
      steps: [
        'To extend a run by numbers[i], you must know the run’s last number is smaller.',
        '"Ending at j" fixes the last number: numbers[j].',
        'The best run may end anywhere, so take the largest longest[i].',
      ],
      why: 'Fixing the last number turns "can I add this?" into one comparison, which is what makes each place depend only on earlier ones.',
      alternatives: [],
      hints: ['What must be true of a run for numbers[i] to extend it?', 'Does the LIS of 1, 2, 3, 0 end at 0?'],
      followUps: ['How would you count how many LIS there are?'],
    },
    {
      id: 'longest-increasing-subsequence-sum',
      level: 'intermediate',
      type: 'coding',
      question: 'Return the largest sum of an increasing subsequence of a list of positive numbers. Write it as a function `largestSum(numbers)`.',
      expects: 'The same pattern with sums instead of lengths: best[i] = numbers[i] + the largest best[j] over earlier smaller numbers, or numbers[i] alone. The answer is the largest best[i]. O(n²) time, O(n) memory.',
      approach: 'Keep the shape of the LIS table, and change what each place remembers.',
      steps: [
        'best[i] is the largest sum of an increasing run ending at i.',
        'best[i] = numbers[i] + max(best[j]) over j < i with numbers[j] < numbers[i], or numbers[i] if there is none.',
        'The answer is the largest best[i].',
      ],
      code: {
        javascript: `function largestSum(numbers) {
  const best = []
  let answer = 0
  for (let i = 0; i < numbers.length; i++) {
    best.push(numbers[i])
    for (let j = 0; j < i; j++) {
      if (numbers[j] < numbers[i]) {
        best[i] = Math.max(best[i], best[j] + numbers[i])
      }
    }
    answer = Math.max(answer, best[i])
  }
  return answer
}

console.log(largestSum([1, 101, 2, 3, 100]))
`,
      },
      why: 'A run ending at i is numbers[i] alone or a run ending at a smaller earlier number, plus numbers[i]; the best of those is the best sum.',
      complexity: { time: 'O(n²).', space: 'O(n).' },
      alternatives: [
        'The same rule top-down: a function for the best sum of a run ending at i, with a memo keyed by i.',
        'Try every subsequence and keep the best increasing one: right, but there are 2ⁿ of them.',
      ],
      hints: ['What should each place remember instead of a length?', 'For 1, 101, 2, 3, 100 the answer is 106, not 102.'],
      run: {
        kind: 'function',
        functionName: 'largestSum',
        starter: {
          javascript: `function largestSum(numbers) {
  // Return the largest sum of an increasing subsequence of numbers (0 for an empty list)
  return 0
}
`,
        },
        tests: [
          { args: [[1, 101, 2, 3, 100]], returns: 106 },
          { args: [[]], returns: 0 },
          { args: [[5]], returns: 5 },
          { args: [[3, 2, 1]], returns: 3 },
          { args: [[4, 4, 4]], returns: 4 },
          { args: [[1, 2, 3]], returns: 6 },
        ],
      },
      followUps: ['Can the faster O(n log n) idea work for sums?'],
    },
    {
      id: 'longest-increasing-subsequence-faster',
      level: 'advanced',
      type: 'scenario',
      question: 'Describe a way to find the length of the LIS in O(n log n).',
      expects: 'Keep tails[k], the smallest last number of an increasing run of length k + 1. For each number, binary search for the first tail not smaller than it and replace it, or append. The length of tails is the answer.',
      approach: 'Ask which runs are worth remembering: of two runs of the same length, the one with the smaller last number is always at least as useful.',
      steps: [
        'Start with an empty list tails.',
        'For each number x, binary search tails for the first value not smaller than x.',
        'Replace that value with x, or add x at the end if every tail is smaller.',
        'tails stays in increasing order; at the end its length is the length of the LIS.',
      ],
      why: 'A smaller last number can be extended by more later numbers, so keeping only the smallest tail for each length loses nothing, and the tails stay sorted, which allows binary search.',
      complexity: { time: 'O(n log n): one binary search over at most n tails for each number.', space: 'O(n) for tails.' },
      alternatives: ['The O(n²) table, simpler and enough for a few thousand numbers.'],
      hints: ['Of runs 1, 4 and 3, 4, which matters? Of 1, 4 and 1, 2?', 'Why is tails always increasing?'],
      followUps: ['Is tails itself an increasing subsequence of the list?'],
    },
  ],

  exercises: [
    {
      id: 'longest-increasing-subsequence-length',
      title: 'How long is the LIS?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'lisLength',
      prompt: ['Write `lisLength(numbers)`: how many numbers the longest increasing subsequence keeps. Each must be strictly larger than the one before. An empty list gives 0.'],
      examples: [
        { input: 'lisLength([3, 1, 4, 1, 5, 9, 2, 6])', output: '4' },
        { input: 'lisLength([5, 5, 5])', output: '1', note: 'Equal numbers are not increasing.' },
      ],
      constraints: ['Up to 200 whole numbers from -1000 to 1000.'],
      starter: {
        javascript: `function lisLength(numbers) {
  // Your code here
  return numbers.length
}
`,
      },
      tests: [
        { args: [[3, 1, 4, 1, 5, 9, 2, 6]], returns: 4 },
        { args: [[]], returns: 0 },
        { args: [[7]], returns: 1 },
        { args: [[5, 5, 5]], returns: 1 },
        { args: [[9, 7, 5, -3]], returns: 1 },
        { args: [[10, 9, 2, 5, 3, 7, 101, 18]], returns: 4 },
      ],
      hints: [
        'Work out, for every place, the longest increasing run that ends there.',
        'longest[i] = 1 + the largest longest[j] over earlier places with a smaller number, or 1.',
        'The answer is the largest longest[i], not the last one.',
      ],
      solutions: [
        {
          title: 'The row of answers',
          code: {
            javascript: `function lisLength(numbers) {
  const longest = []
  let best = 0
  for (let i = 0; i < numbers.length; i++) {
    longest.push(1)
    for (let j = 0; j < i; j++) {
      if (numbers[j] < numbers[i]) {
        longest[i] = Math.max(longest[i], longest[j] + 1)
      }
    }
    best = Math.max(best, longest[i])
  }
  return best
}
`,
          },
          explanation: 'Each place is filled from the earlier ones, so going left to right always has them ready. best keeps the largest length seen, and stays 0 for an empty list.',
          complexity: { time: 'O(n²).', space: 'O(n).' },
        },
        {
          title: 'The recursion, with a memo',
          code: {
            javascript: `function lisLength(numbers) {
  const memo = new Map()
  function endingAt(i) {
    if (memo.has(i)) {
      return memo.get(i)
    }
    let longest = 1
    for (let j = 0; j < i; j++) {
      if (numbers[j] < numbers[i]) {
        longest = Math.max(longest, 1 + endingAt(j))
      }
    }
    memo.set(i, longest)
    return longest
  }
  let best = 0
  for (let i = 0; i < numbers.length; i++) {
    best = Math.max(best, endingAt(i))
  }
  return best
}
`,
          },
          explanation: 'The same rule top-down. The memo means each place is worked out once; without it, 200 rising numbers would need about 2²⁰⁰ calls.',
          complexity: { time: 'O(n²).', space: 'O(n) for the memo and the waiting calls.' },
        },
      ],
    },
    {
      id: 'longest-increasing-subsequence-count',
      title: 'How many longest ones?',
      level: 'advanced',
      kind: 'function',
      functionName: 'lisCount',
      prompt: [
        'Write `lisCount(numbers)`: how many different increasing subsequences have the longest length. Two count as different if they use a different place, even when the numbers are the same: 2, 2, 2, 2, 2 has five, one for each place.',
      ],
      examples: [
        { input: 'lisCount([1, 3, 5, 4, 7])', output: '2', note: '1, 3, 5, 7 and 1, 3, 4, 7.' },
        { input: 'lisCount([2, 2, 2, 2, 2])', output: '5' },
      ],
      constraints: ['From 1 to 12 whole numbers from 0 to 100.'],
      starter: {
        javascript: `function lisCount(numbers) {
  // Your code here
  return 1
}
`,
      },
      tests: [
        { args: [[1, 3, 5, 4, 7]], returns: 2 },
        { args: [[2, 2, 2, 2, 2]], returns: 5 },
        { args: [[3, 1, 4, 1, 5, 9, 2, 6]], returns: 4 },
        { args: [[7]], returns: 1 },
        { args: [[9, 7, 5, 3]], returns: 4 },
        { args: [[2, 4, 6, 8]], returns: 1 },
      ],
      hints: [
        'Keep a second row: count[i], how many longest runs end at place i.',
        'When place j gives a longer run for i, count[i] becomes count[j]; when it gives an equally long one, add count[j].',
        'At the end, add up count[i] for every place whose length is the largest.',
      ],
      solutions: [
        {
          title: 'Lengths and counts together',
          code: {
            javascript: `function lisCount(numbers) {
  const longest = []
  const count = []
  for (let i = 0; i < numbers.length; i++) {
    longest.push(1)
    count.push(1)
    for (let j = 0; j < i; j++) {
      if (numbers[j] < numbers[i]) {
        if (longest[j] + 1 > longest[i]) {
          longest[i] = longest[j] + 1
          count[i] = count[j]
        } else if (longest[j] + 1 === longest[i]) {
          count[i] = count[i] + count[j]
        }
      }
    }
  }
  let best = 0
  for (const length of longest) {
    best = Math.max(best, length)
  }
  let total = 0
  for (let i = 0; i < numbers.length; i++) {
    if (longest[i] === best) {
      total = total + count[i]
    }
  }
  return total
}
`,
          },
          explanation: 'Every longest run ending at i extends a longest run ending at one of the earlier places that give the best length. A longer run found replaces the count; an equal one adds to it.',
          complexity: { time: 'O(n²).', space: 'O(n).' },
        },
        {
          title: 'Try every subsequence with a bitmask',
          code: {
            javascript: `function lisCount(numbers) {
  let best = 0
  let total = 0
  for (let mask = 1; mask < (1 << numbers.length); mask++) {
    let size = 0
    let last = -1
    let rising = true
    for (let i = 0; i < numbers.length; i++) {
      if ((mask & (1 << i)) !== 0) {
        if (size > 0 && numbers[i] <= last) {
          rising = false
        }
        last = numbers[i]
        size = size + 1
      }
    }
    if (rising && size > best) {
      best = size
      total = 1
    } else if (rising && size === best) {
      total = total + 1
    }
  }
  return total
}
`,
          },
          explanation: 'Each bitmask from 1 to 2ⁿ − 1 picks a set of places. Keep the rising ones and count those of the largest size. Sure, but it doubles with every number, so it only suits short lists.',
          complexity: { time: 'O(n × 2ⁿ).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'lis',
    input: { numbers: [3, 1, 4, 1, 5, 9, 2, 6] },
    intro: 'The lesson’s eight scores. Watch each place read the earlier places with smaller numbers and extend the longest of them, then follow before back from the first place with the largest length to spell the picks.',
  },

  experiment: {
    visualizer: 'lis',
    intro: 'Change the numbers and fill the rows again. Before each run, predict the length of the LIS and where the walk back starts.',
    tasks: [
      'Press "Already increasing". Predict every value of longest and before, then check.',
      'Press "Decreasing". Predict the length, and which single number the walk back picks.',
      'Press "Equal numbers". Predict the length before you run it, and explain it from the rule.',
      'Move the 9 of the example to the end: 3, 1, 4, 1, 5, 2, 6, 9. Predict the new length and picks, then check.',
    ],
  },

  quiz: [
    {
      id: 'longest-increasing-subsequence-quiz-which',
      type: 'choice',
      question: 'Which of these is an increasing subsequence of 3, 1, 4, 1, 5, 9, 2, 6?',
      options: [
        { text: '1, 4, 5, 6', correct: true, why: 'They appear in this order in the list, and each is larger than the one before.' },
        { text: '1, 1, 4, 5', why: 'The two 1s are equal, so the run does not increase there. The second 1 also comes after the 4.' },
        { text: '3, 4, 6, 9', why: 'In the list, 9 comes before 6. A subsequence must keep the order.' },
        { text: '2, 4, 5, 9', why: 'The 2 comes near the end of the list, after 4, 5 and 9.' },
      ],
    },
    {
      id: 'longest-increasing-subsequence-quiz-row',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const numbers = [2, 5, 3, 7]
const longest = []
for (let i = 0; i < numbers.length; i++) {
  longest.push(1)
  for (let j = 0; j < i; j++) {
    if (numbers[j] < numbers[i]) {
      longest[i] = Math.max(longest[i], longest[j] + 1)
    }
  }
}
console.log(longest.join(' '))
`,
      },
      answer: ['1 2 2 3'],
      why: '2 starts at 1. 5 extends 2: 2. 3 also extends 2, but not 5: 2. 7 extends 5 or 3, both of length 2: 3.',
    },
    {
      id: 'longest-increasing-subsequence-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap so that place i extends the run ending at j, and the program prints 4.',
      code: {
        javascript: `const numbers = [3, 1, 4, 1, 5, 9, 2, 6]
const longest = []
let best = 0
for (let i = 0; i < numbers.length; i++) {
  longest.push(1)
  for (let j = 0; j < i; j++) {
    if (numbers[j] < numbers[i] && longest[j] + 1 > longest[i]) {
      longest[i] = ___
    }
  }
  best = Math.max(best, longest[i])
}
console.log(best)
`,
      },
      answers: ['longest[j] + 1', 'longest[j]+1', '1 + longest[j]'],
      prints: ['4'],
      why: 'Adding numbers[i] to the run that ends at j makes it one longer: longest[j] + 1.',
    },
    {
      id: 'longest-increasing-subsequence-quiz-equal',
      type: 'bug',
      question: 'In 2, 2, 3 the longest increasing run is 2, 3, so this should print 2. It prints 3. Which line is wrong?',
      code: {
        javascript: `const numbers = [2, 2, 3]
const longest = []
let best = 0
for (let i = 0; i < numbers.length; i++) {
  longest.push(1)
  for (let j = 0; j < i; j++) {
    if (numbers[j] <= numbers[i]) {
      longest[i] = Math.max(longest[i], longest[j] + 1)
    }
  }
  best = Math.max(best, longest[i])
}
console.log(best)
`,
      },
      line: 7,
      fixed: {
        javascript: `const numbers = [2, 2, 3]
const longest = []
let best = 0
for (let i = 0; i < numbers.length; i++) {
  longest.push(1)
  for (let j = 0; j < i; j++) {
    if (numbers[j] < numbers[i]) {
      longest[i] = Math.max(longest[i], longest[j] + 1)
    }
  }
  best = Math.max(best, longest[i])
}
console.log(best)
`,
      },
      fixedPrints: ['2'],
      why: 'With `<=`, the second 2 extends the first, as if 2, 2 were increasing, and 3 then extends that: 3. Increasing means strictly larger.',
    },
    {
      id: 'longest-increasing-subsequence-quiz-fill',
      type: 'order',
      question: 'Put the steps of filling longest[i] and before[i] in order.',
      steps: [
        'Set longest[i] to 1 and before[i] to -1: the number on its own.',
        'Look at an earlier place j.',
        'Check that numbers[j] is smaller than numbers[i].',
        'If longest[j] + 1 beats longest[i], store it and set before[i] to j.',
        'Move on to the next earlier place, until all have been looked at.',
      ],
      why: 'The run on its own is the starting point, each earlier place is checked for being smaller before it can be extended, and every earlier place must be tried.',
    },
    {
      id: 'longest-increasing-subsequence-quiz-tails',
      type: 'choice',
      question: 'In the faster O(n log n) method, what does tails[k] hold?',
      options: [
        { text: 'The smallest number that can end an increasing run of length k + 1 so far.', correct: true, why: 'A smaller end can be extended by more numbers later, so it is the only one worth keeping for each length.' },
        { text: 'The (k + 1)th number of the LIS.', why: 'tails can mix numbers from different runs: for the example it ends as 1, 2, 5, 6, which is not a run of the list.' },
        { text: 'The longest run ending at place k.', why: 'That is longest[k] of the O(n²) table, not tails.' },
        { text: 'The largest number seen so far.', why: 'Only the last entry of tails can be that, and then only when the number was added at the end.' },
      ],
    },
  ],

  takeaways: [
    'The LIS keeps the most numbers, in order, each strictly larger than the one before.',
    'longest[i] is the longest run ending at place i: 1 + the largest longest[j] over earlier smaller numbers, or 1.',
    'The answer is the largest value in the row, and before[] spells an answer by walking back.',
    'The table takes n(n − 1) / 2 comparisons, O(n²), and O(n) memory; the slow recursion can make 2ⁿ − 1 calls.',
    'A faster O(n log n) method keeps the smallest tail for each length and binary searches it.',
  ],

  related: [
    { lesson: 'longest-common-subsequence', why: 'Subsequences shared by two words, with a table of two sizes.' },
    { lesson: 'binary-search', why: 'The search inside the faster O(n log n) method.' },
    { lesson: 'house-robber', why: 'Another row of answers, each built from earlier places.' },
    { lesson: 'edit-distance', why: 'The next table: the fewest changes from one word to another.' },
  ],
}
