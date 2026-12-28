// Reading aloud: what is read from a page, how text is split, the reader with
// a stand-in speech engine (jsdom cannot speak), and the buttons and player.
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import LessonPart from '@/components/lesson/LessonPart.vue'
import ProseBlocks from '@/components/lesson/ProseBlocks.vue'
import ReadAloudBar from '@/components/readAloud/ReadAloudBar.vue'
import ReadAloudPanel from '@/components/readAloud/ReadAloudPanel.vue'
import ReadAloudToggle from '@/components/readAloud/ReadAloudToggle.vue'
import { storage } from '@/services/storage'
import { readableBlocks, readableText, splitSentences } from '@/speech/blocks'
import { browserEngine, setSpeechEngine } from '@/speech/engine'
import { RATES, READ_ALOUD_KEY, READING_MARK, SAMPLE, cleanSettings, defaultVoice, orderVoices, useReadAloudStore } from '@/stores/readAloud'
import { routerAt } from './helpers'

enableAutoUnmount(afterEach)

/** A speech engine that says nothing, keeps what it was asked to say, and lets the test say when speech ends. */
function fakeEngine({ supported = true, voices = [] } = {}) {
  const engine = {
    supported,
    said: [],
    calls: [],
    voices: () => voices,
    onVoicesChanged: () => () => {},
    speak(utterance) {
      engine.said.push(utterance)
    },
    pause: () => engine.calls.push('pause'),
    resume: () => engine.calls.push('resume'),
    cancel() {
      engine.calls.push('cancel')
      // A browser reports speech it drops as interrupted.
      engine.said.at(-1)?.onerror?.({ error: 'interrupted' })
    },
    /** The last piece asked for has been said. */
    end() {
      engine.said.at(-1).onend()
    },
    get texts() {
      return engine.said.map((utterance) => utterance.text)
    },
  }
  return engine
}

const voice = (name, lang, localService = true) => ({ name, lang, localService, voiceURI: `${name}-${lang}` })

let engine
beforeEach(() => {
  localStorage.clear()
  document.body.innerHTML = ''
  engine = fakeEngine({ voices: [voice('Online Anna', 'en-GB', false), voice('Daniel', 'en-GB'), voice('Amélie', 'fr-FR'), voice('Samantha', 'en-US')] })
  setSpeechEngine(engine)
  setActivePinia(createPinia())
})
afterEach(() => {
  setSpeechEngine(null)
  localStorage.clear()
})

/** Puts markup in the document, as a page would have it. */
function page(html) {
  const main = document.createElement('main')
  main.innerHTML = html
  document.body.append(main)
  return main
}

const LESSON = `
  <section id="why">
    <header><span aria-hidden="true">02</span><h2>Why it exists</h2><button>Read aloud</button></header>
    <p>First paragraph, with <code>scores[2]</code> in it.</p>
    <p><button aria-label="Read this paragraph aloud"><svg></svg></button>Second paragraph.<span class="sr-only"> hidden words</span></p>
    <figure class="code-block"><figcaption>Model answer</figcaption><pre><code>const x = 1</code></pre></figure>
    <p class="block-caption">Prints 1.</p>
    <table><tr><td>A table cell</td></tr></table>
    <ul><li><p>A point made of a paragraph.</p></li><li>A short point.</li></ul>
    <details><summary>Show the answer</summary><p>Folded away.</p></details>
    <div class="viz"><p>Step 3 of 9</p></div>
    <p>   </p>
  </section>
  <section id="analogy">
    <h2>An everyday picture</h2>
    <p>Lockers in a row.</p>
  </section>`

