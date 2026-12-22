// Lesson 7 of "Hash maps and hash sets". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'hashing-patterns',
  module: 'hashing',
  title: 'Hashing patterns: counting, pairs and groups',
  summary:
    'Remembering what you have seen in a Map or a Set turns problems that seem to need every pair into one pass: counting, finding a pair with a given sum, removing repeats and grouping.',

  terms: [
    {
      term: 'brute force',
      meaning: 'Solving a problem by trying every possibility, such as every pair of items, one by one. It is simple and sure to find the answer, but often slow.',
    },
    {
      term: 'frequency count',
      meaning: 'A count of how many times each value appears, usually kept in a hash map from each value to its count.',
    },
    {
      term: 'anagram',
      meaning: 'A word made of exactly the same letters as another, each used the same number of times, such as listen and silent.',
    },
  ],

  intro: [
    'Which two numbers in a list add up to 10? Which word in a story is used most? Which words are made of the same letters? The first idea that comes to mind for each is to compare everything with everything. This lesson shows a better habit.',
    'The habit: go through the data once, and keep what you have seen in a Map or a Set. A question you would have answered by searching then becomes a single look-up. Four patterns use it again and again, in real programs and in interviews: counting, finding pairs, removing repeats and grouping.',
  ],

  why: [
    'Comparing everything with everything is slow. A list of n numbers has n × (n − 1) ÷ 2 pairs: 45 pairs for 10 numbers, about 5,000 for 100, and about 500 billion for a million. Checking every pair is quadratic time, and it stops being usable long before the data gets large.',
    'A hash table answers "have I seen this?" in about one step, however much it holds. Many questions about pairs can be turned round into that question: instead of searching for a partner among all the others, ask whether the one partner you need has already gone by. That turns quadratic time into linear time, for the price of the memory the table takes.',
  ],

  analogy: [
    'At the end of a busy night, the coat check manager asks: how many coats of each colour came in? The slow way is to pick up each coat and compare it with every other coat. The quick way is to give each colour its own hook and, as each coat goes past, drop a token on the hook for its colour. One look per coat, and the hooks hold the answer.',
    'Then a prize: the two guests whose ticket numbers add up to 100 win. The attendant does not try every pair of tickets. As each guest arrives with ticket t, she looks at the one hook for ticket 100 − t. If a ticket hangs there, that is the pair. If not, she hangs this ticket on its own hook.',
    'Every pattern in this lesson is that trick: decide what to hang on the hooks, so that the question you ask later is a single look at one hook.',
  ],

  beginner: [
    'The **brute force** way to solve a problem is to try every possibility, one by one. For "which two numbers add up to the target?", that means every pair: two loops, one inside the other. It is simple and always right, and it is slow.',
    'Pattern one is the **frequency count**: a Map from each value to the number of times it appears. You built one for the letters of banana in the last lesson. With the counts in hand, many questions become easy: which value is most common, which appears only once, and whether two words use the same letters.',
    'An **anagram** of a word uses exactly the same letters, each the same number of times: listen and silent, or eat, tea and ate. Two words are anagrams when their frequency counts are the same.',
    'Pattern two finds a pair. To find two numbers in `[3, 8, 1, 6, 4]` that add up to 10, go through them once, keeping a Map from each number already passed to its position. For each number, work out the number it needs, 10 minus it, and ask the Map whether that number has gone by.',
    {
      type: 'table',
      caption: 'One pass over [3, 8, 1, 6, 4] with a target of 10.',
      head: ['Position', 'Number', 'Needs', 'In the Map?', 'Then'],
      rows: [
        ['0', '3', '7', 'no', 'remember 3 at 0'],
        ['1', '8', '2', 'no', 'remember 8 at 1'],
        ['2', '1', '9', 'no', 'remember 1 at 2'],
        ['3', '6', '4', 'no', 'remember 6 at 3'],
        ['4', '4', '6', 'yes, at 3', 'the answer: positions 3 and 4'],
      ],
    },
    'Five numbers, five look-ups. Brute force adds up 10 pairs, because 6 + 4 is the last pair it tries.',
    {
      type: 'code',
      code: {
        javascript: `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i]
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
    seen.set(numbers[i], i)
  }
  return 'no pair'
}

console.log(twoSum([3, 8, 1, 6, 4], 10))
`,
      },
      caption: 'Prints [3, 4].',
    },
    'Pattern three removes repeats. A Set holds each value once, so going through a list and keeping only the values the Set has not seen yet leaves every value once, in the order they first appeared.',
    'Pattern four groups things. Choose a key that is the same for things that belong together. For anagrams, sort the letters of each word: eat, tea and ate all become aet. A Map from each key to a list of words then collects every group in one pass.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the coat check',
      text: 'Counting is a token on the hook for each colour. Finding a pair is looking at the one hook for 100 − t. Removing repeats is letting a ticket in only if its hook is empty. Grouping is choosing the hook by a label the coats share.',
    },
  ],

  technical: [
    'The costs, exactly. Brute force two-sum tries up to n × (n − 1) ÷ 2 pairs with two counters: O(n²) time and O(1) space. The one-pass way makes at most n look-ups and n − 1 adds, each O(1) on average: O(n) time, and O(n) space for the Map. That is the trade in all of these patterns: memory for time.',
    'Two details make one-pass two-sum right. It looks before it remembers, so a number is never paired with itself: with `[5]` and a target of 10, 5 needs 5, but the Map is still empty. And repeated numbers work: in `[3, 5, 3]` with a target of 6, the second 3 finds the first.',
    'A frequency count is one pass with one `get` and one `set` per item: O(n) time, and O(k) space for k different values. To check whether two words of the same length are anagrams, count the letters of the first, take one off for each letter of the second, and make sure no count would go below 0: O(n), against O(n log n) for sorting both words.',
    "A group key must be a string or a number, not an array: as the last lesson showed, a Map finds an array only by identity. `word.split('').sort().join('')` splits a word into an array of letters, puts them in order and joins them back into a string. `sort()` with nothing in its brackets orders by character codes: alphabetical for small letters, but every capital comes before every small letter. Sorting a word of L letters costs O(L log L).",
    'Removing repeats with a Set is O(n), and keeps the order values first appeared in, because a Set goes through its keys in the order they were added. `Array.from(new Set(list))` does it in one line: `new Set(list)` adds every item, and `Array.from` turns the Set back into an array.',
    'When not to use these patterns: for a handful of items, brute force is just as quick and needs no memory. When memory is tight, the table may cost too much. And when the list is already in order, a later lesson finds pairs with no extra memory at all, by walking in from both ends.',
  ],

  figures: [
    {
      figure: 'two-sum-lookup',
      caption:
        'One-pass two-sum on [3, 8, 1, 6, 4] with a target of 10, at its last step. The Map holds every number already passed with its position. The 4 needs 10 − 4 = 6, and the Map has 6 at position 3, so the answer is positions 3 and 4.',
    },
  ],

  walkthrough: {
    intro: 'Grouping words that are anagrams of each other, in one pass, with a Map from each word’s sorted letters to the words that share them.',
    code: {
      javascript: `const words = ['eat', 'tea', 'tan', 'ate', 'nat', 'bat']
const groups = new Map()

for (const word of words) {
  const key = word.split('').sort().join('')
  if (!groups.has(key)) {
    groups.set(key, [])
  }
  groups.get(key).push(word)
}

for (const key of groups.keys()) {
  console.log(key + ': ' + groups.get(key).join(' '))
}
`,
    },
    steps: [
      { lines: [1, 2], text: 'Six words, and an empty Map from each key to the list of words that share it.' },
      { lines: [4, 5], text: 'For eat, split gives e, a, t; sort puts them in order, a, e, t; join makes the string aet. That is the key.' },
      { lines: [6, 7], text: 'aet is not in the Map yet, so it gets an empty list.' },
      { lines: [9], text: 'eat is pushed onto the list for aet. get gives back the very list stored in the Map, so pushing onto it changes the Map’s list.' },
      { lines: [4, 9], text: 'tea also sorts to aet. The key is there already, so no new list is made, and tea joins eat.' },
      { lines: [4, 9], text: 'tan sorts to ant, a new key with a new list. ate joins aet, nat joins ant, and bat starts a third group, abt.' },
      { lines: [12, 13], text: 'The keys come back in the order they were added, aet, ant and abt, each printed with its words.' },
    ],
    output: ['aet: eat tea ate', 'ant: tan nat', 'abt: bat'],
  },

  complexity: {
    time: {
      summary: 'One-pass two-sum: at most one look-up and one add for each number.',
      best: 'The pair is the first two numbers: it is found on the second look-up, however long the list is.',
      average: 'The pair is somewhere in the middle: the number of look-ups grows in step with n.',
      worst: 'The pair is at the very end, or there is none: every number is looked up once, n look-ups.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Each number costs one `has`, and then one `get` or one `set`, each O(1) on average.',
        'So n numbers cost O(n). Brute force on the same list tries up to n × (n − 1) ÷ 2 pairs, O(n²).',
        'The hash table’s own worst case, every key in one bucket, is very unlikely with a good hash function, so it is left out here, as it usually is.',
      ],
    },
    space: {
      summary: 'The Map holds up to n − 1 numbers with their positions.',
      growth: 'linear',
      why: [
        'Every number passed without finding its partner is remembered: at worst all but the last.',
        'Brute force needs O(1). The O(n) memory is what this pattern spends to save time.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Turns many problems about pairs from O(n²) into O(n).',
      'One pass over the data, so it also works when the items arrive one at a time.',
      'The same few lines solve many problems: count, look up what is needed, keep or skip, group by a key.',
      'Keeps the order of the data, because Map and Set go through keys in the order they were added.',
    ],
    cons: [
      'Needs memory for the table, up to one entry per item.',
      'The speed is an average: unlucky keys or a poor hash function can make it slow.',
      'For a few items, brute force is just as fast and simpler to get right.',
      'The key needs care: things that belong together must always get the same key, and other things never.',
    ],
  },

  mistakes: [
    {
      title: 'Remembering before looking',
      text: 'In one-pass two-sum, adding the number to the Map before looking up its partner lets a number pair with itself. With `[5, 1]` and a target of 10, 5 needs 5, finds itself, and the answer is positions 0 and 0. Look first, then remember.',
      wrong: {
        javascript: `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    seen.set(numbers[i], i)
    const needed = target - numbers[i]
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
  }
  return 'no pair'
}

console.log(twoSum([5, 1], 10))
`,
      },
      right: {
        javascript: `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i]
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
    seen.set(numbers[i], i)
  }
  return 'no pair'
}

console.log(twoSum([5, 1], 10))
`,
      },
    },
    {
      title: 'A group key that two groups can share',
      text: 'A group key must be the same for things that belong together and different for things that do not. The sum of the letter codes looks tempting, but ad and bc both add up to 197 and are not anagrams. A hash value may collide; a group key must not. Use the sorted letters.',
    },
    {
      title: 'Starting a count at undefined',
      text: '`counts.get(value)` is `undefined` for a value not seen yet, and `undefined + 1` is `NaN`, so every count stays `NaN`. Check with `has` first, or write `(counts.get(value) || 0) + 1`.',
      wrong: {
        javascript: `const counts = new Map()
for (const value of [2, 7, 2]) {
  counts.set(value, counts.get(value) + 1)
}
console.log(counts.get(2))
`,
      },
      right: {
        javascript: `const counts = new Map()
for (const value of [2, 7, 2]) {
  counts.set(value, (counts.get(value) || 0) + 1)
}
console.log(counts.get(2))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Handling each message once',
      text: 'Systems that receive orders or messages often keep a Set of the ids they have already handled, so that a message delivered twice is acted on only once.',
    },
    {
      title: 'Counting what is popular',
      text: 'Lists of the most played songs, the most searched words or the most visited pages start with a frequency count over the records of what people did.',
    },
    {
      title: 'Word games',
      text: 'A word game can group a whole dictionary by sorted letters once. Finding every word that uses exactly the letters on your tiles is then a single look-up.',
    },
  ],

  interview: [
    {
      id: 'hashing-patterns-trade',
      level: 'intermediate',
      type: 'concept',
      question: 'One-pass two-sum is said to trade memory for time. What does that mean, and when would you not make the trade?',
      expects:
        'Brute force uses O(1) extra memory but O(n²) time. A Map of the numbers already passed costs O(n) memory and brings the time down to O(n). Skip the trade when the input is tiny, when memory is very tight, or when the list is in order and can be walked from both ends.',
      approach: 'Compare the two ways on time and on memory, then think of inputs where memory matters more.',
      steps: [
        'Brute force: every pair, O(n²) time, two counters.',
        'One pass with a Map: O(n) time, up to n entries of memory.',
        'The Map replaces the inner loop: "is my partner among those before me?" becomes one look-up.',
      ],
      why: 'The inner loop of brute force is a search, and a hash table turns a search into one step, at the cost of storing what it searches.',
      alternatives: ['Sort a copy of the list, then walk in from both ends: O(n log n) time, and no hash table.'],
      hints: ['What does the inner loop of brute force do?', 'One pass keeps every number it has passed in a Map: up to n entries of memory, in exchange for one look-up instead of an inner loop.'],
      followUps: ['How would you find every pair, not just one?'],
    },
    {
      id: 'hashing-patterns-unique',
      level: 'intermediate',
      type: 'coding',
      question: 'Write a function that returns the first letter of a word that appears in it only once, or an empty string if every letter repeats. Write it as `firstUnique(word)`.',
      expects:
        'Two passes: a frequency count of the letters in a Map, then the word again, in order, returning the first letter whose count is 1. O(n) time and O(k) space.',
      approach: '"Only once" is about counts, so count first; "first" is about the word’s order, so then go through the word again.',
      steps: [
        'Count every letter with a Map.',
        'Go through the word again, from the start.',
        'Return the first letter whose count is 1.',
        'If none is found, return the empty string.',
      ],
      code: {
        javascript: `function firstUnique(word) {
  const counts = new Map()
  for (const letter of word) {
    counts.set(letter, (counts.get(letter) || 0) + 1)
  }
  for (const letter of word) {
    if (counts.get(letter) === 1) {
      return letter
    }
  }
  return ''
}

console.log(firstUnique('swiss'))
console.log(firstUnique('aabb'))
`,
      },
      why: 'The counts are only known once the whole word has been read, so one pass counts and a second chooses; both are linear.',
      complexity: { time: 'O(n) on average.', space: 'O(k) for k different letters.' },
      alternatives: ['For each letter, count it by going through the whole word: O(n²) time and O(1) space.'],
      hints: ['What do you need to know about each letter?', 'Count every letter in a Map first, then go through the word again and return the first letter with a count of 1.'],
      run: {
        kind: 'function',
        functionName: 'firstUnique',
        starter: {
          javascript: `function firstUnique(word) {
  // Return the first letter that appears only once in word, or '' if there is none.
  return ''
}
`,
        },
        tests: [
          { args: ['swiss'], returns: 'w' },
          { args: ['aabb'], returns: '' },
          { args: [''], returns: '' },
          { args: ['z'], returns: 'z' },
          { args: ['abcab'], returns: 'c' },
          { args: ['loveleetcode'], returns: 'v' },
        ],
      },
      followUps: ['What if the word were too long to read twice?'],
    },
    {
      id: 'hashing-patterns-self',
      level: 'beginner',
      type: 'debugging',
      question: 'This two-sum sometimes pairs a number with itself. Find the bug and fix it.',
      snippet: {
        javascript: `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    seen.set(numbers[i], i)
    const needed = target - numbers[i]
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
  }
  return 'no pair'
}

console.log(twoSum([5, 1], 10))
`,
      },
      expects:
        'The number goes into the Map before its partner is looked up, so a number that is half the target finds itself: [5, 1] with target 10 gives [0, 0]. Move the set after the look-up.',
      approach: 'Run the first iteration by hand with [5, 1] and a target of 10.',
      steps: [
        'i is 0: 5 goes into the Map at once.',
        '5 needs 10 − 5 = 5, and the Map has 5: the answer is [0, 0].',
        'Fix: look up the needed number first, then set the current one.',
      ],
      code: {
        javascript: `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i]
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
    seen.set(numbers[i], i)
  }
  return 'no pair'
}

