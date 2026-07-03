<template>
  <div class="join flex">
    <div class="z-fluent-dropdown-field join-item w-46 max-w-60 flex-1">
      <fluent-dropdown
        ref="dropdownRef"
        appearance="outline"
        size="small"
        class="w-full"
        :value="activeUuid || ''"
        @change="handleBackendChange"
      >
        <fluent-listbox>
          <fluent-dropdown-option
            v-for="opt in opts"
            :key="opt.value"
            :value="opt.value"
            :text="opt.label"
            :selected="activeUuid === opt.value"
            @click="activeUuid = opt.value"
          >
            {{ opt.label }}
          </fluent-dropdown-option>
        </fluent-listbox>
      </fluent-dropdown>
      <span class="z-fluent-dropdown-field-label">{{ activeBackendLabel }}</span>
    </div>
    <fluent-button
      v-if="!disableEditBackend"
      class="join-item"
      appearance="outline"
      size="small"
      icon-only
      @click="editBackend"
      :disabled="!activeBackend"
    >
      <PencilSquareIcon class="h-4 w-4" />
    </fluent-button>
    <fluent-button
      class="join-item"
      appearance="outline"
      size="small"
      icon-only
      @click="addBackend"
    >
      <Cog6ToothIcon class="h-4 w-4" />
    </fluent-button>
  </div>

  <!-- 编辑Backend Modal -->
  <EditBackendModal v-model="showEditModal" />
</template>

<script setup lang="ts">
import { getFluentDropdownValue, setFluentDropdownValue } from '@/assets/fluent'
import { ROUTE_NAME } from '@/constant'
import { getLabelFromBackend } from '@/helper/utils'
import router from '@/router'
import { activeBackend, activeUuid, backendList } from '@/store/setup'
import { Cog6ToothIcon, PencilSquareIcon } from '@heroicons/vue/24/outline'
import { computed, nextTick, ref, watch } from 'vue'
import EditBackendModal from './EditBackendModal.vue'

withDefaults(
  defineProps<{
    disableEditBackend?: boolean
  }>(),
  {
    disableEditBackend: false,
  },
)

const opts = computed(() => {
  return backendList.value.map((b) => {
    return {
      label: getLabelFromBackend(b),
      value: b.uuid,
    }
  })
})
const activeBackendLabel = computed(() => {
  return opts.value.find((opt) => opt.value === activeUuid.value)?.label || ''
})

const showEditModal = ref(false)
const dropdownRef = ref<(HTMLElement & { value: string | null }) | null>(null)

const syncDropdownValue = async () => {
  await nextTick()
  requestAnimationFrame(() => {
    setFluentDropdownValue(dropdownRef.value, activeUuid.value || '')
  })
}

watch([activeUuid, opts], syncDropdownValue, { immediate: true })

const handleBackendChange = (event: Event) => {
  activeUuid.value = getFluentDropdownValue(event.currentTarget as HTMLElement) || null
}

const addBackend = () => {
  activeUuid.value = null
  router.push({ name: ROUTE_NAME.setup, query: { setupMode: 'manual' } })
}

const editBackend = () => {
  if (!activeBackend.value) return
  showEditModal.value = true
}
</script>
