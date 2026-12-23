// Lesson 2 of "Programming foundations". The format is described in
// src/content/schema.js and the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'variables-and-values',
  module: 'foundations',
  title: 'Variables and values',
  summary:
    'A variable is a name for a piece of information, like a label on a box, so that a program can use that information later and change it.',

  terms: [
    { term: 'value', meaning: 'One piece of information, such as the number `12` or the text `hello`.' },
    { term: 'variable', meaning: 'A name that holds a value, so the program can use the value later.' },
    { term: 'declare', meaning: 'To create a variable. In JavaScript this is done with `let` or `const`.' },
    { term: 'assign', meaning: 'To put a value into a variable, using the `=` sign.' },
    {
      term: 'string',
      meaning: "A value made of text. It is written between quotation marks, like `'hello'`.",
    },
    { term: 'type', meaning: 'The kind of a value: a number, a string, and so on.' },
  ],

  intro: [
    'A program that could not remember anything would be nearly useless. A game has to remember your score. A shop has to remember what is in your basket. Even adding up three numbers means remembering the total so far while you fetch the next one.',
    'In the last lesson the method for finding the largest number kept saying “remember this as the largest so far”. This lesson is about how a program remembers.',
    'It does it with a **variable**: a name that holds one piece of information. Each piece of information, such as the number 12 or the word hello, is a **value**. You give a value a name, and from then on you can use the name wherever you need the value.',
  ],

  why: [
    'There are three reasons every programming language has variables.',
    {
      type: 'list',
      items: [
        '**To remember for later.** A program works something out on one line and needs it ten lines further down. A variable keeps it until then.',
        '**To make code readable.** `price * quantity` tells you what is being worked out. `40 * 3` does not.',
        '**To let things change.** A score goes up, a timer goes down, a basket fills. A variable can be given a new value while the program runs.',
      ],
    },
    'Without names, a program could only be one fixed calculation. With them, the same program works for any price, any quantity, any player.',
  ],

  analogy: [
    'Picture a row of cardboard boxes, each with a label stuck on the front. One says score. One says name. Inside each box is a single card with something written on it.',
    'To find out the score, you read the labels, open the right box and look at the card. To change the score, you take the old card out and put a new one in. The label stays the same; only the card changes.',
    'Some boxes are taped shut after the first card goes in. You can still look through a window and read the card, but you can never swap it. That is useful for things that must not change, such as the number of days in a week.',
    'A variable is the box, its name is the label, and its value is the card inside.',
  ],

  beginner: [
    'In JavaScript you create a variable with the word `let`, then a name, then an equals sign, then the value:',
    {
      type: 'code',
      code: {
        javascript: `let score = 10
console.log(score)
`,
      },
      caption: '`console.log` prints whatever is between its brackets. Here it prints 10.',
    },
    'To create a variable is to **declare** it, and to put a value into it is to **assign** the value. That first line does both: it declares `score` and assigns it 10.',
    'The equals sign does not mean “is equal to” as it does in maths. It means “put the value on the right into the variable on the left”. Read `let score = 10` as “let score hold 10”.',
    'Once a variable exists, you can assign it a new value. This time you leave out `let`, because the variable is already there:',
    {
      type: 'code',
      code: {
        javascript: `let score = 10
score = 25
console.log(score)

score = score + 5
console.log(score)
`,
      },
      caption: 'Prints 25, then 30.',
    },
    'Look closely at `score = score + 5`. In maths it would be nonsense. In code it is two steps: first work out the right-hand side using what `score` holds now (25 + 5 is 30), then put the result into `score`. The old value is gone.',
    'For a value that must never change, use `const` instead of `let`. It is the box that is taped shut:',
    {
      type: 'code',
      code: {
        javascript: `const daysInWeek = 7
console.log(daysInWeek)
`,
      },
    },
    'Values come in different kinds. So far you have seen numbers. Text is another kind: a piece of text is a **string**, and it is written between quotation marks so that JavaScript can tell it apart from a name. The kind of a value is its **type**.',
    {
      type: 'code',
      code: {
        javascript: `const name = 'Asha'
const age = 15

console.log('Hello, ' + name)
console.log(age + 1)
`,
      },
      caption: 'Prints Hello, Asha and then 16.',
    },
    "The plus sign does two jobs. Between two numbers it adds them. When a string is involved it joins the pieces end to end, which is how `'Hello, ' + name` becomes `Hello, Asha`.",
  ],

  technical: [
    'Declaring creates a variable; assigning gives it a value. The two can happen on the same line or on different ones. A variable declared with `let` and not yet assigned holds the special value `undefined`, which means “nothing has been put here yet”.',
    {
      type: 'code',
      code: {
        javascript: `let winner
console.log(winner)

winner = 'Sam'
console.log(winner)
`,
      },
      caption: 'Prints undefined, then Sam.',
    },
    'A `const` must be assigned on the line that declares it, and any later attempt to assign to it stops the program with an error. Most programmers reach for `const` first and switch to `let` only when a value really has to change, because a value that cannot change is one less thing to keep an eye on.',
    'Assigning one variable to another copies the value as it is at that moment. The two variables are not tied together afterwards:',
    {
      type: 'code',
      code: {
        javascript: `let first = 5
let second = first
first = 8

console.log(second)
`,
      },
    },
    'This prints 5. `second` received a copy of the 5, and changing `first` later does not reach back and alter it.',
    'The type of a value decides what can be done with it. Numbers can be multiplied; strings can be joined. JavaScript works out the type from the value itself, and one variable may hold a number now and a string later, although doing that on purpose is rarely a good idea.',
    'Names have rules. A name may contain letters, digits, `_` and `$`, may not start with a digit, and may not be a word JavaScript already uses, such as `let`. Capital letters matter: `score` and `Score` are two different variables. By custom, a name made of several words is written like `largestSoFar`, with a capital at the start of each word after the first.',
  ],

  figures: [
    {
      figure: 'labelled-boxes',
      caption:
        'Three variables as labelled boxes. `score` and `name` were declared with `let`, so their values can be replaced. `daysInWeek` was declared with `const` and is sealed.',
    },
  ],

  walkthrough: {
    intro:
      'A small program that works out the cost of a basket, then works it out again after the quantity changes. Step through it and watch what each variable holds.',
    code: {
      javascript: `const price = 40
let quantity = 2
let total = price * quantity
console.log(total)

quantity = 3
total = price * quantity
console.log(total)
`,
    },
    steps: [
      {
        lines: [1],
        text: 'Declare `price` and assign it 40. It is a `const`, so it will hold 40 for the rest of the program.',
      },
      { lines: [2], text: 'Declare `quantity` and assign it 2. It is a `let`, because it is going to change.' },
      {
        lines: [3],
        text: 'The right-hand side is worked out first: 40 × 2 is 80. Then `total` is declared and assigned 80.',
      },
      { lines: [4], text: 'Print what `total` holds: 80.' },
      {
        lines: [6],
        text: 'Assign a new value to `quantity`. There is no `let` this time, because the variable already exists. It now holds 3, and the 2 is gone.',
      },
      {
        lines: [7],
        text: '`total` did not change by itself when `quantity` did. It still held 80 until this line worked the sum out again: 40 × 3 is 120.',
      },
      { lines: [8], text: 'Print what `total` holds now: 120.' },
    ],
    output: ['80', '120'],
  },

  complexity: {
    time: {
      summary: 'Declaring, reading or assigning a variable is a single small step, whatever value is involved.',
      best: 'Reading one variable, or assigning to one, is one step.',
      average:
        'A line such as `total = price * quantity` is a handful of steps: two reads, one multiplication and one assignment.',
      worst: 'Still a fixed handful of steps. Nothing about these lines takes longer when the numbers get bigger.',
      why: [
        'The program in the walkthrough runs seven lines, and each one does a small, fixed amount of work. Multiplying 40 by 3 costs the computer the same as multiplying 40,000 by 3,000.',
        'Work that stays the same size no matter what values you feed in is the cheapest kind there is. It only becomes interesting when a line is repeated many times, which is where the next lessons are heading.',
      ],
    },
    space: {
      summary: "One small slot in the computer's memory for each variable.",
      why: [
        'Each variable takes up one place in memory to hold its value. Three variables, three places.',
        'Assigning a new value does not use more room. The new value goes into the same place and replaces the old one.',
      ],
    },
  },

  prosCons: {
    pros: [
      'A good name says what a value means, so the code explains itself.',
      'A value worked out once can be kept and used again instead of being worked out every time.',
      'Changing the value in one place changes it everywhere the name is used.',
    ],
    cons: [
      'Every variable is one more thing the reader has to keep in mind.',
      'A variable that is assigned in many different places is hard to follow, which is why `const` is the safer default.',
      'A misleading name is worse than no name: a variable named `total` that holds an average will fool everyone who reads it.',
    ],
  },

  mistakes: [
    {
      title: 'Reading the equals sign as “is equal to”',
      text: '`score = score + 1` is not a claim that a number equals itself plus one. It is an instruction: work out the right-hand side, then put the result into the variable on the left. The equals sign always moves a value from right to left.',
    },
    {
      title: 'Assigning to a const',
      text: 'A variable declared with `const` cannot be given a new value. Trying stops the program with the message “Assignment to constant variable”. If the value needs to change, declare it with `let`.',
      wrong: {
        javascript: `const lives = 3
lives = 2
`,
      },
      right: {
        javascript: `let lives = 3
lives = 2
console.log(lives)
`,
      },
    },
    {
      title: 'Forgetting the quotation marks',
      text: "Without quotation marks, JavaScript reads a word as the name of a variable. `let pet = cat` goes looking for a variable named `cat`, finds none, and stops with an error. Text always needs its quotation marks: `'cat'`.",
      wrong: {
        javascript: `let pet = cat
`,
      },
      right: {
        javascript: `let pet = 'cat'
console.log(pet)
`,
      },
    },
    {
      title: 'Expecting a variable to keep itself up to date',
      text: '`total = price * quantity` works the sum out once, at that moment. If `quantity` changes afterwards, `total` keeps its old value until a line assigns to it again.',
    },
    {
      title: 'Adding a number to a string',
      text: "`'5' + 3` is not 8. Because one side is a string, the plus sign joins instead of adding, and the result is the string `'53'`. Check the type of what you are adding.",
    },
  ],

  applications: [
    {
      title: 'A score in a game',
      text: "The score is a variable. Each time you collect a coin, the game assigns it a new value: the old score plus the coin's worth.",
    },
    {
      title: 'A shopping basket',
      text: 'The running total is a variable that grows as items are added, and the name printed on the receipt is a string held in another.',
    },
    {
      title: 'Settings',
      text: 'The volume on a music player is a number in a variable. Pressing the volume button assigns it a slightly bigger or smaller number.',
    },
    {
      title: 'Remembering who you are',
      text: 'When an app greets you by name, the name you entered was kept in a variable and joined into the greeting.',
    },
  ],

  interview: [
    {
      id: 'variables-and-values-let-const',
      level: 'beginner',
      type: 'concept',
      question: 'What is the difference between `let` and `const`? Which should you use by default?',
      expects:
        'That both declare a variable, that a `const` can never be assigned again while a `let` can, and a reasoned preference for `const` unless the value has to change.',
      approach:
        'Say what the two have in common first, then the single difference, then give your default and the reason for it.',
      steps: [
        'Both declare a variable and give it a name.',
        'A variable declared with `let` can be assigned a new value later.',
        'A variable declared with `const` must be given its value straight away and can never be assigned again. Trying is an error.',
        'Use `const` by default. It tells the reader the value will not change, and it turns an accidental change into an error instead of a silent mistake.',
        'Switch to `let` only for values that really do change, such as a running total.',
      ],
      why: 'The fewer values that can change, the fewer places a mistake can hide. `const` lets the language enforce that for you.',
      alternatives: [
        'Older JavaScript code uses `var`. It also declares a variable but follows looser rules that cause surprises, so modern code avoids it.',
      ],
      hints: [
        'What happens if you assign to each of them a second time?',
        'Which one protects you from changing a value by accident?',
      ],
      followUps: [
        'What does a `let` variable hold before anything is assigned to it?',
        'Can you declare a `const` without giving it a value?',
      ],
    },
    {
      id: 'variables-and-values-copy',
      level: 'beginner',
      type: 'output',
      question: 'What does this code print, and why?',
      snippet: {
        javascript: `let a = 5
let b = a
a = 8

console.log(b)
`,
      },
      expects:
        'The right answer, 5, and the reason: assigning one variable to another copies the value at that moment. It does not link the two variables.',
      approach:
        'Go line by line and write down what each variable holds after each line. Do not skip ahead to the last line.',
      steps: [
        'After line 1, `a` holds 5.',
        'Line 2 copies the value of `a` into `b`. Now `a` holds 5 and `b` holds 5.',
        'Line 3 assigns 8 to `a`. `b` is not mentioned, so it still holds 5.',
        'The last line prints what `b` holds: 5.',
      ],
      why: '`b = a` hands over the value, not the variable. After that line the two boxes each hold their own 5, and changing one cannot affect the other.',
      alternatives: [],
      hints: [
        'Draw the two variables as two boxes and update them one line at a time.',
        'Does line 3 mention `b` at all?',
      ],
      followUps: [
        'What would it print if the last line were `console.log(a)`?',
        'How would you make `b` hold 8 as well?',
      ],
    },
    {
      id: 'variables-and-values-swap',
      level: 'beginner',
      type: 'coding',
      question:
        'Two variables hold two values. Swap them, so that each ends up holding what the other held. They are already set for you as `left` and `right`: after the swap, print `left`, then `right`.',
      expects:
        'A third variable to keep one value safe, the three assignments in the right order, and an explanation of why two assignments are not enough.',
      approach:
        'Try the obvious two lines on paper first and watch a value get lost. That shows why something has to be kept safe before it is overwritten.',
      steps: [
        'Copy the value of the first variable into a spare variable.',
        "Assign the second variable's value to the first. The first value is not lost, because the spare holds a copy.",
        "Assign the spare's value to the second variable.",
      ],
      code: {
        javascript: `const spare = left
left = right
right = spare

console.log(left)
console.log(right)
`,
      },
      why: 'An assignment destroys whatever the variable held before. Keeping a copy in `spare` first means nothing is lost when `left` is overwritten.',
      complexity: { time: 'Three assignments, whatever the values are.', space: 'One extra variable.' },
      alternatives: [
        'JavaScript has a shorthand that swaps in one line: `[left, right] = [right, left]`. It does the same job, and the three-step version is worth knowing first because it works in every language.',
      ],
      hints: [
        'What happens to the old value of `left` on the line `left = right`?',
        'Where could you keep that value safe before it is overwritten?',
      ],
      followUps: [
        'Why does `left = right` followed by `right = left` not work?',
        'How would you rotate three values, so that each moves one place along?',
      ],
      run: {
        kind: 'program',
        given: ['left', 'right'],
        starter: {
          javascript: `// left and right are already set for you.
// Swap them, then print left and then right.
console.log(left)
console.log(right)
`,
        },
        tests: [
          { given: { left: 'tea', right: 'milk' }, prints: ['milk', 'tea'] },
          { given: { left: 3, right: 8 }, prints: ['8', '3'] },
          { given: { left: 5, right: 5 }, prints: ['5', '5'] },
        ],
      },
    },
  ],

  exercises: [
    {
      id: 'variables-and-values-delivery',
      title: 'Total with delivery',
      level: 'beginner',
      kind: 'program',
      prompt: [
        'A shop charges for the items in a basket, plus 5 for delivery.',
        'The price of one item and the number of items are already set for you, in the variables `price` and `quantity`. Print the full cost: the price times the quantity, plus 5.',
      ],
      given: ['price', 'quantity'],
      examples: [
        { input: 'price is 40, quantity is 2', output: '85', note: '40 × 2 is 80, and 5 for delivery makes 85.' },
        { input: 'price is 10, quantity is 1', output: '15' },
      ],
      constraints: ['`price` and `quantity` are whole numbers, 0 or more.', 'Print one line: the number on its own.'],
      starter: {
        javascript: `// price and quantity are already set for you.
const total = 0

console.log(total)
`,
      },
      tests: [
        { given: { price: 40, quantity: 2 }, prints: ['85'] },
        { given: { price: 10, quantity: 1 }, prints: ['15'] },
        { given: { price: 0, quantity: 7 }, prints: ['5'] },
      ],
      hints: [
        'Which sign multiplies two numbers in code?',
        'Work out the cost of the items first, then add the delivery.',
        'The line you need to change is the one that gives `total` its value.',
      ],
      solutions: [
        {
          title: 'Work it out in one line',
          code: {
            javascript: `const total = price * quantity + 5

console.log(total)
`,
          },
          explanation:
            '`price * quantity` is the cost of the items, and `+ 5` adds the delivery. Multiplication is done before addition, just as in maths, so no brackets are needed. The result goes into `total`, and the last line prints it.',
          complexity: { time: 'One multiplication and one addition.', space: 'One variable.' },
        },
        {
          title: 'Name each part',
          code: {
            javascript: `const items = price * quantity
const delivery = 5
const total = items + delivery

console.log(total)
`,
          },
          explanation:
            'This does the same sum in smaller steps, giving each part a name. It is longer, but anyone reading it can see what the 5 is for, and changing the delivery charge later means changing one clearly named line.',
          complexity: { time: 'One multiplication and one addition.', space: 'Three variables.' },
        },
      ],
    },
    {
      id: 'variables-and-values-greeting',
      title: 'A birthday greeting',
      level: 'beginner',
      kind: 'program',
      prompt: [
        'A name and an age are already set for you, in the variables `name` and `age`.',
        'Print one line that greets the person and says how old they will be next year, in exactly this form: `Hello, Asha! Next year you will be 16.`',
      ],
      given: ['name', 'age'],
      examples: [
        { input: "name is 'Asha', age is 15", output: 'Hello, Asha! Next year you will be 16.' },
        { input: "name is 'Sam', age is 9", output: 'Hello, Sam! Next year you will be 10.' },
      ],
      constraints: [
        '`name` is a string and `age` is a whole number.',
        'Match the punctuation and the spaces exactly.',
      ],
      starter: {
        javascript: `// name and age are already set for you.
const nextAge = age

console.log('Hello, ' + name)
`,
      },
      tests: [
        { given: { name: 'Asha', age: 15 }, prints: ['Hello, Asha! Next year you will be 16.'] },
        { given: { name: 'Sam', age: 9 }, prints: ['Hello, Sam! Next year you will be 10.'] },
        { given: { name: 'Li', age: 0 }, prints: ['Hello, Li! Next year you will be 1.'] },
      ],
      hints: [
        "Work out next year's age first and keep it in its own variable.",
        'The plus sign joins strings end to end. You can join more than two pieces in one line.',
        'Check the small things: the comma, the exclamation mark, the spaces and the full stop at the end.',
      ],
      solutions: [
        {
          title: 'Add first, then join',
          code: {
            javascript: `const nextAge = age + 1

console.log('Hello, ' + name + '! Next year you will be ' + nextAge + '.')
`,
          },
          explanation:
            "`age + 1` is worked out while `age` is still a number, so it really adds. Only then is the result joined into the sentence. Doing the sum inside the long line, as `'...be ' + age + 1`, would join the age and then join a 1, turning 15 into 151.",
          complexity: { time: 'One addition and a few joins.', space: 'One extra variable.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'basket-total',
    input: { price: 40, quantity: 2, newQuantity: 3 },
    intro:
      'The program from this lesson, running. Each box is a variable. Watch a value drop into a box when it is assigned, and notice which boxes do not change.',
  },

  experiment: {
    visualizer: 'basket-total',
    intro:
      'Change the price and the two quantities, then run the program again. The code on the right is rewritten with your numbers, so what you see is what really runs.',
    tasks: [
      'Set the quantity at first to 0. What is printed first?',
      'Make the two quantities the same. Does line 6 change anything you can see?',
      'Step to line 6 and stop there. What does `total` hold, and is it still right?',
      'Choose a price of 0. Why do both printed lines say 0?',
    ],
  },

  quiz: [
    {
      id: 'variables-and-values-quiz-add',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `let score = 10
score = score + 5
console.log(score)
`,
      },
      answer: ['15'],
      why: 'The right-hand side is worked out first, using what `score` holds at that moment: 10 + 5 is 15. Then 15 is assigned to `score`, replacing the 10.',
    },
    {
      id: 'variables-and-values-quiz-equals',
      type: 'choice',
      question: 'What does the equals sign do in the line `total = 40`?',
      options: [
        {
          text: 'It puts the value 40 into the variable `total`.',
          correct: true,
          why: 'In code, a single equals sign assigns: the value on the right goes into the variable on the left.',
        },
        {
          text: 'It asks whether `total` is 40.',
          why: 'A single equals sign never asks a question. It always puts a value into a variable.',
        },
        {
          text: 'It declares a new variable named `total`.',
          why: 'Declaring needs `let` or `const`. Without one of them, the variable must already exist.',
        },
        { text: 'It prints 40.', why: 'Nothing is printed unless the program uses `console.log`.' },
      ],
    },
    {
      id: 'variables-and-values-quiz-const',
      type: 'blank',
      question: 'Fill in the blank so that `price` is declared in a way that can never be assigned again.',
      code: {
        javascript: `___ price = 40
console.log(price)
`,
      },
      answers: ['const'],
      prints: ['40'],
      why: 'A variable declared with `const` is sealed: it keeps its first value for the whole program. `let` would allow the value to be replaced later.',
    },
    {
      id: 'variables-and-values-quiz-capital',
      type: 'bug',
      question: 'This program should print `Hello, Asha` but stops with an error instead. Which line is wrong?',
      code: {
        javascript: `const name = 'Asha'
const greeting = 'Hello, ' + Name
console.log(greeting)
`,
      },
      line: 2,
      fixed: {
        javascript: `const name = 'Asha'
const greeting = 'Hello, ' + name
console.log(greeting)
`,
      },
      fixedPrints: ['Hello, Asha'],
      why: 'Capital letters matter in names. `Name` and `name` are two different variables, and only `name` was ever declared, so the program cannot find `Name`.',
    },
    {
      id: 'variables-and-values-quiz-copy',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `let first = 5
let second = first
first = 8

console.log(second)
console.log(first)
`,
      },
      answer: ['5', '8'],
      why: 'Assigning `first` to `second` copies the value 5. The two variables are not linked afterwards, so changing `first` to 8 leaves `second` holding 5.',
    },
  ],

  takeaways: [
    'A variable is a name that holds a value. Think of a labelled box.',
    '`let` declares a variable whose value can change. `const` declares one whose value cannot.',
    'The equals sign assigns: it puts the value on the right into the variable on the left.',
    'A string is text in quotation marks. The plus sign adds numbers and joins strings.',
    'Assigning one variable to another copies the value. The two are not linked afterwards.',
  ],

  related: [
    { lesson: 'conditions', why: 'Using what a variable holds to decide what the program does next.' },
    {
      lesson: 'what-is-an-algorithm',
      why: 'Where “remember the largest so far” first appeared, before it had a name.',
    },
    { module: 'arrays', why: 'Keeping many values under a single name.' },
  ],
}
