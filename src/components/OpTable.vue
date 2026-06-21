<script setup lang="ts">
import { computed } from 'vue'
import type { OpEntry } from '../types/openapi'
import { methodColor } from '../lib/methodColor'

export interface ColWidths {
  tag: number
  path: number
  method: number
  summary: number
  operationId: number
}

const props = defineProps<{
  ops: OpEntry[]
  colWidths: ColWidths
  selectedKey: string | null
  dense: boolean
}>()

const emit = defineEmits<{
  select: [op: OpEntry]
  resize: [col: keyof ColWidths, width: number]
}>()

const rows = computed(() =>
  props.ops.map((o) => {
    const key = o.path + '|' + o.method
    return {
      key,
      op: o,
      tag: o.tag || '—',
      path: o.path,
      method: o.method.toUpperCase(),
      summary: o.summary || '—',
      operationId: o.operationId || '—',
      color: methodColor(o.method),
      selected: props.selectedKey === key,
    }
  }),
)

const totalW = computed(() => {
  const c = props.colWidths
  return c.tag + c.path + c.method + c.summary + c.operationId
})

const pv = computed(() => (props.dense ? '5px 12px' : '8px 12px'))
const tdBase = computed(
  () =>
    `padding:${pv.value};border-bottom:1px solid var(--ov-hair);vertical-align:top;font:400 12.5px var(--font-sans)`,
)
const TRUNC = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:0'

const thBase =
  'position:relative;text-align:left;padding:9px 12px;border-bottom:1px solid var(--ov-fg);font:var(--type-mono-small);letter-spacing:0.6px;text-transform:uppercase;color:var(--ov-fg-muted);box-sizing:border-box;overflow:hidden'
const handleStyle =
  'position:absolute;top:0;right:0;width:9px;height:100%;cursor:col-resize;user-select:none;z-index:6'

function startResize(col: keyof ColWidths, e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  const startX = e.clientX
  const startW = props.colWidths[col]
  const move = (ev: MouseEvent) => {
    const w = Math.max(48, startW + (ev.clientX - startX))
    emit('resize', col, w)
  }
  const up = () => {
    window.removeEventListener('mousemove', move)
    window.removeEventListener('mouseup', up)
    document.body.style.userSelect = ''
    document.body.style.cursor = ''
  }
  document.body.style.userSelect = 'none'
  document.body.style.cursor = 'col-resize'
  window.addEventListener('mousemove', move)
  window.addEventListener('mouseup', up)
}

const cols: Array<{ key: keyof ColWidths; label: string }> = [
  { key: 'tag', label: 'Tag' },
  { key: 'path', label: 'Path' },
  { key: 'method', label: 'Method' },
  { key: 'summary', label: 'Summary' },
  { key: 'operationId', label: 'OperationId' },
]
</script>

<template>
  <table
    :style="`width:${totalW}px;min-width:${totalW}px;table-layout:fixed;border-collapse:collapse`"
  >
    <thead>
      <tr style="position:sticky;top:0;z-index:5;background:var(--ov-bg)">
        <th
          v-for="c in cols"
          :key="c.key"
          :style="`${thBase};width:${colWidths[c.key]}px`"
        >
          {{ c.label }}
          <div class="rz" :style="handleStyle" @mousedown="startResize(c.key, $event)"></div>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="row in rows"
        :key="row.key"
        class="op-row"
        @click="emit('select', row.op)"
        :style="row.selected ? 'cursor:pointer;background:var(--ov-sel);box-shadow:inset 3px 0 0 var(--ov-accent)' : 'cursor:pointer'"
      >
        <td :style="`${tdBase};white-space:nowrap;overflow:hidden`">
          <span
            style="display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom;background:var(--ov-chip);padding:2px 9px;border-radius:50px;font:500 11px var(--font-sans)"
            >{{ row.tag }}</span
          >
        </td>
        <td :style="`${tdBase};${TRUNC};font:400 12.5px var(--font-mono);letter-spacing:-0.2px`" :title="row.path">
          {{ row.path }}
        </td>
        <td :style="tdBase">
          <span :style="`font:600 11px var(--font-mono);letter-spacing:0.5px;color:${row.color}`">{{ row.method }}</span>
        </td>
        <td :style="`${tdBase};${TRUNC}`" :title="row.summary">{{ row.summary }}</td>
        <td
          :style="`${tdBase};${TRUNC};font:400 11.5px var(--font-mono);color:var(--ov-fg-muted)`"
          :title="row.operationId"
        >
          {{ row.operationId }}
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.op-row:hover { background: var(--ov-row-hover); }
.rz:hover { background: var(--ov-accent); }
</style>
