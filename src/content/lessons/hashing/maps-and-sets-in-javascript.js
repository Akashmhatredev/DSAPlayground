// Lesson 6 of "Hash maps and hash sets". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'maps-and-sets-in-javascript',
  module: 'hashing',
  title: 'Map and Set in JavaScript',
  summary:
    'JavaScript comes with a hash map, Map, for key-value pairs, and a hash set, Set, for keys alone; both hash for you, and both avoid the traps of using a plain object.',

  terms: [
    {
      term: 'hash map',
      meaning: 'A hash table that stores key-value pairs, so that a value can be found from its key. JavaScript’s Map is one.',
    },
    {
      term: 'hash set',
      meaning: 'A hash table that stores keys with no values, to answer one question quickly: is this key in it? JavaScript’s Set is one, and it holds each key only once.',
    },
  ],

  intro: [
    'In the last few lessons you built a hash table by hand: a hash function, an array of buckets, a way of handling collisions, and a rule for growing. That is how one works inside. In everyday code you almost never write one, because JavaScript already has two, ready to use: `Map` and `Set`.',
    'This lesson shows how to use them: adding, finding, changing and removing keys, counting them, and going through them in order. It also shows why programs that use plain objects for the same job run into strange bugs, and how `Map` avoids them.',
  ],

  why: [
    'Looking things up by a key is everywhere: a word and how often it appears, a user’s id and their details, a web page and whether it has been visited. Writing a hash table each time would be slow work and easy to get wrong.',
    'For years JavaScript programmers used plain objects for this, because an object already links names to values. But objects were designed to describe one thing, such as a person with a name and an age, not to hold any number of keys that come from data. In 2015 `Map` and `Set` were added to the language to do that job properly.',
  ],

  analogy: [
    'In the earlier lessons you ran the coat check yourself: you put up the hooks, chose the rule for picking one, sorted out coats that wanted the same hook, and moved to a bigger room when it got crowded.',
    'A `Map` is a coat check run for you. You hand over a coat with a ticket, any ticket you like, and later you show the same ticket and get the coat back. You never see the hooks, and when the room gets crowded the staff move to a bigger one without telling you. They even keep a list of the order the coats came in.',
    'A `Set` is the same desk with no coats at all. It keeps only the tickets, so it can answer one question: have I seen this ticket before?',
  ],

  beginner: [
    'A **hash map** is a hash table that stores key-value pairs. JavaScript’s hash map is called `Map`. `new Map()` makes an empty one, and you use it through a handful of methods:',
    {
      type: 'list',
      items: [
        '`map.set(key, value)` adds a key with its value, or replaces the value if the key is already there.',
        '`map.get(key)` gives back the value for a key, or `undefined` if the key is not there.',
        '`map.has(key)` is true if the key is there, and false if not.',
        '`map.delete(key)` removes a key and its value.',
        '`map.size` is the number of keys. It has no brackets after it: it is a property, not a method.',
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `const ages = new Map()
ages.set('Ana', 15)
ages.set('Ben', 14)
console.log(ages.get('Ana'))
console.log(ages.has('Cal'))

ages.set('Ana', 16)
console.log(ages.get('Ana'))
console.log(ages.size)

ages.delete('Ben')
console.log(ages.size)
`,
      },
      caption: 'Prints 15, then false, then 16, then 2, then 1.',
    },
    'Setting Ana a second time does not add a second Ana: it replaces 15 with 16, so the size stays 2. A key is in a Map at most once.',
    'Here is a Map counting how many times each letter appears in banana, the example in the demonstration:',
    {
      type: 'code',
      code: {
        javascript: `const counts = new Map()
for (const letter of 'banana') {
  if (counts.has(letter)) {
    counts.set(letter, counts.get(letter) + 1)
  } else {
    counts.set(letter, 1)
  }
}
for (const letter of counts.keys()) {
  console.log(letter + ' ' + counts.get(letter))
}
`,
      },
      caption: 'Prints b 1, then a 3, then n 2.',
    },
    'For each letter, `has` asks whether it has been counted before. If so, `get` reads its count and `set` stores one more; if not, `set` stores 1. At the end, `counts.keys()` gives the keys back in the order they were first added: b, a, n. That is a promise: a Map always goes through its keys in the order they were added.',
    'A **hash set** is a hash table that stores keys with no values. JavaScript’s is `Set`. `new Set()` makes one, `add(key)` puts a key in, and `has`, `delete` and `size` work as they do for a Map. Adding a key that is already there changes nothing, so a Set holds each key once.',
    {
      type: 'code',
      code: {
        javascript: `const seen = new Set()
for (const letter of 'banana') {
  seen.add(letter)
}
console.log(seen.size)
console.log(seen.has('n'))
console.log(seen.has('z'))
`,
      },
      caption: 'Prints 3, then true, then false.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the coat check',
      text: 'Calling `set` is handing in a coat with a ticket, and `get` is showing the ticket to have it back. `has` asks whether a ticket is on the list. A Set is the desk that keeps the tickets and no coats.',
    },
  ],

  technical: [
    'What JavaScript really does: the rules of the language say a Map and a Set must be built from hash tables, or from something else that is, on average, faster than looking through every entry. Browsers use hash tables. Each `get`, `set`, `has`, `add` or `delete` hashes the key, goes to one bucket and checks the few keys there, and the table grows and rehashes by itself as its load factor rises. On average each takes O(1) time. You never see the buckets, but they are there.',
    'How keys are compared. Strings and numbers are compared by value, so two separately written `\'cat\'` keys are the same key. But a number and a string are different keys: `1` and `\'1\'` are two keys. Arrays and objects are compared by identity: a Map finds an array key only if it is the very same array, not another array with the same items.',
    {
      type: 'code',
      code: {
        javascript: `const places = new Map()
places.set(1, 'one as a number')
places.set('1', 'one as text')
console.log(places.size)

places.set([1, 2], 'a list')
console.log(places.get([1, 2]))
`,
      },
      caption: 'Prints 2, then undefined.',
    },
    'Each `[1, 2]` written in the code makes a new array, so the second one is not a key in the Map. Any value can be a key, numbers, strings, `true`, arrays, objects, even functions; only the rule for finding it again differs. To look up by a group of values, build a string from them first, such as `\'1,2\'`.',
    'Going through a Map. `map.keys()` gives the keys and `map.values()` the values, and `for (const entry of map)` gives each key-value pair as an array of two items, `entry[0]` and `entry[1]`, all in the order the keys were first added. Replacing a value does not move its key; deleting a key and setting it again puts it at the end.',
    'Plain objects as maps. An object can do some of this: `counts[word] = 1` stores a value, `counts[word]` reads it, `word in counts` checks it, and `delete counts[word]` removes it. But objects have traps:',
    {
      type: 'list',
      items: [
        "Every key is turned into a string. `counts[1]` and `counts['1']` are the same entry, and any object used as a key becomes the text `[object Object]`, so all such keys land on one entry.",
        "An empty object is not quite empty. Every plain object inherits names such as `constructor` and `toString`, so `'constructor' in counts` is true, and a program counting the words of a sentence goes wrong on the word constructor.",
        'The order is not the order of adding. Keys that look like whole numbers come first, smallest first, and only then the others in the order they were added.',
        'There is no size. `Object.keys(counts)` builds an array of all the keys, so `Object.keys(counts).length` counts them the slow way.',
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `const counts = {}
counts[1] = 'one'
console.log(counts['1'])
console.log('constructor' in counts)

const order = {}
order.b = 1
order[2] = 1
order.a = 1
order[1] = 1
console.log(Object.keys(order).join(' '))
`,
      },
      caption: 'Prints one, then true, then 1 2 b a.',
    },
    'So: use an object to describe one thing with names you know in advance, such as `{ name: \'Ana\', age: 15 }`. Use a Map when the keys come from data. Use a Set when you only need to know whether you have seen something.',
  ],

  figures: [
    {
      figure: 'map-set-banana',
      caption:
        'The Map and the Set after reading banana. The Map holds each letter with its count, b 1, a 3 and n 2, in the order the letters were first seen. The Set holds only the three letters. Underneath, both are hash tables whose buckets stay out of sight.',
    },
  ],

  walkthrough: {
    intro: 'A vote: each person may vote once for a colour. A Set remembers who has voted, and a Map counts the votes for each colour.',
    code: {
      javascript: `const voters = ['ana', 'ben', 'ana', 'cal']
const choices = ['red', 'blue', 'blue', 'red']
const voted = new Set()
const tally = new Map()

for (let i = 0; i < voters.length; i++) {
  const name = voters[i]
  if (voted.has(name)) {
    console.log(name + ' has already voted')
  } else {
    voted.add(name)
    const colour = choices[i]
    if (tally.has(colour)) {
      tally.set(colour, tally.get(colour) + 1)
    } else {
      tally.set(colour, 1)
    }
  }
}

for (const colour of tally.keys()) {
  console.log(colour + ' ' + tally.get(colour))
}
console.log(voted.size + ' people voted')
`,
    },
    steps: [
      { lines: [1, 2], text: 'Two arrays side by side: who voted, and for which colour. At position 2, ana tries to vote a second time.' },
      { lines: [3, 4], text: 'An empty Set for the people who have voted, and an empty Map from each colour to its votes.' },
      { lines: [6, 8], text: 'i is 0 and name is ana. voted.has hashes ana and looks in one bucket: she has not voted, so it is false.' },
      { lines: [10, 12], text: 'The else branch runs: ana goes into the Set, and her colour is red.' },
      { lines: [13, 16], text: 'red is not in the Map yet, so has is false and red is set to 1.' },
      { lines: [6, 16], text: 'i is 1: ben votes blue the same way. He joins the Set, and blue is set to 1.' },
      { lines: [7, 9], text: 'i is 2: ana again. This time voted.has(name) is true, so her vote is refused and a line is printed.' },
      { lines: [13, 14], text: 'i is 3: cal is new and votes red. red is already in the Map, so get reads 1 and set stores 2. Replacing the value does not move red: it is still the first key.' },
      { lines: [21, 22], text: 'The keys come back in the order they were first added, red then blue, each printed with its count.' },
      { lines: [24], text: 'The Set holds ana, ben and cal, so its size is 3.' },
    ],
    output: ['ana has already voted', 'red 2', 'blue 1', '3 people voted'],
  },

  complexity: {
    time: {
      summary: 'Each get, set, has, add or delete is a fixed amount of work on average, however many keys are stored.',
      best: 'The key is alone in its bucket: hash it and look once.',
      average: 'The engine keeps the load factor low, so a bucket holds about one key: constant time.',
      worst: 'Every key has landed in the same bucket, which a good hash function makes very unlikely: every key is compared.',
      growth: { best: 'constant', average: 'constant', worst: 'linear' },
      why: [
        'Each of these methods hashes the key and searches one bucket, as in the earlier lessons.',
        'Hashing a string looks at each of its characters, so a very long key costs more; for keys of everyday length it is a fixed amount.',
        'Counting the letters of a word of n letters makes one look-up and one set per letter: O(n) in all. Going through every key of a Map is O(n) too.',
      ],
    },
    space: {
      summary: 'One entry for each key, plus the spare buckets of the hash table underneath.',
      growth: 'linear',
      why: [
        'A Map with n keys stores n key-value pairs, and a Set with n keys stores n keys.',
        'The spare buckets that keep the load factor low are a fixed multiple of n.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Look-ups, adds and removals take O(1) time on average, with no hash table to write yourself.',
      'Any value can be a key, and a number key stays a number.',
      'Keys come back in the order they were added, so output is predictable.',
      'A Map starts truly empty, with no inherited names, and its size is always at hand.',
    ],
    cons: [
      'Arrays and objects are found by identity, so two arrays with the same items are different keys.',
      'Keys come back in the order they were added, not sorted: to sort them, copy them into an array first.',
      'A Map cannot be turned straight into JSON text as an object can, so saving one takes an extra step.',
    ],
  },

  mistakes: [
    {
      title: 'Using square brackets on a Map',
      text: '`ages[\'Ana\'] = 15` does not add a key to a Map. It gives the Map object a property, as it would any object, and the Map’s own entries stay empty: `get` cannot see it and `size` is still 0. Use `set` and `get`.',
      wrong: {
        javascript: `const ages = new Map()
ages['Ana'] = 15
console.log(ages.get('Ana'))
console.log(ages.size)
`,
      },
      right: {
        javascript: `const ages = new Map()
ages.set('Ana', 15)
console.log(ages.get('Ana'))
console.log(ages.size)
`,
      },
    },
    {
      title: 'Looking up an array by its items',
      text: 'An array key is found only by the very same array. Writing `[1, 2]` again makes a new array, which is not in the Map. When the key is a group of values, join them into a string and use that.',
      wrong: {
        javascript: `const squares = new Map()
squares.set([1, 2], 'black')
console.log(squares.get([1, 2]))
`,
      },
      right: {
        javascript: `const squares = new Map()
squares.set([1, 2].join(','), 'black')
console.log(squares.get([1, 2].join(',')))
`,
      },
    },
    {
      title: 'Counting with a plain object',
      text: 'Code that counts words with `counts[word] = (counts[word] || 0) + 1` goes wrong on words such as constructor, because an empty object already has something under that name. (`x || 0` gives 0 when x is `undefined`.) A Map has no such names.',
      wrong: {
        javascript: `const counts = {}
for (const word of ['constructor', 'cat']) {
  counts[word] = (counts[word] || 0) + 1
}
console.log(counts['constructor'])
`,
      },
      right: {
        javascript: `const counts = new Map()
for (const word of ['constructor', 'cat']) {
  counts.set(word, (counts.get(word) || 0) + 1)
}
console.log(counts.get('constructor'))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Remembering what has been visited',
      text: 'A program that explores web pages by following links keeps a Set of the addresses it has already visited, so that it never fetches the same page twice or goes round in circles.',
    },
    {
      title: 'Looking up records by id',
      text: 'An app that loads a list of users often puts them in a Map from each user’s id to their details, so that showing any one user is a single `get` instead of a search through the list.',
    },
  ],

  interview: [
    {
      id: 'maps-and-sets-in-javascript-object',
      level: 'beginner',
      type: 'concept',
      question: 'When would you use a Map instead of a plain object, and when is an object the better choice?',
      expects:
        'A Map when keys come from data: keys of any type kept as they are, the order of adding, a size, no inherited names, and quick adds and removals. An object for a record whose field names are known in advance, and when the data must become JSON.',
      approach: 'Ask where the keys come from: written in the code, or arriving as data.',
      steps: [
        'Objects turn every key into a string, inherit names such as constructor, and put number-like keys first.',
        'A Map keeps keys as they are, starts empty, keeps the order of adding and has size.',
        'So data-driven keys belong in a Map; a fixed shape like { name, age } belongs in an object.',
      ],
      why: 'Both link keys to values, but an object is built to describe one thing, and its rules for keys only suit names you choose yourself.',
      alternatives: ['`Object.create(null)` makes an object with no inherited names, which removes one trap, though keys are still turned into strings.'],
      hints: ['What happens to the key 1 in an object?', 'Is an empty object really empty?'],
      followUps: ['How would you count the words in a long text?', 'How would you use a pair of numbers as a key?'],
    },
    {
      id: 'maps-and-sets-in-javascript-keys',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print, and why?',
      snippet: {
        javascript: `const m = new Map()
m.set(1, 'a')
m.set('1', 'b')
m.set(1, 'c')
const list = [7]
m.set(list, 'd')
console.log(m.size)
console.log(m.get(1))
console.log(m.get(list))
console.log(m.get([7]))
`,
      },
      expects:
        'It prints 3, c, d and undefined. 1 and \'1\' are different keys, and setting 1 again replaces a with c. The array stored in list is found through list, but a new [7] is a different array, so get gives undefined.',
      approach: 'Decide for each set whether it adds a key or replaces a value, then which gets find the very same key.',
      steps: [
        'set(1) adds a key; set(\'1\') adds another, because a number and a string differ.',
        'set(1) again replaces a with c: still 2 keys. set(list) adds a third.',
        'get(1) is c; get(list) is d; get([7]) builds a new array, which is not a key.',
      ],
      why: 'A Map compares numbers and strings by value without turning one into the other, and arrays by identity.',
      alternatives: [],
      hints: ['Is 1 the same key as \'1\' in a Map?', 'Is [7] written twice the same array?'],
      followUps: ['What would a plain object print for the first two gets?'],
    },
    {
      id: 'maps-and-sets-in-javascript-common',
      level: 'intermediate',
      type: 'coding',
      question: 'Write a function that returns the values found in both of two arrays, each once, in the order they appear in the first array. Write it as `inBoth(first, second)`.',
      expects:
        'Put the second array into a Set, then go through the first array keeping each value that the Set has and that has not been kept already. O(n + m) time instead of O(n × m).',
      approach: 'The slow part of checking every value against the other array is the search. A Set makes that search one step.',
      steps: [
        'Add every value of the second array to a Set.',
        'Go through the first array; keep a value if the Set has it and it has not been kept yet.',
        'A second Set remembers what has been kept, so each value is kept once.',
      ],
      code: {
        javascript: `function inBoth(first, second) {
  const inSecond = new Set()
  for (const value of second) {
    inSecond.add(value)
  }
  const kept = new Set()
  const result = []
  for (const value of first) {
    if (inSecond.has(value) && !kept.has(value)) {
      kept.add(value)
      result.push(value)
    }
  }
  return result
}

console.log(inBoth([4, 1, 4, 3, 9], [3, 4, 4, 8]))
`,
      },
      why: 'Each has, add and push is O(1) on average, and each array is read once.',
      complexity: { time: 'O(n + m) on average.', space: 'O(m) for the Set of the second array, plus the answer.' },
      alternatives: ['For each value of the first array, search the second with includes: O(n × m) time, no extra memory.'],
      hints: ['What question do you ask for every value of the first array?', 'Which structure answers that in one step?'],
      run: {
        kind: 'function',
        functionName: 'inBoth',
        starter: {
          javascript: `function inBoth(first, second) {
  // Return the values found in both arrays, each once, in the order of first.
  return []
}
`,
        },
        tests: [
          { args: [[4, 1, 4, 3, 9], [3, 4, 4, 8]], returns: [4, 3] },
          { args: [[], [1, 2]], returns: [] },
          { args: [[1, 2], []], returns: [] },
          { args: [[5, 5, 5], [5]], returns: [5] },
          { args: [['a', 'b', 'c'], ['c', 'a']], returns: ['a', 'c'] },
          { args: [[1, '1', 2], ['1']], returns: ['1'] },
        ],
      },
      followUps: ['How would you keep the repeats, so that 4 appearing twice in both gives 4 twice?'],
    },
  ],

  exercises: [
    {
      id: 'maps-and-sets-in-javascript-repeat',
      title: 'The first value to repeat',
      level: 'beginner',
      kind: 'function',
      functionName: 'firstRepeat',
      prompt: [
        'Reading a list from left to right, which value is the first to appear for a second time? Write `firstRepeat(list)`, which returns that value, or `null` if no value appears twice.',
      ],
      examples: [
        { input: 'firstRepeat([3, 1, 4, 1, 5])', output: '1' },
        { input: 'firstRepeat([5, 1, 1, 5])', output: '1', note: 'The second 1 comes before the second 5.' },
      ],
      constraints: ['The list holds up to 1000 whole numbers, which may be negative.'],
      starter: {
        javascript: `function firstRepeat(list) {
  return null
}
`,
      },
      tests: [
        { args: [[3, 1, 4, 1, 5]], returns: 1 },
        { args: [[]], returns: null },
        { args: [[7]], returns: null },
        { args: [[2, 2]], returns: 2 },
        { args: [[5, 1, 1, 5]], returns: 1 },
        { args: [[-1, 4, -1, 4]], returns: -1 },
      ],
      hints: [
        'Read the list once and remember every value you have passed.',
        'A Set answers "have I seen this before?" in one step.',
        'For each value: if seen.has(value), return it; otherwise seen.add(value). After the loop, return null.',
      ],
      solutions: [
        {
          title: 'Look back at every earlier value',
          code: {
            javascript: `function firstRepeat(list) {
  for (let i = 0; i < list.length; i++) {
    for (let j = 0; j < i; j++) {
      if (list[j] === list[i]) {
        return list[i]
      }
    }
  }
  return null
}
`,
          },
          explanation:
            'For each position, look back through everything before it. The first position that finds a match holds the first repeat. Simple, but the looking back grows with the list.',
          complexity: { time: 'O(n²): about n × n ÷ 2 comparisons at worst.', space: 'O(1).' },
        },
        {
          title: 'Remember what you have seen in a Set',
          code: {
            javascript: `function firstRepeat(list) {
  const seen = new Set()
  for (const value of list) {
    if (seen.has(value)) {
      return value
    }
    seen.add(value)
  }
  return null
}
`,
          },
          explanation:
            'The Set replaces the looking back: one `has` tells you whether the value has gone by. The first value it says yes to is the first repeat.',
          complexity: { time: 'O(n) on average.', space: 'O(n) for the Set.' },
        },
      ],
    },
    {
      id: 'maps-and-sets-in-javascript-words',
      title: 'Count the words',
      level: 'intermediate',
      kind: 'function',
      functionName: 'wordCounts',
      prompt: [
        'Write `wordCounts(text)`. The text is words separated by single spaces. Return an array with one string for each different word: the word, a space, and how many times it appears, in the order the words first appear.',
        'Watch out: the tests include the word constructor, and words that are numbers.',
      ],
      examples: [
        { input: "wordCounts('the cat and the hat')", output: "['the 2', 'cat 1', 'and 1', 'hat 1']" },
        { input: "wordCounts('')", output: '[]', note: 'No words at all.' },
      ],
      constraints: ['Words are separated by single spaces, with none at the start or end.', 'Capital letters matter: The and the are different words.'],
      starter: {
        javascript: `function wordCounts(text) {
  const result = []
  return result
}
`,
      },
      tests: [
        { args: ['the cat and the hat'], returns: ['the 2', 'cat 1', 'and 1', 'hat 1'] },
        { args: [''], returns: [] },
        { args: ['one'], returns: ['one 1'] },
        { args: ['b a b a b'], returns: ['b 3', 'a 2'] },
        { args: ['constructor toString constructor'], returns: ['constructor 2', 'toString 1'] },
        { args: ['10 9 10'], returns: ['10 2', '9 1'] },
      ],
      hints: [
        "`text.split(' ')` gives an array of the words. An empty text has no words at all.",
        'Keep a Map from each word to its count, as the banana example does for letters.',
        "At the end, go through `counts.keys()` and push `word + ' ' + counts.get(word)` for each.",
      ],
      solutions: [
        {
          title: 'A Map from each word to its count',
          code: {
            javascript: `function wordCounts(text) {
  const counts = new Map()
  if (text !== '') {
    for (const word of text.split(' ')) {
      if (counts.has(word)) {
        counts.set(word, counts.get(word) + 1)
      } else {
        counts.set(word, 1)
      }
    }
  }
  const result = []
  for (const word of counts.keys()) {
    result.push(word + ' ' + counts.get(word))
  }
  return result
}
`,
          },
          explanation:
            "`''.split(' ')` gives one empty word, so an empty text is skipped. A Map keeps the words in the order they were first added, has nothing under constructor, and keeps 10 and 9 in that order, where a plain object would put 9 first.",
          complexity: { time: 'O(n) on average for n words.', space: 'O(k) for k different words.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'map-counting',
    input: { word: 'banana', job: 'count' },
    intro: 'The banana example. Watch each letter be looked up in the Map: a new letter is added with 1, and a letter already there gets one more. At the end the letters come out in the order they were first seen.',
  },

  experiment: {
    visualizer: 'map-counting',
    intro: 'Type a word and choose whether to count its letters with a Map or collect the different letters with a Set. Predict what will be printed before each run.',
    tasks: [
      'Count the letters of mississippi. Before you run it, predict the printed lines and their order.',
      'Choose the Set and type Anna. Predict how many different letters it finds, remembering that capitals count apart.',
      'Count the letters of stack. Predict how many look-ups find a letter already in the Map, then check.',
      'Empty the word. Predict what each job prints, then try both.',
    ],
  },

  quiz: [
    {
      id: 'maps-and-sets-in-javascript-quiz-size',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const m = new Map()
m.set('a', 1)
m.set('b', 2)
m.set('a', 3)
console.log(m.size)
console.log(m.get('a'))
`,
      },
      answer: ['2', '3'],
      why: 'The second set of a replaces its value instead of adding a key, so there are 2 keys, and a now holds 3.',
    },
    {
      id: 'maps-and-sets-in-javascript-quiz-add',
      type: 'choice',
      question: 'Which line adds the key red, with the value 5, to a Map called colours?',
      options: [
        { text: "colours.set('red', 5)", correct: true, why: '`set` adds the key with its value, or replaces the value if red is already there.' },
        { text: "colours['red'] = 5", why: 'That gives the Map object a property called red. The Map’s entries do not change, so get would give undefined.' },
        { text: "colours.add('red', 5)", why: '`add` belongs to Set, which stores keys without values. A Map has no add, so this stops with an error.' },
        { text: "colours.push('red', 5)", why: '`push` is for arrays. A Map has no positions to push onto.' },
      ],
    },
    {
      id: 'maps-and-sets-in-javascript-quiz-start',
      type: 'bug',
      question: 'This should print 2, the number of times d appears in add. Which line is wrong?',
      code: {
        javascript: `const counts = new Map()
for (const letter of 'add') {
  if (counts.has(letter)) {
    counts.set(letter, counts.get(letter) + 1)
  } else {
    counts.set(letter, 0)
  }
}
console.log(counts.get('d'))
`,
      },
      line: 6,
      fixed: {
        javascript: `const counts = new Map()
for (const letter of 'add') {
  if (counts.has(letter)) {
    counts.set(letter, counts.get(letter) + 1)
  } else {
    counts.set(letter, 1)
  }
}
console.log(counts.get('d'))
`,
      },
      fixedPrints: ['2'],
      why: 'The first time a letter is seen, it has appeared once, so its count must start at 1. Starting at 0 leaves every count one short: d gives 1.',
    },
    {
      id: 'maps-and-sets-in-javascript-quiz-set',
      type: 'blank',
      question: 'Fill in the gap so that the program prints how many different numbers the list holds.',
      code: {
        javascript: `const seen = new Set()
for (const number of [4, 7, 4, 4, 9]) {
  seen.___(number)
}
console.log(seen.size)
`,
      },
      answers: ['add'],
      prints: ['3'],
      why: '`add` puts a key into a Set, and adding a key already there changes nothing. 4, 7 and 9 are the different numbers, so the size is 3.',
    },
    {
      id: 'maps-and-sets-in-javascript-quiz-object',
      type: 'choice',
      question: "A plain object is used as a map. After `const o = {}` and `o[1] = 'x'`, what does `o['1']` give?",
      options: [
        { text: "'x'", correct: true, why: 'An object turns every key into a string, so 1 and the string 1 are the same key.' },
        { text: 'undefined', why: 'That is what a Map would give, where 1 and the string 1 are different keys. An object turns the 1 into a string.' },
        { text: 'An error', why: 'Reading a key from an object is never an error; a missing key gives undefined. Here it is not even missing.' },
      ],
    },
    {
      id: 'maps-and-sets-in-javascript-quiz-inside',
      type: 'order',
      question: "What does JavaScript do inside when you call `ages.get('Ana')`? Put the steps in order.",
      steps: [
        'Hash the key Ana to a number.',
        'Use that number to pick one bucket.',
        'Compare Ana with the keys in that bucket.',
        'Give back the value stored with Ana, or undefined if no key matched.',
      ],
      why: 'A Map is a hash table: the key is hashed to find its bucket, only that bucket is searched, and the value found there is given back.',
    },
  ],

  takeaways: [
    'A hash map stores key-value pairs; JavaScript’s is Map, with set, get, has, delete and size.',
    'A hash set stores keys alone, each once; JavaScript’s is Set, with add, has, delete and size.',
    'Both are hash tables underneath, so each of those operations is O(1) on average.',
    'A Map keeps keys as they are and goes through them in the order they were added; arrays and objects are found only by identity.',
    'Plain objects turn keys into strings, start with inherited names and reorder number keys, so use a Map when the keys come from data.',
  ],

  related: [
    { lesson: 'hashing-intro', why: 'The hash table that Map and Set are built on.' },
    { lesson: 'load-factor-and-resizing', why: 'How a Map grows by itself as keys are added.' },
    { lesson: 'hashing-patterns', why: 'Counting, pairs and groups: what Map and Set are used for most.' },
    { lesson: 'linear-search', why: 'What a Set’s has saves you from: looking through every item.' },
  ],
}
