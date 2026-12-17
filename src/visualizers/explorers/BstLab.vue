<script setup>
import { bstLab } from './structureLabs'
import StructureLab from './StructureLab.vue'

// The tree builder: StructureLab with its model. See structureLabs.js.
defineProps({
  title: { type: String, required: true },
  settings: { type: Object, required: true },
  editable: { type: Boolean, default: false },
})
defineEmits(['finished'])
</script>

<template>
  <StructureLab :title="title" :settings="settings" :editable="editable" :model="bstLab" @finished="$emit('finished')" />
</template>
