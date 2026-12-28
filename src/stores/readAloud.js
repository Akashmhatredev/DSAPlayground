// Reading lessons aloud: the learner's settings, and what is being read now.
//
// A learner asks for one paragraph, or one part of a page, to be read. The
// reader gathers the blocks to read from the page itself (speech/blocks.js),
// says them one after another through the browser's speech
// (speech/engine.js), and marks the block being said with `data-reading` so
// it can be highlighted and kept in view. With "carry on", reaching the end
// goes on into the rest of the page.
//
// The settings (on or off, speed, voice, carry on) are kept on this device
// under "dsa:read-aloud". They are a preference, not progress, so they are not
// part of the progress file. What is being read is never saved.
import { defineStore } from 'pinia'
import { computed, markRaw, onScopeDispose, ref, shallowRef } from 'vue'
import { storage } from '@/services/storage'
import { readableBlocks, splitSentences } from '@/speech/blocks'
import { speechEngine } from '@/speech/engine'
import { canAnimate } from '@/visualizers/motion'

export const READ_ALOUD_KEY = 'read-aloud'
export const READ_ALOUD_VERSION = 1

/** The speeds offered, as multiples of the voice's normal speed. */
export const RATES = Object.freeze([0.5, 0.75, 1, 1.25, 1.5, 1.75, 2])

/** What "Try this voice" says. */
export const SAMPLE = 'This is how the lessons will sound, with this voice, at this speed.'

/** The language lessons are written in, for voices that do not say their own. */
export const LANGUAGE = 'en-GB'

/** The attribute that marks the block being read. */
export const READING_MARK = 'data-reading'

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

/** Settings with nothing chosen yet. */
export function defaultSettings() {
  return { enabled: false, rate: 1, voice: null, carryOn: false }
}

/** Saved settings, cleaned: anything that does not fit is put back to its default. */
export function cleanSettings(raw) {
  const source = isRecord(raw) ? raw : {}
  const defaults = defaultSettings()
  return {
    enabled: typeof source.enabled === 'boolean' ? source.enabled : defaults.enabled,
    rate: RATES.includes(source.rate) ? source.rate : defaults.rate,
    voice: typeof source.voice === 'string' && source.voice.length <= 300 ? source.voice : null,
    carryOn: typeof source.carryOn === 'boolean' ? source.carryOn : defaults.carryOn,
  }
}

/**
 * The voices in the order they are offered: English first (British English
 * first of all), then the rest, each group by name. `online` marks voices the
 * browser says are not on the device, which send the text to a speech service.
 */
export function orderVoices(voices) {
  const rank = (voice) => (voice.lang?.toLowerCase().startsWith('en-gb') ? 0 : voice.lang?.toLowerCase().startsWith('en') ? 1 : 2)
  return [...voices]
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))
    .map((voice) => ({ id: voice.voiceURI, name: voice.name, lang: voice.lang, online: voice.localService === false, voice }))
}

/** The voice used when the learner has not chosen one: an English voice on the device, if there is one. */
export function defaultVoice(voices) {
  const ordered = orderVoices(voices)
  return (ordered.find((option) => !option.online && option.lang?.toLowerCase().startsWith('en')) ?? ordered.find((option) => option.lang?.toLowerCase().startsWith('en')) ?? null)?.voice ?? null
}

