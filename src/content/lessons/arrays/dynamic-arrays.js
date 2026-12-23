// Lesson 5 of "Arrays". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'dynamic-arrays',
  module: 'arrays',
  title: 'Dynamic arrays: how push keeps working',
  summary:
    'An array that can grow keeps spare room at its end and, when that runs out, moves everything into a bigger block, which on average still costs only a step or two per push.',

  terms: [
    {
      term: 'dynamic array',
      meaning: 'An array that can grow as elements are added, by moving into a bigger block of memory when it runs out of room.',
    },
    { term: 'capacity', meaning: 'The number of places an array has room for, used or not. It is at least the length.' },
    { term: 'resize', meaning: 'To move an array into a bigger block of memory, copying every element across.' },
    {
      term: 'amortized cost',
      meaning: 'The cost of an operation averaged over a long run of them, so that a rare expensive one is shared out among the cheap ones.',
    },
  ],

  intro: [
    'An array keeps its elements side by side, with no gaps. That is what makes reading any element one step.',
    'But side by side means something has to be next to the last element. Usually that memory is in use by something else. So how can `push` keep adding to the end, again and again, a million times?',
    'The answer is a clever arrangement called a dynamic array. This lesson builds one by hand, counts what it costs, and meets a new way of talking about cost along the way.',
  ],

  why: [
    'Programs rarely know in advance how many elements they will need. A chat does not know how many messages will arrive. If arrays could not grow, every program would have to guess a size, and either waste memory or run out.',
    'The obvious fix, finding a bigger block every time an element is added, is far too slow: every push would copy the whole array. The dynamic array gets the flexibility without paying that price, and the trick it uses turns up again and again in programming.',
  ],

  analogy: [
    'A family keeps photos in an album with a fixed number of pockets. While there are empty pockets, adding a photo is quick: slip it into the next one.',
    'When the album is full, they buy a new album with twice as many pockets and move every photo across, one by one, before adding the new one. That move is a big job.',
    'But look at how often it happens. With an album of 8, the next big move is not until photo 17, and the one after that not until photo 33. The big jobs get rarer exactly as fast as they get bigger. Shared out over all the photos, each one ends up costing very little extra.',
  ],

  beginner: [
    'An array that can grow is a **dynamic array**. Behind the scenes it keeps a block of memory with more places than it is using. The number of places in the block is its **capacity**. The number in use is the length, and the length is never more than the capacity.',
    'While there is room, a push writes into the next free place: one step. When the block is full, the array must **resize**: find a new, bigger block, copy every element across, and switch to the new block. Then the push can write.',
    'JavaScript arrays are dynamic arrays. The engine does all of this for you, which is why `push` never says “full”. To see what it is doing, here is a small dynamic array built by hand, which counts the copies it makes:',
    {
      type: 'code',
      code: {
        javascript: `let capacity = 2
let storage = new Array(capacity)
let length = 0
let copies = 0

function push(value) {
  if (length === capacity) {
    capacity = capacity * 2
    const bigger = new Array(capacity)
    for (let i = 0; i < length; i++) {
      bigger[i] = storage[i]
      copies = copies + 1
    }
    storage = bigger
  }
  storage[length] = value
  length = length + 1
}

push(4)
push(9)
push(2)

console.log(length)
console.log(capacity)
console.log(copies)
`,
      },
      caption: 'Prints 3, then 4, then 2.',
    },
    '`new Array(capacity)` makes an array with that many empty places. The first two pushes fit. The third finds the storage full, so a block with 4 places is made, the 2 elements are copied across, and then 2 is written.',
    'Each resize doubles the capacity. That one choice is what keeps pushing cheap, as the next part shows.',
  ],

  technical: [
    'Count everything for 8 pushes into storage that starts with 1 place. Resizes happen at the 2nd, 3rd and 5th pushes, copying 1, then 2, then 4 elements: 7 copies. Add the 8 writes and that is 15 steps for 8 pushes, under 2 each.',
    'In general, with doubling, the copies are 1 + 2 + 4 + … up to less than n, which always adds up to less than 2n. With the n writes, n pushes take fewer than 3n steps. Shared out, each push costs fewer than 3 steps, however long the array gets.',
    'A cost averaged over a long run of operations like this is an **amortized cost**. One push can be expensive, n steps for the resize, but pushes as a whole are O(1) each, amortized. It is not luck or an average over random inputs: it is guaranteed for every sequence of pushes.',
    {
      type: 'table',
      head: ['How the capacity grows', 'Copies for n pushes', 'Amortized cost of one push'],
      rows: [
        ['Doubles when full', 'fewer than 2n', 'constant'],
        ['One more place when full', 'about n × n ÷ 2', 'linear'],
      ],
      caption: 'Growing by one place means a resize on every push, copying everything each time.',
    },
    'The doubling is what matters. Growing by a fixed number of places, even a large one, still means a resize every few pushes, and the copies add up to quadratic work. Growing by a factor, any factor bigger than 1, keeps the amortized cost constant. Many implementations double; some grow by a smaller factor, which wastes less memory and resizes a little more often.',
    'The price is memory. Just after a resize, almost half the places are empty. A dynamic array uses at most about twice the memory its elements need, so its space is still O(n).',
    'Removing from the end with `pop` is O(1) and needs no resize. Some implementations also shrink the block when it gets mostly empty.',
  ],

  figures: [
    {
      figure: 'array-growth',
      caption:
        'Pushing into storage with 2 places. The third push finds it full: a block twice the size is made, both elements are copied across, and the new one is written. The next push fits without any copying.',
    },
  ],

  walkthrough: {
    intro: 'Five pushes into storage that starts with 2 places. Count the copies: there are two resizes, and they get further apart.',
    code: {
      javascript: `let capacity = 2
let storage = new Array(capacity)
let length = 0
let copies = 0

function push(value) {
  if (length === capacity) {
    capacity = capacity * 2
    const bigger = new Array(capacity)
    for (let i = 0; i < length; i++) {
      bigger[i] = storage[i]
      copies = copies + 1
    }
    storage = bigger
  }
  storage[length] = value
  length = length + 1
}

push(4)
push(9)
push(2)
push(7)
push(5)

console.log(length)
console.log(capacity)
console.log(copies)
`,
    },
    steps: [
      { lines: [1, 2], text: 'The storage starts as a block of 2 empty places.' },
      { lines: [3, 4], text: 'No elements yet, and no copies made yet.' },
      { lines: [6], text: 'push adds one value to the end. It is the only way this array grows.' },
      { lines: [7], text: 'Is every place taken? Only then is a resize needed.' },
      { lines: [8, 9], text: 'Double the capacity and make a new block that big.' },
      { lines: [10, 12], text: 'Copy each element into the new block, counting every copy.' },
      { lines: [14], text: 'From now on the new block is the storage. The old one is no longer used.' },
      { lines: [16, 17], text: 'Write the value in the first free place and add 1 to the length. With room to spare, this is all a push does.' },
      {
        lines: [20, 24],
        text: 'The first two pushes fit. The third finds 2 of 2 places full: resize to 4, copying 2. The fourth fits. The fifth finds 4 of 4 full: resize to 8, copying 4.',
      },
      { lines: [26, 28], text: 'Print the length, 5, the capacity, 8, and the copies, 6.' },
    ],
    output: ['5', '8', '6'],
  },

  complexity: {
    time: {
      summary: 'Almost every push is one step. The rare push that resizes copies every element, but shared out, pushing costs a constant amount each.',
      best: 'There is room: one write. O(1).',
      average: 'Over any long run of pushes, fewer than 3 steps each: O(1) amortized.',
      worst: 'A single push into a full array copies all n elements first: O(n) for that one push.',
      growth: { best: 'constant', average: 'constant', worst: 'linear' },
      why: [
        'Because the capacity doubles, the resizes copy 1, 2, 4, 8 and so on elements, each time twice as many, but each time twice as far apart.',
        'Those copies add up to less than 2n for n pushes. Spread over the n pushes, that is fewer than 2 copies each.',
        'So the average is a guarantee over every run of pushes, not a hope about lucky inputs. That is what amortized means.',
      ],
    },
    space: {
      summary: 'The block has at most about twice as many places as there are elements, so the memory grows in step with the array.',
      growth: 'linear',
      why: [
        'Just after a resize the block is about half full. Before the next one it fills up. Either way, the places are at most about twice the elements.',
        'During a resize, the old block and the new one exist at the same moment, until the copying is done.',
      ],
    },
  },

  prosCons: {
    pros: [
      'The array can grow without anyone guessing its size in advance.',
      'Pushing costs a constant amount on average, guaranteed.',
      'Reading any element is still one step, because the elements stay side by side.',
    ],
    cons: [
      'Up to about half of the memory can sit empty, waiting.',
      'An occasional push is slow, because it copies everything. Code that must never pause can notice that.',
      'Growing by a fixed amount instead of a factor quietly makes pushing linear.',
    ],
  },

  mistakes: [
    {
      title: 'Growing by one place at a time',
      text: 'If the capacity grows by one, every push into a full array resizes and copies everything. n pushes then copy about n × n ÷ 2 elements. Grow by a factor instead.',
      wrong: {
        javascript: `let capacity = 1
let copies = 0

for (let length = 1; length < 8; length++) {
  if (length === capacity) {
    copies = copies + length
    capacity = capacity + 1
  }
}

console.log(copies)
`,
      },
      right: {
        javascript: `let capacity = 1
let copies = 0

for (let length = 1; length < 8; length++) {
  if (length === capacity) {
    copies = copies + length
    capacity = capacity * 2
  }
}

console.log(copies)
`,
      },
    },
    {
      title: 'Calling one expensive push the cost of push',
      text: 'A push that resizes is O(n), but saying “push is O(n)” is misleading. Over any run of pushes the total is under 3n steps, so each push is O(1) amortized. Give both facts when asked.',
    },
    {
      title: 'Thinking capacity and length are the same',
      text: 'The capacity is how many places there are; the length is how many are in use. Code only ever reads indexes below the length. The places between the length and the capacity are empty.',
    },
  ],

  applications: [
    { title: 'Every JavaScript array', text: 'Each `push` you have ever written used this arrangement. The engine chooses when to resize and by how much.' },
    { title: 'Reading a file', text: 'A program that reads a file of unknown size adds what it reads to a growing array, so it never needs to know the size first.' },
    { title: 'Other ideas built the same way', text: 'Doubling a resource when it runs out, so that the copying cost is shared out, is used well beyond arrays, for example in tables that grow as they fill.' },
  ],

  interview: [
    {
      id: 'dynamic-arrays-amortized',
      level: 'intermediate',
      type: 'concept',
      question: 'Why is push on a dynamic array O(1), when some pushes have to copy the whole array?',
      expects:
        'The amortized argument: doubling the capacity makes the resizes copy 1, 2, 4, … elements, which add up to less than 2n over n pushes, so the cost per push is constant on average. The candidate should say clearly that one push can be O(n).',
      approach: 'Admit the expensive push first, then count the total over many pushes.',
      steps: [
        'Most pushes write into free room: one step.',
        'When the array is full, it resizes: a block twice as big, and every element copied. That one push is O(n).',
        'Because the capacity doubles, resizes happen after 1, 2, 4, 8, … elements, copying that many each time.',
        '1 + 2 + 4 + … up to less than n adds up to less than 2n.',
        'So n pushes take fewer than 3n steps in total: O(1) per push, amortized.',
      ],
      why: 'Each expensive resize is paid for by the cheap pushes since the last one, and there are always enough of them.',
      alternatives: ['Growing by any factor greater than 1 gives the same result, with a different constant.'],
      hints: ['How many pushes happen between two resizes?', 'What does 1 + 2 + 4 + 8 add up to?'],
      followUps: ['What happens if the capacity grows by 10 places each time?', 'What is the space cost of a dynamic array?'],
    },
    {
      id: 'dynamic-arrays-fixed-growth',
      level: 'intermediate',
      type: 'concept',
      question: 'A dynamic array grows by 100 places each time it is full, instead of doubling. What does that do to the cost of push?',
      expects: 'That pushes become O(n) amortized: a resize every 100 pushes, each copying everything so far, adds up to quadratic total work. Doubling keeps it constant.',
      approach: 'Count how many resizes happen and how much each one copies.',
      steps: [
        'A resize now happens every 100 pushes.',
        'The k-th resize copies about 100 × k elements.',
        'Over n pushes there are about n ÷ 100 resizes, copying 100 + 200 + 300 + … elements.',
        'That sum is about n × n ÷ 200: quadratic in n.',
        'Shared over n pushes, that is about n ÷ 200 per push: O(n) amortized. The 100 only changes the constant.',
      ],
      why: 'With a fixed step, resizes stay equally frequent while getting bigger. With a factor, they get rarer as fast as they get bigger.',
      alternatives: [],
      hints: ['Do the resizes get further apart as the array grows?', 'Add up 100 + 200 + 300 + … for many terms.'],
      followUps: ['What growth factor would you choose, and why?', 'Does a bigger fixed step help?'],
    },
    {
      id: 'dynamic-arrays-count',
      level: 'beginner',
      type: 'complexity',
      question: 'Storage starts with 1 place and doubles when full. How many copies are made by 8 pushes, and what is the capacity at the end?',
      expects: '7 copies and a capacity of 8, worked out push by push.',
      approach: 'Go through the pushes, noting each time the storage is full.',
      steps: [
        'Push 1 fits. Capacity 1, full.',
        'Push 2: full, so resize to 2, copying 1. Push 3: full, resize to 4, copying 2.',
        'Push 4 fits. Push 5: full, resize to 8, copying 4.',
        'Pushes 6, 7 and 8 fit.',
        'Copies: 1 + 2 + 4 = 7. Capacity: 8.',
      ],
      why: 'Resizes happen when the length reaches a power of 2, and each copies that many elements.',
      complexity: {
        time: '7 copies for 8 pushes: fewer than one copy per push on average, so push is O(1) amortized.',
        space: 'A capacity of 8 for 8 elements. In general the capacity is less than 2n for n elements: O(n).',
      },
      alternatives: [],
      hints: ['Write down the length and the capacity after each push.', 'When does a push find every place taken?'],
      followUps: ['And for 9 pushes?', 'How many places are empty after 5 pushes?'],
    },
  ],

  exercises: [
    {
      id: 'dynamic-arrays-copies',
      title: 'Count the copies',
      level: 'beginner',
      kind: 'function',
      functionName: 'copiesFor',
      prompt: [
        'A dynamic array starts with `capacity` places and doubles its capacity whenever a push finds it full, copying every element across.',
        'Write a function `copiesFor(pushes, capacity)` that returns how many elements are copied in total by that many pushes. Work it out by going through the pushes one by one.',
      ],
      examples: [
        { input: 'copiesFor(5, 2)', output: '6', note: 'Resizes at the 3rd and 5th pushes copy 2, then 4.' },
        { input: 'copiesFor(4, 4)', output: '0', note: 'Everything fits.' },
      ],
      constraints: ['`pushes` is a whole number from 0 to 100.', '`capacity` is a whole number, 1 or more.'],
      starter: {
        javascript: `function copiesFor(pushes, capacity) {
  let copies = 0
  return copies
}
`,
      },
      tests: [
        { args: [5, 2], returns: 6 },
        { args: [4, 4], returns: 0 },
        { args: [8, 1], returns: 7 },
        { args: [9, 1], returns: 15 },
        { args: [16, 2], returns: 14 },
        { args: [0, 3], returns: 0 },
      ],
      hints: [
        'Keep a length, starting at 0. For each push, check whether the length equals the capacity.',
        'When it does, the resize copies `length` elements, and the capacity doubles.',
        'Then the push adds 1 to the length.',
      ],
      solutions: [
        {
          title: 'Go through the pushes',
          code: {
            javascript: `function copiesFor(pushes, capacity) {
  let copies = 0
  let length = 0

  for (let push = 0; push < pushes; push++) {
    if (length === capacity) {
      copies = copies + length
      capacity = capacity * 2
    }
    length = length + 1
  }

  return copies
}
`,
          },
          explanation:
            'Before each push the function checks for a full block, exactly as a dynamic array does. A resize copies every element so far, which is the current length. For 16 pushes from 2 places that is 2 + 4 + 8 = 14: fewer than 2 copies per push, as the amortized argument promises.',
          complexity: { time: 'O(n): one turn of the loop per push.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'dynamic-arrays-one-at-a-time',
      title: 'Growing one place at a time',
      level: 'intermediate',
      kind: 'steps',
      prompt: [
        'Suppose a dynamic array starts with 1 place and, when full, grows by just one place, copying every element across.',
        'Work out the copies for 5 pushes. Then give a rule for n pushes, and say what that means for the cost of one push.',
      ],
      examples: [{ input: 'Doubling, 5 pushes from 1 place', output: '1 + 2 + 4 = 7 copies' }],
      constraints: ['Count only the copies made by resizes.'],
      hints: ['With one extra place, is there ever room left after a push?', 'Which pushes find the block full?'],
      solutions: [
        {
          title: 'A resize on every push',
          explanation:
            'Growing by one place leaves no spare room, so every push after the first resizes and copies everything already there. The copies make the triangle 1 + 2 + 3 + …, which is quadratic. Doubling makes them 1 + 2 + 4 + …, which is linear. The growth rule decides everything.',
          steps: [
            'Push 1 fits. Push 2 finds the block full and copies 1. Push 3 copies 2. Push 4 copies 3. Push 5 copies 4.',
            'For 5 pushes: 1 + 2 + 3 + 4 = 10 copies.',
            'For n pushes: 1 + 2 + … + (n − 1) = n × (n − 1) ÷ 2 copies, which grows like n².',
            'Shared over n pushes, that is about n ÷ 2 copies each: O(n) per push, amortized, instead of O(1).',
          ],
          complexity: { time: 'O(n²) for n pushes when growing by one place.', space: 'O(n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'dynamic-push',
    input: { values: [4, 9, 2, 7, 5], capacity: 2 },
    intro:
      'Five pushes into storage with 2 places. Watch the empty places fill, then a bigger block appear and every element copied across, twice.',
  },

  experiment: {
    visualizer: 'dynamic-push',
    intro: 'Choose the values to push and how many places the storage starts with. The code counts every copy a resize makes.',
    tasks: [
      'Push 8 values into storage that starts with 1 place. How many copies, and how many places at the end?',
      'Push 3 values into storage with 4 places. Are any copies made?',
      'Push exactly 4 values into storage with 2 places. Then push 5. Which push caused the second resize?',
      'Compare the copies with the number of pushes in each run. Is it ever 2 or more copies per push?',
      'After 5 pushes from 2 places, how many places are empty?',
    ],
  },

  quiz: [
    {
      id: 'dynamic-arrays-quiz-count',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `let capacity = 1
let copies = 0

for (let length = 0; length < 4; length++) {
  if (length === capacity) {
    copies = copies + length
    capacity = capacity * 2
  }
}

console.log(capacity)
console.log(copies)
`,
      },
      answer: ['4', '3'],
      why: 'Four pushes from 1 place. The second push finds 1 of 1 full: copy 1, capacity 2. The third finds 2 of 2 full: copy 2, capacity 4. The fourth fits. Capacity 4, copies 1 + 2 = 3.',
    },
    {
      id: 'dynamic-arrays-quiz-amortized',
      type: 'choice',
      question: 'What does it mean to say that push is O(1) amortized?',
      options: [
        { text: 'Over any long run of pushes, the total cost divided by the number of pushes is a constant.', correct: true, why: 'Expensive resizes are rare enough that, shared out, every push costs a fixed amount on average, for every run of pushes.' },
        { text: 'Every single push takes one step.', why: 'A push that finds the array full copies every element first. That one push is O(n).' },
        { text: 'Push is usually fast on random inputs.', why: 'Amortized cost is a guarantee over every run of operations, not a claim about lucky inputs.' },
        { text: 'The array never needs to resize.', why: 'It does resize; the point is that the resizes, shared out, cost little per push.' },
      ],
    },
    {
      id: 'dynamic-arrays-quiz-growth',
      type: 'bug',
      question: 'This should model storage that doubles when full, and print 7 copies for 8 pushes. It prints 28. Which line is wrong?',
      code: {
        javascript: `let capacity = 1
let copies = 0

for (let length = 0; length < 8; length++) {
  if (length === capacity) {
    copies = copies + length
    capacity = capacity + 1
  }
}

console.log(copies)
`,
      },
      line: 7,
      fixed: {
        javascript: `let capacity = 1
let copies = 0

for (let length = 0; length < 8; length++) {
  if (length === capacity) {
    copies = copies + length
    capacity = capacity * 2
  }
}

console.log(copies)
`,
      },
      fixedPrints: ['7'],
      why: 'Growing by one place means the block is full again after every push, so each push copies everything: 1 + 2 + … + 7 = 28. Doubling gives 1 + 2 + 4 = 7.',
    },
    {
      id: 'dynamic-arrays-quiz-double',
      type: 'blank',
      question: 'Fill in the blank so that the capacity doubles when the storage is full.',
      code: {
        javascript: `let capacity = 2
const length = 2

if (length === capacity) {
  capacity = ___
}

console.log(capacity)
`,
      },
      answers: ['capacity * 2', '2 * capacity', 'capacity + capacity'],
      prints: ['4'],
      why: 'Doubling multiplies the capacity by 2. Growing by a factor is what keeps the amortized cost of push constant.',
    },
    {
      id: 'dynamic-arrays-quiz-resize',
      type: 'order',
      question: 'Put the steps of a push into a full dynamic array into the right order.',
      steps: [
        'Find that the length equals the capacity.',
        'Make a new block with twice the capacity.',
        'Copy every element into the new block.',
        'Write the new value into the first free place.',
        'Add 1 to the length.',
      ],
      why: 'The full block is spotted first, then replaced by a bigger one with every element copied across. Only then is there room to write.',
    },
  ],

  takeaways: [
    'A dynamic array keeps a block with spare places. Its capacity is the number of places; its length is the number in use.',
    'When the block is full, it resizes: a bigger block, every element copied across.',
    'Doubling the capacity makes the copies add up to less than 2n for n pushes.',
    'So push is O(1) amortized, even though one push can be O(n).',
    'JavaScript arrays work this way, which is why push never runs out of room.',
  ],

  related: [
    { lesson: 'two-dimensional-arrays', why: 'Arrays whose elements are arrays: grids and tables.' },
    { lesson: 'array-insert-and-delete', why: 'Why the end of an array is the cheap place to add.' },
    { lesson: 'space-complexity', why: 'Counting the memory a growing array takes.' },
  ],
}