describe('what is read', () => {
  it('reads headings, paragraphs, points and captions in page order, and nothing else', () => {
    const main = page(LESSON)

    expect(readableBlocks(main).map((block) => block.text)).toEqual([
      'Why it exists',
      'First paragraph, with scores[2] in it.',
      'Second paragraph.',
      'Prints 1.',
      'A point made of a paragraph.',
      'A short point.',
      'An everyday picture',
      'Lockers in a row.',
    ])
  })

  it('says the words shown, without button labels, drawings or hidden text', () => {
    const main = page(LESSON)
    expect(readableText(main.querySelectorAll('p')[1])).toBe('Second paragraph.')
  })

  it('reads an open disclosure', () => {
    const main = page(LESSON)
    main.querySelector('details').setAttribute('open', '')
    expect(readableBlocks(main).map((block) => block.text)).toContain('Folded away.')
  })

  it('starts from an element, or after one', () => {
    const main = page(LESSON)
    const analogy = main.querySelector('#analogy')

    expect(readableBlocks(main, { from: analogy }).map((block) => block.text)).toEqual(['An everyday picture', 'Lockers in a row.'])
    expect(readableBlocks(main, { after: main.querySelector('#why') }).map((block) => block.text)).toEqual(['An everyday picture', 'Lockers in a row.'])
    expect(readableBlocks(main.querySelector('p'))).toHaveLength(1)
  })

  it('splits long text between sentences, and very long sentences between words', () => {
    const short = 'One sentence. Another one.'
    expect(splitSentences(short)).toEqual([short])

    const long = Array.from({ length: 12 }, (unused, index) => `Sentence number ${index + 1} says a little about arrays.`).join(' ')
    const pieces = splitSentences(long, 120)
    expect(pieces.length).toBeGreaterThan(3)
    expect(pieces.every((piece) => piece.length <= 120 && /[.]$/.test(piece))).toBe(true)
    expect(pieces.join(' ')).toBe(long)

    const endless = `${'word '.repeat(80).trim()}.`
    const cut = splitSentences(endless, 100)
    expect(cut.every((piece) => piece.length <= 100 && piece.length > 0)).toBe(true)
    expect(cut.join(' ')).toBe(endless)
  })
})

