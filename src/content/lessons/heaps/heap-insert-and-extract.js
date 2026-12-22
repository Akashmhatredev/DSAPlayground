// Lesson 3 of "Heaps and priority queues". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'heap-insert-and-extract',
  module: 'heaps',
  title: 'Inserting into a heap and taking the top',
  summary:
    'A new value goes at the end of the array and sifts up past bigger parents; taking the top moves the last value to the root node and sifts it down past smaller children; both take at most about log₂ n swaps.',

  terms: [
    {
      term: 'sift up',
      meaning: 'To repair a heap after a value is added at the bottom: swap it with its parent for as long as it belongs above that parent.',
    },
    {
      term: 'sift down',
      meaning: 'To repair a heap after a value is put on top: swap it with its smaller child (in a min-heap) for as long as that child is smaller than it.',
    },
  ],

  intro: [
    'You have seen a heap built by adding values one at a time, and seen that it lives in an array. This lesson writes the two operations that make a heap a priority queue: adding a value, and taking the top out.',
    'Both are short loops, and both rest on one idea. Make the smallest change that keeps the shape a complete binary tree, even if it breaks the heap property in one place. Then repair that one place, one level at a time.',
  ],

  why: [
    'Taking the top out is the whole point of a priority queue, and it is the harder half. The top is easy to find, but removing it leaves a gap at the root node, and the tree must stay complete and keep the heap property. Doing that without looking at every value is what makes a heap worth having.',
    'Adding must keep the same two promises. Get both loops right and you have a priority queue that handles a million values with at most about 20 swaps per operation.',
  ],

  analogy: [
    'When the doctor calls the most urgent patient, chair 0 in the hospital waiting room is empty. The nurse does not reshuffle the whole room. They ask the patient in the last chair to move into chair 0, then compare them with the two patients now under them. If one of those is more urgent, the more urgent of the two trades places with them, and the nurse checks again from the new chair, until nobody under them is more urgent.',
    'A new arrival is the same in reverse. They take the next empty chair at the end, then trade places with the patient above them for as long as they are more urgent.',
  ],

  beginner: [
    'To insert a value, push it onto the end of the array. That is the next free place at the bottom of the tree, so the tree stays complete. The new value may be smaller than its parent, which breaks the rule in one place. So **sift up**: compare it with its parent, and if it is smaller, swap them. Repeat from its new position until its parent is no bigger, or it has reached the top.',
    'Insert 2 into the min-heap [3, 5, 8, 7, 9]. 2 goes to position 5, under 8 at position 2. 2 is smaller, so they swap: [3, 5, 2, 7, 9, 8]. Now 2 is at position 2, under 3 at position 0. Smaller again: swap. 2 is on top: [2, 5, 3, 7, 9, 8]. Two swaps, one per level.',
    {
      type: 'code',
      code: {
        javascript: `function insert(heap, value) {
  heap.push(value)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent] <= heap[i]) {
      return
    }
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    i = parent
  }
}

const heap = [3, 5, 8, 7, 9]
insert(heap, 2)
console.log(heap.join(' '))
`,
      },
      caption: 'Prints 2 5 3 7 9 8.',
    },
    'To take the top, keep heap[0] to hand back. Then fill the gap: pop the last value off the end, which keeps the tree complete, and put it at position 0. It is probably too big for the top, so **sift down**: compare it with its children, and if the smaller child is smaller than it, swap with that child. Repeat from its new position until no child is smaller, or it has no children.',
    'Take the top three times from the min-heap [1, 3, 8, 7, 5, 9]:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Keep 1. Move the last value, 9, to the top: [9, 3, 8, 7, 5]. Its children are 3 and 8; 3 is smaller, so swap: [3, 9, 8, 7, 5]. Now its children are 7 and 5; swap with 5: [3, 5, 8, 7, 9]. Position 4 has no children, so stop.',
        'Keep 3. Move 9 to the top: [9, 5, 8, 7]. Swap with 5, then with 7, its only child: [5, 7, 8, 9].',
        'Keep 5. Move 9 to the top: [9, 7, 8]. Swap with 7. Position 1 has no children: [7, 9, 8].',
      ],
    },
    'The values come out as 1, 3 and 5, the smallest left each time.',
    'Why the smaller child? If 9 had swapped with 8 in the first step, 8 would be on top with 3 under it, and 3 is smaller than 8: the rule would be broken in a new place. Swapping with the smaller child puts the smallest of the three values on top, which is no bigger than either of the others.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the waiting room',
      text: 'Sifting up is a new arrival moving forward past less urgent patients. Sifting down is the patient from the last chair moving back from chair 0, always trading with the more urgent of the two under them.',
    },
  ],

  technical: [
    'Insert: push the value, set i to the last position, and loop while i > 0. Compute parent = Math.floor((i − 1) / 2). If heap[parent] ≤ heap[i], stop; otherwise swap and set i = parent. Equal values do not swap, which saves work and changes nothing.',
    'Take the top: if the heap is empty, there is nothing to take. These lessons return the word `empty`; Java’s `poll` returns null, and Python’s `heappop` raises an error. Otherwise keep heap[0], pop the last value, and if values are left, put it at position 0 and sift down from 0. If the popped value was the only one, the heap is now empty and the popped value was the top itself.',
    'Sift down from i: left = 2i + 1, right = 2i + 2, best = i. If left < n and heap[left] < heap[best], best = left. Then the same for right. If best is still i, stop; otherwise swap heap[i] with heap[best] and set i = best. Checking `left < n` first matters: a missing child is undefined, and position i may have one child, a left one, or none.',
    'Peek, reading the top without taking it, is heap[0]: one step. On an empty heap it is undefined, so check the length first.',
    'Both loops move one value one level per swap, and a complete binary tree of n values has a height of Math.floor(log₂ n). So each operation makes at most about log₂ n swaps; sift down makes up to two comparisons per level. Both keep the tree complete, because they only ever add or remove the last place.',
    'In practice the two are not equally costly. A value inserted in random order usually climbs only a level or two. But the value moved to the top came from the bottom, so it is usually one of the larger values, and it usually sinks nearly all the way back down. For a max-heap, flip every comparison.',
  ],

  figures: [
    {
      figure: 'sift-paths',
      caption:
        'Left: sifting up. 2 is added at the end and swaps past 8, then 3, to reach the top. Right: sifting down. 9 is moved to the top and swaps with the smaller child each time, 3 and then 5.',
    },
  ],

  walkthrough: {
    intro: 'The whole priority queue: insert, take the top and sift down. It takes the top of the demonstration’s heap, then inserts 2. Watch which line moves the value in each direction.',
    code: {
      javascript: `function insert(heap, value) {
  heap.push(value)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent] <= heap[i]) {
      return
    }
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    i = parent
  }
}

function extractTop(heap) {
  if (heap.length === 0) {
    return 'empty'
  }
  const top = heap[0]
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
    siftDown(heap, 0)
  }
  return top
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

const heap = [1, 3, 8, 7, 5, 9]
console.log(extractTop(heap))
console.log(heap.join(' '))
insert(heap, 2)
console.log(heap.join(' '))
`,
    },
    steps: [
      { lines: [50], text: 'The heap the demonstration builds from 7, 3, 9, 1, 5 and 8, with 1 on top.' },
      { lines: [51], text: 'extractTop is called, and its answer will be printed.' },
      { lines: [16, 19], text: 'The heap is not empty, so line 18 does not run. On an empty heap it would return the word empty.' },
      { lines: [20, 21], text: 'top keeps 1. pop takes the last value, 9, off the end: five places are left.' },
      { lines: [22, 24], text: 'Values are left, so 9 goes into position 0 and siftDown starts there.' },
      { lines: [29, 33], text: 'Position 0: its children are at 1 and 2. best starts at 0, holding 9.' },
      { lines: [34, 39], text: '3 at position 1 is smaller than 9, so best becomes 1. 8 is not smaller than 3, so best stays 1.' },
      { lines: [40, 46], text: 'best is not i, so 9 and 3 swap and i moves to 1.' },
      { lines: [30, 39], text: 'The children of position 1 are 7 and 5. 5 is the smallest of the three, so best is 4.' },
      { lines: [43, 46], text: '9 and 5 swap, and i moves to 4.' },
      { lines: [31, 42], text: 'Position 4 has children at 9 and 10, both past the end. best stays 4, and siftDown returns.' },
      { lines: [26], text: 'extractTop returns 1, and line 51 prints it.' },
      { lines: [52], text: 'Print the heap: 3 5 8 7 9. The rule holds again.' },
      { lines: [53], text: 'Now insert 2 into that heap.' },
      { lines: [1, 3], text: 'push puts 2 at position 5, and i points at it.' },
      { lines: [4, 12], text: 'Its parent, at position 2, holds 8. 8 is bigger than 2, so they swap, and i becomes 2.' },
      { lines: [4, 12], text: 'The parent of position 2 is 0, holding 3. Bigger again: swap, and i becomes 0.' },
      { lines: [4], text: 'i is 0, the top, so the loop ends: there is no parent left.' },
      { lines: [54], text: 'Print the heap: 2 5 3 7 9 8, with 2 on top.' },
    ],
    output: ['1', '3 5 8 7 9', '2 5 3 7 9 8'],
  },

  complexity: {
    time: {
      summary: 'Each operation moves one value at most one level per swap, and a heap of n values is about log₂ n levels tall. Peek is one step.',
      best: 'The value is already where it belongs: a new value no smaller than its parent, or a top replacement no bigger than its children, as when all values are equal. One or two comparisons.',
      average: 'Taking the top usually costs about log₂ n swaps, because the value moved up came from the bottom and usually sinks most of the way back down.',
      worst: 'The value travels the whole height: a new smallest value climbs to the top, or the value moved to the top sinks to the bottom. About log₂ n swaps.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'Each swap moves the value one level, and the loops stop at the top or at a node with no children.',
        'A complete binary tree of n values has a height of Math.floor(log₂ n).',
        'Sifting down compares with up to two children per level: about 2 log₂ n comparisons at worst.',
      ],
    },
    space: {
      summary: 'A position, a held value and the top to hand back, however big the heap is.',
      growth: 'constant',
      why: ['Both loops work inside the array. The heap itself is the input: one place per value.'],
    },
  },

  prosCons: {
    pros: [
      'Insert and take the top both need at most about log₂ n swaps.',
      'Neither operation leaves a gap: the tree stays complete, so the array formulas keep working.',
      'The code is two short loops, with no pointers to update.',
    ],
    cons: [
      'Removing a value other than the top means finding it first, which is a search through the array.',
      'Off-by-one slips are easy: a missing `left < heap.length` check reads undefined, and a wrong child swap breaks the rule silently.',
      'Equal values come out in no promised order.',
    ],
  },

  mistakes: [
    {
      title: 'Swapping with the wrong child',
      text: 'When sifting down in a min-heap, swap with the smaller child. Swapping with the left one, or the bigger one, can put a value above a smaller sibling, and the rule is broken in a new place.',
    },
    {
      title: 'Forgetting the heap of one value',
      text: 'When the heap holds one value, pop takes the top itself. Putting that value back at position 0 would leave it in the heap after it was taken.',
      wrong: {
        javascript: `function extractTop(heap) {
  const top = heap[0]
  const last = heap.pop()
  heap[0] = last
  return top
}

const heap = [4]
console.log(extractTop(heap))
console.log(heap.length)
`,
      },
      right: {
        javascript: `function extractTop(heap) {
  const top = heap[0]
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
  }
  return top
}

const heap = [4]
console.log(extractTop(heap))
console.log(heap.length)
`,
      },
    },
    {
      title: 'Taking from an empty heap',
      text: 'heap[0] of an empty array is undefined, and code that goes on to sift it down works on nothing. Check the length first and say clearly that there is nothing to take.',
    },
  ],

  applications: [
    {
      title: 'Every priority queue built on a heap',
      text: 'Python’s heapq.heappush and heappop do these two jobs on a list, and Java’s PriorityQueue offer and poll do them on its array, with the same sift up and sift down.',
    },
    {
      title: 'Timers and scheduled jobs',
      text: 'Setting a timer is an insert keyed by the time it is due; running the next one is taking the top. Each costs about log₂ n swaps, however many timers are waiting.',
    },
  ],

  interview: [
    {
      id: 'heap-insert-and-extract-smaller',
      level: 'beginner',
      type: 'concept',
      question: 'When you sift down in a min-heap, why must the value swap with the smaller of its two children?',
      expects: 'After the swap, the child that moved up becomes the parent of the other child. Only the smaller child is no bigger than its sibling, so only it can sit above both. Swapping with the bigger child leaves it above a smaller value.',
      approach: 'Look at the three values involved, before and after the swap.',
      steps: [
        'The parent is bigger than at least one child, or no swap would be needed.',
        'The child that moves up becomes the parent of its sibling.',
        'It must be no bigger than that sibling, so it must be the smaller child.',
      ],
      why: 'Choosing the smallest of the three keeps the rule at this level, and only the swapped branch can still be broken.',
      alternatives: [],
      hints: ['After the swap, who is the parent of the other child?', 'If the bigger child moved up, it would sit above its smaller sibling. Does a min-heap allow that?'],
      followUps: ['Which child do you choose in a max-heap?'],
    },
    {
      id: 'heap-insert-and-extract-trace',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `function insert(heap, value) {
  heap.push(value)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent] <= heap[i]) {
      return
    }
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    i = parent
  }
}

function extractTop(heap) {
  const top = heap[0]
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
    let i = 0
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
      i = best
    }
  }
  return top
}

const heap = [2, 4, 3, 9, 5]
insert(heap, 1)
console.log(heap.join(' '))
console.log(extractTop(heap))
console.log(heap.join(' '))
`,
      },
      expects: '1 goes to position 5 and climbs past 3 and 2: 1 4 2 9 5 3. Taking the top returns 1; 3 moves to the top and swaps with its smaller child 2, leaving 2 4 3 9 5. It prints 1 4 2 9 5 3, then 1, then 2 4 3 9 5.',
      approach: 'Draw the array as a tree, and follow one swap at a time.',
      steps: [
        'Insert 1 at position 5. Its parent is 3 at position 2: swap. Then 2 at position 0: swap.',
        'Take the top: keep 1, move the last value 3 to position 0.',
        '3 has children 4 and 2. 2 is smaller: swap. 3 at position 2 has no children.',
      ],
      why: 'Each operation repairs one line of the tree, and the swaps can be followed level by level.',
      alternatives: [],
      hints: [
        'Where is position 5 in the tree, and who is its parent?',
        'The parent of position 5 is position 2. When the top is taken, the last value moves to position 0 and swaps with its smaller child.',
      ],
      followUps: ['Why does the heap end exactly as it started?'],
    },
    {
      id: 'heap-insert-and-extract-replace',
      level: 'intermediate',
      type: 'coding',
      question:
        'Write `replaceTop(heap, value)` for a min-heap kept in an array: return the top, and put `value` in its place, in one sift instead of a take and an insert. The heap is not empty. The tests call it through `afterReplacing(heap, value)`, which gives back the top and the heap afterwards.',
      expects: 'Keep heap[0], write the new value at position 0, and sift down from 0. One sift down: O(log n), and the array never changes length.',
      approach: 'The new value sits where the last value would have gone in a take. What repair does that need?',
      steps: ['Keep heap[0] to return.', 'Put the new value at position 0.', 'Sift down from 0, then return the kept value.'],
      code: {
        javascript: `function replaceTop(heap, value) {
  const top = heap[0]
  heap[0] = value
  let i = 0
  while (true) {
    let best = i
    for (const child of [2 * i + 1, 2 * i + 2]) {
      if (child < heap.length && heap[child] < heap[best]) {
        best = child
      }
    }
    if (best === i) {
      return top
    }
    const held = heap[i]
    heap[i] = heap[best]
    heap[best] = held
    i = best
  }
}

// Helper: gives back the top and the heap afterwards.
function afterReplacing(heap, value) {
  const top = replaceTop(heap, value)
  return { top: top, heap: heap }
}

console.log(afterReplacing([1, 3, 8, 7, 5, 9], 6))
`,
      },
      why: 'Only the top changed, so only the top can break the rule, and sifting down repairs it.',
      complexity: { time: 'O(log n).', space: 'O(1).' },
      alternatives: ['Take the top, then insert the value: right, but two repairs instead of one.'],
      hints: ['Which of the two repairs does a changed top need?', 'Put the value at position 0, then swap it with its smaller child until neither child is smaller.'],
      run: {
        kind: 'function',
        functionName: 'afterReplacing',
        starter: {
          javascript: `function replaceTop(heap, value) {
  // Return the old top, and leave value sifted down into its right place.
  const top = heap[0]
  heap[0] = value
  return top
}

// Helper: do not change this.
function afterReplacing(heap, value) {
  const top = replaceTop(heap, value)
  return { top: top, heap: heap }
}
`,
        },
        tests: [
          { args: [[1, 3, 8, 7, 5, 9], 6], returns: { top: 1, heap: [3, 5, 8, 7, 6, 9] } },
          { args: [[2, 4, 5], 1], returns: { top: 2, heap: [1, 4, 5] } },
          { args: [[1, 2, 3, 4, 5, 6, 7], 10], returns: { top: 1, heap: [2, 4, 3, 10, 5, 6, 7] } },
          { args: [[5], 9], returns: { top: 5, heap: [9] } },
          { args: [[1, 3, 8], 1], returns: { top: 1, heap: [1, 3, 8] } },
          { args: [[1, 3, 8, 7, 5, 9], 4], returns: { top: 1, heap: [3, 4, 8, 7, 5, 9] } },
        ],
      },
      followUps: ['How would you change the value at any position, not only the top?'],
    },
  ],

  exercises: [
    {
      id: 'heap-insert-and-extract-insert',
      title: 'Insert into a min-heap',
      level: 'beginner',
      kind: 'function',
      functionName: 'insert',
      prompt: ['Write `insert(heap, value)`, which adds the value to a min-heap kept in an array, sifts it up, and returns the heap. Equal values do not swap.'],
      examples: [
        { input: 'insert([1, 3, 8, 7, 5, 9], 2)', output: '[1, 3, 2, 7, 5, 9, 8]' },
        { input: 'insert([], 5)', output: '[5]' },
      ],
      constraints: ['heap is a min-heap of 0 to 30 whole numbers.', 'Change the heap where it is and return it.'],
      starter: {
        javascript: `function insert(heap, value) {
  heap.push(value)
  // Your code here
  return heap
}
`,
      },
      tests: [
        { args: [[1, 3, 8, 7, 5, 9], 2], returns: [1, 3, 2, 7, 5, 9, 8] },
        { args: [[], 5], returns: [5] },
        { args: [[1, 3, 8, 7, 5, 9], 0], returns: [0, 3, 1, 7, 5, 9, 8] },
        { args: [[1, 3, 8], 10], returns: [1, 3, 8, 10] },
        { args: [[2, 4], 2], returns: [2, 4, 2] },
        { args: [[1, 1], -1], returns: [-1, 1, 1] },
      ],
      hints: ['After the push, the new value is at position heap.length − 1.', 'Its parent is at Math.floor((i − 1) / 2).', 'Swap while the parent is bigger and i > 0, moving i to the parent each time.'],
      solutions: [
        {
          title: 'A loop up the tree',
          code: {
            javascript: `function insert(heap, value) {
  heap.push(value)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent] <= heap[i]) {
      break
    }
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    i = parent
  }
  return heap
}
`,
          },
          explanation: 'Sifting up from the end: each swap moves the value one level, and the loop stops at a parent that is no bigger or at the top.',
          complexity: { time: 'O(log n).', space: 'O(1).' },
        },
        {
          title: 'A recursive sift up',
          code: {
            javascript: `function insert(heap, value) {
  heap.push(value)
  siftUp(heap, heap.length - 1)
  return heap
}

function siftUp(heap, i) {
  if (i === 0) {
    return
  }
  const parent = Math.floor((i - 1) / 2)
  if (heap[parent] <= heap[i]) {
    return
  }
  const held = heap[i]
  heap[i] = heap[parent]
  heap[parent] = held
  siftUp(heap, parent)
}
`,
          },
          explanation: 'The same steps, with the loop written as recursion: the base cases are reaching the top and finding a parent that is no bigger.',
          complexity: { time: 'O(log n).', space: 'O(log n) frames on the call stack.' },
        },
      ],
    },
    {
      id: 'heap-insert-and-extract-sift-down',
      title: 'Sift down after taking the top',
      level: 'intermediate',
      kind: 'function',
      functionName: 'afterTakingTop',
      prompt: [
        'Write `siftDown(heap, i)` for a min-heap kept in an array: swap the value at position i with its smaller child for as long as that child is smaller.',
        'The tests call `afterTakingTop`, a helper that takes the top out as this lesson does, using your siftDown, and returns what is left of the heap. Only `siftDown` needs writing.',
      ],
      examples: [
        { input: 'afterTakingTop([1, 3, 8, 7, 5, 9])', output: '[3, 5, 8, 7, 9]' },
        { input: 'afterTakingTop([4])', output: '[]' },
      ],
      constraints: ['heap is a min-heap of 0 to 30 whole numbers.', 'A position may have two children, one (a left child) or none.'],
      starter: {
        javascript: `function siftDown(heap, i) {
  // Your code here
}

// Helper: do not change this.
function afterTakingTop(heap) {
  if (heap.length === 0) {
    return heap
  }
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
    siftDown(heap, 0)
  }
  return heap
}
`,
      },
      tests: [
        { args: [[1, 3, 8, 7, 5, 9]], returns: [3, 5, 8, 7, 9] },
        { args: [[4]], returns: [] },
        { args: [[]], returns: [] },
        { args: [[2, 2, 2]], returns: [2, 2] },
        { args: [[1, 4, 2, 5, 6, 3, 8, 9]], returns: [2, 4, 3, 5, 6, 9, 8] },
        { args: [[1, 5, 2, 6, 7, 3]], returns: [2, 5, 3, 6, 7] },
      ],
      hints: [
        'The children of i are at 2 × i + 1 and 2 × i + 2, and either may be past the end.',
        'Find which of i, left and right holds the smallest value.',
        'If it is i, stop. Otherwise swap with it and carry on from there.',
      ],
      solutions: [
        {
          title: 'A loop down the tree',
          code: {
            javascript: `function siftDown(heap, i) {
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

// Helper: do not change this.
function afterTakingTop(heap) {
  if (heap.length === 0) {
    return heap
  }
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
    siftDown(heap, 0)
  }
  return heap
}
`,
          },
          explanation: 'best ends up as the position of the smallest of the three values. If that is i itself, the rule holds and the loop stops; otherwise one swap moves the value down a level.',
          complexity: { time: 'O(log n).', space: 'O(1).' },
        },
        {
          title: 'A recursive sift down',
          code: {
            javascript: `function siftDown(heap, i) {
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
  siftDown(heap, best)
}

// Helper: do not change this.
function afterTakingTop(heap) {
  if (heap.length === 0) {
    return heap
  }
  const last = heap.pop()
  if (heap.length > 0) {
    heap[0] = last
    siftDown(heap, 0)
  }
  return heap
}
`,
          },
          explanation: 'Each call settles one level and calls itself on the child it swapped with. The base case is a value that no child is smaller than.',
          complexity: { time: 'O(log n).', space: 'O(log n) frames on the call stack.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'heap-extract',
    input: { values: [7, 3, 9, 1, 5, 8], kind: 'min', times: 3 },
    intro: 'The worked example: the heap built from 7, 3, 9, 1, 5 and 8, and the top taken three times. Watch the last value jump to the top and sift down, always towards the smaller child.',
  },

  experiment: {
    visualizer: 'heap-insert',
    intro: 'Insert your own values into an empty heap, with the smallest or the largest on top, and count the comparisons and swaps of each sift up.',
    tasks: [
      'Use the preset where the values get smaller, 8 down to 1. Predict how many swaps each insert makes, then run it.',
      'Use the preset where they get bigger. Predict the number of swaps before you run it.',
      'Switch the example to the largest on top. Predict which value ends on top and which values swap.',
      'Insert 4, 4, 4 and 1. Predict whether equal values ever swap, then check.',
    ],
  },

  quiz: [
    {
      id: 'heap-insert-and-extract-quiz-fill',
      type: 'choice',
      question: 'The top of a min-heap is taken out. Which value is put at the top before sifting down?',
      options: [
        { text: 'The last value in the array.', correct: true, why: 'Removing the last place keeps the tree complete; sifting down then puts that value where it belongs.' },
        { text: 'The smaller child of the top.', why: 'Moving children up one by one leaves a gap somewhere in the middle of the bottom level, so the tree stops being complete.' },
        { text: 'The smallest value left, found by looking at every value.', why: 'That needs a look at every value, which is the slow way a heap avoids.' },
        { text: 'The value that was added first.', why: 'Arrival order plays no part in a heap; that is how a queue works.' },
      ],
    },
    {
      id: 'heap-insert-and-extract-quiz-insert',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function insert(heap, value) {
  heap.push(value)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent] <= heap[i]) {
      return
    }
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    i = parent
  }
}

const heap = [1, 4, 2, 6, 5]
insert(heap, 3)
console.log(heap.join(' '))
insert(heap, 0)
console.log(heap.join(' '))
`,
      },
      answer: ['1 4 2 6 5 3', '0 4 1 6 5 3 2'],
      why: '3 goes to position 5, under 2, and stays. 0 goes to position 6, also under 2: it swaps with 2, then with 1 at the top.',
    },
    {
      id: 'heap-insert-and-extract-quiz-climb',
      type: 'blank',
      question: 'Fill in the gap so that the new value keeps climbing, and the program prints 0 3 1 7 5 9 8.',
      code: {
        javascript: `function insert(heap, value) {
  heap.push(value)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent] <= heap[i]) {
      return
    }
    const held = heap[i]
    heap[i] = heap[parent]
    heap[parent] = held
    i = ___
  }
}

