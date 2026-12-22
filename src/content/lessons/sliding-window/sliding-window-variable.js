// Lesson 2 of "Sliding window". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'sliding-window-variable',
  module: 'sliding-window',
  title: 'Sliding window: growing and shrinking',
  summary:
    'A window that grows at its end and shrinks from its start finds the longest or shortest stretch that follows a rule, and because neither end ever moves back, it takes about 2n moves.',

  terms: [
    {
      term: 'variable-size window',
      meaning: 'A sliding window whose length changes: it grows at its end and shrinks from its start, so that it keeps following a rule.',
    },
    {
      term: 'substring',
      meaning: 'A part of a string made of characters that sit next to each other, in order: ana is a substring of banana, but bnn is not.',
    },
  ],

  intro: [
    'In the last lesson the window always held k items. Many questions do not fix the length. They ask for the longest stretch that follows a rule, such as no repeated letter, or the shortest stretch that reaches a goal, such as a total of at least 7.',
    'So now the window grows and shrinks. Its two ends are two pointers moving the same way, as in the two pointers lessons, and neither ever moves backwards. That one fact keeps the work down to about two moves for each item.',
  ],

  why: [
    'The longest stretch of a string with no repeated letter can be found by brute force: start at every position and read on until a letter repeats. For n letters that are all different, that reads n + (n − 1) + ... + 1 characters, about n² ÷ 2: 351 for the 26 letters of the alphabet.',
    'Most of that reading is repeated. After reading abc from position 0, brute force starts again at position 1 and reads bc a second time. A window that only ever moves forward never reads anything twice.',
  ],

  analogy: [
    'You are back watching the goods train, but this time it has stopped in front of a long window with a curtain at each side. Each wagon is painted one colour. Your rule: never have two wagons of the same colour in view. You want the widest view you can get.',
    'You draw back the right curtain to show one more wagon. If its colour is already in view, you pull the left curtain across, hiding wagons from the left, until the earlier wagon of that colour is hidden. Then you count the wagons in view and draw back the right curtain again.',
    'Both curtains only ever move to the right, so each wagon is shown once and hidden at most once.',
  ],

  beginner: [
    'A **variable-size window** is a sliding window whose length changes. It grows at its end, one item at a time, and shrinks from its start whenever it breaks the rule.',
    'The first example looks for the longest **substring** with no repeated character. A substring is a part of a string made of characters that sit next to each other: ana is a substring of banana, but bnn is not, because those letters are not next to each other.',
    'To know at once whether a character is already in the window, keep the window’s characters in a hash set: `has` checks, `add` puts a character in, and `delete` takes one out.',
    {
      type: 'code',
      code: {
        javascript: `function longest(text) {
  const inWindow = new Set()
  let start = 0
  let best = 0
  for (let end = 0; end < text.length; end++) {
    while (inWindow.has(text[end])) {
      inWindow.delete(text[start])
      start++
    }
    inWindow.add(text[end])
    best = Math.max(best, end - start + 1)
  }
  return best
}

console.log(longest('abcabcbb'))
`,
      },
      caption: 'Prints 3.',
    },
    {
      type: 'list',
      ordered: true,
      items: [
        'a, b and c come in one by one. Nothing repeats, so the window grows to abc, 3 long.',
        'The second a is already inside. The first a leaves and `start` moves to 1; now the new a can come in: bca.',
        'The same happens for the next b and c: the window becomes cab, then abc, still 3 long.',
        'The next b is inside. a leaves, but b is still inside, so b leaves too: `start` moves twice, and the window is cb.',
        'The last b is inside again. c and b leave, and the window is just b.',
        'The longest window seen was 3 long, so the answer is 3.',
      ],
    },
    'Count the moves: `end` moved 8 times and `start` 7 times, 15 moves in all. Brute force, starting again at every position and reading on until a repeat, reads 25 characters of the same text.',
    'The second example wants the shortest stretch of positive numbers whose sum is at least a target. The rule works the other way round: grow the window until its sum reaches the target, then shrink it from the start while it still does, noting each length. In [2, 3, 1, 2, 4, 3] with a target of 7 the shortest is 4 and 3, two numbers. The code, line by line, below follows it.',
    'This only works because the numbers are positive. Adding a number always makes the sum bigger and taking one away always makes it smaller. So while the sum is too small the only hope is to grow, and once it is big enough, shrinking is the only way to find something shorter.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the train',
      text: '`end` is the right curtain and `start` is the left one. Drawing back the right curtain grows the view; pulling the left one across shrinks it. Neither curtain ever goes back, which is why the whole train is seen in about two moves per wagon.',
    },
  ],

  technical: [
    'The shape. For each `end`, add the new item. Then, while the window breaks the rule, remove the item at `start` and move `start` on. A longest-window question records the length after the shrinking, when the window follows the rule again. A shortest-window question records inside the shrinking loop, while the window still reaches the goal.',
    'Why `start` never has to go back. If the window from `start` to `end` holds a repeated character, so does every longer window with the same end, so no answer can begin further left. For the shortest sum, a window that already reaches the target cannot be beaten by one that begins further left, because that one is longer.',
    'Why it is O(n). There is a loop inside a loop, but the inner loop moves `start`, which only goes forward and never past `end` + 1. So in the whole run the inner loop runs at most n times in all, not n times for each `end`. With `end` moving n times, that is at most 2n moves. To find the cost, count the moves, not the loops.',
    'The Set. `has`, `add` and `delete` on a hash set take constant time on average, so each move costs a fixed amount. The Set holds at most one of each different character: never more than n, and never more than the number of different characters that can appear.',
    'Edge cases. An empty string gives 0; one letter again and again gives 1; a string with no repeats gives its own length, and `start` never moves. Comparisons are case-sensitive and spaces count, so A and a are different, and a space is a character like any other.',
    'When it fails. With negative numbers, taking a number away can make the sum bigger, so shrinking is no longer safe. In [3, −2, 5] with a target of 5, the window stops at all 3 numbers, but 5 on its own is enough. A different method is needed there; running totals, from a later lesson, are a common starting point.',
    'A quicker shrink. Instead of moving `start` one place at a time, a hash map from each character to the last index it was seen at lets `start` jump straight past the earlier copy: `start = Math.max(start, last.get(char) + 1)`. There are fewer moves, but the growth is the same, O(n).',
  ],

  figures: [
    {
      figure: 'window-grow-shrink',
      caption:
        'The window over abcabcbb at four moments. It grows to abc; a second a makes it shrink by one from the start; the next b makes it shrink by two. Both ends only ever move right.',
    },
  ],

  walkthrough: {
    intro: 'The shortest stretch of positive numbers with a sum of at least 7, printing every window that reaches the target before it shrinks.',
    code: {
      javascript: `const numbers = [2, 3, 1, 2, 4, 3]
const target = 7
let start = 0
let sum = 0
let shortest = Infinity

for (let end = 0; end < numbers.length; end++) {
  sum = sum + numbers[end]
  while (sum >= target) {
    console.log(start + ' to ' + end + ': ' + sum)
    shortest = Math.min(shortest, end - start + 1)
    sum = sum - numbers[start]
    start = start + 1
  }
}
console.log(shortest)
`,
    },
    steps: [
      { lines: [1, 2], text: 'Six positive numbers and the target: a stretch whose sum is at least 7.' },
      { lines: [3, 5], text: 'The window starts empty: `start` at 0, sum 0. `shortest` starts at `Infinity`, bigger than any real length, so the first window found always beats it.' },
      { lines: [7, 8], text: '`end` grows the window one number at a time. After 2, 3 and 1 the sum is 6: not enough yet.' },
      { lines: [9, 11], text: 'The 2 at `end` 3 makes the sum 8, which reaches 7. Print the window, 0 to 3, and note its length, 4.' },
      { lines: [12, 13], text: 'Shrink: take away the 2 at `start` and move `start` to 1. The sum is now 6, too small, so the inner loop stops.' },
      { lines: [8, 13], text: 'At `end` 4, 4 comes in: 10. The window 1 to 4 is 4 long. Shrinking it to 2 to 4 still gives 7, 3 long. One more shrink drops the sum to 6.' },
      { lines: [8, 13], text: 'At `end` 5, 3 comes in: 9. The window 3 to 5 is 3 long, and shrinking it to 4 to 5 still gives 7, 2 long. One more shrink drops the sum to 3.' },
      { lines: [16], text: 'Print the shortest length found: 2, the stretch 4 and 3.' },
    ],
    output: ['0 to 3: 8', '1 to 4: 10', '2 to 4: 7', '3 to 5: 9', '4 to 5: 7', '2'],
  },

  complexity: {
    time: {
      summary: '`end` moves n times and `start` at most n times, never back: at most 2n moves, each a constant-time Set operation on average.',
      best: 'No character repeats: `start` never moves, so there are n moves in all.',
      average: 'Somewhere between n and 2n moves.',
      worst: 'One character again and again: `start` moves almost every time, about 2n moves.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The outer loop moves `end` once each time round: n times.',
        '`start` only moves forward and never passes `end` + 1, so the inner loop runs at most n times in the whole run.',
        'Brute force, starting again at every position, can read about n² ÷ 2 characters.',
      ],
    },
    space: {
      summary: 'The Set holds the window’s characters: at most one of each different character.',
      growth: 'linear',
      why: [
        'In the worst case, a string with no repeats, the Set ends up holding all n characters.',
        'When only a few different characters can appear, such as the 26 small letters, it never holds more than that many.',
        'The shortest-sum version needs only a sum and two indexes: O(1).',
      ],
    },
  },

  prosCons: {
    pros: [
      'O(n) time, where brute force from every start is O(n²) or worse.',
      'Each item comes into the window once and leaves at most once.',
      'The same shape answers many longest-stretch and shortest-stretch questions.',
    ],
    cons: [
      'It needs a rule that shrinking can repair: sums with negative numbers break it.',
      'Recording the answer in the wrong place, after or during the shrink, is an easy mistake.',
      'The Set or map costs memory for what is inside the window.',
    ],
  },

  mistakes: [
    {
      title: 'Shrinking with if instead of while',
      text: 'One step of shrinking is not always enough: the repeated character may be deep inside the window. In abcbd, the second b is found while the window is abc, and removing only a leaves bc, which still holds b. The window then counts bcbd as 4 long.',
      wrong: {
        javascript: `function longest(text) {
  const inWindow = new Set()
  let start = 0
  let best = 0
  for (let end = 0; end < text.length; end++) {
    if (inWindow.has(text[end])) {
      inWindow.delete(text[start])
      start++
    }
    inWindow.add(text[end])
    best = Math.max(best, end - start + 1)
  }
  return best
}

console.log(longest('abcbd'))
`,
      },
      right: {
        javascript: `function longest(text) {
  const inWindow = new Set()
  let start = 0
  let best = 0
  for (let end = 0; end < text.length; end++) {
    while (inWindow.has(text[end])) {
      inWindow.delete(text[start])
      start++
    }
    inWindow.add(text[end])
    best = Math.max(best, end - start + 1)
  }
  return best
}

console.log(longest('abcbd'))
`,
      },
    },
    {
      title: 'Moving the start without removing its character',
      text: 'Moving `start` on without `inWindow.delete(text[start])` leaves old characters in the Set. Later they look like repeats although they are no longer in the window, and the answer comes out too small.',
    },
    {
      title: 'Using it on sums with negative numbers',
      text: 'With a negative number in the list, taking a number away from the window can make its sum bigger. In [3, −2, 5] with a target of 5, the window method answers 3, but 5 on its own is 1 number. Check that adding always grows and removing always shrinks before choosing this method.',
    },
  ],

  applications: [
    {
      title: 'Your fastest kilometre',
      text: 'A running app that records how far you went each second can find your fastest kilometre as the shortest stretch of seconds whose distances add up to at least 1,000 metres. Distances are never negative, so the window method works.',
    },
    {
      title: 'The shortest snippet with every search word',
      text: 'Finding the smallest part of a page that contains every word you searched for is a variable-size window over the words of the page, with a hash map counting how many search words are inside it.',
    },
  ],

  interview: [
    {
      id: 'sliding-window-variable-linear',
      level: 'intermediate',
      type: 'concept',
      question: 'The longest-substring code has a while loop inside a for loop. Why is it O(n) and not O(n²)?',
      expects:
        'The inner loop moves `start`, and `start` only moves forward and never passes `end` + 1, so across the whole run it moves at most n times. Together with the n moves of `end`, that is at most 2n moves, each O(1) on average with a hash set.',
      approach: 'Count how many times each pointer can move in the whole run, not how many times the inner loop can run for one value of `end`.',
      steps: [
        '`end` moves n times, once per time round the outer loop.',
        'Each time round the inner loop, `start` moves one place forward, and it never moves back.',
        '`start` cannot pass `end` + 1, so it moves at most n times in total.',
        'At most 2n moves, each doing a constant amount of work: O(n).',
      ],
      why: 'Nested loops multiply only when the inner loop starts again from scratch. Here it carries on from where it stopped.',
      alternatives: [],
      hints: ['Does `start` ever go back?', 'What is the most `start` can move in the whole run?'],
      followUps: ['Can you make `start` jump instead of stepping?'],
    },
    {
      id: 'sliding-window-variable-shortest',
      level: 'intermediate',
      type: 'coding',
      question: 'Given an array of positive numbers and a target, return the length of the shortest stretch of numbers in a row whose sum is at least the target, or 0 if there is none. Write it as `shortestStretch(numbers, target)`.',
      expects:
        'A variable-size window: add `numbers[end]`, then while the sum reaches the target, record the length and shrink from the start. O(n) time, O(1) memory. A good answer says why positive numbers matter.',
      approach: 'Grow until the goal is met, then shrink while it is still met, recording each length.',
      steps: [
        'Keep `start`, `sum` and `shortest`, which starts at `Infinity`.',
        'For each `end`, add `numbers[end]` to the sum.',
        'While the sum is at least the target, record `end - start + 1`, take away `numbers[start]` and move `start` on.',
        'Return 0 if `shortest` is still `Infinity`, otherwise `shortest`.',
      ],
      code: {
        javascript: `function shortestStretch(numbers, target) {
  let start = 0
  let sum = 0
  let shortest = Infinity
  for (let end = 0; end < numbers.length; end++) {
    sum = sum + numbers[end]
    while (sum >= target) {
      shortest = Math.min(shortest, end - start + 1)
      sum = sum - numbers[start]
      start++
    }
  }
  if (shortest === Infinity) {
    return 0
  }
  return shortest
}

console.log(shortestStretch([2, 3, 1, 2, 4, 3], 7))
`,
      },
      why: 'With positive numbers, every window that ends at `end` and reaches the target is found by shrinking, and a window that begins further left would only be longer.',
      complexity: { time: 'O(n).', space: 'O(1).' },
      alternatives: ['Brute force: from every start, add numbers until the target is reached. O(n²) time.'],
      hints: ['When should the window shrink?', 'Where do you record the length: before or after shrinking?'],
      run: {
        kind: 'function',
        functionName: 'shortestStretch',
        starter: {
          javascript: `function shortestStretch(numbers, target) {
  // Return the length of the shortest run of numbers in a row with a sum of at least target, or 0.
  return 0
}
`,
        },
        tests: [
          { args: [[2, 3, 1, 2, 4, 3], 7], returns: 2 },
          { args: [[], 5], returns: 0 },
          { args: [[1, 1, 1], 5], returns: 0 },
          { args: [[8], 5], returns: 1 },
          { args: [[1, 2, 3, 4, 5], 11], returns: 3 },
          { args: [[1, 4, 4], 4], returns: 1 },
        ],
      },
      followUps: ['What breaks if the numbers can be negative?'],
    },
    {
      id: 'sliding-window-variable-at-most-two',
      level: 'intermediate',
      type: 'scenario',
      question: 'Describe, in steps, how to find the longest substring that uses at most two different characters.',
      expects:
        'A variable-size window with a hash map counting each character inside it. Grow at the end; while the map holds more than two characters, shrink from the start, deleting a character from the map when its count reaches 0. Record the length after shrinking.',
      approach: 'Decide what the rule is and what the window must remember to check it quickly.',
      steps: [
        'Keep a map from each character in the window to how many times it appears there.',
        'For each `end`, add 1 to the count of `text[end]`.',
        'While the map has more than two keys, take 1 from the count of `text[start]`, delete it when it reaches 0, and move `start` on.',
        'Record `end - start + 1` if it is the longest so far.',
      ],
      why: 'The map’s size is the number of different characters in the window, so the rule can be checked in one step after every move.',
      complexity: { time: 'O(n): each character joins the window once and leaves it at most once.', space: 'O(1): the map never holds more than three characters.' },
      alternatives: ['Brute force: from every start, read on with a Set until a third character appears. O(n²).'],
      hints: [
        'What must the window remember to know how many different characters it holds?',
        'A Set is not enough: when a character leaves, another copy of it may still be inside.',
        'Keep a Map from each character to its count in the window, and shrink from the start while the Map has more than two keys.',
      ],
      followUps: ['How would you change it for at most k different characters?'],
    },
    {
      id: 'sliding-window-variable-hidden-cost',
      level: 'advanced',
      type: 'complexity',
      question: 'This finds the length of the longest stretch of positive numbers whose sum is at most `limit`. `start` only moves forward, as in a sliding window. How do the time and the extra memory grow with n, the length of the array, in the worst case?',
      snippet: {
        javascript: `function sumOf(numbers, from, to) {
  let sum = 0
  for (let i = from; i <= to; i++) {
    sum = sum + numbers[i]
  }
  return sum
}

function longestWithin(numbers, limit) {
  let start = 0
  let longest = 0
  for (let end = 0; end < numbers.length; end++) {
    while (sumOf(numbers, start, end) > limit) {
      start++
    }
    longest = Math.max(longest, end - start + 1)
  }
  return longest
}

console.log(longestWithin([2, 1, 3, 1, 1, 4], 5))
`,
      },
      expects:
        'The pointers move at most 2n times in all, but every check of the while loop calls sumOf, which adds up the whole window again. When the numbers are small and the window grows to most of the array, the checks cost up to n steps each: O(n²) time. The extra memory is a few variables: O(1). A running sum, changed by one number each time a pointer moves, makes it O(n).',
      approach: 'Count two things apart: how many times the while condition is checked, and what one check costs.',
      steps: [
        '`start` and `end` each move at most n times, so the while condition is checked at most about 2n times.',
        'Each check calls sumOf, which loops over every number from `start` to `end`.',
        'If every number is small, say all 1s with a big limit, the window grows to the whole array, and the checks cost 1 + 2 + … + n steps, about n² ÷ 2.',
        'So the time is O(n²). The variables sum, i, start, end and longest are O(1) memory.',
      ],
      why: 'A sliding window is only O(n) when each move costs O(1). Here the moves are linear, but each check pays for the whole window again, which multiplies the cost by the size of the window.',
      complexity: { time: 'O(n²) in the worst case: about 2n checks, each adding up a window of up to n numbers.', space: 'O(1): a few variables.' },
      answer: { time: 'quadratic', space: 'constant' },
      alternatives: ['Keep the window’s sum in a variable: add `numbers[end]` when `end` moves on, and take away `numbers[start]` before `start` moves on. Each check is then one comparison, and the whole run is O(n).'],
      hints: ['How many times can the while condition be checked in the whole run?', 'What does one call of sumOf cost when the window holds most of the array?'],
      followUps: ['Rewrite it with a running sum. What changes inside the while loop?', 'Which input makes this code fastest, and how fast is it then?'],
    },
  ],

  exercises: [
    {
      id: 'sliding-window-variable-shortest-sum',
      title: 'Just enough',
      level: 'beginner',
      kind: 'function',
      functionName: 'shortestStretch',
      prompt: [
        'Write a function `shortestStretch(numbers, target)`. Every number is positive. Return the length of the shortest stretch of numbers in a row whose sum is at least `target`, or 0 if no stretch reaches it.',
      ],
      examples: [
        { input: 'shortestStretch([2, 3, 1, 2, 4, 3], 7)', output: '2', note: '4 + 3 = 7.' },
        { input: 'shortestStretch([1, 1, 1], 5)', output: '0', note: 'Even all three add up to only 3.' },
      ],
      constraints: ['numbers holds 0 to 10 whole numbers from 1 to 50.', 'target is a whole number from 1 to 200.'],
      starter: {
        javascript: `function shortestStretch(numbers, target) {
  return 0
}
`,
      },
      tests: [
        { args: [[2, 3, 1, 2, 4, 3], 7], returns: 2 },
        { args: [[], 5], returns: 0 },
        { args: [[1, 1, 1], 5], returns: 0 },
        { args: [[8], 5], returns: 1 },
        { args: [[1, 4, 4], 4], returns: 1 },
        { args: [[1, 2, 3, 4, 5], 11], returns: 3 },
      ],
      hints: [
        'Grow a window one number at a time, keeping its sum.',
        'As soon as the sum reaches the target, the window is a candidate. Could it be shorter?',
        'While the sum is at least the target, record the length, take away `numbers[start]` and move `start` on.',
      ],
      solutions: [
        {
          title: 'Grow, then shrink while it still reaches',
          code: {
            javascript: `function shortestStretch(numbers, target) {
  let start = 0
  let sum = 0
  let shortest = Infinity
  for (let end = 0; end < numbers.length; end++) {
    sum = sum + numbers[end]
    while (sum >= target) {
      shortest = Math.min(shortest, end - start + 1)
      sum = sum - numbers[start]
      start++
    }
  }
  if (shortest === Infinity) {
    return 0
  }
  return shortest
}
`,
          },
          explanation:
            'Every number comes into the window once and leaves at most once. Each time the sum is big enough, the window is recorded and then shrunk, until it is too small again.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Brute force: from every start',
          code: {
            javascript: `function shortestStretch(numbers, target) {
  let shortest = 0
  for (let start = 0; start < numbers.length; start++) {
    let sum = 0
    for (let end = start; end < numbers.length; end++) {
      sum = sum + numbers[end]
      if (sum >= target) {
        if (shortest === 0 || end - start + 1 < shortest) {
          shortest = end - start + 1
        }
        break
      }
    }
  }
  return shortest
}
`,
          },
          explanation:
            'From each start, add numbers until the target is reached; that is the shortest stretch beginning there. Keep the shortest of them. It adds many numbers again and again.',
          complexity: { time: 'O(n²).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'sliding-window-variable-two-kinds',
      title: 'Two kinds at most',
      level: 'intermediate',
      kind: 'function',
      functionName: 'longestTwoKinds',
      prompt: [
        'Write a function `longestTwoKinds(text)` that returns the length of the longest substring of `text` that uses at most two different characters.',
        'Keep a Map from each character in the window to how many times it appears there. Its `size` is the number of different characters in the window.',
      ],
      examples: [
        { input: "longestTwoKinds('eceba')", output: '3', note: 'ece.' },
        { input: "longestTwoKinds('ccaabbb')", output: '5', note: 'aabbb.' },
      ],
      constraints: ['text holds 0 to 20 small letters.'],
      starter: {
        javascript: `function longestTwoKinds(text) {
  return text.length
}
`,
      },
      tests: [
        { args: ['eceba'], returns: 3 },
        { args: ['ccaabbb'], returns: 5 },
        { args: [''], returns: 0 },
        { args: ['a'], returns: 1 },
        { args: ['abababab'], returns: 8 },
        { args: ['abc'], returns: 2 },
      ],
      hints: [
        'Grow the window at its end, adding 1 to the count of the new character.',
        'When the Map has more than two keys, the window breaks the rule: shrink it.',
        'To shrink, take 1 from the count of `text[start]`, delete it from the Map when its count is 0, and move `start` on.',
      ],
      solutions: [
        {
          title: 'A window with a Map of counts',
          code: {
            javascript: `function longestTwoKinds(text) {
  const counts = new Map()
  let start = 0
  let best = 0
  for (let end = 0; end < text.length; end++) {
    const char = text[end]
    if (counts.has(char)) {
      counts.set(char, counts.get(char) + 1)
    } else {
      counts.set(char, 1)
    }
    while (counts.size > 2) {
      const leaving = text[start]
      counts.set(leaving, counts.get(leaving) - 1)
      if (counts.get(leaving) === 0) {
        counts.delete(leaving)
      }
      start++
    }
    best = Math.max(best, end - start + 1)
  }
  return best
}
`,
          },
          explanation:
            'The Map counts each character inside the window, so its size is the number of different characters. A character is removed from the Map only when its last copy leaves. Each end moves forward at most n times.',
          complexity: { time: 'O(n).', space: 'O(1): the Map never holds more than three characters.' },
        },
        {
          title: 'Brute force: from every start',
          code: {
            javascript: `function longestTwoKinds(text) {
  let best = 0
  for (let start = 0; start < text.length; start++) {
    const kinds = new Set()
    for (let end = start; end < text.length; end++) {
      kinds.add(text[end])
      if (kinds.size > 2) {
        break
      }
      best = Math.max(best, end - start + 1)
    }
  }
  return best
}
`,
          },
          explanation:
            'From each start, read on and collect the characters in a Set until a third one appears. Simple, but it reads the same characters again for every start.',
          complexity: { time: 'O(n²).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'longest-unique',
    input: { text: 'abcabcbb' },
    intro: 'The longest substring with no repeat in abcabcbb, the text from the lesson. Watch the window grow at its end and shrink from its start, and the Set change with it.',
  },

  experiment: {
    visualizer: 'longest-unique',
    intro: 'Type your own text and run it again. The count at the end compares the moves of the window’s ends with the characters brute force reads.',
    tasks: [
      'Type aaaa. Predict how many times `start` moves and what the answer is, then check.',
      'Type planet. Predict whether `start` ever moves.',
      'Type pwwkew. Predict the longest substring with no repeat, and where the window is when it is first found.',
      'Press “Twelve letters”. Before stepping through it, predict the most moves the two ends could make in all, then compare with the count.',
    ],
  },

  quiz: [
    {
      id: 'sliding-window-variable-quiz-trace',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function longest(text) {
  const inWindow = new Set()
  let start = 0
  let best = 0
  for (let end = 0; end < text.length; end++) {
    while (inWindow.has(text[end])) {
      inWindow.delete(text[start])
      start++
    }
    inWindow.add(text[end])
    if (end - start + 1 > best) {
      best = end - start + 1
      console.log(text.slice(start, end + 1))
    }
  }
  return best
}

console.log(longest('pwwkew'))
`,
      },
      answer: ['p', 'pw', 'wke', '3'],
      why: 'p and pw are new bests. The second w forces p and the first w out, leaving w. Then wk is only 2, but wke is 3, a new best. The last w forces the first w out, giving kew, also 3, which is not more than 3. The function returns 3.',
    },
    {
      id: 'sliding-window-variable-quiz-substring',
      type: 'choice',
      question: 'Which of these is a substring of planet?',
      options: [
        { text: 'ane', correct: true, why: 'a, n and e sit next to each other in planet, in that order.' },
        { text: 'pnt', why: 'p, n and t are in planet in that order, but not next to each other.' },
        { text: 'tenalp', why: 'That is planet turned round. A substring keeps the original order.' },
        { text: 'planets', why: 'It is longer than planet itself, so it cannot be a part of it.' },
      ],
    },
    {
      id: 'sliding-window-variable-quiz-while',
      type: 'bug',
      question: 'This should print 3, the length of abc or cbd. It prints 4. Which line is wrong?',
      code: {
        javascript: `function longest(text) {
  const inWindow = new Set()
  let start = 0
  let best = 0
  for (let end = 0; end < text.length; end++) {
    if (inWindow.has(text[end])) {
      inWindow.delete(text[start])
      start++
    }
    inWindow.add(text[end])
    best = Math.max(best, end - start + 1)
  }
  return best
}

console.log(longest('abcbd'))
`,
      },
      line: 6,
      fixed: {
        javascript: `function longest(text) {
  const inWindow = new Set()
  let start = 0
  let best = 0
  for (let end = 0; end < text.length; end++) {
    while (inWindow.has(text[end])) {
      inWindow.delete(text[start])
      start++
    }
    inWindow.add(text[end])
    best = Math.max(best, end - start + 1)
  }
  return best
}

console.log(longest('abcbd'))
`,
      },
      fixedPrints: ['3'],
      why: 'When the second b arrives, the window is abc. Removing only a leaves bc, which still holds a b. The window must keep shrinking until the old b has left, so the check has to be a loop.',
    },
    {
      id: 'sliding-window-variable-quiz-reach',
      type: 'blank',
      question: 'Fill in the gap so that this prints 2, the length of the shortest stretch whose sum is at least 7.',
      code: {
        javascript: `const numbers = [2, 3, 1, 2, 4, 3]
let start = 0
let sum = 0
let shortest = Infinity
for (let end = 0; end < numbers.length; end++) {
  sum = sum + numbers[end]
  while (sum ___ 7) {
    shortest = Math.min(shortest, end - start + 1)
    sum = sum - numbers[start]
    start++
  }
}
console.log(shortest)
`,
      },
      answers: ['>='],
      prints: ['2'],
      why: 'A stretch counts when its sum is at least 7, so the window shrinks while `sum >= 7`. With `>` alone, 4 + 3 = 7 would not count, and the answer would be 3.',
    },
    {
      id: 'sliding-window-variable-quiz-cost',
      type: 'choice',
      question: 'The longest-substring code has a while loop inside a for loop. How does its work grow with the length n of the text?',
      options: [
        { text: 'O(n): `start` only moves forward, so the inner loop runs at most n times in the whole run.', correct: true, why: '`end` moves n times and `start` at most n times: at most 2n moves.' },
        { text: 'O(n²): a loop inside a loop is always quadratic.', why: 'Only when the inner loop starts again for every time round the outer one. Here `start` carries on from where it stopped.' },
        { text: 'O(log n): the window halves the text each time.', why: 'Nothing is halved. The window moves one place at a time.' },
        { text: 'O(1): the Set makes every step constant.', why: 'Each step is constant, but there are still up to 2n of them.' },
      ],
    },
    {
      id: 'sliding-window-variable-quiz-steps',
      type: 'order',
      question: 'Put the steps of finding the longest substring with no repeated character in order, for one move of `end`.',
      steps: [
        'Move `end` one place on and look at the new character.',
        'While that character is already in the Set, delete the character at `start` and move `start` on.',
        'Add the new character to the Set.',
        'Compare the window’s length with the longest so far.',
      ],
      why: 'The window must first lose the earlier copy of the new character, then take the new one in. Only then does it follow the rule, so only then is its length a candidate.',
    },
  ],

  takeaways: [
    'A variable-size window grows at its end and shrinks from its start to keep following a rule.',
    'For the longest window, shrink until the rule holds again, then record. For the shortest, record while the goal is still met, then shrink.',
    'Both ends only move forward, so there are at most about 2n moves: O(n), even with a loop inside a loop.',
    'A hash set or a hash map keeps track of what is inside the window in constant time per move, on average.',
    'Shrinking must be safe: sums with negative numbers break the method.',
  ],

  related: [
    { lesson: 'sliding-window-fixed', why: 'Windows that always hold k items.' },
    { lesson: 'maps-and-sets-in-javascript', why: 'Set and Map, which keep track of what is inside the window.' },
    { lesson: 'two-pointers-same-direction', why: 'Two pointers moving the same way, never back.' },
    { module: 'prefix-sums', why: 'Running totals, which give the sum of any stretch, even with negative numbers.' },
  ],
}
