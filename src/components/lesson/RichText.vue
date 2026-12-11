<script setup>
import { computed } from 'vue'
import { parseInline } from '@/utils/richText'

const props = defineProps({
  /** Lesson text: plain words, with **bold** and `code` markings. */
  text: { type: String, required: true },
})

// The text is split into pieces and each piece becomes its own element. No
// HTML is ever read out of lesson text, so a lesson cannot inject markup.
const pieces = computed(() => parseInline(props.text))
</script>

<template>
  <template v-for="(piece, index) in pieces" :key="index">
    <strong v-if="piece.type === 'strong'">{{ piece.text }}</strong>
    <code v-else-if="piece.type === 'code'">{{ piece.text }}</code>
    <template v-else>{{ piece.text }}</template>
  </template>
</template>
