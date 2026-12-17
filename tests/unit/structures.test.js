// Linked lists, stacks, queues and hash tables: the operations written once
// in listOps.js and hashOps.js, checked against JavaScript's own arrays and
// Maps over long random runs; the snapshots and views that draw them; the
// commands input; and the labs.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { lineFinder } from '@/visualizers/codeLines'
import LinkedListLab from '@/visualizers/explorers/LinkedListLab.vue'
import HashLab from '@/visualizers/explorers/HashLab.vue'
import { LABS, LAB_LIMIT, hashLab, linkedListLab, pairsWork, queueLab, stackLab } from '@/visualizers/explorers/structureLabs'
import { HASH_FUNCTIONS, emptyTable, entriesOf, runCommand, tableCode } from '@/visualizers/hashOps'
import { formatField, parseField } from '@/visualizers/inputs'
import { LIST_OPERATION_IDS, listOperationCode, runListOperation } from '@/visualizers/listOps'
import { createRecorder } from '@/visualizers/trace'
import ArrayView from '@/visualizers/views/ArrayView.vue'
import HashTableView from '@/visualizers/views/HashTableView.vue'
import LinkedListView from '@/visualizers/views/LinkedListView.vue'
import MapView from '@/visualizers/views/MapView.vue'
import QueueView from '@/visualizers/views/QueueView.vue'
import StackView from '@/visualizers/views/StackView.vue'
import StringView from '@/visualizers/views/StringView.vue'
import { runProgram } from './content/runner'

enableAutoUnmount(afterEach)

const files = import.meta.glob('/src/visualizers/definitions/*.js', { eager: true, import: 'default' })
const definition = (id) => files[`/src/visualizers/definitions/${id}.js`]

// A small generator of repeatable "random" numbers, so every run tests the same inputs.
function sequence(seed) {
  let state = seed
  return (min, max) => {
    state = (state * 1103515245 + 12345) % 2147483648
    return min + (state % (max - min + 1))
  }
}

const label = (step) => step.list
const describedAs = (wrapper, selector) => wrapper.find(selector).attributes('aria-label')

describe('the commands input', () => {
  const field = definition('hash-table').inputs[3]

  it('reads commands with words and numbers, and writes them back the same way', () => {
    const parsed = parseField(field, 'set cat 3, get cat,remove dog')
    expect(parsed).toEqual({
      value: [
        { command: 'set', args: ['cat', 3] },
        { command: 'get', args: ['cat'] },
        { command: 'remove', args: ['dog'] },
      ],
    })
    expect(formatField(field, parsed.value)).toBe('set cat 3, get cat, remove dog')
  })

  it.each([
    ['jump 3', '"jump" is not a command here. Use set, get, remove, separated by commas.'],
    ['set cat', 'Write set like this: set cat 4.'],
    ['get', 'Write get like this: get cat.'],
    ['set Cat 3', 'set takes a word of lower-case letters, such as set cat.'],
    ['set elephant 3', 'Use words of at most 6 letters.'],
    ['set cat 300', 'Use numbers from 0 to 99.'],
    ['set cat x', 'set takes a whole number, such as set 4.'],
    ['', 'Enter at least one command, such as set cat 4.'],
    [Array(9).fill('get a').join(', '), 'Use at most 8 commands, so that every step stays easy to follow.'],
  ])('refuses %j and says why', (text, error) => {
    expect(parseField(field, text).error).toBe(error)
  })

  it('refuses something after a command that takes nothing', () => {
    expect(parseField(definition('stack-ops').inputs[0], 'pop 3').error).toBe('pop takes nothing after it.')
  })

  it('takes only the characters a text field allows, when it lists them', () => {
    const brackets = definition('bracket-matching').inputs[0]
    expect(parseField(brackets, '([]{})')).toEqual({ value: '([]{})' })
    expect(parseField(brackets, '(a)').error).toBe('Use only these characters: ( ) [ ] { }.')
  })

  it('lets a sorted list repeat numbers when it says so, and still refuses one out of order', () => {
    const field_ = definition('binary-search-variants').inputs[0]
    expect(parseField(field_, '1, 3, 3, 5')).toEqual({ value: [1, 3, 3, 5] })
    expect(parseField(field_, '3, 1')).toMatchObject({ fix: { value: [1, 3] } })
    expect(parseField(definition('rotated-search').inputs[0], '1, 3, 3').error).toContain('each once')
  })
})

