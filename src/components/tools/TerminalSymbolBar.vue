<template>
  <div
    class="border-base-300 bg-base-200/95 flex w-full flex-none items-center gap-1.5 overflow-x-auto border-t px-2.5 py-1 backdrop-blur-lg"
    style="padding-bottom: calc(0.25rem + env(safe-area-inset-bottom, 0px))"
    role="toolbar"
    :aria-label="$t('terminalKeys')"
  >
    <template
      v-for="(key, index) in DEFAULT_KEYS"
      :key="index"
    >
      <span
        v-if="key.kind === 'divider'"
        class="bg-base-content/30 mx-0.5 h-1.5 w-1.5 flex-none rounded-full"
        aria-hidden="true"
      />
      <fluent-button
        v-else-if="key.kind === 'modifier'"
        size="small"
        :appearance="modAppearance(modifiers[key.mod])"
        :class="[BASE_KEY, modClass(modifiers[key.mod])]"
        :aria-pressed="modifiers[key.mod] !== 'off'"
        @pointerdown.prevent
        @click="emit('modifier', key.mod)"
      >
        {{ key.label }}
      </fluent-button>
      <fluent-button
        v-else-if="key.kind === 'paste'"
        appearance="outline"
        size="small"
        :class="BASE_KEY"
        :aria-label="$t('paste')"
        @pointerdown.prevent
        @click="emit('paste')"
      >
        <ClipboardIcon class="h-4 w-4" />
      </fluent-button>
      <fluent-button
        v-else-if="key.kind === 'text'"
        appearance="outline"
        size="small"
        :class="[BASE_KEY, 'font-mono']"
        :aria-label="key.char"
        @pointerdown.prevent
        @click="emit('key', key)"
      >
        {{ key.char }}
      </fluent-button>
      <fluent-button
        v-else
        appearance="outline"
        size="small"
        :class="BASE_KEY"
        :aria-label="key.label"
        @pointerdown.prevent
        @click="emit('key', key)"
      >
        {{ key.label }}
      </fluent-button>
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  DEFAULT_KEYS,
  type ModKey,
  type Modifiers,
  type ModState,
  type TerminalKey,
} from '@/composables/terminalKeys'
import { ClipboardIcon } from '@heroicons/vue/24/outline'

defineProps<{ modifiers: Modifiers }>()
const emit = defineEmits<{ modifier: [mod: ModKey]; key: [key: TerminalKey]; paste: [] }>()

const BASE_KEY = 'flex h-9 min-w-9 flex-none items-center justify-center rounded-md px-1 text-sm'

const modAppearance = (state: ModState): 'outline' | 'primary' => {
  if (state === 'locked') return 'primary'
  return 'outline'
}

const modClass = (state: ModState): string => {
  if (state === 'locked') return ''
  if (state === 'armed') return 'ring-primary ring-[1.5px] ring-inset'
  return ''
}
</script>
