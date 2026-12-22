// Lesson 3 of "Time and space complexity". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'common-growth-rates',
  module: 'complexity',
  title: 'The common growth rates',
  summary:
    'Nearly every method you will meet grows in one of seven ways, from work that never changes to work that doubles with every extra item.',

  terms: [
    { term: 'constant time', meaning: 'O(1): the same amount of work, however big the input is.' },
    {
      term: 'logarithm',
      meaning: 'The number of times a number can be halved before it gets down to 1. The logarithm of 8 is 3. It is written log n.',
    },
    { term: 'logarithmic time', meaning: 'O(log n): one more step each time the input doubles.' },
    { term: 'linear time', meaning: 'O(n): work that grows in step with the input. Twice the input, twice the work.' },
    {
      term: 'linearithmic time',
      meaning: 'O(n log n): a little more than linear. It is what the best ways of putting things in order take.',
    },
    { term: 'quadratic time', meaning: 'O(n²): twice the input, four times the work.' },
    { term: 'exponential time', meaning: 'O(2ⁿ): each extra item doubles the work.' },
    { term: 'factorial time', meaning: 'O(n!): each extra item multiplies the work by the number of items.' },
  ],

  intro: [
    'There are endless possible step counts, but only a handful of growth rates turn up again and again. Seven of them cover almost everything in this course.',
    'They form a ladder. At the bottom is work that does not grow at all. At the top is work that grows so fast that a list of thirty items is already out of reach for any computer that will ever be built.',
    'Learning to recognise the rungs is one of the most useful things in this course. Once you can look at a method and say which rung it is on, you know roughly how it will behave on an input of any size, without running it.',
  ],

  why: [
    'A name is a shortcut for a prediction. If someone says a method is quadratic, you know at once that it is fine for a hundred items, slow for a hundred thousand and hopeless for a billion.',
    'The names also give you something to aim at. A lot of the cleverness in programming comes down to moving a job one rung down the ladder: finding a way to do in linear time what the obvious method does in quadratic time.',
    'And they tell you when to stop. Some jobs cannot be done faster than a certain rung, and it helps to know that before you spend a week trying.',
  ],

  analogy: [
    'Picture a thick phone book with n names in it, in alphabetical order. Different jobs with the same book take wildly different amounts of work.',
    {
      type: 'list',
      items: [
        '**Opening it at the bookmark.** One movement, however thick the book is.',
        '**Finding one name.** Open the book in the middle. The name is in the first half or the second, so you can ignore the other half. Halve what is left, again and again.',
        '**Counting the people called Smith.** There is no shortcut: you read every name once.',
        '**Putting a shuffled copy back in order.** More than one pass through the names, but far less than comparing everything with everything.',
        '**Checking whether two people share a number.** The obvious way compares every person with every other person.',
        '**Listing every possible party.** Each person is either invited or not, so every extra person doubles the number of possible guest lists.',
        '**Listing every order to ring them in.** Any of the n first, then any of the rest, and so on. The possibilities explode.',
      ],
    },
    'Those seven jobs are the seven rungs of the ladder, from the bottom to the top.',
  ],

  beginner: [
    'Here is the ladder, with what happens to the work when the input doubles. That one question is the quickest way to tell the rungs apart.',
    {
      type: 'table',
      head: ['Written', 'Name', 'When the input doubles', 'The phone book job'],
      rows: [
        ['O(1)', 'constant', 'the work stays the same', 'opening at the bookmark'],
        ['O(log n)', 'logarithmic', 'one more step', 'finding one name by halving'],
        ['O(n)', 'linear', 'twice the work', 'reading every name'],
        ['O(n log n)', 'linearithmic', 'a little more than twice the work', 'putting a shuffled copy in order'],
        ['O(n²)', 'quadratic', 'four times the work', 'comparing everyone with everyone'],
        ['O(2ⁿ)', 'exponential', 'the work is multiplied by itself', 'every possible guest list'],
        ['O(n!)', 'factorial', 'far worse still', 'every possible order'],
      ],
    },
    'A method on the first rung is said to run in **constant time**. On the third it runs in **linear time**, and on the fifth in **quadratic time**. You met those three in the last lesson.',
    'The second rung needs a new idea. Start with a number and keep halving it until you reach 1. The number of halvings is called the **logarithm** of the number, written log n.',
    {
      type: 'code',
      code: {
        javascript: `let left = 16
let steps = 0

while (left > 1) {
  left = left / 2
  steps = steps + 1
}

console.log(steps)
`,
      },
      caption: 'Prints 4.',
    },
    '16 becomes 8, then 4, then 2, then 1: four halvings, so the logarithm of 16 is 4. The surprising part is how slowly it grows. The logarithm of 1,000 is about 10, and the logarithm of a million is only about 20.',
    'A method that gets rid of half of its input at every step therefore takes about log n steps. It runs in **logarithmic time**, and it is the reason you can find one name among a million in about twenty looks.',
    'The fourth rung, **linearithmic time**, is n multiplied by log n. It sits just above linear. Putting n things in order can be done in about n log n steps, and no method that works by comparing them can do better.',
    'The top two rungs are different in kind. In **exponential time**, written O(2ⁿ), every extra item doubles the work. In **factorial time**, written O(n!), every extra item multiplies the work by the number of items. Both run out of road almost at once.',
  ],

  technical: [
    'Two pieces of writing need explaining. 2ⁿ means 2 multiplied by itself n times, so 2³ is 2 × 2 × 2 = 8. And n!, said “n factorial”, means n × (n − 1) × (n − 2) and so on down to 1, so 4! is 4 × 3 × 2 × 1 = 24.',
    'The numbers show the ladder better than any description. These are the steps each rung takes for three input sizes:',
    {
      type: 'table',
      head: ['Rung', 'n = 10', 'n = 20', 'n = 30'],
      rows: [
        ['O(1)', '1', '1', '1'],
        ['O(log n)', 'about 3', 'about 4', 'about 5'],
        ['O(n)', '10', '20', '30'],
        ['O(n log n)', 'about 33', 'about 86', 'about 147'],
        ['O(n²)', '100', '400', '900'],
        ['O(2ⁿ)', '1,024', '1,048,576', '1,073,741,824'],
        ['O(n!)', '3,628,800', '2,432,902,008,176,640,000', '265,252,859,812,191,058,636,308,480,000,000'],
      ],
      caption: 'Worked out from each formula. Nothing here was timed.',
    },
    'Going from 10 items to 30, the first five rungs grow by a factor of nine at most. The exponential rung grows by a factor of about a million, and the factorial rung by a number too long to say.',
    'This is the great divide. Up to quadratic, and a little beyond, a faster computer or a bit of patience can rescue you. On the top two rungs nothing can: making the computer a thousand times faster lets an exponential method handle only about ten more items.',
    'The order of the rungs never changes, whatever constants are hidden inside the Big O. A linear method with a huge constant can lose to a quadratic one on small inputs, but there is always an input size beyond which the lower rung wins and keeps winning.',
    'In this course log n always means halving. You could count how many times a number can be divided by 10 instead, and the answers would differ, but only by a fixed multiplier, and Big O drops fixed multipliers.',
    'These seven are the common rungs, not the only ones. You will sometimes meet O(n³), from three loops inside one another, which sits between quadratic and exponential.',
  ],

  figures: [
    {
      figure: 'growth-ladder',
      caption:
        'The steps each growth rate takes for an input of 10 items. The first five fit on the page. The last two have to be cut short, and the numbers say by how much.',
    },
  ],

  walkthrough: {
    intro:
      'A guessing game: one player thinks of a number from 1 to 100 and answers “higher” or “lower”. The other always guesses the middle of what is left. This is the phone book method as code.',
    code: {
      javascript: `const secret = 91
let low = 1
let high = 100
let guesses = 0

while (low <= high) {
  const guess = Math.floor((low + high) / 2)
  guesses = guesses + 1
  if (guess === secret) {
    break
  }
  if (guess < secret) {
    low = guess + 1
  } else {
    high = guess - 1
  }
}

console.log(guesses)
`,
    },
    steps: [
      { lines: [1], text: 'The number to be found. The guesser does not look at it directly, only compares guesses with it.' },
      { lines: [2, 3], text: 'The secret is somewhere from `low` to `high`. At the start that is all 100 numbers.' },
      { lines: [4], text: 'The step counter. One guess is one step.' },
      { lines: [6], text: 'Carry on while there is still at least one number it could be.' },
      {
        lines: [7],
        text: 'Guess the middle. `Math.floor` rounds down to a whole number. The first guess is 50.',
      },
      { lines: [8], text: 'Count the guess. One guess is one step.' },
      { lines: [9, 11], text: 'If the guess is right, `break` ends the loop at once.' },
      {
        lines: [12, 16],
        text: 'Otherwise half of the numbers are ruled out. Too low: the secret is above the guess, so `low` moves up. Too high: `high` moves down.',
      },
      {
        lines: [19],
        text: 'The guesses were 50, 75, 88, 94 and 91, so this prints 5. A hundred numbers, five guesses.',
      },
    ],
    output: ['5'],
  },

  complexity: {
    time: {
      summary: 'Each guess rules out half of what is left, so 100 numbers never need more than 7 guesses: O(log n).',
      best: 'The secret is the middle number, 50, and the first guess is right. One step.',
      average: 'About 6 guesses for the numbers from 1 to 100. Most secrets need nearly the full number of halvings.',
      worst: 'Seven guesses for 100 numbers. For a million numbers it would be at most 20.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'After one guess at most 50 numbers are left, then 25, then 12, and so on. The count of numbers that could still be the secret is halved every time, and it can only be halved about log n times before one number remains.',
        'That is why doubling the range adds a single guess. Going from 100 numbers to 200 costs one extra guess, not a hundred.',
        'Guessing 1, then 2, then 3 would also find the secret, in linear time: up to 100 guesses. The halving method needs the numbers to be in order, which is what lets one comparison rule out half of them.',
      ],
    },
    space: {
      summary: 'Four variables, whether the range is 100 numbers or a billion: O(1).',
      growth: 'constant',
      why: ['The method never writes the numbers down. It only keeps the two ends of the range, the current guess and the count.'],
    },
  },

  prosCons: {
    pros: [
      'One word tells you how a method will behave on an input of any size.',
      'The rungs are in a fixed order, so two methods can be compared at a glance.',
      'Knowing the ladder shows you what to aim for: the next rung down.',
    ],
    cons: [
      'A rung says nothing about small inputs, where the constants decide.',
      'Two methods on the same rung can still differ a great deal in real speed.',
      'Not every method sits exactly on one of the seven. They are the common rungs, not the only ones.',
    ],
  },

  mistakes: [
    {
      title: 'Taking one away when you could halve',
      text: 'A loop that removes one item per step is linear. A loop that removes half of what is left is logarithmic. The two can look almost the same on the page, and the difference is enormous: for 16 items, 15 steps against 4.',
      wrong: {
        javascript: `let left = 16
let steps = 0

while (left > 1) {
  left = left - 1
  steps = steps + 1
}

console.log(steps)
`,
      },
      right: {
        javascript: `let left = 16
let steps = 0

while (left > 1) {
  left = left / 2
  steps = steps + 1
}

console.log(steps)
`,
      },
    },
    {
      title: 'Saying “exponential” for anything that grows quickly',
      text: 'In everyday speech “exponentially” just means “a lot”. Here it has an exact meaning: each extra item multiplies the work. Quadratic growth is fast, but it is not exponential. Doubling the input multiplies quadratic work by four, while it multiplies exponential work by itself.',
    },
    {
      title: 'Putting n log n next to n²',
      text: 'The name looks complicated, so people file it with the slow ones. It belongs with the fast ones. For a million items, n log n is about twenty million steps and n² is a million million.',
    },
  ],

  applications: [
    {
      title: 'Looking things up',
      text: 'A dictionary, a phone book and the contact list on a phone are all kept in order, so that one item can be found by halving instead of by reading everything.',
    },
    {
      title: 'Spotting trouble early',
      text: 'A page that compares every product with every other product works in the test shop with fifty products and grinds to a halt in the real one with fifty thousand. Recognising the quadratic rung warns you first.',
    },
    {
      title: 'Passwords',
      text: 'Exponential growth is why longer passwords are safer. Every extra character multiplies the number of passwords a guesser would have to try.',
    },
    {
      title: 'Knowing what not to attempt',
      text: 'Trying every possible order of thirty deliveries is on the factorial rung. Knowing that tells you to look for a method that is good enough, not perfect.',
    },
  ],

  interview: [
    {
      id: 'common-growth-rates-order',
      level: 'beginner',
      type: 'concept',
      question:
        'Put these in order from the slowest growth to the fastest, and give an example of each: O(n²), O(1), O(n log n), O(log n), O(n), O(2ⁿ).',
      expects:
        'The right order, O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ), with a believable example for each. Saying what happens to each when the input doubles shows real understanding.',
      approach: 'Line them up by asking one question of each: what happens to the work when the input doubles?',
      steps: [
        'O(1), constant time: nothing changes. Reading the first item of a list.',
        'O(log n), logarithmic time: one more step. Finding a name in a phone book by halving.',
        'O(n), linear time: twice the work. Adding up a list.',
        'O(n log n), linearithmic time: a little more than twice. Putting a list in order.',
        'O(n²), quadratic time: four times the work. Comparing every item with every other item.',
        'O(2ⁿ), exponential time: the work is multiplied by itself. Trying every combination of yes and no for n things.',
      ],
      why: 'Each rate eventually overtakes every rate before it, whatever constants are involved, so the order is fixed.',
      alternatives: [],
      hints: ['Which one does not depend on n at all?', 'Which one doubles its work when a single item is added?'],
      followUps: ['Where does O(n!) go?', 'Where would O(n³) go?'],
    },
    {
      id: 'common-growth-rates-logarithm',
      level: 'beginner',
      type: 'concept',
      question: 'Without using any formula, explain what a logarithm is and why halving methods are so fast.',
      expects:
        'That the logarithm of n is the number of times n can be halved before reaching 1, and that this number grows very slowly: doubling n adds only one. A concrete figure, such as about 20 for a million, makes the answer convincing.',
      approach: 'Define it by halving, give two or three values, then turn it round: doubling the input adds one step.',
      steps: [
        'Take a number and halve it again and again until you reach 1.',
        'The number of halvings is its logarithm. For 8 it is 3: 8, 4, 2, 1.',
        'For 1,000 it is about 10, and for a million about 20.',
        'A method that throws away half of its input at each step therefore needs only about log n steps.',
        'Doubling the input adds just one halving, so the work hardly grows.',
      ],
      why: 'Halving shrinks a number far faster than taking one away, so the count of halvings stays small even for a huge number.',
      alternatives: ['Seen the other way round: the logarithm of n is how many times you must double 1 to reach n.'],
      hints: ['How many times can you halve 16?', 'What happens to that count if you start from 32?'],
      followUps: ['Why does the halving method need the names to be in order?', 'What is the logarithm of 1?'],
    },
    {
      id: 'common-growth-rates-doubling-loop',
      level: 'intermediate',
      type: 'output',
      question: 'What does this code print, and what is its Big O?',
      snippet: {
        javascript: `const n = 1000
let steps = 0

for (let i = 1; i < n; i = i * 2) {
  steps = steps + 1
}

console.log(steps)
`,
      },
      expects:
        'That it prints 10 and is O(log n). The candidate should notice that the counter doubles, and that doubling up to n takes as many steps as halving down from n.',
      approach: 'Write out the values of the counter. Do not assume the loop runs n times because n is in the condition.',
      steps: [
        '`i` starts at 1 and is doubled each time round.',
        'It takes the values 1, 2, 4, 8, 16, 32, 64, 128, 256 and 512. That is ten values below 1,000.',
        'The next value, 1,024, is not less than 1,000, so the loop ends.',
        'The program prints 10.',
        'Doubling reaches n in about log n steps, so the loop is O(log n).',
      ],
      why: 'A counter that doubles covers the distance to n as quickly as halving covers the distance from n down to 1.',
      alternatives: [],
      hints: ['How does `i` change each time round?', 'How many doublings does it take to get past 1,000?'],
      followUps: ['What would it print for n = 2,000?', 'What is the Big O if the last part is `i = i + 2`?'],
    },
  ],

  exercises: [
    {
      id: 'common-growth-rates-halvings',
      title: 'How many halvings?',
      level: 'beginner',
      kind: 'function',
      functionName: 'halvings',
      prompt: [
        'Write a function `halvings(n)` that returns how many times `n` can be halved before it reaches 1.',
        'When a halving does not come out whole, drop the remainder: half of 5 counts as 2. `Math.floor(x)` rounds `x` down to a whole number.',
      ],
      examples: [
        { input: 'halvings(8)', output: '3', note: '8, then 4, then 2, then 1.' },
        { input: 'halvings(10)', output: '3', note: '10, then 5, then 2, then 1.' },
      ],
      constraints: ['`n` is a whole number, 1 or more.', '`halvings(1)` is 0: it is already 1.'],
      starter: {
        javascript: `function halvings(n) {
  let steps = 0

  return steps
}
`,
      },
      tests: [
        { args: [1], returns: 0 },
        { args: [2], returns: 1 },
        { args: [8], returns: 3 },
        { args: [10], returns: 3 },
        { args: [16], returns: 4 },
        { args: [1000], returns: 9 },
        { args: [1024], returns: 10 },
      ],
      hints: [
        'Use a `while` loop that carries on while `n` is more than 1.',
        'Inside the loop, replace `n` with `Math.floor(n / 2)` and add 1 to the counter.',
      ],
      solutions: [
        {
          title: 'Halve until 1 is left',
          code: {
            javascript: `function halvings(n) {
  let steps = 0

  while (n > 1) {
    n = Math.floor(n / 2)
    steps = steps + 1
  }

  return steps
}
`,
          },
          explanation:
            'Each trip round the loop halves `n` and counts one step. The loop stops when `n` reaches 1. For 1,000 that takes only 9 trips, and for 1,024 it takes 10: doubling the number adds one step. The function works out the logarithm of `n`, and it runs in logarithmic time itself.',
          complexity: { time: 'O(log n): one step for each halving.', space: 'O(1): one counter.' },
        },
      ],
    },
    {
      id: 'common-growth-rates-switches',
      title: 'Every way to set the switches',
      level: 'beginner',
      kind: 'function',
      functionName: 'combinations',
      prompt: [
        'A panel has `n` light switches, and each one is either on or off.',
        'Write a function `combinations(n)` that returns how many different ways the whole panel can be set. Work it out with a loop: start from 1 way for no switches, and double it for every switch.',
      ],
      examples: [
        { input: 'combinations(1)', output: '2', note: 'On, or off.' },
        { input: 'combinations(3)', output: '8' },
      ],
      constraints: ['`n` is a whole number from 0 to 30.', 'A panel with no switches can be set in exactly 1 way.'],
      starter: {
        javascript: `function combinations(n) {
  let ways = 1

  return ways
}
`,
      },
      tests: [
        { args: [0], returns: 1 },
        { args: [1], returns: 2 },
        { args: [2], returns: 4 },
        { args: [3], returns: 8 },
        { args: [10], returns: 1024 },
        { args: [20], returns: 1048576 },
      ],
      hints: [
        'Each new switch can be on or off for every setting of the others, so it doubles the number of ways.',
        'Loop `n` times, and in the loop body assign `ways * 2` to `ways`.',
      ],
      solutions: [
        {
          title: 'Double once for each switch',
          code: {
            javascript: `function combinations(n) {
  let ways = 1

  for (let i = 0; i < n; i++) {
    ways = ways * 2
  }

  return ways
}
`,
          },
          explanation:
            'The loop itself is linear: n doublings. What it works out is 2ⁿ, the number of settings, and that number grows exponentially. Ten switches have 1,024 settings and twenty have more than a million. A method that had to try every setting would run in exponential time.',
          complexity: { time: 'O(n) to work out the number. Trying every setting would be O(2ⁿ).', space: 'O(1): one variable.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'growth-rates',
    input: { size: 12, curves: ['constant', 'logarithmic', 'linear', 'linearithmic', 'quadratic'], scale: 'linear' },
    intro:
      'Five of the seven growth rates on one chart. Slide the input size and watch the quadratic curve pull away while the logarithmic one barely lifts off the floor.',
  },

  experiment: {
    visualizer: 'growth-rates',
    input: {
      size: 10,
      curves: ['constant', 'logarithmic', 'linear', 'linearithmic', 'quadratic', 'exponential', 'factorial'],
      scale: 'linear',
    },
    intro:
      'All seven growth rates, to switch on and off. The table gives the steps for the input size you choose, and what that many steps would feel like at one step every millisecond.',
    tasks: [
      'Leave only Linear and Quadratic switched on. At which input size does quadratic take exactly ten times as many steps as linear?',
      'Switch on Exponential at size 10. It leaves the top of the chart. Read its steps from the table, then switch to the tenfold scale to see the whole curve.',
      'Find the smallest input size at which Factorial would take more than a year.',
      'Compare Logarithmic at size 2 and at size 30. How many steps did it gain while the input grew fifteen times over?',
      'On the tenfold scale, which curves flatten out as the input grows and which keep climbing?',
    ],
  },

  quiz: [
    {
      id: 'common-growth-rates-quiz-ladder',
      type: 'order',
      question: 'Put these growth rates in order, from the slowest growth to the fastest.',
      steps: [
        'O(1), constant',
        'O(log n), logarithmic',
        'O(n), linear',
        'O(n log n), linearithmic',
        'O(n²), quadratic',
        'O(2ⁿ), exponential',
      ],
      why: 'Each one is overtaken by the next once the input is large enough. Ask what happens when the input doubles: nothing, one more step, twice, a bit more than twice, four times, and the work multiplied by itself.',
    },
    {
      id: 'common-growth-rates-quiz-halve',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `let left = 32
let steps = 0

while (left > 1) {
  left = left / 2
  steps = steps + 1
}

console.log(steps)
`,
      },
      answer: ['5'],
      why: '32 becomes 16, 8, 4, 2 and then 1. That is five halvings, so the logarithm of 32 is 5. Twice the 16 of the example in the lesson, and only one more step.',
    },
    {
      id: 'common-growth-rates-quiz-eleven',
      type: 'choice',
      question: 'An exponential method, O(2ⁿ), takes about 1,000 steps for 10 items. About how many does it take for 11 items?',
      options: [
        {
          text: 'About 2,000.',
          correct: true,
          why: 'In exponential time each extra item doubles the work. One more item, twice the steps.',
        },
        { text: 'About 1,001.', why: 'Adding a fixed amount per item is linear growth. Exponential growth doubles.' },
        {
          text: 'About 1,100.',
          why: 'A tenth more work for a tenth more input is what linear time does. Here a single extra item doubles everything.',
        },
        {
          text: 'About 1,000,000.',
          why: 'That is far too much for one extra item. It is roughly what twenty items would take.',
        },
      ],
    },
    {
      id: 'common-growth-rates-quiz-divide',
      type: 'blank',
      question: 'Fill in the blank so that the loop runs in logarithmic time.',
      code: {
        javascript: `let left = 16
let steps = 0

while (left > 1) {
  left = left / ___
  steps = steps + 1
}

console.log(steps)
`,
      },
      answers: ['2'],
      prints: ['4'],
      why: 'Dividing by 2 halves what is left on every trip round the loop. 16 reaches 1 after four halvings.',
    },
    {
      id: 'common-growth-rates-quiz-job',
      type: 'choice',
      question: 'Which of these jobs with a phone book of n names takes quadratic time?',
      options: [
        {
          text: 'Comparing every person with every other person, to see whether two of them share a number.',
          correct: true,
          why: 'Each of the n people is compared with about n others: n × n comparisons.',
        },
        { text: 'Counting the people called Smith by reading every name.', why: 'Each name is read once. That is linear time.' },
        {
          text: 'Finding one name by opening the book in the middle and halving.',
          why: 'Halving what is left at every step is logarithmic time.',
        },
        { text: 'Opening the book at the bookmark.', why: 'That is one movement, whatever the size of the book: constant time.' },
      ],
    },
  ],

  takeaways: [
    'Seven growth rates cover most methods: constant, logarithmic, linear, linearithmic, quadratic, exponential and factorial.',
    'To tell them apart, ask what happens to the work when the input doubles.',
    'The logarithm of n is the number of times n can be halved. It grows very slowly: about 20 for a million.',
    'Up to quadratic, large inputs are slow but possible. Exponential and factorial time are out of reach beyond a few dozen items.',
    'The order of the rungs never changes. Constants only decide what happens on small inputs.',
  ],

  related: [
    { lesson: 'big-o-notation', why: 'The notation these seven are written in.' },
    { lesson: 'analyzing-code', why: 'How to tell which rung a piece of code is on by reading it.' },
    { module: 'searching', why: 'The halving method for finding one item, done properly.' },
    { module: 'sorting', why: 'Where linearithmic time comes from.' },
  ],
}
