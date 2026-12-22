// Lesson 4 of "Interview problem-solving strategies". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'recognising-patterns',
  module: 'interview-strategies',
  title: 'Recognising patterns: which technique a problem wants',
  summary:
    'Problems rarely name their technique, but their wording, input and limits leave signals, such as sorted input or k in a row; recognise the signal, then check the technique on the example before you code.',

  terms: [
    {
      term: 'pattern recognition',
      meaning: 'Spotting, in the wording, the input and the limits of a new problem, the signals that point to a technique you already know.',
    },
  ],

  intro: [
    'You now have a whole toolbox: binary search, two pointers, sliding windows, prefix sums, hash maps and sets, backtracking, breadth-first search, greedy choices, dynamic programming, heaps, tries and more. In an interview, nobody tells you which one to use. The problem talks about songs, prices or friends, and the technique is for you to find.',
    'This lesson is about step 5 of the seven, optimise: getting from the brute force to something better by choosing the right technique. It gives you a table of signals, and a way to check a guess before you spend ten minutes coding it.',
  ],

  why: [
    'The brute force is usually within reach: try every pair, every stretch, every order. What makes it slow is repeated work: the same numbers added up again, the same list searched again, the same smaller problem solved again. Every technique in this course removes one kind of repeated work, and each kind leaves marks in the way a problem is worded.',
    '**Pattern recognition** is reading those marks: spotting, in the wording, the input and the limits of a new problem, the signals that point to a technique you already know. Without it, you try techniques at random or freeze. With it, you can say within a minute or two “this looks like a sliding window, because…”, and the interviewer can follow you, agree, or steer you.',
  ],

  analogy: [
    'When a warning light comes on in a cockpit, the pilot does not invent a fix on the spot. The aircraft carries a book of checklists, one for each kind of trouble: a fire in an engine, a door that will not lock, a loss of pressure. The skill in that moment is to read the instruments, recognise which trouble this is, and open the right checklist. From there, the steps are the same every time, whatever the weather.',
    'Problems work the same way. The signals in a problem are the warning lights: “sorted”, “k in a row”, “the fewest steps”. Each technique is a checklist you have already learned. Recognising which light is on tells you which checklist to open.',
  ],

  beginner: [
    'Here is a problem as an interviewer might say it: “You are given a list of numbers, sorted from smallest to largest, and a target. Find two numbers in the list that add up to the target.” The example is [1, 3, 4, 6, 8, 11] with a target of 10.',
    'Step 4 is the brute force: try every pair. Six numbers have 6 × 5 ÷ 2 = 15 pairs, and in this list the pair 4 and 6 is the tenth one tried. That works, but for n numbers it is up to n × (n − 1) ÷ 2 sums: O(n²).',
    'Step 5 asks what in the problem could make this faster. Read it again and pick out the signals:',
    {
      type: 'list',
      items: [
        'Sorted: the numbers are in order. That points to binary search or two pointers.',
        'Two numbers that add up to a target: a pair, and a sum that grows when either number grows.',
        'Nothing about neighbours or stretches in a row, so a sliding window does not fit.',
      ],
    },
    'Sorted and a pair point to two pointers from opposite ends. Start with the smallest and the largest. If their sum is too small, the smallest number is in no pair, because even the largest number is not enough for it: move left up. If the sum is too big, the largest number is out: move right down.',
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
      left++
    } else {
      right--
    }
  }
  return 'no pair'
}

