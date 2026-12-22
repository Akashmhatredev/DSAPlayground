// Lesson 5 of "Recursion". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'recursion-vs-loops',
  module: 'recursion',
  title: 'Recursion or a loop?',
  summary:
    'Anything recursion does, a loop can do too: a loop suits a simple repeat, recursion suits problems made of smaller copies of themselves, and halving the problem gives recursion its biggest wins.',

  terms: [
    {
      term: 'iterative',
      meaning: 'Solving a problem by repeating steps with a loop, instead of by making recursive calls.',
    },
    {
      term: 'repeated squaring',
      meaning: 'Working out a power by squaring the power for half the exponent, so that every step halves the work that is left.',
    },
  ],

  intro: [
    'You have now written the same things two ways. The total of 1 to n came from a loop in the first lessons of this course, and from a recursive function in this topic. factorial was a recursive function and, as one of its solutions, a loop. Both ways gave the same answers.',
    'So which should you use? This lesson compares them side by side on one job, working out a power such as 2 to the power 10. It shows what each one costs, how to turn one into the other, and the trick that makes the recursive version far faster than either simple one.',
  ],

  why: [
    'Choosing badly has real costs. A recursive function that makes one call per item fails with a stack overflow on a long array that a loop handles easily. A loop trying to walk through folders inside folders, or through every way of making a choice, ends up tangled in bookkeeping that recursion gives you for free.',
    'Knowing both, and knowing how to turn one into the other, lets you write each problem in the shape that fits it, and fix code that is correct but too deep or too slow.',
  ],

  analogy: [
    'You want to know how many steps there are on a long staircase, and you are standing at the top. One way is to walk down, counting as you go. You need nothing but your count, however long the staircase is.',
    'The other way is to ask the friend standing on the next step down: how many steps are below you? They ask the friend below them, and so on, until the friend on the bottom step says "none". Each friend adds one to the answer they get and passes it back up.',
    'Both give the same number. But the second way needs a friend standing on every step, all waiting for their answer at the same time. Walking and counting is a loop. The chain of friends is recursion, and the friends waiting are the frames on the call stack.',
  ],

  beginner: [
    'Here is 2 to the power 5 worked out both ways. The recursive version says: a power with exponent 0 is 1, and any other power is the base times the power with one less exponent.',
    {
      type: 'code',
      code: {
        javascript: `function powerByCalls(base, exponent) {
  if (exponent === 0) {
    return 1
  }
  return base * powerByCalls(base, exponent - 1)
}

function powerByLoop(base, exponent) {
  let result = 1
  for (let i = 0; i < exponent; i++) {
    result = result * base
  }
  return result
}

console.log(powerByCalls(2, 5))
console.log(powerByLoop(2, 5))
`,
      },
      caption: 'Prints 32, then 32.',
    },
    'The loop version is **iterative**: it repeats its steps with a loop instead of making recursive calls. Both do exactly 5 multiplications. The difference is memory: the recursive version has 6 calls waiting on the call stack at its deepest point, while the iterative version only ever has one call.',
    'Turning a recursive function like this into a loop follows a recipe. The base case becomes the starting value: `result` starts at 1, the answer for exponent 0. The recursive call that makes the problem one smaller becomes one turn of the loop. And the work each call did on the way back, multiplying by the base, becomes the loop body.',
    'Now the trick. 2 to the power 10 is 2 to the power 5, squared: 32 × 32 = 1,024. So instead of stepping the exponent down by one, a recursive function can halve it, square the answer, and multiply by one extra base when the exponent is odd. This is **repeated squaring**. It needs one call for each halving: 2 to the power 1,000 takes about 11 calls instead of 1,000.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the staircase',
      text: 'Repeated squaring is like asking a friend halfway down the stairs, instead of the next step down. Each friend asks someone halfway down what is left, so the chain of friends is short however tall the building is.',
    },
  ],

  technical: [
    'Every recursive function can be rewritten with loops, and every loop can be rewritten with recursion. The two are equally powerful. What differs is how natural the code is and what it costs.',
    {
      type: 'table',
      head: ['Way', 'Multiplications for exponent n', 'Most frames on the call stack'],
      rows: [
        ['Calling itself, exponent − 1', 'n', 'n + 1'],
        ['Iterative loop', 'n', '1'],
        ['Repeated squaring', 'about 2 × log₂ n at most', 'about log₂ n + 2'],
      ],
      caption: 'Three ways of working out a power, counted for exponent n',
    },
    'A function that makes one recursive call, with its work done on the way back, turns into a loop easily, as above. A function that makes two or more calls, such as merge sort or walking through folders, is different: when it finishes one branch it must remember where to go next in every branch above it. A loop can only do that by keeping its own list of work still to do, which is exactly what the call stack was doing for free. For those problems recursion is usually the clearer choice.',
    'Recursion in JavaScript always costs a frame per call. Some languages turn a recursive call that is the very last thing a function does into a jump, using no new frame; Chrome and Firefox do not do this, so in browsers deep recursion overflows. When the depth grows in step with the input, as it does for one call per item, prefer a loop for large inputs.',
    'Repeated squaring shows when recursion wins outright. Halving the exponent means about log₂ n calls, so both the time and the depth grow logarithmically. The same halving idea is behind binary search and merge sort: whenever a problem can be cut in half rather than shaved by one, recursion is short, fast and shallow.',
  ],

  figures: [
    {
      figure: 'loop-vs-calls',
      caption:
        'The call stack at its tallest while working out 2 to the power 8: one frame for the loop, nine for calling itself one step at a time, and five for repeated squaring, which halves the exponent with each call.',
    },
  ],

  walkthrough: {
    intro: 'A power by repeated squaring: halve the exponent, square the answer, and multiply once more when the exponent is odd.',
    code: {
      javascript: `function power(base, exponent) {
  if (exponent === 0) {
    return 1
  }
  const half = power(base, Math.floor(exponent / 2))
  if (exponent % 2 === 0) {
    return half * half
  }
  return half * half * base
}

console.log(power(2, 10))
console.log(power(3, 5))
`,
    },
    steps: [
      { lines: [12], text: 'The program asks for 2 to the power 10.' },
      { lines: [1, 4], text: 'The exponent is 10, not 0, so this is the recursive case.' },
      { lines: [5], text: 'Halve the exponent, rounding down: power(2, 10) calls power(2, 5). That calls power(2, 2), which calls power(2, 1), which calls power(2, 0).' },
      { lines: [2, 3], text: 'power(2, 0) is the base case: anything to the power 0 is 1.' },
      { lines: [5, 9], text: 'power(2, 1) gets half = 1. Its exponent is odd, so it returns 1 × 1 × 2 = 2. power(2, 2) gets 2 and, being even, returns 2 × 2 = 4.' },
      { lines: [9], text: 'power(2, 5) gets 4. 5 is odd, so it returns 4 × 4 × 2 = 32.' },
      { lines: [6, 7], text: 'power(2, 10) gets 32. 10 is even, so it returns 32 × 32 = 1024, which is printed. Five calls, instead of eleven.' },
      { lines: [13], text: 'The same for 3 to the power 5: 5 halves to 2, then 1, then 0, and the answers come back 3, 9, 243. It prints 243.' },
    ],
    output: ['1024', '243'],
  },

  complexity: {
    time: {
      summary: 'Repeated squaring halves the exponent with every call: about log₂ n calls.',
      best: 'An exponent that is a power of 2 needs one multiplication per call: about log₂ n.',
      average: 'About log₂ n calls, each with one or two multiplications.',
      worst: 'An exponent like 255, odd at every halving, needs two multiplications per call: still about 2 × log₂ n.',
      growth: { best: 'logarithmic', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'Each call halves the exponent, rounding down, until it reaches 0.',
        'Halving n until nothing is left takes about log₂ n + 1 steps.',
        'Each call does at most two multiplications, a fixed amount, so the total grows with log₂ n.',
      ],
    },
    space: {
      summary: 'One frame per halving: about log₂ n frames on the call stack.',
      growth: 'logarithmic',
      why: [
        'Each call waits for the call on half its exponent, so all of them are on the call stack together.',
        'There is one call per halving, so the depth is about log₂ n + 2.',
        'Even an exponent of a million needs only 21 frames, far from any stack overflow.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Recursion fits problems made of smaller copies of themselves, so the code mirrors the problem.',
      'For problems that branch, the call stack does the bookkeeping that a loop would have to do by hand.',
      'Halving the problem, as repeated squaring does, gives logarithmic time and logarithmic depth.',
      'An iterative loop needs no extra frames, so it cannot overflow the call stack.',
    ],
    cons: [
      'Recursion that steps down by one needs a frame per step, and overflows on large inputs.',
      'Each call costs a little more time than one turn of a loop.',
      'A loop that has to explore branches needs its own list of work to do, which is harder to write and read.',
    ],
  },

  mistakes: [
    {
      title: 'Working out the half twice',
      text: 'Writing `power(base, Math.floor(exponent / 2)) * power(base, Math.floor(exponent / 2))` gives the right answer but makes two calls per call, so the recursion tree doubles at every level and all the gain from halving is lost. Work out the half once, store it, and square it.',
      right: {
        javascript: `function power(base, exponent) {
  if (exponent === 0) {
    return 1
  }
  const half = power(base, Math.floor(exponent / 2))
  return exponent % 2 === 0 ? half * half : half * half * base
}

console.log(power(2, 20))
`,
      },
    },
    {
      title: 'Forgetting the odd exponents',
      text: 'Halving 5 and rounding down gives 2, and squaring 2 to the power 2 gives 2 to the power 4, not 5. When the exponent is odd, one more multiplication by the base is needed. Without it, every odd exponent comes out wrong.',
      wrong: {
        javascript: `function power(base, exponent) {
  if (exponent === 0) {
    return 1
  }
  const half = power(base, Math.floor(exponent / 2))
  return half * half
}

console.log(power(2, 5))
`,
      },
      right: {
        javascript: `function power(base, exponent) {
  if (exponent === 0) {
    return 1
  }
  const half = power(base, Math.floor(exponent / 2))
  if (exponent % 2 === 0) {
    return half * half
  }
  return half * half * base
}

console.log(power(2, 5))
`,
      },
    },
    {
      title: 'Recursion one step at a time on a long input',
      text: 'A recursive function that takes one item, or one step, per call is fine for ten and fails for a hundred thousand. If the depth grows in step with the input and the input can be large, write it as a loop.',
    },
  ],

  applications: [
    {
      title: 'Large powers in security',
      text: 'Some of the encryption that protects web connections works out powers of numbers hundreds of digits long, keeping only the remainders. It uses repeated squaring, because stepping the exponent down by one would never finish.',
    },
    {
      title: 'Walking through folders',
      text: 'Listing every file inside a folder is naturally recursive: each folder is handled the same way as the one that holds it. An iterative version has to keep its own list of folders still to visit.',
    },
    {
      title: 'Simple counting',
      text: 'Adding up a list, finding the largest item, counting matches: these are a single repeat over the items, and a loop is the natural and safe choice, with no frames piling up.',
    },
  ],

  interview: [
    {
      id: 'recursion-vs-loops-choose',
      level: 'intermediate',
      type: 'concept',
      question: 'When would you choose recursion over a loop, and when a loop over recursion?',
      expects:
        'Recursion when the problem is made of smaller copies of itself, especially when it branches (folders, trees of choices, divide and conquer), because the call stack does the bookkeeping. A loop for a simple repeat, and whenever the recursion depth would grow with a large input, because every call uses a frame and deep recursion overflows. They are equally powerful; the choice is about clarity and cost.',
      approach: 'Compare the shape of the problem and the depth the recursion would reach.',
      steps: [
        'Say that both are equally powerful: each can be rewritten as the other.',
        'Recursion fits branching or self-similar problems, where a loop would need its own list of work.',
        'A loop fits a single repeat, and avoids one frame per step.',
        'Check the depth: one call per item on a large input risks a stack overflow; halving does not.',
      ],
      why: 'The real differences are the bookkeeping recursion gives for free and the memory each frame costs.',
      alternatives: [],
      hints: ['What does the call stack keep track of for you?', 'How deep would the recursion go for a million items?'],
      followUps: ['How would you turn merge sort into a loop?', 'What does a stack overflow look like in JavaScript?'],
    },
    {
      id: 'recursion-vs-loops-convert',
      level: 'beginner',
      type: 'coding',
      question: 'This recursive function counts the digits of n. Rewrite it as a loop.',
      snippet: {
        javascript: `function countDigits(n) {
  if (n < 10) {
    return 1
  }
  return 1 + countDigits(Math.floor(n / 10))
}

console.log(countDigits(5072))
`,
      },
      expects:
        'The base case becomes the starting count and the stopping test; each recursive call becomes one turn of the loop that drops a digit and adds one to the count. O(d) time for d digits, O(1) memory.',
      approach: 'Follow the recipe: the base case is where the loop stops, the recursive call is one turn of the loop, the work on the way back goes into the loop body.',
      steps: [
        'Start the count at 1: every number has at least one digit, as in the base case.',
        'While n is 10 or more, drop its last digit and add one to the count, as the recursive case does.',
        'When n is below 10, the base case has been reached: return the count.',
      ],
      code: {
        javascript: `function countDigits(n) {
  let digits = 1
  while (n >= 10) {
    n = Math.floor(n / 10)
    digits = digits + 1
  }
  return digits
}

console.log(countDigits(5072))
`,
      },
      why: 'Each turn of the loop does what one recursive call did, and the loop stops exactly where the recursion reached its base case, so they give the same answer with one frame.',
      complexity: { time: 'O(d) for d digits.', space: 'O(1).' },
      alternatives: ['String(n).length gives the digits of a whole number of 0 or more directly.'],
      hints: ['What is the answer for a one-digit number?', 'What changes from one call to the next?'],
      run: {
        kind: 'function',
        functionName: 'countDigits',
        starter: {
          javascript: `function countDigits(n) {
  // Return how many digits n has, using a loop instead of a recursive call.
  let digits = 0
  return digits
}
`,
        },
        tests: [
          { args: [5072], returns: 4 },
          { args: [0], returns: 1 },
          { args: [9], returns: 1 },
          { args: [10], returns: 2 },
          { args: [1000000], returns: 7 },
        ],
      },
      followUps: ['Which version would you keep, and why?', 'How would you handle negative numbers?'],
    },
    {
      id: 'recursion-vs-loops-squaring',
      level: 'advanced',
      type: 'concept',
      question: 'Explain why repeated squaring works out base to the power n in O(log n) multiplications.',
      expects:
        'b to the n is (b to the n/2) squared when n is even, and that times b when n is odd. Each call halves n, so there are about log₂ n calls, each doing at most two multiplications. Working out the half once and reusing it is essential; calling it twice would double the calls at every level.',
      approach: 'Write the rule for even and odd exponents, then count how many times n can be halved.',
      steps: [
        'For even n: b to the n = (b to the n/2) × (b to the n/2).',
        'For odd n: b to the n = (b to the (n − 1)/2) squared × b.',
        'Each call halves the exponent, rounding down, until it reaches 0: about log₂ n calls.',
        'Each call does one or two multiplications, so the total is O(log n).',
      ],
      why: 'Halving the exponent shrinks the problem by a constant factor each time, which is what gives logarithmic growth.',
      alternatives: ['An iterative version reads the exponent’s binary digits from the lowest, squaring the base each time.'],
      hints: ['How is 2 to the 10 related to 2 to the 5?', 'How many times can you halve 1,000 before reaching 0?'],
      followUps: ['Why must the half be stored in a variable?', 'How many frames does it use?'],
    },
    {
      id: 'recursion-vs-loops-memory',
      level: 'intermediate',
      type: 'complexity',
      question: 'How do the time and the memory this function takes grow with n, the length of the array? How would a loop that does the same job compare?',
      snippet: {
        javascript: `function total(items, index) {
  if (index === items.length) {
    return 0
  }
  return items[index] + total(items, index + 1)
}

console.log(total([4, 1, 7], 0))
`,
      },
      expects:
        'Time grows in step with n: one call for each item, each doing a fixed amount of work. Memory grows in step with n too, because every call waits for the one after it, so n + 1 frames are on the call stack at the deepest point. A loop with a running total takes the same O(n) time with O(1) memory.',
      approach: 'Count the calls and the work in each one for the time. For the memory, ask how many calls are still unfinished at the deepest moment.',
      steps: [
        'Each call looks at one item and makes one more call, so there are n + 1 calls: O(n) time.',
        'No call can finish until the call after it has returned its total.',
        'So when index reaches the end, all n + 1 calls are on the call stack, each with its own frame: O(n) memory.',
        'A loop keeps one running total and one index whatever the length: O(n) time and O(1) memory.',
      ],
      why: 'The memory of a recursive function is set by the deepest the call stack gets. Here that is one frame for each item, so the memory grows with n even though nothing is copied.',
      complexity: { time: 'O(n): one call for each item.', space: 'O(n): n + 1 frames on the call stack at the deepest point.' },
      answer: { time: 'linear', space: 'linear' },
      alternatives: ['A loop with a running total does the same job in O(n) time and O(1) memory.'],
      hints: ['How many calls are made for an array of 3 items?', 'When the last call starts, how many calls are still waiting for an answer?'],
      followUps: ['What happens to this function for an array of a million items?', 'If each call passed items.slice(1) instead of an index, how would the time change?'],
    },
  ],

  exercises: [
    {
      id: 'recursion-vs-loops-fast-power',
      title: 'Power by repeated squaring',
      level: 'intermediate',
      kind: 'function',
      functionName: 'fastPower',
      prompt: [
        'Write a function `fastPower(base, exponent)` that returns base to the power exponent using repeated squaring: work out the power for half the exponent (rounded down) once, square it, and multiply by base once more if the exponent is odd.',
      ],
      examples: [
        { input: 'fastPower(2, 10)', output: '1024' },
        { input: 'fastPower(5, 0)', output: '1' },
        { input: 'fastPower(3, 5)', output: '243' },
      ],
      constraints: ['exponent is a whole number from 0 to 40.', 'Do not use `Math.pow` or the power operator.'],
      starter: {
        javascript: `function fastPower(base, exponent) {
  return base * exponent
}
`,
      },
      tests: [
        { args: [2, 10], returns: 1024 },
        { args: [5, 0], returns: 1 },
        { args: [3, 5], returns: 243 },
        { args: [7, 1], returns: 7 },
        { args: [2, 30], returns: 1073741824 },
        { args: [10, 6], returns: 1000000 },
        { args: [1, 40], returns: 1 },
      ],
      hints: [
        'The base case is exponent 0.',
        'const half = fastPower(base, Math.floor(exponent / 2))',
        'Return half * half for an even exponent, half * half * base for an odd one.',
      ],
      solutions: [
        {
          title: 'Halve, square, and fix up odd exponents',
          code: {
            javascript: `function fastPower(base, exponent) {
  if (exponent === 0) {
    return 1
  }
  const half = fastPower(base, Math.floor(exponent / 2))
  if (exponent % 2 === 0) {
    return half * half
  }
  return half * half * base
}
`,
          },
          explanation:
            'Every call halves the exponent, so the calls reach 0 after about log₂ n steps. Storing the half in a variable means it is worked out once; squaring it gives the even power, and one more multiplication by base gives the odd one.',
          complexity: { time: 'O(log n).', space: 'O(log n) frames.' },
        },
        {
          title: 'One step at a time, for comparison',
          code: {
            javascript: `function fastPower(base, exponent) {
  let result = 1
  for (let i = 0; i < exponent; i++) {
    result = result * base
  }
  return result
}
`,
          },
          explanation:
            'The simple iterative version gives the same answers with exponent multiplications instead of about 2 × log₂ exponent. For an exponent of 40 that is 40 multiplications against 8; for an exponent of a million, a million against at most 40.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'recursion-vs-loops-collatz',
      title: 'Steps to reach 1',
      level: 'beginner',
      kind: 'function',
      functionName: 'stepsToOne',
      prompt: [
        'Start from a whole number n of 1 or more. If n is even, halve it. If n is odd, make it 3 × n + 1. Repeat until n is 1. From 6: 6, 3, 10, 5, 16, 8, 4, 2, 1 takes 8 steps.',
        'Write a function `stepsToOne(n)` that returns how many steps it takes. Write it recursively first; the solutions show both ways.',
      ],
      examples: [
        { input: 'stepsToOne(6)', output: '8' },
        { input: 'stepsToOne(1)', output: '0', note: 'Already at 1: no steps.' },
      ],
      constraints: ['n is a whole number from 1 to 1000.'],
      starter: {
        javascript: `function stepsToOne(n) {
  return 0
}
`,
      },
      tests: [
        { args: [6], returns: 8 },
        { args: [1], returns: 0 },
        { args: [2], returns: 1 },
        { args: [3], returns: 7 },
        { args: [7], returns: 16 },
        { args: [27], returns: 111 },
      ],
      hints: [
        'The base case is n === 1: no steps left.',
        'One step, then the steps from wherever that step lands: 1 + stepsToOne(next).',
        'next is n / 2 for an even n and 3 * n + 1 for an odd one.',
      ],
      solutions: [
        {
          title: 'Recursive: one step, plus the rest',
          code: {
            javascript: `function stepsToOne(n) {
  if (n === 1) {
    return 0
  }
  const next = n % 2 === 0 ? n / 2 : 3 * n + 1
  return 1 + stepsToOne(next)
}
`,
          },
          explanation:
            'From 1 there is nothing to do. From any other number, the answer is one step plus the steps from the next number. The calls do not shrink n every time, which is unusual, but for every n anyone has ever tried, they do reach 1.',
          complexity: { time: 'One call per step.', space: 'One frame per step: 111 for n = 27.' },
        },
        {
          title: 'Iterative: count while stepping',
          code: {
            javascript: `function stepsToOne(n) {
  let steps = 0
  while (n !== 1) {
    n = n % 2 === 0 ? n / 2 : 3 * n + 1
    steps = steps + 1
  }
  return steps
}
`,
          },
          explanation:
            'The recipe from the lesson: the base case is the loop’s stopping test, each recursive call becomes one turn of the loop, and the 1 + on the way back becomes adding to a count. The same answers, with one frame.',
          complexity: { time: 'One turn per step.', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'power',
    input: { base: 2, exponent: 5, method: 'recursive' },
    intro: '2 to the power 5 by calling itself, one less each time. Watch six calls pile up on the call stack before any multiplication happens.',
  },

  experiment: {
    visualizer: 'power',
    input: { base: 2, exponent: 10, method: 'recursive' },
    intro: 'The same power three ways: calling itself, a loop, and repeated squaring. Compare the calls, the multiplications and the frames under "Counted in this run".',
    tasks: [
      'Work out 2 to the power 10 each of the three ways. Which uses the fewest multiplications, and which the fewest frames?',
      'With repeated squaring, try exponent 8 and then exponent 7. Which needs more multiplications, and why?',
      'Use exponent 0 with each way. What happens, and which line answers it?',
      'With exponent 12, predict how many calls repeated squaring makes before you run it.',
    ],
  },

  quiz: [
    {
      id: 'recursion-vs-loops-quiz-loop',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function powerByLoop(base, exponent) {
  let result = 1
  for (let i = 0; i < exponent; i++) {
    result = result * base
  }
  return result
}

console.log(powerByLoop(3, 4))
console.log(powerByLoop(9, 0))
`,
      },
      answer: ['81', '1'],
      why: '3 × 3 × 3 × 3 is 81. With exponent 0 the loop never runs, so result stays 1, the answer the base case gives in the recursive version.',
    },
    {
      id: 'recursion-vs-loops-quiz-memory',
      type: 'choice',
      question: 'Which way of working out 2 to the power 1,000 has the fewest frames on the call stack?',
      options: [
        { text: 'An iterative loop: just one frame.', correct: true, why: 'The loop repeats inside one call, so the call stack never grows.' },
        { text: 'Repeated squaring.', why: 'It needs 11 frames: far fewer than 1,001, but still more than the loop’s one.' },
        { text: 'Calling itself with exponent − 1.', why: 'That needs 1,001 frames at its deepest point, one for each exponent from 1,000 down to 0.' },
        { text: 'They all use the same number of frames.', why: 'Each recursive call adds a frame, so the depth differs a lot between the three.' },
      ],
    },
    {
      id: 'recursion-vs-loops-quiz-odd',
      type: 'bug',
      question: 'This should print 32 for 2 to the power 5. It prints 16. Which line is wrong?',
      code: {
        javascript: `function power(base, exponent) {
  if (exponent === 0) {
    return 1
  }
  const half = power(base, Math.floor(exponent / 2))
  if (exponent % 2 === 0) {
    return half * half
  }
  return half * half
}

console.log(power(2, 5))
`,
      },
      line: 9,
      fixed: {
        javascript: `function power(base, exponent) {
  if (exponent === 0) {
    return 1
  }
  const half = power(base, Math.floor(exponent / 2))
  if (exponent % 2 === 0) {
    return half * half
  }
  return half * half * base
}

console.log(power(2, 5))
`,
      },
      fixedPrints: ['32'],
      why: 'For an odd exponent, halving rounds down and loses one factor of the base. Line 9 must multiply by base once more.',
    },
    {
      id: 'recursion-vs-loops-quiz-blank',
      type: 'blank',
      question: 'Fill in the exponent for the recursive call so that this repeated squaring prints 1024.',
      code: {
        javascript: `function power(base, exponent) {
  if (exponent === 0) {
    return 1
  }
  const half = power(base, ___)
  if (exponent % 2 === 0) {
    return half * half
  }
  return half * half * base
}

console.log(power(2, 10))
`,
      },
      answers: ['Math.floor(exponent / 2)', 'Math.floor(exponent/2)'],
      prints: ['1024'],
      why: 'The call must be for half the exponent, rounded down, so that odd exponents also halve to a whole number.',
    },
    {
      id: 'recursion-vs-loops-quiz-calls',
      type: 'choice',
      question: 'How many calls does repeated squaring make for an exponent of 16?',
      options: [
        { text: '6', correct: true, why: '16, 8, 4, 2, 1 and finally 0, the base case: six calls.' },
        { text: '17', why: 'That is how many calls stepping down by one would make, from 16 to 0.' },
        { text: '4', why: '16 halves four times to reach 1, but there is a call for 16 itself and one for the base case 0 as well.' },
        { text: '16', why: 'That is how many multiplications the simple loop makes, not the number of calls here.' },
      ],
    },
    {
      id: 'recursion-vs-loops-quiz-recipe',
      type: 'order',
      question: 'Put the steps for turning a one-call recursive function into a loop in order.',
      steps: [
        'Start a variable at the answer the base case gives.',
        'Write a loop that runs once for each recursive call the function would make.',
        'Inside the loop, do the work each call did on the way back.',
        'After the loop, return the variable.',
      ],
      why: 'The base case is where the recursion starts building its answer, so it is where the loop starts; each call’s work then happens once per turn.',
    },
  ],

  takeaways: [
    'Recursion and loops are equally powerful: each can be rewritten as the other.',
    'An iterative loop uses one frame; recursion uses one per waiting call and can overflow.',
    'A one-call recursion turns into a loop with a recipe: base case first, then one turn per call.',
    'Branching problems suit recursion, because the call stack keeps track of where to go back to.',
    'Repeated squaring halves the exponent each call: O(log n) time and O(log n) depth.',
  ],

  related: [
    { lesson: 'the-call-stack', why: 'Why every recursive call costs a frame.' },
    { lesson: 'loops', why: 'The loops that iterative code is built from.' },
    { lesson: 'binary-search', why: 'Another method that wins by halving.' },
    { module: 'backtracking', why: 'Problems that branch, where recursion is the natural choice.' },
  ],
}
