<script setup lang="ts">
import { computed } from 'vue'
import type { FieldNode } from '../lib/schema'

const props = defineProps<{
  node: FieldNode
  collapsed: Set<string>
  lines: boolean
}>()

const emit = defineEmits<{ toggle: [id: string] }>()

const isCollapsed = computed(() => props.collapsed.has(props.node.id))

const exampleText = computed(() => {
  const ex = props.node.example
  if (ex === undefined || ex === null || ex === '') return null
  return 'example: ' + (typeof ex === 'object' ? JSON.stringify(ex) : String(ex))
})
</script>

<template>
  <div>
    <div style="padding:4px 0">
      <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap">
        <button
          v-if="node.hasChildren"
          @click="emit('toggle', node.id)"
          style="border:none;background:none;cursor:pointer;padding:0;width:14px;color:var(--ov-fg-muted);font-size:10px;line-height:1;flex:none"
        >
          {{ isCollapsed ? '▶' : '▼' }}
        </button>
        <span v-else style="display:inline-block;width:14px;flex:none"></span>

        <span style="font:500 12.5px var(--font-mono);color:var(--ov-fg);letter-spacing:-0.2px">{{ node.name }}</span>
        <span style="font:400 11px var(--font-mono);color:var(--ov-accent);letter-spacing:0.2px">{{ node.typeLabel }}</span>
        <span
          v-if="node.required"
          style="font:600 9.5px var(--font-mono);color:var(--ov-danger);letter-spacing:0.5px;text-transform:uppercase;border:1px solid var(--ov-danger-soft);border-radius:3px;padding:1px 4px"
          >required</span
        >
        <span v-if="node.isCircular" style="font:400 10px var(--font-mono);color:var(--ov-fg-subtle)">↻ circular</span>
      </div>

      <div
        v-if="node.description || node.enumVals || exampleText"
        style="padding-left:22px"
      >
        <div
          v-if="node.description"
          style="font:300 12px/1.45 var(--font-sans);color:var(--ov-fg-muted);margin-top:2px"
        >
          {{ node.description }}
        </div>
        <div v-if="node.enumVals" style="display:flex;gap:4px;flex-wrap:wrap;margin-top:4px">
          <span
            v-for="(v, i) in node.enumVals"
            :key="i"
            style="font:400 11px var(--font-mono);background:var(--ov-purple-bg);color:var(--ov-purple);border:1px solid var(--ov-purple-bd);border-radius:4px;padding:1px 6px"
            >{{ String(v) }}</span
          >
        </div>
        <div v-if="exampleText" style="font:400 11.5px var(--font-mono);color:var(--ov-fg-muted);margin-top:3px">
          {{ exampleText }}
        </div>
      </div>
    </div>

    <div
      v-if="node.hasChildren && !isCollapsed"
      :style="`padding-left:18px;margin-left:6px;border-left:${lines ? '1px dashed var(--ov-border-subtle)' : 'none'}`"
    >
      <TreeNode
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :collapsed="collapsed"
        :lines="lines"
        @toggle="emit('toggle', $event)"
      />
    </div>
  </div>
</template>
