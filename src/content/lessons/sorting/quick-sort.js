// Lesson 5 of "Sorting". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'quick-sort',
  module: 'sorting',
  title: 'Quick sort: pivot and partition',
  summary:
    'Quick sort picks one item, moves the smaller items before it and the rest after it, then sorts each side the same way: usually very fast, and slow only when the chosen items are unlucky.',

  terms: [
    {
      term: 'pivot',
      meaning: 'The item quick sort chooses to divide the others by: smaller items go before it, the rest after it.',
    },
    {
      term: 'partition',
      meaning: 'To rearrange part of an array so that the items smaller than the pivot come first, then the pivot, then everything else.',
    },
    {
      term: 'quick sort',
      meaning: 'Sorting by partitioning the array around a pivot, which puts the pivot in its final place, then sorting the part before it and the part after it the same way.',
    },
  ],

  intro: [
    'Merge sort is divide and conquer with the hard work at the end: split without thinking, then merge carefully. This lesson’s sort turns that round. It does the careful work first, arranging the array so that everything on the left is smaller than everything on the right. After that, the two sides never need to be combined: sort each side, and the whole array is sorted.',
    'The result is quick sort, the method behind many of the fastest sorts in real use. It needs no second array, and on most data it beats merge sort. But it has a weak spot, and seeing exactly where that weak spot comes from is as useful as the sort itself.',
  ],

  why: [
    'Merge sort needs extra memory as large as the array. For a big array of numbers that can matter, and quick sort sorts in place, rearranging the array where it is.',
    'Quick sort is fast in practice, so it has been the standard sort in many libraries for decades: the standard sort function of the C language is even named after it, qsort, and Java sorts arrays of plain numbers with a version of it today. Its one danger, slowing to n² on unlucky data, is the classic example of why the worst case of an algorithm must be understood and not just hoped away.',
  ],

  analogy: [
    'A teacher wants a class lined up by height. She picks one pupil, Sam, and says: everyone shorter than Sam, stand on his left; everyone else, on his right. The pupils on the left are not in order among themselves, and nor are those on the right. But Sam is now exactly where he belongs: everyone shorter is before him and nobody shorter is after him.',
    'Then she does the same with the group on the left: pick one pupil, shorter ones to their left, the rest to their right. And the same with the group on the right. Every round puts one more pupil in their final place and breaks the groups into smaller groups.',
    'When every group has one pupil or none, the line is in order. Nobody ever had to merge two lines together: the groups were already in the right order relative to each other.',
  ],

  beginner: [
    'Quick sort chooses one item, the **pivot**. The version here takes the last item of the part being sorted. Then it rearranges that part so that the items smaller than the pivot come first, then the pivot, then everything else. That rearranging is called a **partition**. When it is done, the pivot is in its final place.',
    'To partition, keep a boundary: every item before it is smaller than the pivot. It starts at the first position. Go through the items one by one, up to the pivot. When an item is smaller than the pivot, swap it to the boundary and move the boundary one place on. At the end, swap the pivot itself into the boundary.',
    {
      type: 'table',
      head: ['Looking at', 'Smaller than 5?', 'Array afterwards', 'Boundary'],
      rows: [
        ['7', 'no', '[7, 2, 9, 4, 3, 8, 5]', '0'],
        ['2', 'yes: swap to position 0', '[2, 7, 9, 4, 3, 8, 5]', '1'],
        ['9', 'no', '[2, 7, 9, 4, 3, 8, 5]', '1'],
        ['4', 'yes: swap to position 1', '[2, 4, 9, 7, 3, 8, 5]', '2'],
        ['3', 'yes: swap to position 2', '[2, 4, 3, 7, 9, 8, 5]', '3'],
        ['8', 'no', '[2, 4, 3, 7, 9, 8, 5]', '3'],
        ['the pivot', 'swap it into position 3', '[2, 4, 3, 5, 9, 8, 7]', '3'],
      ],
      caption: 'Partitioning [7, 2, 9, 4, 3, 8, 5] around the pivot 5',
    },
    '**Quick sort** partitions the array, then sorts the part before the pivot and the part after it in the same way. A part with one item, or none, is already sorted. Like merge sort, the function calls itself on smaller pieces:',
    {
      type: 'code',
      code: {
        javascript: `const items = [7, 2, 9, 4, 3, 8, 5]

function partition(low, high) {
  const pivot = items[high]
  let boundary = low
  for (let i = low; i < high; i++) {
    if (items[i] < pivot) {
      const held = items[i]
      items[i] = items[boundary]
      items[boundary] = held
      boundary = boundary + 1
    }
  }
  const held = items[high]
  items[high] = items[boundary]
  items[boundary] = held
  return boundary
}

function quickSort(low, high) {
  if (low >= high) {
    return
  }
  const place = partition(low, high)
  quickSort(low, place - 1)
  quickSort(place + 1, high)
}

quickSort(0, items.length - 1)
console.log(items)
`,
      },
      caption: 'Prints [2, 3, 4, 5, 7, 8, 9].',
    },
    '`partition` works on positions `low` to `high` and returns where the pivot ended up. `quickSort` then leaves that position alone, because the pivot is final, and calls itself on the two sides. When `low` is not less than `high`, the part has one item or none, and there is nothing to do.',
  ],

  technical: [
    'A partition of k items compares each of the other k − 1 with the pivot once. If every pivot lands near the middle, each part is about half the size of the one before, so there are about log₂ n levels, and each level compares about n items in all: about n × log₂ n comparisons, O(n log n). On data in random order this is what happens on average, and quick sort’s simple inner loop makes it very fast.',
    'The worst case comes when every pivot is the smallest or the largest item. Then one side is empty and the other has everything else, so the parts shrink by just one item each time: (n − 1) + (n − 2) + … + 1 = n(n − 1)/2 comparisons, O(n²). With the last item as the pivot, that happens on an array that is already sorted, or in descending order, which is exactly the kind of data that often turns up.',
    {
      type: 'table',
      head: ['8 elements, arranged', 'Comparisons', 'Swaps'],
      rows: [
        ['[38, 27, 43, 3, 9, 82, 10, 19]', '14', '13'],
        ['already sorted', '28', '35, every one an item swapped with itself'],
        ['descending', '28', '19'],
      ],
      caption: 'Counted by running quick sort with the last item as the pivot',
    },
    'The cure is a better choice of pivot. Taking the middle item, or an item at a random position, or the middle value of the first, middle and last items, makes the worst case very unlikely on real data. Many equal items are another danger for this version, because all of them land on the same side of the pivot; careful versions split equal items off separately.',
    'Quick sort works in place: no second array. But each call waits while the calls it made finish, and the calls nest about log₂ n deep on average and up to n deep in the worst case, so its extra memory is O(log n) on average. It is not stable: a swap to the boundary can jump an item over an equal one.',
  ],

  figures: [
    {
      figure: 'quick-partition',
      caption:
        'Partitioning [7, 2, 9, 4, 3, 8, 5] around the pivot 5. Afterwards the items smaller than 5 come first, the pivot is in its final place at position 3, and the rest come after it, still unsorted.',
    },
  ],

  walkthrough: {
    intro: 'One partition on its own: putting every exam mark below the pass mark first, with the pass mark between the two groups.',
    code: {
      javascript: `const marks = [72, 45, 88, 30, 64, 50]
const high = marks.length - 1
const pivot = marks[high]
let boundary = 0

for (let i = 0; i < high; i++) {
  if (marks[i] < pivot) {
    const held = marks[i]
    marks[i] = marks[boundary]
    marks[boundary] = held
    boundary = boundary + 1
  }
}
marks[high] = marks[boundary]
marks[boundary] = pivot

console.log(marks)
console.log(boundary)
`,
    },
    steps: [
      { lines: [1], text: 'Six marks; the last one, 50, is the pass mark and will be the pivot.' },
      { lines: [2, 3], text: 'The last position, 5, and the pivot taken from it.' },
      { lines: [4], text: 'The boundary starts at 0: nothing has been found smaller than 50 yet.' },
      { lines: [6, 7], text: 'Look at every mark before the pivot and ask whether it is below 50.' },
      { lines: [8, 11], text: '45 and 30 are below 50: each is swapped to the boundary, which moves on. 45 goes to position 0, then 30 to position 1.' },
      { lines: [12, 13], text: 'The end of the comparison and of the loop. The boundary has reached 2.' },
      { lines: [14, 15], text: 'Put the pivot into the boundary: the mark there, 88, goes to the last position, and 50 takes its place. The pivot is already safe in its own variable.' },
      { lines: [17, 18], text: 'Below 50 first, then 50 at position 2, then everything else: [45, 30, 50, 72, 64, 88].' },
    ],
    output: ['[45, 30, 50, 72, 64, 88]', '2'],
  },

  complexity: {
    time: {
      summary: 'About n × log₂ n when the pivots divide the parts evenly; n(n − 1)/2 when they keep landing at an end.',
      best: 'Every pivot lands in the middle of its part: about log₂ n levels of n comparisons each.',
      average: 'On data in random order the pivots divide reasonably well, and the total stays about n × log₂ n.',
      worst: 'Every pivot is the smallest or largest of its part, as on a sorted array with the last item as the pivot: n(n − 1)/2 comparisons.',
      growth: { best: 'linearithmic', average: 'linearithmic', worst: 'quadratic' },
      why: [
        'Partitioning a part of k items costs k − 1 comparisons.',
        'Even splits halve the parts, so there are about log₂ n levels of about n comparisons.',
        'Lopsided splits shrink the part by one item at a time, so there are n levels, and the work adds up to about n²/2.',
      ],
    },
    space: {
      summary: 'No second array, but the waiting calls: about log₂ n of them on average, up to n at worst.',
      growth: 'logarithmic',
      why: [
        'Partitioning swaps items where they are, with one held value.',
        'Each call waits until the calls it made have finished. Even splits nest about log₂ n calls deep; lopsided ones nest up to n deep.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Very fast on most data: about n × log₂ n comparisons, with a simple inner loop.',
      'It sorts in place, without merge sort’s second array.',
      'Each partition puts one item in its final place for good.',
      'A partition on its own is useful, for splitting items into two groups.',
    ],
    cons: [
      'Its worst case is O(n²), and a careless pivot choice hits it on data that is already sorted.',
      'It is not stable: equal items can change their order.',
      'Many equal items slow down the simple version.',
      'Getting the boundaries right takes care: an off-by-one mistake can make it call itself for ever.',
    ],
  },

  mistakes: [
    {
      title: 'Leaving the pivot at the end',
      text: 'The loop gathers the smaller items before the boundary, but the pivot is still in the last position until it is swapped into the boundary. Without that last swap, the position returned does not hold the pivot, and the two sides are wrong.',
      wrong: {
        javascript: `const items = [7, 2, 9, 4, 5]
const pivot = items[4]
let boundary = 0
for (let i = 0; i < 4; i++) {
  if (items[i] < pivot) {
    const held = items[i]
    items[i] = items[boundary]
    items[boundary] = held
    boundary = boundary + 1
  }
}
console.log(items)
`,
      },
      right: {
        javascript: `const items = [7, 2, 9, 4, 5]
const pivot = items[4]
let boundary = 0
for (let i = 0; i < 4; i++) {
  if (items[i] < pivot) {
    const held = items[i]
    items[i] = items[boundary]
    items[boundary] = held
    boundary = boundary + 1
  }
}
items[4] = items[boundary]
items[boundary] = pivot
console.log(items)
`,
      },
    },
    {
      title: 'Including the pivot in the next call',
      text: 'After a partition the pivot is final. Calling quick sort on `low` to `place` instead of `low` to `place - 1` hands it back in. If the pivot was the largest item, that part is exactly the same as before, so the function calls itself on the same part for ever.',
    },
    {
      title: 'Always taking the last item on data that may be sorted',
      text: 'Data that is already sorted, or nearly so, is common: yesterday’s list with a few changes. With the last item as the pivot, every partition on such data is lopsided and quick sort becomes quadratic. Take the middle item, or one at random, when the input could be in order.',
    },
  ],

  applications: [
    { title: 'Sorting numbers in place', text: 'Java sorts arrays of plain numbers with a version of quick sort that uses two pivots, because it is fast and needs no second array. Stability does not matter for plain numbers.' },
    { title: 'Splitting into two groups', text: 'A single partition separates items in one pass: messages marked urgent before the rest, or failing marks before passing ones, without sorting either group.' },
    { title: 'Finding the middle value', text: 'To find the median of a list without sorting all of it, partition once and continue only in the part that holds the middle position. On average the work grows only in step with n, less than a whole sort.' },
  ],

  interview: [
    {
      id: 'quick-sort-worst',
      level: 'intermediate',
      type: 'concept',
      question: 'When is quick sort slow, and how do real versions avoid it?',
      expects:
        'When the pivot is repeatedly the smallest or largest item of its part, the splits are lopsided, the parts shrink by one at a time and the work becomes n(n − 1)/2: O(n²). With the first or last item as the pivot, sorted or reversed input does this. Choosing the pivot at random, from the middle, or as the median of three items makes it very unlikely.',
      approach: 'Work out what a partition does to the size of the parts in the best and the worst case.',
      steps: [
        'A partition of k items costs k − 1 comparisons and splits the rest into two parts.',
        'If the pivot is the smallest or largest, one part is empty and the other has k − 1 items.',
        'Then the sizes go n, n − 1, n − 2, …, and the comparisons add up to about n²/2.',
        'A pivot from the end of an already sorted part is always its largest, so sorted input triggers this.',
        'A random or middle pivot divides sorted data evenly and makes bad splits rare on any data.',
      ],
      why: 'Quick sort’s speed depends entirely on balanced splits, and the pivot choice is what decides the balance.',
      alternatives: ['Some libraries watch how deep the calls go and switch to another sort with a guaranteed n log n if they go too deep.'],
      hints: ['What if the pivot is always the largest?', 'What does an already sorted array give you as the last item?'],
      followUps: ['What happens with many equal items?', 'How much extra memory does the worst case use?'],
    },
    {
      id: 'quick-sort-partition',
      level: 'intermediate',
      type: 'coding',
      question: 'Rearrange an array so that every number below a given limit comes before every other number, and return how many are below it. Write it as `splitBelow(items, limit)`; the tests call it through `splitCheck`, which looks at both groups.',
      expects:
        'One partition pass: a boundary starting at 0; for each item below the limit, swap it to the boundary and move the boundary on. Return the boundary. O(n) time, O(1) space. The order within each group does not matter.',
      approach: 'This is the partition step of quick sort, with the limit playing the part of the pivot.',
      steps: [
        'Keep a boundary: everything before it is below the limit.',
        'Go through every item once.',
        'When an item is below the limit, swap it to the boundary and move the boundary one place on.',
        'At the end, the boundary is the number of items below the limit.',
      ],
      code: {
        javascript: `function splitBelow(items, limit) {
  let boundary = 0
  for (let i = 0; i < items.length; i++) {
    if (items[i] < limit) {
      const held = items[i]
      items[i] = items[boundary]
      items[boundary] = held
      boundary = boundary + 1
    }
  }
  return boundary
}

// The tests call this: it runs splitBelow on a copy and gives back the count
// and both groups, each put in order, so any order within a group is accepted.
function splitCheck(items, limit) {
  const copy = items.slice()
  const count = splitBelow(copy, limit)
  const front = copy.slice(0, count).sort((a, b) => a - b)
  const back = copy.slice(count).sort((a, b) => a - b)
  return [count, front, back]
}

const marks = [72, 45, 88, 30, 64]
console.log(splitBelow(marks, 50))
console.log(marks)
`,
      },
      why: 'Every item before the boundary has been checked and is below the limit; every item between the boundary and i has been checked and is not. Each swap keeps both true.',
      complexity: { time: 'O(n): one look at each item.', space: 'O(1).' },
      alternatives: ['Build two new arrays, one for each group, and join them: simpler to read, and stable, but O(n) extra memory.'],
      hints: ['Which step of quick sort does this?', 'What should the boundary mean at every moment?'],
      followUps: ['Can you split into three groups: below, equal and above?', 'Does this keep the order within each group?'],
      run: {
        kind: 'function',
        functionName: 'splitCheck',
        starter: {
          javascript: `function splitBelow(items, limit) {
  // Move every number below limit to the front, and return how many there are.
  return 0
}

// The tests call this: it runs splitBelow on a copy and gives back the count
// and both groups, each put in order, so any order within a group is accepted.
function splitCheck(items, limit) {
  const copy = items.slice()
  const count = splitBelow(copy, limit)
  const front = copy.slice(0, count).sort((a, b) => a - b)
  const back = copy.slice(count).sort((a, b) => a - b)
  return [count, front, back]
}
`,
        },
        tests: [
          { args: [[72, 45, 88, 30, 64], 50], returns: [2, [30, 45], [64, 72, 88]] },
          { args: [[], 5], returns: [0, [], []] },
          { args: [[1, 2, 3], 10], returns: [3, [1, 2, 3], []] },
          { args: [[7, 8], 5], returns: [0, [], [7, 8]] },
          { args: [[5, 5, 4], 5], returns: [1, [4], [5, 5]] },
          { args: [[9, 1, 8, 2], 5], returns: [2, [1, 2], [8, 9]] },
        ],
      },
    },
    {
      id: 'quick-sort-trace',
      level: 'beginner',
      type: 'output',
      question: 'How many comparisons does this one partition make, and where does the pivot end up?',
      snippet: {
        javascript: `const items = [4, 8, 1, 9, 6]
const pivot = items[4]
let boundary = 0
let comparisons = 0

for (let i = 0; i < 4; i++) {
  comparisons = comparisons + 1
  if (items[i] < pivot) {
    const held = items[i]
    items[i] = items[boundary]
    items[boundary] = held
    boundary = boundary + 1
  }
}
items[4] = items[boundary]
items[boundary] = pivot

console.log(comparisons)
console.log(boundary)
`,
      },
      expects: 'Four comparisons, one for each item before the pivot. 4 and 1 are smaller than 6, so the boundary ends at 2 and the pivot goes to position 2. It prints 4, then 2.',
      approach: 'Count the items compared with the pivot, then the ones that are smaller.',
      steps: ['Every item before the pivot is compared once: 4 comparisons.', '4 is smaller: swapped to position 0 (itself); the boundary becomes 1.', '8 is not. 1 is smaller: swapped to position 1; the boundary becomes 2.', '9 is not. The pivot, 6, goes to position 2.', 'It prints 4, then 2.'],
      why: 'A partition of k items always makes k − 1 comparisons; where the pivot lands depends only on how many items are smaller than it.',
      alternatives: [],
      hints: ['How many items are compared with the pivot?', 'How many of them are smaller than 6?'],
      followUps: ['What would quick sort do next?', 'Which pivot would split these five items most evenly?'],
    },
  ],

  exercises: [
    {
      id: 'quick-sort-partition-it',
      title: 'Write the partition',
      level: 'intermediate',
      kind: 'function',
      functionName: 'partition',
      prompt: [
        'Write a function `partition(items, low, high)` that partitions positions `low` to `high` around the pivot `items[high]`, and returns the position where the pivot ends up.',
        'Items smaller than the pivot must end up before it, the rest after it.',
      ],
      examples: [
        { input: 'partition([7, 2, 9, 4, 3, 8, 5], 0, 6)', output: '3' },
        { input: 'partition([1, 2, 3], 0, 2)', output: '2' },
      ],
      constraints: ['Change only positions low to high.', 'Use the last item of the part as the pivot.'],
      starter: {
        javascript: `function partition(items, low, high) {
  return high
}
`,
      },
      tests: [
        { args: [[7, 2, 9, 4, 3, 8, 5], 0, 6], returns: 3 },
        { args: [[1, 2, 3], 0, 2], returns: 2 },
        { args: [[3, 2, 1], 0, 2], returns: 0 },
        { args: [[9, 9, 4, 6, 5, 9], 2, 4], returns: 3 },
        { args: [[5], 0, 0], returns: 0 },
      ],
      hints: ['Keep a boundary starting at low.', 'Swap each smaller item to the boundary and move it on.', 'Finally swap the pivot into the boundary and return it.'],
      solutions: [
        {
          title: 'A boundary and one pass',
          code: {
            javascript: `function partition(items, low, high) {
  const pivot = items[high]
  let boundary = low
  for (let i = low; i < high; i++) {
    if (items[i] < pivot) {
      const held = items[i]
      items[i] = items[boundary]
      items[boundary] = held
      boundary = boundary + 1
    }
  }
  items[high] = items[boundary]
  items[boundary] = pivot
  return boundary
}
`,
          },
          explanation:
            'Throughout the loop, every item from low up to the boundary is smaller than the pivot. When the loop ends, the boundary is the first position of the rest, which is exactly where the pivot belongs: swap it there and return the position.',
          complexity: { time: 'O(k) for a part of k items.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'quick-sort-write-it',
      title: 'Write quick sort',
      level: 'intermediate',
      kind: 'function',
      functionName: 'quickSort',
      prompt: [
        'Write a function `quickSort(items)` that sorts an array of numbers into ascending order by quick sort, and returns it.',
        'Write the partition and a function that sorts positions low to high inside it, or beside it.',
      ],
      examples: [{ input: 'quickSort([7, 2, 9, 4, 3, 8, 5])', output: '[2, 3, 4, 5, 7, 8, 9]' }],
      constraints: ['Do not use the built-in sort method.', 'Sort the array you are given and return it.'],
      starter: {
        javascript: `function quickSort(items) {
  return items
}
`,
      },
      tests: [
        { args: [[7, 2, 9, 4, 3, 8, 5]], returns: [2, 3, 4, 5, 7, 8, 9] },
        { args: [[]], returns: [] },
        { args: [[1]], returns: [1] },
        { args: [[1, 2, 3, 4, 5]], returns: [1, 2, 3, 4, 5] },
        { args: [[5, 4, 3, 2, 1]], returns: [1, 2, 3, 4, 5] },
        { args: [[3, 1, 3, 1, 3]], returns: [1, 1, 3, 3, 3] },
      ],
      hints: ['Write sortPart(low, high) inside quickSort.', 'Stop when low >= high.', 'After partitioning, sort low to place − 1 and place + 1 to high.'],
      solutions: [
        {
          title: 'Partition, then each side',
          code: {
            javascript: `function quickSort(items) {
  function partition(low, high) {
    const pivot = items[high]
    let boundary = low
    for (let i = low; i < high; i++) {
      if (items[i] < pivot) {
        const held = items[i]
        items[i] = items[boundary]
        items[boundary] = held
        boundary = boundary + 1
      }
    }
    items[high] = items[boundary]
    items[boundary] = pivot
    return boundary
  }

  function sortPart(low, high) {
    if (low >= high) {
      return
    }
    const place = partition(low, high)
    sortPart(low, place - 1)
    sortPart(place + 1, high)
  }

  sortPart(0, items.length - 1)
  return items
}
`,
          },
          explanation:
            'Each partition puts one pivot in its final place, with smaller items on its left and the rest on its right. Sorting each side the same way finishes the job, because nothing ever has to cross the pivot again. Parts of one item or none stop the calls.',
          complexity: { time: 'O(n log n) on average, O(n²) in the worst case.', space: 'O(log n) on average for the waiting calls.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'quick-sort',
    input: { numbers: [7, 2, 9, 4, 3, 8, 5] },
    intro: 'Sorting [7, 2, 9, 4, 3, 8, 5]. Watch the pivot, the boundary line, the smaller items swapped before it, and each pivot settling into its final place.',
  },

  experiment: {
    visualizer: 'quick-sort',
    intro: 'Choose an array, or make one of a chosen size and arrangement, and watch how evenly each pivot divides its part.',
    tasks: [
      'Make a random array of 8 items. How many comparisons does it take? Merge sort’s figure is a little under 24.',
      'Make an already sorted array of 8 items. How many comparisons now, and why are so many swaps an item swapped with itself?',
      'Make a reversed array. Is it as bad as the sorted one?',
      'Find an array of 7 items where every pivot lands exactly in the middle of its part. How many comparisons does it take?',
      'Sort an array with repeated values. Do equal values keep their order?',
    ],
  },

  quiz: [
    {
      id: 'quick-sort-quiz-partition',
      type: 'output',
      question: 'This program partitions an array around its last item. What does it print?',
      code: {
        javascript: `const items = [6, 1, 8, 2, 4]
const pivot = items[4]
let boundary = 0

for (let i = 0; i < 4; i++) {
  if (items[i] < pivot) {
    const held = items[i]
    items[i] = items[boundary]
    items[boundary] = held
    boundary = boundary + 1
  }
}
items[4] = items[boundary]
items[boundary] = pivot

console.log(items)
`,
      },
      answer: ['[1, 2, 4, 6, 8]'],
      why: '1 is swapped to position 0 (with 6) and 2 to position 1 (with the 6 again). The boundary ends at 2, so the pivot, 4, swaps with the 8 there. Here the partition happens to sort the whole array.',
    },
    {
      id: 'quick-sort-quiz-worst',
      type: 'choice',
      question: 'Quick sort takes the last item of each part as its pivot. Which input of 1,000 items makes it slowest?',
      options: [
        { text: 'An array that is already sorted', correct: true, why: 'Every pivot is the largest of its part, so every split is lopsided: about 500,000 comparisons.' },
        { text: 'An array in random order', why: 'Random data gives reasonably even splits: about n × log₂ n, around 10,000 to 15,000 comparisons.' },
        { text: 'It makes no difference', why: 'Quick sort’s work depends on how evenly the pivots divide the parts, which depends on the order.' },
      ],
    },
    {
      id: 'quick-sort-quiz-pivot',
      type: 'bug',
      question: 'This partition should print [2, 4, 5, 7, 9]. It prints [2, 4, 5, 7, 5]. Which line is wrong?',
      code: {
        javascript: `const items = [7, 2, 9, 4, 5]
const pivot = items[4]
let boundary = 0
for (let i = 0; i < 4; i++) {
  if (items[i] < pivot) {
    const held = items[i]
    items[i] = items[boundary]
    items[boundary] = held
    boundary = boundary + 1
  }
}
items[4] = items[4]
items[boundary] = pivot
console.log(items)
`,
      },
      line: 12,
      fixed: {
        javascript: `const items = [7, 2, 9, 4, 5]
const pivot = items[4]
let boundary = 0
for (let i = 0; i < 4; i++) {
  if (items[i] < pivot) {
    const held = items[i]
    items[i] = items[boundary]
    items[boundary] = held
    boundary = boundary + 1
  }
}
items[4] = items[boundary]
items[boundary] = pivot
console.log(items)
`,
      },
      fixedPrints: ['[2, 4, 5, 7, 9]'],
      why: 'Line 12 should move the item at the boundary, 9, out to the end before the pivot takes its place. As written it changes nothing, so the pivot is written over the 9, which is lost, and 5 appears twice.',
    },
    {
      id: 'quick-sort-quiz-blank',
      type: 'blank',
      question: 'Fill in the blank so that quick sort leaves the pivot out of the call that sorts the part before it.',
      code: {
        javascript: `const items = [3, 1, 2]

function quickSort(low, high) {
  if (low >= high) return
  const pivot = items[high]
  let boundary = low
  for (let i = low; i < high; i++) {
    if (items[i] < pivot) {
      const held = items[i]
      items[i] = items[boundary]
      items[boundary] = held
      boundary = boundary + 1
    }
  }
  items[high] = items[boundary]
  items[boundary] = pivot
  quickSort(low, ___)
  quickSort(boundary + 1, high)
}

quickSort(0, items.length - 1)
console.log(items)
`,
      },
      answers: ['boundary - 1', 'boundary-1'],
      prints: ['[1, 2, 3]'],
      why: 'The pivot is now final at position boundary, so the part before it ends one position earlier.',
    },
    {
      id: 'quick-sort-quiz-final',
      type: 'choice',
      question: 'After one partition, what is certain about the pivot?',
      options: [
        { text: 'It is in its final place in the sorted array.', correct: true, why: 'Every item before it is smaller and nothing after it is, so exactly that many items come before it when sorted.' },
        { text: 'It is the middle value of the array.', why: 'Only if the pivot happened to be the middle value. The last item can be anything.' },
        { text: 'The items on each side are sorted.', why: 'The sides are only separated, not sorted. That is what the next calls are for.' },
      ],
    },
    {
      id: 'quick-sort-quiz-order',
      type: 'order',
      question: 'Put the steps of quick sort on a part of two or more items in order.',
      steps: [
        'Take the last item of the part as the pivot.',
        'Swap every item smaller than the pivot to the boundary, moving the boundary on each time.',
        'Swap the pivot into the boundary, where it is final.',
        'Sort the part before the pivot the same way.',
        'Sort the part after the pivot the same way.',
      ],
      why: 'The two sides can only be sorted separately once the partition has put every smaller item before the pivot.',
    },
  ],

  takeaways: [
    'Quick sort partitions around a pivot: smaller items before it, the rest after it, and the pivot in its final place.',
    'Then it sorts each side the same way; no merging is ever needed.',
    'Even splits give about n × log₂ n comparisons; lopsided splits give n(n − 1)/2.',
    'With the last item as the pivot, sorted data is the worst case; a middle or random pivot avoids it.',
    'It sorts in place, using O(log n) memory for waiting calls on average, and it is not stable.',
  ],

  related: [
    { lesson: 'merge-sort', why: 'Divide and conquer with the work after the split, and a guaranteed n log n.' },
    { lesson: 'counting-sort', why: 'A sort that does not compare items with each other at all.' },
    { module: 'recursion', why: 'How the calls inside calls are kept track of.' },
  ],
}
