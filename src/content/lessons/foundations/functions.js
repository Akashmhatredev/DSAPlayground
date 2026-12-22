// Lesson 5 of "Programming foundations". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'functions',
  module: 'foundations',
  title: 'Functions: reusable machines',
  summary:
    'A function is a named set of steps that you write once and can then use again and again, like a machine that turns what you put in into a result.',

  terms: [
    { term: 'function', meaning: 'A named set of steps that can be run whenever it is needed, just by using its name.' },
    {
      term: 'parameter',
      meaning: 'A name in a function’s definition that stands for something the function will be given.',
    },
    { term: 'argument', meaning: 'An actual value handed to a function when it is used.' },
    {
      term: 'function call',
      meaning: 'One use of a function: its name followed by round brackets holding the arguments, like `add(3, 4)`.',
    },
    { term: 'return value', meaning: 'The result a function hands back to the code that used it.' },
  ],

  intro: [
    'In the last lesson you wrote a loop that finds the largest number in a list. Suppose a program needs the largest of three different lists. Copying the loop three times works, but now a mistake has to be fixed in three places, and the program is three times as long.',
    'A **function** solves this. It is a set of steps with a name. You write the steps once, and afterwards you can run them from anywhere just by using the name.',
    'You have been using one all along. `console.log` is a function that somebody else wrote: you hand it something, and it prints it. This lesson shows how to write your own.',
  ],

  why: [
    'Functions exist for three reasons.',
    {
      type: 'list',
      items: [
        '**To avoid repeating yourself.** Steps written once can be used a thousand times, and improving them in one place improves them everywhere.',
        '**To give a job a name.** `largest(scores)` says what is being done. Eight lines of loop make the reader work it out.',
        '**To split a big problem into small ones.** A large program is built from many small functions, each simple enough to understand and check by itself.',
      ],
    },
    'The third reason matters most. Nobody can hold a whole program in their head. Functions let you solve one small piece, put a name on it, and then stop thinking about how it works.',
  ],

  analogy: [
    'Think of a juicer. You put oranges in at the top, press the button, and juice comes out at the bottom. You do not need to know what happens inside. You only need to know what goes in and what comes out.',
    'The same machine works on any oranges you give it, and it gives you juice every time. If the machine is improved, every glass of juice made afterwards is better, and nothing about how you use it changes.',
    'A function is a machine like that. It has a name on the front, openings for what goes in, and a single chute where the result comes out.',
  ],

  beginner: [
    'Here is a function that adds two numbers:',
    {
      type: 'code',
      code: {
        javascript: `function add(a, b) {
  return a + b
}
`,
      },
    },
    'Read it piece by piece. `function` says a function is being created. `add` is its name. `a` and `b`, in the round brackets, are its **parameters**: names for the things that will be put in. The lines between the curly brackets are the steps. `return` hands the result back.',
    'Creating a function does not run it. Nothing happens until you use it, by writing its name followed by round brackets with real values inside:',
    {
      type: 'code',
      code: {
        javascript: `function add(a, b) {
  return a + b
}

const sum = add(3, 4)
console.log(sum)
console.log(add(10, 20))
`,
      },
      caption: 'Prints 7, then 30.',
    },
    '`add(3, 4)` is a **function call**. The values 3 and 4 are its **arguments**. When the call runs, the first argument goes into the first parameter and the second into the second, so inside the function `a` holds 3 and `b` holds 4.',
    'The function works out 3 + 4 and returns 7. That 7 is the **return value**, and it takes the place of the whole call. So `const sum = add(3, 4)` ends up meaning `const sum = 7`.',
    'The same function can be called as often as you like with different arguments. The second call above passes 10 and 20 and gets back 30.',
    {
      type: 'callout',
      kind: 'note',
      title: 'Parameter or argument?',
      text: 'A parameter is the name in the function’s definition. An argument is the actual value in a call. `a` is a parameter; `3` is an argument.',
    },
  ],

  technical: [
    'A function’s parameters are variables that belong to that function. So are any variables declared inside it. They are created when the function is called and thrown away when it returns, and code outside the function cannot see them:',
    {
      type: 'code',
      code: {
        javascript: `function double(n) {
  const result = n * 2
  return result
}

console.log(double(6))
`,
      },
      caption: 'Prints 12.',
    },
    'Outside `double`, there is no `n` and no `result`. This is a strength: two functions can use the same names inside without getting in each other’s way.',
    '`return` does two things at once. It hands back a value, and it ends the function on the spot. Lines after a `return` that has run are never reached.',
    'A function that reaches its end without a `return` hands back `undefined`. That is fine for a function whose job is to do something, such as printing. It is a mistake in a function whose job is to work something out.',
    'Returning and printing are different. `console.log` shows a value to a person. `return` gives a value to the code that made the call, which can then keep it, compare it or pass it on. A function that prints its answer instead of returning it cannot be used as part of a larger calculation.',
    'A function can call other functions, and the result of one call can be an argument to another: `add(double(3), 4)` first works out `double(3)`, which is 6, then calls `add(6, 4)`.',
    'You will also meet a shorter way of writing a function, `const add = (a, b) => a + b`. It creates the same function. This site uses the longer form until the shorter one is introduced.',
  ],

  figures: [
    {
      figure: 'function-machine',
      caption:
        'A function as a machine. The arguments 3 and 4 go in, they land in the parameters `a` and `b`, the steps inside run, and the return value 7 comes out.',
    },
  ],

  walkthrough: {
    intro:
      'The loop from the last lesson, wrapped in a function so that it works on any list. Notice the order in which the lines run: it is not top to bottom.',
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

const result = largest([4, 9, 2, 7])
console.log(result)
console.log(largest([12, 5]))
`,
    },
    steps: [
      {
        lines: [1],
        text: 'This line creates the function and names it `largest`. Nothing inside it runs yet. The program skips to the first line after the closing bracket.',
      },
      {
        lines: [13],
        text: 'The first function call. The list `[4, 9, 2, 7]` is the argument. It goes into the parameter `numbers`, and the program jumps inside the function.',
      },
      { lines: [2], text: 'Inside the function now. `best` starts as the first item of the list, 4.' },
      {
        lines: [4, 6],
        text: 'The loop from the last lesson. It replaces `best` whenever it meets a bigger number, so `best` becomes 9 and stays there.',
      },
      {
        lines: [10],
        text: '`return` hands 9 back and ends the function. `best` and `numbers` are thrown away.',
      },
      {
        lines: [13],
        text: 'Back on line 13, the call has been replaced by its return value, so `result` is assigned 9.',
      },
      { lines: [14], text: 'Prints what `result` holds: 9.' },
      {
        lines: [15],
        text: 'A second call, with a different list. The whole function runs again from its first line, with fresh variables, and returns 12, which is printed straight away.',
      },
    ],
    output: ['9', '12'],
  },

  complexity: {
    time: {
      summary: 'A function call costs whatever the steps inside it cost, plus a tiny fixed amount for getting in and out.',
      best: 'There is no lucky list. Whatever order the numbers are in, the loop looks at each of them once.',
      average: 'One iteration for each number in the list, exactly as when the loop stood on its own.',
      worst: 'The same as the average. `largest` always looks at every number.',
      why: [
        'Wrapping steps in a function does not make them faster or slower in any way that matters. The work is still the loop: one iteration per item.',
        'What a function can do is hide work. `largest(scores)` is one short line, but it stands for a whole pass through the list. When you count the work a program does, count what happens inside the functions it calls, not the number of lines you can see.',
      ],
    },
    space: {
      summary: 'Each call gets its own fresh variables, which are thrown away when it returns.',
      why: [
        'While `largest` is running, its parameter and its two variables exist. The moment it returns, they are gone and their room is free again.',
        'So calling a function a thousand times, one call after another, needs no more room than calling it once.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Steps are written once and used anywhere, so a fix in one place fixes every use.',
      'A good name tells the reader what is being done without making them read how.',
      'A small function can be checked by itself, with a few arguments and the return values you expect.',
    ],
    cons: [
      'To see what a line really does, you may have to go and read the function it calls.',
      'A badly named function is worse than none, because readers will trust the name.',
      'Splitting code into too many tiny functions scatters the logic and makes it harder to follow.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting to return',
      text: 'A function that works out an answer but never says `return` hands back `undefined`. The work is done and then thrown away. If a call gives you `undefined`, check for a missing `return` first.',
      wrong: {
        javascript: `function double(n) {
  n * 2
}

console.log(double(4))
`,
      },
      right: {
        javascript: `function double(n) {
  return n * 2
}

console.log(double(4))
`,
      },
    },
    {
      title: 'Printing instead of returning',
      text: 'A function that prints its answer looks as if it works, because the answer appears. But the code that called it receives `undefined` and cannot use the answer for anything. Return the value, and let the caller decide whether to print it.',
      wrong: {
        javascript: `function add(a, b) {
  console.log(a + b)
}

const sum = add(3, 4)
console.log(sum + 1)
`,
      },
      right: {
        javascript: `function add(a, b) {
  return a + b
}

const sum = add(3, 4)
console.log(sum + 1)
`,
      },
    },
    {
      title: 'Leaving off the brackets',
      text: '`largest` is the function itself. `largest(scores)` calls it. Without the round brackets nothing runs, and you get the machine instead of what the machine makes.',
    },
    {
      title: 'Arguments in the wrong order',
      text: 'Arguments are matched to parameters by position, not by name. `divide(2, 10)` and `divide(10, 2)` are different calls. Check the order the function expects.',
    },
    {
      title: 'Using a variable from inside a function outside it',
      text: 'Variables declared inside a function exist only while it runs. Code outside cannot read them. If the outside needs a value, the function has to return it.',
    },
  ],

  applications: [
    {
      title: 'Tools that come with the language',
      text: '`console.log` and `Math.max` are functions that are part of JavaScript. Many others are ready to use, so that nobody has to write them again.',
    },
    {
      title: 'Buttons',
      text: 'What happens when you press a button on a web page is a function. The page keeps it and calls it each time the button is pressed.',
    },
    {
      title: 'Repeated calculations',
      text: 'Working out a price with tax, turning a date into words or checking that an email address looks right is done by one function, called from every place that needs it.',
    },
    {
      title: 'Sharing work',
      text: 'Programmers publish collections of functions for others to use. A large program leans heavily on functions that other people wrote.',
    },
  ],

  interview: [
    {
      id: 'functions-parameter-argument',
      level: 'beginner',
      type: 'concept',
      question: 'What is the difference between a parameter and an argument?',
      expects:
        'A precise distinction: a parameter is a name in the function’s definition, an argument is a value supplied in a call. A short example makes the answer complete.',
      approach:
        'Give the one-line definitions, then point at each in a small example. Mention how arguments are matched to parameters.',
      steps: [
        'A parameter is a variable named in the function’s definition. In `function add(a, b)`, the parameters are `a` and `b`.',
        'An argument is an actual value given in a function call. In `add(3, 4)`, the arguments are 3 and 4.',
        'When the call runs, each argument is assigned to the parameter in the same position: the first to the first, the second to the second.',
        'A parameter exists only while the function is running.',
      ],
      why: 'The definition is written once and describes the openings; each call fills those openings with real values. Keeping the two words apart lets you say clearly which side a problem is on.',
      alternatives: [],
      hints: [
        'Which one appears where the function is created, and which where it is used?',
        'In `add(3, 4)`, what are 3 and 4?',
      ],
      followUps: [
        'What does a parameter hold if the call leaves out its argument?',
        'What happens to extra arguments that have no parameter?',
      ],
    },
    {
      id: 'functions-missing-return',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print, and why?',
      snippet: {
        javascript: `function double(n) {
  n * 2
}

console.log(double(4))
`,
      },
      expects:
        'The right answer, `undefined`, and the reason: the function works out `n * 2` but never returns it. Saying how to fix it completes the answer.',
      approach:
        'Follow the call into the function and ask what is handed back at the end. Look for the word `return`.',
      steps: [
        '`double(4)` is called, so `n` holds 4.',
        'The line `n * 2` works out 8, but nothing is done with the 8. It is not assigned and not returned.',
        'The function reaches its end without a `return`, so it hands back `undefined`.',
        '`console.log` prints `undefined`.',
      ],
      code: {
        javascript: `function double(n) {
  return n * 2
}

console.log(double(4))
`,
      },
      why: 'A function gives back only what it returns. Working a value out is not enough; without `return` the value is dropped when the function ends.',
      alternatives: [],
      hints: [
        'What does the function hand back? Find the line that does it.',
        'What is handed back by a function that has no `return`?',
      ],
      followUps: ['Fix the function.', 'What would it print if the body were `console.log(n * 2)` instead?'],
    },
    {
      id: 'functions-average',
      level: 'beginner',
      type: 'coding',
      question: 'Write a function that returns the average of a list of numbers.',
      expects:
        'A function with one parameter, a loop that builds a total, a `return` of the total divided by the count, and a decision about the empty list, where dividing by zero does not give a sensible number.',
      approach:
        'An average is a total divided by a count. You already know how to build a total with a loop. Then ask the interviewer, or decide aloud, what an empty list should give.',
      steps: [
        'Declare a function with one parameter for the list.',
        'If the list is empty, return 0. Without this check the function would divide by zero.',
        'Add up the numbers with a loop, exactly as when totalling a basket.',
        'Return the total divided by the number of items, which is `numbers.length`.',
      ],
      code: {
        javascript: `function average(numbers) {
  if (numbers.length === 0) {
    return 0
  }

  let total = 0
  for (const number of numbers) {
    total = total + number
  }

  return total / numbers.length
}

console.log(average([4, 8, 6]))
console.log(average([]))
`,
      },
      why: 'After the loop, `total` is the sum of every number. Dividing by how many there are gives the average. The early `return` deals with the one input for which that division makes no sense.',
      complexity: { time: 'One iteration per number.', space: 'One variable for the total.' },
      alternatives: [
        'Return `undefined` for an empty list instead of 0, to make clear that there is no average. What matters is deciding, and saying so.',
      ],
      hints: [
        'What two things do you need to know to work out an average?',
        'What is 0 divided by 0? Make sure your function never has to answer that.',
      ],
      followUps: [
        'What does your function return for a list with one number?',
        'How would you change it to ignore negative numbers?',
      ],
      run: {
        kind: 'function',
        functionName: 'average',
        starter: {
          javascript: `function average(numbers) {
  // Return the average of the numbers, or 0 for an empty list.
  return 0
}
`,
        },
        tests: [
          { args: [[4, 8, 6]], returns: 6 },
          { args: [[]], returns: 0 },
          { args: [[5]], returns: 5 },
          { args: [[1, 2]], returns: 1.5 },
          { args: [[-4, 10]], returns: 3 },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'functions-area',
      title: 'The area of a rectangle',
      level: 'beginner',
      kind: 'function',
      functionName: 'area',
      prompt: [
        'Write a function named `area` that takes the width and the height of a rectangle and returns its area.',
        'The area of a rectangle is its width multiplied by its height.',
      ],
      examples: [
        { input: 'area(3, 4)', output: '12' },
        { input: 'area(5, 0)', output: '0' },
      ],
      constraints: ['Both arguments are numbers, 0 or more.', 'Return the answer. Do not print it.'],
      starter: {
        javascript: `function area(width, height) {
  // Work out the area and return it.
}
`,
      },
      tests: [
        { args: [3, 4], returns: 12 },
        { args: [5, 0], returns: 0 },
        { args: [1, 1], returns: 1 },
        { args: [2.5, 4], returns: 10 },
      ],
      hints: [
        'The function already has its two parameters. What do you do with them?',
        'Which word hands a value back from a function?',
      ],
      solutions: [
        {
          title: 'Multiply and return',
          code: {
            javascript: `function area(width, height) {
  return width * height
}
`,
          },
          explanation:
            'The two parameters hold whatever arguments the call supplies. The function multiplies them and returns the result. There is no `console.log`, because the caller asked for a value, not for something to be printed.',
          complexity: { time: 'One multiplication.', space: 'Nothing extra.' },
        },
      ],
    },
    {
      id: 'functions-count-evens',
      title: 'Count the even numbers',
      level: 'beginner',
      kind: 'function',
      functionName: 'countEvens',
      prompt: [
        'Write a function named `countEvens` that takes a list of whole numbers and returns how many of them are even.',
        'A number is even when the remainder after dividing it by 2 is 0. In code that check is `number % 2 === 0`.',
      ],
      examples: [
        { input: 'countEvens([1, 2, 3, 4])', output: '2' },
        { input: 'countEvens([])', output: '0' },
      ],
      constraints: ['The list may be empty.', 'Return the count. Do not print it.'],
      starter: {
        javascript: `function countEvens(numbers) {
  let count = 0

  return count
}
`,
      },
      tests: [
        { args: [[1, 2, 3, 4]], returns: 2 },
        { args: [[]], returns: 0 },
        { args: [[7]], returns: 0 },
        { args: [[2, 2, 10]], returns: 3 },
        { args: [[0, -4, 5]], returns: 2 },
      ],
      hints: [
        'The starter declares the count and returns it. What is missing in between?',
        'You need a loop over the list with a condition inside it.',
        'Is 0 even? Work out `0 % 2`.',
      ],
      solutions: [
        {
          title: 'Loop, check, count, return',
          code: {
            javascript: `function countEvens(numbers) {
  let count = 0

  for (const number of numbers) {
    if (number % 2 === 0) {
      count = count + 1
    }
  }

  return count
}
`,
          },
          explanation:
            'This is the counting loop from the last lesson, wrapped in a function. The list arrives through the parameter, the loop counts the numbers that pass the check, and `return` hands the count back. Because the count starts at 0, an empty list gives 0 with no special handling.',
          complexity: { time: 'One iteration per number.', space: 'One variable.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'function-call',
    input: { numbers: [4, 9, 2, 7] },
    intro:
      'One function call, followed all the way in and all the way out. Watch the function get variables of its own when it is called, and lose them when it returns.',
  },

  experiment: {
    visualizer: 'function-call',
    intro:
      'Change the list that is passed to the function. The function itself never changes: the same steps work on whatever argument it is given.',
    tasks: [
      'Watch the boxes labelled “Inside largest”. When do they appear, and when do they go?',
      'Pass a list with a single number. Does the loop body still run?',
      'Pass negative numbers only. This function starts from the first item: does it get them right?',
      'Step to the `return` line and stop. Which variable is about to be handed back?',
    ],
  },

  quiz: [
    {
      id: 'functions-quiz-double',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function double(n) {
  return n * 2
}

console.log(double(4))
console.log(double(double(3)))
`,
      },
      answer: ['8', '12'],
      why: '`double(4)` returns 8. In the last line the inner call runs first: `double(3)` returns 6, and that 6 becomes the argument of the outer call, which returns 12.',
    },
    {
      id: 'functions-quiz-arguments',
      type: 'choice',
      question: 'In the function call `add(3, 4)`, what are 3 and 4?',
      options: [
        {
          text: 'Arguments.',
          correct: true,
          why: 'An argument is an actual value handed to a function in a call.',
        },
        {
          text: 'Parameters.',
          why: 'Parameters are the names in the definition of the function, such as `a` and `b`. The values put into them are arguments.',
        },
        { text: 'Return values.', why: 'A return value comes out of a function. 3 and 4 are going in.' },
        {
          text: 'Variables declared with `let`.',
          why: 'They are plain values. The variables are the parameters that receive them.',
        },
      ],
    },
    {
      id: 'functions-quiz-return',
      type: 'blank',
      question: 'Fill in the blank so that the function hands its answer back to the code that called it.',
      code: {
        javascript: `function area(width, height) {
  ___ width * height
}

console.log(area(3, 4))
`,
      },
      answers: ['return'],
      prints: ['12'],
      why: '`return` hands a value back and ends the function. Without it the function would work the answer out and then throw it away.',
    },
    {
      id: 'functions-quiz-print',
      type: 'bug',
      question: 'This program should print `8`, but it prints `7` and then `NaN`. Which line is wrong?',
      code: {
        javascript: `function add(a, b) {
  console.log(a + b)
}

const sum = add(3, 4)
console.log(sum + 1)
`,
      },
      line: 2,
      fixed: {
        javascript: `function add(a, b) {
  return a + b
}

const sum = add(3, 4)
console.log(sum + 1)
`,
      },
      fixedPrints: ['8'],
      why: 'The function prints its answer instead of returning it. The call therefore hands back `undefined`, and `undefined + 1` is not a number. Returning the value fixes both lines of output.',
    },
    {
      id: 'functions-quiz-no-return',
      type: 'choice',
      question: 'What does a function hand back if it reaches its end without a `return`?',
      options: [
        {
          text: '`undefined`',
          correct: true,
          why: 'A function with no `return` hands back the special value `undefined`.',
        },
        { text: '`0`', why: 'It is not a number at all. It is `undefined`, which means nothing was handed back.' },
        {
          text: 'The last value it worked out.',
          why: 'Working a value out is not enough. Only `return` hands a value back.',
        },
        { text: 'Nothing: the program stops with an error.', why: 'It is not an error. The call quietly gives `undefined`.' },
      ],
    },
  ],

  takeaways: [
    'A function is a named set of steps. You write it once and call it as often as you like.',
    'Parameters are the names in the definition. Arguments are the values in a call.',
    '`return` hands a value back to the caller and ends the function.',
    'Returning is not printing. A returned value can be used by other code; a printed one cannot.',
    'Variables inside a function exist only while it runs.',
  ],

  related: [
    {
      lesson: 'tracing-code',
      why: 'Following what a program does line by line, including in and out of functions.',
    },
    { lesson: 'loops', why: 'The loops that most functions are built around.' },
    { module: 'recursion', why: 'What happens when a function calls itself.' },
  ],
}
