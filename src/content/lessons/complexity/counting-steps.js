// Lesson 1 of "Time and space complexity". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'counting-steps',
  module: 'complexity',
  title: 'Counting steps, not seconds',
  summary:
    'To compare two methods fairly you count the steps they take, because a stopwatch measures the computer as much as it measures the method.',

  terms: [
    {
      term: 'input size',
      meaning: 'How much there is to work on. For a list it is the number of items. It is usually written as n.',
    },
    {
      term: 'step count',
      meaning: 'The number of basic steps a method takes for an input of a given size.',
    },
    {
      term: 'time complexity',
      meaning: 'How the step count of a method grows as the input size grows.',
    },
  ],

  intro: [
    'Two friends each write a program that finds a name in a list of names. Both programs work. Which one is better?',
    'The obvious test is to time them. The first takes 2 seconds on an old laptop. The second takes 1 second on a new one. That settles nothing: swap the laptops and the result might swap too.',
    'Programmers need a way to judge the method itself, whatever computer it runs on and before it is even written. This lesson is about that way: you stop timing and start counting.',
  ],

  why: [
    'A stopwatch seems fair, but its reading depends on things that have nothing to do with how good the method is.',
    {
      type: 'list',
      items: [
        '**The computer.** The same program is quicker on a new computer than on an old phone.',
        '**What else is going on.** A computer that is also playing a video runs your program more slowly.',
        '**The input you happened to try.** A list of ten names is finished in a blink whatever you do. The trouble only shows with a million.',
        '**Timing comes too late.** You can only time a program after you have written it. You want to choose the better method before doing the work.',
      ],
    },
    'Counting steps has none of these problems. The count is the same on every computer, on every day, and you can work it out with a pencil. Best of all, it tells you what will happen when the input gets bigger, which is exactly when a slow method starts to hurt.',
  ],

  analogy: [
    'How would you describe the size of a staircase?',
    'You could time someone climbing it. But a child, an athlete and somebody carrying shopping would all give different answers, and none of those answers is really about the staircase.',
    'Or you could count the stairs. That number belongs to the staircase and to nobody else. It is the same for every climber, and it lets you predict things: a staircase with twice as many stairs is twice the climb, for everyone.',
    {
      type: 'list',
      items: [
        '**The staircase** is the method.',
        '**The climber** is the computer: some are quick and some are slow.',
        '**One stair** is one basic step.',
        '**The number of floors** is how big the input is.',
      ],
    },
    'Counting stairs tells you nothing about how many seconds your own climb will take. It tells you something more useful: how the climb grows when the building gets taller.',
  ],

  beginner: [
    'To count steps you first decide what one step is. Choose something small that takes about the same effort every time: looking at one item, making one comparison, doing one addition.',
    'Then you count how many times it happens. The easiest way to see this is to let the code count for itself. Here is the method from the first lesson, which finds the largest number, with one extra variable that goes up by 1 each time a number is looked at:',
    {
      type: 'code',
      code: {
        javascript: `const numbers = [4, 9, 2, 7]
let steps = 0
let largest = numbers[0]

for (const number of numbers) {
  steps = steps + 1
  if (number > largest) {
    largest = number
  }
}

console.log(largest)
console.log(steps)
`,
      },
      caption: 'Prints 9, then 4: the largest number, and the number of steps it took to find it.',
    },
    'There are four numbers and the loop looked at each one once, so it took 4 steps. Give it a list of eight numbers and it takes 8. Give it a thousand and it takes 1,000.',
    'So the answer to “how many steps?” is not a single number. It depends on how much there is to work on. That amount is the **input size**, and programmers nearly always call it n. For a list, n is the number of items.',
    'Now the answer can be said in one go: for a list of n numbers, this loop takes n steps. That is its **step count**.',
    {
      type: 'callout',
      kind: 'note',
      title: 'What about the other lines?',
      text: 'The lines before the loop and the two that print each run once, whatever the list. You could count them too and say “n steps and a handful more”. For a list of a million numbers the handful makes no difference you could notice, so it is the part that grows with n that gets the attention.',
    },
    'Not everything grows. Reading the first item of a list is one step whether the list holds four items or four million. Its step count is 1, and n does not come into it.',
  ],

  technical: [
    'A step count is a rule that turns an input size into a number of steps. “n steps” and “1 step” are two such rules. Later lessons meet others, such as n × n.',
    'What matters most about a rule is its shape: what happens to the count when n gets bigger. A method that takes n steps does twice the work on twice the input. A method that takes 1 step does the same work on any input. This is the **time complexity** of the method: how its step count grows as the input size grows.',
    'The name is a little misleading. Time complexity is not measured in seconds. It is a statement about steps, and it stays true on any computer.',
    'Two methods can reach the same answer with very different step counts. Here are two ways to find out how many items a list holds:',
    {
      type: 'code',
      code: {
        javascript: `const numbers = [4, 9, 2, 7]

let count = 0
for (const number of numbers) {
  count = count + 1
}
console.log(count)

console.log(numbers.length)
`,
      },
      caption: 'Prints 4, then 4.',
    },
    'The loop walks along the list and counts: n steps. The last line asks the list for its length, and a list keeps a note of its own length, so that is 1 step. With four items nobody could tell the difference. With four million items the loop does four million steps and `.length` still does one.',
    'What n stands for depends on the job. For a list it is the number of items. For a string it is the number of characters. For a countdown from a number it is that number. Always say what n is before you give a step count.',
    'One more thing can change the count: the particular input. A method that looks for a name stops early if the name happens to be first. Two lists of the same size can therefore take different numbers of steps. Until a later lesson deals with this properly, count the steps for the unluckiest input, the one that makes the method work hardest.',
    'A step count is worked out, not timed. The visualizers on this site keep the two apart: a number marked “counted” came from running the code and counting, and anything about seconds is clearly marked as an illustration.',
  ],

  figures: [
    {
      figure: 'stopwatch-tally',
      caption:
        'The same code on two computers. The stopwatches disagree, because the computers are different. The step counts agree, because the method is the same.',
    },
  ],

  walkthrough: {
    intro:
      'This is the largest-number method with a step counter added. Watch which lines run once and which line runs once for every number.',
    code: {
      javascript: `const numbers = [4, 9, 2, 7]
let steps = 0
let largest = numbers[0]

for (const number of numbers) {
  steps = steps + 1
  if (number > largest) {
    largest = number
  }
}

console.log(largest)
console.log(steps)
`,
    },
    steps: [
      { lines: [1], text: 'The input: a list of four numbers. The input size, n, is 4.' },
      { lines: [2], text: '`steps` starts at 0. Its only job is to count. It runs once, however long the list is.' },
      { lines: [3], text: 'The largest so far starts as the first number. This also runs once.' },
      {
        lines: [5],
        text: 'The loop takes each number in turn. Its body will run once for every item: 4 times here, n times in general.',
      },
      {
        lines: [6],
        text: 'The counted line. Every time a number is looked at, `steps` goes up by 1. It goes 1, 2, 3, 4.',
      },
      {
        lines: [7, 9],
        text: 'The comparison, and the assignment when a bigger number turns up. The assignment happens only sometimes, but the look at the number happens every time.',
      },
      { lines: [12], text: 'The loop has ended. This prints the largest number, 9.' },
      { lines: [13], text: 'This prints the count, 4: one step for each of the four numbers.' },
    ],
    output: ['9', '4'],
  },

  complexity: {
    time: {
      summary: 'One step for every number in the list: the step count is n.',
      best: 'There is no lucky input for this loop. It has to look at every number, so a list of n numbers takes n steps.',
      average: 'n steps for n numbers. Four numbers take 4 steps and four thousand take 4,000.',
      worst: 'The same n steps. A list in which each number is bigger than the last causes more assignments, but the number of looks does not change.',
      why: [
        'The counted line is inside the loop body, and the loop body runs once for each item. Nothing can make the loop skip an item or visit one twice.',
        'So the count is tied to the input size and to nothing else. Double the list and the count doubles. That is the time complexity of this method.',
      ],
    },
    space: {
      summary: 'Two variables besides the list: the largest so far and the count.',
      why: [
        'The loop reuses `largest`, `steps` and `number` on every iteration. A longer list means more steps but no more variables.',
      ],
    },
  },

  prosCons: {
    pros: [
      'The answer is the same on every computer, today and in ten years.',
      'It can be worked out on paper, before a line of code is written.',
      'It shows what will happen when the input grows, which a single timing cannot.',
    ],
    cons: [
      'It treats every step as equal, although some steps really do take longer than others.',
      'It says little about small inputs, where almost any method is quick enough.',
      'It needs a sensible choice of basic step. Count the wrong thing and the answer means nothing.',
    ],
  },

  mistakes: [
    {
      title: 'Counting only some of the steps',
      text: 'If the counter sits inside an `if`, it goes up only when the condition is true. That counts how many items passed the test, which is a different question from how much work was done. Put the counter where every look at an item passes through it.',
      wrong: {
        javascript: `const numbers = [4, 9, 2, 7]
let steps = 0

for (const number of numbers) {
  if (number > 5) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
      right: {
        javascript: `const numbers = [4, 9, 2, 7]
let steps = 0

for (const number of numbers) {
  steps = steps + 1
  if (number > 5) {
    console.log(number)
  }
}

console.log(steps)
`,
      },
    },
    {
      title: 'Counting lines of code instead of how often they run',
      text: 'A program of three lines can take a million steps if one of those lines is the body of a loop over a million items. A program of thirty lines that each run once takes thirty. The length of the code tells you almost nothing. Ask how many times each line runs.',
    },
    {
      title: 'Giving a number instead of a rule',
      text: 'Saying “it takes 4 steps” is only true for the list you tried. The useful answer names the input size: “it takes n steps for a list of n items”. Then it is true for every list.',
    },
  ],

  applications: [
    {
      title: 'Choosing between two methods',
      text: 'Before building anything, a programmer can count the steps of two ideas and throw away the one whose count grows faster.',
    },
    {
      title: 'Knowing whether a program will cope',
      text: 'A shop that works well with a hundred products may crawl with a hundred thousand. The step count says in advance which parts of the program will struggle.',
    },
    {
      title: 'Job interviews',
      text: 'After you solve a problem, an interviewer nearly always asks how the work grows as the input grows. Counting steps is how you answer.',
    },
  ],

  interview: [
    {
      id: 'counting-steps-why-not-time',
      level: 'beginner',
      type: 'concept',
      question: 'Why do programmers describe a method by counting its steps instead of timing it?',
      expects:
        'That a timing depends on the computer, on what else it is doing and on the one input that was tried, while a step count belongs to the method. A strong answer adds that the count shows how the work grows with the input size, and that it can be found before any code exists.',
      approach:
        'List what a stopwatch reading depends on, and point out that none of it is the method. Then say what counting gives you instead.',
      steps: [
        'A timing changes with the computer: the same code is quicker on a faster one.',
        'It changes with whatever else the computer is doing at that moment.',
        'It is a fact about one input. It does not say what happens with an input ten times the size.',
        'A step count is the same everywhere and can be worked out on paper.',
        'Written with the input size n, the count shows how the work grows. That is the time complexity.',
      ],
      why: 'A good measure of a method should depend only on the method and its input. Steps do. Seconds do not.',
      alternatives: [
        'Timing still has its place. Once two methods have the same time complexity, timing them on real inputs is a fair way to choose between them.',
      ],
      hints: [
        'What would happen to the timing if you ran the same program on a different computer?',
        'What does one timing tell you about an input that is a hundred times bigger?',
      ],
      followUps: ['What would you choose as the basic step when finding a name in a list?', 'When is timing the right tool?'],
    },
    {
      id: 'counting-steps-every-second',
      level: 'beginner',
      type: 'output',
      question: 'How many times does the line `steps = steps + 1` run, and what does the program print?',
      snippet: {
        javascript: `const n = 6
let steps = 0

for (let i = 0; i < n; i = i + 2) {
  steps = steps + 1
}

console.log(steps)
`,
      },
      expects:
        'The answer 3, reached by listing the values the counter takes. A good candidate notices that the counter goes up by 2, so the loop body runs about half as many times as n, and says so in terms of n.',
      approach: 'Write down each value of `i` and check it against the condition. Do not assume the loop runs n times just because n appears in it.',
      steps: [
        '`i` starts at 0. 0 is less than 6, so the loop body runs: 1 step.',
        '`i` becomes 2. 2 is less than 6, so the body runs again: 2 steps.',
        '`i` becomes 4. 4 is less than 6: 3 steps.',
        '`i` becomes 6. 6 is not less than 6, so the loop ends.',
        'The program prints 3. For any even n the count is half of n.',
      ],
      why: 'The loop body runs once for each value the counter takes, and the counter takes every second number from 0 up to, but not including, n.',
      alternatives: [],
      hints: ['By how much does `i` change each time round?', 'List the values of `i` for which the condition is true.'],
      followUps: ['What does it print when n is 7?', 'If n doubles, what happens to the count?'],
    },
    {
      id: 'counting-steps-add-up',
      level: 'beginner',
      type: 'coding',
      question:
        'Write a function that adds up a list of numbers and returns how many steps the loop took. Then say what the step count is for a list of n numbers.',
      expects:
        'A loop over the list with a counter that goes up once per item, and the statement that the step count is n. Mentioning that an empty list takes 0 steps shows care.',
      approach: 'Write the adding-up loop first. Then add a second variable that counts, and put it where every item passes through it.',
      steps: [
        'Declare a total and a step counter, both starting at 0.',
        'Loop over the list. In the loop body, add the number to the total and add 1 to the counter.',
        'Return the counter.',
        'For a list of n numbers the loop body runs n times, so the step count is n.',
      ],
      code: {
        javascript: `function stepsToAddUp(numbers) {
  let total = 0
  let steps = 0

  for (const number of numbers) {
    total = total + number
    steps = steps + 1
  }

  return steps
}

console.log(stepsToAddUp([3, 5, 2]))
`,
      },
      why: 'The counter goes up exactly once for each item, because it is in the loop body and nothing can skip it.',
      complexity: { time: 'n steps for a list of n numbers.', space: 'Two variables, whatever the size of the list.' },
      alternatives: [
        'You do not need to run anything to know the count: it is the length of the list. The counter is there to check the reasoning.',
      ],
      hints: ['Where must the counter go so that every number is counted?', 'What does the function return for an empty list?'],
      followUps: ['How many steps for a list twice as long?', 'What is the step count of reading `numbers.length`?'],
      run: {
        kind: 'function',
        functionName: 'stepsToAddUp',
        starter: {
          javascript: `function stepsToAddUp(numbers) {
  // Add up the numbers, and return how many times the loop body ran.
  return 0
}
`,
        },
        tests: [
          { args: [[3, 5, 2]], returns: 3 },
          { args: [[]], returns: 0 },
          { args: [[7]], returns: 1 },
          { args: [[1, 1, 1, 1, 1]], returns: 5 },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'counting-steps-steps-to-find',
      title: 'Steps to find it',
      level: 'beginner',
      kind: 'function',
      functionName: 'stepsToFind',
      prompt: [
        'Write a function `stepsToFind(numbers, target)` that looks through the list from the start for `target`.',
        'It returns how many numbers it had to look at. If it finds the target it stops there. If the target is not in the list, it has looked at every number.',
      ],
      examples: [
        { input: 'stepsToFind([4, 9, 2, 7], 9)', output: '2', note: 'It looks at 4, then at 9, and stops.' },
        { input: 'stepsToFind([4, 9, 2, 7], 5)', output: '4', note: '5 is not there, so all four numbers were looked at.' },
      ],
      constraints: ['The list may be empty. An empty list takes 0 steps.', 'Count a number as looked at even when it is the one you were looking for.'],
      starter: {
        javascript: `function stepsToFind(numbers, target) {
  let steps = 0

  return steps
}
`,
      },
      tests: [
        { args: [[4, 9, 2, 7], 9], returns: 2 },
        { args: [[4, 9, 2, 7], 5], returns: 4 },
        { args: [[4, 9, 2, 7], 4], returns: 1 },
        { args: [[4, 9, 2, 7], 7], returns: 4 },
        { args: [[], 1], returns: 0 },
        { args: [[6], 6], returns: 1 },
      ],
      hints: [
        'Add 1 to the counter as the first thing in the loop body, before any comparison.',
        'When the number is the target, you can leave the function straight away with `return steps`.',
        'If the loop ends without finding it, return the counter after the loop.',
      ],
      solutions: [
        {
          title: 'Count, compare, stop early',
          code: {
            javascript: `function stepsToFind(numbers, target) {
  let steps = 0

  for (const number of numbers) {
    steps = steps + 1
    if (number === target) {
      return steps
    }
  }

  return steps
}
`,
          },
          explanation:
            'The counter goes up before the comparison, so the number that matches is counted too. A `return` inside the loop ends the function at once, which is why finding the target early costs fewer steps. If the loop finishes, every number was looked at, and the counter equals the length of the list.',
          complexity: {
            time: 'From 1 step, when the target is first, up to n steps, when it is last or missing.',
            space: 'One variable.',
          },
        },
      ],
    },
    {
      id: 'counting-steps-hall',
      title: 'Counting a hall',
      level: 'beginner',
      kind: 'steps',
      prompt: [
        'A hall has rows of seats, and every row has the same number of seats. You want to know how many seats there are.',
        'Describe two ways of finding out, and give the step count of each for a hall with r rows of s seats. Take “counting one seat” or “counting one row” as a basic step.',
      ],
      examples: [{ input: '20 rows of 30 seats', output: 'One way takes 600 steps. Another takes about 50.' }],
      constraints: ['Every row has the same number of seats.', 'Give each step count using r and s, not just for the example.'],
      hints: [
        'The slow way does not use the fact that the rows are all the same.',
        'How many rows are there to count? How many seats in a single row?',
      ],
      solutions: [
        {
          title: 'Seat by seat, or row by row',
          explanation:
            'Both ways give the same answer. The second uses what you know about the hall, that every row is the same, to avoid most of the counting. Faster methods usually come from noticing something about the input that lets you skip work.',
          steps: [
            'Way one: walk along every row and count each seat. That is one step per seat: r × s steps. For 20 rows of 30 seats, 600 steps.',
            'Way two: count the rows (r steps), count the seats in one row (s steps), and multiply. That is r + s steps and one multiplication. For 20 rows of 30 seats, about 50 steps.',
            'Make the hall twice as long and twice as wide. Way one now takes four times as many steps. Way two takes only twice as many.',
          ],
          complexity: { time: 'r × s steps the slow way, r + s the quick way.', space: 'One or two numbers to remember.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'step-counter',
    input: { program: 'loop', size: 5 },
    intro:
      'A loop with a step counter, running on an input of 5 items. Watch `steps` go up by 1 on every trip round the loop, and compare the final count with the input size.',
  },

  experiment: {
    visualizer: 'step-counter',
    input: { program: 'loop', size: 5, programs: ['constant', 'loop'], names: false },
    intro:
      'Choose the code and the input size, and the code is run and its steps are counted. The chart shows the count for every size up to the one you chose.',
    tasks: [
      'Run the loop for 5 items, then for 10. What happens to the count when the input size doubles?',
      'Switch to “One step, whatever the size” and slide the size from 1 up to 64. Does the count ever move?',
      'Set the loop to 16 items and step through it. Which line runs 16 times, and which lines run only once?',
      'Slide the loop up to 64 items and look at the chart. Do the dots, which were counted, sit on the line, which is the formula?',
    ],
  },

  quiz: [
    {
      id: 'counting-steps-quiz-stopwatch',
      type: 'choice',
      question: 'Program A takes 3 seconds on one computer. Program B takes 2 seconds on another. What can you say about which method is better?',
      options: [
        {
          text: 'Nothing yet. The timings depend on the two computers as well as on the methods.',
          correct: true,
          why: 'A faster computer could make the slower method look quicker. To compare the methods themselves, count their steps.',
        },
        {
          text: 'B is better, because it took less time.',
          why: 'It took less time on a different computer. Run on the same computer, A might well be the quicker one.',
        },
        {
          text: 'A is better, because slower programs are more careful.',
          why: 'Taking longer is not a sign of care. And these two timings cannot be compared in the first place.',
        },
        {
          text: 'They are equally good, because both finished.',
          why: 'Both work, but they may take very different numbers of steps, and that difference grows with the input.',
        },
      ],
    },
    {
      id: 'counting-steps-quiz-names',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const names = ['Asha', 'Ben', 'Chen']
let steps = 0

for (const name of names) {
  steps = steps + 1
}

console.log(steps)
`,
      },
      answer: ['3'],
      why: 'The loop body runs once for each of the three names, and each run adds 1 to `steps`. The step count of this loop is the input size.',
    },
    {
      id: 'counting-steps-quiz-counter',
      type: 'blank',
      question: 'Fill in the blank so that `steps` counts every number the loop looks at.',
      code: {
        javascript: `const numbers = [4, 9, 2, 7]
let steps = 0

for (const number of numbers) {
  steps = ___ + 1
}

console.log(steps)
`,
      },
      answers: ['steps'],
      prints: ['4'],
      why: 'To count, a variable must be given its own old value plus 1. `steps = steps + 1` reads the count so far and assigns one more.',
    },
    {
      id: 'counting-steps-quiz-stuck',
      type: 'bug',
      question: 'This program should print how many numbers the loop looked at. It prints 1. Which line is wrong?',
      code: {
        javascript: `const numbers = [4, 9, 2, 7]
let steps = 0

for (const number of numbers) {
  steps = 1
}

console.log(steps)
`,
      },
      line: 5,
      fixed: {
        javascript: `const numbers = [4, 9, 2, 7]
let steps = 0

for (const number of numbers) {
  steps = steps + 1
}

console.log(steps)
`,
      },
      fixedPrints: ['4'],
      why: '`steps = 1` assigns the same value on every iteration, so the count never gets past 1. A counter has to build on its own old value: `steps = steps + 1`.',
    },
    {
      id: 'counting-steps-quiz-method',
      type: 'order',
      question: 'Put the stages of working out a step count into the right order.',
      steps: [
        'Say what the input size, n, stands for.',
        'Choose a basic step, such as looking at one item.',
        'Find the lines of code where that step happens.',
        'Work out how many times those lines run for an input of size n.',
        'Give the step count as a rule that uses n.',
      ],
      why: 'You cannot count until you know what you are counting and what n means. The count itself comes from how often the lines run, and the answer is a rule in n, not one number.',
    },
  ],

  takeaways: [
    'A stopwatch measures the computer and the moment as well as the method. A step count measures only the method.',
    'Choose a basic step, then count how many times it happens.',
    'The count depends on the input size, n. Give it as a rule: “n steps”, “1 step”.',
    'Time complexity is how the step count grows as the input size grows. It is about steps, not seconds.',
    'The length of the code says nothing about the work. Ask how often each line runs.',
  ],

  related: [
    { lesson: 'big-o-notation', why: 'A short way of writing how a step count grows.' },
    { lesson: 'loops', why: 'Loops are where step counts come from.' },
    { lesson: 'tracing-code', why: 'Tracing is counting steps by hand.' },
  ],
}
