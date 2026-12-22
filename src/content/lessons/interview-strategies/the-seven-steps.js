// Lesson 1 of "Interview problem-solving strategies". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'the-seven-steps',
  module: 'interview-strategies',
  title: 'The seven steps: a method for any problem',
  summary:
    'Seven steps, always in the same order, take you from a problem you have never seen to tested code: understand it, fix the inputs and outputs, list edge cases, brute force, optimise, cost, test.',

  terms: [
    {
      term: 'clarifying question',
      meaning: 'A question you ask before you start solving, to pin down exactly what the problem means: what the input can hold, what to give back, and what to do in odd cases.',
    },
  ],

  intro: [
    'By now you have a whole toolbox of techniques: hash maps, two pointers, sliding windows, binary search, recursion, graphs, dynamic programming. An interview asks for something more. Someone gives you a problem you have never seen, then watches and waits. You need a way to get from a blank page to working code without freezing.',
    'This lesson is that way: seven steps, always in the same order. The next three lessons each take one part of it further: saying it all out loud, finding the inputs that break code, and choosing the right technique.',
  ],

  why: [
    'Under pressure, people skip steps. They hear a problem, recognise half of it, and start typing. Ten minutes later they find out that the list could be empty, or that the answer should be positions and not values, and there is no time left to start again.',
    'An interviewer is not only checking whether you reach an answer. They watch how you get there. Do you make sure you understand the problem? Can you find something that works, then improve it? Can you say what it costs? Do you check your own code? A fixed method shows all of that, and it gives you something to do next at every moment, even before you know how to solve the problem.',
  ],

  analogy: [
    'Before every take-off, an airline pilot works through a checklist with the co-pilot: one item at a time, read out and answered. A pilot with years of flying behind them does it on a calm summer morning exactly as on a stormy night.',
    'The checklist is not there because pilots forget how to fly. It is there because pressure, tiredness and routine make anyone skip a step, and the step that gets skipped is the one that matters.',
    'An interview is your stormy night. The seven steps are your checklist: the same steps, in the same order, whatever the problem. On an easy problem they cost you a minute. On a hard one they are what keeps you flying.',
  ],

  beginner: [
    'Here are the seven steps. Each one has a job, and each one hands something to the next.',
    {
      type: 'list',
      ordered: true,
      items: [
        'Understand the problem: say it back, and ask about anything unclear.',
        'Identify the inputs and outputs: exactly what comes in and what goes out.',
        'Consider the edge cases: odd inputs, such as nothing at all or no answer.',
        'Think of a brute-force solution: slow and simple, but sure to be right.',
        'Optimise: find the work the brute force wastes, and remove it.',
        'Explain the complexity: how the time and memory grow.',
        'Test: trace your code on the example and every edge case.',
      ],
    },
    'Here they are on a problem from the hashing lessons. The interviewer says: “Given a list of numbers and a target, find two numbers that add up to the target. For example, [3, 8, 1, 6, 4] with a target of 10.”',
    'Step 1. Say it back: “So I want two numbers in the list whose sum is exactly 10.” Then ask. A **clarifying question** is a question you ask before solving, to pin down exactly what the problem means. Do you want the numbers or their positions? Can one position be used twice? What if no pair adds up, or several do? The answers: positions, smaller first; two different positions; an empty list if there is no pair; any one pair if there are several.',
    'Step 2. In: a list of whole numbers, perhaps empty, and a target. Out: two positions, or an empty list. The first line of the function fixes it for both of you: `function twoSum(numbers, target)`.',
    'Step 3. Write the edge cases down now: an empty list, one number, no pair, the same number twice ([3, 3] with a target of 6 is a real pair, from two positions), and negative numbers.',
    'Step 4. The brute force: try every pair of positions and stop at the first that adds up. On the example it adds up 10 pairs, and the tenth, 6 + 4, makes 10.',
    'Step 5. Optimise: where does the brute force waste work? For each number it searches for a partner, yet it already knows the partner it needs: 10 minus the number. A Map of the numbers already passed answers “has my partner gone by?” in one look. Five look-ups in all.',
    'Step 6. The brute force is O(n²) time and O(1) extra memory; the Map way is O(n) time and O(n) memory. Say the trade: memory for time.',
    'Step 7. Trace the example, then each edge case. With [5] and a target of 10, 5 needs 5, but the Map is still empty when it looks, so 5 never pairs with itself, as agreed in step 1.',
    {
      type: 'code',
      code: {
        javascript: `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i]
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
    seen.set(numbers[i], i)
  }
  return []
}

console.log(twoSum([3, 8, 1, 6, 4], 10))
console.log(twoSum([], 10))
console.log(twoSum([5], 10))
console.log(twoSum([3, 3], 6))
`,
      },
      caption: 'Prints [3, 4], then [], then [], then [0, 1].',
    },
    'Most of the time goes on steps 4 and 5 and the code. Steps 1 to 3 take a few minutes and save the most, because a mistake found before any code is written costs almost nothing to fix. Leave time at the end for step 7.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Back to the checklist',
      text: 'A pilot does not skip the fuel check because the last hundred flights had fuel. Do not skip step 3 because the example had an answer, or step 7 because the code looks right. The steps that feel unnecessary are the ones a checklist is for.',
    },
  ],

  technical: [
    'What each step must leave behind, so that you know when it is done:',
    {
      type: 'table',
      caption: 'The seven steps and what each one produces',
      head: ['Step', 'You say', 'You end up with'],
      rows: [
        ['1. Understand', 'The problem in your own words, and your questions', 'An answer to every guess'],
        ['2. Inputs and outputs', 'What comes in and what goes out', 'The first line of the function'],
        ['3. Edge cases', 'The odd inputs you can think of', 'A written list, to test in step 7'],
        ['4. Brute force', 'The simple way, and its cost', 'A correct method, even if slow'],
        ['5. Optimise', 'Where the brute force wastes work', 'A faster method, then the code'],
        ['6. Complexity', 'Time and memory, worst case, and what n is', 'The trade you made'],
        ['7. Test', 'Each line as you trace it', 'The right answer on every case in your list'],
      ],
    },
    'Clarifying questions each remove a guess. Ask about the size of the input, because it decides which costs are acceptable: ten numbers allow anything, a million rule out O(n²). Ask about the values (negatives, zero, repeats), the exact output, and what to return when there is no answer. Do not ask for the solution: choosing the method is your job.',
    'A brute force first is not wasted time. It shows you understand the problem, it is a correct answer to fall back on, and a faster version can be tested against it. Saying it and its cost in two sentences is often enough. If time runs short, a working brute force with its cost explained beats a clever solution half written.',
    'Optimising starts from a few standard questions. What work is repeated? Remember it: a Map, a running total, a table of answers. Is the input sorted? Then binary search or two pointers may fit. The last lesson of this module turns questions like these into a table.',
    'Testing means tracing, not re-reading. When more than one answer is right, check that the answer has the property asked for. With [1, 5, 5, 9] and a target of 10, the brute force gives [0, 3], which is 1 + 9, and the Map way gives [1, 2], which is 5 + 5. Both are right.',
    'The steps are an order, not a cage. If the interviewer already knows the brute force, move on. But never drop steps 1, 3 and 7: skipping them is how a good idea turns into a wrong answer.',
  ],

  figures: [
    {
      figure: 'seven-steps',
      caption:
        'The seven steps as a checklist, filled in for two-sum on [3, 8, 1, 6, 4] with a target of 10: what each step produced, from the clarifying questions in step 1 to the test in step 7.',
    },
  ],

  walkthrough: {
    intro:
      'Step 7 on two-sum: the brute force from step 4 and the Map way from step 5, run side by side on the example and on the edge cases listed in step 3.',
    code: {
      javascript: `function twoSumSlow(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) {
        return [i, j]
      }
    }
  }
  return []
}

function twoSumFast(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i]
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
    seen.set(numbers[i], i)
  }
  return []
}

const tests = [
  [[3, 8, 1, 6, 4], 10],
  [[], 10],
  [[5], 10],
  [[3, 3], 6],
  [[1, 5, 5, 9], 10],
]
for (const [numbers, target] of tests) {
  const slow = twoSumSlow(numbers, target)
  const fast = twoSumFast(numbers, target)
  console.log('slow [' + slow.join(', ') + '] fast [' + fast.join(', ') + ']')
}
`,
    },
    steps: [
      { lines: [24, 29], text: 'The tests: the example, then the edge cases from step 3, and a list with two different pairs that make 10.' },
      { lines: [31, 33], text: 'For each test, run both ways on the same numbers and target.' },
      { lines: [1, 5], text: 'The brute force on the example tries 3 + 8, 3 + 1, and so on. At the tenth sum, 6 + 4 makes 10: positions 3 and 4.' },
      { lines: [12, 19], text: 'The Map way: each number looks for the partner it needs, then is remembered. The 4 needs 6, which is there at position 3: [3, 4] after five look-ups.' },
      { lines: [34], text: 'Print both answers side by side.' },
      { lines: [9], text: 'The empty list: neither loop of the brute force runs, so it returns an empty list.' },
      { lines: [21], text: 'So does the Map way. With [5], 5 needs 5, but the Map is still empty when it looks: both are empty again.' },
      { lines: [32, 34], text: '[3, 3] with a target of 6: both find the two 3s, at positions 0 and 1.' },
      { lines: [32, 34], text: '[1, 5, 5, 9]: the brute force meets 1 + 9 first, [0, 3]; the Map way meets 5 + 5 first, [1, 2]. Both are right, so a test here must check that the numbers add up, not that one fixed pair comes back.' },
    ],
    output: ['slow [3, 4] fast [3, 4]', 'slow [] fast []', 'slow [] fast []', 'slow [0, 1] fast [0, 1]', 'slow [0, 3] fast [1, 2]'],
  },

  complexity: {
    time: {
      summary:
        'For the two functions in the walkthrough, on a list of n numbers: the brute force is O(n²) and the Map way O(n). The badges are for the Map way, the answer you would hand in.',
      best: 'The pair is the first two numbers. The Map way finds it at its second look-up, and the brute force at its first sum.',
      average: 'The pair is somewhere in the middle. The Map way’s look-ups grow in step with n, while the brute force’s sums grow with n².',
      worst: 'There is no pair, or it is the last two numbers. The Map way makes n look-ups; the brute force adds up n × (n − 1) ÷ 2 pairs.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Each number costs the Map way one `has`, then one `get` or one `set`, each O(1) on average.',
        'The brute force’s inner loop runs n − 1 times, then n − 2, down to 0: n × (n − 1) ÷ 2 sums in all.',
        'On 1,000 numbers with no pair, that is 1,000 look-ups against 499,500 sums.',
      ],
    },
    space: {
      summary: 'The Map way keeps up to n − 1 numbers in its Map; the brute force needs only i and j.',
      growth: 'linear',
      why: ['Every number passed without finding its partner is remembered: at worst, all but the last. O(n) memory buys O(n) time.'],
    },
  },

  prosCons: {
    pros: [
      'You always know what to do next, which keeps panic away on a problem you have never seen.',
      'Steps 1 and 3 catch misunderstandings while they are cheap, before any code is written.',
      'The brute force gives you a correct answer early, to improve and to test against.',
    ],
    cons: [
      'On an easy problem the early steps feel slow. Keep them short, but do not drop them.',
      'The method does not find the clever idea for you. Step 5 still needs the techniques you have learned.',
      'Clarifying questions can be overdone: asking what was already said wastes time.',
    ],
  },

  mistakes: [
    {
      title: 'Coding before understanding',
      text: 'Typing as soon as the problem sounds familiar. The code then answers a slightly different question. Here nobody asked whether one position may be used twice, and 5 pairs with itself. Say the problem back and ask first.',
      wrong: {
        javascript: `function twoSum(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) {
        return [i, j]
      }
    }
  }
  return []
}

console.log(twoSum([5, 1], 10))
`,
      },
      right: {
        javascript: `function twoSum(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) {
        return [i, j]
      }
    }
  }
  return []
}

console.log(twoSum([5, 1], 10))
`,
      },
    },
    {
      title: 'Jumping straight to the clever solution',
      text: 'If the clever idea turns out not to work, you have nothing; if it works, you cannot show what it improved on. State the brute force and its cost in a sentence or two, even when you will not write it.',
    },
    {
      title: 'Testing by re-reading',
      text: 'Deciding that your code looks right is not testing. Trace it on the example and each edge case from step 3, following the variables line by line. A forgotten case shows up as a wrong value in the trace.',
    },
  ],

  applications: [
    {
      title: 'Coding interviews',
      text: 'Interviews for programming jobs often give a problem to solve in a shared editor or on a whiteboard, with the interviewer watching. The seven steps are a plan for exactly that hour, from the first question to the last test.',
    },
    {
      title: 'Everyday programming',
      text: 'The same order works on real tasks at work: confirm what is wanted, think about odd inputs, get a simple version working, make it faster only where it needs to be, and test it before anyone else depends on it.',
    },
    {
      title: 'Checklists in other jobs',
      text: 'Aviation is not alone. The World Health Organization’s Surgical Safety Checklist is read aloud by the team at fixed moments of an operation, for the same reason: under pressure, experts skip steps.',
    },
  ],

  interview: [
    {
      id: 'the-seven-steps-approach',
      level: 'beginner',
      type: 'concept',
      question: 'You are given a problem you have never seen. Walk me through how you approach it, before and after you write any code.',
      expects:
        'An ordered method, not “I start coding”: restate the problem and ask clarifying questions; pin down inputs and outputs; list edge cases; give a brute force and its cost; improve it; state the final time and memory; test by tracing. A strong answer adds that each step is said out loud.',
      approach: 'Give a numbered plan with one reason for each step, then show it briefly on a small example such as two-sum.',
      steps: [
        'Say the problem back; ask about the input, the output and odd cases.',
        'Write the first line of the function: what comes in, what goes out.',
        'List the edge cases: nothing, one item, no answer, repeats, negatives.',
        'Give the brute force and its cost: a correct answer to fall back on.',
        'Remove the work it wastes, then write the code.',
        'State the time and memory, and the trade made.',
        'Trace the example and every edge case on the list.',
      ],
      why: 'Each step removes a risk: misunderstanding the problem, missing an odd input, having nothing that works, handing in something too slow, and leaving a bug nobody looked for.',
      alternatives: [],
      hints: [
        'What could go wrong if you start typing in the first minute?',
        'Before any clever idea, what is the simplest thing that is sure to work?',
        'How do you know your code is right before the interviewer runs it?',
      ],
      followUps: ['What would you do if you got stuck at the optimise step?', 'Which steps would you never skip, even when short of time?'],
    },
    {
      id: 'the-seven-steps-two-sum',
      level: 'intermediate',
      type: 'coding',
      question:
        'Given a list of whole numbers and a target, return the positions of two different numbers that add up to the target, smaller position first, or an empty list if there are none. Say the brute force first, then improve it. Write it as a function `twoSum(numbers, target)`.',
      expects:
        'Clarifying questions first, the brute force over every pair with its O(n²) cost, then one pass with a Map from each number passed to its position, looking before remembering. O(n) time and memory, tested on an empty list, one number and a repeated number.',
      approach: 'Each number needs exactly one partner: the target minus itself. Ask whether that partner has already gone by.',
      steps: [
        'Brute force: every pair i < j, O(n²).',
        'Better: one pass with a Map from number to position.',
        'For each number, work out the partner it needs; if the Map has it, return both positions.',
        'Otherwise remember the number, after looking, so it never pairs with itself. If the loop ends, return [].',
      ],
      code: {
        javascript: `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    const needed = target - numbers[i]
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
    seen.set(numbers[i], i)
  }
  return []
}
`,
      },
      why: 'The Map answers “has my partner gone by?” in one look, so the search the brute force does for every number disappears.',
      complexity: { time: 'O(n): one look-up for each number.', space: 'O(n) for the Map.' },
      alternatives: [
        'The brute force: try every pair i < j. O(n²) time and O(1) memory; the version to say first.',
        'Sort a copy of the numbers with their positions, then walk two pointers in from both ends: O(n log n) time.',
      ],
      hints: [
        'What exactly does each number need to reach the target?',
        'Could you remember the numbers you have passed, so that finding a partner is one look?',
        'Look in the Map before you add the current number, so that a number never pairs with itself.',
      ],
      followUps: ['What if the list were sorted and memory were tight?', 'How would you return every pair, not just one?'],
      run: {
        kind: 'function',
        functionName: 'twoSum',
        starter: {
          javascript: `function twoSum(numbers, target) {
  // Return [i, j], with i < j and numbers[i] + numbers[j] === target, or [] if there is no such pair.
  return []
}
`,
        },
        tests: [
          { args: [[3, 8, 1, 6, 4], 10], returns: [3, 4] },
          { args: [[], 10], returns: [] },
          { args: [[5], 10], returns: [] },
          { args: [[3, 3], 6], returns: [0, 1] },
          { args: [[-4, 7, 2, -1], 1], returns: [2, 3] },
          { args: [[5, 1, 2], 10], returns: [] },
        ],
      },
    },
    {
      id: 'the-seven-steps-sorted',
      level: 'advanced',
      type: 'scenario',
      question:
        'You are given up to a million numbers, already sorted from smallest to largest, and asked whether any two of them add up to a target. Memory is tight. Take the problem through the seven steps out loud: what do you ask, what is the brute force, and what do you hand in?',
      expects:
        'Clarifying questions, edge cases (fewer than two numbers, two equal numbers, no pair), the brute force and why a million numbers rules it out, then the sorted order put to use: two pointers from both ends, O(n) time and O(1) memory, beating the Map’s O(n) memory. Then a trace of a small example and an edge case.',
      approach: 'Let the extra facts drive step 5: “sorted” and “memory is tight” are both hints. Ask what each one makes possible, and what it rules out.',
      steps: [
        'Ask: yes or no, or the pair? May one number be used twice? Repeats? Negatives?',
        'Edge cases: an empty list, one number, two equal numbers that make the target, no pair.',
        'Brute force: about n²/2 sums, half a million million for a million numbers. Too slow.',
        'The Map way is O(n) time but O(n) memory, which is ruled out.',
        'Two pointers from both ends: a sum too small moves the left one up, too big moves the right one down. O(n) time, O(1) memory.',
        'Trace [1, 3, 4, 6, 8, 11] with a target of 10, then [5] with 10.',
      ],
      why: 'Each sum rules out one number for good. If the sum is too small, the smallest number left is already paired with the largest left, so no pair with it can reach the target. The pointers meet after at most n − 1 sums.',
      complexity: { time: 'O(n): at most n − 1 sums.', space: 'O(1): two positions and a sum.' },
      alternatives: [
        'A Map of the numbers seen so far: O(n) time, but O(n) memory.',
        'Binary search for each number’s partner in the rest of the list: O(n log n) time and O(1) memory.',
      ],
      hints: [
        'Which fact in the problem have you not used yet?',
        'If the smallest number plus the largest is too small, what does that tell you about the smallest number?',
        'Put one pointer at each end, and move exactly one of them after every sum.',
      ],
      followUps: ['What changes if the list is not sorted and memory is still tight?', 'How would you count every pair that adds up to the target?'],
    },
  ],

  exercises: [
    {
      id: 'the-seven-steps-gap',
      title: 'The smallest gap',
      level: 'beginner',
      kind: 'function',
      functionName: 'smallestGap',
      prompt: [
        'Write `smallestGap(numbers)`: the smallest difference between two numbers at different positions in the list, a number that is 0 or more. The list can be in any order.',
        'The answers to your clarifying questions: fewer than two numbers means no pair, so return `null`; two equal numbers differ by 0; do not change the list you are given. Write the brute force, then look for a faster way.',
      ],
      examples: [
        { input: 'smallestGap([4, 9, 1, 15])', output: '3', note: '4 − 1 is 3. Every other pair is further apart.' },
        { input: 'smallestGap([7])', output: 'null', note: 'One number has no pair.' },
      ],
      constraints: ['0 to 20 whole numbers from −100 to 100.', '`Math.abs(x)` gives x without its minus sign.'],
      starter: {
        javascript: `function smallestGap(numbers) {
  // Return the smallest difference between two numbers at different positions, or null if there are fewer than two.
  let best = Infinity
  for (let i = 0; i + 1 < numbers.length; i++) {
    best = Math.min(best, Math.abs(numbers[i + 1] - numbers[i]))
  }
  return best
}
`,
      },
      tests: [
        { args: [[4, 9, 1, 15]], returns: 3 },
        { args: [[]], returns: null },
        { args: [[7]], returns: null },
        { args: [[5, 5, 2]], returns: 0 },
        { args: [[-4, 10, -1]], returns: 3 },
        { args: [[20, 8]], returns: 12 },
      ],
      hints: [
        'Start with step 3: what should an empty list or a single number give back?',
        'The brute force compares every pair i < j and keeps the smallest difference.',
        'In a sorted list, the two closest numbers must sit side by side. Sort a copy, then compare only neighbours.',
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
      best = Math.min(best, Math.abs(numbers[i] - numbers[j]))
    }
  }
  return best
}
`,
          },
          explanation:
            'The edge case comes first: fewer than two numbers returns null. Then every pair of positions is compared once, keeping the smallest difference. It is sure to be right, so it is the version to say first and to test a faster one against.',
          complexity: { time: 'O(n²): n × (n − 1) ÷ 2 pairs.', space: 'O(1).' },
        },
        {
          title: 'Sort a copy, then compare neighbours',
          code: {
            javascript: `function smallestGap(numbers) {
  if (numbers.length < 2) {
    return null
  }
  const sorted = numbers.slice()
  sorted.sort((a, b) => a - b)
  let best = Infinity
  for (let i = 0; i + 1 < sorted.length; i++) {
    best = Math.min(best, sorted[i + 1] - sorted[i])
  }
  return best
}
`,
          },
          explanation:
            'The brute force wastes time on numbers far apart, which can never win. In sorted order the closest pair is always two neighbours, so n − 1 comparisons are enough. `slice` makes a copy, so the caller’s list keeps its order.',
          complexity: { time: 'O(n log n) for the sort; the pass is O(n).', space: 'O(n) for the sorted copy.' },
        },
      ],
    },
    {
      id: 'the-seven-steps-most-common',
      title: 'The most common value',
      level: 'intermediate',
      kind: 'function',
      functionName: 'mostCommon',
      prompt: [
        'Write `mostCommon(values)`, which returns the value that appears most often in the list.',
        'The interviewer has answered your clarifying questions: the values are numbers or words; if two values appear equally often, return the one whose first appearance comes earlier in the list; an empty list gives `null`.',
      ],
      examples: [
        { input: 'mostCommon([3, 1, 3, 2, 1])', output: '3', note: '3 and 1 both appear twice; 3 appears first.' },
        { input: "mostCommon(['tea', 'cake', 'cake'])", output: "'cake'" },
      ],
      constraints: ['0 to 30 values.', 'Every value is a whole number or a word.'],
      starter: {
        javascript: `function mostCommon(values) {
  // Return the value that appears most often; on a tie, the one that appears first; null for an empty list.
  return values[0]
}
`,
      },
      tests: [
        { args: [[3, 1, 3, 2, 1]], returns: 3 },
        { args: [[]], returns: null },
        { args: [[7]], returns: 7 },
        { args: [[2, 1, 1, 2]], returns: 2 },
        { args: [[4, -1, -1, 4, -1]], returns: -1 },
        { args: [['tea', 'cake', 'cake']], returns: 'cake' },
      ],
      hints: [
        'Write the empty list and the tie rule down first: they are where most answers go wrong.',
        'Brute force: for each position, count how often its value appears in the whole list.',
        'Faster: count every value in a Map, then go through its keys, which come back in the order they were first added.',
      ],
      solutions: [
        {
          title: 'Brute force: count each value from scratch',
          code: {
            javascript: `function mostCommon(values) {
  let best = null
  let bestCount = 0
  for (let i = 0; i < values.length; i++) {
    let count = 0
    for (let j = 0; j < values.length; j++) {
      if (values[j] === values[i]) {
        count = count + 1
      }
    }
    if (count > bestCount) {
      best = values[i]
      bestCount = count
    }
  }
  return best
}
`,
          },
          explanation:
            'For each position, count the whole list again. Only a strictly bigger count replaces the best, so on a tie the value that appears first stays. An empty list never enters the loop and returns null.',
          complexity: { time: 'O(n²): n counts of n values each.', space: 'O(1).' },
        },
        {
          title: 'Count once in a Map, then pick',
          code: {
            javascript: `function mostCommon(values) {
  const counts = new Map()
  for (const value of values) {
    if (counts.has(value)) {
      counts.set(value, counts.get(value) + 1)
    } else {
      counts.set(value, 1)
    }
  }
  let best = null
  let bestCount = 0
  for (const [value, count] of counts) {
    if (count > bestCount) {
      best = value
      bestCount = count
    }
  }
  return best
}
`,
          },
          explanation:
            'One pass builds a frequency count. The second goes through the Map’s keys in order of first appearance, keeping a value only when its count is strictly bigger. Choosing while still counting would be wrong: with [2, 1, 1, 2], 1 reaches a count of 2 first and would win the tie.',
          complexity: { time: 'O(n): two passes.', space: 'O(k) for k different values.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'two-sum',
    input: { numbers: [3, 8, 1, 6, 4], target: 10, method: 'pairs' },
    intro:
      'Step 4 of the method: the brute force on the lesson’s example. Watch it add up pair after pair, 10 in all, before 6 + 4 makes 10. That count is what step 5 sets out to cut.',
  },

  experiment: {
    visualizer: 'two-sum',
    intro:
      'Two-sum with the input in your hands. Switch the way to the Map (step 5), then go down the edge cases of step 3. Predict each answer and each count before you run it.',
    tasks: [
      'Choose “The example” (the Map way). Predict how many look-ups it makes before it finds 6 + 4, then compare with the 10 pairs of the brute force.',
      'Empty the list. Predict what each way gives back. Then try a single 5 with a target of 10: can 5 pair with itself?',
      'Type 3, 5, 3 with a target of 6. Predict whether the Map way finds the two 3s, and which positions it gives back.',
      'Type 1, 2, 3 with a target of 20, where there is no pair. Predict the look-ups and the pairs, then switch the way and check both.',
    ],
  },

  quiz: [
    {
      id: 'the-seven-steps-quiz-order',
      type: 'order',
      question: 'Put the seven steps in the order you take them.',
      steps: [
        'Understand the problem and ask about what is unclear.',
        'Identify the inputs and outputs.',
        'Consider the edge cases.',
        'Think of a brute-force solution.',
        'Optimise the brute force.',
        'Explain the complexity.',
        'Test the finished code.',
      ],
      why: 'Each step needs what the one before produced: you cannot list edge cases for inputs you have not pinned down, or improve a method you do not have yet. Testing comes last, on the finished code, with the edge cases from step 3.',
    },
    {
      id: 'the-seven-steps-quiz-clarify',
      type: 'choice',
      question: 'The interviewer has just described the two-sum problem. Which of these is a clarifying question?',
      options: [
        {
          text: 'If no two numbers add up to the target, what should I return?',
          correct: true,
          why: 'It pins down what the problem means in an odd case, before any code is written. That is exactly the job of a clarifying question.',
        },
        {
          text: 'Should I use a Map for this?',
          why: 'That asks about the solution, not the problem. Choosing the method is your job: say your idea and why, and listen to the reaction.',
        },
        {
          text: 'Is my code right?',
          why: 'That is step 7, and it is yours to answer by tracing the code on the example and the edge cases.',
        },
        {
          text: 'Can you give me a hint?',
          why: 'Fine when you are stuck, but not before you have tried anything. It does not make the problem any clearer.',
        },
      ],
    },
    {
      id: 'the-seven-steps-quiz-count',
      type: 'output',
      question: 'Step 6 asks what the brute force costs. This code counts its sums on a new list. What does it print?',
      code: {
        javascript: `const numbers = [5, 1, 6, 3, 8]
