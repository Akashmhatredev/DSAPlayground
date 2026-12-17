// The page side of running code (src/playground/runner.js), with a stand-in
// for the sandbox worker that the test drives by hand; and the guard
// (src/playground/javascript/guard.js), applied to a fresh JavaScript realm.
import vm from 'node:vm'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { runJob } from '@/playground/javascript/core'
import { BLOCKED_GLOBALS, lockDown } from '@/playground/javascript/guard'
import { START_LIMIT_MS, TIME_LIMIT_MS, createRunner, plainCopy } from '@/playground/runner'
import { reactive } from 'vue'

/** A worker the test controls: it records what it is sent, and says what the test tells it to. */
function standIn() {
  const workers = []
  const createWorker = () => {
    const worker = {
      sent: [],
      terminated: false,
      postMessage(job) {
        worker.sent.push(structuredClone(job))
      },
      terminate() {
        worker.terminated = true
      },
      say(data) {
        worker.onmessage?.({ data })
      },
    }
    workers.push(worker)
    return worker
  }
  return { workers, createWorker }
}

const job = { action: 'run', kind: 'script', code: 'console.log(1)' }

afterEach(() => {
  vi.useRealTimers()
})

describe('createRunner', () => {
  it('sends the job to a fresh worker and resolves with its reply, ending the worker', async () => {
    const { workers, createWorker } = standIn()
    const runner = createRunner({ createWorker })
    const result = runner.run(job)

    expect(runner.running).toBe(true)
    expect(workers[0].sent).toEqual([job])
    workers[0].say({ type: 'started' })
    workers[0].say({ type: 'done', reply: { printed: ['1'] } })

    expect(await result).toEqual({ status: 'done', reply: { printed: ['1'] } })
    expect(workers[0].terminated).toBe(true)
    expect(runner.running).toBe(false)
  })

  it('uses a new worker for every run', async () => {
    const { workers, createWorker } = standIn()
    const runner = createRunner({ createWorker })
    for (let round = 0; round < 3; round += 1) {
      const result = runner.run(job)
      workers[round].say({ type: 'started' })
      workers[round].say({ type: 'done', reply: {} })
      await result
    }
    expect(workers).toHaveLength(3)
  })

  it('stops code that runs past the time limit by ending its worker, keeping the tests that finished', async () => {
    vi.useFakeTimers()
    const { workers, createWorker } = standIn()
    const runner = createRunner({ createWorker })
    const progress = []
    const result = runner.run({ ...job, action: 'test' }, { onProgress: (test) => progress.push(test.id) })

    workers[0].say({ type: 'started' })
    workers[0].say({ type: 'progress', result: { id: 'example-1' } })
    vi.advanceTimersByTime(TIME_LIMIT_MS - 1)
    expect(workers[0].terminated).toBe(false)
    vi.advanceTimersByTime(1)

    expect(await result).toEqual({ status: 'timeout', limit: TIME_LIMIT_MS, finished: [{ id: 'example-1' }] })
    expect(workers[0].terminated).toBe(true)
    expect(progress).toEqual(['example-1'])
  })

  it('counts the time from when the code starts, not from when the worker was asked for', async () => {
    vi.useFakeTimers()
    const { workers, createWorker } = standIn()
    const runner = createRunner({ createWorker })
    const result = runner.run(job)

    vi.advanceTimersByTime(TIME_LIMIT_MS + 500)
    expect(workers[0].terminated).toBe(false)
    workers[0].say({ type: 'started' })
    workers[0].say({ type: 'done', reply: { ok: true } })
    expect((await result).status).toBe('done')
  })

  it('gives up on a sandbox that never starts', async () => {
    vi.useFakeTimers()
    const { createWorker } = standIn()
    const result = createRunner({ createWorker }).run(job)

    vi.advanceTimersByTime(START_LIMIT_MS)
    expect((await result).status).toBe('failed')
  })

  it('can be stopped by hand, and a new run stops the one before', async () => {
    const { workers, createWorker } = standIn()
    const runner = createRunner({ createWorker })

    const first = runner.run(job)
    workers[0].say({ type: 'started' })
    const second = runner.run(job)
    expect(await first).toEqual({ status: 'stopped', finished: [] })
    expect(workers[0].terminated).toBe(true)

    runner.stop()
    expect(await second).toEqual({ status: 'stopped', finished: [] })
    expect(runner.running).toBe(false)
    runner.stop()
  })

  it('ignores anything a worker says after its run has ended', async () => {
    const { workers, createWorker } = standIn()
    const runner = createRunner({ createWorker })
    const result = runner.run(job)
    runner.stop()
    workers[0].say({ type: 'done', reply: { late: true } })

    expect(await result).toEqual({ status: 'stopped', finished: [] })
  })

  it('reports a sandbox that fails, that cannot be made, or that cannot be sent the job', async () => {
    const { workers, createWorker } = standIn()
    const runner = createRunner({ createWorker })

    const crashed = runner.run(job)
    workers[0].onerror({ message: 'boom', preventDefault() {} })
    expect(await crashed).toMatchObject({ status: 'failed' })
    expect((await crashed).message).toContain('boom')

    const refused = runner.run(job)
    workers[1].say({ type: 'done', reply: { failed: 'bad job' } })
    expect(await refused).toEqual({ status: 'failed', message: 'bad job' })

    const missing = createRunner({
      createWorker: () => {
        throw new Error('no workers here')
      },
    }).run(job)
    expect((await missing).message).toContain('no workers here')

    const unsendable = createRunner({
      createWorker: () => ({
        postMessage() {
          throw new Error('cannot clone')
        },
        terminate() {},
      }),
    }).run(job)
    expect((await unsendable).message).toContain('cannot clone')
  })

  it('sends plain data, never the wrapped objects a page holds', () => {
    const wrapped = reactive({ action: 'test', tests: [{ given: { list: [1, 2] } }], value: undefined })
    const copy = plainCopy(wrapped)

    expect(copy).toEqual({ action: 'test', tests: [{ given: { list: [1, 2] } }], value: undefined })
    expect(() => structuredClone(copy)).not.toThrow()
  })
})

