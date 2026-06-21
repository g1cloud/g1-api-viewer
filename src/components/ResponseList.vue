<script setup lang="ts">
import type { RootNode } from '../lib/schema'
import SchemaTree from './SchemaTree.vue'

export interface ResponseVM {
  code: string
  codeColor: string
  description: string
  root: RootNode | null
  hasBody: boolean
}

defineProps<{
  responses: ResponseVM[]
  collapsed: Set<string>
  lines: boolean
}>()

const emit = defineEmits<{ toggle: [id: string] }>()
</script>

<template>
  <div v-if="responses.length === 0" style="color:var(--ov-fg-subtle);font:400 13px var(--font-sans)">
    응답 정의 없음
  </div>
  <div v-else>
    <div
      v-for="(r, i) in responses"
      :key="r.code"
      :style="`margin-bottom:${i < responses.length - 1 ? '18px' : '0'}`"
    >
      <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:8px">
        <span :style="`font:600 13px var(--font-mono);color:${r.codeColor}`">{{ r.code }}</span>
        <span style="font:300 13px var(--font-sans);color:var(--ov-fg-muted)">{{ r.description }}</span>
      </div>
      <SchemaTree
        v-if="r.hasBody"
        :root="r.root"
        :collapsed="collapsed"
        :lines="lines"
        @toggle="emit('toggle', $event)"
      />
      <div v-else style="color:var(--ov-fg-subtle);font:300 13px var(--font-sans)">본문 없음</div>
    </div>
  </div>
</template>
