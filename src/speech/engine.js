// The browser's speech, behind the few calls the reader needs.
//
// Reading aloud uses the Web Speech API that browsers build in
// (`speechSynthesis`): the voices are the device's own, or, for voices a
// browser marks as not local, its online speech service. Nothing else is
// fetched. Tests replace the engine with setSpeechEngine(), since jsdom has
// no speech at all.

/**
 * An engine over a window's speechSynthesis. `supported` is false where the
 * browser cannot speak; every other call then does nothing.
 */
export function browserEngine(win = globalThis.window) {
  const synth = win?.speechSynthesis
  const Utterance = win?.SpeechSynthesisUtterance
  const supported = Boolean(synth && typeof Utterance === 'function')

  return {
    supported,

    /** The voices the browser offers. Some browsers list them only after `voiceschanged`. */
    voices: () => (supported ? synth.getVoices() : []),

    /** Calls `listener` when the list of voices changes. Returns a function that stops listening. */
    onVoicesChanged(listener) {
      if (!supported || typeof synth.addEventListener !== 'function') return () => {}
      synth.addEventListener('voiceschanged', listener)
      return () => synth.removeEventListener('voiceschanged', listener)
    },

    /** Says `text`. `onend` follows when it has been said; `onerror` when it could not be. */
    speak({ text, voice = null, rate = 1, lang = 'en-GB', onend, onerror }) {
      if (!supported) return
      const utterance = new Utterance(text)
      if (voice) utterance.voice = voice
      utterance.lang = voice?.lang || lang
      utterance.rate = rate
      utterance.onend = onend
      utterance.onerror = onerror
      synth.speak(utterance)
    },

    pause: () => supported && synth.pause(),
    resume: () => supported && synth.resume(),
    /** Stops at once, and forgets anything waiting to be said. */
    cancel: () => supported && synth.cancel(),
  }
}

let engine = null

/** The engine the app uses: the browser's, made the first time it is asked for. */
export function speechEngine() {
  engine ??= browserEngine()
  return engine
}

/** Puts another engine in place (tests), or the browser's again with null. */
export function setSpeechEngine(next) {
  engine = next
}
