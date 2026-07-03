<template>
  <fluent-tablist
    appearance="subtle"
    size="small"
    :activeid="activeTabId"
    :class="['z-segment', block && 'z-segment-block']"
    @change="handleTabChange"
  >
    <fluent-tab
      v-for="opt in options"
      :id="segmentId(opt.value)"
      :key="opt.value"
      slot="tab"
      :data-value="opt.value"
      :class="['z-segment-item', block && 'z-segment-item-block']"
      @click="select(opt.value)"
    >
      <component
        :is="opt.icon"
        v-if="opt.icon"
        class="h-4 w-4"
      />
      <span v-if="opt.label">{{ opt.label }}</span>
      <span
        v-if="opt.count !== undefined && opt.count !== ''"
        class="opacity-85"
      >
        ({{ opt.count }})
      </span>
    </fluent-tab>
  </fluent-tablist>
</template>

<script setup lang="ts">
import { computed, type Component } from 'vue'

export type SegmentOption = {
  value: string
  label?: string
  count?: string | number
  icon?: Component
}

const props = withDefaults(
  defineProps<{
    modelValue: string
    options: SegmentOption[]
    block?: boolean
  }>(),
  {
    block: false,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const segmentId = (value: string) =>
  `segment-${btoa(encodeURIComponent(value)).replace(/[+/]/g, '-').replace(/=+$/g, '')}`

const select = (value: string) => {
  if (value === props.modelValue) return
  emit('update:modelValue', value)
}

const activeTabId = computed(() => segmentId(props.modelValue))

const handleTabChange = (event: Event) => {
  const tab = (event as CustomEvent<HTMLElement>).detail
  const value = tab?.dataset?.value

  if (value) {
    select(value)
  }
}
</script>

<style scoped>
.z-segment {
  display: inline-flex;
  max-width: 100%;
  padding: 3px;
  border: 1px solid var(--colorNeutralStroke2);
  border-radius: var(--borderRadiusMedium);
  background: var(--colorSubtleBackgroundHover);
  vertical-align: middle;
}

.z-segment-block {
  display: flex;
  width: 100%;
}

.z-segment-item {
  min-width: max-content;
  color: var(--colorNeutralForeground2);
  white-space: nowrap;
}

.z-segment-item-block {
  flex: 1;
}

.z-segment-item[aria-selected='true'] {
  color: var(--colorNeutralForegroundOnBrand);
}

.z-segment-item::part(content) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacingHorizontalXS);
}
</style>
