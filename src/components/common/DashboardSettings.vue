<template>
  <fluent-button
    appearance="outline"
    size="small"
    @click="dashboardSettingsDialogShow = true"
  >
    {{ $t('dashboardSettings') }}
  </fluent-button>
  <DialogWrapper
    v-model="dashboardSettingsDialogShow"
    :title="$t('dashboardSettings')"
  >
    <template #title-right>
      <fluent-button
        class="absolute top-2 right-10"
        appearance="outline"
        size="small"
        @click="handlerClickResetSettings"
      >
        {{ $t('resetSettings') }}
      </fluent-button>
    </template>
    <template v-if="showSyncSettings">
      <div class="settings-section-label">
        {{ $t('dashboardSettingsCore') }}
      </div>
      <div class="settings-grid">
        <div class="setting-item">
          <div class="setting-item-label">
            {{ $t('uploadSettings') }}
          </div>
          <fluent-button
            appearance="outline"
            size="small"
            :disabled="isStorageSubmitting"
            @click="handlerClickUploadSettings"
          >
            {{ $t('uploadSettings') }}
          </fluent-button>
        </div>
        <div class="setting-item">
          <div class="setting-item-label">
            {{ $t('syncSettings') }}
          </div>
          <fluent-button
            appearance="outline"
            size="small"
            :disabled="isStorageSubmitting"
            @click="handlerClickSyncSettings"
          >
            {{ $t('syncSettings') }}
          </fluent-button>
        </div>
        <div class="setting-item">
          <div class="setting-item-label">
            {{ $t('deleteUploadedSettings') }}
          </div>
          <fluent-button
            class="text-error"
            appearance="outline"
            size="small"
            :disabled="isStorageSubmitting"
            @click="handlerClickDeleteUploadedSettings"
          >
            {{ $t('delete') }}
          </fluent-button>
        </div>
        <div class="setting-item">
          <div class="setting-item-label">
            {{ $t('autoSyncSettings') }}
          </div>
          <FluentSwitch v-model="autoSyncSettings" />
        </div>
      </div>
    </template>

    <div class="settings-section-label">
      {{ $t('dashboardSettingsJsonFile') }}
    </div>
    <div class="settings-grid">
      <div class="setting-item">
        <div class="setting-item-label">
          {{ $t('exportSettings') }}
        </div>
        <fluent-button
          appearance="outline"
          size="small"
          @click="exportSettings"
        >
          {{ $t('exportSettings') }}
          <ArrowDownCircleIcon class="h-4 w-4" />
        </fluent-button>
      </div>
      <div class="setting-item">
        <div class="setting-item-label">
          {{ $t('importFromFile') }}
        </div>
        <fluent-button
          appearance="outline"
          size="small"
          @click="importSettingsFromFile"
        >
          {{ $t('importFromFile') }}
          <ArrowUpCircleIcon class="h-4 w-4" />
        </fluent-button>
      </div>
    </div>

    <div class="settings-section-label">
      {{ $t('dashboardSettingsUrl') }}
    </div>
    <div class="settings-grid">
      <div class="setting-item max-sm:flex-col max-sm:items-start! max-sm:py-3">
        <div class="setting-item-label shrink-0!">
          {{ $t('importFromUrl') }}
        </div>
        <div class="flex items-center gap-2 max-sm:flex-wrap">
          <div class="join flex-1">
            <TextInput
              v-model="importSettingsUrl"
              class="max-w-none flex-1"
            />
            <fluent-button
              class="join-item"
              appearance="outline"
              size="small"
              icon-only
              @click="importSettingsFromUrlHandler()"
            >
              <ArrowDownTrayIcon class="h-4 w-4" />
            </fluent-button>
          </div>
          <QuestionMarkCircleIcon
            v-if="importSettingsUrl === DEFAULT_SETTINGS_URL"
            class="h-4 w-4 shrink-0"
            @mouseenter="
              showTip($event, $t('importFromBackendTip'), {
                appendTo: 'parent',
              })
            "
          />
          <fluent-button
            v-else
            appearance="outline"
            size="small"
            @click="importSettingsUrl = DEFAULT_SETTINGS_URL"
          >
            {{ $t('reset') }}
          </fluent-button>
        </div>
      </div>
      <div class="setting-item">
        <div class="setting-item-label flex items-center gap-2">
          {{ $t('autoImportFromUrl') }}
          <QuestionMarkCircleIcon
            class="h-4 w-4 cursor-pointer"
            @mouseenter="
              showTip($event, $t('autoImportFromUrlTip'), {
                appendTo: 'parent',
              })
            "
          />
        </div>
        <FluentSwitch v-model="autoImportSettings" />
      </div>
    </div>
    <input
      ref="inputRef"
      type="file"
      accept=".json"
      class="hidden"
      @change="handlerJsonUpload"
    />
  </DialogWrapper>
