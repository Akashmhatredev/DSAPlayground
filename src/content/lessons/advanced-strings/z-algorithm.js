// Lesson 4 of "Advanced string algorithms". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'z-algorithm',
  module: 'advanced-strings',
  title: 'The Z-algorithm: how far each place matches the start',
  summary:
    'The Z-algorithm works out, for every place in a string, how many letters from there match the string’s start, copying answers from inside a box; on pattern + | + text it finds the pattern.',

  terms: [
    {
      term: 'Z-array',
      meaning: 'For a string s, the list z in which z[i] is how many letters, starting at position i, match the start of s. Here z[0] is left at 0.',
    },
    {
      term: 'Z-algorithm',
      meaning: 'A way to work out the whole Z-array of a string in O(n) time, by copying values from inside a box, the stretch furthest right known to match the start, instead of comparing again.',
    },
  ],

  intro: [
    'The KMP algorithm built a table from the pattern’s starts and endings. This lesson builds a different table. For every place in a string it asks one question: reading from here, how many letters agree with the string’s own start?',
    'With that table, pattern matching takes one trick. Write the pattern, a bar, then the text, and look for the places where the agreement is exactly as long as the pattern.',
  ],

  why: [
    'Many string questions are this question in disguise: where does a pattern start in a text, which starts of a string are also its endings, is a string one piece repeated. Answering it directly is easy but slow. Comparing from every place costs about n²/2 comparisons on a string like `aaaaaaaaaaaa`, because every place rereads almost everything.',
    'The Z-algorithm answers it for every place in O(n) time. Its idea: once you know that a stretch of the string matches the start, the places inside that stretch look exactly like places near the start, whose answers you already have. So copy them instead of comparing again.',
  ],

  analogy: [
    'Copy the phrase you are looking for at the top of a page, draw a bar after it, and copy a page of the book after the bar. Now go along the line and, at each word, count how many words from there repeat the line’s opening words. Wherever the count equals the phrase’s length, the phrase is in the book.',
    'Counting gets quicker as you go. Say you have found that words 10 to 15 repeat the opening words 0 to 5. Then word 12 starts just like word 2, whose count you already wrote down. You copy it instead of counting again, as long as the copy stays inside the stretch you have checked. Past its end, you count for real.',
  ],

  beginner: [
    'The **Z-array** of a string s has one number for each position i: z[i] is how many letters, starting at i, match the start of s. Here it is for `aabcaab`:',
    {
      type: 'table',
      caption: 'The Z-array of aabcaab',
      head: ['i', 's from i', 'How far it matches aabcaab', 'z[i]'],
      rows: [
        ['1', '`abcaab`', 'a matches, then b is not a', '1'],
        ['2', '`bcaab`', 'b is not a', '0'],
        ['3', '`caab`', 'c is not a', '0'],
        ['4', '`aab`', 'all three, then s ends', '3'],
        ['5', '`ab`', 'a matches, then b is not a', '1'],
        ['6', '`b`', 'b is not a', '0'],
      ],
    },
    'z[0] would be the whole string matching itself, which tells you nothing, so this lesson leaves it at 0. The array is 0, 1, 0, 0, 3, 1, 0.',
    'Now the search. To find `aba` in `abababa`, join them with a bar: s = `aba|abababa`. Its Z-array is 0, 0, 1, 0, 3, 0, 3, 0, 3, 0, 1. Wherever z is 3, the pattern’s length, three letters from there match `aba`. That happens at i = 4, 6 and 8. The text starts at position 4 of s, so the pattern is at text positions 0, 2 and 4. The bar is in neither string, so no match of the start can run past the pattern: z never goes above 3 after the bar.',
    'Working each z out by comparing from scratch is slow. The trick is a **box**: the stretch furthest to the right that is known to match the start of s, from `left` up to just before `right`. In `aba|abababa`, once z[4] is 3, the box holds positions 4 to 6, which match positions 0 to 2.',
    'At i = 6, inside the box, s from 6 starts just like s from 6 − 4 = 2, and z[2] is 1. So z[6] is at least 1 without comparing a letter. The copy can only be trusted up to the box’s end, though: from 6, the box has just right − i = 1 letter left. So length starts at the smaller of the two, here 1, and comparing carries on after it: b matches b, a matches a, then the bar stops it. z[6] is 3, and the box moves on to positions 6 to 8.',
    'That is the **Z-algorithm**: for each i, start length at the smaller of right − i and z[i − left] if i is inside the box, or at 0 if not; compare letters from there; record the length; and if the match reaches past the box’s end, move the box to start at i.',
    {
      type: 'code',
      code: {
        javascript: `function zValues(s) {
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
    }
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  return z
}

console.log(zValues('aabcaab').join(', '))
`,
      },
      caption: 'Prints 0, 1, 0, 0, 3, 1, 0.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the page',
      text: 'The stretch you have checked on the page is the box. Copying a count from near the start of the line is reusing z[i − left], and counting for real past the stretch’s end is the comparing loop.',
    },
  ],

  technical: [
    'Exactly: the box is [left, right), with `right` one past its last letter. It always satisfies s[left..right − 1] = s[0..right − left − 1], and `right` is the furthest end any match has reached. For i inside, s[i..right − 1] equals s[i − left..right − left − 1], so z[i] is at least min(right − i, z[i − left]). If z[i − left] is smaller than right − i, z[i] is exactly z[i − left], and the very next comparison fails. Only when the copy reaches the box’s end can z[i] be longer.',
    'Why it is O(n): a comparison that matches is always at a position at or past `right`, and when the loop ends the box moves there, so each such comparison pushes `right` on by one. `right` never moves back and never passes n, so there are at most n matching comparisons, and at most one failing comparison for each i. This code counts both ways on twelve a’s:',
    {
      type: 'code',
      code: {
        javascript: `function directCount(s) {
  let comparisons = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    while (i + length < s.length) {
      comparisons++
      if (s[length] !== s[i + length]) {
        break
      }
      length++
    }
  }
  return comparisons
}

function boxCount(s) {
  let comparisons = 0
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
    }
    while (i + length < s.length) {
      comparisons++
      if (s[length] !== s[i + length]) {
        break
      }
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  return comparisons
}

console.log(directCount('aaaaaaaaaaaa') + ' and ' + boxCount('aaaaaaaaaaaa'))
`,
      },
      caption: 'Prints 66 and 11.',
    },
    'For searching, s has n + m + 1 letters, so the search costs O(n + m) time and memory. The bar must be a character in neither string; without it, z can run past the pattern into the text, and testing z === m misses matches. A pattern longer than the text simply never reaches z = m. Some books set z[0] to the string’s length instead of 0.',
    'Compared with the KMP algorithm: both are O(n + m). KMP needs only O(m) memory and can read a text as it arrives; the Z-array needs the whole joined string at once. In return, each step of the Z-algorithm is local: copy from inside the box, then compare on past it, with no chain of fall backs.',
  ],

  figures: [
    {
      figure: 'copy-inside-box',
      caption:
        'Working out z[6] in aba|abababa. Positions 4 to 6 are the box: they match the start, positions 0 to 2. So s from 6 starts like s from 2, and z[6] begins by copying z[2], 1, before comparing on past the box.',
    },
  ],

  walkthrough: {
    intro: 'The Z-algorithm searching abababa for aba. It prints the Z-array of the joined string, then the places found.',
    code: {
      javascript: `function zValues(s) {
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
    }
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  return z
}

function search(text, pattern) {
  const s = pattern + '|' + text
  const z = zValues(s)
  console.log(z.join(', '))
  const found = []
  for (let i = pattern.length + 1; i < s.length; i++) {
    if (z[i] === pattern.length) {
      found.push(i - pattern.length - 1)
    }
  }
  return found
}

console.log('found at ' + search('abababa', 'aba').join(', '))
`,
    },
    steps: [
      { lines: [35], text: 'Search abababa for aba.' },
      { lines: [22, 24], text: 'Join them: s is aba|abababa, 11 letters. Work out its Z-array.' },
      { lines: [1, 4], text: 'z starts as [0], and the box is empty: left and right are both 0.' },
      { lines: [5, 7], text: 'i is 1, length starts at 0, and i is not inside the box.' },
      { lines: [10, 13], text: 'a and b differ at once, so z[1] is 0.' },
      { lines: [14, 16], text: '1 + 0 is past right, 0, so the box moves to start at 1. It is empty for now.' },
      { lines: [5, 16], text: 'i = 2: a matches, then b meets the bar, so z[2] is 1. i = 3: the bar is not a, so z[3] is 0.' },
      { lines: [10, 16], text: 'i = 4: a, b and a match, then the bar meets b. z[4] is 3, and the box becomes positions 4 to 6.' },
      { lines: [7, 13], text: 'i = 5 is inside the box: copy z[1], 0. The first comparison fails, so z[5] is 0.' },
      { lines: [7, 13], text: 'i = 6 is inside the box: length starts at the smaller of 1 and z[2], which is 1. b and a match past the box, then the bar stops it: z[6] is 3.' },
      { lines: [14, 16], text: 'The match reached past the box, so the box moves to positions 6 to 8. The same happens at 7 and 8: z[7] is 0, z[8] is 3.' },
      { lines: [7, 13], text: 'i = 9 and 10 copy z[1] and z[2]: z[9] is 0 and z[10] is 1, where s ends.' },
      { lines: [19, 25], text: 'The Z-array is returned and printed.' },
      { lines: [26, 30], text: 'From i = 4, the first place after the bar, z equals 3 at 4, 6 and 8. Taking away 4 gives 0, 2 and 4.' },
      { lines: [32, 35], text: 'The places are returned and printed.' },
    ],
    output: ['0, 0, 1, 0, 3, 0, 3, 0, 3, 0, 1', 'found at 0, 2, 4'],
  },

  complexity: {
    time: {
      summary: 'O(n + m) for a text of n letters and a pattern of m: at most about 2(n + m) comparisons for the Z-array of the joined string. The badge means linear in n + m.',
      best: 'Every place fails at its first comparison, as when the pattern’s first letter is nowhere in the text: about one comparison per letter, n + m.',
      average: 'Between n + m and 2(n + m) comparisons, depending on how long the matches are.',
      worst: 'Long matches everywhere, as in a string of one letter: still at most about 2(n + m), because every matching comparison pushes the box’s end on.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'A comparison that matches is at or past the box’s end, and pushes that end on by one.',
        'The end never moves back and never passes the end of s: at most n + m + 1 matching comparisons.',
        'Each place has at most one comparison that fails.',
      ],
    },
    space: {
      summary: 'O(n + m): the joined string and its Z-array each hold n + m + 1 entries.',
      growth: 'linear',
      why: ['s is the pattern, the bar and the text.', 'z has one number for every letter of s.'],
    },
  },

  prosCons: {
    pros: [
      'O(n + m) on any text, with one short loop and no chain of fall backs.',
      'The Z-array answers other questions too, such as which starts of a string are also its endings.',
      'It finds every match, overlapping ones included.',
    ],
    cons: [
      'It needs O(n + m) memory for the joined string and the Z-array, where KMP needs O(m).',
      'It needs a separator that appears in neither string.',
      'The whole text must be at hand, so it cannot read a text as it arrives.',
    ],
  },

  mistakes: [
    {
      title: 'Leaving out the bar',
      text: 'Without a separator, a match of the start can run on past the pattern into the text, so z can be bigger than m, and testing z === m misses those places. Here aa in aaaa is found only at 2 instead of 0, 1 and 2.',
      wrong: {
        javascript: `function zValues(s) {
  const z = [0]
  for (let i = 1; i < s.length; i++) {
    let length = 0
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
  }
  return z
}

const pattern = 'aa'
const s = pattern + 'aaaa'
const z = zValues(s)
const found = []
for (let i = pattern.length; i < s.length; i++) {
  if (z[i] === pattern.length) {
    found.push(i - pattern.length)
  }
}
console.log(found.join(', '))
`,
      },
      right: {
        javascript: `function zValues(s) {
  const z = [0]
  for (let i = 1; i < s.length; i++) {
    let length = 0
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
  }
  return z
}

const pattern = 'aa'
const s = pattern + '|' + 'aaaa'
const z = zValues(s)
const found = []
for (let i = pattern.length + 1; i < s.length; i++) {
  if (z[i] === pattern.length) {
    found.push(i - pattern.length - 1)
  }
}
console.log(found.join(', '))
`,
      },
    },
    {
      title: 'Copying z[i − left] without the smaller-of',
      text: 'The box only vouches for letters up to its end. Copying z[i − left] when it is bigger than right − i claims letters nobody has checked: for aaab it gives z[2] = 2 instead of 1. Take the smaller of the two.',
    },
    {
      title: 'Forgetting the bar when converting positions',
      text: 'The text starts at position m + 1 of s, not m, because the bar takes a place. A match at i in s is at i − m − 1 in the text.',
    },
  ],

  applications: [
    {
      title: 'Pattern matching in a few lines',
      text: 'Wherever a text must be searched for a pattern, one function and one loop give every match, overlapping ones included, with the same O(n + m) promise as the KMP algorithm.',
    },
    {
      title: 'Joining overlapping pieces',
      text: 'Putting DNA together from short overlapping reads needs the longest ending of one read that is also the start of the next. The Z-array of next + | + previous finds it: a place i after the bar where i + z[i] reaches the end of s.',
    },
    {
      title: 'Spotting a repeated piece',
      text: 'A string of n letters is one piece of p letters repeated when p divides n and z[p] = n − p: the string matches itself moved p places.',
    },
  ],

  interview: [
    {
      id: 'z-algorithm-box',
      level: 'intermediate',
      type: 'concept',
      question: 'What is the box in the Z-algorithm, how is it used, and why does it make the algorithm O(n)?',
      expects:
        'The box [left, right) is the stretch furthest right known to match the start of s. For i inside it, s from i starts like s from i − left, so z[i] is at least min(right − i, z[i − left]) without comparing. Comparisons that match happen at or past right and push it on; right never moves back, so there are at most n of them, plus one failure per i.',
      approach: 'Say what the box promises, what that lets you copy, then count comparisons by what they do to right.',
      steps: [
        's[left..right − 1] equals s[0..right − left − 1].',
        'So for i in the box, start length at min(right − i, z[i − left]).',
        'Each matching comparison pushes right on, at most n times; each i adds one failing comparison.',
      ],
      why: 'Work already done inside the box is reused, and the comparing only ever happens at the box’s moving edge.',
      alternatives: ['The KMP algorithm’s failure function gives the same O(n + m) matching with O(m) memory.'],
      hints: ['What do you know about the letters inside the box?', 'Where can a matching comparison happen?'],
      followUps: ['Why must the copy be capped at right − i?', 'How would you find every start that is also an ending?'],
    },
    {
      id: 'z-algorithm-trace',
      level: 'intermediate',
      type: 'output',
      question: 'What does this code print?',
      snippet: {
        javascript: `function zValues(s) {
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
    }
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  return z
}

console.log(zValues('abacaba').join(', '))
`,
      },
      expects: 'It prints 0, 0, 1, 0, 3, 0, 1. From 4, aba matches the start until s ends; from 2 and 6, only the a matches.',
      approach: 'For each i, read s from i against the start of s and count the letters that agree.',
      steps: [
        'i = 1: b is not a: 0. i = 2: a, then c is not b: 1. i = 3: c: 0.',
        'i = 4: a, b, a match and s ends: 3, and the box becomes 4 to 6.',
        'i = 5 copies z[1], 0; i = 6 copies z[2], 1, and s ends.',
      ],
      why: 'Each z counts the letters from i that agree with the start; the box only saves comparisons, it never changes a value.',
      alternatives: ['Compare from every i directly: the same values, with more comparisons.'],
      hints: ['abacaba ends with aba, which is also its start.', 'z[4] is the longest one.'],
      followUps: ['Which starts of abacaba are also its endings?', 'How many comparisons did the box save?'],
    },
    {
      id: 'z-algorithm-search',
      level: 'intermediate',
      type: 'coding',
      question:
        'Using the Z-array, return every position where a pattern starts in a text, overlapping matches included. Write it as a function `findAll(text, pattern)`; neither string holds the bar |.',
      expects:
        'Join pattern + | + text, work out the Z-array, and collect every i after the bar with z[i] equal to the pattern’s length, as i − m − 1. O(n + m) time and memory.',
      approach: 'Turn "where does the pattern start" into "where does s match its own start for m letters".',
      steps: [
        'Build s = pattern + | + text.',
        'Work out z with the box.',
        'For i from m + 1, keep i − m − 1 wherever z[i] is m.',
      ],
      code: {
        javascript: `function zValues(s) {
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
    }
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  return z
}

function findAll(text, pattern) {
  const s = pattern + '|' + text
  const z = zValues(s)
  const found = []
  for (let i = pattern.length + 1; i < s.length; i++) {
    if (z[i] === pattern.length) {
      found.push(i - pattern.length - 1)
    }
  }
  return found
}

console.log(findAll('aaaaaa', 'aa').join(', '))
`,
      },
      why: 'The bar stops every match of the start at m letters, so z[i] = m exactly where the whole pattern matches.',
      complexity: { time: 'O(n + m).', space: 'O(n + m) for s and z.' },
      alternatives: ['The KMP algorithm, with O(m) memory.', 'The Rabin–Karp algorithm, O(n + m) on average.'],
      hints: ['What separates the pattern from the text?', 'Where does the text start inside s?'],
      run: {
        kind: 'function',
        functionName: 'findAll',
        starter: {
          javascript: `function findAll(text, pattern) {
  // Return a list of every position where pattern starts in text, from left to right
  return []
}
`,
        },
        tests: [
          { args: ['aaaaaa', 'aa'], returns: [0, 1, 2, 3, 4] },
          { args: ['abababa', 'aba'], returns: [0, 2, 4] },
          { args: ['abc', 'd'], returns: [] },
          { args: ['abc', 'abcd'], returns: [] },
          { args: ['hello', 'hello'], returns: [0] },
          { args: ['abcab', 'ab'], returns: [0, 3] },
        ],
      },
      followUps: ['What goes wrong without the bar?', 'Could you save memory by working out z only for the pattern?'],
    },
    {
      id: 'z-algorithm-one-letter',
      level: 'intermediate',
      type: 'complexity',
      question:
        'The `while` loop inside the `for` loop looks like it could compare n letters for each of n places. How do the time and the memory of `zValues` really grow with n, the length of s, even for a string of one letter repeated?',
      snippet: {
        javascript: `function zValues(s) {
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
    }
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  return z
}

console.log(zValues('aaaaa').join(', '))
`,
      },
      expects:
        'O(n) time and O(n) memory. Every comparison that matches is at or past `right`, and pushes `right` on by one; `right` never moves back and never passes n, so there are at most n matching comparisons in all. Each place adds at most one failing comparison. The Z-array holds n numbers.',
      approach: 'Do not bound one turn of the `for` loop. Ask where a matching comparison can happen, and what it does to `right`.',
      steps: [
        'Inside the box, `length` starts at the copied value, so the comparisons begin at `right` or later.',
        'So a comparison that matches looks at a letter past the box, and the box’s end moves on with it.',
        '`right` only grows, and stops at n: at most n matching comparisons over the whole run.',
        'Each place stops with at most one comparison that fails: at most n more.',
        'For aaaaa, place 1 compares four letters and moves `right` to the end; every later place copies its value and stops at once. In all, about 2n comparisons: O(n). The array z is n long: O(n) memory.',
      ],
      why: 'Charging each matching comparison to the step it moves `right` counts them all, and `right` can only move n steps. The box is what stops a string of one letter from costing n × n.',
      complexity: {
        time: 'O(n): at most about 2n comparisons, whatever the letters.',
        space: 'O(n) for the Z-array.',
      },
      answer: { time: 'linear', space: 'linear' },
      alternatives: ['Without the box, comparing from every place from scratch, a string of one letter costs n − 1 + n − 2 + … + 1 comparisons: O(n²).'],
      hints: [
        'Where can a comparison that matches happen: inside the box, or at its end?',
        'How far can `right` move over the whole run, and can it move back?',
        'At most n matching comparisons in all, plus one failing comparison per place.',
      ],
      followUps: ['What does this program print?', 'How many comparisons would the version without the box make for aaaaa?'],
    },
  ],

  exercises: [
    {
      id: 'z-algorithm-values',
      title: 'Work out the Z-array',
      level: 'intermediate',
      kind: 'function',
      functionName: 'zValues',
      prompt: ['Write `zValues(s)`, which returns the Z-array of s: z[i] is how many letters from position i match the start of s, and z[0] is 0.'],
      examples: [
        { input: "zValues('aabcaab')", output: '[0, 1, 0, 0, 3, 1, 0]' },
        { input: "zValues('aaaa')", output: '[0, 3, 2, 1]' },
      ],
      constraints: ['s has 1 to 30 small letters.'],
      starter: {
        javascript: `function zValues(s) {
  const z = []
  for (let i = 0; i < s.length; i++) {
    z.push(0)
  }
  return z
}
`,
      },
      tests: [
        { args: ['aabcaab'], returns: [0, 1, 0, 0, 3, 1, 0] },
        { args: ['a'], returns: [0] },
        { args: ['aaaa'], returns: [0, 3, 2, 1] },
        { args: ['abcd'], returns: [0, 0, 0, 0] },
        { args: ['abacaba'], returns: [0, 0, 1, 0, 3, 0, 1] },
        { args: ['aaab'], returns: [0, 2, 1, 0] },
      ],
      hints: [
        'The simple way: for each i, count how many letters from i agree with the start.',
        'The fast way keeps a box, left and right, of the furthest match found.',
        'Inside the box, start length at Math.min(right − i, z[i − left]), then compare on.',
      ],
      solutions: [
        {
          title: 'Compare from every place',
          code: {
            javascript: `function zValues(s) {
  const z = [0]
  for (let i = 1; i < s.length; i++) {
    let length = 0
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
  }
  return z
}
`,
          },
          explanation: 'Read s from each i against its start until a mismatch or the end. Correct and short, but on a string like aaaa every place rereads nearly everything.',
          complexity: { time: 'O(n²).', space: 'O(n) for z.' },
        },
        {
          title: 'The Z-algorithm, with the box',
          code: {
            javascript: `function zValues(s) {
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
    }
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  return z
}
`,
          },
          explanation: 'Inside the box, s from i starts like s from i − left, so the known z[i − left] is copied, capped at the box’s end. Comparing only continues past that, and every match pushes the box on.',
          complexity: { time: 'O(n).', space: 'O(n) for z.' },
        },
      ],
    },
    {
      id: 'z-algorithm-borders',
      title: 'Starts that are also endings',
      level: 'intermediate',
      kind: 'function',
      functionName: 'borders',
      prompt: [
        'Write `borders(s)`, which returns, smallest first, every length k from 1 to n − 1 such that the first k letters of s are the same as its last k letters.',
      ],
      examples: [
        { input: "borders('abacaba')", output: '[1, 3]', note: 'a and aba both start and end abacaba.' },
        { input: "borders('abc')", output: '[]' },
      ],
      constraints: ['s has 1 to 30 small letters.'],
      starter: {
        javascript: `function borders(s) {
  const lengths = []
  return lengths
}
`,
      },
      tests: [
        { args: ['abacaba'], returns: [1, 3] },
        { args: ['aaaa'], returns: [1, 2, 3] },
        { args: ['abc'], returns: [] },
        { args: ['a'], returns: [] },
        { args: ['abab'], returns: [2] },
        { args: ['abcabcab'], returns: [2, 5] },
      ],
      hints: [
        'The simple way compares s.slice(0, k) with s.slice(n − k) for every k.',
        'With the Z-array: the ending that starts at i is also a start when the match from i runs all the way to the end, i + z[i] === n.',
        'That ending has n − i letters. Go through i from n − 1 down to 1 to get the lengths smallest first.',
      ],
      solutions: [
        {
          title: 'Compare every length',
          code: {
            javascript: `function borders(s) {
  const lengths = []
  for (let k = 1; k < s.length; k++) {
    if (s.slice(0, k) === s.slice(s.length - k)) {
      lengths.push(k)
    }
  }
  return lengths
}
`,
          },
          explanation: 'For each length, compare the first k letters with the last k. Clear, but each comparison of slices costs up to k.',
          complexity: { time: 'O(n²).', space: 'O(n) for the slices.' },
        },
        {
          title: 'Read it from the Z-array',
          code: {
            javascript: `function borders(s) {
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
    }
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  const lengths = []
  for (let i = s.length - 1; i >= 1; i--) {
    if (i + z[i] === s.length) {
      lengths.push(s.length - i)
    }
  }
  return lengths
}
`,
          },
          explanation: 'If the letters from i match the start all the way to the end of s, then the ending from i, n − i letters long, is also a start. Going from the right gives the shortest first.',
          complexity: { time: 'O(n).', space: 'O(n) for z.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'z-algorithm',
    input: { text: 'abababa', pattern: 'aba' },
    intro: 'The lesson’s example: aba|abababa. Watch the box form at positions 4 to 6, and the steps marked reuse, where a value is copied without comparing a letter.',
  },

  experiment: {
    visualizer: 'z-algorithm',
    intro: 'Choose a text and a pattern. The count at the end says how many comparisons were made and how many letters were copied from the box.',
    tasks: [
      'Choose "Repeated letters". Before running it, write down the Z-array of aa|aaaaaa, then check it.',
      'Choose "A long box". Predict how many letters the box will save, then read the count at the end.',
      'Choose "Not there at all". Predict how many comparisons it makes for 14 Z values, then check.',
      'Type a pattern longer than the text. Predict the biggest z after the bar, then run it.',
    ],
  },

  quiz: [
    {
      id: 'z-algorithm-quiz-meaning',
      type: 'choice',
      question: 'In aabcaab, z[4] is 3. What does that say?',
      options: [
        { text: 'The three letters from position 4, aab, match the first three letters of the string.', correct: true, why: 'That is what a Z value counts: how far the string from i agrees with its own start.' },
        { text: 'The letter a appears 3 times from position 4.', why: 'z counts letters that agree with the start in order, not how often a letter appears; aab has only two a’s.' },
        { text: 'The pattern was found 3 times.', why: 'This is the Z-array of a single string; a Z value is a length, not a number of matches.' },
        { text: 'Position 4 is 3 letters from the end.', why: 'That happens to be true here, but z[4] would still be 3 if more letters followed that did not match.' },
      ],
    },
    {
      id: 'z-algorithm-quiz-output',
      type: 'output',
      question: 'What does this code print?',
      code: {
        javascript: `function zValues(s) {
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
    }
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  return z
}

console.log(zValues('aaaa').join(', '))
`,
      },
      answer: ['0, 3, 2, 1'],
      why: 'From 1, aaa matches the start until the string ends: 3. Inside the box, 2 and 3 copy z[1], 3, capped at the box’s end: 2 and 1.',
    },
    {
      id: 'z-algorithm-quiz-position',
      type: 'blank',
      question: 'Fill in the gap so that the places are given as positions in the text, not in s.',
      code: {
        javascript: `const pattern = 'aba'
const text = 'abababa'
const s = pattern + '|' + text
const z = [0, 0, 1, 0, 3, 0, 3, 0, 3, 0, 1]
const found = []
for (let i = pattern.length + 1; i < s.length; i++) {
  if (z[i] === pattern.length) {
    found.push(i - pattern.length - ___)
  }
}
console.log(found.join(', '))
`,
      },
      answers: ['1'],
      prints: ['0, 2, 4'],
      why: 'The text starts after the pattern and the bar, at position m + 1 of s, so a place i in s is i − m − 1 in the text.',
    },
    {
      id: 'z-algorithm-quiz-cap',
      type: 'bug',
      question: 'This should print the Z-array of aaab, 0, 2, 1, 0. Which line is wrong?',
      code: {
        javascript: `function zValues(s) {
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = z[i - left]
    }
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  return z
}

console.log(zValues('aaab').join(', '))
`,
      },
      line: 8,
      fixed: {
        javascript: `function zValues(s) {
  const z = [0]
  let left = 0
  let right = 0
  for (let i = 1; i < s.length; i++) {
    let length = 0
    if (i < right) {
      length = Math.min(right - i, z[i - left])
    }
    while (i + length < s.length && s[length] === s[i + length]) {
      length++
    }
    z.push(length)
    if (i + length > right) {
      left = i
      right = i + length
    }
  }
  return z
}

console.log(zValues('aaab').join(', '))
`,
      },
      fixedPrints: ['0, 2, 1, 0'],
      why: 'At i = 2 the box is positions 1 to 2, so only 1 letter is vouched for, but z[1] is 2. Copying it whole claims the b matches an a: z[2] comes out 2. The copy must be capped at right − i.',
    },
    {
      id: 'z-algorithm-quiz-order',
      type: 'order',
      question: 'Put the steps of searching with the Z-algorithm in order.',
      steps: [
        'Join the pattern, a bar and the text into s.',
        'Work out the Z-array of s, using the box.',
        'Go through the places after the bar.',
        'Keep each place where z equals the pattern’s length.',
        'Take away m + 1 to turn it into a position in the text.',
      ],
      why: 'The joined string must exist before its Z-array, and the Z-array before it can be read; each kept place is then converted.',
    },
    {
      id: 'z-algorithm-quiz-bar',
      type: 'choice',
      question: 'Why is a bar put between the pattern and the text?',
      options: [
        { text: 'So that no match of the start can run past the pattern: z after the bar is never more than m.', correct: true, why: 'The bar is in neither string, so every match of the start stops there, and z = m means exactly a whole match.' },
        { text: 'So that the Z-algorithm runs faster.', why: 'The bar adds one letter and saves no comparisons; it is there for correctness.' },
        { text: 'Because z[0] must be 0.', why: 'z[0] is set to 0 by choice, whatever s holds.' },
        { text: 'So that the pattern can be longer than the text.', why: 'A pattern longer than the text is simply never found, bar or no bar.' },
      ],
    },
  ],

  takeaways: [
    'The Z-array gives, for every position, how many letters from there match the string’s start.',
    'To find a pattern, work out the Z-array of pattern + | + text and look for z equal to the pattern’s length.',
    'The box is the furthest stretch known to match the start; inside it, start from min(right − i, z[i − left]) instead of 0.',
    'Each matching comparison pushes the box’s end on, so the Z-algorithm is O(n + m) in time, and in memory.',
  ],

  related: [
    { lesson: 'kmp', why: 'The other O(n + m) method, built on starts that are also endings.' },
    { lesson: 'rabin-karp', why: 'Matching by hash values instead of letter by letter.' },
    { lesson: 'two-pointers-same-direction', why: 'Another method where a pointer that never moves back gives linear time.' },
    { module: 'advanced-patterns', why: 'More problem-solving shapes, starting with merging intervals.' },
  ],
}
