<template>
  <template v-if="hasVisibleGeneralItems">
    <div class="settings-section-label">
      {{ $t('general') }}
    </div>
    <div class="settings-grid">
      <SettingItem
        :setting-key="k.actions"
        :when="!isSingboxBackend"
      >
        <div class="setting-item-label">
          {{ $t('upgradeDashboard') }}
        </div>
        <fluent-button
          appearance="outline"
          size="small"
          :class="isUIUpgrading ? 'animate-pulse' : ''"
          @click="handlerClickUpgradeUI"
        >
          {{ $t('upgradeDashboard') }}
        </fluent-button>
      </SettingItem>
      <SettingItem :setting-key="k.actions">
        <div class="setting-item-label">
          {{ $t('dashboardSettings') }}
        </div>
        <DashboardSettings />
      </SettingItem>
      <LanguageSelect />
      <SettingItem
        :setting-key="k.autoUpgradeDashboard"
        :when="!isSingboxBackend"
      >
        <div class="setting-item-label">
          {{ $t('autoUpgradeDashboard') }}
        </div>
        <FluentSwitch v-model="autoUpgradeDashboard" />
      </SettingItem>
      <SettingItem :setting-key="k.autoDisconnectIdleUDP">
        <div class="setting-item-label">
          {{ $t('autoDisconnectIdleUDP') }}
          <QuestionMarkCircleIcon
            class="h-4 w-4 cursor-pointer"
            @mouseenter="showTip($event, $t('autoDisconnectIdleUDPTip'))"
          />
        </div>
        <FluentSwitch v-model="autoDisconnectIdleUDP" />
      </SettingItem>
      <SettingItem
        :setting-key="k.autoDisconnectIdleUDPTime"
        :when="autoDisconnectIdleUDP"
      >
        <div class="setting-item-label">
          {{ $t('autoDisconnectIdleUDPTime') }}
        </div>
        <FluentNumberInput
          class="w-20"
          v-model="autoDisconnectIdleUDPTime"
        />
        mins
      </SettingItem>
      <SettingItem :setting-key="k.IPInfoAPI">
        <div class="setting-item-label">
          {{ $t('IPInfoAPI') }}
          <QuestionMarkCircleIcon
            class="h-4 w-4 cursor-pointer"
            @mouseenter="showTip($event, $t('IPInfoAPITip'))"
          />
        </div>
        <FluentSelect
          field-class="min-w-24"
          v-model="IPInfoAPI"
          :options="Object.values(IP_INFO_API)"
        />
      </SettingItem>
      <SettingItem :setting-key="k.geoipCountryDatabaseURL">
        <div class="setting-item-label">
          {{ $t('geoipCountryDatabaseURL') }}
          <QuestionMarkCircleIcon
            class="h-4 w-4 cursor-pointer"
            @mouseenter="showTip($event, $t('geoipDatabaseURLTip'))"
          />
        </div>
        <TextInput
          class="flex-2"
          v-model="geoipCountryDatabaseURL"
          :clearable="true"
        />
      </SettingItem>
      <SettingItem :setting-key="k.geoipASNDatabaseURL">
        <div class="setting-item-label">
          {{ $t('geoipASNDatabaseURL') }}
          <QuestionMarkCircleIcon
            class="h-4 w-4 cursor-pointer"
            @mouseenter="showTip($event, $t('geoipDatabaseURLTip'))"
          />
        </div>
        <TextInput
          class="flex-2"
          v-model="geoipASNDatabaseURL"
          :clearable="true"
        />
      </SettingItem>
      <SettingItem
        :setting-key="k.scrollAnimationEffect"
        class="md:hidden!"
      >
        <div class="setting-item-label">
          {{ $t('scrollAnimationEffect') }}
        </div>
        <FluentSwitch v-model="scrollAnimationEffect" />
      </SettingItem>
      <SettingItem
        :setting-key="k.swipeInPages"
        class="md:hidden!"
      >
        <div class="setting-item-label">
          {{ $t('swipeInPages') }}
        </div>
        <FluentSwitch v-model="swipeInPages" />
      </SettingItem>
      <SettingItem
        :setting-key="k.swipeInTabs"
        :when="swipeInPages"
        class="md:hidden!"
      >
        <div class="setting-item-label">
          {{ $t('swipeInTabs') }}
        </div>
        <FluentSwitch v-model="swipeInTabs" />
      </SettingItem>
      <SettingItem
        :setting-key="k.disablePullToRefresh"
        class="md:hidden!"
      >
        <div class="setting-item-label">
          {{ $t('disablePullToRefresh') }}
          <QuestionMarkCircleIcon
            class="h-4 w-4 cursor-pointer"
            @mouseenter="showTip($event, $t('disablePullToRefreshTip'))"
          />
        </div>
        <FluentSwitch v-model="disablePullToRefresh" />
      </SettingItem>
      <KeyboardShortcutsSettings />
      <SettingItem
        :setting-key="k.displayAllFeatures"
        :when="isSingBoxCore"
      >
        <div class="setting-item-label">
          {{ $t('displayAllFeatures') }}
          <QuestionMarkCircleIcon
            class="h-4 w-4 cursor-pointer"
            @mouseenter="showTip($event, $t('displayAllFeaturesTip'))"
          />
        </div>
        <FluentSwitch v-model="displayAllFeatures" />
      </SettingItem>
    </div>
  </template>
