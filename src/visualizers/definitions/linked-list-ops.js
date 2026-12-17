// The operations on a singly linked list, from the lesson on them: insert and
// delete at the head, the tail and a position, find a value and read a
// position. Each is real code on real nodes, written once in ../listOps.js.
import { randomInteger } from '../inputs'
import { LIST_OPERATIONS, listOperationTrace } from '../listOps'

const VALUES = {
  name: 'values',
  label: 'The list to start from',
  kind: 'number-list',
  min: 0,
  max: 99,
  minItems: 0,
  maxItems: 6,
  hint: 'From 0 to 6 whole numbers from 0 to 99, separated by commas. Each one becomes a node.',
}

const OPERATION = {
  name: 'operation',
  label: 'The operation',
  kind: 'choice',
  options: LIST_OPERATIONS.map((operation) => ({ value: operation.id, label: operation.label })),
  hint: 'Each operation uses the position, the value, both or neither.',
}

const INDEX = { name: 'index', label: 'Position', kind: 'number', min: 0, max: 7, hint: 'A whole number from 0 to 7. Positions count from 0 at the head node.' }
const VALUE = { name: 'value', label: 'Value', kind: 'number', min: 0, max: 99, hint: 'A whole number from 0 to 99.' }

export default {
  id: 'linked-list-ops',
  title: 'Changing a linked list, one pointer at a time',
  views: ['list', 'variables'],
  inputs: [VALUES, OPERATION, INDEX, VALUE],
  presets: [
    { label: 'Insert 5 at position 2', input: { values: [4, 9, 2], operation: 'insert-at', index: 2, value: 5 } },
    { label: 'Insert at the head', input: { values: [4, 9, 2], operation: 'insert-head', index: 0, value: 5 } },
    { label: 'Insert at the tail', input: { values: [4, 9, 2], operation: 'insert-tail', index: 0, value: 5 } },
    { label: 'Delete position 1', input: { values: [4, 9, 2], operation: 'delete-at', index: 1, value: 0 } },
    { label: 'Delete from an empty list', input: { values: [], operation: 'delete-head', index: 0, value: 0 } },
    { label: 'A position past the end', input: { values: [4, 9, 2], operation: 'insert-at', index: 6, value: 5 } },
    { label: 'Read position 3', input: { values: [4, 9, 2, 7, 1], operation: 'get', index: 3, value: 0 } },
  ],
  random: () => ({
    values: Array.from({ length: randomInteger(1, 6) }, () => randomInteger(0, 99)),
    operation: LIST_OPERATIONS[randomInteger(0, LIST_OPERATIONS.length - 1)].id,
    index: randomInteger(0, 4),
    value: randomInteger(0, 99),
  }),
  complexity: {
    time: 'Changing pointers is a fixed amount of work. Reaching a node is not: every node before it is visited first, so anything away from the head grows with the length.',
    space: 'At most one new node and a few variables, whatever the length of the list.',
  },
  trace: ({ values, operation, index, value }) => {
    const { outcome, ...trace } = listOperationTrace(operation, values, { index, value })
    return trace
  },
}
