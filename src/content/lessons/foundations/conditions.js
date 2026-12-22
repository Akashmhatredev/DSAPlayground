// Lesson 3 of "Programming foundations". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'conditions',
  module: 'foundations',
  title: 'Conditions: making decisions',
  summary:
    'A condition is a yes-or-no question a program asks, so that it can do one thing or another depending on the answer.',

  terms: [
    {
      term: 'condition',
      meaning: 'A question a program asks that can only be answered yes or no, such as “is the score above 50?”',
    },
    { term: 'boolean', meaning: 'A value that is either `true` or `false`. It is the answer to a condition.' },
    {
      term: 'comparison',
      meaning: 'A check of one value against another, such as “bigger than” or “the same as”, written with signs like `>` and `===`.',
    },
    {
      term: 'branch',
      meaning: 'One of the paths a program can take after a condition. Only one branch runs.',
    },
  ],

  intro: [
    'So far every program you have seen runs the same lines in the same order, every time. Real programs cannot work that way. A game must do something different when you have no lives left. A shop must charge for delivery only when the basket is small.',
    'People make decisions like these constantly: if it is raining, take an umbrella; otherwise leave it at home. A program makes them in the same way. It asks a question that can only be answered yes or no, and what it does next depends on the answer.',
    'Such a question is a **condition**. This lesson shows how to ask one and how to act on the answer.',
  ],

  why: [
    'A program that cannot decide can only ever do one thing. It could add up a basket, but it could not give a discount to baskets over 50. It could ask for a password, but it could not tell a right one from a wrong one.',
    'Conditions are what let a program react: to what the user entered, to what a variable holds, to what has happened so far. Without them, the method from the first lesson could not even be written, because its key step was a decision: “if this number is bigger than the largest so far, remember it instead”.',
    'Almost every useful line of thought in programming contains the word “if”.',
  ],

  analogy: [
    'Imagine a path through a park that splits in two. At the split stands a signpost with a question on it: “Are you taller than 140 centimetres?” If yes, you go left to the big slide. If no, you go right to the small one.',
    'Three things are true of that fork, and all three are true of a condition in code:',
    {
      type: 'list',
      items: [
        'The question has exactly two answers. There is no “sort of”.',
        'You take exactly one of the two paths, never both and never neither.',
        'A little further on, the paths join up again and everyone carries on together.',
      ],
    },
    'Each of the two paths is a **branch**, like each road leaving a fork.',
  ],

  beginner: [
    'A condition is usually built from a **comparison**: a check of one value against another. `age >= 13` asks “is age 13 or more?”. The answer is not a number or a string. It is one of two special values, `true` or `false`, and a value of that kind is a **boolean**.',
    {
      type: 'table',
      caption: 'The six comparison signs',
      head: ['Sign', 'Question it asks', 'Example', 'Answer'],
      rows: [
        ['`===`', 'Is it the same as?', '`5 === 5`', '`true`'],
        ['`!==`', 'Is it different from?', '`5 !== 5`', '`false`'],
        ['`>`', 'Is it bigger than?', '`7 > 9`', '`false`'],
        ['`<`', 'Is it smaller than?', '`7 < 9`', '`true`'],
        ['`>=`', 'Is it bigger than, or the same as?', '`13 >= 13`', '`true`'],
        ['`<=`', 'Is it smaller than, or the same as?', '`14 <= 13`', '`false`'],
      ],
    },
    'Notice that “the same as” is written with three equals signs. A single one is already taken: it assigns.',
    'To act on a condition, write `if`, then the condition in round brackets, then the lines to run inside curly brackets. Those lines run only when the condition is true:',
    {
      type: 'code',
      code: {
        javascript: `const lives = 0

if (lives === 0) {
  console.log('Game over')
}
`,
      },
    },
    'To do something else when the condition is false, add `else`. Exactly one of the two branches runs:',
    {
      type: 'code',
      code: {
        javascript: `const age = 11

if (age >= 13) {
  console.log('You can join.')
} else {
  console.log('Sorry, you are too young.')
}
`,
      },
    },
    'For more than two paths, chain the questions with `else if`. They are asked from the top down, and the first one that is true wins. Everything below it is skipped:',
    {
      type: 'code',
      code: {
        javascript: `const temperature = 24

if (temperature >= 30) {
  console.log('Hot')
} else if (temperature >= 15) {
  console.log('Mild')
} else {
  console.log('Cold')
}
`,
      },
    },
    'Here the first question (is 24 at least 30?) is false, so the second is asked (is 24 at least 15?). That one is true, so the program prints Mild and never reaches the `else`.',
  ],

  technical: [
    '`if` works out the condition between its brackets to a boolean, then runs the block that follows when the boolean is `true`. A block is the group of lines between a pair of curly brackets. After the chosen block finishes, the program carries on with the first line after the whole `if`.',
    'A boolean is a value like any other, so it can be kept in a variable and given a name that reads like a fact:',
    {
      type: 'code',
      code: {
        javascript: `const age = 16
const isTeenager = age >= 13

console.log(isTeenager)
`,
      },
      caption: 'Prints true.',
    },
    'Conditions can be combined. `&&` means “and”: the result is true only when both sides are true. `||` means “or”: the result is true when at least one side is true. `!` means “not”: it turns true into false and false into true.',
    {
      type: 'code',
      code: {
        javascript: `const age = 16
const hasTicket = false

console.log(age >= 13 && hasTicket)
console.log(age >= 13 || hasTicket)
console.log(!hasTicket)
`,
      },
      caption: 'Prints false, then true, then true.',
    },
    "JavaScript also has a two-sign check, `==`. It tries to be helpful by converting the two values to the same type before comparing them, so `'5' == 5` is true even though one is a string and the other a number. That helpfulness causes surprises. `===` never converts: the values must have the same type and be the same. Use `===` and `!==` every time.",
    'In a chain of `else if`, order matters. Because the first true condition wins, a broad question placed above a narrow one will catch everything, and the narrow one will never run. Put the narrowest question first.',
  ],

  figures: [
    {
      figure: 'decision-fork',
      caption:
        'A condition is a fork. The question `age >= 13` has two answers, each leading down its own branch, and the two branches join again afterwards.',
    },
  ],

  walkthrough: {
    intro:
      'This program turns a test score into a grade. Three paths are possible, and exactly one of them runs. Follow which questions are asked for a score of 72.',
    code: {
      javascript: `const score = 72
let grade

if (score >= 90) {
  grade = 'A'
} else if (score >= 70) {
  grade = 'B'
} else {
  grade = 'C'
}

console.log(grade)
`,
    },
    steps: [
      {
        lines: [1, 2],
        text: '`score` holds 72. `grade` is declared without a value, because which value it gets is about to be decided.',
      },
      {
        lines: [4, 5],
        text: 'The first condition asks: is 72 at least 90? The answer is `false`, so the block on line 5 is skipped.',
      },
      {
        lines: [6, 7],
        text: "The next condition is asked: is 72 at least 70? The answer is `true`, so this branch runs and `grade` is assigned `'B'`.",
      },
      {
        lines: [8, 9],
        text: 'The `else` branch is skipped. A branch above it has already run, and only one branch ever does.',
      },
      {
        lines: [12],
        text: 'The paths have joined up again. This line runs whichever branch was taken, and prints B.',
      },
    ],
    output: ['B'],
  },

  complexity: {
    time: {
      summary: 'A chain of conditions asks one question at a time from the top and stops at the first yes.',
      best: 'The first condition is true: one question, then its branch.',
      average:
        'The answer is somewhere in the middle of the chain. For the grade program with a score of 72, that is two questions.',
      worst: 'Every condition is false: every question is asked and the `else` branch runs.',
      why: [
        'The work depends on how many conditions are in the chain, not on how big the values are. Asking whether 72 is at least 90 costs the same as asking whether 72,000 is at least 90,000.',
        'The grade program asks at most two questions, whatever the score. A longer chain asks more, so when one outcome is far more common than the others, putting its question first saves work. It must still be correct to ask it first.',
      ],
    },
    space: {
      summary: 'Nothing extra: the true or false is used at once and then thrown away.',
      why: [
        'Working out a condition produces one boolean. Unless you choose to keep it in a variable, it exists only for the moment it takes to pick a branch.',
      ],
    },
  },

  prosCons: {
    pros: [
      'A program can react to what it is given instead of always doing the same thing.',
      'Exactly one branch runs, so you always know which path was taken.',
      'An `if` reads almost like a plain sentence, which makes the code easy to check.',
    ],
    cons: [
      'Every branch is a separate path that has to be tested with an input that reaches it.',
      'Long chains, and conditions inside conditions, quickly become hard to read.',
      'A chain in the wrong order still runs and still prints something. It just gives the wrong answer without any error.',
    ],
  },

  mistakes: [
    {
      title: 'One equals sign instead of three',
      text: '`if (score = 100)` does not ask a question. It assigns 100 to `score`, and JavaScript then treats that 100 as a yes. The branch always runs and the variable is ruined. A comparison needs `===`.',
      wrong: {
        javascript: `let score = 50

if (score = 100) {
  console.log('Perfect!')
}
`,
      },
      right: {
        javascript: `const score = 50

if (score === 100) {
  console.log('Perfect!')
}
`,
      },
    },
    {
      title: 'Asking the questions in the wrong order',
      text: 'Checking `score >= 70` before `score >= 90` gives a score of 95 a B, because 95 is at least 70 and the first true condition wins. Start with the narrowest question.',
      wrong: {
        javascript: `const score = 95

if (score >= 70) {
  console.log('B')
} else if (score >= 90) {
  console.log('A')
}
`,
      },
      right: {
        javascript: `const score = 95

if (score >= 90) {
  console.log('A')
} else if (score >= 70) {
  console.log('B')
}
`,
      },
    },
    {
      title: 'Two separate ifs where else if was meant',
      text: 'Two `if`s in a row are two independent questions, and both can be true. A score of 95 passes `>= 90` and also passes `>= 70`, so both lines print. Joining them with `else if` makes the second question run only when the first was false.',
      wrong: {
        javascript: `const score = 95

if (score >= 90) {
  console.log('A')
}
if (score >= 70) {
  console.log('B')
}
`,
      },
      right: {
        javascript: `const score = 95

if (score >= 90) {
  console.log('A')
} else if (score >= 70) {
  console.log('B')
}
`,
      },
    },
    {
      title: 'Trusting the two-sign check',
      text: "`==` converts values before comparing, so `'5' == 5` and `0 == ''` are both true. Those are almost never what you meant. `===` compares without converting.",
    },
  ],

  applications: [
    {
      title: 'Signing in',
      text: 'The app compares the password you entered with the one it expects. One branch lets you in; the other shows an error message.',
    },
    {
      title: 'Games',
      text: 'Is the player touching an enemy? Are there no lives left? Has the timer reached zero? Each is a condition, checked many times a second.',
    },
    {
      title: 'Prices and discounts',
      text: 'Free delivery over a certain amount, a cheaper ticket under a certain age, a late fee after a certain date: each is an `if` on a comparison.',
    },
    {
      title: 'Thermostats',
      text: 'A heating controller asks whether the room is colder than the temperature you set. If it is, the heating goes on; otherwise it goes off.',
    },
  ],

  interview: [
    {
      id: 'conditions-equality',
      level: 'beginner',
      type: 'concept',
      question: 'What is the difference between `==` and `===` in JavaScript?',
      expects:
        'That `===` compares without converting and `==` converts the values to a common type first, an example where they disagree, and a clear recommendation.',
      approach:
        'Give the rule for each, show one example where they give different answers, then say which you use and why.',
      steps: [
        '`===` is true only when the two values have the same type and are the same value.',
        "`==` first converts the values to the same type, then compares. So `'5' == 5` is true, while `'5' === 5` is false.",
        "The conversion rules are long and surprising: `0 == ''` is true, for example.",
        'Use `===` and `!==` always. If two values of different types need comparing, convert one yourself so the reader can see it.',
      ],
      why: 'A check that silently converts can report that two different things are the same. Making every conversion visible keeps the code honest about what it compares.',
      alternatives: [],
      hints: [
        "What is the type of `'5'`, and what is the type of `5`?",
        'Which of the two checks cares about the type?',
      ],
      followUps: [
        "What does `'5' + 5` give, and why is that related?",
        'Is there any case where you would choose `==` on purpose?',
      ],
    },
    {
      id: 'conditions-unreachable',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print? Is there anything wrong with it?',
      snippet: {
        javascript: `const temperature = 35

if (temperature > 20) {
  console.log('warm')
} else if (temperature > 30) {
  console.log('hot')
} else {
  console.log('cold')
}
`,
      },
      expects:
        'The output, warm, and the observation that the `hot` branch can never run, because any temperature above 30 is also above 20 and is caught first.',
      approach:
        'Take the conditions strictly from the top, with the actual value, and stop at the first true one. Then ask whether any branch is impossible to reach.',
      steps: [
        '`temperature` holds 35.',
        'First condition: is 35 bigger than 20? Yes. The program prints warm.',
        'A branch has run, so the rest of the chain is skipped.',
        'Now look at the second condition. For it to be asked, the first must be false, which means the temperature is 20 or less. A temperature of 20 or less is never above 30, so `hot` can never be printed.',
      ],
      code: {
        javascript: `const temperature = 35

if (temperature > 30) {
  console.log('hot')
} else if (temperature > 20) {
  console.log('warm')
} else {
  console.log('cold')
}
`,
      },
      why: 'In a chain, a condition is only reached when all the ones above it were false. A narrow condition below a broader one is therefore dead: everything it would match has already been taken.',
      alternatives: [],
      hints: [
        'Which condition is asked first, and what is its answer for 35?',
        'What must be true of the temperature for the second condition to be asked at all?',
      ],
      followUps: ['Rewrite the chain so that 35 prints hot.', 'Which temperatures print cold?'],
    },
    {
      id: 'conditions-fizzbuzz',
      level: 'beginner',
      type: 'coding',
      question:
        'Given a whole number, print `Fizz` if it divides exactly by 3, `Buzz` if it divides exactly by 5, `FizzBuzz` if it divides exactly by both, and the number itself otherwise. The number is already set for you in the variable `number`.',
      expects:
        'A correct chain of conditions with the “both” case asked first, and an explanation of why the order matters. The interviewer is watching for whether you test your answer with a number such as 15.',
      approach:
        'List the four outcomes, then ask which is the narrowest. A number that divides by both 3 and 5 also divides by 3, so the “both” question has to come before the others.',
      steps: [
        'To ask whether a number divides exactly, use the remainder sign `%`. `number % 3` is what is left over after dividing by 3, so it is 0 exactly when the number divides by 3.',
        'Ask the narrowest question first: does it divide by 3 and by 5?',
        'Then ask about 3 alone, then about 5 alone.',
        'If none of those is true, print the number.',
        'Check with 15, 9, 10 and 7, one for each branch.',
      ],
      code: {
        javascript: `if (number % 3 === 0 && number % 5 === 0) {
  console.log('FizzBuzz')
} else if (number % 3 === 0) {
  console.log('Fizz')
} else if (number % 5 === 0) {
  console.log('Buzz')
} else {
  console.log(number)
}
`,
      },
      why: 'Each number reaches exactly one branch. Putting the “both” check first guarantees that 15 is not captured by the weaker question about 3 alone.',
      complexity: { time: 'At most four questions, whatever the number.', space: 'Nothing extra.' },
      alternatives: [
        'Ask whether the number divides by 15. A number divides by both 3 and 5 exactly when it divides by 15.',
        'Build the answer as a string: start with an empty one, join on `Fizz` if the number divides by 3, join on `Buzz` if it divides by 5, and print the number if the string is still empty.',
      ],
      hints: ['What does `10 % 5` give? What about `10 % 3`?', 'Which of the four outcomes should be checked first?'],
      followUps: [
        'What does your code print for 0?',
        'How would you add a rule that prints `Bazz` for numbers that divide by 7?',
      ],
      run: {
        kind: 'program',
        given: ['number'],
        starter: {
          javascript: `// number is already set for you.
// Print FizzBuzz, Fizz, Buzz or the number itself.
console.log(number)
`,
        },
        tests: [
          { given: { number: 15 }, prints: ['FizzBuzz'] },
          { given: { number: 9 }, prints: ['Fizz'] },
          { given: { number: 10 }, prints: ['Buzz'] },
          { given: { number: 7 }, prints: ['7'] },
          { given: { number: 30 }, prints: ['FizzBuzz'] },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'conditions-ticket',
      title: 'Ticket price',
      level: 'beginner',
      kind: 'program',
      prompt: [
        'A cinema charges by age. Children under 5 get in free. Anyone aged 5 to 17 pays 8. Everyone aged 18 or over pays 12.',
        'The age is already set for you in the variable `age`. Print the price.',
      ],
      given: ['age'],
      examples: [
        { input: 'age is 3', output: '0' },
        { input: 'age is 17', output: '8' },
        { input: 'age is 18', output: '12', note: '18 is not under 18, so the full price applies.' },
      ],
      constraints: ['`age` is a whole number, 0 or more.', 'Print one line: the price as a number.'],
      starter: {
        javascript: `// age is already set for you.
let price = 12

console.log(price)
`,
      },
      tests: [
        { given: { age: 3 }, prints: ['0'] },
        { given: { age: 4 }, prints: ['0'] },
        { given: { age: 5 }, prints: ['8'] },
        { given: { age: 17 }, prints: ['8'] },
        { given: { age: 18 }, prints: ['12'] },
        { given: { age: 40 }, prints: ['12'] },
      ],
      hints: [
        'There are three outcomes, so you need a chain with three branches.',
        'Check the ages at the edges of each group: 4, 5, 17 and 18.',
        'If the first question is “is age under 5?”, what do you already know by the time the second question is asked?',
      ],
      solutions: [
        {
          title: 'A chain from youngest to oldest',
          code: {
            javascript: `let price

if (age < 5) {
  price = 0
} else if (age < 18) {
  price = 8
} else {
  price = 12
}

console.log(price)
`,
          },
          explanation:
            'The second condition only needs to ask `age < 18`. It does not have to ask “5 or more” as well, because it is only reached when `age < 5` was false. Each question in a chain can rely on every question above it having failed.',
          complexity: { time: 'At most two questions.', space: 'One variable.' },
        },
      ],
    },
    {
      id: 'conditions-largest-of-three',
      title: 'The largest of three',
      level: 'beginner',
      kind: 'program',
      prompt: [
        'Three numbers are already set for you in the variables `a`, `b` and `c`. Print the largest of them.',
        'Two or all three of the numbers may be the same.',
      ],
      given: ['a', 'b', 'c'],
      examples: [
        { input: 'a is 4, b is 9, c is 2', output: '9' },
        { input: 'a is 7, b is 7, c is 3', output: '7', note: 'Two of them share the largest.' },
      ],
      constraints: ['The numbers may be negative.', 'Print one line: the largest number.'],
      starter: {
        javascript: `// a, b and c are already set for you.
let largest = a

console.log(largest)
`,
      },
      tests: [
        { given: { a: 4, b: 9, c: 2 }, prints: ['9'] },
        { given: { a: 9, b: 4, c: 2 }, prints: ['9'] },
        { given: { a: 2, b: 4, c: 9 }, prints: ['9'] },
        { given: { a: 7, b: 7, c: 3 }, prints: ['7'] },
        { given: { a: -5, b: -2, c: -9 }, prints: ['-2'] },
        { given: { a: 1, b: 1, c: 1 }, prints: ['1'] },
      ],
      hints: [
        'The starter already treats `a` as the largest so far. What should happen if `b` is bigger?',
        'After dealing with `b`, do the same for `c`.',
        'Two separate `if`s are right here, not `else if`. Why?',
      ],
      solutions: [
        {
          title: 'Largest so far',
          code: {
            javascript: `let largest = a

if (b > largest) {
  largest = b
}
if (c > largest) {
  largest = c
}

console.log(largest)
`,
          },
          explanation:
            'This is the method from the very first lesson, written out for three numbers: remember the first as the largest so far, then let each of the others replace it if it is bigger. The two `if`s are separate on purpose, because both questions must always be asked.',
          complexity: { time: 'Two questions.', space: 'One variable.' },
        },
        {
          title: 'One chain',
          code: {
            javascript: `if (a >= b && a >= c) {
  console.log(a)
} else if (b >= c) {
  console.log(b)
} else {
  console.log(c)
}
`,
          },
          explanation:
            'The first condition asks whether `a` is at least as big as both others. If not, the largest is `b` or `c`, and one more question settles it. Using `>=` instead of `>` is what makes equal numbers work.',
          complexity: { time: 'At most three questions.', space: 'Nothing extra.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'grade-branch',
    input: { score: 72 },
    intro:
      'The grade program from this lesson, running on a score of 72. Watch which conditions are asked, which branch runs, and which lines are never reached.',
  },

  experiment: {
    visualizer: 'grade-branch',
    intro:
      'Change the score and watch the path through the code change with it. Before each run, say which lines you expect to run. Then check.',
    tasks: [
      'Try 90, then 89. Which condition makes the difference?',
      'Try 70, then 69.',
      'Find a score that reaches the `else` branch. How many conditions were asked first?',
      'Find a score for which only one condition is asked.',
      'How many different paths through this program can you find? Is there a score that runs two branches?',
    ],
  },

  quiz: [
    {
      id: 'conditions-quiz-grade',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const score = 85

if (score >= 90) {
  console.log('A')
} else if (score >= 70) {
  console.log('B')
} else {
  console.log('C')
}
`,
      },
      answer: ['B'],
      why: 'The first condition, 85 at least 90, is false. The second, 85 at least 70, is true, so its branch runs and prints B. The `else` is skipped because a branch has already run.',
    },
    {
      id: 'conditions-quiz-same',
      type: 'choice',
      question: 'Which of these asks “is `score` the same as 100?”',
      options: [
        {
          text: '`score === 100`',
          correct: true,
          why: 'Three equals signs make a comparison: the answer is `true` or `false`, and nothing is changed.',
        },
        {
          text: '`score = 100`',
          why: 'A single equals sign assigns. This puts 100 into `score` instead of asking anything.',
        },
        {
          text: '`score == 100`',
          why: 'Two equals signs convert the values before comparing, which causes surprises. Use three.',
        },
        {
          text: '`score => 100`',
          why: 'That is not one of the six comparison signs. “At least” is written `>=`, with the bigger-than sign first.',
        },
      ],
    },
    {
      id: 'conditions-quiz-under',
      type: 'blank',
      question: 'Fill in the blank so that the program prints `Free` for anyone under 5, and for nobody else.',
      code: {
        javascript: `const age = 3

if (age ___ 5) {
  console.log('Free')
} else {
  console.log('Full price')
}
`,
      },
      answers: ['<'],
      prints: ['Free'],
      why: '“Under 5” means smaller than 5, which is `<`. Using `<=` would let a 5-year-old in free as well, and the question said nobody else.',
    },
    {
      id: 'conditions-quiz-assign',
      type: 'bug',
      question: 'This program should print `Keep going` for a score of 50, but it prints `Perfect!`. Which line is wrong?',
      code: {
        javascript: `let score = 50

if (score = 100) {
  console.log('Perfect!')
} else {
  console.log('Keep going')
}
`,
      },
      line: 3,
      fixed: {
        javascript: `let score = 50

if (score === 100) {
  console.log('Perfect!')
} else {
  console.log('Keep going')
}
`,
      },
      fixedPrints: ['Keep going'],
      why: 'A single equals sign assigns 100 to `score` instead of comparing, and JavaScript then treats the 100 as a yes. A comparison needs three equals signs.',
    },
    {
      id: 'conditions-quiz-one-branch',
      type: 'choice',
      question: 'A chain has an `if`, two `else if`s and an `else`. How many of its branches run?',
      options: [
        {
          text: 'Exactly one.',
          correct: true,
          why: 'The conditions are asked from the top, the first true one wins, and the `else` catches the case where none is true. So one branch always runs, and only one.',
        },
        {
          text: 'Every branch whose condition is true.',
          why: 'That is what separate `if`s would do. In a chain, everything after the first true condition is skipped.',
        },
        {
          text: 'At least one, and sometimes more.',
          why: 'Never more than one. Once a branch has run, the chain is finished.',
        },
        {
          text: 'None, if the first condition is false.',
          why: 'When the first condition is false the next one is asked, and the `else` runs if they are all false.',
        },
      ],
    },
  ],

  takeaways: [
    'A condition is a question with a yes-or-no answer. The answer is a boolean: `true` or `false`.',
    'Comparisons such as `===`, `>` and `<=` build conditions. “The same as” is three equals signs.',
    '`if` runs a block only when its condition is true. `else` gives the other branch.',
    'In an `else if` chain the first true condition wins and the rest are skipped, so order matters.',
    'Exactly one branch of a chain runs. Two separate `if`s can both run.',
  ],

  related: [
    { lesson: 'loops', why: 'Repeating lines for as long as a condition stays true.' },
    { lesson: 'variables-and-values', why: 'Where the values being compared come from.' },
    { module: 'searching', why: 'Finding an item by asking one well-chosen question after another.' },
  ],
}
