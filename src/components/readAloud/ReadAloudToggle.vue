<script setup>
// Turns reading aloud on or off. On, a speaker button sits beside every part
// of the page and every paragraph. The choice is kept on this device. In a
// browser that cannot speak, nothing is shown.
import { ref } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { useReadAloudStore } from '@/stores/readAloud'

const reader = useReadAloudStore()
const note = ref('')

function toggle() {
  const on = !reader.settings.enabled
  reader.setEnabled(on)
  note.value = on ? 'Reading aloud is on: press a speaker button beside a part or a paragraph to hear it.' : 'Reading aloud is off.'
}
</script>

<template>
  <span v-if="reader.supported" class="read-toggle">
    <BaseButton size="sm" :pressed="reader.settings.enabled" @click="toggle">
      <BaseIcon name="speaker" size="sm" />
      Read aloud
    </BaseButton>
    <span class="sr-only" role="status">{{ note }}</span>
  </span>
</template>

<style scoped>
.read-toggle {
  display: inline-flex;
}
</style>
