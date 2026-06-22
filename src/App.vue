<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { OpEntry, Schema } from './types/openapi'
import { parseSpec } from './lib/parseSpec'
import { specParam, fetchSpecText, readFileText } from './lib/loadSpec'
import { methodColor } from './lib/methodColor'
import { useColumnWidths } from './lib/useColumnWidths'
import FilterBar from './components/FilterBar.vue'
import OpTable, { type ColWidths } from './components/OpTable.vue'
import DetailPanel from './components/DetailPanel.vue'
import SpecLoader from './components/SpecLoader.vue'
import ThemeToggle from './components/ThemeToggle.vue'
import type { MenuOption } from './components/MultiSelectMenu.vue'

// 디자인 props 기본값 고정
const COLOR_METHODS = true // methodColor 활성화 (methodColor 모듈이 항상 색을 반환)
const TREE_LINES = true
const DENSE = true // density: compact

const loaded = ref(false)
const loading = ref(false)
const error = ref<string | null>(null)

const title = ref('OpenAPI Viewer')
const version = ref('')
const ops = ref<OpEntry[]>([])
const schemas = ref<Record<string, Schema>>({})
const methodsPresent = ref<string[]>([])
const tagsPresent = ref<string[]>([])

const pathFilter = ref('')
const summaryFilter = ref('')
const opIdFilter = ref('')
const tagSearch = ref('')
const methods = ref<Set<string>>(new Set())
const tagSel = ref<Set<string>>(new Set())

const selectedOp = ref<OpEntry | null>(null)

// spec별 칼럼 폭: ?spec= URL 값 우선, 없으면 title@version (loadSpec.ts / parseSpec)
const specId = computed<string | null>(() => {
  const p = specParam()
  if (p) return p
  if (!loaded.value) return null
  return `${title.value}@${version.value}`
})
const { colWidths } = useColumnWidths(specId)

void COLOR_METHODS

// ---- 로딩 ----
function loadText(text: string) {
  try {
    const parsed = parseSpec(text)
    ops.value = parsed.ops
    schemas.value = parsed.schemas
    methodsPresent.value = parsed.methodsPresent
    tagsPresent.value = parsed.tagsPresent
    title.value = parsed.title
    version.value = parsed.version
    selectedOp.value = null
    loaded.value = true
    error.value = null
  } catch (e: unknown) {
    error.value = String((e as Error)?.message || e)
    loaded.value = false
  } finally {
    loading.value = false
  }
}

async function loadFromUrl(url: string) {
  loading.value = true
  error.value = null
  try {
    const text = await fetchSpecText(url)
    loadText(text)
  } catch (e: unknown) {
    error.value = String((e as Error)?.message || e)
    loading.value = false
  }
}

async function onFile(file: File) {
  loading.value = true
  error.value = null
  try {
    const text = await readFileText(file)
    loadText(text)
  } catch (e: unknown) {
    error.value = String((e as Error)?.message || e)
    loading.value = false
  }
}

onMounted(() => {
  const p = specParam()
  if (p) loadFromUrl(p)
})

// ---- 필터 ----
const filteredOps = computed(() => {
  const pathF = pathFilter.value.toLowerCase()
  const sumF = summaryFilter.value.toLowerCase()
  const idF = opIdFilter.value.toLowerCase()
  return ops.value.filter((o) => {
    if (tagSel.value.size && !tagSel.value.has(o.tag)) return false
    if (pathF && o.path.toLowerCase().indexOf(pathF) < 0) return false
    if (sumF && (o.summary || '').toLowerCase().indexOf(sumF) < 0) return false
    if (idF && (o.operationId || '').toLowerCase().indexOf(idF) < 0) return false
    if (methods.value.size && !methods.value.has(o.method)) return false
    return true
  })
})

const selectedKey = computed(() =>
  selectedOp.value ? selectedOp.value.path + '|' + selectedOp.value.method : null,
)