describe('the reader', () => {
  it('reads a part block by block, highlighting each, and stops at its end', () => {
    const main = page(LESSON)
    const reader = useReadAloudStore()

    expect(reader.readPart(main.querySelector('#analogy'))).toBe(true)
    expect(engine.texts).toEqual(['An everyday picture'])
    expect(main.querySelector('#analogy h2').hasAttribute(READING_MARK)).toBe(true)
    expect(reader.status).toBe('speaking')

    engine.end()
    expect(engine.texts.at(-1)).toBe('Lockers in a row.')
    expect(main.querySelector('#analogy h2').hasAttribute(READING_MARK)).toBe(false)
    expect(main.querySelector('#analogy p').hasAttribute(READING_MARK)).toBe(true)

    engine.end()
    expect(reader.status).toBe('idle')
    expect(main.querySelectorAll(`[${READING_MARK}]`)).toHaveLength(0)
    expect(engine.texts).toHaveLength(2)
  })

  it('says a long paragraph in pieces, keeping it highlighted throughout', () => {
    const text = Array.from({ length: 10 }, (unused, index) => `This is sentence ${index + 1} of a long paragraph about loops.`).join(' ')
    const main = page(`<p>${text}</p><p>After.</p>`)
    const reader = useReadAloudStore()
    reader.readHere(main.querySelector('p'))

    const first = main.querySelector('p')
    while (engine.texts.at(-1) !== 'After.' && reader.status !== 'idle') {
      expect(first.hasAttribute(READING_MARK)).toBe(true)
      engine.end()
    }
    expect(engine.texts.length).toBeGreaterThan(2)
    expect(engine.texts.join(' ')).toBe(text)
    expect(reader.status).toBe('idle')
  })

  it('goes to the next and the previous block, and restarts the first', () => {
    const main = page(LESSON)
    const reader = useReadAloudStore()
    reader.readPart(main.querySelector('#why'))

    reader.next()
    expect(engine.texts.at(-1)).toBe('First paragraph, with scores[2] in it.')
    reader.previous()
    expect(engine.texts.at(-1)).toBe('Why it exists')
    reader.previous()
    expect(engine.texts.at(-1)).toBe('Why it exists')
    expect(reader.position).toBe(0)
  })

  it('ends after the last block when told to go on', () => {
    const main = page(LESSON)
    const reader = useReadAloudStore()
    reader.readHere(main.querySelector('#analogy p'))
    reader.next()
    expect(reader.status).toBe('idle')
  })

  it('pauses and carries on', () => {
    const main = page(LESSON)
    const reader = useReadAloudStore()
    reader.readHere(main.querySelector('p'))

    reader.pause()
    expect(reader.status).toBe('paused')
    expect(engine.calls.at(-1)).toBe('pause')
    reader.resume()
    expect(reader.status).toBe('speaking')
    expect(engine.calls.at(-1)).toBe('resume')
  })

  it('stops at once, and ignores the end of speech that was dropped', () => {
    const main = page(LESSON)
    const reader = useReadAloudStore()
    reader.readPart(main.querySelector('#why'))
    const dropped = engine.said.at(-1)

    reader.stop()
    expect(engine.calls).toContain('cancel')
    expect(reader.status).toBe('idle')
    dropped.onend()
    expect(engine.texts).toHaveLength(1)
    expect(main.querySelectorAll(`[${READING_MARK}]`)).toHaveLength(0)
  })

  it('carries on into the rest of the page when asked, and not otherwise', () => {
    const main = page(LESSON)
    const reader = useReadAloudStore()

    reader.readHere(main.querySelector('ul li:last-child'))
    engine.end()
    expect(reader.status).toBe('idle')

    reader.setCarryOn(true)
    reader.readHere(main.querySelector('ul li:last-child'))
    engine.end()
    expect(engine.texts.at(-1)).toBe('An everyday picture')
    engine.end()
    expect(engine.texts.at(-1)).toBe('Lockers in a row.')
  })

  it('hears a new speed or voice from the start of the block being read', () => {
    const main = page(LESSON)
    const reader = useReadAloudStore()
    reader.readHere(main.querySelector('#analogy p'))
    expect(engine.said.at(-1)).toMatchObject({ rate: 1, voice: { name: 'Daniel' } })

    reader.setRate(1.5)
    expect(engine.said.at(-1)).toMatchObject({ text: 'Lockers in a row.', rate: 1.5 })
    reader.setVoice('Samantha-en-US')
    expect(engine.said.at(-1)).toMatchObject({ text: 'Lockers in a row.', voice: { name: 'Samantha' } })
    reader.setRate(3)
    expect(reader.settings.rate).toBe(1.5)
  })

  it('keeps its settings on the device, and turning it off stops any reading', () => {
    const main = page(LESSON)
    const reader = useReadAloudStore()
    reader.setEnabled(true)
    reader.setRate(1.25)
    reader.readHere(main.querySelector('p'))
    reader.setEnabled(false)

    expect(reader.status).toBe('idle')
    expect(storage.read(READ_ALOUD_KEY).data).toEqual({ enabled: false, rate: 1.25, voice: null, carryOn: false })
    setActivePinia(createPinia())
    expect(useReadAloudStore().settings.rate).toBe(1.25)
  })

  it('cleans settings it cannot trust', () => {
    expect(cleanSettings({ enabled: 'yes', rate: 9, voice: 4, carryOn: true })).toEqual({ enabled: false, rate: 1, voice: null, carryOn: true })
    expect(cleanSettings({ rate: 2 }).rate).toBe(2)
  })

  it('offers English voices first, marks online ones, and picks an English voice on the device', () => {
    const voices = engine.voices()
    expect(orderVoices(voices).map((option) => `${option.name}${option.online ? ' (online)' : ''}`)).toEqual(['Daniel', 'Online Anna (online)', 'Samantha', 'Amélie'])
    expect(defaultVoice(voices).name).toBe('Daniel')
    expect(defaultVoice([voice('Amélie', 'fr-FR')])).toBeNull()
  })

  it('does nothing in a browser that cannot speak', () => {
    setSpeechEngine(fakeEngine({ supported: false }))
    setActivePinia(createPinia())
    const main = page(LESSON)
    const reader = useReadAloudStore()

    expect(reader.supported).toBe(false)
    expect(reader.readHere(main.querySelector('p'))).toBe(false)
    expect(browserEngine({}).supported).toBe(false)
  })
})

