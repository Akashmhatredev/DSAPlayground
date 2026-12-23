// Lesson 1 of "Arrays". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'arrays-intro',
  module: 'arrays',
  title: 'Arrays: a row of numbered lockers',
  summary:
    'An array keeps values in a row of numbered places, so that any one of them can be found straight away from its number.',

  terms: [
    {
      term: 'array',
      meaning: 'A list of values kept side by side in numbered places. In JavaScript it is written with square brackets: [4, 9, 2].',
    },
    { term: 'element', meaning: 'One of the values held in an array.' },
    {
      term: 'index',
      meaning: 'The number of a place in an array. The first place is index 0, the next is index 1, and so on.',
    },
  ],

  intro: [
    'Ever since the first lesson you have been using lists: a list of prices, a list of numbers to find the largest of. You wrote them with square brackets and read them with a loop.',
    'Those lists have a proper name. In JavaScript, and in most languages, they are called arrays, and they are the most used way of keeping many values together.',
    'This lesson looks at what an array really is: how its values are laid out, why their numbers start at 0, and why reading any one of them takes the same single step, whether it is the first or the millionth.',
  ],

  why: [
    'A program that keeps a hundred scores could have a hundred variables: `score1`, `score2`, and so on. That falls apart at once. You cannot loop over a hundred names, and a program that must handle a thousand scores tomorrow would need nine hundred new lines.',
    'What is needed is one name for the whole collection, and a way to say which value you mean: the first score, the seventh, the last. An array gives exactly that. One variable holds all the values, and a number picks out any one of them.',
    'The way an array is laid out also makes picking one out fast. Because the values sit side by side in a row, the computer can work out where any of them is without looking at the others. That is a big deal, as the lessons on cost showed: a step that does not grow with the size of the input is the best kind there is.',
  ],

  analogy: [
    'Picture a row of lockers in a school corridor. They are all the same width, they stand side by side with no gaps, and each has a number painted on its door.',
    {
      type: 'list',
      items: [
        '**The row of lockers** is the array.',
        '**What is inside a locker** is one of its values.',
        '**The number on the door** is how you ask for that value.',
      ],
    },
    'To find locker 30 you do not open lockers 0 to 29 on the way. You know every locker is the same width, so you walk straight to the right spot. A computer does the same with an array, only faster.',
    'The numbers start at 0 because they count how far a locker is from the start of the row. The first locker is no distance away, so it is locker 0. The next is one locker along, so it is locker 1.',
  ],

  beginner: [
    'An **array** is a list of values kept side by side in numbered places. You make one by writing the values between square brackets, separated by commas:',
    {
      type: 'code',
      code: {
        javascript: `const lockers = [4, 9, 2, 7]

console.log(lockers[0])
console.log(lockers[3])
console.log(lockers.length)
`,
      },
      caption: 'Prints 4, then 7, then 4.',
    },
    'Each value in an array is an **element**. This array has four elements: 4, 9, 2 and 7.',
    'The number of a place is its **index**. You write it in square brackets after the name: `lockers[0]` is the element at index 0, which is 4. `lockers[3]` is the element at index 3, which is 7.',
    'The first index is always 0, so the last index is always one less than the number of elements. `lockers.length` gives the number of elements, 4, and the last index is 3.',
    {
      type: 'table',
      head: ['Index', '0', '1', '2', '3'],
      rows: [['Element', '4', '9', '2', '7']],
      caption: 'Four elements, numbered from 0. The last index is 3, one less than the length.',
    },
    'What happens if you ask for a place that is not there?',
    {
      type: 'code',
      code: {
        javascript: `const lockers = [4, 9, 2, 7]

console.log(lockers[4])
`,
      },
      caption: 'Prints undefined.',
    },
    'There is no locker 4, so JavaScript gives back `undefined`, its way of saying “no value”. It does not stop the program, which means a wrong index can slip by quietly. Later lessons show how to check an index before using it.',
  ],

  technical: [
    'In the computer’s memory, the elements of an array sit next to each other, one after another, like the lockers in the corridor. To find the element at index 3, the computer starts at the beginning of the array and moves along three places. Because it can work that out with one sum, reading any element is one step, whatever its index and however long the array is. Reading by index is constant time.',
    'That is also the real reason indexes start at 0: the index is the distance from the start. Element 0 is at the start itself.',
    'An element can be any value: a number, a string, a boolean, even another array.',
    {
      type: 'code',
      code: {
        javascript: `const words = ['red', 'green', 'blue']

console.log(words[1])
console.log(words.length)
`,
      },
      caption: 'Prints green, then 3.',
    },
    'JavaScript lets one array hold values of different types, such as `[3, \'cat\', true]`, but it is rarely a good idea. Code that reads an array usually expects every element to be the same kind of thing.',
    'An array with nothing in it is written `[]`. Its length is 0, and it has no indexes at all: even `[][0]` is `undefined`.',
    'The loops you already know fit arrays exactly. A counting loop runs its counter from 0 while it is less than the length, which visits every index once. A `for...of` loop hands you the elements themselves, in order.',
    {
      type: 'callout',
      kind: 'note',
      title: 'Lists and arrays',
      text: 'The first lessons called these lists, because that is the everyday word. From here on the course uses array, the word JavaScript and most programmers use.',
    },
  ],

  figures: [
    {
      figure: 'array-index',
      caption:
        'An array as a row of lockers. The index on each door counts how far it is from the start, so the first is 0 and the last is one less than the length.',
    },
  ],

  walkthrough: {
    intro: 'Reading the first and the last element of an array, whatever its length. The last index has to be worked out from the length.',
    code: {
      javascript: `const lockers = [4, 9, 2, 7]
const first = lockers[0]
const last = lockers[lockers.length - 1]

console.log(first)
console.log(last)
console.log(lockers.length)
`,
    },
    steps: [
      { lines: [1], text: 'An array of four elements. Their indexes are 0, 1, 2 and 3.' },
      { lines: [2], text: 'The first element is always at index 0, so this is 4. One step.' },
      {
        lines: [3],
        text: '`lockers.length` is 4, so `lockers.length - 1` is 3, the last index. The element there is 7. Still one step: the computer goes straight there.',
      },
      { lines: [5, 6], text: 'Print the first element, 4, and the last, 7.' },
      { lines: [7], text: 'Print the length, 4. It is always one more than the last index.' },
    ],
    output: ['4', '7', '4'],
  },

  complexity: {
    time: {
      summary: 'Reading one element by its index is a single step, however long the array is.',
      best: 'Reading index 0 of any array: one step.',
      average: 'Reading any index: still one step. The computer works out where the element is and goes straight there.',
      worst: 'Reading the last index of an array of a million elements: one step, the same as reading the first.',
      growth: { best: 'constant', average: 'constant', worst: 'constant' },
      why: [
        'The elements sit side by side, each taking the same room. So the place of the element at index i is the start of the array plus i places. That is one sum, whatever i is.',
        'Nothing is looked at on the way. Reading index 999,999 does not visit the 999,999 elements before it.',
      ],
    },
    space: {
      summary: 'Reading an element needs no extra memory. The array itself takes one place for each element.',
      growth: 'constant',
      why: [
        'Working out a place needs only the index and the start of the array. The array, which was there already, takes room in step with its length.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Any element can be read in one step, from its index.',
      'One name holds many values, so a loop can go through them all.',
      'The elements are kept in the order they were put in.',
    ],
    cons: [
      'Indexes start at 0, which is easy to forget when counting.',
      'Asking for an index that is not there gives undefined instead of stopping the program, so mistakes can go unnoticed.',
      'Adding an element anywhere but the end means moving others out of the way, as a later lesson shows.',
    ],
  },

  mistakes: [
    {
      title: 'Counting from 1',
      text: 'The third element of an array is at index 2, not 3. Asking for index 3 in an array of three elements reads one place past the end and gives undefined.',
      wrong: {
        javascript: `const colours = ['red', 'green', 'blue']

console.log(colours[3])
`,
      },
      right: {
        javascript: `const colours = ['red', 'green', 'blue']

console.log(colours[2])
`,
      },
    },
    {
      title: 'Using the length as the last index',
      text: 'The length is the number of elements. The last index is one less. `items[items.length]` is always one place too far.',
      wrong: {
        javascript: `const items = [4, 9, 2]

console.log(items[items.length])
`,
      },
      right: {
        javascript: `const items = [4, 9, 2]

console.log(items[items.length - 1])
`,
      },
    },
    {
      title: 'Expecting a wrong index to stop the program',
      text: 'Some languages stop with an error when an index is not in the array. JavaScript gives `undefined` and carries on, so the mistake shows up later, somewhere else. When an index comes from a calculation or from a person, check it before using it.',
    },
  ],

  applications: [
    { title: 'Scores and results', text: 'The scores of a class, the times of a race, the prices in a basket: any set of values of the same kind is kept in an array.' },
    { title: 'Things on a screen', text: 'The messages in a chat, the photos in an album and the rows of a table are arrays, drawn by a loop that goes through them in order.' },
    { title: 'Readings over time', text: 'A weather station keeps the temperature for every hour in an array, so that the reading for hour 13 is element 13.' },
  ],

  interview: [
    {
      id: 'arrays-intro-why-zero',
      level: 'beginner',
      type: 'concept',
      question: 'Why does the first element of an array have index 0 and not 1?',
      expects:
        'That the index is the distance from the start of the array: the first element is no distance away. Strong answers connect this to how the computer finds an element, by adding the index to the start, which is why reading any element is one step.',
      approach: 'Explain what an index measures, then show why that makes 0 the natural first number.',
      steps: [
        'The elements of an array sit side by side in memory, each taking the same room.',
        'To find an element, the computer starts at the beginning and moves along index places.',
        'The first element needs no moving at all, so its index is 0.',
        'This is one sum whatever the index, which is why reading by index is constant time.',
      ],
      why: 'With the index as a distance, the place of every element comes from one calculation. Starting at 1 would mean taking 1 away every time.',
      alternatives: ['A few languages do number from 1. It is a choice, but counting from 0 matches how the memory is laid out.'],
      hints: ['How far from the start of the row is the first locker?', 'How would the computer find element number i?'],
      followUps: ['What is the index of the last element of an array of length n?', 'What does JavaScript give for an index that is not in the array?'],
    },
    {
      id: 'arrays-intro-past-the-end',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print?',
      snippet: {
        javascript: `const marks = [5, 8, 1]

console.log(marks[marks.length - 1])
console.log(marks[marks.length])
`,
      },
      expects: 'The answer 1, then undefined, with the reason: the length is 3, the last index is 2, and index 3 does not exist.',
      approach: 'Work out the length first, then each index, then whether that index is in the array.',
      steps: [
        '`marks.length` is 3.',
        '`marks.length - 1` is 2, the last index. The element there is 1.',
        '`marks.length` itself is 3, which is one past the last index.',
        'There is no element at index 3, so JavaScript gives `undefined`.',
        'The program prints 1, then undefined.',
      ],
      why: 'The indexes of an array of length n run from 0 to n − 1. Index n is always one place too far.',
      alternatives: [],
      hints: ['What is the last index of an array with three elements?', 'Does JavaScript stop when an index is too big?'],
      followUps: ['What would `marks[-1]` give?', 'How would you check an index before using it?'],
    },
    {
      id: 'arrays-intro-cost',
      level: 'beginner',
      type: 'concept',
      question: 'Reading the element at index 0 and reading the element at index 999,999 of a huge array: which takes longer, and why?',
      expects:
        'Neither: both are one step. The candidate should explain that the computer works out where an element is from its index, so it never visits the elements before it, and name this as constant time, O(1).',
      approach: 'Describe how an element is found, then say what that means for the cost.',
      steps: [
        'The elements are side by side, each taking the same room.',
        'The place of element i is the start plus i places, which is one calculation.',
        'So the computer goes straight to it. It does not look at the elements before it.',
        'Both reads are one step. Reading by index is O(1).',
      ],
      why: 'The cost of finding an element does not depend on the index or on the length, only on one sum.',
      alternatives: [],
      hints: ['Does the computer have to look at index 5 to reach index 6?', 'What does the computer need to know to find element i?'],
      followUps: ['What would make reading slower, if the elements were not side by side?', 'How long does it take to find a value when you do not know its index?'],
    },
  ],

  exercises: [
    {
      id: 'arrays-intro-ends',
      title: 'First, last and how many',
      level: 'beginner',
      kind: 'program',
      prompt: [
        'An array of numbers is already set for you in the variable `lockers`. It always has at least one element.',
        'Print three lines: the first element, the last element, and how many elements there are.',
      ],
      given: ['lockers'],
      examples: [
        { input: 'lockers is [4, 9, 2, 7]', output: '4, then 7, then 4 (three lines)' },
        { input: 'lockers is [6]', output: '6, then 6, then 1', note: 'With one element, the first and the last are the same element.' },
      ],
      constraints: ['`lockers` has at least one element.', 'Work out the last index from the length; do not write a fixed number.'],
      starter: {
        javascript: `// lockers is already set for you.
console.log(lockers[0])
`,
      },
      tests: [
        { given: { lockers: [4, 9, 2, 7] }, prints: ['4', '7', '4'] },
        { given: { lockers: [6] }, prints: ['6', '6', '1'] },
        { given: { lockers: [3, 8] }, prints: ['3', '8', '2'] },
        { given: { lockers: [1, 2, 3, 4, 5, 6, 7, 8] }, prints: ['1', '8', '8'] },
      ],
      hints: [
        'The first element is at index 0.',
        'The last index is one less than `lockers.length`.',
        'The number of elements is `lockers.length` itself.',
      ],
      solutions: [
        {
          title: 'Index 0, index length − 1, and the length',
          code: {
            javascript: `console.log(lockers[0])
console.log(lockers[lockers.length - 1])
console.log(lockers.length)
`,
          },
          explanation:
            'The first element is always at index 0. The last index is always the length minus 1, so it works for any array, including one of a single element, where the first and the last are the same. Each line is one step, whatever the length.',
          complexity: { time: 'O(1): three steps, whatever the length.', space: 'O(1): nothing extra.' },
        },
      ],
    },
    {
      id: 'arrays-intro-numbering',
      title: 'Numbering the lockers',
      level: 'beginner',
      kind: 'steps',
      prompt: [
        'A corridor has 10 lockers, numbered the way an array is.',
        'Give the index of the first locker, the fourth locker and the last locker. Then say what happens in JavaScript if a program asks for locker 10, and why.',
      ],
      examples: [{ input: 'A row of 3 lockers', output: 'First: 0. Last: 2. Asking for 3 gives undefined.' }],
      constraints: ['Use the way arrays are numbered, from 0.'],
      hints: ['The index is how far a locker is from the start.', 'How far from the start is the fourth locker?'],
      solutions: [
        {
          title: 'Count the distance from the start',
          explanation:
            'An index is the distance from the start of the row, so every locker’s index is one less than its position when you count from 1. That is why a row of 10 lockers stops at index 9.',
          steps: [
            'The first locker is no distance from the start: index 0.',
            'The fourth locker is three lockers along: index 3.',
            'The last of 10 lockers is nine along: index 9, one less than the length.',
            'There is no locker 10. JavaScript gives undefined, which means no value, and carries on without stopping.',
          ],
          complexity: { time: 'Not a method, so there is nothing to count.', space: 'Nothing to count.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'array-access',
    input: { numbers: [4, 9, 2, 7], index: 2 },
    intro:
      'Reading index 2 of four lockers. Watch the computer go straight to the right locker, without opening the ones before it.',
  },

  experiment: {
    visualizer: 'array-access',
    intro: 'Choose what the lockers hold and which index to read. The code runs and shows what comes back.',
    tasks: [
      'Read index 0 and then index 3 of the example. Which is the first element and which is the last?',
      'Read index 4. What comes back, and does the program stop?',
      'Read index -1. Does JavaScript give you the last element?',
      'Make the array 8 elements long and read index 7. Does it take any more steps than reading index 0?',
      'Make an array of one element. What is its first index, and what is its last?',
    ],
  },

  quiz: [
    {
      id: 'arrays-intro-quiz-read',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const scores = [3, 6, 9]

console.log(scores[1])
console.log(scores.length)
`,
      },
      answer: ['6', '3'],
      why: 'Index 1 is the second element, 6, because counting starts at 0. The length is the number of elements, 3.',
    },
    {
      id: 'arrays-intro-quiz-last-index',
      type: 'choice',
      question: 'An array has 5 elements. What is the index of its last element?',
      options: [
        { text: '4', correct: true, why: 'Indexes start at 0, so five elements have indexes 0 to 4.' },
        { text: '5', why: '5 is the length. The last index is one less than the length, because the first index is 0.' },
        { text: '6', why: 'That is two places past the end. There is no element there.' },
        { text: 'It depends on what the elements are.', why: 'Indexes depend only on how many elements there are, not on their values.' },
      ],
    },
    {
      id: 'arrays-intro-quiz-too-far',
      type: 'bug',
      question: 'This program should print the last score, 15. It prints undefined. Which line is wrong?',
      code: {
        javascript: `const scores = [12, 7, 15]
const last = scores.length

console.log(scores[last])
`,
      },
      line: 2,
      fixed: {
        javascript: `const scores = [12, 7, 15]
const last = scores.length - 1

console.log(scores[last])
`,
      },
      fixedPrints: ['15'],
      why: 'The length is 3, but the last index is 2. Index 3 is one place past the end, so JavaScript gives undefined.',
    },
    {
      id: 'arrays-intro-quiz-first',
      type: 'blank',
      question: 'Fill in the blank so that the program prints the first element of the array.',
      code: {
        javascript: `const lockers = [4, 9, 2, 7]

console.log(lockers[___])
`,
      },
      answers: ['0'],
      prints: ['4'],
      why: 'The first element is at index 0: it is no distance from the start of the array.',
    },
    {
      id: 'arrays-intro-quiz-cost',
      type: 'choice',
      question: 'An array has a million elements. How many steps does it take to read the element at index 999,999?',
      options: [
        { text: 'One.', correct: true, why: 'The computer works out where the element is from its index and goes straight there.' },
        { text: 'A million.', why: 'The computer does not look at the elements before it. It works out the place with one sum.' },
        { text: 'About half a million.', why: 'Nothing is looked at on the way, so the index makes no difference to the cost.' },
        { text: 'It cannot be read: the index is too big.', why: 'The indexes of a million elements run from 0 to 999,999, so this is the last one.' },
      ],
    },
  ],

  takeaways: [
    'An array keeps values side by side in numbered places. Each value is an element.',
    'The number of a place is its index. The first index is 0 and the last is the length minus 1.',
    'Reading an element by its index is one step, whatever the index: constant time.',
    'Asking for an index that is not in the array gives undefined. JavaScript does not stop.',
  ],

  related: [
    { lesson: 'array-access-and-update', why: 'Changing an element, and checking an index before using it.' },
    { lesson: 'loops', why: 'The loops that go through an array, index by index.' },
    { module: 'strings', why: 'Text, which is kept in much the same way.' },
  ],
}
