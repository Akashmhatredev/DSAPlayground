// Lesson 6 of "Heaps and priority queues". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'priority-queues',
  module: 'heaps',
  title: 'Priority queues at work: the k largest and merging lists',
  summary:
    'Two classic jobs for a priority queue: the k largest values, kept in a min-heap of size k in O(n log k), and merging k sorted lists by keeping the front of each in a min-heap.',

  terms: [
    {
      term: 'top-k',
      meaning: 'The problem of finding the k largest values of a collection, or the k smallest, such as the ten highest scores out of a million.',
    },
    {
      term: 'k-way merge',
      meaning: 'Merging k sorted lists into one sorted list in a single pass, by keeping the front value of each list in a min-heap and taking the smallest again and again.',
    },
  ],

  intro: [
    'A priority queue hands you the most important item next, and a heap does it in O(log n) for each insert and each take. This last heap lesson puts that to work on two jobs that come up again and again, in programs and in interviews.',
    'The first is finding the k largest values among many, without sorting them all. The second is merging several sorted lists into one. Both use a small heap that never holds more than k items, however much data goes past.',
  ],

  why: [
    'A game has a million scores and wants to show the ten best. Sorting a million scores takes about a million × log₂ of a million, some 20 million comparisons, and almost all of that work orders scores nobody will see. And sometimes the values cannot all be held at once: they arrive one by one, like plays of songs through the day.',
    'Merging comes up whenever data is already sorted in pieces. A database sorting a table too big for its memory sorts one chunk at a time, saves each sorted chunk, and must then merge all the chunks into one. Merging many lists at once needs a quick way to find the smallest front, again and again.',
  ],

  analogy: [
    'Picture a small hospital ward with only three beds. It must always hold the three most urgent patients who have arrived so far. The nurse does not need to watch everyone: she only keeps an eye on the least urgent patient in a bed. When a new patient arrives, she compares them with that one. A more urgent newcomer takes the bed, and the least urgent patient goes home. A less urgent newcomer goes home straight away.',
    'At the end of the day the three beds hold the three most urgent patients of the whole day, and the nurse made one comparison for most arrivals. The patient she watches is the top of a min-heap: the smallest of the ones kept, the one every newcomer has to beat.',
  ],

  beginner: [
    'Finding the k largest values, or the k smallest, is called the **top-k** problem. The trick is a min-heap that holds at most k values: the k largest seen so far. Its top is the smallest of them, the one to beat.',
    {
      type: 'list',
      ordered: true,
      items: [
        'Go through the numbers one at a time.',
        'While the heap holds fewer than k values, insert the number.',
        'Otherwise, compare the number with the top. If it is bigger, it replaces the top, which is dropped, and sifts down to its place. If not, skip it: it cannot be one of the k largest.',
        'At the end, the heap holds the k largest values.',
      ],
    },
    'Here are the 3 largest of [5, 12, 3, 8, 20, 7, 15, 1]. The heap is written as its array, top first.',
    {
      type: 'table',
      caption: 'The 3 largest of [5, 12, 3, 8, 20, 7, 15, 1], with a min-heap of size 3',
      head: ['Number', 'What happens', 'The heap'],
      rows: [
        ['5', 'Room in the heap: insert it.', '5'],
        ['12', 'Room: insert it.', '5 12'],
        ['3', 'Room: insert it; it sifts up to the top.', '3 12 5'],
        ['8', 'Bigger than the top, 3: 8 replaces it and sifts down.', '5 12 8'],
        ['20', 'Bigger than 5: 20 replaces it and sifts down.', '8 12 20'],
        ['7', 'Not bigger than 8: skip it.', '8 12 20'],
        ['15', 'Bigger than 8: 15 replaces it and sifts down.', '12 15 20'],
        ['1', 'Not bigger than 12: skip it.', '12 15 20'],
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `function topK(numbers, k) {
  const heap = []
  for (const number of numbers) {
    if (heap.length < k) {
      insert(heap, number)
    } else if (number > heap[0]) {
      heap[0] = number
      siftDown(heap, 0)
    }
  }
  return heap
}

function insert(heap, value) {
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

function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < heap.length && heap[left] < heap[smallest]) {
      smallest = left
    }
    if (right < heap.length && heap[right] < heap[smallest]) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[smallest]
    heap[smallest] = held
    i = smallest
  }
}

const largest = topK([5, 12, 3, 8, 20, 7, 15, 1], 3)
console.log(largest.sort((a, b) => b - a).join(' '))
`,
      },
      caption: 'Prints 20 15 12.',
    },
    'The heap is not in order, only in heap order, so the last line sorts its k values, largest first, before printing them. Sorting k values is cheap when k is small.',
    'The second job is the **k-way merge**: merging k sorted lists into one. The smallest value of all must be at the front of one of the lists, so keep the front of every list in a min-heap. Take the top, the smallest front, and put it on the merged list. Then insert the next value from the list it came from, so that list has a front in the heap again. Repeat until the heap is empty.',
    'For [1, 4, 9], [2, 3, 10] and [5, 6], the heap starts with 1, 2 and 5. Take 1; its list sends in 4. Take 2; its list sends in 3. Take 3, and 10 goes in. Take 4, 5 and 6 the same way; a list with nothing left sends nothing. Then 9 and 10.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the ward',
      text: 'Merging is the hospital again: three doctors each have a list of patients in order of appointment time. To make one list for the day, the receptionist only ever compares the first patient on each list, and calls the earliest.',
    },
  ],

  technical: [
    'JavaScript has no built-in priority queue. You build one on a heap: an array, plus insert, take the top and peek, as the last lessons wrote them, or use a package someone else wrote. Sorting the array before every take also works, but costs O(n log n) each time instead of O(log n).',
    'In real programs the heap holds objects, such as `{ value, list, index }` in the merge, and compares one field. Equal priorities come out in no particular order, because a heap is not stable. When ties must come out in the order they arrived, store a counter with each item and compare it when the priorities are equal.',
    'The k smallest is the mirror image: a max-heap of size k, whose top is the largest kept. The heap is turned the other way from what you want, because its top must be the value that leaves next.',
    'The cost of top-k. Each number costs one comparison with the top and at most one sift down through k values: O(n log k), with only k values in memory. Sorting everything costs O(n log n) and holds all n. If k is 0, nothing is kept; if k is n or more, everything is.',
    'The cost of the k-way merge. With N values in k lists, each value goes into the heap once and comes out once, and the heap never holds more than k entries: O(N log k) time and O(k) memory besides the result. Merging the lists one by one into a growing result would cost O(N × k).',
    'A running median, the middle value of all the numbers so far, can be kept with two heaps:',
    {
      type: 'list',
      items: [
        'A max-heap holds the smaller half of the numbers, and a min-heap the larger half.',
        'Each new number goes into one of them, and if one heap gets two bigger than the other, its top moves across.',
        'The median is the top of the bigger heap, or halfway between the two tops when they are the same size. Each new number costs O(log n).',
      ],
    },
  ],

  figures: [
    {
      figure: 'merge-fronts',
      caption:
        'A k-way merge of three sorted lists. The min-heap holds the front of each list. Its top, 1, goes to the merged list, and 4, the next value of list 0, takes its place in the heap.',
    },
  ],

  walkthrough: {
    intro: 'A k-way merge of the lesson’s three lists. Each entry in the heap remembers its value, which list it came from and its position there.',
    code: {
      javascript: `function insert(heap, entry) {
  heap.push(entry)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent].value <= heap[i].value) {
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
    siftDown(heap, 0)
  }
  return top
}

function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < heap.length && heap[left].value < heap[smallest].value) {
      smallest = left
    }
    if (right < heap.length && heap[right].value < heap[smallest].value) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[smallest]
    heap[smallest] = held
    i = smallest
  }
}

function mergeLists(lists) {
  const heap = []
  for (let list = 0; list < lists.length; list++) {
    if (lists[list].length > 0) {
      insert(heap, { value: lists[list][0], list: list, index: 0 })
    }
  }
  const merged = []
  while (heap.length > 0) {
    const front = extractTop(heap)
    merged.push(front.value)
    const next = front.index + 1
    if (next < lists[front.list].length) {
      insert(heap, { value: lists[front.list][next], list: front.list, index: next })
    }
  }
  return merged
}

const lists = [[1, 4, 9], [2, 3, 10], [5, 6]]
console.log(mergeLists(lists).join(' '))
`,
    },
    steps: [
      { lines: [66, 67], text: 'Three sorted lists of different lengths, passed to mergeLists.' },
      { lines: [47, 48], text: 'The heap starts empty. It will hold at most one entry per list.' },
      { lines: [49, 53], text: 'The front of every non-empty list goes in, with its list number and its position, 0.' },
      { lines: [1, 14], text: 'insert sifts the new entry up while its value is smaller than its parent’s. The heap now holds 1, 2 and 5.' },
      { lines: [54, 56], text: 'While the heap is not empty, take the entry with the smallest value: 1, from list 0.' },
      { lines: [16, 24], text: 'extractTop keeps the top, moves the last entry up to position 0 and sifts it down.' },
      { lines: [26, 45], text: 'siftDown swaps the entry with its smaller child until neither child is smaller, comparing the value fields.' },
      { lines: [57], text: '1 goes on the end of the merged list.' },
      { lines: [58, 61], text: 'Position 1 of list 0 holds 4, so 4 goes into the heap: list 0 has a front there again.' },
      { lines: [55, 61], text: 'The loop takes 2, 3, 4, 5 and 6 the same way, each list sending in its next value. List 2 runs out after 6, so nothing replaces it. Then 9 and 10.' },
      { lines: [63], text: 'The heap is empty: every value has been taken.' },
      { lines: [67], text: 'It prints 1 2 3 4 5 6 9 10.' },
    ],
    output: ['1 2 3 4 5 6 9 10'],
  },

  complexity: {
    time: {
      summary: 'For the k largest of n numbers: O(n log k). For a fixed k, such as the ten best, the work grows in step with n.',
      best: 'The numbers arrive largest first: after the first k, each one loses to the top in a single comparison.',
      average: 'Most numbers cost one comparison, and some a sift down through only k values: at most O(n log k).',
      worst: 'Every number beats the top and sifts down: n × log₂ k steps, still in step with n for a fixed k.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each number is compared with the top once, and a sift down in a heap of k values goes at most log₂ k levels.',
        'log₂ 10 is about 3, so for the ten best the cost is a few steps per number.',
        'If k grows with n, as for the larger half, it becomes O(n log n), no better than sorting.',
      ],
    },
    space: {
      summary: 'The heap holds at most k values, however many numbers go past.',
      growth: 'constant',
      why: [
        'Only the k best so far are kept; every other number is looked at once and forgotten.',
        'So for a fixed k the memory does not grow with n. Sorting first would need all n numbers in memory.',
      ],
    },
  },

  prosCons: {
    pros: [
      'The k largest of n numbers in O(n log k), much less than sorting when k is small.',
      'Only k values in memory, so the numbers can arrive one at a time.',
      'A k-way merge takes each value once, in O(N log k), however the values are spread over the lists.',
      'The same small set of heap functions solves both jobs.',
    ],
    cons: [
      'JavaScript has no priority queue built in, so you must write or borrow the heap code.',
      'The k values come out in heap order, not sorted; sorting them is an extra step.',
      'For a small array, sorting a copy is simpler to write and fast enough.',
    ],
  },

  mistakes: [
    {
      title: 'Using a max-heap for the k largest',
      text: 'It feels natural to keep the largest values in a max-heap, but then the top is the biggest kept, and the value that should leave, the smallest kept, is buried at the bottom. The heap for the k largest is a min-heap, so the one to beat is always on top.',
    },
    {
      title: 'Letting the heap grow past k',
      text: 'Inserting every number and only trimming at the end keeps all n values in the heap, which costs O(n log n) time and O(n) memory: no better than sorting. Compare with the top first, and only replace it when the newcomer is bigger.',
      wrong: {
        javascript: `function topK(numbers, k) {
  const heap = []
  for (const number of numbers) {
    insert(heap, number)
  }
  return heap.slice(0, k)
}
`,
      },
      right: {
        javascript: `function topK(numbers, k) {
  const heap = []
  for (const number of numbers) {
    if (heap.length < k) {
      insert(heap, number)
    } else if (number > heap[0]) {
      heap[0] = number
      siftDown(heap, 0)
    }
  }
  return heap
}

function insert(heap, value) {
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

function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < heap.length && heap[left] < heap[smallest]) {
      smallest = left
    }
    if (right < heap.length && heap[right] < heap[smallest]) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[smallest]
    heap[smallest] = held
    i = smallest
  }
}

console.log(topK([4, 9, 2, 7], 2).sort((a, b) => b - a).join(' '))
`,
      },
    },
    {
      title: 'Forgetting which list a value came from',
      text: 'In a k-way merge, the heap must remember where each value came from, or there is no way to know which list should send in its next value. Store the list number and the position with the value, as the walkthrough does.',
    },
  ],

  applications: [
    {
      title: 'The most played songs',
      text: 'A music service that shows the ten most played songs of the day can count the plays of each song with a hash map, then run top-k over the counts with a min-heap of size 10.',
    },
    {
      title: 'Sorting more than fits in memory',
      text: 'Databases sort tables bigger than their memory by sorting one chunk at a time and saving each sorted chunk to disk. A k-way merge then reads all the chunks at once, front by front, into one sorted result.',
    },
    {
      title: 'Doing the most important job next',
      text: 'Programs that run jobs or simulate events keep what is waiting in a priority queue: the most important job, or the event due soonest, is always on top and taken next.',
    },
  ],

  interview: [
    {
      id: 'priority-queues-kth',
      level: 'intermediate',
      type: 'coding',
      question: 'Return the k-th largest value of an array of n numbers, without sorting the whole array. Write it as `kthLargest(numbers, k)`; the starter gives you a min-heap’s insert and sift down.',
      expects: 'A min-heap of size k: insert the first k numbers, then replace the top whenever a number is bigger. The top is then the k-th largest. O(n log k) time, O(k) memory.',
      approach: 'If you kept the k largest values seen so far, which one of them would be the answer?',
      steps: [
        'Keep a min-heap of at most k values.',
        'Insert while it has fewer than k values.',
        'Afterwards, if a number is bigger than the top, replace the top and sift down.',
        'The top, the smallest of the k largest, is the answer.',
      ],
      code: {
        javascript: `function kthLargest(numbers, k) {
  const heap = []
  for (const number of numbers) {
    if (heap.length < k) {
      insert(heap, number)
    } else if (number > heap[0]) {
      heap[0] = number
      siftDown(heap, 0)
    }
  }
  return heap[0]
}

function insert(heap, value) {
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

function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < heap.length && heap[left] < heap[smallest]) {
      smallest = left
    }
    if (right < heap.length && heap[right] < heap[smallest]) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[smallest]
    heap[smallest] = held
    i = smallest
  }
}

console.log(kthLargest([5, 12, 3, 8, 20, 7, 15, 1], 3))
`,
      },
      why: 'The heap always holds the k largest values seen so far, so at the end its smallest value has exactly k − 1 values above it.',
      complexity: { time: 'O(n log k).', space: 'O(k).' },
      alternatives: ['Sort a copy, largest first, and take position k − 1: O(n log n).', 'Quickselect, a cousin of quick sort, is O(n) on average.'],
      hints: ['Which kind of heap has the k-th largest on top?', 'What should happen to a number smaller than the top?'],
      run: {
        kind: 'function',
        functionName: 'kthLargest',
        starter: {
          javascript: `function kthLargest(numbers, k) {
  // Return the k-th largest number, keeping a min-heap of the k largest so far.
  return numbers[0]
}

// Helpers for a min-heap of numbers: use them as they are.
function insert(heap, value) {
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

function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < heap.length && heap[left] < heap[smallest]) {
      smallest = left
    }
    if (right < heap.length && heap[right] < heap[smallest]) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[smallest]
    heap[smallest] = held
    i = smallest
  }
}
`,
        },
        tests: [
          { args: [[5, 12, 3, 8, 20, 7, 15, 1], 3], returns: 12 },
          { args: [[4], 1], returns: 4 },
          { args: [[3, 3, 3], 2], returns: 3 },
          { args: [[1, 2, 3, 4, 5], 5], returns: 1 },
          { args: [[-1, -5, -3], 1], returns: -1 },
          { args: [[7, 7, 9, 2], 2], returns: 7 },
        ],
      },
      followUps: ['What if the numbers arrive as a stream that never ends?', 'How would you find the k-th smallest?'],
    },
    {
      id: 'priority-queues-merge',
      level: 'intermediate',
      type: 'scenario',
      question: 'How do you merge k sorted lists with N values in all into one sorted list, and what does it cost?',
      expects: 'Put the front of each non-empty list in a min-heap, with its list and position. Take the smallest, append it, and insert the next value from its list. O(N log k) time, O(k) extra memory.',
      approach: 'Where can the smallest remaining value be? Only at the front of some list.',
      steps: [
        'Insert the first value of every non-empty list into a min-heap, remembering its list and position.',
        'Take the top, the smallest value left anywhere, and append it to the result.',
        'If its list has a next value, insert that.',
        'Repeat until the heap is empty.',
      ],
      why: 'The heap holds the smallest remaining value of each list, so its top is the smallest remaining overall.',
      complexity: { time: 'O(N log k): each of the N values enters and leaves a heap of at most k entries once.', space: 'O(k) for the heap, besides the N values of the answer.' },
      alternatives: ['Merge the lists in pairs, like the levels of merge sort: also O(N log k).', 'Join everything and sort: O(N log N).'],
      hints: ['How many candidates for the next value are there?', 'What must each heap entry remember?'],
      followUps: ['Why not merge the lists one by one into a growing result?'],
    },
    {
      id: 'priority-queues-median',
      level: 'advanced',
      type: 'concept',
      question: 'Numbers arrive one at a time. After each one, you must report the median of all numbers so far. How would you do it?',
      expects:
        'A max-heap of the smaller half and a min-heap of the larger half, kept within one of each other in size. The median is the top of the bigger heap, or the average of both tops. O(log n) per number.',
      approach: 'The median depends only on the values just below and just above the middle.',
      steps: [
        'Keep the smaller half in a max-heap and the larger half in a min-heap.',
        'Put each number in the max-heap if it is not bigger than that heap’s top, otherwise in the min-heap.',
        'If one heap has two more values than the other, move its top across.',
        'Read the median from the tops.',
      ],
      why: 'The two tops are exactly the values on either side of the middle.',
      alternatives: ['Keep a sorted array and insert with binary search: O(n) per number because of shifting.'],
      hints: ['Split the numbers into a lower half and an upper half.', 'Which value of the lower half do you need?'],
      followUps: ['How would you keep the median of the last 100 numbers only?'],
    },
    {
      id: 'priority-queues-unsorted',
      level: 'intermediate',
      type: 'complexity',
      question:
        'This priority queue is a plain array: adding pushes to the end, and taking reads the whole array to find the smallest. It is used to sort n numbers. How do the time and the memory grow with n?',
      snippet: {
        javascript: `function takeSmallest(queue) {
  let best = 0
  for (let i = 1; i < queue.length; i++) {
    if (queue[i] < queue[best]) {
      best = i
    }
  }
  const smallest = queue[best]
  queue[best] = queue[queue.length - 1]
  queue.pop()
  return smallest
}

function sortWithQueue(numbers) {
  const queue = []
  for (const number of numbers) {
    queue.push(number)
  }
  const sorted = []
  while (queue.length > 0) {
    sorted.push(takeSmallest(queue))
  }
  return sorted
}

console.log(sortWithQueue([5, 1, 4, 2, 3]).join(' '))
`,
      },
      expects:
        'Quadratic time and linear memory. Adding is O(1), but every take reads every number still waiting: n + (n − 1) + … + 1 reads, about n²/2. The queue and the answer hold n numbers. A strong answer adds that a min-heap makes each take O(log n), so the same job costs O(n log n), which is heap sort.',
      approach: 'Cost the two operations separately, then multiply each by the number of times it runs.',
      steps: [
        'The n pushes cost O(1) each: O(n) in all.',
        'Each take reads every number still waiting, so the takes read n numbers, then n − 1, and so on down to 1.',
        'That adds up to about n²/2 reads: quadratic. There is no lucky input, because every take reads the whole array.',
        'Memory: the queue holds up to n numbers and the answer n more, so O(n).',
        'With a min-heap, adding and taking are both O(log n), so n of each cost O(n log n).',
      ],
      why: 'A priority queue built on an unsorted array makes adding cheap and taking dear. Taking n times multiplies the dear part by n. A heap shares the cost out, at O(log n) for each operation.',
      complexity: { time: 'O(n²): every take reads the whole array. With a heap it would be O(n log n).', space: 'O(n) for the queue and the sorted answer.' },
      answer: { time: 'quadratic', space: 'linear' },
      alternatives: ['Keep the array sorted instead: taking is then cheap, but each add must shift values along to make room, O(n), so sorting this way is still O(n²).'],
      hints: ['What does one take cost when k numbers are waiting?', 'Add up those costs, from n waiting down to 1.', 'n + (n − 1) + … + 1 is about n²/2.'],
      followUps: ['Which sort is this, in disguise?', 'How would a min-heap change the cost of each take, and of the whole job?'],
    },
  ],

  exercises: [
    {
      id: 'priority-queues-kth-largest',
      title: 'The k-th largest',
      level: 'intermediate',
      kind: 'function',
      functionName: 'kthLargest',
      prompt: [
        'Write a function `kthLargest(numbers, k)` that returns the k-th largest value of `numbers`. Repeated values count separately: in [3, 3, 2], the 2nd largest is 3.',
        'Use a min-heap of size k. The starter gives you `insert` and `siftDown` for a min-heap of numbers.',
      ],
      examples: [
        { input: 'kthLargest([5, 12, 3, 8, 20, 7, 15, 1], 3)', output: '12' },
        { input: 'kthLargest([3, 3, 2], 2)', output: '3' },
      ],
      constraints: ['The array holds 1 to 50 whole numbers, which may be negative.', 'k is from 1 to the length of the array.'],
      starter: {
        javascript: `function kthLargest(numbers, k) {
  // Your code here
  return numbers[0]
}

// Helpers for a min-heap of numbers: do not change these.
function insert(heap, value) {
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

function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < heap.length && heap[left] < heap[smallest]) {
      smallest = left
    }
    if (right < heap.length && heap[right] < heap[smallest]) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[smallest]
    heap[smallest] = held
    i = smallest
  }
}
`,
      },
      tests: [
        { args: [[5, 12, 3, 8, 20, 7, 15, 1], 3], returns: 12 },
        { args: [[7], 1], returns: 7 },
        { args: [[3, 3, 2], 2], returns: 3 },
        { args: [[-1, -5, -3], 1], returns: -1 },
        { args: [[-1, -5, -3], 3], returns: -5 },
        { args: [[9, 1, 8, 2, 7], 5], returns: 1 },
      ],
      hints: [
        'Keep the k largest values seen so far in the heap.',
        'Once the heap is full, a number only gets in if it is bigger than the top.',
        'When every number has been seen, the answer is on top: heap[0].',
      ],
      solutions: [
        {
          title: 'A min-heap of the k largest',
          code: {
            javascript: `function kthLargest(numbers, k) {
  const heap = []
  for (const number of numbers) {
    if (heap.length < k) {
      insert(heap, number)
    } else if (number > heap[0]) {
      heap[0] = number
      siftDown(heap, 0)
    }
  }
  return heap[0]
}

function insert(heap, value) {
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

function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < heap.length && heap[left] < heap[smallest]) {
      smallest = left
    }
    if (right < heap.length && heap[right] < heap[smallest]) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[smallest]
    heap[smallest] = held
    i = smallest
  }
}
`,
          },
          explanation: 'The heap holds the k largest values seen so far, with the smallest of them on top. At the end that top has exactly k − 1 values above it, so it is the k-th largest.',
          complexity: { time: 'O(n log k).', space: 'O(k).' },
        },
        {
          title: 'Sort a copy',
          code: {
            javascript: `function kthLargest(numbers, k) {
  const sorted = [...numbers].sort((a, b) => b - a)
  return sorted[k - 1]
}
`,
          },
          explanation: 'Sort a copy largest first and read position k − 1. Short and clear, but it orders all n numbers to answer a question about one.',
          complexity: { time: 'O(n log n).', space: 'O(n).' },
        },
      ],
    },
    {
      id: 'priority-queues-merge-distinct',
      title: 'Merge without repeats',
      level: 'advanced',
      kind: 'function',
      functionName: 'mergeDistinct',
      prompt: [
        'Write a function `mergeDistinct(lists)` that merges sorted lists of numbers into one sorted array in which each value appears only once.',
        'Use a k-way merge. The starter gives you `insert` and `extractTop` for a min-heap of entries `{ value, list, index }`, ordered by `value`. Because values come out smallest first, a repeat is always equal to the last value you kept.',
      ],
      examples: [
        { input: 'mergeDistinct([[1, 4, 9], [2, 4, 10], [1, 5]])', output: '[1, 2, 4, 5, 9, 10]' },
        { input: 'mergeDistinct([])', output: '[]' },
      ],
      constraints: ['There are 0 to 10 lists, each sorted smallest first, and each may be empty.', 'Values are whole numbers and may be negative.'],
      starter: {
        javascript: `function mergeDistinct(lists) {
  // Your code here
  return []
}

// Helpers for a min-heap of { value, list, index }: do not change these.
function insert(heap, entry) {
  heap.push(entry)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent].value <= heap[i].value) {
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
      const left = 2 * i + 1
      const right = 2 * i + 2
      let smallest = i
      if (left < heap.length && heap[left].value < heap[smallest].value) {
        smallest = left
      }
      if (right < heap.length && heap[right].value < heap[smallest].value) {
        smallest = right
      }
      if (smallest === i) {
        break
      }
      const held = heap[i]
      heap[i] = heap[smallest]
      heap[smallest] = held
      i = smallest
    }
  }
  return top
}
`,
      },
      tests: [
        { args: [[[1, 4, 9], [2, 4, 10], [1, 5]]], returns: [1, 2, 4, 5, 9, 10] },
        { args: [[]], returns: [] },
        { args: [[[], [3]]], returns: [3] },
        { args: [[[2, 2, 2], [2]]], returns: [2] },
        { args: [[[-3, 0], [-5, 0, 7]]], returns: [-5, -3, 0, 7] },
        { args: [[[1, 2, 3]]], returns: [1, 2, 3] },
      ],
      hints: [
        'Start as the walkthrough does: the front of every non-empty list goes into the heap.',
        'Each time you take the top, insert the next value from the same list.',
        'Only push a value onto the answer if the answer is empty or its last value is different.',
      ],
      solutions: [
        {
          title: 'A k-way merge that skips repeats',
          code: {
            javascript: `function mergeDistinct(lists) {
  const heap = []
  for (let list = 0; list < lists.length; list++) {
    if (lists[list].length > 0) {
      insert(heap, { value: lists[list][0], list: list, index: 0 })
    }
  }
  const merged = []
  while (heap.length > 0) {
    const front = extractTop(heap)
    if (merged.length === 0 || merged[merged.length - 1] !== front.value) {
      merged.push(front.value)
    }
    const next = front.index + 1
    if (next < lists[front.list].length) {
      insert(heap, { value: lists[front.list][next], list: front.list, index: next })
    }
  }
  return merged
}

function insert(heap, entry) {
  heap.push(entry)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent].value <= heap[i].value) {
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
      const left = 2 * i + 1
      const right = 2 * i + 2
      let smallest = i
      if (left < heap.length && heap[left].value < heap[smallest].value) {
        smallest = left
      }
      if (right < heap.length && heap[right].value < heap[smallest].value) {
        smallest = right
      }
      if (smallest === i) {
        break
      }
      const held = heap[i]
      heap[i] = heap[smallest]
      heap[smallest] = held
      i = smallest
    }
  }
  return top
}
`,
          },
          explanation: 'The merge hands out values smallest first, so equal values come out one after another, from whichever lists hold them. Comparing each value with the last one kept is enough to drop every repeat.',
          complexity: { time: 'O(N log k) for N values in k lists.', space: 'O(k) for the heap, plus the answer.' },
        },
        {
          title: 'A set, then a sort',
          code: {
            javascript: `function mergeDistinct(lists) {
  const seen = new Set()
  for (const list of lists) {
    for (const value of list) {
      seen.add(value)
    }
  }
  return [...seen].sort((a, b) => a - b)
}
`,
          },
          explanation: 'Put every value in a hash set, which keeps each one once, then sort what is left. Simple, but it ignores the fact that the lists are already sorted.',
          complexity: { time: 'O(N log N).', space: 'O(N).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'top-k',
    input: { numbers: [5, 12, 3, 8, 20, 7, 15, 1], k: 3 },
    intro: 'The 3 largest of the lesson’s eight numbers. Watch the top of the heap, the one to beat: most numbers after the first three cost a single comparison with it.',
  },

  experiment: {
    visualizer: 'heap-lab',
    input: { start: [5, 12, 3], operation: 'insert' },
    intro: 'Your own min-heap, starting with 5, 12 and 3. Use it by hand as the heap of the 3 largest: insert a newcomer, then take the smallest to bring it back to three values.',
    tasks: [
      'Predict which value is on top, then read the smallest to check.',
      'A newcomer, 8, arrives. Insert it, then take the smallest. Predict which three values are left, then check.',
      'Now 1 arrives. Predict what inserting it and taking the smallest leaves. How does that compare with skipping 1?',
      'Merge [2, 9] and [4, 6] by hand: start a heap with 2 and 4, take the smallest, insert the next value from its list, and so on. Predict the order the values come out in.',
    ],
  },

  quiz: [
    {
      id: 'priority-queues-quiz-min',
      type: 'choice',
      question: 'To keep the 10 largest values of a long list, which heap do you keep, and why?',
      options: [
        { text: 'A min-heap of 10 values, so the smallest of the ten, the one to beat, is on top.', correct: true, why: 'Each newcomer is compared with the smallest kept, which is the value that leaves when a bigger one arrives.' },
        { text: 'A max-heap of 10 values, so the largest is on top.', why: 'The largest kept never leaves. The value to compare and drop, the smallest kept, would be buried inside.' },
        { text: 'A min-heap of every value, then take the top 10 times.', why: 'That keeps all n values, and taking the top of a min-heap gives the 10 smallest, not the largest.' },
        { text: 'No heap: compare each value with all ten kept.', why: 'That works, but each newcomer costs 10 comparisons instead of one.' },
      ],
    },
    {
      id: 'priority-queues-quiz-trace',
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

function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < heap.length && heap[left] < heap[smallest]) {
      smallest = left
    }
    if (right < heap.length && heap[right] < heap[smallest]) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[smallest]
    heap[smallest] = held
    i = smallest
  }
}

const heap = []
for (const number of [4, 1, 7, 3, 9]) {
  if (heap.length < 2) {
    insert(heap, number)
  } else if (number > heap[0]) {
    heap[0] = number
    siftDown(heap, 0)
  }
}
console.log(heap[0])
console.log(heap.length)
`,
      },
      answer: ['7', '2'],
      why: 'The heap keeps the 2 largest: 4 and 1 go in; 7 beats 1; 3 does not beat 4; 9 beats 4. It ends holding 7 and 9, with the smaller, 7, on top.',
    },
    {
      id: 'priority-queues-quiz-compare',
      type: 'bug',
      question: 'This should print the 3 largest, 20 15 12. It prints 12 5 1. Which line is wrong?',
      code: {
        javascript: `function topK(numbers, k) {
  const heap = []
  for (const number of numbers) {
    if (heap.length < k) {
      insert(heap, number)
    } else if (number < heap[0]) {
      heap[0] = number
      siftDown(heap, 0)
    }
  }
  return heap
}

function insert(heap, value) {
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

function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < heap.length && heap[left] < heap[smallest]) {
      smallest = left
    }
    if (right < heap.length && heap[right] < heap[smallest]) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[smallest]
    heap[smallest] = held
    i = smallest
  }
}

const largest = topK([5, 12, 3, 8, 20, 7, 15, 1], 3)
console.log(largest.sort((a, b) => b - a).join(' '))
`,
      },
      line: 6,
      fixed: {
        javascript: `function topK(numbers, k) {
  const heap = []
  for (const number of numbers) {
    if (heap.length < k) {
      insert(heap, number)
    } else if (number > heap[0]) {
      heap[0] = number
      siftDown(heap, 0)
    }
  }
  return heap
}

function insert(heap, value) {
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

function siftDown(heap, i) {
  while (true) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    let smallest = i
    if (left < heap.length && heap[left] < heap[smallest]) {
      smallest = left
    }
    if (right < heap.length && heap[right] < heap[smallest]) {
      smallest = right
    }
    if (smallest === i) {
      return
    }
    const held = heap[i]
    heap[i] = heap[smallest]
    heap[smallest] = held
    i = smallest
  }
}

const largest = topK([5, 12, 3, 8, 20, 7, 15, 1], 3)
console.log(largest.sort((a, b) => b - a).join(' '))
`,
      },
      fixedPrints: ['20 15 12'],
      why: 'A newcomer should replace the top only when it is bigger than the smallest kept. With <, smaller numbers push their way in and the big ones are thrown out.',
    },
    {
      id: 'priority-queues-quiz-next',
      type: 'blank',
      question: 'In this k-way merge, fill in the gap so that the next value of the same list goes into the heap, and the program prints 1 2 3 4 5 6.',
      code: {
        javascript: `function insert(heap, entry) {
  heap.push(entry)
  let i = heap.length - 1
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2)
    if (heap[parent].value <= heap[i].value) {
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
      const left = 2 * i + 1
      const right = 2 * i + 2
      let smallest = i
      if (left < heap.length && heap[left].value < heap[smallest].value) {
        smallest = left
      }
      if (right < heap.length && heap[right].value < heap[smallest].value) {
        smallest = right
      }
      if (smallest === i) {
        break
      }
      const held = heap[i]
      heap[i] = heap[smallest]
      heap[smallest] = held
      i = smallest
    }
  }
  return top
}

