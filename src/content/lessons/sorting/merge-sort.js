// Lesson 4 of "Sorting". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'merge-sort',
  module: 'sorting',
  title: 'Merge sort: split, sort, merge',
  summary:
    'Merge sort splits the array in half, sorts each half, and merges the two sorted halves into one: about n × log₂ n comparisons, whatever the order.',

  terms: [
    {
      term: 'merge',
      meaning: 'To combine two sorted arrays into one sorted array, by repeatedly taking the smaller of their two front items.',
    },
    {
      term: 'divide and conquer',
      meaning: 'Solving a problem by splitting it into smaller problems of the same kind, solving those, and combining their answers.',
    },
    {
      term: 'merge sort',
      meaning: 'Sorting by splitting the array into halves until every piece has one item, then merging the pieces back together in order.',
    },
  ],

  intro: [
    'The three simple sorts all have the same weakness: on a jumbled array they make about n²/2 comparisons. For 100,000 items that is about five billion. Doubling the data makes the work four times as large.',
    'This lesson’s sort is built on a different idea. Instead of improving the array a little at a time, it splits the problem in half, solves each half, and puts the two answers together. The putting together turns out to be easy, and the result is a sort that handles a million items in about twenty million comparisons instead of five hundred billion.',
  ],

  why: [
    'Sorting large amounts of data is everyday work: the products in an online shop, the rows of a spreadsheet, the messages in an inbox. A method whose work grows with n² stops being usable long before the data gets truly large.',
    'Merge sort’s work grows only a little faster than n, it is the same for every arrangement of the data, and it keeps equal items in order. That combination is why sorts built on merging are inside the standard tools of many programming languages, including the built-in sort of the browser you are using now.',
  ],

  analogy: [
    'A teacher has two piles of marked tests, each already in alphabetical order. To combine them into one sorted pile, she does not start again. She looks at the top test of each pile, takes whichever name comes first, and puts it face down on a new pile. Then she compares the two tops again. When one pile runs out, the rest of the other goes on as it is.',
    'Combining two sorted piles is quick: one comparison per test. So she sorts a big jumbled pile like this: split it in two and hand each half to a helper to sort. Each helper splits their half and hands it on, until every helper holds a single test, which is sorted already.',
    'Then the work flows back up. Single tests are combined into sorted pairs, pairs into sorted fours, fours into eights, until the teacher combines the last two sorted halves into the whole sorted pile.',
  ],

  beginner: [
    'To **merge** two sorted arrays is to combine them into one sorted array. Look at the front item of each, take the smaller one, and repeat. When one array runs out, the rest of the other is already in order and goes on the end.',
    {
      type: 'code',
      code: {
        javascript: `function merge(left, right) {
  const merged = []
  let a = 0
  let b = 0
  while (a < left.length && b < right.length) {
    if (left[a] <= right[b]) {
      merged.push(left[a])
      a = a + 1
    } else {
      merged.push(right[b])
      b = b + 1
    }
  }
  while (a < left.length) {
    merged.push(left[a])
    a = a + 1
  }
  while (b < right.length) {
    merged.push(right[b])
    b = b + 1
  }
  return merged
}

console.log(merge([3, 27, 38], [9, 10, 43, 82]))
`,
      },
      caption: 'Prints [3, 9, 10, 27, 38, 43, 82].',
    },
    '`a` and `b` mark the front of each array. Every comparison puts exactly one item into `merged`, so merging arrays with n items in all takes at most n − 1 comparisons.',
    'Splitting a problem into smaller problems of the same kind, solving those, and combining their answers is called **divide and conquer**. **Merge sort** is divide and conquer applied to sorting. To sort an array: if it has fewer than two items, it is sorted already. Otherwise split it in half, sort each half the same way, and merge the two sorted halves.',
    {
      type: 'code',
      code: {
        javascript: `function merge(left, right) {
  const merged = []
  let a = 0
  let b = 0
  while (a < left.length && b < right.length) {
    if (left[a] <= right[b]) {
      merged.push(left[a])
      a = a + 1
    } else {
      merged.push(right[b])
      b = b + 1
    }
  }
  return merged.concat(left.slice(a), right.slice(b))
}

function mergeSort(items) {
  if (items.length < 2) {
    return items
  }
  const middle = Math.floor(items.length / 2)
  const left = mergeSort(items.slice(0, middle))
  const right = mergeSort(items.slice(middle))
  return merge(left, right)
}

console.log(mergeSort([38, 27, 43, 3, 9, 82, 10]))
`,
      },
      caption: 'Prints [3, 9, 10, 27, 38, 43, 82].',
    },
    'Here `merge` adds the leftovers in one line: `slice(a)` is everything from position a onwards, and `concat` joins arrays end to end. The surprising part is `mergeSort` using itself to sort each half. That is allowed: a function that calls itself is fine as long as every call works on a smaller piece and the smallest pieces, arrays of fewer than two items, are answered directly. A later module, on functions that call themselves, explains exactly how the computer keeps track. For now, trust that each call hands back its half sorted.',
  ],

  technical: [
    'Picture the splitting as levels. The whole array is split into two halves, those into quarters, and so on, until every piece has one item. Halving n down to 1 takes about log₂ n levels: 3 for 8 items, 10 for 1,024, 20 for a million.',
    'On the way back up, every level merges all n items, each in one merge or another, and merging costs at most one comparison per item. So the whole sort makes at most about n × log₂ n comparisons, which is O(n log n). For 1,024 items that is about 10,000, against about 500,000 for the simple sorts.',
    {
      type: 'table',
      head: ['Items', 'Levels (log₂ n)', 'Merge sort, about n × log₂ n', 'Simple sorts, about n²/2'],
      rows: [
        ['8', '3', '24', '32'],
        ['1,024', '10', '10,240', '524,288'],
        ['1,000,000', 'about 20', 'about 20 million', 'about 500 billion'],
      ],
      caption: 'Upper limits on comparisons, worked out from the formulas',
    },
    'The work hardly depends on the arrangement. An array already in order still gets split and merged at every level; merging is a little cheaper then, about half the comparisons, but the writes are the same. So merge sort is O(n log n) in the best, average and worst case. It is not adaptive.',
    'The price is memory. Each merge builds a new array as long as the two pieces it combines, so merge sort needs O(n) extra places, where the simple sorts needed O(1). The calls inside calls also go about log₂ n deep. Merge sort is stable: when the two front items are equal, `<=` takes the one from the left half, which came first.',
  ],

  figures: [
    {
      figure: 'merge-split',
      caption:
        'Merge sort on [38, 27, 43, 3]. Going down, the array is split in half until each piece has one item. Going up, pieces are merged in pairs: 27 and 38, 3 and 43, then the two sorted halves into the whole.',
    },
  ],

  walkthrough: {
    intro: 'Merging two sorted lists of race times into one, and counting the comparisons it takes.',
    code: {
      javascript: `const heatOne = [52, 58, 63]
const heatTwo = [49, 55, 60, 71]
const merged = []
let a = 0
let b = 0
let comparisons = 0

while (a < heatOne.length && b < heatTwo.length) {
  comparisons = comparisons + 1
  if (heatOne[a] <= heatTwo[b]) {
    merged.push(heatOne[a])
    a = a + 1
  } else {
    merged.push(heatTwo[b])
    b = b + 1
  }
}
const rest = heatOne.slice(a).concat(heatTwo.slice(b))

console.log(merged.concat(rest))
console.log(comparisons)
`,
    },
    steps: [
      { lines: [1, 2], text: 'Two heats of a race, each with its times already sorted, fastest first.' },
      { lines: [3, 6], text: 'An empty result, a front marker for each heat, and a counter for the comparisons.' },
      { lines: [8, 9], text: 'While both heats still have times left, compare their two front times, counting each comparison.' },
      { lines: [10, 12], text: 'If heat one’s front time is faster, or equal, it goes next, and heat one’s marker moves on.' },
      { lines: [13, 16], text: 'Otherwise heat two’s front time goes next. First 49 from heat two, then 52, 55, 58, 60, 63 in turn.' },
      { lines: [17], text: 'After 6 comparisons heat one is used up, so the loop ends.' },
      { lines: [18], text: 'Whatever is left, here just 71, is already sorted and goes on the end without comparing.' },
      { lines: [20, 21], text: 'Print all seven times in order, and the 6 comparisons: one fewer than the number of times.' },
    ],
    output: ['[49, 52, 55, 58, 60, 63, 71]', '6'],
  },

  complexity: {
    time: {
      summary: 'About log₂ n levels, each merging all n items: about n × log₂ n.',
      best: 'Already sorted: merges need about half the comparisons, but every level is still split and merged, so it is still about n × log₂ n.',
      average: 'About n × log₂ n comparisons for items in any random order.',
      worst: 'At most about n × log₂ n comparisons. No arrangement can make it slower.',
      growth: { best: 'linearithmic', average: 'linearithmic', worst: 'linearithmic' },
      why: [
        'Halving n until every piece has one item takes about log₂ n levels.',
        'At every level, the merges together handle all n items, with at most one comparison each.',
        'So the total is about n comparisons per level, times log₂ n levels.',
      ],
    },
    space: {
      summary: 'A merged array as long as the pieces being merged: up to n extra places.',
      growth: 'linear',
      why: [
        'Merging cannot be done where the items are without overwriting ones not yet merged, so it builds a new array.',
        'The final merge alone needs n places. The calls inside calls add about log₂ n more, which is small beside n.',
      ],
    },
  },

  prosCons: {
    pros: [
      'O(n log n) in every case: a million items in about twenty million comparisons.',
      'Its work is predictable: no arrangement of the data makes it slow.',
      'It is stable: equal items keep the order they started in.',
      'Merging works on data read in order, which suits sorting data too large to fit in memory at once.',
    ],
    cons: [
      'It needs O(n) extra memory for merging.',
      'It is not adaptive: an array that is already sorted costs nearly as much as a jumbled one.',
      'On small arrays all the splitting and copying makes it slower than insertion sort.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting the leftovers',
      text: 'The main merge loop stops as soon as either array runs out. Whatever remains in the other array still has to go on the end; without the last step, those items silently disappear from the result.',
      wrong: {
        javascript: `function merge(left, right) {
  const merged = []
  let a = 0
  let b = 0
  while (a < left.length && b < right.length) {
    if (left[a] <= right[b]) {
      merged.push(left[a])
      a = a + 1
    } else {
      merged.push(right[b])
      b = b + 1
    }
  }
  return merged
}

console.log(merge([1, 4], [2, 3, 9]))
`,
      },
      right: {
        javascript: `function merge(left, right) {
  const merged = []
  let a = 0
  let b = 0
  while (a < left.length && b < right.length) {
    if (left[a] <= right[b]) {
      merged.push(left[a])
      a = a + 1
    } else {
      merged.push(right[b])
      b = b + 1
    }
  }
  return merged.concat(left.slice(a), right.slice(b))
}

console.log(merge([1, 4], [2, 3, 9]))
`,
      },
    },
    {
      title: 'Taking the right-hand item on a tie',
      text: 'With `<` instead of `<=`, an item from the right half goes first when the two front items are equal. The numbers still come out sorted, but equal items swap their order, and merge sort is no longer stable.',
    },
    {
      title: 'No stopping point',
      text: 'Every call of `mergeSort` must check for arrays of fewer than two items and hand them straight back. Without that check, an array of one item is split into an empty array and itself, and the function calls itself on the same array for ever, until JavaScript stops it with an error.',
    },
  ],

  applications: [
    { title: 'The browser’s own sort', text: 'The built-in sort in today’s browsers is built on merging: the one in Chrome merges runs that it first sorts with insertion sort. It is stable, as the language now requires.' },
    { title: 'Data too big for memory', text: 'To sort a file larger than the computer’s memory, sort pieces that do fit, save each sorted piece, then merge the pieces, reading each from the front. Merging never needs to jump around.' },
    { title: 'Combining sorted lists', text: 'Merging alone is useful: combining two sorted contact lists, or the sorted results from two search servers, into one sorted list.' },
  ],

  interview: [
    {
      id: 'merge-sort-why-nlogn',
      level: 'intermediate',
      type: 'concept',
      question: 'Explain why merge sort makes about n × log₂ n comparisons.',
      expects:
        'Splitting in half repeatedly gives about log₂ n levels. At each level the merges together handle all n items, with at most one comparison per item placed. n comparisons per level times log₂ n levels gives n log n.',
      approach: 'Count the levels of splitting, then the work done at one level.',
      steps: [
        'An array of n items can be halved about log₂ n times before the pieces have one item.',
        'On the way back up, each level merges pairs of pieces.',
        'Every item takes part in exactly one merge per level.',
        'A merge makes at most one comparison per item it places, so a level costs at most about n comparisons.',
        'log₂ n levels of n comparisons each: about n × log₂ n.',
      ],
      why: 'The halving keeps the number of levels small, and merging keeps the work per level linear.',
      alternatives: [],
      hints: ['How many times can you halve n?', 'How much work does one whole level of merging do?'],
      followUps: ['Why does an array that is already sorted not make it much faster?', 'Where does the O(n) extra memory come from?'],
    },
    {
      id: 'merge-sort-merge',
      level: 'beginner',
      type: 'coding',
      question: 'Write a function that merges two sorted arrays into one sorted array.',
      expects:
        'Two front markers; repeatedly take the smaller front item; append the leftovers when one array runs out. O(n + m) time for arrays of n and m items, O(n + m) space for the result. Using `<=` keeps it stable.',
      approach: 'At every moment, the next item of the result is one of the two front items.',
      steps: [
        'Start a marker at the front of each array.',
        'While both have items left, push the smaller front item and move that marker on.',
        'When one runs out, push everything left in the other.',
      ],
      code: {
        javascript: `function merge(left, right) {
  const merged = []
  let a = 0
  let b = 0
  while (a < left.length && b < right.length) {
    if (left[a] <= right[b]) {
      merged.push(left[a])
      a = a + 1
    } else {
      merged.push(right[b])
      b = b + 1
    }
  }
  return merged.concat(left.slice(a), right.slice(b))
}

console.log(merge([1, 5, 9], [2, 3, 10, 11]))
`,
      },
      why: 'Both arrays are sorted, so the smallest item not yet used is always at one of the two fronts.',
      complexity: { time: 'O(n + m).', space: 'O(n + m) for the result.' },
      alternatives: ['Join the arrays and sort the result: correct, but O((n + m) log (n + m)), and it ignores the order you were given.'],
      hints: ['Where is the smallest item of both arrays?', 'What do you do when one array runs out?'],
      followUps: ['How would you merge three sorted arrays?', 'Can you merge without making a new array?'],
      run: {
        kind: 'function',
        functionName: 'merge',
        starter: {
          javascript: `function merge(left, right) {
  // Return one sorted array holding every item of left and right.
  return []
}
`,
        },
        tests: [
          { args: [[1, 5, 9], [2, 3, 10, 11]], returns: [1, 2, 3, 5, 9, 10, 11] },
          { args: [[], []], returns: [] },
          { args: [[], [4, 6]], returns: [4, 6] },
          { args: [[1, 2], []], returns: [1, 2] },
          { args: [[2, 2], [2]], returns: [2, 2, 2] },
          { args: [[-3, 0], [-5, 7]], returns: [-5, -3, 0, 7] },
        ],
      },
    },
    {
      id: 'merge-sort-trace',
      level: 'beginner',
      type: 'output',
      question: 'How many comparisons does this merge make, and what does it print?',
      snippet: {
        javascript: `const left = [1, 2, 3]
const right = [4, 5, 6]
let a = 0
let b = 0
let comparisons = 0

while (a < left.length && b < right.length) {
  comparisons = comparisons + 1
  if (left[a] <= right[b]) {
    a = a + 1
  } else {
    b = b + 1
  }
}

console.log(comparisons)
`,
      },
      expects: 'Three: 1, 2 and 3 are each compared with 4 and taken, and then the left array is used up. The rest of the right array needs no comparisons. It prints 3.',
      approach: 'Follow the two markers until one array runs out.',
      steps: ['1 against 4: take 1.', '2 against 4: take 2.', '3 against 4: take 3. The left array is used up.', 'The loop stops after 3 comparisons; 4, 5 and 6 would go on without comparing.', 'It prints 3.'],
      why: 'A merge stops comparing as soon as one array is used up, so when one array is entirely smaller, it costs only as many comparisons as that array is long.',
      alternatives: [],
      hints: ['When does the loop stop?', 'Is anything in the right array smaller than 3?'],
      followUps: ['What about [1, 3, 5] and [2, 4, 6]?', 'What is the most comparisons a merge of 3 and 3 can need?'],
    },
  ],

  exercises: [
    {
      id: 'merge-sort-merge-it',
      title: 'Merge two sorted arrays',
      level: 'beginner',
      kind: 'function',
      functionName: 'merge',
      prompt: ['Write a function `merge(left, right)` that takes two arrays sorted in ascending order and returns one array holding all their items, sorted.'],
      examples: [
        { input: 'merge([1, 5, 9], [2, 3, 10])', output: '[1, 2, 3, 5, 9, 10]' },
        { input: 'merge([], [4, 7])', output: '[4, 7]' },
      ],
      constraints: ['Do not use the built-in sort method.', 'Either array may be empty.'],
      starter: {
        javascript: `function merge(left, right) {
  const merged = []
  return merged
}
`,
      },
      tests: [
        { args: [[1, 5, 9], [2, 3, 10]], returns: [1, 2, 3, 5, 9, 10] },
        { args: [[], [4, 7]], returns: [4, 7] },
        { args: [[4, 7], []], returns: [4, 7] },
        { args: [[], []], returns: [] },
        { args: [[1, 1, 3], [1, 2]], returns: [1, 1, 1, 2, 3] },
        { args: [[10, 20], [1, 2, 3]], returns: [1, 2, 3, 10, 20] },
      ],
      hints: ['Keep a marker at the front of each array.', 'Push the smaller front item and move that marker.', 'Do not forget what is left when one array runs out.'],
      solutions: [
        {
          title: 'Two markers, then the leftovers',
          code: {
            javascript: `function merge(left, right) {
  const merged = []
  let a = 0
  let b = 0
  while (a < left.length && b < right.length) {
    if (left[a] <= right[b]) {
      merged.push(left[a])
      a = a + 1
    } else {
      merged.push(right[b])
      b = b + 1
    }
  }
  while (a < left.length) {
    merged.push(left[a])
    a = a + 1
  }
  while (b < right.length) {
    merged.push(right[b])
    b = b + 1
  }
  return merged
}
`,
          },
          explanation:
            'The smallest unused item is always at one of the two fronts, so each step pushes it and moves that front on. When one array is used up, the other’s remaining items are sorted and all bigger than what has been pushed, so they go on in order.',
          complexity: { time: 'O(n + m).', space: 'O(n + m).' },
        },
      ],
    },
    {
      id: 'merge-sort-write-it',
      title: 'Write merge sort',
      level: 'intermediate',
      kind: 'function',
      functionName: 'mergeSort',
      prompt: [
        'Write a function `mergeSort(items)` that returns a new array with the items sorted in ascending order, by merge sort.',
        'Write your own merge inside it, or as a second function in the same code.',
      ],
      examples: [{ input: 'mergeSort([38, 27, 43, 3])', output: '[3, 27, 38, 43]' }],
      constraints: ['Do not use the built-in sort method.', 'Arrays of fewer than two items are already sorted.'],
      starter: {
        javascript: `function mergeSort(items) {
  return items
}
`,
      },
      tests: [
        { args: [[38, 27, 43, 3]], returns: [3, 27, 38, 43] },
        { args: [[]], returns: [] },
        { args: [[5]], returns: [5] },
        { args: [[2, 1]], returns: [1, 2] },
        { args: [[9, 8, 7, 6, 5, 4, 3, 2, 1]], returns: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
        { args: [[3, 1, 3, 1, 2]], returns: [1, 1, 2, 3, 3] },
      ],
      hints: ['Split with slice at the middle.', 'Call mergeSort on each half.', 'Merge the two sorted halves and return the result.'],
      solutions: [
        {
          title: 'Split, sort each half, merge',
          code: {
            javascript: `function merge(left, right) {
  const merged = []
  let a = 0
  let b = 0
  while (a < left.length && b < right.length) {
    if (left[a] <= right[b]) {
      merged.push(left[a])
      a = a + 1
    } else {
      merged.push(right[b])
      b = b + 1
    }
  }
  return merged.concat(left.slice(a), right.slice(b))
}

function mergeSort(items) {
  if (items.length < 2) {
    return items
  }
  const middle = Math.floor(items.length / 2)
  return merge(mergeSort(items.slice(0, middle)), mergeSort(items.slice(middle)))
}
`,
          },
          explanation:
            'Arrays of fewer than two items are returned as they are, which is what stops the splitting. Every longer array is split at the middle; each half comes back sorted from its own call, and merging two sorted halves gives the whole array sorted.',
          complexity: { time: 'O(n log n).', space: 'O(n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'merge-sort',
    input: { numbers: [38, 27, 43, 3, 9, 82, 10, 19] },
    intro: 'Sorting eight items. Watch the array split into smaller and smaller parts, then each pair of sorted halves merge into the row underneath and copy back.',
  },

  experiment: {
    visualizer: 'merge-sort',
    intro: 'Choose an array, or make one of a chosen size and arrangement, and compare merge sort’s counts with the simple sorts.',
    tasks: [
      'Make a reversed array of 8 items. How many comparisons does merge sort make? Bubble sort made 28.',
      'Make an already sorted array of 8 items. Does merge sort finish much sooner than on the reversed one?',
      'Look at the writes. Why does merge sort write so many more times than it compares?',
      'Sort an array with repeated values. Do equal values keep their order? Find the comparison where that is decided.',
      'Count the levels of splitting for 8 items, then for 4. How does that match log₂ n?',
    ],
  },

  quiz: [
    {
      id: 'merge-sort-quiz-merge',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const left = [2, 8]
const right = [3, 5, 9]
const merged = []
let a = 0
let b = 0

while (a < left.length && b < right.length) {
  if (left[a] <= right[b]) {
    merged.push(left[a])
    a = a + 1
  } else {
    merged.push(right[b])
    b = b + 1
  }
}

console.log(merged)
`,
      },
      answer: ['[2, 3, 5, 8]'],
      why: '2, then 3, then 5, then 8 are taken. Then the left array is used up and the loop stops. The 9 is left over: this code forgot the leftovers.',
    },
    {
      id: 'merge-sort-quiz-levels',
      type: 'choice',
      question: 'About how many levels of splitting does merge sort go through for 1,024 items?',
      options: [
        { text: '10', correct: true, why: '1,024 halves to 512, 256, 128, 64, 32, 16, 8, 4, 2, 1: ten halvings, log₂ 1024.' },
        { text: '512', why: 'That is the size of the first half, not the number of levels.' },
        { text: '1,024', why: 'There is one piece of one item for each item at the bottom, but only ten levels of splitting.' },
        { text: '2', why: 'The array is split into two at the top level, but each half is split again, and again.' },
      ],
    },
    {
      id: 'merge-sort-quiz-leftovers',
      type: 'bug',
      question: 'This merge should print [1, 2, 3, 4, 9]. It prints [1, 2, 3, 4]. Which line is wrong?',
      code: {
        javascript: `function merge(left, right) {
  const merged = []
  let a = 0
  let b = 0
  while (a < left.length && b < right.length) {
    if (left[a] <= right[b]) {
      merged.push(left[a])
      a = a + 1
    } else {
      merged.push(right[b])
      b = b + 1
    }
  }
  return merged
}

console.log(merge([1, 4], [2, 3, 9]))
`,
      },
      line: 14,
      fixed: {
        javascript: `function merge(left, right) {
  const merged = []
  let a = 0
  let b = 0
  while (a < left.length && b < right.length) {
    if (left[a] <= right[b]) {
      merged.push(left[a])
      a = a + 1
    } else {
      merged.push(right[b])
      b = b + 1
    }
  }
  return merged.concat(left.slice(a), right.slice(b))
}

console.log(merge([1, 4], [2, 3, 9]))
`,
      },
      fixedPrints: ['[1, 2, 3, 4, 9]'],
      why: 'When the left array runs out, the 9 is still waiting in the right array. Line 14 returns without adding the leftovers.',
    },
    {
      id: 'merge-sort-quiz-stable',
      type: 'blank',
      question: 'Fill in the comparison so that, on a tie, the item from the left goes first, which keeps merge sort stable.',
      code: {
        javascript: `const left = [1, 5, 8]
const right = [5, 7]
const merged = []
let a = 0
let b = 0

while (a < left.length && b < right.length) {
  if (left[a] ___ right[b]) {
    merged.push('L' + left[a])
    a = a + 1
  } else {
    merged.push('R' + right[b])
    b = b + 1
  }
}

console.log(merged.join(' '))
`,
      },
      answers: ['<='],
      prints: ['L1 L5 R5 R7'],
      why: 'When both fronts are 5, `<=` takes the left one first. With `<` the right 5 would go first and the equal items would swap their order.',
    },
    {
      id: 'merge-sort-quiz-memory',
      type: 'choice',
      question: 'What is merge sort’s main cost compared with insertion sort?',
      options: [
        { text: 'It needs up to n extra places of memory for merging.', correct: true, why: 'Merging builds a new array; insertion sort works in place with O(1) extra memory.' },
        { text: 'It makes more comparisons on large jumbled arrays.', why: 'The opposite: about n × log₂ n against about n²/4.' },
        { text: 'It is not stable.', why: 'Merge sort is stable, as long as ties take the left item.' },
      ],
    },
    {
      id: 'merge-sort-quiz-order',
      type: 'order',
      question: 'Put the steps of merge sort in order, for an array of two or more items.',
      steps: [
        'Find the middle of the array.',
        'Split it into a left half and a right half.',
        'Sort the left half with merge sort.',
        'Sort the right half with merge sort.',
        'Merge the two sorted halves into one sorted array.',
      ],
      why: 'Merging only works on halves that are already sorted, so both halves must be sorted before the merge.',
    },
  ],

  takeaways: [
    'Merging two sorted arrays takes at most one comparison per item: always take the smaller front item, then add the leftovers.',
    'Merge sort is divide and conquer: split in half, sort each half the same way, merge.',
    'About log₂ n levels of n comparisons each: O(n log n) in every case.',
    'It needs O(n) extra memory, and it is stable but not adaptive.',
    'On small arrays insertion sort is faster; on large ones merge sort wins by miles.',
  ],

  related: [
    { lesson: 'quick-sort', why: 'Another divide-and-conquer sort, which does its work before splitting instead of after.' },
    { lesson: 'insertion-sort', why: 'Faster than merge sort on short arrays, which is why real sorts combine them.' },
    { module: 'recursion', why: 'How a function that calls itself works, which merge sort relies on.' },
  ],
}
