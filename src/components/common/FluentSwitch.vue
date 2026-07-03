<template>
  <component
    :is="'fluent-switch'"
    ref="switchRef"
    class="z-fluent-switch"
    :checked="modelValue || undefined"
    :disabled="disabled || undefined"
    @change="handleChange"
  />
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

withDefaults(
  defineProps<{
    disabled?: boolean
  }>(),
  {
    disabled: false,
  },
)

const modelValue = defineModel<boolean>({ required: true })
const emit = defineEmits<{
  (e: 'change', value: boolean): void
}>()
const switchRef = ref<(HTMLElement & { checked: boolean }) | null>(null)

watch(
  modelValue,
  async (value) => {
    await nextTick()
    if (switchRef.value && switchRef.value.checked !== value) {
      switchRef.value.checked = value
    }
  },
  { immediate: true },
)

const handleChange = (event: Event) => {
  modelValue.value = Boolean((event.currentTarget as HTMLElement & { checked?: boolean }).checked)
  emit('change', modelValue.value)
}
</script>
