// Lesson 2 of "Bit manipulation". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'bitwise-operators',
  module: 'bit-manipulation',
  title: 'Bitwise operators: AND, OR, XOR, NOT and shifts',
  summary:
    'Bitwise operators work on the bits of whole numbers: AND, OR and XOR combine two numbers column by column, NOT flips every bit, and shifts slide the bits left or right.',

  terms: [
    {
      term: 'bitwise operator',
      meaning: 'An operator that works on the bits of whole numbers, each column of bits on its own: &, |, ^, ~, <<, >> and >>>.',
    },
    {
      term: 'bitwise AND',
      meaning: 'The operator &: a bit of the result is 1 only where both numbers have a 1.',
    },
    {
      term: 'bitwise OR',
      meaning: 'The operator |: a bit of the result is 1 where at least one of the two numbers has a 1.',
    },
    {
      term: 'bitwise XOR',
      meaning: 'The operator ^, short for exclusive or: a bit of the result is 1 where the two numbers have different bits.',
    },
    {
      term: 'bitwise NOT',
      meaning: 'The operator ~: it flips every one of the 32 bits of a number, so each 0 becomes 1 and each 1 becomes 0.',
    },
    {
      term: 'left shift',
      meaning: 'The operator <<: it moves every bit a number of places to the left, with 0s coming in on the right. Each place doubles the number.',
    },
    {
      term: 'right shift',
      meaning: 'The operator >>: it moves every bit a number of places to the right, and the bits that fall off the end are lost. Each place halves the number, rounding down.',
    },
    {
      term: "two's complement",
      meaning: 'The way JavaScript keeps a whole number in 32 bits for these operators: the leftmost bit is worth -2,147,483,648, so a 1 there makes the number negative.',
    },
  ],

  intro: [
    'In the conditions lesson you met `&&`, `||` and `!`, which combine true and false. This lesson has their cousins, which look almost the same but do something different: they work on the bits of numbers.',
    'Write two numbers in binary, one above the other, and these operators work out each column on its own: 1 where both bits are 1, or where either is, or where they differ. One more flips every bit, and two more slide all the bits along the row. With these seven operators you can read and change single bits, which is what the rest of this module does.',
  ],

  why: [
    'A computer can work on all the bits of a number at once, in a single instruction. Operations on bits are among the fastest things a processor does, and many of them replace slower arithmetic: sliding every bit one place to the left doubles a number without a multiplication.',
    'They also let one number carry many separate yes-or-no answers, one per bit. To read or change one of those answers without disturbing the others, you need operators that act on bits, not on the number as a whole. Programmers needed exactly that for things like file permissions and colour values long before JavaScript existed, and the same operators are in almost every programming language.',
  ],

  analogy: [
    'Picture two rows of light switches on a wall, one above the other: the top row shows the number a and the bottom row shows b. Under them is a row of lamps, and each lamp is wired only to the two switches directly above it.',
    'With one kind of wiring, a lamp lights only when both of its switches are on. With another, it lights when at least one is on. With a third, it lights when exactly one is on: like a light on a staircase with a switch at the bottom and another at the top, where flipping either switch changes the light. Those are AND, OR and XOR.',
    'NOT walks along one row and flips every switch. A shift slides every switch setting one place along the row: the setting at one end falls off, and a new switch that is off appears at the other end.',
  ],

  beginner: [
    'A **bitwise operator** works on numbers one bit at a time. Write the numbers in binary, one under the other with their bits lined up, and work out each column on its own. Unlike adding, nothing is ever carried to the next column.',
    'Take 12 and 10. In binary they are 1100 and 1010.',
    {
      type: 'table',
      caption: 'The three operators on two numbers, column by column',
      head: ['Row', '8', '4', '2', '1', 'Number'],
      rows: [
        ['12', '1', '1', '0', '0', '12'],
        ['10', '1', '0', '1', '0', '10'],
        ['12 & 10', '1', '0', '0', '0', '8'],
        ['12 | 10', '1', '1', '1', '0', '14'],
        ['12 ^ 10', '0', '1', '1', '0', '6'],
      ],
    },
    {
      type: 'list',
      items: [
        '**bitwise AND**, written `&`: a 1 only where both bits are 1. Only the column worth 8 has two 1s, so 12 & 10 is 8.',
        '**bitwise OR**, written `|`: a 1 where at least one bit is 1. 12 | 10 is 1110, which is 14.',
        '**bitwise XOR**, written `^`, short for "exclusive or": a 1 where the two bits differ, one or the other but not both. 12 ^ 10 is 0110, which is 6.',
        '**bitwise NOT**, written `~`: it takes one number and flips every bit.',
        '**left shift**, written `<<`: `a << k` moves every bit of a k places to the left, and 0s come in on the right. Each place doubles the number, so 13 << 2 is 13 × 4 = 52.',
        '**right shift**, written `>>`: `a >> k` moves every bit k places to the right, and the bits that fall off the right end are lost. Each place halves the number, rounding down, so 13 >> 2 is 3.',
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `console.log(12 & 10)
console.log(12 | 10)
console.log(12 ^ 10)
console.log(13 << 2)
console.log(13 >> 2)
console.log(~5)
`,
      },
      caption: 'Prints 8, then 14, then 6, then 52, then 3, then -6.',
    },
    'The last line is a surprise. 5 is 101, so flipping it should give 010, which is 2. But JavaScript does not flip three bits: for these operators it keeps every number in 32 bits, so 5 is 29 zeros and then 101. NOT flips all 32, and the 29 leading zeros become 29 ones. The leftmost of the 32 bits marks a negative number, so the answer is negative: -6. In fact `~n` is always -n - 1, as the next part explains.',
    'One handy use straight away: `n & 1` keeps only the least significant bit of n, because 1 is 0 everywhere else. It is 1 for odd numbers and 0 for even ones.',
    {
      type: 'callout',
      kind: 'warning',
      title: '& is not &&',
      text: '`&&` works on true and false and gives back one of its two sides; `&` works on the bits of numbers. `6 && 1` is 1, because 6 counts as true, but `6 & 1` is 0, because 6 is 110 and its last bit is 0. JavaScript gives no error for using the wrong one, just a wrong answer.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the switches',
      text: 'Each column is one lamp under two switches. & lights it when both are on, | when at least one is, ^ when exactly one is. ~ flips every switch in the row, and a shift slides the whole row along.',
    },
  ],

  technical: [
    'Before any bitwise operator runs, JavaScript turns each side into a 32-bit whole number. A fraction is dropped, so `5.7 | 0` is 5; and a number too big for 32 bits keeps only its lowest 32 bits, so `4294967296 | 0`, which is 2³², is 0. The result is a 32-bit whole number again.',
    'Those 32 bits are read in **two\'s complement**: bits 0 to 30 have their usual place values, but bit 31, the most significant bit, is worth -2,147,483,648 instead of +2,147,483,648. A 0 there gives the numbers 0 to 2,147,483,647, and a 1 there makes the number negative. 32 ones is -2,147,483,648 + 2,147,483,647 = -1. So the numbers these operators can hold run from -2,147,483,648 to 2,147,483,647.',
    'That explains `~5`. 5 is 0…0101; flipped, it is 1…1010, which is -2,147,483,648 + 2,147,483,642 = -6. Flipping every bit always gives -n - 1, so -n is `~n + 1`: flip every bit and add 1. That is how a computer makes a number negative, and the reason for this layout is that ordinary adding then works for negative numbers too: -1 + 1 is 32 ones plus 1, every column carries, the last carry falls off bit 31, and 0 is left.',
    'The shifts, exactly:',
    {
      type: 'list',
      items: [
        '`a << k` moves the bits k places left. Bits pushed past bit 31 are lost, so the result is a × 2ᵏ only while it fits: `1 << 31` lands on the sign bit and is negative.',
        '`a >> k` moves the bits k places right and copies the sign bit into the places that open on the left, so a negative number stays negative. It is a ÷ 2ᵏ rounded down: `-7 >> 1` is -4, not -3.',
        '`a >>> k` is the right shift that always fills with 0. Its result is read with no sign at all, from 0 to 4,294,967,295, so `-8 >>> 1` is a large positive number. For numbers of 0 or more, `>>` and `>>>` give the same answer.',
        'Only the lowest 5 bits of k are used, so a shift by 32 is a shift by 0: `1 << 32` is 1.',
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `console.log(~5)
console.log(~0)
console.log(-8 >> 1)
console.log(-8 >>> 1)
console.log(1 << 31)
console.log(1 << 32)
`,
      },
      caption: 'Prints -6, then -1, then -4, then 2147483644, then -2147483648, then 1.',
    },
    'To see all 32 bits of a negative number, shift it by 0 with `>>>` first, which reads the same bits with no sign: `(~5 >>> 0).toString(2)` is 29 ones followed by 010.',
    'Mind the order of operations. `&`, `^` and `|` come after comparisons, so `n & 1 === 0` means `n & (1 === 0)`, which is always 0. Put brackets round the bitwise part: `(n & 1) === 0`. Shifts come after `+` and `-`, so `1 << k + 1` means `1 << (k + 1)`.',
    'Each operator is one instruction for the processor, working on all 32 bits at once, so each takes O(1) time whatever the numbers are.',
  ],

  figures: [
    {
      figure: 'column-rules',
      caption:
        '12 and 10 written in four bits, one above the other, and the three operators that combine them. Each column is worked out on its own: & gives 1000 (8), | gives 1110 (14) and ^ gives 0110 (6).',
    },
  ],

  walkthrough: {
    intro: 'Every operator of the lesson on 12 and 10, printed as 8 bits so the columns line up, followed by the number each result stands for.',
    code: {
      javascript: `function bits(n) {
  return n.toString(2).padStart(8, '0')
}

const a = 12
const b = 10
console.log(bits(a) + ' is a')
console.log(bits(b) + ' is b')
console.log(bits(a & b) + ' is a & b, ' + (a & b))
console.log(bits(a | b) + ' is a | b, ' + (a | b))
console.log(bits(a ^ b) + ' is a ^ b, ' + (a ^ b))
console.log(bits(a << 1) + ' is a << 1, ' + (a << 1))
console.log(bits(a >> 2) + ' is a >> 2, ' + (a >> 2))
console.log(~a)
`,
    },
    steps: [
      { lines: [5, 6], text: 'The two numbers: a is 12, which is 1100, and b is 10, which is 1010.' },
      { lines: [7], text: 'Print a as 8 bits, using the helper bits.' },
      { lines: [1, 2], text: 'bits turns a number into its binary digits with toString(2), then padStart adds 0s on the left until there are 8, so every row lines up.' },
      { lines: [8], text: 'Print b the same way: 00001010.' },
      { lines: [9], text: 'AND: only the column worth 8 has a 1 in both, so the result is 00001000, which is 8.' },
      { lines: [10], text: 'OR: the columns worth 8, 4 and 2 have a 1 in at least one, so 00001110, which is 14.' },
      { lines: [11], text: 'XOR: the columns worth 4 and 2 have different bits, so 00000110, which is 6.' },
      { lines: [12], text: 'Left shift by 1: every bit moves one place left and a 0 comes in on the right. 00011000 is 24, double 12.' },
      { lines: [13], text: 'Right shift by 2: the two 0s on the right fall off and every other bit moves two places right. 00000011 is 3, a quarter of 12.' },
      { lines: [14], text: 'NOT flips all 32 bits of 12, which makes the leftmost bit 1, so the result is negative: -12 - 1, which is -13.' },
    ],
    output: ['00001100 is a', '00001010 is b', '00001000 is a & b, 8', '00001110 is a | b, 14', '00000110 is a ^ b, 6', '00011000 is a << 1, 24', '00000011 is a >> 2, 3', '-13'],
  },

  complexity: {
    time: {
      summary: 'O(1) for each operator: it is a single instruction that works on all 32 bits at once.',
      best: 'There is no lucky input: every pair of 32-bit numbers takes the same single instruction.',
      average: 'One instruction, whatever the numbers are.',
      worst: 'One instruction, even for the largest and the most negative numbers.',
      growth: { best: 'constant', average: 'constant', worst: 'constant' },
      why: [
        'JavaScript turns both sides into 32-bit whole numbers, so there are never more than 32 columns.',
        'The processor works out all 32 columns at the same time, in one step. The visualizer shows the columns one by one only so that you can follow them.',
      ],
    },
    space: {
      summary: 'O(1): the result is one more 32-bit number.',
      growth: 'constant',
      why: [
        'Each operator makes one new number and nothing else.',
        'No list grows, whatever the numbers are.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Each operator is a single, very fast instruction that works on all 32 bits at once.',
      'AND, OR and XOR change exactly the columns you choose and leave the others alone.',
      'Shifts multiply and divide by 2, 4, 8 and so on without a multiplication.',
      'The same operators, with the same symbols, exist in almost every programming language.',
    ],
    cons: [
      'Code full of & and >> is hard to read; it often needs a comment to say what it means.',
      'Only 32 bits: bigger numbers are cut short and fractions are dropped, without any error.',
      'NOT and shifts can give negative numbers that surprise you, such as ~5 being -6.',
      '& and | look like && and ||, and mixing them up gives a wrong answer, not an error.',
    ],
  },

  mistakes: [
    {
      title: 'Using && where & was meant',
      text: '`n && 1` asks whether n and 1 are both true, and every number except 0 counts as true. To look at the last bit you need `&`, which works on bits.',
      wrong: {
        javascript: `const n = 6
if (n && 1) {
  console.log('odd')
} else {
  console.log('even')
}
`,
      },
      right: {
        javascript: `const n = 6
if ((n & 1) === 1) {
  console.log('odd')
} else {
  console.log('even')
}
`,
      },
    },
    {
      title: 'Leaving out the brackets',
      text: '`===` is worked out before `&`, so `n & 1 === 0` means `n & (1 === 0)`, which is always 0. The count below never goes up. Put brackets round every bitwise part of a comparison.',
      wrong: {
        javascript: `const numbers = [3, 8, 6, 5]
let evens = 0
for (const n of numbers) {
  if (n & 1 === 0) {
    evens++
  }
}
console.log(evens)
`,
      },
      right: {
        javascript: `const numbers = [3, 8, 6, 5]
let evens = 0
for (const n of numbers) {
  if ((n & 1) === 0) {
    evens++
  }
}
console.log(evens)
`,
      },
    },
    {
      title: 'Shifting a number that does not fit in 32 bits',
      text: 'Three thousand million needs 32 bits, so its bit 31 is 1 and the operators read it as a negative number. Halving it with `>>` gives a negative answer. For numbers that may be that big, use ordinary arithmetic.',
      wrong: {
        javascript: `const big = 3000000000
console.log(big >> 1)
`,
      },
      right: {
        javascript: `const big = 3000000000
console.log(Math.floor(big / 2))
`,
      },
    },
  ],

  applications: [
    {
      title: 'File permissions',
      text: 'On Linux and macOS a file’s permissions use one bit each: read is 4, write is 2 and execute is 1. Combining them with OR, 4 | 2 | 1 is 7, all three. That is why a permission is written as a digit such as 7, 6 or 5.',
    },
    {
      title: 'Colours in one number',
      text: 'A colour is often kept as one number of 24 bits: red in the top 8, green in the middle 8, blue in the bottom 8. `(colour >> 16) & 255` takes out the red part: the shift moves it to the bottom, and & 255 keeps only those 8 bits.',
    },
    {
      title: 'Random number generators',
      text: 'The xorshift family of generators makes each new random-looking number from the last one using only XOR and shifts, which is very fast. The V8 engine, which runs JavaScript in Chrome and Node.js, uses one of them, xorshift128+, for `Math.random`.',
    },
  ],

  interview: [
    {
      id: 'bitwise-operators-and',
      level: 'beginner',
      type: 'concept',
      question: 'What is the difference between & and && in JavaScript? Give an example where they give different answers.',
      expects:
        '`&&` works on true and false: it gives its left side if that counts as false, otherwise its right side. `&` turns both sides into 32-bit numbers and gives a 1 in each column where both have a 1. `6 && 1` is 1 but `6 & 1` is 0.',
      approach: 'Say what each one looks at: whole values as true or false, or individual bits.',
      steps: [
        '`&&` asks whether both sides are true. Every number except 0 counts as true.',
        '`&` lines the bits up and keeps a 1 only where both numbers have one.',
        '6 is 110 and 1 is 001: no column has two 1s, so `6 & 1` is 0, while `6 && 1` is 1.',
      ],
      why: 'They answer different questions: && about truth, & about each bit. Code that uses one for the other runs without any error and gives a wrong answer.',
      alternatives: [],
      hints: ['What does && do with a number like 6?', 'Write 6 and 1 in binary, one above the other.'],
      followUps: ['Is | the same as ||?', 'Why does `n & 1 === 0` not test whether n is even?'],
    },
    {
      id: 'bitwise-operators-negative',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print, and why?',
      snippet: {
        javascript: `console.log(~5)
console.log(~-1)
console.log(-5 >> 1)
console.log(-5 >>> 28)
`,
      },
      expects:
        '-6, 0, -3 and 15. ~n is -n - 1. -5 >> 1 keeps the sign and rounds -2.5 down to -3. -5 is 28 ones then 1011; >>> 28 brings in 0s and leaves the top four ones, 1111, which is 15.',
      approach: 'Use ~n = -n - 1 for NOT, and think of the right shifts as moving the 32 bits of the two\'s complement form.',
      steps: [
        '~5 is -5 - 1 = -6.',
        '-1 is 32 ones; flipping them gives 0.',
        '-5 >> 1 is -5 ÷ 2 rounded down: -2.5 becomes -3.',
        '-5 is 28 ones followed by 1011. Shifting right by 28 with 0s coming in leaves only the top four bits, 1111, which is 15.',
      ],
      why: 'All four follow from the 32-bit two\'s complement form: NOT flips every bit, >> copies the sign bit in, and >>> brings in 0s.',
      alternatives: ['Print `(-5 >>> 0).toString(2)` to see the 32 bits before shifting them.'],
      hints: ['What is ~n in terms of n?', 'Which bit does >> copy into the places on the left?'],
      followUps: ['What is -1 >>> 0?', 'Why is -7 >> 1 equal to -4?'],
    },
    {
      id: 'bitwise-operators-multiply',
      level: 'intermediate',
      type: 'coding',
      question: 'Without using *, write `timesTen(n)` that multiplies a whole number from 0 to 100,000 by 10, using shifts and addition.',
      expects:
        '10 is 8 + 2, so 10 × n is 8n + 2n, which is `(n << 3) + (n << 1)`. Each shift doubles: 3 places multiplies by 8, 1 place by 2.',
      approach: 'Write 10 as a sum of place values, then make each part with a left shift.',
      steps: [
        '10 in binary is 1010: 8 + 2.',
        'n << 3 is 8 × n and n << 1 is 2 × n.',
        'Add the two: 8n + 2n = 10n.',
      ],
      code: {
        javascript: `function timesTen(n) {
  return (n << 3) + (n << 1)
}

console.log(timesTen(7))
console.log(timesTen(0))
console.log(timesTen(12345))
`,
      },
      why: 'Every multiplier is a sum of place values, and multiplying by a place value is a left shift. The brackets matter: + comes before <<.',
      complexity: { time: 'O(1): two shifts and an addition.', space: 'O(1).' },
      alternatives: ['(n << 2) + n gives 5n, and shifting that left once gives 10n.'],
      hints: ['What is 10 in binary?', 'What does n << 3 multiply by?'],
      run: {
        kind: 'function',
        functionName: 'timesTen',
        starter: {
          javascript: `function timesTen(n) {
  // Return n × 10, using shifts and addition, not *.
  return n
}
`,
        },
        tests: [
          { args: [7], returns: 70 },
          { args: [0], returns: 0 },
          { args: [12345], returns: 123450 },
          { args: [1], returns: 10 },
          { args: [100000], returns: 1000000 },
          { args: [3], returns: 30 },
        ],
      },
      followUps: ['What goes wrong when n is about 300 million?', 'How would you multiply by 7 the same way?'],
    },
  ],

  exercises: [
    {
      id: 'bitwise-operators-xor-by-hand',
      title: 'XOR by hand',
      level: 'beginner',
      kind: 'function',
      functionName: 'xorBits',
      prompt: [
        'Write a function `xorBits(a, b)` that returns the same answer as `a ^ b`, but without using `^`.',
        'Work out the columns one at a time, as the lesson did on paper, or combine other operators.',
      ],
      examples: [
        { input: 'xorBits(12, 10)', output: '6' },
        { input: 'xorBits(255, 255)', output: '0' },
      ],
      constraints: ['a and b are whole numbers from 0 to 255.', 'Do not use ^.'],
      starter: {
        javascript: `function xorBits(a, b) {
  let result = 0
  return result
}
`,
      },
      tests: [
        { args: [12, 10], returns: 6 },
        { args: [0, 0], returns: 0 },
        { args: [255, 255], returns: 0 },
        { args: [255, 0], returns: 255 },
        { args: [5, 3], returns: 6 },
        { args: [128, 1], returns: 129 },
      ],
      hints: [
        'a % 2 is the rightmost bit of a, and Math.floor(a / 2) moves on to the next one.',
        'A column of the answer is 1 when the two bits are different. Add its place value to the result.',
        'Or: OR has a 1 where either has one, and AND where both do. Take away the columns where both do.',
      ],
      solutions: [
        {
          title: 'One column at a time',
          code: {
            javascript: `function xorBits(a, b) {
  let result = 0
  let place = 1
  while (a > 0 || b > 0) {
    if (a % 2 !== b % 2) {
      result = result + place
    }
    a = Math.floor(a / 2)
    b = Math.floor(b / 2)
    place = place * 2
  }
  return result
}
`,
          },
          explanation:
            'The rightmost bits of a and b are a % 2 and b % 2. Where they differ, the answer has a 1 in that column, worth place. Halving both moves on to the next column, and place doubles. The loop ends when both numbers have no bits left.',
          complexity: { time: 'O(log n) for numbers up to n: one round per bit, at most 8 here.', space: 'O(1).' },
        },
        {
          title: 'OR minus AND',
          code: {
            javascript: `function xorBits(a, b) {
  return (a | b) - (a & b)
}
`,
          },
          explanation:
            'a | b has a 1 in every column where at least one bit is 1. a & b has a 1 exactly where both are. Taking the second away removes those columns and leaves the ones where only one bit is 1, which is XOR. No borrowing happens, because every 1 of a & b is also a 1 of a | b.',
          complexity: { time: 'O(1).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'bitwise-operators-swap-halves',
      title: 'Swap the two halves',
      level: 'intermediate',
      kind: 'function',
      functionName: 'swapHalves',
      prompt: [
        'A number from 0 to 255 has 8 bits: a left half of 4 bits and a right half of 4 bits. Write `swapHalves(n)` that returns the number with the two halves swapped.',
        '18 is 0001 0010, so the answer is 0010 0001, which is 33.',
      ],
      examples: [
        { input: 'swapHalves(18)', output: '33' },
        { input: 'swapHalves(15)', output: '240' },
      ],
      constraints: ['n is a whole number from 0 to 255.'],
      starter: {
        javascript: `function swapHalves(n) {
  return n
}
`,
      },
      tests: [
        { args: [18], returns: 33 },
        { args: [0], returns: 0 },
        { args: [255], returns: 255 },
        { args: [15], returns: 240 },
        { args: [240], returns: 15 },
        { args: [171], returns: 186 },
      ],
      hints: [
        'The right half is n & 15, because 15 is 00001111.',
        'The left half, moved down to the right, is n >> 4.',
        'Move the right half up with << 4, then join the two halves with |.',
      ],
      solutions: [
        {
          title: 'Shifts and a join',
          code: {
            javascript: `function swapHalves(n) {
  const right = n & 15
  const left = n >> 4
  return (right << 4) | left
}
`,
          },
          explanation:
            '& 15 keeps only the right four bits. >> 4 throws the right half away and brings the left half down. Shifting the right half up 4 places puts it on the left, and | joins the two, since they have no column in common.',
          complexity: { time: 'O(1).', space: 'O(1).' },
        },
        {
          title: 'The same with arithmetic',
          code: {
            javascript: `function swapHalves(n) {
  const right = n % 16
  const left = Math.floor(n / 16)
  return right * 16 + left
}
`,
          },
          explanation:
            'The right four bits are worth up to 15, so they are the remainder after dividing by 16, and the left half is what is left after the division. Multiplying by 16 is the same as shifting left by 4. Both versions are correct; the bitwise one says more plainly that it is moving bits.',
          complexity: { time: 'O(1).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bitwise-ops',
    input: { a: 12, operator: '&', b: 10, by: 1 },
    intro: 'The lesson’s example, 12 & 10, worked out one column at a time from the right. Watch how each column looks only at the two bits above it, with nothing carried.',
  },

  experiment: {
    visualizer: 'bitwise-ops',
    intro: 'Choose two numbers and an operator, and predict every column of the answer before you run it. The shifts use the number by instead of b.',
    tasks: [
      'Keep 12 and 10 and change the operator to | and then to ^. Predict each answer column by column first.',
      'Choose ~ with a = 0. Predict the answer, then look at how the leftmost of the 32 bits is read.',
      'Choose << with a = 13 and by = 3. Predict the answer as a multiplication, then run it. Do the same with >>.',
      'Try ^ with a and b equal, such as 77 and 77. What do you predict, and why does every column agree?',
    ],
  },

  quiz: [
    {
      id: 'bitwise-operators-quiz-and',
      type: 'choice',
      question: 'What does `6 & 3` give?',
      options: [
        { text: '2', correct: true, why: '6 is 110 and 3 is 011. Only the column worth 2 has a 1 in both, so the answer is 010, which is 2.' },
        { text: '7', why: 'That is 6 | 3: a 1 wherever either number has one. & needs both.' },
        { text: '5', why: 'That is 6 ^ 3: a 1 where the bits differ. & keeps only the columns where both are 1.' },
        { text: '3', why: 'That is 6 && 3, which gives its right side when the left counts as true. It never looks at bits.' },
      ],
    },
    {
      id: 'bitwise-operators-quiz-print',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `console.log(5 ^ 3)
console.log(5 << 3)
console.log(20 >> 2)
console.log(~0)
`,
      },
      answer: ['6', '40', '5', '-1'],
      why: '101 ^ 011 is 110, which is 6. Shifting left 3 places multiplies by 8: 40. Shifting right 2 places divides by 4: 5. ~0 flips 32 zeros into 32 ones, which is -1 in two\'s complement.',
    },
    {
      id: 'bitwise-operators-quiz-shift',
      type: 'blank',
      question: 'Fill in the operator so that this prints 56, which is 7 × 8.',
      code: {
        javascript: `const n = 7
console.log(n ___ 3)
`,
      },
      answers: ['<<'],
      prints: ['56'],
      why: 'Moving every bit 3 places to the left doubles the number three times: 7 × 2 × 2 × 2 = 56. 7 is 111 and 56 is 111000.',
    },
    {
      id: 'bitwise-operators-quiz-power',
      type: 'bug',
      question: 'This program should print 25, the area of a square with sides of 5. It prints 7. Which line is wrong?',
      code: {
        javascript: `const side = 5
const area = side ^ 2
console.log(area)
`,
      },
      line: 2,
      fixed: {
        javascript: `const side = 5
const area = side * side
console.log(area)
`,
      },
      fixedPrints: ['25'],
      why: 'In JavaScript `^` is XOR, not "to the power of". 5 ^ 2 is 101 ^ 010, which is 111, or 7. To square a number, multiply it by itself.',
    },
    {
      id: 'bitwise-operators-quiz-not',
      type: 'choice',
      question: 'What is ~7 in JavaScript?',
      options: [
        { text: '-8', correct: true, why: 'NOT flips all 32 bits, and in two\'s complement that is always -n - 1: -7 - 1 = -8.' },
        { text: '0', why: 'That flips only the three bits of 111. JavaScript flips all 32, so the 29 zeros in front become ones and the number is negative.' },
        { text: '-7', why: '~ is not a minus sign. Flipping every bit gives one less than -7.' },
        { text: '8', why: 'The leftmost bit becomes 1 when it is flipped, which makes the result negative.' },
      ],
    },
    {
      id: 'bitwise-operators-quiz-order',
      type: 'order',
      question: 'Put the steps of working out 12 & 10 by hand in order.',
      steps: [
        'Write 12 in binary: 1100.',
        'Write 10 in binary under it, bit under bit: 1010.',
        'In each column, write 1 only where both bits are 1: 1000.',
        'Read 1000 back as a number: 8.',
      ],
      why: 'The numbers must be in binary and lined up before the columns can be compared, and the result can only be read once every column is done.',
    },
  ],

  takeaways: [
    'Bitwise operators work on each column of bits on its own, with nothing carried.',
    '& gives 1 where both bits are 1, | where at least one is, and ^ where they differ.',
    '<< k multiplies by 2ᵏ and >> k divides by 2ᵏ, rounding down; >>> fills with 0s instead of the sign.',
    'JavaScript does these on 32-bit numbers in two\'s complement, so ~n is -n - 1 and ~5 is -6.',
    '& is not &&, and bitwise parts of a comparison need brackets.',
  ],

  related: [
    { lesson: 'binary-numbers', why: 'Reading and writing the bits these operators work on.' },
    { lesson: 'bit-tricks', why: 'Using these operators to test, set, clear and flip a single bit.' },
    { lesson: 'xor-patterns', why: 'What XOR’s rules make possible: pairs that cancel out.' },
    { lesson: 'conditions', why: 'The &&, || and ! that these operators are so easily confused with.' },
  ],
}
