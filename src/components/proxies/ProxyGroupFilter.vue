<template>
  <div
    class="relative flex items-center"
    @click.stop
  >
    <fluent-button
      v-if="!showInput"
      appearance="transparent"
      size="small"
      icon-only
      class="text-base-content/70 hover:text-base-content opacity-0 transition-all duration-200 group-hover:opacity-100 [@media(any-pointer:coarse)]:opacity-100"
      @click.stop="handlerShowInput"
    >
      <MagnifyingGlassIcon class="h-3.5 w-3.5" />
    </fluent-button>
    <div
      class="relative min-w-0 flex-1 overflow-hidden transition-all duration-200 ease-out"
      :class="showInput ? 'max-w-32 opacity-100' : 'max-w-0 opacity-0'"
    >
      <fluent-text-input
        ref="inputRef"
        type="text"
        appearance="outline"
        control-size="small"
        class="h-7 w-full min-w-0 text-xs"
        :value="keyword"
        :placeholder="placeholder || `${t('search')} | Regex`"
        @input="keyword = textInputValue($event)"
        @blur="handlerBlur"
        @keydown.escape="handlerReset"
      />
      <fluent-button
        appearance="transparent"
        size="small"
        icon-only
        class="absolute top-1/2 right-0 h-5 w-5 -translate-y-1/2"
        @click.stop="handlerReset"
      >
        <XMarkIcon class="h-3 w-3" />
      </fluent-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { proxyGroupFilterMap } from '@/store/settings'
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import { computed, nextTick, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
  groupName: string
  placeholder?: string
}>()

const { t } = useI18n()
const inputRef = ref<(HTMLElement & { focus: () => void }) | null>(null)
const textInputValue = (event: Event): string =>
  (event.currentTarget as HTMLElement & { value?: string }).value || ''
const keyword = computed({
  get: () => proxyGroupFilterMap.value[props.groupName] ?? '',
  set: (value: string) => {
    proxyGroupFilterMap.value[props.groupName] = value
  },
})
const showInput = ref(Boolean(keyword.value.trim()))

const handlerShowInput = async () => {
  showInput.value = true
  await nextTick()
  inputRef.value?.focus()
}

const handlerReset = () => {
  keyword.value = ''
  delete proxyGroupFilterMap.value[props.groupName]
  showInput.value = false
}

const handlerBlur = () => {
  if (!keyword.value.trim()) {
    showInput.value = false
  }
}
</script>
