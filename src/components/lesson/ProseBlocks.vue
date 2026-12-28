<script setup>
import { RouterLink } from 'vue-router'
import ListenButton from '@/components/readAloud/ListenButton.vue'
import BaseCallout from '@/components/ui/BaseCallout.vue'
import CodeBlock from '@/components/ui/CodeBlock.vue'
import { pickCode } from '@/content/schema'
import { lessonLocation } from '@/router/locations'
import { plainText } from '@/utils/richText'
import LessonFigure from './LessonFigure.vue'
import RichText from './RichText.vue'

defineProps({
  /** Lesson blocks: paragraphs, lists, code, callouts, tables and figures. See schema.js. */
  blocks: { type: Array, required: true },
})
</script>

<template>
  <div class="blocks">
    <template v-for="(block, index) in blocks" :key="index">
      <p v-if="typeof block === 'string'" class="block-text"><ListenButton label="Read this paragraph aloud" /><RichText :text="block" /></p>

      <component :is="block.ordered ? 'ol' : 'ul'" v-else-if="block.type === 'list'" class="block-text block-list">
        <li v-for="(item, position) in block.items" :key="position"><ListenButton label="Read this point aloud" /><RichText :text="item" /></li>
      </component>

      <div v-else-if="block.type === 'code'" class="block-code">
        <CodeBlock :code="pickCode(block.code)" />
        <p v-if="block.caption" class="block-caption"><RichText :text="block.caption" /></p>
      </div>

      <BaseCallout v-else-if="block.type === 'callout'" :kind="block.kind" :title="block.title ?? ''">
        <p><ListenButton label="Read this note aloud" /><RichText :text="block.text" /></p>
      </BaseCallout>

      <div
        v-else-if="block.type === 'table'"
        class="scroll-x"
        tabindex="0"
        role="region"
        :aria-label="block.caption || 'Table'"
      >
        <table class="block-table">
          <caption v-if="block.caption" class="sr-only">
            {{ block.caption }}
          </caption>
          <thead>
            <tr>
              <th v-for="(heading, column) in block.head" :key="column" scope="col">{{ plainText(heading) }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, position) in block.rows" :key="position">
              <td v-for="(cell, column) in row" :key="column">
                <RouterLink v-if="column === 0 && block.links?.[position]" class="block-link" :to="lessonLocation(block.links[position])">
                  <RichText :text="cell" />
                </RouterLink>
                <RichText v-else :text="cell" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <LessonFigure v-else-if="block.type === 'figure'" :figure="block.figure" :caption="block.caption" />
    </template>
  </div>
</template>

<style scoped>
.blocks {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.blocks > * {
  margin-block: 0;
}

/* Running text keeps to a readable line length; code and tables may be wider. */
.block-text {
  max-inline-size: var(--measure);
}

.block-list li + li {
  margin-block-start: var(--space-2);
}

.block-caption {
  margin: var(--space-2) 0 0;
  color: var(--text-soft);
  font-size: var(--font-size-sm);
}

.block-table {
  min-inline-size: 28rem;
}
</style>
