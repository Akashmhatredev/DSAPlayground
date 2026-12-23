// Lesson 9 of "Dynamic programming". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'edit-distance',
  module: 'dynamic-programming',
  title: 'Edit distance: from one word to another',
  summary:
    'The edit distance between two words is the fewest inserts, deletes and changes of one letter that turn one into the other; a table of every pair of beginnings finds it in O(m × n) and lists the edits by walking back.',

  terms: [
    {
      term: 'edit distance',
      meaning: 'The fewest single-letter edits that turn one word into another. The smaller it is, the more alike the words are.',
    },
    {
      term: 'Levenshtein distance',
      meaning: 'The edit distance when the edits allowed are inserting one letter, deleting one letter and changing one letter into another, each costing 1. It is named after Vladimir Levenshtein.',
    },
  ],

  intro: [
    'You type HORSE but meant ROS. How many keystrokes does it take to fix it, if each one may add a letter, remove a letter or change a letter? Change H to R, delete R, delete E: three. No way uses fewer.',
    'That number is the **edit distance** from HORSE to ROS. This lesson works it out with a table like the one for the longest common subsequence, but each place now reads three neighbours instead of two, and walking back lists the edits themselves.',
  ],

  why: [
    'Computers often need to know how alike two words or texts are. A spell checker looks for real words close to what you typed. A search box suggests what you probably meant. A tool comparing two versions of a text reports the changes. All of them need a number for "how far apart".',
    'Trying every sequence of edits is hopeless: there are endlessly many, and even the sensible ones branch three ways at every letter. The table needs one place for each pair of beginnings of the two words.',
  ],

  analogy: [
    'Think of a chart for turning one word into another. Down the side are the letters of HORSE, across the top the letters of ROS. In each square you write a note: the fewest edits that turn that much of HORSE into that much of ROS.',
    'A new note never starts from scratch. It reads the three notes already written up and to the left, above, and to the left, which stand for its three possible last edits, and adds one for the edit. Nothing is worked out twice, and the bottom right note is the answer.',
  ],

  beginner: [
    'The edits are: insert one letter, delete one letter, or change one letter into another. Each costs 1. With exactly these three, the edit distance is called the **Levenshtein distance**, after Vladimir Levenshtein, who studied it.',
    '**The slow way.** Look at the last letter of each word. If they are the same, keep it for free: the answer is the answer without both. If they differ, the last edit was one of three: change the first word’s last letter into the second’s, delete the first word’s last letter, or insert the second word’s last letter. Try all three and keep the cheapest, plus 1.',
    {
      type: 'code',
      code: {
        javascript: `const from = 'HORSE'
const to = 'ROS'
let calls = 0

function distance(i, j) {
  calls = calls + 1
  if (i === 0) {
    return j
  }
  if (j === 0) {
    return i
  }
  if (from[i - 1] === to[j - 1]) {
    return distance(i - 1, j - 1)
  }
  return 1 + Math.min(distance(i - 1, j - 1), distance(i - 1, j), distance(i, j - 1))
}

console.log(distance(5, 3) + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 3 after 77 calls.',
    },
    '`distance(i, j)` turns the first i letters of `from` into the first j letters of `to`. The base cases are the empty words: making j letters from nothing takes j inserts, and turning i letters into nothing takes i deletes. Different letters make three calls, and they meet the same smaller questions again and again.',
    '**Writing the answers down.** A memo keyed by `i + "," + j` cuts the calls:',
    {
      type: 'code',
      code: {
        javascript: `const from = 'HORSE'
const to = 'ROS'
const memo = new Map()
let calls = 0

function distance(i, j) {
  calls = calls + 1
  const key = i + ',' + j
  if (memo.has(key)) {
    return memo.get(key)
  }
  let answer = 0
  if (i === 0) {
    answer = j
  } else if (j === 0) {
    answer = i
  } else if (from[i - 1] === to[j - 1]) {
    answer = distance(i - 1, j - 1)
  } else {
    answer = 1 + Math.min(distance(i - 1, j - 1), distance(i - 1, j), distance(i, j - 1))
  }
  memo.set(key, answer)
  return answer
}

console.log(distance(5, 3) + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 3 after 28 calls.',
    },
    '**The table.** Tabulation fills all 6 × 4 = 24 places in order. Row 0 is 0, 1, 2, 3: inserts from nothing. Column 0 is 0 to 5: deletes down to nothing. Every other place looks at its two letters. If they are equal, copy the place up and to the left. If not, take 1 plus the smallest of its three neighbours:',
    {
      type: 'list',
      items: [
        'Up and to the left: change this letter of the first word into this letter of the second.',
        'Above: delete this letter of the first word.',
        'To the left: insert this letter of the second word.',
      ],
    },
    {
      type: 'table',
      caption: 'The table for HORSE (rows) to ROS (columns)',
      head: ['Letters', 'none', 'R', 'O', 'S'],
      rows: [
        ['none', '0', '1', '2', '3'],
        ['H', '1', '1', '2', '3'],
        ['O', '2', '2', '1', '2'],
        ['R', '3', '2', '2', '2'],
        ['S', '4', '3', '3', '2'],
        ['E', '5', '4', '4', '3'],
      ],
    },
    'Row 1 (H) at column 1 (R): the letters differ. Change reads 0, delete reads 1, insert reads 1, so the place is 1 + 0 = 1. Row 2 (O) at column 2 (O): the letters match, so copy the diagonal, 1. The bottom right place, 3, is the edit distance.',
    '**Walking back.** Start at the bottom right. Equal letters: keep the letter and go up and to the left. Otherwise find a neighbour that is exactly 1 less and go there: up and left is a change, up is a delete, left is an insert. Here E and S differ and the place above is 2, so delete E. S matches: keep it. R and O differ and above is 1: delete R. O matches. H and R differ and up-left is 0: change H to R. Read forwards: change H to R, keep O, delete R, keep S, delete E.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the chart',
      text: 'Every note is written once, from three notes that are already there. To find the edits, follow the notes back from the corner, each time to one that is exactly one edit cheaper.',
    },
  ],

  technical: [
    'For words a of length m and b of length n, let D[i][j] be the edit distance from the first i letters of a to the first j letters of b. D[0][j] = j and D[i][0] = i. For i, j ≥ 1: D[i][j] = D[i − 1][j − 1] when a[i − 1] = b[j − 1], and otherwise 1 + min(D[i − 1][j − 1], D[i − 1][j], D[i][j − 1]). The answer is D[m][n].',
    'Why it is right: in a cheapest list of edits, the last letters are either kept, changed, or one of them is deleted or inserted. Each case leaves a smaller question of the same kind, which is optimal substructure. A matching last letter never needs an edit, because keeping it is never worse than any other choice.',
    'The Levenshtein distance is symmetric: from b to a takes the same number of edits, with inserts and deletes swapped. It is 0 only for equal words, and at most the length of the longer word. Other versions change the rules: allowing only inserts and deletes gives m + n − 2 × LCS, and some also allow swapping two neighbouring letters, or give each edit its own cost.',
    'Cost: (m + 1) × (n + 1) places, each from at most three others: O(m × n) time and memory. The distance alone needs two rows, O(n); listing the edits needs the whole table. The slow way branches three times at every pair of different letters:',
    {
      type: 'code',
      code: {
        javascript: `const from = 'ABCDEFGH'
const to = 'STUVWXYZ'
let calls = 0

function distance(i, j) {
  calls = calls + 1
  if (i === 0) {
    return j
  }
  if (j === 0) {
    return i
  }
  if (from[i - 1] === to[j - 1]) {
    return distance(i - 1, j - 1)
  }
  return 1 + Math.min(distance(i - 1, j - 1), distance(i - 1, j), distance(i, j - 1))
}

console.log(distance(8, 8) + ' after ' + calls + ' calls')
`,
      },
      caption: 'Prints 8 after 398593 calls.',
    },
    'Eight letters each, nothing shared: 398,593 calls for a table of 9 × 9 = 81 places. When the walk back can choose between neighbours, any choice that is exactly 1 cheaper gives a cheapest list of edits; the order in which the code checks them decides which list is printed.',
  ],

  figures: [
    {
      figure: 'three-edits',
      caption: 'Each place reads three neighbours: up and left for a change, above for a delete, left for an insert. On the right, the edits the walk back finds turn HORSE into ROS in three steps.',
    },
  ],

  walkthrough: {
    intro: 'The table from HORSE to ROS, then the walk back that lists the edits. Watch the three neighbours each place reads, and which one the walk follows.',
    code: {
      javascript: `function editDistance(from, to) {
  const table = []
  for (let i = 0; i <= from.length; i++) {
    table.push([])
    for (let j = 0; j <= to.length; j++) {
      if (i === 0) {
        table[i].push(j)
      } else if (j === 0) {
        table[i].push(i)
      } else if (from[i - 1] === to[j - 1]) {
        table[i].push(table[i - 1][j - 1])
      } else {
        table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
      }
    }
  }
  return table
}

const from = 'HORSE'
const to = 'ROS'
const table = editDistance(from, to)
console.log('Distance: ' + table[from.length][to.length])
const edits = []
let i = from.length
let j = to.length
while (i > 0 || j > 0) {
  if (i > 0 && j > 0 && from[i - 1] === to[j - 1]) {
    edits.push('keep ' + from[i - 1])
    i = i - 1
    j = j - 1
  } else if (i > 0 && j > 0 && table[i][j] === table[i - 1][j - 1] + 1) {
    edits.push('change ' + from[i - 1] + ' to ' + to[j - 1])
    i = i - 1
    j = j - 1
  } else if (i > 0 && table[i][j] === table[i - 1][j] + 1) {
    edits.push('delete ' + from[i - 1])
    i = i - 1
  } else {
    edits.push('insert ' + to[j - 1])
    j = j - 1
  }
}
for (const edit of edits.reverse()) {
  console.log(edit)
}
`,
    },
    steps: [
      { lines: [20, 22], text: 'The two words, and a call that builds the whole table.' },
      { lines: [1, 5], text: 'One row for each beginning of HORSE, from no letters to all five, and one place for each beginning of ROS.' },
      { lines: [6, 9], text: 'Row 0 holds j, the inserts that make j letters from nothing. Column 0 holds i, the deletes that remove i letters.' },
      { lines: [10, 11], text: 'Equal letters cost nothing: copy the place up and to the left. Row 2, column 2 (O and O) copies 1.' },
      { lines: [12, 13], text: 'Different letters: 1 plus the smallest of change (up-left), delete (above) and insert (left). Row 1, column 1 (H and R) is 1 + 0.' },
      { lines: [17], text: 'After 24 places, hand back the full table.' },
      { lines: [23], text: 'The bottom right place is the answer: Distance: 3.' },
      { lines: [24, 27], text: 'Walk back from row 5, column 3, collecting the edits, until both words are used up.' },
      { lines: [36, 38], text: 'E and S differ, and the place above is 2, exactly 1 less than 3 (up-left is 3, which is not): delete E and go up.' },
      { lines: [28, 31], text: 'S and S match: keep S and go up and to the left.' },
      { lines: [32, 38], text: 'R and O differ; up-left is 2, not 1 less, but above is 1: delete R.' },
      { lines: [28, 31], text: 'O and O match: keep O.' },
      { lines: [32, 35], text: 'H and R differ and up-left is 0, exactly 1 less: change H to R. Both words are used up and the loop stops.' },
      { lines: [39, 42], text: 'Insert, the last choice, is not needed here. It handles a place whose cheapest neighbour is to its left, as in row 0.' },
      { lines: [44, 46], text: 'The edits were found last first, so turn them round and print each one.' },
    ],
    output: ['Distance: 3', 'change H to R', 'keep O', 'delete R', 'keep S', 'delete E'],
  },

  complexity: {
    time: {
      summary: 'O(m × n) for words of m and n letters: one place for every pair of beginnings. The badge means quadratic for two words of the same length n.',
      best: 'There is no lucky pair: even two equal words fill all (m + 1) × (n + 1) places.',
      average: 'Every place is filled once, from one or three others.',
      worst: 'The same (m + 1) × (n + 1) places, plus at most m + n steps back.',
      growth: { best: 'quadratic', average: 'quadratic', worst: 'quadratic' },
      why: ['Each place is one comparison of two letters and at most a smallest-of-three.', 'Twice as many letters in both words means four times the places.'],
    },
    space: {
      summary: 'O(m × n) for the whole table, which listing the edits needs; the distance alone needs two rows.',
      growth: 'quadratic',
      why: ['The walk back can visit any place, so the whole table is kept.', 'Each row reads only itself and the row above, so two rows give the distance.'],
    },
  },

  prosCons: {
    pros: [
      'A single number for how alike two words are, worked out exactly.',
      'The same table lists a cheapest set of edits.',
      'Easy to change: other costs per edit, or other kinds of edit, only change the formula.',
    ],
    cons: [
      'O(m × n) is slow for long texts: two texts of 100,000 letters need ten billion places.',
      'Treats every letter alike: a typo next to the right key costs the same as any other.',
      'Several lists of edits can be cheapest, and only one is printed.',
    ],
  },

  mistakes: [
    {
      title: 'Starting row 0 and column 0 at 0',
      text: 'Row 0 is how many inserts make each beginning of the second word from nothing, so it counts up 0, 1, 2 and so on; column 0 counts the deletes the same way. All 0s would say that any word can be made from nothing for free.',
    },
    {
      title: 'Charging for a letter that matches',
      text: 'When the two letters are equal, the place copies the diagonal; adding 1 would charge for keeping a letter. With that mistake, CAT to CUT gives 3 instead of 1.',
      wrong: {
        javascript: `const from = 'CAT'
const to = 'CUT'
const table = []
for (let i = 0; i <= from.length; i++) {
  table.push([])
  for (let j = 0; j <= to.length; j++) {
    if (i === 0) {
      table[i].push(j)
    } else if (j === 0) {
      table[i].push(i)
    } else if (from[i - 1] === to[j - 1]) {
      table[i].push(table[i - 1][j - 1] + 1)
    } else {
      table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
    }
  }
}
console.log(table[3][3])
`,
      },
      right: {
        javascript: `const from = 'CAT'
const to = 'CUT'
const table = []
for (let i = 0; i <= from.length; i++) {
  table.push([])
  for (let j = 0; j <= to.length; j++) {
    if (i === 0) {
      table[i].push(j)
    } else if (j === 0) {
      table[i].push(i)
    } else if (from[i - 1] === to[j - 1]) {
      table[i].push(table[i - 1][j - 1])
    } else {
      table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
    }
  }
}
console.log(table[3][3])
`,
      },
    },
    {
      title: 'Mixing up which neighbour is which',
      text: 'Above is a delete (a letter of the first word goes), left is an insert (a letter of the second word arrives), and up-left is a change. Swapping them still gives the right distance, but the list of edits the walk back prints is wrong.',
    },
  ],

  applications: [
    {
      title: 'Spelling suggestions',
      text: 'A spell checker offers dictionary words at a small edit distance from what you typed: HOUSE and HORSE are one change apart.',
    },
    {
      title: 'Search that forgives typos',
      text: 'Search boxes that still find what you meant after a typo compare what you typed with known words and names, allowing a small edit distance.',
    },
    {
      title: 'Comparing texts and DNA',
      text: 'Comparing two versions of a text, or two strands of DNA, uses tables built in the same way, often with different costs for different edits.',
    },
  ],

  interview: [
    {
      id: 'edit-distance-neighbours',
      level: 'beginner',
      type: 'concept',
      question: 'In the edit distance table, what do the three neighbours of a place stand for, and when is only one of them read?',
      expects:
        'Up-left is changing the last letter of the first part into the last letter of the second, above is deleting the first part’s last letter, left is inserting the second part’s last letter. When the two letters are equal, the diagonal is copied with no cost.',
      approach: 'Ask what the very last edit could have been, and what is left to do before it.',
      steps: [
        'D[i][j] turns the first i letters of a into the first j letters of b.',
        'A last change leaves D[i − 1][j − 1]; a last delete leaves D[i − 1][j]; a last insert leaves D[i][j − 1].',
        'Different letters: 1 + the smallest of the three. Equal letters: D[i − 1][j − 1], no edit needed.',
      ],
      why: 'Every list of edits ends with one of these three, or keeps a matching letter, so the smallest of them is the fewest.',
      alternatives: [],
      hints: ['What could the last edit have been?', 'Which neighbour has one letter fewer of each word?'],
      followUps: ['What are row 0 and column 0, and why?'],
    },
    {
      id: 'edit-distance-two-rows',
      level: 'intermediate',
      type: 'coding',
      question: 'Return the edit distance between two words, keeping only two rows of the table. Write it as a function `editDistance(a, b)`.',
      expects: 'Keep the row above and build the current row from it: the first entry is i, then copy or 1 + smallest of three. O(m × n) time, O(n) memory.',
      approach: 'Each place reads the row above and the place to its left, so two rows hold everything a place needs.',
      steps: [
        'above starts as 0, 1, …, n: row 0.',
        'For each letter of a, start the row with i, then fill each place from above[j − 1], above[j] and row[j − 1].',
        'After the last row, above[n] is the answer.',
      ],
      code: {
        javascript: `function editDistance(a, b) {
  let above = []
  for (let j = 0; j <= b.length; j++) {
    above.push(j)
  }
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        row.push(above[j - 1])
      } else {
        row.push(1 + Math.min(above[j - 1], above[j], row[j - 1]))
      }
    }
    above = row
  }
  return above[b.length]
}

console.log(editDistance('KITTEN', 'SITTING'))
`,
      },
      why: 'The two rows hold every place the formula reads, so no answer is lost; only the walk back, which needs every row, becomes impossible.',
      complexity: { time: 'O(m × n).', space: 'O(n): two rows.' },
      alternatives: ['Put the shorter word across the top, so the rows are O(min(m, n)).'],
      hints: ['Which places does row i read?', 'What is the first entry of row i?'],
      run: {
        kind: 'function',
        functionName: 'editDistance',
        starter: {
          javascript: `function editDistance(a, b) {
  // Return the fewest letter changes, deletes and inserts that turn a into b
  return 0
}
`,
        },
        tests: [
          { args: ['KITTEN', 'SITTING'], returns: 3 },
          { args: ['', 'ABC'], returns: 3 },
          { args: ['ABC', ''], returns: 3 },
          { args: ['SAME', 'SAME'], returns: 0 },
          { args: ['HORSE', 'ROS'], returns: 3 },
          { args: ['A', 'B'], returns: 1 },
        ],
      },
      followUps: ['Can you also list the edits with only two rows?'],
    },
    {
      id: 'edit-distance-zeros',
      level: 'intermediate',
      type: 'debugging',
      question: 'This prints 0 for the edit distance from nothing to ABC. What is wrong, and how do you fix it?',
      snippet: {
        javascript: `function editDistance(a, b) {
  const table = []
  for (let i = 0; i <= a.length; i++) {
    table.push([])
    for (let j = 0; j <= b.length; j++) {
      if (i === 0 || j === 0) {
        table[i].push(0)
      } else if (a[i - 1] === b[j - 1]) {
        table[i].push(table[i - 1][j - 1])
      } else {
        table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
      }
    }
  }
  return table[a.length][b.length]
}

console.log(editDistance('', 'ABC'))
`,
      },
      expects: 'Row 0 and column 0 are not 0: making j letters from nothing takes j inserts, and removing i letters takes i deletes. Fill row 0 with j and column 0 with i.',
      approach: 'Check the smallest cases first: what should the distance from an empty word be?',
      steps: [
        'From nothing to ABC takes three inserts, so the answer must be 3.',
        'Row 0 should be 0, 1, 2, 3 and column 0 should be 0, 1, 2, and so on.',
        'Split the first case in two: i === 0 pushes j, and j === 0 pushes i.',
      ],
      code: {
        javascript: `function editDistance(a, b) {
  const table = []
  for (let i = 0; i <= a.length; i++) {
    table.push([])
    for (let j = 0; j <= b.length; j++) {
      if (i === 0) {
        table[i].push(j)
      } else if (j === 0) {
        table[i].push(i)
      } else if (a[i - 1] === b[j - 1]) {
        table[i].push(table[i - 1][j - 1])
      } else {
        table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
      }
    }
  }
  return table[a.length][b.length]
}

console.log(editDistance('', 'ABC'))
`,
      },
      why: 'The first row and column are the base cases; every other place is built from them, so a wrong edge makes every answer too small.',
      complexity: { time: 'O(m × n): one place for each pair of lengths.', space: 'O(m × n) for the whole table.' },
      alternatives: ['Fill row 0 and column 0 in their own loops before the main loops, so the base cases stand apart where they are easy to check.'],
      hints: ['What is the distance from an empty word to a word of 3 letters?', 'Look at what the first `if` puts in row 0 and in column 0. Should those places all be 0?'],
      followUps: ['What does the buggy version give for HORSE and ROS?'],
    },
  ],

  exercises: [
    {
      id: 'edit-distance-count',
      title: 'The fewest edits',
      level: 'intermediate',
      kind: 'function',
      functionName: 'editDistance',
      prompt: ['Write `editDistance(a, b)`: the fewest inserts, deletes and changes of one letter, each costing 1, that turn word `a` into word `b`. Either word may be empty.'],
      examples: [
        { input: "editDistance('HORSE', 'ROS')", output: '3' },
        { input: "editDistance('KITTEN', 'SITTING')", output: '3', note: 'Change K to S, change E to I, insert G.' },
      ],
      constraints: ['Each word has 0 to 30 capital letters.'],
      starter: {
        javascript: `function editDistance(a, b) {
  // Your code here
  return Math.abs(a.length - b.length)
}
`,
      },
      tests: [
        { args: ['HORSE', 'ROS'], returns: 3 },
        { args: ['KITTEN', 'SITTING'], returns: 3 },
        { args: ['', 'ABC'], returns: 3 },
        { args: ['ABC', ''], returns: 3 },
        { args: ['DOG', 'DOG'], returns: 0 },
        { args: ['INTENTION', 'EXECUTION'], returns: 5 },
      ],
      hints: [
        'Row 0 is 0, 1, 2, …; column 0 is 0, 1, 2, … too.',
        'Equal letters copy the place up and to the left.',
        'Different letters: 1 + the smallest of up-left, above and left.',
      ],
      solutions: [
        {
          title: 'The table',
          code: {
            javascript: `function editDistance(a, b) {
  const table = []
  for (let i = 0; i <= a.length; i++) {
    table.push([])
    for (let j = 0; j <= b.length; j++) {
      if (i === 0) {
        table[i].push(j)
      } else if (j === 0) {
        table[i].push(i)
      } else if (a[i - 1] === b[j - 1]) {
        table[i].push(table[i - 1][j - 1])
      } else {
        table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
      }
    }
  }
  return table[a.length][b.length]
}
`,
          },
          explanation: 'Row 0 and column 0 are the empty-word cases; every other place is a free keep or one edit plus the cheapest neighbour. The bottom right place covers both whole words.',
          complexity: { time: 'O(m × n).', space: 'O(m × n).' },
        },
        {
          title: 'The recursion, with a memo',
          code: {
            javascript: `function editDistance(a, b) {
  const memo = new Map()
  function distance(i, j) {
    if (i === 0) {
      return j
    }
    if (j === 0) {
      return i
    }
    const key = i + ',' + j
    if (memo.has(key)) {
      return memo.get(key)
    }
    let answer = 0
    if (a[i - 1] === b[j - 1]) {
      answer = distance(i - 1, j - 1)
    } else {
      answer = 1 + Math.min(distance(i - 1, j - 1), distance(i - 1, j), distance(i, j - 1))
    }
    memo.set(key, answer)
    return answer
  }
  return distance(a.length, b.length)
}
`,
          },
          explanation: 'The same rule top-down: each pair (i, j) is worked out once. Without the memo, two 30-letter words with nothing in common would branch three ways at every step.',
          complexity: { time: 'O(m × n).', space: 'O(m × n) for the memo, plus up to m + n waiting calls.' },
        },
      ],
    },
    {
      id: 'edit-distance-one-away',
      title: 'One edit away?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'oneAway',
      prompt: ['Write `oneAway(a, b)`: `true` if word `a` can be turned into word `b` with at most one insert, delete or change, and `false` otherwise. Two equal words need no edit, so they give `true`.'],
      examples: [
        { input: "oneAway('CAT', 'CAST')", output: 'true' },
        { input: "oneAway('AB', 'BA')", output: 'false', note: 'Two changes are needed.' },
      ],
      constraints: ['Each word has 0 to 1000 capital letters.'],
      starter: {
        javascript: `function oneAway(a, b) {
  // Your code here
  return a.length === b.length
}
`,
      },
      tests: [
        { args: ['CAT', 'CUT'], returns: true },
        { args: ['CAT', 'CAST'], returns: true },
        { args: ['CAST', 'CAT'], returns: true },
        { args: ['AB', 'BA'], returns: false },
        { args: ['', 'A'], returns: true },
        { args: ['CAT', 'DOGS'], returns: false },
      ],
      hints: [
        'If the lengths differ by more than 1, the answer is false at once.',
        'Walk along both words together until the first difference.',
        'At the first difference, skip a letter of the longer word, or one of each if the lengths are equal, and check that the rest is the same.',
      ],
      solutions: [
        {
          title: 'One walk along both words',
          code: {
            javascript: `function oneAway(a, b) {
  if (Math.abs(a.length - b.length) > 1) {
    return false
  }
  let i = 0
  let j = 0
  let edits = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i = i + 1
      j = j + 1
    } else {
      edits = edits + 1
      if (edits > 1) {
        return false
      }
      if (a.length > b.length) {
        i = i + 1
      } else if (a.length < b.length) {
        j = j + 1
      } else {
        i = i + 1
        j = j + 1
      }
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1
}
`,
          },
          explanation: 'At the first difference there is only one edit worth trying: delete from the longer word, or change if the lengths are equal. Any letter left over at the end is one more edit.',
          complexity: { time: 'O(m + n): one walk.', space: 'O(1).' },
        },
        {
          title: 'The full table',
          code: {
            javascript: `function oneAway(a, b) {
  const table = []
  for (let i = 0; i <= a.length; i++) {
    table.push([])
    for (let j = 0; j <= b.length; j++) {
      if (i === 0) {
        table[i].push(j)
      } else if (j === 0) {
        table[i].push(i)
      } else if (a[i - 1] === b[j - 1]) {
        table[i].push(table[i - 1][j - 1])
      } else {
        table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
      }
    }
  }
  return table[a.length][b.length] <= 1
}
`,
          },
          explanation: 'Work out the whole edit distance and compare it with 1. Correct, but it does far more work than the question needs: a million places for two words of 1000 letters.',
          complexity: { time: 'O(m × n).', space: 'O(m × n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'edit-distance',
    input: { from: 'HORSE', to: 'ROS' },
    intro: 'The lesson’s example. Watch each place of different letters read its three neighbours, and matching letters copy the diagonal. Then follow the walk back from the bottom right as it lists the edits, last first.',
  },

  experiment: {
    visualizer: 'edit-distance',
    intro: 'Choose two words and fill the table again. Before each run, predict the distance and the edits the walk back will list.',
    tasks: [
      'Press "One letter changed". Predict the distance and the one edit, then check.',
      'Press "From nothing". Predict the whole table before you run it.',
      'Press "The same word". Predict the numbers on the diagonal from the top left to the bottom right, then check.',
      'Swap the example: ROS to HORSE. Predict the distance, and how the edits change, then check.',
    ],
  },

  quiz: [
    {
      id: 'edit-distance-quiz-neighbour',
      type: 'choice',
      question: 'The two letters of a place differ. Which neighbour stands for deleting the letter of the first word?',
      options: [
        { text: 'The place above.', correct: true, why: 'Above has one letter fewer of the first word and the same letters of the second: the letter was deleted.' },
        { text: 'The place to the left.', why: 'Left has one letter fewer of the second word: that letter is inserted, not a letter deleted.' },
        { text: 'The place up and to the left.', why: 'Up-left drops a letter from both words: that is a change.' },
        { text: 'The place itself.', why: 'A place cannot be worked out from itself. Deleting reads the place above.' },
      ],
    },
    {
      id: 'edit-distance-quiz-rows',
      type: 'output',
      question: 'This prints the table from CAT (rows) to CUT (columns). What does it print?',
      code: {
        javascript: `const from = 'CAT'
const to = 'CUT'
const table = []
for (let i = 0; i <= from.length; i++) {
  table.push([])
  for (let j = 0; j <= to.length; j++) {
    if (i === 0) {
      table[i].push(j)
    } else if (j === 0) {
      table[i].push(i)
    } else if (from[i - 1] === to[j - 1]) {
      table[i].push(table[i - 1][j - 1])
    } else {
      table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
    }
  }
}
for (const row of table) {
  console.log(row.join(' '))
}
`,
      },
      answer: ['0 1 2 3', '1 0 1 2', '2 1 1 2', '3 2 2 1'],
      why: 'Row 0 and column 0 count up. C matches C, so row 1 starts 0 and then needs inserts. A and U differ: 1 + 0 = 1. T matches T, so the corner copies the 1 up and to the left: one change, A to U.',
    },
    {
      id: 'edit-distance-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap so that row 0 is right, and the program prints 3.',
      code: {
        javascript: `const from = ''
const to = 'ABC'
const table = []
for (let i = 0; i <= from.length; i++) {
  table.push([])
  for (let j = 0; j <= to.length; j++) {
    if (i === 0) {
      table[i].push(___)
    } else if (j === 0) {
      table[i].push(i)
    } else if (from[i - 1] === to[j - 1]) {
      table[i].push(table[i - 1][j - 1])
    } else {
      table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
    }
  }
}
console.log(table[0][3])
`,
      },
      answers: ['j'],
      prints: ['3'],
      why: 'Row 0 starts from nothing, so making the first j letters of the second word takes j inserts.',
    },
    {
      id: 'edit-distance-quiz-match',
      type: 'bug',
      question: 'CAT and CUT differ by one change, so this should print 1. It prints 3. Which line is wrong?',
      code: {
        javascript: `const from = 'CAT'
const to = 'CUT'
const table = []
for (let i = 0; i <= from.length; i++) {
  table.push([])
  for (let j = 0; j <= to.length; j++) {
    if (i === 0) {
      table[i].push(j)
    } else if (j === 0) {
      table[i].push(i)
    } else if (from[i - 1] === to[j - 1]) {
      table[i].push(table[i - 1][j - 1] + 1)
    } else {
      table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
    }
  }
}
console.log(table[3][3])
`,
      },
      line: 12,
      fixed: {
        javascript: `const from = 'CAT'
const to = 'CUT'
const table = []
for (let i = 0; i <= from.length; i++) {
  table.push([])
  for (let j = 0; j <= to.length; j++) {
    if (i === 0) {
      table[i].push(j)
    } else if (j === 0) {
      table[i].push(i)
    } else if (from[i - 1] === to[j - 1]) {
      table[i].push(table[i - 1][j - 1])
    } else {
      table[i].push(1 + Math.min(table[i - 1][j - 1], table[i - 1][j], table[i][j - 1]))
    }
  }
}
console.log(table[3][3])
`,
      },
      fixedPrints: ['1'],
      why: 'Matching letters are kept for free. Adding 1 charges for keeping C and T, so the total counts three edits instead of one.',
    },
    {
      id: 'edit-distance-quiz-steps',
      type: 'order',
      question: 'Put the words in the order the lesson’s edits produce them, from HORSE to ROS.',
      steps: ['HORSE, before any edit', 'RORSE, after changing H to R', 'ROSE, after deleting the second R', 'ROS, after deleting E'],
      why: 'The edits printed by the walk back, in order, are: change H to R, keep O, delete R, keep S, delete E. Each word is the one before it with one edit made.',
    },
    {
      id: 'edit-distance-quiz-bound',
      type: 'choice',
      question: 'Two words have 4 and 7 letters. What is the largest their Levenshtein distance can be?',
      options: [
        { text: '7, the length of the longer word.', correct: true, why: 'Change the 4 letters one by one and insert the other 3: never more than 7 edits.' },
        { text: '11, all the letters of both words.', why: 'That is deleting every letter and inserting every letter. Changing letters is cheaper.' },
        { text: '3, the difference in length.', why: 'That is the smallest it can be: at least 3 inserts are needed whatever the letters are.' },
        { text: '28, one for every pair of letters.', why: 'That is how many pairs of letters the table compares, not a number of edits.' },
      ],
    },
  ],

  takeaways: [
    'The edit distance is the fewest single-letter edits from one word to another; with insert, delete and change it is the Levenshtein distance.',
    'Row 0 counts inserts and column 0 counts deletes; equal letters copy the diagonal, different ones take 1 + the smallest of three neighbours.',
    'Up-left is a change, above a delete, left an insert; walking back along places exactly 1 cheaper lists the edits.',
    'It costs O(m × n) time and memory, and two rows are enough for the distance alone.',
    'Spell checkers, forgiving search boxes and text comparison all use it.',
  ],

  related: [
    { lesson: 'longest-common-subsequence', why: 'The same kind of table, measuring what two words share instead of how far apart they are.' },
    { lesson: 'knapsack', why: 'Another table with two sizes, walked back to find the choices.' },
    { lesson: 'grid-paths', why: 'The next lesson: a table read from above and from the left, on a map.' },
    { module: 'advanced-strings', why: 'More ways of comparing and searching text.' },
  ],
}
