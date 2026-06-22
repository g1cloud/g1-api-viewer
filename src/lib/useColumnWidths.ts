import { reactive, watch, type Ref } from 'vue'
import type { ColWidths } from '../components/OpTable.vue'

const STORAGE_PREFIX = 'ov-colw:'

// 디자인 기본 칼럼 폭 (기존 App.vue 초기값) — 단일 출처
const DEFAULTS: ColWidths = { tag: 150, path: 430, method: 62, summary: 250, operationId: 270 }

function isValidColWidths(v: unknown): v is ColWidths {
  if (!v || typeof v !== 'object') return false
  const o = v as Record<string, unknown>
  return (['tag', 'path', 'method', 'summary', 'operationId'] as const).every(
    (k) => typeof o[k] === 'number',
  )
}

function readStored(id: string): ColWidths {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + id)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (isValidColWidths(parsed)) return parsed
    }
  } catch {
    /* localStorage 접근/파싱 실패 시 기본값 */
  }
  return { ...DEFAULTS }
}

// spec 식별자(specId)별로 칼럼 폭을 localStorage에 로드/저장
export function useColumnWidths(specId: Ref<string | null>) {
  const colWidths = reactive<ColWidths>({ ...DEFAULTS })

  // spec 전환(또는 최초) 시 해당 spec의 저장값 로드
  watch(
    specId,
    (id) => {
      Object.assign(colWidths, id ? readStored(id) : DEFAULTS)
    },
    { immediate: true },
  )

  // 폭 변경 시 현재 spec 키로 저장 (식별자 없으면 저장 안 함)
  watch(
    colWidths,
    (w) => {
      const id = specId.value
      if (!id) return
      try {
        localStorage.setItem(STORAGE_PREFIX + id, JSON.stringify(w))
      } catch {
        /* 저장 실패는 무시 */
      }
    },
    { deep: true },
  )

  return { colWidths }
}
