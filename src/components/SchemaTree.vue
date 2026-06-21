<script setup lang="ts">
import type { RootNode } from '../lib/schema'
import TreeNode from './TreeNode.vue'

defineProps<{
  root: RootNode | null
  collapsed: Set<string>
  lines: boolean
}>()

const emit = defineEmits<{ toggle: [id: string] }>()
</script>

<template>
  <div v-if="!root" style="color:var(--ov-fg-subtle);font:400 13px var(--font-sans)">본문 없음</div>
  <div v-else>
    <div
      v-if="root.arrayNote"
      style="font:500 11px var(--font-mono);letter-spacing:0.4px;color:var(--ov-accent);margin-bottom:6px"
    >
      {{ root.arrayNote }}
    </div>
    <div
      v-if="root.leaf && root.nodes.length === 0"
      style="font:500 12.5px var(--font-mono);color:var(--ov-fg-muted)"
    >
      {{ root.leafType || '—' }}
    </div>
    <TreeNode
      v-for="n in root.nodes"
      :key="n.id"
      :node="n"
      :collapsed="collapsed"
      :lines="lines"
      @toggle="emit('toggle', $event)"
    />
  </div>
</template>
