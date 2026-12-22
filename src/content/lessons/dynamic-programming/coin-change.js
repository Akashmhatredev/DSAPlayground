// Lesson 5 of "Dynamic programming". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'coin-change',
  module: 'dynamic-programming',
  title: 'Coin change: the fewest coins, for real',
  summary:
    'Largest coin first can lose; working out the fewest coins for every amount from 0 up, each from the amounts one coin smaller, is right for every set of coins, and the same row can count the different mixes instead.',

  terms: [
    {
      term: 'coin change problem',
      meaning: 'Given some coin values, each of which may be used as often as you like, find the fewest coins that add up to an amount exactly, or say that no mix of them can.',
    },
  ],

  intro: [
    'Remember the coins of the greedy lessons: 1, 3 and 4, and the amount 6. Taking the largest coin first pays 4 + 1 + 1, three coins, but 3 + 3 pays it with two. Largest first is right for some sets of coins and wrong for others, and you cannot tell which by looking.',
    'This lesson gives a method that is right for every set of coins. It works out the fewest coins for every amount from 0 up to 6, each from the answers for smaller amounts, and then reads back which coins to use. The same row of answers, filled a little differently, also counts how many different mixes of coins make an amount.',
  ],

  why: [
    'Coin systems like 1, 2, 5, 10, 20 and 50 are canonical coin systems, chosen so that largest first always works. But not every set of coins is. A cash machine that has run out of 10s and holds only 20s and 50s cannot pay 60 by taking a 50 first, though three 20s work.',
    'Trying every mix of coins always finds the fewest, but the work explodes: for the coins 1, 5, 10 and 25 and the amount 63, a plain function that calls itself to try every coin at every step makes over 390 million calls. Writing each amount’s answer down brings that to 216 calls, and a table needs no calls at all.',
  ],

  analogy: [
    'A shopkeeper in a country with odd coins, 1, 3 and 4, keeps a card beside the till. On it she has written, for every amount from 1 up, the fewest coins that pay it.',
    'When she adds a new line, she does not try every mix of coins. She tries each coin once: "If I hand over a 3, what is left?" She looks up the line for what is left, adds one coin for the 3, and does the same for the 1 and the 4. She writes down the smallest.',
    'Every line is built from lines already on the card, so no amount is ever worked out twice, and when a customer needs change for 6, one look at the card answers it.',
  ],

  beginner: [
    'The **coin change problem** is this: you are given some coin values, and may use each as often as you like. Find the fewest coins that add up to an amount exactly, or say that no mix of them can.',
    'Let fewest[a] be the fewest coins that make the amount a. The amount 0 needs no coins: fewest[0] = 0. For any other amount, think about the last coin you hand over. If it is a coin c, the rest must pay a − c, with as few coins as possible: fewest[a − c] + 1 coins in all. You do not know which coin is last, so try every coin that fits, c ≤ a, and keep the smallest.',
    'Some amounts cannot be made at all: with only 4s and 6s, nothing makes 7. Such an amount gets `Infinity`, which means "no way found". Every amount starts at Infinity and comes down when a coin gives a way. Infinity + 1 is still Infinity, so an amount that cannot be made never wins the comparison.',
    {
      type: 'table',
      head: ['Amount', 'Coins that fit, and what they leave', 'fewest'],
      rows: [
        ['0', 'nothing to pay', '0'],
        ['1', '1 leaves 0 (0 coins)', '1'],
        ['2', '1 leaves 1 (1 coin)', '2'],
        ['3', '1 leaves 2 (2 coins), 3 leaves 0 (0 coins)', '1'],
        ['4', '1 leaves 3 (1), 3 leaves 1 (1), 4 leaves 0 (0)', '1'],
        ['5', '1 leaves 4 (1), 3 leaves 2 (2), 4 leaves 1 (1)', '2'],
        ['6', '1 leaves 5 (2), 3 leaves 3 (1), 4 leaves 2 (2)', '2'],
      ],
      caption: 'Coins 1, 3 and 4, every amount up to 6: the best coin leaves the amount needing the fewest, plus one',
    },
    'fewest[6] is 2. To name the coins, walk back. At 6, look for a coin that leaves an amount needing one coin fewer: a 3 leaves 3, which needs 1. Use a 3 and go on from 3. There, a 3 leaves 0, which needs 0. Use a 3. Nothing is left: 3 and 3.',
    {
      type: 'code',
      code: {
        javascript: `function fewestCoins(coins, amount) {
  const fewest = [0]
  for (let a = 1; a <= amount; a++) {
    fewest.push(Infinity)
    for (const coin of coins) {
      if (coin <= a && fewest[a - coin] + 1 < fewest[a]) {
        fewest[a] = fewest[a - coin] + 1
      }
    }
  }
  return fewest[amount]
}

console.log(fewestCoins([1, 3, 4], 6))
console.log(fewestCoins([4, 6], 7))
`,
      },
      caption: 'Prints 2, then Infinity.',
    },
    'The three ways of working, counted on coins 1, 3 and 4 for 6: the rule as a plain function that calls itself makes 24 calls; with a memo, 14 calls; and the table fills 7 places, trying 13 coins in all.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the card by the till',
      text: 'Each place of the row is a line on the shopkeeper’s card. Trying a coin is handing it over and looking up the line for what is left. Infinity is a line that says "cannot be paid".',
    },
  ],

  technical: [
    'Why the rule is right: take a best mix for the amount a and remove one coin c from it. What is left pays a − c, and it must be a best mix for a − c, or a smaller mix there would give a smaller mix for a. That is optimal substructure, and trying every coin as the one removed covers every best mix. The order of the coins in a mix does not change how many there are, so any coin can be the one removed.',
    'Each amount reads only smaller amounts, so filling from 0 upwards always has what it needs. Many programs return -1 instead of Infinity when there is no way; check `fewest[amount] === Infinity` at the end.',
    'Cost: with k coin values and the amount A, the table tries up to k coins at each of A amounts: O(A × k) time and O(A) memory. A is the size of the amount itself, not how many digits it has, so the amount 1,000,000,000 would need a billion places. For huge amounts with few coins, other methods are used.',
    'The method never assumes anything about the coins, so it is right for every set. Largest first is only right for canonical coin systems; on 1, 5, 6 and 9 it pays 12 as 9 + 1 + 1 + 1, four coins, where the table finds 6 + 6. The greedy lessons found the fewest coins with a breadth-first search over the amounts still to pay, which also costs O(A × k); the table is shorter to write, and leaves the answer for every smaller amount on the card.',
    'A second, different question uses the same kind of row: how many different mixes of coins make the amount, where the order does not matter? The answer adds instead of taking the smallest, and the order of the loops decides what is counted. With the coins in the outer loop, each mix is built in coin order, so 1 + 3 and 3 + 1 are the same mix and counted once. With the amounts in the outer loop, as in climbing stairs, every order is counted separately.',
    {
      type: 'code',
      code: {
        javascript: `function countMixes(coins, amount) {
  const ways = [1]
  for (let a = 1; a <= amount; a++) {
    ways.push(0)
  }
  for (const coin of coins) {
    for (let a = coin; a <= amount; a++) {
      ways[a] = ways[a] + ways[a - coin]
    }
  }
  return ways[amount]
}

function countOrders(coins, amount) {
  const ways = [1]
  for (let a = 1; a <= amount; a++) {
    let total = 0
    for (const coin of coins) {
      if (coin <= a) {
        total = total + ways[a - coin]
      }
    }
    ways.push(total)
  }
  return ways[amount]
}

console.log(countMixes([1, 3, 4], 6))
console.log(countOrders([1, 3, 4], 6))
`,
      },
      caption: 'Prints 4, then 9.',
    },
    'The four mixes for 6 are 1 + 1 + 1 + 1 + 1 + 1, 1 + 1 + 1 + 3, 1 + 1 + 4 and 3 + 3. Counting orders gives 9, because 1 + 1 + 4, 1 + 4 + 1 and 4 + 1 + 1 are counted as three. With British coins, 1p, 2p, 5p, 10p, 20p, 50p, £1 and £2, there are 73,682 different mixes that make £2: far too many to list by hand, and a moment’s work for the row.',
  ],

  figures: [
    {
      figure: 'fewest-coins',
      caption:
        'The row fewest for coins 1, 3 and 4. Amount 6 tries each coin: a 1 leaves 5 (2 + 1 = 3 coins), a 3 leaves 3 (1 + 1 = 2), a 4 leaves 2 (2 + 1 = 3). The 3 wins, and walking back gives 3 + 3, where largest first gave 4 + 1 + 1.',
    },
  ],

  walkthrough: {
    intro: 'The table for coins 1, 3 and 4 and the amount 6, then the walk back that names the coins. It is the same code the demonstration runs.',
    code: {
      javascript: `function fewestCoins(coins, amount) {
  const fewest = [0]
  for (let a = 1; a <= amount; a++) {
    fewest.push(Infinity)
    for (const coin of coins) {
      if (coin <= a && fewest[a - coin] + 1 < fewest[a]) {
        fewest[a] = fewest[a - coin] + 1
      }
    }
  }
  return fewest
}

const coins = [1, 3, 4]
const amount = 6
const fewest = fewestCoins(coins, amount)
if (fewest[amount] === Infinity) {
  console.log(amount + ' cannot be made')
} else {
  console.log('Fewest coins: ' + fewest[amount])
  let left = amount
  while (left > 0) {
    for (const coin of coins) {
      if (coin <= left && fewest[left - coin] === fewest[left] - 1) {
        console.log('Use ' + coin)
        left = left - coin
        break
      }
    }
  }
}
`,
    },
    steps: [
      { lines: [14, 15], text: 'The coins are 1, 3 and 4, and the amount is 6.' },
      { lines: [16], text: 'Fill the row of fewest coins for every amount up to 6.' },
      { lines: [1, 2], text: 'The amount 0 needs 0 coins.' },
      { lines: [3, 4], text: 'Amount 1 starts at Infinity: no way found yet.' },
      { lines: [5, 8], text: 'Try each coin that fits. The 1 leaves 0, which needs 0 coins, so 0 + 1 = 1 beats Infinity. The 3 and the 4 do not fit.' },
      { lines: [3, 10], text: 'Amounts 2 to 6 go the same way, giving 2, 1, 1, 2 and 2, as in the lesson’s table.' },
      { lines: [11], text: 'Give back the whole row: the walk back needs it.' },
      { lines: [17, 18], text: 'fewest[6] is 2, not Infinity, so the message that 6 cannot be made is skipped.' },
      { lines: [19, 20], text: 'Print Fewest coins: 2.' },
      { lines: [21, 22], text: 'Walk back, starting with 6 left to pay.' },
      { lines: [23, 24], text: 'Try the coins in order. The 1 leaves 5, which needs 2 coins, not one fewer. The 3 leaves 3, which needs 1: one fewer.' },
      { lines: [25, 27], text: 'Print Use 3, take 3 off what is left, and stop trying coins for this amount.' },
      { lines: [22, 30], text: 'With 3 left, the 1 leaves 2 (2 coins, not 0), and the 3 leaves 0 (0 coins): print Use 3. Nothing is left, so the walk ends.' },
    ],
    output: ['Fewest coins: 2', 'Use 3', 'Use 3'],
  },

  complexity: {
    time: {
      summary: 'O(A × k) for the amount A and k coin values: every amount from 1 to A tries every coin once. The badge means linear in the amount, for a fixed set of coins.',
      best: 'There is no lucky amount: every amount up to A is filled, trying every coin.',
      average: 'A places, each trying k coins: A × k tries.',
      worst: 'The same A × k tries. The walk back adds at most A × k more.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The outer loop runs once for each amount from 1 to A.',
        'The inner loop tries each of the k coins, with one look-up, an addition and a comparison.',
        'Each step of the walk back pays at least 1, so it takes at most A steps, each trying at most k coins.',
      ],
    },
    space: {
      summary: 'The row keeps one answer for every amount from 0 to A.',
      growth: 'linear',
      why: [
        'fewest holds A + 1 numbers.',
        'The amount a may read any amount down to a minus the biggest coin, so the row cannot be cut to two numbers as in house robber, though it could be cut to the size of the biggest coin.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Right for every set of coins, not only for canonical coin systems.',
      'Says clearly when an amount cannot be made, with Infinity.',
      'One row answers every amount up to A, and the walk back names the coins.',
      'The same row, with adding instead of the smallest, counts the mixes.',
    ],
    cons: [
      'The work grows with the amount itself, so huge amounts need huge tables.',
      'Slower than largest first, which needs one pass over the coins, when the coins are canonical.',
      'Counting mixes and counting orders differ only in the order of two loops, which is easy to get wrong.',
    ],
  },

  mistakes: [
    {
      title: 'Starting every amount at 0',
      text: 'A place that starts at 0 already looks like the best possible answer, so no coin can ever lower it, and every amount says 0 coins. Start at Infinity, "no way found yet", and let the coins bring it down.',
      wrong: {
        javascript: `const coins = [1, 3, 4]
const fewest = [0]
for (let a = 1; a <= 6; a++) {
  fewest.push(0)
  for (const coin of coins) {
    if (coin <= a && fewest[a - coin] + 1 < fewest[a]) {
      fewest[a] = fewest[a - coin] + 1
    }
  }
}
console.log(fewest[6])
`,
      },
      right: {
        javascript: `const coins = [1, 3, 4]
const fewest = [0]
for (let a = 1; a <= 6; a++) {
  fewest.push(Infinity)
  for (const coin of coins) {
    if (coin <= a && fewest[a - coin] + 1 < fewest[a]) {
      fewest[a] = fewest[a - coin] + 1
    }
  }
}
console.log(fewest[6])
`,
      },
    },
    {
      title: 'Counting orders when you want mixes',
      text: 'With the amounts in the outer loop, 1 + 3 and 3 + 1 are counted as two ways. For "how many different mixes", put the coins in the outer loop and the amounts inside.',
    },
    {
      title: 'Returning Infinity where a number is expected',
      text: 'Infinity is the right value inside the table, but many questions ask for -1 when there is no way. Check for Infinity at the end and turn it into whatever the question wants.',
    },
  ],

  applications: [
    {
      title: 'Cash machines',
      text: 'A cash machine that holds only 20s and 50s cannot pay 60 by taking the largest note first, because the 50 leaves 10. Working out the amounts properly finds three 20s, and says honestly when an amount, such as 30, cannot be paid at all.',
    },
    {
      title: 'Old British money',
      text: 'Before 1971, Britain had coins worth 1, 3, 6, 12, 24 and 30 pennies, among others. Largest first pays 48 pennies as 30 + 12 + 6, three coins, but two 24s do it with two. The system was not canonical.',
    },
    {
      title: 'Postage stamps',
      text: 'Making up an exact postage from the stamp values you have is the coin change problem: the fewest stamps for the amount, or the news that it cannot be made exactly.',
    },
  ],

  interview: [
    {
      id: 'coin-change-greedy',
      level: 'beginner',
      type: 'concept',
      question: 'Why can you not always take the largest coin first, and how does dynamic programming fix it?',
      expects:
        'Largest first commits to a coin without seeing what it leaves: with 1, 3 and 4, it pays 6 as 4 + 1 + 1, but 3 + 3 is better. Dynamic programming works out the fewest coins for every smaller amount first, then tries every coin as the last one for each amount and keeps the best, so it never commits early. It is right for every coin set; largest first only for canonical ones.',
      approach: 'Give a counterexample, then explain what the table looks at that largest first ignores.',
      steps: [
        'Coins 1, 3 and 4, amount 6: largest first gives three coins, the best is two.',
        'The table holds the fewest coins for every amount from 0 up.',
        'For each amount it tries every coin as the last one and looks up what is left.',
        'Because every choice is tried with an exact answer for the rest, the smallest is truly the fewest.',
      ],
      why: 'A best mix minus its last coin is a best mix for a smaller amount, so trying every last coin against exact smaller answers cannot miss the best.',
      alternatives: ['A breadth-first search over the amounts still to pay, each coin a link, also finds the fewest coins.'],
      hints: ['Try coins 1, 3 and 4 for 6.', 'What does the table know about smaller amounts that largest first does not?'],
      followUps: ['How would you count the mixes instead?', 'What is the cost in time and memory?'],
    },
    {
      id: 'coin-change-squares',
      level: 'intermediate',
      type: 'coding',
      question: 'Write `fewestSquares(n)`: the fewest square numbers (1, 4, 9, 16, ...) that add up to n. For example 12 = 4 + 4 + 4 needs 3, and 13 = 4 + 9 needs 2.',
      expects:
        'The coin change problem with the squares up to n as coins. A table from 0 to n, each place the smallest of fewest[n − s] + 1 over squares s ≤ n. Every n can be made, since 1 is a square. O(n × √n) time, O(n) memory.',
      approach: 'Notice that the squares are just coins that can be used again and again.',
      steps: [
        'fewest[0] = 0.',
        'For each amount a from 1 to n, start at Infinity and try every square s = k × k with s ≤ a.',
        'fewest[a] is the smallest fewest[a − s] + 1.',
        'Return fewest[n].',
      ],
      code: {
        javascript: `function fewestSquares(n) {
  const fewest = [0]
  for (let a = 1; a <= n; a++) {
    fewest.push(Infinity)
    for (let k = 1; k * k <= a; k++) {
      if (fewest[a - k * k] + 1 < fewest[a]) {
        fewest[a] = fewest[a - k * k] + 1
      }
    }
  }
  return fewest[n]
}

console.log(fewestSquares(12))
console.log(fewestSquares(13))
`,
      },
      why: 'Every way to write a as squares has a last square s, and the rest is a best way for a − s, so trying every square finds the fewest.',
      complexity: { time: 'O(n × √n): about √n squares tried at each amount.', space: 'O(n).' },
      alternatives: ['Largest square first fails: 12 would be 9 + 1 + 1 + 1, four squares.', 'A breadth-first search from n, subtracting squares, also works.'],
      hints: ['What are the coins here?', 'Is taking the largest square first safe? Try 12.'],
      run: {
        kind: 'function',
        functionName: 'fewestSquares',
        starter: {
          javascript: `function fewestSquares(n) {
  // Return the fewest square numbers (1, 4, 9, 16, ...) that add up to n
  return 0
}
`,
        },
        tests: [
          { args: [12], returns: 3 },
          { args: [13], returns: 2 },
          { args: [1], returns: 1 },
          { args: [7], returns: 4 },
          { args: [16], returns: 1 },
          { args: [0], returns: 0 },
        ],
      },
      followUps: ['How would you return the squares themselves?'],
    },
    {
      id: 'coin-change-loops',
      level: 'intermediate',
      type: 'output',
      question: 'Both functions count ways to make 3 from coins of 1 and 2. What does the program print, and why do the answers differ?',
      snippet: {
        javascript: `function coinsOutside(coins, amount) {
  const ways = [1, 0, 0, 0]
  for (const coin of coins) {
    for (let a = coin; a <= amount; a++) {
      ways[a] = ways[a] + ways[a - coin]
    }
  }
  return ways[amount]
}

function amountsOutside(coins, amount) {
  const ways = [1]
  for (let a = 1; a <= amount; a++) {
    let total = 0
    for (const coin of coins) {
      if (coin <= a) {
        total = total + ways[a - coin]
      }
    }
    ways.push(total)
  }
  return ways[amount]
}

console.log(coinsOutside([1, 2], 3))
console.log(amountsOutside([1, 2], 3))
`,
      },
      expects:
        'It prints 2, then 3. With the coins outside, all the 1s are placed before any 2, so each mix is counted once: 1 + 1 + 1 and 1 + 2. With the amounts outside, every last coin is tried at every amount, so 1 + 2 and 2 + 1 are counted separately: three orders.',
      approach: 'Fill both rows by hand for amounts 0 to 3.',
      steps: [
        'Coins outside: after the 1s the row is 1, 1, 1, 1. Then the 2s add: place 2 becomes 1 + 1 = 2, place 3 becomes 1 + 1 = 2.',
        'Amounts outside: 1, 1, then 1 + 1 = 2, then 2 + 1 = 3.',
        'It prints 2, then 3.',
      ],
      why: 'The coins-outside loop builds each mix with its coins in a fixed order, so no mix appears twice; the amounts-outside loop counts sequences, like climbing stairs.',
      alternatives: [],
      hints: ['List the ways to make 3 from 1s and 2s, with and without caring about order.', 'Which loop decides whether 1 + 2 and 2 + 1 are both counted?'],
      followUps: ['Which one answers "how many different handfuls of coins"?'],
    },
  ],

  exercises: [
    {
      id: 'coin-change-fewest',
      title: 'The fewest coins, or -1',
      level: 'intermediate',
      kind: 'function',
      functionName: 'fewestCoins',
      prompt: [
        'Write `fewestCoins(coins, amount)`: the fewest coins that add up to `amount` exactly, using any coin as often as you like, or -1 if no mix of these coins can make it. The amount 0 needs 0 coins.',
        'The starter takes the largest coin first. It is fast, and it is wrong for some coins.',
      ],
      examples: [
        { input: 'fewestCoins([1, 3, 4], 6)', output: '2', note: '3 + 3. The starter gives 3: 4 + 1 + 1.' },
        { input: 'fewestCoins([2], 3)', output: '-1' },
      ],
      constraints: ['From 1 to 10 coin values, each a whole number from 1 to 1,000.', 'The amount is a whole number from 0 to 7,000.'],
      starter: {
        javascript: `function fewestCoins(coins, amount) {
  const sorted = coins.slice().sort((a, b) => b - a)
  let left = amount
  let count = 0
  for (const coin of sorted) {
    while (coin <= left) {
      left = left - coin
      count = count + 1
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
        { args: [[2], 3], returns: -1 },
        { args: [[1], 0], returns: 0 },
        { args: [[5, 10], 3], returns: -1 },
        { args: [[1, 5, 6, 9], 11], returns: 2 },
        { args: [[2, 5, 10, 1], 27], returns: 4 },
        { args: [[186, 419, 83, 408], 6249], returns: 20 },
      ],
      hints: [
        'Work out the fewest coins for every amount from 0 up to the amount you want.',
        'fewest[a] starts at Infinity. For each coin c ≤ a, try fewest[a - c] + 1 and keep the smallest.',
        'At the end, return -1 if fewest[amount] is still Infinity.',
      ],
      solutions: [
        {
          title: 'A table from 0 up',
          code: {
            javascript: `function fewestCoins(coins, amount) {
  const fewest = [0]
  for (let a = 1; a <= amount; a++) {
    fewest.push(Infinity)
    for (const coin of coins) {
      if (coin <= a && fewest[a - coin] + 1 < fewest[a]) {
        fewest[a] = fewest[a - coin] + 1
      }
    }
  }
  if (fewest[amount] === Infinity) {
    return -1
  }
  return fewest[amount]
}
`,
          },
          explanation:
            'Each amount tries every coin as the last one and looks up the fewest coins for what is left, which is already in the row. Amounts that cannot be made stay at Infinity, and Infinity + 1 never wins, so they never spoil an amount that can be made.',
          complexity: { time: 'O(A × k) for the amount A and k coins.', space: 'O(A).' },
        },
        {
          title: 'Top-down, with a memo',
          code: {
            javascript: `function fewestCoins(coins, amount) {
  const memo = new Map()
  function fewest(a) {
    if (a === 0) {
      return 0
    }
    if (memo.has(a)) {
      return memo.get(a)
    }
    let best = Infinity
    for (const coin of coins) {
      if (coin <= a) {
        best = Math.min(best, fewest(a - coin) + 1)
      }
    }
    memo.set(a, best)
    return best
  }
  const answer = fewest(amount)
  if (answer === Infinity) {
    return -1
  }
  return answer
}
`,
          },
          explanation:
            'The same rule as a function that calls itself, with a memo for each amount. It only works out the amounts the big one can reach, but the calls can go as deep as the amount divided by the smallest coin, so with a coin of 1 and a large amount it can overflow the call stack.',
          complexity: { time: 'O(A × k).', space: 'O(A) for the memo and the calls.' },
        },
      ],
    },
    {
      id: 'coin-change-mixes',
      title: 'How many mixes?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countMixes',
      prompt: [
        'Write `countMixes(coins, amount)`: how many different mixes of coins add up to `amount`, using any coin as often as you like. The order does not matter: 1 + 3 and 3 + 1 are the same mix. The amount 0 has exactly one mix: no coins.',
        'The starter counts something slightly different. Find out what, and fix it.',
      ],
      examples: [
        { input: 'countMixes([1, 3, 4], 6)', output: '4', note: '1 × 6, 1 + 1 + 1 + 3, 1 + 1 + 4 and 3 + 3.' },
        { input: 'countMixes([2], 3)', output: '0' },
      ],
      constraints: ['From 1 to 10 different coin values, each a whole number from 1 to 100.', 'The amount is a whole number from 0 to 500.'],
      starter: {
        javascript: `function countMixes(coins, amount) {
  const ways = [1]
  for (let a = 1; a <= amount; a++) {
    let total = 0
    for (const coin of coins) {
      if (coin <= a) {
        total = total + ways[a - coin]
      }
    }
    ways.push(total)
  }
  return ways[amount]
}
`,
      },
      tests: [
        { args: [[1, 3, 4], 6], returns: 4 },
        { args: [[2], 3], returns: 0 },
        { args: [[5], 0], returns: 1 },
        { args: [[1, 2, 5], 5], returns: 4 },
        { args: [[2, 5, 3, 6], 10], returns: 5 },
        { args: [[1], 7], returns: 1 },
      ],
      hints: [
        'The starter counts 1 + 3 and 3 + 1 separately. Which loop makes it do that?',
        'Put the coins in the outer loop: use all the 1s before any 3, all the 3s before any 4.',
        'Start with ways = [1, 0, 0, ...]. For each coin, for a from coin up to amount, add ways[a - coin] to ways[a].',
      ],
      solutions: [
        {
          title: 'Coins in the outer loop',
          code: {
            javascript: `function countMixes(coins, amount) {
  const ways = [1]
  for (let a = 1; a <= amount; a++) {
    ways.push(0)
  }
  for (const coin of coins) {
    for (let a = coin; a <= amount; a++) {
      ways[a] = ways[a] + ways[a - coin]
    }
  }
  return ways[amount]
}
`,
          },
          explanation:
            'After the loop for one coin, ways[a] counts the mixes that use only the coins seen so far. Adding a new coin c, each mix for a either uses no c, already counted, or ends with a c on top of a mix for a − c that may use c again. Since each mix is built with its coins in list order, no mix is counted twice.',
          complexity: { time: 'O(A × k).', space: 'O(A).' },
        },
        {
          title: 'Top-down, by coin and amount',
          code: {
            javascript: `function countMixes(coins, amount) {
  const memo = new Map()
  function ways(a, index) {
    if (a === 0) {
      return 1
    }
    if (index === coins.length) {
      return 0
    }
    const key = a + ',' + index
    if (memo.has(key)) {
      return memo.get(key)
    }
    let total = ways(a, index + 1)
    if (coins[index] <= a) {
      total = total + ways(a - coins[index], index)
    }
    memo.set(key, total)
    return total
  }
  return ways(amount, 0)
}
`,
          },
          explanation:
            'ways(a, index) counts the mixes for a that use only coins from position index on. Either use no more of this coin and move on, or use one and stay on it. Each mix is decided coin by coin, so it is counted once. The key joins both numbers.',
          complexity: { time: 'O(A × k): one working out for each amount and coin.', space: 'O(A × k) for the memo.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'coin-change-dp',
    input: { coins: [1, 3, 4], amount: 6 },
    intro: 'The coins of the greedy lessons, 1, 3 and 4, and the amount 6. Watch each amount try every coin that fits, with arrows from the amounts they leave, then the walk back name two 3s.',
  },

  experiment: {
    visualizer: 'coin-change-dp',
    intro: 'Choose the coins and the amount, and fill the row again. Watch for ∞, the amounts that cannot be made.',
    tasks: [
      'On the example, predict the fewest coins for 5 before the row reaches it, then check.',
      'Press "An amount that cannot be made". Predict which places will hold ∞, then run it.',
      'Press "The largest amount". Predict what largest first would give for 12, and the fewest, then run it.',
      'Press "Nothing to pay". Predict how many places are filled and what is printed, then check.',
    ],
  },

  quiz: [
    {
      id: 'coin-change-quiz-row',
      type: 'output',
      question: 'Coins 1, 5 and 6. What does this print?',
      code: {
        javascript: `const coins = [1, 5, 6]
const fewest = [0]
for (let a = 1; a <= 10; a++) {
  fewest.push(Infinity)
  for (const coin of coins) {
    if (coin <= a && fewest[a - coin] + 1 < fewest[a]) {
      fewest[a] = fewest[a - coin] + 1
    }
  }
}
console.log(fewest.join(' '))
`,
      },
      answer: ['0 1 2 3 4 1 1 2 3 4 2'],
      why: 'Amounts 1 to 4 need that many 1s. 5 and 6 are one coin each. 7 is 6 + 1, 8 is 6 + 1 + 1 and 9 is 6 + 1 + 1 + 1: 2, 3 and 4 coins. 10 is 5 + 5, 2 coins, where largest first would give 6 + 1 + 1 + 1 + 1, five.',
    },
    {
      id: 'coin-change-quiz-infinity',
      type: 'choice',
      question: 'Why does every amount start at Infinity instead of 0?',
      options: [
        { text: 'So that any real way of paying beats it, and amounts that cannot be made stay at "no way found".', correct: true, why: 'The rule keeps the smallest count. Infinity is bigger than every real count, so the first way found replaces it, and Infinity + 1 never wins.' },
        { text: 'Because JavaScript lists cannot hold 0.', why: 'Lists hold 0 happily; fewest[0] is 0. The choice is about the comparison.' },
        { text: 'To make the loop run faster.', why: 'It changes nothing about speed. It changes which answers are possible.' },
        { text: 'It makes no difference; 0 would work as well.', why: 'With 0, no count is ever smaller, so every amount would end at 0 coins.' },
      ],
    },
    {
      id: 'coin-change-quiz-plus-one',
      type: 'blank',
      question: 'Fill in the gap so that each amount counts the coin it hands over. The program should print 2.',
      code: {
        javascript: `const coins = [1, 3, 4]
const fewest = [0]
for (let a = 1; a <= 6; a++) {
  fewest.push(Infinity)
  for (const coin of coins) {
    if (coin <= a && fewest[a - coin] + ___ < fewest[a]) {
      fewest[a] = fewest[a - coin] + 1
    }
  }
}
console.log(fewest[6])
`,
      },
      answers: ['1'],
      prints: ['2'],
      why: 'Paying with a coin c costs one coin plus the fewest for what is left. The comparison must use the same + 1 as the line that writes it.',
    },
    {
      id: 'coin-change-quiz-zero',
      type: 'bug',
      question: 'This should print 2, the fewest coins for 6. It prints 0. Which line is wrong?',
      code: {
        javascript: `const coins = [1, 3, 4]
const fewest = [0]
for (let a = 1; a <= 6; a++) {
  fewest.push(0)
  for (const coin of coins) {
    if (coin <= a && fewest[a - coin] + 1 < fewest[a]) {
      fewest[a] = fewest[a - coin] + 1
    }
  }
}
console.log(fewest[6])
`,
      },
      line: 4,
      fixed: {
        javascript: `const coins = [1, 3, 4]
const fewest = [0]
for (let a = 1; a <= 6; a++) {
  fewest.push(Infinity)
  for (const coin of coins) {
    if (coin <= a && fewest[a - coin] + 1 < fewest[a]) {
      fewest[a] = fewest[a - coin] + 1
    }
  }
}
console.log(fewest[6])
`,
      },
      fixedPrints: ['2'],
      why: 'A place that starts at 0 is already smaller than any count a coin could give, so nothing ever replaces it. Starting at Infinity, "no way found yet", lets the first real way win.',
    },
    {
      id: 'coin-change-quiz-walk',
      type: 'order',
      question: 'fewest for coins 1, 3 and 4 is 0, 1, 2, 1, 1, 2, 2. Put the walk back from 6 in order.',
      steps: [
        'fewest[6] is 2: print it.',
        'At 6, the 1 leaves 5, which needs 2: not one fewer.',
        'At 6, the 3 leaves 3, which needs 1: use a 3.',
        'At 3, the 3 leaves 0, which needs 0: use a 3.',
        'Nothing is left to pay: the coins are 3 and 3.',
      ],
      why: 'The total is printed first, then each step of the walk tries the coins in order until one leaves an amount needing exactly one coin fewer.',
    },
    {
      id: 'coin-change-quiz-mixes',
      type: 'choice',
      question: 'Coins of 1 and 2, amount 3. How many different mixes are there, if the order does not matter?',
      options: [
        { text: '2', correct: true, why: '1 + 1 + 1, and one 1 with one 2. Which coin comes first does not make a new mix.' },
        { text: '3', why: 'That counts 1 + 2 and 2 + 1 separately: orders, as in climbing stairs, not mixes.' },
        { text: '1', why: 'The three 1s are one mix, but a 1 and a 2 is another.' },
        { text: '4', why: 'There are only two kinds of handful: three 1s, or a 1 and a 2.' },
      ],
    },
  ],

  takeaways: [
    'The coin change problem asks for the fewest coins that make an amount exactly, with each coin usable again and again.',
    'fewest[a] is the smallest fewest[a − c] + 1 over the coins c that fit, with fewest[0] = 0.',
    'Amounts that cannot be made stay at Infinity; check for it at the end.',
    'Walking back from the amount, taking a coin that leaves one coin fewer each time, names the coins.',
    'Counting mixes adds instead, with the coins in the outer loop; the amounts outside would count orders.',
  ],

  related: [
    { lesson: 'when-greedy-fails', why: 'Where largest first lost on the same coins.' },
    { lesson: 'climbing-stairs', why: 'Counting orders, the other way round of the counting loops.' },
    { lesson: 'house-robber', why: 'A row of best answers that needs only two numbers.' },
    { lesson: 'knapsack', why: 'Choosing items for the best value when each can be used only once.' },
  ],
}
