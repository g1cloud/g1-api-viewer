<script setup lang="ts">
export interface ParamVM {
  name: string
  in: string
  typeLabel: string
  required: boolean
  description: string
}

defineProps<{ params: ParamVM[] }>()
</script>

<template>
  <div>
    <div
      v-for="(p, i) in params"
      :key="i"
      :style="`padding:6px 0;border-bottom:${i < params.length - 1 ? '1px solid var(--ov-chip)' : 'none'}`"
    >
      <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap">
        <span style="font:500 12.5px var(--font-mono);color:var(--ov-fg)">{{ p.name }}</span>
        <span
          style="font:500 10px var(--font-mono);text-transform:uppercase;letter-spacing:0.5px;background:var(--ov-chip);border-radius:4px;padding:1px 6px;color:var(--ov-fg-muted)"
          >{{ p.in }}</span
        >
        <span style="font:400 11px var(--font-mono);color:var(--ov-accent)">{{ p.typeLabel }}</span>
        <span
          v-if="p.required"
          style="font:600 9.5px var(--font-mono);color:var(--ov-danger);letter-spacing:0.5px;text-transform:uppercase;border:1px solid var(--ov-danger-soft);border-radius:3px;padding:1px 4px"
          >required</span
        >
      </div>
      <div v-if="p.description" style="font:300 12px var(--font-sans);color:var(--ov-fg-muted);margin-top:2px">
        {{ p.description }}
      </div>
    </div>
  </div>
</template>
