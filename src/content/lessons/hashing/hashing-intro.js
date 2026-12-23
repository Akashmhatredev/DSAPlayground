// Lesson 1 of "Hash maps and hash sets". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'hashing-intro',
  module: 'hashing',
  title: 'Hash tables: a coat check for data',
  summary:
    'A hash table keeps key-value pairs in numbered buckets and uses a hash function to work out which bucket a key belongs in, so finding a key means looking in one bucket instead of searching everything.',

  terms: [
    {
      term: 'key-value pair',
      meaning: 'Two things stored together: a key, which is what you look something up by, and a value, which is what is stored under that key.',
    },
    {
      term: 'hash table',
      meaning: 'A way of storing key-value pairs in an array of buckets, so that any key can be found by working out its bucket instead of searching for it.',
    },
    {
      term: 'bucket',
      meaning: 'One numbered place in a hash table, counted from 0. It holds the pairs whose keys the hash function sends there.',
    },
    {
      term: 'hash function',
      meaning: 'A function that turns a key into a bucket number, and gives the same number every time it is given the same key.',
    },
  ],

  intro: [
    'You already know how to find something in an array when you know its index: `prices[3]` goes straight to box 3. But often you do not have a number. You have a name. You want the phone number of Mia, the price of an apple, or the score of the player called fox.',
    'This lesson shows the idea that makes looking things up by name as quick as looking them up by index: the hash table. It turns the name itself into a box number, so that it can go straight to the right box.',
  ],

  why: [
    'Looking things up by name is everywhere: contacts in a phone, words in a dictionary, usernames on a website. The simple way is an array of pairs, each holding a name and what goes with it, searched one pair at a time: a linear search. With a million names, making sure a name is not there means checking all million.',
    'Keeping the pairs sorted helps: binary search needs about 20 looks among a million. But then every new name must be inserted in its sorted place, and everything after it shifts along. A hash table finds, adds and removes a name in a few steps, however many names there are.',
  ],

  analogy: [
    'At a theatre, you leave your coat at the coat check. The attendant hangs it on a hook, say hook 17, and gives you a ticket with 17 on it. Behind the counter there are hundreds of numbered hooks.',
    'After the show, you hand over your ticket. The attendant does not search along the hooks. The number on the ticket says exactly which hook to go to, so it takes the same short time whether ten coats are hanging there or five hundred.',
    'A hash table is that coat check with one difference: nobody hands you a ticket. The table works out the hook number from the name itself, with a fixed rule. Give it the same name later, and the rule gives the same hook again.',
  ],

  beginner: [
    'A **key-value pair** is two things stored together: the key, which you look things up by, and the value, which is stored under it. In a shop, the key apple might go with the value 40, its price. Each key appears only once, but two keys may have the same value.',
    'A **hash table** stores key-value pairs in an array of **buckets**. A bucket is one place in that array, numbered from 0 like any index: a table with 7 buckets has buckets 0 to 6.',
    'Which bucket does a pair go in? A **hash function** decides. It takes a key and gives back a bucket number, the same number every time for the same key. If it did not, you would put a key in one bucket and look for it in another. Working out a key’s bucket like this is called hashing the key.',
    'Here is the hash function this topic starts with. Every character has a number, its character code, and `charCodeAt(0)` gives it to you: `\'c\'.charCodeAt(0)` is 99. The function adds up the codes of the letters, then takes the remainder after dividing by the number of buckets, with `%`. A remainder after dividing by 7 is always 0 to 6, so it is always a bucket that exists.',
    {
      type: 'code',
      code: {
        javascript: `const size = 7

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

console.log(hash('cat'))
console.log(hash('dog'))
console.log(hash('ant'))
console.log(hash('owl'))
`,
      },
      caption: 'Prints 4, then 6, then 1, then 2.',
    },
    'For cat, c is 99, a is 97 and t is 116, which add up to 312. 312 divided by 7 is 44, with 4 left over, so cat belongs in bucket 4.',
    'The worked example starts with 7 empty buckets and does five things:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Set cat to 3. cat hashes to 4, so the pair cat: 3 goes into bucket 4.',
        'Set dog to 5. d, o and g add up to 314, and 314 % 7 is 6: bucket 6.',
        'Set ant to 1. ant adds up to 323, and 323 % 7 is 1: bucket 1.',
        'Get dog. Hash it again: 6. Look in bucket 6, find dog, and give back 5. No other bucket is looked at.',
        'Get owl. 338 % 7 is 2, and bucket 2 is empty, so owl is not in the table. One look was enough to be sure.',
      ],
    },
    'In an array of the same pairs, making sure owl is missing means checking every pair: with a million pairs, a million checks. The hash table still goes straight to one bucket.',
    'Two keys can land in the same bucket: tea and eat have the same letters, so both add up to 314 and belong in bucket 6. That is why each bucket holds a small list of pairs. The next lessons deal with that.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the coat check',
      text: 'The key is the name on the coat, the bucket is the hook, and the hash function is the rule that turns a name into a hook number. The same name always gives the same hook, so nobody has to search.',
    },
  ],

  technical: [
    'A hash table of size m is an array of m buckets, indexed 0 to m − 1, and its hash function turns every key into one of those indexes. All three operations start by hashing the key:',
    {
      type: 'list',
      items: [
        '`set(key, value)` looks through that bucket. If the key is there, its value is replaced; if not, a new pair is added. A key is never stored twice.',
        '`get(key)` looks through that bucket only, and gives back the value, or says it is not found.',
        '`remove(key)` finds the key in its bucket and takes the pair out.',
      ],
    },
    '`%` keeps the bucket number in range: for a total of 0 or more, `total % m` is always from 0 to m − 1. Without it, cat would point at `buckets[312]`, which is `undefined` in a table of 7.',
    '`charCodeAt(i)` gives the code of the character at index i, a whole number from 0 to 65535. The letters a to z are 97 to 122 and A to Z are 65 to 90, so `Cat` and `cat` add up to different totals. They are different keys, and `===` compares keys case-sensitively too.',
    'Hashing reads each letter of the key once, which for short keys is a small, fixed amount of work. Then only one bucket is searched. With n keys spread evenly over m buckets, a bucket holds about n ÷ m pairs. Keep m growing with n, and that stays at a pair or two: constant time on average. At worst every key lands in the same bucket, and a search compares all n pairs: linear time. A good hash function makes that very unlikely, as the next lesson shows.',
    'A hash table keeps no order. It cannot give you the smallest key, or the keys in the order they were added, without looking at every bucket. If you need order, use a sorted array.',
    'JavaScript has hash tables built in. The language rules say that its `Map`, covered in a later lesson, must on average find a key faster than checking every pair, and browsers build it as a hash table.',
  ],

  figures: [
    {
      figure: 'hash-buckets',
      caption:
        'A hash table with 7 buckets after cat, dog and ant are set. The codes of cat add up to 312, and 312 % 7 gives bucket 4. To get a key, only its own bucket is looked at.',
    },
  ],

  walkthrough: {
    intro: 'A whole hash table: 7 buckets, the hash function, set and get, running the worked example. Watch each get go to one bucket only.',
    code: {
      javascript: `const size = 7
const buckets = []
for (let i = 0; i < size; i++) {
  buckets.push([])
}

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
  for (const entry of bucket) {
    if (entry.key === key) {
      return entry.value
    }
  }
  return 'not found'
}

set('cat', 3)
set('dog', 5)
set('ant', 1)
console.log(get('dog'))
console.log(get('owl'))
`,
    },
    steps: [
      { lines: [1, 5], text: '`buckets` starts as an empty array, and the loop pushes an empty array into it seven times. Each one is a bucket, numbered by its index, 0 to 6.' },
      { lines: [36], text: 'The functions were only declared. This is the first line that uses one: set cat to 3.' },
      { lines: [15, 16], text: 'set needs the bucket for cat, so it calls hash.' },
      { lines: [7, 12], text: 'hash adds the code of each letter to total: 99, 97, 116. total is 312, and 312 % 7 gives back 4.' },
      { lines: [16, 17], text: 'Back in set, `bucket` is `buckets[4]`, still empty, so the loop over its entries does not run.' },
      { lines: [18, 21], text: 'These lines run only when the bucket holds pairs. If cat were there, they would replace its value and stop.' },
      { lines: [23], text: 'A new pair is pushed into bucket 4, as an object with a key and a value: cat with 3.' },
      { lines: [37, 38], text: 'The same for dog, which adds up to 314 and goes into bucket 6, and ant, 323, which goes into bucket 1.' },
      { lines: [39], text: 'console.log calls get with dog, and will print what get gives back.' },
      { lines: [26, 27], text: 'get hashes dog again. The same key gives the same total, 314, and the same bucket, 6.' },
      { lines: [28, 30], text: 'The one entry in bucket 6 has the key dog, so get gives back its value, and line 39 prints 5.' },
      { lines: [40], text: 'Now get owl, and print the answer.' },
      { lines: [27], text: 'owl adds up to 338, and 338 % 7 is 2: bucket 2.' },
      { lines: [28, 33], text: 'Bucket 2 is empty, so the loop does not run, and get gives back not found, which line 40 prints.' },
    ],
    output: ['5', 'not found'],
  },

  complexity: {
    time: {
      summary: 'Hash the key, then look only at the pairs in its bucket: a step or two on average, however many keys there are.',
      best: 'The key’s bucket is empty or holds only that key: one hash and at most one comparison.',
      average: 'With the keys spread evenly over enough buckets, a bucket holds a pair or two, so the work does not grow with the table.',
      worst: 'Every key has landed in the same bucket, so a search compares all n pairs.',
      growth: { best: 'constant', average: 'constant', worst: 'linear' },
      why: [
        'Hashing reads the letters of the key once, a small fixed amount of work for short keys.',
        'Then one bucket is looked at. With n keys spread evenly over m buckets, it holds about n ÷ m pairs, which stays small when m grows with n.',
        'If every key shares one bucket, that bucket holds all n pairs, and the search is a linear search.',
      ],
    },
    space: {
      summary: 'One place for each bucket, and one pair for each key.',
      growth: 'linear',
      why: [
        'The array of buckets takes m places, and every key-value pair is stored once, in its bucket.',
        'The number of buckets is kept in step with the number of keys, so the memory grows in step with n.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Finding, adding and removing a key take about the same few steps whether the table holds ten keys or a million.',
      'Keys can be words, not just positions, so you look things up by the name you actually have.',
      'Adding a key never shifts other pairs along, as inserting into a sorted array does.',
    ],
    cons: [
      'A hash table keeps no order: it cannot list its keys sorted, or find the smallest, without looking at every bucket.',
      'It keeps room for buckets that may be empty, so it uses more memory than an array of the same pairs.',
      'Its speed depends on the hash function. If many keys land in one bucket, a lookup slows down to a search through them.',
    ],
  },

  mistakes: [
    {
      title: 'Searching every bucket for the key',
      text: 'If get loops over all the buckets, it does as much work as a search through an array of pairs, and the hash was worked out for nothing. Hash the key, and look in that bucket alone.',
      wrong: {
        javascript: `function get(key) {
  for (const bucket of buckets) {
    for (const entry of bucket) {
      if (entry.key === key) {
        return entry.value
      }
    }
  }
  return 'not found'
}
`,
      },
      right: {
        javascript: `const size = 7
const buckets = [[], [], [], [], [], [], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function get(key) {
  const bucket = buckets[hash(key)]
  for (const entry of bucket) {
    if (entry.key === key) {
      return entry.value
    }
  }
  return 'not found'
}

buckets[hash('dog')].push({ key: 'dog', value: 5 })
console.log(get('dog'))
`,
      },
    },
    {
      title: 'Forgetting the remainder',
      text: 'Without `% size`, the hash function gives back the whole total, 312 for cat, and `buckets[312]` is `undefined` in a table of 7 buckets. Looping over it stops the program with a TypeError.',
      wrong: {
        javascript: `function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total
}
`,
      },
      right: {
        javascript: `const size = 7

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

console.log(hash('cat'))
`,
      },
    },
    {
      title: 'Adding a key a second time',
      text: 'If set pushes a new pair without first looking for the key in its bucket, setting cat twice leaves two cat pairs, and get gives back the old value. set must replace the value of a key that is already there.',
    },
  ],

  applications: [
    {
      title: 'Checking whether a username is taken',
      text: 'When you sign up to a website, it must tell you at once whether your username is already in use. With the usernames as keys in a hash table, that takes one hash and a look in one bucket, however many people have signed up.',
    },
    {
      title: 'Names in a program',
      text: 'While a program runs, the language has to find what each variable name and function name stands for. Language tools commonly keep those names in hash tables, so that a name is found in a step or two.',
    },
    {
      title: 'Finding rows in a database',
      text: 'Databases can build a hash index on a column, such as an email address. Finding the row with a given email then means hashing the email and going to its bucket, instead of reading every row.',
    },
  ],

  interview: [
    {
      id: 'hashing-intro-fast',
      level: 'beginner',
      type: 'concept',
      question: 'What is a hash table, and why can it find a key without looking at every key it holds?',
      expects:
        'An array of buckets holding key-value pairs. A hash function turns a key into a bucket index, the same every time, so each operation compares only the pairs in one bucket. Constant time on average; linear if every key lands in one bucket.',
      approach: 'Start from finding an item by index in an array, then explain how a key can become an index.',
      steps: [
        'An array finds an item in one step when you know its index.',
        'A hash function turns a key into an index: the number of its bucket.',
        'set, get and remove look only in that bucket, which holds a pair or two when keys are spread out.',
      ],
      why: 'The same key always gives the same bucket, so the place of a key is worked out instead of searched for.',
      alternatives: ['A sorted array with binary search also avoids checking everything, in about log₂ n looks, but every insert shifts items along.'],
      hints: ['How does an array find item 5 straight away?', 'What could turn a word into a number?'],
      followUps: ['What happens when two keys land in the same bucket?', 'What makes a hash function good?'],
    },
    {
      id: 'hashing-intro-trace',
      level: 'beginner',
      type: 'output',
      question: 'With this hash function and 5 buckets, which bucket does each key go into, and what does the program print?',
      snippet: {
        javascript: `const size = 5

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

const buckets = [[], [], [], [], []]
for (const key of ['cat', 'dog', 'ant']) {
  buckets[hash(key)].push(key)
}

const lengths = []
for (const bucket of buckets) {
  lengths.push(bucket.length)
}
console.log(lengths.join(' '))
`,
      },
      expects: 'cat adds up to 312, dog to 314 and ant to 323. The remainders by 5 are 2, 4 and 3, so each key has a bucket of its own and the program prints 0 0 1 1 1.',
      approach: 'Add up the codes of each key and take the remainder by 5.',
      steps: [
        'cat: 99 + 97 + 116 = 312, and 312 % 5 = 2.',
        'dog: 100 + 111 + 103 = 314, and 314 % 5 = 4.',
        'ant: 97 + 110 + 116 = 323, and 323 % 5 = 3.',
        'Buckets 2, 3 and 4 hold one key each, so the lengths are 0, 0, 1, 1, 1.',
      ],
      why: 'A remainder by 5 is always 0 to 4, so every key goes into one of the five buckets.',
      alternatives: [],
      hints: ['The codes of a to z are 97 to 122.', 'Only the remainder after dividing by 5 matters.'],
      followUps: ['What would print with 1 bucket instead of 5?'],
    },
    {
      id: 'hashing-intro-has',
      level: 'intermediate',
      type: 'coding',
      question: 'A hash table is kept as `buckets`, an array of arrays of { key, value } objects, with a function `hash(key)` that gives the bucket number. Write `has(key)`, which returns true if the key is in the table and false if not. The starter’s `lookUp` builds the table from each test’s keys, then asks your `has`.',
      expects: 'Hash the key, loop over that bucket only, return true on a match and false after the loop. Constant time on average, linear at worst.',
      approach: 'Do what get does, but give back true or false instead of a value.',
      steps: [
        'Find the bucket with `buckets[hash(key)]`.',
        'Loop over its entries; if an entry’s key is the key wanted, return true.',
        'After the loop, return false: the key could not be in any other bucket.',
      ],
      code: {
        javascript: `function has(key) {
  const bucket = buckets[hash(key)]
  for (const entry of bucket) {
    if (entry.key === key) {
      return true
    }
  }
  return false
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

function lookUp(keys, key) {
  buckets = [[], [], [], [], [], [], []]
  for (let i = 0; i < keys.length; i++) {
    buckets[hash(keys[i])].push({ key: keys[i], value: i })
  }
  return has(key)
}

console.log(lookUp(['dog'], 'dog'))
console.log(lookUp(['dog'], 'owl'))
`,
      },
      why: 'A key can only be in the bucket its hash points to, so finding nothing there proves it is not in the table.',
      complexity: { time: 'O(1) on average; O(n) if every key is in one bucket.', space: 'O(1).' },
      alternatives: ['If the table already has `get(key)`, which gives undefined for a missing key, `has` could return whether get’s answer is not undefined. It is shorter, but wrong for a key stored with the value undefined, so the loop is safer.'],
      hints: ['Which bucket could the key be in?', 'Loop over that bucket and compare the key of each entry.'],
      run: {
        kind: 'function',
        functionName: 'lookUp',
        starter: {
          javascript: `function has(key) {
  // Return true if key is in the table, and false if not.
  return false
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

function lookUp(keys, key) {
  buckets = [[], [], [], [], [], [], []]
  for (let i = 0; i < keys.length; i++) {
    buckets[hash(keys[i])].push({ key: keys[i], value: i })
  }
  return has(key)
}
`,
        },
        tests: [
          { args: [['dog'], 'dog'], returns: true },
          { args: [['dog'], 'owl'], returns: false },
          { args: [[], 'cat'], returns: false },
          { args: [['tea', 'eat'], 'eat'], returns: true },
          { args: [['tea'], 'eat'], returns: false },
          { args: [['cat', 'dog', 'owl'], 'owl'], returns: true },
        ],
      },
      followUps: ['How would you count how many keys the table holds?'],
    },
  ],

  exercises: [
    {
      id: 'hashing-intro-bucket-for',
      title: 'Which bucket?',
      level: 'beginner',
      kind: 'function',
      functionName: 'bucketFor',
      prompt: [
        'Write `bucketFor(key, size)`, the hash function of this lesson. Add up the character codes of the letters of `key`, using `charCodeAt(0)` on each letter, and return the remainder after dividing the total by `size`. An empty key has a total of 0.',
      ],
      examples: [
        { input: "bucketFor('cat', 7)", output: '4', note: '99 + 97 + 116 = 312, and 312 % 7 = 4.' },
        { input: "bucketFor('owl', 7)", output: '2' },
      ],
      constraints: ['key is a string of 0 to 10 lower-case letters.', 'size is a whole number from 1 to 100.'],
      starter: {
        javascript: `function bucketFor(key, size) {
  // Add up the codes of the letters, then take the remainder.
  return 0
}
`,
      },
      tests: [
        { args: ['cat', 7], returns: 4 },
        { args: ['dog', 7], returns: 6 },
        { args: ['a', 10], returns: 7 },
        { args: ['', 5], returns: 0 },
        { args: ['owl', 1], returns: 0 },
        { args: ['zz', 11], returns: 2 },
      ],
      hints: [
        'Start a total at 0 and add to it inside a loop over the letters.',
        '`letter.charCodeAt(0)` is the code of one letter.',
        'After the loop, return `total % size`.',
      ],
      solutions: [
        {
          title: 'A loop over the letters',
          code: {
            javascript: `function bucketFor(key, size) {
  let total = 0
  for (const letter of key) {
    total = total + letter.charCodeAt(0)
  }
  return total % size
}
`,
          },
          explanation: 'The loop adds the code of each letter to a running total, and the remainder by size turns it into a bucket number. An empty key never enters the loop, so it goes to bucket 0.',
          complexity: { time: 'O(k) for a key of k letters.', space: 'O(1).' },
        },
        {
          title: 'A loop over the indexes',
          code: {
            javascript: `function bucketFor(key, size) {
  let total = 0
  for (let i = 0; i < key.length; i++) {
    total = total + key.charCodeAt(i)
  }
  return total % size
}
`,
          },
          explanation: '`key.charCodeAt(i)` gives the code of the letter at index i, so the loop can walk the indexes instead. The total and the remainder are the same.',
          complexity: { time: 'O(k) for a key of k letters.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'hashing-intro-fill',
      title: 'Fill the buckets',
      level: 'intermediate',
      kind: 'function',
      functionName: 'fillTable',
      prompt: [
        'Write `fillTable(pairs, size)`. It makes `size` empty buckets, puts every pair into its bucket, and returns the buckets. Each pair is given as `[key, value]` and is stored as an object `{ key: key, value: value }`.',
        'Use the `hash` helper in the starter. If a key comes a second time, replace its value instead of storing it twice.',
      ],
      examples: [
        { input: "fillTable([['cat', 3], ['dog', 5], ['ant', 1]], 7)", output: "[[], [{ key: 'ant', value: 1 }], [], [], [{ key: 'cat', value: 3 }], [], [{ key: 'dog', value: 5 }]]" },
        { input: "fillTable([['cat', 3], ['cat', 9]], 3)", output: "[[{ key: 'cat', value: 9 }], [], []]", note: '312 % 3 is 0, and the second cat replaces the value of the first.' },
      ],
      constraints: ['size is a whole number from 1 to 11.', 'Keys are 1 to 6 lower-case letters; values are whole numbers.', 'Keep the pairs in each bucket in the order they were first added.'],
      starter: {
        javascript: `function fillTable(pairs, size) {
  const buckets = []
  for (let i = 0; i < size; i++) {
    buckets.push([])
  }
  // Put each pair into its bucket here.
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
        { args: [[['cat', 3], ['dog', 5], ['ant', 1]], 7], returns: [[], [{ key: 'ant', value: 1 }], [], [], [{ key: 'cat', value: 3 }], [], [{ key: 'dog', value: 5 }]] },
        { args: [[], 3], returns: [[], [], []] },
        { args: [[['tea', 1], ['eat', 2]], 7], returns: [[], [], [], [], [], [], [{ key: 'tea', value: 1 }, { key: 'eat', value: 2 }]] },
        { args: [[['cat', 3], ['cat', 9]], 3], returns: [[{ key: 'cat', value: 9 }], [], []] },
        { args: [[['cat', 1], ['dog', 2], ['owl', 3]], 1], returns: [[{ key: 'cat', value: 1 }, { key: 'dog', value: 2 }, { key: 'owl', value: 3 }]] },
      ],
      hints: [
        'For each pair, `pair[0]` is the key and `pair[1]` is the value.',
        'Find the bucket with `buckets[hash(key, size)]`, then look through it for the key.',
        'If the key is there, change its value; if the loop ends without finding it, push a new object.',
      ],
      solutions: [
        {
          title: 'Look in the bucket, then replace or add',
          code: {
            javascript: `function fillTable(pairs, size) {
  const buckets = []
  for (let i = 0; i < size; i++) {
    buckets.push([])
  }
  for (const pair of pairs) {
    const key = pair[0]
    const value = pair[1]
    const bucket = buckets[hash(key, size)]
    let found = false
    for (const entry of bucket) {
      if (entry.key === key) {
        entry.value = value
        found = true
      }
    }
    if (!found) {
      bucket.push({ key: key, value: value })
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
          explanation:
            'This is set from the lesson, done once for each pair. Only the bucket the hash points to is looked through, and a key seen before has its value replaced. Keys that share a bucket, such as tea and eat, sit in it side by side in the order they came.',
          complexity: { time: 'O(n) on average for n pairs; O(n²) if every key lands in one bucket.', space: 'O(n + m) for n pairs and m buckets.' },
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
        { command: 'set', args: ['cat', 3] },
        { command: 'set', args: ['dog', 5] },
        { command: 'set', args: ['ant', 1] },
        { command: 'get', args: ['dog'] },
        { command: 'get', args: ['owl'] },
      ],
    },
    intro: 'The worked example: 7 buckets, then set cat, dog and ant, get dog and get owl. The working of each hash is written above the buckets. Notice that every get looks in one bucket only.',
  },

  experiment: {
    visualizer: 'hash-lab',
    intro: 'Your own hash table, starting with cat, dog and ant. Choose an operation, predict what it will do, then run it. The lab counts the steps beside those of an array of the same pairs.',
    tasks: [
      'Get dog. Predict which bucket it is in, and how many pairs the array has to check. Then compare the two counts.',
      'Get a key that is not there, such as owl. Predict how many pairs the array checks, and how many entries the hash table looks at.',
      'Set cat to a new value. Will the table hold three keys or four afterwards? Predict, then run it.',
      'Set tea, then set eat. Work out their buckets first with the codes from this lesson. What do you notice?',
    ],
  },

  quiz: [
    {
      id: 'hashing-intro-quiz-what',
      type: 'choice',
      question: 'What does the hash function do in a hash table?',
      options: [
        { text: 'It turns a key into the number of the bucket where that key belongs.', correct: true, why: 'That is its whole job, and the same key always gives the same number.' },
        { text: 'It sorts the keys so that binary search can find them.', why: 'A hash table keeps no order at all. Each key goes straight to a bucket; nothing is sorted.' },
        { text: 'It searches every bucket until it finds the key.', why: 'That is what a hash table avoids. The hash function points at one bucket, and only that one is looked at.' },
        { text: 'It picks an empty bucket at random for each new key.', why: 'Then the key could never be found again. The bucket must be worked out from the key, the same way every time.' },
      ],
    },
    {
      id: 'hashing-intro-quiz-bucket',
      type: 'output',
      question: 'This table has 10 buckets. The codes are b 98, e 101, h 104 and n 110. What does the program print?',
      code: {
        javascript: `const size = 10

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

console.log(hash('bee'))
console.log(hash('hen'))
`,
      },
      answer: ['0', '5'],
      why: 'bee is 98 + 101 + 101 = 300, and 300 % 10 is 0. hen is 104 + 101 + 110 = 315, and 315 % 10 is 5.',
    },
    {
      id: 'hashing-intro-quiz-remainder',
      type: 'blank',
      question: 'Fill in the gap so that the hash function always gives a bucket from 0 to 6. The program should print 4.',
      code: {
        javascript: `const size = 7

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total ___ size
}

console.log(hash('cat'))
`,
      },
      answers: ['%'],
      prints: ['4'],
      why: 'The remainder after dividing by 7 is always 0 to 6. cat adds up to 312, which is 44 sevens with 4 left over.',
    },
    {
      id: 'hashing-intro-quiz-compare',
      type: 'bug',
      question: 'This should print 5, the value stored under dog. It prints not found. Which line is wrong?',
      code: {
        javascript: `const buckets = [[], [], [], [], [], [], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % 7
}

function get(key) {
  const bucket = buckets[hash(key)]
  for (const entry of bucket) {
    if (entry.value === key) {
      return entry.value
    }
  }
  return 'not found'
}

buckets[hash('dog')].push({ key: 'dog', value: 5 })
console.log(get('dog'))
`,
      },
      line: 14,
      fixed: {
        javascript: `const buckets = [[], [], [], [], [], [], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % 7
}

function get(key) {
  const bucket = buckets[hash(key)]
  for (const entry of bucket) {
    if (entry.key === key) {
      return entry.value
    }
  }
  return 'not found'
}

buckets[hash('dog')].push({ key: 'dog', value: 5 })
console.log(get('dog'))
`,
      },
      fixedPrints: ['5'],
      why: 'The right bucket is found, but the check compares the value 5 with the key dog, which are never equal. It is the key of each entry that must be compared.',
    },
    {
      id: 'hashing-intro-quiz-get-steps',
      type: 'order',
      question: 'Put the steps of getting a key from a hash table in order.',
      steps: [
        'Work out the bucket number of the key with the hash function.',
        'Go to the bucket with that number.',
        'Compare the key of each pair in that bucket with the key wanted.',
        'Give back the value of the pair whose key matches, or say the key is not found.',
      ],
      why: 'The bucket is known only once the key has been hashed, and only then can its pairs be compared.',
    },
    {
      id: 'hashing-intro-quiz-missing',
      type: 'choice',
      question: 'A hash table holds 1,000 keys spread evenly over 1,000 buckets. You get a key that is not in it. About how many pairs are compared?',
      options: [
        { text: 'About one, or none: only the key’s own bucket is looked at.', correct: true, why: 'The key could only be in one bucket, which holds about one pair, so checking it is enough to be sure.' },
        { text: 'All 1,000: a missing key can only be ruled out by checking everything.', why: 'That is true of an array of pairs. In a hash table the key could only be in one bucket.' },
        { text: 'About 500, half of them.', why: 'Half is the average for finding a key that is there in an unsorted array. A hash table does not walk through the keys.' },
        { text: 'About 10, as binary search would need.', why: 'Binary search on 1,000 sorted keys takes about 10 looks. A hash table usually does better, by going straight to one bucket.' },
      ],
    },
  ],

  takeaways: [
    'A hash table stores key-value pairs in an array of buckets numbered from 0.',
    'A hash function turns a key into a bucket number, the same number every time for the same key.',
    'Adding up the character codes and taking the remainder `%` by the number of buckets is a simple hash function; the remainder keeps the number in range.',
    'To set, get or remove a key, hash it and look only in its bucket: a step or two on average, instead of a search through every pair.',
    'Two keys can land in the same bucket, so each bucket holds a small list; the next lessons deal with that.',
  ],

  related: [
    { lesson: 'hash-functions', why: 'What makes a hash function spread keys well, and why some spread them badly.' },
    { lesson: 'linear-search', why: 'The search through an array of pairs that a hash table avoids.' },
    { lesson: 'binary-search', why: 'The other quick way to find a key, which needs the keys kept in order.' },
    { lesson: 'collisions-chaining', why: 'What happens when two keys land in the same bucket.' },
  ],
}
