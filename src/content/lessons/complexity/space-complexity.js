// Lesson 5 of "Time and space complexity". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'space-complexity',
  module: 'complexity',
  title: 'Space: the memory a method needs',
  summary:
    'A method needs room to work as well as time, and the extra memory it uses is counted and named in the same way as its steps.',

  terms: [
    {
      term: 'space complexity',
      meaning: 'How the memory a method needs grows as the input size grows.',
    },
    {
      term: 'auxiliary space',
      meaning: 'The extra memory a method uses while it works, not counting the input it was given.',
    },
    {
      term: 'in place',
      meaning: 'Working inside the input itself, with only a fixed amount of extra memory.',
    },
  ],

  intro: [
    'Every lesson so far has had a short section called Space, and you may have wondered why. Time is not the only thing a method uses up. It also needs somewhere to keep things while it works.',
    'Usually that is a couple of variables and nobody cares. But a method that makes a copy of a list of a million items needs room for a million more items, and a phone or a small device may not have it.',
    'This lesson shows how to count the memory a method needs, with the same tools you already use for steps.',
  ],

  why: [
    'Memory is limited in a way that time is not. A slow program finishes late. A program that asks for more memory than the computer has does not finish at all.',
    'Memory and time can also be traded for each other. Many fast methods are fast because they keep notes, and notes take room. Many methods that use little memory do so by repeating work. You cannot choose well between them unless you can measure both.',
    'So a method really has two growth rates: one for its steps and one for its memory. A good description gives both.',
  ],

  analogy: [
    'A shelf holds a row of books, and you want them in the opposite order.',
    {
      type: 'list',
      items: [
        '**With your hands only.** Take the first book and the last book and swap them. Then the second and the second from last, and so on towards the middle. You need one spare hand to hold a book for a moment. That is all, however long the shelf is.',
        '**With a second shelf.** Put up an empty shelf. Take the books off the first shelf from the right-hand end and stand them on the new shelf from the left. It is simple, but you need a whole extra shelf, as long as the first.',
      ],
    },
    'Both ways handle every book once, so they take about the same time. What differs is the room they need: a spare hand, or a spare shelf. The spare shelf has one advantage, though. The first shelf is still as it was.',
  ],

  beginner: [
    'To count memory, think of it as a row of cells. A variable that holds one number or one piece of text takes one cell. A list takes one cell for each of its items.',
    'The **space complexity** of a method is how the memory it needs grows as the input size grows. It is written with Big O, exactly like time: O(1) for a fixed amount, O(n) for memory that grows in step with the input.',
    'The input is there whether or not the method runs, so it is usually left out of the count. What is left is the **auxiliary space**: the extra memory the method uses while it works. In this course, and in most interviews, “space complexity” means the auxiliary space unless somebody says otherwise.',
    'Here is the first way of turning a list round: swapping. `numbers[left] = ...` puts a new value into that position of the list.',
    {
      type: 'code',
      code: {
        javascript: `const numbers = [1, 2, 3, 4, 5, 6]
let left = 0
let right = numbers.length - 1

while (left < right) {
  const held = numbers[left]
  numbers[left] = numbers[right]
  numbers[right] = held
  left = left + 1
  right = right - 1
}

console.log(numbers)
`,
      },
      caption: 'Prints [6, 5, 4, 3, 2, 1].',
    },
    'Count the extra cells: `left`, `right` and `held`. Three, and it would still be three for a list of a million items. The method works **in place**: inside the list it was given, with a fixed amount of extra memory. Its auxiliary space is O(1).',
    'And here is the second way, with a second list. `reversed.push(x)` adds `x` to the end of the list `reversed`.',
    {
      type: 'code',
      code: {
        javascript: `const numbers = [1, 2, 3, 4, 5, 6]
const reversed = []

for (let i = numbers.length - 1; i >= 0; i--) {
  reversed.push(numbers[i])
}

console.log(reversed)
`,
      },
      caption: 'Prints [6, 5, 4, 3, 2, 1].',
    },
    'This time the extra memory is the whole of `reversed`, which ends up with one cell for every item, plus the counter `i`. For n items that is n + 1 cells: O(n) auxiliary space.',
    'Both methods are O(n) in time. They differ only in space, and you would not see that by counting steps.',
  ],

  technical: [
    'Memory is counted at its fullest moment, not added up over the whole run. The swapping method creates `held` afresh on every trip round the loop, but each one is finished with before the next is made, so only one exists at a time. Space can be given back and used again. Time cannot.',
    'Three things take memory while a method runs:',
    {
      type: 'list',
      items: [
        '**Variables that hold one value.** One cell each. A fixed number of them is O(1).',
        '**Lists and other collections the method builds.** One cell for each item. A list as long as the input is O(n). A table with a row and a column for every item is O(n²).',
        '**Function calls that have not finished.** A function keeps its own variables until it returns. If one call is waiting for another, which is waiting for another, all of their variables exist at once.',
      ],
    },
    'The growth rates are the same ladder as for time, and so are the rules: keep the part that grows fastest and drop the constants. A method that uses 3 cells and one that uses 30 are both O(1).',
    'The best, average and worst case apply to space as well, but for most simple methods the memory does not depend on luck, and one figure covers all three.',
    'Working in place is not automatically better. It destroys the original order of the input, which whoever called the function may still have wanted. It is also easier to get wrong, because a value can be written over before it has been saved. Making a copy costs memory and buys safety.',
    'Finally, time and space pull against each other. A method can often be made faster by remembering more, or made to use less memory by redoing work. Many of the clever methods later in this course are exactly such a trade, and you can only judge a trade if you can count both sides.',
  ],

  figures: [
    {
      figure: 'two-shelves',
      caption:
        'Two ways of turning a row round. Swapping needs one spare place, whatever the length of the row. Copying needs a second row as long as the first.',
    },
  ],

  walkthrough: {
    intro:
      'Turning a list round in place. Watch the three extra variables: two that mark positions, and one that keeps a value safe while it is being written over.',
    code: {
      javascript: `const numbers = [1, 2, 3, 4, 5, 6]
let left = 0
let right = numbers.length - 1

while (left < right) {
  const held = numbers[left]
  numbers[left] = numbers[right]
  numbers[right] = held
  left = left + 1
  right = right - 1
}

console.log(numbers)
`,
    },
    steps: [
      { lines: [1], text: 'The input. It is not extra memory: it was there before the method started.' },
      { lines: [2], text: '`left` marks the first position, 0. One extra cell.' },
      { lines: [3], text: '`right` marks the last position, 5. Two extra cells.' },
      { lines: [5], text: 'Carry on while the two marks have not met in the middle.' },
      {
        lines: [6],
        text: 'Keep the left-hand value safe in `held`, because the next line is about to write over it. Three extra cells.',
      },
      { lines: [7], text: 'The left-hand position takes the right-hand value.' },
      { lines: [8], text: 'The right-hand position takes the value that was kept safe. The two items have swapped.' },
      {
        lines: [9, 10],
        text: 'Move both marks one place towards the middle. `held` is finished with, and its cell is free again.',
      },
      {
        lines: [13],
        text: 'After three swaps the marks have met. This prints the list, turned round, having never used more than three extra cells.',
      },
    ],
    output: ['[6, 5, 4, 3, 2, 1]'],
  },

  complexity: {
    time: {
      summary: 'One swap for every two items: n ÷ 2 swaps, which is O(n).',
      best: 'There is no lucky list. Every pair is swapped whatever the values are, so it is always n ÷ 2 swaps.',
      average: 'n ÷ 2 swaps. Six items take three swaps and six thousand take three thousand.',
      worst: 'The same n ÷ 2 swaps. The values in the list make no difference to how far the marks have to travel.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each trip round the loop deals with two items, one from each end, and moves both marks one place inwards. The marks meet after half as many trips as there are items.',
        'Half of n grows in step with n, and Big O drops the half. Turning a list round is linear whichever way you do it, because every item has to move.',
      ],
    },
    space: {
      summary: 'Three extra cells at the most, `left`, `right` and `held`, however long the list is: O(1).',
      growth: 'constant',
      why: [
        'The method writes into the list it was given and builds nothing new. Its only extra memory is the three variables.',
        'The second method, which builds `reversed`, needs one extra cell for every item: O(n). That is the whole difference between them.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Working in place needs almost no extra memory, so it copes with inputs that only just fit.',
      'Nothing is copied, which saves the time that copying takes.',
      'It behaves the same on a small device as on a large computer.',
    ],
    cons: [
      'The input is changed. If its original order was still needed, it is gone.',
      'It is easier to get wrong: a value written over too soon is lost for good.',
      'Whoever called the function may not expect their list to come back different.',
    ],
  },

  mistakes: [
    {
      title: 'Writing over a value before saving it',
      text: 'To swap two values you need a third place to keep one of them. Without it, the first assignment destroys a value, and the second one copies the survivor back. Both positions end up the same.',
      wrong: {
        javascript: `const numbers = [1, 2]

numbers[0] = numbers[1]
numbers[1] = numbers[0]

console.log(numbers)
`,
      },
      right: {
        javascript: `const numbers = [1, 2]

const held = numbers[0]
numbers[0] = numbers[1]
numbers[1] = held

console.log(numbers)
`,
      },
    },
    {
      title: 'Counting the input as extra memory',
      text: 'A method that reads a list of n items and keeps two variables uses O(1) auxiliary space, not O(n). The list was there already. Count only what the method adds.',
    },
    {
      title: 'Adding up memory that is given back',
      text: 'A variable created inside a loop body is made again on every trip, but the old one is gone by then. A loop that makes n short-lived variables, one at a time, uses one cell, not n. Count the most that exists at any single moment.',
    },
  ],

  applications: [
    {
      title: 'Phones, watches and small devices',
      text: 'A device with little memory cannot afford a copy of everything it works on, so its programs are written to work in place wherever they can.',
    },
    {
      title: 'Very large files',
      text: 'A video or a collection of records can be bigger than the memory of the computer handling it. Such data has to be dealt with a piece at a time, in a fixed amount of memory.',
    },
    {
      title: 'Undo',
      text: 'A photo editor that lets you go back must keep the earlier picture somewhere. That is memory spent deliberately, to buy safety.',
    },
  ],

  interview: [
    {
      id: 'space-complexity-meaning',
      level: 'beginner',
      type: 'concept',
      question: 'What is space complexity, and what does it mean for a method to work in place?',
      expects:
        'That space complexity is how the memory a method needs grows with the input size, that the input itself is normally not counted, and that an in-place method changes its input using only a fixed amount of extra memory. An example of each makes the answer stronger.',
      approach: 'Define it by analogy with time, say what is and is not counted, then define in place and give its cost.',
      steps: [
        'Space complexity is to memory what time complexity is to steps: how the amount grows as the input grows.',
        'The input is not counted. What is counted is the auxiliary space: the extra memory the method uses.',
        'It is measured at the fullest moment, because memory can be given back and used again.',
        'A method works in place when it changes the input itself and needs only O(1) auxiliary space.',
        'The price of working in place is that the original input is lost.',
      ],
      why: 'Memory is limited, and it trades against time. A method cannot be judged without knowing how much of each it needs.',
      alternatives: [],
      hints: ['Does the list you were given count as memory the method uses?', 'What extra memory does swapping two items need?'],
      followUps: ['Give an example of a method with O(n) auxiliary space.', 'Why is memory counted at its fullest moment?'],
    },
    {
      id: 'space-complexity-reverse',
      level: 'beginner',
      type: 'coding',
      question: 'Turn a list round in place, and say how much time and how much extra memory your method uses.',
      expects:
        'Two marks moving in from the ends, swapping as they go, with a spare variable for the swap. O(n) time and O(1) auxiliary space. A careful candidate says what happens with an empty list and with an odd number of items.',
      approach: 'Say the plan first: swap the ends, then move inwards. Then write the loop, taking care with the swap.',
      steps: [
        'Mark the first position and the last position.',
        'While the first mark is to the left of the last, swap the two items they point at, using a spare variable.',
        'Move the first mark one place right and the last mark one place left.',
        'When the marks meet or cross, every item has been dealt with. With an odd number of items, the middle one stays where it is.',
        'An empty list or a list of one item makes no trips round the loop, which is correct.',
      ],
      code: {
        javascript: `function turnRound(numbers) {
  let left = 0
  let right = numbers.length - 1

  while (left < right) {
    const held = numbers[left]
    numbers[left] = numbers[right]
    numbers[right] = held
    left = left + 1
    right = right - 1
  }

  return numbers
}

console.log(turnRound([1, 2, 3, 4, 5]))
`,
      },
      why: 'Each swap puts two items into their final positions, and the marks meet when no pair is left.',
      complexity: { time: 'O(n): n ÷ 2 swaps.', space: 'O(1): two marks and one spare variable.' },
      alternatives: ['Build a second list by reading the first one backwards. It is simpler to write and keeps the original, at the cost of O(n) auxiliary space.'],
      hints: ['Which two items should swap first?', 'What do you need in order to swap two values without losing one?'],
      followUps: ['What does your function do to the list that was passed in?', 'How would you keep the original list as it was?'],
      run: {
        kind: 'function',
        functionName: 'turnRound',
        starter: {
          javascript: `function turnRound(numbers) {
  // Turn the list round in place, then return it.
  return numbers
}
`,
        },
        tests: [
          { args: [[1, 2, 3, 4, 5]], returns: [5, 4, 3, 2, 1] },
          { args: [[1, 2, 3, 4]], returns: [4, 3, 2, 1] },
          { args: [[]], returns: [] },
          { args: [[7]], returns: [7] },
          { args: [[2, 2, 1]], returns: [1, 2, 2] },
        ],
      },
    },
    {
      id: 'space-complexity-trade',
      level: 'intermediate',
      type: 'concept',
      question: 'One method turns a list round in place. Another builds a new list. Compare them, and say when you would choose each.',
      expects:
        'The same time, O(n), and different auxiliary space, O(1) against O(n), together with what the extra memory buys: the original list survives. The choice should depend on whether the original is still needed and on how tight memory is.',
      approach: 'Compare time first, then space, then what each one does to the input. Let the choice follow from the last two.',
      steps: [
        'Time: both handle every item once, so both are O(n).',
        'Space: swapping needs three variables, O(1). Building a new list needs a cell for every item, O(n).',
        'Effect: swapping changes the list that was given. Copying leaves it alone.',
        'Choose in place when memory is tight, or the list is enormous, and nobody needs the original order.',
        'Choose the copy when the original must survive, or when being simple and safe matters more than memory.',
      ],
      why: 'With the time equal, the decision rests on memory and on whether changing the input is acceptable.',
      alternatives: [],
      hints: ['Do they take a different number of steps?', 'What has happened to the original list after each one?'],
      followUps: ['Could you have both: the original kept and little extra memory?', 'Which one would you expect a ready-made function to do?'],
    },
  ],

  exercises: [
    {
      id: 'space-complexity-in-place',
      title: 'Turn it round where it is',
      level: 'beginner',
      kind: 'function',
      functionName: 'reverseInPlace',
      prompt: [
        'Write a function `reverseInPlace(numbers)` that turns the list round by swapping items inside it, and then returns that same list.',
        'Do not build a second list. Apart from the list you are given, use only a fixed number of variables.',
      ],
      examples: [
        { input: 'reverseInPlace([1, 2, 3])', output: '[3, 2, 1]', note: 'The middle item stays where it is.' },
        { input: 'reverseInPlace([1, 2, 3, 4])', output: '[4, 3, 2, 1]' },
      ],
      constraints: ['The list may be empty or hold a single item.', 'Use O(1) auxiliary space.'],
      starter: {
        javascript: `function reverseInPlace(numbers) {
  let left = 0
  let right = numbers.length - 1

  return numbers
}
`,
      },
      tests: [
        { args: [[1, 2, 3]], returns: [3, 2, 1] },
        { args: [[1, 2, 3, 4]], returns: [4, 3, 2, 1] },
        { args: [[]], returns: [] },
        { args: [[5]], returns: [5] },
        { args: [[7, 3]], returns: [3, 7] },
        { args: [[2, 2, 9]], returns: [9, 2, 2] },
      ],
      hints: [
        'Loop while `left` is less than `right`.',
        'To swap, keep `numbers[left]` in a spare variable before you write over it.',
        'After each swap, add 1 to `left` and take 1 from `right`.',
      ],
      solutions: [
        {
          title: 'Swap the ends and move inwards',
          code: {
            javascript: `function reverseInPlace(numbers) {
  let left = 0
  let right = numbers.length - 1

  while (left < right) {
    const held = numbers[left]
    numbers[left] = numbers[right]
    numbers[right] = held
    left = left + 1
    right = right - 1
  }

  return numbers
}
`,
          },
          explanation:
            'Two marks start at the ends and move towards each other, swapping the items they point at. The spare variable `held` keeps one value safe during each swap. An empty list and a list of one item never enter the loop, so they come back unchanged, which is right. The function uses three variables whatever the length of the list.',
          complexity: { time: 'O(n): n ÷ 2 swaps.', space: 'O(1): three variables.' },
        },
      ],
    },
    {
      id: 'space-complexity-how-much',
      title: 'How much room?',
      level: 'beginner',
      kind: 'steps',
      prompt: [
        'Give the auxiliary space of each of these methods for a list of n numbers, in Big O, and say what the memory is used for.',
        {
          type: 'list',
          items: [
            'Add up the numbers and print the total.',
            'Make a new list that holds the double of every number.',
            'Print each number on its own line.',
            'Make a multiplication table: a grid with a row and a column for every number, holding every product.',
          ],
        },
      ],
      examples: [
        {
          input: 'Find the largest number',
          output: 'O(1): one variable for the largest so far.',
        },
      ],
      constraints: ['Do not count the list you were given.', 'Count the most memory in use at any one moment.'],
      hints: [
        'Ask what the method has to remember from one item to the next.',
        'A grid with n rows of n cells has n × n cells.',
      ],
      solutions: [
        {
          title: 'What has to be remembered?',
          explanation:
            'In each case the question is the same: what does the method still need to be holding at its fullest moment? A running total is one number. A result as long as the input is n cells. A grid is n rows of n.',
          steps: [
            'Adding up: O(1). One variable for the running total.',
            'A list of doubles: O(n). The new list has one cell for every number.',
            'Printing each number: O(1). Nothing is kept from one number to the next.',
            'A multiplication table: O(n²). The grid has n rows of n cells each.',
          ],
          complexity: { time: 'O(n) for the first three and O(n²) for the table.', space: 'O(1), O(n), O(1) and O(n²).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'reverse-memory',
    input: { numbers: [1, 2, 3, 4, 5, 6], method: 'in-place' },
    intro:
      'Six numbers being turned round in place. The meter counts the extra cells in use at each step, and shows beside it what building a second list would need at the same moment.',
  },

  experiment: {
    visualizer: 'reverse-memory',
    intro:
      'Choose a list and one of the two ways of turning it round. Step through it and watch the meter. The chart shows the extra memory of both ways over the whole run.',
    tasks: [
      'Step through six items being swapped. What is the most extra cells in use at any moment, and on which line does the count go back down?',
      'Switch to building a second list with the same six items. What is the most now?',
      'Try two items and then eight, each way. Which meter changes with the size of the list, and which does not?',
      'Use a list of one item. How many swaps happen, and how much extra memory does each way use?',
      'Look at the chart for eight items. Which line stays flat and which climbs?',
    ],
  },

  quiz: [
    {
      id: 'space-complexity-quiz-in-place',
      type: 'choice',
      question: 'What does it mean for a method to work in place?',
      options: [
        {
          text: 'It changes the input itself and uses only a fixed amount of extra memory.',
          correct: true,
          why: 'That is the meaning: the work happens inside the input, and the auxiliary space is O(1).',
        },
        {
          text: 'It uses no memory at all.',
          why: 'It still needs a few variables, such as marks and a spare for swapping. What matters is that the number of them does not grow.',
        },
        {
          text: 'It never changes the input.',
          why: 'It is the other way round. Working in place means changing the input instead of building something new.',
        },
        {
          text: 'It runs in constant time.',
          why: 'In place is about memory, not steps. Turning a list round in place still takes O(n) time.',
        },
      ],
    },
    {
      id: 'space-complexity-quiz-swap',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const numbers = [1, 2, 3]
const held = numbers[0]
numbers[0] = numbers[2]
numbers[2] = held

console.log(numbers[0])
console.log(numbers[2])
`,
      },
      answer: ['3', '1'],
      why: '`held` keeps the 1 safe. Position 0 takes the 3 from position 2, and position 2 then takes the saved 1. The two ends have swapped.',
    },
    {
      id: 'space-complexity-quiz-lost',
      type: 'bug',
      question: 'This program should swap the first and last items and print 3 and then 1. It prints 3 and 3. Which line is wrong?',
      code: {
        javascript: `const numbers = [1, 2, 3]
const held = numbers[0]
numbers[0] = numbers[2]
numbers[2] = numbers[0]

console.log(numbers[0])
console.log(numbers[2])
`,
      },
      line: 4,
      fixed: {
        javascript: `const numbers = [1, 2, 3]
const held = numbers[0]
numbers[0] = numbers[2]
numbers[2] = held

console.log(numbers[0])
console.log(numbers[2])
`,
      },
      fixedPrints: ['3', '1'],
      why: 'By line 4, position 0 already holds 3, so copying it into position 2 gives 3 again. The value that belongs there is the one that was kept safe in `held`.',
    },
    {
      id: 'space-complexity-quiz-copy',
      type: 'choice',
      question: 'A method builds a new list with one item for every item of its input. What is its auxiliary space?',
      options: [
        {
          text: 'O(n)',
          correct: true,
          why: 'The new list has one cell for each of the n items, so the extra memory grows in step with the input.',
        },
        {
          text: 'O(1)',
          why: 'That would mean a fixed amount of extra memory. A list that gets longer with the input is not fixed.',
        },
        {
          text: 'O(n²)',
          why: 'That would be a grid with a row and a column for every item. One new list is only n cells.',
        },
        {
          text: 'Nothing, because lists do not count.',
          why: 'The list that was given does not count. A list that the method builds is exactly what auxiliary space measures.',
        },
      ],
    },
    {
      id: 'space-complexity-quiz-order',
      type: 'order',
      question: 'Put the three moves of a swap into the right order.',
      steps: [
        'Keep the first value safe in a spare variable.',
        'Write the second value into the first position.',
        'Write the saved value into the second position.',
      ],
      why: 'The first value has to be saved before anything is written over it. After that, the first position can take the second value, and the second position takes what was saved.',
    },
  ],

  takeaways: [
    'Space complexity is how the memory a method needs grows with the input. It uses Big O and the same ladder as time.',
    'Count the auxiliary space: what the method adds, not the input it was given.',
    'Count memory at its fullest moment. Space can be given back and used again.',
    'An in-place method changes its input and needs only O(1) extra memory. A method that builds a copy needs O(n).',
    'Time and memory are often traded for each other, so a method is described by both.',
  ],

  related: [
    { lesson: 'analyzing-code', why: 'Reading the time and the space of a piece of code from the page.' },
    { lesson: 'best-average-worst', why: 'The three cases, which apply to memory as well.' },
    { module: 'arrays', why: 'Lists in depth, including which changes can be made in place.' },
  ],
}