describe('the switch, the speaker buttons and the player', () => {
  async function mountLesson() {
    const router = await routerAt('/learn/arrays-intro')
    const pinia = createPinia()
    setActivePinia(pinia)
    const wrapper = mount(
      {
        components: { LessonPart, ProseBlocks, ReadAloudToggle, ReadAloudBar, ReadAloudPanel },
        template: `<main>
          <ReadAloudToggle />
          <ReadAloudPanel />
          <LessonPart :part="{ id: 'why', title: 'Why it exists', number: '02' }">
            <ProseBlocks :blocks="['Arrays keep values in a row.', { type: 'list', items: ['First point.', 'Second point.'] }, { type: 'callout', kind: 'note', text: 'A note worth hearing.' }]" />
          </LessonPart>
          <ReadAloudBar />
        </main>`,
      },
      { attachTo: document.body, global: { plugins: [pinia, router] } },
    )
    await flushPromises()
    return { wrapper, router }
  }

  it('shows no speaker buttons until reading aloud is turned on', async () => {
    const { wrapper } = await mountLesson()
    expect(wrapper.findAll('.listen')).toHaveLength(0)

    await wrapper.find('.read-toggle button').trigger('click')
    expect(wrapper.find('.read-toggle button').attributes('aria-pressed')).toBe('true')
    // One for the part, one for the paragraph, one for each point and one for the note.
    expect(wrapper.findAll('.listen')).toHaveLength(5)
    expect(wrapper.find('.read-toggle [role="status"]').text()).toContain('Reading aloud is on')
  })

  it('reads a paragraph without its button, and a whole part from its heading', async () => {
    const { wrapper } = await mountLesson()
    await wrapper.find('.read-toggle button').trigger('click')

    await wrapper.find('p .listen').trigger('click')
    expect(engine.texts).toEqual(['Arrays keep values in a row.'])
    expect(wrapper.find('p .listen').attributes('aria-label')).toBe('Stop reading aloud')

    await wrapper.find('.part-head .listen').trigger('click')
    expect(engine.texts.slice(1)).toEqual(['Why it exists'])
    for (let block = 0; block < 6; block += 1) engine.end()
    // A note is read with its label, as it is shown.
    expect(engine.texts.slice(1)).toEqual(['Why it exists', 'Arrays keep values in a row.', 'First point.', 'Second point.', 'Note', 'A note worth hearing.'])
    expect(useReadAloudStore().status).toBe('idle')
  })

  it('stops when the speaker button of what is being read is pressed again', async () => {
    const { wrapper } = await mountLesson()
    await wrapper.find('.read-toggle button').trigger('click')
    await wrapper.find('li .listen').trigger('click')
    await wrapper.find('li .listen').trigger('click')
    expect(useReadAloudStore().status).toBe('idle')
  })

  it('keeps a part’s button a speaker while one of its paragraphs is read, and reads the part when pressed', async () => {
    const { wrapper } = await mountLesson()
    await wrapper.find('.read-toggle button').trigger('click')
    await wrapper.find('p .listen').trigger('click')

    const part = wrapper.find('.part-head .listen')
    expect(part.attributes('aria-label')).toBe('Read “Why it exists” aloud')
    await part.trigger('click')
    expect(engine.texts.at(-1)).toBe('Why it exists')
    expect(wrapper.find('.part-head .listen').attributes('aria-label')).toBe('Stop reading aloud')
  })

  it('shows the player while reading, with controls that work', async () => {
    const { wrapper } = await mountLesson()
    await wrapper.find('.read-toggle button').trigger('click')
    expect(wrapper.find('.reading').exists()).toBe(false)

    await wrapper.find('.part-head .listen').trigger('click')
    const bar = wrapper.find('.reading')
    expect(bar.text()).toContain('Reading aloud')
    expect(bar.find('.reading-where').text()).toBe('Why it exists: paragraph 1 of 6')

    await bar.findAll('button').find((button) => button.text() === 'Next').trigger('click')
    expect(engine.texts.at(-1)).toBe('Arrays keep values in a row.')
    await bar.findAll('button').find((button) => button.text() === 'Pause').trigger('click')
    expect(wrapper.find('.reading-state').text()).toBe('Paused')
    await wrapper.find('.reading').findAll('button').find((button) => button.text() === 'Carry on').trigger('click')
    await wrapper.find('.reading select').setValue('1.25')
    expect(engine.said.at(-1).rate).toBe(1.25)
    expect(wrapper.findAll('.reading select')[1].findAll('option').map((option) => option.text())[1]).toBe('Online Anna (en-GB), online')
    // In the player, a new voice is heard by re-reading the paragraph, so there is no sample button.
    expect(wrapper.find('.reading .read-try').exists()).toBe(false)

    await wrapper.find('.reading').findAll('button').find((button) => button.text() === 'Stop').trigger('click')
    expect(wrapper.find('.reading').exists()).toBe(false)
  })

  it('stops reading when the learner goes to another page', async () => {
    const { wrapper, router } = await mountLesson()
    await wrapper.find('.read-toggle button').trigger('click')
    await wrapper.find('.part-head .listen').trigger('click')

    await router.push('/learn')
    await flushPromises()
    expect(useReadAloudStore().status).toBe('idle')
  })

  it('offers speed and voice under the title as soon as reading aloud is on, before anything is read', async () => {
    const { wrapper } = await mountLesson()
    expect(wrapper.find('.read-panel').exists()).toBe(false)

    await wrapper.find('.read-toggle button').trigger('click')
    const panel = wrapper.find('.read-panel')
    const [speed, voices] = panel.findAll('select')
    expect(speed.findAll('option').map((option) => option.text())).toEqual(['0.5× (slower)', '0.75× (slower)', '1× (normal)', '1.25× (faster)', '1.5× (faster)', '1.75× (faster)', '2× (faster)'])
    expect(speed.element.value).toBe('1')
    expect(voices.findAll('optgroup').map((group) => group.attributes('label'))).toEqual(['English', 'Other languages'])
    expect(voices.element.value).toBe('Daniel-en-GB')

    await speed.setValue('0.75')
    await voices.setValue('Samantha-en-US')
    expect(useReadAloudStore().settings).toMatchObject({ rate: 0.75, voice: 'Samantha-en-US' })
    expect(storage.read(READ_ALOUD_KEY).data).toMatchObject({ rate: 0.75, voice: 'Samantha-en-US' })

    await panel.find('.read-try').trigger('click')
    expect(engine.said.at(-1)).toMatchObject({ text: SAMPLE, rate: 0.75, voice: { name: 'Samantha' } })
    expect(useReadAloudStore().status).toBe('idle')

    // What is then read uses them.
    await wrapper.find('p .listen').trigger('click')
    expect(engine.said.at(-1)).toMatchObject({ text: 'Arrays keep values in a row.', rate: 0.75, voice: { name: 'Samantha' } })
  })

  it('says it uses the browser’s own voice when the browser lists none', async () => {
    setSpeechEngine(fakeEngine({ voices: [] }))
    const { wrapper } = await mountLesson()
    await wrapper.find('.read-toggle button').trigger('click')
    expect(wrapper.find('.read-panel .read-voice select').findAll('option').map((option) => option.text())).toEqual(['The browser’s own voice'])
  })

  it('stops what is being read to try a voice', async () => {
    const { wrapper } = await mountLesson()
    await wrapper.find('.read-toggle button').trigger('click')
    await wrapper.find('.part-head .listen').trigger('click')
    await wrapper.find('.read-panel .read-try').trigger('click')
    expect(useReadAloudStore().status).toBe('idle')
    expect(engine.texts.at(-1)).toBe(SAMPLE)
  })

  it('offers speeds from half to twice the normal', () => {
    expect(RATES).toEqual([0.5, 0.75, 1, 1.25, 1.5, 1.75, 2])
  })

  it('shows nothing at all in a browser that cannot speak', async () => {
    setSpeechEngine(fakeEngine({ supported: false }))
    const { wrapper } = await mountLesson()
    expect(wrapper.find('.read-toggle').exists()).toBe(false)
    expect(wrapper.findAll('.listen')).toHaveLength(0)
    expect(wrapper.find('.read-panel').exists()).toBe(false)
  })
})
