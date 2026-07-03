<template>
  <div
    v-if="folder"
    class="flex flex-1 flex-col gap-3 overflow-y-auto p-3 text-sm"
  >
    <div class="flex items-center gap-2">
      <fluent-button
        appearance="transparent"
        size="small"
        icon-only
        @click="$emit('close')"
      >
        <ArrowLeftIcon class="h-4 w-4" />
      </fluent-button>
      <fluent-text-input
        appearance="outline"
        control-size="small"
        class="min-w-0 flex-1"
        :value="displayName"
        @input="onNameInput(textInputValue($event))"
        :placeholder="$t('folder_name')"
      />
      <fluent-button
        appearance="transparent"
        size="small"
        icon-only
        class="text-error"
        @click="onDelete"
        :title="$t('delete')"
      >
        <TrashIcon class="h-4 w-4" />
      </fluent-button>
    </div>

    <section>
      <div class="text-base-content/70 mb-1.5 text-xs font-medium uppercase">
        {{ $t('folder_rules') }}
      </div>
      <div class="flex flex-col gap-1.5">
        <div
          v-for="(rule, idx) in folder.rules"
          :key="idx"
          class="border-base-300 flex items-center gap-1.5 rounded-md border p-1.5"
        >
          <FluentSelect
            field-class="w-32 shrink-0"
            :model-value="rule.type"
            :options="ruleTypeOptions"
            @change="onRuleTypeChange(idx, String($event))"
          />
          <FluentSelect
            v-if="rule.type === 'auto'"
            field-class="min-w-0 flex-1"
            :model-value="(rule as Extract<FolderRule, { type: 'auto' }>).value"
            :options="autoRuleOptions"
            @change="
              updateRule(idx, {
                type: 'auto',
                value: String($event) as 'nodeOnly' | 'hasGroup',
              })
            "
          />
          <fluent-text-input
            v-else
            appearance="outline"
            control-size="small"
            class="min-w-0 flex-1"
            :value="(rule as { pattern: string }).pattern"
            placeholder="^(JP|KR)-"
            @input="
              updateRule(idx, {
                type: rule.type,
                pattern: textInputValue($event),
              } as FolderRule)
            "
          />
          <fluent-button
            appearance="transparent"
            size="small"
            icon-only
            @click="removeRule(idx)"
          >
            <XMarkIcon class="h-3.5 w-3.5" />
          </fluent-button>
        </div>
        <fluent-button
          appearance="transparent"
          size="small"
          class="justify-start"
          @click="addRule"
        >
          <PlusIcon class="h-3.5 w-3.5" />
          {{ $t('folder_add_rule') }}
        </fluent-button>
      </div>
    </section>

    <section>
      <div class="text-base-content/70 mb-1.5 text-xs font-medium uppercase">
        {{ $t('folder_preview') }} ({{ matched.length }})
      </div>
      <div class="bg-base-200/50 border-base-300 max-h-40 overflow-y-auto rounded-md border p-2">
        <div
          v-if="matched.length"
          class="flex flex-wrap gap-1"
        >
          <span
            v-for="name in matched"
            :key="name"
            class="badge badge-sm badge-ghost bg-base-100 max-w-full truncate"
          >
            {{ name }}
          </span>
        </div>
        <div
          v-else
          class="text-base-content/40 py-2 text-center text-xs"
        >
          {{ $t('folder_no_matches') }}
        </div>
      </div>
    </section>

    <section>
      <div
        class="text-base-content/70 mb-1.5 flex items-center gap-2 text-xs font-medium uppercase"
      >
        <span>{{ $t('folder_manual_includes') }} ({{ folder.manualIncludes.length }})</span>
      </div>
      <fluent-text-input
        appearance="outline"
        control-size="small"
        class="mb-1.5 w-full"
        :value="filterText"
        :placeholder="$t('folder_filter_placeholder')"
        @input="filterText = textInputValue($event)"
      />
      <div class="border-base-300 max-h-64 overflow-y-auto rounded-md border">
        <label
          v-for="name in filteredGroups"
          :key="name"
          class="hover:bg-base-200 flex cursor-pointer items-center gap-2 px-2 py-1.5"
        >
          <fluent-checkbox
            :checked="folder.manualIncludes.includes(name) || undefined"
            @change="onToggle(name, checkboxValue($event))"
          />
          <span class="flex-1 truncate text-xs">{{ name }}</span>
        </label>
        <div
          v-if="!filteredGroups.length"
          class="text-base-content/40 px-2 py-3 text-center text-xs"
        >
          {{ $t('folder_no_matches') }}
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { proxyGroupList } from '@/assembly/proxies'
import FluentSelect from '@/components/common/FluentSelect.vue'
import {
  addGroupToFolder,
  folders,
  groupMatchesFolderRule,
  removeFolder,
  removeManualInclude,
  updateFolder,
  type FolderRule,
} from '@/store/proxyFolders'
import { ArrowLeftIcon, PlusIcon, TrashIcon, XMarkIcon } from '@heroicons/vue/24/outline'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { displayFolderName } from './folderName'

