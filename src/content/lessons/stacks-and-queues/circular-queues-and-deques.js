// Lesson 4 of "Stacks and queues". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'circular-queues-and-deques',
  module: 'stacks-and-queues',
  title: 'Circular queues and deques',
  summary:
    'A circular queue reuses the places a queue leaves behind by letting its front and back wrap around a fixed row; a deque adds and removes at both ends, each in one step.',

  terms: [
    {
      term: 'circular queue',
      meaning: 'A queue kept in a fixed row of places, where counting goes back to place 0 after the last place, so the places freed at the front are used again.',
    },
    {
      term: 'deque',
      meaning: 'Short for “double-ended queue”, and said “deck”: a queue that can add and remove values at both ends.',
    },
    {
      term: 'wrap around',
      meaning: 'To go from the last place of a row back to place 0, as if the row were bent into a ring. In code, the remainder `% n` does it.',
    },
  ],

  intro: [
    'The queue from the last lesson was fast but untidy. Every value that left stayed behind in the array, before `front`, and the array kept growing for as long as values were enqueued. This lesson fixes that with a row of places that is used again and again, like a ring.',
    'Then it makes the queue more flexible. A deque lets you add and remove at both ends, so one structure can act as a stack, a queue, or something in between, and every operation still takes one step.',
  ],

  why: [
    'Some programs run for a long time and pass a steady stream of values through a queue: sound on its way to a speaker, readings from a sensor, messages arriving over a network. Memory that grows with every value ever enqueued would one day run out, and often only so many values ever need to wait at once anyway.',
    'A fixed row of places that is used again solves both problems: its memory never grows, and it can tell at once when it is full. Some jobs also need both ends of the line, such as a history that adds new entries at one end and forgets the oldest at the other. A deque does that.',
  ],

  analogy: [
    'Back to the shop counter with numbered tickets. The ticket numbers do not go on for ever: they go up to a limit, such as 99, and then start again at 0. By the time they come round again, the customer who had ticket 0 last time is long gone.',
    'Now picture the waiting area: four numbered spots on the floor, 0 to 3. Each new customer stands on the next spot after the last person who joined, and after spot 3 comes spot 0 again. A spot is used again as soon as its customer has been served. If all four spots are taken, a new customer has to wait outside.',
    'And sometimes the line is used at both ends: a customer at the back gives up and leaves, or someone with a quick question is let in at the front.',
  ],

  beginner: [
    'Start with a fixed row of places, say 4, and two numbers: `front`, the place of the value at the front, and `size`, how many values are waiting. The back is worked out, not stored: the next value goes `size` places after the front.',
    'The trick is what happens at the end of the row. When counting goes past the last place, it carries on from place 0. This is called **wrap around**, and the remainder `%` does it: `(front + size) % 4` is always a place from 0 to 3. A queue kept this way is a **circular queue**: the row behaves as if its ends were joined into a ring.',
    {
      type: 'code',
      code: {
        javascript: `for (let count = 0; count < 7; count++) {
  console.log(count % 4)
}
`,
      },
      caption: 'Prints 0, 1, 2, 3, 0, 1, 2.',
    },
    'The worked example, which the demonstration runs too, uses a row of 4 places:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Enqueue 1, 2 and 3. They go in places 0, 1 and 2.',
        'Dequeue twice: 1 and 2 leave. front is 2 and size is 1. Places 0 and 1 are free again.',
        'Enqueue 4: the back is (2 + 1) % 4 = 3, the last place.',
        'Enqueue 5: (2 + 2) % 4 = 0. That is past the last place, so it wraps around to place 0.',
        'Enqueue 6: (2 + 3) % 4 = 1, place 1. Now every place is taken.',
      ],
    },
    'The row holds 5, 6, 3, 4, but the queue, front first, is 3, 4, 5, 6. The places 1 and 2 left behind were used again, and the row never grew.',
    'Thanks to `size`, the queue is empty when `size` is 0 and full when `size` equals the number of places. A full circular queue must refuse a new value, or be copied into a bigger row.',
    'A **deque**, said “deck”, short for “double-ended queue”, goes one step further: values can be added and removed at both ends. In a ring, adding at the front means stepping `front` back one place, and from place 0 that wraps around to the last place.',
    'A deque can do the job of both structures you have met. Add and remove at the back only, and it is a stack. Add at the back and remove from the front, and it is a queue.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the shop counter',
      text: 'The four spots on the floor are the row of places, front is the spot of the next person to be served, and size is how many are waiting. A deque is a line people may also leave from the back, or join at the front.',
    },
  ],

  technical: [
    'The exact rules for a circular queue with a row `slots` of n places, `front` and `size`:',
    {
      type: 'list',
      items: [
        'enqueue(value): if `size === n`, the queue is full. Otherwise put the value in place `(front + size) % n` and add 1 to `size`.',
        'dequeue(): if `size === 0`, the queue is empty. Otherwise take the value in place `front`, set `front` to `(front + 1) % n`, and take 1 from `size`.',
        'peek(): the value in place `front`, when `size` is not 0.',
      ],
    },
    'Why keep `size`? With only a front and a back position, an empty queue and a full one look the same: in both, the back has come round to the front. `size` settles it. Leaving one place always empty also works, but is easier to get wrong.',
    'A deque adds two more rules. Adding at the front steps `front` back: `(front - 1 + n) % n`. Removing from the back takes the value in place `(front + size - 1) % n`, and `front` does not change. The `+ n` matters, because in JavaScript `%` keeps the sign of the number on its left:',
    {
      type: 'code',
      code: {
        javascript: `console.log((0 - 1) % 4)
console.log((0 - 1 + 4) % 4)
`,
      },
      caption: 'Prints -1, then 3.',
    },
    'Place −1 is not in the row. Adding n first keeps the number from dropping below 0, so stepping back from place 0 lands on place 3.',
    'When a fixed row is not enough, a circular queue can grow the way a dynamic array does: make a row twice as long, copy the values across front first into places 0, 1, 2 and so on, and set `front` to 0. Copying each value to the same place number would put the values that had wrapped around before older ones. Growing like this keeps every operation constant time amortized.',
    'JavaScript has no built-in deque: an array can `unshift` and `shift`, but each moves every value. Java’s `ArrayDeque` keeps its values in a circular row that grows when full, and Python’s `collections.deque` works at both ends in constant time. A doubly linked list with pointers to its head node and tail node is the other usual way.',
  ],

  figures: [
    {
      figure: 'ring-queue',
      caption:
        'The worked example at its end: a row of 4 places holding 5, 6, 3 and 4. front is place 2, so the queue is 3, 4, 5, 6. The back wrapped around from place 3 to place 0.',
    },
  ],

  walkthrough: {
    intro: 'A circular queue in a row of 3 places. Watch a value be refused when the row is full, then wrap around into a place a dequeue has freed.',
    code: {
      javascript: `function enqueue(queue, value) {
  if (queue.size === queue.slots.length) {
    console.log('full: ' + value + ' cannot join')
    return
  }
  const back = (queue.front + queue.size) % queue.slots.length
  queue.slots[back] = value
  queue.size++
}

function dequeue(queue) {
  if (queue.size === 0) {
    return 'empty'
  }
  const value = queue.slots[queue.front]
  queue.slots[queue.front] = undefined
  queue.front = (queue.front + 1) % queue.slots.length
  queue.size--
  return value
}

const queue = { slots: new Array(3), front: 0, size: 0 }
enqueue(queue, 1)
enqueue(queue, 2)
enqueue(queue, 3)
enqueue(queue, 4)
console.log(dequeue(queue))
enqueue(queue, 4)
console.log(queue.slots)
console.log(dequeue(queue))
console.log(dequeue(queue))
console.log(dequeue(queue))
console.log(dequeue(queue))
`,
    },
    steps: [
      { lines: [22], text: 'The queue: a row of 3 empty places, with front 0 and size 0.' },
      { lines: [23], text: 'Enqueue 1: call enqueue with the queue and 1.' },
      { lines: [1, 2], text: 'size is 0, not 3, so there is room: lines 3 and 4 are skipped.' },
      { lines: [6, 8], text: 'The back is (0 + 0) % 3 = 0. Put 1 in place 0 and add 1 to size.' },
      { lines: [24, 25], text: 'Enqueue 2 and 3 the same way, into places 1 and 2. Every place is taken.' },
      { lines: [26], text: 'Enqueue 4 into a full queue.' },
      { lines: [2, 4], text: 'size equals the number of places, so enqueue prints that 4 cannot join, and returns.' },
      { lines: [27], text: 'Dequeue, and print whatever comes back.' },
      { lines: [11, 12], text: 'size is 3, not 0, so line 13 is skipped.' },
      { lines: [15, 16], text: 'Take 1 from place 0, the front, and clear the place.' },
      { lines: [17, 19], text: 'front moves on to (0 + 1) % 3 = 1, size goes down to 2, and 1 is printed.' },
      { lines: [28], text: 'Enqueue 4 again: the back is (1 + 2) % 3 = 0, so it wraps around to place 0.' },
      { lines: [29], text: 'Print the row: [4, 2, 3]. 4 is first in the row but last in the queue, because front is place 1.' },
      { lines: [30, 31], text: 'Two dequeues give 2 and 3. After the second, front is (2 + 1) % 3 = 0: it wraps around too.' },
      { lines: [32], text: 'Dequeue again: 4, from place 0. The values left in the order they joined.' },
      { lines: [33], text: 'One dequeue too many, with size back at 0.' },
      { lines: [12, 13], text: 'size is 0, so dequeue gives back the string empty.' },
    ],
    output: ['full: 4 cannot join', '1', '[4, 2, 3]', '2', '3', '4', 'empty'],
  },

  complexity: {
    time: {
      summary: 'Every enqueue and dequeue, and every operation at either end of a deque, is a fixed number of steps.',
      best: 'One check, one read or write, and a little arithmetic.',
      average: 'The same fixed number of steps, because nothing ever moves along the row.',
      worst: 'Still a fixed number: a full row refuses the value instead of growing, so nothing is ever copied.',
      growth: { best: 'constant', average: 'constant', worst: 'constant' },
      why: [
        'enqueue writes one place, found with one addition and one remainder.',
        'dequeue reads one place and moves front on with one addition and one remainder.',
        'Values never move along the row, so the length of the queue makes no difference.',
      ],
    },
    space: {
      summary: 'A fixed row of n places, used again and again.',
      growth: 'linear',
      why: [
        'The row is made once, with one place for each value the queue can hold, plus front and size.',
        'It never grows, however many values pass through, unlike the front-position queue, whose array kept every value ever enqueued.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Every operation is one step, and values never move.',
      'The memory is fixed: places freed at the front are used again, however many values pass through.',
      'Full and empty are each one comparison, thanks to size.',
      'A deque does the work of a stack and of a queue, in one step at each end.',
    ],
    cons: [
      'A fixed row can fill up, and must then refuse values or be copied into a bigger one.',
      'The arithmetic with `%` is easy to get wrong, especially when stepping back from place 0.',
      'The order of the row is not the order of the queue, so printing the row directly is misleading.',
    ],
  },

  mistakes: [
    {
      title: 'Stepping back without adding n',
      text: 'In JavaScript `(0 - 1) % 4` is −1, so a deque that steps `front` back from place 0 with `(front - 1) % n` lands on place −1, which is not in the row. Add n before taking the remainder.',
      wrong: {
        javascript: `const n = 4
let front = 0
front = (front - 1) % n
console.log(front)
`,
      },
      right: {
        javascript: `const n = 4
let front = 0
front = (front - 1 + n) % n
console.log(front)
`,
      },
    },
    {
      title: 'Forgetting to wrap around',
      text: 'Without `%`, the back runs off the end of the row. JavaScript does not complain: writing past the end just makes the array longer, so the queue quietly stops being circular.',
      wrong: {
        javascript: `const queue = { slots: new Array(3), front: 2, size: 1 }
const back = queue.front + queue.size
queue.slots[back] = 9
console.log(queue.slots.length)
`,
      },
      right: {
        javascript: `const queue = { slots: new Array(3), front: 2, size: 1 }
const back = (queue.front + queue.size) % queue.slots.length
queue.slots[back] = 9
console.log(queue.slots.length)
`,
      },
    },
    {
      title: 'Telling full from empty by positions alone',
      text: 'With only a front position and a back position, an empty queue and a full one look the same: in both, the back has come round to the front. Keep a size as well, or always leave one place empty.',
    },
  ],

  applications: [
    {
      title: 'Sound and video',
      text: 'Audio and video software often holds the next moments of sound or picture in a fixed circular queue: one part of the program fills it while another empties it.',
    },
    {
      title: 'Keeping only the latest',
      text: 'Logs and sensors often keep only the most recent readings in a circular row. When it is full, the newest reading takes the place of the oldest.',
    },
    {
      title: 'Undo with a limit',
      text: 'An undo history that keeps only the last 100 changes is a deque: changes are added and undone at one end, and when it is full the oldest is dropped from the other end.',
    },
  ],

  interview: [
    {
      id: 'circular-queues-and-deques-why',
      level: 'intermediate',
      type: 'concept',
      question: 'Why would you use a circular queue instead of an array with a front position, and how does it tell full from empty?',
      expects:
        'A front-position queue never reuses the places before front, so its memory keeps growing. A circular queue wraps around a fixed row with %, so memory stays fixed and each operation is O(1). Empty is size 0; full is size equal to the capacity.',
      approach: 'Say what goes wrong with the plain queue over a long run, then how the ring fixes it.',
      steps: [
        'In a front-position queue, dequeued values stay in the array, which grows for ever.',
        'A circular queue puts the back at (front + size) % n and moves front on to (front + 1) % n.',
        'So places freed at the front are used again, and the memory is a fixed n places.',
        'Keep size: size 0 means empty and size n means full, which positions alone cannot tell apart.',
      ],
      why: 'Wrapping around turns the row into a ring, so the queue only needs as many places as values waiting at once.',
      alternatives: ['Leave one place always empty, so that full means the back is just behind the front.'],
      hints: ['What happens to the places before front in a plain queue?', 'Keep a count of the values: a count of 0 is empty, and a count equal to the capacity is full.'],
      followUps: ['How would you grow a full circular queue?'],
    },
    {
      id: 'circular-queues-and-deques-ring',
      level: 'intermediate',
      type: 'coding',
      question: 'Write a circular queue with a fixed capacity: enqueue, which refuses a value when the queue is full, dequeue and peek, each in one step. Write it as `makeQueue(capacity)`, `enqueue(queue, value)`, which returns true or false, and `dequeue(queue)` and `peek(queue)`, which give `\'empty\'` when there is nothing: each test is a capacity and a list of actions that the starter’s `play` carries out.',
      expects:
        'A row of capacity places, front and size. enqueue checks for full, writes at (front + size) % capacity and adds 1 to size. dequeue checks for empty, reads front, moves it on with % and takes 1 from size. All O(1).',
      approach: 'Decide what to store first: the row, front and size. Then write each operation from those, and test the moment the back wraps around.',
      steps: [
        'Make an object with a row of capacity places, front 0 and size 0.',
        'enqueue: if full, return false; otherwise write at (front + size) % capacity and add 1 to size.',
        'dequeue: if empty, say so; otherwise read front, move front on with %, and take 1 from size.',
        'peek: read front without changing anything.',
      ],
      code: {
        javascript: `function makeQueue(capacity) {
  return { slots: new Array(capacity), front: 0, size: 0 }
}

function enqueue(queue, value) {
  if (queue.size === queue.slots.length) {
    return false
  }
  queue.slots[(queue.front + queue.size) % queue.slots.length] = value
  queue.size++
  return true
}

function dequeue(queue) {
  if (queue.size === 0) {
    return 'empty'
  }
  const value = queue.slots[queue.front]
  queue.front = (queue.front + 1) % queue.slots.length
  queue.size--
  return value
}

function peek(queue) {
  if (queue.size === 0) {
    return 'empty'
  }
  return queue.slots[queue.front]
}

// Helper: do not change this. It carries out a test's actions and collects what each one gives.
function play(capacity, actions) {
  const queue = makeQueue(capacity)
  const answers = []
  for (const action of actions) {
    if (action[0] === 'enqueue') {
      answers.push(enqueue(queue, action[1]))
    } else if (action[0] === 'dequeue') {
      answers.push(dequeue(queue))
    } else {
      answers.push(peek(queue))
    }
  }
  return answers
}

const queue = makeQueue(2)
console.log(enqueue(queue, 'a'))
console.log(enqueue(queue, 'b'))
console.log(enqueue(queue, 'c'))
console.log(dequeue(queue))
console.log(enqueue(queue, 'c'))
console.log(peek(queue))
`,
      },
      why: 'The row is never longer than the capacity, and % keeps every position inside it. size settles full and empty. The program prints true, true, false, a, true, b.',
      complexity: { time: 'O(1) for every operation.', space: 'O(k) for a capacity of k.' },
      alternatives: ['Keep a back position instead of size, and leave one place always empty, so that front equal to back means empty and back just behind front means full.'],
      hints: ['Where is the back, if you know front and size?', 'The back is (front + size) % capacity: past the last place, it wraps round to place 0.'],
      run: {
        kind: 'function',
        functionName: 'play',
        starter: {
          javascript: `function makeQueue(capacity) {
  return { slots: new Array(capacity), front: 0, size: 0 }
}

function enqueue(queue, value) {
  // Put value at the back and return true, or return false when the queue is full.
  return false
}

function dequeue(queue) {
  // Take the value at the front and return it, or return 'empty'.
  return 'empty'
}

function peek(queue) {
  // Return the value at the front without taking it, or 'empty'.
  return 'empty'
}

// Helper: do not change this. It carries out a test's actions and collects what each one gives.
function play(capacity, actions) {
  const queue = makeQueue(capacity)
  const answers = []
  for (const action of actions) {
    if (action[0] === 'enqueue') {
      answers.push(enqueue(queue, action[1]))
    } else if (action[0] === 'dequeue') {
      answers.push(dequeue(queue))
    } else {
      answers.push(peek(queue))
    }
  }
  return answers
}
`,
        },
        tests: [
          { args: [2, [['enqueue', 'a'], ['enqueue', 'b'], ['enqueue', 'c'], ['dequeue'], ['enqueue', 'c'], ['peek']]], returns: [true, true, false, 'a', true, 'b'] },
          { args: [1, [['dequeue'], ['peek']]], returns: ['empty', 'empty'] },
          { args: [3, [['enqueue', 1], ['dequeue'], ['enqueue', 2], ['enqueue', 3], ['enqueue', 4], ['enqueue', 5], ['dequeue'], ['dequeue'], ['dequeue'], ['dequeue']]], returns: [true, 1, true, true, true, false, 2, 3, 4, 'empty'] },
          { args: [1, [['enqueue', 7], ['peek'], ['enqueue', 8], ['dequeue'], ['enqueue', 9], ['peek']]], returns: [true, 7, false, 7, true, 9] },
        ],
      },
      followUps: ['How would you make enqueue overwrite the oldest value instead of refusing?'],
    },
    {
      id: 'circular-queues-and-deques-trace',
      level: 'beginner',
      type: 'output',
      question: 'This uses an ordinary array as a deque. What does it print, and why would a circular deque be faster on a long one?',
      snippet: {
        javascript: `const deque = []
deque.push(1)
deque.push(2)
deque.unshift(0)
console.log(deque.pop())
console.log(deque.shift())
console.log(deque)
`,
      },
      expects:
        'It prints 2, 0 and [1]. unshift and shift work at the front but move every value along, while a circular deque only moves its front position.',
      approach: 'Write the array down after each line, and note which end each method uses.',
      steps: [
        'push 1 and push 2 give [1, 2]. unshift 0 adds at the front: [0, 1, 2].',
        'pop prints 2 from the back; shift prints 0 from the front. [1] is left.',
        'unshift and shift each moved every other value; a ring would have moved only front.',
      ],
      why: 'An array keeps its values from position 0 with no gaps, so changing the front moves everything. A ring has no fixed start, so either end can change without moving anything.',
      alternatives: [],
      hints: ['Which end does each of the four methods use?', 'push and pop use the back; unshift and shift use the front, where every other value has to move.'],
      followUps: ['Which two of these methods would make the array a stack?'],
    },
    {
      id: 'circular-queues-and-deques-shift-cost',
      level: 'intermediate',
      type: 'complexity',
      question: 'This empties a queue kept in an ordinary array by taking values from the front with shift. How do the time and the extra memory grow with n, the number of values waiting?',
      snippet: {
        javascript: `function serveAll(queue) {
  let total = 0
  while (queue.length > 0) {
    total = total + queue.shift()
  }
  return total
}

const queue = []
for (let i = 1; i <= 5; i++) {
  queue.push(i)
}
console.log(serveAll(queue))
`,
      },
      expects:
        'Each shift moves every value still waiting one place towards the front, so the moves add up to (n − 1) + (n − 2) + … + 1 + 0, about n² ÷ 2: O(n²) time. The extra memory is one total: O(1). With a front position or a circular queue, each dequeue is one step, so emptying the queue is O(n).',
      approach: 'Ask what one shift costs when k values are left, then add that up as k goes from n down to 1.',
      steps: [
        'shift takes the value at position 0, then moves every other value one place down so that the array starts at 0 again.',
        'With k values left, that is k − 1 moves.',
        'Over the whole loop the moves add up to n × (n − 1) ÷ 2, which grows with n²: O(n²) time.',
        'Only total is kept besides the queue itself: O(1) extra memory.',
      ],
      why: 'The loop runs n times, which looks linear, but each round hides a cost that grows with the values left. A circular queue only moves its front position, so each dequeue is one step and the whole job is O(n).',
      complexity: { time: 'O(n²): each shift moves every value still waiting.', space: 'O(1): one total.' },
      answer: { time: 'quadratic', space: 'constant' },
      alternatives: ['Keep a front position and move it on instead of calling shift, or use a circular queue: each dequeue is one step, so emptying the queue is O(n).'],
      hints: ['What does shift have to do to the values behind the one it takes?', 'With k values left, one shift moves k − 1 of them. Add that up for k from n down to 1.'],
      followUps: ['How would you empty the queue in O(n) with an ordinary array?', 'Why is push at the back not slow in the same way?'],
    },
  ],

  exercises: [
    {
      id: 'circular-queues-and-deques-latest',
      title: 'Keep the latest readings',
      level: 'intermediate',
      kind: 'function',
      functionName: 'latest',
      prompt: [
        'A sensor sends readings one at a time, and only the last k need to be kept. Write a function `latest(readings, k)` that returns the last k readings, oldest first, or all of them if there are fewer than k.',
        'Use a row of k places: write each reading into the next place, wrapping around so that a new reading takes the place of the oldest. Then read the row out from the oldest place.',
      ],
      examples: [
        { input: 'latest([1, 2, 3, 4, 5], 3)', output: '[3, 4, 5]' },
        { input: 'latest([1, 2], 3)', output: '[1, 2]' },
      ],
      constraints: ['readings holds up to 1,000 numbers.', 'k is a whole number from 1 to 100.'],
      starter: {
        javascript: `function latest(readings, k) {
  const slots = new Array(k)
  let count = 0
  for (const reading of readings) {
    slots[count] = reading
    count++
  }
  return slots
}
`,
      },
      tests: [
        { args: [[1, 2, 3, 4, 5], 3], returns: [3, 4, 5] },
        { args: [[1, 2], 3], returns: [1, 2] },
        { args: [[], 2], returns: [] },
        { args: [[7], 1], returns: [7] },
        { args: [[5, 5, 6, 5], 2], returns: [6, 5] },
        { args: [[-1, -2, -3], 3], returns: [-1, -2, -3] },
      ],
      hints: [
        'Reading number count goes in place count % k.',
        'At the end, the number of readings kept is the smaller of count and k.',
        'The oldest kept reading is in place (count - kept) % k. Read kept places from there, wrapping around.',
      ],
      solutions: [
        {
          title: 'A ring of k places',
          code: {
            javascript: `function latest(readings, k) {
  const slots = new Array(k)
  let count = 0
  for (const reading of readings) {
    slots[count % k] = reading
    count++
  }
  const kept = Math.min(count, k)
  const oldest = (count - kept) % k
  const result = []
  for (let i = 0; i < kept; i++) {
    result.push(slots[(oldest + i) % k])
  }
  return result
}
`,
          },
          explanation:
            'Each reading goes into the next place. Once the row is full, that place holds the oldest reading, which it replaces. To read the row out, start at the oldest place and wrap around.',
          complexity: { time: 'O(n + k) for n readings.', space: 'O(k): the row, and the result.' },
        },
        {
          title: 'Slice the end',
          code: {
            javascript: `function latest(readings, k) {
  return readings.slice(Math.max(0, readings.length - k))
}
`,
          },
          explanation:
            'When every reading is already in one array, slice copies the last k in one line. The ring is for when readings arrive one at a time for a long time and memory must stay at k places.',
          complexity: { time: 'O(k).', space: 'O(k) for the copy.' },
        },
      ],
    },
    {
      id: 'circular-queues-and-deques-palindrome',
      title: 'A palindrome with a deque',
      level: 'beginner',
      kind: 'function',
      functionName: 'isPalindrome',
      prompt: [
        'Write a function `isPalindrome(word)` that returns true when `word` reads the same backwards as forwards. Capital letters count as different from small ones.',
        'Use a deque of the letters: remove one letter from the front and one from the back, and compare them, until one letter or none is left.',
      ],
      examples: [
        { input: "isPalindrome('level')", output: 'true' },
        { input: "isPalindrome('abca')", output: 'false' },
      ],
      constraints: ['word holds up to 100 letters.'],
      starter: {
        javascript: `function isPalindrome(word) {
  const deque = word.split('')
  return deque[0] === deque[deque.length - 1]
}
`,
      },
      tests: [
        { args: ['level'], returns: true },
        { args: ['abba'], returns: true },
        { args: [''], returns: true },
        { args: ['a'], returns: true },
        { args: ['abca'], returns: false },
        { args: ['Aa'], returns: false },
      ],
      hints: [
        'split(\'\') turns the word into an array of letters, which can serve as a deque.',
        'While more than one letter is left, compare deque.shift() with deque.pop().',
        'If any pair differs, return false. If the loop ends, return true.',
      ],
      solutions: [
        {
          title: 'An array used as a deque',
          code: {
            javascript: `function isPalindrome(word) {
  const deque = word.split('')
  while (deque.length > 1) {
    if (deque.shift() !== deque.pop()) {
      return false
    }
  }
  return true
}
`,
          },
          explanation:
            'shift removes from the front and pop from the back, so each turn compares the outermost pair left. A middle letter on its own needs no partner.',
          complexity: { time: 'O(n²) at worst, because each shift moves every letter left.', space: 'O(n) for the array of letters.' },
        },
        {
          title: 'Front and back positions',
          code: {
            javascript: `function isPalindrome(word) {
  let front = 0
  let back = word.length - 1
  while (front < back) {
    if (word[front] !== word[back]) {
      return false
    }
    front++
    back--
  }
  return true
}
`,
          },
          explanation:
            'The same comparisons, but instead of removing letters, two positions move in from the ends, as a deque in a ring would. Nothing is copied or moved, so each pair costs one step.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'circular-queue',
    input: {
      capacity: 4,
      commands: [
        { command: 'enqueue', args: [1] },
        { command: 'enqueue', args: [2] },
        { command: 'enqueue', args: [3] },
        { command: 'dequeue', args: [] },
        { command: 'dequeue', args: [] },
        { command: 'enqueue', args: [4] },
        { command: 'enqueue', args: [5] },
        { command: 'enqueue', args: [6] },
      ],
    },
    intro: 'The worked example in a row of 4 places. Watch 1 and 2 leave their places free, then 5 and 6 wrap around into them.',
  },

  experiment: {
    visualizer: 'deque-ops',
    intro: 'A deque in a ring of places. Add and remove at both ends, and watch front and back wrap around.',
    tasks: [
      'Run the example. Before each command, predict which places front and back will point at, then check.',
      'With 4 places, add 1, 2 and 3 at the front only. Predict the place each lands in, then check how front wraps around from place 0.',
      'Use only addBack and removeBack, so that the deque acts as a stack. Predict the order the values come out, then check.',
      'With 2 places, add three values. Predict which command is refused, then check.',
    ],
  },

  quiz: [
    {
      id: 'circular-queues-and-deques-quiz-places',
      type: 'output',
      question: 'A circular queue has 5 places, front 3 and size 4. What does this print?',
      code: {
        javascript: `const n = 5
const front = 3
const size = 4
console.log((front + size) % n)
console.log((front + 1) % n)
console.log((0 - 1 + n) % n)
`,
      },
      answer: ['2', '4', '4'],
      why: 'The back is 3 + 4 = 7, which wraps around to place 2. front moves on to place 4. Stepping back from place 0 gives (−1 + 5) % 5 = 4, the last place.',
    },
    {
      id: 'circular-queues-and-deques-quiz-full',
      type: 'choice',
      question: 'A circular queue has 4 places, with front 3 and size 4. What happens when you enqueue another value?',
      options: [
        { text: 'It is refused: every place is taken.', correct: true, why: 'size equals the number of places, so the queue is full.' },
        { text: 'It goes in place 3.', why: '(3 + 4) % 4 is 3, but place 3 is the front: writing there would wipe out the oldest value.' },
        { text: 'It goes in place 4, at the end of the row.', why: 'A row of 4 places has places 0 to 3. Positions always wrap around with %.' },
        { text: 'The row grows to 5 places.', why: 'A fixed row does not grow by itself. Copying it into a bigger one is a choice the code must make.' },
      ],
    },
    {
      id: 'circular-queues-and-deques-quiz-stack',
      type: 'choice',
      question: 'Which pair of deque operations makes it behave like a stack?',
      options: [
        { text: 'addBack and removeBack', correct: true, why: 'Values go in and out at the same end, so the last in is the first out: LIFO.' },
        { text: 'addBack and removeFront', why: 'Values join at one end and leave from the other: that is a queue, FIFO.' },
        { text: 'addFront and removeBack', why: 'This is also a queue, facing the other way.' },
        { text: 'removeFront and removeBack', why: 'These only take values out. A stack also needs a way in.' },
      ],
    },
    {
      id: 'circular-queues-and-deques-quiz-wrap',
      type: 'bug',
      question: 'The row holds [7, 8, 9] and front is place 2, so the queue is 9, 7, 8. This should print it front first. Which line is wrong?',
      code: {
        javascript: `const queue = { slots: [7, 8, 9], front: 2, size: 3 }
let place = queue.front
for (let i = 0; i < queue.size; i++) {
  console.log(queue.slots[place])
  place = place + 1
}
`,
      },
      line: 5,
      fixed: {
        javascript: `const queue = { slots: [7, 8, 9], front: 2, size: 3 }
let place = queue.front
for (let i = 0; i < queue.size; i++) {
  console.log(queue.slots[place])
  place = (place + 1) % queue.slots.length
}
`,
      },
      fixedPrints: ['9', '7', '8'],
      why: 'After place 2 comes place 3, which is not in the row, so undefined is printed twice. Moving on must wrap around to place 0 with %.',
    },
    {
      id: 'circular-queues-and-deques-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap so that the back wraps around inside a row of 4 places. The program should print 0.',
      code: {
        javascript: `const slots = new Array(4)
const front = 1
const size = 3
const back = (front + size) % ___
slots[back] = 'x'
console.log(back)
`,
      },
      answers: ['slots.length', '4'],
      prints: ['0'],
      why: 'The back is size places after the front: 1 + 3 = 4. Taking the remainder by the number of places, 4, wraps it around to place 0.',
    },
    {
      id: 'circular-queues-and-deques-quiz-order',
      type: 'order',
      question: 'Put the events of the worked example in order. The circular queue has 4 places and starts empty.',
      steps: [
        '1, 2 and 3 go into places 0, 1 and 2.',
        'Two dequeues give 1 and 2, and front moves to place 2.',
        '4 goes into place 3, the last place.',
        '5 wraps around to place 0.',
        '6 goes into place 1, and the queue is full.',
      ],
      why: 'Places 0 and 1 can only be used again after 1 and 2 have left them, and 5 can only wrap around once place 3 is taken.',
    },
  ],

  takeaways: [
    'A circular queue keeps its values in a fixed row and lets front and back wrap around from the last place to place 0.',
    'The back is (front + size) % n, and a dequeue moves front on to (front + 1) % n.',
    'Keep size: it tells full (size equals n) from empty (size is 0).',
    'A deque adds and removes at both ends in one step. Used at one end it is a stack; used at both, a queue.',
    'Step back from place 0 with (front - 1 + n) % n, because % in JavaScript can give a negative number.',
  ],

  related: [
    { lesson: 'queues', why: 'The queue with a front position, whose leftover places this lesson reuses.' },
    { lesson: 'doubly-linked-lists', why: 'A doubly linked list is the other usual way to build a deque.' },
    { lesson: 'dynamic-arrays', why: 'How a full row is copied into a bigger one, as a growing circular queue does.' },
    { module: 'hashing', why: 'The next topic, which also uses % to turn a number into a place in a row.' },
  ],
}
