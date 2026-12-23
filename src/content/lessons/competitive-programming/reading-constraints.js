// Lesson 1 of "Competitive programming fundamentals". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'reading-constraints',
  module: 'competitive-programming',
  title: 'Reading the constraints',
  summary:
    'A contest problem says how big its input can be and how long your program may run; with a rough budget of steps a second, those two numbers tell you which growth rates can work.',

  terms: [
    {
      term: 'time limit',
      meaning:
        'The most time a program may run on one test of a problem, such as 1 second. A program that runs longer fails that test, even if the answer it would have printed is right.',
    },
  ],

  intro: [
    'Every exercise in this course has come with a short list headed "Rules": "n is a whole number from 1 to 8", "the list has at most 50 items". It is easy to skim past them. In a programming contest, those few lines are the most useful part of the problem.',
    'A contest gives you a handful of problems and a few hours. You write a program for each, and the contest website runs it on tests you cannot see: the answer must be right, and it must come back fast. This first lesson shows how two numbers printed with every problem tell you how fast your program has to be, before you write a line of it.',
  ],

  why: [
    'Picture spending forty minutes on a program that checks every pair of numbers, only to watch it fail on the biggest test because it ran too long. Or the opposite: forty minutes hunting for a clever method when the input is so small that trying every possibility would have worked.',
    'Both mistakes come from not reading how big the input can be. Those limits are set so that the method the problem was written for passes, and usually so that much slower ones do not. Reading them first tells you what kind of method to look for.',
  ],

  analogy: [
    'In chess with a timer, each player has a clock with a fixed amount of time for the whole game, say ten minutes. Before you think about a move, you glance at the clock. If the game needs about forty more moves and you have ten minutes left, each move can have about fifteen seconds. That one division decides how deeply you can afford to think.',
    'A contest problem gives you the same two numbers. The time limit is the clock. The constraints say how big the input can be, like knowing how many moves are still to come. Divide one by the other and you know how much work you can afford for each item.',
    'The clock never changes the rules of chess, and the time limit never changes the right answer. It only rules out the ways of finding it that take too long.',
  ],

  beginner: [
    'A **time limit** is the most time your program may run on one test, such as 1 second or 2 seconds. If it runs longer, the test fails, even if the answer it would have printed was right.',
    'You met the word constraint with the queens, as a rule an answer must obey. In a contest problem the constraints are rules the input obeys, and they say how big it can be: `1 ≤ n ≤ 100000` means n is at least 1 and at most 100,000. You will also see 100,000 written as 10⁵, 1 followed by five zeros.',
    'To turn those two numbers into a decision, you need a rough idea of how many simple steps a computer does in a second. A common rule of thumb is about 100 million, 10⁸. Treat it as an illustration to reason with, not a measurement: the real number depends on the computer, the language and what counts as a step, and nothing in this lesson was timed. With a time limit of 1 second, your budget is about 10⁸ steps.',
    'Here is a problem. You are given n numbers and a target. Is there a pair of them that adds up to the target? 1 ≤ n ≤ 100,000. Time limit: 1 second.',
    'The first idea is brute force: try every pair. With 5 numbers there are 10 pairs: the first number with the 4 after it, the second with 3, the third with 2, the fourth with 1. In general there are n × (n − 1) ÷ 2 pairs. Before writing any of that, put the largest n into the count.',
    {
      type: 'code',
      code: {
        javascript: `const n = 100000
const pairs = (n * (n - 1)) / 2
console.log(pairs)
console.log(pairs / 100000000)
`,
      },
      caption: 'Prints 4999950000, then 49.9995.',
    },
    'About 5 × 10⁹ pairs is 50 times the budget: around 50 seconds at the illustrative rate, against a limit of 1. Brute force is out, and you know it without writing it.',
    'A faster idea: sort the numbers, then walk two pointers in from both ends. Sorting takes about n log n steps, about 1.7 million for 100,000 (log n is about 17), plus one walk. That fits the budget many times over.',
    'Doing the same sum for every growth rate gives a table worth knowing by heart: the largest n for which each one stays within 10⁸ steps.',
    {
      type: 'table',
      caption: 'Worked out from each formula with a budget of 10⁸ steps. Nothing here was timed.',
      head: ['Growth rate', 'Largest n within 10⁸ steps', 'What it often is'],
      rows: [
        ['O(n!)', '11', 'trying every order of the items'],
        ['O(2ⁿ)', '26', 'trying every subset of the items'],
        ['O(n³)', '464', 'three loops inside one another'],
        ['O(n²)', '10,000', 'every pair: a loop inside a loop'],
        ['O(n log n)', 'about 4.5 million', 'sorting, a heap, or log n work for each item'],
        ['O(n)', '100 million', 'one pass over the input, or a few'],
        ['O(log n) or O(1)', 'any size', 'halving, or a formula'],
      ],
    },
    'Use it from the top: the first row whose largest n is at least yours fits, and so does every row below it. n ≤ 20 allows trying every subset, perhaps with a bitmask. n ≤ 5,000 allows a loop inside a loop. n ≤ 100,000 rules quadratic out and asks for something like n log n: sorting, a heap, binary search, prefix sums or a segment tree.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the clock',
      text: 'A chess player with fifteen seconds a move does not work out every line to the end. A programmer with 10⁸ steps and 100,000 items has about 1,000 steps for each item: enough for log n work on each, nowhere near enough to compare each with all the others.',
    },
  ],

  technical: [
    'A method’s steps at the largest input, divided by the budget, estimate whether it passes, and every part of that is rough. The 10⁸ is an illustration: a step that builds a string costs more than one that adds two numbers, and languages differ a lot in speed. Big O also hides constants. So rule methods in or out only by a wide margin, and treat anything within a factor of ten of the budget as a risk.',
    'The time limit is for each test, and the tests include the worst inputs the constraints allow: the largest n, in the worst arrangement, such as input already in order for a quick sort that always takes the first item as its pivot. The average case does not save you; the worst one decides.',
    'Many problems have more than one size. "n ≤ 100,000 numbers and q ≤ 100,000 questions about them" means n × q = 10¹⁰ steps if every question rereads the list. Each question must then cost about log n or less, the work prefix sums, Fenwick trees and segment trees were made for. When an input holds many tests and promises that the sum of n over all of them is at most 2 × 10⁵, budget for that total.',
    'The limits on values matter as well as the limits on sizes. If there are up to 10⁵ numbers, each at most 10⁹, their total is at most 10¹⁴, which a JavaScript number still holds exactly, since whole numbers are exact up to `Number.MAX_SAFE_INTEGER`, about 9 × 10¹⁵. A product of two such numbers, up to 10¹⁸, is not held exactly. The last lesson of this module comes back to that.',
    'There is usually a memory limit too, such as 256 megabytes. A number takes about 8 bytes, so 10⁶ numbers are fine, but an n by n table for n = 100,000 holds 10¹⁰ of them and could never fit.',
    'A small limit is a message as well. n ≤ 20 is a strong hint that an exponential method, such as trying every subset with a bitmask, is intended. Look first for a way to try everything.',
  ],

  figures: [
    {
      figure: 'size-budget',
      caption:
        'How far each growth rate gets on a budget of 10⁸ steps. At the line, n = 100,000, only n log n, n and log n still fit.',
    },
  ],

  walkthrough: {
    intro: 'A small program that does the lesson’s arithmetic: given the largest n and the time limit in seconds, it lists the growth rates that fit the budget.',
    code: {
      javascript: `const STEPS_PER_SECOND = 100000000

function halvings(n) {
  let count = 0
  while (n > 1) {
    n = Math.floor(n / 2)
    count = count + 1
  }
  return count
}

function stepsFor(rate, n) {
  if (rate === 'n') {
    return n
  }
  if (rate === 'n log n') {
    return n * halvings(n)
  }
  if (rate === 'n²') {
    return n * n
  }
  let steps = 1
  for (let i = 0; i < n; i++) {
    steps = steps * 2
  }
  return steps
}

function whatFits(n, seconds) {
  const budget = STEPS_PER_SECOND * seconds
  const fits = []
  for (const rate of ['n', 'n log n', 'n²', '2ⁿ']) {
    if (stepsFor(rate, n) <= budget) {
      fits.push(rate)
    }
  }
  console.log('n up to ' + n + ': ' + fits.join(', '))
}

whatFits(20, 1)
whatFits(30, 1)
whatFits(5000, 1)
whatFits(100000, 1)
`,
    },
    steps: [
      { lines: [1], text: 'The illustrative budget: 100 million simple steps a second, a rule of thumb, not a measurement.' },
      { lines: [40], text: 'First question: which growth rates fit when n can be 20 and the time limit is 1 second?' },
      { lines: [29, 31], text: 'The budget is 100,000,000 × 1 steps, and fits starts as an empty list of the rates that pass.' },
      { lines: [32, 33], text: 'Try each growth rate in turn, slowest first, and work out its steps for this n.' },
      { lines: [12, 15], text: 'For n, the steps are n: 20.' },
      { lines: [16, 18], text: 'For n log n, log n is counted as the complexity lessons do: the halvings that take n down to 1.' },
      { lines: [3, 10], text: 'halvings counts them: 20 becomes 10, 5, 2 and 1, four halvings, so n log n is 20 × 4 = 80 steps.' },
      { lines: [19, 21], text: 'For n², the steps are n × n: 400.' },
      { lines: [22, 26], text: 'Anything else is 2ⁿ: start at 1 and double n times, 1,048,576 for n = 20.' },
      { lines: [33, 35], text: 'Each count within the budget is pushed onto fits. All four pass for n = 20.' },
      { lines: [37], text: 'Print the rates that fit: n, n log n, n² and 2ⁿ.' },
      { lines: [41], text: 'n up to 30: doubling 30 times gives 1,073,741,824, more than ten times the budget, so 2ⁿ drops out.' },
      { lines: [42], text: 'n up to 5,000: n² is 25,000,000 and fits. 2ⁿ grows past anything JavaScript can hold and becomes Infinity, bigger than any budget.' },
      { lines: [43], text: 'n up to 100,000: n log n is 100,000 × 16 = 1,600,000 and fits, but n² is 10¹⁰, a hundred times the budget.' },
    ],
    output: ['n up to 20: n, n log n, n², 2ⁿ', 'n up to 30: n, n log n, n²', 'n up to 5000: n, n log n, n²', 'n up to 100000: n, n log n'],
  },

  complexity: {
    time: {
      summary: 'For the lesson’s problem, the method the constraints point to, sorting and then two pointers, takes O(n log n) for n numbers; trying every pair takes O(n²).',
      best: 'The numbers arrive already in order and the smallest and largest add up to the target: the adaptive built-in sort passes over them once, and the walk stops at once.',
      average: 'Numbers in no order: the sort makes about n × log₂ n comparisons, and the walk at most n − 1 moves.',
      worst: 'The same O(n log n): the sort never takes longer, and the walk never takes more than n − 1 moves.',
      growth: { best: 'linear', average: 'linearithmic', worst: 'linearithmic' },
      why: [
        'Sorting n numbers takes about n × log₂ n comparisons: about 1.7 million for 100,000.',
        'Each move of the walk brings the pointers one place closer, so there are at most n − 1 moves.',
        'Together: O(n log n), against about 5 × 10⁹ checks for every pair.',
      ],
    },
    space: {
      summary: 'A sorted copy of the numbers, so as not to change the input.',
      growth: 'linear',
      why: ['Sorting a copy needs n places beside the original list; the walk itself needs only two pointers and a sum.'],
    },
  },

  prosCons: {
    pros: [
      'A minute of arithmetic can save an hour of code that was never going to pass.',
      'It tells you what kind of method to look for: a small n points to trying everything, a large one to sorting or halving.',
      'It works for any problem with stated limits, in a contest, an interview or a real system.',
    ],
    cons: [
      'The budget of 10⁸ steps a second is only a rule of thumb; near the edge the estimate cannot decide.',
      'Big O hides constants, so two methods with the same growth rate can differ in speed by ten times or more.',
      'The limits rule methods out; they do not hand you the method.',
    ],
  },

  mistakes: [
    {
      title: 'Writing code before reading the limits',
      text: 'The first idea is usually brute force. Before typing it, put the largest n into its step count: two minutes of arithmetic can save forty minutes of code that was never going to pass.',
    },
    {
      title: 'Counting a built-in method as one step',
      text: '`indexOf`, `includes` and `slice` each read through the array, so one inside a loop is a loop inside a loop. The first version looks like one loop but makes about 5 × 10⁹ looks for 100,000 different numbers. The second keeps a Set and makes one pass.',
      wrong: {
        javascript: `function hasDuplicate(numbers) {
  for (let i = 0; i < numbers.length; i++) {
    if (numbers.indexOf(numbers[i]) !== i) {
      return true
    }
  }
  return false
}

console.log(hasDuplicate([4, 8, 1, 8]))
`,
      },
      right: {
        javascript: `function hasDuplicate(numbers) {
  const seen = new Set()
  for (const number of numbers) {
    if (seen.has(number)) {
      return true
    }
    seen.add(number)
  }
  return false
}

console.log(hasDuplicate([4, 8, 1, 8]))
`,
      },
    },
    {
      title: 'Forgetting the second size',
      text: 'With n items and q questions about them, a method that rereads all n items for each question costs n × q, not n. Multiply every size the method depends on, and check the total against the budget.',
    },
  ],

  applications: [
    {
      title: 'Programming contests',
      text: 'Contest websites state a time limit and constraints for every problem and run each program on hidden tests, the largest among them. Reading those numbers first is how a method is chosen before it is written.',
    },
    {
      title: 'Coding interviews',
      text: 'Asking "how large can the input get?" early in an interview, and saying which growth rates that allows, shows you think about cost before code.',
    },
    {
      title: 'Planning real programs',
      text: 'The same arithmetic works outside contests. If a report must be ready in seconds and a table holds millions of rows, comparing every row with every other row is ruled out before anyone writes it.',
    },
  ],

  interview: [
    {
      id: 'reading-constraints-budget',
      level: 'beginner',
      type: 'concept',
      question: 'n can be up to 100,000 and the time limit is 1 second. Which growth rates would you consider, and why?',
      expects:
        'An estimate said out loud, with a rough budget of about 10⁸ simple steps a second: n² is 10¹⁰, a hundred times too many; n log n is about 1.7 × 10⁶ and n is 10⁵, both far under. So aim for O(n log n) or O(n).',
      approach: 'Put the largest n into each growth rate and compare the counts with a rough budget for one second.',
      steps: [
        'Take a budget of about 10⁸ simple steps a second, as a rule of thumb.',
        'n² = 10¹⁰: about a hundred times the budget, so quadratic is out.',
        'n log n ≈ 1.7 × 10⁶: well inside. Look for sorting, a heap, binary search, a hash table or one pass.',
      ],
      why: 'The growth rate decides the count at the largest n, and the count against the budget decides whether the program finishes in time.',
      alternatives: [],
      hints: ['What is 100,000 squared?', 'How many halvings take 100,000 down to 1?'],
      followUps: ['What changes if n is at most 20?', 'Why is 10⁸ only a rough figure?'],
    },
    {
      id: 'reading-constraints-plan',
      level: 'intermediate',
      type: 'scenario',
      question: 'Describe how you use a problem’s constraints to choose an approach before you write any code.',
      expects:
        'Find every size and value limit, turn the time limit into a step budget, find the fastest-growing rate that fits at the largest sizes with a safety margin, and pick a method with that growth rate or slower.',
      approach: 'Treat it as a short checklist that ends in a growth rate, not in code.',
      steps: [
        'List every size (n, q, the number of tests) and every value limit.',
        'Turn the time limit into a budget: roughly 10⁸ simple steps a second.',
        'Put the largest sizes into each growth rate and keep those far under the budget.',
        'Choose a method with that growth rate, and check that the values stay small enough to be exact.',
      ],
      why: 'The limits are set so that the intended method passes and slower ones do not, so working back from them narrows the search.',
      complexity: {
        time: 'The method chosen must fit the budget at the largest sizes: with n up to 100,000 and 1 second, O(n log n) or O(n); with n up to 20, even O(2ⁿ × n) fits.',
        space: 'Memory is read the same way: the most values the method keeps at once, at the largest sizes, must fit the memory limit.',
      },
      alternatives: ['Write the simplest correct method first, then time it on the largest input you can make. It takes longer, but it shows how far from the limit you are.'],
      hints: ['Which two numbers in the problem tell you about time?', 'What do you do with the largest n?'],
      followUps: ['What does n ≤ 20 suggest?', 'How do several tests in one input change the budget?'],
    },
    {
      id: 'reading-constraints-letters',
      level: 'intermediate',
      type: 'output',
      question: 'This code has a loop inside a loop. What does it print, and would it be too slow for up to 100,000 words with a 1 second limit?',
      snippet: {
        javascript: `function letterSlots(words) {
  let total = 0
  for (const word of words) {
    for (let letter = 0; letter < 26; letter++) {
      total = total + 1
    }
  }
  return total
}

console.log(letterSlots(['cat', 'dog']))
`,
      },
      expects:
        'It prints 52. The inner loop always runs 26 times, so the whole thing is 26 × n, which is O(n): 2.6 million steps for 100,000 words, far inside a budget of about 10⁸.',
      approach: 'Ask what each loop depends on. Only a loop whose length grows with the input adds to the growth rate.',
      steps: [
        'The outer loop runs once for each word; the inner one 26 times, a constant.',
        'Total: 26 × n steps, so 52 for two words.',
        'For n = 100,000: 2,600,000 steps, which fits easily.',
      ],
      why: 'A loop inside a loop is only quadratic when both loops grow with the input. A fixed inner loop is a constant factor, which Big O drops.',
      alternatives: [],
      hints: ['Does the inner loop depend on the words?', 'What is 26 × 100,000?'],
      followUps: ['What if the inner loop ran over all the words again?'],
    },
  ],

  exercises: [
    {
      id: 'reading-constraints-allowed-rate',
      title: 'The fastest-growing rate that fits',
      level: 'intermediate',
      kind: 'function',
      functionName: 'allowedRate',
      prompt: [
        'Write `allowedRate(n)`: the name of the fastest-growing rate whose steps at this n are at most 100,000,000, trying `factorial` (n!), `exponential` (2ⁿ), `quadratic` (n × n), `linearithmic` (n × log n) and `linear` (n) in that order. If none fits, return `logarithmic`.',
        'Count log n as the halvings, rounding down, that take n to 1: 16 for 100,000. A count equal to the budget fits.',
      ],
      examples: [
        { input: 'allowedRate(11)', output: "'factorial'", note: '11! is 39,916,800.' },
        { input: 'allowedRate(10001)', output: "'linearithmic'", note: '10,001 × 10,001 is just over the budget.' },
      ],
      constraints: ['n is a whole number from 1 to 1,000,000,000.', 'Stop multiplying as soon as a count passes the budget: n! and 2ⁿ get enormous.'],
      starter: {
        javascript: `function allowedRate(n) {
  return 'linear'
}
`,
      },
      tests: [
        { args: [11], returns: 'factorial' },
        { args: [12], returns: 'exponential' },
        { args: [10000], returns: 'quadratic' },
        { args: [10001], returns: 'linearithmic' },
        { args: [100000000], returns: 'linear' },
        { args: [100000001], returns: 'logarithmic' },
      ],
      hints: [
        'Write a small function for each count, and test them from the fastest-growing down.',
        'For n! and 2ⁿ, multiply in a loop but stop as soon as the product passes 100,000,000.',
        'For n log n, count the halvings with a while loop, then multiply by n.',
      ],
      solutions: [
        {
          title: 'Work out each count',
          code: {
            javascript: `const BUDGET = 100000000

function halvings(n) {
  let count = 0
  while (n > 1) {
    n = Math.floor(n / 2)
    count = count + 1
  }
  return count
}

function factorialSteps(n) {
  let product = 1
  for (let i = 2; i <= n && product <= BUDGET; i++) {
    product = product * i
  }
  return product
}

function doublingSteps(n) {
  let product = 1
  for (let i = 0; i < n && product <= BUDGET; i++) {
    product = product * 2
  }
  return product
}

function allowedRate(n) {
  if (factorialSteps(n) <= BUDGET) {
    return 'factorial'
  }
  if (doublingSteps(n) <= BUDGET) {
    return 'exponential'
  }
  if (n * n <= BUDGET) {
    return 'quadratic'
  }
  if (n * halvings(n) <= BUDGET) {
    return 'linearithmic'
  }
  if (n <= BUDGET) {
    return 'linear'
  }
  return 'logarithmic'
}
`,
          },
          explanation:
            'Each count is compared with the budget, fastest-growing first, so the first that fits is the answer. The loops for n! and 2ⁿ stop the moment the product passes the budget, so even n = 1,000,000,000 costs only a few dozen multiplications.',
          complexity: { time: 'O(log n): a few dozen multiplications at most, and one halving loop.', space: 'O(1).' },
        },
        {
          title: 'Thresholds worked out once',
          code: {
            javascript: `function halvings(n) {
  let count = 0
  while (n > 1) {
    n = Math.floor(n / 2)
    count = count + 1
  }
  return count
}

function allowedRate(n) {
  if (n <= 11) {
    return 'factorial'
  }
  if (n <= 26) {
    return 'exponential'
  }
  if (n <= 10000) {
    return 'quadratic'
  }
  if (n * halvings(n) <= 100000000) {
    return 'linearithmic'
  }
  if (n <= 100000000) {
    return 'linear'
  }
  return 'logarithmic'
}
`,
          },
          explanation:
            'The largest n for the first three rates never changes, so it can be worked out once, as in the lesson’s table: 11! fits and 12! does not, 2²⁶ fits and 2²⁷ does not, 10,000² is exactly the budget. n log n has no neat edge, so it is still worked out.',
          complexity: { time: 'O(log n), for the halvings.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'reading-constraints-largest-size',
      title: 'The largest input that fits',
      level: 'intermediate',
      kind: 'function',
      functionName: 'largestSize',
      prompt: [
        'Now the other way round. Write `largestSize(rate, budget)`, where `rate` is `quadratic` (n × n steps), `exponential` (2ⁿ) or `factorial` (n!). Return the largest whole number n of at least 1 whose steps are at most `budget`, or 0 if even n = 1 does not fit.',
      ],
      examples: [
        { input: "largestSize('quadratic', 100000000)", output: '10000' },
        { input: "largestSize('exponential', 1)", output: '0', note: '2¹ is 2, already over a budget of 1.' },
      ],
      constraints: ['budget is a whole number from 1 to 1,000,000,000.'],
      starter: {
        javascript: `function largestSize(rate, budget) {
  return 1
}
`,
      },
      tests: [
        { args: ['quadratic', 100000000], returns: 10000 },
        { args: ['exponential', 100000000], returns: 26 },
        { args: ['factorial', 100000000], returns: 11 },
        { args: ['quadratic', 99], returns: 9 },
        { args: ['exponential', 1], returns: 0 },
        { args: ['factorial', 1], returns: 1 },
      ],
      hints: [
        'Write `steps(rate, n)` first, then ask it about n = 1, 2, 3, and so on.',
        'Keep going while the steps for n + 1 still fit; the n you stop at is the answer.',
      ],
      solutions: [
        {
          title: 'Count up until it no longer fits',
          code: {
            javascript: `function steps(rate, n) {
  if (rate === 'quadratic') {
    return n * n
  }
  let product = 1
  for (let i = 1; i <= n; i++) {
    if (rate === 'exponential') {
      product = product * 2
    } else {
      product = product * i
    }
  }
  return product
}

function largestSize(rate, budget) {
  let n = 0
  while (steps(rate, n + 1) <= budget) {
    n = n + 1
  }
  return n
}
`,
          },
          explanation:
            'Starting from 0, step n up while the next size still fits. The answers are small (at most 31,622 for n × n, below 40 for the others), so counting up is quick enough.',
          complexity: { time: 'O(answer) tries: at most about 31,000.', space: 'O(1).' },
        },
        {
          title: 'Binary search on the answer',
          code: {
            javascript: `function steps(rate, n, budget) {
  if (rate === 'quadratic') {
    return n * n
  }
  let product = 1
  for (let i = 1; i <= n && product <= budget; i++) {
    if (rate === 'exponential') {
      product = product * 2
    } else {
      product = product * i
    }
  }
  return product
}

function largestSize(rate, budget) {
  let low = 0
  let high = budget
  while (low < high) {
    const middle = Math.floor((low + high + 1) / 2)
    if (steps(rate, middle, budget) <= budget) {
      low = middle
    } else {
      high = middle - 1
    }
  }
  return low
}
`,
          },
          explanation:
            'A bigger n never takes fewer steps, so "does n fit?" is true up to some point and false after it: the shape binary search on the answer needs. The counting loop stops once it passes the budget, so a huge middle costs little.',
          complexity: { time: 'O(log budget) tries, each a few dozen multiplications at most.', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'step-counter',
    input: { program: 'pairs', size: 5 },
    intro: 'The brute force from the lesson, counting its own steps: every pair of 5 items, once. Watch the count reach 10, which is 5 × 4 ÷ 2, then imagine the same formula with 100,000.',
  },

  experiment: {
    visualizer: 'growth-rates',
    input: { size: 20, curves: ['linear', 'linearithmic', 'quadratic', 'exponential', 'factorial'], scale: 'log' },
    intro:
      'Five growth rates on one chart, for inputs up to 30. The table also turns steps into time at one step a millisecond: an illustration, far slower than this lesson’s 10⁸ steps a second, so compare the steps with the budget.',
    tasks: [
      'Set the size to 11. Predict whether Factorial’s steps fit a budget of 100,000,000. Then try 12.',
      'At size 20, predict whether Exponential takes more or fewer than a million steps, then read the table.',
      'Find the first size at which Exponential passes 100,000,000 steps. Does it agree with the lesson’s table?',
      'At size 30, predict how many times bigger Quadratic is than Linear, then check. Would Quadratic fit the budget even for n = 10,000?',
    ],
  },

  quiz: [
    {
      id: 'reading-constraints-quiz-pick',
      type: 'choice',
      question: 'A problem says 1 ≤ n ≤ 100,000 and the time limit is 1 second. Which method is the most likely to pass?',
      options: [
        { text: 'Sort the numbers, then one pass: O(n log n).', correct: true, why: 'About 1.7 million steps at n = 100,000, far inside a budget of about 10⁸.' },
        { text: 'Check every pair: O(n²).', why: 'n² is 10¹⁰ at the largest n, about a hundred times the budget.' },
        { text: 'Try every subset: O(2ⁿ).', why: '2ⁿ is over the budget from n = 27 on, far below 100,000.' },
        { text: 'Three loops inside one another: O(n³).', why: 'n³ is 10¹⁵ at the largest n; it is over the budget from n = 465.' },
      ],
    },
    {
      id: 'reading-constraints-quiz-doubling',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `let steps = 1
for (let i = 0; i < 30; i++) {
  steps = steps * 2
}
console.log(steps)
console.log(steps <= 100000000)
`,
      },
      answer: ['1073741824', 'false'],
      why: 'Doubling 30 times gives 2³⁰ = 1,073,741,824, about ten times a budget of 100,000,000: trying every subset is fine for n = 20 but not for 30.',
    },
    {
      id: 'reading-constraints-quiz-largest',
      type: 'blank',
      question: 'Fill in the gap so that the program prints the largest n whose n × n steps fit in 100,000,000.',
      code: {
        javascript: `let n = 1
while (___ <= 100000000) {
  n = n + 1
}
console.log(n)
`,
      },
      answers: ['(n + 1) * (n + 1)', '(n+1)*(n+1)', '(n + 1)*(n + 1)', '(n+1) * (n+1)'],
      prints: ['10000'],
      why: 'The loop may only step up to n + 1 if n + 1 still fits, so the check is on the next size. 10,000 × 10,000 is exactly the budget and 10,001 × 10,001 is over it.',
    },
    {
      id: 'reading-constraints-quiz-budget',
      type: 'bug',
      question: 'This should say whether checking every pair of 20,000 numbers fits a 2 second limit, at the lesson’s 100,000,000 steps a second. It says too slow. Which line is wrong?',
      code: {
        javascript: `const n = 20000
const seconds = 2
const budget = 100000000 + seconds
const steps = (n * (n - 1)) / 2
if (steps <= budget) {
  console.log('fits')
} else {
  console.log('too slow')
}
`,
      },
      line: 3,
      fixed: {
        javascript: `const n = 20000
const seconds = 2
const budget = 100000000 * seconds
const steps = (n * (n - 1)) / 2
if (steps <= budget) {
  console.log('fits')
} else {
  console.log('too slow')
}
`,
      },
      fixedPrints: ['fits'],
      why: 'Two seconds give twice the steps: the budget is the rate times the seconds, 200,000,000. Adding them gives 100,000,002, which the 199,990,000 pairs pass.',
    },
    {
      id: 'reading-constraints-quiz-order',
      type: 'order',
      question: 'Put the steps of reading a problem in order.',
      steps: [
        'Read the constraints and find the largest n.',
        'Turn the time limit into a budget of about 10⁸ steps a second.',
        'Find the fastest-growing rate whose steps at that n fit the budget.',
        'Choose a method with that growth rate or a slower one, and only then write it.',
      ],
      why: 'The comparison needs both the largest n and the budget, and the method comes from the comparison. Code comes last.',
    },
    {
      id: 'reading-constraints-quiz-small',
      type: 'choice',
      question: 'A problem says n ≤ 20. What does that small limit suggest?',
      options: [
        { text: 'An exponential method, such as trying every subset, is probably intended.', correct: true, why: '2²⁰ is about a million, well inside the budget, so trying everything is allowed.' },
        { text: 'Only an O(log n) method will pass.', why: 'With n this small even 2ⁿ fits. A tiny limit makes time easier, not harder.' },
        { text: 'The time limit no longer matters.', why: 'It still matters: n! at n = 20 is about 2.4 × 10¹⁸ steps, far too many.' },
        { text: 'The problem must have a formula with no loops at all.', why: 'Nothing in the limit asks for that. It allows a lot of work.' },
      ],
    },
  ],

  takeaways: [
    'The time limit gives a budget of about 10⁸ simple steps a second: a rough illustration, not a measurement.',
    'Put the largest n into a method’s step count before writing it: n ≤ 20 allows 2ⁿ, n ≤ 5,000 allows n², n ≤ 10⁵ wants n log n or better.',
    'Multiply every size: n items and q questions cost n × q if each question rereads the items.',
    'The worst input the constraints allow will be tested; the average does not save you.',
    'Leave a wide margin: Big O hides constants, and built-in methods like `indexOf` hide whole loops.',
  ],

  related: [
    { lesson: 'common-growth-rates', why: 'The seven growth rates whose counts this lesson compares with a budget.' },
    { lesson: 'n-queens', why: 'Where the word constraint was first taught, as a rule an answer must obey.' },
    { module: 'bit-manipulation', why: 'Bitmasks, the usual way to try every subset when the constraints say n ≤ 20.' },
    { lesson: 'number-theory-basics', why: 'Next: fast methods for whole numbers, where the limits are often on values.' },
  ],
}
