// Lesson 1 of "Prefix sums". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'prefix-sums-intro',
  module: 'prefix-sums',
  title: 'Prefix sums: range totals in one step',
  summary:
    'Add up a list once and keep every running total; then the total of any stretch of it is one subtraction: the total up to its end minus the total before its start.',

  terms: [
    {
      term: 'prefix',
      meaning: 'The start of a list, up to some point: its first few items. The first three numbers of a list are one of its prefixes, and so is the empty start, with nothing in it.',
    },
    {
      term: 'prefix sum',
      meaning: 'The total of a prefix. An array of prefix sums holds, at position i, the total of the first i numbers, starting with 0 for no numbers at all.',
    },
    {
      term: 'range sum',
      meaning: 'The total of the numbers from one position of an array to another, both included.',
    },
  ],

  intro: [
    'You already know how to add up an array: a loop with a running total, one addition for each number. Now imagine being asked about the same array again and again, each time about a different stretch of it. What is the total from position 2 to position 5? From 0 to 3? From 4 to 4?',
    'Adding up each stretch from scratch works, but it repeats the same additions over and over. This lesson shows a better way. Add the whole array up once, and write down every running total on the way. After that, the total of any stretch takes one subtraction, however long the stretch is.',
  ],

  why: [
    'Lots of questions are about stretches of one list. How much rain fell between the 3rd and the 17th of the month? How many steps did you walk from Monday to Thursday? How much money came in during the second week? The list stays the same; only the stretch changes.',
    'Say there are 1,000 numbers and 1,000 questions, each covering the whole list. Adding each stretch from scratch takes a million additions. Keeping the running totals takes 1,000 additions once, then one subtraction per question: about 2,000 steps in all. The longer the list and the more questions there are, the bigger the gap.',
  ],

  analogy: [
    'A car has a distance counter on its dashboard. It shows how far the car has driven since it was new. It only ever counts up, and it never goes back to zero for a new trip.',
    'Say the counter reads 12,400 km when you leave home and 12,530 km when you arrive at your grandmother’s. How far was the trip? You did not need to count every kilometre on the way. The trip is the end reading minus the start reading: 130 km.',
    'Now suppose you write down the reading every evening for a week. Someone asks how far you drove from Tuesday to Thursday. You take Thursday evening’s reading and subtract Monday evening’s, the reading from just before Tuesday started. One subtraction answers any question like that, however many days it covers. And before the car had ever been driven, the counter read 0. That zero matters, as you will see.',
  ],

  beginner: [
    'The **prefix** of a list is its start: the first few items, up to some point. The first three numbers of [3, 1, 4, 1, 5, 9] are a prefix of it: 3, 1 and 4. So are the first number alone, all six (the whole list), and even the empty start, with nothing in it at all.',
    'A **prefix sum** is the total of a prefix. Write all of them down, shortest first, and you get an array called `prefix`. `prefix[i]` holds the total of the first i numbers. It starts with 0, the total of no numbers. Each next total is the one before it plus the next number. It is a running total, kept at every step instead of only at the end.',
    {
      type: 'table',
      caption: 'The prefix sums of 3, 1, 4, 1, 5, 9',
      head: ['i', 'The first i numbers', 'prefix[i]'],
      rows: [
        ['0', '(none)', '0'],
        ['1', '3', '3'],
        ['2', '3, 1', '4'],
        ['3', '3, 1, 4', '8'],
        ['4', '3, 1, 4, 1', '9'],
        ['5', '3, 1, 4, 1, 5', '14'],
        ['6', '3, 1, 4, 1, 5, 9', '23'],
      ],
    },
    'Notice that `prefix` is one longer than the list. Six numbers have seven prefix sums, from the empty start to the whole list.',
    'The total of the numbers from one position to another, both included, is called a **range sum**. Take positions 1 to 3, which hold 1, 4 and 1. Their total is 6. With the prefix sums you can get it without adding them up:',
    {
      type: 'list',
      ordered: true,
      items: [
        '`prefix[4]` is the total of the first four numbers, positions 0 to 3: 9.',
        '`prefix[1]` is the total of the first number only, position 0: 3. That is everything before the stretch starts.',
        'Take one away from the other, and only positions 1 to 3 are left: 9 − 3 = 6.',
      ],
    },
    'In general, the total of positions `from` to `to` is `prefix[to + 1] - prefix[from]`. The `+ 1` is there because `prefix[to + 1]` is the total up to and including position `to`.',
    {
      type: 'code',
      code: {
        javascript: `const numbers = [3, 1, 4, 1, 5, 9]
const prefix = [0]
for (let i = 0; i < numbers.length; i++) {
  prefix.push(prefix[i] + numbers[i])
}
console.log(prefix)

function rangeSum(from, to) {
  return prefix[to + 1] - prefix[from]
}

console.log(rangeSum(1, 3))
console.log(rangeSum(0, 5))
console.log(rangeSum(2, 2))
`,
      },
      caption: 'Prints [0, 3, 4, 8, 9, 14, 23], then 6, 23 and 4.',
    },
    'The loop is the only part that grows with the list: one addition for each number. After that, `rangeSum(0, 5)`, the whole list, costs exactly as much as `rangeSum(2, 2)`, a single number. Each is one subtraction.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the distance counter',
      text: '`prefix[i]` is the reading on the counter at the start of day i, and the reading at the very start is 0. A trip over days `from` to `to` is the reading after day `to`, which is `prefix[to + 1]`, minus the reading before day `from`, which is `prefix[from]`.',
    },
  ],

  technical: [
    'For an array `numbers` of length n, the prefix array has n + 1 entries:',
    {
      type: 'list',
      items: [
        '`prefix[0]` is 0.',
        '`prefix[i + 1]` is `prefix[i] + numbers[i]`, for i from 0 to n − 1.',
        'The range sum of positions `from` to `to`, both included, is `prefix[to + 1] - prefix[from]`, for any 0 ≤ from ≤ to ≤ n − 1.',
      ],
    },
    'Building takes n additions. Each question then takes two lookups and one subtraction, so q questions cost n + q steps in all. The brute force way, adding up each stretch from scratch, costs up to n additions per question: up to n × q.',
    {
      type: 'table',
      caption: 'Work for q questions on n numbers, when every question covers the whole list',
      head: ['n numbers', 'q questions', 'Brute force', 'Prefix sums'],
      rows: [
        ['6', '3', '18 additions', '6 additions, 3 subtractions'],
        ['1,000', '1,000', '1,000,000 additions', '1,000 additions, 1,000 subtractions'],
        ['100,000', '100,000', '10,000,000,000 additions', '100,000 additions, 100,000 subtractions'],
      ],
    },
    'The 0 in front lets one formula work everywhere. Without it, a stretch from `from` to `to` would need `prefix[to] - prefix[from - 1]`, and a stretch starting at position 0 would read `prefix[-1]`. That is `undefined` in JavaScript, and a subtraction with `undefined` gives `NaN`, “not a number”.',
    'Two off-by-one traps: `prefix[to] - prefix[from]` leaves out the number at position `to`, and `prefix[to + 1] - prefix[from + 1]` leaves out the number at position `from`. One check catches both: a stretch of a single position must give back exactly the number at that position.',
    'Negative numbers need no special care: the totals go down as well as up, and the subtraction is still right. A list that changes does need care. Changing one number changes every total after it, so one change can cost n steps. Prefix sums suit lists that are asked about often and changed rarely.',
    'JavaScript holds whole numbers exactly up to 9,007,199,254,740,991, so totals of whole numbers are exact here. With decimals, tiny rounding errors can creep in, as in any adding of decimals:',
    {
      type: 'code',
      code: {
        javascript: `const prefix = [0, 0.1, 0.1 + 0.2, 0.1 + 0.2 + 0.3]
console.log(prefix[3] - prefix[1])
`,
      },
      caption: 'Prints 0.5000000000000001.',
    },
    'The same trick counts things, too. To count the days below zero in any stretch of a month, keep a running count instead of a running total: add 1 for a day below zero and 0 for any other day. The count for a stretch is then one subtraction, exactly as before.',
    {
      type: 'code',
      code: {
        javascript: `const temperatures = [3, -2, -5, 1, -1, 4, -3]
const belowZero = [0]
for (let i = 0; i < temperatures.length; i++) {
  if (temperatures[i] < 0) {
    belowZero.push(belowZero[i] + 1)
  } else {
    belowZero.push(belowZero[i])
  }
}
console.log(belowZero.join(' '))
console.log(belowZero[7] - belowZero[2])
`,
      },
      caption: 'Prints 0 0 1 2 2 3 3 4, then 3.',
    },
    'The last line asks about positions 2 to 6: three of those five days were below zero.',
  ],

  figures: [
    {
      figure: 'running-totals',
      caption:
        'The numbers 3, 1, 4, 1, 5, 9 with their prefix sums written on the boundaries between them, starting with 0. The total of positions 1 to 3 is the total at the right end of the stretch, 9, minus the total at its left end, 3.',
    },
  ],

  walkthrough: {
    intro: 'A week of rain, in millimetres, from Monday to Sunday. The code builds the prefix sums once, then answers three questions about different stretches of the week.',
    code: {
      javascript: `const rain = [4, 0, 7, 2, 0, 5, 1]
const prefix = [0]
for (let day = 0; day < rain.length; day++) {
  prefix.push(prefix[day] + rain[day])
}

function rainBetween(from, to) {
  return prefix[to + 1] - prefix[from]
}

console.log(prefix.join(' '))
console.log(rainBetween(0, 6))
console.log(rainBetween(2, 4))
console.log(rainBetween(5, 5))
`,
    },
    steps: [
      { lines: [1], text: 'Seven days of rain: position 0 is Monday and position 6 is Sunday.' },
      { lines: [2], text: '`prefix` starts with 0. Before Monday, no rain has been counted.' },
      { lines: [3, 4], text: 'The loop runs once for each day. Each round adds that day’s rain to the last total and pushes the new total: 4, 4, 11, 13, 13, 18 and 19. Seven additions, and the building is done.' },
      { lines: [11], text: 'Print the prefix sums joined with spaces: eight totals for seven days.' },
      { lines: [12], text: 'The first question is about the whole week, positions 0 to 6.' },
      { lines: [7, 8], text: '`rainBetween(0, 6)` returns `prefix[7] - prefix[0]`, which is 19 − 0 = 19.' },
      { lines: [13], text: 'The second question is Wednesday to Friday, positions 2 to 4.' },
      { lines: [8], text: '`prefix[5] - prefix[2]` is 13 − 4 = 9. That is 7 + 2 + 0, found without adding them.' },
      { lines: [14], text: 'The last question is Saturday alone, positions 5 to 5.' },
      { lines: [8], text: '`prefix[6] - prefix[5]` is 18 − 13 = 5, exactly Saturday’s rain. A stretch of one day is a good check of the formula.' },
    ],
    output: ['0 4 4 11 13 13 18 19', '19', '9', '5'],
  },

  complexity: {
    time: {
      summary: 'One pass to build the prefix sums, then one subtraction for each question: n + q steps for q questions on n numbers.',
      best: 'There is no lucky input. Building always takes n additions, and every question takes one subtraction, whatever its stretch.',
      average: 'n additions, then one subtraction per question.',
      worst: 'The same: n additions and one subtraction per question, even when every question covers the whole list.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The loop that builds `prefix` makes one addition for each of the n numbers: O(n), once.',
        'Each question is two lookups and one subtraction, O(1), however long its stretch is.',
        'So q questions cost O(n + q). The brute force way costs up to O(n × q), because a long stretch needs up to n additions every time it is asked about.',
      ],
    },
    space: {
      summary: 'The prefix array holds n + 1 totals.',
      growth: 'linear',
      why: [
        'There is one total for every prefix, from the empty one to the whole list: n + 1 numbers.',
        'The brute force way needs only one running total, O(1). Prefix sums spend that extra memory to make every question cheap.',
      ],
    },
  },

  prosCons: {
    pros: [
      'After one pass, every range question takes one subtraction, however long the range is.',
      'The code is short: a loop to build the totals, and a one-line formula.',
      'Negative numbers and zeros need no special care.',
      'The same trick counts things in a stretch, not only adds them up.',
    ],
    cons: [
      'It needs a second array, one longer than the list.',
      'If a number in the list changes, every total after it must be worked out again.',
      'For a single question it saves nothing: adding up the stretch directly is just as quick.',
      'The `+ 1` in the formula is an easy off-by-one mistake.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting the + 1',
      text: '`prefix[to] - prefix[from]` is the total of positions `from` to `to - 1`: the last number of the stretch is left out. Remember that `prefix[to + 1]` is the total up to and including position `to`.',
      wrong: {
        javascript: `const numbers = [3, 1, 4, 1, 5, 9]
const prefix = [0]
for (let i = 0; i < numbers.length; i++) {
  prefix.push(prefix[i] + numbers[i])
}
console.log(prefix[3] - prefix[1])
`,
      },
      right: {
        javascript: `const numbers = [3, 1, 4, 1, 5, 9]
const prefix = [0]
for (let i = 0; i < numbers.length; i++) {
  prefix.push(prefix[i] + numbers[i])
}
console.log(prefix[3 + 1] - prefix[1])
`,
      },
    },
    {
      title: 'Building the totals again for every question',
      text: 'If the loop that builds the prefix sums sits inside the function that answers a question, every question pays for n additions again, and nothing is saved over the brute force way. Build the totals once, outside, and let each question only subtract.',
      wrong: {
        javascript: `function rangeSum(numbers, from, to) {
  const prefix = [0]
  for (let i = 0; i < numbers.length; i++) {
    prefix.push(prefix[i] + numbers[i])
  }
  return prefix[to + 1] - prefix[from]
}

const numbers = [3, 1, 4, 1, 5, 9]
console.log(rangeSum(numbers, 1, 3))
console.log(rangeSum(numbers, 0, 5))
`,
      },
      right: {
        javascript: `const numbers = [3, 1, 4, 1, 5, 9]
const prefix = [0]
for (let i = 0; i < numbers.length; i++) {
  prefix.push(prefix[i] + numbers[i])
}

function rangeSum(from, to) {
  return prefix[to + 1] - prefix[from]
}

console.log(rangeSum(1, 3))
console.log(rangeSum(0, 5))
`,
      },
    },
    {
      title: 'Leaving out the 0 at the front',
      text: 'Without the 0, the totals are shifted by one place, and a stretch that starts at position 0 needs the total before position 0, which is not in the array. JavaScript gives `undefined` for it, and the answer comes out as `NaN`. Start the array with 0.',
      wrong: {
        javascript: `const numbers = [3, 1, 4]
const totals = []
let running = 0
for (const number of numbers) {
  running = running + number
  totals.push(running)
}

function rangeSum(from, to) {
  return totals[to] - totals[from - 1]
}

console.log(rangeSum(0, 2))
`,
      },
      right: {
        javascript: `const numbers = [3, 1, 4]
const prefix = [0]
for (let i = 0; i < numbers.length; i++) {
  prefix.push(prefix[i] + numbers[i])
}

function rangeSum(from, to) {
  return prefix[to + 1] - prefix[from]
}

console.log(rangeSum(0, 2))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Bank statements',
      text: 'A bank statement shows the balance after every payment in or out: a running total of the money. How much the balance changed over any stretch of days is the balance at the end of the stretch minus the balance just before it began, the same subtraction as on the distance counter.',
    },
    {
      title: 'Records kept day by day',
      text: 'Rain, steps walked and money spent are recorded once a day and then asked about for any stretch of dates: this week, this month, the last thirty days. Keeping a running total beside each day turns each of those questions into one subtraction.',
    },
    {
      title: 'Adding up rectangles in pictures',
      text: 'The same idea in two dimensions, called a summed-area table, keeps for every pixel the total of all the pixels above it and to its left. The total of any rectangle of pixels then takes four lookups. A well-known method for finding faces in photos, by Paul Viola and Michael Jones, used it to add up many rectangles of pixels quickly.',
    },
  ],

  interview: [
    {
      id: 'prefix-sums-intro-worth-it',
      level: 'beginner',
      type: 'concept',
      question: 'When are prefix sums worth building, and when are they not?',
      expects:
        'They pay off when the same list is asked about many times and rarely changes: n additions once, then O(1) per question. For one question they save nothing, and if the numbers keep changing, every change means rebuilding the totals after it, up to n steps.',
      approach: 'Count the work both ways for one question, then for many, then think about what a change to the list costs.',
      steps: [
        'Building costs n additions and n + 1 numbers of memory.',
        'One question by brute force costs at most n additions: no better and no worse.',
        'q questions cost n + q with prefix sums, against up to n × q by brute force.',
        'Changing one number means fixing every total after it, up to n steps per change.',
      ],
      why: 'Prefix sums move the adding to before the questions. That only helps if there are enough questions to share it, and if it does not have to be done again.',
      alternatives: [],
      hints: ['How much does building cost, and how much does one question save?', 'What happens to the totals if one number in the middle changes?'],
      followUps: ['What would you do if the numbers changed often and questions were also frequent?', 'How much extra memory do prefix sums need?'],
    },
    {
      id: 'prefix-sums-intro-queries',
      level: 'intermediate',
      type: 'coding',
      question: 'You are given an array of numbers and a list of questions, each a pair [from, to]. Return the total of each stretch, both ends included. There may be as many questions as numbers. Write it as `rangeTotals(numbers, questions)`.',
      expects:
        'Build the prefix sums once in O(n), then answer each question with prefix[to + 1] − prefix[from] in O(1): O(n + q) in all, with O(n) extra memory. Mention that adding each stretch would be O(n × q).',
      approach: 'Notice that the same array is asked about many times. Do the adding once, and keep every running total.',
      steps: [
        'Start prefix as [0].',
        'For each number, push the last total plus that number.',
        'For each question [from, to], push prefix[to + 1] − prefix[from] onto the answers.',
        'Return the answers.',
      ],
      code: {
        javascript: `function rangeTotals(numbers, questions) {
  const prefix = [0]
  for (let i = 0; i < numbers.length; i++) {
    prefix.push(prefix[i] + numbers[i])
  }
  const answers = []
  for (const question of questions) {
    const from = question[0]
    const to = question[1]
    answers.push(prefix[to + 1] - prefix[from])
  }
  return answers
}

console.log(rangeTotals([3, 1, 4, 1, 5, 9], [[1, 3], [0, 5], [2, 2]]))
`,
      },
      why: 'Every range sum is the difference of two prefix sums, and all n + 1 prefix sums come from one pass.',
      complexity: { time: 'O(n + q) for n numbers and q questions.', space: 'O(n) for the prefix array, plus the q answers.' },
      alternatives: ['Add up each stretch with a loop: no extra memory, but O(n × q) time, which is too slow when both are large.'],
      hints: ['Are the same numbers being added again and again?', 'What could you work out once, before the first question?'],
      run: {
        kind: 'function',
        functionName: 'rangeTotals',
        starter: {
          javascript: `function rangeTotals(numbers, questions) {
  // Return one total for each [from, to] question, both ends included, in the same order.
  return []
}
`,
        },
        tests: [
          { args: [[3, 1, 4, 1, 5, 9], [[1, 3], [0, 5], [2, 2]]], returns: [6, 23, 4] },
          { args: [[5], [[0, 0]]], returns: [5] },
          { args: [[4, -2, 7, -5], [[0, 3], [1, 2], [3, 3]]], returns: [4, 5, -5] },
          { args: [[1, 2, 3], []], returns: [] },
          { args: [[2, 2, 2, 2], [[0, 3], [0, 3], [1, 2]]], returns: [8, 8, 4] },
        ],
      },
      followUps: ['What if a number in the array can change between questions?', 'How would you count the negative numbers in each stretch instead?'],
    },
    {
      id: 'prefix-sums-intro-nan',
      level: 'intermediate',
      type: 'debugging',
      question: 'This code is meant to print the totals of positions 1 to 2 and of positions 0 to 3. The first is right, but the second prints NaN. Why, and how would you fix it?',
      snippet: {
        javascript: `const numbers = [2, 7, 1, 8]
const totals = []
let running = 0
for (const number of numbers) {
  running = running + number
  totals.push(running)
}

function rangeSum(from, to) {
  return totals[to] - totals[from - 1]
}

console.log(rangeSum(1, 2))
console.log(rangeSum(0, 3))
`,
      },
      expects:
        'totals has no 0 in front, so totals[i] is the total of positions 0 to i. For a stretch starting at 0, totals[from − 1] is totals[−1], which is undefined, and 18 − undefined is NaN. Put a 0 in front and use prefix[to + 1] − prefix[from].',
      approach: 'Work out by hand what the second call looks up.',
      steps: [
        'rangeSum(1, 2) is totals[2] − totals[0] = 10 − 2 = 8, which is right.',
        'rangeSum(0, 3) looks up totals[−1]. Arrays have no position −1, so the value is undefined.',
        'A subtraction with undefined gives NaN.',
        'Start the totals with 0, so the total before position 0 exists, and shift the formula: prefix[to + 1] − prefix[from].',
      ],
      code: {
        javascript: `const numbers = [2, 7, 1, 8]
const prefix = [0]
for (let i = 0; i < numbers.length; i++) {
  prefix.push(prefix[i] + numbers[i])
}

function rangeSum(from, to) {
  return prefix[to + 1] - prefix[from]
}

console.log(rangeSum(1, 2))
console.log(rangeSum(0, 3))
`,
      },
      why: 'The 0 in front is the total of the empty prefix, so the total before any stretch, even one starting at position 0, is always in the array.',
      complexity: { time: 'O(n) to build the totals once, then O(1) for each stretch asked about.', space: 'O(n): the prefix array, one longer than the numbers.' },
      alternatives: ['Keep the code and add `if (from === 0) return totals[to]`. It works, but the 0 in front removes the special case altogether.'],
      hints: ['Which position does the second call look up?', 'What does JavaScript give for an array position that does not exist?'],
      followUps: ['Would a stretch ending at the last position ever go wrong?', 'Why does a stretch of one position make a good test?'],
    },
    {
      id: 'prefix-sums-intro-every-stretch',
      level: 'advanced',
      type: 'complexity',
      question: 'This counts the stretches of numbers in a row whose total is exactly k, using prefix sums. How do the time and the extra memory grow with n, the length of the array?',
      snippet: {
        javascript: `function countStretches(numbers, k) {
  const prefix = [0]
  for (let i = 0; i < numbers.length; i++) {
    prefix.push(prefix[i] + numbers[i])
  }
  let count = 0
  for (let from = 0; from < numbers.length; from++) {
    for (let to = from; to < numbers.length; to++) {
      if (prefix[to + 1] - prefix[from] === k) {
        count++
      }
    }
  }
  return count
}

console.log(countStretches([1, 2, 3, -3, 3], 3))
`,
      },
      expects:
        'Building the prefix array is O(n) time and O(n) memory. But the two loops then try every pair of from and to, about n² ÷ 2 pairs, each in O(1): O(n²) time overall. Prefix sums made each stretch cheap, not the number of stretches small. A strong answer goes on: count the prefix totals seen so far in a Map, and for each new total look up how many earlier totals are exactly k smaller. That is O(n) on average.',
      approach: 'Cost each part of the code apart, the building loop and then the pair of loops, and ask which part decides how it grows.',
      steps: [
        'The first loop makes n + 1 prefix totals: O(n) time and O(n) memory.',
        'The pair of loops tries every from with every to at or after it: n + (n − 1) + … + 1, about n² ÷ 2 pairs.',
        'Each pair costs one subtraction and one comparison, so the loops are O(n²), which outgrows the O(n) building.',
        'Memory: the prefix array of n + 1 totals, O(n). The loops add only a few variables.',
      ],
      why: 'Prefix sums turn the total of any one stretch into one subtraction, but there are about n² ÷ 2 stretches, and this code still visits every one. Only a way of not visiting them all, such as the Map of totals, gets below n².',
      complexity: { time: 'O(n²): about n² ÷ 2 pairs of from and to, each one subtraction.', space: 'O(n): the prefix array.' },
      answer: { time: 'quadratic', space: 'linear' },
      alternatives: ['Go through the prefix totals once, keeping a Map from each total to how many times it has appeared so far. At each new total, the stretches that end here with total k are as many as the earlier totals equal to it minus k. O(n) time on average and O(n) memory.'],
      hints: ['What does each loop cost on its own?', 'How many pairs of from and to are there? Do the prefix sums make that number smaller, or only the cost of each pair?'],
      followUps: ['Write the Map version. Why must the Map start with the total 0 counted once?', 'If each stretch were added up from scratch instead, what would the time be?'],
    },
  ],

  exercises: [
    {
      id: 'prefix-sums-intro-range-totals',
      title: 'Totals of many stretches',
      level: 'beginner',
      kind: 'function',
      functionName: 'rangeTotals',
      prompt: [
        'Write a function `rangeTotals(numbers, questions)`. Each question is a pair `[from, to]` of positions. Return an array with the total of each stretch, both ends included, in the order the questions were asked.',
        'Build the prefix sums once, then answer each question with one subtraction.',
      ],
      examples: [
        { input: 'rangeTotals([3, 1, 4, 1, 5, 9], [[1, 3], [0, 5], [2, 2]])', output: '[6, 23, 4]' },
        { input: 'rangeTotals([4, -2, 7, -5], [[1, 2]])', output: '[5]' },
      ],
      constraints: ['Every question has 0 ≤ from ≤ to < numbers.length.', 'There may be no questions at all: then return an empty array.', 'The numbers may be negative.'],
      starter: {
        javascript: `function rangeTotals(numbers, questions) {
  const answers = []
  for (const question of questions) {
    answers.push(0)
  }
  return answers
}
`,
      },
      tests: [
        { args: [[3, 1, 4, 1, 5, 9], [[1, 3], [0, 5], [2, 2]]], returns: [6, 23, 4] },
        { args: [[5], [[0, 0]]], returns: [5] },
        { args: [[4, -2, 7, -5], [[0, 3], [1, 2], [3, 3]]], returns: [4, 5, -5] },
        { args: [[1, 2, 3], []], returns: [] },
        { args: [[2, 2, 2, 2], [[0, 3], [0, 3], [1, 2]]], returns: [8, 8, 4] },
        { args: [[0, 0, 10, 0], [[0, 1], [2, 3]]], returns: [0, 10] },
      ],
      hints: [
        'The question [from, to] is read as `question[0]` and `question[1]`.',
        'Start `prefix` as [0] and push the last total plus each number.',
        'The answer to [from, to] is `prefix[to + 1] - prefix[from]`.',
      ],
      solutions: [
        {
          title: 'Brute force: add up each stretch',
          code: {
            javascript: `function rangeTotals(numbers, questions) {
  const answers = []
  for (const question of questions) {
    let total = 0
    for (let i = question[0]; i <= question[1]; i++) {
      total = total + numbers[i]
    }
    answers.push(total)
  }
  return answers
}
`,
          },
          explanation:
            'For each question, a loop adds the numbers from `from` to `to`. It is correct and needs no extra array, but a question about a long stretch costs a long loop, every time it is asked.',
          complexity: { time: 'O(n × q) in the worst case.', space: 'O(1) besides the answers.' },
        },
        {
          title: 'Prefix sums, then one subtraction each',
          code: {
            javascript: `function rangeTotals(numbers, questions) {
  const prefix = [0]
  for (let i = 0; i < numbers.length; i++) {
    prefix.push(prefix[i] + numbers[i])
  }
  const answers = []
  for (const question of questions) {
    answers.push(prefix[question[1] + 1] - prefix[question[0]])
  }
  return answers
}
`,
          },
          explanation:
            'One pass builds every prefix sum. Each question is then the total up to the end of its stretch minus the total before its start. With no questions, the second loop never runs and the empty array comes back.',
          complexity: { time: 'O(n + q).', space: 'O(n) for the prefix array.' },
        },
      ],
    },
    {
      id: 'prefix-sums-intro-balance-point',
      title: 'The balance point',
      level: 'intermediate',
      kind: 'function',
      functionName: 'balancePoint',
      prompt: [
        'Write a function `balancePoint(numbers)` that returns the first position where the total of the numbers to its left equals the total of the numbers to its right. The number at that position belongs to neither side, and a side with nothing in it has a total of 0.',
        'Return -1 if there is no such position.',
      ],
      examples: [
        { input: 'balancePoint([1, 7, 3, 6, 5, 6])', output: '3', note: 'Left of position 3: 1 + 7 + 3 = 11. Right of it: 5 + 6 = 11.' },
        { input: 'balancePoint([1, 2, 3])', output: '-1' },
      ],
      constraints: ['The array may be empty.', 'The numbers may be negative.', 'If several positions balance, return the first.'],
      starter: {
        javascript: `function balancePoint(numbers) {
  return -1
}
`,
      },
      tests: [
        { args: [[1, 7, 3, 6, 5, 6]], returns: 3 },
        { args: [[1, 2, 3]], returns: -1 },
        { args: [[2, 1, -1]], returns: 0 },
        { args: [[]], returns: -1 },
        { args: [[5]], returns: 0 },
        { args: [[0, 0, 0]], returns: 0 },
      ],
      hints: [
        'Try [2, 1, -1] by hand: at position 0 the left side is empty, so its total is 0.',
        'The total of the whole array never changes. If you know the left total, what is the right total?',
        'Keep a running total of the left side. The right side is the whole total minus the left total minus the number at the position.',
      ],
      solutions: [
        {
          title: 'Brute force: add up both sides at every position',
          code: {
            javascript: `function balancePoint(numbers) {
  for (let position = 0; position < numbers.length; position++) {
    let left = 0
    for (let i = 0; i < position; i++) {
      left = left + numbers[i]
    }
    let right = 0
    for (let i = position + 1; i < numbers.length; i++) {
      right = right + numbers[i]
    }
    if (left === right) {
      return position
    }
  }
  return -1
}
`,
          },
          explanation:
            'For each position, add up everything to its left and everything to its right, and compare. It is easy to check, but every position walks the whole array again.',
          complexity: { time: 'O(n²).', space: 'O(1).' },
        },
        {
          title: 'One total and one running total',
          code: {
            javascript: `function balancePoint(numbers) {
  let total = 0
  for (const number of numbers) {
    total = total + number
  }
  let left = 0
  for (let position = 0; position < numbers.length; position++) {
    const right = total - left - numbers[position]
    if (left === right) {
      return position
    }
    left = left + numbers[position]
  }
  return -1
}
`,
          },
          explanation:
            'The left total at each position is a prefix sum, kept as a running total. The right total is whatever is left of the whole total once the left side and the number itself are taken away. Two passes, and no extra array.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'prefix-sums',
    input: {
      numbers: [3, 1, 4, 1, 5, 9],
      queries: [
        { command: 'sum', args: [1, 3] },
        { command: 'sum', args: [0, 5] },
        { command: 'sum', args: [2, 2] },
      ],
      method: 'prefix',
    },
    intro: 'The six numbers from the lesson, and three questions. Watch the running totals fill in on the boundaries, then each question answered by subtracting just two of them.',
  },

  experiment: {
    visualizer: 'prefix-sums',
    intro: 'Change the numbers, the questions and the way of answering them. The result counts the additions and subtractions each way makes on the same questions.',
    tasks: [
      'Switch the way to brute force, keeping the same three questions. Predict how many additions it makes, then run it and compare with the count for running totals.',
      'Add a fourth question about the whole list, sum 0 5. Predict how much extra work it costs each way, then check both.',
      'Ask about a stretch that ends past the last number, such as sum 4 7. Predict what is printed before you run it.',
      'Use the numbers 5, -3, 8, -6, 2. Predict whether the running totals still only go up, and whether the range totals still come out right.',
    ],
  },

  quiz: [
    {
      id: 'prefix-sums-intro-quiz-build',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const numbers = [2, 5, 1, 4]
const prefix = [0]
for (let i = 0; i < numbers.length; i++) {
  prefix.push(prefix[i] + numbers[i])
}
console.log(prefix.join(' '))
console.log(prefix.length)
`,
      },
      answer: ['0 2 7 8 12', '5'],
      why: 'The totals start at 0 and grow by each number in turn: 0 + 2 = 2, 2 + 5 = 7, 7 + 1 = 8, 8 + 4 = 12. Four numbers give five prefix sums, one more than the list.',
    },
    {
      id: 'prefix-sums-intro-quiz-formula',
      type: 'choice',
      question: '`prefix` holds the prefix sums of an array, with 0 in front. Which expression gives the total of positions 2 to 4, both included?',
      options: [
        { text: '`prefix[5] - prefix[2]`', correct: true, why: '`prefix[5]` is the total of positions 0 to 4, and `prefix[2]` the total of positions 0 and 1. What is left is positions 2, 3 and 4.' },
        { text: '`prefix[4] - prefix[2]`', why: '`prefix[4]` stops after position 3, so this leaves out position 4: the off-by-one of forgetting the + 1.' },
        { text: '`prefix[5] - prefix[3]`', why: '`prefix[3]` already includes position 2, so subtracting it takes position 2 away from the answer.' },
        { text: '`prefix[4] - prefix[1]`', why: 'That is positions 1 to 3: the right length of stretch, but one place too early.' },
      ],
    },
    {
      id: 'prefix-sums-intro-quiz-bug',
      type: 'bug',
      question: 'This should print 10, the total of positions 1 to 2 (2 + 8). It prints something else. Which line is wrong?',
      code: {
        javascript: `const numbers = [6, 2, 8, 3]
const prefix = [0]
for (let i = 0; i < numbers.length; i++) {
  prefix.push(prefix[i] + numbers[i])
}
const from = 1
const to = 2
console.log(prefix[to] - prefix[from])
`,
      },
      line: 8,
      fixed: {
        javascript: `const numbers = [6, 2, 8, 3]
const prefix = [0]
for (let i = 0; i < numbers.length; i++) {
  prefix.push(prefix[i] + numbers[i])
}
const from = 1
const to = 2
console.log(prefix[to + 1] - prefix[from])
`,
      },
      fixedPrints: ['10'],
      why: '`prefix[to]` is the total of the first `to` numbers, which stops before position `to`. So the code prints 8 − 6 = 2, the number at position 1 only. The total up to and including position `to` is `prefix[to + 1]`.',
    },
    {
      id: 'prefix-sums-intro-quiz-count',
      type: 'blank',
      question: '`evens[i]` counts the even numbers among the first i numbers. Fill in the gap so that the program prints how many even numbers are in positions 1 to 4.',
      code: {
        javascript: `const numbers = [4, 7, 2, 9, 6, 1]
const evens = [0]
for (let i = 0; i < numbers.length; i++) {
  if (numbers[i] % 2 === 0) {
    evens.push(evens[i] + 1)
  } else {
    evens.push(evens[i])
  }
}
console.log(___)
`,
      },
      answers: ['evens[5] - evens[1]', 'evens[5]-evens[1]', 'evens[4 + 1] - evens[1]'],
      prints: ['2'],
      why: 'A running count works like a running total. `evens[5]` counts the even numbers in positions 0 to 4 and `evens[1]` those in position 0, so the difference counts positions 1 to 4: the 2 and the 6.',
    },
    {
      id: 'prefix-sums-intro-quiz-cost',
      type: 'choice',
      question: 'An array has 1,000 numbers, and you are asked 1,000 questions, each about the whole array. About how many steps do prefix sums need in all?',
      options: [
        { text: 'About 2,000', correct: true, why: '1,000 additions build the prefix sums once, and then each of the 1,000 questions is one subtraction.' },
        { text: 'About 1,000,000', why: 'That is the brute force way: 1,000 additions for each of the 1,000 questions.' },
        { text: 'About 1,000', why: 'Building takes 1,000 additions, but each question still needs its own subtraction on top.' },
        { text: 'About 10', why: 'That would be a halving method. Every number must be added once to build the totals, so it cannot be fewer than 1,000.' },
      ],
    },
    {
      id: 'prefix-sums-intro-quiz-order',
      type: 'order',
      question: 'Put the steps of answering a range question with prefix sums in order.',
      steps: [
        'Start the prefix array with a 0.',
        'For each number, push the last total plus that number.',
        'Read the first and last position of the stretch asked about.',
        'Look up the total up to the end of the stretch, `prefix[to + 1]`.',
        'Subtract the total from before the stretch starts, `prefix[from]`.',
      ],
      why: 'The prefix sums are built first, once, starting from 0. Only then can a question be answered, by taking the total before the stretch away from the total at its end.',
    },
  ],

  takeaways: [
    'A prefix sum is the total of the start of a list: `prefix[i]` is the total of the first i numbers, and `prefix[0]` is 0.',
    'One pass builds them all: each total is the one before it plus the next number.',
    'The range sum of positions `from` to `to` is `prefix[to + 1] - prefix[from]`: one subtraction, however long the stretch.',
    'q questions on n numbers cost n + q steps instead of up to n × q, for n + 1 extra numbers of memory.',
    'The same trick counts things in a stretch: keep a running count instead of a running total.',
  ],

  related: [
    { lesson: 'array-traversal', why: 'The running total, which prefix sums keep at every step.' },
    { module: 'sliding-window', why: 'Another way to avoid adding the same numbers twice, when the stretch moves along the list.' },
    { lesson: 'two-dimensional-arrays', why: 'Prefix sums work on grids too, for the total of any rectangle.' },
    { module: 'dynamic-programming', why: 'Building each answer from one worked out before, taken much further.' },
  ],
}