const target = 7
let sums = 0
let found = []
for (let i = 0; i < numbers.length && found.length === 0; i++) {
  for (let j = i + 1; j < numbers.length && found.length === 0; j++) {
    sums = sums + 1
    if (numbers[i] + numbers[j] === target) {
      found = [i, j]
    }
  }
}
console.log(sums)
console.log(found.join(' and '))
`,
      },
      answer: ['5', '1 and 2'],
      why: 'With i at 0, the 5 is added to 1, 6, 3 and 8: four sums, none of them 7. With i at 1, the first sum is 1 + 6, which is 7: the fifth sum, at positions 1 and 2.',
    },
    {
      id: 'the-seven-steps-quiz-first',
      type: 'bug',
      question: 'Testing with [3, 7, 1] and a target of 10 should give [0, 1], because 3 + 7 is 10. This code prints [] instead. Which line is wrong?',
      code: {
        javascript: `function twoSum(numbers, target) {
  for (let i = 1; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) {
        return [i, j]
      }
    }
  }
  return []
}

console.log(twoSum([3, 7, 1], 10))
`,
      },
      line: 2,
      fixed: {
        javascript: `function twoSum(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) {
        return [i, j]
      }
    }
  }
  return []
}

console.log(twoSum([3, 7, 1], 10))
`,
      },
      fixedPrints: ['[0, 1]'],
      why: 'The outer loop starts at position 1, so 3 + 7 is never tried. On the lesson’s example the pair is at positions 3 and 4, so the bug hides; only a test whose pair starts at position 0 shows it.',
    },
    {
      id: 'the-seven-steps-quiz-needed',
      type: 'blank',
      question: 'Fill in the gap so that the Map way works out the partner each number needs. The code should print [3, 4].',
      code: {
        javascript: `function twoSum(numbers, target) {
  const seen = new Map()
  for (let i = 0; i < numbers.length; i++) {
    const needed = ___
    if (seen.has(needed)) {
      return [seen.get(needed), i]
    }
    seen.set(numbers[i], i)
  }
  return []
}

