<script setup>
import { queueLab } from './structureLabs'
import StructureLab from './StructureLab.vue'

// The queue lab: StructureLab with its model. See structureLabs.js.
defineProps({
  title: { type: String, required: true },
  settings: { type: Object, required: true },
  editable: { type: Boolean, default: false },
})
defineEmits(['finished'])
</script>

<template>
  <StructureLab :title="title" :settings="settings" :editable="editable" :model="queueLab" @finished="$emit('finished')" />
</template>
