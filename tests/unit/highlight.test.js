import { describe, expect, it } from 'vitest'
import { canHighlight, tokenizeJs, tokenizeLines } from '@/utils/highlight'

const join = (tokens) => tokens.map((token) => token.text).join('')
const typesOf = (source) =>
  tokenizeJs(source)
    .filter((token) => token.text.trim())
    .map((token) => [token.type, token.text])

// Real-looking programs, plus awkward and broken input.
const samples = [
  '',
  'const total = 0',
  `// Find the largest number in a list.
function findLargest(numbers) {
  let largest = numbers[0]

  for (const number of numbers) {
    if (number > largest) {
      largest = number
    }
  }

  return largest
}

console.log(\`Largest: \${findLargest([4, 9, 2])}\`) // Largest: 9
`,
  "const greeting = 'it\\'s' + \"a \\\"quote\\\"\"",
  'const half = total / 2 / count',
  'const pattern = /ab+c\\/[/\\]]+/gi.test(text)',
  '/* a block\n   comment */ let x = 0x1F + 1_000n + .5 + 1e-3',
  'const nested = `a ${`b ${c + `d`} e`} f ${ { key: 1 }.key }`',
  'const broken = "never closed\nconst next = 1',
  'const alsoBroken = `never closed ${ x',
  '/* never closed',
  'class Stack { #items = []; push(item) { this.#items.push(item) } }',
  'const arrow = async (a, b = 2, ...rest) => a?.b ?? (await rest[0])',
  'x = a /b/ c',
  '\t  \n\n  ',
  'obj.for.new.return = true',
  'const emoji = "🙂 ünïcödé"',
]

