// Lesson 1 of "Sliding window". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'sliding-window-fixed',
  module: 'sliding-window',
  title: 'Sliding window: a fixed size',
  summary:
    'A window of k items in a row moves along an array one place at a time, adding the item that comes in and taking away the one that leaves, so each move costs two sums instead of k.',

  terms: [
    {
      term: 'sliding window',
      meaning: 'A stretch of neighbouring items, from a start position to an end position, that moves along an array or string while what is known about it is kept up to date instead of worked out again.',
    },
    {
      term: 'fixed-size window',
      meaning: 'A sliding window that always holds the same number of items, k: each time it moves, one item comes in at the end and one leaves at the start.',
    },
  ],

  intro: [
    'Many questions about a list are really about stretches of it: the hottest three days in a row, the busiest hour of the day, the average of the last seven days. Each stretch is a run of neighbouring items, and the question asks about every such run.',
    'The two pointers lessons moved two positions through an array. This lesson keeps two positions too, a start and an end, and treats everything between them as one stretch that slides along the array.',
  ],

  why: [
    'Take [4, 2, 7, 1, 8, 3, 5] and ask for the largest sum of 3 numbers in a row. The obvious way adds up every stretch of 3 from scratch: 4 + 2 + 7, then 2 + 7 + 1, and so on.',
    'Much of that is repeated. The first two stretches share 2 and 7, which get added twice. For a million readings and stretches of a thousand, adding each stretch from scratch is about a billion additions, nearly all of them repeats. There is a way that does about two sums per stretch, however long the stretch is.',
  ],

  analogy: [
    'You stand at a window and watch a long goods train roll slowly past. The window is just wide enough to show three wagons at a time, and each wagon has a number painted on it: how many crates it carries. You want to know the most crates you ever see at once.',
    'When the train moves on by one wagon, a new wagon appears at one side of the window and the oldest one disappears at the other. The two in the middle are still in view. So you do not count all three again: you add the crates of the wagon that came in and take away the crates of the one that left.',
    'However wide the window, each move changes just two wagons: one in, one out.',
  ],

  beginner: [
    'A **sliding window** is a stretch of neighbouring items, from a start position to an end position, that moves along an array. Instead of working out its total again at every position, you keep the total up to date as it moves. When the window always holds the same number of items, k, it is a **fixed-size window**.',
    'Here is the largest sum of 3 numbers in a row, with a window of size 3:',
    {
      type: 'code',
      code: {
        javascript: `function largestWindow(numbers, k) {
  if (k > numbers.length) {
    return 'too short'
  }
  let sum = 0
  for (let i = 0; i < k; i++) {
    sum = sum + numbers[i]
  }
  let best = sum
  for (let end = k; end < numbers.length; end++) {
    sum = sum + numbers[end] - numbers[end - k]
    best = Math.max(best, sum)
  }
  return best
}

console.log(largestWindow([4, 2, 7, 1, 8, 3, 5], 3))
`,
      },
      caption: 'Prints 16.',
    },
    'The first loop builds the first window: 4 + 2 + 7 = 13. After that, each time round the second loop moves the window one place on. `numbers[end]` comes in, and `numbers[end - k]`, the number k places behind it, leaves.',
    {
      type: 'table',
      caption: 'The five windows of 3 in [4, 2, 7, 1, 8, 3, 5]',
      head: ['Positions', 'Numbers', 'Sum', 'Worked out as'],
      rows: [
        ['0 to 2', '4, 2, 7', '13', '4 + 2 + 7'],
        ['1 to 3', '2, 7, 1', '10', '13 + 1 − 4'],
        ['2 to 4', '7, 1, 8', '16', '10 + 8 − 2'],
        ['3 to 5', '1, 8, 3', '12', '16 + 3 − 7'],
        ['4 to 6', '8, 3, 5', '16', '12 + 5 − 1'],
      ],
    },
    'The largest is 16. The window did 3 additions to start, then 2 sums for each of 4 moves: 11 in all. The brute force way adds up each window from scratch:',
    {
      type: 'code',
      code: {
        javascript: `function largestWindow(numbers, k) {
  if (k > numbers.length) {
    return 'too short'
  }
  let best = -Infinity
  for (let start = 0; start + k <= numbers.length; start++) {
    let sum = 0
    for (let i = start; i < start + k; i++) {
      sum = sum + numbers[i]
    }
    best = Math.max(best, sum)
  }
  return best
}

console.log(largestWindow([4, 2, 7, 1, 8, 3, 5], 3))
`,
      },
      caption: 'Prints 16.',
    },
    'That is 3 additions for each of 5 windows: 15. Here the gap is small, but brute force grows with k and the window does not:',
    {
      type: 'table',
      caption: 'Worked out from (n − k + 1) × k and k + 2 × (n − k)',
      head: ['n', 'k', 'Brute force', 'Sliding window'],
      rows: [
        ['7', '3', '15', '11'],
        ['1,000', '100', '90,100', '1,900'],
        ['1,000,000', '1,000', 'about a billion', 'about 2 million'],
      ],
    },
    'The same window gives averages. For each day, a weather report might give the average temperature of the last three days: keep the window’s sum and divide it by k. The code, line by line, below does exactly that.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the train',
      text: 'The numbers are wagons and k is the width of the window. The first loop counts the first three wagons. Each step after that is the train moving on by one wagon: add the one that appears, take away the one that disappears.',
    },
  ],

  technical: [
    'Positions. A window of size k that ends at `end` covers positions `end − k + 1` to `end`. When the end moves on to a new `end`, the number that leaves is the one at `end − k`, just before the new start. Getting this index wrong by one is the most common bug in sliding windows.',
    'How many windows. An array of n numbers has n − k + 1 windows of size k when k ≤ n: one when k = n, and n when k = 1. When k > n there is no window at all. The code must check that first; otherwise the first loop reads past the end, adds `undefined`, and every sum becomes `NaN`.',
    'The cost. Brute force does k additions for each of n − k + 1 windows: O(n × k), which is O(n²) when k is about half of n. The sliding window does k additions, then 2 sums for each of the other n − k windows: O(n) whatever k is, with O(1) memory.',
    'Negative numbers. Start the best at the first window’s sum, or at `-Infinity`, never at 0. When every number is negative, every window’s sum is below 0, and a best of 0 would be an answer no window has.',
    'Decimals. With whole numbers the running sum is exact. JavaScript stores most decimals only approximately, so each addition and subtraction can be off by a tiny amount, and over many moves the sum can drift. Round when you print, or add the window up from scratch now and then.',
    'What else a window can keep. Anything that can be updated when one item comes in and one leaves: a sum, a count of items over a limit, or a hash map of letter counts, which can find an anagram of a word inside a longer text. The largest number in each window is harder: when it leaves, a sum cannot tell you the next largest. A deque that keeps the window’s candidates in order can, which is a harder pattern.',
  ],

  figures: [
    {
      figure: 'window-slide',
      caption:
        'A window of 3 sliding along [4, 2, 7, 1, 8, 3, 5]. The first window adds up to 13. One step on, 1 comes in and 4 leaves: 13 + 1 − 4 = 10. The five windows add up to 13, 10, 16, 12 and 16.',
    },
  ],

  walkthrough: {
    intro: 'Three-day averages of a week of temperatures, with one loop that grows the window to 3 and then slides it.',
    code: {
      javascript: `const temperatures = [18, 21, 24, 21, 24, 27, 30]
const k = 3
const averages = []
let sum = 0

for (let end = 0; end < temperatures.length; end++) {
  sum = sum + temperatures[end]
  if (end >= k) {
    sum = sum - temperatures[end - k]
  }
  if (end >= k - 1) {
    averages.push(sum / k)
  }
}
console.log(averages.join(', '))
`,
    },
    steps: [
      { lines: [1, 4], text: 'Seven days of temperatures, a window of 3 days, an empty list for the averages, and the window’s sum, 0.' },
      { lines: [6, 7], text: '`end` visits every day. Each new day comes into the window: its temperature is added to the sum.' },
      { lines: [8, 10], text: 'From `end` 3 on, the window would hold 4 days, so the day k places back leaves and its temperature is taken away. At `end` 3 that is 18, from day 0.' },
      { lines: [11, 13], text: 'Once the window is full, from `end` 2 on, the sum divided by k is the average of the last 3 days. At `end` 2 it is 63 ÷ 3 = 21.' },
      { lines: [7, 12], text: 'At `end` 3 the sum becomes 63 + 21 − 18 = 66, an average of 22. Then 69 gives 23, 72 gives 24, and 81 gives 27.' },
      { lines: [15], text: 'Print the five averages, joined with commas.' },
    ],
    output: ['21, 22, 23, 24, 27'],
  },

  complexity: {
    time: {
      summary: 'k additions for the first window, then two sums for each move: about 2n, whatever k is.',
      best: 'There is no lucky list: every window must be seen. Even when k is n and there is one window, it takes n additions.',
      average: 'k + 2 × (n − k) sums, which grows in step with n.',
      worst: 'When k is 1, every move is two sums for a window of one number: about 2n.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'The first loop runs k times; the second runs n − k times, with one addition and one subtraction each.',
        'k + 2 × (n − k) is never more than 2n, so the work grows in step with n.',
        'Brute force does k additions for each of n − k + 1 windows: O(n × k).',
      ],
    },
    space: {
      summary: 'A running sum and the best so far, whatever n and k are.',
      growth: 'constant',
      why: [
        '`sum`, `best` and the indexes are single numbers.',
        'The averages version builds a list of n − k + 1 averages, but that list is its output.',
      ],
    },
  },

  prosCons: {
    pros: [
      'O(n) time whatever the window size, where adding up every window is O(n × k).',
      'O(1) memory: a sum and a best.',
      'Short code: build the first window, then add one item and take one away.',
    ],
    cons: [
      'It only works for things that can be updated by one item in and one out, such as sums and counts.',
      'Taking away the wrong item gives wrong sums without any error.',
      'With decimals, the running sum can drift by tiny amounts.',
    ],
  },

  mistakes: [
    {
      title: 'Starting the best at 0',
      text: 'With only negative numbers, every window adds up to less than 0, so a best that starts at 0 is never beaten and the answer is 0, which no window gives. Start it at the first window’s sum.',
      wrong: {
        javascript: `const numbers = [-5, -2, -8, -1]
const k = 2
let sum = numbers[0] + numbers[1]
let best = 0
for (let end = k; end < numbers.length; end++) {
  sum = sum + numbers[end] - numbers[end - k]
  best = Math.max(best, sum)
}
console.log(best)
`,
      },
      right: {
        javascript: `const numbers = [-5, -2, -8, -1]
const k = 2
let sum = numbers[0] + numbers[1]
let best = sum
for (let end = k; end < numbers.length; end++) {
  sum = sum + numbers[end] - numbers[end - k]
  best = Math.max(best, sum)
}
console.log(best)
`,
      },
    },
    {
      title: 'Taking away the wrong number',
      text: 'The number that leaves is `numbers[end - k]`. `numbers[end - k + 1]` is the new start, which is still inside the window. The code runs without an error and quietly gives wrong sums.',
    },
    {
      title: 'Forgetting a list shorter than k',
      text: 'With k bigger than the list, the first loop reads past the end and adds `undefined`, and every sum becomes `NaN`. Check `k > numbers.length` first and decide what the answer should be.',
    },
  ],

  applications: [
    {
      title: 'Moving averages',
      text: 'Weather reports and charts of prices often show the average of the last several days, worked out again each day as the newest day comes in and the oldest drops out.',
    },
    {
      title: 'Smoothing sensor readings',
      text: 'A step counter or a thermometer that takes many readings a second can average the last few to hide jitter, updating the sum as each reading arrives.',
    },
    {
      title: 'Counting recent events',
      text: 'A website that limits how many messages a user may send per minute can keep a count for each second and the total of the last 60 counts: each second one count comes in and one leaves.',
    },
  ],

  interview: [
    {
      id: 'sliding-window-fixed-why',
      level: 'beginner',
      type: 'concept',
      question: 'Why is a sliding window faster than adding up every window of k numbers from scratch?',
      expects:
        'Neighbouring windows share k − 1 numbers, so the next sum is the last sum plus the number that comes in minus the one that leaves. That is O(1) per move and O(n) in all, instead of O(k) per window and O(n × k) in all.',
      approach: 'Write two neighbouring windows one above the other and see what they have in common.',
      steps: [
        'The window from start to start + k − 1 and the next one share every number but two.',
        'So the next sum is the last sum + the new number − the number that left.',
        'Building the first window is k additions; each of the other n − k windows is two sums.',
      ],
      why: 'Work that has already been done is kept instead of repeated, so the cost no longer depends on k.',
      alternatives: ['Running totals from the start of the array give the sum of any stretch with one subtraction, at the cost of O(n) memory.'],
      hints: ['What do the window at 0 to 2 and the window at 1 to 3 have in common?', 'Moving the window on by one adds the number that comes in and takes away the one that leaves: two steps, whatever k is.'],
      followUps: ['Which questions about a window cannot be updated this way?'],
    },
    {
      id: 'sliding-window-fixed-averages',
      level: 'intermediate',
      type: 'coding',
      question: 'Return the average of every k numbers in a row of an array, in order. Return an empty array if k is bigger than the array. Write it as `windowAverages(numbers, k)`.',
      expects:
        'One loop that adds each new number, takes away `numbers[end - k]` once the window is past size k, and records sum ÷ k once the window is full. O(n) time and O(1) memory besides the output.',
      approach: 'Grow the window to size k, then slide it, recording the average after each move.',
      steps: [
        'Keep a running sum and an empty list of averages.',
        'For each `end`, add `numbers[end]`; if `end >= k`, take away `numbers[end - k]`.',
        'If `end >= k - 1`, the window is full: push `sum / k`.',
        'Return the list; it stays empty when k is bigger than the array.',
      ],
      code: {
        javascript: `function windowAverages(numbers, k) {
  const averages = []
  let sum = 0
  for (let end = 0; end < numbers.length; end++) {
    sum = sum + numbers[end]
    if (end >= k) {
      sum = sum - numbers[end - k]
    }
    if (end >= k - 1) {
      averages.push(sum / k)
    }
  }
  return averages
}

console.log(windowAverages([1, 3, 2, 6, -1], 2))
`,
      },
      why: 'Each window’s sum is the last one with one number added and one taken away, so every average costs a fixed amount of work.',
      complexity: { time: 'O(n).', space: 'O(1) besides the n − k + 1 averages returned.' },
      alternatives: ['Add up each window from scratch: O(n × k) time.'],
      hints: ['When is the window first full?', 'Which index leaves when `end` moves on?'],
      run: {
        kind: 'function',
        functionName: 'windowAverages',
        starter: {
          javascript: `function windowAverages(numbers, k) {
  // Return the average of each run of k numbers in a row, in order.
  return []
}
`,
        },
        tests: [
          { args: [[1, 3, 2, 6, -1], 2], returns: [2, 2.5, 4, 2.5] },
          { args: [[1, 2], 3], returns: [] },
          { args: [[5], 1], returns: [5] },
          { args: [[4, 4, 4], 3], returns: [4] },
          { args: [[-2, 2, -2, 2], 2], returns: [0, 0, 0] },
          { args: [[1, 2, 3, 4], 1], returns: [1, 2, 3, 4] },
        ],
      },
      followUps: ['How would you avoid the sum drifting with decimal numbers?'],
    },
    {
      id: 'sliding-window-fixed-trace',
      level: 'beginner',
      type: 'output',
      question: 'What does this program print?',
      snippet: {
        javascript: `const numbers = [1, 5, 2, 6, 3]
const k = 2
let sum = numbers[0] + numbers[1]
console.log(sum)
for (let end = k; end < numbers.length; end++) {
  sum = sum + numbers[end] - numbers[end - k]
  console.log(sum)
}
`,
      },
      expects:
        'The sums of the four windows of 2: 6, then 6 + 2 − 1 = 7, then 7 + 6 − 5 = 8, then 8 + 3 − 2 = 9. It prints 6, 7, 8 and 9.',
      approach: 'Write down which number comes in and which leaves at each value of `end`.',
      steps: [
        'The first window is 1 + 5 = 6.',
        '`end` 2: 2 comes in, 1 leaves: 7. `end` 3: 6 in, 5 out: 8.',
        '`end` 4: 3 in, 2 out: 9.',
      ],
      why: 'Each value of `end` is one move of the window, so there are n − k + 1 = 4 sums in all.',
      alternatives: [],
      hints: ['Write the window under the numbers and move it one place at a time.', 'What is `end - k` when `end` is 2?'],
      followUps: ['What would it print with k = 5?'],
    },
  ],

  exercises: [
    {
      id: 'sliding-window-fixed-largest',
      title: 'The best k in a row',
      level: 'beginner',
      kind: 'function',
      functionName: 'largestSum',
      prompt: [
        'Write a function `largestSum(numbers, k)` that returns the largest sum of k numbers in a row in `numbers`. If there are fewer than k numbers, return `null`.',
      ],
      examples: [
        { input: 'largestSum([4, 2, 7, 1, 8, 3, 5], 3)', output: '16', note: '7 + 1 + 8 and 8 + 3 + 5 both make 16.' },
        { input: 'largestSum([4, 2], 3)', output: 'null' },
      ],
      constraints: ['numbers holds 0 to 10 whole numbers from −20 to 50.', 'k is a whole number from 1 to 10.'],
      starter: {
        javascript: `function largestSum(numbers, k) {
  let best = 0
  // Your code here
  return best
}
`,
      },
      tests: [
        { args: [[4, 2, 7, 1, 8, 3, 5], 3], returns: 16 },
        { args: [[4, 2], 3], returns: null },
        { args: [[3, -1, 9, 4], 1], returns: 9 },
        { args: [[-5, -2, -8, -1], 2], returns: -7 },
        { args: [[1, 2, 3, 4, 5, 6], 6], returns: 21 },
        { args: [[], 1], returns: null },
      ],
      hints: [
        'Check for a list shorter than k first.',
        'Add up the first k numbers, and call that the best so far.',
        'Then for each `end` from k on, add `numbers[end]`, take away `numbers[end - k]`, and keep the larger of the sum and the best.',
      ],
      solutions: [
        {
          title: 'Slide the window',
          code: {
            javascript: `function largestSum(numbers, k) {
  if (k > numbers.length) {
    return null
  }
  let sum = 0
  for (let i = 0; i < k; i++) {
    sum = sum + numbers[i]
  }
  let best = sum
  for (let end = k; end < numbers.length; end++) {
    sum = sum + numbers[end] - numbers[end - k]
    best = Math.max(best, sum)
  }
  return best
}
`,
          },
          explanation:
            'The first window is added up once. Every later window is the last one with one number added and one taken away. The best starts at the first window, so all-negative lists work.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Brute force: add up every window',
          code: {
            javascript: `function largestSum(numbers, k) {
  if (k > numbers.length) {
    return null
  }
  let best = -Infinity
  for (let start = 0; start + k <= numbers.length; start++) {
    let sum = 0
    for (let i = start; i < start + k; i++) {
      sum = sum + numbers[i]
    }
    best = Math.max(best, sum)
  }
  return best
}
`,
          },
          explanation:
            'Each of the n − k + 1 windows is added up from scratch. Easy to check, but the work grows with k as well as with n.',
          complexity: { time: 'O(n × k).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'sliding-window-fixed-vowels',
      title: 'Most vowels in a row',
      level: 'intermediate',
      kind: 'function',
      functionName: 'mostVowels',
      prompt: [
        'Write a function `mostVowels(text, k)` that returns the most vowels (a, e, i, o or u) found in any k characters in a row of `text`. If `text` has fewer than k characters, return 0.',
        '`\'aeiou\'.includes(letter)` is true when `letter` is one of the five vowels.',
      ],
      examples: [
        { input: "mostVowels('abciiidef', 3)", output: '3', note: 'iii.' },
        { input: "mostVowels('rhythm', 2)", output: '0' },
      ],
      constraints: ['text holds 0 to 20 small letters.', 'k is a whole number from 1 to 20.'],
      starter: {
        javascript: `function mostVowels(text, k) {
  let count = 0
  for (const letter of text) {
    if ('aeiou'.includes(letter)) {
      count++
    }
  }
  return count
}
`,
      },
      tests: [
        { args: ['abciiidef', 3], returns: 3 },
        { args: ['aeiou', 2], returns: 2 },
        { args: ['rhythm', 2], returns: 0 },
        { args: ['', 1], returns: 0 },
        { args: ['banana', 2], returns: 1 },
        { args: ['sky', 4], returns: 0 },
      ],
      hints: [
        'The starter counts the vowels of the whole text. You need the count of each window of k.',
        'Count the vowels in the first k characters.',
        'Slide: add 1 if `text[end]` is a vowel, take 1 away if `text[end - k]` is, and keep the best count.',
      ],
      solutions: [
        {
          title: 'Slide a window of k characters',
          code: {
            javascript: `function mostVowels(text, k) {
  if (k > text.length) {
    return 0
  }
  let count = 0
  for (let i = 0; i < k; i++) {
    if ('aeiou'.includes(text[i])) {
      count++
    }
  }
  let best = count
  for (let end = k; end < text.length; end++) {
    if ('aeiou'.includes(text[end])) {
      count++
    }
    if ('aeiou'.includes(text[end - k])) {
      count--
    }
    best = Math.max(best, count)
  }
  return best
}
`,
          },
          explanation:
            'The window keeps a count instead of a sum. The character coming in adds 1 if it is a vowel, and the character leaving takes 1 away if it was one.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
        {
          title: 'Brute force: count every window',
          code: {
            javascript: `function mostVowels(text, k) {
  let best = 0
  for (let start = 0; start + k <= text.length; start++) {
    let count = 0
    for (let i = start; i < start + k; i++) {
      if ('aeiou'.includes(text[i])) {
        count++
      }
    }
    best = Math.max(best, count)
  }
  return best
}
`,
          },
          explanation:
            'Count the vowels of each window from scratch. When the text is shorter than k the outer loop never runs and the answer stays 0.',
          complexity: { time: 'O(n × k).', space: 'O(1).' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'window-sum',
    input: { numbers: [4, 2, 7, 1, 8, 3, 5], k: 3, method: 'slide' },
    intro: 'The largest sum of 3 in a row in [4, 2, 7, 1, 8, 3, 5], the list from the lesson. Watch each move add the number that comes in and take away the one that leaves.',
  },

  experiment: {
    visualizer: 'window-sum',
    intro: 'Change the numbers, the window size k and the way, and run it again. The counts at the end compare the sums of the window with the additions of brute force.',
    tasks: [
      'Switch to brute force on the same numbers. Predict how many additions it makes, then compare with the 11 sums of the window.',
      'Set k to 1. Predict the answer, and which way does fewer sums now.',
      'Set k to 7, the whole list. Predict how many windows there are and how many sums each way makes.',
      'Use only negative numbers. Predict whether the answer can be below zero, then check.',
    ],
  },

  quiz: [
    {
      id: 'sliding-window-fixed-quiz-sums',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const numbers = [3, 1, 4, 1, 5]
let best = numbers[0] + numbers[1]
let sum = best
for (let end = 2; end < numbers.length; end++) {
  sum = sum + numbers[end] - numbers[end - 2]
  if (sum > best) {
    best = sum
    console.log('new best ' + best)
  }
}
console.log(best)
`,
      },
      answer: ['new best 5', 'new best 6', '6'],
      why: 'The windows of 2 add up to 4, 5, 5 and 6. The best starts at 4; 5 beats it, the second 5 does not, and 6 does. Then the best, 6, is printed.',
    },
    {
      id: 'sliding-window-fixed-quiz-count',
      type: 'choice',
      question: 'How many windows of 3 numbers in a row does an array of 7 numbers have?',
      options: [
        { text: '5', correct: true, why: 'n − k + 1 = 7 − 3 + 1. The windows start at positions 0 to 4.' },
        { text: '7', why: 'That is one per number, but a window starting at position 5 or 6 would run past the end.' },
        { text: '4', why: 'That is n − k, which forgets the window that starts at position 0.' },
        { text: '21', why: 'That is 7 × 3, the numbers times the size, not the number of windows.' },
      ],
    },
    {
      id: 'sliding-window-fixed-quiz-leaves',
      type: 'bug',
      question: 'This should print 16, the largest sum of 3 in a row. It prints 15. Which line is wrong?',
      code: {
        javascript: `function largestWindow(numbers, k) {
  let sum = 0
  for (let i = 0; i < k; i++) {
    sum = sum + numbers[i]
  }
  let best = sum
  for (let end = k; end < numbers.length; end++) {
    sum = sum + numbers[end] - numbers[end - k + 1]
    best = Math.max(best, sum)
  }
  return best
}

console.log(largestWindow([4, 2, 7, 1, 8, 3, 5], 3))
`,
      },
      line: 8,
      fixed: {
        javascript: `function largestWindow(numbers, k) {
  let sum = 0
  for (let i = 0; i < k; i++) {
    sum = sum + numbers[i]
  }
  let best = sum
  for (let end = k; end < numbers.length; end++) {
    sum = sum + numbers[end] - numbers[end - k]
    best = Math.max(best, sum)
  }
  return best
}

console.log(largestWindow([4, 2, 7, 1, 8, 3, 5], 3))
`,
      },
      fixedPrints: ['16'],
      why: 'The number leaving is k places behind `end`, at `end - k`. `end - k + 1` is the new start, still inside the window, so the wrong number is taken away and every sum after the first is wrong.',
    },
    {
      id: 'sliding-window-fixed-quiz-full',
      type: 'blank',
      question: 'Fill in the gap so that an average is recorded only once the window holds k days, printing 21, 22, 23, 24, 27.',
      code: {
        javascript: `const temperatures = [18, 21, 24, 21, 24, 27, 30]
const k = 3
const averages = []
let sum = 0
for (let end = 0; end < temperatures.length; end++) {
  sum = sum + temperatures[end]
  if (end >= k) {
    sum = sum - temperatures[end - k]
  }
  if (end >= ___) {
    averages.push(sum / k)
  }
}
console.log(averages.join(', '))
`,
      },
      answers: ['k - 1', 'k-1'],
      prints: ['21, 22, 23, 24, 27'],
      why: 'The window covers positions 0 to `end`, so it first holds k days when `end` is k − 1. Before that the sum is of fewer days and is not a three-day average.',
    },
    {
      id: 'sliding-window-fixed-quiz-index',
      type: 'choice',
      question: 'A window of 3 ends at index 5. It slides on, so that it ends at index 6. The number at which index leaves?',
      options: [
        { text: 'Index 3', correct: true, why: 'The window was 3 to 5 and becomes 4 to 6, so index 3 leaves. That is `end - k` with `end` at 6.' },
        { text: 'Index 4', why: 'Index 4 is the new start. It is still inside the window.' },
        { text: 'Index 6', why: 'Index 6 is the number that comes in, not the one that leaves.' },
        { text: 'Index 2', why: 'Index 2 left one move earlier, when the window that ended at index 4 moved on to end at index 5.' },
      ],
    },
    {
      id: 'sliding-window-fixed-quiz-steps',
      type: 'order',
      question: 'Put the steps of finding the largest sum of k numbers in a row in order.',
      steps: [
        'Check that the list has at least k numbers.',
        'Add up the first k numbers.',
        'Call that sum the best so far.',
        'Move the window one place: add the number that comes in and take away the one that leaves.',
        'Keep the larger of the best so far and the new sum, and repeat until the end of the list.',
      ],
      why: 'The first window has to be built before it can slide, and the best can only be compared once there is a first sum. Each move is then followed by a comparison.',
    },
  ],

  takeaways: [
    'A sliding window is a stretch of neighbouring items that moves along an array, kept up to date instead of worked out again.',
    'A fixed-size window of k moves by adding the item that comes in and taking away the one that leaves, at `end − k`.',
    'n items have n − k + 1 windows of size k, and none when k is bigger than n.',
    'Sliding takes O(n) time and O(1) memory; adding up every window from scratch takes O(n × k).',
    'Start the best at the first window, not at 0, so that negative numbers work.',
  ],

  related: [
    { lesson: 'sliding-window-variable', why: 'Windows that grow and shrink to follow a rule.' },
    { lesson: 'two-pointers-same-direction', why: 'Two pointers moving the same way, like the start and end of a window.' },
    { module: 'prefix-sums', why: 'Running totals that give the sum of any stretch, not just the next window.' },
    { lesson: 'hashing-patterns', why: 'Counting with a hash map, which a window can keep up to date.' },
  ],
}
