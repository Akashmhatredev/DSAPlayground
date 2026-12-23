// Lesson 1 of "Bit manipulation". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'binary-numbers',
  module: 'bit-manipulation',
  title: 'Binary numbers: a row of switches',
  summary:
    'A binary number is written with only the digits 0 and 1, each place worth twice the place on its right; you convert to binary by dividing by 2 and back by adding place values.',

  terms: [
    {
      term: 'binary number',
      meaning: 'A number written with only the two digits 0 and 1, where each place is worth twice the place on its right.',
    },
    {
      term: 'base 2',
      meaning: 'Counting in twos instead of tens: only two digits, 0 and 1, and each place worth 2 times the place on its right. Binary numbers are written in base 2.',
    },
    {
      term: 'place value',
      meaning: 'What a digit is worth because of where it stands. In binary the place values from the right are 1, 2, 4, 8, 16 and so on.',
    },
    {
      term: 'least significant bit',
      meaning: 'The rightmost bit of a binary number, worth 1. It is 1 for odd numbers and 0 for even ones.',
    },
    {
      term: 'most significant bit',
      meaning: 'The leftmost bit of a binary number, the one with the biggest place value.',
    },
  ],

  intro: [
    'You write numbers with ten digits, 0 to 9. In 352 the 3 means three hundreds, the 5 means five tens and the 2 means two ones. Where a digit stands decides what it is worth. You learned this so long ago that you never think about it.',
    'A computer has no ten digits. Deep down, everything it stores is a long row of tiny switches, and each switch is either off or on. This lesson shows how a row of offs and ons can be a number: how to read one, how to turn any whole number into one, and how JavaScript does both for you. The rest of this module works directly on those offs and ons.',
  ],

  why: [
    'Computer memory is built from billions of tiny electronic switches. A switch with two states, off or on, is easy to build, easy to read and hard to confuse. A switch with ten different levels would be much harder to keep apart reliably. So every number, letter, colour and picture a computer holds is stored as a pattern of offs and ons, which we write as 0s and 1s.',
    'Most of the time JavaScript hides this from you. But some limits only make sense once you can read those patterns: why a colour channel stops at 255, and why doubling and halving are so cheap for a computer. The lessons after this one use the 0s and 1s directly to make some problems much faster, and all of them start here.',
  ],

  analogy: [
    'Picture a row of four light switches on a wall. Above each switch is a small label: from the right, 1, 2, 4 and 8. Each label is twice the one on its right. Each switch is either off or on.',
    'To show a number, switch on the lights whose labels add up to it. For 13 you switch on 8, 4 and 1, because 8 + 4 + 1 = 13, and leave 2 off. Read the switches from left to right, writing 1 for on and 0 for off, and you get 1101. That is 13 in binary.',
    'Every number from 0 (all off) to 15 (all on) has exactly one way to set the four switches. Add a fifth switch with the label 16, and you can show every number up to 31: one extra switch doubles how many numbers the row can show.',
  ],

  beginner: [
    'In 352 each place is worth ten times the place on its right: ones, tens, hundreds. That is why ordinary numbers are called base 10.',
    'A **binary number** uses only two digits, 0 and 1. It is written in **base 2**: each place is worth 2 times the place on its right. From the right, the places are worth 1, 2, 4, 8, 16, 32, 64, 128, and so on, doubling each time. What a place is worth is its **place value**.',
    'A binary digit is called a **bit**. A number written with 8 bits has 8 places, from 128 on the left down to 1 on the right.',
    {
      type: 'table',
      caption: 'Reading 1101: add the place values where the bit is 1',
      head: ['Place value', '8', '4', '2', '1'],
      rows: [
        ['Bit', '1', '1', '0', '1'],
        ['Worth', '8', '4', '0', '1'],
      ],
    },
    'To read a binary number, add up the place values where the bit is 1. For 1101 that is 8 + 4 + 1 = 13. A 0 adds nothing; it only keeps the other bits in their places.',
    'The rightmost bit is the **least significant bit**: it is worth only 1, so changing it changes the number the least. It also tells you at a glance whether a number is odd: all the other place values are even, so the number is odd exactly when its least significant bit is 1. The leftmost bit is the **most significant bit**: it has the biggest place value, so it matters most.',
    'Now the other way: turning 13 into binary. Divide by 2 again and again, and write down each remainder, which is always 0 or 1.',
    {
      type: 'code',
      code: {
        javascript: `let n = 13
while (n > 0) {
  console.log(n + ' ÷ 2 = ' + Math.floor(n / 2) + ', remainder ' + (n % 2))
  n = Math.floor(n / 2)
}
`,
      },
      caption: 'Prints 13 ÷ 2 = 6, remainder 1, then 6 ÷ 2 = 3, remainder 0, then 3 ÷ 2 = 1, remainder 1, then 1 ÷ 2 = 0, remainder 1.',
    },
    'The remainders were 1, 0, 1, 1. They are the bits from the right to the left, so read them from the last one back to the first: 1101.',
    'Why does this work? The remainder after dividing by 2 says whether the number is odd, which is exactly the least significant bit. Dividing by 2 and dropping the remainder throws that bit away and moves every other bit one place to the right. So the next remainder is the next bit along. When the number reaches 0, every bit has been found.',
    'There is a second way, the way you would set the switches: start from the biggest place value that fits. 8 fits into 13, so that bit is 1 and 5 is left. 4 fits into 5: 1, and 1 is left. 2 does not fit: 0. 1 fits: 1. The bits are 1101 again.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the switches',
      text: 'Each bit is one light switch, and its place value is the label above it. Dividing by 2 asks the rightmost switch whether it is on, then slides the whole row one place to the right to ask the next one.',
    },
  ],

  technical: [
    'Exactly: number the places from 0 at the right. The bit at place i has the place value 2ⁱ, which is 1 for place 0, 2 for place 1, 4 for place 2, and so on. A binary number is worth the sum of the place values of its 1s. Counting from 0 is why the least significant bit is called bit 0.',
    'Every whole number from 0 up has exactly one binary form if you leave off 0s at the front, and 0 is written as the single digit 0. 0s at the front change nothing: 00001101 is still 13, just as 007 is still 7.',
    'With k bits you can write 2ᵏ different numbers, from 0 to 2ᵏ − 1. With 8 bits that is 256 numbers, from 0 to 255: all eight bits on is 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255, one less than the next place value, 256. With 16 bits it is 65,536 numbers, from 0 to 65,535. Each extra bit doubles the count.',
    'A whole number n from 1 up needs log₂ n, rounded down, plus 1 bits: the number of times you can halve it, rounding down, before it reaches 0. 13 needs 4 bits; 255 needs 8; 256 needs 9. So converting n by dividing by 2 takes O(log n) divisions: the work grows with the number of digits, not with n itself.',
    'JavaScript does both conversions for you. A number’s `toString(2)` method gives its binary digits as text, and `parseInt(text, 2)` reads a text of binary digits back into a number; the 2 says base 2. You can also write a binary number straight into code with `0b` in front: `0b1101` is 13. And `padStart(8, \'0\')`, a method of every string, adds 0s on the left until the text is 8 characters long, which lines numbers up bit under bit.',
    {
      type: 'code',
      code: {
        javascript: `const n = 13
console.log(n.toString(2))
console.log(n.toString(2).padStart(8, '0'))
console.log(parseInt('1101', 2))
console.log(0b1101)
console.log(parseInt('1101'))
`,
      },
      caption: 'Prints 1101, then 00001101, then 13, then 13, then 1101.',
    },
    'The last line is a trap: without the 2, `parseInt` reads the text in base 10, so it gives one thousand one hundred and one. `parseInt` also stops at the first character that is not a digit of the base: `parseInt(\'1021\', 2)` reads only 10 and gives 2.',
    '`toString(2)` on a negative number just puts a minus sign in front: -13 becomes -1101. That is how people write it, not how the computer keeps it; the next lesson shows how JavaScript keeps negative numbers when it works on their bits, 32 bits at a time.',
  ],

  figures: [
    {
      figure: 'switch-row',
      caption:
        '13 as a row of four light switches. The labels above them are the place values 8, 4, 2 and 1. The switches worth 8, 4 and 1 are on and the one worth 2 is off, so the bits read 1101, and 8 + 4 + 1 = 13.',
    },
  ],

  walkthrough: {
    intro: 'Both conversions written out by hand, run on 13: dividing by 2 to find the bits, then adding up place values to get the number back. The last lines ask JavaScript to do the same.',
    code: {
      javascript: `function toBinary(n) {
  if (n === 0) {
    return '0'
  }
  let digits = ''
  while (n > 0) {
    const digit = n % 2
    digits = String(digit) + digits
    n = Math.floor(n / 2)
  }
  return digits
}

function fromBinary(digits) {
  let total = 0
  let place = 1
  for (let i = digits.length - 1; i >= 0; i--) {
    if (digits[i] === '1') {
      total = total + place
    }
    place = place * 2
  }
  return total
}

const digits = toBinary(13)
console.log(digits)
console.log(fromBinary(digits))
const number = 13
console.log(number.toString(2))
console.log(parseInt('1101', 2))
`,
    },
    steps: [
      { lines: [26], text: 'The program calls toBinary(13) and keeps the text it returns in digits.' },
      { lines: [1, 4], text: 'n is 13, not 0, so the check is skipped. Only 0 needs line 3, because the loop never runs for it.' },
      { lines: [5], text: 'digits starts as empty text. The bits will be added one at a time.' },
      { lines: [6, 9], text: 'First round: 13 % 2 is 1, the least significant bit. String(digit) turns it into the text \'1\', which goes in front of digits. n becomes 6.' },
      { lines: [6, 9], text: 'The next rounds: 6 gives 0 and n becomes 3; 3 gives 1 and n becomes 1; 1 gives 1 and n becomes 0. digits is now \'1101\'.' },
      { lines: [10, 11], text: 'n is 0, so the loop stops. Each new bit went in front, so the text is in the right order: return \'1101\'.' },
      { lines: [27], text: 'Print the text that came back: 1101.' },
      { lines: [28], text: 'Now the other way: call fromBinary with the text \'1101\'.' },
      { lines: [14, 16], text: 'total starts at 0 and place at 1, the place value of the rightmost bit.' },
      { lines: [17, 21], text: 'Read the bits from the right, doubling place each time: \'1\' adds 1, \'0\' adds nothing, \'1\' adds 4, \'1\' adds 8. total is 13.' },
      { lines: [22, 23], text: 'Return 13, and line 28 prints it: the number we started from.' },
      { lines: [29, 30], text: 'JavaScript’s own way: toString(2) gives the bits of 13 as text. Print 1101.' },
      { lines: [31], text: 'parseInt with 2 reads \'1101\' as a binary number. Print 13.' },
    ],
    output: ['1101', '13', '1101', '13'],
  },

  complexity: {
    time: {
      summary: 'O(log n) for a number n: one division by 2 for each bit, and n has about log₂ n + 1 bits. The badge means logarithmic in the value of n, which is the same as one step for each digit.',
      best: 'There is no lucky number: every number with k bits takes exactly k divisions, whatever its bits are.',
      average: 'About log₂ n + 1 divisions, one for each bit of n.',
      worst: 'About log₂ n + 1 divisions. 255 takes 8 and 65,535 takes 16.',
      growth: { best: 'logarithmic', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'Each round of the loop finds one bit and halves n, rounding down.',
        'Halving again and again reaches 0 after as many rounds as n has bits: about log₂ n + 1 of them.',
        'Adding the place values back up looks at each bit once, so it takes the same number of steps.',
      ],
    },
    space: {
      summary: 'O(log n): the text of digits holds one character for each bit of n.',
      growth: 'logarithmic',
      why: [
        'Besides n, the loop keeps one digit and the text built so far.',
        'At its fullest the text has one character for each bit, about log₂ n + 1 of them.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Only two digits, which a switch that is off or on can store reliably.',
      'Reading a binary number is just adding up the place values where the bit is 1.',
      'Every whole number has exactly one binary form, so there is never any doubt about what a row of bits means.',
      'Doubling and halving are moves of every bit by one place, which a computer does very cheaply.',
    ],
    cons: [
      'Binary numbers are long: 255 needs eight digits instead of three.',
      'A long row of 0s and 1s is hard for people to read at a glance, and easy to copy wrongly.',
      'A fixed number of bits can only hold so many numbers: with 8 bits, nothing above 255 fits.',
      'The remainders come out from the right to the left, which is easy to get backwards.',
    ],
  },

  mistakes: [
    {
      title: 'Writing the remainders in the order they come',
      text: 'The first remainder is the least significant bit, so it belongs on the right, not on the left. Adding each new bit to the end of the text writes the number backwards: 13 comes out as 1011, which is 11.',
      wrong: {
        javascript: `let n = 13
let digits = ''
while (n > 0) {
  digits = digits + String(n % 2)
  n = Math.floor(n / 2)
}
console.log(digits)
`,
      },
      right: {
        javascript: `let n = 13
let digits = ''
while (n > 0) {
  digits = String(n % 2) + digits
  n = Math.floor(n / 2)
}
console.log(digits)
`,
      },
    },
    {
      title: 'Forgetting the 2 in parseInt',
      text: 'Without a base, `parseInt` reads text as an ordinary number in base 10, so `parseInt(\'1101\')` is one thousand one hundred and one, not 13. Always pass the 2 when the text is binary.',
      wrong: {
        javascript: `console.log(parseInt('1101') + 1)
`,
      },
      right: {
        javascript: `console.log(parseInt('1101', 2) + 1)
`,
      },
    },
    {
      title: 'Forgetting that 0 needs a digit',
      text: 'A loop that runs while n is above 0 never runs at all for 0, so it returns empty text. 0 in binary is the digit 0, so it needs its own check before the loop.',
      wrong: {
        javascript: `function toBinary(n) {
  let digits = ''
  while (n > 0) {
    digits = String(n % 2) + digits
    n = Math.floor(n / 2)
  }
  return digits
}
console.log('[' + toBinary(0) + ']')
`,
      },
      right: {
        javascript: `function toBinary(n) {
  if (n === 0) {
    return '0'
  }
  let digits = ''
  while (n > 0) {
    digits = String(n % 2) + digits
    n = Math.floor(n / 2)
  }
  return digits
}
console.log('[' + toBinary(0) + ']')
`,
      },
    },
  ],

  applications: [
    {
      title: 'Colours on a screen',
      text: 'A colour on a web page is often given as three numbers, for red, green and blue, each from 0 to 255, as in `rgb(255, 165, 0)`. Each number fits in exactly 8 bits, which is why 255 is the largest.',
    },
    {
      title: 'Internet addresses',
      text: 'An IPv4 address such as 192.168.1.20 is four numbers from 0 to 255 joined by dots. Each is 8 bits, so the whole address is 32 bits, and network settings are worked out on those bits.',
    },
    {
      title: 'Letters as numbers',
      text: 'Text is stored as numbers too. In the ASCII and Unicode tables the capital letter A is 65, which a computer keeps as the bits 1000001.',
    },
  ],

  interview: [
    {
      id: 'binary-numbers-convert',
      level: 'beginner',
      type: 'concept',
      question: 'Convert 37 to binary by hand, then check your answer.',
      expects:
        'Divide by 2 repeatedly and record the remainders: 1, 0, 1, 0, 0, 1. Read from the last to the first they give 100101. Check: 32 + 4 + 1 = 37.',
      approach: 'Each remainder after dividing by 2 is the next bit from the right. Keep dividing until the number is 0, then read the remainders backwards.',
      steps: [
        '37 ÷ 2 = 18, remainder 1. 18 ÷ 2 = 9, remainder 0. 9 ÷ 2 = 4, remainder 1.',
        '4 ÷ 2 = 2, remainder 0. 2 ÷ 2 = 1, remainder 0. 1 ÷ 2 = 0, remainder 1.',
        'Read the remainders from the last to the first: 100101.',
        'Check by adding the place values of the 1s: 32 + 4 + 1 = 37.',
      ],
      why: 'Each remainder is the lowest bit of what is left, and dividing by 2 moves every other bit one place right. So the remainders are the bits from right to left.',
      alternatives: ['Subtract the biggest place value that fits, as with the switches: 32, then 4, then 1. That also gives 100101.'],
      hints: ['What does the remainder after dividing by 2 tell you about a number?', 'The first remainder is the rightmost bit.'],
      followUps: ['How many bits does 37 need, and why?', 'How would you convert 100101 back?'],
    },
    {
      id: 'binary-numbers-range',
      level: 'beginner',
      type: 'concept',
      question: 'How many different numbers can 8 bits hold, and what is the largest? What about k bits?',
      expects:
        '8 bits hold 256 different numbers, 0 to 255. Each bit doubles the count, so k bits hold 2ᵏ numbers, from 0 to 2ᵏ − 1. The largest is all 1s, one less than the next place value.',
      approach: 'Count the settings of the switches: each bit has two choices, whatever the others are.',
      steps: [
        'One bit has 2 settings, 0 and 1.',
        'Each extra bit can be 0 or 1 for every setting of the others, which doubles the count: 2ᵏ for k bits.',
        'The settings run from all 0s, which is 0, to all 1s, which is 2ᵏ − 1: 255 for 8 bits.',
      ],
      why: 'Every whole number has exactly one binary form, so the number of values equals the number of settings.',
      alternatives: [],
      hints: ['How many settings does a row of 1 switch have? Of 2?', 'Add up 128 + 64 + ... + 1.'],
      followUps: ['Why do colour channels stop at 255?', 'How many bits would you need to count up to 1,000?'],
    },
    {
      id: 'binary-numbers-length',
      level: 'intermediate',
      type: 'coding',
      question: 'Write a function `bitLength(n)` that returns how many bits a whole number n of 0 or more needs, without using toString. 0 needs 1 bit.',
      expects:
        'Halve n, rounding down, until it reaches 0, counting the rounds; treat 0 as 1 bit. The answer is log₂ n rounded down, plus 1, for n of 1 or more, found in O(log n) steps.',
      approach: 'Each halving removes one bit from the right, so the number of halvings to reach 0 is the number of bits.',
      steps: [
        'If n is 0, return 1.',
        'While n is above 0, halve it with Math.floor(n / 2) and add 1 to a count.',
        'Return the count.',
      ],
      code: {
        javascript: `function bitLength(n) {
  if (n === 0) {
    return 1
  }
  let count = 0
  while (n > 0) {
    n = Math.floor(n / 2)
    count++
  }
  return count
}

console.log(bitLength(13))
console.log(bitLength(255))
console.log(bitLength(256))
`,
      },
      why: 'Dividing by 2 and dropping the remainder throws away the least significant bit. When nothing is left, every bit has been thrown away once, so the count is the number of bits.',
      complexity: { time: 'O(log n): one round for each bit.', space: 'O(1): a count.' },
      alternatives: ['Double a place value from 1 until it is bigger than n, counting the doublings.', '`n.toString(2).length` gives the same answer in one line.'],
      hints: ['What does Math.floor(n / 2) do to the bits of n?', 'Count how many halvings it takes to reach 0.'],
      run: {
        kind: 'function',
        functionName: 'bitLength',
        starter: {
          javascript: `function bitLength(n) {
  // Return how many bits n needs; 0 needs 1 bit.
  return 0
}
`,
        },
        tests: [
          { args: [13], returns: 4 },
          { args: [255], returns: 8 },
          { args: [256], returns: 9 },
          { args: [0], returns: 1 },
          { args: [1], returns: 1 },
          { args: [2], returns: 2 },
        ],
      },
      followUps: ['Can you work it out with a logarithm instead of a loop?', 'Which numbers need exactly 8 bits?'],
    },
  ],

  exercises: [
    {
      id: 'binary-numbers-to-binary',
      title: 'Write a number in binary',
      level: 'beginner',
      kind: 'function',
      functionName: 'toBinary',
      prompt: [
        'Write a function `toBinary(n)` that returns the binary digits of a whole number n as text, without using `toString`.',
        'There should be no 0s at the front, except that 0 itself is the text `\'0\'`.',
      ],
      examples: [
        { input: 'toBinary(13)', output: "'1101'" },
        { input: 'toBinary(0)', output: "'0'" },
        { input: 'toBinary(128)', output: "'10000000'" },
      ],
      constraints: ['n is a whole number from 0 to 255.', 'Do not use toString.'],
      starter: {
        javascript: `function toBinary(n) {
  let digits = ''
  return digits
}
`,
      },
      tests: [
        { args: [13], returns: '1101' },
        { args: [0], returns: '0' },
        { args: [1], returns: '1' },
        { args: [2], returns: '10' },
        { args: [128], returns: '10000000' },
        { args: [255], returns: '11111111' },
      ],
      hints: [
        'n % 2 is the rightmost bit of n.',
        'Math.floor(n / 2) drops that bit, so the next remainder is the next bit.',
        'Put each new bit in front of the text, and handle 0 before the loop.',
      ],
      solutions: [
        {
          title: 'Divide by 2 and keep the remainders',
          code: {
            javascript: `function toBinary(n) {
  if (n === 0) {
    return '0'
  }
  let digits = ''
  while (n > 0) {
    digits = String(n % 2) + digits
    n = Math.floor(n / 2)
  }
  return digits
}
`,
          },
          explanation:
            'Each remainder is the next bit from the right, so it goes in front of the bits found so far. The loop ends when n reaches 0, after one round for each bit. 0 has no rounds at all, so it is answered before the loop.',
          complexity: { time: 'O(log n): one round for each bit.', space: 'O(log n): the text.' },
        },
        {
          title: 'The biggest place value first',
          code: {
            javascript: `function toBinary(n) {
  let place = 1
  while (place * 2 <= n) {
    place = place * 2
  }
  let digits = ''
  while (place >= 1) {
    if (n >= place) {
      digits = digits + '1'
      n = n - place
    } else {
      digits = digits + '0'
    }
    place = Math.floor(place / 2)
  }
  return digits
}
`,
          },
          explanation:
            'The switch method. Find the biggest place value that fits into n, then go down the place values: if one fits into what is left, its bit is 1 and it is taken away; otherwise its bit is 0. The bits come out from left to right. For 0 the only place is 1, which does not fit, so the answer is \'0\' without a special check.',
          complexity: { time: 'O(log n): two passes over the place values.', space: 'O(log n): the text.' },
        },
      ],
    },
    {
      id: 'binary-numbers-from-binary',
      title: 'Read a binary number',
      level: 'beginner',
      kind: 'function',
      functionName: 'fromBinary',
      prompt: [
        'Write a function `fromBinary(text)` that takes a text of binary digits, such as `\'1101\'`, and returns the number it stands for, without using `parseInt`.',
        'The text may start with 0s, which change nothing.',
      ],
      examples: [
        { input: "fromBinary('1101')", output: '13' },
        { input: "fromBinary('00001101')", output: '13' },
        { input: "fromBinary('0')", output: '0' },
      ],
      constraints: ['text holds 1 to 9 characters, each \'0\' or \'1\'.', 'Do not use parseInt or Number.'],
      starter: {
        javascript: `function fromBinary(text) {
  let total = 0
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '1') {
      total = total + 1
    }
  }
  return total
}
`,
      },
      tests: [
        { args: ['1101'], returns: 13 },
        { args: ['0'], returns: 0 },
        { args: ['1'], returns: 1 },
        { args: ['00001101'], returns: 13 },
        { args: ['11111111'], returns: 255 },
        { args: ['100000000'], returns: 256 },
      ],
      hints: [
        'The starter counts the 1s, but a 1 is worth its place value, not 1.',
        'The rightmost character is worth 1, the next 2, then 4: double the place value as you move left.',
        'Or go from the left: for each bit, double the total so far and add the bit.',
      ],
      solutions: [
        {
          title: 'Add place values from the right',
          code: {
            javascript: `function fromBinary(text) {
  let total = 0
  let place = 1
  for (let i = text.length - 1; i >= 0; i--) {
    if (text[i] === '1') {
      total = total + place
    }
    place = place * 2
  }
  return total
}
`,
          },
          explanation:
            'Start at the rightmost character, whose place value is 1, and double the place value at each step to the left. Every 1 adds its place value; every 0 adds nothing, so 0s at the front change nothing.',
          complexity: { time: 'O(k) for k characters.', space: 'O(1).' },
        },
        {
          title: 'Double and add from the left',
          code: {
            javascript: `function fromBinary(text) {
  let total = 0
  for (let i = 0; i < text.length; i++) {
    total = total * 2
    if (text[i] === '1') {
      total = total + 1
    }
  }
  return total
}
`,
          },
          explanation:
            'Reading from the left, each new bit moves every bit already read one place to the left, which doubles what they are worth. So double the total, then add the new bit. For 1101: 1, then 2 + 1 = 3, then 6, then 12 + 1 = 13. No place values are needed.',
          complexity: { time: 'O(k) for k characters.', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'binary-convert',
    input: { n: 13 },
    intro: 'The lesson’s example: 13 divided by 2 again and again. Watch each remainder fill the next bit from the right, then watch the place values of the 1s add back up to 13.',
  },

  experiment: {
    visualizer: 'binary-convert',
    intro: 'Choose a whole number from 0 to 255 and run both conversions. Before each run, say how many bits the number needs and what its least significant bit will be.',
    tasks: [
      'Try 255. Predict how many divisions it takes and what every bit will be, then run it.',
      'Try 128 and then 127. Predict which one needs more bits, and how many each needs, before you run them.',
      'Pick one odd number and one even number. Predict the first remainder of each, then check it in the first division.',
      'Try 0. Predict what the code does differently, and why a loop that runs while n > 0 needs help here.',
    ],
  },

  quiz: [
    {
      id: 'binary-numbers-quiz-read',
      type: 'choice',
      question: 'What number is the binary number 10110?',
      options: [
        { text: '22', correct: true, why: 'The 1s are at the places worth 16, 4 and 2, and 16 + 4 + 2 = 22.' },
        { text: '13', why: 'That is 01101, the bits read from the wrong end. The rightmost bit is worth 1, not the leftmost.' },
        { text: '10110', why: 'That reads the digits as an ordinary base 10 number. In binary each place is worth twice the one on its right, not ten times.' },
        { text: '11', why: 'That is 1011, which leaves off the last 0. A 0 on the right still holds a place: it doubles everything to its left.' },
      ],
    },
    {
      id: 'binary-numbers-quiz-print',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const n = 6
console.log(n.toString(2))
console.log(parseInt('110', 2) + 1)
console.log(parseInt('110'))
`,
      },
      answer: ['110', '7', '110'],
      why: '6 is 4 + 2, so its bits are 110. parseInt with 2 reads 110 as binary, which is 6, and adds 1 to make 7. Without the 2, parseInt reads 110 in base 10: one hundred and ten.',
    },
    {
      id: 'binary-numbers-quiz-place',
      type: 'blank',
      question: 'This function adds up the place values of the 1s. Fill in the gap so that it prints 13.',
      code: {
        javascript: `const digits = '1101'
let total = 0
let place = 1
for (let i = digits.length - 1; i >= 0; i--) {
  if (digits[i] === '1') {
    total = total + place
  }
  place = ___
}
console.log(total)
`,
      },
      answers: ['place * 2', 'place*2', '2 * place', 'place + place'],
      prints: ['13'],
      why: 'Moving one place to the left doubles the place value: 1, 2, 4, 8. So place must be doubled after each bit.',
    },
    {
      id: 'binary-numbers-quiz-bug',
      type: 'bug',
      question: 'This program should print 1101, the binary digits of 13. It prints something else. Which line is wrong?',
      code: {
        javascript: `let n = 13
let digits = ''
while (n > 1) {
  digits = String(n % 2) + digits
  n = Math.floor(n / 2)
}
console.log(digits)
`,
      },
      line: 3,
      fixed: {
        javascript: `let n = 13
let digits = ''
while (n > 0) {
  digits = String(n % 2) + digits
  n = Math.floor(n / 2)
}
console.log(digits)
`,
      },
      fixedPrints: ['1101'],
      why: 'When n reaches 1 the loop stops, but 1 ÷ 2 still has a remainder of 1: the most significant bit. With `n > 1` it is lost, and 101 is printed. The loop must run until n is 0.',
    },
    {
      id: 'binary-numbers-quiz-count',
      type: 'choice',
      question: 'How many different numbers can 8 bits hold?',
      options: [
        { text: '256', correct: true, why: 'Each bit doubles the count: 2 × 2 × 2 × 2 × 2 × 2 × 2 × 2 = 256 settings, the numbers 0 to 255.' },
        { text: '255', why: '255 is the largest, but 0 is a number too, so there are 256 of them.' },
        { text: '16', why: 'That is 2 × 8. Each bit doubles the count, it does not add 2.' },
        { text: '8', why: 'That is how many bits there are, not how many numbers they can make together.' },
      ],
    },
    {
      id: 'binary-numbers-quiz-steps',
      type: 'order',
      question: 'Put the steps of converting 6 to binary in order.',
      steps: [
        '6 ÷ 2 = 3, remainder 0.',
        '3 ÷ 2 = 1, remainder 1.',
        '1 ÷ 2 = 0, remainder 1.',
        'Read the remainders from the last to the first: 110.',
      ],
      why: 'Each division works on the result of the one before, and the remainders are the bits from the right, so they are read last first. 110 is 4 + 2 = 6.',
    },
  ],

  takeaways: [
    'A binary number uses only 0 and 1, and each place is worth twice the place on its right: 1, 2, 4, 8 and so on.',
    'A binary digit is a bit. The rightmost is the least significant bit, which says whether the number is odd; the leftmost is the most significant bit.',
    'To convert to binary, divide by 2 again and again and read the remainders from the last to the first. To convert back, add the place values of the 1s.',
    'k bits hold 2ᵏ different numbers, from 0 to 2ᵏ − 1: 8 bits hold 0 to 255.',
    'In JavaScript, `n.toString(2)` gives the bits as text and `parseInt(text, 2)` reads them back.',
  ],

  related: [
    { lesson: 'bitwise-operators', why: 'Operators that work on the bits of numbers directly, column by column.' },
    { lesson: 'common-growth-rates', why: 'The panel of light switches and why each extra one doubles the number of settings.' },
    { lesson: 'recursion-vs-loops', why: 'Working out a large power by reading the exponent’s binary digits one at a time.' },
    { lesson: 'binary-search', why: 'Halving again and again, the same count of steps as the number of bits.' },
  ],
}