console.log(pairWithSum([1, 3, 4, 6, 8, 11], 10))
`,
      },
      caption: 'Prints [4, 6].',
    },
    'Five sums instead of ten, and never more than n − 1 for n numbers: O(n). The signal did the hard part, and the technique was one you already knew. Here are the signals worth knowing by heart. Each row leads to the lesson that teaches its technique.',
    {
      type: 'table',
      caption: 'Signals in a problem, and the technique each points to',
      head: ['Technique', 'The signal', 'A problem that shows it'],
      rows: [
        ['Binary search', 'Sorted input, and one value or one position to find', 'Is this id in a sorted list of a million ids?'],
        ['Two pointers', 'Sorted input, and a pair, or work from both ends', 'Two prices that use up a budget exactly'],
        ['Sliding window', '“Every stretch of k in a row”, or the longest or shortest stretch that …', 'The best 7 days in a row of sales'],
        ['Prefix sums', 'Totals of many stretches of one list, or how many stretches sum to a number', 'The rainfall between any two dates, asked again and again'],
        ['Hash map', '“How many?”, “how often?”, or a pair with a sum in a list that is not sorted', 'The word used most often in a book'],
        ['Hash set', '“Have I seen this before?”', 'Does any customer appear twice?'],
        ['Recursion and backtracking', 'Something nested inside itself, or “all the ways”, “every arrangement”', 'Every order the 4 songs could be played in'],
        ['Breadth-first search', '“Nearest”, “fewest steps”, “fewest moves”', 'The fewest moves out of a maze'],
        ['Greedy', '“The best choice now” looks enough; check it with a counterexample first', 'As many meetings as fit in one room'],
        ['Dynamic programming', 'Overlapping subproblems: the brute force solves the same smaller problem again and again, to count ways or find a best total', 'The fewest coins that pay an amount'],
        ['Heap', '“The k largest”, “the k smallest”, or always the next smallest', 'The 10 highest scores, as scores keep arriving'],
        ['Trie', 'Words that share their beginnings: prefixes', 'Suggesting words as someone types'],
      ],
      links: [
        'binary-search',
        'two-pointers-opposite-ends',
        'sliding-window-fixed',
        'prefix-sums-intro',
        'hashing-patterns',
        'maps-and-sets-in-javascript',
        'backtracking-intro',
        'breadth-first-search',
        'greedy-intro',
        'dp-intro',
        'priority-queues',
        'tries-intro',
      ],
    },
    'Most signals are about one of two things: the shape of the input (sorted, a grid, words) or the shape of the question (a pair, a stretch, the fewest, the k largest). Read the problem for both.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the cockpit',
      text: 'The table is the book of checklists, and the signals are the warning lights. You do not need to invent a fix from scratch; you need to recognise which light is on, and then follow a checklist you already know.',
    },
  ],

  technical: [
    'A signal is a reason to try a technique, not a proof that it works. Before coding, check the guess three ways:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Can you say why it never skips the answer? For two pointers: each sum rules out a number that cannot be in any pair. If you cannot say why, the technique may be wrong.',
        'Trace it on the example. It takes a minute, and it is step 7 done early.',
        'Look for a counterexample, above all for greedy. Paying 6 with coins of 1, 3 and 4, largest first gives 4 + 1 + 1, but 3 + 3 is fewer.',
      ],
    },
    'Signals can mislead. “How many stretches add up to k” sounds like a sliding window. But a window needs adding a number to always make the sum bigger, and taking one away to make it smaller. With negative numbers that fails, and the window cannot tell when to shrink. The words that matter are “how many” and “stretches”: prefix sums, with a hash map counting the running totals seen so far. The detail that broke the first guess was in the limits: “the numbers may be negative”.',
    'When no signal jumps out, look at the brute force and name what it does twice. Adding up the same stretch again: a running total or prefix sums. Searching the same list again: a hash map or set, or sort once and use binary search. Solving the same smaller problem again: dynamic programming. Comparing every pair: sort first, then look at neighbours or use two pointers.',
    'The size of the input is a signal too. If n can be 100,000, an O(n²) method is 10 billion steps, far too many; look for O(n log n) or O(n). If n is at most 20, trying every subset, about a million of them, is fine, and backtracking may be exactly what is wanted.',
    'Signals also combine. “The largest in every window of k” is a sliding window plus a structure that knows its largest: a monotonic queue. “The cheapest route when roads have different lengths” is not breadth-first search, which counts links, but Dijkstra’s algorithm.',
    'Say the choice as a sentence with “because”: “the list is sorted and I need a pair, so two pointers, because each sum rules out one number”. The “because” is what the interviewer listens for, and gives them something to steer if the guess is wrong.',
  ],

  figures: [
    {
      figure: 'problem-signals',
      caption:
        'Two problems with their signals picked out. “Sorted” and “a pair” point to two pointers; “3 in a row” points to a sliding window. Under each, the technique at work on the lesson’s numbers.',
    },
  ],

  walkthrough: {
    intro:
      'The worked example both ways, counting the sums: brute force, then two pointers, the technique the signals chose. Then a target no pair reaches.',
    code: {
      javascript: `function pairEveryWay(numbers, target) {
  let sums = 0
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      sums = sums + 1
      if (numbers[i] + numbers[j] === target) {
        return numbers[i] + ' + ' + numbers[j] + ', ' + sums + ' sums'
      }
    }
  }
  return 'no pair, ' + sums + ' sums'
}

