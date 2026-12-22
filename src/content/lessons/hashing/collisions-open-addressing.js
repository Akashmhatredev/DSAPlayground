// Lesson 4 of "Hash maps and hash sets". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'collisions-open-addressing',
  module: 'hashing',
  title: 'Open addressing: try the next place',
  summary:
    'Open addressing keeps at most one key in each place of the array; on a collision, linear probing moves on to the next place, wrapping around, and a removed key leaves a tombstone so that searches keep going.',

  terms: [
    {
      term: 'open addressing',
      meaning: 'Handling collisions by keeping every key in the array itself, at most one key per place, and finding another place when a key’s own place is taken.',
    },
    {
      term: 'probe',
      meaning: 'One look at one place of the table, while searching for a key or for a free place.',
    },
    {
      term: 'linear probing',
      meaning: 'Open addressing that looks at the next place along, then the one after, wrapping around to place 0 after the last place.',
    },
    {
      term: 'tombstone',
      meaning: 'A marker left in the place of a removed key, so that searches know to keep going past it.',
    },
  ],

  intro: [
    'Chaining lets each bucket hold a whole list. There is another way to handle a collision that needs no lists at all: every place in the array holds at most one key, and when a key’s own place is taken, the key goes into another place nearby.',
    'This lesson shows the simplest version, try the next place, and the two surprises that come with it: removing a key needs a marker, and taken places clump together.',
  ],

  why: [
    'Chains cost memory: a list for every bucket and a separate entry for every key. Keeping every key directly in one array is more compact, and computers read places that sit side by side in memory especially quickly. Python’s dictionaries, for example, keep their keys this way. The price is a few new rules about searching and removing, which this lesson works through.',
  ],

  analogy: [
    'Picture a coat check where each hook holds only one coat. Your name gives hook 6, but hook 6 is taken. The attendant hangs your coat on the next hook, or the one after that if it is taken too, going back round to hook 0 after the last hook.',
    'When you come back, the attendant starts at hook 6 and walks along, reading name tags, until finding your coat. If they reach an empty hook first, your coat is not there: had it been handed in, it would have been hung on that empty hook or before it.',
    'When someone collects a coat, the attendant leaves a card on the hook saying "taken away", instead of leaving it bare. Otherwise the next person whose coat was hung further along would be told, wrongly, that it was never handed in.',
  ],

  beginner: [
    '**Open addressing** keeps every key in the array itself, at most one key in each place. When a key’s own place, its home, is taken, the key is put in another place of the same array. Each look at a place, while searching for a key or for a free place, is a **probe**.',
    'The simplest way to choose the other place is **linear probing**: try the next place along, then the one after, and so on. After the last place, wrap around to place 0. With 7 places, the next place after 6 is 0. In code, `(index + 1) % size` does the wrapping.',
    'Here is the worked example, the one the demonstration runs, with 7 places and the hash function that adds up letter codes. tea, eat and ate all add up to 314, so their home is place 6.',
    {
      type: 'list',
      ordered: true,
      items: [
        'Set tea to 1. Place 6 is empty, so tea goes there.',
        'Set eat to 2. Place 6 holds tea: a collision. Try the next place, which wraps around to 0. Place 0 is empty, so eat goes there.',
        'Remove tea. It is found at place 6. Instead of emptying place 6, leave a **tombstone**: a marker saying a key was removed from here.',
        'Get eat. Probe place 6: a tombstone, so keep going. Probe place 0: eat. Give back 2.',
        'Set ate to 3. First make sure ate is not already in the table: place 6 is a tombstone, place 0 holds eat, place 1 is empty, so it is not. Then put ate in the first free place from its home on. The tombstone at place 6 counts as free, so ate goes there.',
      ],
    },
    'Why not simply empty place 6 when tea is removed? Then get eat would probe place 6, find it empty, and stop with "not found", though eat is at place 0. It is only there because tea was at 6 when eat was set. A search may stop at an empty place, because the key would have been put there. It must not stop where a key used to be.',
    'This code searches the table after tea, eat and ate have been set. To keep it short, the home place is given as an argument instead of being worked out by a hash function.',
    {
      type: 'code',
      code: {
        javascript: `const size = 7
const slots = ['eat', 'ate', null, null, null, null, 'tea']

function find(key, home) {
  let index = home
  for (let probe = 0; probe < size; probe++) {
    if (slots[index] === null) {
      return 'not found, probes: ' + (probe + 1)
    }
    if (slots[index] === key) {
      return 'found at ' + index + ', probes: ' + (probe + 1)
    }
    index = (index + 1) % size
  }
  return 'not found, probes: ' + size
}

console.log(find('ate', 6))
console.log(find('cat', 4))
`,
      },
      caption: 'Prints found at 1, probes: 3, then not found, probes: 1.',
    },
    'Taken places also clump into runs, called clusters. A key whose home is anywhere in a run walks to its end and makes it longer, so searches slow down as the table fills. And the table can fill up: 7 places hold at most 7 keys, and then set has nowhere to go. Real tables grow long before that, as a later lesson shows.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the coat check',
      text: 'One coat per hook. If your hook is taken, try the next; when looking, stop at your coat or at an empty hook. A "taken away" card is the tombstone: it tells the attendant to keep walking.',
    },
  ],

  technical: [
    'With m places and a hash value h, linear probing probes the places h, h + 1, h + 2 and so on, each taken % m. After m probes every place has been looked at once.',
    {
      type: 'list',
      items: [
        '`find(key)` stops at the first of: a place holding the key, which is found; an empty place, so the key is not there; or m probes, so the table has no empty place and not the key. A tombstone is neither, so find probes past it.',
        '`set(key, value)` first runs find. If the key is there, its value is replaced. If not, set starts again at h and puts the key in the first place that is empty or holds a tombstone. Searching first matters: the key may sit beyond a tombstone, and putting it into the tombstone’s place would store it twice.',
        '`remove(key)` runs find and, if the key is there, puts a tombstone in its place.',
      ],
    },
    'Tombstones are reused by set, but searches must still probe past them, so many removals slow a table down. When a table is rebuilt at a new size, only the real keys are copied, and the tombstones disappear.',
    'Clusters: a run of taken places is hit by every key whose hash value falls anywhere in it, and each such key lands at its end, so the run grows. Donald Knuth worked out how many probes linear probing needs when keys are spread evenly. In a table that is half full, it is about 1.5 probes for a key that is there and 2.5 for one that is missing. When the table is nine tenths full, it is about 5.5 and 50.5. That is why such tables are kept well under full.',
    'Other ways of choosing the next place jump further: by 1, then 4, then 9 places, or by a step worked out from a second hash function. They break clusters up, at the cost of reading places that are far apart.',
    'Compared with chaining, open addressing is more compact, but it can fill up, slows down sharply as it fills, and needs tombstones to remove keys.',
  ],

  figures: [
    {
      figure: 'probe-wrap',
      caption: 'Linear probing with 7 places. tea, eat and ate all have home place 6, so ate needs 3 probes, wrapping around to 0. After tea is removed, its tombstone sends a search for eat on to place 0.',
    },
  ],

  walkthrough: {
    intro: 'A whole table with linear probing: find, set and remove, with an object used as the tombstone. Three keys share home place 6, then tea is removed.',
    code: {
      javascript: `const size = 7
const slots = new Array(size).fill(null)
const DELETED = { key: '' }

function hash(key) {
  let total = 0
  for (const char of key) {
    total = total + char.charCodeAt(0)
  }
  return total % size
}

function find(key) {
  let index = hash(key)
  for (let probe = 0; probe < size; probe++) {
    if (slots[index] === null) {
      return -1
    }
    if (slots[index] !== DELETED && slots[index].key === key) {
      return index
    }
    index = (index + 1) % size
  }
  return -1
}

function set(key, value) {
  const found = find(key)
  if (found !== -1) {
    slots[found].value = value
    return
  }
  let index = hash(key)
  for (let probe = 0; probe < size; probe++) {
    if (slots[index] === null || slots[index] === DELETED) {
      slots[index] = { key: key, value: value }
      return
    }
    index = (index + 1) % size
  }
  console.log('The table is full')
}

function remove(key) {
  const index = find(key)
  if (index !== -1) {
    slots[index] = DELETED
  }
}

set('tea', 1)
set('eat', 2)
set('ate', 3)
console.log(find('ate'))
remove('tea')
console.log(find('eat'))
console.log(find('tea'))
`,
    },
    steps: [
      { lines: [1, 3], text: 'Seven places, all null, meaning empty. DELETED is the tombstone: one special object, which `===` only matches with itself.' },
      { lines: [51], text: 'The first command: set tea to 1.' },
      { lines: [27, 28], text: 'set first asks find whether tea is already in the table.' },
      { lines: [13, 14], text: 'find starts at tea’s home place, using hash.' },
      { lines: [5, 10], text: 'hash adds up 116 + 101 + 97 = 314, and 314 % 7 gives 6.' },
      { lines: [15, 17], text: 'The first probe: place 6 is null, so tea is not in the table, and find gives back -1.' },
      { lines: [29], text: 'found is -1, so there is no old value to replace.' },
      { lines: [33, 37], text: 'set starts again at place 6, which is empty, so tea goes there.' },
      { lines: [52], text: 'Set eat to 2. eat’s home is place 6 too.' },
      { lines: [19, 22], text: 'In find, place 6 holds tea, not eat, so index moves on: (6 + 1) % 7 wraps around to 0. Place 0 is null, so eat is not there.' },
      { lines: [38, 39], text: 'In set, place 6 is taken, so index wraps to 0, which is free. eat goes into place 0.' },
      { lines: [53], text: 'Set ate to 3: find probes 6, 0 and 1, which is empty. set walks the same way and puts ate in place 1, three probes from home.' },
      { lines: [54], text: 'find(ate) probes 6, 0 and 1, finds ate there, and 1 is printed.' },
      { lines: [55], text: 'Now remove tea from the table.' },
      { lines: [44, 48], text: 'remove finds tea at place 6 and puts the tombstone there instead of null.' },
      { lines: [56], text: 'find(eat): place 6 is not null, so the search goes on; line 19 skips it because it is the tombstone. Place 0 holds eat, and 0 is printed.' },
      { lines: [57], text: 'find(tea) probes the tombstone, eat, ate, and then place 2, which is empty. tea is gone, and -1 is printed.' },
      { lines: [30, 31], text: 'Not run here: for a key already in the table, set would replace its value.' },
      { lines: [24], text: 'Not run here: after 7 probes every place has been looked at.' },
      { lines: [40, 41], text: 'Not run here: with every place taken, set prints that the table is full.' },
    ],
    output: ['1', '0', '-1'],
  },

  complexity: {
    time: {
      summary: 'One hash, then probes until the key or an empty place turns up: a probe or two while the table is well under full.',
      best: 'The key is in its home place, or its home place is empty: one probe.',
      average: 'With keys spread evenly and the table kept no more than about half full, a search needs about two probes, however many keys there are.',
      worst: 'The keys have formed one long cluster, or the table is full: a search probes every place.',
      growth: { best: 'constant', average: 'constant', worst: 'linear' },
      why: [
        'Hashing a short key is a small, fixed amount of work, and each probe looks at one place.',
        'Knuth’s count says a missing key needs about 2.5 probes in a half-full table, whatever its size, so the average stays constant while the table is kept that empty.',
        'When the keys pile into one run, or every place is taken, a search walks past all of them: linear in the size of the table.',
      ],
    },
    space: {
      summary: 'One array of places, kept larger than the number of keys.',
      growth: 'linear',
      why: [
        'Every key is stored once, directly in the array, with no lists.',
        'The array must have more places than there are keys, so that empty places exist, and it grows with them.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Everything lives in one array: no lists, and no extra memory for each entry.',
      'Probes read neighbouring places one after another, which computers do quickly.',
      'Simple to write: a hash, a loop, and a step to the next place.',
    ],
    cons: [
      'It can fill up: m places hold at most m keys, and searches slow down sharply well before that.',
      'Removing needs tombstones, which slow searches down until the table is rebuilt.',
      'Clusters form: a run of taken places tends to grow, so every search that lands in it gets longer.',
    ],
  },

  mistakes: [
    {
      title: 'Emptying the place of a removed key',
      text: 'If remove puts null where the key was, a search for a key that was placed further along stops at that empty place and wrongly says not found. Put a tombstone there instead.',
      wrong: {
        javascript: `function remove(key) {
  const index = find(key)
  if (index !== -1) {
    slots[index] = null
  }
}
`,
      },
      right: {
        javascript: `const size = 7
const DELETED = { key: '' }
const slots = [{ key: 'eat' }, null, null, null, null, null, { key: 'tea' }]

function find(key) {
  let index = 6
  for (let probe = 0; probe < size; probe++) {
    if (slots[index] === null) {
      return -1
    }
    if (slots[index] !== DELETED && slots[index].key === key) {
      return index
    }
    index = (index + 1) % size
  }
  return -1
}

slots[find('tea')] = DELETED
console.log(find('eat'))
`,
      },
    },
    {
      title: 'Forgetting to wrap around',
      text: 'With `index = index + 1`, a search that starts near the end runs off it: `slots[7]` does not exist in a table of 7, and free places at the start are never reached. `(index + 1) % size` brings the index back to 0.',
      wrong: {
        javascript: `index = index + 1
`,
      },
      right: {
        javascript: `const size = 7
let index = 6
index = (index + 1) % size
console.log(index)
`,
      },
    },
    {
      title: 'Adding a key without searching for it first',
      text: 'If set puts a key into the first tombstone it meets without searching on, a key that already sits further along is stored a second time, and the two copies can hold different values. Search first, then add.',
    },
  ],

  applications: [
    {
      title: 'Python’s dictionaries',
      text: 'Python’s built-in dictionary keeps its entries with open addressing. It chooses the next place with a rule that jumps around the table instead of stepping by one, so that clusters do not form.',
    },
    {
      title: 'Rust’s HashMap',
      text: 'Rust’s standard hash table uses open addressing, based on a design called SwissTable, which checks a group of neighbouring places at once to make each probe cheaper.',
    },
  ],

  interview: [
    {
      id: 'collisions-open-addressing-compare',
      level: 'intermediate',
      type: 'concept',
      question: 'How does open addressing differ from chaining, and what are the trade-offs?',
      expects: 'Chaining keeps a list in each bucket; open addressing keeps one key per place and probes for another on a collision. Open addressing is compact, but fills up, slows sharply when nearly full, forms clusters and needs tombstones. Chaining holds more keys than buckets and removes cleanly, at the cost of extra memory.',
      approach: 'Describe where a colliding key goes in each, then compare memory, speed and removal.',
      steps: [
        'Chaining: a collision adds an entry to the bucket’s list.',
        'Open addressing: a collision sends the key to another place in the same array, found by probing.',
        'Open addressing uses less memory and reads neighbouring places quickly.',
        'But it fills up, slows down sharply when nearly full, forms clusters, and needs tombstones to remove keys.',
      ],
      why: 'Both keep the average constant while the table is not too full; they differ in what they pay for collisions.',
      alternatives: [],
      hints: ['Where does the second key go in each?', 'What happens when a key is removed?'],
      followUps: ['Why does removing need a tombstone?', 'How full should an open addressing table be allowed to get?'],
    },
    {
      id: 'collisions-open-addressing-trace',
      level: 'beginner',
      type: 'output',
      question: 'Whole numbers are put into a table of 5 places with linear probing, using key % 5 as the hash function. What does it print?',
      snippet: {
        javascript: `const size = 5
const slots = new Array(size).fill('-')

for (const key of [3, 8, 13, 4]) {
  let index = key % size
  while (slots[index] !== '-') {
    index = (index + 1) % size
  }
  slots[index] = key
}

console.log(slots.join(' '))
`,
      },
      expects: '3 goes to place 3. 8 has home 3, taken, so it goes to 4. 13 has home 3: 3 and 4 are taken, so it wraps around to 0. 4 has home 4: 4 and 0 are taken, so it goes to 1. It prints 13 4 - 3 8.',
      approach: 'Keep the row of 5 places on paper and place each key in turn.',
      steps: [
        '3 % 5 is 3: place 3 is free.',
        '8 % 5 is 3: taken by 3, so try 4: free.',
        '13 % 5 is 3: taken, 4 taken, then (4 + 1) % 5 is 0: free.',
        '4 % 5 is 4: taken, 0 taken, then 1: free.',
        'The places read 13, 4, empty, 3, 8.',
      ],
      why: 'Every key whose home falls in the run 3, 4, 0 walks to its end and makes it longer.',
      alternatives: [],
      hints: ['Write the five places as boxes.', 'After place 4 comes place 0.'],
      followUps: ['How many probes does finding 4 take now?', 'What would happen if a sixth key were added?'],
    },
    {
      id: 'collisions-open-addressing-remove',
      level: 'intermediate',
      type: 'debugging',
      question: 'tea and eat both have home place 6, so eat was put at place 0. After removing tea, this prints -1 for eat. What is wrong?',
      snippet: {
        javascript: `const size = 7
const slots = [{ key: 'eat' }, null, null, null, null, null, { key: 'tea' }]

function find(key) {
  let index = 6
  for (let probe = 0; probe < size; probe++) {
    if (slots[index] === null) {
      return -1
    }
    if (slots[index].key === key) {
      return index
    }
    index = (index + 1) % size
  }
  return -1
}

slots[find('tea')] = null
console.log(find('eat'))
`,
      },
      expects: 'Removing tea leaves an empty place at 6, so the search for eat stops there. Use a tombstone: a marker that find skips over and set may reuse.',
      approach: 'Follow find for eat after the removal, probe by probe.',
      steps: [
        'eat’s search starts at place 6.',
        'Place 6 is now null, so find stops and gives back -1.',
        'eat is at place 0, past the gap the removal made.',
        'Put a DELETED marker in place 6 instead, and make find skip it.',
      ],
      code: {
        javascript: `const size = 7
const DELETED = { key: '' }
const slots = [{ key: 'eat' }, null, null, null, null, null, { key: 'tea' }]

function find(key) {
  let index = 6
  for (let probe = 0; probe < size; probe++) {
    if (slots[index] === null) {
      return -1
    }
    if (slots[index] !== DELETED && slots[index].key === key) {
      return index
    }
    index = (index + 1) % size
  }
  return -1
}

slots[find('tea')] = DELETED
console.log(find('eat'))
`,
      },
      why: 'A search may only stop at a place that has never held a key. The tombstone tells it a key used to be there, so keys placed beyond it are still reached.',
      complexity: { time: 'O(1) on average for find and remove; O(n) when the places are crowded and a search runs a long way.', space: 'O(1): one marker shared by every removed place.' },
      alternatives: ['After emptying a place, take out the keys in the run of full places that follows it and put each one back in again, so that no search stops too early. No tombstones are needed, but one removal can move many keys.'],
      hints: ['Where does the search for eat start, and what does it see there?', 'An empty place tells find that the key was never put in. Mark a removed place differently, so that find walks on past it.'],
      followUps: ['What happens if a table collects many tombstones?'],
    },
  ],

  exercises: [
    {
      id: 'collisions-open-addressing-place',
      title: 'Place the keys',
      level: 'beginner',
      kind: 'function',
      functionName: 'placeKeys',
      prompt: [
        'Write `placeKeys(keys, size)`. It makes a table of `size` places, all `null`, puts each key in turn into it with linear probing, and returns the places. Use the `hash` helper in the starter for each key’s home place.',
        'A key that is already in the table is not added again. If every place is taken, the key is left out.',
      ],
      examples: [
        { input: "placeKeys(['tea', 'eat', 'ate'], 7)", output: "['eat', 'ate', null, null, null, null, 'tea']", note: 'All three have home 6, so eat and ate wrap around.' },
        { input: "placeKeys(['cat', 'dog', 'owl'], 2)", output: "['cat', 'dog']", note: 'The table is full before owl.' },
      ],
      constraints: ['0 to 10 keys of lower-case letters.', 'size is a whole number from 1 to 11.'],
      starter: {
        javascript: `function placeKeys(keys, size) {
  const slots = new Array(size).fill(null)
  for (const key of keys) {
    slots[hash(key, size)] = key
  }
  return slots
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
        { args: [['tea', 'eat', 'ate'], 7], returns: ['eat', 'ate', null, null, null, null, 'tea'] },
        { args: [['cat', 'dog', 'ant'], 7], returns: [null, 'ant', null, null, 'cat', null, 'dog'] },
        { args: [[], 3], returns: [null, null, null] },
        { args: [['tea', 'tea'], 7], returns: [null, null, null, null, null, null, 'tea'] },
        { args: [['cat', 'dog', 'owl'], 2], returns: ['cat', 'dog'] },
        { args: [['ab', 'ba', 'cat'], 7], returns: ['ba', null, null, null, 'cat', null, 'ab'] },
      ],
      hints: [
        'The starter writes each key over whatever is in its home place, so colliding keys are lost.',
        'Start at the home place and step with `(index + 1) % size` while the place is taken.',
        'Stop early if you meet the same key; give up after size probes.',
      ],
      solutions: [
        {
          title: 'Probe until a free place or the same key',
          code: {
            javascript: `function placeKeys(keys, size) {
  const slots = new Array(size).fill(null)
  for (const key of keys) {
    let index = hash(key, size)
    for (let probe = 0; probe < size; probe++) {
      if (slots[index] === key) {
        break
      }
      if (slots[index] === null) {
        slots[index] = key
        break
      }
      index = (index + 1) % size
    }
  }
  return slots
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
          explanation: 'Each key starts at its home and probes forward, wrapping around, until it meets itself, so it is already there, or an empty place, where it goes. After size probes every place has been looked at, so a key that finds none is left out.',
          complexity: { time: 'O(n) on average for n keys in a table kept well under full; O(n × m) at worst.', space: 'O(m) for the places.' },
        },
      ],
    },
    {
      id: 'collisions-open-addressing-probes',
      title: 'Count the probes',
      level: 'intermediate',
      kind: 'function',
      functionName: 'probesToFind',
      prompt: [
        'A table with linear probing is given as `slots`: an array of keys, `null` for an empty place, and `\'#\'` for a tombstone. Write `probesToFind(slots, key)`, which returns how many probes a search for key makes.',
        'The search starts at the home place from the `hash` helper, using `slots.length` as the size. It stops at the key or at an empty place, both of which count as a probe, and after `slots.length` probes at most. It probes past tombstones.',
      ],
      examples: [
        { input: "probesToFind(['eat', 'ate', null, null, null, null, 'tea'], 'ate')", output: '3' },
        { input: "probesToFind(['eat', 'ate', null, null, null, null, '#'], 'tea')", output: '4', note: 'tea was removed: the tombstone, eat, ate, then the empty place 2.' },
      ],
      constraints: ['1 to 11 places.', 'Keys are lower-case letters.'],
      starter: {
        javascript: `function probesToFind(slots, key) {
  return 1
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
        { args: [['eat', 'ate', null, null, null, null, 'tea'], 'ate'], returns: 3 },
        { args: [['eat', 'ate', null, null, null, null, 'tea'], 'tea'], returns: 1 },
        { args: [['eat', 'ate', null, null, null, null, 'tea'], 'cat'], returns: 1 },
        { args: [['eat', 'ate', null, null, null, null, '#'], 'eat'], returns: 2 },
        { args: [['eat', 'ate', null, null, null, null, '#'], 'tea'], returns: 4 },
        { args: [['cat', 'dog'], 'owl'], returns: 2 },
      ],
      hints: [
        'Count each place you look at, starting with the home place.',
        'Stop and return the count when the place holds the key or is null.',
        'A tombstone is neither, so keep going. If the loop runs out after slots.length probes, return slots.length.',
      ],
      solutions: [
        {
          title: 'Probe and count',
          code: {
            javascript: `function probesToFind(slots, key) {
  const size = slots.length
  let index = hash(key, size)
  for (let probe = 1; probe <= size; probe++) {
    if (slots[index] === key || slots[index] === null) {
      return probe
    }
    index = (index + 1) % size
  }
  return size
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
          explanation: 'The count starts at 1 for the home place. A place holding the key, or an empty place, ends the search; a tombstone or another key sends it on, wrapping around. In a full table without the key, owl’s search probes both places and gives up after 2 probes.',
          complexity: { time: 'O(1) on average; O(m) at worst for m places.', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'hash-table',
    input: {
      method: 'probing',
      hashing: 'letters',
      size: 7,
      commands: [
        { command: 'set', args: ['tea', 1] },
        { command: 'set', args: ['eat', 2] },
        { command: 'remove', args: ['tea'] },
        { command: 'get', args: ['eat'] },
        { command: 'set', args: ['ate', 3] },
      ],
    },
    intro: 'The worked example: tea and eat share home place 6, so eat wraps around to 0. Then tea is removed. Watch the tombstone it leaves send get eat on to place 0, and set ate use it again.',
  },

  experiment: {
    visualizer: 'hash-lab',
    input: { method: 'probing' },
    intro: 'Your own table with linear probing, starting with cat at place 4, dog at 6 and ant at 1. Predict each operation before you run it, and count the probes.',
    tasks: [
      'Set tea. Its home place is 6, which dog holds. Predict which place tea ends up in, and how many probes it takes.',
      'Now set eat, whose home is also 6. Predict its place and its number of probes. What is happening to the run of taken places?',
      'Remove dog, then get eat. Predict which places are probed, and why the search does not stop at place 6.',
      'Change the number of buckets to 3 and start again from cat, dog and ant. Then set a fourth key. Predict what happens.',
    ],
  },

  quiz: [
    {
      id: 'collisions-open-addressing-quiz-tombstone',
      type: 'choice',
      question: 'Why does removing a key leave a tombstone instead of an empty place?',
      options: [
        { text: 'An empty place stops a search, so keys placed further along after a collision would no longer be found.', correct: true, why: 'A search stops at an empty place because a key would have been put there. A tombstone says a key used to be here, so keep going.' },
        { text: 'To save memory.', why: 'A tombstone takes up the place just as a key would. It is there for correctness, not to save room.' },
        { text: 'So that the removed key can be brought back later.', why: 'The tombstone holds no key or value. It only marks that the place once held a key.' },
        { text: 'Because set cannot use an empty place again.', why: 'set uses empty places all the time. It can reuse a tombstone too.' },
      ],
    },
    {
      id: 'collisions-open-addressing-quiz-wrap',
      type: 'output',
      question: 'Whole numbers go into 7 places with linear probing, using key % 7 as the hash function. What does this print?',
      code: {
        javascript: `const size = 7
const slots = new Array(size).fill('-')

for (const key of [5, 12, 6]) {
  let index = key % size
  while (slots[index] !== '-') {
    index = (index + 1) % size
  }
  slots[index] = key
}

console.log(slots.join(' '))
`,
      },
      answer: ['6 - - - - 5 12'],
      why: '5 goes to place 5. 12 % 7 is 5, taken, so 12 goes to 6. 6 has home 6, which 12 now holds, so it wraps around to place 0.',
    },
    {
      id: 'collisions-open-addressing-quiz-stop',
      type: 'blank',
      question: 'Fill in the gap so that the search stops at an empty place. tea is at its home, place 6, and eat wrapped around to place 0; cat’s home, place 4, is empty. It should print 0, then -1.',
      code: {
        javascript: `const size = 7
const slots = ['eat', null, null, null, null, null, 'tea']

function find(key, home) {
  let index = home
  for (let probe = 0; probe < size; probe++) {
    if (slots[index] === ___) {
      return -1
    }
    if (slots[index] === key) {
      return index
    }
    index = (index + 1) % size
  }
  return -1
}

console.log(find('eat', 6))
console.log(find('cat', 4))
`,
      },
      answers: ['null'],
      prints: ['0', '-1'],
      why: 'Empty places hold null. A search for a missing key stops at the first one, because the key would have been put there.',
    },
    {
      id: 'collisions-open-addressing-quiz-wrap-bug',
      type: 'bug',
      question: 'tea’s home is place 6, and eat’s home is 6 too. This should print 0, the place eat goes to. Which line is wrong?',
      code: {
        javascript: `const size = 7
const slots = [null, null, null, null, null, null, 'tea']

function placeAt(key, home) {
  let index = home
  for (let probe = 0; probe < size; probe++) {
    if (slots[index] === null) {
      slots[index] = key
      return index
    }
    index = index + 1
  }
  return 'The table is full'
}

console.log(placeAt('eat', 6))
`,
      },
      line: 11,
      fixed: {
        javascript: `const size = 7
const slots = [null, null, null, null, null, null, 'tea']

function placeAt(key, home) {
  let index = home
  for (let probe = 0; probe < size; probe++) {
    if (slots[index] === null) {
      slots[index] = key
      return index
    }
    index = (index + 1) % size
  }
  return 'The table is full'
}

console.log(placeAt('eat', 6))
`,
      },
      fixedPrints: ['0'],
      why: 'Without the remainder, index goes on to 7, 8 and so on, past the end of the table, where every place is undefined, not null. The free places at the start are never reached. `% size` wraps 7 back to 0.',
    },
    {
      id: 'collisions-open-addressing-quiz-get-eat',
      type: 'order',
      question: 'In the worked example, tea was removed from place 6 and eat sits at place 0. Put the steps of get eat in order.',
      steps: [
        'Hash eat: its home is place 6.',
        'Probe place 6: a tombstone, so keep going.',
        'Move to (6 + 1) % 7, which is place 0.',
        'Probe place 0: it holds eat.',
        'Give back eat’s value, 2.',
      ],
      why: 'The search always starts at the home place, passes the tombstone, wraps around, and only then reaches eat.',
    },
    {
      id: 'collisions-open-addressing-quiz-full',
      type: 'choice',
      question: 'A table with linear probing has 7 places, and all 7 hold keys. What happens when you set a new key?',
      options: [
        { text: 'It probes all 7 places, finds none free, and cannot be added.', correct: true, why: 'With open addressing each place holds one key, so 7 places hold 7 keys at most. Tables are grown well before this happens.' },
        { text: 'It is added to the end of a chain in its home place.', why: 'There are no chains with open addressing: each place holds at most one key.' },
        { text: 'It replaces the key in its home place.', why: 'That would lose a key without anyone asking for it to be removed.' },
        { text: 'The table adds an eighth place by itself.', why: 'Nothing grows unless the code grows it. A later lesson shows how and when tables do that.' },
      ],
    },
  ],

  takeaways: [
    'Open addressing keeps every key in the array itself, at most one in each place.',
    'Linear probing looks at the key’s home place, then the next, wrapping around after the last; each look is a probe.',
    'A search stops at the key or at an empty place, because a missing key would have been put there.',
    'Removing leaves a tombstone, which searches probe past and set can reuse; an empty place would hide keys further along.',
    'Taken places clump into clusters, and a full table has no room left, so these tables are kept well under full.',
  ],

  related: [
    { lesson: 'collisions-chaining', why: 'The other way of handling collisions, with a list in every bucket.' },
    { lesson: 'load-factor-and-resizing', why: 'How full a table may get, and how it grows and gets rid of tombstones.' },
    { lesson: 'circular-queues-and-deques', why: 'Wrapping around to the start with `%`, the same move linear probing makes.' },
    { lesson: 'hash-functions', why: 'Well-spread hash values keep clusters short.' },
  ],
}
