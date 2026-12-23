// Lesson 3 of "Stacks and queues". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'queues',
  module: 'stacks-and-queues',
  title: 'Queues: first in, first out',
  summary:
    'A queue lets values join at the back and leave from the front, so the first in is the first out. Kept as an array with a front position, both ends take one step.',

  terms: [
    {
      term: 'queue',
      meaning: 'A collection where values join at one end, the back, and leave from the other end, the front, so they leave in the order they arrived.',
    },
    {
      term: 'enqueue',
      meaning: 'To add a value at the back of a queue.',
    },
    {
      term: 'dequeue',
      meaning: 'To take the value at the front of a queue off and get it back: the value that has waited longest.',
    },
    {
      term: 'FIFO',
      meaning: 'Short for “first in, first out”: the value that went in first is the first to come out. Every queue works this way.',
    },
  ],

  intro: [
    'A stack hands back the newest value first. Often that is the wrong way round. When you print three pages, you want them in the order you sent them. When people phone a help line, the caller who has waited longest should be answered next.',
    'This lesson is about the structure that keeps things in the order they arrived: the queue. You will build one from an array, see why the obvious way of taking from the front gets slow, and fix it with one extra number, the position of the front.',
  ],

  why: [
    'Lots of work has to be done in the order it arrived: pages sent to a printer, messages waiting to be sent, people waiting for a ticket, players waiting for their turn. Taking the newest first would be unfair, and sometimes simply wrong: letters typed quickly must still appear in the order you pressed them.',
    'A stack cannot do this job, because it only gives out its newest value. An array can, but the simplest way, taking each value from the front with `shift`, moves every other value along each time. A queue does the job properly, with each value joining and leaving in one step.',
  ],

  analogy: [
    'Picture a line at a shop counter. New customers join at the back. The person at the front is served and leaves. Nobody pushes in, and nobody is served from the middle. Whoever has waited longest is always next.',
    'In many lines, everyone shuffles forward a step each time somebody is served. Some shops do it differently: each customer takes a numbered ticket, and a display above the counter shows the number being served now. Nobody moves at all. When one customer is done, the number on the display just goes up by one.',
    'That display is the trick this lesson uses to make a fast queue in JavaScript.',
  ],

  beginner: [
    'A **queue** is a collection where values join at one end, the back, and leave from the other end, the front. Adding a value at the back is called **enqueue**. Taking the value at the front off is called **dequeue**. Reading the front value without taking it is a peek, as with a stack.',
    'Because values leave from the opposite end to the one they joined, they leave in the order they arrived. The rule is called **FIFO**, short for “first in, first out”. A stack is LIFO; a queue is FIFO.',
    'The quickest way to make a queue in JavaScript is an array: `push` adds at the end, which is the back, and `shift` removes the first element, which is the front.',
    {
      type: 'code',
      code: {
        javascript: `const queue = []
queue.push(4)
queue.push(7)
queue.push(2)
console.log(queue.shift())
console.log(queue[0])
console.log(queue)
`,
      },
      caption: 'Prints 4, then 7, then [7, 2].',
    },
    'The same three values went in as in the stacks lesson, 4, 7 and 2, but this time 4 came out first: it had waited longest. The peek then shows 7, the next in line.',
    {
      type: 'table',
      caption: 'A stack and a queue given the same values',
      head: ['Question', 'Stack', 'Queue'],
      rows: [
        ['Where values go in', 'the top', 'the back'],
        ['Where values come out', 'the top', 'the front'],
        ['Taken first after 4, 7, 2', '2', '4'],
        ['The rule', 'LIFO', 'FIFO'],
      ],
    },
    'There is a catch. `shift` must keep the remaining values at positions 0, 1, 2 and so on, with no gap, so it moves every one of them a place towards the front, like a line shuffling forward. With three values that hardly matters. With ten thousand in the line, every single dequeue moves nearly ten thousand values.',
    'The fix is the ticket display. Keep the values in an array and never take anything out of it. Keep a second number, `front`, the position of the value at the front. To dequeue, read `items[front]` and add 1 to `front`. Nothing moves. The queue is empty when `front` has caught up with the end of the array.',
    {
      type: 'code',
      code: {
        javascript: `const queue = { items: [], front: 0 }
queue.items.push(4)
queue.items.push(7)
queue.items.push(2)
console.log(queue.items[queue.front])
queue.front++
console.log(queue.items[queue.front])
console.log(queue.items.length - queue.front)
`,
      },
      caption: 'Prints 4, then 7, then 2.',
    },
    'The first line prints 4, the front value. Moving `front` on to 1 dequeues it, and 7 is now at the front. The last line works out how many are still waiting: 3 values in the array, minus 1 that has left, is 2.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the shop counter',
      text: 'The array is the line of customers, standing still. front is the number on the display. Serving someone moves the display on by one, and a new customer takes the next ticket at the back. Nobody shuffles forward.',
    },
  ],

  technical: [
    'The exact rules of a queue kept as `items` and `front`:',
    {
      type: 'list',
      items: [
        'enqueue(value): `items.push(value)`. One step, amortized, like any push.',
        'dequeue(): if `front === items.length`, the queue is empty. Otherwise give back `items[front]` and add 1 to `front`. One step.',
        'peek(): if the queue is empty there is nothing to read; otherwise `items[front]`.',
        'The number waiting: `items.length - front`.',
      ],
    },
    'Taking from an empty queue is the same kind of mistake as a stack underflow. `[].shift()` gives back `undefined` without an error, and so does reading `items[front]` once `front` has reached the end. Check that the queue is not empty first, as the demonstration’s code does by returning `\'empty\'`.',
    'The cost of `shift`: to remove the first of n values, the array moves the other n − 1 one place along, as the lesson on inserting and deleting counted. Emptying a queue of n values with `shift` therefore makes about n × n ÷ 2 moves in all, quadratic time for a job that should be linear. Some JavaScript engines have tricks that make `shift` faster in certain cases, but nothing promises it, so code that dequeues often from a long queue should not rely on them.',
    'The price of a front position is memory. Values that have left are still in the array, before `front`, so the array grows with every enqueue even if only a few values are ever waiting. Two simple remedies: when the queue becomes empty, start again with an empty array and `front` at 0; or, when `front` passes half the length, copy the waiting values into a new array and reset `front`. That copy happens rarely enough to add only a constant amount per dequeue. The next lesson reuses the old places instead.',
    'A queue can also be a linked list. Enqueue adds a new tail node and dequeue moves the head node on to the next one. Keeping a pointer to the tail as well as the head makes both one step, and garbage collection clears away the nodes that have left, so nothing is left behind.',
  ],

  figures: [
    {
      figure: 'queue-front',
      caption:
        'Two ways to dequeue 4 from the queue 4, 7, 2. With shift, 7 and 2 each move one place forward. With a front position nothing moves: front goes from 0 to 1, and the old place is left behind.',
    },
  ],

  walkthrough: {
    intro: 'A queue kept as an array and a front position, with enqueue and dequeue as functions. Watch front move on while the array never shrinks.',
    code: {
      javascript: `function enqueue(queue, value) {
  queue.items.push(value)
}

function dequeue(queue) {
  if (queue.front === queue.items.length) {
    return 'empty'
  }
  const value = queue.items[queue.front]
  queue.front++
  return value
}

const queue = { items: [], front: 0 }
enqueue(queue, 4)
enqueue(queue, 7)
enqueue(queue, 2)
console.log(dequeue(queue))
console.log(dequeue(queue))
enqueue(queue, 9)
console.log(dequeue(queue))
console.log(dequeue(queue))
console.log(dequeue(queue))
console.log(queue.items)
`,
    },
    steps: [
      { lines: [14], text: 'The queue: an empty array for the values, and front, the position of the value at the front, starting at 0.' },
      { lines: [15], text: 'Enqueue 4: call enqueue with the queue and the value.' },
      { lines: [1, 2], text: 'enqueue pushes the value onto the end of the array, the back of the queue. One step.' },
      { lines: [16, 17], text: 'Enqueue 7 and 2 the same way. The array is [4, 7, 2] and front is still 0.' },
      { lines: [18], text: 'Dequeue, and print whatever comes back.' },
      { lines: [5, 6], text: 'front is 0 and the array holds 3 values, so the queue is not empty and line 7 is skipped.' },
      { lines: [9, 11], text: 'Read the value at position 0, which is 4, move front on to 1, and give back 4: first in, first out. Nothing in the array moves.' },
      { lines: [19], text: 'Dequeue again: 7, from position 1. front is now 2.' },
      { lines: [20], text: 'Enqueue 9. It joins at the back, behind 2, at position 3.' },
      { lines: [21, 22], text: 'Two dequeues give 2, then 9, in the order they joined. front is now 4, the length of the array.' },
      { lines: [23], text: 'One dequeue too many, on a queue with nobody waiting.' },
      { lines: [6, 7], text: 'front equals the length of the array, so dequeue gives back the string empty, and it is printed.' },
      { lines: [24], text: 'Print the array: every value ever enqueued is still there, left behind before front.' },
    ],
    output: ['4', '7', '2', '9', 'empty', '[4, 7, 2, 9]'],
  },

  complexity: {
    time: {
      summary: 'With a front position, enqueue and dequeue each take one step, however long the queue is.',
      best: 'Every dequeue and peek, and almost every enqueue, is one step.',
      average: 'One step each. The rare copy when the array grows adds only a constant amount to each enqueue.',
      worst: 'An enqueue into a full array copies every value first, even those left behind. With shift instead, every dequeue would move n − 1 values.',
      growth: { best: 'constant', average: 'constant', worst: 'linear' },
      why: [
        'enqueue is a push onto the end of the array: nothing moves.',
        'dequeue reads one position and adds 1 to front: nothing moves either.',
        'Only growing the array costs more, and that averages out to a constant amount per enqueue.',
      ],
    },
    space: {
      summary: 'One place for every value ever enqueued, not just the ones still waiting.',
      growth: 'linear',
      why: [
        'The array keeps the values that have left, at the positions before front.',
        'So the memory grows with the number of enqueues, unless the array is reset or compacted from time to time.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Values leave in the order they arrived, so nothing waits for ever while newer values go first.',
      'With a front position, enqueue and dequeue are one step each.',
      'It needs nothing but an array and one number.',
    ],
    cons: [
      'Only the front can be taken. Reaching a value in the middle means going through the line.',
      'The front-position version keeps the values that have left, so memory grows unless it is reset.',
      '`shift` looks like one step but moves every other value, so the obvious version gets slow on long queues.',
    ],
  },

  mistakes: [
    {
      title: 'Emptying a long queue with shift',
      text: 'Each `shift` moves every remaining value one place. Emptying a queue of n values this way takes about n × n ÷ 2 moves. Keep a front position instead.',
      wrong: {
        javascript: `const queue = [4, 7, 2]
while (queue.length > 0) {
  console.log(queue.shift())
}
`,
      },
      right: {
        javascript: `const queue = { items: [4, 7, 2], front: 0 }
while (queue.front < queue.items.length) {
  console.log(queue.items[queue.front])
  queue.front++
}
`,
      },
    },
    {
      title: 'Using pop to dequeue',
      text: 'pop takes the value at the end of the array, which is the back of the queue: the newest value. That turns the queue into a stack. Dequeue takes from the front.',
      wrong: {
        javascript: `const queue = []
queue.push('Ann')
queue.push('Ben')
console.log(queue.pop())
`,
      },
      right: {
        javascript: `const queue = []
queue.push('Ann')
queue.push('Ben')
console.log(queue.shift())
`,
      },
    },
    {
      title: 'Moving front past the end',
      text: 'Adding 1 to `front` when the queue is empty pushes it past the end of the array. The next value enqueued then lands before `front` and is never dequeued. Check `front < items.length` first.',
      wrong: {
        javascript: `const queue = { items: [], front: 0 }
queue.front++
queue.items.push(5)
console.log(queue.items[queue.front])
`,
      },
      right: {
        javascript: `const queue = { items: [], front: 0 }
if (queue.front < queue.items.length) {
  queue.front++
}
queue.items.push(5)
console.log(queue.items[queue.front])
`,
      },
    },
  ],

  applications: [
    {
      title: 'Printing',
      text: 'Pages sent to a printer wait in a queue and come out in the order they were sent, however many people are printing at once.',
    },
    {
      title: 'Requests and messages',
      text: 'A program that gets more requests than it can handle at once, such as a web server, or a chat app sending messages, keeps them in a queue and deals with them in the order they arrived.',
    },
    {
      title: 'Taking turns',
      text: 'Games and computers that share time between several players or programs give one a turn, then put it back at the end of a queue, so everyone gets a go in a fair order.',
    },
  ],

  interview: [
    {
      id: 'queues-versus-stacks',
      level: 'beginner',
      type: 'concept',
      question: 'What is the difference between a stack and a queue? Give a job that needs each.',
      expects:
        'A stack is LIFO: values are added and removed at the same end, so the newest leaves first. A queue is FIFO: values join at the back and leave from the front, so the oldest leaves first. Undo needs a stack; serving requests in arrival order needs a queue.',
      approach: 'Push the same three values into each and say which comes out first. Then think of a job where that order matters.',
      steps: [
        'Both hold values waiting to be used, and both give access to only one value at a time.',
        'A stack takes and gives at the top, so the last value in is the first out.',
        'A queue takes at the back and gives at the front, so the first value in is the first out.',
        'Undo and checking brackets need the newest first; printing and taking turns need the oldest first.',
      ],
      why: 'The only difference is which end values leave from, and that decides whether the newest or the oldest is served next.',
      alternatives: [],
      hints: ['Push 1, 2 and 3 into each. What comes out first?', 'Which one would you want at a shop counter?'],
      followUps: ['How would you make a queue whose operations are all one step?', 'Can you build a queue from two stacks?'],
    },
    {
      id: 'queues-two-stacks',
      level: 'advanced',
      type: 'coding',
      question: 'Build a queue using only two stacks: arrays used with push and pop, and nothing else. Write it as `makeQueue()`, `enqueue(queue, value)` and `dequeue(queue)`, which gives `\'empty\'` when there is nothing to take: each test is a list of actions that the starter’s `play` carries out.',
      expects:
        'An inbox stack for enqueue and an outbox stack for dequeue. When the outbox is empty, pop everything from the inbox onto it, which reverses the order so the oldest is on top. Each value is moved once, so both operations are amortized O(1).',
      approach: 'A stack reverses order. Ask what happens when you reverse a reversed order: pour one stack into another and the oldest value ends up on top.',
      steps: [
        'Enqueue pushes onto the inbox.',
        'Dequeue pops from the outbox.',
        'When the outbox is empty, pop every value off the inbox and push it onto the outbox. The oldest value is now on top.',
        'If both are empty, the queue is empty.',
      ],
      code: {
        javascript: `function makeQueue() {
  return { inbox: [], outbox: [] }
}

function enqueue(queue, value) {
  queue.inbox.push(value)
}

function dequeue(queue) {
  if (queue.outbox.length === 0) {
    while (queue.inbox.length > 0) {
      queue.outbox.push(queue.inbox.pop())
    }
  }
  if (queue.outbox.length === 0) {
    return 'empty'
  }
  return queue.outbox.pop()
}

// Helper: do not change this. It carries out a test's actions and collects what dequeue gives.
function play(actions) {
  const queue = makeQueue()
  const answers = []
  for (const action of actions) {
    if (action[0] === 'enqueue') {
      enqueue(queue, action[1])
    } else {
      answers.push(dequeue(queue))
    }
  }
  return answers
}

const queue = makeQueue()
enqueue(queue, 1)
enqueue(queue, 2)
console.log(dequeue(queue))
enqueue(queue, 3)
console.log(dequeue(queue))
console.log(dequeue(queue))
console.log(dequeue(queue))
`,
      },
      why: 'Pouring the inbox into the outbox turns LIFO into FIFO. The outbox is only refilled when it is empty, so values that arrive later never jump ahead of older ones. The program prints 1, 2, 3, then empty.',
      complexity: { time: 'Amortized O(1) per operation: each value is pushed and popped at most twice.', space: 'O(n) for the two stacks.' },
      alternatives: ['An array with a front position, which is simpler when you are not limited to push and pop.'],
      hints: ['What happens to the order when you pop every value from one stack onto another?', 'When should the outbox be refilled?'],
      run: {
        kind: 'function',
        functionName: 'play',
        starter: {
          javascript: `function makeQueue() {
  return { inbox: [], outbox: [] }
}

function enqueue(queue, value) {
  queue.inbox.push(value)
}

function dequeue(queue) {
  // Return the value that has waited longest, or 'empty'. Use only push and pop.
  if (queue.inbox.length === 0) {
    return 'empty'
  }
  return queue.inbox.pop()
}

// Helper: do not change this. It carries out a test's actions and collects what dequeue gives.
function play(actions) {
  const queue = makeQueue()
  const answers = []
  for (const action of actions) {
    if (action[0] === 'enqueue') {
      enqueue(queue, action[1])
    } else {
      answers.push(dequeue(queue))
    }
  }
  return answers
}
`,
        },
        tests: [
          { args: [[['enqueue', 1], ['enqueue', 2], ['dequeue'], ['enqueue', 3], ['dequeue'], ['dequeue'], ['dequeue']]], returns: [1, 2, 3, 'empty'] },
          { args: [[['dequeue']]], returns: ['empty'] },
          { args: [[['enqueue', 'a'], ['dequeue']]], returns: ['a'] },
          { args: [[['enqueue', 5], ['enqueue', 5], ['enqueue', 6], ['dequeue'], ['enqueue', 7], ['dequeue'], ['dequeue'], ['dequeue']]], returns: [5, 5, 6, 7] },
        ],
      },
      followUps: ['What is the worst case for a single dequeue?', 'Could you build a stack from two queues?'],
    },
    {
      id: 'queues-size',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `const queue = { items: [], front: 0 }
queue.items.push('a')
queue.items.push('b')
queue.front++
queue.items.push('c')
console.log(queue.items[queue.front])
console.log(queue.items.length - queue.front)
console.log(queue.items.length)
`,
      },
      expects:
        'It prints b, 2 and 3. Moving front on dequeues a, so b is at the front, and two values are waiting. The array still holds all three, because a was left behind.',
      approach: 'Track the array and front separately. The queue is the part of the array from front onwards.',
      steps: [
        'After two pushes the array is [a, b] and front is 0.',
        'front++ dequeues a: front is 1. Then c joins: [a, b, c].',
        'The front value is items[1], b. The number waiting is 3 − 1 = 2.',
        'The array itself still has length 3.',
      ],
      why: 'With a front position, dequeuing never removes anything from the array, so the array length and the queue size are different numbers.',
      alternatives: [],
      hints: ['Which positions of the array are still in the queue?', 'Moving front on does not take a out of the array, so the array still holds three values.'],
      followUps: ['When could the array be reset to save memory?'],
    },
  ],

  exercises: [
    {
      id: 'queues-turns',
      title: 'Taking turns',
      level: 'beginner',
      kind: 'function',
      functionName: 'turnOrder',
      prompt: [
        'Players wait in a queue for their turn. On each turn, the player at the front plays, then joins the back of the queue again. Write a function `turnOrder(names, turns)` that returns the names of the players who play, in order, for that many turns.',
        '`names` is the queue at the start, front first. With nobody in it, nobody plays.',
      ],
      examples: [
        { input: "turnOrder(['Ann', 'Ben', 'Cy'], 5)", output: "['Ann', 'Ben', 'Cy', 'Ann', 'Ben']" },
        { input: "turnOrder(['Ann'], 3)", output: "['Ann', 'Ann', 'Ann']" },
      ],
      constraints: ['names holds up to 20 names; the same name may appear twice.', 'turns is a whole number from 0 to 100.'],
      starter: {
        javascript: `function turnOrder(names, turns) {
  const played = []
  for (let turn = 0; turn < turns; turn++) {
    played.push(names[turn])
  }
  return played
}
`,
      },
      tests: [
        { args: [['Ann', 'Ben', 'Cy'], 5], returns: ['Ann', 'Ben', 'Cy', 'Ann', 'Ben'] },
        { args: [['Ann'], 3], returns: ['Ann', 'Ann', 'Ann'] },
        { args: [[], 4], returns: [] },
        { args: [['Ann', 'Ben'], 0], returns: [] },
        { args: [['Ann', 'Ann', 'Ben'], 4], returns: ['Ann', 'Ann', 'Ben', 'Ann'] },
      ],
      hints: [
        'Copy the names into a queue: an array and a front position.',
        'Each turn: dequeue the front name, add it to played, and enqueue it again.',
        'If there are no names at all, return an empty array straight away.',
      ],
      solutions: [
        {
          title: 'Dequeue, play, enqueue again',
          code: {
            javascript: `function turnOrder(names, turns) {
  const played = []
  if (names.length === 0) {
    return played
  }
  const queue = { items: names.slice(), front: 0 }
  for (let turn = 0; turn < turns; turn++) {
    const name = queue.items[queue.front]
    queue.front++
    played.push(name)
    queue.items.push(name)
  }
  return played
}
`,
          },
          explanation:
            'The queue holds the players in the order they will play. Each turn takes the one at the front and puts them back at the end, so the order goes round and round. An empty queue is checked first, because there would be nobody to dequeue.',
          complexity: { time: 'O(n + t) for n names and t turns.', space: 'O(n + t): the array keeps the places left behind.' },
        },
        {
          title: 'Counting round with the remainder',
          code: {
            javascript: `function turnOrder(names, turns) {
  const played = []
  if (names.length === 0) {
    return played
  }
  for (let turn = 0; turn < turns; turn++) {
    played.push(names[turn % names.length])
  }
  return played
}
`,
          },
          explanation:
            'Nobody ever leaves this queue for good, so the order simply repeats: turn number t belongs to the player at position t % n. The remainder starts again at 0 each time it reaches n. The queue version is still the one to know, because it keeps working when players can join or leave.',
          complexity: { time: 'O(t).', space: 'O(t) for the result.' },
        },
      ],
    },
    {
      id: 'queues-recent',
      title: 'Recent requests',
      level: 'intermediate',
      kind: 'function',
      functionName: 'recentCounts',
      prompt: [
        'A server records the time of every request it gets, in milliseconds, in the order they arrive. Write a function `recentCounts(times)` that returns, for each request, how many requests arrived in the 3,000 milliseconds up to and including it: from its time minus 3,000 to its time.',
        'Keep a queue of recent times. Enqueue each new time, then dequeue times from the front while they are too old.',
      ],
      examples: [
        { input: 'recentCounts([1, 100, 3001, 3002])', output: '[1, 2, 3, 3]', note: 'At 3002, only times from 2 to 3002 count, so 1 has dropped out.' },
        { input: 'recentCounts([])', output: '[]' },
      ],
      constraints: ['times holds up to 1,000 whole numbers, each at least as big as the one before.'],
      starter: {
        javascript: `function recentCounts(times) {
  const counts = []
  for (const time of times) {
    counts.push(1)
  }
  return counts
}
`,
      },
      tests: [
        { args: [[1, 100, 3001, 3002]], returns: [1, 2, 3, 3] },
        { args: [[]], returns: [] },
        { args: [[5]], returns: [1] },
        { args: [[0, 3000, 3001]], returns: [1, 2, 2] },
        { args: [[10, 10, 10]], returns: [1, 2, 3] },
        { args: [[0, 5000, 6000, 9000]], returns: [1, 1, 2, 2] },
      ],
      hints: [
        'Keep a queue as an array and a front position.',
        'For each time: enqueue it, then move front on while items[front] < time - 3000.',
        'The count is items.length - front.',
      ],
      solutions: [
        {
          title: 'A queue of recent times',
          code: {
            javascript: `function recentCounts(times) {
  const counts = []
  const queue = { items: [], front: 0 }
  for (const time of times) {
    queue.items.push(time)
    while (queue.items[queue.front] < time - 3000) {
      queue.front++
    }
    counts.push(queue.items.length - queue.front)
  }
  return counts
}
`,
          },
          explanation:
            'The times arrive in order, so the oldest is always at the front. Once a time is too old for one request, it is too old for every later one too, so it can be dequeued for good. The queue then holds exactly the recent times.',
          complexity: { time: 'O(n): each time is enqueued once and dequeued at most once.', space: 'O(n) for the array.' },
        },
        {
          title: 'Counting from scratch each time',
          code: {
            javascript: `function recentCounts(times) {
  const counts = []
  for (let i = 0; i < times.length; i++) {
    let count = 0
    for (let j = 0; j <= i; j++) {
      if (times[j] >= times[i] - 3000) {
        count++
      }
    }
    counts.push(count)
  }
  return counts
}
`,
          },
          explanation:
            'For every request, look back at every earlier time and count the recent ones. It is easy to get right, but it looks at the same old times again and again.',
          complexity: { time: 'O(n²): a nested loop.', space: 'O(n) for the result.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'queue-ops',
    input: {
      commands: [
        { command: 'enqueue', args: [4] },
        { command: 'enqueue', args: [7] },
        { command: 'enqueue', args: [2] },
        { command: 'dequeue', args: [] },
        { command: 'peek', args: [] },
      ],
    },
    intro: 'The worked example: enqueue 4, 7 and 2, then dequeue and peek. Watch front move on instead of the values moving, and see 4, the first in, come out first.',
  },

  experiment: {
    visualizer: 'queue-lab',
    intro: 'Your own queue, starting from 4, 7 and 2. Each operation runs on a queue with a front position and is counted beside an array that uses shift.',
    tasks: [
      'Dequeue three times, saying before each run which value comes out. Then predict what a fourth dequeue does, and check.',
      'Enqueue 5, then dequeue. Predict both counts for the dequeue, front position and array shift, then check.',
      'Start from a queue of 8 values and dequeue. Predict how many moves the array shift makes, then check. How many would it be for 1,000 values?',
      'Peek twice in a row. Predict whether anything changes, then check.',
    ],
  },

  quiz: [
    {
      id: 'queues-quiz-order',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const queue = []
queue.push('a')
queue.push('b')
queue.push('c')
console.log(queue.shift())
queue.push('d')
console.log(queue.shift())
console.log(queue.shift())
`,
      },
      answer: ['a', 'b', 'c'],
      why: 'shift takes from the front, so values come out in the order they went in. d joined at the back, behind c, so it is still waiting.',
    },
    {
      id: 'queues-quiz-rule',
      type: 'choice',
      question: 'The values 1, 2 and 3 are enqueued, in that order. Then one value is dequeued. Which comes out?',
      options: [
        { text: '1', correct: true, why: 'A queue is FIFO: 1 joined first, so it is at the front.' },
        { text: '3', why: 'That is what a stack would give: the newest value. A queue gives the oldest.' },
        { text: '2', why: '2 is in the middle of the queue, and only the front can be taken.' },
        { text: 'Any of them: a queue does not keep an order.', why: 'Keeping the order of arrival is exactly what a queue is for.' },
      ],
    },
    {
      id: 'queues-quiz-shift',
      type: 'choice',
      question: 'Why is `shift()` slow on a queue of 10,000 values?',
      options: [
        { text: 'It moves each of the other 9,999 values one place towards the front.', correct: true, why: 'The array must keep its values at positions 0, 1, 2 with no gap, so every one of them moves.' },
        { text: 'It searches the array for the front value.', why: 'The front value is at position 0, which is read in one step. The cost is in the moves afterwards.' },
        { text: 'It copies the whole array into a new array.', why: 'shift changes the array where it is. The values move inside the same array.' },
        { text: 'It is not slow: removing one value is always one step.', why: 'Removing the last value is one step. Removing the first moves all the others.' },
      ],
    },
    {
      id: 'queues-quiz-pop',
      type: 'bug',
      question: 'This should print Ann, the first person to join. Which line is wrong?',
      code: {
        javascript: `const queue = []
queue.push('Ann')
queue.push('Ben')
queue.push('Cy')
console.log(queue.pop())
`,
      },
      line: 5,
      fixed: {
        javascript: `const queue = []
queue.push('Ann')
queue.push('Ben')
queue.push('Cy')
console.log(queue.shift())
`,
      },
      fixedPrints: ['Ann'],
      why: 'pop takes from the end of the array, the back of the queue, and gives Cy, the newest. Dequeue takes from the front, which shift does.',
    },
    {
      id: 'queues-quiz-front',
      type: 'blank',
      question: 'One value has been dequeued by moving front on. Fill in the gap so that the program peeks at the new front value, 8.',
      code: {
        javascript: `const queue = { items: [3, 8, 5], front: 0 }
queue.front++
console.log(queue.items[___])
`,
      },
      answers: ['queue.front'],
      prints: ['8'],
      why: 'front is the position of the value at the front of the queue. After the dequeue it is 1, so items[queue.front] is 8.',
    },
    {
      id: 'queues-quiz-line',
      type: 'order',
      question: 'Ann, Ben and Cy join a line at a shop counter, in that order. Ann is served, then Dev joins, then everyone left is served. Put the people in the order they are served.',
      steps: ['Ann is served', 'Ben is served', 'Cy is served', 'Dev is served'],
      why: 'A line is a queue, FIFO. Dev joined after Cy, so Dev waits behind Cy even though Ann had already left.',
    },
  ],

  takeaways: [
    'A queue lets values join at the back and leave from the front: enqueue and dequeue.',
    'Queues are FIFO, first in, first out. Stacks are LIFO.',
    '`push` and `shift` make a queue in one line each, but every shift moves all the other values.',
    'An array plus a front position makes enqueue and dequeue one step each, at the cost of keeping the places left behind.',
    'Check that the queue is not empty before you dequeue or peek.',
  ],

  related: [
    { lesson: 'stacks', why: 'The opposite rule, last in, first out, built the same way from an array.' },
    { lesson: 'array-insert-and-delete', why: 'Why removing the first element of an array shifts all the others.' },
    { lesson: 'singly-linked-list-operations', why: 'A linked list with a tail node: another way to keep a queue.' },
    { lesson: 'circular-queues-and-deques', why: 'A queue that reuses the places left behind, and one that works at both ends.' },
  ],
}