</template>

<script setup lang="ts">
import { isSingboxBackend } from '@/assembly/backend'
import { isSingBoxCore, upgradeUIAPI } from '@/assembly/version'
import DashboardSettings from '@/components/common/DashboardSettings.vue'
import FluentNumberInput from '@/components/common/FluentNumberInput.vue'
import FluentSelect from '@/components/common/FluentSelect.vue'
import FluentSwitch from '@/components/common/FluentSwitch.vue'
import KeyboardShortcutsSettings from '@/components/settings/general/KeyboardShortcutsSettings.vue'
import LanguageSelect from '@/components/settings/general/LanguageSelect.vue'
import SettingItem from '@/components/settings/SettingItem.vue'
import TextInput from '@/components/common/TextInput.vue'
import { useIsSettingVisible } from '@/composables/settings'
import { GENERAL_ITEM_KEYS } from '@/config/settingsItems'
import { IP_INFO_API } from '@/constant'
import { handlerUpgradeSuccess } from '@/helper'
import { useTooltip } from '@/helper/tooltip'
import { isMiddleScreen } from '@/helper/utils'
import {
  autoDisconnectIdleUDP,
  autoDisconnectIdleUDPTime,
  autoUpgradeDashboard,
  disablePullToRefresh,
  displayAllFeatures,
  geoipASNDatabaseURL,
  geoipCountryDatabaseURL,
  IPInfoAPI,
  scrollAnimationEffect,
  swipeInPages,
  swipeInTabs,
} from '@/store/settings'
import { QuestionMarkCircleIcon } from '@heroicons/vue/24/outline'
import { computed, ref } from 'vue'

const { showTip } = useTooltip()

const k = GENERAL_ITEM_KEYS
const isVisibleActions = useIsSettingVisible(k.actions)
const isVisibleLanguage = useIsSettingVisible(k.language)
const isVisibleShortcutsSetting = useIsSettingVisible(k.keyboardShortcuts)
const isVisibleShortcuts = computed(() => isVisibleShortcutsSetting.value && !isMiddleScreen.value)
const isVisibleAutoUpgrade = useIsSettingVisible(k.autoUpgradeDashboard)
const isVisibleAutoDisconnectIdleUDP = useIsSettingVisible(k.autoDisconnectIdleUDP)
const isVisibleAutoDisconnectIdleUDPTime = useIsSettingVisible(k.autoDisconnectIdleUDPTime)
const isVisibleIPInfoAPI = useIsSettingVisible(k.IPInfoAPI)
const isVisibleGeoipCountryDatabaseURL = useIsSettingVisible(k.geoipCountryDatabaseURL)
const isVisibleGeoipASNDatabaseURL = useIsSettingVisible(k.geoipASNDatabaseURL)
const isVisibleScrollAnimationEffect = useIsSettingVisible(k.scrollAnimationEffect)
const isVisibleSwipeInPages = useIsSettingVisible(k.swipeInPages)
const isVisibleSwipeInTabs = useIsSettingVisible(k.swipeInTabs)
const isVisibleDisablePullToRefresh = useIsSettingVisible(k.disablePullToRefresh)
const isVisibleDisplayAllFeatures = useIsSettingVisible(k.displayAllFeatures)

const isUIUpgrading = ref(false)
const handlerClickUpgradeUI = async () => {
  if (isUIUpgrading.value) return
  isUIUpgrading.value = true
  try {
    await upgradeUIAPI()
    isUIUpgrading.value = false
    handlerUpgradeSuccess()
    setTimeout(() => {
      window.location.reload()
    }, 1000)
  } catch {
    isUIUpgrading.value = false
  }
}

const hasVisibleGeneralItems = computed(() => {
  return (
    isVisibleActions.value ||
    isVisibleLanguage.value ||
    isVisibleShortcuts.value ||
    isVisibleAutoUpgrade.value ||
    isVisibleAutoDisconnectIdleUDP.value ||
    (autoDisconnectIdleUDP.value && isVisibleAutoDisconnectIdleUDPTime.value) ||
    isVisibleIPInfoAPI.value ||
    isVisibleGeoipCountryDatabaseURL.value ||
    isVisibleGeoipASNDatabaseURL.value ||
    isVisibleScrollAnimationEffect.value ||
    isVisibleSwipeInPages.value ||
    (swipeInPages.value && isVisibleSwipeInTabs.value) ||
    isVisibleDisablePullToRefresh.value ||
    (isSingBoxCore.value && isVisibleDisplayAllFeatures.value)
  )
})
</script>
