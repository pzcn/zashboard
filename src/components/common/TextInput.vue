<template>
  <div class="relative flex">
    <fluent-text-input
      ref="inputRef"
      type="text"
      appearance="outline"
      control-size="small"
      :value="inputValue || ''"
      :class="['fluent-input join-item w-full', inputClass]"
      :placeholder="placeholder || ''"
      :name="name || ''"
      :autocomplete="autocomplete || ''"
      @click="handlerSearchInputClick"
      @input="handleInput"
      @change="handleChange"
    >
      <fluent-button
        v-if="clearable"
        slot="end"
        appearance="transparent"
        shape="circular"
        size="small"
        icon-only
        class="h-5 w-5"
        @click.stop="clearInput"
      >
        <XMarkIcon class="h-3 w-3" />
      </fluent-button>
    </fluent-text-input>
  </div>
</template>

<script lang="ts" setup>
import { useTooltip } from '@/helper/tooltip'
import { XMarkIcon } from '@heroicons/vue/24/outline'
import { createApp, defineComponent, h, ref, watch } from 'vue'

const emits = defineEmits<{
  (e: 'input', value: string): void
  (e: 'change', value: string): void
  (e: 'update:menus', value: string[]): void
}>()

const props = defineProps<{
  placeholder?: string
  beforeClose?: boolean
  name?: string
  autocomplete?: string
  clearable?: boolean
  inputClass?: string
  menus?: string[]
  menusDeleteable?: boolean
}>()

const inputValue = defineModel<string>()
type FluentTextInputElement = HTMLElement & { value: string; focus: () => void }
const inputRef = ref<FluentTextInputElement>()

const commitInputValue = (value: string, emitChange = false) => {
  inputValue.value = value
  emits('input', value)
  if (emitChange) {
    emits('change', value)
  }
}

const clearInput = () => {
  commitInputValue('', true)
  inputRef.value?.focus()
}

const { showTip, hideTip } = useTooltip()
const handleInput = (e: Event) => {
  const value = (e.currentTarget as FluentTextInputElement).value || ''
  commitInputValue(value)
  hideTip()
}

const handleChange = (e: Event) => {
  const value = (e.currentTarget as FluentTextInputElement).value || ''
  emits('change', value)
}

watch(inputValue, (value) => {
  if (inputRef.value && inputRef.value.value !== (value || '')) {
    inputRef.value.value = value || ''
  }
})

const handlerSearchInputClick = (e: Event) => {
  if (!props.menus?.length) {
    return
  }
  const PopContent = defineComponent({
    setup() {
      return () =>
        h(
          'div',
          { class: 'max-h-64 overflow-y-auto overflow-x-hidden scrollbar-hidden min-w-24 py-1' },
          (props.menus ?? []).map((item) =>
            h(
              'div',
              {
                class:
                  'cursor-pointer rounded-sm p-1 px-3 flex gap-2 items-center overflow-hidden hover:bg-base-300',
              },
              [
                h(
                  'span',
                  {
                    class: 'flex-1 truncate',
                    onClick: () => {
                      commitInputValue(item, true)
                      hideTip()
                      inputRef.value?.focus()
                    },
                  },
                  item,
                ),
                props.menusDeleteable &&
                  h(XMarkIcon, {
                    class: 'h-3 w-3 transition-transform hover:scale-125',
                    onClick: () => {
                      const nextMenus = (props.menus ?? []).filter((menu) => menu !== item)

                      emits('update:menus', nextMenus)
                      if (!nextMenus.length) {
                        hideTip()
                      }
                    },
                  }),
              ],
            ),
          ),
        )
    },
  })
  const mountEl = document.createElement('div')
  const app = createApp(PopContent)

  app.mount(mountEl)

  showTip(e, mountEl, {
    theme: 'base',
    placement: 'bottom-start',
    trigger: 'click',
    interactive: true,
    appendTo: document.body,
    arrow: false,
  })
}
</script>
