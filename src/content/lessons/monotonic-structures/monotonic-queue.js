// Lesson 3 of "Monotonic stacks and queues". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'monotonic-queue',
  module: 'monotonic-structures',
  title: 'Monotonic queues: the largest in every window',
  summary:
    'A monotonic queue keeps a window’s candidates in falling order, popping smaller numbers off the back and dropping the front once it leaves, so the largest of every window sits at the front and the whole walk takes O(n).',

  terms: [
    {
      term: 'monotonic queue',
      meaning: 'A queue of positions whose numbers stay in order from the front to the back, falling when you want the largest. A new number first pops every number at the back that is not bigger than it, and the front is dropped once it leaves the window, so the largest is always at the front.',
    },
    {
      term: 'sliding window maximum',
      meaning: 'The problem of finding the largest number in every window of k numbers in a row, as the window slides along a list one place at a time.',
    },
  ],

  intro: [
    'The lesson on fixed-size sliding windows kept a running sum as a window moved along a list: add the number coming in, take away the one leaving. It ended with a warning. The largest number in each window is harder, because when the largest number leaves, nothing in a running sum can tell you which number is now the largest.',
    'This lesson keeps a short queue of candidates beside the window, in order from the largest to the smallest, so the largest of every window is always at its front. It is the stack of the last two lessons with one more door: numbers can also leave from the front.',
  ],

  why: [
    'The obvious way looks at every number of every window: k numbers for each of the n − k + 1 windows. For 1,000,000 readings and windows of 1,000, that is about 1,000,000,000 numbers looked at, and most of them were looked at in the window before too.',
    'Keeping the window in a heap helps, but taking the leaving number out of a heap is awkward, and every move still costs about log k steps. A monotonic queue does better. It throws away every number that can never be the largest again, and each position joins it once and leaves it at most once. So the whole walk is O(n), however big the window is.',
  ],

  analogy: [
    'Picture the crowd walking past a camera, one person at a time, from left to right. The camera’s frame holds three people at once, and for every photo you want to know who is the tallest person in it.',
    'You keep a short list of the people who could still be the tallest in some photo. When a new person steps into the frame, anyone at the end of your list who is no taller than them can be crossed off for good: the newcomer is at least as tall, and will stay in the frame longer than they will. So your list always runs from the tallest, who arrived first, down to the shortest, who arrived last.',
    'The tallest person in the frame is the first name on your list, unless that person has already walked out of the frame. Then you cross them off from the front, and the next name is the tallest.',
  ],

  beginner: [
    'A **monotonic queue** is a queue of positions whose numbers stay in order from the front to the back. To find the largest, they fall: the front holds the largest number in the window, and each position behind it holds a smaller one.',
    'It solves the **sliding window maximum**: the largest number in every window of k numbers in a row, as the window slides along the list one place at a time.',
    'For each new number, at position i, do four things:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Pop from the back every position whose number is not bigger than the new one. Those numbers can never be the largest again: the new number is at least as big and stays in the window longer.',
        'Push the new position at the back.',
        'If the position at the front has left the window, which means it is i − k or less, drop it from the front.',
        'Once the window is full, from i = k − 1 on, the number at the front position is the largest in the window. Write it down.',
      ],
    },
    'Take the numbers 1, 3, 0, 2, 5, 3, 6, 7 with windows of k = 3.',
    {
      type: 'table',
      caption: 'The walk on 1, 3, 0, 2, 5, 3, 6, 7 with k = 3. The queue is written front to back as positions, with their numbers in brackets.',
      head: ['Position: number', 'What happens', 'Queue afterwards', 'Largest'],
      rows: [
        ['0: 1', 'Push 0.', '0 (1)', 'not full yet'],
        ['1: 3', '3 ≥ 1: pop 0 from the back. Push 1.', '1 (3)', 'not full yet'],
        ['2: 0', 'Push 2.', '1 (3), 2 (0)', '3'],
        ['3: 2', '2 ≥ 0: pop 2. Push 3.', '1 (3), 3 (2)', '3'],
        ['4: 5', '5 ≥ 2: pop 3. 5 ≥ 3: pop 1. Push 4.', '4 (5)', '5'],
        ['5: 3', 'Push 5.', '4 (5), 5 (3)', '5'],
        ['6: 6', '6 ≥ 3: pop 5. 6 ≥ 5: pop 4. Push 6.', '6 (6)', '6'],
        ['7: 7', '7 ≥ 6: pop 6. Push 7.', '7 (7)', '7'],
      ],
    },
    'The answers are 3, 3, 5, 5, 6, 7. Read the queue column: from the front to the back, the numbers always fall.',
    'Here the front never had to be dropped, because each time an old largest number was about to leave, a bigger one had already popped it. Falling numbers are the other way round. For 9, 7, 5, 3, 1 with windows of 2, nothing is ever popped from the back, and from the third number on the front is dropped at every step: 9 leaves as the window moves on to 7 and 5.',
    {
      type: 'code',
      code: {
        javascript: `function windowMax(numbers, k) {
  const result = []
  const queue = []
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[0] <= i - k) {
      queue.shift()
    }
    if (i >= k - 1) {
      result.push(numbers[queue[0]])
    }
  }
  return result
}

console.log(windowMax([1, 3, 0, 2, 5, 3, 6, 7], 3).join(', '))
`,
      },
      caption: 'Prints 3, 3, 5, 5, 6, 7.',
    },
    'The queue holds positions, not numbers, so the code can tell when the front has left: a position of i − k or less is outside the window that ends at i. It is used at both ends, so it is really a deque, as in the circular queues lesson, but the name monotonic queue has stuck.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the crowd',
      text: 'The queue is your list of people who could still be the tallest in some photo. A newcomer crosses off everyone at the end of the list who is no taller, because those people leave the frame first and can never be the tallest while the newcomer is there. The first name is the tallest in the frame, until they walk out of it.',
    },
  ],

  technical: [
    'What the queue holds: after each turn, its positions are in the order they arrived, all inside the current window, and their numbers strictly fall from the front to the back. Every number in the window that is not in the queue was popped by a later number at least as big, still in the window. So the front holds the largest.',
    'Equal numbers: `<=` pops an equal number at the back, keeping only the newest, which stays in the window longest. With `<` all the equal ones are kept: also correct, but the queue gets longer.',
    'One drop is enough: the positions rise from the front, and each move takes exactly one position, i − k, out of the window. Only the front can be that position, so an `if` will do.',
    'The cost: each position is pushed once and leaves at most once, popped from the back or dropped from the front. So the walk is O(n), whatever k is. Looking at every window is O((n − k + 1) × k), about n × k when the window is small compared with the list.',
    'The catch in the short version is `shift`, which moves every remaining position one place, as the queues lesson showed. The queue holds at most k positions, but on falling numbers it shifts at every step: up to about n × k moves, no better than looking at every window. Keep a front position instead, and the drop is one step:',
    {
      type: 'code',
      code: {
        javascript: `function windowMax(numbers, k) {
  const result = []
  const queue = []
  let front = 0
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > front && numbers[queue[queue.length - 1]] <= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[front] <= i - k) {
      front++
    }
    if (i >= k - 1) {
      result.push(numbers[queue[front]])
    }
  }
  return result
}

console.log(windowMax([1, 3, 0, 2, 5, 3, 6, 7], 3).join(', '))
`,
      },
      caption: 'Prints 3, 3, 5, 5, 6, 7.',
    },
    'Here `queue.length > front` means “the queue is not empty”. Dropped places stay behind in the array, so it can grow to n entries; a circular deque keeps it to k.',
    'Edge cases: if k is larger than the list, no window is ever full and the result is empty. With k = 1 the result is the list itself. For the smallest in every window, flip the comparison, so the numbers rise from the front.',
  ],

  figures: [
    {
      figure: 'window-queue',
      caption:
        'The walk on 1, 3, 0, 2, 5, 3, 6, 7 with k = 3, as 2 arrives at position 3. The window covers positions 1 to 3. 2 pops 0 off the back of the queue, then joins it behind 3. The front holds position 1, with 3: the largest in the window.',
    },
  ],

  walkthrough: {
    intro: 'The short version again, printing the numbers in the queue each time a window is full. The example is chosen so that numbers are popped from the back and one is also dropped from the front.',
    code: {
      javascript: `function windowMax(numbers, k) {
  const result = []
  const queue = []
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[0] <= i - k) {
      queue.shift()
    }
    if (i >= k - 1) {
      result.push(numbers[queue[0]])
      const held = []
      for (const position of queue) {
        held.push(numbers[position])
      }
      console.log('window ' + (i - k + 1) + ' to ' + i + ': queue holds ' + held.join(' '))
    }
  }
  return result
}

console.log(windowMax([4, 2, 12, 3, 1, 5], 3).join(', '))
`,
    },
    steps: [
      { lines: [24], text: 'Call windowMax on six numbers with windows of 3, and print the result joined by commas.' },
      { lines: [1, 3], text: 'result will hold one largest number per window, and queue the candidates’ positions.' },
      { lines: [4, 12], text: 'i is 0: position 0, holding 4, is pushed. Nothing is dropped, and the window is not full yet, since i is less than k − 1.' },
      { lines: [4, 12], text: 'i is 1: 4 at the back is bigger than 2, so position 1 joins behind it. Still not full.' },
      { lines: [4, 8], text: 'i is 2, holding 12. It pops position 1 (2), then position 0 (4), and is pushed into the empty queue.' },
      { lines: [9, 18], text: 'Nothing has left the window. The window 0 to 2 is full, so 12, at the front, goes into result, and the queue is printed: 12.' },
      { lines: [4, 18], text: 'i is 3: 12 is bigger than 3, so position 3 joins the back. Print window 1 to 3: the queue holds 12 and 3.' },
      { lines: [4, 18], text: 'i is 4: position 4, holding 1, joins the back. Print window 2 to 4: 12, 3 and 1, falling from the front.' },
      { lines: [4, 8], text: 'i is 5, holding 5. It pops position 4 (1) and position 3 (3), stops at 12, and is pushed.' },
      { lines: [9, 10], text: 'The front is position 2, and 2 <= 5 − 3: the 12 has left the window 3 to 5, so shift drops it.' },
      { lines: [12, 18], text: 'The front is now position 5, holding 5, the largest in the window. Print window 3 to 5: the queue holds 5.' },
      { lines: [21], text: 'The loop has ended. Return the four largest numbers.' },
      { lines: [24], text: 'Print them joined by commas: 12, 12, 12, 5.' },
    ],
    output: ['window 0 to 2: queue holds 12', 'window 1 to 3: queue holds 12 3', 'window 2 to 4: queue holds 12 3 1', 'window 3 to 5: queue holds 5', '12, 12, 12, 5'],
  },

  complexity: {
    time: {
      summary: 'O(n) for n numbers, whatever the window size k: each position joins the queue once and leaves at most once. That needs a front position; with `shift`, falling numbers cost up to about n × k moves.',
      best: 'Rising numbers: each new number pops the one before it, and nothing is ever dropped. About 2n steps.',
      average: 'Some numbers pop several positions and some are dropped from the front, but each leaves at most once: between n and 2n steps.',
      worst: 'At most n pushes and n removals, from the back or the front: about 2n steps, however the numbers are arranged.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each of the n positions is pushed exactly once, and leaves at most once, from the back or the front.',
        'Each comparison at the back either pops or ends the popping for that turn: at most 2n comparisons.',
        'Looking at every window instead costs (n − k + 1) × k, about n × k when k is small compared with n.',
      ],
    },
    space: {
      summary: 'O(k) for the queue, which never holds more than the window’s k positions. The badge counts k.',
      growth: 'linear',
      why: [
        'Every position in the queue is inside the current window, so it holds at most k positions. The result, one number per window, is what the function gives back.',
        'The version with a front position keeps dropped places in its array, up to n entries, unless a circular deque is used.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Finds the largest in every window in O(n), whatever the window size, where looking at every window takes O(n × k).',
      'The largest of the current window is always at the front, ready to read in one step.',
      'Flipped, it gives the smallest in every window, and it works on readings as they arrive.',
    ],
    cons: [
      'It is harder to get right than looking at every window: the order of the four steps, `<=` or `<`, `i - k`, `k - 1`.',
      'JavaScript has no deque, so it needs `shift`, which moves every position, or a front position that leaves old places behind.',
      'It only answers the largest or the smallest, not, say, the middle value of each window.',
    ],
  },

  mistakes: [
    {
      title: 'Storing the numbers instead of their positions',
      text: 'With numbers alone, the code cannot tell whether the front has left the window. Comparing the front with the number leaving fails with equal numbers: in 5, 5, 1 with windows of 2, the second 5 popped the first, and is then dropped as if it were the one leaving.',
    },
    {
      title: 'Writing down an answer before the window is full',
      text: 'The first k − 1 numbers do not make a whole window. Writing an answer from i = 0 gives extra numbers at the start. Only record from `i >= k - 1`.',
      wrong: {
        javascript: `const numbers = [1, 3, 0, 2]
const k = 3
const result = []
const queue = []
for (let i = 0; i < numbers.length; i++) {
  while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) {
    queue.pop()
  }
  queue.push(i)
  if (queue[0] <= i - k) {
    queue.shift()
  }
  result.push(numbers[queue[0]])
}
console.log(result.join(', '))
`,
      },
      right: {
        javascript: `const numbers = [1, 3, 0, 2]
const k = 3
const result = []
const queue = []
for (let i = 0; i < numbers.length; i++) {
  while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) {
    queue.pop()
  }
  queue.push(i)
  if (queue[0] <= i - k) {
    queue.shift()
  }
  if (i >= k - 1) {
    result.push(numbers[queue[0]])
  }
}
console.log(result.join(', '))
`,
      },
    },
    {
      title: 'Trusting shift on long windows',
      text: '`shift` looks like one step but moves every position left in the queue: with a window of 10,000 and falling numbers, almost 10,000 per move. Keep a front position, or a circular deque, when windows are long.',
    },
  ],

  applications: [
    {
      title: 'Charts of the highest value lately',
      text: 'Price charts and monitoring screens can draw the highest value of the last k readings, such as the highest price of the last 20 days. That is the sliding window maximum, updated once for each new reading.',
    },
    {
      title: 'Picture filters',
      text: 'An image filter can replace each pixel with the brightest pixel in a window around it, which spreads bright areas out. Done one row at a time and then one column at a time, each pass is a sliding window maximum along a line of pixels.',
    },
    {
      title: 'Faster dynamic programming',
      text: 'Some dynamic programming problems work out each answer from the best of the previous k answers, such as a jump that can land up to k places ahead. A monotonic queue of those answers gives the best at once, so the table fills in O(n) instead of O(n × k).',
    },
  ],

  interview: [
    {
      id: 'monotonic-queue-code',
      level: 'advanced',
      type: 'coding',
      question:
        'Given a list of numbers and a window size k, return the largest number in every window of k numbers in a row. Write it as a function `windowMax(numbers, k)`.',
      expects:
        'A queue of positions whose numbers fall from the front to the back: pop smaller or equal numbers off the back, push, drop a front that has left the window, and record the front once the window is full. O(n) time, O(k) memory, and a word about shift.',
      approach: 'Ask which numbers can never be the largest again once a new number arrives, and keep only the others.',
      steps: [
        'Pop positions from the back while their numbers are not bigger than the new number.',
        'Push the new position at the back.',
        'If the front position is i − k or less, it has left the window: drop it.',
        'From i = k − 1 on, record the number at the front position.',
      ],
      code: {
        javascript: `function windowMax(numbers, k) {
  const result = []
  const queue = []
  let front = 0
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > front && numbers[queue[queue.length - 1]] <= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[front] <= i - k) {
      front++
    }
    if (i >= k - 1) {
      result.push(numbers[queue[front]])
    }
  }
  return result
}

console.log(windowMax([1, 3, 0, 2, 5, 3, 6, 7], 3).join(', '))
`,
      },
      why: 'A number with a bigger or equal number after it can never be the largest of a window still to come, so throwing it away loses nothing, and what is left falls from the front.',
      complexity: { time: 'O(n): each position is pushed once and leaves at most once.', space: 'O(k) candidates; this array keeps up to n entries unless a circular deque is used.' },
      alternatives: [
        'Look at every window: O(n × k), fine when k is tiny.',
        'Split the list into blocks of k and keep running largest values from both ends of each block; each window then needs two of them: O(n) too.',
      ],
      hints: ['When a 5 arrives, can an earlier 2 ever be the largest again?', 'Store positions so you know when the front has left the window.'],
      run: {
        kind: 'function',
        functionName: 'windowMax',
        starter: {
          javascript: `function windowMax(numbers, k) {
  // Return a list of the largest number in each window of k numbers in a row, from left to right
  return []
}
`,
        },
        tests: [
          { args: [[1, 3, 0, 2, 5, 3, 6, 7], 3], returns: [3, 3, 5, 5, 6, 7] },
          { args: [[5, 5, 1], 2], returns: [5, 5] },
          { args: [[4], 1], returns: [4] },
          { args: [[1, 2, 3], 3], returns: [3] },
          { args: [[9, 8, 7, 6], 2], returns: [9, 8, 7] },
          { args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], returns: [3, 3, 5, 5, 6, 7] },
        ],
      },
      followUps: ['How would you find the smallest in every window as well?', 'What if the numbers arrive one at a time and you must answer after each one?'],
    },
    {
      id: 'monotonic-queue-forget',
      level: 'intermediate',
      type: 'concept',
      question: 'Why can the monotonic queue throw away a number at its back for good when a bigger or equal number arrives?',
      expects:
        'The new number is at least as big and came later, so it stays in the window longer. Every window that still holds the old number holds the new one too, so the old one is never needed as an answer again.',
      approach: 'Compare the two numbers over every window that is still to come.',
      steps: [
        'The old number entered earlier, so it leaves the window earlier.',
        'Every future window that holds the old number also holds the new, bigger or equal one.',
        'So the old number is never needed as an answer again.',
      ],
      why: 'This keeps the queue short and in falling order, which is where both its speed and its correctness come from.',
      alternatives: [],
      hints: ['Which of the two leaves the window first?', 'Is there any future window with the old number but not the new one?'],
      followUps: ['Why is it safe to throw away an equal number too?', 'Could the front ever need to be dropped more than once in one step?'],
    },
    {
      id: 'monotonic-queue-values',
      level: 'advanced',
      type: 'debugging',
      question: 'This version keeps numbers in the queue instead of positions, and drops the front when it equals the number leaving the window. For 5, 5, 1 with k = 2 it prints 5, 1 instead of 5, 5. Find the bug and fix it.',
      snippet: {
        javascript: `function windowMax(numbers, k) {
  const result = []
  const queue = []
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > 0 && queue[queue.length - 1] <= numbers[i]) {
      queue.pop()
    }
    queue.push(numbers[i])
    if (i >= k && queue[0] === numbers[i - k]) {
      queue.shift()
    }
    if (i >= k - 1) {
      result.push(queue[0])
    }
  }
  return result
}

console.log(windowMax([5, 5, 1], 2).join(', '))
`,
      },
      expects:
        'The second 5 popped the first, so the 5 in the queue is the newer one. When the first 5 leaves, the check sees an equal number at the front and drops the newer 5 by mistake. Storing positions fixes it: drop the front only when its position is i − k or less.',
      approach: 'Run it by hand on 5, 5, 1 and write the queue after each number.',
      steps: [
        'i = 1: 5 <= 5, so the first 5 is popped and the second pushed. The window 0 to 1 gives 5.',
        'i = 2: 1 is pushed. numbers[0], 5, is leaving and equals the front, so the front is dropped, but it is the 5 from position 1, still in the window.',
        'Store positions, and compare positions to decide what has left.',
      ],
      code: {
        javascript: `function windowMax(numbers, k) {
  const result = []
  const queue = []
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[0] <= i - k) {
      queue.shift()
    }
    if (i >= k - 1) {
      result.push(numbers[queue[0]])
    }
  }
  return result
}

console.log(windowMax([5, 5, 1], 2).join(', '))
`,
      },
      why: 'A number does not say where it came from, so two equal numbers cannot be told apart. A position does, and the window is defined by positions.',
      complexity: {
        time: 'O(n) pushes and pops in all, but each `shift` moves up to k positions, so O(n × k) at worst. A front position instead of `shift` makes it O(n).',
        space: 'O(k) for the queue, which only holds positions inside the window.',
      },
      alternatives: ['Keep numbers but pop with `<`, so equal numbers all stay and the leaving one really is at the front. It works, but positions are clearer.'],
      hints: ['Which 5 is in the queue after position 1?', 'Which 5 does the check think is leaving?'],
      followUps: ['Does the bug ever show up when all the numbers are different?', 'Why does the position version never need to compare numbers to drop the front?'],
    },
    {
      id: 'monotonic-queue-growth',
      level: 'intermediate',
      type: 'complexity',
      question:
        'This finds the largest number in every window of k numbers. It keeps a front position instead of using `shift`. Whatever k is, how do its time and its memory grow with n, the length of the list?',
      snippet: {
        javascript: `function windowMax(numbers, k) {
  const result = []
  const queue = []
  let front = 0
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > front && numbers[queue[queue.length - 1]] <= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[front] <= i - k) {
      front++
    }
    if (i >= k - 1) {
      result.push(numbers[queue[front]])
    }
  }
  return result
}

console.log(windowMax([9, 7, 5, 3, 1], 2).join(', '))
`,
      },
      expects:
        'O(n) time: each position is pushed once and leaves at most once, popped from the back or passed by `front`, so the body of the `while` loop runs at most n times in all, not n × k. O(n) memory: `queue` never shrinks at the front, so on falling numbers, which pop nothing, it keeps all n positions; the result adds n − k + 1 more.',
      approach: 'Count what happens to each position over the whole run instead of bounding one turn of the `for` loop. For the memory, try numbers that only fall.',
      steps: [
        'The `for` loop runs n times, and each turn pushes one position.',
        'A position is popped from the back at most once, so the `while` loop’s pops add up to at most n over the whole run.',
        'Each turn moves `front` at most once and does a few more steps: O(n) time in all, whatever k is.',
        'On falling numbers such as 9, 7, 5, 3, 1 nothing is popped, and `front` only moves past positions, so the array ends with all n of them.',
        'With the result list too, the memory is O(n).',
      ],
      why: 'The total number of pops is limited by the total number of pushes, which is n. A front position avoids the cost of `shift`, but pays for it by leaving old positions in the array.',
      complexity: {
        time: 'O(n): at most n pushes, n pops and n moves of the front.',
        space: 'O(n): the array keeps up to n positions, and the result holds n − k + 1 numbers.',
      },
      answer: { time: 'linear', space: 'linear' },
      alternatives: ['A circular deque of k places keeps the candidates in O(k) memory with no `shift`; the result list is still n − k + 1 long.'],
      hints: [
        'How many times can one position be pushed, and how many times can it leave?',
        'Add up the pops over the whole run, not turn by turn.',
        'For the memory, run it on 9, 7, 5, 3, 1: is anything ever popped, and does the array ever get shorter?',
      ],
      followUps: ['What does this program print?', 'How would the time change if `front++` were replaced by `queue.shift()`?'],
    },
  ],

  exercises: [
    {
      id: 'monotonic-queue-min',
      title: 'The smallest in every window',
      level: 'intermediate',
      kind: 'function',
      functionName: 'windowMin',
      prompt: [
        'Write `windowMin(numbers, k)` that returns the smallest number in every window of k numbers in a row, in order, or an empty list if the list is shorter than k. The numbers in your queue should rise from the front to the back.',
      ],
      examples: [
        { input: 'windowMin([4, 2, 12, 3, 1, 5], 3)', output: '[2, 2, 1, 1]' },
        { input: 'windowMin([1, 2], 3)', output: '[]' },
      ],
      constraints: ['The list has from 0 to 1,000 whole numbers from -1,000 to 1,000.', 'k is a whole number from 1 to 1,000.'],
      starter: {
        javascript: `function windowMin(numbers, k) {
  const result = []
  return result
}
`,
      },
      tests: [
        { args: [[4, 2, 12, 3, 1, 5], 3], returns: [2, 2, 1, 1] },
        { args: [[], 2], returns: [] },
        { args: [[7], 1], returns: [7] },
        { args: [[5, 5, 5], 2], returns: [5, 5] },
        { args: [[-1, -3, 2, -3], 2], returns: [-3, -3, -3] },
        { args: [[1, 2], 3], returns: [] },
      ],
      hints: [
        'The slow way: for each window, look at all k numbers and keep the smallest.',
        'With a queue of positions, pop from the back while the number there is not smaller than the new one.',
        'Drop the front when it is i − k or less, and record its number from i = k − 1 on.',
      ],
      solutions: [
        {
          title: 'Look at every window',
          code: {
            javascript: `function windowMin(numbers, k) {
  const result = []
  for (let start = 0; start + k <= numbers.length; start++) {
    let smallest = numbers[start]
    for (let j = start + 1; j < start + k; j++) {
      smallest = Math.min(smallest, numbers[j])
    }
    result.push(smallest)
  }
  return result
}
`,
          },
          explanation:
            'Each window starts at a position from 0 to n − k, and the inner loop reads its k numbers. When k is larger than the list, the outer loop never runs.',
          complexity: { time: 'O((n − k + 1) × k), about n × k.', space: 'O(1) besides the result.' },
        },
        {
          title: 'A monotonic queue, rising from the front',
          code: {
            javascript: `function windowMin(numbers, k) {
  const result = []
  const queue = []
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > 0 && numbers[queue[queue.length - 1]] >= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[0] <= i - k) {
      queue.shift()
    }
    if (i >= k - 1) {
      result.push(numbers[queue[0]])
    }
  }
  return result
}
`,
          },
          explanation:
            'A number that is not smaller than a later one can never be the smallest again, so it is popped. The queue rises from the front, so the front is the smallest in the window.',
          complexity: { time: 'O(n) pushes and removals; with shift, up to about n × k moves on rising numbers.', space: 'O(k) for the queue.' },
        },
      ],
    },
    {
      id: 'monotonic-queue-calm',
      title: 'The longest calm stretch',
      level: 'advanced',
      kind: 'function',
      functionName: 'longestCalm',
      prompt: [
        'Write `longestCalm(numbers, limit)` that returns the length of the longest stretch of numbers in a row whose largest minus smallest is at most `limit`.',
        'The window grows and shrinks, as in the lesson on variable-size windows. Keep two monotonic queues, one for the largest and one for the smallest.',
      ],
      examples: [
        { input: 'longestCalm([8, 2, 4, 7], 4)', output: '2', note: '[2, 4] and [4, 7] both work; nothing longer does.' },
        { input: 'longestCalm([10, 1, 2, 4, 7, 2], 5)', output: '4', note: '[2, 4, 7, 2]: the largest is 7 and the smallest 2.' },
      ],
      constraints: ['The list has from 0 to 1,000 whole numbers from -1,000 to 1,000.', 'limit is a whole number from 0 to 2,000.'],
      starter: {
        javascript: `function longestCalm(numbers, limit) {
  return numbers.length
}
`,
      },
      tests: [
        { args: [[8, 2, 4, 7], 4], returns: 2 },
        { args: [[10, 1, 2, 4, 7, 2], 5], returns: 4 },
        { args: [[4, 2, 2, 2, 4, 4, 2, 2], 0], returns: 3 },
        { args: [[], 3], returns: 0 },
        { args: [[5], 0], returns: 1 },
        { args: [[-3, -1, -2, 5], 2], returns: 3 },
      ],
      hints: [
        'The slow way: from each start, grow the stretch, keeping its largest and smallest, until they are too far apart.',
        'For one pass, move `end` forward and keep a queue for the largest and one for the smallest in the window from `start` to `end`.',
        'While the two fronts are too far apart, move `start` on and drop any front position now before `start`.',
      ],
      solutions: [
        {
          title: 'Grow a stretch from every start',
          code: {
            javascript: `function longestCalm(numbers, limit) {
  let best = 0
  for (let start = 0; start < numbers.length; start++) {
    let high = numbers[start]
    let low = numbers[start]
    for (let end = start; end < numbers.length; end++) {
      high = Math.max(high, numbers[end])
      low = Math.min(low, numbers[end])
      if (high - low > limit) {
        break
      }
      best = Math.max(best, end - start + 1)
    }
  }
  return best
}
`,
          },
          explanation:
            'A stretch only gets wider as it grows, so once it is over the limit every longer stretch from the same start is too, and the inner loop can stop.',
          complexity: { time: 'O(n²) at worst.', space: 'O(1).' },
        },
        {
          title: 'A variable-size window with two monotonic queues',
          code: {
            javascript: `function longestCalm(numbers, limit) {
  const highs = []
  const lows = []
  let start = 0
  let best = 0
  for (let end = 0; end < numbers.length; end++) {
    while (highs.length > 0 && numbers[highs[highs.length - 1]] <= numbers[end]) {
      highs.pop()
    }
    highs.push(end)
    while (lows.length > 0 && numbers[lows[lows.length - 1]] >= numbers[end]) {
      lows.pop()
    }
    lows.push(end)
    while (numbers[highs[0]] - numbers[lows[0]] > limit) {
      start++
      if (highs[0] < start) {
        highs.shift()
      }
      if (lows[0] < start) {
        lows.shift()
      }
    }
    best = Math.max(best, end - start + 1)
  }
  return best
}
`,
          },
          explanation:
            'highs keeps the window’s largest at its front and lows its smallest. When they are too far apart, the window shrinks from the start and any front left outside is dropped. Neither end moves back, and each position joins and leaves each queue at most once.',
          complexity: { time: 'O(n) pushes and removals. Each shift also moves the positions behind it, so on long stretches front positions are faster.', space: 'O(n) for the two queues at worst.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'window-max',
    input: { numbers: [1, 3, 0, 2, 5, 3, 6, 7], k: 3 },
    intro: 'The lesson’s example, 1, 3, 0, 2, 5, 3, 6, 7 with windows of 3. Watch the back of the queue: 5 pops two positions and 6 pops two more, and in this example the front never has to be dropped.',
  },

  experiment: {
    visualizer: 'window-max',
    intro: 'Change the numbers and the window size, and run the walk again. Before each run, predict which positions leave from the back and which from the front.',
    tasks: [
      'Press "Falling numbers" (9, 7, 5, 3, 1 with k = 2). Predict how many positions are popped from the back and how many dropped from the front, then check the count at the end.',
      'Press "Rising numbers" (1 to 6 with k = 4). Predict the most positions the queue ever holds at once, then watch the queue.',
      'Press "Equal numbers" (5, 5, 5, 5 with k = 2). Does a 5 pop an equal 5 from the back? Predict it, then read the note on each step.',
      'Press "k longer than the list" (4, 2 with k = 3). Predict the result before you run it.',
    ],
  },

  quiz: [
    {
      id: 'monotonic-queue-quiz-left',
      type: 'choice',
      question: 'The walk for the largest in each window of 3 has read 6, 1, 4, 2. Which numbers are at the positions in the queue now, front to back?',
      options: [
        { text: '4, 2', correct: true, why: '4 popped 1 from the back. When 2 arrived at position 3, the front, 6 at position 0, had left the window 1 to 3, so it was dropped.' },
        { text: '6, 4, 2', why: 'This forgets to drop the front. Position 0 is 3 − 3 = 0 or less, so 6 is outside the window 1 to 3.' },
        { text: '1, 4, 2', why: '1 was popped when 4 arrived: it can never be the largest while 4 is in the window.' },
        { text: '4', why: '2 is smaller than 4, so it does not pop it, and it stays at the back: once 4 leaves, 2 may be the largest.' },
      ],
    },
    {
      id: 'monotonic-queue-quiz-run',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function windowMax(numbers, k) {
  const result = []
  const queue = []
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[0] <= i - k) {
      queue.shift()
    }
    if (i >= k - 1) {
      result.push(numbers[queue[0]])
    }
  }
  return result
}

console.log(windowMax([2, 1, 4, 3], 2).join(', '))
`,
      },
      answer: ['2, 4, 4'],
      why: 'The windows are 2, 1, then 1, 4, then 4, 3. 2 is the first largest; 4 pops both and stays at the front for the next two windows.',
    },
    {
      id: 'monotonic-queue-quiz-drop',
      type: 'bug',
      question: 'This should print 9, 7, 5, 3: the largest in each window of 2. It prints 9, 9, 7, 5. Which line is wrong?',
      code: {
        javascript: `function windowMax(numbers, k) {
  const result = []
  const queue = []
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[0] < i - k) {
      queue.shift()
    }
    if (i >= k - 1) {
      result.push(numbers[queue[0]])
    }
  }
  return result
}

console.log(windowMax([9, 7, 5, 3, 1], 2).join(', '))
`,
      },
      line: 9,
      fixed: {
        javascript: `function windowMax(numbers, k) {
  const result = []
  const queue = []
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[0] <= i - k) {
      queue.shift()
    }
    if (i >= k - 1) {
      result.push(numbers[queue[0]])
    }
  }
  return result
}

