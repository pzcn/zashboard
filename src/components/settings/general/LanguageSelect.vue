<template>
  <SettingItem :setting-key="GENERAL_ITEM_KEYS.language">
    <div class="setting-item-label">
      {{ $t('language') }}
    </div>
    <div class="z-fluent-dropdown-field w-48">
      <fluent-dropdown
        ref="dropdownRef"
        appearance="outline"
        size="small"
        class="w-full"
        :value="language"
        @change="handleLanguageChange"
      >
        <fluent-listbox>
          <fluent-dropdown-option
            v-for="opt in Object.values(LANG)"
            :key="opt"
            :value="opt"
            :text="langLabelMap[opt] || opt"
            :selected="language === opt"
            @click="selectLanguage(opt)"
          >
            {{ langLabelMap[opt] || opt }}
          </fluent-dropdown-option>
        </fluent-listbox>
      </fluent-dropdown>
      <span class="z-fluent-dropdown-field-label">{{ currentLanguageLabel }}</span>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
import SettingItem from '@/components/settings/SettingItem.vue'
import { getFluentDropdownValue, setFluentDropdownValue } from '@/assets/fluent'
import { GENERAL_ITEM_KEYS } from '@/config/settingsItems'
import { LANG } from '@/constant'
import { language } from '@/store/settings'
import { computed, nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const { locale } = useI18n()
const dropdownRef = ref<(HTMLElement & { value: string | null }) | null>(null)
const langLabelMap = {
  [LANG.EN_US]: 'English',
  [LANG.ZH_CN]: '简体中文',
  [LANG.ZH_TW]: '繁體中文',
  [LANG.RU_RU]: 'Русский',
}
const currentLanguageLabel = computed(() => langLabelMap[language.value] || language.value)

const syncDropdownValue = async () => {
  await nextTick()
  requestAnimationFrame(() => {
    setFluentDropdownValue(dropdownRef.value, language.value)
  })
}

watch(language, syncDropdownValue, { immediate: true })

const handleLanguageChange = (event: Event) => {
  const value = getFluentDropdownValue(event.currentTarget as HTMLElement) as LANG
  if (!value) return

  selectLanguage(value)
}

const selectLanguage = (value: LANG) => {
  language.value = value
  locale.value = value
}
</script>