describe('the snapshots of lists, stacks, queues, tables and Maps', () => {
  const step = (fields) => {
    const recorder = createRecorder({ code: 'let x = 1' })
    recorder.step({ operation: 'a', note: 'a', ...fields })
    return recorder.finish({}).steps[0]
  }

  it('keeps a linked list as nodes with ids, pointers by name, and the arrows just changed', () => {
    const { list } = step({
      list: { name: 'the list', nodes: [{ id: 'a', value: 4, next: 'b' }, { id: 'b', value: 9, next: null }, { id: 'c', value: 5, next: 'gone' }], lifted: ['c'], active: ['b'], pointers: { head: 'a', node: null, stray: 'x' }, rewired: [{ from: 'a' }] },
    })
    expect(list.nodes).toEqual([
      { id: 'a', value: 4, next: 'b', prev: null, state: 'idle', lifted: false },
      { id: 'b', value: 9, next: null, prev: null, state: 'active', lifted: false },
      { id: 'c', value: 5, next: null, prev: null, state: 'idle', lifted: true },
    ])
    expect(list.pointers).toEqual([
      { name: 'head', node: 'a' },
      { name: 'node', node: null },
    ])
    expect(list.rewired).toEqual([{ from: 'a', side: 'next' }])
  })

  it('keeps a value taken out of a stack apart from the states of its cells', () => {
    const { stack } = step({ stack: { name: 'stack', items: [4, 7], changed: [1], removed: { value: 2, name: 'popped' } } })
    expect(stack).toEqual({ name: 'stack', cells: [{ index: 0, value: 4, state: 'idle' }, { index: 1, value: 7, state: 'changed' }], removed: { value: 2, name: 'popped' } })
  })

  it('draws a ring queue as fixed places, filled or not, with pointers only to places that exist', () => {
    const { queue } = step({ queue: { name: 'q', ring: true, slots: [undefined, 5, 6], pointers: { front: 1, back: 2, lost: 7 } } })
    expect(queue.slots.map((slot) => [slot.value, slot.filled])).toEqual([[null, false], [5, true], [6, true]])
    expect(queue.pointers).toEqual([{ name: 'front', index: 1 }, { name: 'back', index: 2 }])
  })

  it('counts the keys of a table, not its deletion markers', () => {
    const { tables } = step({ table: { name: 'slots', method: 'probing', buckets: [[{ key: 'cat', value: 1 }], [{ key: '', value: null, tombstone: true }], []], active: [1] } })
    expect(tables[0]).toMatchObject({ size: 3, count: 1, method: 'probing' })
    expect(tables[0].buckets[1]).toEqual({ index: 1, state: 'active', entries: [{ key: '', value: null, state: 'idle', tombstone: true }] })
  })

  it('records a window as its first and last position, and refuses one that ends before it starts', () => {
    expect(step({ array: { name: 'n', items: [1, 2, 3], window: [0, 1] } }).array.window).toEqual({ from: 0, to: 1, label: 'window' })
    expect(step({ array: { name: 'n', items: [1, 2, 3], window: [2, 1] } }).array.window).toEqual({ from: 2, to: 1, label: 'window' })
    expect(step({ array: { name: 'n', items: [1, 2, 3], window: [2, 0] } }).array.window).toBeNull()
  })
})

