// A prefix tree (a trie), from the lessons on tries: insert a word one letter
// at a time, making a node only for letters not there yet; search for a whole
// word (its last node must be marked as the end of a word) or for a
// beginning (the path only has to exist); remove a word, then throw away the
// nodes no other word needs.
import { lineFinder } from '../codeLines'
import { randomInteger } from '../inputs'
import { createRecorder } from '../trace'

const COMMANDS = {
  name: 'commands',
  label: 'The commands, in order',
  kind: 'commands',
  commands: [{ name: 'insert', takes: ['word'] }, { name: 'search', takes: ['word'] }, { name: 'prefix', takes: ['word'] }, { name: 'remove', takes: ['word'] }],
  min: 0,
  max: 0,
  wordLength: 5,
  minItems: 1,
  maxItems: 6,
  hint: 'From 1 to 6 commands separated by commas: insert, search, prefix or remove, each with a word of 1 to 5 lower-case letters.',
}

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

const FUNCTIONS = {
  insert: `function insert(word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      node.children[char] = makeNode()
    }
    node = node.children[char]
  }
  node.end = true
}
`,
  search: `function search(word) {
  const node = walk(word)
  return node !== null && node.end
}
`,
  prefix: `function prefix(start) {
  return walk(start) !== null
}
`,
  remove: `function remove(word) {
  const path = [root]
  for (const char of word) {
    const next = path[path.length - 1].children[char]
    if (next === undefined) {
      return
    }
    path.push(next)
  }
  path[word.length].end = false
  for (let i = word.length; i > 0; i--) {
    const node = path[i]
    if (node.end || Object.keys(node.children).length > 0) {
      return
    }
    delete path[i - 1].children[word[i - 1]]
  }
}
`,
}

const WALK = `function walk(word) {
  let node = root
  for (const char of word) {
    if (node.children[char] === undefined) {
      return null
    }
    node = node.children[char]
  }
  return node
}
`

const LINE_OF = ({ command, args }) => (command === 'insert' || command === 'remove' ? `${command}('${args[0]}')` : `console.log(${command}('${args[0]}'))`)

