// Lesson 7 of "Dynamic programming". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'longest-common-subsequence',
  module: 'dynamic-programming',
  title: 'The longest common subsequence',
  summary:
    'The longest common subsequence of two words is the longest run of letters both contain in the same order; a table with one place for each pair of letters finds it in O(m × n) and spells it by walking back.',

  terms: [
    {
      term: 'subsequence',
      meaning: 'What is left of a word or a list after taking away some of its items, from none to all, without changing the order of the rest. The items kept need not be next to each other.',
    },
    {
      term: 'longest common subsequence',
      meaning: 'The longest subsequence that two words, or two lists, both have. There can be more than one of the same length.',
    },
    {
      term: 'LCS',
      meaning: 'Short for longest common subsequence: the sequence itself, or its length.',
    },
  ],

  intro: [
    'Cross out some letters of a word and read what is left: from PLANET you can get PLAN, PANT or LET. Each is a **subsequence**: some of the letters, in their original order, not always next to each other.',
    'Two words can share subsequences. This lesson finds the longest one two words share, with the second table of this module that has two sizes: one row for each letter of the first word, one column for each letter of the second.',
  ],

  why: [
    'Comparing two versions of a file is the everyday case. A tool that shows what changed needs the lines that stayed the same, in the same order; every other line was added or removed. The most lines that stayed is the **longest common subsequence** of the two files, taking each line as one letter.',
    'Trying every subsequence of one word and checking it in the other is hopeless: each letter can be kept or crossed out, so a word of n letters has 2ⁿ subsequences. The table needs one place for every pair of letters.',
  ],

  analogy: [
    'Two friends each kept a diary of the films they watched this year, in order. You want the longest list of films they both saw in the same order. You lay the diaries side by side and draw a chart: one row for each film in the first diary, one column for each film in the second.',
    'In each square you write one number: how many films the two diaries share, in order, up to that row and that column. Each number is worked out from squares already written above and to the left, so nothing is worked out twice, and the bottom right square holds the answer.',
  ],

  beginner: [
    'The worked example is ABCBDA and BDCABA. BCBA is a subsequence of both: in ABCBDA keep letters 2, 3, 4 and 6, and in BDCABA keep letters 1, 3, 5 and 6. No subsequence of 5 letters is in both, so their **LCS** has 4 letters. A subsequence keeps order, so BACB is not one of ABCBDA, although every letter is there.',
    '**The slow way.** Look at the last letter of each word. If they are equal, they can be matched: the answer is 1 plus the answer for both words without their last letter. If they differ, at least one of them is not in the answer, so try dropping each in turn and keep the larger.',
    {
      type: 'code',
      code: {
        javascript: `const a = 'ABCBDA'
const b = 'BDCABA'
let calls = 0

function lcs(i, j) {
  calls = calls + 1
  if (i === 0 || j === 0) {
    return 0
  }
  if (a[i - 1] === b[j - 1]) {
    return 1 + lcs(i - 1, j - 1)
  }
  return Math.max(lcs(i - 1, j), lcs(i, j - 1))
}

console.log(lcs(6, 6) + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 4 after 119 calls.',
    },
    '`lcs(i, j)` is the answer for the first i letters of `a` and the first j letters of `b`, and an empty word is the base case. Different letters make two calls, and both of those can reach the same smaller question, so the calls repeat.',
    '**Writing the answers down.** With a memo keyed by `i + "," + j`, each question is worked out once.',
    {
      type: 'code',
      code: {
        javascript: `const a = 'ABCBDA'
const b = 'BDCABA'
const memo = new Map()
let calls = 0

function lcs(i, j) {
  calls = calls + 1
  const key = i + ',' + j
  if (memo.has(key)) {
    return memo.get(key)
  }
  let answer = 0
  if (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      answer = 1 + lcs(i - 1, j - 1)
    } else {
      answer = Math.max(lcs(i - 1, j), lcs(i, j - 1))
    }
  }
  memo.set(key, answer)
  return answer
}

console.log(lcs(6, 6) + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 4 after 38 calls.',
    },
    '**The table.** Tabulation fills every answer in order instead. Row i is for the first i letters of ABCBDA and column j for the first j letters of BDCABA. Row 0 and column 0 are for no letters at all, so they hold 0: an empty word has nothing in common with anything. Each other place looks at its two letters:',
    {
      type: 'list',
      items: [
        'Equal letters: take the place up and to the left, the diagonal, and add 1.',
        'Different letters: copy the larger of the place above and the place to the left.',
      ],
    },
    {
      type: 'table',
      caption: 'The table for ABCBDA (rows) and BDCABA (columns)',
      head: ['Letters', 'none', 'B', 'D', 'C', 'A', 'B', 'A'],
      rows: [
        ['none', '0', '0', '0', '0', '0', '0', '0'],
        ['A', '0', '0', '0', '0', '1', '1', '1'],
        ['B', '0', '1', '1', '1', '1', '2', '2'],
        ['C', '0', '1', '1', '2', '2', '2', '2'],
        ['B', '0', '1', '1', '2', '2', '3', '3'],
        ['D', '0', '1', '2', '2', '2', '3', '3'],
        ['A', '0', '1', '2', '2', '3', '3', '4'],
      ],
    },
    'Row 4 (the second B) at column 5 (the second B): the letters are equal, so take the diagonal, 2, and add 1: 3. Row 5 (D) at column 5 (B): they differ, so copy the larger of above, 3, and left, 2. The bottom right place, 4, is the length. The table has 7 × 7 = 49 places; the memo answered only the questions it needed.',
    '**Walking back.** To spell the answer, start at the bottom right. Equal letters belong to it: write the letter in front of the ones found so far and go diagonally. Different letters: go towards the larger of above and left, going up on a tie. Stop at row 0 or column 0. Here A and A match; D and B differ, so go up; B and B match; C and A differ, so go left; C and C match; B and D differ, so go left; B and B match. The letters taken, in order: BCBA.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the diaries',
      text: 'Each square of the chart is written once, from squares already filled above and to the left. The bottom right square says how many films the friends share in order; walking back through the chart names them.',
    },
  ],

  technical: [
    'For words a of length m and b of length n, let L[i][j] be the LCS length of the first i letters of a and the first j letters of b. L[i][0] = L[0][j] = 0. For i, j ≥ 1: L[i][j] = L[i − 1][j − 1] + 1 when a[i − 1] = b[j − 1], and max(L[i − 1][j], L[i][j − 1]) otherwise. The answer is L[m][n].',
    'Why the rules are right, by optimal substructure. If the last letters are equal, some LCS ends by matching them: any common subsequence that does not can drop its last letter and use the pair instead, without getting shorter. If they differ, they cannot be matched to each other, so at least one of them is unused, and the answer is the answer without it.',
    'The rows can be filled top to bottom and each row left to right, because every place reads only places above it or to its left. The length alone needs just two rows, O(min(m, n)) memory if the shorter word gives the columns; spelling it needs the whole table, to walk back through.',
    'There can be several longest common subsequences. AXBY and XAYB share AB, AY, XB and XY, all of length 2. The rule for ties decides which one the walk back spells; this lesson’s rule, up on a tie, gives AB. A common subsequence is not a common substring: a substring must be letters next to each other, and its table puts 0, not the larger neighbour, where letters differ.',
    'Cost: (m + 1) × (n + 1) places, each from at most two others: O(m × n) time and memory, against 2ᵐ subsequences of a for trying everything. The memo version saves most on words with little in common, where the slow way branches at every place:',
    {
      type: 'code',
      code: {
        javascript: `const a = 'ABCDEFGHIJ'
const b = 'KLMNOPQRST'
let calls = 0

function slow(i, j) {
  calls = calls + 1
  if (i === 0 || j === 0) {
    return 0
  }
  if (a[i - 1] === b[j - 1]) {
    return 1 + slow(i - 1, j - 1)
  }
  return Math.max(slow(i - 1, j), slow(i, j - 1))
}

console.log(slow(10, 10) + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 0 after 369511 calls.',
    },
    'Ten letters each, no letter shared, and 369,511 calls. The table for the same words has 11 × 11 = 121 places.',
  ],

  figures: [
    {
      figure: 'common-letters',
      caption: 'ABCBDA above BDCABA. The B, C, B and A of each are joined by lines that never cross: that is what keeping the same order means. Four letters, so the LCS has length 4.',
    },
  ],

  walkthrough: {
    intro: 'The table for ABCBDA and BDCABA, then the walk back that spells BCBA. Watch which place each new place reads, and which way the walk goes from each place.',
    code: {
      javascript: `function lcs(a, b) {
  const table = []
  for (let i = 0; i <= a.length; i++) {
    table.push([])
    for (let j = 0; j <= b.length; j++) {
      if (i === 0 || j === 0) {
        table[i].push(0)
      } else if (a[i - 1] === b[j - 1]) {
        table[i].push(table[i - 1][j - 1] + 1)
      } else {
        table[i].push(Math.max(table[i - 1][j], table[i][j - 1]))
      }
    }
  }
  let letters = ''
  let i = a.length
  let j = b.length
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      letters = a[i - 1] + letters
      i = i - 1
      j = j - 1
    } else if (table[i - 1][j] >= table[i][j - 1]) {
      i = i - 1
    } else {
      j = j - 1
    }
  }
  return letters
}

const letters = lcs('ABCBDA', 'BDCABA')
console.log('Length: ' + letters.length)
console.log('Letters: ' + letters)
`,
    },
    steps: [
      { lines: [32], text: 'Find an LCS of ABCBDA and BDCABA.' },
      { lines: [1, 4], text: 'One row for each number of letters of a, from 0 to 6.' },
      { lines: [5, 7], text: 'For each column j from 0 to 6. Row 0 and column 0 are for no letters, so they hold 0.' },
      { lines: [8, 9], text: 'Equal letters: the diagonal plus 1. Row 1, column 4 is A and A: 0 + 1 = 1.' },
      { lines: [10, 11], text: 'Different letters: the larger of above and left. Row 5, column 5 is D and B: the larger of 3 and 2 is 3.' },
      { lines: [15, 18], text: 'The table is full. Start the walk at row 6, column 6, with no letters yet.' },
      { lines: [19, 22], text: 'A and A are equal: put A in front of letters and go diagonally, to row 5, column 5.' },
      { lines: [23, 24], text: 'D and B differ, and above (3) is at least left (2): go up, to row 4.' },
      { lines: [19, 22], text: 'B and B are equal: letters is BA. Go to row 3, column 4.' },
      { lines: [25, 26], text: 'C and A differ, and left (2) is larger than above (1): go left. C and C then match, giving CBA.' },
      { lines: [18, 28], text: 'B and D differ, so go left; B and B match, giving BCBA, and j reaches 0, which ends the loop.' },
      { lines: [29], text: 'Hand back the letters found: BCBA.' },
      { lines: [33, 34], text: 'Print the length and the letters.' },
    ],
    output: ['Length: 4', 'Letters: BCBA'],
  },

  complexity: {
    time: {
      summary: 'O(m × n) for words of m and n letters: one place for every pair of letters. The badge means quadratic for two words of the same length n.',
      best: 'There is no lucky pair of words: every one of the (m + 1) × (n + 1) places is filled, even for two equal words.',
      average: 'Every place is filled once, from one or two others.',
      worst: 'The same (m + 1) × (n + 1) places. The walk back adds at most m + n steps.',
      growth: { best: 'quadratic', average: 'quadratic', worst: 'quadratic' },
      why: [
        'Each place is one comparison of two letters and one addition or one larger-of-two.',
        'Twice as many letters in both words means four times the places.',
      ],
    },
    space: {
      summary: 'O(m × n) for the whole table, which spelling the answer needs; two rows are enough for the length alone.',
      growth: 'quadratic',
      why: ['The walk back may visit any place, so the table is kept whole.', 'Each row reads only the row above, so the length alone needs two rows.'],
    },
  },

  prosCons: {
    pros: [
      'Finds the true longest common subsequence in O(m × n), against 2ⁿ subsequences for trying them all.',
      'The same table gives the length and, by walking back, the letters.',
      'Works for any lists, not only letters: lines of a file, words of a sentence.',
    ],
    cons: [
      'Two long files make a huge table: two files of 100,000 lines would need ten billion places.',
      'Gives one answer of several; which one depends on how ties are broken.',
      'Spelling the answer needs the whole table in memory.',
    ],
  },

  mistakes: [
    {
      title: 'Adding 1 to the larger neighbour on a match',
      text: 'On equal letters the answer is the diagonal plus 1, not the larger of above and left plus 1. Those places may already have used one of the two letters, so it is counted twice: AA and A would give 2, although A has only one letter.',
    },
    {
      title: 'Forgetting the empty row and column',
      text: 'Without row 0 and column 0, the first letters have no place above or to the left to read, and the code reads outside the table. The empty row and column make every place, including the first, follow the same two rules.',
      wrong: {
        javascript: `const a = 'AB'
const b = 'B'
const table = []
for (let i = 0; i < a.length; i++) {
  table.push([])
  for (let j = 0; j < b.length; j++) {
    if (a[i] === b[j]) {
      table[i].push(table[i - 1][j - 1] + 1)
    } else {
      table[i].push(Math.max(table[i - 1][j], table[i][j - 1]))
    }
  }
}
console.log(table[1][0])
`,
      },
      right: {
        javascript: `const a = 'AB'
const b = 'B'
const table = []
for (let i = 0; i <= a.length; i++) {
  table.push([])
  for (let j = 0; j <= b.length; j++) {
    if (i === 0 || j === 0) {
      table[i].push(0)
    } else if (a[i - 1] === b[j - 1]) {
      table[i].push(table[i - 1][j - 1] + 1)
    } else {
      table[i].push(Math.max(table[i - 1][j], table[i][j - 1]))
    }
  }
}
console.log(table[2][1])
`,
      },
    },
    {
      title: 'Mixing up subsequence and substring',
      text: 'A substring is letters next to each other; a subsequence may skip letters. ABCBDA and BDCABA share the substring AB of length 2, but the subsequence BCBA of length 4. Check which one a problem asks for.',
    },
  ],

  applications: [
    {
      title: 'Comparing files',
      text: 'Tools that show the changes between two versions of a file, such as diff, look for the lines the versions have in common in the same order. The lines outside that common part are shown as removed or added.',
    },
    {
      title: 'Comparing DNA',
      text: 'DNA is written as long words in the letters A, C, G and T. Biologists compare two of them with tables filled in the same way, with scores for matches and gaps, to see how closely they are related.',
    },
    {
      title: 'Merging changes',
      text: 'When two people edit the same file, version control tools find what both versions kept from the original, so that the two sets of changes can be combined.',
    },
  ],

  interview: [
    {
      id: 'longest-common-subsequence-rule',
      level: 'beginner',
      type: 'concept',
      question: 'In the LCS table, why does a match read the diagonal, while two different letters read the larger of above and left?',
      expects:
        'A match can always be used: some LCS ends by pairing the two equal last letters, so the answer is 1 + the answer without both. Two different letters cannot both end the common part, so one is unused, and the answer is the better of dropping either.',
      approach: 'Think about the last letter of each word, and ask whether both, one or neither can be in the answer.',
      steps: [
        'L[i][j] is the LCS length of the first i letters of one word and the first j of the other.',
        'Equal last letters: pairing them never loses, so L[i][j] = L[i − 1][j − 1] + 1.',
        'Different last letters: one is unused, so L[i][j] = max(L[i − 1][j], L[i][j − 1]).',
      ],
      why: 'Every case either uses the last pair or drops a letter, so the rules cover every common subsequence, and the table finds the longest.',
      alternatives: [],
      hints: ['Can a common subsequence end with both last letters if they differ?', 'What does the diagonal place stand for?'],
      followUps: ['What changes for the longest common substring?'],
    },
    {
      id: 'longest-common-subsequence-deletions',
      level: 'intermediate',
      type: 'coding',
      question: 'Return the fewest letters you must delete from two words, from either or both, to make them the same. Write it as a function `deletions(a, b)`.',
      expects: 'The letters kept form a common subsequence, so keep an LCS and delete the rest: m + n − 2 × LCS. O(m × n) time; two rows are enough.',
      approach: 'Ask what the letters left over have in common, then reuse the LCS table.',
      steps: [
        'Whatever is left of both words is a common subsequence.',
        'To delete the fewest, keep the longest one: an LCS.',
        'Each word loses its letters outside the LCS: (m − L) + (n − L).',
      ],
      code: {
        javascript: `function deletions(a, b) {
  let above = []
  for (let j = 0; j <= b.length; j++) {
    above.push(0)
  }
  for (let i = 1; i <= a.length; i++) {
    const row = [0]
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        row.push(above[j - 1] + 1)
      } else {
        row.push(Math.max(above[j], row[j - 1]))
      }
    }
    above = row
  }
  return a.length + b.length - 2 * above[b.length]
}

