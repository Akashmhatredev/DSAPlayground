// Lesson 6 of "Dynamic programming". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'knapsack',
  module: 'dynamic-programming',
  title: 'The knapsack: the best value that fits',
  summary:
    'The 0/1 knapsack asks which items to pack so that they fit and are worth the most; a table of items considered by room left answers it in O(n × C) instead of trying all 2ⁿ sets.',

  terms: [
    {
      term: 'knapsack problem',
      meaning: 'Choosing which items to put in a bag that holds a limited weight, so that the items packed are worth as much as possible.',
    },
    {
      term: '0/1 knapsack',
      meaning: 'The knapsack problem in which each item is either packed whole, once, or left out: 1 for in the bag, 0 for out. Nothing can be cut, and nothing can be packed twice.',
    },
  ],

  intro: [
    'You are packing for a hike. Your bag can carry 5 kilograms, and on the floor are three things you would like to take, each with a weight and a value to you. They will not all fit. Which ones should go in, so that what you carry is worth the most?',
    'This is the **knapsack problem**, named after an old word for a bag carried on your back. It is the classic table with two sizes: which items you have thought about so far, and how much room is left. This lesson fills that table row by row, then reads the chosen items back out of it.',
  ],

  why: [
    'The same puzzle turns up wherever a limit must be shared out: weight in a bag, money in a budget, minutes in a day, space on a disk. Every item uses up some of the limit and brings in some value.',
    'Trying every set of items is sure but slow: n items make 2ⁿ sets, about a million for 20 items and a billion for 30. Packing the best value for its weight first is quick, but it can be wrong. Dynamic programming gives the true best, quickly, as long as the limit is a modest whole number.',
  ],

  analogy: [
    'Picture yourself packing in front of a whiteboard. Down the side you write the items, one per row. Across the top you write every amount of room, from 0 to 5. In each square you will write one answer: the best value you can carry using only the items down to that row, with only that much room.',
    'To fill a square you never start from scratch. You read two answers already written in the row above: the best without this item, and the best with the room that would be left after packing it. Nothing is ever worked out twice, and when the board is full, the bottom right square answers your real question.',
  ],

  beginner: [
    'Each item has a weight and a value, and the bag holds at most a certain weight, its capacity. In the **0/1 knapsack** each item is packed whole, once, or left out: 1 or 0.',
    'The worked example has three items, each written as [weight, value]: item 1 is [2, 3], item 2 is [3, 4] and item 3 is [4, 5]. The capacity is 5. Items 1 and 2 weigh 5 and are worth 7. Every other pair is too heavy, and no single item is worth more than 5, so the best is 7.',
    '**The slow way.** Look at the last item. Either it stays out, and the answer is the best from the other items with the same room; or, if it fits, it goes in, and the answer is its value plus the best from the other items with the room left. Keep the larger.',
    {
      type: 'code',
      code: {
        javascript: `const items = [[2, 3], [3, 4], [4, 5]]
let calls = 0

function best(n, room) {
  calls = calls + 1
  if (n === 0) {
    return 0
  }
  const [weight, value] = items[n - 1]
  let most = best(n - 1, room)
  if (weight <= room) {
    most = Math.max(most, value + best(n - 1, room - weight))
  }
  return most
}

console.log(best(3, 5) + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 7 after 11 calls.',
    },
    '`best(n, room)` is the best from the first n items with this much room; n = 0 is the base case. Each call can make two more, so the calls branch like a tree, and with many items some repeat, because different choices can leave the same room.',
    '**Writing the answers down.** Memoization keeps each answer in a Map, under a key made from both numbers, such as `"2,5"`, and looks there first.',
    {
      type: 'code',
      code: {
        javascript: `const items = [[2, 3], [3, 4], [4, 5]]
const memo = new Map()
let calls = 0

function best(n, room) {
  calls = calls + 1
  const key = n + ',' + room
  if (memo.has(key)) {
    return memo.get(key)
  }
  let most = 0
  if (n > 0) {
    const [weight, value] = items[n - 1]
    most = best(n - 1, room)
    if (weight <= room) {
      most = Math.max(most, value + best(n - 1, room - weight))
    }
  }
  memo.set(key, most)
  return most
}

console.log(best(3, 5) + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 7 after 11 calls.',
    },
    'Still 11 calls: in this small example no question is asked twice, so the memo saves nothing. It pays off with more items, as the precise version shows.',
    '**The table.** Tabulation works out the same answers bottom-up, with no calls. The table `best` has a row for each number of items considered, 0 to 3, and a column for each room, 0 to 5. Row 0 is all 0s: no items, no value. Every other place is the larger of two places in the row above:',
    {
      type: 'list',
      items: [
        'Leave the item out: the place directly above, with the same room.',
        'Put it in, if it fits: its value plus the place above that is as many columns to the left as the item weighs.',
      ],
    },
    {
      type: 'table',
      caption: 'The table for items [2, 3], [3, 4] and [4, 5]',
      head: ['Items considered', 'Room 0', 'Room 1', 'Room 2', 'Room 3', 'Room 4', 'Room 5'],
      rows: [
        ['None', '0', '0', '0', '0', '0', '0'],
        ['Item 1', '0', '0', '3', '3', '3', '3'],
        ['Items 1 and 2', '0', '0', '3', '4', '4', '7'],
        ['Items 1 to 3', '0', '0', '3', '4', '5', '7'],
      ],
    },
    'In row 2 at room 5, leaving item 2 out keeps 3; putting it in gives 4 plus the place above at room 5 − 3 = 2, which holds 3: 7. The bottom right place, 7, is the answer. The table has 4 × 6 = 24 places, each filled once: more than the 11 calls, because it also fills places nobody asked about.',
    '**Walking back.** The table holds values, not items, but you can read the items back. From the bottom right, go up one row at a time. If a place equals the one above it, that row’s item was not needed. If it is larger, the item went in: name it and take its weight off the room. Here item 3 stays out (7, the same as above), item 2 is in (7, more than 3, leaving room 2), and item 1 is in (3, more than 0).',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the whiteboard',
      text: 'Each square is an answer written down once. A new square only reads the row above it, so both squares it needs are already on the board when you come to write it.',
    },
  ],

  technical: [
    'Number the items 1 to n and call the capacity C. Then best[0][c] = 0, and for item i, weighing w and worth v, best[i][c] = best[i − 1][c] when w > c, and otherwise max(best[i − 1][c], v + best[i − 1][c − w]). The answer is best[n][C]. It is right because of optimal substructure: a best set that holds item i is item i plus a best set for (i − 1, c − w). Weights must be whole numbers, because they are used as column numbers.',
    'Reading the row above is what makes it 0/1: row i − 1 has not considered item i, so it is counted at most once. Reading best[i][c − w] from its own row would let the item go in again and again, which is the unbounded knapsack, a cousin of the coin change problem. The space optimisation of house robber works here too: one row of C + 1 numbers, whatever the number of items, if each item updates it from room C downwards, for the same reason. One row gives the value; naming the items needs every row.',
    'The table has (n + 1) × (C + 1) places, so time and memory are O(n × C). But C is a number, not a count of things: a capacity of 1,000,000 needs a million columns even for three items, and each extra digit makes the table about ten times wider. When the numbers are huge, no method is known that is fast for every input.',
    'Here are the slow way and the memo version on 20 items, with weights 1, 2 and 3 over and over, values 2 to 21, and room 10. Their table would have 21 × 11 = 231 places.',
    {
      type: 'code',
      code: {
        javascript: `const items = []
for (let i = 0; i < 20; i++) {
  items.push([1 + (i % 3), 2 + i])
}
let slowCalls = 0
let memoCalls = 0
const memo = new Map()

function slow(n, room) {
  slowCalls = slowCalls + 1
  if (n === 0) {
    return 0
  }
  const [weight, value] = items[n - 1]
  let most = slow(n - 1, room)
  if (weight <= room) {
    most = Math.max(most, value + slow(n - 1, room - weight))
  }
  return most
}

function remembered(n, room) {
  memoCalls = memoCalls + 1
  const key = n + ',' + room
  if (memo.has(key)) {
    return memo.get(key)
  }
  let most = 0
  if (n > 0) {
    const [weight, value] = items[n - 1]
    most = remembered(n - 1, room)
    if (weight <= room) {
      most = Math.max(most, value + remembered(n - 1, room - weight))
    }
  }
  memo.set(key, most)
  return most
}

console.log('slow: ' + slow(20, 10) + ' after ' + slowCalls + ' calls')
console.log('memo: ' + remembered(20, 10) + ' after ' + memoCalls + ' calls')
`,
      },
      caption: 'Prints slow: 116 after 92346 calls, then memo: 116 after 346 calls.',
    },
    'The memo works out each place at most once, and only the places it needs; its other calls are answered from the Map. The table fills all 231 places with plain loops. Trying every set would look at 2²⁰, over a million sets.',
    'If items could be cut, like sugar, packing the best value per weight first would be right. With whole items it can leave room that nothing else fits, as the first mistake shows.',
  ],

  figures: [
    {
      figure: 'knapsack-table',
      caption:
        'The table for items [2, 3], [3, 4] and [4, 5], at the place for items 1 and 2 with room 5. It reads the place above, 3 (item 2 left out), and the place above 3 columns to the left, 3 + 4 = 7 (item 2 put in), and keeps 7.',
    },
  ],

  walkthrough: {
    intro: 'The table for the worked example, then the walk back up it to name the items. Watch the two places each new place reads, and how the room shrinks on the way back.',
    code: {
      javascript: `function knapsack(items, capacity) {
  const best = []
  for (let i = 0; i <= items.length; i++) {
    best.push([])
    for (let c = 0; c <= capacity; c++) {
      if (i === 0) {
        best[i].push(0)
      } else {
        const [weight, value] = items[i - 1]
        let most = best[i - 1][c]
        if (weight <= c) {
          most = Math.max(most, best[i - 1][c - weight] + value)
        }
        best[i].push(most)
      }
    }
  }
  return best
}

const items = [[2, 3], [3, 4], [4, 5]]
const capacity = 5
const best = knapsack(items, capacity)
console.log('Best value: ' + best[items.length][capacity])
let c = capacity
for (let i = items.length; i >= 1; i--) {
  if (best[i][c] !== best[i - 1][c]) {
    console.log('Take item ' + i)
    c = c - items[i - 1][0]
  }
}
`,
    },
    steps: [
      { lines: [21, 23], text: 'The three items, each [weight, value], a bag with room 5, and a call that builds the whole table.' },
      { lines: [1, 4], text: 'best starts empty. There is one row for each number of items considered, i from 0 to 3.' },
      { lines: [5, 7], text: 'Row 0 is for no items: for every room c from 0 to 5, the best value is 0.' },
      { lines: [8, 10], text: 'From row 1 on, take the weight and value of item i, at index i − 1, and start from leaving it out: the place directly above.' },
      { lines: [11, 13], text: 'If the item fits in room c, try putting it in: the place above at room c − weight, plus its value. In row 2 at room 5 that is 3 + 4 = 7, against 3.' },
      { lines: [14, 18], text: 'Write the larger into the row. After 24 places the table is full and is handed back.' },
      { lines: [24], text: 'The bottom right place is the answer: Best value: 7.' },
      { lines: [25, 26], text: 'Walk back from room 5, from the last row upwards.' },
      { lines: [27], text: 'Row 3 at room 5 holds 7, the same as above: item 3 was not needed, and the room stays 5.' },
      { lines: [27, 29], text: 'Row 2 holds 7, more than the 3 above it: print Take item 2, and take its weight 3 off the room, leaving 2.' },
      { lines: [27, 29], text: 'Row 1 at room 2 holds 3, more than 0: print Take item 1. The room is 0 and the loop ends.' },
    ],
    output: ['Best value: 7', 'Take item 2', 'Take item 1'],
  },

  complexity: {
    time: {
      summary: 'O(n × C) for n items and a capacity of C: every place filled once from at most two others. C is a number, not a count, so no single growth rate fits.',
      best: 'There is no lucky input: whatever the items, all (n + 1) × (C + 1) places are filled.',
      average: 'Every place is filled once, from one or two places in the row above.',
      worst: 'The same (n + 1) × (C + 1) steps, against O(n × 2ⁿ) for trying every set.',
      why: [
        'There are n + 1 rows and C + 1 columns, and each place is a comparison and an addition. Walking back adds one step per row.',
        'With C fixed, twice the items is twice the work. But each extra digit in C makes the table about ten times wider.',
      ],
    },
    space: {
      summary: 'O(n × C) for the whole table. The badge means quadratic when the items and the capacity grow together.',
      growth: 'quadratic',
      why: ['The walk back needs every row, so the table keeps every place.', 'For the value alone, one row of C + 1 numbers, filled from right to left for each item, is enough: O(C).'],
    },
  },

  prosCons: {
    pros: [
      'Gives the true best value, where packing the best value per weight first can be wrong.',
      'O(n × C) steps instead of the 2ⁿ sets of trying everything.',
      'The same table also names the items, by walking back.',
    ],
    cons: [
      'The cost grows with the capacity as a number, so a huge capacity makes a huge table.',
      'Weights must be whole numbers, because they are used as column numbers.',
      'Naming the items needs the whole table in memory.',
    ],
  },

  mistakes: [
    {
      title: 'Packing the best value per weight first',
      text: 'This greedy choice works when items can be cut, not when each is all or nothing. Here it packs [1, 6] and [2, 10], worth 16, and then [3, 12] no longer fits. Packing [2, 10] and [3, 12] is worth 22.',
      wrong: {
        javascript: `const items = [[1, 6], [2, 10], [3, 12]]
const sorted = items.slice().sort((a, b) => b[1] / b[0] - a[1] / a[0])
let room = 5
let total = 0
for (const [weight, value] of sorted) {
  if (weight <= room) {
    room = room - weight
    total = total + value
  }
}
console.log(total)
`,
      },
      right: {
        javascript: `const items = [[1, 6], [2, 10], [3, 12]]
const capacity = 5
let best = [0, 0, 0, 0, 0, 0]
for (const [weight, value] of items) {
  const next = best.slice()
  for (let c = weight; c <= capacity; c++) {
    next[c] = Math.max(best[c], best[c - weight] + value)
  }
  best = next
}
console.log(best[capacity])
`,
      },
    },
    {
      title: 'Filling one row from left to right',
      text: 'With a single row, going up through the rooms reads places this same item has just changed, so it is packed again and again: one item [2, 3] with room 4 gives 6. Go down from the capacity instead.',
      wrong: {
        javascript: `const best = [0, 0, 0, 0, 0]
for (let c = 2; c <= 4; c++) {
  best[c] = Math.max(best[c], best[c - 2] + 3)
}
console.log(best[4])
`,
      },
      right: {
        javascript: `const best = [0, 0, 0, 0, 0]
for (let c = 4; c >= 2; c--) {
  best[c] = Math.max(best[c], best[c - 2] + 3)
}
console.log(best[4])
`,
      },
    },
    {
      title: 'Walking back without taking away the weight',
      text: 'Once the walk back names an item, the earlier items only had the room left over. Staying in the same column compares the wrong places and names items that are not in the bag. Take the item’s weight off c before going up.',
    },
  ],

  applications: [
    {
      title: 'Choosing what to fund',
      text: 'A budget is a capacity, and each project has a cost and an expected benefit. Picking the projects worth the most without going over the budget is a knapsack problem.',
    },
    {
      title: 'Filling a fixed space',
      text: 'Files on a drive of fixed size, cargo in a lorry with a weight limit, adverts in a break of fixed length: each is choosing whole items to fit a limit, worth as much as possible.',
    },
    {
      title: 'Hidden knapsacks',
      text: 'Splitting numbers into two groups with equal totals, or reaching a target sum with some of them, uses the same table with true and false in its places.',
    },
  ],

  interview: [
    {
      id: 'knapsack-greedy',
      level: 'beginner',
      type: 'concept',
      question: 'Why does packing the best value per weight first not solve the 0/1 knapsack? What does?',
      expects:
        'A counterexample, then the table: greedy can waste room, and best[i][c], the larger of leaving item i out or putting it in, gives the true best in O(n × C).',
      approach: 'Try the greedy rule on a small example where the leftover room matters, then give the formula for the table.',
      steps: [
        'Greedy takes [1, 6] and [2, 10], using 3 of the 5. [3, 12] no longer fits: 16.',
        'Packing [2, 10] and [3, 12] fills all 5 and is worth 22.',
        'best[i][c] = max(best[i − 1][c], v + best[i − 1][c − w] when item i fits). The answer is best[n][C].',
      ],
      why: 'With whole items the best set depends on how the weights add up together, which the table checks for every room.',
      alternatives: ['Try every set: O(n × 2ⁿ), fine for about 20 items.'],
      hints: ['Make the greedy choice leave some room empty.', 'What does the table remember for each item and each room?'],
      followUps: ['What changes if each item may be packed any number of times?', 'Why is O(n × C) slow when C is a billion?'],
    },
    {
      id: 'knapsack-one-row',
      level: 'intermediate',
      type: 'coding',
      question:
        'Return the best value for a list of items [weight, value] and a capacity, using only one row of memory. Write it as a function `bestValue(items, capacity)`.',
      expects: 'One row of C + 1 zeros, updated for each item from room C down to its weight. O(n × C) time, O(C) memory, and a reason for going downwards.',
      approach: 'Start from the two-row formula and notice that each place only reads places to its left in the row before.',
      steps: [
        'best is C + 1 zeros: the row for no items.',
        'For each item, update best from c = C down to c = w.',
        'Going down, best[c − w] has not been changed for this item yet, so it still belongs to the row before.',
      ],
      code: {
        javascript: `function bestValue(items, capacity) {
  const best = []
  for (let c = 0; c <= capacity; c++) {
    best.push(0)
  }
  for (const [weight, value] of items) {
    for (let c = capacity; c >= weight; c--) {
      best[c] = Math.max(best[c], best[c - weight] + value)
    }
  }
  return best[capacity]
}

console.log(bestValue([[2, 3], [3, 4], [4, 5]], 5))
`,
      },
      why: 'Each place reads only places at or to its left in the row before. Overwriting from the right keeps those unchanged until they have been read.',
      complexity: { time: 'O(n × C).', space: 'O(C): one row.' },
      alternatives: ['Keep two rows and swap them after each item; then the direction of the loop does not matter.'],
      hints: ['Which places does best[c] read?', 'Going up, has best[c − w] already been changed by this item?'],
      run: {
        kind: 'function',
        functionName: 'bestValue',
        starter: {
          javascript: `function bestValue(items, capacity) {
  // Return the most value that fits in the capacity, each item [weight, value] packed at most once
  return 0
}
`,
        },
        tests: [
          { args: [[[2, 3], [3, 4], [4, 5]], 5], returns: 7 },
          { args: [[], 10], returns: 0 },
          { args: [[[6, 10]], 5], returns: 0 },
          { args: [[[1, 6], [2, 10], [3, 12]], 5], returns: 22 },
          { args: [[[1, 2]], 3], returns: 2 },
          { args: [[[3, 5], [3, 5]], 6], returns: 10 },
        ],
      },
      followUps: ['How would you also name the items?'],
    },
    {
      id: 'knapsack-row',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `const items = [[1, 2], [2, 3]]
let row = [0, 0, 0, 0]
for (const [weight, value] of items) {
  const next = row.slice()
  for (let c = weight; c <= 3; c++) {
    next[c] = Math.max(row[c], row[c - weight] + value)
  }
  row = next
  console.log(row.join(' '))
}
`,
      },
      expects: '0 2 2 2, then 0 2 3 5: room 3 of the second row packs both items.',
      approach: 'Fill the row for the first item, then each place of the second row from the two places it reads in the first.',
      steps: ['After [1, 2]: rooms 1 to 3 hold 2.', 'After [2, 3]: room 1 keeps 2, room 2 is max(2, 0 + 3) = 3, room 3 is max(2, 2 + 3) = 5.'],
      why: 'next is a copy, so every place read comes from the previous row, and each item is counted at most once.',
      alternatives: [],
      hints: ['Each item prints one row. What is the row after the first item alone?', 'Which places does room 3 read in the second row?'],
      followUps: ['What would it print with the loop going up and no copy?'],
    },
  ],

  exercises: [
    {
      id: 'knapsack-best-value',
      title: 'The best value that fits',
      level: 'intermediate',
      kind: 'function',
      functionName: 'bestValue',
      prompt: [
        'Write `bestValue(items, capacity)`. `items` is a list of [weight, value] pairs, each packed once or not at all. Return the largest total value whose total weight is no more than `capacity`; 0 if nothing fits.',
      ],
      examples: [
        { input: 'bestValue([[2, 3], [3, 4], [4, 5]], 5)', output: '7' },
        { input: 'bestValue([[1, 6], [2, 10], [3, 12]], 5)', output: '22', note: 'The best value per weight would give only 16.' },
      ],
      constraints: ['Up to 20 items; weights and values are whole numbers from 1 to 50.', 'The capacity is a whole number from 0 to 50.'],
      starter: {
        javascript: `function bestValue(items, capacity) {
  // Your code here
  return 0
}
`,
      },
      tests: [
        { args: [[[2, 3], [3, 4], [4, 5]], 5], returns: 7 },
        { args: [[[1, 6], [2, 10], [3, 12]], 5], returns: 22 },
        { args: [[], 10], returns: 0 },
        { args: [[[8, 9], [7, 20]], 6], returns: 0 },
        { args: [[[3, 7], [3, 7], [3, 7]], 6], returns: 14 },
        { args: [[[1, 1], [3, 4], [4, 5], [5, 7]], 6], returns: 8 },
      ],
      hints: [
        'Look at the last item: it stays out, or, if it fits, it goes in and the room shrinks by its weight.',
        'best(n, room) uses the first n items; best(0, room) is 0. Keep the larger of the two choices.',
        'For speed, fill best[i][c] row by row: best[i − 1][c], or value + best[i − 1][c − weight] when the item fits.',
      ],
      solutions: [
        {
          title: 'The table',
          code: {
            javascript: `function bestValue(items, capacity) {
  const best = []
  for (let i = 0; i <= items.length; i++) {
    best.push([])
    for (let c = 0; c <= capacity; c++) {
      if (i === 0) {
        best[i].push(0)
      } else {
        const [weight, value] = items[i - 1]
        let most = best[i - 1][c]
        if (weight <= c) {
          most = Math.max(most, best[i - 1][c - weight] + value)
        }
        best[i].push(most)
      }
    }
  }
  return best[items.length][capacity]
}
`,
          },
          explanation:
            'Each place keeps the larger of leaving the item out and, when it fits, putting it in. Equal items are separate rows, so three [3, 7] items with room 6 give 14, two of them.',
          complexity: { time: 'O(n × C).', space: 'O(n × C) for the table.' },
        },
        {
          title: 'The slow way: leave it or take it',
          code: {
            javascript: `function bestValue(items, capacity) {
  function best(n, room) {
    if (n === 0) {
      return 0
    }
    const [weight, value] = items[n - 1]
    let most = best(n - 1, room)
    if (weight <= room) {
      most = Math.max(most, value + best(n - 1, room - weight))
    }
    return most
  }
  return best(items.length, capacity)
}
`,
          },
          explanation: 'Every item is left out or put in, so the calls try every set that fits. Correct, and fine for a handful of items, but the calls double with each item that fits.',
          complexity: { time: 'O(2ⁿ) calls in the worst case.', space: 'O(n) for the calls waiting on the call stack.' },
        },
      ],
    },
    {
      id: 'knapsack-which-items',
      title: 'Name the items',
      level: 'advanced',
      kind: 'function',
      functionName: 'whichItems',
      prompt: [
        'Write `whichItems(items, capacity)`. Return a list of two things: the best value, and the numbers of the items packed, counting from 1, smallest first. Every test has exactly one best set. With nothing packed, return `[0, []]`.',
      ],
      examples: [
        { input: 'whichItems([[2, 3], [3, 4], [4, 5]], 5)', output: '[7, [1, 2]]' },
        { input: 'whichItems([[8, 9], [7, 20]], 6)', output: '[0, []]', note: 'Nothing fits.' },
      ],
      constraints: ['Up to 10 items; weights and values are whole numbers from 1 to 30.', 'The capacity is a whole number from 0 to 30.'],
      starter: {
        javascript: `function whichItems(items, capacity) {
  // Build the table, then walk back from the bottom right.
  return [0, []]
}
`,
      },
      tests: [
        { args: [[[2, 3], [3, 4], [4, 5]], 5], returns: [7, [1, 2]] },
        { args: [[[1, 6], [2, 10], [3, 12]], 5], returns: [22, [2, 3]] },
        { args: [[[3, 4], [2, 3], [1, 5]], 3], returns: [8, [2, 3]] },
        { args: [[[3, 7]], 4], returns: [7, [1]] },
        { args: [[[8, 9], [7, 20]], 6], returns: [0, []] },
        { args: [[], 5], returns: [0, []] },
      ],
      hints: [
        'First build the full table best[i][c], as in the lesson.',
        'Walk back from row n at the full capacity. Where best[i][c] differs from best[i − 1][c], item i went in.',
        'Take each named item’s weight off c, and turn the list round at the end.',
      ],
      solutions: [
        {
          title: 'The table, then the walk back',
          code: {
            javascript: `function whichItems(items, capacity) {
  const best = []
  for (let i = 0; i <= items.length; i++) {
    best.push([])
    for (let c = 0; c <= capacity; c++) {
      if (i === 0) {
        best[i].push(0)
      } else {
        const [weight, value] = items[i - 1]
        let most = best[i - 1][c]
        if (weight <= c) {
          most = Math.max(most, best[i - 1][c - weight] + value)
        }
        best[i].push(most)
      }
    }
  }
  const taken = []
  let c = capacity
  for (let i = items.length; i >= 1; i--) {
    if (best[i][c] !== best[i - 1][c]) {
      taken.push(i)
      c = c - items[i - 1][0]
    }
  }
  return [best[items.length][capacity], taken.reverse()]
}
`,
          },
          explanation: 'A place larger than the one above it needs its row’s item, so the item is named and its weight taken off the room. The items are found last first, so the list is turned round at the end.',
          complexity: { time: 'O(n × C), plus n steps back.', space: 'O(n × C) for the table.' },
        },
        {
          title: 'Try every set with a bitmask',
          code: {
            javascript: `function whichItems(items, capacity) {
  let bestTotal = 0
  let bestSet = []
  for (let mask = 0; mask < (1 << items.length); mask++) {
    let weight = 0
    let total = 0
    const set = []
    for (let i = 0; i < items.length; i++) {
      if ((mask & (1 << i)) !== 0) {
        weight = weight + items[i][0]
        total = total + items[i][1]
        set.push(i + 1)
      }
    }
    if (weight <= capacity && total > bestTotal) {
      bestTotal = total
      bestSet = set
    }
  }
  return [bestTotal, bestSet]
}
`,
          },
          explanation: 'Each number from 0 to 2ⁿ − 1 is a bitmask saying which items are in the set. Keep the most valuable set that fits. Simple and sure, but the sets double with every item.',
          complexity: { time: 'O(n × 2ⁿ).', space: 'O(n) for one set at a time.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'knapsack',
    input: {
      items: [
        [2, 3],
        [3, 4],
        [4, 5],
      ],
      capacity: 5,
    },
    intro: 'The lesson’s three items and a bag with room 5. Watch each new place read the place above it and, when the item fits, the place above and to the left by its weight. Then follow the walk back up the table that names the items.',
  },

  experiment: {
    visualizer: 'knapsack',
    intro: 'Change the items and the room, and fill the table again. Before each run, predict the best value and the items the walk back will name.',
    tasks: [
      'Press "The most valuable item is not best". Predict what packing the best value per weight first gives, and what the table gives, then check.',
      'Change the capacity of the example from 5 to 6. Predict the best value and the items before you run it.',
      'Press "Nothing fits". Predict every value in the table and what the walk back prints.',
    ],
  },

  quiz: [
    {
      id: 'knapsack-quiz-reads',
      type: 'choice',
      question: 'Item 2 weighs 3. Which places does best[2][5] read?',
      options: [
        { text: 'best[1][5] and best[1][2].', correct: true, why: 'best[1][5] is item 2 left out, with the same room; best[1][5 − 3] is the room left if item 2 goes in.' },
        { text: 'best[1][5] and best[2][2].', why: 'best[2][2] is in the same row, where item 2 has already been considered, so it could be packed twice.' },
        { text: 'best[1][4] and best[1][3].', why: 'Those are just the neighbouring rooms. The place to the left is chosen by the weight, 3.' },
        { text: 'Only best[1][5].', why: 'That is leaving item 2 out. It fits in room 5, so putting it in must be tried too.' },
      ],
    },
    {
      id: 'knapsack-quiz-rows',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const items = [[2, 5], [1, 3]]
let row = [0, 0, 0, 0]
for (const [weight, value] of items) {
  const next = row.slice()
  for (let c = weight; c <= 3; c++) {
    next[c] = Math.max(row[c], row[c - weight] + value)
  }
  row = next
  console.log(row.join(' '))
}
`,
      },
      answer: ['0 0 5 5', '0 3 5 8'],
      why: 'The first item [2, 5] fits from room 2, so the row is 0 0 5 5. For [1, 3]: room 1 is 3, room 2 is max(5, 0 + 3) = 5, room 3 is max(5, 5 + 3) = 8, both items.',
    },
    {
      id: 'knapsack-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap so that putting the item in reads the right place, and the program prints 7.',
      code: {
        javascript: `const items = [[2, 3], [3, 4], [4, 5]]
const best = [[0, 0, 0, 0, 0, 0]]
for (let i = 1; i <= items.length; i++) {
  const [weight, value] = items[i - 1]
  best.push([])
  for (let c = 0; c <= 5; c++) {
    let most = best[i - 1][c]
    if (weight <= c) {
      most = Math.max(most, best[i - 1][___] + value)
    }
    best[i].push(most)
  }
}
console.log(best[3][5])
`,
      },
      answers: ['c - weight', 'c-weight'],
      prints: ['7'],
      why: 'Putting the item in uses up its weight, so the rest must come from the room left over, c − weight, in the row before the item.',
    },
    {
      id: 'knapsack-quiz-twice',
      type: 'bug',
      question: 'There is one item, [2, 3], and room 4, so this should print 3. It prints 6. Which line is wrong?',
      code: {
        javascript: `const items = [[2, 3]]
const best = [0, 0, 0, 0, 0]
for (const [weight, value] of items) {
  for (let c = weight; c <= 4; c++) {
    best[c] = Math.max(best[c], best[c - weight] + value)
  }
}
console.log(best[4])
`,
      },
      line: 4,
      fixed: {
        javascript: `const items = [[2, 3]]
const best = [0, 0, 0, 0, 0]
for (const [weight, value] of items) {
  for (let c = 4; c >= weight; c--) {
    best[c] = Math.max(best[c], best[c - weight] + value)
  }
}
console.log(best[4])
`,
      },
      fixedPrints: ['3'],
      why: 'Going up, room 4 reads room 2, which this same item has just set to 3, so the item is packed a second time. Going down, every place read still holds the value from before the item.',
    },
    {
      id: 'knapsack-quiz-walk',
      type: 'order',
      question: 'The table is full. Put the steps of naming the items in order.',
      steps: [
        'Start at the last row, in the column of the full capacity.',
        'Compare the place with the place directly above it.',
        'If it is larger, name this row’s item and take its weight off the room.',
        'Go up one row, and repeat until row 0.',
        'Turn the list of named items round.',
      ],
      why: 'The walk starts where the answer is, compares before deciding, shrinks the room only after naming an item, and reverses the list at the end because the items were found last first.',
    },
    {
      id: 'knapsack-quiz-capacity',
      type: 'choice',
      question: 'Three items, and a capacity of 1,000,000,000. Why is the table a poor choice here?',
      options: [
        { text: 'It needs a billion columns: its cost grows with the capacity as a number.', correct: true, why: 'There is a column for every room from 0 to C. Three items is a tiny input, but C is huge.' },
        { text: 'The table only works for up to 50 items.', why: 'The number of items is not the problem here: there are only three.' },
        { text: 'The answer would be wrong, and greedy is needed for big numbers.', why: 'The table is never wrong, just far too big. With three items, trying all 8 sets is the quick way.' },
      ],
    },
  ],

  takeaways: [
    'The knapsack problem packs items with weights and values to fit a capacity with the most value; in the 0/1 knapsack each goes in once or not at all.',
    'best[i][c] is the larger of best[i − 1][c] and value + best[i − 1][c − weight] when item i fits.',
    'Walking back names the items: where a place is larger than the one above it, that row’s item went in.',
    'It costs O(n × C), against O(n × 2ⁿ) for trying every set, but a huge capacity makes a huge table.',
    'Packing the best value per weight first is right only when items can be cut.',
  ],

  related: [
    { lesson: 'coin-change', why: 'A table over amounts where each coin can be used again and again: the unbounded cousin of this lesson.' },
    { lesson: 'subsets', why: 'Every set of items, tried one by one: the slow way the table replaces.' },
    { lesson: 'when-greedy-fails', why: 'More examples where the best-looking choice is not the best.' },
    { lesson: 'longest-common-subsequence', why: 'The next table with two sizes, built from two words.' },
  ],
}