describe('tokenizeJs', () => {
  it.each(samples.map((sample) => [JSON.stringify(sample).slice(0, 50), sample]))(
    'gives back exactly the input text: %s',
    (label, sample) => {
      expect(join(tokenizeJs(sample))).toBe(sample)
    },
  )

  it('never produces an empty token', () => {
    for (const sample of samples) {
      for (const token of tokenizeJs(sample)) expect(token.text.length).toBeGreaterThan(0)
    }
  })

  it('classifies keywords, names and literals', () => {
    expect(typesOf('const done = true')).toEqual([
      ['keyword', 'const'],
      ['plain', 'done'],
      ['punctuation', '='],
      ['literal', 'true'],
    ])
    expect(typesOf('return null')).toEqual([
      ['keyword', 'return'],
      ['literal', 'null'],
    ])
  })

  it('marks a name followed by an opening bracket as a function', () => {
    expect(typesOf('sum(a)')[0]).toEqual(['function', 'sum'])
    expect(typesOf('sum (a)')[0]).toEqual(['function', 'sum'])
    expect(typesOf('sum = a')[0]).toEqual(['plain', 'sum'])
  })

  it('treats a word after a dot as a property, even if it spells a keyword', () => {
    expect(typesOf('list.delete')).toEqual([
      ['plain', 'list'],
      ['punctuation', '.'],
      ['plain', 'delete'],
    ])
    expect(typesOf('map?.new')).toContainEqual(['plain', 'new'])
  })

  it('still treats a keyword after a spread as a keyword', () => {
    expect(typesOf('[...new Set(a)]')).toContainEqual(['keyword', 'new'])
  })

  it('classifies single- and double-quoted strings, including escaped quotes', () => {
    expect(typesOf("'it\\'s'")).toEqual([['string', "'it\\'s'"]])
    expect(typesOf('"say \\"hi\\""')).toEqual([['string', '"say \\"hi\\""']])
  })

  it('ends an unclosed string at the end of its line', () => {
    const tokens = tokenizeJs('const a = "oops\nlet b = 1')

    expect(tokens).toContainEqual({ type: 'string', text: '"oops' })
    expect(tokens).toContainEqual({ type: 'keyword', text: 'let' })
  })

  it('classifies numbers in every notation', () => {
    for (const number of ['0', '42', '3.14', '.5', '1e10', '2.5e-3', '0xFF', '0b1010', '0o17', '1_000_000', '10n']) {
      expect(typesOf(number), number).toEqual([['number', number]])
    }
  })

  it('classifies line comments and block comments', () => {
    expect(typesOf('a // note\nb')).toEqual([
      ['plain', 'a'],
      ['comment', '// note'],
      ['plain', 'b'],
    ])
    expect(typesOf('/* one\n two */ a')).toEqual([
      ['comment', '/* one\n two */'],
      ['plain', 'a'],
    ])
  })

  it('does not see code inside a comment or a string', () => {
    expect(typesOf('// const x = 1')).toEqual([['comment', '// const x = 1']])
    expect(typesOf("'// not a comment'")).toEqual([['string', "'// not a comment'"]])
  })

  it('classifies a template literal as a string', () => {
    expect(typesOf('`plain text`')).toEqual([['string', '`plain text`']])
  })

  it('colours the code inside a template literal expression', () => {
    expect(typesOf('`Total: ${sum(1, 2)} items`')).toEqual([
      ['string', '`Total: '],
      ['punctuation', '${'],
      ['function', 'sum'],
      ['punctuation', '('],
      ['number', '1'],
      ['punctuation', ','],
      ['number', '2'],
      ['punctuation', ')'],
      ['punctuation', '}'],
      ['string', ' items`'],
    ])
  })

  it('handles braces and templates nested inside a template expression', () => {
    const tokens = typesOf('`a ${ { k: `b ${c}` }.k } d`')

    expect(tokens.at(0)).toEqual(['string', '`a '])
    expect(tokens.at(-1)).toEqual(['string', ' d`'])
    expect(tokens).toContainEqual(['plain', 'c'])
  })

  it('tells a regular expression from a division', () => {
    expect(typesOf('const r = /ab+c/gi')).toContainEqual(['regex', '/ab+c/gi'])
    expect(typesOf('return /x/.test(s)')).toContainEqual(['regex', '/x/'])
    expect(typesOf('total / 2 / count').filter(([type]) => type === 'regex')).toEqual([])
    expect(typesOf('(a + b) / 2').filter(([type]) => type === 'regex')).toEqual([])
    expect(typesOf('items[0] / 2').filter(([type]) => type === 'regex')).toEqual([])
  })

  it('reads a slash inside a regular expression character class', () => {
    expect(typesOf('x = /[/]+/')).toContainEqual(['regex', '/[/]+/'])
  })

  it('groups multi-character operators', () => {
    expect(typesOf('a === b')).toContainEqual(['punctuation', '==='])
    expect(typesOf('x => x')).toContainEqual(['punctuation', '=>'])
    expect(typesOf('a /= 2')).toContainEqual(['punctuation', '/='])
  })
})

describe('tokenizeLines', () => {
  it('returns one entry per line of source', () => {
    expect(tokenizeLines('a\nb\nc')).toHaveLength(3)
    expect(tokenizeLines('')).toEqual([[]])
  })

  it('keeps empty lines as empty entries', () => {
    expect(tokenizeLines('a\n\nb')[1]).toEqual([])
  })

  it('splits a token that spans lines and keeps its type on each line', () => {
    const lines = tokenizeLines('/* one\n   two */\nlet a')

    expect(lines[0]).toEqual([{ type: 'comment', text: '/* one' }])
    expect(lines[1]).toEqual([{ type: 'comment', text: '   two */' }])
    expect(lines[2][0]).toEqual({ type: 'keyword', text: 'let' })
  })

  it('gives back the source when the lines are joined again', () => {
    for (const sample of samples) {
      const text = tokenizeLines(sample).map(join).join('\n')
      expect(text).toBe(sample)
    }
  })

  it('leaves a language it cannot colour as plain text, line by line', () => {
    expect(canHighlight('javascript')).toBe(true)
    expect(canHighlight('python')).toBe(false)
    expect(tokenizeLines('const a = 1\nprint(a)', 'python')).toEqual([
      [{ type: 'plain', text: 'const a = 1' }],
      [{ type: 'plain', text: 'print(a)' }],
    ])
  })
})