describe('the linked list operations', () => {
  /** The same operation on a plain array: the answer the linked list must give. */
  function reference(values, id, { index, value }) {
    const copy = [...values]
    switch (id) {
      case 'insert-head':
        return [value, ...copy]
      case 'insert-tail':
        return [...copy, value]
      case 'insert-at':
        return index <= copy.length ? [...copy.slice(0, index), value, ...copy.slice(index)] : copy
      case 'delete-head':
        return copy.slice(1)
      case 'delete-tail':
        return copy.slice(0, -1)
      case 'delete-at':
        return copy.filter((unused, position) => position !== index)
      default:
        return copy
    }
  }

  it('agrees with an array over 2,000 random operations in a row', () => {
    const pick = sequence(17)
    let values = []
    for (let round = 0; round < 2000; round += 1) {
      const id = LIST_OPERATION_IDS[pick(0, LIST_OPERATION_IDS.length - 1)]
      const args = { index: pick(0, 9), value: pick(0, 99) }
      const outcome = runListOperation(id, values, args)
      expect(outcome.values, `${id} ${JSON.stringify(args)} on ${JSON.stringify(values)}`).toEqual(reference(values, id, args))
      if (id === 'find') expect(outcome.found).toBe(values.indexOf(args.value))
      values = outcome.values.length > 9 ? outcome.values.slice(0, 5) : outcome.values
    }
  })

  it('counts its work the way the lesson says: the head is one step, the far end a walk', () => {
    const values = [4, 9, 2, 7, 5]
    expect(runListOperation('insert-head', values, { value: 1 }).counts).toEqual({ visited: 0, changed: 2, made: 1 })
    expect(runListOperation('insert-tail', values, { value: 1 }).counts).toEqual({ visited: 5, changed: 1, made: 1 })
    expect(runListOperation('delete-head', values, {}).counts).toEqual({ visited: 1, changed: 1, made: 0 })
    expect(runListOperation('get', values, { index: 3 }).counts.visited).toBe(4)
  })

  it('runs exactly the code it shows, which prints what the operation says it printed', () => {
    const pick = sequence(29)
    for (let round = 0; round < 60; round += 1) {
      const values = Array.from({ length: pick(0, 6) }, () => pick(0, 99))
      const id = LIST_OPERATION_IDS[round % LIST_OPERATION_IDS.length]
      const args = { index: pick(0, 7), value: pick(0, 99) }
      const { printed, error } = runProgram(listOperationCode(id, values, args))
      expect(error).toBeNull()
      expect(printed).toEqual(runListOperation(id, values, args).printed)
    }
  })

  it('shows every pointer change as its own step, in the order the code makes it', () => {
    const { steps } = definition('linked-list-ops').trace({ values: [4, 9, 2], operation: 'insert-at', index: 2, value: 5 })
    const rewires = steps.filter((one) => one.list.rewired.length > 0)
    expect(rewires.map((one) => one.list.rewired)).toEqual([[{ from: 'n4', side: 'next' }], [{ from: 'n2', side: 'next' }]])
    // The new node points at 2 before 9 is pointed at it, so the rest of the list is never lost.
    expect(rewires[0].list.nodes.find((node) => node.id === 'n4').next).toBe('n3')
    expect(rewires[1].list.nodes.find((node) => node.id === 'n2').next).toBe('n4')
  })

  it('turns a list round one pointer at a time, keeping the nodes where they are', () => {
    const { steps } = definition('reverse-list').trace({ values: [1, 2, 3] })
    const order = steps.map((one) => one.list.nodes.map((node) => node.value).join())
    expect(new Set(order)).toEqual(new Set(['1,2,3']))
    expect(steps.filter((one) => one.list.rewired.length).map((one) => one.list.rewired[0].from)).toEqual(['n1', 'n2', 'n3'])
  })

  it('reverses an empty list, a single node and a long list', () => {
    expect(definition('reverse-list').trace({ values: [] }).result.answer).toEqual([])
    expect(definition('reverse-list').trace({ values: [8] }).result.answer).toEqual([8])
    expect(definition('reverse-list').trace({ values: [1, 2, 3, 4, 5, 6] }).result.answer).toEqual([6, 5, 4, 3, 2, 1])
  })

  it('finds a loop wherever the last node points back to, and none when it points to null', () => {
    for (let length = 1; length <= 7; length += 1) {
      const values = Array.from({ length }, (unused, index) => index)
      for (let loopTo = -1; loopTo <= 6; loopTo += 1) {
        expect(definition('cycle-detection').trace({ values, loopTo }).result.answer, `${length} ${loopTo}`).toBe(loopTo >= 0 && loopTo < length)
      }
    }
  })

  it('keeps both directions of a doubly linked list in agreement after every operation', () => {
    const doubly = definition('doubly-linked-ops')
    for (const operation of doubly.inputs[1].options.map((option) => option.value)) {
      for (const values of [[], [7], [4, 9, 2]]) {
        const last = doubly.trace({ values, operation, index: 1, value: 5 }).steps.at(-1)
        const [forward, backward] = last.printed.slice(-2)
        expect(backward.replace('tail to head: ', '')).toBe(`[${JSON.parse(forward.replace('head to tail: ', '')).reverse().join(', ')}]`)
      }
    }
  })
})