function pairTwoPointers(numbers, target) {
  let left = 0
  let right = numbers.length - 1
  let sums = 0
  while (left < right) {
    const sum = numbers[left] + numbers[right]
    sums = sums + 1
    if (sum === target) {
      return numbers[left] + ' + ' + numbers[right] + ', ' + sums + ' sums'
    }
    if (sum < target) {
      left++
    } else {
      right--
    }
  }
  return 'no pair, ' + sums + ' sums'
}

const numbers = [1, 3, 4, 6, 8, 11]
console.log(pairEveryWay(numbers, 10))
console.log(pairTwoPointers(numbers, 10))
console.log(pairEveryWay(numbers, 50))
console.log(pairTwoPointers(numbers, 50))
`,
    },
    steps: [
      { lines: [33, 34], text: 'The lesson’s example. First the brute force looks for a pair adding up to 10.' },
      { lines: [1, 5], text: 'pairEveryWay tries every pair: i picks the first number, j each number after it. One sum per pair.' },
      { lines: [6, 7], text: 'Every pair with 1 fails, then every pair with 3. The tenth pair, 4 and 6, adds up to 10.' },
      { lines: [35], text: 'The same question, using the signals: sorted, and a pair.' },
      { lines: [14, 17], text: 'left starts on the smallest number, right on the largest, and no sums yet.' },
      { lines: [18, 20], text: 'While they have not met, add the numbers they point at and count it: 1 + 11 = 12.' },
      { lines: [24, 28], text: '12 is too big, so 11 is in no pair: right moves down. 1 + 8 = 9 is too small, so 1 is out: left moves up.' },
      { lines: [18, 22], text: '3 + 8 = 11, too big; 3 + 6 = 9, too small; 4 + 6 = 10: return it after 5 sums.' },
      { lines: [36], text: 'A target of 50, which no pair reaches: the worst case for both.' },
      { lines: [3, 11], text: 'The brute force tries all 15 pairs, finds none, and returns no pair.' },
      { lines: [37], text: 'Two pointers, on the same target.' },
      { lines: [18, 30], text: 'Every sum is too small, so left moves up until it meets right: no pair after 5 sums, which is n − 1, the most it ever needs.' },
    ],
    output: ['4 + 6, 10 sums', '4 + 6, 5 sums', 'no pair, 15 sums', 'no pair, 5 sums'],
  },

  complexity: {
    time: {
      summary:
        'For the walkthrough’s two ways on n sorted numbers: the brute force tries up to n × (n − 1) ÷ 2 pairs, O(n²); two pointers make at most n − 1 sums, O(n). The badges are for two pointers.',
      best: 'The pair is the smallest and the largest number, so the first sum finds it: one step, whatever n is.',
      average: 'Each sum rules out one number for good, so the pair turns up within n − 1 sums.',
      worst: 'No pair at all: n − 1 sums before the pointers meet. The brute force would try all n × (n − 1) ÷ 2 pairs.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Each sum either finds the pair or moves one pointer one place inwards, ruling out one number.',
        'n numbers can only be ruled out n − 1 times before the pointers meet.',
        'The brute force has a loop inside a loop: 15 pairs for 6 numbers, 499,500 for 1,000.',
      ],
    },
    space: {
      summary: 'Both ways keep two positions and a count, however many numbers there are.',
      growth: 'constant',
      why: ['Neither builds a list: the brute force keeps i, j and sums; two pointers keep left, right, sum and sums.'],
    },
  },

  prosCons: {
    pros: [
      'It turns “I have no idea” into a short list of techniques to try, often within a minute or two.',
      'Each signal comes with a reason, which is exactly what you say out loud to the interviewer.',
      'A new problem is often an old technique in a new story, so what you know keeps paying off.',
      'Naming the repeated work in the brute force finds a technique even when no signal is obvious.',
    ],
    cons: [
      'A signal is only a guess: “stretches that sum to k” looks like a sliding window, and is not one when numbers can be negative.',
      'Leaning on a table can tempt you to force a familiar technique onto a problem that needs another.',
      'Some problems need two techniques together, and some need an idea no table holds.',
    ],
  },

  mistakes: [
    {
      title: 'Matching a word without checking what the technique needs',
      text: '“Shortest” does not always mean breadth-first search: with roads of different lengths it means Dijkstra’s algorithm. Check what a technique needs, such as sorted input or no negative numbers, against what the problem gives.',
    },
    {
      title: 'Using a sorted-input technique on input that is not sorted',
      text: 'Two pointers and binary search rely on order. On a list that is not sorted they give wrong answers without any error. Sort a copy first, which costs O(n log n), or choose a technique that does not need order, such as a hash set.',
      wrong: {
        javascript: `const numbers = [5, 1, 3, 9]
