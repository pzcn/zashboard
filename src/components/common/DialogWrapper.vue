<template>
  <Teleport to="#app-content">
    <fluent-dialog
      ref="dialogRef"
      type="modal"
      class="z-dialog"
      :aria-labelledby="title ? 'dialog-title' : undefined"
      @toggle="handleToggle"
    >
      <fluent-dialog-body
        v-if="isOpen"
        ref="dialogBodyRef"
        class="z-dialog-body"
        :class="[
          noPadding && 'z-dialog-body-no-padding',
          blurIntensity < 5 && 'z-dialog-blur',
          boxClass,
        ]"
        tabindex="-1"
        @keydown.enter.self="enter"
      >
        <h2
          v-if="title"
          id="dialog-title"
          slot="title"
          class="z-dialog-title"
        >
          {{ title }}
        </h2>
        <div
          v-if="title"
          slot="title-action"
        >
          <slot name="title-right" />
        </div>
        <fluent-button
          v-if="title"
          slot="close"
          type="button"
          appearance="transparent"
          shape="circular"
          size="small"
          icon-only
          aria-label="close"
          @click="close"
        >
          <XMarkIcon class="h-4 w-4" />
        </fluent-button>
        <slot />
      </fluent-dialog-body>
    </fluent-dialog>
  </Teleport>
</template>

<script setup lang="ts">
import { blurIntensity } from '@/store/settings'
import { XMarkIcon } from '@heroicons/vue/24/outline'
import { nextTick, ref, watch } from 'vue'

const isOpen = defineModel<boolean>()
defineProps<{ noPadding?: boolean; boxClass?: string; title?: string }>()
const emits = defineEmits<{
  (e: 'enter'): void
}>()

type FluentDialogElement = HTMLElement & {
  dialog?: HTMLDialogElement
  show: () => void
  hide: () => void
}

const dialogRef = ref<FluentDialogElement>()
const dialogBodyRef = ref<HTMLElement>()

watch(isOpen, async (val) => {
  if (val) {
    await nextTick()
    requestAnimationFrame(() => {
      dialogRef.value?.show()
      dialogBodyRef.value?.focus()
    })
  } else if (dialogRef.value?.dialog?.open) {
    dialogRef.value.hide()
  }
})
function close() {
  isOpen.value = false
}
function enter() {
  emits('enter')
}
function handleToggle(e: Event) {
  const detail = (e as CustomEvent<{ newState?: string }>).detail
  if (detail?.newState === 'closed') {
    isOpen.value = false
  }
}
</script>

<style scoped>
.z-dialog {
  z-index: 1000;
}

.z-dialog::part(dialog) {
  max-height: min(90dvh, 760px);
  max-width: min(92vw, 720px);
  min-width: min(92vw, 28rem);
  border-radius: var(--borderRadiusLarge);
  box-shadow: var(--shadow64);
}

.z-dialog-body {
  max-height: min(90dvh, 760px);
  overflow: hidden;
}

.z-dialog-body::part(content) {
  max-height: min(72dvh, 600px);
  overflow-y: auto;
}

.z-dialog-body-no-padding {
  padding: 0;
}

.z-dialog-body-no-padding::part(content) {
  padding: 0;
}

.z-dialog-title {
  margin: 0;
  font: inherit;
}

.z-dialog-blur {
  backdrop-filter: blur(8px);
}
</style>
