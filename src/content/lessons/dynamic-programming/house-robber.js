// Lesson 4 of "Dynamic programming". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'house-robber',
  module: 'dynamic-programming',
  title: 'House robber: take it or leave it',
  summary:
    'Houses in a row each hold some money and no two side by side may both be taken; the best total up to each house is the better of leaving it or taking it, and two numbers are all you need to keep.',

  terms: [
    {
      term: 'state transition',
      meaning: 'The rule that works out the answer for one state, such as the best total from houses 0 to i, from the answers for earlier states.',
    },
    {
      term: 'space optimisation',
      meaning: 'Keeping only the few earlier answers that the next answer still needs, instead of the whole table, so that the memory stays the same size however big the input is.',
    },
  ],

  intro: [
    'A classic puzzle, usually told about a burglar: a street has a row of houses, each holding some money. You may take the money from any houses you like, except that you may never take from two houses that stand side by side, because neighbours share an alarm. Which houses give the most?',
    'With houses holding 2, 7, 9, 3 and 1, the best is 12, from the first, the middle and the last house. This lesson finds that house by house. At each house there are only two choices, take it or leave it, and the answers written down for earlier houses say which is better.',
  ],

  why: [
    'The obvious rules fail. Taking the biggest house first gets 4 from houses holding 3, 4 and 3, when 3 + 3 = 6 is possible. Taking every other house gets 3 from 2, 1, 1 and 2, whichever house you start from, when the two 2s at the ends make 4.',
    'Trying every allowed set of houses is always right, but there are a lot of them. Five houses allow 13 sets, 20 houses allow 17,711, and the number goes on growing like the Fibonacci numbers. Dynamic programming finds the best set with one small decision per house.',
  ],

  analogy: [
    'Walk down the street with a notebook. At each house, write down one number: the most money you could have from all the houses so far, following the rule.',
    'To work out the number for a new house, you only look back at your last two notes. If you leave this house, you keep the number from the house before. If you take it, the house before must have been left, so you add its money to the number from two houses back. You write down the bigger.',
    'At the end of the street, your last note is the answer. Reading the notes backwards tells you which houses you took.',
  ],

  beginner: [
    'First decide what to write down. Let best[i] be the most money you can get from houses 0 to i. "Houses 0 to i" describes one smaller problem, and people call it a state; best[i] is the answer for that state.',
    'At house i there are two choices.',
    {
      type: 'list',
      items: [
        'Leave it. Then the best you can have is the best from houses 0 to i − 1: best[i − 1].',
        'Take it. Then house i − 1 must be left, so you add its money to the best from houses 0 to i − 2: best[i − 2] + houses[i].',
      ],
    },
    'best[i] is the larger of the two. The rule that works out one state’s answer from the answers for earlier states is called the **state transition**. Here it is best[i] = max(best[i − 1], best[i − 2] + houses[i]). Before the first house there is nothing, so a best from before house 0 counts as 0.',
    {
      type: 'table',
      head: ['House', 'Money', 'Leave it', 'Take it', 'best'],
      rows: [
        ['0', '2', '0', '0 + 2 = 2', '2'],
        ['1', '7', '2', '0 + 7 = 7', '7'],
        ['2', '9', '7', '2 + 9 = 11', '11'],
        ['3', '3', '11', '7 + 3 = 10', '11'],
        ['4', '1', '11', '11 + 1 = 12', '12'],
      ],
      caption: 'The houses 2, 7, 9, 3 and 1, filled one house at a time',
    },
    'The last place says the best total is 12. To find which houses give it, walk back from the end. At house 4, best is 12, more than the 11 you would have without it, so house 4 was taken; its neighbour, house 3, was not, so jump to house 2. There, 11 is more than 7, so house 2 was taken; jump to house 0. There, 2 is more than 0: taken. Houses 0, 2 and 4: 2 + 9 + 1 = 12.',
    'The three ways of working, counted on these 5 houses: the transition written as a plain function that calls itself makes 25 calls; with a memo, 11 calls; and the table fills 5 places, each by comparing 2 choices.',
    'Now look at what the table reads. Place i only ever needs places i − 1 and i − 2. Everything further back is never read again. So instead of a whole row, two variables are enough: the best up to the house before, and the best up to the one before that. Keeping only the few earlier answers that the next answer needs, instead of the whole table, is called **space optimisation**.',
    {
      type: 'code',
      code: {
        javascript: `function bestTotal(houses) {
  let before = 0
  let last = 0
  for (const money of houses) {
    const now = Math.max(last, before + money)
    before = last
    last = now
  }
  return last
}

console.log(bestTotal([2, 7, 9, 3, 1]))
console.log(bestTotal([3, 4, 3]))
`,
      },
      caption: 'Prints 12, then 6.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the notebook',
      text: 'The state transition is how you write each new note from the last two. Space optimisation is tearing out every page but the last two lines, which is fine as long as you never need to walk back.',
    },
  ],

  technical: [
    'A state is a description of one smaller problem that is enough to finish the job: here, which houses have been dealt with. Choosing the state is the first decision in every dynamic programming solution. If best[i] meant only "the most if you take house i", the transition would have to look further back, so a good state makes the transition simple.',
    'Why the transition is right: take a best plan for houses 0 to i. Either it leaves house i, and then what it takes from houses 0 to i − 1 must be a best plan for those, or it takes house i, and then it leaves house i − 1 and the rest must be a best plan for houses 0 to i − 2. In both cases a better plan for the smaller houses would make a better plan overall. That is optimal substructure, and the transition tries both cases.',
    'Ties: when leaving and taking give the same total, either choice is best. The walk back here prefers leaving the house, so it names one best set. With houses 5, 20, 20 and 5, houses 0 and 2 and houses 1 and 3 both give 25; the walk names 0 and 2.',
    'Edge cases: no houses give 0, one house gives its money, and houses holding 0 are never worth taking. Money is never below 0 here; if it could be, leaving every house would give 0, and the rule still works because 0 is the best before the first house.',
    'Space optimisation is a general rule: when the state transition reads only the last k states, keep k variables, and the memory no longer grows with the input. The price is that the earlier answers are gone, so you cannot walk back to name the houses. If you need the houses, keep the whole row, or record each choice as you make it.',
    'Costs. Trying every allowed set of n houses means fib(n + 2) sets: exponential. The plain recursive transition makes about 1.6ⁿ calls (4,356,617 for 30 houses). The memo makes 2n + 1 calls, the table n steps, and two variables do the same n steps in constant memory.',
  ],

  figures: [
    {
      figure: 'take-or-leave',
      caption:
        'Houses 2, 7, 9, 3 and 1, with best under them: 2, 7, 11, 11, 12. The last place is the larger of leaving house 4 (11) and taking it (11 + 1 = 12). Houses 0, 2 and 4 are the ones taken.',
    },
  ],

  walkthrough: {
    intro: 'The table and the walk back, the same code the demonstration runs, on the lesson’s five houses.',
    code: {
      javascript: `function bestUpTo(best, i) {
  if (i < 0) {
    return 0
  }
  return best[i]
}

function rob(houses) {
  const best = []
  for (let i = 0; i < houses.length; i++) {
    const skip = bestUpTo(best, i - 1)
    const take = bestUpTo(best, i - 2) + houses[i]
    best.push(Math.max(skip, take))
  }
  console.log('Best total: ' + best[houses.length - 1])
  let i = houses.length - 1
  while (i >= 0) {
    if (best[i] === bestUpTo(best, i - 1)) {
      i = i - 1
    } else {
      console.log('Take house ' + i + ': ' + houses[i])
      i = i - 2
    }
  }
}

rob([2, 7, 9, 3, 1])
`,
    },
    steps: [
      { lines: [27], text: 'Call rob with the five houses.' },
      { lines: [8, 9], text: 'best starts empty: one place will be added for each house.' },
      { lines: [10], text: 'Go through the houses in order, from house 0.' },
      { lines: [11], text: 'skip is the best without this house: the best up to the house before.' },
      { lines: [1, 5], text: 'bestUpTo gives 0 for a house before the first, and the place from best otherwise. For house 0, skip is 0.' },
      { lines: [12], text: 'take is the best up to two houses back, plus this house’s money. For house 0 that is 0 + 2.' },
      { lines: [13], text: 'Write the larger: 2. For house 1 the choices are 2 and 0 + 7, so best gets 7.' },
      { lines: [10, 14], text: 'Houses 2, 3 and 4 give 11, 11 and 12, as in the lesson’s table.' },
      { lines: [15], text: 'Print the last place: Best total: 12.' },
      { lines: [16, 17], text: 'Walk back from the last house, house 4.' },
      { lines: [18, 19], text: 'If best here equals the best without this house, the house was not needed, and the walk would step one house left. At house 4, 12 is not 11.' },
      { lines: [20, 22], text: 'So house 4 was taken: print it, and jump over its neighbour to house 2.' },
      { lines: [17, 23], text: 'House 2: 11 is not 7, so it was taken; jump to house 0. House 0: 2 is not 0, taken. i becomes -2 and the walk ends.' },
    ],
    output: ['Best total: 12', 'Take house 4: 1', 'Take house 2: 9', 'Take house 0: 2'],
  },

  complexity: {
    time: {
      summary: 'O(n) for n houses: each place is filled once by comparing two choices, and the walk back visits each house at most once.',
      best: 'There is no lucky street: every house is filled once.',
      average: 'n places filled, then a walk back of at most n houses.',
      worst: 'The same: about 2n steps in all.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The loop fills one place per house, each with two look-ups, an addition and a comparison.',
        'The walk back moves left by one or two houses each time, so it takes at most n steps.',
        'Trying every allowed set instead would take fib(n + 2) sets: exponential.',
      ],
    },
    space: {
      summary: 'The row keeps n best totals, which the walk back needs. With space optimisation and no walk back, two variables are enough.',
      growth: 'linear',
      why: [
        'best holds one total per house, kept until the walk back is done.',
        'Each place reads only the two before it, so bestTotal keeps just two numbers: constant memory.',
      ],
    },
  },

  prosCons: {
    pros: [
      'One decision per house finds the best of exponentially many allowed sets.',
      'The state transition is short and comes from one question: take it or leave it?',
      'Space optimisation brings the memory down to two numbers.',
      'Walking back through the row names the houses, not just the total.',
    ],
    cons: [
      'Keeping only two numbers loses the walk back.',
      'When several sets tie, it names only one of them.',
      'A small change to the rules, such as houses in a circle, needs a new idea on top.',
    ],
  },

  mistakes: [
    {
      title: 'Taking from the house next door',
      text: 'Adding the money to the best up to the house before lets you take two neighbours: taking then always wins, and the code adds up every house. The "take it" choice must add to the best from two houses back, which leaves the neighbour alone.',
      wrong: {
        javascript: `const houses = [2, 7, 9, 3, 1]
let before = 0
let last = 0
for (const money of houses) {
  const now = Math.max(last, last + money)
  before = last
  last = now
}
console.log(last)
`,
      },
      right: {
        javascript: `const houses = [2, 7, 9, 3, 1]
let before = 0
let last = 0
for (const money of houses) {
  const now = Math.max(last, before + money)
  before = last
  last = now
}
console.log(last)
`,
      },
    },
    {
      title: 'Moving the two variables in the wrong order',
      text: 'With two variables, work out the new total before moving either of them. If `before = last` runs first, `before + money` becomes `last + money`, and the code happily takes every house.',
    },
    {
      title: 'Optimising away what you still need',
      text: 'Space optimisation is only safe when nothing reads the old answers later. If the question asks which houses to take, keep the whole row for the walk back.',
    },
  ],

  applications: [
    {
      title: 'Bookings that pay differently',
      text: 'The greedy lessons chose the most meetings for one room. When each booking pays a different amount, the best set is found with this same take-or-leave rule: take a booking and add the best up to the last booking that ends before it starts, or leave it.',
    },
    {
      title: 'Decoding signals',
      text: 'The Viterbi algorithm, used to decode mobile phone signals and in speech recognition, fills a table one moment at a time: the best score of each state is worked out from the scores of the moment before, by a state transition.',
    },
    {
      title: 'Big tables in little memory',
      text: 'Comparing two long strings of DNA can need a table with billions of places. When only the final score is wanted, programs keep just the last row or two, the same space optimisation as here.',
    },
  ],

  interview: [
    {
      id: 'house-robber-state',
      level: 'beginner',
      type: 'concept',
      question: 'For the house robber problem, what is the state, what is the state transition, and why is the transition right?',
      expects:
        'The state is "houses 0 to i", with best[i] the most money from them. The transition is best[i] = max(best[i − 1], best[i − 2] + houses[i]), with best before house 0 being 0. It is right because a best plan either leaves house i, so the rest is best for 0 to i − 1, or takes it, so house i − 1 is left and the rest is best for 0 to i − 2.',
      approach: 'Say what one place of the table means, then ask what the last house can be.',
      steps: [
        'best[i] = the most money from houses 0 to i.',
        'Leave house i: best[i − 1]. Take it: best[i − 2] + houses[i].',
        'best[i] is the larger; best before house 0 is 0.',
        'Both cases are covered and each uses a best answer to a smaller state.',
      ],
      why: 'Every plan leaves or takes the last house, and in each case its rest must be a best plan for a smaller state.',
      alternatives: [],
      hints: ['What does a place of the table stand for?', 'What happens to house i − 1 if you take house i?'],
      followUps: ['How do you recover which houses were taken?', 'Can you do it in constant memory?'],
    },
    {
      id: 'house-robber-circle',
      level: 'intermediate',
      type: 'coding',
      question: 'Now the houses stand in a circle, so the first and the last are neighbours. Write `robCircle(houses)`, the best total.',
      expects:
        'The first and last houses cannot both be taken, so the best plan leaves at least one of them. Run the straight-line method twice, once without the first house and once without the last, and return the larger. One house alone is a special case. O(n) time, O(1) memory with two variables.',
      approach: 'Break the circle: at least one of the two end houses is left.',
      steps: [
        'If there is one house, return its money.',
        'Solve the row without the last house, and the row without the first.',
        'Return the larger of the two.',
      ],
      code: {
        javascript: `function robLine(houses) {
  let before = 0
  let last = 0
  for (const money of houses) {
    const now = Math.max(last, before + money)
    before = last
    last = now
  }
  return last
}

function robCircle(houses) {
  if (houses.length === 1) {
    return houses[0]
  }
  const withoutLast = robLine(houses.slice(0, houses.length - 1))
  const withoutFirst = robLine(houses.slice(1))
  return Math.max(withoutLast, withoutFirst)
}

console.log(robCircle([2, 3, 2]))
console.log(robCircle([1, 2, 3, 1]))
`,
      },
      why: 'Every allowed plan for the circle leaves the first house or the last, so it is an allowed plan for one of the two rows, and both rows are solved exactly.',
      complexity: { time: 'O(n): two passes.', space: 'O(n) for the two copies made by slice; O(1) if the loop is given a start and an end instead.' },
      alternatives: ['Pass a start and an end to robLine instead of copying with slice.'],
      hints: ['Can the first and the last house both be taken?', 'Which two straight rows cover every allowed plan?'],
      run: {
        kind: 'function',
        functionName: 'robCircle',
        starter: {
          javascript: `function robCircle(houses) {
  // Return the most money from houses in a circle, never taking two neighbours: the first and last are neighbours too
  return 0
}
`,
        },
        tests: [
          { args: [[2, 3, 2]], returns: 3 },
          { args: [[1, 2, 3, 1]], returns: 4 },
          { args: [[5]], returns: 5 },
          { args: [[1, 2]], returns: 2 },
          { args: [[200, 3, 140, 20, 10]], returns: 340 },
          { args: [[2, 7, 9, 3, 1]], returns: 11 },
        ],
      },
      followUps: ['What if houses formed a tree instead of a line?'],
    },
    {
      id: 'house-robber-order',
      level: 'intermediate',
      type: 'debugging',
      question: 'This should print 12 for houses 2, 7, 9, 3 and 1, but it prints 22. Find the bug.',
      snippet: {
        javascript: `function rob(houses) {
  let before = 0
  let last = 0
  for (const money of houses) {
    before = last
    last = Math.max(last, before + money)
  }
  return last
}

console.log(rob([2, 7, 9, 3, 1]))
`,
      },
      expects:
        'before is moved forward before the new total is worked out, so before + money is really last + money: it adds the neighbour’s best, which allows taking two houses side by side. 22 is every house added up. Work out the new total first, then move both variables.',
      approach: 'Write out what before and last hold on the line where they are added.',
      steps: [
        'On the second line of the loop, before has already been set to last.',
        'So the take-it choice is last + money, which may include the house next door.',
        'Store the new total in a third variable, then set before = last and last = now.',
      ],
      code: {
        javascript: `function rob(houses) {
  let before = 0
  let last = 0
  for (const money of houses) {
    const now = Math.max(last, before + money)
    before = last
    last = now
  }
  return last
}

console.log(rob([2, 7, 9, 3, 1]))
`,
      },
      why: 'The take-it choice must use the best from two houses back. That value is only in before until before is overwritten.',
      complexity: { time: 'O(n): one pass over the houses.', space: 'O(1): two variables, and a third in the fix.' },
      alternatives: ['Keep the full row best and index it, which makes the order of updates impossible to get wrong.'],
      hints: ['What does before hold when Math.max runs?', 'Which line should come first?'],
      followUps: ['What does the buggy version always return?'],
    },
  ],

  exercises: [
    {
      id: 'house-robber-best-total',
      title: 'The best total',
      level: 'beginner',
      kind: 'function',
      functionName: 'rob',
      prompt: [
        'Write `rob(houses)`: the most money you can take from houses in a row, never taking two that stand side by side. An empty street gives 0.',
        'The starter takes every other house, starting from whichever end gives more. That is not always best.',
      ],
      examples: [
        { input: 'rob([2, 7, 9, 3, 1])', output: '12' },
        { input: 'rob([2, 1, 1, 2])', output: '4', note: 'The two 2s, at houses 0 and 3.' },
      ],
      constraints: ['From 0 to 100 houses.', 'Each holds a whole number from 0 to 1,000.'],
      starter: {
        javascript: `function rob(houses) {
  let even = 0
  let odd = 0
  for (let i = 0; i < houses.length; i++) {
    if (i % 2 === 0) {
      even = even + houses[i]
    } else {
      odd = odd + houses[i]
    }
  }
  return Math.max(even, odd)
}
`,
      },
      tests: [
        { args: [[2, 7, 9, 3, 1]], returns: 12 },
        { args: [[]], returns: 0 },
        { args: [[8]], returns: 8 },
        { args: [[3, 4, 3]], returns: 6 },
        { args: [[2, 1, 1, 2]], returns: 4 },
        { args: [[0, 0, 0]], returns: 0 },
        { args: [[5, 20, 20, 5]], returns: 25 },
      ],
      hints: [
        'At each house: leave it, or take it and add the best from two houses back.',
        'best[i] = Math.max(best[i - 1], best[i - 2] + houses[i]), with 0 before the first house.',
        'Only the last two bests are ever read: two variables are enough.',
      ],
      solutions: [
        {
          title: 'The row of best totals',
          code: {
            javascript: `function rob(houses) {
  const best = []
  for (let i = 0; i < houses.length; i++) {
    let skip = 0
    if (i >= 1) {
      skip = best[i - 1]
    }
    let take = houses[i]
    if (i >= 2) {
      take = take + best[i - 2]
    }
    best.push(Math.max(skip, take))
  }
  if (houses.length === 0) {
    return 0
  }
  return best[houses.length - 1]
}
`,
          },
          explanation:
            'The state transition, filled house by house. A best from before house 0 counts as 0, which the two if statements handle. The last place is the answer, and an empty street has no last place, so it returns 0 on its own.',
          complexity: { time: 'O(n).', space: 'O(n) for the row.' },
        },
        {
          title: 'Two variables',
          code: {
            javascript: `function rob(houses) {
  let before = 0
  let last = 0
  for (const money of houses) {
    const now = Math.max(last, before + money)
    before = last
    last = now
  }
  return last
}
`,
          },
          explanation:
            'Space optimisation: before is the best up to two houses back and last the best up to the house before. The new total is worked out first, then both move forward. Starting both at 0 covers an empty street and the first house.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'house-robber-which-houses',
      title: 'Which houses?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'whichHouses',
      prompt: [
        'Write `whichHouses(houses)`: the positions of the houses to take for the best total, smallest first. When leaving a house gives the same total as taking it, leave it, as the lesson’s walk back does.',
        'The starter fills the row of best totals for you. Walk back through it.',
      ],
      examples: [
        { input: 'whichHouses([2, 7, 9, 3, 1])', output: '[0, 2, 4]' },
        { input: 'whichHouses([5, 20, 20, 5])', output: '[0, 2]', note: 'Houses 1 and 3 also make 25, but at house 3 leaving it ties, so it is left.' },
      ],
      constraints: ['From 0 to 100 houses.', 'Each holds a whole number from 0 to 1,000.'],
      starter: {
        javascript: `function whichHouses(houses) {
  const best = []
  for (let i = 0; i < houses.length; i++) {
    let skip = 0
    if (i >= 1) {
      skip = best[i - 1]
    }
    let take = houses[i]
    if (i >= 2) {
      take = take + best[i - 2]
    }
    best.push(Math.max(skip, take))
  }
  const taken = []
  // Walk back from the last house here.
  return taken
}
`,
      },
      tests: [
        { args: [[2, 7, 9, 3, 1]], returns: [0, 2, 4] },
        { args: [[]], returns: [] },
        { args: [[8]], returns: [0] },
        { args: [[0, 0, 0]], returns: [] },
        { args: [[5, 20, 20, 5]], returns: [0, 2] },
        { args: [[2, 1, 1, 2]], returns: [0, 3] },
        { args: [[10, 1, 10, 1, 10, 1]], returns: [0, 2, 4] },
      ],
      hints: [
        'Start at the last house. Compare best[i] with the best without it.',
        'If they are equal, the house was left: step one house left. Otherwise it was taken: record it and jump two houses left.',
        'The walk finds the houses from the end, so sort them, smallest first, before returning.',
      ],
      solutions: [
        {
          title: 'Walk back through the row',
          code: {
            javascript: `function whichHouses(houses) {
  const best = []
  for (let i = 0; i < houses.length; i++) {
    let skip = 0
    if (i >= 1) {
      skip = best[i - 1]
    }
    let take = houses[i]
    if (i >= 2) {
      take = take + best[i - 2]
    }
    best.push(Math.max(skip, take))
  }
  const taken = []
  let i = houses.length - 1
  while (i >= 0) {
    let without = 0
    if (i >= 1) {
      without = best[i - 1]
    }
    if (best[i] === without) {
      i = i - 1
    } else {
      taken.push(i)
      i = i - 2
    }
  }
  taken.sort((a, b) => a - b)
  return taken
}
`,
          },
          explanation:
            'If best[i] equals the best without house i, leaving it was best, so step left. Otherwise taking it was strictly better, so it was taken, and its neighbour cannot have been: jump two. The comparison prefers leaving on a tie, which is the rule asked for.',
          complexity: { time: 'O(n) for the row and the walk, plus sorting the houses taken.', space: 'O(n).' },
        },
        {
          title: 'Record each choice as you make it',
          code: {
            javascript: `function whichHouses(houses) {
  const best = []
  const tookIt = []
  for (let i = 0; i < houses.length; i++) {
    let skip = 0
    if (i >= 1) {
      skip = best[i - 1]
    }
    let take = houses[i]
    if (i >= 2) {
      take = take + best[i - 2]
    }
    tookIt.push(take > skip)
    best.push(Math.max(skip, take))
  }
  const taken = []
  let i = houses.length - 1
  while (i >= 0) {
    if (tookIt[i]) {
      taken.push(i)
      i = i - 2
    } else {
      i = i - 1
    }
  }
  taken.sort((a, b) => a - b)
  return taken
}
`,
          },
          explanation:
            'While filling the row, note for each house whether taking it was strictly better. The walk back then just follows those notes. `take > skip` is false on a tie, so a tie leaves the house.',
          complexity: { time: 'O(n), plus sorting the houses taken.', space: 'O(n) for the row and the choices.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'house-robber',
    input: { houses: [2, 7, 9, 3, 1] },
    intro: 'The lesson’s five houses. Watch each place of best compare leaving the house with taking it, then the walk back from the last house ring the houses taken.',
  },

  experiment: {
    visualizer: 'house-robber',
    intro: 'Change the money in the houses and fill the row again. Predict best before each run.',
    tasks: [
      'Press "Big houses side by side". Predict the best total and which houses the walk back names, then run it.',
      'Type 3, 4, 3. Predict whether the biggest house is taken, then check.',
      'Press "Every other house". Predict the whole row best before you run it.',
      'Press "All empty". Predict what the walk back says, and why no house is taken.',
    ],
  },

  quiz: [
    {
      id: 'house-robber-quiz-row',
      type: 'output',
      question: 'What does this print?',
      code: {
        javascript: `const houses = [3, 4, 3, 5]
const best = []
for (let i = 0; i < houses.length; i++) {
  let skip = 0
  if (i >= 1) {
    skip = best[i - 1]
  }
  let take = houses[i]
  if (i >= 2) {
    take = take + best[i - 2]
  }
  best.push(Math.max(skip, take))
}
console.log(best.join(' '))
`,
      },
      answer: ['3 4 6 9'],
      why: 'House 0: 3. House 1: the larger of 3 and 4 is 4. House 2: the larger of 4 and 3 + 3 = 6 is 6. House 3: the larger of 6 and 4 + 5 = 9 is 9.',
    },
    {
      id: 'house-robber-quiz-biggest',
      type: 'choice',
      question: 'Houses hold 3, 4 and 3. Why does taking the biggest house first go wrong?',
      options: [
        { text: 'Taking the 4 rules out both 3s, which together make 6.', correct: true, why: 'The 4 is next to both other houses. Leaving it lets you take 3 + 3 = 6.' },
        { text: 'It does not go wrong: 4 is the best total.', why: 'Houses 0 and 2 are not side by side, so both 3s can be taken: 6 beats 4.' },
        { text: 'Because the biggest house must always be left.', why: 'In 2, 7, 9, 3, 1 the biggest house, the 9, is taken. Sometimes taking the biggest is right; it just cannot be a rule.' },
        { text: 'Because the houses must be taken from left to right.', why: 'The order you take them in does not matter, only which ones you take.' },
      ],
    },
    {
      id: 'house-robber-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap so that taking a house adds the best that leaves its neighbour alone. The program should print 12.',
      code: {
        javascript: `function bestUpTo(best, i) {
  if (i < 0) {
    return 0
  }
  return best[i]
}

const houses = [2, 7, 9, 3, 1]
const best = []
for (let i = 0; i < houses.length; i++) {
  const skip = bestUpTo(best, i - 1)
  const take = bestUpTo(best, ___) + houses[i]
  best.push(Math.max(skip, take))
}
console.log(best[houses.length - 1])
`,
      },
      answers: ['i - 2', 'i-2'],
      prints: ['12'],
      why: 'Taking house i means house i − 1 is left, so the money is added to the best from houses 0 to i − 2.',
    },
    {
      id: 'house-robber-quiz-neighbour',
      type: 'bug',
      question: 'This should print 12, but it prints 22, every house added up. Which line is wrong?',
      code: {
        javascript: `function bestUpTo(best, i) {
  if (i < 0) {
    return 0
  }
  return best[i]
}

const houses = [2, 7, 9, 3, 1]
const best = []
for (let i = 0; i < houses.length; i++) {
  const skip = bestUpTo(best, i - 1)
  const take = bestUpTo(best, i - 1) + houses[i]
  best.push(Math.max(skip, take))
}
console.log(best[houses.length - 1])
`,
      },
      line: 12,
      fixed: {
        javascript: `function bestUpTo(best, i) {
  if (i < 0) {
    return 0
  }
  return best[i]
}

const houses = [2, 7, 9, 3, 1]
const best = []
for (let i = 0; i < houses.length; i++) {
  const skip = bestUpTo(best, i - 1)
  const take = bestUpTo(best, i - 2) + houses[i]
  best.push(Math.max(skip, take))
}
console.log(best[houses.length - 1])
`,
      },
      fixedPrints: ['12'],
      why: 'Adding to the best up to the house next door allows taking two neighbours, so taking always wins and every house is added. The take-it choice must add to the best from two houses back.',
    },
    {
      id: 'house-robber-quiz-walk',
      type: 'order',
      question: 'best for houses 2, 7, 9, 3 and 1 is 2, 7, 11, 11, 12. Put the walk back in order.',
      steps: [
        'At house 4, 12 is more than 11: house 4 was taken. Jump to house 2.',
        'At house 2, 11 is more than 7: house 2 was taken. Jump to house 0.',
        'At house 0, 2 is more than 0: house 0 was taken.',
        'The walk ends with houses 0, 2 and 4.',
      ],
      why: 'The walk starts at the last house and only moves left, jumping two after each house taken, so the houses are found from the end.',
    },
    {
      id: 'house-robber-quiz-two-numbers',
      type: 'choice',
      question: 'bestTotal keeps only two numbers instead of the whole row. What does this space optimisation give up?',
      options: [
        { text: 'The walk back: without the row, you cannot tell which houses were taken.', correct: true, why: 'The walk back reads best at every house. Two numbers give the total, but the earlier totals are gone.' },
        { text: 'The right total: it is only an estimate.', why: 'The total is exact. Each new place only ever needs the last two, and those are kept.' },
        { text: 'Speed: two variables are slower than a list.', why: 'It does the same n steps, without pushing onto a list. It is no slower.' },
        { text: 'Nothing at all: it can always replace the row.', why: 'It cannot replace the row when the question also asks which houses, because that needs the old totals.' },
      ],
    },
  ],

  takeaways: [
    'Choose the state first: best[i] is the most money from houses 0 to i.',
    'The state transition is take it or leave it: best[i] = max(best[i − 1], best[i − 2] + houses[i]).',
    'Walk back from the end to name the houses: a place that beats the one before it means that house was taken.',
    'Space optimisation keeps only the answers the transition still reads: here two variables, constant memory.',
    'It finds the best of exponentially many allowed sets in O(n) time.',
  ],

  related: [
    { lesson: 'climbing-stairs', why: 'A row of answers that adds instead of choosing.' },
    { lesson: 'memoization-vs-tabulation', why: 'Optimal substructure, which makes the transition right.' },
    { lesson: 'interval-scheduling', why: 'The greedy version of choosing things that must not clash.' },
    { lesson: 'coin-change', why: 'A row where each place tries every coin, and some places cannot be filled.' },
  ],
}
