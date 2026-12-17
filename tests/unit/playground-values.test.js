// How the playground writes values, compares them and reads the values a
// learner types: src/playground/format.js, equality.js and literal.js.
import { describe, expect, it } from 'vitest'
import { describeDifference, describeOutputDifference, firstDifference, formatPath, kindOf, samePrinted, sameValue } from '@/playground/equality'
import { MAX_DEPTH, MAX_ITEMS, formatCall, formatLogged, formatValue, quote } from '@/playground/format'
import { parseArguments, parseValue } from '@/playground/literal'

describe('formatValue', () => {
  it('writes text on its own as it is, and quotes it inside other values or when asked', () => {
    expect(formatValue('hello')).toBe('hello')
    expect(formatValue('hello', { quoted: true })).toBe("'hello'")
    expect(formatValue(['a', 'b'])).toBe("['a', 'b']")
    expect(formatValue("it's")).toBe("it's")
    expect(formatValue("it's", { quoted: true })).toBe('"it\'s"')
    expect(quote('a\nb\t\\')).toBe("'a\\nb\\t\\\\'")
    expect(quote(`both ' and "`)).toBe(`'both \\' and "'`)
  })

  it('writes numbers as JavaScript does, keeping the special ones apart', () => {
    expect([1, -2.5, 0, -0, Number.NaN, Infinity, -Infinity, 1e21].map((value) => formatValue(value))).toEqual([
      '1',
      '-2.5',
      '0',
      '-0',
      'NaN',
      'Infinity',
      '-Infinity',
      '1e+21',
    ])
    expect(formatValue(12n)).toBe('12n')
  })

  it('writes lists, objects, Maps and Sets the way a browser console does', () => {
    expect(formatValue([1, [2, 3], []])).toBe('[1, [2, 3], []]')
    expect(formatValue({ name: 'Ada', age: 36 })).toBe("{name: 'Ada', age: 36}")
    expect(formatValue({ 'two words': 1, ok: true })).toBe("{'two words': 1, ok: true}")
    expect(formatValue({})).toBe('{}')
    expect(formatValue(new Map([['a', 1]]))).toBe("Map(1) {'a' => 1}")
    expect(formatValue(new Set([1, 2]))).toBe('Set(2) {1, 2}')
    expect(formatValue([null, undefined, true])).toBe('[null, undefined, true]')
  })

  it('names functions, classes, dates, errors and instances', () => {
    function area() {}
    class Point {
      constructor() {
        this.x = 1
      }
    }
    expect(formatValue(area)).toBe('[Function: area]')
    expect(formatValue(() => {})).toBe('[Function (anonymous)]')
    expect(formatValue(Point)).toBe('[class Point]')
    expect(formatValue(new Point())).toBe('Point {x: 1}')
    expect(formatValue(new Date(0))).toBe('1970-01-01T00:00:00.000Z')
    expect(formatValue(new RangeError('too far'))).toBe('RangeError: too far')
    expect(formatValue(Symbol('s'))).toBe('Symbol(s)')
  })

  it('cuts very long lists, very deep nesting and values that contain themselves', () => {
    const long = Array.from({ length: MAX_ITEMS + 5 }, (unused, index) => index)
    expect(formatValue(long)).toMatch(/, 99, \.\.\. 5 more\]$/)

    let deep = 1
    for (let level = 0; level <= MAX_DEPTH + 1; level += 1) deep = [deep]
    expect(formatValue(deep)).toContain('[Array]')

    const loop = { name: 'loop' }
    loop.self = loop
    expect(formatValue(loop)).toBe("{name: 'loop', self: [Circular]}")
    expect(formatValue([, 2])).toBe('[empty, 2]')
  })

  it('never throws, even on a value whose parts cannot be read', () => {
    const trap = {
      get broken() {
        throw new Error('no')
      },
    }
    expect(formatValue(trap)).toBe('[a value that could not be shown]')
  })

  it('writes one console.log line and one function call', () => {
    expect(formatLogged(['total:', 7, [1, 'a']])).toBe("total: 7 [1, 'a']")
    expect(formatCall('area', [3, 4])).toBe('area(3, 4)')
    expect(formatCall('greet', ['Ada', ['x']])).toBe("greet('Ada', ['x'])")
    expect(formatCall('none', [])).toBe('none()')
  })
})