console.log(windowMax([9, 7, 5, 3, 1], 2).join(', '))
`,
      },
      fixedPrints: ['9, 7, 5, 3'],
      why: 'The window ending at i covers positions i − k + 1 to i, so position i − k has just left it. With `<`, position i − k is kept one step too long: at i = 2 the window is 7, 5, but 9 at position 0 is still at the front.',
    },
    {
      id: 'monotonic-queue-quiz-full',
      type: 'blank',
      question: 'Fill in the gap so that an answer is written only once the window is full, and the program prints 3, 3, 5, 5, 6, 7.',
      code: {
        javascript: `function windowMax(numbers, k) {
  const result = []
  const queue = []
  for (let i = 0; i < numbers.length; i++) {
    while (queue.length > 0 && numbers[queue[queue.length - 1]] <= numbers[i]) {
      queue.pop()
    }
    queue.push(i)
    if (queue[0] <= i - k) {
      queue.shift()
    }
    if (i >= ___) {
      result.push(numbers[queue[0]])
    }
  }
  return result
}

console.log(windowMax([1, 3, 0, 2, 5, 3, 6, 7], 3).join(', '))
`,
      },
      answers: ['k - 1', 'k-1'],
      prints: ['3, 3, 5, 5, 6, 7'],
      why: 'The first window covers positions 0 to k − 1, so it is full when i reaches k − 1, here 2. From there each step gives one answer: six for eight numbers.',
    },
    {
      id: 'monotonic-queue-quiz-steps',
      type: 'order',
      question: 'A new number arrives at position i. Put the steps of the monotonic queue in order.',
      steps: [
        'Pop positions from the back while their numbers are not bigger than the new number.',
        'Push position i at the back.',
        'If the position at the front is i − k or less, drop it from the front.',
        'If i is at least k − 1, write down the number at the front position.',
      ],
      why: 'Smaller numbers must leave before the new one joins, or the queue would not fall from the front, and the front is read only after anything outside the window is dropped.',
    },
    {
      id: 'monotonic-queue-quiz-cost',
      type: 'choice',
      question: 'With a front position instead of shift, how does the time of the monotonic queue grow for n numbers and windows of k?',
      options: [
        { text: 'O(n), whatever k is.', correct: true, why: 'Each position joins once and leaves at most once, from the back or the front, so the work grows with n alone.' },
        { text: 'O(n × k).', why: 'That is the cost of looking at every number of every window, which the queue avoids.' },
        { text: 'O(n log k).', why: 'That is about what a heap of the window’s numbers would cost. The queue needs no log at all.' },
        { text: 'O(k), because the queue never holds more than k positions.', why: 'k bounds the queue’s memory, not the time: every one of the n numbers still has to be read.' },
      ],
    },
  ],

  takeaways: [
    'A monotonic queue keeps positions whose numbers fall from the front to the back, so the front holds the largest in the window.',
    'For each new number: pop smaller or equal numbers off the back, push the new position, drop the front if it has left the window, and read the front once the window is full. A popped number can never be the largest again.',
    'Store positions, not numbers, so the code knows when the front leaves the window.',
    'The sliding window maximum takes O(n) time whatever k is, as long as the front is dropped in one step rather than with shift.',
  ],

  related: [
    { lesson: 'sliding-window-fixed', why: 'Windows of a fixed size, and the warning about the largest number that this lesson answers.' },
    { lesson: 'circular-queues-and-deques', why: 'A deque works at both ends, which a monotonic queue needs.' },
    { lesson: 'monotonic-stack', why: 'The same popping rule, with only one end.' },
    { lesson: 'sliding-window-variable', why: 'Windows that grow and shrink, as in the longest calm stretch.' },
  ],
}
