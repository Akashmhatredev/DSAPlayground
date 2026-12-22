// Lesson 1 of "Advanced string algorithms". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'pattern-matching-intro',
  module: 'advanced-strings',
  title: 'Pattern matching: finding a word in a text',
  summary:
    'Pattern matching finds every place a short pattern appears in a longer text; the naive way tries every shift and compares letter by letter, which is simple and correct but can take about n × m comparisons.',

  terms: [
    {
      term: 'pattern matching',
      meaning: 'Finding every place where a short piece of text, the pattern, appears inside a longer text. Each place is given as the position in the text where the pattern starts.',
    },
    {
      term: 'naive pattern matching',
      meaning: 'Pattern matching by trying every shift in turn: put the pattern under the text at each starting place, and compare letter by letter until two letters differ or the whole pattern matches.',
    },
  ],

  intro: [
    'You have probably used the find box in a browser or an editor: type a word, and every place it appears on the page lights up. Behind that box is a question that every program handling text has to answer. Where, in a long text, does a short piece of text appear?',
    'This lesson gives the simplest answer, which tries every place in turn, and counts exactly how much work it does. It also shows the inputs that make it slow. Those inputs are the reason the next three lessons exist.',
  ],

  why: [
    'Text is everywhere: web pages, books, records of what a server did, the letters of a genome. Programs search it all the time, often for many patterns, and often in texts of millions of letters.',
    'JavaScript already has `indexOf` and `includes` for strings, so why learn to do it yourself? Because you need to know what they cost, how to find every place and not just the first, and how to change the search when the built-in one does not fit, such as a letter that may match anything. And a method that is obviously correct is where every faster method starts: it is what the faster ones are checked against.',
  ],

  analogy: [
    'You are asked to find every place a phrase appears in a book with no index. You put your finger under the first letter of the first page and hold the phrase beside it. You compare the phrase’s first letter with the letter above your finger, then its second letter with the next one along, and so on.',
    'If every letter agrees, you write down the page and the place. If one letter differs, you stop comparing, move your finger one letter along, and start again from the first letter of the phrase. You carry on to the last place on the last page where the whole phrase still fits.',
    'It always works, and it never misses a place. But imagine a book full of the letter a, and a phrase of a’s that ends in b. At almost every place you read most of the phrase before it fails, then move one letter along and read the same letters all over again.',
  ],

  beginner: [
    '**Pattern matching** is finding every place where a short piece of text, the pattern, appears inside a longer one, the text. A place is given as the position in the text where the pattern starts.',
    'Take the text `abracadabra` and the pattern `abra`. The text has 11 letters, at positions 0 to 10, and the pattern has 4. Put the pattern under the text so that it starts at position 0. Where it starts is called its shift. Compare the letters one pair at a time. If every pair matches, the pattern appears at that shift. If a pair differs, stop at once. Either way, slide the pattern one place to the right and try again.',
    '**Naive pattern matching** does exactly that, from shift 0 up to the last shift where the pattern still fits: the length of the text minus the length of the pattern. Here that is 11 − 4 = 7, so there are 8 shifts to try. Naive here means simple and direct, not foolish.',
    {
      type: 'table',
      caption: 'Naive pattern matching for abra in abracadabra',
      head: ['Shift', 'Text letters under the pattern', 'What happens', 'Comparisons'],
      rows: [
        ['0', 'abra', 'All 4 match: found at 0.', '4'],
        ['1', 'brac', 'a against b: they differ.', '1'],
        ['2', 'raca', 'a against r: they differ.', '1'],
        ['3', 'acad', 'a matches, then b against c: they differ.', '2'],
        ['4', 'cada', 'a against c: they differ.', '1'],
        ['5', 'adab', 'a matches, then b against d: they differ.', '2'],
        ['6', 'dabr', 'a against d: they differ.', '1'],
        ['7', 'abra', 'All 4 match: found at 7.', '4'],
      ],
    },
    'The pattern is found at 0 and 7, after 16 comparisons of two letters.',
    {
      type: 'code',
      code: {
        javascript: `function search(text, pattern) {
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

console.log(search('abracadabra', 'abra').join(', '))
`,
      },
      caption: 'Prints 0, 7.',
    },
    '`j` counts how many letters have matched at this shift. The `while` loop stops at the first pair that differs, or when `j` reaches the length of the pattern, which means every letter matched.',
    'Matches can overlap. After a match, slide on by one place, not by the length of the pattern, because another match can start inside this one. In `abababa` the pattern `aba` is found at 0, 2 and 4, and the matches at 0 and 2 share the letter at position 2.',
    'Now the slow case. Take the text `aaaaaaaaaaab`, eleven a’s and then a b, and the pattern `aaaab`. At every shift but the last, the first four letters match and the fifth, the b, meets an a. Each of the 8 shifts makes 5 comparisons: 40 in all, to find one place. In general, a text of n letters and a pattern of m letters give n − m + 1 shifts of up to m comparisons each, so the worst case is about n × m. For a text of a million a’s and a pattern of a thousand a’s ending in b, that is nearly 1,000,000,000 comparisons, to find nothing at all.',
    'JavaScript can do the searching for you. `text.indexOf(pattern)` gives the first place the pattern starts, or -1 if it is not there, and `text.indexOf(pattern, from)` starts looking at position `from`. `text.includes(pattern)` just says true or false. Both are case-sensitive, like every comparison of strings.',
    {
      type: 'code',
      code: {
        javascript: `const text = 'abracadabra'
console.log(text.indexOf('abra'))
console.log(text.indexOf('abra', 1))
console.log(text.includes('cad'))
console.log(text.indexOf('xyz'))
`,
      },
      caption: 'Prints 0, then 7, then true, then -1.',
    },
    'To find every place with `indexOf`, call it again from one past the last place found, until it gives -1.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the book',
      text: 'Your finger is the shift, and comparing letter by letter is reading the phrase against the page. When a letter differs, you forget everything you have just read and move your finger on by one. That forgetting is the whole weakness: the letters you have just read told you something about what comes next, and the method throws it away.',
    },
  ],

  technical: [
    'The exact rule. For a text of n letters and a pattern of m, the shifts are 0 to n − m. At shift s, compare `text[s + j]` with `pattern[j]` for j = 0, 1, 2 and so on, and stop at the first difference. If j reaches m, s is a match. If m is greater than n, there are no shifts at all, and nothing is found.',
    'Counting comparisons. Each shift costs between 1 and m comparisons, so the total is between n − m + 1 and (n − m + 1) × m. The worst case comes from texts and patterns made of the same few letters, like the a’s above. In ordinary text the first or second letter usually differs, so the count stays close to n − m + 1, but nothing promises it. When m is about half of n, (n − m + 1) × m is about n × n ÷ 4: the method can be quadratic in the length of the text.',
    'The empty pattern. A pattern with no letters matches at every shift from 0 to n, because there is nothing that can differ. JavaScript agrees: `\'abc\'.indexOf(\'\')` is 0 and `\'abc\'.includes(\'\')` is true. Code that searches for something a person typed should decide what an empty search means before it runs.',
    'What JavaScript does. `indexOf`, `lastIndexOf`, which searches from the end, and `includes` are built into the engine. The language standard says what they must return, not how they must search, so engines are free to use faster methods inside. A `from` past the end is treated as the end, and a negative one as 0.',
    'What a position is. `text[i]` reads one UTF-16 code unit. For plain letters and spaces, as in this course, one position is one letter, but some characters, such as emoji, take two positions. A search that compares code units still finds them, but positions then count units, not characters.',
    'Where the faster ways get their speed. After a mismatch, the naive method knows exactly what the last few letters of the text were, because they matched the start of the pattern, and it throws that knowledge away. One faster way keeps it, so that the text is never read backwards. Another compares a quick fingerprint of each stretch of text with a fingerprint of the pattern, and only checks letters when the two agree. A third works out, for every position, how far the text there agrees with the start of the pattern. The next three lessons take them one at a time.',
  ],

  figures: [
    {
      figure: 'shift-compare',
      caption:
        'Naive pattern matching for abra in abracadabra, at shift 3. The a matches, the b meets a c, so the comparing stops and the pattern slides on to shift 4. The places found are 0 and 7, after 16 comparisons over 8 shifts.',
    },
  ],

  walkthrough: {
    intro: 'The naive search on the lesson’s example, counting every comparison of two letters, so you can check the 16 in the table.',
    code: {
      javascript: `function search(text, pattern) {
  const found = []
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
    if (j === pattern.length) {
      found.push(shift)
    }
  }
  console.log(comparisons + ' comparisons')
  return found
}

console.log(search('abracadabra', 'abra').join(', '))
`,
    },
    steps: [
      { lines: [21], text: 'Search for abra in abracadabra, and print the places found, joined by commas.' },
      { lines: [1, 3], text: 'found will hold the places, and comparisons counts every pair of letters compared. Both start empty or at 0.' },
      { lines: [4, 5], text: 'Shift 0: 0 + 4 is not more than 11, so the pattern fits. j, the number of letters matched, starts at 0.' },
      { lines: [6, 8], text: 'Compare text[0], a, with pattern[0], a. That is comparison 1. They are the same, so there is no break.' },
      { lines: [11], text: 'j becomes 1. The same happens for b, r and a: four comparisons, and j reaches 4.' },
      { lines: [6], text: 'j is no longer less than 4, so the while loop ends: every letter matched.' },
      { lines: [13, 14], text: 'j equals the pattern’s length, so shift 0 goes into found.' },
      { lines: [4, 9], text: 'Shift 1: compare text[1], b, with pattern[0], a. They differ, so break leaves the while loop at once, with j still 0.' },
      { lines: [13], text: 'j is 0, not 4, so nothing is found at shift 1. Shift 2 goes the same way, with r against a.' },
      { lines: [4, 13], text: 'Shift 3: a matches, then b meets c, after 2 comparisons. Shifts 4, 5 and 6 stop after 1, 2 and 1 comparisons.' },
      { lines: [4, 14], text: 'Shift 7: all four letters match, so 7 goes into found.' },
      { lines: [4], text: 'Shift 8: 8 + 4 is 12, more than 11, so the pattern no longer fits and the for loop ends.' },
      { lines: [17], text: 'Print the count: 4 + 1 + 1 + 2 + 1 + 2 + 1 + 4 = 16 comparisons.' },
      { lines: [18], text: 'Return the places found, 0 and 7.' },
      { lines: [21], text: 'Print them joined by commas: 0, 7.' },
    ],
    output: ['16 comparisons', '0, 7'],
  },

  complexity: {
    time: {
      summary: 'O(n × m) at worst for a text of n letters and a pattern of m: n − m + 1 shifts, each comparing up to m letters. In the best case n − m + 1 comparisons, O(n).',
      best: 'The pattern’s first letter appears nowhere in the text, so every shift stops after one comparison: n − m + 1 comparisons in all.',
      average: 'In ordinary text most shifts stop at the first or second letter, so the count stays not far above n − m + 1. Nothing promises it.',
      worst: 'Texts like aaaaaaaaaaab with patterns like aaaab: every shift compares all m letters, (n − m + 1) × m in all. When m is about half of n, that is about n × n ÷ 4.',
      why: [
        'There are n − m + 1 shifts, from 0 to n − m, and every one is tried.',
        'Each shift compares at least 1 pair of letters and at most m.',
        'So the total lies between n − m + 1 and (n − m + 1) × m. No single growth rate of n fits both ends, because the cost also depends on m.',
      ],
    },
    space: {
      summary: 'O(1) besides the list of places found: the search keeps only the shift and j.',
      growth: 'constant',
      why: [
        'shift and j are two numbers, whatever the lengths of the text and the pattern.',
        'The list of places is the answer. It can hold up to n − m + 1 places, when the pattern matches at every shift, as aa does in aaaa.',
      ],
    },
  },

  prosCons: {
    pros: [
      'It is simple and obviously correct, and needs no work before the search starts.',
      'It uses no extra memory beyond two numbers.',
      'It finds every place, overlapping ones included.',
      'It is easy to change: a letter that matches anything, or capitals that count as small letters, is a change to one comparison.',
      'On ordinary text most shifts fail at the first letter or two, so it is often fast in practice.',
    ],
    cons: [
      'Up to (n − m + 1) × m comparisons: O(n × m) at worst.',
      'It throws away what it learned at every mismatch, and reads the same letters of the text again and again.',
      'It is slow on repetitive texts, such as long runs of one letter, or DNA, which has only four letters.',
      'Searching for many patterns means one whole pass over the text for each.',
    ],
  },

  mistakes: [
    {
      title: 'Stopping one shift too early',
      text: 'The last shift that fits is n − m, so the loop must run while `shift + pattern.length <= text.length`. With `<`, a pattern at the very end of the text is never found.',
      wrong: {
        javascript: `const text = 'abcab'
const pattern = 'ab'
const found = []
for (let shift = 0; shift + pattern.length < text.length; shift++) {
  let j = 0
  while (j < pattern.length && text[shift + j] === pattern[j]) {
    j++
  }
  if (j === pattern.length) {
    found.push(shift)
  }
}
console.log(found.join(', '))
`,
      },
      right: {
        javascript: `const text = 'abcab'
const pattern = 'ab'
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
console.log(found.join(', '))
`,
      },
    },
    {
      title: 'Jumping past a match',
      text: 'After a match it is tempting to jump the pattern’s whole length ahead. That misses matches that overlap: `aba` in `abababa` is found at 0 and 4, and the one at 2 is lost. Slide on by one place, always, unless the question asks for matches that do not overlap.',
      wrong: {
        javascript: `const text = 'abababa'
const pattern = 'aba'
const found = []
let shift = 0
while (shift + pattern.length <= text.length) {
  let j = 0
  while (j < pattern.length && text[shift + j] === pattern[j]) {
    j++
  }
  if (j === pattern.length) {
    found.push(shift)
    shift = shift + pattern.length
  } else {
    shift = shift + 1
  }
}
console.log(found.join(', '))
`,
      },
      right: {
        javascript: `const text = 'abababa'
const pattern = 'aba'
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
console.log(found.join(', '))
`,
      },
    },
    {
      title: 'Forgetting that matching is case-sensitive',
      text: '`\'A Book\'.indexOf(\'book\')` is -1, because B and b are different characters. To search without caring about capitals, make lower-case copies of both strings first.',
      right: {
        javascript: `const text = 'A Book of Days'
const pattern = 'book'
console.log(text.indexOf(pattern))
console.log(text.toLowerCase().indexOf(pattern.toLowerCase()))
`,
      },
    },
  ],

  applications: [
    {
      title: 'The find box',
      text: 'Browsers and text editors have a find box that lights up every place the words you type appear on the page. That is pattern matching on the page’s text.',
    },
    {
      title: 'Searching DNA',
      text: 'A genome is a very long text written with four letters, A, C, G and T. Finding where a short sequence appears in it is pattern matching. With only four letters, long partial matches are far more common than in ordinary text, and that is exactly when the naive way is slow.',
    },
    {
      title: 'Searching files',
      text: 'Command-line tools such as grep search files for the lines that contain a piece of text. Programmers use them to find every place a name is used across a project.',
    },
  ],

  interview: [
    {
      id: 'pattern-matching-intro-worst',
      level: 'beginner',
      type: 'concept',
      question: 'What is the worst case of naive pattern matching? Give an input that causes it and count its comparisons.',
      expects:
        'Every shift compares almost the whole pattern before failing: (n − m + 1) × m comparisons, O(n × m). For example, a text of n a’s and a pattern of m − 1 a’s followed by a b. With n = 12 and m = 5 that is 8 shifts × 5 = 40 comparisons.',
      approach: 'Ask what makes one shift expensive, then make every shift like that.',
      steps: [
        'One shift is expensive when many letters match before the first difference.',
        'Make the pattern match the text almost everywhere: a text of a’s, and a pattern of a’s ending in a b.',
        'Every one of the n − m + 1 shifts then compares m letters.',
        'Total: (n − m + 1) × m, which is O(n × m).',
      ],
      why: 'The method starts again from the pattern’s first letter after every mismatch, so long partial matches are paid for again at every shift.',
      alternatives: [],
      hints: ['When does a single shift compare many letters?', 'What if the text is nothing but one letter?'],
      followUps: ['What input gives the fewest comparisons?', 'Why does a mismatch tell you something about the text that the naive way ignores?'],
    },
    {
      id: 'pattern-matching-intro-index',
      level: 'beginner',
      type: 'coding',
      question:
        'Write your own `indexOf`: return the first position where `pattern` appears in `text`, or -1 if it does not. Do not use `indexOf` or `includes`. Write it as a function `firstMatch(text, pattern)`.',
      expects:
        'Naive pattern matching that returns at the first full match. Correct loop bounds (shift + m <= n), -1 when nothing matches, including when the pattern is longer than the text. O(n × m) time at worst, O(1) memory.',
      approach: 'Try every shift where the pattern fits, compare letter by letter, and return as soon as one shift matches completely.',
      steps: [
        'For each shift from 0 while shift + m <= n:',
        'count matching letters from the start of the pattern until a pair differs;',
        'if all m letters matched, return the shift;',
        'after the loop, return -1.',
      ],
      code: {
        javascript: `function firstMatch(text, pattern) {
  for (let shift = 0; shift + pattern.length <= text.length; shift++) {
    let j = 0
    while (j < pattern.length && text[shift + j] === pattern[j]) {
      j++
    }
    if (j === pattern.length) {
      return shift
    }
  }
  return -1
}

console.log(firstMatch('abracadabra', 'cad'))
console.log(firstMatch('abc', 'abcd'))
`,
      },
      why: 'Shifts are tried from left to right, so the first full match found is the first place in the text.',
      complexity: { time: 'O(n × m) at worst.', space: 'O(1).' },
      alternatives: ['Compare `text.slice(shift, shift + m) === pattern` at each shift: shorter to write, but each slice makes a new string of m letters.'],
      hints: ['How many shifts are there?', 'Return as soon as one shift matches completely.'],
      run: {
        kind: 'function',
        functionName: 'firstMatch',
        starter: {
          javascript: `function firstMatch(text, pattern) {
  // Return the first position where pattern appears in text, or -1
  return -1
}
`,
        },
        tests: [
          { args: ['abracadabra', 'cad'], returns: 4 },
          { args: ['abc', 'abcd'], returns: -1 },
          { args: ['hello', 'hello'], returns: 0 },
          { args: ['aaaab', 'aab'], returns: 2 },
          { args: ['abcabc', 'c'], returns: 2 },
          { args: ['abc', 'x'], returns: -1 },
        ],
      },
      followUps: ['What should an empty pattern return?', 'How would you return every place instead of the first?'],
    },
    {
      id: 'pattern-matching-intro-count',
      level: 'intermediate',
      type: 'output',
      question: 'How many letter comparisons does this program make, and what does it print?',
      snippet: {
        javascript: `function search(text, pattern) {
  const found = []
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
    if (j === pattern.length) {
      found.push(shift)
    }
  }
  console.log(comparisons + ' comparisons')
  return found
}

console.log(search('aaaaab', 'aaab').join(', '))
`,
      },
      expects: 'Three shifts, 0 to 2, each comparing 4 letters: 12 comparisons. Shifts 0 and 1 fail on the last letter; shift 2 matches. It prints 12 comparisons, then 2.',
      approach: 'List the shifts, then for each one count until the first difference.',
      steps: [
        'n = 6 and m = 4, so the shifts are 0, 1 and 2.',
        'Shift 0: aaa match, then a against b differs: 4 comparisons.',
        'Shift 1: the same, 4 comparisons.',
        'Shift 2: aaab matches aaab: 4 comparisons, found at 2. Total 12.',
      ],
      why: 'This is the slow case in small: the pattern almost matches everywhere, so every shift pays for all its letters.',
      alternatives: [],
      hints: ['How many shifts fit?', 'Where does each shift find its first difference?'],
      followUps: ['How many comparisons for a text of 100 a’s and a b, with the same pattern?', 'Which text of 6 letters would make the fewest comparisons?'],
    },
  ],

  exercises: [
    {
      id: 'pattern-matching-intro-count-matches',
      title: 'How many times?',
      level: 'beginner',
      kind: 'function',
      functionName: 'countMatches',
      prompt: [
        'Write `countMatches(text, pattern)` that returns how many times `pattern` appears in `text`, counting matches that overlap. Capitals and small letters are different.',
      ],
      examples: [
        { input: "countMatches('abababa', 'aba')", output: '3', note: 'At 0, 2 and 4.' },
        { input: "countMatches('ab', 'abc')", output: '0', note: 'The pattern is longer than the text.' },
      ],
      constraints: ['The text has from 0 to 1,000 characters and the pattern from 1 to 100.'],
      starter: {
        javascript: `function countMatches(text, pattern) {
  if (text.includes(pattern)) {
    return 1
  }
  return 0
}
`,
      },
      tests: [
        { args: ['abababa', 'aba'], returns: 3 },
        { args: ['aaaa', 'aa'], returns: 3 },
        { args: ['abc', 'd'], returns: 0 },
        { args: ['ab', 'abc'], returns: 0 },
        { args: ['Abca', 'a'], returns: 1 },
        { args: ['a', 'a'], returns: 1 },
      ],
      hints: [
        'includes only says whether there is at least one match. You need every shift.',
        'Try every shift from 0 while shift + pattern.length <= text.length, and count the ones where every letter matches.',
        'Or call indexOf again from one past the last place found, until it gives -1.',
      ],
      solutions: [
        {
          title: 'Naive pattern matching, counting',
          code: {
            javascript: `function countMatches(text, pattern) {
  let count = 0
  for (let shift = 0; shift + pattern.length <= text.length; shift++) {
    let j = 0
    while (j < pattern.length && text[shift + j] === pattern[j]) {
      j++
    }
    if (j === pattern.length) {
      count++
    }
  }
  return count
}
`,
          },
          explanation:
            'Every shift is tried, and the pattern slides on by one after a match too, so overlapping matches are all counted. Letters are compared exactly, so A and a differ.',
          complexity: { time: 'O(n × m) at worst.', space: 'O(1).' },
        },
        {
          title: 'indexOf, again and again',
          code: {
            javascript: `function countMatches(text, pattern) {
  let count = 0
  let place = text.indexOf(pattern)
  while (place !== -1) {
    count++
    place = text.indexOf(pattern, place + 1)
  }
  return count
}
`,
          },
          explanation:
            'Each search starts one place after the last match, not after its end, so a match that overlaps it is still found. When indexOf gives -1 there are no more.',
          complexity: { time: 'O(n × m) at worst, depending on how the engine searches.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'pattern-matching-intro-wild',
      title: 'A letter that matches anything',
      level: 'intermediate',
      kind: 'function',
      functionName: 'wildFind',
      prompt: [
        'In this pattern a question mark `?` matches any one character. Write `wildFind(text, pattern)` that returns every position where the pattern matches, in order.',
        '`indexOf` cannot do this, because it treats `?` as an ordinary character. Naive pattern matching needs only one comparison changed.',
      ],
      examples: [
        { input: "wildFind('cat cot cut', 'c?t')", output: '[0, 4, 8]' },
        { input: "wildFind('aaa', 'a?')", output: '[0, 1]', note: 'Matches can overlap.' },
      ],
      constraints: ['The text has from 0 to 1,000 characters and the pattern from 1 to 100.', 'The text itself contains no question marks.'],
      starter: {
        javascript: `function wildFind(text, pattern) {
  const found = []
  const place = text.indexOf(pattern)
  if (place !== -1) {
    found.push(place)
  }
  return found
}
`,
      },
      tests: [
        { args: ['cat cot cut', 'c?t'], returns: [0, 4, 8] },
        { args: ['abc', '???'], returns: [0] },
        { args: ['ab', '???'], returns: [] },
        { args: ['aaa', 'a?'], returns: [0, 1] },
        { args: ['hello', 'l?'], returns: [2, 3] },
        { args: ['cat', 'dog'], returns: [] },
      ],
      hints: [
        'Start from the naive search in the lesson.',
        'A pair of letters agrees when they are equal, or when the pattern’s letter is a question mark.',
        'Change the while condition to `j < pattern.length && (pattern[j] === \'?\' || text[shift + j] === pattern[j])`.',
      ],
      solutions: [
        {
          title: 'Naive pattern matching with one changed comparison',
          code: {
            javascript: `function wildFind(text, pattern) {
  const found = []
  for (let shift = 0; shift + pattern.length <= text.length; shift++) {
    let j = 0
    while (j < pattern.length && (pattern[j] === '?' || text[shift + j] === pattern[j])) {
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
          explanation:
            'Only the test for a pair of letters changes: a question mark in the pattern agrees with anything. Everything else, the shifts, the overlap and the loop bounds, is the lesson’s search.',
          complexity: { time: 'O(n × m) at worst.', space: 'O(1) besides the places found.' },
        },
        {
          title: 'A helper that checks one shift',
          code: {
            javascript: `function fitsAt(text, shift, pattern) {
  for (let j = 0; j < pattern.length; j++) {
    if (pattern[j] !== '?' && text[shift + j] !== pattern[j]) {
      return false
    }
  }
  return true
}

function wildFind(text, pattern) {
  const found = []
  for (let shift = 0; shift + pattern.length <= text.length; shift++) {
    if (fitsAt(text, shift, pattern)) {
      found.push(shift)
    }
  }
  return found
}
`,
          },
          explanation:
            'The same search, split in two. fitsAt answers one question, does the pattern fit at this shift, and returns as soon as a letter disagrees. wildFind tries every shift. Splitting it this way makes each part easy to test on its own.',
          complexity: { time: 'O(n × m) at worst.', space: 'O(1) besides the places found.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'naive-match',
    input: { text: 'abracadabra', pattern: 'abra' },
    intro: 'The lesson’s example: abra in abracadabra. Watch the pattern slide one place at a time, and how quickly most shifts end, after one or two comparisons. Count the comparisons and check them against the 16 in the table.',
  },

  experiment: {
    visualizer: 'naive-match',
    intro: 'Change the text and the pattern and run the search again. Before each run, predict how many shifts there are and how many comparisons they will take.',
    tasks: [
      'Press "Matches that overlap" (abababa and aba). Predict every place the pattern is found and the number of comparisons, then check.',
      'Press "The slow case" (aaaaaaaaaaab and aaaab). Work out (n − m + 1) × m before you run it, then compare it with the count at the end.',
      'Press "Not there at all" (hello world and xyz). How many shifts are there, and how many letters does each compare? Predict the total, then check.',
      'Press "Pattern longer than the text" (cat and catch). Predict how many shifts are tried before you run it.',
    ],
  },

  quiz: [
    {
      id: 'pattern-matching-intro-quiz-shifts',
      type: 'choice',
      question: 'A text has 10 letters and a pattern has 3. How many shifts does naive pattern matching try?',
      options: [
        { text: '8', correct: true, why: 'The shifts run from 0 to 10 − 3 = 7, and 0 to 7 is 8 shifts. At shift 8 the pattern would hang off the end.' },
        { text: '10', why: 'That is one shift for every letter of the text. From shift 8 on, the pattern would run past the end, so those are never tried.' },
        { text: '7', why: '7 is the last shift, but counting starts at 0, so there are 8 of them.' },
        { text: '30', why: '30 is 10 × 3, a count of letter pairs, not of shifts. Even the comparisons can be at most 8 × 3 = 24.' },
      ],
    },
    {
      id: 'pattern-matching-intro-quiz-index',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const text = 'banana'
console.log(text.indexOf('ana'))
console.log(text.indexOf('ana', 2))
console.log(text.includes('nab'))
`,
      },
      answer: ['1', '3', 'false'],
      why: 'ana first starts at position 1. Searching from position 2 finds the overlapping ana at 3. nab never appears in banana, so includes gives false.',
    },
    {
      id: 'pattern-matching-intro-quiz-end',
      type: 'bug',
      question: 'This should print 0, 3: the places where ab appears in abcab. It prints only 0. Which line is wrong?',
      code: {
        javascript: `function search(text, pattern) {
  const found = []
  for (let shift = 0; shift + pattern.length < text.length; shift++) {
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

console.log(search('abcab', 'ab').join(', '))
`,
      },
      line: 3,
      fixed: {
        javascript: `function search(text, pattern) {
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

console.log(search('abcab', 'ab').join(', '))
`,
      },
      fixedPrints: ['0, 3'],
      why: 'The last shift that fits is 5 − 2 = 3, where 3 + 2 equals 5, the text’s length. With `<` the loop stops before it, so a match at the very end is never tried.',
    },
    {
      id: 'pattern-matching-intro-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap so that each pattern letter is compared with the right letter of the text, and the program prints 0, 7.',
      code: {
        javascript: `function search(text, pattern) {
  const found = []
  for (let shift = 0; shift + pattern.length <= text.length; shift++) {
    let j = 0
    while (j < pattern.length && text[___] === pattern[j]) {
      j++
    }
    if (j === pattern.length) {
      found.push(shift)
    }
  }
  return found
}

console.log(search('abracadabra', 'abra').join(', '))
`,
      },
      answers: ['shift + j', 'shift+j', 'j + shift', 'j+shift'],
      prints: ['0, 7'],
      why: 'With the pattern starting at shift, its letter j sits under the text letter shift + j. Comparing with text[j] would check the start of the text at every shift.',
    },
    {
      id: 'pattern-matching-intro-quiz-steps',
      type: 'order',
      question: 'Put the steps of naive pattern matching for one shift in order.',
      steps: [
        'Put the pattern under the text, starting at the current shift.',
        'Compare the pattern’s letters with the text’s, from the first, one pair at a time.',
        'Stop at the first pair that differs, or when every letter has matched.',
        'If every letter matched, write down the shift.',
        'Move the pattern one place to the right.',
      ],
      why: 'Letters can only be compared once the pattern is in place, a shift is only written down after all its letters have matched, and the move comes last whether or not it matched.',
    },
    {
      id: 'pattern-matching-intro-quiz-count',
      type: 'choice',
      question: 'How many letter comparisons does naive pattern matching make to find every aaa in aaaaaa?',
      options: [
        { text: '12', correct: true, why: 'There are 6 − 3 + 1 = 4 shifts, and at each one all 3 letters match: 4 × 3 = 12.' },
        { text: '18', why: '6 × 3 counts a shift for every letter of the text, but only 4 shifts fit.' },
        { text: '4', why: '4 is the number of matches. Each one costs 3 comparisons.' },
        { text: '6', why: 'One comparison per letter of the text is what a faster method might hope for. The naive way compares every letter of every shift.' },
      ],
    },
  ],

  takeaways: [
    'Pattern matching finds every place a pattern appears in a text, given as the position where it starts.',
    'Naive pattern matching tries every shift from 0 to n − m, comparing letter by letter until a pair differs or the whole pattern matches.',
    'After a match it still slides on by one, so overlapping matches are found too.',
    'It makes between n − m + 1 and (n − m + 1) × m comparisons: O(n × m) at worst, on repetitive texts such as aaaaaaaaaaab.',
    'JavaScript’s indexOf finds the first place and includes says whether there is one; faster methods keep what each mismatch has taught them.',
  ],

  related: [
    { lesson: 'strings-intro', why: 'Strings as rows of characters with positions, which this lesson compares one pair at a time.' },
    { lesson: 'sliding-window-variable', why: 'Substrings, the stretches of text a pattern is compared with.' },
    { lesson: 'kmp', why: 'A search that keeps what a mismatch has taught it and never steps back in the text.' },
    { lesson: 'rabin-karp', why: 'A search that compares fingerprints first and letters only when they agree.' },
  ],
}
