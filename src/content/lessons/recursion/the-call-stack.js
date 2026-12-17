// Lesson 3 of "Recursion". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'the-call-stack',
  module: 'recursion',
  title: 'The call stack: calls waiting for calls',
  summary:
    'JavaScript keeps every unfinished call on the call stack, a pile where the newest call sits on top and finishes first; recursion makes the pile grow, and too many calls overflow it.',

  terms: [
    {
      term: 'stack',
      meaning: 'A pile of things where you can only add to the top and only take from the top, so the last thing added is the first taken away.',
    },
    {
      term: 'call stack',
      meaning: 'The stack JavaScript uses to keep track of the function calls that have started and not yet finished.',
    },
    {
      term: 'stack frame',
      meaning: 'The record of one call on the call stack: its arguments, its own variables, and the place to carry on from.',
    },
    {
      term: 'stack overflow',
      meaning: 'Running out of room on the call stack because too many calls are unfinished at once. JavaScript stops the program with an error.',
    },
  ],

  intro: [
    'The first lesson of this topic said that a call waits for the call it makes, and that JavaScript keeps a small record for every call that has not finished. This lesson opens up that record keeping. It explains the order things are printed in, how a returned value finds its way back to the right place, why recursion costs memory, and what the RangeError really means.',
    'None of this is special to recursion. Every function call you have ever made used the same machinery; recursion just uses a lot of it at once, which is what makes it worth seeing.',
  ],

  why: [
    'When a function calls another function, the first one is paused in the middle of a line. Later it must carry on from exactly that point, with its own variables exactly as they were. With recursion there may be dozens of paused calls of the same function, each with a different value in the same variable name. Something must remember all of them, in the right order.',
    'Knowing how that works lets you predict what recursive code prints, work out how much memory it needs, read the list of calls in an error message, and recognise the error you get when there are too many calls.',
  ],

  analogy: [
    'You are tidying your room when you notice a broken lamp. You stop, write "tidying: got as far as the desk" on a sticky note, and put it on your desk. While fixing the lamp you find you need a screwdriver, so you write "lamp: needs the small screw" on another note and put it on top of the first. You go to look for the screwdriver.',
    'When you find it, you take the note on top of the pile, the lamp note, and carry on exactly where it says. When the lamp is fixed, you throw that note away, and the note now on top says where you were with the tidying.',
    'You only ever read the note on top. The last note you wrote is always the first one you finish. That pile of notes is how JavaScript keeps track of its calls.',
  ],

  beginner: [
    'A **stack** is a pile where you can only put things on top and only take things from the top, like a pile of plates or your pile of sticky notes. The last thing put on is always the first thing taken off.',
    'JavaScript keeps a stack of the calls that have started and not finished, called the **call stack**. Each entry on it is a **stack frame**: the record of one call, holding its arguments, its own variables, and the place in the code to carry on from when it is the top frame again.',
    'Here is what happens to the call stack during `factorial(3)`, which works out 3 × 2 × 1.',
    {
      type: 'code',
      code: {
        javascript: `function factorial(n) {
  if (n <= 1) {
    return 1
  }
  const smaller = factorial(n - 1)
  return n * smaller
}

console.log(factorial(3))
`,
      },
      caption: 'Prints 6.',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        'The program calls `factorial(3)`. A frame with n = 3 goes on the stack. It reaches line 5 and calls `factorial(2)`.',
        'A frame with n = 2 goes on top. It reaches line 5 and calls `factorial(1)`. The frame for n = 3 is still there, waiting.',
        'A frame with n = 1 goes on top. Three frames, three different values of n. This is the base case: it returns 1, and its frame is taken off.',
        'The frame for n = 2 is on top again. It carries on from line 5: smaller is 1, so it returns 2 × 1 = 2, and its frame is taken off.',
        'The frame for n = 3 carries on: smaller is 2, it returns 3 × 2 = 6, and its frame is taken off. The program prints 6.',
      ],
    },
    'Each frame has its own `n` and its own `smaller`. They are never mixed up, because only the frame on top is running, and each frame remembers exactly where it was.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the notes',
      text: 'Each frame is one sticky note: which call it is, what its variables hold, and which line to carry on from. A recursive call writes a new note and puts it on top. A return throws the top note away and carries on with the one under it.',
    },
  ],

  technical: [
    'Every call adds a frame, not just recursive ones. When the program starts, its own code is at the bottom. Calling a function adds a frame on top; returning removes it and hands the returned value to the frame underneath, at the place where it was waiting. A recursive function simply adds many frames for the same function.',
    'The number of frames at the busiest moment is the depth of the recursion. For `factorial(n)` it is n frames; for adding up an array of n items by calling on the rest, n + 1. That is why a recursive function needs O(depth) memory even when it creates no arrays: each frame takes some room.',
    'The call stack is small compared with the computer’s memory. When there are too many frames, JavaScript stops the program: this is a **stack overflow**. Chrome and Node report it as `RangeError: Maximum call stack size exceeded`; other browsers word it differently. How many frames fit depends on the browser and on how much each frame holds, but it is usually some thousands, which is far fewer than the number of items in a large array.',
    {
      type: 'code',
      code: {
        javascript: `function depth(n) {
  if (n === 0) {
    return 0
  }
  return 1 + depth(n - 1)
}

try {
  depth(1000000)
} catch (error) {
  console.log(error.name)
}
`,
      },
      caption: 'Prints RangeError.',
    },
    'A million calls deep is far too many, so the call stack overflows. `try` and `catch` let the program carry on after the error so that its name can be printed; normally the program would simply stop. A function that adds up a million numbers with a loop has no such problem, because a loop stays inside one frame.',
    'When any error happens, the error message lists the frames that were on the call stack at that moment, the newest first. Reading that list tells you which call failed and the chain of calls that led to it. Browsers also show the call stack, frame by frame, in their developer tools while code is paused.',
  ],

  figures: [
    {
      figure: 'call-stack',
      caption:
        'The call stack during factorial(3), at its tallest. Three frames, each with its own n, the newest on top. Each return hands its value to the frame underneath: 1, then 2, then 6 to the program.',
    },
  ],

  walkthrough: {
    intro: 'factorial again, printing a line each time a frame goes on the call stack and each time one comes off, so the order can be seen.',
    code: {
      javascript: `function factorial(n) {
  console.log('start factorial(' + n + ')')
  if (n <= 1) {
    console.log('factorial(' + n + ') returns 1')
    return 1
  }
  const result = n * factorial(n - 1)
  console.log('factorial(' + n + ') returns ' + result)
  return result
}

console.log(factorial(3))
`,
    },
    steps: [
      { lines: [12], text: 'The program calls factorial(3). A frame with n = 3 goes on the call stack.' },
      { lines: [1, 2], text: 'The new frame prints that it has started.' },
      { lines: [3], text: 'n is 3, not 1 or less, so the base case is skipped.' },
      { lines: [7], text: 'To work out 3 × factorial(2), it calls factorial(2) and waits on line 7. A second frame goes on top, prints its start, and calls factorial(1) the same way.' },
      { lines: [3, 5], text: 'In the third frame n is 1: the base case. It prints that it returns 1, and returns. Its frame comes off.' },
      { lines: [7, 9], text: 'The frame for n = 2 is on top again and carries on from line 7: result is 2 × 1 = 2. It prints that and returns 2.' },
      { lines: [7, 9], text: 'The frame for n = 3 carries on: result is 3 × 2 = 6. It prints that and returns 6. The call stack is back to just the program.' },
      { lines: [12], text: 'The program prints the 6 it got back.' },
    ],
    output: ['start factorial(3)', 'start factorial(2)', 'start factorial(1)', 'factorial(1) returns 1', 'factorial(2) returns 2', 'factorial(3) returns 6', '6'],
  },

  complexity: {
    time: {
      summary: 'factorial(n) makes n calls, each doing a fixed amount of work.',
      best: 'There is no lucky input: for a given n, every call down to 1 is made.',
      average: 'n calls, each a comparison and a multiplication.',
      worst: 'n calls: the work grows in step with n.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each call makes one recursive call with n − 1, until n is 1.',
        'So there are n calls for factorial(n), or 1 when n is 0 or 1.',
        'Each does one comparison and one multiplication: a fixed amount of work n times.',
      ],
    },
    space: {
      summary: 'At the deepest point the call stack holds n frames at once.',
      growth: 'linear',
      why: [
        'No frame can come off until the frame above it has returned.',
        'So when the base case runs, all n frames are on the call stack together.',
        'Each frame holds its own n and smaller, so the memory grows in step with n. A loop working out the same product needs one frame.',
      ],
    },
  },

  prosCons: {
    pros: [
      'JavaScript keeps track of every waiting call for you, with its variables and the line to carry on from.',
      'Each call has its own frame, so calls of the same function never mix up their variables.',
      'Returned values are handed back to exactly the call that is waiting for them.',
      'Error messages list the frames, which shows the chain of calls that led to a problem.',
    ],
    cons: [
      'The call stack is small, so very deep recursion overflows it and stops the program.',
      'Every frame takes memory, so recursion uses O(depth) memory even without making any arrays.',
      'How deep you can go depends on the browser, so code that works in one place can fail in another.',
    ],
  },

  mistakes: [
    {
      title: 'Thinking the calls share their variables',
      text: 'Each frame has its own copy of the parameters and of every variable declared inside the function. Changing `n` in one call never changes `n` in the call that is waiting below it.',
    },
    {
      title: 'Recursion on very big inputs',
      text: 'A recursive function that makes one call per item works on ten items and fails on a million, because the call stack overflows. For long arrays, use a loop, or a recursive method whose depth grows much more slowly, such as halving.',
      wrong: {
        javascript: `function total(numbers, index) {
  if (index === numbers.length) {
    return 0
  }
  return numbers[index] + total(numbers, index + 1)
}

const many = new Array(1000000).fill(1)
console.log(total(many, 0))
`,
      },
      right: {
        javascript: `const many = new Array(1000000).fill(1)
let total = 0
for (const number of many) {
  total = total + number
}
console.log(total)
`,
      },
    },
    {
      title: 'Expecting the first call to finish first',
      text: 'The first call made is at the bottom of the call stack, so it is the last to finish. Anything a recursive function does after its recursive call happens in the opposite order to the calls.',
    },
  ],

  applications: [
    {
      title: 'Error messages',
      text: 'When a program fails, the message lists the frames on the call stack at that moment, newest first. Programmers read it to find which call went wrong and how the program got there.',
    },
    {
      title: 'The debugger in your browser',
      text: 'Browsers have developer tools that can pause code on a line. While paused, they show the call stack frame by frame, and let you look at the variables of any frame.',
    },
    {
      title: 'Every program you have written',
      text: 'Each time code calls a function, even console.log, a frame goes on the call stack and comes off when it returns. Recursion uses the same mechanism, many times over.',
    },
  ],

  interview: [
    {
      id: 'the-call-stack-what',
      level: 'beginner',
      type: 'concept',
      question: 'What is the call stack, and what is kept in each stack frame?',
      expects:
        'The call stack is the stack of calls that have started and not finished. Each frame holds the call’s arguments, its local variables and the point to resume from. Calling pushes a frame; returning pops it and passes the value to the frame below. The newest call is always the one running.',
      approach: 'Describe one call, then what changes when it calls another function and when that function returns.',
      steps: [
        'A stack is a pile where you add and remove only at the top.',
        'Every call adds a frame with its arguments, local variables and where to carry on.',
        'Only the top frame runs; the frames below are waiting.',
        'A return removes the top frame and hands its value to the frame that is now on top.',
      ],
      why: 'Calls finish in the opposite order to the one they started in, which is exactly what a stack gives.',
      alternatives: [],
      hints: ['What does a paused call need to remember?', 'Which call finishes first: the first one made or the last?'],
      followUps: ['What is a stack overflow?', 'Does a loop add frames?'],
    },
    {
      id: 'the-call-stack-depth',
      level: 'intermediate',
      type: 'trace',
      question: 'What is on the call stack at the deepest point of this program, and what does it print?',
      snippet: {
        javascript: `function sum(n) {
  if (n === 0) {
    return 0
  }
  return n + sum(n - 1)
}

console.log(sum(4))
`,
      },
      expects:
        'At the deepest point there are five frames above the program: sum(4), sum(3), sum(2), sum(1) and sum(0) on top. sum(0) returns 0, then each frame adds its n on the way back: 1, 3, 6, 10. It prints 10.',
      approach: 'List the frames as they go on, then follow the returns as they come off.',
      steps: [
        'sum(4) calls sum(3), which calls sum(2), sum(1) and finally sum(0).',
        'With sum(0) on top, five frames are waiting or running.',
        'sum(0) returns 0; sum(1) returns 1; sum(2) returns 3; sum(3) returns 6; sum(4) returns 10.',
        'The program prints 10.',
      ],
      why: 'Each frame waits for the one above it, so the stack is tallest when the base case runs, and the values are added on the way back down.',
      alternatives: [],
      hints: ['How many calls are made before one returns?', 'Which frame returns first?'],
      followUps: ['How many frames would sum(100000) need?', 'How could you add 1 to n without recursion?'],
    },
    {
      id: 'the-call-stack-overflow',
      level: 'intermediate',
      type: 'concept',
      question: 'What causes a stack overflow, and how would you fix a recursive function that overflows on large inputs?',
      expects:
        'Too many unfinished calls at once: a missing or unreachable base case, or a correct function whose depth grows with a large input. Fix the base case if the calls never stop; otherwise reduce the depth, for example by halving instead of stepping by one, or rewrite it with a loop.',
      approach: 'Separate the two causes: calls that never stop, and calls that stop but go too deep.',
      steps: [
        'Every unfinished call keeps a frame on a call stack of limited size.',
        'If the base case is missing or stepped over, the calls never stop: fix the base case.',
        'If the function is correct but makes one call per item, large inputs go too deep.',
        'Use a loop, or split the problem so the depth grows slowly, such as halving.',
      ],
      why: 'The size of the call stack is fixed by the browser, so the only fixes are fewer frames at once or no recursion.',
      alternatives: ['Keep your own array of work still to do instead of using calls; later lessons build exactly that.'],
      hints: ['What does each unfinished call cost?', 'Is the function wrong, or is the input just big?'],
      followUps: ['How deep does merge sort go for a million items?', 'Why does a loop never overflow the call stack?'],
    },
  ],

  exercises: [
    {
      id: 'the-call-stack-factorial',
      title: 'Factorial',
      level: 'beginner',
      kind: 'function',
      functionName: 'factorial',
      prompt: [
        'Write a recursive function `factorial(n)` that returns n × (n − 1) × ... × 1. By definition the factorial of 0 is 1.',
        'Then picture the call stack for `factorial(4)`: how many frames are on it at the deepest point?',
      ],
      examples: [
        { input: 'factorial(4)', output: '24' },
        { input: 'factorial(0)', output: '1' },
      ],
      constraints: ['n is a whole number from 0 to 15.', 'Use a recursive call.'],
      starter: {
        javascript: `function factorial(n) {
  return n
}
`,
      },
      tests: [
        { args: [4], returns: 24 },
        { args: [0], returns: 1 },
        { args: [1], returns: 1 },
        { args: [5], returns: 120 },
        { args: [10], returns: 3628800 },
        { args: [15], returns: 1307674368000 },
      ],
      hints: ['What is the base case? Two values of n have the answer 1.', 'factorial(4) is 4 × factorial(3).', 'Check n <= 1 first, then return n * factorial(n - 1).'],
      solutions: [
        {
          title: 'The definition, written as code',
          code: {
            javascript: `function factorial(n) {
  if (n <= 1) {
    return 1
  }
  return n * factorial(n - 1)
}
`,
          },
          explanation:
            'The base case covers 0 and 1, whose factorial is 1. Any bigger n is n times the factorial of n − 1, which a recursive call works out. For factorial(4) there are four frames at the deepest point: n = 4, 3, 2 and 1.',
          complexity: { time: 'O(n).', space: 'O(n) frames on the call stack.' },
        },
        {
          title: 'A loop, with one frame',
          code: {
            javascript: `function factorial(n) {
  let product = 1
  for (let factor = 2; factor <= n; factor++) {
    product = product * factor
  }
  return product
}
`,
          },
          explanation:
            'The same product built by a loop: it multiplies 2, 3, up to n into a running product. It does the same multiplications but uses only one frame, whatever n is.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'the-call-stack-nesting',
      title: 'How deep is it nested?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'nesting',
      prompt: [
        'An array can hold other arrays, which can hold arrays too. Write a recursive function `nesting(list)` that returns how many levels of square brackets deep the deepest item is.',
        '`[1, 2]` is 1 level deep. `[1, [2, 3]]` is 2. `[1, [2, [3]]]` is 3. An empty array `[]` is 1. `Array.isArray(value)` is true when value is an array.',
      ],
      examples: [
        { input: 'nesting([1, [2, [3]]])', output: '3' },
        { input: 'nesting([[], [[]]])', output: '3', note: 'The deepest part is [[]] inside the outer array.' },
      ],
      constraints: ['The array and everything in it are numbers or arrays.', 'Use a recursive call for each array inside.'],
      starter: {
        javascript: `function nesting(list) {
  return 1
}
`,
      },
      tests: [
        { args: [[1, 2]], returns: 1 },
        { args: [[1, [2, 3]]], returns: 2 },
        { args: [[1, [2, [3]]]], returns: 3 },
        { args: [[]], returns: 1 },
        { args: [[[], [[]]]], returns: 3 },
        { args: [[[[[[5]]]]]], returns: 5 },
      ],
      hints: [
        'An array with no arrays inside is 1 level deep: that is the base case.',
        'For each item that is an array, ask nesting how deep it is.',
        'The answer is 1 plus the deepest of those, or 1 if there are none.',
      ],
      solutions: [
        {
          title: 'One level, plus the deepest array inside',
          code: {
            javascript: `function nesting(list) {
  let deepest = 0
  for (const item of list) {
    if (Array.isArray(item)) {
      deepest = Math.max(deepest, nesting(item))
    }
  }
  return 1 + deepest
}
`,
          },
          explanation:
            'Every array is one level, plus however deep its deepest inner array goes. An array with no arrays inside leaves deepest at 0 and returns 1: that is the base case, reached without a separate check. The call stack grows one frame for each level of brackets being looked into.',
          complexity: { time: 'O(n) for n items in all, at every level.', space: 'O(d) frames for d levels.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'factorial',
    input: { n: 4 },
    intro: 'factorial(4) with the call stack drawn as it changes. Watch a frame go on top for each call, and the values come back as the frames come off.',
  },

  experiment: {
    visualizer: 'factorial',
    intro: 'Choose n and run factorial again. Count the frames on the call stack at the deepest point, and follow each returned value.',
    tasks: [
      'With n = 4, how many frames are on the call stack at the deepest point? Predict the number for n = 7, then check.',
      'Find the step where factorial(1) returns. Which frame is on top straight afterwards, and what does it do with the 1?',
      'Use n = 0 and then n = 1. Why do both make only one call?',
      'Which frame is the first to be put on the call stack, and is it the first or the last to come off?',
    ],
  },

  quiz: [
    {
      id: 'the-call-stack-quiz-order',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function show(n) {
  console.log('in ' + n)
  if (n > 1) {
    show(n - 1)
  }
  console.log('out ' + n)
}

show(2)
`,
      },
      answer: ['in 2', 'in 1', 'out 1', 'out 2'],
      why: 'show(2) prints "in 2" and calls show(1). show(1) prints "in 1", does not call again, prints "out 1" and returns. Then show(2) carries on and prints "out 2".',
    },
    {
      id: 'the-call-stack-quiz-top',
      type: 'choice',
      question: 'During factorial(3), which frame is on top of the call stack when the base case runs?',
      options: [
        { text: 'The frame for factorial(1).', correct: true, why: 'It was the last call made, so it is on top, and it is the one running.' },
        { text: 'The frame for factorial(3).', why: 'factorial(3) was the first call, so its frame is at the bottom, waiting.' },
        { text: 'All three frames are on top together.', why: 'Only one frame can be on top: the newest. The others wait underneath.' },
        { text: 'There are no frames left by then.', why: 'All three are still there. None can come off until the base case returns.' },
      ],
    },
    {
      id: 'the-call-stack-quiz-stack',
      type: 'choice',
      question: 'Plates A, B and C are put on a pile in that order. Which comes off first?',
      options: [
        { text: 'C, the last one put on.', correct: true, why: 'A stack only gives access to the top, and the top is the last thing added.' },
        { text: 'A, the first one put on.', why: 'A is at the bottom. It comes off last.' },
        { text: 'B, the one in the middle.', why: 'The middle is not reachable until C has been taken off.' },
      ],
    },
    {
      id: 'the-call-stack-quiz-frames',
      type: 'blank',
      question: 'This program counts the frames of a recursive function as they go on. Fill in the gap so that it prints the deepest number of frames, 5.',
      code: {
        javascript: `let deepest = 0

function down(n, frames) {
  deepest = Math.max(deepest, frames)
  if (n === 0) {
    return
  }
  down(n - 1, ___)
}

down(4, 1)
console.log(deepest)
`,
      },
      answers: ['frames + 1', 'frames+1', '1 + frames'],
      prints: ['5'],
      why: 'Each call puts one more frame on the call stack, so the count passed on must be one more. down(4) to down(0) is five calls, five frames.',
    },
    {
      id: 'the-call-stack-quiz-bug',
      type: 'bug',
      question: 'This should print 15, the total of 1 to 5. It prints something else. Which line is wrong?',
      code: {
        javascript: `function sumTo(n) {
  if (n === 0) {
    return 0
  }
  const rest = sumTo(n - 1)
  return rest
}

console.log(sumTo(5))
`,
      },
      line: 6,
      fixed: {
        javascript: `function sumTo(n) {
  if (n === 0) {
    return 0
  }
  const rest = sumTo(n - 1)
  return n + rest
}

console.log(sumTo(5))
`,
      },
      fixedPrints: ['15'],
      why: 'Every frame hands back the value from the frame above without adding its own n, so the 0 from the base case comes all the way down unchanged. Each frame must add its n before returning.',
    },
    {
      id: 'the-call-stack-quiz-sequence',
      type: 'order',
      question: 'factorial(2) is called. Put the changes to the call stack in order.',
      steps: [
        'A frame for factorial(2) goes on the call stack.',
        'factorial(2) calls factorial(1): a frame for it goes on top.',
        'factorial(1) returns 1 and its frame comes off.',
        'factorial(2) multiplies 2 × 1, returns 2, and its frame comes off.',
      ],
      why: 'Frames go on in the order the calls are made and come off in the opposite order, newest first.',
    },
  ],

  takeaways: [
    'A stack is a pile used only from the top: the last thing put on is the first taken off.',
    'The call stack holds a stack frame for every unfinished call: its arguments, its variables and where to carry on.',
    'Only the top frame runs; a return takes it off and hands the value to the frame underneath.',
    'Recursion needs memory in proportion to its depth, because all the waiting frames stay on the call stack.',
    'Too many frames at once is a stack overflow, which stops the program with an error such as RangeError.',
  ],

  related: [
    { lesson: 'base-case-and-recursive-case', why: 'The base case is what stops the call stack from growing for ever.' },
    { lesson: 'space-complexity', why: 'Counting memory, which for recursion includes the frames.' },
    { lesson: 'functions', why: 'Calls and return values, which the call stack keeps track of.' },
    { module: 'stacks-and-queues', why: 'Stacks as a tool you build and use yourself.' },
  ],
}
