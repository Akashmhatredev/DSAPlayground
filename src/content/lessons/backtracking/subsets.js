// Lesson 2 of "Backtracking". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'subsets',
  module: 'backtracking',
  title: 'Subsets: take it or leave it',
  summary:
    'A subset is any selection of items from a list. Backtracking finds every one by deciding, item by item, to take it or leave it, which gives 2ⁿ subsets for n items.',

  terms: [
    {
      term: 'subset',
      meaning: 'A selection of some of the items of a list, anything from none of them to all of them, kept in their original order.',
    },
    {
      term: 'power set',
      meaning: 'Every subset of a list, taken together. A list of n items has 2 to the power n subsets.',
    },
  ],

  intro: [
    'In the maze, the search stopped at the first way out. Many problems want more than one answer: every possible selection, so that you can pick the best one, count them, or check them all. This lesson uses backtracking to list every selection of items from a list.',
    'There are no walls and no dead ends here: every path through the choices leads to an answer. That makes it the cleanest example of the choose, explore, undo pattern, and the starting point for problems that add rules about which selections are allowed.',
  ],

  why: [
    'Choosing some items from a list is everywhere. Which items to pack when the bag can only hold so much weight. Which coins make exactly the right amount. Which people to put on a team. Which settings to test together.',
    'When there is no clever shortcut, the only sure method is to look at every selection. Backtracking does that without missing any and without making any twice, and it shows clearly why such problems quickly become slow: the number of selections doubles with every extra item.',
  ],

  analogy: [
    'You are ordering a pizza, and the menu lists the toppings that can go on it: mushroom, olive, pepper. The waiter goes down the list and asks about each one in turn: mushroom, yes or no? Olive, yes or no? Pepper, yes or no?',
    'Every different set of answers is a different pizza. Yes, no, yes is mushroom and pepper; no, no, no is a plain pizza. With three toppings there are 2 × 2 × 2 = 8 possible pizzas, and the waiter’s questions reach every one of them exactly once.',
  ],

  beginner: [
    'A **subset** of a list is a selection of some of its items, from none at all to every one, kept in their original order. [1, 3] is a subset of [1, 2, 3]; so are [2], [1, 2, 3] and the empty list []. All the subsets of a list together are its **power set**.',
    'To list every subset, go through the items one at a time and make the waiter’s choice for each: take it, or leave it. When every item has been decided, the items taken form one subset.',
    {
      type: 'code',
      code: {
        javascript: `const items = [1, 2]
const chosen = []

function subsets(index) {
  if (index === items.length) {
    console.log('[' + chosen.join(', ') + ']')
    return
  }
  chosen.push(items[index])
  subsets(index + 1)
  chosen.pop()
  subsets(index + 1)
}

subsets(0)
`,
      },
      caption: 'Prints [1, 2], then [1], then [2], then [].',
    },
    'Lines 9 and 10 take the item and explore everything that can follow. Line 11 undoes the choice: it takes the item back out of `chosen`. Line 12 explores everything that leaves the item out. When `index` reaches the end of the list, every item has been decided, so `chosen` is a complete subset and is printed.',
    'The choices form a tree. From the top, the first item splits it in two: take 1, or leave 1. Each of those splits in two again for the second item. The ends of the tree are the subsets, and there are 2 × 2 = 4 of them for two items.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the pizza',
      text: 'Each call is the waiter asking about one topping. Taking it, then asking about the rest, then putting it back and asking about the rest without it, is how the waiter reaches every pizza exactly once.',
    },
  ],

  technical: [
    'Every item doubles the number of subsets, because each subset of the other items can be taken with or without it. So a list of n items has 2ⁿ subsets: 8 for 3 items, 1,024 for 10, over a million for 20.',
    'The tree of choices has 2ⁿ ends and 2ⁿ⁺¹ − 1 calls in all, and it is n levels deep, so at most n + 1 calls are on the call stack at once. Building or printing each subset takes up to n steps, so listing the whole power set takes O(n × 2ⁿ) time. There is no way round that: the answer itself has 2ⁿ parts.',
    'The undo step matters because there is only one `chosen` array, shared by every call. After exploring with an item taken, the item must come out again before exploring without it. A version that passes a new array into each call instead, such as `subsets(index + 1, chosen.concat(items[index]))`, needs no undo, but builds a new array at every call.',
    'When a subset is saved rather than printed, it must be copied, with `chosen.slice()`. Saving `chosen` itself saves the one shared array, which keeps changing and ends up empty, so every saved subset would look the same.',
    'Often only some subsets are wanted, for example those whose numbers add up to a target. Passing the running total down and checking it at the end works; better still, if every number is positive, a total that is already over the target can never come back down, so the search can give up on that path at once instead of exploring all of its subsets. That is backtracking at its best: abandoning a path as early as possible.',
    {
      type: 'table',
      head: ['Items', 'Subsets (2ⁿ)', 'Calls (2ⁿ⁺¹ − 1)'],
      rows: [
        ['3', '8', '15'],
        ['10', '1,024', '2,047'],
        ['20', '1,048,576', '2,097,151'],
      ],
      caption: 'Worked out from the formulas',
    },
  ],

  figures: [
    {
      figure: 'subset-choices',
      caption:
        'The choices for [1, 2]. Each item splits every path in two: take it or leave it. The four ends are the four subsets: [1, 2], [1], [2] and [].',
    },
  ],

  walkthrough: {
    intro: 'Counting the selections of coins that make exactly 5, passing the running total down instead of keeping a shared list.',
    code: {
      javascript: `const coins = [5, 2, 3]
let ways = 0

function choose(index, total) {
  if (index === coins.length) {
    if (total === 5) {
      ways = ways + 1
    }
    return
  }
  choose(index + 1, total + coins[index])
  choose(index + 1, total)
}

choose(0, 0)
console.log(ways)
`,
    },
    steps: [
      { lines: [1, 2], text: 'Three coins, and a count of the selections that make exactly 5.' },
      { lines: [15], text: 'Start with the first coin and a total of 0.' },
      { lines: [4, 10], text: 'Each call decides one coin. When every coin has been decided, check whether the total is 5. If it is, this selection counts. Either way, this path is finished.' },
      { lines: [11], text: 'Take the coin: explore the remaining coins with this coin added to the total.' },
      { lines: [12], text: 'Leave the coin: explore the remaining coins with the total unchanged. No undo is needed, because the total was passed as a new value and this call’s own total never changed.' },
      { lines: [11, 12], text: 'Eight selections are reached in all. Two of them make 5: the 5 on its own, and 2 with 3.' },
      { lines: [16], text: 'The program prints 2, the number of ways.' },
    ],
    output: ['2'],
  },

  complexity: {
    time: {
      summary: 'Every item doubles the number of paths: 2ⁿ subsets, each built in up to n steps.',
      best: 'There is no lucky list: every subset is reached, whatever the items are.',
      average: 'About 2ⁿ⁺¹ calls, and up to n steps to print each of the 2ⁿ subsets.',
      worst: 'O(n × 2ⁿ), the size of the answer itself.',
      growth: { best: 'exponential', average: 'exponential', worst: 'exponential' },
      why: [
        'Each call that has not reached the end makes two calls: one taking the item, one leaving it.',
        'So the number of calls doubles at every level, for n levels: 2ⁿ⁺¹ − 1 calls and 2ⁿ ends.',
        'Each end is a subset of up to n items to print, so the whole listing is O(n × 2ⁿ).',
      ],
    },
    space: {
      summary: 'One path of the tree at a time: n + 1 calls and the chosen list.',
      growth: 'linear',
      why: [
        'The tree is n levels deep, so at most n + 1 calls are on the call stack at once.',
        'chosen holds at most every item. Printing each subset straight away means none has to be stored.',
        'Saving them all instead takes O(n × 2ⁿ) memory, the size of the power set.',
      ],
    },
  },

  prosCons: {
    pros: [
      'It reaches every subset exactly once, so nothing is missed and nothing is counted twice.',
      'It only keeps one path at a time, so it needs little memory if the subsets are not stored.',
      'Rules about which subsets are allowed can be checked along the way, giving up on bad paths early.',
    ],
    cons: [
      'The number of subsets doubles with every item, so it is only practical for small lists.',
      'Sharing one chosen list means every choice must be undone, which is easy to forget.',
      'Saving subsets needs copies, or every saved subset ends up the same.',
    ],
  },

  mistakes: [
    {
      title: 'Saving the shared list instead of a copy',
      text: 'Pushing `chosen` itself into a list of results saves the same array again and again. By the end it has been emptied by the undo steps, so every saved subset is empty. Save `chosen.slice()`, a copy of it as it is now.',
      wrong: {
        javascript: `const items = [1, 2]
const chosen = []
const found = []

function subsets(index) {
  if (index === items.length) {
    found.push(chosen)
    return
  }
  chosen.push(items[index])
  subsets(index + 1)
  chosen.pop()
  subsets(index + 1)
}

subsets(0)
console.log(found)
`,
      },
      right: {
        javascript: `const items = [1, 2]
const chosen = []
const found = []

function subsets(index) {
  if (index === items.length) {
    found.push(chosen.slice())
    return
  }
  chosen.push(items[index])
  subsets(index + 1)
  chosen.pop()
  subsets(index + 1)
}

subsets(0)
console.log(found)
`,
      },
    },
    {
      title: 'Forgetting the undo',
      text: 'Without `chosen.pop()`, the item taken in the first call is still in `chosen` when the second call explores the subsets without it. Items pile up and the "leave it" subsets come out wrong.',
    },
    {
      title: 'Trying it on a long list',
      text: 'Thirty items have over a billion subsets. Listing them all is not slow code that can be fixed; it is simply too many answers. Look for a rule that cuts paths off early, or for a method that does not need every subset.',
    },
  ],

  applications: [
    {
      title: 'Packing',
      text: 'Choosing which items to pack when a bag has a weight limit is a choice of subset. For a handful of items, checking every subset and keeping the most valuable one that fits gives the best answer.',
    },
    {
      title: 'Making an amount',
      text: 'Finding which coins, notes or payments add up to exactly a given total is a search through subsets, which gives up on a path as soon as its total is too big.',
    },
    {
      title: 'Testing settings',
      text: 'A program with a few on-or-off settings can be tested with every combination of them: each combination is the subset of settings that are switched on.',
    },
  ],

  interview: [
    {
      id: 'subsets-count',
      level: 'beginner',
      type: 'concept',
      question: 'How many subsets does a list of n different items have, and why?',
      expects:
        '2 to the power n. Each item is either in a subset or not, an independent choice of two, so the number of subsets doubles with every item. The empty subset and the whole list are both counted.',
      approach: 'Count the subsets of a list of 1, 2 and 3 items and look for the pattern.',
      steps: [
        'Each subset is decided by a yes or no for every item.',
        'Adding an item gives every existing subset two versions: with it and without it.',
        'So 1 item gives 2 subsets, 2 give 4, 3 give 8, and n give 2 to the power n.',
      ],
      why: 'n independent choices of two give 2 × 2 × ... × 2 = 2 to the power n combinations.',
      alternatives: [],
      hints: ['List the subsets of [a, b].', 'What does adding one more item do to that list?'],
      followUps: ['How long does it take to print them all?', 'How many subsets have exactly 2 items?'],
    },
    {
      id: 'subsets-generate',
      level: 'intermediate',
      type: 'coding',
      question: 'Write a function that returns every subset of an array of items. Write it as `allSubsets(items)`, returning an array of arrays in any order: the starter’s `sortedSubsets` writes each subset as text and sorts them before the tests compare.',
      expects:
        'Backtracking over the items with take and leave branches, saving a copy of the chosen list at the end of each path. O(n × 2ⁿ) time and memory for the output. Mention the copy and the undo.',
      approach: 'Decide one item per call: explore with it, undo, explore without it. Save a copy when every item is decided.',
      steps: [
        'Keep one chosen list and one list of results.',
        'In a helper taking an index: if the index is past the end, save chosen.slice() and return.',
        'Otherwise push the item, recurse with index + 1, pop it, recurse with index + 1.',
        'Call the helper with 0 and return the results.',
      ],
      code: {
        javascript: `function allSubsets(items) {
  const found = []
  const chosen = []

  function decide(index) {
    if (index === items.length) {
      found.push(chosen.slice())
      return
    }
    chosen.push(items[index])
    decide(index + 1)
    chosen.pop()
    decide(index + 1)
  }

  decide(0)
  return found
}

// Helper: do not change this. It writes each subset as text and sorts them, so any order is accepted.
function sortedSubsets(items) {
  const texts = []
  for (const subset of allSubsets(items)) {
    texts.push(subset.slice().sort().join(' '))
  }
  return texts.sort()
}

console.log(allSubsets(['a', 'b']))
`,
      },
      why: 'Every path through the take and leave choices is a different subset, and every subset is one such path, so each is saved exactly once.',
      complexity: { time: 'O(n × 2ⁿ).', space: 'O(n × 2ⁿ) for the results.' },
      alternatives: ['Start with [[]] and, for each item, add a copy of every subset so far with the item on the end: no recursion needed.'],
      hints: ['How many choices are there for each item?', 'What happens to chosen after a path is finished?'],
      run: {
        kind: 'function',
        functionName: 'sortedSubsets',
        starter: {
          javascript: `function allSubsets(items) {
  // Return every subset of items, each as an array, in any order.
  return [items]
}

// Helper: do not change this. It writes each subset as text and sorts them, so any order is accepted.
function sortedSubsets(items) {
  const texts = []
  for (const subset of allSubsets(items)) {
    texts.push(subset.slice().sort().join(' '))
  }
  return texts.sort()
}
`,
        },
        tests: [
          { args: [['a', 'b']], returns: ['', 'a', 'a b', 'b'] },
          { args: [[]], returns: [''] },
          { args: [['x']], returns: ['', 'x'] },
          { args: [['a', 'b', 'c']], returns: ['', 'a', 'a b', 'a b c', 'a c', 'b', 'b c', 'c'] },
        ],
      },
      followUps: ['What if the items can repeat, and repeated subsets must be left out?', 'How would you return only subsets of size k?'],
    },
    {
      id: 'subsets-trace',
      level: 'intermediate',
      type: 'output',
      question: 'How many times is choose called, and what does this print?',
      snippet: {
        javascript: `let calls = 0

function choose(index, total) {
  calls = calls + 1
  if (index === 3) {
    return total === 4 ? 1 : 0
  }
  return choose(index + 1, total + [1, 3, 4][index]) + choose(index + 1, total)
}

console.log(choose(0, 0))
console.log(calls)
`,
      },
      expects:
        'The tree of choices for 3 items has 1 + 2 + 4 + 8 = 15 calls. Two selections total 4: [1, 3] and [4]. It prints 2, then 15.',
      approach: 'Count the calls level by level, then list the subsets and their totals.',
      steps: [
        'Level 0 has 1 call, level 1 has 2, level 2 has 4, level 3 has 8: 15 calls.',
        'The 8 ends are the subsets of [1, 3, 4], with totals 8, 4, 5, 1, 7, 3, 4, 0.',
        'Two of them, [1, 3] and [4], total 4.',
        'It prints 2, then 15.',
      ],
      why: 'Every call before the end makes exactly two calls, so the tree is complete, with 2 to the power 3 ends.',
      alternatives: [],
      hints: ['How many calls are there on each level?', 'Which subsets of [1, 3, 4] add up to 4?'],
      followUps: ['How could the search stop early when the total is already above 4?'],
    },
  ],

  exercises: [
    {
      id: 'subsets-count-sum',
      title: 'Selections that make a total',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countWays',
      prompt: [
        'Write a function `countWays(numbers, target)` that returns how many subsets of `numbers` add up to exactly `target`.',
        'Two subsets count as different if they use different positions, even when their values are the same.',
      ],
      examples: [
        { input: 'countWays([5, 2, 3], 5)', output: '2', note: 'The 5 on its own, and 2 with 3.' },
        { input: 'countWays([1, 1, 1], 2)', output: '3', note: 'Any two of the three 1s.' },
        { input: 'countWays([], 0)', output: '1', note: 'The empty subset adds up to 0.' },
      ],
      constraints: ['numbers has 0 to 10 whole numbers from 1 to 20.', 'target is a whole number from 0 to 100.'],
      starter: {
        javascript: `function countWays(numbers, target) {
  return 0
}
`,
      },
      tests: [
        { args: [[5, 2, 3], 5], returns: 2 },
        { args: [[1, 1, 1], 2], returns: 3 },
        { args: [[], 0], returns: 1 },
        { args: [[], 3], returns: 0 },
        { args: [[2, 4, 6], 6], returns: 2 },
        { args: [[1, 2, 3, 4], 5], returns: 2 },
        { args: [[7], 7], returns: 1 },
        { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 15], returns: 20 },
      ],
      hints: [
        'Pass the index and the running total down. When the index reaches the end, the path counts if the total is the target.',
        'Return the count with the item taken plus the count with it left.',
        'Because every number is positive, a total already above the target can return 0 at once.',
      ],
      solutions: [
        {
          title: 'Take it or leave it, counting the ends that match',
          code: {
            javascript: `function countWays(numbers, target) {
  function count(index, total) {
    if (index === numbers.length) {
      return total === target ? 1 : 0
    }
    return count(index + 1, total + numbers[index]) + count(index + 1, total)
  }
  return count(0, 0)
}
`,
          },
          explanation:
            'Each path through the choices is one subset, and the call at its end says whether that subset hits the target. Adding up both branches at every call counts every matching subset exactly once.',
          complexity: { time: 'O(2ⁿ).', space: 'O(n).' },
        },
        {
          title: 'Give up as soon as the total is too big',
          code: {
            javascript: `function countWays(numbers, target) {
  function count(index, total) {
    if (total > target) {
      return 0
    }
    if (index === numbers.length) {
      return total === target ? 1 : 0
    }
    return count(index + 1, total + numbers[index]) + count(index + 1, total)
  }
  return count(0, 0)
}
`,
          },
          explanation:
            'All the numbers are positive, so once the total is above the target it can never come back down. Returning 0 there skips every subset on that path without visiting them. The worst case is still 2ⁿ, but most real searches finish far sooner.',
          complexity: { time: 'O(2ⁿ) at most, often much less.', space: 'O(n).' },
        },
      ],
    },
    {
      id: 'subsets-all',
      title: 'Every subset, in order',
      level: 'intermediate',
      kind: 'function',
      functionName: 'allSubsets',
      prompt: [
        'Write a function `allSubsets(items)` that returns an array of every subset of `items`, each as an array.',
        'List them in the order the take-it-or-leave-it method finds them, taking each item before leaving it: for [1, 2] that is [[1, 2], [1], [2], []].',
      ],
      examples: [
        { input: 'allSubsets([1, 2])', output: '[[1, 2], [1], [2], []]' },
        { input: 'allSubsets([])', output: '[[]]', note: 'The empty list has one subset: itself.' },
      ],
      constraints: ['items has 0 to 6 items.', 'Keep the items of each subset in their original order.'],
      starter: {
        javascript: `function allSubsets(items) {
  return [items]
}
`,
      },
      tests: [
        { args: [[1, 2]], returns: [[1, 2], [1], [2], []] },
        { args: [[]], returns: [[]] },
        { args: [[7]], returns: [[7], []] },
        { args: [['a', 'b', 'c']], returns: [['a', 'b', 'c'], ['a', 'b'], ['a', 'c'], ['a'], ['b', 'c'], ['b'], ['c'], []] },
      ],
      hints: [
        'Use the shape from the lesson: push, explore, pop, explore.',
        'Save chosen.slice(), not chosen, when every item has been decided.',
        'Take before leave gives exactly the order asked for.',
      ],
      solutions: [
        {
          title: 'Choose, explore, undo, explore',
          code: {
            javascript: `function allSubsets(items) {
  const found = []
  const chosen = []

  function decide(index) {
    if (index === items.length) {
      found.push(chosen.slice())
      return
    }
    chosen.push(items[index])
    decide(index + 1)
    chosen.pop()
    decide(index + 1)
  }

  decide(0)
  return found
}
`,
          },
          explanation:
            'Taking the item first means every subset with it comes before every subset without it, at every level, which is the order asked for. Copying with slice keeps each saved subset as it was when it was found.',
          complexity: { time: 'O(n × 2ⁿ).', space: 'O(n × 2ⁿ) for the answer.' },
        },
        {
          title: 'A new array for every path, no undo',
          code: {
            javascript: `function allSubsets(items) {
  const found = []

  function decide(index, chosen) {
    if (index === items.length) {
      found.push(chosen)
      return
    }
    decide(index + 1, chosen.concat([items[index]]))
    decide(index + 1, chosen)
  }

  decide(0, [])
  return found
}
`,
          },
          explanation:
            'concat makes a new array with the item added, so the call that leaves the item out still has the old array unchanged. Nothing is shared, so nothing has to be undone or copied, at the cost of making a new array for every take.',
          complexity: { time: 'O(n × 2ⁿ).', space: 'O(n × 2ⁿ).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'subsets',
    input: { items: [1, 2, 3] },
    intro: 'Every subset of [1, 2, 3]. Watch the tree of choices grow, take before leave, with each complete subset printed at the end of its path.',
  },

  experiment: {
    visualizer: 'subsets',
    intro: 'Change the items and list their subsets again. The tree shows every choice; the printed lines are the subsets.',
    tasks: [
      'Predict how many subsets [1, 2, 3, 4] has, then run it and count the printed lines.',
      'Use an empty list. How many subsets are printed, and what is it?',
      'Use [2, 2]. Two of the printed subsets look the same. Why are they still different paths?',
      'Find the step where an undo happens for the first time. What is in chosen just before it, and just after?',
    ],
  },

  quiz: [
    {
      id: 'subsets-quiz-print',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const items = ['x', 'y']
const chosen = []

function subsets(index) {
  if (index === items.length) {
    console.log(chosen.join('') || 'none')
    return
  }
  chosen.push(items[index])
  subsets(index + 1)
  chosen.pop()
  subsets(index + 1)
}

subsets(0)
`,
      },
      answer: ['xy', 'x', 'y', 'none'],
      why: 'Take x, take y: xy. Take x, leave y: x. Leave x, take y: y. Leave both: the joined string is empty, and `||` then gives the word none instead.',
    },
    {
      id: 'subsets-quiz-how-many',
      type: 'choice',
      question: 'How many subsets does a list of 5 different items have?',
      options: [
        { text: '32', correct: true, why: 'Each of the 5 items is taken or left: 2 × 2 × 2 × 2 × 2 = 32, counting the empty subset and the whole list.' },
        { text: '25', why: 'That is 5 × 5. The choices multiply by 2 for each item, not by 5.' },
        { text: '10', why: 'That is how many subsets have exactly 2 of the items; there are many more of other sizes.' },
        { text: '31', why: 'That leaves out the empty subset, which counts too.' },
      ],
    },
    {
      id: 'subsets-quiz-copy',
      type: 'bug',
      question: 'This should print [ [1, 2], [1], [2], [] ]. It prints four empty arrays. Which line is wrong?',
      code: {
        javascript: `const items = [1, 2]
const chosen = []
const found = []

function subsets(index) {
  if (index === items.length) {
    found.push(chosen)
    return
  }
  chosen.push(items[index])
  subsets(index + 1)
  chosen.pop()
  subsets(index + 1)
}

subsets(0)
console.log(found)
`,
      },
      line: 7,
      fixed: {
        javascript: `const items = [1, 2]
const chosen = []
const found = []

function subsets(index) {
  if (index === items.length) {
    found.push(chosen.slice())
    return
  }
  chosen.push(items[index])
  subsets(index + 1)
  chosen.pop()
  subsets(index + 1)
}

subsets(0)
console.log(found)
`,
      },
      fixedPrints: ['[[1, 2], [1], [2], []]'],
      why: 'Line 7 saves the one shared chosen array four times. The undo steps empty it by the end, so all four saved entries show the same empty array. slice saves a copy as it is at that moment.',
    },
    {
      id: 'subsets-quiz-undo',
      type: 'blank',
      question: 'Fill in the undo step so that this prints 4 lines: ab, a, b and an empty line.',
      code: {
        javascript: `const items = ['a', 'b']
const chosen = []

function subsets(index) {
  if (index === items.length) {
    console.log(chosen.join(''))
    return
  }
  chosen.push(items[index])
  subsets(index + 1)
  ___
  subsets(index + 1)
}

subsets(0)
`,
      },
      answers: ['chosen.pop()'],
      prints: ['ab', 'a', 'b', ''],
      why: 'After exploring with the item taken, it must come back out of chosen before exploring without it. pop removes the last item added, which is that one.',
    },
    {
      id: 'subsets-quiz-depth',
      type: 'choice',
      question: 'Listing the subsets of 10 items, what is the most calls on the call stack at once?',
      options: [
        { text: '11', correct: true, why: 'The tree of choices is 10 levels deep, plus the call at the end that has decided every item: index 0 to 10.' },
        { text: '1,024', why: 'That is the number of subsets, but only one path of the tree is on the call stack at a time.' },
        { text: '2,047', why: 'That is every call in the tree, most of which have finished before others start.' },
        { text: '2', why: 'Each call makes two calls, but one after the other, and they pile up along a path.' },
      ],
    },
    {
      id: 'subsets-quiz-order',
      type: 'order',
      question: 'For items [1, 2], put the subsets in the order the lesson’s function prints them.',
      steps: ['The subset [1, 2]', 'The subset [1]', 'The subset [2]', 'The empty subset []'],
      why: 'Taking comes before leaving at every level. So everything with 1 comes before everything without it, and within each, the version with 2 comes first.',
    },
  ],

  takeaways: [
    'A subset is any selection of a list’s items, from none to all; together they are the power set.',
    'Backtracking lists them by deciding each item in turn: take it and explore, undo, leave it and explore.',
    'n items have 2ⁿ subsets, so listing them all takes O(n × 2ⁿ) time, whatever method is used.',
    'A shared chosen list needs an undo after every take, and a copy whenever a subset is saved.',
    'When only some subsets are wanted, give up on a path as soon as it cannot lead to one.',
  ],

  related: [
    { lesson: 'backtracking-intro', why: 'The pattern of choosing, exploring and undoing, first met in a maze.' },
    { lesson: 'recursion-trees', why: 'The choices form a tree whose size decides the time.' },
    { lesson: 'common-growth-rates', why: 'Exponential growth, which 2ⁿ subsets is an example of.' },
    { lesson: 'permutations', why: 'Choosing an order for every item, instead of choosing which items.' },
  ],
}
