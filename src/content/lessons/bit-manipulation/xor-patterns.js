// Lesson 4 of "Bit manipulation". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'xor-patterns',
  module: 'bit-manipulation',
  title: 'XOR patterns: the number left over',
  summary:
    'XOR makes pairs cancel: a ^ a is 0 and a ^ 0 is a, in any order, so XOR of a whole list leaves the one number without a partner, and the parity of a number’s 1s comes out the same way.',

  terms: [
    {
      term: 'parity',
      meaning: 'Whether a count is odd or even. The parity of a number’s bits is whether it has an odd or an even number of 1s; XOR of all its bits is 1 when the count is odd and 0 when it is even.',
    },
  ],

  intro: [
    'Here is a puzzle that is often asked in interviews. A list of numbers has every number twice, except one, which appears only once: 4, 1, 2, 1, 2. Which number is alone?',
    'You could count every number, or put the list in order and look for a number without a twin. This lesson shows a way that needs one pass and a single variable, built on one operator from the last two lessons: XOR. It also shows where that way gives a wrong answer without any warning, and how the same idea tells whether a number has an odd count of 1s.',
  ],

  why: [
    'Counting every number needs a Map with an entry for each different number, so the memory grows with the list. Putting the list in order first costs O(n log n) time. For a list of millions of numbers, both are much more work than the question seems to need.',
    'XOR does it in one pass with one number of memory, because of two simple rules about it. The same rules are why XOR is used to check data for errors and to rebuild lost data, as the end of the lesson shows. So it is worth knowing exactly what the rules promise and what they do not.',
  ],

  analogy: [
    'Picture a row of light switches, all off. Someone reads out a list of switch numbers, and every time a number is read, you flick that switch: off to on, or on to off.',
    'Flick a switch twice and it is back where it started, whatever happened in between. So when the list ends, a switch is on exactly when its number was read an odd number of times. If every number was read twice except one, exactly one light is on, and it tells you which number was alone. The order of the list makes no difference to which lights end up on.',
    'XOR does exactly this, one bit per switch: each 1 in a number flicks the switch for that bit.',
  ],

  beginner: [
    'Remember the rule of XOR from the bitwise operators lesson: in each column, the result is 1 when the two bits differ. Seen another way, XOR with a 1 flips a bit and XOR with a 0 leaves it alone. Two rules follow straight from that:',
    {
      type: 'list',
      items: [
        '`a ^ 0` is a: XOR with 0 flips nothing.',
        '`a ^ a` is 0: every 1 of a is flipped back by the same 1.',
        'The order does not matter: `a ^ b` is `b ^ a`, and in a longer chain you may XOR the numbers in any order and group them any way you like.',
      ],
    },
    'So in 4 ^ 1 ^ 2 ^ 1 ^ 2 you may move the numbers around to put the twins together: 4 ^ (1 ^ 1) ^ (2 ^ 2), which is 4 ^ 0 ^ 0, which is 4. The pairs cancel, and the number left over is the one without a partner.',
    'The code does not move anything. It just XORs each number into a running result, starting from 0, and the rules promise the same answer.',
    {
      type: 'table',
      caption: 'XOR of 4, 1, 2, 1, 2, one number at a time',
      head: ['Number', 'Result before', 'Result after', 'In binary'],
      rows: [
        ['4', '0', '4', '100'],
        ['1', '4', '5', '101'],
        ['2', '5', '7', '111'],
        ['1', '7', '6', '110'],
        ['2', '6', '4', '100'],
      ],
    },
    'Look at the middle of the run: after 4, 1 and 2 the result is 7, which is not any of them. Halfway through, the result can look like nonsense. Only at the end, once every twin has arrived, does it settle on the number left over.',
    {
      type: 'code',
      code: {
        javascript: `const numbers = [4, 1, 2, 1, 2]
let result = 0
for (const x of numbers) {
  result = result ^ x
}
console.log(result)
`,
      },
      caption: 'Prints 4.',
    },
    'The same flipping answers a second question. The **parity** of a count is whether it is odd or even, and the parity of a number’s bits is whether it has an odd or an even number of 1s. XOR all the bits together: each 1 flips the result, so it ends at 1 when there was an odd number of 1s and at 0 when there was an even number. 13 is 1101, three 1s, so 1 ^ 1 ^ 0 ^ 1 is 1: odd parity. 12 is 1100, two 1s, so its parity is even.',
    'Now the warning. The rules only promise that pairs cancel. If two numbers have no partner, as in 3, 5, 3, 6, the 3s cancel and the result is 5 ^ 6, which is 3. That is a number from the list, but it is not the answer, and nothing tells you so. The trick is only right when you know that exactly one number appears an odd number of times.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the switches',
      text: 'Each number in the list flicks the switches of its 1s. Twins flick the same switches twice, so they leave no trace. With 5 and 6 both alone, their switches mix together, and the lights show 3, a number nobody read out alone.',
    },
  ],

  technical: [
    'The rules, exactly: for any 32-bit whole numbers, x ^ 0 = x, x ^ x = 0, x ^ y = y ^ x, and (x ^ y) ^ z = x ^ (y ^ z). They hold because XOR works on each column on its own, and in one column it is "flip if the other bit is 1". Together they mean that the XOR of a list does not depend on the order, and that the XOR of a list equals the XOR of just the numbers that appear an odd number of times.',
    'So the result says one of three things, and it cannot tell you which. If exactly one number appears an odd number of times, the result is that number. If none does, it is 0. If two or more do, it is their XOR, which can be any number at all. A result of 0 is especially unclear: [0, 7, 7] gives 0 because 0 is alone, and [7, 7] gives 0 because nothing is.',
    'Look at it one column at a time and the result is the parity of each column: bit i of the result is 1 exactly when an odd number of the numbers have bit i set. In 4, 1, 2, 1, 2, the column worth 1 has two 1s, from the two 1s, so it ends at 0; the column worth 4 has a single 1, from the 4.',
    'It works on negative numbers too, because XOR works on all 32 bits of the two\'s complement form. It does not work on fractions, which bitwise operators cut to whole numbers, or on text.',
    'Compared with the other ways: a Map of counts takes O(n) time and O(n) memory; putting the list in order and comparing neighbours takes O(n log n) time; adding up twice the different numbers and taking away the total needs a Set and can make very large sums. XOR takes O(n) time and O(1) memory.',
    'The same cancelling finds a missing number. If a list holds every number from 0 to n except one, in any order, XOR together all of 0 to n and all of the list: each number that is there appears twice and cancels, and the missing one appears once.',
    'A last curiosity: XOR can swap two numbers without a third variable, with `a = a ^ b`, then `b = a ^ b`, then `a = a ^ b`. It is no faster than using a third variable, and it fails if a and b are the same place in an array, because x ^ x makes it 0. It is good for understanding XOR, not for real code.',
  ],

  figures: [
    {
      figure: 'pairs-cancel',
      caption:
        'The list 4, 1, 2, 1, 2. The two 1s cancel, 1 ^ 1 = 0, and so do the two 2s, 2 ^ 2 = 0, wherever they stand in the list. Only the 4 has no partner, so XOR of the whole list is 4.',
    },
  ],

  walkthrough: {
    intro: 'The single number found by XOR on the lesson’s list and on a list where it fails, then the parity of 13 and of 12.',
    code: {
      javascript: `function singleNumber(numbers) {
  let result = 0
  for (const x of numbers) {
    result = result ^ x
  }
  return result
}

function parity(n) {
  let odd = 0
  while (n !== 0) {
    odd = odd ^ (n & 1)
    n = n >> 1
  }
  return odd
}

console.log(singleNumber([4, 1, 2, 1, 2]))
console.log(singleNumber([3, 5, 3, 6]))
console.log(parity(13))
console.log(parity(12))
`,
    },
    steps: [
      { lines: [18], text: 'Call singleNumber on the lesson’s list, 4, 1, 2, 1, 2.' },
      { lines: [1, 2], text: 'result starts at 0, because XOR with 0 changes nothing.' },
      { lines: [3, 5], text: 'Each number is XORed in: result goes 4, 5, 7, 6, 4. The two 1s and the two 2s cancel.' },
      { lines: [6], text: 'Return 4, the number without a partner, and line 18 prints it.' },
      { lines: [19], text: 'The same function on 3, 5, 3, 6, where two numbers have no partner.' },
      { lines: [1, 6], text: 'The 3s cancel, and result ends at 5 ^ 6, which is 3. It returns 3: a number from the list, but not one without a partner. Line 19 prints it.' },
      { lines: [20], text: 'Now the parity of 13, which is 1101.' },
      { lines: [9, 10], text: 'odd starts at 0: no 1s seen yet, and 0 is even.' },
      { lines: [11, 14], text: 'n & 1 is the last bit of n, and XOR flips odd for each 1. Then n >> 1 drops that bit. The bits of 13 come out as 1, 0, 1, 1, so odd goes 1, 1, 0, 1.' },
      { lines: [15], text: 'n is 0, so return 1: 13 has an odd number of 1s. Line 20 prints it.' },
      { lines: [21], text: 'The parity of 12, which is 1100: two 1s flip odd to 1 and back to 0. Print 0.' },
    ],
    output: ['4', '3', '1', '0'],
  },

  complexity: {
    time: {
      summary: 'O(n) for a list of n numbers: one XOR for each, and each XOR is a single instruction. The parity of one 32-bit number takes at most 32 rounds, which is O(1).',
      best: 'There is no lucky list: every number must be XORed in, because skipping one could change the answer.',
      average: 'One XOR for each of the n numbers.',
      worst: 'One XOR for each of the n numbers, whatever they are.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The loop looks at each number exactly once and does one XOR with it.',
        'No number can be skipped: any one of them might be the one without a partner.',
      ],
    },
    space: {
      summary: 'O(1): a single variable, result, however long the list is.',
      growth: 'constant',
      why: [
        'Only the running result is kept. Twins cancel inside it, so nothing needs remembering about which numbers have been seen.',
        'A Map of counts would need an entry for each different number instead.',
      ],
    },
  },

  prosCons: {
    pros: [
      'One pass over the list and one variable, with no Map and no sorting.',
      'The order of the list makes no difference to the answer.',
      'It works for 0 and for negative numbers, since XOR works on all 32 bits.',
      'The same flipping gives the parity of the bits of a number.',
    ],
    cons: [
      'It is only right when exactly one number appears an odd number of times.',
      'When that is not true, it still gives a number, with no warning that it is wrong.',
      'A result of 0 cannot tell "0 has no partner" from "every number has a partner".',
      'It only works on whole numbers that fit in 32 bits, not on text or fractions.',
    ],
  },

  mistakes: [
    {
      title: 'Using it when more than one number is alone',
      text: 'XOR leaves the mix of every number without a partner. With 5 and 6 both alone, the result is 3, which looks like an answer. When you cannot be sure only one number is alone, count with a Map instead.',
      wrong: {
        javascript: `const numbers = [3, 5, 3, 6]
let result = 0
for (const x of numbers) {
  result = result ^ x
}
console.log(result)
`,
      },
      right: {
        javascript: `const numbers = [3, 5, 3, 6]
const counts = new Map()
for (const x of numbers) {
  if (counts.has(x)) {
    counts.set(x, counts.get(x) + 1)
  } else {
    counts.set(x, 1)
  }
}
const alone = []
for (const [x, count] of counts) {
  if (count % 2 === 1) {
    alone.push(x)
  }
}
console.log(alone.join(', '))
`,
      },
    },
    {
      title: 'Starting from the first number',
      text: 'Starting result at the first number and then XORing every number, the first one included, puts the first number in twice. It cancels itself, and the answer is lost. Start from 0, which changes nothing.',
      wrong: {
        javascript: `const numbers = [4, 1, 2, 1, 2]
let result = numbers[0]
for (const x of numbers) {
  result = result ^ x
}
console.log(result)
`,
      },
      right: {
        javascript: `const numbers = [4, 1, 2, 1, 2]
let result = 0
for (const x of numbers) {
  result = result ^ x
}
console.log(result)
`,
      },
    },
    {
      title: 'Reading 0 as "nothing found"',
      text: 'When you know exactly one number is alone, the result is that number, even if it is 0. Treating 0 as "no answer" is wrong for a list such as 0, 7, 7.',
      wrong: {
        javascript: `const numbers = [0, 7, 7]
let result = 0
for (const x of numbers) {
  result = result ^ x
}
if (result === 0) {
  console.log('no single number')
} else {
  console.log(result)
}
`,
      },
      right: {
        javascript: `const numbers = [0, 7, 7]
let result = 0
for (const x of numbers) {
  result = result ^ x
}
console.log(result)
`,
      },
    },
  ],

  applications: [
    {
      title: 'Parity bits',
      text: 'Serial connections between devices can add a parity bit to each character, chosen so that the count of 1s is even. If noise flips one bit on the way, the count becomes odd and the receiver knows something went wrong. Two flipped bits cancel, so they are not caught.',
    },
    {
      title: 'Rebuilding a lost disk',
      text: 'A RAID 5 array spreads data over several disks and stores, for each position, the XOR of the data blocks on the others. If one disk fails, XORing the blocks that are left gives back every block it held, because everything else cancels.',
    },
    {
      title: 'The one-time pad',
      text: 'XORing a message with a key of random bits hides it, and XORing with the same key again gives it back, since key ^ key is 0. With a truly random key as long as the message, used only once, this is the one-time pad.',
    },
  ],

  interview: [
    {
      id: 'xor-patterns-why',
      level: 'beginner',
      type: 'concept',
      question: 'Why does XOR of every number in a list find the one number without a partner? What happens if two numbers have none?',
      expects:
        'a ^ a is 0, a ^ 0 is a, and XOR can be done in any order. So the twins can be grouped and cancel, leaving the lone number. With two lone numbers the result is their XOR, which is usually neither of them and gives no warning.',
      approach: 'State the rules of XOR, then use them to rearrange the whole chain.',
      steps: [
        'XOR in any order and any grouping gives the same answer.',
        'Group every number with its twin: each pair is a ^ a, which is 0.',
        'What is left is the lone number XORed with 0s, which is the lone number.',
        'With two lone numbers x and y, the result is x ^ y, a mix of the two.',
      ],
      why: 'Every rule works column by column, and in each column XOR is "flip if 1": flipping twice undoes itself.',
      alternatives: ['Count each number in a Map and return the one seen once: O(n) time but O(n) memory.'],
      hints: ['What is 5 ^ 5?', 'Does 4 ^ 1 ^ 1 depend on the order?'],
      followUps: ['What if the lone number appears three times instead of once?', 'How could you find two lone numbers?'],
    },
    {
      id: 'xor-patterns-missing',
      level: 'intermediate',
      type: 'coding',
      question: 'A list holds every whole number from 0 to n except one, in any order, so it has n numbers. Write `missingNumber(numbers)` in O(n) time and O(1) memory.',
      expects:
        'XOR every number from 0 to n together with every number in the list. Each number that is present appears twice and cancels, so the missing one is left.',
      approach: 'Make the missing number the only one without a partner.',
      steps: [
        'n is the length of the list.',
        'Start result at n, then for each position i, XOR in both i and numbers[i].',
        'Positions 0 to n − 1 and the starting n cover every number from 0 to n once; the list covers all but one.',
        'Return result.',
      ],
      code: {
        javascript: `function missingNumber(numbers) {
  let result = numbers.length
  for (let i = 0; i < numbers.length; i++) {
    result = result ^ i ^ numbers[i]
  }
  return result
}

console.log(missingNumber([3, 0, 1]))
console.log(missingNumber([0, 1]))
console.log(missingNumber([1]))
`,
      },
      why: 'Every number from 0 to n is XORed in once as a position or as the start, and every number in the list once more, so all but the missing one appear twice.',
      complexity: { time: 'O(n): one pass.', space: 'O(1): one number.' },
      alternatives: ['Add 0 to n with the formula n(n + 1) / 2 and take away the sum of the list.'],
      hints: ['Which numbers would appear twice if you XORed 0 to n with the list?', 'The positions of the list are 0 to n − 1.'],
      run: {
        kind: 'function',
        functionName: 'missingNumber',
        starter: {
          javascript: `function missingNumber(numbers) {
  // Return the one number from 0 to numbers.length that is not in the list.
  return 0
}
`,
        },
        tests: [
          { args: [[3, 0, 1]], returns: 2 },
          { args: [[0, 1]], returns: 2 },
          { args: [[1]], returns: 0 },
          { args: [[0]], returns: 1 },
          { args: [[]], returns: 0 },
          { args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], returns: 8 },
        ],
      },
      followUps: ['Why might the sum method go wrong for very large lists?', 'What if two numbers were missing?'],
    },
    {
      id: 'xor-patterns-swap',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print, and why?',
      snippet: {
        javascript: `let a = 6
let b = 9
a = a ^ b
b = a ^ b
a = a ^ b
console.log(a + ' ' + b)
`,
      },
      expects:
        'It prints 9 6: the values have been swapped. After line 3, a holds 6 ^ 9. Line 4 makes b (6 ^ 9) ^ 9, which is 6. Line 5 makes a (6 ^ 9) ^ 6, which is 9.',
      approach: 'Write each variable as an XOR of the starting values, and let the pairs cancel.',
      steps: [
        'After line 3, a is 6 ^ 9 and b is 9.',
        'Line 4: b = (6 ^ 9) ^ 9. The 9s cancel, so b is 6.',
        'Line 5: a = (6 ^ 9) ^ 6. The 6s cancel, so a is 9.',
        'Print 9 6.',
      ],
      why: 'Each line XORs in a value that is already inside the other variable, so it cancels and leaves the value that was hidden there.',
      alternatives: ['A third variable does the same job more plainly, and just as fast.'],
      hints: ['Do not work out 6 ^ 9 as a number; keep it as 6 ^ 9.', 'What is 9 ^ 9?'],
      followUps: ['What goes wrong if a and b are the same place in an array?', 'Why is this rarely used in real code?'],
    },
  ],

  exercises: [
    {
      id: 'xor-patterns-find-single',
      title: 'The number left over',
      level: 'beginner',
      kind: 'function',
      functionName: 'findSingle',
      prompt: [
        'Every number in the list appears exactly twice, except one, which appears once. Write `findSingle(numbers)` that returns that one number.',
      ],
      examples: [
        { input: 'findSingle([4, 1, 2, 1, 2])', output: '4' },
        { input: 'findSingle([0, 5, 5])', output: '0' },
      ],
      constraints: ['1 to 9 whole numbers, each from 0 to 255.', 'Exactly one number appears once; every other appears exactly twice.'],
      starter: {
        javascript: `function findSingle(numbers) {
  let result = 0
  return result
}
`,
      },
      tests: [
        { args: [[4, 1, 2, 1, 2]], returns: 4 },
        { args: [[7]], returns: 7 },
        { args: [[0, 5, 5]], returns: 0 },
        { args: [[9, 3, 9]], returns: 3 },
        { args: [[255, 1, 255, 1, 128]], returns: 128 },
        { args: [[10, 20, 30, 20, 10]], returns: 30 },
      ],
      hints: [
        'Counting each number with a Map works. Can you do it with one variable?',
        'What is a ^ a? And a ^ 0?',
        'XOR every number into a result that starts at 0.',
      ],
      solutions: [
        {
          title: 'Count with a Map',
          code: {
            javascript: `function findSingle(numbers) {
  const counts = new Map()
  for (const x of numbers) {
    if (counts.has(x)) {
      counts.set(x, counts.get(x) + 1)
    } else {
      counts.set(x, 1)
    }
  }
  for (const [x, count] of counts) {
    if (count === 1) {
      return x
    }
  }
  return -1
}
`,
          },
          explanation:
            'Count how often each number appears, then return the one counted once. It is easy to trust and it would also work for lists the XOR trick cannot handle, but the Map holds an entry for each different number.',
          complexity: { time: 'O(n).', space: 'O(n): the Map.' },
        },
        {
          title: 'XOR them all',
          code: {
            javascript: `function findSingle(numbers) {
  let result = 0
  for (const x of numbers) {
    result = result ^ x
  }
  return result
}
`,
          },
          explanation:
            'Each pair cancels, because a ^ a is 0 and the order does not matter, and the number without a partner is left, because a ^ 0 is a. It works even when that number is 0.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'xor-patterns-parity-bit',
      title: 'Add a parity bit',
      level: 'intermediate',
      kind: 'function',
      functionName: 'addParityBit',
      prompt: [
        'Old serial connections sent each character as 7 bits plus an eighth bit, bit 7, worth 128, chosen so that the 8 bits together hold an even number of 1s.',
        'Write `addParityBit(n)` for a number n from 0 to 127. If n has an odd number of 1s, return n with bit 7 set; if it has an even number, return n as it is.',
      ],
      examples: [
        { input: 'addParityBit(1)', output: '129' },
        { input: 'addParityBit(3)', output: '3' },
      ],
      constraints: ['n is a whole number from 0 to 127, so bit 7 starts as 0.'],
      starter: {
        javascript: `function addParityBit(n) {
  return n | 128
}
`,
      },
      tests: [
        { args: [0], returns: 0 },
        { args: [1], returns: 129 },
        { args: [3], returns: 3 },
        { args: [7], returns: 135 },
        { args: [127], returns: 255 },
        { args: [96], returns: 96 },
      ],
      hints: [
        'First find the parity of n: is its count of 1s odd or even?',
        'XOR the bits together one at a time with n & 1 and n >> 1, or count them with n & (n − 1).',
        'If the parity is odd, set bit 7 with n | 128.',
      ],
      solutions: [
        {
          title: 'XOR the bits together',
          code: {
            javascript: `function addParityBit(n) {
  let odd = 0
  let rest = n
  while (rest !== 0) {
    odd = odd ^ (rest & 1)
    rest = rest >> 1
  }
  return n | (odd << 7)
}
`,
          },
          explanation:
            'Each 1 flips odd, so at the end odd is 1 when the count of 1s is odd. Shifting it 7 places left puts it on bit 7, and | adds it to n. With an even count, odd is 0 and n comes back unchanged.',
          complexity: { time: 'O(1): at most 7 rounds.', space: 'O(1).' },
        },
        {
          title: 'Count the 1s, then decide',
          code: {
            javascript: `function addParityBit(n) {
  let count = 0
  let rest = n
  while (rest !== 0) {
    rest = rest & (rest - 1)
    count++
  }
  if (count % 2 === 1) {
    return n | 128
  }
  return n
}
`,
          },
          explanation:
            'The trick from the bit tricks lesson removes one set bit per round, so count ends as the number of 1s. When it is odd, setting bit 7 adds one more 1 and makes it even.',
          complexity: { time: 'O(1): one round per set bit, at most 7.', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'single-number',
    input: { numbers: [4, 1, 2, 1, 2] },
    intro: 'The lesson’s list, 4, 1, 2, 1, 2, XORed into result one number at a time. Watch the 1s and the 2s flip the same bits back, and the 4 stay.',
  },

  experiment: {
    visualizer: 'single-number',
    intro: 'Change the list and predict result before each run. The numbers go up to 15, so every one fits in 4 bits and you can flip the bits in your head.',
    tasks: [
      'Choose the list with two numbers without a partner, 3, 5, 3, 6. Predict the result before running it. Is it one of the numbers without a partner?',
      'Make a list where every number has a partner, such as 7, 9, 9, 7. Predict the result after every step, then run it.',
      'Put one number in three times and another twice, such as 6, 6, 6, 2, 2. Predict the result, and say why one 6 is left.',
      'Put 4, 1, 2, 1, 2 in a different order. Predict whether the final result changes, and whether the values along the way do.',
    ],
  },

  quiz: [
    {
      id: 'xor-patterns-quiz-fails',
      type: 'choice',
      question: 'For which list does XOR of every number NOT give a number that appears an odd number of times?',
      options: [
        { text: '3, 5, 3, 6', correct: true, why: '5 and 6 both have no partner, so the result is 5 ^ 6, which is 3: a number that appears twice.' },
        { text: '0, 4, 4', why: 'The 4s cancel and 0 is left. 0 is the number without a partner, so the answer is right even though it is 0.' },
        { text: '7', why: 'A single number has nothing to cancel with: 0 ^ 7 is 7, which is right.' },
        { text: '2, 9, 2, 9, 9', why: 'The 2s cancel, and two of the three 9s cancel, leaving 9, which appears three times: an odd number.' },
      ],
    },
    {
      id: 'xor-patterns-quiz-run',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `let result = 0
for (const x of [6, 3, 6]) {
  result = result ^ x
  console.log(result)
}
`,
      },
      answer: ['6', '5', '3'],
      why: '0 ^ 6 is 6. 6 ^ 3 is 110 ^ 011, which is 101, or 5. 5 ^ 6 is 101 ^ 110, which is 011, or 3: the 6s have cancelled.',
    },
    {
      id: 'xor-patterns-quiz-start',
      type: 'blank',
      question: 'Fill in the starting value so that this prints 2, the number without a partner.',
      code: {
        javascript: `const numbers = [8, 2, 8]
let result = ___
for (const x of numbers) {
  result = result ^ x
}
console.log(result)
`,
      },
      answers: ['0'],
      prints: ['2'],
      why: 'XOR with 0 changes nothing, so starting from 0 adds nothing of its own. The 8s cancel and 2 is left.',
    },
    {
      id: 'xor-patterns-quiz-bug',
      type: 'bug',
      question: 'This program should print 1, the number without a partner. It prints 5. Which line is wrong?',
      code: {
        javascript: `const numbers = [5, 1, 5]
let result = 0
for (const x of numbers) {
  result = result | x
}
console.log(result)
`,
      },
      line: 4,
      fixed: {
        javascript: `const numbers = [5, 1, 5]
let result = 0
for (const x of numbers) {
  result = result ^ x
}
console.log(result)
`,
      },
      fixedPrints: ['1'],
      why: 'OR switches bits on but never off, so the second 5 cannot cancel the first: the result keeps every 1 it has ever seen, 101. XOR flips the same bits back.',
    },
    {
      id: 'xor-patterns-quiz-parity',
      type: 'choice',
      question: 'What is the parity of the bits of 14, which is 1110?',
      options: [
        { text: 'Odd: it has three 1s.', correct: true, why: 'Parity looks at the count of 1s: 1 ^ 1 ^ 1 ^ 0 is 1, which means odd.' },
        { text: 'Even: 14 is an even number.', why: 'That is whether the number itself is odd or even, which only its last bit decides. Parity of the bits counts all its 1s.' },
        { text: 'Even: it has four bits.', why: 'The 0 bit does not count: parity is about how many bits are 1.' },
        { text: 'Odd: its last bit is 0.', why: 'The last bit alone says whether 14 is odd, not how many 1s it has.' },
      ],
    },
    {
      id: 'xor-patterns-quiz-order',
      type: 'order',
      question: 'Put the steps of finding the number without a partner in order.',
      steps: [
        'Start result at 0.',
        'Take the first number and set result to result ^ number.',
        'Do the same with each following number in turn, until none are left.',
        'Return result: the pairs have cancelled, and the number without a partner is left.',
      ],
      why: 'result must start at 0 before anything is XORed into it, and it only holds the answer after every number has been used.',
    },
  ],

  takeaways: [
    'a ^ a is 0 and a ^ 0 is a, and XOR can be done in any order.',
    'So XOR of a whole list cancels every pair and leaves the numbers that appear an odd number of times.',
    'With exactly one such number, that is the answer, found in O(n) time and O(1) memory.',
    'With two or more, the result is their mix, and nothing warns you.',
    'Parity is whether a count is odd or even; XOR of the bits of a number gives the parity of its 1s.',
  ],

  related: [
    { lesson: 'bitwise-operators', why: 'Where XOR and its column rule were introduced.' },
    { lesson: 'bit-tricks', why: 'n & (n − 1), which counts the 1s whose parity this lesson finds.' },
    { lesson: 'hashing-patterns', why: 'Counting with a Map, the way to use when more than one number may be alone.' },
    { lesson: 'bitmasks-for-subsets', why: 'Numbers whose bits stand for the items of a subset.' },
  ],
}
