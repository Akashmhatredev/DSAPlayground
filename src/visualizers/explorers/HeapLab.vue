<script setup>
import { heapLab } from './structureLabs'
import StructureLab from './StructureLab.vue'

// The heap lab: StructureLab with its model. See structureLabs.js.
defineProps({
  title: { type: String, required: true },
  settings: { type: Object, required: true },
  editable: { type: Boolean, default: false },
})
defineEmits(['finished'])
</script>

<template>
  <StructureLab :title="title" :settings="settings" :editable="editable" :model="heapLab" @finished="$emit('finished')" />
</template>
