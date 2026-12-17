<script setup>
import { stackLab } from './structureLabs'
import StructureLab from './StructureLab.vue'

// The stack lab: StructureLab with its model. See structureLabs.js.
defineProps({
  title: { type: String, required: true },
  settings: { type: Object, required: true },
  editable: { type: Boolean, default: false },
})
defineEmits(['finished'])
</script>

<template>
  <StructureLab :title="title" :settings="settings" :editable="editable" :model="stackLab" @finished="$emit('finished')" />
</template>
