// Lesson 5 of "Heaps and priority queues". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'heap-sort',
  module: 'heaps',
  title: 'Heap sort',
  summary:
    'Heap sort turns an array into a max-heap, then again and again swaps the top to the end and sifts down in the smaller heap: O(n log n) in every case and in place, but not stable.',

  terms: [
    {
      term: 'heap sort',
      meaning: 'A way of sorting an array: heapify it into a max-heap, then again and again swap the top, the largest value left, to the end of the heap part and sift the new top down.',
    },
  ],

  intro: [
    'Picture a max-heap of six numbers. Take the top, the largest, and the heap repairs itself so that the next largest is on top. Take that one, then the next. The numbers come out in order, largest first.',
    'This lesson turns that into a way of sorting an array. It needs nothing but what the last few lessons taught: heapify to build the heap, and sift down to repair it each time the top is taken. And it does the whole job inside the array it is given, without a second one.',
  ],

  why: [
    'The sorting module ended with two fast sorts, and each had a weak spot. Merge sort always takes O(n log n) time, but it needs a second array as long as the first. Quick sort sorts in place, but an unlucky run of pivots makes it take O(n²) time.',
    'Sometimes neither weak spot is acceptable: a program with very little spare memory, or one that must never be slow, whatever input it is given. Heap sort answers both. It never takes more than O(n log n) time, and it needs only a few variables of extra memory. That is why it is used as a safety net inside other sorts, as you will see near the end of this lesson.',
  ],

  analogy: [
    'Think of the hospital waiting room again, with the most urgent patient always on top. At the end of the day the nurse wants every patient in one row of chairs, the most urgent on the far right. There are exactly as many chairs as patients, and no spare room.',
    'The nurse calls the most urgent patient still waiting, who swaps chairs with whoever sits on the last waiting chair. That chair is now finished and leaves the waiting room. The person who was moved has landed on top, where they do not belong, so they move down until the waiting room is in heap order again. Round after round the waiting room shrinks by one chair, until the whole row is in order of urgency, and nobody ever needed a chair outside the row.',
  ],

  beginner: [
    '**Heap sort** puts an array in order in two phases.',
    {
      type: 'list',
      ordered: true,
      items: [
        'Heapify the array into a max-heap. The largest value is now at position 0, the top.',
        'Swap the top with the last value of the heap. The largest value is now at the end, exactly where it belongs. It is no longer part of the heap, which is one value shorter.',
        'The value swapped to the top is probably too small to be there, so sift it down, inside the shorter heap only. The next largest value rises to the top.',
        'Repeat steps 2 and 3 until the heap holds one value: the smallest, already at position 0.',
      ],
    },
    'So the array has two parts. The heap part is at the front and shrinks by one value each round. The sorted part is at the back and grows by one.',
    'Here it is on [40, 70, 20, 90, 10, 60]. Heapify gives the max-heap [90, 70, 60, 40, 10, 20]. Then each round goes like this, with a bar between the heap part and the sorted part:',
    {
      type: 'table',
      caption: 'Heap sort on [40, 70, 20, 90, 10, 60], after heapify',
      head: ['Round', 'Swap the top to the end', 'Then sift down'],
      rows: [
        ['1', '20 70 60 40 10 | 90', '70 40 60 20 10 | 90'],
        ['2', '10 40 60 20 | 70 90', '60 40 10 20 | 70 90'],
        ['3', '20 40 10 | 60 70 90', '40 20 10 | 60 70 90'],
        ['4', '10 20 | 40 60 70 90', '20 10 | 40 60 70 90'],
        ['5', '10 | 20 40 60 70 90', '10 | 20 40 60 70 90'],
      ],
    },
    'In round 1, 90 swaps with 20 and is finished. 20 is now on top of five values. Its children are 70 and 60, so it swaps with 70; its new children are 40 and 10, so it swaps with 40 and stops. 70 is on top, ready for round 2. Five rounds sort six values.',
    {
      type: 'code',
      code: {
        javascript: `function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}

function heapSort(items) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i, items.length)
  }
  for (let end = items.length - 1; end > 0; end--) {
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    siftDown(items, 0, end)
  }
}

const numbers = [40, 70, 20, 90, 10, 60]
heapSort(numbers)
console.log(numbers)
`,
      },
      caption: 'Prints [10, 20, 40, 60, 70, 90].',
    },
    'The first loop is heapify. The second loop is the rounds: `end` is the last position of the heap part, so the swap sends the top there, and `siftDown(items, 0, end)` looks only at positions before `end`. That third argument, the size of the heap part, keeps the sorted values out of the heap.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the waiting room',
      text: 'Each round is one patient called: the most urgent swaps into the last waiting chair, and that chair joins the sorted row. Sifting down is the patient who was moved finding their proper place among those still waiting.',
    },
  ],

  technical: [
    'Why a max-heap. To sort smallest first in place, the array is filled from the back, largest value first. A max-heap hands over the largest value every round, and the place it goes to is freed by that very round. A min-heap would hand over the smallest value, which belongs at the front, where the heap is. To sort largest first, use a min-heap and the same steps.',
    'The exact rules. For n values, the heap part is positions 0 to end − 1 and the sorted part is end to n − 1. siftDown ignores any child at or after the size it is given. The rounds run for end = n − 1 down to 1: n − 1 swaps, because the last value left is already in place. An array of 0 or 1 values has no rounds at all.',
    'The cost. Heapify takes O(n). Each round makes one swap and one sift down of at most log₂ n levels, with two comparisons on each. So the rounds take at most about 2n log₂ n comparisons: O(n log n) in every case. With different values there is no lucky order. Even a sorted array must first be turned into a max-heap, and every round still sifts down. Only values that are all equal are quicker, because every sift down stops at once.',
    'Heap sort is not stable. The swap from the top to the end jumps over everything in between, so equal values can change order. Here Ava and Ben are both 12:',
    {
      type: 'code',
      code: {
        javascript: `function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left].age > items[largest].age) {
      largest = left
    }
    if (right < size && items[right].age > items[largest].age) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}

function heapSort(items) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i, items.length)
  }
  for (let end = items.length - 1; end > 0; end--) {
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    siftDown(items, 0, end)
  }
}

const people = [{ name: 'Ava', age: 12 }, { name: 'Ben', age: 12 }, { name: 'Cara', age: 9 }]
heapSort(people)
console.log(people.map((person) => person.name + ' ' + person.age).join(', '))
`,
      },
      caption: 'Prints Cara 9, Ben 12, Ava 12.',
    },
    'Ava came before Ben, and now comes after. When equal values must keep their order, use a stable sort such as merge sort, or JavaScript’s own sort.',
    {
      type: 'table',
      caption: 'Three sorts that take O(n log n) time on average',
      head: ['Sort', 'Best', 'Average', 'Worst', 'Extra memory', 'Stable'],
      rows: [
        ['Merge sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(n)', 'yes'],
        ['Quick sort', 'O(n log n)', 'O(n log n)', 'O(n²)', 'O(log n)', 'no'],
        ['Heap sort', 'O(n log n)', 'O(n log n)', 'O(n log n)', 'O(1)', 'no'],
      ],
      links: ['merge-sort', 'quick-sort', null],
    },
    'On paper heap sort looks the best of the three. In practice quick sort is usually faster. A computer reads memory fastest when the places sit close together, and heap sort keeps jumping from position i to 2i + 1, far away in a long array. So heap sort is chosen where its promises matter more than its speed.',
  ],

  figures: [
    {
      figure: 'heap-sort-rounds',
      caption:
        'The first round of heap sort on [40, 70, 20, 90, 10, 60]. The top of the max-heap, 90, swaps with the last value and is in its final place; 20, now on top, sifts down, and 70 rises to the top.',
    },
  ],

  walkthrough: {
    intro: 'Heap sort on the lesson’s array, printing the heap after heapify and the two parts of the array after every round.',
    code: {
      javascript: `function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}

function heapSort(items) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i, items.length)
  }
  console.log('heap: ' + items.join(' '))
  for (let end = items.length - 1; end > 0; end--) {
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    siftDown(items, 0, end)
    console.log(items.slice(0, end).join(' ') + ' | ' + items.slice(end).join(' '))
  }
}

const numbers = [40, 70, 20, 90, 10, 60]
heapSort(numbers)
console.log(numbers.join(' '))
`,
    },
    steps: [
      { lines: [36, 37], text: 'The array to sort, passed to heapSort, which changes that same array.' },
      { lines: [22, 23], text: 'Heapify: the last parent node of six values is at position 2. The loop goes from 2 back to 0.' },
      { lines: [24], text: 'Each parent node is sifted down within the whole array.' },
      { lines: [1, 5], text: 'Inside siftDown: the positions of the two children, and largest, starting at i.' },
      { lines: [6, 11], text: 'A child inside the heap part that is bigger than the largest so far becomes the new largest.' },
      { lines: [12, 14], text: 'If neither child is bigger, the value belongs here: stop.' },
      { lines: [15, 18], text: 'Otherwise swap with the bigger child and carry on from its position.' },
      { lines: [26], text: 'It prints heap: 90 70 60 40 10 20, a max-heap with 90 on top.' },
      { lines: [27, 30], text: 'Round 1: end is 5. The top, 90, swaps with 20 and is in its final place.' },
      { lines: [31], text: 'Sift 20 down with size 5, so position 5 is left alone. 20 swaps with 70, then with 40.' },
      { lines: [32], text: 'It prints the heap part, a bar, and the sorted part: 70 40 60 20 10 | 90.' },
      { lines: [27, 32], text: 'Each round end goes down by one, and one more value joins the sorted part. The loop stops when end reaches 0.' },
      { lines: [38], text: 'It prints the sorted array: 10 20 40 60 70 90.' },
    ],
    output: ['heap: 90 70 60 40 10 20', '70 40 60 20 10 | 90', '60 40 10 20 | 70 90', '40 20 10 | 60 70 90', '20 10 | 40 60 70 90', '10 | 20 40 60 70 90', '10 20 40 60 70 90'],
  },

  complexity: {
    time: {
      summary: 'O(n) to heapify, then n − 1 rounds of one swap and one sift down of at most log₂ n levels: O(n log n).',
      best: 'With different values there is no lucky order: even a sorted array costs O(n log n). Only values that are all equal finish sooner.',
      average: 'About 2n log₂ n comparisons: the value swapped to the top is small, so it usually sinks nearly to the bottom.',
      worst: 'O(n log n): every sift down goes the full height of the heap.',
      growth: { best: 'linearithmic', average: 'linearithmic', worst: 'linearithmic' },
      why: [
        'Heapify is O(n), as the last lesson showed.',
        'Each of the n − 1 rounds sifts down at most log₂ n levels, with two comparisons on each.',
        'The rounds dominate: O(n log n), whatever the order of the values.',
      ],
    },
    space: {
      summary: 'A few variables, whatever the size of the array: heap sort works in place.',
      growth: 'constant',
      why: [
        'The heap part and the sorted part share the array that was given.',
        'siftDown is a loop, not a recursive function, so the call stack does not grow.',
        'Merge sort needs a second array of n places for the same job.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Never slower than O(n log n), whatever the input: it has no bad case, unlike quick sort.',
      'Sorts in place with O(1) extra memory, unlike merge sort.',
      'No recursion, so it can never overflow the call stack.',
      'After k rounds the k largest values are already in their final places, so it can stop early when only those are wanted.',
    ],
    cons: [
      'Not stable: equal values can change order.',
      'Not adaptive: an array that is already nearly sorted takes as long as any other.',
      'Usually slower than quick sort in practice, because it jumps around the array instead of reading neighbouring places.',
    ],
  },

  mistakes: [
    {
      title: 'Using a min-heap to sort smallest first',
      text: 'With a min-heap, each round swaps the smallest value left to the end, so the array ends up largest first. To sort smallest first in place, build a max-heap: siftDown must move the bigger child up.',
      wrong: {
        javascript: `function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < size && items[left] < items[smallest]) {
      smallest = left
    }
    if (right < size && items[right] < items[smallest]) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = items[i]
    items[i] = items[smallest]
    items[smallest] = held
    i = smallest
  }
}

function heapSort(items) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i, items.length)
  }
  for (let end = items.length - 1; end > 0; end--) {
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    siftDown(items, 0, end)
  }
}

const numbers = [40, 70, 20, 90, 10, 60]
heapSort(numbers)
console.log(numbers)
`,
      },
      right: {
        javascript: `function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}

function heapSort(items) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i, items.length)
  }
  for (let end = items.length - 1; end > 0; end--) {
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    siftDown(items, 0, end)
  }
}

const numbers = [40, 70, 20, 90, 10, 60]
heapSort(numbers)
console.log(numbers)
`,
      },
    },
    {
      title: 'Sifting down past the heap part',
      text: 'In the rounds, siftDown must be given the size of the heap part, `end`, not the length of the array. With the full length, a value being sifted down can swap with a finished value at the back and pull it into the heap again, and the array ends up in no useful order.',
      wrong: {
        javascript: `function heapSort(items) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i, items.length)
  }
  for (let end = items.length - 1; end > 0; end--) {
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    siftDown(items, 0, items.length)
  }
}
`,
      },
      right: {
        javascript: `function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}

function heapSort(items) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i, items.length)
  }
  for (let end = items.length - 1; end > 0; end--) {
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    siftDown(items, 0, end)
  }
}

const numbers = [40, 70, 20, 90, 10, 60]
heapSort(numbers)
console.log(numbers)
`,
      },
    },
    {
      title: 'Expecting equal values to keep their order',
      text: 'Heap sort is not stable. If a list of people was sorted by name and is then sorted by age with heap sort, people of the same age are no longer in name order. Use a stable sort, such as merge sort or JavaScript’s own sort, when that order matters.',
    },
  ],

  applications: [
    {
      title: 'The Linux kernel',
      text: 'The general sort function the Linux kernel uses for its own work is a heap sort. Inside an operating system, memory is precious and nothing may be slow on an unlucky input.',
    },
    {
      title: 'A safety net inside hybrid sorts',
      text: 'Introsort, a hybrid sort used by the sort functions of the GNU C++ library and of .NET, starts with quick sort and watches how deep its splitting goes. If quick sort is heading for its slow worst case, it switches to heap sort, so the whole sort stays O(n log n).',
    },
    {
      title: 'Sorting only the best few',
      text: 'When only the largest k of n values are wanted, in order, heap sort can stop after k rounds: heapify and k sift downs cost O(n + k log n). The partial_sort function of C++ is usually built on a heap in the same way.',
    },
  ],

  interview: [
    {
      id: 'heap-sort-steps',
      level: 'beginner',
      type: 'concept',
      question: 'Describe heap sort step by step. Why does it build a max-heap to sort smallest first?',
      expects:
        'Heapify into a max-heap in O(n). Then for end from n − 1 down to 1: swap positions 0 and end, and sift the new top down within the first end positions. A max-heap, because each round fills the back with the largest value left, in the place that round has just freed.',
      approach: 'Think of the array as a heap at the front and sorted values at the back, and say what one round does to each.',
      steps: [
        'Heapify: sift down every parent node, from the last back to the root node.',
        'Swap the top, the largest value, with the last position of the heap part. It is in its final place.',
        'Sift the new top down inside the shorter heap part.',
        'Repeat until the heap part holds one value, the smallest.',
      ],
      why: 'Every round puts the largest value of the heap part just in front of the sorted part, so the sorted part grows from the back in order.',
      alternatives: ['With a min-heap the same steps sort largest first.'],
      hints: ['Where does the largest value of the whole array have to end up?', 'Which position does each round free?'],
      followUps: ['How many swaps happen in the rounds for n values?', 'Why does heapify go from the last parent node backwards?'],
    },
    {
      id: 'heap-sort-compare',
      level: 'intermediate',
      type: 'concept',
      question: 'Heap sort, merge sort and quick sort all take O(n log n) time on average. When would you choose heap sort, and when would you not?',
      expects:
        'Heap sort when memory is tight and a slow worst case is not acceptable: O(n log n) always, O(1) extra memory. Not when stability matters (merge sort), and usually not for plain speed, where quick sort wins. Mention introsort, which falls back on heap sort.',
      approach: 'Compare the three on worst case, extra memory, stability and speed in practice.',
      steps: [
        'Worst case: merge sort and heap sort O(n log n); quick sort O(n²).',
        'Extra memory: merge sort O(n); quick sort O(log n); heap sort O(1).',
        'Stable: only merge sort.',
        'In practice quick sort is usually fastest, because it reads neighbouring places.',
      ],
      why: 'Heap sort trades stability and some everyday speed for guarantees on both time and memory.',
      alternatives: ['In everyday JavaScript, the built-in sort is the sensible default: it is stable and O(n log n).'],
      hints: ['Which of the three can be slow on an unlucky input?', 'Which one needs a second array?'],
      followUps: ['What is introsort, and where does heap sort fit in it?', 'Can heap sort be made stable?'],
    },
    {
      id: 'heap-sort-code',
      level: 'intermediate',
      type: 'coding',
      question: 'Write heap sort for an array of numbers, sorting it in place, smallest first. Write it as `heapSort(items)`, returning the array.',
      expects: 'A siftDown that takes a size, a heapify loop from Math.floor(n / 2) − 1 down to 0, and rounds that swap the top to position end and sift down within end.',
      approach: 'Write siftDown first, with the size of the heap part as a parameter. Then the two loops are short.',
      steps: [
        'siftDown(items, i, size): while a child inside size is bigger, swap with the bigger child.',
        'Heapify: for i from Math.floor(n / 2) − 1 down to 0, sift down with size n.',
        'Rounds: for end from n − 1 down to 1, swap positions 0 and end, then sift down from 0 with size end.',
      ],
      code: {
        javascript: `function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}

function heapSort(items) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i, items.length)
  }
  for (let end = items.length - 1; end > 0; end--) {
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    siftDown(items, 0, end)
  }
  return items
}

console.log(heapSort([5, -2, 9, 0, 5, 1]))
`,
      },
      why: 'Each round moves the largest value of the heap part just in front of the sorted part and repairs the heap in the rest.',
      complexity: { time: 'O(n log n) in every case.', space: 'O(1) extra.' },
      alternatives: ['siftDown can be written as a recursive function, at the cost of O(log n) frames on the call stack.'],
      hints: ['What does siftDown need to know so that it leaves the sorted part alone?', 'Where does heapify start?'],
      run: {
        kind: 'function',
        functionName: 'heapSort',
        starter: {
          javascript: `function heapSort(items) {
  // Sort items in place, smallest first, with a max-heap, and return the array.
  return items
}
`,
        },
        tests: [
          { args: [[5, -2, 9, 0, 5, 1]], returns: [-2, 0, 1, 5, 5, 9] },
          { args: [[]], returns: [] },
          { args: [[1]], returns: [1] },
          { args: [[3, 3, 3]], returns: [3, 3, 3] },
          { args: [[9, 8, 7, 6, 5, 4, 3, 2, 1]], returns: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
          { args: [[1, 2, 3]], returns: [1, 2, 3] },
        ],
      },
      followUps: ['How would you sort largest first?', 'How would you sort objects by one of their fields?'],
    },
  ],

  exercises: [
    {
      id: 'heap-sort-largest-first',
      title: 'Largest first',
      level: 'intermediate',
      kind: 'function',
      functionName: 'sortLargestFirst',
      prompt: [
        'Write a function `sortLargestFirst(items)` that sorts the array in place with heap sort so that the largest value comes first, and returns it.',
        'Do not use JavaScript’s own sort. Think about which kind of heap puts the largest value at the front when the rounds are over.',
      ],
      examples: [
        { input: 'sortLargestFirst([5, 3, 8, 1])', output: '[8, 5, 3, 1]' },
        { input: 'sortLargestFirst([])', output: '[]' },
      ],
      constraints: ['The array holds 0 to 50 whole numbers, which may be negative or repeated.', 'Use O(1) extra memory: no second array.'],
      starter: {
        javascript: `function sortLargestFirst(items) {
  // Your code here
  return items
}
`,
      },
      tests: [
        { args: [[5, 3, 8, 1]], returns: [8, 5, 3, 1] },
        { args: [[]], returns: [] },
        { args: [[7]], returns: [7] },
        { args: [[2, 2, 1, 2]], returns: [2, 2, 2, 1] },
        { args: [[-3, 0, -1, 4]], returns: [4, 0, -1, -3] },
        { args: [[1, 2, 3, 4, 5, 6]], returns: [6, 5, 4, 3, 2, 1] },
      ],
      hints: [
        'Heap sort fills the array from the back. Which value should go to the back this time?',
        'A min-heap sends the smallest value left to the end each round.',
        'Copy heap sort and turn both comparisons in siftDown round: move the smaller child up.',
      ],
      solutions: [
        {
          title: 'Heap sort with a min-heap',
          code: {
            javascript: `function sortLargestFirst(items) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i, items.length)
  }
  for (let end = items.length - 1; end > 0; end--) {
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    siftDown(items, 0, end)
  }
  return items
}

function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < size && items[left] < items[smallest]) {
      smallest = left
    }
    if (right < size && items[right] < items[smallest]) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = items[i]
    items[i] = items[smallest]
    items[smallest] = held
    i = smallest
  }
}
`,
          },
          explanation: 'The same two phases with a min-heap. Each round swaps the smallest value left to the end of the heap part, so the largest values end up at the front.',
          complexity: { time: 'O(n log n).', space: 'O(1).' },
        },
        {
          title: 'Ordinary heap sort, then turn it round',
          code: {
            javascript: `function sortLargestFirst(items) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i, items.length)
  }
  for (let end = items.length - 1; end > 0; end--) {
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    siftDown(items, 0, end)
  }
  let left = 0
  let right = items.length - 1
  while (left < right) {
    const held = items[left]
    items[left] = items[right]
    items[right] = held
    left = left + 1
    right = right - 1
  }
  return items
}

function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}
`,
          },
          explanation: 'Sort smallest first with the usual max-heap, then turn the array round with two pointers. The extra O(n) pass is dominated by the sort.',
          complexity: { time: 'O(n log n).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'heap-sort-stop-early',
      title: 'Stop after k rounds',
      level: 'intermediate',
      kind: 'function',
      functionName: 'largestInOrder',
      prompt: [
        'Write a function `largestInOrder(items, k)` that returns a new array of the k largest values of `items`, largest first.',
        'Use heap sort, but stop early: after heapify, each round puts the next largest value in its final place, so k rounds are enough. You may change `items` as you go.',
      ],
      examples: [
        { input: 'largestInOrder([40, 70, 20, 90, 10, 60], 2)', output: '[90, 70]' },
        { input: 'largestInOrder([3, 9], 0)', output: '[]' },
      ],
      constraints: ['k is a whole number from 0 to the length of the array.', 'Values may be negative or repeated.'],
      starter: {
        javascript: `function largestInOrder(items, k) {
  // Your code here
  return items.slice(0, k)
}
`,
      },
      tests: [
        { args: [[40, 70, 20, 90, 10, 60], 2], returns: [90, 70] },
        { args: [[5, 1, 4], 3], returns: [5, 4, 1] },
        { args: [[3, 9], 0], returns: [] },
        { args: [[], 0], returns: [] },
        { args: [[7, 7, 2, 7], 2], returns: [7, 7] },
        { args: [[-4, -1, -9, -2], 3], returns: [-1, -2, -4] },
      ],
      hints: [
        'Heapify into a max-heap first, exactly as heap sort does.',
        'In round r, counting from 0, the top goes to position items.length − 1 − r.',
        'After each round, push the value that has just reached its final place onto the answer.',
      ],
      solutions: [
        {
          title: 'Heap sort, stopped after k rounds',
          code: {
            javascript: `function largestInOrder(items, k) {
  for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
    siftDown(items, i, items.length)
  }
  const found = []
  for (let round = 0; round < k; round++) {
    const end = items.length - 1 - round
    const held = items[0]
    items[0] = items[end]
    items[end] = held
    siftDown(items, 0, end)
    found.push(items[end])
  }
  return found
}

function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}
`,
          },
          explanation: 'Heapify costs O(n), and each round O(log n), so k rounds cost O(k log n): much less than sorting everything when k is small. When k is the whole length, the last round swaps position 0 with itself, which is harmless.',
          complexity: { time: 'O(n + k log n).', space: 'O(k) for the answer.' },
        },
        {
          title: 'Sort a copy, then take the front',
          code: {
            javascript: `function largestInOrder(items, k) {
  const sorted = [...items].sort((a, b) => b - a)
  return sorted.slice(0, k)
}
`,
          },
          explanation: 'Simpler: sort a copy largest first with JavaScript’s own sort and keep the first k. It sorts all n values, even when k is 1.',
          complexity: { time: 'O(n log n).', space: 'O(n) for the copy.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'heap-sort',
    input: { numbers: [40, 70, 20, 90, 10, 60] },
    intro: 'Heap sort on the lesson’s array, drawn as a tree and as an array. Watch heapify bring 90 to the top, then each round send the top to the end of the heap part.',
  },

  experiment: {
    visualizer: 'heap-sort',
    intro: 'Choose an array and run heap sort on it. The heap part is drawn as a tree; the sorted part grows at the back.',
    tasks: [
      'Write down the max-heap you expect the example to give after heapify. Check it at the step where the first top is swapped to the end.',
      'Run “Already sorted”, then “Reversed”. Predict which needs fewer comparisons, then compare the counts.',
      'Run “Many duplicates”, whose equal values are tagged a, b and c. Predict whether they keep their order, then read the last step.',
      'Use [5, 5]. Predict how many rounds there are and whether the two 5s change places, then check.',
    ],
  },

  quiz: [
    {
      id: 'heap-sort-quiz-max',
      type: 'choice',
      question: 'To sort an array smallest first in place, which kind of heap does heap sort build?',
      options: [
        { text: 'A max-heap, because each round sends the largest value left to the end of the heap part.', correct: true, why: 'The back of the array fills first, with the largest value left: the top of a max-heap.' },
        { text: 'A min-heap, because the smallest value comes first in the result.', why: 'The smallest value belongs at position 0, where the heap lives, so taking it out would need a second array.' },
        { text: 'Either kind: the result is the same.', why: 'With a min-heap the same steps send the smallest value to the end, so the array ends up largest first.' },
        { text: 'No heap at all: it only swaps neighbouring values.', why: 'That is bubble sort. Heap sort’s swaps jump from the top to the end of the heap part.' },
      ],
    },
    {
      id: 'heap-sort-quiz-round',
      type: 'output',
      question: 'This program heapifies an array, then does one round of heap sort. What does it print?',
      code: {
        javascript: `function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}

const items = [2, 9, 4, 7]
for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
  siftDown(items, i, items.length)
}
console.log(items.join(' '))

const end = items.length - 1
const held = items[0]
items[0] = items[end]
items[end] = held
siftDown(items, 0, end)
console.log(items.join(' '))
`,
      },
      answer: ['9 7 4 2', '7 2 4 9'],
      why: 'Heapify leaves 9 above its child 7, then sifts 2 down past 9 and 7: 9 7 4 2. The round swaps 9 with the last value, 2, and sifts 2 down within three positions, past 7: 7 2 4 9.',
    },
    {
      id: 'heap-sort-quiz-build',
      type: 'bug',
      question: 'This should print 1 2 3 4 5. It prints 1 2 4 5 3. Which line is wrong?',
      code: {
        javascript: `function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}

const items = [1, 2, 3, 4, 5]
for (let i = 0; i < Math.floor(items.length / 2); i++) {
  siftDown(items, i, items.length)
}
for (let end = items.length - 1; end > 0; end--) {
  const held = items[0]
  items[0] = items[end]
  items[end] = held
  siftDown(items, 0, end)
}
console.log(items.join(' '))
`,
      },
      line: 23,
      fixed: {
        javascript: `function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}

const items = [1, 2, 3, 4, 5]
for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
  siftDown(items, i, items.length)
}
for (let end = items.length - 1; end > 0; end--) {
  const held = items[0]
  items[0] = items[end]
  items[end] = held
  siftDown(items, 0, end)
}
console.log(items.join(' '))
`,
      },
      fixedPrints: ['1 2 3 4 5'],
      why: 'Heapify must go from the last parent node back to the root node. Going from the top down fixes the root node before the values below it are in heap order, so 5 never reaches the top.',
    },
    {
      id: 'heap-sort-quiz-size',
      type: 'blank',
      question: 'Fill in the gap so that each round sifts down inside the heap part only, and the program prints 1 2 3 4 5.',
      code: {
        javascript: `function siftDown(items, i, size) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let largest = i
    if (left < size && items[left] > items[largest]) {
      largest = left
    }
    if (right < size && items[right] > items[largest]) {
      largest = right
    }
    if (largest === i) {
      return
    }
    const held = items[i]
    items[i] = items[largest]
    items[largest] = held
    i = largest
  }
}

const items = [3, 5, 1, 4, 2]
for (let i = Math.floor(items.length / 2) - 1; i >= 0; i--) {
  siftDown(items, i, items.length)
}
for (let end = items.length - 1; end > 0; end--) {
  const held = items[0]
  items[0] = items[end]
  items[end] = held
  siftDown(items, 0, ___)
}
console.log(items.join(' '))
`,
      },
      answers: ['end'],
      prints: ['1 2 3 4 5'],
      why: 'After the swap, the heap part is positions 0 to end − 1: end values. items.length would let the sift pull finished values back into the heap.',
    },
    {
      id: 'heap-sort-quiz-steps',
      type: 'order',
      question: 'Put the steps of heap sort in order.',
      steps: [
        'Heapify the whole array into a max-heap.',
        'Swap the top with the last value of the heap part.',
        'Make the heap part one value shorter.',
        'Sift the new top down inside the heap part.',
        'Repeat the last three steps until the heap part holds one value.',
      ],
      why: 'The heap must exist before its top is taken, and the heap part must shrink before the sift down, or the finished value would be pulled back in.',
    },
    {
      id: 'heap-sort-quiz-compare',
      type: 'choice',
      question: 'Which of these is true of heap sort?',
      options: [
        { text: 'It takes O(n log n) time even in its worst case, with O(1) extra memory.', correct: true, why: 'Heapify is O(n) and each round is at most O(log n), all inside the one array.' },
        { text: 'It is stable, like merge sort.', why: 'The swap from the top to the end jumps over equal values, so they can change order.' },
        { text: 'It takes O(n) time on an array that is already sorted.', why: 'Heap sort is not adaptive: a sorted array is still heapified, and every round still sifts down.' },
        { text: 'It needs a second array of n places, like merge sort.', why: 'The heap part and the sorted part share one array; only a few variables are extra.' },
      ],
    },
  ],

  takeaways: [
    'Heap sort heapifies the array into a max-heap, then again and again swaps the top to the end of the heap part and sifts down in the smaller heap.',
    'The array holds two parts: the heap at the front, shrinking, and the sorted values at the back, growing.',
    'It takes O(n log n) time in every case and O(1) extra memory.',
    'It is not stable and not adaptive, and in practice it is usually slower than quick sort.',
    'It is the safety net inside introsort, and it can stop after k rounds when only the k largest values are wanted.',
  ],

  related: [
    { lesson: 'building-a-heap', why: 'Heapify, the first phase of heap sort.' },
    { lesson: 'merge-sort', why: 'The other O(n log n) sort with no bad case: stable, but it needs a second array.' },
    { lesson: 'quick-sort', why: 'Usually faster in practice, with a bad worst case that heap sort rescues inside introsort.' },
    { lesson: 'priority-queues', why: 'More jobs for a heap: the k largest values and merging sorted lists.' },
  ],
}