let left = 0
let right = numbers.length - 1
let found = 'no'
while (left < right) {
  const sum = numbers[left] + numbers[right]
  if (sum === 10) {
    found = 'yes'
    break
  }
  if (sum < 10) {
    left++
  } else {
    right--
  }
}
console.log(found)
`,
      },
      right: {
        javascript: `const numbers = [5, 1, 3, 9]
const seen = new Set()
let found = 'no'
for (const number of numbers) {
  if (seen.has(10 - number)) {
    found = 'yes'
  }
  seen.add(number)
}
console.log(found)
`,
      },
    },
    {
      title: 'Trusting the best-looking choice without a check',
      text: 'A greedy rule is the easiest code to write and the easiest to get wrong. Try small inputs against a sure method first: largest coin first fails for coins of 1, 3 and 4 and an amount of 6.',
    },
  ],

  applications: [
    {
      title: 'Interviews',
      text: 'Interview problems are often familiar techniques in a new story: a playlist, a calendar, a map. Recognising the technique under the story is how you get past the brute force in the time you have.',
    },
    {
      title: 'Reading code at work',
      text: 'The same signals help you read code. Two positions moving towards each other is two pointers; a Map from a running total to a count is prefix sums with a hash map. Naming the technique tells you what the code assumes, such as sorted input.',
    },
    {
      title: 'Choosing a ready-made tool',
      text: 'Languages build many of these techniques in: JavaScript has Map and Set, and Python has the modules heapq, a heap, and bisect, binary search. Recognising the shape of a problem tells you which tool to reach for instead of writing it again.',
    },
  ],

  interview: [
    {
      id: 'recognising-patterns-choose',
      level: 'beginner',
      type: 'concept',
      question: 'You are given a problem you have never seen. How do you decide which technique to use?',
      expects:
        'A method, not a guess: describe the brute force, then read the signals in the input (sorted? a grid? words?), the question (a pair, a stretch, the fewest, the k largest, all the ways) and the limits (how big n is). Name a technique with a reason, and trace it on the example before coding.',
      approach: 'Start from the brute force, and ask what in the problem could make it faster.',
      steps: [
        'Describe the brute force and its cost.',
        'Name what it does again and again: the same sums, the same searches, the same smaller problems.',
        'Read the signals: the shape of the input, the shape of the question, and the size of n.',
        'Choose a technique, say why it never skips the answer, and trace it on the example.',
      ],
      why: 'Every technique removes one kind of repeated work, and each kind shows in the wording, the input or the size of a problem.',
      alternatives: [],
      hints: ['What does the brute force do more than once?', 'Look at the input: is it sorted? Look at the question: a pair, a stretch, the fewest?'],
      followUps: ['What would you do if no signal fits?', 'How do you check a greedy idea before trusting it?'],
    },
    {
      id: 'recognising-patterns-playlist',
      level: 'intermediate',
      type: 'scenario',
      question:
        'A music app keeps, in order, the songs a listener played. The team wants the longest stretch of plays in a row with no song repeated. Which technique would you use, and how would you get there?',
      expects:
        'The signals: a stretch in a row, the longest, and “no repeat”, which is “have I seen this?”. So a window that grows and shrinks, with a Set of the songs inside it. O(n) time.',
      approach: 'Start from the brute force, every start and every end, and name the signals that point past it.',
      steps: [
        'Brute force: from every start, extend until a song repeats: O(n²).',
        '“In a row” and “longest” point to a window that grows and shrinks; “no repeat” points to a Set.',
        'Move the end one play at a time. If its song is already in the window, remove plays from the start until it is not.',
        'After each move the window has no repeat; keep the longest length seen.',
      ],
      why: 'A stretch with no repeat ending at a given play never starts before the window’s start, so nothing is skipped, and each play enters and leaves the window once.',
      complexity: { time: 'O(n) for n plays: each is added once and removed at most once.', space: 'O(k) for the Set, for k different songs.' },
      alternatives: [
        'Brute force: from each start, walk forwards with a new Set until a repeat: O(n²) time.',
        'A Map from each song to the last place it was played, so the start can jump straight past a repeat.',
      ],
      hints: [
        'Which words describe the stretch, and which describe the rule inside it?',
        '“No song repeated” is a question you ask about each new song. Which structure answers it in one step?',
        'A window that grows at the end and shrinks from the start, with a Set of what is inside.',
      ],
      followUps: ['What if each song could be played at most twice?', 'How would you return where the stretch starts, not only its length?'],
    },
    {
      id: 'recognising-patterns-stretches',
      level: 'advanced',
      type: 'coding',
      question:
        'Write `countStretches(numbers, k)`: how many stretches of one or more numbers in a row add up to exactly k. The numbers may be negative. `countStretches([1, 2, 3], 3)` is 2: [1, 2] and [3].',
      expects:
        'Seeing that a sliding window fails with negative numbers, and that “how many stretches sum to” points to prefix sums with a hash map: a Map from each running total seen to how often, starting with 0 seen once. O(n) time and memory.',
      approach: 'Write the brute force first, every start with a running total to every end, then ask what it adds up again and again.',
      steps: [
        'A stretch sums to k when the running total at its end minus the running total just before its start is k.',
        'So at each position the question is: how many earlier running totals equal total − k?',
        '“How many earlier…” is a hash map: count each running total as it goes by, with 0 counted once for the start.',
        'For each number: add it to the total, add the count of total − k to the answer, then count the total.',
      ],
      code: {
        javascript: `function countStretches(numbers, k) {
  const seen = new Map()
  seen.set(0, 1)
  let total = 0
  let count = 0
  for (const number of numbers) {
    total = total + number
    if (seen.has(total - k)) {
      count = count + seen.get(total - k)
    }
    if (seen.has(total)) {
      seen.set(total, seen.get(total) + 1)
    } else {
      seen.set(total, 1)
    }
  }
  return count
}