describe('the guard', () => {
  /** A fresh realm dressed like a worker: network and storage functions on its global object and its prototype. */
  function workerLikeRealm() {
    const context = vm.createContext({})
    vm.runInContext(
      `const shared = Object.getPrototypeOf(globalThis)
       shared.fetch = function fetch() { return 'fetched' }
       shared.importScripts = function importScripts() {}
       shared.postMessage = function postMessage() {}
       globalThis.XMLHttpRequest = function XMLHttpRequest() {}
       globalThis.WebSocket = function WebSocket() {}
       globalThis.indexedDB = {}
       globalThis.navigator = { storage: {} }
       globalThis.setTimeout = function (handler) { return typeof handler }`,
      context,
    )
    return { context, scope: vm.runInContext('globalThis', context), run: (code) => vm.runInContext(code, context) }
  }

  it('removes the network, storage and messaging, from the global object and from what it inherits', () => {
    const { scope, run } = workerLikeRealm()
    const removed = lockDown(scope)

    for (const name of ['fetch', 'importScripts', 'postMessage', 'XMLHttpRequest', 'WebSocket', 'indexedDB', 'navigator']) {
      expect(removed, name).toContain(name)
      expect(run(`typeof ${name}`), name).toBe('undefined')
      expect(run(`Object.getPrototypeOf(globalThis).${name}`), name).toBeUndefined()
    }
    expect(BLOCKED_GLOBALS.every((name) => run(`typeof globalThis[${JSON.stringify(name)}]`) === 'undefined')).toBe(true)
  })

  it('refuses every way of building code from text', () => {
    const { scope, run } = workerLikeRealm()
    lockDown(scope)

    for (const code of [
      "eval('1')",
      "(0, eval)('1')",
      "new Function('return 1')",
      "Function('return 1')",
      "(function () {}).constructor('return 1')",
      "(async function () {}).constructor('return 1')",
      "(function* () {}).constructor('yield 1')",
      "(async function* () {}).constructor('yield 1')",
      "setTimeout('1')",
    ]) {
      expect(() => run(code), code).toThrow()
    }
  })

  it('leaves ordinary JavaScript working', () => {
    const { scope, run } = workerLikeRealm()
    lockDown(scope)

    expect(run('[3, 1, 2].sort((a, b) => a - b).join()')).toBe('1,2,3')
    expect(run('JSON.stringify({ a: [1] })')).toBe('{"a":[1]}')
    expect(run('(function f(n) { return n <= 1 ? 1 : n * f(n - 1) })(5)')).toBe(120)
    expect(run('typeof setTimeout(() => {})')).toBe('string')
    expect(run('(() => 1) instanceof Function')).toBe(true)
  })

  it('does not stop the runner core, which took what it needed before the guard was applied', () => {
    // The core was loaded with this realm's Function; the guard here works on another realm.
    expect(runJob({ action: 'run', kind: 'script', code: 'console.log(6 * 7)' }).printed).toEqual(['42'])
  })
})
