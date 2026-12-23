// Lesson 2 of "Arrays". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'array-access-and-update',
  module: 'arrays',
  title: 'Reading and changing an element',
  summary:
    'Any element of an array can be read or replaced in one step, as long as the index is one the array really has.',

  terms: [
    {
      term: 'random access',
      meaning: 'Reaching any element directly from its index, in one step, without going through the others first.',
    },
    {
      term: 'out of range',
      meaning: 'An index that is not one of the array’s positions: below 0, or the length or more.',
    },
  ],

  intro: [
    'The last lesson read elements. This one changes them: putting a new value into a locker that already holds something.',
    'Changing an element is as cheap as reading one, and for the same reason. Both go straight to the right place.',
    'There is a catch. Both depend on the index being a real position in the array. This lesson shows what JavaScript does with an index that is not, and how to make sure it never happens by accident.',
  ],

  why: [
    'Programs change their data all the time. A score goes up, a seat is booked, a pixel turns from white to black. If changing one element meant rebuilding the whole array, every one of those changes would cost as much as the array is long.',
    'Arrays avoid that. The element at index 5 can be replaced without touching the elements at indexes 4 or 6, so a change costs one step however big the array is.',
    'The danger is the index. It often comes from a calculation, or from something a person typed, and a calculation can be one out. A program that writes to a position that does not exist will not always stop: in JavaScript it may quietly do something you did not mean.',
  ],

  analogy: [
    'Back to the row of lockers. To swap the book in locker 3 for a different one, you walk straight to locker 3, take the old book out and put the new one in. The other lockers are not opened, and nothing in them moves.',
    'Now someone asks you to put a book in locker 12, but the row stops at locker 9. A sensible person says “there is no locker 12”. JavaScript is not always that sensible. Asked to read locker 12, it hands you nothing. Asked to put something in locker 12, it builds lockers 10, 11 and 12 on the end, leaves 10 and 11 empty, and carries on.',
    'So the careful habit is the one a good caretaker has: before using a locker number, check that it is on a real door.',
  ],

  beginner: [
    'To change an element, assign to it, just as you would assign to a variable. The index goes in square brackets on the left of the `=`:',
    {
      type: 'code',
      code: {
        javascript: `const lockers = [4, 9, 2, 7]

lockers[2] = 5

console.log(lockers)
`,
      },
      caption: 'Prints [4, 9, 5, 7].',
    },
    'Only the element at index 2 changed. The others are exactly where they were.',
    'Reaching an element directly from its index, without passing the others, is called **random access**. It does not mean the element is picked at random. It means you can jump to any position you like, in any order, and each jump costs the same single step.',
    {
      type: 'callout',
      kind: 'note',
      title: 'const and arrays',
      text: 'The array above is declared with `const`, and yet one of its elements changed. That is allowed. `const` stops the name `lockers` from being assigned a different array. It does not stop the elements of the array from changing.',
    },
    'An index that is not one of the array’s positions is **out of range**: below 0, or the length or more. Reading an index that is out of range gives `undefined`. Writing to one is stranger:',
    {
      type: 'code',
      code: {
        javascript: `const lockers = [4, 9, 2, 7]

lockers[6] = 1

console.log(lockers.length)
console.log(lockers[5])
`,
      },
      caption: 'Prints 7, then undefined.',
    },
    'JavaScript made the array longer to fit index 6, and left indexes 4 and 5 with nothing in them. Nobody asked for that. It is almost always a mistake, and it is why careful code checks an index before using it.',
  ],

  technical: [
    'Random access works because the elements of an array sit side by side, each taking the same room. The place of the element at index i is the start of the array plus i places. Reading and writing both begin with that one calculation, so both are constant time, O(1), whatever the index and whatever the length.',
    'An index is in range when it is at least 0 and less than the length. That is two comparisons, joined with `&&`, which you met in the lesson on conditions:',
    {
      type: 'code',
      code: {
        javascript: `const lockers = [4, 9, 2, 7]
const index = 6

if (index >= 0 && index < lockers.length) {
  lockers[index] = 1
} else {
  console.log('There is no position ' + index)
}

console.log(lockers.length)
`,
      },
      caption: 'Prints There is no position 6, then 4.',
    },
    'Notice `<` and not `<=` in the check. An index equal to the length is one place past the end.',
    'Two elements can be swapped by reading one into a spare variable, then writing. That is three steps whatever the array’s length: still O(1).',
    'Other languages differ on out-of-range indexes. Many stop the program with an error the moment one is used, which is annoying but makes the mistake easy to find. JavaScript does not, so the check is your job.',
  ],

  figures: [
    {
      figure: 'array-update',
      caption:
        'Changing the element at index 2. The computer goes straight to that place and replaces what is there. Nothing else is opened, and nothing moves.',
    },
  ],

  walkthrough: {
    intro: 'Changing a score, but only after checking that the index is a real position. This is the shape of almost every safe change to an array.',
    code: {
      javascript: `const scores = [12, 7, 15, 9]
const index = 1
const newScore = 10

if (index >= 0 && index < scores.length) {
  scores[index] = newScore
} else {
  console.log('No such position')
}

console.log(scores)
`,
    },
    steps: [
      { lines: [1], text: 'Four scores, at indexes 0 to 3.' },
      { lines: [2, 3], text: 'The plan: put 10 in place of the score at index 1.' },
      {
        lines: [5],
        text: 'Check the index first. 1 is at least 0, and 1 is less than the length, 4. Both are true, so the index is in range.',
      },
      { lines: [6], text: 'Go straight to index 1 and replace 7 with 10. One step. The other scores are not touched.' },
      { lines: [7, 8], text: 'This branch runs only when the index is out of range. Here it is skipped.' },
      { lines: [11], text: 'Print the array: [12, 10, 15, 9].' },
    ],
    output: ['[12, 10, 15, 9]'],
  },

  complexity: {
    time: {
      summary: 'Checking the index and changing the element is a fixed handful of steps, however long the array is.',
      best: 'Changing index 0: two comparisons and one write.',
      average: 'Changing any index in range: the same two comparisons and one write.',
      worst: 'An index out of range: two comparisons, then nothing is written. Still a fixed number of steps.',
      growth: { best: 'constant', average: 'constant', worst: 'constant' },
      why: [
        'The check compares the index with 0 and with the length. The length is kept by the array, so reading it is one step.',
        'The write goes straight to the element’s place, which is worked out with one sum. None of the other elements is looked at.',
      ],
    },
    space: {
      summary: 'Two variables, for the index and the new value. The array is changed where it is.',
      growth: 'constant',
      why: ['Nothing is copied. The new value replaces the old one in the same place, so the array does not grow.'],
    },
  },

  prosCons: {
    pros: [
      'Any element can be read or changed in one step.',
      'Changing one element leaves every other element exactly where it was.',
      'The check that keeps an index in range is two comparisons.',
    ],
    cons: [
      'JavaScript does not stop on an index that is out of range, so mistakes can pass unnoticed.',
      'Writing to an index past the end makes the array longer, with empty places in it.',
      'An array declared with const can still have its elements changed, which surprises people.',
    ],
  },

  mistakes: [
    {
      title: 'Checking with <= instead of <',
      text: 'An index equal to the length is one past the end. With `<=` the check lets it through, and the write makes the array one longer.',
      wrong: {
        javascript: `const scores = [12, 7, 15]
const index = 3

if (index >= 0 && index <= scores.length) {
  scores[index] = 1
}

console.log(scores.length)
`,
      },
      right: {
        javascript: `const scores = [12, 7, 15]
const index = 3

if (index >= 0 && index < scores.length) {
  scores[index] = 1
}

console.log(scores.length)
`,
      },
    },
    {
      title: 'Thinking const freezes the array',
      text: '`const` means the name always refers to the same array. The elements inside can still be changed. If an array must not change, do not write to it, or work on a copy.',
    },
    {
      title: 'Swapping without a spare variable',
      text: 'To swap two elements, keep one of them in a spare variable first. Writing one straight over the other loses a value.',
      wrong: {
        javascript: `const items = [4, 9]

items[0] = items[1]
items[1] = items[0]

console.log(items)
`,
      },
      right: {
        javascript: `const items = [4, 9]

const held = items[0]
items[0] = items[1]
items[1] = held

console.log(items)
`,
      },
    },
  ],

  applications: [
    { title: 'Booking a seat', text: 'A cinema keeps one element for each seat. Booking seat 14 changes element 14 from “free” to “taken”, without touching the other seats.' },
    { title: 'Pictures', text: 'A digital picture is a long array of colours, one for each dot. Drawing on it changes elements, one dot at a time.' },
    { title: 'Counting', text: 'To count how many people gave each answer from 0 to 5, keep an array of six counts and add 1 to the element whose index is the answer.' },
  ],

  interview: [
    {
      id: 'array-access-and-update-random-access',
      level: 'beginner',
      type: 'concept',
      question: 'What does random access mean for an array, and why is reading or changing an element O(1)?',
      expects:
        'That any element can be reached directly from its index, and that this works because the elements sit side by side, each the same size, so the place is one calculation. A good answer contrasts it with having to go through the elements in order.',
      approach: 'Say what random access is, then explain how the computer finds the element.',
      steps: [
        'Random access means reaching any element directly from its index, in any order.',
        'The elements of an array are stored side by side and each takes the same room.',
        'So the place of element i is the start plus i places: one calculation.',
        'Reading or writing begins with that calculation and touches nothing else, so it is O(1).',
      ],
      why: 'The cost depends on neither the index nor the length, only on one sum and one read or write.',
      alternatives: [],
      hints: ['What does the computer need to know to find element i?', 'Does it have to look at element i − 1 first?'],
      followUps: ['What kind of structure would not allow random access?', 'Why does an index start at 0?'],
    },
    {
      id: 'array-access-and-update-write-past-end',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print, and what has happened to the array?',
      snippet: {
        javascript: `const items = [1, 2, 3]

items[5] = 6

console.log(items.length)
console.log(items[4])
`,
      },
      expects:
        'That it prints 6, then undefined: JavaScript made the array long enough for index 5 and left indexes 3 and 4 empty. The candidate should say this is almost always a mistake and how to prevent it.',
      approach: 'Work out what writing to index 5 does to the length, then what is at index 4.',
      steps: [
        'The array has length 3, so index 5 is out of range.',
        'JavaScript does not stop. It makes the array long enough to have an index 5, so its length becomes 6.',
        'Indexes 3 and 4 were never given a value, so they hold nothing.',
        'The program prints 6, then undefined.',
      ],
      why: 'In JavaScript, writing to an index at or past the length makes the array longer. Anything between the old end and the new element is left empty.',
      alternatives: ['To add one element at the end on purpose, use `items.push(6)`, which makes no empty places.'],
      hints: ['Is index 5 in range for an array of length 3?', 'What must the length be for index 5 to exist?'],
      followUps: ['How would you stop this from happening by mistake?', 'What would reading `items[7]` give?'],
    },
    {
      id: 'array-access-and-update-swap',
      level: 'beginner',
      type: 'coding',
      question: 'Write a function that swaps the elements at two indexes of an array and returns the array. What is its cost?',
      expects: 'A spare variable for one element, then two writes. O(1) time and O(1) extra memory. Careful candidates mention what should happen when an index is out of range.',
      approach: 'Say why a spare variable is needed, then write the three lines.',
      steps: [
        'Keep the element at the first index in a spare variable.',
        'Write the element at the second index into the first index.',
        'Write the spare value into the second index.',
        'Return the array. Three steps, whatever its length.',
      ],
      code: {
        javascript: `function swap(items, i, j) {
  const held = items[i]
  items[i] = items[j]
  items[j] = held
  return items
}

console.log(swap([4, 9, 2], 0, 2))
`,
      },
      why: 'Without the spare variable, the first write would destroy one of the two values before it could be copied.',
      complexity: { time: 'O(1): three steps.', space: 'O(1): one spare variable.' },
      alternatives: ['Check both indexes are in range first, and leave the array alone if either is not.'],
      hints: ['What is lost if you write `items[i] = items[j]` first?', 'How many variables do you need besides the array?'],
      followUps: ['What if i and j are the same index?', 'How would you swap the first and last elements of any array?'],
      run: {
        kind: 'function',
        functionName: 'swap',
        starter: {
          javascript: `function swap(items, i, j) {
  // Swap the elements at indexes i and j, then return the array.
  return items
}
`,
        },
        tests: [
          { args: [[4, 9, 2], 0, 2], returns: [2, 9, 4] },
          { args: [[1, 2], 0, 1], returns: [2, 1] },
          { args: [[5, 6, 7], 1, 1], returns: [5, 6, 7] },
          { args: [[3, 8, 1, 6], 3, 1], returns: [3, 6, 1, 8] },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'array-access-and-update-safe-get',
      title: 'Read with care',
      level: 'beginner',
      kind: 'function',
      functionName: 'safeGet',
      prompt: [
        'Write a function `safeGet(items, index, fallback)`.',
        'If `index` is in range for the array, return the element there. If it is out of range, return `fallback` instead.',
      ],
      examples: [
        { input: 'safeGet([4, 9, 2], 1, 0)', output: '9' },
        { input: 'safeGet([4, 9, 2], 3, 0)', output: '0', note: 'Index 3 is out of range for three elements.' },
      ],
      constraints: ['`index` is a whole number, possibly negative.', 'The array may be empty.'],
      starter: {
        javascript: `function safeGet(items, index, fallback) {
  return items[index]
}
`,
      },
      tests: [
        { args: [[4, 9, 2], 1, 0], returns: 9 },
        { args: [[4, 9, 2], 0, 0], returns: 4 },
        { args: [[4, 9, 2], 2, 0], returns: 2 },
        { args: [[4, 9, 2], 3, 0], returns: 0 },
        { args: [[4, 9, 2], -1, 99], returns: 99 },
        { args: [[], 0, 5], returns: 5 },
      ],
      hints: ['An index is in range when it is at least 0 and less than the length.', 'Use an if with two comparisons joined by &&.'],
      solutions: [
        {
          title: 'Check, then read',
          code: {
            javascript: `function safeGet(items, index, fallback) {
  if (index >= 0 && index < items.length) {
    return items[index]
  }
  return fallback
}
`,
          },
          explanation:
            'The two comparisons are the definition of in range. When both are true the element is read straight from its place. Otherwise the fallback is returned, so the caller never gets an undefined they did not expect. An empty array has no index in range at all, so it always gives the fallback.',
          complexity: { time: 'O(1): two comparisons and one read.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'array-access-and-update-swap-ends',
      title: 'Swap the ends',
      level: 'beginner',
      kind: 'function',
      functionName: 'swapEnds',
      prompt: [
        'Write a function `swapEnds(items)` that swaps the first and the last element of the array and returns the array.',
        'An array with fewer than two elements comes back as it is.',
      ],
      examples: [
        { input: 'swapEnds([4, 9, 2, 7])', output: '[7, 9, 2, 4]' },
        { input: 'swapEnds([5])', output: '[5]' },
      ],
      constraints: ['Change the array you are given, then return it.', 'Use a spare variable for the swap.'],
      starter: {
        javascript: `function swapEnds(items) {
  return items
}
`,
      },
      tests: [
        { args: [[4, 9, 2, 7]], returns: [7, 9, 2, 4] },
        { args: [[1, 2]], returns: [2, 1] },
        { args: [[5]], returns: [5] },
        { args: [[]], returns: [] },
        { args: [[3, 3, 8]], returns: [8, 3, 3] },
      ],
      hints: ['The last index is `items.length - 1`.', 'If the length is less than 2, there is nothing to swap.'],
      solutions: [
        {
          title: 'Keep one, write two',
          code: {
            javascript: `function swapEnds(items) {
  if (items.length < 2) {
    return items
  }
  const last = items.length - 1
  const held = items[0]
  items[0] = items[last]
  items[last] = held
  return items
}
`,
          },
          explanation:
            'The first element is kept in `held` before it is written over, then the last position receives it. Short arrays are handled first: with one element the first and last are the same place, and with none there is nothing to read. Whatever the length, the work is a fixed handful of steps.',
          complexity: { time: 'O(1): a few steps, whatever the length.', space: 'O(1): one spare variable.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'array-update',
    input: { numbers: [4, 9, 2, 7], index: 2, value: 5 },
    intro:
      'Putting 5 into index 2. Watch the check on the index, then the single write. Nothing else in the array moves.',
  },

  experiment: {
    visualizer: 'array-lab',
    input: { start: [4, 9, 2, 7], operations: ['get', 'set'], operation: 'set' },
    intro:
      'This is the array lab. Read or change any position of your own array, and see how many steps each one takes. Everything you do is listed below it.',
    tasks: [
      'Change index 0, then index 3. Does one take more steps than the other?',
      'Type an array of ten elements and change the last one. How many steps did it take?',
      'Try to change index 4 of a four-element array. What happens to the array?',
      'Read index -1. What does the lab tell you?',
      'Change two elements so that the first and the last have swapped. How many changes did you need?',
    ],
  },

  quiz: [
    {
      id: 'array-access-and-update-quiz-change',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const seats = [0, 0, 0, 0]

seats[1] = 5
seats[3] = 8

console.log(seats)
`,
      },
      answer: ['[0, 5, 0, 8]'],
      why: 'Each write goes straight to its index and changes only that element. Indexes 0 and 2 are never touched.',
    },
    {
      id: 'array-access-and-update-quiz-meaning',
      type: 'choice',
      question: 'What does random access mean for an array?',
      options: [
        { text: 'Any element can be reached directly from its index, in one step.', correct: true, why: 'The computer works out where the element is from its index, so it can jump straight to any position.' },
        { text: 'The elements are kept in no particular order.', why: 'The elements are kept in exactly the order they were put in. Random refers to being able to jump anywhere.' },
        { text: 'The computer picks an element at random.', why: 'Nothing is chosen at random. You choose the index; the point is that any index costs the same.' },
        { text: 'You must start at index 0 and work along.', why: 'That is the opposite: random access means you do not have to go through the elements in order.' },
      ],
    },
    {
      id: 'array-access-and-update-quiz-check',
      type: 'bug',
      question: 'This program should leave the array alone when the index is out of range, and print 3. It prints 4. Which line is wrong?',
      code: {
        javascript: `const marks = [5, 8, 1]
const index = 3

if (index >= 0 && index <= marks.length) {
  marks[index] = 9
}

console.log(marks.length)
`,
      },
      line: 4,
      fixed: {
        javascript: `const marks = [5, 8, 1]
const index = 3

if (index >= 0 && index < marks.length) {
  marks[index] = 9
}

console.log(marks.length)
`,
      },
      fixedPrints: ['3'],
      why: 'Index 3 equals the length, which is one past the end. `<=` lets it through, and writing there makes the array one longer. The check must be `<`.',
    },
    {
      id: 'array-access-and-update-quiz-held',
      type: 'blank',
      question: 'Fill in the blank so that the two elements are swapped.',
      code: {
        javascript: `const items = [4, 9]

const held = items[0]
items[0] = items[1]
items[1] = ___

console.log(items)
`,
      },
      answers: ['held'],
      prints: ['[9, 4]'],
      why: 'By the time the last line runs, index 0 already holds 9. The 4 survives only in `held`, which was kept for exactly this.',
    },
    {
      id: 'array-access-and-update-quiz-safe',
      type: 'order',
      question: 'Put the steps of safely changing an element into the right order.',
      steps: [
        'Check that the index is at least 0.',
        'Check that the index is less than the length.',
        'Go straight to that index.',
        'Replace the value there with the new one.',
      ],
      why: 'The index must be shown to be in range before it is used. Only then does the computer go to the place and write.',
    },
  ],

  takeaways: [
    'An element is changed by assigning to it: `items[2] = 5`. Nothing else moves.',
    'Random access means any element can be read or changed directly from its index, in one step.',
    'An index is in range when it is at least 0 and less than the length.',
    'JavaScript does not stop on an index out of range: reading gives undefined, and writing past the end makes the array longer.',
    'const stops the name being reassigned, not the elements being changed.',
  ],

  related: [
    { lesson: 'array-insert-and-delete', why: 'Adding and removing elements, which costs far more than changing one.' },
    { lesson: 'conditions', why: 'The comparisons that check an index is in range.' },
    { lesson: 'arrays-intro', why: 'How an array is laid out, which is what makes random access possible.' },
  ],
}