describe('sameValue and firstDifference', () => {
  it('compares numbers by value, with NaN equal to NaN and 0 equal to -0', () => {
    expect(sameValue(Number.NaN, Number.NaN)).toBe(true)
    expect(sameValue(0, -0)).toBe(true)
    expect(sameValue(1, 2)).toBe(false)
    expect(sameValue(5, '5')).toBe(false)
    expect(sameValue(null, undefined)).toBe(false)
  })

  it('compares lists item by item and in order', () => {
    expect(sameValue([1, [2, 3]], [1, [2, 3]])).toBe(true)
    expect(sameValue([1, 2], [2, 1])).toBe(false)
    expect(firstDifference([1, 2, 3], [1, 2])).toMatchObject({ path: [], reason: 'length' })
    expect(firstDifference([1, [2, 3]], [1, [2, 4]])).toMatchObject({ path: [1, 1], expected: 3, actual: 4, reason: 'value' })
    expect(sameValue([1], { 0: 1 })).toBe(false)
  })

  it('compares objects key by key in any order, counting a key that holds undefined as missing', () => {
    expect(sameValue({ a: 1, b: 2 }, { b: 2, a: 1 })).toBe(true)
    expect(sameValue({ a: 1 }, { a: 1, b: undefined })).toBe(true)
    expect(firstDifference({ a: 1, b: 2 }, { a: 1 })).toMatchObject({ path: ['b'], reason: 'missing' })
    expect(firstDifference({ a: 1 }, { a: 1, c: 3 })).toMatchObject({ path: ['c'], reason: 'extra' })
  })

  it('compares Maps, Sets and dates by what they hold', () => {
    expect(sameValue(new Map([['a', [1]]]), new Map([['a', [1]]]))).toBe(true)
    expect(sameValue(new Map([['a', 1]]), new Map([['a', 2]]))).toBe(false)
    expect(sameValue(new Set([1, [2]]), new Set([[2], 1]))).toBe(true)
    expect(sameValue(new Set([1]), new Set([2]))).toBe(false)
    expect(sameValue(new Date(5), new Date(5))).toBe(true)
    expect(sameValue(new Map(), {})).toBe(false)
  })

  it('handles values that contain themselves without going round for ever', () => {
    const a = [1]
    a.push(a)
    const b = [1]
    b.push(b)
    expect(sameValue(a, b)).toBe(true)
  })
})

describe('describeDifference', () => {
  it('says nothing when the values are the same', () => {
    expect(describeDifference([1, 2], [1, 2])).toBe('')
  })

  it('points at a missing return', () => {
    expect(describeDifference(7, undefined)).toBe('The function returned undefined. Did it forget to `return` its answer?')
  })

  it('points at the first item that differs, and at a list of the wrong length', () => {
    expect(describeDifference([1, 3], [1, 2])).toBe('At [1]: expected 3, but got 2.')
    expect(describeDifference([1, 2, 3], [1, 2])).toBe('3 items were expected, but the list has 2.')
    expect(describeDifference({ name: 'Ada' }, { name: 'Bob' })).toBe("At .name: expected 'Ada', but got 'Bob'.")
    expect(describeDifference({ a: 1 }, {})).toBe('At .a: this key is missing. It should hold 1.')
  })

  it('explains text and numbers mixed up', () => {
    expect(describeDifference(5, '5')).toBe('A number was expected, but this is text. A number in quotation marks is text, not a number.')
    expect(describeDifference('5', 5)).toBe('Text was expected, but this is a number. Text has to be in quotation marks.')
    expect(describeDifference([1], 1)).toBe('A list was expected, but this is a number.')
  })

  it('writes paths as they would be written in code', () => {
    expect(formatPath([2, 'name', 'two words'])).toBe("[2].name['two words']")
    expect(kindOf(true)).toBe('true')
    expect(kindOf(new Set())).toBe('a Set')
  })
})

