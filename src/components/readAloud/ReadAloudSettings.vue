<script setup>
// How reading aloud sounds: the speed, the voice, a sample to try them with,
// and whether to carry on into the next part. Used under a lesson's title
// while reading aloud is on, and in the player while something is read.
import { computed, useId } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { RATES, useReadAloudStore } from '@/stores/readAloud'

defineProps({
  /** Offer "Try this voice". Left out of the player, where changing the voice already re-reads the paragraph in it. */
  tryable: { type: Boolean, default: true },
})

const reader = useReadAloudStore()
const id = useId()

const speedName = (rate) => (rate === 1 ? '1× (normal)' : rate < 1 ? `${rate}× (slower)` : `${rate}× (faster)`)

// English voices first, then every other language, as the browser lists them.
const groups = computed(() => {
  const english = reader.voiceOptions.filter((option) => option.lang?.toLowerCase().startsWith('en'))
  const others = reader.voiceOptions.filter((option) => !option.lang?.toLowerCase().startsWith('en'))
  return [
    { label: 'English', options: english },
    { label: 'Other languages', options: others },
  ].filter((group) => group.options.length > 0)
})
const voiceId = computed(() => reader.voice?.voiceURI ?? '')
const voiceName = (option) => `${option.name} (${option.lang})${option.online ? ', online' : ''}`
</script>

<template>
  <div class="read-settings">
    <div class="read-field">
      <label class="label" :for="`${id}-speed`">Speed</label>
      <select :id="`${id}-speed`" :value="String(reader.settings.rate)" @change="reader.setRate(Number($event.target.value))">
        <option v-for="rate in RATES" :key="rate" :value="String(rate)">{{ speedName(rate) }}</option>
      </select>
    </div>

    <div class="read-field read-voice">
      <label class="label" :for="`${id}-voice`">Voice</label>
      <select :id="`${id}-voice`" :value="voiceId" @change="reader.setVoice($event.target.value)">
        <option v-if="groups.length === 0" value="">The browser’s own voice</option>
        <optgroup v-for="group in groups" :key="group.label" :label="group.label">
          <option v-for="option in group.options" :key="option.id" :value="option.id">{{ voiceName(option) }}</option>
        </optgroup>
      </select>
    </div>

    <BaseButton v-if="tryable" class="read-try" size="sm" @click="reader.preview()">
      <BaseIcon name="speaker" size="sm" />
      Try this voice
    </BaseButton>

    <label class="read-check">
      <input type="checkbox" :checked="reader.settings.carryOn" @change="reader.setCarryOn($event.target.checked)" />
      Carry on to the next part
    </label>

    <p v-if="reader.voice && reader.voice.localService === false" class="read-note">
      This voice is online: your browser sends the text to its speech service to be spoken.
    </p>
  </div>
</template>

<style scoped>
.read-settings {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-3) var(--space-4);
}

.read-field {
  display: grid;
  gap: var(--space-1);
  min-inline-size: 0;
}

.read-field select {
  min-block-size: var(--size-control);
  max-inline-size: 100%;
  padding: var(--space-1) var(--space-2);
  border: var(--border);
  background: var(--surface-page);
  color: var(--text);
  font: inherit;
}

.read-voice {
  flex: 1 1 14rem;
  max-inline-size: 24rem;
}

.read-voice select {
  inline-size: 100%;
}

.read-check {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-block-size: var(--size-control);
}

.read-check input {
  margin: 0;
  accent-color: var(--text);
}

.read-note {
  flex-basis: 100%;
  margin: 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}
</style>
