<template>
  <!-- connections -->
  <div
    v-if="hasVisibleItems"
    class="flex flex-col gap-3 text-sm"
  >
    <div class="settings-grid">
      <SettingItem :setting-key="k.connectionStyle">
        <div class="setting-item-label">
          {{ $t('connectionStyle') }}
        </div>
        <FluentSelect
          field-class="min-w-24"
          v-model="connectionDisplayStyle"
          :options="connectionStyleOptions"
        />
      </SettingItem>
      <SettingItem :setting-key="k.proxyChainDirection">
        <div class="setting-item-label">
          {{ $t('proxyChainDirection') }}
        </div>
        <FluentSelect
          field-class="w-24"
          v-model="proxyChainDirection"
          :options="proxyChainDirectionOptions"
        />
      </SettingItem>
      <SettingItem
        :setting-key="k.tableWidthMode"
        :when="!isConnectionCard"
      >
        <div class="setting-item-label">
          {{ $t('tableWidthMode') }}
        </div>
        <FluentSelect
          field-class="min-w-24"
          v-model="tableWidthMode"
          :options="tableWidthModeOptions"
        />
      </SettingItem>
      <SettingItem
        :setting-key="k.tableSize"
        :when="!isConnectionCard"
      >
        <div class="setting-item-label">
          {{ $t('tableSize') }}
        </div>
        <FluentSelect
          field-class="min-w-24"
          v-model="tableSize"
          :options="tableSizeOptions"
        />
      </SettingItem>
      <SourceIPLabels :setting-key="k.sourceIPLabels" />
    </div>
  </div>
</template>

<script setup lang="ts">
import FluentSelect from '@/components/common/FluentSelect.vue'
import SourceIPLabels from '@/components/settings/connections/SourceIPLabels.vue'
import SettingItem from '@/components/settings/SettingItem.vue'
import { useHasAnyVisibleSetting } from '@/composables/settings'
import { CONNECTIONS_ITEM_KEYS, getItemKeysByCategory } from '@/config/settingsItems'
import {
  CONNECTION_DISPLAY_STYLE,
  PROXY_CHAIN_DIRECTION,
  SETTINGS_MENU_KEY,
  TABLE_SIZE,
  TABLE_WIDTH_MODE,
} from '@/constant'
import {
  connectionDisplayStyle,
  isConnectionCard,
  proxyChainDirection,
  tableSize,
  tableWidthMode,
} from '@/store/settings'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const k = CONNECTIONS_ITEM_KEYS
const { t } = useI18n()

const connectionStyleOptions = computed(() => [
  { label: t('auto'), value: CONNECTION_DISPLAY_STYLE.AUTO },
  { label: t('card'), value: CONNECTION_DISPLAY_STYLE.CARD },
  { label: t('table'), value: CONNECTION_DISPLAY_STYLE.TABLE },
])
const proxyChainDirectionOptions = computed(() =>
  Object.values(PROXY_CHAIN_DIRECTION).map((opt) => ({ label: t(opt), value: opt })),
)
const tableWidthModeOptions = computed(() =>
  Object.values(TABLE_WIDTH_MODE).map((opt) => ({ label: t(opt), value: opt })),
)
const tableSizeOptions = computed(() =>
  Object.values(TABLE_SIZE).map((opt) => ({ label: t(opt), value: opt })),
)

const hasVisibleItems = useHasAnyVisibleSetting(
  getItemKeysByCategory(SETTINGS_MENU_KEY.connections),
)
</script>
