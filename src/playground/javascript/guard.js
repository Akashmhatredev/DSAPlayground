// The guard: what is taken away from a learner's code before it runs.
//
// Learner code runs in a Web Worker. A worker already has no page: no
// `document`, no `window`, no `localStorage`, no cookies. What it does have
// is a way out to the network and to the site's other storage, and those are
// removed here:
//
//   network         fetch, XMLHttpRequest, WebSocket, EventSource, WebTransport,
//                   importScripts, and the nested workers that could fetch for it
//   storage         indexedDB, caches, navigator (storage, locks and devices)
//   other pages     BroadcastChannel, postMessage, Notification
//   building code   eval, the Function constructors and setTimeout with a
//                   string. These could rebuild `import(...)`, which the runner
//                   refuses when it reads the code (see source.js) but could
//                   not see in a string built while the code runs.
//
// Each name is removed from the global object and from every object it
// inherits from, so it cannot be fetched back through a prototype.
//
// The guard is applied once, to a fresh worker, just before the learner's
// code runs; the runner's own code has already taken what it needs.

/** Global names that learner code may not use. */
export const BLOCKED_GLOBALS = Object.freeze([
  'fetch',
  'XMLHttpRequest',
  'WebSocket',
  'WebSocketStream',
  'WebTransport',
  'EventSource',
  'importScripts',
  'Worker',
  'SharedWorker',
  'BroadcastChannel',
  'indexedDB',
  'caches',
  'navigator',
  'Notification',
  'cookieStore',
  'postMessage',
  'close',
  'requestFileSystem',
  'webkitRequestFileSystem',
  'requestFileSystemSync',
  'webkitRequestFileSystemSync',
])

/** Removes a name from an object and from everything it inherits from. Returns true when it is gone. */
function removeEverywhere(scope, name) {
  let target = scope
  while (target !== null && target !== undefined) {
    const descriptor = Object.getOwnPropertyDescriptor(target, name)
    if (descriptor && !Reflect.deleteProperty(target, name)) {
      // A property that cannot be deleted is overwritten with nothing instead.
      try {
        Object.defineProperty(target, name, { value: undefined, writable: false, configurable: false })
      } catch {
        if (descriptor.writable) target[name] = undefined
      }
    }
    target = Object.getPrototypeOf(target)
  }
  return scope[name] === undefined
}

function blocked(what) {
  return function () {
    throw new EvalError(`${what} is not available in the playground. Write the code itself instead of building it from text.`)
  }
}

/** Replaces the `constructor` of a family of functions, and the global name for it, with one that refuses. */
function blockConstructor(scope, prototype, globalName, label) {
  if (!prototype) return
  const refuse = blocked(label)
  refuse.prototype = prototype
  Object.defineProperty(prototype, 'constructor', { value: refuse, writable: false, configurable: false, enumerable: false })
  if (globalName) Object.defineProperty(scope, globalName, { value: refuse, writable: false, configurable: false, enumerable: false })
}

/** Timers keep working, but only with a function: setTimeout('code') would build code from text. */
function functionsOnly(scope, name) {
  const original = scope[name]
  if (typeof original !== 'function') return
  const safe = function (handler, ...rest) {
    if (typeof handler !== 'function') throw new TypeError(`${name} needs a function in the playground, not text.`)
    return Reflect.apply(original, scope, [handler, ...rest])
  }
  removeEverywhere(scope, name)
  Object.defineProperty(scope, name, { value: safe, writable: false, configurable: false })
}

/**
 * Applies the guard to a global object (`self` in the worker). Returns the
 * names that are now out of reach, for checking.
 */
export function lockDown(scope) {
  // The families of function constructors, found before eval is taken away.
  const evaluate = scope.eval
  const prototypeOf = (source) => {
    try {
      return Object.getPrototypeOf(evaluate(source))
    } catch {
      return null
    }
  }
  const families = [
    [scope.Function?.prototype, 'Function', 'new Function'],
    [prototypeOf('(async function () {})'), null, 'An async function built from text'],
    [prototypeOf('(function* () {})'), null, 'A generator function built from text'],
    [prototypeOf('(async function* () {})'), null, 'An async generator function built from text'],
  ]

  const removed = BLOCKED_GLOBALS.filter((name) => removeEverywhere(scope, name))

  for (const name of ['setTimeout', 'setInterval']) functionsOnly(scope, name)
  for (const [prototype, globalName, label] of families) blockConstructor(scope, prototype, globalName, label)
  removeEverywhere(scope, 'eval')
  Object.defineProperty(scope, 'eval', { value: blocked('eval'), writable: false, configurable: false })

  return removed
}
