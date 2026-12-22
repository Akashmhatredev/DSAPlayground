// Lesson 2 of "Binary search patterns". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'searching-on-the-answer',
  module: 'binary-search-patterns',
  title: 'Searching on the answer',
  summary:
    'Binary search needs no array: when a yes-or-no test about possible answers says yes up to some point and no after it, halving the range of answers finds that point in about log₂ of the range guesses.',

  terms: [
    {
      term: 'search on the answer',
      meaning: 'Using binary search on the range of possible answers to a question, with a yes-or-no test for each guess instead of an array to look in.',
    },
    {
      term: 'monotonic',
      meaning: 'Only ever going one way. A yes-or-no test is monotonic over a range of numbers when its answer changes at most once and never changes back: yes, yes, …, yes, then no, no, …, no, or the other way round.',
    },
  ],

  intro: [
    'Every binary search so far has looked inside an array: look at the middle element, throw away half. But look at what the halving really needs. It needs possible answers in order, and a way to tell, from one guess, which side of the guess the answer is on. Nothing says those possible answers must be stored anywhere.',
    'This lesson uses binary search on a range of numbers that exists only as two variables, `low` and `high`: the possible answers to a question. The example is the whole-number square root of a number. The same idea finds the slowest speed that still finishes on time, the fewest days to wait, and many other answers that would otherwise mean checking every number in turn.',
  ],

  why: [
    'Plenty of questions ask for the smallest or the largest number that still works. What is the slowest reading speed that gets through every chapter before the exam? What is the fewest days you must wait until enough plants have flowered? The answer is somewhere in a range you can name, but there is no list to look it up in.',
    'The obvious way is to check 1, then 2, then 3, until one works. If the answer could be anything up to a million, that can mean a million checks. Halving the range instead needs about twenty, as long as the question has the right shape. This lesson is about recognising that shape.',
  ],

  analogy: [
    'Back to the number-guessing game. Your friend thinks of a number from 1 to 100, you guess 50, and they say “lower”. That one word tells you about every number above 50 at once.',
    'Now play it with nobody thinking of a number. The question is: what is the largest whole number whose square is at most 40? Guess 20. 20 × 20 is 400, far too big. That is your “lower”, and you worked it out yourself. Guess 9: 81, still too big. Guess 4: 16 fits, so “higher”. Guess 6: 36 fits. Guess 7: 49 is too big. The answer is 6: it fits, and the number just above it does not.',
    'It is the same game. The only change is who answers. Instead of a friend who knows the secret, a quick test that you can do on any guess says “higher” or “lower”.',
  ],

  beginner: [
    'The whole-number square root of n is the largest whole number x with x × x ≤ n. For 40 it is 6: 6 × 6 is 36, which fits, and 7 × 7 is 49, which does not. The exact square root of 40 is about 6.32; the whole-number one leaves off the part after the point.',
    'Ask the same yes-or-no question about every possible answer, “is x × x at most 40?”, and write the answers down in order:',
    {
      type: 'table',
      caption: 'The test “is x × x at most 40?” for each possible answer x',
      head: ['x', 'x × x', 'At most 40?'],
      rows: [
        ['0', '0', 'yes'],
        ['…', '…', 'yes'],
        ['5', '25', 'yes'],
        ['6', '36', 'yes'],
        ['7', '49', 'no'],
        ['8', '64', 'no'],
        ['…', '…', 'no'],
        ['40', '1600', 'no'],
      ],
    },
    'The answers are yes, yes, …, yes, then no, no, …, no. Once a number is too big, every bigger number is too big as well, so the answers change only once. A test like that, whose answer changes at most once and never switches back, is **monotonic**: it only ever goes one way.',
    'That single change is all binary search needs. The row of answers behaves exactly like a sorted array: test the middle, and its answer tells you which half the change is in. The number you want is the last yes. Using binary search on the range of possible answers, with a test in place of an array, is called **search on the answer**.',
    {
      type: 'code',
      code: {
        javascript: `function squareRoot(n) {
  let low = 0
  let high = n
  let answer = 0
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (middle * middle <= n) {
      answer = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}

console.log(squareRoot(40))
console.log(squareRoot(49))
`,
      },
      caption: 'Prints 6, then 7.',
    },
    'Look closely and this is the last-occurrence search from the previous lesson, in disguise. When the middle passes the test, it is written down in `answer`, and the search keeps looking higher for a bigger number that also passes. When it fails, the search looks lower. For 40, the guesses are 20, 9, 4, 6 and 7: five guesses out of 41 possible answers, 0 to 40.',
    'The same shape turns up in questions that have nothing to do with squares:',
    {
      type: 'list',
      items: [
        '**The slowest speed that finishes on time.** You have chapters of 30, 11, 23, 4 and 20 pages and 8 hours to read them. You read one chapter at a time, and after finishing one you rest until the next hour starts. Is s pages an hour fast enough? The answers go no, no, …, then yes from some speed on, because reading faster never makes you later. The answer is the first yes, 15 pages an hour.',
        '**The fewest days to wait.** Each plant in a garden flowers on a day you know. What is the fewest days you must wait until at least three are in flower? “By day d, are at least three out?” goes no, no, …, then yes, because waiting longer never takes a flower away.',
      ],
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the guessing game',
      text: 'In each of these, your test plays the part of the friend. It can only say “higher” or “lower” honestly if the answers are monotonic: everything on one side of the secret says yes and everything on the other side says no.',
    },
  ],

  technical: [
    'The recipe, for any question of this kind:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Write a yes-or-no test for one possible answer, such as `middle * middle <= n`.',
        'Check that the test is monotonic over the range: all its yeses come before all its noes, or all its noes before all its yeses.',
        'Choose `low` and `high` so that the answer is certainly between them. For the square root, 0 and n work, because the root of n is never more than n.',
        'Halve the range. Test the middle, record it if it passes, and keep the half where the answer changes. When `low` passes `high`, the record is the answer.',
      ],
    },
    'Which half to keep depends on what you want. For the largest number that passes (yes, yes, no, no), a pass moves `low` to `middle + 1`, to look for a bigger yes. For the smallest number that passes (no, no, yes, yes), a pass moves `high` to `middle - 1`, to look for a smaller one. Slowest-speed and fewest-days questions are of the second kind.',
    'The number of guesses depends on the size of the range, not on the numbers in it. A range of r possible answers needs at most ⌊log₂ r⌋ + 1 guesses. For n = 1,000, the range 0 to 1,000 holds 1,001 numbers, so at most 10 guesses. Counting up from 0 would check 0, 1, 2 and so on up to 32, the first number whose square is too big: 33 checks. The whole cost is the number of guesses times the cost of one test, so a test that walks through a list of n items makes the search O(n log r).',
    'If the test is not monotonic, the halving throws away the half that holds the answer, with no error, exactly as binary search does on an array that is not sorted. “Is x × x from 20 to 30?” answers no for 0 to 4, yes for 5, and no again from 6 on. A middle that says no cannot tell you which side the yes is on.',
    'In JavaScript, `middle * middle` is exact as long as the result stays under 9,007,199,254,740,991, which covers every n in this course. `Math.sqrt` exists too, and `Math.floor(Math.sqrt(n))` gives the same answers for numbers this size. The square root is only the example. The point is that a range of numbers can be searched like an array, as long as the test is monotonic.',
  ],

  figures: [
    {
      figure: 'yes-no-line',
      caption:
        'The possible answers 0 to 9, with their squares and the test “is x × x at most 40?”. The answers are yes up to 6 and no from 7 on, changing once. Search on the answer finds the place where they change.',
    },
  ],

  walkthrough: {
    intro: 'The square root search for n = 40, printing each guess and whether it fits. Follow `low` and `high` as the range of possible answers shrinks.',
    code: {
      javascript: `const n = 40
let low = 0
let high = n
let answer = 0
while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  if (middle * middle <= n) {
    console.log(middle + ' fits')
    answer = middle
    low = middle + 1
  } else {
    console.log(middle + ' is too big')
    high = middle - 1
  }
}
console.log('answer: ' + answer)
`,
    },
    steps: [
      { lines: [1], text: 'The number whose whole-number square root is wanted.' },
      { lines: [2, 3], text: 'The answer is somewhere from 0 to 40: low is 0 and high is 40. There is no array; these two numbers are the whole range.' },
      { lines: [4], text: '`answer` holds the largest number seen so far that fits. 0 always fits, so it is a safe start.' },
      { lines: [5, 6], text: 'The range is not empty. The first middle is (0 + 40) ÷ 2 = 20.' },
      { lines: [7], text: 'Is 20 × 20 at most 40? 400 is not.' },
      { lines: [11, 13], text: 'Print that 20 is too big. Every number above 20 is too big as well, so high moves to 19.' },
      { lines: [5, 7], text: 'The middle of 0 and 19 is 9. 81 is too big too.' },
      { lines: [11, 13], text: 'Print that 9 is too big, and high moves to 8.' },
      { lines: [5, 7], text: 'The middle of 0 and 8 is 4. 16 is at most 40: it fits.' },
      { lines: [8, 10], text: 'Print that 4 fits. Write 4 down in answer and look higher: low moves to 5.' },
      { lines: [5, 7], text: 'The middle of 5 and 8 is 6. 36 fits too.' },
      { lines: [8, 10], text: 'Print that 6 fits, write 6 down, and low moves to 7.' },
      { lines: [5, 7], text: 'The middle of 7 and 8 is 7. 49 is too big.' },
      { lines: [11, 13], text: 'Print that 7 is too big, and high moves to 6.' },
      { lines: [5], text: 'low, 7, has passed high, 6. The range is empty and the loop ends.' },
      { lines: [16], text: 'Print the last number that fitted: 6. Five guesses in all.' },
    ],
    output: ['20 is too big', '9 is too big', '4 fits', '6 fits', '7 is too big', 'answer: 6'],
  },

  complexity: {
    time: {
      summary: 'About log₂ r guesses for a range of r possible answers, each costing one test. For the square root, r is n + 1 and each test is one multiplication.',
      best: 'There is no lucky n. The search never stops at a yes, so it always halves the range until it is empty: about log₂ (n + 1) guesses.',
      average: 'About log₂ (n + 1) guesses, as in the best case.',
      worst: 'At most ⌊log₂ (n + 1)⌋ + 1 guesses: 10 for any n up to 1,000.',
      growth: { best: 'logarithmic', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'Each guess throws away the middle and one side of it, which leaves at most half of the range.',
        'A range of n + 1 numbers can be halved only about log₂ (n + 1) times before nothing is left.',
        'Counting up from 0 would take about √n checks for the square root, and as many as the whole range for other questions. A test that is not one multiplication multiplies the cost: guesses times the cost of a test.',
      ],
    },
    space: {
      summary: 'Four whole numbers, whatever n is.',
      growth: 'constant',
      why: ['`low`, `high`, `middle` and `answer` are reused for every guess. The possible answers are never stored: the range is just its two ends.'],
    },
  },

  prosCons: {
    pros: [
      'It finds an answer in about log₂ r guesses, where checking every number could take r.',
      'There is no array to build or store: the whole range is two numbers.',
      'One recipe fits many questions: square roots, slowest speeds, fewest days, smallest sizes.',
      'The code is the binary search you already know, with a test in place of a comparison.',
    ],
    cons: [
      'It only works when the test is monotonic. Otherwise it gives wrong answers, with no error.',
      'You must choose a `low` and a `high` that surely contain the answer.',
      'Every guess costs a whole test, which may itself have to walk through a list.',
      'It is easy to keep the wrong half: the largest yes and the smallest yes move in opposite directions.',
    ],
  },

  mistakes: [
    {
      title: 'Halving with a test that is not monotonic',
      text: 'The test “is x × x from 20 to 30?” says yes only for 5. A search that halves on it decides from each no that the answer is lower, never comes near 5, and reports that nothing works. When a test can switch back, halving cannot tell which side to keep: check the possible answers one by one instead, or find a monotonic test.',
      wrong: {
        javascript: `let low = 0
let high = 30
let found = -1
while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  const square = middle * middle
  if (square >= 20 && square <= 30) {
    found = middle
    break
  }
  high = middle - 1
}
console.log(found)
`,
      },
      right: {
        javascript: `let found = -1
for (let x = 0; x <= 30; x++) {
  const square = x * x
  if (square >= 20 && square <= 30) {
    found = x
    break
  }
}
console.log(found)
`,
      },
    },
    {
      title: 'A range that does not hold the answer',
      text: 'Starting `high` at half of n sounds clever, since the square root of a big number is much smaller than half of it. But for n = 1, half of n rounded down is 0, so the range 0 to 0 can never reach the right answer, 1. Choose `low` and `high` so that the answer is certainly inside, even for the smallest inputs.',
      wrong: {
        javascript: `function squareRoot(n) {
  let low = 0
  let high = Math.floor(n / 2)
  let answer = 0
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (middle * middle <= n) {
      answer = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}

console.log(squareRoot(1))
`,
      },
      right: {
        javascript: `function squareRoot(n) {
  let low = 0
  let high = n
  let answer = 0
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (middle * middle <= n) {
      answer = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}

console.log(squareRoot(1))
`,
      },
    },
    {
      title: 'Keeping the wrong half after a yes',
      text: 'For the largest number that passes, a pass means “this one works, try bigger”, so `low` moves up. For the smallest number that passes, a pass means “this one works, try smaller”, so `high` moves down. Mixing them up gives an answer from the wrong end of the yeses. Before writing the code, say out loud which end you want.',
    },
  ],

  applications: [
    {
      title: 'Finding where something broke',
      text: 'When a program worked in an old version and fails in the newest, “is this version broken?” is no, no, …, yes, yes along its history. Git’s bisect command searches on the answer: it asks you to test the version halfway between, and halves the history each time, so even thousands of versions need only a dozen or so tests.',
    },
    {
      title: 'The largest size that fits',
      text: 'A program fitting text into a box can search on the answer for the largest font size whose text still fits, because a bigger font never takes less room. Each guess lays the text out once and checks whether it fits.',
    },
    {
      title: 'Solving equations by halving',
      text: 'Mathematicians call the same idea the bisection method. It finds where an unbroken curve crosses zero by halving a range of decimals, keeping the half where the sign changes, until the range is as small as needed.',
    },
  ],

  interview: [
    {
      id: 'searching-on-the-answer-when',
      level: 'beginner',
      type: 'concept',
      question: 'What does a problem need before you can binary search on its answer?',
      expects:
        'A range of possible answers with known ends, and a yes-or-no test for one candidate that is monotonic over that range, so that the answers change only once. Then binary search finds the place where they change: the largest yes or the smallest yes. The cost is about log₂ of the range times the cost of one test.',
      approach: 'Think about what plain binary search relies on in a sorted array, and what plays that part when there is no array.',
      steps: [
        'Name the range: a low and a high that surely contain the answer.',
        'Write a test that says whether one candidate works.',
        'Check that the test is monotonic: once it changes, it never changes back.',
        'Decide whether you want the last yes or the first yes, and halve accordingly.',
      ],
      why: 'Binary search on an array works because the order lets one comparison speak for a whole half. A monotonic test does the same: one answer at the middle speaks for every candidate on one side of it.',
      alternatives: ['If the test is not monotonic, check every candidate in turn, or look for a different test that is.'],
      hints: ['What makes it safe to throw away half of a sorted array?', 'What would a test need to promise to play that part?'],
      followUps: ['How do you choose low and high for “the slowest speed that finishes on time”?', 'What is the cost if each test walks through a list of n items?'],
    },
    {
      id: 'searching-on-the-answer-hundred',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `const n = 100
let low = 0
let high = n
let answer = 0
let guesses = 0
while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  guesses = guesses + 1
  if (middle * middle <= n) {
    answer = middle
    low = middle + 1
  } else {
    high = middle - 1
  }
}
console.log(answer)
console.log(guesses)
`,
      },
      expects: 'It prints 10 and then 7. The guesses are 50, 24, 11, 5, 8, 9 and 10; the last three fit, and 10 × 10 = 100 is exactly n, so the answer is 10.',
      approach: 'Keep a small table of low, high and middle, and write fits or too big beside each guess.',
      steps: [
        '0 to 100: middle 50, too big. 0 to 49: middle 24, too big. 0 to 23: middle 11, 121 is too big.',
        '0 to 10: middle 5, 25 fits, so answer is 5 and low is 6.',
        '6 to 10: middle 8 fits, then 9 to 10: middle 9 fits, then 10 to 10: middle 10, 100 fits.',
        'low becomes 11, past high: seven guesses, answer 10.',
      ],
      why: 'The test uses `<=`, so a perfect square passes, and the search keeps going higher until the range is empty. It never stops early, even on an exact square.',
      alternatives: [],
      hints: ['Which guesses are too big?', 'Does 10 × 10 pass a test that uses <=?'],
      followUps: ['How many guesses at most for any n up to 1,000?', 'What would it print with < instead of <=?'],
    },
    {
      id: 'searching-on-the-answer-first-bad',
      level: 'intermediate',
      type: 'coding',
      question: 'Versions 1 to n of a program were released in order. From some version on, every version is broken. Given n and a function isBroken(version), return the first broken version, calling isBroken as few times as possible. Version n is known to be broken. Write it as `firstBroken(n, isBroken)`: the starter’s `check` breaks every version from a given one on, and fails a test that calls isBroken far more often than needed.',
      expects:
        'isBroken is monotonic over 1 to n: no, no, …, yes, yes. Binary search for the smallest yes: on a yes, record the middle and look left; on a no, look right. About log₂ n calls, O(1) space.',
      approach: 'Write out isBroken for every version: it is false, then true. You want the first true.',
      steps: [
        'Set low to 1, high to n and answer to n, which is known to be broken.',
        'While low <= high, test the middle version.',
        'If it is broken, record it and set high = middle − 1 to look for an earlier one.',
        'If not, the first broken one is later: low = middle + 1.',
        'Return the record.',
      ],
      code: {
        javascript: `function firstBroken(n, isBroken) {
  let low = 1
  let high = n
  let answer = n
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (isBroken(middle)) {
      answer = middle
      high = middle - 1
    } else {
      low = middle + 1
    }
  }
  return answer
}

// Helpers: do not change these.
let calls = 0
let firstBad = 1

function isBroken(version) {
  calls = calls + 1
  return version >= firstBad
}

function check(n, bad) {
  calls = 0
  firstBad = bad
  const answer = firstBroken(n, isBroken)
  let allowed = 2
  for (let size = n; size > 1; size = Math.floor(size / 2)) {
    allowed = allowed + 2
  }
  if (calls > allowed) {
    return 'too many calls: ' + calls
  }
  return answer
}

console.log(check(100, 37))
console.log(calls)
`,
      },
      why: 'Once a version is broken, every later one is too, so the test is monotonic, and each call rules out half of the versions still possible. For 100 versions, this example needs 7 calls.',
      complexity: { time: 'O(log n) calls to isBroken.', space: 'O(1).' },
      alternatives: ['Test versions 1, 2, 3, … in turn: O(n) calls, which is what bisecting avoids.'],
      hints: ['Write out isBroken for each version: what does the row of answers look like?', 'Is this the first yes or the last yes?'],
      run: {
        kind: 'function',
        functionName: 'check',
        starter: {
          javascript: `function firstBroken(n, isBroken) {
  // Return the first broken version, calling isBroken as few times as possible.
  return n
}

// Helpers: do not change these.
let calls = 0
let firstBad = 1

function isBroken(version) {
  calls = calls + 1
  return version >= firstBad
}

function check(n, bad) {
  calls = 0
  firstBad = bad
  const answer = firstBroken(n, isBroken)
  let allowed = 2
  for (let size = n; size > 1; size = Math.floor(size / 2)) {
    allowed = allowed + 2
  }
  if (calls > allowed) {
    return 'too many calls: ' + calls
  }
  return answer
}
`,
        },
        tests: [
          { args: [100, 37], returns: 37 },
          { args: [1, 1], returns: 1 },
          { args: [5, 1], returns: 1 },
          { args: [5, 5], returns: 5 },
          { args: [2, 2], returns: 2 },
          { args: [1000000, 654321], returns: 654321 },
        ],
      },
      followUps: ['What if testing one version takes an hour?', 'What if some versions cannot be tested at all?'],
    },
    {
      id: 'searching-on-the-answer-walk-out',
      level: 'intermediate',
      type: 'complexity',
      question: 'This counts the copies of a target in a sorted array: a binary search finds one copy, then two loops walk out to the ends of the run of copies. How do the time and the extra memory grow with n, the length of the array, in the worst case?',
      snippet: {
        javascript: `function countCopies(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      let left = middle
      while (left > 0 && numbers[left - 1] === target) {
        left--
      }
      let right = middle
      while (right < numbers.length - 1 && numbers[right + 1] === target) {
        right++
      }
      return right - left + 1
    }
    if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return 0
}

console.log(countCopies([1, 3, 3, 3, 5], 3))
`,
      },
      expects:
        'The binary search part is O(log n), but the walk out visits every copy. In the worst case almost every number is the target, so the walks visit about n places: O(n) time. The extra memory is a few variables: O(1). Two binary searches, one for the first copy and one for the first value after the copies, count them in O(log n) whatever the input.',
      approach: 'Cost the two parts apart, then pick the input that makes the bigger part as big as it can be.',
      steps: [
        'The halving loop runs at most about log₂ n times before it finds a copy or gives up.',
        'The two walks then take one step for each copy of the target beside the one found.',
        'If the array is all copies, such as n 3s, the walks take n − 1 steps in all: O(n), which outgrows the O(log n) search.',
        'Only low, high, middle, left and right are kept: O(1) extra memory.',
      ],
      why: 'A walk costs one step per item it passes, so a binary search followed by a walk is only as fast as the walk. The cost depends on the number of copies, and in the worst case that is nearly all of n.',
      complexity: { time: 'O(n) in the worst case: the walks pass every copy of the target. O(log n) when there are few copies.', space: 'O(1): a few variables.' },
      answer: { time: 'linear', space: 'constant' },
      alternatives: ['Binary search twice: once for the first position holding the target, once for the first position holding something bigger. The count is the difference, in O(log n) time and O(1) memory.'],
      hints: ['Which input makes the two inner loops run for longest?', 'With every number equal to the target, how many places do the walks visit?'],
      followUps: ['Write the version with two binary searches. Why is it O(log n) even when every number is the target?', 'What is the best case for the code above?'],
    },
  ],

  exercises: [
    {
      id: 'searching-on-the-answer-cube-root',
      title: 'The whole-number cube root',
      level: 'intermediate',
      kind: 'function',
      functionName: 'cubeRoot',
      prompt: [
        'Write a function `cubeRoot(n)` that returns the largest whole number x with x × x × x ≤ n.',
        'Search on the answer: the possible answers are 0 to n, and the test “is x × x × x at most n?” is monotonic.',
      ],
      examples: [
        { input: 'cubeRoot(27)', output: '3' },
        { input: 'cubeRoot(26)', output: '2', note: '2 × 2 × 2 is 8, which fits; 3 × 3 × 3 is 27, which does not.' },
      ],
      constraints: ['n is a whole number from 0 to 1,000,000.'],
      starter: {
        javascript: `function cubeRoot(n) {
  return 0
}
`,
      },
      tests: [
        { args: [0], returns: 0 },
        { args: [1], returns: 1 },
        { args: [26], returns: 2 },
        { args: [27], returns: 3 },
        { args: [1000], returns: 10 },
        { args: [1000000], returns: 100 },
      ],
      hints: [
        'Copy the shape of squareRoot from the lesson.',
        'Only the test changes: `middle * middle * middle <= n`.',
        'When the middle passes, record it and move low to middle + 1; otherwise move high to middle - 1.',
      ],
      solutions: [
        {
          title: 'Count up from 0',
          code: {
            javascript: `function cubeRoot(n) {
  let x = 0
  while ((x + 1) * (x + 1) * (x + 1) <= n) {
    x = x + 1
  }
  return x
}
`,
          },
          explanation: 'Keep going up while the next number still fits. It is correct and simple, but it makes one check for every number up to the answer: 101 checks for n = 1,000,000.',
          complexity: { time: 'O(∛n) checks.', space: 'O(1).' },
        },
        {
          title: 'Search on the answer',
          code: {
            javascript: `function cubeRoot(n) {
  let low = 0
  let high = n
  let answer = 0
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (middle * middle * middle <= n) {
      answer = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}
`,
          },
          explanation:
            'The answers to “does x fit?” are yes up to the cube root and no after it, so halving the range 0 to n finds the last yes. For n = 1,000,000 that is at most 20 guesses.',
          complexity: { time: 'O(log n) guesses.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'searching-on-the-answer-slowest-speed',
      title: 'The slowest speed that finishes on time',
      level: 'advanced',
      kind: 'function',
      functionName: 'slowestSpeed',
      prompt: [
        'You must read some chapters within a number of hours. You read one chapter at a time at a steady speed of a whole number of pages an hour, and after finishing a chapter you rest until the next hour starts. So a chapter of `pages` pages takes `Math.ceil(pages / speed)` hours: the division rounded up.',
        'Write a function `slowestSpeed(chapters, hours)` that returns the smallest speed that gets every chapter read within `hours` hours.',
      ],
      examples: [
        { input: 'slowestSpeed([30, 11, 23, 4, 20], 8)', output: '15', note: 'At 15 pages an hour: 2 + 1 + 2 + 1 + 2 = 8 hours. At 14 it takes 9.' },
        { input: 'slowestSpeed([30, 11, 23, 4, 20], 5)', output: '30' },
      ],
      constraints: ['There is at least one chapter, of at least one page.', 'hours is at least the number of chapters, so the fastest speed needed is the longest chapter.'],
      starter: {
        javascript: `function slowestSpeed(chapters, hours) {
  return 1
}
`,
      },
      tests: [
        { args: [[30, 11, 23, 4, 20], 8], returns: 15 },
        { args: [[30, 11, 23, 4, 20], 5], returns: 30 },
        { args: [[30, 11, 23, 4, 20], 100], returns: 1 },
        { args: [[7], 1], returns: 7 },
        { args: [[7], 3], returns: 3 },
        { args: [[3, 6, 7, 11], 8], returns: 4 },
      ],
      hints: [
        'Write a test first: given a speed, add up `Math.ceil(pages / speed)` for every chapter and compare with hours.',
        'Is the test monotonic? If a speed is fast enough, is every faster speed fast enough too?',
        'Search speeds from 1 to the longest chapter. On a yes, record the speed and look slower (high = middle - 1); on a no, look faster.',
      ],
      solutions: [
        {
          title: 'Try every speed from 1 upwards',
          code: {
            javascript: `function slowestSpeed(chapters, hours) {
  let speed = 1
  while (!fastEnough(chapters, hours, speed)) {
    speed = speed + 1
  }
  return speed
}

function fastEnough(chapters, hours, speed) {
  let needed = 0
  for (const pages of chapters) {
    needed = needed + Math.ceil(pages / speed)
  }
  return needed <= hours
}
`,
          },
          explanation:
            'Check 1, 2, 3 and so on until a speed is fast enough. It always finishes, because a speed equal to the longest chapter reads every chapter in one hour each. But each check walks through every chapter, and there can be as many checks as pages in the longest chapter.',
          complexity: { time: 'O(n × m) for n chapters and a longest chapter of m pages.', space: 'O(1).' },
        },
        {
          title: 'Search on the answer',
          code: {
            javascript: `function slowestSpeed(chapters, hours) {
  let low = 1
  let high = 1
  for (const pages of chapters) {
    if (pages > high) {
      high = pages
    }
  }
  let answer = high
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (fastEnough(chapters, hours, middle)) {
      answer = middle
      high = middle - 1
    } else {
      low = middle + 1
    }
  }
  return answer
}

function fastEnough(chapters, hours, speed) {
  let needed = 0
  for (const pages of chapters) {
    needed = needed + Math.ceil(pages / speed)
  }
  return needed <= hours
}
`,
          },
          explanation:
            'The answers to “is this speed fast enough?” are no up to some speed and yes from then on, so the test is monotonic and the smallest yes can be found by halving. The answer is somewhere from 1 to the longest chapter, which is always fast enough. Each guess walks through the chapters once.',
          complexity: { time: 'O(n log m) for n chapters and a longest chapter of m pages.', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'search-on-answer',
    input: { n: 40 },
    intro: 'The whole-number square root of 40, as in the lesson. There is no array: watch low and high close in on the place where “fits” turns into “too big”.',
  },

  experiment: {
    visualizer: 'search-on-answer',
    intro: 'Choose n and find its whole-number square root by halving. The result compares the guesses made with the checks that counting up from 0 would need.',
    tasks: [
      'Use n = 49, a perfect square. Predict the answer and whether the last guess fits or is too big, then check.',
      'Use n = 0 and then n = 1. Predict how many guesses each needs before you run them.',
      'Use n = 1000. Predict the most guesses it can need, then count them.',
      'Use n = 99 and then n = 100. Predict whether the answers differ, and by how much.',
    ],
  },

  quiz: [
    {
      id: 'searching-on-the-answer-quiz-twenty',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function squareRoot(n) {
  let low = 0
  let high = n
  let answer = 0
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (middle * middle <= n) {
      answer = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}

console.log(squareRoot(20))
console.log(squareRoot(0))
`,
      },
      answer: ['4', '0'],
      why: '4 × 4 = 16 is at most 20 and 5 × 5 = 25 is not, so the last yes is 4; the guesses are 10, 4, 7 and 5. For 0, the only possible answer is 0, which fits.',
    },
    {
      id: 'searching-on-the-answer-quiz-monotonic',
      type: 'choice',
      question: 'Which of these tests is monotonic for x = 0, 1, 2, …, 100?',
      options: [
        { text: 'Is x × x at most 50?', correct: true, why: 'Yes for 0 to 7, then no from 8 on: once a square is too big, every bigger square is too big as well.' },
        { text: 'Is x even?', why: 'The answers go yes, no, yes, no: they switch back every time.' },
        { text: 'Is x × x from 20 to 60?', why: 'No for 0 to 4, yes for 5 to 7, then no again: the answer changes twice.' },
        { text: 'Does x end in 7?', why: 'Yes only for 7, 17, 27 and so on, with noes in between: the answer keeps switching back.' },
      ],
    },
    {
      id: 'searching-on-the-answer-quiz-blank',
      type: 'blank',
      question: 'The middle passes the test, so it might be the answer, but a bigger number might pass too. Fill in the gap.',
      code: {
        javascript: `function squareRoot(n) {
  let low = 0
  let high = n
  let answer = 0
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (middle * middle <= n) {
      answer = middle
      low = ___
    } else {
      high = middle - 1
    }
  }
  return answer
}

console.log(squareRoot(40))
console.log(squareRoot(49))
`,
      },
      answers: ['middle + 1', 'middle+1', '1 + middle'],
      prints: ['6', '7'],
      why: 'The middle has been recorded in answer, so the search can move past it and look only at bigger numbers. Moving low to the middle itself could keep the same middle for ever.',
    },
    {
      id: 'searching-on-the-answer-quiz-bug',
      type: 'bug',
      question: 'This should print 6, the whole-number square root of 40. It prints 0. Which line is wrong?',
      code: {
        javascript: `const n = 40
let low = 0
let high = n
let answer = 0
while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  if (middle * middle <= n) {
    answer = middle
    high = middle - 1
  } else {
    high = middle - 1
  }
}
console.log(answer)
`,
      },
      line: 9,
      fixed: {
        javascript: `const n = 40
let low = 0
let high = n
let answer = 0
while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  if (middle * middle <= n) {
    answer = middle
    low = middle + 1
  } else {
    high = middle - 1
  }
}
console.log(answer)
`,
      },
      fixedPrints: ['6'],
      why: 'After a pass, the code looks lower, so it keeps finding smaller numbers that also pass, all the way down to 0. For the largest number that passes, a pass must move low up: `low = middle + 1`.',
    },
    {
      id: 'searching-on-the-answer-quiz-guesses',
      type: 'choice',
      question: 'At most how many guesses does the square root search need for any n from 0 to 1,000?',
      options: [
        { text: '10', correct: true, why: 'The range 0 to n holds at most 1,001 numbers, and 1,001 can be halved about 10 times before nothing is left.' },
        { text: '32', why: 'That is about how many numbers counting up from 0 would check for n = 1,000. Halving needs far fewer.' },
        { text: '500', why: 'Halving does not look at half the numbers; each guess throws half of the range away.' },
        { text: '1,001', why: 'That is the size of the whole range. The search looks at only one number in each half it keeps.' },
      ],
    },
    {
      id: 'searching-on-the-answer-quiz-order',
      type: 'order',
      question: 'Put the guesses of the square root search for n = 40 in order.',
      steps: [
        'Guess 20: 400 is too big.',
        'Guess 9: 81 is too big.',
        'Guess 4: 16 fits.',
        'Guess 6: 36 fits.',
        'Guess 7: 49 is too big, and the answer is 6.',
      ],
      why: 'The range starts as 0 to 40, so the first middle is 20. Each guess halves what is left: 0 to 19 gives 9, 0 to 8 gives 4, 5 to 8 gives 6, and 7 to 8 gives 7.',
    },
  ],

  takeaways: [
    'Binary search does not need an array: it needs a range of possible answers and a yes-or-no test for each one.',
    'The test must be monotonic: its answer changes at most once, from yes to no or from no to yes, and never switches back.',
    'Search on the answer finds where the answers change: the largest number that passes, or the smallest.',
    'Choose low and high so that the answer is certainly between them, even for the smallest inputs.',
    'A range of r possible answers needs about log₂ r guesses, each costing one test: 10 guesses for a range of a thousand.',
  ],

  related: [
    { lesson: 'binary-search-variations', why: 'The first and last occurrence searches, which this lesson uses in disguise.' },
    { lesson: 'binary-search', why: 'The halving method itself, on a sorted array.' },
    { lesson: 'common-growth-rates', why: 'Why log₂ of the range grows so slowly.' },
    { module: 'greedy', why: 'Many answer tests, such as “is this speed fast enough?”, are quick checks of one choice.' },
  ],
}
