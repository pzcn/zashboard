<template>
  <div class="flex flex-col text-sm">
    <template v-if="hasVisibleLatencyItems">
      <div class="settings-section-label">
        {{ $t('latency') }}
      </div>
      <div class="settings-grid">
        <SettingItem :setting-key="k.speedtestMode">
          <div class="setting-item-label">
            {{ $t('speedtestMode') }}
            <QuestionMarkCircleIcon
              class="h-4 w-4"
              @mouseenter="speedtestModeTip"
            />
          </div>
          <FluentSelect
            field-class="min-w-24"
            v-model="speedtestMode"
            :options="speedtestModeOptions"
          />
        </SettingItem>
        <SettingItem :setting-key="k.speedtestUrl">
          <div class="setting-item-label">
            {{ $t('speedtestUrl') }}
          </div>
          <TextInput
            class="flex-2"
            v-model="speedtestUrl"
            :clearable="true"
          />
        </SettingItem>
        <SettingItem :setting-key="k.speedtestTimeout">
          <div class="setting-item-label">
            {{ $t('speedtestTimeout') }}
          </div>
          <FluentNumberInput
            class="w-20"
            v-model="speedtestTimeout"
          />
          ms
        </SettingItem>
        <SettingItem :setting-key="k.lowLatencyDesc">
          <div class="setting-item-label">
            {{ $t('lowLatencyDesc') }}
          </div>
          <FluentNumberInput
            class="w-20"
            v-model="lowLatency"
          />
          ms
        </SettingItem>
        <SettingItem :setting-key="k.mediumLatencyDesc">
          <div class="setting-item-label">
            {{ $t('mediumLatencyDesc') }}
          </div>
          <FluentNumberInput
            class="w-20"
            v-model="mediumLatency"
          />
          ms
        </SettingItem>
        <SettingItem :setting-key="k.ipv6Test">
          <div class="setting-item-label">
            {{ $t('ipv6Test') }}
          </div>
          <FluentSwitch v-model="IPv6test" />
        </SettingItem>
        <SettingItem :setting-key="k.independentLatencyTest">
          <div class="setting-item-label">
            {{ $t('independentLatencyTest') }}
            <QuestionMarkCircleIcon
              class="h-4 w-4"
              @mouseenter="independentLatencyTestTip"
            />
          </div>
          <FluentSwitch v-model="independentLatencyTest" />
        </SettingItem>
        <GroupTestUrlsSettings />
      </div>
    </template>
    <template v-if="hasVisibleProxyStyleItems">
      <div class="settings-section-label">
        {{ $t('appearance') }}
      </div>
      <div class="settings-grid">
        <SettingItem :setting-key="k.proxyFolderMode">
          <div class="setting-item-label">
            {{ $t('proxyFolderMode') }}
          </div>
          <FluentSelect
            field-class="min-w-24"
            v-model="proxyFolderMode"
            :options="folderModeOptions"
          />
        </SettingItem>
        <SettingItem :setting-key="k.twoColumnProxyGroup">
          <div class="setting-item-label">
            {{ $t('twoColumnProxyGroup') }}
          </div>
          <FluentSwitch v-model="twoColumnProxyGroup" />
        </SettingItem>
        <SettingItem :setting-key="k.truncateProxyName">
          <div class="setting-item-label">
            {{ $t('truncateProxyName') }}
          </div>
          <FluentSwitch v-model="truncateProxyName" />
        </SettingItem>
        <SettingItem :setting-key="k.displayGlobalByMode">
          <div class="setting-item-label">
            {{ $t('displayGlobalByMode') }}
          </div>
          <FluentSwitch v-model="displayGlobalByMode" />
        </SettingItem>
        <SettingItem
          :setting-key="k.customGlobalNode"
          :when="displayGlobalByMode && isSingBoxCore"
        >
          <div class="setting-item-label">
            {{ $t('customGlobalNode') }}
          </div>
          <FluentSelect
            field-class="w-32"
            v-model="customGlobalNode"
            :options="customGlobalNodeOptions"
          />
        </SettingItem>
        <SettingItem :setting-key="k.proxyPreviewType">
          <div class="setting-item-label">
            {{ $t('proxyPreviewType') }}
          </div>
          <FluentSelect
            field-class="min-w-24"
            v-model="proxyPreviewType"
            :options="proxyPreviewTypeOptions"
          />
        </SettingItem>
        <SettingItem :setting-key="k.proxyCardSize">
          <div class="setting-item-label">
            {{ $t('proxyCardSize') }}
          </div>
          <FluentSelect
            field-class="min-w-24"
            v-model="proxyCardSize"
            @change="handlerProxyCardSizeChange"
            :options="proxyCardSizeOptions"
          />
        </SettingItem>
        <SettingItem :setting-key="k.proxyGroupIconSize">
          <div class="setting-item-label">
            {{ $t('proxyGroupIconSize') }}
          </div>
          <FluentNumberInput
            class="w-24"
            v-model="proxyGroupIconSize"
          />
        </SettingItem>
        <SettingItem :setting-key="k.proxyGroupIconMargin">
          <div class="setting-item-label">
            {{ $t('proxyGroupIconMargin') }}
          </div>
          <FluentNumberInput
            class="w-24"
            v-model="proxyGroupIconMargin"
          />
        </SettingItem>
        <IconSettings />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { isSingBoxCore } from '@/assembly/version'
