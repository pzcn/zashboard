<template>
  <DialogWrapper
    v-model="modalValue"
    :title="$t('updateConfigs')"
  >
    <div class="flex flex-col gap-4 p-2">
      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium">{{ $t('configFilePath') }}</label>
        <fluent-text-input
          class="w-full"
          type="text"
          appearance="outline"
          control-size="small"
          :value="configPath"
          :placeholder="$t('configFilePathPlaceholder')"
          @input="handleConfigPathInput"
        />
      </div>

      <div class="divider my-0">{{ $t('or') }}</div>

      <div class="flex flex-col gap-2">
        <label class="text-sm font-medium">{{ $t('configPayload') }}</label>
        <fluent-text-area
          class="z-fluent-textarea w-full font-mono text-xs"
          appearance="outline"
          block
          rows="10"
          resize="vertical"
          :value="configPayload"
          :placeholder="$t('configPayloadPlaceholder')"
          @input="handleConfigPayloadInput"
        ></fluent-text-area>
      </div>

      <div class="setting-item">
        <label class="label cursor-pointer gap-2">
          <span class="text-sm">{{ $t('forceUpdate') }}</span>
          <FluentSwitch v-model="forceUpdate" />
        </label>
      </div>

      <fluent-button
        appearance="primary"
        size="small"
        :disabled="isUpdating || (!configPath && !configPayload)"
        @click="handleUpdateConfigs"
      >
        <span
          v-if="isUpdating"
          class="loading loading-spinner loading-md"
        ></span>
        {{ $t('updateConfigs') }}
      </fluent-button>
    </div>
  </DialogWrapper>
</template>

<script setup lang="ts">
import { updateConfigsAPI } from '@/assembly/config'
import { showNotification } from '@/helper/notification'
import { fetchConfigs } from '@/assembly/config'
import { fetchProxies } from '@/assembly/proxies'
import { fetchRules } from '@/assembly/rules'
import { ref } from 'vue'
import FluentSwitch from '../../common/FluentSwitch.vue'
import DialogWrapper from '../../common/DialogWrapper.vue'

const modalValue = defineModel<boolean>()
const configPath = ref('')
const configPayload = ref('')
const forceUpdate = ref(false)
const isUpdating = ref(false)

const reloadAll = () => {
  fetchConfigs()
  fetchRules()
  fetchProxies()
}

const handleConfigPathInput = (event: Event) => {
  configPath.value = (event.currentTarget as HTMLElement & { value?: string }).value || ''
}

const handleConfigPayloadInput = (event: Event) => {
  configPayload.value = (event.currentTarget as HTMLElement & { value?: string }).value || ''
}

const handleUpdateConfigs = async () => {
  if (isUpdating.value) return
  isUpdating.value = true
  try {
    await updateConfigsAPI(
      { path: configPath.value, payload: configPayload.value },
      forceUpdate.value,
    )
    reloadAll()
    modalValue.value = false
    showNotification({
      content: 'updateConfigsSuccess',
      type: 'alert-success',
    })
  } catch {
    // error handled by axios interceptor
  } finally {
    isUpdating.value = false
  }
}
</script>