</template>

<script setup lang="ts">
import { deleteStorageAPI, setStorageAPI } from '@/assembly/storage'
import { isSingBoxCore } from '@/assembly/version'
import FluentSwitch from '@/components/common/FluentSwitch.vue'
import {
  autoImportSettings,
  autoSyncSettings,
  DEFAULT_SETTINGS_URL,
  importSettingsFromUrl,
  importSettingsUrl,
  syncSettingsFromCore,
} from '@/helper/autoImportSettings'
import { LOCAL_IMAGE } from '@/helper/indexeddb'
import { showNotification } from '@/helper/notification'
import { useTooltip } from '@/helper/tooltip'
import {
  applyDashboardSettingsToStorage,
  exportSettings,
  getDashboardSettingsFromStorage,
  resetSettings,
} from '@/helper/utils'
import { customBackgroundURL, displayAllFeatures } from '@/store/settings'
import {
  ArrowDownCircleIcon,
  ArrowDownTrayIcon,
  ArrowUpCircleIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/vue/24/outline'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import DialogWrapper from './DialogWrapper.vue'
import TextInput from './TextInput.vue'

const inputRef = ref<HTMLInputElement>()
const dashboardSettingsDialogShow = ref(false)
const isStorageSubmitting = ref(false)
const showSyncSettings = computed(() => !isSingBoxCore.value || displayAllFeatures.value)

const { showTip } = useTooltip()
const { t } = useI18n()

const handlerClickResetSettings = () => {
  if (!window.confirm(t('resetSettingsConfirm'))) return
  dashboardSettingsDialogShow.value = false
  resetSettings()
}

const handlerJsonUpload = () => {
  showNotification({
    content: 'importing',
  })
  const file = inputRef.value?.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = async () => {
    const settings = JSON.parse(reader.result as string)
    applyDashboardSettingsToStorage(settings)
    location.reload()
  }
  reader.readAsText(file)
}

const importSettingsFromFile = () => {
  inputRef.value?.click()
}
const importSettingsFromUrlHandler = async () => {
  dashboardSettingsDialogShow.value = false
  await importSettingsFromUrl(true)
}

const handlerClickUploadSettings = async () => {
  if (isStorageSubmitting.value) return

  isStorageSubmitting.value = true
  try {
    dashboardSettingsDialogShow.value = false
    const settings = getDashboardSettingsFromStorage()
    const iconLength = JSON.stringify(settings['config/icon-reflect-list'] || []).length
    const isIconReflectListRemoved = iconLength > 800 * 1024

    if (customBackgroundURL.value.includes(LOCAL_IMAGE)) {
      delete settings['config/custom-background-image']
    }

    if (isIconReflectListRemoved) {
      delete settings['config/icon-reflect-list']
    }

    await setStorageAPI(settings)
    showNotification({
      content: 'uploadSettingsSuccess',
      type: 'alert-success',
    })
    if (isIconReflectListRemoved) {
      showNotification({
        content: 'uploadSettingsIconReflectListRemoved',
        type: 'alert-warning',
      })
    }
  } finally {
    isStorageSubmitting.value = false
  }
}

const handlerClickSyncSettings = async () => {
  if (isStorageSubmitting.value) return

  isStorageSubmitting.value = true
  try {
    dashboardSettingsDialogShow.value = false
    await syncSettingsFromCore({
      force: true,
      notify: true,
    })
  } finally {
    isStorageSubmitting.value = false
  }
}

const handlerClickDeleteUploadedSettings = async () => {
  if (isStorageSubmitting.value) return
  if (!window.confirm(t('deleteUploadedSettingsConfirm'))) return

  isStorageSubmitting.value = true
  try {
    await deleteStorageAPI()
    dashboardSettingsDialogShow.value = false
    showNotification({
      content: 'deleteUploadedSettingsSuccess',
      type: 'alert-success',
    })
  } finally {
    isStorageSubmitting.value = false
  }
}

watch(autoSyncSettings, async (value, oldValue) => {
  if (!value || oldValue || isStorageSubmitting.value) return

  isStorageSubmitting.value = true
  try {
    dashboardSettingsDialogShow.value = false
    await syncSettingsFromCore()
  } finally {
    isStorageSubmitting.value = false
  }
})
</script>