import FluentNumberInput from '@/components/common/FluentNumberInput.vue'
import FluentSelect from '@/components/common/FluentSelect.vue'
import FluentSwitch from '@/components/common/FluentSwitch.vue'
import SettingItem from '@/components/settings/SettingItem.vue'
import { useIsSettingVisible } from '@/composables/settings'
import { PROXIES_ITEM_KEYS } from '@/config/settingsItems'
import { FOLDER_MODE, PROXY_CARD_SIZE, PROXY_PREVIEW_TYPE, SPEEDTEST_MODE } from '@/constant'
import { useTooltip } from '@/helper/tooltip'
import { getMinCardWidth } from '@/helper/utils'
import { proxyMap } from '@/assembly/proxies'
import {
  customGlobalNode,
  displayGlobalByMode,
  independentLatencyTest,
  IPv6test,
  lowLatency,
  mediumLatency,
  minProxyCardWidth,
  proxyCardSize,
  proxyGroupIconMargin,
  proxyGroupIconSize,
  proxyPreviewType,
  speedtestMode,
  speedtestTimeout,
  speedtestUrl,
  truncateProxyName,
  proxyFolderMode,
  twoColumnProxyGroup,
} from '@/store/settings'
import { QuestionMarkCircleIcon } from '@heroicons/vue/24/outline'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import TextInput from '../../common/TextInput.vue'
import GroupTestUrlsSettings from './GroupTestUrlsSettings.vue'
import IconSettings from './IconSettings.vue'

const k = PROXIES_ITEM_KEYS
const isVisibleSpeedtestUrl = useIsSettingVisible(k.speedtestUrl)
const isVisibleSpeedtestTimeout = useIsSettingVisible(k.speedtestTimeout)
const isVisibleSpeedtestMode = useIsSettingVisible(k.speedtestMode)
const isVisibleLowLatency = useIsSettingVisible(k.lowLatencyDesc)
const isVisibleMediumLatency = useIsSettingVisible(k.mediumLatencyDesc)
const isVisibleIpv6Test = useIsSettingVisible(k.ipv6Test)
const isVisibleIndependentLatencyTest = useIsSettingVisible(k.independentLatencyTest)
const isVisibleGroupTestUrls = useIsSettingVisible(k.groupTestUrls)
const isVisibleTwoColumnProxyGroup = useIsSettingVisible(k.twoColumnProxyGroup)
const isVisibleProxyFolderMode = useIsSettingVisible(k.proxyFolderMode)
const isVisibleTruncateProxyName = useIsSettingVisible(k.truncateProxyName)
const isVisibleDisplayGlobalByMode = useIsSettingVisible(k.displayGlobalByMode)
const isVisibleCustomGlobalNode = useIsSettingVisible(k.customGlobalNode)
const isVisibleProxyPreviewType = useIsSettingVisible(k.proxyPreviewType)
const isVisibleProxyCardSize = useIsSettingVisible(k.proxyCardSize)
const isVisibleProxyGroupIconSize = useIsSettingVisible(k.proxyGroupIconSize)
const isVisibleProxyGroupIconMargin = useIsSettingVisible(k.proxyGroupIconMargin)
const isVisibleIconSettings = useIsSettingVisible(k.icon)

const { showTip } = useTooltip()
const { t } = useI18n()
const speedtestModeOptions = computed(() => [
  { label: t('speedtestModeDashboard'), value: SPEEDTEST_MODE.DASHBOARD },
  { label: t('speedtestModeCore'), value: SPEEDTEST_MODE.CORE },
])
const folderModeOptions = computed(() => [
  { label: t('folderModeAuto'), value: FOLDER_MODE.AUTO },
  { label: t('folderModeOn'), value: FOLDER_MODE.ON },
  { label: t('folderModeOff'), value: FOLDER_MODE.OFF },
])
const customGlobalNodeOptions = computed(() => Object.keys(proxyMap.value))
const proxyPreviewTypeOptions = computed(() =>
  Object.values(PROXY_PREVIEW_TYPE).map((opt) => ({ label: t(opt), value: opt })),
)
const proxyCardSizeOptions = computed(() =>
  Object.values(PROXY_CARD_SIZE).map((opt) => ({ label: t(opt), value: opt })),
)
const speedtestModeTip = (e: Event) => {
  return showTip(e, t('speedtestModeTip'))
}
const independentLatencyTestTip = (e: Event) => {
  return showTip(e, t('independentLatencyTestTip'))
}

const handlerProxyCardSizeChange = () => {
  minProxyCardWidth.value = getMinCardWidth(proxyCardSize.value)
}

const hasVisibleLatencyItems = computed(() => {
  return (
    isVisibleSpeedtestUrl.value ||
    isVisibleSpeedtestTimeout.value ||
    isVisibleSpeedtestMode.value ||
    isVisibleLowLatency.value ||
    isVisibleMediumLatency.value ||
    isVisibleIpv6Test.value ||
    isVisibleIndependentLatencyTest.value ||
    (independentLatencyTest.value && isVisibleGroupTestUrls.value)
  )
})

const hasVisibleProxyStyleItems = computed(() => {
  return (
    isVisibleTwoColumnProxyGroup.value ||
    isVisibleProxyFolderMode.value ||
    isVisibleTruncateProxyName.value ||
    isVisibleDisplayGlobalByMode.value ||
    (displayGlobalByMode.value && isSingBoxCore.value && isVisibleCustomGlobalNode.value) ||
    isVisibleProxyPreviewType.value ||
    isVisibleProxyCardSize.value ||
    isVisibleProxyGroupIconSize.value ||
    isVisibleProxyGroupIconMargin.value ||
    isVisibleIconSettings.value
  )
})
</script>
