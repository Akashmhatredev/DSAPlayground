// Lesson 1 of "Greedy algorithms". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'greedy-intro',
  module: 'greedy',
  title: 'Greedy algorithms: the best-looking choice, step by step',
  summary:
    'A greedy algorithm builds its answer one step at a time, always taking the choice that looks best right now and never going back: fast and simple, but right only for some problems.',

  terms: [
    {
      term: 'greedy algorithm',
      meaning: 'A method that builds an answer one step at a time, at each step taking the choice that looks best right now, and never going back to change a choice it has made.',
    },
    {
      term: 'greedy choice',
      meaning: 'The choice a greedy algorithm makes at one step: the option that looks best at that moment by one simple rule, such as the largest coin that still fits.',
    },
  ],

  intro: [
    'Say the coins in a till are worth 1, 5, 10 and 25 cents, and a cashier owes you 28 cents. They hand it over in a second: a 25, then three 1s. They did not list every way of making 28 cents and count the coins in each. They took the biggest coin that was not too much, then did the same again with what was still owed.',
    'That habit is an algorithm, and a famous kind. This lesson gives it a name and writes it as code. It also opens a topic built around one question: when is taking the best-looking step, again and again, sure to give the best answer?',
  ],

  why: [
    'Many problems ask for the best answer out of a huge number of possible ones: the fewest coins, the most meetings in one room. The sure way is to try every possible answer and keep the best, as the backtracking lessons did. But the number of possible answers usually doubles with each item: for 40 items there are more than a million million.',
    'A different approach skips nearly all of that work. Build the answer one piece at a time, take whatever looks best at each moment, and never look back. It is quick, and the code is short. The price is that it can be wrong, and nothing warns you when it is. Learning when it is safe is what this topic is about.',
  ],

  analogy: [
    'Picture the cashier giving you 28 cents in change. They do not plan. They look at what is still owed, 28, and reach for the largest coin that is not too much: a 25. Now 3 is owed. The 10 and the 5 are too much, so they reach for a 1, then another, then another. Nothing is owed. Four coins.',
    'Each coin, once handed over, stays handed over. The cashier never takes the 25 back to try two 10s and a 5 instead. Every choice is made by one quick rule, using only what is owed right now, and the cashier never stops to compare.',
    'With coins of 1, 5, 10 and 25 cents, this habit always hands over the fewest coins possible. Keep this cashier in mind: every lesson of this topic comes back to the till.',
  ],

  beginner: [
    'A **greedy algorithm** builds its answer one step at a time. At each step it takes the choice that looks best right now, and it never goes back to change a choice it has made. It does not look ahead or compare.',
    'The choice made at one step is the **greedy choice**. It is picked by one simple rule. For giving change, the rule is: take the largest coin that still fits in what is left to pay. A coin "fits" when it is not more than what is left.',
    'Here is that rule paying 28 with coins of 1, 5, 10 and 25.',
    {
      type: 'list',
      ordered: true,
      items: [
        'Put the coins in order, largest first: 25, 10, 5, 1.',
        '25 fits in 28. Take it: 28 − 25 = 3 left to pay.',
        '25 does not fit in 3. Move on to 10: too big. Move on to 5: too big.',
        '1 fits in 3. Take it: 2 left. Take another: 1 left. Take another: 0 left.',
        'Nothing is left to pay. The coins taken are 25 + 1 + 1 + 1: four coins.',
      ],
    },
    'Could fewer coins do it? The 5, the 10 and the 25 only make totals that end in 0 or 5, so making 28 needs at least three 1s, and the other 25 cents at least one more coin. Four is the fewest, and the rule found it.',
    'In code, with the coins already in order, a `for` loop goes through them, and a `while` loop keeps taking each coin for as long as it fits.',
    {
      type: 'code',
      code: {
        javascript: `const coins = [25, 10, 5, 1]
let left = 28
for (const coin of coins) {
  while (coin <= left) {
    console.log('take ' + coin + ', ' + (left - coin) + ' left')
    left = left - coin
  }
}
`,
      },
      caption: 'Prints take 25, 3 left, then take 1, 2 left, then take 1, 1 left, then take 1, 0 left.',
    },
    'A coin that does not fit now will never fit later, because what is left to pay only goes down. So each coin is passed over once and never looked at again. There is no going back, and that is what makes greedy algorithms quick.',
    'Backtracking also builds an answer step by step, but it undoes a choice that leads to a dead end. Brute force tries every whole answer. A greedy algorithm tries exactly one.',
    'Is the best-looking choice always the best? Not always. With coins of 5 and 10 and 7 to pay, the rule takes a 5 and is stuck with 2, which no coin fits. That is fair: no mix of 5s and 10s makes 7. But with coins of 4 and 6 and 8 to pay, the rule takes the 6 and is stuck with 2, while 4 + 4 pays 8 exactly. The greedy choice, the 6, looked best and spoiled the answer.',
    'So a greedy algorithm is right for some problems and wrong for others, and sometimes the only difference is the coins in the till. The next lessons show two greedy rules that are always right, with the reason why, and then how to catch one that is wrong.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the cashier',
      text: 'The cashier’s habit is a greedy algorithm: one rule, applied again and again, and no coin ever taken back. It gives the fewest coins because of the coins in this till, not because the habit is always right.',
    },
  ],

  technical: [
    'The exact rule. Put a copy of the coin values in order, largest first. For each value in that order, take it while it is less than or equal to what is left, subtracting it each time. Give back the coins taken and what is left; if 0 is left, the amount was paid exactly.',
    'Sorting a copy: `coins.slice()` makes a new array, so the caller’s list keeps its order. The comparator `(a, b) => b - a` is positive when `b` is bigger, which puts `b` first. Without a comparator, `sort` compares numbers as text: `[1, 5, 10, 25].sort()` gives `[1, 10, 25, 5]`.',
    'One pass is enough because `left` only goes down: once a coin is more than `left`, it stays more.',
    {
      type: 'list',
      items: [
        'An amount of 0: nothing is taken and 0 is left, which is right.',
        'A coin bigger than the amount is passed over at once.',
        'The same value twice, such as 2, 5 and 2 paying 9: when the second 2 comes round, less than 2 is left, so repeats do no harm.',
        'No coin of 1: the rule can be stuck, and it gives back what is left so the caller can tell. Stuck does not mean impossible: 4 + 4 pays 8 where the rule got stuck.',
      ],
    },
    'Paying 1,000 with 25s, the `while` loop runs 40 times. `Math.floor(left / coin)` works out how many of a coin fit in one go, so the work no longer depends on the amount.',
    {
      type: 'code',
      code: {
        javascript: `const coins = [25, 10, 5, 1]
let left = 99
const counts = []
for (const coin of coins) {
  const howMany = Math.floor(left / coin)
  counts.push(howMany + ' × ' + coin)
  left = left - howMany * coin
}
console.log(counts.join(', '))
`,
      },
      caption: 'Prints 3 × 25, 2 × 10, 0 × 5, 4 × 1.',
    },
    'For a greedy algorithm to be right, two things must hold. First, the greedy choice must be part of some best answer: taking it never rules out doing as well as possible. Second, once it is made, what remains must be the same kind of problem, only smaller, so the same rule can carry on. For 1, 5, 10 and 25 both hold. For 4 and 6 paying 8 the first fails: the only way is 4 + 4, with no 6 in it. The next lesson shows how to prove the first point, by swapping.',
    'A greedy algorithm is often a sort and one loop, so it costs about as much as the sort. That speed is why greedy algorithms are worth the trouble of a proof.',
  ],

  figures: [
    {
      figure: 'largest-coin-first',
      caption:
        'Paying 28 with 25, 10, 5 and 1, largest first. 25 is taken once, leaving 3; 10 and 5 are too big for 3, so they are passed over; then 1 is taken three times. Four coins, and no step is ever undone.',
    },
  ],

  walkthrough: {
    intro: 'Largest coin first as a function that gives back the coins taken and what is left, run once where it pays exactly and once where it gets stuck.',
    code: {
      javascript: `function payLargestFirst(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  const taken = []
  let left = amount
  for (const coin of sorted) {
    while (coin <= left) {
      taken.push(coin)
      left = left - coin
    }
  }
  return [taken, left]
}

function show(coins, amount) {
  const [taken, left] = payLargestFirst(coins, amount)
  console.log('Pay ' + amount + ': ' + taken.join(' + ') + ', left ' + left)
}

show([1, 5, 10, 25], 28)
show([10, 5], 7)
`,
    },
    steps: [
      { lines: [19], text: 'The first call: coins of 1, 5, 10 and 25, given smallest first, and 28 to pay.' },
      { lines: [14, 15], text: 'show hands both to payLargestFirst and unpacks the two things it gives back.' },
      { lines: [1, 4], text: 'slice copies the coins and the copy is sorted largest first: 25, 10, 5, 1. Nothing is taken yet, and all 28 is left.' },
      { lines: [5, 8], text: 'The for loop starts with 25. 25 <= 28, so the while loop pushes it onto taken, and left becomes 3.' },
      { lines: [5, 6], text: '25 <= 3 is false, so the while loop ends. 10 and 5 are more than 3 too, so for each the while condition is false straight away.' },
      { lines: [6, 8], text: 'For 1, the while loop runs three times: left goes 3, 2, 1, 0, and three 1s are pushed.' },
      { lines: [11, 16], text: 'The function gives back [25, 1, 1, 1] and 0, and show prints Pay 28: 25 + 1 + 1 + 1, left 0.' },
      { lines: [20], text: 'The second call pays 7 with coins of 10 and 5.' },
      { lines: [2, 8], text: 'Sorted, the coins are 10, 5. 10 is more than 7, so it is passed over. 5 fits, and left becomes 2. 5 does not fit in 2.' },
      { lines: [11, 16], text: 'The loop ends with 2 left: the rule is stuck. It prints Pay 7: 5, left 2, so the caller can see the amount was not paid exactly.' },
    ],
    output: ['Pay 28: 25 + 1 + 1 + 1, left 0', 'Pay 7: 5, left 2'],
  },

  complexity: {
    time: {
      summary: 'O(k log k + A) for k coin values and an amount A: sorting the values, then one check for each coin taken and one more for each value. The badges count the amount A, with the coins fixed.',
      best: 'The amount is a multiple of the largest coin, such as 100 with a 25: only A ÷ 25 coins are taken, still in step with A.',
      average: 'Most of the amount goes in large coins: about A ÷ (the largest coin) checks, plus one for each value.',
      worst: 'Only the 1 fits, as with coins of 1 and 50 paying 49: A coins taken one at a time.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Sorting k coin values costs about k × log₂ k comparisons, and k is a handful.',
        'The while loop checks once for every coin taken, and once more for each value. At most A coins are taken, so at most A + k checks.',
        'Taking Math.floor(left / coin) of each coin at once makes it O(k log k), however big the amount.',
      ],
    },
    space: {
      summary: 'The sorted copy of the k values and the list of coins taken, up to A coins: O(k + A).',
      growth: 'linear',
      why: ['slice copies the k values before sorting.', 'taken grows by one for every coin handed over: A of them when only 1s fit. Counting the coins instead needs one number.'],
    },
  },

  prosCons: {
    pros: [
      'Simple: one rule, applied again and again, usually a sort and one loop.',
      'Fast: no choice is ever undone, and no other answer is ever tried.',
      'Needs little memory: the answer so far and what is left.',
    ],
    cons: [
      'It never checks a choice against the others, so it can miss the best answer without any warning.',
      'It can get stuck: with coins of 4 and 6 it cannot pay 8, although 4 + 4 does.',
      'Whether it is right depends on the problem, and even on the input, such as the coins in the till.',
    ],
  },

  mistakes: [
    {
      title: 'Sorting the coins as text',
      text: 'Called with no comparator, sort compares numbers as text, so 5 comes after 25. Reversing that gives 5, 25, 10, 1, and the 5 is tried first: 28 is paid as five 5s and three 1s, eight coins instead of four. Always sort numbers with a comparator.',
      wrong: {
        javascript: `const sorted = [1, 5, 10, 25].sort().reverse()
let left = 28
let count = 0
for (const coin of sorted) {
  while (coin <= left) {
    left = left - coin
    count++
  }
}
console.log(count)
`,
      },
      right: {
        javascript: `const sorted = [1, 5, 10, 25].sort((a, b) => b - a)
let left = 28
let count = 0
for (const coin of sorted) {
  while (coin <= left) {
    left = left - coin
    count++
  }
}
console.log(count)
`,
      },
    },
    {
      title: 'Sorting the caller’s list',
      text: 'sort changes the array it is called on. A function that sorts the coins it was given reorders the caller’s list as a side effect, which surprises whoever calls it. Sort a copy made with slice.',
      wrong: {
        javascript: `function largest(coins) {
  coins.sort((a, b) => b - a)
  return coins[0]
}

const till = [1, 5, 10, 25]
console.log(largest(till))
console.log(till.join(' '))
`,
      },
      right: {
        javascript: `function largest(coins) {
  const sorted = coins.slice().sort((a, b) => b - a)
  return sorted[0]
}

const till = [1, 5, 10, 25]
console.log(largest(till))
console.log(till.join(' '))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Tills and change machines',
      text: 'A machine that pays out change can take the largest coin that fits, again and again. With coin sets such as 1, 5, 10 and 25 cents, or the euro’s 1, 2, 5, 10, 20 and 50 cents, that always gives the fewest coins.',
    },
    {
      title: 'Quick answers that are good enough',
      text: 'When the best answer would take too long to find, programs often settle for a greedy one. Packing parcels into vans by putting each parcel into the first van with room is quick, even if it sometimes needs one van more than the best packing.',
    },
  ],

  interview: [
    {
      id: 'greedy-intro-what',
      level: 'beginner',
      type: 'concept',
      question: 'What is a greedy algorithm? Give an example, and say what can go wrong with one.',
      expects:
        'It builds an answer step by step, taking the option that looks best by one simple rule and never undoing a choice. Example: paying with the largest coin that fits. It is fast, but it never compares choices, so on some problems or inputs it gives a worse answer, or none, with no warning.',
      approach: 'Describe its three features, then give a case where it works and one where it does not.',
      steps: [
        'A greedy algorithm builds the answer one piece at a time.',
        'Each piece is the greedy choice: the best-looking option by one rule.',
        'No choice is ever undone, so it tries exactly one answer.',
        'It is right for coins of 1, 5, 10 and 25, but with coins of 4 and 6 it gets stuck on 8, which 4 + 4 pays.',
      ],
      why: 'A greedy algorithm is quick because it never compares choices; the same fact is why it can be wrong.',
      alternatives: [],
      hints: ['What does the cashier do at each step?', 'Does the cashier ever take a coin back?'],
      followUps: ['How would you check whether a greedy rule gives the best answer?', 'How is it different from backtracking?'],
    },
    {
      id: 'greedy-intro-change',
      level: 'beginner',
      type: 'coding',
      question:
        'Given coin values in any order and an amount, return the coins that largest coin first hands out, as a list, largest first. Return null if the rule gets stuck before the amount is paid. Write it as `largestFirst(coins, amount)`.',
      expects: 'Sort a copy largest first, then push each coin while it fits, subtracting it. Return null if anything is left, otherwise the list. O(k log k + A) time for k values and amount A.',
      approach: 'Sort first, so that the largest coin is tried first, then use a while loop inside a for loop.',
      steps: [
        'Copy the coins with slice and sort the copy with (a, b) => b - a.',
        'For each coin, while it is not more than what is left, push it and subtract it.',
        'If anything is left at the end, return null; otherwise return the list.',
      ],
      code: {
        javascript: `function largestFirst(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  const taken = []
  let left = amount
  for (const coin of sorted) {
    while (coin <= left) {
      taken.push(coin)
      left = left - coin
    }
  }
  if (left > 0) {
    return null
  }
  return taken
}

console.log(largestFirst([5, 1, 10], 17).join(' '))
console.log(largestFirst([5, 10], 7))
`,
      },
      why: 'What is left only goes down, so once a coin stops fitting it never fits again: one pass over the sorted coins is enough.',
      complexity: { time: 'O(k log k + A) for k coin values and an amount A.', space: 'O(k + A): the sorted copy and the coins taken.' },
      alternatives: ['Math.floor(left / coin) takes every copy of a coin at once, which removes A from the time.'],
      hints: ['Which coin should be tried first?', 'Sort a copy from largest to smallest, and keep taking a coin while it still fits in what is left.'],
      run: {
        kind: 'function',
        functionName: 'largestFirst',
        starter: {
          javascript: `function largestFirst(coins, amount) {
  // Return the coins handed out, largest first, or null if the rule gets stuck.
  return []
}
`,
        },
        tests: [
          { args: [[5, 1, 10], 17], returns: [10, 5, 1, 1] },
          { args: [[5, 10], 7], returns: null },
          { args: [[1, 2, 5], 0], returns: [] },
          { args: [[25, 10, 5, 1], 30], returns: [25, 5] },
          { args: [[3], 9], returns: [3, 3, 3] },
          { args: [[4, 3], 6], returns: null },
        ],
      },
      followUps: ['Is the list it returns always the fewest coins?'],
    },
    {
      id: 'greedy-intro-trace',
      level: 'intermediate',
      type: 'output',
      question: 'What does this print? Is it the fewest coins that can make 12?',
      snippet: {
        javascript: `const sorted = [10, 6, 1]
let left = 12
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
      expects: 'It prints 10 + 1 + 1, three coins. That is not the fewest: 6 + 6 makes 12 with two coins.',
      approach: 'Follow the rule coin by coin, then look for a mix it never tried.',
      steps: [
        '10 fits in 12: take it, 2 left.',
        '6 does not fit in 2, so it is passed over.',
        '1 fits twice: 1 left, then 0 left.',
        'It prints 10 + 1 + 1. But 6 + 6 is also 12, with only two coins.',
      ],
      why: 'Taking the 10 looked best but left 2, which only 1s can pay. The greedy choice was not part of the best answer.',
      alternatives: [],
      hints: ['What is left after the 10 is taken?', 'Can two of the same coin make 12?'],
      followUps: ['For which coin sets is largest first always right?'],
    },
  ],

  exercises: [
    {
      id: 'greedy-intro-count',
      title: 'How many coins?',
      level: 'beginner',
      kind: 'function',
      functionName: 'coinsUsed',
      prompt: [
        'Write `coinsUsed(coins, amount)`. It pays `amount` by taking the largest coin that fits, again and again, and returns how many coins it took, or -1 if it gets stuck with something left that no coin fits.',
        'The coins may come in any order, and each can be used as often as you like.',
      ],
      examples: [
        { input: 'coinsUsed([1, 5, 10, 25], 28)', output: '4', note: '25 + 1 + 1 + 1.' },
        { input: 'coinsUsed([5, 10], 7)', output: '-1', note: 'A 5 leaves 2, which no coin fits.' },
      ],
      constraints: ['There is at least one coin, and each is a whole number from 1 to 100.', 'The amount is a whole number from 0 to 1000.', 'Do not change the list you are given.'],
      starter: {
        javascript: `function coinsUsed(coins, amount) {
  // Your code here
  return 0
}
`,
      },
      tests: [
        { args: [[1, 5, 10, 25], 28], returns: 4 },
        { args: [[25, 1, 10, 5], 66], returns: 5 },
        { args: [[5, 10], 7], returns: -1 },
        { args: [[1, 5, 10], 0], returns: 0 },
        { args: [[2, 5, 2], 9], returns: 3 },
        { args: [[1, 25], 1000], returns: 40 },
      ],
      hints: [
        'Sort a copy of the coins, largest first: slice, then sort with a comparator.',
        'Keep taking each coin while it fits, counting each one.',
        'After the loop, return -1 if anything is left, and the count otherwise.',
      ],
      solutions: [
        {
          title: 'One coin at a time',
          code: {
            javascript: `function coinsUsed(coins, amount) {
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
          explanation: 'The lesson’s rule, counting instead of listing. A copy is sorted so the caller’s list keeps its order, and a value that appears twice does no harm.',
          complexity: { time: 'O(k log k + A) for k coins and an amount A.', space: 'O(k) for the sorted copy.' },
        },
        {
          title: 'Many coins at once',
          code: {
            javascript: `function coinsUsed(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  let left = amount
  let count = 0
  for (const coin of sorted) {
    const howMany = Math.floor(left / coin)
    count = count + howMany
    left = left - howMany * coin
  }
  if (left > 0) {
    return -1
  }
  return count
}
`,
          },
          explanation: 'Math.floor(left / coin) is how many times the while loop would run for this coin, worked out in one step: paying 1,000 with 25s takes one division instead of 40 subtractions.',
          complexity: { time: 'O(k log k): the size of the amount no longer matters.', space: 'O(k) for the sorted copy.' },
        },
      ],
    },
    {
      id: 'greedy-intro-snacks',
      title: 'As many snacks as possible',
      level: 'beginner',
      kind: 'function',
      functionName: 'mostSnacks',
      prompt: [
        'You have some money and a list of snack prices. Write `mostSnacks(prices, money)`: the largest number of snacks you can buy, each snack at most once, without spending more than `money`.',
        'Think about which snack a greedy rule should take first.',
      ],
      examples: [
        { input: 'mostSnacks([4, 2, 7, 1], 7)', output: '3', note: '1 + 2 + 4 = 7.' },
        { input: 'mostSnacks([5, 5], 4)', output: '0', note: 'Every snack costs more than 4.' },
      ],
      constraints: ['Up to 20 prices, each a whole number from 1 to 100.', 'money is a whole number from 0 to 1000.', 'Each snack can be bought once at most.'],
      starter: {
        javascript: `function mostSnacks(prices, money) {
  return prices.length
}
`,
      },
      tests: [
        { args: [[4, 2, 7, 1], 7], returns: 3 },
        { args: [[], 10], returns: 0 },
        { args: [[5, 5], 4], returns: 0 },
        { args: [[3, 3, 3], 9], returns: 3 },
        { args: [[10, 1, 1, 1], 3], returns: 3 },
        { args: [[6, 2, 2, 9], 10], returns: 3 },
      ],
      hints: [
        'To buy as many as possible, which snack should you buy first?',
        'Sort a copy of the prices, cheapest first.',
        'Buy in that order while the money lasts, counting what you buy.',
      ],
      solutions: [
        {
          title: 'Cheapest first',
          code: {
            javascript: `function mostSnacks(prices, money) {
  const sorted = prices.slice().sort((a, b) => a - b)
  let left = money
  let count = 0
  for (const price of sorted) {
    if (price > left) {
      break
    }
    left = left - price
    count++
  }
  return count
}
`,
          },
          explanation:
            'The greedy choice is the cheapest snack left, and it is always right: any 3 snacks cost at least as much as the 3 cheapest together, and the same for any number. So if some set fits the money, as many of the cheapest fit too. Once a price is too much, every later one is, so the loop stops.',
          complexity: { time: 'O(n log n) for n prices, for the sort.', space: 'O(n) for the sorted copy.' },
        },
        {
          title: 'Try every set of snacks',
          code: {
            javascript: `function mostSnacks(prices, money) {
  function best(index, left) {
    if (index === prices.length) {
      return 0
    }
    let most = best(index + 1, left)
    if (prices[index] <= left) {
      most = Math.max(most, 1 + best(index + 1, left - prices[index]))
    }
    return most
  }
  return best(0, money)
}
`,
          },
          explanation: 'The slow, sure way: for each snack, try leaving it and, if the money allows, taking it, and keep the larger count. Far too slow for long lists, but a good check on the greedy answer for short ones.',
          complexity: { time: 'O(2ⁿ) for n prices: every snack doubles the sets tried.', space: 'O(n) frames on the call stack.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'greedy-coins',
    input: { coins: [1, 5, 10, 25], amount: 28 },
    intro: 'The lesson’s example: 28 to pay with 1, 5, 10 and 25. Watch the coins put in order, largest first, then 25 taken once, 10 and 5 passed over because they are more than the 3 left, and 1 taken three times.',
  },

  experiment: {
    visualizer: 'greedy-coins',
    intro: 'Change the coins and the amount, and run the rule again. Before each run, predict the coins it takes and what is left.',
    tasks: [
      'With 1, 5, 10 and 25, predict the coins taken for 30, then for 29. Change the amount and check both.',
      'Press "Stuck with some left" (5 and 10 paying 7). Predict what is left to pay, then run it. Could any mix of 5s and 10s pay 7?',
      'Use coins of 4 and 6 and the amount 8. Predict what the rule does, then run it. Which way to pay 8 did it miss?',
      'Press "The same coin twice" (2, 5 and 2 paying 9). Predict how many times the second 2 is taken, then check.',
    ],
  },

  quiz: [
    {
      id: 'greedy-intro-quiz-which',
      type: 'choice',
      question: 'Which of these is a greedy algorithm?',
      options: [
        { text: 'Paying with the largest coin that fits, again and again, never handing a coin back.', correct: true, why: 'It builds the answer step by step, takes the best-looking coin each time by one rule, and never undoes a choice.' },
        { text: 'Listing every mix of coins that makes the amount, then picking the mix with the fewest coins.', why: 'That is brute force: it tries every whole answer. A greedy algorithm tries only one.' },
        { text: 'Trying a coin, and taking it back if the rest of the amount then cannot be paid.', why: 'Taking a coin back is backtracking. A greedy algorithm never undoes a choice.' },
        { text: 'Paying with a coin picked at random each time, until the amount is paid.', why: 'A random pick follows no rule about what looks best, so it is not a greedy choice.' },
      ],
    },
    {
      id: 'greedy-intro-quiz-pay',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const coins = [10, 1, 25, 5]
const sorted = coins.slice().sort((a, b) => b - a)
let left = 37
const taken = []
for (const coin of sorted) {
  while (coin <= left) {
    taken.push(coin)
    left = left - coin
  }
}
console.log(taken.join(' '))
console.log(coins.join(' '))
`,
      },
      answer: ['25 10 1 1', '10 1 25 5'],
      why: 'Sorted, the coins are 25, 10, 5, 1. 25 leaves 12, 10 leaves 2, 5 does not fit, and two 1s pay the rest. slice sorted a copy, so coins kept its order.',
    },
    {
      id: 'greedy-intro-quiz-comparator',
      type: 'blank',
      question: 'Fill in the gap so that the coins are sorted largest first and the program prints 25 1 1 1.',
      code: {
        javascript: `const coins = [1, 5, 10, 25]
const sorted = coins.slice().sort(___)
let left = 28
const taken = []
for (const coin of sorted) {
  while (coin <= left) {
    taken.push(coin)
    left = left - coin
  }
}
console.log(taken.join(' '))
`,
      },
      answers: ['(a, b) => b - a', '(a,b) => b - a', '(a, b) => b-a', '(a,b)=>b-a', '(x, y) => y - x'],
      prints: ['25 1 1 1'],
      why: 'b - a is positive when b is bigger, which puts b first. a - b would put the 1 first, and 28 would be paid with twenty-eight 1s.',
    },
    {
      id: 'greedy-intro-quiz-fits',
      type: 'bug',
      question: 'This should pay 10 with a single 10. It prints 5 + 1 + 1 + 1 + 1 and leaves 1 unpaid. Which line is wrong?',
      code: {
        javascript: `const sorted = [10, 5, 1]
let left = 10
const taken = []
for (const coin of sorted) {
  while (coin < left) {
    taken.push(coin)
    left = left - coin
  }
}
console.log(taken.join(' + '))
console.log('left ' + left)
`,
      },
      line: 5,
      fixed: {
        javascript: `const sorted = [10, 5, 1]
let left = 10
const taken = []
for (const coin of sorted) {
  while (coin <= left) {
    taken.push(coin)
    left = left - coin
  }
}
console.log(taken.join(' + '))
console.log('left ' + left)
`,
      },
      fixedPrints: ['10', 'left 0'],
      why: 'A coin also fits when it equals what is left. With <, the 10 is passed over because 10 < 10 is false, and at the end 1 < 1 is false too, so the last 1 is never paid.',
    },
    {
      id: 'greedy-intro-quiz-steps',
      type: 'order',
      question: 'Put the steps of the largest-coin-first rule in order.',
      steps: [
        'Sort a copy of the coins, largest first.',
        'Look at the first coin in the sorted list.',
        'While that coin is not more than what is left, take it and subtract it.',
        'Move on to the next coin in the list, and do the same.',
        'When the list runs out, give back the coins taken and what is left.',
      ],
      why: 'The coins must be in order before the first is looked at, each coin is taken as often as it fits before the next is tried, and the answer is complete only when every coin has been tried.',
    },
    {
      id: 'greedy-intro-quiz-never',
      type: 'choice',
      question: 'Paying 28 with 25, 10, 5 and 1, the 10 is found too big for the 3 left and is never tried again. Why is that safe?',
      options: [
        { text: 'What is left only goes down, so a coin that is too big now stays too big.', correct: true, why: 'Every step subtracts, so left never grows back past 10.' },
        { text: 'Because the 10 has already been taken once.', why: 'The 10 was never taken: 25 left 3, and 10 is more than 3.' },
        { text: 'It is not safe: a better answer might use the 10, and the rule misses it.', why: 'With only 3 left, and that only shrinking, the 10 can never be used now.' },
        { text: 'Because the for loop is not allowed to go back to an earlier item.', why: 'A loop could be written to go back. The rule does not need to.' },
      ],
    },
  ],

  takeaways: [
    'A greedy algorithm builds its answer step by step, taking the best-looking choice each time and never going back.',
    'The greedy choice is made by one simple rule using only what is known now, such as the largest coin that still fits.',
    'Largest coin first pays 28 with 1, 5, 10 and 25 as 25 + 1 + 1 + 1, the fewest coins.',
    'Greedy algorithms are fast and short, often a sort and one loop, because they try only one answer.',
    'They are right only for some problems and inputs: with coins of 4 and 6, the rule is stuck on 8, which 4 + 4 pays.',
  ],

  related: [
    { lesson: 'interval-scheduling', why: 'A greedy rule that is always right, and the swapping proof that shows it.' },
    { lesson: 'when-greedy-fails', why: 'Coins where largest first goes wrong, and how to catch a greedy rule that fails.' },
    { lesson: 'backtracking-intro', why: 'Building an answer step by step too, but undoing choices that lead nowhere.' },
    { module: 'dynamic-programming', why: 'A way to find the fewest coins for any set of coins.' },
  ],
}
