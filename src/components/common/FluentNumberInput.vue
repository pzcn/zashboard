<template>
  <fluent-text-input
    ref="inputRef"
    type="number"
    appearance="outline"
    control-size="small"
    class="z-fluent-number-input"
    :value="String(modelValue)"
    :disabled="disabled || undefined"
    :min="min === undefined ? undefined : String(min)"
    :max="max === undefined ? undefined : String(max)"
    :step="step === undefined ? undefined : String(step)"
    @input="handleInput"
  />
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

withDefaults(
  defineProps<{
    disabled?: boolean
    min?: number
    max?: number
    step?: number
  }>(),
  {
    disabled: false,
  },
)

const modelValue = defineModel<number>({ required: true })
const inputRef = ref<(HTMLElement & { value: string }) | null>(null)

watch(
  modelValue,
  async (value) => {
    await nextTick()
    const nextValue = String(value)
    if (inputRef.value && inputRef.value.value !== nextValue) {
      inputRef.value.value = nextValue
    }
  },
  { immediate: true },
)

const handleInput = (event: Event) => {
  const value = (event.currentTarget as HTMLElement & { value?: string }).value
  modelValue.value = Number(value || 0)
}
</script>
