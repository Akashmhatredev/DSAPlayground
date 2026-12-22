// Lesson 1 of "Monotonic stacks and queues". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'monotonic-stack',
  module: 'monotonic-structures',
  title: 'Monotonic stacks: the next greater number',
  summary:
    'A monotonic stack keeps its values in order by popping every value a new one beats; one walk along a list with it finds the next greater number for every position, in O(n) time instead of O(n²).',

  terms: [
    {
      term: 'monotonic stack',
      meaning: 'A stack whose values stay in order from the bottom to the top, never going up (or never going down). Before a new value is pushed, every value on top that it beats is popped, so the order is never broken.',
    },
    {
      term: 'next greater element',
      meaning: 'For one number in a list, the first number to its right that is greater than it. When no greater number comes later, the answer is usually written as -1.',
    },
  ],

  intro: [
    'The stacks lessons used a stack for jobs where the newest thing is dealt with first: closing brackets, undoing changes. This lesson uses a stack for a question about a list of numbers. For every number, which number to its right is the first one greater than it?',
    'Weather records ask it as "how many days until a warmer day?". Share prices ask it as "when is today’s price next beaten?". You can answer it for every number at once with a single walk along the list, using a stack that keeps its numbers in order. That stack has a name, and it is the tool of this whole module.',
  ],

  why: [
    'The obvious way is two loops. For each number, look to its right, one number at a time, until you find a greater one. On a list that falls, such as 9, 7, 5, 3, every look runs to the end and finds nothing, and the work adds up to about n × n ÷ 2 comparisons: about 5,000,000,000 for 100,000 temperatures.',
    'The double loop throws away what it learns. Looking right from 9, it passes 7, 5 and 3; then it starts again from 7 and reads 5 and 3 a second time. A better way keeps only the numbers still waiting for an answer, in an order where only one of them ever needs checking. Each number goes on the stack once and comes off at most once, so the whole job takes about 2n steps.',
  ],

  analogy: [
    'Picture a long row of people in a crowd, all facing a stage at the right-hand end. Each person wants to know who is the first person in front of them that is taller than them: the one who blocks their view.',
    'A steward walks along the row from the back to the front with a notepad, listing the people still waiting for an answer. At each new person, the steward looks at the last name on the list. If the new person is taller, they are the answer for that waiting person: cross the name off and look at the new last name. When the last name belongs to someone at least as tall, stop, and write the new person at the end of the list, because they are waiting now too.',
    'Everyone on the list is at least as tall as everyone written after them, so the list runs from the tallest to the shortest. That is why the steward only checks the last name: if the new person is not taller than the shortest one waiting, they are not taller than anyone on the list.',
  ],

  beginner: [
    'A **monotonic stack** is a stack whose values stay in order from the bottom to the top. You met the word monotonic when searching on the answer: only ever going one way. In this lesson the numbers on the stack only ever go down, or stay the same, from the bottom to the top. Before a new value is pushed, every value on top that it beats is popped, so the order is never broken.',
    'The question it answers here is the **next greater element**: for each number in a list, the first number to its right that is greater than it. When no greater number comes later, the answer is -1.',
    'Take the numbers 2, 7, 3, 5, 4, 6, 8. The next greater element of 3 is 5. The next greater element of 5 is 6, not 4, because 4 is smaller. Nothing comes after 8, so its answer is -1.',
    'The stack holds positions, not numbers: the positions still waiting for their answer. Walk along the list. For each new number, pop every waiting position whose number is smaller, and write the new number as its answer. Then push the new number’s own position, because it is waiting now too.',
    {
      type: 'table',
      caption: 'The walk on 2, 7, 3, 5, 4, 6, 8. The stack is written bottom to top, as positions, with their numbers in brackets.',
      head: ['Position: number', 'What happens', 'Stack afterwards'],
      rows: [
        ['0: 2', 'Nothing is waiting. Push 0.', '0 (2)'],
        ['1: 7', '7 > 2: pop 0, whose answer is 7. Push 1.', '1 (7)'],
        ['2: 3', '3 is not greater than 7. Push 2.', '1 (7), 2 (3)'],
        ['3: 5', '5 > 3: pop 2, whose answer is 5. 5 is not greater than 7. Push 3.', '1 (7), 3 (5)'],
        ['4: 4', '4 is not greater than 5. Push 4.', '1 (7), 3 (5), 4 (4)'],
        ['5: 6', '6 > 4: pop 4, answer 6. 6 > 5: pop 3, answer 6. 6 is not greater than 7. Push 5.', '1 (7), 5 (6)'],
        ['6: 8', '8 > 6: pop 5, answer 8. 8 > 7: pop 1, answer 8. Push 6.', '6 (8)'],
      ],
    },
    'At the end, position 6 is still waiting. Nothing came after 8, so its answer stays -1. The answers are 7, 8, 5, 6, 6, 8, -1. Read down the last column: the numbers on the stack never go up from the bottom to the top. 7 then 3; 7, 5, 4; 7 then 6.',
    {
      type: 'code',
      code: {
        javascript: `function nextGreater(numbers) {
  const answer = []
  const stack = []
  for (let i = 0; i < numbers.length; i++) {
    answer.push(-1)
    while (stack.length > 0 && numbers[i] > numbers[stack[stack.length - 1]]) {
      const top = stack.pop()
      answer[top] = numbers[i]
    }
    stack.push(i)
  }
  return answer
}

console.log(nextGreater([2, 7, 3, 5, 4, 6, 8]).join(', '))
`,
      },
      caption: 'Prints 7, 8, 5, 6, 6, 8, -1.',
    },
    'Every answer starts as -1. The `while` loop pops as long as the stack is not empty and the new number is greater than the number at the top position, read with a peek, `stack[stack.length - 1]`.',
    'The same walk answers the weather question. Instead of writing the greater number as the answer, write how far away it is: `i - top` days. For the temperatures 13, 14, 15, 11, 9, 12, 16, 13 the days to wait are 1, 1, 4, 2, 1, 1, 0, 0, with 0 for a day that never sees a warmer one. The walkthrough below runs exactly that.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the crowd',
      text: 'The stack is the steward’s notepad, and its top is the last name written. A taller newcomer answers the last name and crosses it off; one who is not taller just joins the end. Because the list runs from the tallest to the shortest, the steward never reads past the first name that is tall enough.',
    },
  ],

  technical: [
    'The rule the loop keeps, its loop invariant: before each turn, the stack holds exactly the positions seen so far that have no greater number after them yet, in the order they were seen, and their numbers never go up from the bottom to the top. A push keeps it, because the new number has just popped everything smaller than itself. And since the top holds the smallest number on the stack, a new number that does not beat the top beats nothing below it.',
    'Equal numbers: `>` is strict, so a number never pops an equal one. For 5, 5, 5 every answer is -1, which is right, because an equal number is not greater. If the question is "greater or equal", use `>=`. The two give different answers whenever a number repeats.',
    'The cost, counted exactly. Each position is pushed once and popped at most once, since a popped position never comes back. Every comparison in the `while` condition either leads to a pop, at most n in the whole walk, or ends the loop for that turn, at most n. So there are at most 2n comparisons, and the walk is O(n) although there is a loop inside a loop: the inner loop’s runs add up to at most n over the whole walk. This is an amortized cost, like the pushes of a dynamic array. The double loop makes n(n − 1) ÷ 2 comparisons on falling numbers: O(n²).',
    'The same walk, turned a little, answers related questions. For the next smaller element, pop while the new number is smaller. For the previous greater element, pop every position whose number is not greater than the new one; the position left on top, if any, is the nearest greater number to its left. The next lesson uses the smaller version on both sides of a bar.',
    'In JavaScript, `&&` skips its right side when the left side is false, so `stack.length > 0` must come first: on an empty stack, `stack[stack.length - 1]` is `stack[-1]`, which is `undefined`. An empty list gives an empty list of answers, and a list of one number gives [-1].',
  ],

  figures: [
    {
      figure: 'waiting-stack',
      caption:
        'The walk on 2, 7, 3, 5, 4, 6, 8 as 6 arrives at position 5. The stack holds positions 1, 3 and 4, with 7, 5 and 4, never going up from the bottom. 6 pops 4 and then 3, and gives each the answer 6. 7 is bigger, so the popping stops and position 5 is pushed.',
    },
  ],

  walkthrough: {
    intro: 'The days to wait for a warmer day, printing a line each time a waiting day is popped, so you can see the order.',
    code: {
      javascript: `function daysToWait(temps) {
  const wait = []
  const stack = []
  for (let i = 0; i < temps.length; i++) {
    wait.push(0)
    while (stack.length > 0 && temps[i] > temps[stack[stack.length - 1]]) {
      const top = stack.pop()
      wait[top] = i - top
      console.log('day ' + i + ' answers day ' + top)
    }
    stack.push(i)
  }
  return wait
}

console.log(daysToWait([13, 14, 15, 11, 9, 12, 16, 13]).join(', '))
`,
    },
    steps: [
      { lines: [16], text: 'Call daysToWait on eight temperatures and print the answers, joined by commas.' },
      { lines: [1, 3], text: 'wait will hold the answers, and stack the days still waiting. Both start empty.' },
      { lines: [4, 6], text: 'Day 0 is 13. Its wait starts at 0. The stack is empty, so the while loop does not run.' },
      { lines: [11], text: 'Push day 0. It is waiting for a warmer day.' },
      { lines: [4, 9], text: 'Day 1 is 14, warmer than 13 on day 0, the top. Pop day 0: it waited 1 − 0 = 1 day. Print that day 1 answers day 0.' },
      { lines: [6, 11], text: 'The stack is empty, so the while loop stops. Push day 1.' },
      { lines: [4, 11], text: 'Day 2, 15, answers day 1 the same way and is pushed. Days 3 and 4, 11 and 9, are not warmer than the top, so both are pushed. The stack holds 15, 11 and 9, never going up.' },
      { lines: [4, 9], text: 'Day 5 is 12. It pops day 4, which waited 1 day, then day 3, which waited 2.' },
      { lines: [6, 11], text: '12 is not warmer than 15 on day 2, now on top, so the popping stops. Push day 5.' },
      { lines: [4, 9], text: 'Day 6 is 16. It pops day 5, which waited 1 day, then day 2, which waited 6 − 2 = 4.' },
      { lines: [6, 11], text: 'The stack is empty, and day 6 is pushed. Day 7, 13, is not warmer than 16, so it is pushed too.' },
      { lines: [13], text: 'Days 6 and 7 never saw a warmer day, so their wait stays 0. Return the answers.' },
      { lines: [16], text: 'Print the answers: 1, 1, 4, 2, 1, 1, 0, 0.' },
    ],
    output: ['day 1 answers day 0', 'day 2 answers day 1', 'day 5 answers day 4', 'day 5 answers day 3', 'day 6 answers day 5', 'day 6 answers day 2', '1, 1, 4, 2, 1, 1, 0, 0'],
  },

  complexity: {
    time: {
      summary: 'O(n) for n numbers: each position is pushed once and popped at most once, so the loop inside the loop runs at most n times over the whole walk.',
      best: 'Falling numbers, such as 9, 7, 5, 3: nothing is popped, and each new number makes one comparison. About n steps.',
      average: 'However the numbers are mixed, the pops add up to at most n: between n and 2n steps.',
      worst: 'Every number but the last is popped, as when the numbers rise: n pushes, n − 1 pops, at most 2n comparisons.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each of the n positions is pushed exactly once, and a popped position never comes back: at most n pops.',
        'Each comparison either pops or ends the inner loop for that turn: at most 2n comparisons.',
        'The double loop makes n(n − 1) ÷ 2 comparisons on falling numbers instead: O(n²).',
      ],
    },
    space: {
      summary: 'O(n): the stack can hold every position at once, when the numbers never rise.',
      growth: 'linear',
      why: [
        'On falling numbers nothing is popped, so all n positions are on the stack at the end.',
        'The answers, one for each number, are what the function gives back. The double loop needs no stack at all.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Finds the next greater element of every number in one walk, O(n), where the double loop takes O(n²).',
      'It is short: a for loop, a while loop and a stack.',
      'The same walk answers many questions: next greater, next smaller, previous greater, days to wait.',
    ],
    cons: [
      'It is harder to read than the double loop, and it is not obvious at first why it is right.',
      'It is easy to get subtly wrong: `if` for `while`, `>=` for `>`, numbers pushed instead of positions.',
      'It needs extra memory, up to n positions on the stack, where the double loop needs none.',
      'It only answers questions about the nearest greater or smaller number.',
    ],
  },

  mistakes: [
    {
      title: 'Popping once with if instead of while',
      text: 'A new number can be the answer for many waiting positions, not just the top one. With `if`, only one is popped per number, and the rest keep -1 even though a greater number came. In 2, 7, 3, 5, 4, 6, 8, the 6 must pop both 4 and 5.',
      wrong: {
        javascript: `const numbers = [2, 7, 3, 5, 4, 6, 8]
const answer = []
const stack = []
for (let i = 0; i < numbers.length; i++) {
  answer.push(-1)
  if (stack.length > 0 && numbers[i] > numbers[stack[stack.length - 1]]) {
    answer[stack.pop()] = numbers[i]
  }
  stack.push(i)
}
console.log(answer.join(', '))
`,
      },
      right: {
        javascript: `const numbers = [2, 7, 3, 5, 4, 6, 8]
const answer = []
const stack = []
for (let i = 0; i < numbers.length; i++) {
  answer.push(-1)
  while (stack.length > 0 && numbers[i] > numbers[stack[stack.length - 1]]) {
    answer[stack.pop()] = numbers[i]
  }
  stack.push(i)
}
console.log(answer.join(', '))
`,
      },
    },
    {
      title: 'Pushing the numbers instead of their positions',
      text: 'If the stack holds numbers, a popped 4 cannot say where its answer belongs, and two equal numbers cannot be told apart. Push `i`, and read the number at the top as `numbers[stack[stack.length - 1]]`.',
    },
    {
      title: 'Reading greater as greater or equal',
      text: 'With `>=`, a number pops an equal one too, so in 5, 5, 8 the first 5 gets the answer 5. The question asked for a greater number, which is 8. Use `>` for greater, and `>=` only when an equal number really counts.',
      wrong: {
        javascript: `const numbers = [5, 5, 8]
const answer = [-1, -1, -1]
const stack = []
for (let i = 0; i < numbers.length; i++) {
  while (stack.length > 0 && numbers[i] >= numbers[stack[stack.length - 1]]) {
    answer[stack.pop()] = numbers[i]
  }
  stack.push(i)
}
console.log(answer.join(', '))
`,
      },
      right: {
        javascript: `const numbers = [5, 5, 8]
const answer = [-1, -1, -1]
const stack = []
for (let i = 0; i < numbers.length; i++) {
  while (stack.length > 0 && numbers[i] > numbers[stack[stack.length - 1]]) {
    answer[stack.pop()] = numbers[i]
  }
  stack.push(i)
}
console.log(answer.join(', '))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Waiting for a warmer day or a better price',
      text: 'Questions about readings over time, such as how many days until a warmer day or until today’s price is beaten, are next greater element questions. One walk answers every day at once.',
    },
    {
      title: 'Which buildings can see the sunset',
      text: 'Along a street with the sun setting at the right-hand end, a building sees the sunset when everything to its right is shorter. Walk the street popping when the new building is at least as tall (`>=`, because an equal building blocks the view too). The positions left on the stack at the end are the buildings with a view.',
    },
    {
      title: 'Reading arithmetic such as 2 + 3 × 4',
      text: 'Calculators and compilers often read a sum with a stack of operators. Before a new operator is pushed, every operator on top that must be done first, such as a × before a +, is popped and worked out, so the stack stays in order of how tightly its operators bind.',
    },
  ],

  interview: [
    {
      id: 'monotonic-stack-linear',
      level: 'intermediate',
      type: 'concept',
      question: 'The monotonic stack solution has a `while` loop inside a `for` loop. Why is it O(n) and not O(n²)?',
      expects:
        'Each position is pushed once and popped at most once, so the pops add up to at most n over the whole walk, and each comparison either pops or ends a turn: at most 2n. One turn can pop many positions, but never the same one twice.',
      approach: 'Count what happens to each position over the whole run, not what one turn of the outer loop can do.',
      steps: [
        'A bound for each turn of the for loop gives n × n, which is far too pessimistic.',
        'Count for each position instead: pushed once, popped at most once, never pushed again.',
        'So the while loop’s body runs at most n times in all, and the comparisons that end a turn add at most n more.',
      ],
      why: 'Charging each pop to the position popped counts the total work exactly, as with the amortized pushes of a dynamic array.',
      alternatives: [],
      hints: ['How many times can one position be popped?', 'Add up the pops over the whole run, not turn by turn.'],
      followUps: ['Which input makes the stack hold the most positions?', 'Is the double loop ever faster?'],
    },
    {
      id: 'monotonic-stack-warmer',
      level: 'intermediate',
      type: 'coding',
      question:
        'Given a list of daily temperatures, return for each day how many days you must wait for a warmer one, or 0 if none comes. Write it as a function `daysToWait(temps)`.',
      expects:
        'A stack of the days still waiting, whose temperatures never rise from the bottom to the top. Each new day pops every colder day on top and writes the gap. O(n) time and memory, where the double loop is O(n²).',
      approach: 'Start from the double loop and ask what it reads again and again. Keep only the days still waiting.',
      steps: [
        'Set every answer to 0 as its day arrives.',
        'While the stack is not empty and today is warmer than the day on top, pop that day and set its answer to today minus that day.',
        'Push today: it is waiting now.',
        'Days left on the stack at the end keep 0.',
      ],
      code: {
        javascript: `function daysToWait(temps) {
  const wait = []
  const stack = []
  for (let i = 0; i < temps.length; i++) {
    wait.push(0)
    while (stack.length > 0 && temps[i] > temps[stack[stack.length - 1]]) {
      const top = stack.pop()
      wait[top] = i - top
    }
    stack.push(i)
  }
  return wait
}

console.log(daysToWait([13, 14, 15, 11, 9, 12, 16, 13]).join(', '))
`,
      },
      why: 'A day leaves the stack exactly when the first warmer day arrives, and the stack’s order means only its top ever needs checking.',
      complexity: { time: 'O(n): each day is pushed once and popped at most once.', space: 'O(n) for the stack and the answers.' },
      alternatives: ['Walk from the last day to the first, popping every later day that is not warmer than today; the top is then the answer. O(n) too.'],
      hints: ['Which days are still waiting for an answer?', 'Keep their positions on a stack and pop them when a warmer day comes.'],
      run: {
        kind: 'function',
        functionName: 'daysToWait',
        starter: {
          javascript: `function daysToWait(temps) {
  // Return a list: for each day, the number of days until a warmer one, or 0 if none comes
  return []
}
`,
        },
        tests: [
          { args: [[13, 14, 15, 11, 9, 12, 16, 13]], returns: [1, 1, 4, 2, 1, 1, 0, 0] },
          { args: [[]], returns: [] },
          { args: [[5]], returns: [0] },
          { args: [[3, 3, 3]], returns: [0, 0, 0] },
          { args: [[5, 4, 3, 2, 1]], returns: [0, 0, 0, 0, 0] },
          { args: [[2, 1, 3]], returns: [2, 1, 0] },
        ],
      },
      followUps: ['How would you answer "the next day at least as warm"?', 'What if the list goes round, so the first day comes after the last?'],
    },
    {
      id: 'monotonic-stack-trace',
      level: 'beginner',
      type: 'output',
      question: 'This code prints the numbers at the positions on the stack after each push. What does it print?',
      snippet: {
        javascript: `const numbers = [4, 6, 3, 5]
const stack = []
for (let i = 0; i < numbers.length; i++) {
  while (stack.length > 0 && numbers[i] > numbers[stack[stack.length - 1]]) {
    stack.pop()
  }
  stack.push(i)
  const shown = []
  for (const position of stack) {
    shown.push(numbers[position])
  }
  console.log(shown.join(' '))
}
`,
      },
      expects: 'Four lines: 4, then 6, then 6 3, then 6 5. 6 pops 4; 3 is not greater than 6, so it goes on top of it; 5 pops 3 but stops at 6.',
      approach: 'Write the stack as numbers, bottom first: pop the smaller ones on top, then push.',
      steps: [
        '4: the stack is empty, push. Prints 4.',
        '6: 6 > 4, pop it, then push 6. Prints 6.',
        '3: 3 is not greater than 6, push. Prints 6 3.',
        '5: 5 > 3, pop 3. 5 is not greater than 6, stop. Push 5. Prints 6 5.',
      ],
      why: 'No printed line goes up from left to right: the order a monotonic stack keeps.',
      alternatives: [],
      hints: ['Write the stack after each number.', 'A number pops only smaller numbers, and stops at the first one that is not smaller.'],
      followUps: ['Which positions were given answers, and what were they?', 'What would it print with `<` instead of `>`?'],
    },
  ],

  exercises: [
    {
      id: 'monotonic-stack-next-smaller',
      title: 'The next lower price',
      level: 'intermediate',
      kind: 'function',
      functionName: 'nextSmaller',
      prompt: [
        'A shop’s prices are listed day by day. Write `nextSmaller(prices)` that returns, for each day, the first later price that is lower, or -1 if none comes. It is the next greater element turned upside down.',
      ],
      examples: [
        { input: 'nextSmaller([8, 4, 6, 2, 3])', output: '[4, 2, 2, -1, -1]' },
        { input: 'nextSmaller([3, 3, 3])', output: '[-1, -1, -1]', note: 'An equal price is not lower.' },
      ],
      constraints: ['The list has from 0 to 1,000 prices.', 'Each price is a whole number from 0 to 1,000.'],
      starter: {
        javascript: `function nextSmaller(prices) {
  const answer = []
  for (let i = 0; i < prices.length; i++) {
    answer.push(-1)
  }
  return answer
}
`,
      },
      tests: [
        { args: [[8, 4, 6, 2, 3]], returns: [4, 2, 2, -1, -1] },
        { args: [[]], returns: [] },
        { args: [[5]], returns: [-1] },
        { args: [[3, 3, 3]], returns: [-1, -1, -1] },
        { args: [[2, 5, 5, 1]], returns: [1, 1, 1, -1] },
        { args: [[5, 4, 3, 2]], returns: [4, 3, 2, -1] },
      ],
      hints: [
        'The double loop works: for each price, look right until a lower one.',
        'For one walk, keep a stack of the positions still waiting for a lower price.',
        'Pop while the new price is lower than the price at the top position, and make it the popped position’s answer.',
      ],
      solutions: [
        {
          title: 'Look right from every price',
          code: {
            javascript: `function nextSmaller(prices) {
  const answer = []
  for (let i = 0; i < prices.length; i++) {
    let found = -1
    for (let j = i + 1; j < prices.length; j++) {
      if (prices[j] < prices[i]) {
        found = prices[j]
        break
      }
    }
    answer.push(found)
  }
  return answer
}
`,
          },
          explanation:
            'The inner loop stops at the first lower price. On rising prices every inner loop runs to the end of the list.',
          complexity: { time: 'O(n²) at worst.', space: 'O(1) besides the answers.' },
        },
        {
          title: 'A monotonic stack of waiting positions',
          code: {
            javascript: `function nextSmaller(prices) {
  const answer = []
  const stack = []
  for (let i = 0; i < prices.length; i++) {
    answer.push(-1)
    while (stack.length > 0 && prices[i] < prices[stack[stack.length - 1]]) {
      const top = stack.pop()
      answer[top] = prices[i]
    }
    stack.push(i)
  }
  return answer
}
`,
          },
          explanation:
            'The lesson’s walk with the comparison flipped: a new price pops every waiting position whose price is higher. The stack’s prices never go down from the bottom, so only the top needs checking, and `<` keeps equal prices from popping each other.',
          complexity: { time: 'O(n): each position is pushed once and popped at most once.', space: 'O(n) for the stack at worst.' },
        },
      ],
    },
    {
      id: 'monotonic-stack-span',
      title: 'Days in a row no warmer',
      level: 'advanced',
      kind: 'function',
      functionName: 'daysInARow',
      prompt: [
        'Write `daysInARow(temps)` that returns, for each day, how many days in a row, ending with that day and counting it, were no warmer than that day. The count stops at the first earlier day that was warmer. Temperatures can be below zero.',
      ],
      examples: [
        { input: 'daysInARow([30, 25, 27, 29, 26, 31])', output: '[1, 1, 2, 3, 1, 6]', note: '29 counts itself, 27 and 25, then stops at 30.' },
        { input: 'daysInARow([2, 2, 2])', output: '[1, 2, 3]', note: 'An equal day is no warmer, so it counts.' },
      ],
      constraints: ['The list has from 0 to 1,000 temperatures.', 'Each temperature is a whole number from -50 to 50.'],
      starter: {
        javascript: `function daysInARow(temps) {
  const answer = []
  for (let i = 0; i < temps.length; i++) {
    answer.push(1)
  }
  return answer
}
`,
      },
      tests: [
        { args: [[30, 25, 27, 29, 26, 31]], returns: [1, 1, 2, 3, 1, 6] },
        { args: [[]], returns: [] },
        { args: [[7]], returns: [1] },
        { args: [[-3, -5, -1, -4]], returns: [1, 1, 3, 1] },
        { args: [[2, 2, 2]], returns: [1, 2, 3] },
        { args: [[3, 2, 1]], returns: [1, 1, 1] },
      ],
      hints: [
        'The slow way: from each day, step back while the earlier day is no warmer.',
        'The answer is the distance back to the previous warmer day, or i + 1 if there is none.',
        'Keep a stack of positions. Pop every position whose temperature is no higher than today’s. The position left on top is the previous warmer day.',
      ],
      solutions: [
        {
          title: 'Step back from every day',
          code: {
            javascript: `function daysInARow(temps) {
  const answer = []
  for (let i = 0; i < temps.length; i++) {
    let j = i - 1
    while (j >= 0 && temps[j] <= temps[i]) {
      j--
    }
    answer.push(i - j)
  }
  return answer
}
`,
          },
          explanation:
            'j stops at the previous warmer day, or at -1, so i − j counts today and the days in between. On rising temperatures each look runs back to the start.',
          complexity: { time: 'O(n²) at worst.', space: 'O(1) besides the answers.' },
        },
        {
          title: 'A stack of earlier warmer days',
          code: {
            javascript: `function daysInARow(temps) {
  const answer = []
  const stack = []
  for (let i = 0; i < temps.length; i++) {
    while (stack.length > 0 && temps[stack[stack.length - 1]] <= temps[i]) {
      stack.pop()
    }
    if (stack.length === 0) {
      answer.push(i + 1)
    } else {
      answer.push(i - stack[stack.length - 1])
    }
    stack.push(i)
  }
  return answer
}
`,
          },
          explanation:
            'This is the previous greater element. Today pops every earlier day that is no warmer, because today now blocks them from every later day, and whatever is left on top is the previous warmer day.',
          complexity: { time: 'O(n).', space: 'O(n) for the stack at worst.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'next-greater',
    input: { numbers: [2, 7, 3, 5, 4, 6, 8], ask: 'value' },
    intro: 'The lesson’s example, 2, 7, 3, 5, 4, 6, 8. Watch the stack of waiting positions: 6 pops two of them in a row, 8 pops the last two, and the numbers on the stack never go up from the bottom.',
  },

  experiment: {
    visualizer: 'next-greater',
    intro: 'Choose the numbers and the question, and run the walk again. Before each run, predict which positions get popped and by which number.',
    tasks: [
      'Press "Falling numbers" (9, 7, 5, 3). Before you run it, predict how many positions are popped and what every answer is.',
      'Press "Rising numbers" (1, 2, 3, 4). Predict the most positions the stack ever holds at once, then check the stack drawn in each step.',
      'Press "Equal numbers" (5, 5, 5). Does a 5 pop an equal 5? Predict the answers, then run it and read the note on each push.',
      'Go back to the example and choose "Days to wait". Predict how many days position 1, holding 7, has to wait, then check.',
    ],
  },

  quiz: [
    {
      id: 'monotonic-stack-quiz-left',
      type: 'choice',
      question: 'The walk for the next greater element reads 6, 2, 4. Which numbers are at the positions on the stack afterwards, bottom to top?',
      options: [
        { text: '6, 4', correct: true, why: '4 is greater than 2, so it pops 2 and becomes 2’s answer. It is not greater than 6, so 6 stays below it.' },
        { text: '6, 2, 4', why: 'This forgets the pop. 4 is greater than 2, so 2 has found its answer and leaves the stack.' },
        { text: '4', why: '4 cannot pop 6: only a greater number pops. 6 is still waiting.' },
        { text: '2, 4, 6', why: 'The stack keeps the order the positions came in, and its numbers never go up from the bottom, so 6 cannot be on top of 2.' },
      ],
    },
    {
      id: 'monotonic-stack-quiz-run',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function nextGreater(numbers) {
  const answer = []
  const stack = []
  for (let i = 0; i < numbers.length; i++) {
    answer.push(-1)
    while (stack.length > 0 && numbers[i] > numbers[stack[stack.length - 1]]) {
      answer[stack.pop()] = numbers[i]
    }
    stack.push(i)
  }
  return answer
}

console.log(nextGreater([5, 3, 8, 1]).join(', '))
`,
      },
      answer: ['8, 8, -1, -1'],
      why: '5 and 3 wait on the stack. 8 pops 3, then 5, and both get 8. 1 is not greater than 8, so 8 and 1 are both left waiting and keep -1.',
    },
    {
      id: 'monotonic-stack-quiz-if',
      type: 'bug',
      question: 'This should print 7, 8, 5, 6, 6, 8, -1. Which line is wrong?',
      code: {
        javascript: `function nextGreater(numbers) {
  const answer = []
  const stack = []
  for (let i = 0; i < numbers.length; i++) {
    answer.push(-1)
    if (stack.length > 0 && numbers[i] > numbers[stack[stack.length - 1]]) {
      const top = stack.pop()
      answer[top] = numbers[i]
    }
    stack.push(i)
  }
  return answer
}

console.log(nextGreater([2, 7, 3, 5, 4, 6, 8]).join(', '))
`,
      },
      line: 6,
      fixed: {
        javascript: `function nextGreater(numbers) {
  const answer = []
  const stack = []
  for (let i = 0; i < numbers.length; i++) {
    answer.push(-1)
    while (stack.length > 0 && numbers[i] > numbers[stack[stack.length - 1]]) {
      const top = stack.pop()
      answer[top] = numbers[i]
    }
    stack.push(i)
  }
  return answer
}

console.log(nextGreater([2, 7, 3, 5, 4, 6, 8]).join(', '))
`,
      },
      fixedPrints: ['7, 8, 5, 6, 6, 8, -1'],
      why: 'With `if`, each new number pops at most one position: 6 pops 4 but leaves 5, and 8 pops 6 but leaves 7, so 5 and 7 wrongly keep -1. A `while` keeps popping.',
    },
    {
      id: 'monotonic-stack-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap so that each popped day gets the number of days it waited, and the program prints 1, 2, 1, 0.',
      code: {
        javascript: `function daysToWait(temps) {
  const wait = []
  const stack = []
  for (let i = 0; i < temps.length; i++) {
    wait.push(0)
    while (stack.length > 0 && temps[i] > temps[stack[stack.length - 1]]) {
      const top = stack.pop()
      wait[top] = ___
    }
    stack.push(i)
  }
  return wait
}

console.log(daysToWait([30, 31, 29, 35]).join(', '))
`,
      },
      answers: ['i - top', 'i-top'],
      prints: ['1, 2, 1, 0'],
      why: 'top is the day that waited and i the warmer day that has just arrived, so the wait is i − top: 31 answers day 0 after 1 day, and 35 answers day 2 after 1 day and day 1 after 2.',
    },
    {
      id: 'monotonic-stack-quiz-steps',
      type: 'order',
      question: 'A new number arrives in the walk for the next greater element. Put the steps in order.',
      steps: [
        'Peek at the position on top of the stack.',
        'If the new number is greater than the number at that position, pop it and write the new number as its answer.',
        'Repeat until the stack is empty or its top holds a number at least as big.',
        'Push the new number’s position: it waits for its own answer.',
      ],
      why: 'A comparison needs a top, popping repeats until it stops, and the new position goes on last so that the stack keeps its order.',
    },
    {
      id: 'monotonic-stack-quiz-cost',
      type: 'choice',
      question: 'A list of 1,000 numbers is walked with the monotonic stack. At most how many pops can happen in the whole walk?',
      options: [
        { text: 'Fewer than 1,000: each position is popped at most once, and the last one never is.', correct: true, why: 'A popped position never comes back, so the pops can never outnumber the positions. Nothing comes after the last number, so it is never popped.' },
        { text: '1,000 × 1,000, because each number may pop every number before it.', why: 'One number can pop many, but those positions are then gone. The pops of the whole walk add up to fewer than 1,000.' },
        { text: 'About 500,000, which is n × n ÷ 2.', why: 'That is the double loop’s count of comparisons on falling numbers, not the stack’s count of pops.' },
        { text: 'There is no limit: it depends on the numbers.', why: 'The numbers decide how many pops happen, but never more than one for each position.' },
      ],
    },
  ],

  takeaways: [
    'A monotonic stack keeps its values in order from the bottom to the top by popping every value a new one beats before pushing it.',
    'The next greater element is the first greater number to the right. One walk with a stack of waiting positions finds it for every number.',
    'Push positions, not numbers, so that answers go to the right place and gaps such as days to wait can be worked out.',
    'Each position is pushed once and popped at most once: O(n) time although there is a loop inside a loop, and O(n) memory at worst.',
    'Flip the comparison for the next smaller element; read the top after popping for the previous greater element.',
  ],

  related: [
    { lesson: 'stacks', why: 'Push, pop and peek, the three operations this walk is built from.' },
    { lesson: 'largest-rectangle-in-histogram', why: 'The same stack, finding how far every bar can stretch.' },
    { lesson: 'monotonic-queue', why: 'The same idea with a queue, for the largest number in every window.' },
    { lesson: 'searching-on-the-answer', why: 'Where the word monotonic was first met: only ever going one way.' },
  ],
}
