// Lesson 3 of "Arrays". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'array-insert-and-delete',
  module: 'arrays',
  title: 'Inserting and deleting',
  summary:
    'Putting an element into the middle of an array, or taking one out, means moving every element after it, so the cost depends on where it happens.',

  terms: [
    { term: 'insert', meaning: 'To put a new element into an array at a given index, so that the elements from there on move one place later.' },
    { term: 'delete', meaning: 'To take the element at a given index out of an array, so that the elements after it move one place earlier.' },
    { term: 'shift', meaning: 'To move an element one place along in an array, to the next index or the one before.' },
  ],

  intro: [
    'So far every element has stayed where it was put. Changing one did not disturb its neighbours.',
    'Now the array itself changes shape. A new element has to go in at position 1, or the element at position 2 has to be taken out. The lockers stand side by side with no gaps, so there is no empty locker waiting in the middle.',
    'This lesson shows what has to happen instead, why it costs far more than changing an element, and why the end of the array is the cheap place to add and remove.',
  ],

  why: [
    'Lists change length all the time. A new message arrives, a task is finished, a player joins or leaves. A program needs a way to add and take away elements, not only to change them.',
    'With an array there is a price. Its elements must stay side by side, in order, with no gaps, because that is what makes reading any element one step. To keep that promise, every addition or removal in the middle has to move other elements to make room or to close the gap.',
    'Knowing that price lets you choose well. If a program keeps adding to the front of a long array, it will be slow, and the fix is often as simple as adding to the end instead.',
  ],

  analogy: [
    'Imagine the row of lockers is a row of people sitting on a bench, with no gaps, each in a numbered seat.',
    {
      type: 'list',
      items: [
        '**A new person wants seat 1.** Everyone from seat 1 onwards has to stand up and move one seat to the right, starting with the person at the far end, so that nobody sits on anybody. Then the newcomer sits in seat 1.',
        '**The person in seat 1 leaves.** Everyone after them moves one seat to the left to close the gap, starting with the person next to the empty seat. The last seat ends up empty and is taken away.',
        '**Someone joins or leaves at the end.** Nobody else has to move at all.',
      ],
    },
    'The bench is the array, a seat is an index, and every “move one seat along” is a step of work. The more people sit after the spot, the more work there is.',
  ],

  beginner: [
    'To **insert** a new element at an index means to put it there and make every element from that index onwards move one place later. To **delete** the element at an index means to take it out and make every element after it move one place earlier.',
    'Each of those single moves is a **shift**: one element copied to the next index, or to the one before. Here is an insertion written out with a loop, so you can see every shift:',
    {
      type: 'code',
      code: {
        javascript: `const items = [4, 9, 2, 7]
const index = 1

for (let i = items.length; i > index; i--) {
  items[i] = items[i - 1]
}
items[index] = 5

console.log(items)
`,
      },
      caption: 'Prints [4, 5, 9, 2, 7].',
    },
    'The loop starts at the far end and works backwards. First 7 is copied one place right, into the new last place. Then 2, then 9. That is three shifts. Now index 1 holds a spare copy of 9, so 5 can be written over it.',
    'Why backwards? Working forwards would copy 9 into index 2 first, writing over the 2 before it had been moved. Starting from the end means every element moves into a place that has already been emptied.',
    'Deleting works the other way round. The elements after the index shift one place left, starting next to the gap, and then the last place, which now holds a spare copy, is removed:',
    {
      type: 'code',
      code: {
        javascript: `const items = [4, 9, 2, 7]
const index = 1

for (let i = index; i < items.length - 1; i++) {
  items[i] = items[i + 1]
}
items.pop()

console.log(items)
`,
      },
      caption: 'Prints [4, 2, 7].',
    },
    '`items.pop()` removes the last element of an array. Its partner, `items.push(x)`, adds `x` as a new last element. At the end of an array nothing comes after, so neither of them has to shift anything.',
  ],

  technical: [
    'Count the shifts. Inserting at index i in an array of n elements shifts the elements at indexes i to n − 1: that is n − i shifts, then one write. Deleting at index i shifts the elements at indexes i + 1 to n − 1: that is n − i − 1 shifts, then the last place is removed.',
    {
      type: 'table',
      head: ['Where', 'Insert: shifts', 'Delete: shifts', 'Growth'],
      rows: [
        ['At the front, index 0', 'n', 'n − 1', 'linear'],
        ['In the middle', 'about n ÷ 2', 'about n ÷ 2', 'linear'],
        ['At the end', '0', '0', 'constant'],
      ],
      caption: 'For an array of n elements. Half of n still grows in step with n, so the middle is as bad as the front for large arrays.',
    },
    'So inserting or deleting is O(n) in the worst case and in the average case, and O(1) only at the end. That is why `push` and `pop`, which work at the end, are the cheap way to grow and shrink an array.',
    'JavaScript has built-in methods that do the shifting for you. `items.splice(1, 0, 5)` inserts 5 at index 1, and `items.splice(1, 1)` deletes the element at index 1. They are one line in your code, but they shift elements exactly as the loops above do, so they cost O(n) too.',
    'Confusingly, JavaScript also has methods called `shift` and `unshift`. `items.shift()` removes the first element and `items.unshift(x)` adds `x` at the front. Both have to move every other element along by one place, so both are O(n), however short they look.',
    'A delete that does not need to keep the order can be cheap: copy the last element into the gap, then `pop`. That is O(1), but the elements are no longer in their original order.',
  ],

  figures: [
    {
      figure: 'array-shift',
      caption:
        'Inserting 5 at index 1. The elements from index 1 onwards shift one place right, starting from the end, then 5 is written into the place that was freed.',
    },
  ],

  walkthrough: {
    intro: 'Inserting at the front of an array: the most expensive place, because every element has to shift.',
    code: {
      javascript: `const waiting = [4, 9, 2]
let shifts = 0

for (let i = waiting.length; i > 0; i--) {
  waiting[i] = waiting[i - 1]
  shifts = shifts + 1
}
waiting[0] = 1

console.log(waiting)
console.log(shifts)
`,
    },
    steps: [
      { lines: [1], text: 'An array of three elements. The new element, 1, is to go at the front, index 0.' },
      { lines: [2], text: 'A counter for the shifts, so the cost can be seen.' },
      {
        lines: [4],
        text: 'The loop runs `i` down from the length, 3, to 1. Every element has to move, because every element comes after index 0.',
      },
      {
        lines: [5],
        text: 'Copy the element before `i` into place `i`. First 2 goes to index 3, which makes the array one longer. Then 9 goes to index 2, then 4 to index 1.',
      },
      { lines: [6], text: 'Count each shift. There will be three: one for every element that was there before.' },
      { lines: [8], text: 'Index 0 now holds a spare copy of 4, so 1 can be written over it.' },
      { lines: [10, 11], text: 'Print the array, [1, 4, 9, 2], and the number of shifts, 3.' },
    ],
    output: ['[1, 4, 9, 2]', '3'],
  },

  complexity: {
    time: {
      summary: 'Inserting or deleting shifts every element after the index, so the cost depends on how many elements come after it.',
      best: 'At the end of the array: no element has to shift. One step.',
      average: 'Somewhere in the middle: about half of the elements shift.',
      worst: 'At the front: every element shifts, n of them for an insert and n − 1 for a delete.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'The elements must stay side by side with no gaps, so making room or closing a gap moves every element on one side of it.',
        'Each shift is one step. Inserting at index i takes n − i shifts; deleting takes n − i − 1. For index 0 that is all of them.',
        'Half the elements is still a number that doubles when the array doubles, so the average case is linear too.',
      ],
    },
    space: {
      summary: 'One counter for the loop. The elements are moved within the array itself.',
      growth: 'constant',
      why: ['No second array is made. Each element is copied one place along inside the same array, so the extra memory does not grow with its length.'],
    },
  },

  prosCons: {
    pros: [
      'The elements stay in order, side by side, so reading any of them is still one step.',
      'Adding or removing at the end costs one step.',
      'Built-in methods such as splice do the shifting in one line.',
    ],
    cons: [
      'Inserting or deleting near the front of a long array is slow: every element after the spot moves.',
      'The cost is easy to miss, because splice, shift and unshift look like single steps.',
      'Shifting in the wrong direction writes over elements that have not moved yet.',
    ],
  },

  mistakes: [
    {
      title: 'Shifting in the wrong direction',
      text: 'To make room you must start from the far end. Starting next to the index copies the same element into every place after it.',
      wrong: {
        javascript: `const items = [4, 9, 2, 7]
const end = items.length

for (let i = 2; i <= end; i++) {
  items[i] = items[i - 1]
}
items[1] = 5

console.log(items)
`,
      },
      right: {
        javascript: `const items = [4, 9, 2, 7]
const end = items.length

for (let i = end; i > 1; i--) {
  items[i] = items[i - 1]
}
items[1] = 5

console.log(items)
`,
      },
    },
    {
      title: 'Thinking a one-line method is one step',
      text: '`unshift`, `shift` and `splice` are single lines, but each of them shifts elements to keep the array in order. A loop that calls `unshift` once for each of n elements does n shifts, then n + 1, and so on: quadratic work in total.',
    },
    {
      title: 'Forgetting to remove the last place',
      text: 'After shifting left to close a gap, the last place still holds a copy of the last element. Without `pop`, the array keeps its old length and that element appears twice.',
      wrong: {
        javascript: `const items = [4, 9, 2]

for (let i = 0; i < items.length - 1; i++) {
  items[i] = items[i + 1]
}

console.log(items)
`,
      },
      right: {
        javascript: `const items = [4, 9, 2]

for (let i = 0; i < items.length - 1; i++) {
  items[i] = items[i + 1]
}
items.pop()

console.log(items)
`,
      },
    },
  ],

  applications: [
    { title: 'A to-do list', text: 'Ticking off a task in the middle of the list deletes it, and every task after it moves up one place.' },
    { title: 'Typing', text: 'A simple text editor that keeps a line as an array of characters must shift everything after the cursor each time a letter is typed in the middle.' },
    { title: 'Undo', text: 'An editor keeps a history of changes and only ever adds to its end and removes from its end, because those are the cheap places.' },
  ],

  interview: [
    {
      id: 'array-insert-and-delete-cost',
      level: 'beginner',
      type: 'concept',
      question: 'What does it cost to insert an element into an array, and where is it cheapest?',
      expects:
        'That the elements from the index onwards must shift one place to make room: n − i shifts. Worst case O(n) at the front, O(1) at the end. A strong answer explains why the elements must stay side by side.',
      approach: 'Say why elements have to move at all, count how many, then look at the front, the middle and the end.',
      steps: [
        'The elements of an array sit side by side with no gaps. That is what makes reading by index one step.',
        'So to insert at index i, every element from i to the end must shift one place right first.',
        'That is n − i shifts, then one write.',
        'At the front it is n shifts: O(n). At the end it is none: O(1). The average is about n ÷ 2, which is still O(n).',
      ],
      why: 'The cost is exactly the number of elements that come after the index, because each of them moves once.',
      alternatives: ['If many elements must go in at the front, a different structure, covered later in the course, avoids the shifting.'],
      hints: ['Is there an empty place in the middle of an array?', 'How many elements come after index 0?'],
      followUps: ['And deleting?', 'Why is push cheap but unshift expensive?'],
    },
    {
      id: 'array-insert-and-delete-backwards',
      level: 'beginner',
      type: 'debugging',
      question: 'This code should insert 5 at index 1 and print [4, 5, 9, 2]. What is wrong with it?',
      snippet: {
        javascript: `const items = [4, 9, 2]
const end = items.length

for (let i = 2; i <= end; i++) {
  items[i] = items[i - 1]
}
items[1] = 5

console.log(items)
`,
      },
      expects:
        'That the loop runs forwards, so 9 is copied into index 2 before 2 has moved, and then 9 is copied again into index 3. The fix is to shift from the far end towards the index.',
      approach: 'Trace the loop on paper, writing the array after each step.',
      steps: [
        'i = 2: index 2 takes the 9 from index 1. The array is [4, 9, 9]. The 2 has been lost.',
        'i = 3: index 3 takes the 9 from index 2. The array is [4, 9, 9, 9].',
        'Then index 1 is set to 5, giving [4, 5, 9, 9] instead of [4, 5, 9, 2].',
        'The fix: start at the end and go backwards, `for (let i = end; i > 1; i--)`, so each element moves into a place that is already free.',
      ],
      code: {
        javascript: `const items = [4, 9, 2]
const end = items.length

for (let i = end; i > 1; i--) {
  items[i] = items[i - 1]
}
items[1] = 5

console.log(items)
`,
      },
      why: 'Going backwards, every element is copied before anything is written over it.',
      complexity: {
        time: 'O(n): one shift for every element from index 1 to the end.',
        space: 'O(1): the loop counter and `end`.',
      },
      alternatives: ['`items.splice(1, 0, 5)` does the same insertion in one line, at the same O(n) cost.'],
      hints: ['What does the array look like after the first time round the loop?', 'Which element is written over before it has been copied?'],
      followUps: ['Which direction must the loop go for a delete?', 'How many shifts does the fixed version make?'],
    },
    {
      id: 'array-insert-and-delete-unordered',
      level: 'intermediate',
      type: 'coding',
      question: 'Delete the element at index i from an array in O(1), when the order of the elements does not matter.',
      expects:
        'Copy the last element into index i, then pop. The candidate should say that this breaks the order, and why that is the price of avoiding the shifts.',
      approach: 'Ask what the expensive part of a normal delete is, and whether it is needed if order does not matter.',
      steps: [
        'A normal delete shifts every element after i to keep the order. That is the O(n) part.',
        'If the order does not matter, the gap can be filled with any element.',
        'Copy the last element into index i.',
        'Remove the last place with pop. No shifting at all: O(1).',
      ],
      code: {
        javascript: `function removeUnordered(items, i) {
  items[i] = items[items.length - 1]
  items.pop()
  return items
}

console.log(removeUnordered([4, 9, 2, 7], 1))
`,
      },
      why: 'Only two places are touched: index i and the last index. The rest of the array is left alone.',
      complexity: { time: 'O(1): one copy and one pop.', space: 'O(1).' },
      alternatives: ['When the order does matter, there is no way round the shifts with an array.'],
      hints: ['What makes a normal delete expensive?', 'Which element can be moved without disturbing the others?'],
      followUps: ['What happens if i is the last index?', 'Where would losing the order be acceptable?'],
      run: {
        kind: 'function',
        functionName: 'removeUnordered',
        starter: {
          javascript: `function removeUnordered(items, i) {
  // Return the array without the element at index i. Do not shift the others.
  return items
}
`,
        },
        tests: [
          { args: [[4, 9, 2, 7], 1], returns: [4, 7, 2] },
          { args: [[4, 9, 2, 7], 3], returns: [4, 9, 2] },
          { args: [[5], 0], returns: [] },
          { args: [[1, 2, 3], 0], returns: [3, 2] },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'array-insert-and-delete-insert-at',
      title: 'Insert by hand',
      level: 'beginner',
      kind: 'function',
      functionName: 'insertAt',
      prompt: [
        'Write a function `insertAt(items, index, value)` that inserts `value` at `index` by shifting elements with a loop, then returns the array.',
        'Do not use splice. `index` is always between 0 and the length, so inserting at the end is allowed.',
      ],
      examples: [
        { input: 'insertAt([4, 9, 2], 1, 5)', output: '[4, 5, 9, 2]' },
        { input: 'insertAt([4, 9, 2], 3, 5)', output: '[4, 9, 2, 5]', note: 'Inserting at the end shifts nothing.' },
      ],
      constraints: ['`index` is from 0 to the length.', 'Shift from the far end towards the index.'],
      starter: {
        javascript: `function insertAt(items, index, value) {
  items[index] = value
  return items
}
`,
      },
      tests: [
        { args: [[4, 9, 2], 1, 5], returns: [4, 5, 9, 2] },
        { args: [[4, 9, 2], 0, 5], returns: [5, 4, 9, 2] },
        { args: [[4, 9, 2], 3, 5], returns: [4, 9, 2, 5] },
        { args: [[], 0, 1], returns: [1] },
        { args: [[7], 0, 3], returns: [3, 7] },
      ],
      hints: [
        'Start a loop at `items.length` and count down while the counter is more than `index`.',
        'In the loop body, copy the element before the counter into the counter’s place.',
        'After the loop, write the value at `index`.',
      ],
      solutions: [
        {
          title: 'Shift from the end, then write',
          code: {
            javascript: `function insertAt(items, index, value) {
  for (let i = items.length; i > index; i--) {
    items[i] = items[i - 1]
  }
  items[index] = value
  return items
}
`,
          },
          explanation:
            'The loop moves the elements from the end down to the index one place right, starting with the last so nothing is written over before it has moved. The first copy goes into index `items.length`, which makes the array one longer. Then `index` holds a spare copy and can take the new value. At the end of the array the loop does not run at all.',
          complexity: { time: 'O(n): n − index shifts, then one write.', space: 'O(1): one counter.' },
        },
      ],
    },
    {
      id: 'array-insert-and-delete-remove-at',
      title: 'Delete by hand',
      level: 'beginner',
      kind: 'function',
      functionName: 'removeAt',
      prompt: [
        'Write a function `removeAt(items, index)` that deletes the element at `index` by shifting the elements after it one place left, then removing the last place. Return the array.',
        'Do not use splice. `index` is always a real position in the array.',
      ],
      examples: [
        { input: 'removeAt([4, 9, 2, 7], 1)', output: '[4, 2, 7]' },
        { input: 'removeAt([4, 9, 2, 7], 3)', output: '[4, 9, 2]', note: 'Deleting the last element shifts nothing.' },
      ],
      constraints: ['`index` is from 0 to the length minus 1.', 'Shift starting next to the gap.'],
      starter: {
        javascript: `function removeAt(items, index) {
  items.pop()
  return items
}
`,
      },
      tests: [
        { args: [[4, 9, 2, 7], 1], returns: [4, 2, 7] },
        { args: [[4, 9, 2, 7], 0], returns: [9, 2, 7] },
        { args: [[4, 9, 2, 7], 3], returns: [4, 9, 2] },
        { args: [[5], 0], returns: [] },
        { args: [[3, 3, 3], 1], returns: [3, 3] },
      ],
      hints: [
        'Start a loop at `index` and carry on while the counter is less than `items.length - 1`.',
        'In the loop body, copy the element after the counter into the counter’s place.',
        'Finish with `items.pop()`.',
      ],
      solutions: [
        {
          title: 'Close the gap, then trim',
          code: {
            javascript: `function removeAt(items, index) {
  for (let i = index; i < items.length - 1; i++) {
    items[i] = items[i + 1]
  }
  items.pop()
  return items
}
`,
          },
          explanation:
            'Each element after the index moves one place left, starting with the one next to the gap, so every copy goes into a place whose value has already been moved or is the one being deleted. The last place is left holding a duplicate, which pop removes. Deleting the last element skips the loop entirely.',
          complexity: { time: 'O(n): n − index − 1 shifts, then one pop.', space: 'O(1): one counter.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'array-insert',
    input: { numbers: [4, 9, 2, 7], index: 1, value: 5 },
    intro:
      'Inserting 5 at index 1. Watch each element shift one place right, starting from the end, before the new element is written.',
  },

  experiment: {
    visualizer: 'array-lab',
    input: { start: [4, 9, 2, 7], operations: ['get', 'set', 'insert', 'delete', 'push', 'pop', 'find'], operation: 'insert' },
    intro:
      'The array lab, with every operation. Each one runs for real and counts the elements it moves and visits. The list at the bottom keeps every result, so you can compare them.',
    tasks: [
      'Insert at index 0, then add to the end with the same value. Compare the steps in the list.',
      'Type an array of ten elements. Insert at index 0. How many shifts? Now delete at index 0.',
      'Insert at the middle of an eight-element array. Is it closer to the front or the end in cost?',
      'Delete from an empty array. What does the lab say?',
      'Find a value that is not in the array. How many steps did it take, and why?',
    ],
  },

  quiz: [
    {
      id: 'array-insert-and-delete-quiz-shifts',
      type: 'choice',
      question: 'An array has 6 elements. How many shifts does it take to insert a new element at index 1?',
      options: [
        { text: '5', correct: true, why: 'The elements at indexes 1 to 5 each move one place right: 6 − 1 = 5 shifts.' },
        { text: '1', why: 'Only one element is written, but five have to move out of the way first.' },
        { text: '6', why: 'That is the number for index 0, the front. The element at index 0 does not have to move here.' },
        { text: '0', why: 'Nothing moves only when inserting at the end. Index 1 is near the front.' },
      ],
    },
    {
      id: 'array-insert-and-delete-quiz-delete',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const items = [8, 3, 6, 1]

for (let i = 1; i < items.length - 1; i++) {
  items[i] = items[i + 1]
}
items.pop()

console.log(items)
`,
      },
      answer: ['[8, 6, 1]'],
      why: 'This deletes the element at index 1. The 6 and the 1 shift one place left, then pop removes the duplicate 1 at the end.',
    },
    {
      id: 'array-insert-and-delete-quiz-direction',
      type: 'bug',
      question: 'This program should insert 5 at index 1 and print [4, 5, 9, 2, 7]. It prints [4, 5, 9, 9, 9]. Which line is wrong?',
      code: {
        javascript: `const items = [4, 9, 2, 7]
const end = items.length

for (let i = 2; i <= end; i++) {
  items[i] = items[i - 1]
}
items[1] = 5

console.log(items)
`,
      },
      line: 4,
      fixed: {
        javascript: `const items = [4, 9, 2, 7]
const end = items.length

for (let i = end; i > 1; i--) {
  items[i] = items[i - 1]
}
items[1] = 5

console.log(items)
`,
      },
      fixedPrints: ['[4, 5, 9, 2, 7]'],
      why: 'Shifting forwards copies 9 into index 2 before 2 has moved, then copies that 9 onwards. The loop must start at the far end and go backwards.',
    },
    {
      id: 'array-insert-and-delete-quiz-end',
      type: 'blank',
      question: 'Fill in the blank with the method that adds 5 to the end of the array, without shifting anything.',
      code: {
        javascript: `const items = [4, 9, 2]

items.___(5)

console.log(items)
`,
      },
      answers: ['push'],
      prints: ['[4, 9, 2, 5]'],
      why: '`push` adds a new last element. Nothing comes after the end, so nothing has to shift: one step.',
    },
    {
      id: 'array-insert-and-delete-quiz-order',
      type: 'order',
      question: 'Put the steps of deleting the element at index 1 into the right order.',
      steps: [
        'Copy the element at index 2 into index 1.',
        'Copy the element at index 3 into index 2.',
        'Carry on until the last element has been copied one place left.',
        'Remove the last place, which now holds a duplicate.',
      ],
      why: 'Deleting closes the gap from the gap outwards, so each element moves into a place that has already been emptied. The duplicate at the end goes last.',
    },
  ],

  takeaways: [
    'To insert at an index, every element from there on shifts one place right first. To delete, every element after it shifts one place left.',
    'Inserting at index i in an array of n elements takes n − i shifts. Deleting takes n − i − 1.',
    'At the front that is every element: O(n). At the end it is none: O(1).',
    'push and pop work at the end, so they are cheap. splice, shift and unshift look short but shift elements.',
    'Shift from the far end when making room, and from the gap when closing one.',
  ],

  related: [
    { lesson: 'array-traversal', why: 'Going through every element, which costs the same as shifting them all.' },
    { lesson: 'dynamic-arrays', why: 'What push does when the array has no room left.' },
    { lesson: 'analyzing-code', why: 'Spotting the hidden loop inside a one-line method.' },
  ],
}
