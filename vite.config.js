import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'
import exerciseIndex from './plugins/exercise-index.js'

// https://vite.dev/config/
export default defineConfig({
  // exerciseIndex lists every exercise for the playground. See the plugin for why.
  plugins: [vue(), exerciseIndex({ lessons: fileURLToPath(new URL('./src/content/lessons', import.meta.url)) })],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // Fixed ports so this project never collides with the other dev servers on
  // the same machine. strictPort fails loudly instead of silently moving.
  server: {
    port: 5190,
    strictPort: true,
  },
  preview: {
    port: 5191,
    strictPort: true,
  },
  build: {
    target: 'es2022',
  },
  // The playground's sandbox is a module worker (src/playground/javascript/sandbox.worker.js).
  worker: {
    format: 'es',
  },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.js'],
    setupFiles: ['tests/unit/setup.js'],
    // Vitest blanks out stylesheets by default. The token and styleguide tests
    // read the real text of tokens.css, so stylesheets are kept.
    css: true,
  },
})
