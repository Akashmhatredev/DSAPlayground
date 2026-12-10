<script setup>
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section class="page">
    <p class="eyebrow">Error 404</p>
    <h1>Page not found</h1>
    <p>
      There is no page at <code class="path">{{ route.path }}</code
      >.
    </p>
    <p>
      <RouterLink :to="{ name: 'home' }">Go to the home page</RouterLink>
    </p>
  </section>
</template>

<style scoped>
.path {
  overflow-wrap: anywhere;
}
</style>