console.log(countStretches([1, 2, 3], 3))
`,
      },
      why: 'Each stretch ending at the current number matches one earlier running total, the one just before its start, so counting earlier totals equal to total − k counts exactly those that add up to k. The 0 counted first covers stretches from the very start.',
      complexity: { time: 'O(n): one pass, with a Map lookup and update for each number.', space: 'O(n) for the Map of running totals.' },
      alternatives: [
        'Brute force with a running total: every start, then every end, one addition at a time: O(n²) time and O(1) memory.',
        'A sliding window: right only when every number is positive, because then adding always grows the sum and removing always shrinks it.',
      ],
      hints: [
        'How is the total of a stretch from i to j related to running totals?',
        'Would a sliding window know when to shrink if the next number were negative?',
        'Keep a Map from each running total to how often it has appeared, and start it with 0 seen once.',
      ],
      followUps: ['How would you find the longest stretch that adds up to k?', 'What changes if every number is positive?'],
      run: {
        kind: 'function',
        functionName: 'countStretches',
        starter: {
          javascript: `function countStretches(numbers, k) {
  // Return how many stretches of numbers in a row add up to exactly k.
  let count = 0
  let start = 0
  let sum = 0
  for (let end = 0; end < numbers.length; end++) {
    sum = sum + numbers[end]
    while (sum > k && start < end) {
      sum = sum - numbers[start]
      start++
    }
    if (sum === k) {
      count++
    }
  }
  return count
}
`,
        },
        tests: [
          { args: [[1, 2, 3], 3], returns: 2 },
          { args: [[1, 1, 1], 2], returns: 2 },
          { args: [[], 0], returns: 0 },
          { args: [[5], 5], returns: 1 },
          { args: [[1, -1, 0], 0], returns: 3 },
          { args: [[0, 0, 0], 0], returns: 6 },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'recognising-patterns-good-weeks',
      title: 'Stretches that reach the goal',
      level: 'beginner',
      kind: 'function',
      functionName: 'goodWeeks',
      prompt: [
        'A step counter records how many steps you walked each day. Write `goodWeeks(steps, k, goal)`: how many stretches of k days in a row add up to at least `goal` steps. Stretches may overlap: 7 days hold 5 stretches of 3.',
        'Read the problem for its signal first, then go down the checklist: what if k is longer than the list?',
      ],
      examples: [
        { input: 'goodWeeks([4, 2, 7, 1, 8, 3, 5], 3, 13)', output: '3', note: 'The stretches add up to 13, 10, 16, 12 and 16.' },
        { input: 'goodWeeks([4, 2], 3, 1)', output: '0', note: 'There is no stretch of 3 days.' },
      ],
      constraints: ['0 to 30 days, each a whole number of steps from 0 to 50000.', 'k is a whole number from 1 to 30.'],
      starter: {
        javascript: `function goodWeeks(steps, k, goal) {
  // Return how many stretches of k days in a row add up to at least goal.
  return 0
}
`,
      },
      tests: [
        { args: [[4, 2, 7, 1, 8, 3, 5], 3, 13], returns: 3 },
        { args: [[4, 2], 3, 1], returns: 0 },
        { args: [[], 1, 0], returns: 0 },
        { args: [[5, 5, 5], 3, 15], returns: 1 },
        { args: [[6, 0, 6, 0], 1, 6], returns: 2 },
        { args: [[3, 3, 3, 3], 2, 7], returns: 0 },
      ],
      hints: [
        '“k days in a row” is the signal for a sliding window.',
        'Add up the first k days. Then slide: add the day that comes in and take away the one that leaves.',
        'Count every stretch whose total is at least goal, the first one included. If k is longer than the list, there are none.',
      ],
      solutions: [
        {
          title: 'Brute force: add up every stretch',
          code: {
            javascript: `function goodWeeks(steps, k, goal) {
  let count = 0
  for (let start = 0; start + k <= steps.length; start++) {
    let total = 0
    for (let i = start; i < start + k; i++) {
      total = total + steps[i]
    }
    if (total >= goal) {
      count++
    }
  }
  return count
}
`,
          },
          explanation: 'Each of the n − k + 1 stretches is added up from scratch. The loop condition `start + k <= steps.length` also covers k longer than the list: the loop never runs.',
          complexity: { time: 'O(n × k).', space: 'O(1).' },
        },
        {
          title: 'A sliding window',
          code: {
            javascript: `function goodWeeks(steps, k, goal) {
  if (k > steps.length) {
    return 0
  }
  let total = 0
  for (let i = 0; i < k; i++) {
    total = total + steps[i]
  }
  let count = 0
  if (total >= goal) {
    count++
  }
  for (let end = k; end < steps.length; end++) {
    total = total + steps[end] - steps[end - k]
    if (total >= goal) {
      count++
    }
  }
  return count
}
`,
          },
          explanation: 'The first stretch is added up once; each slide then costs two sums, one day in and one day out. The check at the top deals with a k longer than the list.',
          complexity: { time: 'O(n).', space: 'O(1).' },
        },
      ],
    },
    {
      id: 'recognising-patterns-closest',
      title: 'The closest two numbers',
      level: 'intermediate',
      kind: 'function',
      functionName: 'smallestGap',
      prompt: [
        'Write `smallestGap(numbers)`: the smallest difference between two numbers in the list, never negative. Two equal numbers have a difference of 0. Return `null` if there are fewer than two numbers. Do not change the list you are given.',
      ],
      examples: [
        { input: 'smallestGap([3, 8, 15, 1])', output: '2', note: '1 and 3 are the closest.' },
        { input: 'smallestGap([4])', output: 'null' },
      ],
      constraints: ['0 to 50 whole numbers from -1000 to 1000, in any order.'],
      starter: {
        javascript: `function smallestGap(numbers) {
  // Return the smallest difference between two numbers, or null if there are fewer than two.
  let best = Infinity
  for (let i = 1; i < numbers.length; i++) {
    const gap = Math.max(numbers[i], numbers[i - 1]) - Math.min(numbers[i], numbers[i - 1])
    best = Math.min(best, gap)
  }
  return best
}
`,
      },
      tests: [
        { args: [[3, 8, 15, 1]], returns: 2 },
        { args: [[]], returns: null },
        { args: [[4]], returns: null },
        { args: [[5, 9, 5]], returns: 0 },
        { args: [[-4, 10, -1]], returns: 3 },
        { args: [[10, 20]], returns: 10 },
      ],
      hints: [
        'The starter only compares neighbours in the order given. Is there an order in which the closest two must be neighbours?',
        'Sort a copy first. In sorted order, the closest two numbers sit side by side.',
        'Then one pass over neighbours, keeping the smallest sorted[i] − sorted[i − 1]. Check for fewer than two numbers first.',
      ],
      solutions: [
        {
          title: 'Brute force: every pair',
          code: {
            javascript: `function smallestGap(numbers) {
  if (numbers.length < 2) {
    return null
  }
  let best = Infinity
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      const gap = Math.max(numbers[i], numbers[j]) - Math.min(numbers[i], numbers[j])
      best = Math.min(best, gap)
    }
  }
  return best
}
`,
          },
          explanation: 'Compare every pair once and keep the smallest difference. Math.max minus Math.min keeps each difference from being negative.',
          complexity: { time: 'O(n²).', space: 'O(1).' },
        },
        {
          title: 'Sort a copy, then look at neighbours',
          code: {
            javascript: `function smallestGap(numbers) {
  if (numbers.length < 2) {
    return null
  }
  const sorted = numbers.slice()
  sorted.sort((a, b) => a - b)
  let best = Infinity
  for (let i = 1; i < sorted.length; i++) {
    best = Math.min(best, sorted[i] - sorted[i - 1])
  }
  return best
}
`,
          },
          explanation: 'The signal is “every pair” in the brute force: sort first. In sorted order, any number between two others is closer to each of them, so the closest pair are neighbours, and one pass finds them.',
          complexity: { time: 'O(n log n) for the sort.', space: 'O(n) for the copy.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'pair-sum',
    input: { numbers: [1, 3, 4, 6, 8, 11], target: 10, method: 'pointers' },
    intro: 'The lesson’s example: a sorted list and a pair that adds up to 10, the two-pointer signal. Watch each sum rule a number out for good, and compare the count at the end with brute force.',
  },

  experiment: {
    visualizer: 'window-sum',
    intro: '“k in a row” points to a sliding window. Run it or brute force on the same numbers, switching “The way”, and compare the work.',
    tasks: [
      'Run “The example”, then “The example, brute force”. Before you look, predict which way does fewer sums. Then compare the counts at the end.',
      'Keep the numbers and set k to 1. Predict which way does less work now, then check both. Is the signal still worth following when k is 1?',
      'Choose “k longer than the list”. Predict what both ways answer and how many sums each makes, then run it.',
      'Type 8 numbers and set k to 4. Predict the brute force count, k sums for each of n − k + 1 windows, then check.',
    ],
  },

  quiz: [
    {
      id: 'recognising-patterns-quiz-budget',
      type: 'choice',
      question:
        'A sorted list of prices and a budget: find two prices that add up to the budget exactly, using no extra memory. Which technique do the signals point to?',
      options: [
        { text: 'Two pointers from opposite ends.', correct: true, why: 'Sorted input and a pair: each sum rules out one price, and only two positions are kept.' },
        { text: 'A sliding window.', why: 'A window is for stretches of neighbours; the two prices can be anywhere in the list.' },
        { text: 'A hash set of the prices seen so far.', why: 'That works, but the Set takes memory for up to n prices, and the problem asked for none.' },
        { text: 'Breadth-first search.', why: 'That is for the fewest steps through something joined up, like a maze.' },
      ],
    },
    {
      id: 'recognising-patterns-quiz-robot',
      type: 'choice',
      question: 'A robot moves one square at a time on a grid with walls. You must find the fewest moves from its square to the charger. Which technique fits best?',
      options: [
        { text: 'Breadth-first search.', correct: true, why: 'Every move costs the same, and breadth-first search reaches squares nearest first, so it reaches the charger in the fewest moves.' },
        { text: 'Depth-first search.', why: 'It finds a way by going as deep as it can, but not necessarily the shortest one.' },
        { text: 'Greedy: always step towards the charger.', why: 'A wall can turn the step that looks closest into a dead end.' },
        { text: 'Binary search.', why: 'Nothing here is sorted, and no yes-or-no answer changes only once.' },
      ],
    },
    {
      id: 'recognising-patterns-quiz-coins',
      type: 'choice',
      question: 'Coins of 1, 3 and 4 pay an amount of 6. A friend says “always take the largest coin that fits” gives the fewest coins. What should you do first?',
      options: [
        {
          text: 'Look for a counterexample on small amounts before trusting it.',
          correct: true,
          why: 'Largest first gives 4 + 1 + 1, three coins, but 3 + 3 is two. One counterexample is enough; this problem needs dynamic programming.',
        },
        { text: 'Code it: the best choice now is always best in the end.', why: 'That is the claim to check, not a fact. It holds for some coins and fails for these.' },
        { text: 'Sort the coins and use binary search.', why: 'Sorting the coins does not decide how many of each to take.' },
        { text: 'Use a sliding window over the coins.', why: 'There is no stretch of items in a row here, and a coin can be used many times.' },
      ],
    },
    {
      id: 'recognising-patterns-quiz-work',
      type: 'output',
      question: 'This counts the sums each way makes to find the best 3 numbers in a row of 7: brute force first, then the sliding window. What does it print?',
      code: {
        javascript: `const numbers = [4, 2, 7, 1, 8, 3, 5]
