// Running learner code from the page.
//
// A runner sends one job at a time to a fresh sandbox worker and waits for the
// reply. The worker says when it has started the learner's code; from then on
// the code has TIME_LIMIT_MS to finish. If it has not, the worker is ended:
// that is the only way to stop a loop that never ends, and it leaves the page
// untouched. A run can also be stopped by hand, or replaced by a new run.
//
// What a run resolves to:
//   { status: 'done', reply }         the job ran; reply is what core.js returned
//   { status: 'timeout', limit, finished }   the code ran out of time
//   { status: 'stopped', finished }   stopped by hand, or replaced by another run
//   { status: 'failed', message }     the sandbox itself could not run the job
// `finished` holds the results of the tests that ended before the stop.

/** How long learner code may run, in milliseconds. */
export const TIME_LIMIT_MS = 3000

/** How long a new sandbox may take to start before the run is given up. */
export const START_LIMIT_MS = 15000

/**
 * A plain copy of a job: lists, objects and plain values only. Data that
 * comes from a page is often wrapped by Vue to track changes, and a wrapped
 * object cannot be posted to a worker.
 */
export function plainCopy(value) {
  if (Array.isArray(value)) return value.map(plainCopy)
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(Object.keys(value).map((key) => [key, plainCopy(value[key])]))
  }
  return value
}

/**
 * Creates a runner. `createWorker` makes a new sandbox worker; the timer
 * functions can be replaced in tests.
 */
export function createRunner({ createWorker, timeLimit = TIME_LIMIT_MS, startLimit = START_LIMIT_MS, setTimer = setTimeout, clearTimer = clearTimeout }) {
  let current = null

  function run(job, { onProgress } = {}) {
    stop()

    return new Promise((resolve) => {
      const finished = []
      let worker
      let timer = null
      let settled = false

      function end(outcome) {
        if (settled) return
        settled = true
        clearTimer(timer)
        try {
          worker?.terminate()
        } catch {
          // A worker that is already gone needs no ending.
        }
        if (current?.end === end) current = null
        resolve(outcome)
      }

      try {
        worker = createWorker()
      } catch (error) {
        end({ status: 'failed', message: `The sandbox could not be started: ${error?.message ?? error}` })
        return
      }

      current = { end, finished }
      timer = setTimer(() => end({ status: 'failed', message: 'The sandbox did not start in time. Reload the page and try again.' }), startLimit)

      worker.onmessage = ({ data }) => {
        if (settled || !data) return
        if (data.type === 'started') {
          clearTimer(timer)
          timer = setTimer(() => end({ status: 'timeout', limit: timeLimit, finished: [...finished] }), timeLimit)
        } else if (data.type === 'progress') {
          finished.push(data.result)
          onProgress?.(data.result)
        } else if (data.type === 'done') {
          end(data.reply?.failed ? { status: 'failed', message: data.reply.failed } : { status: 'done', reply: data.reply })
        }
      }
      worker.onerror = (event) => {
        event?.preventDefault?.()
        end({ status: 'failed', message: `The sandbox stopped unexpectedly${event?.message ? `: ${event.message}` : '.'}` })
      }
      worker.onmessageerror = () => end({ status: 'failed', message: 'A message from the sandbox could not be read.' })

      try {
        worker.postMessage(plainCopy(job))
      } catch (error) {
        end({ status: 'failed', message: `The code could not be handed to the sandbox: ${error?.message ?? error}` })
      }
    })
  }

  /** Stops the run in progress, if there is one. Its promise resolves as 'stopped'. */
  function stop() {
    if (current) current.end({ status: 'stopped', finished: [...current.finished] })
  }

  return {
    run,
    stop,
    /** True while a run is in progress. */
    get running() {
      return current !== null
    },
  }
}
