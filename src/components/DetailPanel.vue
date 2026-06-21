<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { OpEntry, Schema, Parameter } from '../types/openapi'
import { SchemaBuilder } from '../lib/schema'
import { methodColor } from '../lib/methodColor'
import { dumpOp, highlightYaml } from '../lib/yamlDump'
import ParamList, { type ParamVM } from './ParamList.vue'
import ResponseList, { type ResponseVM } from './ResponseList.vue'
import SchemaTree from './SchemaTree.vue'
import YamlView from './YamlView.vue'

const props = defineProps<{
  selectedOp: OpEntry | null
  schemas: Record<string, Schema>
  lines: boolean
}>()

const emit = defineEmits<{ close: [] }>()

const activeTab = ref<'detail' | 'yaml'>('detail')
const collapsed = ref<Set<string>>(new Set())
const copied = ref(false)
let cpTimer: ReturnType<typeof setTimeout> | undefined

// 선택이 바뀌면 상태 초기화 (디자인 select 이식)
watch(
  () => props.selectedOp,
  () => {
    activeTab.value = 'detail'
    collapsed.value = new Set()
    copied.value = false
  },
)

const builder = computed(() => new SchemaBuilder(props.schemas))

const color = computed(() => (props.selectedOp ? methodColor(props.selectedOp.method) : 'var(--ov-fg-muted)'))
const dMethod = computed(() => (props.selectedOp ? props.selectedOp.method.toUpperCase() : ''))
const dRoles = computed(() => {
  const roles = props.selectedOp?.op['x-required-roles']
  return roles && roles.length ? roles.join(', ') : '—'
})
const dDesc = computed(() => (props.selectedOp?.op.description || '').trim())

const params = computed<ParamVM[]>(() => {
  const sel = props.selectedOp
  if (!sel) return []
  const all: Parameter[] = ([] as Parameter[]).concat(sel.pathItem.parameters || [], sel.op.parameters || [])
  return all.map((p) => {
    const { schema: ps, name: psName } = builder.value.resolveSchema(p.schema || {})
    let t = psName || ps.type || 'object'
    if (ps.format) t += ' (' + ps.format + ')'
    return { name: p.name, in: p.in, typeLabel: t, required: !!p.required, description: p.description || '' }
  })
})

const reqSchema = computed<Schema | undefined>(() => {
  const c = props.selectedOp?.op.requestBody?.content
  return c && c['application/json'] ? c['application/json'].schema : undefined
})
const hasRequest = computed(() => !!reqSchema.value)
const requestRoot = computed(() => (reqSchema.value ? builder.value.buildRoot(reqSchema.value) : null))
const reqRequired = computed(() => !!props.selectedOp?.op.requestBody?.required)

const responses = computed<ResponseVM[]>(() => {
  const sel = props.selectedOp
  if (!sel) return []
  return Object.entries(sel.op.responses || {}).map(([code, resp]) => {
    const r = resp || {}
    const codeColor = code.startsWith('2')
      ? 'var(--ov-success)'
      : code.startsWith('4') || code.startsWith('5')
        ? 'var(--ov-danger)'
        : 'var(--ov-gray)'
    const sch = r.content && r.content['application/json'] ? r.content['application/json'].schema : undefined
    return {
      code,
      codeColor,
      description: r.description || '',
      hasBody: !!sch,
      root: sch ? builder.value.buildRoot(sch) : null,
    }
  })
})

const yamlText = computed(() => {
  const sel = props.selectedOp
  if (!sel || activeTab.value !== 'yaml') return ''
  return dumpOp(sel.path, sel.method, sel.op)
})
const yamlLines = computed(() => (yamlText.value ? highlightYaml(yamlText.value) : []))

function toggleNode(id: string) {
  const c = new Set(collapsed.value)
  c.has(id) ? c.delete(id) : c.add(id)
  collapsed.value = c
}

function copyYaml() {
  try {
    navigator.clipboard.writeText(yamlText.value)
  } catch {
    /* ignore */
  }
  copied.value = true
  clearTimeout(cpTimer)
  cpTimer = setTimeout(() => (copied.value = false), 1500)
}

const labelStyle =
  'font:var(--type-mono-small);letter-spacing:0.6px;text-transform:uppercase;color:var(--ov-fg-subtle);padding-top:2px'
const sectionLabel =
  'font:var(--type-mono-label);letter-spacing:0.54px;text-transform:uppercase;font-size:13px;margin-bottom:12px;padding-bottom:7px;border-bottom:1px solid var(--ov-border-subtle)'

