<script setup lang="ts">
import type { Line } from '../lib/yamlDump'

defineProps<{
  lines: Line[]
  copyLabel: string
}>()

const emit = defineEmits<{ copy: [] }>()
</script>

<template>
  <div>
    <div style="display:flex;justify-content:flex-end;margin-bottom:10px">
      <button
        class="copy-btn"
        @click="emit('copy')"
        style="border:1px solid var(--ov-input-border);background:var(--ov-bg);border-radius:6px;padding:5px 13px;font:500 12px var(--font-mono);letter-spacing:0.4px;cursor:pointer;color:var(--ov-fg)"
      >
        {{ copyLabel }}
      </button>
    </div>
    <div style="background:var(--ov-code-bg);border:1px solid var(--ov-border-subtle);border-radius:8px;padding:14px 16px;overflow:auto">
      <pre style="margin:0;font:400 12px/1.6 var(--font-mono);color:var(--ov-fg);white-space:pre;tab-size:2">
<div v-for="(line, i) in lines" :key="i" style="min-height:1.6em"><span
            v-for="(tok, j) in line"
            :key="j"
            :style="(tok.color ? `color:${tok.color};` : '') + (tok.bold ? 'font-weight:600;' : '')"
          >{{ tok.text }}</span></div></pre>
    </div>
  </div>
</template>

<style scoped>
.copy-btn:hover { border-color: var(--ov-fg); }
</style>
