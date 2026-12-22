// Lesson 3 of "Advanced string algorithms". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'rabin-karp',
  module: 'advanced-strings',
  title: 'Rabin–Karp: matching by fingerprints',
  summary:
    'The Rabin–Karp algorithm gives every window of the text a hash value, rolled along in a few steps per window, and reads the letters only where the hash equals the pattern’s.',

  terms: [
    {
      term: 'rolling hash',
      meaning: 'A hash value of a window that can be moved one place along in a few steps, by taking out the letter that leaves and putting in the letter that arrives, instead of hashing the whole window again.',
    },
    {
      term: 'Rabin–Karp algorithm',
      meaning: 'A way to find a pattern in a text by comparing numbers first: roll a hash along every window as long as the pattern, and compare letters only where it equals the pattern’s hash.',
    },
    {
      term: 'spurious hit',
      meaning: 'A window whose hash value equals the pattern’s although its letters are different. Only the letter-by-letter check can tell it from a real match.',
    },
  ],

  intro: [
    'The naive way and the KMP algorithm both compare letters. This lesson compares numbers instead. Turn the pattern into a number with a hash function, do the same to every window of the text as long as the pattern, and only look at a window’s letters when the two numbers are equal.',
    'A hash value works like a fingerprint: two different pieces of text usually have different ones, so a quick look at the fingerprint rules most windows out. The trick that makes it fast is a hash you can slide along the text one letter at a time.',
  ],

  why: [
    'Comparing two numbers is one step; comparing a window letter by letter can take m steps. So if every window had its number ready, most windows would be ruled out at a glance. The catch is that hashing a window from scratch reads all m of its letters, and doing that for every window costs about n × m steps again.',
    'Richard Karp and Michael Rabin published the fix in 1987: a hash that rolls. Moving the window one place changes only two letters, one leaving and one arriving, so the new hash can be worked out from the old one in a few steps. And because each window becomes a number, the same idea can look for many patterns at once.',
  ],

  analogy: [
    'You are searching a whole book for a phrase twelve letters long. Reading every line closely would take days. Instead you give each letter a weight and keep a quick tally. The phrase’s letters come to 83.',
    'You slide a card with a twelve-letter hole along each line of the page. As the card moves one letter right, you take away the letter that slips out on the left and add the one that slides in on the right. You never add up all twelve again.',
    'Only when the tally shows 83 do you stop and read the letters in the hole. Usually it is the phrase. Now and then it is different letters that happen to come to 83 too: a false alarm, which reading the letters catches.',
  ],

  beginner: [
    'Give each letter a value: a is 1, b is 2, and so on to z, 26, with a space 27. A window’s hash is the multiply-and-add rule from the hash function lessons: start at 0 and, for each letter in turn, multiply by 31, add the letter’s value, and keep the remainder after dividing by a number q. Here q is 101, so every hash is a whole number from 0 to 100.',
    'The lesson’s example looks for `abra` in `abracadabra`. The letters of `abra` are worth 1, 2, 18 and 1, and its hash is 53. The text has eight windows of four letters:',
    {
      type: 'table',
      caption: 'The hash of every window of abracadabra, with q = 101',
      head: ['Shift', 'Window', 'Hash', 'What happens'],
      rows: [
        ['0', '`abra`', '53', 'Equal to 53: the letters match. Found.'],
        ['1', '`brac`', '53', 'Equal to 53, but b is not a: a spurious hit.'],
        ['2', '`raca`', '74', 'Not 53: letters never read.'],
        ['3', '`acad`', '86', 'Not 53.'],
        ['4', '`cada`', '64', 'Not 53.'],
        ['5', '`adab`', '35', 'Not 53.'],
        ['6', '`dabr`', '15', 'Not 53.'],
        ['7', '`abra`', '53', 'Equal to 53: the letters match. Found.'],
      ],
    },
    'Five windows are ruled out by comparing one number each. Three have hash 53. Two of them really are `abra`, at shifts 0 and 7. The window `brac` at shift 1 has hash 53 as well, but its letters are different. That is a **spurious hit**: equal hashes, different letters. It is a collision, as in the hashing lessons, between a window and the pattern, and it is why equal hashes must always be checked letter by letter.',
    'Now, how is each hash worked out from the one before? Think of ordinary numbers first. Slide a window of four digits along 4, 7, 2, 1, 3. The first window is 4721. To move it one place, take away the 4 that leaves, worth 4000, giving 721; multiply by 10, giving 7210; and add the 3 that arrives: 7213. Three small steps, however long the window is.',
    'A hash with 31 works the same way, with 31 in place of 10. The first letter of a four-letter window is multiplied by 31 three times; call that weight `high`. Kept as a remainder by 101 it is 97. To move from `abra` to `brac`, take out the a, worth 1 × 97, multiply by 31 and add the c, worth 3. With the remainder taken: ((53 − 97 + 101) × 31 + 3) % 101 is 53. The + 101 keeps the number from going below zero.',
    'A hash that moves along like this, taking out the letter that leaves and putting in the letter that arrives, is a **rolling hash**. The **Rabin–Karp algorithm** puts it to work: hash the pattern and the first window, then roll the hash along the text, and wherever it equals the pattern’s hash, compare the letters. This code rolls the hash along `abracadabra`:',
    {
      type: 'code',
      code: {
        javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

const text = 'abracadabra'
const m = 4
const q = 101
let high = 1
for (let k = 1; k < m; k++) {
  high = (high * 31) % q
}
let h = 0
for (let k = 0; k < m; k++) {
  h = (h * 31 + value(text[k])) % q
}
const hashes = [h]
for (let shift = 1; shift + m <= text.length; shift++) {
  const out = (value(text[shift - 1]) * high) % q
  h = ((h - out + q) * 31 + value(text[shift + m - 1])) % q
  hashes.push(h)
}
console.log(hashes.join(', '))
`,
      },
      caption: 'Prints 53, 53, 74, 86, 64, 35, 15, 53.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the book',
      text: 'The tally on your card is the rolling hash. Stopping to read only when it shows the phrase’s total is the Rabin–Karp algorithm, and the false alarms are its spurious hits.',
    },
  ],

  technical: [
    'Exactly: for letter values v, a window of m letters has hash (v₀ × 31ᵐ⁻¹ + v₁ × 31ᵐ⁻² + … + vₘ₋₁) % q. With `high` = 31ᵐ⁻¹ % q, the next window’s hash is ((h − v_out × high) × 31 + v_in) % q. Taking the remainder after every step gives the same result as taking it once at the end, and keeps every number small.',
    'Small matters in JavaScript. Whole numbers are only kept exactly up to 9,007,199,254,740,991, and 31 to the power 11 is already more than that, so a twelve-letter window hashed without remainders would come out wrong. With remainders, nothing here goes above about 62 × q.',
    'Below zero matters too. JavaScript’s `%` keeps the sign of the number being divided, so a negative difference gives a negative remainder, which never equals the pattern’s hash:',
    {
      type: 'code',
      code: {
        javascript: `console.log((53 - 97) % 101)
console.log((53 - 97 + 101) % 101)
`,
      },
      caption: 'Prints -44, then 57.',
    },
    'Choosing q: if the hashes spread evenly, about one window in q shares the pattern’s hash by chance. With q = 7, `at` in `the cat sat` gets two spurious hits; with q = 101 it gets one. Real programs use a much larger q, as large as keeps every product exact.',
    'Cost: m steps to hash the pattern and the first window, a few steps per roll, and m comparisons for each window whose hash is equal. With few spurious hits that is O(n + m). The worst case is O(n × m): looking for `aaa` in `aaaaaa`, every window is a real match and is read letter by letter, and an unlucky q can do the same with spurious hits. Unlike the KMP algorithm, Rabin–Karp makes no promise about the worst case.',
    'Its strength is that a window becomes a number. To look for many patterns of the same length at once, put all their hashes in a Set and check each window’s hash against it: one roll and one lookup per window, however many patterns there are.',
  ],

  figures: [
    {
      figure: 'rolling-hash',
      caption:
        'Rolling the hash from shift 0 to shift 1 of abracadabra: the a that leaves is taken out and the c that arrives is put in. Both windows have hash 53, the pattern’s, but only abra is a match: brac is a spurious hit.',
    },
  ],

  walkthrough: {
    intro: 'The Rabin–Karp algorithm on the lesson’s example. It prints a line for every spurious hit, then the places found.',
    code: {
      javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

function search(text, pattern, q) {
  const m = pattern.length
  const found = []
  if (m > text.length) {
    return found
  }
  let high = 1
  for (let k = 1; k < m; k++) {
    high = (high * 31) % q
  }
  let p = 0
  let h = 0
  for (let k = 0; k < m; k++) {
    p = (p * 31 + value(pattern[k])) % q
    h = (h * 31 + value(text[k])) % q
  }
  for (let shift = 0; shift + m <= text.length; shift++) {
    if (shift > 0) {
      const out = (value(text[shift - 1]) * high) % q
      h = ((h - out + q) * 31 + value(text[shift + m - 1])) % q
    }
    if (h === p) {
      let j = 0
      while (j < m && text[shift + j] === pattern[j]) {
        j++
      }
      if (j === m) {
        found.push(shift)
      } else {
        console.log('spurious hit at ' + shift)
      }
    }
  }
  return found
}

console.log('found at ' + search('abracadabra', 'abra', 101).join(', '))
`,
    },
    steps: [
      { lines: [1], text: 'The letters in order, with a space last, so that a letter’s value is its place plus 1.' },
      { lines: [43], text: 'Search abracadabra for abra, keeping hashes as remainders by 101.' },
      { lines: [7, 9], text: 'm is 4, and no places are found yet.' },
      { lines: [10, 12], text: 'The pattern fits in the text. If it did not, no window would exist and the empty list would come back at once.' },
      { lines: [13, 16], text: 'high is 31 × 31 × 31, kept as a remainder: 97. It is the weight of a window’s first letter.' },
      { lines: [17, 22], text: 'Hash the pattern into p and the first window into h, letter by letter. Both are 53.' },
      { lines: [3, 5], text: 'value finds a letter in letters: a is at index 0, so it is worth 1; r is worth 18.' },
      { lines: [23, 24], text: 'Shift 0. There is nothing to roll yet.' },
      { lines: [28, 34], text: 'h equals p, so compare the letters. All four match: a match at 0.' },
      { lines: [23, 26], text: 'Shift 1: take out a, 1 × 97 = 97, and put in c: ((53 − 97 + 101) × 31 + 3) % 101 is 53.' },
      { lines: [28, 32], text: 'h equals p again, but the first letters, a and b, differ, so j stays 0.' },
      { lines: [33, 36], text: 'j is not 4, so this was a spurious hit: print it.' },
      { lines: [23, 28], text: 'Shifts 2 to 6 roll to 74, 86, 64, 35 and 15. None is 53, so their letters are never read.' },
      { lines: [23, 34], text: 'Shift 7 rolls back to 53, and all four letters match: a match at 7.' },
      { lines: [40, 43], text: 'The list [0, 7] is returned and printed.' },
    ],
    output: ['spurious hit at 1', 'found at 0, 7'],
  },

  complexity: {
    time: {
      summary: 'O(n + m) on average and O(n × m) at worst, for a text of n letters and a pattern of m: a few steps to roll each window, plus m comparisons for each window whose hash equals the pattern’s.',
      best: 'Only the real matches share the pattern’s hash, and there are few: about m steps to start, a few per roll, about n + m in all.',
      average: 'With a large q, spurious hits are rare: about n + m steps, plus m for each real match.',
      worst: 'Every window has the pattern’s hash, as with aaa in aaaaaa, or with a q so small that most windows collide: every window is read letter by letter, about n × m steps.',
      why: [
        'Hashing the pattern and the first window reads m letters each.',
        'Each of the n − m rolls takes a few steps, whatever m is.',
        'Each window with an equal hash costs up to m comparisons, so the total depends on how many there are.',
      ],
    },
    space: {
      summary: 'O(1): a handful of numbers, whatever the lengths. The list of places found is the answer.',
      growth: 'constant',
      why: ['p, h, high, out, shift and j are single numbers.', 'No window is copied: the letters are compared where they are.'],
    },
  },

  prosCons: {
    pros: [
      'Simple to write: one hash, one roll, one check.',
      'Most windows are ruled out by comparing two numbers.',
      'Many patterns of the same length can be looked for at once, with their hashes in a Set.',
      'It needs only a few numbers of memory.',
    ],
    cons: [
      'Its worst case is n × m, when many windows share the pattern’s hash.',
      'Every equal hash must still be checked letter by letter, or spurious hits become wrong answers.',
      'The arithmetic is easy to get wrong: a missing + q or remainder gives wrong hashes without an error.',
    ],
  },

  mistakes: [
    {
      title: 'Trusting equal hashes',
      text: 'Equal hashes only say a window might match. Recording every window whose hash equals the pattern’s reports the spurious hit at shift 1 as a match. Compare the letters as well.',
      wrong: {
        javascript: `const text = 'abracadabra'
const pattern = 'abra'
const hashes = [53, 53, 74, 86, 64, 35, 15, 53]
const p = 53
const found = []
for (let shift = 0; shift < hashes.length; shift++) {
  if (hashes[shift] === p) {
    found.push(shift)
  }
}
console.log(found.join(', '))
`,
      },
      right: {
        javascript: `const text = 'abracadabra'
const pattern = 'abra'
const hashes = [53, 53, 74, 86, 64, 35, 15, 53]
const p = 53
const found = []
for (let shift = 0; shift < hashes.length; shift++) {
  if (hashes[shift] === p && text.slice(shift, shift + pattern.length) === pattern) {
    found.push(shift)
  }
}
console.log(found.join(', '))
`,
      },
    },
    {
      title: 'Forgetting + q before the remainder',
      text: 'When the letter taken out is worth more than the hash so far, h − out is below zero, and JavaScript’s % gives a negative remainder. From then on every hash is negative and no real match is found. Add q first.',
    },
    {
      title: 'Hashing every window from scratch',
      text: 'A loop that hashes each window’s m letters gives the right hashes, but costs about n × m steps, the same as the naive way. The roll is the whole point: take out one letter, put in one.',
    },
  ],

  applications: [
    {
      title: 'Spotting copied text',
      text: 'Some plagiarism checkers hash every run of a few characters in each document and look for hashes two documents share. Winnowing, the method behind the MOSS checker, hashes those runs with a rolling hash of this kind.',
    },
    {
      title: 'Copying only what changed',
      text: 'The rsync tool copies a file by sending only the parts that changed. It slides a quick rolling checksum along the file to find blocks the other side already has, then confirms each one with a stronger check.',
    },
    {
      title: 'Many patterns at once',
      text: 'To look for a whole list of words of the same length, such as a list of codes, hash each word once into a Set. One roll per window and one lookup then checks every word at once.',
    },
  ],

  interview: [
    {
      id: 'rabin-karp-spurious',
      level: 'intermediate',
      type: 'concept',
      question: 'In the Rabin–Karp algorithm, what is a spurious hit, why must equal hashes be checked, and how would you make spurious hits rarer?',
      expects:
        'A spurious hit is a window whose hash equals the pattern’s although its letters differ: a collision. Many windows share each remainder, so equal hashes do not prove equal letters, and every equal hash must be checked letter by letter. A larger q, with the hashes spread evenly, makes them rarer: about one window in q by chance.',
      approach: 'Count how many different windows there are and how many different hashes, then ask what that forces.',
      steps: [
        'Hashes are remainders by q, so there are only q of them, and far more possible windows.',
        'So different windows must share hashes: equal hashes are a hint, not a proof.',
        'Check letters on every equal hash, and choose a larger q so that this happens rarely.',
      ],
      why: 'Correctness comes from the letter check; speed comes from equal hashes being rare.',
      alternatives: ['Keep two hashes with different values of q and check letters only when both agree: spurious hits become far rarer.'],
      hints: ['How many different hashes are there with q = 101?', 'What does the visualizer’s q = 7 do?'],
      followUps: ['What is the worst case, and when does it happen?', 'Why must q not be too large in JavaScript?'],
    },
    {
      id: 'rabin-karp-roll',
      level: 'beginner',
      type: 'output',
      question: 'This rolls a window of four digits along a list, the way a rolling hash rolls along a text. What does it print?',
      snippet: {
        javascript: `const digits = [4, 7, 2, 1, 3, 8]
let h = 0
for (let k = 0; k < 4; k++) {
  h = h * 10 + digits[k]
}
console.log(h)
for (let shift = 1; shift + 4 <= digits.length; shift++) {
  h = (h - digits[shift - 1] * 1000) * 10 + digits[shift + 3]
  console.log(h)
}
`,
      },
      expects: 'It prints 4721, then 7213, then 2138. Each roll takes away the leaving digit times 1000, multiplies by 10 and adds the arriving digit.',
      approach: 'Work out the first window, then apply the roll once per shift.',
      steps: [
        'The first loop builds 4721.',
        'Shift 1: (4721 − 4000) × 10 + 3 = 7213.',
        'Shift 2: (7213 − 7000) × 10 + 8 = 2138.',
      ],
      why: 'The first digit of a four-digit window is worth 1000, so taking it out and shifting the rest leaves room for the new digit. A rolling hash does the same with 31 in place of 10.',
      alternatives: ['Rebuild each window from its four digits: the same numbers, with more work.'],
      hints: ['What is the first digit of 4721 worth?', 'What happens to 721 when it is multiplied by 10?'],
      followUps: ['What would 1000 become for a window of five digits?', 'Why does a hash take a remainder at every step?'],
    },
    {
      id: 'rabin-karp-repeat',
      level: 'advanced',
      type: 'coding',
      question:
        'Given a string s and a length k, return the first window of k letters, from the left, that equals some earlier window, or an empty string if there is none. For banana and 3 it is ana. Write it as a function `firstRepeat(s, k)`; s holds small letters and spaces only.',
      expects:
        'Roll a hash along s. Keep a Map from each hash to the starts that had it. For each window, compare its letters only with the earlier windows that share its hash; if one is equal, return it. With a large q collisions are rare, so it takes about O(n + k) time; O(n) memory.',
      approach: 'Comparing every pair of windows is O(n² × k). Hashes let you compare a window only with the few that share its number.',
      steps: [
        'Roll a hash of every window of k letters.',
        'Look its hash up in a Map of earlier starts.',
        'Compare letters with each earlier start there; return the window on the first equal one.',
        'Otherwise add this start to the Map under its hash.',
      ],
      code: {
        javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

function firstRepeat(s, k) {
  const q = 1000003
  if (k > s.length) {
    return ''
  }
  let high = 1
  for (let i = 1; i < k; i++) {
    high = (high * 31) % q
  }
  let h = 0
  for (let i = 0; i < k; i++) {
    h = (h * 31 + value(s[i])) % q
  }
  const seen = new Map()
  for (let shift = 0; shift + k <= s.length; shift++) {
    if (shift > 0) {
      const out = (value(s[shift - 1]) * high) % q
      h = ((h - out + q) * 31 + value(s[shift + k - 1])) % q
    }
    if (!seen.has(h)) {
      seen.set(h, [])
    }
    for (const start of seen.get(h)) {
      if (s.slice(start, start + k) === s.slice(shift, shift + k)) {
        return s.slice(shift, shift + k)
      }
    }
    seen.get(h).push(shift)
  }
  return ''
}

console.log(firstRepeat('banana', 3))
console.log(firstRepeat('mississippi', 4))
`,
      },
      why: 'Two equal windows always have equal hashes, so the Map never misses one; checking letters rules out spurious hits.',
      complexity: { time: 'About O(n + k) when hashes rarely collide; more when many windows share a hash.', space: 'O(n) for the Map.' },
      alternatives: ['Put every window’s text in a Set: simpler, but each window costs k to copy and hash, so O(n × k).'],
      hints: ['Which windows could possibly equal this one?', 'Store starts, not copies of windows.', 'A Map from hash to a list of starts.'],
      run: {
        kind: 'function',
        functionName: 'firstRepeat',
        starter: {
          javascript: `function firstRepeat(s, k) {
  // Return the first window of k letters that equals an earlier window, or '' if there is none
  return ''
}
`,
        },
        tests: [
          { args: ['banana', 3], returns: 'ana' },
          { args: ['mississippi', 4], returns: 'issi' },
          { args: ['abc', 4], returns: '' },
          { args: ['abcd', 2], returns: '' },
          { args: ['aaaa', 1], returns: 'a' },
          { args: ['the cat the', 3], returns: 'the' },
        ],
      },
      followUps: ['How would you find the longest piece that appears twice?', 'Why is q so much larger here than 101?'],
    },
  ],

  exercises: [
    {
      id: 'rabin-karp-window-hashes',
      title: 'Hash every window',
      level: 'intermediate',
      kind: 'function',
      functionName: 'windowHashes',
      prompt: [
        'Write `windowHashes(text, m, q)`, which returns the hash of every window of m letters, from shift 0 to the last. A hash starts at 0 and, for each letter, becomes (hash × 31 + its value) % q. `value` is given. If m is longer than the text, return `[]`.',
      ],
      examples: [
        { input: "windowHashes('abracadabra', 4, 101)", output: '[53, 53, 74, 86, 64, 35, 15, 53]' },
        { input: "windowHashes('abc', 1, 101)", output: '[1, 2, 3]' },
      ],
      constraints: ['The text has 1 to 20 small letters and spaces; m is 1 to 6; q is 7 or 101.'],
      starter: {
        javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

function windowHashes(text, m, q) {
  let h = 0
  for (let k = 0; k < m && k < text.length; k++) {
    h = (h * 31 + value(text[k])) % q
  }
  return [h]
}
`,
      },
      tests: [
        { args: ['abracadabra', 4, 101], returns: [53, 53, 74, 86, 64, 35, 15, 53] },
        { args: ['abc', 1, 101], returns: [1, 2, 3] },
        { args: ['abc', 3, 101], returns: [16] },
        { args: ['ab', 3, 101], returns: [] },
        { args: ['zzzz', 2, 7], returns: [6, 6, 6] },
        { args: ['a a', 2, 7], returns: [2, 5] },
      ],
      hints: [
        'The starter only hashes the first window.',
        'For a simple answer, hash each window from scratch with slice.',
        'For the rolling answer, work out high = 31 to the power m − 1, as a remainder, then h = ((h − value(leaving) × high % q + q) × 31 + value(arriving)) % q.',
      ],
      solutions: [
        {
          title: 'Every window from scratch',
          code: {
            javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

function windowHashes(text, m, q) {
  const hashes = []
  for (let shift = 0; shift + m <= text.length; shift++) {
    let h = 0
    for (const char of text.slice(shift, shift + m)) {
      h = (h * 31 + value(char)) % q
    }
    hashes.push(h)
  }
  return hashes
}
`,
          },
          explanation: 'Hash each window with the multiply-and-add rule. Easy to check, but every window reads all m of its letters.',
          complexity: { time: 'O(n × m).', space: 'O(n) for the list of hashes.' },
        },
        {
          title: 'A rolling hash',
          code: {
            javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

function windowHashes(text, m, q) {
  const hashes = []
  if (m > text.length) {
    return hashes
  }
  let high = 1
  for (let k = 1; k < m; k++) {
    high = (high * 31) % q
  }
  let h = 0
  for (let k = 0; k < m; k++) {
    h = (h * 31 + value(text[k])) % q
  }
  hashes.push(h)
  for (let shift = 1; shift + m <= text.length; shift++) {
    const out = (value(text[shift - 1]) * high) % q
    h = ((h - out + q) * 31 + value(text[shift + m - 1])) % q
    hashes.push(h)
  }
  return hashes
}
`,
          },
          explanation: 'Hash the first window, then roll: take out the leaving letter’s weighted value, multiply by 31, add the arriving letter. Adding q keeps the number from going below zero.',
          complexity: { time: 'O(n + m).', space: 'O(n) for the list of hashes.' },
        },
      ],
    },
    {
      id: 'rabin-karp-spurious-hits',
      title: 'Find the spurious hits',
      level: 'intermediate',
      kind: 'function',
      functionName: 'spuriousHits',
      prompt: [
        'Write `spuriousHits(text, pattern, q)`, which returns, smallest first, every shift where the window’s hash equals the pattern’s but its letters do not. Hashes use the same rule as the lesson, and `value` is given.',
      ],
      examples: [
        { input: "spuriousHits('abracadabra', 'abra', 101)", output: '[1]' },
        { input: "spuriousHits('the cat sat', 'at', 7)", output: '[7, 8]', note: 'The real matches, at 5 and 9, are not spurious.' },
      ],
      constraints: ['The text has 1 to 20 small letters and spaces, the pattern 1 to 6; q is 5, 7 or 101.'],
      starter: {
        javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

function hash(piece, q) {
  let h = 0
  for (const char of piece) {
    h = (h * 31 + value(char)) % q
  }
  return h
}

function spuriousHits(text, pattern, q) {
  const hits = []
  const p = hash(pattern, q)
  for (let shift = 0; shift + pattern.length <= text.length; shift++) {
    if (hash(text.slice(shift, shift + pattern.length), q) === p) {
      hits.push(shift)
    }
  }
  return hits
}
`,
      },
      tests: [
        { args: ['abracadabra', 'abra', 101], returns: [1] },
        { args: ['the cat sat', 'at', 7], returns: [7, 8] },
        { args: ['aaaaaa', 'aaa', 101], returns: [] },
        { args: ['cat', 'catch', 101], returns: [] },
        { args: ['abcabc', 'cab', 7], returns: [0, 3] },
        { args: ['hello world', 'or', 7], returns: [6] },
      ],
      hints: [
        'The starter records every equal hash, real matches included.',
        'A spurious hit is an equal hash whose letters differ from the pattern.',
        'Keep a shift only when the hashes are equal and text.slice(shift, shift + m) !== pattern. Roll the hash for speed.',
      ],
      solutions: [
        {
          title: 'Hash each window from scratch',
          code: {
            javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

function hash(piece, q) {
  let h = 0
  for (const char of piece) {
    h = (h * 31 + value(char)) % q
  }
  return h
}

function spuriousHits(text, pattern, q) {
  const hits = []
  const m = pattern.length
  const p = hash(pattern, q)
  for (let shift = 0; shift + m <= text.length; shift++) {
    const window = text.slice(shift, shift + m)
    if (hash(window, q) === p && window !== pattern) {
      hits.push(shift)
    }
  }
  return hits
}
`,
          },
          explanation: 'Hash every window and keep the ones whose hash is the pattern’s but whose letters are not. Clear, but each window costs m steps to hash.',
          complexity: { time: 'O(n × m).', space: 'O(m) for each window copied.' },
        },
        {
          title: 'Roll the hash',
          code: {
            javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

function spuriousHits(text, pattern, q) {
  const hits = []
  const m = pattern.length
  if (m > text.length) {
    return hits
  }
  let high = 1
  let p = 0
  let h = 0
  for (let k = 0; k < m; k++) {
    if (k > 0) {
      high = (high * 31) % q
    }
    p = (p * 31 + value(pattern[k])) % q
    h = (h * 31 + value(text[k])) % q
  }
  for (let shift = 0; shift + m <= text.length; shift++) {
    if (shift > 0) {
      const out = (value(text[shift - 1]) * high) % q
      h = ((h - out + q) * 31 + value(text[shift + m - 1])) % q
    }
    if (h === p) {
      let j = 0
      while (j < m && text[shift + j] === pattern[j]) {
        j++
      }
      if (j < m) {
        hits.push(shift)
      }
    }
  }
  return hits
}
`,
          },
          explanation: 'The Rabin–Karp search, keeping the equal hashes whose letter check fails instead of the ones that pass. Letters are read only where the hashes agree.',
          complexity: { time: 'O(n + m) when equal hashes are rare; O(n × m) at worst.', space: 'O(1) besides the list.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'rabin-karp',
    input: { text: 'abracadabra', pattern: 'abra', modulus: 101 },
    intro: 'The lesson’s example. Watch the hash under each window as it rolls: only the windows whose hash is 53 have their letters read, and at shift 1 the letters give a spurious hit away.',
  },

  experiment: {
    visualizer: 'rabin-karp',
    intro: 'Change the text, the pattern and the remainder, and count how many windows have their letters read.',
    tasks: [
      'Choose "A small remainder: spurious hits". Predict how many windows will share the pattern’s hash, then count the spurious hits.',
      'Keep the cat sat and at, but switch the remainder to 101. Predict whether every spurious hit disappears, then check.',
      'Choose "Matches that overlap". Predict how many letters are read one by one. Why is this the slow case?',
      'Choose "Capital letters". A capital has the value of its small letter. Predict what happens at shift 0, then run it.',
    ],
  },

  quiz: [
    {
      id: 'rabin-karp-quiz-spurious',
      type: 'choice',
      question: 'In abracadabra, the window brac has hash 53, the same as abra. What is it?',
      options: [
        { text: 'A spurious hit: equal hashes, different letters.', correct: true, why: 'The hash only narrows things down; brac is not abra, and the letter check shows it.' },
        { text: 'A match the letter check missed.', why: 'The letter check never misses: b is not a, so brac is simply not the pattern.' },
        { text: 'A mistake in the rolling hash.', why: 'The roll is right: brac hashed from scratch also gives 53. Different windows can share a remainder.' },
        { text: 'Proof that 101 is too small for any search.', why: 'Some spurious hits happen with any q; a larger q only makes them rarer.' },
      ],
    },
    {
      id: 'rabin-karp-quiz-roll',
      type: 'output',
      question: 'What does this code print?',
      code: {
        javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

const q = 101
let h = (value('a') * 31 + value('b')) % q
console.log(h)
h = ((h - value('a') * 31 + q) * 31 + value('c')) % q
console.log(h)
console.log((value('b') * 31 + value('c')) % q)
`,
      },
      answer: ['33', '65', '65'],
      why: 'ab is 1 × 31 + 2 = 33. Rolling takes out a (31), multiplies by 31 and adds c: (103 × 31 + 3) % 101 = 65. Hashing bc from scratch gives 2 × 31 + 3 = 65 too: the roll gives the same hash with less work.',
    },
    {
      id: 'rabin-karp-quiz-arriving',
      type: 'blank',
      question: 'Fill in the gap with the position of the letter that arrives, so that the code prints every window’s hash.',
      code: {
        javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

const text = 'abracadabra'
const m = 4
const q = 101
const high = 97
let h = 53
const hashes = [h]
for (let shift = 1; shift + m <= text.length; shift++) {
  const out = (value(text[shift - 1]) * high) % q
  h = ((h - out + q) * 31 + value(text[___])) % q
  hashes.push(h)
}
console.log(hashes.join(', '))
`,
      },
      answers: ['shift + m - 1', 'shift+m-1', 'm + shift - 1', 'shift - 1 + m'],
      prints: ['53, 53, 74, 86, 64, 35, 15, 53'],
      why: 'The window at shift runs from shift to shift + m − 1, so its newest letter is at shift + m − 1. shift + m would be one past the window.',
    },
    {
      id: 'rabin-karp-quiz-negative',
      type: 'bug',
      question: 'This search should print found at 0, 7. It prints found at 0. Which line is wrong?',
      code: {
        javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

const text = 'abracadabra'
const pattern = 'abra'
const q = 101
const high = 97
const p = 53
let h = 53
const found = [0]
for (let shift = 1; shift + 4 <= text.length; shift++) {
  const out = (value(text[shift - 1]) * high) % q
  h = ((h - out) * 31 + value(text[shift + 3])) % q
  if (h === p && text.slice(shift, shift + 4) === pattern) {
    found.push(shift)
  }
}
console.log('found at ' + found.join(', '))
`,
      },
      line: 16,
      fixed: {
        javascript: `const letters = 'abcdefghijklmnopqrstuvwxyz '

function value(char) {
  return letters.indexOf(char) + 1
}

const text = 'abracadabra'
const pattern = 'abra'
const q = 101
const high = 97
const p = 53
let h = 53
const found = [0]
for (let shift = 1; shift + 4 <= text.length; shift++) {
  const out = (value(text[shift - 1]) * high) % q
  h = ((h - out + q) * 31 + value(text[shift + 3])) % q
  if (h === p && text.slice(shift, shift + 4) === pattern) {
    found.push(shift)
  }
}
console.log('found at ' + found.join(', '))
`,
      },
      fixedPrints: ['found at 0, 7'],
      why: 'At shift 1, 53 − 97 is below zero, and JavaScript’s % keeps the minus sign: h becomes −48 instead of 53. Every later hash stays negative, so at shift 7 h is never 53. Adding q first keeps it between 0 and 100.',
    },
    {
      id: 'rabin-karp-quiz-order',
      type: 'order',
      question: 'Put the steps of the Rabin–Karp algorithm in order.',
      steps: [
        'Hash the pattern and the first window of the text.',
        'Compare the window’s hash with the pattern’s.',
        'If they are equal, compare the letters, and record a match if all agree.',
        'Roll the hash one place: take out the leaving letter, put in the arriving one.',
        'Stop when the window reaches the end of the text.',
      ],
      why: 'Both first hashes are needed before anything can be compared. Then each window is compared, checked if its hash is equal, and rolled on, until the last window has been done.',
    },
    {
      id: 'rabin-karp-quiz-small',
      type: 'choice',
      question: 'You search the same text for the same pattern with q = 7 instead of q = 101. What changes?',
      options: [
        { text: 'More windows share the pattern’s hash, so more letters are read; the places found stay the same.', correct: true, why: 'Only 7 hashes are possible, so equal hashes are common. The letter check keeps the answer right; only the work grows.' },
        { text: 'Some real matches are missed.', why: 'A real match always has the pattern’s hash, whatever q is, so it is always checked and found.' },
        { text: 'Spurious hits are reported as matches.', why: 'Every equal hash is checked letter by letter, so a spurious hit is never recorded.' },
        { text: 'Nothing: q makes no difference.', why: 'q decides how many different hashes there are, and so how many spurious hits slow the search down.' },
      ],
    },
  ],

  takeaways: [
    'Comparing two numbers is one step, so hashing windows rules most of them out at a glance.',
    'A rolling hash moves to the next window in a few steps: take out the letter that leaves, put in the one that arrives.',
    'Equal hashes are not proof: a spurious hit has the pattern’s hash but different letters, so always compare the letters.',
    'The Rabin–Karp algorithm is O(n + m) on average and O(n × m) at worst, with O(1) memory.',
    'In JavaScript, take the remainder at every step and add q before it, so hashes stay exact and never go below zero.',
  ],

  related: [
    { lesson: 'hash-functions', why: 'The multiply-by-31 rule that the rolling hash slides along the text.' },
    { lesson: 'collisions-chaining', why: 'Collisions, of which a spurious hit is one.' },
    { lesson: 'kmp', why: 'A method with a firm O(n + m) promise, comparing letters instead of numbers.' },
    { lesson: 'sliding-window-fixed', why: 'The same idea of updating a window by what leaves and what arrives.' },
  ],
}