function tabStyle(active: boolean) {
  return active
    ? 'border:none;background:none;cursor:pointer;padding:0 0 12px;font:500 14px var(--font-sans);color:var(--ov-fg);border-bottom:2px solid var(--ov-fg);margin-bottom:-1px'
    : 'border:none;background:none;cursor:pointer;padding:0 0 12px;font:400 14px var(--font-sans);color:var(--ov-fg-subtle);border-bottom:2px solid transparent;margin-bottom:-1px'
}
const methodBadge = computed(
  () =>
    `font:600 12px var(--font-mono);letter-spacing:0.5px;color:${color.value};border:1px solid ${color.value};border-radius:4px;padding:2px 8px;display:inline-block`,
)
const reqBadgeStyle = computed(
  () =>
    `font:600 9.5px var(--font-mono);letter-spacing:0.5px;text-transform:uppercase;color:${reqRequired.value ? 'var(--ov-danger)' : 'var(--ov-fg-subtle)'};border:1px solid ${reqRequired.value ? 'var(--ov-danger-soft)' : 'var(--ov-input-border)'};border-radius:3px;padding:1px 5px`,
)
</script>

<template>
  <div
    :style="`flex-grow:0;flex-shrink:0;flex-basis:${selectedOp ? '620px' : '0px'};min-width:0;overflow:hidden;border-left:${selectedOp ? '1px solid var(--ov-fg)' : 'none'};height:100%`"
  >
    <div
      v-if="selectedOp"
      style="width:620px;height:100%;display:flex;flex-direction:column;background:var(--ov-bg)"
    >
      <!-- header -->
      <div style="padding:18px 22px 0;flex:none">
        <div style="display:flex;align-items:center;gap:10px">
          <span :style="methodBadge">{{ dMethod }}</span>
          <code style="font:500 13px var(--font-mono);color:var(--ov-fg);letter-spacing:-0.2px;word-break:break-all;flex:1">{{ selectedOp.path }}</code>
          <button
            class="close-btn"
            @click="emit('close')"
            style="border:none;background:var(--ov-chip);width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:18px;line-height:1;color:var(--ov-fg);flex:none;display:flex;align-items:center;justify-content:center"
          >
            ×
          </button>
        </div>
        <div style="font:400 18px/1.3 var(--font-sans);font-variation-settings:'wght' 450;margin-top:12px;letter-spacing:-0.3px">
          {{ selectedOp.summary || '—' }}
        </div>
      </div>

      <!-- tabs -->
      <div style="display:flex;gap:22px;padding:14px 22px 0;border-bottom:1px solid var(--ov-border-subtle);flex:none;margin-top:14px">
        <button @click="activeTab = 'detail'" :style="tabStyle(activeTab === 'detail')">상세</button>
        <button @click="activeTab = 'yaml'" :style="tabStyle(activeTab === 'yaml')">원본 YAML</button>
      </div>

      <!-- content -->
      <div class="ovs" style="flex:1;overflow:auto;padding:20px 22px">
        <div v-if="activeTab === 'detail'">
          <div style="display:grid;grid-template-columns:120px 1fr;gap:9px 16px;margin-bottom:22px">
            <div :style="labelStyle">Tag</div>
            <div style="font:400 14px var(--font-sans)">{{ selectedOp.tag || '—' }}</div>
            <div :style="labelStyle">Method</div>
            <div><span :style="methodBadge">{{ dMethod }}</span></div>
            <div :style="labelStyle">Path</div>
            <div style="font:400 13px var(--font-mono);word-break:break-all;letter-spacing:-0.2px">{{ selectedOp.path }}</div>
            <div :style="labelStyle">Summary</div>
            <div style="font:400 14px var(--font-sans)">{{ selectedOp.summary || '—' }}</div>
            <div :style="labelStyle">OperationId</div>
            <div style="font:400 13px var(--font-mono);word-break:break-all">{{ selectedOp.operationId || '—' }}</div>
            <div :style="labelStyle">Roles</div>
            <div style="font:400 13px var(--font-mono);color:var(--ov-fg-muted)">{{ dRoles }}</div>
          </div>

          <div
            v-if="dDesc"
            style="font:300 14px/1.5 var(--font-sans);color:var(--ov-fg-muted);margin-bottom:24px;white-space:pre-wrap;border-left:2px solid var(--ov-border-subtle);padding-left:14px"
          >
            {{ dDesc }}
          </div>

          <div v-if="params.length" style="margin-bottom:26px">
            <div :style="sectionLabel">Parameters</div>
            <ParamList :params="params" />
          </div>

          <div v-if="hasRequest" style="margin-bottom:26px">
            <div :style="sectionLabel + ';display:flex;align-items:center;gap:8px'">
              Request body<span :style="reqBadgeStyle">{{ reqRequired ? 'required' : 'optional' }}</span>
            </div>
            <SchemaTree :root="requestRoot" :collapsed="collapsed" :lines="lines" @toggle="toggleNode" />
          </div>

          <div>
            <div :style="sectionLabel">Response</div>
            <ResponseList :responses="responses" :collapsed="collapsed" :lines="lines" @toggle="toggleNode" />
          </div>
        </div>

        <YamlView
          v-else
          :lines="yamlLines"
          :copy-label="copied ? 'Copied ✓' : 'Copy YAML'"
          @copy="copyYaml"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.close-btn:hover { background: var(--ov-border-subtle); }
</style>
