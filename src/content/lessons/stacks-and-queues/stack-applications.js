// Lesson 2 of "Stacks and queues". The format is described in src/content/schema.js and
// the writing rules in CONTENT_GUIDE.md.
export default {
  id: 'stack-applications',
  module: 'stacks-and-queues',
  title: 'What stacks are for: brackets and undo',
  summary:
    'Stacks check that brackets pair up, give editors their undo and redo, and sit behind the back button, because each of these jobs deals with the most recent thing first.',

  terms: [
    {
      term: 'balanced brackets',
      meaning: 'Brackets that pair up properly: every opening bracket is closed by a closing bracket of the same kind, and each pair closes before the pair around it does.',
    },
    {
      term: 'undo stack',
      meaning: 'The stack an editor keeps of the changes you have made, newest on top, so that undo reverses the most recent change first.',
    },
  ],

  intro: [
    'You can now push, pop and peek. This lesson is about what that is good for. Three things you use every day have a stack underneath: the check that every bracket in your code is closed, undo and redo in an editor, and the back button in a browser.',
    'They look different, but they share one shape. Things are started in one order and must be finished in the opposite order, the newest unfinished thing first. Whenever a problem has that shape, a stack is the tool, and push and pop do most of the work.',
  ],

  why: [
    'Code is full of brackets inside brackets: `(` and `)`, `[` and `]`, `{` and `}`. One missing or misplaced bracket stops a program from running, and a long file can hold thousands of them. Editors check them for you as you type. To do that, they must remember which brackets are still open, and in which order, because the one opened most recently must be closed first.',
    'Counting is not enough. `([)]` has one opening and one closing bracket of each kind, yet the `)` arrives while the `[` opened after it is still open. The same need to remember an order comes up whenever you can go back: undoing your typing, or returning to the last page you saw. A stack remembers the order for you.',
  ],

  analogy: [
    'Back to the pile of plates. This time every plate has a shape painted on it: round, square or curly. Whenever you meet an opening bracket, you put a plate of its shape on top of the pile. Whenever you meet a closing bracket, you take the top plate off and check that its shape matches.',
    'Three things can go wrong. The top plate has the wrong shape. You reach for a plate and the pile is empty. Or you get to the end with plates still on the pile. If none of those happens, every bracket found its partner.',
    'Undo works the same way. Each change you make is a plate put on the pile, and undo lifts off the top one and reverses it, so the newest change is always undone first.',
  ],

  beginner: [
    'A piece of text has **balanced brackets** when its brackets pair up properly: each opening bracket is closed by a closing bracket of the same kind, and pairs close in the opposite order to the one they opened in. `([]{})` is balanced. `([)]` is not.',
    'The check with a stack is short:',
    {
      type: 'list',
      ordered: true,
      items: [
        'Read the characters one at a time, from the left.',
        'Push each opening bracket. It is now waiting for its partner.',
        'For each closing bracket, pop the top of the stack: the most recent bracket still waiting. If it is not the partner, stop: not balanced.',
        'At the end, the stack must be empty. Anything left was never closed.',
      ],
    },
    {
      type: 'table',
      caption: 'Checking ([]{}) one character at a time',
      head: ['Character', 'What happens', 'Stack afterwards'],
      rows: [
        ['`(`', 'push', '`(`'],
        ['`[`', 'push', '`( [`'],
        ['`]`', 'pop `[`: a pair', '`(`'],
        ['`{`', 'push', '`( {`'],
        ['`}`', 'pop `{`: a pair', '`(`'],
        ['`)`', 'pop `(`: a pair', 'empty'],
      ],
    },
    'The stack is empty at the end, so every bracket found its partner: balanced. There are exactly three ways the check can fail, and the stack catches each one:',
    {
      type: 'list',
      items: [
        'A wrong partner, as in `([)]`: the `)` pops `[`, which is not its partner.',
        'A closing bracket with nothing open, as in `())(`: the second `)` finds the stack empty. That is a stack underflow, and here it means “not balanced”.',
        'Openers left over, as in `(()`: every closing bracket matched, but one `(` is still on the stack at the end.',
      ],
    },
    {
      type: 'code',
      code: {
        javascript: `function partner(close) {
  if (close === ')') {
    return '('
  }
  if (close === ']') {
    return '['
  }
  return '{'
}

function isBalanced(text) {
  const stack = []
  for (const char of text) {
    if (char === '(' || char === '[' || char === '{') {
      stack.push(char)
    } else {
      if (stack.length === 0) {
        return false
      }
      const open = stack.pop()
      if (open !== partner(char)) {
        return false
      }
    }
  }
  return stack.length === 0
}

console.log(isBalanced('([]{})'))
console.log(isBalanced('([)]'))
console.log(isBalanced('(()'))
`,
      },
      caption: 'Prints true, then false, then false.',
    },
    'Each fault is caught in its own place: an empty stack when a closing bracket arrives, a popped bracket that is not its partner, and a stack that is not empty at the end, which makes the last line give back false.',
    'Now undo. An editor keeps an **undo stack**: every time you change the text, it pushes the text as it was before the change. Undo pops the most recent one and puts it back. Because a stack is LIFO, the newest change is undone first.',
    'Redo needs a second stack. When you undo, the text you are leaving is pushed onto a redo stack, and redo pops it back. A brand new change empties the redo stack, because the changes you undid no longer follow on from what is on the screen.',
    'A browser’s back button works the same way: each page you leave is pushed, back pops the most recent one, and forward is a second stack, like redo.',
    {
      type: 'callout',
      kind: 'analogy',
      title: 'Two piles of plates',
      text: 'Undo lifts the newest plate off the pile. Redo is a second pile beside it, where the plates you lifted off wait in case you want them back. A new change clears that second pile away.',
    },
  ],

  technical: [
    'The bracket check reads each character once and does at most one push or pop for it, so its time grows in step with the length n. The stack only holds openers still waiting: at worst, all n. An empty string is balanced, since nothing is left unmatched, and a string of odd length never is, because brackets come in pairs.',
    'With only one kind of bracket, a counter is enough: add 1 for `(`, take 1 for `)`, fail if the count ever drops below 0, and require 0 at the end. The count is how tall the stack would be. With several kinds, a count cannot tell `([)]` from `([])`, because it forgets which kind each waiting bracket was. The stack remembers the kinds and their order.',
    'In JavaScript, `stack.pop()` on an empty stack gives `undefined`, which never equals an opening bracket. So the demonstration’s code catches a closer with nothing open in the same comparison as a wrong partner. It works, but checking the length first, as the code above does, says what you mean.',
    'A real code editor also skips everything that is not a bracket, including brackets inside quotes and comments, and says where the problem is. Pushing each opener’s position along with it makes that easy.',
    'An editor must also decide what one change is. Saving the whole text before every key press costs a copy each time, so real editors usually save only what was added or removed and where, and group a burst of typing into one change. The rules of the two stacks stay the same:',
    {
      type: 'list',
      items: [
        'A new change: push the current text onto the undo stack, then empty the redo stack.',
        'Undo: if the undo stack is empty, do nothing. Otherwise push the current text onto the redo stack and pop the undo stack.',
        'Redo: if the redo stack is empty, do nothing. Otherwise push the current text onto the undo stack and pop the redo stack.',
      ],
    },
    'The call stack is the same idea once more: a call must finish before the call that made it can carry on, so calls finish in the opposite order to the one they started in.',
  ],

  figures: [
    {
      figure: 'bracket-stack',
      caption:
        'Checking ([]{}) with a stack. Each opening bracket is pushed, each closing bracket pops its partner, and the stack is empty at the end, so the brackets are balanced.',
    },
  ],

  walkthrough: {
    intro: 'Undo and redo with two stacks of whole texts. The text is printed between square brackets so that an empty text can be seen.',
    code: {
      javascript: `let text = ''
const undoStack = []
let redoStack = []

function write(words) {
  undoStack.push(text)
  redoStack = []
  text = text + words
}

function undo() {
  if (undoStack.length === 0) {
    return
  }
  redoStack.push(text)
  text = undoStack.pop()
}

function redo() {
  if (redoStack.length === 0) {
    return
  }
  undoStack.push(text)
  text = redoStack.pop()
}

write('Hi')
write(' there')
console.log('[' + text + ']')
undo()
console.log('[' + text + ']')
redo()
console.log('[' + text + ']')
undo()
undo()
undo()
console.log('[' + text + ']')
`,
    },
    steps: [
      { lines: [1, 3], text: 'An empty text and two empty stacks. The redo stack uses let because a new change replaces it.' },
      { lines: [27], text: 'Write Hi: the first change.' },
      { lines: [5, 8], text: 'write pushes the text as it was, the empty string, onto the undo stack, empties the redo stack, and adds Hi to the text.' },
      { lines: [28], text: 'Write “ there” the same way. The undo stack holds the empty string and Hi, Hi on top.' },
      { lines: [29], text: 'Print the text: [Hi there].' },
      { lines: [30], text: 'Press undo for the first time.' },
      { lines: [11, 12], text: 'The undo stack is not empty, so line 13 is skipped.' },
      { lines: [15, 16], text: 'Push the current text onto the redo stack, then pop the undo stack: Hi, the text from before the last change.' },
      { lines: [31], text: 'Print the text again: [Hi].' },
      { lines: [32], text: 'Press redo to bring it back.' },
      { lines: [19, 24], text: 'The redo stack is not empty, so line 21 is skipped. Push Hi back onto the undo stack, and pop Hi there off the redo stack.' },
      { lines: [33], text: 'Print [Hi there] again.' },
      { lines: [34, 35], text: 'Two undos take the text back to Hi, then to the empty string. The undo stack is now empty.' },
      { lines: [36], text: 'A third undo, with nothing left to undo.' },
      { lines: [12, 13], text: 'The undo stack is empty, so undo returns at once: the underflow is safely ignored.' },
      { lines: [37], text: 'Print [], the empty text.' },
    ],
    output: ['[Hi there]', '[Hi]', '[Hi there]', '[]'],
  },

  complexity: {
    time: {
      summary: 'The bracket check looks once at each of the n characters, with at most one push or pop for each.',
      best: 'The text starts with a closing bracket: the first pop finds nothing open, and the answer is false at once.',
      average: 'A balanced text, or one that fails near its end, is read all the way through, so the work grows in step with n.',
      worst: 'A balanced text: every character is read, and every one is pushed or popped.',
      growth: { best: 'constant', average: 'linear', worst: 'linear' },
      why: [
        'Each character is looked at once.',
        'An opening bracket is one push; a closing bracket is one pop and one comparison. That is a fixed amount of work for each.',
        'The check can stop early at the first fault, but a balanced text never stops early.',
      ],
    },
    space: {
      summary: 'The stack holds the opening brackets still waiting: at worst, all n characters.',
      growth: 'linear',
      why: [
        'A text of n opening brackets pushes every one of them and pops none.',
        'Even a balanced text can have half its characters waiting at once, as in ((( ))), which still grows in step with n.',
      ],
    },
  },

  prosCons: {
    pros: [
      'One pass checks every kind of bracket, nested to any depth.',
      'It catches all three faults: a wrong partner, a closing bracket with nothing open, and openers left over.',
      'Undo and redo need only two stacks and a few lines, and each press is one push and one pop.',
      'The same pattern, the newest unfinished thing first, solves many problems that look different.',
    ],
    cons: [
      'The stack can grow as long as the text when brackets are nested deeply.',
      'On its own, the check says that something is wrong but not where; you have to keep positions too.',
      'Saving the whole text for every change makes undo use a lot of memory on long documents.',
    ],
  },

  mistakes: [
    {
      title: 'Counting instead of matching',
      text: 'Comparing the number of opening and closing brackets misses brackets in the wrong order, such as `)(`, and of the wrong kind, such as `([)]`. A stack checks the order and the kind.',
      wrong: {
        javascript: `function isBalanced(text) {
  let open = 0
  for (const char of text) {
    if (char === '(' || char === '[') {
      open = open + 1
    } else {
      open = open - 1
    }
  }
  return open === 0
}

console.log(isBalanced('([)]'))
`,
      },
      right: {
        javascript: `function isBalanced(text) {
  const stack = []
  for (const char of text) {
    if (char === '(' || char === '[') {
      stack.push(char)
    } else {
      const open = stack.pop()
      if ((char === ')' && open !== '(') || (char === ']' && open !== '[')) {
        return false
      }
    }
  }
  return stack.length === 0
}

console.log(isBalanced('([)]'))
`,
      },
    },
    {
      title: 'Forgetting the openers left over',
      text: 'Returning true as soon as the loop finishes, without looking at the stack, says that `(()` is balanced. Every closing bracket matched, but an opener is still waiting. The stack must be empty at the end.',
    },
    {
      title: 'Keeping redo after a new change',
      text: 'After you undo and then type something new, the changes you undid no longer fit. If redo can still bring them back, it puts back text from a different version. Empty the redo stack whenever a new change is made.',
    },
  ],

  applications: [
    {
      title: 'Code editors',
      text: 'Editors highlight the partner of the bracket next to the cursor and warn about brackets that are never closed. JavaScript itself refuses to run code whose brackets do not pair up.',
    },
    {
      title: 'Undo and redo',
      text: 'Text editors, drawing programs and spreadsheets keep what you did on an undo stack, newest on top, so that undo reverses your latest change first, with redo to bring it back.',
    },
    {
      title: 'Back and forward in a browser',
      text: 'The back and forward buttons behave like two stacks: back returns to the page you left most recently, and forward goes the other way, as redo does.',
    },
  ],

  interview: [
    {
      id: 'stack-applications-brackets',
      level: 'intermediate',
      type: 'coding',
      question: 'Write a function that says whether a string made of the characters ( ) [ ] { } has balanced brackets. Write it as `isBalanced(text)`, returning true or false.',
      expects:
        'A stack of opening brackets. Push each opener; for each closer, fail if the stack is empty or the popped bracket is not its partner; at the end, require an empty stack. O(n) time, O(n) space, and all three faults handled.',
      approach: 'Ask which bracket a closing bracket must match. It is the most recent one still open, which is what a stack keeps on top.',
      steps: [
        'Make an empty stack.',
        'For each character: push it if it opens a bracket.',
        'If it closes one, fail when the stack is empty or when the popped bracket is not its partner.',
        'After the loop, the brackets are balanced only if the stack is empty.',
      ],
      code: {
        javascript: `function partner(close) {
  if (close === ')') {
    return '('
  }
  if (close === ']') {
    return '['
  }
  return '{'
}

function isBalanced(text) {
  const stack = []
  for (const char of text) {
    if (char === '(' || char === '[' || char === '{') {
      stack.push(char)
    } else if (stack.length === 0 || stack.pop() !== partner(char)) {
      return false
    }
  }
  return stack.length === 0
}

console.log(isBalanced('{[()]}'))
console.log(isBalanced('())('))
`,
      },
      why: 'The bracket a closer must match is always the most recent one still open, so a stack of openers has the right one on top every time.',
      complexity: { time: 'O(n): one push or pop per character.', space: 'O(n): at worst every character is an opener.' },
      alternatives: ['With only round brackets, a counter that never goes below 0 and ends at 0 is enough.'],
      hints: ['Which opening bracket does a closing bracket have to match?', 'What if the stack is empty?'],
      run: {
        kind: 'function',
        functionName: 'isBalanced',
        starter: {
          javascript: `function isBalanced(text) {
  // Return true if every bracket is closed by its own partner, in the right order.
  return text.length % 2 === 0
}
`,
        },
        tests: [
          { args: ['{[()]}'], returns: true },
          { args: [''], returns: true },
          { args: ['([)]'], returns: false },
          { args: ['(()'], returns: false },
          { args: ['())('], returns: false },
          { args: [']'], returns: false },
        ],
      },
      followUps: ['How would you report the position of the first problem?'],
    },
    {
      id: 'stack-applications-undo',
      level: 'intermediate',
      type: 'scenario',
      question: 'How would you build undo and redo for a text editor?',
      expects:
        'Two stacks. A change pushes the old state onto the undo stack and clears the redo stack; undo moves the current state to redo and pops undo; redo does the reverse. Both ignore an empty stack.',
      approach: 'Start with undo alone: which change should come back first? Then ask where an undone change goes, so that redo can find it.',
      steps: [
        'Keep an undo stack and a redo stack, both empty at the start.',
        'On every change, push the state before it onto the undo stack and empty the redo stack.',
        'On undo, if the undo stack is not empty, push the current state onto the redo stack and pop the undo stack into the editor.',
        'On redo, if the redo stack is not empty, push the current state onto the undo stack and pop the redo stack into the editor.',
      ],
      why: 'Changes are undone newest first, which is LIFO. Moving each undone state onto a second stack keeps it in the right order to be redone, newest undo first.',
      complexity: { time: 'O(1) stack work for each change, undo and redo: a push and a pop, plus the time to copy the text when whole copies are stored.', space: 'O(n) entries for n changes, each as big as the text when whole copies are stored.' },
      alternatives: ['Store each change as what was added or removed and where, instead of copying the whole text.'],
      hints: ['Which change should undo reverse first?', 'Where does a change go once it has been undone?'],
      followUps: ['Why must a new change empty the redo stack?'],
    },
    {
      id: 'stack-applications-leftover',
      level: 'beginner',
      type: 'debugging',
      question: 'This bracket check says that `(()` is balanced. Find the bug and fix it.',
      snippet: {
        javascript: `function isBalanced(text) {
  const stack = []
  for (const char of text) {
    if (char === '(') {
      stack.push(char)
    } else if (stack.length === 0) {
      return false
    } else {
      stack.pop()
    }
  }
  return true
}

console.log(isBalanced('(()'))
`,
      },
      expects: 'The last line returns true without looking at the stack, so openers left over are missed. It must return stack.length === 0. The program then prints false.',
      approach: 'Run it by hand on (() and look at the stack when the loop ends.',
      steps: [
        'Push (, push (, then ) pops one of them.',
        'The loop ends with one ( still on the stack.',
        'The function returns true anyway, because the last line never looks at the stack.',
        'Return stack.length === 0 instead.',
      ],
      code: {
        javascript: `function isBalanced(text) {
  const stack = []
  for (const char of text) {
    if (char === '(') {
      stack.push(char)
    } else if (stack.length === 0) {
      return false
    } else {
      stack.pop()
    }
  }
  return stack.length === 0
}

console.log(isBalanced('(()'))
`,
      },
      why: 'Inside the loop, the code catches a closing bracket with nothing open. Only the end of the text can show an opener that was never closed, so that check belongs after the loop.',
      complexity: { time: 'O(n): one push or pop for each character.', space: 'O(n): at worst every character is an opener.' },
      alternatives: ['With only round brackets, a counter is enough: add 1 for `(`, take 1 away for `)`, return false if it drops below 0, and return whether it is 0 at the end.'],
      hints: ['What is on the stack when the loop ends?', 'Which of the three faults is never checked?'],
      followUps: ['Which input would make it return false straight away?'],
    },
  ],

  exercises: [
    {
      id: 'stack-applications-balanced',
      title: 'Balanced brackets',
      level: 'intermediate',
      kind: 'function',
      functionName: 'isBalanced',
      prompt: [
        'Write a function `isBalanced(text)` that returns true when the brackets in `text` are balanced and false when they are not. `text` holds only the characters ( ) [ ] { }.',
        'The starter counts brackets, which is not enough. Replace the count with a stack.',
      ],
      examples: [
        { input: "isBalanced('([]{})')", output: 'true' },
        { input: "isBalanced('([)]')", output: 'false', note: 'One of each kind, but the ) arrives while [ is still open.' },
      ],
      constraints: ['text holds up to 100 characters, each one of ( ) [ ] { }.', 'An empty text is balanced.'],
      starter: {
        javascript: `function isBalanced(text) {
  let open = 0
  for (const char of text) {
    if (char === '(' || char === '[' || char === '{') {
      open = open + 1
    } else {
      open = open - 1
    }
  }
  return open === 0
}
`,
      },
      tests: [
        { args: ['([]{})'], returns: true },
        { args: [''], returns: true },
        { args: ['([)]'], returns: false },
        { args: ['(()'], returns: false },
        { args: ['())('], returns: false },
        { args: [']'], returns: false },
      ],
      hints: [
        'Push every opening bracket onto a stack.',
        'For a closing bracket, the top of the stack must be its partner. What if the stack is empty?',
        'At the end, return stack.length === 0.',
      ],
      solutions: [
        {
          title: 'Push the openers',
          code: {
            javascript: `function partner(close) {
  if (close === ')') {
    return '('
  }
  if (close === ']') {
    return '['
  }
  return '{'
}

function isBalanced(text) {
  const stack = []
  for (const char of text) {
    if (char === '(' || char === '[' || char === '{') {
      stack.push(char)
    } else if (stack.length === 0 || stack.pop() !== partner(char)) {
      return false
    }
  }
  return stack.length === 0
}
`,
          },
          explanation:
            'Each opener waits on the stack. A closer fails when nothing is open or when the popped opener is the wrong kind. After the loop, anything still on the stack was never closed.',
          complexity: { time: 'O(n): one push or pop per character.', space: 'O(n) for the stack.' },
        },
        {
          title: 'Push the closer you expect',
          code: {
            javascript: `function isBalanced(text) {
  const stack = []
  for (const char of text) {
    if (char === '(') {
      stack.push(')')
    } else if (char === '[') {
      stack.push(']')
    } else if (char === '{') {
      stack.push('}')
    } else if (stack.pop() !== char) {
      return false
    }
  }
  return stack.length === 0
}
`,
          },
          explanation:
            'For each opener, push the closing bracket that must come for it. Then a closer is right only if it equals the popped value. When the stack is empty, pop gives back undefined, which never equals a bracket, so that case fails too.',
          complexity: { time: 'O(n).', space: 'O(n).' },
        },
      ],
    },
    {
      id: 'stack-applications-browser',
      title: 'Back and forward',
      level: 'intermediate',
      kind: 'function',
      functionName: 'currentPage',
      prompt: [
        'A browser starts on the page `\'home\'`. Write a function `currentPage(actions)` that returns the page it ends on. Each action is `\'back\'`, `\'forward\'`, or the name of a page to visit.',
        'A visit pushes the current page onto a back stack and empties the forward stack. Back pops the back stack and goes there, pushing the current page onto the forward stack. Forward does the opposite. With nowhere to go, back and forward do nothing.',
      ],
      examples: [
        { input: "currentPage(['news', 'sport', 'back'])", output: "'news'" },
        { input: "currentPage(['news', 'back', 'sport', 'forward'])", output: "'sport'", note: 'Visiting sport emptied the forward stack, so forward does nothing.' },
      ],
      constraints: ['actions holds up to 100 actions.', 'Page names are words other than back and forward.'],
      starter: {
        javascript: `function currentPage(actions) {
  let page = 'home'
  for (const action of actions) {
    page = action
  }
  return page
}
`,
      },
      tests: [
        { args: [['news', 'sport', 'back']], returns: 'news' },
        { args: [[]], returns: 'home' },
        { args: [['back', 'forward']], returns: 'home' },
        { args: [['news', 'back', 'forward']], returns: 'news' },
        { args: [['news', 'back', 'sport', 'forward']], returns: 'sport' },
        { args: [['news', 'news', 'back', 'back']], returns: 'home' },
      ],
      hints: [
        'Keep two stacks, back and forward, as well as the current page.',
        'Back: if the back stack is not empty, push the current page onto forward and pop back into the page.',
        'A visit pushes the current page onto back, empties forward, and moves to the new page.',
      ],
      solutions: [
        {
          title: 'Two stacks',
          code: {
            javascript: `function currentPage(actions) {
  let page = 'home'
  const back = []
  let forward = []
  for (const action of actions) {
    if (action === 'back') {
      if (back.length > 0) {
        forward.push(page)
        page = back.pop()
      }
    } else if (action === 'forward') {
      if (forward.length > 0) {
        back.push(page)
        page = forward.pop()
      }
    } else {
      back.push(page)
      forward = []
      page = action
    }
  }
  return page
}
`,
          },
          explanation:
            'This is undo and redo again, with pages instead of texts. Back and forward each move one page from one stack to the other, and a visit empties the forward stack.',
          complexity: { time: 'O(n): a fixed amount of work per action.', space: 'O(n): the stacks hold at most one page per action.' },
        },
        {
          title: 'One list and a position',
          code: {
            javascript: `function currentPage(actions) {
  const history = ['home']
  let at = 0
  for (const action of actions) {
    if (action === 'back') {
      if (at > 0) {
        at = at - 1
      }
    } else if (action === 'forward') {
      if (at < history.length - 1) {
        at = at + 1
      }
    } else {
      while (history.length > at + 1) {
        history.pop()
      }
      history.push(action)
      at = at + 1
    }
  }
  return history[at]
}
`,
          },
          explanation:
            'Keep every page in one list and remember the position of the current one. The pages before it are the back stack and the pages after it are the forward stack. A visit pops everything after the position, then adds the new page.',
          complexity: { time: 'O(n): each page is pushed once and popped at most once.', space: 'O(n) for the list.' },
        },
      ],
    },
  ],

  demo: {
    visualizer: 'bracket-matching',
    input: { text: '([]{})' },
    intro: 'The worked example, ([]{}), checked one character at a time. Watch each opening bracket wait on the stack and each closing bracket pop its partner, until the stack is empty.',
  },

  experiment: {
    visualizer: 'bracket-matching',
    intro: 'Type your own brackets and run the check. Before each run, predict the answer and the character where the check stops.',
    tasks: [
      'Type ([)]. Predict the character where the check stops, and why, then run it.',
      'Type (() and then ())(. Predict which of the three faults each one has, then check.',
      'Predict the tallest the stack gets for {[(())]}, then run it and count.',
      'Delete every character. Predict the answer for an empty text before you run it.',
    ],
  },

  quiz: [
    {
      id: 'stack-applications-quiz-which',
      type: 'choice',
      question: 'Which of these has balanced brackets?',
      options: [
        { text: '{[]()}', correct: true, why: 'Each closer pops its own partner: [ with ], ( with ), then { with }. The stack ends empty.' },
        { text: '([)]', why: 'The ) pops [, the most recent bracket still open, which is not its partner.' },
        { text: '(()', why: 'Every closer matched, but one ( is left on the stack at the end.' },
        { text: '())(', why: 'The second ) finds nothing open. Having two of each is not enough.' },
      ],
    },
    {
      id: 'stack-applications-quiz-fault',
      type: 'choice',
      question: 'When `())(` is checked with a stack, what goes wrong first?',
      options: [
        { text: 'The second ) finds the stack empty.', correct: true, why: 'The first ) popped the only (, so nothing is open when the second ) arrives.' },
        { text: 'The first ) pops the wrong partner.', why: 'The first ) pops (, which is its partner. That pair is fine.' },
        { text: 'A ( is left on the stack at the end.', why: 'The check never gets that far: it stops at the second ), before the last ( is read.' },
        { text: 'Nothing: it has two of each, so it is balanced.', why: 'Equal numbers are not enough. A closing bracket must come after the bracket it closes.' },
      ],
    },
    {
      id: 'stack-applications-quiz-undo',
      type: 'output',
      question: 'What does this program print?',
      code: {
        javascript: `const undoStack = []
let text = 'a'
undoStack.push(text)
text = 'ab'
undoStack.push(text)
text = 'abc'
text = undoStack.pop()
console.log(text)
text = undoStack.pop()
console.log(text)
console.log(undoStack.length)
`,
      },
      answer: ['ab', 'a', '0'],
      why: 'Before each change, the old text is pushed: a, then ab. The first undo pops ab, the newest; the second pops a. Nothing is left on the undo stack.',
    },
    {
      id: 'stack-applications-quiz-end',
      type: 'bug',
      question: 'This should print true, because `([])` is balanced, but it prints false. Which line is wrong?',
      code: {
        javascript: `function isBalanced(text) {
  const stack = []
  for (const char of text) {
    if (char === '(' || char === '[') {
      stack.push(char)
    } else {
      const open = stack.shift()
      if ((char === ')' && open !== '(') || (char === ']' && open !== '[')) {
        return false
      }
    }
  }
  return stack.length === 0
}

console.log(isBalanced('([])'))
`,
      },
      line: 7,
      fixed: {
        javascript: `function isBalanced(text) {
  const stack = []
  for (const char of text) {
    if (char === '(' || char === '[') {
      stack.push(char)
    } else {
      const open = stack.pop()
      if ((char === ')' && open !== '(') || (char === ']' && open !== '[')) {
        return false
      }
    }
  }
  return stack.length === 0
}

console.log(isBalanced('([])'))
`,
      },
      fixedPrints: ['true'],
      why: 'shift takes the bracket at the bottom of the stack, the oldest one still open, so ] is compared with (. A closer must match the newest opener, on top, which is what pop takes.',
    },
    {
      id: 'stack-applications-quiz-gap',
      type: 'blank',
      question: 'Fill in the gap so that openers left over make the answer false. The program should print true, then false.',
      code: {
        javascript: `function isBalanced(text) {
  const stack = []
  for (const char of text) {
    if (char === '(') {
      stack.push(char)
    } else if (stack.length === 0) {
      return false
    } else {
      stack.pop()
    }
  }
  return stack.length === ___
}

console.log(isBalanced('(())'))
console.log(isBalanced('(()'))
`,
      },
      answers: ['0'],
      prints: ['true', 'false'],
      why: 'Inside the loop, a closer with nothing open is already caught. An opener that is never closed can only be seen at the end, as a stack that still holds something, so the stack must be empty: length 0.',
    },
    {
      id: 'stack-applications-quiz-order',
      type: 'order',
      question: '`{()}` is checked with a stack. Put the steps in order.',
      steps: ['Push {: it waits for its partner.', 'Push ( on top of it.', 'The ) pops (: a pair.', 'The } pops {: a pair.', 'The stack is empty at the end: balanced.'],
      why: 'Openers are pushed in the order they appear, and each closer pops the newest one still waiting, so the inner pair closes before the outer one.',
    },
  ],

  takeaways: [
    'Use a stack whenever things must be finished in the opposite order to the one they were started in.',
    'To check brackets: push each opener, pop and compare for each closer, and require an empty stack at the end.',
    'Brackets fail in three ways: a wrong partner, a closing bracket with nothing open, and openers left over.',
    'An undo stack keeps changes newest on top. Redo is a second stack, emptied by any new change.',
    'The back button and the call stack follow the same pattern: the most recent thing first.',
  ],

  related: [
    { lesson: 'stacks', why: 'Push, pop and peek, which every one of these jobs is built from.' },
    { lesson: 'the-call-stack', why: 'The stack JavaScript keeps for its own calls, the same pattern again.' },
    { lesson: 'string-operations', why: 'Reading a string one character at a time, as the bracket check does.' },
    { lesson: 'queues', why: 'The other way of waiting your turn: first in, first out.' },
  ],
}
