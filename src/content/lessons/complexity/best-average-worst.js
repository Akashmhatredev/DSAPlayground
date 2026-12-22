// Lesson 4 of "Time and space complexity". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'best-average-worst',
  module: 'complexity',
  title: 'Best, average and worst case',
  summary:
    'The same method can be quick on one input and slow on another of the same size, so it is described by its luckiest, its usual and its unluckiest input.',

  terms: [
    { term: 'best case', meaning: 'The input of a given size on which a method does the least work.' },
    { term: 'worst case', meaning: 'The input of a given size on which a method does the most work.' },
    { term: 'average case', meaning: 'The work a method does on a typical input, averaged over all the inputs you expect.' },
    { term: 'lower bound', meaning: 'A limit from below: something that the real value never goes under.' },
    { term: 'Big Omega', meaning: 'Written Ω. Like Big O, but a lower bound: the work grows at least this fast.' },
    { term: 'Big Theta', meaning: 'Written Θ. An upper bound and a lower bound at once: the work grows exactly this fast.' },
    { term: 'tight bound', meaning: 'A bound that cannot be improved: the growth rate it names is the real one.' },
  ],

  intro: [
    'So far you have counted steps for the unluckiest input and left it at that. It is time to be more careful.',
    'Think of looking for one number in a list by checking each item in turn. If the number is the first item, you are done after one look. If it is the last item, or not there at all, you have looked at everything. Same method, same list, very different amounts of work.',
    'This lesson gives names to those situations. It also introduces two relatives of Big O, which let you say not only “at most this much work” but also “at least this much” and “exactly this much”.',
  ],

  why: [
    'A single step count cannot describe a method whose work depends on luck. Quote the luckiest figure and you have promised something the method will usually not deliver. Quote the unluckiest and you may scare people away from a method that is nearly always quick.',
    'Different jobs need different figures. Software that must never miss a deadline, such as the program that draws each picture of a game, has to be judged by its unluckiest moment. A feature that is used a million times a day is better judged by what usually happens.',
    'And Big O alone leaves a gap. Saying that a method is O(n²) is true of nearly everything in this course, because it only promises a ceiling. To say what a method really does, you also need a floor.',
  ],

  analogy: [
    'A shelf holds n books in no particular order, and you want one of them. You start at the left and check each spine in turn.',
    {
      type: 'list',
      items: [
        '**The luckiest shelf:** the book is the first one you touch. One look, however long the shelf is.',
        '**The unluckiest shelf:** the book is the last one, or somebody has borrowed it. You touch every book.',
        '**The usual shelf:** the book is somewhere in the middle. You touch about half of them.',
      ],
    },
    'Notice what stays fixed: the length of the shelf. All three are shelves of the same n books. The cases are about where the book happens to be, not about how many books there are.',
    'Promises work the same way. “At most three days” is a ceiling. “At least two days” is a floor. “Between two and three days” is both, and it is the only one of the three that tells you what will really happen.',
  ],

  beginner: [
    'Here is the search as code. The function counts its own steps and returns the count, so that calling it twice shows two situations on the same list:',
    {
      type: 'code',
      code: {
        javascript: `const numbers = [4, 9, 2, 7, 5]

function stepsToFind(target) {
  let steps = 0
  for (const number of numbers) {
    steps = steps + 1
    if (number === target) {
      return steps
    }
  }
  return steps
}

console.log(stepsToFind(4))
console.log(stepsToFind(8))
`,
      },
      caption: 'Prints 1, then 5.',
    },
    'Looking for 4 takes one step, because 4 is first. Looking for 8 takes five, because 8 is not in the list and every item has to be checked before the function can be sure.',
    {
      type: 'list',
      items: [
        'The **best case** is the input on which the method does the least work. Here: the number is first. One step, so O(1).',
        'The **worst case** is the input on which it does the most. Here: the number is last or missing. n steps, so O(n).',
        'The **average case** is what happens on a typical input. If the number is equally likely to be in any position, about half of the list is checked. That is still O(n), because half of n grows in step with n.',
      ],
    },
    {
      type: 'callout',
      kind: 'warning',
      title: 'The best case is not a small input',
      text: 'It is tempting to say that the best case is an empty list. It is not. A case compares inputs of the same size. The question is always: among all the lists of n items, which one is kindest to this method?',
    },
    'When people give one Big O for a method and say nothing more, they nearly always mean the worst case. It is the only one of the three that is a promise the method always keeps.',
  ],

  technical: [
    'There are two separate ideas here, and it is worth keeping them apart. A case chooses which inputs you are talking about. A bound describes how the work on those inputs grows. Any bound can be put on any case.',
    'Big O is an upper bound, a ceiling. Its two relatives complete the set.',
    {
      type: 'table',
      head: ['Written', 'Name', 'What it claims', 'The everyday promise'],
      rows: [
        ['O(n)', 'Big O', 'grows no faster than n', 'at most'],
        ['Ω(n)', 'Big Omega', 'grows no slower than n', 'at least'],
        ['Θ(n)', 'Big Theta', 'grows exactly like n', 'between'],
      ],
    },
    '**Big Omega** names a **lower bound**. A step count is Ω(n) when, from some starting point on, it is never less than a fixed constant times n.',
    '**Big Theta** is both at once. A step count is Θ(n) when it is O(n) and Ω(n): from some starting point on it stays between two fixed multiples of n. The step count 3n + 5 is Θ(n), because from n = 5 on it stays between 3 × n and 4 × n.',
    'A Big Theta is a **tight bound**. It cannot be improved in either direction. That is the difference between saying something true and saying something exact: 3n + 5 is O(n²), which is true, and Ω(1), which is also true, but only Θ(n) tells you how it actually grows.',
    'Now the search can be described completely. Its worst case takes n steps, which is Θ(n). Its best case takes 1 step, which is Θ(1). Over all inputs together it is O(n), because it never takes more than n steps, and Ω(1), because it always takes at least one. No single Big Theta fits every input, because the best and worst cases grow differently.',
    'In everyday conversation programmers say “O(n)” when they mean Θ(n). When an interviewer asks for the Big O of your code, they want the lowest ceiling that is true, which is the tight one.',
    'The average case needs a statement about which inputs are likely. “Equally likely to be anywhere” is one such statement. If the number you look for is nearly always near the front, the average is far better than half the list.',
  ],

  figures: [
    {
      figure: 'three-cases',
      caption:
        'Three lists of the same size, searched from the left. What changes is where the number is, and with it the number of looks.',
    },
  ],

  walkthrough: {
    intro:
      'One list, one function, two calls. The first call is the best case and the second is the worst case. Nothing about the code changes between them.',
    code: {
      javascript: `const numbers = [4, 9, 2, 7, 5]

function stepsToFind(target) {
  let steps = 0
  for (const number of numbers) {
    steps = steps + 1
    if (number === target) {
      return steps
    }
  }
  return steps
}

console.log(stepsToFind(4))
console.log(stepsToFind(8))
`,
    },
    steps: [
      { lines: [1], text: 'The list to search. It has five items, so n is 5 for both calls.' },
      { lines: [3], text: 'The function takes the number to look for as its parameter.' },
      { lines: [4], text: 'Each call starts its own count at 0.' },
      { lines: [5, 6], text: 'Take the numbers in order from the left, and count one step for each look.' },
      {
        lines: [7, 9],
        text: 'If this is the number, return the count at once. The rest of the list is never looked at.',
      },
      { lines: [11], text: 'If the loop finishes, the number was not there. Every item was looked at, so the count equals n.' },
      { lines: [14], text: 'The best case: 4 is the first item. This prints 1.' },
      { lines: [15], text: 'The worst case: 8 is not in the list. This prints 5, one step for every item.' },
    ],
    output: ['1', '5'],
  },

  complexity: {
    time: {
      summary: 'Anything from one step to one step for every item, depending on where the number is.',
      best: 'The number is the first one looked at. One step, however long the list is: Θ(1).',
      average: 'With the number equally likely to be in any position, about half of the list is looked at: (n + 1) ÷ 2 steps. That is Θ(n).',
      worst: 'The number is last, or not in the list at all. Every item is looked at: n steps, Θ(n).',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'The function stops as soon as it finds what it wants, so the work depends on how far along the list the number is.',
        'On average the number is halfway along. Averaging the positions 1, 2, 3 and so on up to n gives (n + 1) ÷ 2. Half of n is a constant times n, so the average case has the same growth rate as the worst case.',
        'Nothing can make the worst case better than n for a list in no particular order. Until an item has been looked at, it might be the one.',
      ],
    },
    space: {
      summary: 'Three variables inside the function, however long the list is: Θ(1).',
      growth: 'constant',
      why: ['The function keeps the target, the count and the current number. It never builds anything that grows with the list.'],
    },
  },

  prosCons: {
    pros: [
      'The worst case is a promise: the method never does more work than this.',
      'The average case describes what people using the program will actually feel.',
      'A tight bound says how the work really grows, not just a ceiling over it.',
    ],
    cons: [
      'The worst case can be far too gloomy when the unlucky inputs almost never happen.',
      'The average case depends on a guess about which inputs are likely, and the guess can be wrong.',
      'The best case is nearly useless as a promise. Almost every method has some lucky input.',
    ],
  },

  mistakes: [
    {
      title: 'Giving up after the first look',
      text: 'A search may only say “not there” after it has checked everything. If the `else` returns `false` straight away, the function answers after one look whatever the list is. It seems to have a wonderful worst case, and it is simply wrong.',
      wrong: {
        javascript: `function contains(numbers, target) {
  for (const number of numbers) {
    if (number === target) {
      return true
    } else {
      return false
    }
  }
  return false
}

console.log(contains([4, 9, 2], 9))
`,
      },
      right: {
        javascript: `function contains(numbers, target) {
  for (const number of numbers) {
    if (number === target) {
      return true
    }
  }
  return false
}

console.log(contains([4, 9, 2], 9))
`,
      },
    },
    {
      title: 'Calling a small input the best case',
      text: 'An empty list is not the best case of a search. It is a search of size 0. Best, average and worst compare inputs of the same size, so the best case of searching five items is a list of five items with the number at the front.',
    },
    {
      title: 'Thinking Big O means worst case',
      text: 'Big O, Big Omega and Big Theta are bounds: ceiling, floor and both. Best, average and worst are cases: which inputs. They are separate choices. You can give an upper bound on the best case, or a lower bound on the worst case.',
    },
  ],

  applications: [
    {
      title: 'Things with deadlines',
      text: 'A game has to finish drawing each picture before the next one is due. Its programmers care about the worst case, because one slow moment is a visible stutter.',
    },
    {
      title: 'Things used all day',
      text: 'For a search box used millions of times, the average case decides how the product feels and how many computers are needed to run it.',
    },
    {
      title: 'Choosing with the input in mind',
      text: 'Some methods are slow in the worst case and very quick on inputs that are already nearly in order. If that is the input you expect, the method with the worse worst case can be the right choice.',
    },
  ],

  interview: [
    {
      id: 'best-average-worst-search',
      level: 'beginner',
      type: 'concept',
      question:
        'You look for a value in a list that is in no particular order, by checking each item in turn. What are the best, average and worst case?',
      expects:
        'All three, each with the input that causes it and its growth rate: first item, Θ(1); about halfway, Θ(n); last or missing, Θ(n). A strong answer states the assumption behind the average and notes that the cases are for a fixed size.',
      approach: 'Fix the size of the list at n, then ask where the value could be.',
      steps: [
        'All three cases are about lists of the same size, n.',
        'Best case: the value is the first item. One look: Θ(1).',
        'Worst case: the value is the last item or is not there. n looks: Θ(n).',
        'Average case: if the value is equally likely to be anywhere, about half of the list is checked: (n + 1) ÷ 2 looks.',
        'Half of n still grows in step with n, so the average case is Θ(n) as well.',
      ],
      why: 'The method stops when it finds the value, so its work is decided by the position of the value and by nothing else.',
      alternatives: ['If the list were in order, halving would find the value in O(log n) in the worst case.'],
      hints: ['Where would the value have to be for you to finish soonest?', 'What does the method have to do before it can say “not there”?'],
      followUps: ['Why is an empty list not the best case?', 'What assumption does your average case rest on?'],
    },
    {
      id: 'best-average-worst-three-letters',
      level: 'intermediate',
      type: 'concept',
      question: 'What is the difference between Big O, Big Omega and Big Theta?',
      expects:
        'Ceiling, floor and both: at most, at least, exactly. The candidate should say that all three are bounds on a growth rate, that they are not the same thing as best and worst case, and that people often say Big O when they mean Big Theta.',
      approach: 'Give each one a single plain phrase first. Then use one step count to show all three.',
      steps: [
        'Big O is an upper bound: the work grows no faster than this.',
        'Big Omega is a lower bound: the work grows no slower than this.',
        'Big Theta is both: the work grows exactly like this. It is a tight bound.',
        'For a step count of 3n + 5: it is O(n) and also O(n²). It is Ω(n) and also Ω(1). It is Θ(n) and nothing else.',
        'These are bounds, not cases. Any of them can be used to describe the best, the average or the worst case.',
      ],
      why: 'A ceiling alone can be far above the truth, and so can a floor be far below it. Only when the two meet do you know the real growth rate.',
      alternatives: [],
      hints: ['Which one says “at most” and which says “at least”?', 'Is 3n + 5 O(n²)? Is that a useful thing to say?'],
      followUps: ['Why does the search have no single Big Theta over all inputs?', 'Which one do interviewers mean when they ask for “the Big O”?'],
    },
    {
      id: 'best-average-worst-negative-position',
      level: 'beginner',
      type: 'coding',
      question:
        'Write a function that returns the position of the first negative number in a list, or -1 if there is none. Then give its best and worst case.',
      expects:
        'A loop that returns as soon as it meets a negative number, and -1 after the loop. Best case Θ(1), when the first number is negative. Worst case Θ(n), when there is no negative number or it is last.',
      approach: 'Write the search first. Then ask which list makes it stop soonest and which makes it run to the end.',
      steps: [
        'Loop over the positions with a counting loop, because the answer is a position.',
        'If the number at the current position is below 0, return the position.',
        'If the loop ends, no number was negative: return -1.',
        'Best case: the first number is negative. One look.',
        'Worst case: no number is negative, or only the last one is. Every number is looked at.',
      ],
      code: {
        javascript: `function firstNegative(numbers) {
  for (let i = 0; i < numbers.length; i++) {
    if (numbers[i] < 0) {
      return i
    }
  }
  return -1
}

console.log(firstNegative([4, -9, 2]))
`,
      },
      why: 'The function can stop at the first negative number, because the question is only about the first. It cannot say -1 until it has checked every number.',
      complexity: { time: 'Θ(1) in the best case and Θ(n) in the worst case.', space: 'Θ(1): one counter.' },
      alternatives: [
        'A `for...of` loop with a separate counter for the position works the same way, with the same best and worst case.',
      ],
      hints: ['When can the function stop early?', 'What must be true before it may return -1?'],
      followUps: ['What is the average case if a negative number is equally likely to be anywhere?', 'How would you return the last negative number instead?'],
      run: {
        kind: 'function',
        functionName: 'firstNegative',
        starter: {
          javascript: `function firstNegative(numbers) {
  // Return the position of the first negative number, or -1 if there is none.
  return -1
}
`,
        },
        tests: [
          { args: [[4, -9, 2]], returns: 1 },
          { args: [[-1, 5]], returns: 0 },
          { args: [[3, 7, 2]], returns: -1 },
          { args: [[]], returns: -1 },
          { args: [[0, 5, -2]], returns: 2 },
          { args: [[2, -3, -8]], returns: 1 },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'best-average-worst-first-negative',
      title: 'The first negative number',
      level: 'beginner',
      kind: 'function',
      functionName: 'firstNegative',
      prompt: [
        'Write a function `firstNegative(numbers)` that returns the position of the first number below 0 in the list.',
        'Positions start at 0. If no number is negative, return -1. Stop looking as soon as you have the answer.',
      ],
      examples: [
        { input: 'firstNegative([4, -9, 2])', output: '1', note: '-9 is at position 1.' },
        { input: 'firstNegative([3, 8])', output: '-1', note: 'Nothing is negative.' },
      ],
      constraints: ['The list may be empty.', '0 is not negative.'],
      starter: {
        javascript: `function firstNegative(numbers) {
  return -1
}
`,
      },
      tests: [
        { args: [[4, -9, 2]], returns: 1 },
        { args: [[-1, 5]], returns: 0 },
        { args: [[3, 8]], returns: -1 },
        { args: [[]], returns: -1 },
        { args: [[0, 0, -2]], returns: 2 },
        { args: [[5, -3, -7]], returns: 1 },
      ],
      hints: [
        'The answer is a position, so use a counting loop: `for (let i = 0; i < numbers.length; i++)`.',
        'Return `i` from inside the loop as soon as `numbers[i]` is below 0.',
        'Only after the loop has ended do you know that nothing was negative.',
      ],
      solutions: [
        {
          title: 'Return at the first one found',
          code: {
            javascript: `function firstNegative(numbers) {
  for (let i = 0; i < numbers.length; i++) {
    if (numbers[i] < 0) {
      return i
    }
  }
  return -1
}
`,
          },
          explanation:
            'The loop checks positions from the left and returns the first one that holds a negative number. In the best case that is position 0, and the function has done one look. In the worst case there is no negative number, or it is at the very end, and every position has been checked.',
          complexity: { time: 'Θ(1) in the best case, Θ(n) in the worst case.', space: 'Θ(1): one counter.' },
        },
      ],
    },
    {
      id: 'best-average-worst-three-methods',
      title: 'Lucky and unlucky lists',
      level: 'beginner',
      kind: 'steps',
      prompt: [
        'For each of these three methods, describe the best case and the worst case for a list of n numbers, and give a tight bound for each.',
        {
          type: 'list',
          items: [
            'Add up all the numbers.',
            'Find out whether the list contains a 0, stopping as soon as one is found.',
            'Find out whether every number is above 0, stopping as soon as one is not.',
          ],
        },
      ],
      examples: [
        {
          input: 'Find the largest number',
          output: 'Best case and worst case are both Θ(n): every number has to be looked at, whatever the list.',
        },
      ],
      constraints: ['Keep the size fixed at n. Do not use an empty list as a best case.'],
      hints: [
        'A method that cannot stop early has no lucky input.',
        'For a method that can stop early, ask which list lets it stop at once and which never lets it stop.',
      ],
      solutions: [
        {
          title: 'Can it stop early?',
          explanation:
            'The whole exercise turns on one question: can the method stop before the end? If not, every input of the same size costs the same. If it can, the best case is the input that lets it stop at once, and the worst case is the one that never does.',
          steps: [
            'Adding up: best and worst case are the same. Every number must be added, so both are Θ(n).',
            'Contains a 0: the best case is a list whose first number is 0, which is Θ(1). The worst case is a list with no 0, or with its only 0 at the end, which is Θ(n).',
            'Every number above 0: the best case is a list whose first number is 0 or negative, which is Θ(1), because one failure settles the question. The worst case is a list where every number really is above 0, which is Θ(n).',
            'Notice that in the last one the worst case is the answer “yes”. To say that all of them pass, you have to check all of them.',
          ],
          complexity: { time: 'Θ(n) in every worst case here.', space: 'Θ(1) for all three.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'search-cases',
    input: { numbers: [4, 9, 2, 7, 5], first: 4, second: 8 },
    intro:
      'The same list searched twice. The first search is the best case and takes one step. The second is the worst case and looks at every item. Watch the count on each.',
  },

  experiment: {
    visualizer: 'bounds',
    input: { f: 'three-n-plus-five', g: 'n', claim: 'tight', constant: 4, lowerConstant: 3, start: 5 },
    intro:
      'A step count, a floor under it and a ceiling over it. Choose the claim, Big O, Big Omega or Big Theta, and the constants, and the explorer says whether it holds for every n from the starting point on.',
    tasks: [
      'With 3n + 5 between 3 × n and 4 × n, slide the starting point down to 1. Which breaks, the floor or the ceiling?',
      'Switch the claim to Big Omega and compare 3n + 5 with n². Why can no constant make it true?',
      'Show that n² + 3n is Θ(n²): find a constant for the floor and one for the ceiling that both hold from some starting point.',
      'Is 3n + 5 Θ(n²)? Try it. Which side fails, and what does that say about calling it O(n²)?',
      'The step count 7 never changes. Find a Big Theta claim about it that holds.',
    ],
  },

  quiz: [
    {
      id: 'best-average-worst-quiz-best',
      type: 'choice',
      question: 'You search a list of 100 numbers from the left for one particular number. Which is the best case?',
      options: [
        {
          text: 'The number is the first item in the list.',
          correct: true,
          why: 'The search stops after one look. Among all lists of 100 numbers, none is kinder to it.',
        },
        {
          text: 'The list is empty.',
          why: 'That is a different size of input. The cases compare lists of the same size: here, 100 numbers.',
        },
        {
          text: 'The number is the last item in the list.',
          why: 'That is the worst case, together with the number being missing: every item is looked at.',
        },
        {
          text: 'The computer is a fast one.',
          why: 'Cases are about the input, not the computer. The step count is the same on any computer.',
        },
      ],
    },
    {
      id: 'best-average-worst-quiz-two-calls',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const numbers = [3, 8, 1, 6]

function stepsToFind(target) {
  let steps = 0
  for (const number of numbers) {
    steps = steps + 1
    if (number === target) {
      return steps
    }
  }
  return steps
}

console.log(stepsToFind(8))
console.log(stepsToFind(5))
`,
      },
      answer: ['2', '4'],
      why: '8 is the second item, so it is found after two looks. 5 is not in the list, so all four items are looked at. The second call is the worst case.',
    },
    {
      id: 'best-average-worst-quiz-exact',
      type: 'choice',
      question: 'Which of these says that a step count grows exactly like n, no faster and no slower?',
      options: [
        { text: 'Θ(n)', correct: true, why: 'Big Theta is a ceiling and a floor together: a tight bound.' },
        { text: 'O(n)', why: 'Big O is only a ceiling. A step count that never grows at all is also O(n).' },
        { text: 'Ω(n)', why: 'Big Omega is only a floor. A step count of n² is also Ω(n).' },
        { text: 'O(1)', why: 'That says the work does not grow, which is a different claim altogether.' },
      ],
    },
    {
      id: 'best-average-worst-quiz-unlucky',
      type: 'bug',
      question:
        'This program is meant to show the worst case of the search, in which every number has to be looked at. It prints 1. Which line has to change?',
      code: {
        javascript: `const numbers = [4, 9, 2, 7]
const target = 4
let steps = 0

for (const number of numbers) {
  steps = steps + 1
  if (number === target) {
    break
  }
}

console.log(steps)
`,
      },
      line: 2,
      fixed: {
        javascript: `const numbers = [4, 9, 2, 7]
const target = 8
let steps = 0

for (const number of numbers) {
  steps = steps + 1
  if (number === target) {
    break
  }
}

console.log(steps)
`,
      },
      fixedPrints: ['4'],
      why: 'The loop is right. The input is the lucky one: 4 is the first item, which is the best case. A target that is not in the list, such as 8, forces the search to look at all four numbers.',
    },
    {
      id: 'best-average-worst-quiz-lucky',
      type: 'blank',
      question: 'Fill in the blank with a target that makes this the best case of the search.',
      code: {
        javascript: `const numbers = [4, 9, 2, 7]
let steps = 0

for (const number of numbers) {
  steps = steps + 1
  if (number === ___) {
    break
  }
}

console.log(steps)
`,
      },
      answers: ['4', 'numbers[0]'],
      prints: ['1'],
      why: 'The best case is the number at the front of the list. The loop looks at it first and stops after a single step.',
    },
  ],

  takeaways: [
    'The best, average and worst case are the luckiest, the usual and the unluckiest input of the same size.',
    'A small input is not a best case. Cases compare inputs of one size.',
    'When one Big O is given with no further word, it is for the worst case.',
    'Big O is a ceiling, Big Omega is a floor, and Big Theta is both: a tight bound.',
    'Cases and bounds are separate choices. Any bound can describe any case.',
  ],

  related: [
    { lesson: 'big-o-notation', why: 'The upper bound that Big Omega and Big Theta complete.' },
    { lesson: 'space-complexity', why: 'The same questions, asked about memory.' },
    { module: 'searching', why: 'Searching methods, and how their cases differ.' },
  ],
}
