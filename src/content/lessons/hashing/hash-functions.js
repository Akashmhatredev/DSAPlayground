// Lesson 2 of "Hash maps and hash sets". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'hash-functions',
  module: 'hashing',
  title: 'Hash functions: turning a key into a number',
  summary:
    'A hash function must give the same number for the same key every time, be quick to work out, and spread keys evenly; mixing every letter in order spreads keys far better than looking at only part of them.',

  terms: [
    {
      term: 'hash value',
      meaning: 'The number a hash function gives back for a key. In this topic the function ends by taking the remainder, so the hash value is also the bucket number.',
    },
    {
      term: 'deterministic',
      meaning: 'Always giving the same output for the same input, with no chance, clock or changing counter involved.',
    },
  ],

  intro: [
    'In the last lesson, the hash function added up the codes of the letters. It sent cat, dog and ant to three different buckets. But it sent tea and eat to the same bucket, and it would send ate there too.',
    'This lesson looks at the hash function itself: what it must always do, what makes one better than another, and how a small change, mixing the letters in order, spreads keys much better.',
  ],

  why: [
    'A hash table is only as fast as its hash function lets it be. If the function sends most keys to a few buckets, those buckets fill up, and every lookup turns back into a search through a list. If the function is slow, every set and get pays for it. The rule that turns keys into numbers is the most important choice in a hash table.',
  ],

  analogy: [
    'Back at the coat check, imagine you write the rule the attendant follows. "Hang each coat on the hook for the first letter of the owner’s name" sounds tidy. Then a school group arrives: Sam, Sara, Sunil and Sofia all go on the S hook, while the Q and X hooks stay empty.',
    '"Use the number of letters in the name" is worse: most names have 3 to 7 letters, so a handful of hooks take every coat. A good rule uses every letter of the name, so names that differ at all usually go to different hooks. And it must never change its mind. If Sam’s coat went to hook 12 today and the rule said hook 30 tonight, the coat would be lost.',
  ],

  beginner: [
    'The number a hash function gives back for a key is its **hash value**. In this topic the function ends with `% size`, so the hash value is also the number of the key’s bucket.',
    'Rule one: a hash function must be **deterministic**. The same key must give the same hash value every time it is worked out. So the function may use only the letters of the key: never chance, such as `Math.random()`, never the time, never a counter that changes. When you set cat, its bucket is worked out. When you get cat later, it is worked out again, and if it came out different, get would look in the wrong bucket.',
    'Rule two: it should spread the keys evenly over the buckets. Here are three hash functions working out buckets for cat, cow and cod, with 5 buckets.',
    {
      type: 'table',
      caption: 'The bucket each key goes into with 5 buckets.',
      head: ['Hash function', 'cat', 'cow', 'cod'],
      rows: [
        ['Only the first letter', '4', '4', '4'],
        ['Only the length', '3', '3', '3'],
        ['Add up the letter codes', '2', '4', '0'],
      ],
    },
    'The first two throw away most of the key. Every word starting with c lands in bucket 4, and every three-letter word in bucket 3. Adding up the codes uses every letter, so the three words land in three different buckets.',
    'But adding up ignores the order of the letters. tea, eat and ate are the same letters in a different order, so they add up to the same 314 and always share a bucket. The fix is to mix the letters in order: before adding each letter’s code, multiply the total so far by 31.',
    {
      type: 'code',
      code: {
        javascript: `const size = 7

function hash(key) {
  let total = 0
  for (const char of key) {
    total = (total * 31 + char.charCodeAt(0)) % size
  }
  return total
}

console.log(hash('tea'))
console.log(hash('eat'))
console.log(hash('ate'))
`,
      },
      caption: 'Prints 2, then 0, then 6.',
    },
    'Work through tea. The total starts at 0. t is 116, and (0 × 31 + 116) % 7 is 4. e is 101, and (4 × 31 + 101) % 7 is 225 % 7, which is 1. a is 97, and (1 × 31 + 97) % 7 is 128 % 7, which is 2. So tea goes into bucket 2, while eat comes out at 0 and ate at 6.',
    'Multiplying by 31 gives each letter a weight that depends on where it is: the first letter is multiplied by 31 again for every letter after it. Swap two letters and the result usually changes.',
    'Rule three: it must be quick. It runs on every set, get and remove, so it goes through the key once and does a little arithmetic for each letter.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the coat check',
      text: 'A good rule for the attendant uses the whole name, in order, always gives the same hook for the same name, and can be worked out quickly while people wait at the counter.',
    },
  ],

  technical: [
    'A hash function for a table of m buckets must be deterministic, and must give a whole number from 0 to m − 1. It should read each character once, so that it takes time in step with the length of the key. And it should spread typical keys evenly, so that keys that are alike, such as cat and cow, or tea and eat, usually get different hash values.',
    'For a key with codes c₀, c₁, … cₙ₋₁, the multiply-and-add rule works out c₀ × 31ⁿ⁻¹ + c₁ × 31ⁿ⁻² + … + cₙ₋₁, then the remainder by m. Java’s `String.hashCode` uses this same rule with 31.',
    'Taking `% size` at every letter gives the same remainder as taking it once at the end, but keeps the total small. That matters in JavaScript, where whole numbers are exact only up to `Number.MAX_SAFE_INTEGER`, which is 9007199254740991. Without the remainder inside the loop, a key of 11 letters or more passes that limit, the total stops being exact, and the bucket comes out wrong.',
    'The multiplier and the number of buckets must not work against each other. 31 % 5 is 1, so with 5 buckets, multiplying by 31 is the same as multiplying by 1: the rule is no better than adding up, and tea, eat and ate share a bucket again. The same happens with 2, 3, 6 and 10 buckets. With 31 buckets it is worse: total × 31 % 31 is always 0, so only the last letter counts. With 7 buckets, as above, the rule separates them.',
    'No hash function spreads every possible set of keys evenly, because there are far more keys than buckets. Real hash tables use stronger mixing than this one, and many add a random starting number, picked once when the program starts, so that nobody can choose keys that all land together. Python does this for strings. The function is still deterministic while the program runs, which is all the table needs; only between two runs can a key get a different hash value.',
    'For whole-number keys, `key % size` is a simple hash function. It spreads well unless the keys share a pattern with the size. Keys that are all even, in a table of 10 buckets, only ever reach the even buckets.',
  ],

  figures: [
    {
      figure: 'hash-spread',
      caption: 'cat, cow and cod in 5 buckets under three hash functions. Only the first letter, or only the length, puts all three in one bucket; adding up every letter code gives each its own.',
    },
  ],

  walkthrough: {
    intro: 'Six keys, 7 buckets and three hash functions. The program counts how many keys each function puts in each bucket. The best spread has no bucket much fuller than the rest.',
    code: {
      javascript: `const keys = ['cat', 'cow', 'cod', 'tea', 'eat', 'ate']
const size = 7

function firstLetter(key) {
  return key.charCodeAt(0) % size
}

function addUp(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function mixed(key) {
  let total = 0
  for (const char of key) {
    total = (total * 31 + char.charCodeAt(0)) % size
  }
  return total
}

const byFirst = new Array(size).fill(0)
const byAdding = new Array(size).fill(0)
const byMixing = new Array(size).fill(0)
for (const key of keys) {
  const first = firstLetter(key)
  byFirst[first] = byFirst[first] + 1
  const added = addUp(key)
  byAdding[added] = byAdding[added] + 1
  const mix = mixed(key)
  byMixing[mix] = byMixing[mix] + 1
}
console.log(byFirst.join(' '))
console.log(byAdding.join(' '))
console.log(byMixing.join(' '))
`,
    },
    steps: [
      { lines: [1, 2], text: 'Six keys, three of them starting with c and three made of the same letters, and a table of 7 buckets.' },
      { lines: [24, 26], text: 'One array of 7 counters for each hash function, all starting at 0. Counter i will count the keys that land in bucket i.' },
      { lines: [27, 28], text: 'The loop takes cat and calls firstLetter on it.' },
      { lines: [4, 6], text: 'firstLetter reads one letter only: c is 99, and 99 % 7 is 1. All three c words will land in bucket 1.' },
      { lines: [29], text: 'So counter 1 of byFirst goes up.' },
      { lines: [30], text: 'Next, addUp is called on cat.' },
      { lines: [8, 14], text: 'addUp adds every code, 312, and 312 % 7 is 4. It reads every letter but not their order, so tea, eat and ate will all give 6.' },
      { lines: [31, 32], text: 'Counter 4 of byAdding goes up, and mixed is called on cat.' },
      { lines: [16, 22], text: 'mixed multiplies the total by 31 before adding each code, taking the remainder each time, so the order of the letters counts. For cat it gives 3.' },
      { lines: [33], text: 'Counter 3 of byMixing goes up.' },
      { lines: [27, 34], text: 'The loop does the same for the other five keys.' },
      { lines: [35], text: 'byFirst: three keys in bucket 1 and one each in buckets 3, 4 and 6. Prints 0 3 0 1 1 0 1.' },
      { lines: [36], text: 'byAdding: tea, eat and ate share bucket 6. Prints 1 0 1 0 1 0 3.' },
      { lines: [37], text: 'byMixing: no bucket holds more than two. Prints 1 1 1 1 0 0 2.' },
    ],
    output: ['0 3 0 1 1 0 1', '1 0 1 0 1 0 3', '1 1 1 1 0 0 2'],
  },

  complexity: {
    time: {
      summary: 'Working out the hash value reads each of the n letters of the key once.',
      best: 'There is no lucky key: every letter is read, whatever it is.',
      average: 'One multiplication, one addition and one remainder for each letter.',
      worst: 'The same as every other key of n letters: one pass over the key.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The loop runs once for each letter of the key, doing the same small amount of work each time.',
        'So the time grows in step with the length of the key, not with the number of keys in the table. Keys are usually short, so in a table this counts as a small, fixed cost.',
        'The functions that read only the first letter or only the length are quicker, but they spread the keys so badly that lookups become slow.',
      ],
    },
    space: {
      summary: 'One running total, however long the key is.',
      growth: 'constant',
      why: [
        'The function keeps one number, the total, and the letter it is looking at.',
        'Taking the remainder at every step keeps that number below the number of buckets.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Mixing the letters in order uses every letter and where it is, so keys that are alike usually land in different buckets.',
      'It reads each letter once with a little arithmetic, so it is quick to work out.',
      'Being deterministic, it needs no memory of earlier keys: the bucket is worked out afresh each time.',
    ],
    cons: [
      'No hash function spreads every set of keys evenly: some keys will always land together.',
      'The multiplier must suit the number of buckets. With 5 buckets, multiplying by 31 mixes nothing.',
      'A long key costs time in step with its length, on every set, get and remove.',
    ],
  },

  mistakes: [
    {
      title: 'Using chance or the time',
      text: 'A hash function that uses `Math.random()` or the clock gives a different bucket each time it is worked out, so get looks in a different bucket from the one set used. The bucket must come from the key alone.',
      wrong: {
        javascript: `function hash(key) {
  return Math.floor(Math.random() * size)
}
`,
      },
      right: {
        javascript: `const size = 7

function hash(key) {
  let total = 0
  for (const char of key) {
    total = (total * 31 + char.charCodeAt(0)) % size
  }
  return total
}

console.log(hash('cat') === hash('cat'))
`,
      },
    },
    {
      title: 'Using only part of the key',
      text: 'A function that looks only at the first letter, or only at the length, throws most of the key away, so whole groups of keys land together. Use every letter, in order.',
      wrong: {
        javascript: `function hash(key) {
  return key.length % size
}
`,
      },
    },
    {
      title: 'A number of buckets that undoes the mixing',
      text: 'With 5 buckets, multiplying by 31 changes nothing, because 31 % 5 is 1: tea, eat and ate land together again. Choose a number of buckets that leaves a remainder other than 1 when 31 is divided by it, such as 7.',
    },
  ],

  applications: [
    {
      title: 'String keys in Java',
      text: 'Java’s `String.hashCode` multiplies by 31 and adds each character, the rule from this lesson. Java’s hash tables start from that number to choose a bucket for a string key.',
    },
    {
      title: 'Protecting web servers',
      text: 'Researchers showed that a web server could be slowed down by sending it thousands of keys picked to land in one bucket. Many languages, Python among them, responded by mixing a random number, picked when the program starts, into their string hash functions.',
    },
    {
      title: 'Checking that a download arrived whole',
      text: 'Download pages often list a hash value of the file. Your computer works out the same kind of hash value for the copy you received; if the two match, the file almost certainly was not damaged. These hash functions are built to be much harder to fool than a table’s.',
    },
  ],

  interview: [
    {
      id: 'hash-functions-good',
      level: 'beginner',
      type: 'concept',
      question: 'What makes a good hash function for a hash table?',
      expects: 'Deterministic; output always in range; quick, one pass over the key; spreads keys evenly, so that similar keys get different values. A bad but deterministic function still works, only slowly; a function that is not deterministic loses keys.',
      approach: 'Separate what a hash function must do from what makes it better or worse.',
      steps: [
        'It must be deterministic, or keys are put in one bucket and looked for in another.',
        'It must give a bucket that exists: from 0 to size − 1.',
        'It should be quick: one pass over the key.',
        'It should spread the keys evenly, using every part of the key, so that buckets stay short.',
      ],
      why: 'The first two decide whether the table works at all; the last two decide how fast it is.',
      alternatives: [],
      hints: ['What happens if the same key gives two different numbers?', 'What happens if every key gives the same number?'],
      followUps: ['Why does adding up the codes put tea and eat together?', 'Why must the multiplier suit the number of buckets?'],
    },
    {
      id: 'hash-functions-trace',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print? The code of a is 97 and of b is 98.',
      snippet: {
        javascript: `const size = 7

function hash(key) {
  let total = 0
  for (const char of key) {
    total = (total * 31 + char.charCodeAt(0)) % size
  }
  return total
}

console.log(hash('ab'))
console.log(hash('ba'))
`,
      },
      expects: 'ab: a gives 97 % 7 = 6, then b gives (6 × 31 + 98) % 7 = 284 % 7 = 4. ba: b gives 98 % 7 = 0, then a gives (0 × 31 + 97) % 7 = 6. It prints 4, then 6: the order of the letters changes the hash value.',
      approach: 'Keep a small trace table of the total after each letter.',
      steps: [
        'ab: after a, total is 97 % 7 = 6.',
        'After b, total is (6 × 31 + 98) % 7 = 284 % 7 = 4.',
        'ba: after b, total is 98 % 7 = 0.',
        'After a, total is (0 + 97) % 7 = 6.',
      ],
      why: 'Each letter is weighted by where it comes, so the same letters in another order give another value.',
      alternatives: [],
      hints: ['Write down total after each letter.', 'Take the remainder by 7 at every step.'],
      followUps: ['What would adding up the codes print for both?'],
    },
    {
      id: 'hash-functions-random',
      level: 'beginner',
      type: 'debugging',
      question: 'This table sometimes cannot find a key that was just set. What is wrong with it?',
      snippet: {
        javascript: `const size = 7
const buckets = [[], [], [], [], [], [], []]

function hash(key) {
  return Math.floor(Math.random() * size)
}

buckets[hash('cat')].push({ key: 'cat', value: 3 })
const bucket = buckets[hash('cat')]
if (bucket.length === 1) {
  console.log('found')
} else {
  console.log('lost')
}
`,
      },
      expects: 'The hash function is not deterministic: it picks a random bucket each time, so the bucket used to store cat is usually not the one looked in. Work the bucket out from the key alone.',
      approach: 'Ask whether hash(\'cat\') gives the same answer twice.',
      steps: [
        'Storing cat works out one random bucket.',
        'Looking for cat works out another, and they match only about one time in seven.',
        'Replace the random number with a rule that uses only the letters of the key.',
      ],
      code: {
        javascript: `const size = 7
const buckets = [[], [], [], [], [], [], []]

function hash(key) {
  let total = 0
  for (const char of key) {
    total = (total * 31 + char.charCodeAt(0)) % size
  }
  return total
}

buckets[hash('cat')].push({ key: 'cat', value: 3 })
const bucket = buckets[hash('cat')]
if (bucket.length === 1) {
  console.log('found')
} else {
  console.log('lost')
}
`,
      },
      why: 'A deterministic hash function sends cat to the same bucket when it is stored and when it is looked for.',
      complexity: { time: 'O(k) for a key of k letters: one step for each letter.', space: 'O(1).' },
      alternatives: ['Any rule that uses only the key works, such as adding up the letter codes and taking the remainder, though that sends words with the same letters, like tea and eat, to the same bucket.'],
      hints: ['Run hash(\'cat\') twice. Do you get the same number?', 'The same key must give the same number every time, so work it out from the letters of the key alone.'],
      followUps: ['Can a hash function ever use a random number safely?'],
    },
  ],

  exercises: [
    {
      id: 'hash-functions-mix',
      title: 'Mix the letters in order',
      level: 'beginner',
      kind: 'function',
      functionName: 'mixHash',
      prompt: [
        'Write `mixHash(key, size)`. Start a total at 0. For each letter of key, in order, multiply the total by 31, add the letter’s code, and take the remainder by size. Return the total.',
      ],
      examples: [
        { input: "mixHash('tea', 7)", output: '2' },
        { input: "mixHash('eat', 7)", output: '0', note: 'The same letters as tea in another order give another bucket.' },
      ],
      constraints: ['key is 0 to 12 lower-case letters.', 'size is a whole number from 1 to 100.'],
      starter: {
        javascript: `function mixHash(key, size) {
  let total = 0
  for (const letter of key) {
    total = total + letter.charCodeAt(0)
  }
  return total % size
}
`,
      },
      tests: [
        { args: ['tea', 7], returns: 2 },
        { args: ['eat', 7], returns: 0 },
        { args: ['ate', 7], returns: 6 },
        { args: ['', 7], returns: 0 },
        { args: ['a', 11], returns: 9 },
        { args: ['aaaaaaaaaaa', 7], returns: 5 },
      ],
      hints: [
        'The starter adds up the codes, so every order of the same letters gives the same answer.',
        'Inside the loop, the new total is the old total times 31, plus the code.',
        'Take `% size` inside the loop, not only at the end: an 11-letter key makes a total too big to be exact.',
      ],
      solutions: [
        {
          title: 'Multiply, add, take the remainder',
          code: {
            javascript: `function mixHash(key, size) {
  let total = 0
  for (const letter of key) {
    total = (total * 31 + letter.charCodeAt(0)) % size
  }
  return total
}
`,
          },
          explanation: 'Each letter multiplies everything before it by 31, so a letter’s place changes the result. Taking the remainder at every step gives the same answer as taking it at the end would, while keeping the total below size, so it stays exact for long keys.',
          complexity: { time: 'O(k) for a key of k letters.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'hash-functions-crowded',
      title: 'The most crowded bucket',
      level: 'intermediate',
      kind: 'function',
      functionName: 'mostInOneBucket',
      prompt: [
        'A hash function is good when no bucket gets far more keys than the others. Write `mostInOneBucket(keys, size)`, which returns the largest number of keys that land in any one bucket, using the `hash` helper in the starter. The keys are all different.',
      ],
      examples: [
        { input: "mostInOneBucket(['cat', 'dog', 'ant'], 7)", output: '1' },
        { input: "mostInOneBucket(['tea', 'eat', 'ate'], 7)", output: '3', note: 'All three add up to 314.' },
      ],
      constraints: ['0 to 20 different keys of lower-case letters.', 'size is a whole number from 1 to 11.'],
      starter: {
        javascript: `function mostInOneBucket(keys, size) {
  return keys.length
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
        { args: [['cat', 'dog', 'ant'], 7], returns: 1 },
        { args: [['tea', 'eat', 'ate'], 7], returns: 3 },
        { args: [[], 5], returns: 0 },
        { args: [['cat', 'cow', 'cod'], 1], returns: 3 },
        { args: [['ab', 'ba', 'cat'], 7], returns: 2 },
        { args: [['a'], 3], returns: 1 },
      ],
      hints: [
        'Keep one counter for each bucket, all starting at 0.',
        'For each key, add 1 to the counter of its bucket.',
        'Return the largest counter; with no keys, that is 0.',
      ],
      solutions: [
        {
          title: 'Count every bucket, then take the largest',
          code: {
            javascript: `function mostInOneBucket(keys, size) {
  const counts = new Array(size).fill(0)
  for (const key of keys) {
    const bucket = hash(key, size)
    counts[bucket] = counts[bucket] + 1
  }
  let most = 0
  for (const count of counts) {
    most = Math.max(most, count)
  }
  return most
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
          explanation: 'One pass puts each key in its bucket’s count, and a second pass finds the largest count. This is the walkthrough’s counting, with the answer boiled down to one number.',
          complexity: { time: 'O(n + m) for n keys and m buckets.', space: 'O(m) for the counters.' },
        },
        {
          title: 'Compare every key with every other',
          code: {
            javascript: `function mostInOneBucket(keys, size) {
  let most = 0
  for (const key of keys) {
    let together = 0
    for (const other of keys) {
      if (hash(other, size) === hash(key, size)) {
        together = together + 1
      }
    }
    most = Math.max(most, together)
  }
  return most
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
          explanation: 'For each key, count how many keys, itself included, share its bucket, and keep the largest count. It needs no array of counters, but it does a nested loop over the keys, so it is much slower for many keys.',
          complexity: { time: 'O(n²) hashes for n keys.', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'hash-table',
    input: {
      method: 'chaining',
      hashing: 'first',
      size: 5,
      commands: [
        { command: 'set', args: ['cat', 1] },
        { command: 'set', args: ['cow', 2] },
        { command: 'set', args: ['cod', 3] },
        { command: 'get', args: ['cod'] },
      ],
    },
    intro: 'Only the first letter decides the bucket, with 5 buckets. Watch cat, cow and cod all pile into bucket 4, and get cod compare its way past the other two.',
  },

  experiment: {
    visualizer: 'hash-table',
    input: {
      method: 'chaining',
      hashing: 'first',
      size: 5,
      commands: [
        { command: 'set', args: ['cat', 1] },
        { command: 'set', args: ['cow', 2] },
        { command: 'set', args: ['cod', 3] },
        { command: 'get', args: ['cod'] },
      ],
    },
    intro: 'Choose the hash function and the number of buckets yourself, and see how evenly the keys spread. Leave how the buckets hold their keys as it is.',
    tasks: [
      'Switch to adding up the letter codes and run the same commands. Predict which bucket each key goes into first, using the table in this lesson.',
      'Switch to only the length. Predict where the three keys go, and how many entries get cod looks at.',
      'Use 7 buckets and the commands set tea 1, set eat 2, set ate 3, get ate. How many entries does get ate look at when adding up, and when mixing the letters in order?',
      'Keep mixing the letters and those commands, and change to 5 buckets. Predict what happens, then check.',
    ],
  },

  quiz: [
    {
      id: 'hash-functions-quiz-unusable',
      type: 'choice',
      question: 'Which of these could not be used as the hash function of a hash table at all?',
      options: [
        { text: 'Pick a random bucket each time it is asked.', correct: true, why: 'It is not deterministic. A key would be stored in one bucket and looked for in another, so it would be lost.' },
        { text: 'Use only the first letter of the key.', why: 'It spreads keys badly, but it always gives the same bucket for the same key, so the table still works, just slowly.' },
        { text: 'Use only the length of the key.', why: 'Most keys share a few lengths, so it crowds them together, but it is deterministic, so keys are never lost.' },
        { text: 'Multiply the total by 31 and add each letter’s code.', why: 'That is the good rule from this lesson: deterministic, quick and well spread.' },
      ],
    },
    {
      id: 'hash-functions-quiz-order',
      type: 'output',
      question: 'The code of n is 110 and of o is 111. What does this program print?',
      code: {
        javascript: `const size = 7

function hash(key) {
  let total = 0
  for (const char of key) {
    total = (total * 31 + char.charCodeAt(0)) % size
  }
  return total
}

console.log(hash('no'))
console.log(hash('on'))
`,
      },
      answer: ['0', '2'],
      why: 'no: 110 % 7 is 5, then (5 × 31 + 111) % 7 is 266 % 7, which is 0. on: 111 % 7 is 6, then (6 × 31 + 110) % 7 is 296 % 7, which is 2.',
    },
    {
      id: 'hash-functions-quiz-first',
      type: 'blank',
      question: 'Fill in the gap so that this hash function uses only the first letter of the key. It should print 4 three times.',
      code: {
        javascript: `const size = 5

function hash(key) {
  return key.charCodeAt(___) % size
}

console.log(hash('cat'))
console.log(hash('cow'))
console.log(hash('cod'))
`,
      },
      answers: ['0'],
      prints: ['4', '4', '4'],
      why: 'The first letter is at index 0. c is 99 for all three keys, and 99 % 5 is 4: all three land in one bucket.',
    },
    {
      id: 'hash-functions-quiz-weight',
      type: 'bug',
      question: 'This should give tea, eat and ate three different buckets: 2, 0 and 6. It gives all three the same one. Which line is wrong?',
      code: {
        javascript: `const size = 7

function hash(key) {
  let total = 0
  for (const char of key) {
    total = (total + char.charCodeAt(0) * 31) % size
  }
  return total
}

console.log(hash('tea'))
console.log(hash('eat'))
console.log(hash('ate'))
`,
      },
      line: 6,
      fixed: {
        javascript: `const size = 7

function hash(key) {
  let total = 0
  for (const char of key) {
    total = (total * 31 + char.charCodeAt(0)) % size
  }
  return total
}

console.log(hash('tea'))
console.log(hash('eat'))
console.log(hash('ate'))
`,
      },
      fixedPrints: ['2', '0', '6'],
      why: 'Multiplying each code by 31 and adding gives every letter the same weight, so the order still does not count. It is the total so far that must be multiplied, so that earlier letters weigh more.',
    },
    {
      id: 'hash-functions-quiz-steps',
      type: 'order',
      question: 'Put the steps of the multiply-and-add hash function in order.',
      steps: [
        'Start with a total of 0.',
        'Take the next letter of the key.',
        'Multiply the total by 31 and add the letter’s code.',
        'Take the remainder by the number of buckets.',
        'When no letters are left, give back the total.',
      ],
      why: 'The total must exist before letters are added to it, and each letter is multiplied in before the remainder is taken. Steps two to four repeat for each letter.',
    },
    {
      id: 'hash-functions-quiz-five',
      type: 'choice',
      question: 'With 5 buckets, tea, eat and ate land in the same bucket even with the multiply-by-31 rule. Why?',
      options: [
        { text: '31 % 5 is 1, so multiplying by 31 and taking the remainder by 5 is the same as multiplying by 1.', correct: true, why: 'With 5 buckets the multiplier does nothing, so the rule is just adding up again, and the same letters add up to the same total.' },
        { text: 'Five buckets are too few for three keys.', why: 'Three keys can easily fit in five buckets: adding up spreads cat, cow and cod over three of them.' },
        { text: 'The rule ignores the first letter.', why: 'Every letter is used. The problem is the weight 31 gives each letter, which 5 buckets cancel out.' },
        { text: 'Taking the remainder at every letter loses information.', why: 'Taking it at every step gives the same answer as taking it once at the end. The trouble is the multiplier itself.' },
      ],
    },
  ],

  takeaways: [
    'The number a hash function gives for a key is its hash value; in this topic it is also the bucket number.',
    'A hash function must be deterministic: the same key gives the same hash value every time, or keys are lost.',
    'A good hash function uses every letter. Only the first letter or only the length crowds keys together.',
    'Mixing the letters in order, total × 31 + code, separates keys made of the same letters, such as tea, eat and ate.',
    'It should be quick: one pass over the key, taking the remainder as it goes to keep the numbers small and exact.',
  ],

  related: [
    { lesson: 'hashing-intro', why: 'The hash table that the hash function serves.' },
    { lesson: 'collisions-chaining', why: 'What a table does when two keys still land in the same bucket.' },
    { lesson: 'strings-intro', why: 'Strings as characters, each with its own code.' },
    { lesson: 'string-operations', why: 'Why Cat and cat are different keys: comparisons are case-sensitive.' },
  ],
}
