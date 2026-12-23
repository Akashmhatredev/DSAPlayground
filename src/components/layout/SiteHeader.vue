<script setup>
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import BrandWordmark from '@/components/brand/BrandWordmark.vue'
import BaseIcon from '@/components/ui/BaseIcon.vue'
import { headerNavigation } from '@/router/navigation'

const route = useRoute()

// On wide screens the links sit in the header and this state is ignored.
// On narrow screens they fold away behind the Menu button.
const open = ref(false)
const nav = ref(null)
const toggle = ref(null)
const menu = ref(null)

// True from the moment the Menu button is pressed until its click arrives.
// Some browsers do not focus a button when it is clicked, so without this the
// press would look like focus leaving the menu, close it, and the click that
// follows would open it again.
let pressingToggle = false

async function openMenu() {
  open.value = true
  await nextTick()
  // Opening the menu puts the keyboard on its first link.
  menu.value?.querySelector('a')?.focus()
}

function closeMenu({ returnFocus = false } = {}) {
  if (!open.value) return
  open.value = false
  if (returnFocus) toggle.value?.focus()
}

function onToggle() {
  pressingToggle = false
  if (open.value) closeMenu()
  else openMenu()
}

function onKeydown(event) {
  if (event.key !== 'Escape' || !open.value) return
  event.preventDefault()
  closeMenu({ returnFocus: true })
}

// Tabbing or clicking away from the menu closes it.
function onFocusOut(event) {
  if (pressingToggle || !open.value) return
  if (!nav.value?.contains(event.relatedTarget)) closeMenu()
}

// A press anywhere outside the navigation closes it too. Not every touch
// browser moves focus on a tap, so this cannot be left to onFocusOut alone.
function onOutsidePress(event) {
  if (!nav.value?.contains(event.target)) closeMenu()
}

// The page is only listened to while the menu is open.
watch(open, (isOpen) => {
  if (isOpen) document.addEventListener('pointerdown', onOutsidePress)
  else document.removeEventListener('pointerdown', onOutsidePress)
})

onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutsidePress))

// Following a link closes the menu, wherever the navigation came from.
watch(
  () => route.fullPath,
  () => closeMenu(),
)
</script>

<template>
  <header class="site-header">
    <div class="container site-header-row">
      <RouterLink class="brand" :to="{ name: 'home' }">
        <BrandWordmark size="sm" />
      </RouterLink>

      <nav ref="nav" class="site-nav" aria-label="Main" @keydown="onKeydown" @focusout="onFocusOut">
        <button
          ref="toggle"
          class="menu-toggle label"
          type="button"
          aria-controls="site-menu"
          :aria-expanded="String(open)"
          @pointerdown="pressingToggle = true"
          @click="onToggle"
        >
          <BaseIcon :name="open ? 'close' : 'menu'" size="sm" />
          Menu
        </button>

        <ul id="site-menu" ref="menu" class="menu" :class="{ 'is-open': open }">
          <li v-for="item in headerNavigation" :key="item.route" class="menu-item">
            <RouterLink class="menu-link label" :to="{ name: item.route }">{{ item.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: relative;
  z-index: var(--z-sticky);
  border-block-end: var(--border-heavy);
  background: var(--surface-raised);
}

.site-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-5);
  padding-block: var(--space-3);
}

.brand {
  display: inline-flex;
  text-decoration: none;
}

/* The wordmark is its own shape; the link highlighter would smear it. */
.brand:hover {
  background: none;
}

.menu {
  display: flex;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.menu-item {
  margin: 0;
}

.menu-link {
  display: flex;
  align-items: center;
  min-block-size: var(--size-control);
  padding: var(--space-2) var(--space-4);
  border: var(--border-base) solid transparent;
  color: var(--text);
  text-decoration: none;
}

.menu-link:hover {
  border-color: var(--line);
  background: var(--highlight);
}

/* The page you are on is filled with ink, as if stamped. */
.menu-link[aria-current='page'] {
  border-color: var(--line);
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

/* The Menu button exists only on narrow screens. */
.menu-toggle {
  display: none;
  align-items: center;
  gap: var(--space-2);
  min-block-size: var(--size-control);
  padding: var(--space-2) var(--space-3);
  border: var(--border);
  box-shadow: var(--shadow-sm);
  background: var(--surface-raised);
  cursor: pointer;
}

.menu-toggle[aria-expanded='true'] {
  translate: var(--offset-sm) var(--offset-sm);
  box-shadow: none;
  background: var(--surface-inverse);
  color: var(--text-inverse);
}

/* Seven links need about 66rem beside the wordmark; below that they fold away. */
@media (max-width: 66rem) {
  .menu-toggle {
    display: inline-flex;
  }

  /* Closed, the links are gone for everyone: sighted, keyboard and screen reader. */
  .menu {
    display: none;
  }

  /* Open, they drop down as a panel across the full width, under the header. */
  .menu.is-open {
    position: absolute;
    inset-block-start: 100%;
    inset-inline: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding: var(--space-4) var(--gutter) var(--space-5);
    border-block: var(--border-heavy);
    box-shadow: 0 var(--offset-md) 0 var(--line);
    background: var(--highlight);
  }

  .menu.is-open .menu-link {
    border-color: var(--line);
    background: var(--surface-raised);
  }

  .menu.is-open .menu-link[aria-current='page'] {
    background: var(--surface-inverse);
  }
}
</style>
