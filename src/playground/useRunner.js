// A runner for a component: created the first time code is run, stopped when
// the component goes away. Tests swap the real runner (which needs Web
// Workers) for their own by providing RUNNER_FACTORY.
import { inject, onBeforeUnmount, ref } from 'vue'
import { languageOf } from './languages'
import { createRunner } from './runner'

export const RUNNER_FACTORY = Symbol('runner factory')

export const defaultRunnerFactory = (language) => createRunner({ createWorker: languageOf(language).createWorker })

/** How a measured time is written: "under 0.1 ms", "0.4 ms", "12 ms", "1.25 s". */
export function formatTime(milliseconds) {
  if (!Number.isFinite(milliseconds)) return 'not measured'
  if (milliseconds < 0.1) return 'under 0.1 ms'
  if (milliseconds < 10) return `${milliseconds.toFixed(1)} ms`
  if (milliseconds < 1000) return `${Math.round(milliseconds)} ms`
  return `${(milliseconds / 1000).toFixed(2)} s`
}

/**
 * `busy` is 'run' or 'test' while something runs, and null otherwise.
 * `execute(job, { onProgress })` resolves to what runner.js describes.
 */
export function useRunner(language = 'javascript') {
  const factory = inject(RUNNER_FACTORY, defaultRunnerFactory)
  const busy = ref(null)
  let runner = null
  let latest = 0

  async function execute(job, options = {}) {
    runner ??= factory(language)
    latest += 1
    const ticket = latest
    busy.value = job.action
    try {
      return await runner.run(job, options)
    } finally {
      // A run replaced by a newer one must not mark the newer one as finished.
      if (ticket === latest) busy.value = null
    }
  }

  function stop() {
    runner?.stop()
  }

  onBeforeUnmount(stop)

  return { busy, execute, stop }
}
