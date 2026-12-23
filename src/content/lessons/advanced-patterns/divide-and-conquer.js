// Lesson 2 of "Advanced algorithm patterns". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'divide-and-conquer',
  module: 'advanced-patterns',
  title: 'Divide and conquer: counting inversions',
  summary:
    'An inversion is a pair where the bigger number comes first; merge sort counts them in O(n log n), because a number taken from the right half jumps over every number still waiting in the left.',

  terms: [
    {
      term: 'inversion',
      meaning: 'A pair of numbers in a list where the bigger one comes first. In [3, 1, 2] the pairs (3, 1) and (3, 2) are inversions; (1, 2) is not.',
    },
  ],

  intro: [
    'This module is a toolbox of patterns: shapes of problem that turn up again and again, each with a tool that fits it. The first tool to take out again is one you already own. In the sorting module, merge sort split a list in half, sorted each half, and merged the two sorted halves. That way of working is divide and conquer: split the problem, solve the pieces, combine their answers.',
    'This lesson gives it a new job: measuring how far a list is from being in order. You do that by counting the pairs of numbers that are the wrong way round. Checking every pair is slow for a long list. Merge sort, with one extra line, counts them all while it sorts.',
  ],

  why: [
    '“How sorted is this list?” is a real question. Two friends rank the same ten films: how much do they disagree? A list is nearly in order: is insertion sort a good choice for it? A coach compares the order runners finished a race in with the order of their practice times. Each time, the answer is the same number: how many pairs are the wrong way round.',
    'The obvious way checks every pair. A list of n numbers has n(n − 1)/2 pairs, so 100,000 numbers have almost five billion. That is O(n²) work, far too slow for a long list. Divide and conquer brings it down to O(n log n): for the same 100,000 numbers, fewer than two million comparisons.',
  ],

  analogy: [
    'Picture a toolbox. You bought a drill to make holes, and for a long time that is all you used it for. Then someone shows you that with a different attachment the same drill drives screws: same motor, same handle, one small change. You did not need a new tool. You needed to see that the one you had fits a second job.',
    'Merge sort is that drill. You learned it to put a list in order. This lesson clips one small attachment onto it, a counter, and the same splitting and merging now measures how jumbled the list was.',
    'Half the skill in this module is spotting which tool in your box fits a new job. Counting pairs that are the wrong way round looks like a job for two loops that check every pair. It turns out to be a job for a tool you already own.',
  ],

  beginner: [
    'An **inversion** is a pair of numbers in a list where the bigger one comes first. In [5, 2, 8, 1, 9, 3], the 5 comes before the 2 and is bigger, so (5, 2) is an inversion. The 2 before the 8 is not: that pair is the right way round. Two equal numbers are never an inversion, because neither is bigger.',
    {
      type: 'table',
      caption: 'The inversions of 5, 2, 8, 1, 9, 3, counted from each number: 7 in all',
      head: ['Number', 'Smaller numbers after it', 'Inversions'],
      rows: [
        ['5', '2, 1, 3', '3'],
        ['2', '1', '1'],
        ['8', '1, 3', '2'],
        ['1', 'none', '0'],
        ['9', '3', '1'],
        ['3', 'none: it is last', '0'],
      ],
    },
    'The count tells you how far the list is from sorted. A list in order has 0. A list in exactly the wrong order has the most there can be: every pair is an inversion, so a backwards list of n numbers has n(n − 1)/2. Six numbers make 15 pairs, so this list, with 7, is roughly half jumbled.',
    'The slow way checks every pair with two loops, one inside the other:',
    {
      type: 'code',
      code: {
        javascript: `const numbers = [5, 2, 8, 1, 9, 3]
let count = 0
for (let i = 0; i < numbers.length; i++) {
  for (let j = i + 1; j < numbers.length; j++) {
    if (numbers[i] > numbers[j]) {
      count = count + 1
    }
  }
}
console.log(count)
`,
      },
      caption: 'Prints 7.',
    },
    'Now the divide and conquer way. Split the list into halves, [5, 2, 8] and [1, 9, 3]. Every inversion is one of three kinds:',
    {
      type: 'list',
      items: [
        'Both numbers in the left half, like (5, 2).',
        'Both numbers in the right half, like (9, 3).',
        'One number in each half, like (5, 1): the bigger one on the left, the smaller on the right.',
      ],
    },
    'The first two kinds are the same problem on a shorter list, so the same function counts them by calling itself: 1 inversion in the left half and 1 in the right. On the way, it sorts each half, exactly as merge sort does: [2, 5, 8] and [1, 3, 9].',
    'Sorting a half does not change the pairs across the halves. The 5 is still on the left of the 1, whatever order the left half is in. So the third kind can be counted on the sorted halves, while they are merged. Here is the one new idea: **when a number is taken from the right half, it jumps over every number still waiting in the left half.** Each of those is bigger, or it would have been taken first, and each came before it in the list. That is one inversion for every number jumped.',
    {
      type: 'table',
      caption: 'Merging [2, 5, 8] and [1, 3, 9], starting from the 1 + 1 = 2 inversions inside the halves',
      head: ['Fronts compared', 'Taken', 'Numbers jumped in the left half', 'Count'],
      rows: [
        ['2 and 1', '1, from the right', '2, 5 and 8', '2 + 3 = 5'],
        ['2 and 3', '2, from the left', 'none', '5'],
        ['5 and 3', '3, from the right', '5 and 8', '5 + 2 = 7'],
        ['5 and 9', '5, from the left', 'none', '7'],
        ['8 and 9', '8, from the left', 'none', '7'],
        ['left half used up', '9 goes on the end', 'none', '7'],
      ],
    },
    'The total is 7, the same as the slow way, and the list comes out sorted as well: 1, 2, 3, 5, 8, 9.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the toolbox',
      text: 'Nothing new was built. The splitting and merging are merge sort, exactly as before. The counter is the attachment: one line that adds up the jumps. Seeing that a new job fits a tool you already own is the skill this module trains.',
    },
  ],

  technical: [
    'The function hands back two things for every piece of the list: the piece sorted, and the number of inversions inside it. The count for a piece is the count inside its left half, plus the count inside its right half, plus the jumps made while merging them. A piece of fewer than two numbers is the base case: it is sorted already, and it has no pairs, so 0 inversions.',
    'The jump count is exact. When the right half’s front number r is taken, the numbers still waiting in the left half run from position a to its end: `left.sorted.length - a` of them. Each is bigger than r: the left half is sorted, and its front was not smaller or equal. So every pair across the halves is counted exactly once, at the moment its smaller number is taken. On a tie, `<=` takes the left number with no jump, so equal numbers are never counted; with `<`, they would be.',
    'The cost is merge sort’s: about log₂ n levels of halving, and at each level all n numbers merged with at most one comparison each, while a jump adds a whole run with one subtraction. That is O(n log n) time, against O(n²) for checking every pair, and O(n) memory for the merged lists. The count itself can be large, 4,999,950,000 for a backwards list of 100,000 numbers, but JavaScript keeps every whole number up to 2⁵³ exactly.',
    'Inversions also explain the simple sorts. Swapping two neighbours that are the wrong way round removes exactly one inversion, so bubble sort makes one swap per inversion and insertion sort one shift per inversion. That is why both are quick on a nearly sorted list.',
    'Every divide and conquer method has the same shape: divide, solve the pieces with the same function, combine. The hard part is the combine step. Here it is cheap only because the halves come back sorted, so one comparison stands for a whole run of pairs. Faced with a new problem, ask what the combine step needs to know, and whether the calls on the halves can hand it back for free.',
  ],

  figures: [
    {
      figure: 'inversion-jumps',
      caption:
        'Merging the sorted halves 2, 5, 8 and 1, 3, 9. When 1 is taken from the right half it jumps over 2, 5 and 8: 3 inversions. When 3 is taken it jumps over 5 and 8: 2 more. With 1 inversion inside each half, the total is 7.',
    },
  ],

  walkthrough: {
    intro: 'Merge sort that also counts, run on the lesson’s list. Each call hands back its piece sorted and the number of inversions inside it. Watch the one line that adds up the jumps.',
    code: {
      javascript: `function sortAndCount(list) {
  if (list.length < 2) {
    return { sorted: list, count: 0 }
  }
  const middle = Math.floor(list.length / 2)
  const left = sortAndCount(list.slice(0, middle))
  const right = sortAndCount(list.slice(middle))
  const merged = []
  let count = left.count + right.count
  let a = 0
  let b = 0
  while (a < left.sorted.length && b < right.sorted.length) {
    if (left.sorted[a] <= right.sorted[b]) {
      merged.push(left.sorted[a])
      a = a + 1
    } else {
      merged.push(right.sorted[b])
      count = count + (left.sorted.length - a)
      b = b + 1
    }
  }
  const rest = left.sorted.slice(a).concat(right.sorted.slice(b))
  return { sorted: merged.concat(rest), count: count }
}

const numbers = [5, 2, 8, 1, 9, 3]
const result = sortAndCount(numbers)
console.log(result.count + ' inversions')
console.log(result.sorted.join(' '))
console.log(numbers.join(' '))
`,
    },
    steps: [
      { lines: [26, 27], text: 'The lesson’s list of six numbers, handed to sortAndCount.' },
      { lines: [1, 4], text: 'Fewer than two numbers would be the base case: 0 inversions. Six is more, so the function carries on.' },
      { lines: [5, 7], text: 'Split at position 3. The calls on the halves hand back [2, 5, 8] with 1 inversion and [1, 3, 9] with 1.' },
      { lines: [8, 11], text: 'An empty merged list, the count so far, 1 + 1 = 2, and a front marker for each half.' },
      { lines: [12, 13], text: 'While both halves have numbers left, compare their fronts: first 2 and 1.' },
      { lines: [16, 19], text: '1 is taken from the right. It jumps over the 3 numbers still waiting on the left: count becomes 5.' },
      { lines: [13, 15], text: '2 and 3: 2 is taken from the left, with no jump.' },
      { lines: [16, 19], text: '5 and 3: 3 is taken from the right and jumps over the 3 − 1 = 2 waiting numbers. count becomes 7.' },
      { lines: [12, 15], text: '5 and 8 are taken from the left. The left half is used up, so the loop stops.' },
      { lines: [22, 23], text: 'The leftover 9 goes on the end. Hand back the merged list and the count, 7.' },
      { lines: [28, 30], text: 'Print the count, the sorted list, and the original list, unchanged because slice made copies.' },
    ],
    output: ['7 inversions', '1 2 3 5 8 9', '5 2 8 1 9 3'],
  },

  complexity: {
    time: {
      summary: 'O(n log n): about log₂ n levels of halving, each merging all n numbers once. Checking every pair would be O(n²).',
      best: 'A list already in order compares less while merging, but every level is still split and merged: about n log₂ n.',
      average: 'A jumbled list: about n log₂ n comparisons, plus one subtraction for each jump.',
      worst: 'A backwards list: still at most about n log₂ n comparisons, because each jump adds a whole run of inversions at once.',
      growth: { best: 'linearithmic', average: 'linearithmic', worst: 'linearithmic' },
      why: [
        'Halving n numbers down to pieces of one takes about log₂ n levels.',
        'At each level the merges take every number once, with at most one comparison each.',
        'So the work is about n per level, times log₂ n levels. The double loop makes n(n − 1)/2 comparisons whatever the list.',
      ],
    },
    space: {
      summary: 'O(n): the sliced halves and the merged lists, plus about log₂ n calls waiting for each other.',
      growth: 'linear',
      why: [
        'Each call copies its two halves and builds a merged list as long as its piece.',
        'Along one chain of waiting calls these add up to fewer than 2n numbers. The double loop needs only a counter.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Counts every inversion in O(n log n), where checking every pair takes O(n²).',
      'It is merge sort with one line added, so there is little new to get wrong.',
      'It sorts the list as it counts, which is often wanted anyway.',
    ],
    cons: [
      'It needs O(n) extra memory; the double loop needs none.',
      'For a handful of numbers the double loop is shorter and just as quick.',
      'It counts the inversions without listing them. Listing them takes one step each, and there can be about n²/2.',
    ],
  },

  mistakes: [
    {
      title: 'Counting equal numbers as inversions',
      text: 'An inversion needs the first number to be strictly bigger. Comparing with `>=` in the double loop, or taking the right number first on a tie while merging, counts pairs of equal numbers too. On [2, 2, 1] the right answer is 2: each 2 before the 1.',
      wrong: {
        javascript: `const numbers = [2, 2, 1]
let count = 0
for (let i = 0; i < numbers.length; i++) {
  for (let j = i + 1; j < numbers.length; j++) {
    if (numbers[i] >= numbers[j]) {
      count = count + 1
    }
  }
}
console.log(count)
`,
      },
      right: {
        javascript: `const numbers = [2, 2, 1]
let count = 0
for (let i = 0; i < numbers.length; i++) {
  for (let j = i + 1; j < numbers.length; j++) {
    if (numbers[i] > numbers[j]) {
      count = count + 1
    }
  }
}
console.log(count)
`,
      },
    },
    {
      title: 'Forgetting the inversions inside the halves',
      text: 'Starting the count at 0 in every call, instead of at the left count plus the right count, throws away everything the calls on the halves found. Only the jumps of the very last merge survive. On the lesson’s list that gives 5 instead of 7.',
    },
    {
      title: 'Expecting the list to stay as it was',
      text: 'A version that sorts the list where it is, as the visualizer’s does, leaves the caller’s list sorted. If the original order is needed afterwards, pass in a copy made with `numbers.slice()`. The version in this lesson’s walkthrough slices as it goes, so it never changes its input.',
    },
  ],

  applications: [
    {
      title: 'Comparing two rankings',
      text: 'Put two rankings of the same things side by side, such as two judges’ orders of the same entries. The number of pairs they order differently is the Kendall tau distance, a standard measure of how closely two rankings agree. It is an inversion count, and this method finds it in O(n log n).',
    },
    {
      title: 'Predicting the work of a simple sort',
      text: 'Insertion sort makes exactly one shift per inversion, and bubble sort exactly one swap. Counting the inversions tells you whether a list is nearly sorted, the case where insertion sort is a good choice.',
    },
    {
      title: 'Other questions about pairs',
      text: 'Counting pairs across the halves while merging is a tool of its own. A well-known interview problem asks for the pairs where the first number is more than twice the second; it is solved with the same split, count across, merge shape.',
    },
  ],

  interview: [
    {
      id: 'divide-and-conquer-meaning',
      level: 'beginner',
      type: 'concept',
      question: 'What is an inversion, and what does the number of inversions in a list tell you?',
      expects:
        'A pair of positions i < j with the number at i bigger than the one at j. The count measures how far the list is from sorted: 0 when sorted, n(n − 1)/2 when backwards. It is also the number of swaps bubble sort makes.',
      approach: 'Give the definition with a tiny example, then the smallest and largest counts, then what the number is used for.',
      steps: [
        'In [3, 1, 2], (3, 1) and (3, 2) are inversions; (1, 2) is not. Equal numbers never are.',
        'A sorted list has none; a backwards list has every pair, n(n − 1)/2.',
        'Each swap of wrong-way neighbours removes exactly one.',
      ],
      why: 'Swapping two wrong-way neighbours changes the order of exactly that one pair, so the count falls by one per swap.',
      alternatives: [],
      hints: ['Write down every pair in [3, 1, 2].', 'What is the count for a sorted list, and for a backwards one?'],
      followUps: ['How would you count them quickly for a million numbers?'],
    },
    {
      id: 'divide-and-conquer-count',
      level: 'intermediate',
      type: 'coding',
      question: 'Given an array of n numbers, return how many inversions it has, faster than checking every pair. Write it as a function `countInversions(numbers)`.',
      expects:
        'Merge sort that also counts: the left half’s inversions, plus the right half’s, plus, while merging, the number of left items still waiting each time the right front is taken. O(n log n) time, O(n) memory; ties take the left.',
      approach: 'Split the pairs into three kinds: both left, both right, one each. The first two are the same problem on halves; merging counts the third.',
      steps: [
        'A piece of fewer than two numbers has a count of 0.',
        'Sort and count each half by calling the function on it.',
        'Merge; each time the right front is smaller, add the number of left items still waiting.',
      ],
      code: {
        javascript: `function sortAndCount(list) {
  if (list.length < 2) {
    return { sorted: list, count: 0 }
  }
  const middle = Math.floor(list.length / 2)
  const left = sortAndCount(list.slice(0, middle))
  const right = sortAndCount(list.slice(middle))
  const merged = []
  let count = left.count + right.count
  let a = 0
  let b = 0
  while (a < left.sorted.length && b < right.sorted.length) {
    if (left.sorted[a] <= right.sorted[b]) {
      merged.push(left.sorted[a])
      a = a + 1
    } else {
      merged.push(right.sorted[b])
      count = count + (left.sorted.length - a)
      b = b + 1
    }
  }
  const rest = left.sorted.slice(a).concat(right.sorted.slice(b))
  return { sorted: merged.concat(rest), count: count }
}

function countInversions(numbers) {
  return sortAndCount(numbers).count
}

console.log(countInversions([7, 3, 12, 1, 9, 15, 2, 6]))
`,
      },
      why: 'Every pair across the halves is counted once, when its smaller number leaves the right half; the calls on the halves count the rest. Sorting a half never moves a number to the other side.',
      complexity: { time: 'O(n log n).', space: 'O(n) for the copies and merged lists.' },
      alternatives: ['Two loops over every pair: O(n²) time, O(1) memory, fine for small lists.'],
      hints: ['Which pairs can the calls on the two halves count for you?', 'While merging, what do you know about the left numbers still waiting when the right front is smaller?'],
      run: {
        kind: 'function',
        functionName: 'countInversions',
        starter: {
          javascript: `function countInversions(numbers) {
  // Return how many pairs i < j have numbers[i] bigger than numbers[j]
  return 0
}
`,
        },
        tests: [
          { args: [[7, 3, 12, 1, 9, 15, 2, 6]], returns: 14 },
          { args: [[]], returns: 0 },
          { args: [[3, 2, 1]], returns: 3 },
          { args: [[2, 2, 2]], returns: 0 },
          { args: [[2, 4, 1, 3, 5]], returns: 3 },
          { args: [[5, 4, 3, 2, 1]], returns: 10 },
        ],
      },
      followUps: ['How would you count pairs where the first number is more than twice the second?'],
    },
    {
      id: 'divide-and-conquer-equal',
      level: 'intermediate',
      type: 'debugging',
      question: 'This merge-and-count prints 3 for [2, 2, 2], a list with no inversions at all. Find the bug and fix it.',
      snippet: {
        javascript: `function sortAndCount(list) {
  if (list.length < 2) {
    return { sorted: list, count: 0 }
  }
  const middle = Math.floor(list.length / 2)
  const left = sortAndCount(list.slice(0, middle))
  const right = sortAndCount(list.slice(middle))
  const merged = []
  let count = left.count + right.count
  let a = 0
  let b = 0
  while (a < left.sorted.length && b < right.sorted.length) {
    if (left.sorted[a] < right.sorted[b]) {
      merged.push(left.sorted[a])
      a = a + 1
    } else {
      merged.push(right.sorted[b])
      count = count + (left.sorted.length - a)
      b = b + 1
    }
  }
  const rest = left.sorted.slice(a).concat(right.sorted.slice(b))
  return { sorted: merged.concat(rest), count: count }
}

console.log(sortAndCount([2, 2, 2]).count)
`,
      },
      expects:
        'The comparison uses `<`, so on a tie the right number is taken and its equal partner counts as a jump. With `<=`, ties take the left number with no jump, and [2, 2, 2] prints 0.',
      approach: 'Run it by hand on the smallest list that goes wrong, [2, 2], and watch which side a tie takes.',
      steps: [
        'For [2, 2]: 2 < 2 is false, so the right 2 is taken and 1 is added.',
        'Equal numbers are not an inversion, so change `<` to `<=`.',
      ],
      code: {
        javascript: `function sortAndCount(list) {
  if (list.length < 2) {
    return { sorted: list, count: 0 }
  }
  const middle = Math.floor(list.length / 2)
  const left = sortAndCount(list.slice(0, middle))
  const right = sortAndCount(list.slice(middle))
  const merged = []
  let count = left.count + right.count
  let a = 0
  let b = 0
  while (a < left.sorted.length && b < right.sorted.length) {
    if (left.sorted[a] <= right.sorted[b]) {
      merged.push(left.sorted[a])
      a = a + 1
    } else {
      merged.push(right.sorted[b])
      count = count + (left.sorted.length - a)
      b = b + 1
    }
  }
  const rest = left.sorted.slice(a).concat(right.sorted.slice(b))
  return { sorted: merged.concat(rest), count: count }
}

console.log(sortAndCount([2, 2, 2]).count)
`,
      },
      why: 'A jump is only an inversion when every number jumped is strictly bigger. Taking the left number on a tie means a right number only ever jumps numbers bigger than itself.',
      complexity: { time: 'O(n log n), as merge sort.', space: 'O(n) for the copies and the merged lists.' },
      alternatives: ['Keep `<` but turn the test round: take the right number only when `right.sorted[b] < left.sorted[a]`, and the left one otherwise. Ties then take the left.'],
      hints: ['Try the shortest list that goes wrong.', 'What happens when the two fronts are equal?'],
      followUps: ['Does the fix also keep merge sort stable?'],
    },
  ],

  exercises: [
    {
      id: 'divide-and-conquer-count-them',
      title: 'Count the inversions',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countInversions',
      prompt: [
        'Write `countInversions(numbers)`: the number of pairs in the array where the bigger number comes first. Equal numbers are not an inversion.',
        'Start with the two loops if you like, then try merge sort with a counter, which takes O(n log n).',
      ],
      examples: [
        { input: 'countInversions([5, 2, 8, 1, 9, 3])', output: '7' },
        { input: 'countInversions([2, 2, 1, 2])', output: '2', note: 'Each of the first two 2s comes before the 1. Equal 2s do not count.' },
      ],
      constraints: ['The array holds from 0 to 1,000 whole numbers, which may be negative and may repeat.'],
      starter: {
        javascript: `function countInversions(numbers) {
  let count = 0
  // Your code here
  return count
}
`,
      },
      tests: [
        { args: [[5, 2, 8, 1, 9, 3]], returns: 7 },
        { args: [[]], returns: 0 },
        { args: [[7]], returns: 0 },
        { args: [[4, 3, 2, 1]], returns: 6 },
        { args: [[2, 2, 1, 2]], returns: 2 },
        { args: [[-3, 5, -1, 0]], returns: 2 },
      ],
      hints: [
        'For every number, how many smaller numbers come after it?',
        'Two loops, j starting just after i, count each pair once. For speed, split the list, count each half, and count the pairs across while merging.',
        'While merging, when the right front is smaller, add how many numbers are still waiting in the left half: left.length − a.',
      ],
      solutions: [
        {
          title: 'Check every pair',
          code: {
            javascript: `function countInversions(numbers) {
  let count = 0
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] > numbers[j]) {
        count = count + 1
      }
    }
  }
  return count
}
`,
          },
          explanation: 'Every pair of positions i < j is looked at once, and counted when the first number is strictly bigger. Simple and correct, but the number of pairs grows with n².',
          complexity: { time: 'O(n²): n(n − 1)/2 comparisons.', space: 'O(1).' },
        },
        {
          title: 'Merge sort with a counter',
          code: {
            javascript: `function countInversions(numbers) {
  return sortAndCount(numbers).count
}

function sortAndCount(list) {
  if (list.length < 2) {
    return { sorted: list, count: 0 }
  }
  const middle = Math.floor(list.length / 2)
  const left = sortAndCount(list.slice(0, middle))
  const right = sortAndCount(list.slice(middle))
  const merged = []
  let count = left.count + right.count
  let a = 0
  let b = 0
  while (a < left.sorted.length && b < right.sorted.length) {
    if (left.sorted[a] <= right.sorted[b]) {
      merged.push(left.sorted[a])
      a = a + 1
    } else {
      merged.push(right.sorted[b])
      count = count + (left.sorted.length - a)
      b = b + 1
    }
  }
  const rest = left.sorted.slice(a).concat(right.sorted.slice(b))
  return { sorted: merged.concat(rest), count: count }
}
`,
          },
          explanation:
            'The calls on the halves count the inversions inside them. The pairs across are counted while merging: a number taken from the right jumps over every left number still waiting. Taking from the left on a tie keeps equal numbers out.',
          complexity: { time: 'O(n log n).', space: 'O(n) for the copies and merged lists.' },
        },
      ],
    },
    {
      id: 'divide-and-conquer-rankings',
      title: 'How differently do two people rank?',
      level: 'advanced',
      kind: 'function',
      functionName: 'rankingGap',
      prompt: [
        'Two people each put the same films in order, best first. Write `rankingGap(first, second)`: the number of pairs of films that the two lists put in a different order.',
        'Both lists hold the same names, each name once. Two identical lists give 0; one list exactly backwards from the other gives every pair.',
      ],
      examples: [
        { input: "rankingGap(['A', 'B', 'C', 'D', 'E'], ['B', 'A', 'E', 'C', 'D'])", output: '3', note: 'A and B swap, and E moves ahead of both C and D.' },
        { input: "rankingGap(['A', 'B', 'C', 'D'], ['D', 'C', 'B', 'A'])", output: '6' },
      ],
      constraints: ['Each list holds from 0 to 1,000 names.', 'Both lists hold the same names, each once.'],
      starter: {
        javascript: `function rankingGap(first, second) {
  // Your code here
  return 0
}
`,
      },
      tests: [
        { args: [['A', 'B', 'C', 'D', 'E'], ['B', 'A', 'E', 'C', 'D']], returns: 3 },
        { args: [['A', 'B', 'C'], ['A', 'B', 'C']], returns: 0 },
        { args: [['A', 'B', 'C', 'D'], ['D', 'C', 'B', 'A']], returns: 6 },
        { args: [[], []], returns: 0 },
        { args: [['Solo'], ['Solo']], returns: 0 },
        { args: [['Up', 'Cars', 'Coco'], ['Coco', 'Up', 'Cars']], returns: 2 },
      ],
      hints: [
        'Replace each film in the first list by its place in the second list.',
        'For the first example that gives [1, 0, 3, 4, 2]. A pair the two people order differently is now a pair the wrong way round.',
        'So the answer is the number of inversions of that list of places. Use a Map from name to place, so each place is found in one step.',
      ],
      solutions: [
        {
          title: 'Places, then check every pair',
          code: {
            javascript: `function rankingGap(first, second) {
  const place = new Map()
  for (let k = 0; k < second.length; k++) {
    place.set(second[k], k)
  }
  let count = 0
  for (let i = 0; i < first.length; i++) {
    for (let j = i + 1; j < first.length; j++) {
      if (place.get(first[i]) > place.get(first[j])) {
        count = count + 1
      }
    }
  }
  return count
}
`,
          },
          explanation: 'The first person puts first[i] ahead of first[j]. The second agrees exactly when first[i] also has the smaller place in their list.',
          complexity: { time: 'O(n²).', space: 'O(n) for the Map.' },
        },
        {
          title: 'Places, then count inversions by merging',
          code: {
            javascript: `function rankingGap(first, second) {
  const place = new Map()
  for (let k = 0; k < second.length; k++) {
    place.set(second[k], k)
  }
  const places = []
  for (const film of first) {
    places.push(place.get(film))
  }
  return sortAndCount(places).count
}

function sortAndCount(list) {
  if (list.length < 2) {
    return { sorted: list, count: 0 }
  }
  const middle = Math.floor(list.length / 2)
  const left = sortAndCount(list.slice(0, middle))
  const right = sortAndCount(list.slice(middle))
  const merged = []
  let count = left.count + right.count
  let a = 0
  let b = 0
  while (a < left.sorted.length && b < right.sorted.length) {
    if (left.sorted[a] <= right.sorted[b]) {
      merged.push(left.sorted[a])
      a = a + 1
    } else {
      merged.push(right.sorted[b])
      count = count + (left.sorted.length - a)
      b = b + 1
    }
  }
  const rest = left.sorted.slice(a).concat(right.sorted.slice(b))
  return { sorted: merged.concat(rest), count: count }
}
`,
          },
          explanation:
            'Written in the first person’s order, the second person’s places are sorted exactly when they agree. Every disagreement is a pair of places the wrong way round: an inversion.',
          complexity: { time: 'O(n log n).', space: 'O(n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'inversions',
    input: { numbers: [5, 2, 8, 1, 9, 3] },
    intro: 'The lesson’s list, 5, 2, 8, 1, 9, 3. Watch each merge: every time a number is taken from the right half, count the numbers it jumps over in the left half. The jumps add up to 7.',
  },

  experiment: {
    visualizer: 'inversions',
    intro: 'Type your own list and count its inversions while merge sort runs. Before each run, predict the count, then watch where the jumps come from.',
    tasks: [
      'Press “Backwards: every pair” (8, 6, 4, 2). Predict the count from n(n − 1)/2, then check it.',
      'Press “In order already: none”. Predict how many jumps there will be. Is a number ever taken from the right half while the left half still has numbers?',
      'Press “Equal numbers do not count” (4, 4, 2, 4). Predict the count, then watch what the merge does when two equal numbers meet at the fronts.',
      'Press “One number”. Predict how many calls are made and what is printed, then check.',
    ],
  },

  quiz: [
    {
      id: 'divide-and-conquer-quiz-count',
      type: 'choice',
      question: 'How many inversions does [1, 3, 2, 4] have?',
      options: [
        { text: '1', correct: true, why: 'Only the pair (3, 2) has the bigger number first. Every other pair is the right way round.' },
        { text: '0', why: 'The list is nearly sorted, but not quite: 3 comes before the smaller 2.' },
        { text: '2', why: 'Counting both the 3 and the 2 as separate inversions counts one pair twice. An inversion is a pair.' },
        { text: '6', why: 'Six is the number of pairs in a list of four. Only the pairs the wrong way round count.' },
      ],
    },
    {
      id: 'divide-and-conquer-quiz-pairs',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const numbers = [4, 1, 3, 2]
let count = 0
for (let i = 0; i < numbers.length; i++) {
  for (let j = i + 1; j < numbers.length; j++) {
    if (numbers[i] > numbers[j]) {
      console.log(numbers[i] + ' ' + numbers[j])
      count = count + 1
    }
  }
}
console.log(count)
`,
      },
      answer: ['4 1', '4 3', '4 2', '3 2', '4'],
      why: 'The 4 is bigger than all three numbers after it, so it makes three inversions, printed in order. The 1 makes none. The 3 is bigger than the 2 after it. That is 4 in all.',
    },
    {
      id: 'divide-and-conquer-quiz-one-jump',
      type: 'bug',
      question: 'This should print 7, the inversions of the lesson’s list. It prints 4. Which line is wrong?',
      code: {
        javascript: `function sortAndCount(list) {
  if (list.length < 2) {
    return { sorted: list, count: 0 }
  }
  const middle = Math.floor(list.length / 2)
  const left = sortAndCount(list.slice(0, middle))
  const right = sortAndCount(list.slice(middle))
  const merged = []
  let count = left.count + right.count
  let a = 0
  let b = 0
  while (a < left.sorted.length && b < right.sorted.length) {
    if (left.sorted[a] <= right.sorted[b]) {
      merged.push(left.sorted[a])
      a = a + 1
    } else {
      merged.push(right.sorted[b])
      count = count + 1
      b = b + 1
    }
  }
  const rest = left.sorted.slice(a).concat(right.sorted.slice(b))
  return { sorted: merged.concat(rest), count: count }
}

console.log(sortAndCount([5, 2, 8, 1, 9, 3]).count)
`,
      },
      line: 18,
      fixed: {
        javascript: `function sortAndCount(list) {
  if (list.length < 2) {
    return { sorted: list, count: 0 }
  }
  const middle = Math.floor(list.length / 2)
  const left = sortAndCount(list.slice(0, middle))
  const right = sortAndCount(list.slice(middle))
  const merged = []
  let count = left.count + right.count
  let a = 0
  let b = 0
  while (a < left.sorted.length && b < right.sorted.length) {
    if (left.sorted[a] <= right.sorted[b]) {
      merged.push(left.sorted[a])
      a = a + 1
    } else {
      merged.push(right.sorted[b])
      count = count + (left.sorted.length - a)
      b = b + 1
    }
  }
  const rest = left.sorted.slice(a).concat(right.sorted.slice(b))
  return { sorted: merged.concat(rest), count: count }
}

console.log(sortAndCount([5, 2, 8, 1, 9, 3]).count)
`,
      },
      fixedPrints: ['7'],
      why: 'A number taken from the right half jumps over every number still waiting in the left half, and each of those is an inversion. Adding 1 counts only one of them: when 1 jumps over 2, 5 and 8, it adds 1 instead of 3.',
    },
    {
      id: 'divide-and-conquer-quiz-waiting',
      type: 'blank',
      question: 'Fill in the gap so that the merge adds one inversion for every left number that the right front jumps over. The program should print 4.',
      code: {
        javascript: `function sortAndCount(list) {
  if (list.length < 2) {
    return { sorted: list, count: 0 }
  }
  const middle = Math.floor(list.length / 2)
  const left = sortAndCount(list.slice(0, middle))
  const right = sortAndCount(list.slice(middle))
  const merged = []
  let count = left.count + right.count
  let a = 0
  let b = 0
  while (a < left.sorted.length && b < right.sorted.length) {
    if (left.sorted[a] <= right.sorted[b]) {
      merged.push(left.sorted[a])
      a = a + 1
    } else {
      merged.push(right.sorted[b])
      count = count + (___)
      b = b + 1
    }
  }
  const rest = left.sorted.slice(a).concat(right.sorted.slice(b))
  return { sorted: merged.concat(rest), count: count }
}

console.log(sortAndCount([6, 4, 2, 5]).count)
`,
      },
      answers: ['left.sorted.length - a', 'left.sorted.length-a', '-a + left.sorted.length'],
      prints: ['4'],
      why: 'The left numbers still waiting run from position a to the end of the left half, so there are left.sorted.length − a of them, and every one is bigger than the number taken. [6, 4, 2, 5] has 4 inversions: (6, 4), (6, 2), (6, 5) and (4, 2).',
    },
    {
      id: 'divide-and-conquer-quiz-steps',
      type: 'order',
      question: 'Put the steps of counting inversions by divide and conquer in order, for a list of two or more numbers.',
      steps: [
        'Split the list into a left half and a right half.',
        'Count the inversions inside each half by calling the same function, which also sorts each half.',
        'Start the count at the left count plus the right count.',
        'Merge the sorted halves; each time the right front is taken, add the number of left numbers still waiting.',
        'Hand back the merged list and the count.',
      ],
      why: 'The halves must be split before they are counted, and sorted before merging can count the pairs across them. The count starts from the halves’ own inversions and grows during the merge.',
    },
    {
      id: 'divide-and-conquer-quiz-backwards',
      type: 'choice',
      question: 'A list of 6 different numbers is in exactly backwards order. How many inversions does it have?',
      options: [
        { text: '15', correct: true, why: 'Every pair is the wrong way round, and 6 numbers make 6 × 5 / 2 = 15 pairs.' },
        { text: '6', why: 'That counts one inversion per number. But each number makes an inversion with every smaller number after it.' },
        { text: '5', why: 'That counts only neighbours. In a backwards list the first number is also bigger than everything further along.' },
        { text: '30', why: '6 × 5 counts each pair twice, once from each end. A pair is one inversion, so halve it.' },
      ],
    },
  ],

  takeaways: [
    'An inversion is a pair of numbers where the bigger one comes first; equal numbers never form one.',
    'The number of inversions says how far a list is from sorted: 0 when sorted, n(n − 1)/2 when backwards.',
    'Divide and conquer counts them: the inversions inside the left half, plus those inside the right half, plus those across, counted while merging.',
    'A number taken from the right half jumps over every number still waiting in the left half: add how many there are.',
    'It costs O(n log n) time and O(n) memory, against O(n²) for checking every pair.',
  ],

  related: [
    { lesson: 'merge-sort', why: 'The split, sort and merge that this lesson adds a counter to.' },
    { lesson: 'insertion-sort', why: 'A sort that makes exactly one shift per inversion.' },
    { lesson: 'fenwick-trees', why: 'Another way to count inversions, one number at a time.' },
    { lesson: 'line-sweep', why: 'The next tool in the box, which also starts by sorting.' },
  ],
}
