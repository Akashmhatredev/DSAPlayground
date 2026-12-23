// Lesson 2 of "Recursion". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'base-case-and-recursive-case',
  module: 'recursion',
  title: 'The base case and the recursive case',
  summary:
    'Every recursive function has a base case, answered directly, and a recursive case that calls itself on a smaller problem; designing those two parts is how recursion is written.',

  terms: [
    {
      term: 'base case',
      meaning: 'The case a recursive function answers directly, without calling itself. It is where the calls stop.',
    },
    {
      term: 'recursive case',
      meaning: 'The case where a recursive function calls itself on a smaller version of the problem and uses that answer.',
    },
  ],

  intro: [
    'The last lesson ended with two rules: a recursive function needs a case it can answer without calling itself, and every recursive call must move towards that case. Those two parts have names, and almost every recursive function you will ever write is built from them.',
    'This lesson names them, gives you a method for designing them, and shows the three ways they most often go wrong: a stopping point that is missing, one that is never reached, and one that gives the wrong answer.',
  ],

  why: [
    'Writing a recursive function from scratch can feel like pulling a rabbit out of a hat: how can a function use its own answer before it has one? Splitting it into two separate questions takes the magic away. What is the answer for the smallest input? And how does the answer for a bigger input follow from the answer for a smaller one?',
    'Answer those two questions and the function almost writes itself. Get either one wrong and the function returns wrong answers or never finishes, so knowing how to check them is the most useful skill in recursion.',
  ],

  analogy: [
    'You are sitting in a dark cinema and want to know which row you are in. You cannot see the row numbers. So you whisper to the person in front of you: which row are you in? They do not know either, so they ask the person in front of them, and so on towards the screen.',
    'The person in the front row does not need to ask anyone: there is nobody in front, so they know they are in row 1. They whisper back "1". The person behind them adds one and whispers back "2", and so on, until the answer reaches you.',
    'Everyone follows the same rule, except the front row, who answers straight away. That is the whole lesson: one special case answered directly, and one rule that asks the next person and adds one.',
  ],

  beginner: [
    'The case a recursive function answers directly, without calling itself, is its **base case**. The front row of the cinema is the base case: "row 1", no question needed. Every other case is a **recursive case**: the function calls itself on a smaller problem and uses that answer, as everyone behind the front row asks forward and adds one.',
    'Here is a function that adds up an array, built from exactly those two parts. `index` says where to start adding from.',
    {
      type: 'code',
      code: {
        javascript: `function sumFrom(numbers, index) {
  if (index === numbers.length) {
    return 0
  }
  return numbers[index] + sumFrom(numbers, index + 1)
}

console.log(sumFrom([3, 5, 2], 0))
`,
      },
      caption: 'Prints 10.',
    },
    'Lines 2 to 4 are the base case. When `index` has moved past the last item, there is nothing left to add, so the answer is 0, without another call. Line 5 is the recursive case: the total from `index` on is the item at `index` plus the total of everything after it, and the recursive call works that out.',
    'A good way to design any recursive function is to answer three questions in this order:',
    {
      type: 'list',
      ordered: true,
      items: [
        'What is the smallest input, and what is its answer? That is the base case.',
        'If you already had the answer for a slightly smaller input, how would you get the answer for this one? That is the recursive case.',
        'Does every recursive call really get smaller, and will it always reach the base case? If not, fix one of the first two.',
      ],
    },
    {
      type: 'callout',
      kind: 'note',
      title: 'Trust the smaller call',
      text: 'When you write the recursive case, do not try to follow every call in your head. Assume the recursive call returns the right answer for the smaller input, and only ask: is my own step correct? If the base case is right and each step is right, the whole function is right.',
    },
  ],

  technical: [
    'The base case is checked first. A recursive function begins with its base case so that the smallest input is caught before any recursive call is made. If the recursive call came first, the function would call itself again before ever reaching its check, and the calls would never stop.',
    'A function can have more than one base case. A function that checks whether a word reads the same backwards removes the first and last letters each time, so the word shrinks by two letters per call. Starting from an even length it ends at the empty word; from an odd length it ends at one letter. Both are answered directly, so both are base cases.',
    'The base cases must catch every way the input can shrink. If a function steps down by 2 from 5, it goes 5, 3, 1, -1, -3 and never meets a check for exactly 0. Checking `n <= 0` instead of `n === 0` catches it, whatever number it starts from.',
    'Every recursive call must move towards a base case by a measurable step: a number that gets smaller, an array or a string that gets shorter, an index that moves towards the end. Ask what is being measured, and check it changes in the right direction on every path through the function.',
    'When a base case is missing or never reached, the calls carry on until JavaScript has no room left for them. It then stops the whole program with `RangeError`. The next lesson shows what that room is and why it runs out.',
    {
      type: 'table',
      head: ['Function', 'Base case', 'Recursive case', 'What gets smaller'],
      rows: [
        ['Add up an array from index', 'index is past the end: 0', 'item at index + total from index + 1', 'the part of the array left'],
        ['Count the digits of n', 'n is below 10: 1 digit', '1 + digits of n without its last digit', 'the number of digits'],
        ['Count down from n', 'n is 0: stop', 'print n, count down from n − 1', 'n'],
        ['Read the same backwards', 'length 0 or 1: yes', 'ends match, and the middle reads the same', 'the length, by two'],
      ],
      caption: 'The two parts of four recursive functions',
    },
  ],

  figures: [
    {
      figure: 'cinema-rows',
      caption:
        'Finding your row by asking the row in front. The question goes forward to row 1, the base case, which knows its answer. The answers come back, and each row adds one: the recursive case.',
    },
  ],

  walkthrough: {
    intro: 'Counting the digits of a number with a base case for one-digit numbers and a recursive case that drops the last digit.',
    code: {
      javascript: `function countDigits(n) {
  if (n < 10) {
    return 1
  }
  const shorter = Math.floor(n / 10)
  return 1 + countDigits(shorter)
}

console.log(countDigits(5072))
console.log(countDigits(7))
`,
    },
    steps: [
      { lines: [9], text: 'The program asks how many digits 5072 has.' },
      { lines: [1, 2], text: 'Inside the call, n is 5072. It is not below 10, so this is not the base case.' },
      { lines: [5], text: 'Dividing by 10 and rounding down drops the last digit: 5072 becomes 507. The number is smaller, so the calls make progress.' },
      { lines: [6], text: 'The recursive case: 5072 has one digit more than 507. The call waits for countDigits(507), which waits for countDigits(50), which waits for countDigits(5).' },
      { lines: [2, 3], text: 'In countDigits(5), n is below 10: the base case. A one-digit number has 1 digit, so it returns 1 without calling again.' },
      { lines: [6], text: 'The answers come back up: 50 has 1 + 1 = 2 digits, 507 has 3, and 5072 has 4.' },
      { lines: [9], text: 'Back in the program, 4 is printed.' },
      { lines: [10], text: 'countDigits(7) is the base case straight away: 1 is printed, and no recursive call is made at all.' },
    ],
    output: ['4', '1'],
  },

  complexity: {
    time: {
      summary: 'For adding up an array: one call per item plus one for the base case, each doing a fixed amount of work.',
      best: 'There is no lucky array: every item must be added, so every call is made.',
      average: 'n + 1 calls for an array of n items.',
      worst: 'n + 1 calls: the work grows in step with the length of the array.',
      growth: { best: 'linear', average: 'linear', worst: 'linear' },
      why: [
        'Each recursive call moves the index on by one, so there is one call for each item.',
        'The base case adds one more call, when the index is past the end.',
        'Each call does one comparison and one addition: a fixed amount, n + 1 times.',
      ],
    },
    space: {
      summary: 'All the calls are open at once at the deepest point, so the memory grows with the length of the array.',
      growth: 'linear',
      why: [
        'The first call cannot finish until the call after it has, and so on to the base case.',
        'So when the base case runs, n + 1 calls are open, each holding its own index.',
        'The numbers themselves are not copied: every call gets the same array and only a different index.',
      ],
    },
  },

  prosCons: {
    pros: [
      'Thinking in a base case and a recursive case turns a puzzling problem into two small questions.',
      'Checking a recursive function means checking two short pieces of code, not following every call.',
      'The same pattern works for numbers, arrays, strings and things nested inside each other.',
    ],
    cons: [
      'A base case that misses one way the input can shrink lets the calls run on until the program fails.',
      'Choosing the wrong answer for the base case makes every answer built on it wrong too.',
      'Some problems need several base cases, and it is easy to forget one.',
    ],
  },

  mistakes: [
    {
      title: 'A base case that can be stepped over',
      text: 'Stepping down by 2 from an odd number never lands on exactly 0, so a check for `n === 0` is never true and the calls never stop. A check for `n <= 0` catches every number at or past the end.',
      wrong: {
        javascript: `function everyOther(n) {
  if (n === 0) {
    return
  }
  console.log(n)
  everyOther(n - 2)
}

everyOther(5)
`,
      },
      right: {
        javascript: `function everyOther(n) {
  if (n <= 0) {
    return
  }
  console.log(n)
  everyOther(n - 2)
}

everyOther(5)
`,
      },
    },
    {
      title: 'The wrong answer in the base case',
      text: 'Every answer is built on top of the base case, so a wrong base case spoils every answer. Adding up nothing gives 0, not 1. With `return 1` the total of [3, 5, 2] comes out as 11, and no amount of fixing the recursive case will help.',
      wrong: {
        javascript: `function sumFrom(numbers, index) {
  if (index === numbers.length) {
    return 1
  }
  return numbers[index] + sumFrom(numbers, index + 1)
}

console.log(sumFrom([3, 5, 2], 0))
`,
      },
      right: {
        javascript: `function sumFrom(numbers, index) {
  if (index === numbers.length) {
    return 0
  }
  return numbers[index] + sumFrom(numbers, index + 1)
}

console.log(sumFrom([3, 5, 2], 0))
`,
      },
    },
    {
      title: 'Calling before checking',
      text: 'If the recursive call is made before the base case is checked, the function calls itself again before it ever gets to the check. Put the base case at the top of the function.',
      wrong: {
        javascript: `function countDown(n) {
  countDown(n - 1)
  if (n === 0) {
    return
  }
  console.log(n)
}

countDown(3)
`,
      },
      right: {
        javascript: `function countDown(n) {
  if (n === 0) {
    return
  }
  countDown(n - 1)
  console.log(n)
}

countDown(3)
`,
      },
    },
  ],

  applications: [
    {
      title: 'Listing every file',
      text: 'A program that lists every file inside a folder has a base case, a file, which is listed directly, and a recursive case, a folder, which is listed by doing the same thing for everything inside it.',
    },
    {
      title: 'Checking brackets inside brackets',
      text: 'Code and maths are full of brackets inside brackets. A checker can treat a bracket with nothing inside as the base case, and a bracket around other brackets as the recursive case.',
    },
    {
      title: 'Searching by halves',
      text: 'Binary search can be written recursively: the base case is a search range with nothing left in it, and the recursive case looks at the middle and searches one half.',
    },
  ],

  interview: [
    {
      id: 'base-case-and-recursive-case-define',
      level: 'beginner',
      type: 'concept',
      question: 'What are the base case and the recursive case of a recursive function? Can a function have more than one base case?',
      expects:
        'The base case is answered directly, without a recursive call, and is where the calls stop. The recursive case calls the function on a smaller input and builds the answer from it. Yes: a function needs as many base cases as there are smallest inputs it can reach, such as both 0 and 1 letters when a string shrinks by two.',
      approach: 'Use a short example, such as adding up an array, and point to each part in it.',
      steps: [
        'The base case: the smallest input, answered without calling the function again, such as an empty array totalling 0.',
        'The recursive case: the answer for this input, built from the answer for a smaller one, such as the first item plus the total of the rest.',
        'Every recursive call must move towards a base case, or the calls never end.',
        'There can be several base cases when the input can end in more than one smallest form.',
      ],
      why: 'Every chain of calls must end in a case that makes no further call, and every chain must reach one, which is why the two parts and the progress between them matter.',
      alternatives: [],
      hints: ['What does a recursive function return without calling itself?', 'What if the input can shrink by two at a time?'],
      followUps: ['What happens if the base case is never reached?', 'How do you choose what the base case returns?'],
    },
    {
      id: 'base-case-and-recursive-case-debug',
      level: 'intermediate',
      type: 'debugging',
      question: 'This function should add up the even numbers from n down to 0, for even n. A colleague calls it with 7 and the program crashes. What is wrong, and how do you fix it?',
      snippet: {
        javascript: `function sumEvens(n) {
  if (n === 0) {
    return 0
  }
  return n + sumEvens(n - 2)
}

console.log(sumEvens(6))
`,
      },
      expects:
        'From an odd number, n goes 7, 5, 3, 1, -1 and skips 0, so the base case is never reached and the calls never stop until a RangeError. Checking n <= 0 fixes the crash; deciding what odd inputs should mean is a separate question to ask.',
      approach: 'Follow the values n takes for the input that crashes, and see whether any of them meets the base case.',
      steps: [
        'Trace n for 7: 7, 5, 3, 1, -1, -3, and so on for ever.',
        'None of them is exactly 0, so the base case never runs.',
        'Change the check to n <= 0, which catches every value at or past the end.',
        'Mention that for odd n the function now adds odd numbers, so either reject odd input or round it down first.',
      ],
      code: {
        javascript: `function sumEvens(n) {
  if (n <= 0) {
    return 0
  }
  return n + sumEvens(n - 2)
}

console.log(sumEvens(6))
console.log(sumEvens(7))
`,
      },
      why: 'A base case written as "less than or equal" cannot be stepped over, so every chain of calls stops however the input starts.',
      complexity: { time: 'O(n): n goes down by 2 each time, so about n ÷ 2 calls.', space: 'O(n): about n ÷ 2 calls are open at the deepest point.' },
      alternatives: ['Round n down to an even number before the first call, then the original check works.'],
      hints: ['Write down the values of n for an input of 7.', 'Is there a check that cannot be jumped over?'],
      followUps: ['What should sumEvens(7) return?', 'How would a loop version avoid the same bug?'],
    },
    {
      id: 'base-case-and-recursive-case-count',
      level: 'beginner',
      type: 'coding',
      question: 'Write a recursive function count(items, target) that returns how many times target appears in an array.',
      expects:
        'Base case: an empty array contains target 0 times. Recursive case: 1 or 0 for the first item, plus the count in the rest. O(n) calls; using an index avoids copying the array in each call.',
      approach: 'Decide what an empty array returns, then describe the count for an array in terms of the count for the array without its first item.',
      steps: [
        'Use an index to mark where the rest of the array starts.',
        'Base case: the index is past the end, so return 0.',
        'Recursive case: add 1 if the item at the index is target, then add the count from index + 1.',
      ],
      code: {
        javascript: `function count(items, target, index = 0) {
  if (index === items.length) {
    return 0
  }
  let here = 0
  if (items[index] === target) {
    here = 1
  }
  return here + count(items, target, index + 1)
}

console.log(count([3, 1, 3, 3], 3))
`,
      },
      why: 'The index moves one item along per call, so the calls reach the end of the array, and the counts of each item add up on the way back.',
      complexity: { time: 'O(n).', space: 'O(n) calls open at the deepest point.' },
      alternatives: ['Use items.slice(1) for the rest of the array: simpler, but it copies the array in every call.', 'A loop with a counter needs no calls at all.'],
      hints: ['How many times does anything appear in an empty array?', 'How does the count for [3, 1, 3] relate to the count for [1, 3]?'],
      run: {
        kind: 'function',
        functionName: 'count',
        starter: {
          javascript: `function count(items, target) {
  // Return how many times target appears in items, using a recursive call.
  return 0
}
`,
        },
        tests: [
          { args: [[3, 1, 3, 3], 3], returns: 3 },
          { args: [[], 5], returns: 0 },
          { args: [[2], 2], returns: 1 },
          { args: [[1, 2, 4], 7], returns: 0 },
          { args: [['a', 'b', 'a'], 'a'], returns: 2 },
        ],
      },
      followUps: ['What does `index = 0` in the parameter list do?', 'How deep do the calls go for an array of a million items?'],
    },
  ],

  exercises: [
    {
      id: 'base-case-and-recursive-case-sum-digits',
      title: 'Add up the digits',
      level: 'beginner',
      kind: 'function',
      functionName: 'sumDigits',
      prompt: [
        'Write a recursive function `sumDigits(n)` that returns the total of the digits of a whole number n. The digits of 5072 add up to 5 + 0 + 7 + 2 = 14.',
        'The last digit of n is `n % 10`, and n without its last digit is `Math.floor(n / 10)`.',
      ],
      examples: [
        { input: 'sumDigits(5072)', output: '14' },
        { input: 'sumDigits(9)', output: '9', note: 'A single digit adds up to itself.' },
      ],
      constraints: ['n is a whole number, 0 or more.', 'Use a recursive call, not a loop.'],
      starter: {
        javascript: `function sumDigits(n) {
  return n % 10
}
`,
      },
      tests: [
        { args: [5072], returns: 14 },
        { args: [9], returns: 9 },
        { args: [0], returns: 0 },
        { args: [10], returns: 1 },
        { args: [99999], returns: 45 },
        { args: [1000001], returns: 2 },
      ],
      hints: [
        'Which numbers can you answer straight away? Think about numbers with one digit.',
        'The digits of 5072 add up to the last digit, 2, plus the digits of 507.',
        'Base case: n < 10 returns n. Recursive case: n % 10 + sumDigits(Math.floor(n / 10)).',
      ],
      solutions: [
        {
          title: 'Last digit, plus the digits of the rest',
          code: {
            javascript: `function sumDigits(n) {
  if (n < 10) {
    return n
  }
  return (n % 10) + sumDigits(Math.floor(n / 10))
}
`,
          },
          explanation:
            'A one-digit number is its own total: that is the base case. Any longer number is its last digit plus the total of the number without that digit, which has one digit fewer, so every call gets closer to the base case.',
          complexity: { time: 'O(d) calls for a number with d digits.', space: 'O(d) calls open at once.' },
        },
        {
          title: 'Base case at 0 instead',
          code: {
            javascript: `function sumDigits(n) {
  if (n === 0) {
    return 0
  }
  return (n % 10) + sumDigits(Math.floor(n / 10))
}
`,
          },
          explanation:
            'Stopping at 0 also works: dropping digits always ends at 0, and the digits of 0 add up to 0. It makes one more call than the first version, because a one-digit number is split into itself and 0.',
          complexity: { time: 'O(d) calls.', space: 'O(d).' },
        },
      ],
    },
    {
      id: 'base-case-and-recursive-case-palindrome',
      title: 'Reads the same backwards',
      level: 'intermediate',
      kind: 'function',
      functionName: 'isPalindrome',
      prompt: [
        'Write a recursive function `isPalindrome(word)` that returns true when the word reads the same backwards, and false when it does not.',
        'Compare the first and last letters. If they match, the answer is whether the middle, without those two letters, reads the same backwards.',
      ],
      examples: [
        { input: "isPalindrome('level')", output: 'true' },
        { input: "isPalindrome('lever')", output: 'false' },
        { input: "isPalindrome('')", output: 'true', note: 'An empty word reads the same either way.' },
      ],
      constraints: ['The word has lower-case letters only.', 'Use a recursive call.'],
      starter: {
        javascript: `function isPalindrome(word) {
  return word[0] === word[word.length - 1]
}
`,
      },
      tests: [
        { args: ['level'], returns: true },
        { args: ['lever'], returns: false },
        { args: [''], returns: true },
        { args: ['a'], returns: true },
        { args: ['abba'], returns: true },
        { args: ['abca'], returns: false },
        { args: ['racecar'], returns: true },
      ],
      hints: [
        'Which words can you answer without looking any further? There are two lengths.',
        'word.slice(1, -1) is the word without its first and last letters.',
        'If the ends differ, the answer is false at once. If they match, return isPalindrome of the middle.',
      ],
      solutions: [
        {
          title: 'Two base cases, then the middle',
          code: {
            javascript: `function isPalindrome(word) {
  if (word.length <= 1) {
    return true
  }
  if (word[0] !== word[word.length - 1]) {
    return false
  }
  return isPalindrome(word.slice(1, -1))
}
`,
          },
          explanation:
            'Words of length 0 and 1 read the same backwards: `word.length <= 1` catches both base cases, which matters because the word shrinks by two letters at a time. Different ends answer false straight away. Matching ends leave the question of the middle, which is two letters shorter.',
          complexity: { time: 'O(n) calls, and slice copies the middle each time: O(n²) in all.', space: 'O(n).' },
        },
        {
          title: 'Two positions instead of slicing',
          code: {
            javascript: `function isPalindrome(word, left = 0, right = word.length - 1) {
  if (left >= right) {
    return true
  }
  if (word[left] !== word[right]) {
    return false
  }
  return isPalindrome(word, left + 1, right - 1)
}
`,
          },
          explanation:
            'Instead of making a shorter word, two positions move inwards. When they meet or cross, every pair has matched. No word is copied, so each call does a fixed amount of work.',
          complexity: { time: 'O(n).', space: 'O(n) calls open, though only about n / 2 of them.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'sum-list',
    input: { numbers: [3, 5, 2] },
    intro: 'Adding up [3, 5, 2] with the function from the lesson. Watch the recursive case call itself with the next index, the base case return 0, and the totals add up on the way back.',
  },

  experiment: {
    visualizer: 'missing-base-case',
    intro: 'The same countdown, with its base case and without it. Without one, the visualizer stops after a few calls; real code would keep going until JavaScript stopped it.',
    tasks: [
      'Count down from 3 with the base case. How many calls are made, and which one is the base case?',
      'Now choose the version without a base case. What is printed after 0, and why?',
      'Without the base case, how many calls are open when the visualizer stops? Has any of them finished?',
      'With the base case, count down from 1. Then from 5. How does the number of calls change?',
    ],
  },

  quiz: [
    {
      id: 'base-case-and-recursive-case-quiz-digits',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `function countDigits(n) {
  if (n < 10) {
    return 1
  }
  return 1 + countDigits(Math.floor(n / 10))
}

console.log(countDigits(300))
`,
      },
      answer: ['3'],
      why: '300 becomes 30, then 3. 3 is below 10, so it returns 1, and the two calls above add 1 each: 3.',
    },
    {
      id: 'base-case-and-recursive-case-quiz-which',
      type: 'choice',
      question: 'In sumFrom from the lesson, which part is the base case?',
      options: [
        { text: 'The check for index === numbers.length, which returns 0.', correct: true, why: 'It answers without calling sumFrom again: there is nothing left to add.' },
        { text: 'The line that returns numbers[index] + sumFrom(numbers, index + 1).', why: 'That line calls sumFrom again, so it is the recursive case.' },
        { text: 'The first call, sumFrom([3, 5, 2], 0).', why: 'That starts the calls. The base case is about which case stops them.' },
        { text: 'There is no base case.', why: 'There is one, and without it the calls would never stop.' },
      ],
    },
    {
      id: 'base-case-and-recursive-case-quiz-step-over',
      type: 'bug',
      question: 'This should print 5, 3 and 1 and stop. It never stops. Which line is wrong?',
      code: {
        javascript: `function everyOther(n) {
  if (n === 0) {
    return
  }
  console.log(n)
  everyOther(n - 2)
}

everyOther(5)
`,
      },
      line: 2,
      fixed: {
        javascript: `function everyOther(n) {
  if (n <= 0) {
    return
  }
  console.log(n)
  everyOther(n - 2)
}

everyOther(5)
`,
      },
      fixedPrints: ['5', '3', '1'],
      why: 'From 5, n goes 5, 3, 1, -1, and never equals 0. The base case on line 2 must catch every n at or below 0.',
    },
    {
      id: 'base-case-and-recursive-case-quiz-blank',
      type: 'blank',
      question: 'Fill in what the base case returns, so that the program prints 10.',
      code: {
        javascript: `function sumFrom(numbers, index) {
  if (index === numbers.length) {
    return ___
  }
  return numbers[index] + sumFrom(numbers, index + 1)
}

console.log(sumFrom([4, 3, 2, 1], 0))
`,
      },
      answers: ['0'],
      prints: ['10'],
      why: 'The base case is the total of no items at all, which is 0. Any other number would be added to every total.',
    },
    {
      id: 'base-case-and-recursive-case-quiz-progress',
      type: 'choice',
      question: 'A function f(n) has the base case n === 0. Which recursive case is sure to reach it, for every n of 0 or more?',
      options: [
        { text: 'return 1 + f(n - 1)', correct: true, why: 'Every call is 1 smaller, so from any n of 0 or more it counts down to exactly 0.' },
        { text: 'return 1 + f(n)', why: 'n never changes, so the base case is never reached.' },
        { text: 'return 1 + f(n + 1)', why: 'n grows, moving away from the base case.' },
        { text: 'return 1 + f(n - 2)', why: 'From an odd n it steps over 0: 3, 1, -1.' },
      ],
    },
    {
      id: 'base-case-and-recursive-case-quiz-design',
      type: 'order',
      question: 'Put the steps for designing a recursive function in the order the lesson recommends.',
      steps: [
        'Find the smallest input and its answer: the base case.',
        'Describe the answer for an input in terms of the answer for a smaller input: the recursive case.',
        'Check that every recursive call gets smaller and always reaches the base case.',
      ],
      why: 'The recursive case is built on top of the base case, and the check makes sure the two meet.',
    },
  ],

  takeaways: [
    'The base case is answered directly, without a recursive call; it is where the calls stop.',
    'The recursive case calls the function on a smaller input and builds its answer from that one.',
    'Design it in three steps: the smallest input, the step from smaller to bigger, then a check that the calls always reach the base case.',
    'Check the base case first, catch every way the input can end, and give it the right answer, because every other answer is built on it.',
    'A missing or unreachable base case makes the calls run on until JavaScript stops the program with a RangeError.',
  ],

  related: [
    { lesson: 'recursion-intro', why: 'What a recursive function is, and how its calls wait for each other.' },
    { lesson: 'the-call-stack', why: 'Where the waiting calls are kept, and why too many of them stop the program.' },
    { lesson: 'binary-search', why: 'A search that can be written with a base case and a recursive case.' },
    { lesson: 'string-operations', why: 'Checking a palindrome with a loop instead.' },
  ],
}