console.log(twoSum([5, 1], 10))
`,
      },
      why: 'The Map must answer "has my partner gone by?", so at the moment of the look-up it may only hold the numbers before this one.',
      complexity: { time: 'O(n) on average: one pass, with a look-up and a set for each number.', space: 'O(n): the Map may hold every number.' },
      alternatives: ['Two passes: first put every number in the Map with its position, then look up each number’s partner and skip it when its position is i. Still O(n), but one pass that looks up before setting is simpler.'],
      hints: ['What is in the Map when 5 looks for its partner?', 'Look for the partner before you put the current number in the Map.'],
      followUps: ['Does the fixed version still find [5, 5] with a target of 10?'],
    },
  ],

  exercises: [
    {
      id: 'hashing-patterns-anagram',
      title: 'Are they anagrams?',
      level: 'beginner',
      kind: 'function',
      functionName: 'isAnagram',
      prompt: [
        'Write `isAnagram(first, second)`, which returns true if the two words use exactly the same letters, each the same number of times, and false otherwise.',
      ],
      examples: [
        { input: "isAnagram('listen', 'silent')", output: 'true' },
        { input: "isAnagram('aab', 'abb')", output: 'false', note: 'The same letters, but not the same number of each.' },
      ],
      constraints: ['Words are made of small letters and may be empty.'],
      starter: {
        javascript: `function isAnagram(first, second) {
  return first.length === second.length
}
`,
      },
      tests: [
        { args: ['listen', 'silent'], returns: true },
        { args: ['rat', 'car'], returns: false },
        { args: ['', ''], returns: true },
        { args: ['a', 'a'], returns: true },
        { args: ['aab', 'abb'], returns: false },
        { args: ['abc', 'abcd'], returns: false },
      ],
      hints: [
        'Two words of different lengths can never be anagrams.',
        'Count the letters of the first word in a Map.',
        'For each letter of the second word, take one off its count. If a count is missing or already 0, the answer is false.',
      ],
      solutions: [
        {
          title: 'Sort the letters of both',
          code: {
            javascript: `function isAnagram(first, second) {
  const sortedFirst = first.split('').sort().join('')
  const sortedSecond = second.split('').sort().join('')
  return sortedFirst === sortedSecond
}
`,
          },
          explanation:
            'Anagrams sort to the same string: listen and silent both become eilnst. Short and clear, but sorting costs more than counting for long words.',
          complexity: { time: 'O(n log n) for words of n letters.', space: 'O(n) for the arrays of letters.' },
        },
        {
          title: 'A frequency count',
          code: {
            javascript: `function isAnagram(first, second) {
  if (first.length !== second.length) {
    return false
  }
  const counts = new Map()
  for (const letter of first) {
    counts.set(letter, (counts.get(letter) || 0) + 1)
  }
  for (const letter of second) {
    if (!counts.has(letter) || counts.get(letter) === 0) {
      return false
    }
    counts.set(letter, counts.get(letter) - 1)
  }
  return true
}
`,
          },
          explanation:
            'Count the first word, then use the counts up with the second. Because the lengths are equal, using every letter of the second word without running out means every count ends at 0.',
          complexity: { time: 'O(n) on average.', space: 'O(k) for k different letters.' },
        },
      ],
    },
    {
      id: 'hashing-patterns-pairs',
      title: 'Count the pairs',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countPairs',
      prompt: [
        'Write `countPairs(numbers, target)`, which returns how many pairs of positions i and j, with i before j, hold numbers that add up to `target`. Equal numbers at different positions make different pairs.',
      ],
      examples: [
        { input: 'countPairs([1, 1, 1], 2)', output: '3', note: 'Positions 0 and 1, 0 and 2, and 1 and 2.' },
        { input: 'countPairs([3, 8, 1, 6, 4], 10)', output: '1' },
      ],
      constraints: ['Up to 1000 whole numbers, which may be negative.'],
      starter: {
        javascript: `function countPairs(numbers, target) {
  let pairs = 0
  return pairs
}
`,
      },
      tests: [
        { args: [[3, 8, 1, 6, 4], 10], returns: 1 },
        { args: [[], 5], returns: 0 },
        { args: [[5], 10], returns: 0 },
        { args: [[1, 1, 1], 2], returns: 3 },
        { args: [[-2, 2, 0, 0], 0], returns: 2 },
        { args: [[1, 9, 1, 9], 10], returns: 4 },
      ],
      hints: [
        'Brute force works: try every pair with two loops and count the hits.',
        'For the fast way, keep a frequency count of the numbers already passed.',
        'For each number, add the count of target − number to the answer, then count the number itself.',
      ],
      solutions: [
        {
          title: 'Brute force: every pair',
          code: {
            javascript: `function countPairs(numbers, target) {
  let pairs = 0
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) {
        pairs = pairs + 1
      }
    }
  }
  return pairs
}
`,
          },
          explanation: 'Every pair of positions is tried once, with j always after i, and each pair that adds up to the target is counted.',
          complexity: { time: 'O(n²).', space: 'O(1).' },
        },
        {
          title: 'A frequency count of the numbers passed',
          code: {
            javascript: `function countPairs(numbers, target) {
  const counts = new Map()
  let pairs = 0
  for (const number of numbers) {
    const needed = target - number
    if (counts.has(needed)) {
      pairs = pairs + counts.get(needed)
    }
    counts.set(number, (counts.get(number) || 0) + 1)
  }
  return pairs
}
`,
          },
          explanation:
            'Two patterns at once: two-sum’s look-up and a frequency count. Each number makes a pair with every earlier copy of the number it needs, so it adds that count. It is counted itself only afterwards, so it never pairs with itself.',
          complexity: { time: 'O(n) on average.', space: 'O(k) for k different numbers.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'two-sum',
    input: { numbers: [3, 8, 1, 6, 4], target: 10, method: 'map' },
    intro: 'The worked example: one pass over 3, 8, 1, 6 and 4 with a target of 10. Watch each number work out what it needs and look it up in the Map, until 4 finds its 6.',
  },

  experiment: {
    visualizer: 'two-sum',
    intro: 'Change the numbers, the target and the way. At the end, compare the work this way did with the work the other way would do on the same numbers.',
    tasks: [
      'Switch the way to brute force, keeping the numbers. Predict how many pairs it adds up before it finds 6 + 4, then check.',
      'Try 1, 2, 3 with a target of 20. Predict the look-ups for the Map and the pairs for brute force when there is no pair at all.',
      'Use 3, 5, 3 with a target of 6. Predict which positions the Map way gives back, and why the first 3 is not paired with itself.',
      'Make a list of eight numbers whose only pair is the last two. Predict the pairs brute force tries and the look-ups the Map makes.',
    ],
  },

  quiz: [
    {
      id: 'hashing-patterns-quiz-pairs',
      type: 'choice',
      question: 'Brute force checks every pair of 6 numbers once. How many pairs is that?',
      options: [
        { text: '15', correct: true, why: '6 × 5 ÷ 2 = 15: each of the 6 numbers pairs with the 5 others, and each pair is counted once.' },
        { text: '36', why: '6 × 6 counts every pair twice and also pairs each number with itself.' },
        { text: '30', why: '6 × 5 counts every pair twice, once in each order. Divide by 2.' },
        { text: '6', why: 'That is one look per number, which is what the one-pass way does, not brute force.' },
      ],
    },
    {
      id: 'hashing-patterns-quiz-count',
      type: 'output',
      question: 'What does this frequency count print?',
      code: {
        javascript: `const counts = new Map()
