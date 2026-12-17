// The languages the playground can run. Each one is a sandbox worker that
// speaks the job format of javascript/core.js, and an editor mode. Only
// JavaScript exists today; a Python runner would be a second entry here with
// its own worker, answering the same jobs with the same replies.

export const LANGUAGES = Object.freeze({
  javascript: Object.freeze({
    id: 'javascript',
    label: 'JavaScript',
    /** A fresh sandbox worker. One is made for every run. */
    createWorker: () => new Worker(new URL('./javascript/sandbox.worker.js', import.meta.url), { type: 'module', name: 'playground-sandbox' }),
    /** The editor's support for the language (colouring and indentation). */
    editorSupport: () => import('./javascript/editorLanguage').then(({ javascriptSupport }) => javascriptSupport()),
  }),
})

export const DEFAULT_LANGUAGE = 'javascript'

/** The language with this id, or JavaScript when there is no such language. */
export function languageOf(id = DEFAULT_LANGUAGE) {
  return LANGUAGES[id] ?? LANGUAGES[DEFAULT_LANGUAGE]
}