const k = 3
let everyWay = 0
for (let start = 0; start + k <= numbers.length; start++) {
  everyWay = everyWay + k
}
const slideWay = k + 2 * (numbers.length - k)
console.log(everyWay)
console.log(slideWay)
`,
      },
      answer: ['15', '11'],
      why: '7 − 3 + 1 = 5 windows, each added up from scratch with 3 sums: 15. The sliding window adds up the first 3, then makes 2 sums for each of 4 slides: 3 + 8 = 11.',
    },
    {
      id: 'recognising-patterns-quiz-unsorted',
      type: 'bug',
      question: 'This should print yes, because 1 + 9 = 10. It prints no. Which line is wrong?',
      code: {
        javascript: `function hasPair(numbers, target) {
  const sorted = numbers.slice()
  let left = 0
  let right = sorted.length - 1
  while (left < right) {
    const sum = sorted[left] + sorted[right]
    if (sum === target) {
      return 'yes'
    }
    if (sum < target) {
      left++
    } else {
      right--
    }
  }
  return 'no'
}

console.log(hasPair([1, 4, 9, 7], 10))
`,
      },
      line: 2,
      fixed: {
        javascript: `function hasPair(numbers, target) {
  const sorted = numbers.slice().sort((a, b) => a - b)
  let left = 0
  let right = sorted.length - 1
  while (left < right) {
    const sum = sorted[left] + sorted[right]
    if (sum === target) {
      return 'yes'
    }
    if (sum < target) {
      left++
    } else {
      right--
    }
  }
  return 'no'
}