describe('stacks and queues', () => {
  it('are strictly last in, first out, and first in, first out', () => {
    const pick = sequence(41)
    for (let round = 0; round < 200; round += 1) {
      const values = Array.from({ length: pick(1, 5) }, () => pick(0, 99))
      const push = values.map((value) => ({ command: 'push', args: [value] }))
      const pop = values.map(() => ({ command: 'pop', args: [] }))
      expect(definition('stack-ops').trace({ commands: [...push, ...pop] }).result.answer).toEqual([...values].reverse().map(String))
      const enqueue = values.map((value) => ({ command: 'enqueue', args: [value] }))
      const dequeue = values.map(() => ({ command: 'dequeue', args: [] }))
      expect(definition('queue-ops').trace({ commands: [...enqueue, ...dequeue] }).result.answer).toEqual(values.map(String))
    }
  })

  it('handle taking from an empty stack or queue without failing, and say so', () => {
    const stack = definition('stack-ops').trace({ commands: [{ command: 'pop', args: [] }] })
    expect(stack.result.answer).toEqual(['empty'])
    expect(stack.steps[1].note).toContain('the stack is empty')
    const queue = definition('circular-queue').trace({ capacity: 2, commands: [{ command: 'dequeue', args: [] }] })
    expect(queue.result.answer).toEqual(['empty'])
  })

  it('wraps a circular queue round to place 0, reusing the places freed at the front', () => {
    const commands = [1, 2, 3].map((value) => ({ command: 'enqueue', args: [value] }))
    const { steps } = definition('circular-queue').trace({ capacity: 3, commands: [...commands, { command: 'dequeue', args: [] }, { command: 'enqueue', args: [4] }] })
    const last = steps.at(-1).queue
    expect(last.slots.map((slot) => slot.value)).toEqual([4, 2, 3])
    expect(steps.some((one) => one.note.includes('wraps round to place 0'))).toBe(true)
  })

  it('matches brackets on balanced, unbalanced and interleaved input', () => {
    const answer = (text) => definition('bracket-matching').trace({ text }).result.answer
    expect(['', '()', '([]{})', '{[()()]}'].map(answer)).toEqual([true, true, true, true])
    expect(['(', ')', '(()', '())', '([)]', '{]', ')('].map(answer)).toEqual([false, false, false, false, false, false, false])
  })
})