console.log(twoSum([3, 8, 1, 6, 4], 10))
`,
      },
      answers: ['target - numbers[i]', 'target-numbers[i]', '-numbers[i] + target'],
      prints: ['[3, 4]'],
      why: 'A number x reaches the target with exactly one partner: target − x. For the 4 that is 6, which the Map has at position 3.',
    },
    {
      id: 'the-seven-steps-quiz-brute',
      type: 'choice',
      question: 'You can already see a fast way. Why say the brute force first anyway?',
      options: [
        {
          text: 'It shows you understand the problem, gives you a working answer to fall back on, and something to check the fast way against.',
          correct: true,
          why: 'A brute force is quick to state and sure to be right: a safety net, a test, and a measure of what your faster idea improves on.',
        },
        {
          text: 'The brute force is always fast enough in an interview.',
          why: 'Often it is not: for a large input, O(n²) can be far too slow. That is what step 5 is for.',
        },
        {
          text: 'You must type out the brute force in full before any other code.',
          why: 'Saying it and its cost is usually enough. Write it in full only when you have no better idea, or when asked.',
        },
      ],
    },
  ],

  takeaways: [
    'Seven steps, always in this order: understand, inputs and outputs, edge cases, brute force, optimise, complexity, test.',
    'A clarifying question removes a guess: ask about the output, repeats, negatives, the size of the input, and what to do when there is no answer.',
    'Say the brute force and its cost before improving it. It is your safety net and your test.',
    'Optimising means finding the wasted work; then explain the new cost in time and in memory.',
    'Test by tracing the example and every edge case on your list, not by re-reading.',
  ],

  related: [
    { lesson: 'thinking-out-loud', why: 'The next lesson: saying every one of these steps so the interviewer can follow.' },
    { lesson: 'hashing-patterns', why: 'Where two-sum and its Map first appeared.' },
    { lesson: 'edge-case-checklist', why: 'Steps 3 and 7 in depth: the inputs that break code.' },
    { lesson: 'recognising-patterns', why: 'Step 5 in depth: which technique a problem wants.' },
  ],
}
