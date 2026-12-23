// Lesson 3 of "Backtracking". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'permutations',
  module: 'backtracking',
  title: 'Permutations: every possible order',
  summary:
    'A permutation is one ordering of a list. Backtracking builds every one by filling one place at a time with an item not used yet, which gives n! orderings for n items.',

  terms: [
    {
      term: 'permutation',
      meaning: 'One way of putting all the items of a list in an order. A list of n different items has n factorial permutations.',
    },
  ],

  intro: [
    'The last lesson chose which items to take. This one keeps every item and chooses the order instead: every way of lining up the items of a list.',
    'The method is the same choose, explore and undo, with one new piece: a mark on every item already placed, so that nothing is used twice. And the numbers grow even faster than for subsets: three items have six orders, ten have over three and a half million.',
  ],

  why: [
    'Lots of questions are about order. In what order should a delivery van visit five addresses to drive the least? In how many ways can the runners in a race finish? Which seating plan keeps certain guests apart? Which arrangements of the letters in a word are real words?',
    'When the list is short, trying every order is a sure way to find the best one or to count them. Knowing how fast the number of orders grows also tells you when trying them all is hopeless, and a smarter method is needed.',
  ],

  analogy: [
    'Three friends, Ana, Ben and Cara, want a photo of themselves in a row, and they want one of every possible row. For the place on the left, any of the three can stand there. Once someone is on the left, two are left for the middle. Once the middle is filled, the last person goes on the right: no choice left.',
    'To get every photo, you fix the left place, try each person in the middle, and after each photo, swap the middle person for the other one. When both middles have been tried, you change who is on the left and start the middle again. 3 × 2 × 1 = 6 photos.',
  ],

  beginner: [
    'Each ordering of all the items of a list is a **permutation**. The permutations of [1, 2, 3] are [1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2] and [3, 2, 1].',
    'To build them, fill the places one at a time, like the photo. For each place, try every item that has not been used yet. An array of marks, `used`, says which items are already placed.',
    {
      type: 'code',
      code: {
        javascript: `const items = [1, 2, 3]
const used = [false, false, false]
const current = []

function arrange() {
  if (current.length === items.length) {
    console.log(current.join(' '))
    return
  }
  for (let i = 0; i < items.length; i++) {
    if (used[i]) {
      continue
    }
    used[i] = true
    current.push(items[i])
    arrange()
    current.pop()
    used[i] = false
  }
}

arrange()
`,
      },
      caption: 'Prints 1 2 3, then 1 3 2, then 2 1 3, then 2 3 1, then 3 1 2, then 3 2 1.',
    },
    'Lines 14 and 15 make the choice: mark item i as used and put it in the next place. Line 16 explores every way of filling the places that are left. Lines 17 and 18 undo the choice, so that item i is free again when the loop tries the next item in this place. When every place is filled, the arrangement is complete and is printed.',
    '`continue` on line 12 skips an item that is already placed, without leaving the loop. That is what stops an arrangement from using the same item twice.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the photo',
      text: 'Each call fills one place in the row. The loop tries each friend who is not in the photo yet. Undoing the choice is that friend stepping back out of the row so that the next friend can try the same place.',
    },
  ],

  technical: [
    'The first place has n choices, the second n − 1, the third n − 2, down to 1 for the last. So there are n × (n − 1) × ... × 1 permutations, which is n factorial, written n!. That is factorial growth, the fastest of the common growth rates.',
    {
      type: 'table',
      head: ['Items', 'Permutations (n!)'],
      rows: [
        ['3', '6'],
        ['5', '120'],
        ['8', '40,320'],
        ['10', '3,628,800'],
        ['13', '6,227,020,800'],
      ],
      caption: 'Worked out by multiplying',
    },
    'The tree of choices is n levels deep, so only n + 1 calls are ever on the call stack at once, and the memory is small: the current arrangement and the marks. The time is the problem: there are n! ends to the tree, and each takes n steps to print, so O(n × n!).',
    'Each call loops over all n items to find the unused ones, so the calls near the bottom of the tree do some wasted looking. A neater method swaps items inside one array: put each item in turn into the current place by swapping, arrange the rest, then swap back. It needs no marks, but the order the permutations come out in is different.',
    'When the list holds equal items, such as the letters of "aab", the method above prints the same arrangement more than once, because it treats the two a’s as different items. To print each arrangement once, skip an item if an equal item has already been tried in the same place by this call.',
  ],

  figures: [
    {
      figure: 'permutation-tree',
      caption:
        'Every order of [1, 2, 3]. The first place can take any of the 3 items; the second, either of the 2 left; the last item fills the third place. 3 × 2 × 1 = 6 orders.',
    },
  ],

  walkthrough: {
    intro: 'Every arrangement of the letters of a short word, built one letter at a time.',
    code: {
      javascript: `const letters = ['c', 'a', 't']
const used = [false, false, false]
const word = []

function arrange() {
  if (word.length === letters.length) {
    console.log(word.join(''))
    return
  }
  for (let i = 0; i < letters.length; i++) {
    if (used[i]) {
      continue
    }
    used[i] = true
    word.push(letters[i])
    arrange()
    word.pop()
    used[i] = false
  }
}

arrange()
`,
    },
    steps: [
      { lines: [1, 3], text: 'Three letters, a mark for each saying whether it is used, and the word being built.' },
      { lines: [22], text: 'The program calls arrange with nothing placed.' },
      { lines: [10, 13], text: 'The loop goes through the letters. A letter that is already in the word is skipped.' },
      { lines: [14, 15], text: 'c is free: mark it used and put it first. The word is now c.' },
      { lines: [16], text: 'arrange is called to fill the rest. It tries a, then t, and calls itself again for the last place.' },
      { lines: [5, 9], text: 'When the word has three letters it is complete: print it and return. The first one printed is cat.' },
      { lines: [17, 18], text: 'Back in the call that placed t, undo: take t off and mark it free. That call has no other letter left to try, so it returns, and the call that placed a undoes a and tries t instead: cta.' },
      { lines: [10], text: 'When every letter has been tried after c, c itself is undone and a goes first: act, atc. Then t: tca, tac.' },
      { lines: [22], text: 'All six arrangements have been printed and every call has finished.' },
    ],
    output: ['cat', 'cta', 'act', 'atc', 'tca', 'tac'],
  },

  complexity: {
    time: {
      summary: 'n choices for the first place, n − 1 for the next, down to 1: n! orders, each built and printed.',
      best: 'There is no lucky list: every one of the n! orders is built.',
      average: 'n! complete orders, each taking n steps to print: O(n × n!).',
      worst: 'The same: the tree of choices is the same shape for every list of n items.',
      growth: { best: 'factorial', average: 'factorial', worst: 'factorial' },
      why: [
        'Each place multiplies the number of paths by the number of items still free.',
        'So the number of complete orders is n × (n − 1) × ... × 1 = n!.',
        'Each is printed in n steps, and the calls above the ends add fewer than that again, so the total is O(n × n!).',
      ],
    },
    space: {
      summary: 'One path at a time: n + 1 calls, the current order and the marks.',
      growth: 'linear',
      why: [
        'The tree of choices is n levels deep, so at most n + 1 calls are on the call stack.',
        'The current order and the used marks hold at most n entries each.',
        'Storing every permutation instead of printing it would take O(n × n!) memory.',
      ],
    },
  },

  prosCons: {
    pros: [
      'It builds every order exactly once, for a list of different items.',
      'It only ever keeps one order and its marks in memory.',
      'Rules about which orders are allowed can be checked as each place is filled, giving up on a path early.',
    ],
    cons: [
      'n! grows so fast that more than about ten items is out of reach.',
      'Equal items make the same order come out more than once, unless the method skips them.',
      'Both the marks and the current order must be undone exactly, or later orders come out wrong.',
    ],
  },

  mistakes: [
    {
      title: 'Not freeing the item again',
      text: 'Without `used[i] = false` after exploring, an item stays marked after its first use. Every later path finds too few free items, and only the very first order is printed.',
      wrong: {
        javascript: `const items = [1, 2, 3]
const used = [false, false, false]
const current = []

function arrange() {
  if (current.length === items.length) {
    console.log(current.join(' '))
    return
  }
  for (let i = 0; i < items.length; i++) {
    if (used[i]) {
      continue
    }
    used[i] = true
    current.push(items[i])
    arrange()
    current.pop()
  }
}

arrange()
`,
      },
      right: {
        javascript: `const items = [1, 2, 3]
const used = [false, false, false]
const current = []

function arrange() {
  if (current.length === items.length) {
    console.log(current.join(' '))
    return
  }
  for (let i = 0; i < items.length; i++) {
    if (used[i]) {
      continue
    }
    used[i] = true
    current.push(items[i])
    arrange()
    current.pop()
    used[i] = false
  }
}

arrange()
`,
      },
    },
    {
      title: 'Forgetting that equal items repeat',
      text: 'The two b’s in "abb" are different items to the method, so it prints abb, abb, bab, bba, bab, bba: six lines for three different arrangements. Count distinct arrangements, or skip an equal item already tried in the same place.',
    },
    {
      title: 'Running it on too many items',
      text: 'Twelve items already have 479,001,600 orders. A method that tries every order is only for short lists; for longer ones, look for rules that rule out most orders early, or a method that does not need them all.',
    },
  ],

  applications: [
    {
      title: 'Delivery routes',
      text: 'With a handful of stops, a program can try every order of visiting them and keep the shortest route. With dozens of stops, there are far too many orders, and other methods are used.',
    },
    {
      title: 'Word puzzles',
      text: 'Finding every word that can be made from a set of letters starts from the arrangements of those letters, checking each against a word list, and giving up early on beginnings that no word has.',
    },
    {
      title: 'Testing',
      text: 'When a program must work whatever order its inputs arrive in, testers run it on every order of a few inputs to make sure the result never changes.',
    },
  ],

  interview: [
    {
      id: 'permutations-count',
      level: 'beginner',
      type: 'concept',
      question: 'How many permutations does a list of n different items have, and why?',
      expects:
        'n factorial. The first place can hold any of n items, the second any of the n − 1 left, and so on down to 1 for the last place. Multiplying the choices gives n × (n − 1) × ... × 1.',
      approach: 'Fill the places one at a time and count the choices for each.',
      steps: [
        'The first place has n possible items.',
        'Whichever is chosen, n − 1 are left for the second place.',
        'Each place has one fewer choice than the one before, down to 1.',
        'Every combination of choices is a different order: n × (n − 1) × ... × 1 = n!.',
      ],
      why: 'Each choice is independent of how the earlier ones were made, only of how many were made, so the counts multiply.',
      alternatives: [],
      hints: ['How many items can go in the first place?', 'And in the second, once the first is chosen?'],
      followUps: ['How many permutations does "aab" have if equal letters are not told apart?', 'How many orders of 3 items can be chosen from 10?'],
    },
    {
      id: 'permutations-generate',
      level: 'intermediate',
      type: 'coding',
      question: 'Write a function that returns every permutation of a string with different letters. Write it as `allOrders(word)`, returning an array of strings in any order: the starter’s `sortedOrders` sorts them before the tests compare.',
      expects:
        'Backtracking: for each place, try every unused letter, mark it, recurse, unmark it, and save the word when it is full. O(n × n!) time and output. Mention the used marks and the undo.',
      approach: 'Build the word one place at a time from the letters not used yet.',
      steps: [
        'Keep used marks, the letters placed so far and a list of results.',
        'If every place is filled, save the word.',
        'Otherwise loop over the letters: skip used ones; mark, place, recurse, remove, unmark.',
      ],
      code: {
        javascript: `function allOrders(word) {
  const found = []
  const used = word.split('').map(() => false)
  const current = []

  function arrange() {
    if (current.length === word.length) {
      found.push(current.join(''))
      return
    }
    for (let i = 0; i < word.length; i++) {
      if (used[i]) continue
      used[i] = true
      current.push(word[i])
      arrange()
      current.pop()
      used[i] = false
    }
  }

  arrange()
  return found
}

// Helper: do not change this. It sorts the words, so any order is accepted.
function sortedOrders(word) {
  return allOrders(word).sort()
}

console.log(allOrders('abc'))
`,
      },
      why: 'Each path through the choices places every letter once, and each different path gives a different word, so every permutation is found exactly once.',
      complexity: { time: 'O(n × n!).', space: 'O(n × n!) for the results.' },
      alternatives: ['Swap letters inside one array instead of keeping marks.', 'Build from the permutations of the word without its first letter, inserting that letter at every position.'],
      hints: ['How do you know which letters are still free?', 'What must happen after the recursive call returns?'],
      run: {
        kind: 'function',
        functionName: 'sortedOrders',
        starter: {
          javascript: `function allOrders(word) {
  // Return every order of the letters of word, each as a string, in any order.
  return [word]
}

// Helper: do not change this. It sorts the words, so any order is accepted.
function sortedOrders(word) {
  return allOrders(word).sort()
}
`,
        },
        tests: [
          { args: ['ab'], returns: ['ab', 'ba'] },
          { args: ['a'], returns: ['a'] },
          { args: ['abc'], returns: ['abc', 'acb', 'bac', 'bca', 'cab', 'cba'] },
          { args: ['cat'], returns: ['act', 'atc', 'cat', 'cta', 'tac', 'tca'] },
        ],
      },
      followUps: ['How would you skip repeated words when letters repeat?', 'How would you stop as soon as one order passes a test?'],
    },
    {
      id: 'permutations-duplicates',
      level: 'advanced',
      type: 'concept',
      question: 'The letters of a word may repeat. How would you list each different arrangement only once, without making them all and removing repeats?',
      expects:
        'Sort the letters, and in each call skip a letter if it equals the letter just before it and that earlier equal letter is not currently used, so that equal letters are always placed in their original order. Or, in each call, keep the letters already tried in this place and skip a repeat. Either way, equal letters never start two identical branches.',
      approach: 'Find where the repeats come from: the same letter value tried twice in the same place.',
      steps: [
        'Repeats happen when two equal letters are each tried in the same place, starting two identical branches of the tree.',
        'In each call, remember which letter values have already been tried in this place.',
        'Skip a letter whose value is already in that set.',
        'Each different arrangement is now reached by exactly one path.',
      ],
      why: 'Two branches that put the same letter in the same place, with the same letters left over, produce exactly the same arrangements, so only one of them is needed.',
      alternatives: ['Generate everything and keep the different words: simple, but it does all the repeated work first.'],
      hints: ['Where in the tree do the repeats start?', 'What if each call remembered the letters it has already placed in its own place?'],
      followUps: ['How many different arrangements does "banana" have?', 'Why does sorting first help?'],
    },
  ],

  exercises: [
    {
      id: 'permutations-all-orders',
      title: 'Every order of the letters',
      level: 'intermediate',
      kind: 'function',
      functionName: 'allOrders',
      prompt: [
        'Write a function `allOrders(word)` that returns an array of every arrangement of the letters of `word`.',
        'Fill the places from the left, trying the letters in the order they appear in the word: for "cat" that gives ["cat", "cta", "act", "atc", "tca", "tac"].',
      ],
      examples: [
        { input: "allOrders('ab')", output: "['ab', 'ba']" },
        { input: "allOrders('')", output: "['']", note: 'The empty word has one arrangement: itself.' },
      ],
      constraints: ['The word has 0 to 5 different letters.'],
      starter: {
        javascript: `function allOrders(word) {
  return [word]
}
`,
      },
      tests: [
        { args: ['ab'], returns: ['ab', 'ba'] },
        { args: ['cat'], returns: ['cat', 'cta', 'act', 'atc', 'tca', 'tac'] },
        { args: ['a'], returns: ['a'] },
        { args: [''], returns: [''] },
        {
          args: ['abcd'],
          returns: ['abcd', 'abdc', 'acbd', 'acdb', 'adbc', 'adcb', 'bacd', 'badc', 'bcad', 'bcda', 'bdac', 'bdca', 'cabd', 'cadb', 'cbad', 'cbda', 'cdab', 'cdba', 'dabc', 'dacb', 'dbac', 'dbca', 'dcab', 'dcba'],
        },
      ],
      hints: [
        'Keep a mark for each letter saying whether it is in the word being built.',
        'When the word being built is as long as the original, save it.',
        'Mark, add, recurse, remove, unmark: in that order.',
      ],
      solutions: [
        {
          title: 'Marks for the letters used',
          code: {
            javascript: `function allOrders(word) {
  const found = []
  const used = word.split('').map(() => false)
  const current = []

  function arrange() {
    if (current.length === word.length) {
      found.push(current.join(''))
      return
    }
    for (let i = 0; i < word.length; i++) {
      if (used[i]) {
        continue
      }
      used[i] = true
      current.push(word[i])
      arrange()
      current.pop()
      used[i] = false
    }
  }

  arrange()
  return found
}
`,
          },
          explanation:
            'Each call fills the next place with every letter not yet used, in the order of the word, so the arrangements come out in the order asked for. Undoing both the mark and the letter after each recursive call frees that letter for the next try.',
          complexity: { time: 'O(n × n!).', space: 'O(n × n!) for the answer.' },
        },
        {
          title: 'The letters that are left, passed down',
          code: {
            javascript: `function allOrders(word) {
  if (word.length <= 1) {
    return [word]
  }
  const found = []
  for (let i = 0; i < word.length; i++) {
    const rest = word.slice(0, i) + word.slice(i + 1)
    for (const order of allOrders(rest)) {
      found.push(word[i] + order)
    }
  }
  return found
}
`,
          },
          explanation:
            'Every arrangement starts with one of the letters, followed by an arrangement of the others. So for each letter in turn, put it first and attach every arrangement of the remaining letters, which a recursive call returns. Nothing is shared, so nothing needs undoing.',
          complexity: { time: 'O(n × n!).', space: 'O(n × n!).' },
        },
      ],
    },
    {
      id: 'permutations-distinct',
      title: 'Different arrangements only',
      level: 'advanced',
      kind: 'function',
      functionName: 'countDistinct',
      prompt: [
        'The letters of a word may repeat. Write a function `countDistinct(word)` that returns how many different arrangements its letters have.',
        '"aab" has three: aab, aba and baa. Six permutations are made if the two a’s are treated as different, but only three different words.',
      ],
      examples: [
        { input: "countDistinct('aab')", output: '3' },
        { input: "countDistinct('cat')", output: '6' },
        { input: "countDistinct('aaa')", output: '1' },
      ],
      constraints: ['The word has 0 to 6 lower-case letters.'],
      starter: {
        javascript: `function countDistinct(word) {
  return word.length
}
`,
      },
      tests: [
        { args: ['aab'], returns: 3 },
        { args: ['cat'], returns: 6 },
        { args: ['aaa'], returns: 1 },
        { args: [''], returns: 1 },
        { args: ['abab'], returns: 6 },
        { args: ['banana'], returns: 60 },
      ],
      hints: [
        'One way: build every arrangement and count the different ones.',
        'A better way: in each call, keep the letters already tried in this place, and skip a letter already in that list.',
        'Then every path is a different word, and you can just count the paths.',
      ],
      solutions: [
        {
          title: 'Skip a letter already tried in this place',
          code: {
            javascript: `function countDistinct(word) {
  const used = word.split('').map(() => false)

  function count(placed) {
    if (placed === word.length) {
      return 1
    }
    let total = 0
    const tried = []
    for (let i = 0; i < word.length; i++) {
      if (used[i] || tried.includes(word[i])) {
        continue
      }
      tried.push(word[i])
      used[i] = true
      total = total + count(placed + 1)
      used[i] = false
    }
    return total
  }

  return count(0)
}
`,
          },
          explanation:
            'Putting an equal letter in the same place twice would start two identical branches. Each call keeps the letter values it has already placed in its own place and skips repeats, so every path is a different word and the ends can simply be counted.',
          complexity: { time: 'Proportional to the number of different arrangements, times n.', space: 'O(n).' },
        },
        {
          title: 'Build them all, keep the different ones',
          code: {
            javascript: `function countDistinct(word) {
  const words = []
  const used = word.split('').map(() => false)
  const current = []

  function arrange() {
    if (current.length === word.length) {
      const made = current.join('')
      if (!words.includes(made)) {
        words.push(made)
      }
      return
    }
    for (let i = 0; i < word.length; i++) {
      if (used[i]) {
        continue
      }
      used[i] = true
      current.push(word[i])
      arrange()
      current.pop()
      used[i] = false
    }
  }

  arrange()
  return words.length
}
`,
          },
          explanation:
            'Simpler to write: make every permutation, and only keep a word that is not in the list yet. It does all the repeated work first and then checks a growing list each time, so it is much slower for words with many repeated letters.',
          complexity: { time: 'O(n × n!) to build them, plus the checks.', space: 'O(n × number of different words).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'permutations',
    input: { items: [1, 2, 3] },
    intro: 'Every order of [1, 2, 3]. Watch each call fill one place with an item that is still free, and the undo that frees it again for the next try.',
  },

  experiment: {
    visualizer: 'permutations',
    intro: 'Change the items and build their orders again. Used items are shaded in the array; the tree shows every choice.',
    tasks: [
      'Predict how many orders [1, 2] has, then [1, 2, 3]. Check both. What would four items give?',
      'Use [4, 4, 5]. How many lines are printed, and how many of them are different?',
      'Find the first undo step. Which item is freed, and what is the arrangement just after?',
      'What is the most calls on the call stack at once for three items? Why that number?',
    ],
  },

  quiz: [
    {
      id: 'permutations-quiz-two',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const letters = ['x', 'y']
const used = [false, false]
const word = []

function arrange() {
  if (word.length === 2) {
    console.log(word.join(''))
    return
  }
  for (let i = 0; i < 2; i++) {
    if (used[i]) {
      continue
    }
    used[i] = true
    word.push(letters[i])
    arrange()
    word.pop()
    used[i] = false
  }
}

arrange()
`,
      },
      answer: ['xy', 'yx'],
      why: 'x is tried first in the first place, leaving y for the second: xy. Then x is undone, y goes first and x second: yx.',
    },
    {
      id: 'permutations-quiz-count',
      type: 'choice',
      question: 'How many permutations does a list of 4 different items have?',
      options: [
        { text: '24', correct: true, why: '4 choices for the first place, 3 for the second, 2 for the third, 1 for the last: 4 × 3 × 2 × 1 = 24.' },
        { text: '16', why: 'That is 4 × 4, as if every place could hold any item. Each item can only be used once.' },
        { text: '10', why: 'That is 4 + 3 + 2 + 1. The choices multiply, they do not add.' },
        { text: '256', why: 'That is 4 to the power 4, which again lets items repeat.' },
      ],
    },
    {
      id: 'permutations-quiz-unmark',
      type: 'bug',
      question: 'This should print the 6 orders of 1, 2, 3. It prints only 1 2 3. Which line is wrong?',
      code: {
        javascript: `const items = [1, 2, 3]
const used = [false, false, false]
const current = []

function arrange() {
  if (current.length === items.length) {
    console.log(current.join(' '))
    return
  }
  for (let i = 0; i < items.length; i++) {
    if (used[i]) {
      continue
    }
    used[i] = true
    current.push(items[i])
    arrange()
    current.pop()
    used[i] = true
  }
}

arrange()
`,
      },
      line: 18,
      fixed: {
        javascript: `const items = [1, 2, 3]
const used = [false, false, false]
const current = []

function arrange() {
  if (current.length === items.length) {
    console.log(current.join(' '))
    return
  }
  for (let i = 0; i < items.length; i++) {
    if (used[i]) {
      continue
    }
    used[i] = true
    current.push(items[i])
    arrange()
    current.pop()
    used[i] = false
  }
}

arrange()
`,
      },
      fixedPrints: ['1 2 3', '1 3 2', '2 1 3', '2 3 1', '3 1 2', '3 2 1'],
      why: 'Line 18 should free the item again after exploring. Leaving it marked true means that after the first order, every item stays used, so no other order can be built.',
    },
    {
      id: 'permutations-quiz-skip',
      type: 'blank',
      question: 'Fill in the gap so that an item already placed is skipped, and the program prints ab and ba.',
      code: {
        javascript: `const items = ['a', 'b']
const used = [false, false]
const current = []

function arrange() {
  if (current.length === 2) {
    console.log(current.join(''))
    return
  }
  for (let i = 0; i < 2; i++) {
    if (used[i]) {
      ___
    }
    used[i] = true
    current.push(items[i])
    arrange()
    current.pop()
    used[i] = false
  }
}

arrange()
`,
      },
      answers: ['continue'],
      prints: ['ab', 'ba'],
      why: 'continue jumps to the next turn of the loop, so a used item is never placed twice. return would end the whole call and miss later items.',
    },
    {
      id: 'permutations-quiz-depth',
      type: 'choice',
      question: 'Building the orders of 5 items, what is the most calls of arrange on the call stack at once?',
      options: [
        { text: '6', correct: true, why: 'One call for each place filled, from nothing placed to all five placed: 6 calls along one path.' },
        { text: '120', why: 'That is how many orders there are, but only one path of the tree is on the call stack at a time.' },
        { text: '5', why: 'There is also the call that finds all five places filled and prints the order.' },
        { text: '25', why: 'Each call loops over 5 items, but the loop runs inside one call: it does not add frames.' },
      ],
    },
    {
      id: 'permutations-quiz-order',
      type: 'order',
      question: 'Put the first four orders of [1, 2, 3] in the order the lesson’s method prints them.',
      steps: ['The order 1 2 3', 'The order 1 3 2', 'The order 2 1 3', 'The order 2 3 1'],
      why: 'The first place is tried with 1 until every order starting with 1 is done, then with 2. Within each, the second place is tried in the same item order.',
    },
  ],

  takeaways: [
    'A permutation is one ordering of all a list’s items; n different items have n! of them.',
    'Backtracking fills one place at a time with each item not used yet, marking it, exploring and unmarking it.',
    'The memory is small, n + 1 calls, but the time is factorial: more than about ten items is out of reach.',
    'Equal items make the same order appear more than once, unless equal items are skipped in the same place.',
    'Both the mark and the placed item must be undone, or later orders come out wrong.',
  ],

  related: [
    { lesson: 'subsets', why: 'Choosing which items, instead of the order of all of them.' },
    { lesson: 'common-growth-rates', why: 'Factorial growth, the fastest of the common growth rates.' },
    { lesson: 'n-queens', why: 'Arranging queens so that none attacks another: permutations with a rule.' },
    { lesson: 'backtracking-intro', why: 'The choose, explore, undo pattern this lesson uses.' },
  ],
}
