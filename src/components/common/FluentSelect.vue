<template>
  <div
    class="z-fluent-dropdown-field"
    :class="fieldClass"
  >
    <fluent-dropdown
      ref="dropdownRef"
      appearance="outline"
      size="small"
      class="w-full"
      :value="stringValue"
      :disabled="disabled || undefined"
      @change="handleChange"
    >
      <fluent-listbox>
        <fluent-dropdown-option
          v-for="opt in normalizedOptions"
          :key="opt.key"
          :value="opt.key"
          :text="opt.label"
          :selected="opt.key === stringValue"
          :disabled="opt.disabled || undefined"
          @click="selectByKey(opt.key)"
        >
          {{ opt.label }}
        </fluent-dropdown-option>
      </fluent-listbox>
    </fluent-dropdown>
    <span class="z-fluent-dropdown-field-label">{{ currentLabel }}</span>
  </div>
</template>

<script setup lang="ts">
import { getFluentDropdownValue, setFluentDropdownValue } from '@/assets/fluent'
import { computed, nextTick, ref, watch } from 'vue'

export type FluentSelectValue = string | number
export type FluentSelectOption =
  | FluentSelectValue
  | {
      label: string
      value: FluentSelectValue
      disabled?: boolean
    }

const props = withDefaults(
  defineProps<{
    modelValue: FluentSelectValue
    options: FluentSelectOption[]
    fieldClass?: string
    disabled?: boolean
  }>(),
  {
    fieldClass: '',
    disabled: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: FluentSelectValue): void
  (e: 'change', value: FluentSelectValue): void
}>()

const dropdownRef = ref<(HTMLElement & { value: string | null }) | null>(null)

const normalizedOptions = computed(() => {
  return props.options.map((option) => {
    if (typeof option === 'object') {
      return {
        key: String(option.value),
        label: option.label,
        value: option.value,
        disabled: option.disabled,
      }
    }

    return {
      key: String(option),
      label: String(option),
      value: option,
      disabled: false,
    }
  })
})

const stringValue = computed(() => String(props.modelValue))
const currentLabel = computed(() => {
  return (
    normalizedOptions.value.find((opt) => opt.key === stringValue.value)?.label || stringValue.value
  )
})

const syncDropdownValue = async () => {
  await nextTick()
  requestAnimationFrame(() => {
    setFluentDropdownValue(dropdownRef.value, stringValue.value)
  })
}

watch(() => props.modelValue, syncDropdownValue, { immediate: true })
watch(normalizedOptions, syncDropdownValue)

const selectByKey = (key: string) => {
  const option = normalizedOptions.value.find((opt) => opt.key === key)
  if (!option || option.disabled) return

  emit('update:modelValue', option.value)
  emit('change', option.value)
}

const handleChange = (event: Event) => {
  const key = getFluentDropdownValue(event.currentTarget as HTMLElement)
  if (!key) return

  selectByKey(key)
}
</script>
