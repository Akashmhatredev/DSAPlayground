// Lesson 2 of "Advanced string algorithms". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'kmp',
  module: 'advanced-strings',
  title: 'The KMP algorithm: never step back',
  summary:
    'The KMP algorithm finds a pattern in a text without ever moving back in the text: a table built once from the pattern says how many matched letters to keep after a mismatch.',

  terms: [
    {
      term: 'proper prefix',
      meaning: 'A start of a string that is shorter than the whole string. The proper prefixes of abab are a, ab and aba (and the empty start).',
    },
    {
      term: 'failure function',
      meaning: 'A table with one number for each letter of the pattern: the length of the longest proper prefix of the pattern up to that letter that is also an ending of it. It says how many matched letters to keep when a comparison fails.',
    },
    {
      term: 'KMP algorithm',
      meaning: 'A way to find every place a pattern appears in a text in O(n + m) time: build the failure function once, then read the text from left to right, never moving back.',
    },
  ],

  intro: [
    'In the last lesson you found a pattern the naive way: put the pattern at shift 0, compare letter by letter, and at the first mismatch slide it one place right and start again from its first letter.',
    'That works, but it forgets. After matching four letters, the naive way throws that knowledge away and rereads three of them at the next shift. This lesson shows a method that remembers. It reads each letter of the text in order, never goes back, and still finds every match, overlapping ones included.',
  ],

  why: [
    'Naive pattern matching is fine on ordinary text, where most shifts fail at the first letter. On texts full of near-misses it is slow. Looking for `aaaab` in `aaaaaaaaaaab`, every shift but the last matches four letters and then fails: 40 comparisons for 12 letters. In general it can need about n × m comparisons for a text of n letters and a pattern of m.',
    'In 1977 Donald Knuth, James Morris and Vaughan Pratt published a method that never needs more than about 2(n + m). Their idea: the letters you have just matched are the pattern’s own letters, so you know them without looking, and what you need to know about them can be worked out from the pattern alone, before the search starts.',
  ],

  analogy: [
    'You are searching a whole book for the phrase "la la land". Your finger moves along each line of the page, word by word. You read "la", then "la". The next word is "la" again, not "land". The match has broken.',
    'The slow way is to move your finger back to the second word and start again. But you have just read "la la la", and the last "la" could be the first word of the phrase. You know that without looking back, because you know the phrase by heart. So you keep your finger where it is, count one word as already matched, and read on. The next word is "land". Found.',
    'The trick is to know, before you open the book, how much of the phrase you can keep wherever a match might break. That depends only on the phrase, so you work it out once and use it on every page.',
  ],

  beginner: [
    'The lesson’s example: look for `ababc` in `abababcab`. At shift 0 the first four letters match, `abab`. Then text letter 4 is `a` and pattern letter 4 is `c`: a mismatch.',
    'The naive way now slides to shift 1 and goes back to text letter 1. But you know text letters 0 to 3 are `abab`, because they matched. So shift 1 starts with `b` and cannot match. At shift 2, text letters 2 and 3 are `ab`, the pattern’s first two letters: two letters are already matched, and the next comparison is text letter 4 with pattern letter 2. No moving back.',
    'What decided that? Of the matched letters `abab`, the last two are also the first two. So the question is: what is the longest start of `abab` that is also an ending of it?',
    'A **proper prefix** of a string is a start of it that is shorter than the whole string. The proper prefixes of `abab` are `a`, `ab` and `aba`. Its endings, shorter than the whole, are `b`, `ab` and `bab`. The longest in both lists is `ab`, 2 letters. The whole string does not count: it is always both a start and an ending of itself.',
    'Work that number out for every start of the pattern and you have the **failure function**: one number for each letter, saying how many letters you can keep matched if a comparison fails just after that letter. For `ababc`:',
    {
      type: 'table',
      caption: 'The failure function of ababc',
      head: ['Start of the pattern', 'Longest proper prefix that is also an ending', 'Table value'],
      rows: [
        ['`a`', 'nothing', '0'],
        ['`ab`', 'nothing: a is not b', '0'],
        ['`aba`', '`a`', '1'],
        ['`abab`', '`ab`', '2'],
        ['`ababc`', 'nothing: no start ends in c', '0'],
      ],
    },
    'The **KMP algorithm**, named after its three inventors, first builds the table from the pattern. Then it reads the text with a position `i` and a count `k` of letters matched, comparing text letter `i` with pattern letter `k`:',
    {
      type: 'list',
      items: [
        'They match: move `i` on and add 1 to `k`. If `k` is now the pattern’s length, record a match at `i − k` and set `k` to `table[k − 1]`, so that a match overlapping this one can still be found.',
        'They differ and `k` is more than 0: set `k` to `table[k − 1]`. Do not move `i`; compare the same text letter again.',
        'They differ and `k` is 0: move `i` on.',
      ],
    },
    'On the example, `k` reaches 4, then letter 4 fails. The table under pattern letter 3 says 2, so `k` becomes 2: the pattern jumps to shift 2. Letters 4 to 6 complete a match at position 2, and `k` falls to the table’s last value, 0. Ten comparisons, and `i` only ever moved forwards.',
    'The table is built the same way, by searching the pattern against a copy of itself slid one place along:',
    {
      type: 'code',
      code: {
        javascript: `function buildTable(pattern) {
  const table = [0]
  let k = 0
  let i = 1
  while (i < pattern.length) {
    if (pattern[i] === pattern[k]) {
      k++
      table.push(k)
      i++
    } else if (k > 0) {
      k = table[k - 1]
    } else {
      table.push(0)
      i++
    }
  }
  return table
}

console.log(buildTable('ababc').join(', '))
`,
      },
      caption: 'Prints 0, 0, 1, 2, 0.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the book',
      text: 'The failure function is what you knew about "la la land" before opening the book: after "la la", a break still leaves one "la" matched. Your finger on the page is `i`, and it only moves forwards.',
    },
  ],

  technical: [
    'Exactly: for a pattern p of m letters, `table[j]` is the length of the longest proper prefix of `p[0..j]` that is also an ending of it. The empty start counts, so the value always exists, and `table[0]` is always 0.',
    'Why no match is skipped. Suppose `k` letters have matched when a comparison fails. For a later shift to match, the part of it that overlaps those `k` letters must be both an ending of them and a start of the pattern. The longest such part, `table[k − 1]` letters, gives the nearest shift that can still match; any shift in between would need a longer one, and there is none. If the letter still differs, the code falls back again, to `table[table[k − 1] − 1]`, and so on down to 0.',
    'Why it is O(n + m). Every comparison in the search either moves `i` on, at most n times, or lowers `k`. `k` only rises when `i` moves on, so it can fall at most n times. That is at most 2n comparisons, and the same argument gives about 2m for the table. This code counts both methods on the slow case and on ordinary text:',
    {
      type: 'code',
      code: {
        javascript: `function naiveCount(text, pattern) {
  let comparisons = 0
  for (let shift = 0; shift + pattern.length <= text.length; shift++) {
    let j = 0
    while (j < pattern.length) {
      comparisons++
      if (text[shift + j] !== pattern[j]) {
        break
      }
      j++
    }
  }
  return comparisons
}

function kmpCount(text, pattern, table) {
  let comparisons = 0
  let i = 0
  let k = 0
  while (i < text.length) {
    comparisons++
    if (text[i] === pattern[k]) {
      i++
      k++
      if (k === pattern.length) {
        k = table[k - 1]
      }
    } else if (k > 0) {
      k = table[k - 1]
    } else {
      i++
    }
  }
  return comparisons
}

console.log(naiveCount('aaaaaaaaaaab', 'aaaab') + ' and ' + kmpCount('aaaaaaaaaaab', 'aaaab', [0, 1, 2, 3, 0]))
console.log(naiveCount('the cat sat', 'cat') + ' and ' + kmpCount('the cat sat', 'cat', [0, 0, 0]))
`,
      },
      caption: 'Prints 40 and 19, then 11 and 11.',
    },
    'On the slow case the search needs 19 comparisons against 40, and building the table adds 7 more. On ordinary text, where most shifts fail at their first letter, the two do the same work. The gain is a promise about the worst case, not a speed-up on every text.',
    'Edge cases: after a full match `k` becomes `table[m − 1]`, not 0, so `aaa` is found at 0, 1, 2 and 3 in `aaaaaa`. A pattern longer than the text is never completed, so nothing is found. Since `i` never moves back, the text can even arrive one letter at a time. Some books call the table the prefix function. JavaScript’s own `indexOf` finds a pattern too; which method a browser uses inside it is not fixed by the language.',
  ],

  figures: [
    {
      figure: 'fall-back-jump',
      caption:
        'Searching for ababc in abababcab. At shift 0, four letters match and text letter 4 does not. The table under pattern letter 3 says 2, so the pattern jumps to shift 2 with ab already matched, and i stays at 4.',
    },
  ],

  walkthrough: {
    intro: 'The KMP algorithm in full: the table builder, then the search. It prints the table for ababc, then the places found in two texts, one of them with matches that overlap.',
    code: {
      javascript: `function buildTable(pattern) {
  const table = [0]
  let k = 0
  let i = 1
  while (i < pattern.length) {
    if (pattern[i] === pattern[k]) {
      k++
      table.push(k)
      i++
    } else if (k > 0) {
      k = table[k - 1]
    } else {
      table.push(0)
      i++
    }
  }
  return table
}

function search(text, pattern) {
  const table = buildTable(pattern)
  const found = []
  let i = 0
  let k = 0
  while (i < text.length) {
    if (text[i] === pattern[k]) {
      i++
      k++
      if (k === pattern.length) {
        found.push(i - k)
        k = table[k - 1]
      }
    } else if (k > 0) {
      k = table[k - 1]
    } else {
      i++
    }
  }
  return found
}

console.log(buildTable('ababc').join(', '))
console.log(search('abababcab', 'ababc').join(', '))
console.log(search('baaaab', 'aaa').join(', '))
`,
    },
    steps: [
      { lines: [42], text: 'Build the table for ababc and print it.' },
      { lines: [1, 4], text: 'The table starts as [0]. k is 0 letters matched; i starts at 1, comparing the pattern with itself slid one place.' },
      { lines: [5, 6], text: 'Letter 1, b, is compared with letter 0, a. They differ.' },
      { lines: [12, 14], text: 'k is 0, so there is nothing to fall back to: the table gets 0 and i moves on.' },
      { lines: [6, 9], text: 'Letter 2, a, matches letter 0, so the table gets 1. Letter 3, b, matches letter 1, so it gets 2.' },
      { lines: [10, 11], text: 'Letter 4, c, differs from letter 2 with k at 2: k falls to table[1], 0.' },
      { lines: [12, 14], text: 'c differs from letter 0 too, with k at 0: the table gets 0 and the loop ends.' },
      { lines: [17], text: '[0, 0, 1, 2, 0] is returned and printed.' },
      { lines: [43], text: 'Search abababcab for ababc.' },
      { lines: [20, 24], text: 'Build the table, start with no places found, i and k at 0.' },
      { lines: [25, 28], text: 'Text letters 0 to 3 match: i and k both reach 4.' },
      { lines: [33, 34], text: 'Text letter 4, a, differs from c. k becomes table[3], 2: the pattern jumps to shift 2, and i does not move.' },
      { lines: [25, 28], text: 'Text letters 4 to 6 match pattern letters 2 to 4: k reaches 5.' },
      { lines: [29, 31], text: 'k is the pattern’s length: a match at i − k, 2. k falls to table[4], 0.' },
      { lines: [25, 28], text: 'Letters 7 and 8 match the pattern’s first two, then the text ends.' },
      { lines: [39], text: '[2] is returned, and line 43 prints 2.' },
      { lines: [44], text: 'Search baaaab for aaa, whose table is [0, 1, 2].' },
      { lines: [35, 36], text: 'Letter 0, b, differs with k at 0, so i simply moves on.' },
      { lines: [26, 31], text: 'Letters 1 to 3 match: a match at 1. k falls to table[2], 2, so letter 4 completes a second match, at 2, overlapping the first.' },
      { lines: [33, 34], text: 'Letter 5, b, fails: k falls to 1, then to 0, and line 36 moves i past the end.' },
      { lines: [39, 44], text: '[1, 2] is returned and printed.' },
    ],
    output: ['0, 0, 1, 2, 0', '2', '1, 2'],
  },

  complexity: {
    time: {
      summary: 'O(n + m) for a text of n letters and a pattern of m: at most about 2m comparisons to build the table and 2n to search. The badge means linear in n + m.',
      best: 'Every comparison of the search moves i on, as when the pattern’s first letter is nowhere in the text: n comparisons, plus about m for the table.',
      average: 'Between n and 2n comparisons for the search, plus up to 2m for the table.',
      worst: 'Matches that keep breaking near the pattern’s end, as with aaaab in aaaaaaaaaaab: still at most about 2n + 2m, where the naive way can need about n × m.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each comparison of the search either moves i on or lowers k.',
        'i moves on at most n times, and k can only fall as often as it rose, at most n times.',
        'So the search makes at most 2n comparisons, and the table, the same search on the pattern, about 2m.',
      ],
    },
    space: {
      summary: 'O(m): the table holds one number for each letter of the pattern.',
      growth: 'linear',
      why: ['The table has exactly m numbers.', 'Apart from it, the search keeps only i and k, however long the text is.'],
    },
  },

  prosCons: {
    pros: [
      'At most about 2(n + m) comparisons on any text.',
      'It never moves back in the text, so the text can arrive one letter at a time.',
      'It finds every match, overlapping ones included.',
      'The failure function is useful on its own, for example to find the piece a string repeats.',
    ],
    cons: [
      'It is easy to get an index wrong, and a wrong table[k − 1] gives wrong answers without an error.',
      'It needs a table of m numbers.',
      'On ordinary text it does no less work than the naive way, and still builds its table.',
    ],
  },

  mistakes: [
    {
      title: 'Starting the pattern over after a mismatch',
      text: 'Setting k to 0 after a mismatch, instead of to table[k − 1], throws away letters that are still matched. As i never moves back, a match that started inside them is lost: this search misses ababc at position 2.',
      wrong: {
        javascript: `const pattern = 'ababc'
const text = 'abababcab'
let i = 0
let k = 0
let found = 0
while (i < text.length) {
  if (text[i] === pattern[k]) {
    i++
    k++
    if (k === pattern.length) {
      found++
      k = 0
    }
  } else if (k > 0) {
    k = 0
  } else {
    i++
  }
}
console.log(found)
`,
      },
      right: {
        javascript: `const pattern = 'ababc'
const text = 'abababcab'
const table = [0, 0, 1, 2, 0]
let i = 0
let k = 0
let found = 0
while (i < text.length) {
  if (text[i] === pattern[k]) {
    i++
    k++
    if (k === pattern.length) {
      found++
      k = table[k - 1]
    }
  } else if (k > 0) {
    k = table[k - 1]
  } else {
    i++
  }
}
console.log(found)
`,
      },
    },
    {
      title: 'Moving back in the text after all',
      text: 'Moving i back to where the match began, plus one, is the naive way again, and the worst case is back to about n × m. In KMP only k changes on a mismatch.',
    },
    {
      title: 'Using table[k] instead of table[k − 1]',
      text: 'With k letters matched, the last matched letter is pattern letter k − 1, so its value is table[k − 1]. table[k] belongs to the letter that has just failed, or lies past the end of the table.',
    },
  ],

  applications: [
    {
      title: 'Searching data as it arrives',
      text: 'Because i never moves back, a program watching a stream of data, such as a network connection or a log file still being written, can feed KMP one letter at a time and keep only the table and k.',
    },
    {
      title: 'Finding the piece a string repeats',
      text: 'The last value of the failure function tells you whether a string is one piece written several times, such as abcabcabc, and how long that piece is. The interview question below works it out.',
    },
    {
      title: 'Searching genetic data',
      text: 'DNA is written with four letters, A, C, G and T, so partial matches are everywhere: the kind of text where the naive way rereads the most and a firm limit of about 2(n + m) comparisons pays off.',
    },
  ],

  interview: [
    {
      id: 'kmp-never-back',
      level: 'intermediate',
      type: 'concept',
      question: 'Why does the KMP algorithm never need to move back in the text, and why does that make it O(n + m)?',
      expects:
        'The matched letters are a start of the pattern, so they are known without rereading. After a mismatch, the failure function gives the nearest shift that can still match, with table[k − 1] letters already matched, so only k changes. Each comparison moves i on or lowers k: at most 2n, plus about 2m for the table.',
      approach: 'Start from what you know about the text after k letters have matched, then count comparisons by what each does to i and k.',
      steps: [
        'After k matched letters, the text there equals the pattern’s first k letters.',
        'The nearest shift that can still match keeps table[k − 1] of them, so i can stay.',
        'Each comparison moves i on or lowers k, each at most n times.',
      ],
      why: 'Every shift skipped would need a longer piece that is both a start and an ending, and the table says there is none.',
      alternatives: ['Hashing every window, as the next lesson does, is O(n + m) on average but not in the worst case.'],
      hints: ['What do you already know about the text letters you have matched?', 'Which shifts in between could match?'],
      followUps: ['What is the failure function of aabaab?', 'How would you find matches that overlap?'],
    },
    {
      id: 'kmp-table-trace',
      level: 'intermediate',
      type: 'output',
      question: 'What does this code print?',
      snippet: {
        javascript: `function buildTable(pattern) {
  const table = [0]
  let k = 0
  let i = 1
  while (i < pattern.length) {
    if (pattern[i] === pattern[k]) {
      k++
      table.push(k)
      i++
    } else if (k > 0) {
      k = table[k - 1]
    } else {
      table.push(0)
      i++
    }
  }
  return table
}

console.log(buildTable('aabaab').join(', '))
`,
      },
      expects: 'It prints 0, 1, 0, 1, 2, 3. The second a gives 1, the b falls back to 0, then a, a, b match the first three letters again: 1, 2, 3.',
      approach: 'Keep i and k on paper and write down each value pushed.',
      steps: [
        'Letter 1, a, matches letter 0: push 1.',
        'Letter 2, b, differs from letter 1: k falls to 0. b differs from letter 0 too: push 0.',
        'Letters 3 to 5, a, a, b, match letters 0 to 2: push 1, 2 and 3.',
      ],
      why: 'Each value is the longest proper prefix that is also an ending: aab both starts and ends aabaab, so the last value is 3.',
      alternatives: ['Check each start by hand: list its proper prefixes and its endings and find the longest in both.'],
      hints: ['When does k fall back, and to what?', 'The last three letters of aabaab are aab.'],
      followUps: ['What is the smallest piece that aabaab repeats?', 'What would the table of aaaa be?'],
    },
    {
      id: 'kmp-repeat',
      level: 'advanced',
      type: 'coding',
      question:
        'Given a string s, return the length of the shortest piece that, written again and again, makes exactly s. For abcabcabc it is 3. For abcab it is 5: only the whole string works. Write it as a function `repeatLength(s)`.',
      expects:
        'Use the failure function. If its last value is t, the shortest possible piece has n − t letters. If n − t divides n exactly, s is that piece repeated; otherwise the answer is n. O(n) time and memory.',
      approach: 'If s is a piece of length p repeated, s without its first p letters equals s without its last p: a long start that is also an ending.',
      steps: [
        'Build the failure function of s and let t be its last value.',
        'p = n − t is the smallest step at which s lines up with itself.',
        'If n % p is 0, return p. Otherwise return n.',
      ],
      code: {
        javascript: `function buildTable(pattern) {
  const table = [0]
  let k = 0
  let i = 1
  while (i < pattern.length) {
    if (pattern[i] === pattern[k]) {
      k++
      table.push(k)
      i++
    } else if (k > 0) {
      k = table[k - 1]
    } else {
      table.push(0)
      i++
    }
  }
  return table
}

function repeatLength(s) {
  const table = buildTable(s)
  const n = s.length
  const p = n - table[n - 1]
  if (n % p === 0) {
    return p
  }
  return n
}

console.log(repeatLength('abcabcabc'))
console.log(repeatLength('abcab'))
console.log(repeatLength('aaaa'))
`,
      },
      why: 'A start of length t that is also an ending means s lines up with itself when moved p = n − t places. If p divides n, every block of p letters equals the next; t is the longest, so p is the shortest.',
      complexity: { time: 'O(n) to build the table.', space: 'O(n) for the table.' },
      alternatives: ['Try every length p that divides n and compare s with its first p letters repeated: O(n) per length.'],
      hints: ['What is the last value of the table of abcabcabc?', 'abcabcabc moved 3 places lines up with itself.', 'Return n − table[n − 1] when it divides n.'],
      run: {
        kind: 'function',
        functionName: 'repeatLength',
        starter: {
          javascript: `function repeatLength(s) {
  // Return the length of the shortest piece that, written again and again, makes exactly s
  return 0
}
`,
        },
        tests: [
          { args: ['abcabcabc'], returns: 3 },
          { args: ['abcab'], returns: 5 },
          { args: ['aaaa'], returns: 1 },
          { args: ['a'], returns: 1 },
          { args: ['abab'], returns: 2 },
          { args: ['abaaba'], returns: 3 },
        ],
      },
      followUps: ['What does the table of abcab end with, and why is the answer 5?', 'How many times is the piece repeated?'],
    },
  ],

  exercises: [
    {
      id: 'kmp-build-table',
      title: 'Build the failure function',
      level: 'intermediate',
      kind: 'function',
      functionName: 'buildTable',
      prompt: [
        'Write `buildTable(pattern)`, which returns the failure function: for each start of the pattern, the length of its longest proper prefix that is also an ending of it. The first value is always 0.',
      ],
      examples: [
        { input: "buildTable('ababc')", output: '[0, 0, 1, 2, 0]' },
        { input: "buildTable('aaaa')", output: '[0, 1, 2, 3]' },
      ],
      constraints: ['The pattern has 1 to 20 small letters.'],
      starter: {
        javascript: `function buildTable(pattern) {
  const table = []
  for (let i = 0; i < pattern.length; i++) {
    table.push(0)
  }
  return table
}
`,
      },
      tests: [
        { args: ['ababc'], returns: [0, 0, 1, 2, 0] },
        { args: ['a'], returns: [0] },
        { args: ['aaaa'], returns: [0, 1, 2, 3] },
        { args: ['abcd'], returns: [0, 0, 0, 0] },
        { args: ['aabaab'], returns: [0, 1, 0, 1, 2, 3] },
        { args: ['abacabab'], returns: [0, 0, 1, 0, 1, 2, 3, 2] },
      ],
      hints: [
        'For each start, try lengths from the longest down to 1, comparing that many first letters with that many last letters.',
        'For the fast way, keep k, the length of the start matched so far, and compare pattern[i] with pattern[k].',
        'On a mismatch with k above 0, set k to table[k − 1] and compare again. With k at 0, push 0 and move on.',
      ],
      solutions: [
        {
          title: 'Try every length, longest first',
          code: {
            javascript: `function buildTable(pattern) {
  const table = []
  for (let end = 0; end < pattern.length; end++) {
    const piece = pattern.slice(0, end + 1)
    let best = 0
    for (let length = end; length > 0; length--) {
      if (piece.slice(0, length) === piece.slice(piece.length - length)) {
        best = length
        break
      }
    }
    table.push(best)
  }
  return table
}
`,
          },
          explanation:
            'For each start, try every shorter length, longest first, comparing its first and last letters with slice. The first length that agrees is the answer, or 0 if none does. It follows the definition word for word, which makes it a good check for the fast way.',
          complexity: { time: 'O(m³): m starts, up to m lengths each, and each comparison of slices up to m letters.', space: 'O(m) for the table and the slices.' },
        },
        {
          title: 'Search the pattern against itself',
          code: {
            javascript: `function buildTable(pattern) {
  const table = [0]
  let k = 0
  let i = 1
  while (i < pattern.length) {
    if (pattern[i] === pattern[k]) {
      k++
      table.push(k)
      i++
    } else if (k > 0) {
      k = table[k - 1]
    } else {
      table.push(0)
      i++
    }
  }
  return table
}
`,
          },
          explanation:
            'k is the length of the start that matches the letters just before i. If the next letters agree, it grows by one. If not, fall back to table[k − 1], already in the table because it is shorter. Each comparison moves i on or lowers k: at most about 2m.',
          complexity: { time: 'O(m).', space: 'O(m) for the table.' },
        },
      ],
    },
    {
      id: 'kmp-find-all',
      title: 'Every place the pattern starts',
      level: 'intermediate',
      kind: 'function',
      functionName: 'findAll',
      prompt: [
        'Write `findAll(text, pattern)`, which returns every position where the pattern starts in the text, smallest first, overlapping matches included, or `[]`. Try the KMP algorithm.',
      ],
      examples: [
        { input: "findAll('abababcab', 'ababc')", output: '[2]' },
        { input: "findAll('aaaaaa', 'aaa')", output: '[0, 1, 2, 3]', note: 'The matches overlap.' },
      ],
      constraints: ['The text has 1 to 30 letters and spaces, the pattern 1 to 10.'],
      starter: {
        javascript: `function findAll(text, pattern) {
  const found = []
  const first = text.indexOf(pattern)
  if (first !== -1) {
    found.push(first)
  }
  return found
}
`,
      },
      tests: [
        { args: ['abababcab', 'ababc'], returns: [2] },
        { args: ['aaaaaa', 'aaa'], returns: [0, 1, 2, 3] },
        { args: ['abc', 'abcd'], returns: [] },
        { args: ['a', 'a'], returns: [0] },
        { args: ['baaaab', 'aaa'], returns: [1, 2] },
        { args: ['the cat sat', 'at'], returns: [5, 9] },
      ],
      hints: [
        'indexOf only gives the first place.',
        'Keep i in the text and k letters matched. When k reaches the pattern’s length, record i − k.',
        'After a match, set k to table[k − 1], not 0, so that overlapping matches are found.',
      ],
      solutions: [
        {
          title: 'The naive way: every shift',
          code: {
            javascript: `function findAll(text, pattern) {
  const found = []
  for (let shift = 0; shift + pattern.length <= text.length; shift++) {
    let j = 0
    while (j < pattern.length && text[shift + j] === pattern[j]) {
      j++
    }
    if (j === pattern.length) {
      found.push(shift)
    }
  }
  return found
}
`,
          },
          explanation: 'Put the pattern at every shift and compare until a mismatch. Simple, but on texts full of near-misses it rereads letters many times.',
          complexity: { time: 'O(n × m) in the worst case.', space: 'O(1) besides the list of places.' },
        },
        {
          title: 'The KMP algorithm',
          code: {
            javascript: `function findAll(text, pattern) {
  const table = [0]
  let k = 0
  for (let i = 1; i < pattern.length; i++) {
    while (k > 0 && pattern[i] !== pattern[k]) {
      k = table[k - 1]
    }
    if (pattern[i] === pattern[k]) {
      k++
    }
    table.push(k)
  }

  const found = []
  k = 0
  for (let i = 0; i < text.length; i++) {
    while (k > 0 && text[i] !== pattern[k]) {
      k = table[k - 1]
    }
    if (text[i] === pattern[k]) {
      k++
    }
    if (k === pattern.length) {
      found.push(i - k + 1)
      k = table[k - 1]
    }
  }
  return found
}
`,
          },
          explanation:
            'The lesson’s algorithm written with for loops: the inner while does all the falling back for one letter. A match ends at i, so it starts at i − k + 1, and k falls to table[k − 1] so that an overlapping match can follow.',
          complexity: { time: 'O(n + m).', space: 'O(m) for the table.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'kmp',
    input: { text: 'abababcab', pattern: 'ababc' },
    intro: 'The lesson’s example: first the table, built by sliding the pattern along itself, then the search. Watch the mismatch at text letter 4: the pattern jumps to shift 2 and i stays put.',
  },

  experiment: {
    visualizer: 'kmp',
    intro: 'Choose a text and a pattern and run the search. The count at the end sets KMP’s comparisons beside the naive way’s on the same text.',
    tasks: [
      'Choose "The slow case for the naive way". Predict which method makes fewer comparisons, and roughly how many fewer. Then check the count.',
      'Type the pattern aaa and the text aaaaaa. Write down the table, and predict how many matches there are and where. Then run it.',
      'Choose "A table of zeros". Predict whether any number in the table of cat is above 0, and whether KMP beats the naive way here. Then check.',
      'Type a pattern longer than the text. Predict how many comparisons the search makes, then run it.',
    ],
  },

  quiz: [
    {
      id: 'kmp-quiz-meaning',
      type: 'choice',
      question: 'The failure function of aaaa is 0, 1, 2, 3. What does its last value, 3, say?',
      options: [
        { text: 'The longest proper prefix of aaaa that is also an ending of it has 3 letters: aaa.', correct: true, why: 'That is the definition: aaa both starts and ends aaaa, and the whole string does not count.' },
        { text: 'After a mismatch, move i back 3 places in the text.', why: 'KMP never moves i back. The 3 is how many matched letters are kept, which is what lets i stay put.' },
        { text: 'After a mismatch, slide the pattern 3 places to the right.', why: 'It says how many letters to keep, not how far to move: keeping 3 of 4 moves the pattern 1 place.' },
        { text: 'The pattern has been found 3 times in the text so far.', why: 'The table is built from the pattern alone, before the text is read, so it knows nothing about the text.' },
      ],
    },
    {
      id: 'kmp-quiz-table',
      type: 'output',
      question: 'What does this code print?',
      code: {
        javascript: `function buildTable(pattern) {
  const table = [0]
  let k = 0
  let i = 1
  while (i < pattern.length) {
    if (pattern[i] === pattern[k]) {
      k++
      table.push(k)
      i++
    } else if (k > 0) {
      k = table[k - 1]
    } else {
      table.push(0)
      i++
    }
  }
  return table
}

console.log(buildTable('aabaa').join(', '))
`,
      },
      answer: ['0, 1, 0, 1, 2'],
      why: 'The second a matches the first: 1. The b falls back to 0 and gets 0. Then a, a match the first two letters: 1, 2, because aa both starts and ends aabaa.',
    },
    {
      id: 'kmp-quiz-overlap',
      type: 'blank',
      question: 'Fill in the gap so that the code prints every place aa starts in aaaa, overlapping matches included.',
      code: {
        javascript: `const pattern = 'aa'
const text = 'aaaa'
const table = [0, 1]
const found = []
let i = 0
let k = 0
while (i < text.length) {
  if (text[i] === pattern[k]) {
    i++
    k++
    if (k === pattern.length) {
      found.push(i - k)
      k = ___
    }
  } else if (k > 0) {
    k = table[k - 1]
  } else {
    i++
  }
}
console.log(found.join(', '))
`,
      },
      answers: ['table[k - 1]', 'table[k-1]', 'table[pattern.length - 1]', 'table[pattern.length-1]'],
      prints: ['0, 1, 2'],
      why: 'Right after a match, table[k − 1] is the table’s last value, here 1: one a can start the next match. Setting k to 0 would find only 0 and 2.',
    },
    {
      id: 'kmp-quiz-restart',
      type: 'bug',
      question: 'This search should find ababc once in abababcab, at position 2. It finds nothing. Which line is wrong?',
      code: {
        javascript: `const pattern = 'ababc'
const text = 'abababcab'
const table = [0, 0, 1, 2, 0]
let i = 0
let k = 0
let matches = 0
while (i < text.length) {
  if (text[i] === pattern[k]) {
    i++
    k++
    if (k === pattern.length) {
      matches++
      k = table[k - 1]
    }
  } else if (k > 0) {
    k = 0
  } else {
    i++
  }
}
console.log('matches: ' + matches)
`,
      },
      line: 16,
      fixed: {
        javascript: `const pattern = 'ababc'
const text = 'abababcab'
const table = [0, 0, 1, 2, 0]
let i = 0
let k = 0
let matches = 0
while (i < text.length) {
  if (text[i] === pattern[k]) {
    i++
    k++
    if (k === pattern.length) {
      matches++
      k = table[k - 1]
    }
  } else if (k > 0) {
    k = table[k - 1]
  } else {
    i++
  }
}
console.log('matches: ' + matches)
`,
      },
      fixedPrints: ['matches: 1'],
      why: 'After abab matched and c failed, the last two letters, ab, were still a good start. Setting k to 0 forgets them, and as i never moves back, the match at 2 is lost. k must become table[k − 1], here 2.',
    },
    {
      id: 'kmp-quiz-order',
      type: 'order',
      question: 'Put what happens when KMP looks for ababc in abababcab in order.',
      steps: [
        'Build the table 0, 0, 1, 2, 0 from ababc alone.',
        'Match the first four letters of the text, abab.',
        'Meet a mismatch at text letter 4 and keep 2 matched letters.',
        'Match a, b and c at text letters 4, 5 and 6.',
        'Record a match at position 2.',
      ],
      why: 'The search needs the table, so it comes first. Then the text is read once: four matches, a fall back that keeps ab, three more matches, and the match at 2.',
    },
    {
      id: 'kmp-quiz-cost',
      type: 'choice',
      question: 'Why does the KMP search make at most about 2n comparisons for a text of n letters?',
      options: [
        { text: 'Each comparison either moves i on, at most n times, or lowers k, which can only fall as often as it rose.', correct: true, why: 'k rises only when i moves on, so it falls at most n times. n moves plus n falls is 2n.' },
        { text: 'Because the table makes every comparison succeed.', why: 'Comparisons still fail; the table only says what to do when one does. The 2n counts the failures too.' },
        { text: 'Because it skips half of the letters in the text.', why: 'It skips none: every letter is compared at least once. It avoids comparing the same letter many times.' },
        { text: 'Because the pattern is never longer than half of the text.', why: 'The pattern can be any length. The limit of 2n holds whatever its length.' },
      ],
    },
  ],

  takeaways: [
    'After k letters match, the text there equals the pattern’s first k letters, so it never needs reading again.',
    'The failure function stores, for each start of the pattern, its longest proper prefix that is also an ending.',
    'On a mismatch, k becomes table[k − 1] and i stays put; after a full match, k becomes table[m − 1].',
    'The KMP algorithm takes O(n + m) time and O(m) memory, on any text.',
    'Its gain is a promise about the worst case: on ordinary text it does about the same work as the naive way.',
  ],

  related: [
    { lesson: 'pattern-matching-intro', why: 'The naive way, whose rereading the KMP algorithm removes.' },
    { lesson: 'rabin-karp', why: 'A different idea: compare a number worked out from each window before comparing letters.' },
    { lesson: 'z-algorithm', why: 'Another table that gives O(n + m) matching, built by comparing the string with its own start.' },
    { lesson: 'tries-intro', why: 'A structure for looking up many words at once, letter by letter.' },
  ],
}
