// Lesson 3 of "Sorting". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'insertion-sort',
  module: 'sorting',
  title: 'Insertion sort: a hand of cards',
  summary:
    'Insertion sort takes each item in turn and slides it back into place among the items before it, as card players sort a hand: slow on a jumbled array, very quick on one that is nearly in order.',

  terms: [
    {
      term: 'insertion sort',
      meaning: 'Sorting by taking each item in turn and inserting it into its place among the items before it, which are already in order.',
    },
    {
      term: 'nearly sorted',
      meaning: 'Said of an array in which every item is already close to its final place, or only a few items are out of place.',
    },
    {
      term: 'adaptive',
      meaning: 'Said of a sort that does less work when the array is already partly in order.',
    },
  ],

  intro: [
    'Nobody teaches card players how to sort a hand, and yet almost all of them do it the same way. Each new card is picked up and slid in among the cards already held, to the left of the first card that is bigger. The cards in your hand are always in order; each new card just finds its gap.',
    'That method is this lesson’s sort. On a jumbled array it does about as much work as bubble sort. But it has a talent the other two simple sorts lack: when the array is almost in order already, it finishes in barely more than one pass.',
  ],

  why: [
    'Real data is often almost sorted. A leaderboard that was in order yesterday has a few new scores today. A list of files sorted by date gets one new file. Sorting such data from scratch with a method that ignores the existing order wastes nearly all its work.',
    'Insertion sort uses the existing order. That is why it is still used today, decades after faster methods for jumbled data were invented: the built-in sorts of several programming languages switch to insertion sort for short stretches of an array, where it beats everything else.',
  ],

  analogy: [
    'You are dealt cards one at a time. The first card is a hand on its own, so it is already in order. The second card you compare with the first, and put it to the left or the right.',
    'The third card, say a 4, you hold above your hand of 2, 7 and 9. Is 9 bigger? Yes, so it shuffles one place right to make room. Is 7 bigger? Yes, it shuffles right too. Is 2 bigger? No: the 4 goes just after the 2, into the gap. Your hand is 2, 4, 7, 9, in order again.',
    'If the cards happen to arrive in order, each new card is compared with just one card, the last in your hand, and goes straight on the end. Sorting a hand that was nearly in order takes hardly any effort at all.',
  ],

  beginner: [
    '**Insertion sort** treats the start of the array as the hand. At first the hand is just position 0. Then, for each position i from 1 onwards, it picks up the item there, the card, and slides it left into its place among positions 0 to i − 1, which are already in order.',
    'Sliding left means: compare the card with the item just before the gap. If that item is bigger, shift it one place right, which moves the gap one place left. Stop when the item before the gap is not bigger, or when the gap reaches the front. Then put the card down in the gap.',
    {
      type: 'table',
      head: ['Card picked up', 'Shifted right', 'Array afterwards'],
      rows: [
        ['2', '7', '[2, 7, 9, 4, 3]'],
        ['9', 'nothing', '[2, 7, 9, 4, 3]'],
        ['4', '9, then 7', '[2, 4, 7, 9, 3]'],
        ['3', '9, 7, then 4', '[2, 3, 4, 7, 9]'],
      ],
      caption: 'Insertion sort on [7, 2, 9, 4, 3]',
    },
    {
      type: 'code',
      code: {
        javascript: `const items = [7, 2, 9, 4, 3]

for (let i = 1; i < items.length; i++) {
  const card = items[i]
  let j = i - 1
  while (j >= 0 && items[j] > card) {
    items[j + 1] = items[j]
    j = j - 1
  }
  items[j + 1] = card
}

console.log(items)
`,
      },
      caption: 'Prints [2, 3, 4, 7, 9].',
    },
    'The card must be saved in its own variable first, because the first shift writes over position i. The `while` loop checks `j >= 0` before it reads `items[j]`: `&&` stops at the first false part, so once the front is reached, the comparison is never made. After the loop, the gap is at `j + 1`, just after the last item that was not bigger.',
    'An array is **nearly sorted** when every item is already close to its final place, or only a few are out of place. In a nearly sorted array, each card slides only a short way, often not at all, and insertion sort finishes in little more than one comparison per item.',
  ],

  technical: [
    'Count the work for each card. The card at position i is compared with up to i items and shifts each bigger one right. In the worst case, an array in descending order, every card slides all the way to the front: 1 + 2 + … + (n − 1) = n(n − 1)/2 comparisons and as many shifts. On average, a card slides about halfway, which is about n²/4: still O(n²).',
    'In the best case, an array already sorted, each card is compared once with the item just before it, which is not bigger, and nothing moves: n − 1 comparisons, O(n). Between the two, the number of shifts is exactly the number of pairs of items that are the wrong way round, so a nearly sorted array costs little more than n.',
    {
      type: 'table',
      head: ['8 elements, arranged', 'Bubble sort', 'Selection sort', 'Insertion sort'],
      rows: [
        ['already sorted', '7 comparisons', '28 comparisons', '7 comparisons'],
        ['one pair of neighbours swapped', '13 comparisons', '28 comparisons', '8 comparisons'],
        ['descending', '28 comparisons', '28 comparisons', '28 comparisons'],
      ],
      caption: 'Comparisons counted by running the three simple sorts',
    },
    'A sort that does less work when the array is already partly in order is called **adaptive**. Insertion sort is strongly adaptive. Bubble sort is only a little: its early stop helps when the array is fully in order, but one small value near the end still costs a whole pass per position. Selection sort is not adaptive at all.',
    'Insertion sort is stable: a card stops sliding as soon as it meets an item that is not bigger, so it never passes an equal one. It works in place with O(1) extra memory. And it can sort items as they arrive, one at a time, keeping everything received so far in order.',
  ],

  figures: [
    {
      figure: 'insertion-hand',
      caption:
        'Inserting the card 4 into the sorted hand 2, 7, 9. The 9 and the 7 are bigger, so each shifts one place right; the 2 is not, so the 4 goes into the gap after it.',
    },
  ],

  walkthrough: {
    intro: 'A sorted list gets one new value on the end. Insertion sort puts it in place, and counters show how little work that takes.',
    code: {
      javascript: `const items = [3, 8, 12, 19, 5]
let comparisons = 0
let shifts = 0

for (let i = 1; i < items.length; i++) {
  const card = items[i]
  let j = i - 1
  while (j >= 0) {
    comparisons = comparisons + 1
    if (items[j] <= card) {
      break
    }
    items[j + 1] = items[j]
    shifts = shifts + 1
    j = j - 1
  }
  items[j + 1] = card
}

console.log(items)
console.log(comparisons)
console.log(shifts)
`,
    },
    steps: [
      { lines: [1], text: 'Four values in order, then a new one, 5, added on the end: a nearly sorted array.' },
      { lines: [2, 3], text: 'Counters for the comparisons and the shifts.' },
      { lines: [5, 7], text: 'Pick up each card from position 1 onwards; the gap starts just after the item before it.' },
      { lines: [8, 9], text: 'While the gap is not at the front, compare the card with the item before the gap, counting each comparison.' },
      { lines: [10, 12], text: 'If that item is not bigger, the card belongs in the gap: stop sliding. For 8, 12 and 19 this happens at once.' },
      { lines: [13, 15], text: 'Otherwise shift the bigger item right and move the gap left. Only 5 slides: past 19, 12 and 8.' },
      { lines: [16], text: 'The end of the sliding loop.' },
      { lines: [17], text: 'Put the card down in the gap.' },
      { lines: [18], text: 'The end of the outer loop: every card has been placed.' },
      { lines: [20, 22], text: 'The sorted array, then 7 comparisons and 3 shifts: one comparison for each card in order, and the work of placing 5.' },
    ],
    output: ['[3, 5, 8, 12, 19]', '7', '3'],
  },

  complexity: {
    time: {
      summary: 'Each card slides past every bigger item before it: from n − 1 comparisons up to n(n − 1)/2.',
      best: 'Already sorted: each card is compared once and nothing moves, n − 1 comparisons.',
      average: 'In random order each card slides about halfway back: about n²/4 comparisons and shifts.',
      worst: 'In descending order every card slides to the front: n(n − 1)/2 comparisons and shifts.',
      growth: { best: 'linear', average: 'quadratic', worst: 'quadratic' },
      why: [
        'The work for each card is how far it has to slide, which depends on how out of order the array is.',
        'The total number of shifts equals the number of pairs that are the wrong way round: none when sorted, n(n − 1)/2 when descending.',
        'So a nearly sorted array costs about n, and a jumbled one about n².',
      ],
    },
    space: {
      summary: 'The card and a counter: the array is sorted where it is.',
      growth: 'constant',
      why: ['Shifting reuses the array’s own places. Only the card being placed is held to one side.'],
    },
  },

  prosCons: {
    pros: [
      'It is adaptive: nearly sorted arrays take little more than n comparisons.',
      'It is stable, and sorts in place with O(1) extra memory.',
      'It can keep a list in order as items arrive one at a time.',
      'On short arrays it is faster than the cleverer sorts, which is why they use it for short pieces.',
    ],
    cons: [
      'It is O(n²) on jumbled or descending arrays.',
      'Each shift moves an item only one place, so a small item near the end costs many shifts.',
      'It writes more than selection sort, which matters when writing is expensive.',
    ],
  },

  mistakes: [
    {
      title: 'Not saving the card before shifting',
      text: 'The first shift writes over position i. Code that keeps using `items[i]` instead of a saved copy compares against the wrong value, and puts the wrong value down at the end: values are lost and others appear more than once.',
      wrong: {
        javascript: `const items = [3, 1, 2]
for (let i = 1; i < items.length; i++) {
  let j = i - 1
  while (j >= 0 && items[j] > items[i]) {
    items[j + 1] = items[j]
    j = j - 1
  }
  items[j + 1] = items[i]
}
console.log(items)
`,
      },
      right: {
        javascript: `const items = [3, 1, 2]
for (let i = 1; i < items.length; i++) {
  const card = items[i]
  let j = i - 1
  while (j >= 0 && items[j] > card) {
    items[j + 1] = items[j]
    j = j - 1
  }
  items[j + 1] = card
}
console.log(items)
`,
      },
    },
    {
      title: 'Putting the card down one place too far left',
      text: 'When the loop stops, `j` is the position of the first item that is not bigger, or -1 at the front. The gap is just after it, at `j + 1`. Writing the card to `items[j]` overwrites a value that was already in place.',
      wrong: {
        javascript: `const items = [2, 7, 4]
const card = items[2]
let j = 1
while (j >= 0 && items[j] > card) {
  items[j + 1] = items[j]
  j = j - 1
}
items[j] = card
console.log(items)
`,
      },
      right: {
        javascript: `const items = [2, 7, 4]
const card = items[2]
let j = 1
while (j >= 0 && items[j] > card) {
  items[j + 1] = items[j]
  j = j - 1
}
items[j + 1] = card
console.log(items)
`,
      },
    },
    {
      title: 'Sliding past equal items',
      text: 'Testing `items[j] >= card` makes the card slide past items equal to it. The numbers still come out in order, but every such shift is wasted, and equal items swap their order, so the sort is no longer stable. Slide only past items that are strictly bigger.',
    },
  ],

  applications: [
    { title: 'Keeping a list in order', text: 'A high-score table can be kept sorted as each new score arrives: slide the new score back from the end into its place. That is one step of insertion sort.' },
    { title: 'Inside the fastest sorts', text: 'The built-in sorts of several programming languages, JavaScript engines among them, split big arrays into pieces and use insertion sort for the short ones, where it beats the cleverer methods.' },
    { title: 'Data that changes a little', text: 'A list sorted yesterday with a few changes today is nearly sorted. Insertion sort brings it back into order in about one pass.' },
  ],

  interview: [
    {
      id: 'insertion-sort-nearly',
      level: 'intermediate',
      type: 'concept',
      question: 'Why is insertion sort fast on an array that is nearly sorted, when selection sort is not?',
      expects:
        'Insertion sort’s work for each item is how far that item has to move back, and in a nearly sorted array that distance is small, so the total is about n. Selection sort always scans all the remaining items in every round, n(n − 1)/2 comparisons, because it uses nothing about the existing order. Insertion sort is adaptive; selection sort is not.',
      approach: 'Ask what each sort’s inner loop depends on: the data, or only the length.',
      steps: [
        'Insertion sort’s inner loop stops at the first item that is not bigger than the card.',
        'In a nearly sorted array that happens after one or two comparisons for almost every card.',
        'So the total is about n comparisons.',
        'Selection sort’s inner loop always runs to the end of the array, because the smallest could be anywhere.',
        'So it makes n(n − 1)/2 comparisons whatever the order.',
      ],
      why: 'A sort can only save work on ordered data if its loops stop early when they meet order. Insertion sort’s loop does; selection sort’s does not.',
      alternatives: [],
      hints: ['When does insertion sort’s inner loop stop?', 'When does selection sort’s inner loop stop?'],
      followUps: ['What arrangement makes insertion sort slowest?', 'Is bubble sort adaptive?'],
    },
    {
      id: 'insertion-sort-insert',
      level: 'beginner',
      type: 'coding',
      question: 'Given a sorted array and a new value, put the value into its place so that the array stays sorted.',
      expects:
        'Push the value on the end, then do one step of insertion sort: slide it left past bigger items. O(n) shifts in the worst case, O(1) extra space.',
      approach: 'This is exactly the inner loop of insertion sort, for one card.',
      steps: [
        'Add the value to the end of the array: the gap is now at the last position.',
        'While the item before the gap is bigger than the value, shift it right and move the gap left.',
        'Put the value into the gap.',
      ],
      code: {
        javascript: `function insertInOrder(items, value) {
  items.push(value)
  let j = items.length - 2
  while (j >= 0 && items[j] > value) {
    items[j + 1] = items[j]
    j = j - 1
  }
  items[j + 1] = value
  return items
}

console.log(insertInOrder([3, 8, 12, 19], 10))
`,
      },
      why: 'Everything before the value is in order, so sliding it back past the bigger items and stopping at the first smaller one puts it exactly in its place.',
      complexity: { time: 'O(n) shifts in the worst case, O(1) in the best.', space: 'O(1) extra.' },
      alternatives: ['Binary search can find the place in O(log n) comparisons, but the shifts still cost O(n).'],
      hints: ['Where does the gap start?', 'This is one round of insertion sort.'],
      followUps: ['Could you find the place faster?', 'Would that make the whole operation faster?'],
      run: {
        kind: 'function',
        functionName: 'insertInOrder',
        starter: {
          javascript: `function insertInOrder(items, value) {
  // Put value into its place so that items stays sorted, then return the array.
  return items
}
`,
        },
        tests: [
          { args: [[3, 8, 12, 19], 10], returns: [3, 8, 10, 12, 19] },
          { args: [[], 5], returns: [5] },
          { args: [[3, 8], 1], returns: [1, 3, 8] },
          { args: [[3, 8], 20], returns: [3, 8, 20] },
          { args: [[2, 4, 4, 6], 4], returns: [2, 4, 4, 4, 6] },
          { args: [[-5, 0], -2], returns: [-5, -2, 0] },
        ],
      },
    },
    {
      id: 'insertion-sort-trace',
      level: 'beginner',
      type: 'output',
      question: 'How many comparisons does this insertion sort make, and what does it print?',
      snippet: {
        javascript: `const items = [1, 2, 3, 4, 5]
let comparisons = 0

for (let i = 1; i < items.length; i++) {
  const card = items[i]
  let j = i - 1
  while (j >= 0) {
    comparisons = comparisons + 1
    if (items[j] <= card) break
    items[j + 1] = items[j]
    j = j - 1
  }
  items[j + 1] = card
}

console.log(comparisons)
`,
      },
      expects: 'Four: each of the four cards is compared once with the item before it, which is smaller, and stops. It prints 4. That is n − 1, the best case.',
      approach: 'For each card, count how many items before it are compared before it stops.',
      steps: ['Card 2 is compared with 1: not bigger, stop. One comparison.', 'Card 3 with 2, card 4 with 3, card 5 with 4: one each.', '4 comparisons in all, and no shifts.', 'It prints 4.'],
      why: 'In a sorted array, the item just before each card is never bigger, so every card stops at its first comparison.',
      alternatives: [],
      hints: ['Does any card need to move?', 'When does each card stop?'],
      followUps: ['How many for [5, 4, 3, 2, 1]?', 'How many for [1, 2, 3, 5, 4]?'],
    },
  ],

  exercises: [
    {
      id: 'insertion-sort-write-it',
      title: 'Write insertion sort',
      level: 'beginner',
      kind: 'function',
      functionName: 'insertionSort',
      prompt: ['Write a function `insertionSort(items)` that sorts an array of numbers into ascending order by insertion sort, and returns it.'],
      examples: [
        { input: 'insertionSort([7, 2, 9, 4, 3])', output: '[2, 3, 4, 7, 9]' },
        { input: 'insertionSort([1, 2, 3])', output: '[1, 2, 3]' },
      ],
      constraints: ['Sort the array you are given and return it.', 'Do not use the built-in sort method.'],
      starter: {
        javascript: `function insertionSort(items) {
  return items
}
`,
      },
      tests: [
        { args: [[7, 2, 9, 4, 3]], returns: [2, 3, 4, 7, 9] },
        { args: [[1, 2, 3]], returns: [1, 2, 3] },
        { args: [[]], returns: [] },
        { args: [[8]], returns: [8] },
        { args: [[5, 4, 3, 2, 1]], returns: [1, 2, 3, 4, 5] },
        { args: [[4, 1, 4, 1]], returns: [1, 1, 4, 4] },
      ],
      hints: ['Save the card before you start shifting.', 'Check j >= 0 before reading items[j].', 'Put the card down at j + 1.'],
      solutions: [
        {
          title: 'Slide each card into place',
          code: {
            javascript: `function insertionSort(items) {
  for (let i = 1; i < items.length; i++) {
    const card = items[i]
    let j = i - 1
    while (j >= 0 && items[j] > card) {
      items[j + 1] = items[j]
      j = j - 1
    }
    items[j + 1] = card
  }
  return items
}
`,
          },
          explanation:
            'Before each round, positions 0 to i − 1 are in order. The card slides left past every bigger item, each of which shifts one place right, and is put down in the gap after the first item that is not bigger. Then positions 0 to i are in order.',
          complexity: { time: 'O(n²) in the worst case, O(n) when already sorted.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'insertion-sort-count-shifts',
      title: 'How far out of order?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countShifts',
      prompt: [
        'Write a function `countShifts(items)` that returns how many shifts insertion sort makes to sort the array.',
        'Sort a copy, so that the array you are given is left as it was.',
      ],
      examples: [
        { input: 'countShifts([7, 2, 9, 4, 3])', output: '6' },
        { input: 'countShifts([1, 2, 3])', output: '0' },
      ],
      constraints: ['Do not change the array you are given.', 'Putting the card down is not a shift.'],
      starter: {
        javascript: `function countShifts(items) {
  const copy = [...items]
  let shifts = 0
  return shifts
}
`,
      },
      tests: [
        { args: [[7, 2, 9, 4, 3]], returns: 6 },
        { args: [[1, 2, 3]], returns: 0 },
        { args: [[3, 2, 1]], returns: 3 },
        { args: [[1, 2, 4, 3]], returns: 1 },
        { args: [[]], returns: 0 },
        { args: [[2, 2, 2]], returns: 0 },
      ],
      hints: ['Count inside the while loop, where an item is shifted right.'],
      solutions: [
        {
          title: 'Sort a copy and count',
          code: {
            javascript: `function countShifts(items) {
  const copy = [...items]
  let shifts = 0
  for (let i = 1; i < copy.length; i++) {
    const card = copy[i]
    let j = i - 1
    while (j >= 0 && copy[j] > card) {
      copy[j + 1] = copy[j]
      shifts = shifts + 1
      j = j - 1
    }
    copy[j + 1] = card
  }
  return shifts
}
`,
          },
          explanation:
            'Each shift moves one bigger item past the card, which fixes exactly one pair that was the wrong way round. So the count measures how far from sorted the array was: 0 for a sorted array, n(n − 1)/2 for a descending one.',
          complexity: { time: 'O(n²) in the worst case.', space: 'O(n) for the copy.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'insertion-sort',
    input: { numbers: [7, 2, 9, 4, 3] },
    intro: 'Sorting [7, 2, 9, 4, 3]. Watch each card being picked up, the bigger items shifting right, and the card going down into the gap.',
  },

  experiment: {
    visualizer: 'insertion-sort',
    intro: 'Choose an array, or make one of a chosen size and arrangement, and watch how far each card has to slide.',
    tasks: [
      'Make an already sorted array of 8 items. How many comparisons and writes does it take?',
      'Make a nearly sorted array of 8 items. How do its counts compare with the sorted one?',
      'Make a reversed array of 8 items. Do the comparisons reach n(n − 1)/2?',
      'Put the smallest value at the end of a sorted array. How many shifts does it cost? Compare with bubble sort.',
      'Sort an array with many duplicates. Do the equal values keep their order?',
    ],
  },

  quiz: [
    {
      id: 'insertion-sort-quiz-step',
      type: 'output',
      question: 'Positions 0 to 2 are in order. This program inserts the card at position 3. What does it print?',
      code: {
        javascript: `const items = [2, 6, 9, 5, 1]
const card = items[3]
let j = 2

while (j >= 0 && items[j] > card) {
  items[j + 1] = items[j]
  j = j - 1
}
items[j + 1] = card

console.log(items)
`,
      },
      answer: ['[2, 5, 6, 9, 1]'],
      why: '9 and 6 are bigger than 5, so each shifts one place right. 2 is not, so 5 goes into the gap at position 1. Position 4 is not touched.',
    },
    {
      id: 'insertion-sort-quiz-best',
      type: 'choice',
      question: 'Which arrangement of 1,000 values does insertion sort handle with the fewest comparisons?',
      options: [
        { text: 'Already in ascending order', correct: true, why: 'Every card stops at its first comparison: 999 comparisons in all.' },
        { text: 'In descending order', why: 'That is the worst case: every card slides to the front, 499,500 comparisons.' },
        { text: 'In random order', why: 'Each card slides about halfway back: around 250,000 comparisons.' },
        { text: 'It makes the same number for every arrangement.', why: 'That is selection sort. Insertion sort’s work depends on how far each card slides.' },
      ],
    },
    {
      id: 'insertion-sort-quiz-place',
      type: 'bug',
      question: 'This should insert 4 and print [2, 4, 7]. It prints [4, 7, 7]. Which line is wrong?',
      code: {
        javascript: `const items = [2, 7, 4]
const card = items[2]
let j = 1

while (j >= 0 && items[j] > card) {
  items[j + 1] = items[j]
  j = j - 1
}
items[j] = card

console.log(items)
`,
      },
      line: 9,
      fixed: {
        javascript: `const items = [2, 7, 4]
const card = items[2]
let j = 1

while (j >= 0 && items[j] > card) {
  items[j + 1] = items[j]
  j = j - 1
}
items[j + 1] = card

console.log(items)
`,
      },
      fixedPrints: ['[2, 4, 7]'],
      why: 'The loop stops with j at 0, the 2, which is not bigger. The gap is just after it, at j + 1. Writing to items[j] overwrites the 2.',
    },
    {
      id: 'insertion-sort-quiz-blank',
      type: 'blank',
      question: 'Fill in the blank so that the card slides past bigger items only, which keeps the sort stable.',
      code: {
        javascript: `const items = [5, 3, 8, 1]

for (let i = 1; i < items.length; i++) {
  const card = items[i]
  let j = i - 1
  while (j >= 0 && items[j] ___ card) {
    items[j + 1] = items[j]
    j = j - 1
  }
  items[j + 1] = card
}

console.log(items)
`,
      },
      answers: ['>'],
      prints: ['[1, 3, 5, 8]'],
      why: 'Items strictly bigger than the card must move right. With `>=` the card would also slide past equal items, which wastes shifts and swaps equal items round.',
    },
    {
      id: 'insertion-sort-quiz-adaptive',
      type: 'choice',
      question: 'Which of the three simple sorts is adaptive in the strongest sense: its work shrinks smoothly the closer the array is to sorted?',
      options: [
        { text: 'Insertion sort', correct: true, why: 'Its shifts equal the number of pairs out of order, so a little disorder costs a little work.' },
        { text: 'Selection sort', why: 'It always makes n(n − 1)/2 comparisons. It is not adaptive at all.' },
        { text: 'Bubble sort', why: 'Its early stop helps only when the array is fully sorted. One small value near the end still costs a pass per position.' },
      ],
    },
    {
      id: 'insertion-sort-quiz-order',
      type: 'order',
      question: 'Put one round of insertion sort in order.',
      steps: [
        'Pick up the card at position i and keep it in a variable.',
        'Compare it with the item just before the gap.',
        'If that item is bigger, shift it one place right, and compare again.',
        'When the item before the gap is not bigger, or the front is reached, stop.',
        'Put the card down in the gap.',
      ],
      why: 'The card must be saved before the first shift overwrites its place, and it can only be put down once its gap has been found.',
    },
  ],

  takeaways: [
    'Insertion sort takes each item in turn and slides it back into place among the items before it, which are already in order.',
    'Its shifts equal the number of pairs that are the wrong way round: n − 1 comparisons when sorted, n(n − 1)/2 when descending.',
    'It is adaptive: nearly sorted arrays cost little more than n.',
    'It is stable and in place, with O(1) extra memory.',
    'Real sorts use it for short pieces of an array, where it beats cleverer methods.',
  ],

  related: [
    { lesson: 'merge-sort', why: 'A sort that stays fast on jumbled arrays of any size.' },
    { lesson: 'bubble-sort', why: 'Another simple sort, with the same worst case and less talent for nearly sorted data.' },
    { lesson: 'array-insert-and-delete', why: 'Inserting into an array, and the shifting it costs.' },
  ],
}