const heap = [1, 3, 8, 7, 5, 9]
insert(heap, 0)
console.log(heap.join(' '))
`,
      },
      answers: ['parent', 'Math.floor((i - 1) / 2)', 'Math.floor((i-1)/2)'],
      prints: ['0 3 1 7 5 9 8'],
      why: 'After a swap, the value is at its parent’s old position, so the next comparison must start from there.',
    },
    {
      id: 'heap-insert-and-extract-quiz-best',
      type: 'bug',
      question: 'This should print 1, then 3 9 5. Which line is wrong?',
      code: {
        javascript: `function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let best = i
    if (left < heap.length && heap[left] < heap[best]) {
      best = left
    }
    if (right < heap.length && heap[right] < heap[i]) {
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

const heap = [1, 3, 5, 9]
const top = heap[0]
heap[0] = heap.pop()
siftDown(heap, 0)
console.log(top)
console.log(heap.join(' '))
`,
      },
      line: 9,
      fixed: {
        javascript: `function siftDown(heap, i) {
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

const heap = [1, 3, 5, 9]
const top = heap[0]
heap[0] = heap.pop()
siftDown(heap, 0)
console.log(top)
console.log(heap.join(' '))
`,
      },
      fixedPrints: ['1', '3 9 5'],
      why: 'The right child must be compared with the best so far, not with the parent. Here 5 is smaller than 9 but not than 3, so 9 swaps with 5 and 5 ends up above 3.',
    },
    {
      id: 'heap-insert-and-extract-quiz-steps',
      type: 'order',
      question: 'Put the steps of taking the top out of a min-heap in order.',
      steps: [
        'Copy the top value into a variable called top.',
        'Overwrite position 0 with the last value, and remove the last place.',
        'Compare the value at the top with its children.',
        'Swap it with the smaller child, and compare again from there, until no child is smaller.',
        'Return the value saved in top.',
      ],
      why: 'The top must be saved before it is overwritten, the value must be at the top before it is compared, and the answer is returned only once the heap is repaired.',
    },
    {
      id: 'heap-insert-and-extract-quiz-million',
      type: 'choice',
      question: 'A min-heap holds a million values. At most how many swaps can inserting one more need?',
      options: [
        { text: 'About 20.', correct: true, why: 'The height of a complete tree of a million values is 19, and each swap climbs one level.' },
        { text: 'Exactly 1.', why: 'One swap or fewer is the usual case for random values, not the most it can need.' },
        { text: 'About 500,000.', why: 'That is half the values. Sifting up only ever moves along one line from the bottom to the top.' },
        { text: 'About a million.', why: 'That is what inserting into a sorted array can cost, shifting everything along.' },
      ],
    },
  ],

  takeaways: [
    'Insert: push the value onto the end, then sift up, swapping with its parent while it is smaller.',
    'Take the top: keep heap[0], move the last value to position 0, then sift down, swapping with the smaller child while that child is smaller.',
    'Both keep the tree complete, because they only add or remove the last place.',
    'Both take at most about log₂ n swaps; peek is one step.',
    'Check for an empty heap and for a heap of one value before moving anything.',
  ],

  related: [
    { lesson: 'building-a-heap', why: 'Sifting down every parent turns any array into a heap.' },
    { lesson: 'heap-as-an-array', why: 'The formulas for parents and children that both loops use.' },
    { lesson: 'heap-sort', why: 'Taking the top again and again puts values in order.' },
    { lesson: 'priority-queues', why: 'Insert and take the top put to work on real problems.' },
  ],
}
