// Lesson 2 of "Searching". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'binary-search',
  module: 'searching',
  title: 'Binary search: halving the search',
  summary:
    'In a sorted array, one look at the middle rules out half of what is left, so a million elements can be searched in twenty looks.',

  terms: [
    {
      term: 'binary search',
      meaning: 'Finding a value in a sorted array by looking at the middle of the part it could be in, and ruling out the half it cannot be in, again and again.',
    },
    {
      term: 'search range',
      meaning: 'The positions where the value being searched for could still be. Binary search starts with the whole array and halves it with every look.',
    },
  ],

  intro: [
    'Linear search looks at one element at a time. To be sure a value is missing from a million elements, it looks at a million. That is not a flaw in how it was written: when the elements are in no order, there is no other way.',
    'But when the elements are sorted, every single look tells you far more. This lesson is about a search that uses the order to throw away half of what is left with each look. It is one of the most important ideas in all of programming, and it explains why so much data is kept in order.',
  ],

  why: [
    'Phone contacts, words in a dictionary, prices in a shop sorted from cheapest, scores in a league table: people sort things precisely so that they can find things in them quickly.',
    'The difference is huge. For a million sorted elements, linear search may need a million looks; the method in this lesson never needs more than twenty. For a billion, linear search may need a billion looks, and this method needs thirty. Code that searches big data relies on it every second, usually without anyone noticing.',
  ],

  analogy: [
    'A friend thinks of a whole number from 1 to 100, and you have to guess it. After each guess they say “higher”, “lower” or “yes”. Guessing 1, then 2, then 3 could take a hundred guesses.',
    'So you guess 50. “Lower.” In one guess you have ruled out 50 to 100: the number is from 1 to 49. Next you guess 25, the middle of what is left. “Higher”: now it is from 26 to 49. Each guess halves the numbers still possible: 100, then 49, 24, 12, 6, 3, 1. Seven guesses always find it.',
    'The game only works because the numbers are in order. “Lower” tells you something about every number above your guess at once. If the numbers were shuffled on cards, “lower” would tell you nothing about the other cards.',
  ],

  beginner: [
    '**Binary search** finds a value in a sorted array by looking at the middle of the part it could be in. The part where the target could still be is called the **search range**. At the start it is the whole array, from position 0 to the last position. Two variables mark its ends: `low` and `high`.',
    'Each round, look at the element in the middle of the search range and compare it with the target. There are three possibilities:',
    {
      type: 'list',
      items: [
        'It equals the target: found it. The answer is this position.',
        'It is smaller than the target: because the array is sorted, everything before it is smaller too. The target can only be after it, so `low` moves to just past the middle.',
        'It is bigger than the target: everything after it is bigger too. The target can only be before it, so `high` moves to just before the middle.',
      ],
    },
    'Then repeat with the smaller search range. If `low` ever passes `high`, the search range is empty: the target is not in the array, and the answer is -1, just as with linear search.',
    {
      type: 'code',
      code: {
        javascript: `function binarySearch(items, target) {
  let low = 0
  let high = items.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) {
      return middle
    } else if (items[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return -1
}

console.log(binarySearch([3, 8, 12, 19, 27, 33, 41, 56], 33))
console.log(binarySearch([3, 8, 12, 19, 27, 33, 41, 56], 20))
`,
      },
      caption: 'Prints 5, then -1.',
    },
    'The middle is `(low + high) / 2`, rounded down with `Math.floor` so that it is a whole position. When the range has an even number of elements there are two middles, and rounding down picks the left one. Either would work.',
    {
      type: 'callout',
      kind: 'warning',
      title: 'Only on a sorted array',
      text: 'On an array that is not sorted, binary search gives wrong answers without any error. Searching `[4, 9, 2, 7]` for 2 looks first at position 1, finds 9, decides that 2 must be to the left, and never looks at position 2, where the 2 actually is. It says -1.',
    },
  ],

  technical: [
    'Every look either finds the target or halves the search range. Start with n positions. After one look at most n/2 are left, after two n/4, after k looks n/2ᵏ. The search must end when fewer than one is left, which is after about log₂ n looks. Exactly, binary search never needs more than ⌊log₂ n⌋ + 1 looks.',
    {
      type: 'table',
      head: ['Elements', 'Linear search, worst case', 'Binary search, worst case'],
      rows: [
        ['15', '15 looks', '4 looks'],
        ['1,000', '1,000 looks', '10 looks'],
        ['1,000,000', '1,000,000 looks', '20 looks'],
        ['1,000,000,000', '1,000,000,000 looks', '30 looks'],
      ],
      caption: 'Looks needed in the worst case',
    },
    'So binary search is O(log n) in the worst case and O(1) in the best, when the first middle is the target. It keeps only `low`, `high` and `middle`, so its extra memory is O(1).',
    'The price is the sorted array. Putting an array in order takes far more work than one linear search, so sorting just to search once is a loss. Sorting pays off when the same array is searched many times, or when the data is kept sorted anyway. The next module, on sorting, shows what that work costs.',
    'If the target appears more than once, binary search finds one of the copies, not necessarily the first. Finding the first or last copy, and other variations, need small changes that a later module covers.',
  ],

  figures: [
    {
      figure: 'binary-halving',
      caption:
        'Binary search for 33 in eight sorted elements. The first look, at the middle, finds 19: too small, so positions 0 to 3 are ruled out. The second look, at the middle of what is left, finds 33.',
    },
  ],

  walkthrough: {
    intro: 'Looking up a price in a sorted price list, and counting the looks it takes.',
    code: {
      javascript: `const prices = [2, 5, 9, 14, 20, 27, 35, 44, 50, 58]
const wanted = 44
let low = 0
let high = prices.length - 1
let looks = 0
let found = -1

while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  looks = looks + 1
  if (prices[middle] === wanted) {
    found = middle
    break
  } else if (prices[middle] < wanted) {
    low = middle + 1
  } else {
    high = middle - 1
  }
}

console.log(found)
console.log(looks)
`,
    },
    steps: [
      { lines: [1], text: 'Ten prices, sorted from cheapest: positions 0 to 9.' },
      { lines: [2], text: 'The price to look for: 44.' },
      { lines: [3, 4], text: 'The search range starts as the whole array: low is 0 and high is 9.' },
      { lines: [5, 6], text: '`looks` counts the looks; `found` starts at -1, “not found yet”.' },
      { lines: [8, 10], text: 'While the range is not empty, find its middle and count a look. The first middle is (0 + 9) ÷ 2 rounded down: position 4, holding 20.' },
      { lines: [11, 13], text: 'If the middle holds the price wanted, remember its position and leave the loop.' },
      {
        lines: [14, 15],
        text: '20 is smaller than 44, so the target must be after position 4: low becomes 5. The next middle is (5 + 9) ÷ 2 = 7, holding 44.',
      },
      { lines: [16, 18], text: 'Had the middle been bigger than the target, high would have moved to just before it.' },
      { lines: [19], text: 'The end of the loop. Here it ends after the second look, at the `break`.' },
      { lines: [21, 22], text: 'Print the position, 7, and the number of looks, 2. A linear search would have needed 8.' },
    ],
    output: ['7', '2'],
  },

  complexity: {
    time: {
      summary: 'Every look halves the search range, so the looks grow with log₂ n.',
      best: 'The first middle is the target: one look, however long the array is.',
      average: 'Most targets are found near the end of the halving, after about log₂ n looks.',
      worst: 'The target is found on the last possible look, or is missing: ⌊log₂ n⌋ + 1 looks.',
      growth: { best: 'constant', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'Each look rules out at least half of the positions left.',
        'A range of n positions can only be halved about log₂ n times before nothing is left.',
        'Doubling the array adds just one look: the first look halves it back to the old size.',
      ],
    },
    space: {
      summary: 'Three variables, however long the array is.',
      growth: 'constant',
      why: ['`low`, `high` and `middle` are reused every round. Nothing is copied: the array is read where it is.'],
    },
  },

  prosCons: {
    pros: [
      'It is astonishingly fast: twenty looks for a million elements, thirty for a billion.',
      'Doubling the data costs just one more look.',
      'It needs no extra memory.',
      'Its worst case is guaranteed, not just likely.',
    ],
    cons: [
      'It only works on a sorted array, and sorting costs more than a single linear search.',
      'Keeping an array sorted while things are added means inserting in the right place, which shifts elements.',
      'Off-by-one mistakes in low, high and the loop condition are easy to make and can hide for a long time.',
      'With repeated values it finds one copy, not necessarily the first.',
    ],
  },

  mistakes: [
    {
      title: 'Searching an array that is not sorted',
      text: 'Binary search trusts the order. On data that is not sorted it rules out the wrong half and reports -1 for values that are there. Sort the array first, which the next module is all about, or use linear search.',
      wrong: {
        javascript: `function binarySearch(items, target) {
  let low = 0
  let high = items.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) return middle
    if (items[middle] < target) low = middle + 1
    else high = middle - 1
  }
  return -1
}

console.log(binarySearch([4, 9, 2, 7], 2))
`,
      },
      right: {
        javascript: `function binarySearch(items, target) {
  let low = 0
  let high = items.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) return middle
    if (items[middle] < target) low = middle + 1
    else high = middle - 1
  }
  return -1
}

console.log(binarySearch([2, 4, 7, 9], 2))
`,
      },
    },
    {
      title: 'Stopping while one position is left',
      text: 'With `while (low < high)`, the loop ends when low and high are equal, so the last position left is never looked at. Searching `[2, 4, 7]` for 7 then says -1. The search range is empty only when low has passed high: use `<=`.',
      wrong: {
        javascript: `function binarySearch(items, target) {
  let low = 0
  let high = items.length - 1
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) return middle
    if (items[middle] < target) low = middle + 1
    else high = middle - 1
  }
  return -1
}

console.log(binarySearch([2, 4, 7], 7))
`,
      },
      right: {
        javascript: `function binarySearch(items, target) {
  let low = 0
  let high = items.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) return middle
    if (items[middle] < target) low = middle + 1
    else high = middle - 1
  }
  return -1
}

console.log(binarySearch([2, 4, 7], 7))
`,
      },
    },
    {
      title: 'Moving low to the middle instead of past it',
      text: 'Writing `low = middle` instead of `low = middle + 1` keeps the middle, already ruled out, inside the search range. When low and high are next to each other, the middle is low itself, the range never shrinks, and the loop runs for ever. The middle has been looked at, so both ends must move past it.',
    },
  ],

  applications: [
    { title: 'Dictionaries and contact lists', text: 'Opening a dictionary near the middle and turning left or right is binary search done by hand. A phone does the same with your contacts, kept in alphabetical order.' },
    { title: 'Finding where a bug started', text: 'When a program worked last month and does not now, programmers test the version from halfway between. Git, a tool for keeping versions of code, even has a command, bisect, that does this halving for you.' },
    { title: 'Databases', text: 'Databases keep sorted lists of values beside their tables, so that finding one row among millions takes a few dozen looks instead of millions.' },
  ],

  interview: [
    {
      id: 'binary-search-sorted',
      level: 'beginner',
      type: 'concept',
      question: 'Why does binary search need the array to be sorted, and what happens if it is not?',
      expects:
        'Ruling out half the array after one comparison is only correct if every element on that side is known to be smaller (or bigger) than the middle, which is what sorted means. On data that is not sorted it silently rules out the wrong elements and can report -1 for values that are present.',
      approach: 'Look at what one comparison with the middle allows you to conclude, and what that conclusion depends on.',
      steps: [
        'Binary search compares the target with the middle element only.',
        'If the middle is smaller, it concludes that every element before the middle is smaller too.',
        'That is only true if the array is sorted.',
        'Without the order the conclusion is wrong, the target can be in the half thrown away, and the answer is -1 with no error.',
      ],
      why: 'The speed comes entirely from what the order lets you conclude without looking. Take away the order and the conclusions are guesses.',
      alternatives: ['Sort the array first and then search, which pays off only if there will be many searches.', 'Use linear search, which works in any order.'],
      hints: ['What does one comparison tell you about the elements you did not look at?', 'Try [4, 9, 2, 7] and search for 2.'],
      followUps: ['How many searches make sorting first worth it?', 'Could binary search work on an array sorted largest first?'],
    },
    {
      id: 'binary-search-words',
      level: 'intermediate',
      type: 'coding',
      question: 'Given an array of words in alphabetical order, return the position of a word, or -1 if it is not there.',
      expects:
        'Ordinary binary search; `<` on strings compares them alphabetically (by character codes), so the code is the same as for numbers. O(log n) comparisons, O(1) extra space.',
      approach: 'Binary search only needs a way to say which of two values comes first. Strings have one.',
      steps: [
        'Keep low and high as the ends of the search range.',
        'Compare the middle word with the target using `===` and `<`.',
        '`<` on two strings compares them character by character, as a dictionary would, for lowercase words.',
        'Move low or high past the middle exactly as for numbers, and return -1 when the range is empty.',
      ],
      code: {
        javascript: `function findWord(words, target) {
  let low = 0
  let high = words.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (words[middle] === target) {
      return middle
    } else if (words[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return -1
}

console.log(findWord(['apple', 'grape', 'kiwi', 'lemon', 'mango', 'pear'], 'mango'))
`,
      },
      why: 'Binary search needs only an order in which smaller and bigger make sense. Alphabetical order is one.',
      complexity: { time: 'O(log n) comparisons.', space: 'O(1).' },
      alternatives: ['`words.indexOf(target)` would also work, as a linear search, in O(n).'],
      hints: ['Does `<` work on strings?', 'What changes from the number version?'],
      followUps: ['What happens with “Apple” and “apple” in the same array?', 'How would you search names sorted by surname?'],
      run: {
        kind: 'function',
        functionName: 'findWord',
        starter: {
          javascript: `function findWord(words, target) {
  // Return the position of target in the sorted words, or -1 if it is not there.
  return -1
}
`,
        },
        tests: [
          { args: [['apple', 'grape', 'kiwi', 'lemon', 'mango', 'pear'], 'mango'], returns: 4 },
          { args: [['apple', 'grape', 'kiwi', 'lemon', 'mango', 'pear'], 'apple'], returns: 0 },
          { args: [['apple', 'grape', 'kiwi', 'lemon', 'mango', 'pear'], 'pear'], returns: 5 },
          { args: [['apple', 'grape', 'kiwi', 'lemon', 'mango', 'pear'], 'fig'], returns: -1 },
          { args: [[], 'kiwi'], returns: -1 },
          { args: [['kiwi'], 'kiwi'], returns: 0 },
        ],
      },
    },
    {
      id: 'binary-search-looks',
      level: 'beginner',
      type: 'output',
      question: 'An array of 16 sorted numbers is searched for a value that is not in it. At most how many looks does binary search make?',
      snippet: {
        javascript: `const items = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 29, 31]
let low = 0
let high = items.length - 1
let looks = 0

while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  looks = looks + 1
  if (items[middle] === 32) break
  if (items[middle] < 32) low = middle + 1
  else high = middle - 1
}

console.log(looks)
`,
      },
      expects: 'Five looks: the search range goes 16, 8, 4, 2, 1, then is empty. ⌊log₂ 16⌋ + 1 is 5. This program prints 5.',
      approach: 'Write down how many positions are left after each look until none remain.',
      steps: ['Look 1: 16 positions, middle 7 (15). Too small: 8 positions left, 8 to 15.', 'Look 2: middle 11 (23). 4 left, 12 to 15.', 'Look 3: middle 13 (27). 2 left, 14 to 15.', 'Look 4: middle 14 (29). 1 left, position 15.', 'Look 5: middle 15 (31). Too small: low becomes 16, past high. Five looks.'],
      why: 'Each look halves what is left, and 16 can be halved four times before one position remains, which needs a fifth look.',
      alternatives: ['A linear search would make 16 looks to say the value is missing.'],
      hints: ['How many positions are left after each look?', 'Count the halvings of 16 down to 1, then add one.'],
      followUps: ['How many for 1,000 elements?', 'How many for 17 elements?'],
    },
    {
      id: 'binary-search-one-step',
      level: 'advanced',
      type: 'complexity',
      question:
        'This search on a sorted array gives the right answer every time. How does the time it takes grow with n in the worst case, and how much memory does it need?',
      snippet: {
        javascript: `function search(items, target) {
  let low = 0
  let high = items.length - 1

  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) {
      return middle
    } else if (items[middle] < target) {
      low = low + 1
    } else {
      high = high - 1
    }
  }

  return -1
}

console.log(search([1, 3, 5, 7, 9, 11, 13, 15], 15))
`,
      },
      expects:
        'O(n) time in the worst case, not O(log n), and O(1) memory. It looks at the middle, but it moves `low` or `high` by only one place, so the search range shrinks by one element per look instead of by half. A strong candidate also gives the fix: `low = middle + 1` and `high = middle - 1`.',
      approach:
        'Ignore which element each look lands on, and ask how much the search range shrinks after each look. That is what decides the number of looks.',
      steps: [
        'Binary search is fast because each look throws away half of the search range.',
        'Here, after a look, `low` moves up by one or `high` moves down by one. The range shrinks by one element, whatever the middle held.',
        'For a target bigger than every element, the range goes n, n − 1, n − 2 and so on down to empty: n looks. O(n), linear.',
        'In the snippet, 15 is the last of 8 elements, and the search makes 8 looks before it finds it.',
        'Memory: `low`, `high` and `middle`, whatever n is. O(1), constant.',
        'The fix is `low = middle + 1` and `high = middle - 1`, which throw away the middle and everything on the wrong side of it.',
      ],
      why: 'The number of looks is decided by how fast the search range shrinks, not by where each look lands. Shrinking by one element per look is linear; shrinking by half is logarithmic.',
      complexity: { time: 'O(n) in the worst case: the search range shrinks by one element per look.', space: 'O(1): three variables.' },
      answer: { time: 'linear', space: 'constant' },
      alternatives: [
        'Count the looks instead: put a counter in the loop and search arrays of 8 and of 16 elements for a value bigger than all of them. The count doubles when n doubles, which is what linear time looks like.',
      ],
      hints: [
        'How much smaller is the search range after one look?',
        'What does real binary search set `low` to when the middle element is too small?',
        'Search 8 elements for a value bigger than all of them and count the looks. Then try 16.',
      ],
      followUps: ['Fix it so that it takes O(log n) time.', 'Would it still be correct with `low = middle` instead of `low = low + 1`?'],
    },
  ],

  exercises: [
    {
      id: 'binary-search-write-it',
      title: 'Write binary search',
      level: 'beginner',
      kind: 'function',
      functionName: 'binarySearch',
      prompt: [
        'Write a function `binarySearch(items, target)` for a sorted array of different numbers. Return the position of `target`, or -1 if it is not there.',
        'Use the halving method: no loop that visits every element.',
      ],
      examples: [
        { input: 'binarySearch([3, 8, 12, 19, 27], 19)', output: '3' },
        { input: 'binarySearch([3, 8, 12, 19, 27], 4)', output: '-1' },
      ],
      constraints: ['The array is sorted, smallest first, with no repeats.', 'It may be empty.'],
      starter: {
        javascript: `function binarySearch(items, target) {
  let low = 0
  let high = items.length - 1
  return -1
}
`,
      },
      tests: [
        { args: [[3, 8, 12, 19, 27], 19], returns: 3 },
        { args: [[3, 8, 12, 19, 27], 4], returns: -1 },
        { args: [[3, 8, 12, 19, 27], 3], returns: 0 },
        { args: [[3, 8, 12, 19, 27], 27], returns: 4 },
        { args: [[], 5], returns: -1 },
        { args: [[42], 42], returns: 0 },
        { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 30], returns: -1 },
      ],
      hints: ['Loop while low <= high.', 'The middle is Math.floor((low + high) / 2).', 'Move low to middle + 1 or high to middle - 1, never to the middle itself.'],
      solutions: [
        {
          title: 'Halve the search range',
          code: {
            javascript: `function binarySearch(items, target) {
  let low = 0
  let high = items.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (items[middle] === target) {
      return middle
    } else if (items[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return -1
}
`,
          },
          explanation:
            'The search range is always from low to high. Each round looks at its middle: a match ends the search; otherwise the half that cannot hold the target is dropped by moving one end past the middle. When low passes high, nothing is left and the answer is -1. An empty array never enters the loop.',
          complexity: { time: 'O(log n) looks.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'binary-search-looks-needed',
      title: 'How many looks at most?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'looksNeeded',
      prompt: [
        'Write a function `looksNeeded(n)` that returns the most looks binary search can need on a sorted array of `n` elements.',
        'Work it out by halving: count how many times n can be halved, rounding down, before it reaches 0.',
      ],
      examples: [
        { input: 'looksNeeded(15)', output: '4' },
        { input: 'looksNeeded(16)', output: '5' },
      ],
      constraints: ['n is a whole number from 0 upwards.', 'An empty array needs no looks.'],
      starter: {
        javascript: `function looksNeeded(n) {
  let looks = 0
  return looks
}
`,
      },
      tests: [
        { args: [0], returns: 0 },
        { args: [1], returns: 1 },
        { args: [2], returns: 2 },
        { args: [15], returns: 4 },
        { args: [16], returns: 5 },
        { args: [1000], returns: 10 },
        { args: [1000000], returns: 20 },
      ],
      hints: ['Each look leaves at most half of the range, rounded down.', 'Loop while n > 0: halve n with Math.floor(n / 2) and count one look.'],
      solutions: [
        {
          title: 'Halve until nothing is left',
          code: {
            javascript: `function looksNeeded(n) {
  let looks = 0
  while (n > 0) {
    n = Math.floor(n / 2)
    looks = looks + 1
  }
  return looks
}
`,
          },
          explanation:
            'In the worst case each look leaves the bigger half of what is left, which is at most n halved and rounded down. Counting halvings until nothing remains counts the looks. The answer is ⌊log₂ n⌋ + 1 for n from 1 upwards.',
          complexity: { time: 'O(log n) rounds of the loop.', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'binary-search',
    input: { numbers: [3, 8, 12, 19, 27, 33, 41, 56], target: 33 },
    intro: 'Searching eight sorted numbers for 33. Watch low, middle and high, and the half ruled out after each look.',
  },

  experiment: {
    visualizer: 'binary-search',
    intro: 'Choose a sorted array and a value. The result also says how many looks a linear search would need on the same array.',
    tasks: [
      'Search the fifteen-item array for each end. How many looks does each take?',
      'Search for a value that is not there. At most how many looks can fifteen items need?',
      'Type an array that is not sorted, such as 4, 9, 2, 7. What does the editor say, and what does it offer to do?',
      'Search a one-item array, then a two-item array, for something missing. How many looks each?',
      'Find a target that binary search finds in one look. Where in the array is it?',
    ],
  },

  quiz: [
    {
      id: 'binary-search-quiz-looks',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const items = [2, 4, 6, 8, 10, 12, 14]
let low = 0
let high = items.length - 1
let looks = 0

while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  looks = looks + 1
  if (items[middle] === 12) break
  if (items[middle] < 12) low = middle + 1
  else high = middle - 1
}

console.log(looks)
`,
      },
      answer: ['2'],
      why: 'The first middle is position 3, holding 8: too small, so low becomes 4. The next middle is (4 + 6) ÷ 2 = 5, holding 12. Two looks.',
    },
    {
      id: 'binary-search-quiz-thousand',
      type: 'choice',
      question: 'At most how many looks does binary search need on a sorted array of 1,000 elements?',
      options: [
        { text: '10', correct: true, why: '1,000 can be halved about 10 times before one element is left: ⌊log₂ 1000⌋ + 1 = 10.' },
        { text: '500', why: 'That is the average for linear search when the value is there.' },
        { text: '1,000', why: 'That is linear search’s worst case. Binary search rules out half each time.' },
        { text: '100', why: 'Halving shrinks much faster than that: 1000, 500, 250, 125, 62, 31, 15, 7, 3, 1.' },
      ],
    },
    {
      id: 'binary-search-quiz-condition',
      type: 'bug',
      question: 'This search should print 2, the position of 7. It prints -1. Which line is wrong?',
      code: {
        javascript: `const items = [2, 4, 7]
let low = 0
let high = items.length - 1
let found = -1

while (low < high) {
  const middle = Math.floor((low + high) / 2)
  if (items[middle] === 7) {
    found = middle
    break
  }
  if (items[middle] < 7) low = middle + 1
  else high = middle - 1
}

console.log(found)
`,
      },
      line: 6,
      fixed: {
        javascript: `const items = [2, 4, 7]
let low = 0
let high = items.length - 1
let found = -1

while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  if (items[middle] === 7) {
    found = middle
    break
  }
  if (items[middle] < 7) low = middle + 1
  else high = middle - 1
}

console.log(found)
`,
      },
      fixedPrints: ['2'],
      why: 'After the first look, low and high are both 2: one position is left. `low < high` is false, so the loop stops without looking at it. The range is empty only when low passes high, so the condition must be `low <= high`.',
    },
    {
      id: 'binary-search-quiz-blank',
      type: 'blank',
      question: 'The middle holds a value smaller than the target. Fill in the blank to move the search range.',
      code: {
        javascript: `const items = [3, 8, 12, 19, 27]
let low = 0
let high = items.length - 1

while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  if (items[middle] === 27) {
    console.log(middle)
    break
  } else if (items[middle] < 27) {
    low = ___
  } else {
    high = middle - 1
  }
}
`,
      },
      answers: ['middle + 1', '1 + middle'],
      prints: ['4'],
      why: 'The middle is too small, and so is everything before it, so the search range must start just after the middle. Starting at the middle itself would keep a position already ruled out.',
    },
    {
      id: 'binary-search-quiz-unsorted',
      type: 'choice',
      question: 'Binary search is run on [4, 9, 2, 7] to find 2. What happens?',
      options: [
        { text: 'It says -1, although 2 is there.', correct: true, why: 'The first middle, position 1, holds 9. 9 is bigger than 2, so it searches only position 0, and never looks at position 2.' },
        { text: 'It finds 2 at position 2.', why: 'It never looks at position 2: after seeing 9, it rules out everything from position 1 onwards.' },
        { text: 'It stops with an error.', why: 'Nothing in the code checks the order, so there is no error: just a wrong answer.' },
      ],
    },
    {
      id: 'binary-search-quiz-order',
      type: 'order',
      question: 'Put one round of binary search in order.',
      steps: [
        'Check that the search range is not empty.',
        'Work out the middle position of the search range.',
        'Compare the element there with the target.',
        'If it matches, stop: that is the answer.',
        'Otherwise move low or high past the middle, and start the next round.',
      ],
      why: 'Each round first checks there is something left, then looks at the middle, and either finishes or throws away the half that cannot hold the target.',
    },
  ],

  takeaways: [
    'Binary search needs a sorted array. On any other array it gives wrong answers without an error.',
    'It compares the target with the middle of the search range and throws away the half the target cannot be in.',
    'It needs at most ⌊log₂ n⌋ + 1 looks: 20 for a million elements. That is O(log n), with O(1) extra memory.',
    'Loop while low <= high, and always move low or high past the middle.',
    'Sorting costs more than one search, so binary search pays off when the same data is searched many times.',
  ],

  related: [
    { lesson: 'linear-search', why: 'The search that works in any order, and what binary search is measured against.' },
    { lesson: 'common-growth-rates', why: 'Where logarithmic growth was first met.' },
    { module: 'sorting', why: 'How to get an array into order in the first place.' },
    { module: 'binary-search-patterns', why: 'Finding the first or last copy, and searching for an answer instead of a value.' },
  ],
}