const props = defineProps<{ id: string }>()
const emit = defineEmits<{ (e: 'close'): void }>()
const { t } = useI18n()
const textInputValue = (event: Event): string =>
  (event.currentTarget as HTMLElement & { value?: string }).value || ''
const checkboxValue = (event: Event): boolean =>
  Boolean((event.currentTarget as HTMLElement & { checked?: boolean }).checked)
const ruleTypeOptions = computed(() => [
  { label: t('folder_rule_auto'), value: 'auto' },
  { label: t('folder_rule_regex'), value: 'regex' },
  { label: t('folder_rule_exclude_regex'), value: 'excludeRegex' },
])
const autoRuleOptions = computed(() => [
  { label: t('folder_auto_hasGroup'), value: 'hasGroup' },
  { label: t('folder_auto_nodeOnly'), value: 'nodeOnly' },
])

const folder = computed(() => folders.value.find((f) => f.id === props.id))
const displayName = computed(() => (folder.value ? displayFolderName(folder.value.name) : ''))
const filterText = ref('')

const onNameInput = (v: string) => {
  if (!folder.value) return
  updateFolder(folder.value.id, { name: v })
}

const onDelete = () => {
  if (!folder.value) return
  if (!confirm(t('folder_delete_confirm', { name: displayName.value }))) return
  removeFolder(folder.value.id)
  emit('close')
}

const addRule = () => {
  if (!folder.value) return
  updateFolder(folder.value.id, {
    rules: [...folder.value.rules, { type: 'regex', pattern: '' }],
  })
}

const updateRule = (idx: number, rule: FolderRule) => {
  if (!folder.value) return
  const next = [...folder.value.rules]
  next[idx] = rule
  updateFolder(folder.value.id, { rules: next })
}

const removeRule = (idx: number) => {
  if (!folder.value) return
  const next = [...folder.value.rules]
  next.splice(idx, 1)
  updateFolder(folder.value.id, { rules: next })
}

const onRuleTypeChange = (idx: number, type: string) => {
  if (type === 'auto') {
    updateRule(idx, { type: 'auto', value: 'hasGroup' })
  } else if (type === 'regex' || type === 'excludeRegex') {
    updateRule(idx, { type, pattern: '' })
  }
}

const onToggle = (groupName: string, checked: boolean) => {
  if (!folder.value) return
  if (checked) {
    addGroupToFolder(groupName, folder.value.id)
  } else {
    removeManualInclude(groupName, folder.value.id)
  }
}

const filteredGroups = computed(() => {
  const kw = filterText.value.trim().toLowerCase()
  if (!kw) return proxyGroupList.value
  return proxyGroupList.value.filter((n) => n.toLowerCase().includes(kw))
})

const matched = computed(() => {
  if (!folder.value) return []
  return proxyGroupList.value.filter((n) => groupMatchesFolderRule(n, folder.value!.id))
})
</script>
