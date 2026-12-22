// Lesson 3 of "Strings". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'building-strings',
  module: 'strings',
  title: 'Building strings: the hidden cost of joining',
  summary:
    'Joining strings makes a new string every time, so building a long one piece by piece can quietly copy the same characters over and over.',

  terms: [
    {
      term: 'concatenation',
      meaning: 'Joining strings end to end to make a new string, as + does with strings.',
    },
  ],

  intro: [
    'Programs build text all the time: a sentence from words, a line of a report from numbers, a web page from pieces.',
    'The obvious way is to start with the empty string and keep joining pieces onto the end with `+`. It works, and for a few pieces it is perfectly fine.',
    'But strings cannot be changed. So every join makes a whole new string, and that has a cost that grows faster than you might expect. This lesson counts it, and shows the habit that avoids it.',
  ],

  why: [
    'A loop that joins one piece at a time looks like O(n): one join per piece. But each join copies everything built so far into the new string. The first join copies one piece, the second two, the third three. The total is quadratic.',
    'With a dozen pieces nobody notices. With a hundred thousand, the program crawls, and the loop that causes it looks completely innocent. Knowing why lets you spot it and fix it in one line.',
  ],

  analogy: [
    'Imagine writing a long letter where the only rule is that you may never add to a page. To add a sentence, you must take a fresh page, copy out everything written so far, then write the new sentence at the bottom.',
    'The first sentence costs one sentence of writing. The second costs two: copy one, write one. The tenth costs ten. By the hundredth sentence you are copying out ninety-nine sentences just to add one.',
    'The sensible way is to write each sentence on its own slip of paper, collect the slips in order, and copy them all onto one page once, at the end. Every sentence is then written out only twice, however long the letter gets.',
  ],

  beginner: [
    'Joining strings end to end is called **concatenation**. In JavaScript, `+` between strings concatenates them, and so does a template literal, written with backticks:',
    {
      type: 'code',
      code: {
        javascript: `const first = 'Asha'
const last = 'Rao'

const full = first + ' ' + last
const greeting = \`Hello, \${first}!\`

console.log(full)
console.log(greeting)
`,
      },
      caption: 'Prints Asha Rao, then Hello, Asha!',
    },
    'Inside a template literal, `${...}` puts the value of an expression into the string. It is often clearer than a chain of `+`.',
    'Every concatenation makes a new string. The strings it was made from are not changed. In a loop that is easy to forget:',
    {
      type: 'code',
      code: {
        javascript: `let result = ''
let copied = 0

for (let i = 0; i < 4; i++) {
  result = result + 'ab'
  copied = copied + result.length
}

console.log(result)
console.log(copied)
`,
      },
      caption: 'Prints abababab, then 20.',
    },
    'The finished string has 8 characters. But the joins made strings of 2, 4, 6 and 8 characters, one after another, and in the simple picture of strings each of them was written out in full. That is 20 characters copied to make 8.',
    'The better way is to collect the pieces in an array, with `push`, and join them once at the end with the array’s `join` method:',
    {
      type: 'code',
      code: {
        javascript: `const parts = []

for (let i = 0; i < 4; i++) {
  parts.push('ab')
}

const result = parts.join('')
console.log(result)
`,
      },
      caption: 'Prints abababab.',
    },
    '`parts.join(\'\')` makes one new string with every piece in order, with the empty string between them. Each character is copied once.',
  ],

  technical: [
    'Count it for n pieces of the same length p. Joining one at a time makes strings of p, 2p, 3p and so on up to np characters. Writing each in full copies p × (1 + 2 + … + n) = p × n × (n + 1) ÷ 2 characters: O(n²) in the number of pieces. Collecting and joining once copies p × n characters: O(n).',
    {
      type: 'table',
      head: ['Pieces', 'Characters at the end', 'Copied, joining each time', 'Copied, joining once'],
      rows: [
        ['4', '8', '20', '8'],
        ['10', '20', '110', '20'],
        ['100', '200', '10,100', '200'],
        ['1,000', '2,000', '1,001,000', '2,000'],
      ],
      caption: 'Pieces of 2 characters, worked out from the formulas above.',
    },
    'An honest note: that is the simple picture. Some JavaScript engines are clever about repeated `+`: they can keep the pieces and delay copying them until the string is actually used, so in JavaScript the slow way is sometimes much less slow than the count suggests. Nothing in the language promises that, and in many other languages joining in a loop really does copy everything each time. Collecting the pieces and joining once is fast everywhere, so it is the habit to keep.',
    '`join` takes the string to put between the pieces: `[\'a\', \'b\', \'c\'].join(\', \')` is `\'a, b, c\'`. That also solves a common nuisance: a separator between items but not after the last one.',
    'The same thinking applies to arrays. Making a new array for every element added, instead of pushing onto one array, copies everything each time and is quadratic for the same reason.',
  ],

  figures: [
    {
      figure: 'string-copies',
      caption:
        'Building abababab two ways. Joining one piece at a time writes out strings of 2, 4, 6 and 8 characters: 20 copied. Collecting the pieces and joining once writes each of the 8 characters once.',
    },
  ],

  walkthrough: {
    intro: 'Making one line from a list of words, with a comma and a space between them, using join instead of a chain of joins in a loop.',
    code: {
      javascript: `const words = ['red', 'green', 'blue']
const parts = []

for (const word of words) {
  parts.push(word.toUpperCase())
}

const line = parts.join(', ')
console.log(line)
console.log(parts.length)
`,
    },
    steps: [
      { lines: [1], text: 'Three words to put into one line.' },
      { lines: [2], text: 'An empty array to collect the pieces in. Nothing is joined yet.' },
      { lines: [4], text: 'Visit each word once.' },
      { lines: [5], text: 'Push a capitalised copy onto the array. Pushing does not build a long string, so nothing so far is copied again.' },
      { lines: [8], text: 'Join the three pieces once, with a comma and a space between them, but not after the last. One new string is made.' },
      { lines: [9, 10], text: 'Print the line, RED, GREEN, BLUE, and the number of pieces, 3.' },
    ],
    output: ['RED, GREEN, BLUE', '3'],
  },

  complexity: {
    time: {
      summary: 'Collecting the pieces and joining once copies each character once: the work grows in step with the length of the result.',
      best: 'Every piece is visited once and every character written once: linear in the total length.',
      average: 'The same: one visit per piece, one copy per character.',
      worst: 'Still linear. It is joining one piece at a time in the loop that would be quadratic, as the table above shows.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Pushing onto an array is O(1) amortized and copies no characters.',
        'The single join writes every character of the result once.',
        'Joining in the loop instead writes the whole string so far on every turn: 1 + 2 + … + n pieces in total.',
      ],
    },
    space: {
      summary: 'The array of pieces and the finished string: both grow in step with the result.',
      growth: 'linear',
      why: ['The pieces are kept until the end, and the result holds every character. Joining in a loop also makes a string on every turn that is thrown away straight after.'],
    },
  },

  prosCons: {
    pros: [
      'Collecting and joining once copies each character once, whatever the language.',
      'join puts a separator between the pieces without one at the end.',
      'Template literals make strings with values in them easy to read.',
    ],
    cons: [
      'Joining in a loop with + looks innocent but can be quadratic.',
      'Collecting pieces keeps them all in memory until the end.',
      'How slow the slow way really is depends on the engine, so it may hide in testing and appear later.',
    ],
  },

  mistakes: [
    {
      title: 'Joining in a loop',
      text: 'A loop that does `result = result + piece` copies everything so far on every turn, in the simple picture of strings. Collect the pieces in an array and join once.',
      wrong: {
        javascript: `const words = ['a', 'b', 'c']
let line = ''

for (const word of words) {
  line = line + word
}

console.log(line)
`,
      },
      right: {
        javascript: `const words = ['a', 'b', 'c']
const parts = []

for (const word of words) {
  parts.push(word)
}

console.log(parts.join(''))
`,
      },
    },
    {
      title: 'A separator after the last piece',
      text: 'Adding a comma after every word leaves one at the end. join puts the separator only between pieces.',
      wrong: {
        javascript: `const words = ['red', 'green', 'blue']
let line = ''

for (const word of words) {
  line = line + word + ', '
}

console.log(line)
`,
      },
      right: {
        javascript: `const words = ['red', 'green', 'blue']

console.log(words.join(', '))
`,
      },
    },
    {
      title: 'Forgetting that + needs strings to join',
      text: 'With two numbers, + adds them: `1 + 2` is 3. Only when a string is involved does it join. `\'1\' + 2` is `\'12\'`. Know which you have before using it.',
    },
  ],

  applications: [
    { title: 'Building web pages', text: 'Code that makes a page out of pieces collects the pieces and joins them once, because a page can have thousands of them.' },
    { title: 'Reports and files', text: 'A program writing a spreadsheet line by line joins the values of each line with commas, and the lines with line breaks.' },
    { title: 'Messages', text: 'A notification such as “Asha and 3 others liked your photo” is built from pieces with a template literal.' },
  ],

  interview: [
    {
      id: 'building-strings-loop-cost',
      level: 'intermediate',
      type: 'concept',
      question: 'What is the cost of building a string of n pieces with result = result + piece in a loop, and how would you avoid it?',
      expects:
        'That each join makes a new string and copies everything so far, so the total is 1 + 2 + … + n pieces: O(n²). The fix is to collect pieces in an array and join once: O(n). A strong answer mentions that some engines optimise repeated +, but that this is not guaranteed.',
      approach: 'Count what each turn copies, add it up, then give the fix and its cost.',
      steps: [
        'Strings are immutable, so each join makes a new string.',
        'The k-th join copies the k pieces built so far.',
        'In total: 1 + 2 + … + n = n × (n + 1) ÷ 2 pieces copied. O(n²).',
        'Instead, push each piece onto an array, O(1) amortized each, and join once at the end, copying each character once. O(n).',
        'Some JavaScript engines delay the copies for repeated +, but nothing guarantees it, and other languages do not.',
      ],
      why: 'The quadratic cost comes from copying the growing string again on every turn; joining once copies it once.',
      alternatives: ['Many languages offer a special growable text builder for the same purpose.'],
      hints: ['What does the third join have to copy?', 'What does 1 + 2 + 3 + … + n add up to?'],
      followUps: ['What is the cost of join itself?', 'Does the same problem happen with arrays?'],
    },
    {
      id: 'building-strings-join-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print?',
      snippet: {
        javascript: `const parts = ['a', 'b', 'c']

console.log(parts.join(''))
console.log(parts.join('-'))
console.log(parts.length)
`,
      },
      expects: 'abc, a-b-c and 3: join puts its argument between the pieces, not after the last, and does not change the array.',
      approach: 'Read what join puts between the pieces in each call.',
      steps: [
        'With the empty string between them, the pieces run together: abc.',
        'With a dash between them: a-b-c. There is no dash after the c.',
        'join builds a new string and leaves the array alone, so its length is still 3.',
      ],
      why: 'join makes one string from the pieces, with the separator only between neighbours.',
      alternatives: [],
      hints: ['Is there a separator after the last piece?', 'Does join change the array?'],
      followUps: ['What does `[].join(\', \')` give?', 'How would you put each piece on its own line?'],
    },
    {
      id: 'building-strings-csv',
      level: 'beginner',
      type: 'coding',
      question: 'Write a function that takes an array of numbers and returns them as one line with a comma between each, and no comma at the end.',
      expects: 'join with a comma, or a loop that adds the comma only before every number after the first. O(n).',
      approach: 'Use join, and mention how a loop would avoid the trailing comma.',
      steps: [
        'join puts its separator between the elements and never after the last.',
        'Numbers become text as they are joined.',
        'Return `numbers.join(\',\')`.',
        'An empty array gives the empty string.',
      ],
      code: {
        javascript: `function toLine(numbers) {
  return numbers.join(',')
}

console.log(toLine([4, 9, 2]))
`,
      },
      why: 'join builds one string, copying each character once, with separators only between elements.',
      complexity: { time: 'O(n) in the length of the result.', space: 'O(n): the new string.' },
      alternatives: ['A loop that pushes a comma before every element except the first, then joins the pieces with the empty string.'],
      hints: ['Which method puts something between elements?', 'What should an empty array give?'],
      followUps: ['How would you put a space after each comma?', 'How would you join the lines of a two-dimensional array?'],
      run: {
        kind: 'function',
        functionName: 'toLine',
        starter: {
          javascript: `function toLine(numbers) {
  // Return the numbers as one string, with a comma between each.
  return ''
}
`,
        },
        tests: [
          { args: [[4, 9, 2]], returns: '4,9,2' },
          { args: [[]], returns: '' },
          { args: [[7]], returns: '7' },
          { args: [[-1, 0, 10]], returns: '-1,0,10' },
        ],
      },
    },
    {
      id: 'building-strings-remove-spaces',
      level: 'advanced',
      type: 'complexity',
      question:
        'This function removes the spaces from a string of n characters. How does the time it takes grow with n in the worst case, and how much memory does it need? How would you make it faster?',
      snippet: {
        javascript: `function removeSpaces(text) {
  let result = text
  let i = 0

  while (i < result.length) {
    if (result[i] === ' ') {
      result = result.slice(0, i) + result.slice(i + 1)
    } else {
      i = i + 1
    }
  }

  return result
}

console.log(removeSpaces('a b c'))
`,
      },
      expects:
        'O(n²) time in the worst case, when many of the characters are spaces, and O(n) memory. Each removal builds a whole new string, copying everything except one character, so removing about n spaces copies about n characters each time. The fix is to collect the characters that are not spaces and join them once: O(n).',
      approach:
        'Look for hidden copying. Ask what each removal really costs, then which input makes the most removals.',
      steps: [
        'Strings are immutable, so `result.slice(0, i) + result.slice(i + 1)` cannot cut a character out. It builds a new string from everything else.',
        'That copies the whole rest of the string: up to n characters for one removal.',
        'The worst case is a string where most characters are spaces. With about n removals of up to n characters each, the copying adds up to about n²: O(n²).',
        'Memory: at the fullest moment, the current `result`, its two slices and the new string made from them are all held at once. That is a few times n characters: O(n).',
        'The faster way: visit each character once, push those that are not spaces onto an array, and join it once at the end. Every character is copied at most twice: O(n) time.',
      ],
      why: 'A removal looks like one small step, but on an immutable string it is a copy of nearly everything. Doing it inside a loop over the string makes a nested loop that no line of the code shows.',
      complexity: {
        time: 'O(n²) in the worst case, when most characters are spaces; O(n) when there are none.',
        space: 'O(n): the strings made along the way, a few times n characters at the fullest moment.',
      },
      answer: { time: 'quadratic', space: 'linear' },
      alternatives: [
        '`text.split(\' \').join(\'\')` removes every space in O(n), by the same idea: cut into pieces, then join once.',
      ],
      hints: [
        'What does the line with `slice` really do to make the new string?',
        'How many characters does one removal copy, and how many removals can there be?',
        'Try a string of n spaces: count the characters copied by each removal and add them up.',
      ],
      followUps: [
        'What is the best case, and why?',
        'Some engines can delay copying when strings are joined with +. Does that let you rely on this code being fast?',
      ],
    },
  ],

  exercises: [
    {
      id: 'building-strings-repeat',
      title: 'Repeat a piece',
      level: 'beginner',
      kind: 'function',
      functionName: 'repeatPiece',
      prompt: [
        'Write a function `repeatPiece(piece, count)` that returns a string made of `piece` repeated `count` times.',
        'Collect the pieces in an array and join them once. Do not join inside the loop.',
      ],
      examples: [
        { input: "repeatPiece('ab', 3)", output: "'ababab'" },
        { input: "repeatPiece('x', 0)", output: "''" },
      ],
      constraints: ['`count` is a whole number, 0 or more.', 'Do not use the built-in repeat method.'],
      starter: {
        javascript: `function repeatPiece(piece, count) {
  return piece
}
`,
      },
      tests: [
        { args: ['ab', 3], returns: 'ababab' },
        { args: ['x', 0], returns: '' },
        { args: ['x', 1], returns: 'x' },
        { args: ['no', 4], returns: 'nononono' },
        { args: ['', 5], returns: '' },
      ],
      hints: ['Push the piece onto an array `count` times.', 'Join the array with the empty string between the pieces.'],
      solutions: [
        {
          title: 'Collect, then join once',
          code: {
            javascript: `function repeatPiece(piece, count) {
  const parts = []
  for (let i = 0; i < count; i++) {
    parts.push(piece)
  }
  return parts.join('')
}
`,
          },
          explanation:
            'The loop only pushes, which copies no characters. The single join then writes each character of the result once. With a count of 0 the array is empty, and joining an empty array gives the empty string.',
          complexity: { time: 'O(n) in the length of the result.', space: 'O(n).' },
        },
      ],
    },
    {
      id: 'building-strings-sentence',
      title: 'Words into a sentence',
      level: 'beginner',
      kind: 'function',
      functionName: 'sentence',
      prompt: [
        'Write a function `sentence(words)` that joins the words with a space between each and a full stop at the end.',
        'An empty array gives the empty string.',
      ],
      examples: [
        { input: "sentence(['I', 'like', 'arrays'])", output: "'I like arrays.'" },
        { input: 'sentence([])', output: "''" },
      ],
      constraints: ['No space before the full stop.'],
      starter: {
        javascript: `function sentence(words) {
  return words.join(' ')
}
`,
      },
      tests: [
        { args: [['I', 'like', 'arrays']], returns: 'I like arrays.' },
        { args: [[]], returns: '' },
        { args: [['Hello']], returns: 'Hello.' },
        { args: [['a', 'b']], returns: 'a b.' },
      ],
      hints: ['join with a space does the gaps.', 'Add the full stop once, after joining, unless there are no words.'],
      solutions: [
        {
          title: 'Join with spaces, then one full stop',
          code: {
            javascript: `function sentence(words) {
  if (words.length === 0) {
    return ''
  }
  return words.join(' ') + '.'
}
`,
          },
          explanation:
            'join puts a space only between words, so there is none before the full stop. The full stop is added with one concatenation at the end. The empty array is handled first so that it does not come back as a lone full stop.',
          complexity: { time: 'O(n) in the length of the result.', space: 'O(n).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'string-building',
    input: { piece: 'ab', count: 5, method: 'join-each' },
    intro:
      'Building ababababab by joining one piece at a time. Watch each join make a whole new string, and the count of copied characters climb.',
  },

  experiment: {
    visualizer: 'string-building',
    intro: 'Choose a piece, how many to join, and how to build the string. The code counts every character copied into a new string.',
    tasks: [
      'Build 5 pieces of ab each way. Compare the characters copied.',
      'Build 8 pieces of abc by joining each time. How many characters were copied to make a string of 24?',
      'Double the number of pieces from 4 to 8, joining each time. What happens to the copies? And collecting?',
      'With one piece, is there any difference between the two ways? Why not?',
    ],
  },

  quiz: [
    {
      id: 'building-strings-quiz-copies',
      type: 'output',
      question: 'This program counts the characters copied in the simple picture of strings. What does it print?',
      code: {
        javascript: `let result = ''
let copied = 0

for (let i = 0; i < 3; i++) {
  result = result + 'x'
  copied = copied + result.length
}

console.log(result)
console.log(copied)
`,
      },
      answer: ['xxx', '6'],
      why: 'The joins make strings of 1, 2 and 3 characters, each written out in full: 1 + 2 + 3 = 6 characters copied to make xxx.',
    },
    {
      id: 'building-strings-quiz-cost',
      type: 'choice',
      question: 'A loop joins n pieces onto a string one at a time with +. In the simple picture of strings, how does the copying grow?',
      options: [
        { text: 'Like n × n: quadratic.', correct: true, why: 'The k-th join copies k pieces, so the total is 1 + 2 + … + n, about n × n ÷ 2.' },
        { text: 'Like n: linear.', why: 'There are n joins, but each one copies everything built so far, not just the new piece.' },
        { text: 'It does not grow: each join is one step.', why: 'Strings cannot be changed, so a join makes a new string and writes every character of it.' },
        { text: 'Like log n.', why: 'Nothing is halved here. The copying grows faster than the number of pieces.' },
      ],
    },
    {
      id: 'building-strings-quiz-separator',
      type: 'bug',
      question: 'This program should print red, green, blue with no comma at the end. Which line is wrong?',
      code: {
        javascript: `const words = ['red', 'green', 'blue']
const line = words.join('')

console.log(line)
`,
      },
      line: 2,
      fixed: {
        javascript: `const words = ['red', 'green', 'blue']
const line = words.join(', ')

console.log(line)
`,
      },
      fixedPrints: ['red, green, blue'],
      why: 'join puts its argument between the pieces. With the empty string they run together as redgreenblue; with a comma and a space they read red, green, blue.',
    },
    {
      id: 'building-strings-quiz-join',
      type: 'blank',
      question: 'Fill in the blank so that the pieces are joined once, into abc.',
      code: {
        javascript: `const parts = []
parts.push('a')
parts.push('b')
parts.push('c')

console.log(parts.___(''))
`,
      },
      answers: ['join'],
      prints: ['abc'],
      why: 'join makes one new string from all the pieces, with the given string between them. Each character is copied once.',
    },
    {
      id: 'building-strings-quiz-order',
      type: 'order',
      question: 'Put the steps of building a long string the efficient way into the right order.',
      steps: [
        'Make an empty array for the pieces.',
        'Push each piece onto the end of the array.',
        'When every piece is in, join the array once.',
        'Use the one finished string.',
      ],
      why: 'The pieces are collected first, which copies no characters, and joined once at the end, which copies each character once.',
    },
  ],

  takeaways: [
    'Concatenation joins strings end to end; + and template literals both do it.',
    'Every concatenation makes a new string, because strings cannot be changed.',
    'Joining n pieces one at a time copies 1 + 2 + … + n pieces in the simple picture: O(n²).',
    'Collect the pieces in an array and join once: O(n), in any language.',
    'Some engines soften the slow way, but nothing guarantees it.',
  ],

  related: [
    { module: 'searching', why: 'Finding a value in an array, slowly and quickly.' },
    { lesson: 'dynamic-arrays', why: 'Why pushing the pieces onto an array is cheap.' },
    { lesson: 'analyzing-code', why: 'Spotting the hidden cost inside an innocent loop.' },
  ],
}
