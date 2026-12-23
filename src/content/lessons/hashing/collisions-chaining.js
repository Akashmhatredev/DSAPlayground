// Lesson 3 of "Hash maps and hash sets". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'collisions-chaining',
  module: 'hashing',
  title: 'Collisions and chaining',
  summary:
    'When two keys land in the same bucket it is a collision, which no hash function can prevent; chaining keeps a list in every bucket, so each operation walks only one short chain.',

  terms: [
    {
      term: 'collision',
      meaning: 'Two different keys landing in the same bucket of a hash table.',
    },
    {
      term: 'chaining',
      meaning: 'Handling collisions by keeping a list in every bucket, so that all the keys that land in a bucket are kept there one after another.',
    },
  ],

  intro: [
    'tea, eat and ate all add up to 314, so with 7 buckets all three land in bucket 6. The earlier lessons quietly handled this by letting each bucket hold a small list.',
    'This lesson gives that situation and that answer their names. It explains why two keys sharing a bucket can never be ruled out, how set, get and remove deal with it, and what it costs when it happens a little, and when it happens a lot.',
  ],

  why: [
    'A hash table squeezes a huge number of possible keys into a few buckets. Three-letter words made of a to z alone come to 26 × 26 × 26 = 17,576 possible keys, and a table might have 7 buckets. However good the hash function, some keys must share a bucket. A table that kept only one key per bucket would lose keys, so it needs a plan for sharing, and that plan decides how fast the table stays.',
  ],

  analogy: [
    'At the coat check, two people’s names both give hook 6. The first coat goes on the hook, and the second goes on the same hook, behind it.',
    'When either person comes back, the attendant goes to hook 6, the only hook the coat could be on, and looks through the coats hanging there, reading the name tag on each until the right one turns up. That is still quick while each hook holds a coat or two. If the rule sent every coat to hook 6, the attendant would be digging through a pile of five hundred coats.',
  ],

  beginner: [
    'A **collision** happens when two different keys land in the same bucket. With 7 buckets and the hash function that adds up letter codes, tea and eat both add up to 314, and 314 % 7 is 6. They collide in bucket 6.',
    'Collisions cannot be avoided. Put 8 keys into 7 buckets and at least one bucket must hold two, whatever the hash function does. They also happen much sooner than you might guess. In a group of just 23 people, the chance that two share a birthday is slightly more than a half, even though there are 365 days to choose from.',
    '**Chaining** is the simplest way to handle collisions. Every bucket keeps a list of entries, and every key that lands in a bucket joins its list, one after another, like links in a chain. Each entry holds its key as well as its value, because a bucket can now hold several keys, and they must be told apart.',
    'Here is the worked example, the one the demonstration runs, with 7 buckets:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Set tea to 1. tea hashes to 6. Bucket 6 is empty, so tea: 1 becomes the first entry of its chain.',
        'Set eat to 2. eat hashes to 6 too: a collision. Compare the one entry there: is tea the key eat? No. The chain ends without finding eat, so eat: 2 is added at the end. The chain in bucket 6 is now 2 long.',
        'Get eat. Hash it: 6. Walk the chain: tea, no; eat, yes. Give back 2, after looking at 2 entries.',
      ],
    },
    'Removing walks the chain in the same way and takes the entry out when it finds it. The entries after it close up. Nothing outside the one bucket is touched.',
    {
      type: 'code',
      code: {
        javascript: `function removeFrom(bucket, key) {
  for (let i = 0; i < bucket.length; i++) {
    if (bucket[i].key === key) {
      bucket.splice(i, 1)
      return
    }
  }
}

const chain = [
  { key: 'tea', value: 1 },
  { key: 'eat', value: 2 },
  { key: 'ate', value: 3 },
]
removeFrom(chain, 'eat')
console.log(chain.length)
console.log(chain[1].key)
`,
      },
      caption: 'Prints 2, then ate.',
    },
    'How long do the chains get? If n keys are spread evenly over m buckets, each chain holds about n ÷ m entries. With 7 keys in 7 buckets that is about one; with 70 keys in 7 buckets, about ten. So a hash table stays quick by having enough buckets for its keys. A later lesson shows how it grows its buckets when the chains get long.',
    'The worst case is every key in one chain. The table is then a single list, and get compares key after key, as slowly as a search through an array. The experiment starts on exactly that: a table with only one bucket.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the coat check',
      text: 'A collision is two names that give the same hook. Chaining hangs both coats on that hook, each with its name tag, and the attendant reads the tags on that one hook only. Short chains are hooks with a coat or two.',
    },
  ],

  technical: [
    'A collision is hash(a) = hash(b) for two keys a and b that are not equal. With more keys than buckets, at least one collision is certain. With fewer, it is still likely: if n keys land in m buckets at random, the chance of at least one collision passes a half once n is about 1.2 × √m. For 365 buckets that is about 23 keys, the birthday example.',
    'With chaining, each operation hashes the key and then walks the chain of that one bucket:',
    {
      type: 'list',
      items: [
        '`set` compares the key with each entry. If one matches, it replaces that value and stops. If the chain ends first, it adds a new entry at the end. It must walk the whole chain before adding, or a key could be stored twice.',
        '`get` compares until a key matches and gives back its value. If the chain ends, the key is not in the table, and no other bucket needs looking at.',
        '`remove` finds the entry and takes it out of the chain.',
      ],
    },
    'Cost: say n keys are spread evenly over m buckets. A get for a missing key walks a whole chain, about n ÷ m entries. A get for a key that is there stops part of the way along, after about half of that plus one. Keep m in proportion to n, and both stay constant on average. If every key lands in one bucket, set, get and remove all take linear time.',
    'The chain can be any kind of list. Here it is a JavaScript array; many libraries use a linked list, which takes an entry out without shifting the rest. Java’s `HashMap` turns a chain that grows long into a tree kept in order, so that even a crowded bucket is searched quickly.',
    'Chaining never runs out of room: a chain can always grow, so a table can hold more keys than it has buckets. It just gets slower as the chains grow, which is why hash tables add buckets when they fill up.',
    'Memory: the array of m buckets, one list for each, and one entry for each key holding the key and its value. The keys must be stored, not only the values, because a chain mixes keys that collided.',
  ],

  figures: [
    {
      figure: 'bucket-chains',
      caption: 'Chaining with 7 buckets. tea, eat and ate all add up to 314, so they collide in bucket 6 and form a chain of three entries. get ate walks that chain only.',
    },
  ],

  walkthrough: {
    intro: 'A hash table with chaining. Three keys collide in bucket 6, one key is set again, and get reports how many entries it looked at.',
    code: {
      javascript: `const size = 7
const buckets = [[], [], [], [], [], [], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function set(key, value) {
  const bucket = buckets[hash(key)]
  for (const entry of bucket) {
    if (entry.key === key) {
      entry.value = value
      return
    }
  }
  bucket.push({ key: key, value: value })
}

function get(key) {
  const bucket = buckets[hash(key)]
  let looks = 0
  for (const entry of bucket) {
    looks = looks + 1
    if (entry.key === key) {
      return entry.value + ' after ' + looks + ' looks'
    }
  }
  return 'not found after ' + looks + ' looks'
}

set('tea', 1)
set('eat', 2)
set('ate', 3)
set('eat', 7)
console.log(buckets[6].length)
console.log(get('ate'))
console.log(get('cat'))
`,
    },
    steps: [
      { lines: [1, 2], text: 'Seven buckets, each an empty array that will hold a chain.' },
      { lines: [35], text: 'The first command: set tea to 1.' },
      { lines: [12, 13], text: 'set asks hash for the bucket of tea.' },
      { lines: [4, 9], text: 'hash adds up 116 + 101 + 97 = 314, and 314 % 7 gives 6.' },
      { lines: [14, 20], text: 'Bucket 6 is empty, so the loop does not run, and tea: 1 is pushed as the first entry of the chain.' },
      { lines: [36], text: 'Set eat to 2. eat also adds up to 314: a collision in bucket 6.' },
      { lines: [14, 15], text: 'The loop compares the one entry, tea, with eat. They differ.' },
      { lines: [20], text: 'The chain ends without eat, so eat: 2 is pushed after tea. The chain is 2 long.' },
      { lines: [37], text: 'Set ate to 3: it compares tea and eat, finds neither is ate, and pushes it. The chain is 3 long.' },
      { lines: [38], text: 'Set eat to 7. Bucket 6 again.' },
      { lines: [14, 17], text: 'tea is not eat, but the next entry is, so its value becomes 7 and set stops. No new entry is added.' },
      { lines: [39], text: 'So the chain in bucket 6 still holds 3 entries, and 3 is printed.' },
      { lines: [40], text: 'Get ate, and print what get gives back.' },
      { lines: [23, 25], text: 'get finds bucket 6 and starts a count of the entries it looks at.' },
      { lines: [26, 30], text: 'tea, 1 look; eat, 2 looks; ate, 3 looks, and it matches. get gives back 3 after 3 looks, which is printed.' },
      { lines: [41], text: 'Get cat. cat adds up to 312, so bucket 4.' },
      { lines: [24, 26], text: 'Bucket 4 is empty, so the loop does not run, and looks stays 0.' },
      { lines: [32], text: 'get gives back not found after 0 looks, which is printed. Only bucket 4 was looked in.' },
    ],
    output: ['3', '3 after 3 looks', 'not found after 0 looks'],
  },

  complexity: {
    time: {
      summary: 'One hash, then a walk along one chain: short on average, the whole table at worst.',
      best: 'The key is the first entry of its chain, or its bucket is empty: one hash and at most one comparison.',
      average: 'With keys spread evenly and buckets in proportion to keys, a chain holds about n ÷ m entries, a small number that does not grow.',
      worst: 'Every key landed in one bucket, and the key wanted is last in the chain or missing: all n entries are compared.',
      growth: { best: 'constant', average: 'constant', worst: 'linear' },
      why: [
        'Hashing a short key is a fixed amount of work, and only one chain is walked.',
        'A chain holds the keys that collided in its bucket. Spread evenly, that is about n ÷ m of them, which stays small when the number of buckets grows with the number of keys.',
        'When every key collides, the one chain holds all n keys, and walking it is a linear search.',
      ],
    },
    space: {
      summary: 'One place for each bucket, and one entry for each key.',
      growth: 'linear',
      why: [
        'Every key is stored once, in one chain, together with its value.',
        'The buckets and their lists add a fixed amount for each bucket, and the number of buckets grows with the number of keys.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Simple: each bucket is an ordinary list, and set, get and remove each walk only one of them.',
      'A table never runs out of room: a chain can always grow, so it can hold more keys than buckets.',
      'Removing a key is clean: its entry is taken out of the chain, and nothing else changes.',
    ],
    cons: [
      'Every entry and every list takes memory beyond the keys and values themselves.',
      'Long chains make lookups slow; in the worst case the table becomes one long list.',
      'It only stays quick if the hash function spreads keys well and there are enough buckets.',
    ],
  },

  mistakes: [
    {
      title: 'Looking only at the first entry',
      text: 'After a collision, the key wanted may be second or third in the chain. Checking only the first entry of the bucket misses it. Walk the whole chain.',
      wrong: {
        javascript: `function get(key) {
  const bucket = buckets[hash(key)]
  if (bucket.length > 0 && bucket[0].key === key) {
    return bucket[0].value
  }
  return 'not found'
}
`,
      },
      right: {
        javascript: `const bucket = [
  { key: 'tea', value: 1 },
  { key: 'eat', value: 2 },
]

function getFrom(bucket, key) {
  for (const entry of bucket) {
    if (entry.key === key) {
      return entry.value
    }
  }
  return 'not found'
}

console.log(getFrom(bucket, 'eat'))
`,
      },
    },
    {
      title: 'Storing values without their keys',
      text: 'If a bucket holds only values, [1, 2], there is no way to tell whether 2 belongs to tea or to eat. With chaining, each entry must keep its key next to its value.',
      wrong: {
        javascript: `function set(key, value) {
  buckets[hash(key)].push(value)
}
`,
      },
    },
    {
      title: 'Expecting a good hash function to prevent collisions',
      text: 'A good hash function makes collisions rarer and spreads them out, but with more possible keys than buckets they will always happen. Every hash table needs a plan for them.',
    },
  ],

  applications: [
    {
      title: 'Java’s HashMap',
      text: 'Java’s standard hash table uses chaining: each bucket holds a list of entries, and a chain that grows long is turned into a tree so that it stays quick to search.',
    },
    {
      title: 'C++ unordered_map',
      text: 'The C++ standard library’s hash table lets a program ask how many buckets it has and how many entries are in each one, an interface built around buckets holding chains.',
    },
    {
      title: 'Hash indexes in databases',
      text: 'A database hash index keeps each bucket as a page on disk. When a bucket’s page is full, more pages are linked on behind it: chaining, one page at a time.',
    },
  ],

  interview: [
    {
      id: 'collisions-chaining-why',
      level: 'beginner',
      type: 'concept',
      question: 'What is a collision in a hash table, and why can a good hash function not prevent all of them?',
      expects: 'Two different keys with the same bucket. There are far more possible keys than buckets, so by the pigeonhole principle some must share; even with fewer keys than buckets they are likely, as the birthday example shows. A table needs a strategy, such as chaining.',
      approach: 'Count the possible keys and the buckets.',
      steps: [
        'A collision is two different keys getting the same bucket.',
        'Keys can be any of a huge number of strings, while the table has a few buckets.',
        'More keys than buckets forces at least one bucket to hold two.',
        'Even with fewer keys, random spreading gives collisions early: 23 people, a better than even chance of a shared birthday.',
      ],
      why: 'A hash function only decides which keys share; it cannot make room that is not there.',
      alternatives: [],
      hints: ['How many three-letter words are there?', 'Think about birthdays in a class.'],
      followUps: ['How does chaining handle a collision?', 'What does a collision cost?'],
    },
    {
      id: 'collisions-chaining-get',
      level: 'beginner',
      type: 'concept',
      question: 'Describe, step by step, how get works in a hash table that uses chaining, and what it costs.',
      expects: 'Hash the key, go to that bucket, walk its chain comparing keys, return the value on a match or not found at the end. Constant on average with short chains; linear if all keys are in one chain.',
      approach: 'Follow one key from hashing to the end of its chain.',
      steps: [
        'Work out the bucket with the hash function.',
        'Take the chain stored in that bucket.',
        'Compare each entry’s key with the key wanted, in order.',
        'On a match, give back that entry’s value.',
        'If the chain ends, the key is not in the table.',
      ],
      why: 'Every key that hashes to the bucket is in its chain, and no key can be anywhere else, so one chain is enough.',
      alternatives: ['Another way of handling collisions keeps one key per place and looks at the next places instead; the next lesson covers it.'],
      hints: ['Where could the key be?', 'When can you stop looking?'],
      followUps: ['How long is a chain on average?', 'What is the worst case, and when does it happen?'],
    },
    {
      id: 'collisions-chaining-remove',
      level: 'intermediate',
      type: 'coding',
      question: 'The table is `buckets`, an array of chains of { key, value } entries, with a function `hash(key)`. Write `remove(key)`, which takes the key out of the table if it is there. The starter’s `afterRemove` builds the table from each test’s keys, calls your `remove` and lists the keys left.',
      expects: 'Hash the key, loop over that chain with an index, splice the entry out when its key matches, and stop. Do nothing if the key is missing.',
      approach: 'Find the entry in its chain, then take it out.',
      steps: [
        'Find the chain with `buckets[hash(key)]`.',
        'Loop over it with an index i.',
        'When `chain[i].key === key`, splice out one entry at i and return.',
      ],
      code: {
        javascript: `function remove(key) {
  const chain = buckets[hash(key)]
  for (let i = 0; i < chain.length; i++) {
    if (chain[i].key === key) {
      chain.splice(i, 1)
      return
    }
  }
}

// Helpers: do not change these.
const size = 7
let buckets = []

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function afterRemove(keys, key) {
  buckets = [[], [], [], [], [], [], []]
  for (let i = 0; i < keys.length; i++) {
    buckets[hash(keys[i])].push({ key: keys[i], value: i })
  }
  remove(key)
  const left = []
  for (const chain of buckets) {
    for (const entry of chain) {
      left.push(entry.key)
    }
  }
  return left
}

console.log(afterRemove(['tea', 'eat'], 'tea'))
`,
      },
      why: 'The key can only be in its own chain, and each key is stored once, so taking out the first match removes it completely.',
      complexity: { time: 'O(1) on average; O(n) if every key is in one chain.', space: 'O(1).' },
      alternatives: ['Build a new chain holding every entry except the one with that key, and put it in the bucket.'],
      hints: ['You need the index of the entry to take it out.', '`splice(i, 1)` removes one item at index i.'],
      run: {
        kind: 'function',
        functionName: 'afterRemove',
        starter: {
          javascript: `function remove(key) {
  // Take the entry with this key out of its chain, if it is there. Nothing to return.
}

// Helpers: do not change these.
const size = 7
let buckets = []

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function afterRemove(keys, key) {
  buckets = [[], [], [], [], [], [], []]
  for (let i = 0; i < keys.length; i++) {
    buckets[hash(keys[i])].push({ key: keys[i], value: i })
  }
  remove(key)
  const left = []
  for (const chain of buckets) {
    for (const entry of chain) {
      left.push(entry.key)
    }
  }
  return left
}
`,
        },
        tests: [
          { args: [['tea', 'eat'], 'tea'], returns: ['eat'] },
          { args: [['tea', 'eat', 'ate'], 'eat'], returns: ['tea', 'ate'] },
          { args: [['cat', 'dog'], 'owl'], returns: ['cat', 'dog'] },
          { args: [[], 'cat'], returns: [] },
          { args: [['tea'], 'eat'], returns: ['tea'] },
          { args: [['cat', 'dog'], 'dog'], returns: ['cat'] },
        ],
      },
      followUps: ['Why does removing need no special care with chaining?'],
    },
  ],

  exercises: [
    {
      id: 'collisions-chaining-remove-key',
      title: 'Take a key out of its chain',
      level: 'beginner',
      kind: 'function',
      functionName: 'removeKey',
      prompt: [
        'A hash table with chaining is given as `buckets`: an array of chains, each an array of `{ key, value }` objects. Write `removeKey(buckets, key)`, which takes the key out of its chain if it is there, and returns the buckets.',
        'Use the `hash` helper in the starter. The number of buckets is `buckets.length`.',
      ],
      examples: [
        {
          input: "removeKey([[], [], [{ key: 'tea', value: 1 }, { key: 'eat', value: 2 }, { key: 'ate', value: 3 }]], 'eat')",
          output: "[[], [], [{ key: 'tea', value: 1 }, { key: 'ate', value: 3 }]]",
          note: 'All three add up to 314, and 314 % 3 is 2.',
        },
      ],
      constraints: ['1 to 7 buckets.', 'Each key appears at most once in the table.', 'Keep the other entries in their order.'],
      starter: {
        javascript: `function removeKey(buckets, key) {
  return buckets
}

// Helper: do not change this.
function hash(key, size) {
  let total = 0
  for (const letter of key) {
    total = total + letter.charCodeAt(0)
  }
  return total % size
}
`,
      },
      tests: [
        { args: [[[], [], [{ key: 'tea', value: 1 }, { key: 'eat', value: 2 }, { key: 'ate', value: 3 }]], 'eat'], returns: [[], [], [{ key: 'tea', value: 1 }, { key: 'ate', value: 3 }]] },
        { args: [[[], [], [{ key: 'tea', value: 1 }, { key: 'eat', value: 2 }, { key: 'ate', value: 3 }]], 'ate'], returns: [[], [], [{ key: 'tea', value: 1 }, { key: 'eat', value: 2 }]] },
        { args: [[[{ key: 'cat', value: 5 }], [], [{ key: 'tea', value: 1 }]], 'cat'], returns: [[], [], [{ key: 'tea', value: 1 }]] },
        { args: [[[{ key: 'cat', value: 5 }], [], [{ key: 'tea', value: 1 }]], 'eat'], returns: [[{ key: 'cat', value: 5 }], [], [{ key: 'tea', value: 1 }]] },
        { args: [[[], [], []], 'owl'], returns: [[], [], []] },
        { args: [[[{ key: 'cat', value: 1 }, { key: 'dog', value: 2 }, { key: 'owl', value: 3 }]], 'dog'], returns: [[{ key: 'cat', value: 1 }, { key: 'owl', value: 3 }]] },
      ],
      hints: [
        'The chain is `buckets[hash(key, buckets.length)]`.',
        'Loop over the chain with an index, so that you know where the key is.',
        'When the keys match, `chain.splice(i, 1)` takes the entry out. A key that is not there leaves everything as it was.',
      ],
      solutions: [
        {
          title: 'Find it, then splice it out',
          code: {
            javascript: `function removeKey(buckets, key) {
  const chain = buckets[hash(key, buckets.length)]
  for (let i = 0; i < chain.length; i++) {
    if (chain[i].key === key) {
      chain.splice(i, 1)
      return buckets
    }
  }
  return buckets
}

// Helper: do not change this.
function hash(key, size) {
  let total = 0
  for (const letter of key) {
    total = total + letter.charCodeAt(0)
  }
  return total % size
}
`,
          },
          explanation: 'Only the key’s own chain is looked through. splice takes the matching entry out, and the entries after it close up. eat hashes to the bucket tea is in, but is not in the chain, so nothing changes.',
          complexity: { time: 'O(1) on average; O(n) if every key is in one chain.', space: 'O(1).' },
        },
        {
          title: 'Build the chain again without the key',
          code: {
            javascript: `function removeKey(buckets, key) {
  const where = hash(key, buckets.length)
  const kept = []
  for (const entry of buckets[where]) {
    if (entry.key !== key) {
      kept.push(entry)
    }
  }
  buckets[where] = kept
  return buckets
}

// Helper: do not change this.
function hash(key, size) {
  let total = 0
  for (const letter of key) {
    total = total + letter.charCodeAt(0)
  }
  return total % size
}
`,
          },
          explanation: 'Copy every entry of the chain except the one with the key into a new list, and put the new list in the bucket. It always walks the whole chain and makes a copy of it, but there is no index to get wrong.',
          complexity: { time: 'O(1) on average; O(n) at worst.', space: 'O(c) for a chain of c entries.' },
        },
      ],
    },
    {
      id: 'collisions-chaining-looks',
      title: 'How many looks?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'looksToGet',
      prompt: [
        'The keys in `keys` are set, in order, into a hash table with chaining and `size` buckets, using the `hash` helper. Setting a key that is already there does not add an entry. Write `looksToGet(keys, size, target)`, which returns how many entries get compares when it then looks for `target`.',
        'get walks the chain of target’s bucket and stops at the entry with target, which counts as a look. If target is not there, it walks the whole chain.',
      ],
      examples: [
        { input: "looksToGet(['tea', 'eat', 'ate'], 7, 'ate')", output: '3' },
        { input: "looksToGet(['tea', 'eat', 'ate'], 7, 'cat')", output: '0', note: 'cat’s bucket, 4, is empty.' },
      ],
      constraints: ['0 to 10 keys of lower-case letters.', 'size is a whole number from 1 to 11.'],
      starter: {
        javascript: `function looksToGet(keys, size, target) {
  return keys.indexOf(target) + 1
}

// Helper: do not change this.
function hash(key, size) {
  let total = 0
  for (const letter of key) {
    total = total + letter.charCodeAt(0)
  }
  return total % size
}
`,
      },
      tests: [
        { args: [['tea', 'eat', 'ate'], 7, 'ate'], returns: 3 },
        { args: [['tea', 'eat', 'ate'], 7, 'tea'], returns: 1 },
        { args: [['tea', 'eat', 'ate'], 7, 'cat'], returns: 0 },
        { args: [['tea', 'eat', 'ate'], 7, 'eta'], returns: 3 },
        { args: [['tea', 'tea', 'eat'], 7, 'eat'], returns: 2 },
        { args: [['cat', 'dog', 'owl'], 1, 'owl'], returns: 3 },
      ],
      hints: [
        'The starter counts as if the keys were in one array. Only the keys in target’s bucket matter.',
        'Build the buckets: for each key, push it into its chain unless it is already there.',
        'Then walk target’s chain, counting, and stop when you reach target.',
      ],
      solutions: [
        {
          title: 'Build the table, then walk one chain',
          code: {
            javascript: `function looksToGet(keys, size, target) {
  const buckets = []
  for (let i = 0; i < size; i++) {
    buckets.push([])
  }
  for (const key of keys) {
    const chain = buckets[hash(key, size)]
    if (!chain.includes(key)) {
      chain.push(key)
    }
  }
  let looks = 0
  for (const key of buckets[hash(target, size)]) {
    looks = looks + 1
    if (key === target) {
      return looks
    }
  }
  return looks
}

// Helper: do not change this.
function hash(key, size) {
  let total = 0
  for (const letter of key) {
    total = total + letter.charCodeAt(0)
  }
  return total % size
}
`,
          },
          explanation: 'This does what the table does: each new key joins the end of its chain, and a repeated key does not. Then get walks target’s chain and counts. eta is not a key, but it adds up to 314 too, so get walks all three entries of bucket 6 before giving up.',
          complexity: { time: 'O(n) on average for n keys; O(n²) if every key is in one chain.', space: 'O(n + m).' },
        },
        {
          title: 'Keep only target’s chain',
          code: {
            javascript: `function looksToGet(keys, size, target) {
  const home = hash(target, size)
  const chain = []
  for (const key of keys) {
    if (hash(key, size) === home && !chain.includes(key)) {
      chain.push(key)
    }
  }
  const at = chain.indexOf(target)
  if (at === -1) {
    return chain.length
  }
  return at + 1
}

// Helper: do not change this.
function hash(key, size) {
  let total = 0
  for (const letter of key) {
    total = total + letter.charCodeAt(0)
  }
  return total % size
}
`,
          },
          explanation: 'Only the keys that collide with target can ever be compared, so build that one chain and nothing else. If target is in it at index at, get looks at at + 1 entries; if not, it looks at the whole chain.',
          complexity: { time: 'O(n) hashes, plus the work of keeping the chain free of repeats.', space: 'O(c) for a chain of c keys.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'hash-table',
    input: {
      method: 'chaining',
      hashing: 'letters',
      size: 7,
      commands: [
        { command: 'set', args: ['tea', 1] },
        { command: 'set', args: ['eat', 2] },
        { command: 'get', args: ['eat'] },
      ],
    },
    intro: 'tea and eat collide in bucket 6. Watch eat join the end of the chain after being compared with tea, and get eat walk the chain to find it.',
  },

  experiment: {
    visualizer: 'hash-table',
    input: {
      method: 'chaining',
      hashing: 'letters',
      size: 1,
      commands: [
        { command: 'set', args: ['cat', 1] },
        { command: 'set', args: ['dog', 2] },
        { command: 'set', args: ['owl', 3] },
        { command: 'get', args: ['owl'] },
      ],
    },
    intro: 'This table starts with a single bucket, so every key collides. Change the number of buckets, the hash function and the commands, and count the entries each get looks at.',
    tasks: [
      'With 1 bucket, predict how many entries get owl looks at. Run it and check.',
      'Change to 7 buckets and run the same commands. Predict how many entries get owl looks at now.',
      'Go back to 1 bucket and add set dog 9 before get owl. Will the chain grow to four entries? Predict, then check.',
      'Use 7 buckets with set tea 1, set eat 2, set ate 3, get ate. Then switch to mixing the letters in order. Predict how many entries get ate looks at each time.',
    ],
  },

  quiz: [
    {
      id: 'collisions-chaining-quiz-what',
      type: 'choice',
      question: 'What is a collision in a hash table?',
      options: [
        { text: 'Two different keys landing in the same bucket.', correct: true, why: 'That is the definition: the hash function gives the same bucket for two keys that are not equal.' },
        { text: 'The same key being set twice.', why: 'Setting a key again just replaces its value. A collision needs two different keys.' },
        { text: 'A hash value bigger than the number of buckets.', why: 'The remainder by the number of buckets prevents that. A collision is about two keys sharing a bucket.' },
        { text: 'Two keys with the same value.', why: 'Values may repeat freely; they play no part in choosing a bucket. Only keys are hashed.' },
      ],
    },
    {
      id: 'collisions-chaining-quiz-lengths',
      type: 'output',
      question: 'tea adds up to 314 and cat to 312. What does this program print?',
      code: {
        javascript: `const size = 7
const buckets = [[], [], [], [], [], [], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function set(key, value) {
  const bucket = buckets[hash(key)]
  for (const entry of bucket) {
    if (entry.key === key) {
      entry.value = value
      return
    }
  }
  bucket.push({ key: key, value: value })
}

set('tea', 1)
set('cat', 2)
set('eat', 3)
set('tea', 4)
console.log(buckets[6].length + ' ' + buckets[4].length)
`,
      },
      answer: ['2 1'],
      why: 'tea and eat collide in bucket 6. Setting tea again replaces its value instead of adding an entry, so bucket 6 holds 2 entries. cat is alone in bucket 4.',
    },
    {
      id: 'collisions-chaining-quiz-splice',
      type: 'blank',
      question: 'Fill in the gap so that only the entry with the key eat is taken out of the chain. The program should print tea ate.',
      code: {
        javascript: `const chain = [
  { key: 'tea', value: 1 },
  { key: 'eat', value: 2 },
  { key: 'ate', value: 3 },
]

for (let i = 0; i < chain.length; i++) {
  if (chain[i].key === 'eat') {
    chain.splice(i, ___)
  }
}

console.log(chain[0].key + ' ' + chain[1].key)
`,
      },
      answers: ['1'],
      prints: ['tea ate'],
      why: '`splice(i, 1)` removes one item at index i. A bigger number would also take out ate, the entry after eat.',
    },
    {
      id: 'collisions-chaining-quiz-value',
      type: 'bug',
      question: 'tea and eat share bucket 6. This should print 2, the value of eat, but it prints 1. Which line is wrong?',
      code: {
        javascript: `const buckets = [[], [], [], [], [], [], []]
buckets[6].push({ key: 'tea', value: 1 })
buckets[6].push({ key: 'eat', value: 2 })

function getFrom(bucket, key) {
  for (const entry of bucket) {
    if (entry.key === key) {
      return bucket[0].value
    }
  }
  return 'not found'
}

console.log(getFrom(buckets[6], 'eat'))
`,
      },
      line: 8,
      fixed: {
        javascript: `const buckets = [[], [], [], [], [], [], []]
buckets[6].push({ key: 'tea', value: 1 })
buckets[6].push({ key: 'eat', value: 2 })

function getFrom(bucket, key) {
  for (const entry of bucket) {
    if (entry.key === key) {
      return entry.value
    }
  }
  return 'not found'
}

console.log(getFrom(buckets[6], 'eat'))
`,
      },
      fixedPrints: ['2'],
      why: 'The loop finds the right entry, but then gives back the value of the first entry in the chain, which belongs to tea. After a collision, the entry that matched is the one whose value is wanted.',
    },
    {
      id: 'collisions-chaining-quiz-set-steps',
      type: 'order',
      question: 'Put the steps of setting a key in a hash table with chaining in order.',
      steps: [
        'Hash the key to find its bucket.',
        'Compare the key with each entry in that bucket’s chain.',
        'If an entry has the same key, replace its value and stop.',
        'If the chain ends without a match, add a new entry at the end.',
      ],
      why: 'The bucket must be known before its chain can be walked, and a new entry may only be added once the whole chain has been checked for the key.',
    },
    {
      id: 'collisions-chaining-quiz-worst',
      type: 'choice',
      question: 'A table with chaining holds 1,000 keys, and every one of them landed in the same bucket. How many entries might get compare?',
      options: [
        { text: 'Up to 1,000: the whole chain.', correct: true, why: 'All the keys are in one chain, so a key near its end, or a missing key, means comparing every entry: as slow as searching an array.' },
        { text: 'About 1, because hash tables take constant time.', why: 'That is the average when keys are spread out. Here they all collided, which is the worst case.' },
        { text: 'About 10, as binary search would need.', why: 'A chain is not kept in order, so it cannot be halved. It is walked one entry at a time.' },
        { text: 'None: the table cannot hold 1,000 keys in one bucket.', why: 'With chaining a chain can always grow. The table holds them all; it is just slow.' },
      ],
    },
  ],

  takeaways: [
    'A collision is two different keys landing in the same bucket.',
    'Collisions cannot be avoided: there are more possible keys than buckets, and they happen sooner than you might guess.',
    'Chaining keeps a list in every bucket; each entry holds its key, so keys in the same bucket can be told apart.',
    'set, get and remove hash the key, then walk only that bucket’s chain.',
    'With keys spread evenly, a chain holds about n ÷ m entries, so the average is constant; if every key lands in one bucket, the work is linear.',
  ],

  related: [
    { lesson: 'hash-functions', why: 'Spreading keys well, which keeps the chains short.' },
    { lesson: 'collisions-open-addressing', why: 'The other way of handling collisions: one key per place, and try the next place.' },
    { lesson: 'load-factor-and-resizing', why: 'How a table adds buckets when its chains get long.' },
    { module: 'linked-lists', why: 'A linked list is a common choice for the chain in each bucket.' },
  ],
}
