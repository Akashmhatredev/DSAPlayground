// Lesson 1 of "Strings". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'strings-intro',
  module: 'strings',
  title: 'Strings: a row of characters',
  summary:
    'A string is kept as a row of characters with indexes, read like an array, but once it is made it can never be changed.',

  terms: [
    {
      term: 'immutable',
      meaning: 'Unable to be changed once made. A string is immutable: anything that seems to change it really makes a new string.',
    },
    { term: 'empty string', meaning: 'A string with no characters in it, written as two quote marks with nothing between: \'\'. Its length is 0.' },
  ],

  intro: [
    'You met strings in the lesson on values: text between quote marks, such as `\'hello\'`. Since then you have printed them and joined them with `+`.',
    'Now that you know arrays, a string turns out to be familiar. It is a row of characters, numbered from 0, with a length. You read it exactly as you read an array.',
    'With one big difference. You cannot change a character of a string. This lesson shows what that means, why it is so, and how programs work with text anyway.',
  ],

  why: [
    'Text is everywhere in programs: names, messages, addresses, web pages, passwords. Almost every program reads, checks and builds strings.',
    'Knowing how a string is kept tells you what is cheap and what is not. Reading any character is one step, as with an array. Changing one is not even possible: you build a new string instead, and that costs one step for every character.',
    'It also explains some puzzles. Why does a method such as `toUpperCase` not change the string you call it on? Why can a string be passed around freely without anyone spoiling it? Both follow from the fact that strings never change.',
  ],

  analogy: [
    'Picture a word spelled out with letter magnets on a fridge door: c, a, t, side by side.',
    'So far it is like an array: each letter has a place, numbered from the left, starting at 0. You can read the letter at place 1 straight away: a.',
    'Now imagine the magnets are glued down. You cannot swap the c for a b. To show “bat”, you take three fresh magnets and spell the new word next to the old one. The old word is still there, exactly as it was.',
    'That is how strings behave: every “change” is really a new word made beside the old one.',
  ],

  beginner: [
    'A string is a row of characters. Each character has an index, starting at 0, and the string has a length, just like an array:',
    {
      type: 'code',
      code: {
        javascript: `const word = 'lockers'

console.log(word[0])
console.log(word[3])
console.log(word.length)
console.log(word[word.length - 1])
`,
      },
      caption: 'Prints l, then k, then 7, then s.',
    },
    'Spaces and punctuation are characters too. `\'hi there\'` has 8 characters, because the space counts.',
    'A string with no characters at all is the **empty string**, written `\'\'`. Its length is 0. It is often the starting value when a string is built up piece by piece, the way 0 is the starting value of a total.',
    'Here is the difference from an array. Try to change a character:',
    {
      type: 'code',
      code: {
        javascript: `const word = 'cat'

word[0] = 'b'

console.log(word)
`,
      },
      caption: 'Prints cat.',
    },
    'Nothing happened. A string cannot be changed once it is made: it is **immutable**. In JavaScript the line above simply does nothing. In strict mode, which many programs use, it stops the program with an error instead.',
    'To get `\'bat\'` you make a new string. Joining with `+` always makes a new one:',
    {
      type: 'code',
      code: {
        javascript: `const word = 'cat'
const changed = 'b' + word[1] + word[2]

console.log(changed)
console.log(word)
`,
      },
      caption: 'Prints bat, then cat.',
    },
  ],

  technical: [
    'Like the elements of an array, the characters of a string sit side by side in memory, so reading any character by its index is one step: O(1).',
    'A string’s methods never change it. Each one that seems to returns a new string, and leaves the old one as it was:',
    {
      type: 'code',
      code: {
        javascript: `const name = 'Asha'
const loud = name.toUpperCase()

console.log(loud)
console.log(name)
`,
      },
      caption: 'Prints ASHA, then Asha.',
    },
    'Making a new string means writing every one of its characters, so “changing one letter” of a string of n characters costs O(n) time and O(n) memory for the new string. Compare that with an array, where changing one element is O(1).',
    '`text.slice(start, end)` makes a new string from part of another: the characters from index `start` up to, but not including, index `end`. `\'lockers\'.slice(0, 4)` is `\'lock\'`. With one number it goes to the end: `\'lockers\'.slice(4)` is `\'ers\'`. Because it builds a new string, it costs one step per character copied.',
    'Why make strings immutable? Because a string can then be shared safely. If two parts of a program hold the same string, neither can change it under the other. That also lets the computer keep a single copy of a string that appears many times.',
    'Strings are compared with `===`, character by character. Capital and small letters are different characters, so `\'Cat\' === \'cat\'` is false.',
    'A `for...of` loop goes through the characters of a string one at a time, exactly as it goes through the elements of an array.',
  ],

  figures: [
    {
      figure: 'string-chars',
      caption:
        'The string \'cat\' as a row of characters with indexes. Changing the first letter does not alter it: a new string, \'bat\', is made beside it, and the old one stays as it was.',
    },
  ],

  walkthrough: {
    intro: 'Making a copy of a word with one letter changed. The old word is never altered: a new string is built, one character at a time.',
    code: {
      javascript: `const word = 'cat'
const index = 0
const letter = 'b'
let changed = ''

for (let i = 0; i < word.length; i++) {
  if (i === index) {
    changed = changed + letter
  } else {
    changed = changed + word[i]
  }
}

console.log(changed)
console.log(word)
`,
    },
    steps: [
      { lines: [1], text: 'The word to start from. It will not be changed.' },
      { lines: [2, 3], text: 'The plan: put b at index 0.' },
      { lines: [4], text: 'The new string starts as the empty string, ready to be built up.' },
      { lines: [6], text: 'Go through every index of the old word, from 0 to 2.' },
      { lines: [7, 8], text: 'At the index to change, join the new letter on. That makes a new string, b.' },
      { lines: [9, 10], text: 'At every other index, join the old word’s character on: ba, then bat. Each join makes a new string.' },
      { lines: [14, 15], text: 'Print the new string, bat, and the old one, cat, which is exactly as it was.' },
    ],
    output: ['bat', 'cat'],
  },

  complexity: {
    time: {
      summary: 'Changing one letter means building a whole new string: one step for each character.',
      best: 'There is no shortcut: every character of the old word is looked at once, wherever the change is.',
      average: 'One step per character, n in all.',
      worst: 'The same n steps. A word twice as long takes twice as many.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'A string cannot be changed, so the only way to a different string is to make a new one with every character in it.',
        'The loop visits each of the n characters once. In an array, the same change would be one step.',
      ],
    },
    space: {
      summary: 'A new string as long as the old one.',
      growth: 'linear',
      why: ['The new string has n characters, and the old one is still there beside it. The extra memory grows in step with the length of the word.'],
    },
  },

  prosCons: {
    pros: [
      'Any character can be read in one step from its index.',
      'A string can be shared freely: nothing can change it behind your back.',
      'Methods such as toUpperCase are safe to call: the original is never altered.',
    ],
    cons: [
      'Changing even one character means building a whole new string.',
      'Assigning to a character silently does nothing in JavaScript, unless strict mode is on.',
      'Capital and small letters are different characters, which catches out comparisons.',
    ],
  },

  mistakes: [
    {
      title: 'Expecting a method to change the string',
      text: '`toUpperCase` returns a new string. Calling it without keeping the result throws the result away, and the original is unchanged.',
      wrong: {
        javascript: `let name = 'asha'

name.toUpperCase()

console.log(name)
`,
      },
      right: {
        javascript: `let name = 'asha'

name = name.toUpperCase()

console.log(name)
`,
      },
    },
    {
      title: 'Assigning to a character',
      text: '`word[0] = \'b\'` does not change the string. Build a new string, with `+`, `slice` or a loop, and keep it in a variable.',
      wrong: {
        javascript: `const word = 'cat'

word[0] = 'b'

console.log(word)
`,
      },
      right: {
        javascript: `const word = 'cat'
const changed = 'b' + word.slice(1)

console.log(changed)
`,
      },
    },
    {
      title: 'Forgetting that spaces are characters',
      text: 'The length of `\'hi there\'` is 8, not 7. A space at the start or the end of a string is easy to miss and still counts.',
    },
  ],

  applications: [
    { title: 'Names and messages', text: 'Every name, message and label a program shows is a string, read and built character by character.' },
    { title: 'Checking what people type', text: 'A form checks that a postcode has the right length and that its characters are letters and digits where they should be.' },
    { title: 'Safe sharing', text: 'Because a string cannot change, a program can hand the same string to many parts of itself without making copies.' },
  ],

  interview: [
    {
      id: 'strings-intro-immutable',
      level: 'beginner',
      type: 'concept',
      question: 'Strings are immutable in JavaScript. What does that mean, and what does it cost?',
      expects:
        'That a string cannot be changed after it is made, so every operation that seems to change one makes a new string. The cost: changing one character is O(n), not O(1) as in an array. A strong answer gives a benefit too, such as safe sharing.',
      approach: 'Define it, show it with an example, then give the cost and the benefit.',
      steps: [
        'Immutable means a string cannot be changed after it is made.',
        'Assigning to a character does nothing; methods like toUpperCase return a new string.',
        'So changing one character means building a new string of n characters: O(n) time and memory.',
        'The benefit: a string can be shared freely, because nobody can change it.',
      ],
      why: 'Every apparent change produces a new string, and making a string writes every one of its characters.',
      alternatives: ['When many changes are needed, work on an array of characters and join it into a string at the end.'],
      hints: ['What does `word[0] = \'b\'` do?', 'What does toUpperCase return?'],
      followUps: ['How would you change many characters cheaply?', 'What does a loop that joins one character at a time cost?'],
    },
    {
      id: 'strings-intro-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print?',
      snippet: {
        javascript: `const word = 'hello'
const upper = word.toUpperCase()

console.log(word)
console.log(upper)
console.log(word.length)
`,
      },
      expects: 'hello, HELLO and 5: toUpperCase returns a new string and leaves word alone.',
      approach: 'Ask what the method returns and whether it touches the original.',
      steps: [
        '`toUpperCase` makes a new string, HELLO, and returns it. word is not changed.',
        'The first line prints word: hello.',
        'The second prints the new string: HELLO.',
        'The third prints the length of word: 5.',
      ],
      why: 'Strings are immutable, so a method can only make a new string, never alter the old one.',
      alternatives: [],
      hints: ['Does toUpperCase change word?', 'How many characters does hello have?'],
      followUps: ['How would you make word itself hold the capital letters?', 'What is the cost of toUpperCase on a string of n characters?'],
    },
    {
      id: 'strings-intro-capitalise',
      level: 'beginner',
      type: 'coding',
      question: 'Write a function that returns a string with its first letter made a capital, leaving the rest as it is. An empty string comes back empty.',
      expects: 'Handle the empty string, then join the first character in capitals with the rest, using slice. O(n), because a new string is made.',
      approach: 'Deal with the empty string first, then build the new string from two pieces.',
      steps: [
        'If the string is empty, return it: there is no first letter.',
        'Make the first character a capital with toUpperCase.',
        'Take the rest with slice(1).',
        'Join the two and return the new string.',
      ],
      code: {
        javascript: `function capitalise(word) {
  if (word.length === 0) {
    return word
  }
  return word[0].toUpperCase() + word.slice(1)
}

console.log(capitalise('lockers'))
`,
      },
      why: 'The original cannot be changed, so the function returns a new string made of the changed first letter and a copy of the rest.',
      complexity: { time: 'O(n): the new string has n characters.', space: 'O(n): the new string.' },
      alternatives: [
        '`word.slice(0, 1).toUpperCase() + word.slice(1)` needs no check for the empty string, because slicing the empty string gives the empty string. It costs the same.',
      ],
      hints: ['What is `\'\'[0]`?', 'Which method gives the rest of a string after its first character?'],
      followUps: ['How would you capitalise every word of a sentence?', 'Why is this O(n) and not O(1)?'],
      run: {
        kind: 'function',
        functionName: 'capitalise',
        starter: {
          javascript: `function capitalise(word) {
  // Return a new string with the first letter made a capital.
  return word
}
`,
        },
        tests: [
          { args: ['lockers'], returns: 'Lockers' },
          { args: [''], returns: '' },
          { args: ['a'], returns: 'A' },
          { args: ['Hello'], returns: 'Hello' },
          { args: ['hello world'], returns: 'Hello world' },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'strings-intro-ends',
      title: 'First and last letters',
      level: 'beginner',
      kind: 'function',
      functionName: 'ends',
      prompt: [
        'Write a function `ends(word)` that returns a new string made of the first and the last character of `word`.',
        'A word of one character gives that character twice. The empty string gives the empty string.',
      ],
      examples: [
        { input: "ends('lockers')", output: "'ls'" },
        { input: "ends('a')", output: "'aa'" },
      ],
      constraints: ['Return a new string; do not try to change `word`.'],
      starter: {
        javascript: `function ends(word) {
  return word[0]
}
`,
      },
      tests: [
        { args: ['lockers'], returns: 'ls' },
        { args: ['a'], returns: 'aa' },
        { args: [''], returns: '' },
        { args: ['hi'], returns: 'hi' },
        { args: ['hello world'], returns: 'hd' },
      ],
      hints: ['The last index is `word.length - 1`.', 'Deal with the empty string first: it has no characters to read.'],
      solutions: [
        {
          title: 'Read two characters, join them',
          code: {
            javascript: `function ends(word) {
  if (word.length === 0) {
    return ''
  }
  return word[0] + word[word.length - 1]
}
`,
          },
          explanation:
            'Reading two characters is two steps, and joining them makes a new string of two characters, so the work does not depend on the length of the word. The empty string is handled first, because it has no index 0 to read.',
          complexity: { time: 'O(1): two reads and one join of two characters.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'strings-intro-swap-letter',
      title: 'Change one letter',
      level: 'beginner',
      kind: 'function',
      functionName: 'replaceAt',
      prompt: [
        'Write a function `replaceAt(word, index, letter)` that returns a new string: `word` with the character at `index` replaced by `letter`.',
        'If `index` is out of range, return a copy of `word` unchanged. Build the new string with a loop.',
      ],
      examples: [
        { input: "replaceAt('cat', 0, 'b')", output: "'bat'" },
        { input: "replaceAt('cat', 5, 'b')", output: "'cat'" },
      ],
      constraints: ['Do not use slice. Build the new string one character at a time.'],
      starter: {
        javascript: `function replaceAt(word, index, letter) {
  return word
}
`,
      },
      tests: [
        { args: ['cat', 0, 'b'], returns: 'bat' },
        { args: ['cat', 2, 'p'], returns: 'cap' },
        { args: ['cat', 5, 'b'], returns: 'cat' },
        { args: ['a', 0, 'I'], returns: 'I' },
        { args: ['lockers', 3, 'r'], returns: 'locrers' },
      ],
      hints: ['Start with the empty string.', 'Go through every index: join the new letter at `index`, and the old character everywhere else.'],
      solutions: [
        {
          title: 'Build it character by character',
          code: {
            javascript: `function replaceAt(word, index, letter) {
  let changed = ''
  for (let i = 0; i < word.length; i++) {
    if (i === index) {
      changed = changed + letter
    } else {
      changed = changed + word[i]
    }
  }
  return changed
}
`,
          },
          explanation:
            'The original word is only read. The loop joins one character per index onto a new string, taking the new letter at `index`. If `index` is out of range the loop never reaches it, so the result is a plain copy, which is exactly what is wanted.',
          complexity: { time: 'O(n): one join per character.', space: 'O(n): the new string.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'string-edit',
    input: { word: 'cat', index: 0, letter: 'b' },
    intro:
      'Trying to change the c of cat to b. The direct way does nothing. Then watch a new string being built beside the old one, which never changes.',
  },

  experiment: {
    visualizer: 'string-edit',
    intro: 'Choose a word, a position and a new letter. The code tries to change the word, then builds a changed copy.',
    tasks: [
      'Change the last letter of cat. How many new strings are made on the way to the answer?',
      'Use a word of 10 letters. Does changing one letter take more steps than for cat? Why?',
      'Choose a position past the end of the word. What does the new string hold?',
      'After every run, look at what word holds at the end. Has it ever changed?',
    ],
  },

  quiz: [
    {
      id: 'strings-intro-quiz-read',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const city = 'Pune'

console.log(city[1])
console.log(city.length)
console.log(city[city.length - 1])
`,
      },
      answer: ['u', '4', 'e'],
      why: 'Index 1 is the second character, u. The string has 4 characters, so the last index is 3, which holds e.',
    },
    {
      id: 'strings-intro-quiz-immutable',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const word = 'dog'

word[0] = 'l'
const loud = word.toUpperCase()

console.log(word)
console.log(loud)
`,
      },
      answer: ['dog', 'DOG'],
      why: 'A string cannot be changed, so the assignment does nothing. toUpperCase makes a new string, DOG, and leaves word as it was.',
    },
    {
      id: 'strings-intro-quiz-keep',
      type: 'bug',
      question: 'This program should print the name in capitals, ASHA. It prints asha. Which line is wrong?',
      code: {
        javascript: `let name = 'asha'

name.toUpperCase()

console.log(name)
`,
      },
      line: 3,
      fixed: {
        javascript: `let name = 'asha'

name = name.toUpperCase()

console.log(name)
`,
      },
      fixedPrints: ['ASHA'],
      why: 'toUpperCase returns a new string; it cannot change the old one. The new string must be kept, here by assigning it back to `name`.',
    },
    {
      id: 'strings-intro-quiz-empty',
      type: 'blank',
      question: 'Fill in the blank so that the new string starts empty and the loop builds a copy of the word.',
      code: {
        javascript: `const word = 'cat'
let copy = ___

for (const letter of word) {
  copy = copy + letter
}

console.log(copy)
`,
      },
      answers: ["''", '""'],
      prints: ['cat'],
      why: 'The empty string has no characters, so joining the letters onto it one by one gives exactly the word. It plays the part that 0 plays for a total.',
    },
    {
      id: 'strings-intro-quiz-meaning',
      type: 'choice',
      question: 'What does it mean that strings are immutable?',
      options: [
        { text: 'A string cannot be changed once it is made; a “change” makes a new string.', correct: true, why: 'That is the meaning. Methods and joins return new strings and leave the old ones alone.' },
        { text: 'A string cannot be read character by character.', why: 'Characters can be read by index, in one step, just as with an array.' },
        { text: 'A variable holding a string cannot be given a new value.', why: 'A variable declared with let can be given a new string. It is the string itself that cannot change.' },
        { text: 'A string cannot be joined to another string.', why: 'Strings can be joined with +. The join makes a new string.' },
      ],
    },
  ],

  takeaways: [
    'A string is a row of characters with indexes from 0 and a length, read just like an array.',
    'The empty string, \'\', has no characters and a length of 0.',
    'Strings are immutable: assigning to a character does nothing, and methods return new strings.',
    'Changing one character means building a new string: O(n), where an array would take O(1).',
    'Capital and small letters are different characters.',
  ],

  related: [
    { lesson: 'string-operations', why: 'Turning a string round, checking it, and counting its characters.' },
    { lesson: 'variables-and-values', why: 'Where strings were first met.' },
    { lesson: 'arrays-intro', why: 'The row of numbered places that a string is laid out like.' },
  ],
}
