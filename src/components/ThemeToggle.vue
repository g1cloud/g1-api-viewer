<script setup lang="ts">
import { useTheme, type Theme } from '../lib/useTheme'

const { theme, setTheme } = useTheme()

const OPTIONS: { val: Theme; label: string }[] = [
  { val: 'light', label: 'Light' },
  { val: 'auto', label: 'Auto' },
  { val: 'dark', label: 'Dark' },
]

function btnStyle(val: Theme) {
  const base =
    "border:none;cursor:pointer;padding:5px 11px;font:var(--type-mono-small);letter-spacing:0.6px;text-transform:uppercase"
  return theme.value === val
    ? `${base};background:var(--ov-fg);color:var(--ov-bg)`
    : `${base};background:transparent;color:var(--ov-fg-muted)`
}
</script>

<template>
  <div
    style="display:flex;border:1px solid var(--ov-input-border);border-radius:50px;overflow:hidden;flex:none"
  >
    <button
      v-for="opt in OPTIONS"
      :key="opt.val"
      :style="btnStyle(opt.val)"
      @click="setTheme(opt.val)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>
