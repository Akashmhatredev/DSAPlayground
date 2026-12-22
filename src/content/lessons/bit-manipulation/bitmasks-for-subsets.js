// Lesson 5 of "Bit manipulation". The format is described in src/content/schema.js
// and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'bitmasks-for-subsets',
  module: 'bit-manipulation',
  title: 'Bitmasks: every subset as a number',
  summary:
    'A bitmask is a number whose bits say which items are chosen, so counting from 0 to 2ⁿ − 1 lists every subset of n items, with plain loops instead of recursion.',

  terms: [
    {
      term: 'bitmask',
      meaning: 'A number used for its bits rather than its value: bit i is 1 when item i is chosen and 0 when it is not, so one number stands for one subset.',
    },
  ],

  intro: [
    'In the subsets lesson, backtracking listed every subset of a list by asking, item by item, "take it or leave it?", with a function that calls itself and an undo step. This lesson lists the same power set with no recursion at all, by counting.',
    'The idea joins two things you already know. A subset is a yes or a no for each item. A binary number is a 1 or a 0 for each bit. Give each item its own bit, and every subset becomes a number, and every number up to a limit becomes a subset.',
  ],

  why: [
    'A subset kept as an array takes room for every item in it, and comparing two subsets, or looking one up, means going through them item by item. A subset kept as one number takes the room of one number. Two subsets can be compared with `===`, a subset can be a key in a Map or a position in an array, and combining two subsets is a single operator.',
    'Listing every subset also becomes simpler: one loop counts through the numbers, and an inner loop reads the bits. There is no function that calls itself, nothing to undo, and every subset can be reached directly by its number. That is why this is the usual way to try every subset when there are only a few items.',
  ],

  analogy: [
    'Back to the row of light switches, with one switch for each item: switch on means "take this item", switch off means "leave it". Every way of setting the switches is one subset. All off is the empty subset, and all on is the whole list.',
    'Read the switches as a binary number and each setting gets its own number. Now count: 0, 1, 2, 3, and so on. Each time you count up by one, the switches move to a new setting, the way the digits of a car’s mileage counter roll over. By the time you reach the number with every switch on, you have passed through every setting exactly once.',
    'With three switches that is 8 settings, so 8 subsets. Each extra switch doubles the count.',
  ],

  beginner: [
    'Number the items from 0, and give item i the bit at place i, worth 1 << i. With the items a, b and c, item a goes with bit 0 (worth 1), b with bit 1 (worth 2) and c with bit 2 (worth 4). A number used this way, for its bits rather than its value, is a **bitmask**: its set bits say which items are in.',
    'Take 5. In binary it is 101: bits 0 and 2 are set, so the subset is a and c. The empty subset is 0, and the whole list is 111, which is 7.',
    {
      type: 'table',
      caption: 'Every bitmask for the items a, b and c',
      head: ['Mask', 'Bits (c b a)', 'Subset'],
      rows: [
        ['0', '000', '{}'],
        ['1', '001', '{a}'],
        ['2', '010', '{b}'],
        ['3', '011', '{a, b}'],
        ['4', '100', '{c}'],
        ['5', '101', '{a, c}'],
        ['6', '110', '{b, c}'],
        ['7', '111', '{a, b, c}'],
      ],
    },
    'Every number from 0 to 7 is exactly one subset, and every subset is exactly one of those numbers. With n items the numbers run from 0 to 2ⁿ − 1, and 2ⁿ is `1 << n`, so this loop visits the whole power set: `for (let mask = 0; mask < (1 << n); mask++)`.',
    'To turn one bitmask back into its items, test each bit with the trick from the bit tricks lesson: item i is in when `(mask & (1 << i)) !== 0`.',
    {
      type: 'code',
      code: {
        javascript: `const items = ['a', 'b', 'c']
const mask = 5
const subset = []
for (let i = 0; i < items.length; i++) {
  if ((mask & (1 << i)) !== 0) {
    subset.push(items[i])
  }
}
console.log(subset.join(', '))
`,
      },
      caption: 'Prints a, c.',
    },
    'Put that inside the counting loop, and every subset is printed, each once:',
    {
      type: 'code',
      code: {
        javascript: `const items = ['a', 'b', 'c']
const n = items.length
for (let mask = 0; mask < (1 << n); mask++) {
  const subset = []
  for (let i = 0; i < n; i++) {
    if ((mask & (1 << i)) !== 0) {
      subset.push(items[i])
    }
  }
  console.log(mask + ': {' + subset.join(', ') + '}')
}
`,
      },
      caption: 'Prints 0: {}, then 1: {a}, then 2: {b}, then 3: {a, b}, then 4: {c}, then 5: {a, c}, then 6: {b, c}, then 7: {a, b, c}.',
    },
    'Compare this with backtracking. Both find the same 2ⁿ subsets. Backtracking goes item by item down a tree of choices, with recursion and an undo after each take. Counting needs two plain loops, and every subset is just a number you can keep. The order differs: backtracking, taking before leaving, starts with the whole list, while counting starts with the empty subset.',
    'Backtracking has one real advantage. When a rule says some choices are hopeless, such as a total already over a target, it can give up on a whole branch of the tree at once. Counting has no branches, so it always visits all 2ⁿ masks.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the switches',
      text: 'Each bitmask is one setting of the switches, with a switch for each item. Counting up from 0 rolls the switches through every setting, so every subset turns up exactly once.',
    },
  ],

  technical: [
    'With n items, `1 << n` is 2ⁿ and the masks are 0 to 2ⁿ − 1. Mask 0 is the empty subset. `(1 << n) - 1` has the n lowest bits all 1, and it is the whole list.',
    'Working on one subset: item i is in when `(mask & (1 << i)) !== 0`; `mask | (1 << i)` adds it; `mask & ~(1 << i)` takes it out; and the number of items in the subset is the number of set bits, which `n & (n - 1)` counts.',
    'Working on two subsets a and b, each in one operator: the items in both are `a & b`; the items in either are `a | b`; the items in a but not in b are `a & ~b`; a is inside b when `(a & b) === a`; and the items not in a are `a ^ ((1 << n) - 1)`, which flips each of the n bits.',
    'A bitmask stands for positions, not values. If the list holds the same value twice, as in a, a, two different masks give {a}, just as backtracking would give it twice.',
    'The limit is the 32 bits that JavaScript’s bitwise operators use. `1 << 31` is negative, and a shift by 32 or more wraps round: `1 << 40` is `1 << 8`, which is 256. So the loop only works for n up to 30. In practice the count is the real limit long before that: 2²⁰ is 1,048,576 masks, and 2³⁰ is over a thousand million.',
    'Visiting every mask and testing each of its n bits is O(n × 2ⁿ) time, the same as backtracking. The memory is one subset being built, at most n items, because each mask is a single number that the loop works out as it goes.',
    'A last strength: since every subset is a number from 0 to 2ⁿ − 1, you can make an array with one place for each subset and keep a result for each, found again later by its mask.',
  ],

  figures: [
    {
      figure: 'mask-subsets',
      caption:
        'Every subset of a, b and c, one for each mask from 0 to 7. The bits are written c, b, a, so item a goes with the rightmost bit, worth 1. Mask 5 is 101, which takes a and c.',
    },
  ],

  walkthrough: {
    intro: 'Trying every subset of four prices to find the ones that add up to exactly 7. Each mask from 0 to 15 is one choice of prices.',
    code: {
      javascript: `const prices = [2, 3, 4, 5]
const target = 7
const n = prices.length
let found = 0
for (let mask = 0; mask < (1 << n); mask++) {
  let total = 0
  const chosen = []
  for (let i = 0; i < n; i++) {
    if ((mask & (1 << i)) !== 0) {
      total = total + prices[i]
      chosen.push(prices[i])
    }
  }
  if (total === target) {
    console.log(mask + ': ' + chosen.join(' + '))
    found++
  }
}
console.log(found + ' of ' + (1 << n) + ' subsets add up to ' + target)
`,
    },
    steps: [
      { lines: [1, 4], text: 'Four prices and a target of 7. n is 4, so there are 1 << 4 = 16 masks. found counts the subsets that hit the target.' },
      { lines: [5, 7], text: 'mask counts from 0 to 15. For each one, start a fresh total and a fresh list of the prices chosen.' },
      { lines: [8, 12], text: 'Test each bit of mask. Where bit i is set, price i is in this subset: add it to the total and to chosen.' },
      { lines: [14, 17], text: 'Masks 0 to 5 make totals of 0, 2, 3, 5, 4 and 6. Mask 6 is 0110: bits 1 and 2, prices 3 and 4, which make 7. Print 6: 3 + 4, and found is 1.' },
      { lines: [5, 13], text: 'The loop goes on. Masks 7 and 8 make 9 and 5; mask 9 is 1001: bits 0 and 3, prices 2 and 5.' },
      { lines: [14, 17], text: '2 + 5 is 7 too. Print 9: 2 + 5, and found is 2. No other mask up to 15 makes exactly 7.' },
      { lines: [19], text: 'mask reaches 16 and the loop stops. Print the count: 2 of 16 subsets add up to 7.' },
    ],
    output: ['6: 3 + 4', '9: 2 + 5', '2 of 16 subsets add up to 7'],
  },

  complexity: {
    time: {
      summary: 'O(n × 2ⁿ) for n items: 2ⁿ masks, and n tests of a bit for each. The badge means exponential in the number of items.',
      best: 'There is no lucky list: every mask from 0 to 2ⁿ − 1 is visited, whatever the items are.',
      average: 'n tests for each of the 2ⁿ masks, plus building each subset.',
      worst: 'n × 2ⁿ tests: 20 items already mean about 21 million.',
      growth: { best: 'exponential', average: 'exponential', worst: 'exponential' },
      why: [
        'There are 2ⁿ subsets, and the outer loop visits each one.',
        'For each, the inner loop tests all n bits, so the work is n × 2ⁿ, and it doubles, and a bit more, with each item added.',
      ],
    },
    space: {
      summary: 'O(n): the subset being built, at most n items. The masks themselves are single numbers.',
      growth: 'linear',
      why: [
        'Only one subset is built at a time, and it holds at most n items.',
        'Each mask is one number, worked out by counting, so no list of subsets is kept unless you choose to keep one.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Every subset with two plain loops: no recursion and no undo step.',
      'A subset is a single number: small, easy to compare, and usable as a Map key or an array position.',
      'Combining two subsets is one operator: & for both, | for either.',
      'Any subset can be reached directly by its number, without listing the ones before it.',
    ],
    cons: [
      'Only for small lists: at most 30 items with 32-bit operators, and in practice about 20.',
      'It visits every subset; it cannot give up early on hopeless choices the way backtracking can.',
      'The subsets come in counting order, not in order of size.',
      'Lines like mask & (1 << i) are harder to read than take and leave.',
    ],
  },

  mistakes: [
    {
      title: 'Counting one mask too far',
      text: 'The masks stop at 2ⁿ − 1. With `<=` the loop also runs for 2ⁿ itself, whose only set bit is bit n, which is no item at all, so the empty subset is printed a second time.',
      wrong: {
        javascript: `const items = ['a', 'b']
for (let mask = 0; mask <= (1 << items.length); mask++) {
  const subset = []
  for (let i = 0; i < items.length; i++) {
    if ((mask & (1 << i)) !== 0) {
      subset.push(items[i])
    }
  }
  console.log('{' + subset.join(', ') + '}')
}
`,
      },
      right: {
        javascript: `const items = ['a', 'b']
for (let mask = 0; mask < (1 << items.length); mask++) {
  const subset = []
  for (let i = 0; i < items.length; i++) {
    if ((mask & (1 << i)) !== 0) {
      subset.push(items[i])
    }
  }
  console.log('{' + subset.join(', ') + '}')
}
`,
      },
    },
    {
      title: 'Testing the bit without brackets',
      text: '`mask & 1 << i !== 0` is read as `mask & ((1 << i) !== 0)`, which is `mask & 1` whatever i is. Every item is then judged by bit 0, so mask 5 takes all three items instead of a and c.',
      wrong: {
        javascript: `const items = ['a', 'b', 'c']
const mask = 5
const subset = []
for (let i = 0; i < items.length; i++) {
  if (mask & 1 << i !== 0) {
    subset.push(items[i])
  }
}
console.log(subset.join(', '))
`,
      },
      right: {
        javascript: `const items = ['a', 'b', 'c']
const mask = 5
const subset = []
for (let i = 0; i < items.length; i++) {
  if ((mask & (1 << i)) !== 0) {
    subset.push(items[i])
  }
}
console.log(subset.join(', '))
`,
      },
    },
    {
      title: 'Using it for too many items',
      text: 'Shifts use only the lowest 5 bits of their count, so `1 << 40` quietly becomes `1 << 8`, which is 256, and the loop visits a tiny part of the subsets without any error. Above 30 items, bitwise masks do not work; and the true count shows why nobody would want to visit them all.',
      wrong: {
        javascript: `const n = 40
console.log(1 << n)
`,
      },
      right: {
        javascript: `let count = 1
for (let i = 0; i < 40; i++) {
  count = count * 2
}
console.log(count)
`,
      },
    },
  ],

  applications: [
    {
      title: 'Testing every combination of options',
      text: 'When a function has a few on-or-off options, a test can run it with every combination by counting a mask from 0 to 2ⁿ − 1 and reading each option from its bit. Four options need only 16 runs.',
    },
    {
      title: 'Chess boards as numbers',
      text: 'Chess programs keep the squares a kind of piece stands on as one 64-bit number, one bit per square. The squares two sets share is one &, and all the squares of both is one |, which is much faster than going through a list of squares.',
    },
    {
      title: 'Problems with small inputs',
      text: 'When a programming problem says there are at most about 20 items, that is often a hint that trying all 2²⁰ subsets, about a million, is fast enough, and counting through bitmasks is the usual way to write it.',
    },
  ],

  interview: [
    {
      id: 'bitmasks-for-subsets-versus',
      level: 'beginner',
      type: 'concept',
      question: 'You need to try every subset of a list. When would you count through bitmasks, and when would you use backtracking?',
      expects:
        'Bitmasks when n is small (up to about 20) and every subset must be looked at: two loops, no recursion, and each subset is a number you can store or index by. Backtracking when a rule lets you abandon partial choices early, or when n is too big for 32 bits.',
      approach: 'Compare what each one does with a hopeless choice, and how big n can be.',
      steps: [
        'Both visit up to 2ⁿ subsets, so both are only for small n.',
        'Counting through masks is simplest when every subset must be checked, and it gives each subset a number.',
        'Backtracking can stop early on a branch that breaks a rule, skipping all the subsets under it.',
        'Masks with bitwise operators also stop working above 30 items.',
      ],
      why: 'The two list the same subsets; the difference is how much they can skip and what they give you for each subset.',
      alternatives: [],
      hints: ['Which one can skip subsets?', 'How many items fit in a 32-bit number?'],
      followUps: ['How would you list only the subsets of size k?', 'How would you store an answer for every subset?'],
    },
    {
      id: 'bitmasks-for-subsets-size',
      level: 'intermediate',
      type: 'coding',
      question: 'Write `subsetsOfSize(items, k)` that returns every subset with exactly k items, each written as its items joined into one text, in the order of their masks.',
      expects:
        'Count the masks from 0 to 2ⁿ − 1, keep only those with exactly k set bits, and turn each into a text by testing its bits. For a, b, c and k = 2 the answer is ab, ac, bc.',
      approach: 'Every subset is a mask; the size of a subset is the number of set bits of its mask.',
      steps: [
        'Loop mask from 0 to (1 << n) − 1.',
        'Build the text of the items whose bits are set, counting them.',
        'If the count is k, add the text to the answer.',
        'Return the answer.',
      ],
      code: {
        javascript: `function subsetsOfSize(items, k) {
  const answer = []
  for (let mask = 0; mask < (1 << items.length); mask++) {
    let text = ''
    let count = 0
    for (let i = 0; i < items.length; i++) {
      if ((mask & (1 << i)) !== 0) {
        text = text + items[i]
        count++
      }
    }
    if (count === k) {
      answer.push(text)
    }
  }
  return answer
}

console.log(subsetsOfSize(['a', 'b', 'c'], 2).join(' '))
console.log(subsetsOfSize(['a', 'b', 'c', 'd'], 3).join(' '))
`,
      },
      why: 'The masks cover every subset once, and the number of set bits is exactly the number of items taken.',
      complexity: { time: 'O(n × 2ⁿ).', space: 'O(n) besides the answer.' },
      alternatives: ['Backtracking that stops taking items once it has k, which skips most of the subsets that are too big.'],
      hints: ['How do you know how many items a mask takes?', 'Count the set bits while you build the text.'],
      run: {
        kind: 'function',
        functionName: 'subsetsOfSize',
        starter: {
          javascript: `function subsetsOfSize(items, k) {
  // Return each subset of exactly k items as one text, in the order of the masks.
  return []
}
`,
        },
        tests: [
          { args: [['a', 'b', 'c'], 2], returns: ['ab', 'ac', 'bc'] },
          { args: [['a', 'b', 'c', 'd'], 3], returns: ['abc', 'abd', 'acd', 'bcd'] },
          { args: [['a', 'b'], 0], returns: [''] },
          { args: [['x'], 1], returns: ['x'] },
          { args: [['a', 'b'], 3], returns: [] },
          { args: [['a', 'b', 'c'], 1], returns: ['a', 'b', 'c'] },
        ],
      },
      followUps: ['How many subsets of size k are there?', 'Could you skip masks with the wrong number of set bits without testing them?'],
    },
    {
      id: 'bitmasks-for-subsets-decode',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `const items = ['w', 'x', 'y', 'z']
const mask = 11
const chosen = []
for (let i = 0; i < items.length; i++) {
  if ((mask & (1 << i)) !== 0) {
    chosen.push(items[i])
  }
}
console.log(chosen.join(' '))
`,
      },
      expects:
        '11 is 1011 in binary: bits 0, 1 and 3 are set. Item i goes with bit i, so the subset is w, x and z, and it prints w x z.',
      approach: 'Write the mask in binary, then match bit i with item i, counting from the right.',
      steps: [
        '11 is 8 + 2 + 1, which is 1011.',
        'Bit 0 is set: w. Bit 1 is set: x. Bit 2 is 0: no y. Bit 3 is set: z.',
        'Print w x z.',
      ],
      why: 'Bit i is tested with 1 << i, and the rightmost bit is bit 0, so it belongs to the first item.',
      alternatives: [],
      hints: ['What is 11 in binary?', 'Which item goes with the rightmost bit?'],
      followUps: ['Which mask would take only x and y?', 'What would mask 15 print?'],
    },
    {
      id: 'bitmasks-for-subsets-all-totals',
      level: 'advanced',
      type: 'complexity',
      question:
        'This works out the total of every subset of n numbers, keeping the total of the subset with mask m at index m. How do its time and its memory grow with n, and how does that compare with adding up each mask’s numbers from scratch?',
      snippet: {
        javascript: `function allTotals(numbers) {
  const totals = [0]
  for (const number of numbers) {
    const size = totals.length
    for (let mask = 0; mask < size; mask++) {
      totals.push(totals[mask] + number)
    }
  }
  return totals
}

console.log(allTotals([3, 5, 10]).join(' '))
`,
      },
      expects:
        'Exponential time and exponential memory, O(2ⁿ) for both. Each number doubles the list, 1, 2, 4, …, 2ⁿ totals, and each new total costs one addition, so the work is 1 + 2 + … + 2ⁿ⁻¹ = 2ⁿ − 1 additions. The list keeps all 2ⁿ totals. Adding up each mask’s numbers from scratch reads n bits for each of the 2ⁿ masks, O(n × 2ⁿ): building each total from one already in the list saves the factor n.',
      approach: 'Follow the length of the list as each number is handled, and count one addition for each new total.',
      steps: [
        'Before the first number the list holds one total, 0, for the empty subset.',
        'Each number adds itself to every total so far and pushes the results, so the list doubles: 1, 2, 4, …, 2ⁿ totals.',
        'Each new total is one addition, so the work is 1 + 2 + 4 + … + 2ⁿ⁻¹ = 2ⁿ − 1 additions: O(2ⁿ).',
        'The list ends with 2ⁿ totals, so the memory is O(2ⁿ) as well.',
        'The totals made for the number at position i land at indexes 2ⁱ to 2ⁱ⁺¹ − 1. Those are exactly the masks whose highest set bit is bit i, so the total of mask m sits at index m.',
        'From scratch, each of the 2ⁿ masks needs its n bits read: O(n × 2ⁿ). Here each total reuses a smaller subset’s total, so the n goes.',
      ],
      why: 'Every subset is a smaller subset plus one more number, and the smaller subset’s total is already in the list. So each of the 2ⁿ totals costs one addition, but all 2ⁿ of them must be kept.',
      complexity: { time: 'O(2ⁿ): 2ⁿ − 1 additions in all. Adding up each mask from scratch is O(n × 2ⁿ).', space: 'O(2ⁿ) for the list of totals.' },
      answer: { time: 'exponential', space: 'exponential' },
      alternatives: ['Loop over the masks and add up the numbers at the set bits of each one: O(n × 2ⁿ) time, but only O(1) extra memory if each total is used at once and not kept.'],
      hints: ['How long is the list after the first number? After the second?', 'How many additions does one more number cost, when the list already holds k totals?', '1 + 2 + 4 + … + 2ⁿ⁻¹ = 2ⁿ − 1.'],
      followUps: ['Why does the total of mask m end up at index m?', 'For n = 30, how many totals would the list hold, and is that practical?'],
    },
  ],

  exercises: [
    {
      id: 'bitmasks-for-subsets-decode-mask',
      title: 'The subset a mask stands for',
      level: 'beginner',
      kind: 'function',
      functionName: 'subsetFromMask',
      prompt: [
        'Write `subsetFromMask(items, mask)` that returns an array of the items whose bits are set in mask, in the order of the list. Item i goes with bit i.',
      ],
      examples: [
        { input: "subsetFromMask(['a', 'b', 'c'], 5)", output: "['a', 'c']" },
        { input: "subsetFromMask(['a', 'b', 'c'], 0)", output: '[]' },
      ],
      constraints: ['items holds 0 to 8 letters.', 'mask is a whole number from 0 to 2ⁿ − 1 for n items.'],
      starter: {
        javascript: `function subsetFromMask(items, mask) {
  const subset = []
  return subset
}
`,
      },
      tests: [
        { args: [['a', 'b', 'c'], 5], returns: ['a', 'c'] },
        { args: [['a', 'b', 'c'], 0], returns: [] },
        { args: [['a', 'b', 'c'], 7], returns: ['a', 'b', 'c'] },
        { args: [['x'], 1], returns: ['x'] },
        { args: [[], 0], returns: [] },
        { args: [['p', 'q', 'r', 's'], 10], returns: ['q', 's'] },
      ],
      hints: [
        'Go through the items with their positions i.',
        'Item i is in when bit i of mask is set.',
        'Test it with (mask & (1 << i)) !== 0.',
      ],
      solutions: [
        {
          title: 'Test bit i for each item',
          code: {
            javascript: `function subsetFromMask(items, mask) {
  const subset = []
  for (let i = 0; i < items.length; i++) {
    if ((mask & (1 << i)) !== 0) {
      subset.push(items[i])
    }
  }
  return subset
}
`,
          },
          explanation:
            '1 << i is a mask with a single 1 at bit i, so mask & (1 << i) is not 0 exactly when bit i of mask is set. The items are tested in order, so they come out in the order of the list.',
          complexity: { time: 'O(n).', space: 'O(n): the subset.' },
        },
        {
          title: 'Shift the mask along the items',
          code: {
            javascript: `function subsetFromMask(items, mask) {
  const subset = []
  let rest = mask
  let i = 0
  while (rest !== 0) {
    if ((rest & 1) === 1) {
      subset.push(items[i])
    }
    rest = rest >> 1
    i++
  }
  return subset
}
`,
          },
          explanation:
            'Instead of moving a 1 to bit i, move the mask: rest & 1 is the bit that belongs to item i, and rest >> 1 brings the next one down. The loop stops as soon as no set bit is left, which can be before the end of the list.',
          complexity: { time: 'O(n) at most.', space: 'O(n): the subset.' },
        },
      ],
    },
    {
      id: 'bitmasks-for-subsets-count-sum',
      title: 'How many subsets hit the target?',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countSubsetsWithSum',
      prompt: [
        'Write `countSubsetsWithSum(numbers, target)` that returns how many subsets of the list add up to exactly target. The empty subset adds up to 0.',
        'Subsets are told apart by position, so in 1, 1, 1 the three ways to pick two 1s count as three subsets.',
      ],
      examples: [
        { input: 'countSubsetsWithSum([2, 3, 4, 5], 7)', output: '2' },
        { input: 'countSubsetsWithSum([1, 1, 1], 2)', output: '3' },
      ],
      constraints: ['numbers holds 0 to 10 whole numbers, each from 0 to 255.', 'target is a whole number from 0 to 2,550.'],
      starter: {
        javascript: `function countSubsetsWithSum(numbers, target) {
  let count = 0
  for (let mask = 0; mask < (1 << numbers.length); mask++) {
    let total = 0
    if (total === target) {
      count++
    }
  }
  return count
}
`,
      },
      tests: [
        { args: [[2, 3, 4, 5], 7], returns: 2 },
        { args: [[], 0], returns: 1 },
        { args: [[1, 1, 1], 2], returns: 3 },
        { args: [[5], 3], returns: 0 },
        { args: [[1, 2, 3], 0], returns: 1 },
        { args: [[0, 4], 4], returns: 2 },
      ],
      hints: [
        'The starter visits every mask but never adds anything to total.',
        'For each mask, add the numbers whose bits are set.',
        'Test bit i with (mask & (1 << i)) !== 0, and add numbers[i] when it is set.',
      ],
      solutions: [
        {
          title: 'Count through the bitmasks',
          code: {
            javascript: `function countSubsetsWithSum(numbers, target) {
  let count = 0
  for (let mask = 0; mask < (1 << numbers.length); mask++) {
    let total = 0
    for (let i = 0; i < numbers.length; i++) {
      if ((mask & (1 << i)) !== 0) {
        total = total + numbers[i]
      }
    }
    if (total === target) {
      count++
    }
  }
  return count
}
`,
          },
          explanation:
            'Each mask from 0 to 2ⁿ − 1 is one subset. Adding the numbers whose bits are set gives its total, and the totals that equal target are counted. The empty list has one mask, 0, whose total is 0.',
          complexity: { time: 'O(n × 2ⁿ).', space: 'O(1).' },
        },
        {
          title: 'Backtracking: take it or leave it',
          code: {
            javascript: `function countSubsetsWithSum(numbers, target) {
  function count(index, total) {
    if (index === numbers.length) {
      if (total === target) {
        return 1
      }
      return 0
    }
    return count(index + 1, total + numbers[index]) + count(index + 1, total)
  }
  return count(0, 0)
}
`,
          },
          explanation:
            'The way of the subsets lesson: each call decides one number, once taking it and once leaving it, and a finished subset counts 1 if it hits the target. Because every number is 0 or more, a total already over target could give up at once, a saving that counting through masks cannot make.',
          complexity: { time: 'O(2ⁿ) calls.', space: 'O(n) on the call stack.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'subset-masks',
    input: { items: 'abc' },
    intro: 'The lesson’s example: the items a, b and c, and every mask from 0 to 7. Watch the set bits of each mask choose the items, from {} up to {a, b, c}.',
  },

  experiment: {
    visualizer: 'subset-masks',
    intro: 'Choose the items, up to four letters, and run the count. Before each run, say how many masks there will be and which one is the whole list.',
    tasks: [
      'Use four items, abcd. Predict how many masks there are and which mask is the whole list, then run it.',
      'Use one item, a. Predict every mask and every subset before you run it.',
      'Use the same letter twice, aa. Predict what is printed. Why do two different masks both give {a}?',
      'With abc, write down every mask whose subset holds c before you run it. What do their binary forms have in common?',
    ],
  },

  quiz: [
    {
      id: 'bitmasks-for-subsets-quiz-read',
      type: 'choice',
      question: 'The items are a, b, c and d, and item i goes with bit i. Which subset is mask 12?',
      options: [
        { text: '{c, d}', correct: true, why: '12 is 1100: bits 2 and 3 are set, and those go with c and d.' },
        { text: '{a, b}', why: 'That reads 1100 from the left. Bit 0, which goes with a, is the rightmost bit.' },
        { text: '{b, c}', why: 'That counts the bits from 1 instead of 0. Bits 2 and 3 are set, which are the third and fourth items.' },
        { text: '{a, b, c, d}', why: 'That is mask 15, 1111. 12 has only two set bits.' },
      ],
    },
    {
      id: 'bitmasks-for-subsets-quiz-half',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const n = 3
let count = 0
for (let mask = 0; mask < (1 << n); mask++) {
  if ((mask & (1 << 1)) !== 0) {
    count++
  }
}
console.log(count)
console.log(1 << n)
`,
      },
      answer: ['4', '8'],
      why: 'There are 1 << 3 = 8 masks, and bit 1 is set in exactly half of them: 2, 3, 6 and 7. So 4 subsets hold item 1, out of 8.',
    },
    {
      id: 'bitmasks-for-subsets-quiz-limit',
      type: 'blank',
      question: 'Fill in the limit so that the loop visits every mask for two items and prints 0 1 2 3.',
      code: {
        javascript: `const n = 2
const masks = []
for (let mask = 0; mask < ___; mask++) {
  masks.push(mask)
}
console.log(masks.join(' '))
`,
      },
      answers: ['1 << n', '(1 << n)', '4'],
      prints: ['0 1 2 3'],
      why: 'With n items there are 2ⁿ masks, 0 to 2ⁿ − 1, and 1 << n is 2ⁿ. For two items that is 4, so the loop stops before 4.',
    },
    {
      id: 'bitmasks-for-subsets-quiz-bug',
      type: 'bug',
      question: 'This program should print c, the only item in mask 4. It prints an empty line. Which line is wrong?',
      code: {
        javascript: `const items = ['a', 'b', 'c']
const mask = 4
const subset = []
for (let i = 0; i < items.length; i++) {
  if ((mask & i) !== 0) {
    subset.push(items[i])
  }
}
console.log(subset.join(', '))
`,
      },
      line: 5,
      fixed: {
        javascript: `const items = ['a', 'b', 'c']
const mask = 4
const subset = []
for (let i = 0; i < items.length; i++) {
  if ((mask & (1 << i)) !== 0) {
    subset.push(items[i])
  }
}
console.log(subset.join(', '))
`,
      },
      fixedPrints: ['c'],
      why: 'mask & i compares the mask with the position itself, 0, 1 or 2, none of which shares a bit with 100. Bit i is tested with the mask 1 << i, which for i = 2 is 4.',
    },
    {
      id: 'bitmasks-for-subsets-quiz-count',
      type: 'choice',
      question: 'How many bitmasks, and so how many subsets, does a list of 10 items have?',
      options: [
        { text: '1,024', correct: true, why: '1 << 10 is 2¹⁰, which is 1,024: the masks 0 to 1,023.' },
        { text: '1,023', why: '1,023 is the last mask, but 0, the empty subset, is a mask too.' },
        { text: '100', why: 'That is 10 × 10. Each item doubles the count, so it is 2 × 2 × ... × 2, ten times.' },
        { text: '20', why: 'That is 2 × 10. Each item doubles the count; it does not add 2.' },
      ],
    },
    {
      id: 'bitmasks-for-subsets-quiz-steps',
      type: 'order',
      question: 'Put the steps of turning mask 6 into a subset of a, b and c in the order the loop does them.',
      steps: [
        'Write 6 in binary with 3 bits: 110.',
        'Bit 0 is 0: leave a.',
        'Bit 1 is 1: take b.',
        'Bit 2 is 1: take c, so the subset is {b, c}.',
      ],
      why: 'The mask must be read in binary first, and the loop then tests bit 0, bit 1 and bit 2 in turn, going with a, b and c.',
    },
  ],

  takeaways: [
    'A bitmask is a number whose bits stand for items: bit i is 1 when item i is chosen.',
    'With n items, the masks 0 to 2ⁿ − 1 are every subset, each exactly once: mask < (1 << n).',
    'Item i is in mask when (mask & (1 << i)) !== 0.',
    'Combining subsets is one operator: & for the items in both, | for the items in either.',
    'It costs O(n × 2ⁿ) and works only for small n, at most 30 with 32-bit operators and about 20 in practice.',
  ],

  related: [
    { lesson: 'subsets', why: 'The same power set, found by backtracking: take it or leave it.' },
    { lesson: 'bit-tricks', why: 'Testing, setting and clearing one bit, used here on each item.' },
    { lesson: 'common-growth-rates', why: 'Why 2ⁿ grows so fast that only small lists can be listed this way.' },
    { module: 'dynamic-programming', why: 'Keeping an answer for each subset, found again by its mask.' },
  ],
}