describe('describeOutputDifference', () => {
  it('forgives spaces at the ends of lines, and nothing else', () => {
    expect(samePrinted(['1', '2'], ['1  ', '2'])).toBe(true)
    expect(samePrinted(['1', '2'], ['1', ' 2'])).toBe(false)
  })

  it('names the first line that differs, and notices capital letters', () => {
    expect(describeOutputDifference(['3', '2', '1'], ['3', '1', '1'])).toBe('Line 2 should be "2", but it is "1".')
    expect(describeOutputDifference(['Lift off!'], ['lift off!'])).toBe('Line 1 should be "Lift off!", but it is "lift off!". Only the capital letters differ.')
  })

  it('says when lines are missing, extra, or nothing was printed', () => {
    expect(describeOutputDifference(['a', 'b'], [])).toBe('Nothing was printed. The first line should be "a".')
    expect(describeOutputDifference(['a', 'b'], ['a'])).toBe('2 lines should be printed, but only 1 was. Line 2 should be "b".')
    expect(describeOutputDifference(['a'], ['a', ''])).toBe('1 line should be printed, but 2 were. The first extra one is an empty line.')
  })
})

describe('parseValue', () => {
  const read = (text) => parseValue(text)

  it('reads numbers, text and the named values', () => {
    expect(read('42')).toEqual({ ok: true, value: 42 })
    expect(read(' -3.5e2 ')).toEqual({ ok: true, value: -350 })
    expect(read('1_000')).toEqual({ ok: true, value: 1000 })
    expect(read("'it\\'s'")).toEqual({ ok: true, value: "it's" })
    expect(read('"a\\nb"')).toEqual({ ok: true, value: 'a\nb' })
    expect(read('`plain`')).toEqual({ ok: true, value: 'plain' })
    expect(read("'\\u00e9'")).toEqual({ ok: true, value: 'é' })
    expect(read('true').value).toBe(true)
    expect(read('null').value).toBe(null)
    expect(read('undefined')).toEqual({ ok: true, value: undefined })
    expect(read('NaN').value).toBeNaN()
    expect(read('-Infinity').value).toBe(-Infinity)
  })

  it('reads lists and objects, nested, with a comma after the last item allowed', () => {
    expect(read('[1, [2, 3], ]').value).toEqual([1, [2, 3]])
    expect(read("{ name: 'Ada', 'age': 36, 1: true, }").value).toEqual({ name: 'Ada', age: 36, 1: true })
    expect(read('[]').value).toEqual([])
    expect(read('{}').value).toEqual({})
    expect(read('[1, // one\n 2 /* two */]').value).toEqual([1, 2])
  })

  it('explains what is wrong, and never runs anything', () => {
    for (const text of ['', '[1, 2', "'open", 'hello', '1 2', '{ a 1 }', '[1 2]', '`${x}`', 'alert(1)', '-true']) {
      const result = read(text)
      expect(result.ok, text).toBe(false)
      expect(result.error.length, text).toBeGreaterThan(10)
    }
    expect(read('hello').error).toContain("Text needs quotation marks: 'hello'")
    expect(read('[1, 2').error).toContain('never closed')
  })
})

describe('parseArguments', () => {
  it('reads the values of a call, separated by commas', () => {
    expect(parseArguments('3, 4')).toEqual({ ok: true, value: [3, 4] })
    expect(parseArguments("[1, 2], 'x'")).toEqual({ ok: true, value: [[1, 2], 'x'] })
    expect(parseArguments('   ')).toEqual({ ok: true, value: [] })
  })

  it('refuses a missing comma or a missing argument', () => {
    expect(parseArguments('3 4').ok).toBe(false)
    expect(parseArguments('3,').ok).toBe(false)
    expect(parseArguments(',3').ok).toBe(false)
  })
})
