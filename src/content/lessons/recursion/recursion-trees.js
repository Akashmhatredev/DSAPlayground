// Lesson 4 of "Recursion". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'recursion-trees',
  module: 'recursion',
  title: 'Recursion trees: when one call makes two',
  summary:
    'When a call makes more than one recursive call, the calls branch into a recursion tree, which shows how many calls there are and how often the same call is made again.',

  terms: [
    {
      term: 'tree',
      meaning: 'A shape that starts from one item at the top and branches downwards, each item joined to the items that came from it.',
    },
    {
      term: 'recursion tree',
      meaning: 'A drawing of every call a recursive function makes, each call joined to the call that made it.',
    },
  ],

  intro: [
    'Every recursive function so far made at most one recursive call each time it ran: countDown called countDown once, factorial called factorial once. Its calls formed a single line, one under another, and the call stack showed all of them.',
    'Many recursive functions make two calls, or more. Then the calls branch, and the call stack only ever shows one branch at a time. This lesson draws all the calls at once, so you can count them, see why some recursive functions are fast and others hopelessly slow, and spot work that is being done twice.',
  ],

  why: [
    'The cost of a recursive function is the number of calls it makes times the work in each. When each call makes one call, that number is easy to see. When each call makes two, it can grow alarmingly fast, and the code gives no hint: a five-line function can need millions of calls for a small input.',
    'Drawing the calls answers two questions at once. How many calls are made, which tells you the time. And how deep the drawing goes, which tells you the memory, because the call stack only ever holds one path from the top to the bottom.',
  ],

  analogy: [
    'A teacher hands a big puzzle to two helpers and asks each to solve part of it. Each helper splits their part and hands the pieces to two more helpers, and so on, until the pieces are so small that a helper just answers. Nobody writes anything down or talks to anyone except the person who asked them.',
    'If you drew who asked whom, the drawing would branch like a family drawn downwards. And because nobody shares answers, two helpers in different parts of the drawing may be handed exactly the same small piece, and both work it out from scratch.',
    'That drawing is a recursion tree. Whether the pieces are all different, or the same pieces keep coming back, decides whether the method is quick or slow.',
  ],

  beginner: [
    'The Fibonacci numbers start 0, 1, and each one after that is the sum of the two before it: 0, 1, 1, 2, 3, 5, 8, 13, and so on. Written as a function, the definition calls itself twice:',
    {
      type: 'code',
      code: {
        javascript: `function fib(n) {
  if (n <= 1) {
    return n
  }
  return fib(n - 1) + fib(n - 2)
}

console.log(fib(4))
`,
      },
      caption: 'Prints 3.',
    },
    'There are two base cases, n = 0 and n = 1, both caught by `n <= 1`. Every other call makes two recursive calls, so the calls branch. A shape that starts from one item at the top and branches downwards is called a **tree**. A drawing of all the calls a recursive function makes, each joined to the call that made it, is a **recursion tree**.',
    'Draw the recursion tree of `fib(4)` and you find 9 calls. `fib(4)` calls `fib(3)` and `fib(2)`. `fib(3)` calls `fib(2)` and `fib(1)`. Each `fib(2)` calls `fib(1)` and `fib(0)`. The calls at the bottom, where the tree stops branching, are the base cases.',
    'Look closely and `fib(2)` appears twice, `fib(1)` three times and `fib(0)` twice. There are only 5 different calls, fib(0) to fib(4), but 9 calls are made: 4 of them repeat work that has already been done somewhere else in the tree.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the helpers',
      text: 'Each box in the tree is one helper. The second fib(2) is a helper solving exactly the piece another helper already solved, because nobody wrote the answer down.',
    },
  ],

  technical: [
    'The number of calls is the number of boxes in the tree. For fib it grows very fast: each call makes two, but one of them is only one step smaller and the other two steps smaller, so the number of calls grows by about 1.6 times for each step up in n. That is exponential time.',
    {
      type: 'table',
      head: ['n', 'fib(n)', 'Calls made by fib(n)'],
      rows: [
        ['5', '5', '15'],
        ['10', '55', '177'],
        ['20', '6,765', '21,891'],
        ['30', '832,040', '2,692,537'],
      ],
      caption: 'Counted by running the function with a counter; the calls are always 2 × fib(n + 1) − 1',
    },
    'The depth of the tree is a different number: the longest path from the top to a base case. For fib(n) it is n, following n, n − 1, n − 2, down to 1. That is how many frames the call stack holds at most, because the call stack only ever holds the path from the top call to the one running. So fib needs exponential time but only linear memory.',
    'Merge sort draws a very different tree. Each call makes two calls, each on half the array, so the tree is only about log₂ n levels deep, and the calls on one level share out the n items between them without overlapping. Nothing is ever worked out twice: about n work per level, log₂ n levels, n log n in all.',
    'The repeated calls in fib are the whole problem. fib(30) makes nearly 2.7 million calls for only 31 different values. A loop that keeps the last two numbers finds fib(30) in 30 steps, and a later topic in this course shows how to keep the answers of recursive calls so that no call is ever made twice.',
  ],

  figures: [
    {
      figure: 'fib-tree',
      caption:
        'The recursion tree of fib(4). Each call is joined to the call that made it. The shaded boxes repeat calls made earlier: only 5 different calls, but 9 calls in all.',
    },
  ],

  walkthrough: {
    intro: 'Counting the calls fib makes, with a counter that every call adds one to.',
    code: {
      javascript: `let calls = 0

function fib(n) {
  calls = calls + 1
  if (n <= 1) {
    return n
  }
  return fib(n - 1) + fib(n - 2)
}

console.log(fib(5))
console.log(calls)
`,
    },
    steps: [
      { lines: [1], text: 'A counter outside the function, shared by every call, starts at 0.' },
      { lines: [11], text: 'The program calls fib(5).' },
      { lines: [3, 4], text: 'Every call, whatever its n, first adds 1 to the counter. So the counter ends up as the number of boxes in the recursion tree.' },
      { lines: [5, 7], text: 'Calls with n of 0 or 1 are base cases: they return n and make no more calls.' },
      { lines: [8], text: 'Every other call makes two calls, fib(n − 1) first, then fib(n − 2), and returns their sum. fib(5) waits for fib(4), which waits for fib(3), and so on down the left side of the tree.' },
      { lines: [8], text: 'The answers come back up and are added: fib(2) is 1, fib(3) is 2, fib(4) is 3, fib(5) is 5.' },
      { lines: [11], text: 'The program prints fib(5), which is 5.' },
      { lines: [12], text: 'The counter says 15 calls were made to find it, although only six different values, fib(0) to fib(5), exist.' },
    ],
    output: ['5', '15'],
  },

  complexity: {
    time: {
      summary: 'The calls of fib grow by about 1.6 times for each step up in n: exponential.',
      best: 'There is no lucky input: for a given n, every call in the tree is made.',
      average: 'About 1.6 to the power n calls, 2 × fib(n + 1) − 1 exactly.',
      worst: 'The same: the tree for n is always the same tree.',
      growth: { best: 'exponential', average: 'exponential', worst: 'exponential' },
      why: [
        'Each call that is not a base case makes two calls, one on n − 1 and one on n − 2.',
        'So the number of calls for n is the number for n − 1 plus the number for n − 2, plus one: it grows like the Fibonacci numbers themselves.',
        'Each call does a fixed amount of work of its own, so the time grows with the number of calls.',
      ],
    },
    space: {
      summary: 'The call stack holds one path of the tree at a time, at most n frames.',
      growth: 'linear',
      why: [
        'A call’s second recursive call starts only after its first one has completely finished, so only one branch is on the call stack at a time.',
        'The longest path goes n, n − 1, ..., 1, so at most n frames are open at once.',
        'That is why the memory is only linear while the time is exponential.',
      ],
    },
  },

  prosCons: {
    pros: [
      'A recursion tree turns "how much work is this?" into counting boxes.',
      'It shows the depth too, which is the most frames the call stack will hold.',
      'It makes repeated calls visible, which is the first step to removing them.',
    ],
    cons: [
      'Recursion that branches can need exponentially many calls even when the code is tiny.',
      'Repeated calls waste work: fib(30) makes millions of calls for 31 different values.',
      'Trees for real inputs are too big to draw, so you count them with a formula or a counter instead.',
    ],
  },

  mistakes: [
    {
      title: 'Counting the depth instead of the calls',
      text: 'The call stack for fib(30) is only 30 frames deep, so it is tempting to think fib(30) is cheap. The depth is the memory; the time is the number of calls in the whole tree, which is millions.',
    },
    {
      title: 'Missing one of the base cases',
      text: 'fib calls itself with n − 2, so it can step from 2 straight to 0. With only `n === 1` as a base case, fib(2) calls fib(0), which calls fib(−1) and fib(−2), and the calls never stop. Catch both 0 and 1, which `n <= 1` does.',
      wrong: {
        javascript: `function fib(n) {
  if (n === 1) {
    return 1
  }
  return fib(n - 1) + fib(n - 2)
}

console.log(fib(4))
`,
      },
      right: {
        javascript: `function fib(n) {
  if (n <= 1) {
    return n
  }
  return fib(n - 1) + fib(n - 2)
}

console.log(fib(4))
`,
      },
    },
    {
      title: 'Using the branching version for big inputs',
      text: 'The branching fib is fine for fib(20) and painful for fib(40), which makes over 300 million calls. For large n, use a loop that keeps the last two numbers.',
      right: {
        javascript: `function fib(n) {
  let previous = 0
  let current = 1
  for (let step = 0; step < n; step++) {
    const next = previous + current
    previous = current
    current = next
  }
  return previous
}

console.log(fib(40))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Judging a recursive method',
      text: 'Before running a recursive function on a big input, programmers sketch its recursion tree to see how many calls it will make and whether any repeat. That tells them whether it will finish in time.',
    },
    {
      title: 'Merge sort and quick sort',
      text: 'The splitting in both sorts is a recursion tree. Its depth, about log₂ n levels when the splits are even, is why they are fast; quick sort’s worst case is a tree that is n levels deep.',
    },
    {
      title: 'Games',
      text: 'A program playing a board game looks ahead: each possible move leads to several possible replies, each of those to several more. The moves it considers form a tree, which grows so fast that it can only look a few moves ahead.',
    },
  ],

  interview: [
    {
      id: 'recursion-trees-slow-fib',
      level: 'intermediate',
      type: 'concept',
      question: 'Why is the simple recursive Fibonacci function so slow, and how much memory does it use?',
      expects:
        'Each call makes two calls, so the recursion tree has about 1.6ⁿ calls: exponential time. Most of them repeat calls already made, since there are only n + 1 different values. The memory is only O(n), because the call stack holds one path of the tree, at most n frames.',
      approach: 'Draw the recursion tree for a small n, count the calls, and notice which ones repeat.',
      steps: [
        'Each call to fib(n) with n above 1 calls fib(n − 1) and fib(n − 2).',
        'The calls branch into a tree whose size grows like the Fibonacci numbers themselves, about 1.6 times per step: exponential.',
        'Only fib(0) to fib(n) are different calls, so almost all the calls are repeats.',
        'The call stack holds one root-to-bottom path at a time, n frames at most: O(n) memory.',
      ],
      why: 'The time is the size of the whole tree, the memory is its depth, and the two grow very differently.',
      alternatives: ['A loop keeping the last two values: O(n) time, O(1) memory.'],
      hints: ['Draw the calls for fib(4).', 'How many different values of n are there?'],
      followUps: ['How would you avoid making the same call twice?', 'What is the depth of the tree for fib(n)?'],
    },
    {
      id: 'recursion-trees-loop-fib',
      level: 'beginner',
      type: 'coding',
      question: 'Write a function that returns the nth Fibonacci number in time that grows in step with n. Write it as `fib(n)`, where fib(0) is 0 and fib(1) is 1.',
      expects:
        'A loop keeping the previous two numbers, moving them forward n times. O(n) time and O(1) memory. Handle 0 and 1 correctly.',
      approach: 'Each number needs only the two before it, so keep just those two and slide them forward.',
      steps: [
        'Start with previous = 0 and current = 1: fib(0) and fib(1).',
        'Repeat n times: the next number is previous + current; move both forward.',
        'After n moves, previous holds fib(n).',
      ],
      code: {
        javascript: `function fib(n) {
  let previous = 0
  let current = 1
  for (let step = 0; step < n; step++) {
    const next = previous + current
    previous = current
    current = next
  }
  return previous
}

console.log(fib(10))
`,
      },
      why: 'Each Fibonacci number is computed exactly once, from the two before it, so n steps are enough.',
      complexity: { time: 'O(n).', space: 'O(1).' },
      alternatives: ['A recursive function that passes the last two values along: also n calls, but n frames of memory.'],
      hints: ['Which earlier numbers does fib(n) need?', 'Can you keep just those two?'],
      run: {
        kind: 'function',
        functionName: 'fib',
        starter: {
          javascript: `function fib(n) {
  // Return the nth Fibonacci number: fib(0) is 0, fib(1) is 1, and each next one adds the two before it.
  return n
}
`,
        },
        tests: [
          { args: [0], returns: 0 },
          { args: [1], returns: 1 },
          { args: [2], returns: 1 },
          { args: [10], returns: 55 },
          { args: [50], returns: 12586269025 },
        ],
      },
      followUps: ['What happens to the numbers for large n in JavaScript?', 'Could you keep the answers of the recursive version instead?'],
    },
    {
      id: 'recursion-trees-count',
      level: 'intermediate',
      type: 'output',
      question: 'How many times is the function called in total, and what does this print?',
      snippet: {
        javascript: `let calls = 0

function split(n) {
  calls = calls + 1
  if (n <= 1) {
    return 1
  }
  return split(n - 1) + split(n - 1)
}

console.log(split(4))
console.log(calls)
`,
      },
      expects:
        'Each call with n above 1 makes two calls on n − 1, so the tree doubles at every level: 1 + 2 + 4 + 8 = 15 calls for split(4). There are 8 calls at the bottom, each returning 1, so it prints 8, then 15.',
      approach: 'Draw the tree level by level and count the boxes on each level.',
      steps: [
        'split(4) makes 2 calls of split(3).',
        'Each of those makes 2 calls of split(2): 4 calls.',
        'Each of those makes 2 calls of split(1): 8 calls, all base cases returning 1.',
        'The returns add up 8 ones: it prints 8. The calls are 1 + 2 + 4 + 8 = 15: it prints 15.',
      ],
      why: 'Both recursive calls are on n − 1, so the tree is complete: level k has 2 to the power k calls.',
      alternatives: [],
      hints: ['How many calls are on each level of the tree?', 'What does each bottom call return?'],
      followUps: ['How many calls would split(10) make?', 'How could split(n) be answered with one call per level?'],
    },
  ],

  exercises: [
    {
      id: 'recursion-trees-count-calls',
      title: 'Count the calls without making them',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countCalls',
      prompt: [
        'The fib function from the lesson makes 1 call for n = 0 or n = 1. For any bigger n it makes 1 call itself, plus all the calls of fib(n − 1), plus all the calls of fib(n − 2).',
        'Write a recursive function `countCalls(n)` that returns how many calls fib(n) makes, using that rule.',
      ],
      examples: [
        { input: 'countCalls(4)', output: '9', note: 'The nine boxes in the recursion tree of fib(4).' },
        { input: 'countCalls(1)', output: '1' },
      ],
      constraints: ['n is a whole number from 0 to 20.'],
      starter: {
        javascript: `function countCalls(n) {
  return n
}
`,
      },
      tests: [
        { args: [0], returns: 1 },
        { args: [1], returns: 1 },
        { args: [2], returns: 3 },
        { args: [4], returns: 9 },
        { args: [5], returns: 15 },
        { args: [10], returns: 177 },
        { args: [20], returns: 21891 },
      ],
      hints: ['The base cases are the same as fib’s.', 'For bigger n: 1 + countCalls(n - 1) + countCalls(n - 2).'],
      solutions: [
        {
          title: 'The same tree, counting instead of adding numbers',
          code: {
            javascript: `function countCalls(n) {
  if (n <= 1) {
    return 1
  }
  return 1 + countCalls(n - 1) + countCalls(n - 2)
}
`,
          },
          explanation:
            'countCalls has exactly the same recursion tree as fib, so it is slow for the same reason. A call that is a base case counts itself only; any other call counts itself and every call in its two branches.',
          complexity: { time: 'O(1.6ⁿ): it makes as many calls as fib does.', space: 'O(n).' },
        },
        {
          title: 'A loop, using the rule upwards',
          code: {
            javascript: `function countCalls(n) {
  let before = 1
  let last = 1
  for (let k = 2; k <= n; k++) {
    const now = 1 + last + before
    before = last
    last = now
  }
  return last
}
`,
          },
          explanation:
            'The count for each n needs only the counts for the two numbers below it, so a loop can work upwards from the base cases, keeping the last two counts, and work each one out once.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'recursion-trees-tribonacci',
      title: 'Three branches: tribonacci',
      level: 'intermediate',
      kind: 'function',
      functionName: 'trib',
      prompt: [
        'The tribonacci numbers start 0, 0, 1, and each one after that is the sum of the three before it: 0, 0, 1, 1, 2, 4, 7, 13, 24.',
        'Write a recursive function `trib(n)` that returns the nth tribonacci number, counting from 0. Each call that is not a base case makes three recursive calls.',
      ],
      examples: [
        { input: 'trib(6)', output: '7' },
        { input: 'trib(2)', output: '1' },
      ],
      constraints: ['n is a whole number from 0 to 15.'],
      starter: {
        javascript: `function trib(n) {
  return trib(n - 1) + trib(n - 2)
}
`,
      },
      tests: [
        { args: [0], returns: 0 },
        { args: [1], returns: 0 },
        { args: [2], returns: 1 },
        { args: [3], returns: 1 },
        { args: [6], returns: 7 },
        { args: [8], returns: 24 },
        { args: [15], returns: 1705 },
      ],
      hints: ['There are three base cases: 0, 1 and 2.', 'trib(n) is trib(n - 1) + trib(n - 2) + trib(n - 3).'],
      solutions: [
        {
          title: 'Three base cases, three branches',
          code: {
            javascript: `function trib(n) {
  if (n <= 1) {
    return 0
  }
  if (n === 2) {
    return 1
  }
  return trib(n - 1) + trib(n - 2) + trib(n - 3)
}
`,
          },
          explanation:
            'Each call steps down by up to 3, so the base cases must cover 0, 1 and 2: from 3 the calls go to 2, 1 and 0. Every bigger call branches three ways, so the tree grows even faster than fib’s, by about 1.8 times per step.',
          complexity: { time: 'O(1.8ⁿ).', space: 'O(n).' },
        },
        {
          title: 'Keep the last three',
          code: {
            javascript: `function trib(n) {
  let [a, b, c] = [0, 0, 1]
  for (let step = 0; step < n; step++) {
    ;[a, b, c] = [b, c, a + b + c]
  }
  return a
}
`,
          },
          explanation:
            'As with fib, each number needs only the three before it, so a loop that slides three variables forward finds the answer in n steps without repeating anything.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'fibonacci',
    input: { n: 4 },
    intro: 'fib(4), with its recursion tree growing as the calls are made. Watch for the boxes marked "again": the same work, done twice.',
  },

  experiment: {
    visualizer: 'fibonacci',
    intro: 'Choose n and run fib again. The tree is laid out from the start, so each call appears in its place as it is made.',
    tasks: [
      'Predict how many calls fib(5) makes, then check the count at the end of the run. Then try fib(6).',
      'With fib(6), how many calls repeat a call made before? How many different calls are there?',
      'What is the most calls on the call stack at once for fib(6)? Compare it with the number of calls in the tree.',
      'Use fib(1) and fib(2). Which calls are base cases, and why does fib(2) make three calls?',
    ],
  },

  quiz: [
    {
      id: 'recursion-trees-quiz-fib',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function fib(n) {
  if (n <= 1) {
    return n
  }
  return fib(n - 1) + fib(n - 2)
}

console.log(fib(6))
`,
      },
      answer: ['8'],
      why: 'The Fibonacci numbers go 0, 1, 1, 2, 3, 5, 8: fib(6) is the seventh of them, counting from fib(0).',
    },
    {
      id: 'recursion-trees-quiz-repeats',
      type: 'choice',
      question: 'In the recursion tree of fib(4), how many times is fib(2) called?',
      options: [
        { text: 'Twice.', correct: true, why: 'Once by fib(3) and once by fib(4) itself. The second time repeats all the work of the first.' },
        { text: 'Once.', why: 'There is only one different call fib(2), but it is made twice: from fib(3) and from fib(4).' },
        { text: 'Three times.', why: 'That is how often fib(1) is called.' },
        { text: 'Four times.', why: 'Count the boxes labelled fib(2) in the tree: there are two.' },
      ],
    },
    {
      id: 'recursion-trees-quiz-depth',
      type: 'choice',
      question: 'fib(5) makes 15 calls. What is the most frames on the call stack at the same time?',
      options: [
        { text: '5', correct: true, why: 'The longest path goes fib(5), fib(4), fib(3), fib(2), fib(1): five frames. Only one path is on the call stack at a time.' },
        { text: '15', why: 'That is every call in the tree, but most of them have finished before others start.' },
        { text: '2', why: 'Each call makes two calls, but not at the same time: the second starts after the first has finished.' },
        { text: '1', why: 'Every waiting call keeps its frame, so the frames pile up along a path.' },
      ],
    },
    {
      id: 'recursion-trees-quiz-base',
      type: 'bug',
      question: 'This fib never finishes for fib(4): JavaScript stops it with an error. Which line is wrong?',
      code: {
        javascript: `function fib(n) {
  if (n === 1) {
    return n
  }
  return fib(n - 1) + fib(n - 2)
}

console.log(fib(4))
`,
      },
      line: 2,
      fixed: {
        javascript: `function fib(n) {
  if (n <= 1) {
    return n
  }
  return fib(n - 1) + fib(n - 2)
}

console.log(fib(4))
`,
      },
      fixedPrints: ['3'],
      why: 'fib(2) calls fib(0), and fib(0) is not caught by n === 1, so it calls fib(−1) and fib(−2), and the calls never end. Both 0 and 1 must be base cases.',
    },
    {
      id: 'recursion-trees-quiz-blank',
      type: 'blank',
      question: 'Fill in the gap so that this counts the calls of fib(4) and prints 9.',
      code: {
        javascript: `function countCalls(n) {
  if (n <= 1) {
    return 1
  }
  return ___ + countCalls(n - 1) + countCalls(n - 2)
}

console.log(countCalls(4))
`,
      },
      answers: ['1'],
      prints: ['9'],
      why: 'Each call counts itself, plus every call in its two branches. Without the 1, only the bottom of the tree would be counted.',
    },
    {
      id: 'recursion-trees-quiz-order',
      type: 'order',
      question: 'fib(3) is called. Put the calls in the order they are made.',
      steps: ['fib(3), from the program', 'fib(2), from fib(3)', 'fib(1), from fib(2)', 'fib(0), from fib(2)', 'fib(1), from fib(3)'],
      why: 'Each call makes its first call, fib(n − 1), and waits for its whole branch to finish before making its second, fib(n − 2). So the tree is explored left branch first, all the way down.',
    },
  ],

  takeaways: [
    'When a call makes more than one recursive call, the calls branch into a recursion tree.',
    'The number of boxes in the tree is the number of calls, which decides the time.',
    'The depth of the tree is the most frames on the call stack, which decides the memory.',
    'Simple recursive fib makes about 1.6ⁿ calls, mostly repeats of the n + 1 different calls.',
    'Merge sort’s tree splits into halves that never overlap, so nothing is repeated and it stays fast.',
  ],

  related: [
    { lesson: 'the-call-stack', why: 'The call stack holds one path of the recursion tree at a time.' },
    { lesson: 'common-growth-rates', why: 'Exponential growth, which branching recursion can reach.' },
    { lesson: 'merge-sort', why: 'A recursion tree with log₂ n levels and no repeated work.' },
    { module: 'dynamic-programming', why: 'How to keep the answers of recursive calls so that none is made twice.' },
  ],
}
