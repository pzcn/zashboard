<template>
  <FluentSelect
    v-model="sourceIPFilterKey"
    field-class="join-item min-w-28"
    :options="sourceIPFilterOptions"
  />
</template>

<script setup lang="ts">
import FluentSelect from '@/components/common/FluentSelect.vue'
import { getIPLabelFromMap } from '@/helper/sourceip'
import { getConnectionSourceIP } from '@/helper'
import { connections, sourceIPFilter } from '@/store/connections'
import * as ipaddr from 'ipaddr.js'
import { isEqual, uniq } from 'lodash'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const ALL_SOURCE_IPS = '__all__'
const sourceIPKey = (value: string[]) => value.join('\n')

const sourceIPs = computed(() => {
  return uniq(connections.value.map(getConnectionSourceIP)).sort((a, b) => {
    if (!ipaddr.isValid(a)) return -1
    if (!ipaddr.isValid(b)) return 1

    const preIP = ipaddr.parse(a)
    const nextIP = ipaddr.parse(b)

    const isPreIPv4 = preIP.kind() === 'ipv4'
    const isNextIPv4 = nextIP.kind() === 'ipv4'

    if (!isPreIPv4 && isNextIPv4) return 1
    if (!isNextIPv4 && isPreIPv4) return -1

    const preIPBytes = preIP.toByteArray()
    const nextIPBytes = nextIP.toByteArray()

    for (let i = 0; i < preIPBytes.length; i++) {
      if (preIPBytes[i] !== nextIPBytes[i]) {
        return preIPBytes[i] - nextIPBytes[i]
      }
    }
    return 0
  })
})
const sourceIPOpts = ref<{ label: string; value: string[] }[]>([])
const sourceIPFilterKey = computed({
  get: () => (sourceIPFilter.value === null ? ALL_SOURCE_IPS : sourceIPKey(sourceIPFilter.value)),
  set: (key) => {
    sourceIPFilter.value =
      key === ALL_SOURCE_IPS
        ? null
        : (sourceIPOpts.value.find((opt) => sourceIPKey(opt.value) === key)?.value ?? null)
  },
})
const sourceIPFilterOptions = computed(() => [
  { label: t('all'), value: ALL_SOURCE_IPS },
  ...sourceIPOpts.value.map((opt) => ({ label: opt.label, value: sourceIPKey(opt.value) })),
])

// do not use computed here for firefox
watch(
  sourceIPs,
  (value, oldValue) => {
    if (isEqual(value, oldValue)) return
    const options: { label: string; value: string[] }[] = []

    value.forEach((ip) => {
      const label = getIPLabelFromMap(ip)
      const index = options.findIndex((opt) => opt.label === label)

      if (index === -1) {
        options.push({
          label,
          value: [ip],
        })
      } else {
        options[index].value.push(ip)
      }
    })

    if (sourceIPFilter.value !== null) {
      const currentLabel = getIPLabelFromMap(sourceIPFilter.value[0])
      const current = options.find((opt) => opt.label === currentLabel)

      if (!current) {
        options.unshift({
          label: currentLabel,
          value: sourceIPFilter.value,
        })
      } else if (!isEqual(current.value, sourceIPFilter.value)) {
        sourceIPFilter.value = current.value
      }
    }

    sourceIPOpts.value = options
  },
  {
    immediate: true,
  },
)
</script>
