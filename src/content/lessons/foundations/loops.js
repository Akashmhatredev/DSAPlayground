// Lesson 4 of "Programming foundations". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'loops',
  module: 'foundations',
  title: 'Loops: repeating work',
  summary:
    'A loop tells a program to repeat some lines, so that you write a job once and the computer does it as many times as needed.',

  terms: [
    { term: 'loop', meaning: 'An instruction to run the same lines again and again until a condition says stop.' },
    { term: 'loop body', meaning: 'The lines inside a loop: the part that gets repeated.' },
    { term: 'iteration', meaning: 'One run through the loop body. A loop that repeats five times makes five iterations.' },
    { term: 'counter', meaning: 'A variable that keeps count of where a loop has got to.' },
    {
      term: 'infinite loop',
      meaning: 'A loop whose condition never becomes false, so it never stops and the program freezes.',
    },
  ],

  intro: [
    'Suppose you want a program to print the numbers 1 to 100. With what you know so far, that is a hundred lines of `console.log`. Printing 1 to a million would be a million lines.',
    'Computers are at their best when doing the same thing over and over, quickly and without mistakes. A **loop** is how you ask for that: you write the lines once and say how long to keep repeating them.',
    'Loops are also the missing piece of the method from the first lesson. “Look at each number in turn” is a loop.',
  ],

  why: [
    'Loops solve two problems.',
    'The first is repetition without copying. Ten identical lines are ten chances to make a slip, and changing the job means changing all ten. In a loop the job is written once.',
    'The second matters more: often you do not know how many times something must be done until the program is running. A basket might hold three items or three hundred. A loop that says “do this for every item” works for any basket, while a program with a fixed number of lines can only ever handle one size.',
  ],

  analogy: [
    'A coach says: “Run laps of the track until you have done five.” That one sentence contains everything a loop needs.',
    {
      type: 'list',
      items: [
        '**The thing to repeat:** one lap of the track.',
        '**Something to keep count with:** the number of laps done so far.',
        '**A check:** have you done five yet? It is made every time you cross the line.',
        '**A change:** each lap adds one to the count, so the check will eventually say stop.',
      ],
    },
    'Take away the last part and you get a runner who never stops: the count never goes up, so the answer to “have you done five?” is always no.',
  ],

  beginner: [
    'The simplest loop in JavaScript is `while`. It looks like an `if`, but instead of running its block once it runs it again and again for as long as the condition stays true:',
    {
      type: 'code',
      code: {
        javascript: `let lap = 1

while (lap <= 3) {
  console.log('Lap ' + lap)
  lap = lap + 1
}

console.log('Done')
`,
      },
      caption: 'Prints Lap 1, Lap 2, Lap 3 and then Done.',
    },
    'The lines between the curly brackets are the **loop body**. One run through the body is one **iteration**. This loop makes three iterations.',
    'Follow it slowly. `lap` starts at 1. Is 1 at most 3? Yes, so the body runs: it prints, then makes `lap` 2. Back to the top. Is 2 at most 3? Yes. And so on, until `lap` is 4. Is 4 at most 3? No, so the loop ends and the program carries on below it.',
    "The variable `lap` is doing the coach's counting. A variable used this way is a **counter**. Every counting loop has the same three parts: a start (`let lap = 1`), a check (`lap <= 3`) and a change (`lap = lap + 1`).",
    {
      type: 'callout',
      kind: 'warning',
      title: 'Never forget the change',
      text: 'Without the line `lap = lap + 1`, `lap` stays at 1 for ever, the condition is always true and the loop never ends. That is an **infinite loop**, and it freezes the program.',
    },
    'The second kind of loop goes through a list. `for (const price of prices)` means “for each price in the list of prices”. There is no counter to manage: the loop hands you the items one at a time and stops when they run out.',
    {
      type: 'code',
      code: {
        javascript: `const prices = [3, 5, 2]
let total = 0

for (const price of prices) {
  total = total + price
}

console.log(total)
`,
      },
      caption: 'Prints 10.',
    },
    'This adds up a basket. `total` starts at 0, each iteration adds one price to it, and after the last item it holds 10.',
  ],

  technical: [
    'A `while` loop checks its condition before every iteration, including the first. If the condition is false to begin with, the body never runs at all.',
    'Counting loops are so common that JavaScript has a shorter way to write one. A `for` loop puts the start, the check and the change together on one line, separated by semicolons:',
    {
      type: 'code',
      code: {
        javascript: `for (let i = 1; i <= 3; i++) {
  console.log('Lap ' + i)
}
`,
      },
    },
    '`i++` is short for `i = i + 1`. This loop does exactly what the `while` version did. Programmers often name a counter `i`.',
    'Items in a list are numbered from 0, not from 1, so the first item of `prices` is `prices[0]` and a list of three items ends at `prices[2]`. `prices.length` gives the number of items. A counting loop over a list therefore starts at 0 and keeps going while the counter is less than the length:',
    {
      type: 'code',
      code: {
        javascript: `const prices = [3, 5, 2]

for (let i = 0; i < prices.length; i++) {
  console.log(prices[i])
}
`,
      },
      caption: 'Prints 3, 5 and 2, each on its own line.',
    },
    'Use `<` here, not `<=`. With `<=` the loop would run once too often and ask for `prices[3]`, which does not exist. Being one out at the start or the end of a loop is the most common loop mistake there is.',
    'The `for...of` loop avoids the problem by not having a counter. Prefer it whenever you only need the items. Use a counting `for` when you need the position as well, and `while` when you cannot know in advance how many iterations there will be.',
    'Two words change the flow inside a loop. `break` ends the loop at once. `continue` skips what is left of the current iteration and moves on to the next.',
  ],

  figures: [
    {
      figure: 'loop-laps',
      caption:
        'One trip round a loop: check the condition, run the body, change the counter, and go back to the check. When the check fails, the loop ends.',
    },
  ],

  walkthrough: {
    intro:
      'This loop adds up the prices in a basket. The interesting line is the one inside the body: it runs three times, and `total` grows each time.',
    code: {
      javascript: `const prices = [3, 5, 2]
let total = 0

for (const price of prices) {
  total = total + price
}

console.log(total)
`,
    },
    steps: [
      { lines: [1], text: 'The input: a list of three prices.' },
      {
        lines: [2],
        text: '`total` starts at 0. It has to exist before the loop, so that it can build up across the iterations.',
      },
      {
        lines: [4],
        text: 'The start of the loop. For each item in `prices`, in order, the body runs once with `price` holding that item: 3, then 5, then 2.',
      },
      {
        lines: [5],
        text: 'The loop body. First iteration: 0 + 3 is 3. Second: 3 + 5 is 8. Third: 8 + 2 is 10.',
      },
      {
        lines: [8],
        text: 'The list has run out, so the loop has ended. `total` holds 10, and this line prints it.',
      },
    ],
    output: ['10'],
  },

  complexity: {
    time: {
      summary: 'A loop does one iteration for each item, so its work grows in step with the list.',
      best: 'There is no lucky list. Every price has to be added, so three prices always take three additions.',
      average: 'One iteration per item. Three prices take three additions; three thousand prices take three thousand.',
      worst: 'The same as the average. This loop always visits every item, because every price has to be added.',
      why: [
        'Count the iterations and you have counted the work. The body of this loop does one addition, and it runs once for each item in the list.',
        'Double the list and the loop takes twice as long. That is the same pattern you saw when finding the largest number, and for the same reason: every item has to be looked at once.',
        'A loop that can stop early, with `break`, may do less. A search that finds what it wants on the first item is finished after one iteration.',
      ],
    },
    space: {
      summary: 'One variable for the total, whether the list has three items or three million.',
      why: [
        'The loop reuses the same `total` and the same `price` on every iteration. It does not need more room as the list gets longer.',
      ],
    },
  },

  prosCons: {
    pros: [
      'The job is written once, however many times it runs.',
      'The same loop handles a list of any length, including an empty one.',
      'Changing the job means changing one place, not every copy.',
    ],
    cons: [
      'A loop whose condition never becomes false runs for ever and freezes the program.',
      'It is easy to be one out: to start one place too late or stop one place too early.',
      'A loop hides how much work is being done. One short line inside a loop over a million items is a million pieces of work.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting to change the counter',
      text: 'If nothing inside the loop body moves the counter towards the end, the condition stays true and the loop never stops. Before running a `while` loop, find the line that will eventually make its condition false.',
      wrong: {
        javascript: `let lap = 1

while (lap <= 3) {
  console.log('Lap ' + lap)
}
`,
      },
      right: {
        javascript: `let lap = 1

while (lap <= 3) {
  console.log('Lap ' + lap)
  lap = lap + 1
}
`,
      },
    },
    {
      title: 'Being one out',
      text: '`i <= prices.length` runs one iteration too many, and the last one asks for an item that is not there. Positions run from 0 to one less than the length, so the check is `i < prices.length`.',
      wrong: {
        javascript: `const prices = [3, 5, 2]

for (let i = 0; i <= prices.length; i++) {
  console.log(prices[i])
}
`,
      },
      right: {
        javascript: `const prices = [3, 5, 2]

for (let i = 0; i < prices.length; i++) {
  console.log(prices[i])
}
`,
      },
    },
    {
      title: 'Starting the total inside the loop',
      text: 'A variable declared inside the loop body is created afresh on every iteration. A total declared there is set back to 0 each time and never builds up. Declare it before the loop.',
      wrong: {
        javascript: `const prices = [3, 5, 2]

for (const price of prices) {
  let total = 0
  total = total + price
  console.log(total)
}
`,
      },
      right: {
        javascript: `const prices = [3, 5, 2]
let total = 0

for (const price of prices) {
  total = total + price
}

console.log(total)
`,
      },
    },
  ],

  applications: [
    {
      title: 'Adding up a basket',
      text: 'The total at the checkout is a loop over the items, adding each price to a running total.',
    },
    {
      title: 'Showing a list on screen',
      text: 'Every message in a chat and every row in a table is drawn by a loop that goes through the items and puts each one on the page.',
    },
    {
      title: 'Games and animations',
      text: 'A game runs one big loop many times a second: read the controls, move everything a little, draw the picture, repeat.',
    },
    {
      title: 'Trying again',
      text: 'Asking for a password until the right one is entered is a `while` loop: keep asking while the answer is wrong.',
    },
  ],

  interview: [
    {
      id: 'loops-which-loop',
      level: 'beginner',
      type: 'concept',
      question: 'JavaScript has `while`, `for` and `for...of` loops. How do you decide which to use?',
      expects:
        'What each one is suited to, and a sensible rule for choosing: `for...of` for every item of a list, a counting `for` when the position matters or the number of repeats is known, and `while` when the number of iterations cannot be known beforehand.',
      approach:
        'Name the three parts every counting loop has (start, check, change), then explain how each kind of loop handles them.',
      steps: [
        'Every loop needs a way to stop. A counting loop has a start, a check and a change.',
        '`for...of` manages all three itself and hands you each item of a list in order. Use it when you just need the items.',
        'A counting `for` puts the start, check and change on one line. Use it when you need the position of each item, or want to repeat something a known number of times.',
        '`while` has only the check. Use it when you cannot say in advance how many iterations there will be, such as asking until a valid answer arrives.',
        'Any of them can be rewritten as any other. The choice is about which makes the intention clearest and leaves the least room for mistakes.',
      ],
      why: 'The fewer of the three parts you manage by hand, the fewer you can get wrong. `for...of` cannot be one out and cannot forget its change.',
      alternatives: [],
      hints: [
        'Which loop has no counter at all?',
        'When would you not know the number of iterations before the loop starts?',
      ],
      followUps: ['Rewrite a `for` loop as a `while` loop.', 'What do `break` and `continue` do?'],
    },
    {
      id: 'loops-count-evens',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print?',
      snippet: {
        javascript: `let count = 0

for (let i = 1; i <= 10; i++) {
  if (i % 2 === 0) {
    count = count + 1
  }
}

console.log(count)
`,
      },
      expects:
        'The right answer, 5, reached by reasoning about which values of `i` pass the condition, not by guessing. Mentioning that `i` goes from 1 to 10 inclusive shows you read the check carefully.',
      approach:
        'Work out the range of the counter first: where it starts, where it stops, and whether the last number is included. Then work out which of those numbers pass the `if`.',
      steps: [
        '`i` starts at 1 and the loop runs while `i <= 10`, so `i` takes the values 1 to 10, including 10.',
        '`i % 2` is the remainder after dividing by 2. It is 0 for the even numbers.',
        'The even numbers from 1 to 10 are 2, 4, 6, 8 and 10. That is five numbers.',
        '`count` goes up by 1 for each of them, so the program prints 5.',
      ],
      why: 'The loop visits each number once and the `if` lets only the even ones through, so `count` ends up as the number of even numbers in the range.',
      alternatives: [],
      hints: [
        'Is 10 included? Look at the sign in the check.',
        'For which numbers is the remainder after dividing by 2 equal to 0?',
      ],
      followUps: [
        'What would it print if the check were `i < 10`?',
        'Change one line so that it counts the odd numbers instead.',
      ],
    },
    {
      id: 'loops-largest',
      level: 'beginner',
      type: 'coding',
      question: 'Write code that finds the largest number in a list. The list is already set for you in the variable `numbers`: print its largest number.',
      expects:
        'The “largest so far” method: start from the first item, go through the list once, and replace the remembered number whenever a bigger one appears. Good candidates say what they assume about an empty list.',
      approach:
        'Say the method aloud in plain steps before writing any code, then turn each step into a line. Start the largest so far from the first item, not from 0.',
      steps: [
        'Declare a variable for the largest so far and assign it the first item of the list.',
        'Go through the list with a `for...of` loop.',
        'In the loop body, compare each number with the largest so far, and assign it to the variable when it is bigger.',
        'After the loop, the variable holds the largest number.',
        'Say what happens with an empty list: there is no first item, so the result is `undefined`.',
      ],
      code: {
        javascript: `let largest = numbers[0]

for (const number of numbers) {
  if (number > largest) {
    largest = number
  }
}

console.log(largest)
`,
      },
      why: 'After each iteration, `largest` holds the biggest of the numbers seen so far. When the loop ends every number has been seen, so it holds the biggest of all.',
      complexity: { time: 'One iteration per number.', space: 'One variable.' },
      alternatives: [
        'JavaScript has this built in: `Math.max(...numbers)`. Knowing the loop still matters, because interviewers want to see that you can write it yourself.',
        'Put the list in order and take the last item. It works, but ordering does far more work than one pass.',
      ],
      hints: [
        'What should the largest so far be before the loop starts?',
        'What goes wrong if you start it at 0 and every number is negative?',
      ],
      followUps: [
        'How would you also report the position of the largest number?',
        'How would you find the two largest numbers in one pass?',
      ],
      run: {
        kind: 'program',
        given: ['numbers'],
        starter: {
          javascript: `// numbers is already set for you.
// Print the largest number in it.
console.log(numbers[0])
`,
        },
        tests: [
          { given: { numbers: [4, 9, 2, 7] }, prints: ['9'] },
          { given: { numbers: [-3, -8, -1] }, prints: ['-1'] },
          { given: { numbers: [5] }, prints: ['5'] },
          { given: { numbers: [7, 2, 7] }, prints: ['7'] },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'loops-countdown',
      title: 'Countdown',
      level: 'beginner',
      kind: 'program',
      prompt: [
        'A rocket counts down before launch. The number to start from is already set for you in the variable `start`.',
        'Print every number from `start` down to 1, each on its own line, and then print `Lift off!`',
      ],
      given: ['start'],
      examples: [
        { input: 'start is 3', output: '3, then 2, then 1, then Lift off! (four lines)' },
        {
          input: 'start is 0',
          output: 'Lift off!',
          note: 'There are no numbers to count, so only the last line is printed.',
        },
      ],
      constraints: ['`start` is a whole number, 0 or more.'],
      starter: {
        javascript: `// start is already set for you.
console.log(start)
console.log('Lift off!')
`,
      },
      tests: [
        { given: { start: 3 }, prints: ['3', '2', '1', 'Lift off!'] },
        { given: { start: 1 }, prints: ['1', 'Lift off!'] },
        { given: { start: 0 }, prints: ['Lift off!'] },
        { given: { start: 5 }, prints: ['5', '4', '3', '2', '1', 'Lift off!'] },
      ],
      hints: [
        'You need a counter that starts at `start` and goes down.',
        'What is the condition for carrying on? Think about what should happen when the counter reaches 0.',
        'The change is `count = count - 1`. `Lift off!` is printed once, after the loop.',
      ],
      solutions: [
        {
          title: 'A while loop that counts down',
          code: {
            javascript: `let count = start

while (count >= 1) {
  console.log(count)
  count = count - 1
}

console.log('Lift off!')
`,
          },
          explanation:
            'The counter starts at `start` and the loop carries on while it is at least 1. Each iteration prints it and takes 1 away. When `start` is 0 the condition is false at the first check, so the body never runs and only `Lift off!` is printed.',
          complexity: { time: 'One iteration for each number counted.', space: 'One variable.' },
        },
        {
          title: 'The same thing as a for loop',
          code: {
            javascript: `for (let count = start; count >= 1; count--) {
  console.log(count)
}

console.log('Lift off!')
`,
          },
          explanation:
            'A `for` loop puts the start, the check and the change on one line. `count--` is short for `count = count - 1`. It does exactly what the `while` version does.',
          complexity: { time: 'One iteration for each number counted.', space: 'One variable.' },
        },
      ],
    },
    {
      id: 'loops-count-above',
      title: 'Count the big ones',
      level: 'beginner',
      kind: 'program',
      prompt: [
        'A list of numbers is already set for you in the variable `numbers`, and a single number in the variable `limit`.',
        'Print how many of the numbers in the list are bigger than `limit`.',
      ],
      given: ['numbers', 'limit'],
      examples: [
        {
          input: 'numbers is [4, 15, 10, 22], limit is 10',
          output: '2',
          note: '15 and 22 are bigger than 10. The 10 in the list is not.',
        },
        { input: 'numbers is [], limit is 5', output: '0' },
      ],
      constraints: ['The list may be empty.', 'Print one line: the count as a number.'],
      starter: {
        javascript: `// numbers and limit are already set for you.
let count = 0

console.log(count)
`,
      },
      tests: [
        { given: { numbers: [4, 15, 10, 22], limit: 10 }, prints: ['2'] },
        { given: { numbers: [], limit: 5 }, prints: ['0'] },
        { given: { numbers: [1, 2, 3], limit: 0 }, prints: ['3'] },
        { given: { numbers: [-4, -1], limit: -2 }, prints: ['1'] },
        { given: { numbers: [7], limit: 7 }, prints: ['0'] },
      ],
      hints: [
        'This is the algorithm you wrote in plain steps in the first lesson. Which loop goes through every item of a list?',
        'Inside the loop, which condition decides whether to add 1 to the count?',
        '`count` must be declared before the loop, not inside it.',
      ],
      solutions: [
        {
          title: 'Loop, check, count',
          code: {
            javascript: `let count = 0

for (const number of numbers) {
  if (number > limit) {
    count = count + 1
  }
}

console.log(count)
`,
          },
          explanation:
            'The count starts at 0, because nothing has been found before the loop begins. The loop looks at every number once, and the `if` adds 1 only for those bigger than the limit. An empty list makes no iterations, so the count stays 0 without any special handling.',
          complexity: { time: 'One iteration per number.', space: 'One variable.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'sum-loop',
    input: { prices: [3, 5, 2] },
    intro:
      'The loop that adds up a basket, running on three prices. Watch `price` take each item in turn and `total` grow with every iteration.',
  },

  experiment: {
    visualizer: 'sum-loop',
    intro:
      'Change the list of prices and run the loop again. Count the iterations: there is always exactly one for each item.',
    tasks: [
      'Empty the list. How many times does the loop body run, and what is printed?',
      'Use a single item. How many iterations is that?',
      'Use six items and read how many steps the run took. Then use three. What happens to the number of steps?',
      'Put a 0 in the list. Does the loop skip it?',
    ],
  },

  quiz: [
    {
      id: 'loops-quiz-countdown',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `let count = 3

while (count >= 1) {
  console.log(count)
  count = count - 1
}

console.log('Go')
`,
      },
      answer: ['3', '2', '1', 'Go'],
      why: 'The loop body prints the counter and then takes 1 away. It runs for 3, 2 and 1. When `count` is 0 the condition is false, the loop ends, and Go is printed once.',
    },
    {
      id: 'loops-quiz-zero',
      type: 'choice',
      question: 'The condition of a `while` loop is false the very first time it is checked. How many iterations does the loop make?',
      options: [
        {
          text: 'None.',
          correct: true,
          why: 'A `while` loop checks before every iteration, including the first. If the check fails at once, the loop body never runs.',
        },
        { text: 'One.', why: 'The check comes before the loop body, not after it, so the body does not get a first run.' },
        {
          text: 'It never stops.',
          why: 'An infinite loop is one whose condition never becomes false. This one is false from the start.',
        },
        { text: 'The program stops with an error.', why: 'It is not an error. The program simply carries on below the loop.' },
      ],
    },
    {
      id: 'loops-quiz-of',
      type: 'blank',
      question: 'Fill in the blank so that the loop goes through every price in the list.',
      code: {
        javascript: `const prices = [3, 5, 2]
let total = 0

for (const price ___ prices) {
  total = total + price
}

console.log(total)
`,
      },
      answers: ['of'],
      prints: ['10'],
      why: '`for (const price of prices)` means “for each price of the list of prices”. The loop hands over the items one at a time and stops when they run out.',
    },
    {
      id: 'loops-quiz-one-out',
      type: 'bug',
      question: 'This program should print the three prices, but it prints a fourth line saying `undefined`. Which line is wrong?',
      code: {
        javascript: `const prices = [3, 5, 2]

for (let i = 0; i <= prices.length; i++) {
  console.log(prices[i])
}
`,
      },
      line: 3,
      fixed: {
        javascript: `const prices = [3, 5, 2]

for (let i = 0; i < prices.length; i++) {
  console.log(prices[i])
}
`,
      },
      fixedPrints: ['3', '5', '2'],
      why: 'Positions run from 0 to one less than the length. With `<=` the counter reaches 3, and there is no item at position 3. The check has to be `<`.',
    },
    {
      id: 'loops-quiz-parts',
      type: 'order',
      question: 'A counting loop starts with `let lap = 1` and repeats while `lap <= 3`. Put what happens into the right order.',
      steps: [
        '`lap` is declared and assigned 1. This happens once.',
        'The check `lap <= 3` is made for the first time.',
        'The loop body runs.',
        'The counter is changed: `lap` becomes 2.',
        'The check is made again, with `lap` now holding 2.',
      ],
      why: 'The start happens once. After that the loop goes round the same three things: check, body, change. The check always comes before the loop body.',
    },
  ],

  takeaways: [
    'A loop repeats its body. One run through the body is one iteration.',
    'A counting loop has three parts: a start, a check and a change. Leave out the change and the loop never ends.',
    '`while` repeats while a condition is true. `for` puts start, check and change on one line. `for...of` goes through the items of a list.',
    'Positions in a list start at 0, so a counting loop over a list runs while the counter is less than the length.',
    'The work a loop does grows with the number of iterations.',
  ],

  related: [
    { lesson: 'functions', why: 'Giving a loop a name so that it can be used again on any list.' },
    { lesson: 'conditions', why: 'The check that decides whether a loop carries on.' },
    { module: 'arrays', why: 'The proper name for the lists that loops go through, and everything they can do.' },
    { module: 'complexity', why: 'Measuring how the work of a loop grows.' },
  ],
}