console.log(deletions('SEA', 'EAT'))
`,
      },
      why: 'The two words become equal exactly when what is left is a common subsequence, so the fewest deletions keep the longest one.',
      complexity: { time: 'O(m × n).', space: 'O(n): two rows.' },
      alternatives: ['Fill a table of deletions directly: equal letters cost nothing, different letters cost 1 + the smaller of dropping either.'],
      hints: ['What do the two words have in common after the deletions?', 'SEA and EAT keep EA: how many letters go?'],
      run: {
        kind: 'function',
        functionName: 'deletions',
        starter: {
          javascript: `function deletions(a, b) {
  // Return the fewest letters to delete from a and b, together, so that they become the same
  return 0
}
`,
        },
        tests: [
          { args: ['SEA', 'EAT'], returns: 2 },
          { args: ['', ''], returns: 0 },
          { args: ['ABC', ''], returns: 3 },
          { args: ['abc', 'abc'], returns: 0 },
          { args: ['AB', 'BA'], returns: 2 },
          { args: ['leetcode', 'etco'], returns: 4 },
        ],
      },
      followUps: ['What if each deletion had a different cost per letter?'],
    },
    {
      id: 'longest-common-subsequence-walk',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `const a = 'ABAB'
const b = 'BABA'
const t = []
for (let i = 0; i <= a.length; i++) {
  t.push([])
  for (let j = 0; j <= b.length; j++) {
    if (i === 0 || j === 0) {
      t[i].push(0)
    } else if (a[i - 1] === b[j - 1]) {
      t[i].push(t[i - 1][j - 1] + 1)
    } else {
      t[i].push(Math.max(t[i - 1][j], t[i][j - 1]))
    }
  }
}
let letters = ''
let i = 4
let j = 4
while (i > 0 && j > 0) {
  if (a[i - 1] === b[j - 1]) {
    letters = a[i - 1] + letters
    i = i - 1
    j = j - 1
  } else if (t[i - 1][j] >= t[i][j - 1]) {
    i = i - 1
  } else {
    j = j - 1
  }
}
console.log(t[4][4] + ' ' + letters)
`,
      },
      expects: 'It prints 3 ABA. The length is 3, and both ABA and BAB are common subsequences; the walk goes up on the first tie, which leads to ABA.',
      approach: 'Fill the last row or two of the table, then follow the walk from the bottom right, remembering the rule for ties.',
      steps: [
        'B and A differ at (4, 4); above and left are both 3, so the walk goes up.',
        'A and A match at (3, 4): A. Then B and B at (2, 3): BA. Then A and A at (1, 2): ABA.',
        'i reaches 0, so the loop stops: it prints 3 ABA.',
      ],
      why: 'The table fixes the length; only the tie rule decides which of the two answers is spelled.',
      alternatives: [],
      hints: [
        'Work out the length first: how long is the longest common subsequence of ABAB and BABA?',
        'What are t[3][4] and t[4][3]?',
        'Both are 3, so on that tie the walk goes up, to the last A of ABAB.',
      ],
      followUps: ['What would it print if ties went left?'],
    },
  ],

  exercises: [
    {
      id: 'longest-common-subsequence-length',
      title: 'How long is the LCS?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'lcsLength',
      prompt: ['Write `lcsLength(a, b)`: the number of letters in a longest common subsequence of the words `a` and `b`. Either word may be empty.'],
      examples: [
        { input: "lcsLength('ABCBDA', 'BDCABA')", output: '4', note: 'BCBA.' },
        { input: "lcsLength('ABC', 'XYZ')", output: '0' },
      ],
      constraints: ['Each word has 0 to 30 capital letters.'],
      starter: {
        javascript: `function lcsLength(a, b) {
  // Your code here
  return 0
}
`,
      },
      tests: [
        { args: ['ABCBDA', 'BDCABA'], returns: 4 },
        { args: ['ABC', 'XYZ'], returns: 0 },
        { args: ['', 'ABC'], returns: 0 },
        { args: ['CAT', 'CAT'], returns: 3 },
        { args: ['A', 'BAB'], returns: 1 },
        { args: ['AGGTAB', 'GXTXAYB'], returns: 4 },
      ],
      hints: [
        'Compare the last letters. Equal: 1 + the answer without both. Different: the larger of dropping one or the other.',
        'Fill a table with an extra row and column of 0s for the empty word.',
        'table[i][j] = table[i − 1][j − 1] + 1 on a match, else max(table[i − 1][j], table[i][j − 1]).',
      ],
      solutions: [
        {
          title: 'The table',
          code: {
            javascript: `function lcsLength(a, b) {
  const table = []
  for (let i = 0; i <= a.length; i++) {
    table.push([])
    for (let j = 0; j <= b.length; j++) {
      if (i === 0 || j === 0) {
        table[i].push(0)
      } else if (a[i - 1] === b[j - 1]) {
        table[i].push(table[i - 1][j - 1] + 1)
      } else {
        table[i].push(Math.max(table[i - 1][j], table[i][j - 1]))
      }
    }
  }
  return table[a.length][b.length]
}
`,
          },
          explanation: 'Each place is filled from places above and to the left, so filling row by row always has them ready. The empty row and column give 0 for an empty word.',
          complexity: { time: 'O(m × n).', space: 'O(m × n).' },
        },
        {
          title: 'The recursion, with a memo',
          code: {
            javascript: `function lcsLength(a, b) {
  const memo = new Map()
  function lcs(i, j) {
    if (i === 0 || j === 0) {
      return 0
    }
    const key = i + ',' + j
    if (memo.has(key)) {
      return memo.get(key)
    }
    let answer = 0
    if (a[i - 1] === b[j - 1]) {
      answer = 1 + lcs(i - 1, j - 1)
    } else {
      answer = Math.max(lcs(i - 1, j), lcs(i, j - 1))
    }
    memo.set(key, answer)
    return answer
  }
  return lcs(a.length, b.length)
}
`,
          },
          explanation: 'The same rules, top-down. Without the memo, two 30-letter words with nothing in common would make far too many calls; with it, each pair (i, j) is worked out once.',
          complexity: { time: 'O(m × n).', space: 'O(m × n) for the memo, plus up to m + n waiting calls.' },
        },
      ],
    },
    {
      id: 'longest-common-subsequence-spell',
      title: 'Spell the LCS',
      level: 'advanced',
      kind: 'function',
      functionName: 'lcsLetters',
      prompt: ['Write `lcsLetters(a, b)`, which returns a longest common subsequence of `a` and `b` as a word. In every test there is only one, so there is only one right answer. Return an empty word when they share nothing.'],
      examples: [
        { input: "lcsLetters('ABCBDA', 'BDCABA')", output: "'BCBA'" },
        { input: "lcsLetters('STONE', 'LONGEST')", output: "'ONE'" },
      ],
      constraints: ['Each word has 0 to 20 capital letters.'],
      starter: {
        javascript: `function lcsLetters(a, b) {
  // Fill the table, then walk back from the bottom right.
  return ''
}
`,
      },
      tests: [
        { args: ['ABCBDA', 'BDCABA'], returns: 'BCBA' },
        { args: ['STONE', 'LONGEST'], returns: 'ONE' },
        { args: ['ABC', 'XYZ'], returns: '' },
        { args: ['CAT', 'CAT'], returns: 'CAT' },
        { args: ['AGGTAB', 'GXTXAYB'], returns: 'GTAB' },
        { args: ['', 'AB'], returns: '' },
      ],
      hints: [
        'Build the same table as for the length.',
        'Start at the bottom right. Equal letters: put the letter in front and go diagonally.',
        'Different letters: go up if the place above is at least the place to the left, otherwise go left. Stop at row 0 or column 0.',
      ],
      solutions: [
        {
          title: 'The table, then the walk back',
          code: {
            javascript: `function lcsLetters(a, b) {
  const table = []
  for (let i = 0; i <= a.length; i++) {
    table.push([])
    for (let j = 0; j <= b.length; j++) {
      if (i === 0 || j === 0) {
        table[i].push(0)
      } else if (a[i - 1] === b[j - 1]) {
        table[i].push(table[i - 1][j - 1] + 1)
      } else {
        table[i].push(Math.max(table[i - 1][j], table[i][j - 1]))
      }
    }
  }
  let letters = ''
  let i = a.length
  let j = b.length
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      letters = a[i - 1] + letters
      i = i - 1
      j = j - 1
    } else if (table[i - 1][j] >= table[i][j - 1]) {
      i = i - 1
    } else {
      j = j - 1
    }
  }
  return letters
}
`,
          },
          explanation: 'The walk follows a path of places that each give the right length: matches add their letter, and a move up or left goes to a neighbour holding the same number. Letters are found last first, so each is put in front.',
          complexity: { time: 'O(m × n) for the table, plus up to m + n steps back.', space: 'O(m × n).' },
        },
        {
          title: 'The recursion, keeping words in the memo',
          code: {
            javascript: `function lcsLetters(a, b) {
  const memo = new Map()
  function best(i, j) {
    if (i === 0 || j === 0) {
      return ''
    }
    const key = i + ',' + j
    if (memo.has(key)) {
      return memo.get(key)
    }
    let answer = ''
    if (a[i - 1] === b[j - 1]) {
      answer = best(i - 1, j - 1) + a[i - 1]
    } else {
      const up = best(i - 1, j)
      const left = best(i, j - 1)
      answer = up
      if (left.length > up.length) {
        answer = left
      }
    }
    memo.set(key, answer)
    return answer
  }
  return best(a.length, b.length)
}
`,
          },
          explanation: 'The memo keeps a whole word for each pair (i, j) instead of a length, and the longer of the two choices wins. Simpler to write than the walk back, but each stored word can be up to min(m, n) letters long.',
          complexity: { time: 'O(m × n × min(m, n)), for copying the words.', space: 'O(m × n × min(m, n)).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'lcs',
    input: { first: 'ABCBDA', second: 'BDCABA' },
    intro: 'The lesson’s two words. Watch matches read the place up and to the left, and different letters read above and left. Then follow the walk back from the bottom right as it spells the answer, one matching letter at a time.',
  },

  experiment: {
    visualizer: 'lcs',
    intro: 'Choose two words and fill the table again. Before each run, predict the length of the LCS and the letters the walk back will spell.',
    tasks: [
      'Press "Nothing in common". Predict every value in the table, then check.',
      'Press "The same word twice". Predict the path the walk back takes before you run it.',
      'Press "One inside the other". Predict the length, then check which letters of DXOXG are left out.',
      'Swap the example’s two words, BDCABA first. Predict whether the length and the letters change, then check.',
    ],
  },

  quiz: [
    {
      id: 'longest-common-subsequence-quiz-which',
      type: 'choice',
      question: 'Which of these is a subsequence of PLANET?',
      options: [
        { text: 'PNT', correct: true, why: 'Keep P, N and T and cross out the rest: the order is kept.' },
        { text: 'PTL', why: 'All three letters are in PLANET, but L comes before T there. A subsequence keeps the order.' },
        { text: 'PLANETS', why: 'A subsequence only takes letters away. PLANET has no S.' },
        { text: 'PEN', why: 'E comes after N in PLANET, so PEN changes the order.' },
      ],
    },
    {
      id: 'longest-common-subsequence-quiz-rows',
      type: 'output',
      question: 'This prints rows 1 to 3 of the table for SEA (rows) and EAT (columns). What does it print?',
      code: {
        javascript: `const a = 'SEA'