// ---- 필터 옵션 VM ----
const tagOptions = computed<MenuOption[]>(() => {
  const tq = tagSearch.value.toLowerCase()
  return tagsPresent.value
    .filter((t) => !tq || t.toLowerCase().indexOf(tq) >= 0)
    .map((t) => ({ key: t, label: t, checked: tagSel.value.has(t) }))
})
const tagSummary = computed(() => {
  const s = tagSel.value
  if (s.size === 0) return 'All'
  if (s.size === 1) return Array.from(s)[0]
  return s.size + ' selected'
})

const methodOptions = computed<MenuOption[]>(() =>
  methodsPresent.value.map((m) => ({
    key: m,
    label: m.toUpperCase(),
    checked: methods.value.has(m),
    dotColor: methodColor(m),
    labelColor: methodColor(m),
  })),
)
const methodSummary = computed(() => {
  if (methods.value.size === 0) return 'All'
  return Array.from(methods.value)
    .map((m) => m.toUpperCase())
    .join(', ')
})

// ---- 핸들러 ----
function toggleTag(t: string) {
  const s = new Set(tagSel.value)
  s.has(t) ? s.delete(t) : s.add(t)
  tagSel.value = s
}
function toggleMethod(m: string) {
  const s = new Set(methods.value)
  s.has(m) ? s.delete(m) : s.add(m)
  methods.value = s
}
function reset() {
  tagSel.value = new Set()
  tagSearch.value = ''
  pathFilter.value = ''
  summaryFilter.value = ''
  opIdFilter.value = ''
  methods.value = new Set()
}
function onResize(col: keyof ColWidths, w: number) {
  colWidths[col] = w
}
</script>

<template>
  <div
    style="display:flex;flex-direction:column;height:100vh;width:100%;background:var(--ov-bg);color:var(--ov-fg);font-family:var(--font-sans);letter-spacing:-0.14px;overflow:hidden"
  >
    <!-- header -->
    <div style="display:flex;align-items:baseline;gap:14px;padding:18px 24px 0;flex:none">
      <div style="font:400 25px/1 var(--font-sans);font-variation-settings:'wght' 540;letter-spacing:-0.5px">
        {{ title }}
      </div>
      <div v-if="version" style="font:400 12px var(--font-mono);letter-spacing:0.4px;color:var(--ov-fg-subtle)">
        {{ version }}
      </div>
      <div style="margin-left:auto;flex:none">
        <ThemeToggle />
      </div>
      <div v-if="loaded" style="font:400 12px var(--font-mono);color:var(--ov-fg-muted)">
        {{ filteredOps.length }} / {{ ops.length }} operations
      </div>
    </div>

    <template v-if="loaded">
      <FilterBar
        v-model:path-filter="pathFilter"
        v-model:summary-filter="summaryFilter"
        v-model:op-id-filter="opIdFilter"
        v-model:tag-search="tagSearch"
        :tag-options="tagOptions"
        :tag-summary="tagSummary"
        :method-options="methodOptions"
        :method-summary="methodSummary"
        @toggle-tag="toggleTag"
        @toggle-method="toggleMethod"
        @reset="reset"
      />

      <div style="display:flex;flex:1;min-height:0;position:relative">
        <div class="ovs" style="flex:1;min-width:0;overflow:auto;position:relative">
          <OpTable
            :ops="filteredOps"
            :col-widths="colWidths"
            :selected-key="selectedKey"
            :dense="DENSE"
            @select="selectedOp = $event"
            @resize="onResize"
          />
          <div
            v-if="filteredOps.length === 0"
            style="padding:60px 24px;text-align:center;color:var(--ov-fg-subtle);font:400 15px var(--font-sans)"
          >
            조건에 맞는 API가 없습니다.
          </div>
        </div>

        <DetailPanel
          :selected-op="selectedOp"
          :schemas="schemas"
          :lines="TREE_LINES"
          @close="selectedOp = null"
        />
      </div>
    </template>

    <SpecLoader v-else :loading="loading" :error="error" @file="onFile" />
  </div>
</template>
