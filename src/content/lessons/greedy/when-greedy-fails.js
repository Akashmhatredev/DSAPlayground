// Lesson 4 of "Greedy algorithms". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'when-greedy-fails',
  module: 'greedy',
  title: 'When greedy fails, and how to tell',
  summary:
    'Largest coin first pays 6 with coins of 1, 3 and 4 as 4 + 1 + 1, but 3 + 3 is fewer: one counterexample proves a greedy rule wrong, and comparing it with a search that tries every way finds one.',

  terms: [
    {
      term: 'counterexample',
      meaning: 'One input on which a claim is false. A single counterexample is enough to prove that a rule does not always work.',
    },
    {
      term: 'canonical coin system',
      meaning: 'A set of coin values for which taking the largest coin that fits always uses the fewest coins, for every amount. Coins of 1, 5, 10 and 25 are one; coins of 1, 3 and 4 are not.',
    },
  ],

  intro: [
    'In the first lesson of this topic, largest coin first paid 28 as 25 + 1 + 1 + 1, and that was the fewest coins. Now take coins of 1, 3 and 4, and pay 6. Largest first takes a 4, then a 1, then another 1: three coins. But 3 + 3 is also 6, with two.',
    'The same rule, with different coins, gives a worse answer, and it gives no sign that anything went wrong. This lesson is about telling the two cases apart: how to show that a greedy rule is wrong, how to check one by machine, and why a greedy rule needs a proof before you trust it.',
  ],

  why: [
    'A greedy algorithm never compares its choice with the others, so when it is wrong, nothing warns you. The code runs and prints an answer that looks perfectly reasonable. That is the worst kind of mistake: the one you cannot see.',
    'So you need ways to decide. Either find an input where the rule fails, which settles the question at once, or find a reason why it can never fail, like the exchange argument for meetings. In between sits a practical habit: compare the greedy rule with a slow method that is sure to be right, on many small inputs.',
  ],

  analogy: [
    'Imagine a country whose coins are worth 1, 3 and 4 cents. A visiting cashier, who learned to give change at home with coins of 1, 5, 10 and 25, does what they always do: 6 cents is a 4, then a 1, then a 1. A local cashier hands over two 3s.',
    'Both handed over 6 cents, and the customer is paid either way. But the visitor used more coins than needed, and would never notice: the habit always worked at home. It is not a bad habit. It belongs to a till whose coins make it work.',
    'That is this lesson in one picture: the same quick rule, a different till, and a mistake nobody sees unless they check.',
  ],

  beginner: [
    'Here is largest first on coins of 1, 3 and 4, paying 6:',
    {
      type: 'list',
      ordered: true,
      items: ['4 fits in 6. Take it: 2 left.', '3 does not fit in 2.', '1 fits in 2. Take it twice: 0 left.', 'Three coins: 4 + 1 + 1. But 3 + 3 makes 6 with two.'],
    },
    'One input on which a claim is false is a **counterexample**. The claim "largest first always uses the fewest coins" is false, and coins of 1, 3 and 4 with 6 to pay are a counterexample. One is enough: however many amounts largest first gets right, this one shows the claim is not always true.',
    'It does not work the other way round. A rule that is right on a hundred examples may still be wrong on the next one. With these coins, largest first gets every amount from 1 to 5 right, and fails at 6.',
    'Why did it fail? Taking the 4 felt like progress, but it left 2, and only 1s can pay 2. The best answer has no 4 in it at all. For meetings, the exchange argument showed that the greedy choice could always be swapped into a best answer. Here it cannot: put the 4 into 3 + 3 in place of a 3, and the other 3 no longer fits, so you are back to 4 + 1 + 1. The swap makes things worse, so the argument fails, and so does the rule.',
    'A set of coins for which largest first always gives the fewest coins, for every amount, is a **canonical coin system**. Coins of 1, 5, 10 and 25 are one, and so are the euro’s 1, 2, 5, 10, 20 and 50 cents. Coins of 1, 3 and 4 are not.',
    'How can you tell which is which? You need the fewest coins for an amount, worked out by a method that is sure to be right: try every way, organised as a breadth-first search over the amounts still to pay. Start from 6. Each coin leads from an amount to a smaller one: from 6, a 1 leads to 5, a 3 to 3, and a 4 to 2. Breadth-first search takes amounts in order of the number of coins used, so the first time it reaches 0, it has used the fewest coins.',
    {
      type: 'table',
      caption: 'Breadth-first search over the amounts left, paying 6 with 1, 3 and 4',
      head: ['Coins used', 'Amounts left, new at this level', 'Reached 0?'],
      rows: [
        ['0', '6', 'no'],
        ['1', '5, 3, 2', 'no'],
        ['2', '4, 1, 0', 'yes: 3 + 3'],
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `function fewestCoins(coins, amount) {
  const seen = new Set([amount])
  const queue = [[amount, 0]]
  let front = 0
  while (front < queue.length) {
    const [left, count] = queue[front]
    front++
    if (left === 0) {
      return count
    }
    for (const coin of coins) {
      const next = left - coin
      if (next >= 0 && !seen.has(next)) {
        seen.add(next)
        queue.push([next, count + 1])
      }
    }
  }
  return Infinity
}

console.log(fewestCoins([1, 3, 4], 6))
console.log(fewestCoins([4, 6], 7))
`,
      },
      caption: 'Prints 2, then Infinity.',
    },
    'The queue holds pairs: [amount left, coins used]. The Set stops an amount from being added twice, because reaching 2 again later could never use fewer coins. If the queue runs out without reaching 0, no mix of coins pays the amount, and the function gives back `Infinity`: no mix of 4s and 6s makes 7.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the till',
      text: 'The search is a careful cashier. Before handing anything over, they lay out every way of paying with one coin, then with two, and stop at the first way that pays exactly. It is slower than grabbing the largest coin, but no till can fool it.',
    },
  ],

  technical: [
    'To prove a greedy rule wrong, one counterexample is enough. To prove it right, you need an argument that covers every input, such as an exchange argument or a loop invariant. Checking many inputs is evidence, not proof, unless the inputs checked are all the inputs that matter.',
    'Finding counterexamples by machine: write the greedy rule and a slow method that is sure to be right, and run both on every small input, stopping at the first disagreement, as the walkthrough does. The slow method’s job is to be plainly right, not fast.',
    'For coins there is a known limit on how far to look. It has been proved that if a set of coins that includes a 1 is not canonical, it already fails for some amount less than its two largest coins added together. So checking every amount below that sum is a complete test: 1 to 6 for coins of 1, 3 and 4, where 6 fails, and 1 to 34 for 1, 5, 10 and 25, where none fails, so that set is canonical.',
    'Without a 1, some amounts cannot be paid at all. Largest first can then get stuck on an amount that some mix pays: with coins of 4 and 6 it is stuck on 8 after taking the 6, but 4 + 4 works. Stuck where a way exists is a counterexample too. Stuck where no way exists, as with 4 and 6 paying 7, is not: the rule was right that 7 cannot be paid.',
    'Greedy rules fail outside coins too. Filling a bag that holds 10 kilograms with the most valuable item first fails when the items weigh 6, 5 and 5 kilograms and are worth 6, 5 and 5: the 6 goes in and nothing else fits, while the two 5s together are worth 10. In the meetings lesson, shortest first and starts first each had a counterexample as well.',
    'The search adds each amount from A down to 0 to the queue at most once and tries every coin on it, so finding the fewest coins for an amount A with k coins costs O(A × k). Checking every amount up to a limit L repeats that L times, O(L² × k), which is fine for the small limits used to hunt for counterexamples. Lessons later in the course show a way to find the fewest coins for every amount from 1 to A at once, in O(A × k) in all.',
  ],

  figures: [
    {
      figure: 'two-ways-to-pay',
      caption:
        'A counterexample. Paying 6 with coins of 1, 3 and 4, largest first takes 4 + 1 + 1, three coins, because the 4 leaves 2 and only 1s can pay it. The fewest is 3 + 3, two coins.',
    },
  ],

  walkthrough: {
    intro: 'A counterexample finder: largest first and the breadth-first search run side by side on every amount up to a limit, giving back the first amount where they disagree.',
    code: {
      javascript: `function largestFirst(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  let left = amount
  let count = 0
  for (const coin of sorted) {
    while (coin <= left) {
      left = left - coin
      count++
    }
  }
  if (left > 0) {
    return Infinity
  }
  return count
}

function fewestCoins(coins, amount) {
  const seen = new Set([amount])
  const queue = [[amount, 0]]
  let front = 0
  while (front < queue.length) {
    const [left, count] = queue[front]
    front++
    if (left === 0) {
      return count
    }
    for (const coin of coins) {
      const next = left - coin
      if (next >= 0 && !seen.has(next)) {
        seen.add(next)
        queue.push([next, count + 1])
      }
    }
  }
  return Infinity
}

function firstFailure(coins, limit) {
  for (let amount = 1; amount <= limit; amount++) {
    const quick = largestFirst(coins, amount)
    const best = fewestCoins(coins, amount)
    if (quick !== best) {
      return amount + ': largest first ' + quick + ', fewest ' + best
    }
  }
  return 'none up to ' + limit
}

console.log(firstFailure([1, 3, 4], 6))
console.log(firstFailure([1, 5, 10, 25], 34))
`,
    },
    steps: [
      { lines: [49], text: 'Check coins of 1, 3 and 4 on every amount up to 6, one less than 4 + 3.' },
      { lines: [38, 39], text: 'firstFailure tries the amounts 1, 2, 3 and so on, up to the limit.' },
      { lines: [40], text: 'For each amount, it first asks largest first how many coins it uses.' },
      { lines: [1, 14], text: 'largestFirst is the rule of the first lesson, counting coins. If something is left, it is stuck and gives back Infinity.' },
      { lines: [41], text: 'Then it asks the search for the fewest coins.' },
      { lines: [17, 20], text: 'The search starts with the whole amount, after 0 coins, and marks it as seen.' },
      { lines: [21, 25], text: 'It takes the pair at the front of the queue. If nothing is left to pay, the coins used so far are the fewest: give them back.' },
      { lines: [27, 31], text: 'Otherwise it tries every coin. Each amount that is 0 or more and not seen yet is marked and joins the back of the queue, with one more coin.' },
      { lines: [35], text: 'If the queue runs out first, no mix pays the amount: Infinity. With a coin of 1 that never happens.' },
      { lines: [42, 43], text: 'For 1 to 5 the two counts agree. At 6, largest first says 3 and the search says 2, so the counterexample is given back as text.' },
      { lines: [49], text: 'It prints 6: largest first 3, fewest 2.' },
      { lines: [50], text: 'Now 1, 5, 10 and 25, checked on every amount below 25 + 10.' },
      { lines: [46], text: 'All 34 amounts agree, so the loop finishes and gives back none up to 34: this set is canonical.' },
      { lines: [50], text: 'It prints none up to 34.' },
    ],
    output: ['6: largest first 3, fewest 2', 'none up to 34'],
  },

  complexity: {
    time: {
      summary: 'The search for the fewest coins is O(A × k) for an amount A and k coin values: each amount joins the queue at most once and tries every coin. Largest first is O(k log k + A). The badges count the amount, with the coins fixed.',
      best: 'The amount is itself one of the coins: 0 turns up among the first k amounts added, so the search stops after a handful of steps, however big A is.',
      average: 'Most amounts between A and 0 are reached before 0 comes out of the queue: work in step with A × k.',
      worst: 'No mix pays the amount, as with 4 and 6 paying 7: the search takes every amount it can reach before giving up, up to A + 1 of them, trying k coins on each.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'The Set lets each amount from 0 to A into the queue at most once: at most A + 1 amounts.',
        'Each amount taken from the queue tries all k coins: at most (A + 1) × k tries.',
        'Checking every amount up to a limit L repeats this L times: O(L² × k), fine for small limits.',
      ],
    },
    space: {
      summary: 'The Set of amounts seen and the queue, each up to A + 1 entries: O(A).',
      growth: 'linear',
      why: ['Every amount reached is kept in the Set, so that it is never added twice.', 'The queue keeps every pair added, since front only moves forward: up to A + 1 pairs.'],
    },
  },

  prosCons: {
    pros: [
      'One counterexample settles the question for good: the rule is wrong.',
      'Comparing a greedy rule with a sure method on every small input finds mistakes quickly.',
      'For coins that include a 1, checking every amount below the two largest coins added together is a complete test.',
    ],
    cons: [
      'Passing many tests is not a proof: a rule can be right up to 5 and wrong at 6.',
      'The sure method is slow, so it can only check small inputs.',
      'A wrong greedy rule gives a reasonable-looking answer, with no error and no warning.',
    ],
  },

  mistakes: [
    {
      title: 'Trusting a rule because it worked on the examples',
      text: 'Largest first with coins of 1, 3 and 4 is right for every amount from 1 to 5. Five right answers in a row say nothing about the sixth. Look for a counterexample on purpose, or find a proof.',
    },
    {
      title: 'Reading "stuck" as "impossible"',
      text: 'When largest first is stuck, it only means that this rule failed. With coins of 4 and 6, it is stuck on 8, but 4 + 4 pays it. Ask a method that tries every way before saying an amount cannot be paid.',
      wrong: {
        javascript: `const sorted = [6, 4]
let left = 8
for (const coin of sorted) {
  while (coin <= left) {
    left = left - coin
  }
}
if (left > 0) {
  console.log('8 cannot be paid')
}
`,
      },
      right: {
        javascript: `const coins = [4, 6]
const seen = new Set([8])
const queue = [[8, 0]]
let front = 0
let fewest = Infinity
while (front < queue.length && fewest === Infinity) {
  const [left, count] = queue[front]
  front++
  if (left === 0) {
    fewest = count
  }
  for (const coin of coins) {
    const next = left - coin
    if (next >= 0 && !seen.has(next)) {
      seen.add(next)
      queue.push([next, count + 1])
    }
  }
}
console.log('8 needs ' + fewest + ' coins')
`,
      },
    },
    {
      title: 'Thinking a new coin can only help',
      text: 'Adding a coin can turn a canonical coin system into one that is not. Add a 20 to 1, 5, 10 and 25, and largest first pays 40 as 25 + 10 + 5, three coins, where 20 + 20 is two. Check the whole set again after any change.',
    },
  ],

  applications: [
    {
      title: 'Designing coins',
      text: 'The euro’s 1, 2, 5, 10, 20 and 50 cents and the US 1, 5, 10 and 25 cents are canonical coin systems, so the quick habit always gives the fewest coins. Britain’s old coins, before its money went decimal, were not: with the half crown (30 pence), the florin (24 pence), the shilling (12 pence) and the sixpence, largest first paid 48 pence as 30 + 12 + 6, where two florins would do.',
    },
    {
      title: 'Checking an idea before trusting it',
      text: 'Programmers who think of a greedy rule often test it against a slow method that tries every way, on many small inputs, before relying on it. A single mismatch saves them from shipping a wrong answer.',
    },
  ],

  interview: [
    {
      id: 'when-greedy-fails-decide',
      level: 'intermediate',
      type: 'concept',
      question: 'You have a greedy idea for a problem. How do you decide whether it is right?',
      expects:
        'Try to break it: small cases, edge cases, and a slow method that tries every way, compared on all small inputs. One counterexample kills the idea. If none turns up, prove it, for example with an exchange argument (the greedy choice can be swapped into any best answer) or a loop invariant.',
      approach: 'Treat the idea as a claim, and look for an input that makes it false before looking for a proof.',
      steps: [
        'Write down exactly what the greedy choice is.',
        'Try small and awkward inputs by hand, looking for one where it is wrong.',
        'Write a slow, sure method and compare the two on every small input.',
        'If they always agree, prove it: show the greedy choice can always be swapped into a best answer, or find an invariant.',
      ],
      why: 'A single counterexample proves a rule wrong, but no number of passing tests proves it right, so you need both the search and the proof.',
      alternatives: [],
      hints: ['How many failing inputs do you need to reject the idea?', 'What did the meetings lesson do to prove ends-first right?'],
      followUps: ['Give a coin set where largest first fails.', 'What would you use instead?'],
    },
    {
      id: 'when-greedy-fails-canonical',
      level: 'advanced',
      type: 'coding',
      question: 'Coin sets here always include a 1. Write isCanonical(coins): true if largest first gives the fewest coins for every amount.',
      expects:
        'Compare largest first with a sure method on every amount below the two largest coins added together, which is enough for coin sets with a 1, and return false at the first disagreement. Explain the limit.',
      approach: 'You cannot check every amount, so use the known limit: a set that is not canonical already fails below the sum of its two largest coins.',
      steps: [
        'Sort a copy, largest first. With a single coin, it can only be 1, so return true.',
        'Let limit be the two largest coins added together, minus 1.',
        'For every amount from 1 to limit, compare largest first with the fewest coins found by a breadth-first search.',
        'Return false at the first difference, and true if there is none.',
      ],
      code: {
        javascript: `function largestFirst(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  let left = amount
  let count = 0
  for (const coin of sorted) {
    while (coin <= left) {
      left = left - coin
      count++
    }
  }
  return count
}

function fewestCoins(coins, amount) {
  const seen = new Set([amount])
  const queue = [[amount, 0]]
  let front = 0
  while (front < queue.length) {
    const [left, count] = queue[front]
    front++
    if (left === 0) {
      return count
    }
    for (const coin of coins) {
      const next = left - coin
      if (next >= 0 && !seen.has(next)) {
        seen.add(next)
        queue.push([next, count + 1])
      }
    }
  }
  return Infinity
}

function isCanonical(coins) {
  const sorted = coins.slice().sort((a, b) => b - a)
  if (sorted.length < 2) {
    return true
  }
  const limit = sorted[0] + sorted[1] - 1
  for (let amount = 1; amount <= limit; amount++) {
    if (largestFirst(coins, amount) !== fewestCoins(coins, amount)) {
      return false
    }
  }
  return true
}

console.log(isCanonical([1, 5, 10, 25]))
console.log(isCanonical([1, 3, 4]))
console.log(isCanonical([1, 2, 5, 10, 20, 50]))
`,
      },
      why: 'With a 1, every amount can be paid, so the two methods always give a number. If the set is not canonical, its smallest failing amount is below the sum of the two largest coins, so the loop finds it.',
      complexity: { time: 'O(L² × k) for k coins and L, the two largest coins added together.', space: 'O(L) for the search’s Set and queue.' },
      alternatives: ['Faster tests exist that avoid trying every amount, but this one is short and easy to trust.'],
      hints: ['Which amounts do you need to check?', 'How do you get the fewest coins for one amount for sure?'],
      run: {
        kind: 'function',
        functionName: 'isCanonical',
        starter: {
          javascript: `function isCanonical(coins) {
  // Return true if largest first gives the fewest coins for every amount.
  return true
}
`,
        },
        tests: [
          { args: [[1, 5, 10, 25]], returns: true },
          { args: [[1, 3, 4]], returns: false },
          { args: [[1, 2, 5, 10, 20, 50]], returns: true },
          { args: [[1]], returns: true },
          { args: [[1, 5, 6, 9]], returns: false },
          { args: [[1, 2]], returns: true },
          { args: [[25, 10, 1]], returns: false },
        ],
      },
      followUps: ['What changes if the set might not include a 1?'],
    },
    {
      id: 'when-greedy-fails-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this print, and is it the fewest coins that make 30?',
      snippet: {
        javascript: `const sorted = [25, 10, 1]
let left = 30
const taken = []
for (const coin of sorted) {
  while (coin <= left) {
    taken.push(coin)
    left = left - coin
  }
}
console.log(taken.join(' + '))
`,
      },
      expects: 'It prints 25 + 1 + 1 + 1 + 1 + 1, six coins. 10 + 10 + 10 makes 30 with three, so coins of 1, 10 and 25 with 30 to pay are a counterexample.',
      approach: 'Run the rule by hand, then look for a mix of the coins it skipped.',
      steps: ['25 fits in 30: 5 left.', '10 does not fit in 5.', 'Five 1s pay the rest: six coins in all.', 'Three 10s also make 30, with three coins.'],
      why: 'Taking the 25 left 5, which only 1s can pay, while the best answer uses no 25 at all.',
      alternatives: [],
      hints: ['What is left after the 25?', 'Can one coin value alone make 30?'],
      followUps: ['Is the set 1, 10, 25 canonical?', 'What is the smallest amount where it fails?'],
    },
    {
      id: 'when-greedy-fails-slow-pick',
      level: 'intermediate',
      type: 'complexity',
      question:
        'This keeps the most meetings with the right greedy choice, the meeting that ends first, but it finds that meeting by reading every meeting in each round instead of sorting once. How do its time and its memory grow with n, the number of meetings?',
      snippet: {
        javascript: `function mostMeetings(meetings) {
  const used = []
  for (let i = 0; i < meetings.length; i++) {
    used.push(false)
  }
  let lastEnd = -Infinity
  let kept = 0
  for (let round = 0; round < meetings.length; round++) {
    let first = -1
    for (let i = 0; i < meetings.length; i++) {
      if (!used[i] && (first === -1 || meetings[i][1] < meetings[first][1])) {
        first = i
      }
    }
    used[first] = true
    if (meetings[first][0] >= lastEnd) {
      kept++
      lastEnd = meetings[first][1]
    }
  }
  return kept
}

console.log(mostMeetings([[1, 3], [2, 5], [4, 7], [1, 8], [5, 9], [8, 10]]))
`,
      },
      expects:
        'Quadratic time and linear memory. There are n rounds, and each round reads all n meetings to find the unused one that ends first: n × n reads, whatever the meetings are. The `used` list holds n flags. Sorting by end time once, O(n log n), then one pass, O(n), gives the same answer faster, which is why the lesson sorts.',
      approach: 'Count the rounds, then the reads in one round, and multiply.',
      steps: [
        'The outer loop runs n rounds, one for each meeting.',
        'In each round the inner loop reads all n meetings, used or not, to find the unused one with the earliest end.',
        'So the reads add up to n × n: quadratic. No input is lucky, because every round reads every meeting.',
        'Memory: the `used` list has one flag per meeting, O(n), plus a few numbers.',
        'The rounds pick the meetings in order of end time, which is exactly the order one sort gives. Sorting once costs O(n log n), and the pass after it O(n).',
      ],
      why: 'Finding the earliest end again in every round repeats the same comparisons over and over. A sort puts every meeting in end order once, so each choice after it is simply the next meeting in the list.',
      complexity: { time: 'O(n²): n rounds of n reads. Sorting once instead makes it O(n log n).', space: 'O(n) for the list of used flags.' },
      answer: { time: 'quadratic', space: 'linear' },
      alternatives: ['Put the meetings in a min-heap ordered by end time and take the top in each round: O(log n) per take, O(n log n) in all, like the sort.'],
      hints: ['How many rounds are there, and how many meetings does each round read?', 'Can any round stop early?', 'n rounds of n reads each.'],
      followUps: ['Why does the sorted version keep exactly the same meetings?', 'What would this version cost if the meetings already came sorted by end time?'],
    },
  ],

  exercises: [
    {
      id: 'when-greedy-fails-fewest',
      title: 'The fewest coins, for sure',
      level: 'intermediate',
      kind: 'function',
      functionName: 'fewestCoins',
      prompt: [
        'Write `fewestCoins(coins, amount)`: the fewest coins that add up to exactly `amount`, using each coin value as often as you like, or -1 if no mix of coins makes it.',
        'The starter holds largest first. Run the tests to see which ones it fails, then replace it with a method that tries every way.',
      ],
      examples: [
        { input: 'fewestCoins([1, 3, 4], 6)', output: '2', note: '3 + 3.' },
        { input: 'fewestCoins([4, 6], 7)', output: '-1', note: 'No mix of 4s and 6s makes 7.' },
      ],
      constraints: ['1 to 4 coin values, each a whole number from 1 to 20.', 'The amount is a whole number from 0 to 50.'],
      starter: {
        javascript: `function fewestCoins(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  let left = amount
  let count = 0
  for (const coin of sorted) {
    while (coin <= left) {
      left = left - coin
      count++
    }
  }
  if (left > 0) {
    return -1
  }
  return count
}
`,
      },
      tests: [
        { args: [[1, 3, 4], 6], returns: 2 },
        { args: [[1, 5, 10, 25], 28], returns: 4 },
        { args: [[4, 6], 8], returns: 2 },
        { args: [[4, 6], 7], returns: -1 },
        { args: [[2], 0], returns: 0 },
        { args: [[1, 7, 10], 14], returns: 2 },
      ],
      hints: [
        'Largest first is wrong for 1, 3 and 4 paying 6: other mixes must be tried.',
        'Search the amounts left to pay, breadth first: from each amount, every coin leads to a smaller one.',
        'Keep a queue of [left, coins used] and a Set of amounts seen. The first time you take 0 from the queue, return its count.',
      ],
      solutions: [
        {
          title: 'Breadth-first search over the amounts left',
          code: {
            javascript: `function fewestCoins(coins, amount) {
  const seen = new Set([amount])
  const queue = [[amount, 0]]
  let front = 0
  while (front < queue.length) {
    const [left, count] = queue[front]
    front++
    if (left === 0) {
      return count
    }
    for (const coin of coins) {
      const next = left - coin
      if (next >= 0 && !seen.has(next)) {
        seen.add(next)
        queue.push([next, count + 1])
      }
    }
  }
  return -1
}
`,
          },
          explanation:
            'The lesson’s search. Amounts come out of the queue in order of coins used, so the first 0 taken out was reached with the fewest. For an amount of 0, that is the very first pair: 0 coins.',
          complexity: { time: 'O(A × k) for an amount A and k coins.', space: 'O(A) for the Set and the queue.' },
        },
        {
          title: 'Try every count of every coin',
          code: {
            javascript: `function fewestCoins(coins, amount) {
  let best = Infinity
  function tryFrom(index, left, used) {
    if (left === 0) {
      best = Math.min(best, used)
      return
    }
    if (index === coins.length) {
      return
    }
    const coin = coins[index]
    for (let times = 0; times * coin <= left; times++) {
      tryFrom(index + 1, left - times * coin, used + times)
    }
  }
  tryFrom(0, amount, 0)
  if (best === Infinity) {
    return -1
  }
  return best
}
`,
          },
          explanation:
            'Backtracking: try the first coin value 0, 1, 2 or more times while it fits, and for each, do the same with the next value. Every mix is tried once, so the smallest count found is the answer.',
          complexity: { time: 'The product of (A ÷ coin + 1) over the coin values: fine for small amounts.', space: 'O(k) frames on the call stack.' },
        },
      ],
    },
    {
      id: 'when-greedy-fails-find',
      title: 'Find the amounts that break it',
      level: 'intermediate',
      kind: 'function',
      functionName: 'failingAmounts',
      prompt: [
        'Write `failingAmounts(coins, limit)`: every amount from 1 to `limit` for which largest first does not use the fewest coins, in order. That includes an amount where largest first gets stuck but some mix of coins pays it.',
        'The helpers `largestFirst` and `fewestCoins` are given, and both return Infinity when they cannot pay. Only the first function needs writing.',
      ],
      examples: [
        { input: 'failingAmounts([1, 3, 4], 10)', output: '[6, 10]' },
        { input: 'failingAmounts([4, 6], 12)', output: '[8]', note: 'Largest first is stuck on 8, but 4 + 4 pays it. 7 cannot be paid at all, so it is not counted.' },
      ],
      constraints: ['1 to 4 coin values, each a whole number from 1 to 30.', 'limit is a whole number from 1 to 60.'],
      starter: {
        javascript: `function failingAmounts(coins, limit) {
  // Your code here
  return []
}

// Helpers: do not change these.
function largestFirst(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  let left = amount
  let count = 0
  for (const coin of sorted) {
    while (coin <= left) {
      left = left - coin
      count++
    }
  }
  if (left > 0) {
    return Infinity
  }
  return count
}

function fewestCoins(coins, amount) {
  const seen = new Set([amount])
  const queue = [[amount, 0]]
  let front = 0
  while (front < queue.length) {
    const [left, count] = queue[front]
    front++
    if (left === 0) {
      return count
    }
    for (const coin of coins) {
      const next = left - coin
      if (next >= 0 && !seen.has(next)) {
        seen.add(next)
        queue.push([next, count + 1])
      }
    }
  }
  return Infinity
}
`,
      },
      tests: [
        { args: [[1, 3, 4], 10], returns: [6, 10] },
        { args: [[1, 5, 10, 25], 30], returns: [] },
        { args: [[4, 6], 12], returns: [8] },
        { args: [[1, 7, 10], 15], returns: [14, 15] },
        { args: [[1], 5], returns: [] },
        { args: [[3], 7], returns: [] },
      ],
      hints: [
        'Go through every amount from 1 to limit.',
        'Compare largestFirst(coins, amount) with fewestCoins(coins, amount).',
        'Push the amount whenever they differ. Infinity equals Infinity, so an amount nobody can pay is left out by itself.',
      ],
      solutions: [
        {
          title: 'Compare the two on every amount',
          code: {
            javascript: `function failingAmounts(coins, limit) {
  const failing = []
  for (let amount = 1; amount <= limit; amount++) {
    if (largestFirst(coins, amount) !== fewestCoins(coins, amount)) {
      failing.push(amount)
    }
  }
  return failing
}

function largestFirst(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  let left = amount
  let count = 0
  for (const coin of sorted) {
    while (coin <= left) {
      left = left - coin
      count++
    }
  }
  if (left > 0) {
    return Infinity
  }
  return count
}

function fewestCoins(coins, amount) {
  const seen = new Set([amount])
  const queue = [[amount, 0]]
  let front = 0
  while (front < queue.length) {
    const [left, count] = queue[front]
    front++
    if (left === 0) {
      return count
    }
    for (const coin of coins) {
      const next = left - coin
      if (next >= 0 && !seen.has(next)) {
        seen.add(next)
        queue.push([next, count + 1])
      }
    }
  }
  return Infinity
}
`,
          },
          explanation:
            'Every amount where the two disagree is a counterexample: largest first used more coins, or got stuck where a way exists. With coins of 1, 3 and 4 the list starts 6, 10, and goes on every 4 after that.',
          complexity: { time: 'O(L² × k) for a limit L and k coins.', space: 'O(L) for the search and the list.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'greedy-vs-best',
    input: { coins: [1, 3, 4], amount: 6 },
    intro: 'The lesson’s counterexample. Watch largest first take 4, 1 and 1, then the breadth-first search reach 0 after two coins, through 3, and the two answers compared at the end.',
  },

  experiment: {
    visualizer: 'greedy-vs-best',
    intro: 'Change the coins and the amount, and compare largest first with the search again. Before each run, predict both numbers.',
    tasks: [
      'Press "Largest first is right" (1, 5 and 10 paying 18). Predict both numbers, then run it.',
      'Press "A big gap" (1, 7 and 10 paying 14). Predict what largest first uses and what the fewest is, then check.',
      'Press "Stuck, but a way exists" (4 and 6 paying 8). Predict what largest first prints, then the fewest.',
      'Keep the coins 1, 3 and 4. Predict the next amount after 6 where largest first is wrong, then try amounts until you find it.',
    ],
  },

  quiz: [
    {
      id: 'when-greedy-fails-quiz-how-many',
      type: 'choice',
      question: 'How many counterexamples do you need to prove that "largest first always uses the fewest coins" is false?',
      options: [
        { text: 'One.', correct: true, why: 'A claim about every input is false as soon as one input breaks it.' },
        { text: 'At least two, in case the first one was luck.', why: 'A counterexample is not luck: 1, 3 and 4 paying 6 fails every time it is run.' },
        { text: 'One for every amount that can be paid.', why: 'That would mean the rule fails everywhere. It only has to fail somewhere to be wrong.' },
        { text: 'None: only a proof can show that a rule is false.', why: 'A proof is what shows a rule is right. To show it is wrong, one input where it fails is enough.' },
      ],
    },
    {
      id: 'when-greedy-fails-quiz-compare',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function largestFirst(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  let left = amount
  let count = 0
  for (const coin of sorted) {
    while (coin <= left) {
      left = left - coin
      count++
    }
  }
  return count
}

function fewestCoins(coins, amount) {
  const seen = new Set([amount])
  const queue = [[amount, 0]]
  let front = 0
  while (front < queue.length) {
    const [left, count] = queue[front]
    front++
    if (left === 0) {
      return count
    }
    for (const coin of coins) {
      const next = left - coin
      if (next >= 0 && !seen.has(next)) {
        seen.add(next)
        queue.push([next, count + 1])
      }
    }
  }
  return -1
}

console.log('largest first ' + largestFirst([1, 10, 25], 30))
console.log('fewest ' + fewestCoins([1, 10, 25], 30))
`,
      },
      answer: ['largest first 6', 'fewest 3'],
      why: 'Largest first takes 25, then five 1s: six coins. The search finds 10 + 10 + 10, three coins. So 1, 10 and 25 paying 30 is a counterexample.',
    },
    {
      id: 'when-greedy-fails-quiz-canonical',
      type: 'choice',
      question: 'Which of these is a canonical coin system?',
      options: [
        { text: '1, 5, 10 and 25', correct: true, why: 'Largest first gives the fewest coins for every amount; checking every amount below 25 + 10 finds no failure.' },
        { text: '1, 3 and 4', why: '6 is paid as 4 + 1 + 1, but 3 + 3 uses two coins.' },
        { text: '1, 7 and 10', why: '14 is paid as 10 + 1 + 1 + 1 + 1, but 7 + 7 uses two coins.' },
        { text: '1, 10 and 25', why: '30 is paid as 25 and five 1s, but three 10s will do.' },
      ],
    },
    {
      id: 'when-greedy-fails-quiz-zero',
      type: 'bug',
      question: 'This search should print fewest 2. It prints fewest -1. Which line is wrong?',
      code: {
        javascript: `function fewestCoins(coins, amount) {
  const seen = new Set([amount])
  const queue = [[amount, 0]]
  let front = 0
  while (front < queue.length) {
    const [left, count] = queue[front]
    front++
    if (left === 0) {
      return count
    }
    for (const coin of coins) {
      const next = left - coin
      if (next > 0 && !seen.has(next)) {
        seen.add(next)
        queue.push([next, count + 1])
      }
    }
  }
  return -1
}

console.log('fewest ' + fewestCoins([1, 3, 4], 6))
`,
      },
      line: 13,
      fixed: {
        javascript: `function fewestCoins(coins, amount) {
  const seen = new Set([amount])
  const queue = [[amount, 0]]
  let front = 0
  while (front < queue.length) {
    const [left, count] = queue[front]
    front++
    if (left === 0) {
      return count
    }
    for (const coin of coins) {
      const next = left - coin
      if (next >= 0 && !seen.has(next)) {
        seen.add(next)
        queue.push([next, count + 1])
      }
    }
  }
  return -1
}

console.log('fewest ' + fewestCoins([1, 3, 4], 6))
`,
      },
      fixedPrints: ['fewest 2'],
      why: 'With next > 0, an amount of 0 left is never added to the queue, so the search never finds a way that pays exactly, and it runs out. 0 left is the goal, so it must be let in: next >= 0.',
    },
    {
      id: 'when-greedy-fails-quiz-differ',
      type: 'blank',
      question: 'Fill in the gap so that the program prints every amount up to 10 where largest first does not use the fewest coins: 6, then 10.',
      code: {
        javascript: `function largestFirst(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  let left = amount
  let count = 0
  for (const coin of sorted) {
    while (coin <= left) {
      left = left - coin
      count++
    }
  }
  return count
}

function fewestCoins(coins, amount) {
  const seen = new Set([amount])
  const queue = [[amount, 0]]
  let front = 0
  while (front < queue.length) {
    const [left, count] = queue[front]
    front++
    if (left === 0) {
      return count
    }
    for (const coin of coins) {
      const next = left - coin
      if (next >= 0 && !seen.has(next)) {
        seen.add(next)
        queue.push([next, count + 1])
      }
    }
  }
  return -1
}

for (let amount = 1; amount <= 10; amount++) {
  if (largestFirst([1, 3, 4], amount) ___ fewestCoins([1, 3, 4], amount)) {
    console.log(amount)
  }
}
`,
      },
      answers: ['!==', '!=', '>'],
      prints: ['6', '10'],
      why: 'An amount is a counterexample when the two counts differ. Largest first can never use fewer coins than the fewest, so "more than" works too.',
    },
    {
      id: 'when-greedy-fails-quiz-search',
      type: 'order',
      question: 'The search pays 6 with coins of 1, 3 and 4, trying the coins in that order. Put the amounts in the order they are taken from the front of the queue.',
      steps: ['6, after 0 coins', '5, after 1 coin', '3, after 1 coin', '2, after 1 coin', '4, after 2 coins', '1, after 2 coins', '0, after 2 coins'],
      why: 'From 6, the coins 1, 3 and 4 add 5, 3 and 2. From 5 they add 4 and 1 (2 was seen); from 3 they add 0. The queue gives them back in the order they joined, and 0 comes out last, after two coins.',
    },
  ],

  takeaways: [
    'A counterexample is one input on which a claim fails; one is enough to prove a greedy rule wrong.',
    'Largest first pays 6 with 1, 3 and 4 as 4 + 1 + 1, but 3 + 3 uses fewer coins.',
    'A canonical coin system, such as 1, 5, 10 and 25, is one where largest first always gives the fewest coins.',
    'To check a greedy rule, compare it with a sure method, such as a breadth-first search over the amounts left, on every small input.',
    'Passing tests is not a proof: trust a greedy rule only when you can say why it is right.',
  ],

  related: [
    { lesson: 'greedy-intro', why: 'Largest coin first, and the till where it works.' },
    { lesson: 'interval-scheduling', why: 'A greedy rule with a proof: the exchange argument.' },
    { lesson: 'breadth-first-search', why: 'The search that finds the fewest coins here.' },
    { module: 'dynamic-programming', why: 'A faster sure way to find the fewest coins for any set of coins.' },
  ],
}
