// Lesson 2 of "Strings". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'string-operations',
  module: 'strings',
  title: 'Turning round, checking and counting',
  summary:
    'Three everyday jobs with text, turning a string round, checking whether it reads the same both ways, and counting a character, each done by working through it one character at a time.',

  terms: [
    { term: 'palindrome', meaning: 'A word or phrase that reads the same forwards and backwards, such as level or noon.' },
    {
      term: 'case-sensitive',
      meaning: 'Treating capital and small letters as different. A comparison of strings with === is case-sensitive: \'A\' is not \'a\'.',
    },
  ],

  intro: [
    'Strings can be read character by character, and new strings can be built from old ones. That is enough to do almost anything with text.',
    'This lesson works through three classic jobs: writing a string backwards, checking whether it reads the same both ways, and counting how often a character appears. Each one shows a different shape of loop, and together they come up again and again, in programs and in interviews.',
  ],

  why: [
    'Text arrives from people, and people are untidy. They type capitals and small letters, add spaces, repeat letters. A program has to look through what was typed, character by character, to check it, clean it or count things in it.',
    'These three jobs are small, but the patterns inside them are not. Building a new string backwards, comparing from both ends towards the middle, and counting matches as you go are tools you will use on far bigger problems.',
  ],

  analogy: [
    'Imagine the word “level” spelled out with letter magnets.',
    {
      type: 'list',
      items: [
        '**To write it backwards**, take fresh magnets and copy the letters starting from the right-hand end.',
        '**To check whether it reads the same both ways**, put one finger on the first letter and another on the last. Compare them. If they match, move both fingers one letter towards the middle, and compare again. Stop when the fingers meet, or as soon as two letters differ.',
        '**To count the e’s**, run one finger along from left to right, adding one each time it lands on an e.',
      ],
    },
    'Notice the two-finger check never needs a second copy of the word. It just reads from both ends.',
  ],

  beginner: [
    'To turn a string round, build a new one, joining the characters on in reverse order:',
    {
      type: 'code',
      code: {
        javascript: `const text = 'stressed'
let reversed = ''

for (let i = text.length - 1; i >= 0; i--) {
  reversed = reversed + text[i]
}

console.log(reversed)
`,
      },
      caption: 'Prints desserts.',
    },
    'The counter starts at the last index and goes down to 0, so the last character is joined first.',
    'A word that reads the same both ways is a **palindrome**: level, noon, racecar. To check for one, compare the first character with the last, the second with the second-last, and so on, moving towards the middle:',
    {
      type: 'code',
      code: {
        javascript: `const text = 'level'
let left = 0
let right = text.length - 1
let same = true

while (left < right) {
  if (text[left] !== text[right]) {
    same = false
    break
  }
  left = left + 1
  right = right - 1
}

console.log(same)
`,
      },
      caption: 'Prints true.',
    },
    'For level: l and l match, e and e match, then left and right both reach the v in the middle and the loop stops. For lever the very first pair, l and r, differ, so the loop stops after one comparison.',
    'Comparing with `===` is **case-sensitive**: capital and small letters are different characters. So by this code, Anna is not a palindrome: A and a differ. Spaces count too, so race car fails, because the space is not in the middle.',
  ],

  technical: [
    'Turning a string round visits each character once and builds a new string of the same length: O(n) time, O(n) memory for the result.',
    'The two-end check does at most n ÷ 2 comparisons and can stop at the first pair that differs. Its worst case, a real palindrome, compares every pair: O(n). Its best case, the first and last characters differ, is one comparison. It needs only two indexes and a true-or-false variable: O(1) extra memory.',
    'There is a shorter way to check for a palindrome: turn the string round and compare it with the original, `text === reversed`. It is also O(n) in time, but it builds a whole second string, so it uses O(n) extra memory where the two-end check uses O(1).',
    'To ignore capitals, compare lower-case copies. `text.toLowerCase()` makes a new string with every capital made small, so it costs O(n) time and memory once, before the check:',
    {
      type: 'code',
      code: {
        javascript: `const text = 'Anna'
const lower = text.toLowerCase()
let same = true

for (let i = 0; i < lower.length; i++) {
  if (lower[i] !== lower[lower.length - 1 - i]) {
    same = false
  }
}

console.log(same)
`,
      },
      caption: 'Prints true.',
    },
    'Counting a character is a traversal with a count as the accumulator: one visit per character, O(n). Counting every different character at once needs somewhere to keep a count for each one; a later topic shows a structure made for exactly that.',
    'JavaScript also offers built-in methods. `text.split(\'\')` makes an array of the characters, an array’s `reverse()` method turns it round in place, and `join(\'\')` puts it back together into a string. `text.split(\'\').reverse().join(\'\')` reverses a string in one line, at O(n) time and O(n) memory, because it builds an array and a new string on the way.',
  ],

  figures: [
    {
      figure: 'palindrome-check',
      caption:
        'Checking level from both ends. The marks start at the first and last characters and move towards the middle while the characters match. When they meet, every pair has matched.',
    },
  ],

  walkthrough: {
    intro: 'Counting one letter in a word: a traversal of the characters, with a count as the accumulator.',
    code: {
      javascript: `const text = 'banana'
const letter = 'a'
let count = 0

for (let i = 0; i < text.length; i++) {
  if (text[i] === letter) {
    count = count + 1
  }
}

console.log(count)
`,
    },
    steps: [
      { lines: [1], text: 'The word to look through: six characters, at indexes 0 to 5.' },
      { lines: [2], text: 'The letter to count.' },
      { lines: [3], text: 'The accumulator, `count`, starts at 0.' },
      { lines: [5], text: 'Visit every index once, from 0 while it is less than 6.' },
      { lines: [6, 8], text: 'If the character here is the letter, add 1. It is an a at indexes 1, 3 and 5.' },
      { lines: [11], text: 'Every character has been visited once. Print the count, 3.' },
    ],
    output: ['3'],
  },

  complexity: {
    time: {
      summary: 'One visit to each character: the work grows in step with the length of the text.',
      best: 'Counting cannot stop early: every character might be the letter. A two-end palindrome check can stop after one comparison.',
      average: 'One visit per character, n in all.',
      worst: 'Every character is visited: n visits. For the palindrome check, a real palindrome is the worst case.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The loop body runs once for each index and does a fixed amount of work there.',
        'A text twice as long takes twice as many visits.',
      ],
    },
    space: {
      summary: 'A count and a counter, however long the text is.',
      growth: 'constant',
      why: ['Counting builds nothing new. Turning a string round would build a new string of n characters, O(n).'],
    },
  },

  prosCons: {
    pros: [
      'Each job is one pass over the characters: O(n).',
      'The two-end check needs no copy of the text and can stop early.',
      'The same loop shapes work on arrays as well as strings.',
    ],
    cons: [
      'Comparisons are case-sensitive, so untidy text must be cleaned first.',
      'Spaces and punctuation count as characters, which spoils checks such as palindromes in phrases.',
      'Building a reversed string, or a lower-case copy, costs O(n) extra memory.',
    ],
  },

  mistakes: [
    {
      title: 'Starting the reversal at the length',
      text: 'The last index is the length minus 1. Starting at the length reads one character past the end, which is undefined, and joining it on adds the word undefined to the string.',
      wrong: {
        javascript: `const text = 'abc'
let reversed = ''

for (let i = text.length; i >= 0; i--) {
  reversed = reversed + text[i]
}

console.log(reversed)
`,
      },
      right: {
        javascript: `const text = 'abc'
let reversed = ''

for (let i = text.length - 1; i >= 0; i--) {
  reversed = reversed + text[i]
}

console.log(reversed)
`,
      },
    },
    {
      title: 'Forgetting capitals',
      text: 'Anna, Level and Noon are palindromes to a reader but not to `===`. Make a lower-case copy before comparing when capitals should not matter.',
    },
    {
      title: 'Moving only one mark',
      text: 'In the two-end check, both marks must move towards the middle on every turn. Moving only one compares the wrong pairs.',
    },
  ],

  applications: [
    { title: 'Cleaning what people type', text: 'A sign-up form makes an email address lower case before comparing it, because people type capitals at random.' },
    { title: 'Counting letters', text: 'Word games count how many of each letter a word uses; text tools count words and characters.' },
    { title: 'Checking codes', text: 'Some identity numbers and codes are checked character by character before they are accepted.' },
  ],

  interview: [
    {
      id: 'string-operations-palindrome',
      level: 'beginner',
      type: 'coding',
      question: 'Write a function that checks whether a string is a palindrome, using O(1) extra memory.',
      expects:
        'Two indexes from the ends, moving inwards, returning false at the first mismatch. O(n) time, O(1) extra memory. A strong candidate asks whether capitals and spaces should count.',
      approach: 'Compare from both ends. Say why this needs no copy of the string.',
      steps: [
        'Put one index at the start and one at the end.',
        'While the first is less than the second, compare their characters.',
        'If they differ, return false straight away.',
        'Otherwise move both one place towards the middle.',
        'If the indexes meet without a mismatch, return true.',
      ],
      code: {
        javascript: `function isPalindrome(text) {
  let left = 0
  let right = text.length - 1

  while (left < right) {
    if (text[left] !== text[right]) {
      return false
    }
    left = left + 1
    right = right - 1
  }

  return true
}

console.log(isPalindrome('racecar'))
`,
      },
      why: 'A string reads the same both ways exactly when every character matches the one at the same distance from the other end.',
      complexity: { time: 'O(n): at most n ÷ 2 comparisons.', space: 'O(1): two indexes.' },
      alternatives: ['Compare the string with a reversed copy: shorter to write, but O(n) extra memory.'],
      hints: ['Which character should the first one match?', 'When can you stop?'],
      followUps: ['How would you ignore capitals and spaces?', 'Why does the loop stop when left is no longer less than right?'],
      run: {
        kind: 'function',
        functionName: 'isPalindrome',
        starter: {
          javascript: `function isPalindrome(text) {
  // Return true if text reads the same both ways, and false if not.
  return false
}
`,
        },
        tests: [
          { args: ['racecar'], returns: true },
          { args: ['abba'], returns: true },
          { args: ['abca'], returns: false },
          { args: [''], returns: true },
          { args: ['a'], returns: true },
          { args: ['Noon'], returns: false },
        ],
      },
    },
    {
      id: 'string-operations-reverse-cost',
      level: 'beginner',
      type: 'concept',
      question: 'What does it cost to turn a string round in JavaScript, and why can it not be done in place?',
      expects: 'O(n) time to visit the characters and O(n) memory for the new string. It cannot be done in place because strings are immutable; an array of characters could be turned round in place, then joined.',
      approach: 'Count the work, then explain where the memory goes and why.',
      steps: [
        'Every character must be read once: O(n) time.',
        'Strings cannot be changed, so the characters cannot be swapped where they are.',
        'A new string of n characters must be built: O(n) memory.',
        'With an array of characters, the ends can be swapped in place, O(1) extra memory, and the array joined back into a string at the end.',
      ],
      why: 'Immutability rules out swapping inside the string itself.',
      alternatives: ['`text.split(\'\').reverse().join(\'\')` is one line with the same costs.'],
      hints: ['Can you swap two characters of a string?', 'How long is the result?'],
      followUps: ['How would you reverse the words of a sentence instead of its characters?'],
    },
    {
      id: 'string-operations-count-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print?',
      snippet: {
        javascript: `const text = 'Mississippi'
let count = 0

for (const char of text) {
  if (char === 's') {
    count = count + 1
  }
}

console.log(count)
`,
      },
      expects: 'The answer 4, found by checking each character; a careful candidate notes that the capital M would not match a small m.',
      approach: 'Go through the characters, marking each s.',
      steps: [
        'The characters are M, i, s, s, i, s, s, i, p, p, i.',
        'The small s appears at positions 2, 3, 5 and 6.',
        'So the count reaches 4.',
      ],
      why: 'The loop visits every character once and the comparison picks out exactly the small s characters.',
      alternatives: [],
      hints: ['Write the characters out with their indexes.', 'Is the comparison case-sensitive?'],
      followUps: ['What would it print if the letter were m?', 'How would you count every letter at once?'],
    },
  ],

  exercises: [
    {
      id: 'string-operations-reverse',
      title: 'Write it backwards',
      level: 'beginner',
      kind: 'function',
      functionName: 'reverseText',
      prompt: ['Write a function `reverseText(text)` that returns a new string with the characters of `text` in reverse order. Build it with a loop.'],
      examples: [
        { input: "reverseText('stressed')", output: "'desserts'" },
        { input: "reverseText('a')", output: "'a'" },
      ],
      constraints: ['Do not use split, reverse or join.'],
      starter: {
        javascript: `function reverseText(text) {
  let reversed = ''
  return reversed
}
`,
      },
      tests: [
        { args: ['stressed'], returns: 'desserts' },
        { args: ['a'], returns: 'a' },
        { args: [''], returns: '' },
        { args: ['ab cd'], returns: 'dc ba' },
        { args: ['level'], returns: 'level' },
      ],
      hints: ['Start the counter at the last index, `text.length - 1`.', 'Count down while the counter is at least 0.'],
      solutions: [
        {
          title: 'Join from the end',
          code: {
            javascript: `function reverseText(text) {
  let reversed = ''
  for (let i = text.length - 1; i >= 0; i--) {
    reversed = reversed + text[i]
  }
  return reversed
}
`,
          },
          explanation:
            'The loop reads the characters from the last to the first and joins each one onto the end of the new string, so the new string is the old one backwards. The empty string never enters the loop and comes back empty.',
          complexity: { time: 'O(n) visits.', space: 'O(n): the new string.' },
        },
      ],
    },
    {
      id: 'string-operations-loose-palindrome',
      title: 'A palindrome, whatever the capitals',
      level: 'intermediate',
      kind: 'function',
      functionName: 'isLoosePalindrome',
      prompt: [
        'Write a function `isLoosePalindrome(text)` that returns `true` if `text` reads the same both ways when capital letters are treated as small ones, and `false` otherwise.',
        'Spaces still count as characters.',
      ],
      examples: [
        { input: "isLoosePalindrome('Anna')", output: 'true' },
        { input: "isLoosePalindrome('Lever')", output: 'false' },
      ],
      constraints: ['Use O(1) extra memory apart from one lower-case copy.'],
      starter: {
        javascript: `function isLoosePalindrome(text) {
  return text === 'Anna'
}
`,
      },
      tests: [
        { args: ['Anna'], returns: true },
        { args: ['Lever'], returns: false },
        { args: ['level'], returns: true },
        { args: ['a'], returns: true },
        { args: [''], returns: true },
        { args: ['RaceCar'], returns: true },
        { args: ['race car'], returns: false },
      ],
      hints: ['Make a lower-case copy first with toLowerCase.', 'Then compare from both ends, as in the lesson.'],
      solutions: [
        {
          title: 'Lower case, then both ends',
          code: {
            javascript: `function isLoosePalindrome(text) {
  const lower = text.toLowerCase()
  let left = 0
  let right = lower.length - 1

  while (left < right) {
    if (lower[left] !== lower[right]) {
      return false
    }
    left = left + 1
    right = right - 1
  }

  return true
}
`,
          },
          explanation:
            'Making one lower-case copy turns every capital into its small letter, so the case-sensitive comparison no longer sees a difference between A and a. The rest is the two-end check. race car still fails: the space sits fifth from the start but fourth from the end.',
          complexity: { time: 'O(n).', space: 'O(n) for the lower-case copy; the check itself is O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'string-ops',
    input: { text: 'level', job: 'palindrome', letter: 'e' },
    intro:
      'Checking whether level reads the same both ways. Watch the two marks compare from the ends and move towards the middle.',
  },

  experiment: {
    visualizer: 'string-ops',
    intro: 'Type some text and choose a job: turn it round, check it from both ends, or count one letter.',
    tasks: [
      'Check lever. After how many comparisons does the check stop?',
      'Check Anna. Why does this code say no?',
      'Check race car. Which pair of characters fails?',
      'Turn stressed round. How many new strings are made on the way?',
      'Count the a in banana, then in Banana. Does the capital B change the count?',
    ],
  },

  quiz: [
    {
      id: 'string-operations-quiz-reverse',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const text = 'drawer'
let reversed = ''

for (let i = text.length - 1; i >= 0; i--) {
  reversed = reversed + text[i]
}

console.log(reversed)
`,
      },
      answer: ['reward'],
      why: 'The loop joins the characters from the last to the first: r, e, w, a, r, d.',
    },
    {
      id: 'string-operations-quiz-case',
      type: 'choice',
      question: 'Using the two-end check with ===, which of these is a palindrome?',
      options: [
        { text: 'noon', correct: true, why: 'n matches n and o matches o: every pair matches.' },
        { text: 'Noon', why: 'The comparison is case-sensitive: N and n are different characters.' },
        { text: 'no one', why: 'The first character is n and the last is e. They differ, so the check stops at once.' },
        { text: 'moon', why: 'm and n differ at once, so the check stops after one comparison.' },
      ],
    },
    {
      id: 'string-operations-quiz-start',
      type: 'bug',
      question: 'This program should print the word backwards, cba. It prints undefinedcba. Which line is wrong?',
      code: {
        javascript: `const text = 'abc'
let reversed = ''

for (let i = text.length; i >= 0; i--) {
  reversed = reversed + text[i]
}

console.log(reversed)
`,
      },
      line: 4,
      fixed: {
        javascript: `const text = 'abc'
let reversed = ''

for (let i = text.length - 1; i >= 0; i--) {
  reversed = reversed + text[i]
}

console.log(reversed)
`,
      },
      fixedPrints: ['cba'],
      why: 'The last index is the length minus 1. At index 3 there is no character, so text[3] is undefined, and joining it on adds the word undefined.',
    },
    {
      id: 'string-operations-quiz-lower',
      type: 'blank',
      question: 'Fill in the blank with the method that makes the comparison ignore capitals.',
      code: {
        javascript: `const a = 'Level'
const b = 'level'

console.log(a.___() === b.toLowerCase())
`,
      },
      answers: ['toLowerCase'],
      prints: ['true'],
      why: 'toLowerCase makes a new string with every capital made small, so Level and level become the same string.',
    },
    {
      id: 'string-operations-quiz-steps',
      type: 'order',
      question: 'Put the steps of the two-end palindrome check into the right order.',
      steps: [
        'Put one mark on the first character and one on the last.',
        'Compare the characters under the two marks.',
        'If they match, move both marks one place towards the middle.',
        'Stop when the marks meet, or as soon as two characters differ.',
      ],
      why: 'The marks start at the ends and work inwards, comparing as they go, until there is no pair left or a pair fails.',
    },
  ],

  takeaways: [
    'To turn a string round, build a new one from the last character to the first: O(n) time and memory.',
    'A palindrome reads the same both ways. Check one from both ends towards the middle: O(n) time, O(1) memory, stopping at the first mismatch.',
    'Comparisons with === are case-sensitive; make lower-case copies when capitals should not matter.',
    'Counting a character is a traversal with a count: O(n).',
    'split, reverse and join do it in one line, at O(n) memory.',
  ],

  related: [
    { lesson: 'building-strings', why: 'What joining one character at a time really costs.' },
    { lesson: 'array-traversal', why: 'The same loop shapes, on arrays.' },
    { module: 'two-pointers', why: 'The two-end check, grown into a whole family of methods.' },
  ],
}
