// Lesson 2 of "Time and space complexity". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'big-o-notation',
  module: 'complexity',
  title: 'Big O: saying how work grows',
  summary:
    'Big O is a short way of writing how fast the work of a method grows as its input grows, leaving out the details that do not matter.',

  terms: [
    {
      term: 'growth rate',
      meaning: 'How quickly a step count increases as the input size increases.',
    },
    {
      term: 'Big O',
      meaning: 'A way of writing a growth rate, such as O(n). It promises that the work grows no faster than this.',
    },
    {
      term: 'upper bound',
      meaning: 'A limit from above: something that the real value never goes over.',
    },
  ],

  intro: [
    'Step counts get untidy quickly. Count only the looks at each item and a loop takes n steps. Count the comparisons as well and it takes 2n. Add the lines before and after the loop and it takes 2n + 3.',
    'Those are three different answers for the same code. Yet they all agree about the thing you actually wanted to know: give the loop twice as much to do and it does about twice the work.',
    'Programmers have a short way of writing down that shared part and nothing else. It is called **Big O**, and you will meet it in every book, every interview and every piece of documentation about code.',
  ],

  why: [
    'Without a common way to talk about growth, people fall back on words like “fast” and “slow”, which mean nothing without a comparison.',
    'Exact step counts are no better. They depend on what you chose to count, so two people can study the same code and come back with different numbers. And the numbers are harder to compare than they look: is 100n better or worse than n × n? It depends on n.',
    'What stays the same, whoever does the counting, is the **growth rate**: how quickly the step count increases as the input size increases. Big O is a name tag for a growth rate. Two methods with the same tag behave alike when the input gets large. Two with different tags do not, and the tags tell you which one will fall behind.',
  ],

  analogy: [
    'Think about how the cost of a party grows with the number of guests.',
    {
      type: 'list',
      items: [
        '**Hiring a hall for a flat fee.** The price is the same for five guests or fifty. The guests do not come into it.',
        '**Paying for food per head.** Twice the guests, twice the bill. It does not matter whether a meal costs 9 or 12, or whether there is a small booking charge on top: the bill still grows in step with the guests.',
        '**Everyone shakes hands with everyone.** Each new guest has to greet all the others. Twice the guests means about four times the handshakes.',
      ],
    },
    'Before you know a single price, you can say which kind of cost each one is: flat, per head, or everyone with everyone. That kind is what Big O writes down. The exact prices are the details it leaves out.',
  ],

  beginner: [
    'Big O is written as a capital O followed by brackets, with a simple rule inside that uses n, the input size. Here are the three you will meet most.',
    {
      type: 'table',
      head: ['Written', 'Said aloud', 'Everyday name', 'What it means'],
      rows: [
        ['O(1)', '“O of one”', 'constant', 'The work stays the same, however big the input is. The flat fee.'],
        ['O(n)', '“O of n”', 'linear', 'Twice the input, twice the work. Paying per head.'],
        ['O(n²)', '“O of n squared”', 'quadratic', 'Twice the input, four times the work. Everyone with everyone.'],
      ],
      caption: 'n² means n × n. The next lesson goes through the everyday names one by one.',
    },
    'Reading the first item of a list is O(1): one step, whatever the size. Adding up a list with one loop is O(n): one step for each item.',
    'O(n²) usually comes from a loop inside a loop. For each item, the inner loop goes through every item again:',
    {
      type: 'code',
      code: {
        javascript: `const n = 4
let steps = 0

for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
      caption: 'Prints 16.',
    },
    'The outer loop goes round 4 times, and each time the inner loop goes round 4 times, so the counted line runs 4 × 4 = 16 times. With n items it runs n × n times, which is written n².',
    'To find the Big O of a step count, keep the part that grows fastest and drop everything else, including any number it is multiplied by. A count of 2n + 3 is O(n). So is n, and so is 100n. A count of n² + 5n is O(n²), because for large inputs the n² part does almost all the growing.',
    {
      type: 'callout',
      kind: 'note',
      title: 'Why throw the numbers away?',
      text: 'Because they depend on what you counted and on the computer, while the growth rate does not. Big O deliberately keeps only what every way of counting agrees on.',
    },
  ],

  technical: [
    'Big O has an exact meaning, and it contains the words “at most”.',
    'A step count is O(n) when you can find a multiplier and a starting point such that, from the starting point on, the step count is never more than the multiplier times n. The multiplier is usually called the constant, because it does not change with n.',
    'Take a step count of 3n + 5. Choose the constant 4 and the starting point n = 5. At n = 5 the step count is 20 and 4 × n is also 20. From there on, 4 × n pulls ahead and never falls behind again. So 3n + 5 is O(n).',
    'In other words, 4 × n is an **upper bound** on the step count: a ceiling it never goes through. Big O always names an upper bound.',
    {
      type: 'list',
      items: [
        '**Why a constant is allowed.** It soaks up the numbers that were dropped, like the 3 in 3n + 5.',
        '**Why a starting point is allowed.** Small inputs can be untidy. Big O is a statement about the long run, so it is allowed to ignore the first few sizes.',
        '**What is not allowed.** The constant must stay fixed. If you would need a bigger and bigger constant as n grows, the claim is false.',
      ],
    },
    'Because Big O says “at most”, a loose statement can still be true. 3n + 5 is O(n²) as well, since n² is also a ceiling over it. That is correct but unhelpful, in the way that “the journey takes at most a year” is correct but unhelpful. By habit, people give the lowest ceiling they can.',
    'Big O is about growth, not speed. A method that takes 100n steps is O(n), and one that takes n² steps is O(n²), yet for every input smaller than 100 the second one takes fewer steps. Big O tells you who wins in the end. For small inputs it promises nothing.',
    'When a method takes more steps on some inputs than on others of the same size, its Big O is usually given for the unluckiest input. A later lesson looks at the lucky ones too.',
  ],

  figures: [
    {
      figure: 'ceiling-line',
      caption:
        'A step count and a ceiling. Before the starting point the step count is above the ceiling. From the starting point on it stays underneath for ever, and that is all Big O asks.',
    },
  ],

  walkthrough: {
    intro:
      'Every guest at a party greets every guest. The loop inside the loop is what makes the work grow so much faster than the guest list.',
    code: {
      javascript: `const guests = ['Asha', 'Ben', 'Chen']
let steps = 0

for (const first of guests) {
  for (const second of guests) {
    steps = steps + 1
  }
}

console.log(steps)
`,
    },
    steps: [
      { lines: [1], text: 'The input: three guests, so n is 3.' },
      { lines: [2], text: 'The step counter starts at 0.' },
      {
        lines: [4],
        text: 'The outer loop takes each guest in turn. Its body runs 3 times: n times in general.',
      },
      {
        lines: [5],
        text: 'The inner loop goes through the whole guest list again, from the start, for every single guest of the outer loop.',
      },
      {
        lines: [6],
        text: 'The counted line. It runs 3 times for Asha, 3 times for Ben and 3 times for Chen: 9 times in all.',
      },
      {
        lines: [10],
        text: 'This prints 9, which is 3 × 3. With n guests it would be n × n, so the code is O(n²).',
      },
    ],
    output: ['9'],
  },

  complexity: {
    time: {
      summary: 'n × n steps for n guests, which is O(n²).',
      best: 'There is no lucky guest list. Both loops always go all the way round, so n guests always take n × n steps.',
      average: 'n × n steps. Three guests take 9 steps, ten take 100 and a thousand take a million.',
      worst: 'The same n × n steps. Nothing about the guests themselves changes how often the loops go round.',
      growth: { best: 'quadratic', average: 'quadratic', worst: 'quadratic' },
      why: [
        'The inner loop does n steps. The outer loop makes it do so n times over. Work that is repeated is multiplied, not added.',
        'Double the guest list and both loops double, so the step count goes up four times. That is the growth rate that O(n²) names.',
        'Two loops written one after the other would be different: n steps and then n more, 2n in all, which is O(n). It is putting one loop inside the other that multiplies.',
      ],
    },
    space: {
      summary: 'Three variables besides the guest list, however many guests there are: O(1).',
      growth: 'constant',
      why: [
        'The code keeps `steps`, `first` and `second`. It reuses them on every iteration and never builds anything that gets longer as the list gets longer.',
      ],
    },
  },

  prosCons: {
    pros: [
      'A few characters say how a method behaves as its input grows.',
      'Two people who count steps in different ways still arrive at the same Big O.',
      'It makes methods easy to compare: different tags mean one will fall behind for large inputs.',
    ],
    cons: [
      'It hides the constant. Two O(n) methods can differ by a factor of ten and carry the same tag.',
      'It says nothing about small inputs, where a method with a worse tag can be the quicker one.',
      'It is only an upper bound. A true statement such as “this is O(n²)” can be far above what really happens.',
    ],
  },

  mistakes: [
    {
      title: 'Keeping the small print',
      text: 'O(2n + 3) is not wrong so much as pointless: the whole idea is to leave the 2 and the 3 out. Keep the fastest-growing part, drop the number in front of it, and write O(n).',
    },
    {
      title: 'Adding when you should multiply',
      text: 'A loop inside a loop does not take n + n steps. For every round of the outer loop the inner loop runs all the way through, so the counts multiply: n × n. Loops that follow one another add. Loops inside one another multiply.',
      wrong: {
        javascript: `const n = 4
let steps = 0

for (let i = 0; i < n; i++) {
  steps = steps + 1
}

for (let j = 0; j < n; j++) {
  steps = steps + 1
}

console.log(steps)
`,
      },
      right: {
        javascript: `const n = 4
let steps = 0

for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
    },
    {
      title: 'Reading Big O as a speed',
      text: 'O(n) does not mean “takes n seconds” or even “takes n steps”. It names a growth rate. An O(n²) method can beat an O(n) one on a small input. The tag only settles the argument once the input is large.',
    },
  ],

  applications: [
    {
      title: 'Reading documentation',
      text: 'Descriptions of ready-made code often state the Big O of each thing it can do, so that you can tell which are safe to use on large amounts of data.',
    },
    {
      title: 'Planning for growth',
      text: 'A feature that is O(n²) in the number of users may be fine with a hundred users and unusable with a hundred thousand. The tag warns you before the users arrive.',
    },
    {
      title: 'Interviews',
      text: 'Almost every coding interview ends with “what is the Big O of your solution?”. A clear answer, with the reason, counts for as much as the code.',
    },
  ],

  interview: [
    {
      id: 'big-o-notation-meaning',
      level: 'beginner',
      type: 'concept',
      question: 'What does it mean to say that a method is O(n)?',
      expects:
        'That its work grows no faster than in step with the input size: doubling the input at most roughly doubles the work. A strong answer says that it is an upper bound, that constants are ignored, and that it describes large inputs.',
      approach: 'Start with the plain meaning, then add the three things Big O leaves out or allows: constants, small inputs and the words “at most”.',
      steps: [
        'n is the input size, for example the number of items in a list.',
        'O(n) says the step count grows in step with n: twice the input, about twice the work.',
        'It ignores constants. A method taking n steps and one taking 10n steps are both O(n).',
        'It is a statement about large inputs. Small ones may behave differently.',
        'It is an upper bound: the work grows no faster than this, and might grow more slowly.',
      ],
      why: 'Constants and small inputs depend on the computer and on what is counted. The growth rate does not, so it is the part worth naming.',
      alternatives: [],
      hints: ['What happens to the work when the input doubles?', 'Is a method that takes 5n + 2 steps also O(n)?'],
      followUps: ['Give an example of code that is O(1).', 'Can an O(n²) method ever be quicker than an O(n) one?'],
    },
    {
      id: 'big-o-notation-drop',
      level: 'beginner',
      type: 'complexity',
      question: 'A method takes 3n + 5 steps. What is its Big O, and why is it fair to drop the 3 and the 5?',
      expects:
        'O(n), with a reason for each thing dropped: the 5 stops mattering as n grows, and the 3 does not change how the count grows. The best answers show a constant and a starting point that make the claim true.',
      approach: 'Deal with the two numbers separately. Then back the answer up with one constant and one starting point.',
      steps: [
        'The 5 is a fixed extra. At n = 1,000 the count is 3,005, and the 5 is too small to notice.',
        'The 3 multiplies every count by the same amount. Doubling n still doubles the work, with or without it.',
        'So the growth rate is that of n, and the Big O is O(n).',
        'To check it against the exact meaning, choose the constant 4. From n = 5 on, 3n + 5 is never more than 4 × n.',
      ],
      why: 'Big O names the growth rate. A fixed extra and a fixed multiplier change the numbers but not the way they grow.',
      complexity: {
        time: 'O(n): 3n + 5 steps grow in step with n.',
        space: 'Not asked: the question gives only the step count.',
      },
      answer: { time: 'linear' },
      alternatives: ['Any constant bigger than 3 works, each with its own starting point. With the constant 8 the claim already holds from n = 1.'],
      hints: ['Which part of 3n + 5 gets bigger when n does?', 'Try n = 5 in both 3n + 5 and 4 × n.'],
      followUps: ['Is 3n + 5 also O(n²)?', 'Why can no constant make 3n + 5 stay under a flat ceiling?'],
    },
    {
      id: 'big-o-notation-two-loops',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print, and what is its Big O?',
      snippet: {
        javascript: `const n = 4
let steps = 0

for (let i = 0; i < n; i++) {
  steps = steps + 1
}

for (let j = 0; j < n; j++) {
  steps = steps + 1
}

console.log(steps)
`,
      },
      expects:
        'That it prints 8 and is O(n), not O(n²). The point of the question is to see whether the candidate tells loops that follow one another from loops inside one another.',
      approach: 'Check how the loops sit: is the second one inside the body of the first, or after it?',
      steps: [
        'The first loop ends at its closing bracket before the second one starts. They are separate.',
        'The first loop takes n steps: 4.',
        'The second loop takes n more: another 4.',
        'The program prints 8. In general the count is n + n = 2n.',
        'Dropping the 2 gives O(n).',
      ],
      why: 'Work done one piece after another adds up. Only work done inside a repetition is multiplied.',
      alternatives: [],
      hints: ['Where does the body of the first loop end?', 'How many steps does each loop take by itself?'],
      followUps: ['Move the second loop inside the first. What does it print now?', 'What is the Big O of three loops in a row?'],
    },
  ],

  exercises: [
    {
      id: 'big-o-notation-tags',
      title: 'Name the growth',
      level: 'beginner',
      kind: 'steps',
      prompt: [
        'Five methods have these step counts for an input of size n. Give the Big O of each, and say in a few words what you dropped and why.',
        {
          type: 'list',
          items: ['7 steps', '2n + 10 steps', 'n² + 3n steps', '5n² steps', 'n + 1,000,000 steps'],
        },
      ],
      examples: [{ input: '4n + 1', output: 'O(n): the 1 stops mattering and the 4 does not change the growth.' }],
      constraints: ['Give the lowest ceiling that is true, not just any true one.'],
      hints: [
        'For each count, ask which part gets bigger as n gets bigger. If none does, the count does not grow at all.',
        'A huge fixed number is still a fixed number.',
      ],
      solutions: [
        {
          title: 'Keep what grows fastest',
          explanation:
            'In every case the method is the same: find the part that grows fastest, drop any number it is multiplied by, and drop everything that grows more slowly or does not grow at all.',
          steps: [
            '7 is O(1). Nothing in it depends on n, so the work never changes.',
            '2n + 10 is O(n). The 10 stops mattering and the 2 does not change the growth.',
            'n² + 3n is O(n²). For large n the n² part is far bigger than the 3n part.',
            '5n² is O(n²). Only the 5 is dropped.',
            'n + 1,000,000 is O(n). A million is a lot, but it does not grow. Once n is in the billions it is the n that counts.',
          ],
          complexity: { time: 'Not a method, so there is nothing to count.', space: 'Nothing to count.' },
        },
      ],
    },
    {
      id: 'big-o-notation-duplicate',
      title: 'Is anything there twice?',
      level: 'beginner',
      kind: 'function',
      functionName: 'hasDuplicate',
      prompt: [
        'Write a function `hasDuplicate(numbers)` that returns `true` if any number appears in the list more than once, and `false` if every number is different.',
        'Compare each number with every number that comes after it. When you have finished, work out the Big O of what you wrote.',
      ],
      examples: [
        { input: 'hasDuplicate([4, 9, 2, 7])', output: 'false' },
        { input: 'hasDuplicate([4, 9, 4])', output: 'true', note: '4 appears twice.' },
      ],
      constraints: ['The list may be empty or hold a single number. Neither can contain a duplicate.'],
      starter: {
        javascript: `function hasDuplicate(numbers) {
  return false
}
`,
      },
      tests: [
        { args: [[4, 9, 2, 7]], returns: false },
        { args: [[4, 9, 4]], returns: true },
        { args: [[]], returns: false },
        { args: [[5]], returns: false },
        { args: [[1, 1]], returns: true },
        { args: [[3, 8, 1, 8]], returns: true },
        { args: [[0, -1, 1]], returns: false },
      ],
      hints: [
        'You need the positions, so use counting loops: `for (let i = 0; i < numbers.length; i++)`.',
        'The inner loop can start at `i + 1`. There is no need to compare a number with itself, or to compare the same two numbers twice.',
        'Return `true` as soon as two numbers match. Return `false` only after both loops have finished.',
      ],
      solutions: [
        {
          title: 'Every number against every later number',
          code: {
            javascript: `function hasDuplicate(numbers) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] === numbers[j]) {
        return true
      }
    }
  }

  return false
}
`,
          },
          explanation:
            'The outer loop picks a number and the inner loop compares it with each number after it. If the function gets through every pair without a match, nothing appears twice. A loop inside a loop over the same list multiplies the work, so this is O(n²), even though starting the inner loop at `i + 1` roughly halves the number of comparisons. Halving is a constant, and Big O drops constants.',
          complexity: { time: 'O(n²): each number is compared with every number after it.', space: 'O(1): two counters.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bounds',
    input: { f: 'three-n-plus-five', g: 'n', claim: 'upper', constant: 4, start: 5, claims: ['upper'] },
    intro:
      'The step count 3n + 5, with 4 × n as its ceiling. Slide the starting point to the left and the claim breaks. Slide it back to 5 and it holds for ever.',
  },

  experiment: {
    visualizer: 'bounds',
    input: { f: 'three-n-plus-five', g: 'n', claim: 'upper', constant: 4, start: 1, claims: ['upper'] },
    intro:
      'Choose a step count, something to compare it with, a constant and a starting point. The explorer says whether the Big O claim holds for every n from the starting point on.',
    tasks: [
      'With 3n + 5 and the constant 4, find the smallest starting point from which the claim holds.',
      'Set the constant to 3. Can any starting point keep 3n + 5 under 3 × n? What does the explorer advise?',
      'Compare n² + 3n with n. Try the biggest constant there is. Why can nothing make this claim true?',
      'Compare 3n + 5 with n². The claim holds easily. Why is “3n + 5 is O(n²)” true but not much use?',
      'Find a constant and a starting point that show 2n² + 10 is O(n²).',
    ],
  },

  quiz: [
    {
      id: 'big-o-notation-quiz-meaning',
      type: 'choice',
      question: 'A method is O(n). What does that tell you?',
      options: [
        {
          text: 'When the input doubles, the work at most roughly doubles.',
          correct: true,
          why: 'O(n) names a growth rate: the work grows no faster than in step with the input size.',
        },
        {
          text: 'It takes exactly n steps.',
          why: 'It might take 2n + 3 steps, or 100n. Big O drops those numbers and keeps only how the count grows.',
        },
        {
          text: 'It takes n seconds.',
          why: 'Big O is not about seconds. It says how the step count grows, on any computer.',
        },
        {
          text: 'It is quicker than every O(n²) method on every input.',
          why: 'On small inputs an O(n²) method can take fewer steps. The O(n) method is only sure to win once the input is large.',
        },
      ],
    },
    {
      id: 'big-o-notation-quiz-mixed',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const n = 3
let steps = 0

for (let i = 0; i < n; i++) {
  steps = steps + 1
}

for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
      answer: ['12'],
      why: 'The first loop adds 3. The loop inside a loop adds 3 × 3 = 9. Together that is 12. In general it is n + n², and since the n² part grows fastest the code is O(n²).',
    },
    {
      id: 'big-o-notation-quiz-tag',
      type: 'choice',
      question: 'A method takes 5n + 20 steps. Which is the best way to describe it?',
      options: [
        {
          text: 'O(n)',
          correct: true,
          why: 'The 20 stops mattering as n grows, and the 5 does not change the growth rate. What is left is n.',
        },
        {
          text: 'O(5n + 20)',
          why: 'This keeps exactly the details that Big O exists to leave out.',
        },
        {
          text: 'O(1)',
          why: 'O(1) is for work that does not grow at all. This count gets bigger whenever n does.',
        },
        {
          text: 'O(n²)',
          why: 'It is true, because n² is also a ceiling over 5n + 20, but it is far too loose. Give the lowest ceiling you can.',
        },
      ],
    },
    {
      id: 'big-o-notation-quiz-inner',
      type: 'blank',
      question: 'Fill in the blank so that the counted line runs n × n times.',
      code: {
        javascript: `const n = 4
let steps = 0

for (let i = 0; i < n; i++) {
  for (let j = 0; j < ___; j++) {
    steps = steps + 1
  }
}

console.log(steps)
`,
      },
      answers: ['n'],
      prints: ['16'],
      why: 'For the work to be n × n, the inner loop must go round n times on every round of the outer loop. With n set to 4 that is 16 steps.',
    },
    {
      id: 'big-o-notation-quiz-order',
      type: 'order',
      question: 'Put these from the slowest growth to the fastest.',
      steps: [
        'O(1): the work never changes.',
        'O(n): twice the input, twice the work.',
        'O(n²): twice the input, four times the work.',
      ],
      why: 'Flat, then in step with the input, then the input multiplied by itself. For large inputs each one is left far behind by the next.',
    },
  ],

  takeaways: [
    'Big O names a growth rate: how fast the step count grows as the input size grows.',
    'To find it, keep the fastest-growing part of the step count and drop the rest, including any number in front.',
    'O(1) is flat, O(n) grows in step with the input, and O(n²) grows with the input multiplied by itself.',
    'Big O is an upper bound. It says “at most”, from some starting point on, for some fixed constant.',
    'It describes large inputs. It does not say which method is quicker on a small one.',
  ],

  related: [
    { lesson: 'common-growth-rates', why: 'The growth rates you will meet again and again, each with an everyday example.' },
    { lesson: 'counting-steps', why: 'Where the step counts that Big O describes come from.' },
    { lesson: 'best-average-worst', why: 'Lucky and unlucky inputs, and the two relatives of Big O.' },
  ],
}