console.log(hasPair([1, 4, 9, 7], 10))
`,
      },
      fixedPrints: ['yes'],
      why: 'Two pointers can rule a number out only because the list is in order. Here 1 + 7 is too small, so 1 is dropped, although 1 + 9 is the pair. Sorting the copy makes every move safe.',
    },
    {
      id: 'recognising-patterns-quiz-seen',
      type: 'blank',
      question: '“Have I seen this before?” is the signal for a hash set. Fill in the gap so that this prints the first word that appears twice, blue.',
      code: {
        javascript: `function firstRepeat(words) {
  const seen = new Set()
  for (const word of words) {
    if (___) {
      return word
    }
    seen.add(word)
  }
  return 'none'
}

console.log(firstRepeat(['red', 'blue', 'green', 'blue', 'red']))
`,
      },
      answers: ['seen.has(word)', 'seen.has(word) === true'],
      prints: ['blue'],
      why: 'Each word is checked against the Set before it is added, so the first word found there is the first repeat: the second blue comes before the second red.',
    },
  ],

  takeaways: [
    'Pattern recognition is reading the signals in a problem’s wording, input and limits that point to a technique you already know.',
    'Sorted input points to binary search or two pointers; k in a row to a sliding window; “have I seen this?” to a hash set; the fewest steps to breadth-first search; the k largest to a heap.',
    'When no signal is obvious, name what the brute force does twice: that repeated work is what the technique removes.',
    'A signal is a guess: say why the technique never skips the answer, trace it on the example, and look for a counterexample, above all for greedy.',
    'Say the choice with a reason: “sorted and a pair, so two pointers, because each sum rules out one number”.',
  ],

  related: [
    { lesson: 'edge-case-checklist', why: 'The checklist to run on whichever technique you choose.' },
    { lesson: 'two-pointers-opposite-ends', why: 'The technique behind this lesson’s worked example.' },
    { lesson: 'when-greedy-fails', why: 'How to look for a counterexample before trusting the best-looking choice.' },
    { module: 'competitive-programming', why: 'Reading the limits of a problem to know how fast the answer must be, against the clock.' },
  ],
}
