// Lesson 1 of "Binary search patterns". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'binary-search-variations',
  module: 'binary-search-patterns',
  title: 'Binary search patterns: first, last and where it goes',
  summary:
    'Small changes to binary search find the first or last copy of a repeated value and the place a new value belongs, still by halving, and the same halving works on a sorted array that has been turned round.',

  terms: [
    {
      term: 'first occurrence',
      meaning: 'The smallest position at which a value appears in an array: where its first copy is.',
    },
    {
      term: 'last occurrence',
      meaning: 'The largest position at which a value appears in an array: where its last copy is.',
    },
    {
      term: 'insertion point',
      meaning: 'The first position in a sorted array whose value is at least the target. It is where the target would be inserted to keep the array sorted, and it can be one past the end.',
    },
    {
      term: 'rotated sorted array',
      meaning: 'A sorted array that has been turned round at one point, so that some numbers from the front have moved to the back, such as 6, 8, 9, 1, 3, 4.',
    },
  ],

  intro: [
    'Binary search finds a value in a sorted array by looking at the middle of the search range and throwing away the half the value cannot be in. It stops as soon as the middle matches. That is perfect when every value appears once.',
    'Sorted data often has repeats, though: many students with the same score, many orders on the same day. Then you usually want a sharper answer. Where is the first copy? The last copy? Where would a new value go? This lesson makes small changes to binary search to answer each of those, then uses the same halving on a sorted array that has been turned round.',
  ],

  why: [
    'Questions about repeated values come up all the time. How many people scored exactly 70? Which is the first order placed on the 3rd of May? Where should a new score go so that the list stays sorted? Plain binary search finds a 70, but not necessarily the first one, and it says nothing useful when the value is missing.',
    'You could find any 70 and then walk left one step at a time. But if half the class scored 70, that walk is as slow as linear search. The versions in this lesson keep halving instead, so they stay at about log₂ n looks however many copies there are.',
  ],

  analogy: [
    'Remember the number-guessing game. You guess, your friend says “higher”, “lower” or “yes”, and each guess halves the numbers still possible. “Yes” ends the game, because there is only one secret number.',
    'Now change the game. Your friend lays a row of cards face down, sorted from smallest to largest, and some numbers are on more than one card. Your job is to find the leftmost card showing 3. You turn over the middle card and it shows 3. That is a “yes”, but is it the leftmost 3? You cannot tell: there may be more 3s to its left.',
    'So you write its position on a piece of paper and keep playing on the left half only. Every later 3 you find replaces the note. When there is nothing left to turn over, the note holds the leftmost 3. It is the same halving game. The only change is that “yes” no longer means “stop”. It means “write it down, and keep going in the direction you care about”.',
  ],

  beginner: [
    'Take the sorted array [1, 3, 3, 3, 5, 8, 9] and look for 3. Plain binary search looks first at the middle, position 3, sees a 3 and stops. Position 3 really does hold a 3, but it is not the first one.',
    'The **first occurrence** of a value is the smallest position where it appears, and the **last occurrence** is the largest. Here the first occurrence of 3 is position 1 and the last occurrence is position 3.',
    'To find the first occurrence, change one thing. When the middle matches, remember its position in `answer`, and move `high` to `middle - 1` to keep looking on the left. Everything else is plain binary search. When the range is empty, `answer` holds the leftmost match seen, or -1 if there never was one.',
    {
      type: 'list',
      ordered: true,
      items: [
        'low is 0 and high is 6. The middle is position 3, holding 3: a match. answer becomes 3, and high moves to 2.',
        'low is 0 and high is 2. The middle is position 1, holding 3: another match. answer becomes 1, and high moves to 0.',
        'low and high are both 0. The middle is position 0, holding 1: too small, so low moves to 1.',
        'low, 1, has passed high, 0: the range is empty. The answer is 1, found in three looks.',
      ],
    },
    'For the last occurrence, a match moves `low` to `middle + 1` instead, to keep looking on the right. That is the only line that differs.',
    {
      type: 'code',
      code: {
        javascript: `function firstPosition(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  let answer = -1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      answer = middle
      high = middle - 1
    } else if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}

function lastPosition(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  let answer = -1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      answer = middle
      low = middle + 1
    } else if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}

console.log(firstPosition([1, 3, 3, 3, 5, 8, 9], 3))
console.log(lastPosition([1, 3, 3, 3, 5, 8, 9], 3))
`,
      },
      caption: 'Prints 1, then 3.',
    },
    'The **insertion point** of a value is the first position whose value is at least that value. It is where you would insert the value to keep the array sorted: everything before it is smaller. In [1, 3, 3, 3, 5, 8, 9], the insertion point of 4 is position 4, just before the 5. The insertion point of 3 is position 1, in front of the old 3s. The insertion point of 10 is 7, one past the end, and the insertion point of 0 is 0.',
    {
      type: 'code',
      code: {
        javascript: `function insertionPoint(numbers, target) {
  let low = 0
  let high = numbers.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return low
}

console.log(insertionPoint([1, 3, 3, 3, 5, 8, 9], 4))
console.log(insertionPoint([1, 3, 3, 3, 5, 8, 9], 3))
console.log(insertionPoint([1, 3, 3, 3, 5, 8, 9], 10))
`,
      },
      caption: 'Prints 4, then 1, then 7.',
    },
    'Two things look different. `high` starts at `numbers.length`, not at the last position, because the answer can be one past the end. And when the middle is not too small, `high` moves to `middle`, not past it: the middle itself might be the answer, so it stays in the range. The loop runs while `low < high`, and when the two meet, they meet at the answer.',
    'An empty array needs no special case. In `firstPosition` and `lastPosition`, high starts at -1, so the loop never runs and the answer is -1. In `insertionPoint`, low and high both start at 0, and 0 is right: in an empty array, anything goes at position 0.',
    'Last, a sorted array that has been turned round. Take [1, 3, 4, 6, 8, 9] and move its first three numbers to the back: [6, 8, 9, 1, 3, 4]. This is a **rotated sorted array**. It rises, drops once, then rises again. Plain binary search goes wrong on it, but one extra check fixes that. Cut any range of it in half at the middle, and at least one half has no drop in it, so that half is in order.',
    {
      type: 'list',
      ordered: true,
      items: [
        'Look for 3. The middle of positions 0 to 5 is position 2, holding 9. Not a match.',
        'The first value of the range, 6, is not bigger than 9, so the left half, 6, 8, 9, is in order.',
        '3 is not between 6 and 9, so it cannot be in that half. Keep the right half: low moves to 3.',
        'The middle of positions 3 to 5 is position 4, holding 3. Found, in two looks.',
      ],
    },
  ],

  technical: [
    'Why `firstPosition` is right: at every moment, each position before `low` holds a value smaller than the target, and each position after `high` holds a value at least as big. When the range is empty, `low` is just past `high`, so the first copy, if there is one, is at `low`, and `answer` has recorded it. In `insertionPoint` the range runs from `low` up to but not including `high`, which is why the loop test is `<`.',
    'None of them stops at a match, so they always halve until the range is empty. Each look leaves at most half of the range, rounded down, so each search makes at most ⌊log₂ n⌋ + 1 looks, even when every value in the array is the target. Walking left from a match one step at a time can take n.',
    {
      type: 'list',
      items: [
        'The number of copies of a value is `last - first + 1`, or 0 when `first` is -1: two searches, however many copies there are.',
        'The insertion point is also the number of values smaller than the target.',
        'The first occurrence is the insertion point when the value there equals the target, and -1 otherwise.',
      ],
    },
    'JavaScript has no binary search on arrays: `indexOf` and `findIndex` look at every element in turn. Other languages build these searches in. Python’s `bisect_left` returns exactly the insertion point, and C++ has `lower_bound`. Java’s `Arrays.binarySearch` promises only some match when a value repeats, which is the plain binary search of the searching module.',
    'The search in a rotated sorted array decides which half is in order by comparing `numbers[low]` with `numbers[middle]`. If the first is not bigger, the left half has no drop in it; otherwise the drop is in the left half, so the right half is in order. The target can be in the ordered half only if it lies between that half’s two end values. If it does, keep that half; if not, keep the other. Each look still halves the range, so it is O(log n).',
    'That check needs different values. With repeats, a range such as [3, 1, 3, 3, 3] has the same value at `low` and at `middle`, so the check wrongly decides that the left half is in order, and a search for 1 returns -1. Versions that handle repeats exist, but when nearly every value is the same, they have to look at nearly every value.',
  ],

  figures: [
    {
      figure: 'first-last-insert',
      caption:
        'The sorted array 1, 3, 3, 3, 5, 8, 9. The first occurrence of 3 is position 1 and the last occurrence is position 3. The insertion point of 4 is position 4, on the boundary just before the 5.',
    },
  ],

  walkthrough: {
    intro: 'Adding a new score to a sorted list of scores so that it stays sorted. The insertion point says where the new score goes, without looking at every score.',
    code: {
      javascript: `function insertionPoint(numbers, target) {
  let low = 0
  let high = numbers.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return low
}

const scores = [12, 15, 15, 20, 31]
const place = insertionPoint(scores, 18)
scores.splice(place, 0, 18)
console.log(place)
console.log(scores.join(' '))
`,
    },
    steps: [
      { lines: [15], text: 'Five scores, sorted from smallest. A new score of 18 has to be added.' },
      { lines: [16], text: 'Ask for the insertion point of 18.' },
      { lines: [1, 3], text: 'The answer is somewhere from position 0 to position 5, one past the end: low is 0 and high is 5.' },
      { lines: [4, 5], text: 'low is less than high, so there is something left to decide. The middle of 0 and 5 is position 2, holding 15.' },
      { lines: [6, 7], text: '15 is less than 18, so 18 goes after position 2: low moves to 3.' },
      { lines: [8, 9], text: 'The middle of 3 and 5 is position 4, holding 31. 31 is not less than 18, so 18 goes at position 4 or before: high moves to 4. The next middle, position 3, holds 20, so high moves to 3.' },
      { lines: [12], text: 'low and high are both 3. The loop ends, and 3 is returned: three looks for five scores.' },
      { lines: [17], text: '`splice` inserts 18 at position 3, shifting 20 and 31 one place to the right.' },
      { lines: [18, 19], text: 'Print the position, 3, and the scores, still sorted.' },
    ],
    output: ['3', '12 15 15 18 20 31'],
  },

  complexity: {
    time: {
      summary: 'The first occurrence, the last occurrence and the insertion point each take about log₂ n looks, however many copies of the value there are.',
      best: 'There is no lucky array. These searches never stop at a match, so they always halve the range until it is empty: about log₂ n looks.',
      average: 'About log₂ n looks, as in the best case.',
      worst: 'At most ⌊log₂ n⌋ + 1 looks, even when every value in the array is a copy of the target.',
      growth: { best: 'logarithmic', average: 'logarithmic', worst: 'logarithmic' },
      why: [
        'Each look throws away the middle and one side of it, which leaves at most half of the range.',
        'A range of n positions can be halved only about log₂ n times before nothing is left.',
        'Unlike plain binary search, a match does not end the search, so there is no one-look best case. That is the price of a guaranteed first or last copy.',
      ],
    },
    space: {
      summary: 'Three or four whole numbers, however long the array is.',
      growth: 'constant',
      why: ['`low`, `high`, `middle` and `answer` are reused every round, and the array is read where it is. The rotated search needs the same three positions.'],
    },
  },

  prosCons: {
    pros: [
      'About log₂ n looks however many copies there are, where walking from a match can take n.',
      'Each is a change of one or two lines to plain binary search.',
      'The insertion point has an answer even when the value is missing, which plain binary search does not.',
      'Two searches count the copies of a value, or the values between two limits, without looking at them all.',
    ],
    cons: [
      'They never stop early, so they never get the one-look lucky case that plain binary search sometimes has.',
      'They still need a sorted array.',
      'Small differences, such as `high = middle` or `high = middle - 1`, change the answer, so off-by-one mistakes are easy to make.',
      'The search in a rotated sorted array needs different values: repeats can send it the wrong way.',
    ],
  },

  mistakes: [
    {
      title: 'Stopping at the first match',
      text: 'Plain binary search returns whichever copy its halving happens to land on. In [1, 3, 3, 3, 5, 8, 9] that is position 3, the last 3, not the first. If the question is “where is the first copy?”, a match must be remembered, not returned.',
      wrong: {
        javascript: `function firstPosition(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      return middle
    } else if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return -1
}

console.log(firstPosition([1, 3, 3, 3, 5, 8, 9], 3))
`,
      },
      right: {
        javascript: `function firstPosition(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  let answer = -1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      answer = middle
      high = middle - 1
    } else if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}

console.log(firstPosition([1, 3, 3, 3, 5, 8, 9], 3))
`,
      },
    },
    {
      title: 'Walking left from a match',
      text: 'Finding any copy and then stepping left while the value before it is the same gives the right answer, but slowly. If most of the array is copies of the target, the walk visits most of the array, and the search is no faster than linear search. Keep halving instead.',
      wrong: {
        javascript: `function firstPosition(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      let position = middle
      while (position > 0 && numbers[position - 1] === target) {
        position = position - 1
      }
      return position
    } else if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return -1
}

console.log(firstPosition([7, 7, 7, 7, 7, 7, 7, 7, 7], 7))
`,
      },
    },
    {
      title: 'Starting high at the last position',
      text: 'The insertion point can be one past the end, when every value is smaller than the target. If `high` starts at `numbers.length - 1`, that answer can never be reached: the insertion point of 9 in [2, 4, 6] comes out as 2 instead of 3. Start `high` at `numbers.length`.',
      wrong: {
        javascript: `function insertionPoint(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return low
}

console.log(insertionPoint([2, 4, 6], 9))
`,
      },
      right: {
        javascript: `function insertionPoint(numbers, target) {
  let low = 0
  let high = numbers.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return low
}

console.log(insertionPoint([2, 4, 6], 9))
`,
      },
    },
  ],

  applications: [
    {
      title: 'Built into other languages',
      text: 'Python’s bisect module, with `bisect_left` and `bisect_right`, and C++’s `lower_bound` and `upper_bound` are these searches, ready to use. Programmers reach for them to keep lists sorted as values are added, and to find where a run of equal values starts and ends.',
    },
    {
      title: 'Counting the values between two limits',
      text: 'In a sorted list of scores, the number of scores from 50 to 69 is the insertion point of 70 minus the insertion point of 50: two searches, however many scores there are. A sorted list of times works the same way, to find everything that happened between two moments.',
    },
    {
      title: 'Times that go past midnight',
      text: 'A night bus timetable written from 22:00 onwards reads 22:15, 23:40, 00:30, 01:10. As clock times, it rises, drops at midnight and rises again: a rotated sorted array. The search from this lesson finds a time in it without reading from the top.',
    },
  ],

  interview: [
    {
      id: 'binary-search-variations-first',
      level: 'beginner',
      type: 'concept',
      question: 'Binary search finds a 3 in [1, 3, 3, 3, 5]. Why might it not be the first 3, and what change makes it find the first one?',
      expects:
        'Plain binary search returns whichever match its halving lands on first, which here is position 2, the middle copy. To find the first, do not return on a match: record the position and keep searching the left half with high = middle − 1. When the range is empty, the recorded position is the first occurrence.',
      approach: 'Trace where the first middle lands, then ask what a match tells you about the positions to its left.',
      steps: [
        'The first middle is position 2, which holds 3, so plain binary search returns 2.',
        'A match only says that the first 3 is at this position or to its left.',
        'So record the position and set high = middle − 1 to search the left part.',
        'Each later match on the left replaces the record. When low passes high, the record is the first occurrence, or -1 if nothing matched.',
      ],
      why: 'Every position after high holds a value at least as big as the target, and every position before low holds a smaller one. When the range is empty, the first copy can only be at low, and the last match recorded is exactly that position.',
      alternatives: ['Find the insertion point of the target, then check that the value there equals the target.', 'Walk left from any match: correct, but O(n) when there are many copies.'],
      hints: ['Where does the first middle land?', 'After a match, which side could still hold an earlier copy?'],
      followUps: ['How do you find the last occurrence?', 'How would you count the copies in O(log n)?'],
    },
    {
      id: 'binary-search-variations-insert',
      level: 'intermediate',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `function insertionPoint(numbers, target) {
  let low = 0
  let high = numbers.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return low
}

console.log(insertionPoint([2, 4, 6], 5))
console.log(insertionPoint([2, 4, 6], 0))
console.log(insertionPoint([2, 4, 6], 9))
`,
      },
      expects: 'It prints 2, 0 and 3: 5 goes before the 6, 0 goes before everything, and 9 goes after everything, one past the end.',
      approach: 'For each target, find the first value that is at least the target, or the end of the array if there is none.',
      steps: [
        'For 5: low 0, high 3. The middle is 1, holding 4, which is less than 5, so low becomes 2. The middle is 2, holding 6, so high becomes 2. It returns 2.',
        'For 0: the middle values 4 and then 2 are both at least 0, so high falls to 1, then 0. It returns 0.',
        'For 9: the middle values 4 and then 6 are both less than 9, so low rises to 2, then 3. It returns 3, one past the end.',
      ],
      why: 'The loop keeps the answer between low and high, and stops when they meet. The answer can be 3 only because high started at the length of the array.',
      alternatives: [],
      hints: ['Which is the first value that is at least 5?', 'What is the answer when every value is smaller?'],
      followUps: ['What would it print if high started at numbers.length − 1?', 'What does it return for an empty array?'],
    },
    {
      id: 'binary-search-variations-rotated',
      level: 'advanced',
      type: 'coding',
      question: 'A sorted array of different numbers has been turned round at an unknown point, such as [6, 8, 9, 1, 3, 4]. Return the position of a target, or -1, in O(log n). Write it as `search(numbers, target)`.',
      expects:
        'A binary search that, at each middle, works out which half is in order by comparing numbers[low] with numbers[middle], then keeps the ordered half if the target lies within its end values, and the other half if not. O(log n) looks, O(1) space. Mentions that repeated values break the check.',
      approach: 'Cut a range of the array in half and ask which half can contain the drop. The other half is in order, and an ordered half is easy to test.',
      steps: [
        'Keep low and high as in binary search, and return the middle if it matches.',
        'If numbers[low] <= numbers[middle], the left half is in order. If the target is from numbers[low] up to, but not including, numbers[middle], keep the left half; otherwise keep the right.',
        'Otherwise the right half is in order. If the target is above numbers[middle] and at most numbers[high], keep the right half; otherwise keep the left.',
        'When low passes high, return -1.',
      ],
      code: {
        javascript: `function search(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      return middle
    }
    if (numbers[low] <= numbers[middle]) {
      if (numbers[low] <= target && target < numbers[middle]) {
        high = middle - 1
      } else {
        low = middle + 1
      }
    } else {
      if (numbers[middle] < target && target <= numbers[high]) {
        low = middle + 1
      } else {
        high = middle - 1
      }
    }
  }
  return -1
}

console.log(search([6, 8, 9, 1, 3, 4], 3))
console.log(search([6, 8, 9, 1, 3, 4], 8))
console.log(search([6, 8, 9, 1, 3, 4], 5))
`,
      },
      why: 'The array drops only once, so the drop is in at most one of the two halves, and the other half is in order. Testing the target against an ordered half’s two ends tells you for certain whether it can be there.',
      complexity: { time: 'O(log n): each look keeps one half of the range.', space: 'O(1).' },
      alternatives: ['First find the position of the smallest value by halving, then run plain binary search on the correct side of it. Also O(log n), in two searches.'],
      hints: ['Cut [6, 8, 9, 1, 3, 4] at its middle. Which half has no drop in it?', 'Compare numbers[low] with numbers[middle] to tell which half is in order.'],
      run: {
        kind: 'function',
        functionName: 'search',
        starter: {
          javascript: `function search(numbers, target) {
  // Return the position of target in the turned array, or -1 if it is not there.
  return -1
}
`,
        },
        tests: [
          { args: [[6, 8, 9, 1, 3, 4], 3], returns: 4 },
          { args: [[6, 8, 9, 1, 3, 4], 8], returns: 1 },
          { args: [[6, 8, 9, 1, 3, 4], 5], returns: -1 },
          { args: [[1, 3, 4, 6, 8, 9], 9], returns: 5 },
          { args: [[7], 7], returns: 0 },
          { args: [[4, 5, 1, 2, 3], 4], returns: 0 },
        ],
      },
      followUps: ['What goes wrong if the values can repeat?', 'How would you find how far the array was turned?'],
    },
  ],

  exercises: [
    {
      id: 'binary-search-variations-count',
      title: 'Count the copies',
      level: 'intermediate',
      kind: 'function',
      functionName: 'countCopies',
      prompt: [
        'Write a function `countCopies(numbers, target)` that returns how many times `target` appears in a sorted array.',
        'Aim for two binary searches, one for the first occurrence and one for the last, so that the work stays at about log₂ n looks however many copies there are.',
      ],
      examples: [
        { input: 'countCopies([1, 3, 3, 3, 5, 8, 9], 3)', output: '3' },
        { input: 'countCopies([1, 3, 3, 3, 5, 8, 9], 4)', output: '0' },
      ],
      constraints: ['The array is sorted, smallest first, and may have repeats.', 'It may be empty.'],
      starter: {
        javascript: `function countCopies(numbers, target) {
  return 0
}
`,
      },
      tests: [
        { args: [[1, 3, 3, 3, 5, 8, 9], 3], returns: 3 },
        { args: [[1, 3, 3, 3, 5, 8, 9], 4], returns: 0 },
        { args: [[], 7], returns: 0 },
        { args: [[7, 7, 7, 7], 7], returns: 4 },
        { args: [[2], 2], returns: 1 },
        { args: [[1, 2, 2, 5, 5, 5], 5], returns: 3 },
      ],
      hints: [
        'If the first copy is at position f and the last at position l, how many copies are there?',
        'Write firstPosition and lastPosition from the lesson; they differ in one line.',
        'Return 0 when the first position is -1, and last - first + 1 otherwise.',
      ],
      solutions: [
        {
          title: 'Count them with a loop',
          code: {
            javascript: `function countCopies(numbers, target) {
  let count = 0
  for (const number of numbers) {
    if (number === target) {
      count = count + 1
    }
  }
  return count
}
`,
          },
          explanation: 'Look at every number and count the ones that match. It is simple and correct, but it ignores the order of the array, so it always takes n looks.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'First and last occurrence',
          code: {
            javascript: `function countCopies(numbers, target) {
  const first = copyAt(numbers, target, true)
  if (first === -1) {
    return 0
  }
  return copyAt(numbers, target, false) - first + 1
}

function copyAt(numbers, target, leftmost) {
  let low = 0
  let high = numbers.length - 1
  let answer = -1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      answer = middle
      if (leftmost) {
        high = middle - 1
      } else {
        low = middle + 1
      }
    } else if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}
`,
          },
          explanation:
            'One search, with a switch for which way to keep looking after a match, finds the first and the last copy. The copies sit side by side between them, so there are last − first + 1. An empty array or a missing value gives -1 for the first, and the answer 0.',
          complexity: { time: 'O(log n): two searches.', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'binary-search-variations-smallest',
      title: 'The smallest in a turned array',
      level: 'advanced',
      kind: 'function',
      functionName: 'smallestTurned',
      prompt: [
        'A sorted array of different numbers has been turned round at an unknown point, or not turned at all. Write a function `smallestTurned(numbers)` that returns its smallest value.',
        'Use halving. Compare the middle value with the value at `high`: if the middle is bigger, the drop, and so the smallest value, is to the right of the middle.',
      ],
      examples: [
        { input: 'smallestTurned([6, 8, 9, 1, 3, 4])', output: '1' },
        { input: 'smallestTurned([1, 3, 4, 6, 8, 9])', output: '1', note: 'Not turned: the smallest value is at the front.' },
      ],
      constraints: ['The array has at least one number.', 'The numbers are all different.'],
      starter: {
        javascript: `function smallestTurned(numbers) {
  return numbers[0]
}
`,
      },
      tests: [
        { args: [[6, 8, 9, 1, 3, 4]], returns: 1 },
        { args: [[1, 3, 4, 6, 8, 9]], returns: 1 },
        { args: [[7]], returns: 7 },
        { args: [[2, 1]], returns: 1 },
        { args: [[9, 1, 3, 4, 6, 8]], returns: 1 },
        { args: [[3, 4, 6, 8, 9, 1]], returns: 1 },
      ],
      hints: [
        'The smallest value is the one just after the drop, or the first value if there is no drop.',
        'If numbers[middle] > numbers[high], the drop is after the middle: low = middle + 1.',
        'Otherwise the middle could itself be the smallest: high = middle. Loop while low < high, then return numbers[low].',
      ],
      solutions: [
        {
          title: 'Look for the drop one step at a time',
          code: {
            javascript: `function smallestTurned(numbers) {
  for (let i = 1; i < numbers.length; i++) {
    if (numbers[i] < numbers[i - 1]) {
      return numbers[i]
    }
  }
  return numbers[0]
}
`,
          },
          explanation: 'The only place where a value is smaller than the one before it is the drop, and the value just after the drop is the smallest. With no drop, the array was not turned and the first value is the smallest.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Halve towards the drop',
          code: {
            javascript: `function smallestTurned(numbers) {
  let low = 0
  let high = numbers.length - 1
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] > numbers[high]) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return numbers[low]
}
`,
          },
          explanation:
            'If the middle value is bigger than the value at high, the numbers drop somewhere after the middle, so the smallest is to its right. Otherwise everything from the middle to high is in order, and the smallest is the middle or to its left, so high moves to the middle, not past it, as in the insertion point. When low meets high, they are at the smallest value.',
          complexity: { time: 'O(log n).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'binary-search-variants',
    input: { numbers: [1, 3, 3, 3, 5, 8, 9], target: 3, variant: 'first' },
    intro: 'The first occurrence of 3 in [1, 3, 3, 3, 5, 8, 9], as in the lesson. Watch what happens after the first match: answer is written down, and the search carries on to the left.',
  },

  experiment: {
    visualizer: 'rotated-search',
    intro: 'A sorted array, turned round by as many places as you choose, and a value to look for. Each note says which half is in order and why the search keeps the half it keeps.',
    tasks: [
      'Run the example, 3 in the array turned by 3. Before each look, predict which half is in order, then check the note.',
      'Set the turn to 0, so the array is simply sorted. Predict whether the search then makes the same looks as plain binary search would, and check.',
      'Look for a value that is not there, such as 5. Predict how many looks it takes before the range is empty.',
      'Use the fifteen numbers turned by 11. Predict the most looks any target can need, then try a few targets to check.',
    ],
  },

  quiz: [
    {
      id: 'binary-search-variations-quiz-copies',
      type: 'output',
      question: '`firstPosition` and `lastPosition` are the functions from this lesson. What does this program print?',
      code: {
        javascript: `function firstPosition(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  let answer = -1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      answer = middle
      high = middle - 1
    } else if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}

function lastPosition(numbers, target) {
  let low = 0
  let high = numbers.length - 1
  let answer = -1
  while (low <= high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] === target) {
      answer = middle
      low = middle + 1
    } else if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return answer
}

console.log(firstPosition([2, 4, 4, 4, 7], 4))
console.log(lastPosition([2, 4, 4, 4, 7], 4))
console.log(firstPosition([2, 4, 4, 4, 7], 5))
`,
      },
      answer: ['1', '3', '-1'],
      why: 'The 4s are at positions 1, 2 and 3. The first search keeps moving left after each match and ends with 1; the second keeps moving right and ends with 3. There is no 5, so no match is ever recorded and the answer stays -1.',
    },
    {
      id: 'binary-search-variations-quiz-insert',
      type: 'choice',
      question: 'What is the insertion point of 6 in [1, 3, 5, 7]?',
      options: [
        { text: '3', correct: true, why: 'The first value that is at least 6 is the 7, at position 3. Putting 6 there keeps the array sorted: 1, 3, 5, 6, 7.' },
        { text: '2', why: 'Position 2 holds 5, the last value smaller than 6. The new value goes just after it, not on it.' },
        { text: '4', why: 'One past the end is the insertion point only when every value is smaller than the target, and 7 is not.' },
        { text: '-1', why: 'The insertion point is never -1. Even a missing value has a place where it would go.' },
      ],
    },
    {
      id: 'binary-search-variations-quiz-bug',
      type: 'bug',
      question: 'This should print 1, the position of the first 3. It prints something else. Which line is wrong?',
      code: {
        javascript: `const numbers = [1, 3, 3, 3, 5]
let low = 0
let high = numbers.length - 1
let answer = -1
while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  if (numbers[middle] === 3) {
    answer = middle
    low = middle + 1
  } else if (numbers[middle] < 3) {
    low = middle + 1
  } else {
    high = middle - 1
  }
}
console.log(answer)
`,
      },
      line: 9,
      fixed: {
        javascript: `const numbers = [1, 3, 3, 3, 5]
let low = 0
let high = numbers.length - 1
let answer = -1
while (low <= high) {
  const middle = Math.floor((low + high) / 2)
  if (numbers[middle] === 3) {
    answer = middle
    high = middle - 1
  } else if (numbers[middle] < 3) {
    low = middle + 1
  } else {
    high = middle - 1
  }
}
console.log(answer)
`,
      },
      fixedPrints: ['1'],
      why: 'After a match, the code keeps looking to the right, so it finds the last 3, at position 3. To find the first, it must keep looking to the left: `high = middle - 1`.',
    },
    {
      id: 'binary-search-variations-quiz-blank',
      type: 'blank',
      question: 'Fill in the gap so that the function returns the insertion point. The middle is not too small, so it could itself be the answer.',
      code: {
        javascript: `function insertionPoint(numbers, target) {
  let low = 0
  let high = numbers.length
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (numbers[middle] < target) {
      low = middle + 1
    } else {
      high = ___
    }
  }
  return low
}

console.log(insertionPoint([1, 3, 3, 3, 5, 8, 9], 3))
console.log(insertionPoint([2, 4, 6], 9))
`,
      },
      answers: ['middle'],
      prints: ['1', '3'],
      why: 'The middle holds a value at least as big as the target, so the answer is the middle or to its left. Moving `high` to `middle` keeps the middle in the range, which runs up to but not including `high`.',
    },
    {
      id: 'binary-search-variations-quiz-rotated',
      type: 'choice',
      question: 'Searching [6, 8, 9, 1, 3, 4], the first middle is position 2, holding 9. Which part of the range is surely in order?',
      options: [
        { text: 'Positions 0 to 2: 6, 8, 9', correct: true, why: 'The first value, 6, is not bigger than the middle value, 9, so there is no drop between them: the left half is in order.' },
        { text: 'Positions 2 to 5: 9, 1, 3, 4', why: 'The drop from 9 to 1 is in this part, so it is not in order. Only its last three values are.' },
        { text: 'Both halves', why: 'The array drops once, between 9 and 1, and that drop has to be in one of the halves.' },
        { text: 'Neither half', why: 'The array drops only once, so at least one half is always free of the drop, and in order.' },
      ],
    },
    {
      id: 'binary-search-variations-quiz-order',
      type: 'order',
      question: 'Put the looks of `firstPosition([1, 3, 3, 3, 5, 8, 9], 3)` in order.',
      steps: [
        'Look at position 3: a 3. Remember 3 and keep looking left.',
        'Look at position 1: a 3. Remember 1 and keep looking left.',
        'Look at position 0: 1 is too small, so look right.',
        'low has passed high: return 1.',
      ],
      why: 'The first middle is position 3. Each match moves high to the left of the middle, so the next middles are 1 and then 0. The range is then empty, and the last match remembered, 1, is the first occurrence.',
    },
  ],

  takeaways: [
    'Plain binary search stops at any match. With repeated values, that may be neither the first nor the last copy.',
    'For the first occurrence, remember a match and keep looking left; for the last occurrence, keep looking right. Only one line changes.',
    'The insertion point is the first position whose value is at least the target: where it would go to keep the array sorted, from 0 up to one past the end.',
    'All three take at most ⌊log₂ n⌋ + 1 looks however many copies there are, and an empty array needs no special case.',
    'In a rotated sorted array, one half of any range is in order. Check whether the target lies within that half’s ends to decide which half to keep.',
  ],

  related: [
    { lesson: 'binary-search', why: 'Plain binary search, which every search in this lesson changes slightly.' },
    { lesson: 'searching-on-the-answer', why: 'The same halving, used to find an answer when there is no array at all.' },
    { lesson: 'insertion-sort', why: 'Inserting each value at its place, which is what the insertion point finds.' },
    { module: 'binary-search-trees', why: 'Keeping values in order as they are added, so that searching stays fast.' },
  ],
}
