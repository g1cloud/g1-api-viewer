<script setup lang="ts">
import { ref } from 'vue'

export interface MenuOption {
  key: string
  label: string
  checked: boolean
  dotColor?: string
  labelColor?: string
}

defineProps<{
  summary: string
  options: MenuOption[]
  searchable?: boolean
  searchValue?: string
  searchPlaceholder?: string
}>()

const emit = defineEmits<{
  toggle: [key: string]
  search: [value: string]
}>()

const open = ref(false)
</script>

<template>
  <div style="display:flex;flex-direction:column;gap:5px;position:relative;flex:none">
    <button
      class="ms-btn"
      @click="open = !open"
      :style="searchable
        ? 'border:1px solid var(--ov-input-border);border-radius:6px;padding:7px 12px;font:400 13px var(--font-sans);background:var(--ov-bg);cursor:pointer;display:flex;align-items:center;gap:8px;min-width:160px;max-width:210px;justify-content:space-between;color:var(--ov-fg);overflow:hidden'
        : 'border:1px solid var(--ov-input-border);border-radius:6px;padding:7px 12px;font:400 13px var(--font-sans);background:var(--ov-bg);cursor:pointer;display:flex;align-items:center;gap:8px;min-width:130px;justify-content:space-between;color:var(--ov-fg)'"
    >
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{ summary }}</span>
      <span style="color:var(--ov-fg-subtle);font-size:10px;flex:none">▾</span>
    </button>

    <div v-if="open" style="position:absolute;top:100%;left:0;z-index:41">
      <div @click="open = false" style="position:fixed;inset:0;z-index:40"></div>
      <div
        :style="`position:absolute;z-index:41;top:0;left:0;margin-top:5px;background:var(--ov-bg);border:1px solid var(--ov-fg);border-radius:6px;box-shadow:var(--shadow-float);padding:${searchable ? '6px' : '5px'};min-width:${searchable ? '240px' : '150px'};max-width:${searchable ? '300px' : 'none'}`"
      >
        <input
          v-if="searchable"
          class="ov-input"
          :value="searchValue"
          @input="emit('search', ($event.target as HTMLInputElement).value)"
          :placeholder="searchPlaceholder"
          style="border:1px solid var(--ov-input-border);border-radius:6px;padding:6px 9px;font:400 12.5px var(--font-sans);outline:none;background:var(--ov-bg);color:var(--ov-fg);width:100%;margin-bottom:5px"
        />
        <div class="ovs" :style="searchable ? 'max-height:280px;overflow:auto' : ''">
          <label
            v-for="opt in options"
            :key="opt.key"
            class="ms-opt"
            :style="opt.dotColor !== undefined
              ? 'display:flex;align-items:center;gap:9px;padding:6px 8px;cursor:pointer;font:500 12.5px var(--font-mono);letter-spacing:0.4px;border-radius:4px'
              : 'display:flex;align-items:center;gap:9px;padding:6px 8px;cursor:pointer;font:400 12.5px var(--font-sans);border-radius:4px'"
          >
            <input
              type="checkbox"
              :checked="opt.checked"
              @change="emit('toggle', opt.key)"
              style="accent-color:var(--ov-accent);width:14px;height:14px;margin:0;flex:none"
            />
            <span
              v-if="opt.dotColor"
              :style="`width:8px;height:8px;border-radius:50%;display:inline-block;background:${opt.dotColor};flex:none`"
            ></span>
            <span
              :style="(opt.labelColor ? `color:${opt.labelColor};` : '') + 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap'"
            >{{ opt.label }}</span>
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ms-opt:hover { background: var(--ov-chip); }
</style>
