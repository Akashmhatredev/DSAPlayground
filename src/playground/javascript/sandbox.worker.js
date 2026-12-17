// The sandbox: a Web Worker that runs one job of learner code and ends.
//
// The page starts a fresh worker for every run (see ../runner.js), so nothing
// one run does can affect the next, and a run that takes too long is stopped
// by ending its worker. The order here matters:
//
//   1. this file loads the runner core, which takes the functions it needs;
//   2. the first message is the job: the guard then removes the network,
//      storage and code-building functions from the worker (see guard.js);
//   3. the job runs, and its results are posted back.
import { runJob } from './core'
import { lockDown } from './guard'

const send = self.postMessage.bind(self)

self.onmessage = (event) => {
  self.onmessage = null
  lockDown(self)
  send({ type: 'started' })

  let reply
  try {
    reply = runJob(event.data, { onProgress: (result) => send({ type: 'progress', result }) })
  } catch (error) {
    // Only a job the page built wrongly ends up here, never the learner's code.
    reply = { failed: String(error?.message ?? error) }
  }

  try {
    send({ type: 'done', reply })
  } catch {
    send({ type: 'done', reply: { failed: 'The result could not be sent back to the page.' } })
  }
}
