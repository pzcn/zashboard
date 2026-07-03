<template>
  <fluent-accordion
    expand-mode="multi"
    class="group z-collapse"
    :class="showCollapse ? 'collapse-open' : 'collapse-close'"
    @change="syncExpanded"
  >
    <fluent-accordion-item
      ref="accordionItemRef"
      block
      marker-position="end"
      :expanded="showCollapse"
    >
      <div
        slot="heading"
        class="z-collapse-heading"
      >
        <slot name="title" />
        <slot
          v-if="!showCollapse"
          name="preview"
        />
      </div>
      <div
        v-if="showContent"
        class="z-collapse-content max-h-108 overflow-y-auto p-4 pt-0"
        :class="[PROXIES_PARENT_CLASS, !showCollapse && 'opacity-0']"
      >
        <slot name="content" />
      </div>
    </fluent-accordion-item>
  </fluent-accordion>
</template>

<script setup lang="ts">
import { PROXIES_PARENT_CLASS } from '@/helper/utils'
import { collapseGroupMap } from '@/store/settings'
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  name: string
  forceOpen?: boolean
}>()

const showCollapse = computed({
  get() {
    return props.forceOpen || collapseGroupMap.value[props.name]
  },
  set(value) {
    if (!props.forceOpen) {
      collapseGroupMap.value[props.name] = value
    }
  },
})

const showContent = ref(showCollapse.value)
const accordionItemRef = ref<(HTMLElement & { expanded: boolean }) | null>(null)

watch(showCollapse, (value) => {
  if (accordionItemRef.value && accordionItemRef.value.expanded !== value) {
    accordionItemRef.value.expanded = value
  }
})

let contentTimer: number | undefined
const syncExpanded = () => {
  if (props.forceOpen) {
    showCollapse.value = true
    return
  }

  showCollapse.value = Boolean(accordionItemRef.value?.expanded)
  if (!showCollapse.value) {
    window.clearTimeout(contentTimer)
    contentTimer = window.setTimeout(() => {
      showContent.value = false
    }, 180)
  }
}

watch(showCollapse, (value) => {
  if (value) {
    window.clearTimeout(contentTimer)
    showContent.value = true
  } else {
    window.clearTimeout(contentTimer)
    contentTimer = window.setTimeout(() => {
      showContent.value = false
    }, 180)
  }
})
</script>

<style scoped>
.z-collapse {
  display: block;
  border-radius: var(--borderRadiusLarge);
  background: var(--colorNeutralBackground1);
  box-shadow: var(--shadow2);
  overflow: hidden;
}

.z-collapse :deep(fluent-accordion-item::part(heading)) {
  background: var(--colorNeutralBackground1);
}

.z-collapse :deep(fluent-accordion-item::part(button)) {
  min-height: 48px;
}

.z-collapse-heading {
  width: 100%;
  cursor: pointer;
  padding-right: var(--spacingHorizontalM);
}

.z-collapse-content {
  color: var(--colorNeutralForeground1);
}
</style>
