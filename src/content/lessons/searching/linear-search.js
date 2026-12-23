// Lesson 1 of "Searching". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'linear-search',
  module: 'searching',
  title: 'Linear search: checking every locker',
  summary:
    'Looking at each element in turn until the one you want turns up is the simplest way to find something, and it works on any array at all.',

  terms: [
    {
      term: 'linear search',
      meaning: 'Finding a value by looking at the elements one at a time, from the first, until it turns up or the array runs out.',
    },
    {
      term: 'sorted',
      meaning: 'Arranged in order. In these lessons that means smallest first: every element is at least as big as the one before it.',
    },
  ],

  intro: [
    'An index takes you straight to a locker: give the number and you have the element, in one step. But most of the time you know what you want, not where it is. Is the name “Cara” in the class list, and if so, at which position? Has anybody scored exactly 100?',
    'Answering that is called searching. This lesson is about the most obvious way to search: start at the first element and look at each one in turn. It is so simple that it hardly seems worth a name, and yet it is the method behind several of JavaScript’s built-in tools, and the yardstick every cleverer method is measured against.',
  ],

  why: [
    'Finding things is one of the jobs computers do most. A shop checks whether a product code exists, a game checks whether a player is in a team, a phone looks for a contact as you type. Every one of those is a search.',
    'Before learning the clever methods, you need the plain one. It needs no preparation, it works on data in any order, and it is hard to get wrong. And once you can count what it costs, you can see exactly what the clever methods save, and what they ask for in return.',
  ],

  analogy: [
    'Someone has left a phone in one of the school lockers, and the caretaker has to find it. She knows nothing about where it might be, so she does the only thing she can: she opens locker 0 and looks. No phone. She closes it and opens locker 1. Then locker 2.',
    'If the phone is in locker 2, she stops there: there is no point opening the rest. If she reaches the last locker and has still not found it, she can say for certain that the phone is not in any locker. To be sure of that, she had to open every single one.',
    'She does not need the lockers to be in any particular order, and she does not need to know anything in advance. That is the strength of her method. Its weakness is the long walk when the phone is far down the corridor, or not there at all.',
  ],

  beginner: [
    'Looking at the elements one at a time, from the first, until the value turns up or the array runs out, is called **linear search**. It is a traversal that can stop early. Here it is as a function that hands back the index of the value, or -1 if it is not there:',
    {
      type: 'code',
      code: {
        javascript: `function linearSearch(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) {
      return i
    }
  }
  return -1
}

console.log(linearSearch([4, 9, 2, 7], 2))
console.log(linearSearch([4, 9, 2, 7], 5))
`,
      },
      caption: 'Prints 2, then -1.',
    },
    'The value being looked for is often called the target. The loop compares each element with it. The moment one matches, `return i` hands back that index and ends the whole function, so the rest of the array is never looked at. Only when the loop has looked at every element without a match does the function reach `return -1`.',
    'Why -1? The function must say “not found” somehow, and it should still give back a number, so that code using it always gets the same kind of answer. -1 can never be an index, because indexes start at 0, so it cannot be mistaken for a real position. JavaScript’s own `indexOf` uses the same convention.',
    'Linear search works whether or not the array is **sorted**, which means arranged in order. In these lessons, sorted means smallest first: every element is at least as big as the one before it. `[2, 4, 7, 9]` is sorted; `[4, 9, 2, 7]` is not. Linear search does not care: it looks at everything anyway.',
    {
      type: 'callout',
      kind: 'note',
      title: 'Strings work too',
      text: 'The same function finds text: `linearSearch([\'Ava\', \'Ben\', \'Cara\'], \'Cara\')` gives 2. `===` compares strings character by character, so “cara” would not match “Cara”.',
    },
  ],

  technical: [
    'Count the comparisons. If the target is at index k, linear search makes k + 1 of them: indexes 0 to k. In the best case it is at index 0: one comparison, whatever the length. In the worst case it is last, or missing: n comparisons for an array of n elements.',
    'So linear search is O(n) in the worst case and O(1) in the best. If the target is equally likely to be anywhere in the array, it is found after about n/2 comparisons on average, which is still linear: twice the array, twice the work. It needs only the counter, so its extra memory is O(1).',
    {
      type: 'table',
      head: ['Where the target is', 'Comparisons, for n elements', 'Growth'],
      rows: [
        ['At index 0', '1', 'O(1)'],
        ['At index k', 'k + 1', 'depends on k'],
        ['Last', 'n', 'O(n)'],
        ['Not there', 'n', 'O(n)'],
      ],
      caption: 'How many comparisons linear search makes',
    },
    'Several built-in methods are linear searches with a short name. `items.indexOf(x)` returns the first index holding x, or -1. `items.includes(x)` says only whether x is there. `items.find(test)` returns the first element for which a function says true. Each looks at the elements one by one, so each is O(n).',
    'A sorted array lets linear search stop early when the target is missing: once it passes an element bigger than the target, the target cannot come later. That halves the work on average, but the worst case is still n. The next lesson shows how a sorted array allows something far faster.',
  ],

  figures: [
    {
      figure: 'linear-scan',
      caption:
        'Linear search for 2 in [4, 9, 2, 7]. Positions 0 and 1 have been looked at and crossed out; position 2 matches, so the search stops there, and position 3 is never looked at.',
    },
  ],

  walkthrough: {
    intro: 'Checking whether a username is taken, and where it sits in the list of members.',
    code: {
      javascript: `const members = ['ava', 'ben', 'cara', 'dev', 'eli']
const wanted = 'dev'
let found = -1
let looks = 0

for (let i = 0; i < members.length; i++) {
  looks = looks + 1
  if (members[i] === wanted) {
    found = i
    break
  }
}

console.log(found)
console.log(looks)
`,
    },
    steps: [
      { lines: [1], text: 'Five usernames, at indexes 0 to 4, in no particular order.' },
      { lines: [2], text: 'The target: the username someone wants to check.' },
      { lines: [3], text: '`found` starts at -1, meaning “not found yet”, so if the loop never finds a match, -1 is the answer.' },
      { lines: [4], text: '`looks` counts the comparisons, so that the cost can be seen.' },
      { lines: [6, 7], text: 'The loop visits each index in turn and counts a look each time.' },
      {
        lines: [8, 10],
        text: 'At index 3 the username matches. `found` becomes 3, and `break` leaves the loop at once: index 4 is never looked at.',
      },
      { lines: [11, 12], text: 'The closing brackets end the `if` and the loop.' },
      { lines: [14, 15], text: 'Print the position, 3, and the number of looks it took, 4.' },
    ],
    output: ['3', '4'],
  },

  complexity: {
    time: {
      summary: 'One comparison for each element looked at: up to n of them.',
      best: 'The target is the first element: one comparison, however long the array is.',
      average: 'If the target is equally likely to be anywhere, about half the array is looked at: n/2 comparisons, which still grows in step with n.',
      worst: 'The target is last, or not there at all: every one of the n elements is looked at.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Each pass of the loop does one comparison, and the loop runs at most once per element.',
        'Only finding the target early can cut the work short, and nothing guarantees that.',
        'To be sure a value is missing, every element must be checked: there is no way to rule one out without looking at it.',
      ],
    },
    space: {
      summary: 'Only the counter, however long the array is.',
      growth: 'constant',
      why: ['The search builds nothing. It reads the array where it is and keeps one index.'],
    },
  },

  prosCons: {
    pros: [
      'It works on any array, in any order, with no preparation.',
      'It is short and hard to get wrong.',
      'It finds the first match, which is often the one wanted.',
      'It needs no extra memory.',
    ],
    cons: [
      'Its worst case grows in step with the array: a million elements can mean a million comparisons.',
      'Saying “not found” always costs the full n comparisons.',
      'Repeating it many times on the same array wastes work that preparing the array once would save.',
    ],
  },

  mistakes: [
    {
      title: 'Giving up after the first look',
      text: 'Putting `return -1` in an `else` inside the loop ends the search the first time an element does not match. The loop then never gets past index 0. “Not found” can only be decided after the loop has finished.',
      wrong: {
        javascript: `function linearSearch(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) {
      return i
    } else {
      return -1
    }
  }
}

console.log(linearSearch([4, 9, 2, 7], 2))
`,
      },
      right: {
        javascript: `function linearSearch(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) {
      return i
    }
  }
  return -1
}

console.log(linearSearch([4, 9, 2, 7], 2))
`,
      },
    },
    {
      title: 'Forgetting the “not found” answer',
      text: 'A function that only returns from inside the loop gives back `undefined` when the target is missing. Code that then does arithmetic with the answer gets `NaN`, far away from the real cause. Always end with an answer for the missing case.',
      wrong: {
        javascript: `function linearSearch(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) {
      return i
    }
  }
}

console.log(linearSearch([4, 9, 2, 7], 5))
`,
      },
      right: {
        javascript: `function linearSearch(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) {
      return i
    }
  }
  return -1
}

console.log(linearSearch([4, 9, 2, 7], 5))
`,
      },
    },
    {
      title: 'Treating -1 as a position',
      text: 'The answer -1 is a signal, not an index. `items[-1]` is `undefined`, so code that reads `items[linearSearch(items, x)]` without checking for -1 first quietly gets nothing. Check the answer before using it.',
    },
  ],

  applications: [
    { title: 'Find on a page', text: 'Pressing Ctrl+F in a browser or an editor looks through the text from the start for the letters you typed: a linear search through characters.' },
    { title: 'Short lists', text: 'Checking whether a move is in a list of five allowed moves, or a word is in a list of ten banned ones. For a handful of elements nothing is quicker to write, or quicker to run.' },
    { title: 'Data in no order', text: 'A list of messages in the order they arrived, or readings from a sensor, is not sorted. To find the first message from a certain person, a linear search is the only choice without preparing the data first.' },
  ],

  interview: [
    {
      id: 'linear-search-when',
      level: 'beginner',
      type: 'concept',
      question: 'Linear search is the slowest way to search a large array. When is it still the right choice?',
      expects:
        'When the array is small, when it is searched only once or twice, when it is in no order and putting it in order would cost more than the searches save, or when the test is something other than equality. Its worst case is O(n), but it needs no preparation.',
      approach: 'Weigh the cost of searching against the cost of preparing the data for a faster search.',
      steps: [
        'Linear search costs up to n comparisons, but nothing in advance.',
        'Faster methods need the data prepared first, for example sorted, and preparing costs more than one linear search.',
        'So for one search, or a few, on data that is not already prepared, linear search wins.',
        'For a small array, n comparisons is a handful anyway.',
        'It also handles searches such as “the first element above 50”, which do not fit a method built on equality.',
      ],
      why: 'The fastest search for a single question is the one that does not spend time preparing for questions that never come.',
      alternatives: ['If the same array is searched many times, preparing it once (sorting it, for example) makes every later search much cheaper.'],
      hints: ['What does a faster method need first?', 'How many searches will there be?'],
      followUps: ['How many searches make sorting first worth it?', 'What would you do if the array changes between searches?'],
    },
    {
      id: 'linear-search-last',
      level: 'beginner',
      type: 'coding',
      question: 'Write a function that returns the index of the last element equal to a target, or -1 if there is none.',
      expects:
        'A loop that runs from the last index down to 0 and returns at the first match, which is the last one in the array; -1 after the loop. O(n) time in the worst case, O(1) space.',
      approach: 'The first match found from the end is the last match in the array.',
      steps: [
        'Start the counter at `items.length - 1`, the last index.',
        'Count down while the counter is at least 0.',
        'Return the counter as soon as the element matches.',
        'If the loop ends, return -1.',
      ],
      code: {
        javascript: `function lastIndexOf(items, target) {
  for (let i = items.length - 1; i >= 0; i--) {
    if (items[i] === target) {
      return i
    }
  }
  return -1
}

console.log(lastIndexOf([3, 8, 5, 8, 1], 8))
`,
      },
      why: 'Searching backwards meets the elements in reverse order, so the first match it meets is the one nearest the end.',
      complexity: { time: 'O(n) in the worst case, O(1) in the best.', space: 'O(1).' },
      alternatives: ['Search forwards and remember the latest match instead of returning: always n comparisons.', 'JavaScript has `items.lastIndexOf(target)` built in.'],
      hints: ['Which match would you meet first if you started at the end?', 'Where should the counter start, and when should the loop stop?'],
      followUps: ['Which is better on average, and why?', 'How would you return every index that matches?'],
      run: {
        kind: 'function',
        functionName: 'lastIndexOf',
        starter: {
          javascript: `function lastIndexOf(items, target) {
  // Return the index of the last element equal to target, or -1 if there is none.
  return -1
}
`,
        },
        tests: [
          { args: [[3, 8, 5, 8, 1], 8], returns: 3 },
          { args: [[3, 8, 5], 4], returns: -1 },
          { args: [[], 1], returns: -1 },
          { args: [[7], 7], returns: 0 },
          { args: [[2, 2, 2], 2], returns: 2 },
          { args: [[9, 1, 4], 9], returns: 0 },
        ],
      },
    },
    {
      id: 'linear-search-count',
      level: 'beginner',
      type: 'output',
      question: 'How many comparisons does this make, and what does it print?',
      snippet: {
        javascript: `const items = [6, 1, 8, 3]
let comparisons = 0
let answer = -1

for (let i = 0; i < items.length; i++) {
  comparisons = comparisons + 1
  if (items[i] === 5) {
    answer = i
    break
  }
}

console.log(answer)
console.log(comparisons)
`,
      },
      expects: 'It prints -1, then 4: 5 is not there, so every one of the four elements is compared. The candidate should say that a missing value always costs n comparisons.',
      approach: 'Follow the loop one index at a time, and ask whether the break ever runs.',
      steps: ['No element is 5, so the `if` is never true and `break` never runs.', 'The loop runs for all four indexes, counting four comparisons.', '`answer` keeps its starting value, -1.', 'It prints -1, then 4.'],
      why: 'Proving a value is absent means ruling out every element, and each one has to be looked at to be ruled out.',
      alternatives: ['If the array were sorted, the search could stop at 6, the first element bigger than 5. Here it is not sorted, so it cannot.'],
      hints: ['Is 5 in the array?', 'Does break ever run?'],
      followUps: ['What is printed if the target is 8?', 'What if the array were [1, 3, 6, 8] and you could use that order?'],
    },
  ],

  exercises: [
    {
      id: 'linear-search-first-above',
      title: 'The first one over the line',
      level: 'beginner',
      kind: 'function',
      functionName: 'firstAbove',
      prompt: [
        'Write a function `firstAbove(items, limit)` that returns the index of the first element greater than `limit`.',
        'If no element is greater, return -1. Stop as soon as you find one.',
      ],
      examples: [
        { input: 'firstAbove([4, 9, 2, 7], 5)', output: '1' },
        { input: 'firstAbove([4, 9, 2, 7], 9)', output: '-1', note: 'Nothing is greater than 9: equal does not count.' },
      ],
      constraints: ['Return an index, not a value.', 'Greater than, not greater than or equal.'],
      starter: {
        javascript: `function firstAbove(items, limit) {
  return -1
}
`,
      },
      tests: [
        { args: [[4, 9, 2, 7], 5], returns: 1 },
        { args: [[4, 9, 2, 7], 9], returns: -1 },
        { args: [[4, 9, 2, 7], 3], returns: 0 },
        { args: [[], 0], returns: -1 },
        { args: [[1, 2, 3, 10], 3], returns: 3 },
        { args: [[5, 5, 6], 5], returns: 2 },
      ],
      hints: ['It is a linear search with a different test.', 'Return inside the loop; return -1 after it.'],
      solutions: [
        {
          title: 'Linear search with a different test',
          code: {
            javascript: `function firstAbove(items, limit) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] > limit) {
      return i
    }
  }
  return -1
}
`,
          },
          explanation:
            'The shape is exactly linear search; only the comparison changes from `===` to `>`. The first element that passes the test ends the function, so later ones are never looked at. If none passes, the loop finishes and the function says -1.',
          complexity: { time: 'O(n) in the worst case, O(1) in the best.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'linear-search-all-positions',
      title: 'Every place it appears',
      level: 'beginner',
      kind: 'function',
      functionName: 'positionsOf',
      prompt: [
        'Write a function `positionsOf(items, target)` that returns an array of every index where `target` appears, in order.',
        'If it never appears, return an empty array.',
      ],
      examples: [
        { input: 'positionsOf([3, 8, 5, 8, 1], 8)', output: '[1, 3]' },
        { input: 'positionsOf([3, 8, 5], 4)', output: '[]' },
      ],
      constraints: ['Keep the indexes in the order they appear.', 'This time the search cannot stop early.'],
      starter: {
        javascript: `function positionsOf(items, target) {
  const found = []
  return found
}
`,
      },
      tests: [
        { args: [[3, 8, 5, 8, 1], 8], returns: [1, 3] },
        { args: [[3, 8, 5], 4], returns: [] },
        { args: [[7, 7, 7], 7], returns: [0, 1, 2] },
        { args: [[], 7], returns: [] },
        { args: [[1, 2, 3], 3], returns: [2] },
      ],
      hints: ['You need every match, so the loop must visit every element.', 'Push each matching index onto a new array.'],
      solutions: [
        {
          title: 'Collect, do not stop',
          code: {
            javascript: `function positionsOf(items, target) {
  const found = []
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) {
      found.push(i)
    }
  }
  return found
}
`,
          },
          explanation:
            'Wanting every match changes one thing: there is no early stop, so the loop always visits all n elements. Each matching index is added to the end of `found`, which keeps them in order.',
          complexity: { time: 'O(n): every element is looked at.', space: 'O(n) at most, for the indexes found.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'linear-search',
    input: { numbers: [4, 9, 2, 7], target: 2 },
    intro: 'Searching for 2. Watch each position being looked at and crossed out, until the match ends the search.',
  },

  experiment: {
    visualizer: 'linear-search',
    intro: 'Choose an array and a value to find. Count the looks each search takes.',
    tasks: [
      'Search for the first element of the array. How many looks does it take?',
      'Search for the last element, then for a value that is not there. Which takes more looks, or do they take the same?',
      'Put a value in the array twice and search for it. Which position is reported?',
      'Make the array twice as long and search for a missing value again. What happens to the number of looks?',
      'Sort your array, smallest first, and search for something missing. Does this search stop any earlier?',
    ],
  },

  quiz: [
    {
      id: 'linear-search-quiz-output',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const items = [5, 3, 8, 3]
let looks = 0
let found = -1

for (let i = 0; i < items.length; i++) {
  looks = looks + 1
  if (items[i] === 3) {
    found = i
    break
  }
}

console.log(found)
console.log(looks)
`,
      },
      answer: ['1', '2'],
      why: 'The first 3 is at index 1, found on the second look. `break` stops the loop there, so the second 3 is never reached.',
    },
    {
      id: 'linear-search-quiz-missing',
      type: 'choice',
      question: 'Linear search looks for a value that is not in an array of 500 elements. How many comparisons does it make?',
      options: [
        { text: '500', correct: true, why: 'Every element must be ruled out, and an element can only be ruled out by looking at it.' },
        { text: '250', why: 'Half the array is the average when the value is there. A missing value is always the worst case.' },
        { text: '1', why: 'One comparison is the best case, when the value is first.' },
        { text: 'About 9', why: 'That would need a sorted array and a much cleverer method. Linear search looks at elements one by one.' },
      ],
    },
    {
      id: 'linear-search-quiz-start',
      type: 'bug',
      question: 'This search should print 0, the index of 4. It prints -1. Which line is wrong?',
      code: {
        javascript: `function find(items, target) {
  for (let i = 1; i < items.length; i++) {
    if (items[i] === target) {
      return i
    }
  }
  return -1
}

console.log(find([4, 9, 7], 4))
`,
      },
      line: 2,
      fixed: {
        javascript: `function find(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) {
      return i
    }
  }
  return -1
}

console.log(find([4, 9, 7], 4))
`,
      },
      fixedPrints: ['0'],
      why: 'The counter starts at 1, so index 0, where the 4 is, is never looked at. A linear search starts at the first element, index 0.',
    },
    {
      id: 'linear-search-quiz-blank',
      type: 'blank',
      question: 'Fill in the blank so that the function says -1 when the target is missing.',
      code: {
        javascript: `function find(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) {
      return i
    }
  }
  return ___
}

console.log(find([4, 9, 7], 5))
`,
      },
      answers: ['-1'],
      prints: ['-1'],
      why: 'The last line runs only when the loop has looked at every element without a match, which is exactly when the answer is “not found”.',
    },
    {
      id: 'linear-search-quiz-sorted',
      type: 'choice',
      question: 'Which of these arrays is sorted, in the sense these lessons use?',
      options: [
        { text: '[2, 5, 5, 9]', correct: true, why: 'Every element is at least as big as the one before it. Equal neighbours are allowed.' },
        { text: '[9, 5, 5, 2]', why: 'This is in order, but largest first. In these lessons sorted means smallest first.' },
        { text: '[2, 9, 5, 5]', why: '5 comes after 9 and is smaller, so this is not in order.' },
      ],
    },
    {
      id: 'linear-search-quiz-order',
      type: 'order',
      question: 'Put the steps of linear search in order.',
      steps: [
        'Start at index 0.',
        'Compare the element there with the target.',
        'If they match, the answer is this index: stop.',
        'Otherwise move to the next index and compare again.',
        'If the array runs out, the answer is -1.',
      ],
      why: 'Each element is compared once, from the first, and the search ends either at a match or after the last element.',
    },
  ],

  takeaways: [
    'Linear search looks at the elements one at a time, from the first, until the target turns up or the array runs out.',
    'It returns the index of the first match, or -1 for “not found”, because -1 can never be an index.',
    'It is O(n) in the worst case and O(1) in the best, with O(1) extra memory.',
    'A missing value always costs all n comparisons.',
    'It works on any array, sorted or not; indexOf, includes and find are linear searches.',
  ],

  related: [
    { lesson: 'binary-search', why: 'A far faster search, for an array that is sorted.' },
    { lesson: 'array-traversal', why: 'The traversal that linear search is built from.' },
    { lesson: 'best-average-worst', why: 'Why one search can be fast and another slow on the same array.' },
  ],
}
