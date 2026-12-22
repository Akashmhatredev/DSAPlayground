// Interview questions that draw on more than one topic.
//
// The questions in the lessons each belong to one lesson. These belong to no
// single lesson: each names the topics it draws on (`topics`, two or more
// module ids, in teaching order), and the interview bank lists it under every
// one of them. The format is a lesson's interview question (see
// src/content/schema.js), with `topics` added and an id that starts with
// "cross-". The rules are checked by validateCrossTopic in
// src/content/validate.js, and the code is run by tests/unit/cross-topic.test.js.
//
// This file is pure data: it imports nothing.
export default [
  // ------------------------------------------------------------ beginner ---
  {
    id: 'cross-shared-numbers-cost',
    topics: ['arrays', 'searching', 'hashing'],
    level: 'beginner',
    type: 'complexity',
    question:
      'This function counts how many numbers in the array `a` also appear in the array `b`. Both arrays hold n numbers. How does its time grow as n grows, and how much extra memory does it use?',
    snippet: {
      javascript: `function countShared(a, b) {
  let count = 0
  for (const number of a) {
    if (b.includes(number)) {
      count++
    }
  }
  return count
}

console.log(countShared([4, 8, 1, 9], [9, 2, 4, 7]))
`,
    },
    expects:
      'O(n²) time in the worst case and O(1) extra memory. The loop runs n times, and `includes` is a linear search that may look at all n numbers of `b` each time. A strong answer spots the loop hidden inside `includes`, and offers a Set to bring the time down to O(n) at the cost of O(n) memory.',
    approach:
      'Look for every loop, including the ones hidden inside a method. Then ask how many steps `b.includes(number)` takes when the number is not in `b`.',
    steps: [
      'The `for` loop runs once for each of the n numbers in `a`.',
      '`b.includes(number)` is a linear search: it looks at the numbers of `b` one by one. When the number is missing, it looks at all n of them.',
      'In the worst case no number is shared, so that is n looks for each of n numbers: n × n steps, which is O(n²).',
      'The only extra memory is `count` and the loop variable, however long the arrays are: O(1).',
    ],
    why: 'A method is not one step just because it is one word. `includes` hides a loop over `b`, so the code is really a nested loop, and a nested loop over two arrays of n items does about n² steps.',
    complexity: {
      time: 'O(n²) in the worst case: n searches of up to n numbers each.',
      space: 'O(1): one counter, whatever the size of the arrays.',
    },
    answer: { time: 'quadratic', space: 'constant' },
    alternatives: [
      'Put the numbers of `b` in a Set first, then use `has` in the loop: O(n) time on average, but O(n) extra memory for the Set.',
      'Sort `b`, then use binary search for each number of `a`: O(n log n) time, and no hash table.',
    ],
    hints: [
      'How many times does the `for` loop run?',
      'What does `includes` have to do before it can answer false?',
      'It is a nested loop in disguise. What does that make the time, and does anything grow in memory?',
    ],
    followUps: [
      'How would you make it faster, and what would that cost in memory?',
      'If `a` held n numbers and `b` held m, how would you write the time?',
      'A number that appears twice in `a` is counted twice. How would you count each shared number only once?',
    ],
  },
  {
    id: 'cross-most-frequent',
    topics: ['sorting', 'hashing'],
    level: 'beginner',
    type: 'coding',
    question:
      'Write `mostFrequent(numbers)`, which returns the number that appears most often in an array. If several numbers appear equally often, return the smallest of them. The array always holds at least one number. Sorting first would work: can you do it without sorting?',
    expects:
      'A frequency count in a Map, then one pass over the counts keeping the best number so far: a higher count wins, and on an equal count the smaller number wins. O(n) time on average and O(k) memory for k different numbers. A strong answer compares this with sorting first.',
    approach:
      '"Most often" is about counts, so count first. Then choose, and decide what a tie does before you write the comparison.',
    steps: [
      'Count every number with a Map: each number is a key, and its value is how many times it appears.',
      'Start with the first number as the best, with a best count of 0.',
      'Go through the keys of the Map. A number becomes the best if its count is higher, or if its count is equal and the number is smaller.',
      'Return the best number.',
    ],
    code: {
      javascript: `function mostFrequent(numbers) {
  const counts = new Map()
  for (const number of numbers) {
    counts.set(number, (counts.get(number) || 0) + 1)
  }
  let best = numbers[0]
  let bestCount = 0
  for (const number of counts.keys()) {
    const count = counts.get(number)
    if (count > bestCount || (count === bestCount && number < best)) {
      best = number
      bestCount = count
    }
  }
  return best
}

console.log(mostFrequent([3, 1, 3, 2, 1]))
console.log(mostFrequent([5, 7, 7, 5, 5]))
`,
    },
    why: 'The Map turns "how many times have I seen this number?" into one look-up, so counting is one pass. The tie rule sits in the same comparison, so the answer never depends on the order in which the Map gives back its keys.',
    complexity: {
      time: 'O(n) on average: one pass to count, and one pass over at most n different numbers.',
      space: 'O(k) for the Map, where k is the number of different numbers.',
    },
    alternatives: [
      'Sort a copy, then walk it counting runs of equal numbers: O(n log n) time. Equal numbers sit side by side and the smallest run comes first, so replace the best only when a run is strictly longer.',
      'If the numbers are small whole numbers, count them in an array indexed by the number, as counting sort does.',
    ],
    hints: [
      'What do you need to know about every number before you can choose?',
      'Count with a Map, then go through the Map once.',
      'In the second pass, a number wins if its count is bigger, or if the counts are equal and the number is smaller.',
    ],
    followUps: [
      'How would you return the k numbers that appear most often?',
      'What changes if the numbers arrive one at a time and you must give the answer after each one?',
    ],
    run: {
      kind: 'function',
      functionName: 'mostFrequent',
      starter: {
        javascript: `function mostFrequent(numbers) {
  // Return the number that appears most often (on a tie, the smallest of them)
  return numbers[0]
}
`,
      },
      tests: [
        { args: [[3, 1, 3, 2, 1]], returns: 1 },
        { args: [[4]], returns: 4 },
        { args: [[5, 7, 7, 5, 5]], returns: 5 },
        { args: [[-2, -2, 6, 6, 0]], returns: -2 },
        { args: [[9, 8, 7]], returns: 7 },
      ],
    },
  },
  {
    id: 'cross-linked-list-queue',
    topics: ['linked-lists', 'stacks-and-queues'],
    level: 'beginner',
    type: 'coding',
    question:
      "Build a queue out of linked nodes, so that enqueue and dequeue each take one step. Write `enqueue(queue, value)` and `dequeue(queue)`. A queue is an object `{ head: null, tail: null }`, and a node is an object `{ value: value, next: null }`. `dequeue` returns the value that leaves, or `'empty'` if the queue is empty. The tests call `runQueue(actions)`, which is written for you.",
    expects:
      'Pointers to both the head node and the tail node. Enqueue links a new node after the tail and moves the tail on; dequeue takes the value of the head node and moves the head on. Both are O(1). A strong answer handles the empty queue at both ends: the first enqueue sets the head as well as the tail, and the dequeue that empties the queue clears the tail as well as the head.',
    approach:
      'Decide which end of the list is the front. In a singly linked list, removing the head node is one step, but removing the tail node is not, because you cannot step back. So values leave from the head and join at the tail.',
    steps: [
      'Enqueue: make a node holding the value, with `next` set to null.',
      'If the queue is empty (`tail` is null), the new node becomes the head node. Otherwise the old tail’s `next` points to it.',
      'Either way, the new node becomes the tail.',
      "Dequeue: if `head` is null, return `'empty'`.",
      'Otherwise keep the value of the head node and move `head` on to `head.next`. If that leaves `head` null, set `tail` to null too. Return the kept value.',
    ],
    code: {
      javascript: `function enqueue(queue, value) {
  const node = { value: value, next: null }
  if (queue.tail === null) {
    queue.head = node
  } else {
    queue.tail.next = node
  }
  queue.tail = node
}

function dequeue(queue) {
  if (queue.head === null) {
    return 'empty'
  }
  const value = queue.head.value
  queue.head = queue.head.next
  if (queue.head === null) {
    queue.tail = null
  }
  return value
}

// Helper: do not change this.
function runQueue(actions) {
  const queue = { head: null, tail: null }
  const results = []
  for (const action of actions) {
    if (action[0] === 'enqueue') {
      enqueue(queue, action[1])
    } else {
      results.push(dequeue(queue))
    }
  }
  return results
}

console.log(runQueue([['enqueue', 1], ['enqueue', 2], ['dequeue'], ['enqueue', 3], ['dequeue'], ['dequeue'], ['dequeue']]).join(' '))
`,
    },
    why: 'A singly linked list can lose its head node in one step, and gain a node after its tail in one step as long as you keep a pointer to the tail. Those are exactly the two things a queue does, so neither ever walks the list. An array’s `shift()`, by contrast, moves every other element along.',
    complexity: {
      time: 'O(1) for each enqueue and each dequeue.',
      space: 'O(n) for n values waiting: one node each.',
    },
    alternatives: [
      'An array with a `front` index that moves forward instead of `shift()`: O(1) each too, but the places before `front` are never reused unless you tidy them away.',
      'A circular queue in an array of fixed size: O(1) each and no new node for every value, but it has a capacity.',
    ],
    hints: [
      'Which end of a singly linked list can you remove a node from in one step?',
      'Keep a pointer to the tail node as well as to the head node.',
      'Watch the empty queue: the first enqueue must set the head too, and the dequeue that empties the queue must clear the tail too.',
    ],
    followUps: [
      'What goes wrong if `dequeue` forgets to set `tail` to null when the queue becomes empty?',
      'How would you add `peek`, and a size that takes one step?',
      'How would you build a stack out of linked nodes instead?',
    ],
    run: {
      kind: 'function',
      functionName: 'runQueue',
      starter: {
        javascript: `function enqueue(queue, value) {
  // Add a node holding value at the tail of the queue
}

function dequeue(queue) {
  // Remove the head node and return its value, or 'empty' if the queue is empty
  return 'empty'
}

// Helper: do not change this.
function runQueue(actions) {
  const queue = { head: null, tail: null }
  const results = []
  for (const action of actions) {
    if (action[0] === 'enqueue') {
      enqueue(queue, action[1])
    } else {
      results.push(dequeue(queue))
    }
  }
  return results
}
`,
      },
      tests: [
        { args: [[['enqueue', 1], ['enqueue', 2], ['dequeue'], ['dequeue']]], returns: [1, 2] },
        { args: [[['dequeue']]], returns: ['empty'] },
        { args: [[['enqueue', 1], ['dequeue'], ['dequeue'], ['enqueue', 2], ['dequeue']]], returns: [1, 'empty', 2] },
        {
          args: [[['enqueue', 5], ['enqueue', 6], ['enqueue', 7], ['dequeue'], ['enqueue', 8], ['dequeue'], ['dequeue'], ['dequeue']]],
          returns: [5, 6, 7, 8],
        },
        { args: [[['enqueue', 'a'], ['dequeue'], ['enqueue', 'b'], ['enqueue', 'c'], ['dequeue']]], returns: ['a', 'b'] },
      ],
    },
  },
  {
    id: 'cross-pair-sum-choice',
    topics: ['sorting', 'hashing', 'two-pointers'],
    level: 'beginner',
    type: 'scenario',
    question:
      'You must find out whether any two numbers in an array add up to a target. Describe two ways that are faster than checking every pair: one with a Set, and one that sorts first and uses two pointers. When would you choose each?',
    expects:
      'The Set way goes through once, asking for each number whether its partner (the target minus the number) has gone by already: O(n) time on average and O(n) memory. The sorting way sorts, then moves a left pointer up when the sum is too small and a right pointer down when it is too big: O(n log n) time and no hash table. A strong answer chooses the Set for speed on an unsorted array, and two pointers when the array is already sorted (then it is O(n) time and O(1) memory) or when memory is tight.',
    approach:
      'Start from brute force, which checks every pair in O(n²). Ask what its inner loop is looking for. Then think of two ways to find that faster: look it up in a hash set, or give the numbers an order and walk it.',
    steps: [
      'Brute force checks every pair: O(n²) time. Its inner loop searches for one number, the target minus the current one.',
      'With a Set: go through the array once. For each number, if the Set has the target minus the number, the answer is yes; otherwise add the number to the Set. O(n) time on average, O(n) memory.',
      'With sorting: sort the array, put one pointer at each end, and add the two numbers. Too small: move the left pointer right. Too big: move the right pointer left. Equal: yes. If the pointers meet, the answer is no.',
      'The sort costs O(n log n) and the walk O(n). Apart from the sort, the walk needs only the two pointers.',
      'Choose the Set when the array is not sorted and speed matters most. Choose two pointers when the array is already sorted, or when memory is tight and you may change the order.',
    ],
    why: 'Both ways replace the inner search of brute force. A Set answers "has my partner gone by?" in one step on average. Sorting gives the numbers an order: if the smallest and the largest add up to too little, the smallest cannot be part of any pair, so each step of the walk throws one number away for good.',
    complexity: {
      time: 'O(n) on average with the Set. With two pointers, O(n log n) for the sort plus O(n) for the walk.',
      space: 'O(n) for the Set. O(1) for the two pointers, plus whatever the sort itself uses.',
    },
    alternatives: [
      'Brute force, every pair: O(n²) time and O(1) memory. Fine for a handful of numbers.',
      'Sort, then use binary search to look for each number’s partner: O(n log n), but more work than the walk with two pointers.',
    ],
    hints: [
      'In brute force, what is the inner loop looking for?',
      'Could you remember the numbers you have passed, so that this look takes one step?',
      'If the array were sorted, and the smallest plus the largest is too small, which number can never be part of the answer?',
    ],
    followUps: [
      'How would each way change if you had to return the positions of the two numbers in the original array?',
      'The target is 10 and the array holds one 5. Does either way wrongly pair the 5 with itself?',
      'How would you find three numbers that add up to the target?',
    ],
  },

  // -------------------------------------------------------- intermediate ---
  {
    id: 'cross-group-anagrams',
    topics: ['strings', 'sorting', 'hashing'],
    level: 'intermediate',
    type: 'coding',
    question:
      'Write `groupAnagrams(words)`, which puts the words that are anagrams of each other into groups and returns an array of the groups, each group an array of words. The groups and the words inside them may come in any order: the tests call `sortedGroups(words)`, which puts your answer in one fixed order before comparing.',
    expects:
      'Give every word a key that all its anagrams share: its letters, sorted. eat, tea and ate all become aet. A Map from that key to a list of words then collects the groups in one pass. O(n × k log k) time for n words of up to k letters, and O(n × k) memory. A strong answer mentions a frequency count of the letters as a key that needs no sort.',
    approach:
      'Two words are anagrams exactly when sorting their letters gives the same string. So turn each word into that string, and use it as the key of a Map.',
    steps: [
      "For each word, sort its letters: `word.split('').sort().join('')`.",
      'Use that string as a key in a Map. If the key is new, give it an empty list.',
      'Push the word onto the list of its key.',
      'Return the lists as an array: `Array.from(groups.values())`.',
    ],
    code: {
      javascript: `function groupAnagrams(words) {
  const groups = new Map()
  for (const word of words) {
    const key = word.split('').sort().join('')
    if (!groups.has(key)) {
      groups.set(key, [])
    }
    groups.get(key).push(word)
  }
  return Array.from(groups.values())
}

// Helpers: do not change these.
function sortedGroups(words) {
  const groups = groupAnagrams(words)
  for (const group of groups) {
    group.sort()
  }
  groups.sort(byFirstWord)
  return groups
}

function byFirstWord(a, b) {
  if (a[0] < b[0]) {
    return -1
  }
  if (a[0] > b[0]) {
    return 1
  }
  return 0
}

console.log(sortedGroups(['eat', 'tea', 'tan', 'ate', 'nat', 'bat']).join(' | '))
`,
    },
    why: 'Sorting the letters throws away their order and keeps exactly which letters there are and how many of each, which is all that anagrams share. Words with equal keys meet in the same Map entry, so each word needs one sort and one look-up, and no word is ever compared with another.',
    complexity: {
      time: 'O(n × k log k) for n words of up to k letters: one sort of each word, and one Map look-up each on average.',
      space: 'O(n × k) for the keys and the lists of words.',
    },
    alternatives: [
      'Use a frequency count of the letters as the key: 26 counts joined into one string. Building it is O(k) for each word instead of O(k log k).',
      'Compare every word with every other using an anagram check: O(n² × k), far slower when there are many words.',
    ],
    hints: [
      'What do eat, tea and ate have in common that tan does not?',
      'Sort the letters of each word. Anagrams give the same string.',
      'Use the sorted letters as the key of a Map whose values are lists of words.',
    ],
    followUps: [
      'Why might a count of the letters make a better key than the sorted letters for very long words?',
      'How would you return only the groups that hold more than one word?',
    ],
    run: {
      kind: 'function',
      functionName: 'sortedGroups',
      starter: {
        javascript: `function groupAnagrams(words) {
  // Return an array of groups: each group is an array of words that are anagrams of each other
  return []
}

// Helpers: do not change these.
function sortedGroups(words) {
  const groups = groupAnagrams(words)
  for (const group of groups) {
    group.sort()
  }
  groups.sort(byFirstWord)
  return groups
}

function byFirstWord(a, b) {
  if (a[0] < b[0]) {
    return -1
  }
  if (a[0] > b[0]) {
    return 1
  }
  return 0
}
`,
      },
      tests: [
        { args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], returns: [['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']] },
        { args: [[]], returns: [] },
        { args: [['a']], returns: [['a']] },
        { args: [['ab', 'ba', 'ab', 'abc']], returns: [['ab', 'ab', 'ba'], ['abc']] },
        { args: [['', '']], returns: [['', '']] },
        { args: [['stop', 'pots', 'tops', 'spot', 'opts']], returns: [['opts', 'pots', 'spot', 'stop', 'tops']] },
      ],
    },
  },
  {
    id: 'cross-anagram-windows',
    topics: ['hashing', 'sliding-window'],
    level: 'intermediate',
    type: 'coding',
    question:
      "Write `anagramStarts(text, word)`, which returns, in order, every position in `text` where a stretch that is an anagram of `word` begins. For example, `anagramStarts('cbaebabacd', 'abc')` is `[0, 6]`, for the stretches cba and bac. Both strings are small letters, and `word` has at least one letter.",
    expects:
      'A fixed-size window as long as `word`, slid along `text`, with a Map of letter counts for the window compared with a Map of counts for `word`. Each slide adds one letter and removes one, so the scan is O(n) for a text of n small letters. A strong answer explains why rebuilding the counts for every window is wasted work.',
    approach:
      'Every stretch you check has the same length as the word, and two stretches are anagrams exactly when their letter counts are equal. So keep the counts of one window, and change them as it slides.',
    steps: [
      'Count the letters of `word` in a Map, `need`.',
      'Slide a window of `word.length` letters along `text`, keeping a Map `have` of the letters inside it.',
      'Each step adds the letter entering on the right, and removes the one leaving on the left, deleting a letter whose count falls to 0.',
      'Once the window is full, compare `have` with `need`. If they hold the same counts, record where the window starts.',
    ],
    code: {
      javascript: `function anagramStarts(text, word) {
  const need = countLetters(word)
  const have = new Map()
  const starts = []
  for (let right = 0; right < text.length; right++) {
    const added = text[right]
    have.set(added, (have.get(added) || 0) + 1)
    const left = right - word.length
    if (left >= 0) {
      const removed = text[left]
      have.set(removed, have.get(removed) - 1)
      if (have.get(removed) === 0) {
        have.delete(removed)
      }
    }
    if (right >= word.length - 1 && sameCounts(have, need)) {
      starts.push(right - word.length + 1)
    }
  }
  return starts
}

function countLetters(word) {
  const counts = new Map()
  for (const letter of word) {
    counts.set(letter, (counts.get(letter) || 0) + 1)
  }
  return counts
}

function sameCounts(a, b) {
  if (a.size !== b.size) {
    return false
  }
  for (const letter of b.keys()) {
    if (a.get(letter) !== b.get(letter)) {
      return false
    }
  }
  return true
}

console.log(anagramStarts('cbaebabacd', 'abc'))
`,
    },
    why: 'Moving the window one place changes only two counts: one letter comes in and one goes out. So the counts never need rebuilding from scratch, and comparing two Maps of at most 26 letters takes a fixed number of steps.',
    complexity: {
      time: 'O(n × a) for a text of n letters, where a is the number of different letters in the word. With small letters a is at most 26, so it is O(n).',
      space: 'O(a) for the two Maps.',
    },
    alternatives: [
      'Sort the letters of every stretch and compare them with the sorted word: O(n × k log k) for a word of k letters.',
      'Keep a count of how many letters have exactly the right count, changing it as letters enter and leave, so each step is O(1) whatever the alphabet.',
    ],
    hints: [
      'Every stretch you check is as long as the word. Which technique fits a stretch of fixed length?',
      'When the window moves one place, which two letter counts change?',
      'Keep a Map of counts for the window, delete a letter when its count reaches 0, and compare it with the Map of the word.',
    ],
    followUps: [
      'How would you make each step O(1) even if the text could use thousands of different characters?',
      'How would you find the shortest stretch that holds every letter of the word, with other letters allowed in between?',
    ],
    run: {
      kind: 'function',
      functionName: 'anagramStarts',
      starter: {
        javascript: `function anagramStarts(text, word) {
  // Return, in order, the positions where a stretch of text uses exactly the letters of word
  return []
}
`,
      },
      tests: [
        { args: ['cbaebabacd', 'abc'], returns: [0, 6] },
        { args: ['abab', 'ab'], returns: [0, 1, 2] },
        { args: ['ab', 'abc'], returns: [] },
        { args: ['aaaa', 'aa'], returns: [0, 1, 2] },
        { args: ['xyz', 'a'], returns: [] },
        { args: ['baa', 'aa'], returns: [1] },
      ],
    },
  },
  {
    id: 'cross-stack-instead-of-queue',
    topics: ['stacks-and-queues', 'graphs'],
    level: 'intermediate',
    type: 'output',
    question:
      'The same function explores a graph twice from A. The first time it takes the next node from the front of `waiting`, as a queue does. The second time it takes it from the end, as a stack does. What does it print?',
    snippet: {
      javascript: `const graph = new Map([['A', ['B', 'C']], ['B', ['D']], ['C', ['E']], ['D', []], ['E', []]])

function explore(start, takeLast) {
  const found = new Set([start])
  const waiting = [start]
  const order = []
  while (waiting.length > 0) {
    let node
    if (takeLast) {
      node = waiting.pop()
    } else {
      node = waiting.shift()
    }
    order.push(node)
    for (const next of graph.get(node)) {
      if (!found.has(next)) {
        found.add(next)
        waiting.push(next)
      }
    }
  }
  return order.join(' ')
}

console.log(explore('A', false))
console.log(explore('A', true))
`,
    },
    expects:
      'A B C D E, then A C E B D. With a queue, nodes leave in the order they were found, nearest first: that is breadth-first search. With a stack, the node found last leaves first, so the search runs down C’s branch to E before it comes back for B. A strong answer notes that changing one line changes the whole order of the search.',
    approach:
      'Trace `waiting` and `order` on paper for each run. The only difference is which end of `waiting` the next node comes from.',
    steps: [
      'Queue run: A leaves and adds B and C. B leaves and adds D. C leaves and adds E. Then D and E leave. It prints A B C D E.',
      'Stack run: A leaves and adds B and C, so `waiting` is B C. C is at the end, so C leaves next and adds E, and `waiting` is B E.',
      'E leaves, then B, which adds D, then D. It prints A C E B D.',
    ],
    why: 'First in, first out keeps the nodes in the order they were found, which is ring by ring. Last in, first out always follows the newest node, so it goes as deep as it can along one branch before coming back. The Set marks each node when it is found in both runs, so each node still leaves exactly once.',
    alternatives: [],
    hints: [
      'Which end of the array does `pop()` take from, and which does `shift()` take from?',
      'In the stack run, after A has left, `waiting` is B C. Which leaves first?',
      'C leaves before B, and so does C’s neighbour E.',
    ],
    followUps: [
      'A recursive depth-first search that visits neighbours in the order of each list would print A B D C E. Why is the stack run different, and how could you make it match?',
      'Why does `shift()` make the queue run slow on a large graph, and how would you avoid it?',
    ],
  },
  {
    id: 'cross-trending-searches',
    topics: ['hashing', 'heaps'],
    level: 'intermediate',
    type: 'scenario',
    question:
      'A shop’s website records every word its customers search for. Once a minute, it must show the 10 words searched most often today. How would you find them, and what does it cost?',
    expects:
      'Two parts. A frequency count in a Map, word to count, kept up to date as each search arrives: O(1) on average per search. Then, each minute, the top-k of the counts: a min-heap of at most 10 entries ordered by count. Each word goes in, and whenever the heap holds 11, the smallest comes out. O(u log 10) for u different words, which is O(u). A strong answer explains why the heap keeps the smallest on top, and compares this with sorting all u words.',
    approach:
      'Split the problem in two: how often was each word searched, and which counts are the largest? A hash map answers the first, and a heap answers the second without sorting everything.',
    steps: [
      'As each search arrives, add one to its word’s count in a Map.',
      'Each minute, start an empty min-heap ordered by count.',
      'For each word in the Map, insert [count, word]. If the heap now holds 11 entries, take the top out: it is the least searched of the 11, so it cannot be in the top 10.',
      'When every word has been seen, the heap holds the 10 most searched. Take them out one by one and reverse the list, so the most searched comes first.',
    ],
    why: 'A min-heap of size k holds the k largest counts seen so far, with the weakest of them on top. Deciding whether a new word gets in means comparing it with the top, and changing the heap costs O(log k). Since k stays 10 however many words there are, the heap step grows only with the number of different words.',
    complexity: {
      time: 'O(1) on average for each search to count it. Each minute, O(u log k) to choose the top k of u different words; with k fixed at 10, that is O(u).',
      space: 'O(u) for the Map, and O(k) for the heap.',
    },
    alternatives: [
      'Sort all u words by count and take the first 10: O(u log u). Simple, and fine when u is small.',
      'Put all u words in a max-heap with heapify, in O(u), then take the top out 10 times: O(u + k log u).',
      'Put the words in an array of lists indexed by count, then read from the highest count down: O(n + u) for n searches.',
    ],
    hints: [
      'There are two questions here: how many times was each word searched, and which counts are the biggest?',
      'Count with a Map first. For the biggest 10, you do not need to sort everything.',
      'Keep a min-heap of at most 10 [count, word] entries. When it grows to 11, take the smallest out.',
    ],
    followUps: [
      'Two words have the same count and only one fits in the top 10. How would you decide, and where would that rule go?',
      'What would you change if only the searches of the last hour should count?',
      'Why a min-heap, when you want the largest counts?',
    ],
  },
  {
    id: 'cross-memo-grid-cost',
    topics: ['recursion', 'hashing', 'dynamic-programming'],
    level: 'intermediate',
    type: 'complexity',
    question:
      'This function counts the paths from the top-left square of an open n by n grid to the bottom-right square, moving only right or down. It is recursive, and it remembers its answers in a Map. How do its time and its memory grow with n?',
    snippet: {
      javascript: `function countPaths(row, column, memo) {
  if (row === 0 || column === 0) {
    return 1
  }
  const key = row + ',' + column
  if (memo.has(key)) {
    return memo.get(key)
  }
  const ways = countPaths(row - 1, column, memo) + countPaths(row, column - 1, memo)
  memo.set(key, ways)
  return ways
}

const n = 4
console.log(countPaths(n - 1, n - 1, new Map()))
`,
    },
    expects:
      'O(n²) time and O(n²) memory. There are about n × n different pairs (row, column), and memoization means each is worked out once, with a fixed amount of work besides its two calls. The Map ends up holding an answer for most of those pairs, and the call stack adds only O(n). A strong answer adds that without the Map the same pairs would be worked out again and again, and the time would grow exponentially.',
    approach:
      'With a memo, do not count calls one by one. Count the different questions the function can be asked, and the work each one costs the first time it is asked.',
    steps: [
      'The function is asked about a pair (row, column), each from 0 to n − 1: at most n × n different pairs.',
      'The first time a pair is asked, it does a fixed amount of work and makes two calls. Every later time, the Map answers at once.',
      'So there are at most n² first visits, each costing O(1) besides calls that are answered at once or are first visits themselves: O(n²) time.',
      'The Map holds an answer for every pair with row and column above 0: (n − 1)² entries, so O(n²) memory.',
      'The longest chain of waiting calls takes one from row or column at each call, so it is at most 2n long: O(n) on the call stack, which is less than the Map.',
    ],
    why: 'With memoization, the cost is the number of different subproblems times the work for each one. Here there are about n² subproblems and each does constant work, so time and memory both grow as n².',
    complexity: {
      time: 'O(n²): about n × n different pairs, each worked out once with constant work.',
      space: 'O(n²) for the Map, plus O(n) for the call stack.',
    },
    answer: { time: 'quadratic', space: 'quadratic' },
    alternatives: [
      'Fill a table bottom-up, one row at a time, with no recursion: the same O(n²) time, and only one row needs keeping, so O(n) memory.',
      'Without the memo, the same function takes exponential time, because the same pairs are worked out many times over.',
    ],
    hints: [
      'How many different (row, column) pairs can the function be asked about?',
      'How much work does a pair cost the first time? And every time after that?',
      'About n² pairs, each with constant work the first time. What is in the Map at the end?',
    ],
    followUps: [
      'Without the Map, roughly how does the time grow, and why?',
      'How would you bring the memory down to O(n)?',
      'What changes if some squares are blocked?',
    ],
  },
  {
    id: 'cross-stretches-summing-to-target',
    topics: ['hashing', 'prefix-sums'],
    level: 'intermediate',
    type: 'coding',
    question:
      'Write `countStretches(numbers, target)`, which returns how many stretches of one or more numbers in a row add up to `target`. The numbers may be negative or zero.',
    expects:
      'Prefix sums with a Map that counts how many times each prefix sum has been seen. A stretch adds up to target exactly when the running total now minus an earlier prefix sum is target, so at each position you add the number of earlier prefix sums equal to the running total minus target. O(n) time on average and O(n) memory. A strong answer explains why a sliding window fails once numbers can be negative.',
    approach:
      'The total of a stretch is one prefix sum minus an earlier one. So at each position, ask: how many earlier prefix sums are exactly `target` less than the running total now?',
    steps: [
      'Keep a running total, and a Map from each prefix sum seen so far to how many times it has been seen. Start the Map with 0 seen once: the empty prefix, before any number.',
      'For each number, add it to the running total.',
      'Every earlier prefix sum equal to the running total minus target starts a stretch that ends here and adds up to target. Add its count from the Map to the answer.',
      'Then record the running total in the Map.',
    ],
    code: {
      javascript: `function countStretches(numbers, target) {
  const seen = new Map([[0, 1]])
  let total = 0
  let count = 0
  for (const number of numbers) {
    total += number
    count += seen.get(total - target) || 0
    seen.set(total, (seen.get(total) || 0) + 1)
  }
  return count
}

console.log(countStretches([1, 2, 3], 3))
console.log(countStretches([1, -1, 1, -1], 0))
`,
    },
    why: 'Each stretch that ends at the current position is the running total minus some earlier prefix sum. The Map answers "how many earlier prefix sums equal the running total minus target?" in one look-up, so no stretch is ever added up on its own. Starting the Map with 0 counts the stretches that begin at the very first number.',
    complexity: {
      time: 'O(n) on average: one pass, with one Map look-up and one update for each number.',
      space: 'O(n) for the Map, which may hold a different prefix sum for every position.',
    },
    alternatives: [
      'Build the array of prefix sums, then try every pair of positions: O(n²) time, and no Map.',
      'If every number were positive, a sliding window would do it in O(n) time and O(1) memory, because growing the window could only raise its total.',
    ],
    hints: [
      'How do you get the total of a stretch from two prefix sums?',
      'At each position you want the earlier prefix sums equal to the running total minus target. How could you know how many there are without looking back?',
      'Count the prefix sums seen so far in a Map, starting with 0 seen once.',
    ],
    followUps: [
      'Why does the Map start with 0 seen once? Which stretches would be missed without it?',
      'How would you return the length of the longest stretch that adds up to target instead?',
      'Why does a sliding window fail here, when it works for positive numbers?',
    ],
    run: {
      kind: 'function',
      functionName: 'countStretches',
      starter: {
        javascript: `function countStretches(numbers, target) {
  // Return how many stretches of numbers in a row add up to target
  let count = 0
  return count
}
`,
      },
      tests: [
        { args: [[1, 2, 3], 3], returns: 2 },
        { args: [[1, 1, 1], 2], returns: 2 },
        { args: [[1, -1, 1, -1], 0], returns: 4 },
        { args: [[], 0], returns: 0 },
        { args: [[5], 5], returns: 1 },
        { args: [[0, 0, 0], 0], returns: 6 },
      ],
    },
  },

  // ------------------------------------------------------------ advanced ---
  {
    id: 'cross-paid-meetings',
    topics: ['greedy', 'dynamic-programming'],
    level: 'advanced',
    type: 'debugging',
    question:
      'Keeping the meeting that ends first, again and again, fits in the most meetings. Now each meeting is [start, end, fee], and you want the largest total fee from meetings that do not overlap. This code still keeps the meeting that ends first. For these three meetings it prints 5, but 8 is possible. Find the fault and fix it.',
    snippet: {
      javascript: `function bestFees(meetings) {
  const sorted = meetings.slice().sort((a, b) => a[1] - b[1])
  let total = 0
  let freeFrom = -Infinity
  for (const [start, end, fee] of sorted) {
    if (start >= freeFrom) {
      total += fee
      freeFrom = end
    }
  }
  return total
}

console.log(bestFees([[1, 3, 2], [2, 6, 8], [4, 7, 3]]))
`,
    },
    expects:
      'The fault is the greedy choice itself, not a line of code. Ending first is safe when every meeting counts the same, but with fees it can lose money: [1, 3] pays 2 and blocks [2, 6], which pays 8. The fix is dynamic programming over the meetings sorted by end: the best total from the first i + 1 meetings either leaves meeting i out, or takes it and adds its fee to the best total of the meetings that end by its start.',
    approach:
      'Find the step of the greedy proof that no longer holds. Then make a choice that is always safe: for each meeting, take it or leave it, and remember the best answer for every shorter list of meetings.',
    steps: [
      'Trace the code: [1, 3] is taken for 2, which blocks [2, 6]; then [4, 7] is taken for 3. Total 5.',
      'The exchange argument for the greedy rule swaps a meeting for one that ends sooner. That keeps the number of meetings, but not the total fee, so the rule is no longer safe.',
      'Sort by end, and let `best[i]` be the largest total fee from the first i meetings, with `best[0]` = 0.',
      'For meeting i, leaving it gives `best[i]`. Taking it gives its fee plus `best[before]`, where `before` counts the meetings that end by its start.',
      '`best[i + 1]` is the larger of the two, and the answer is the last entry.',
    ],
    code: {
      javascript: `function bestFees(meetings) {
  const sorted = meetings.slice().sort((a, b) => a[1] - b[1])
  const best = [0]
  for (let i = 0; i < sorted.length; i++) {
    const start = sorted[i][0]
    const fee = sorted[i][2]
    let before = i
    while (before > 0 && sorted[before - 1][1] > start) {
      before--
    }
    best.push(Math.max(best[i], best[before] + fee))
  }
  return best[sorted.length]
}

console.log(bestFees([[1, 3, 2], [2, 6, 8], [4, 7, 3]]))
`,
    },
    why: 'Every set of meetings that do not overlap either uses the meeting that ends last or does not. If it does, the rest must end by that meeting’s start, which is a shorter list already solved. Trying both choices for every meeting means no good set is missed, which is the guarantee the greedy rule lost when fees arrived.',
    complexity: {
      time: 'O(n²) as written: a sort, then for each meeting a walk back to the meetings that end by its start. Finding that place with binary search makes it O(n log n).',
      space: 'O(n) for the sorted copy and the table.',
    },
    alternatives: [
      'Find `before` with binary search on the end times, which are sorted: O(n log n) in all.',
      'Write it top-down with memoization: sort by start, and the best total from meeting i onwards is the larger of skipping it, or taking it and jumping to the first meeting that starts after it ends.',
    ],
    hints: [
      'Trace it. Which meeting does the code take first, and what does that cost?',
      'The rule "ends first" was proved by swapping meetings. Does a swap still keep the total fee?',
      'Sort by end. For each meeting, either leave it, or take it plus the best total of the meetings that end by its start.',
    ],
    followUps: [
      'How would you return which meetings to keep, not just the total?',
      'If every fee is 1, what does the fixed code return, and how does that compare with the greedy answer?',
    ],
  },
  {
    id: 'cross-sort-linked-list',
    topics: ['sorting', 'recursion', 'linked-lists'],
    level: 'advanced',
    type: 'coding',
    question:
      'Sort a singly linked list of numbers in ascending order in O(n log n) time, by changing `next` pointers rather than copying the values into an array. Write `sortList(head)`, which returns the head node of the sorted list. The tests call `sortValues(values)`, which builds the list from an array and turns your answer back into an array; only `sortList` needs writing.',
    expects:
      'Merge sort, because it needs no random access: find the middle with fast and slow pointers, cut the list in two, sort each half with a recursive call, and merge the two sorted halves by relinking nodes. O(n log n) time, and O(log n) memory for the call stack. A strong answer explains why merge sort suits a linked list better than the sorts that jump between positions.',
    approach:
      'Merge sort only ever reads its lists from the front, which is exactly what a linked list does well. That leaves two jobs: finding the middle without counting positions, and merging two lists by relinking.',
    steps: [
      'Base case: a list of no nodes or one node is already sorted. Return it.',
      'Find the middle with fast and slow pointers: slow starts at the head node and fast one node ahead, and fast moves two nodes for every one that slow moves. When fast reaches the end, slow is at the last node of the first half.',
      'Cut the list: keep `slow.next` as the head of the second half, then set `slow.next` to null.',
      'Sort each half with a recursive call.',
      'Merge: start from a spare node and a `tail` pointer. Again and again, link the smaller of the two front nodes after `tail` and move on. When one half runs out, link the rest of the other.',
    ],
    code: {
      javascript: `function sortList(head) {
  if (head === null || head.next === null) {
    return head
  }
  let slow = head
  let fast = head.next
  while (fast !== null && fast.next !== null) {
    slow = slow.next
    fast = fast.next.next
  }
  const second = slow.next
  slow.next = null
  return mergeLists(sortList(head), sortList(second))
}

function mergeLists(a, b) {
  const start = { value: 0, next: null }
  let tail = start
  while (a !== null && b !== null) {
    if (a.value <= b.value) {
      tail.next = a
      a = a.next
    } else {
      tail.next = b
      b = b.next
    }
    tail = tail.next
  }
  if (a !== null) {
    tail.next = a
  } else {
    tail.next = b
  }
  return start.next
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function toArray(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value)
  }
  return values
}

function sortValues(values) {
  return toArray(sortList(makeList(values)))
}

console.log(sortValues([4, 2, 1, 3]).join(' '))
`,
    },
    why: 'Merge sort never needs to jump to a position. Splitting finds the middle in one walk, and merging only takes nodes from the fronts of two lists. Each level of splitting does O(n) work in all, and halving gives O(log n) levels. Relinking needs no new array, so the only extra memory is the call stack of waiting recursive calls.',
    complexity: {
      time: 'O(n log n): O(log n) levels of halving, with O(n) work to split and merge at each level.',
      space: 'O(log n) for the call stack. The nodes are relinked, not copied.',
    },
    alternatives: [
      'Copy the values into an array, sort it, and write the values back into the nodes: O(n log n) time, but O(n) extra memory.',
      'Merge without recursion: walk the list merging runs of 1 node into runs of 2, then runs of 2 into runs of 4, and so on. O(n log n) time and O(1) extra memory, but harder to get right.',
      'Insertion sort by relinking: simple, and fast on a nearly sorted list, but O(n²) in the worst case.',
    ],
    hints: [
      'Which sort only ever reads its lists from the front?',
      'How can you find the middle of a linked list in one walk, without counting?',
      'Split at the middle with fast and slow pointers, sort both halves with recursive calls, then merge them by relinking the smaller front node each time.',
    ],
    followUps: [
      'Why does `fast` start one node ahead of `slow`? What happens with a list of two nodes if both start at the head?',
      'Is your sort stable? Which comparison decides that?',
      'How would you do it with O(1) extra memory?',
    ],
    run: {
      kind: 'function',
      functionName: 'sortValues',
      starter: {
        javascript: `function sortList(head) {
  // Return the head node of the same nodes, relinked in ascending order
  return head
}

// Helpers: do not change these.
function makeList(values) {
  let head = null
  for (let i = values.length - 1; i >= 0; i--) {
    head = { value: values[i], next: head }
  }
  return head
}

function toArray(head) {
  const values = []
  for (let node = head; node !== null; node = node.next) {
    values.push(node.value)
  }
  return values
}

function sortValues(values) {
  return toArray(sortList(makeList(values)))
}
`,
      },
      tests: [
        { args: [[4, 2, 1, 3]], returns: [1, 2, 3, 4] },
        { args: [[]], returns: [] },
        { args: [[7]], returns: [7] },
        { args: [[3, 3, 1, 3]], returns: [1, 3, 3, 3] },
        { args: [[-1, 5, -3, 4, 0]], returns: [-3, -1, 0, 4, 5] },
        { args: [[2, 1]], returns: [1, 2] },
      ],
    },
  },
  {
    id: 'cross-lru-cache',
    topics: ['linked-lists', 'hashing'],
    level: 'advanced',
    type: 'scenario',
    question:
      'Design a cache that holds at most `capacity` entries. `get(key)` returns a stored value, and `put(key, value)` stores one. When the cache is full and a new key arrives, the entry used least recently is thrown out. Both operations must take O(1) time. How would you build it?',
    expects:
      'A hash map from each key to its node, and a doubly linked list of the nodes in order of use: most recently used at the head, least recently used at the tail. `get` finds the node through the map, unlinks it and moves it to the head. `put` changes and moves an existing node, or adds a new one at the head; if that makes too many, it removes the tail node and deletes its key from the map. Every step is O(1). A strong answer explains why both structures are needed, and why the list must be doubly linked.',
    approach:
      'List what must be fast: finding a key, marking it as just used, and finding the entry used least recently. A hash map does the first. A list kept in order of use does the other two, as long as any node can be moved in one step.',
    steps: [
      'Keep a Map from each key to its node, and a doubly linked list of nodes, each holding a key and a value, from most recently used (head) to least recently used (tail).',
      '`get(key)`: if the Map does not have the key, say so. Otherwise unlink its node, link it in at the head, and return its value.',
      '`put(key, value)`: if the key is there, change its value and move its node to the head. If not, make a node, link it in at the head, and add it to the Map.',
      'If the cache now holds more than `capacity` entries, unlink the tail node and delete its key from the Map. This is why each node keeps its key as well as its value.',
      'Unlinking a node from the middle needs its previous pointer, which only a doubly linked list has. Spare nodes at both ends remove the special cases for the first and last real node.',
    ],
    why: 'The Map finds any node in one step on average, and a doubly linked list can unlink any node it is handed, and add one at the head, in one step. Together they keep the order of use without ever searching or shifting, so neither operation walks the list.',
    complexity: {
      time: 'O(1) on average for both `get` and `put`: one Map look-up and a fixed number of pointer changes.',
      space: 'O(capacity) for the Map and the nodes.',
    },
    alternatives: [
      'A JavaScript Map keeps its keys in the order they were added, and deleting a key and setting it again moves it to the end. So the first key from `keys()` is the one used least recently. It is shorter, but an interviewer usually wants to see the list.',
      'An array of keys in order of use: simple, but moving a key to the front shifts the others along, O(capacity) for each operation.',
      'Store the time of the last use with each entry, and search for the oldest when the cache is full: O(1) for `get`, but O(capacity) each time an entry is thrown out.',
    ],
    hints: [
      'Which structure finds a key in one step? Which keeps things in an order and can move one of them cheaply?',
      'To move a node to the front in one step, what must you be able to reach from it?',
      'A Map from key to node, plus a doubly linked list from most to least recently used. When the cache is too full, remove the tail node, and its key from the Map.',
    ],
    followUps: [
      'Why must each node keep its key, and not only its value?',
      'How would you change it to throw out the entry used least often, rather than least recently?',
      'Should `get` count as a use, and what should it return for a key that is not there?',
    ],
  },
  {
    id: 'cross-word-search-trie',
    topics: ['backtracking', 'tries'],
    level: 'advanced',
    type: 'coding',
    question:
      'Write `findWords(board, words)`. `board` is a grid of small letters, given as an array of strings, and `words` is a list of words. Return, in alphabetical order and each once, every word that can be spelt by moving from square to square up, down, left or right, without using the same square twice in one word.',
    expects:
      'Put all the words in a trie, then backtrack from every square, stepping down the trie as you step across the board. A path stops as soon as its letters do not begin any word, which prunes most of the search. Squares are marked while in use and unmarked on the way back. A strong answer explains why this beats searching for each word separately: words that begin the same way share the work.',
    approach:
      'Searching for each word on its own repeats the same paths for every word that begins the same way. Ask instead: which words could this path still become? A trie answers that one letter at a time.',
    steps: [
      'Insert every word into a trie, and at the node where a word ends, store the word itself.',
      'From every square, start a search at the root node of the trie.',
      'At a square, stop if it is off the board, already in use, or its letter is not a child of the current trie node. Otherwise step down to that child.',
      'If the child holds a word, add it to the answer and clear it, so that it is found only once.',
      'Mark the square as in use, search its four neighbours with the child, then unmark it: that is the backtracking step.',
      'Sort the answer before returning it.',
    ],
    code: {
      javascript: `function findWords(board, words) {
  const root = { children: {}, word: null }
  for (const word of words) {
    let node = root
    for (const letter of word) {
      if (node.children[letter] === undefined) {
        node.children[letter] = { children: {}, word: null }
      }
      node = node.children[letter]
    }
    node.word = word
  }
  const used = []
  for (let row = 0; row < board.length; row++) {
    used.push(new Array(board[row].length).fill(false))
  }
  const found = []

  function explore(row, column, node) {
    if (row < 0 || row >= board.length || column < 0 || column >= board[row].length) {
      return
    }
    const next = node.children[board[row][column]]
    if (used[row][column] || next === undefined) {
      return
    }
    if (next.word !== null) {
      found.push(next.word)
      next.word = null
    }
    used[row][column] = true
    explore(row - 1, column, next)
    explore(row + 1, column, next)
    explore(row, column - 1, next)
    explore(row, column + 1, next)
    used[row][column] = false
  }

  for (let row = 0; row < board.length; row++) {
    for (let column = 0; column < board[row].length; column++) {
      explore(row, column, root)
    }
  }
  return found.sort()
}

console.log(findWords(['oaan', 'etae', 'ihkr', 'iflv'], ['oath', 'pea', 'eat', 'rain']).join(' '))
`,
    },
    why: 'The trie lets every step of the board search ask "can these letters still begin a word?" with one look-up. A path dies at the first letter that fits no word, and all the words that begin the same way are followed by one search instead of one each. Unmarking on the way back lets a later path use the square again.',
    complexity: {
      time: 'O(r × c × 3ᵏ) in the worst case, for an r by c board and words of up to k letters: any square can start a path, and after the first step each square has at most 3 new neighbours. The trie prunes most paths long before that. Building the trie is O(total letters in the words).',
      space: 'O(total letters in the words) for the trie, O(r × c) for the marks, and O(k) for the waiting recursive calls.',
    },
    alternatives: [
      'Search the board for each word separately with backtracking: simple, but words that begin the same way repeat the same searches, about w times the work for w words.',
      'Put the words in one hash set and every beginning of every word in another, then backtrack and look each path up in both: it prunes just as well, but stores every beginning as a separate string.',
    ],
    hints: [
      'Searching for one word at a time repeats work. Which structure lets many words share their beginnings?',
      'Step down the trie as you step across the board. When can a path stop early?',
      'Mark a square before exploring its neighbours and unmark it after. Store each word at the node where it ends, and clear it once found.',
    ],
    followUps: [
      'How could you remove branches of the trie once every word below them has been found?',
      'What would change if diagonal moves were allowed too?',
    ],
    run: {
      kind: 'function',
      functionName: 'findWords',
      starter: {
        javascript: `function findWords(board, words) {
  // Return, in alphabetical order and each once, the words that can be spelt on the board
  return []
}
`,
      },
      tests: [
        { args: [['oaan', 'etae', 'ihkr', 'iflv'], ['oath', 'pea', 'eat', 'rain']], returns: ['eat', 'oath'] },
        { args: [['ab', 'cd'], ['abdc', 'abcd', 'acdb', 'ba']], returns: ['abdc', 'acdb', 'ba'] },
        { args: [['aa'], ['aaa']], returns: [] },
        { args: [['a'], ['a', 'b', 'a']], returns: ['a'] },
        { args: [['cat', 'xax'], ['cat', 'ca', 'act', 'at']], returns: ['at', 'ca', 'cat'] },
      ],
    },
  },
  {
    id: 'cross-fewest-walls',
    topics: ['stacks-and-queues', 'graphs', 'shortest-paths'],
    level: 'advanced',
    type: 'scenario',
    question:
      'A game map is a grid of open squares and walls. You start in the top-left square and want to reach the bottom-right one, moving up, down, left or right. Stepping onto an open square is free; stepping onto a wall means breaking it, which costs 1. How would you find the fewest walls you must break? Would breadth-first search do, or do you need Dijkstra’s algorithm?',
    expects:
      'It is a shortest path in a weighted graph whose weights are only 0 and 1. Plain BFS counts moves, not walls, so it can give the wrong answer. Dijkstra’s algorithm is right, at O(n log n) for n squares. Better still is a deque: a square reached by a step that costs 0 goes in at the front, and one reached by a step that costs 1 goes in at the back. The deque then stays in order of cost, as Dijkstra’s heap does, but every step is O(1), so the whole search is O(n). A strong answer explains why plain BFS fails and why the deque keeps the right order.',
    approach:
      'Turn the map into a graph: each square is a node, linked to its four neighbours, and the weight of a link is what it costs to step onto the square it leads to. Then ask which shortest path method fits weights that are only 0 or 1.',
    steps: [
      'Each square is a node with links to up to four neighbours. A step onto an open square weighs 0, and a step onto a wall weighs 1.',
      'Plain BFS finds the fewest moves, not the fewest walls: a long way round with no walls beats a short way through one. So it does not fit.',
      'Dijkstra’s algorithm fits, because no weight is negative: settle the squares in order of walls broken, using a min-heap. O(n log n) for n squares.',
      'With weights of only 0 and 1, a deque can take the place of the heap. Take squares from the front. When a step onto an open square lowers a cost, add that square at the front; when a step onto a wall lowers it, add it at the back.',
      'The deque only ever holds squares of two costs next to each other, d at the front and d + 1 behind, so the front is always a cheapest square, as in Dijkstra’s algorithm. A square is added at most once for each of its four neighbours, so the search is O(n).',
    ],
    why: 'Dijkstra’s algorithm is right whenever no weight is negative, because the cheapest unsettled square cannot be reached more cheaply later. With weights of only 0 and 1, adding free steps at the front and paid steps at the back keeps the deque sorted by cost without a heap, so taking from the front gives the same order as Dijkstra’s algorithm at a lower price.',
    complexity: {
      time: 'O(n) with the deque, for n squares, since each square has at most four links. O(n log n) with Dijkstra’s algorithm and a heap.',
      space: 'O(n) for the costs and the deque.',
    },
    alternatives: [
      'Dijkstra’s algorithm with a min-heap: O(n log n), and it works for any weights of zero or more, not only 0 and 1.',
      'BFS in rounds: first find every square you can reach breaking no walls, then every square one wall beyond those, and so on. Also O(n), and close to the deque version.',
    ],
    hints: [
      'What does plain BFS count? Is that the same as the walls broken?',
      'Draw the map as a graph with weights. Which shortest path method handles weights of zero or more?',
      'With only two weights, 0 and 1, can a deque keep the squares in order of cost without a heap?',
    ],
    followUps: [
      'What if breaking a wall cost 1, 2 or 3, depending on how thick it is?',
      'How would you also report which walls to break?',
      'What if you may break at most k walls, and want the fewest moves?',
    ],
  },
  {
    id: 'cross-range-sums-with-changes',
    topics: ['prefix-sums', 'advanced-patterns'],
    level: 'advanced',
    type: 'complexity',
    question:
      'A list of n scores gets n changes and n questions of the form "what is the total of positions from i to j?", mixed together. This code answers each question from an array of prefix sums, and rebuilds the whole array after every change. How does the total time grow with n, and how much extra memory does it use? What would you use instead?',
    snippet: {
      javascript: `function runAll(scores, actions) {
  let prefix = buildPrefix(scores)
  const answers = []
  for (const action of actions) {
    if (action[0] === 'set') {
      scores[action[1]] = action[2]
      prefix = buildPrefix(scores)
    } else {
      answers.push(prefix[action[2] + 1] - prefix[action[1]])
    }
  }
  return answers
}

function buildPrefix(scores) {
  const prefix = [0]
  for (const score of scores) {
    prefix.push(prefix[prefix.length - 1] + score)
  }
  return prefix
}

console.log(runAll([3, 1, 4, 1, 5], [['sum', 0, 2], ['set', 1, 6], ['sum', 0, 2], ['sum', 3, 4]]).join(' '))
`,
    },
    expects:
      'O(n²) time: each of the n changes rebuilds n + 1 prefix sums, while each question is one subtraction. O(n) extra memory for the array of prefix sums. A strong answer then reaches for a Fenwick tree or a segment tree, where a change and a range sum each cost O(log n), so O(n log n) in all.',
    approach:
      'Price each kind of action on its own, then multiply by how many there are. Then ask which action is too expensive, and which structure makes both kinds cheap.',
    steps: [
      'Building the prefix array is one pass: O(n). It happens once at the start and again after every change.',
      'A question is one subtraction of two prefix sums: O(1). With n questions, O(n).',
      'A change rebuilds the array: O(n). With n changes, O(n²).',
      'The total is O(n) + O(n) + O(n²), and the dominant term gives O(n²). The extra memory is the array of n + 1 prefix sums: O(n).',
      'A Fenwick tree keeps partial totals so that a point update and a prefix sum each touch O(log n) places. A range sum is two prefix sums. The total becomes O(n log n).',
    ],
    why: 'Prefix sums make questions cheap by paying for them in advance, and every change throws that payment away. When changes are as common as questions, a structure that shares the work between them wins: neither action is O(1), but neither is O(n).',
    complexity: {
      time: 'O(n²): n rebuilds of O(n) each, while the n questions add only O(n).',
      space: 'O(n) for the array of prefix sums.',
    },
    answer: { time: 'quadratic', space: 'linear' },
    alternatives: [
      'A Fenwick tree: O(log n) for each change and each range sum, O(n log n) in all, and O(n) memory.',
      'A segment tree: also O(log n) for each, and it can answer other range queries too, such as the largest score in a stretch.',
      'If all the changes came before all the questions, you could make the changes first and build the prefix sums once: O(n) in all.',
    ],
    hints: [
      'What does one change cost? What does one question cost?',
      'n changes of O(n) each: what is that in total, and does it outweigh the questions?',
      'Which structure makes both a change and a range sum take O(log n)?',
    ],
    followUps: [
      'How does a Fenwick tree turn a change into O(log n) work?',
      'What if there were n changes but only one question, at the very end?',
      'What if a change added a value to every score in a stretch, instead of setting one score?',
    ],
  },
]
