import { webDarkTheme, webLightTheme } from '@fluentui/tokens'
import { setTheme } from '@fluentui/web-components'
import '@fluentui/web-components/web-components.js'

const DARK_THEME_NAMES = new Set([
  'dark',
  'dark-neutral',
  'dark-monet',
  'dark-daisyui5',
  'black',
  'business',
  'dim',
  'dracula',
  'forest',
  'halloween',
  'night',
  'abyss',
  'sunset',
])

export const isFluentDarkTheme = (themeName: string) => {
  return DARK_THEME_NAMES.has(themeName) || themeName.toLowerCase().includes('dark')
}

export const applyFluentTheme = (isDark: boolean) => {
  setTheme(isDark ? webDarkTheme : webLightTheme)
  document.documentElement.dataset.fluentTheme = isDark ? 'dark' : 'light'
}

type FluentDropdownElement = HTMLElement & {
  enabledOptions?: unknown[]
  listbox?: unknown
  selectedOptions?: HTMLElement[]
  value: string | null
}

export const setFluentDropdownValue = (
  dropdown: FluentDropdownElement | null | undefined,
  value: string,
  attempt = 0,
) => {
  if (!dropdown) return

  if (!dropdown.listbox || !dropdown.enabledOptions?.length) {
    if (attempt < 12) {
      requestAnimationFrame(() => setFluentDropdownValue(dropdown, value, attempt + 1))
    }
    return
  }

  dropdown.value = value
}

export const getFluentDropdownValue = (dropdown: HTMLElement & { value?: string | null }) => {
  return (
    dropdown.value ||
    (
      dropdown as HTMLElement & { selectedOptions?: HTMLElement[] }
    ).selectedOptions?.[0]?.getAttribute('value') ||
    ''
  )
}
