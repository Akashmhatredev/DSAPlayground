// Lesson 2 of "Sorting". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'selection-sort',
  module: 'sorting',
  title: 'Selection sort: picking the smallest',
  summary:
    'Selection sort finds the smallest item left and swaps it to the front of what is left, again and again: very few swaps, but always the same number of comparisons.',

  terms: [
    {
      term: 'selection sort',
      meaning: 'Sorting by finding the smallest item that is not yet in place and swapping it into the first position that is not yet in place, over and over.',
    },
    {
      term: 'sort key',
      meaning: 'The part of each item that decides its place, such as the age when people are sorted by age.',
    },
    {
      term: 'stable',
      meaning: 'Said of a sort that keeps items with equal sort keys in the order they started in.',
    },
  ],

  intro: [
    'Bubble sort moves values one place at a time. A small value near the end of the array has to be swapped past every neighbour, one pass at a time, to reach the front. That is a lot of swapping for a value whose destination was obvious from the start.',
    'Selection sort takes the opposite approach: look first, move once. It searches for the smallest value, swaps it straight into the first position, and never touches it again. This lesson also answers a question that matters as soon as you sort anything more than plain numbers: what happens to items that are equal?',
  ],

  why: [
    'Moving data is not always cheap. Swapping two numbers is quick, but swapping two large records, or writing to memory that wears out a little with every write, such as the flash memory in a memory stick, can cost far more than comparing. Selection sort makes at most n − 1 swaps, however muddled the array is.',
    'It is also the clearest example of a sort that does not keep equal items in their original order, and understanding why is the key to choosing a sort for real data, such as a list of players sorted by score.',
  ],

  analogy: [
    'A shopkeeper has a shelf of trophies to arrange by height, shortest on the left. She does not shuffle them about. Instead she looks along the whole shelf, finds the shortest trophy, and swaps it with whatever stands in the first place. That place is now done.',
    'Then she looks along the rest of the shelf, from the second place onwards, finds the shortest of those, and swaps it into the second place. And so on: each round she selects the smallest of what is left and puts it where it belongs.',
    'Each trophy is moved at most once on purpose. But she still has to look at every remaining trophy in every round, even if the shelf happened to be in order already: she cannot know the shortest is first without checking all the others.',
  ],

  beginner: [
    '**Selection sort** works in rounds. In round 1 it finds the smallest value in the whole array and swaps it into position 0. In round 2 it finds the smallest of positions 1 onwards and swaps it into position 1. After round k, the first k positions hold the k smallest values in order, and they are never touched again.',
    {
      type: 'table',
      head: ['Round', 'Smallest of the rest', 'Array afterwards'],
      rows: [
        ['1', '10, at position 1', '[10, 29, 14, 37, 13]'],
        ['2', '13, at position 4', '[10, 13, 14, 37, 29]'],
        ['3', '14, already at position 2', '[10, 13, 14, 37, 29]'],
        ['4', '29, at position 4', '[10, 13, 14, 29, 37]'],
      ],
      caption: 'Selection sort on [29, 10, 14, 37, 13]',
    },
    'Finding the smallest is the job from the lesson on traversal: keep the position of the smallest so far, and look at every remaining element. The last element needs no round of its own: once everything else is in place, it must be the largest.',
    {
      type: 'code',
      code: {
        javascript: `const items = [29, 10, 14, 37, 13]

for (let i = 0; i < items.length - 1; i++) {
  let smallest = i
  for (let j = i + 1; j < items.length; j++) {
    if (items[j] < items[smallest]) {
      smallest = j
    }
  }
  if (smallest !== i) {
    const held = items[i]
    items[i] = items[smallest]
    items[smallest] = held
  }
}

console.log(items)
`,
      },
      caption: 'Prints [10, 13, 14, 29, 37].',
    },
    'Often the things being sorted are more than numbers: players with a name and a score, files with a name and a date. The part that decides the order is the **sort key**. Sort players by score, and the score is the sort key; the name just comes along.',
    'Then a new question appears. Two players have the same score: which comes first? A sort is **stable** if items with equal sort keys stay in the order they started in. Bubble sort is stable, because it never swaps equal neighbours. Selection sort is not, because its long-distance swaps can jump one item over an equal one.',
    {
      type: 'code',
      code: {
        javascript: `const players = [['Ava', 5], ['Ben', 8], ['Cara', 5], ['Dev', 2]]

for (let i = 0; i < players.length - 1; i++) {
  let smallest = i
  for (let j = i + 1; j < players.length; j++) {
    if (players[j][1] < players[smallest][1]) {
      smallest = j
    }
  }
  const held = players[i]
  players[i] = players[smallest]
  players[smallest] = held
}

console.log(players.map((player) => player[0]).join(', '))
`,
      },
      caption: 'Prints Dev, Cara, Ava, Ben.',
    },
    'Ava and Cara both scored 5, and Ava came first. But round 1 swapped Dev, with 2, into position 0, which sent Ava to position 3, past Cara. Now Cara is ahead of Ava, although neither has a better score.',
  ],

  technical: [
    'Count the comparisons. Round 1 compares the smallest so far with n − 1 elements, round 2 with n − 2, and so on: (n − 1) + (n − 2) + … + 1 = n(n − 1)/2 comparisons. Unlike bubble sort, that number never changes: an array already in order gets exactly as many comparisons as one in descending order. Selection sort is O(n²) in the best, average and worst case.',
    'Count the swaps. Each round makes at most one, so there are at most n − 1 swaps: O(n). Bubble sort can make n(n − 1)/2. When moving an item costs much more than comparing two, that difference can matter more than the comparisons.',
    {
      type: 'table',
      head: ['8 elements, arranged', 'Bubble sort: comparisons, swaps', 'Selection sort: comparisons, swaps'],
      rows: [
        ['already sorted', '7, 0', '28, 0'],
        ['descending', '28, 28', '28, 4'],
      ],
      caption: 'Counted by running both sorts',
    },
    'Selection sort works in place, with O(1) extra memory. It is not stable: swapping the smallest into position i can carry the item that was at position i past others equal to it. It can be made stable by sliding the elements in between one place right instead of swapping, but that costs up to n writes per round and loses its one advantage.',
    'Stability matters whenever data is sorted by one key after another. Sort a class by name, then sort it by grade with a stable sort, and students with the same grade stay in name order. With a sort that is not stable, that earlier order is lost.',
  ],

  figures: [
    {
      figure: 'selection-rounds',
      caption:
        'Selection sort on [29, 10, 14, 37, 13], one row per round. The part already in place grows by one at the front each round, and each round makes at most one swap.',
    },
  ],

  walkthrough: {
    intro: 'Selection sort with counters, to see how few swaps and how many comparisons it makes.',
    code: {
      javascript: `const items = [8, 6, 4, 2]
let comparisons = 0
let swaps = 0

for (let i = 0; i < items.length - 1; i++) {
  let smallest = i
  for (let j = i + 1; j < items.length; j++) {
    comparisons = comparisons + 1
    if (items[j] < items[smallest]) {
      smallest = j
    }
  }
  if (smallest !== i) {
    const held = items[i]
    items[i] = items[smallest]
    items[smallest] = held
    swaps = swaps + 1
  }
}

console.log(items)
console.log(comparisons)
console.log(swaps)
`,
    },
    steps: [
      { lines: [1], text: 'Four values in descending order, the worst case for bubble sort.' },
      { lines: [2, 3], text: 'Counters for the comparisons and the swaps.' },
      { lines: [5, 6], text: 'Each round starts by taking position i as the smallest so far.' },
      { lines: [7, 8], text: 'Look at every position after i, counting each comparison: 3 in round 1, 2 in round 2, 1 in round 3.' },
      { lines: [9, 11], text: 'Whenever an element is smaller than the smallest so far, remember its position instead.' },
      { lines: [12], text: 'The end of the inner loop: `smallest` now holds the position of the smallest remaining value.' },
      {
        lines: [13, 18],
        text: 'Swap it into position i, unless it is there already. Round 1 swaps 2 with 8; round 2 swaps 4 with 6; round 3 finds 6 already in place.',
      },
      { lines: [19], text: 'The end of the outer loop, after three rounds.' },
      { lines: [21, 23], text: 'The sorted array, then 3 + 2 + 1 = 6 comparisons, and only 2 swaps.' },
    ],
    output: ['[2, 4, 6, 8]', '6', '2'],
  },

  complexity: {
    time: {
      summary: 'Always n(n − 1)/2 comparisons, but at most n − 1 swaps.',
      best: 'Even an array already in order is fully checked: n(n − 1)/2 comparisons, and no swaps.',
      average: 'The same n(n − 1)/2 comparisons, with nearly n swaps.',
      worst: 'n(n − 1)/2 comparisons and n − 1 swaps. No arrangement makes it slower or faster.',
      growth: { best: 'quadratic', average: 'quadratic', worst: 'quadratic' },
      why: [
        'Each round must look at every element not yet in place, because the smallest could be anywhere among them.',
        'The rounds look at n − 1, n − 2, … down to 1 elements: n(n − 1)/2 comparisons, whatever the order.',
        'Nothing it learns in one round is used in the next, so a sorted array saves nothing.',
      ],
    },
    space: {
      summary: 'A few variables: the array is sorted where it is.',
      growth: 'constant',
      why: ['It keeps the position of the smallest so far and one held value for the swap.'],
    },
  },

  prosCons: {
    pros: [
      'At most n − 1 swaps, the fewest of the simple sorts.',
      'It sorts in place, with O(1) extra memory.',
      'Its work is the same for every arrangement, so it is completely predictable.',
      'Stopping after k rounds gives the k smallest values in order.',
    ],
    cons: [
      'Always n(n − 1)/2 comparisons, even on an array that is already sorted.',
      'It is not stable: items with equal sort keys can change order.',
      'Like bubble sort, it is O(n²): far too slow for large arrays.',
    ],
  },

  mistakes: [
    {
      title: 'Comparing with the first remaining item instead of the smallest so far',
      text: 'Testing `items[j] < items[i]` finds the last element smaller than `items[i]`, not the smallest one. The round then swaps in the wrong value. The comparison must be with `items[smallest]`, which changes as the loop goes along.',
      wrong: {
        javascript: `const items = [9, 3, 5, 1, 4]
let smallest = 0
for (let j = 1; j < items.length; j++) {
  if (items[j] < items[0]) {
    smallest = j
  }
}
console.log(items[smallest])
`,
      },
      right: {
        javascript: `const items = [9, 3, 5, 1, 4]
let smallest = 0
for (let j = 1; j < items.length; j++) {
  if (items[j] < items[smallest]) {
    smallest = j
  }
}
console.log(items[smallest])
`,
      },
    },
    {
      title: 'Starting the search from the beginning every round',
      text: 'If the inner loop starts at 0 instead of `i + 1`, it searches the part already in place too. It finds values that were placed earlier and swaps them back out of position. The search must start just after the round’s own position.',
      wrong: {
        javascript: `const items = [3, 1, 2]
for (let i = 0; i < items.length - 1; i++) {
  let smallest = i
  for (let j = 0; j < items.length; j++) {
    if (items[j] < items[smallest]) {
      smallest = j
    }
  }
  const held = items[i]
  items[i] = items[smallest]
  items[smallest] = held
}
console.log(items)
`,
      },
      right: {
        javascript: `const items = [3, 1, 2]
for (let i = 0; i < items.length - 1; i++) {
  let smallest = i
  for (let j = i + 1; j < items.length; j++) {
    if (items[j] < items[smallest]) {
      smallest = j
    }
  }
  const held = items[i]
  items[i] = items[smallest]
  items[smallest] = held
}
console.log(items)
`,
      },
    },
    {
      title: 'Expecting a sorted array to be quick',
      text: 'Selection sort cannot notice that an array is already in order. It still makes all n(n − 1)/2 comparisons, because each round has to check every remaining element to be sure it has the smallest. If your data is often nearly in order, choose a sort that takes advantage of it.',
    },
  ],

  applications: [
    { title: 'When writing is expensive', text: 'Flash memory, in memory sticks and phones, wears out after many writes. A sort that writes as little as possible, as selection sort does with at most n − 1 swaps, spares it.' },
    { title: 'The top few', text: 'To find the 3 cheapest flights out of 50, run just 3 rounds of selection sort. Each round adds the next cheapest to the front, and the rest is never sorted at all.' },
    { title: 'Showing why stability matters', text: 'Sorting a class list that is already in name order by grade, with a sort that is not stable, scrambles the names within each grade. Spreadsheets and databases promise a stable sort for exactly this reason.' },
  ],

  interview: [
    {
      id: 'selection-sort-stable',
      level: 'intermediate',
      type: 'concept',
      question: 'Is selection sort stable? Explain with an example.',
      expects:
        'No. Swapping the smallest remaining item into position i sends the item that was at position i far to the right, possibly past an item equal to it. Example: [5a, 8, 5b, 2] becomes [2, 8, 5b, 5a] after the first round, and 5b stays ahead of 5a.',
      approach: 'Look for a swap that moves an item over another item with the same sort key.',
      steps: [
        'A sort is stable if items with equal sort keys keep their starting order.',
        'In round 1 of [5a, 8, 5b, 2], the smallest is 2, at position 3.',
        'Swapping it with position 0 sends 5a to position 3, past 5b.',
        'No later round swaps them back, so the result is [2, 5b, 5a, 8]: not stable.',
      ],
      why: 'A long-distance swap moves the displaced item without looking at what it passes, so equal items can be jumped.',
      alternatives: ['A stable version slides the items in between one place right instead of swapping, at the cost of many more writes.'],
      hints: ['Which swap moves an item a long way?', 'Try two equal values with a smaller one after them.'],
      followUps: ['Is bubble sort stable? Why?', 'When does stability matter in practice?'],
    },
    {
      id: 'selection-sort-k-smallest',
      level: 'intermediate',
      type: 'coding',
      question: 'Return the k smallest values of an array, in ascending order, without sorting the whole array.',
      expects:
        'Run only k rounds of selection sort on a copy, then return its first k elements. About k × n comparisons: much less than a full sort when k is small. O(n) extra space for the copy, or O(1) if the array may be changed.',
      approach: 'Each round of selection sort places the next smallest value. You only need k of them.',
      steps: [
        'Copy the array so that the original is not changed.',
        'Run selection sort’s outer loop for k rounds instead of n − 1.',
        'After round k, the first k positions hold the k smallest values, in order.',
        'Return those k positions.',
      ],
      code: {
        javascript: `function smallest(items, k) {
  const copy = items.slice()
  for (let i = 0; i < k; i++) {
    let low = i
    for (let j = i + 1; j < copy.length; j++) {
      if (copy[j] < copy[low]) {
        low = j
      }
    }
    const held = copy[i]
    copy[i] = copy[low]
    copy[low] = held
  }
  return copy.slice(0, k)
}

console.log(smallest([29, 10, 14, 37, 13], 2))
`,
      },
      why: 'After each round the front of the copy holds the smallest values found so far, in order, and they are never disturbed. k rounds are enough to know the k smallest.',
      complexity: { time: 'O(k × n) comparisons.', space: 'O(n) for the copy.' },
      alternatives: ['Sort the whole array and take the first k: O(n²) with a simple sort, which wastes work when k is small.'],
      hints: ['What does one round of selection sort give you?', 'How many rounds do you need?'],
      followUps: ['What if k is bigger than the length?', 'When would sorting everything be better?'],
      run: {
        kind: 'function',
        functionName: 'smallest',
        starter: {
          javascript: `function smallest(items, k) {
  // Return the k smallest values, smallest first, without changing items.
  return []
}
`,
        },
        tests: [
          { args: [[29, 10, 14, 37, 13], 2], returns: [10, 13] },
          { args: [[5, 1, 4], 3], returns: [1, 4, 5] },
          { args: [[5, 1, 4], 0], returns: [] },
          { args: [[7], 1], returns: [7] },
          { args: [[3, 1, 3, 1], 2], returns: [1, 1] },
          { args: [[-2, 8, -9], 1], returns: [-9] },
        ],
      },
    },
    {
      id: 'selection-sort-swaps',
      level: 'beginner',
      type: 'output',
      question: 'How many swaps does this selection sort make, and what does it print?',
      snippet: {
        javascript: `const items = [1, 2, 3, 5, 4]
let swaps = 0

for (let i = 0; i < items.length - 1; i++) {
  let smallest = i
  for (let j = i + 1; j < items.length; j++) {
    if (items[j] < items[smallest]) {
      smallest = j
    }
  }
  if (smallest !== i) {
    const held = items[i]
    items[i] = items[smallest]
    items[smallest] = held
    swaps = swaps + 1
  }
}

console.log(swaps)
`,
      },
      expects: 'One swap: rounds 1 to 3 find their smallest already in place; round 4 swaps 4 into position 3. It prints 1, although it still made 4 + 3 + 2 + 1 = 10 comparisons.',
      approach: 'For each round, find the smallest of the rest and check whether it is already where it belongs.',
      steps: ['Round 1: the smallest is 1, already at position 0: no swap.', 'Round 2: 2 is at position 1: no swap.', 'Round 3: 3 is at position 2: no swap.', 'Round 4: of 5 and 4 the smallest is 4, at position 4: swap it into position 3.', 'One swap. It prints 1.'],
      why: 'Each round swaps only if the smallest remaining value is not already in place, so an array that is almost in order needs very few swaps, but just as many comparisons.',
      alternatives: [],
      hints: ['How many rounds are there?', 'In which rounds is the smallest already in place?'],
      followUps: ['How many comparisons did it make?', 'How many swaps would bubble sort make here?'],
    },
  ],

  exercises: [
    {
      id: 'selection-sort-write-it',
      title: 'Write selection sort',
      level: 'beginner',
      kind: 'function',
      functionName: 'selectionSort',
      prompt: ['Write a function `selectionSort(items)` that sorts an array of numbers into ascending order by selection sort, and returns it.'],
      examples: [
        { input: 'selectionSort([29, 10, 14, 37, 13])', output: '[10, 13, 14, 29, 37]' },
        { input: 'selectionSort([2, 1])', output: '[1, 2]' },
      ],
      constraints: ['Sort the array you are given and return it.', 'Do not use the built-in sort method.'],
      starter: {
        javascript: `function selectionSort(items) {
  return items
}
`,
      },
      tests: [
        { args: [[29, 10, 14, 37, 13]], returns: [10, 13, 14, 29, 37] },
        { args: [[2, 1]], returns: [1, 2] },
        { args: [[]], returns: [] },
        { args: [[4]], returns: [4] },
        { args: [[5, 5, 1, 5]], returns: [1, 5, 5, 5] },
        { args: [[-3, 7, -9, 0]], returns: [-9, -3, 0, 7] },
      ],
      hints: ['For each position i, find the position of the smallest value from i onwards.', 'Then swap that value into position i.'],
      solutions: [
        {
          title: 'Select, then swap',
          code: {
            javascript: `function selectionSort(items) {
  for (let i = 0; i < items.length - 1; i++) {
    let smallest = i
    for (let j = i + 1; j < items.length; j++) {
      if (items[j] < items[smallest]) {
        smallest = j
      }
    }
    const held = items[i]
    items[i] = items[smallest]
    items[smallest] = held
  }
  return items
}
`,
          },
          explanation:
            'Round i finds the smallest value among positions i onwards and swaps it into position i, so the front of the array grows in order one position at a time. Swapping a value with itself when it is already in place does no harm.',
          complexity: { time: 'O(n²): n(n − 1)/2 comparisons, always.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'selection-sort-largest-first',
      title: 'Largest first',
      level: 'beginner',
      kind: 'function',
      functionName: 'sortDescending',
      prompt: [
        'Write a function `sortDescending(items)` that sorts an array into descending order by selection sort, and returns it.',
        'Each round should find the largest remaining value instead of the smallest.',
      ],
      examples: [{ input: 'sortDescending([29, 10, 14, 37, 13])', output: '[37, 29, 14, 13, 10]' }],
      constraints: ['Do not use the built-in sort method.', 'Do not sort ascending and reverse: select the largest each round.'],
      starter: {
        javascript: `function sortDescending(items) {
  return items
}
`,
      },
      tests: [
        { args: [[29, 10, 14, 37, 13]], returns: [37, 29, 14, 13, 10] },
        { args: [[1, 2, 3]], returns: [3, 2, 1] },
        { args: [[]], returns: [] },
        { args: [[6, 6, 2]], returns: [6, 6, 2] },
      ],
      hints: ['Keep the position of the largest so far.', 'Turn the comparison round.'],
      solutions: [
        {
          title: 'Select the largest',
          code: {
            javascript: `function sortDescending(items) {
  for (let i = 0; i < items.length - 1; i++) {
    let largest = i
    for (let j = i + 1; j < items.length; j++) {
      if (items[j] > items[largest]) {
        largest = j
      }
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
  }
  return items
}
`,
          },
          explanation:
            'The structure is unchanged; only the question asked in the inner loop is turned round, so each round moves the largest remaining value to the front of the unsorted part.',
          complexity: { time: 'O(n²).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'selection-sort',
    input: { numbers: [5, 8, 5, 2, 9] },
    intro: 'Sorting [5, 8, 5, 2, 9]. The two 5s are labelled a and b. Watch the first swap carry 5a past 5b.',
  },

  experiment: {
    visualizer: 'selection-sort',
    intro: 'Choose an array, or make one of a chosen size and arrangement, and compare the counts with bubble sort’s.',
    tasks: [
      'Sort an array that is already sorted. How many comparisons does it make? How many did bubble sort make on the same array?',
      'Sort the same values in descending order. Are the comparisons any different? What about the swaps?',
      'Find an array with repeated values where the equal values end up in a different order.',
      'Find an array with repeated values where they keep their order. What is different about it?',
      'Make an array of 8 items in each arrangement. Is the number of comparisons ever anything but 28?',
    ],
  },

  quiz: [
    {
      id: 'selection-sort-quiz-round',
      type: 'output',
      question: 'This program runs the first round of selection sort. What does it print?',
      code: {
        javascript: `const items = [7, 3, 9, 1, 5]
let smallest = 0

for (let j = 1; j < items.length; j++) {
  if (items[j] < items[smallest]) {
    smallest = j
  }
}

const held = items[0]
items[0] = items[smallest]
items[smallest] = held
console.log(items)
`,
      },
      answer: ['[1, 3, 9, 7, 5]'],
      why: 'The smallest value, 1, is at position 3. It swaps with the 7 at position 0. Nothing else moves.',
    },
    {
      id: 'selection-sort-quiz-sorted',
      type: 'choice',
      question: 'Selection sort is given 10 values that are already in ascending order. How many comparisons does it make?',
      options: [
        { text: '45', correct: true, why: '9 + 8 + … + 1 = 45. Every round checks every remaining value, whatever the order.' },
        { text: '9', why: 'That is bubble sort with the early stop. Selection sort cannot stop early.' },
        { text: '0', why: 'It cannot know the array is sorted without comparing.' },
        { text: '100', why: 'That is n². Each round looks at one value fewer than the last, so it is about half.' },
      ],
    },
    {
      id: 'selection-sort-quiz-compare',
      type: 'bug',
      question: 'This should print 1, the smallest value. It prints 4. Which line is wrong?',
      code: {
        javascript: `const items = [9, 3, 5, 1, 4]
let smallest = 0

for (let j = 1; j < items.length; j++) {
  if (items[j] < items[0]) {
    smallest = j
  }
}

console.log(items[smallest])
`,
      },
      line: 5,
      fixed: {
        javascript: `const items = [9, 3, 5, 1, 4]
let smallest = 0

for (let j = 1; j < items.length; j++) {
  if (items[j] < items[smallest]) {
    smallest = j
  }
}

console.log(items[smallest])
`,
      },
      fixedPrints: ['1'],
      why: 'Line 5 compares every value with the first one, 9, so `smallest` ends at the last value below 9, which is 4. It must compare with the smallest found so far.',
    },
    {
      id: 'selection-sort-quiz-blank',
      type: 'blank',
      question: 'Fill in the blank so that each round searches only the part not yet in place.',
      code: {
        javascript: `const items = [3, 1, 2]

for (let i = 0; i < items.length - 1; i++) {
  let smallest = i
  for (let j = ___; j < items.length; j++) {
    if (items[j] < items[smallest]) {
      smallest = j
    }
  }
  const held = items[i]
  items[i] = items[smallest]
  items[smallest] = held
}

console.log(items)
`,
      },
      answers: ['i + 1', '1 + i'],
      prints: ['[1, 2, 3]'],
      why: 'Positions before i are already in place, and position i is the smallest so far to begin with, so the search starts just after it.',
    },
    {
      id: 'selection-sort-quiz-stable',
      type: 'choice',
      question: 'Players are sorted by score. Ava and Cara both scored 5, and Ava came first in the list. After a stable sort, who comes first?',
      options: [
        { text: 'Ava', correct: true, why: 'A stable sort keeps items with equal sort keys in the order they started in.' },
        { text: 'Cara', why: 'That could happen with a sort that is not stable, such as selection sort, but a stable sort never does it.' },
        { text: 'It depends on their names.', why: 'The sort key is the score. A stable sort keeps their starting order and ignores the names.' },
      ],
    },
    {
      id: 'selection-sort-quiz-order',
      type: 'order',
      question: 'Put one round of selection sort in order.',
      steps: [
        'Take the first position not yet in place as the smallest so far.',
        'Compare each later element with the smallest so far.',
        'Whenever one is smaller, remember its position instead.',
        'After the last element, swap the smallest into the first position not yet in place.',
      ],
      why: 'The smallest can only be known after every remaining element has been looked at, so the swap comes last.',
    },
  ],

  takeaways: [
    'Selection sort finds the smallest item not yet in place and swaps it into the first position not yet in place.',
    'It always makes n(n − 1)/2 comparisons, in the best case too: O(n²).',
    'It makes at most n − 1 swaps, the fewest of the simple sorts, and needs O(1) extra memory.',
    'The sort key is what decides an item’s place; a stable sort keeps items with equal sort keys in their starting order.',
    'Selection sort is not stable; bubble sort is.',
  ],

  related: [
    { lesson: 'bubble-sort', why: 'The same comparisons, many more swaps, and stable.' },
    { lesson: 'insertion-sort', why: 'A simple sort that is quick on arrays that are already nearly in order.' },
    { lesson: 'array-traversal', why: 'Finding the smallest is a traversal with an accumulator.' },
  ],
}
