<template>
  <DialogWrapper
    v-model="isOpen"
    :title="$t('terminalSettings')"
  >
    <div class="flex flex-col gap-3">
      <label class="flex flex-col gap-1 text-sm">
        <span>{{ $t('terminalThemeLight') }}</span>
        <FluentSelect
          v-model="terminalConfig.lightThemeName"
          :options="lightThemeOptions"
        />
      </label>

      <label class="flex flex-col gap-1 text-sm">
        <span>{{ $t('terminalThemeDark') }}</span>
        <FluentSelect
          v-model="terminalConfig.darkThemeName"
          :options="darkThemeOptions"
        />
      </label>

      <label class="flex flex-col gap-1 text-sm">
        <span>{{ $t('fontFamily') }}</span>
        <FluentSelect
          v-model="terminalConfig.fontFamily"
          :options="fontFamilyOptions"
        />
      </label>

      <label class="flex flex-col gap-1 text-sm">
        <span>{{ $t('fontSize') }}</span>
        <FluentSelect
          v-model="terminalConfig.fontSize"
          :options="fontSizeOptions"
        />
      </label>
    </div>
  </DialogWrapper>
</template>

<script setup lang="ts">
import DialogWrapper from '@/components/common/DialogWrapper.vue'
import FluentSelect from '@/components/common/FluentSelect.vue'
import { FONT_FAMILIES, FONT_SIZES, terminalConfig } from '@/composables/terminalConfig'
import { themesForScheme } from '@/composables/terminalThemes'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const isOpen = defineModel<boolean>()
const { t } = useI18n()

const lightThemes = themesForScheme(false)
const darkThemes = themesForScheme(true)
const lightThemeOptions = lightThemes.map((entry) => entry.name)
const darkThemeOptions = darkThemes.map((entry) => entry.name)
const fontFamilyOptions = computed(() => [
  { label: t('defaultFont'), value: '' },
  ...FONT_FAMILIES.map((family) => ({ label: family, value: family })),
])
const fontSizeOptions = FONT_SIZES.map((size) => ({ label: String(size), value: size }))
</script>
