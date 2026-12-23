// Lesson 1 of "Recursion". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'recursion-intro',
  module: 'recursion',
  title: 'Recursion: a function that calls itself',
  summary:
    'Recursion is a function solving a problem by calling itself on a smaller copy of the same problem, until the copy is small enough to answer straight away.',

  terms: [
    {
      term: 'recursion',
      meaning: 'Solving a problem by having a function call itself on a smaller version of the same problem.',
    },
    {
      term: 'recursive function',
      meaning: 'A function that calls itself somewhere in its own body.',
    },
    {
      term: 'recursive call',
      meaning: 'The place in a function where it calls itself, and the call that is made there.',
    },
  ],

  intro: [
    'You have written functions that call other functions. `largest` used a loop; merge sort called `merge`. A function can also call itself. That sounds like it should go round in circles for ever, and it can, if it is written carelessly. Written carefully, it is one of the most useful ideas in programming.',
    'Merge sort and quick sort already did it: each one sorted the two halves of an array by calling itself on each half. Those lessons asked you to trust that it works. This lesson shows what really happens when a function calls itself, one call at a time.',
  ],

  why: [
    'Many problems are made of smaller copies of themselves. A folder holds files and other folders, and each of those folders holds files and folders too. An array can be seen as its first item followed by a shorter array. Sorting an array can be done by sorting its two halves, which are shorter arrays to sort.',
    'For problems shaped like that, a function that calls itself on the smaller copy is often the shortest and clearest way to write the solution. The code has the same shape as the problem. Some problems, such as walking through every folder inside a folder, are much harder to write without it.',
  ],

  analogy: [
    'Think of a set of nesting dolls. Each wooden doll opens in the middle, and inside it is a smaller doll that also opens, and inside that a smaller one still. The smallest doll is solid: it does not open.',
    'To open every doll, you do not need a separate plan for each size. You need one rule: open the doll in your hands, and then do the same thing with the doll you find inside. If the doll does not open, you have reached the end. The rule is the same at every size; only the doll gets smaller.',
    'That one rule, applied to a smaller doll each time and stopping at the solid one, is exactly what a function that calls itself does.',
  ],

  beginner: [
    'Here is the doll rule as a function. It prints a countdown: it prints a number, then counts down from the number one smaller. When it reaches 0 there is nothing left to count, so it prints `Lift off!` and stops.',
    {
      type: 'code',
      code: {
        javascript: `function countDown(n) {
  if (n === 0) {
    console.log('Lift off!')
    return
  }
  console.log(n)
  countDown(n - 1)
}

countDown(3)
`,
      },
      caption: 'Prints 3, then 2, then 1, then Lift off!.',
    },
    'Line 7 is the surprise: `countDown` calls `countDown`. A function that calls itself is a **recursive function**, and line 7 is its **recursive call**. Solving a problem this way, by calling the same function on a smaller version of the problem, is called **recursion**.',
    'Follow it from `countDown(3)`. It is not 0, so it prints 3 and calls `countDown(2)`. That prints 2 and calls `countDown(1)`, which prints 1 and calls `countDown(0)`. That call finds `n === 0`, prints `Lift off!` and returns. Four calls, each with a smaller number, like four dolls.',
    'Two things make it work. There is a case it can answer without calling itself: when n is 0, it just prints and returns. And every recursive call gets closer to that case, because it passes `n - 1`. Take away either one and the calls never stop.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the dolls',
      text: 'Each call of `countDown` is one doll being opened. The number is the size of the doll. `countDown(0)` is the solid doll: it is dealt with straight away and opens nothing more.',
    },
  ],

  technical: [
    'Each call of a function is separate. When `countDown(3)` calls `countDown(2)`, the new call gets its own `n`, which is 2, while the first call keeps its own `n`, which is still 3. They do not share the variable. A function that calls itself works exactly like a function calling a different function that happens to have the same code.',
    'A call waits for the call it makes. When `countDown(3)` reaches line 7, it pauses there until `countDown(2)` has completely finished, including everything `countDown(2)` called. Only then does it go on to the next line. In `countDown` there is nothing after line 7, so it simply finishes too. If there were a line after the recursive call, it would run on the way back, in the opposite order: the last call made would finish first.',
    {
      type: 'code',
      code: {
        javascript: `function openDoll(size) {
  if (size === 1) {
    console.log('Doll 1 is solid.')
    return
  }
  console.log('Opening doll ' + size)
  openDoll(size - 1)
  console.log('Closing doll ' + size)
}

openDoll(3)
`,
      },
      caption: 'Prints Opening doll 3, then Opening doll 2, then Doll 1 is solid., then Closing doll 2, then Closing doll 3.',
    },
    'Line 8 runs after the smaller doll is completely dealt with, so the dolls close in the opposite order to the one they opened in. This "waiting and coming back" is what a later lesson in this topic draws as a picture.',
    'A function can return a value from a recursive call and use it. `sumTo(n)` below adds 1 + 2 + ... + n: it asks itself for the total up to n − 1, then adds n. The answer of each call becomes part of the answer of the call that made it.',
    'If nothing ever stops the calls, JavaScript does not run for ever. It keeps a small record for every call that has not finished, and when there are many thousands of them it gives up and stops the program with an error named `RangeError`. You will meet that error, and its exact message, in the lessons that follow.',
  ],

  figures: [
    {
      figure: 'nesting-dolls',
      caption:
        'Three dolls, three calls. Each call opens one doll and calls openDoll for the smaller doll inside. Doll 1 is solid, so its call makes no more calls. Then the calls finish one by one, the smallest first.',
    },
  ],

  walkthrough: {
    intro: 'A function that adds up every whole number from 1 to n by calling itself, run on two inputs.',
    code: {
      javascript: `function sumTo(n) {
  if (n === 0) {
    return 0
  }
  return n + sumTo(n - 1)
}

console.log(sumTo(3))
console.log(sumTo(0))
`,
    },
    steps: [
      { lines: [8], text: 'The program calls `sumTo(3)`. Its answer will be printed, once it has one.' },
      { lines: [1, 2], text: 'Inside the call, n is 3. It is not 0, so the if is skipped.' },
      { lines: [5], text: 'To work out 3 + sumTo(2), the call needs `sumTo(2)` first. It makes that recursive call and waits.' },
      { lines: [1, 5], text: 'The same happens again: `sumTo(2)` needs `sumTo(1)`, and `sumTo(1)` needs `sumTo(0)`. Four calls are now waiting or running.' },
      { lines: [2, 3], text: 'In `sumTo(0)`, n is 0, so it returns 0 straight away. It makes no call: this is where the calls stop.' },
      { lines: [5], text: 'The answers come back: `sumTo(1)` returns 1 + 0 = 1, `sumTo(2)` returns 2 + 1 = 3, and `sumTo(3)` returns 3 + 3 = 6.' },
      { lines: [8], text: 'Back in the program, 6 is printed.' },
      { lines: [9], text: '`sumTo(0)` returns 0 at once, without calling itself at all, so 0 is printed.' },
    ],
    output: ['6', '0'],
  },

  complexity: {
    time: {
      summary: 'One call for each number from n down to 0, each doing a fixed amount of work.',
      best: 'There is no lucky input: for a given n, every number from n down to 0 gets its own call.',
      average: 'n + 1 calls, each a comparison and an addition.',
      worst: 'n + 1 calls: the work grows in step with n.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each call does a fixed amount of work of its own: one comparison, one subtraction, one addition.',
        'The calls go from n down to 0, one number at a time, so there are n + 1 of them.',
        'So the total work is a fixed amount, n + 1 times: linear.',
      ],
    },
    space: {
      summary: 'Every call waits for the one it made, so at the deepest point n + 1 calls are open at once.',
      growth: 'linear',
      why: [
        'A call cannot finish until the call it made has finished, so while `sumTo(0)` runs, all the calls above it are still open.',
        'Each open call needs a little memory for its own n and for where to carry on. With n + 1 calls open, that memory grows in step with n.',
        'A loop that adds up the same numbers needs only two variables, whatever n is. Recursion is not free.',
      ],
    },
  },

  prosCons: {
    pros: [
      'The code can have the same shape as the problem, which makes it short and easy to check.',
      'Problems made of smaller copies of themselves, such as folders inside folders, become simple to write.',
      'Each call only has to solve its own small piece and trust the call it makes for the rest.',
    ],
    cons: [
      'Every call that has not finished takes memory, so deep recursion uses much more memory than a loop.',
      'If the calls never reach a point where they stop, the program fails with an error instead of finishing.',
      'Following the order things happen in takes practice, because each call pauses and comes back later.',
    ],
  },

  mistakes: [
    {
      title: 'No way to stop',
      text: 'Without a check that answers the smallest case directly, every call makes another call, and the program ends with a RangeError instead of an answer. Every function that calls itself needs a case it answers without calling itself.',
      wrong: {
        javascript: `function countDown(n) {
  console.log(n)
  countDown(n - 1)
}

countDown(3)
`,
      },
      right: {
        javascript: `function countDown(n) {
  if (n === 0) {
    return
  }
  console.log(n)
  countDown(n - 1)
}

countDown(3)
`,
      },
    },
    {
      title: 'Not getting smaller',
      text: 'The stopping check only helps if the calls move towards it. Calling `countDown(n)` instead of `countDown(n - 1)` passes the same number every time, so the check for 0 is never true, and the calls never stop.',
      wrong: {
        javascript: `function countDown(n) {
  if (n === 0) {
    return
  }
  console.log(n)
  countDown(n)
}

countDown(3)
`,
      },
      right: {
        javascript: `function countDown(n) {
  if (n === 0) {
    return
  }
  console.log(n)
  countDown(n - 1)
}

countDown(3)
`,
      },
    },
    {
      title: 'Forgetting to return the result of the call',
      text: 'When the recursive call works out part of the answer, its value must be used and returned. Writing `n + sumTo(n - 1)` on a line of its own, without `return`, computes the total and throws it away, so the function returns undefined.',
      wrong: {
        javascript: `function sumTo(n) {
  if (n === 0) {
    return 0
  }
  n + sumTo(n - 1)
}

console.log(sumTo(3))
`,
      },
      right: {
        javascript: `function sumTo(n) {
  if (n === 0) {
    return 0
  }
  return n + sumTo(n - 1)
}

console.log(sumTo(3))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Folders inside folders',
      text: 'To list every file on a disk, a program lists the files in a folder and then does the same thing for each folder inside it. However deep the folders go, the same short function handles them.',
    },
    {
      title: 'Sorting',
      text: 'Merge sort and quick sort, which you have already met, are recursive: each sorts a big array by calling itself on smaller pieces of it.',
    },
    {
      title: 'Replies to replies',
      text: 'A comment on a website can have replies, and each reply can have replies of its own. The code that shows them can show one comment, then call itself to show each of its replies, indented a little more.',
    },
  ],

  interview: [
    {
      id: 'recursion-intro-what',
      level: 'beginner',
      type: 'concept',
      question: 'What is recursion, and what two things does every recursive function need so that it finishes?',
      expects:
        'Recursion is a function calling itself on a smaller version of the same problem. It needs a case it can answer directly, without calling itself, and every recursive call must move closer to that case. Without either, the calls never stop.',
      approach: 'Start from a small example you can trace, such as a countdown, and say what stops it and why it reaches that point.',
      steps: [
        'Say what recursion is: a function solving a problem by calling itself on a smaller version of it.',
        'Name the first need: a case answered without calling itself, such as n being 0.',
        'Name the second need: each call must be on a smaller problem, so the calls reach that case.',
        'Say what happens without them: the calls never end, and JavaScript stops the program with a RangeError.',
      ],
      why: 'Every call makes another call unless it is the stopping case, so the calls end only if the stopping case exists and is reached.',
      alternatives: [],
      hints: ['Think of the countdown example. What makes it stop?', 'What if the number passed on never changed?'],
      followUps: ['Can every recursive function be written with a loop?', 'What does a recursive call cost in memory?'],
    },
    {
      id: 'recursion-intro-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print, and why is the order the way it is?',
      snippet: {
        javascript: `function show(n) {
  if (n === 0) {
    return
  }
  show(n - 1)
  console.log(n)
}

show(3)
`,
      },
      expects:
        'It prints 1, 2, 3. The print comes after the recursive call, so each call first lets the smaller calls finish completely, and prints its own number on the way back. The last call made, show(1), is the first to print.',
      approach: 'Follow the calls down to show(0), then follow them back up, remembering that each call carries on after the line where it waited.',
      steps: [
        'show(3) calls show(2) before printing anything; show(2) calls show(1); show(1) calls show(0).',
        'show(0) returns at once.',
        'show(1) carries on after its call and prints 1, then finishes.',
        'show(2) carries on and prints 2; show(3) carries on and prints 3.',
      ],
      why: 'A call pauses at its recursive call until that call has finished, so work after the call happens in the opposite order to the calls.',
      alternatives: [],
      hints: ['Which line runs first in each call: the call or the print?', 'Which call is the first to reach its print?'],
      followUps: ['What does it print if the two lines are swapped?', 'What does show(0) print?'],
    },
    {
      id: 'recursion-intro-sum-list',
      level: 'intermediate',
      type: 'coding',
      question: 'Write a recursive function that returns the total of an array of numbers, without using a loop. Write it as a function `total(items)`.',
      expects:
        'An empty array totals 0, answered directly. Otherwise the total is the first item plus the total of the rest, which is a smaller array, worked out by a recursive call. O(n) calls; with slice, O(n²) copying in total, which is worth mentioning.',
      approach: 'Describe the total of an array in terms of the total of a shorter array, and find the array whose total you know without working.',
      steps: [
        'If the array is empty, return 0.',
        'Otherwise take the first item.',
        'Call the function on the rest of the array, items.slice(1), which is one item shorter.',
        'Return the first item plus what that call returned.',
      ],
      code: {
        javascript: `function total(items) {
  if (items.length === 0) {
    return 0
  }
  return items[0] + total(items.slice(1))
}

console.log(total([4, 1, 7]))
`,
      },
      why: 'Each call handles one item and hands the rest, one shorter, to a recursive call, so the calls reach the empty array and stop. The totals add up on the way back.',
      complexity: { time: 'O(n) calls, but slice copies the rest each time, so O(n²) in all.', space: 'O(n) calls open at once, plus the copies.' },
      alternatives: ['Pass the position to start from instead of slicing, total(items, index), which avoids the copying and makes it O(n).', 'A loop with a running total does the same in O(1) extra space.'],
      hints: ['What is the total of an empty array?', 'How does the total of [4, 1, 7] relate to the total of [1, 7]?'],
      run: {
        kind: 'function',
        functionName: 'total',
        starter: {
          javascript: `function total(items) {
  // Return the sum of the numbers in items, with a recursive call and no loop.
  return 0
}
`,
        },
        tests: [
          { args: [[4, 1, 7]], returns: 12 },
          { args: [[]], returns: 0 },
          { args: [[5]], returns: 5 },
          { args: [[-2, 2, -3]], returns: -3 },
          { args: [[0, 0, 0, 0]], returns: 0 },
        ],
      },
      followUps: ['How would you avoid copying the array in every call?', 'What happens with a very long array?'],
    },
  ],

  exercises: [
    {
      id: 'recursion-intro-stars',
      title: 'A row of stars',
      level: 'beginner',
      kind: 'function',
      functionName: 'stars',
      prompt: [
        'Write a recursive function `stars(n)` that returns a string of n stars: `stars(3)` returns `***`.',
        'Use a recursive call, not a loop: a row of n stars is one star followed by a row of n − 1 stars.',
      ],
      examples: [
        { input: 'stars(3)', output: "'***'" },
        { input: 'stars(0)', output: "''", note: 'No stars at all: the empty string.' },
      ],
      constraints: ['n is a whole number, 0 or more.', 'Do not use a loop or the repeat method.'],
      starter: {
        javascript: `function stars(n) {
  return '*'
}
`,
      },
      tests: [
        { args: [3], returns: '***' },
        { args: [0], returns: '' },
        { args: [1], returns: '*' },
        { args: [5], returns: '*****' },
        { args: [10], returns: '**********' },
      ],
      hints: [
        'Which n can you answer without calling stars again?',
        'stars(0) is the empty string. What is stars(1) in terms of stars(0)?',
        "Return '*' + stars(n - 1), except when n is 0.",
      ],
      solutions: [
        {
          title: 'One star, then the rest',
          code: {
            javascript: `function stars(n) {
  if (n === 0) {
    return ''
  }
  return '*' + stars(n - 1)
}
`,
          },
          explanation:
            'A row of 0 stars is the empty string, answered directly. Any longer row is one star joined to a row one shorter, which the recursive call builds. Each call passes n − 1, so the calls reach 0 and stop.',
          complexity: { time: 'O(n) calls, each joining one star.', space: 'O(n): n calls open at once, and the string itself.' },
        },
        {
          title: 'The same row, built by a loop',
          code: {
            javascript: `function stars(n) {
  let row = ''
  for (let count = 0; count < n; count++) {
    row = row + '*'
  }
  return row
}
`,
          },
          explanation:
            'For comparison: a loop that adds one star per iteration gives the same answer. It does not pass the exercise’s rule, but it shows that recursion and a loop can do the same job. A later lesson in this topic compares the two.',
          complexity: { time: 'O(n) iterations.', space: 'O(n) for the string, and no calls waiting.' },
        },
      ],
    },
    {
      id: 'recursion-intro-count-down',
      title: 'A countdown, as an array',
      level: 'beginner',
      kind: 'function',
      functionName: 'countDown',
      prompt: [
        'Write a recursive function `countDown(n)` that returns an array of the numbers from n down to 1.',
        '`countDown(3)` returns `[3, 2, 1]`. `countDown(0)` returns an empty array.',
      ],
      examples: [
        { input: 'countDown(3)', output: '[3, 2, 1]' },
        { input: 'countDown(1)', output: '[1]' },
        { input: 'countDown(0)', output: '[]' },
      ],
      constraints: ['n is a whole number, 0 or more.', 'Use a recursive call.'],
      starter: {
        javascript: `function countDown(n) {
  return [n]
}
`,
      },
      tests: [
        { args: [3], returns: [3, 2, 1] },
        { args: [1], returns: [1] },
        { args: [0], returns: [] },
        { args: [6], returns: [6, 5, 4, 3, 2, 1] },
      ],
      hints: [
        'countDown(0) is an empty array: no numbers to count.',
        'countDown(3) is [3] followed by countDown(2).',
        'Arrays can be joined with concat: [3].concat([2, 1]) is [3, 2, 1].',
      ],
      solutions: [
        {
          title: 'This number, then the rest of the countdown',
          code: {
            javascript: `function countDown(n) {
  if (n === 0) {
    return []
  }
  return [n].concat(countDown(n - 1))
}
`,
          },
          explanation:
            'Counting down from 0 gives nothing, so it returns an empty array straight away. Counting down from any larger n is n itself followed by the countdown from n − 1, which the recursive call returns. concat joins the two arrays.',
          complexity: { time: 'O(n) calls, but each concat copies the array so far: O(n²) in all.', space: 'O(n) calls open, plus the arrays.' },
        },
        {
          title: 'The rest first, then put n in front',
          code: {
            javascript: `function countDown(n) {
  if (n === 0) {
    return []
  }
  const rest = countDown(n - 1)
  rest.unshift(n)
  return rest
}
`,
          },
          explanation:
            'The recursive call builds the countdown from n − 1, and unshift puts n at the front. The answer is the same; the first version makes a new array in every call, this one changes the array it was given back.',
          complexity: { time: 'O(n²): unshift shifts every item along.', space: 'O(n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'open-dolls',
    input: { size: 3 },
    intro: 'Three dolls, opened by a function that calls itself. Watch each call wait for the smaller doll, and the dolls close in the opposite order.',
  },

  experiment: {
    visualizer: 'open-dolls',
    intro: 'Change the number of dolls and run it again. The calls in progress are listed on the left, the newest on top.',
    tasks: [
      'Use 1 doll. How many calls are made, and what is printed? Which lines of the code never run?',
      'Use 5 dolls. Before you press play, write down the order of the lines it prints. Then check.',
      'With 7 dolls, what is the most calls in progress at the same time? How does that number relate to the number of dolls?',
      'Find the step where the first "Closing" line is printed. Which call prints it, and why is it not the first call made?',
    ],
  },

  quiz: [
    {
      id: 'recursion-intro-quiz-countdown',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function countDown(n) {
  if (n === 0) {
    console.log('Go')
    return
  }
  console.log(n)
  countDown(n - 1)
}

countDown(2)
`,
      },
      answer: ['2', '1', 'Go'],
      why: 'countDown(2) prints 2 and calls countDown(1), which prints 1 and calls countDown(0). That one finds n is 0, prints Go and returns.',
    },
    {
      id: 'recursion-intro-quiz-after',
      type: 'output',
      question: 'The print is now after the recursive call. What does this program print?',
      code: {
        javascript: `function climb(n) {
  if (n === 0) {
    return
  }
  climb(n - 1)
  console.log(n)
}

climb(3)
`,
      },
      answer: ['1', '2', '3'],
      why: 'Each call first lets the smaller calls finish, and prints its own number on the way back. climb(1) is the first to reach its print, then climb(2), then climb(3).',
    },
    {
      id: 'recursion-intro-quiz-what',
      type: 'choice',
      question: 'Which of these is a recursive call?',
      options: [
        { text: 'A function calling itself inside its own body.', correct: true, why: 'That is exactly what makes a call recursive: the function being called is the one that is running.' },
        { text: 'A function calling a different function.', why: 'That is an ordinary function call. merge sort calling merge is not recursion; merge sort calling merge sort is.' },
        { text: 'A loop inside a function.', why: 'A loop repeats code inside one call. Recursion repeats by making new calls.' },
        { text: 'A function that returns a value.', why: 'Returning a value has nothing to do with whether a function calls itself.' },
      ],
    },
    {
      id: 'recursion-intro-quiz-smaller',
      type: 'bug',
      question: 'This should print 3, 2, 1 and stop. Instead it never stops, and JavaScript ends it with an error. Which line is wrong?',
      code: {
        javascript: `function countDown(n) {
  if (n === 0) {
    return
  }
  console.log(n)
  countDown(n)
}

countDown(3)
`,
      },
      line: 6,
      fixed: {
        javascript: `function countDown(n) {
  if (n === 0) {
    return
  }
  console.log(n)
  countDown(n - 1)
}

countDown(3)
`,
      },
      fixedPrints: ['3', '2', '1'],
      why: 'Line 6 passes the same n again, so n never reaches 0 and the check on line 2 is never true. Passing n − 1 makes every call one step closer to stopping.',
    },
    {
      id: 'recursion-intro-quiz-blank',
      type: 'blank',
      question: 'Fill in the gap so that sumTo(4) adds 4 + 3 + 2 + 1 and prints 10.',
      code: {
        javascript: `function sumTo(n) {
  if (n === 0) {
    return 0
  }
  return n + sumTo(___)
}

console.log(sumTo(4))
`,
      },
      answers: ['n - 1', 'n-1'],
      prints: ['10'],
      why: 'The total up to n is n plus the total up to n − 1. Passing n − 1 also makes each call smaller, so the calls reach 0.',
    },
    {
      id: 'recursion-intro-quiz-order',
      type: 'order',
      question: 'countDown(1) is called on the countdown from the lesson. Put what happens in order.',
      steps: [
        'countDown(1) checks whether n is 0. It is not.',
        'countDown(1) prints 1.',
        'countDown(1) calls countDown(0) and waits.',
        'countDown(0) finds that n is 0, prints Lift off! and returns.',
        'countDown(1) carries on after its call, has nothing left to do, and finishes.',
      ],
      why: 'A call does its own work in order, pauses at the recursive call until that call has finished, and only then carries on.',
    },
  ],

  takeaways: [
    'Recursion is a function calling itself on a smaller version of the same problem.',
    'It needs a case answered without calling itself, and every recursive call must move towards that case.',
    'Each call has its own variables, and waits at its recursive call until that call has finished.',
    'Anything after the recursive call runs on the way back, in the opposite order to the calls.',
    'Calls that never stop end in a RangeError, and every waiting call uses memory.',
  ],

  related: [
    { lesson: 'base-case-and-recursive-case', why: 'The names for the two parts every recursive function has, and how to design them.' },
    { lesson: 'the-call-stack', why: 'How JavaScript keeps track of all the calls that are waiting.' },
    { lesson: 'functions', why: 'Parameters, arguments and return values, which every recursive call uses.' },
    { lesson: 'merge-sort', why: 'A sort that calls itself on each half of the array.' },
  ],
}
