// Lesson 1 of "Sorting". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'bubble-sort',
  module: 'sorting',
  title: 'Bubble sort: neighbours swapping',
  summary:
    'Bubble sort walks along the array swapping neighbours that are the wrong way round; after each walk, the largest value left has moved to the end.',

  terms: [
    {
      term: 'ascending',
      meaning: 'In order from smallest to largest. A sorted array in these lessons is in ascending order.',
    },
    {
      term: 'descending',
      meaning: 'In order from largest to smallest, such as a leaderboard with the top score first.',
    },
    {
      term: 'bubble sort',
      meaning: 'Sorting by walking along the array again and again, swapping any two neighbours that are the wrong way round, until a whole walk needs no swaps.',
    },
  ],

  intro: [
    'Binary search showed what a sorted array is worth: a million elements searched in twenty looks. But data rarely arrives sorted. Scores come in as games finish, files are saved whenever someone saves them. Something has to put them in order, and that job is called sorting.',
    'This module teaches several ways to sort, each with its own idea and its own cost. The first is the easiest to picture: look at two neighbours, and if they are the wrong way round, swap them. Do that enough times and the whole array ends up in order.',
  ],

  why: [
    'Sorting is everywhere: a leaderboard shows the highest score first, a file list can be sorted by date, a shop sorts products by price. Sorted data is also what makes fast searching possible, as the last lesson showed.',
    'Bubble sort itself is hardly ever used in real programs, because there are much faster methods. It is taught first because it is the clearest picture of what sorting by comparing and swapping means, and because counting its work shows exactly why the faster methods were worth inventing.',
  ],

  analogy: [
    'A class lines up for a photo, and the teacher wants them in height order, shortest on the left. She walks along the line from the left. At each pair of neighbours she asks one question: is the one on the left taller? If so, they swap places. Then she moves one step right and asks again.',
    'When she reaches the end, something useful has happened. The tallest pupil was swapped rightwards at every step from wherever they stood, so they are now at the right-hand end, exactly where they belong. They will never need to move again.',
    'So she walks again, stopping one place earlier, and the second tallest ends up second from the end. Walk after walk, the tall ones rise to the right like bubbles rising in a fizzy drink. When she gets through a whole walk without asking anyone to swap, the line is in order.',
  ],

  beginner: [
    'First, two words for the direction of an order. Smallest first is **ascending** order, like `[2, 4, 7, 9]`. Largest first is **descending** order, like a leaderboard: `[9, 7, 4, 2]`. Every sort in this module puts things in ascending order unless it says otherwise; that is what “sorted” has meant since the lesson on linear search.',
    '**Bubble sort** walks along the array comparing each pair of neighbours, positions 0 and 1, then 1 and 2, and so on. Whenever the left one is bigger, the two swap. One walk from the start to the end is called a pass. Here is the first pass over `[5, 1, 4, 2, 8]`:',
    {
      type: 'table',
      head: ['Compare', 'Wrong way round?', 'Array afterwards'],
      rows: [
        ['5 and 1', 'yes: swap', '[1, 5, 4, 2, 8]'],
        ['5 and 4', 'yes: swap', '[1, 4, 5, 2, 8]'],
        ['5 and 2', 'yes: swap', '[1, 4, 2, 5, 8]'],
        ['5 and 8', 'no: keep', '[1, 4, 2, 5, 8]'],
      ],
      caption: 'The first pass of bubble sort over [5, 1, 4, 2, 8]',
    },
    'The largest value, 8, is now at the end, and it is in its final place: nothing bigger can ever come after it. So the next pass can stop one position earlier. After the second pass the second largest is in place, and so on. An array of n elements needs at most n − 1 passes.',
    {
      type: 'code',
      code: {
        javascript: `const items = [5, 1, 4, 2, 8]

for (let end = items.length - 1; end > 0; end--) {
  let swapped = false
  for (let i = 0; i < end; i++) {
    if (items[i] > items[i + 1]) {
      const held = items[i]
      items[i] = items[i + 1]
      items[i + 1] = held
      swapped = true
    }
  }
  if (!swapped) {
    break
  }
}

console.log(items)
`,
      },
      caption: 'Prints [1, 2, 4, 5, 8].',
    },
    'The outer loop counts down `end`, the last position the pass needs to reach. The inner loop compares each pair up to there. The swap needs `held`, a third variable, exactly as in the lesson on variables: without it, one of the two values would be lost.',
    'The `swapped` flag is a shortcut. If a whole pass makes no swaps, every pair of neighbours is already in order, so the whole array is sorted and the loop can stop early. On an array that is already sorted, bubble sort then finishes after one pass.',
  ],

  technical: [
    'Count the comparisons. The first pass compares n − 1 pairs, the second n − 2, and so on down to 1. In the worst case, an array in descending order, every pass runs and every comparison leads to a swap: (n − 1) + (n − 2) + … + 1 = n(n − 1)/2 comparisons and as many swaps. That is about n²/2, so bubble sort is O(n²) in the worst case.',
    {
      type: 'table',
      head: ['Elements, arranged', 'Comparisons', 'Swaps'],
      rows: [
        ['8, already sorted', '7', '0'],
        ['8, descending', '28', '28'],
        ['100, descending', '4,950', '4,950'],
        ['1,000, descending', '499,500', '499,500'],
      ],
      caption: 'Work bubble sort does, with the early stop',
    },
    'On average, for elements in random order, it is still about n²/2 comparisons: O(n²). The best case is an array that is already sorted: one pass of n − 1 comparisons and no swaps, O(n), but only thanks to the early stop. Without the `swapped` flag, bubble sort always makes all n(n − 1)/2 comparisons.',
    'Bubble sort works in place: it rearranges the array it is given and needs only a few variables, O(1) extra memory. It also never swaps two equal values, because the test is `>` and not `>=`, so values that are equal stay in the order they started in. That matters when the things being sorted are more than plain numbers, as a later lesson shows.',
  ],

  figures: [
    {
      figure: 'bubble-pass',
      caption:
        'The first pass over [5, 1, 4, 2, 8], one comparison per row. The 5 is swapped rightwards three times, then stops at 8; the 8, the largest, ends the pass in its final place.',
    },
  ],

  walkthrough: {
    intro: 'Sorting scores for a leaderboard: descending, so the comparison is turned round. Counters show the work.',
    code: {
      javascript: `const scores = [70, 95, 80, 60]
let comparisons = 0
let swaps = 0

for (let end = scores.length - 1; end > 0; end--) {
  for (let i = 0; i < end; i++) {
    comparisons = comparisons + 1
    if (scores[i] < scores[i + 1]) {
      const held = scores[i]
      scores[i] = scores[i + 1]
      scores[i + 1] = held
      swaps = swaps + 1
    }
  }
}

console.log(scores)
console.log(comparisons)
console.log(swaps)
`,
    },
    steps: [
      { lines: [1], text: 'Four scores, in the order the games finished.' },
      { lines: [2, 3], text: 'Two counters, so that the work can be seen afterwards.' },
      { lines: [5], text: 'Each pass goes up to `end`, which starts at the last position, 3, and moves one place left after every pass.' },
      { lines: [6, 7], text: 'Compare each pair of neighbours up to `end`, counting every comparison.' },
      {
        lines: [8],
        text: 'For descending order the test is turned round: swap when the left score is smaller, so bigger scores move left.',
      },
      { lines: [9, 12], text: 'The swap, through `held`, and one more swap counted.' },
      { lines: [13, 15], text: 'The end of the comparison, the inner loop and the outer loop. This version has no early stop.' },
      { lines: [17], text: 'The scores, largest first: [95, 80, 70, 60].' },
      { lines: [18, 19], text: 'Three passes made 3 + 2 + 1 = 6 comparisons. Only 2 of them needed a swap.' },
    ],
    output: ['[95, 80, 70, 60]', '6', '2'],
  },

  complexity: {
    time: {
      summary: 'Up to n − 1 passes of up to n − 1 comparisons: about n²/2 in all.',
      best: 'Already sorted: one pass of n − 1 comparisons finds no swaps, and the early stop ends it.',
      average: 'Elements in random order still need about n²/2 comparisons, and about half as many swaps.',
      worst: 'In descending order, every pass runs and every comparison swaps: n(n − 1)/2 of each.',
      growth: { best: 'linear', average: 'quadratic', worst: 'quadratic' },
      why: [
        'Each pass puts only one more value in its final place, so up to n − 1 passes are needed.',
        'The passes compare n − 1, n − 2, … down to 1 pairs: n(n − 1)/2 in all, which grows with n².',
        'The early stop helps only when the array is already in order, or very close to it.',
      ],
    },
    space: {
      summary: 'A few variables: the array is sorted where it is.',
      growth: 'constant',
      why: ['Swapping needs one held value. No second array is ever made, however long the array is.'],
    },
  },

  prosCons: {
    pros: [
      'It is easy to understand, to picture and to write correctly.',
      'It sorts in place, with O(1) extra memory.',
      'With the early stop it notices an array that is already sorted after one pass.',
      'Equal values never swap, so they keep the order they started in.',
    ],
    cons: [
      'It is O(n²) on average: a hundred thousand elements need about five billion comparisons.',
      'It moves values only one place per swap, so a small value near the end takes a whole pass per step to reach the front.',
      'Other simple sorts do the same job with fewer swaps.',
    ],
  },

  mistakes: [
    {
      title: 'Swapping without a held value',
      text: 'Writing `items[i] = items[i + 1]` and then `items[i + 1] = items[i]` does not swap. The first line has already overwritten `items[i]`, so both places end up with the same value and the other one is lost.',
      wrong: {
        javascript: `const items = [5, 1]
items[0] = items[1]
items[1] = items[0]
console.log(items)
`,
      },
      right: {
        javascript: `const items = [5, 1]
const held = items[0]
items[0] = items[1]
items[1] = held
console.log(items)
`,
      },
    },
    {
      title: 'Comparing past the end',
      text: 'If the inner loop runs `i` up to `items.length - 1` inclusive, the last comparison is with `items[items.length]`, which does not exist. In JavaScript that is `undefined`, the comparison is quietly false, and nothing crashes, so the mistake hides. Stop the inner loop while `i` is less than `end`.',
      wrong: {
        javascript: `const items = [3, 1, 2]
let comparisons = 0
for (let i = 0; i <= items.length - 1; i++) {
  comparisons = comparisons + 1
  if (items[i] > items[i + 1]) {
    const held = items[i]
    items[i] = items[i + 1]
    items[i + 1] = held
  }
}
console.log(comparisons)
`,
      },
      right: {
        javascript: `const items = [3, 1, 2]
let comparisons = 0
for (let i = 0; i < items.length - 1; i++) {
  comparisons = comparisons + 1
  if (items[i] > items[i + 1]) {
    const held = items[i]
    items[i] = items[i + 1]
    items[i + 1] = held
  }
}
console.log(comparisons)
`,
      },
    },
    {
      title: 'Swapping equal values',
      text: 'Testing `>=` instead of `>` swaps neighbours that are equal. The numbers end up in the same order, so the result looks right, but every one of those swaps is wasted work, and things that are equal in value but different in other ways, such as two players with the same score, change places for no reason.',
    },
  ],

  applications: [
    { title: 'Checking that data is in order', text: 'One pass of bubble sort with no swaps proves an array is sorted. The same single pass is a cheap way to check data that should already be in order, such as a list of dates.' },
    { title: 'A yardstick for faster sorts', text: 'Because it is so easy to get right, a simple sort is often used to check a faster, trickier one: both sort the same random arrays, and their results must match.' },
    { title: 'Learning to count work', text: 'Bubble sort’s counts, n(n − 1)/2 comparisons on a descending array, are the classic first example of quadratic work, the reason computer scientists look for better methods.' },
  ],

  interview: [
    {
      id: 'bubble-sort-largest',
      level: 'beginner',
      type: 'concept',
      question: 'Why is the largest value always at the end after the first pass of bubble sort?',
      expects:
        'Once the pass reaches the largest value, it is bigger than each neighbour to its right, so it is swapped one place right at every comparison until the end. Nothing can overtake it. The candidate may add that this is why each pass can stop one place earlier.',
      approach: 'Follow the largest value from the moment the pass first reaches it.',
      steps: [
        'Before the pass reaches the largest value, it may not move at all.',
        'When the pass compares it with its right-hand neighbour, it is bigger, so they swap and it moves one place right.',
        'The next comparison is the largest value again with its new neighbour: another swap.',
        'This repeats until it reaches the last position.',
        'So after pass one the largest is last; after pass two the second largest is second to last, and so on.',
      ],
      why: 'The largest value wins every comparison it takes part in, and in bubble sort it takes part in every comparison from where it starts to the end.',
      alternatives: [],
      hints: ['What happens to the largest value each time it is compared?', 'Can any value move past it?'],
      followUps: ['What about the smallest value: where can it be after one pass?', 'Why can pass k stop at position n − k?'],
    },
    {
      id: 'bubble-sort-descending',
      level: 'beginner',
      type: 'coding',
      question: 'Write bubble sort that sorts an array of numbers into descending order, with the early stop.',
      expects:
        'The same two loops with the comparison turned round, `items[i] < items[i + 1]`, and a flag that stops when a pass makes no swaps. O(n²) time in the worst case, O(n) when already in descending order, O(1) space.',
      approach: 'Only the question asked of each pair changes: which of the two should come first?',
      steps: [
        'For descending order the bigger value should be on the left.',
        'So swap when the left value is smaller than the right one.',
        'Everything else, the passes, the shrinking end and the early stop, stays the same.',
      ],
      code: {
        javascript: `function sortDescending(items) {
  for (let end = items.length - 1; end > 0; end--) {
    let swapped = false
    for (let i = 0; i < end; i++) {
      if (items[i] < items[i + 1]) {
        const held = items[i]
        items[i] = items[i + 1]
        items[i + 1] = held
        swapped = true
      }
    }
    if (!swapped) {
      break
    }
  }
  return items
}

console.log(sortDescending([70, 95, 80, 60]))
`,
      },
      why: 'Each pass now carries the smallest remaining value to the end, which is where it belongs in descending order.',
      complexity: { time: 'O(n²) in the worst case, O(n) in the best.', space: 'O(1).' },
      alternatives: ['Sort into ascending order and then reverse the array: two steps, the same O(n²).'],
      hints: ['Which comparison decides a swap?', 'What should be on the left in descending order?'],
      followUps: ['Can one function sort either way?', 'What does each pass carry to the end now?'],
      run: {
        kind: 'function',
        functionName: 'sortDescending',
        starter: {
          javascript: `function sortDescending(items) {
  // Sort the numbers from largest to smallest with bubble sort, then return the array.
  return items
}
`,
        },
        tests: [
          { args: [[70, 95, 80, 60]], returns: [95, 80, 70, 60] },
          { args: [[]], returns: [] },
          { args: [[1]], returns: [1] },
          { args: [[1, 2, 3]], returns: [3, 2, 1] },
          { args: [[4, 4, 1, 4]], returns: [4, 4, 4, 1] },
          { args: [[-1, -5, 0]], returns: [0, -1, -5] },
        ],
      },
    },
    {
      id: 'bubble-sort-count',
      level: 'beginner',
      type: 'output',
      question: 'How many comparisons and how many swaps does bubble sort make on [5, 4, 3, 2, 1]?',
      snippet: {
        javascript: `const items = [5, 4, 3, 2, 1]
let comparisons = 0
let swaps = 0

for (let end = items.length - 1; end > 0; end--) {
  for (let i = 0; i < end; i++) {
    comparisons = comparisons + 1
    if (items[i] > items[i + 1]) {
      const held = items[i]
      items[i] = items[i + 1]
      items[i + 1] = held
      swaps = swaps + 1
    }
  }
}

console.log(comparisons)
console.log(swaps)
`,
      },
      expects: 'Ten of each: 4 + 3 + 2 + 1 = 10 comparisons, and in descending order every one of them swaps. That is n(n − 1)/2 with n = 5.',
      approach: 'Count the comparisons pass by pass, then ask how many lead to a swap.',
      steps: ['Pass 1 compares 4 pairs, pass 2 compares 3, pass 3 compares 2, pass 4 compares 1.', '4 + 3 + 2 + 1 = 10 comparisons.', 'In descending order every pair compared is the wrong way round, so every comparison swaps: 10 swaps.', 'It prints 10, then 10.'],
      why: 'An array in descending order is the worst case: no comparison is ever wasted on a pair that is already in order.',
      alternatives: ['The formula n(n − 1)/2 gives 5 × 4 / 2 = 10 directly.'],
      hints: ['How many pairs does each pass compare?', 'Is any pair already the right way round?'],
      followUps: ['How many comparisons on [1, 2, 3, 4, 5] with the early stop?', 'How many for 1,000 elements in descending order?'],
    },
  ],

  exercises: [
    {
      id: 'bubble-sort-write-it',
      title: 'Write bubble sort',
      level: 'beginner',
      kind: 'function',
      functionName: 'bubbleSort',
      prompt: [
        'Write a function `bubbleSort(items)` that sorts an array of numbers into ascending order by bubble sort, and returns it.',
        'Stop early when a pass makes no swaps.',
      ],
      examples: [
        { input: 'bubbleSort([5, 1, 4, 2, 8])', output: '[1, 2, 4, 5, 8]' },
        { input: 'bubbleSort([3, 3, 1])', output: '[1, 3, 3]' },
      ],
      constraints: ['Sort the array you are given and return it.', 'Do not use the built-in sort method.'],
      starter: {
        javascript: `function bubbleSort(items) {
  return items
}
`,
      },
      tests: [
        { args: [[5, 1, 4, 2, 8]], returns: [1, 2, 4, 5, 8] },
        { args: [[3, 3, 1]], returns: [1, 3, 3] },
        { args: [[]], returns: [] },
        { args: [[7]], returns: [7] },
        { args: [[1, 2, 3, 4]], returns: [1, 2, 3, 4] },
        { args: [[9, 7, 5, 3, 1]], returns: [1, 3, 5, 7, 9] },
        { args: [[-2, 10, 0, -8]], returns: [-8, -2, 0, 10] },
      ],
      hints: ['An outer loop for the passes, an inner loop for the pairs.', 'Swap through a held value.', 'Reset a swapped flag at the start of every pass.'],
      solutions: [
        {
          title: 'Passes with an early stop',
          code: {
            javascript: `function bubbleSort(items) {
  for (let end = items.length - 1; end > 0; end--) {
    let swapped = false
    for (let i = 0; i < end; i++) {
      if (items[i] > items[i + 1]) {
        const held = items[i]
        items[i] = items[i + 1]
        items[i + 1] = held
        swapped = true
      }
    }
    if (!swapped) {
      break
    }
  }
  return items
}
`,
          },
          explanation:
            'Each pass carries the largest value not yet in place to position `end`, so `end` moves one place left after each pass. A pass with no swaps means every neighbour is in order, so the loop stops. Empty and one-element arrays never enter the inner loop.',
          complexity: { time: 'O(n²) in the worst case, O(n) when already sorted.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'bubble-sort-count-swaps',
      title: 'How much shuffling?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countSwaps',
      prompt: [
        'Write a function `countSwaps(items)` that returns how many swaps bubble sort makes to sort the array into ascending order.',
        'Do it by running bubble sort on a copy and counting, so that the array you were given is left as it was.',
      ],
      examples: [
        { input: 'countSwaps([5, 1, 4, 2, 8])', output: '4' },
        { input: 'countSwaps([1, 2, 3])', output: '0' },
      ],
      constraints: ['Do not change the array you are given.', 'Equal values never swap.'],
      starter: {
        javascript: `function countSwaps(items) {
  const copy = [...items]
  let swaps = 0
  return swaps
}
`,
      },
      tests: [
        { args: [[5, 1, 4, 2, 8]], returns: 4 },
        { args: [[1, 2, 3]], returns: 0 },
        { args: [[3, 2, 1]], returns: 3 },
        { args: [[2, 2, 1]], returns: 2 },
        { args: [[]], returns: 0 },
        { args: [[4, 3, 2, 1]], returns: 6 },
      ],
      hints: ['`[...items]` makes a copy you can rearrange freely.', 'Add one to the count inside the swap.'],
      solutions: [
        {
          title: 'Run it and count',
          code: {
            javascript: `function countSwaps(items) {
  const copy = [...items]
  let swaps = 0
  for (let end = copy.length - 1; end > 0; end--) {
    for (let i = 0; i < end; i++) {
      if (copy[i] > copy[i + 1]) {
        const held = copy[i]
        copy[i] = copy[i + 1]
        copy[i + 1] = held
        swaps = swaps + 1
      }
    }
  }
  return swaps
}
`,
          },
          explanation:
            'Sorting the copy leaves the original untouched. Each swap fixes exactly one pair of values that were the wrong way round, so the count is the number of such pairs in the original array: 4 for [5, 1, 4, 2, 8], namely 5 and 1, 5 and 4, 5 and 2, and 4 and 2.',
          complexity: { time: 'O(n²).', space: 'O(n) for the copy.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bubble-sort',
    input: { numbers: [5, 1, 4, 2, 8] },
    intro: 'Sorting [5, 1, 4, 2, 8]. Watch each pair of neighbours being compared, the swaps, and the largest values settling at the end, pass by pass.',
  },

  experiment: {
    visualizer: 'bubble-sort',
    intro: 'Choose an array, or make one of a chosen size and arrangement. The counts of comparisons and swaps run beside the bars.',
    tasks: [
      'Sort an array that is already in ascending order. How many passes and comparisons does it take?',
      'Sort the same values in descending order. Do the counts match n(n − 1)/2?',
      'Make an array where only two neighbours are the wrong way round. How many passes does it need?',
      'Put the smallest value last and the rest in order. How many passes does it take to reach the front?',
      'Sort an array with repeated values. Do the equal values, labelled a and b, keep their order?',
    ],
  },

  quiz: [
    {
      id: 'bubble-sort-quiz-pass',
      type: 'output',
      question: 'This program runs one pass of bubble sort. What does it print?',
      code: {
        javascript: `const items = [4, 2, 5, 1]

for (let i = 0; i < items.length - 1; i++) {
  if (items[i] > items[i + 1]) {
    const held = items[i]
    items[i] = items[i + 1]
    items[i + 1] = held
  }
}

console.log(items)
`,
      },
      answer: ['[2, 4, 1, 5]'],
      why: '4 and 2 swap, giving [2, 4, 5, 1]. 4 and 5 stay. 5 and 1 swap, giving [2, 4, 1, 5]. The largest, 5, is at the end after one pass.',
    },
    {
      id: 'bubble-sort-quiz-count',
      type: 'choice',
      question: 'How many comparisons does bubble sort make on 6 elements in descending order?',
      options: [
        { text: '15', correct: true, why: '5 + 4 + 3 + 2 + 1 = 15, which is n(n − 1)/2 with n = 6.' },
        { text: '6', why: 'That is one per element. Each pass compares several pairs, and there are several passes.' },
        { text: '36', why: 'That is n². Each pass compares one pair fewer than the last, so it is about half that.' },
        { text: '5', why: 'That is just the first pass. Descending order needs all five passes.' },
      ],
    },
    {
      id: 'bubble-sort-quiz-swap',
      type: 'bug',
      question: 'This should swap the two values and print [1, 5]. It prints [1, 1]. Which line is wrong?',
      code: {
        javascript: `const items = [5, 1]
const held = items[0]
items[0] = items[1]
items[1] = items[0]
console.log(items)
`,
      },
      line: 4,
      fixed: {
        javascript: `const items = [5, 1]
const held = items[0]
items[0] = items[1]
items[1] = held
console.log(items)
`,
      },
      fixedPrints: ['[1, 5]'],
      why: 'By line 4, `items[0]` has already been overwritten with 1. The old value, 5, survives only in `held`, so that is what must go into `items[1]`.',
    },
    {
      id: 'bubble-sort-quiz-direction',
      type: 'blank',
      question: 'Fill in the comparison so that one pass carries the largest value to the end, for ascending order.',
      code: {
        javascript: `const items = [3, 9, 1]

for (let i = 0; i < items.length - 1; i++) {
  if (items[i] ___ items[i + 1]) {
    const held = items[i]
    items[i] = items[i + 1]
    items[i + 1] = held
  }
}

console.log(items)
`,
      },
      answers: ['>'],
      prints: ['[3, 1, 9]'],
      why: 'For ascending order, a pair is the wrong way round when the left value is bigger. Swapping those carries the biggest value rightwards to the end.',
    },
    {
      id: 'bubble-sort-quiz-best',
      type: 'choice',
      question: 'Bubble sort with the early stop is given an array that is already in ascending order. What happens?',
      options: [
        { text: 'One pass of n − 1 comparisons finds no swaps, and it stops.', correct: true, why: 'No pair is the wrong way round, so the swapped flag stays false and the loop ends after the first pass.' },
        { text: 'It makes all n(n − 1)/2 comparisons anyway.', why: 'That is what happens without the early stop. The swapped flag exists to avoid it.' },
        { text: 'It makes no comparisons at all.', why: 'It cannot know the array is sorted without comparing each pair of neighbours once.' },
      ],
    },
    {
      id: 'bubble-sort-quiz-order',
      type: 'order',
      question: 'Put the parts of one pass of bubble sort in order.',
      steps: [
        'Set the swapped flag to false.',
        'Compare the values at positions 0 and 1.',
        'Swap them if the left one is bigger.',
        'Move one position right and repeat, up to the end of the unsorted part.',
        'If nothing was swapped, the array is sorted: stop.',
      ],
      why: 'The flag must be reset before the comparisons begin, and it can only be checked once the whole pass is over.',
    },
  ],

  takeaways: [
    'Ascending order is smallest first; descending is largest first. Sorted means ascending unless said otherwise.',
    'Bubble sort compares neighbours and swaps them when they are the wrong way round; each pass moves the largest remaining value to the end.',
    'It makes up to n(n − 1)/2 comparisons and swaps: O(n²) on average and in the worst case.',
    'With the early stop, an array that is already sorted takes one pass: O(n).',
    'It sorts in place, needs O(1) extra memory, and never swaps equal values.',
  ],

  related: [
    { lesson: 'selection-sort', why: 'A sort that makes as many comparisons but far fewer swaps.' },
    { lesson: 'binary-search', why: 'Why sorted data is worth the work of sorting.' },
    { lesson: 'variables-and-values', why: 'Where swapping through a held value was first shown.' },
  ],
}