const b = 'EAT'
const table = []
for (let i = 0; i <= a.length; i++) {
  table.push([])
  for (let j = 0; j <= b.length; j++) {
    if (i === 0 || j === 0) {
      table[i].push(0)
    } else if (a[i - 1] === b[j - 1]) {
      table[i].push(table[i - 1][j - 1] + 1)
    } else {
      table[i].push(Math.max(table[i - 1][j], table[i][j - 1]))
    }
  }
}
for (let i = 1; i <= a.length; i++) {
  console.log(table[i].join(' '))
}
`,
      },
      answer: ['0 0 0 0', '0 1 1 1', '0 1 2 2'],
      why: 'S is not in EAT, so row 1 stays 0. E matches the first letter of EAT, giving 1 from there on. A matches the second letter: the diagonal 1 plus 1 is 2. The LCS is EA.',
    },
    {
      id: 'longest-common-subsequence-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap so that a match reads the right place, and the program prints 4.',
      code: {
        javascript: `const a = 'ABCBDA'
const b = 'BDCABA'
const table = []
for (let i = 0; i <= a.length; i++) {
  table.push([])
  for (let j = 0; j <= b.length; j++) {
    if (i === 0 || j === 0) {
      table[i].push(0)
    } else if (a[i - 1] === b[j - 1]) {
      table[i].push(table[i - 1][___] + 1)
    } else {
      table[i].push(Math.max(table[i - 1][j], table[i][j - 1]))
    }
  }
}
console.log(table[6][6])
`,
      },
      answers: ['j - 1', 'j-1'],
      prints: ['4'],
      why: 'A match uses one letter from each word, so the rest comes from both words without those letters: the place up and to the left, table[i − 1][j − 1].',
    },
    {
      id: 'longest-common-subsequence-quiz-twice',
      type: 'bug',
      question: 'AA and A share only one letter, so this should print 1. It prints 2. Which line is wrong?',
      code: {
        javascript: `const a = 'AA'