for (const value of [2, 7, 2, 9, 7, 2]) {
  counts.set(value, (counts.get(value) || 0) + 1)
}
console.log(counts.get(2))
console.log(counts.get(7))
console.log(counts.size)
`,
      },
      answer: ['3', '2', '3'],
      why: '2 appears three times and 7 twice. The Map has one key for each different value, 2, 7 and 9, so its size is 3.',
    },
    {
      id: 'hashing-patterns-quiz-needed',
      type: 'blank',
      question: 'Fill in the gap so that this one-pass two-sum finds the two numbers that add up to 12.',
      code: {
        javascript: `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    const needed = ___
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
    seen.set(numbers[i], i)
  }
  return 'no pair'
}

console.log(twoSum([2, 9, 5, 7], 12))
`,
      },
      answers: ['target - numbers[i]', 'target-numbers[i]'],
      prints: ['[2, 3]'],
      why: 'Each number needs the target minus itself. 7 at position 3 needs 5, which the Map has at position 2.',
    },
    {
      id: 'hashing-patterns-quiz-swap',
      type: 'bug',
      question: 'This should print [3, 4]. It prints no pair. Which line is wrong?',
      code: {
        javascript: `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i]
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
    seen.set(i, numbers[i])
  }
  return 'no pair'
}

console.log(twoSum([3, 8, 1, 6, 4], 10))
`,
      },
      line: 8,
      fixed: {
        javascript: `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i]
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
    seen.set(numbers[i], i)
  }
  return 'no pair'
}