const lists = [[1, 5], [2, 3, 6], [4]]
const heap = []
for (let list = 0; list < lists.length; list++) {
  insert(heap, { value: lists[list][0], list: list, index: 0 })
}
const merged = []
while (heap.length > 0) {
  const front = extractTop(heap)
  merged.push(front.value)
  const next = front.index + 1
  if (next < lists[front.list].length) {
    insert(heap, { value: lists[front.list][next], list: front.list, index: ___ })
  }
}
console.log(merged.join(' '))
`,
      },
      answers: ['next', 'front.index + 1'],
      prints: ['1 2 3 4 5 6'],
      why: 'The new entry must remember its own position, next, so that when it is taken, the value after it in the same list is found.',
    },
    {
      id: 'priority-queues-quiz-size',
      type: 'choice',
      question: 'A k-way merge combines 5 sorted lists holding 1,000 values in all. What is the most entries the heap ever holds?',
      options: [
        { text: '5', correct: true, why: 'Each list has at most one value in the heap, its current front.' },
        { text: '1,000', why: 'That is every value. A value only goes in when the one before it in its list has come out.' },
        { text: '200', why: 'That is the values per list on average, but the heap holds fronts, not whole lists.' },
        { text: '10', why: 'A list sends in its next value only after its previous one is taken, so it never has two in the heap.' },
      ],
    },
    {
      id: 'priority-queues-quiz-steps',
      type: 'order',
      question: 'Put the steps of a k-way merge in order.',
      steps: [
        'Insert the first value of every non-empty list into a min-heap.',
        'Take the top of the heap: the smallest value left.',
        'Append it to the merged list.',
        'Insert the next value from the list it came from, if there is one.',
        'Repeat from taking the top until the heap is empty.',
      ],
      why: 'The heap must hold every front before the first take, and a list can only send in its next value once its current one has been taken.',
    },
  ],

  takeaways: [
    'Top-k: keep a min-heap of at most k values; a newcomer replaces the top only if it is bigger. O(n log k) time, O(k) memory.',
    'The heap is turned the other way from what you want: a min-heap for the k largest, a max-heap for the k smallest.',
    'A k-way merge keeps the front of each sorted list in a min-heap and takes the smallest again and again: O(N log k).',
    'Heap entries can be objects; store with each value what you need to know when it comes out, such as its list and position.',
    'JavaScript has no built-in priority queue, so you build one on a heap.',
  ],

  related: [
    { lesson: 'heap-insert-and-extract', why: 'The insert and take-the-top functions both jobs are built from.' },
    { lesson: 'merge-sort', why: 'Merging two sorted lists, which the k-way merge does for many at once.' },
    { lesson: 'hashing-patterns', why: 'Counting with a hash map, the first half of finding the most frequent items.' },
    { lesson: 'heap-sort', why: 'Another way to get the k largest in order: stop heap sort after k rounds.' },
  ],
}
