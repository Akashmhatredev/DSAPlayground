// Lesson 4 of "Arrays". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'array-traversal',
  module: 'arrays',
  title: 'Visiting every element',
  summary:
    'Going through an array from the first element to the last, once each, is how most questions about the whole array are answered.',

  terms: [
    {
      term: 'traversal',
      meaning: 'Going through the elements of an array in order, visiting each one once.',
    },
    {
      term: 'accumulator',
      meaning: 'A variable that builds up an answer as a loop goes along, such as a running total or a count.',
    },
  ],

  intro: [
    'Reading one element is one step. But many questions are about the whole array: what do these prices add up to, which score is the highest, how many days were colder than 10 degrees?',
    'None of those can be answered by looking at one element. Every element has to be looked at, once, in order. You have done this since the lesson on loops, adding up a basket. This lesson gives the pattern a name, shows its few common shapes, and counts what it costs.',
  ],

  why: [
    'A large share of all the code ever written goes through a collection of things one at a time: every order in a shop, every pixel in a picture, every player in a game. Once you can see the pattern, you will find it everywhere.',
    'It also sets the price of many other operations. Finding a value when you do not know its index means going through the elements until it turns up. Several of JavaScript’s built-in methods do exactly that, hidden behind one word, and knowing it lets you see their cost.',
  ],

  analogy: [
    'A caretaker checks every locker in the corridor at the end of term. She starts at locker 0, opens it, notes what is inside, closes it and moves to locker 1. She does not skip any and she does not open any twice. When she reaches the last locker, she is done.',
    'What she writes on her clipboard depends on the job. For “how many books are left in lockers?” she keeps a tally. For “what is the oldest book?” she keeps the oldest one seen so far, crossing it out whenever an older one turns up.',
    'The walk is always the same. Only the clipboard changes.',
  ],

  beginner: [
    'Going through the elements of an array in order, visiting each one once, is a **traversal**. The usual way is a counting loop that runs its counter over every index:',
    {
      type: 'code',
      code: {
        javascript: `const items = [4, 9, 2]

for (let i = 0; i < items.length; i++) {
  console.log(i + ': ' + items[i])
}
`,
      },
      caption: 'Prints 0: 4, then 1: 9, then 2: 2.',
    },
    'The counter starts at 0, the first index, and the loop carries on while it is less than the length, so it stops after the last index. Every index is visited exactly once.',
    'Most traversals keep one variable that builds up the answer as they go: a running total, a count, the largest so far. That variable is an **accumulator**. It is set before the loop starts, changed in the loop body, and read after the loop ends.',
    {
      type: 'code',
      code: {
        javascript: `const items = [4, 9, 2, 7]
let total = 0
let count = 0

for (let i = 0; i < items.length; i++) {
  total = total + items[i]
  if (items[i] > 5) {
    count = count + 1
  }
}

console.log(total)
console.log(count)
`,
      },
      caption: 'Prints 22, then 2.',
    },
    'Here there are two accumulators. `total` adds up every element. `count` goes up only for elements bigger than 5, which are 9 and 7.',
    'When you only need the elements and not their indexes, the `for...of` loop from the loops lesson is a traversal too: `for (const item of items)` visits every element once, in order.',
  ],

  technical: [
    'A traversal visits each of the n elements once and does a fixed amount of work on each, so it is O(n) in time. Doubling the array doubles the work. Its extra memory is the accumulators and the counter: O(1).',
    'Each common job is a traversal with a different accumulator:',
    {
      type: 'table',
      head: ['Job', 'Accumulator starts at', 'For each element'],
      rows: [
        ['Add up', '0', 'add the element'],
        ['Count matches', '0', 'add 1 if the element matches'],
        ['Find the largest', 'the element at index 0', 'keep the element if it is bigger'],
        ['Is something there?', 'false', 'make it true if the element matches'],
      ],
    },
    'The largest needs care: start from the element at index 0, not from 0, or an array of negative numbers will give the wrong answer. An empty array has no largest element at all, so code that might get one must handle it on its own.',
    'Some traversals can stop early. To ask “is 7 in the array?”, there is no need to go on once a 7 is found. A `break` leaves the loop at once. The worst case is still every element, when 7 is last or missing, so it is still O(n); the best case is O(1).',
    'JavaScript’s arrays have built-in methods that traverse for you. `items.includes(7)` says whether 7 is there, and `items.indexOf(7)` gives its index or -1. Each is one short line, and each looks at the elements one by one, so each is O(n). Calling one inside a loop over the same array makes a nested loop: O(n²).',
  ],

  figures: [
    {
      figure: 'array-walk',
      caption:
        'A traversal of four elements. The elements already visited are done, the one being visited is highlighted, and the accumulator under the row holds the running total.',
    },
  ],

  walkthrough: {
    intro: 'The average temperature of a week: one traversal to add up, then one division.',
    code: {
      javascript: `const temperatures = [18, 21, 19, 24, 23]
let total = 0

for (let i = 0; i < temperatures.length; i++) {
  total = total + temperatures[i]
}

const average = total / temperatures.length
console.log(total)
console.log(average)
`,
    },
    steps: [
      { lines: [1], text: 'Five readings, at indexes 0 to 4.' },
      { lines: [2], text: 'The accumulator, `total`, starts at 0: nothing has been added yet.' },
      { lines: [4], text: 'The counter visits every index once, from 0 while it is less than 5.' },
      {
        lines: [5],
        text: 'Each visit adds one reading to the total: 18, then 39, 58, 82 and finally 105.',
      },
      { lines: [8], text: 'After the traversal, divide the total by the number of readings: 105 ÷ 5 is 21.' },
      { lines: [9, 10], text: 'Print the total, 105, and the average, 21.' },
    ],
    output: ['105', '21'],
  },

  complexity: {
    time: {
      summary: 'One visit to each element: the work grows in step with the length of the array.',
      best: 'For a job that cannot stop early, such as adding up, there is no lucky array: every element is visited. A search that stops early can finish after one visit.',
      average: 'One visit for each element, n in all, for a job that cannot stop early. A search stops, on average, about halfway.',
      worst: 'Every element is visited: n visits. A search for a value that is not there is the worst case.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'The loop body runs once for each index, and does a fixed amount of work each time.',
        'Twice as many elements means twice as many visits. That is linear growth.',
        'Only a traversal that can stop early, such as a search, has a best case better than n.',
      ],
    },
    space: {
      summary: 'The counter and the accumulators, however long the array is.',
      growth: 'constant',
      why: ['The same few variables are reused on every visit. Nothing is built that grows with the array.'],
    },
  },

  prosCons: {
    pros: [
      'One pattern answers a great many questions about a whole array.',
      'It needs only a fixed number of extra variables.',
      'The work grows only in step with the array: twice the elements, twice the visits.',
    ],
    cons: [
      'It cannot be faster than one visit per element when every element matters.',
      'Built-in methods hide traversals, so a loop around them can be quadratic without looking it.',
      'Starting the counter or an accumulator in the wrong place gives wrong answers quietly.',
    ],
  },

  mistakes: [
    {
      title: 'Starting the counter at 1',
      text: 'Counting from 1 skips the element at index 0. The loop still looks as if it works, but the answer is wrong.',
      wrong: {
        javascript: `const items = [4, 9, 2]
let total = 0

for (let i = 1; i < items.length; i++) {
  total = total + items[i]
}

console.log(total)
`,
      },
      right: {
        javascript: `const items = [4, 9, 2]
let total = 0

for (let i = 0; i < items.length; i++) {
  total = total + items[i]
}

console.log(total)
`,
      },
    },
    {
      title: 'Starting the largest at 0',
      text: 'If every element is negative, none of them is bigger than 0, so the answer comes out as 0, which is not even in the array. Start from the element at index 0.',
      wrong: {
        javascript: `const items = [-4, -9, -2]
let largest = 0

for (const item of items) {
  if (item > largest) {
    largest = item
  }
}

console.log(largest)
`,
      },
      right: {
        javascript: `const items = [-4, -9, -2]
let largest = items[0]

for (const item of items) {
  if (item > largest) {
    largest = item
  }
}

console.log(largest)
`,
      },
    },
    {
      title: 'Hiding a traversal inside a loop',
      text: '`includes`, `indexOf` and `Math.max(...items)` each go through the whole array. Calling one of them on every visit of a loop over the same array turns a traversal into a nested loop.',
    },
  ],

  applications: [
    { title: 'Totals and averages', text: 'A bank statement adds up every payment; a weather report averages every reading.' },
    { title: 'Checking every item', text: 'A form checks every field before it is sent, and stops at the first one that is not filled in.' },
    { title: 'Drawing a list', text: 'Every list on a screen, from search results to a music playlist, is drawn by a traversal of an array.' },
  ],

  interview: [
    {
      id: 'array-traversal-two-loops',
      level: 'beginner',
      type: 'concept',
      question: 'JavaScript has a counting for loop and a for...of loop. When would you use each to go through an array?',
      expects:
        'for...of when only the elements are needed, because it cannot get the bounds wrong; a counting loop when the index is needed too, or when the loop should start or stop somewhere other than the ends. Both are O(n).',
      approach: 'Say what each loop hands you, then the situations where that matters.',
      steps: [
        '`for...of` gives each element in turn and manages the bounds itself, so it cannot be one out.',
        'A counting loop gives the index, from which the element is read with `items[i]`.',
        'Use a counting loop when the answer is an index, when neighbouring elements are compared, or when part of the array is visited.',
        'Use `for...of` otherwise. Both visit each element once: O(n).',
      ],
      why: 'The fewer bounds you manage by hand, the fewer chances to be one out.',
      alternatives: ['Methods such as `forEach` also traverse an array, calling a function for each element.'],
      hints: ['Which loop gives you the index?', 'Which loop can never start at the wrong place?'],
      followUps: ['How would you find the index of the largest element?', 'What does `break` do in either loop?'],
    },
    {
      id: 'array-traversal-second-largest',
      level: 'intermediate',
      type: 'coding',
      question: 'Find the second largest value in an array of at least two different numbers, in one traversal.',
      expects:
        'Two accumulators, the largest and the second largest, updated as each element is visited, with the old largest dropping to second when a new largest appears. O(n) time, O(1) space.',
      approach: 'Decide what to remember as you go, then work out how each new element changes it.',
      steps: [
        'Keep two variables: `first`, the largest so far, and `second`, the largest that is smaller than `first`.',
        'Start both at minus infinity, which is smaller than any number.',
        'For each element: if it is bigger than `first`, the old `first` becomes `second` and the element becomes `first`.',
        'Otherwise, if it is bigger than `second` and smaller than `first`, it becomes `second`.',
        'After one pass, `second` holds the answer.',
      ],
      code: {
        javascript: `function secondLargest(items) {
  let first = -Infinity
  let second = -Infinity

  for (const item of items) {
    if (item > first) {
      second = first
      first = item
    } else if (item > second && item < first) {
      second = item
    }
  }

  return second
}

console.log(secondLargest([4, 9, 2, 7]))
`,
      },
      why: 'After each visit, `first` and `second` are the two largest different values among the elements seen so far, so after the last visit they are the two largest of all.',
      complexity: { time: 'O(n): one visit per element.', space: 'O(1): two variables.' },
      alternatives: ['Two traversals: one for the largest, a second for the largest value below it. Still O(n), but twice the visits.'],
      hints: ['What has to happen to the largest so far when a bigger value turns up?', 'What should repeated values do?'],
      followUps: ['How would you find the k largest values?', 'What should it return if every element is the same?'],
      run: {
        kind: 'function',
        functionName: 'secondLargest',
        starter: {
          javascript: `function secondLargest(items) {
  // Return the second largest different value: for [9, 4, 9] it is 4.
  return 0
}
`,
        },
        tests: [
          { args: [[4, 9, 2, 7]], returns: 7 },
          { args: [[9, 4, 9]], returns: 4 },
          { args: [[5, 2]], returns: 2 },
          { args: [[1, 2, 3, 4]], returns: 3 },
          { args: [[-3, -8, -1]], returns: -3 },
          { args: [[7, 7, 3, 7]], returns: 3 },
        ],
      },
    },
    {
      id: 'array-traversal-early-stop',
      level: 'beginner',
      type: 'output',
      question: 'How many times does the loop body run, and what does the program print?',
      snippet: {
        javascript: `const items = [3, 8, 5, 8, 1]
let visits = 0
let found = false

for (let i = 0; i < items.length; i++) {
  visits = visits + 1
  if (items[i] === 8) {
    found = true
    break
  }
}

console.log(visits)
console.log(found)
`,
      },
      expects: 'Two visits, then the loop stops: it prints 2, then true. The candidate should point out that break ends the loop at the first match, and that the worst case is still every element.',
      approach: 'Follow the counter until the condition holds, then see what break does.',
      steps: [
        'Index 0 holds 3: one visit, not 8.',
        'Index 1 holds 8: two visits. `found` becomes true and `break` ends the loop.',
        'The second 8, at index 3, is never visited.',
        'The program prints 2, then true.',
      ],
      why: 'A search only needs one match, so it can stop as soon as it finds one.',
      alternatives: ['`items.includes(8)` gives the same answer in one line, by the same method.'],
      hints: ['What does break do?', 'Is the 8 at index 3 ever looked at?'],
      followUps: ['How many visits if the value were 6?', 'What is the best case and the worst case of this loop?'],
    },
  ],

  exercises: [
    {
      id: 'array-traversal-index-of-largest',
      title: 'Where is the largest?',
      level: 'beginner',
      kind: 'function',
      functionName: 'indexOfLargest',
      prompt: [
        'Write a function `indexOfLargest(items)` that returns the index of the largest element of the array.',
        'If the largest value appears more than once, return the index of the first one. The array always has at least one element.',
      ],
      examples: [
        { input: 'indexOfLargest([4, 9, 2, 7])', output: '1' },
        { input: 'indexOfLargest([5, 8, 8])', output: '1', note: 'The first of the two 8s.' },
      ],
      constraints: ['The array has at least one element.', 'Return an index, not a value.'],
      starter: {
        javascript: `function indexOfLargest(items) {
  let best = 0
  return best
}
`,
      },
      tests: [
        { args: [[4, 9, 2, 7]], returns: 1 },
        { args: [[5, 8, 8]], returns: 1 },
        { args: [[6]], returns: 0 },
        { args: [[-4, -9, -2]], returns: 2 },
        { args: [[1, 2, 3, 4]], returns: 3 },
        { args: [[7, 7, 7]], returns: 0 },
      ],
      hints: [
        'Keep the index of the largest so far, starting at 0.',
        'Use a counting loop, because you need the index.',
        'Change the index only when an element is strictly bigger, so ties keep the first one.',
      ],
      solutions: [
        {
          title: 'Remember the index, not the value',
          code: {
            javascript: `function indexOfLargest(items) {
  let best = 0

  for (let i = 1; i < items.length; i++) {
    if (items[i] > items[best]) {
      best = i
    }
  }

  return best
}
`,
          },
          explanation:
            'The accumulator is an index. The element it points at is always the largest seen so far, so comparing with `items[best]` gives the current best value without a second variable. Because the comparison is strictly greater than, a later equal value does not take over, and the first one is kept.',
          complexity: { time: 'O(n): one visit per element.', space: 'O(1): two variables.' },
        },
      ],
    },
    {
      id: 'array-traversal-all-positive',
      title: 'Are they all above zero?',
      level: 'beginner',
      kind: 'function',
      functionName: 'allPositive',
      prompt: [
        'Write a function `allPositive(items)` that returns `true` if every element is greater than 0, and `false` otherwise.',
        'Stop as soon as you know the answer. An empty array gives `true`: none of its elements is 0 or less.',
      ],
      examples: [
        { input: 'allPositive([4, 9, 2])', output: 'true' },
        { input: 'allPositive([4, -1, 2])', output: 'false' },
      ],
      constraints: ['0 is not greater than 0.', 'Return as soon as one element fails.'],
      starter: {
        javascript: `function allPositive(items) {
  return true
}
`,
      },
      tests: [
        { args: [[4, 9, 2]], returns: true },
        { args: [[4, -1, 2]], returns: false },
        { args: [[0]], returns: false },
        { args: [[]], returns: true },
        { args: [[1, 2, 3, 0]], returns: false },
        { args: [[7]], returns: true },
      ],
      hints: ['One element that is 0 or less settles the answer.', 'Return false from inside the loop; return true only after the loop has finished.'],
      solutions: [
        {
          title: 'Stop at the first failure',
          code: {
            javascript: `function allPositive(items) {
  for (const item of items) {
    if (item <= 0) {
      return false
    }
  }
  return true
}
`,
          },
          explanation:
            'A single element that is 0 or less makes the answer false, so the function returns at once. Only after every element has passed can it say true. An empty array never enters the loop and gives true. The best case is one visit; the worst case, when every element passes, is all of them.',
          complexity: { time: 'O(n) in the worst case, O(1) in the best.', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'array-traverse',
    input: { numbers: [4, 9, 2, 7], job: 'sum', target: 7 },
    intro:
      'Adding up four elements. Watch the counter visit each index in turn while the accumulator, total, grows.',
  },

  experiment: {
    visualizer: 'array-traverse',
    intro: 'Choose an array and one of three jobs. Every job visits the elements in the same order; only the accumulator changes.',
    tasks: [
      'Add up the example, then find its largest element. Do the two jobs make the same number of visits?',
      'Find the largest of an array whose largest element is first. Does the loop stop early?',
      'Count the 7s in an array that has none. What is the count, and how many visits did it take?',
      'Make an array of one element and find the largest. How many times does the loop body run?',
      'Double the length of an array and add it up again. What happens to the number of steps?',
    ],
  },

  quiz: [
    {
      id: 'array-traversal-quiz-odd',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const items = [4, 9, 2, 7, 5]
let count = 0

for (const item of items) {
  if (item % 2 === 1) {
    count = count + 1
  }
}

console.log(count)
`,
      },
      answer: ['3'],
      why: '`item % 2 === 1` is true for odd numbers. 9, 7 and 5 are odd, so the accumulator goes up three times.',
    },
    {
      id: 'array-traversal-quiz-cost',
      type: 'choice',
      question: 'A traversal adds up an array of 1,000 elements. About how much work does it do on an array of 2,000?',
      options: [
        { text: 'Twice as much.', correct: true, why: 'One visit per element: twice the elements, twice the visits. Traversal is linear.' },
        { text: 'The same.', why: 'Each element is visited once, so more elements mean more visits.' },
        { text: 'Four times as much.', why: 'That would be a nested loop. A traversal visits each element only once.' },
        { text: 'One more step.', why: 'That is how a halving method grows. A traversal looks at every element.' },
      ],
    },
    {
      id: 'array-traversal-quiz-start',
      type: 'bug',
      question: 'This program should print the total of the prices, 15. It prints 11. Which line is wrong?',
      code: {
        javascript: `const prices = [4, 9, 2]
let total = 0

for (let i = 1; i < prices.length; i++) {
  total = total + prices[i]
}

console.log(total)
`,
      },
      line: 4,
      fixed: {
        javascript: `const prices = [4, 9, 2]
let total = 0

for (let i = 0; i < prices.length; i++) {
  total = total + prices[i]
}

console.log(total)
`,
      },
      fixedPrints: ['15'],
      why: 'Starting the counter at 1 skips index 0, the first price, 4. A traversal starts at index 0.',
    },
    {
      id: 'array-traversal-quiz-largest',
      type: 'blank',
      question: 'Fill in the blank so that the program finds the largest element, even when every element is negative.',
      code: {
        javascript: `const items = [-4, -9, -2]
let largest = ___

for (const item of items) {
  if (item > largest) {
    largest = item
  }
}

console.log(largest)
`,
      },
      answers: ['items[0]', '-Infinity'],
      prints: ['-2'],
      why: 'The largest so far must start as a value from the array, or as something smaller than every number. Starting at 0 would give 0, which is not in the array.',
    },
    {
      id: 'array-traversal-quiz-pattern',
      type: 'order',
      question: 'Put the parts of a traversal with an accumulator into the right order.',
      steps: [
        'Set the accumulator to its starting value.',
        'Visit the element at index 0 and update the accumulator.',
        'Visit each following element in turn, updating the accumulator.',
        'After the last element, read the answer from the accumulator.',
      ],
      why: 'The accumulator must exist before the loop, is changed on every visit, and holds the answer only once every element has been seen.',
    },
  ],

  takeaways: [
    'A traversal visits every element of an array once, in order: from index 0 while the counter is less than the length.',
    'An accumulator builds up the answer: set before the loop, changed in it, read after it.',
    'A traversal is O(n) in time and O(1) in extra memory.',
    'A search can stop early with break, but its worst case still visits every element.',
    'includes, indexOf and Math.max each hide a traversal.',
  ],

  related: [
    { lesson: 'dynamic-arrays', why: 'How an array grows when elements are added to its end.' },
    { lesson: 'loops', why: 'The loops a traversal is built from.' },
    { module: 'searching', why: 'Faster ways to find a value, when the array is in order.' },
  ],
}
