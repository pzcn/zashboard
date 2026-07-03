<template>
  <component
    :is="'fluent-slider'"
    ref="sliderRef"
    class="z-fluent-slider"
    :min="String(min)"
    :max="String(max)"
    :step="String(step)"
    :value="String(modelValue)"
    @change="handleChange"
    @input="handleChange"
  />
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

withDefaults(
  defineProps<{
    min?: number
    max?: number
    step?: number
  }>(),
  {
    min: 0,
    max: 100,
    step: 1,
  },
)

const modelValue = defineModel<number>({ required: true })
const sliderRef = ref<(HTMLElement & { value: string; valueAsNumber?: number }) | null>(null)

watch(
  modelValue,
  async (value) => {
    await nextTick()
    const nextValue = String(value)
    if (sliderRef.value && sliderRef.value.value !== nextValue) {
      sliderRef.value.value = nextValue
    }
  },
  { immediate: true },
)

const handleChange = (event: Event) => {
  const target = event.currentTarget as HTMLElement & { value?: string; valueAsNumber?: number }
  modelValue.value = Number.isFinite(target.valueAsNumber)
    ? Number(target.valueAsNumber)
    : Number(target.value || 0)
}
</script>