console.log(twoSum([3, 8, 1, 6, 4], 10))
`,
      },
      fixedPrints: ['[3, 4]'],
      why: 'The Map is looked up by number, so the number must be the key and its position the value. Line 8 has them the wrong way round, so the keys are positions and has(6) is never true.',
    },
    {
      id: 'hashing-patterns-quiz-steps',
      type: 'order',
      question: 'One-pass two-sum reaches a number whose partner has not gone by. Put what happens in order.',
      steps: [
        'Take the next number.',
        'Work out the number it needs: the target minus this number.',
        'Ask the Map whether the needed number has already gone by.',
        'Finding nothing, put this number and its position in the Map.',
        'Move on to the next number.',
      ],
      why: 'The needed number must be worked out before it can be looked up, and the current number is remembered only after the look-up, so that it never pairs with itself.',
    },
    {
      id: 'hashing-patterns-quiz-key',
      type: 'choice',
      question: 'Grouping words, which key always puts anagrams in the same group and never puts other words with them?',
      options: [
        { text: 'The letters of the word, sorted.', correct: true, why: 'Words with the same letters sort to the same string, and words with different letters never do.' },
        { text: 'The number of letters.', why: 'eat and tan both have three letters, but they are not anagrams.' },
        { text: 'The first letter.', why: 'eat, tea and ate start with different letters, so they would be split into three groups.' },
        { text: 'The sum of the letter codes.', why: 'Different letters can add up to the same total: ad and bc both make 197.' },
      ],
    },
  ],

  takeaways: [
    'Brute force tries every possibility; for pairs that is n × (n − 1) ÷ 2 checks, O(n²).',
    'A frequency count is a Map from each value to how often it appears: one pass, O(n).',
    'One-pass two-sum asks the Map for the number each number needs, before remembering it: O(n) time.',
    'A Set removes repeats in order; a Map from a well-chosen key to a list groups things, such as anagrams by their sorted letters.',
    'All these patterns trade memory for time: a table of up to n entries buys linear time.',
  ],

  related: [
    { lesson: 'maps-and-sets-in-javascript', why: 'The Map and Set every pattern here is built from.' },
    { lesson: 'analyzing-code', why: 'Why two nested loops over the same list cost quadratic time.' },
    { module: 'two-pointers', why: 'Finding pairs in a list that is in order, with no extra memory.' },
    { lesson: 'counting-sort', why: 'Counting values with an array instead of a Map.' },
  ],
}