describe('the hash table operations', () => {
  const KEYS = ['cat', 'dog', 'ant', 'tea', 'eat', 'ate', 'a', 'zebra', 'owl']

  for (const method of ['chaining', 'probing']) {
    for (const { id: hashing } of HASH_FUNCTIONS) {
      it(`agree with a Map over 400 random commands: ${method}, hashing by "${hashing}"`, () => {
        const pick = sequence(method.length * 31 + hashing.length)
        const size = 11
        let table = emptyTable(method, size)
        const at = lineFinder(tableCode({ method, hashing, size, commands: ['set', 'get', 'remove'].map((command) => ({ command, args: ['a', 1] })) }))
        const map = new Map()
        for (let round = 0; round < 400; round += 1) {
          const key = KEYS[pick(0, KEYS.length - 1)]
          const command = ['set', 'set', 'get', 'remove'][pick(0, 3)]
          const value = pick(0, 99)
          const outcome = runCommand(table, hashing, { command, args: command === 'set' ? [key, value] : [key] }, at)
          if (command === 'set') map.set(key, value)
          if (command === 'remove') map.delete(key)
          if (command === 'get') expect(outcome.printed).toEqual([map.has(key) ? String(map.get(key)) : 'not found'])
          table = outcome.table
          const entries = entriesOf(table)
          expect(new Map(entries.map((entry) => [entry.key, entry.value]))).toEqual(map)
          expect(entries).toHaveLength(map.size)
        }
      })
    }
  }

  it('puts a key in the bucket its hash function really gives, worked out on screen', () => {
    for (const { id, work } of HASH_FUNCTIONS) {
      for (const key of KEYS) {
        const trace = definition('hash-table').trace({ method: 'chaining', hashing: id, size: 7, commands: [{ command: 'set', args: [key, 1] }] })
        const { index, text } = work(key, 7)
        const last = trace.steps.at(-1).tables[0]
        expect(last.buckets[index].entries.map((entry) => entry.key)).toEqual([key])
        expect(trace.steps.some((one) => one.tables[0].working?.text === text)).toBe(true)
        // The code shown computes the same bucket.
        const { printed } = runProgram(`${tableCode({ method: 'chaining', hashing: id, size: 7, commands: [] })}\nconsole.log(hash('${key}'))`)
        expect(printed, `${id} ${key}`).toEqual([String(index)])
      }
    }
  })

  it('chains keys that collide, and probes past them with linear probing', () => {
    // tea, eat and ate have the same letters, so adding up their codes puts them all in one bucket.
    const commands = ['tea', 'eat', 'ate'].map((key, value) => ({ command: 'set', args: [key, value] }))
    const chained = definition('hash-table').trace({ method: 'chaining', hashing: 'letters', size: 7, commands }).steps.at(-1).tables[0]
    expect(chained.buckets[6].entries.map((entry) => entry.key)).toEqual(['tea', 'eat', 'ate'])
    const probed = definition('hash-table').trace({ method: 'probing', hashing: 'letters', size: 7, commands }).steps.at(-1).tables[0]
    expect([6, 0, 1].map((index) => probed.buckets[index].entries[0].key)).toEqual(['tea', 'eat', 'ate'])
  })

  it('leaves a marker when it deletes under linear probing, so later keys are still found', () => {
    const set = (key, value) => ({ command: 'set', args: [key, value] })
    const trace = definition('hash-table').trace({ method: 'probing', hashing: 'letters', size: 7, commands: [set('tea', 1), set('eat', 2), { command: 'remove', args: ['tea'] }, { command: 'get', args: ['eat'] }] })
    expect(trace.result.answer[0]).toBe('2')
    const afterRemove = trace.steps.find((one) => one.operation === 'remove').tables[0]
    expect(afterRemove.buckets[6].entries[0].tombstone).toBe(true)
  })

  it('grows when the load factor passes 0.75, and rehashes every key, one step each', () => {
    const add = (key) => ({ command: 'add', args: [key] })
    const trace = definition('hash-resize').trace({ start: 2, commands: ['cat', 'dog', 'ant', 'bee'].map(add) })
    // Two keys in 2 buckets is 1, over 0.75: grow to 4. Four keys in 4 is 1 again: grow to 8.
    expect(trace.result.answer).toEqual([4, 8, 6])
    expect(trace.steps.filter((one) => one.operation === 'rehash')).toHaveLength(6)
    const during = trace.steps.find((one) => one.operation === 'rehash').tables
    expect(during.map((table) => table.size)).toEqual([2, 4])
  })

  it('stays under the load factor: three keys in four buckets is 0.75, which is not over it', () => {
    const add = (key) => ({ command: 'add', args: [key] })
    expect(definition('hash-resize').trace({ start: 4, commands: ['cat', 'dog', 'ant'].map(add) }).result.answer).toEqual([3, 4, 0])
  })
})

