// Lesson 6 of "Programming foundations". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'tracing-code',
  module: 'foundations',
  title: 'Tracing code by hand',
  summary:
    'Tracing means working through code by hand, one line at a time, writing down what every variable holds, so that you know what the code really does.',

  terms: [
    {
      term: 'trace',
      meaning: 'To work through code by hand, one line at a time, doing exactly what the computer would do.',
    },
    {
      term: 'trace table',
      meaning: 'A table with a column for each variable and a row for each line that runs, filled in while tracing.',
    },
    { term: 'bug', meaning: 'A mistake in a program that makes it do something other than what was intended.' },
    { term: 'state', meaning: 'Everything a program is remembering at one moment: the values of all its variables.' },
  ],

  intro: [
    'Reading code is not like reading a story. Skim a story and you still get the idea. Skim code and you get the idea you expected, which is not always what the code says.',
    'The only way to be sure what a piece of code does is to do what the computer does: take one line, carry it out exactly, note what changed, and move to the next. To **trace** code is to work through it by hand like this.',
    'It is the most useful habit in this whole topic, and everything from here on leans on it.',
  ],

  why: [
    'A mistake in a program is a **bug**. Bugs survive because the person who wrote the code reads what they meant, not what they wrote. Tracing forces you to read what is written.',
    'It is also how you understand code you did not write, how you check an idea before you run it, and what an interviewer is asking for when they show you ten lines and say “what does this print?”.',
    'Without tracing, the only way to find out what code does is to run it and look at the result. That tells you what happened. It does not tell you why, or which line to change.',
  ],

  analogy: [
    'Think of the person keeping score at a basketball game. They do not watch the game and then guess the final score. Every time something happens, they update the scoreboard at once: two points here, a foul there.',
    'They are also strict. They write down what actually happened, not what they expected to happen or what the team was trying to do.',
    'Because of that, the scoreboard is right at every moment of the game, and if someone disputes the score, the scorekeeper can go back through the sheet and find the exact moment it changed.',
    'Tracing is keeping score for a program. The variables are the numbers on the board, and each line of code is something happening in the game.',
  ],

  beginner: [
    'The tool for tracing is a **trace table**. It has one column for each variable and one row for each line that runs. Here is a small program:',
    {
      type: 'code',
      code: {
        javascript: `let total = 0

for (const price of [3, 5, 2]) {
  total = total + price
}

console.log(total)
`,
      },
    },
    'To trace it, follow four rules:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Go one line at a time, in the order the computer would run them. Never skip ahead.',
        'After each line, write a new row showing what every variable holds now.',
        'When a line changes a variable, do not rub anything out. Write the new value in the new row.',
        'Write anything that is printed in a column of its own.',
      ],
    },
    'The finished table looks like this:',
    {
      type: 'table',
      caption: 'The trace table for the program above',
      head: ['Line that ran', '`price`', '`total`', 'Printed'],
      rows: [
        ['`let total = 0`', '—', '0', '—'],
        ['The loop takes the first item', '3', '0', '—'],
        ['`total = total + price`', '3', '3', '—'],
        ['The loop takes the second item', '5', '3', '—'],
        ['`total = total + price`', '5', '8', '—'],
        ['The loop takes the third item', '2', '8', '—'],
        ['`total = total + price`', '2', '10', '—'],
        ['`console.log(total)`', '—', '10', '10'],
      ],
    },
    'Read down the `total` column and you can watch the answer build: 0, 3, 8, 10. Nothing was guessed. Every number in the table came from carrying out one line.',
    'When you trace, use a small input. Three items show you everything a loop does; three hundred would only take longer.',
  ],

  technical: [
    'The values of all the variables at one moment are the program’s **state**. Every line that runs takes the state as it is and produces a new one. A trace table is a record of the state after every step.',
    'The other thing to keep hold of is which line runs next. Usually it is the line below. A condition can skip lines, a loop can jump back, and a function call jumps into the function and later comes back to where it left. When tracing a loop, do not forget its last check: the one that comes out false and ends it.',
    'A function call gets a small table of its own, because its parameters and variables belong only to that call. When it returns, write the return value back in the row that made the call, and discard the small table.',
    'Tracing finds bugs because of one simple fact: the first row where the table differs from what you expected is where the bug is. Here is a function that is meant to return the largest number in a list:',
    {
      type: 'code',
      code: {
        javascript: `function largest(numbers) {
  let best = 0

  for (const number of numbers) {
    if (number > best) {
      best = number
    }
  }

  return best
}

console.log(largest([-5, -2, -9]))
`,
      },
      caption: 'Prints 0, which is not in the list.',
    },
    'It works on `[4, 9, 2]`, so it looks correct. Trace it on `[-5, -2, -9]` instead. `best` starts at 0. Is -5 bigger than 0? No. Is -2? No. Is -9? No. The function returns 0, a number that is not even in the list.',
    'The trace shows exactly where things went wrong: the very first row. `best` should start as a number from the list, `numbers[0]`, not as 0. That is the same fault you found in a plain-steps method in the first lesson, and now you can see it in code.',
    'This is why the inputs you choose to trace matter. Ordinary inputs show that code can work. Awkward ones, such as an empty list, a single item or all negative numbers, show where it does not.',
  ],

  figures: [
    {
      figure: 'trace-table',
      caption:
        'A trace table for a loop that adds up 3, 5 and 2. Each row is the state after one line has run. Reading down the `total` column shows the answer building up.',
    },
  ],

  walkthrough: {
    intro:
      'A loop with a condition inside it. For each step, say what every variable holds before you read the explanation, then check yourself.',
    code: {
      javascript: `const numbers = [4, 7, 10]
let count = 0

for (const number of numbers) {
  if (number % 2 === 0) {
    count = count + 1
  }
}

console.log(count)
`,
    },
    steps: [
      { lines: [1], text: '`numbers` holds the list 4, 7, 10. It will not change.' },
      { lines: [2], text: '`count` holds 0. The state is now: `numbers` is the list, `count` is 0.' },
      { lines: [4], text: 'First iteration: `number` holds 4. `count` is still 0.' },
      {
        lines: [5],
        text: 'Is 4 even? `4 % 2` is the remainder after dividing 4 by 2, which is 0. The condition is `true`, so line 6 will run.',
      },
      { lines: [6], text: '`count` becomes 1. The loop goes back to line 4 for the next item.' },
      {
        lines: [4, 5],
        text: 'Second iteration: `number` holds 7. `7 % 2` is 1, so the condition is `false` and line 6 is skipped. `count` is still 1.',
      },
      {
        lines: [4, 6],
        text: 'Third iteration: `number` holds 10. `10 % 2` is 0, so the condition is `true` and `count` becomes 2. The list has run out, so the loop ends.',
      },
      { lines: [10], text: 'Prints what `count` holds: 2.' },
    ],
    output: ['2'],
  },

  complexity: {
    time: {
      summary: 'A trace has one row for every line the computer runs, so the length of the trace is the amount of work.',
      best: 'No number is even, so the line that adds 1 never runs. Each item adds only two rows: the loop line and the check.',
      average: 'Each item adds two or three rows: the loop line, the check, and sometimes the line that adds 1.',
      worst: 'Every number is even, so every iteration runs all three lines. The trace is as long as it can be.',
      why: [
        'When you trace by hand you feel the work directly: a longer list means more rows to write. That is the same quantity programmers measure when they ask how fast an algorithm is.',
        'Count the rows for a list of three, then imagine a list of three million. The table would have about a million times as many rows. The next topic gives you a way to say that precisely.',
      ],
    },
    space: {
      summary: 'The table has one column for each variable, and the number of columns is the memory the code needs.',
      why: [
        'The walkthrough needs three columns however long the list is: `numbers`, `number` and `count`. The rows multiply as the input grows; the columns do not.',
      ],
    },
  },

  prosCons: {
    pros: [
      'It needs nothing but paper, so it works in an exam, in an interview and anywhere else.',
      'It points at the exact line where the code stops doing what you intended.',
      'It builds a correct picture of how code runs, which makes every later topic easier.',
    ],
    cons: [
      'It is slow. Tracing a loop of a thousand iterations by hand is not practical, which is why you trace with small inputs.',
      'One careless row spoils everything after it, so it has to be done mechanically.',
      'It only covers the inputs you try. A trace that works for one list says nothing certain about another.',
    ],
  },

  mistakes: [
    {
      title: 'Skipping lines that look obvious',
      text: 'The bug is very often in the line you did not bother to trace, because you were sure you knew what it did. Trace every line that runs, especially the boring ones.',
    },
    {
      title: 'Tracing what the code should do',
      text: 'It is easy to read a variable named `largest` and assume it holds the largest number. Tracing means ignoring the names and the comments and carrying out only what each line actually says.',
    },
    {
      title: 'Keeping the values in your head',
      text: 'After four or five steps nobody can hold every variable reliably. Write each new value down the moment it changes. The table is the whole point.',
    },
    {
      title: 'Forgetting the last check of a loop',
      text: 'A loop does not end after its last iteration. It ends when the check is made one more time and comes out false. In a counting loop the counter has changed once more by then, which matters if the counter is used after the loop.',
    },
  ],

  applications: [
    {
      title: 'Finding bugs',
      text: 'When a program gives the wrong answer, tracing it with the input that fails shows the first moment the state goes wrong, which is where the fix belongs.',
    },
    {
      title: 'Reading code written by others',
      text: 'Tracing a small example through an unfamiliar function is the quickest reliable way to learn what it really does.',
    },
    {
      title: 'Interviews and exams',
      text: '“What does this print?” is a tracing question. So is explaining your own solution: interviewers expect you to walk through it with an example.',
    },
    {
      title: 'Tools that show code running',
      text: 'A tool that shows code running one step at a time, such as the visualizers in these lessons, is doing exactly this: recording the state after every line.',
    },
  ],

  interview: [
    {
      id: 'tracing-code-sum-range',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print?',
      snippet: {
        javascript: `let total = 0

for (let i = 1; i < 5; i++) {
  total = total + i
}

console.log(total)
`,
      },
      expects:
        'The right answer, 10, with the working shown. The trap is the check `i < 5`: the loop stops before 5, so 5 is not added.',
      approach:
        'Do not estimate. Write down the values `i` takes, paying attention to the first and the last, then add them.',
      steps: [
        '`i` starts at 1 and the loop runs while `i < 5`, so `i` takes the values 1, 2, 3 and 4. It never runs with 5.',
        '`total` goes 0, then 1, then 3, then 6, then 10.',
        'When `i` becomes 5, the check `5 < 5` is false and the loop ends.',
        'The program prints 10.',
      ],
      why: 'Tracing the counter separately from the total makes the boundary visible. Most wrong answers to this question are 15, from assuming the loop includes 5.',
      alternatives: [],
      hints: [
        'Write out every value `i` takes. Is 5 one of them?',
        'Make a two-column trace table: `i` and `total`.',
      ],
      followUps: ['What does it print if the check is `i <= 5`?', 'How many times is the check `i < 5` made?'],
    },
    {
      id: 'tracing-code-fix-largest',
      level: 'beginner',
      type: 'debugging',
      question:
        'This function should return the largest number in a list, but it sometimes returns the wrong answer. Find an input that breaks it, explain the bug and fix it.',
      snippet: {
        javascript: `function largest(numbers) {
  let best = 0

  for (const number of numbers) {
    if (number > best) {
      best = number
    }
  }

  return best
}
`,
      },
      expects:
        'A failing input found by reasoning, not by luck (a list of negative numbers), a clear statement of which line is wrong and why, and a fix that does not introduce a new problem.',
      approach:
        'Trace the function with an ordinary input first, to see how it is meant to work. Then ask what it assumes, and choose an input that breaks the assumption.',
      steps: [
        'Trace `[4, 9, 2]`: `best` goes 0, 4, 9, 9 and the function returns 9. Correct.',
        'Notice the assumption: `best` starts at 0, so the function assumes some number in the list is at least 0.',
        'Break it: trace `[-5, -2, -9]`. No number is bigger than 0, so `best` never changes and the function returns 0, which is not in the list.',
        'The bug is on the line `let best = 0`. Fix it by starting from the first item: `let best = numbers[0]`.',
      ],
      code: {
        javascript: `function largest(numbers) {
  let best = numbers[0]

  for (const number of numbers) {
    if (number > best) {
      best = number
    }
  }

  return best
}

console.log(largest([-5, -2, -9]))
`,
      },
      why: 'The largest number can never be smaller than the first item, so the first item is always a safe starting point. 0 is only safe when the list happens to contain something that is at least 0.',
      complexity: { time: 'One iteration per number.', space: 'One variable.' },
      alternatives: [
        'Start `best` at `-Infinity`, a special number that is smaller than every other number. It also gives a defined answer for an empty list.',
      ],
      hints: [
        'What does the function assume about the numbers in the list?',
        'Which numbers are smaller than the starting value of `best`?',
      ],
      followUps: [
        'What does your fixed function return for an empty list?',
        'Would the same bug appear in a function that finds the smallest number?',
      ],
    },
    {
      id: 'tracing-code-unfamiliar',
      level: 'beginner',
      type: 'concept',
      question: 'You are shown a function you have never seen before and asked what it does. How do you go about it?',
      expects:
        'A calm, repeatable method: read the name and parameters, trace a small example by hand, say what each variable is for, then test your understanding with an awkward input. The interviewer cares about the method more than the speed.',
      approach:
        'Describe the steps you would take, in order, and say them aloud as you take them. Thinking aloud is part of what is being assessed.',
      steps: [
        'Read the function’s name, its parameters and what it returns. Form a first guess about its job.',
        'Choose a small, ordinary input and trace it line by line, writing down the state as you go.',
        'Give each variable a role in a few words: “the best so far”, “the position being looked at”.',
        'Say in one sentence what the function does, and check the sentence against the trace.',
        'Try an awkward input, such as an empty list or a single item, to see whether the sentence still holds.',
      ],
      why: 'A trace turns guessing into evidence. Naming the role of each variable turns a pile of lines into a method you can describe, and the awkward input checks that the description is complete.',
      alternatives: [
        'If you are allowed to run the code, run it on a few small inputs first and use the results to guide the trace.',
      ],
      hints: [
        'What would you do first: read every line, or try an example?',
        'How small can the example be and still show what the loop does?',
      ],
      followUps: [
        'How do you choose which input to trace?',
        'What do you do when the trace and your guess disagree?',
      ],
    },
    {
      id: 'tracing-code-call-in-loop',
      level: 'intermediate',
      type: 'output',
      question: 'What does this code print? Trace it with a table.',
      snippet: {
        javascript: `function nextStep(n) {
  if (n % 2 === 0) {
    return n / 2
  }
  return n * 3 + 1
}

let value = 6
let steps = 0

while (value !== 1) {
  value = nextStep(value)
  steps = steps + 1
}

console.log(steps)
`,
      },
      expects:
        'The right answer, 8, from a trace table with a row for every trip round the loop, and each function call worked out on the side. The interviewer is watching for a steady method more than for speed.',
      approach:
        'Make a table with a column for `value` and a column for `steps`. For each trip, work out `nextStep(value)` on the side, then write the new row. Do not forget the check that ends the loop.',
      steps: [
        '`value` starts at 6 and `steps` at 0. 6 is not 1, so the loop body runs.',
        '`nextStep(6)`: 6 is even, so it returns 3. Now `value` is 3 and `steps` is 1.',
        '3 is odd, so `nextStep(3)` returns 3 × 3 + 1, which is 10. `steps` is 2.',
        'Then 10 gives 5, 5 gives 16, 16 gives 8, 8 gives 4, 4 gives 2 and 2 gives 1. `steps` goes up by one each time: 3, 4, 5, 6, 7 and 8.',
        'Now `value` is 1, so the check `value !== 1` is false and the loop ends. The program prints 8.',
      ],
      why: 'Each trip round the loop makes exactly one function call and adds exactly one to `steps`, so `steps` counts the calls it took to reach 1. Working each call out on the side keeps the main table small and easy to check.',
      alternatives: [],
      hints: [
        'Make a table with a column for `value` and a column for `steps`.',
        'What does `nextStep` hand back for an even number, and what for an odd one?',
        'The values go 6, 3, 10, 5, 16 and on. Count the changes until `value` is 1.',
      ],
      followUps: [
        'What does it print if `value` starts at 1?',
        'Can you be sure, without running it, that this loop stops for every starting value?',
      ],
    },
    {
      id: 'tracing-code-longest-rise',
      level: 'advanced',
      type: 'coding',
      question:
        'A list holds the temperature of each day, in order. Write a function `longestRise(temps)` that returns the length of the longest stretch of days in a row on which every day was warmer than the day before. A single day counts as a stretch of 1, and an empty list gives 0.',
      expects:
        'Two variables, the length of the current stretch and the longest so far, updated for every day after the first, with the current one going back to 1 when a day is not warmer. Strong candidates test a list whose longest stretch ends on the last day, a list of equal temperatures and an empty list.',
      approach:
        'Trace a small list by hand first, and write down for each day how long the stretch ending on that day is. The answer is the biggest number in that column.',
      steps: [
        'If the list is empty, return 0.',
        'Keep two variables, both starting at 1: `current`, the length of the stretch that ends on the day being looked at, and `best`, the longest stretch so far.',
        'Go through the days from the second one. If a day is warmer than the day before, `current` goes up by 1. Otherwise a new stretch starts, and `current` goes back to 1.',
        'After every day, if `current` is bigger than `best`, assign it to `best`.',
        'After the loop, return `best`.',
      ],
      code: {
        javascript: `function longestRise(temps) {
  if (temps.length === 0) {
    return 0
  }

  let best = 1
  let current = 1

  for (let i = 1; i < temps.length; i++) {
    if (temps[i] > temps[i - 1]) {
      current = current + 1
    } else {
      current = 1
    }
    if (current > best) {
      best = current
    }
  }

  return best
}

console.log(longestRise([3, 5, 7, 4, 6]))
`,
      },
      why: 'After each day, `current` is the length of the stretch ending on that day and `best` is the longest stretch seen so far. Because `best` is checked after every day, and not only when a stretch is broken, a stretch that runs to the last day is counted too.',
      complexity: {
        time: 'One look at each day, so the work grows in step with the number of days.',
        space: 'Two variables, however many days there are.',
      },
      alternatives: [
        'Update `best` only when a stretch is broken, and once more after the loop for the stretch that reaches the last day. It works, but the extra check after the loop is easy to forget.',
        'For each day, count forwards for as long as the days keep getting warmer, and keep the longest count. It is easier to think of, but it looks at the same days again and again, so it does far more work on a long list.',
      ],
      hints: [
        'Trace `[3, 5, 7, 4, 6]` by hand. How long is the stretch that ends on each day?',
        'You need to remember two numbers as you go: the stretch you are in now, and the best one so far.',
        'What happens to the current stretch when a day is not warmer? When do you compare it with the best?',
      ],
      followUps: [
        'Does your function work when the longest stretch ends on the last day?',
        'How would you also return the day on which the longest stretch starts?',
      ],
      run: {
        kind: 'function',
        functionName: 'longestRise',
        starter: {
          javascript: `function longestRise(temps) {
  // Return the length of the longest stretch of days, each warmer than the day before.
  return 0
}
`,
        },
        tests: [
          { args: [[3, 5, 7, 4, 6]], returns: 3 },
          { args: [[]], returns: 0 },
          { args: [[8]], returns: 1 },
          { args: [[5, 5, 5]], returns: 1 },
          { args: [[1, 2, 3, 4]], returns: 4 },
          { args: [[-3, -1, 0, -5, -4]], returns: 3 },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'tracing-code-fill-table',
      title: 'Fill in the trace table',
      level: 'beginner',
      kind: 'steps',
      prompt: [
        'Trace this program by hand. Draw a table with a column for `i`, a column for `result` and a column for what is printed, and add a row for every line that runs.',
        {
          type: 'code',
          code: {
            javascript: `let result = 1

for (let i = 1; i <= 4; i++) {
  result = result * i
}

console.log(result)
`,
          },
        },
        'What does it print?',
      ],
      examples: [],
      constraints: ['Do it on paper before looking at the solution. Do not run the code.'],
      hints: [
        '`result` starts at 1, not 0. Why would 0 be a bad start for a multiplication?',
        'Write out the values `i` takes. Is 4 included?',
        'Each iteration multiplies the result so far by `i`.',
      ],
      solutions: [
        {
          title: 'The completed trace',
          steps: [
            'Before the loop: `result` is 1.',
            '`i` is 1: `result` becomes 1 × 1, which is 1.',
            '`i` is 2: `result` becomes 1 × 2, which is 2.',
            '`i` is 3: `result` becomes 2 × 3, which is 6.',
            '`i` is 4: `result` becomes 6 × 4, which is 24.',
            '`i` becomes 5, the check `5 <= 4` is false and the loop ends.',
            'The program prints 24.',
          ],
          explanation:
            'The loop multiplies together every whole number from 1 to 4. `result` has to start at 1 because multiplying by 1 changes nothing, in the same way that a total starts at 0 because adding 0 changes nothing. Starting at 0 would make every product 0.',
          complexity: { time: 'Four iterations.', space: 'Two variables.' },
        },
      ],
    },
    {
      id: 'tracing-code-last-item',
      title: 'Find the bug by tracing',
      level: 'beginner',
      kind: 'function',
      functionName: 'lastItem',
      prompt: [
        'The function `lastItem` should return the last item of a list. It has a bug.',
        'Trace it by hand with the list `[5, 9, 2]`, find the line that is wrong and fix it.',
      ],
      examples: [
        { input: 'lastItem([5, 9, 2])', output: '2' },
        { input: "lastItem(['a'])", output: "'a'" },
      ],
      constraints: ['The list has at least one item.'],
      starter: {
        javascript: `function lastItem(items) {
  const position = items.length
  return items[position]
}
`,
      },
      tests: [
        { args: [[5, 9, 2]], returns: 2 },
        { args: [['a']], returns: 'a' },
        { args: [[7, 7]], returns: 7 },
        { args: [[0]], returns: 0 },
      ],
      hints: [
        'For `[5, 9, 2]`, what is `items.length`?',
        'Positions in a list start at 0. What is the position of the last item in a list of three?',
        'The bug is being one out. Which line needs a `- 1`?',
      ],
      solutions: [
        {
          title: 'One less than the length',
          code: {
            javascript: `function lastItem(items) {
  const position = items.length - 1
  return items[position]
}
`,
          },
          explanation:
            'Tracing `[5, 9, 2]` shows the bug in the first row: `position` is 3, but the positions are 0, 1 and 2, so `items[3]` is `undefined`. Because counting starts at 0, the last position is always one less than the length.',
          complexity: { time: 'One subtraction and one look-up.', space: 'One variable.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'largest-bug',
    input: { numbers: [4, 9, 2] },
    intro:
      'This code is meant to print the largest number in a list. It has a bug, but with this list everything looks fine. Step through it one line at a time and keep an eye on `best`.',
  },

  experiment: {
    visualizer: 'largest-bug',
    intro:
      'The same code, with a list you choose. Your job is to make it give the wrong answer. The result box says honestly whether what the code printed is right.',
    tasks: [
      'Find a list that makes the code print the wrong answer.',
      'Trace your list on paper first, then step through and check your table row by row.',
      'Which line would you change to fix the bug, and what would you write instead?',
      'Try an empty list. What does the code print, and is there a right answer at all?',
      'Find a list containing a negative number for which the code is still right. Why does it work?',
    ],
  },

  quiz: [
    {
      id: 'tracing-code-quiz-sum',
      type: 'output',
      question: 'Trace this program. What does it print?',
      code: {
        javascript: `let total = 0

for (let i = 1; i <= 4; i++) {
  total = total + i
}

console.log(total)
`,
      },
      answer: ['10'],
      why: '`i` takes the values 1, 2, 3 and 4, and 4 is included because the check is `<=`. `total` goes 1, 3, 6, 10.',
    },
    {
      id: 'tracing-code-quiz-rows',
      type: 'order',
      question: 'Here is a program and four rows from its trace. Put the rows into the order they would be written.',
      code: {
        javascript: `let count = 0

for (const number of [4, 7]) {
  if (number % 2 === 0) {
    count = count + 1
  }
}

console.log(count)
`,
      },
      steps: [
        '`count` holds 0, and there is no `number` yet.',
        '`number` holds 4, which is even, so `count` becomes 1.',
        '`number` holds 7, which is odd, so `count` stays at 1.',
        'The loop has ended and 1 is printed.',
      ],
      why: 'A trace follows the order the lines run in. The variable is declared first, the loop takes the items in the order of the list, and the printing comes after the loop.',
    },
    {
      id: 'tracing-code-quiz-last',
      type: 'bug',
      question: 'This program should print the last item of the list, 2, but it prints `undefined`. Which line is wrong?',
      code: {
        javascript: `const items = [5, 9, 2]
const position = items.length
console.log(items[position])
`,
      },
      line: 2,
      fixed: {
        javascript: `const items = [5, 9, 2]
const position = items.length - 1
console.log(items[position])
`,
      },
      fixedPrints: ['2'],
      why: 'Tracing shows it at once: `position` holds 3, but the positions of a list of three are 0, 1 and 2. The last position is always one less than the length.',
    },
    {
      id: 'tracing-code-quiz-first-row',
      type: 'choice',
      question: 'You trace some code, and the third row of your trace table is not what you expected. What does that tell you?',
      options: [
        {
          text: 'The bug is in the line that produced that row.',
          correct: true,
          why: 'The first row that differs from what you expected is where the state first goes wrong, so that is the line to look at.',
        },
        {
          text: 'The bug is in the last line of the program.',
          why: 'The last line only shows the damage. The trace points at where it started.',
        },
        {
          text: 'Nothing, until the whole trace is finished.',
          why: 'You do not need the rest. Everything after a wrong row is built on it.',
        },
        {
          text: 'The input was a bad choice.',
          why: 'An input that shows a bug is the best kind of input. It has done its job.',
        },
      ],
    },
    {
      id: 'tracing-code-quiz-start',
      type: 'blank',
      question: 'Fill in the blank so that the program prints the largest number, even when every number is negative.',
      code: {
        javascript: `const numbers = [-5, -2, -9]
let best = ___

for (const number of numbers) {
  if (number > best) {
    best = number
  }
}

console.log(best)
`,
      },
      answers: ['numbers[0]', '-Infinity'],
      prints: ['-2'],
      why: 'The starting value has to be something that cannot be bigger than the real answer. The first item of the list always qualifies. Starting from 0 only works when the list holds a number that is at least 0.',
    },
  ],

  takeaways: [
    'To trace code is to carry it out by hand, one line at a time, writing down what every variable holds.',
    'A trace table has a column for each variable and a row for each line that runs.',
    'Trace what the code says, not what you think it means.',
    'Use small inputs, and include awkward ones: nothing, one item, negative numbers.',
    'The first row that differs from what you expected is where the bug is.',
  ],

  related: [
    { lesson: 'functions', why: 'Tracing in and out of function calls.' },
    { lesson: 'loops', why: 'Where most traces spend most of their rows.' },
    { module: 'complexity', why: 'Turning “how many rows would the trace have?” into a precise measure.' },
  ],
}