export const useReadAloudStore = defineStore('readAloud', () => {
  const engine = speechEngine()
  const supported = engine.supported

  // ------------------------------------------------------------- settings

  const settings = ref(defaultSettings())

  function load() {
    settings.value = cleanSettings(storage.read(READ_ALOUD_KEY, { version: READ_ALOUD_VERSION }).data)
  }

  function save() {
    storage.write(READ_ALOUD_KEY, settings.value, { version: READ_ALOUD_VERSION })
  }

  load()
  onScopeDispose(storage.subscribe(READ_ALOUD_KEY, load))

  // The browser's voices are native objects: they are kept as they are, never
  // wrapped by Vue, because an utterance accepts only the real voice.
  const voices = shallowRef([])
  const loadVoices = () => {
    voices.value = markRaw(engine.voices().map((voice) => markRaw(voice)))
  }
  loadVoices()
  onScopeDispose(engine.onVoicesChanged(loadVoices))

  const voiceOptions = computed(() => orderVoices(voices.value))
  const voice = computed(() => voices.value.find((candidate) => candidate.voiceURI === settings.value.voice) ?? defaultVoice(voices.value))

  // ------------------------------------------------------------ playback

  /** 'idle', 'speaking' or 'paused'. */
  const status = ref('idle')
  /** The blocks being read, [{ element, text }], kept as they are. */
  const queue = shallowRef([])
  const position = ref(0)
  /** What the reading was started from: the paragraph or part whose button was pressed. */
  const origin = shallowRef(null)

  // Every start of a block gets a new number. The browser reports the end of
  // speech it was told to drop as well, a moment later; those reports carry
  // an old number and are ignored.
  let run = 0
  let marked = null

  function mark(element) {
    marked?.removeAttribute(READING_MARK)
    marked = element ?? null
    if (!marked) return
    marked.setAttribute(READING_MARK, '')
    marked.scrollIntoView?.({ block: 'nearest', behavior: canAnimate() ? 'smooth' : 'auto' })
  }

  function finish() {
    run += 1
    mark(null)
    queue.value = []
    position.value = 0
    origin.value = null
    status.value = 'idle'
  }

  /** At the end of the queue: carry on into the rest of the page, or stop. */
  function reachedEnd() {
    const last = queue.value.at(-1)?.element
    if (settings.value.carryOn && last?.isConnected) {
      const more = readableBlocks(pageOf(last), { after: last })
      if (more.length > 0) {
        queue.value = [...queue.value, ...more]
        position.value += 1
        return sayCurrent()
      }
    }
    finish()
  }

  function sayCurrent() {
    run += 1
    const token = run
    const block = queue.value[position.value]
    if (!block || !block.element.isConnected) return finish()
    mark(block.element)
    status.value = 'speaking'

    const pieces = splitSentences(block.text)
    let piece = 0
    const sayPiece = () => {
      engine.speak({
        text: pieces[piece],
        voice: voice.value,
        rate: settings.value.rate,
        lang: LANGUAGE,
        onend: () => {
          if (token !== run) return
          piece += 1
          if (piece < pieces.length) return sayPiece()
          if (position.value < queue.value.length - 1) {
            position.value += 1
            return sayCurrent()
          }
          reachedEnd()
        },
        onerror: (event) => {
          if (token !== run) return
          // Speech that was cut short on purpose is not a failure.
          if (event?.error === 'interrupted' || event?.error === 'canceled') return
          finish()
        },
      })
    }
    sayPiece()
  }

  /**
   * Starts reading these blocks from the first. `from` is the element the
   * learner asked to hear. Returns false when there is nothing to read.
   */
  function start(blocks, from = null) {
    if (!supported) return false
    stop()
    if (blocks.length === 0) return false
    queue.value = blocks
    position.value = 0
    origin.value = from
    // A browser left paused would stay silent: make sure it is not.
    engine.resume()
    sayCurrent()
    return true
  }

  /** The page an element belongs to: what carrying on reads through. */
  const pageOf = (element) => element.closest('main') ?? element.ownerDocument.body

  /** Reads the blocks of one element: a paragraph, a list item, one part of an answer. */
  const readHere = (element) => start(readableBlocks(element), element)

  /** Reads a whole part of a page, heading first. */
  const readPart = (section) => start(readableBlocks(section), section)

  /** Says the current block again from its start, with the settings as they are now. */
  function restart() {
    if (status.value === 'idle') return
    engine.cancel()
    engine.resume()
    sayCurrent()
  }

  function goTo(index) {
    if (status.value === 'idle' || index < 0 || index >= queue.value.length) return false
    position.value = index
    restart()
    return true
  }

  /** The next block, or the end of reading after the last. */
  function next() {
    if (status.value === 'idle') return false
    if (position.value < queue.value.length - 1) return goTo(position.value + 1)
    engine.cancel()
    reachedEnd()
    return true
  }

  /** The block before, or the start of this one when it is the first. */
  const previous = () => goTo(Math.max(0, position.value - 1))

  function pause() {
    if (status.value !== 'speaking') return
    engine.pause()
    status.value = 'paused'
  }

  function resume() {
    if (status.value !== 'paused') return
    engine.resume()
    status.value = 'speaking'
  }

  /** Stops reading at once. */
  function stop() {
    if (status.value === 'idle' && !marked) return
    engine.cancel()
    finish()
  }

  // ------------------------------------------------------ changing settings

  function change(values) {
    settings.value = { ...settings.value, ...values }
    save()
  }

  /** Turns reading aloud on or off. Off stops any reading. */
  function setEnabled(enabled) {
    change({ enabled: Boolean(enabled) })
    if (!enabled) stop()
  }

  /** A new speed, heard from the start of the block being read. */
  function setRate(rate) {
    if (!RATES.includes(rate)) return
    change({ rate })
    restart()
  }

  /** A new voice, heard from the start of the block being read. */
  function setVoice(id) {
    change({ voice: id || null })
    restart()
  }

  /** Whether reading goes on into the rest of the page. Takes effect at the end of what is being read. */
  const setCarryOn = (carryOn) => change({ carryOn: Boolean(carryOn) })

  /**
   * Says a short sample with the chosen voice and speed, so the learner can
   * try them before reading. Anything being read stops first.
   */
  function preview() {
    if (!supported) return false
    stop()
    run += 1
    engine.cancel()
    engine.resume()
    engine.speak({ text: SAMPLE, voice: voice.value, rate: settings.value.rate, lang: LANGUAGE, onend: () => {}, onerror: () => {} })
    return true
  }

  // --------------------------------------------------------------- views

  const current = computed(() => queue.value[position.value] ?? null)

  /** The heading of the part the current block belongs to, for the player. */
  const partTitle = computed(() => {
    const element = current.value?.element
    const section = element?.closest('section')
    const heading = section?.querySelector('h2, h1') ?? element?.closest('article, main')?.querySelector('h1')
    return heading?.textContent.replace(/\s+/g, ' ').trim() ?? ''
  })

  /** True when the block being read is, or is inside, this element. */
  const isReading = (element) => Boolean(element && current.value && (element === current.value.element || element.contains(current.value.element)))

  /** True when the reading going on was started from this element's button. */
  const isFrom = (element) => Boolean(element && status.value !== 'idle' && origin.value === element)

  return {
    supported,
    settings,
    voiceOptions,
    voice,
    status,
    queue,
    position,
    current,
    partTitle,
    isReading,
    isFrom,
    start,
    readHere,
    readPart,
    next,
    previous,
    pause,
    resume,
    stop,
    setEnabled,
    setRate,
    setVoice,
    setCarryOn,
    preview,
  }
})
