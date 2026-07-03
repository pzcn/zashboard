<template>
  <div class="z-fluent-dropdown-field join-item w-48">
    <fluent-dropdown
      ref="dropdownRef"
      appearance="outline"
      size="small"
      class="w-full"
      :value="theme"
      @change="handleChange"
    >
      <fluent-listbox>
        <fluent-dropdown-option
          v-for="themeName in themes"
          :key="themeName"
          :value="themeName"
          :text="themeName"
          :selected="theme === themeName"
          @click="theme = themeName"
        >
          {{ themeName }}
        </fluent-dropdown-option>
      </fluent-listbox>
    </fluent-dropdown>
    <span class="z-fluent-dropdown-field-label">{{ theme }}</span>
  </div>
</template>

<script setup lang="ts">
import { getFluentDropdownValue, setFluentDropdownValue } from '@/assets/fluent'
import { ALL_THEME } from '@/constant'
import { customThemes } from '@/store/settings'
import { computed, nextTick, ref, watch } from 'vue'

const theme = defineModel<string>('value', {
  type: String,
  required: true,
})
const dropdownRef = ref<(HTMLElement & { value: string | null }) | null>(null)

const themes = computed(() => {
  if (customThemes.value.length) {
    return [...ALL_THEME, ...customThemes.value.map((theme) => theme.name)]
  }

  return ALL_THEME
})

const syncDropdownValue = async () => {
  await nextTick()
  requestAnimationFrame(() => {
    setFluentDropdownValue(dropdownRef.value, theme.value)
  })
}

watch(theme, syncDropdownValue, { immediate: true })

const handleChange = (event: Event) => {
  const value = getFluentDropdownValue(event.currentTarget as HTMLElement)
  if (value) {
    theme.value = value
  }
}
</script>
