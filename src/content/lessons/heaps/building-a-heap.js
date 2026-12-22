// Lesson 4 of "Heaps and priority queues". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'building-a-heap',
  module: 'heaps',
  title: 'Building a heap in one pass',
  summary:
    'To heapify an array, sift down every value that has children, from the last one back to the top; most values sit near the bottom and barely move, so the whole job takes fewer swaps than there are values.',

  terms: [
    {
      term: 'heapify',
      meaning: 'To turn an array in any order into a heap where it is, by sifting down every value that has children, from the last of them back to the top.',
    },
  ],

  intro: [
    'So far, a heap has been built by inserting values one at a time. Often you already have all the values at once: an array someone hands you, or a whole list of jobs to put in order of urgency.',
    'This lesson shows a better way to turn that array into a heap, right where it is, with no second array. It is a short loop of sift downs, and it is faster than inserting, for a reason worth understanding: most of a tree is near the bottom.',
  ],

  why: [
    'Inserting n values one at a time can cost up to log₂ n swaps each. When the values arrive from largest to smallest, every new value is the smallest so far and climbs all the way to the top. For a million values in that order, that is nearly 18 million swaps.',
    'When all the values are there from the start, you can do better. Building the heap in one pass never needs more swaps than there are values: for a million values, fewer than a million, whatever their order.',
  ],

  analogy: [
    'Sometimes a whole group of patients reaches the hospital at once and they sit down in whatever chairs they find. The nurse could call them up one by one and seat each in turn. Instead, the nurse starts near the back of the room and works forwards.',
    'Patients in the back rows have nobody under them, so they are fine where they are. Each patient further forward is compared with the two under them. If either is more urgent, the more urgent one trades places with them, and the nurse keeps checking towards the back until that patient is settled. By the time the nurse reaches chair 0, the room is in heap order. Most patients sit near the back and move little or not at all.',
  ],

  beginner: [
    'To **heapify** an array is to turn it into a heap where it is. The method: sift down every value that has children, starting with the last one and working back to position 0.',
    'Which positions have children? Position i has a left child at 2i + 1, which exists only when 2i + 1 is less than n. So the last position with a child is Math.floor(n / 2) − 1. Every position after it, about half the array, is a leaf node: a heap of one value already.',
    'Take [9, 4, 7, 1, 8, 2, 6]. There are 7 values, so the last position with children is Math.floor(7 / 2) − 1 = 2.',
    {
      type: 'list',
      ordered: true,
      items: [
        'Position 2 holds 7, with children 2 and 6. 2 is smaller, so they swap: [9, 4, 2, 1, 8, 7, 6]. 7 now has no children.',
        'Position 1 holds 4, with children 1 and 8. Swap with 1: [9, 1, 2, 4, 8, 7, 6].',
        'Position 0 holds 9, with children 1 and 2. Swap with 1: [1, 9, 2, 4, 8, 7, 6]. 9 keeps sinking: its children are now 4 and 8, so it swaps with 4: [1, 4, 2, 9, 8, 7, 6].',
      ],
    },
    'The result, [1, 4, 2, 9, 8, 7, 6], is a min-heap, built with 4 swaps.',
    {
      type: 'code',
      code: {
        javascript: `const items = [9, 4, 7, 1, 8, 2, 6]
const lastParent = Math.floor(items.length / 2) - 1
console.log('Positions with children: 0 to ' + lastParent)
for (let i = lastParent; i >= 0; i--) {
  console.log('Sift down position ' + i)
}
`,
      },
      caption: 'Prints Positions with children: 0 to 2, then Sift down position 2, then Sift down position 1, then Sift down position 0.',
    },
    'Why backwards? When position i is sifted down, everything below it has already been dealt with, so both of its subtrees are heaps. One value sifted down on top of two heaps makes one heap. After position 0, the whole array is a heap.',
    'Here inserting the same values one at a time also takes 4 swaps, and even gives the same heap. The difference shows on bigger arrays and on bad orders: for 8, 7, 6, 5, 4, 3, 2, 1, heapify makes 6 swaps and inserting makes 13.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the waiting room',
      text: 'The nurse starts with the last patient who has anyone under them and works towards chair 0. The back rows, where most patients sit, need nothing at all.',
    },
  ],

  technical: [
    'The loop is `for (let i = Math.floor(n / 2) - 1; i >= 0; i--) siftDown(heap, i)`. For n of 0 or 1 the start is -1, so nothing runs: an empty array and an array of one value are already heaps. Starting at n − 1 also works, but about half of those calls would find no children and do nothing.',
    'It is correct because of the order. Positions are sifted from the last parent backwards, so when position i is sifted, every position below it, which has a bigger number, has already been sifted. Its two subtrees are heaps, and sifting down from i repairs the only place that can be broken.',
    'It is fast because of where the values are. A value can sink at most as far as the height of its subtree. In a complete binary tree, about half the values are leaf nodes and cannot sink at all, a quarter can sink at most one level, an eighth at most two, and so on. The total, n/4 × 1 + n/8 × 2 + n/16 × 3 + ..., is less than n. So heapify makes fewer than n swaps, and with at most two comparisons per level, fewer than 3n comparisons: O(n).',
    'Inserting one at a time is the other way round. Values climb from the bottom, and the bottom is where most of them are, each able to climb the whole height: O(n log n) in the worst case. Heapify only asks the few values near the top to travel far.',
    'The two methods give valid heaps, but not always the same one. Heapify turns [3, 2, 1] into [1, 2, 3]; inserting 3, then 2, then 1 gives [1, 3, 2]. Both are min-heaps.',
    'Heapify needs every value at the start. When values arrive over time, insert them as they come. For a max-heap, flip the comparisons in sift down. Python’s `heapq.heapify` does this job on a list.',
  ],

  figures: [
    {
      figure: 'heapify-levels',
      caption:
        'A heap of 15 values by level. The 8 leaf nodes cannot sink, the 4 above them at most 1 level, the 2 above those at most 2, and the top at most 3: at most 11 swaps, fewer than the 15 values.',
    },
  ],

  walkthrough: {
    intro: 'buildHeap sifts down every position that has children, from the last back to 0, running on the worked example. Watch how far each value sinks.',
    code: {
      javascript: `function buildHeap(heap) {
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) {
    siftDown(heap, i)
  }
}

function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let best = i
    if (left < heap.length && heap[left] < heap[best]) {
      best = left
    }
    if (right < heap.length && heap[right] < heap[best]) {
      best = right
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}

const heap = [9, 4, 7, 1, 8, 2, 6]
buildHeap(heap)
console.log(heap.join(' '))
`,
    },
    steps: [
      { lines: [28], text: 'The worked example: seven values in no particular order.' },
      { lines: [29], text: 'buildHeap changes the array where it is and returns nothing.' },
      { lines: [1, 2], text: 'heap.length is 7, so i starts at Math.floor(7 / 2) − 1 = 2, the last position with children. Positions 3 to 6 are leaf nodes and are skipped.' },
      { lines: [3], text: 'Sift down position 2, which holds 7.' },
      { lines: [7, 11], text: 'Its children are at 5 and 6, holding 2 and 6. best starts at 2.' },
      { lines: [12, 17], text: '2 is smaller than 7, so best becomes 5. 6 is not smaller than 2, so best stays 5.' },
      { lines: [18, 24], text: 'best is not i, so 7 and 2 swap, and i moves to 5.' },
      { lines: [8, 20], text: 'Position 5 has no children, so best stays 5 and siftDown returns.' },
      { lines: [2, 3], text: 'i becomes 1: sift down 4. It swaps with its smaller child, 1, and stops at position 3, a leaf node.' },
      { lines: [2, 3], text: 'i becomes 0: sift down 9. It swaps with 1, then with 4, and stops at position 3.' },
      { lines: [2], text: 'i becomes -1, so the loop ends: every position with children has been sifted down.' },
      { lines: [30], text: 'Print the heap: 1 4 2 9 8 7 6.' },
    ],
    output: ['1 4 2 9 8 7 6'],
  },

  complexity: {
    time: {
      summary: 'Fewer swaps than there are values, and fewer than 3 comparisons per value: the work grows in step with n.',
      best: 'The array is already a heap: nothing moves, but every position with children is still compared with them once, about n comparisons.',
      average: 'Values in random order: most sifts stop after one level or none, because most values sit near the bottom.',
      worst: 'Every value sinks as far as it can, and still the swaps add up to fewer than n.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'About n/2 positions have children, and each is sifted once, so even when nothing moves there are about n comparisons.',
        'A value at height h sinks at most h levels, and in a complete tree most values have height 0 or 1.',
        'Adding n/4 × 1 + n/8 × 2 + n/16 × 3 + ... gives less than n swaps in all.',
      ],
    },
    space: {
      summary: 'It works inside the array, with a few positions to remember.',
      growth: 'constant',
      why: ['No second array is made: values are swapped where they are. The array itself is the input.'],
    },
  },

  prosCons: {
    pros: [
      'Builds a heap from n values in O(n), against O(n log n) for inserting them one at a time in a bad order.',
      'Works where the array is, with no extra memory.',
      'Reuses sift down, so there is no new code to get wrong.',
    ],
    cons: [
      'Needs every value at the start; values that arrive over time must be inserted.',
      'Easy to get the start of the loop or its direction wrong, and the result still looks almost like a heap.',
      'The heap it builds can differ from the one inserting gives, which can surprise a test that expects one exact array.',
    ],
  },

  mistakes: [
    {
      title: 'Going forwards from the top',
      text: 'Sifting down from position 0 first only works if the subtrees below are already heaps, and at the start they are not. Going forwards, a small value deep down can be left under a bigger one. Go from the last parent back to 0.',
    },
    {
      title: 'Starting one parent too soon',
      text: 'The last position with children is Math.floor(n / 2) − 1. Starting later only wastes calls on leaf nodes. Starting earlier skips the last parent: on [5, 4, 3, 2, 1] the wrong loop sifts only position 0 and leaves 2 and 1 under 4.',
      wrong: {
        javascript: `function buildHeap(heap) {
  for (let i = Math.floor(heap.length / 2) - 2; i >= 0; i--) {
    siftDown(heap, i)
  }
}

function siftDown(heap, i) {
  while (true) {
    let best = i
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && heap[child] < heap[best]) {
        best = child
      }
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}

const heap = [5, 4, 3, 2, 1]
buildHeap(heap)
console.log(heap.join(' '))
`,
      },
      right: {
        javascript: `function buildHeap(heap) {
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) {
    siftDown(heap, i)
  }
}

function siftDown(heap, i) {
  while (true) {
    let best = i
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && heap[child] < heap[best]) {
        best = child
      }
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}

const heap = [5, 4, 3, 2, 1]
buildHeap(heap)
console.log(heap.join(' '))
`,
      },
    },
    {
      title: 'Using sift up instead of sift down',
      text: 'Sifting each position up, from the end back to the start, does not build a heap: [3, 1, 4, 2] becomes [1, 3, 4, 2], with 3 left above the smaller 2. Building in one pass means sifting down.',
    },
  ],

  applications: [
    {
      title: 'Starting a priority queue from a known list',
      text: 'When all the jobs are known at the start, heapify them in O(n) and then take the top as needed. Python offers exactly this as heapq.heapify.',
    },
    {
      title: 'The first step of sorting with a heap',
      text: 'A sort that uses a heap starts by heapifying the whole array where it is, then takes the top again and again. The next lesson builds it.',
    },
  ],

  interview: [
    {
      id: 'building-a-heap-linear',
      level: 'intermediate',
      type: 'concept',
      question: 'Building a heap by sifting down from the last parent is O(n), yet one sift down can take O(log n). Why is the total O(n), not O(n log n)?',
      expects: 'A value sinks at most the height of its subtree. Half the nodes are leaf nodes (0), a quarter have height 1, an eighth height 2, and so on. The sum n/4 + 2n/8 + 3n/16 + ... is less than n, so fewer than n swaps.',
      approach: 'Count the work per level of the tree instead of per call.',
      steps: [
        'A sift down from a node of height h makes at most h swaps.',
        'In a complete tree, about n/2^(h+1) nodes have height h.',
        'Add up h × n/2^(h+1) over all heights: it comes to less than n.',
      ],
      why: 'The expensive sifts, near the top, are few; the many nodes near the bottom are cheap.',
      alternatives: [],
      hints: ['How far can a leaf node sink?', 'How many nodes are there at each height?'],
      followUps: ['Why does inserting one at a time not get the same saving?'],
    },
    {
      id: 'building-a-heap-steps',
      level: 'beginner',
      type: 'concept',
      question: 'Describe, step by step, how to turn an array into a max-heap where it is.',
      expects: 'Find the last position with children, Math.floor(n / 2) − 1. From there down to 0, sift down each position: swap it with its larger child while that child is larger. The array is then a max-heap.',
      approach: 'Say where to start, which way to go, and what each step does.',
      steps: [
        'Work out the last position with children: Math.floor(n / 2) − 1.',
        'For each position from there back to 0, sift it down.',
        'In a max-heap, sifting down swaps with the larger child while that child is larger.',
        'When position 0 has been sifted, the whole array is a max-heap.',
      ],
      why: 'Going backwards means both subtrees of a position are heaps before it is sifted.',
      alternatives: ['Insert the values one at a time into an empty max-heap: correct, but O(n log n) at worst.'],
      hints: ['Which positions are leaf nodes?', 'What must be true below a position before it is sifted down?'],
      followUps: ['What does [9, 4, 7, 1, 8, 2, 6] become as a max-heap?'],
    },
    {
      id: 'building-a-heap-merge',
      level: 'intermediate',
      type: 'coding',
      question: 'Given two min-heaps as arrays, return one min-heap holding all their values. Write it as `mergeHeaps(a, b)`; any correct min-heap of all the values passes the tests.',
      expects: 'Join the arrays, then heapify the result: O(n + m). Inserting the values of one into the other also works but costs O(m log(n + m)).',
      approach: 'The joined array is a complete tree in no particular order. What turns that into a heap?',
      steps: ['Join the two arrays into one.', 'Heapify it: sift down every parent from the last back to 0.', 'Return it.'],
      code: {
        javascript: `function mergeHeaps(a, b) {
  const heap = a.concat(b)
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) {
    siftDown(heap, i)
  }
  return heap
}

function siftDown(heap, i) {
  while (true) {
    let best = i
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && heap[child] < heap[best]) {
        best = child
      }
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}

// Helper: checks the answer, so that any correct min-heap passes.
function checkMerge(a, b) {
  const heap = mergeHeaps(a, b)
  let isHeap = true
  for (let i = 1; i < heap.length; i++) {
    if (heap[Math.floor((i - 1) / 2)] > heap[i]) {
      isHeap = false
    }
  }
  return { isHeap: isHeap, values: heap.slice().sort((x, y) => x - y) }
}

console.log(mergeHeaps([1, 4, 6], [2, 3, 5, 9]).join(' '))
`,
      },
      why: 'Heapify does not need its input to be in any order, so two heaps joined end to end are as good as any array.',
      complexity: { time: 'O(n + m).', space: 'O(n + m) for the joined array.' },
      alternatives: ['Insert each value of the smaller heap into the larger one.'],
      hints: ['Does heapify care what order the values start in?', 'Join the two arrays, then sift down every position that has children, from the last one back to 0.'],
      run: {
        kind: 'function',
        functionName: 'checkMerge',
        starter: {
          javascript: `function mergeHeaps(a, b) {
  // Return one min-heap, as an array, holding every value of a and of b.
  return a.concat(b)
}

// Helper: do not change this.
function checkMerge(a, b) {
  const heap = mergeHeaps(a, b)
  let isHeap = true
  for (let i = 1; i < heap.length; i++) {
    if (heap[Math.floor((i - 1) / 2)] > heap[i]) {
      isHeap = false
    }
  }
  return { isHeap: isHeap, values: heap.slice().sort((x, y) => x - y) }
}
`,
        },
        tests: [
          { args: [[1, 4, 6], [2, 3, 5, 9]], returns: { isHeap: true, values: [1, 2, 3, 4, 5, 6, 9] } },
          { args: [[], [3, 5]], returns: { isHeap: true, values: [3, 5] } },
          { args: [[], []], returns: { isHeap: true, values: [] } },
          { args: [[7], [1]], returns: { isHeap: true, values: [1, 7] } },
          { args: [[2, 2], [2]], returns: { isHeap: true, values: [2, 2, 2] } },
          { args: [[5, 8, 6], [1, 9, 2]], returns: { isHeap: true, values: [1, 2, 5, 6, 8, 9] } },
        ],
      },
      followUps: ['When would inserting be the better choice?'],
    },
  ],

  exercises: [
    {
      id: 'building-a-heap-heapify',
      title: 'Heapify an array',
      level: 'beginner',
      kind: 'function',
      functionName: 'heapify',
      prompt: [
        'Write `heapify(items)`, which turns the array into a min-heap where it is and returns it. Use the `siftDown` helper in the starter: only the loop needs writing.',
      ],
      examples: [
        { input: 'heapify([9, 4, 7, 1, 8, 2, 6])', output: '[1, 4, 2, 9, 8, 7, 6]' },
        { input: 'heapify([3, 2, 1])', output: '[1, 2, 3]' },
      ],
      constraints: ['items holds 0 to 30 whole numbers, which may repeat.', 'Sift down from the last position with children back to 0.'],
      starter: {
        javascript: `function heapify(items) {
  // Your code here
  return items
}

// Helper: do not change this.
function siftDown(heap, i) {
  while (true) {
    let best = i
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && heap[child] < heap[best]) {
        best = child
      }
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}
`,
      },
      tests: [
        { args: [[9, 4, 7, 1, 8, 2, 6]], returns: [1, 4, 2, 9, 8, 7, 6] },
        { args: [[]], returns: [] },
        { args: [[5]], returns: [5] },
        { args: [[3, 2, 1]], returns: [1, 2, 3] },
        { args: [[8, 7, 6, 5, 4, 3, 2, 1]], returns: [1, 4, 2, 5, 8, 3, 6, 7] },
        { args: [[2, 1, 2, 1]], returns: [1, 1, 2, 2] },
      ],
      hints: ['The last position with children is Math.floor(items.length / 2) − 1.', 'Loop backwards from there to 0, calling siftDown(items, i) each time.'],
      solutions: [
        {
          title: 'From the last parent back to the top',
          code: {
            javascript: `function heapify(items) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i)
  }
  return items
}

// Helper: do not change this.
function siftDown(heap, i) {
  while (true) {
    let best = i
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && heap[child] < heap[best]) {
        best = child
      }
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}
`,
          },
          explanation: 'Every position with children is sifted down once, last first, so each one sits on top of two heaps when its turn comes. Empty arrays and single values never enter the loop.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'From the very end back to the top',
          code: {
            javascript: `function heapify(items) {
  for (let i = items.length - 1; i >= 0; i--) {
    siftDown(items, i)
  }
  return items
}

// Helper: do not change this.
function siftDown(heap, i) {
  while (true) {
    let best = i
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && heap[child] < heap[best]) {
        best = child
      }
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}
`,
          },
          explanation: 'Starting at the very last position gives the same heap: sifting a leaf node finds no children and returns at once. It is simpler to write, but about half its calls do nothing.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'building-a-heap-count',
      title: 'Count the swaps both ways',
      level: 'intermediate',
      kind: 'function',
      functionName: 'swapCounts',
      prompt: [
        'Write `swapCounts(items)`, which returns two numbers: how many swaps heapify makes to turn a copy of items into a min-heap, and how many swaps inserting the values one at a time into an empty min-heap makes.',
        'Use this lesson’s rules, so that equal values never swap: sift down swaps only with a child that is smaller, and sift up stops at a parent that is no bigger.',
      ],
      examples: [
        { input: 'swapCounts([3, 2, 1])', output: '[1, 2]' },
        { input: 'swapCounts([8, 7, 6, 5, 4, 3, 2, 1])', output: '[6, 13]' },
      ],
      constraints: ['items holds 0 to 30 whole numbers, which may repeat.', 'Do not change items.'],
      starter: {
        javascript: `function swapCounts(items) {
  let built = 0
  let inserted = 0
  // Your code here
  return [built, inserted]
}
`,
      },
      tests: [
        { args: [[3, 2, 1]], returns: [1, 2] },
        { args: [[]], returns: [0, 0] },
        { args: [[1, 2, 3]], returns: [0, 0] },
        { args: [[5, 5, 5]], returns: [0, 0] },
        { args: [[8, 7, 6, 5, 4, 3, 2, 1]], returns: [6, 13] },
        { args: [[6, 5, 4, 3, 2, 1]], returns: [4, 8] },
      ],
      hints: [
        'Copy items with [...items] for the heapify count, and start an empty array for the insert count.',
        'Write the sift down loop and the sift up loop, adding 1 to a counter at each swap.',
        'Heapify loops from Math.floor(n / 2) − 1 back to 0; inserting pushes each value and sifts it up.',
      ],
      solutions: [
        {
          title: 'Run both, counting every swap',
          code: {
            javascript: `function swapCounts(items) {
  const heap = [...items]
  let built = 0
  for (let start = Math.floor(heap.length / 2) - 1; start >= 0; start--) {
    let i = start
    while (true) {
      let best = i
      for (const child of [2 * i + 1, 2 * i + 2]) {
        if (child < heap.length && heap[child] < heap[best]) {
          best = child
        }
      }
      if (best === i) {
        break
      }
      const held = heap[i]
      heap[i] = heap[best]
      heap[best] = held
      built = built + 1
      i = best
    }
  }

  const other = []
  let inserted = 0
  for (const value of items) {
    other.push(value)
    let i = other.length - 1
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2)
      if (other[parent] <= other[i]) {
        break
      }
      const held = other[i]
      other[i] = other[parent]
      other[parent] = held
      inserted = inserted + 1
      i = parent
    }
  }
  return [built, inserted]
}
`,
          },
          explanation: 'The two methods side by side, each counting its own swaps. Values already in order need no swaps either way; values in decreasing order show the gap, which grows with n: heapify stays under n while inserting grows like n log₂ n.',
          complexity: { time: 'O(n log n), for the inserting half.', space: 'O(n) for the two arrays.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'build-heap',
    input: { items: [9, 4, 7, 1, 8, 2, 6], kind: 'min' },
    intro: 'The worked example: positions 2, 1 and 0 are sifted down in turn, and the leaf nodes are never touched. At the end, the count is shown beside the count for inserting the same values one at a time.',
  },

  experiment: {
    visualizer: 'build-heap',
    intro: 'Heapify your own array, with the smallest or the largest on top. Compare its swaps with inserting the same values one at a time, shown at the end of each run.',
    tasks: [
      'Use the preset that is already a heap. Predict how many swaps heapify makes, then run it.',
      'Use the worst order, 8 down to 1. Predict which method needs fewer swaps, then compare the two counts at the end.',
      'Type 8 values. Predict which position the loop starts at, then check.',
      'Switch the example to the largest on top. Predict which value ends on top and which values move.',
    ],
  },

  quiz: [
    {
      id: 'building-a-heap-quiz-start',
      type: 'choice',
      question: 'Heapify runs on an array of 10 values. At which position does the loop start?',
      options: [
        { text: '4', correct: true, why: 'Math.floor(10 / 2) − 1 = 4. Position 4 has a left child at 9; position 5 would need one at 11.' },
        { text: '9', why: 'Position 9 is a leaf node. Starting there works, but every call until position 4 does nothing.' },
        { text: '5', why: 'That is Math.floor(10 / 2) without the − 1. Position 5’s children would be at 11 and 12, past the end.' },
        { text: '0', why: 'Starting at the top and going forwards sifts values into subtrees that are not heaps yet.' },
      ],
    },
    {
      id: 'building-a-heap-quiz-output',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function siftDown(heap, i) {
  while (true) {
    let best = i
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && heap[child] < heap[best]) {
        best = child
      }
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}

const heap = [5, 3, 8, 1]
for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) {
  siftDown(heap, i)
}
console.log(heap.join(' '))
`,
      },
      answer: ['1 3 8 5'],
      why: 'The loop starts at position 1: 3 swaps with its child 1, giving 5 1 8 3. Then position 0: 5 swaps with 1, then with 3, giving 1 3 8 5.',
    },
    {
      id: 'building-a-heap-quiz-start-blank',
      type: 'blank',
      question: 'Fill in the gap with where the loop starts, so that it builds a min-heap and prints 1 2 4 3 5 6.',
      code: {
        javascript: `function siftDown(heap, i) {
  while (true) {
    let best = i
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && heap[child] < heap[best]) {
        best = child
      }
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}

const heap = [6, 5, 4, 3, 2, 1]
for (let i = ___; i >= 0; i--) {
  siftDown(heap, i)
}
console.log(heap.join(' '))
`,
      },
      answers: ['Math.floor(heap.length / 2) - 1', 'Math.floor(heap.length/2) - 1', 'Math.floor(heap.length / 2)-1', 'Math.floor(heap.length/2)-1', '2', 'heap.length - 1', 'heap.length-1'],
      prints: ['1 2 4 3 5 6'],
      why: 'There are 6 values, so the last position with children is Math.floor(6 / 2) − 1 = 2. Starting later, even at the very end, gives the same heap, because leaf nodes do not move.',
    },
    {
      id: 'building-a-heap-quiz-forwards',
      type: 'bug',
      question: 'This should print the min-heap 1 4 2 9 8 7 6. Which line is wrong?',
      code: {
        javascript: `function buildHeap(heap) {
  for (let i = 0; i < Math.floor(heap.length / 2); i++) {
    siftDown(heap, i)
  }
}

function siftDown(heap, i) {
  while (true) {
    let best = i
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && heap[child] < heap[best]) {
        best = child
      }
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}

const heap = [9, 4, 7, 1, 8, 2, 6]
buildHeap(heap)
console.log(heap.join(' '))
`,
      },
      line: 2,
      fixed: {
        javascript: `function buildHeap(heap) {
  for (let i = Math.floor(heap.length / 2) - 1; i >= 0; i--) {
    siftDown(heap, i)
  }
}

function siftDown(heap, i) {
  while (true) {
    let best = i
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && heap[child] < heap[best]) {
        best = child
      }
    }
    if (best === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}

const heap = [9, 4, 7, 1, 8, 2, 6]
buildHeap(heap)
console.log(heap.join(' '))
`,
      },
      fixedPrints: ['1 4 2 9 8 7 6'],
      why: 'Going forwards, 9 sinks first while the subtrees under it are still in no order, and 1 is left under 4. It prints 4 1 2 9 8 7 6, which is not a heap. The loop must go from the last parent back to 0.',
    },
    {
      id: 'building-a-heap-quiz-order',
      type: 'order',
      question: 'Heapify runs on [5, 9, 3, 7, 1, 8]. Put what happens in order.',
      steps: [
        'Position 2: 3 is smaller than its child 8, so nothing moves.',
        'Position 1: 9 swaps with its smaller child, 1.',
        'Position 0: 5 swaps with its smaller child, which is now 1.',
        '5, now at position 1, is smaller than its children 7 and 9, so it stops.',
      ],
      why: 'The loop starts at the last parent, position 2, and goes back to 0. The 1 can only reach position 1 before position 0 is sifted, and 5 sinks only after reaching position 1.',
    },
    {
      id: 'building-a-heap-quiz-why',
      type: 'choice',
      question: 'Why does heapify take O(n), when one sift down can take O(log n)?',
      options: [
        { text: 'Most values are near the bottom, where they can sink only a little or not at all.', correct: true, why: 'Half the values are leaf nodes and a quarter sink at most one level, so the total is less than n swaps.' },
        { text: 'Each sift down stops after one swap.', why: 'A sift down from near the top can go all the way to the bottom, as 9 did in the worked example.' },
        { text: 'It only sifts down the top value.', why: 'It sifts down every position with children, from the last back to 0.' },
        { text: 'Arrays are usually nearly in order already.', why: 'The bound holds for any order, even the worst one.' },
      ],
    },
  ],

  takeaways: [
    'To heapify an array, sift down every position with children, from Math.floor(n / 2) − 1 back to 0.',
    'Going backwards means both subtrees of a position are heaps before it is sifted, so one sift down repairs it.',
    'Heapify makes fewer swaps than there are values: O(n), because most values are near the bottom and barely move.',
    'Inserting one at a time can cost O(n log n); heapify is better whenever all the values are there at the start.',
  ],

  related: [
    { lesson: 'heap-sort', why: 'Heapify the array, then take the top again and again.' },
    { lesson: 'heap-insert-and-extract', why: 'Sift down, the step heapify repeats.' },
    { lesson: 'tree-height-and-depth', why: 'Heights, which decide how far each value can sink.' },
    { lesson: 'priority-queues', why: 'Priority queues at work, often started from a known list.' },
  ],
}
