<script setup lang="ts">
import MultiSelectMenu, { type MenuOption } from './MultiSelectMenu.vue'

defineProps<{
  pathFilter: string
  summaryFilter: string
  opIdFilter: string
  tagOptions: MenuOption[]
  tagSummary: string
  tagSearch: string
  methodOptions: MenuOption[]
  methodSummary: string
}>()

const emit = defineEmits<{
  'update:pathFilter': [v: string]
  'update:summaryFilter': [v: string]
  'update:opIdFilter': [v: string]
  'update:tagSearch': [v: string]
  toggleTag: [key: string]
  toggleMethod: [key: string]
  reset: []
}>()

const labelStyle =
  'font:var(--type-mono-small);letter-spacing:0.6px;text-transform:uppercase;color:var(--ov-fg-subtle)'
const inputBase =
  'border:1px solid var(--ov-input-border);border-radius:6px;padding:7px 10px;outline:none;background:var(--ov-bg);color:var(--ov-fg);width:100%'
</script>

<template>
  <div
    style="display:flex;align-items:flex-end;gap:14px;padding:14px 24px;border-bottom:1px solid var(--ov-border-subtle);flex:none;flex-wrap:wrap"
  >
    <!-- Tag -->
    <div style="display:flex;flex-direction:column;gap:5px;position:relative;flex:none">
      <div :style="labelStyle">Tag</div>
      <MultiSelectMenu
        :summary="tagSummary"
        :options="tagOptions"
        searchable
        :search-value="tagSearch"
        search-placeholder="태그 검색…"
        @toggle="emit('toggleTag', $event)"
        @search="emit('update:tagSearch', $event)"
      />
    </div>

    <!-- Path -->
    <div style="display:flex;flex-direction:column;gap:5px;flex:1.6;min-width:160px;max-width:320px">
      <div :style="labelStyle">Path</div>
      <input
        class="ov-input"
        :value="pathFilter"
        @input="emit('update:pathFilter', ($event.target as HTMLInputElement).value)"
        placeholder="/v1/system/…"
        :style="inputBase + ';font:400 13px var(--font-mono)'"
      />
    </div>

    <!-- Method -->
    <div style="display:flex;flex-direction:column;gap:5px;position:relative;flex:none">
      <div :style="labelStyle">Method</div>
      <MultiSelectMenu
        :summary="methodSummary"
        :options="methodOptions"
        @toggle="emit('toggleMethod', $event)"
      />
    </div>

    <!-- Summary -->
    <div style="display:flex;flex-direction:column;gap:5px;flex:1.4;min-width:150px;max-width:300px">
      <div :style="labelStyle">Summary</div>
      <input
        class="ov-input"
        :value="summaryFilter"
        @input="emit('update:summaryFilter', ($event.target as HTMLInputElement).value)"
        placeholder="filter…"
        :style="inputBase + ';font:400 13px var(--font-sans)'"
      />
    </div>

    <!-- OperationId -->
    <div style="display:flex;flex-direction:column;gap:5px;flex:1.4;min-width:150px;max-width:300px">
      <div :style="labelStyle">OperationId</div>
      <input
        class="ov-input"
        :value="opIdFilter"
        @input="emit('update:opIdFilter', ($event.target as HTMLInputElement).value)"
        placeholder="filter…"
        :style="inputBase + ';font:400 13px var(--font-mono)'"
      />
    </div>

    <button
      class="reset-btn"
      @click="emit('reset')"
      style="border:1px solid var(--ov-input-border);border-radius:6px;padding:7px 14px;font:400 13px var(--font-sans);background:var(--ov-bg);cursor:pointer;color:var(--ov-fg-muted);flex:none"
    >
      Reset
    </button>
  </div>
</template>

<style scoped>
.reset-btn:hover { border-color: var(--ov-fg); color: var(--ov-fg); }
</style>
