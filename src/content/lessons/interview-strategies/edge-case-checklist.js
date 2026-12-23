// Lesson 3 of "Interview problem-solving strategies". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'edge-case-checklist',
  module: 'interview-strategies',
  title: 'The edge case checklist: inputs that break code',
  summary:
    'Code that passes the example can still fail on an empty list, one item, all negative numbers or a value on a limit, so go down the same checklist of awkward inputs before you code and again when you test.',

  terms: [
    {
      term: 'happy path',
      meaning: 'The ordinary input, such as the example in a problem, on which code does what was intended and nothing unusual happens.',
    },
    {
      term: 'boundary value',
      meaning:
        'A value at the very edge of what is allowed, or of where code changes what it does: the smallest or largest allowed, the first or last position, and the values just either side of a limit.',
    },
  ],

  intro: [
    'The first lesson of this module gave you seven steps. Step 3 was to consider the edge cases, and step 7 was to test. This lesson goes deeper into both, because they are where answers that look right most often turn out to be wrong.',
    'You have met edge cases in almost every lesson: an empty list, a window longer than the list, a target that is not there. What is new here is a habit. Instead of hoping that you think of them, you go down the same short checklist every time, once before you write the code and once after.',
  ],

  why: [
    'Most code is written with one input in mind: the example in the problem. On that input the code does what you meant. That ordinary input is called the **happy path**, and almost any attempt works on it. The inputs that break code are the others: nothing at all, a single item, every item the same, every number below zero, a value exactly on a limit.',
    'Interviewers know this. They often ask “what would you test?”, or quietly try an empty list on your code, because it shows whether you check your own work. Finding a bug yourself, before they point at it, is one of the strongest things you can show. At work, too, the inputs nobody tried are where real bugs hide: a report that breaks on a day with no sales, a game that fails when one player is left.',
  ],

  analogy: [
    'Before every flight, a pilot goes down a printed checklist: fuel, flaps, instruments, doors. They do it on their thousandth flight as carefully as on their first, and on a calm, clear morning as carefully as before a storm. They do not trust their memory, because the item that gets skipped is the one that causes trouble, and a calm day is exactly when it gets skipped.',
    'The edge case checklist is the same thing for code. The example in the problem is the calm, clear morning: the code flies fine. The checklist makes you try the bad weather on purpose: no items, one item, items all the same, numbers below zero, the very edge of what is allowed. The same list, for every problem, whatever the weather.',
  ],

  beginner: [
    'Here is the checklist. For a function that takes a list, try each of these, and say what the right answer is before you run anything.',
    {
      type: 'list',
      items: [
        'Empty: no items at all, `[]`, or an empty string.',
        'One item: the smallest list that holds anything.',
        'Two items: the smallest list with a pair.',
        'All the same: every item equal, such as `[7, 7, 7]`, and repeats in general.',
        'Negative numbers and zero: all negative, a mix, and 0 itself.',
        'Order: sorted, sorted the other way, and the answer at the very start or end.',
        'Limits: the smallest and largest values the problem allows, and just past them.',
        'No answer: a target that is not there, or a list too short to have one.',
        'Big: the largest input allowed. Does it finish in time?',
      ],
    },
    'You met this function in the lesson on tracing code. It should return the largest number in a list, and it starts `best` at 0:',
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

console.log(largest([4, 9, 2]))
console.log(largest([-5, -2, -9]))
`,
      },
      caption: 'Prints 9, then 0, which is not in the list.',
    },
    'The example, `[4, 9, 2]`, is the happy path, and it passes. Now go down the checklist and write the right answer next to what the code gives:',
    {
      type: 'table',
      caption: 'The checklist, run on the function that starts best at 0',
      head: ['Check', 'Input', 'Right answer', '`largest` gives'],
      rows: [
        ['The example', '`[4, 9, 2]`', '9', '9'],
        ['Empty', '`[]`', 'no answer: ask', '0'],
        ['One item', '`[-3]`', '-3', '0'],
        ['Two items', '`[5, 8]`', '8', '8'],
        ['All the same', '`[7, 7, 7]`', '7', '7'],
        ['All negative', '`[-5, -2, -9]`', '-2', '0'],
        ['Mixed', '`[-4, 6, -1]`', '6', '6'],
      ],
    },
    'Three checks fail, and they have something in common: no number in the list is above 0. Starting at 0 was a guess about the input, and the checklist found where the guess is wrong. The fix is to start from a number that really is in the list, the first one, and to decide what an empty list gives. The problem does not say, so you ask a clarifying question: “for an empty list, should I return null, or can I assume there is at least one number?”',
    {
      type: 'code',
      code: {
        javascript: `function largest(numbers) {
  if (numbers.length === 0) {
    return null
  }
  let best = numbers[0]
  for (const number of numbers) {
    if (number > best) {
      best = number
    }
  }
  return best
}

console.log(largest([-5, -2, -9]))
console.log(largest([-3]))
console.log(largest([]))
`,
      },
      caption: 'Prints -2, then -3, then null.',
    },
    'The other kind of input on the list needs a name of its own. A **boundary value** is a value at the very edge of what is allowed, or of where the code changes what it does. If a score of 50 or more passes a test, the boundary is 50, and the values to try are 49, 50 and 51: just below, on it, and just above. Code that says `score > 50` instead of `score >= 50` gets 49 and 51 right and 50 wrong, so ordinary scores such as 30 and 80 would never catch it.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the checklist',
      text: 'A pilot does not skip “doors closed” because the doors are nearly always closed. You do not skip “empty list” because the example has three numbers. The checks that feel pointless are the ones that catch the rare day something is wrong.',
    },
  ],

  technical: [
    'To find the boundary values of a problem, read every limit: in the problem (“k is from 1 to n”), in the input (“the list may be empty”) and in your own code (every `<` or `<=`, every `length - 1`). Test on each limit, just inside it and just outside it. For the positions of a list of n items that means 0, n − 1 and n; for a window of k items, k = 1, k = n and k = n + 1.',
    'JavaScript rarely stops with an error on an edge case. More often it gives a quiet wrong answer:',
    {
      type: 'list',
      items: [
        'Reading past the end is not an error: `[][0]` and `numbers[numbers.length]` are `undefined`.',
        'A comparison with `undefined` is always false, so `undefined > 3` quietly takes the “no” branch.',
        '`0 / 0` is `NaN`, “not a number”, so the average of an empty list is NaN.',
        '`-Infinity` is smaller than every number, so it is a safe start for a largest so far; 0 is not.',
        '`sort()` with no comparator compares as text: `[10, 9, 1]` becomes `[1, 10, 9]`.',
        'Recursion that makes one call for each item fails on a long list with a stack overflow.',
      ],
    },
    'When the problem does not say what an edge case should give, choose an answer and agree it with the interviewer: `null` for “no answer”, 0 for “nothing to count”, an empty list for “nothing found”. Put that check first, at the top of the function, so that the rest of the code can assume an ordinary input.',
    'Testing, step 7, is the same checklist run against the code you wrote. Work out each right answer by hand first: a test whose answer you read off the code agrees with the bug. In an interview there is rarely time for everything, so pick the two or three checks most likely to break your code, usually an empty input, one item and the boundary value of your main loop, and trace those out loud.',
    'The largest input tests time, not correctness. An O(n²) method on 100,000 items is 10 billion steps, far more than the time you have; an O(n) one is 100,000.',
  ],

  figures: [
    {
      figure: 'edge-checklist',
      caption:
        'The checklist run on the function that starts best at 0. The example passes, and so do two other checks, but the empty list, the single negative number and the all-negative list each get 0, the starting value, instead of the right answer.',
    },
  ],

  walkthrough: {
    intro:
      'Step 7 written as code: a checklist of inputs with their right answers, worked out by hand, run against the function that starts best at 0. Each check prints pass or FAIL.',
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

const checklist = [
  ['the example', [4, 9, 2], 9],
  ['empty', [], null],
  ['one item', [-3], -3],
  ['all negative', [-5, -2, -9], -2],
  ['mixed', [-4, 6, -1], 6],
  ['all the same', [7, 7, 7], 7],
]

for (const [name, input, wanted] of checklist) {
  const got = largest(input)
  if (got === wanted) {
    console.log('pass: ' + name)
  } else {
    console.log('FAIL: ' + name + ', got ' + got + ', wanted ' + wanted)
  }
}
`,
    },
    steps: [
      { lines: [11, 18], text: 'The checklist: six inputs, each with a name and the right answer, worked out by hand first. The first is the example, the happy path. For the empty list, null was agreed with the interviewer.' },
      { lines: [20, 21], text: 'Take the first check, the example [4, 9, 2], and call largest on it.' },
      { lines: [1, 2], text: 'Inside largest, best starts at 0: the guess this checklist is about to test.' },
      { lines: [3, 8], text: '4 beats 0 and 9 beats 4; 2 does not beat 9. largest returns 9.' },
      { lines: [22, 23], text: '9 is the answer wanted, so print pass.' },
      { lines: [20, 25], text: 'The empty list: the loop body never runs, so largest returns the 0 it started with. 0 is not null: print FAIL with both answers.' },
      { lines: [20, 25], text: 'One item, [-3]: -3 does not beat 0, so best stays at 0. FAIL. The all-negative list fails the same way.' },
      { lines: [20, 23], text: 'Mixed, [-4, 6, -1], and all the same, [7, 7, 7], both have a number above 0, so both print pass.' },
    ],
    output: [
      'pass: the example',
      'FAIL: empty, got 0, wanted null',
      'FAIL: one item, got 0, wanted -3',
      'FAIL: all negative, got 0, wanted -2',
      'pass: mixed',
      'pass: all the same',
    ],
  },

  complexity: {
    time: {
      summary:
        'For the walkthrough’s code: largest looks at every number once, O(n) for a list of n numbers, so a checklist of c inputs costs O(c × n) in all. The badges are for one call of largest.',
      best: 'There is no lucky list: a later number could always be bigger, so every number is looked at.',
      average: 'One comparison for each of the n numbers, and sometimes an assignment.',
      worst: 'Numbers in increasing order change best every time: still one comparison and one assignment each.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The loop runs once for each number and does a fixed amount of work each time.',
        'Nothing lets it stop early: until the last number has been seen, any of them could be the largest.',
        'Each check is one call, so the checklist costs the sum of the lengths of its lists, which are tiny on purpose.',
      ],
    },
    space: {
      summary: 'Two variables, best and number, however long the list is.',
      growth: 'constant',
      why: [
        'largest builds nothing: it keeps the best so far and the number in hand.',
        'The checklist is the input to the tests, not memory the method needs.',
      ],
    },
  },

  prosCons: {
    pros: [
      'The same list every time, so you do not depend on remembering the awkward inputs under pressure.',
      'It finds bugs before the interviewer does, which shows that you check your own work.',
      'Thinking of edge cases before coding shapes the code: the empty-list check goes in first, not as a patch.',
      'Most checks are tiny inputs, so each can be traced by hand in under a minute.',
    ],
    cons: [
      'It takes time, and in an interview you must choose the few checks most likely to matter.',
      'A checklist only finds what is on it; a problem can have its own traps.',
      'Passing every check is evidence, not a proof that the code is right.',
    ],
  },

  mistakes: [
    {
      title: 'Testing only the example',
      text: 'The example in a problem is chosen to explain it, not to break your code. Code that passes it has passed the happy path and nothing more.',
    },
    {
      title: 'Reading the right answer off the code',
      text: 'Work out what each check should give before you run anything. If you accept what the code prints as right, the test agrees with the bug instead of catching it.',
    },
    {
      title: 'Testing near a boundary but not on it',
      text: 'A pass mark of 50 or more, written as `score > 50`, gets 30 and 80 right. Only the boundary value itself, 50, shows the bug. Test on every limit and just either side of it.',
      wrong: {
        javascript: `function passes(score) {
  return score > 50
}

console.log(passes(30) + ' ' + passes(80))
`,
      },
      right: {
        javascript: `function passes(score) {
  return score >= 50
}

console.log(passes(49) + ' ' + passes(50) + ' ' + passes(51))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Automated tests at work',
      text: 'Programming teams keep tests that run every time the code changes, and the tests for a function usually include its edge cases: an empty input, one item, the limits. A test written for a bug once found stays, so the bug cannot come back unnoticed.',
    },
    {
      title: 'Testing forms and limits',
      text: 'A sign-up form that accepts ages from 13 to 120 is tested with 12, 13, 120 and 121, and with the box left empty. Testers call choosing inputs this way boundary value analysis, and it is a standard way of picking tests.',
    },
    {
      title: 'Reviewing code',
      text: 'When programmers read each other’s code before it is accepted, “what if the list is empty?” is one of the questions they ask, for the same reason a pilot reads the checklist.',
    },
  ],

  interview: [
    {
      id: 'edge-case-checklist-which',
      level: 'beginner',
      type: 'concept',
      question:
        'You have written a function that takes a list of numbers. Before you say you are done, which inputs would you test it on, and why?',
      expects:
        'The example first, then inputs chosen on purpose: empty, one item, two items, all the same, negatives and zero, sorted and reversed, the answer first and last, the boundary values of every limit, no answer, and the largest size. Each with its right answer worked out by hand, and a question about what an empty list should give.',
      approach: 'Do not list random inputs. Go through the ways a list can be unusual: its size, its values, its order and its limits.',
      steps: [
        'Run the example first: the happy path should pass.',
        'Size: empty, one item, two items, and the largest allowed.',
        'Values: all equal, all negative, zero, and the smallest and largest allowed.',
        'Order: sorted, reversed, and the answer first or last.',
        'Say each right answer before running it, and ask what an empty list should give.',
      ],
      why: 'Code is written with the example in mind, so its bugs live in the inputs the example does not cover. A fixed checklist finds them without relying on luck or memory.',
      alternatives: [],
      hints: ['How can a list be unusual: how many items, which values, what order?', 'The smallest sizes are 0, 1 and 2. Which values would a starting value of 0 get wrong?'],
      followUps: ['If you had two minutes, which two checks would you trace by hand?', 'How would you check that the largest input allowed finishes in time?'],
    },
    {
      id: 'edge-case-checklist-streak',
      level: 'intermediate',
      type: 'debugging',
      question:
        'In a list of 1s (days you exercised) and 0s, this should return the length of the longest streak of 1s in a row. It returns 3 for the example, which is right. Find an input from the checklist that breaks it, then fix it.',
      snippet: {
        javascript: `function longestStreak(days) {
  let best = 0
  let run = 0
  for (const day of days) {
    if (day === 1) {
      run = run + 1
    } else {
      best = Math.max(best, run)
      run = 0
    }
  }
  return best
}

console.log(longestStreak([1, 1, 0, 1, 1, 1, 0]))
`,
      },
      expects:
        'A failing input found from the checklist, not by luck: a streak that reaches the end of the list, such as [1, 0, 1, 1, 1] (1, not 3) or [1, 1] (0, not 2). best only changes when a 0 ends a streak, and the last streak has no 0 after it. Fix: update best every time the streak grows.',
      approach: 'Ask where best changes, then which streak is never followed by the thing that changes it.',
      steps: [
        'best changes only in the else branch, when a 0 ends a streak.',
        'A streak that runs to the end of the list is never followed by a 0, so it is never counted.',
        'Checklist inputs that show it: the answer at the end, [1, 0, 1, 1, 1]; all the same, [1, 1].',
        'Fix: move `best = Math.max(best, run)` into the branch that grows the streak.',
      ],
      code: {
        javascript: `function longestStreak(days) {
  let best = 0
  let run = 0
  for (const day of days) {
    if (day === 1) {
      run = run + 1
      best = Math.max(best, run)
    } else {
      run = 0
    }
  }
  return best
}

console.log(longestStreak([1, 1, 0, 1, 1, 1, 0]))
console.log(longestStreak([1, 0, 1, 1, 1]))
console.log(longestStreak([1, 1]))
console.log(longestStreak([]))
`,
      },
      why: 'After the fix best is up to date after every 1, so the longest streak is counted however it ends: by a 0 or by the end of the list.',
      complexity: { time: 'O(n): one pass over the n days.', space: 'O(1): two counters.' },
      alternatives: ['Keep the loop as it was and add `best = Math.max(best, run)` once more after it, to count the last streak.'],
      hints: ['The example ends with a 0. What if it did not?', 'Which streak is never followed by the line that changes best?', 'Try [1, 1].'],
      followUps: ['What does the fixed function return for an empty list, and is that right?', 'How would you also return the day the longest streak starts?'],
    },
    {
      id: 'edge-case-checklist-rotate',
      level: 'advanced',
      type: 'coding',
      question:
        'Write `rotateRight(numbers, k)`: a new array with every item moved k places to the right, the items that fall off the end coming round to the front. `rotateRight([1, 2, 3, 4, 5], 2)` is `[4, 5, 1, 2, 3]`. k can be 0 or far larger than the length, and the list can be empty.',
      expects:
        'The edge cases handled before the loop: an empty list gives [] (and never reaches k % 0, which is NaN), and k becomes k % n, because moving every item n places puts it back. Then position i holds the item shift places before it, wrapping round. O(n) time and memory, whatever k is.',
      approach: 'Go down the checklist before writing code: empty, one item, k = 0, k = n, k bigger than n. Each tells you something the code must do.',
      steps: [
        'Empty list: nothing to move, and n is 0, so nothing may be divided by it. Return [].',
        'k = n moves every item all the way round, back to its place, so only k % n matters, even for a k of a billion.',
        'Build the result in order: position i gets the item at (i − shift + n) % n.',
        'Test: [1, 2, 3] with k = 3 gives [1, 2, 3], and with k = 7 gives [3, 1, 2]; [7] gives [7] for any k.',
      ],
      code: {
        javascript: `function rotateRight(numbers, k) {
  const n = numbers.length
  if (n === 0) {
    return []
  }
  const shift = k % n
  const result = []
  for (let i = 0; i < n; i++) {
    result.push(numbers[(i - shift + n) % n])
  }
  return result
}

console.log(rotateRight([1, 2, 3, 4, 5], 2))
`,
      },
      why: 'Moving every item n places brings it back, so k and k % n give the same result. Adding n before taking the remainder keeps the position from going below 0.',
      complexity: { time: 'O(n), whatever k is: one pass to build the result.', space: 'O(n) for the new array.' },
      alternatives: [
        'Move the last item to the front k times: correct, but O(n × k), hopeless when k is a billion.',
        'In place, with O(1) extra memory: turn the whole array round, then turn round the first shift items and the rest separately.',
      ],
      hints: ['What should happen when k equals the length of the list?', 'What is k % 0 in JavaScript?', 'Check for an empty list first, then reduce k with k % n.'],
      followUps: ['Can you do it in place, with O(1) extra memory?', 'How would you rotate to the left, or accept a negative k?'],
      run: {
        kind: 'function',
        functionName: 'rotateRight',
        starter: {
          javascript: `function rotateRight(numbers, k) {
  // Return a new array: every item moved k places right, wrapping round to the front.
  const result = []
  for (let i = 0; i < numbers.length; i++) {
    result.push(numbers[(i - k + numbers.length) % numbers.length])
  }
  return result
}
`,
        },
        tests: [
          { args: [[1, 2, 3, 4, 5], 2], returns: [4, 5, 1, 2, 3] },
          { args: [[], 3], returns: [] },
          { args: [[7], 1000000000], returns: [7] },
          { args: [[-2, 0, -2], 0], returns: [-2, 0, -2] },
          { args: [[1, 2, 3], 3], returns: [1, 2, 3] },
          { args: [[1, 2, 3], 7], returns: [3, 1, 2] },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'edge-case-checklist-spread',
      title: 'The spread of a list',
      level: 'beginner',
      kind: 'function',
      functionName: 'spread',
      prompt: [
        'Write `spread(numbers)`: the largest number in the list minus the smallest. For an empty list, return 0, because there is nothing to spread.',
        'Before you write it, go down the checklist. What should one item give? All the same? All negative?',
      ],
      examples: [
        { input: 'spread([3, 9, 4])', output: '6' },
        { input: 'spread([-5, -2, -9])', output: '7', note: 'The largest is -2 and the smallest is -9.' },
      ],
      constraints: ['0 to 20 whole numbers from -1000 to 1000.', 'Do not change the list you are given.'],
      starter: {
        javascript: `function spread(numbers) {
  let largest = 0
  let smallest = 0
  for (const number of numbers) {
    if (number > largest) {
      largest = number
    }
    if (number < smallest) {
      smallest = number
    }
  }
  return largest - smallest
}
`,
      },
      tests: [
        { args: [[3, 9, 4]], returns: 6 },
        { args: [[]], returns: 0 },
        { args: [[7]], returns: 0 },
        { args: [[-5, -2, -9]], returns: 7 },
        { args: [[4, 4, 4]], returns: 0 },
        { args: [[-3, 10]], returns: 13 },
      ],
      hints: [
        'Trace the starter on [3, 9, 4]. Where does its smallest come from?',
        'Start both largest and smallest at the first number, not at 0.',
        'Check for an empty list first, and return 0 before reading numbers[0].',
      ],
      solutions: [
        {
          title: 'One pass, starting from the first number',
          code: {
            javascript: `function spread(numbers) {
  if (numbers.length === 0) {
    return 0
  }
  let largest = numbers[0]
  let smallest = numbers[0]
  for (const number of numbers) {
    if (number > largest) {
      largest = number
    }
    if (number < smallest) {
      smallest = number
    }
  }
  return largest - smallest
}
`,
          },
          explanation:
            'The empty list is handled first, so numbers[0] is a real number when it is read. Starting both values there means neither can be a number that is not in the list, which is what broke the starter.',
          complexity: { time: 'O(n): one pass.', space: 'O(1): two variables.' },
        },
        {
          title: 'Sort a copy, then subtract the ends',
          code: {
            javascript: `function spread(numbers) {
  if (numbers.length === 0) {
    return 0
  }
  const sorted = numbers.slice()
  sorted.sort((a, b) => a - b)
  return sorted[sorted.length - 1] - sorted[0]
}
`,
          },
          explanation:
            'Sorted, the smallest number is first and the largest last. Short and hard to get wrong, but the sort costs more than one pass.',
          complexity: { time: 'O(n log n) for the sort.', space: 'O(n) for the copy.' },
        },
      ],
    },
    {
      id: 'edge-case-checklist-second',
      title: 'The second-largest value',
      level: 'intermediate',
      kind: 'function',
      functionName: 'secondLargest',
      prompt: [
        'Write `secondLargest(numbers)`: the second-largest different value in the list, or `null` if there is none. In [3, 9, 9, 4] the largest is 9, and the second-largest different value is 4, not the other 9.',
        'Repeats, a list of one value, an empty list and negative numbers are all allowed.',
      ],
      examples: [
        { input: 'secondLargest([3, 9, 9, 4])', output: '4' },
        { input: 'secondLargest([5, 5])', output: 'null', note: 'There is only one different value, so there is no second.' },
      ],
      constraints: ['0 to 20 whole numbers from -1000 to 1000.', 'Do not change the list you are given.'],
      starter: {
        javascript: `function secondLargest(numbers) {
  const sorted = numbers.slice()
  sorted.sort((a, b) => a - b)
  return sorted[sorted.length - 2]
}
`,
      },
      tests: [
        { args: [[3, 9, 9, 4]], returns: 4 },
        { args: [[]], returns: null },
        { args: [[5]], returns: null },
        { args: [[5, 5]], returns: null },
        { args: [[-2, -7, -1]], returns: -2 },
        { args: [[1, 2]], returns: 1 },
      ],
      hints: [
        'The starter passes the happy path of different numbers. Try it on [3, 9, 9, 4], then on [5].',
        'Sort a copy and look back from the end, skipping every value equal to the largest.',
        'Or keep two values in one pass, the largest and the second so far, both starting at -Infinity. A number equal to the largest changes neither. At the end, a second still at -Infinity means null.',
      ],
      solutions: [
        {
          title: 'Sort a copy, then step back past the repeats',
          code: {
            javascript: `function secondLargest(numbers) {
  const sorted = numbers.slice()
  sorted.sort((a, b) => a - b)
  const largest = sorted[sorted.length - 1]
  for (let i = sorted.length - 2; i >= 0; i--) {
    if (sorted[i] !== largest) {
      return sorted[i]
    }
  }
  return null
}
`,
          },
          explanation:
            'After sorting, every copy of the largest value sits at the end. Stepping back, the first value that differs from the largest is the answer. For an empty list or a single value the loop finds nothing: null.',
          complexity: { time: 'O(n log n) for the sort.', space: 'O(n) for the copy.' },
        },
        {
          title: 'One pass with two values',
          code: {
            javascript: `function secondLargest(numbers) {
  let first = -Infinity
  let second = -Infinity
  for (const number of numbers) {
    if (number > first) {
      second = first
      first = number
    } else if (number < first && number > second) {
      second = number
    }
  }
  if (second === -Infinity) {
    return null
  }
  return second
}
`,
          },
          explanation:
            'A new largest pushes the old one down to second; a number below the largest can only improve second; a number equal to the largest does nothing, which keeps [5, 5] from answering 5. A second still at -Infinity at the end means there was none.',
          complexity: { time: 'O(n): one pass.', space: 'O(1): two variables.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'largest-bug',
    input: { numbers: [-5, -2, -9] },
    intro: 'The function that starts best at 0, run on the all-negative check. Watch best stay at 0 through every comparison, then read the verdict at the end: code that looks fine, broken by an input nobody tried.',
  },

  experiment: {
    visualizer: 'largest-bug',
    intro: 'The same code, with the input in your hands. Go down the checklist one input at a time: before each run, say the right answer and what you think the code will print.',
    tasks: [
      'Choose “An empty list”. Predict what the code prints, and whether that is an answer at all. Then run it.',
      'Choose “One negative number”. Predict what is printed for -3, then check. Which line of the code is to blame?',
      'Choose “Mixed”. Predict whether the bug shows this time, then run it. What does a list need for the bug to stay hidden?',
      'Type -3, 0, -7, whose largest number is 0. Predict whether the code gets it right, and say why this list sits exactly on the boundary of the bug.',
    ],
  },

  quiz: [
    {
      id: 'edge-case-checklist-quiz-average',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function average(numbers) {
  let total = 0
  for (const number of numbers) {
    total = total + number
  }
  return total / numbers.length
}

console.log(average([4, 8]))
console.log(average([]))
`,
      },
      answer: ['6', 'NaN'],
      why: '[4, 8] adds up to 12, and 12 ÷ 2 is 6. The empty list leaves total at 0 and has length 0, so the function works out 0 / 0, which is NaN, “not a number”. There is no error: just a quiet answer that is not a number.',
    },
    {
      id: 'edge-case-checklist-quiz-window',
      type: 'choice',
      question: 'A function takes a list of n numbers and a window size k, which the problem says is from 1 to n. Which values of k test its boundary values?',
      options: [
        {
          text: '1 and n, and n + 1 to see what happens just outside.',
          correct: true,
          why: 'The edges of the range are 1 and n, and n + 1 checks that a k just past the limit is handled.',
        },
        { text: '2 and 3, two ordinary sizes.', why: 'Ordinary sizes are the happy path: they show the code can work, not where it stops.' },
        { text: '0 and 1000.', why: 'These are outside the limits but far from them; a bug at exactly k = n would not show.' },
        { text: 'Only n, the largest.', why: 'n is one edge, but k = 1 is the other, and just outside is worth a check too.' },
      ],
    },
    {
      id: 'edge-case-checklist-quiz-last-window',
      type: 'bug',
      question: 'This should print 6: with k = 3, the only window of [1, 2, 3] is the whole list. It prints -Infinity. Which line is wrong?',
      code: {
        javascript: `function largestWindow(numbers, k) {
  let best = -Infinity
  for (let start = 0; start + k < numbers.length; start++) {
    let sum = 0
    for (let i = start; i < start + k; i++) {
      sum = sum + numbers[i]
    }
    best = Math.max(best, sum)
  }
  return best
}

console.log(largestWindow([1, 2, 3], 3))
`,
      },
      line: 3,
      fixed: {
        javascript: `function largestWindow(numbers, k) {
  let best = -Infinity
  for (let start = 0; start + k <= numbers.length; start++) {
    let sum = 0
    for (let i = start; i < start + k; i++) {
      sum = sum + numbers[i]
    }
    best = Math.max(best, sum)
  }
  return best
}

console.log(largestWindow([1, 2, 3], 3))
`,
      },
      fixedPrints: ['6'],
      why: 'The last window starts where start + k equals the length exactly, so `<` stops one window early. On a long list that may go unnoticed, but at the boundary value k = n it is the only window.',
    },
    {
      id: 'edge-case-checklist-quiz-start',
      type: 'blank',
      question: 'Fill in the gap so that the function is right for every input on the checklist. It should print -2, then -3, then null.',
      code: {
        javascript: `function largest(numbers) {
  if (numbers.length === 0) {
    return null
  }
  let best = ___
  for (const number of numbers) {
    if (number > best) {
      best = number
    }
  }
  return best
}

console.log(largest([-5, -2, -9]))
console.log(largest([-3]))
console.log(largest([]))
`,
      },
      answers: ['numbers[0]', '-Infinity'],
      prints: ['-2', '-3', 'null'],
      why: 'Starting at 0 assumes some number is at least 0. The first number is always a real candidate, and -Infinity is smaller than every number, so either is safe. The empty list is dealt with before the gap.',
    },
    {
      id: 'edge-case-checklist-quiz-happy',
      type: 'choice',
      question: 'Your function gives the right answer for the example in the problem. What does that tell you?',
      options: [
        {
          text: 'It works on the happy path, and nothing yet about the awkward inputs.',
          correct: true,
          why: 'The example is one ordinary input. The edge cases still need checking.',
        },
        {
          text: 'It is correct, because the interviewer chose the example.',
          why: 'An example explains the problem; it is not chosen to break code. The function that starts at 0 passes [4, 9, 2] and fails [-5, -2, -9].',
        },
        {
          text: 'It is correct for every list of the same length.',
          why: '[4, 9, 2] and [-5, -2, -9] are both three long, and the function that starts at 0 gets only one right.',
        },
        {
          text: 'It is wrong, because examples never show the real bugs.',
          why: 'Passing the example is good news, just not enough on its own. Nothing yet says the code is wrong.',
        },
      ],
    },
    {
      id: 'edge-case-checklist-quiz-steps',
      type: 'order',
      question: 'Put the steps of testing your own code in order.',
      steps: [
        'Write down the checks: the example, then the checklist.',
        'Work out the right answer for each check by hand.',
        'Run or trace the code on each check.',
        'Trace a check that fails to find the first line that goes wrong.',
        'Fix that line, then run every check again.',
      ],
      why: 'The right answers come before running, so that the code cannot persuade you. After a fix every check runs again, because a fix for one input can break another.',
    },
  ],

  takeaways: [
    'The happy path, the example in the problem, is the input almost any code gets right; bugs live in the other inputs.',
    'Go down the same checklist every time: empty, one item, two, all the same, negative and zero, sorted and reversed, no answer, the largest size.',
    'A boundary value sits on the edge of a limit: test on it, just inside and just outside, such as 49, 50 and 51 for “50 or more”.',
    'Decide what an edge case should return before you code, ask when the problem does not say, and put that check first.',
    'To test, work out each right answer by hand first, then trace or run the code: an answer read off the code agrees with its bugs.',
  ],

  related: [
    { lesson: 'tracing-code', why: 'Where the function that starts at 0 first appeared, and how to trace an input that fails.' },
    { lesson: 'the-seven-steps', why: 'The method this checklist belongs to, at step 3 and step 7.' },
    { lesson: 'recognising-patterns', why: 'The next lesson: step 5, choosing the technique a problem wants.' },
    { module: 'competitive-programming', why: 'Hidden tests are made of edge cases; the last lesson there checks a fast solution against a slow, simple one to find them.' },
  ],
}