describe('the views', () => {
  it('draws a linked list with its pointers, and says what points where', async () => {
    const step = definition('linked-list-ops').trace({ values: [4, 9, 2], operation: 'insert-at', index: 2, value: 5 }).steps.find((one) => one.operation === 'rewire')
    const wrapper = mount(LinkedListView, { props: { list: label(step) } })
    await flushPromises()
    const description = describedAs(wrapper, 'svg')
    expect(description).toContain('4 points to 9; 9 points to 2; 5 (just made or changed, drawn below the line, not in the list) points to 2; 2 points to null')
    expect(description).toContain('head points at 4, before points at 9 and node points at 5.')
    expect(description).toContain("5's next pointer has just changed.")
    expect(wrapper.findAll('.arrow.is-rewired')).toHaveLength(1)
    expect(wrapper.findAll('.pointer-label').map((one) => one.text())).toEqual(['head', 'before', 'node'])
  })

  it('says when following the arrows goes round for ever', () => {
    const step = definition('cycle-detection').trace({ values: [1, 2, 3], loopTo: 0 }).steps[1]
    const wrapper = mount(LinkedListView, { props: { list: step.list } })
    expect(describedAs(wrapper, 'svg')).toContain('Following the arrows from head comes back round to 1 and never reaches null.')
    expect(wrapper.findAll('.arrow')).toHaveLength(3)
  })

  it('draws a doubly linked list with arrows both ways', () => {
    const step = definition('doubly-linked-ops').trace({ values: [4, 9], operation: 'insert-head', index: 0, value: 1 }).steps[0]
    const wrapper = mount(LinkedListView, { props: { list: step.list } })
    expect(wrapper.findAll('.arrow')).toHaveLength(2)
    expect(describedAs(wrapper, 'svg')).toContain('4 points to 9, and back to null; 9 points to null, and back to 4')
  })

  it('draws a stack top first, and what has just been popped beside it', () => {
    const steps = definition('stack-ops').trace({ commands: [4, 7, 2].map((value) => ({ command: 'push', args: [value] })).concat([{ command: 'pop', args: [] }]) }).steps
    const wrapper = mount(StackView, { props: { stack: steps.at(-1).stack } })
    expect(wrapper.findAll('.plate-box').map((plate) => plate.text())).toEqual(['7', '4'])
    expect(wrapper.find('.plate-top').text()).toBe('top')
    expect(describedAs(wrapper, '.stack-picture')).toBe('The stack stack holds 2 items, from the top down: 7 (the top), 4. popped: 2, just taken off the top.')
  })

  it('draws a queue front first, and a ring with its free places and the way round', () => {
    const line = mount(QueueView, { props: { queue: definition('queue-ops').trace({ commands: [{ command: 'enqueue', args: [3] }, { command: 'enqueue', args: [8] }] }).steps.at(-1).queue } })
    expect(describedAs(line, '.queue-picture')).toContain('holds 2 items, front first: 3 (at the front), 8 (at the back')
    const ring = mount(QueueView, { props: { queue: definition('circular-queue').trace({ capacity: 3, commands: [{ command: 'enqueue', args: [5] }] }).steps.at(-1).queue } })
    expect(ring.findAll('.slot.is-free')).toHaveLength(2)
    expect(ring.find('.wrap').exists()).toBe(true)
    expect(describedAs(ring, '.queue-picture')).toContain('After place 2 comes place 0 again.')
  })

  it('draws a hash table bucket by bucket, with the hash worked out above it', () => {
    const step = definition('hash-table').trace(definition('hash-table').presets[1].input).steps.find((one) => one.tables[0].working)
    const wrapper = mount(HashTableView, { props: { tables: step.tables } })
    expect(wrapper.find('.working').text()).toContain('t 116 + e 101 + a 97 = 314, and 314 % 7 = 6.')
    expect(wrapper.findAll('.bucket')).toHaveLength(7)
    expect(describedAs(wrapper, '.table-picture')).toContain('bucket 6 (being looked at) is empty')
  })

  it('draws a Map as keys and values, and a Set as values alone', () => {
    const counts = definition('map-counting').trace({ word: 'banana', job: 'count' }).steps.at(-1).maps
    const map = mount(MapView, { props: { maps: counts } })
    expect(map.findAll('.row').map((row) => [row.find('.row-key').text(), row.find('.row-value').text()])).toEqual([
      ["'b'", '1'],
      ["'a'", '3'],
      ["'n'", '2'],
    ])
    const seen = mount(MapView, { props: { maps: definition('map-counting').trace({ word: 'banana', job: 'distinct' }).steps.at(-1).maps } })
    expect(describedAs(seen, '.map-picture')).toBe("The Set seen, 3 entries: 'b'; 'a'; 'n'.")
  })

  it('draws a window as a bracket, and running totals on the boundaries between cells', () => {
    const step = definition('prefix-sums').trace(definition('prefix-sums').presets[0].input).steps.find((one) => one.operation === 'subtract')
    const wrapper = mount(ArrayView, { props: { array: step.array } })
    expect(wrapper.findAll('.cell.in-window').map((cell) => cell.attributes('data-place'))).toEqual(['1', '2', '3'])
    expect(wrapper.find('.window-start .cell-bracket').text()).toBe('window')
    expect(wrapper.findAll('.total')).toHaveLength(7)
    expect(wrapper.findAll('.total.is-active').map((total) => total.find('.total-box').text())).toEqual(['3', '9'])
    expect(describedAs(wrapper, '.array-picture')).toContain('The window covers positions 1 to 3. Running totals prefix')
  })

  it('draws a window over a string too', () => {
    const step = definition('longest-unique').trace({ text: 'abcabcbb' }).steps.find((one) => one.operation === 'grow' && one.strings[0].window.to === 2)
    const wrapper = mount(StringView, { props: { strings: step.strings } })
    expect(wrapper.findAll('.char.in-window')).toHaveLength(3)
    expect(describedAs(wrapper, '.string-picture')).toContain("The window covers positions 0 to 2: 'abc'.")
  })
})

