<script setup>
import { useRoute } from 'vue-router'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import BaseTag from '@/components/ui/BaseTag.vue'

const route = useRoute()
</script>

<template>
  <div class="container stack stack-loose not-found">
    <div>
      <BaseTag class="tilt-left" tone="danger">Error 404</BaseTag>
    </div>
    <h1>Page not found</h1>
    <p class="lead prose">
      There is no page at <code>{{ route.path }}</code
      >.
    </p>
    <div>
      <BaseButton variant="primary" :to="{ name: 'home' }">
        <BaseIcon name="arrow-left" size="sm" />
        Go to the home page
      </BaseButton>
    </div>
  </div>
</template>
