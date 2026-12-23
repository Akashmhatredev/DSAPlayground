import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'
import contentIndex from './plugins/content-index.js'
import exerciseIndex from './plugins/exercise-index.js'

const lessons = fileURLToPath(new URL('./src/content/lessons', import.meta.url))

/**
 * Link previews need absolute addresses. When the build is given the site's
 * address (VITE_SITE_URL, such as https://dsa-playground.vercel.app), the
 * preview picture's address is made absolute and the canonical address and
 * og:url are added. Without it the page keeps a relative address, which some
 * previews cannot follow; nothing else changes.
 */
function siteAddress() {
  return {
    name: 'dsa-site-address',
    transformIndexHtml(html) {
      const site = (process.env.VITE_SITE_URL ?? '').replace(/\/+$/, '')
      if (!/^https?:\/\/[^\s"<>]+$/.test(site)) return html
      return html
        .replace('content="/social-preview.png"', `content="${site}/social-preview.png"`)
        .replace('<meta property="og:type"', `<link rel="canonical" href="${site}/" />\n    <meta property="og:url" content="${site}/" />\n    <meta property="og:type"`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // exerciseIndex lists every exercise for the playground, and contentIndex the
  // interview questions, the glossary and the lesson summaries for the pages
  // that list them. See the plugins for why.
  plugins: [vue(), exerciseIndex({ lessons }), contentIndex({ lessons }), siteAddress()],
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
    // Lists which source file each chunk came from; scripts/check-budget.mjs reads it.
    manifest: true,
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