describe('the labs', () => {
  it('each accept their own defaults and start from them', () => {
    for (const lab of Object.values(LABS)) {
      expect(lab.problem(lab.defaults), lab.id).toBeNull()
      expect(lab.size(lab.initial(lab.defaults)), lab.id).toBeGreaterThan(0)
    }
  })

  it('count the array doing the same job by running the array operations, not from a formula', () => {
    const { entry } = linkedListLab.run([4, 9, 2, 7], 'insert-head', { value: 5 })
    expect(entry.ours).toEqual({ steps: 3, words: '1 node made, 2 pointers changed' })
    expect(entry.theirs).toEqual({ steps: 5, words: '4 moves and 1 other step' })
    expect(stackLab.run([1, 2, 3], 'push', { value: 4 }).entry.theirs.words).toBe('3 moves and 1 other step')
    expect(queueLab.run([1, 2, 3], 'dequeue', {}).entry.theirs.words).toBe('2 moves and 1 other step')
  })

  it('search an array of pairs from the start, as the slow way of keeping keys', () => {
    const pairs = [{ key: 'a', value: 1 }, { key: 'b', value: 2 }, { key: 'c', value: 3 }]
    expect(pairsWork(pairs, 'get', 'c')).toMatchObject({ steps: 3 })
    expect(pairsWork(pairs, 'remove', 'a')).toMatchObject({ steps: 3, words: '2 moves and 1 other step' })
    expect(pairsWork(pairs, 'set', 'd', 4).pairs).toHaveLength(4)
  })

  it(`refuse to grow past ${LAB_LIMIT} items, and say it is the lab's own limit`, () => {
    const full = Array.from({ length: LAB_LIMIT }, (unused, index) => index)
    const outcome = linkedListLab.run(full, 'insert-head', { value: 1 })
    expect(outcome.trace).toBeNull()
    expect(outcome.entry.refused).toContain(`holds at most ${LAB_LIMIT} items`)
    expect(outcome.state).toBe(full)
  })

  it('run an operation from its controls, show the trace and keep a record of both counts', async () => {
    const wrapper = mount(LinkedListLab, { props: { title: 'The linked list lab', settings: linkedListLab.defaults, editable: true }, attachTo: document.body })
    await flushPromises()
    await wrapper.find('form.lab-run').trigger('submit')
    await flushPromises()

    expect(wrapper.emitted('finished')).toHaveLength(1)
    expect(wrapper.find('.lab-items').text()).toBe('5 -> 4 -> 9 -> 2 -> 7 -> null')
    expect(wrapper.find('.explorer-verdict').text()).toContain('Linked list: 1 node made, 2 pointers changed.')
    expect(wrapper.findAll('.lab-table tbody tr')[0].findAll('td').map((cell) => cell.text())).toEqual(['Insert at the head: value 5', '4', '3', '5'])
    wrapper.unmount()
  })

  it('let the learner change the hash function and the size, which starts the table again', async () => {
    const wrapper = mount(HashLab, { props: { title: 'The hash table lab', settings: hashLab.defaults, editable: true } })
    await flushPromises()
    const size = wrapper.findAll('select').find((select) => select.findAll('option').length === 11)
    await size.setValue('1')
    await flushPromises()
    expect(wrapper.find('.lab-items').text()).toBe('cat: 1, dog: 2, ant: 3')
    expect(wrapper.findAll('.bucket')).toHaveLength(1)
  })
})
