// Lesson 1 of "Two pointers". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'two-pointers-opposite-ends',
  module: 'two-pointers',
  title: 'Two pointers from opposite ends',
  summary:
    'Put one pointer at each end of a sorted array and move them towards each other: a pair with a target sum is found in one pass, where checking every pair takes a loop inside a loop.',

  terms: [
    {
      term: 'two pointers',
      meaning: 'A method that keeps two positions in the same array or string and moves them by simple rules, so that one pass does the work of checking many pairs.',
    },
  ],

  intro: [
    'In the strings lessons you checked whether a word is a palindrome from both ends at once: one index on the first character, one on the last, stepping towards the middle until they met. That small trick has a name, and it solves far more than palindromes.',
    'This lesson uses it to find two sorted numbers that add up to a target. You will see why it works, how much work it saves over trying every pair, and how to spot other problems where it fits.',
  ],

  why: [
    'Suppose a shop lists its prices from cheapest to dearest, and you have a gift card worth exactly 10. Which two items use it up? The obvious way is to try every pair. With 6 prices there are 15 pairs; with 1,000 prices there are 499,500.',
    'The hashing lessons found such a pair in one pass with a hash map, but that needs memory for up to n numbers. When the numbers are sorted, one pass with just two positions is enough, because the order tells you which pairs can be ruled out without trying them.',
  ],

  analogy: [
    'A shelf holds books sorted by thickness, thinnest on the left. You need two that together are exactly 10 centimetres thick, to fill a gap in a box. You stand at the thin end and a friend stands at the thick end. Each of you picks up the book in front of you, and you measure the two together.',
    'Too thick? Your friend holds the thickest book left. Even with the thinnest book it is too thick, so it cannot be in the answer: your friend puts it back and steps one book towards you. Too thin? You hold the thinnest book left. Even with the thickest one it is too thin, so you step one book towards your friend. Exactly 10? You are done.',
    'Every measurement sends one book out of the search for good. Neither of you ever steps back, and you meet in the middle at the latest.',
  ],

  beginner: [
    'A **two pointers** method keeps two positions in the same array and moves them by simple rules. In the linked list lessons a pointer led to a node; here a pointer is a variable holding an index, so it points at one element. Here they are called `left` and `right`.',
    'Here is the pair problem on six sorted numbers with a target of 10. `left` starts on the smallest number, `right` on the largest.',
    {
      type: 'code',
      code: {
        javascript: `function pairWithSum(numbers, target) {
  let left = 0
  let right = numbers.length - 1
  while (left < right) {
    const sum = numbers[left] + numbers[right]
    if (sum === target) {
      return [numbers[left], numbers[right]]
    }
    if (sum < target) {
      left = left + 1
    } else {
      right = right - 1
    }
  }
  return 'no pair'
}

console.log(pairWithSum([1, 3, 4, 6, 8, 11], 10))
`,
      },
      caption: 'Prints [4, 6].',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        '1 + 11 = 12: too big. Even the smallest number is too much with 11, so 11 is ruled out and `right` moves down to 8.',
        '1 + 8 = 9: too small. Even the largest number left is not enough with 1, so 1 is ruled out and `left` moves up to 3.',
        '3 + 8 = 11: too big, so `right` moves down to 6.',
        '3 + 6 = 9: too small, so `left` moves up to 4.',
        '4 + 6 = 10: the target. The function hands back [4, 6].',
      ],
    },
    'Each sum ruled out one number for good, and that is the whole idea. When a sum is too small, `numbers[right]` is the largest number still in play, so every pair `numbers[left]` could make is too small too. Moving `left` up throws away only pairs that cannot work. When a sum is too big, the same is true the other way round.',
    'Beside it, the brute force way checks every pair with a loop inside a loop: 1 with 3, 1 with 4, and so on.',
    {
      type: 'code',
      code: {
        javascript: `function pairWithSum(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) {
        return [numbers[i], numbers[j]]
      }
    }
  }
  return 'no pair'
}

console.log(pairWithSum([1, 3, 4, 6, 8, 11], 10))
`,
      },
      caption: 'Prints [4, 6].',
    },
    'It does not need the numbers sorted, but it works out 10 sums to reach 4 and 6, where two pointers needed 5. The gap grows fast:',
    {
      type: 'table',
      caption: 'The most sums each way can need, from n × (n − 1) ÷ 2 and n − 1',
      head: ['Numbers', 'Every pair', 'Two pointers'],
      rows: [
        ['6', '15', '5'],
        ['10', '45', '9'],
        ['1,000', '499,500', '999'],
      ],
    },
    'You have met two pointers before. The palindrome check compared the characters at `left` and `right` and moved both inwards every time. In the pair problem only one moves, and the sum decides which.',
    {
      type: 'code',
      code: {
        javascript: `function isPalindrome(text) {
  let left = 0
  let right = text.length - 1
  while (left < right) {
    if (text[left] !== text[right]) {
      return false
    }
    left = left + 1
    right = right - 1
  }
  return true
}

console.log(isPalindrome('racecar'))
console.log(isPalindrome('rocket'))
`,
      },
      caption: 'Prints true, then false.',
    },
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the bookshelf',
      text: '`left` and `right` are you and your friend, and each sum is one measurement of two books. Too small sends your book back; too big sends your friend’s book back. For a palindrome, you compare the two books you hold and both step in.',
    },
    'Signs that the pattern fits: the input is sorted, or the question is about its two ends; it asks about pairs; each check tells you which end to give up; and you are asked to use no extra memory.',
  ],

  technical: [
    'The rules, exactly. `left` starts at 0 and `right` at `numbers.length - 1`. While `left < right`, add `numbers[left]` and `numbers[right]`. Equal to the target: stop. Smaller: add 1 to `left`. Bigger: take 1 from `right`. If the pointers meet, there is no pair.',
    'Why nothing is missed. At every moment, any pair that uses a position outside `left` to `right` has a sum that is not the target. So if a pair with the target sum exists, both of its positions are still between the pointers, and the search cannot step past it. With repeated numbers there may be several such pairs; the method finds one.',
    'Why `<` and not `<=`. When `left` equals `right`, both are on the same element, and a number cannot be paired with itself. Two equal numbers at different positions are fine: in [2, 5, 5, 9] with a target of 10, the pointers end on the two 5s.',
    'The cost. Each sum moves one pointer one place, and they start n − 1 places apart, so there are at most n − 1 sums: O(n) time and O(1) memory. Trying every pair is O(n²) time. The hash map way works on unsorted numbers in O(n) time, but needs O(n) memory.',
    'Edge cases. An empty array sets `right` to −1 and a single number sets it to 0, so `left < right` is false at once and the answer is no pair. Negative numbers need no special care, as long as the array is sorted.',
    'Unsorted input. Sort a copy first, which costs O(n log n): `numbers.slice().sort((a, b) => a - b)`. The plain `sort()` without a comparator compares numbers as text, so it puts 10 before 9. Sorting moves the numbers away from their positions, so if positions in the original array are wanted, use the hash map way.',
    'The same shape turns an array round in place: swap the elements at `left` and `right` and move both inwards. And three numbers with a target sum become n pair problems: fix the first with a loop and run two pointers on the rest, O(n²) instead of O(n³).',
  ],

  figures: [
    {
      figure: 'pair-pointers',
      caption:
        'The search for two numbers that add up to 10 in [1, 3, 4, 6, 8, 11]. Each row is one sum. The numbers outside the pointers are crossed out, one more after every sum, until 4 + 6 = 10.',
    },
  ],

  walkthrough: {
    intro: 'The pair search again, written without a function and printing every sum, so you can follow which pointer moves and why.',
    code: {
      javascript: `const numbers = [1, 3, 4, 6, 8, 11]
const target = 10
let left = 0
let right = numbers.length - 1

while (left < right) {
  const sum = numbers[left] + numbers[right]
  console.log(numbers[left] + ' + ' + numbers[right] + ' = ' + sum)
  if (sum === target) {
    break
  }
  if (sum < target) {
    left = left + 1
  } else {
    right = right - 1
  }
}
console.log('left ' + left + ', right ' + right)
`,
    },
    steps: [
      { lines: [1, 2], text: 'Six sorted numbers and the target sum, 10.' },
      { lines: [3, 4], text: '`left` starts at index 0, on the smallest number, and `right` at index 5, the last index, on the largest.' },
      { lines: [6], text: 'The loop runs while `left` is to the left of `right`.' },
      { lines: [7, 9], text: 'Add the two numbers the pointers are on and print the sum: 1 + 11 = 12. It is not the target.' },
      { lines: [12, 15], text: '12 is bigger than 10, so the else branch moves `right` down to index 4. Even 1 is too much with 11.' },
      { lines: [7, 13], text: 'Next, 1 + 8 = 9 is too small, so `left` moves up to index 1. Even 8 is not enough with 1.' },
      { lines: [7, 15], text: 'Then 3 + 8 = 11 moves `right` down to index 3, and 3 + 6 = 9 moves `left` up to index 2.' },
      { lines: [7, 10], text: 'Now 4 + 6 = 10, the target. `break` leaves the loop with the pointers still on the pair.' },
      { lines: [18], text: 'Print where the pointers stopped: index 2 and index 3. Five sums were enough.' },
    ],
    output: ['1 + 11 = 12', '1 + 8 = 9', '3 + 8 = 11', '3 + 6 = 9', '4 + 6 = 10', 'left 2, right 3'],
  },

  complexity: {
    time: {
      summary: 'Each sum rules out one number for good, so at most n − 1 sums for n numbers.',
      best: 'The smallest and the largest number add up to the target: one sum, and the search is over.',
      average: 'The pointers usually travel a good part of the way: a number of sums in step with n.',
      worst: 'There is no pair: the pointers meet after n − 1 sums.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Each time round the loop, one pointer moves one place towards the other.',
        'They start n − 1 places apart and stop when they meet: at most n − 1 times round.',
        'Trying every pair instead can take n × (n − 1) ÷ 2 sums, which is O(n²).',
      ],
    },
    space: {
      summary: 'Two indexes and a sum, however long the array is.',
      growth: 'constant',
      why: [
        '`left`, `right` and `sum` are single values; the array is the input, so it is not counted.',
        'Sorting a copy first, when the numbers are not sorted, would add O(n) memory for the copy.',
      ],
    },
  },

  prosCons: {
    pros: [
      'One pass: at most n − 1 sums, where trying every pair can take n × (n − 1) ÷ 2.',
      'No extra memory: two indexes and a sum, however long the array is.',
      'The same walk checks palindromes and turns arrays round in place.',
    ],
    cons: [
      'It needs the numbers sorted, and sorting first costs O(n log n) and loses their positions.',
      'It finds one pair; listing every pair, with repeated numbers, needs extra care.',
      'It only fits problems where each check tells you which end to give up.',
    ],
  },

  mistakes: [
    {
      title: 'Using it on numbers that are not sorted',
      text: 'Each safe move relies on `right` being on the largest number left and `left` on the smallest. On unsorted numbers that is false, and the search can step past the answer: here 4 + 6 = 10 exists, but the pointers miss it. Sort a copy first.',
      wrong: {
        javascript: `const numbers = [3, 8, 1, 6, 4]
let left = 0
let right = numbers.length - 1
let answer = 'no pair'
while (left < right) {
  const sum = numbers[left] + numbers[right]
  if (sum === 10) {
    answer = numbers[left] + ' and ' + numbers[right]
    break
  }
  if (sum < 10) {
    left = left + 1
  } else {
    right = right - 1
  }
}
console.log(answer)
`,
      },
      right: {
        javascript: `const numbers = [3, 8, 1, 6, 4].slice().sort((a, b) => a - b)
let left = 0
let right = numbers.length - 1
let answer = 'no pair'
while (left < right) {
  const sum = numbers[left] + numbers[right]
  if (sum === 10) {
    answer = numbers[left] + ' and ' + numbers[right]
    break
  }
  if (sum < 10) {
    left = left + 1
  } else {
    right = right - 1
  }
}
console.log(answer)
`,
      },
    },
    {
      title: 'Letting the pointers meet',
      text: 'With `left <= right` the loop runs once more when both pointers are on the same element, and adds that number to itself. In [2, 5, 9] with a target of 10 it reports 5 and 5, though there is only one 5. Stop as soon as the pointers meet.',
    },
    {
      title: 'Moving the wrong pointer',
      text: 'When the sum is too small it must grow, so give up the small number: move `left` up. Moving `right` down makes the next sum even smaller, and the real pair can be stepped over.',
    },
  ],

  applications: [
    {
      title: 'Two prices for a budget',
      text: 'With prices sorted from cheapest to dearest, finding two items that cost exactly a gift card’s value is the pair problem. The two that come closest without going over are found the same way.',
    },
    {
      title: 'Turning things round in place',
      text: 'Reversing an array without making a second copy swaps the two ends and steps both pointers inwards until they meet, using the same tiny memory for any length.',
    },
    {
      title: 'Checking palindromes',
      text: 'Checking whether a word or a number such as 12321 reads the same both ways compares characters from both ends and stops at the first pair that differs.',
    },
  ],

  interview: [
    {
      id: 'two-pointers-opposite-ends-safe',
      level: 'beginner',
      type: 'concept',
      question: 'In the search for a pair with a target sum in a sorted array, why is it safe to move the left pointer up when the sum is too small?',
      expects:
        'The right pointer is on the largest number still in play. If even that is not enough with the left number, no remaining number is, so the left number can be dropped. The mirror argument covers moving right down when the sum is too big.',
      approach: 'Ask what the largest possible partner of the left number is, and whether that partner is enough.',
      steps: [
        'The array is sorted, so the number at `right` is the largest one not yet ruled out.',
        'Every other partner still in play is no bigger, so its sum with `numbers[left]` is also below the target.',
        'So `numbers[left]` is in no pair that works, and moving `left` up loses nothing.',
      ],
      why: 'Sorted order lets one comparison speak for a whole group of pairs, so most pairs are skipped without being checked.',
      alternatives: [],
      hints: ['Which number is the biggest partner the left number could have?', 'If that partner is not enough, what about the smaller ones?'],
      followUps: ['Why must the loop stop when the pointers meet?'],
    },
    {
      id: 'two-pointers-opposite-ends-triple',
      level: 'advanced',
      type: 'coding',
      question: 'Given a sorted array and a target, return true if three different elements add up to the target, and false if not. Do better than trying every three. Write it as `hasTriple(numbers, target)`.',
      expects:
        'Fix the first number with a loop, then run two pointers from opposite ends on the numbers after it, looking for the rest of the target. O(n²) time instead of O(n³), and O(1) memory.',
      approach: 'Turn the three-number question into many two-number questions, which two pointers already answer in one pass each.',
      steps: [
        'For each `first` index, set `left` just after it and `right` on the last index.',
        'While `left < right`, add the three numbers. Return true on the target, move `left` up if too small and `right` down if too big.',
        'If no `first` finds a match, return false.',
      ],
      code: {
        javascript: `function hasTriple(numbers, target) {
  for (let first = 0; first < numbers.length - 2; first++) {
    let left = first + 1
    let right = numbers.length - 1
    while (left < right) {
      const sum = numbers[first] + numbers[left] + numbers[right]
      if (sum === target) {
        return true
      }
      if (sum < target) {
        left = left + 1
      } else {
        right = right - 1
      }
    }
  }
  return false
}

console.log(hasTriple([1, 2, 4, 7, 11], 13))
console.log(hasTriple([1, 2, 4, 7, 11], 30))
`,
      },
      why: 'With the first number fixed, the other two must add up to target minus it, which is the pair problem on a sorted stretch: n − 1 sums at most, n times over.',
      complexity: { time: 'O(n²).', space: 'O(1).' },
      alternatives: ['Brute force over every three: O(n³).'],
      hints: ['What if one of the three numbers were already chosen?', 'The rest is the pair problem on the numbers after it.'],
      run: {
        kind: 'function',
        functionName: 'hasTriple',
        starter: {
          javascript: `function hasTriple(numbers, target) {
  // Return true if three different elements of the sorted array add up to target.
  return false
}
`,
        },
        tests: [
          { args: [[1, 2, 4, 7, 11], 13], returns: true },
          { args: [[1, 2, 4, 7, 11], 30], returns: false },
          { args: [[], 0], returns: false },
          { args: [[5, 5], 10], returns: false },
          { args: [[3, 3, 3], 9], returns: true },
          { args: [[-4, -1, 0, 2, 5], 0], returns: true },
        ],
      },
      followUps: ['How would you list every such triple once each?'],
    },
    {
      id: 'two-pointers-opposite-ends-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this print, and why is the letter c never moved?',
      snippet: {
        javascript: `const letters = ['a', 'b', 'c', 'd', 'e']
let left = 0
let right = letters.length - 1
let swaps = 0
while (left < right) {
  const held = letters[left]
  letters[left] = letters[right]
  letters[right] = held
  left = left + 1
  right = right - 1
  swaps = swaps + 1
}
console.log(letters.join(''))
console.log(swaps)
`,
      },
      expects:
        'It turns the array round in place: a swaps with e, then b with d. Then both pointers are on the c and the loop stops, because the middle of an odd-length array is already in place. It prints edcba, then 2.',
      approach: 'Write down left, right and the array after each time round the loop.',
      steps: [
        'left 0, right 4: swap a and e.',
        'left 1, right 3: swap b and d.',
        'left 2, right 2: the loop stops, so c stays in the middle. It prints edcba, then 2.',
      ],
      why: 'Each swap puts two letters in their final places, so n letters need n ÷ 2 swaps, rounded down.',
      alternatives: [],
      hints: ['How many times can the loop run before left reaches right?', 'Where does the middle letter belong in the reversed word?'],
      followUps: ['Why is `held` needed for the swap?'],
    },
  ],

  exercises: [
    {
      id: 'two-pointers-opposite-ends-pair-indexes',
      title: 'Where is the pair?',
      level: 'beginner',
      kind: 'function',
      functionName: 'pairIndexes',
      prompt: [
        'Write a function `pairIndexes(numbers, target)`. `numbers` is sorted from smallest to largest. Return the indexes of two different elements that add up to `target`, smaller index first, or `[]` if there are none. Every test has at most one such pair.',
      ],
      examples: [
        { input: 'pairIndexes([1, 3, 4, 6, 8, 11], 10)', output: '[2, 3]', note: '4 is at index 2 and 6 is at index 3.' },
        { input: 'pairIndexes([1, 2, 4, 7], 4)', output: '[]', note: '2 + 2 would need two 2s.' },
      ],
      constraints: ['numbers holds 0 to 10 whole numbers from −50 to 50, sorted from smallest to largest.', 'One element cannot be used twice.'],
      starter: {
        javascript: `function pairIndexes(numbers, target) {
  return []
}
`,
      },
      tests: [
        { args: [[1, 3, 4, 6, 8, 11], 10], returns: [2, 3] },
        { args: [[], 5], returns: [] },
        { args: [[7], 14], returns: [] },
        { args: [[2, 5, 5, 9], 10], returns: [1, 2] },
        { args: [[-5, -2, 0, 3, 7], 1], returns: [1, 3] },
        { args: [[1, 2, 4, 7], 4], returns: [] },
      ],
      hints: [
        'Start one index at each end of the array.',
        'If the sum is too small, which of the two numbers can never be part of the answer?',
        'Move `left` up when the sum is below the target and `right` down when it is above. Stop when `left` is no longer less than `right`.',
      ],
      solutions: [
        {
          title: 'Two pointers from both ends',
          code: {
            javascript: `function pairIndexes(numbers, target) {
  let left = 0
  let right = numbers.length - 1
  while (left < right) {
    const sum = numbers[left] + numbers[right]
    if (sum === target) {
      return [left, right]
    }
    if (sum < target) {
      left = left + 1
    } else {
      right = right - 1
    }
  }
  return []
}
`,
          },
          explanation:
            'Each sum rules out the left number when it is too small and the right number when it is too big, so one walk from both ends finds the pair or proves there is none.',
          complexity: { time: 'O(n): at most n − 1 sums.', space: 'O(1).' },
        },
        {
          title: 'Brute force: every pair',
          code: {
            javascript: `function pairIndexes(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) {
        return [i, j]
      }
    }
  }
  return []
}
`,
          },
          explanation:
            'Try each pair once, with `j` after `i`, and stop at the first that adds up. Easy to trust, but it can take n × (n − 1) ÷ 2 sums.',
          complexity: { time: 'O(n²).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'two-pointers-opposite-ends-squares',
      title: 'Squares in order',
      level: 'intermediate',
      kind: 'function',
      functionName: 'sortedSquares',
      prompt: [
        'Write a function `sortedSquares(numbers)`. `numbers` is sorted from smallest to largest and may hold negative numbers. Return a new array of the square of each number (the number times itself), sorted from smallest to largest. -4 squared is 16, so it belongs after 3 squared, 9.',
      ],
      examples: [
        { input: 'sortedSquares([-4, -1, 0, 3, 10])', output: '[0, 1, 9, 16, 100]' },
        { input: 'sortedSquares([-7, -3, -1])', output: '[1, 9, 49]', note: 'All negative: the order turns round.' },
      ],
      constraints: ['numbers holds 0 to 10 whole numbers from −100 to 100, sorted from smallest to largest.'],
      starter: {
        javascript: `function sortedSquares(numbers) {
  const squares = []
  for (const number of numbers) {
    squares.push(number * number)
  }
  return squares
}
`,
      },
      tests: [
        { args: [[-4, -1, 0, 3, 10]], returns: [0, 1, 9, 16, 100] },
        { args: [[]], returns: [] },
        { args: [[5]], returns: [25] },
        { args: [[-3, -3, 2]], returns: [4, 9, 9] },
        { args: [[-7, -3, -1]], returns: [1, 9, 49] },
        { args: [[1, 2, 3]], returns: [1, 4, 9] },
      ],
      hints: [
        'The starter is right when no number is negative. Which numbers break it?',
        'The largest square comes from the first number or the last one.',
        'Fill the new array from its last place backwards: put the bigger of the two end squares there and move that pointer inwards.',
      ],
      solutions: [
        {
          title: 'Two pointers, filling from the back',
          code: {
            javascript: `function sortedSquares(numbers) {
  const squares = new Array(numbers.length)
  let left = 0
  let right = numbers.length - 1
  for (let place = numbers.length - 1; place >= 0; place--) {
    const leftSquare = numbers[left] * numbers[left]
    const rightSquare = numbers[right] * numbers[right]
    if (leftSquare > rightSquare) {
      squares[place] = leftSquare
      left = left + 1
    } else {
      squares[place] = rightSquare
      right = right - 1
    }
  }
  return squares
}
`,
          },
          explanation:
            'The numbers furthest from zero sit at the two ends, so the largest square left is at `left` or at `right`. Each step writes the bigger one into the last empty place and moves that pointer in.',
          complexity: { time: 'O(n).', space: 'O(n) for the new array, which is the answer itself.' },
        },
        {
          title: 'Square everything, then sort',
          code: {
            javascript: `function sortedSquares(numbers) {
  const squares = []
  for (const number of numbers) {
    squares.push(number * number)
  }
  return squares.sort((a, b) => a - b)
}
`,
          },
          explanation:
            'Square every number, then sort the squares with a comparator so they are compared as numbers. Short and correct, but the sort costs more than one pass.',
          complexity: { time: 'O(n log n) for the sort.', space: 'O(n) for the new array.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'pair-sum',
    input: { numbers: [1, 3, 4, 6, 8, 11], target: 10, method: 'pointers' },
    intro: 'The pair search on the six numbers from the lesson, with a target of 10. Watch which pointer moves after each sum, and the numbers outside the pointers being crossed out one at a time.',
  },

  experiment: {
    visualizer: 'pair-sum',
    intro: 'Change the sorted numbers, the target and the way. The counts at the end compare both ways on the same numbers.',
    tasks: [
      'Switch to brute force on the same six numbers. Predict how many sums it needs to find 4 and 6, then check.',
      'Use the numbers 1 to 10 with a target of 19. Predict the number of sums for each way, then run both.',
      'Use 1, 2, 4 and 7 with a target of 4. Predict where `left` and `right` are when the search gives up.',
      'Use a single number, 7, with a target of 14. Predict how many sums are worked out.',
    ],
  },

  quiz: [
    {
      id: 'two-pointers-opposite-ends-quiz-sums',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const numbers = [2, 4, 5, 7, 9]
let left = 0
let right = numbers.length - 1

while (left < right) {
  const sum = numbers[left] + numbers[right]
  console.log(sum)
  if (sum === 12) {
    break
  }
  if (sum < 12) {
    left = left + 1
  } else {
    right = right - 1
  }
}
`,
      },
      answer: ['11', '13', '11', '12'],
      why: '2 + 9 = 11 is too small, so `left` moves to 4. 4 + 9 = 13 is too big, so `right` moves to 7. 4 + 7 = 11 moves `left` to 5, and 5 + 7 = 12 stops the loop.',
    },
    {
      id: 'two-pointers-opposite-ends-quiz-safe',
      type: 'choice',
      question: 'In [1, 3, 4, 6, 8, 11] with a target of 10, `left` is on 1 and `right` is on 8: the sum is 9. Why is it safe to move `left` up?',
      options: [
        { text: '8 is the largest number still in play, so every pair with 1 adds up to at most 9.', correct: true, why: 'Even the largest partner left is not enough for 1, so 1 can be ruled out for good.' },
          { text: '8 is too big, so it has to be ruled out first.', why: 'The sum is too small, not too big. Ruling out 8 would make the next sum smaller still.' },
        { text: '`left` always moves before `right` does.', why: 'The pointers do not take turns. Too small moves `left`, too big moves `right`.' },
      ],
    },
    {
      id: 'two-pointers-opposite-ends-quiz-meet',
      type: 'bug',
      question: 'There is only one 5 in [2, 5, 9], so this should print no pair. It prints [5, 5]. Which line is wrong?',
      code: {
        javascript: `function pairWithSum(numbers, target) {
  let left = 0
  let right = numbers.length - 1
  while (left <= right) {
    const sum = numbers[left] + numbers[right]
    if (sum === target) {
      return [numbers[left], numbers[right]]
    }
    if (sum < target) {
      left = left + 1
    } else {
      right = right - 1
    }
  }
  return 'no pair'
}

console.log(pairWithSum([2, 5, 9], 10))
`,
      },
      line: 4,
      fixed: {
        javascript: `function pairWithSum(numbers, target) {
  let left = 0
  let right = numbers.length - 1
  while (left < right) {
    const sum = numbers[left] + numbers[right]
    if (sum === target) {
      return [numbers[left], numbers[right]]
    }
    if (sum < target) {
      left = left + 1
    } else {
      right = right - 1
    }
  }
  return 'no pair'
}

console.log(pairWithSum([2, 5, 9], 10))
`,
      },
      fixedPrints: ['no pair'],
      why: 'After 2 + 9 and 2 + 5, both pointers are on the 5. With `<=` the loop runs once more and adds the 5 to itself. A pair needs two different elements, so the loop must stop when they meet.',
    },
    {
      id: 'two-pointers-opposite-ends-quiz-move',
      type: 'blank',
      question: 'Fill in the gap so that this finds two numbers that add up to 14 and prints 3 and 11.',
      code: {
        javascript: `const numbers = [1, 3, 4, 6, 8, 11]
let left = 0
let right = numbers.length - 1

while (left < right) {
  const sum = numbers[left] + numbers[right]
  if (sum === 14) {
    break
  }
  if (sum < 14) {
    ___
  } else {
    right = right - 1
  }
}
console.log(numbers[left] + ' and ' + numbers[right])
`,
      },
      answers: ['left = left + 1', 'left=left+1', 'left++', 'left += 1', 'left+=1'],
      prints: ['3 and 11'],
      why: 'A sum that is too small rules out the smaller number, so `left` moves up: 1 + 11 = 12 is too small, and 3 + 11 is 14.',
    },
    {
      id: 'two-pointers-opposite-ends-quiz-count',
      type: 'choice',
      question: 'For 10 sorted numbers, at most how many sums does trying every pair need, and at most how many do two pointers need?',
      options: [
        { text: '45 and 9', correct: true, why: 'Every pair is 10 × 9 ÷ 2 = 45. Two pointers rule out one number per sum, starting 9 places apart.' },
        { text: '90 and 9', why: '90 counts every pair twice, as 1 with 3 and as 3 with 1. Each pair is checked once: 45.' },
        { text: '45 and 5', why: 'Two pointers do not halve the numbers: each sum rules out just one, so up to 9 sums.' },
      ],
    },
    {
      id: 'two-pointers-opposite-ends-quiz-fits',
      type: 'choice',
      question: 'Which of these questions is a good fit for two pointers from opposite ends?',
      options: [
        { text: 'Is there a pair in a sorted list of prices that adds up to exactly 50?', correct: true, why: 'Sorted input and a question about a pair: each sum tells you which end to give up.' },
        { text: 'What is the largest number in a list that is not sorted?', why: 'One pass with one index does it. A second pointer adds nothing.' },
        { text: 'Which two numbers in an unsorted list add up to 50, and at which positions?', why: 'Sorting would lose the positions. A hash map of the numbers seen so far answers it in one pass.' },
        { text: 'How many times does each word appear in a text?', why: 'That is a frequency count, a job for a hash map, not a question about pairs or ends.' },
      ],
    },
  ],

  takeaways: [
    'Two pointers keep two positions in the same array; from opposite ends, they start on the first and last elements and move towards each other.',
    'On sorted numbers, a sum that is too small rules out the left number and one that is too big rules out the right one, so no answer is skipped.',
    'At most n − 1 sums: O(n) time and O(1) memory, where trying every pair is O(n²).',
    'Stop when the pointers meet: one element cannot pair with itself.',
    'Look for sorted input, a question about pairs or both ends, and a need for no extra memory.',
  ],

  related: [
    { lesson: 'two-pointers-same-direction', why: 'Two pointers that start together and move the same way, one reading and one writing.' },
    { lesson: 'string-operations', why: 'The palindrome check, the first walk from both ends you met.' },
    { lesson: 'hashing-patterns', why: 'Finding a pair with a target sum in numbers that are not sorted, with a hash map.' },
    { lesson: 'binary-search', why: 'Another way of using sorted order to rule numbers out without looking at them.' },
  ],
}