const b = 'A'
const table = []
for (let i = 0; i <= a.length; i++) {
  table.push([])
  for (let j = 0; j <= b.length; j++) {
    if (i === 0 || j === 0) {
      table[i].push(0)
    } else if (a[i - 1] === b[j - 1]) {
      table[i].push(Math.max(table[i - 1][j], table[i][j - 1]) + 1)
    } else {
      table[i].push(Math.max(table[i - 1][j], table[i][j - 1]))
    }
  }
}
console.log(table[2][1])
`,
      },
      line: 10,
      fixed: {
        javascript: `const a = 'AA'
const b = 'A'
const table = []
for (let i = 0; i <= a.length; i++) {
  table.push([])
  for (let j = 0; j <= b.length; j++) {
    if (i === 0 || j === 0) {
      table[i].push(0)
    } else if (a[i - 1] === b[j - 1]) {
      table[i].push(table[i - 1][j - 1] + 1)
    } else {
      table[i].push(Math.max(table[i - 1][j], table[i][j - 1]))
    }
  }
}
console.log(table[2][1])
`,
      },
      fixedPrints: ['1'],
      why: 'The place above has already matched the single A of the second word. Adding 1 to it matches that A a second time. A match must read the diagonal, where neither letter has been used.',
    },
    {
      id: 'longest-common-subsequence-quiz-walk',
      type: 'order',
      question: 'Put the steps of one move of the walk back in order.',
      steps: [
        'Look at the two letters of the current place.',
        'If they are equal, put the letter in front of the answer and go up and to the left.',
        'Otherwise compare the place above with the place to the left.',
        'Go up if the place above is at least as large; otherwise go left.',
      ],
      why: 'A match is checked first, because equal letters always belong to the answer; only when they differ do the neighbours decide the direction.',
    },
    {
      id: 'longest-common-subsequence-quiz-empty',
      type: 'choice',
      question: 'Why do row 0 and column 0 of the table hold only 0s?',
      options: [
        { text: 'They stand for an empty word, which has nothing in common with anything.', correct: true, why: 'Row 0 is no letters of the first word, column 0 no letters of the second: the LCS is empty.' },
        { text: 'They are the first letters, which can never match.', why: 'The first letters are in row 1 and column 1, and they can match, as B and B do in the example.' },
        { text: 'JavaScript fills new places with 0.', why: 'The code writes the 0s itself. A new place in an array holds undefined, not 0.' },
      ],
    },
  ],

  takeaways: [
    'A subsequence keeps some letters in their original order, not always next to each other; the LCS is the longest one two words share.',
    'L[i][j] is the diagonal plus 1 when the letters match, otherwise the larger of above and left; row 0 and column 0 are 0.',
    'Walking back from the bottom right spells an LCS; how ties are broken decides which one.',
    'It costs O(m × n) time and memory, against 2ⁿ subsequences for trying them all; the length alone needs two rows.',
    'Comparing files and comparing DNA both rest on this table.',
  ],

  related: [
    { lesson: 'knapsack', why: 'The previous table with two sizes, built from items and room.' },
    { lesson: 'edit-distance', why: 'The same kind of table, counting the changes from one word to another.' },
    { lesson: 'longest-increasing-subsequence', why: 'A subsequence of one list, with a rule about its order.' },
    { lesson: 'sliding-window-variable', why: 'Substrings, the letters-next-to-each-other cousin of subsequences.' },
  ],
}
