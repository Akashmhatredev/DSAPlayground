import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * The width of an element in pixels, kept up to date as the page is resized.
 * Until the element is on the page, and in a browser that cannot report
 * sizes, it is `fallback`.
 */
export function useElementWidth(element, fallback = 640) {
  const width = ref(fallback)
  let observer = null

  onMounted(() => {
    if (!element.value || typeof ResizeObserver !== 'function') return

    observer = new ResizeObserver(([entry]) => {
      const measured = Math.round(entry.contentRect.width)
      if (measured > 0) width.value = measured
    })
    observer.observe(element.value)
  })

  onBeforeUnmount(() => observer?.disconnect())

  return width
}
