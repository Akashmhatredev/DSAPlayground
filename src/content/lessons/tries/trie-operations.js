// Lesson 2 of "Tries". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'trie-operations',
  module: 'tries',
  title: 'Searching, prefixes and removing in a trie',
  summary:
    'In a trie, searching for a word needs its end-of-word marker, a prefix search only needs the path, listing the words below a prefix is a depth-first traversal, and removing a word prunes the nodes nothing else needs.',

  terms: [
    {
      term: 'prefix search',
      meaning: 'Asking which stored words start with given letters: whether there is any, or the list of all of them. In a prefix tree it only needs the path for those letters to exist.',
    },
  ],

  intro: [
    'The last lesson built a prefix tree and put words into it. This one asks it questions. Is this whole word stored? Does any word start with these letters? Which words start with them? And how do you take a word out again without damaging the words around it?',
    'Each answer is a short walk down the tree, one node per letter, followed in two cases by a little more work: listing what lies below, or tidying up on the way back.',
  ],

  why: [
    'Autocomplete is the clearest case. As you type, a program must find every stored word that starts with what you have typed so far, and it must do it for every key you press. Checking every word each time is far too slow for a large word list; walking down a few letters and listing what is below is fast.',
    'Removing matters too. Contacts are deleted, banned words are taken off a list, a game removes a word once it has been played. A careless removal can delete letters that other words still need, or leave behind a trail of nodes that no word uses.',
  ],

  analogy: [
    'Picture autocomplete on a phone again. You type c, a. The phone walks down two letters and shows the words below: car, card, care, cat. Whether ca itself is a word does not matter for that list; what matters is that the path c, a exists. That is the difference between asking about a whole word and asking about a beginning.',
    'Now you delete the contact named Card from your phone. Typing c, a, r must still suggest Car, so the letters c, a and r stay. Only the d, which no other name uses, can go. Removing a word means taking away its end mark, then clearing away the letters at the end of its path that nobody else is typing through.',
  ],

  beginner: [
    'Every question starts with the same walk: from the root node, follow the letters one by one. If a letter has no child, stop: nothing stored starts with those letters. If every letter is found, you are at the node for the last letter. What happens next depends on the question.',
    {
      type: 'list',
      items: [
        'Search for a whole word: the answer is that node’s end-of-word marker. The path for ca exists when card is stored, but ca is not a stored word unless its a node is marked.',
        '**Prefix search**: asking about the words that start with given letters. To ask whether there is any, you need nothing more: if the path exists, some stored word goes through it, because every node was made for some word.',
        'Listing every word that starts with the letters, as autocomplete does: from that node, visit every node below it in a depth-first traversal, spelling the letters as you go down. Each marked node you visit ends a word.',
      ],
    },
    'Here are car, card, care, cat and dog. Walking c, a reaches the a node. The listing then goes into r first: r is marked, so car is found. Below r it visits d (card) and e (care), then comes back up and goes into t (cat). The dog branch is never visited. If the children are visited in letter order, the words come out in alphabetical order, because a word always comes before the longer words that start with it.',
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

function walk(letters) {
  let node = root
  for (const char of letters) {
    if (node.children[char] === undefined) {
      return null
    }
    node = node.children[char]
  }
  return node
}

function search(word) {
  const node = walk(word)
  return node !== null && node.end
}

function hasPrefix(start) {
  return walk(start) !== null
}

function collect(node, spelled, found) {
  if (node.end) {
    found.push(spelled)
  }
  for (const char of Object.keys(node.children).sort()) {
    collect(node.children[char], spelled + char, found)
  }
}

function wordsStartingWith(start) {
  const node = walk(start)
  const found = []
  if (node !== null) {
    collect(node, start, found)
  }
  return found
}

for (const word of ['cat', 'car', 'dog', 'card', 'care']) {
  insert(word)
}
console.log(search('car'))
console.log(search('ca'))
console.log(hasPrefix('ca'))
console.log(wordsStartingWith('ca').join(' '))
`,
      },
      caption: 'Prints true, then false, then true, then car card care cat.',
    },
    '`walk` does the shared part and returns the node for the last letter, or null. `collect` is a recursive function: it records its own node if it is marked, then calls itself on each child with one more letter spelled. That is a pre-order traversal of the part of the tree below ca.',
    'Removing a word takes two jobs. First, walk to its last node and take away the end-of-word marker. Then tidy up: going back up the path, delete each node that is now useless, one that ends no word and has no children. Stop at the first node that is still needed. Removing card when car is stored deletes d and stops at r, which still ends car.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the phone',
      text: 'Typing a few letters and seeing suggestions is a prefix search followed by a listing. Deleting a contact is a removal: its last letters vanish only if no other name is typed through them.',
    },
  ],

  technical: [
    'The exact rules for removing. Walk the word and keep every node on the path in an array, the root node first, so that each node’s parent is the one before it. If a letter is missing, or the last node is not marked, the word is not stored and nothing changes. Otherwise unmark the last node. Then, for positions from the end of the word back to 1, look at the node: if it is marked or still has a child, stop; if not, delete it from its parent node’s children. This tidying is the pruning of nodes nobody needs.',
    {
      type: 'table',
      caption: 'Removing a word, with car and card stored',
      head: ['Remove', 'What changes'],
      rows: [
        ['card', 'd is unmarked, then deleted. r is marked, for car, so the tidying stops there.'],
        ['car', 'r is unmarked. r still has a child, d, so nothing is deleted.'],
        ['ca', 'a is not marked: ca was never stored. Nothing changes.'],
        ['cart', 'r has no child t. Nothing changes.'],
      ],
    },
    'What JavaScript does. `delete node.children[char]` removes a key from an object. `Object.keys(node.children)` builds the list of a node’s letters, in the order they were added, since letter keys are not number-like; that is why `collect` sorts them first. A Map for the children would keep the same order of adding.',
    'The cost. A search for a whole word, a prefix search for any word, and a removal each look at one node per letter of the word: O(m) for m letters, however many words are stored. Listing the words below a prefix costs the m steps of the walk plus one visit to every node below: the more words share that beginning, the longer the list takes, which is unavoidable because each of them must be written out.',
    'Edge cases. The empty prefix walks nowhere and lists every stored word. Removing a word that was never stored, or that is only a beginning, changes nothing. The recursion in `collect` goes as deep as the longest word, so it never comes close to a stack overflow. If the list is only for showing a few suggestions, stop the traversal as soon as enough words are found.',
    'A sorted array of words can give the same answers: binary search finds the first word not smaller than the beginning, and the matching words follow it. But every insert or removal shifts the array.',
  ],

  figures: [
    {
      figure: 'trie-collect',
      caption:
        'Listing the words that start with ca. The walk follows c and a; then every node below a is visited, children in letter order, and each marked node adds a word: car, card, care, cat. The dog branch is never visited.',
    },
  ],

  walkthrough: {
    intro: 'Removing words from a prefix tree holding car, card and cat, and reporting how many nodes each removal tidies away.',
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

function remove(word) {
  const path = [root]
  for (const char of word) {
    const next = path[path.length - 1].children[char]
    if (next === undefined) {
      return 'not stored'
    }
    path.push(next)
  }
  if (!path[word.length].end) {
    return 'not stored'
  }
  path[word.length].end = false
  let pruned = 0
  for (let i = word.length; i > 0; i--) {
    const node = path[i]
    if (node.end || Object.keys(node.children).length > 0) {
      break
    }
    delete path[i - 1].children[word[i - 1]]
    pruned = pruned + 1
  }
  return 'removed, ' + pruned + ' pruned'
}

insert('car')
insert('card')
insert('cat')
console.log(remove('card'))
console.log(remove('ca'))
console.log(remove('car'))
console.log(Object.keys(root.children.c.children.a.children).join(' '))
`,
    },
    steps: [
      { lines: [1, 5], text: 'makeNode makes an empty node, and the root node is one.' },
      { lines: [43, 45], text: 'Three words go in. c and a are shared; r, d and t hang below them.' },
      { lines: [7, 16], text: 'insert, as in the last lesson: make each missing letter, move down, and mark the last node.' },
      { lines: [46], text: 'Remove card, and print what happened.' },
      { lines: [18, 26], text: 'Walk the letters, keeping every node in path, the root node first. Each letter is found, so path holds root, c, a, r and d.' },
      { lines: [27, 29], text: 'path[4] is the d node, and it is marked, so card really is stored.' },
      { lines: [30, 31], text: 'Take away the marker. card is no longer stored. Nothing pruned yet.' },
      { lines: [32, 36], text: 'Going back up from i = 4: the d node is not marked and has no children, so it is not needed.' },
      { lines: [37, 38], text: 'Delete d from the children of its parent node, path[3], under the letter word[3], and count it.' },
      { lines: [32, 36], text: 'i = 3: the r node is marked, because car is stored. Stop.' },
      { lines: [40], text: 'It prints removed, 1 pruned.' },
      { lines: [47], text: 'Remove ca. The walk finds c and a, but a is not marked: it prints not stored.' },
      { lines: [48], text: 'Remove car. r is unmarked, and now it has no children either, so r is deleted too. a still has t, so the tidying stops. It prints removed, 1 pruned.' },
      { lines: [49], text: 'The a node has one child left: it prints t. cat is untouched.' },
    ],
    output: ['removed, 1 pruned', 'not stored', 'removed, 1 pruned', 't'],
  },

  complexity: {
    time: {
      summary: 'A search or a prefix search follows one node per letter: at most m steps for m letters, however many words are stored.',
      best: 'The first letter has no node: the walk stops after one look, whatever the length of the word.',
      average: 'The walk usually follows most or all of the letters before it answers: about m steps.',
      worst: 'The whole path exists, so all m letters are followed before the marker is read.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Each step is one lookup in a node’s children object, O(1) on average.',
        'There is at most one step per letter, and the number of stored words never enters the count.',
        'Removing also walks m letters and tidies at most m nodes: O(m). Listing adds one visit for every node below the prefix.',
      ],
    },
    space: {
      summary: 'A search only remembers the node it is on: a fixed amount, whatever the word.',
      growth: 'constant',
      why: [
        'walk keeps one variable, node, as it moves down.',
        'Removing keeps the path, m + 1 nodes, and listing keeps one call per level on the call stack, as deep as the longest word.',
      ],
    },
  },

  prosCons: {
    pros: [
      'A prefix search costs the length of the prefix, not the number of words stored.',
      'All the words with a given beginning sit below one node, ready to be listed.',
      'Visiting the children in letter order lists the words in alphabetical order.',
      'Removing a word tidies only its own unused letters, and never touches other words.',
    ],
    cons: [
      'Removing is fiddly: unmark, then delete going back up, and stop at the right node.',
      'Listing every word below a short prefix, such as one letter, can mean visiting much of the tree.',
      'Object keys come out in the order they were added, so sorted results need a sort at each node.',
    ],
  },

  mistakes: [
    {
      title: 'Using a search for a whole word to check a beginning',
      text: 'A search for ca returns false when only card and care are stored, because ca itself is not marked. To ask whether any word starts with ca, check only that the path exists: a prefix search ignores the marker on the last node.',
    },
    {
      title: 'Deleting the last node without checking',
      text: 'Removing car by simply deleting its r node also throws away everything below r, so card disappears with it. Unmark the node instead, and only delete nodes that end no word and have no children.',
      wrong: {
        javascript: `function removeCarelessly(word) {
  let node = root
  for (let i = 0; i < word.length - 1; i++) {
    node = node.children[word[i]]
  }
  delete node.children[word[word.length - 1]]
}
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

function remove(word) {
  const path = [root]
  for (const char of word) {
    const next = path[path.length - 1].children[char]
    if (next === undefined) {
      return
    }
    path.push(next)
  }
  path[word.length].end = false
  for (let i = word.length; i > 0; i--) {
    const node = path[i]
    if (node.end || Object.keys(node.children).length > 0) {
      return
    }
    delete path[i - 1].children[word[i - 1]]
  }
}

insert('car')
insert('card')
remove('car')
console.log(root.children.c.children.a.children.r.children.d.end)
`,
      },
    },
    {
      title: 'Forgetting to spell the word on the way down',
      text: 'When listing words, each call must pass on the letters so far plus its own letter. Passing only the child’s letter loses the beginning, and the list comes out as single letters instead of words.',
    },
  ],

  applications: [
    {
      title: 'Search suggestions',
      text: 'A search box that suggests completions does a prefix search on what has been typed, then lists a handful of the words below, stopping the traversal as soon as it has enough.',
    },
    {
      title: 'Contacts on a phone',
      text: 'Typing the first letters of a name narrows the contact list to the names that start with them. Deleting a contact removes its name without disturbing others that share its beginning.',
    },
    {
      title: 'Spell checking',
      text: 'A spell checker can look up a whole word with a search, and suggest corrections by walking the tree while allowing a letter or two to differ, giving up on any path that has already strayed too far.',
    },
  ],

  interview: [
    {
      id: 'trie-operations-difference',
      level: 'beginner',
      type: 'concept',
      question: 'In a trie, what is the difference between searching for a word and checking whether any word starts with some letters?',
      expects: 'Both walk the letters from the root and fail if a child is missing. A word search returns the last node’s end-of-word flag; a prefix check returns true once the path exists.',
      approach: 'Store card only, then ask both questions about car.',
      steps: [
        'Both walk one node per letter, from the root node.',
        'If a letter is missing, both answer false.',
        'A word search reads the flag on the last node.',
        'A prefix check answers true without reading the flag.',
      ],
      why: 'Nodes are only made by inserting words, so an existing path always leads on to at least one stored word, but it only is a stored word if it is marked.',
      alternatives: [],
      hints: ['With only card stored, is car a word? Does some word start with car?', 'Which part of the last node does each question need?'],
      followUps: ['After removals, can a path exist with no word below it? What keeps that from happening?'],
    },
    {
      id: 'trie-operations-autocomplete',
      level: 'intermediate',
      type: 'coding',
      question:
        'Given a trie, return every stored word that starts with a given prefix, in alphabetical order. Write it as `complete(root, start)`; the tests build the trie from a list of words first.',
      expects: 'Walk to the prefix node (empty list if missing), then a depth-first traversal that carries the spelled word, adds it when the node is marked, and visits children in sorted letter order. O(m + size of the subtree).',
      approach: 'Split it in two: find the node for the prefix, then collect everything under it.',
      steps: [
        'Walk the prefix letters; if one is missing, return an empty list.',
        'From that node, recurse: if the node is marked, add the word spelled so far.',
        'For each child letter in sorted order, recurse with the word plus that letter.',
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

function complete(root, start) {
  let node = root
  for (const char of start) {
    if (node.children[char] === undefined) {
      return []
    }
    node = node.children[char]
  }
  const found = []
  function visit(current, spelled) {
    if (current.end) {
      found.push(spelled)
    }
    for (const char of Object.keys(current.children).sort()) {
      visit(current.children[char], spelled + char)
    }
  }
  visit(node, start)
  return found
}

// Helper: build a trie of the words, then complete start.
function completeFrom(words, start) {
  const root = makeNode()
  for (const word of words) {
    insert(root, word)
  }
  return complete(root, start)
}

console.log(completeFrom(['tea', 'ten', 'to', 'tea', 'inn'], 'te'))
`,
      },
      why: 'Every word with the prefix is a marked node below the prefix node, and a pre-order traversal with sorted children meets them in alphabetical order.',
      complexity: { time: 'O(m + s) for s nodes below the prefix, plus sorting each node’s few letters.', space: 'O(depth) for the calls, plus the answer.' },
      alternatives: ['Keep children in an array of 26 places, which is already in letter order and needs no sort.', 'Store the words in a sorted array and use binary search to find where the prefix starts.'],
      hints: ['What are the two separate jobs?', 'How does each call know the word spelled so far?'],
      run: {
        kind: 'function',
        functionName: 'completeFrom',
        starter: {
          javascript: `function complete(root, start) {
  // Return every stored word that starts with start, in alphabetical order.
  return []
}

// Helpers: do not change these.
function makeNode() {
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

function completeFrom(words, start) {
  const root = makeNode()
  for (const word of words) {
    insert(root, word)
  }
  return complete(root, start)
}
`,
        },
        tests: [
          { args: [['tea', 'ten', 'to', 'tea', 'inn'], 'te'], returns: ['tea', 'ten'] },
          { args: [['tea', 'ten', 'to', 'tea', 'inn'], 'x'], returns: [] },
          { args: [['tea', 'ten', 'to', 'tea', 'inn'], ''], returns: ['inn', 'tea', 'ten', 'to'] },
          { args: [['car', 'card', 'care'], 'car'], returns: ['car', 'card', 'care'] },
          { args: [['b', 'a', 'ab'], 'a'], returns: ['a', 'ab'] },
          { args: [['tea'], 'teas'], returns: [] },
        ],
      },
      followUps: ['How would you return only the first 3 suggestions?', 'How would you rank suggestions by how often each word is used?'],
    },
    {
      id: 'trie-operations-remove',
      level: 'intermediate',
      type: 'scenario',
      question: 'How do you remove a word from a trie without breaking other words and without leaving unused nodes behind?',
      expects: 'Walk the word, keeping the path. If it is not stored, stop. Unmark the last node. Then go back up the path deleting each node that is unmarked and childless, stopping at the first that is marked or has another child.',
      approach: 'Think about the three cases: the word is inside a longer word, a longer word’s beginning is inside it, or it shares only part of its path.',
      steps: [
        'Walk the letters, saving each node in an array, the root node first.',
        'If a letter is missing or the last node is unmarked, the word is not stored: stop.',
        'Unmark the last node.',
        'From the last node upwards, delete a node from its parent’s children if it is unmarked and has no children; stop at the first node that is needed.',
      ],
      why: 'A node is needed exactly when it ends a word or leads to one, so deleting only the unneeded ones at the bottom of the path keeps every other word whole.',
      complexity: { time: 'O(m) for a word of m letters: one walk down, and at most m nodes tidied on the way back up.', space: 'O(m) for the saved path.' },
      alternatives: ['A recursive function that removes on the way back up, returning whether its node can be deleted.', 'Lazy removal: only unmark, and accept the unused nodes.'],
      hints: ['Which nodes might other words still use?', 'Why go back up the path, not down?'],
      followUps: ['What does removing car do when card is stored?', 'How would you count the words below each node and keep the counts right on removal?'],
    },
    {
      id: 'trie-operations-endings',
      level: 'advanced',
      type: 'complexity',
      question:
        'This builds a trie of every ending of a text of n letters (`abcd`, `bcd`, `cd`, `d`), so that afterwards any substring of the text can be found by walking down from the root node. How do the time to build it and the memory it takes grow with n, in the worst case?',
      snippet: {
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

function countNodes(node) {
  let total = 1
  for (const char of Object.keys(node.children)) {
    total = total + countNodes(node.children[char])
  }
  return total
}

const root = makeNode()
const text = 'abcd'
for (let i = 0; i < text.length; i++) {
  insert(root, text.slice(i))
}
console.log(countNodes(root))
`,
      },
      expects:
        'Quadratic time and, in the worst case, quadratic memory. The endings have n, n − 1, …, 1 letters, about n²/2 in all, and each letter is copied by `slice` and walked by insert. When no piece of the text repeats, as in `abcd`, every one of those letters makes a new node: 4 + 3 + 2 + 1 = 10 nodes plus the root node, so it prints 11. A strong answer also says what this buys: afterwards, checking whether a word of m letters appears in the text takes O(m), however long the text is.',
      approach: 'Add up the letters of all the endings, then ask how many of those letters can make a new node.',
      steps: [
        'The ending that starts at position i has n − i letters, so the endings have n, n − 1, …, 1 letters.',
        'Those add up to n(n + 1)/2 letters. `slice` copies each of them once and insert walks each of them once: quadratic time, whatever the text.',
        'Each letter walked makes at most one new node. When no piece of the text repeats, every letter makes one, so the trie holds about n²/2 nodes: quadratic memory.',
        'When the text repeats a lot, the endings share their paths. `aaaa` gives only 5 nodes, so memory can be as low as linear, but that is the best case, not the worst.',
        'Once built, a search for a word of m letters walks at most m nodes: O(m), with no n in it.',
      ],
      why: 'Every ending is inserted letter by letter, so the work is the total length of all the endings. Nodes are saved only where endings begin with the same letters, which a text with no repeats never allows.',
      complexity: {
        time: 'O(n²): the endings hold n(n + 1)/2 letters in all, and each is copied and walked once.',
        space: 'O(n²) nodes in the worst case, when no piece of the text repeats; as few as n + 1 for a text of one repeated letter.',
      },
      answer: { time: 'quadratic', space: 'quadratic' },
      alternatives: ['If you only ever search for words of at most L letters, insert only the first L letters of each ending: O(n × L) time and memory.'],
      hints: [
        'How many letters do all the endings hold together?',
        'How many new nodes can one ending make, and when does it make them all?',
        'n + (n − 1) + … + 1 = n(n + 1)/2.',
      ],
      followUps: ['How many nodes does the text aaaa give, and why?', 'Once it is built, how long does it take to check whether a word appears in the text?'],
    },
  ],

  exercises: [
    {
      id: 'trie-operations-count-prefix',
      title: 'How many start with it?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countWithPrefix',
      prompt: [
        'Write a function `countWithPrefix(words, start)` that builds a prefix tree from `words` and returns how many different stored words start with the letters `start`. A word counts as starting with itself.',
      ],
      examples: [
        { input: "countWithPrefix(['car', 'card', 'care', 'cat', 'dog'], 'ca')", output: '4' },
        { input: "countWithPrefix(['to', 'to', 'top'], 'to')", output: '2', note: 'to is stored once, however many times it is inserted.' },
      ],
      constraints: ['There are 0 to 20 words of 1 to 8 lower-case letters.', '`start` has 0 to 8 lower-case letters; the empty start matches every word.'],
      starter: {
        javascript: `function countWithPrefix(words, start) {
  // Your code here
  return 0
}
`,
      },
      tests: [
        { args: [['car', 'card', 'care', 'cat', 'dog'], 'ca'], returns: 4 },
        { args: [['car', 'card', 'care', 'cat', 'dog'], 'card'], returns: 1 },
        { args: [['car', 'card', 'care', 'cat', 'dog'], 'x'], returns: 0 },
        { args: [['car', 'card', 'care', 'cat', 'dog'], ''], returns: 5 },
        { args: [['to', 'to', 'top'], 'to'], returns: 2 },
        { args: [[], 'a'], returns: 0 },
      ],
      hints: [
        'Insert every word, then walk the letters of start. If one is missing, the answer is 0.',
        'Every stored word that starts with start ends at a marked node below the node you reached, or at that node itself.',
        'Count the marked nodes with a recursive function: 1 if this node is marked, plus the counts of all its children.',
      ],
      solutions: [
        {
          title: 'Walk to the prefix, count the markers below',
          code: {
            javascript: `function countWithPrefix(words, start) {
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
  let node = root
  for (const char of start) {
    if (node.children[char] === undefined) {
      return 0
    }
    node = node.children[char]
  }
  return countMarked(node)
}

function countMarked(node) {
  let total = 0
  if (node.end) {
    total = 1
  }
  for (const char of Object.keys(node.children)) {
    total = total + countMarked(node.children[char])
  }
  return total
}
`,
          },
          explanation: 'Each stored word is one marked node, and the words that start with start are exactly the marked nodes from the prefix node down. A word inserted twice marks the same node, so it counts once.',
          complexity: { time: 'O(total letters) to build, then O(m + size of the subtree).', space: 'O(total letters) for the tree.' },
        },
        {
          title: 'A set of words, checked one by one',
          code: {
            javascript: `function countWithPrefix(words, start) {
  let count = 0
  for (const word of new Set(words)) {
    if (word.startsWith(start)) {
      count = count + 1
    }
  }
  return count
}
`,
          },
          explanation: 'A hash set drops the repeated words, then `startsWith` checks whether each word begins with the given letters. Simple, but every question checks every word.',
          complexity: { time: 'O(n × m) for each question.', space: 'O(n) for the set.' },
        },
      ],
    },
    {
      id: 'trie-operations-suggest',
      title: 'Autocomplete suggestions',
      level: 'advanced',
      kind: 'function',
      functionName: 'suggest',
      prompt: [
        'Write a function `suggest(words, start, limit)` that returns at most `limit` stored words that start with `start`, in alphabetical order, each once.',
        'Build a prefix tree, walk to the node for `start`, then visit the nodes below it in a pre-order traversal with the children in letter order. Stop as soon as you have `limit` words.',
      ],
      examples: [
        { input: "suggest(['car', 'card', 'care', 'cat', 'dog'], 'ca', 3)", output: "['car', 'card', 'care']" },
        { input: "suggest(['car', 'dog'], 'z', 3)", output: '[]' },
      ],
      constraints: ['There are 0 to 20 words of 1 to 8 lower-case letters.', '`start` has 0 to 8 lower-case letters.', '`limit` is a whole number from 1 to 20.'],
      starter: {
        javascript: `function suggest(words, start, limit) {
  // Your code here
  return words.slice(0, limit)
}
`,
      },
      tests: [
        { args: [['car', 'card', 'care', 'cat', 'dog'], 'ca', 3], returns: ['car', 'card', 'care'] },
        { args: [['car', 'card', 'care', 'cat', 'dog'], 'ca', 10], returns: ['car', 'card', 'care', 'cat'] },
        { args: [['car', 'card', 'care', 'cat', 'dog'], 'd', 2], returns: ['dog'] },
        { args: [['car', 'dog'], 'z', 3], returns: [] },
        { args: [['b', 'a', 'ab', 'aa'], '', 3], returns: ['a', 'aa', 'ab'] },
        { args: [['to', 'to'], 'to', 5], returns: ['to'] },
      ],
      hints: [
        'If a letter of start is missing, there are no suggestions.',
        'A recursive visit(node, spelled) adds spelled when node is marked, then visits the children in sorted letter order.',
        'Check found.length against limit before adding a word and before visiting each child.',
      ],
      solutions: [
        {
          title: 'A prefix tree and a pre-order traversal that stops early',
          code: {
            javascript: `function suggest(words, start, limit) {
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
  let node = root
  for (const char of start) {
    if (node.children[char] === undefined) {
      return []
    }
    node = node.children[char]
  }
  const found = []
  function visit(current, spelled) {
    if (found.length === limit) {
      return
    }
    if (current.end) {
      found.push(spelled)
    }
    for (const char of Object.keys(current.children).sort()) {
      visit(current.children[char], spelled + char)
    }
  }
  visit(node, start)
  return found
}
`,
          },
          explanation: 'A pre-order traversal with the children in letter order meets the words in alphabetical order. Every call first checks whether enough words have been found, so the traversal stops early.',
          complexity: { time: 'O(total letters) to build; then O(m) plus the nodes visited before the limit is reached.', space: 'O(total letters) for the tree.' },
        },
        {
          title: 'Filter, sort and cut',
          code: {
            javascript: `function suggest(words, start, limit) {
  const matching = []
  for (const word of new Set(words)) {
    if (word.startsWith(start)) {
      matching.push(word)
    }
  }
  return matching.sort().slice(0, limit)
}
`,
          },
          explanation: 'Keep each different word that starts with the letters, sort them with `sort()`, and keep the first `limit`. Easy to write, but every request checks every word.',
          complexity: { time: 'O(n × m + k log k) for k matches.', space: 'O(n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'trie-ops',
    input: {
      commands: [
        { command: 'insert', args: ['car'] },
        { command: 'insert', args: ['card'] },
        { command: 'remove', args: ['card'] },
        { command: 'search', args: ['card'] },
        { command: 'search', args: ['car'] },
      ],
    },
    intro: 'car and card go in, then card is removed. Watch the end-of-word marker come off d, d being pruned, and the tidying stop at r, which still ends car.',
  },

  experiment: {
    visualizer: 'trie-ops',
    intro: 'Type your own commands: insert, search, prefix or remove, each with a word. prefix is a prefix search: it asks whether any stored word starts with the letters.',
    tasks: [
      'Insert card only. Predict what search car and prefix car print, then check.',
      'Run the preset “Removing a shared word”. Predict which nodes remove car deletes, and what prefix ca prints afterwards.',
      'Insert car and card, then remove car. Predict how many nodes are deleted, then check.',
      'Remove a word that was never inserted, such as dog, from a tree holding cat. Predict how many steps it takes before nothing changes.',
    ],
  },

  quiz: [
    {
      id: 'trie-operations-quiz-two',
      type: 'choice',
      question: 'Only card and care are stored. What do a search for the word ca and a prefix search for ca return?',
      options: [
        { text: 'false, then true.', correct: true, why: 'The path c, a exists, so some word starts with ca, but the a node is not marked, so ca is not a stored word.' },
        { text: 'true, then true.', why: 'A search for a whole word reads the end-of-word marker, and a is not marked.' },
        { text: 'false, then false.', why: 'A prefix search only needs the path, and c, a is there on the way to card.' },
        { text: 'true, then false.', why: 'If ca were stored, every word starting with ca would include it, so the prefix search could not be false.' },
      ],
    },
    {
      id: 'trie-operations-quiz-walk',
      type: 'output',
      question: 'What does this program print?',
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

function walk(letters) {
  let node = root
  for (const char of letters) {
    if (node.children[char] === undefined) {
      return null
    }
    node = node.children[char]
  }
  return node
}

insert('tea')
insert('ten')
insert('to')
const node = walk('te')
console.log(node !== null)
console.log(node.end)
console.log(Object.keys(node.children).join(' '))
console.log(walk('tx'))
`,
      },
      answer: ['true', 'false', 'a n', 'null'],
      why: 'The path t, e exists, so walk returns the e node. te was never inserted, so it is not marked. Its children are a and n, in the order tea and ten added them. There is no x under t, so the last walk returns null.',
    },
    {
      id: 'trie-operations-quiz-spell',
      type: 'bug',
      question: 'This should list an, and, ant. It prints n d t. Which line is wrong?',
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

function collect(node, spelled, found) {
  if (node.end) {
    found.push(spelled)
  }
  for (const char of Object.keys(node.children).sort()) {
    collect(node.children[char], char, found)
  }
}

insert('an')
insert('ant')
insert('and')
const found = []
collect(root.children.a, 'a', found)
console.log(found.join(' '))
`,
      },
      line: 23,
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

function collect(node, spelled, found) {
  if (node.end) {
    found.push(spelled)
  }
  for (const char of Object.keys(node.children).sort()) {
    collect(node.children[char], spelled + char, found)
  }
}

insert('an')
insert('ant')
insert('and')
const found = []
collect(root.children.a, 'a', found)
console.log(found.join(' '))
`,
      },
      fixedPrints: ['an and ant'],
      why: 'Each call must spell the whole word so far. Passing only char throws away the letters above, so every word comes out as its last letter.',
    },
    {
      id: 'trie-operations-quiz-prefix',
      type: 'blank',
      question: 'Fill in the gap so that hasPrefix is a prefix search, and the program prints true, true, false.',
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

function hasPrefix(start) {
  let node = root
  for (const char of start) {
    if (node.children[char] === undefined) {
      return false
    }
    node = node.children[char]
  }
  return ___
}

insert('card')
console.log(hasPrefix('ca'))
console.log(hasPrefix('card'))
console.log(hasPrefix('cat'))
`,
      },
      answers: ['true', 'node !== null'],
      prints: ['true', 'true', 'false'],
      why: 'Reaching the end of the loop means every letter was found, and that is all a prefix search needs. Returning node.end would make it a search for the whole word, so ca would be false.',
    },
    {
      id: 'trie-operations-quiz-remove',
      type: 'order',
      question: 'Put the steps of removing a word from a prefix tree in order.',
      steps: [
        'Walk the letters of the word, keeping each node on the path.',
        'Check that the last node is marked as the end of a word.',
        'Take away the end-of-word marker.',
        'Going back up the path, delete each node that ends no word and has no children.',
        'Stop at the first node that is still needed.',
      ],
      why: 'You must reach the word and be sure it is stored before changing anything, and a node only becomes deletable once the marker below it is gone.',
    },
    {
      id: 'trie-operations-quiz-prune',
      type: 'choice',
      question: 'car, card and cat are stored. You remove card. Which nodes are deleted?',
      options: [
        { text: 'Only d.', correct: true, why: 'd ends no other word and has no children, so it goes. r still ends car, so the tidying stops there.' },
        { text: 'd and r.', why: 'r is still marked, because car is stored. It must stay.' },
        { text: 'None: only the marker on d is taken away.', why: 'That leaves a useless node behind. Removal also deletes nodes nobody needs, and d is one.' },
        { text: 'c, a, r and d.', why: 'c, a and r are on the paths of car and cat, which are still stored.' },
      ],
    },
  ],

  takeaways: [
    'Every question starts by walking the letters from the root node; a missing letter means no stored word starts that way.',
    'A search for a whole word reads the end-of-word marker of the last node; a prefix search only needs the path.',
    'Listing the words below a prefix is a depth-first traversal that spells the word on the way down; children in letter order give alphabetical order.',
    'Removing a word unmarks its last node, then deletes nodes going back up until one still ends a word or has children.',
    'Each of these costs one step per letter, O(m), however many words are stored; listing adds a visit for each node below.',
  ],

  related: [
    { lesson: 'tries-intro', why: 'The prefix tree, its nodes and the end-of-word marker.' },
    { lesson: 'tree-traversals-depth-first', why: 'Pre-order, the traversal that lists the words below a prefix.' },
    { lesson: 'binary-search-variations', why: 'Finding where words with a given beginning start in a sorted array.' },
    { lesson: 'n-queens', why: 'Pruning, which removing a word does to the nodes nobody needs.' },
  ],
}