function trace({ commands }) {
  const used = ['insert', 'search', 'prefix', 'remove'].filter((name) => commands.some((entry) => entry.command === name))
  const needsWalk = used.includes('search') || used.includes('prefix')
  const code = `function makeNode() {
  return { children: {}, end: false }
}

const root = makeNode()
${commands.map(LINE_OF).join('\n')}

${used.map((name) => FUNCTIONS[name]).join('\n')}${needsWalk ? `\n${WALK}` : ''}`
  const at = lineFinder(code)
  const recorder = createRecorder({ code })
  const first = at(LINE_OF(commands[0]))
  const root = { children: {}, end: false }
  const ids = new Map([[root, 'root']])
  const parents = new Map([[root, null]])
  const chars = new Map([[root, '']])
  let made = 0
  const printed = []
  const nodesOf = () => {
    const found = []
    const walk = (node) => {
      found.push({ id: ids.get(node), parent: parents.get(node) ? ids.get(parents.get(node)) : null, char: chars.get(node), end: node.end })
      for (const key of Object.keys(node.children)) walk(node.children[key])
    }
    walk(root)
    return found
  }
  const step = (line, operation, note, word = '', extra = {}) => {
    const { pointers = {}, ...states } = extra
    recorder.step({
      line,
      operation,
      note,
      trie: { name: 'the prefix tree', nodes: nodesOf(), word, pointers: Object.fromEntries(Object.entries(pointers).map(([name, node]) => [name, ids.get(node)])), ...Object.fromEntries(Object.entries(states).map(([state, list]) => [state, list.map((node) => ids.get(node))])) },
      printed: [...printed],
    })
  }
  const remember = (node, parent, char) => {
    made += 1
    ids.set(node, `n${made}`)
    parents.set(node, parent)
    chars.set(node, char)
  }

  step(at('const root = makeNode()'), 'declare', 'An empty node at the top, with no letter. Every word will start from it.')
  commands.forEach((entry, position) => {
    const word = entry.args[0]
    const line = first + position
    if (entry.command === 'insert') {
      let node = root
      const path = []
      for (const char of word) {
        if (node.children[char] === undefined) {
          const fresh = { children: {}, end: false }
          node.children[char] = fresh
          remember(fresh, node, char)
          node = fresh
          path.push(node)
          step(at('node.children[char] = makeNode()'), 'new node', `insert ${word}: there is no ${char} under this node yet, so make one.`, word, { changed: [node], compared: path.slice(0, -1), pointers: { node } })
        } else {
          node = node.children[char]
          path.push(node)
          step(at('node = node.children[char]', at('function insert(word)')), 'follow', `insert ${word}: there is already a ${char} here, shared with another word. Follow it.`, word, { active: [node], compared: path.slice(0, -1), pointers: { node } })
        }
      }
      const already = node.end
      node.end = true
      step(at('node.end = true'), 'mark end', already ? `${word} was already stored: its last letter is already marked as the end of a word.` : `Mark the last letter, ${word.at(-1)}, as the end of a word: ${word} is stored.`, word, { found: [node], compared: path.slice(0, -1) })
      return
    }
    if (entry.command === 'search' || entry.command === 'prefix') {
      let node = root
      const path = []
      let missing = null
      for (const char of word) {
        if (node.children[char] === undefined) {
          missing = char
          break
        }
        node = node.children[char]
        path.push(node)
        step(at('node = node.children[char]', at('function walk(word)')), 'follow', `${entry.command} ${word}: follow ${char}.`, word, { active: [node], compared: path.slice(0, -1), pointers: { node } })
      }
      let answer
      if (missing !== null) {
        answer = false
        step(at('return null', at('function walk(word)')), 'missing', `${entry.command} ${word}: there is no ${missing} under ${path.length ? `the ${word.slice(0, path.length)} path` : 'the top'}. No stored word starts with ${word.slice(0, path.length + 1)}.`, word, { compared: path })
      } else if (entry.command === 'search') {
        answer = node.end
        step(at('return node !== null && node.end'), 'check end', answer ? `The path for ${word} exists, and its last letter is marked as the end of a word: ${word} is stored.` : `The path for ${word} exists, but its last letter is not marked as the end of a word. It is only the beginning of a longer word, so search says false.`, word, answer ? { found: [node], compared: path.slice(0, -1) } : { removed: [node], compared: path.slice(0, -1) })
      } else {
        answer = true
        step(at('return walk(start) !== null'), 'found', `The path for ${word} exists, so at least one stored word starts with ${word}. A beginning does not need an end mark.`, word, { found: path })
      }
      printed.push(String(answer))
      step(line, 'print', `Print ${answer}.`, word)
      return
    }
    // remove
    const path = [root]
    let complete = true
    for (const char of word) {
      const next = path.at(-1).children[char]
      if (next === undefined) {
        complete = false
        step(at('return', at('if (next === undefined)')), 'missing', `remove ${word}: there is no ${char} on the path, so ${word} is not stored. Nothing changes.`, word, { compared: path.slice(1) })
        break
      }
      path.push(next)
      step(at('path.push(next)'), 'follow', `remove ${word}: follow ${char}.`, word, { active: [next], compared: path.slice(1, -1) })
    }
    if (!complete) return
    const last = path[word.length]
    const was = last.end
    last.end = false
    step(at('path[word.length].end = false'), 'unmark', was ? `Take away the end mark on ${word.at(-1)}: ${word} is no longer a stored word.` : `${word} was only a beginning, not a stored word, so there is no end mark to take away.`, word, { changed: [last] })
    for (let i = word.length; i > 0; i--) {
      const node = path[i]
      if (node.end || Object.keys(node.children).length > 0) {
        step(at('return', at('if (node.end ||')), 'keep', `${word.slice(0, i)} is still needed: ${node.end ? 'it is the end of another word' : 'a longer word goes on through it'}. Stop here.`, word, { found: [node] })
        break
      }
      step(at('delete path[i - 1].children[word[i - 1]]'), 'prune', `Nothing goes through ${word.slice(0, i)} any more: delete its node.`, word, { removed: [node] })
      delete path[i - 1].children[word[i - 1]]
    }
  })

  const stored = nodesOf()
    .filter((node) => node.end)
    .map((node) => {
      let text = ''
      for (let at_ = node; at_ && at_.parent !== null; at_ = nodesOf().find((candidate) => candidate.id === at_.parent)) text = at_.char + text
      return text
    })
    .sort()
  const letters = nodesOf().length - 1
  return recorder.finish(
    { answer: [...printed, ...stored], text: `${printed.length ? `Printed ${printed.join(', ')}. ` : ''}${stored.length ? `Words stored: ${stored.join(', ')}, in ${plural(letters, 'letter node')}.` : 'No words are stored.'}` },
    { counted: `${plural(letters, 'letter node')} at the end; each command looked at one node per letter of its word.` },
  )
}

const insert = (word) => ({ command: 'insert', args: [word] })
const search = (word) => ({ command: 'search', args: [word] })
const prefix = (word) => ({ command: 'prefix', args: [word] })
const remove = (word) => ({ command: 'remove', args: [word] })
const WORDS = ['car', 'cat', 'card', 'care', 'cart', 'dog', 'do', 'dot', 'a', 'an', 'ant']

export default {
  id: 'trie-ops',
  title: 'A prefix tree: words that share their beginnings',
  views: ['trie'],
  inputs: [COMMANDS],
  presets: [
    { label: 'The example', input: { commands: [insert('car'), insert('cat'), insert('card'), search('car'), search('ca'), prefix('ca')] } },
    { label: 'Search an empty tree', input: { commands: [search('cat')] } },
    { label: 'A word inside a word', input: { commands: [insert('card'), search('car'), insert('car'), search('car')] } },
    { label: 'Removing', input: { commands: [insert('car'), insert('card'), remove('card'), search('card'), search('car')] } },
    { label: 'Removing a shared word', input: { commands: [insert('cat'), insert('car'), remove('car'), prefix('ca')] } },
  ],
  random: () => ({
    commands: Array.from({ length: randomInteger(2, 6) }, () => {
      const word = WORDS[randomInteger(0, WORDS.length - 1)]
      return [insert, insert, search, prefix, remove][randomInteger(0, 4)](word)
    }),
  }),
  complexity: {
    time: 'Each command looks at one node for each letter of its word: O(m) for a word of m letters, however many words are stored.',
    space: 'One node for each letter that no stored word shares, so words with shared beginnings take less room.',
  },
  trace,
}
