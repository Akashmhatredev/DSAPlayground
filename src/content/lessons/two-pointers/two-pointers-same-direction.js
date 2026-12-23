// Lesson 2 of "Two pointers". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'two-pointers-same-direction',
  module: 'two-pointers',
  title: 'Two pointers in the same direction',
  summary:
    'A read pointer visits every element while a write pointer marks where the next element worth keeping goes, so repeats or zeros are cleared out in place in one pass.',

  terms: [
    {
      term: 'read pointer',
      meaning: 'The pointer that visits every element of the array in turn, one place each time round the loop, to look at it.',
    },
    {
      term: 'write pointer',
      meaning: 'The pointer that marks the place where the next element worth keeping will be written. It moves on only when something is kept.',
    },
  ],

  intro: [
    'In the last lesson two pointers started at opposite ends and walked towards each other. Here both start at the front and move the same way, at different speeds. One looks at every element; the other moves only when there is something worth keeping.',
    'You have met a relative already: the fast and slow pointers of the linked list lessons also walk the same way at different speeds. This time the difference in speed has a new job: cleaning up an array where it is, without a second array.',
  ],

  why: [
    'Sorted data often has repeats, such as [1, 1, 2, 3, 3, 3, 4]. Deleting each repeat is slow, because deleting an element shifts every element after it one place left. With many repeats, the same elements are shifted again and again.',
    'Building a second array with only the numbers you keep is quick, but it needs memory for a whole second copy. Two pointers moving the same way do the job in one pass inside the array itself.',
  ],

  analogy: [
    'A shelf of books is sorted by title, and some titles appear more than once. You and a friend tidy it so that each title appears once, packed to the left, without fetching a second shelf.',
    'Both of you start at the left end. Your friend walks along and looks at every book. You stand at the place where the next book worth keeping should go. When your friend finds a title different from the last one you kept, they hand it to you; you put it in your place and step one place right. A repeat is simply walked past.',
    'When your friend reaches the end, every place to your left holds one copy of each title, in order. Whatever is to your right is left over. Your friend is never behind you, so you never cover up a book they have not looked at yet.',
  ],

  beginner: [
    'This pattern uses two pointers moving the same way. The **read pointer** visits every element in turn. The **write pointer** marks the place where the next element worth keeping will go. The read pointer moves every time round the loop; the write pointer moves only when something is kept.',
    'Here they remove the repeats from sorted numbers, in place. Because the numbers are sorted, repeats sit side by side, so a number is new exactly when it differs from the last number kept.',
    {
      type: 'code',
      code: {
        javascript: `function removeDuplicates(numbers) {
  if (numbers.length === 0) {
    return 0
  }
  let write = 1
  for (let read = 1; read < numbers.length; read++) {
    if (numbers[read] !== numbers[write - 1]) {
      numbers[write] = numbers[read]
      write++
    }
  }
  return write
}

const numbers = [1, 1, 2, 3, 3, 3, 4]
const count = removeDuplicates(numbers)
console.log(count)
console.log(numbers.slice(0, count))
`,
      },
      caption: 'Prints 4, then [1, 2, 3, 4].',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        'The first number, 1, is always kept, so `write` starts at 1: the next new number will go at index 1.',
        '`read` is at index 1: another 1, the same as the last kept number. Skip it.',
        '`read` is at index 2: 2 differs from 1. Copy it to index 1, and `write` moves on to 2.',
        '`read` is at index 3: 3 differs from 2. Copy it to index 2, and `write` becomes 3.',
        '`read` is at indexes 4 and 5: two more 3s. Skip both.',
        '`read` is at index 6: 4 differs from 3. Copy it to index 3, and `write` becomes 4.',
        '`read` has passed the end. The function returns 4: the first 4 places hold 1, 2, 3, 4.',
      ],
    },
    'The array is not made shorter. The function returns how many places at the front hold the answer, and the places after them still hold leftovers: here the array is [1, 2, 3, 4, 3, 3, 4]. That is why the example prints `numbers.slice(0, count)`.',
    'The slow way deletes each repeat where it stands, with `splice`:',
    {
      type: 'code',
      code: {
        javascript: `const numbers = [1, 1, 2, 3, 3, 3, 4]
let i = 1
while (i < numbers.length) {
  if (numbers[i] === numbers[i - 1]) {
    numbers.splice(i, 1)
  } else {
    i++
  }
}
console.log(numbers)
`,
      },
      caption: 'Prints [1, 2, 3, 4].',
    },
    'Same answer, but every delete shifts all the elements after it one place left. On these seven numbers that is 8 shifts, where the two pointers copied only 3 numbers. On six 5s it is 10 shifts against no copies at all.',
    'The same two pointers move all the zeros of an array to its end, keeping the other numbers in order. The read pointer looks at every number, and each one that is not zero is copied to the write pointer, which moves on. Then every place from the write pointer to the end is filled with 0. The code, line by line, below does this to [0, 1, 0, 3, 12].',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the bookshelf',
      text: '`read` is your friend, walking past every book. `write` is you, standing where the next kept book goes. For the zeros, think of empty gaps on the shelf: your friend hands you every real book, you pack them to the left, and the gaps end up together at the right.',
    },
    'Fast and slow pointers are close relatives: two pointers moving the same way. In a linked list the fast one moves two nodes for every one of the slow one. Here the speeds are not fixed: `read` moves every time, `write` only when something is kept.',
  ],

  technical: [
    'What is always true. Before each time round the loop, places 0 to `write − 1` hold every number kept so far, each once, in their original order. A number at `read` is kept exactly when it differs from `numbers[write - 1]`, the last one kept. When `read` passes the end, those places are the whole answer.',
    'Why nothing is lost. Both pointers start at 1. Each time round the loop `read` moves exactly one place and `write` at most one, so `write` is never ahead of `read`. A copy always lands on a place `read` has already looked at. While nothing has been skipped, `write` equals `read` and a number is copied onto its own place, which is harmless.',
    'The cost. `read` visits each of the n numbers once, and each is copied at most once: O(n) time and O(1) extra memory. Deleting each repeat by shifting is O(n²) in the worst case: when every number is the same, the deletes shift n − 2 elements, then n − 3, and so on down to 0, about n² ÷ 2 in all. Building a new array is O(n) time but O(n) memory.',
    'Edge cases. An empty array returns 0 before `write` is set to 1; without that check it would wrongly report 1. An array with no repeats copies every number onto itself and returns n. An array of one repeated number returns 1.',
    'The leftovers. The array keeps its length; the function only reports a count. To cut it for real, set `numbers.length = count`: JavaScript then deletes every element from index `count` on. `numbers.slice(0, count)` instead makes a new array of the kept part.',
    'Variations. To keep each number at most twice, start `write` at 2 and compare with `numbers[write - 2]`. To remove every copy of one value, start `write` at 0 and keep each element that is not that value. For zeros, swapping `numbers[read]` with `numbers[write]` instead of copying puts the zeros at the end without a second loop. If the numbers are not sorted, repeats are not side by side; a hash set of the numbers seen so far can say whether a number is new, at the cost of O(n) memory.',
  ],

  figures: [
    {
      figure: 'read-write',
      caption:
        'Removing the repeats from [1, 1, 2, 3, 3, 3, 4] in place. The read pointer skips the three repeats and copies 2, 3 and 4 forward to the write pointer. The first four places hold the answer; the last three are left over.',
    },
  ],

  walkthrough: {
    intro: 'Moving the zeros of an array to its end with a read pointer and a write pointer, keeping the other numbers in their order.',
    code: {
      javascript: `const numbers = [0, 1, 0, 3, 12]
let write = 0

for (let read = 0; read < numbers.length; read++) {
  if (numbers[read] !== 0) {
    numbers[write] = numbers[read]
    write++
  }
}
console.log('kept ' + write)

while (write < numbers.length) {
  numbers[write] = 0
  write++
}
console.log(numbers)
`,
    },
    steps: [
      { lines: [1, 2], text: 'Five numbers, two of them zeros. `write` starts at 0: nothing has been kept yet.' },
      { lines: [4], text: '`read` starts at 0 and visits every index in turn.' },
      { lines: [5], text: 'Index 0 holds 0, so nothing is copied and `write` stays at 0.' },
      { lines: [5, 7], text: 'Index 1 holds 1. It is copied to index 0, and `write` moves on to 1.' },
      { lines: [5, 7], text: 'Index 2 holds 0: skipped. Index 3 holds 3: copied to index 1. Index 4 holds 12: copied to index 2. `write` is now 3.' },
      { lines: [10], text: 'Print how many numbers were kept: 3. The array is [1, 3, 12, 3, 12]; its last two places are leftovers.' },
      { lines: [12, 14], text: 'Fill every place from `write` to the end with 0: index 3, then index 4.' },
      { lines: [16], text: 'Print the array. The non-zero numbers kept their order, and both zeros are at the end.' },
    ],
    output: ['kept 3', '[1, 3, 12, 0, 0]'],
  },

  complexity: {
    time: {
      summary: 'One pass: the read pointer looks at each number once, and each is copied at most once.',
      best: 'There is no lucky array: every number must be read to know whether it repeats, so n − 1 comparisons.',
      average: 'n − 1 comparisons, and fewer than n copies.',
      worst: 'n − 1 comparisons and n − 1 copies, when no number repeats.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        '`read` moves one place each time round the loop, from index 1 to the end: n − 1 times.',
        'Each time round is one comparison and at most one copy.',
        'Deleting each repeat instead shifts everything after it, which can add up to about n² ÷ 2 moves.',
      ],
    },
    space: {
      summary: 'Two indexes, whatever the length: the numbers move inside the array itself.',
      growth: 'constant',
      why: [
        '`read` and `write` are single numbers. No second array is made.',
        'Building a new array of the kept numbers instead would take O(n) memory.',
      ],
    },
  },

  prosCons: {
    pros: [
      'One pass, O(n), where deleting each repeat can take O(n²) shifts.',
      'No second array: O(1) extra memory.',
      'The kept elements stay in their original order.',
    ],
    cons: [
      'The array keeps its old length, so the count must be used or the array cut.',
      'Removing repeats this way needs sorted input, so that repeats sit side by side.',
      'It changes the array, so the original is lost unless you copy it first.',
    ],
  },

  mistakes: [
    {
      title: 'Forgetting the empty array',
      text: 'Starting `write` at 1 says the first number is kept. An empty array has no first number, so the function must return 0 before that. Without the check it reports 1 kept number in an empty array.',
      wrong: {
        javascript: `function removeDuplicates(numbers) {
  let write = 1
  for (let read = 1; read < numbers.length; read++) {
    if (numbers[read] !== numbers[write - 1]) {
      numbers[write] = numbers[read]
      write++
    }
  }
  return write
}

console.log(removeDuplicates([]))
`,
      },
      right: {
        javascript: `function removeDuplicates(numbers) {
  if (numbers.length === 0) {
    return 0
  }
  let write = 1
  for (let read = 1; read < numbers.length; read++) {
    if (numbers[read] !== numbers[write - 1]) {
      numbers[write] = numbers[read]
      write++
    }
  }
  return write
}

console.log(removeDuplicates([]))
`,
      },
    },
    {
      title: 'Deleting with splice while walking forwards',
      text: 'After `splice(i, 1)`, the next element slides into place i, and then the loop moves i on, so that element is never checked. Three 1s in a row leave a repeat behind. And every splice shifts the rest of the array. Use the two pointers.',
      wrong: {
        javascript: `const numbers = [1, 1, 1, 2]
for (let i = 1; i < numbers.length; i++) {
  if (numbers[i] === numbers[i - 1]) {
    numbers.splice(i, 1)
  }
}
console.log(numbers)
`,
      },
      right: {
        javascript: `const numbers = [1, 1, 1, 2]
let write = 1
for (let read = 1; read < numbers.length; read++) {
  if (numbers[read] !== numbers[write - 1]) {
    numbers[write] = numbers[read]
    write++
  }
}
numbers.length = write
console.log(numbers)
`,
      },
    },
    {
      title: 'Using the whole array afterwards',
      text: 'The places after the count still hold old numbers. Printing or looping over the whole array shows them as if they were part of the answer. Use the count, `slice(0, count)`, or cut the array with `numbers.length = count`.',
    },
  ],

  applications: [
    {
      title: 'Cleaning sorted lists',
      text: 'After sorting a list of email addresses or product codes, repeats sit side by side. One pass with a read and a write pointer leaves each one once, without a second list.',
    },
    {
      title: 'Filtering in place',
      text: 'Removing every element that fails a test, such as empty entries or readings below zero, packs the good ones at the front. JavaScript’s `filter` does the same job, but builds a new array.',
    },
    {
      title: 'Merging sorted lists',
      text: 'The merge step of merge sort reads from two sorted lists with one index each and writes into a third with another: read pointers and a write pointer, all moving the same way.',
    },
  ],

  interview: [
    {
      id: 'two-pointers-same-direction-overwrite',
      level: 'beginner',
      type: 'concept',
      question: 'When repeats are removed with a read pointer and a write pointer, why can a copy never destroy a number that has not been read yet?',
      expects:
        'The write pointer never gets ahead of the read pointer: both start at the same place and write only moves when read does. So every copy lands on a place that has already been read, or on the place being read itself.',
      approach: 'Compare where each pointer starts and how often each one moves.',
      steps: [
        'Both pointers start at index 1.',
        '`read` moves every time round the loop; `write` moves at most once each time.',
        'So `write` is never greater than `read`, and a copy to `write` lands on a place already read.',
      ],
      why: 'The places behind the read pointer are no longer needed, which is what makes it safe to reuse them for the answer.',
      alternatives: [],
      hints: ['Which pointer moves more often?', 'Can `write` ever be bigger than `read`?'],
      followUps: ['What happens when no number repeats?'],
    },
    {
      id: 'two-pointers-same-direction-remove-value',
      level: 'intermediate',
      type: 'coding',
      question: 'Remove every copy of a given value from an array, in place, and return how many elements are left. The other elements must keep their order. Write it as `removeValue(numbers, value)`: the starter’s `keptPart` returns the elements your count says are left, so the tests check both.',
      expects:
        'A read pointer over every element and a write pointer from 0: copy each element that is not the value to `write` and move it on. Return `write`. O(n) time, O(1) memory, and no splice.',
      approach: 'Decide what is kept, then use a write pointer to pack the kept elements at the front.',
      steps: [
        'Set `write` to 0.',
        'For each `read` from 0 to the end, if the element is not the value, copy it to `write` and add 1 to `write`.',
        'Return `write`.',
      ],
      code: {
        javascript: `function removeValue(numbers, value) {
  let write = 0
  for (let read = 0; read < numbers.length; read++) {
    if (numbers[read] !== value) {
      numbers[write] = numbers[read]
      write++
    }
  }
  return write
}

// Helper: do not change this. It returns the part of the array your count says is kept.
function keptPart(numbers, value) {
  const count = removeValue(numbers, value)
  return numbers.slice(0, count)
}

console.log(keptPart([3, 2, 2, 3, 4], 3))
`,
      },
      why: 'Every kept element is copied once, in order, to the next free place at the front, so the first `write` places are exactly the answer.',
      complexity: { time: 'O(n).', space: 'O(1).' },
      alternatives: ['`numbers.filter((number) => number !== value)` gives the kept elements in a new array: O(n) time, but O(n) memory.'],
      hints: ['Where does the first kept element go?', 'Which pointer moves only when something is kept?'],
      run: {
        kind: 'function',
        functionName: 'keptPart',
        starter: {
          javascript: `function removeValue(numbers, value) {
  // Move the elements that are not value to the front, in order, and return how many there are.
  return numbers.length
}

// Helper: do not change this. It returns the part of the array your count says is kept.
function keptPart(numbers, value) {
  const count = removeValue(numbers, value)
  return numbers.slice(0, count)
}
`,
        },
        tests: [
          { args: [[3, 2, 2, 3, 4], 3], returns: [2, 2, 4] },
          { args: [[], 1], returns: [] },
          { args: [[5, 5, 5], 5], returns: [] },
          { args: [[1, 2, 3], 9], returns: [1, 2, 3] },
          { args: [[-1, 0, -1, 2], -1], returns: [0, 2] },
        ],
      },
      followUps: ['How would you do it if the order did not matter?'],
    },
    {
      id: 'two-pointers-same-direction-debug',
      level: 'intermediate',
      type: 'debugging',
      question: 'This should print [1, 2], but it prints [1]. Find the bug and fix it.',
      snippet: {
        javascript: `function removeDuplicates(numbers) {
  if (numbers.length === 0) {
    return 0
  }
  let write = 1
  for (let read = 1; read < numbers.length; read++) {
    if (numbers[read] !== numbers[write]) {
      numbers[write] = numbers[read]
      write++
    }
  }
  return write
}

const numbers = [1, 2, 2]
console.log(numbers.slice(0, removeDuplicates(numbers)))
`,
      },
      expects:
        'The comparison uses `numbers[write]`, the place the next number will go, instead of `numbers[write - 1]`, the last number kept. In [1, 2, 2] that place already holds 2, so the new 2 looks like a repeat and is skipped. Compare with `numbers[write - 1]`.',
      approach: 'Ask what a number should be compared with to decide whether it is new.',
      steps: [
        'A number is new when it differs from the last number kept.',
        'The last number kept is at `write - 1`; `write` is the empty place after it.',
        'Change the comparison to `numbers[read] !== numbers[write - 1]`.',
      ],
      code: {
        javascript: `function removeDuplicates(numbers) {
  if (numbers.length === 0) {
    return 0
  }
  let write = 1
  for (let read = 1; read < numbers.length; read++) {
    if (numbers[read] !== numbers[write - 1]) {
      numbers[write] = numbers[read]
      write++
    }
  }
  return write
}

const numbers = [1, 2, 2]
console.log(numbers.slice(0, removeDuplicates(numbers)))
`,
      },
      why: 'Everything before `write` is the answer so far, so the last number kept is always at `write - 1`.',
      complexity: { time: 'O(n): one pass with the read pointer.', space: 'O(1): two pointers and nothing else.' },
      alternatives: ['Comparing with `numbers[read - 1]` also works here, because that place still holds its original number.'],
      hints: ['Which place holds the last number kept?', 'What is stored at `write` before anything is copied there?'],
      followUps: ['How would you change it to keep each number at most twice?'],
    },
    {
      id: 'two-pointers-same-direction-splice-cost',
      level: 'intermediate',
      type: 'complexity',
      question: 'This removes the repeats from a sorted array with splice instead of a write pointer. How do the time and the extra memory grow with n, the length of the array, in the worst case?',
      snippet: {
        javascript: `function removeRepeats(numbers) {
  let i = 1
  while (i < numbers.length) {
    if (numbers[i] === numbers[i - 1]) {
      numbers.splice(i, 1)
    } else {
      i++
    }
  }
  return numbers.length
}

const numbers = [4, 4, 4, 4, 7]
console.log(removeRepeats(numbers))
console.log(numbers)
`,
      },
      expects:
        'splice(i, 1) moves every element after i one place to the left. In the worst case, when almost every number is a repeat, each of the n − 1 splices shifts every element behind it: about n² ÷ 2 moves, O(n²) time. The extra memory is one index: O(1). The read and write pointers do the same job in O(n).',
      approach: 'Find the worst input first, then ask what one splice costs and how many splices that input causes.',
      steps: [
        'The worst input is one where nearly every number repeats, such as n copies of 4.',
        'Each splice near the front shifts every element behind it one place down: up to n − 1 moves.',
        'There are n − 1 splices, and they move about (n − 2) + (n − 3) + … + 0 elements, which grows with n²: O(n²) time.',
        'Only i is kept besides the array: O(1) extra memory.',
      ],
      why: 'The loop looks like one pass, but splice hides a loop of its own. Two pointers copy each kept number once and never shift the rest, which is what brings it down to O(n).',
      complexity: { time: 'O(n²) in the worst case: each splice shifts the elements after it.', space: 'O(1): one index.' },
      answer: { time: 'quadratic', space: 'constant' },
      alternatives: ['A read pointer and a write pointer: copy each new number to `write`, then cut the array once at the end. O(n) time, O(1) memory.'],
      hints: ['What does splice have to do to the elements after the one it removes?', 'With n copies of the same number, how many splices are there, and how far does each one shift?'],
      followUps: ['What is the best case for this code, and what does it cost?', 'Why does the write pointer never need to shift anything?'],
    },
  ],

  exercises: [
    {
      id: 'two-pointers-same-direction-move-zeros',
      title: 'Zeros to the back',
      level: 'beginner',
      kind: 'function',
      functionName: 'moveZeros',
      prompt: [
        'Write a function `moveZeros(numbers)` that moves every 0 in `numbers` to the end, keeps the other numbers in their order, and returns `numbers`. Change the array in place: do not build a second array.',
      ],
      examples: [
        { input: 'moveZeros([0, 1, 0, 3, 12])', output: '[1, 3, 12, 0, 0]' },
        { input: 'moveZeros([-2, 0, 0, 7, -1])', output: '[-2, 7, -1, 0, 0]', note: 'Negative numbers are not zeros.' },
      ],
      constraints: ['numbers holds 0 to 10 whole numbers from −20 to 20.', 'Return the same array you were given.'],
      starter: {
        javascript: `function moveZeros(numbers) {
  // Change numbers in place, then return it.
  return numbers
}
`,
      },
      tests: [
        { args: [[0, 1, 0, 3, 12]], returns: [1, 3, 12, 0, 0] },
        { args: [[]], returns: [] },
        { args: [[0]], returns: [0] },
        { args: [[5]], returns: [5] },
        { args: [[0, 0, 1]], returns: [1, 0, 0] },
        { args: [[-2, 0, 0, 7, -1]], returns: [-2, 7, -1, 0, 0] },
      ],
      hints: [
        'Use a read pointer for every number and a write pointer for the next place a non-zero number goes.',
        'Copy each non-zero number to `write`, then move `write` on.',
        'When the read pointer is done, fill every place from `write` to the end with 0.',
      ],
      solutions: [
        {
          title: 'Copy forward, then fill with zeros',
          code: {
            javascript: `function moveZeros(numbers) {
  let write = 0
  for (let read = 0; read < numbers.length; read++) {
    if (numbers[read] !== 0) {
      numbers[write] = numbers[read]
      write++
    }
  }
  while (write < numbers.length) {
    numbers[write] = 0
    write++
  }
  return numbers
}
`,
          },
          explanation:
            'The first loop packs the non-zero numbers at the front in their order. Everything after `write` is then leftovers, and exactly as many places are left as there were zeros, so the second loop fills them with 0.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Swap as you go',
          code: {
            javascript: `function moveZeros(numbers) {
  let write = 0
  for (let read = 0; read < numbers.length; read++) {
    if (numbers[read] !== 0) {
      const held = numbers[write]
      numbers[write] = numbers[read]
      numbers[read] = held
      write++
    }
  }
  return numbers
}
`,
          },
          explanation:
            'Instead of copying, swap the non-zero number with whatever is at `write`. Every place between `write` and `read` holds a 0, so each swap sends a zero back, and no second loop is needed.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'two-pointers-same-direction-keep-two',
      title: 'At most twice',
      level: 'intermediate',
      kind: 'function',
      functionName: 'keepTwo',
      prompt: [
        'Write a function `keepTwo(numbers)`. `numbers` is sorted from smallest to largest. Change it in place so that each number appears at most twice, in order, at the front, and return the kept part, `numbers.slice(0, count)`.',
      ],
      examples: [
        { input: 'keepTwo([1, 1, 1, 2, 2, 3])', output: '[1, 1, 2, 2, 3]' },
        { input: 'keepTwo([0, 0, 0, 0])', output: '[0, 0]' },
      ],
      constraints: ['numbers holds 0 to 10 whole numbers from −20 to 20, sorted from smallest to largest.'],
      starter: {
        javascript: `function keepTwo(numbers) {
  return numbers
}
`,
      },
      tests: [
        { args: [[1, 1, 1, 2, 2, 3]], returns: [1, 1, 2, 2, 3] },
        { args: [[]], returns: [] },
        { args: [[4]], returns: [4] },
        { args: [[7, 7]], returns: [7, 7] },
        { args: [[0, 0, 0, 0]], returns: [0, 0] },
        { args: [[-3, -3, -3, 1, 2, 2, 2, 2]], returns: [-3, -3, 1, 2, 2] },
      ],
      hints: [
        'The first two numbers can always be kept.',
        'A number may be kept unless the two kept just before it are the same number as it.',
        'Start `write` at 2 and keep `numbers[read]` when it differs from `numbers[write - 2]`.',
      ],
      solutions: [
        {
          title: 'Compare with the number two places back',
          code: {
            javascript: `function keepTwo(numbers) {
  if (numbers.length <= 2) {
    return numbers
  }
  let write = 2
  for (let read = 2; read < numbers.length; read++) {
    if (numbers[read] !== numbers[write - 2]) {
      numbers[write] = numbers[read]
      write++
    }
  }
  return numbers.slice(0, write)
}
`,
          },
          explanation:
            'If the number two places before `write` is the same as the new one, then, because the numbers are sorted, both kept numbers before `write` are that number, so a third copy is not allowed. Any other number is kept.',
          complexity: { time: 'O(n).', space: 'O(1) besides the returned slice.' },
        },
        {
          title: 'Count each run',
          code: {
            javascript: `function keepTwo(numbers) {
  let write = 0
  let run = 0
  for (let read = 0; read < numbers.length; read++) {
    if (read > 0 && numbers[read] === numbers[read - 1]) {
      run++
    } else {
      run = 1
    }
    if (run <= 2) {
      numbers[write] = numbers[read]
      write++
    }
  }
  return numbers.slice(0, write)
}
`,
          },
          explanation:
            '`run` counts how many times in a row the number at `read` has appeared. Only the first two of each run are copied. `numbers[read - 1]` still holds its original number, because `write` never gets ahead of `read`.',
          complexity: { time: 'O(n).', space: 'O(1) besides the returned slice.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'remove-duplicates',
    input: { numbers: [1, 1, 2, 3, 3, 3, 4], method: 'pointers' },
    intro: 'The repeats removed from [1, 1, 2, 3, 3, 3, 4], the numbers from the lesson. Watch `read` move every step while `write` moves only when a new number is copied.',
  },

  experiment: {
    visualizer: 'remove-duplicates',
    intro: 'Change the sorted numbers and the way, and run it again. The counts at the end compare the values the pointers copy with the values deleting each repeat shifts.',
    tasks: [
      'Switch to deleting each repeat on the same numbers. Predict how many values it shifts, then compare with the 3 copies of the pointers.',
      'Use 2, 4, 6, 8, 10, with no repeats. Predict how many values the pointers copy, and where each copy lands.',
      'Use six 5s with each way. Predict which way does more work, and how much more.',
      'Empty the array. Predict what is printed, and which line of the code gives the answer.',
    ],
  },

  quiz: [
    {
      id: 'two-pointers-same-direction-quiz-leftovers',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const numbers = [2, 2, 3, 5, 5]
let write = 1
for (let read = 1; read < numbers.length; read++) {
  if (numbers[read] !== numbers[write - 1]) {
    numbers[write] = numbers[read]
    write++
  }
}
console.log(write)
console.log(numbers)
`,
      },
      answer: ['3', '[2, 3, 5, 5, 5]'],
      why: 'The second 2 is skipped, 3 is copied to index 1 and the first 5 to index 2, so `write` ends at 3. The array keeps its length: its last two places still hold the old 5s.',
    },
    {
      id: 'two-pointers-same-direction-quiz-moves',
      type: 'choice',
      question: 'When repeats are removed with two pointers, which pointer moves every time round the loop?',
      options: [
        { text: 'The read pointer.', correct: true, why: 'It has to look at every element, so it moves one place each time round.' },
        { text: 'The write pointer.', why: 'The write pointer moves only when a number is kept. Repeats leave it where it is.' },
        { text: 'Both of them, together.', why: 'If both always moved together, nothing could ever be skipped.' },
      ],
    },
    {
      id: 'two-pointers-same-direction-quiz-start',
      type: 'bug',
      question: 'This should print [1, 2]. It prints [2]. Which line is wrong?',
      code: {
        javascript: `const numbers = [1, 2, 2]
let write = 0
for (let read = 1; read < numbers.length; read++) {
  if (numbers[read] !== numbers[write - 1]) {
    numbers[write] = numbers[read]
    write++
  }
}
console.log(numbers.slice(0, write))
`,
      },
      line: 2,
      fixed: {
        javascript: `const numbers = [1, 2, 2]
let write = 1
for (let read = 1; read < numbers.length; read++) {
  if (numbers[read] !== numbers[write - 1]) {
    numbers[write] = numbers[read]
    write++
  }
}
console.log(numbers.slice(0, write))
`,
      },
      fixedPrints: ['[1, 2]'],
      why: 'The first number is always kept, so `write` must start at 1. Starting at 0, the 2 at index 1 is copied over the 1 at index 0, and the 1 is lost.',
    },
    {
      id: 'two-pointers-same-direction-quiz-zeros',
      type: 'blank',
      question: 'Fill in the gap so that this moves the zeros to the end and prints [1, 3, 12, 0, 0].',
      code: {
        javascript: `const numbers = [0, 1, 0, 3, 12]
let write = 0
for (let read = 0; read < numbers.length; read++) {
  if (numbers[read] ___ 0) {
    numbers[write] = numbers[read]
    write++
  }
}
while (write < numbers.length) {
  numbers[write] = 0
  write++
}
console.log(numbers)
`,
      },
      answers: ['!==', '!='],
      prints: ['[1, 3, 12, 0, 0]'],
      why: 'The numbers to keep are the ones that are not zero, so each is copied to `write` when it differs from 0. The zeros are put back at the end afterwards.',
    },
    {
      id: 'two-pointers-same-direction-quiz-shifts',
      type: 'choice',
      question: 'Every number in an array of n numbers is the same. How does the work of deleting each repeat by shifting grow?',
      options: [
        { text: 'O(n²): each delete shifts the rest of the array.', correct: true, why: 'The deletes shift n − 2, then n − 3 elements, and so on: about n² ÷ 2 moves.' },
        { text: 'O(n): one delete for each repeat.', why: 'There are n − 1 deletes, but each one shifts many elements, not one.' },
        { text: 'O(1): the answer is a single number.', why: 'The answer is small, but reaching it still means deleting n − 1 numbers.' },
        { text: 'O(n log n), like a good sort.', why: 'Nothing is halved here. Each delete shifts nearly everything after it.' },
      ],
    },
    {
      id: 'two-pointers-same-direction-quiz-order',
      type: 'order',
      question: 'Put the steps of removing repeats from sorted numbers in order.',
      steps: [
        'If the array is empty, return 0.',
        'Set `write` to 1, because the first number is always kept.',
        'Move `read` from index 1 to the end, one place at a time.',
        'When the number at `read` differs from the last one kept, copy it to `write` and move `write` on.',
        'Return `write`, the number of places that hold the answer.',
      ],
      why: 'The empty check must come before `write` is set to 1. Then `read` walks the array, copying each new number forward, and `write` is the count at the end.',
    },
  ],

  takeaways: [
    'Two pointers can move the same way: a read pointer that visits every element and a write pointer that marks where the next kept element goes.',
    'Everything before the write pointer is the answer so far, and the write pointer never gets ahead of the read pointer.',
    'Removing repeats from sorted numbers or moving zeros to the end takes one pass: O(n) time and O(1) memory.',
    'Deleting each unwanted element by shifting can take O(n²) moves; copying forward takes at most n.',
    'The array keeps its length: use the count, or set `length` to cut it.',
  ],

  related: [
    { lesson: 'two-pointers-opposite-ends', why: 'Two pointers that start at the two ends and walk towards each other.' },
    { lesson: 'array-insert-and-delete', why: 'Why deleting an element shifts everything after it.' },
    { lesson: 'fast-and-slow-pointers', why: 'Two pointers moving the same way at fixed speeds, in a linked list.' },
    { module: 'sliding-window', why: 'Two pointers moving the same way, with everything between them treated as one window.' },
  ],
}
