// Lesson 5 of "Hash maps and hash sets". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'load-factor-and-resizing',
  module: 'hashing',
  title: 'Load factor and resizing',
  summary:
    'The load factor, keys divided by buckets, says how crowded a hash table is; when it passes a limit such as 0.75, the table doubles its buckets and rehashes every key.',

  terms: [
    {
      term: 'load factor',
      meaning: 'The number of keys in a hash table divided by the number of buckets. It says how crowded the table is: 0.5 means one key for every two buckets.',
    },
    {
      term: 'rehash',
      meaning: 'To work out a key’s bucket again, using the new number of buckets, and put the key there. A hash table rehashes every key when it grows.',
    },
  ],

  intro: [
    'You have seen how a hash table finds a key: hash it, go to one bucket, and look at the few keys there. But that word "few" was taken on trust. A table with 7 buckets and 7 keys has about one key per bucket. Put 700 keys into the same 7 buckets and each holds about 100, so every look-up compares the key with about 100 others: hardly better than a linear search.',
    'This lesson measures how crowded a table is, says when it should grow, and shows why growing means moving every key. It is the trick that kept `push` cheap for dynamic arrays, used again.',
  ],

  why: [
    'A hash table is worth having because finding a key takes about the same few steps whether it holds ten keys or ten million. That only stays true while the number of buckets keeps up with the number of keys. With chaining, the chains get longer and longer. With open addressing, probe runs get longer, and once every place is taken nothing more fits.',
    'A program rarely knows in advance how many keys it will store. Start with a million buckets and a small table wastes memory; start with ten and a big one crawls. So a hash table starts small and grows as it fills.',
  ],

  analogy: [
    'Picture a coat check with 10 hooks. The attendant chooses a hook by a rule: divide the number on your ticket by the number of hooks, and use the remainder. Ticket 37 goes on hook 7. On a quiet night each hook holds a coat or two, and fetching one is quick.',
    'On a busy night every hook carries a heavy pile. So when there are more than three coats for every four hooks, the manager opens a room with 20 hooks, and every coat must move. Not to the same hook number: the rule uses the number of hooks, so ticket 37 now belongs on hook 17. The attendant works out each coat’s hook again and hangs it there.',
    'That is a long job. But the next move will not come until the number of coats has doubled again, so most coats are hung up in a moment.',
  ],

  beginner: [
    'The **load factor** of a hash table is the number of keys divided by the number of buckets. 3 keys in 4 buckets is a load factor of 3 ÷ 4 = 0.75; 8 keys in 4 buckets is 2. With chaining, the load factor is the average length of a chain, so at 2 a look-up compares about two keys. With open addressing, it is the share of places taken, so it can never go above 1.',
    'The higher the load factor, the more collisions, and the slower every look-up. So a hash table picks a limit, such as 0.75. When a new key takes the load factor over it, the table grows: it makes twice as many buckets and must **rehash** every key, working out its bucket again with the new number of buckets.',
    'Why not copy each bucket to the same number? Because a key’s bucket depends on the number of buckets. The hash function ends with `% size`, and the same total leaves a different remainder for a different size:',
    {
      type: 'code',
      code: {
        javascript: `function hash(key, size) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

console.log(hash('dog', 2))
console.log(hash('dog', 4))
console.log(hash('dog', 8))
`,
      },
      caption: 'Prints 0, then 2, then 2.',
    },
    'The letter codes of dog add up to 314. Left in bucket 0 of the bigger table, dog would never be found: a search for it now goes to bucket 2.',
    'Here is a whole run. The table starts with 2 buckets and grows when the load factor goes over 0.75. It is given cat, dog, ant, bee and owl, whose letter codes add up to 312, 314, 323, 300 and 338.',
    {
      type: 'list',
      ordered: true,
      items: [
        'cat: 312 % 2 = 0, bucket 0. The load factor is 1 ÷ 2 = 0.5.',
        'dog: 314 % 2 = 0, bucket 0 again: a collision. 2 ÷ 2 = 1 is over 0.75, so the table grows to 4 buckets and rehashes both keys: cat to 312 % 4 = 0, dog to 314 % 4 = 2. The collision is gone.',
        'ant: 323 % 4 = 3. The load factor is 3 ÷ 4 = 0.75, which is not over the limit.',
        'bee: 300 % 4 = 0. Now 4 ÷ 4 = 1, so the table grows to 8 buckets and rehashes all four keys: cat to 0, bee to 4, dog to 2 and ant to 3.',
        'owl: 338 % 8 = 2, beside dog. The table ends with 5 keys in 8 buckets, a load factor of 0.625, after rehashing 6 keys in two grows.',
      ],
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the coat check',
      text: 'The tickets are the keys and the hooks are the buckets, so coats per hook is the load factor. Opening a bigger room is growing, and working out each coat’s hook again is rehashing. A coat left on its old hook number is a coat nobody can find.',
    },
  ],

  technical: [
    'The exact rule in this lesson: after a new key is added, if count ÷ size is greater than 0.75, double the number of buckets and rehash every key. Setting a key that is already there only changes its value, so it does not change the count. A table with 4 buckets holds 3 keys at exactly 0.75 and grows only when a fourth arrives.',
    'The limit trades memory against speed: a low one keeps chains short but leaves many buckets empty. Java’s built-in `HashMap` uses 0.75 unless told otherwise, and doubles its buckets when it passes that. Tables that use open addressing pick lower limits, because probe runs get long very quickly as the places fill: Python’s dictionaries never let more than about two thirds of their places fill.',
    'Growing is expensive: the add that makes a table of n keys grow does n moves. Doubling makes this rare, as it did for dynamic arrays. A table that starts with 8 buckets grows at the 7th key, then the 13th, the 25th and the 49th, each gap twice as long as the one before. The moves of all the grows together come to about two for every key, never much more. So the amortized cost of an add is O(1), even though one add now and then costs O(n).',
    'Memory stays in proportion too. Just after a grow the load factor is a little over 0.375, half the limit, and it climbs to 0.75 before the next. So a table that has grown has between about 1.3 and 2.7 buckets per key: O(n) space.',
    'A rehash copies only real keys, so with open addressing it also leaves every tombstone behind. And a grow is a pause: the add that causes it takes far longer than the others. Programs that must answer every request quickly can instead keep both sets of buckets for a while and move a few keys on each later operation.',
  ],

  figures: [
    {
      figure: 'load-factor-grow',
      caption:
        'Growing from 2 buckets to 4. Before, cat and dog share bucket 0: a load factor of 2 ÷ 2 = 1. After rehashing with 4 buckets, cat stays in bucket 0 and dog moves to bucket 2: a load factor of 0.5.',
    },
  ],

  walkthrough: {
    intro: 'The worked example as a program: a table with chaining that starts with 2 buckets and grows when its load factor passes 0.75. Watch which adds make it grow.',
    code: {
      javascript: `let size = 2
let buckets = [[], []]
let count = 0

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function add(key) {
  const bucket = buckets[hash(key)]
  if (bucket.includes(key)) {
    return
  }
  bucket.push(key)
  count = count + 1
  if (count / size > 0.75) {
    grow()
  }
}

function grow() {
  const old = buckets
  size = size * 2
  buckets = []
  for (let i = 0; i < size; i++) {
    buckets.push([])
  }
  for (const bucket of old) {
    for (const key of bucket) {
      buckets[hash(key)].push(key)
    }
  }
  console.log('grew to ' + size + ' buckets, ' + count + ' keys rehashed')
}

add('cat')
add('dog')
add('ant')
add('bee')
add('owl')
add('dog')
console.log(count + ' keys in ' + size + ' buckets')
console.log('load factor ' + count / size)
`,
    },
    steps: [
      { lines: [1, 3], text: 'Two empty buckets and no keys, outside the functions so all of them can use these.' },
      { lines: [40], text: 'add cat runs the function on line 13.' },
      { lines: [13, 14], text: 'add asks hash which bucket cat belongs in.' },
      { lines: [5, 10], text: 'hash adds up the letter codes, 312, and returns 312 % 2 = 0. It reads size each time it runs.' },
      { lines: [15, 19], text: 'cat is not in bucket 0 yet, so it is pushed there and count becomes 1.' },
      { lines: [20], text: '1 ÷ 2 = 0.5 is not over 0.75: no grow.' },
      { lines: [41], text: 'dog: 314 % 2 = 0, so it joins cat in bucket 0 and count becomes 2.' },
      { lines: [20, 21], text: '2 ÷ 2 = 1 is over 0.75, so grow is called.' },
      { lines: [25, 30], text: 'grow keeps the old buckets, doubles size to 4 and builds 4 empty buckets.' },
      { lines: [32, 34], text: 'Every old key is rehashed with the new size: cat to bucket 0, dog to bucket 2.' },
      { lines: [37], text: 'grow prints the new size and the 2 keys it rehashed.' },
      { lines: [42, 43], text: 'ant makes the load factor exactly 0.75: no grow. bee makes it 1, so the table grows to 8 and rehashes all 4 keys.' },
      { lines: [44], text: 'owl goes to bucket 2, beside dog. 5 ÷ 8 is not over 0.75.' },
      { lines: [45], text: 'dog is added a second time, and hash sends it to bucket 2.' },
      { lines: [15, 16], text: 'dog is already there, so add returns without counting it again.' },
      { lines: [46, 47], text: 'The totals: 5 keys in 8 buckets, a load factor of 0.625.' },
    ],
    output: ['grew to 4 buckets, 2 keys rehashed', 'grew to 8 buckets, 4 keys rehashed', '5 keys in 8 buckets', 'load factor 0.625'],
  },

  complexity: {
    time: {
      summary: 'One add is usually a fixed amount of work, and now and then the whole table is rehashed.',
      best: 'The add does not make the table grow and the key’s bucket is empty: a fixed amount of work.',
      average: 'Shared out over all the adds, the grows cost about two extra moves per key: constant time, amortized.',
      worst: 'This add makes the table grow, so all n keys are rehashed at once: linear time for that add.',
      growth: { best: 'constant', average: 'constant', worst: 'linear' },
      why: [
        'Most adds hash the key, look in one short bucket and push.',
        'An add that makes the table grow rehashes all n keys: O(n) for that add.',
        'Each grow comes after twice as many adds as the last, so all the rehashing is about two moves per key: O(1) amortized.',
      ],
    },
    space: {
      summary: 'Between about 1.3 and 2.7 buckets for each key, once the table has grown.',
      growth: 'linear',
      why: [
        'The table holds n keys and never more than about 2.7 buckets per key once it has grown.',
        'During a grow the old and new buckets are both in memory, still a fixed multiple of n.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Look-ups stay fast however many keys are added, because the load factor never passes the limit.',
      'The table does not need to know in advance how many keys are coming.',
      'Doubling keeps the amortized cost of an add constant, as it does for dynamic arrays.',
    ],
    cons: [
      'The add that causes a grow is slow, because every key is rehashed in one go.',
      'Memory is traded for speed: just after a grow, more than half the buckets can be empty.',
      'Keys change buckets, so anything that remembered a key’s bucket number is wrong after a grow.',
    ],
  },

  mistakes: [
    {
      title: 'Copying the buckets across instead of rehashing',
      text: 'Copying bucket 0 to bucket 0 and bucket 1 to bucket 1 leaves keys where look-ups will never search. Below, dog stays in bucket 0, but with 4 buckets a search for dog goes to bucket 2.',
      wrong: {
        javascript: `let size = 2
let buckets = [['cat', 'dog'], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function grow() {
  const old = buckets
  size = size * 2
  buckets = [[], [], [], []]
  for (let i = 0; i < old.length; i++) {
    buckets[i] = old[i]
  }
}

grow()
console.log(buckets[hash('dog')].includes('dog'))
`,
      },
      right: {
        javascript: `let size = 2
let buckets = [['cat', 'dog'], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function grow() {
  const old = buckets
  size = size * 2
  buckets = [[], [], [], []]
  for (const bucket of old) {
    for (const key of bucket) {
      buckets[hash(key)].push(key)
    }
  }
}

grow()
console.log(buckets[hash('dog')].includes('dog'))
`,
      },
    },
    {
      title: 'Growing by a fixed number of buckets',
      text: 'Adding one bucket, or ten, each time the limit is passed means a grow every few adds, and every grow rehashes every key: quadratic work in all. Doubling is what makes grows rare enough to share out.',
    },
    {
      title: 'Counting a key that was already there',
      text: 'Setting a key that is already in the table changes its value; it does not add a key. A table that counts it anyway thinks it is fuller than it is, and grows too early. Check for the key first, as add does in the walkthrough.',
    },
  ],

  applications: [
    {
      title: 'Java’s HashMap',
      text: 'The hash table that comes with Java grows when its entries outnumber its buckets times a load factor limit, 0.75 unless the programmer picks another. It then rebuilds itself with about twice as many buckets.',
    },
    {
      title: 'Databases that must not pause',
      text: 'Redis, a database that keeps its data in memory, stores its keys in hash tables. To avoid one long pause while a big table grows, it keeps both tables and moves a few buckets across on each request.',
    },
  ],

  interview: [
    {
      id: 'load-factor-and-resizing-limit',
      level: 'beginner',
      type: 'concept',
      question: 'What is the load factor of a hash table, and why does the table grow when it passes a limit such as 0.75?',
      expects:
        'Keys divided by buckets. With chaining it is the average chain length, so look-ups slow down as it rises. Growing whenever it passes a limit keeps it bounded, so look-ups stay O(1) on average.',
      approach: 'Define the number, say what it does to one look-up, then say what a limit guarantees.',
      steps: [
        'Load factor = keys ÷ buckets: 6 keys in 8 buckets is 0.75.',
        'With chaining it is the average chain length, so a look-up compares about that many keys.',
        'Doubling the buckets whenever it passes the limit keeps it at or below the limit.',
      ],
      why: 'A hash table is O(1) on average only while chains are short, and the load factor is the average chain length.',
      alternatives: ['Open addressing uses the same idea with lower limits.'],
      hints: ['What happens to a look-up at a load factor of 100?', 'With chaining, the load factor is the average length of a chain, and a look-up walks one chain.'],
      followUps: ['Why double the buckets instead of adding a few?'],
    },
    {
      id: 'load-factor-and-resizing-copy',
      level: 'intermediate',
      type: 'debugging',
      question: 'This grow function doubles the number of buckets, but afterwards some keys can no longer be found. What is wrong, and how do you fix it?',
      snippet: {
        javascript: `let size = 2
let buckets = [['cat', 'dog'], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function grow() {
  const old = buckets
  size = size * 2
  buckets = [[], [], [], []]
  for (let i = 0; i < old.length; i++) {
    buckets[i] = old[i]
  }
}

grow()
console.log(buckets[hash('dog')].includes('dog'))
`,
      },
      expects:
        'A key’s bucket depends on the number of buckets. After the grow, a look-up for dog goes to bucket 2, but dog was copied into bucket 0. Every key must be rehashed into buckets[hash(key)] with the new size.',
      approach: 'Work out where a look-up for dog goes after the grow, and where dog actually is.',
      steps: [
        'The copy leaves dog in bucket 314 % 2 = 0.',
        'A look-up hashes dog with the new size: 314 % 4 = 2, an empty bucket.',
        'Fix: push every key of every old bucket into buckets[hash(key)], after size has doubled.',
      ],
      code: {
        javascript: `let size = 2
let buckets = [['cat', 'dog'], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function grow() {
  const old = buckets
  size = size * 2
  buckets = [[], [], [], []]
  for (const bucket of old) {
    for (const key of bucket) {
      buckets[hash(key)].push(key)
    }
  }
}

grow()
console.log(buckets[hash('dog')].includes('dog'))
`,
      },
      why: 'The same hash function decides where a key is put and where it is looked for, so after a grow every key must be put where the new size says.',
      complexity: { time: 'O(n + m) for n keys and m buckets: every bucket is visited and every key is moved once.', space: 'O(n + m): the new buckets, while the old ones are still held.' },
      alternatives: ['Build the new table by calling the table’s own add for every old key, so that the rule for placing a key lives in one place and cannot be forgotten.'],
      hints: ['Where does hash send dog when size is 4?', 'Every key has to be hashed again with the new size and put in the bucket that gives.'],
      followUps: ['Why must size be doubled before the keys are rehashed?'],
    },
    {
      id: 'load-factor-and-resizing-amortized',
      level: 'advanced',
      type: 'complexity',
      question: 'An add that makes a hash table grow moves every key in it. Explain why adding a key is still said to cost O(1).',
      expects:
        'The cost is amortized. Because the buckets double, each grow comes after twice as many keys as the one before, and the moves of all the grows add up to about two per key. So n adds cost a fixed multiple of n steps: O(1) each, amortized, though one add can cost O(n).',
      approach: 'Count all the moves over a long run of adds, not the moves of one add.',
      steps: [
        'Grows come at counts like c, 2c, 4c and so on, each moving every key there is.',
        'c + 2c + 4c + ... up to n adds up to less than about 2n moves.',
        'n adds cost n pushes plus under about 2n moves: a fixed number of steps per add.',
      ],
      why: 'It is the argument for a dynamic array’s push: growing by a factor makes the expensive steps rarer exactly as fast as they get bigger.',
      complexity: { time: 'O(1) per add, amortized: n adds cost under about 3n steps in all, though a single add that grows the table costs O(n).', space: 'O(n): the keys, and a number of buckets that stays within a fixed multiple of the keys.' },
      answer: { time: 'constant' },
      alternatives: ['Rehashing a little at a time, with both tables kept for a while, means no single add costs O(n).'],
      hints: ['How often does the table grow, compared with how often a key is added?', 'What do 1 + 2 + 4 + ... + n add up to?'],
      followUps: ['What if the table grew by 10 buckets each time?'],
    },
  ],

  exercises: [
    {
      id: 'load-factor-and-resizing-size',
      title: 'How many buckets at the end?',
      level: 'beginner',
      kind: 'function',
      functionName: 'bucketsAfter',
      prompt: [
        'A hash table starts with `start` buckets. Different keys are added one at a time, `keys` of them in all. After each add, if the load factor is over 0.75, the number of buckets doubles.',
        'Write `bucketsAfter(start, keys)`, which returns the number of buckets at the end. Only the count and the size matter, so you need no real keys.',
      ],
      examples: [
        { input: 'bucketsAfter(2, 5)', output: '8', note: 'The worked example: it grows at the 2nd key and the 4th.' },
        { input: 'bucketsAfter(4, 3)', output: '4', note: '3 ÷ 4 is exactly 0.75, which is not over the limit.' },
      ],
      constraints: ['start is a whole number from 1 to 64.', 'keys is a whole number from 0 to 10000.'],
      starter: {
        javascript: `function bucketsAfter(start, keys) {
  let size = start
  return size
}
`,
      },
      tests: [
        { args: [2, 5], returns: 8 },
        { args: [1, 0], returns: 1 },
        { args: [4, 3], returns: 4 },
        { args: [4, 4], returns: 8 },
        { args: [1, 1], returns: 2 },
        { args: [8, 100], returns: 256 },
      ],
      hints: [
        'Keep two numbers: how many keys so far, and how many buckets.',
        'For each new count: if count / size > 0.75, then size = size * 2.',
      ],
      solutions: [
        {
          title: 'Add the keys one at a time',
          code: {
            javascript: `function bucketsAfter(start, keys) {
  let size = start
  for (let count = 1; count <= keys; count++) {
    if (count / size > 0.75) {
      size = size * 2
    }
  }
  return size
}
`,
          },
          explanation:
            'The same check the table makes, after each key. One doubling is always enough: before a key arrives the load factor is at most 0.75, and halving it leaves it well under.',
          complexity: { time: 'O(n) for n keys.', space: 'O(1).' },
        },
        {
          title: 'Double until the keys fit',
          code: {
            javascript: `function bucketsAfter(start, keys) {
  let size = start
  while (keys / size > 0.75) {
    size = size * 2
  }
  return size
}
`,
          },
          explanation:
            'The table passes through every doubling and stops at the first size where all the keys fit under the limit: the first of start, 2 × start, 4 × start and so on where keys ÷ size is 0.75 or less. One loop step per grow, not per key.',
          complexity: { time: 'O(log n): one step per doubling.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'load-factor-and-resizing-rehash',
      title: 'Rehash into twice as many buckets',
      level: 'intermediate',
      kind: 'function',
      functionName: 'rehash',
      prompt: [
        'A hash table with chaining is given as an array of buckets, each an array of keys. Write `rehash(buckets)`, which returns a new array with twice as many buckets and every key rehashed into it.',
        'Go through the old buckets in order, and each bucket from first to last. Do not change the helper `hash(key, size)`.',
      ],
      examples: [
        { input: "rehash([['cat', 'dog'], []])", output: "[['cat'], [], ['dog'], []]", note: 'With 4 buckets, dog moves to bucket 2.' },
        { input: 'rehash([[]])', output: '[[], []]' },
      ],
      constraints: ['There is at least one bucket.', 'Keys are short words of small letters.'],
      starter: {
        javascript: `function rehash(buckets) {
  const size = buckets.length * 2
  const bigger = []
  for (let i = 0; i < size; i++) {
    bigger.push([])
  }
  // Put every key in its new bucket here.
  return bigger
}

// Helper: do not change it.
function hash(key, size) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}
`,
      },
      tests: [
        { args: [[['cat', 'dog'], []]], returns: [['cat'], [], ['dog'], []] },
        { args: [[[]]], returns: [[], []] },
        { args: [[['owl']]], returns: [['owl'], []] },
        { args: [[['cat', 'bee'], [], ['dog'], ['ant']]], returns: [['cat'], [], ['dog'], ['ant'], ['bee'], [], [], []] },
        { args: [[['tea', 'eat', 'ate'], []]], returns: [[], [], ['tea', 'eat', 'ate'], []] },
        { args: [[['ant', 'fox', 'yak', 'hen']]], returns: [[], ['ant', 'fox', 'yak', 'hen']] },
      ],
      hints: [
        'The new number of buckets is already worked out for you: size.',
        'You need two loops: one over the old buckets, one over the keys in each.',
        'For each key: bigger[hash(key, size)].push(key).',
      ],
      solutions: [
        {
          title: 'Every key of every bucket',
          code: {
            javascript: `function rehash(buckets) {
  const size = buckets.length * 2
  const bigger = []
  for (let i = 0; i < size; i++) {
    bigger.push([])
  }
  for (const bucket of buckets) {
    for (const key of bucket) {
      bigger[hash(key, size)].push(key)
    }
  }
  return bigger
}

// Helper: do not change it.
function hash(key, size) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}
`,
          },
          explanation:
            'Every key is hashed with the new size, not the old one. Keys that collided before may be split up, like cat and dog, while keys with the same total, like tea, eat and ate, stay together.',
          complexity: { time: 'O(n + b) for n keys and b buckets.', space: 'O(n + b) for the new buckets.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'hash-resize',
    input: {
      start: 2,
      commands: [
        { command: 'add', args: ['cat'] },
        { command: 'add', args: ['dog'] },
        { command: 'add', args: ['ant'] },
        { command: 'add', args: ['bee'] },
        { command: 'add', args: ['owl'] },
      ],
    },
    intro: 'The worked example: 2 buckets, then cat, dog, ant, bee and owl. Watch the load factor after each add, and when it goes over 0.75, watch the old and new buckets side by side while every key is rehashed.',
  },

  experiment: {
    visualizer: 'hash-resize',
    intro: 'Choose the starting buckets and the keys. Before each run, predict when the table will grow and how many keys it will rehash.',
    tasks: [
      'Start with 1 bucket and add one key. Predict whether the table grows, then run it and read the load factor at the end.',
      'Start with 4 buckets and add exactly three keys. 3 ÷ 4 is 0.75: predict whether the table grows. Then add a fourth key and predict again.',
      'Use the preset with the same key twice. Predict the count after the second add cat, then check.',
      'Use the preset with eight keys and 1 bucket. Predict how many times the table grows and how many keys are rehashed in all.',
    ],
  },

  quiz: [
    {
      id: 'load-factor-and-resizing-quiz-ratio',
      type: 'choice',
      question: 'A hash table holds 6 keys in 8 buckets. What is its load factor?',
      options: [
        { text: '0.75', correct: true, why: '6 keys divided by 8 buckets is 0.75.' },
        { text: '1.33', why: 'That is 8 ÷ 6, buckets divided by keys: the wrong way round.' },
        { text: '2', why: 'That is 8 − 6. The load factor divides; it does not subtract.' },
        { text: '6', why: 'That is the number of keys alone, not compared with the buckets.' },
      ],
    },
    {
      id: 'load-factor-and-resizing-quiz-grow',
      type: 'choice',
      question: 'A table with 4 buckets holds 3 keys and grows when its load factor is over 0.75. What happens when a fourth key is added?',
      options: [
        { text: 'It grows to 8 buckets and rehashes all 4 keys.', correct: true, why: '4 ÷ 4 is 1, over 0.75, so the buckets double and every key is put in its bucket again.' },
        { text: 'Nothing: a table only grows when it is completely full.', why: 'With chaining a table is never full. The limit is 0.75, and 1 is over it.' },
        { text: 'It grows to 5 buckets.', why: 'Growing by one bucket would mean growing on almost every add. It doubles.' },
        { text: 'It grows to 8 buckets and leaves each key where it was.', why: 'With 8 buckets many keys get a different bucket; a key left behind is lost.' },
      ],
    },
    {
      id: 'load-factor-and-resizing-quiz-moves',
      type: 'output',
      question: 'The letter codes of e, m and u add up to 327. What does this program print?',
      code: {
        javascript: `function hash(key, size) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

for (const size of [2, 4, 8, 16]) {
  console.log(hash('emu', size))
}
`,
      },
      answer: ['1', '3', '7', '7'],
      why: 'The remainders of 327 after dividing by 2, 4, 8 and 16 are 1, 3, 7 and 7. The key never changes, but its bucket can change at every grow.',
    },
    {
      id: 'load-factor-and-resizing-quiz-check',
      type: 'blank',
      question: 'This table grows when its load factor goes over 0.75. Fill in the gap with the load factor, so that seven adds into 4 buckets print 16.',
      code: {
        javascript: `let size = 4
let count = 0

function add() {
  count = count + 1
  if (___ > 0.75) {
    size = size * 2
  }
}

for (let i = 0; i < 7; i++) {
  add()
}
console.log(size)
`,
      },
      answers: ['count / size', 'count/size'],
      prints: ['16'],
      why: 'The 4th key makes the load factor 4 ÷ 4 = 1, so the table grows to 8; the 7th makes it 7 ÷ 8 = 0.875, so it grows to 16.',
    },
    {
      id: 'load-factor-and-resizing-quiz-copy',
      type: 'bug',
      question: 'After growing from 2 buckets to 4, this program checks that dog can still be found. It should print true. Which line is wrong?',
      code: {
        javascript: `let size = 2
let buckets = [['cat', 'dog'], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

const old = buckets
size = 4
buckets = [[], [], [], []]
for (let i = 0; i < old.length; i++) {
  for (const key of old[i]) {
    buckets[i].push(key)
  }
}
console.log(buckets[hash('dog')].includes('dog'))
`,
      },
      line: 17,
      fixed: {
        javascript: `let size = 2
let buckets = [['cat', 'dog'], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

const old = buckets
size = 4
buckets = [[], [], [], []]
for (let i = 0; i < old.length; i++) {
  for (const key of old[i]) {
    buckets[hash(key)].push(key)
  }
}
console.log(buckets[hash('dog')].includes('dog'))
`,
      },
      fixedPrints: ['true'],
      why: 'Line 17 keeps each key at its old bucket number, so dog sits in bucket 0 while hash, with 4 buckets, looks in bucket 2. Each key must be rehashed.',
    },
    {
      id: 'load-factor-and-resizing-quiz-steps',
      type: 'order',
      question: 'A new key has just been added to a table with chaining. Put the steps that follow in order.',
      steps: [
        'Work out the load factor: the count divided by the number of buckets.',
        'See that it is over the limit of 0.75.',
        'Make twice as many empty buckets.',
        'Rehash every key from the old buckets into the new ones.',
        'Throw the old buckets away.',
      ],
      why: 'The table knows it must grow only once it has compared the load factor with the limit. The new buckets must exist before keys go in, and the old ones can go only when every key has left.',
    },
  ],

  takeaways: [
    'The load factor is keys ÷ buckets. With chaining, it is the average length of a chain.',
    'As the load factor rises, collisions pile up and look-ups slow down, so a hash table grows when it passes a limit such as 0.75.',
    'Growing doubles the buckets and must rehash every key, because a key’s bucket depends on the number of buckets.',
    'One grow costs O(n), but doubling makes grows rare, so the amortized cost of an add stays O(1), as for dynamic arrays.',
    'A low limit trades memory, in empty buckets, for speed.',
  ],

  related: [
    { lesson: 'dynamic-arrays', why: 'The same doubling trick and the same amortized cost, for arrays.' },
    { lesson: 'collisions-chaining', why: 'The chains whose average length the load factor measures.' },
    { lesson: 'collisions-open-addressing', why: 'Probing, where the load factor can never pass 1 and a rehash clears out tombstones.' },
    { lesson: 'maps-and-sets-in-javascript', why: 'JavaScript’s own hash tables, which grow by themselves.' },
  ],
}
