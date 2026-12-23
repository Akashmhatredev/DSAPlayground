// A small, complete lesson for tests. It follows the lesson format exactly
// (the validator test checks that), and belongs to the stand-in curriculum in
// ./curriculum.js as the lesson "arrays-intro".
export const fixtureLesson = {
  id: 'arrays-intro',
  module: 'arrays',
  title: 'What is an array?',
  summary: 'An array keeps several values in order under one name, each in its own numbered place.',

  terms: [
    { term: 'array', meaning: 'Several values kept in order under a single name.' },
    { term: 'index', meaning: 'The number of a place in an array. The first place is 0.' },
  ],

  intro: [
    'A program often has to remember many things of the same kind: the scores of every player, the prices of every item in a basket, the names in a class.',
    'Making one variable for each of them does not work when you do not know how many there will be. An **array** solves this: it is one name for a whole row of values.',
  ],

  why: [
    'Without arrays, a program that handles ten scores needs ten variables, and a program that handles a thousand needs a thousand. Worse, the number has to be known when the code is written.',
    'An array can hold three values or three million, and code that goes through it does not change. That is why almost every program uses them.',
  ],

  analogy: [
    'Think of a row of lockers in a corridor. Each locker has a number on its door, and each holds one thing.',
    'To fetch something you do not search: you walk straight to the locker with the right number and open it. The number is all you need.',
    {
      type: 'callout',
      kind: 'note',
      title: 'Counting from zero',
      text: 'The first locker is number 0, not number 1. It takes a little getting used to.',
    },
  ],

  beginner: [
    'An array is written as a list of values between square brackets, separated by commas:',
    {
      type: 'code',
      code: {
        javascript: `const scores = [7, 3, 9]
console.log(scores[0])
`,
      },
      caption: 'Prints 7.',
    },
    'Each place in the array has a number, its **index**. The first value is at index 0, the second at index 1, and so on. Writing the name of the array followed by an index in square brackets gives you the value in that place.',
    {
      type: 'list',
      items: [
        '`scores[0]` is 7, the first value.',
        '`scores[2]` is 9, the last of the three.',
        '`scores.length` is 3, the number of values.',
      ],
    },
    {
      type: 'table',
      caption: 'The array scores, place by place',
      head: ['Index', 'Value'],
      rows: [
        ['0', '7'],
        ['1', '3'],
        ['2', '9'],
      ],
    },
    'The last index is always one less than the length, because counting started at 0. Asking for an index that does not exist gives the special value `undefined`.',
    { type: 'figure', figure: 'labelled-boxes', caption: 'Boxes in a row, each with its own label and its own value.' },
  ],

  technical: [
    'An array stores its values side by side in memory, which is why the computer can jump straight to any index: it works out where that place is instead of walking to it.',
    'Reading or replacing the value at an index therefore takes the same small amount of work wherever the index is and however long the array is.',
    'Arrays in JavaScript can grow and shrink, and can hold values of any type, although an array usually holds values of one type because that is what makes it useful to go through.',
    'The valid indexes run from 0 to one less than the length. Anything else is outside the array.',
  ],

  figures: [{ figure: 'labelled-boxes', caption: 'Each value sits in its own numbered place.' }],

  walkthrough: {
    intro: 'Three lines that create an array, read one value from it and replace another.',
    code: {
      javascript: `const scores = [7, 3, 9]
console.log(scores[1])

scores[1] = 5
console.log(scores[1])
`,
    },
    steps: [
      { lines: [1], text: 'Create an array of three values and name it `scores`.' },
      { lines: [2], text: 'Read the value at index 1, the second place, and print it: 3.' },
      { lines: [4, 5], text: 'Replace the value at index 1 with 5, then print it again: 5.' },
    ],
    output: ['3', '5'],
  },

  complexity: {
    time: {
      summary: 'Reading or replacing one value takes one step, wherever it is in the array.',
      best: 'Reading the first value takes one step.',
      average: 'Reading a value in the middle takes one step.',
      worst: 'Reading the last value still takes one step.',
      why: [
        'The computer works out where an index is with a little arithmetic and goes straight there. It never has to pass the values in between, so the length of the array makes no difference.',
      ],
    },
    space: {
      summary: 'One place in memory for each value in the array.',
      why: ['An array of a thousand values needs a thousand places. Reading from it needs nothing extra.'],
    },
  },

  prosCons: {
    pros: ['Any value can be reached in one step by its index.', 'One name stands for any number of values.'],
    cons: [
      'Adding a value at the front means moving every other value along.',
      'Finding a value you do not know the index of means looking through the array.',
    ],
  },

  mistakes: [
    {
      title: 'Counting from one',
      text: 'The first value is at index 0. Asking for index 1 gives you the second value, not the first.',
      wrong: {
        javascript: `const scores = [7, 3, 9]
console.log(scores[1])
`,
      },
      right: {
        javascript: `const scores = [7, 3, 9]
console.log(scores[0])
`,
      },
    },
    {
      title: 'Reading past the end',
      text: 'The last index is one less than the length. `scores[scores.length]` is always `undefined`.',
    },
  ],

  applications: [
    { title: 'A playlist', text: 'The songs in a playlist are an array: they have an order, and each has a position.' },
    { title: 'A leaderboard', text: 'Scores kept in order from highest to lowest are an array that is shown row by row.' },
  ],

  interview: [
    {
      id: 'arrays-intro-index',
      level: 'beginner',
      type: 'concept',
      question: 'Why does reading `scores[2]` take the same time as reading `scores[0]`?',
      expects: 'That the values sit side by side in memory, so the place of any index can be worked out directly.',
      approach: 'Describe how the computer finds a place from an index, then say what that means for the work done.',
      steps: [
        'The values of an array are stored next to each other.',
        'From the index, the computer works out exactly where the value is and goes straight to it.',
      ],
      why: 'Nothing has to be walked past, so the position of the value and the length of the array do not matter.',
      alternatives: [],
      hints: ['Does the computer look at the values before the one you asked for?', 'What does the computer need to know to find the place of an index?'],
      followUps: ['Is the same true of finding a value when you do not know its index?'],
    },
    {
      id: 'arrays-intro-last',
      level: 'beginner',
      type: 'coding',
      question: 'Print the last value of an array without knowing how long it is.',
      expects: 'Use of the length, minus one, as the index, and an explanation of why one is taken away.',
      approach: 'Ask what the last index is for an array of three values, then write that in terms of the length.',
      steps: ['The length is the number of values.', 'Indexes start at 0, so the last index is the length minus one.'],
      code: {
        javascript: `console.log(scores[scores.length - 1])
`,
      },
      why: 'With three values the indexes are 0, 1 and 2, so the last one is always one less than the length.',
      complexity: { time: 'One step.', space: 'Nothing extra.' },
      alternatives: ['`scores.at(-1)` does the same in modern JavaScript.'],
      hints: ['What is the last index of an array of three values?', 'Write that index using the length.'],
      run: {
        kind: 'program',
        given: ['scores'],
        starter: {
          javascript: `console.log(scores[scores.length])
`,
        },
        tests: [
          { given: { scores: [7, 3, 9] }, prints: ['9'] },
          { given: { scores: ['a'] }, prints: ['a'] },
        ],
      },
      followUps: ['What does your code print for an empty array?'],
    },
  ],

  exercises: [
    {
      id: 'arrays-intro-first',
      title: 'The first value',
      level: 'beginner',
      kind: 'function',
      functionName: 'firstOf',
      prompt: ['Write a function named `firstOf` that returns the first value of an array.'],
      examples: [{ input: 'firstOf([7, 3, 9])', output: '7', note: 'The first value is at index 0.' }],
      constraints: ['The array has at least one value.'],
      starter: {
        javascript: `function firstOf(values) {
  return values[1]
}
`,
      },
      tests: [
        { args: [[7, 3, 9]], returns: 7 },
        { args: [[4]], returns: 4 },
        { args: [['a', 'b']], returns: 'a' },
      ],
      hints: ['What is the index of the first place?', 'The starter is one out.'],
      solutions: [
        {
          title: 'Index zero',
          code: {
            javascript: `function firstOf(values) {
  return values[0]
}
`,
          },
          explanation: 'The first value of an array is always at index 0, so that is the index to read.',
          complexity: { time: 'One step.', space: 'Nothing extra.' },
        },
      ],
    },
    {
      id: 'arrays-intro-swap-ends',
      title: 'First and last',
      level: 'beginner',
      kind: 'program',
      given: ['values'],
      prompt: ['An array is already set for you in the variable `values`. Print its first value, then its last.'],
      examples: [{ input: 'values is [7, 3, 9]', output: '7, then 9' }],
      constraints: ['The array has at least one value.'],
      starter: {
        javascript: `// values is already set for you.
console.log(values[0])
`,
      },
      tests: [
        { given: { values: [7, 3, 9] }, prints: ['7', '9'] },
        { given: { values: [4] }, prints: ['4', '4'] },
      ],
      hints: ['The last index is one less than the length.'],
      solutions: [
        {
          title: 'Two reads',
          code: {
            javascript: `console.log(values[0])
console.log(values[values.length - 1])
`,
          },
          explanation: 'The first value is at index 0 and the last at the length minus one. Each is read and printed.',
          complexity: { time: 'Two steps.', space: 'Nothing extra.' },
        },
      ],
    },
    {
      id: 'arrays-intro-on-paper',
      title: 'Name the indexes',
      level: 'beginner',
      kind: 'steps',
      prompt: ['For the array `[4, 8, 15, 16]`, write down the index of each value and the length of the array.'],
      examples: [],
      constraints: [],
      hints: ['Start counting at 0.'],
      solutions: [
        {
          title: 'Count from zero',
          steps: ['4 is at index 0.', '8 is at index 1.', '15 is at index 2.', '16 is at index 3. The length is 4.'],
          explanation: 'There are four values, so the length is 4, and the indexes run from 0 to 3.',
          complexity: { time: 'Nothing to run.', space: 'Nothing to store.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'sum-loop',
    input: { prices: [7, 3, 9] },
    intro: 'A loop going through an array of three values, one step at a time. Watch each place being visited.',
  },

  experiment: {
    visualizer: 'sum-loop',
    intro: 'Change the values in the array and run it again. Every place is still visited exactly once.',
    tasks: [
      'Use an empty array. What happens?',
      'Use a single value. How many places are visited?',
      'Use eight values, the most that fit.',
    ],
  },

  quiz: [
    {
      id: 'arrays-intro-quiz-first',
      type: 'choice',
      question: 'What is the index of the first value in an array?',
      options: [
        { text: '0', correct: true, why: 'Counting starts at 0, so the first place is index 0.' },
        { text: '1', why: 'Index 1 is the second place, because counting starts at 0.' },
        { text: 'It depends on the array.', why: 'It is the same for every array: the first index is always 0.' },
      ],
    },
    {
      id: 'arrays-intro-quiz-print',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const scores = [7, 3, 9]
console.log(scores[2])
console.log(scores.length)
`,
      },
      answer: ['9', '3'],
      why: 'Index 2 is the third place, which holds 9. The length is the number of values, which is 3.',
    },
    {
      id: 'arrays-intro-quiz-bug',
      type: 'bug',
      question: 'This program should print the last value, 9, but prints `undefined`. Which line is wrong?',
      code: {
        javascript: `const scores = [7, 3, 9]
const last = scores.length
console.log(scores[last])
`,
      },
      line: 2,
      fixed: {
        javascript: `const scores = [7, 3, 9]
const last = scores.length - 1
console.log(scores[last])
`,
      },
      fixedPrints: ['9'],
      why: 'The last index is one less than the length, because counting starts at 0. Index 3 does not exist.',
    },
    {
      id: 'arrays-intro-quiz-blank',
      type: 'blank',
      question: 'Fill in the blank so that the program prints the first value.',
      code: {
        javascript: `const scores = [7, 3, 9]
console.log(scores[___])
`,
      },
      answers: ['0'],
      prints: ['7'],
      why: 'The first value of an array is at index 0, so that is the index to read.',
    },
    {
      id: 'arrays-intro-quiz-order',
      type: 'order',
      question: 'Put these steps for reading the last value of an array into the right order.',
      steps: ['Find the length of the array.', 'Take one away from the length.', 'Read the value at that index.'],
      why: 'The last index is worked out from the length, so the length has to be found first.',
    },
  ],

  takeaways: [
    'An array keeps values in order under one name.',
    'Each place has an index, and the first index is 0.',
    'Any value can be read or replaced in one step by its index.',
  ],

  related: [
    { lesson: 'array-reading', why: 'Reading and changing the values of an array.' },
    { module: 'searching', why: 'Finding a value when you do not know its index.' },
  ],
}
