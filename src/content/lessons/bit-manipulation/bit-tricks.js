// Lesson 3 of "Bit manipulation". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'bit-tricks',
  module: 'bit-manipulation',
  title: 'Bit tricks: test, set, clear and flip',
  summary:
    'A mask with a single 1 picks out one bit: & tests it, | sets it, & ~ clears it and ^ flips it; and n & (n − 1) removes the rightmost 1, which counts the 1s and spots a power of two.',

  terms: [
    {
      term: 'set bit',
      meaning: 'A bit that is 1. 13, which is 1101, has three set bits. Setting a bit means making it 1.',
    },
    {
      term: 'power of two',
      meaning: 'A number made by multiplying 2 by itself some number of times, starting from 1: 1, 2, 4, 8, 16 and so on. In binary it is a single 1 followed by 0s.',
    },
  ],

  intro: [
    'The last lesson gave you the operators. This one puts them to work on one bit at a time: reading it, switching it on, switching it off and flipping it, without touching any other bit.',
    'It ends with a famous one-line trick, `n & (n - 1)`, which removes the rightmost 1 of a number. That small move answers two questions that come up again and again: how many bits of a number are 1, and is the number one of 1, 2, 4, 8, 16 and so on?',
  ],

  why: [
    'Programs often pack many yes-or-no answers into one number, one bit each: which mouse buttons are held down, which options are switched on, which permissions a file has. To use such a number you must read one bit, or change one bit, and leave all the others exactly as they were.',
    'Adding or taking away a place value only works if you already know whether that bit is 0 or 1: adding 4 to a number whose bit worth 4 is already 1 carries into the next bit and breaks it. The tricks in this lesson work whatever the bit is, in one or two operators.',
  ],

  analogy: [
    'Back to the row of light switches. This time you must change only switch 2 and not touch any other, even by accident.',
    'So you take a card the size of the panel and cut one hole in it, right over switch 2. With the card held in front of the panel, your finger can only reach that one switch. Through the hole you can look to see whether it is on, push it up, push it down, or flick it to the other side. Every other switch stays exactly as it was.',
    'The card is a number called a mask: a single 1 where the hole is, and 0s everywhere else.',
  ],

  beginner: [
    'Count the places from 0 at the right, as in the last two lessons: bit k is the bit worth 2ᵏ. A bit that is 1 is called a **set bit**, and a bit that is 0 is called clear. 13 is 1101, so its set bits are bits 0, 2 and 3.',
    'The card with one hole is `1 << k`: a single 1, moved k places to the left. For bit 2 that is `1 << 2`, which is 100 in binary, or 4. Call it mask. With it, each move is one operator:',
    {
      type: 'table',
      caption: 'The four moves on bit k, with mask = 1 << k',
      head: ['Move', 'Code', 'Why it works'],
      rows: [
        ['Test: is bit k 1?', '`(n & mask) !== 0`', 'mask is 0 everywhere else, so & keeps only bit k. The result is 0 exactly when bit k is 0.'],
        ['Set: make bit k 1', '`n | mask`', 'OR with 0 changes nothing, and OR with 1 always gives 1.'],
        ['Clear: make bit k 0', '`n & ~mask`', '`~mask` is 1 everywhere except bit k. & with 1 keeps a bit, and & with 0 makes it 0.'],
        ['Flip: change bit k', '`n ^ mask`', 'XOR with 0 changes nothing, and XOR with 1 turns 0 into 1 and 1 into 0.'],
      ],
    },
    'On 13, which is 1101: bit 2 is 1, so the test says true. Setting bit 4 adds a 1 worth 16: 11101, which is 29. Clearing bit 0 turns the last 1 into 0: 1100, which is 12. Flipping bit 1 turns its 0 into 1: 1111, which is 15.',
    {
      type: 'code',
      code: {
        javascript: `const n = 13
console.log((n & (1 << 2)) !== 0)
console.log(n | (1 << 4))
console.log(n & ~(1 << 0))
console.log(n ^ (1 << 1))
`,
      },
      caption: 'Prints true, then 29, then 12, then 15.',
    },
    'Now the famous trick. Take 12, which is 1100, and take 1 away: 11, which is 1011. Taking 1 away turned the rightmost 1 into a 0, and every 0 to its right into a 1. The bits further left did not change.',
    'Now AND the two. In the columns that changed, one number has a 1 and the other a 0, so AND gives 0. In the columns that did not change, both numbers have the same bit, so AND keeps it. 1100 & 1011 is 1000, which is 8: the rightmost 1 of 12 has gone, and nothing else has changed.',
    'Do it again and again, and each round removes one more 1 until nothing is left. Counting the rounds counts the set bits: 13 goes 1101, 1100, 1000, 0, so it has three.',
    'A **power of two** is a number you get by multiplying 2 by itself some number of times, starting from 1: 1, 2, 4, 8, 16, 32 and so on. Each of them is a single 1 followed by 0s in binary, because each is exactly one place value. So a number is a power of two exactly when it has one set bit, which means that removing its rightmost 1 leaves 0: `n > 0 && (n & (n - 1)) === 0`. 16 is 10000, and 16 & 15 is 10000 & 01111, which is 0. 12 is 1100, and 12 & 11 is 8, not 0.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the card',
      text: 'The mask is the card with one hole in it. & looks through the hole, | pushes the switch up, & ~ pushes it down, and ^ flicks it. n & (n − 1) is a different move: it finds the rightmost switch that is on and turns it off.',
    },
  ],

  technical: [
    '`1 << k` is a mask for any k from 0 to 31. Masks for bits 0 to 30 are positive. `1 << 31` is the sign bit, which makes the mask -2,147,483,648; the four moves still work on it, but a test written as `> 0` instead of `!== 0` would say false when the bit is on.',
    'The test gives either 0 or mask, never 1. Testing bit 2 of 13 gives 4, so comparing the result with 1 is a classic bug. When you want 0 or 1, shift the bit down instead: `(n >> k) & 1`.',
    'A mask may have several 1s. `(1 << 1) | (1 << 3)` is 1010, which is 10. Then `n | mask` sets both bits, `n & ~mask` clears both, `(n & mask) === mask` tests that both are set, and `(n & mask) !== 0` tests that at least one is.',
    'Setting or clearing a bit twice changes nothing more the second time, but flipping twice gives back the number you started with, because XOR with the same mask undoes itself.',
    'Why `n & (n - 1)` works, exactly. Any n above 0 is some bits x, then its rightmost 1, then some number of 0s: x10…0. Taking 1 away borrows through those 0s, giving x01…1. ANDing the two keeps x and gives 0 everywhere else: x00…0. For n = 0 there is no 1 to remove: 0 - 1 is -1, which is 32 ones, and 0 & -1 is 0. That is why the power-of-two test needs `n > 0`, or it would call 0 a power of two.',
    'Counting with `n & (n - 1)` takes one round for each set bit. Looking at every bit with a mask takes one round for each of the 32 bits, whatever they are. Both are a fixed amount of work for a 32-bit number, so both are O(1), but the first is quicker when few bits are set. Counting this way works on negative numbers too: -1 has 32 set bits and takes 32 rounds.',
    'One more use of a power of two. When size is a power of two, size − 1 is all 1s below its single 1: 8 − 1 is 0111. So for any n of 0 or more, `n & (size - 1)` keeps the bits worth less than size, which is exactly `n % size`. 13 & 7 is 5, and 13 % 8 is 5.',
  ],

  figures: [
    {
      figure: 'mask-tricks',
      caption:
        'The four moves on 13 with a mask for bit 2, the column worth 4. Only that column can change: & tests it (4, not 0, so it is on), | sets it (13 is unchanged, as it was already 1), & ~ clears it and ^ flips it (both give 9).',
    },
  ],

  walkthrough: {
    intro: 'Testing and clearing one bit of 13, then counting its set bits with n & (n − 1) and asking whether 13 and 16 are powers of two.',
    code: {
      javascript: `function countSetBits(n) {
  let count = 0
  while (n !== 0) {
    n = n & (n - 1)
    count++
  }
  return count
}

function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0
}

const n = 13
const mask = 1 << 2
console.log((n & mask) !== 0)
console.log(n & ~mask)
console.log(countSetBits(n))
console.log(isPowerOfTwo(n))
console.log(isPowerOfTwo(16))
`,
    },
    steps: [
      { lines: [14, 15], text: 'n is 13, which is 1101. mask is 1 << 2, which is 100: a single 1 at bit 2, worth 4.' },
      { lines: [16], text: 'Test bit 2: 1101 & 0100 is 0100, which is 4. That is not 0, so the bit is set. Print true.' },
      { lines: [17], text: 'Clear bit 2: ~mask is 1 everywhere except bit 2, so 1101 & ~mask is 1001. Print 9.' },
      { lines: [18], text: 'Count the set bits of 13.' },
      { lines: [1, 2], text: 'count starts at 0. This n is the function’s own copy, so changing it does not change the n outside.' },
      { lines: [3, 5], text: 'n is not 0. 13 & 12 is 1101 & 1100, which is 1100: the rightmost 1 has gone. n is 12 and count is 1.' },
      { lines: [3, 5], text: 'Again: 12 & 11 is 1100 & 1011, which is 1000, so n is 8 and count is 2. Then 8 & 7 is 0, and count is 3.' },
      { lines: [6, 7], text: 'n is 0, so the loop stops after one round for each set bit. Return 3, and line 18 prints it.' },
      { lines: [19], text: 'Ask whether 13 is a power of two.' },
      { lines: [10, 11], text: '13 > 0 is true, so && goes on: 13 & 12 is 12, not 0. 13 has more than one set bit. Print false.' },
      { lines: [20], text: 'Ask the same about 16, which is 10000.' },
      { lines: [10, 11], text: '16 > 0 is true, and 16 & 15 is 10000 & 01111, which is 0: 16 had a single set bit. Print true.' },
    ],
    output: ['true', '9', '3', 'false', 'true'],
  },

  complexity: {
    time: {
      summary: 'O(1) for JavaScript’s 32-bit numbers. Testing, setting, clearing, flipping and the power-of-two test are a fixed handful of operators; counting the set bits takes one round for each 1, at most 32.',
      best: 'The four moves and the power-of-two test always take the same few operators. Counting is quickest on a number with a single set bit: one round.',
      average: 'A few operators; counting takes one round for each set bit, at most 32.',
      worst: 'Counting takes 32 rounds when all 32 bits are set, as for -1. That is still a fixed number of rounds.',
      growth: { best: 'constant', average: 'constant', worst: 'constant' },
      why: [
        'Each move is one or two operators, and each operator is a single instruction on all 32 bits.',
        'The counting loop removes one set bit per round, and a 32-bit number has at most 32 of them.',
      ],
    },
    space: {
      summary: 'O(1): a mask and a result, or a count.',
      growth: 'constant',
      why: [
        'Each trick makes one or two numbers, whatever n is.',
        'The counting loop keeps only n and the count.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Each move reads or changes exactly one bit and leaves the other 31 alone.',
      'Each is one or two operators, whatever the number is.',
      'One number can hold 32 separate yes-or-no answers.',
      'n & (n − 1) counts the set bits in as many rounds as there are 1s, and spots a power of two in one step.',
    ],
    cons: [
      'Lines such as n & ~(1 << k) are hard to read without a comment.',
      'The test gives 0 or the mask, not 0 or 1, which trips up comparisons with 1.',
      'k must be from 0 to 31, and bit 31 is the sign bit, which makes masks negative.',
      'Only 32 bits fit in a number: more answers than that need several numbers.',
    ],
  },

  mistakes: [
    {
      title: 'Comparing the test with 1',
      text: 'n & mask keeps bit k where it is, so it is worth mask, not 1. Testing bit 2 of 12 gives 4, and 4 === 1 is false even though the bit is set. Compare with 0 instead.',
      wrong: {
        javascript: `const n = 12
const k = 2
if ((n & (1 << k)) === 1) {
  console.log('on')
} else {
  console.log('off')
}
`,
      },
      right: {
        javascript: `const n = 12
const k = 2
if ((n & (1 << k)) !== 0) {
  console.log('on')
} else {
  console.log('off')
}
`,
      },
    },
    {
      title: 'Clearing a bit with XOR',
      text: 'XOR flips a bit, so it only clears a bit that was 1. On a bit that was already 0, it sets it instead: 9 is 1001, and 9 ^ 2 is 1011, which is 11. To make sure a bit ends up 0, use & with ~mask.',
      wrong: {
        javascript: `let n = 9
n = n ^ (1 << 1)
console.log(n)
`,
      },
      right: {
        javascript: `let n = 9
n = n & ~(1 << 1)
console.log(n)
`,
      },
    },
    {
      title: 'Calling 0 a power of two',
      text: '0 has no set bit at all, so `0 & (0 - 1)` is 0 and the test without `n > 0` says true. A power of two has exactly one set bit.',
      wrong: {
        javascript: `function isPowerOfTwo(n) {
  return (n & (n - 1)) === 0
}
console.log(isPowerOfTwo(0))
`,
      },
      right: {
        javascript: `function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0
}
console.log(isPowerOfTwo(0))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Mouse buttons',
      text: 'In a browser, a mouse event has a number `buttons` whose bits say which buttons are held down: 1 for the main button, 2 for the second, 4 for the middle one. `(event.buttons & 2) !== 0` tests whether the second button is held.',
    },
    {
      title: 'Tables whose size is a power of two',
      text: 'Some hash tables keep their number of buckets a power of two, so that `hash & (size - 1)` can pick a bucket instead of the slower `%`. Java’s HashMap works this way.',
    },
    {
      title: 'Counting set bits',
      text: 'Counting the 1s of a number is common enough that many processors have a single instruction for it, such as POPCNT on x86 processors. Chess programs keep boards as 64-bit numbers, one bit per square, and use it to count pieces.',
    },
  ],

  interview: [
    {
      id: 'bit-tricks-power',
      level: 'beginner',
      type: 'concept',
      question: 'Explain why `n > 0 && (n & (n - 1)) === 0` tells you whether n is a power of two.',
      expects:
        'A power of two has exactly one set bit. Taking 1 away turns the rightmost 1 into 0 and the 0s after it into 1s, so n & (n − 1) removes the rightmost 1. With only one 1, nothing is left. 0 has no 1 at all, so it needs the n > 0 check.',
      approach: 'Start from what a power of two looks like in binary, then work out what subtracting 1 does to it.',
      steps: [
        'A power of two is a single 1 followed by 0s, such as 10000.',
        'n − 1 turns that 1 into 0 and the 0s after it into 1s: 01111.',
        'The two share no 1, so n & (n − 1) is 0. A number with two or more set bits keeps the others, so the result is not 0.',
        '0 also gives 0, but it is not a power of two, so n > 0 rules it out.',
      ],
      why: 'n & (n − 1) removes exactly the rightmost set bit, so the result is 0 exactly when n had at most one set bit.',
      alternatives: ['Halve n while it is even; it is a power of two when you reach 1. That takes up to 31 rounds instead of one step.'],
      hints: ['How many set bits does 16 have?', 'Write 16 and 15 in binary, one above the other.'],
      followUps: ['How would you count the set bits of n?', 'What does n & (size − 1) compute when size is a power of two?'],
    },
    {
      id: 'bit-tricks-count',
      level: 'intermediate',
      type: 'coding',
      question: 'Write `countSetBits(n)` for a whole number from 0 to 255, in as few rounds as possible.',
      expects:
        'Repeat n = n & (n − 1) until n is 0, counting the rounds. Each round removes one set bit, so the loop runs once per 1, not once per bit.',
      approach: 'The simple way checks every bit. The better way removes one set bit per round.',
      steps: [
        'Start a count at 0.',
        'While n is not 0, replace n with n & (n − 1) and add 1 to the count.',
        'Return the count.',
      ],
      code: {
        javascript: `function countSetBits(n) {
  let count = 0
  while (n !== 0) {
    n = n & (n - 1)
    count++
  }
  return count
}

console.log(countSetBits(13))
console.log(countSetBits(0))
console.log(countSetBits(255))
`,
      },
      why: 'n & (n − 1) clears the rightmost set bit and nothing else, so after as many rounds as there are set bits, n is 0.',
      complexity: { time: 'O(number of set bits), at most 8 here and 32 for any 32-bit number.', space: 'O(1).' },
      alternatives: ['Test every bit: add n & 1 to the count and shift n right by 1, eight times.'],
      hints: ['What does n & (n − 1) do to n?', 'How many times can you do it before n is 0?'],
      run: {
        kind: 'function',
        functionName: 'countSetBits',
        starter: {
          javascript: `function countSetBits(n) {
  // Return how many bits of n are 1.
  return 0
}
`,
        },
        tests: [
          { args: [13], returns: 3 },
          { args: [0], returns: 0 },
          { args: [255], returns: 8 },
          { args: [128], returns: 1 },
          { args: [1], returns: 1 },
          { args: [170], returns: 4 },
        ],
      },
      followUps: ['Does it work for negative numbers?', 'How would you tell whether the count is odd without finishing the count?'],
    },
    {
      id: 'bit-tricks-adding',
      level: 'intermediate',
      type: 'debugging',
      question: 'This function should set bit k of n. It works for some inputs and not for others. Find the bug and fix it.',
      snippet: {
        javascript: `function setBit(n, k) {
  return n + (1 << k)
}

console.log(setBit(13, 1))
console.log(setBit(13, 2))
`,
      },
      expects:
        'Adding the place value only works when the bit was 0. Bit 2 of 13 is already 1, so adding 4 carries into the next bit and gives 17 instead of 13. Use OR: n | (1 << k).',
      approach: 'Try both cases by hand: a bit that is 0 and a bit that is already 1.',
      steps: [
        '13 is 1101. Bit 1 is 0, so adding 2 gives 1111, 15, which is right.',
        'Bit 2 is already 1, so adding 4 carries: 1101 + 0100 is 10001, which is 17.',
        'OR never carries: 1101 | 0100 is 1101, which is 13, with bit 2 set.',
      ],
      code: {
        javascript: `function setBit(n, k) {
  return n | (1 << k)
}

console.log(setBit(13, 1))
console.log(setBit(13, 2))
`,
      },
      why: 'OR works on each column on its own, so it can never change another bit. Addition carries into the next column.',
      complexity: { time: 'O(1): one shift and one OR.', space: 'O(1).' },
      alternatives: ['Test the bit first and add the place value only when it is 0.'],
      hints: ['What is bit 2 of 13?', 'What does adding do that OR does not?'],
      followUps: ['How would you clear bit k instead?', 'Would n - (1 << k) clear a bit safely?'],
    },
  ],

  exercises: [
    {
      id: 'bit-tricks-change-bit',
      title: 'Set, clear or flip one bit',
      level: 'beginner',
      kind: 'function',
      functionName: 'changeBit',
      prompt: [
        'Write `changeBit(n, k, action)`, where action is the text `\'set\'`, `\'clear\'` or `\'flip\'`. Return n with bit k changed that way and every other bit left alone.',
        'Remember that the bit may already be the way you want it.',
      ],
      examples: [
        { input: "changeBit(13, 4, 'set')", output: '29' },
        { input: "changeBit(13, 0, 'clear')", output: '12' },
        { input: "changeBit(13, 1, 'flip')", output: '15' },
      ],
      constraints: ['n is a whole number from 0 to 255.', 'k is from 0 to 7.'],
      starter: {
        javascript: `function changeBit(n, k, action) {
  const mask = 1 << k
  return n
}
`,
      },
      tests: [
        { args: [13, 4, 'set'], returns: 29 },
        { args: [13, 2, 'set'], returns: 13 },
        { args: [13, 0, 'clear'], returns: 12 },
        { args: [13, 1, 'clear'], returns: 13 },
        { args: [13, 1, 'flip'], returns: 15 },
        { args: [255, 7, 'flip'], returns: 127 },
      ],
      hints: [
        'Each action is one operator with mask.',
        'Set uses |, flip uses ^.',
        'Clear uses & with ~mask, so that the bit becomes 0 whether it was 0 or 1.',
      ],
      solutions: [
        {
          title: 'One operator for each action',
          code: {
            javascript: `function changeBit(n, k, action) {
  const mask = 1 << k
  if (action === 'set') {
    return n | mask
  } else if (action === 'clear') {
    return n & ~mask
  } else {
    return n ^ mask
  }
}
`,
          },
          explanation:
            'The mask has a single 1 at bit k. OR with it makes that bit 1, AND with its opposite makes it 0, and XOR with it flips it. All three leave every other bit as it was, because OR and XOR with 0, and AND with 1, change nothing.',
          complexity: { time: 'O(1).', space: 'O(1).' },
        },
        {
          title: 'Test first, then add or take away',
          code: {
            javascript: `function changeBit(n, k, action) {
  const place = 1 << k
  const isSet = (n & place) !== 0
  if (action === 'set' && !isSet) {
    return n + place
  }
  if (action === 'clear' && isSet) {
    return n - place
  }
  if (action === 'flip') {
    if (isSet) {
      return n - place
    }
    return n + place
  }
  return n
}
`,
          },
          explanation:
            'Adding or taking away a place value is safe once you know the bit: adding only to a 0 bit never carries, and taking away only from a 1 bit never borrows. This version shows why the operators work, and it is longer for the same result.',
          complexity: { time: 'O(1).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'bit-tricks-power-of-two',
      title: 'Is it a power of two?',
      level: 'beginner',
      kind: 'function',
      functionName: 'isPowerOfTwo',
      prompt: [
        'Write `isPowerOfTwo(n)` that returns true when n is one of 1, 2, 4, 8, 16 and so on, and false otherwise.',
      ],
      examples: [
        { input: 'isPowerOfTwo(16)', output: 'true' },
        { input: 'isPowerOfTwo(12)', output: 'false' },
        { input: 'isPowerOfTwo(0)', output: 'false' },
      ],
      constraints: ['n is a whole number from 0 to 255.'],
      starter: {
        javascript: `function isPowerOfTwo(n) {
  return n % 2 === 0
}
`,
      },
      tests: [
        { args: [16], returns: true },
        { args: [12], returns: false },
        { args: [0], returns: false },
        { args: [1], returns: true },
        { args: [128], returns: true },
        { args: [255], returns: false },
      ],
      hints: [
        'Being even is not enough: 12 is even.',
        'Halve n while it is even. Where do you end up if n is a power of two?',
        'Or count on one set bit: n & (n − 1) removes it. Do not forget 0.',
      ],
      solutions: [
        {
          title: 'Halve while even',
          code: {
            javascript: `function isPowerOfTwo(n) {
  if (n === 0) {
    return false
  }
  while (n % 2 === 0) {
    n = n / 2
  }
  return n === 1
}
`,
          },
          explanation:
            'A power of two is 2 × 2 × ... × 2, so halving it again and again reaches exactly 1. Any other number reaches an odd number bigger than 1. 0 would halve for ever, since 0 is even and half of 0 is 0, so it is answered first.',
          complexity: { time: 'O(log n): one halving per bit.', space: 'O(1).' },
        },
        {
          title: 'One set bit',
          code: {
            javascript: `function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0
}
`,
          },
          explanation:
            'A power of two has exactly one set bit, and n & (n − 1) removes the rightmost one, so it leaves 0 exactly when there was only one. n > 0 rules out 0, which has none.',
          complexity: { time: 'O(1).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bit-tricks',
    input: { n: 13, k: 2, trick: 'test' },
    intro: 'The lesson’s example: testing bit 2 of 13. Watch the mask put a single 1 under bit 2, and & keep only that column of n.',
  },

  experiment: {
    visualizer: 'bit-tricks',
    intro: 'Choose n, a bit k and a trick. Before each run, write n in binary and predict the answer from its bits.',
    tasks: [
      'Keep n = 13 and test each k from 0 to 3. Predict true or false for each one from 1101 before you run it.',
      'Set bit 0 of 13, then clear bit 0 of 13. Predict both answers. Which one leaves 13 unchanged, and why?',
      'Choose "Is n a power of two?" with 64 and then with 96. Predict each answer, and say how many set bits each has.',
      'Count the 1s of 128, then of 127. Predict how many rounds of the loop each one takes.',
    ],
  },

  quiz: [
    {
      id: 'bit-tricks-quiz-set',
      type: 'choice',
      question: 'What does `13 | (1 << 1)` give?',
      options: [
        { text: '15', correct: true, why: '13 is 1101 and 1 << 1 is 0010. OR sets bit 1, which was 0: 1111, which is 15.' },
        { text: '13', why: 'That would be right if bit 1 were already set, but 13 is 1101 and its bit 1 is 0.' },
        { text: '14', why: 'That adds 1, as if 1 << 1 were 1. 1 << 1 is 2: the mask for bit 1 is worth 2.' },
        { text: '0', why: 'That is 13 & (1 << 1), the test, which finds bit 1 clear. | sets the bit.' },
      ],
    },
    {
      id: 'bit-tricks-quiz-rounds',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `let n = 44
let count = 0
while (n !== 0) {
  n = n & (n - 1)
  count++
  console.log(n)
}
console.log(count)
`,
      },
      answer: ['40', '32', '0', '3'],
      why: '44 is 101100. Each round removes the rightmost 1: 101000 is 40, 100000 is 32, and then 0. Three rounds, one for each set bit.',
    },
    {
      id: 'bit-tricks-quiz-clear',
      type: 'blank',
      question: 'Fill in the operator so that this clears bit 3 of 13 and prints 5.',
      code: {
        javascript: `const n = 13
console.log(n ___ ~(1 << 3))
`,
      },
      answers: ['&'],
      prints: ['5'],
      why: '~(1 << 3) is 1 everywhere except bit 3. & keeps every bit of 13 except bit 3: 1101 becomes 0101, which is 5.',
    },
    {
      id: 'bit-tricks-quiz-bug',
      type: 'bug',
      question: 'This program should clear bit 2 of 13 and print 9. Which line is wrong?',
      code: {
        javascript: `const n = 13
const k = 2
const cleared = n & (1 << k)
console.log(cleared)
`,
      },
      line: 3,
      fixed: {
        javascript: `const n = 13
const k = 2
const cleared = n & ~(1 << k)
console.log(cleared)
`,
      },
      fixedPrints: ['9'],
      why: 'n & mask keeps only bit k, so it prints 4: that is the test. To clear bit k, AND with ~mask, which keeps every bit except bit k.',
    },
    {
      id: 'bit-tricks-quiz-power',
      type: 'choice',
      question: 'Which of these numbers is a power of two?',
      options: [
        { text: '64', correct: true, why: '64 is 2 × 2 × 2 × 2 × 2 × 2, which is 1000000 in binary: a single set bit.' },
        { text: '0', why: '0 has no set bit at all. A power of two has exactly one, which is why the test needs n > 0.' },
        { text: '6', why: '6 is 110, with two set bits. It is 2 × 3, not 2 multiplied by itself.' },
        { text: '100', why: '100 is a power of ten. In binary it is 1100100, which has three set bits.' },
      ],
    },
    {
      id: 'bit-tricks-quiz-steps',
      type: 'order',
      question: 'Put the steps of working out 12 & (12 − 1) in order.',
      steps: [
        'Write 12 in binary: 1100.',
        'Take 1 away: 1011. The rightmost 1 became 0, and the 0s to its right became 1s.',
        'AND the two, column by column: 1100 & 1011 is 1000.',
        'Read the answer: 8, which is 12 without its rightmost 1.',
      ],
      why: 'You need both numbers in binary before you can AND them, and the answer can only be read at the end.',
    },
  ],

  takeaways: [
    'A mask for bit k is 1 << k: a single 1, like a card with one hole in it.',
    'Test with (n & mask) !== 0, set with n | mask, clear with n & ~mask, and flip with n ^ mask.',
    'A set bit is a bit that is 1. n & (n − 1) removes the rightmost one, so repeating it counts them.',
    'A power of two has exactly one set bit: n > 0 && (n & (n − 1)) === 0.',
    'All of these are O(1) on JavaScript’s 32-bit numbers.',
  ],

  related: [
    { lesson: 'bitwise-operators', why: 'The operators each trick is built from.' },
    { lesson: 'xor-patterns', why: 'What XOR’s flipping makes possible on whole lists of numbers.' },
    { lesson: 'bitmasks-for-subsets', why: 'Testing bit i of a number to decide whether item i is chosen.' },
    { lesson: 'fenwick-trees', why: 'A structure that moves from place to place by the rightmost 1 of a position.' },
  ],
}
