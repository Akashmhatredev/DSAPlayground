// Lesson 1 of "Tries". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'tries-intro',
  module: 'tries',
  title: 'Tries: words that share their beginnings',
  summary:
    'A prefix tree, or trie, stores words one letter per node, so that words with the same beginning share a path, and an end-of-word marker shows where each stored word stops.',

  terms: [
    {
      term: 'prefix tree',
      meaning: 'A tree that stores words one letter per node, so that words with the same beginning share the same path down from the root node. It is also called a trie.',
    },
    {
      term: 'end-of-word marker',
      meaning: 'A mark on a node saying that a stored word ends at that letter, so that a word such as car can be stored even when it is the beginning of a longer word, card.',
    },
  ],

  intro: [
    'Type c on a phone and the keyboard starts suggesting words. Type a, and the suggestions shrink to words that start with ca: cat, car, card, cake. The phone has thousands of words to choose from, and it finds the right ones before your thumb has lifted.',
    'This lesson builds the structure behind that kind of search: a tree in which every word is a path of letters, and words that start the same way share the start of their path. You will store words in it one letter at a time, and see why each word also needs a mark where it ends.',
  ],

  why: [
    'You already know a fast way to keep a set of words: a hash set. It answers “is cat a word?” with one quick lookup. But ask it “which words start with ca?” and it is stuck. Hashing scatters words around the table on purpose, so cat and car land in unrelated buckets, and the only way to find every word starting with ca is to check every word.',
    'Many programs need exactly that question: autocomplete, spell checkers, word games, contact search. They want the words that share a beginning, and they want them in a time that depends on the beginning typed, not on how many words are stored. Keeping the words in a tree of letters gives them that.',
  ],

  analogy: [
    'Think of autocomplete on a phone as a walk down a path that splits. Before you type anything, every word is still possible. Typing c takes you down the branch where every word starts with c. Typing a takes you further, to the words starting with ca. Each letter you type is one more step down, and every word below where you stand is a word you could still be typing.',
    'Car and cat walk the same path for two steps, c then a, and only split at the third letter. Card follows car for three steps and goes one step further. So the words are not kept side by side like a list: they are kept as one shared path for every beginning they have in common.',
  ],

  beginner: [
    'A **prefix tree** stores words one letter per node. At the top is the root node, which holds no letter. Each child node holds one letter, and a word is the path of letters from the root node down. Words that start with the same letters share the same nodes for those letters. A prefix tree is also called a **trie**, from the middle of the word retrieval.',
    'Here are car, cat and card. They all start with c and a, so there is one c node and one a node, shared by all three. Under a, the path splits into r and t, and under r there is d. That is 5 letter nodes for 10 letters of words.',
    'But car is hidden inside card: the path c, a, r is there either way. So each node also has an **end-of-word marker**, true when a stored word ends at that letter. The r node is marked because car is stored; the d node because card is stored; the a node is not marked, because ca is not a word that was stored.',
    'In JavaScript a node is an object with two fields: `children`, an object whose keys are letters and whose values are the child nodes, and `end`, the end-of-word marker.',
    'To insert a word, start at the root node and go through the word letter by letter. If the current node has no child for the letter, make one. Then move down to that child. After the last letter, set `end` to true. To search for a word, follow the letters the same way: if a letter is missing, the word is not stored; if every letter is there, the answer is the end-of-word marker of the last node.',
    {
      type: 'code',
      code: {
        javascript: `function makeNode() {
  return { children: {}, end: false }
}

const root = makeNode()

function insert(word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      node.children[char] = makeNode()
    }
    node = node.children[char]
  }
  node.end = true
}

function search(word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      return false
    }
    node = node.children[char]
  }
  return node.end
}

insert('car')
insert('cat')
insert('card')
console.log(search('car'))
console.log(search('ca'))
console.log(search('cart'))
`,
      },
      caption: 'Prints true, then false, then false.',
    },
    'search(\'ca\') finds the whole path, c then a, but the a node has no end-of-word marker, so ca is not a stored word. search(\'cart\') finds c, a and r, but r has no child t, so it stops there with false.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the phone',
      text: 'Typing on the phone is walking down the prefix tree, one letter per step. The suggestions are the marked nodes below where you stand. The end-of-word marker is what lets the phone suggest car as a word in its own right, and not only as the start of card.',
    },
  ],

  technical: [
    'The exact shape. The root node holds no letter; every other node is reached from its parent node through one letter. A node has at most one child per letter, so with only lower-case letters, at most 26 children. The number of nodes is at most one plus the total number of letters in all the words, and fewer whenever words share a beginning.',
    'What JavaScript does. `node.children[char]` looks the letter up in a plain object, which is a hash table lookup, O(1) on average. Plain objects have traps, such as inherited names like `constructor`, but those names are longer than one letter, so single-letter keys never meet them. A Map works just as well. Another common choice is an array of 26 places, one per letter, found with `char.charCodeAt(0) - 97`: no hashing, but 26 places in every node, most of them empty.',
    'Edge cases. Inserting a word that is already stored makes no nodes and sets a marker that is already true. Inserting the empty word marks the root node itself. Letters are compared exactly, so Cat and cat take different paths: the lookup is case-sensitive, and programs usually call `toLowerCase()` on every word first.',
    'The cost. Inserting or searching for a word of m letters looks at one node per letter: O(m), however many words are stored. Hashing a word for a hash set also reads all m letters, so for a single word the two are alike. The difference is in the questions about beginnings:',
    {
      type: 'table',
      caption: 'A hash set of words and a prefix tree, side by side',
      head: ['Job', 'Hash set of words', 'Prefix tree'],
      rows: [
        ['Is cat stored?', 'Hash the word, look in one bucket: O(m)', 'Follow m links, read the marker: O(m)'],
        ['Does any word start with ca?', 'Check every word', 'Follow 2 links: is the path there?'],
        ['Which words start with ca?', 'Check every word', 'Follow 2 links, then list the words below'],
        ['Memory', 'Each word kept whole', 'One object per node; shared beginnings kept once'],
      ],
    },
    'The memory line is not all good news. Each node is an object with its own children object, which takes far more room than one letter of a string. A prefix tree saves memory when many words share long beginnings; for a small list of unrelated words, a hash set is usually smaller.',
  ],

  figures: [
    {
      figure: 'prefix-tree',
      caption:
        'The prefix tree for car, cat and card: 5 letter nodes. The three words share c and a. The shaded nodes carry the end-of-word marker: car ends at r, cat at t, card at d.',
    },
  ],

  walkthrough: {
    intro: 'Inserting four words, counting the nodes each insert makes, so you can see which letters are shared.',
    code: {
      javascript: `function makeNode() {
  return { children: {}, end: false }
}

const root = makeNode()

function insert(word) {
  let node = root
  let made = 0
  for (const char of word) {
    if (node.children[char] === undefined) {
      node.children[char] = makeNode()
      made = made + 1
    }
    node = node.children[char]
  }
  node.end = true
  return made
}

console.log(insert('car'))
console.log(insert('cat'))
console.log(insert('card'))
console.log(insert('car'))
console.log(Object.keys(root.children.c.children.a.children).join(' '))
`,
    },
    steps: [
      { lines: [5], text: 'The root node: an empty node, made by makeNode.' },
      { lines: [1, 2], text: 'makeNode returns a new node: no children yet, and not the end of a word.' },
      { lines: [21], text: 'Insert car, and print how many new nodes it made.' },
      { lines: [7, 9], text: 'Start at the root node, with nothing made so far.' },
      { lines: [10, 13], text: 'For each letter: if the current node has no child for it, make one and count it. The tree is empty, so c, a and r are all new.' },
      { lines: [15], text: 'Move down to the child for that letter, new or old.' },
      { lines: [17, 18], text: 'After the last letter, mark r as the end of a word and return 3. It prints 3.' },
      { lines: [22], text: 'Insert cat. c and a are already there and are followed; only t is new. It prints 1.' },
      { lines: [23], text: 'Insert card. c, a and r are followed; d is new. It prints 1.' },
      { lines: [24], text: 'Insert car again. Every letter is followed, nothing is made, and the marker on r was already true. It prints 0.' },
      { lines: [25], text: 'The children of the a node, read with Object.keys: r and t, in the order they were added. It prints r t.' },
    ],
    output: ['3', '1', '1', '0', 'r t'],
  },

  complexity: {
    time: {
      summary: 'Inserting a word of m letters looks at one node per letter: O(m), however many words are already stored.',
      best: 'Every letter is already in the tree, so nothing is made, but each of the m letters is still followed.',
      average: 'Some letters are followed and some are made; each costs one lookup, so m steps.',
      worst: 'No letter is there yet: m lookups and m new nodes, still in step with m.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The loop runs once per letter of the word.',
        'Each turn does one lookup in an object, O(1) on average, and perhaps makes one node.',
        'The number of words already stored never enters the count: only the length of this word does.',
      ],
    },
    space: {
      summary: 'At most m new nodes for a word of m letters, and none for the letters already shared.',
      growth: 'linear',
      why: [
        'A word makes one node for each letter that is not on its path yet.',
        'Words that share a beginning share its nodes, so the whole tree has at most one node per letter of all the words.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Inserting and searching cost the length of the word, not the number of words stored.',
      'Words with the same beginning share nodes, and all of them sit below one node.',
      'Questions about beginnings, which a hash set cannot answer quickly, become a short walk.',
    ],
    cons: [
      'Every node is an object with its own children object, so it can use more memory than the words themselves.',
      'More code than a hash set, which JavaScript gives you ready-made as Set.',
      'Each word needs an end-of-word marker as well as its path, which is easy to forget.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting the end-of-word marker',
      text: 'Without the marker, a search that finds the whole path says yes, so ca counts as stored just because card is. Mark the last node of every inserted word, and have search return that marker.',
    },
    {
      title: 'Making a new node for a letter that is already there',
      text: 'Writing `node.children[char] = makeNode()` without checking first replaces the existing child, and everything below it is lost. After inserting car then cat, the a node only has t: car is gone.',
      wrong: {
        javascript: `function makeNode() {
  return { children: {}, end: false }
}

const root = makeNode()

function insert(word) {
  let node = root
  for (const char of word) {
    node.children[char] = makeNode()
    node = node.children[char]
  }
  node.end = true
}

insert('car')
insert('cat')
console.log(Object.keys(root.children.c.children.a.children).join(' '))
`,
      },
      right: {
        javascript: `function makeNode() {
  return { children: {}, end: false }
}

const root = makeNode()

function insert(word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      node.children[char] = makeNode()
    }
    node = node.children[char]
  }
  node.end = true
}

insert('car')
insert('cat')
console.log(Object.keys(root.children.c.children.a.children).join(' '))
`,
      },
    },
    {
      title: 'Mixing capital and small letters',
      text: 'C and c are different keys, so Cat and cat are stored on different paths, and a search for cat does not find Cat. Turn every word to lower case with `toLowerCase()` before inserting it and before searching for it.',
    },
  ],

  applications: [
    {
      title: 'Autocomplete',
      text: 'Phone keyboards and search boxes must find words that begin with what has been typed so far. A prefix tree of the word list is a classic way to do it: walk down the letters typed, then look at the words below.',
    },
    {
      title: 'Word games',
      text: 'Programs that solve word games, such as finding every word in a grid of letters, extend a path one letter at a time. A prefix tree tells them at once when no word starts with the letters so far, so they can stop that path early.',
    },
    {
      title: 'Sending data across the internet',
      text: 'A router chooses where to send a message by finding the longest stored beginning that matches its address. Trees of address digits, built the same way as a prefix tree, are a classic way to make that choice quickly.',
    },
  ],

  interview: [
    {
      id: 'tries-intro-what',
      level: 'beginner',
      type: 'concept',
      question: 'What is a trie, and why does each node need an end-of-word marker?',
      expects:
        'A tree storing words one character per node, with words sharing a beginning sharing a path from the root. The marker says a word ends at that node; without it, a word that is the beginning of a longer word, such as car inside card, cannot be told apart from a beginning that was never inserted.',
      approach: 'Describe the shape with three words that share a beginning, then ask how you would know which of them were inserted.',
      steps: [
        'The root node holds no letter; each child node is reached by one letter.',
        'A word is the path of its letters from the root node.',
        'Words with the same beginning share those nodes.',
        'Because a stored word can be the beginning of a longer one, each node has a flag saying whether a word ends there.',
      ],
      why: 'The path alone only says that some stored word starts with those letters; the flag says that a word stops there.',
      alternatives: ['Instead of a flag, some tries add a special end character as an extra child, such as $.'],
      hints: ['Insert car and card. What does the path c, a, r tell you?', 'How would search know car was inserted, and not only card?'],
      followUps: ['How many nodes does a trie of n words of length m have at most?', 'What could you store on a node besides the flag?'],
    },
    {
      id: 'tries-intro-insert',
      level: 'intermediate',
      type: 'coding',
      question:
        'Write insert and search for a trie of lower-case words. Write them as `insert(root, word)` and `search(root, word)`; the tests insert some words into a new trie, then search for others.',
      expects: 'Nodes of { children, end }. Insert walks the letters, creating missing children, and sets end on the last node. Search walks the letters, returns false on a missing child, and returns the last node’s end flag. Both O(m) for a word of m letters.',
      approach: 'Write the node first, then a loop that moves one node down per letter.',
      steps: [
        'A node is { children: {}, end: false }; the root node is an empty node.',
        'insert: for each letter, make the child if it is missing, then move to it; set end on the last node.',
        'search: for each letter, return false if the child is missing, else move to it; return end.',
      ],
      code: {
        javascript: `function makeNode() {
  return { children: {}, end: false }
}

function insert(root, word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      node.children[char] = makeNode()
    }
    node = node.children[char]
  }
  node.end = true
}

function search(root, word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      return false
    }
    node = node.children[char]
  }
  return node.end
}

// Helper: insert the words into a new trie, then search for each query.
function checkWords(words, queries) {
  const root = makeNode()
  for (const word of words) {
    insert(root, word)
  }
  const answers = []
  for (const query of queries) {
    answers.push(search(root, query))
  }
  return answers
}

console.log(checkWords(['apple', 'app'], ['app', 'ap', 'apple']))
`,
      },
      why: 'Every word has exactly one path, so following its letters reaches its last node if and only if the path exists, and the flag says whether it was inserted.',
      complexity: { time: 'O(m) per insert or search.', space: 'O(m) new nodes per insert at most.' },
      alternatives: ['Use a Map for children, or an array of 26 places indexed by the letter.'],
      hints: ['What should happen when a letter has no child yet, in insert and in search?', 'What does search return once every letter is found?'],
      run: {
        kind: 'function',
        functionName: 'checkWords',
        starter: {
          javascript: `function makeNode() {
  return { children: {}, end: false }
}

function insert(root, word) {
  // Add word below root, one node for each letter, and mark its last node.
}

function search(root, word) {
  // Return true only if word was inserted as a whole word.
  return false
}

// Helper: insert the words into a new trie, then search for each query.
function checkWords(words, queries) {
  const root = makeNode()
  for (const word of words) {
    insert(root, word)
  }
  const answers = []
  for (const query of queries) {
    answers.push(search(root, query))
  }
  return answers
}
`,
        },
        tests: [
          { args: [['apple', 'app'], ['app', 'ap', 'apple', 'apples']], returns: [true, false, true, false] },
          { args: [[], ['a', '']], returns: [false, false] },
          { args: [['a'], ['a', 'b', '']], returns: [true, false, false] },
          { args: [['car', 'cat', 'card'], ['ca', 'card', 'cart', 'cat']], returns: [false, true, false, true] },
          { args: [['the', 'the'], ['the', 'th']], returns: [true, false] },
        ],
      },
      followUps: ['How would you check whether any word starts with a given beginning?', 'How would you count the words stored?'],
    },
    {
      id: 'tries-intro-versus',
      level: 'intermediate',
      type: 'concept',
      question: 'You must store 100,000 words. When would you choose a trie over a hash set?',
      expects:
        'When the questions are about beginnings: does any word start with this, list the words that do, autocomplete, words in alphabetical order. For plain “is this word stored?” a hash set is simpler and usually smaller. Both cost O(m) per word looked up.',
      approach: 'List the questions the program will ask, then compare what each structure does for each one.',
      steps: [
        'Lookup of a whole word: both O(m); the hash set is built in and simpler.',
        'Any question about a beginning: the hash set must check every word, the trie follows the beginning’s letters.',
        'Memory: the trie shares beginnings but pays for an object per node.',
        'So choose the trie when beginnings matter.',
      ],
      why: 'Hashing deliberately scatters similar words, which is what makes it fast for exact lookups and useless for shared beginnings; the trie keeps them together.',
      alternatives: ['A sorted array with binary search can also find the first word with a given beginning, if the words rarely change.'],
      hints: ['What does hashing do to cat and car?', 'Which question can a hash set not answer without checking every word?'],
      followUps: ['How would a sorted array answer “which words start with ca”?'],
    },
  ],

  exercises: [
    {
      id: 'tries-intro-count-nodes',
      title: 'How many letter nodes?',
      level: 'beginner',
      kind: 'function',
      functionName: 'countNodes',
      prompt: [
        'Write a function `countNodes(words)` that returns how many letter nodes a prefix tree holding these words has. Do not count the root node.',
        'Build the tree inside the function, as in the lesson, and count each node you make.',
      ],
      examples: [
        { input: "countNodes(['car', 'cat', 'card'])", output: '5' },
        { input: "countNodes(['to', 'to'])", output: '2', note: 'A word inserted twice makes no new nodes the second time.' },
      ],
      constraints: ['There are 0 to 20 words.', 'Each word has 1 to 8 lower-case letters.'],
      starter: {
        javascript: `function countNodes(words) {
  // Your code here
  return 0
}
`,
      },
      tests: [
        { args: [['car', 'cat', 'card']], returns: 5 },
        { args: [[]], returns: 0 },
        { args: [['a']], returns: 1 },
        { args: [['to', 'to']], returns: 2 },
        { args: [['ab', 'cd']], returns: 4 },
        { args: [['tea', 'ten', 'to', 'in', 'inn']], returns: 8 },
      ],
      hints: [
        'Start with an empty root node: { children: {}, end: false }.',
        'Insert each word, and add 1 to a counter every time you make a node.',
        'A node is only made when node.children[char] is undefined.',
      ],
      solutions: [
        {
          title: 'Build the tree and count',
          code: {
            javascript: `function countNodes(words) {
  const root = { children: {}, end: false }
  let made = 0
  for (const word of words) {
    let node = root
    for (const char of word) {
      if (node.children[char] === undefined) {
        node.children[char] = { children: {}, end: false }
        made = made + 1
      }
      node = node.children[char]
    }
    node.end = true
  }
  return made
}
`,
          },
          explanation: 'Each node is made exactly once, the first time some word needs that letter on that path. Shared beginnings are followed, not made again, so the counter ends at the number of letter nodes.',
          complexity: { time: 'O(total letters).', space: 'O(total letters) for the tree.' },
        },
        {
          title: 'Count the different beginnings',
          code: {
            javascript: `function countNodes(words) {
  const beginnings = new Set()
  for (const word of words) {
    for (let length = 1; length <= word.length; length++) {
      beginnings.add(word.slice(0, length))
    }
  }
  return beginnings.size
}
`,
          },
          explanation: 'Each letter node stands for one beginning: the letters on the path down to it. So the number of nodes is the number of different non-empty beginnings of the words, which a hash set can count. Building every beginning as a string costs more, but the idea is a neat check.',
          complexity: { time: 'O(total of m² over the words), for making the strings.', space: 'O(total of m² over the words).' },
        },
      ],
    },
    {
      id: 'tries-intro-inner-words',
      title: 'Words inside words',
      level: 'intermediate',
      kind: 'function',
      functionName: 'innerWords',
      prompt: [
        'Write a function `innerWords(words)` that returns every word of the list that is also the beginning of a longer word in the list, as car is the beginning of card.',
        'Give each such word once, in the order it first appears in the list. In a prefix tree, these are the words whose last node is marked as an end and still has children.',
      ],
      examples: [
        { input: "innerWords(['car', 'card', 'cat'])", output: "['car']" },
        { input: "innerWords(['a', 'an', 'ant'])", output: "['a', 'an']" },
      ],
      constraints: ['There are 0 to 20 words.', 'Each word has 1 to 8 lower-case letters; words may repeat.'],
      starter: {
        javascript: `function innerWords(words) {
  // Your code here
  return []
}
`,
      },
      tests: [
        { args: [['car', 'card', 'cat']], returns: ['car'] },
        { args: [['a', 'an', 'ant']], returns: ['a', 'an'] },
        { args: [[]], returns: [] },
        { args: [['dog']], returns: [] },
        { args: [['top', 'to', 'to']], returns: ['to'] },
        { args: [['card', 'car']], returns: ['car'] },
      ],
      hints: [
        'First insert every word into a prefix tree.',
        'Then, for each word, walk down to its last node. Does that node have any children?',
        '`Object.keys(node.children).length > 0` is true when a node has children. Skip a word that is already in your answer.',
      ],
      solutions: [
        {
          title: 'Build the tree, then look under each word',
          code: {
            javascript: `function innerWords(words) {
  const root = { children: {}, end: false }
  for (const word of words) {
    let node = root
    for (const char of word) {
      if (node.children[char] === undefined) {
        node.children[char] = { children: {}, end: false }
      }
      node = node.children[char]
    }
    node.end = true
  }
  const found = []
  for (const word of words) {
    let node = root
    for (const char of word) {
      node = node.children[char]
    }
    if (Object.keys(node.children).length > 0 && !found.includes(word)) {
      found.push(word)
    }
  }
  return found
}
`,
          },
          explanation: 'Once every word is in, a word is the beginning of a longer one exactly when its last node has a child: some longer word goes on through it. The second loop walks each word again and checks that, in the order of the list.',
          complexity: { time: 'O(total letters), plus the includes checks.', space: 'O(total letters) for the tree.' },
        },
        {
          title: 'Compare every pair of words',
          code: {
            javascript: `function innerWords(words) {
  const found = []
  for (const word of words) {
    for (const other of words) {
      if (other.length > word.length && other.startsWith(word) && !found.includes(word)) {
        found.push(word)
      }
    }
  }
  return found
}
`,
          },
          explanation: '`other.startsWith(word)` is true when other begins with the letters of word. Checking every pair is short to write, but for n words it makes n × n comparisons.',
          complexity: { time: 'O(n² × m).', space: 'O(1) besides the answer.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'trie-ops',
    input: {
      commands: [
        { command: 'insert', args: ['car'] },
        { command: 'insert', args: ['cat'] },
        { command: 'insert', args: ['card'] },
        { command: 'search', args: ['car'] },
        { command: 'search', args: ['ca'] },
        { command: 'prefix', args: ['ca'] },
      ],
    },
    intro: 'car, cat and card go into an empty prefix tree, then two searches and one check of a beginning. Watch which letters get a new node, which are shared, and which nodes get the end-of-word marker.',
  },

  experiment: {
    visualizer: 'trie-ops',
    intro: 'Type your own commands: insert, search, prefix or remove, each with a word. The prefix command asks whether any stored word starts with the letters given.',
    tasks: [
      'Insert car, then card. Predict how many new nodes card makes, then check.',
      'Run the preset “A word inside a word”. Predict what each search for car prints, and why they differ.',
      'Insert do, dog and dot. Predict how many letter nodes the tree has at the end, then check.',
      'Run the preset “Search an empty tree”. Predict how many nodes the search follows before it gives up.',
    ],
  },

  quiz: [
    {
      id: 'tries-intro-quiz-count',
      type: 'choice',
      question: 'A prefix tree holds car, cat and card. How many letter nodes does it have, not counting the root node?',
      options: [
        { text: '5', correct: true, why: 'c and a are shared by all three words; then r, t and d: 5 nodes.' },
        { text: '10', why: 'That is the number of letters in the three words. Shared beginnings are stored only once.' },
        { text: '4', why: 'Each word ends on a different node, r, t and d, and the path down to them needs c and a: that is 5.' },
        { text: '6', why: 'That counts the root node too, which holds no letter.' },
      ],
    },
    {
      id: 'tries-intro-quiz-made',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function makeNode() {
  return { children: {}, end: false }
}

const root = makeNode()

function insert(word) {
  let node = root
  let made = 0
  for (const char of word) {
    if (node.children[char] === undefined) {
      node.children[char] = makeNode()
      made = made + 1
    }
    node = node.children[char]
  }
  node.end = true
  return made
}

console.log(insert('tea'))
console.log(insert('ten'))
console.log(insert('te'))
console.log(insert('in'))
`,
      },
      answer: ['3', '1', '0', '2'],
      why: 'tea makes t, e and a. ten shares t and e and makes n. te is already a path, so it only sets a marker: 0. in starts with a letter the root node has no child for, so it makes i and n.',
    },
    {
      id: 'tries-intro-quiz-end',
      type: 'bug',
      question: 'Only card was inserted, but search(\'car\') says true. Which line is wrong?',
      code: {
        javascript: `function makeNode() {
  return { children: {}, end: false }
}

const root = makeNode()

function insert(word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      node.children[char] = makeNode()
    }
    node = node.children[char]
  }
  node.end = true
}

function search(word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      return false
    }
    node = node.children[char]
  }
  return true
}

insert('card')
console.log(search('card'))
console.log(search('car'))
`,
      },
      line: 26,
      fixed: {
        javascript: `function makeNode() {
  return { children: {}, end: false }
}

const root = makeNode()

function insert(word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      node.children[char] = makeNode()
    }
    node = node.children[char]
  }
  node.end = true
}

