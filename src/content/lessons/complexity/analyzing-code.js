// Lesson 6 of "Time and space complexity". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'analyzing-code',
  module: 'complexity',
  title: 'Reading the Big O from code',
  summary:
    'A few rules about lines, loops and loops inside loops are enough to read the growth rate of most code without running it.',

  terms: [
    { term: 'nested loop', meaning: 'A loop inside the body of another loop. The inner loop runs all the way through on every trip of the outer one.' },
    { term: 'dominant term', meaning: 'The part of a step count that grows fastest. For large inputs it is the only part that matters.' },
    { term: 'constant factor', meaning: 'A fixed number that a step count is multiplied by, such as the 3 in 3n. Big O leaves it out.' },
  ],

  intro: [
    'You can now name the growth rates and say what they mean. What is left is the skill that ties them together: looking at a piece of code and saying which one it is.',
    'It is less mysterious than it sounds. Almost all the work in a program happens in its loops, so reading the Big O mostly means finding the loops and seeing how they sit in relation to one another.',
    'A handful of rules covers most of the code you will write for a long time.',
  ],

  why: [
    'You could add a step counter to everything and run it, as the earlier lessons did. But that only tells you about the inputs you tried, and it needs finished code.',
    'Reading the growth rate from the page works on code that is half written, on code you are reviewing for someone else, and on the code you have just written on a whiteboard in an interview.',
    'It also points at the part worth fixing. When a program is slow, the cause is nearly always its most deeply repeated line, and the rules lead you straight to it.',
  ],

  analogy: [
    'Think of scaling a recipe up for a party of n guests. Before you start cooking, you can read down the recipe and see how the work will grow.',
    {
      type: 'list',
      items: [
        '**“Heat the oven.”** Once, however many guests are coming.',
        '**“Lay a place for each guest.”** Once per guest.',
        '**“Every guest clinks glasses with every other guest.”** Something done for each guest, for each guest.',
        '**“Cut the cake in half, and each piece in half again, until there is a slice for everyone.”** A few rounds of cutting, even for a crowd.',
      ],
    },
    'You did not need to throw the party to know which line of the recipe will take all evening. Reading code for its Big O is the same reading, done on a program.',
  ],

  beginner: [
    'Here are the rules. Each one is something you have already seen happen.',
    {
      type: 'list',
      ordered: true,
      items: [
        '**A line that runs once is O(1).** So is any fixed number of them: ten lines that each run once are still O(1).',
        '**Pieces that follow one another add.** A loop of n steps and then another loop of n steps is 2n steps.',
        '**A loop multiplies.** The work of its body is multiplied by the number of trips it makes. A loop over n items with an O(1) body is O(n).',
        '**A loop inside a loop multiplies twice.** This is a **nested loop**. If both make n trips, the innermost line runs n × n times.',
        '**A loop that halves makes about log n trips.** So does one whose counter doubles.',
        '**Then tidy up.** Keep only the fastest-growing part of the count and drop the number in front of it.',
      ],
    },
    'Try them on this code. There is a single loop, and then a nested loop:',
    {
      type: 'code',
      code: {
        javascript: `const n = 6
let steps = 0

for (let i = 0; i < n; i++) {
  steps = steps + 1
}

for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
      caption: 'Prints 42.',
    },
    'The first loop is n steps. The nested loop is n × n steps. They follow one another, so they add: n + n², which for n = 6 is 6 + 36 = 42.',
    'Now tidy up. The part that grows fastest is called the **dominant term**. Here it is n². The n is so small beside it for large inputs that it can be dropped, and the code is O(n²).',
    'If the dominant term has a number in front of it, that number is its **constant factor**, and it is dropped as well. A count of 3n² + n becomes O(n²).',
    {
      type: 'callout',
      kind: 'note',
      title: 'Is dropping things honest?',
      text: 'Put in a real number. For n = 1,000, the count n² + n is 1,001,000. The n² part is a million of that, and the n part is a thousand: one part in a thousand. Leaving it out changes nothing you could notice.',
    },
  ],

  technical: [
    'The rules need care in a few places, and most mistakes come from applying them without looking closely at the loops.',
    '**A loop only counts if its trips depend on the input.** `for (let i = 0; i < 10; i++)` makes ten trips whatever n is. It is O(1), and a loop of n trips with that inside it is O(n), not O(n²).',
    '**An inner loop does not have to start at the beginning.** Comparing every item with every later item uses an inner loop that starts just after the outer counter:',
    {
      type: 'code',
      code: {
        javascript: `const n = 5
let steps = 0

for (let i = 0; i < n; i++) {
  for (let j = i + 1; j < n; j++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
      caption: 'Prints 10.',
    },
    'The inner loop makes 4 trips, then 3, then 2, then 1, then none: 10 in all. In general that is n × (n − 1) ÷ 2, which multiplies out to half of n² minus half of n. The dominant term is the n² part and its constant factor is a half. Drop both extras and the code is still O(n²). Skipping half the pairs is worth doing, but it does not change the growth rate.',
    '**Different inputs get different letters.** A loop over one list of n items with a loop over another list of m items inside it is O(n × m). You cannot call it O(n²) unless the two lists are the same size.',
    '**Mixing the rules gives the other rungs.** A halving loop inside a loop of n trips is n × log n: linearithmic. Three loops inside one another, each of n trips, are O(n³).',
    '**A function call costs what is inside it.** `Math.max(...numbers)` is one line, but it has to look at every number, so it is O(n). Put it inside a loop over the same list and you have written a nested loop without seeing one.',
    '**A function that calls itself is counted by its calls.** If each call makes two more calls on an input one smaller, the number of calls doubles for every extra item: exponential time. Functions that call themselves have their own topic later in the course.',
    'Unless the code can stop early, the count you get this way is exact. If it can stop early, with `break` or `return`, the rules give you the worst case.',
    'The same reading works for memory. Look for what the code builds: a few variables are O(1), a new list as long as the input is O(n).',
  ],

  figures: [
    {
      figure: 'loop-shapes',
      caption:
        'Three shapes of code and the work they do for 8 items. One loop is a row. A nested loop is a square. A halving loop is a row that keeps being cut in half.',
    },
  ],

  walkthrough: {
    intro:
      'This code counts the pairs of numbers that add up to 10. Read it for its Big O before you read the explanation: find the loops, and see how they sit.',
    code: {
      javascript: `const numbers = [3, 7, 5, 5, 2]
let pairs = 0

for (let i = 0; i < numbers.length; i++) {
  for (let j = i + 1; j < numbers.length; j++) {
    if (numbers[i] + numbers[j] === 10) {
      pairs = pairs + 1
    }
  }
}

console.log(pairs)
`,
    },
    steps: [
      { lines: [1], text: 'The input: five numbers, so n is 5.' },
      { lines: [2], text: 'A line that runs once: O(1).' },
      { lines: [4], text: 'The outer loop makes n trips, one for each position.' },
      {
        lines: [5],
        text: 'A nested loop. It starts just after the outer counter, so each number is paired only with the numbers that come after it.',
      },
      {
        lines: [6, 8],
        text: 'The innermost lines. They run once for every pair: 10 times for five numbers, and n × (n − 1) ÷ 2 times in general.',
      },
      {
        lines: [12],
        text: 'Two pairs add up to 10: 3 with 7, and 5 with 5. This prints 2. The dominant term of the count is n², so the code is O(n²).',
      },
    ],
    output: ['2'],
  },

  complexity: {
    time: {
      summary: 'Every number is paired with every number after it: n × (n − 1) ÷ 2 comparisons, which is O(n²).',
      best: 'There is no lucky list. Both loops always run to the end, whatever the numbers are.',
      average: 'n × (n − 1) ÷ 2 comparisons. Five numbers take 10 and a thousand take 499,500.',
      worst: 'The same count. A list in which every pair adds up to 10 does more additions to `pairs`, but no more comparisons.',
      growth: { best: 'quadratic', average: 'quadratic', worst: 'quadratic' },
      why: [
        'The outer loop makes n trips. On each one the inner loop goes through the numbers that are left, which is n − 1 of them at first and fewer each time.',
        'Adding those up gives about half of n × n. The half is a constant factor and is dropped, so the growth rate is quadratic.',
        'Nothing in the code can stop early, so the best, average and worst case are the same.',
      ],
    },
    space: {
      summary: 'Three variables, `pairs`, `i` and `j`, however long the list is: O(1).',
      growth: 'constant',
      why: ['The code counts the pairs without storing them. If it kept every pair in a new list, its memory could grow as fast as its time.'],
    },
  },

  prosCons: {
    pros: [
      'It needs no finished program and no test run: a pencil and the code are enough.',
      'It shows which line does the damage, which is where to look when a program is slow.',
      'It gives an answer that holds for every input size, not just the ones somebody tried.',
    ],
    cons: [
      'A loop hidden inside a function call is easy to miss.',
      'It gives the worst case, which can be much gloomier than what usually happens.',
      'It drops the constant factors, and in real programs those sometimes matter a great deal.',
    ],
  },

  mistakes: [
    {
      title: 'Missing the loop inside a function call',
      text: '`Math.max(...numbers)` finds the largest number in a list, and to do that it has to look at every number. Calling it inside a loop over the same list repeats that whole search on every trip: O(n²) from what looks like a single loop. Work the value out once, before the loop.',
      wrong: {
        javascript: `const numbers = [4, 9, 2, 9]
let count = 0

for (const number of numbers) {
  if (number === Math.max(...numbers)) {
    count = count + 1
  }
}

console.log(count)
`,
      },
      right: {
        javascript: `const numbers = [4, 9, 2, 9]
const largest = Math.max(...numbers)
let count = 0

for (const number of numbers) {
  if (number === largest) {
    count = count + 1
  }
}

console.log(count)
`,
      },
    },
    {
      title: 'Counting the loops instead of reading them',
      text: 'Two loops do not always mean O(n²). They have to be nested, and both have to make a number of trips that grows with the input. Two loops that follow one another are O(n). A nested loop whose inner part always makes three trips is O(n) too.',
    },
    {
      title: 'Dropping something that is not smaller',
      text: 'You may only drop a term when another term in the same sum grows faster. In n + n² the n can go. In n × log n nothing is being added, so nothing can be dropped: the log n is part of the dominant term, not a constant factor.',
    },
  ],

  applications: [
    {
      title: 'Reviewing code',
      text: 'Reading someone else’s change, an experienced programmer looks first for a new loop inside an existing one. It is the commonest way for quick code to become slow.',
    },
    {
      title: 'Finding the slow part',
      text: 'When a program crawls, the dominant term says where to look: the line that is repeated most deeply. Speeding up anything else makes almost no difference.',
    },
    {
      title: 'Interviews',
      text: 'You will be asked for the time and space of every solution you write. Reading them off your own code, aloud and with reasons, is a skill interviewers look for.',
    },
  ],

  interview: [
    {
      id: 'analyzing-code-halving-inside',
      level: 'intermediate',
      type: 'output',
      question: 'What does this code print, and what is its Big O?',
      snippet: {
        javascript: `const n = 8
let steps = 0

for (let i = 0; i < n; i++) {
  for (let j = n; j > 1; j = j / 2) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
      expects:
        'That it prints 24 and is O(n log n). The candidate should see that the inner loop halves its counter, so it makes log n trips, not n, and that being nested multiplies the two.',
      approach: 'Take the loops one at a time, from the inside out. Work out the trips of the inner loop first.',
      steps: [
        'The inner loop starts `j` at 8 and halves it: 8, 4, 2. At 1 the condition fails. That is 3 trips, which is the logarithm of 8.',
        'The outer loop makes n trips: 8.',
        'The loops are nested, so the counts multiply: 8 × 3 = 24.',
        'In general that is n × log n: linearithmic time.',
      ],
      why: 'A nested loop multiplies the trips of its two loops, whatever those trips are. Here one is n and the other is log n.',
      alternatives: [],
      hints: ['How does `j` change on each trip of the inner loop?', 'Do the two loops add or multiply?'],
      followUps: ['What does it print for n = 16?', 'What is the Big O if the inner loop counts down by 1 instead?'],
    },
    {
      id: 'analyzing-code-why-drop',
      level: 'beginner',
      type: 'concept',
      question: 'When you work out a Big O, why is it right to drop constant factors and smaller terms?',
      expects:
        'Two separate reasons. Smaller terms stop mattering as the input grows, which a number or two will show. Constant factors depend on what was counted and on the computer, and they do not change how the count grows. A good answer also says when the constants do matter.',
      approach: 'Treat the two kinds of thing separately, and use real numbers for the first.',
      steps: [
        'Smaller terms: for n = 1,000, n² + n is 1,001,000. The n is one part in a thousand, and its share keeps shrinking as n grows.',
        'Constant factors: 3n and n both double when n doubles. The 3 changes the numbers but not the growth rate.',
        'The constant also depends on what you chose to count and on the computer, so it is not a fact about the method.',
        'What is left, the dominant term without its factor, is the growth rate, which is what Big O names.',
        'Constants still matter when comparing two methods with the same Big O, or for small inputs.',
      ],
      why: 'Big O describes behaviour on large inputs, and there the dominant term decides everything.',
      alternatives: [],
      hints: ['What share of n² + n is the n, when n is 1,000?', 'Does 3n grow differently from n?'],
      followUps: ['Can you drop the log n from n log n?', 'When would you care about a constant factor?'],
    },
    {
      id: 'analyzing-code-hidden-loop',
      level: 'intermediate',
      type: 'coding',
      question:
        'This code counts how many numbers are equal to the largest one. It is O(n²). Rewrite it to be O(n), and explain where the hidden work was. Write it as a function `countLargest(numbers)` that returns the count.',
      snippet: {
        javascript: `const numbers = [4, 9, 2, 9]
let count = 0

for (const number of numbers) {
  if (number === Math.max(...numbers)) {
    count = count + 1
  }
}

console.log(count)
`,
      },
      expects:
        'That `Math.max(...numbers)` looks at every number and is called once per item, which makes a nested loop. The fix is to work the largest number out once, before the loop. The answer stays the same and the work becomes linear.',
      approach: 'Ask of every function call inside the loop: what does this cost? Then ask whether its answer changes from one trip to the next.',
      steps: [
        '`Math.max(...numbers)` has to look at all n numbers to find the largest. It is O(n).',
        'It is called on every trip of a loop that makes n trips: n × n.',
        'Its answer is the same every time, because the list does not change.',
        'So call it once before the loop and keep the result in a variable.',
        'Now there are two pieces that follow one another, each O(n): O(n) in all.',
      ],
      code: {
        javascript: `function countLargest(numbers) {
  const largest = Math.max(...numbers)
  let count = 0

  for (const number of numbers) {
    if (number === largest) {
      count = count + 1
    }
  }

  return count
}

console.log(countLargest([4, 9, 2, 9]))
`,
      },
      why: 'Work that gives the same result on every trip does not belong inside the loop. Moving it out turns a multiplication into an addition.',
      complexity: { time: 'O(n): one pass to find the largest and one to count.', space: 'O(1): two variables.' },
      alternatives: ['Do both in a single pass: keep the largest so far and its count, and start the count again whenever a bigger number appears.'],
      hints: ['How many numbers does `Math.max(...numbers)` have to look at?', 'Does its answer change from one trip to the next?'],
      followUps: ['Write the single-pass version.', 'What other built-in functions hide a loop?'],
      run: {
        kind: 'function',
        functionName: 'countLargest',
        starter: {
          javascript: `function countLargest(numbers) {
  // Return how many numbers are equal to the largest one, in O(n) time.
  return 0
}
`,
        },
        tests: [
          { args: [[4, 9, 2, 9]], returns: 2 },
          { args: [[5]], returns: 1 },
          { args: [[3, 3, 3]], returns: 3 },
          { args: [[-4, -1, -1, -7]], returns: 2 },
          { args: [[]], returns: 0 },
        ],
      },
    },
    {
      id: 'analyzing-code-halving-sizes',
      level: 'advanced',
      type: 'complexity',
      question: 'How does the time this code takes grow with n, and how much memory does it need?',
      snippet: {
        javascript: `const n = 16
let steps = 0

for (let size = n; size >= 1; size = size / 2) {
  for (let i = 0; i < size; i++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
      expects:
        'O(n) time, not O(n log n), and O(1) memory. The candidate should notice that the inner loop does not make n trips every time: it makes `size` trips, and `size` halves, so the trips add up to n + n ÷ 2 + n ÷ 4 + …, which is less than 2n.',
      approach:
        'Do not multiply the trips of the two loops by habit. Write down how many trips the inner loop makes on each trip of the outer loop, then add them up.',
      steps: [
        'The outer loop makes about log n trips: `size` goes 16, 8, 4, 2 and 1. Halving again gives less than 1, which ends it.',
        'The inner loop makes `size` trips each time, not n. So the trips are 16 + 8 + 4 + 2 + 1.',
        'That is 31, which is 2 × 16 − 1. The program prints 31.',
        'In general n + n ÷ 2 + n ÷ 4 + … always stays below 2n: each new term covers only half of the gap that is left.',
        'So the time is O(n), linear. The memory is three variables, whatever n is: O(1), constant.',
      ],
      why: 'Multiplying the trips of two loops is only right when the inner loop makes the same number of trips every time. Here it makes half as many each time, so the first trip of the outer loop already does half of all the work.',
      complexity: { time: 'O(n): fewer than 2n steps in all.', space: 'O(1): `size`, `i` and `steps`.' },
      answer: { time: 'linear', space: 'constant' },
      alternatives: ['Count it the other way round: the first trip of the outer loop does n steps, and all the later trips together do fewer than n more.'],
      hints: [
        'How many trips does the inner loop make on the first trip of the outer loop, and on the second?',
        'Is it right to multiply the trips of the two loops here?',
        'Add up 16 + 8 + 4 + 2 + 1 and compare it with 2 × 16.',
      ],
      followUps: ['What is the Big O if the inner loop makes n trips every time?', 'What if `size` were divided by 3 instead of 2?'],
    },
  ],

  exercises: [
    {
      id: 'analyzing-code-pair-count',
      title: 'How many comparisons?',
      level: 'beginner',
      kind: 'function',
      functionName: 'pairComparisons',
      prompt: [
        'A method compares every item of a list with every item that comes after it.',
        'Write a function `pairComparisons(n)` that returns how many comparisons that takes for a list of `n` items. Work it out with a nested loop that counts, as the lesson does.',
      ],
      examples: [
        { input: 'pairComparisons(5)', output: '10' },
        { input: 'pairComparisons(2)', output: '1', note: 'Two items make a single pair.' },
      ],
      constraints: ['`n` is a whole number from 0 to 100.', 'A list with no items, or with one, needs no comparisons.'],
      starter: {
        javascript: `function pairComparisons(n) {
  let steps = 0

  return steps
}
`,
      },
      tests: [
        { args: [0], returns: 0 },
        { args: [1], returns: 0 },
        { args: [2], returns: 1 },
        { args: [5], returns: 10 },
        { args: [10], returns: 45 },
        { args: [100], returns: 4950 },
      ],
      hints: [
        'The outer loop runs `i` from 0 up to, but not including, `n`.',
        'The inner loop starts at `i + 1`, so that each pair is counted once.',
        'Add 1 to the counter in the innermost body.',
      ],
      solutions: [
        {
          title: 'Count with a nested loop',
          code: {
            javascript: `function pairComparisons(n) {
  let steps = 0

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      steps = steps + 1
    }
  }

  return steps
}
`,
          },
          explanation:
            'The inner loop makes n − 1 trips, then n − 2, and so on down to none. The total is n × (n − 1) ÷ 2. For 100 items that is 4,950: about half of 100 × 100. The function is itself O(n²), because it really does make every one of those trips.',
          complexity: { time: 'O(n²): it makes one trip for every pair.', space: 'O(1): three variables.' },
        },
        {
          title: 'Use the formula',
          code: {
            javascript: `function pairComparisons(n) {
  return (n * n - n) / 2
}
`,
          },
          explanation:
            'Once you know the count is n × (n − 1) ÷ 2, you can work it out directly in O(1). It is written here as n × n − n, halved, which is the same thing multiplied out. The loops were a way of finding the formula. This is the difference between counting the steps of a method and running it.',
          complexity: { time: 'O(1): one calculation.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'analyzing-code-read-three',
      title: 'Read three pieces of code',
      level: 'beginner',
      kind: 'steps',
      prompt: [
        'Give the Big O of each piece of code for an input of size n. Say which rule you used.',
        {
          type: 'code',
          code: {
            javascript: `const n = 8
let steps = 0

// A
for (let i = 0; i < n; i++) {
  for (let j = 0; j < 5; j++) {
    steps = steps + 1
  }
}

// B
for (let i = 1; i < n; i = i * 2) {
  steps = steps + 1
}

// C
for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    for (let k = 0; k < n; k++) {
      steps = steps + 1
    }
  }
}

console.log(steps)
`,
          },
        },
      ],
      examples: [{ input: 'A single loop from 0 to n', output: 'O(n): the body is O(1) and the loop makes n trips.' }],
      constraints: ['Give each answer in Big O, with the dominant term only.'],
      hints: [
        'In A, how many trips does the inner loop make? Does that depend on n?',
        'In B, how does the counter change on each trip?',
        'In C, how many loops are nested, and how many trips does each make?',
      ],
      solutions: [
        {
          title: 'Find the loops and see how they sit',
          explanation:
            'Each piece is settled by looking at what its loops depend on. A loop whose trips do not grow with n is only a constant factor. A counter that doubles gives a logarithm. Nesting multiplies.',
          steps: [
            'A is O(n). The inner loop always makes 5 trips, so the count is 5n, and the 5 is a constant factor.',
            'B is O(log n). The counter doubles, so it reaches n after about log n trips.',
            'C is O(n³). Three loops are nested and each makes n trips: n × n × n.',
            'All three together, one after another, are O(n³): C is the dominant term.',
          ],
          complexity: { time: 'O(n), O(log n) and O(n³).', space: 'O(1) for all three.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'step-counter',
    input: { program: 'grid', size: 3 },
    intro:
      'A nested loop on an input of 3 items. Watch the inner loop start again from the beginning on every trip of the outer one, and count how many times the innermost line runs.',
  },

  experiment: {
    visualizer: 'step-counter',
    input: { program: 'grid', size: 4 },
    intro:
      'Six pieces of code, each counting its own steps. Choose one and a size, read the code, and say what the count will be before you look.',
    tasks: [
      'Run “A loop inside a loop” for 4 and then for 8. The input doubled. What happened to the count?',
      'Run “Every pair, once” for 8. It takes fewer steps than the loop inside a loop. Is its growth rate different?',
      'Run “A loop that halves” for 16, 32 and 64. What does doubling the input add to the count?',
      'Run “A function that calls itself twice” for 3, then 4, then 5. What does one more item do to the count?',
      'Predict the count for “Every pair, once” with 10 items. Then run it and check.',
    ],
  },

  quiz: [
    {
      id: 'analyzing-code-quiz-fixed-inner',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const n = 4
let steps = 0

for (let i = 0; i < n; i++) {
  for (let j = 0; j < 3; j++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
      answer: ['12'],
      why: 'The outer loop makes 4 trips and the inner loop always makes 3, so the counted line runs 4 × 3 = 12 times. In general that is 3n.',
    },
    {
      id: 'analyzing-code-quiz-fixed-inner-tag',
      type: 'choice',
      question: 'A loop makes n trips. Its body is a second loop that always makes exactly 3 trips. What is the Big O?',
      options: [
        {
          text: 'O(n)',
          correct: true,
          why: 'The count is 3n. The inner loop does not grow with the input, so its 3 trips are a constant factor, and constant factors are dropped.',
        },
        {
          text: 'O(n²)',
          why: 'That needs both loops to make a number of trips that grows with n. This inner loop makes 3 trips whatever n is.',
        },
        { text: 'O(3n)', why: 'The count is 3n, but Big O leaves the constant factor out.' },
        { text: 'O(1)', why: 'The outer loop makes n trips, so the work grows with the input.' },
      ],
    },
    {
      id: 'analyzing-code-quiz-dominant',
      type: 'choice',
      question: 'A method takes n² + 50n + 1,000 steps. Which part is the dominant term?',
      options: [
        {
          text: 'n²',
          correct: true,
          why: 'It grows fastest. For n = 1,000 it is a million, while 50n is fifty thousand and the 1,000 has not moved.',
        },
        {
          text: '50n',
          why: 'It is bigger than n² only while n is below 50. After that n² pulls ahead and never looks back.',
        },
        { text: '1,000', why: 'A fixed number does not grow at all, so it can never be the dominant term of a count that grows.' },
        {
          text: 'All three together.',
          why: 'The dominant term is the single fastest-growing part. The other two are what gets dropped.',
        },
      ],
    },
    {
      id: 'analyzing-code-quiz-pairs',
      type: 'bug',
      question:
        'This should count each pair of items once: 6 pairs for 4 items. It prints 16, because it also pairs each item with itself and counts every pair twice. Which line is wrong?',
      code: {
        javascript: `const n = 4
let steps = 0

for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
      line: 5,
      fixed: {
        javascript: `const n = 4
let steps = 0

for (let i = 0; i < n; i++) {
  for (let j = i + 1; j < n; j++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
      fixedPrints: ['6'],
      why: 'Starting the inner loop at 0 pairs every item with every item, itself included. Starting it at `i + 1` pairs each item only with the ones after it. Both versions are O(n²), but only one counts the pairs correctly.',
    },
    {
      id: 'analyzing-code-quiz-method',
      type: 'order',
      question: 'Put the stages of reading a Big O from code into the right order.',
      steps: [
        'Find every loop and work out how many trips it makes.',
        'Multiply the trips of loops that are nested.',
        'Add the pieces that follow one another.',
        'Keep the dominant term and drop the rest.',
        'Drop the constant factor in front of it.',
      ],
      why: 'First you need the trips. Nesting multiplies them, and pieces in a row are added. Only once you have the whole count can you see which term dominates, and its constant factor goes last.',
    },
  ],

  takeaways: [
    'Lines that run once are O(1). Pieces that follow one another add. A loop multiplies its body by its trips.',
    'A nested loop multiplies the trips of both loops, but only if both depend on the input.',
    'A loop that halves, or whose counter doubles, makes about log n trips.',
    'Keep the dominant term and drop its constant factor. That is the Big O.',
    'A function call costs whatever is inside it. Look for the loops you cannot see.',
  ],

  related: [
    { lesson: 'common-growth-rates', why: 'The names of the growth rates this lesson reads from code.' },
    { lesson: 'space-complexity', why: 'Reading the memory a piece of code needs.' },
    { module: 'recursion', why: 'Functions that call themselves, and how to count their work.' },
    { module: 'arrays', why: 'The first topic where these rules are used on real methods.' },
  ],
}