function search(word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      return false
    }
    node = node.children[char]
  }
  return node.end
}

insert('card')
console.log(search('card'))
console.log(search('car'))
`,
      },
      fixedPrints: ['true', 'false'],
      why: 'Finding the path c, a, r only shows that some word starts with car. Search must return the end-of-word marker of the last node, which is false on r.',
    },
    {
      id: 'tries-intro-quiz-new',
      type: 'blank',
      question: 'Fill in the gap so that a missing letter gets a new node, and the program prints 1, then t r.',
      code: {
        javascript: `function makeNode() {
  return { children: {}, end: false }
}

const root = makeNode()

function insert(word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      node.children[char] = ___
    }
    node = node.children[char]
  }
  node.end = true
}

insert('cat')
insert('car')
console.log(Object.keys(root.children).length)
console.log(Object.keys(root.children.c.children.a.children).join(' '))
`,
      },
      answers: ['makeNode()', '{ children: {}, end: false }'],
      prints: ['1', 't r'],
      why: 'Each missing letter needs a fresh node with no children and no marker. The root node then has one child, c, and the a node has two, t and r, in the order they were added.',
    },
    {
      id: 'tries-intro-quiz-set',
      type: 'choice',
      question: 'A hash set holds 50,000 words. Why is it slow to list every word that starts with ca?',
      options: [
        { text: 'Hashing scatters words around the table, so every word must be checked.', correct: true, why: 'cat and car hash to unrelated buckets. Nothing in the table groups words by their beginning.' },
        { text: 'Hash sets cannot hold more than a few thousand words.', why: 'A hash set grows as needed. The problem is where the words are, not how many fit.' },
        { text: 'Looking up one word in a hash set takes O(n) time.', why: 'Looking up one whole word takes O(m) on average. The trouble is that ca is not a stored word to look up.' },
        { text: 'The words are stored in alphabetical order, which hides the beginnings.', why: 'A hash set keeps no order at all. If it did, words starting with ca would sit together.' },
      ],
    },
    {
      id: 'tries-intro-quiz-insert',
      type: 'order',
      question: 'Put the steps of inserting a word into a prefix tree in order.',
      steps: [
        'Start at the root node.',
        'Take the next letter of the word.',
        'If the current node has no child for that letter, make one.',
        'Move down to the child for that letter.',
        'After the last letter, set the end-of-word marker on the current node.',
      ],
      why: 'Each letter needs its child before you can move to it, and the marker goes on the node of the last letter, once every letter has been followed.',
    },
  ],

  takeaways: [
    'A prefix tree, or trie, stores words one letter per node, and words with the same beginning share a path from the root node.',
    'An end-of-word marker on a node says that a stored word ends there, so car and card can both be stored.',
    'A node is { children, end }, with the children kept in an object whose keys are letters.',
    'Inserting and searching cost one step per letter: O(m), however many words are stored.',
    'A hash set answers “is this word stored?” just as well, but cannot say which words start with given letters without checking them all.',
  ],

  related: [
    { lesson: 'trie-operations', why: 'Searching for beginnings, listing the words below one, and removing words.' },
    { lesson: 'trees-intro', why: 'Root node, parent node and child node, the parts every prefix tree is made of.' },
    { lesson: 'maps-and-sets-in-javascript', why: 'Set, the simpler choice when only whole words are looked up, and the traps of plain objects.' },
    { lesson: 'hashing-intro', why: 'Why hashing is fast for whole keys and blind to shared beginnings.' },
  ],
}
